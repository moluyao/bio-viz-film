// Cell-scale and lab-scale set pieces for the membrane scene (EP04 被动运输), all in the membrane scene's units (1 unit = 1 nm).
//   APP  osmosis apparatus (textbook 渗透装置): beaker of water, inverted funnel tied with cellophane, sucrose solution rises in the stem  (≈ 10 cm)
//   SEM  the cellophane (semi-permeable membrane) at molecular scale: water molecules cross, sucrose molecules cannot (schematic pore size)  (≈ 10 nm)
//   RBC  three red blood cells (real biconcave shape, Evans & Fung 1972) in hypotonic / isotonic / hypertonic solution  (≈ 8 µm)
//   ON   onion outer-epidermis tissue, cut open: cell wall, plasma membrane, cytoplasm, tonoplast, purple central vacuole; plasmolysis + recovery  (≈ 0.3 mm)
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { V, ease, win, clamp01, Pool, GEO, capify, flipWinding } from './lib.js';

export const CELLPAL = {
  glass: '#d6ecf7', waterL: '#4fb3ea', sucSol: '#f0a020', cello: '#f2eee2', stand: '#7d8796', bench: '#e8d3b4',
  cellu: '#c8a96a', wmol: '#3fa9e6', sucC: '#e0901a', oxyA: '#ef4444', hydA: '#ffffff', bondC: '#d6dbe3',
  rbc: '#d1293d', slide: '#f3dfd2', wIn: '#38bdf8', wX: '#22d3ee',
  wall: '#cdb98a', pm: '#ff8a3d', cyto: '#ffeaa0', tono: '#3b1a5c', vac: '#a35bd6', nuc: '#5b6b8c', dh: '#ef4444', extSol: '#bfe0e6',
};
const LG = Object.fromEntries(await Promise.all(['SUC', 'HOH'].map(async (id) => [id, await (await fetch(`./ligR/${id}.json`)).json()])));
const CM = 1e7, UM = 1000;

export function buildCells(scene, b) {
  const R = b.R, rr = (a, c) => a + (c - a) * R();
  const C = (k) => CELLPAL[k];
  const anchors = {};
  const pools = [];
  const mkPool = (geo, mat, n) => { const p = new Pool(scene, geo, mat, n); pools.push(p); return p; };

  // =============== APP: osmosis apparatus ===============
  const APP = V(4e8, 0, -4.2e7);
  const glass = b.mat(C('glass'), { transparent: true, opacity: 0.16, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.05, depthWrite: false, sheen: 0, side: THREE.FrontSide });
  const glassEdge = b.mat('#7fb3cf', { transparent: true, opacity: 0.8, roughness: 0.1, clearcoat: 1, depthWrite: false });
  const lathe = (pts, seg = 96) => { const g = new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(Math.max(1, x), y)), seg); g.deleteAttribute('uv'); return g; };
  const shellProf = (pts, t) => [...pts, ...pts.slice().reverse().map(([x, y]) => [x - t, y])];
  const put = (g, m, p = APP, ro = 0) => { const me = new THREE.Mesh(g, m); me.position.copy(p); me.frustumCulled = false; me.renderOrder = ro; scene.add(me); return me; };
  // beaker (radius 3.4 cm, 8 cm tall, rounded bottom edge), open top with a rolled rim
  const bk = []; bk.push([0, 0]); for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + Math.PI / 2 * i / 8; bk.push([3.0 * CM + 0.4 * CM * Math.cos(a), 0.4 * CM + 0.4 * CM * Math.sin(a)]); } bk.push([3.4 * CM, 8 * CM]);
  put(lathe(shellProf(bk, 0.14 * CM)), glass, APP, 3);
  { const g = new THREE.TorusGeometry(3.33 * CM, 0.1 * CM, 12, 96).rotateX(Math.PI / 2); put(g, glassEdge, APP.clone().add(V(0, 8 * CM, 0)), 3); }
  // funnel: mouth (r 2.0 cm) at y 1.6 cm, cone up to the stem (r 0.32 cm) at y 4.8 cm, stem to y 16 cm
  const fn = [[2.0 * CM, 1.6 * CM], [1.9 * CM, 2.0 * CM], [0.36 * CM, 4.8 * CM], [0.32 * CM, 5.2 * CM], [0.32 * CM, 13.5 * CM]];
  put(lathe(shellProf(fn, 0.08 * CM)), glass, APP, 4);
  // water in the beaker (around the funnel), sucrose solution inside the funnel cone and stem
  const WL = 5.6 * CM;
  const waterM = b.mat('#7cc4ee', { transparent: true, opacity: 0.3, side: THREE.FrontSide, roughness: 0.1, depthWrite: false, sheen: 0 });
  put(lathe([[0, 0.14 * CM], [3.24 * CM, 0.14 * CM], [3.24 * CM, WL], [0, WL]]), waterM, APP, 1);
  put(new THREE.RingGeometry(0.4 * CM, 3.24 * CM, 96).rotateX(-Math.PI / 2), b.mat('#cfeaff', { transparent: true, opacity: 0.55, roughness: 0.05, clearcoat: 1, depthWrite: false }), APP.clone().add(V(0, WL + 0.005 * CM, 0)), 1);
  const sucM = b.mat(C('sucSol'), { transparent: true, opacity: 0.88, roughness: 0.15, depthWrite: false, sheen: 0 });
  put(lathe([[0, 1.62 * CM], [1.9 * CM, 1.62 * CM], [1.82 * CM, 2.0 * CM], [0.3 * CM, 4.8 * CM], [0.26 * CM, 5.2 * CM], [0, 5.2 * CM]]), sucM, APP, 10);
  const stemLiq = put(new THREE.CylinderGeometry(0.255 * CM, 0.255 * CM, 1, 32).translate(0, 0.5, 0), sucM, APP.clone().add(V(0, 5.2 * CM, 0)), 10);
  const menis = put(new THREE.SphereGeometry(0.255 * CM, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.25, 1).rotateX(Math.PI), sucM, APP, 10);
  // cellophane over the mouth (slightly sagging, wrinkled) + string
  { const g = new THREE.CircleGeometry(2.12 * CM, 96, 0, Math.PI * 2).rotateX(Math.PI / 2); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z) / (2.12 * CM), a = Math.atan2(z, x); p.setY(i, -0.18 * CM * (1 - r * r) + 0.03 * CM * Math.sin(a * 11) * r); }
    g.computeVertexNormals(); put(g, b.mat(C('cello'), { transparent: true, opacity: 0.72, roughness: 0.3, clearcoat: 0.8, depthWrite: false }), APP.clone().add(V(0, 1.6 * CM, 0)), 5);
    put(new THREE.TorusGeometry(2.04 * CM, 0.06 * CM, 8, 96).rotateX(Math.PI / 2), b.mat('#c2410c', { roughness: 0.7 }), APP.clone().add(V(0, 1.75 * CM, 0))); }
  // ring stand + clamp, bench
  const metal = b.mat(C('stand'), { roughness: 0.35, metalness: 0.6, clearcoat: 0.3 });
  // warm backdrop wall behind the bench
  put(new THREE.PlaneGeometry(200 * CM, 80 * CM), b.mat('#f4e7d4', { roughness: 0.9, clearcoat: 0, sheen: 0 }), APP.clone().add(V(0, 30 * CM, -40 * CM)));
  put(new THREE.PlaneGeometry(200 * CM, 120 * CM).rotateX(-Math.PI / 2), b.mat(C('bench'), { roughness: 0.8, clearcoat: 0 }), APP.clone().add(V(0, -0.02 * CM, -30 * CM)));
  // graduation ticks on the stem
  { const tk = []; for (let i = 0; i <= 16; i++) tk.push({ p: APP.clone().add(V(0, 5.6 * CM + i * 0.25 * CM, 0.33 * CM)), s: V(i % 4 ? 0.12 * CM : 0.24 * CM, 0.012 * CM, 0.01 * CM) });
    b.inst(new THREE.BoxGeometry(1, 1, 1), b.mat('#475569', { roughness: 0.5 }), tk, 0); }
  // red mark ring at the starting level (same as the water outside), so Δh reads
  put(new THREE.TorusGeometry(0.4 * CM, 0.035 * CM, 8, 48).rotateX(Math.PI / 2), b.mat('#ef4444', { emissive: '#ef4444', emissiveIntensity: 0.4 }), APP.clone().add(V(0, WL, 0)));
  const level = (t, T) => WL + 3.6 * CM * ease(win(t, T.app[0], T.app[1]));
  const arrM = b.mat('#ef4444', { emissive: '#ef4444', emissiveIntensity: 0.35, roughness: 0.4 });
  const dhBar = put(new THREE.CylinderGeometry(0.04 * CM, 0.04 * CM, 1, 12).translate(0, 0.5, 0), arrM, APP.clone().add(V(0.75 * CM, WL, 0.2 * CM)));
  const dhTop = put(new THREE.ConeGeometry(0.13 * CM, 0.3 * CM, 16), arrM, APP), dhBot = put(new THREE.ConeGeometry(0.13 * CM, 0.3 * CM, 16).rotateX(Math.PI), arrM, APP.clone().add(V(0.75 * CM, WL + 0.15 * CM, 0.2 * CM)));
  const dhTk = put(new THREE.BoxGeometry(0.5 * CM, 0.03 * CM, 0.03 * CM), arrM, APP);
  anchors.app = APP.clone().add(V(0.8 * CM, 4.9 * CM, 0)); anchors.appLo = APP.clone().add(V(0.6 * CM, 5.0 * CM, 0)); anchors.appStem = APP.clone().add(V(0.75 * CM, WL + 2.0 * CM, 0.2 * CM));
  anchors.appTop = (t, T) => APP.clone().add(V(0.3 * CM, level(t, T), 0.4 * CM));
  anchors.appMem = APP.clone().add(V(1.0 * CM, 1.5 * CM, 2.0 * CM));

  // =============== SEM: cellophane at molecular scale ===============
  const SEM = V(-3e5, 0, 0);
  const corr = []; for (let k = 0; k < 26; k++) corr.push(V(rr(-9, 9), 0, rr(-6, 0.3)));   // open corridors (pores) through the sheet
  // regenerated-cellulose fibres (smooth tubes) in 4 loose layers; nothing crosses the section plane (z ≤ 0.65 + r)
  const fibM = b.mat(C('cellu'), { roughness: 0.6, clearcoat: 0.2, sheen: 0.3 }), fibG = [], caps = [];
  for (const ly of [-1.05, -0.35, 0.35, 1.05]) for (let f = 0; f < 15; f++) {
    const a = rr(-0.5, 0.5) + (f % 2 ? Math.PI / 2 : 0), c0 = V(rr(-9, 9), 0, rr(-8, 0)), d = V(Math.cos(a), 0, Math.sin(a)), pts = [];
    for (let s2 = -16; s2 <= 16; s2 += 0.8) { const p = c0.clone().addScaledVector(d, s2); p.y = ly + 0.12 * Math.sin(s2 * 0.9 + f); if (p.z > 0.6) { if (pts.length > 1) break; continue; } if (p.z < -10 || Math.abs(p.x) > 13) continue;
      if (corr.some((q) => Math.hypot(q.x - p.x, q.z - p.z) < 0.5)) { if (pts.length > 1) { fibG.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => q.clone().add(SEM))), pts.length * 4, 0.3, 10)); caps.push(pts[0].clone().add(SEM), pts[pts.length - 1].clone().add(SEM)); } pts.length = 0; continue; }
      pts.push(p); }
    if (pts.length > 1) { fibG.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => q.clone().add(SEM))), pts.length * 4, 0.3, 10)); caps.push(pts[0].clone().add(SEM), pts[pts.length - 1].clone().add(SEM)); } }
  b.inst(GEO.s2, fibM, caps.map((p) => ({ p, s: 0.3 })), 0);
  { const g = mergeGeometries(fibG.map((g) => { g.deleteAttribute('uv'); return g; })); const m = new THREE.Mesh(g, fibM); m.frustumCulled = false; scene.add(m); }
  // molecules
  const RADA = { C: 0.1, O: 0.095, H: 0.06 };
  const ap = {}; for (const k of ['sucC', 'oxyA', 'hydA', 'wmol', 'wX']) ap[k] = mkPool(GEO.s2, b.mat(C(k), { roughness: 0.32, clearcoat: 0.5, ...(k === 'wX' ? { emissive: '#22d3ee', emissiveIntensity: 0.9 } : {}) }), k === 'wmol' ? 400 : 1400);
  const bondP = mkPool(GEO.cyl, b.mat(C('bondC'), { roughness: 0.4 }), 2400);
  const tmp = V(), tmp2 = V();
  const drawMol = (def, c, q, cKey, oKey) => { const ps = def.atoms.map((a) => V(a[0], a[1], a[2]).applyQuaternion(q).add(c));
    ps.forEach((p, i) => { const el = def.atoms[i][3]; ap[el === 'C' ? cKey : el === 'O' ? oKey : 'hydA'].add(p, RADA[el]); });
    for (const [i, j] of def.bonds) { tmp.copy(ps[j]).sub(ps[i]); const L = tmp.length(); tmp2.copy(ps[i]).add(ps[j]).multiplyScalar(0.5); bondP.add(tmp2.clone(), V(0.035, 0.035, L), tmp.clone().normalize()); } };
  const qr = (s, t) => new THREE.Quaternion().setFromEuler(new THREE.Euler(s + t * 0.9, s * 1.7 + t * 0.7, s * 0.6 + t * 0.5));
  const jit = (s, t, a = 0.22) => V(Math.sin(t * 2.3 + s) * a, Math.sin(t * 1.9 + s * 1.3) * a * 0.7, Math.cos(t * 2.1 + s * 0.7) * a);
  const waters = []; for (let k = 0; k < 150; k++) { const up = k < 66; waters.push({ p: V(rr(-8.5, 8.5), up ? rr(1.75, 3.9) : -rr(1.75, 3.9), rr(-6, 0.7)), s: rr(0, 9) }); }
  const sucs = []; for (let k = 0; k < 20; k++) sucs.push({ p: V(rr(-8, 8), rr(2.1, 3.7), rr(-5.5, 0.4)), s: rr(0, 9), bounce: k < 5 });
  const cross = []; for (let k = 0; k < 26; k++) { const up = k % 4 !== 3, c = corr[(k * 7) % corr.length]; cross.push({ c, up, t0: k * 0.2, s: rr(0, 9) }); }
  anchors.sem = SEM.clone().add(V(0, -0.4, 0)); anchors.semLo = SEM.clone().add(V(0, -0.7, 0)); anchors.semSuc = SEM.clone().add(V(sucs[0].p.x, 2.6, sucs[0].p.z));
  anchors.semUp = SEM.clone().add(V(-6, 2.0, 0.8)); anchors.semDn = SEM.clone().add(V(-4, -2.7, 0));

  // =============== RBC: three red blood cells ===============
  const RBC0 = V(-2e6, 0, -5000), RCs = [11500, 0, -11500];
  const rbcGeo = (() => { const NT = 72, NP = 96, R0 = 3.91 * UM, c0 = 0.207161, c2 = 2.002558, c4 = -1.122762;
    const hD = (rho) => 0.5 * R0 * Math.sqrt(Math.max(0, 1 - rho * rho)) * (c0 + c2 * rho * rho + c4 * rho ** 4);
    const dirs = []; const K = 34; for (let k = 0; k < K; k++) { const y = 1 - 2 * (k + 0.5) / K, r = Math.sqrt(1 - y * y), a = k * 2.39996; dirs.push(V(Math.cos(a) * r, y, Math.sin(a) * r)); }
    const P0 = [], P1 = [], P2 = [];
    for (let i = 0; i <= NT; i++) { const th = -Math.PI / 2 + Math.PI * i / NT, rho = Math.cos(th), s = Math.sign(th) || 1;
      for (let j = 0; j <= NP; j++) { const ph = 2 * Math.PI * j / NP, cx = Math.cos(ph), sz = Math.sin(ph);
        const r0 = R0 * rho, y0 = s * hD(rho); P0.push(r0 * cx, y0, r0 * sz);
        const Rs = 3.25 * UM; P1.push(Rs * rho * cx, Rs * Math.sin(th) * 0.96, Rs * rho * sz);
        const r2 = 0.86 * r0, y2 = 1.15 * y0, n = V(r2 * cx, y2 * 1.8, r2 * sz).normalize(); let bump = 0; for (const d of dirs) bump += Math.exp(-(1 - n.dot(d)) / 0.0035);
        P2.push(r2 * cx + n.x * bump * 0.42 * UM, y2 + n.y * bump * 0.42 * UM, r2 * sz + n.z * bump * 0.42 * UM); } }
    const idx = []; for (let i = 0; i < NT; i++) for (let j = 0; j < NP; j++) { const a = i * (NP + 1) + j; idx.push(a, a + 1, a + NP + 1, a + 1, a + NP + 2, a + NP + 1); }
    const mk = (P) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
    const g = mk(P0), g1 = mk(P1), g2 = mk(P2); g.morphAttributes.position = [g1.attributes.position, g2.attributes.position]; g.morphAttributes.normal = [g1.attributes.normal, g2.attributes.normal]; return g; })();
  const rbcM = b.mat(C('rbc'), { roughness: 0.38, clearcoat: 0.55, clearcoatRoughness: 0.3, sheen: 0.6, sheenColor: new THREE.Color('#ff9aa8') });
  const rbcs = RCs.map((y, i) => { const m = new THREE.Mesh(rbcGeo, rbcM); m.position.copy(RBC0).add(V(0, y, 0)); m.rotation.set(Math.PI / 2 - 0.5, 0.15 * (i - 1), 0.4 * i); m.frustumCulled = false; m.morphTargetInfluences = [0, 0]; scene.add(m); return m; });
  put(new THREE.PlaneGeometry(90 * UM, 90 * UM), b.mat(C('slide'), { roughness: 0.25, clearcoat: 0.6 }), RBC0.clone().add(V(0, 0, -3.2 * UM)));
  // a few more cells in the background, out of focus, for depth
  { const g = rbcGeo.clone(); g.morphAttributes = {}; const bgM = b.mat('#c9505f', { roughness: 0.5, clearcoat: 0.3 });
    for (const [x, y] of [[-13, 15], [14, 9], [-15, -4], [13, -14], [-12, -17], [16, 22], [-16, 27], [-19, 6], [19, -3], [-20, -24], [18, -25], [-9, 30], [11, 31], [-22, 18], [22, 16], [-8, -30], [9, -31], [21, 29], [-21, -12]]) { const m = new THREE.Mesh(g, bgM); m.position.copy(RBC0).add(V(x * UM, y * UM, -2.4 * UM - Math.abs(x) * 40)); m.rotation.set(Math.PI / 2 - 0.25 * Math.sin(y), 0.3 * Math.cos(x), x); m.frustumCulled = false; scene.add(m); } }
  const wP = mkPool(GEO.s2, b.mat(C('wIn'), { emissive: C('wIn'), emissiveIntensity: 0.8, roughness: 0.3 }), 200);
  RCs.forEach((y, i) => { anchors['rbc' + i] = RBC0.clone().add(V(0, y, 0)); anchors['rbcL' + i] = RBC0.clone().add(V(0, y - 5.1 * UM, 0)); });
  anchors.rbc = RBC0.clone(); anchors.rbcLo = RBC0.clone().add(V(0, -5.2 * UM, 0));

  // =============== ON: onion outer epidermis, cut open at z = 0 ===============
  const ON0 = V(0, -3e6, 0), CW = 56 * UM, CL = 230 * UM, CD = 44 * UM, WT = 1.6 * UM;
  const seGeo = (a, b2, c, e, nu = 44, nv = 88) => { const g = new THREE.SphereGeometry(1, nv, nu); g.deleteAttribute('uv'); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const f = (v) => Math.sign(v) * Math.pow(Math.abs(v), e); p.setXYZ(i, f(p.getX(i)) * a, f(p.getY(i)) * b2, f(p.getZ(i)) * c); } g.computeVertexNormals(); return g; };
  const shell = (o, i, e) => mergeGeometries([seGeo(...o, e), flipWinding(seGeo(...i, e))]);
  const morphShell = (o, i, e, o2, i2, e2) => { const g = shell(o, i, e), g2 = shell(o2, i2, e2); g.morphAttributes.position = [g2.attributes.position]; g.morphAttributes.normal = [g2.attributes.normal]; return g; };
  const morphSolid = (o, e, o2, e2) => { const g = seGeo(...o, e), g2 = seGeo(...o2, e2); g.morphAttributes.position = [g2.attributes.position]; g.morphAttributes.normal = [g2.attributes.normal]; return g; };
  const a = CW / 2, bb = CL / 2, c = CD / 2;
  const shrink = [0.6, 0.54, 0.74];   // plasmolysed protoplast relative size (x, y, z) — convex plasmolysis, rounds off
  const S = (v, k) => v.map((x, n) => x * (k ? shrink[n] : 1));
  const L0 = [a - WT - 60, bb - WT - 60, c - WT - 60];
  const lay = (d) => L0.map((x) => x - d);
  const gWall = shell([a, bb, c], [a - WT, bb - WT, c - WT], 0.2), gLine = shell([a - WT, bb - WT, c - WT], [a - WT - 250, bb - WT - 250, c - WT - 250], 0.2);
  const gPM = morphShell(lay(0), lay(0.45 * UM), 0.22, S(lay(0), 1), S(lay(0.45 * UM), 1).map((x, n) => x), 0.42);
  const gCy = morphShell(lay(0.45 * UM), lay(3.6 * UM), 0.22, S(lay(0.45 * UM), 1), S(lay(0), 1).map((x) => x - 3.1 * UM), 0.42);
  const gTo = morphShell(lay(3.6 * UM), lay(4.1 * UM), 0.22, S(lay(0), 1).map((x) => x - 3.1 * UM), S(lay(0), 1).map((x) => x - 3.6 * UM), 0.42);
  const gVa = morphSolid(lay(4.1 * UM), 0.22, S(lay(0), 1).map((x) => x - 3.6 * UM), 0.42);
  const capM = (k, o = {}) => capify(b.mat(C(k), { roughness: 0.5, ...o }));
  const mLine = capM('extSol', { roughness: 0.4 }), mWall = capM('wall', { roughness: 0.62 }), mPM = capM('pm'), mCy = capM('cyto'), mTo = capM('tono'), mVa = capM('vac', { roughness: 0.3, clearcoat: 0.6 }), mNu = capM('nuc');
  const cells = [];
  for (let i = -5; i <= 5; i++) for (let j = -1; j <= 1; j++) {
    const cc = ON0.clone().add(V(i * CW, j * CL + (i % 2 ? CL / 2 : 0), 0));
    const add = (g, m) => { const me = new THREE.Mesh(g, m); me.position.copy(cc); me.frustumCulled = false; scene.add(me); return me; };
    add(gWall, mWall); add(gLine, mLine); const ms = [add(gPM, mPM), add(gCy, mCy), add(gTo, mTo), add(gVa, mVa)]; ms.forEach((m) => (m.morphTargetInfluences = [0]));
    const nu = new THREE.Mesh(new THREE.SphereGeometry(6 * UM, 32, 20), mNu); nu.scale.set(0.24, 1.15, 0.95); nu.frustumCulled = false; scene.add(nu);
    nu.position.copy(cc); cells.push({ cc, ms, nu, sd: R(), nuOff: V((R() < 0.5 ? -1 : 1), rr(-0.3, 0.3) * bb, -1.5 * UM) });
  }
  // external solution that enters the space between wall and protoplast (tinted, only inside the hero cells' walls)
  const vacBase = new THREE.Color(C('vac')), vacDark = new THREE.Color('#5b1a86');
  const hero = cells.find((q) => q.cc.distanceTo(ON0) < 1);
  anchors.onion = ON0.clone(); anchors.onionLo = ON0.clone().add(V(0, -70 * UM, 0));
  anchors.onWall = ON0.clone().add(V(a - WT / 2, 0.15 * bb, 0)); anchors.onGap = ON0.clone().add(V(a * 0.84, -0.3 * bb, 0));
  anchors.onEdge = ON0.clone().add(V(a * 0.62, 0.45 * bb, 0)); anchors.onEdgeLo = ON0.clone().add(V(a * 0.55, 0.34 * bb, 0));
  anchors.onProto = ON0.clone().add(V(a * 0.62, 0.1 * bb, 0));

  function update(t, T) {
    pools.forEach((p) => p.begin());
    // APP: level in the stem rises
    if (T.app) { const h = level(t, T), dh = h - WL; stemLiq.scale.y = h - 5.2 * CM; menis.position.copy(APP).add(V(0, h, 0));
      const on = dh > 0.7 * CM; [dhBar, dhTop, dhBot, dhTk].forEach((m) => (m.visible = on)); dhBar.scale.y = Math.max(1, dh - 0.3 * CM); dhTop.position.copy(APP).add(V(0.75 * CM, h - 0.15 * CM, 0.2 * CM)); dhTk.position.copy(APP).add(V(0.5 * CM, h, 0.2 * CM)); }
    // SEM: water jitters on both sides, a few cross through the pores (net flow up into the sucrose side); sucrose bounces off
    if (T.semi && t > T.semi[0] - 2.5 && t < T.semi[1] + 1.5) {
      for (const w of waters) drawMol(LG.HOH, SEM.clone().add(w.p).add(jit(w.s, t)), qr(w.s, t), 'wmol', 'wmol');
      for (const s of sucs) { let p = s.p.clone().add(jit(s.s, t, 0.12)); if (s.bounce) { const ph = ((t - T.semi[0] + s.s) % 2.4) / 2.4, d = Math.sin(Math.PI * ph); p.y = 1.62 + (s.p.y - 1.62) * (1 - 0.85 * d); }
        drawMol(LG.SUC, SEM.clone().add(p), qr(s.s, t * 0.5), 'sucC', 'oxyA'); }
      for (const k of cross) { const u = (t - T.semi[0] - k.t0) / 2.2; if (u < -0.6 || u > 1.6) continue; const yy = k.up ? -3.2 + 6.4 * ease(clamp01(u)) : 3.2 - 6.4 * ease(clamp01(u));
        drawMol(LG.HOH, SEM.clone().add(V(k.c.x, yy, k.c.z)).add(jit(k.s, t, 0.08)), qr(k.s, t), 'wX', 'wX'); for (let j = 1; j <= 4; j++) { const yt = yy - (k.up ? 1 : -1) * j * 0.32; if (Math.abs(yt) < 3.4) wP.add(SEM.clone().add(V(k.c.x, yt, k.c.z)), 0.07 * (5 - j) / 4 + 0.01); } } }
    // RBC: top swells (hypotonic), middle unchanged (isotonic), bottom crenates (hypertonic); water flow particles (schematic)
    if (T.rbc) { const u = ease(win(t, T.rbc[0] + 0.2, T.rbc[0] + 2.0)); rbcs[0].morphTargetInfluences[0] = u; rbcs[2].morphTargetInfluences[1] = u;
      if (t > T.rbc[0] - 1 && t < T.rbc[1] + 1.5) for (let i = 0; i < 3; i++) for (let k = 0; k < 26; k++) { const ph = ((t * 0.55 + k * 0.137) % 1), a2 = k * 2.399, dir = i === 0 ? 1 : i === 2 ? -1 : (k % 2 ? 1 : -1);
        const r = dir > 0 ? 7.6 - 4.6 * ph : 3.0 + 4.6 * ph, fade = Math.sin(Math.PI * ph); P_w(RBC0.clone().add(V(Math.cos(a2) * r * UM, RCs[i] + Math.sin(a2) * r * UM * 0.82, 0.8 * UM)), 0.3 * UM * fade + 1); } }
    // ON: plasmolysis (0.3 g/mL sucrose) then recovery (clear water); vacuole colour deepens as it shrinks
    if (T.plas) { const p = T.plas; let mx = 0;
      for (const q of cells) { const dl = q.sd * 0.8, u = ease(win(t, p[0] + dl, p[1] + dl)) - ease(win(t, p[2] + dl * 0.6, p[3] + dl * 0.6)); mx = Math.max(mx, u);
        q.ms.forEach((m) => (m.morphTargetInfluences[0] = u)); const sx = 1 - (1 - shrink[0]) * u, sy = 1 - (1 - shrink[1]) * u; q.nu.position.copy(q.cc).add(V(q.nuOff.x * (L0[0] * sx - 0.45 * UM - 1.6 * UM), q.nuOff.y * sy, q.nuOff.z)); }
      const uh = hero ? hero.ms[0].morphTargetInfluences[0] : mx; mVa.color.copy(vacBase).lerp(vacDark, uh * 0.75); update.plasU = uh; }
    pools.forEach((p) => p.end());
  }
  const P_w = (p, s) => wP.add(p, s);
  anchors.onEdgeF = (t, T) => { const u = update.plasU || 0, sx = 1 - (1 - shrink[0]) * u, sy = 1 - (1 - shrink[1]) * u; return ON0.clone().add(V(L0[0] * sx * 0.97, 0.3 * bb * sy, 0)); };
  return { anchors, update };
}
