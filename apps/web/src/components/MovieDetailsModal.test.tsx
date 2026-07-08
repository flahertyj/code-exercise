import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { MovieDetailsModal } from './MovieDetailsModal.tsx'

const mockFetchMovieDetails = vi.fn()

vi.mock('../services/api.ts', () => ({
  fetchMovieDetails: (...args: unknown[]) => mockFetchMovieDetails(...args),
}))

describe('MovieDetailsModal', () => {
  it('loads detail and closes via the Close button', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()

    mockFetchMovieDetails.mockResolvedValueOnce({
      id: 'movie-1',
      title: 'Example Movie',
      summary: 'A short synopsis.',
    })

    render(
      <MovieDetailsModal
        token="test-token"
        movieId="movie-1"
        onClose={onClose}
      />,
    )

    expect(await screen.findByText(/a short synopsis/i)).toBeInTheDocument()
    expect(mockFetchMovieDetails).toHaveBeenCalledWith(
      'test-token',
      'movie-1',
      expect.any(AbortSignal),
    )

    await user.click(screen.getByRole('button', { name: /close/i }))
    expect(onClose).toHaveBeenCalled()
  })

  it('closes when the user presses Escape', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()

    mockFetchMovieDetails.mockResolvedValueOnce({
      id: 'movie-1',
      title: 'Example Movie',
      summary: 'Synopsis text.',
    })

    render(
      <MovieDetailsModal
        token="test-token"
        movieId="movie-1"
        onClose={onClose}
      />,
    )

    await screen.findByText(/synopsis text/i)
    await user.keyboard('{Escape}')

    await waitFor(() => {
      expect(onClose).toHaveBeenCalled()
    })
  })
})