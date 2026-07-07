import { describe, expect, it } from 'vitest'
import {
  formatAudienceRating,
  formatDate,
  formatList,
  formatRuntime,
} from './format.ts'

describe('formatRuntime', () => {
  it('formats hours and minutes', () => {
    expect(formatRuntime('PT2H15M')).toEqual('2h 15m')
  })

  it('includes seconds when under one hour', () => {
    expect(formatRuntime('PT45M30S')).toEqual('45m 30s')
  })

  it('falls back to raw value when pattern is unknown', () => {
    expect(formatRuntime('unknown')).toEqual('unknown')
  })

  it('returns fallback for missing values', () => {
    expect(formatRuntime()).toEqual('Unknown runtime')
  })

  it('handles runtimes made up of seconds only', () => {
    expect(formatRuntime('PT45S')).toEqual('45s')
  })

  it('handles runtimes made up of hours only', () => {
    expect(formatRuntime('PT2H')).toEqual('2h')
  })

  it('falls back to seconds label when duration is zero', () => {
    expect(formatRuntime('PT0S')).toEqual('0s')
  })
})

describe('formatList', () => {
  it('returns fallback when list is empty', () => {
    expect(formatList()).toEqual('N/A')
    expect(formatList([])).toEqual('N/A')
  })

  it('returns single item without punctuation', () => {
    expect(formatList(['Solo'])).toEqual('Solo')
  })

  it('joins lists with commas and ampersand', () => {
    expect(formatList(['A', 'B'])).toEqual('A & B')
    expect(formatList(['A', 'B', 'C'])).toEqual('A, B & C')
  })
})

describe('formatDate', () => {
  it('formats ISO date strings for human readability', () => {
    const formatted = formatDate('2015-03-10')
    expect(formatted).toMatch(/2015/)
  })

  it('returns fallback when date is missing or invalid', () => {
    expect(formatDate()).toEqual('Unknown release')
    expect(formatDate('not-a-date')).toEqual('not-a-date')
  })
})

describe('formatAudienceRating', () => {
  it('combines rating systems when available', () => {
    expect(formatAudienceRating('PG-13', 7.5, 10)).toEqual('PG-13 • 7.5/10')
  })

  it('returns fallback when no rating data exists', () => {
    expect(formatAudienceRating()).toEqual('Not yet rated')
  })

  it('handles single rating source', () => {
    expect(formatAudienceRating('R')).toEqual('R')
    expect(formatAudienceRating(undefined, 8, 100)).toEqual('8/100')
  })

  it('defaults the best rating when omitted', () => {
    expect(formatAudienceRating(undefined, 4)).toEqual('4/10')
  })
})

