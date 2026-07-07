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
    setIsLoading(true)
    setError(null)

    const params: MovieSearchParams = {
      page,
      limit,
      search: query || undefined,
    }

    fetchMovies(authToken, params)
      .then((result) => {
        setMovies(result.data)
        setTotalPages(result.totalPages)
      })
      .catch((cause: unknown) => {
        const message =
          cause instanceof Error
            ? cause.message
            : 'Unable to fetch movies. Please try again.'
        setError(message)
        setMovies([])
        setTotalPages(0)
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [token, query, page, limit])

  return { movies, totalPages, isLoading, error }
}
