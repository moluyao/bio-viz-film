// Scene: enzymes lower activation energy (人教版 必修1 5.1) — catalase (PDB 1DGF, human erythrocyte, tetramer, 4 hemes) splitting H2O2. 1 unit = 1 nm.
// The section plane z = 0 cuts the tetramer open through two heme active sites; H2O2 drifts in, 2 H2O2 → 2 H2O + O2 at a heme.
// A separate "bench" region (far away, own scale) holds the textbook experiment: four test tubes of H2O2 — room temp / 90 °C / FeCl3 / liver extract.
import * as THREE from 'three';
import { V, ease, win, Builder, Pool, capify, GEO } from './lib.js';

const MOL = { '1DGF': await (await fetch('./molM/1DGF.json')).json() };
const LIG = Object.fromEntries(await Promise.all(['OXY', 'BGC'].map(async (id) => [id, await (await fetch(`./ligM/${id}.json`)).json()])));

export const PALETTE = {
  cat: '#3fa7d6', heme: '#c0262d', ndp: '#f2a93b', O: '#ff4d4d', H: '#ffffff', C: '#d9dde6', glucose: '#facc15', o2: '#ff9f1c', flash: '#fff3b0',
  glass: '#dff3ff', liquid: '#4aa8e8', bubble: '#ffffff', rack: '#c9b79c', liver: '#b5523b', fecl: '#e8a33c', h2o2: '#ff6b6b', water: '#7cc4ff',
};
const CLS = { 1: 'heme', 3: 'ndp', 9: 'heme' };

export function build(scene, seed) {
  const b = new Builder(scene, seed), R = b.R, rr = (a, c) => a + (c - a) * R(), col = (k) => new THREE.Color(PALETTE[k]);
  const ZM = -0.25;
  // ---------- bead material: whole beads dropped above the cut ----------
  const CUTU = { value: 1e6 }; globalThis.__beadCut = CUTU;
  const beadMat = (() => { const m = b.mat('#ffffff', { vertexColors: true, roughness: 0.5, clearcoat: 0.15, sheen: 0.25, emissive: '#ffffff', emissiveIntensity: 0 }); m.clipping = false; m.clippingPlanes = [];
    m.onBeforeCompile = (sh) => { sh.uniforms.uBeadCut = CUTU;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aCtr; varying float vCtrZ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCtrZ = (modelMatrix * vec4(aCtr, 1.0)).z;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uBeadCut; varying float vCtrZ;').replace('#include <clipping_planes_fragment>', 'if (vCtrZ > uBeadCut) discard;\n#include <clipping_planes_fragment>'); };
    m.customProgramCacheKey = () => 'ebead'; return capify(m, 0.72); })();
  const ICO = new THREE.IcosahedronGeometry(1, 1); ICO.deleteAttribute('uv');
  function beadGeo(beads, base) {
    const ip = ICO.attributes.position.array, nv = ip.length / 3, n = beads.length, pos = new Float32Array(n * nv * 3), nor = new Float32Array(pos.length), cl = new Float32Array(pos.length), ctr = new Float32Array(pos.length), c = new THREE.Color(), cb = col(base);
    beads.forEach((bd, i) => { const [x, y, z, r, k] = bd; c.copy(CLS[k] ? col(CLS[k]) : cb); if (!CLS[k]) c.multiplyScalar(0.88 + 0.24 * ((i * 2654435761 >>> 0) % 1000) / 1000);
      for (let v = 0; v < nv; v++) { const o = (i * nv + v) * 3, l = Math.hypot(ip[v * 3], ip[v * 3 + 1], ip[v * 3 + 2]);
        pos[o] = x + ip[v * 3] * r; pos[o + 1] = y + ip[v * 3 + 1] * r; pos[o + 2] = z + ip[v * 3 + 2] * r; nor[o] = ip[v * 3] / l; nor[o + 1] = ip[v * 3 + 1] / l; nor[o + 2] = ip[v * 3 + 2] / l;
        ctr[o] = x; ctr[o + 1] = y; ctr[o + 2] = z; cl[o] = c.r; cl[o + 1] = c.g; cl[o + 2] = c.b; } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.BufferAttribute(cl, 3)); g.setAttribute('aCtr', new THREE.BufferAttribute(ctr, 3)); return g; }

  // ---------- catalase: orient so two hemes sit on the section plane, the rest of the tetramer behind it ----------
  const M = MOL['1DGF'], H = M.sites.HEM.map((p) => V(...p));
  let best = null;
  for (let a = 0; a < 4; a++) for (let c2 = a + 1; c2 < 4; c2++) { const d = H[a].clone().sub(H[c2]).normalize(), q0 = new THREE.Quaternion().setFromUnitVectors(d, V(1, 0, 0));
    for (let k = 0; k < 72; k++) { const q = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), k * Math.PI / 36).multiply(q0), z = H[a].clone().applyQuaternion(q).z; if (!best || z > best.z) best = { q, z, a, c2 }; } }
  const mCat = new THREE.Matrix4().compose(V(0, 0, ZM - best.z), best.q, V(1, 1, 1));
  const catMesh = new THREE.Mesh(beadGeo(M.fine, 'cat'), beadMat); catMesh.matrixAutoUpdate = false; catMesh.matrix.copy(mCat); catMesh.frustumCulled = false; scene.add(catMesh);
  const sites = [H[best.a], H[best.c2]].map((p) => p.clone().applyMatrix4(mCat));   // active-site hemes on the cut face
  const allHeme = H.map((p) => p.clone().applyMatrix4(mCat));

  // ---------- small molecules (drawn ×1.6 for legibility) ----------
  const P = {}; for (const e of ['O', 'H', 'C']) P[e] = new Pool(scene, GEO.s1, b.mat(PALETTE[e], { roughness: 0.35, emissive: PALETTE[e], emissiveIntensity: e === 'O' ? 0.35 : 0.2 }), 1400);
  P.o2 = new Pool(scene, GEO.s1, b.mat(PALETTE.o2, { roughness: 0.3, emissive: PALETTE.o2, emissiveIntensity: 0.7 }), 300);
  P.glu = new Pool(scene, GEO.s1, b.mat(PALETTE.glucose, { roughness: 0.3, emissive: PALETTE.glucose, emissiveIntensity: 0.5 }), 80);
  P.flash = new Pool(scene, GEO.s3, b.mat(PALETTE.flash, { emissive: '#ffd34d', emissiveIntensity: 1.4, transparent: true, opacity: 0.4, depthWrite: false }), 20);
  P.halo = new Pool(scene, GEO.s3, b.mat('#ffe3ea', { emissive: '#ff4f7a', emissiveIntensity: 0.6, transparent: true, opacity: 0.12, depthWrite: false }), 20);
  const S = 2.2, tmp = V(), ZF = 0.85;   /* reacting molecules drawn just in front of the cut face */
  const qOf = (sd, t) => new THREE.Quaternion().setFromEuler(new THREE.Euler(sd + t * 0.9, sd * 2 + t * 0.7, sd * 0.7 + t * 0.5));
  const H2O2 = [[0.0735, 0, 0, 'O'], [-0.0735, 0, 0, 'O'], [0.1, 0.09, 0.02, 'H'], [-0.1, -0.02, 0.09, 'H']];
  const H2O = [[0, 0, 0, 'O'], [0.076, 0.059, 0, 'H'], [-0.076, 0.059, 0, 'H']];
  const RAD = { O: 0.15, H: 0.11, C: 0.16 };
  function draw(atoms, p, q, s = S, pool) { for (const a of atoms) { tmp.set(a[0], a[1], a[2]).applyQuaternion(q).multiplyScalar(s).add(p); (pool ? P[pool] : P[a[3]]).add(tmp, RAD[a[3]] * s); } }
  const o2 = (p, q) => { for (const sg of [-1, 1]) P.o2.add(tmp.set(0.06 * sg, 0, 0).applyQuaternion(q).multiplyScalar(S).add(p), 0.16 * S); };
  // bulk H2O2 in front of / around the enzyme
  const bulk = []; for (let k = 0; k < 70; k++) bulk.push({ p: V(rr(-14, 14), rr(-11, 11), rr(-5, 0.6)), sd: rr(0, 9) });

  // ---------- bench: the textbook H2O2 experiment (own scale, units ≈ 0.15 mm) ----------
  const TB = V(30000, 0, -24), tubes = [];
  { const glass = b.mat(PALETTE.glass, { transparent: true, opacity: 0.22, roughness: 0.05, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide });
    const liquid = b.mat(PALETTE.liquid, { transparent: true, opacity: 0.72, roughness: 0.15, depthWrite: false });
    const rack = b.mat(PALETTE.rack, { roughness: 0.7 });
    const bodyG = new THREE.CylinderGeometry(9, 9, 110, 48, 1, true), botG = new THREE.SphereGeometry(9, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), liqG = new THREE.CylinderGeometry(8.2, 8.2, 52, 40), liqB = new THREE.SphereGeometry(8.2, 28, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
    const rimG = new THREE.TorusGeometry(9.3, 0.9, 10, 48).rotateX(Math.PI / 2);
    for (let i = 0; i < 4; i++) { const c = TB.clone().add(V((i - 1.5) * 34, 0, 0)), add = (g, m, y) => { const me = new THREE.Mesh(g, m); me.position.copy(c).add(V(0, y, 0)); me.frustumCulled = false; scene.add(me); return me; };
      add(liqG, liquid, -14); add(liqB, liquid, -40); add(bodyG, glass, 15); add(botG, glass, -40); add(rimG, glass, 70); tubes.push({ c, rate: [0, 0.25, 1.4, 9][i], sd: i * 3.1 }); }
    const bar = new THREE.Mesh(new THREE.BoxGeometry(150, 6, 22), rack); bar.position.copy(TB).add(V(0, 26, 0)); scene.add(bar);
    const base = new THREE.Mesh(new THREE.BoxGeometry(150, 5, 30), rack); base.position.copy(TB).add(V(0, -52, 0)); scene.add(base);
    // tube labels (canvas sprites)
    const labels = [['1', '常温'], ['2', '90 ℃ 水浴'], ['3', 'FeCl₃ 溶液'], ['4', '肝脏研磨液']];
    labels.forEach(([n, s], i) => { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const g = cv.getContext('2d');
      g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(16, 40, 480, 176, 40); g.fill();
      g.fillStyle = i === 3 ? '#0f9d94' : '#14213d'; g.font = '900 92px "Microsoft YaHei UI", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 96, 130);
      g.font = '800 60px "Microsoft YaHei UI", sans-serif'; g.textAlign = 'left'; g.fillStyle = '#0b1220'; g.fillText(s, 160, 132);
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, depthWrite: false, depthTest: false, fog: false, toneMapped: false })); sp.scale.set(32, 16, 1); sp.position.copy(tubes[i].c).add(V(0, -64, 12)); sp.frustumCulled = false; scene.add(sp); }); }
  P.bub = new Pool(scene, GEO.s2, b.mat(PALETTE.bubble, { transparent: true, opacity: 0.92, roughness: 0.05, clearcoat: 1, emissive: '#ffffff', emissiveIntensity: 0.35 }), 900);
  const bubs = tubes.map((tb) => Array.from({ length: Math.ceil(tb.rate * 22) }, (_, k) => ({ x: rr(-6.5, 6.5), z: rr(-6.5, 6.5), ph: rr(0, 1), r: tb.rate > 5 ? rr(0.6, 2.2) : rr(0.5, 1.3), sp: rr(0.8, 1.3) })));

  // ---------- reactions at the active sites ----------
  function cycle(site, u, sd, k) {   // u ∈ [0,1): two H2O2 arrive (0–0.45), flash (0.45–0.55), O2 + 2 H2O leave (0.55–1)
    const dir = [V(-0.8, 0.9, 0.9).normalize(), V(0.9, 0.6, 0.9).normalize(), V(-0.3, -1, 0.8).normalize()];
    if (u < 0.5) { for (let j = 0; j < 2; j++) { const e = ease(Math.min(1, u / (0.42 + j * 0.06))), from = site.clone().addScaledVector(dir[j], 7).setZ(ZF), to = site.clone().add(V(j ? 0.45 : -0.45, 0.15, 0)).setZ(ZF);
      draw(H2O2, from.lerp(to, e), qOf(sd + j * 2, u * 6 + k)); } }
    else { const e = ease(win(u, 0.52, 1)); const q = qOf(sd + 5, u * 5 + k);
      o2(site.clone().add(V(0, 0.2, 0)).addScaledVector(dir[2].clone().multiply(V(1, -1, 0)), e * 7).setZ(ZF), q);
      draw(H2O, site.clone().add(V(-0.45, 0, 0)).addScaledVector(dir[0], e * 6.5).setZ(ZF), q); draw(H2O, site.clone().add(V(0.45, 0, 0)).addScaledVector(dir[1], e * 6.5).setZ(ZF), q); }
    if (u > 0.42 && u < 0.62) P.flash.add(site.clone().setZ(ZF - 0.2), 0.55 * Math.sin(Math.PI * win(u, 0.42, 0.62)) + 0.01); }

  function update(t, T) {
    Object.values(P).forEach((p) => p.begin());
    // bench bubbles (rate per tube; liver extract vigorous with foam)
    if (T.bench && t > T.bench[0] - 0.5 && t < T.bench[1] + 0.5) tubes.forEach((tb, i) => { for (const bb of bubs[i]) { const u = ((t - T.bench[0]) * 0.55 * bb.sp + bb.ph) % 1; P.bub.add(V(tb.c.x + bb.x + Math.sin(u * 9 + bb.ph * 7) * 0.6, tb.c.y - 44 + u * 56, tb.c.z + bb.z), bb.r * (0.7 + 0.5 * u)); }
      if (tb.rate > 5) for (let k = 0; k < 70; k++) { const a = k * 2.399, rad = 7.2 * Math.sqrt((k % 35) / 35), h = 12 + (k < 35 ? 0 : 2.2) + Math.sin(t * 3 + k) * 0.5; P.bub.add(V(tb.c.x + Math.cos(a) * rad, tb.c.y + h, tb.c.z + Math.sin(a) * rad), 1.5 + (k % 5) * 0.25); } });
    // drifting bulk H2O2
    for (const m of bulk) { const p = m.p.clone().add(V(Math.sin(t * 0.5 + m.sd) * 1.2, Math.cos(t * 0.4 + m.sd * 1.3) * 1.0, 0)); if (Math.hypot(p.x - sites[0].x, p.y - sites[0].y) < 3 || Math.hypot(p.x - sites[1].x, p.y - sites[1].y) < 3) continue; draw(H2O2, p, qOf(m.sd, t)); }
    // catalysis: slow cycles in 'react', then fast ('fast' — many per second, time-compressed)
    if (T.react) { const [a0, a1] = T.react; sites.forEach((st, k) => { if (t < a0 || t > a1) return; const lt = t - a0, per = k ? 2.6 : 2.2; cycle(st, ((lt + k * 0.7) / per) % 1, k * 3, k); }); }
    if (T.fast) { const [a0, a1] = T.fast; sites.forEach((st, k) => { if (t < a0 || t > a1) return; const lt = t - a0, sp = 0.45 + 2.4 * ease(Math.min(1, lt / 3)), ph = lt * sp + k * 0.37 + 0.5 * lt * lt * 0.0; cycle(st, (ph + k * 0.5) % 1, k * 3 + Math.floor(ph), k); }); }
    // specificity: a glucose drifts to the channel mouth, does not fit, and drifts away
    update.gp = null; if (T.spec && t > T.spec[0] && t < T.spec[1]) { const u = win(t, T.spec[0], T.spec[1]), st = sites[0], dir = V(-0.6, 1, 0.9).normalize(), d = 9 - 6.5 * Math.sin(Math.PI * Math.min(1, u * 1.15)) ** 0.8;
      const p = st.clone().addScaledVector(dir, d).add(V(u > 0.5 ? (u - 0.5) * 6 : 0, 0, 0)).setZ(ZF); const q = qOf(1.2, t); LIG.BGC.atoms.forEach((a) => { tmp.set(a[0], a[1], a[2]).applyQuaternion(q).multiplyScalar(S).add(p); P.glu.add(tmp, (a[3] === 'C' ? 0.16 : 0.15) * S); }); P.halo.add(p, 0.9); update.gp = p;
      const uu = (t - T.spec[0]) / 2.4 % 1; cycle(sites[1], uu, 7, 2); }
    Object.values(P).forEach((p) => p.end());
  }
  const anchors = { site: sites[0].clone(), site2: sites[1].clone(), cat: V(0, 0, ZM - best.z * 0.5), bench: TB.clone().add(V(0, -6, 0)), tube4: tubes[3].c.clone().add(V(0, 8, 0)), tube1: tubes[0].c.clone(),
    glu: () => (update.gp ? update.gp.clone() : sites[0].clone()), mid: sites[0].clone().lerp(sites[1], 0.5), catHi: V(0, 7, ZM - best.z * 0.5), catDn: V(0, -1.6, ZM - best.z * 0.5) };
  return { anchors, update, palette: PALETTE, setPalette: () => {}, stats: { beads: M.fine.length } };
}
