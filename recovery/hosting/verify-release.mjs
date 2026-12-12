import { readFileSync, readdirSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { gunzipSync } from 'node:zlib'
import { resolve, relative, isAbsolute, sep } from 'node:path'

const root = fileURLToPath(new URL('./dist/', import.meta.url))
function check(condition, message) {
  if (!condition) throw new Error(message)
}
function verify() {
  const index = resolve(root, 'index.html')
  check(statSync(index, { throwIfNoEntry: false })?.isFile(), 'Missing dist/index.html. Restore the complete Fly BA build before publishing.')
  const html = readFileSync(index, 'utf8')
  check(/<title[^>]*>[^<]*Fly BA/i.test(html) && /<\/html>/i.test(html), 'Missing or incomplete Fly BA page.')
  let scripts = 0
  for (const [, tag, src] of html.matchAll(/<(script|link)\b[^>]*?\b(?:src|href)\s*=\s*["']([^"']+)["']/gi)) {
    const url = new URL(src, 'https://lean-cota-fly-ba.web.app/')
    if (url.origin !== 'https://lean-cota-fly-ba.web.app') continue
    const path = resolve(root, '.' + decodeURIComponent(url.pathname))
    const rel = relative(root, path)
    check(!isAbsolute(rel) && !rel.startsWith('..' + sep) && rel !== '..', 'Unexpected asset path.')
    const file = statSync(path, { throwIfNoEntry: false })
    check(file?.isFile() && file.size > 0, 'Missing or empty asset ' + rel)
    if (tag.toLowerCase() === 'script') scripts++
  }
  check(scripts > 0, 'Missing game script.')
  const metro = resolve(root, 'metro')
  const files = readdirSync(metro).filter(name => name.endsWith('.bin'))
  // The last successful city build had 1,433 gzip archives and 1,413 sectors.
  check(files.includes('index.bin') && files.length >= 1433, 'Incomplete city archive set (' + files.length + ' files).')
  for (const file of files) {
    try {
      const data = JSON.parse(gunzipSync(readFileSync(resolve(metro, file))))
      if (file === 'index.bin') check(data.tiles?.length >= 1413, 'Incomplete sector index.')
    } catch (error) {
      throw new Error('Invalid metro/' + file + ' (' + error.message.slice(0, 150) + ')')
    }
  }
  console.log('Fly BA release verified. Read ' + files.length + ' city archives and checked the entry page assets.')
}
try { verify() } catch (error) {
  console.error('Fly BA release check failed. ' + error.message)
  process.exitCode = 2
}
