import { Hono } from 'hono'
import { cors } from 'hono/cors'

export function createApp() {
  const app = new Hono()

  const webOrigin = process.env.BFF_CORS_ORIGIN ?? 'http://localhost:5173'

  app.use(
    '*',
    cors({
      origin: webOrigin,
      allowHeaders: ['Authorization', 'Content-Type'],
    }),
  )

  app.get('/health', (c) => c.json({ ok: true as const }))

  function moviesApiBase(): string | null {
    const base = process.env.MOVIES_API_BASE_URL
    return base?.replace(/\/$/, '') ?? null
  }

  app.get('/api/movies/:id', async (c) => {
    const base = moviesApiBase()
    if (!base) {
      return c.json({ message: 'Server misconfigured: MOVIES_API_BASE_URL' }, 500)
    }

    const id = c.req.param('id')
    if (!id || id.length > 200) {
      return c.json({ message: 'Invalid movie id' }, 400)
    }

    const authorization = c.req.header('Authorization')
    if (!authorization?.startsWith('Bearer ')) {
      return c.json({ message: 'Missing or invalid Authorization header' }, 401)
    }

    const upstreamUrl = new URL(`${base}/movies/${encodeURIComponent(id)}`)

    const upstream = await fetch(upstreamUrl, {
      headers: {
        Authorization: authorization,
      },
    })

    const rawText = await upstream.text()
    let payload: unknown = null
    if (rawText) {
      try {
        payload = JSON.parse(rawText) as unknown
      } catch {
        return c.json({ message: 'Upstream returned invalid JSON' }, 502)
      }
    }

    if (!upstream.ok) {
      const message =
        typeof payload === 'object' &&
        payload !== null &&
        'message' in payload &&
        typeof (payload as { message: unknown }).message === 'string'
          ? (payload as { message: string }).message
          : `Upstream request failed with status ${upstream.status}`

      const status = upstream.status === 404 ? 404 : 502
      return c.json({ message }, status)
    }

    return c.json(payload)
  })

  return app
}
