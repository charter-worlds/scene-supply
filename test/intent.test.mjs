import test from 'node:test'
import assert from 'node:assert/strict'
import {assemblies,catalog,key,pack,read,verifyPack} from '../lib/library.mjs'
import {findTasks,tasks,riverPin} from '../kit/intent.mjs'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

test('all authored names and IDs find their own assembly',()=>{
  assert.equal(tasks.length,30)
  for(const task of tasks){
    for(const q of [task.id,task.title])assert.equal(findTasks(q)[0]?.id,task.id,q)
  }
  const rows=catalog('library')
  assert.equal(Object.keys(assemblies(rows,tasks)).length,30)
  for(const r of rows.filter(r=>r.revision===1 && r.tags.includes('river-ward'))){
    const pins=tasks.flatMap(t=>t.selection)
    assert.ok(pins.includes(riverPin(r.id)),r.id)
    assert.ok(rows.some(item=>key(item)===riverPin(r.id)))
    assert.equal(pins.includes(key(r)),riverPin(r.id)===key(r))
  }
})
test('different phrases locate the same job, and an unmet constraint gives no answer',()=>{
  const cases={
    'keep people from falling into a shaft':'guard-edge',
    'protect the edge of a pier':'guard-edge',
    'repair small parts after dark':'night-repairs',
    'tie up a barge':'moor-boat',
    'a landing for my boat':'moor-boat',
    'bridge over water':'cross-gap',
    'get past a wall without a door':'open-passage',
    'an arch with at least 130cm clearance':'open-passage',
    'arch with 1,36 m clear width':'open-passage',
    'arch 1360 mm':'open-passage',
    'climb 1 m':'change-level',
    'a safe way to get up a level':'change-level',
    'a guard for a 4 m edge':'guard-long-edge',
    'a guard for an edge at most 7 feet wide':'guard-edge',
    'light a doorway':'mark-entry',
    'stack two crates':'stack-cargo',
    'fog signal':'signal-harbor',
    'ring a bell':'sound-alarm'
  }
  for(const [q,id] of Object.entries(cases))assert.equal(findTasks(q)[0]?.id,id,q)
  for(const q of ['an arch with 1.5 m clear width','arch at least 7 feet high','climb 2 m',
    'no timber','',null,'unknownz'])assert.deepEqual(findTasks(q),[],q)
  assert.ok(!findTasks('floor without wood').some(t=>t.selection.includes(riverPin('oak-floor'))))
})
test('recipe instances carry pinned revisions, and repeated posts need only one copy',t=>{
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'supply-assembly-'))
  t.after(()=>fs.rmSync(tmp,{recursive:true,force:true}))
  const dest=path.join(tmp,'portable')
  const selected=tasks.find(t=>t.id==='guard-corner')
  assert.equal(pack('library',selected.selection,dest,'godot/supply.gd',tasks),2)
  const built=read(path.join(dest,'assemblies.json'))
  assert.equal(built['guard-corner'].length,5)
  assert.equal(built['guard-corner'].filter(x=>x.id==='rail-post').length,3)
  assert.equal(built['guard-corner'][3].yaw,-90)
  assert.ok(built['guard-corner'].every(x=>x.revision===1))
  assert.ok(!built['night-repairs'])
  assert.equal(verifyPack(dest),2)
  fs.appendFileSync(path.join(dest,'assemblies.json'),' ')
  assert.throws(()=>verifyPack(dest),/Changed assemblies/)
  assert.throws(()=>assemblies(catalog('library'),[{...selected,placements:[]}]),/Bad placement/)
})
