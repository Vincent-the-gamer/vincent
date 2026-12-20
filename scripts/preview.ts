import type { IncomingMessage, ServerResponse } from 'node:http'
import { createReadStream, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize, resolve } from 'node:path'

const root = resolve('.output/public')
const port = Number(process.env.PORT ?? 3000)
const host = process.env.HOST ?? 'localhost'

const contentTypes: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.xml': 'application/xml; charset=utf-8',
  '.atom': 'application/atom+xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
}

function tryFile(path: string): string | undefined {
  try {
    const stat = statSync(path)
    if (stat.isFile()) return path
    if (stat.isDirectory()) {
      const index = join(path, 'index.html')
      if (statSync(index).isFile()) return index
    }
  } catch {
    // missing
  }
  return undefined
}

function sendFile(res: ServerResponse, file: string) {
  res.writeHead(200, { 'Content-Type': contentTypes[extname(file)] ?? 'application/octet-stream' })
  createReadStream(file).pipe(res)
}

const server = createServer((req: IncomingMessage, res: ServerResponse) => {
  const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`)
  const pathname = decodeURIComponent(url.pathname)
  const candidate = resolve(root, `.${normalize(pathname)}`)
  if (!candidate.startsWith(root)) {
    res.writeHead(403).end()
    return
  }

  const file = tryFile(candidate) ?? (extname(pathname) ? tryFile(join(root, pathname)) : undefined)
  if (file) {
    sendFile(res, file)
    return
  }

  // Mirror the Netlify redirect: SPA fallback for dynamic routes and old *.html links.
  const fallback = tryFile(join(root, '200.html'))
  if (fallback) {
    sendFile(res, fallback)
    return
  }

  res.writeHead(404).end('Not Found')
})

server.listen(port, host, () => {
  console.log(`Previewing ${root} at http://${host}:${port}`)
})
