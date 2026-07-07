import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchMovieDetails } from '../services/api.ts'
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
  const {
    data: detail,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['movieDetails', movieId],
    queryFn: () => fetchMovieDetails(token, movieId),
  })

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

  const errorMessage =
    error instanceof Error ? error.message : error ? 'Unable to load movie details.' : null

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="movie-modal-title"
      aria-busy={isLoading}
    >
      <div className="modal">
        <button
          className="modal__close button button--ghost"
          type="button"
          onClick={onClose}
        >
          Close
        </button>

        {errorMessage ? (
          <p className="form__error">{errorMessage}</p>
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