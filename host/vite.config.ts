import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import vue from '@vitejs/plugin-vue'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), vue()],
  resolve: {
    alias: {
      '@mfe/react': path.resolve(__dirname, '../microfrontends/react/src/main.tsx'),
      '@mfe/vue': path.resolve(__dirname, '../microfrontends/vue/src/main.ts'),
      '@mfe/lit': path.resolve(__dirname, '../microfrontends/lit/src/main.ts'),
      '@mfe/angular': path.resolve(__dirname, '../microfrontends/angular/src/main.ts'),
      '@mfe/vanilla': path.resolve(__dirname, '../microfrontends/vanilla/src/main.ts'),
    },
  },
})
