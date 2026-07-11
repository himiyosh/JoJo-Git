import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { parseSync } from '@slidev/parser'

const entry = path.resolve(process.argv[2] || 'slides.md')
const source = fs.readFileSync(entry, 'utf8')
const deck = parseSync(source, entry)
const errors = []

const fail = message => errors.push(message)
const label = (slide) => {
  const title = slide.title || slide.frontmatter?.title || 'untitled'
  return `slide ${slide.index + 1} (${title})`
}

const expectedSlideCount = 30
if (deck.slides.length !== expectedSlideCount)
  fail(`deck has ${deck.slides.length} slides, expected ${expectedSlideCount}`)

if (deck.slides[0]?.frontmatter?.htmlAttrs?.lang !== 'ja')
  fail('headmatter must set htmlAttrs.lang to "ja"')

for (const slide of deck.slides) {
  const note = slide.note?.trim() || ''
  if (note.length < 24)
    fail(`${label(slide)} needs a presenter note of at least 24 characters`)

  const externalLinks = slide.contentRaw.matchAll(/<a\b([^>]*\btarget=["']_blank["'][^>]*)>/gi)
  for (const match of externalLinks) {
    if (!/\brel=["'][^"']*\bnoopener\b[^"']*["']/i.test(match[1]))
      fail(`${label(slide)} has target="_blank" without rel="noopener"`)
  }
}

const iconSource = fs.readFileSync(path.resolve('components/Ico.vue'), 'utf8')
const definedIcons = new Set([...iconSource.matchAll(/^\s{2}([a-z][a-z0-9]*):/gm)].map(match => match[1]))
for (const match of source.matchAll(/<Ico\s+name=["']([^"']+)["']/g)) {
  if (!definedIcons.has(match[1]))
    fail(`unknown icon name "${match[1]}" in slides.md`)
}

const discouragedCopy = [
  ['origin/main ＝ サーバーの main', 'origin/main is a local remote-tracking ref, not the server branch itself'],
  ['git checkout -b', 'use git switch -c in this beginner-oriented deck'],
  ['やり直し（安全）', 'do not label reset as unconditionally safe'],
  ['コミットは消えない', 'avoid absolute claims about commit reachability'],
]
for (const [needle, reason] of discouragedCopy) {
  if (source.includes(needle))
    fail(`discouraged copy "${needle}": ${reason}`)
}

const requiredBeginnerCopy = [
  ['git clone &lt;URL&gt;', 'normal clone needs a representative command'],
  ['git clone --depth 1', 'shallow clone needs a representative command'],
  ['git fetch --unshallow', 'shallow clone needs a path back to full history'],
  ['remote-tracking branch', 'fetch must name what remote state it updates'],
  ['作業ツリーへ統合しない', 'fetch must be distinguished from integration'],
  ['merge / rebase', 'pull must allow for configured merge or rebase behavior'],
  ['サーバー側の自分用コピー', 'fork must be distinguished from a local clone'],
  ['git remote add upstream', 'fork workflow needs an upstream remote example'],
]
for (const [needle, reason] of requiredBeginnerCopy) {
  if (!source.includes(needle))
    fail(`required beginner copy "${needle}" is missing: ${reason}`)
}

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

const readme = fs.readFileSync(path.resolve('README.md'), 'utf8')
const structure = readme.match(/## スライド構成\n([\s\S]*?)(?=\n## )/)?.[1] || ''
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

if (errors.length) {
  console.error(`Content QA failed with ${errors.length} issue(s):`)
  for (const error of errors)
    console.error(`- ${error}`)
  process.exitCode = 1
}
else {
  console.log(`Content QA passed: ${deck.slides.length} slides, notes, links, and icons checked.`)
}
