import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Solo para desarrollo local: React llama a /api y Vite reenvía a C#.
      '/api': {
        target: 'https://localhost:7015',
        changeOrigin: true,
        secure: false, // acepta el certificado local de desarrollo de ASP.NET
      },
    },
  },
})
