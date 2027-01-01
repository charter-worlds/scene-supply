// River Ward geometry. All vertices are baked in metres. Counterclockwise fronts.
export const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
export const add = (a, b) => a.map((v, i) => v + b[i]);
export const mul = (a, k) => a.map(v => v * k);
const sub = (a, b) => add(a, mul(b, -1));
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const cross = ([a,b,c], [x,y,z]) => [b*z-c*y, c*x-a*z, a*y-b*x];
const center = pts => mul(pts.reduce(add), 1 / pts.length);
const unit = a => {
  const l = Math.hypot(...a);
  if (!(l > 1e-10)) throw Error("Degenerate axis or face");
  return mul(a, 1 / l);
};
export const tau = Math.PI * 2;
const series = (n, f) => Array.from({length: n}, (_, i) => f(i));

// Small deterministic variations independent of asset generation order.
export function noise(seed) {
  let s = seed >>> 0;
  return () => ((s = (Math.imul(1664525, s) + 1013904223) >>> 0) / 4294967296);
}

export class Mesh {
  groups = new Map();

  polygon(material, points, normals) {
    if (!this.groups.has(material)) this.groups.set(material, {p: [], n: [], i: []});
    const g = this.groups.get(material);
    const start = g.p.length / 3;
    for (let i = 0; i < points.length; i++) {
      g.p.push(...points[i]);
      g.n.push(...normals[i]);
      if (i > 1) g.i.push(start, start + i - 1, start + i);
    }
  }

  face(material, points, outside) {
    const normal = unit(cross(sub(points[1], points[0]), sub(points[2], points[0])));
    // An inset on a chipped corner can leave the bevel quad slightly twisted.
    if (points.length === 4 && Math.abs(dot(normal,sub(points[3],points[0]))) > 1e-7) {
      this.face(material,points.slice(0,3),outside);
      this.face(material,[points[0],points[2],points[3]],outside);
      return;
    }
    if (dot(normal, outside) < 0) {
      this.polygon(material, points.slice().reverse(), points.map(() => mul(normal,-1)));
    } else this.polygon(material, points, points.map(() => normal));
  }

  // Convex profile with optional inset rim. For Y extrusion draw in the XZ plane.
  prism(material, profile, lo, hi, axis = "z", bevel = 0, rim = material) {
    const map = ([a,b], h) => axis === "y" ? [a,h,b] : axis === "x" ? [h,a,b] : [a,b,h];
    const mid = center(profile);
    const core = map(mid, (lo+hi)/2);
    const span = [0,1].map(i => {
      const coords = profile.map(p => p[i]);
      return Math.max(...coords) - Math.min(...coords);
    });
    const b = Math.min(bevel, (hi-lo)*.4, ...span.map(v => .22*v));
    const inner = profile.map(p => p.map((v,i) => v + (mid[i]-v)*2*b/span[i]));
    const layer = (ring, h) => ring.map(p => map(p, h));
    const rings = b > 0 ? [layer(inner,lo),layer(profile,lo+b),layer(profile,hi-b),layer(inner,hi)]
      : [layer(profile,lo),layer(profile,hi)];
    const skin = (m, pts) => this.face(m, pts, sub(center(pts),core));
    skin(material,rings[0]);
    skin(material,rings.at(-1));
    for (let j = 1; j < rings.length; j++) {
      const a = rings[j-1], c = rings[j];
      for (let i = 0; i < a.length; i++) {
        const k = (i+1)%a.length;
        skin(rings.length === 4 && j !== 2 ? rim : material, [a[i],a[k],c[k],c[i]]);
      }
    }
  }

  // Bevel the twelve edges and truncate the eight corners of a solid.
  box(material, at, size, bevel = 0, rim = material, basis = [X,Y,Z]) {
    const h = mul(size,.5), b = Math.min(bevel,...h.map(v => .8*v));
    const point = (sign, primary) => basis.reduce((p,axis,i) =>
      add(p,mul(axis,sign[i]*(i === primary ? h[i] : h[i]-b))), at);
    const surface = (m,pts) => this.face(m,pts,sub(center(pts),at));
    for (let i = 0; i < 3; i++) {
      const j = (i+1)%3, k = (i+2)%3;
      for (const side of [-1,1]) {
        const sign = (s,t) => {
          const a = [];
          a[i] = side; a[j] = s; a[k] = t;
          return a;
        };
        surface(material, [[1,1],[-1,1],[-1,-1],[1,-1]].map(([s,t]) => point(sign(s,t),i)));
        if (!b) continue;
        for (const s of [-1,1]) {
          const u = sign(s,1), v = sign(s,-1);
          surface(rim, [point(u,i),point(v,i),point(v,j),point(u,j)]);
          if (i === 0) for (const w of [u,v]) surface(rim,[point(w,0),point(w,1),point(w,2)]);
        }
      }
    }
  }

  beam(material, a, b, width, depth, bevel = 0, front = Z) {
    const d = sub(b,a), y = unit(d);
    const x = unit(cross(y, Math.abs(dot(y,front)) > .999 ? X : front));
    this.box(material, center([a,b]), [width,Math.hypot(...d),depth], bevel, material, [x,y,cross(x,y)]);
  }

  // A section is [axial distance, radius, optional outgoing material].
  // Duplicate the first station at the end and omit caps for hollow sections.
  turn(material, at, axis, section, steps = 24, caps = true) {
    const w = unit(axis);
    const u = unit(cross(Math.abs(w[1]) > .95 ? Z : Y,w)), v = cross(w,u);
    const rays = series(steps,i => add(mul(u,Math.cos(tau*i/steps)),mul(v,Math.sin(tau*i/steps))));
    const rings = section.map(([h,r]) => rays.map(q => add(add(at,mul(w,h)),mul(q,r))));
    if (caps) {
      this.face(material,rings[0],mul(w,-1));
      this.face(material,rings.at(-1),w);
    }
    for (let j = 1; j < rings.length; j++) {
      const [h,r,m] = section[j-1], [h1,r1] = section[j];
      const a = rings[j-1], b = rings[j];
      const normals = rays.map(q => unit(add(mul(q,h1-h),mul(w,r-r1))));
      for (let i = 0; i < steps; i++) {
        const k = (i+1)%steps;
        this.polygon(m || material,[a[i],a[k],b[k],b[i]],
          [normals[i],normals[k],normals[k],normals[i]]);
      }
    }
  }

  rod(material, a, b, radius, steps = 14) {
    const d = sub(b,a);
    this.turn(material,a,d,[[0,radius],[Math.hypot(...d),radius]],steps);
  }

  hoop(material, at, axis, radius, wire, steps = 24) {
    this.turn(material, at, axis, series(9,i => [
      Math.sin(tau*i/8)*wire, radius+Math.cos(tau*i/8)*wire
    ]),steps,false);
  }

  stud(at, normal = Z, size = .015, material = "brass") {
    this.turn(material, at, normal, [[-.002,size],[.003,size],[.009,size*.65]],8);
  }
}
