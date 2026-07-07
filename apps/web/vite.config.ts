/// <reference types="vitest/config" />
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const fileEnv = loadEnv(mode, __dirname, '')

  return {
    plugins: [react()],
    envDir: '.',
    test: {
      environment: 'happy-dom',
      globals: true,
      setupFiles: './src/test/setup.ts',
      env: {
        VITE_MOVIES_API_BASE_URL: fileEnv.VITE_MOVIES_API_BASE_URL,
        VITE_BFF_BASE_URL: fileEnv.VITE_BFF_BASE_URL ?? 'http://localhost:3001',
      },
      coverage: {
        provider: 'v8',
        reporter: ['text', 'json', 'html'],
        reportsDirectory: './coverage',
        exclude: ['src/main.tsx', 'src/App.tsx'],
      },
    },
  }
})
