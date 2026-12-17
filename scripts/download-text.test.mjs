import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const ts = require('typescript')
const js = ts.transpileModule(readFileSync(new URL('../lib/download-text.ts', import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText
const { bookToText, fileName } = await import(`data:text/javascript,${encodeURIComponent(js)}`)

test('a book becomes numbered plain text, skipping verses a translation lacks', () => {
  const t = bookToText({ chapterLabel: 'Chapter' }, { name: 'Genesis' }, [['¶In the beginning', '', 'And the earth']])
  assert.equal(t, 'Genesis\n\nChapter 1\n\n1 In the beginning\n3 And the earth\n')
})

test('file names are safe', () => {
  assert.equal(fileName('The Bible', 'KJV'), 'the-bible-kjv.txt')
})
