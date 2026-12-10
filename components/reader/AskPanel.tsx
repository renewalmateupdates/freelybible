'use client'

import { useEffect, useState } from 'react'
import { MessageCircleQuestion } from 'lucide-react'

// "Ask about this passage": the study buddy. Free with a daily limit while it runs on a
// free AI plan (see COSTS.md). The question and the chapter go to our small server,
// which asks Google's Gemini; nothing else about the reader is sent or kept.

export const ASK_URL = process.env.NEXT_PUBLIC_ASK_URL ?? ''
export const DAILY_LIMIT = 10
const DEVICE_KEY = 'freely:v1:device'
const COUNT_KEY = 'freely:v1:askCount'

function deviceId() {
  try {
    let id = localStorage.getItem(DEVICE_KEY)
    if (!id) {
      id = (crypto.randomUUID?.() ?? Math.random().toString(36).slice(2) + Date.now().toString(36)).replace(/[^a-z0-9-]/gi, '')
      localStorage.setItem(DEVICE_KEY, id)
    }
    return id
  } catch {
    return 'anonymous-device'
  }
}

function today() {
  return new Date().toISOString().slice(0, 10)
}

export function usedToday(raw: string | null, day = today()): number {
  try {
    const v = JSON.parse(raw ?? '')
    return v?.day === day && Number.isInteger(v.n) ? v.n : 0
  } catch {
    return 0
  }
}

export default function AskPanel({ reference, book, passage }: { reference: string; book: string; passage: string }) {
  const [open, setOpen] = useState(false)
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [used, setUsed] = useState(0)

  useEffect(() => {
    setAnswer('')
    setError('')
    setQuestion('')
  }, [reference])

  useEffect(() => {
    try {
      setUsed(usedToday(localStorage.getItem(COUNT_KEY)))
    } catch {}
  }, [open])

  if (!ASK_URL) return null

  if (!open) {
    return (
      <div className="mb-6 flex justify-center">
        <button
          onClick={() => setOpen(true)}
          className="flex h-10 items-center gap-2 rounded-full border border-line px-4 text-sm font-semibold text-ink-2 hover:bg-surface-2"
        >
          <MessageCircleQuestion className="h-4 w-4" />
          Ask about this passage
        </button>
      </div>
    )
  }

  const left = Math.max(0, DAILY_LIMIT - used)

  async function ask() {
    if (!question.trim() || busy || left === 0) return
    setBusy(true)
    setError('')
    setAnswer('')
    try {
      const res = await fetch(ASK_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ question: question.trim(), passage, reference, book, device: deviceId() }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.error || 'Something went wrong. Try again.')
      setAnswer(String(data.answer ?? ''))
      const n = used + 1
      setUsed(n)
      try {
        localStorage.setItem(COUNT_KEY, JSON.stringify({ day: today(), n }))
      } catch {}
    } catch (e) {
      setError(e instanceof Error && e.message !== 'Failed to fetch' ? e.message : 'Could not reach the study buddy. Check your connection.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mb-6 rounded-xl border border-line bg-surface p-3">
      <label htmlFor="ask-q" className="text-sm font-semibold">
        Ask about {reference}
      </label>
      <textarea
        id="ask-q"
        value={question}
        onChange={(e) => setQuestion(e.target.value.slice(0, 500))}
        rows={2}
        placeholder="What does this passage mean? Who is speaking? Why does it matter?"
        className="mt-2 w-full resize-y rounded-lg border border-line bg-bg p-2 text-base"
      />
      <div className="mt-2 flex items-center gap-3">
        <button
          onClick={ask}
          disabled={busy || !question.trim() || left === 0}
          className="h-10 rounded-full bg-accent px-4 text-sm font-semibold text-white disabled:opacity-50"
        >
          {busy ? 'Thinking…' : 'Ask'}
        </button>
        <span className="text-xs text-ink-3">{left === 0 ? 'No questions left today. It resets tomorrow.' : `${left} of ${DAILY_LIMIT} questions left today`}</span>
      </div>
      {error && <p className="mt-3 text-sm text-ink-2">{error}</p>}
      {answer && <div className="mt-3 whitespace-pre-wrap rounded-lg bg-surface-2 p-3 text-[15px] leading-relaxed">{answer}</div>}
      <p className="mt-3 text-xs text-ink-3">
        Free while it runs on a free AI plan. Your question and this chapter go to Google&apos;s Gemini, which may use them to
        improve its models, so leave out anything personal. AI can be wrong, and it is not a pastor, rabbi, imam or teacher.
      </p>
    </div>
  )
}
