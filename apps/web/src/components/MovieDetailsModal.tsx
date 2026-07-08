import { useEffect, useState } from 'react'
import { fetchMovieDetails, type MovieDetails } from '../services/api.ts'
import {
  formatAudienceRating,
  formatDate,
  formatList,
  formatRuntime,
} from '../utils/format.ts'

type MovieDetailsModalProps = {
  token: string
  movieId: string
  onClose: () => void
}

export function MovieDetailsModal({
  token,
  movieId,
  onClose,
}: MovieDetailsModalProps) {
  const [detail, setDetail] = useState<MovieDetails | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // New abortcontroller
  // We want to make sure the latest API results are what we have.

  useEffect(() => {
    setIsLoading(true)
    setError(null)

    fetchMovieDetails(token, movieId)
      .then((result) => {
        // Use abort controller to determine if already going, if so abort.
        setDetail(result)
      })
      .catch((cause: unknown) => {
        // Use abort controller to determine if already going, if so abort.
        const message =
          cause instanceof Error
            ? cause.message
            : 'Unable to load movie details.'
        setError(message)
        setDetail(null)
      })
      .finally(() => {
        // Use abort controller to determine if already going, if so abort.
        setIsLoading(false)
      })

      // Remember to clean up when closing.
  }, [token, movieId])

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose])

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="movie-modal-title"
      aria-busy={isLoading}
      // TODO: Closes modal but introduces bug where if clicked wherever so need to fix that.
      onClick={onClose}
    >
      <div className="modal">
        <button
          className="modal__close button button--ghost"
          type="button"
          onClick={onClose}
        >
          Close
        </button>

        {error ? (
          <p className="form__error">{error}</p>
        ) : isLoading || !detail ? (
          <div className="empty-state">Loading details…</div>
        ) : (
          <>
            <div className="modal__header">
              {detail.posterUrl ? (
                <img
                  className="modal__poster"
                  src={detail.posterUrl}
                  alt=""
                />
              ) : null}
              <div className="modal__title-group">
                <h2 id="movie-modal-title">{detail.title}</h2>
                <p className="modal__meta">
                  {formatAudienceRating(
                    detail.rating,
                    detail.ratingValue,
                    detail.bestRating,
                  )}
                  {' · '}
                  {formatRuntime(detail.duration)}
                  {' · '}
                  {formatDate(detail.datePublished)}
                </p>
                {detail.genres?.length ? (
                  <p className="modal__genres">
                    {detail.genres.map((g) => g.title).join(' · ')}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="modal__body">
              <section>
                <h3>Synopsis</h3>
                <p>
                  {detail.summary ??
                    'No synopsis is currently available for this title.'}
                </p>
              </section>

              <div className="modal__grid">
                <section>
                  <h4>Directed by</h4>
                  <p>{formatList(detail.directors)}</p>
                </section>
                <section>
                  <h4>Written by</h4>
                  <p>{formatList(detail.writers)}</p>
                </section>
                <section>
                  <h4>Cast</h4>
                  <p>{formatList(detail.mainActors)}</p>
                </section>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
