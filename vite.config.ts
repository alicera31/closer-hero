import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const entrypoints: Record<string, string | undefined> = {
  hero: './src/PublishedHero.tsx',
  production: './src/pages/Home.tsx',
  publish: './src/pages/Home.tsx',
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const entrypoint = entrypoints[mode]

  return {
    base: '/closer-hero/',
    resolve: {
      alias: entrypoint
        ? { './App.tsx': fileURLToPath(new URL(entrypoint, import.meta.url)) }
        : undefined,
    },
    plugins: [react(), tailwindcss()],
  }
})
