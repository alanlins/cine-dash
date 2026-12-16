import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TmdbImage } from './TmdbImage'

describe('TmdbImage', () => {
  it('shows the placeholder when there is no path', () => {
    render(<TmdbImage path={null} size="w342" alt="Dune" fallbackText="No poster" />)
    expect(screen.getByRole('img', { name: 'Dune' })).toHaveTextContent('No poster')
  })

  it('falls back to the placeholder when the image fails to load', () => {
    render(<TmdbImage path="/x.jpg" size="w342" alt="Dune" fallbackText="No poster" />)
    const img = screen.getByRole('img', { name: 'Dune' })
    expect(img).toHaveAttribute('src', 'https://image.tmdb.org/t/p/w342/x.jpg')
    expect(img).toHaveAttribute('loading', 'lazy')
    fireEvent.error(img)
    expect(screen.getByRole('img', { name: 'Dune' })).toHaveTextContent('No poster')
  })
})
