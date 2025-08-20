import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa';

// https://vite.dev/config/
export default defineConfig({
  
  plugins: [
    VitePWA({    
    strategies: 'injectManifest',
    srcDir: 'src', // Specify the source directory
    filename: 'sw.js', // Name of your custom service worker file    
    devOptions: {
      enabled: true, // to enable debugging at development:
      type: 'module',
    },
    injectManifest: {
      rollupFormat: 'iife',
      globPatterns: ['**/*.{js,css,html,png,svg,jpg,woff2,json,ico}'], // Cache built files
    }
  })
  ,
  react()]
})
