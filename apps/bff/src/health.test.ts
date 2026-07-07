import { describe, expect, it } from 'vitest'
import { Hono } from 'hono'
import { cors } from 'hono/cors'

describe('bff health route', () => {
  it('returns ok', async () => {
    const app = new Hono()
    app.use('*', cors())
    app.get('/health', (c) => c.json({ ok: true as const }))
    const res = await app.request('http://localhost/health')
    expect(res.status).toBe(200)
    await expect(res.json()).resolves.toEqual({ ok: true })
  })
})
