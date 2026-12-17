// The study buddy's server logic, kept apart from the HTTP handler so it can be tested.
// It holds the Gemini key the app itself must never contain, and nothing else: no
// database, no accounts, no logs of what anyone asked.

export const MODELS = ['gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3.5-flash-lite']
export const PER_MODEL_MS = 10_000
export const MAX_QUESTION = 500
export const MAX_PASSAGE = 8_000
// Per device and per address, per server instance and day. The app keeps its own daily
// count too; this is the backstop. A free-tier key has no billing, so the worst an abuser
// can do is hit Google's own free limits, never run up a bill.
export const DAILY_PER_ADDRESS = 40

export const ALLOWED_ORIGINS = [
  'https://freelybible.vercel.app',
  'https://sacredshelves.com',
  'https://www.sacredshelves.com',
  'capacitor://localhost',
  'https://localhost',
  'http://localhost',
]

export function originAllowed(origin) {
  if (!origin) return false
  if (ALLOWED_ORIGINS.includes(origin)) return true
  return /^http:\/\/localhost:\d+$/.test(origin) || /^https:\/\/freelybible-[a-z0-9-]+\.vercel\.app$/.test(origin)
}

/** Checks a request body; returns { ok, value } or { ok: false, error }. */
export function readBody(body) {
  if (!body || typeof body !== 'object') return { ok: false, error: 'Send a JSON body.' }
  const question = typeof body.question === 'string' ? body.question.trim() : ''
  const passage = typeof body.passage === 'string' ? body.passage.trim() : ''
  const reference = typeof body.reference === 'string' ? body.reference.trim().slice(0, 120) : ''
  const book = typeof body.book === 'string' ? body.book.trim().slice(0, 120) : ''
  const device = typeof body.device === 'string' ? body.device.trim() : ''
  // "Explain" on a tapped verse: the verse is the question, the chapter is the context.
  const verse = typeof body.verse === 'string' ? body.verse.trim().slice(0, 2_000) : ''
  if (body.mode === 'explain') {
    if (!verse) return { ok: false, error: 'Tap a verse first.' }
    if (!passage || !reference) return { ok: false, error: 'Open a chapter first.' }
    if (!/^[a-z0-9-]{8,64}$/i.test(device)) return { ok: false, error: 'Missing device id.' }
    return { ok: true, value: { mode: 'explain', verse, question: '', passage: passage.slice(0, MAX_PASSAGE), reference, book, device } }
  }
  if (!question) return { ok: false, error: 'Ask a question.' }
  if (question.length > MAX_QUESTION) return { ok: false, error: `Keep the question under ${MAX_QUESTION} characters.` }
  if (!passage || !reference) return { ok: false, error: 'Open a chapter first.' }
  if (!/^[a-z0-9-]{8,64}$/i.test(device)) return { ok: false, error: 'Missing device id.' }
  return { ok: true, value: { question, passage: passage.slice(0, MAX_PASSAGE), reference, book, device } }
}

export function buildPrompt({ mode, verse, question, passage, reference, book }) {
  if (mode === 'explain') {
    const system = [
      'You are Shelby, a warm study companion inside an app for reading holy books from many traditions.',
      'Explain the one verse the reader tapped, in its chapter. Cover: what it says in plain words, the context around it, any word or name a modern reader may not know, and how major traditions have understood it.',
      'Where traditions or scholars disagree, say so briefly and fairly; do not declare one faith or denomination correct.',
      'If you are not sure of something, say so. Do not invent quotations or sources.',
      'Use short paragraphs, no headings, under 300 words.',
      'You are not a member of the clergy. For matters of personal faith, grief, or crisis, gently suggest talking with someone they trust.',
    ].join(' ')
    const user = `${book ? `${book}, ` : ''}${reference}\n\nThe verse to explain:\n${verse}\n\nThe whole chapter, for context:\n${passage}`
    return { system, user }
  }
  const system = [
    'You are a study companion inside a free app for reading holy books from many traditions.',
    'Answer the reader\'s question about the passage below. Ground every point in the passage or in widely known scholarship and tradition, and name the tradition when you describe an interpretation.',
    'Where traditions or scholars disagree, say so briefly and fairly; do not declare one faith or denomination correct.',
    'Quote or cite verse numbers from the passage when they help. If you are not sure, say so. Do not invent quotations.',
    'Be warm and plain. Keep it under 250 words. No headings.',
    'You are not a member of the clergy. For matters of personal faith, grief, or crisis, gently suggest talking with someone they trust.',
  ].join(' ')
  const user = `${book ? `${book}, ` : ''}${reference}\n\nPassage:\n${passage}\n\nQuestion: ${question}`
  return { system, user }
}

/** Asks each model in turn; returns { text, model } or throws. */
export async function askGemini({ system, user }, key, fetchImpl = fetch) {
  let last = 'No model answered.'
  for (const model of MODELS) {
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), PER_MODEL_MS)
    try {
      const res = await fetchImpl(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: 'user', parts: [{ text: user }] }],
          generationConfig: { maxOutputTokens: 600, temperature: 0.4 },
        }),
        signal: ctrl.signal,
      })
      if (!res.ok) { last = `${model} answered ${res.status}`; continue }
      const data = await res.json()
      const text = (data?.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? '').join('').trim()
      if (text) return { text, model }
      last = `${model} gave no text`
    } catch (e) {
      last = `${model}: ${e?.name === 'AbortError' ? 'timed out' : e?.message}`
    } finally {
      clearTimeout(timer)
    }
  }
  throw new Error(last)
}

/** A day's counter that forgets yesterday. In memory, so it is per server instance. */
export function makeLimiter(now = () => Date.now()) {
  let day = ''
  let counts = new Map()
  return function take(key, limit) {
    const today = new Date(now()).toISOString().slice(0, 10)
    if (today !== day) { day = today; counts = new Map() }
    const n = counts.get(key) ?? 0
    if (n >= limit) return false
    counts.set(key, n + 1)
    return true
  }
}
