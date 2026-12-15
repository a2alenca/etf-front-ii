import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import process from 'node:process'
import { defineConfig } from 'vite'
import istanbul from 'vite-plugin-istanbul'

// https://vite.dev/config/
export default defineConfig({
  // Permite publicar en la raíz o bajo una subruta (por ejemplo, GitHub Pages).
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [
    react(),
    tailwindcss(),
    // Instrumenta el código solo cuando VITE_COVERAGE=true (cobertura E2E).
    istanbul({
      include: 'src/*',
      exclude: ['node_modules', 'src/mocks', 'src/pruebas', 'src/__tests__', 'src/graphql/__tests__'],
      extension: ['.js', '.jsx'],
      requireEnv: true,
    }),
  ],
})