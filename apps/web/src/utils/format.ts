export function formatRuntime(duration?: string) {
  if (!duration) {
    return 'Unknown runtime'
  }

  const match =
    /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/i.exec(duration.trim()) ?? undefined

  if (!match) {
    return duration
  }

  const [, hoursRaw, minutesRaw, secondsRaw] = match
  const segments: string[] = []

  const hours = hoursRaw ? Number.parseInt(hoursRaw, 10) : 0
  const minutes = minutesRaw ? Number.parseInt(minutesRaw, 10) : 0
  const seconds = secondsRaw ? Number.parseInt(secondsRaw, 10) : 0

  if (hours > 0) {
    segments.push(`${hours}h`)
  }
  if (minutes > 0) {
    segments.push(`${minutes}m`)
  }
  if (seconds > 0 && hours === 0) {
    // only show seconds if the runtime is shorter than an hour
    segments.push(`${seconds}s`)
  }

  return segments.length > 0 ? segments.join(' ') : `${seconds}s`
}

export function formatList(items?: string[]) {
  if (!items || items.length === 0) {
    return 'N/A'
  }

  if (items.length === 1) {
    return items[0]
  }

  const [last, ...rest] = [...items].reverse()
  return `${rest.reverse().join(', ')} & ${last}`
}

export function formatDate(date?: string) {
  if (!date) {
    return 'Unknown release'
  }

  const parsed = new Date(date)
  if (Number.isNaN(parsed.getTime())) {
    return date
  }

  return parsed.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function formatAudienceRating(
  rating?: string,
  ratingValue?: number,
  bestRating?: number,
) {
  if (!rating && !ratingValue) {
    return 'Not yet rated'
  }

  const parts = []

  if (rating) {
    parts.push(rating)
  }

  if (ratingValue) {
    const best = bestRating ?? 10
    parts.push(`${ratingValue}/${best}`)
  }

  return parts.join(' • ')
}
