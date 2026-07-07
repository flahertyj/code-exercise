import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  fetchMovieDetails,
  fetchMovies,
  requestToken,
  type MovieDetails,
  type MovieSummary,
} from './api.ts'

const BASE_URL = 'https://0kadddxyh3.execute-api.us-east-1.amazonaws.com'

afterEach(() => {
  vi.restoreAllMocks()
})

function createJsonResponse(payload: unknown, init?: ResponseInit) {
  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
    },
    ...init,
  })
}

describe('requestToken', () => {
  it('requests a token with the provided credentials', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(createJsonResponse({ token: 'abc123' }))
    vi.stubGlobal('fetch', fetchMock)

    const token = await requestToken('user', 'pass')

    expect(token).toBe('abc123')
    expect(fetchMock).toHaveBeenCalledWith(
      new URL('/auth/token?username=user&password=pass', BASE_URL),
      {
        headers: undefined,
        signal: undefined,
      },
    )
  })

  it('throws when the response does not include a token', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(createJsonResponse({ not: 'token' }))
    vi.stubGlobal('fetch', fetchMock)

    await expect(requestToken('user', 'pass')).rejects.toThrow(
      /did not return an access token/i,
    )
  })
})

describe('fetchMovies', () => {
  it('passes query params and authorization header', async () => {
    const responsePayload = {
      data: [] as MovieSummary[],
      totalPages: 0,
    }
    const fetchMock = vi
      .fn()
      .mockResolvedValue(createJsonResponse(responsePayload))
    vi.stubGlobal('fetch', fetchMock)

    const result = await fetchMovies('token', {
      page: 3,
      limit: 10,
      search: 'star',
    })

    expect(result).toEqual(responsePayload)
    expect(fetchMock).toHaveBeenCalledWith(
      new URL('/movies?page=3&limit=10&search=star', BASE_URL),
      {
        headers: {
          Authorization: 'Bearer token',
        },
        signal: undefined,
      },
    )
  })

  it('throws when the response body is not valid JSON', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        new Response('not-json', {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
    vi.stubGlobal('fetch', fetchMock)

    await expect(
      fetchMovies('token', { page: 1, limit: 10 }),
    ).rejects.toThrow(/unreadable response/i)
  })

  it('surfaces API error messages from non-ok responses', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify({ message: 'Bad request' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
    vi.stubGlobal('fetch', fetchMock)

    await expect(
      fetchMovies('token', { page: 1, limit: 10 }),
    ).rejects.toThrow(/bad request/i)
  })

  it('omits empty query parameters from the request URL', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(createJsonResponse({ data: [], totalPages: 0 }))
    vi.stubGlobal('fetch', fetchMock)

    await fetchMovies('token', {
      page: 1,
      limit: 25,
      search: '',
    })

    expect(fetchMock).toHaveBeenCalledWith(
      new URL('/movies?page=1&limit=25', BASE_URL),
      expect.any(Object),
    )
  })
})

describe('fetchMovieDetails', () => {
  it('queries the movie detail endpoint with authorization header', async () => {
    const details: MovieDetails = {
      id: 'movie',
      title: 'Movie Title',
      posterUrl: 'poster',
    }
    const fetchMock = vi
      .fn()
      .mockResolvedValue(createJsonResponse(details))
    vi.stubGlobal('fetch', fetchMock)

    const result = await fetchMovieDetails('token', 'movie')

    expect(result).toEqual(details)
    expect(fetchMock).toHaveBeenCalledWith(
      new URL('/movies/movie', BASE_URL),
      {
        headers: {
          Authorization: 'Bearer token',
        },
        signal: undefined,
      },
    )
  })
})
