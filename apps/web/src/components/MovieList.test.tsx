import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { MovieList } from './MovieList.tsx'

describe('MovieList', () => {
  it('shows a loading message when the first page is loading', () => {
    render(
      <MovieList
        movies={[]}
        isLoading
        error={null}
        onOpenMovie={() => {}}
      />,
    )

    expect(screen.getByText(/loading movies/i)).toBeInTheDocument()
  })

  it('shows an error message when fetching fails', () => {
    render(
      <MovieList
        movies={[]}
        isLoading={false}
        error="API offline"
        onOpenMovie={() => {}}
      />,
    )

    expect(screen.getByText(/api offline/i)).toBeInTheDocument()
  })

  it('renders a card per movie when data is available', () => {
    render(
      <MovieList
        movies={[
          { id: 'a', title: 'Alpha' },
          { id: 'b', title: 'Bravo' },
        ]}
        isLoading={false}
        error={null}
        onOpenMovie={() => {}}
      />,
    )

    expect(screen.getByText('Alpha')).toBeInTheDocument()
    expect(screen.getByText('Bravo')).toBeInTheDocument()
  })
})
