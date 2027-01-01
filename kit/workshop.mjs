// River Ward, yard and repair shop. Keep load-bearing planes at round dimensions.
import {X,Y,Z,mul,noise,tau} from "./mesh.mjs";

const down=mul(Y,-1), north=mul(Z,-1), west=mul(X,-1);
const foot = mark => mark("foot","mount",[0,0,0],down);
const both=[-1,1];
const plank=["oak","heartwood","oak","honey","oak"];

// The two end frames are through-tenoned. A single stretcher leaves knee space.
function bench(m,mark,solid,combined) {
  for (const s of both) {
    const x=.69*s;
    for (const d of both) {
      const z=.277*d;
      if (combined) {
        m.turn("heartwood",[x,0,z],Y,[[.03,.073],[.201,.079],[.26,.065,"oak"],[.41,.056],[.55,.067],[.69,.079],[.795,.072]],8)
        for(const y of [.283,.555])m.turn("iron",[x,y,z],Y,[[-.016,.072],[.016,.072]],8)
      } else {
        m.box("heartwood",[x,.405,z],[.118,.81,.118],.007,"oak");
      }
      m.box("iron",[x,.054,z],[.13,.108,.13],.005,"steel");
      m.stud([x,.064,z+.065*d],mul(Z,d),.012);
      m.beam("oak",[x,.422,z],[x-.31*s,.766,z],.082,.085,.005);
      solid([x,.39,z],[.13,.78,.13]);
    }
    for(const y of [.2,.745])m.box("oak",[x,y,0],[.102,.093,.69],.005,"honey");
    m.box("honey",[x+.072*s,.20,0],[.026,.165,.04],.004);
    solid([x,.20,0],[.102,.093,.66]);
    for(const d of both) {
      m.box("bronze",[x,.737,d*.363],[.155,.119,.022],.004,"brass");
      for(const dx of [-.048,.048])m.stud([x+dx,.737,d*.374],mul(Z,d),.012,"iron");
    }
  }
  m.box("heartwood",[0,.2,0],[1.61,.078,.08],.004);
  solid([0,.20,0],[1.61,.078,.08]);
  for(const d of both)m.box("heartwood",[0,.736,d*.32],[1.64,.114,.072],.006);
  solid([0,.737,0],[1.64,.114,.712]);
  // Four glued boards and end caps. All scratches are on the vertical surfaces.
  for (let i=0;i<4;i++)m.box(plank[i],[0,.834,(i-1.5)*.19],[1.574,.092,.188],.003,"honey");
  for (const s of both) {
    m.box("heartwood",[s*.834,.834,0],[.092,.092,.76],.004,"oak");
    for (const z of [-.29,0,.29])m.stud([s*.88,.834,z],mul(X,s),.014,"bronze");
  }
  for (let i=0;i<13;i++) {
    const x=-.3+i*.05;
    m.box("pitch",[x,i%3?.849:.84,.3802],[.003,i%3?.022:.04,.001]);
  }
  solid([0,.834,0],[1.76,.092,.76]);
  foot(mark);
  mark("worktop","mount",[0,.88,0],Y);
  mark("vise","mount",[-.48,.88,.16],Y);
  mark("lamp","mount",[.55,.88,-.115],Y);
}

function vise(m,mark,solid) {
  // Separate jaw plates leave a visible throat. The screw comes out toward the operator.
  m.turn("iron",[0,0,0],Y,[[0,.151],[.021,.151,"steel"],[.028,.128],[.05,.114]],24);
  for(const s of both)for(const d of both)m.stud([s*.097,.023,d*.078],Y,.014);
  m.box("patina",[0,.095,.024],[.129,.099,.28],.012,"verdigris");
  m.box("steel",[0,.102,.109],[.092,.056,.228],.004);
  for (const d of both) {
    const z=.094*d+.029;
    m.prism("patina",[[.105,z-.037],[.105,z+.037],[.206,z+.048],[.206,z-.048]],
      -.087,.087,"x",.008,"verdigris");
    m.box("steel",[0,.208,z],[.218,.039,.086],.004);
    m.box("iron",[0,.205,z-.046*d],[.215,.045,.009],.002);
    for (const x of [-.069,.069])m.stud([x,.207,z+.043*d],mul(Z,d),.01,"iron");
  }
  m.turn("bronze",[0,.103,0],Z,[[.152,.042],[.182,.042,"brass"],[.19,.031],[.247,.031]],14);
  m.rod("steel",[-.154,.103,.222],[.117,.103,.222],.009,12);
  for (const x of [-.154,.117])m.turn("brass",[x,.103,.222],X,[[-.012,.014],[0,.019],[.012,.014]],10);
  solid([0,.073,.033],[.302,.146,.368]);
  for(const z of [-.065,.123])solid([0,.186,z],[.218,.083,.10]);
  foot(mark);
  mark("jaw","socket",[0,.215,.029],Y);
  mark("handle","socket",[0,.103,.247],Z);
}

function stool(m,mark,solid) {
  m.turn("oak",[0,0,0],Y,[[.389,.149],[.4,.181,"heartwood"],[.41,.196],
    [.445,.196,"honey"],[.452,.184]],28);
  for(let i=0;i<3;i++) {
    const a=tau*i/3, c=Math.cos(a),s=Math.sin(a);
    m.rod("heartwood",[.167*c,.025,.167*s],[.114*c,.407,.114*s],.026);
    m.turn("bronze",[.167*c,0,.167*s],Y,[[0,.031],[.033,.031],[.05,.028]],12);
    m.turn("pitch",[.108*c,0,.108*s],Y,[[.449,.014],[.4525,.014]],10);
  }
  m.hoop("patina",[0,.166,0],Y,.15,.012);
  solid([0,.226,0],[.36,.452,.36]);
  foot(mark);
  mark("seat","mount",[0,.452,0],Y);
}

function anvil(m,mark,solid) {
  // An end-grain block under a forged waist. The steel beak tapers left.
  m.turn("heartwood",[0,0,0],Y,[[0,.276],[.09,.267],[.47,.237],[.52,.243]],14);
  for(const [y,r] of [[.065,.273],[.444,.246]]) {
    m.turn("iron",[0,y,0],Y,[[-.032,r],[-.025,r+.006],[.025,r+.006],[.032,r]],14);
    for(let i=0;i<7;i++){
      const a=i*tau/7,d=[Math.cos(a),0,Math.sin(a)];
      m.stud([d[0]*r,y,d[2]*r],d,.014,"bronze");
    }
  }
  m.box("iron",[0,.553,0],[.37,.067,.265],.012,"steel");
  m.prism("iron",[[-.156,.58],[.156,.58],[.086,.677],[-.086,.677]],-.105,.105,"z",.008,"steel");
  m.prism("iron",[[-.089,.674],[.089,.674],[.223,.781],[-.179,.781]],-.094,.094,"z",.008,"steel");
  m.turn("steel",[0,.802,0],X,[[-.467,.009],[-.424,.026],[-.302,.056],[-.168,.077]],16);
  m.box("iron",[.061,.795,0],[.484,.075,.179],.006,"steel");
  m.box("steel",[.061,.84,0],[.49,.034,.187],.004);
  for(const s of both)for(const d of both)m.stud([.133*s,.586,.096*d],Y,.019,"brass");
  solid([0,.26,0],[.515,.52,.515]);
  solid([0,.632,0],[.36,.225,.259]);
  solid([-.08,.80,0],[.773,.114,.187]);
  foot(mark);
  mark("strike","socket",[0,.857,0],Y);
  mark("horn","socket",[-.467,.802,0],west);
}

// Three skids leave two open fork channels. The top deck is exactly 150 mm high.
function pallet(m,mark,solid) {
  for(const x of [-.54,0,.54]) {
    m.box("heartwood",[x,.053,0],[.137,.106,.92],.006,"oak");
    solid([x,.053,0],[.137,.106,.92]);
    for(const d of both)m.box("iron",[x,.056,d*.457],[.135,.082,.008],.002);
  }
  for(let i=0;i<6;i++) {
    const z=(i-2.5)*.154;
    m.box(plank[i%5],[0,.128,z],[1.28,.044,.15],.004,"honey");
    for(const x of [-.543,0,.543])for(const dz of [-.041,.041])
      m.turn("iron",[x,0,z+dz],Y,[[.147,.009],[.1504,.008]],8);
  }
  solid([0,.128,0],[1.28,.044,.92]);
  foot(mark);
  mark("load","mount",[0,.15,0],Y);
  for(const s of both)mark(s<0?"left-fork":"right-fork","socket",[s*.27,.053,.46],Z);
}

function crate(m,mark,solid) {
  m.box("pitch",[0,.36,0],[.748,.685,.602],.004);
  for(let i=0;i<5;i++){
    const y=.079+i*.14;
    for (const d of both){
      m.box(plank[i],[0,y,d*.305],[.764,.136,.032],.003);
      m.box(plank[4-i],[d*.375,y,0],[.032,.136,.61],.003);
    }
    m.box(plank[i],[(i-2)*.156,.706,0],[.153,.037,.642],.003);
  }
  for (const s of both) {
    for (const d of both) {
      m.box("heartwood",[s*.37,.37,d*.299],[.08,.74,.082],.005,"oak");
      m.box("iron",[s*.285,.366,d*.323],[.046,.728,.015],.002,"steel");
      for (const y of [.072,.36,.665])m.stud([s*.285,y,d*.33],mul(Z,d),.012);
    }
    m.box("iron",[s*.285,.731,0],[.046,.018,.67],.002);
    m.beam("oak",[-.248*s,.05,.324*s],[.248*s,.68,.324*s],.079,.031,.003);
    m.box("bronze",[s*.395,.45,0],[.019,.124,.251],.006,"brass");
    m.box("pitch",[s*.405,.459,0],[.006,.05,.168],.002);
  }
  m.box("fireclay",[.126,.215,.326],[.144,.083,.015],.003);
  for (const x of [.096,.124,.152])m.box("honey",[x,.215,.334],[.008,.047,.003]);
  solid([0,.37,0],[.82,.74,.68]);
  foot(mark);
  mark("stack","mount",[0,.74,0],Y);
  mark("label","socket",[.126,.215,.336],Z);
}

function cask(m,mark,solid) {
  // Individual staves taper at both ends with dark caulk in the seams.
  const rings=[[0,.254],[.117,.281],[.382,.312],[.527,.312],[.8,.28],[.91,.254]];
  const vertex=([y,r],a)=>[r*Math.cos(a),y,r*Math.sin(a)];
  m.turn("pitch",[0,0,0],Y,rings.map(([h,r])=>[h,r-.008]),36);
  for(let i=0;i<18;i++) {
    const a=i*tau/18,b=a+tau/18,n=[Math.cos((a+b)/2),0,Math.sin((a+b)/2)];
    for(let j=1;j<rings.length;j++) {
      const p=rings[j-1],q=rings[j];
      m.face(plank[i%5],[vertex(p,a+.004),vertex(p,b-.004),vertex(q,b-.004),vertex(q,a+.004)],n);
    }
  }
  for(const [y,r,slope] of [[.066,.277,.006],[.274,.31,.003],[.634,.31,-.003],[.845,.278,-.006]]) {
    m.turn("iron",[0,y,0],Y,[[-.027,r-slope],[-.021,r-slope+.003,"steel"],[.021,r+slope+.003,"iron"],[.027,r+slope]],18);
    m.stud([0,y,r+.002],Z,.013);
  }
  m.turn("oak",[0,0,0],Y,[[.904,.242],[.916,.239]],18);
  for(const x of [-.148,-.05,.05,.148]){
    const h=Math.sqrt(.23**2-x*x);
    m.box("pitch",[x,.916,0],[.004,.001,2*h]);
  }
  m.turn("bronze",[.105,0,.097],Y,[[.914,.046],[.929,.046,"honey"],[.932,.036],[.95,.033]],14);
  solid([0,.458,0],[.608,.916,.608]);
  foot(mark);
  mark("bung","socket",[.105,.95,.097],Y);
}

function bollard(m,mark,solid) {
  m.box("basalt",[0,.06,0],[.716,.12,.5],.011,"chip");
  m.box("patina",[0,.14,0],[.622,.069,.413],.012,"verdigris");
  for(const s of both)for(const d of both)m.stud([s*.249,.174,d*.146],Y,.029,"steel");
  for(const s of both) {
    m.turn("bronze",[.139*s,0,0],Y,[[.17,.13],[.206,.126,"patina"],[.247,.092],
      [.429,.08,"bronze"],[.493,.119],[.524,.128,"brass"],[.539,.121],[.545,.087]],20);
    m.hoop("brass",[.139*s,.259,0],Y,.091,.007);
    solid([.139*s,.36,0],[.246,.37,.246]);
    mark(s<0?"left-bitt":"right-bitt","socket",[s*.139,.332,.091],Z);
  }
  solid([0,.087,0],[.716,.174,.50]);
  foot(mark);
}

function stairs(m,mark,solid) {
  const rand=noise(187);
  for(let i=0;i<6;i++) {
    const z=1-(i+.5)/3, h=(i+1)/6;
    m.box("basalt",[0,(h-.078)/2,z],[1.975,h-.078,1/3],.004,"grout");
    const seam=(i%2?1:-1)*(.19+rand()*.194);
    for(const [a,b] of [[-1,seam-.003],[seam+.003,1]]) {
      m.box(i%2?"shale":"slate",[(a+b)/2,h-.039,z],[b-a,.078,.332],.008,"chip");
    }
    for(const x of [-.815,.815]) {
      m.box("bronze",[x,h-.028,z+.165],[.202,.04,.003],.001,"brass");
      for(const dx of [-.072,.072])
        m.turn("iron",[x+dx,h-.028,z],Z,[[.164,.008],[1/6,.007]],8);
    }
    solid([0,h/2,z],[2,h,1/3]);
  }
  mark("bottom","edge",[0,0,1],Z);
  mark("top","edge",[0,1,-1],north);
  foot(mark);
}

function drain(m,mark,solid) {
  // A recessed culvert runs down the centre. Slots reveal the trough below.
  m.box("grout",[0,-.16,0],[2,.04,2],.003);
  for(const s of both) {
    const x=.623*s;
    for(let i=0;i<4;i++) {
      const z=-.75+i*.5;
      m.box(i%2?"slate":"shale",[x,-.079,z],[.754,.158,.493],.008,"chip");
    }
    m.box("patina",[s*.225,-.067,0],[.044,.133,2],.004,"verdigris");
    for(const z of [-.87,-.375,.375,.87])m.turn("brass",[s*.225,0,z],Y,[[-.005,.013],[0,.012]],8);
  }
  for(let i=0;i<26;i++) {
    const z=-1+(i+.5)/13;
    m.box("iron",[0,-.028,z],[.416,.056,.042],.004,"steel");
  }
  solid([0,-.09,0],[2,.18,2]);
  mark("centre","mount",[0,0,0],Y);
  mark("west","edge",[-1,0,0],west); mark("east","edge",[1,0,0],X);
  mark("north","edge",[0,0,-1],north); mark("south","edge",[0,0,1],Z);
  mark("outlet","socket",[0,-.092,1],Z);
}

export function workshop(make,combined=false) {
  make("fitters-bench","Fitter’s measuring bench","prop",["workbench","repair","table"],"oak",(...args)=>bench(...args,combined));
  make("bench-vise","Bronze screw vise","prop",["clamp","vice","grip"],"iron",vise);
  make("shop-stool","Three-legged shop stool","prop",["seat","tripod"],"oak",stool);
  make("smith-anvil","Smith’s stump anvil","prop",["smithing","forging","horn"],"steel",anvil);
  make("cargo-pallet","Fork-channel skid","prop",["pallet","loading","freight"],"oak",pallet);
  make("banded-crate","Banded goods crate","prop",["cargo","stackable","packing"],"oak",crate);
  make("water-cask","Cooper’s water cask","prop",["barrel","water","staves"],"oak",cask);
  make("mooring-bollard","Twin mooring bitts","prop",["mooring","dock","rope"],"bronze",bollard);
  make("stone-stair","Six quay steps","stair",["steps","rise","stone"],"stone",stairs);
  make("drain-floor","Culvert paving","floor",["drain","grate","runoff"],"stone",drain);
}
