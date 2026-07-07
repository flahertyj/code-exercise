import type { MovieSummary } from '../services/api.ts'
import { MovieCard } from './MovieCard.tsx'

type MovieListProps = {
  movies: MovieSummary[]
  isLoading: boolean
  error: string | null
  onOpenMovie: (id: string) => void
}

export function MovieList({
  movies,
  isLoading,
  error,
  onOpenMovie,
}: MovieListProps) {
  if (isLoading && movies.length === 0) {
    return (
      <section className="results-grid">
        <div className="empty-state">Loading movies…</div>
      </section>
    )
  }

  if (error) {
    return (
      <section className="results-grid">
        <div className="empty-state error">{error}</div>
      </section>
    )
  }

  if (movies.length === 0) {
    return (
      <section className="results-grid">
        <div className="empty-state">
          Try a search above, or use Next/Prev to browse pages.
        </div>
      </section>
    )
  }

  return (
    <section className="results-grid">
      {movies.map((movie) => (
        <MovieCard key={movie.id} movie={movie} onOpen={onOpenMovie} />
      ))}
    </section>
  )
}
