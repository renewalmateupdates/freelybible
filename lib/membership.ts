// Sacred Shelves Plus, as the app shows it. The server (ask-server/membership.mjs) holds
// the same numbers and charges them; scripts/membership.test.mjs keeps the two equal.

export const PLUS = {
  name: 'Sacred Shelves Plus',
  month: { cents: 499, label: '$4.99 a month' },
  year: { cents: 3999, label: '$39.99 a year' },
  freeDaily: 5,
  memberDaily: 60,
}

export const PLUS_FEATURES = [
  `Ask Shelby, your AI study companion: ${PLUS.memberDaily} answers a day (${PLUS.freeDaily} free without Plus)`,
  'Tap any verse and Shelby explains it in plain words, with its context and how traditions read it',
  'Your highlights, notes, bookmarks and reading plans saved to your account and on every device',
  'Keeps the reading free for everyone else: every book stays free, offline, with no ads',
]

/** The server's base address: NEXT_PUBLIC_ASK_URL is .../api/ask. */
export const API_BASE = (process.env.NEXT_PUBLIC_ASK_URL ?? '').replace(/\/api\/ask\/?$/, '')
export const ACCOUNTS_ON = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
