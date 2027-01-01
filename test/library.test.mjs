import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {catalog,folder,key,newest,read,json,manifest,register,pack,verifyPack} from '../lib/library.mjs'
import {digest,inspect} from '../lib/model.mjs'
import {riverKit} from '../kit/river.mjs'

const pieces=riverKit()
const source={author:'studio',origin:'test',tool:'generator 1',terms:'internal',scope:'private'}
const one={...pieces[0],revision:1,source}
const two={...pieces[1],revision:1,source}
function dir(t){
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'scene-supply-'))
  t.after(()=>fs.rmSync(tmp,{recursive:true,force:true}))
  return tmp
}
function mutate(patch){
  const b=one.glb, p=b.readUInt32LE(12)+20
  const doc=JSON.parse(b.toString('utf8',20,p))
  const bin=Buffer.from(b.subarray(p))
  patch(doc,bin)
  const data=Buffer.from(JSON.stringify(doc))
  const size=(data.length+3)&~3
  const result=Buffer.concat([b.subarray(0,20),data,Buffer.alloc(size-data.length,32),bin])
  result.writeUInt32LE(result.length,8)
  result.writeUInt32LE(size,12)
  return result
}
test('all River Ward sources regenerate the immutable first issue',()=>{
  assert.equal(pieces.length,24)
  const rows=catalog('library',{verify:true})
  for(const item of pieces){
    const row=rows.find(r=>r.id===item.id && r.revision===1)
    assert.equal(row.sha256,digest(item.glb))
    assert.deepEqual(row.anchors,JSON.parse(json(item.anchors)))
    assert.deepEqual(row.colliders,JSON.parse(json(item.colliders)))
    assert.ok(row.bounds.triangles>50 && row.anchors.length && row.colliders.length)
  }
})
test('measures referenced points, traverses nested transforms and ignores incorrect declared bounds',()=>{
  const first=inspect(one.glb)
  const moved=inspect(mutate(d=>{
    d.accessors[0].min=[-40,-50,-60]
    d.nodes[0].translation=[1,0,0]
    d.nodes.push({children:[0],matrix:[0,0,-1,0,0,1,0,0,1,0,0,0,4,2,3,1]})
    d.scenes[0].nodes=[1]
  }))
  assert.deepEqual(moved.size,[first.size[2],first.size[1],first.size[0]])
  assert.equal(moved.min[0],4+first.min[2])
  assert.equal(moved.max[2],2-first.min[0])
  assert.equal(moved.triangles,first.triangles)
})
test('fails before admission on truncated, dependent, malformed or unsupported meshes',()=>{
  assert.throws(()=>inspect(one.glb.subarray(0,40)))
  const bad=[
    d=>d.buffers[0].uri='elsewhere.bin', d=>d.images=[{uri:'diffuse.png'}],
    d=>d.scenes.push({nodes:[]}), d=>d.skins=[{}], d=>d.extensionsRequired=['decoder'],
    d=>d.meshes[0].primitives[0].mode=1, d=>d.nodes[0].children=[0],
    d=>d.nodes[0].mesh=999, d=>d.nodes[0].rotation=[0,0,0,3],
    d=>d.bufferViews[0].byteLength=1, d=>d.accessors[0].count=1e9,
    (_,bin)=>bin.writeFloatLE(NaN,8),
    (d,bin)=>bin.writeUInt32LE(0xffffffff,8+d.bufferViews[2].byteOffset)
  ]
  for(const patch of bad)assert.throws(()=>inspect(mutate(patch)),String(patch))
})
test('aimed anchors and finite boxes, attribution and safe identifiers are required',t=>{
  const root=dir(t)
  for(const override of [{id:'../wall'},{id:'con'},{tags:['x','x']},{revision:0},
    {source:null},{source:{...source,scope:'public'}},{source:{...source,recipe:{}}},
    {colliders:[{center:[0,0,0],size:[1,-1,1]}]},
    {anchors:[one.anchors[0],one.anchors[0]]},{anchors:[{...one.anchors[0],normal:[1,1,1]}]}]){
    assert.throws(()=>register(root,[{...one,...override}]))
  }
  assert.deepEqual(catalog(root),[])
})
test('batch import is repeatable, validates everything before changes, and protects history',t=>{
  const root=dir(t)
  assert.equal(register(root,[one]),1)
  assert.equal(register(root,[one]),0)
  assert.throws(()=>register(root,[two,two]),/Duplicate/)
  assert.throws(()=>register(root,[two,{...one,title:'changed'}]),/Increment/)
  assert.throws(()=>register(root,[two,{...one,glb:Buffer.alloc(6)}]))
  assert.equal(catalog(root).length,1)
  assert.equal(register(root,[{...one,title:'new title',revision:10},{...one,revision:2},two]),3)
  assert.equal(newest(catalog(root)).find(r=>r.id===one.id).revision,10)
  assert.equal(catalog(root).find(r=>key(r)===key(one)).title,one.title)
  fs.writeFileSync(path.join(root,folder(one),'asset.glb'),two.glb)
  assert.throws(()=>catalog(root,{verify:true}),/mismatch/)
})
test('bulk manifest accepts embedded portable GLBs and large seeds, refuses parent paths',t=>{
  const tmp=dir(t), root=path.join(tmp,'library'), inn=path.join(tmp,'batch')
  const file=path.join(inn,'batch.json')
  const recipe={workflowSha256:'d'.repeat(64),seed:'18446744073709551615',settings:'test'}
  fs.mkdirSync(inn)
  const {glb,source:_,...record}=one
  fs.writeFileSync(path.join(inn,'wall.glb'),glb)
  const write=relative=>fs.writeFileSync(file,json({source:{...source,recipe},assets:[{...record,file:relative}]}))
  write('wall.glb')
  register(root,manifest(file))
  assert.deepEqual(catalog(root)[0].source.recipe,recipe)
  fs.writeFileSync(path.join(tmp,'bad.glb'),glb)
  write('../bad.glb')
  assert.throws(()=>manifest(file),/outside/)
})
test('a choice travels offline with exact revision, manifest and adapter',t=>{
  const tmp=dir(t),root=path.join(tmp,'library'), out=path.join(tmp,'kit')
  const adapter='godot/supply.gd'
  register(root,[one,two,{...one,revision:2,title:'renamed'}])
  assert.throws(()=>pack(root,[],out,adapter))
  assert.throws(()=>pack(root,['not-found@1'],out,adapter))
  assert.throws(()=>pack(root,[key(one)],out,'absent.gd'))
  assert.ok(!fs.existsSync(out))
  assert.equal(pack(root,[key(one)],out,adapter),1)
  assert.throws(()=>pack(root,[key(one)],out,adapter))
  fs.renameSync(root,root+'-offline')
  assert.equal(verifyPack(out),1)
  const lock=path.join(out,'supply.lock.json')
  assert.deepEqual(read(lock).selection,[key(one)])
  assert.deepEqual(catalog(out).map(r=>r.title),[one.title])
  const original=read(lock)
  fs.writeFileSync(lock,json({...original,files:{}}))
  assert.throws(()=>verifyPack(out),/Incomplete/)
  fs.writeFileSync(lock,json(original))
  fs.appendFileSync(path.join(out,folder(one),'record.json'),' ')
  assert.throws(()=>verifyPack(out),/Changed/)
})

test('the hollow bell returns inward normals on the inside of the casting',()=>{
  const glb=pieces.find(p=>p.id==='sounding-bell').glb
  const end=glb.readUInt32LE(12)+20
  const doc=JSON.parse(glb.toString('utf8',20,end))
  let inner=0, outer=0
  for(const {attributes:a} of doc.meshes[0].primitives){
    const offset=i=>end+8+doc.bufferViews[doc.accessors[i].bufferView].byteOffset
    for(let i=0;i<doc.accessors[a.POSITION].count;i++){
      const p=offset(a.POSITION)+12*i,n=offset(a.NORMAL)+12*i
      const x=glb.readFloatLE(p),y=glb.readFloatLE(p+4),z=glb.readFloatLE(p+8)
      const dot=x*glb.readFloatLE(n)+z*glb.readFloatLE(n+8)
      if(y<-0.6 && y>-1.18 && Math.hypot(x,z)>.25){
        if(dot<-.24) inner++
        if(dot>.24) outer++
      }
    }
  }
  assert.ok(inner>250 && outer>250)
})

test('standing parts meet their floor and working surfaces are at intended heights',()=>{
  const rows=catalog('library')
  for(const r of rows.filter(r=>r.tags.includes('river-ward') && r.revision===1)) {
    if(r.anchors.some(a=>a.id==='foot')) assert.ok(Math.abs(r.bounds.min[1])<0.001,r.id)
    if(r.category==='floor')assert.deepEqual(r.bounds.max,[1,0,1])
  }
  const target={'fitters-bench':.88,'banded-crate':.74,'cargo-pallet':.15,'stone-stair':1,'tool-chest':.604}
  for(const [id,y] of Object.entries(target)) {
    const box=rows.find(r=>r.id===id && r.revision===1).bounds
    assert.ok(Math.abs(box.max[1]-y)<.005,id+' measured '+box.max[1])
  }
})
