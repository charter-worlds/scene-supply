import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const requiredPages = [
  'index.html',
  'handbook/index.html',
  'handbook/getting-started/index.html',
  'handbook/reference/index.html',
  'catalog/index.html',
]

function resolves(distRoot, pageFile, rawRef, basePath) {
  const ref = rawRef.trim()
  if (!ref || /^(?:#|https?:|mailto:|tel:|data:|javascript:|blob:|\/\/)/i.test(ref)) return true
  const clean = ref.split('#')[0].split('?')[0]
  if (!clean) return true
  let candidate
  if (clean.startsWith('/')) {
    const trimmed = basePath && (clean === basePath || clean.startsWith(basePath + '/'))
      ? clean.slice(basePath.length)
      : clean
    candidate = resolve(distRoot, '.' + (trimmed || '/'))
  } else {
    candidate = resolve(dirname(pageFile), clean)
  }
  const root = resolve(distRoot)
  if (candidate !== root && !candidate.startsWith(root + '/') && !candidate.startsWith(root + '\\')) {
    return false
  }
  if (existsSync(candidate) && statSync(candidate).isFile()) return true
  const indexCandidate = join(candidate, 'index.html')
  return existsSync(indexCandidate) && statSync(indexCandidate).isFile()
}

export function verifySite(distDir, basePath = '/scene-supply') {
  const root = resolve(distDir)
  assert.ok(existsSync(root) && statSync(root).isDirectory(), `Missing built site directory: ${distDir}`)
  let linksChecked = 0
  for (const rel of requiredPages) {
    const file = join(root, rel)
    assert.ok(existsSync(file) && statSync(file).isFile(), `Missing required built page: ${rel}`)
  }
  for (const rel of requiredPages) {
    const file = join(root, rel)
    const html = readFileSync(file, 'utf8')
    assert.match(html, /<html\b/i, `Invalid HTML opening in ${rel}`)
    assert.match(html, /<\/html>/i, `Invalid HTML closing in ${rel}`)
    if (rel === 'catalog/index.html') {
      assert.match(html, /http-equiv=["']Content-Security-Policy["']/i, 'Catalog page missing Content-Security-Policy meta tag')
      assert.match(html, /default-src\s+'none'/i, 'Catalog CSP must lock down default-src')
      assert.ok(!html.includes('<!--assets-->'), 'Catalog page still contains unreplaced assets placeholder')
    }
    const attrPattern = /\b(?:href|src)=["']([^"']+)["']/gi
    for (const match of html.matchAll(attrPattern)) {
      const target = match[1]
      linksChecked++
      assert.ok(resolves(root, file, target, basePath), `Broken internal link in ${rel}: ${target}`)
    }
  }
  return { pages: requiredPages.length, linksChecked }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const repoRoot = dirname(dirname(fileURLToPath(import.meta.url)))
  const distDir = process.argv[2] ? resolve(process.argv[2]) : join(repoRoot, 'site', 'dist')
  const result = verifySite(distDir)
  console.log(`Site verified: ${result.pages} required pages, ${result.linksChecked} links checked`)
}
