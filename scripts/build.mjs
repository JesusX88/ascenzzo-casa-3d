import { build } from 'esbuild'
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
const read = (p) => readFile(p, 'utf8')
const lock = JSON.parse(await read('package-lock.json')).packages
const { outputFiles } = await build({
  entryPoints: ['src/main.tsx'],
  bundle: true,
  write: false,
  outdir: 'dist',
  target: 'es2022',
  jsx: 'automatic',
  minify: true,
  loader: { '.woff2': 'dataurl' },
  legalComments: 'inline',
  define: { 'process.env.NODE_ENV': '"production"' },
})
let html = await read('src/index.html')
for (const f of outputFiles) {
  const css = f.path.endsWith('.css')
  console.log(css ? 'CSS' : 'JS', f.contents.length, 'bytes, gzip', gzipSync(f.contents).length)
  html = html.replace(css ? '/*STYLES*/' : '/*SCRIPT*/', () => f.text.replace(/<\/script/gi, '<\\/script'))
}
let notices = ''
for (const name of Object.keys(lock)) {
  if (!name || !name.startsWith('node_modules/') || lock[name].dev) continue
  const file = (await readdir(name)).find((x) => /^licen[sc]e(\..*)?$/i.test(x))
  if (file) notices += '\n' + name.slice(13) + '\n' + (await read(name + '/' + file)) + '\n'
}
html = html.replace(
  '<!--NOTICES-->',
  () =>
    '<template id="licencias">' + notices.replaceAll('&', '&amp;').replaceAll('<', '&lt;') + '</template>',
)
await mkdir('dist', { recursive: true })
await writeFile('dist/index.html', html)
console.log('HTML', Buffer.byteLength(html), 'bytes, gzip', gzipSync(html).length)
