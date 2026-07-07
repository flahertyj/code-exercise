import { useCallback, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.tsx'
import { useMovieSearch } from '../hooks/useMovieSearch.ts'
import { MovieList } from '../components/MovieList.tsx'
import { MovieDetailsModal } from '../components/MovieDetailsModal.tsx'

const PAGE_SIZE = 12

export function MovieSearchPage() {
  const { token, logout } = useAuth()
  const navigate = useNavigate()

  const [searchInput, setSearchInput] = useState('')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [detailMovieId, setDetailMovieId] = useState<string | null>(null)

  const { movies, totalPages, isLoading, error } = useMovieSearch({
    token,
    query,
    page,
    limit: PAGE_SIZE,
  })
  console.log("TOKEN", token);
  console.log("query", query);
  console.log("page", page);
  console.log("MOVIES", movies);
  console.log("QUERY", query);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setQuery(searchInput.trim())
    setPage(1)
  }

  function handleClearSearch() {
    setSearchInput('')
    setQuery('')
    setPage(1)
  }

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  const handleCloseModal = useCallback(() => {
    setDetailMovieId(null)
  }, [])

  const resultLabel = isLoading
    ? 'Loading…'
    : movies.length === 0
      ? query
        ? 'No results'
        : 'No movies on this page'
      : `${movies.length} on this page`

  return (
    <div className="page">
      <header className="topbar">
        <div>
          <h1 className="topbar__title">Movie Explorer</h1>
          <p className="topbar__subtitle">
            Search the catalog. List shows basic fields; open a movie for full
            detail.
          </p>
        </div>

        <button className="button button--ghost" onClick={handleLogout}>
          Log out
        </button>
      </header>

      <section className="card filters-card">
        <form className="filters" onSubmit={handleSubmit}>
          <div className="filters__field">
            <label htmlFor="search" className="filters__label">
              Search titles
            </label>
            <input
              id="search"
              className="input"
              placeholder="e.g. star"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
            />
          </div>

          <div className="filters__actions">
            <button
              className="button button--primary"
              type="submit"
              disabled={isLoading}
            >
              {isLoading ? 'Searching…' : 'Search'}
            </button>
            <button
              className="button button--ghost"
              type="button"
              onClick={handleClearSearch}
              disabled={!query && !searchInput}
            >
              Clear
            </button>
          </div>
        </form>
      </section>

      <section className="results-header">
        <div className="results-header__summary">
          <strong>{resultLabel}</strong>
          {query ? (
            <span className="results-header__filters">
              Query:&nbsp;“{query}”
            </span>
          ) : null}
        </div>
        <div className="pagination">
          <button
            className="button button--ghost"
            type="button"
            onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
            disabled={page <= 1 || isLoading}
          >
            ‹ Prev
          </button>
          <span className="pagination__status">
            Page {totalPages > 0 ? Math.min(page, totalPages) : page} of{' '}
            {totalPages || 1}
          </span>
          <button
            className="button button--ghost"
            type="button"
            onClick={() => setPage((prev) => prev + 1)}
            disabled={isLoading || (totalPages > 0 && page >= totalPages)}
          >
            Next ›
          </button>
        </div>
      </section>

      <MovieList
        movies={movies}
        isLoading={isLoading}
        error={error}
        onOpenMovie={setDetailMovieId}
      />

      {token && detailMovieId ? (
        <MovieDetailsModal
          token={token}
          movieId={detailMovieId}
          onClose={handleCloseModal}
        />
      ) : null}
    </div>
  )
}
