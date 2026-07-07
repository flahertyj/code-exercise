import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { MovieCard } from './MovieCard.tsx'

describe('MovieCard', () => {
  it('renders title and rating and calls onOpen with the movie id', async () => {
    const user = userEvent.setup()
    const onOpen = vi.fn()

    render(
      <MovieCard
        movie={{
          id: 'movie-42',
          title: 'The Example',
          posterUrl: 'https://example.com/poster.jpg',
          rating: 'PG-13',
        }}
        onOpen={onOpen}
      />,
    )

    expect(screen.getByText('The Example')).toBeInTheDocument()
    expect(screen.getByText(/PG-13/)).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: /open details for the example/i }),
    )

    expect(onOpen).toHaveBeenCalledWith('movie-42')
  })
})
