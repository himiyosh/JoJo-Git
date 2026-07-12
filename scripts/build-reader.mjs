import { createHash } from 'node:crypto'
import { promises as fs } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse } from '@slidev/parser'
import { chromium } from 'playwright-chromium'
import { renderReader } from '../reader/template.mjs'
import { noteIsPrivate } from './lib/reader-policy.mjs'
import { normalizeBase, startStaticServer } from './lib/static-server.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const PROTECTED_OUTPUT_ROOTS = new Set([
  '.git',
  '.github',
  'components',
  'composables',
  'node_modules',
  'public',
  'reader',
  'scripts',
  'setup',
])

function normalizeText(value = '') {
  return String(value).replace(/\s+/g, ' ').trim()
}

function safeLink(link) {
  try {
    const url = new URL(link.href)
    if (!['http:', 'https:'].includes(url.protocol))
      return null
    return {
      href: url.href,
      label: normalizeText(link.label) || url.hostname,
    }
  }
  catch {
    return null
  }
}

function uniqueLinks(links) {
  const seen = new Set()
  return links
    .map(safeLink)
    .filter(Boolean)
    .filter((link) => {
      if (seen.has(link.href))
        return false
      seen.add(link.href)
      return true
    })
}

async function extractSemanticBlocks(locator) {
  return locator.evaluate((root) => {
    const selector = 'h2, h3, p, blockquote, ul, ol, table, pre, figcaption, .tk'
    const excluded = [
      '.cover__foot',
      '.deck-chrome',
      '.deck-foot',
      '.deck-ribbon',
      '.section__chno',
      '.slidev-note',
      'script',
      'style',
      'svg',
      '[aria-hidden="true"]',
    ].join(', ')

    const clean = value => (value ?? '').replace(/\s+/g, ' ').trim()
    const visible = (element) => {
      const style = getComputedStyle(element)
      return style.display !== 'none'
        && style.visibility !== 'hidden'
        && Number(style.opacity) !== 0
        && element.getBoundingClientRect().width > 0
        && element.getBoundingClientRect().height > 0
    }
    const candidates = [...root.querySelectorAll(selector)]
    const blocks = candidates.flatMap((element) => {
      if (!(element instanceof HTMLElement)
        || element.closest(excluded)
        || !visible(element)
        || (!element.matches('.tk') && element.closest('.tk'))
        || (!element.matches('ul, ol') && element.closest('ul, ol'))
        || (!element.matches('table') && element.closest('table'))
        || (!element.matches('pre') && element.closest('pre'))) {
        return []
      }

      const text = clean(element.innerText)
      if (!text)
        return []
      if (element.matches('.tk'))
        return [{ type: 'takeaway', text }]
      if (element.matches('h2, h3'))
        return [{ type: 'heading', text }]
      if (element.matches('p'))
        return [{ type: 'paragraph', text }]
      if (element.matches('figcaption'))
        return [{ type: 'caption', text }]
      if (element.matches('blockquote'))
        return [{ type: 'quote', text }]
      if (element.matches('pre'))
        return [{ type: 'code', text }]
      if (element.matches('ul, ol')) {
        const items = [...element.children]
          .filter(child => child.tagName === 'LI')
          .map(child => clean(child.innerText))
          .filter(Boolean)
        return items.length
          ? [{ type: 'list', ordered: element.tagName === 'OL', items }]
          : []
      }
      if (element.matches('table')) {
        const rows = [...element.querySelectorAll('tr')]
          .map(row => [...row.querySelectorAll(':scope > th, :scope > td')]
            .map(cell => clean(cell.innerText)))
          .filter(row => row.some(Boolean))
        return rows.length ? [{ type: 'table', rows }] : []
      }
      return []
    })

    return blocks
      .filter((block, index, all) => (
        index === 0 || JSON.stringify(block) !== JSON.stringify(all[index - 1])
      ))
      .slice(0, 18)
  })
}

async function extractExternalLinks(locator) {
  return locator.locator('a[href]').evaluateAll(anchors => anchors.flatMap((anchor) => {
    const url = new URL(anchor.href)
    if (url.origin === location.origin)
      return []
    const label = anchor.cloneNode(true)
    label.querySelectorAll('[aria-hidden="true"]').forEach(element => element.remove())
    return [{
      href: url.href,
      label: label.textContent ?? '',
    }]
  }))
}

export function readerSlideUrl(baseUrl, number, routerMode = 'history') {
  if (routerMode === 'hash')
    return `${baseUrl}#/${number}`
  return new URL(String(number), baseUrl).href
}

function thumbnailPath(number) {
  return `thumbnails/slide-${String(number).padStart(2, '0')}.jpg`
}

function searchText(slide) {
  const blockText = slide.blocks.flatMap((block) => {
    if (block.type === 'list')
      return block.items
    if (block.type === 'table')
      return block.rows.flat()
    return block.text ? [block.text] : []
  })
  return normalizeText([
    slide.title,
    slide.chapter,
    slide.note,
    ...blockText,
    ...slide.links.flatMap(link => [link.label, link.href]),
  ].join(' '))
}

function firstPathSegment(relative) {
  return relative.split(path.sep).filter(Boolean)[0] ?? ''
}

export async function assertSafeBuildOutput(out = 'dist') {
  if (!out)
    throw new Error('Build output path is required.')
  const output = path.resolve(ROOT, out)
  const relative = path.relative(ROOT, output)
  if (!relative || relative.startsWith('..') || path.isAbsolute(relative))
    throw new Error(`Build output "${out}" would overwrite or escape repository source assets.`)
  if (PROTECTED_OUTPUT_ROOTS.has(firstPathSegment(relative)))
    throw new Error(`Build output "${out}" would overwrite repository source assets.`)
  return output
}

export async function cleanReaderOutput({ out = 'dist' } = {}) {
  const outDir = await assertSafeBuildOutput(out)
  await fs.rm(path.join(outDir, 'reader'), { recursive: true, force: true })
}

export async function buildReader({
  out = 'dist',
  base = '/',
  source = 'slides.md',
  includeNotes = true,
  routerMode,
} = {}) {
  const outDir = await assertSafeBuildOutput(out)
  const indexFile = path.join(outDir, 'index.html')
  await fs.access(indexFile)

  const readerDir = path.join(outDir, 'reader')
  const thumbnailsDir = path.join(readerDir, 'thumbnails')
  await fs.rm(readerDir, { recursive: true, force: true })
  await fs.mkdir(thumbnailsDir, { recursive: true })

  const sourcePath = path.resolve(ROOT, source)
  const markdown = await fs.readFile(sourcePath, 'utf8')
  const deck = await parse(markdown, sourcePath)
  const effectiveRouterMode = routerMode
    ?? deck.slides[0]?.frontmatter?.routerMode
    ?? deck.headmatter?.routerMode
    ?? 'history'
  if (!['hash', 'history'].includes(effectiveRouterMode))
    throw new Error(`Reader does not support router mode "${effectiveRouterMode}".`)

  const server = await startStaticServer({
    root: outDir,
    base: normalizeBase(base),
    spaFallback: true,
    spaFallbackStatus: 200,
  })
  let browser
  const unexpectedErrors = []

  try {
    browser = await chromium.launch({ headless: true })
    const page = await browser.newPage({
      viewport: { width: 980, height: 552 },
      colorScheme: 'dark',
      reducedMotion: 'reduce',
    })
    page.on('pageerror', (error) => {
      if (error.name !== 'NotAllowedError' || !error.message.includes('Wake Lock'))
        unexpectedErrors.push(`page error: ${error.message}`)
    })
    page.on('console', (message) => {
      if (message.type() !== 'error')
        return
      const text = message.text()
      if (!text.includes('Wake Lock permission request denied')
        && !text.startsWith('Failed to load resource:')) {
        unexpectedErrors.push(`console error: ${text}`)
      }
    })

    const slides = []
    let chapter = '導入'
    for (let index = 0; index < deck.slides.length; index += 1) {
      const number = index + 1
      const parsedSlide = deck.slides[index]
      if (parsedSlide.frontmatter?.chapter)
        chapter = normalizeText(parsedSlide.frontmatter.chapter)

      await page.goto(readerSlideUrl(server.baseUrl, number, effectiveRouterMode), {
        waitUntil: 'networkidle',
      })
      const slide = page.locator(`.slidev-page-${number} .slidev-layout`)
      await slide.waitFor({ state: 'visible', timeout: 15_000 })
      await page.evaluate(() => document.fonts.ready)
      await page.waitForTimeout(80)

      const relativeThumbnail = thumbnailPath(number)
      await slide.screenshot({
        path: path.join(readerDir, relativeThumbnail),
        type: 'jpeg',
        quality: 76,
        animations: 'disabled',
        scale: 'css',
      })

      const renderedTitle = normalizeText(
        await slide.locator('h1').first().textContent().catch(() => ''),
      )
      const title = renderedTitle
        || normalizeText(parsedSlide.title)
        || `スライド ${String(number).padStart(2, '0')}`
      const note = includeNotes ? normalizeText(parsedSlide.note ?? '') : ''
      if (includeNotes && !note)
        throw new Error(`Reader slide ${number} is missing its public presenter note.`)
      if (noteIsPrivate(note))
        throw new Error(`Reader slide ${number} contains a private-note marker.`)

      const blocks = await extractSemanticBlocks(slide)
      const links = uniqueLinks(await extractExternalLinks(slide))
      const readerSlide = {
        number,
        title,
        chapter,
        note,
        blocks,
        links,
        thumbnail: relativeThumbnail,
      }
      readerSlide.search = searchText(readerSlide)
      slides.push(readerSlide)
    }

    if (unexpectedErrors.length)
      throw new Error([...new Set(unexpectedErrors)].join('\n'))
    if (slides.length !== deck.slides.length)
      throw new Error(`Reader extracted ${slides.length}/${deck.slides.length} slides.`)

    const thumbnailFiles = await fs.readdir(thumbnailsDir)
    if (thumbnailFiles.length !== slides.length)
      throw new Error(`Reader generated ${thumbnailFiles.length}/${slides.length} thumbnails.`)

    const title = normalizeText(
      deck.slides[0]?.frontmatter?.title
      || deck.headmatter?.title
      || deck.config?.title
      || 'Git、こわくない',
    )
    const description = normalizeText(
      deck.slides[0]?.frontmatter?.info
      || deck.headmatter?.info
      || 'Gitを仕組みと安全な判断から学ぶ、日本語の入門Readerです。',
    )
    const sourceHash = createHash('sha256').update(markdown).digest('hex')
    const manifest = {
      version: 1,
      source: path.basename(sourcePath),
      sourceHash,
      routerMode: effectiveRouterMode,
      slideCount: slides.length,
      noteCount: slides.filter(slide => Boolean(slide.note)).length,
      thumbnailCount: thumbnailFiles.length,
      chapters: [...new Set(slides.map(slide => slide.chapter))],
      slides: slides.map(slide => ({
        number: slide.number,
        title: slide.title,
        chapter: slide.chapter,
        noteCharacters: [...slide.note].length,
        blocks: slide.blocks.length,
        sources: slide.links.length,
        thumbnail: slide.thumbnail,
      })),
    }

    await Promise.all([
      fs.writeFile(path.join(readerDir, 'index.html'), renderReader({
        title,
        description,
        slides,
        routerMode: effectiveRouterMode,
      })),
      fs.writeFile(
        path.join(readerDir, 'reader-manifest.json'),
        `${JSON.stringify(manifest, null, 2)}\n`,
      ),
      fs.copyFile(path.join(ROOT, 'reader', 'reader.css'), path.join(readerDir, 'reader.css')),
      fs.copyFile(path.join(ROOT, 'reader', 'reader.js'), path.join(readerDir, 'reader.js')),
    ])

    return {
      slides: slides.length,
      notes: manifest.noteCount,
      thumbnails: thumbnailFiles.length,
      outDir: readerDir,
    }
  }
  finally {
    await browser?.close()
    await server.close()
  }
}
