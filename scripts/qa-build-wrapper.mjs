import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import path from 'node:path'
import {
  createSlidevInvocation,
  extractSlideEntries,
  normalizeMetadataHtml,
  parseBuildArgs,
  readBooleanOption,
  readOption,
  readerBuildOptions,
  runSlidev,
  shouldGenerateReader,
  supportsReaderOutput,
} from './build.mjs'
import { assertSafeBuildOutput, readerSlideUrl } from './build-reader.mjs'
import { noteIsPrivate } from './lib/reader-policy.mjs'

const root = path.resolve('/test/project')

assert.deepEqual(extractSlideEntries([]), [])
assert.deepEqual(extractSlideEntries(['--base', '/JoJo-Git/', '--out', 'dist']), [])
assert.deepEqual(extractSlideEntries(['slides.md', '--out', 'dist']), ['slides.md'])
assert.deepEqual(extractSlideEntries(['slides-compare.md', '-o=preview']), ['slides-compare.md'])
assert.deepEqual(extractSlideEntries(['-t', 'default', '-c', 'slides.md']), ['slides.md'])

assert.equal(readOption(['--base=/JoJo-Git/'], '--base', '/'), '/JoJo-Git/')
assert.equal(readOption(['--out', 'preview'], ['--out', '-o'], 'dist'), 'preview')
assert.equal(readOption(['-o=preview'], ['--out', '-o'], 'dist'), 'preview')
assert.equal(readOption(['-t', 'default'], '--theme', undefined), 'default')
assert.equal(readBooleanOption(['-c'], '--with-clicks'), true)
assert.equal(readBooleanOption(['-d=false'], '--download'), false)
assert.equal(readBooleanOption(['--without-notes'], '--without-notes'), true)
assert.equal(readBooleanOption(['--without-notes=false'], '--without-notes'), false)
assert.equal(readBooleanOption(['--no-without-notes'], '--without-notes'), false)

assert.equal(shouldGenerateReader([], root), true)
assert.equal(shouldGenerateReader(['slides.md'], root), true)
assert.equal(shouldGenerateReader(['slides-compare.md'], root), false)
assert.equal(supportsReaderOutput(['--help']), false)
assert.equal(supportsReaderOutput(['--version=true']), false)
assert.equal(supportsReaderOutput(['--help=false']), true)
assert.equal(noteIsPrivate('PRIVATE: internal detail'), true)
assert.equal(noteIsPrivate('補足。社内限定：外部へ出さないこと。'), true)
assert.equal(noteIsPrivate('note text (CONFIDENTIAL: internal detail) more text'), true)
assert.equal(noteIsPrivate('private repositoryを作成する'), false)

const quotedMetadata = [
  '<meta name="description" content="&quot;Git入門。&quot;">',
  '<meta property="og:description" content="&quot;Git入門。&quot;">',
  '<meta property="og:title" content="Git、こわくない">',
].join('\n')
assert.equal(
  normalizeMetadataHtml(quotedMetadata),
  [
    '<meta name="description" content="Git入門。">',
    '<meta property="og:description" content="Git入門。">',
    '<meta property="og:title" content="Git、こわくない">',
  ].join('\n'),
)

assert.deepEqual(readerBuildOptions([], []), {
  out: 'dist',
  base: '/',
  source: 'slides.md',
  includeNotes: true,
  routerMode: undefined,
})
assert.deepEqual(
  readerBuildOptions(['--base', '/JoJo-Git/', '--without-notes', '--routerMode=hash'], []),
  {
    out: 'dist',
    base: '/JoJo-Git/',
    source: 'slides.md',
    includeNotes: false,
    routerMode: 'hash',
  },
)

assert.deepEqual(parseBuildArgs(['--', 'slides.md']).positionals, ['slides.md'])
assert.equal(readerSlideUrl('http://127.0.0.1:4173/JoJo-Git/', 12), 'http://127.0.0.1:4173/JoJo-Git/12')
assert.equal(readerSlideUrl('http://127.0.0.1:4173/JoJo-Git/', 12, 'hash'), 'http://127.0.0.1:4173/JoJo-Git/#/12')

await assert.doesNotReject(assertSafeBuildOutput('dist'))
await assert.rejects(assertSafeBuildOutput('.'), /overwrite or escape/)
await assert.rejects(assertSafeBuildOutput('reader'), /overwrite repository source assets/)
await assert.rejects(assertSafeBuildOutput('../outside'), /overwrite or escape/)

const invocation = createSlidevInvocation(['--base', '/JoJo-Git/'], {
  root,
  execPath: '/usr/local/bin/node',
})
assert.equal(invocation.command, '/usr/local/bin/node')
assert.equal(invocation.args[0], path.join(root, 'node_modules', '@slidev', 'cli', 'bin', 'slidev.mjs'))
assert.deepEqual(invocation.args.slice(1), ['build', '--base', '/JoJo-Git/'])
assert.equal(invocation.options.shell, false)

function fakeSpawn(code, signal) {
  return () => {
    const child = new EventEmitter()
    queueMicrotask(() => child.emit('close', code, signal))
    return child
  }
}

assert.deepEqual(await runSlidev(invocation, fakeSpawn(0, null)), { code: 0, signal: null })
assert.deepEqual(await runSlidev(invocation, fakeSpawn(7, null)), { code: 7, signal: null })
assert.deepEqual(await runSlidev(invocation, fakeSpawn(null, 'SIGTERM')), { code: null, signal: 'SIGTERM' })

console.log('Build wrapper QA passed: canonical entry detection, options, notes policy, metadata normalization, safe outputs, argument forwarding, exit codes, signals, and Reader routes checked.')
