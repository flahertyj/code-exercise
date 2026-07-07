import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp } from './createApp.js'

describe('GET /api/movies/:id', () => {
  beforeEach(() => {
    process.env.MOVIES_API_BASE_URL = 'https://movies-api.example.test'
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ id: '1', title: 'Test' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    )
  })

  afterEach(() => {
    vi.restoreAllMocks()
    delete process.env.MOVIES_API_BASE_URL
  })

  it('proxies upstream JSON without server-side validation', async () => {
    const app = createApp()
    const res = await app.request('http://localhost/api/movies/1', {
      headers: {
        Authorization: 'Bearer token',
      },
    })

    expect(res.status).toBe(200)
    await expect(res.json()).resolves.toEqual({ id: '1', title: 'Test' })

    expect(fetch).toHaveBeenCalledWith(
      new URL('https://movies-api.example.test/movies/1'),
      expect.objectContaining({
        headers: { Authorization: 'Bearer token' },
      }),
    )
  })

  it('returns 401 when Authorization is missing', async () => {
    const app = createApp()
    const res = await app.request('http://localhost/api/movies/1')
    expect(res.status).toBe(401)
  })
})
