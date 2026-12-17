import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    apply: 'serve',
    
  },
  plugins: [react(), tailwindcss(),],
  server : {
    allowedHosts : ['5173-kode-ws-a29c5d232.hebbale.academy']
  }
})
