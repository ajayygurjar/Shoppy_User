import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// requests to /api go to the Nest server, so the browser sees one origin
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:4100',
    },
  },
})
