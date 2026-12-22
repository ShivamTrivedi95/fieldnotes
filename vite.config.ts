import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Relative base + hash routing: the build works on any GitHub Pages path.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
