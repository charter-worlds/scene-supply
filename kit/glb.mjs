// One self-contained glTF 2.0 mesh, one indexed primitive per material.
// Palette swatches are sRGB. glTF expects linear-light base and emission factors.
import { Buffer } from "node:buffer";

const palette = {
  grout: ["24282b",0,.99],
  basalt: ["42494e",0,.93],
  slate: ["59636d",0,.83],
  shale: ["495661",0,.91],
  ash: ["706f6b",0,.95],
  limestone: ["938979",0,.87],
  arris: ["887e6f",0,.86],
  chip: ["737d82",0,.86],
  iron: ["353332",.63,.69],
  steel: ["777772",.69,.48],
  bronze: ["97603b",.67,.5],
  brass: ["cf9959",.66,.38],
  patina: ["357a73",.31,.76],
  verdigris: ["5b9988",.22,.82],
  pitch: ["392723",0,.96],
  oak: ["885135",0,.8],
  heartwood: ["68402b",0,.87],
  honey: ["a96d42",0,.7],
  rope: ["b49060",0,.96],
  fireclay: ["9e5038",0,.96],
  amber: ["ffc477",.04,.28,"ff9138"],
  ember: ["d96827",.03,.82,"c34313"],
};
const linear = hex => hex.match(/../g).map(pair => {
  const x = parseInt(pair,16) / 255;
  return x <= .04045 ? x/12.92 : ((x+.055)/1.055)**2.4;
});

function material(name) {
  const [color,metallicFactor,roughnessFactor,glow] = palette[name];
  const item = {name,pbrMetallicRoughness:{baseColorFactor:[...linear(color),1],metallicFactor,roughnessFactor}};
  if (glow) item.emissiveFactor = linear(glow);
  return item;
}

function u32(value) {
  const bytes = Buffer.alloc(4);
  bytes.writeUInt32LE(value);
  return bytes;
}

function chunk(data, type, pad) {
  const tail = Buffer.alloc((4-data.length%4)%4,pad);
  return Buffer.concat([u32(data.length+tail.length),u32(type),data,tail]);
}

export function encode(id, geometry) {
  const primitives = [], materials = [], bufferViews = [], accessors = [];
  const parts = [];
  let offset = 0;

  function attribute(values, index = false, bounds = false) {
    const buffer = Buffer.alloc(values.length*4);
    const low = [Infinity,Infinity,Infinity], high = low.map(v => -v);
    for (let i=0; i<values.length; i++) {
      if (index) buffer.writeUInt32LE(values[i],i*4);
      else {
        const x = Math.fround(values[i]);
        if (!Number.isFinite(x)) throw Error(id + " has a non-finite vertex");
        buffer.writeFloatLE(x,i*4);
        if (bounds) {
          const j = i%3;
          low[j] = Math.min(low[j],x);
          high[j] = Math.max(high[j],x);
        }
      }
    }
    const accessor = {bufferView:bufferViews.length, byteOffset:0,
      componentType:index ? 5125 : 5126, count:index ? values.length : values.length/3,
      type:index ? "SCALAR" : "VEC3"};
    if (bounds) { accessor.min=low; accessor.max=high; }
    bufferViews.push({buffer:0,byteOffset:offset,byteLength:buffer.length,target:index ? 34963 : 34962});
    parts.push(buffer);
    offset += buffer.length;
    return accessors.push(accessor)-1;
  }

  for (const [name,group] of geometry.groups) {
    primitives.push({
      attributes:{POSITION:attribute(group.p,false,true),NORMAL:attribute(group.n)},
      indices:attribute(group.i,true),material:materials.length,mode:4
    });
    materials.push(material(name));
  }
  const doc = {
    asset:{version:"2.0",generator:"Scene Supply / River Ward"},
    scene:0, scenes:[{nodes:[0]}], nodes:[{name:id,mesh:0}],
    meshes:[{name:id,primitives}], materials, accessors, bufferViews,
    buffers:[{byteLength:offset}]
  };
  const json = chunk(Buffer.from(JSON.stringify(doc)),0x4e4f534a,0x20);
  const bin = chunk(Buffer.concat(parts),0x004e4942,0);
  return Buffer.concat([u32(0x46546c67),u32(2),u32(12+json.length+bin.length),json,bin]);
}
