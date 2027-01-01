import { Mesh } from "./mesh.mjs";
import { encode } from "./glb.mjs";
import { architecture } from "./architecture.mjs";
import { fittings } from "./fittings.mjs";
import { foundry } from "./foundry.mjs";
import { workshop } from "./workshop.mjs";

export function riverKit({combined=false}={}) {
  const kit = [];
  function make(id, title, category, tags, surface, draw) {
    const mesh = new Mesh(), anchors = [], colliders = [];
    const mark = (id,kind,at,normal) => anchors.push({id,kind,at,normal:[...normal]});
    const solid = (center,size) => colliders.push({center,size});
    draw(mesh,mark,solid);
    kit.push({id,title,category,tags:["river-ward",...tags],materials:[...mesh.groups.keys()],
      surface,anchors,colliders,glb:encode(id,mesh)});
  }
  architecture(make,combined);
  fittings(make);
  foundry(make,combined);
  workshop(make,combined);
  return kit;
}
