import fs from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import { chromium } from 'playwright-chromium'
import { startStaticServer } from './lib/static-server.mjs'

const host = '127.0.0.1'
const repositoryName = process.env.GITHUB_REPOSITORY?.split('/').filter(Boolean).at(-1) || 'JoJo-Git'
const rawBase = process.env.PAGES_BASE ?? `/${repositoryName}/`
const baseName = rawBase.trim().replace(/^\/+|\/+$/g, '')
const base = baseName ? `/${baseName}/` : '/'
const dist = path.resolve('dist')
const indexFile = path.join(dist, 'index.html')
const notFoundFile = path.join(dist, '404.html')
const issues = []

await Promise.all([fs.access(indexFile), fs.access(notFoundFile)])

const staticServer = await startStaticServer({
  root: dist,
  base,
  host,
  spaFallback: true,
  spaFallbackStatus: 404,
})
const origin = staticServer.origin

let browser
try {
  browser = await chromium.launch()
  const page = await browser.newPage({
    viewport: { width: 1280, height: 720 },
    colorScheme: 'dark',
  })
  const waitForPath = async (expectedPath) => {
    const expected = expectedPath.replace(/\/+$/, '') || '/'
    try {
      await page.waitForFunction(
        target => (window.location.pathname.replace(/\/+$/, '') || '/') === target,
        expected,
        { timeout: 10_000 },
      )
    }
    catch {
      throw new Error(`expected path ${expected}, got ${new URL(page.url()).pathname}`)
    }
  }

  page.on('pageerror', (error) => {
    if (error.name !== 'NotAllowedError' || !error.message.includes('Wake Lock'))
      issues.push(`page error: ${error.message}`)
  })
  page.on('console', (message) => {
    if (message.type() !== 'error')
      return
    const text = message.text()
    if (
      !text.includes('Wake Lock permission request denied')
      && !text.startsWith('Failed to load resource:')
    )
      issues.push(`console error: ${text}`)
  })
  page.on('response', (response) => {
    const url = new URL(response.url())
    const isPagesRouteFallback = response.status() === 404
      && response.request().resourceType() === 'document'
      && url.pathname.startsWith(base)
      && !path.posix.extname(url.pathname)
    if (response.status() >= 400 && !isPagesRouteFallback)
      issues.push(`response error: ${response.status()} ${response.url()}`)
  })
  page.on('requestfailed', (request) => {
    const error = request.failure()?.errorText || 'unknown error'
    if (error !== 'net::ERR_ABORTED')
      issues.push(`request failed: ${error} ${request.url()}`)
  })

  await page.goto(`${origin}${base}1`, { waitUntil: 'networkidle' })
  await page.waitForSelector('.slidev-page-1 .slidev-layout', { timeout: 15_000 })
  if (await page.evaluate(() => document.documentElement.lang) !== 'ja')
    issues.push('document language is not ja')
  const description = await page.locator('meta[name="description"]').getAttribute('content')
  if (!description || description.includes('##') || description.includes('\\n') || /^".*"$/.test(description))
    issues.push(`deck metadata description is not plain text: ${description}`)

  await page.keyboard.press('ArrowRight')
  await page.waitForURL(url => url.pathname === `${base}2`, { timeout: 10_000 })
  await page.waitForLoadState('networkidle')
  if (new URL(page.url()).pathname.includes(`${baseName}/${baseName}/`))
    issues.push(`navigation duplicated the base path: ${page.url()}`)
  await page.evaluate(() => window.history.back())
  await waitForPath(`${base}1`)
  await page.evaluate(() => window.history.forward())
  await waitForPath(`${base}2`)

  await page.goto(`${origin}${base}12`, { waitUntil: 'networkidle' })
  await page.reload({ waitUntil: 'networkidle' })
  await page.waitForSelector('.slidev-page-12 .slidev-layout', { timeout: 15_000 })

  await page.goto(`${origin}${base}13`, { waitUntil: 'networkidle' })
  const glossaryTerm = page.locator('.slidev-page-13 .gterm[data-term="clone"]').nth(1)
  await glossaryTerm.waitFor({ state: 'visible' })
  await page.waitForFunction(
    element => element?.getAttribute('role') === 'link' && element?.getAttribute('tabindex') === '0',
    await glossaryTerm.elementHandle(),
  )
  await glossaryTerm.focus()
  await page.keyboard.press('Enter')
  await waitForPath(`${base}glossary`)
  await page.waitForSelector('.gl__item.is-hit', { timeout: 10_000 })
  await page.waitForFunction(() => document.activeElement?.classList.contains('gl__item'))
  const glossaryBack = page.locator('.gl__back')
  if (!await glossaryBack.isVisible())
    issues.push('glossary back button is not visible after an inline term jump')
  else {
    await glossaryBack.click()
    await waitForPath(`${base}13`)
    await page.waitForFunction(() => {
      const terms = document.querySelectorAll('.slidev-page-13 .gterm[data-term="clone"]')
      return document.activeElement === terms[1]
    })
    await page.evaluate(() => window.history.back())
    await waitForPath(`${base}12`)
  }

  await page.setViewportSize({ width: 390, height: 844 })
  const hasViewportOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  )
  if (hasViewportOverflow)
    issues.push('390px viewport has horizontal document overflow')

  const readerResponse = await page.goto(`${origin}${base}reader/`, { waitUntil: 'networkidle' })
  if (readerResponse?.status() !== 200)
    issues.push(`Reader entry returned HTTP ${readerResponse?.status() ?? 'unknown'}, expected 200`)
  await page.waitForSelector('#reader-main', { timeout: 15_000 })
}
catch (error) {
  issues.push(error instanceof Error ? error.message : String(error))
}
finally {
  await browser?.close()
  await staticServer.close()
}

if (issues.length) {
  console.error(`Pages QA failed for base ${base}:`)
  for (const issue of [...new Set(issues)])
    console.error(`- ${issue}`)
  process.exitCode = 1
}
else {
  console.log(`Pages QA passed: navigation history, deep reload, glossary focus/back, metadata, narrow viewport, and physical Reader entry checked at ${base}.`)
}
