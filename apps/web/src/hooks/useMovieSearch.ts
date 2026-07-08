import { useEffect, useState } from 'react'
import {
  fetchMovies,
  type MovieSearchParams,
  type MovieSummary,
} from '../services/api.ts'

type UseMovieSearchArgs = {
  token: string | null
  query: string
  page: number
  limit: number
}

type UseMovieSearchResult = {
  movies: MovieSummary[]
  totalPages: number
  isLoading: boolean
  error: string | null
}

export function useMovieSearch({
  token,
  query,
  page,
  limit,
}: UseMovieSearchArgs): UseMovieSearchResult {
  const [movies, setMovies] = useState<MovieSummary[]>([])
  const [totalPages, setTotalPages] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!token) {
      return
    }

    const authToken = token
    const controller = new AbortController()
    setIsLoading(true)
    setError(null)
    console.log("USE MOVIE SEARCH CONTROLLER STATUS", controller.signal);

    const params: MovieSearchParams = {
      page,
      limit,
      search: query || undefined,
    }

    fetchMovies(authToken, params, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) {
          return
        }

        setMovies(result.data)
        setTotalPages(result.totalPages)
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) {
          return
        }

        const message =
          cause instanceof Error
            ? cause.message
            : 'Unable to fetch movies. Please try again.'
        setError(message)
        setMovies([])
        setTotalPages(0)
      })
      .finally(() => {
        if (controller.signal.aborted) {
          return
        }

        setIsLoading(false)
      })

    return () => {
      controller.abort()
    }
  }, [token, query, page, limit])

  return { movies, totalPages, isLoading, error }
}