import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {catalog,folder,key,newest,read,json,manifest,register,pack,verifyPack,resolveSelection} from '../lib/library.mjs'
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

function buildGlb({positions,indices,indexComponentType}) {
  const posBuf=Buffer.alloc(positions.length*4)
  for(let i=0;i<positions.length;i++)posBuf.writeFloatLE(positions[i],i*4)
  const accessors=[{bufferView:0,componentType:5126,count:positions.length/3,type:'VEC3'}]
  const bufferViews=[{buffer:0,byteOffset:0,byteLength:posBuf.length}]
  const prim={attributes:{POSITION:0},mode:4}
  let bin=posBuf
  if(indices) {
    const size=indexComponentType===5121?1:indexComponentType===5123?2:4
    const idxBuf=Buffer.alloc(indices.length*size)
    for(let i=0;i<indices.length;i++) {
      if(size===1) idxBuf[i]=indices[i]
      else if(size===2) idxBuf.writeUInt16LE(indices[i],i*2)
      else idxBuf.writeUInt32LE(indices[i],i*4)
    }
    const pad=(4-(bin.length%4))%4
    const idxOffset=bin.length+pad
    bufferViews.push({buffer:0,byteOffset:idxOffset,byteLength:idxBuf.length})
    accessors.push({bufferView:1,componentType:indexComponentType,count:indices.length,type:'SCALAR'})
    prim.indices=1
    bin=Buffer.concat([bin,Buffer.alloc(pad),idxBuf])
  }
  const binPad=(4-(bin.length%4))%4
  const paddedBin=binPad?Buffer.concat([bin,Buffer.alloc(binPad)]):bin
  const doc={
    asset:{version:'2.0'},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0}],
    meshes:[{primitives:[prim]}],buffers:[{byteLength:bin.length}],bufferViews,accessors
  }
  const jsonBuf=Buffer.from(JSON.stringify(doc),'utf8')
  const jsonPad=(4-(jsonBuf.length%4))%4
  const paddedJson=jsonPad?Buffer.concat([jsonBuf,Buffer.alloc(jsonPad,0x20)]):jsonBuf
  const total=20+paddedJson.length+8+paddedBin.length
  const header=Buffer.alloc(20)
  header.write('glTF',0,4,'ascii')
  header.writeUInt32LE(2,4)
  header.writeUInt32LE(total,8)
  header.writeUInt32LE(paddedJson.length,12)
  header.write('JSON',16,4,'ascii')
  const binHeader=Buffer.alloc(8)
  binHeader.writeUInt32LE(paddedBin.length,0)
  binHeader.writeUInt32LE(0x004e4942,4)
  return Buffer.concat([header,paddedJson,binHeader,paddedBin])
}

test('inspect deduplicates shared indexed vertices across index widths and supports non-indexed meshes',()=>{
  // Vertex 3 is unreferenced NaN and must be ignored when indexed.
  const positions=[0,0,0, 2,0,0, 0,3,4, NaN,NaN,NaN]
  for(const componentType of [5121,5123,5125]) {
    const bounds=inspect(buildGlb({positions,indices:[0,1,2, 2,1,0],indexComponentType:componentType}))
    assert.deepEqual(bounds,{min:[0,0,0],max:[2,3,4],size:[2,3,4],triangles:2})
  }
  const unindexed=inspect(buildGlb({positions:[0,0,0, 1,0,0, 0,2,3]}))
  assert.deepEqual(unindexed,{min:[0,0,0],max:[1,2,3],size:[1,2,3],triangles:1})
  assert.throws(()=>inspect(buildGlb({positions:[0,0,0, 1e6,0,0, 0,1,0],indices:[0,1,2],indexComponentType:5121})),/Unusable/)
  assert.throws(()=>inspect(buildGlb({positions:[0,0,0, 1,0,0, 0,1,0],indices:[0,1,5],indexComponentType:5123})),/out of bounds/)
})

test('pack verifies only selected revisions and verifyPack catches tampered or unexpected entries',t=>{
  const tmp=dir(t), root=path.join(tmp,'library'), out=path.join(tmp,'pack-one')
  const adapter='godot/supply.gd'
  register(root,[one,two])
  const records=catalog(root)
  assert.equal(resolveSelection(records,[key(one)]).length,1)
  assert.throws(()=>resolveSelection(records,[]),/distinct/)
  assert.throws(()=>resolveSelection(records,['missing@1']),/Missing/)

  // Corrupt an unselected library asset; packing the other asset must still succeed.
  fs.writeFileSync(path.join(root,folder(two),'asset.glb'),Buffer.from('corrupt'))
  assert.equal(pack(root,[key(one)],out,adapter),1)
  assert.throws(()=>pack(root,[key(two)],path.join(tmp,'pack-two'),adapter),/mismatch|GLB/)
  for(const badRef of [123,'no-at-sign','a@b@1','bad/id@1']) {
    assert.throws(()=>pack(root,[badRef],path.join(tmp,'pack-bad'),adapter),/Missing exact revision/)
  }

  // Verify single-pass pack checks catch tampered files, invalid locks, and unexpected folders.
  assert.equal(verifyPack(out),1)
  const lockPath=path.join(out,'supply.lock.json')
  const origLock=read(lockPath)

  const extraDir=path.join(out,'extra-item','r1')
  fs.mkdirSync(extraDir,{recursive:true})
  assert.throws(()=>verifyPack(out),/Unexpected assets/)
  fs.rmSync(path.join(out,'extra-item'),{recursive:true,force:true})

  fs.writeFileSync(lockPath,json({...origLock,selection:['bad/id@1']}))
  assert.throws(()=>verifyPack(out),/Invalid pack ID/)
  fs.writeFileSync(lockPath,json({...origLock,selection:[key(one),key(one)]}))
  assert.throws(()=>verifyPack(out),/distinct/)
  fs.writeFileSync(lockPath,json(origLock))

  const glbPath=path.join(out,folder(one),'asset.glb')
  const origGlb=fs.readFileSync(glbPath)
  fs.writeFileSync(glbPath,two.glb)
  assert.throws(()=>verifyPack(out),/Changed/)
  // Even if the lock hash is rewritten to match the swapped GLB, record metadata verification must fail.
  const swappedLock={...origLock,files:{...origLock.files,[folder(one)+'/asset.glb']:digest(two.glb)}}
  fs.writeFileSync(lockPath,json(swappedLock))
  assert.throws(()=>verifyPack(out),/mismatch/)
  fs.writeFileSync(glbPath,origGlb)
  fs.writeFileSync(lockPath,json(origLock))
  assert.equal(verifyPack(out),1)
})
