// Generated from kit/intent.mjs by supply.mjs catalog
window.recipes=(()=>{
// Recipe revisions are fixed even if a local maker imports a newer variant.
const relief = new Set(["arch-doorway","bell-yoke","fitters-bench","forge-wall","oak-floor","slate-floor","vent-wall"]);
const riverPin = id => id + (relief.has(id) ? "@2" : "@1");
// A recipe is a local assembly. Its placements are relative to one shared origin.
// Keep selection derived from instances so repeated parts need only one export.
function place(id,x=0,y=0,z=0,yaw=0) {
  return {id,at:[x,y,z],yaw};
}
function task(id,title,why,phrases,...placements) {
  const selection = [...new Set(placements.map(p => riverPin(p.id)))];
  return {id,title,terms:phrases.split("|"),why,selection,
    placements:placements.map(p=>place(p.id,...p.at,p.yaw))};
}

const post = (x,z) => place("rail-post",x,0,z);
const straight = [post(-1,0),place("bronze-rail",0,.32),post(1,0)];
const alarm = [place("bell-yoke"),place("sounding-bell",0,2.09)];
const arch = place("arch-doorway");
const sideRail = x => [post(x,-1),place("bronze-rail",x,.32,0,-90),post(x,1)];

const tasks = [
  task("guard-edge","Guard a drop",
    "Two posts carry both bars across a straight 2 m edge. Keep the walking side clear of the post feet.",
    "guard the edge|guard a shaft|protect the ledge|keep people from falling|prevent falls|stop a fall|fall protection|block a drop|fence off the water|quay barrier|safety railing|handrail|balustrade|guardrail|rail along a pier|galleries|straight run|keep someone from going overboard|safety along a walkway",
    ...straight),
  task("guard-corner","Wrap a rail around a corner",
    "Two perpendicular spans share the middle post. Both socket heights line up on the return.",
    "turn a corner|corner railing|l shaped barrier|guard two sides|protect a corner|rail bend|right angle|wrap a ledge|corner fence",
    ...straight,place("bronze-rail",1,.32,1,-90),post(1,2)),
  task("sound-alarm","Warn the night shift",
    "The bell hangs from the yoke pin with the clapper clear of the floor. The host supplies the strike and sound.",
    "raise the alarm|warn workers|alert the crew|signal a shift change|call for help|ring a bell|suspend a bell|hang a bell|sound a warning|toll|summon|evacuate|fire alarm|flood warning|audible signal|shift bell|bell|gong",
    ...alarm),
  task("open-passage","Leave an open passage",
    "The stone arch keeps 1.36 m clear below the spring. There is no leaf to swing into the route.",
    "get past a wall|go through a wall|walk through a wall|open doorway|archway|make an opening|pass between rooms|doorless|open entrance|clear route|unobstructed passage|open up a wall|leave a gap|exit|walkway through|portal",
    arch),
  task("close-passage","Close off an entrance",
    "The oak leaf shares both hinge points with the arch. Leave a 1.32 m swing radius toward +Z.",
    "close a passage|shut a doorway|hinged door|add a door|block access|secure a room|seal an entrance|swinging door|gate|control access|door with a frame|shut out the cold",
    arch,place("oak-door",-.66,0,.33)),
  task("light-path","Mark a path at night",
    "A pair of amber lanterns flanks a clear lane. Use their flame sockets for host lights.",
    "light a path|show the way|mark the route|guide visitors|warm light|illuminate a walkway|line the path|portable lamp|light the quay|night lighting|lanterns|guide boats|dark corridor|find the way home",
    place("watch-lantern",-.88),place("watch-lantern",.88)),
  task("haul-load","Haul a load up the shaft",
    "The drum pays out rope toward +Z. The crank stays on the right and the brake is visible from the aisle.",
    "hoist cargo|lift a load|lower a crate|raise a bucket|wind a rope|winch|move freight|pull a cable|reel in|haul freight|lifting gear|capstan|heavy lifting",
    place("oak-floor"),place("winding-drum",-.19,0,-.14)),
  task("store-tools","Put tools away",
    "The chest sits on oak boards with its clasp toward the aisle. Leave the approach clear on +Z.",
    "store tools|stash equipment|hide supplies|toolbox|storage chest|trunk|lock up tools|pack away|tidy workshop|keep tools dry|stow gear",
    place("oak-floor"),place("tool-chest",0,0,-.37)),
  task("pour-metal","Stage a molten metal pour",
    "The clay-lined ladle rests on stone in front of the hot register. Its grip extends to the right, away from the spout.",
    "cast bronze|pour molten metal|smelting|casting station|handle hot metal|foundry tools|crucible|pouring ladle|pour iron|melt metal",
    place("slate-floor"),place("vent-wall",0,0,-1),place("pour-ladle",-.34,0,.14)),
  task("vent-heat","Show heat escaping a wall",
    "Canted shutters partly conceal an emissive coal bed. The solid register takes one wall bay.",
    "vent heat|hot furnace|glowing grate|forge fire|furnace glow|warm up the room|exhaust fumes|boiler room|flue|ventilation|smoke outlet",
    place("vent-wall")),
  task("enclose-bay","Fill a wall bay",
    "A full 2 m stone bay blocks passage and sight. The bronze ward seal faces +Z.",
    "block the view|solid wall|close a gap|divide rooms|hide machinery|partition|stone backdrop|masonry|block line of sight|cover a hole in a wall",
    place("forge-wall")),
  task("pave-floor","Lay stone paving",
    "The slate tile gives a 2 m square of hard footing. Its bronze repairs are flush with the walking plane.",
    "stone floor|pave a courtyard|flagstone|slate paving|fireproof floor|hard footing|stone tile|cobbles|paved ground",
    place("slate-floor")),
  task("lay-boards","Lay a timber deck",
    "Riveted oak boards span the same 2 m bay as slate. Put their long edges along the walkway.",
    "wooden floor|plank walkway|oak decking|timber platform|wood floor|boardwalk|pier boards|dock planks|wooden deck",
    place("oak-floor")),
  task("light-bench","Light a workbench",
    "The lantern sits on the right rear corner. The centre and front edge stay free for work. Add a host light at flame.",
    "illuminate the bench|light my work area|task lighting|work after dark|see what I am doing|lamp on a table|lit workbench|light a desk|work by lantern|night repairs|lamp for a work surface",
    place("fitters-bench"),place("watch-lantern",.55,.88,-.115)),
  task("clamp-work","Hold a part still",
    "The vise base sits on the left bench mark. Its handle projects over the front edge so the operator can reach it.",
    "clamp a workpiece|hold metal steady|keep parts still|grip a pipe|hands free repair|fit a vise|mount a vice|secure a part|stop a piece moving|bench clamp|grip a workpiece",
    place("fitters-bench"),place("bench-vise",-.48,.88,.16)),
  task("night-repairs","Repair small parts after dark",
    "A lit bench with a left-hand vise, a seat and an accessible tool chest. The middle of the bench stays clear.",
    "set up a repair station|fix broken equipment|workshop with light and tools|outfit a workshop|repair by lantern|night maintenance|fix a machine at night|tinker|mend gear|crafting station|lit vise|repair tools",
    place("fitters-bench"),place("bench-vise",-.48,.88,.16),place("watch-lantern",.55,.88,-.115),
    place("shop-stool",.15,0,.79),place("tool-chest",1.53,0,-.05)),
  task("provide-seat","Give a worker a seat",
    "A low three-legged stool fits beside a bench. Its seat marker sits 0.452 m above the floor.",
    "sit down|place to sit|take a seat|somewhere to rest|chair|stool|seating|sit by the fire",
    place("shop-stool")),
  task("shape-metal","Hammer hot metal",
    "The anvil stands on slate. Its horn points left and the strike mark locates the top face for the host.",
    "bend iron|shape metal|forge a blade|hammer steel|blacksmith|smithing|hammer on an anvil|beat hot iron|forge tools|straighten a blade",
    place("slate-floor"),place("smith-anvil")),
  task("stage-cargo","Stage cargo for loading",
    "A banded crate sits on the skid load plane. Leave both fork channels accessible from +Z.",
    "ready to ship|pack a shipment|prepare freight|load a pallet|move goods|cargo waiting for pickup|box on a skid|deliver supplies|load a crate|shipping|pack for transport|forklift access",
    place("cargo-pallet"),place("banded-crate",0,.15)),
  task("stack-cargo","Stack crates two high",
    "Two identical crates share one pallet. The upper crate rests on the lower corner posts at 0.89 m.",
    "stack boxes|pile up goods|stack cargo|two crates|packed warehouse|freight pile|double stack|save floor space|stack supplies|tall stack",
    place("cargo-pallet"),place("banded-crate",0,.15),place("banded-crate",0,.89)),
  task("store-water","Keep water on hand",
    "A stoppered cask holds the water supply. Its bung faces up with space for filling.",
    "store drinking water|fresh water supply|water barrel|keep a reserve|quenching water|hold liquid|water storage|stash water|fill a cask|water for the crew",
    place("water-cask")),
  task("moor-boat","Tie up a boat",
    "A twin bollard stands back from the edge of the stone tile. Attach host lines to either bitt on +Z.",
    "a landing for my boat|row boat mooring|moor a ship|secure a vessel|dock a boat|tie off a rope|tie a barge to the quay|fasten a line|keep the boat from drifting|berth a ship|tie up|mooring post|anchor a ferry",
    place("slate-floor"),place("mooring-bollard",0,0,.58)),
  task("change-level","Reach a higher platform",
    "Six steps climb 1 m toward −Z across a 2 m run. The upper landing meets the last tread at the top edge.",
    "get upstairs|get up a level safely|safe change of level|climb one metre|go up a level|get down to the quay|connect two levels|reach a higher floor|go downstairs|stone staircase|step up|rise one meter|link different heights|walk down steps|ascend|descend",
    place("stone-stair"),place("slate-floor",0,1,-2)),
  task("drain-water","Drain a wet floor",
    "A flush iron grate covers a culvert in the paving. The outlet points toward +Z. Water motion belongs to the host.",
    "drain rainwater|remove standing water|stop puddles|keep the floor dry|carry water away|deal with runoff|wet stone floor|gutter|floor drain|clear flooding|channel water|rain drainage|sewer grate",
    place("drain-floor")),
  task("support-bell","Support an existing bell",
    "The empty frame carries a Z-axis pin at 2.09 m. Align an existing bell crown there.",
    "frame for my bell|support for a bell|already have a bell|empty yoke|stand for a bell|bell support|bell hanger|bare frame",
    place("bell-yoke")),
  task("cross-gap","Cross a gap on foot",
    "A 2 m oak span with side rails joins two landing tiles along Z. The end posts straddle the tile seams. Supply support beneath both landings.",
    "cross a gap|cross a channel|bridge a trench|catwalk|footbridge|gangway|walk over water|get to the other side|bridge between platforms|narrow crossing",
    place("oak-floor",0,0,-2),place("oak-floor"),place("oak-floor",0,0,2),
    ...sideRail(-.81),...sideRail(.81)),
  task("mark-entry","Find an entrance in the dark",
    "Two lamps sit forward of the jambs with the passage clear. Attach host lights to the flame sockets.",
    "mark the doorway|light an entrance|illuminate an arch|show the exit|find the door at night|guide people inside|lit passage|light the gate",
    arch,place("watch-lantern",-.92,0,.57),place("watch-lantern",.92,0,.57)),
  task("guard-long-edge","Guard a four metre edge",
    "Two spans share a post in the middle of a straight run. The five instances need just two asset files.",
    "long railing|extend a barrier|double length rail|protect a long ledge|fence a long edge|two straight spans|four metre barrier",
    post(-2,0),place("bronze-rail",-1,.32),post(0,0),place("bronze-rail",1,.32),post(2,0)),
  task("check-delivery","Check a delivery at night",
    "A lamp lights the marked face of the crate. The receiving bench stands alongside, clear of the fork channels.",
    "inspect cargo|read the label|check a shipment|receive freight after dark|check incoming goods|count supplies|inventory station|receiving desk|unpack a delivery",
    place("cargo-pallet",-.97),place("banded-crate",-.97,.15),
    place("fitters-bench",.74),place("watch-lantern",.10,.88,.126)),
  task("signal-harbor","Warn boats in poor visibility",
    "A bell and two amber lamps give the night watch audible and visible signals. The host drives the lights and sound.",
    "fog signal|fog bell|warn ships|signal a boat|mark a hazard in fog|beacon in the mist|alert sailors|sound and light|harbour watch|lighthouse signal",
    ...alarm,place("watch-lantern",-1.31),place("watch-lantern",1.31)),
];

// Use authored language for purpose, with literal asset IDs as a secondary route.
// Stop words alone, an unknown word or a bare exclusion never select a recipe.
const filler = new Set(("a an and are as at be by can could do for from give has have i in into is it its like make me my need of on or our please put show some something that the their there these this to up us want we what where with would you your find get help keep may more off out use using way around near place provide looking let add build does should one two m cm mm wide width more than").split(" "));
const aliases = new Map();
for (const group of [
  "guard protect prevent stop safety safe safeguard", "drop fall falls falling fell",
  "people person someone workers worker crew visitors characters player players",
  "edge ledge precipice cliff brink", "shaft pit abyss hole chasm", "light lights lighting illuminate brighten lit",
  "lamp lamps lantern lanterns", "path walkway pathway trail route", "rail rails railing railings handrail guardrail balustrade",
  "corner angled", "alarm warning warn alert", "raise lift hoist lifting", "load freight cargo goods",
  "entrance entry doorway passage", "shut close closing closed", "metal metals", "wood timber wooden",
  "tool tools equipment gear", "stone masonry", "store stash stow storage", "board boards planks plank",
  "hang hanging suspend suspended", "room rooms", "door doors", "wall walls", "bell bells",
  "floor floors flooring ground", "deck decking", "open opening", "woodwork woodworking",
  "bench workbench table desk worktable", "vise vice clamp", "piece pieces part parts workpiece",
  "hold secure grip fasten", "boat ship vessel barge ferry boats ships", "tie moor tether mooring",
  "climb ascend upstairs", "stair steps staircase stairs stairway step stairwell",
  "barrel cask barrels casks", "crate box boxes crates", "chair seating seat stool sit sitting",
  "fix repair repairs repairing mend maintenance", "drain drainage draining runoff",
  "wet damp soaked flooded", "night dark dusk", "walk walking", "toll ring ringing",
  "arch archway", "hinge hinged", "stack stackable stacked stacking",
  "guide guidance wayfinding navigate navigation directions", "barrier fence fencing",
  "casting cast", "overboard drowning", "hammer hammering",
  "balcony gallery galleries", "water rainwater", "harbor harbour", "bridge footbridge crossing",
  "shipyard dock docks wharf quay quayside", "darkness unlit dim", "long extended longer"
]) {
  const words = group.split(" ");
  for (const term of words) aliases.set(term,words[0]);
}
function tokens(text) {
  return text.toLowerCase().match(/[a-z0-9]+/g) || [];
}
function words(text) {
  return tokens(text).filter(t=>!filler.has(t)).map(t=>aliases.get(t) || t);
}
const unique = a => [...new Set(a)];
const assetTerms = {
  "oak-door":"wood oak door leaf hinge", "oak-floor":"wood oak boards",
  "slate-floor":"stone slate", "arch-doorway":"stone arch", "forge-wall":"stone",
  "vent-wall":"stone heat fire", "bell-yoke":"wood oak", "bronze-rail":"bronze rail wood",
  "winding-drum":"wood rope", "tool-chest":"wood chest", "watch-lantern":"lamp light bronze",
  "stone-stair":"stair stone", "fitters-bench":"wood oak workbench", "bench-vise":"vise iron",
  "shop-stool":"wood oak seat", "smith-anvil":"wood anvil stump steel", "cargo-pallet":"wood oak skid",
  "banded-crate":"wood oak box", "water-cask":"wood oak barrel", "mooring-bollard":"bronze",
  "drain-floor":"stone iron grate", "rail-post":"bronze"
};
// Postings contain only recipes with evidence for that concept. A new collection
// adds its own references here without making every query scan every phrase.
const postings = new Map();
for (const t of tasks) {
  const ids = t.selection.map(s=>s.split("@")[0]);
  const phrases = [t.title,t.id,...t.terms].map(p=>unique(words(p))).filter(p=>p.length);
  const purposes = new Set(phrases.flat());
  const parts = new Set(ids.flatMap(id=>words(id+" "+(assetTerms[id] || ""))));
  const entry={t,phrases,purposes,parts,ids};
  for (const w of new Set([...purposes,...parts])) {
    if (!postings.has(w)) postings.set(w,[]);
    postings.get(w).push(entry);
  }
}

// Compare only known dimensions. A wall module is 2 m wide, but the arch
// only clears 1.36 m. Unknown fit is not evidence that a recipe will fit.
const fit = {
  "open-passage":{width:1.36,height:2.02},
  "guard-edge":{width:2}, "guard-long-edge":{width:4}, "change-level":{width:2,rise:1},
  "cross-gap":{width:2}, "mark-entry":{width:1.36,height:2.02},
  "pave-floor":{width:2}, "lay-boards":{width:2}, "drain-water":{width:2},
  "enclose-bay":{width:2,height:3}, "vent-heat":{width:2,height:3}
};
function measures(query) {
  const checks=[];
  const text=query.toLowerCase().replace(/(\d),(\d)/g,"$1.$2");
  const pattern=/(\d+(?:\.\d+)?)\s*-?\s*(mm|cm|m|metres?|meters?|ft|feet|foot|inches)\b/g;
  for(const m of text.matchAll(pattern)) {
    const after=text.slice(m.index+m[0].length).trimStart();
    const before=text.slice(0,m.index).trimEnd();
    const key=/^(rise|up|climb|elevation)\b/.test(after) || /\b(rise|climb|ascend|up|down)( of)?$/.test(before) ? "rise" :
      /^(high|tall|height|headroom)\b/.test(after) || /\b(height|headroom)( of)?$/.test(before) ? "height" : "width";
    const scale=({mm:.001,cm:.01,ft:.3048,foot:.3048,feet:.3048,inches:.0254})[m[2]] || 1;
    const amount=Number(m[1])*scale;
    const relation=/(at least|minimum|min|no less than)$/.test(before) ? "min" :
      /(at most|maximum|max|no more than)$/.test(before) ? "max" : "exact";
    checks.push(id=>{
      const v=fit[id]?.[key];
      if (v===undefined) return false;
      if (relation==="min") return v>=amount;
      if (relation==="max") return v<=amount;
      return Math.abs(v-amount)<1e-6;
    });
  }
  return checks;
}

function findTasks(query) {
  if (typeof query !== "string") return [];
  const checks=measures(query);
  const positive=[], excluded=[];
  let negative=false;
  for (const token of tokens(query.replace(/no (more|less) than/gi,""))) {
    if (["without","no","not","except","exclude","excluding","avoid"].includes(token)) {
      negative=true;
    } else if (["but","with","instead"].includes(token)) {
      negative=false;
    } else if (!filler.has(token)) {
      (negative ? excluded : positive).push(aliases.get(token) || token);
    }
  }
  const wanted=unique(positive).filter(w=>postings.has(w));
  if (!wanted.length) return [];
  const key=tokens(query).join("-");
  // A rare request such as a change of level should outweigh a broad adjective
  // such as "safe", which occurs across several unrelated jobs.
  const evidence = w=>Math.log2(1+tasks.length/postings.get(w).length);
  const anchorWords = wanted.filter(w=>postings.get(w).length<=2);
  const results=[];
  const candidates=new Set(wanted.flatMap(w=>postings.get(w)));
  let strongest=0;
  for (const {t,phrases,purposes,parts,ids} of candidates) {
    const matches=wanted.filter(w=>purposes.has(w) || parts.has(w));
    // Determine intent strength before applying constraints. Removing the best
    // answer must not promote a one-word coincidence to a confident match.
    strongest=Math.max(strongest,matches.length);
    if (!checks.every(check=>check(t.id))) continue;
    if (anchorWords.length && !anchorWords.some(w=>matches.includes(w))) continue;
    if (excluded.some(w=>parts.has(w) || purposes.has(w))) continue;
    let best=0;
    for (const phrase of phrases) {
      const hits=phrase.filter(w=>wanted.includes(w)).length;
      if (hits) best=Math.max(best, hits*hits / phrase.length + (hits===wanted.length && hits===phrase.length ? 2 : 0));
    }
    const exact = t.id===key || ids.includes(key);
    const score=matches.reduce((v,w)=>v+2+evidence(w),0) +
      matches.filter(w=>purposes.has(w)).length + best + (exact ? 12 : 0);
    results.push({t,score,hits:matches.length});
  }
  results.sort((a,b)=>b.score-a.score || a.t.placements.length-b.t.placements.length || a.t.id.localeCompare(b.t.id));
  const minHits = Math.max(1, Math.ceil(strongest*2/3));
  return results.filter(r=>r.hits>=minHits).map(r=>r.t);
}

return {tasks,findTasks,words}
})()
