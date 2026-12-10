// Reads a LibriVox section title ("Chapters 1-3", "Genesis Ch. 15 - 24", "03 - Hosea 10-14",
// "Psalms 1 - 5") into a book index and a chapter range. Returns null when unsure.

const norm = (s) => s.toLowerCase().replace(/phill?ipp?ians/g, 'philippians').replace(/philomon/g, 'philemon').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()

export function findBook(text, books) {
  const t = ' ' + norm(text) + ' '
  let best = -1
  let bestLen = 0
  books.forEach((b, i) => {
    const names = [b.name, b.name === 'Psalms' ? 'psalm' : null, b.name === 'Song of Solomon' ? 'song of songs' : null].filter(Boolean)
    for (const n of names) {
      const k = ' ' + norm(n) + ' '
      // "1 John" must not match inside "John", so require the whole name.
      if (t.includes(k) && k.length > bestLen) { best = i; bestLen = k.length }
    }
  })
  return best
}

export function parseSection(sectionTitle, recordingTitle, sectionCount, books) {
  const recName = recordingTitle.replace(/^Bible \(KJV\)\s*(NT\s*)?[\d-]*:\s*/i, '')
  const recBook = findBook(recName, books)
  const multiBook = /,| and |through|&|-/.test(recName) && !/^\d/.test(recName) && recBook >= 0 && findBook(recName.split(/,| and |through|&/)[0], books) !== findBook(recName.split(/,| and |through|&/).pop() || '', books)
  let title = (sectionTitle || '').trim()
  let book = findBook(title, books)
  if (book < 0) {
    if (multiBook || recBook < 0) return null
    book = recBook
  }
  // Drop a leading track number ("03 - ...") and the book name itself.
  // A track number ("03 - Hosea 10-14", "6 - 2 John") is not a chapter.
  let rest = norm(title.replace(/^\d+\s*-\s*(?=\D)/, ''))
  const bn = norm(books[book].name)
  rest = rest.replace(bn, ' ').replace(/^ ?psalm /, ' ')
  const nums = (rest.match(/\d+/g) || []).map(Number)
  if (nums.length === 0) {
    // A one-file reading of a whole book ("Ephesians", "1 John", "").
    if (sectionCount === 1 || findBook(title, books) >= 0) return { book, from: 1, to: books[book].chapters }
    return null
  }
  if (nums.length === 1) return { book, from: nums[0], to: nums[0] }
  if (nums.length === 2) return { book, from: nums[0], to: nums[1] }
  return null
}
