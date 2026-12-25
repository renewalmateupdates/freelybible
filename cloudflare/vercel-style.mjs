/**
 * Runs a function written for Vercel, handler(req, res), inside a Cloudflare Worker,
 * so the same file works on both and nothing has to be rewritten to move.
 */
const MAX_BODY = 200_000

export async function vercelStyle(handler, request) {
  const url = new URL(request.url)
  const headers = Object.fromEntries(request.headers)
  // Vercel puts the visitor's address here. Cloudflare's own header can't be made up by the visitor, this one can.
  headers['x-forwarded-for'] = request.headers.get('cf-connecting-ip') ?? ''
  // A page asking its own site sends no Origin with a GET, and the functions check for one.
  if (!headers.origin && headers['sec-fetch-site'] === 'same-origin') headers.origin = url.origin

  let body
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    if (Number(headers['content-length'] ?? 0) > MAX_BODY) return Response.json({ error: 'Too large' }, { status: 413 })
    const text = await request.text()
    if (text.length > MAX_BODY) return Response.json({ error: 'Too large' }, { status: 413 })
    const type = headers['content-type'] ?? ''
    if (type.includes('application/json')) {
      try { body = JSON.parse(text || 'null') } catch { return Response.json({ error: 'Invalid JSON' }, { status: 400 }) }
    } else if (type.includes('application/x-www-form-urlencoded')) body = Object.fromEntries(new URLSearchParams(text))
    else body = text
  }

  let status = 200, sent = null
  const out = new Headers()
  const res = {
    status(code) { status = code; return res },
    setHeader(name, value) { out.set(name, String(value)); return res },
    json(value) { if (!out.has('content-type')) out.set('content-type', 'application/json; charset=utf-8'); sent = JSON.stringify(value); return res },
    send(value) { return typeof value === 'object' && value !== null ? res.json(value) : res.end(value) },
    end(value) { sent = value ?? null; return res },
  }
  await handler({ method: request.method, url: url.pathname + url.search, headers, query: Object.fromEntries(url.searchParams), body }, res)
  return new Response(status === 204 || status === 304 ? null : sent, { status, headers: out })
}
