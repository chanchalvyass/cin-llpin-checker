import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // Relative paths, so the build works at a domain root and under /repo-name/ on GitHub Pages.
  base: './',
  plugins: [react(), tailwindcss()],
})
