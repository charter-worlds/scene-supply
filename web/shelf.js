'use strict'
const $=id=>document.getElementById(id)
const all=JSON.parse($('data').textContent)
const rows=all.filter((r,i)=>i===0 || all[i-1].id!==r.id)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const fmt=v=>v.map(n=>+n.toFixed(3)).join(' × ')+' m'
const title=s=>s.charAt(0).toUpperCase()+s.slice(1)
const kinds=r=>r.anchors.map(a=>a.kind)
const distinct=arr=>[...new Set(arr)].sort()
const photo=r=>r.preview?'<img alt="'+esc(r.title)+'" src="'+esc(r.preview)+'">':'<span class="blank">Render pending</span>'
const byKey=ref=>all.find(r=>r.key===ref)
for (const mat of distinct(all.flatMap(r=>r.materials))) $('material').add(new Option(title(mat),mat))
for (const k of distinct(all.flatMap(kinds))) $('anchor').add(new Option(title(k),k))
const store='scene-supply-picks-v1'
let selected=rows.find(r=>r.id==='arch-doorway')??rows[0], category='', picksOnly=false
const picks=new Set()
try{for(const k of JSON.parse(localStorage.getItem(store)??'[]')) if(byKey(k))picks.add(k)}catch{}
const mobile=matchMedia('(max-width:760px)')
function toggle(ref){
  if(picks.has(ref)) picks.delete(ref)
  else picks.add(ref)
  try{localStorage.setItem(store,JSON.stringify([...picks]))}catch{$('notice').textContent='Session only'}
  render()
}
function detail(r){
  if(!r){$('details').innerHTML='<div>Choose a piece to inspect it.</div>';return}
  const revisions=all.filter(x=>x.id===r.id)
  const picked=picks.has(r.key)
  const f=(name,value)=>'<dt>'+name+'</dt><dd>'+esc(value)+'</dd>'
  $('details').innerHTML=`<button id="back">← Library</button><figure>${photo(r)}</figure>
  <div><div class="cap">${esc(r.category)} &nbsp; / &nbsp; Rev ${r.revision}</div>
  <h3>${esc(r.title)}</h3><code>${esc(r.key)}</code>
  <div class="actions"><button id="pin" class="primary">${picked?'Remove pick':'+ Add to picks'}</button>
  <a href="${esc(r.path)}/asset.glb" download="${esc(r.id)}-r${r.revision}.glb">Get GLB ↓</a></div>
  <dl>${f('W × H × D',fmt(r.bounds.size))}${f('Contact',title(r.surface))}${f('Triangles',r.bounds.triangles.toLocaleString('en'))}${f('Collision',r.colliders.length+' boxes')}</dl>
  <details open><summary>Anchors (${r.anchors.length})</summary>
  ${r.anchors.map(a=>'<p>'+esc(a.id)+' · '+esc(a.kind)+'<br><code>('+esc(a.at.map(v=>+v.toFixed(4)).join(', '))+') m</code></p>').join('')}</details>
  ${r.purposes?.length?'<details open><summary>Uses</summary><p>'+esc(r.purposes.join(' · '))+'</p></details>':''}
  <details><summary>Materials and tags</summary><p>${esc(r.materials.join(' · '))}</p><p>${esc(r.tags.join(' · '))}</p></details>
  <details><summary>Source and use</summary><p>${esc(r.source.author)} · ${esc(r.source.origin)}</p><p>${esc(r.source.tool)}</p><p>${esc(r.source.terms)}${r.source.scope==='private'?' · Private':''}</p>${r.source.recipe?'<p>Seed '+esc(r.source.recipe.seed)+' · '+esc(r.source.recipe.settings)+'</p><code>Workflow '+esc(r.source.recipe.workflowSha256)+'</code>':''}<code>GLB '+esc(r.sha256)+'</code></details>
  <details><summary>Revisions (${revisions.length})</summary><div class="actions">${revisions.map(x=>'<button data-ref="'+esc(x.key)+'">r'+x.revision+'</button>').join('')}</div></details></div>`
  $('pin').onclick=()=>toggle(r.key)
  $('back').onclick=closeDetail
  $('details').querySelectorAll('[data-ref]').forEach(b=>b.onclick=()=>{selected=byKey(b.dataset.ref);detail(selected)})
}
function closeDetail(){
  $('details').classList.remove('open')
  $('grid').querySelector('.active')?.focus()
}
function clear(){
  for(const id of ['q','material','anchor','size']) $(id).value=''
  category=''
  render()
}
const {findTasks,tasks}=window.recipes
let browseSets=false
function suggest(matches){
  const guide=$('guide')
  guide.replaceChildren()
  if(picksOnly)return
  if(!matches.length && !$('q').value){
    guide.innerHTML='<div class="try"><small>Try</small></div>'
    for(const q of ['Guard a drop','Warn the night shift','Close a passage','All assemblies']){
      const button=document.createElement('button')
      button.textContent=q
      button.onclick=()=>{
        browseSets=q==='All assemblies'
        clear()
        $('q').value=browseSets?'':q
        render()
      }
      guide.firstChild.append(button)
    }
    return
  }
  if(!matches.length)return
  if(browseSets){
    const b=document.createElement('button')
    b.textContent='← Back to pieces'
    b.onclick=()=>{browseSets=false;clear()}
    guide.append(b,document.createElement('p'))
  }
  const rest=document.createElement('details')
  rest.innerHTML='<summary>Other assemblies ('+(matches.length-1)+')</summary>'
  for(const [i,t] of matches.entries()){
    const box=document.createElement('div')
    box.className='recipe'
    const missing=t.selection.filter(k=>!picks.has(k))
    box.innerHTML=`<img alt="" src="previews/${esc(t.id)}-set.png"><div>
      <p class="cap">Assembly &nbsp; / &nbsp; ${t.placements.length} placed</p>
      <h3>${esc(t.title)}</h3><p>${esc(t.why)}</p>
      <code>${esc(t.id)}</code><br>
      <button class="primary" ${!missing.length?'disabled':''}>${missing.length?'Pick set ('+t.selection.length+')':'In picks ✓'}</button>
      <button class="parts">Show parts</button></div>`
    box.querySelector('.primary').onclick=()=>{
      for(const key of t.selection)picks.add(key)
      try{localStorage.setItem(store,JSON.stringify([...picks]))}catch{$('notice').textContent='Session only'}
      render()
    }
    box.querySelector('.parts').onclick=()=>{
      browseSets=false
      clear()
      $('q').value=t.id
      render()
    }
    if(!i || browseSets)guide.append(box)
    else rest.append(box)
  }
  if(!browseSets && matches.length>1)guide.append(rest)
}
function render(){
  const words=$('q').value.toLowerCase().trim().split(/\s+/)
  const q=$('q').value.trim()
  const intentWords=window.recipes.words(q)
  const filters=Boolean(category || $('material').value || $('anchor').value || $('size').value)
  if(filters || q || picksOnly)browseSets=false
  const exact=tasks.find(t=>t.id===q)
  const matches=(picksOnly||filters)?[]:browseSets?tasks:exact?[exact]:findTasks(q)
  suggest(matches)
  const list=(picksOnly?all.filter(r=>picks.has(r.key)):rows).filter(r=>{
    const s=[r.title,r.key,r.category,r.surface,...r.tags,...r.materials,...r.anchors.flatMap(a=>[a.kind,a.id])].join(' ').toLowerCase()
    const purpose=intentWords.length && r.purposes?.some(p=>intentWords.every(w=>window.recipes.words(p).includes(w)))
    return (words.every(q=>s.includes(q))||purpose) && (!$('material').value||r.materials.includes($('material').value)) &&
      (!$('anchor').value||kinds(r).includes($('anchor').value)) && (!$('size').value||r.bounds.size[0]<=+$('size').value+.000001)
  })
  // Respect manual filters. For a purpose query without literal hits,
  // show the exact pinned pieces of the best matching assembly.
  const related=matches.length&&!browseSets?matches[0].selection.map(byKey):[]
  const visible=(exact||!list.length)&&related.length ? related : list.filter(r=>!category||category===r.category)
  $('grid').hidden=browseSets
  $('grid').style.display=browseSets?'none':''
  $('heading').textContent=browseSets?'Assemblies':picksOnly?'Your picks':category?title(category):'All pieces'
  $('total').textContent=browseSets?tasks.length+' sets':visible.length+' of '+(picksOnly?picks.size:rows.length)
  $('picks').textContent='Picks ('+picks.size+')'
  $('picks').classList.toggle('on',picksOnly)
  $('picks').setAttribute('aria-pressed',String(picksOnly))
  $('save').disabled=!picks.size
  $('bar').replaceChildren()
  for(const c of ['',...distinct(all.map(r=>r.category))]) {
    const b=document.createElement('button')
    b.textContent=c?title(c):'All'
    b.setAttribute('aria-pressed',String(category===c))
    if(c===category)b.className='on'
    b.onclick=()=>{category=c;render()}
    $('bar').append(b)
  }
  if(!visible.includes(selected))selected=visible[0]
  $('grid').replaceChildren()
  if(!visible.length){
    $('grid').innerHTML='<div id="empty"><h3>'+(picksOnly&&!picks.size?'Your list is empty':'No pieces fit these filters')+'</h3><br><button id="reset">Show all pieces</button></div>'
    $('reset').onclick=()=>{picksOnly=false;clear()}
  }
  for(const r of visible){
    const el=document.createElement('article')
    el.innerHTML=`<button class="${r===selected?'active':''}" aria-label="Inspect ${esc(r.title)}">
      <figure>${photo(r)}</figure><strong>${esc(r.title)}</strong><small>${fmt(r.bounds.size)}</small></button>
      <button class="pin" aria-pressed="${picks.has(r.key)}" aria-label="Pick ${esc(r.title)}">${picks.has(r.key)?'✓':'+'}</button>`
    el.firstElementChild.onclick=()=>{
      selected=r
      $('grid').querySelector('.active')?.classList.remove('active')
      el.firstElementChild.classList.add('active')
      detail(r)
      if(mobile.matches){$('details').classList.add('open');$('details').focus()}
      $('details').scrollTop=0
    }
    el.lastElementChild.onclick=()=>toggle(r.key)
    $('grid').append(el)
  }
  detail(selected)
}
$('picks').onclick=()=>{picksOnly=!picksOnly;clear()}
$('save').onclick=()=>{
  const link=document.createElement('a')
  link.download='picks.json'
  link.href=URL.createObjectURL(new Blob([JSON.stringify({selection:[...picks]},null,2)],{type:'application/json'}))
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),2000)
}
for(const id of ['q','material','anchor','size']) $(id).oninput=render
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')closeDetail()
  if(e.key==='/' && !e.ctrlKey && document.activeElement!==$('q')){
    e.preventDefault();closeDetail();$('q').focus()
  }
})
render()
