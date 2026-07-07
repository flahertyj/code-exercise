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

// Module-level cache — persists across mount/unmount of the modal,
// since it lives outside the component.
const detailsCache = new Map<string, MovieDetails>()
// Tracks in-flight requests so rapid open/close/open doesn't fire duplicates.
const pendingRequests = new Map<string, Promise<MovieDetails>>()

function getMovieDetails(token: string, movieId: string): Promise<MovieDetails> {
  const cached = detailsCache.get(movieId)
  if (cached) {
    return Promise.resolve(cached)
  }

  const pending = pendingRequests.get(movieId)
  if (pending) {
    return pending
  }

  const request = fetchMovieDetails(token, movieId)
    .then((result) => {
      detailsCache.set(movieId, result)
      pendingRequests.delete(movieId)
      return result
    })
    .catch((err) => {
      pendingRequests.delete(movieId)
      throw err
    })

  pendingRequests.set(movieId, request)
  return request
}

export function MovieDetailsModal({
  token,
  movieId,
  onClose,
}: MovieDetailsModalProps) {
  const [detail, setDetail] = useState<MovieDetails | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isCancelled = false

    setError(null)

    const cached = detailsCache.get(movieId)
    if (cached) {
      setDetail(cached)
      setIsLoading(false)
      return
    }

    setIsLoading(true)

    getMovieDetails(token, movieId)
      .then((result) => {
        if (isCancelled) return
        setDetail(result)
      })
      .catch((cause: unknown) => {
        if (isCancelled) return
        const message =
          cause instanceof Error
            ? cause.message
            : 'Unable to load movie details.'
        setError(message)
        setDetail(null)
      })
      .finally(() => {
        if (isCancelled) return
        setIsLoading(false)
      })

    return () => {
      isCancelled = true
    }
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