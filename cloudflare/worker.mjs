import admin from '../ask-server/api/admin.mjs'
import ask from '../ask-server/api/ask.mjs'
import membership from '../ask-server/api/membership.mjs'
import track from '../ask-server/api/track.mjs'
import { partOf } from './part-of.mjs'
import { vercelStyle } from './vercel-style.mjs'

const functions = { '/api/admin': admin, '/api/ask': ask, '/api/membership': membership, '/api/track': track }

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url)
    const handler = functions[pathname]
    if (handler) return vercelStyle(handler, request)
    if (pathname.startsWith('/demo/')) return partOf(request, env.ASSETS)
    return env.ASSETS.fetch(request)
  },
}
