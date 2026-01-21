import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    // Ensure CSS is processed
    cssCodeSplit: true,
    rollupOptions: {
      input: {
        main: '/index.html'
      }
    }
  }
})
