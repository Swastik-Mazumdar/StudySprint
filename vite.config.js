import fs from 'node:fs'
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

function fileProtocolCompatible() {
  return {
    name: 'file-protocol-compatible',
    closeBundle() {
      const indexPath = path.resolve(process.cwd(), 'dist/index.html')
      if (!fs.existsSync(indexPath)) return
      let html = fs.readFileSync(indexPath, 'utf8')
      // Replace module/crossorigin script attributes so file:// loads with zero server
      html = html.replace(/<script\s+type="module"\s+crossorigin>/g, '<script>')
      html = html.replace(/<script\s+type="module">/g, '<script>')
      html = html.replace(/\s+crossorigin(?=[\s>])/g, '')
      // Move the inline app script to end of <body> so #root exists when it runs.
      // Use function replacers so regex tokens like $& or $' inside minified React code are NOT expanded!
      const headMatch = html.match(/<script>([\s\S]*?)<\/script>/)
      if (headMatch && html.indexOf(headMatch[0]) < html.indexOf('<div id="root">')) {
        const scriptTag = headMatch[0]
        html = html.replace(scriptTag, () => '')
        html = html.replace('</body>', () => `${scriptTag}\n</body>`)
      }
      fs.writeFileSync(indexPath, html, 'utf8')
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), viteSingleFile(), fileProtocolCompatible()],
  build: {
    modulePreload: false,
    rollupOptions: {
      output: {
        format: 'iife',
      },
    },
  },
})
