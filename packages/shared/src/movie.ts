import { z } from 'zod'

/**
 * Shared contract for movie detail payloads returned by the BFF and consumed by the web app.
 * The upstream Movies API shape is compatible; the BFF may normalize optional fields.
 */
export const movieDetailsSchema = z.object({
  id: z.string(),
  title: z.string(),
  posterUrl: z.string().optional(),
  rating: z.string().optional(),
  summary: z.string().optional(),
  duration: z.string().optional(),
  directors: z.array(z.string()).optional(),
  writers: z.array(z.string()).optional(),
  mainActors: z.array(z.string()).optional(),
  datePublished: z.string().optional(),
  ratingValue: z.number().optional(),
  bestRating: z.number().optional(),
  worstRating: z.number().optional(),
  genres: z
    .array(
      z.object({
        id: z.string(),
        title: z.string(),
      }),
    )
    .optional(),
})

export type MovieDetailsDto = z.infer<typeof movieDetailsSchema>

export function parseMovieDetails(payload: unknown): MovieDetailsDto {
  return movieDetailsSchema.parse(payload)
}
