import type { MovieSummary } from '../services/api.ts'

type MovieCardProps = {
  movie: MovieSummary
  onOpen: (id: string) => void
}

export function MovieCard({ movie, onOpen }: MovieCardProps) {
  return (
    <article className="movie-card">
      <button
        type="button"
        className="movie-card__button"
        aria-label={`Open details for ${movie.title}`}
        onClick={() => onOpen(movie.id)}
      >
        <div className="movie-card__poster">
          {movie.posterUrl ? (
            <img src={movie.posterUrl} alt="" />
          ) : (
            <div className="movie-card__poster--empty">No poster</div>
          )}
        </div>
        <div className="movie-card__content">
          <h2 className="movie-card__title">{movie.title}</h2>
          <p className="movie-card__meta">
            {movie.rating ?? 'Rating N/A'} · list view
          </p>
          <p className="movie-card__summary">
            Open for synopsis, cast, and full metadata.
          </p>
        </div>
      </button>
    </article>
  )
}
