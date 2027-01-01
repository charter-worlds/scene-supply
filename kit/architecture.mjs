import { X, Y, Z, mul, noise } from "./mesh.mjs";

const west=mul(X,-1), down=mul(Y,-1), north=mul(Z,-1);
const stone=["slate","basalt","shale","slate","ash","shale"];
const wood=["oak","heartwood","oak","honey","oak","heartwood"];

// Broken arrises cut from the outline. The corner cuts are asymmetric.
function cut(x0,y0,x1,y1,r,rand) {
  const chip=()=>r*(.32+rand()*.68);
  return [[x0+chip(),y0],[x1-chip(),y0],[x1,y0+chip()],[x1,y1-chip()],
    [x1-chip(),y1],[x0+chip(),y1],[x0,y1-chip()],[x0,y0+chip()]];
}

function floor(m,mark,solid,timber) {
  const rand=noise(timber?79:89);
  m.box(timber?"pitch":"grout",[0,-.117,0],[2,.126,2],.004);
  solid([0,-.09,0],[2,.18,2]);
  const rows=timber?9:4;
  for (let j=0;j<rows;j++) {
    const z=-1+j*2/rows;
    const ends=timber ? (j%3===1?[-1,.28,1]:[-1,1])
      : (j%2?[-1,-.54,.44,1]:[-1,-.03,1]);
    for (let i=1;i<ends.length;i++) {
      const lo=ends[i-1]+.005, hi=ends[i]-.005;
      const a=z+.005, b=z+2/rows-.005;
      const mat=timber?wood[(j+i)%6]:stone[(i*3+j)%6];
      const corner = timber ? .014 : .058;
      m.prism(mat,cut(lo,a,hi,b,corner,rand),-.069,-.001,"y",timber ? .004 : .009,timber?"honey":"chip");
      // Flush nail heads and stone ties set the contact plane at zero.
      if (timber) {
        for (const end of [lo+.046,hi-.046]) for (const edge of [a+.044,b-.044])
          m.turn("iron",[end,0,edge],Y,[[-.006,.011],[0,.009]],8);
        for(let n=0;n<4;n++) {
          const s=lo+.09+rand()*(hi-lo-.22), t=Math.min(hi-.08,s+.11+rand()*.24);
          const v=a+.03+rand()*(b-a-.06);
          m.face(n%2?"pitch":"honey",[[s,-.00035,v],[t,-.00035,v+.004],[s+.048,-.00035,v+.007]],Y);
        }
      } else if ((j+i)%2===0) {
        const x=(lo+hi)/2, zc=(a+b)/2;
        // A thin split quartz vein with a single fork.
        m.face("chip",[[x-.144,-.0004,zc+.045],[x+.03,-.0004,zc-.013],[x+.02,-.0004,zc-.004]],Y);
        m.face("chip",[[x+.02,-.0004,zc-.004],[x+.03,-.0004,zc-.013],[x+.108,-.0004,zc+.018]],Y);
        m.face("basalt",[[x+.03,-.0004,zc-.013],[x+.06,-.0004,zc-.076],[x+.037,-.0004,zc-.011]],Y);
      }
    }
  }
  if (!timber) {
    for (const z of [-.75,.25]) {
      for (const s of [-1,1]) {
        const p=-.03+s*.115;
        m.prism("bronze",[[-.03,z-.018],[p,z-.037],[p,z+.037],[-.03,z+.018]],-.016,0,"y",.002,"brass");
      }
    }
  }
  mark("west","edge",[-1,0,0],west); mark("east","edge",[1,0,0],X);
  mark("north","edge",[0,0,-1],north); mark("south","edge",[0,0,1],Z);
  mark("centre","mount",[0,0,0],Y);
}

function wallMarks(mark) {
  mark("west","edge",[-1,0,0],west); mark("east","edge",[1,0,0],X);
  mark("foot","mount",[0,0,0],down); mark("head","edge",[0,3,0],Y);
}

function masonry(m,mark,solid,vent) {
  const rand=noise(vent?28:37);
  m.box("grout",[0,1.5,-.01],[2,3,.32],.005);
  const courses=[0,.22,.60,.98,1.36,1.74,2.12,2.5,2.79,3];
  for(let j=0;j<courses.length-1;j++) {
    const a=courses[j]+.006,b=courses[j+1]-.006;
    const joints=j===0||j===8?[-1,0,1]:j%2?[-1,-.49,.47,1]:[-1,-.08,1];
    for(let k=1;k<joints.length;k++) {
      const plinth=j===0||j===8;
      const outline=cut(joints[k-1]+.005,a,joints[k]-.005,b,plinth ? .02 : .039,rand);
      m.prism(plinth?"basalt":stone[(k+3*j+Math.floor(4*rand()))%6],
        outline,-.20,plinth ? .225 : .179+.018*rand(),"z",.012,plinth?"chip":"arris");
    }
  }
  for(const y of [.24,2.765]) {
    m.box("bronze",[0,y,.211],[1.994,.037,.05],.006,"brass");
    for(const x of [-.87,-.39,.39,.87])m.stud([x,y,.236],Z,.011);
  }
  if(vent) {
    // Wall-mounted fume register, with a soot recess and canted shutters.
    m.box("iron",[0,1.58,.211],[1.51,1.32,.049],.015);
    m.box("ember",[0,1.58,.239],[1.28,1.04,.012]);
    for(let j=0;j<8;j++) {
      const y=1.102+.134*j;
      m.prism(j%3?"patina":"bronze",[[y-.019,.253],[y+.009,.249],[y+.096,.292],[y+.068,.296]],
        -.66,.66,"x",.004,"brass");
    }
    for(const x of [-.686,0,.686]) {
      m.box("bronze",[x,1.58,.293],[x===0 ? .05 : .096,1.24,.074],.009,"brass");
      for(const y of [1.08,1.58,2.08])m.stud([x,y,.330]);
    }
    for(const y of [.995,2.165])m.box("patina",[0,y,.288],[1.51,.095,.103],.012,"verdigris");
    m.box("basalt",[0,.895,.239],[1.62,.096,.226],.015,"arris");
    solid([0,1.545,.275],[1.62,1.40,.15]);
    mark("register","mount",[0,1.58,.33],Z);
  } else {
    // Iron dog cramps stitch two diagonal joints. A cast wave is the ward's mark.
    for(const [x,y] of [[-.49,.60],[.47,2.12]]) {
      m.box("iron",[x,y,.202],[.32,.068,.035],.007);
      for (const d of [-.112,.112])m.stud([x+d,y,.22],Z,.018,"bronze");
    }
    m.prism("bronze",[[-.205,1.55],[0,1.335],[.205,1.55],[0,1.765]],.186,.239,"z",.014,"brass");
    m.prism("patina",[[-.155,1.55],[0,1.39],[.155,1.55],[0,1.71]],.238,.246);
    for(const y of [1.518,1.573]) {
      m.beam("brass",[-.094,y,.251],[0,y+.03,.251],.018,.013);
      m.beam("brass",[0,y+.03,.251],[.094,y,.251],.018,.013);
    }
    mark("badge","mount",[0,1.55,.258],Z);
  }
  solid([0,1.5,0],[2,3,.4]);
  wallMarks(mark);
}

const spring=2.02, radius=.68, pivot=.66;
const arc=(r,a)=>[r*Math.cos(a),spring+r*Math.sin(a)];
const height=(r,x)=>spring+Math.sqrt(Math.max(0,r*r-x*x));
const hingeLevels=[.38,1.64];

function arch(m,mark,solid) {
  const rand=noise(401);
  for(const side of [-1,1]) {
    const x=.84*side;
    m.box("grout",[x,spring/2,0],[.30,spring,.342]);
    for(let j=0;j<6;j++) {
      const a=spring*j/6,b=spring*(j+1)/6;
      m.prism(j%2?"ash":"limestone",cut(x-.16,a+.003,x+.16,b-.003,.018,rand),
        -.2,.2,"z",.008,"arris");
    }
    for(const y of [.115,1.945])
      m.box("basalt",[x,y,0],[.32,.124,.472],.011,"chip");
    m.box("basalt",[side*.955,2.51,0],[.09,.98,.4],.004);
    solid([x,1.5,0],[.32,3,.40]);
  }
  // Individually cut voussoirs and matching solid spandrels above the ring.
  const count=17;
  for(let i=0;i<count;i++) {
    const a=i*Math.PI/count,b=(i+1)*Math.PI/count;
    const key=i===8;
    // Recessed mortar behind each open joint, kept out of the passage.
    m.prism("grout",[arc(.688,a),arc(.92,a),arc(.92,b),arc(.688,b)],-.166,.166);
    m.prism(key?"limestone":i%2?"ash":"arris",
      [arc(radius,a+.002),arc(.91,a+.002),arc(.91,b-.002),arc(radius,b-.002)],
      -.2,key ? .239 : .205,"z",.006,"limestone");
    const left=arc(.91,b),right=arc(.91,a);
    m.prism(stone[i%6],[left,right,[right[0],3],[left[0],3]],-.196,.18,"z",.004);
  }
  m.box("patina",[0,2.814,.242],[.087,.135,.018],.007,"verdigris");
  m.stud([0,2.813,.251]);
  // An inscribed opening in the curved head, with a small chord allowance.
  for(let i=0;i<24;i++) {
    const w=2*radius/24, x=-radius+(i+.5)*w;
    const h=Math.max(spring,height(radius,Math.abs(x)+w/2)-.004);
    solid([x,(h+3)/2,0],[w,3-h,.4]);
  }
  for(const y of hingeLevels) {
    m.box("iron",[-.835,y,.222],[.279,.13,.059],.009);
    m.box("bronze",[-.736,y-.066,.29],[.16,.048,.113],.005);
    for(const x of [-.935,-.78])m.stud([x,y,.252]);
    mark(y<1?"lower-hinge":"upper-hinge","hinge",[-pivot,y,.33],X);
  }
  mark("threshold","edge",[0,0,.2],Z);
  wallMarks(mark);
}

function door(m,mark,solid) {
  const r=.638, width=2*r/9;
  for(let i=0;i<9;i++) {
    const x=-r+i*width, a=x+.002,b=x+width-.002,j=pivot;
    const mid=(a+b)/2;
    m.prism(wood[i%6],[[j+a,.022],[j+b,.022],[j+b,height(r,b)],[j+mid,height(r,mid)],[j+a,height(r,a)]],
      -.112,-.034,"z",.004,"honey");
  }
  // Use the same X boundaries as the arch so the top boxes cannot catch the head.
  for(let i=0;i<24;i++) {
    const a=Math.max(-r,-radius+2*radius*i/24), b=Math.min(r,-radius+2*radius*(i+1)/24);
    const h=height(r,Math.max(Math.abs(a),Math.abs(b)));
    solid([pivot+(a+b)/2,(h+.022)/2,-.073],[b-a,h-.022,.078]);
  }
  for(const y of hingeLevels) {
    m.turn("bronze",[0,y,0],Y,[[-.095,.025],[-.085,.034],[-.069,.034],[-.062,.028],
      [.065,.028],[.073,.034],[.095,.034],[.105,.019]],16);
    m.prism("iron",[[.012,y-.049],[.95,y-.049],[1.19,y],[.95,y+.049],[.012,y+.049]],
      -.04,.006,"z",.004,"steel");
    for(const x of [.115,.335,.612,.89,1.026])m.stud([x,y,.006]);
    m.box("heartwood",[.66,y,-.127],[1.226,.118,.041],.007,"oak");
    mark(y<1?"lower-hinge":"upper-hinge","hinge",[0,y,0],west);
  }
  m.beam("oak",[.112,.464,-.131],[1.216,1.565,-.131],.103,.036,.006);
  m.box("patina",[1.12,1.05,-.024],[.146,.229,.034],.012,"brass");
  m.stud([1.12,1.115,-.005],Z,.026);
  m.hoop("brass",[1.12,1.043,.008],Z,.069,.011);
  mark("pull","socket",[1.12,1.04,.02],Z);
}

export function architecture(make) {
  make("slate-floor","Split slate paving","floor",["stone","paving"],"slate",(...args)=>floor(...args,false));
  make("oak-floor","Riveted oak walk","floor",["timber","planks"],"oak",(...args)=>floor(...args,true));
  make("forge-wall","Bonded forge wall","wall",["stone","masonry"],"stone",(...args)=>masonry(...args,false));
  make("vent-wall","Hot flue register","wall",["stone","vent","hot"],"stone",(...args)=>masonry(...args,true));
  make("arch-doorway","Open bell arch","doorway",["stone","arch","open"],"stone",arch);
  make("oak-door","Left-hand ward door","doorway",["timber","hinged"],"oak",door);
}
