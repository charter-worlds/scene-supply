import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {main} from '../supply.mjs'

test('the documented offline commands find, inspect, validate and pack the right objects',async t=>{
  const out=fs.mkdtempSync(path.join(os.tmpdir(),'ward-cli-'))
  t.after(()=>fs.rmSync(out,{recursive:true,force:true}))
  const log=t.mock.method(console,'log',()=>{})
  function last(){return log.mock.calls.at(-1).arguments.join(' ')}
  await main(['--help'])
  assert.match(last(),/bake/)
  await main(['find','tie up a barge'])
  assert.match(last(),/moor-boat/)
  await main(['find','no-such-object-xzqj'])
  assert.match(last(),/No assembly/)
  await main(['show','arch-doorway@1'])
  assert.equal(JSON.parse(last()).category,'doorway')
  await main(['list','slate-floor'])
  assert.match(last(),/slate-floor@1/)
  await main(['check'])
  assert.match(last(),/verified/)
  const folder=path.join(out,'workbench')
  await main(['pack','--task','night-repairs',folder])
  assert.equal(last(),'5 packed')
  await main(['verify',folder])
  assert.equal(last(),'5 verified')
  await main(['pack','examples/bench.json',path.join(out,'small')])
  assert.equal(last(),'4 packed')
  await assert.rejects(main(['pack','--task','missing',out]),/Unknown task/)
  await assert.rejects(main(['bake',folder,out]),/fresh destination/)
  await assert.rejects(main(['unknown']),/Scene Supply/)
})

test('a fresh source copy can populate an empty library and ingest a maker batch',async t=>{
  const out=fs.mkdtempSync(path.join(os.tmpdir(),'supply-fresh-'))
  t.after(()=>fs.rmSync(out,{recursive:true,force:true}))
  const {pathToFileURL}=await import('node:url')
  for(const f of ['lib','kit','web','supply.mjs'])fs.cpSync(f,path.join(out,f),{recursive:true})
  const cli=await import(pathToFileURL(path.join(out,'supply.mjs')))
  const log=t.mock.method(console,'log',()=>{})
  await cli.main(['river'])
  const sample=path.join(out,'library/slate-floor/r1')
  const r=JSON.parse(fs.readFileSync(path.join(sample,'record.json')))
  const batch={assets:[{...r,id:'fresh-paving',title:'<Demo> & stone',purposes:['guide workers'],file:'sample.glb'}]}
  const file=path.join(out,'batch.json')
  fs.writeFileSync(file,JSON.stringify(batch))
  fs.copyFileSync(path.join(sample,'asset.glb'),path.join(out,'sample.glb'))
  await cli.main(['import',file])
  assert.ok(!fs.readFileSync(path.join(out,'index.html'),'utf8').includes('<Demo>'))
  await cli.main(['list','guide','people'])
  assert.equal(log.mock.calls.at(-1).arguments[0].trim(),'fresh-paving@1')
})
