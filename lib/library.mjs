import fs from 'node:fs'
import path from 'node:path'
import {isDeepStrictEqual as same} from 'node:util'
import {digest,expect,inspect,vector,maxBytes} from './model.mjs'

export const json=value=>JSON.stringify(value,null,2)+'\n'
export const read=file=>JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''))
export const key=r=>r.id+'@'+r.revision
export const folder=r=>r.id+'/r'+r.revision
const slug=s=>typeof s==='string' && s.length<=70 && /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(s) &&
  !/^(con|prn|aux|nul|com[0-9]|lpt[0-9])$/.test(s)
const text=s=>typeof s==='string' && s.length<=180 && !!s.trim() && !/[\x00-\x1f]/.test(s)
const names=list=>Array.isArray(list) && list.every(slug) && new Set(list).size===list.length
const local=v=>vector(v) && v.every(x=>Math.abs(x)<100000)

function describe(input,sha=digest(input.glb)) {
  const {id,title,category,tags,materials,surface,anchors,colliders,glb,source,revision}=input
  expect(slug(id) && text(title) && slug(category) && slug(surface),'Invalid identity or surface')
  expect(Number.isSafeInteger(revision) && revision>0,'Use a positive integer revision')
  expect(names(tags) && names(materials) && materials.length,'Use distinct slug tags and materials')
  expect(Array.isArray(anchors) && names(anchors.map(a=>a.id)) &&
    anchors.every(a=>slug(a.kind) && local(a.at) && vector(a.normal) &&
      Math.abs(Math.hypot(...a.normal)-1)<1e-5),'Invalid anchor, direction or duplicate anchor ID')
  expect(Array.isArray(colliders) && colliders.every(c=>local(c.center) && local(c.size) &&
    c.size.every(n=>n>0)),'Invalid collision box')
  expect(source && ['author','origin','tool','terms'].every(k=>text(source[k])) &&
    (source.scope==='private' || (source.scope==='cc-by-4.0' && source.terms.includes('https://creativecommons.org/licenses/by/4.0/'))),'Source, author, origin, tool and terms required')
  const {author,origin,tool,terms,scope}=source
  const use={}
  if(input.purposes!==undefined){
    expect(Array.isArray(input.purposes) && input.purposes.length<=30 &&
      input.purposes.every(text),'Use short purpose phrases')
    use.purposes=input.purposes
  }
  const recipe={}
  if(source.recipe!==undefined){
    const {workflowSha256,seed,settings}=source.recipe
    expect(/^[a-f0-9]{64}$/.test(workflowSha256) && typeof seed==='string' &&
      /^\d{1,24}$/.test(seed) && text(settings),'Use a workflow digest, decimal seed string and short settings note')
    recipe.recipe={workflowSha256,seed,settings}
  }
  return {format:'scene-supply/1',id,revision,title,category,tags,materials,surface,...use,
    anchors:anchors.map(({id,kind,at,normal})=>({id,kind,at,normal})),
    colliders:colliders.map(({center,size})=>({center,size})),
    source:{author,origin,tool,terms,scope,...recipe},bounds:inspect(glb),sha256:sha}
}

function inside(dir,relative) {
  const root=fs.realpathSync(dir)
  const file=fs.realpathSync(path.resolve(root,relative))
  const tail=path.relative(root,file)
  expect(tail && !tail.startsWith('..') && !path.isAbsolute(tail),'File outside source directory')
  return file
}
function bytes(file) {
  const stat=fs.statSync(file)
  expect(stat.isFile() && stat.size<=maxBytes,'Expected local GLB up to 64 MiB')
  return fs.readFileSync(file)
}
export function manifest(file) {
  const {assets,source}=read(file)
  return assets.map(({file:relative,...asset})=>{
    expect(typeof relative==='string' && !path.isAbsolute(relative) && /\.glb$/i.test(relative),'Use a relative GLB file')
    return {...asset, source:asset.source??source,glb:bytes(inside(path.dirname(file),relative))}
  })
}
function folders(dir) {
  return fs.readdirSync(dir,{withFileTypes:true}).filter(d=>{
    expect(!d.isSymbolicLink(),'Links forbidden inside library')
    return d.isDirectory() && !d.name.startsWith('.')
  }).map(d=>d.name).sort()
}
export function catalog(root,{verify=false}={}) {
  if(!fs.existsSync(root)) return []
  return folders(root).flatMap(id=>folders(path.join(root,id)).map(rev=>{
    const relative=id+'/'+rev
    const record=read(inside(root,relative+'/record.json'))
    expect(slug(id) && folder(record)===relative && Number.isSafeInteger(record.revision) &&
      record.revision>0,'Revision directory mismatch '+relative)
    if(verify) {
      const glb=bytes(inside(root,relative+'/asset.glb'))
      expect(same(describe({...record,glb}),record),'Metadata or model mismatch '+key(record))
    }
    return record
  })).sort((a,b)=>a.id.localeCompare(b.id,'en') || b.revision-a.revision)
}
export const newest=records=>records.filter((r,i)=>i===0 || records[i-1].id!==r.id)
export function register(root,items) {
  expect(Array.isArray(items) && items.length,'Empty batch')
  const pending=[], ids=new Set()
  for(const item of items) {
    // JSON and glTF treat -0 as 0. Compare the same representation we persist.
    const record=JSON.parse(json(describe(item))), ref=key(record)
    expect(!ids.has(ref),'Duplicate '+ref)
    ids.add(ref)
    pending.push({record,bytes:item.glb})
  }
  fs.mkdirSync(root,{recursive:true})
  const lock=path.join(root,'.importing')
  fs.mkdirSync(lock)
  const moved=[]
  try {
    const present=new Map(catalog(root,{verify:true}).map(r=>[key(r),r]))
    for(const {record,bytes} of pending) {
      const ref=key(record), old=present.get(ref)
      if(old) {
        expect(same(old,record),'Revision conflict '+ref+'. Increment revision.')
        continue
      }
      const dest=path.join(lock,ref)
      fs.mkdirSync(dest)
      fs.writeFileSync(path.join(dest,'asset.glb'),bytes)
      fs.writeFileSync(path.join(dest,'record.json'),json(record))
    }
    for(const {record:r} of pending) {
      if(present.has(key(r))) continue
      fs.mkdirSync(path.join(root,r.id),{recursive:true})
      const dest=path.join(root,folder(r))
      fs.renameSync(path.join(lock,key(r)),dest)
      moved.push(dest)
    }
    return moved.length
  } catch(e) {
    for(const dir of moved.reverse()) fs.rmSync(dir,{recursive:true})
    throw e
  } finally {
    fs.rmSync(lock,{recursive:true})
  }
}

export function resolveSelection(records,list) {
  expect(Array.isArray(list) && list.length && new Set(list).size===list.length,'Choose distinct id@revision keys')
  const lookup=new Map(records.map(r=>[key(r),r]))
  return list.map(k=>{
    expect(lookup.has(k),'Missing exact revision '+k)
    return lookup.get(k)
  })
}

// A packed project can sit anywhere. Every dependency is pinned by content,
// including the Godot loader and the placement metadata.
export function assemblies(rows,tasks) {
  const refs=new Set(rows.map(key))
  const recipes={}
  for(const t of tasks){
    expect(slug(t.id) && !Object.hasOwn(recipes,t.id) && text(t.title) && text(t.why) &&
      t.selection.length && new Set(t.selection).size===t.selection.length,'Invalid recipe')
    if(!t.selection.every(k=>refs.has(k))) continue
    const pins=new Map(t.selection.map(k=>k.split('@')))
    expect(pins.size===t.selection.length && new Set(t.placements.map(p=>p.id)).size===pins.size &&
      t.placements.every(p=>pins.has(p.id) && local(p.at) && Number.isFinite(p.yaw)),'Bad placement '+t.id)
    recipes[t.id]=t.placements.map(({id,at,yaw})=>({id,revision:Number(pins.get(id)),at,yaw}))
  }
  return recipes
}
const finishFiles=['patina.gdshader','wood.png','iron.png','bronze.png','slate.png','CREDITS.md']
function parseRef(ref) {
  if(typeof ref!=='string') return null
  const parts=ref.split('@')
  if(parts.length!==2) return null
  const [id,num]=parts
  if(!slug(id) || !/^[1-9]\d*$/.test(num) || ref!==id+'@'+num) return null
  return {id,num,relative:id+'/r'+num}
}
function loadVerifiedRevision(root,ref) {
  const parsed=parseRef(ref)
  const recordPath=parsed && path.join(root,parsed.relative,'record.json')
  expect(parsed && fs.existsSync(recordPath),'Missing exact revision '+ref)
  expect(!fs.lstatSync(path.join(root,parsed.id)).isSymbolicLink() &&
    !fs.lstatSync(path.join(root,parsed.relative)).isSymbolicLink(),'Links forbidden inside library')
  const record=read(inside(root,parsed.relative+'/record.json'))
  expect(folder(record)===parsed.relative && Number.isSafeInteger(record.revision) &&
    record.revision>0,'Revision directory mismatch '+parsed.relative)
  const glb=bytes(inside(root,parsed.relative+'/asset.glb'))
  const sha256=digest(glb)
  expect(same(describe({...record,glb},sha256),record),'Metadata or model mismatch '+key(record))
  return {record,glb,sha256}
}
export function pack(root,selection,dest,adapter,tasks=[]) {
  expect(!fs.existsSync(dest),'Choose a new output directory')
  expect(Array.isArray(selection) && selection.length && new Set(selection).size===selection.length,'Choose distinct id@revision keys')
  const entries=selection.map(ref=>loadVerifiedRevision(root,ref))
  const chosen=entries.map(e=>e.record)
  fs.mkdirSync(path.dirname(dest),{recursive:true})
  const tmp=fs.mkdtempSync(path.join(path.dirname(dest),'.supply-'))
  try {
    const files={}
    function add(name,data,sha=digest(data)) {
      fs.writeFileSync(path.join(tmp,name),data)
      files[name]=sha
    }
    add('supply.gd',fs.readFileSync(adapter))
    fs.mkdirSync(path.join(tmp,'.finish'))
    for(const file of finishFiles)add('.finish/'+file,fs.readFileSync(path.join(path.dirname(adapter),'finish',file)))
    add('assemblies.json',json(assemblies(chosen,tasks)))
    for(const {record:r,glb,sha256} of entries){
      const dir=folder(r)
      fs.mkdirSync(path.join(tmp,dir),{recursive:true})
      add(dir+'/asset.glb',glb,sha256)
      add(dir+'/record.json',json(r))
    }
    add('supply.lock.json',json({format:'scene-supply/pack-2',selection,files}))
    fs.renameSync(tmp,dest)
  } catch(e) {
    fs.rmSync(tmp,{recursive:true,force:true})
    throw e
  }
  return chosen.length
}
export function verifyPack(root,adapter) {
  const {format,selection,files}=read(path.join(root,'supply.lock.json'))
  const legacy=format==='scene-supply/pack-1'
  expect(legacy || format==='scene-supply/pack-2','Bad pack format')
  expect(Array.isArray(selection) && selection.length && new Set(selection).size===selection.length,'Choose distinct id@revision keys')
  const staticFiles=['supply.gd','assemblies.json']
  if(!legacy)staticFiles.push(...finishFiles.map(f=>'.finish/'+f))
  const expected=[...staticFiles]
  const parsedSelection=[]
  for(const ref of selection) {
    const parsed=parseRef(ref)
    expect(parsed,'Invalid pack ID')
    parsedSelection.push(parsed)
    expected.push(parsed.relative+'/asset.glb',parsed.relative+'/record.json')
  }
  expect(same(Object.keys(files).sort(),expected.sort()),'Incomplete lock')
  for(const file of staticFiles) expect(digest(fs.readFileSync(inside(root,file)))===files[file],'Changed '+file)
  for(const {id,relative} of parsedSelection) {
    const recFile=relative+'/record.json'
    const glbFile=relative+'/asset.glb'
    const recBytes=fs.readFileSync(inside(root,recFile))
    expect(digest(recBytes)===files[recFile],'Changed '+recFile)
    const glb=bytes(inside(root,glbFile))
    const sha256=digest(glb)
    expect(sha256===files[glbFile],'Changed '+glbFile)
    const record=JSON.parse(recBytes.toString('utf8').replace(/^\uFEFF/,''))
    expect(slug(id) && folder(record)===relative && Number.isSafeInteger(record.revision) &&
      record.revision>0,'Revision directory mismatch '+relative)
    expect(same(describe({...record,glb},sha256),record),'Metadata or model mismatch '+key(record))
  }
  let dirCount=0
  for(const id of folders(root)) dirCount+=folders(path.join(root,id)).length
  expect(dirCount===selection.length,'Unexpected assets')
  if(adapter){
    expect(!legacy,'Repack the saved selection to include a finish before baking')
    for(const file of finishFiles){
      const current=fs.readFileSync(path.join(path.dirname(adapter),'finish',file))
      expect(digest(current)===files['.finish/'+file],'Pack uses a different finish. Bake with its matching release')
    }
  }
  return selection.length
}
