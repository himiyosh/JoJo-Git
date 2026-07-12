import { spawn } from 'node:child_process'
import fs from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import {
  assertSafeBuildOutput,
  buildReader,
  cleanReaderOutput,
} from './build-reader.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SHORT_ALIASES = new Map([
  ['-c', '--with-clicks'],
  ['-d', '--download'],
  ['-h', '--help'],
  ['-o', '--out'],
  ['-t', '--theme'],
  ['-v', '--version'],
])
const VALUE_OPTIONS = new Set([
  '--base',
  '--executable-path',
  '--format',
  '--out',
  '--output',
  '--range',
  '--router-mode',
  '--scale',
  '--theme',
  '--timeout',
  '--wait',
  '--wait-until',
])
const BOOLEAN_OPTIONS = new Set([
  '--dark',
  '--download',
  '--help',
  '--inspect',
  '--omit-background',
  '--per-slide',
  '--version',
  '--with-clicks',
  '--with-toc',
  '--without-notes',
])

function canonicalName(name) {
  const alias = SHORT_ALIASES.get(name)
  const expanded = alias ?? name
  return expanded.replace(/([a-z\d])([A-Z])/g, '$1-$2').toLowerCase()
}

function booleanValue(value) {
  if (value === undefined)
    return true
  if (value === 'false' || value === '0')
    return false
  if (value === 'true' || value === '1')
    return true
  return Boolean(value)
}

export function parseBuildArgs(args) {
  const options = new Map()
  const positionals = []

  for (let index = 0; index < args.length; index += 1) {
    const argument = args[index]
    if (argument === '--') {
      positionals.push(...args.slice(index + 1))
      break
    }
    if (!argument.startsWith('-')) {
      positionals.push(argument)
      continue
    }

    const separator = argument.indexOf('=')
    const rawName = separator >= 0 ? argument.slice(0, separator) : argument
    const inlineValue = separator >= 0 ? argument.slice(separator + 1) : undefined
    if (rawName.startsWith('--no-')) {
      options.set(canonicalName(`--${rawName.slice(5)}`), false)
      continue
    }

    const name = canonicalName(rawName)
    if (VALUE_OPTIONS.has(name)) {
      const value = inlineValue ?? args[index + 1]
      if (inlineValue === undefined && value !== undefined)
        index += 1
      options.set(name, value)
      continue
    }
    if (BOOLEAN_OPTIONS.has(name)) {
      const next = inlineValue ?? (
        ['true', 'false', '1', '0'].includes(args[index + 1]) ? args[++index] : undefined
      )
      options.set(name, booleanValue(next))
      continue
    }
    options.set(name, inlineValue ?? true)
  }

  return { options, positionals }
}

export function readOption(args, names, fallback) {
  const { options } = parseBuildArgs(args)
  for (const name of Array.isArray(names) ? names : [names]) {
    const canonical = canonicalName(name)
    if (options.has(canonical))
      return options.get(canonical)
  }
  return fallback
}

export function readBooleanOption(args, names, fallback = false) {
  const value = readOption(args, names, fallback)
  return typeof value === 'boolean' ? value : booleanValue(value)
}

export function extractSlideEntries(args) {
  return parseBuildArgs(args).positionals
}

export function shouldGenerateReader(entries, root = ROOT) {
  return entries.length === 0
    || (entries.length === 1 && path.resolve(root, entries[0]) === path.join(root, 'slides.md'))
}

export function supportsReaderOutput(args) {
  return !readBooleanOption(args, ['--help', '-h'])
    && !readBooleanOption(args, ['--version', '-v'])
}

export function normalizeMetadataHtml(html) {
  return html.replace(
    /<meta\b[^>]*(?:name="description"|property="og:description")[^>]*>/g,
    tag => tag.replace(/content="&quot;([^"]*?)&quot;"/, 'content="$1"'),
  )
}

export async function normalizeBuiltMetadata(out, root = ROOT) {
  const outputDir = path.resolve(root, out)
  const files = ['index.html', '404.html'].map(name => path.join(outputDir, name))

  await Promise.all(files.map(async (file) => {
    let html
    try {
      html = await fs.readFile(file, 'utf8')
    }
    catch (error) {
      if (error?.code === 'ENOENT')
        return
      throw error
    }

    const normalized = normalizeMetadataHtml(html)
    if (normalized !== html)
      await fs.writeFile(file, normalized)
  }))
}

export function readerBuildOptions(args, entries) {
  return {
    out: readOption(args, ['--out', '-o'], 'dist'),
    base: readOption(args, '--base', '/'),
    source: entries[0] ?? 'slides.md',
    includeNotes: !readBooleanOption(args, '--without-notes'),
    routerMode: readOption(args, '--router-mode', undefined),
  }
}

export function createSlidevInvocation(args, {
  root = ROOT,
  execPath = process.execPath,
} = {}) {
  return {
    command: execPath,
    args: [
      path.join(root, 'node_modules', '@slidev', 'cli', 'bin', 'slidev.mjs'),
      'build',
      ...args,
    ],
    options: {
      cwd: root,
      stdio: 'inherit',
      shell: false,
    },
  }
}

export function runSlidev(invocation, spawnImpl = spawn) {
  return new Promise((resolve, reject) => {
    const child = spawnImpl(invocation.command, invocation.args, invocation.options)
    child.once('error', reject)
    child.once('close', (code, signal) => resolve({ code, signal }))
  })
}

export async function main(args = process.argv.slice(2)) {
  const helpOrVersion = readBooleanOption(args, ['--help', '-h'])
    || readBooleanOption(args, ['--version', '-v'])
  if (!helpOrVersion)
    await assertSafeBuildOutput(readOption(args, ['--out', '-o'], 'dist'))

  const invocation = createSlidevInvocation(args)
  const { code, signal } = await runSlidev(invocation)
  if (signal) {
    process.kill(process.pid, signal)
    return
  }
  if (code !== 0) {
    process.exitCode = code ?? 1
    return
  }

  const out = readOption(args, ['--out', '-o'], 'dist')
  const entries = extractSlideEntries(args)
  if (!supportsReaderOutput(args)) {
    console.log('Reader skipped for non-SPA Slidev output mode.')
    return
  }
  await normalizeBuiltMetadata(out)
  if (!shouldGenerateReader(entries)) {
    await cleanReaderOutput({ out })
    console.log(`Reader skipped for non-canonical slide entr${entries.length === 1 ? 'y' : 'ies'}: ${entries.join(', ')}`)
    return
  }

  const result = await buildReader(readerBuildOptions(args, entries))
  console.log(`Reader generated: ${result.slides} slides, ${result.notes} public notes, and ${result.thumbnails} lazy thumbnails.`)
}

if (process.argv[1] === fileURLToPath(import.meta.url))
  await main()
