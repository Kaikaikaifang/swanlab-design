import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Static hosting only: a Raft artifact (`vite build --base ./`) or GitHub Pages under
// `/swanlab-design/`. Routing is hash-based so neither needs a 404 fallback.
const VENDOR = new Set([
  'react', 'react-dom', 'scheduler', 'react-router', 'react-router-dom', 'lucide-react', '@babel/runtime',
  'tailwind-merge', 'tailwind-variants', 'class-variance-authority', 'cnfast', 'foxact', 'react-resizable-panels',
])
const MARKDOWN = new Set([
  'react-markdown', 'remark-gfm', 'remark-parse', 'remark-rehype', 'remark-smart-punctuation', 'remark-mdx', 'unified', 'unist-util-*',
  'mdast-util-from-markdown', 'mdast-util-to-hast', 'mdast-util-to-string', 'mdast-util-*', 'micromark', 'micromark-*', 'hast-util-*',
  'vfile', 'vfile-message', 'property-information', 'parse5', 'html-void-elements', 'web-namespaces', 'truncate-utf8-bytes',
  'character-entities', 'character-entities-legacy', 'decode-named-character-reference', 'devlop', 'estree-walker', 'bail',
  'is-plain-obj', 'trough', 'long', 'comlink', 'zod', '@types/unist', '@types/hast', '@types/mdast', '@types/estree',
])

export default defineConfig({
  base: '/swanlab-design/',
  plugins: [react(), tailwindcss()],
  resolve: {
    // @swanlab/ui is a workspace package built against React 18; the site runs React 19
    // (raft-ui's peer), so one React must win for hooks to work across both.
    dedupe: ['react', 'react-dom'],
  },
  build: {
    rollupOptions: {
      output: {
        // Three cached groups by package name; everything else (Recharts and its
        // dependencies) stays with the lazy chunk that imports it, so the first paint
        // never downloads a chart library.
        manualChunks(id) {
          // pnpm nests packages under node_modules/.pnpm/<name>@<version>/node_modules/<name>; take the last one.
          const start = id.lastIndexOf('node_modules/')
          if (start === -1) return undefined
          const parts = id.slice(start + 'node_modules/'.length).split('/')
          const name = parts[0].startsWith('@') ? parts.slice(0, 2).join('/') : parts[0]
          if (!name) return undefined
          if (name === '@botiverse/raft-ui') return 'raft-ui'
          if (MARKDOWN.has(name)) return 'markdown'
          if (VENDOR.has(name) || name.startsWith('@base-ui/') || name.startsWith('@dnd-kit/') || name.startsWith('@tanstack/') || name.startsWith('@remix-run/')) return 'vendor'
          return undefined
        },
      },
    },
  },
})
