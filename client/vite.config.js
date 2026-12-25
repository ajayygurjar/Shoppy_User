import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Requests to /api go to the Nest server, so the browser sees one origin.
// xfwd passes the address the visitor typed along, the server uses it to
// pick the store.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': { target: 'http://localhost:4100', xfwd: true },
    },
  },
})
