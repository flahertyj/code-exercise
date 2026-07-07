import { useQuery } from '@tanstack/react-query'
import { fetchMovies, type MovieSearchParams } from '../services/api.ts'

type UseMovieSearchArgs = {
  token: string | null
  query: string
  page: number
  limit: number
}

export function useMovieSearch({
  token,
  query,
  page,
  limit,
}: UseMovieSearchArgs) {
  const params: MovieSearchParams = {
    page,
    limit,
    search: query || undefined,
  }

  const { data, isLoading, error } = useQuery({
    queryKey: ['movies', query, page, limit],
    queryFn: () => fetchMovies(token as string, params),
    enabled: !!token, // don't run until token exists — mirrors your old `if (!token) return`
  })

  return {
    movies: data?.data ?? [],
    totalPages: data?.totalPages ?? 0,
    isLoading,
    error: error instanceof Error ? error.message : error ? 'Unable to fetch movies. Please try again.' : null,
  }
}