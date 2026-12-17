// Google's own sign-in button (Google Identity Services). Supabase's redirect sign-in
// sends people through Supabase's address, so Google's screen named
// "ziumjlrhrufmwrtudoya.supabase.co". This button opens Google's window from the site
// itself with the "Sacred Shelves web" client, so Google names The Sacred Shelves. The
// ID token it returns signs in with Supabase's signInWithIdToken (lib/account.ts).
//
// The client (Google Cloud project "Sacred Shelves") allows only the origins below; add a
// new domain there and here. Anywhere else (the Android app, previews) the page keeps
// the redirect button.

/** Public by design: Google shows it in every sign-in URL. */
export const GOOGLE_CLIENT_ID =
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '10324751885-p31592dbdf0bsvm79cm3njr01ipra2ki.apps.googleusercontent.com'

export const GIS_ORIGINS = ['https://sacredshelves.com', 'https://www.sacredshelves.com', 'https://freelybible.vercel.app', 'http://localhost:3000']

export function gisAllowedOrigin(origin: string): boolean {
  return GIS_ORIGINS.includes(origin)
}

/** A random nonce, hex. The raw one goes to Supabase, its SHA-256 to Google. */
export function randomNonce(bytes = 16): string {
  const buf = new Uint8Array(bytes)
  crypto.getRandomValues(buf)
  return Array.from(buf, (b) => b.toString(16).padStart(2, '0')).join('')
}

export async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
}
