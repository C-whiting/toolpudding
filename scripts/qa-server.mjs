import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { resolve, extname, sep } from 'node:path'
import { gzipSync } from 'node:zlib'

// Local approximation only: test shipped redirects/files, not Netlify's CDN engine.
export async function startQaServer(directory = 'dist') {
  const root = resolve(directory)
  const redirects = (await readFile(`${root}/_redirects`, 'utf8')).split('\n')
    .filter(line => line.trim() && !line.startsWith('#')).map(line => line.trim().split(/\s+/))
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.xml': 'application/xml', '.txt': 'text/plain' }
  const server = createServer(async (request, response) => {
    try {
      const url = new URL(request.url, 'http://localhost')
      const path = decodeURIComponent(url.pathname)
      const redirect = redirects.find(([from, , status]) => from === path && status === '301!')
      if (redirect) { response.writeHead(301, { Location: redirect[1] + url.search }); response.end(); return }
      let target = resolve(root, `.${path}${path.endsWith('/') ? 'index.html' : ''}`)
      if (!target.startsWith(root + sep)) throw new Error('Outside root')
      if (!extname(path) && !path.endsWith('/')) {
        await readFile(`${target}/index.html`)
        response.writeHead(301, { Location: `${path}/${url.search}` }); response.end(); return
      }
      let body
      let status = 200
      try { body = await readFile(target) }
      catch { status = 404; target = `${root}/404.html`; body = await readFile(target) }
      const zipped = /gzip/.test(request.headers['accept-encoding'] || '')
      if (zipped) body = gzipSync(body)
      response.writeHead(status, {
        'Content-Type': types[extname(target)] || 'application/octet-stream',
        'Cache-Control': 'no-store',
        'Content-Length': body.length,
        ...(zipped ? { 'Content-Encoding': 'gzip' } : {}),
      })
      response.end(body)
    } catch { response.writeHead(404, { 'Content-Type': 'text/html' }); response.end(await readFile(`${root}/404.html`)) }
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  return { origin: `http://127.0.0.1:${server.address().port}`, close: () => new Promise(resolve => server.close(resolve)) }
}
