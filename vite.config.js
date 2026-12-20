import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  resolve:{dedupe:['react','react-dom']},
  server: { host: '127.0.0.1', fs: { strict: true } },
  preview: { host: '127.0.0.1', port: 5189, strictPort: true },
  build: {
    target: 'es2022',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three/build/three.core')) return 'core'
          if (id.includes('node_modules/three/')) return 'webgl'
        }
      }
    }
  }
})
