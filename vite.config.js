import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// jsPDF's optional HTML and SVG helpers aren't used, so they are left out of the bundle.
const empty = fileURLToPath(new URL('./src/empty.js', import.meta.url))

// Builds to one self-contained dist/index.html
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  resolve: { alias: { html2canvas: empty, dompurify: empty, canvg: empty } },
})
