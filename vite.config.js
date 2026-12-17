import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/oreo-clicker/',
  plugins: [react()],
  build: { outDir: 'build' },
  test: {
    environment: 'happy-dom',
    globals: true,
    setupFiles: ['./src/setupTests.js'],
    restoreMocks: true,
  },
})
