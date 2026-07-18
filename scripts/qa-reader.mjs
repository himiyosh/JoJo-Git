import { createHash } from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import { parseSync } from '@slidev/parser'
import { chromium } from 'playwright-chromium'
import { normalizeBase, startStaticServer } from './lib/static-server.mjs'

const repositoryName = process.env.GITHUB_REPOSITORY?.split('/').filter(Boolean).at(-1) || 'JoJo-Git'
const base = normalizeBase(process.env.PAGES_BASE ?? `/${repositoryName}/`)
const dist = path.resolve('dist')
const sourcePath = path.resolve('slides.md')
const readerDir = path.join(dist, 'reader')
const issues = []
const fail = message => issues.push(message)

const [source, manifestSource, readerHtml] = await Promise.all([
  fs.readFile(sourcePath, 'utf8'),
  fs.readFile(path.join(readerDir, 'reader-manifest.json'), 'utf8'),
  fs.readFile(path.join(readerDir, 'index.html'), 'utf8'),
])
const deck = parseSync(source, sourcePath)
const manifest = JSON.parse(manifestSource)
const expectedSlides = deck.slides.length
const expectedNotes = deck.slides.filter(slide => Boolean(slide.note?.trim())).length
const sourceHash = createHash('sha256').update(source).digest('hex')

if (manifest.slideCount !== expectedSlides)
  fail(`manifest has ${manifest.slideCount}/${expectedSlides} slides`)
if (manifest.noteCount !== expectedNotes)
  fail(`manifest has ${manifest.noteCount}/${expectedNotes} public notes`)
if (manifest.thumbnailCount !== expectedSlides)
  fail(`manifest has ${manifest.thumbnailCount}/${expectedSlides} thumbnails`)
if (manifest.sourceHash !== sourceHash)
  fail('Reader manifest source hash does not match slides.md')
if ((readerHtml.match(/data-reader-slide="/g) ?? []).length !== expectedSlides)
  fail('Reader HTML does not contain one static article per slide')
if (/<iframe(?:\s|>)/i.test(readerHtml))
  fail('Reader must not depend on an iframe')

for (const slide of manifest.slides) {
  try {
    await fs.access(path.join(readerDir, slide.thumbnail))
  }
  catch {
    fail(`missing thumbnail for slide ${slide.number}: ${slide.thumbnail}`)
  }
}

const server = await startStaticServer({
  root: dist,
  base,
  spaFallback: true,
  spaFallbackStatus: 404,
})
const waitForReaderThumbnails = async (page) => {
  const loadedThumbnails = await page.locator('.reader-slide__figure img').evaluateAll(async (images) => {
    for (const image of images)
      image.loading = 'eager'

    await Promise.all(images.map((image) => {
      if (image.complete) {
        if (image.naturalWidth > 0)
          return Promise.resolve()
        return Promise.reject(new Error(`thumbnail failed to load: ${image.currentSrc || image.src}`))
      }

      return new Promise((resolve, reject) => {
        image.addEventListener('load', resolve, { once: true })
        image.addEventListener(
          'error',
          () => reject(new Error(`thumbnail failed to load: ${image.currentSrc || image.src}`)),
          { once: true },
        )
      })
    }))

    return images.length
  })

  if (loadedThumbnails !== expectedSlides)
    fail(`Reader loaded ${loadedThumbnails}/${expectedSlides} thumbnails for screenshot QA`)
}
let browser

try {
  browser = await chromium.launch()
  const page = await browser.newPage({
    viewport: { width: 1280, height: 720 },
    colorScheme: 'dark',
  })
  page.on('pageerror', error => fail(`page error: ${error.message}`))
  page.on('console', (message) => {
    if (message.type() === 'error' && !message.text().startsWith('Failed to load resource:'))
      fail(`console error: ${message.text()}`)
  })
  page.on('response', (response) => {
    const url = new URL(response.url())
    if (url.origin === server.origin && response.status() >= 400)
      fail(`response error: ${response.status()} ${response.url()}`)
  })
  page.on('requestfailed', (request) => {
    const url = new URL(request.url())
    if (url.origin === server.origin)
      fail(`request failed: ${request.failure()?.errorText || 'unknown'} ${request.url()}`)
  })

  const response = await page.goto(`${server.baseUrl}reader/`, { waitUntil: 'networkidle' })
  if (response?.status() !== 200)
    fail(`Reader entry returned HTTP ${response?.status() ?? 'unknown'}, expected 200`)
  await page.waitForSelector('#reader-main')

  const structure = await page.evaluate(() => {
    const ids = [...document.querySelectorAll('[id]')].map(element => element.id)
    const duplicateIds = [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))]
    return {
      lang: document.documentElement.lang,
      main: document.querySelectorAll('main').length,
      h1: document.querySelectorAll('h1').length,
      h2: document.querySelectorAll('.reader-slide h2').length,
      slides: document.querySelectorAll('[data-reader-slide]').length,
      notes: document.querySelectorAll('.reader-note').length,
      duplicateIds,
      description: document.querySelector('meta[name="description"]')?.getAttribute('content') ?? '',
      canonical: document.querySelector('link[rel="canonical"]')?.href ?? '',
      title: document.title,
    }
  })
  if (structure.lang !== 'ja')
    fail(`Reader language is "${structure.lang}", expected "ja"`)
  if (structure.main !== 1 || structure.h1 !== 1)
    fail(`Reader needs one main and one h1 (found main=${structure.main}, h1=${structure.h1})`)
  if (structure.h2 !== expectedSlides || structure.slides !== expectedSlides)
    fail(`Reader headings/articles do not match ${expectedSlides} slides`)
  if (structure.notes !== expectedNotes)
    fail(`Reader rendered ${structure.notes}/${expectedNotes} notes`)
  if (structure.duplicateIds.length)
    fail(`Reader has duplicate ids: ${structure.duplicateIds.join(', ')}`)
  if (!structure.description || structure.description.includes('##') || structure.description.includes('\\n'))
    fail(`Reader metadata description is not plain text: ${structure.description}`)
  if (!structure.canonical.endsWith(`${base}reader/`))
    fail(`Reader canonical URL is not base-safe: ${structure.canonical}`)
  if (!structure.title.includes('Reader'))
    fail(`Reader document title is incomplete: ${structure.title}`)

  const imageIssues = await page.locator('.reader-slide__figure img').evaluateAll(images => images.flatMap((image, index) => {
    const errors = []
    if (!image.getAttribute('alt')?.trim())
      errors.push(`image ${index + 1} has no alt text`)
    if (image.getAttribute('width') !== '980' || image.getAttribute('height') !== '552')
      errors.push(`image ${index + 1} has no intrinsic size`)
    const expectedLoading = index === 0 ? 'eager' : 'lazy'
    if (image.getAttribute('loading') !== expectedLoading)
      errors.push(`image ${index + 1} loading is not ${expectedLoading}`)
    return errors
  }))
  issues.push(...imageIssues)

  const linkIssues = await page.locator('a[target="_blank"]').evaluateAll(anchors => anchors.flatMap((anchor) => {
    const rel = anchor.getAttribute('rel') ?? ''
    const label = anchor.textContent?.replace(/\s+/g, ' ').trim() ?? anchor.href
    return rel.split(/\s+/).includes('noopener') ? [] : [`external link lacks noopener: ${label}`]
  }))
  issues.push(...linkIssues)

  const searchCandidate = manifest.slides.find(slide => slide.title.length >= 8)?.title
    ?? manifest.slides[0]?.title
  const search = page.locator('#reader-search')
  await search.fill(searchCandidate)
  await page.waitForFunction(() => {
    const visible = [...document.querySelectorAll('[data-reader-slide]')]
      .filter(element => !(element instanceof HTMLElement) || !element.hidden)
    return visible.length > 0 && visible.length < document.querySelectorAll('[data-reader-slide]').length
  })
  const visibleAfterSearch = await page.locator('[data-reader-slide]:not([hidden])').count()
  if (visibleAfterSearch <= 0 || visibleAfterSearch >= expectedSlides)
    fail(`Reader search returned ${visibleAfterSearch}/${expectedSlides} slides`)
  await page.locator('[data-reader-search-clear]').click()
  if (await page.locator('[data-reader-slide]:not([hidden])').count() !== expectedSlides)
    fail('Reader search clear did not restore every slide')

  await page.locator('.reader-toc__list a').nth(1).click()
  await page.waitForFunction(() => location.hash === '#slide-2' && document.activeElement?.id === 'slide-2')
  await page.evaluate(() => window.history.back())
  await page.waitForFunction(() => location.hash === '')

  const directMobilePage = await browser.newPage({
    viewport: { width: 390, height: 844 },
    colorScheme: 'dark',
  })
  await directMobilePage.goto(`${server.baseUrl}reader/`, { waitUntil: 'networkidle' })
  const directMobile = await directMobilePage.evaluate(() => {
    const toc = document.querySelector('.reader-toc')
    const title = document.querySelector('.reader-intro__title')
    const header = document.querySelector('.reader-top')
    const rail = document.querySelector('.reader-rail')
    return {
      tocOpen: toc instanceof HTMLDetailsElement && toc.open,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      titleOverflow: title instanceof HTMLElement ? title.scrollWidth - title.clientWidth : Number.POSITIVE_INFINITY,
      titleWhiteSpace: title ? getComputedStyle(title).whiteSpace : '',
      headerBackground: header ? getComputedStyle(header).backgroundColor : '',
      railBackground: rail ? getComputedStyle(rail).backgroundColor : '',
    }
  })
  if (directMobile.tocOpen)
    fail('Reader table of contents must start collapsed on a direct mobile visit')
  if (directMobile.overflow > 1 || directMobile.titleOverflow > 1 || directMobile.titleWhiteSpace !== 'nowrap')
    fail(`Reader mobile title wraps or overflows at 390px: ${JSON.stringify(directMobile)}`)
  if (directMobile.headerBackground !== 'rgb(7, 8, 13)' || directMobile.railBackground !== 'rgb(7, 8, 13)')
    fail('Reader sticky chrome must be opaque so scrolled text cannot bleed through')

  await directMobilePage.setViewportSize({ width: 320, height: 720 })
  const compactMobile = await directMobilePage.evaluate(() => {
    const title = document.querySelector('.reader-intro__title')
    return {
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      titleOverflow: title instanceof HTMLElement ? title.scrollWidth - title.clientWidth : Number.POSITIVE_INFINITY,
    }
  })
  if (compactMobile.overflow > 1 || compactMobile.titleOverflow > 1)
    fail(`Reader wraps or overflows at 320px: ${JSON.stringify(compactMobile)}`)
  await directMobilePage.close()

  await page.setViewportSize({ width: 390, height: 844 })
  const mobileLayout = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    noteSize: Number.parseFloat(getComputedStyle(document.querySelector('.reader-note')).fontSize),
    noteLineHeight: Number.parseFloat(getComputedStyle(document.querySelector('.reader-note')).lineHeight),
  }))
  if (mobileLayout.overflow > 1)
    fail(`Reader has ${mobileLayout.overflow}px horizontal overflow at 390px`)
  if (mobileLayout.noteSize < 16 || mobileLayout.noteLineHeight < 24)
    fail(`Reader note typography is too small: ${mobileLayout.noteSize}px / ${mobileLayout.noteLineHeight}px`)

  const touchSelectors = [
    '.reader-toc > summary',
    '#reader-search',
    '[data-reader-search-clear]',
    '.reader-slide__deck-link',
  ]
  for (const selector of touchSelectors) {
    const box = await page.locator(selector).first().boundingBox()
    if (!box || box.width < 44 || box.height < 44)
      fail(`Reader touch target is below 44px: ${selector} (${box?.width ?? 0}x${box?.height ?? 0})`)
  }

  const summary = page.locator('.reader-toc > summary')
  if (!await page.locator('.reader-toc').evaluate(details => details.open))
    await summary.click()
  await page.locator('.reader-toc__list a').nth(1).click()
  await page.waitForFunction(() => location.hash === '#slide-2' && document.activeElement?.id === 'slide-2')

  if (process.env.QA_SCREENSHOTS === '1') {
    const screenshotDir = path.resolve('_qa/reader')
    await fs.mkdir(screenshotDir, { recursive: true })
    await waitForReaderThumbnails(page)
    await page.screenshot({ path: path.join(screenshotDir, 'mobile.png'), fullPage: true })
    await page.setViewportSize({ width: 1440, height: 1000 })
    await page.goto(`${server.baseUrl}reader/`, { waitUntil: 'networkidle' })
    await waitForReaderThumbnails(page)
    await page.screenshot({ path: path.join(screenshotDir, 'desktop.png'), fullPage: true })
  }

  await page.emulateMedia({ media: 'print' })
  const printState = await page.evaluate(() => ({
    header: getComputedStyle(document.querySelector('.reader-top')).display,
    rail: getComputedStyle(document.querySelector('.reader-rail')).display,
    main: getComputedStyle(document.querySelector('main')).display,
    metaColor: getComputedStyle(document.querySelector('.reader-slide__meta')).color,
    sourceColor: getComputedStyle(document.querySelector('.reader-sources a')).color,
  }))
  if (
    printState.header !== 'none'
    || printState.rail !== 'none'
    || printState.main === 'none'
    || printState.metaColor !== 'rgb(17, 17, 17)'
    || printState.sourceColor !== 'rgb(17, 17, 17)'
  ) {
    fail(`Reader print layout is incomplete: ${JSON.stringify(printState)}`)
  }

  await page.emulateMedia({ media: 'screen', reducedMotion: 'reduce' })
  if (await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior) !== 'auto')
    fail('Reader does not disable smooth scrolling for reduced motion')

  const noJsPage = await browser.newPage({
    viewport: { width: 390, height: 844 },
    javaScriptEnabled: false,
  })
  const noJsResponse = await noJsPage.goto(`${server.baseUrl}reader/`, { waitUntil: 'domcontentloaded' })
  if (noJsResponse?.status() !== 200
    || await noJsPage.locator('main').count() !== 1
    || await noJsPage.locator('[data-reader-slide]').count() !== expectedSlides) {
    fail('Reader content is not complete without JavaScript')
  }
  await noJsPage.close()
}
catch (error) {
  fail(error instanceof Error ? error.message : String(error))
}
finally {
  await browser?.close()
  await server.close()
}

if (issues.length) {
  console.error(`Reader QA failed with ${issues.length} issue(s):`)
  for (const issue of [...new Set(issues)])
    console.error(`- ${issue}`)
  process.exitCode = 1
}
else {
  console.log(`Reader QA passed: ${expectedSlides} slides, ${expectedNotes} notes, physical 200, semantics, no-JS content, search, focus, mobile, touch, print, metadata, and source hash checked at ${base}.`)
}
