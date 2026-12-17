// Shared HTTP bits for the server's functions: CORS for the app's own pages, JSON
// bodies, and who is calling.
import { originAllowed } from './lib.mjs'
import { verifyUser } from './membership.mjs'

export function cors(req, res, methods = 'POST, OPTIONS') {
  const origin = req.headers.origin
  if (originAllowed(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Vary', 'Origin')
    res.setHeader('Access-Control-Allow-Methods', methods)
    res.setHeader('Access-Control-Allow-Headers', 'content-type, authorization')
  }
  if (req.method === 'OPTIONS') { res.status(204).end(); return false }
  if (!originAllowed(origin)) { res.status(403).json({ error: 'Not allowed.' }); return false }
  return true
}

export function jsonBody(req) {
  if (typeof req.body !== 'string') return req.body ?? {}
  try { return JSON.parse(req.body) } catch { return {} }
}

export async function caller(req) {
  const auth = String(req.headers.authorization ?? '')
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : ''
  return verifyUser(token, process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY)
}
