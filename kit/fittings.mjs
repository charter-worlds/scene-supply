import { X, Y, Z, mul, tau } from "./mesh.mjs";

const down=mul(Y,-1);
const foot = mark => mark("foot","mount",[0,0,0],down);

function post(m,mark,solid) {
  m.box("basalt",[0,.065,0],[.294,.13,.294],.016,"chip");
  m.box("bronze",[0,.15,0],[.222,.052,.222],.009,"brass");
  for(const x of [-.084,.084])for(const z of [-.084,.084])m.stud([x,.176,z],Y,.014,"steel");
  m.turn("patina",[0,0,0],Y,[
    [.17,.093,"bronze"],[.205,.094],[.25,.068],[.43,.062],[.78,.05],
    [.914,.066,"bronze"],[1.013,.072],[1.04,.094],[1.065,.094,"brass"],[1.077,.066]
  ],12);
  m.turn("brass",[0,1.077,0],Y,[[0,.051],[.047,.05],[.081,.013]],8);
  for(const y of [.32,.95]) {
    m.box("bronze",[0,y,0],[.18,.101,.18],.009,"brass");
    for(const [key,n] of [["north",mul(Z,-1)],["south",Z],["west",mul(X,-1)],["east",X]]) {
      const at=[n[0]*.09,y,n[2]*.09];
      mark(key+(y<.5?"-low":"-high"),"socket",at,n);
    }
  }
  solid([0,.085,0],[.294,.17,.294]);
  solid([0,.66,0],[.18,.98,.18]);
  foot(mark);
}

function rail(m,mark,solid) {
  // Origin is halfway along the lower rail. A post bears one socket on each face.
  for(const y of [0,.63]) {
    const top=y>0;
    m.box(top?"bronze":"iron",[0,y,0],[1.82,.074,top ? .086 : .055],.009,top?"brass":"steel");
    if (top)m.box("honey",[0,y+.048,0],[1.792,.029,.088],.008);
    for(const side of [-1,1]) {
      m.box("patina",[side*.853,y,0],[.114,.092,.102],.007,"verdigris");
      m.stud([side*.862,y,.051],Z,.014);
      mark((side<0?"west":"east")+(top?"-high":"-low"),"socket",[side*.91,y,0],mul(X,side));
    }
  }
  for(const x of [-.745,-.43,0,.43,.745]) {
    m.box("patina",[x,.315,0],[.034,.57,.036],.005);
    for(const y of [.077,.555])m.box("bronze",[x,y,0],[.055,.06,.048],.004);
  }
  for(const x of [-.43,.43]) {
    // Cast lozenges repeat the maker's seal on the stonework.
    const points=[[x-.197,.315,0],[x,.067,0],[x+.197,.315,0],[x,.563,0]];
    points.forEach((p,i)=>m.beam("bronze",p,points[(i+1)%4],.022,.028,.003));
    m.turn("brass",[x,.315,0],Z,[[-.03,.036],[0,.048],[.03,.036]],10);
  }
  solid([0,.323,0],[1.82,.74,.104]);
}

function lamp(m,mark,solid) {
  m.turn("bronze",[0,0,0],Y,[[0,.194],[.019,.201],[.055,.194,"patina"],
    [.088,.14],[.113,.14,"brass"],[.13,.162],[.145,.162]],12);
  m.turn("amber",[0,0,0],Y,[[.139,.118],[.17,.132],[.42,.15],[.458,.13]],8);
  for(let i=0;i<8;i++) {
    const a=tau*i/8, c=Math.cos(a),s=Math.sin(a);
    m.rod("iron",[.133*c,.123,.133*s],[.159*c,.465,.159*s],.012,8);
    m.stud([.158*c,.47,.158*s],[c,0,s],.011);
  }
  m.hoop("bronze",[0,.227,0],Y,.139,.008);
  m.hoop("bronze",[0,.383,0],Y,.149,.007);
  m.turn("patina",[0,0,0],Y,[[.445,.163,"bronze"],[.474,.175,"brass"],[.49,.202],
    [.505,.194],[.578,.093,"verdigris"],[.583,.062,"iron"],[.622,.061],[.647,.04]],12);
  for(let i=0;i<6;i++) {
    const a=tau*i/6;
    m.box("brass",[.058*Math.cos(a),.601,.058*Math.sin(a)],[.015,.039,.015],.003);
  }
  m.hoop("bronze",[0,.731,0],Z,.103,.012);
  for(const side of [-1,1])m.rod("brass",[.024*side,.626,0],[.024*side,.655,0],.014);
  solid([0,.26,0],[.365,.52,.365]);
  solid([0,.666,0],[.21,.34,.105]);
  foot(mark);
  mark("flame","socket",[0,.311,0],Y);
  mark("bail","suspension",[0,.822,0],Y);
}

function chest(m,mark,solid) {
  m.box("pitch",[0,.24,0],[1.012,.393,.519],.011);
  for(const x of [-.39,.39])m.box("heartwood",[x,.04,0],[.133,.08,.55],.008);
  for(let j=0;j<4;j++) {
    const y=.106+j*.094;
    m.box(["oak","heartwood","oak","honey"][j],[0,y,0],[1.05,.091,.553],.005);
  }
  // Bent straps return over the lid. The forward latch hangs slightly off centre.
  m.prism("heartwood",[[.43,-.29],[.43,.29],[.535,.26],[.582,.14],[.582,-.14],[.535,-.26]],
    -.54,.54,"x",.009,"oak");
  for (const x of [-.392,.392]) {
    for(const side of [-1,1]) {
      m.box("iron",[x,.25,.28*side],[.065,.39,.02],.005,"steel");
      for(const y of [.088,.27,.388])m.stud([x,y,.29*side],mul(Z,side));
    }
    const pts=[[x,.43,-.294],[x,.539,-.267],[x,.588,-.141],[x,.588,.141],
      [x,.539,.267],[x,.43,.294]];
    for(let i=1;i<pts.length;i++)m.beam("iron",pts[i-1],pts[i],.018,.063,.003,X);
    // Axial X is the broad face of the bent band.
    for(const side of [-1,1])m.stud([x,.592,side*.154],Y,.012);
  }
  for(const x of [-.5,.5]) {
    m.box("bronze",[x,.128,.28],[.058,.128,.024],.004);
    m.stud([x,.15,.293],Z,.011);
  }
  m.box("patina",[.03,.415,.297],[.125,.171,.03],.007,"brass");
  m.box("iron",[.03,.369,.323],[.046,.048,.035],.007);
  m.hoop("brass",[.03,.326,.348],Z,.045,.008,16);
  for(const s of [-1,1]) {
    const face=mul(X,s);
    m.box("bronze",[s*.535,.281,0],[.028,.133,.226],.007);
    for(const z of [-.079,.079])m.stud([s*.549,.29,z],face);
    m.hoop("iron",[s*.552,.218,0],X,.075,.012,16);
  }
  solid([0,.297,0],[1.10,.594,.578]);
  foot(mark);
  mark("clasp","socket",[.03,.369,.341],Z);
  mark("lid","mount",[0,.582,0],Y);
}

function ladle(m,mark,solid) {
  // Hollow, fireclay-lined bowl. Closed bottom and a distinct worn pouring lip.
  m.turn("iron",[0,0,0],Y,[[0,.139],[.028,.151],[.092,.166],[.224,.208,"steel"],
    [.236,.221],[.258,.221,"bronze"],[.266,.211,"fireclay"],[.26,.18],
    [.214,.173],[.07,.125],[.056,.095]],28,false);
  m.turn("iron",[0,0,0],Y,[[0,.141],[.048,.129],[.056,.114]],28);
  m.turn("fireclay",[0,.056,0],Y,[[-.002,.124],[.002,.111]],28);
  for(const s of [-1,1]) {
    m.rod("steel",[-.13,.233,.143*s],[-.279,.261,.025*s],.019,10);
    m.rod("iron",[-.279,.261,.025*s],[-.18,.182,.071*s],.013,8);
  }
  m.box("iron",[.454,.187,0],[.573,.046,.059],.008,"steel");
  m.box("bronze",[.239,.184,0],[.103,.078,.077],.006);
  m.stud([.239,.223,0],Y,.018,"steel");
  m.turn("oak",[.696,.187,0],X,[[0,.039,"brass"],[.041,.046],[.06,.041],
    [.27,.041,"bronze"],[.28,.049],[.304,.049]],14);
  m.hoop("bronze",[1.042,.187,0],Z,.051,.009,16);
  solid([0,.133,0],[.416,.266,.416]);
  solid([.641,.187,0],[.914,.10,.10]);
  foot(mark);
  mark("grip","socket",[.86,.187,0],Y);
  mark("pour","socket",[-.279,.261,0],mul(X,-1));
}

export function fittings(make) {
  make("rail-post","Four-way rail standard","railing",["guard","socket"],"bronze",post);
  make("bronze-rail","Lozenge gallery rail","railing",["guard","span"],"bronze",rail);
  make("watch-lantern","Amber watch lantern","light",["portable","lamp","warm"],"bronze",lamp);
  make("tool-chest","Moulder’s strap chest","prop",["storage","timber"],"oak",chest);
  make("pour-ladle","Clay-lined pouring ladle","prop",["casting","tool"],"iron",ladle);
}
