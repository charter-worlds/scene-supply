import test from "node:test"
import assert from "node:assert/strict"
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from "node:fs"
import {execFileSync} from "node:child_process"
import {tmpdir} from "node:os"
import {join} from "node:path"
import {catalog, pack, verifyPack, read, key, newest, assemblies} from "../lib/library.mjs"
import {digest} from "../lib/model.mjs"
import {riverKit} from "../kit/river.mjs"
import {tasks} from "../kit/intent.mjs"

test("Combined keeps old pins and replaces exactly seven models without shifting their joints",()=>{
  const rows=catalog("library",{verify:true})
  assert.equal(rows.length,31)
  const now=newest(rows)
  assert.equal(now.length,24)
  const kit=riverKit({combined:true})
  assert.deepEqual(now.filter(r=>r.revision===2).map(r=>r.id),
    ["arch-doorway","bell-yoke","fitters-bench","forge-wall","oak-floor","slate-floor","vent-wall"])
  for(const part of now) {
    const old=rows.find(r=>r.id===part.id && r.revision===1)
    assert.equal(part.sha256,digest(kit.find(p=>p.id===part.id).glb))
    for (const field of ["anchors","colliders","surface"])assert.deepEqual(part[field],old[field])
    if(part.revision===2)assert.notEqual(part.sha256,old.sha256)
    assert.ok(tasks.some(task=>task.selection.includes(key(part))))
  }
  const pins=read("examples/river-ward.json").selection
  assert.deepEqual(new Set(now.map(key)),new Set(pins))
  assert.equal(Object.keys(assemblies(now,tasks)).length,30)
})
test("changing one material file invalidates a portable pack",t=>{
  const dir=mkdtempSync(join(tmpdir(),"finish-"))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const root=join(dir,"bay")
  pack("library",["forge-wall@2"],root,"godot/supply.gd")
  assert.equal(verifyPack(root),1)
  const lock=read(join(root,"supply.lock.json"))
  for(const name of ["patina.gdshader","wood.png","iron.png","bronze.png","slate.png"]) {
    const file=join(root,".finish",name)
    const data=readFileSync(file)
    assert.equal(digest(data),lock.files[".finish/"+name])
    writeFileSync(file,"changed")
    assert.throws(()=>verifyPack(root),/Changed/)
    writeFileSync(file,data)
  }
})
test("CLI reports a useful diagnostic without a stack or absolute local paths",()=>{
  assert.throws(()=>execFileSync(process.execPath,["supply.mjs","verify","absent"],{stdio:"pipe",encoding:"utf8"}),e=>{
    assert.equal(e.status,1)
    assert.match(e.stderr,/SUPPLY_/)
    assert.match(e.stderr,/Hint/)
    assert.ok(!e.stderr.includes(process.cwd()))
    return true
  })
})

test("a matching lock alone cannot substitute a different shader in the trusted baker",async t=>{
  const dir=mkdtempSync(join(tmpdir(),"verify-shader-"))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const root=join(dir,"set")
  pack("library",["forge-wall@2"],root,"godot/supply.gd")
  const name=join(root,"supply.lock.json")
  const lock=read(name)
  assert.equal(lock.format,'scene-supply/pack-2')
  const shader='.finish/patina.gdshader'
  writeFileSync(join(root,shader),"different shader")
  lock.files[shader]=digest(Buffer.from("different shader"))
  writeFileSync(name,JSON.stringify(lock))
  assert.equal(verifyPack(root),1)
  const {main}=await import('../supply.mjs')
  await assert.rejects(main(['bake',root,join(dir,'dest')]),/different finish/)
  lock.format='scene-supply/pack-1'
  for(const file in lock.files)if(file.startsWith('.finish/'))delete lock.files[file]
  writeFileSync(name,JSON.stringify(lock))
  assert.equal(verifyPack(root),1)
  await assert.rejects(main(['bake',root,join(dir,'dest')]),/Repack/)
  lock.format='scene-supply/pack-2'
  writeFileSync(name,JSON.stringify(lock))
  assert.throws(()=>verifyPack(root),/Incomplete lock/)
})
