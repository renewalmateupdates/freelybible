import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { parseSection } from './audio-parse.mjs'

const catalog = JSON.parse(fs.readFileSync(new URL('../lib/catalog.json', import.meta.url), 'utf8'))
const bible = catalog.collections.find((c) => c.id === 'bible')
const books = bible.books.map((b) => ({ name: b.name, chapters: b.lengths.length }))
const idx = (name) => books.findIndex((b) => b.name === name)

test('section titles read as a book and a chapter range', () => {
  const rec = 'Bible (KJV) 09: 1 Samuel'
  assert.deepEqual(parseSection('Chapter 01', rec, 31, books), { book: idx('1 Samuel'), from: 1, to: 1 })
  assert.deepEqual(parseSection('01 - Chapters 1-3', rec, 31, books), { book: idx('1 Samuel'), from: 1, to: 3 })
  assert.deepEqual(parseSection('Chapters 1 & 2', rec, 31, books), { book: idx('1 Samuel'), from: 1, to: 2 })
  assert.deepEqual(parseSection('Genesis Ch. 15 - 24', 'Bible (KJV), Complete', 127, books), { book: idx('Genesis'), from: 15, to: 24 })
  assert.deepEqual(parseSection('03 - Hosea 10-14', 'Bible (KJV) 28-39: Minor Prophets', 18, books), { book: idx('Hosea'), from: 10, to: 14 })
})

test('a track number is not a chapter, and "1 John" is not "John"', () => {
  const rec = 'Bible (KJV) NT 23-25: 1, 2, & 3 John'
  assert.deepEqual(parseSection('6 - 2 John', rec, 7, books), { book: idx('2 John'), from: 1, to: 1 })
  assert.deepEqual(parseSection('1 - 1 John 1', rec, 7, books), { book: idx('1 John'), from: 1, to: 1 })
  assert.deepEqual(parseSection('1 - 1 Peter', 'Bible (KJV) NT 21-22: 1,2 Peter', 2, books), { book: idx('1 Peter'), from: 1, to: 5 })
})

test('spelling variants and whole-book files', () => {
  assert.deepEqual(parseSection('Phillipians Ch. 1 - 4', 'Bible (KJV), Complete', 127, books), { book: idx('Philippians'), from: 1, to: 4 })
  assert.deepEqual(parseSection('', 'Bible (KJV) NT 26: Jude', 1, books), { book: idx('Jude'), from: 1, to: 1 })
})

test('an unplaceable section is refused, not guessed', () => {
  assert.equal(parseSection('Prayer of Azariah', 'Bible (KJV) Apocrypha/Deuterocanon: Additions to Daniel', 4, books), null)
})

test('every Bible chapter has a recording that covers it', () => {
  const map = JSON.parse(fs.readFileSync(new URL('../public/data/audio-kjv.json', import.meta.url), 'utf8'))
  for (const b of bible.books) {
    assert.equal(map[b.slug]?.length, b.lengths.length, b.name)
    map[b.slug].forEach((e, i) => {
      assert.ok(e && e[1] <= i + 1 && i + 1 <= e[2], `${b.name} ${i + 1}`)
      assert.match(e[0], /^https:\/\/archive\.org\/download\/.+\.mp3$/)
    })
  }
})
