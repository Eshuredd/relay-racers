import { rooms } from './rooms.mjs'

// The build injects only the browser files. Database code, test fixtures
// and the hosting manifest never become downloadable assets.
const assets = {} // bundled
export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url)
    if (pathname === '/api/rooms') return rooms(request, env.DB)
    if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405 })
    const asset = assets[pathname === '/' ? '/index.html' : pathname]
    if (!asset) return new Response('Not found', { status: 404 })
    const [mime, data, binary] = asset
    const body = request.method === 'HEAD' ? null : binary
      ? Uint8Array.from(atob(data), c => c.charCodeAt(0)) : data
    return new Response(body, { headers: {
      'Content-Type': mime,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'public, max-age=0, must-revalidate'
    } })
  }
}
