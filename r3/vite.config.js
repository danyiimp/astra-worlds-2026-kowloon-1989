import {defineConfig} from 'vite'
import {fileURLToPath} from 'node:url'
const here=fileURLToPath(new URL('.',import.meta.url))
const parent=fileURLToPath(new URL('..',import.meta.url))
export default defineConfig({
  root:here,base:'./',publicDir:'sound',
  server:{host:'127.0.0.1',port:5194,strictPort:true,fs:{strict:true,allow:[parent]}},
  resolve:{dedupe:['react','react-dom','three']},
  build:{outDir:parent+'public/r3',emptyOutDir:true,target:'es2022',
    rollupOptions:{output:{manualChunks(id){
      if(id.includes('node_modules/react')||id.includes('node_modules/scheduler'))return 'controls'
      if(id.includes('node_modules/three/build/three.core'))return 'core'
      if(id.includes('node_modules/three'))return 'webgl'
    }}}}
})
