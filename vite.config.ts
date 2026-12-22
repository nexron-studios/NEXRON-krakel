import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'
import { lanRelay } from './server/lanRelay.ts'

// Fixed port from "Lokale Ports" in the vault. strictPort fails loudly instead of drifting into
// another project's origin. `host: true` lets phones in the same network join (server/lanRelay.ts).
const DEV_PORT = 5190

export default defineConfig({
  plugins: [vue(), tailwindcss(), lanRelay()],
  server: { port: DEV_PORT, strictPort: true, host: true },
  preview: { port: DEV_PORT, strictPort: true, host: true },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) }
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/__tests__/**/*.spec.ts', 'server/**/__tests__/**/*.spec.ts']
  }
})
