import { createHash } from 'node:crypto'

export const digest = data => createHash('sha256').update(data).digest('hex')
export function expect(ok, reason) {
  if (!ok) throw new Error(reason)
}
export const vector = (a,n=3) => Array.isArray(a) && a.length===n && a.every(Number.isFinite)
const unit = [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]
function transform(node) {
  if (node.matrix) {
    const m=node.matrix
    expect(vector(m,16) && !node.translation && !node.rotation && !node.scale &&
      m[3]===0 && m[7]===0 && m[11]===0 && m[15]===1,'Invalid affine matrix')
    return m
  }
  const t=node.translation ?? [0,0,0], s=node.scale ?? [1,1,1], r=node.rotation ?? [0,0,0,1]
  expect(vector(t) && vector(s) && vector(r,4) && Math.abs(Math.hypot(...r)-1)<0.0001,'Invalid TRS')
  const [x,y,z,w]=r
  return [1-2*(y*y+z*z),2*(x*y+w*z),2*(x*z-w*y),0,
    2*(x*y-w*z),1-2*(x*x+z*z),2*(y*z+w*x),0,
    2*(x*z+w*y),2*(y*z-w*x),1-2*(x*x+y*y),0,...t,1]
    .map((v,i)=>i<12 ? v*s[Math.floor(i/4)] : v)
}
const compose = (a,b) => b.map((_,i)=>[0,1,2,3].reduce((v,j)=>v+a[i%4+j*4]*b[i-i%4+j],0))
const natural = n => Number.isSafeInteger(n) && n>=0
const row = (list,i) => {
  expect(natural(i) && list?.[i], 'Broken glTF reference')
  return list[i]
}
export const maxBytes=64*1024*1024

// Small, deliberately bounded static-art profile. Measures rendered vertices in
// scene space, including nested transforms. Never trusts accessor min/max.
export function inspect(bytes) {
  expect(Buffer.isBuffer(bytes) && bytes.length>=48 && bytes.length<=maxBytes &&
    bytes.toString('ascii',0,4)==='glTF' && bytes.readUInt32LE(4)===2 &&
    bytes.readUInt32LE(8)===bytes.length, 'Expected a GLB 2 file up to 64 MiB')
  const p=20+bytes.readUInt32LE(12)
  expect(p%4===0 && p+8<bytes.length && bytes.toString('ascii',16,20)==='JSON' &&
    bytes.readUInt32LE(p+4)===0x004e4942 && bytes.readUInt32LE(p)===bytes.length-p-8 &&
    bytes.length%4===0, 'Expected JSON and BIN chunks')
  const doc=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(20,p)))
  const bin=bytes.subarray(p+8)
  const len=doc.buffers?.[0]?.byteLength
  expect(doc.asset?.version==='2.0' && doc.scenes?.length===1 && (doc.scene??0)===0 &&
    doc.buffers?.length===1 && natural(len) && bin.length-len<4 && bin.length>=len &&
    !Object.hasOwn(doc.buffers[0],'uri') && !doc.extensionsRequired?.length &&
    !doc.animations?.length && !doc.skins?.length, 'Need one self-contained static scene with no required extensions')
  for (const view of doc.bufferViews??[]) {
    const start=view.byteOffset??0
    expect(view.buffer===0 && natural(start) && natural(view.byteLength) && start+view.byteLength<=len &&
      !view.extensions, 'Invalid or compressed buffer view')
  }
  for (const image of doc.images??[]) {
    expect(!Object.hasOwn(image,'uri') && ['image/png','image/jpeg'].includes(image.mimeType),'Embed PNG or JPEG textures')
    row(doc.bufferViews,image.bufferView)
  }
  function reader(i) {
    const a=row(doc.accessors,i), v=row(doc.bufferViews,a.bufferView)
    const size=({5120:1,5121:1,5122:2,5123:2,5125:4,5126:4})[a.componentType]
    const width=size*({SCALAR:1,VEC2:2,VEC3:3,VEC4:4})[a.type]
    const start=a.byteOffset??0, stride=v.byteStride??width
    expect(!a.sparse && natural(a.count) && a.count>0 && natural(start) && natural(stride) &&
      stride>=width && stride<=252 && start+(a.count-1)*stride+width<=v.byteLength, 'Invalid static accessor')
    return {count:a.count,type:a.type,componentType:a.componentType,size,offset:(v.byteOffset??0)+start,stride}
  }
  const accessors=(doc.accessors??[]).map((_,i)=>reader(i))
  const min=[Infinity,Infinity,Infinity], max=min.map(x=>-x)
  let triangles=0
  const seen=new Set()
  function visit(id,parent,depth=0) {
    expect(!seen.has(id) && depth<=64,'Cycle or shared glTF node')
    seen.add(id)
    const node=row(doc.nodes,id), m=compose(parent,transform(node))
    if (node.mesh!==undefined) for (const prim of row(doc.meshes,node.mesh).primitives) {
      const pos=row(accessors,prim.attributes.POSITION)
      expect(pos.type==='VEC3' && pos.componentType===5126 && (prim.mode??4)===4 &&
        !prim.targets && !prim.extensions, 'Need static float positions and triangles')
      for (const a of Object.values(prim.attributes)) expect(row(accessors,a).count===pos.count,'Vertex count mismatch')
      if (prim.material!==undefined) row(doc.materials,prim.material)
      const indices=prim.indices===undefined ? null : row(accessors,prim.indices)
      if (indices) expect(indices.type==='SCALAR' && [5121,5123,5125].includes(indices.componentType),'Bad index format')
      const count=indices?.count??pos.count
      triangles+=count/3
      expect(count%3===0 && triangles<=2_000_000,'Bad or excessive triangle count')
      let used=null
      if (indices) {
        used=new Uint8Array(pos.count)
        const {offset,stride,size}=indices
        for (let j=0,off=offset;j<count;j++,off+=stride) {
          const vertex=size===1?bin[off]:size===2?bin.readUInt16LE(off):bin.readUInt32LE(off)
          expect(vertex<pos.count,'Vertex index out of bounds')
          used[vertex]=1
        }
      }
      const {offset:posOffset,stride:posStride}=pos
      const m0=m[0],m1=m[1],m2=m[2],m4=m[4],m5=m[5],m6=m[6],m8=m[8],m9=m[9],m10=m[10],m12=m[12],m13=m[13],m14=m[14]
      for (let v=0,off=posOffset;v<pos.count;v++,off+=posStride) {
        if (used && !used[v]) continue
        const x=bin.readFloatLE(off), y=bin.readFloatLE(off+4), z=bin.readFloatLE(off+8)
        const vx=x*m0+y*m4+z*m8+m12
        const vy=x*m1+y*m5+z*m9+m13
        const vz=x*m2+y*m6+z*m10+m14
        expect(Number.isFinite(vx) && Math.abs(vx)<100000 &&
          Number.isFinite(vy) && Math.abs(vy)<100000 &&
          Number.isFinite(vz) && Math.abs(vz)<100000,'Unusable vertex')
        if (vx<min[0]) min[0]=vx
        if (vx>max[0]) max[0]=vx
        if (vy<min[1]) min[1]=vy
        if (vy>max[1]) max[1]=vy
        if (vz<min[2]) min[2]=vz
        if (vz>max[2]) max[2]=vz
      }
    }
    for (const child of node.children??[]) visit(child,m,depth+1)
  }
  for(const id of doc.scenes[0].nodes) visit(id,unit)
  expect(triangles>0,'Empty model')
  const rounded=a=>a.map(x=>Math.round(x*1e6)/1e6)
  return {min:rounded(min),max:rounded(max),size:rounded(max.map((v,i)=>v-min[i])),triangles}
}
