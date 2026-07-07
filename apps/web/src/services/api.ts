import type { MovieDetailsDto } from '@movie-interview/shared'

const BASE_URL = (() => {
  const url = import.meta.env.VITE_MOVIES_API_BASE_URL

  if (!url) {
    throw new Error(
      'Missing VITE_MOVIES_API_BASE_URL environment variable. Please set it in your .env file.',
    )
  }

  return url
})()

type RequestOptions = {
  token?: string
  signal?: AbortSignal
}

function buildUrl(
  path: string,
  params?: Record<string, string | number | undefined>,
) {
  const url = new URL(path, BASE_URL)

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value === undefined || value === '') {
        return
      }

      url.searchParams.set(key, String(value))
    })
  }

  return url
}

async function parseResponse<T>(response: Response): Promise<T> {
  const text = await response.text()

  let payload: unknown = null
  if (text) {
    try {
      payload = JSON.parse(text)
    } catch {
      throw new Error('Received an unreadable response from the Movies API.')
    }
  }

  if (!response.ok) {
    const message =
      typeof payload === 'object' &&
      payload !== null &&
      'message' in payload &&
      typeof (payload as { message: unknown }).message === 'string'
        ? (payload as { message: string }).message
        : `Request failed with status ${response.status}`

    throw new Error(message)
  }

  return payload as T
}

async function get<T>(
  path: string,
  params: Record<string, string | number | undefined>,
  options: RequestOptions = {},
) {
  const response = await fetch(buildUrl(path, params), {
    headers: options.token
      ? {
          Authorization: `Bearer ${options.token}`,
        }
      : undefined,
    signal: options.signal,
  })

  return parseResponse<T>(response)
}

export async function requestToken(
  username: string,
  password: string,
  signal?: AbortSignal,
) {
  const result = await get<{ token: string }>(
    '/auth/token',
    { username, password },
    { signal },
  )

  if (!result?.token) {
    throw new Error('Movies API did not return an access token.')
  }

  return result.token
}

export type MovieSummary = {
  id: string
  title: string
  posterUrl?: string
  rating?: string
}

type MoviesResponse = {
  data: MovieSummary[]
  totalPages: number
}

export type MovieSearchParams = {
  page: number
  limit: number
  search?: string
}

export async function fetchMovies(
  token: string,
  params: MovieSearchParams,
  signal?: AbortSignal,
) {
  return get<MoviesResponse>('/movies', params, { token, signal })
}

export type MovieDetails = MovieDetailsDto

export async function fetchMovieDetails(
  token: string,
  id: string,
  signal?: AbortSignal,
) {
  return get<MovieDetails>(`/movies/${id}`, {}, { token, signal })
}
