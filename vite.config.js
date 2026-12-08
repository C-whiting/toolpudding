import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { distributedModulesPlugin } from './scripts/license-plugin.mjs'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), distributedModulesPlugin()],
  build: {
    manifest: true,
    license: { fileName: '.vite/dependency-licenses.json' },
    rolldownOptions: { output: { postBanner: '/*! Third-party software notices: /THIRD-PARTY-NOTICES.txt */' } },
  },
})
