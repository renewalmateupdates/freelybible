'use client'

import { accessToken } from './account'
import { requireAccount } from './gate'
import { PLUS } from './membership'
import { track } from './track'

// Calls to Shelby, the study companion (ask-server/api/ask.mjs). Signed-in members are
// recognised by their account and get PLUS.memberDaily answers; everyone else gets
// PLUS.freeDaily a day per device.

export const ASK_URL = process.env.NEXT_PUBLIC_ASK_URL ?? ''
const DEVICE_KEY = 'freely:v1:device'

export function deviceId() {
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

export class AskLimit extends Error {
  constructor(message: string, readonly upgrade: boolean) { super(message) }
}

export async function askShelby(body: { mode?: 'explain'; question?: string; verse?: string; passage: string; reference: string; book: string }): Promise<string> {
  if (!requireAccount('ask')) throw new Error('Sign in with a free account to ask Shelby.')
  const token = await accessToken().catch(() => null)
  let res: Response
  try {
    res = await fetch(ASK_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify({ ...body, device: deviceId() }),
    })
  } catch {
    throw new Error('Could not reach Shelby. Check your connection.')
  }
  const data = await res.json().catch(() => ({}))
  if (res.status === 429) throw new AskLimit(data?.error || `That's today's ${PLUS.freeDaily} free answers.`, Boolean(data?.upgrade))
  if (!res.ok) throw new Error(data?.error || 'Something went wrong. Try again.')
  track('ask_used', { mode: body.mode ?? 'question' })
  return String(data.answer ?? '')
}
