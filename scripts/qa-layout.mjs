import fs from 'node:fs/promises'
import net from 'node:net'
import path from 'node:path'
import process from 'node:process'
import { spawn } from 'node:child_process'
import { chromium } from 'playwright-chromium'
import { parseSync } from '@slidev/parser'

const host = 'localhost'
const findFreePort = () => new Promise((resolve, reject) => {
  const server = net.createServer()
  server.unref()
  server.once('error', reject)
  server.listen(0, () => {
    const address = server.address()
    if (!address || typeof address === 'string') {
      server.close()
      reject(new Error('Could not reserve a QA port'))
      return
    }
    server.close(() => resolve(address.port))
  })
})

const port = process.env.QA_PORT
  ? Number(process.env.QA_PORT)
  : await findFreePort()
const origin = `http://${host}:${port}`
const screenshots = process.env.QA_SCREENSHOTS === '1'
const source = await fs.readFile('slides.md', 'utf8')
const deck = parseSync(source, path.resolve('slides.md'))
const slideCount = deck.slides.length
let activeChapter = '導入'
const expectedChapters = deck.slides.map((slide) => {
  const chapter = slide.frontmatter?.chapter
  if (typeof chapter === 'string' && chapter.length > 0)
    activeChapter = chapter
  return activeChapter
})
const expectedChrome = deck.slides.map((slide, index) => (
  index > 0
  && index < deck.slides.length - 1
  && slide.frontmatter?.foot !== false
))
const issues = []
const serverOutput = []

const slidev = path.resolve('node_modules', '@slidev', 'cli', 'bin', 'slidev.mjs')
const devServer = spawn(
  process.execPath,
  [slidev, '--port', String(port), '--log', 'silent'],
  { stdio: ['ignore', 'pipe', 'pipe'] },
)

for (const stream of [devServer.stdout, devServer.stderr]) {
  stream.setEncoding('utf8')
  stream.on('data', chunk => serverOutput.push(chunk))
}

const waitForServer = async () => {
  const deadline = Date.now() + 30_000
  while (Date.now() < deadline) {
    try {
      const response = await fetch(origin)
      if (response.ok)
        return
    }
    catch {
      // The dev server is still starting.
    }
    await new Promise(resolve => setTimeout(resolve, 250))
  }
  throw new Error(`Slidev did not become ready at ${origin}`)
}

let browser
try {
  await waitForServer()
  if (screenshots)
    await fs.mkdir('_qa/screenshots', { recursive: true })

  browser = await chromium.launch()
  const page = await browser.newPage({
    viewport: { width: 1960, height: 1104 },
    colorScheme: 'dark',
  })

  page.on('pageerror', error => {
    if (error.name !== 'NotAllowedError' || !error.message.includes('Wake Lock'))
      issues.push(`browser page error: ${error.message}`)
  })
  page.on('console', message => {
    if (message.type() !== 'error')
      return
    const text = message.text()
    if (
      !text.includes('Wake Lock permission request denied')
      && !text.startsWith('Failed to load resource:')
    )
      issues.push(`browser console error: ${text}`)
  })
  page.on('response', (response) => {
    const status = response.status()
    const url = response.url()
    if (status >= 400 && !url.endsWith('/favicon.ico'))
      issues.push(`browser response error: ${status} ${url}`)
  })
  page.on('requestfailed', (request) => {
    const error = request.failure()?.errorText || 'unknown error'
    const pathname = new URL(request.url()).pathname
    if (error === 'net::ERR_ABORTED' && pathname === '/@server-reactive/nav')
      return
    issues.push(`browser request failed: ${error} ${request.url()}`)
  })

  await page.goto(`${origin}/1`, { waitUntil: 'networkidle' })
  await page.waitForSelector('.slidev-page-1 .slidev-layout', { timeout: 15_000 })
  const documentLanguage = await page.evaluate(() => document.documentElement.lang)
  if (documentLanguage !== 'ja')
    issues.push(`document language is "${documentLanguage || '(empty)'}", expected "ja"`)

  for (let number = 1; number <= slideCount; number++) {
    await page.goto(`${origin}/${number}`, { waitUntil: 'networkidle' })
    try {
      await page.waitForSelector(`.slidev-page-${number} .slidev-layout`, { timeout: 10_000 })
    }
    catch {
      issues.push(`slide ${number}: active layout did not become ready`)
      continue
    }
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(80)

    const result = await page.evaluate((current) => {
      const pageRoot = document.querySelector(`.slidev-page-${current}`)
      const layout = pageRoot?.querySelector('.slidev-layout')
      if (!pageRoot || !layout)
        return { missing: true }

      const layoutRect = layout.getBoundingClientRect()
      const scale = layout.offsetWidth ? layoutRect.width / layout.offsetWidth : 1
      const h1 = layout.querySelector('h1')
      const h1Top = h1 ? (h1.getBoundingClientRect().top - layoutRect.top) / scale : null
      const overflowY = Math.max(0, layout.scrollHeight - layout.clientHeight)
      const overflowX = Math.max(0, layout.scrollWidth - layout.clientWidth)
      const chrome = document.querySelector('.deck-chrome')
      const chromePresent = Boolean(chrome && getComputedStyle(chrome).display !== 'none')
      const chromeOutside = chrome
        ? [...chrome.querySelectorAll('.deck-chrome__rail, .deck-chrome__footer')]
            .filter((element) => {
              const rect = element.getBoundingClientRect()
              const tolerance = 2
              return rect.left < layoutRect.left - tolerance
                || rect.right > layoutRect.right + tolerance
                || rect.top < layoutRect.top - tolerance
                || rect.bottom > layoutRect.bottom + tolerance
            })
            .map(element => element.className)
        : []

      const ignored = '.section__chno, .cover__art, .gb, [aria-hidden="true"]'
      const outside = [...layout.querySelectorAll('*')]
        .filter((element) => {
          if (element.matches(ignored) || element.closest(ignored))
            return false
          const style = getComputedStyle(element)
          if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0)
            return false
          const rect = element.getBoundingClientRect()
          if (!rect.width || !rect.height)
            return false
          const tolerance = 2
          return rect.left < layoutRect.left - tolerance
            || rect.right > layoutRect.right + tolerance
            || rect.top < layoutRect.top - tolerance
            || rect.bottom > layoutRect.bottom + tolerance
        })
        .slice(0, 8)
        .map(element => ({
          tag: element.tagName.toLowerCase(),
          className: typeof element.className === 'string' ? element.className : '',
          text: element.textContent?.trim().replace(/\s+/g, ' ').slice(0, 70) || '',
        }))

      return {
        missing: false,
        h1Top,
        overflowX,
        overflowY,
        outside,
        isSection: layout.classList.contains('section'),
        chromePresent,
        chromeOutside,
        chromeChapter: chrome?.querySelector('.deck-chrome__chapter')?.textContent?.trim() || '',
        chromePage: chrome?.querySelector('.deck-chrome__page')?.textContent?.trim().replace(/\s+/g, ' ') || '',
      }
    }, number)

    if (result.missing) {
      issues.push(`slide ${number}: active layout not found`)
      continue
    }
    if (result.overflowX > 1 || result.overflowY > 1)
      issues.push(`slide ${number}: layout scroll overflow x=${result.overflowX}px y=${result.overflowY}px`)
    if (!result.isSection && result.h1Top !== null && result.h1Top < 34)
      issues.push(`slide ${number}: heading top margin is only ${result.h1Top.toFixed(1)}px`)
    for (const item of result.outside)
      issues.push(`slide ${number}: ${item.tag}.${item.className} leaves the canvas (${item.text})`)
    const shouldShowChrome = expectedChrome[number - 1]
    if (shouldShowChrome && !result.chromePresent)
      issues.push(`slide ${number}: deck chrome is missing`)
    if (!shouldShowChrome && result.chromePresent)
      issues.push(`slide ${number}: deck chrome should be hidden`)
    if (shouldShowChrome && result.chromeChapter !== expectedChapters[number - 1])
      issues.push(`slide ${number}: chapter label is "${result.chromeChapter}", expected "${expectedChapters[number - 1]}"`)
    const expectedPage = `${String(number).padStart(2, '0')} / ${String(slideCount).padStart(2, '0')}`
    if (shouldShowChrome && result.chromePage !== expectedPage)
      issues.push(`slide ${number}: page label is "${result.chromePage}", expected "${expectedPage}"`)
    for (const className of result.chromeOutside)
      issues.push(`slide ${number}: ${className} leaves the canvas`)

    if (screenshots) {
      await page.screenshot({
        path: `_qa/screenshots/${String(number).padStart(2, '0')}.png`,
        fullPage: false,
      })
    }
  }
}
catch (error) {
  issues.push(error instanceof Error ? error.message : String(error))
}
finally {
  await browser?.close()
  devServer.kill('SIGTERM')
}

if (issues.length) {
  console.error(`Layout QA failed with ${issues.length} issue(s):`)
  for (const issue of [...new Set(issues)])
    console.error(`- ${issue}`)
  if (serverOutput.length)
    console.error(serverOutput.join('').trim())
  process.exitCode = 1
}
else {
  console.log(`Layout QA passed: ${slideCount} slides checked at 1960x1104.`)
}
