import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { parseSync } from '@slidev/parser'
import { noteIsPrivate } from './lib/reader-policy.mjs'

const entry = path.resolve(process.argv[2] || 'slides.md')
const source = fs.readFileSync(entry, 'utf8')
const deck = parseSync(source, entry)
const errors = []

const fail = message => errors.push(message)
const label = (slide) => {
  const title = slide.title || slide.frontmatter?.title || 'untitled'
  return `slide ${slide.index + 1} (${title})`
}

const expectedSlideCount = 36
if (deck.slides.length !== expectedSlideCount)
  fail(`deck has ${deck.slides.length} slides, expected ${expectedSlideCount}`)

if (deck.slides[0]?.frontmatter?.htmlAttrs?.lang !== 'ja')
  fail('headmatter must set htmlAttrs.lang to "ja"')

for (const slide of deck.slides) {
  const note = slide.note?.trim() || ''
  if (note.length < 150 || note.length > 350)
    fail(`${label(slide)} needs a reader-oriented presenter note of 150–350 characters (found ${note.length})`)
  if (noteIsPrivate(note))
    fail(`${label(slide)} contains a private-note marker but presenter notes are published in Reader`)

  const chapterNumberTag = [...slide.contentRaw.matchAll(/<[a-z][\w-]*\b([^>]*)>/gi)]
    .find((match) => {
      const classes = match[1].match(/\bclass\s*=\s*["']([^"']+)["']/i)?.[1].split(/\s+/) || []
      return classes.includes('section__chno')
    })
  if (chapterNumberTag) {
    const classes = String(slide.frontmatter?.class || '').split(/\s+/)
    if (!classes.includes('chapter-slide'))
      fail(`${label(slide)} has a chapter number without the dedicated chapter-slide layout`)
    if (!/\baria-hidden\s*=\s*["']true["']/i.test(chapterNumberTag[1]))
      fail(`${label(slide)} must hide its decorative chapter number from assistive technology`)
  }

  const externalLinks = slide.contentRaw.matchAll(/<a\b([^>]*\btarget=["']_blank["'][^>]*)>/gi)
  for (const match of externalLinks) {
    if (!/\brel=["'][^"']*\bnoopener\b[^"']*["']/i.test(match[1]))
      fail(`${label(slide)} has target="_blank" without rel="noopener"`)
  }
}

for (const file of ['slides.md', 'README.md']) {
  const content = fs.readFileSync(path.resolve(file), 'utf8')
  for (const match of content.matchAll(/<img\b([^>]*)>/gi)) {
    if (!/\balt=["'][^"']*["']/i.test(match[1]))
      fail(`${file} has an <img> without alt text`)
  }
}

const iconSource = fs.readFileSync(path.resolve('components/Ico.vue'), 'utf8')
const definedIcons = new Set([...iconSource.matchAll(/^\s{2}([a-z][a-z0-9]*):/gm)].map(match => match[1]))
for (const match of source.matchAll(/<Ico\s+name=["']([^"']+)["']/g)) {
  if (!definedIcons.has(match[1]))
    fail(`unknown icon name "${match[1]}" in slides.md`)
}

const glossarySource = fs.readFileSync(path.resolve('composables/glossary.ts'), 'utf8')
const glossaryIds = new Set([...glossarySource.matchAll(/\{\s*id:\s*'([^']+)'/g)].map(match => match[1]))
const glossaryLineArrays = [...glossarySource.matchAll(/\bshort:\s*\[/g)]
if (glossaryLineArrays.length !== glossaryIds.size)
  fail('every glossary definition must use explicit semantic line arrays')
const glossaryTags = [...source.matchAll(/<[a-z][\w-]*\b([^>]*)>/gi)]
  .filter(match => /\bclass=["'][^"']*\bgterm\b[^"']*["']/i.test(match[1]))
if (!glossaryTags.length)
  fail('slides.md must contain inline glossary terms')
for (const match of glossaryTags) {
  const term = match[1].match(/\bdata-term=["']([^"']+)["']/i)?.[1]
  if (!term)
    fail(`inline glossary term is missing data-term: ${match[0]}`)
  else if (!glossaryIds.has(term))
    fail(`unknown glossary term id "${term}" in slides.md`)
}

const stylesheet = fs.readFileSync(path.resolve('style.css'), 'utf8')
const colorToken = (name) => {
  const value = stylesheet.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, 'i'))?.[1]
  if (!value)
    fail(`style.css must define --${name} as a six-digit hex color for contrast QA`)
  return value
}
const luminance = (hex) => {
  const channels = [1, 3, 5].map(index => Number.parseInt(hex.slice(index, index + 2), 16) / 255)
  const [r, g, b] = channels.map(value => (
    value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  ))
  return (0.2126 * r) + (0.7152 * g) + (0.0722 * b)
}
const contrast = (foreground, background) => {
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a)
  return (values[0] + 0.05) / (values[1] + 0.05)
}
const backgrounds = ['bg-0', 'bg-1']
const textColors = ['ink', 'ink-soft', 'muted', 'brand-a', 'brand-b', 'accent-warm', 'accent-warn']
for (const backgroundName of backgrounds) {
  const background = colorToken(backgroundName)
  for (const foregroundName of textColors) {
    const foreground = colorToken(foregroundName)
    const ratio = contrast(foreground, background)
    if (ratio < 4.5)
      fail(`--${foregroundName} contrast on --${backgroundName} is ${ratio.toFixed(2)}:1, expected at least 4.5:1`)
  }
}

const discouragedCopy = [
  ['origin/main ＝ サーバーの main', 'origin/main is a local remote-tracking ref, not the server branch itself'],
  ['git checkout -b', 'use git switch -c in this beginner-oriented deck'],
  ['やり直し（安全）', 'do not label reset as unconditionally safe'],
  ['コミットは消えない', 'avoid absolute claims about commit reachability'],
  ['&lt;commit&gt;', 'HTML entities must not leak into inline code shown to learners'],
  ['追跡情報だけ', 'fetch also downloads Git objects and history'],
  ['作業ブランチへ戻るなら <code>git switch main</code>', 'preserve detached-HEAD commits before switching away'],
  ['元commitは完全に消える', 'squashed source commits can remain on source branches, clones, or reflogs'],
  ['squashを常に選ぶ', 'merge strategy must follow audit, history, and collaboration requirements'],
]
for (const [needle, reason] of discouragedCopy) {
  if (source.includes(needle))
    fail(`discouraged copy "${needle}": ${reason}`)
}

const requiredBeginnerCopy = [
  ['git clone &lt;URL&gt;', 'normal clone needs a representative command'],
  ['デフォルトブランチを <strong>checkout</strong>', 'normal clone must explain the initial checkout'],
  ['git clone --depth 1', 'shallow clone needs a representative command'],
  ['git fetch --unshallow', 'shallow clone needs a path back to full history'],
  ['remote-tracking branch', 'fetch must name what remote state it updates'],
  ['作業ツリーへは統合しない', 'fetch must be distinguished from integration'],
  ['merge / rebase', 'pull must allow for configured merge or rebase behavior'],
  ['サーバー側の自分用コピー', 'fork must be distinguished from a local clone'],
  ['git remote add upstream', 'fork workflow needs an upstream remote example'],
  ['detached HEAD', 'the audience promise must be resolved in the deck'],
  ['付箋で救出：</span><code>git switch -c rescue</code>', 'detached-HEAD commits need a preserving branch before switching away'],
  ['gh pr merge &lt;番号&gt; --squash', 'squash merge needs a representative PR command'],
  ['mainへの直接pushではない', 'the GitHub example must remain a pull-request operation'],
  ['mainに入るのはA/B/Cではなく、新しいS', 'the target must receive a new squash commit rather than the source commits'],
  ['git branch --merged main', 'squash cleanup must explain the ancestry-based merged listing'],
  ['git branch -d feature', 'squash cleanup must explain the ancestry-based safe delete refusal'],
  ['HEADまたは設定済みの追跡先', 'branch deletion must describe the upstream-or-HEAD reachability check'],
  ['git worktree list', 'cleanup must inspect linked worktrees'],
  ['git diff --quiet main feature', 'cleanup must compare final trees'],
  ['git cherry main feature', 'cleanup must include patch-equivalence evidence'],
  ['squash後は<code>+</code>も残り得る', 'git cherry output must not be overstated after a multi-commit squash'],
  ['git diff $(git merge-base main feature)..feature | git patch-id --stable', 'cleanup notes need a combined source-branch patch ID'],
  ['git show S | git patch-id --stable', 'cleanup needs the squash-commit patch ID for comparison'],
  ['目次｜地図から復旧まで7章', 'the deck must give learners the map before chapter one'],
  ['routeAlias: glossary', 'the glossary needs a stable route for navigation and deep links'],
  ['Pro Git 日本語版', 'the deck needs a visible path to primary documentation'],
]
for (const [needle, reason] of requiredBeginnerCopy) {
  if (!source.includes(needle))
    fail(`required beginner copy "${needle}" is missing: ${reason}`)
}

const glossarySlides = deck.slides.filter(slide => slide.frontmatter?.routeAlias === 'glossary')
if (glossarySlides.length !== 1)
  fail(`deck needs exactly one routeAlias: glossary slide (found ${glossarySlides.length})`)
if (!source.includes('<Glossary />'))
  fail('glossary route must render the Glossary component')

for (const file of ['README.md', 'AGENTS.md', 'DESIGN.md']) {
  const content = fs.readFileSync(path.resolve(file), 'utf8')
  const documentedCounts = [
    ...[...content.matchAll(/全(\d+)枚/g)].map(match => Number(match[1])),
    ...[...content.matchAll(/(\d+)枚の学習導線/g)].map(match => Number(match[1])),
  ]
  if (!documentedCounts.length)
    fail(`${file} must document the ${expectedSlideCount}-slide deck`)
  for (const count of documentedCounts) {
    if (count !== expectedSlideCount)
      fail(`${file} documents ${count} slides, expected ${expectedSlideCount}`)
  }
}

for (const file of ['AGENTS.md', 'DESIGN.md']) {
  const content = fs.readFileSync(path.resolve(file), 'utf8')
  for (const marker of ['A · Universal', 'B · Brand', 'C · Implementation']) {
    if (!content.includes(marker))
      fail(`${file} must document the ${marker} portability layer`)
  }
}

const readme = fs.readFileSync(path.resolve('README.md'), 'utf8')
for (const marker of ['series-banner.jpg', '▶ スライドで見る', 'スマホで読む（Reader）', '<details>', '全36枚']) {
  if (!readme.includes(marker))
    fail(`README.md is missing viewer-first marker "${marker}"`)
}

const structure = readme.match(/## (?:🧭 この回で話すこと|スライド構成)\n([\s\S]*?)(?=\n---|\n## )/)?.[1] || ''
const coveredSlides = []
for (const match of structure.matchAll(/^\|\s*(\d+)(?:[–-](\d+))?\s*\|/gm)) {
  const start = Number(match[1])
  const end = Number(match[2] || match[1])
  for (let number = start; number <= end; number++)
    coveredSlides.push(number)
}
const expectedSlides = Array.from({ length: expectedSlideCount }, (_, index) => index + 1)
if (JSON.stringify(coveredSlides) !== JSON.stringify(expectedSlides))
  fail(`README.md slide ranges must cover 1–${expectedSlideCount} exactly once`)

const packageJson = JSON.parse(fs.readFileSync(path.resolve('package.json'), 'utf8'))
if (packageJson.scripts?.build !== 'node scripts/build.mjs')
  fail('package.json build must use the Reader-aware build wrapper')
if (!packageJson.scripts?.['qa:reader']?.includes('scripts/qa-reader.mjs'))
  fail('package.json must expose Reader production QA')

const changelogPath = path.resolve('CHANGELOG.md')
if (!fs.existsSync(changelogPath)) {
  fail('CHANGELOG.md is required at the repository root')
}
else {
  const changelog = fs.readFileSync(changelogPath, 'utf8')
  if (!changelog.startsWith('# 変更履歴\n'))
    fail('CHANGELOG.md must start with the Japanese change-history title')
  if (!changelog.includes('[Semantic Versioning](https://semver.org/lang/ja/)'))
    fail('CHANGELOG.md must explain its Semantic Versioning basis')
  if (!/^## \[Unreleased\]$/m.test(changelog))
    fail('CHANGELOG.md must contain an [Unreleased] section')
  if (/\p{Extended_Pictographic}/u.test(changelog))
    fail('CHANGELOG.md body must not use repeated emoji decoration')

  const allowedCategories = new Set(['Highlights', 'Added', 'Changed', 'Fixed'])
  for (const category of changelog.matchAll(/^### (.+)$/gm)) {
    if (!allowedCategories.has(category[1]))
      fail(`CHANGELOG.md has unsupported category "${category[1]}"`)
  }

  const releaseHeadings = [...changelog.matchAll(/^## \[v(\d+\.\d+\.\d+)\] - (\d{4}-\d{2}-\d{2})$/gm)]
  const versionHeadings = [...changelog.matchAll(/^## \[(?!Unreleased\])([^\]]+)\].*$/gm)]
  if (releaseHeadings.length && changelog.indexOf('## [Unreleased]') > releaseHeadings[0].index)
    fail('CHANGELOG.md must place [Unreleased] before released versions')
  if (releaseHeadings.length !== versionHeadings.length)
    fail('CHANGELOG.md release headings must use [vX.Y.Z] - YYYY-MM-DD')
  if (!releaseHeadings.length)
    fail('CHANGELOG.md must record at least the initial release')
  else if (releaseHeadings[0][1] !== packageJson.version)
    fail(`CHANGELOG.md latest release v${releaseHeadings[0][1]} does not match package.json ${packageJson.version}`)

  for (const [, version, date] of releaseHeadings) {
    const parsedDate = new Date(`${date}T00:00:00Z`)
    if (Number.isNaN(parsedDate.valueOf()) || parsedDate.toISOString().slice(0, 10) !== date)
      fail(`CHANGELOG.md release v${version} has invalid ISO date ${date}`)
    if (!new RegExp(`^\\[v${version.replaceAll('.', '\\.')}\\]: https://`, 'm').test(changelog))
      fail(`CHANGELOG.md release v${version} is missing its reference link`)
  }
  if (!/^\[Unreleased\]: https:\/\/github\.com\/himiyosh\/JoJo-Git\/compare\/\S+\.\.\.HEAD$/m.test(changelog))
    fail('CHANGELOG.md [Unreleased] reference must compare the release baseline with HEAD')

  const categoryHeadings = [...changelog.matchAll(/^### (Highlights|Added|Changed|Fixed)$/gm)]
  for (const section of categoryHeadings) {
    const bodyStart = section.index + section[0].length
    const remainder = changelog.slice(bodyStart)
    const boundary = remainder.search(/^#{2,3} |^\[[^\]]+\]:/m)
    const body = boundary === -1 ? remainder : remainder.slice(0, boundary)
    if (!/^- \S/m.test(body))
      fail(`CHANGELOG.md category "${section[1]}" must not be empty`)
  }
}

const changelogCta = '<a href="./CHANGELOG.md"><b>📝 変更履歴</b></a>'
const changelogCtaIndex = readme.indexOf(changelogCta)
if (changelogCtaIndex === -1 || changelogCtaIndex > readme.indexOf('\n---\n'))
  fail('README.md must link to CHANGELOG.md from the viewer-first entry')
if ((readme.match(/📝/gu) || []).length !== 1)
  fail('README.md must use the changelog emoji exactly once')
for (const [file, markers] of Object.entries({
  'AGENTS.md': ['CHANGELOG.md', '[Unreleased]', '利用者影響のない内部refactor', '`package.json` のversion'],
  'DESIGN.md': ['### Changelog', '[vX.Y.Z] - YYYY-MM-DD', 'CHANGELOG本文では'],
})) {
  const content = fs.readFileSync(path.resolve(file), 'utf8')
  for (const marker of markers) {
    if (!content.includes(marker))
      fail(`${file} must document changelog marker "${marker}"`)
  }
}

for (const file of [
  'reader/template.mjs',
  'reader/reader.css',
  'reader/reader.js',
  'scripts/build.mjs',
  'scripts/build-reader.mjs',
  'scripts/qa-reader.mjs',
]) {
  if (!fs.existsSync(path.resolve(file)))
    fail(`Reader source file is missing: ${file}`)
}

const readerDocumentation = {
  'PRODUCT.md': ['Reader', 'スマートフォン'],
  'AGENTS.md': ['/reader/', '登壇者ノート'],
  'DESIGN.md': ['Reader experience', 'JavaScript'],
  'README.md': ['/reader/', '登壇者ノートは公開'],
}
for (const [file, markers] of Object.entries(readerDocumentation)) {
  const content = fs.readFileSync(path.resolve(file), 'utf8')
  for (const marker of markers) {
    if (!content.includes(marker))
      fail(`${file} must document Reader marker "${marker}"`)
  }
}

if (errors.length) {
  console.error(`Content QA failed with ${errors.length} issue(s):`)
  for (const error of errors)
    console.error(`- ${error}`)
  process.exitCode = 1
}
else {
  console.log(`Content QA passed: ${deck.slides.length} slides, notes, links, icons, glossary terms, changelog, and contrast tokens checked.`)
}
