/**
 * An iPhone plays a video only when it can ask for part of it, and Cloudflare's own
 * file server always sends the whole file. This answers with the part that was asked for.
 */
export async function partOf(request, files) {
  const whole = await files.fetch(request)
  const asked = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range') ?? '')
  const headers = new Headers(whole.headers)
  headers.set('accept-ranges', 'bytes')
  if (whole.status !== 200 || !asked || (!asked[1] && !asked[2])) return new Response(whole.body, { status: whole.status, headers })
  const file = await whole.arrayBuffer(), size = file.byteLength
  const from = asked[1] ? Number(asked[1]) : Math.max(0, size - Number(asked[2]))
  const to = asked[1] && asked[2] ? Math.min(Number(asked[2]), size - 1) : size - 1
  if (from > to) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${size}` } })
  headers.set('content-range', `bytes ${from}-${to}/${size}`)
  headers.delete('content-length')
  return new Response(file.slice(from, to + 1), { status: 206, headers })
}
