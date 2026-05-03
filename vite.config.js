import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  base: '/Ciggarrets/',
  plugins: [react()],
  server: {
    allowedHosts: ['undamaged-camera-herbicide.ngrok-free.dev'],
  },
})


