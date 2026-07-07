import { describe, expect, it } from 'vitest'
import { movieDetailsSchema, parseMovieDetails } from './movie'

describe('movieDetailsSchema', () => {
  it('accepts a minimal valid movie', () => {
    const parsed = parseMovieDetails({ id: '1', title: 'Test' })
    expect(parsed.id).toBe('1')
    expect(parsed.title).toBe('Test')
  })

  it('rejects missing title', () => {
    expect(() => movieDetailsSchema.parse({ id: '1' })).toThrow()
  })
})
