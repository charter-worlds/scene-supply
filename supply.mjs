#!/usr/bin/env node
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {tasks,findTasks,words,relief} from './kit/intent.mjs'
import {assemblies,catalog,folder,json,key,manifest,newest,pack,read,register,verifyPack} from './lib/library.mjs'
import {expect} from './lib/model.mjs'

const base=path.dirname(fileURLToPath(import.meta.url))
const here=name=>path.join(base,name)
const root=here('library')
const usage=`Scene Supply    ·    Local environment library

node supply.mjs list [words...]               Search latest revisions
node supply.mjs find [intent...]              Find an assembly by purpose
node supply.mjs pack --task id out/room       Export one ready-to-place assembly
node supply.mjs show id@1                      Inspect an exact record
node supply.mjs import path/to/batch.json      Add a batch and refresh the shelf
node supply.mjs pack picks.json out/room       Export models, records, lock and Godot loader
node supply.mjs bake out/room out/scenes      Make drag-and-drop scenes from a verified pack
node supply.mjs verify out/room                Verify that pack offline
node supply.mjs catalog                        Refresh index.html
node supply.mjs check                          Verify all assets, catalog and previews
node supply.mjs river                          Rebuild original River Ward art`

function pages(records) {
  const template=fs.readFileSync(here('web/shelf.html'),'utf8')
  const shelf=records.map(r=>{
    const preview='previews/'+r.sha256+'.png'
    return {...r,key:key(r),path:'library/'+folder(r),preview:fs.existsSync(here(preview))?preview:null}
  })
  const data=JSON.stringify(shelf).replaceAll('<','\\u003c')
  return template.replace('<!--assets-->',()=>data)
}
function helpers(){
  // A classic script also works from file://, where native module imports are blocked.
  const source=fs.readFileSync(here('kit/intent.mjs'),'utf8').replace(/^export /gm,'')
  return '// Generated from kit/intent.mjs by supply.mjs catalog\nwindow.recipes=(()=>{\n'+source+'\nreturn {tasks,findTasks,words}\n})()\n'
}
function refresh(){
  const records=catalog(root,{verify:true})
  const recipes=assemblies(records,tasks)
  expect(Object.keys(recipes).length===tasks.length,'A task uses a missing revision')
  fs.writeFileSync(here('library/assemblies.json'),json(recipes))
  fs.writeFileSync(here('web/intent.js'),helpers())
  fs.writeFileSync(here('index.html'),pages(records))
  fs.writeFileSync(here('library/index.json'),json(records.map(r=>({id:r.id,revision:r.revision,sha256:r.sha256}))))
  console.log(newest(records).length+' pieces · '+records.length+' revisions')
}
export async function main([cmd,...args]){
  if (!cmd || cmd==='--help') return console.log(usage)
  if (cmd==='river') {
    const {riverKit}=await import('./kit/river.mjs')
    const edition=(r,n)=>({...r,revision:n,source:{
      author:'Charter Worlds',origin:'River Ward · kit/river.mjs · revision '+n,
      tool:'Scene Supply procedural kit '+n,scope:'cc-by-4.0',terms:'CC BY 4.0 · Charter Worlds · https://creativecommons.org/licenses/by/4.0/'}})
    const originals=riverKit().map(r=>edition(r,1))
    const revised=riverKit({combined:true}).filter(r=>relief.has(r.id)).map(r=>edition(r,2))
    console.log(register(root,[...originals,...revised])+' new revisions')
    return refresh()
  }
  if (cmd==='import' && args.length===1) {
    console.log(register(root,manifest(args[0]))+' new revisions')
    return refresh()
  }
  if (cmd==='catalog') return refresh()
  if(cmd==='find'){
    const result=args.length?findTasks(args.join(' ')):tasks
    for(const t of result)console.log(t.id+' · '+t.title+'\n  '+t.why+'\n  '+t.selection.join(' '))
    if(!result.length)console.log('No assembly found')
    return
  }
  if(cmd==='pack' && (args.length===2 || (args[0]==='--task' && args.length===3))) {
    const choice=args[0]==='--task'?tasks.find(t=>t.id===args[1]):read(args[0])
    expect(choice,'Unknown task')
    console.log(pack(root,choice.selection,args.at(-1),here('godot/supply.gd'),tasks)+' packed')
    return
  }
  if(cmd==='bake' && args.length===2) {
    verifyPack(args[0],here('godot/supply.gd'))
    expect(!fs.existsSync(args[1]),'Choose a fresh destination')
    const bin=process.env.GODOT_BIN || (process.platform==='win32'?'godot_console.exe':'godot')
    const opts=['--headless','--path',base,'--script','res://godot/bake.gd','--',...args.map(a=>path.resolve(a))]
    const result=execFileSync(bin,opts,{encoding:'utf8',windowsHide:true,timeout:60_000,stdio:['ignore','pipe','pipe']})
    expect(result.includes('without external resources'),'Inspect the headless Godot bake')
    console.log(result.trim())
    return
  }
  if(cmd==='verify' && args.length===1) return console.log(verifyPack(args[0])+' verified')
  const rows=catalog(root,{verify:cmd==='check'})
  if(cmd==='check') {
    const recipes=assemblies(rows,tasks)
    expect(Object.keys(recipes).length===tasks.length &&
      fs.readFileSync(here('library/assemblies.json'),'utf8')===json(recipes) &&
      fs.readFileSync(here('web/intent.js'),'utf8')===helpers(),'Refresh the assemblies')
    expect(rows.length && fs.readFileSync(here('index.html'),'utf8')===pages(rows),'Refresh the catalog')
    expect(json(rows.map(r=>({id:r.id,revision:r.revision,sha256:r.sha256})))===
      fs.readFileSync(here('library/index.json'),'utf8'),'Refresh the revision index')
    for(const id of Object.keys(recipes))expect(fs.existsSync(here('previews/'+id+'-set.png')),'Missing assembly preview '+id)
    for(const r of rows){
      const preview=fs.readFileSync(here('previews/'+r.sha256+'.png'))
      expect(preview.readUInt32BE(0)===0x89504e47 && preview.readUInt32BE(16)>=384,'Render '+key(r))
    }
    return console.log(rows.length+' verified with previews')
  }
  if(cmd==='list') {
    const query=words(args.join(' '))
    for(const r of newest(rows)) {
      const terms=[r.title,r.id,r.category,...r.tags,...r.materials,r.surface,...r.anchors.map(a=>a.kind)].join(' ').toLowerCase()
      if(args.every(q=>terms.includes(q.toLowerCase())) || (query.length &&
        r.purposes?.some(p=>query.every(w=>words(p).includes(w))))) console.log(key(r).padEnd(24),r.title.padEnd(25),r.bounds.size.join(' × ')+' m',rows.filter(x=>x.id===r.id && x.revision<r.revision).map(x=>'also '+key(x)).join(' '))
    }
    return
  }
  if(cmd==='show'){
    const r=rows.find(r=>key(r)===args[0])
    expect(r,'Supply a key like slate-floor@1')
    return console.log(json(r))
  }
  throw new Error(usage)
}
if (process.argv[1] && fs.realpathSync(process.argv[1])===fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch(e=>{
    const runtime=['EACCES','EPERM','ENOSPC','ETIMEDOUT'].includes(e.code) || e.status!=null || e.syscall?.startsWith('spawn')
    const message=e.code==='ENOENT'?'Required input or executable is missing':e.code||e.status!=null?'File operation or Godot bake failed':e instanceof SyntaxError?'Invalid JSON':e.message
    console.error('SUPPLY_'+(runtime?'RUNTIME':'INPUT')+' · '+message+'\nHint: '+(runtime?'Check access, disk space and GODOT_BIN.':'Check the file, selection and destination. See scene-supply --help.'))
    process.exitCode=runtime?2:1
  })
}
