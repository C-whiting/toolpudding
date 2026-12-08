import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { createServer } from 'vite'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { notFoundMetadata, canonicalRoutes, canonicalFor, toolMetadata } from '../src/app/metadata.js'
import { structuredDataFor, serializeStructuredData } from '../src/app/seo.js'

// Actual route documents make direct visits work on directory-based static hosts,
// and expose route-specific metadata to crawlers that do not execute JavaScript.
const template = await readFile('dist/index.html', 'utf8')
// Render the same components below their existing navigation and tool intro.
// The client still mounts normally, including device-local saved choices/names.
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
let App
const initialTools = new Map()
try {
  App = (await server.ssrLoadModule('/src/App.jsx')).default
  const { loadTool } = await server.ssrLoadModule('/src/app/tools.js')
  for (const tool of toolMetadata) initialTools.set(tool.path, await loadTool(tool.path))
} finally {
  await server.close()
}
const escape = value => value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
const manifest = JSON.parse(await readFile('dist/.vite/manifest.json', 'utf8'))
function preloadFor(pathname) {
  const tool = toolMetadata.find(tool => tool.path === pathname)
  if (!tool) return ''
  const entry = Object.values(manifest).find(entry => entry.isDynamicEntry && entry.src?.startsWith(`src/tools/${tool.id}/`))
  if (!entry) throw new Error(`Missing built tool entry: ${tool.id}`)
  const files = new Set()
  function visit(chunk) {
    if (files.has(chunk.file)) return
    files.add(chunk.file)
    for (const key of chunk.imports || []) visit(manifest[key])
  }
  visit(entry)
  const existing = new Set([...template.matchAll(/<link rel="modulepreload"[^>]*href="\/([^"]+)"/g)].map(match => match[1]))
  return [...files].filter(file => !existing.has(file)).map(file => `<link rel="modulepreload" crossorigin href="/${escape(file)}" />`).join('')
}
function documentFor(metadata) {
  const canonical = canonicalFor(metadata.path)
  const schema = metadata.path ? structuredDataFor(metadata.path) : null
  return template.replace(/<title>.*?<\/title>/, `<title>${escape(metadata.title)}</title>`)
    .replace('</head>', `${preloadFor(metadata.path)}${schema ? `<script id="route-structured-data" type="application/ld+json">${serializeStructuredData(schema)}</script>` : ''}</head>`)
    .replace(/<link rel="canonical" href="[^"]*"\s*\/?>/, canonical ? `<link rel="canonical" href="${escape(canonical)}" />` : '')
    .replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*("\s*\/?>)/g, (_, before, after) => before + escape(metadata.description) + after)
    .replace(/(<meta (?:name|property)="(?:og:title|twitter:title)" content=")[^"]*("\s*\/?>)/g, (_, before, after) => before + escape(metadata.title) + after)
    .replace(/(<meta property="og:url" content=")[^"]*("\s*\/?>)/, (_, before, after) => before + escape(canonical || '') + after)
    .replace('<div id="root"></div>', `<div id="root">${renderToStaticMarkup(createElement(App, { initialPath: metadata.path || '/404', initialTool: initialTools.get(metadata.path) }))}</div>`)
}
for (const metadata of canonicalRoutes) {
  const directory = `dist${metadata.path}`
  await mkdir(directory, { recursive: true })
  await writeFile(`${directory}index.html`, documentFor(metadata))
}
await writeFile('dist/404.html', documentFor(notFoundMetadata))

await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${canonicalRoutes.map(page => `  <url><loc>${canonicalFor(page.path)}</loc></url>`).join('\n')}
</urlset>
`)
