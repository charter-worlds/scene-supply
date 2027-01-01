import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,mkdtempSync,rmSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {stageCatalog} from '../site/catalog.mjs'

test('website exports reviewed files only and fails before writing changed inputs',t=>{
  const dir=mkdtempSync(join(tmpdir(),'catalog-test-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const target=join(dir,'catalog')
  const set=JSON.parse(readFileSync('site/catalog-files.json'))
  const files=Object.keys(set)
  assert.equal(files.filter(f=>f.endsWith('.glb')).length,31)
  assert.equal(files.filter(f=>f.endsWith('.png')).length,61)
  assert.throws(()=>stageCatalog('.',target,{'../index.html':'anything'}))
  assert.throws(()=>stageCatalog('.',target,{...set,'web/shelf.js':'changed'}),/Unreviewed/)
  assert.equal(existsSync(target),false)
  assert.equal(stageCatalog('.',target,set),files.length)
  assert.throws(()=>stageCatalog('.',target,set),/new catalog/)
  assert.equal(existsSync(join(target,'web/shelf.html')),false)
  assert.ok(existsSync(join(target,'library/arch-doorway/r2/asset.glb')))
})
