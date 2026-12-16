// 로컬 확인용 서버. 릴리스노트 JSON 은 파일을 더블클릭해서 열면 읽히지 않아 서버가 필요하다.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, resolve, sep } from 'node:path'

const PORT = Number(process.env.PORT ?? 3100)
const ROOT = resolve('.')
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json' }

createServer(async (request, response) => {
  try {
    const { pathname } = new URL(request.url, 'http://localhost')
    const file = resolve(join(ROOT, decodeURIComponent(pathname.endsWith('/') ? `${pathname}index.html` : pathname)))
    const type = TYPES[extname(file)]
    if (!file.startsWith(ROOT + sep) || !type) throw new Error('not found')
    const body = await readFile(file)
    response.writeHead(200, { 'content-type': `${type}; charset=utf-8`, 'cache-control': 'no-store' }).end(body)
  } catch {
    response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('404')
  }
}).listen(PORT, '127.0.0.1', () => console.log(`http://localhost:${PORT} (종료: Ctrl+C)`))
