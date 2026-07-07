import { serve } from '@hono/node-server'
import { createApp } from './createApp.js'

const app = createApp()

const port = Number(process.env.PORT ?? 3001)

serve({
  fetch: app.fetch,
  port,
})

console.log(`BFF listening on http://localhost:${port}`)
