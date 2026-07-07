import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, beforeEach, vi } from 'vitest'
import { MovieSearchPage } from './MovieSearchPage.tsx'

const mockLogout = vi.fn()
const mockNavigate = vi.fn()
const mockFetchMovies = vi.fn()
const mockFetchMovieDetails = vi.fn()

const authState = {
  token: 'test-token' as string | null,
}

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>(
    'react-router-dom',
  )
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

vi.mock('../context/AuthContext.tsx', () => ({
  useAuth: () => ({
    token: authState.token,
    logout: mockLogout,
  }),
}))

vi.mock('../services/api.ts', () => ({
  fetchMovies: (...args: unknown[]) => mockFetchMovies(...args),
  fetchMovieDetails: (...args: unknown[]) => mockFetchMovieDetails(...args),
}))

function setupApiMocks() {
  mockFetchMovies.mockImplementation(async () => ({
    data: [
      {
        id: 'movie-1',
        title: 'Example Movie',
        posterUrl: 'https://example.com/poster.jpg',
        rating: 'PG',
      },
    ],
    totalPages: 1,
  }))

  mockFetchMovieDetails.mockImplementation(async () => ({
    id: 'movie-1',
    title: 'Example Movie',
    summary: 'A tense thriller.',
    posterUrl: 'https://example.com/poster.jpg',
    rating: 'PG',
    duration: 'PT1H30M',
    datePublished: '2022-09-01',
    genres: [
      { id: '1', title: 'Action' },
      { id: '2', title: 'Drama' },
    ],
    directors: ['Director Name'],
    writers: ['Writer One', 'Writer Two'],
    mainActors: ['Actor One', 'Actor Two'],
    ratingValue: 7.5,
    bestRating: 10,
  }))
}

describe('MovieSearchPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    authState.token = 'test-token'
    mockNavigate.mockReset()
    setupApiMocks()
  })

  it('renders list with basic fields and loads full detail in the modal', async () => {
    const user = userEvent.setup()
    render(<MovieSearchPage />)

    expect(await screen.findByText('Example Movie')).toBeInTheDocument()
    expect(screen.getByText(/list view/i)).toBeInTheDocument()
    expect(screen.queryByText(/a tense thriller/i)).not.toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: /open details for example movie/i }),
    )

    expect(await screen.findByText(/a tense thriller/i)).toBeInTheDocument()
    expect(screen.getByText(/director name/i)).toBeInTheDocument()
    expect(mockFetchMovieDetails).toHaveBeenCalledWith('test-token', 'movie-1')
  })

  it('submits search with trimmed query', async () => {
    const user = userEvent.setup()
    render(<MovieSearchPage />)
    await screen.findByText('Example Movie')

    mockFetchMovies.mockResolvedValueOnce({
      data: [],
      totalPages: 0,
    })

    await user.type(screen.getByLabelText(/search titles/i), '  inception ')
    await user.click(screen.getByRole('button', { name: /^search$/i }))

    await waitFor(() => {
      const [, params] = mockFetchMovies.mock.calls.at(-1)!
      expect(params).toMatchObject({
        search: 'inception',
        page: 1,
        limit: 12,
      })
    })
  })

  it('supports pagination controls', async () => {
    const user = userEvent.setup()
    mockFetchMovies.mockResolvedValueOnce({
      data: [
        {
          id: 'movie-1',
          title: 'Example Movie',
        },
      ],
      totalPages: 3,
    })

    render(<MovieSearchPage />)
    await screen.findByText('Example Movie')

    mockFetchMovies.mockResolvedValueOnce({
      data: [
        {
          id: 'movie-2',
          title: 'Another Movie',
        },
      ],
      totalPages: 3,
    })

    await user.click(screen.getByRole('button', { name: /next/i }))

    await waitFor(() => {
      const [, params] = mockFetchMovies.mock.calls.at(-1)!
      expect(params).toMatchObject({
        page: 2,
      })
    })
  })

  it('logs out when the user clicks the log out button', async () => {
    const user = userEvent.setup()
    render(<MovieSearchPage />)
    await screen.findByText('Example Movie')

    await user.click(screen.getByRole('button', { name: /log out/i }))
    expect(mockLogout).toHaveBeenCalled()
    expect(mockNavigate).toHaveBeenCalledWith('/login', { replace: true })
  })

  it('displays an error when movie fetching fails', async () => {
    mockFetchMovies.mockRejectedValueOnce(new Error('API offline'))
    render(<MovieSearchPage />)

    expect(await screen.findByText(/api offline/i)).toBeInTheDocument()
    expect(mockFetchMovies).toHaveBeenCalled()
  })

  it('clears search and refetches without query', async () => {
    const user = userEvent.setup()
    render(<MovieSearchPage />)
    await screen.findByText('Example Movie')

    mockFetchMovies.mockResolvedValueOnce({
      data: [],
      totalPages: 0,
    })
    await user.type(screen.getByLabelText(/search titles/i), 'Matrix')
    await user.click(screen.getByRole('button', { name: /^search$/i }))
    await waitFor(() => {
      expect(mockFetchMovies.mock.calls.at(-1)![1]).toMatchObject({
        search: 'Matrix',
      })
    })

    mockFetchMovies.mockResolvedValueOnce({
      data: [
        {
          id: 'movie-1',
          title: 'Example Movie',
        },
      ],
      totalPages: 1,
    })
    await user.click(screen.getByRole('button', { name: /clear/i }))

    await waitFor(() => {
      expect(screen.getByLabelText(/search titles/i)).toHaveValue('')
      expect(mockFetchMovies.mock.calls.at(-1)![1]).toMatchObject({
        search: undefined,
        page: 1,
      })
    })
  })

  it('skips data fetching when the user lacks a token', () => {
    authState.token = null
    render(<MovieSearchPage />)

    expect(mockFetchMovies).not.toHaveBeenCalled()
  })

  it('allows navigating back to a previous page', async () => {
    const user = userEvent.setup()
    mockFetchMovies.mockImplementationOnce(async () => ({
      data: [
        {
          id: 'movie-1',
          title: 'Example Movie',
        },
      ],
      totalPages: 3,
    }))

    render(<MovieSearchPage />)
    await screen.findByText('Example Movie')

    mockFetchMovies.mockResolvedValueOnce({
      data: [
        {
          id: 'movie-2',
          title: 'Another Movie',
        },
      ],
      totalPages: 3,
    })

    await user.click(screen.getByRole('button', { name: /next/i }))
    await waitFor(() => {
      expect(
        mockFetchMovies.mock.calls.some(([, p]) => p.page === 2),
      ).toBe(true)
    })

    mockFetchMovies.mockResolvedValueOnce({
      data: [
        {
          id: 'movie-1',
          title: 'Example Movie',
        },
      ],
      totalPages: 3,
    })

    await user.click(screen.getByRole('button', { name: /‹ prev/i }))

    await waitFor(() => {
      const lastCall = mockFetchMovies.mock.calls.at(-1)!
      expect(lastCall[1]).toMatchObject({ page: 1 })
    })
  })

  /*
   * ─────────────────────────────────────────────────────────────────────────
   * Race-condition regression tests (list + modal ordering).
   *
   * These are skipped on the starter so the baseline stays green. If your
   * interviewer asks you to fix search or detail ordering races, remove the
   * `.skip` below — they should fail against the starter and pass once your
   * fix lands (last-request-wins / abort on dependency change).
   * ─────────────────────────────────────────────────────────────────────────
   */

  it.skip('list reflects the latest search even when responses arrive out of order', async () => {
    const user = userEvent.setup()

    let resolveFirst: (value: {
      data: { id: string; title: string }[]
      totalPages: number
    }) => void = () => {}
    const firstResponse = new Promise<{
      data: { id: string; title: string }[]
      totalPages: number
    }>((resolve) => {
      resolveFirst = resolve
    })

    mockFetchMovies.mockReset()
    mockFetchMovies.mockReturnValueOnce(firstResponse)
    mockFetchMovies.mockResolvedValueOnce({
      data: [{ id: 'movie-newest', title: 'Newest Result' }],
      totalPages: 1,
    })

    render(<MovieSearchPage />)

    await user.type(screen.getByLabelText(/search titles/i), 'first')
    await user.click(screen.getByRole('button', { name: /^search$/i }))

    await user.clear(screen.getByLabelText(/search titles/i))
    await user.type(screen.getByLabelText(/search titles/i), 'second')
    await user.click(screen.getByRole('button', { name: /^search$/i }))

    await screen.findByText('Newest Result')

    resolveFirst({
      data: [{ id: 'movie-stale', title: 'Stale Result' }],
      totalPages: 1,
    })

    await waitFor(() => {
      expect(screen.queryByText('Stale Result')).not.toBeInTheDocument()
      expect(screen.getByText('Newest Result')).toBeInTheDocument()
    })
  })

  it.skip('modal shows the most recently opened movie even when detail responses arrive out of order', async () => {
    const user = userEvent.setup()

    mockFetchMovies.mockReset()
    mockFetchMovies.mockResolvedValue({
      data: [
        { id: 'movie-a', title: 'Movie A' },
        { id: 'movie-b', title: 'Movie B' },
      ],
      totalPages: 1,
    })

    let resolveSlowDetail: (value: { id: string; title: string }) => void =
      () => {}
    const slowDetail = new Promise<{ id: string; title: string }>((resolve) => {
      resolveSlowDetail = resolve
    })

    mockFetchMovieDetails.mockReset()
    mockFetchMovieDetails.mockReturnValueOnce(slowDetail)
    mockFetchMovieDetails.mockResolvedValueOnce({
      id: 'movie-b',
      title: 'Movie B',
      summary: 'Latest selection.',
    })

    render(<MovieSearchPage />)
    await screen.findByText('Movie A')

    await user.click(
      screen.getByRole('button', { name: /open details for movie a/i }),
    )
    await user.click(
      screen.getByRole('button', { name: /open details for movie b/i }),
    )

    await screen.findByText(/latest selection/i)

    resolveSlowDetail({
      id: 'movie-a',
      title: 'Movie A',
    })

    await waitFor(() => {
      expect(screen.queryByText('Movie A', { selector: 'h2' })).not.toBeInTheDocument()
      expect(screen.getByText(/latest selection/i)).toBeInTheDocument()
    })
  })
})
