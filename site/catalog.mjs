import { readFileSync, writeFileSync, mkdirSync, realpathSync, existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'

const site = dirname(fileURLToPath(import.meta.url))

// Publishing a website must never collect an artist's additional library.
// The reviewed snapshot pins the shelf HTML, scripts, images and model bytes.
export function stageCatalog(root, to, reviewed) {
  assert.ok(!existsSync(to), 'Use a new catalog destination')
  const inputs = Object.entries(reviewed).map(([path, sha]) => {
    assert.match(path, /^(?:index\.html|web\/(?:shelf\.js|style\.css|intent\.js)|previews\/[a-z0-9-]+\.png|library\/[a-z0-9-]+\/r[1-9][0-9]*\/asset\.glb)$/)
    const file = join(root, path)
    assert.equal(realpathSync(file),join(realpathSync(root), path),'Linked shelf content')
    const data = readFileSync(file)
    assert.equal(createHash('sha256').update(data).digest('hex'),sha,'Unreviewed content in '+path)
    return [path,data]
  })
  for(const [path,data] of inputs) {
    const dest = join(to,path)
    mkdirSync(dirname(dest),{recursive:true})
    writeFileSync(dest,data,{flag:'wx'})
  }
  return inputs.length
}

if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const reviewed=JSON.parse(readFileSync(join(site,'catalog-files.json')))
  console.log('Catalog files',stageCatalog(dirname(site),join(site,'dist/catalog'),reviewed))
}
