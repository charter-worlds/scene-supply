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
const shortcutStore='scene-supply-slash-v1'
let selected=rows.find(r=>r.id==='arch-doorway')??rows[0], category='', picksOnly=false, lastTrigger=null, slashEnabled=true
try{slashEnabled=localStorage.getItem(shortcutStore)!=='off'}catch{}
const picks=new Set()
try{for(const k of JSON.parse(localStorage.getItem(store)??'[]')) if(byKey(k))picks.add(k)}catch{}
const mobile=matchMedia('(max-width:760px)')
const byAttr=(root,sel,attr,val)=>[...root.querySelectorAll(sel)].find(el=>el.dataset[attr]===val)
function isModalOpen(){return $('details').classList.contains('open')}
function setBackgroundInert(inert){
  const header=document.querySelector('header')
  const mainSection=document.querySelector('main > section')
  if(header)header.inert=inert
  if(mainSection)mainSection.inert=inert
}
function isEditable(el){
  if(!el)return false
  const tag=el.tagName
  return tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||el.isContentEditable
}
function focusableIn(root){
  return [...root.querySelectorAll('a[href],button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),summary,[tabindex]:not([tabindex="-1"])')]
    .filter(el=>{
      if(el.hidden || el.getAttribute('aria-hidden')==='true')return false
      const closed=el.closest('details:not([open])')
      if(closed && !(el.tagName==='SUMMARY' && el.parentElement===closed))return false
      const style=getComputedStyle(el)
      return style.display!=='none' && style.visibility!=='hidden'
    })
}
function captureFocus(){
  const a=document.activeElement
  if(!a||a===document.body)return null
  if(a.id==='pin')return {kind:'id',id:'pin'}
  if(a.id==='back')return {kind:'id',id:'back'}
  if(a.dataset.ref && a.closest('#details'))return {kind:'ref',ref:a.dataset.ref}
  if(a.closest('#bar') && 'category' in a.dataset)return {kind:'category',value:a.dataset.category}
  if(a.classList.contains('pin') && a.closest('#grid') && a.dataset.key)return {kind:'grid-pin',ref:a.dataset.key}
  if(a.closest('#grid article') && a.dataset.inspect)return {kind:'grid-inspect',ref:a.dataset.inspect}
  const box=a.closest('#guide [data-recipe]')
  if(box)return {kind:'recipe',id:box.dataset.recipe,role:a.classList.contains('primary')?'primary':'parts'}
  return null
}
function restoreFocus(snap){
  if(!snap)return
  let el=null
  if(snap.kind==='id')el=$(snap.id)
  else if(snap.kind==='ref'){
    const detailsEl=$('details')
    const rev=detailsEl.querySelector('[data-revisions]')
    if(rev)rev.open=true
    el=byAttr(detailsEl,'[data-ref]','ref',snap.ref)
  }else if(snap.kind==='category'){
    el=byAttr($('bar'),'[data-category]','category',snap.value)
  }else if(snap.kind==='grid-pin'){
    el=byAttr($('grid'),'.pin','key',snap.ref)
  }else if(snap.kind==='grid-inspect'){
    el=byAttr($('grid'),'[data-inspect]','inspect',snap.ref)
  }else if(snap.kind==='recipe'){
    const box=byAttr($('guide'),'[data-recipe]','recipe',snap.id)
    if(box){
      const parent=box.closest('details')
      if(parent)parent.open=true
      const primary=box.querySelector('.primary')
      el=(snap.role==='primary' && primary && !primary.disabled)?primary:box.querySelector('.parts')
    }
  }
  if(!el){
    if(isModalOpen())el=$('back')??$('details')
    else if(snap.kind==='grid-pin'||snap.kind==='id'||snap.kind==='grid-inspect'){
      el=$('grid').querySelector('.pin')??$('grid').querySelector('[data-inspect]')??$('reset')??$('picks')
    }
  }
  el?.focus()
}
function syncDialogLabel(){
  const details=$('details')
  if(!isModalOpen())return
  if($('detail-title')){
    details.setAttribute('aria-labelledby','detail-title')
    details.removeAttribute('aria-label')
  }else{
    details.removeAttribute('aria-labelledby')
    details.setAttribute('aria-label','Piece details')
  }
}
function openDetail(trigger){
  lastTrigger=trigger??lastTrigger
  const details=$('details')
  details.classList.add('open')
  details.setAttribute('role','dialog')
  details.setAttribute('aria-modal','true')
  syncDialogLabel()
  setBackgroundInert(true)
  const back=$('back')
  if(back)back.focus()
  else details.focus()
}
function toggle(ref){
  if(picks.has(ref)) picks.delete(ref)
  else picks.add(ref)
  try{localStorage.setItem(store,JSON.stringify([...picks]))}catch{$('notice').textContent='Session only'}
  render()
}
function detail(r,snap){
  if(!r){$('details').innerHTML='<button id="back">← Library</button><div>Choose a piece to inspect it.</div>';$('back').onclick=()=>closeDetail();syncDialogLabel();return}
  const revisions=all.filter(x=>x.id===r.id)
  const picked=picks.has(r.key)
  const f=(name,value)=>'<dt>'+name+'</dt><dd>'+esc(value)+'</dd>'
  $('details').innerHTML=`<button id="back">← Library</button><figure>${photo(r)}</figure>
  <div><div class="cap">${esc(r.category)} &nbsp; / &nbsp; Rev ${r.revision}</div>
  <h3 id="detail-title">${esc(r.title)}</h3><code>${esc(r.key)}</code>
  <div class="actions"><button id="pin" class="primary">${picked?'Remove pick':'+ Add to picks'}</button>
  <a href="${esc(r.path)}/asset.glb" download="${esc(r.id)}-r${r.revision}.glb">Get GLB ↓</a></div>
  <dl>${f('W × H × D',fmt(r.bounds.size))}${f('Contact',title(r.surface))}${f('Triangles',r.bounds.triangles.toLocaleString('en'))}${f('Collision',r.colliders.length+' boxes')}</dl>
  <details open><summary>Anchors (${r.anchors.length})</summary>
  ${r.anchors.map(a=>'<p>'+esc(a.id)+' · '+esc(a.kind)+'<br><code>('+esc(a.at.map(v=>+v.toFixed(4)).join(', '))+') m</code></p>').join('')}</details>
  ${r.purposes?.length?'<details open><summary>Uses</summary><p>'+esc(r.purposes.join(' · '))+'</p></details>':''}
  <details><summary>Materials and tags</summary><p>${esc(r.materials.join(' · '))}</p><p>${esc(r.tags.join(' · '))}</p></details>
  <details><summary>Source and use</summary><p>${esc(r.source.author)} · ${esc(r.source.origin)}</p><p>${esc(r.source.tool)}</p><p>${esc(r.source.terms)}${r.source.scope==='private'?' · Private':''}</p>${r.source.recipe?'<p>Seed '+esc(r.source.recipe.seed)+' · '+esc(r.source.recipe.settings)+'</p><code>Workflow '+esc(r.source.recipe.workflowSha256)+'</code>':''}<code>GLB '+esc(r.sha256)+'</code></details>
  <details data-revisions><summary>Revisions (${revisions.length})</summary><div class="actions">${revisions.map(x=>'<button data-ref="'+esc(x.key)+'" class="'+(x.key===r.key?'on':'')+'" aria-pressed="'+(x.key===r.key)+'">r'+x.revision+'</button>').join('')}</div></details></div>`
  $('pin').onclick=()=>toggle(r.key)
  $('back').onclick=()=>closeDetail()
  $('details').querySelectorAll('[data-ref]').forEach(b=>b.onclick=()=>{
    const ref=b.dataset.ref
    selected=byKey(ref)
    detail(selected,{kind:'ref',ref})
  })
  syncDialogLabel()
  if(snap)restoreFocus(snap)
}
function closeDetail({restore=true}={}){
  const details=$('details')
  const wasOpen=details.classList.contains('open')
  details.classList.remove('open')
  details.removeAttribute('role')
  details.removeAttribute('aria-modal')
  details.removeAttribute('aria-labelledby')
  details.setAttribute('aria-label','Piece details')
  setBackgroundInert(false)
  if(wasOpen && restore){
    const target=(lastTrigger && document.contains(lastTrigger))?lastTrigger:$('grid').querySelector('.active')
    target?.focus()
  }
  if(wasOpen)lastTrigger=null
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
        if(browseSets)$('guide').querySelector('button')?.focus()
        else $('q').focus()
      }
      guide.firstChild.append(button)
    }
    return
  }
  if(!matches.length)return
  if(browseSets){
    const b=document.createElement('button')
    b.textContent='← Back to pieces'
    b.onclick=()=>{browseSets=false;clear();$('q').focus()}
    guide.append(b,document.createElement('p'))
  }
  const rest=document.createElement('details')
  rest.innerHTML='<summary>Other assemblies ('+(matches.length-1)+')</summary>'
  for(const [i,t] of matches.entries()){
    const box=document.createElement('div')
    box.className='recipe'
    box.dataset.recipe=t.id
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
      $('q').focus()
    }
    if(!i || browseSets)guide.append(box)
    else rest.append(box)
  }
  if(!browseSets && matches.length>1)guide.append(rest)
}
function render(){
  const focusSnap=captureFocus()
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
    b.dataset.category=c
    b.setAttribute('aria-pressed',String(category===c))
    if(c===category)b.className='on'
    b.onclick=()=>{category=c;render()}
    $('bar').append(b)
  }
  if(!visible.includes(selected))selected=visible[0]
  $('grid').replaceChildren()
  if(!visible.length){
    $('grid').innerHTML='<div id="empty"><h3>'+(picksOnly&&!picks.size?'Your list is empty':'No pieces fit these filters')+'</h3><br><button id="reset">Show all pieces</button></div>'
    $('reset').onclick=()=>{picksOnly=false;clear();$('q').focus()}
  }
  for(const r of visible){
    const el=document.createElement('article')
    const inspectBtn=document.createElement('button')
    if(r===selected)inspectBtn.className='active'
    inspectBtn.setAttribute('aria-pressed',String(r===selected))
    inspectBtn.dataset.inspect=r.key
    inspectBtn.setAttribute('aria-label','Inspect '+r.title)
    const fig=document.createElement('figure')
    if(r.preview){
      const img=document.createElement('img')
      img.setAttribute('alt',r.title)
      img.setAttribute('src',r.preview)
      fig.append(img)
    }else{
      const blank=document.createElement('span')
      blank.className='blank'
      blank.textContent='Render pending'
      fig.append(blank)
    }
    const strong=document.createElement('strong')
    strong.textContent=r.title
    const small=document.createElement('small')
    small.textContent=fmt(r.bounds.size)
    inspectBtn.append(fig,strong,small)
    inspectBtn.onclick=()=>{
      selected=r
      const prev=$('grid').querySelector('.active')
      if(prev){prev.classList.remove('active');prev.setAttribute('aria-pressed','false')}
      inspectBtn.classList.add('active')
      inspectBtn.setAttribute('aria-pressed','true')
      detail(r)
      if(mobile.matches)openDetail(inspectBtn)
      $('details').scrollTop=0
    }
    const pinBtn=document.createElement('button')
    pinBtn.className='pin'
    pinBtn.dataset.key=r.key
    pinBtn.setAttribute('aria-pressed',String(picks.has(r.key)))
    pinBtn.setAttribute('aria-label','Pick '+r.title)
    pinBtn.textContent=picks.has(r.key)?'✓':'+'
    pinBtn.onclick=()=>toggle(r.key)
    el.append(inspectBtn,pinBtn)
    $('grid').append(el)
  }
  detail(selected)
  restoreFocus(focusSnap)
}
$('picks').onclick=()=>{picksOnly=!picksOnly;clear()}
$('save').onclick=()=>{
  const link=document.createElement('a')
  link.download='picks.json'
  link.href=URL.createObjectURL(new Blob([JSON.stringify({selection:[...picks]},null,2)],{type:'application/json'}))
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),2000)
}
const slashToggle=$('slash-shortcut')
if(slashToggle){
  slashToggle.checked=slashEnabled
  slashToggle.onchange=()=>{
    slashEnabled=slashToggle.checked
    try{localStorage.setItem(shortcutStore,slashEnabled?'on':'off')}catch{$('notice').textContent='Session only'}
  }
}
mobile.addEventListener?.('change',e=>{if(!e.matches && isModalOpen())closeDetail({restore:false})})
for(const id of ['q','material','anchor','size']) $(id).oninput=render
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(isModalOpen()){e.preventDefault();closeDetail()}
    return
  }
  if(e.key==='Tab' && isModalOpen()){
    const items=focusableIn($('details'))
    if(!items.length){e.preventDefault();$('details').focus();return}
    const first=items[0], last=items[items.length-1]
    if(e.shiftKey && (document.activeElement===first || document.activeElement===$('details'))){
      e.preventDefault();last.focus()
    }else if(!e.shiftKey && document.activeElement===last){
      e.preventDefault();first.focus()
    }
    return
  }
  if(slashEnabled && e.key==='/' && !e.defaultPrevented && !e.isComposing &&
     !e.ctrlKey && !e.metaKey && !e.altKey && !isModalOpen() && !isEditable(document.activeElement)){
    e.preventDefault();$('q').focus()
  }
})
render()
