import assert from 'node:assert/strict'
import {readdirSync, readFileSync, lstatSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'

const base = fileURLToPath(new URL('../',import.meta.url))
const dist = resolve(base,'dist')
const read = name => readFileSync(resolve(dist,name))
const hosting = JSON.parse(readFileSync(resolve(base,'firebase.json'),'utf8')).hosting
assert.equal(hosting.site,'lean-cota-fly')
assert.equal(hosting.public,'dist')
assert(hosting.ignore.includes('Fly-BA.html'), 'Keep the inline offline edition out of the hosted release')
assert(lstatSync(dist).isDirectory())
const files = new Set()
function walk(relative = '') {
  for (const item of readdirSync(resolve(dist,relative),{withFileTypes:true})) {
    const name = relative + item.name
    assert(!item.isSymbolicLink(), 'Unexpected link ' + name)
    if (item.isDirectory()) {
      assert(['assets','metro','metro/overview'].includes(name), 'Unexpected directory ' + name)
      walk(name + '/')
    } else {
      assert(item.isFile() && lstatSync(resolve(dist,name)).size > 0, 'Invalid file ' + name)
      if (name !== 'Fly-BA.html') files.add(name)
    }
  }
}
walk()
const required = ['index.html','preflight.js','wing.svg','attribution.txt','third-party.txt','Apache-2.0.txt','CDLA-Permissive-2.0.txt','ODbL-1.0.txt']
for (const name of required) assert(files.has(name), 'Missing ' + name)
const html = read('index.html').toString()
assert(/<title>Fly BA/.test(html) && html.includes('</html>'))
assert(/<script type="module"[^>]* src="\/assets\/[^"]+\.js"/.test(html))
for (const [,url] of html.matchAll(/<(?:script|link|img)\b[^>]*\b(?:src|href)="([^"]+)"/g)) {
  assert(url.startsWith('/') && files.has(url.slice(1)), 'Invalid asset ' + url)
}
const layers = 'index sky doors heritage surface-cck surface-legislatura surface-casa surface-congreso surface-colon motor fringe colectivos busways plazas walls rooftops patios horizon terrain corners'.split(' ')
const atlas = JSON.parse(gunzipSync(read('metro/index.bin')))
assert(atlas.tiles.length >= 1413, 'City index is incomplete')
const archives = new Set(['obelisco',...layers,...atlas.tiles.map(([i,j]) => i + '_' + j)].map(name => 'metro/'+name+'.bin'))
for (const name of archives) {
  assert(/^metro\/(?:[a-z-]+|-?\d+_-?\d+)\.bin$/.test(name) && files.has(name),'Missing or invalid archive ' + name)
  JSON.parse(gunzipSync(read(name)))
}
let aerial = 0
for (const name of files) {
  if (archives.has(name) || required.includes(name)) continue
  if (/^metro\/overview\/[a-zA-Z0-9_-]+\.webp$/.test(name)) {
    assert.equal(read(name).toString('ascii',8,12),'WEBP',name)
    aerial++
    continue
  }
  assert(/^assets\/[\w-]+-[\w-]{8,}\.(js|css|woff2?)$/.test(name),'Unexpected public file ' + name)
}
assert(aerial >= 74, 'Missing aerial layers')
console.log('Hosting checks passed for '+files.size+' files including '+archives.size+' archives and '+aerial+' aerial layers.')

