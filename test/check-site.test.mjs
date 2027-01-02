import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { requiredPages, verifySite } from '../scripts/check-site.mjs'

function makeValidSite(t) {
  const dir = mkdtempSync(join(tmpdir(), 'site-check-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const write = (rel, body) => {
    const target = join(dir, rel)
    mkdirSync(join(target, '..'), { recursive: true })
    writeFileSync(target, body)
  }
  write('favicon.svg', '<svg></svg>')
  write('catalog/web/style.css', 'body{}')
  write('catalog/web/shelf.js', '')
  write('index.html', `<!doctype html><html><head><link rel="icon" href="/scene-supply/favicon.svg"></head><body>
    <a href="/scene-supply/handbook/">Handbook</a>
    <a href="/scene-supply/catalog/">Catalog</a>
    <a href="https://example.com">External</a>
    <a href="mailto:test@example.com">Mail</a>
    <a href="#top">Top</a>
  </body></html>`)
  write('handbook/index.html', '<!doctype html><html><body><a href="/scene-supply/handbook/getting-started/">Start</a></body></html>')
  write('handbook/getting-started/index.html', '<!doctype html><html><body><a href="../reference/">Ref</a></body></html>')
  write('handbook/reference/index.html', '<!doctype html><html><body><a href="/scene-supply/">Home</a></body></html>')
  write('catalog/index.html', `<!doctype html><html><head>
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; img-src 'self' file:; script-src 'self'; base-uri 'none'">
    <link rel="stylesheet" href="web/style.css">
  </head><body><script id="data" type="application/json">[]</script><script src="web/shelf.js"></script></body></html>`)
  return dir
}

test('verifySite passes a valid built site with offline catalog CSP and resolved internal links', t => {
  const dir = makeValidSite(t)
  const result = verifySite(dir)
  assert.equal(result.pages, requiredPages.length)
  assert.ok(result.linksChecked >= 9)
})

test('verifySite fails on missing directories, missing pages, weak catalog CSP, placeholders, or broken links', t => {
  assert.throws(() => verifySite(join(tmpdir(), 'nonexistent-site-dir-xyz')), /Missing built site/)

  const missingPage = makeValidSite(t)
  rmSync(join(missingPage, 'handbook/reference/index.html'))
  assert.throws(() => verifySite(missingPage), /Missing required built page/)

  const badHtml = makeValidSite(t)
  writeFileSync(join(badHtml, 'index.html'), '<html><body>unclosed')
  assert.throws(() => verifySite(badHtml), /Invalid HTML closing/)

  const noCsp = makeValidSite(t)
  writeFileSync(join(noCsp, 'catalog/index.html'), '<!doctype html><html><head></head><body>[]</body></html>')
  assert.throws(() => verifySite(noCsp), /Content-Security-Policy/)

  const weakCsp = makeValidSite(t)
  writeFileSync(join(weakCsp, 'catalog/index.html'),
    '<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="default-src *"></head><body>[]</body></html>')
  assert.throws(() => verifySite(weakCsp), /default-src/)

  const placeholder = makeValidSite(t)
  writeFileSync(join(placeholder, 'catalog/index.html'),
    `<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="default-src 'none'"></head><body><!--assets--></body></html>`)
  assert.throws(() => verifySite(placeholder), /placeholder/)

  const brokenLink = makeValidSite(t)
  writeFileSync(join(brokenLink, 'handbook/index.html'),
    '<!doctype html><html><body><a href="/scene-supply/handbook/missing/">Broken</a></body></html>')
  assert.throws(() => verifySite(brokenLink), /Broken internal link/)

  const escapeLink = makeValidSite(t)
  writeFileSync(join(escapeLink, 'handbook/index.html'),
    '<!doctype html><html><body><a href="../../../etc/passwd">Escape</a></body></html>')
  assert.throws(() => verifySite(escapeLink), /Broken internal link/)
})
