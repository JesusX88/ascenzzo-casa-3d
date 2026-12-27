import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
const html = await readFile('dist/index.html')
createServer((req, res) => {
  if (!['/', '/index.html'].includes(req.url.split('?')[0])) {
    res.writeHead(404)
    res.end()
    return
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.end(html)
}).listen(4173, '127.0.0.1', () => console.log('http://127.0.0.1:4173'))
