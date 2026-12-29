import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import pkg from './package.json'

export default defineConfig({
  base: './',
  plugins: [
    vue(),
    {
      name: 'development-csp',
      apply: 'serve',
      transformIndexHtml(html) {
        return html.replace(/<meta\s+http-equiv="Content-Security-Policy"[^>]*>/i, '')
      },
    },
  ],
  build: { target: 'es2022' },
  define: { __BUILD_VERSION__: JSON.stringify(process.env.BUILD_VERSION || pkg.version) },
})
