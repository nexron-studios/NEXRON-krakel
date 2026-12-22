import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

// Fixed port from "Lokale Ports" in the vault. strictPort fails loudly instead of drifting into
// another project's origin.
const DEV_PORT = 5190

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  server: { port: DEV_PORT, strictPort: true },
  preview: { port: DEV_PORT, strictPort: true },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) }
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/__tests__/**/*.spec.ts']
  }
})
