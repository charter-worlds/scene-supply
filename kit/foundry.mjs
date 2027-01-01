import { X, Y, Z, mul, tau, noise } from "./mesh.mjs";

const down=mul(Y,-1), back=mul(Z,-1);
const foot = mark => mark("foot","mount",[0,0,0],down);

function bell(m,mark,solid) {
  // The origin is the centre of the gudgeon eye. The inner wall returns to
  // the shoulder so the lip and dark cavity remain visible from the galleries.
  m.hoop("bronze",[0,0,0],Z,.10,.033,32);
  m.turn("patina",[0,0,0],Y,[[-.217,.16],[-.172,.144,"brass"],[-.158,.114],
    [-.147,.083,"bronze"],[-.094,.062]],28);
  for(const s of [-1,1]) {
    m.rod("bronze",[s*.179,-.23,0],[s*.082,-.04,0],.029);
    m.rod("patina",[0,-.23,s*.138],[0,-.105,0],.031);
  }
  const casting=[
    [-1.235,.591,"brass"],[-1.218,.609,"bronze"],[-1.177,.601],
    [-1.109,.535,"patina"],[-1.049,.486],[-.973,.448,"bronze"],
    [-.952,.439],[-.826,.395],[-.62,.349,"patina"],[-.47,.330],
    [-.37,.319,"verdigris"],[-.323,.303,"bronze"],[-.276,.274],
    [-.243,.227],[-.216,.167],[-.20,.106,"iron"],[-.218,.053],
    [-.28,.064],[-.307,.184],[-.351,.235],[-.44,.258],[-.67,.288],
    [-.917,.345],[-1.033,.397],[-1.172,.479,"bronze"],[-1.235,.515],[-1.235,.591]
  ];
  m.turn("bronze",[0,0,0],Y,casting,48,false);
  for(const [y,r,w] of [[-1.181,.60,.011],[-.985,.453,.013],[-.93,.434,.009],
    [-.463,.329,.013],[-.407,.325,.009]])m.hoop("brass",[0,y,0],Y,r,w,48);

  // Raised lozenges and differently sized rivet bosses cast into the waist.
  const rand=noise(4527);
  for(let i=0;i<14;i++) {
    const a=tau*i/14, c=Math.cos(a),s=Math.sin(a);
    const v=(r,y,d)=>[r*c-d*s,y,r*s+d*c];
    const normal=[c,0,s];
    const pts=[v(.344,-.56,0),v(.366,-.703,.058),v(.409,-.846,0),v(.366,-.703,-.058)];
    for(let j=0;j<4;j++)
      m.beam(i%2?"bronze":"patina",pts[j],pts[(j+1)%4],.018,.021,.003,normal);
    m.stud(v(.369,-.705,0),normal,.019+rand()*.01,i%3?"brass":"verdigris");
  }
  m.turn("iron",[0,0,0],Y,[[-1.366,.034],[-1.35,.048],[-1.306,.042],
    [-1.283,.077],[-1.243,.095],[-1.191,.083],[-1.161,.032],
    [-.382,.026],[-.321,.047],[-.289,.092],[-.249,.085]],20);
  // Three stepped guards approximate the flare without a full-height 1.2 m box.
  solid([0,-1.125,0],[1.218,.22,1.218]);
  solid([0,-.813,0],[.87,.404,.87]);
  solid([0,-.411,0],[.695,.40,.695]);
  solid([0,-.04,0],[.23,.346,.09]);
  solid([0,-1.30,0],[.17,.132,.17]);
  mark("crown","suspension",[0,0,0],Y);
  mark("lip","socket",[0,-1.216,.608],Z);
  mark("clapper","socket",[0,-1.366,0],down);
}

function yoke(m,mark,solid,combined) {
  for(const sign of [-1,1]) {
    const x=.823*sign;
    m.box("basalt",[x,.112,0],[.35,.224,.805],.02,"chip");
    m.box("bronze",[x,.25,0],[.279,.104,.38],.011,"brass");
    if (combined) {
      // octagonal upright, flared hand-cut shoes and bearing blocks
      m.turn("heartwood",[x,0,0],Y,[[.21,.126],[.46,.132,"oak"],[.60,.115],[.88,.108,"heartwood"],[1.44,.105],[1.84,.124,"oak"],[1.92,.137],[2.27,.134]],8)
      m.box("oak",[x,2.14,0],[.269,.284,.259],.035,"honey")
      m.box("iron",[x,1.86,0],[.275,.061,.279],.018)
      for(const side of [-1,1]){
        m.rod("iron",[x+.065*sign,.529,.091*side],[x+.065*sign,1.86,.091*side],.019)
        m.stud([x,2.122,.133*side],mul(Z,side),.047,"bronze")
      }
    } else {
      m.box("heartwood",[x,1.261,0],[.206,2.102,.237],.013,"oak");
    }
    for(const side of [-1,1]) {
      m.beam("oak",[x,.24,side*.326],[x,1.025,side*.095],.108,.123,.009,X);
      m.box("iron",[x,.302,side*.313],[.146,.174,.118],.006);
      m.stud([x,.316,side*.372],mul(Z,side),.021,"steel");
    }
    for(const y of [.92,1.969,2.279]) {
      m.box("patina",[x,y,0],[.238,.109,.269],.008,"verdigris");
      m.stud([x,y,.135],Z,.024,"brass");
      m.stud([x,y,-.135],back,.024,"brass");
    }
    m.beam("oak",[x,1.768,0],[.493*sign,2.287,0],.116,.178,.009);
    solid([x,.112,0],[.35,.224,.805]);
    solid([x,1.259,0],[.238,2.07,.27]);
  }
  if (combined) {
    m.prism("oak",[[-.994,2.338],[-.76,2.244],[.76,2.244],[.994,2.338],[.994,2.399],[.622,2.455],[0,2.484],[-.622,2.455],[-.994,2.399]],-.137,.137,"z",.018,"honey")
    for (const side of [-1,1]){
      m.beam("iron",[0,2.476,0],[side*.99,2.409,0],.038,.307,.007)
      m.prism("heartwood",[[side*.794,1.85],[side*.752,1.89],[side*.609,2.078],[side*.412,2.176],[side*.252,2.244],[side*.794,2.319]],-.116,.116,"z",.014,"oak")
      m.beam("bronze",[side*.77,1.898,.124],[side*.406,2.24,.124],.047,.042,.009)
    }
  } else {
    m.box("oak",[0,2.359,0],[1.991,.231,.265],.015,"honey");
    m.box("iron",[0,2.477,0],[1.99,.038,.282],.006);
  }
  for(const s of [-1,1]) {
    m.box("bronze",[0,2.276,.109*s],[.149,.426,.054],.006,"brass");
    m.stud([0,2.338,.137*s],mul(Z,s),.03,"iron");
  }
  m.turn("steel",[0,2.09,0],Z,[[-.18,.048],[-.143,.048],[-.141,.037],[.14,.037],
    [.143,.055],[.181,.055]],16);
  solid([0,2.37,0],[1.99,.252,.282]);
  foot(mark);
  mark("axle","suspension",[0,2.09,0],down);
  mark("pin","hinge",[0,2.09,.181],Z);
}

// A single wound length of hemp. Build rings in the helix's normal plane so
// tangent changes leave no gaps, butt caps or hard kinks between segments.
function coil(m) {
  const turns=14, steps=turns*24, sides=8, radius=.204, wire=.0178;
  const slope=.526/(turns*tau), length=Math.hypot(radius,slope);
  let prior, priorNormals;
  for(let i=0;i<=steps;i++) {
    const a=tau*i/24, c=Math.cos(a), s=Math.sin(a);
    const p=[-.263+.526*i/steps,.733+radius*c,radius*s];
    const ring=[], normals=[];
    for(let j=0;j<sides;j++) {
      const angle=tau*j/sides, f=Math.cos(angle), g=Math.sin(angle)/length;
      const n=[-radius*g,c*f-s*slope*g,s*f+c*slope*g];
      normals.push(n);
      ring.push(p.map((v,k)=>v+wire*n[k]));
    }
    if(!i) m.face("rope",ring,[0,0,-1]);
    else for(let j=0;j<sides;j++) {
      const k=(j+1)%sides;
      m.polygon("rope",[prior[j],prior[k],ring[k],ring[j]],
        [priorNormals[j],priorNormals[k],normals[k],normals[j]]);
    }
    prior=ring;
    priorNormals=normals;
  }
  m.face("rope",prior,Z);
}

function winch(m,mark,solid) {
  // Timber bed and paired bearings leave the sides and crank legible in silhouette.
  for(const x of [-.468,.468]) {
    m.box("heartwood",[x,.091,0],[.185,.182,1.009],.013,"honey");
    for(const side of [-1,1]) {
      m.beam("oak",[x,.136,.39*side],[x,.735,.043*side],.134,.143,.009,X);
      m.box("patina",[x,.16,.41*side],[.205,.127,.139],.005,"verdigris");
      m.stud([x,.225,.415*side],Y,.021);
    }
    m.box("iron",[x,.677,0],[.16,.143,.313],.013);
    m.turn("bronze",[x,.733,0],X,[[-.105,.083],[-.09,.109],[.09,.109],[.105,.083]],20);
    solid([x,.091,0],[.189,.182,1.009]);
    solid([x,.483,0],[.177,.602,.536]);
  }
  for(const z of [-.34,.34])m.box("oak",[0,.09,z],[1.152,.11,.128],.012);
  m.rod("iron",[-.628,.733,0],[.729,.733,0],.058,24);
  m.turn("heartwood",[0,.733,0],X,[[-.345,.19],[.345,.19]],28);
  for(const s of [-1,1]) {
    const x=.322*s;
    m.turn("patina",[x,.733,0],X,[[-.036,.255,"bronze"],[-.03,.295,"brass"],
      [-.017,.312,"patina"],[.018,.312,"brass"],[.03,.295,"bronze"],[.036,.255]],32);
    for(let i=0;i<10;i++) {
      const a=tau*i/10;
      m.stud([x+.036*s,.733+.235*Math.cos(a),.235*Math.sin(a)],mul(X,s),.017);
    }
  }
  // A continuous helix with a tangent lead leaving the final turn toward +Z.
  coil(m);
  m.rod("rope",[.263,.937,-.003],[.263,.913,.462],.0178,10);
  m.rod("iron",[.263,.136,.438],[.263,.869,.438],.028,10);
  m.hoop("bronze",[.263,.914,.441],Z,.051,.014);
  m.box("iron",[.263,.126,.397],[.132,.111,.171],.007);
  m.box("heartwood",[0,.085,.433],[1.063,.117,.095],.006);

  // Exposed brake ratchet, pawl and a single eccentric crank.
  const center=[.629,.733,0];
  m.turn("bronze",center,X,[[-.041,.218],[.041,.218]],32);
  for(let i=0;i<18;i++) {
    const a=tau*i/18;
    const p=(r,theta)=>[.733+r*Math.cos(theta),r*Math.sin(theta)];
    m.prism("brass",[p(.203,a),p(.258,a+.046),p(.252,a+.18),p(.203,a+.29)],.601,.659,"x");
  }
  m.beam("steel",[.632,.524,.113],[.632,.385,.322],.056,.075,.005,X);
  m.rod("iron",[.432,.385,.322],[.683,.385,.322],.038);
  m.beam("patina",[.704,.733,0],[.704,.958,-.196],.069,.062,.008,X);
  m.rod("steel",[.665,.733,0],[.758,.733,0],.052);
  m.turn("oak",[.693,.958,-.196],X,[[0,.035,"brass"],[.047,.044],[.065,.036],
    [.195,.036,"bronze"],[.205,.045],[.234,.045]],14);
  solid([.015,.733,0],[1.45,.624,.624]);
  solid([.81,.958,-.196],[.234,.09,.09]);
  solid([0,.093,0],[1.153,.139,.814]);
  foot(mark);
  mark("lead","socket",[.263,.913,.462],Z);
  mark("crank","socket",[.927,.958,-.196],X);
  mark("axle","hinge",[-.628,.733,0],mul(X,-1));
}

export function foundry(make,combined=false) {
  make("winding-drum","Brake and winding drum","machine",["winch","hemp","ratchet"],"iron",winch);
  make("sounding-bell","River warning bell","prop",["bell","hanging","hollow"],"bronze",bell);
  make("bell-yoke","Proof frame and axle","machine",["timber","suspension"],"oak",(...args)=>yoke(...args,combined));
}
