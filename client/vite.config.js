import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    apply: 'serve',

  },
  plugins: [react(), tailwindcss(),],
  server: {
    host: true,
    port: 5173,
    allowedHosts: ['5173-kode-ws-1e021006e.hebbale.academy', '.hebbale.academy'],
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true
      }
    }
  }
})
