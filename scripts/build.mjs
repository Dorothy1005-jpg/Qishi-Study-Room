import { mkdir, readFile, writeFile } from 'node:fs/promises'

const read = path => readFile(new URL('../' + path, import.meta.url))
const [server, page, cover] = await Promise.all([
  read('src/worker.js'), read('src/index.html'), read('assets/cover.jpg')
])
const out = new URL('../dist/', import.meta.url)
await mkdir(out, {recursive: true})
await writeFile(new URL('index.js', out),
  server + '\nconst page=' + JSON.stringify(page.toString()) +
  '\nconst cover="' + cover.toString('base64') + '"')
