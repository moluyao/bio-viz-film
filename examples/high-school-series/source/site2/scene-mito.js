// Scene: mitochondrion → crista membrane with REAL respiratory-chain structures (bead models from PDB/OPM) + small molecules (ball-and-stick, true size).
// EP08 细胞呼吸（人教版 必修1 5.3）. 1 unit = 1 nm. Mitochondrion long axis = y; cristae = flattened sacs (discs, axis y) attached to the inner boundary membrane,
// alternating left/right; section plane z = cut. OPM frame: membrane normal z, matrix at −z, IMS / crista lumen at +z (checked: ATP synthase F1 −11.5, complex I arm −11, cyt c side +).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { V, ease, win, clamp01, Builder, Pool, keepify, capify, flipWinding, GEO } from './lib.js';

const IDS = ['5LC5', '1BE3', '1OCC', '6ZPO', '1HRC'];
const MOL = Object.fromEntries(await Promise.all(IDS.map(async (id) => [id, await (await fetch(`./mol/${id}.json`)).json()])));
const LIG = Object.fromEntries(await Promise.all(['GLC', 'PYR', 'LAC', 'EOH', 'CO2', 'OXY', 'HOH'].map(async (id) => [id, await (await fetch(`./ligR/${id}.json`)).json()])));
const ATPL = await (await fetch('./lig/ATP.json')).json();

export const PALETTE = {
  outer: '#f6a96b', inner: '#e8604c', cristae: '#e8604c', matrixP: '#f5b896', cytoP: '#d8e0ec',
  c1: '#3a7bf2', c3: '#ff9f1c', c4: '#21b5a5', atp: '#9b5cff', rotor: '#ff4fa0', cytc: '#e5383b', metal: '#ff2a2a',
  hdot: '#ffd60a', elec: '#fff27a', o2: '#ef4444', water: '#7fd4ff', atpMol: '#ff7a00', energy: '#ffe066',
  glu: '#b45309', pyr: '#14b8a6', eoh: '#a855f7', lac: '#ec4899', co2: '#6b7280', oxyA: '#ef4444', hydA: '#ffffff', bond: '#d6dbe3',
};
const COMPLEX = { '5LC5': 'c1', '1BE3': 'c3', '1OCC': 'c4', '6ZPO': 'atp', '1HRC': 'cytc' };

export function build(scene, seed) {
  const b = new Builder(scene, seed), R = b.R, rr = (a, c) => a + (c - a) * R();
  const col = (k) => new THREE.Color(PALETTE[k]);
  const M = {};
  const mat = (k, o = {}) => (M[k] = keepify(capify(b.mat(PALETTE[k], o))));
  mat('outer', { roughness: 0.55 }); mat('inner', { roughness: 0.5 }); mat('cristae', { roughness: 0.5 });
  const CUTU = { value: 1e6 }; globalThis.__beadCut = CUTU;
  const mkBeadMat = (inst) => { const m = b.mat('#ffffff', { vertexColors: true, roughness: 0.5, clearcoat: 0.15, sheen: 0.25 }); m.clipping = false; m.clippingPlanes = [];
    m.onBeforeCompile = (sh) => { sh.uniforms.uBeadCut = CUTU;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aCtr; varying float vCtrZ;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (inst ? 'vCtrZ = (modelMatrix * instanceMatrix * vec4(aCtr, 1.0)).z;' : 'vCtrZ = (modelMatrix * vec4(aCtr, 1.0)).z;'));
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uBeadCut; varying float vCtrZ;').replace('#include <clipping_planes_fragment>', 'if (vCtrZ > uBeadCut) discard;\n#include <clipping_planes_fragment>'); };
    m.customProgramCacheKey = () => 'bead' + (inst ? 'I' : 'M'); return m; };
  const beadMat = mkBeadMat(true), beadMatM = mkBeadMat(false);
  const glow = (k, ei = 1.6, o = {}) => (M[k] = b.mat(PALETTE[k], { emissive: PALETTE[k], emissiveIntensity: ei, roughness: 0.3, ...o }));
  glow('hdot', 0.6); glow('elec', 2.0); glow('o2', 0.55); glow('water', 0.35); glow('atpMol', 0.9); glow('energy', 1.8);

  // ---------- bead geometry ----------
  const ICO = [0, 1].map((d) => { const g = new THREE.IcosahedronGeometry(1, d); g.deleteAttribute('uv'); return g; });
  function beadGeo(beads, det, base, sel) {
    const ico = ICO[det], ip = ico.attributes.position.array, nv = ip.length / 3;
    const list = sel ? beads.filter(sel) : beads, pos = new Float32Array(list.length * nv * 3), nor = new Float32Array(pos.length), cl = new Float32Array(pos.length), ctr = new Float32Array(pos.length);
    const cBase = col(base), cMet = col('metal'), c = new THREE.Color();
    list.forEach((bd, i) => { const [x, y, z, r, k] = bd; c.copy(k === 5 || k === 1 || k === 9 ? cMet : cBase);
      if (k === 0 || k === 3) { const j = 0.9 + 0.2 * ((i * 2654435761 >>> 0) % 1000) / 1000; c.multiplyScalar(j); }
      for (let v = 0; v < nv; v++) { const o = (i * nv + v) * 3; pos[o] = x + ip[v * 3] * r; pos[o + 1] = y + ip[v * 3 + 1] * r; pos[o + 2] = z + ip[v * 3 + 2] * r;
        const l = Math.hypot(ip[v * 3], ip[v * 3 + 1], ip[v * 3 + 2]); nor[o] = ip[v * 3] / l; nor[o + 1] = ip[v * 3 + 1] / l; nor[o + 2] = ip[v * 3 + 2] / l;
        ctr[o] = x; ctr[o + 1] = y; ctr[o + 2] = z; cl[o] = c.r; cl[o + 1] = c.g; cl[o + 2] = c.b; } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(cl, 3)); g.setAttribute('aCtr', new THREE.BufferAttribute(ctr, 3)); return g;
  }
  const GEOC = {}, GEOF = {};
  for (const id of IDS) GEOC[id] = beadGeo(MOL[id].coarse, 0, COMPLEX[id]);
  const frame = (p, lumenDir, th) => { const Zw = V(0, lumenDir, 0), Xw = V(Math.cos(th), 0, Math.sin(th)), Yw = V().crossVectors(Zw, Xw); return new THREE.Matrix4().makeBasis(Xw, Yw, Zw).setPosition(p); };
  const instAdd = new Map();
  const put = (id, m, lod = 'c') => { const k = id + '|' + lod; if (!instAdd.has(k)) instAdd.set(k, []); instAdd.get(k).push(m); };

  // ---------- mitochondrion: capsule (radius RM, cylinder half-length HL) with outer + inner boundary membrane ----------
  const RM = 380, HL = 640, TH = 5, GAP = 14;
  const capsuleShell = (r, th) => {
    const prof = (rr0) => { const pts = []; for (let i = 0; i <= 24; i++) { const a = -Math.PI / 2 + (Math.PI / 2) * i / 24; pts.push(new THREE.Vector2(Math.max(1e-3, rr0 * Math.cos(a)), -HL + rr0 * Math.sin(a))); }
      for (let i = 0; i <= 24; i++) { const a = (Math.PI / 2) * i / 24; pts.push(new THREE.Vector2(Math.max(1e-3, rr0 * Math.cos(a)), HL + rr0 * Math.sin(a))); } return pts; };
    const o = new THREE.LatheGeometry(prof(r), 160), i2 = flipWinding(new THREE.LatheGeometry(prof(r - th), 160)); o.deleteAttribute('uv'); i2.deleteAttribute('uv'); return mergeGeometries([o, i2]); };
  b.mesh(capsuleShell(RM, TH), M.outer); b.mesh(capsuleShell(RM - GAP, TH), M.inner);
  const RIN = RM - GAP - TH;   // inner surface of the inner boundary membrane
  const rinAt = (y) => { const d = Math.abs(y) - HL; return d <= 0 ? RIN : Math.sqrt(Math.max(0, RIN * RIN - d * d)); };
  const inMatrix = (p, m = 0) => { const d = Math.max(0, Math.abs(p.y) - HL); return Math.hypot(p.x, p.z, d) < RIN - m; };
  const inCell = (p) => { const d = Math.max(0, Math.abs(p.y) - HL); return Math.hypot(p.x, p.z, d) > RM + 3; };

  // ---------- cristae: flattened sacs (4 nm membrane, lumen ~12 nm) ----------
  const HO = 10, MID = 8;
  const discGeo = (() => { const prof = (h, R0) => { const pts = []; for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + Math.PI * i / 10; pts.push(new THREE.Vector2(R0 + h * Math.cos(a), h * Math.sin(a))); } return [new THREE.Vector2(0, -h), ...pts, new THREE.Vector2(0, h)]; };
    const o = new THREE.LatheGeometry(prof(HO, 100 - HO), 96), i2 = flipWinding(new THREE.LatheGeometry(prof(HO - 4, 100 - HO), 96)); o.deleteAttribute('uv'); i2.deleteAttribute('uv'); return mergeGeometries([o, i2]); })();
  const HERO = { y: 0, side: -1, R: 232, z: -24 }; HERO.x = HERO.side * (RIN - HERO.R - 6);
  const cris = [HERO];
  { let y = HERO.y, side = HERO.side; for (const dir of [1, -1]) { y = HERO.y; side = HERO.side;
      for (let k = 0; k < 40; k++) { y += dir * rr(62, 96); side = -side; if (Math.abs(y) > HL + RIN - 60) break; const ri = rinAt(y), Rc = Math.min(rr(170, 245), ri * 0.68); if (Rc < 60) continue;
        cris.push({ y, side, R: Rc, x: side * (ri - Rc - 6), z: rr(-40, 20) }); } } }
  b.inst(discGeo, M.cristae, cris.map((c) => ({ p: V(c.x, c.y, c.z), s: V(c.R / 100, 1, c.R / 100) })), 0);
  const inCrista = (p, m) => cris.some((c) => Math.abs(p.y - c.y) < HO + m && Math.hypot(p.x - c.x, p.z - c.z) < c.R + m);

  // ---------- hero crista: real complexes on its matrix-facing membranes near the section ----------
  const memb = [{ y: HERO.y + MID, lumenDir: -1, top: true }, { y: HERO.y - MID, lumenDir: 1, top: false }];
  const FOOT = {}; for (const id of ['5LC5', '1BE3', '1OCC', '6ZPO']) FOOT[id] = Math.max(...MOL[id].coarse.filter((bd) => Math.abs(bd[2]) < 2.5).map((bd) => Math.hypot(bd[0], bd[1]))) * 0.9;
  const placed = [];
  const BG = new Map(), BC = 3, bv = V();
  const beadsW = (id, m) => MOL[id].coarse.map((bd) => { bv.set(bd[0], bd[1], bd[2]).applyMatrix4(m); return [bv.x, bv.y, bv.z, bd[3]]; });
  const bgHit = (ws, tol = 0.2) => ws.some(([x, y, z, r]) => { const cx = Math.floor(x / BC), cy = Math.floor(y / BC), cz = Math.floor(z / BC);
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) { const a = BG.get((cx + dx) + ',' + (cy + dy) + ',' + (cz + dz)); if (a) for (const o of a) if (Math.hypot(x - o[0], y - o[1], z - o[2]) < r + o[3] - tol) return true; } return false; });
  const bgAdd = (ws) => ws.forEach((w) => { const k = Math.floor(w[0] / BC) + ',' + Math.floor(w[1] / BC) + ',' + Math.floor(w[2] / BC); if (!BG.has(k)) BG.set(k, []); BG.get(k).push(w); });
  const tryPlace = (id, mb, x, z, th) => { const r = FOOT[id]; if (Math.hypot(x - HERO.x, z - HERO.z) > HERO.R - r - 6) return false;
    for (const q of placed) if (q.mb === mb && Math.hypot(q.x - x, q.z - z) < q.r + r + 0.6) return false;
    const m = frame(V(x, mb.y, z), mb.lumenDir, th), ws = beadsW(id, m); if (bgHit(ws)) return false; bgAdd(ws); placed.push({ id, mb, x, z, r, m, th }); return m; };
  const tryNear = (id, mb, x, z, th) => { for (let k = 0; k < 40; k++) { const m = tryPlace(id, mb, x + (k ? (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.8 : 0), z, th); if (m) return m; } return null; };
  const mTop = memb[0], tipX = HERO.x + HERO.R;
  const H = { c1: tryNear('5LC5', mTop, tipX - 140, -2.5, 0), c3: tryNear('1BE3', mTop, tipX - 113, -2.0, 0.5), c4: tryNear('1OCC', mTop, tipX - 92, -1.5, 0.3), atp: tryNear('6ZPO', mTop, tipX - 46, -1.5, 0.2) };
  const heroN = placed.length;
  memb.forEach((mb) => { for (let k = 0; k < 2600; k++) { const x = HERO.x + rr(-HERO.R, HERO.R), z = Math.abs(x - (tipX - 100)) < 90 ? rr(-120, -24) : rr(-120, 4), th = rr(0, Math.PI * 2), u = R(), rim = Math.hypot(x - HERO.x, z - HERO.z) > HERO.R - 34;
      const id = rim ? (u < 0.75 ? '6ZPO' : '1OCC') : (u < 0.2 ? '5LC5' : u < 0.48 ? '1BE3' : u < 0.85 ? '1OCC' : '6ZPO'); tryPlace(id, mb, x, z, th); } });
  placed.forEach((q, i) => put(q.id, q.m, i < heroN ? 'f' : 'c'));
  // other cristae: single-blob complexes near the section (wide-shot texture)
  const blobs = { a: [], b: [] };
  cris.slice(1).forEach((c) => { for (const s of [1, -1]) for (let k = 0; k < c.R * 0.16; k++) { const x = c.x + rr(-c.R, c.R), z = rr(-26, 2); if (Math.hypot(x - c.x, z - c.z) > c.R - 8) continue;
    (R() < 0.5 ? blobs.a : blobs.b).push({ p: V(x, c.y + s * (MID + 3.5), z), s: V(rr(4.5, 6.5), 4.5, rr(4.5, 6.5)) }); } });
  b.inst(GEO.s2, b.mat(PALETTE.atp, { roughness: 0.6 }), blobs.a, 0.25); b.inst(GEO.s2, b.mat(PALETTE.c4, { roughness: 0.6 }), blobs.b, 0.25);
  // ATP synthase hero: stator + rotor (rotor = γδε + c₈ ring, bovine)
  const atpRotorGeo = beadGeo(MOL['6ZPO'].fine, 1, 'rotor', (bd) => bd[5] === 1), atpStatorGeo = beadGeo(MOL['6ZPO'].fine, 1, 'atp', (bd) => bd[5] !== 1);
  for (const [k, ms] of instAdd) { const [id, lod] = k.split('|'); if (id === '6ZPO' && lod === 'f') continue;
    const geo = lod === 'f' ? (GEOF[id] ||= beadGeo(MOL[id].fine, 1, COMPLEX[id])) : GEOC[id];
    const im = new THREE.InstancedMesh(geo, beadMat, ms.length); ms.forEach((m, i) => im.setMatrixAt(i, m)); im.frustumCulled = false; im.userData.bead = { mol: id, lod }; scene.add(im); }
  const atpStator = new THREE.Mesh(atpStatorGeo, beadMatM); atpStator.matrixAutoUpdate = false; atpStator.matrix.copy(H.atp); scene.add(atpStator);
  const atpRotor = new THREE.Mesh(atpRotorGeo, beadMatM); atpRotor.matrixAutoUpdate = false; atpRotor.matrix.copy(H.atp); scene.add(atpRotor);
  const rotC = (() => { const r = MOL['6ZPO'].fine.filter((bd) => bd[5] === 1); let x = 0, y = 0; r.forEach((bd) => { x += bd[0]; y += bd[1]; }); return [x / r.length, y / r.length]; })();
  const cytcMesh = new THREE.Mesh(beadGeo(MOL['1HRC'].fine, 1, 'cytc'), beadMatM); cytcMesh.frustumCulled = false; scene.add(cytcMesh);

  // ---------- molecule regions (clearings, true-size ball-and-stick) ----------
  const G1 = V(RM + 34, -40, -1.2);                 // cytosol (细胞质基质) — glycolysis + anaerobic second stage
  const G2 = V(tipX - 120, HERO.y + 52, -1.2);      // matrix (线粒体基质) — second stage
  const clear = [[G1, 11], [G2, 11]];
  const W = (m, p) => V(...p).applyMatrix4(m);
  const site = (id, nm, i = 0) => MOL[id].side_info.sites[nm][i];
  const c1F = W(H.c1, site('5LC5', 'FMN')), c1S = MOL['5LC5'].side_info.sites.SF4.map((p) => W(H.c1, p)).sort((a, c) => c.y - a.y);   // matrix → membrane
  const c1Q = W(H.c1, [-4, 0, -1.2]), c3Q = W(H.c3, site('1BE3', 'HEM', 0)), c3C = W(H.c3, site('1BE3', 'HEC', 0)), c4A = W(H.c4, site('1OCC', 'CU', 1)), c4H = W(H.c4, site('1OCC', 'HEA', 0));
  const c4M = W(H.c4, [0.4, 0.2, -4.2]);   // matrix-side exit near the O2 site
  const atpHead = W(H.atp, [0.3, 0.3, -12.5]);
  const lumY = HERO.y;   // crista lumen mid-plane

  // matrix: crowded soluble enzymes (blobs); cytosol: lighter crowding
  const mat2 = []; for (let k = 0; k < 520000 && mat2.length < 40000; k++) { const p = V(rr(-RIN, RIN), rr(-HL - RIN, HL + RIN), rr(-90, 3)); if (!inMatrix(p, 5) || inCrista(p, 6)) continue;
    if (clear.some(([c, r]) => Math.hypot(c.x - p.x, c.y - p.y) < r && p.z > -9)) continue; const s = rr(3.2, 5.2); if (Math.abs(p.x - (tipX - 100)) < 130 && p.y > HERO.y + 2 && p.y < HERO.y + 90 && p.z > -50 && bgHit([[p.x, p.y, p.z, s + 1.5]])) continue;
    if (Math.abs(p.x - (tipX - 100)) < 120 && p.y > HERO.y && p.y < HERO.y + 110 && p.z > -48) continue;   // keep the hero row readable
    mat2.push({ p, s }); }
  b.inst(GEO.s1, b.mat(PALETTE.matrixP, { roughness: 0.62 }), mat2, 0.22);
  const cyt = []; for (let k = 0; k < 300000 && cyt.length < 11000; k++) { const p = V(rr(-RM - 900, RM + 900), rr(-HL - RM - 700, HL + RM + 700), rr(-90, 3)); if (!inCell(p)) continue;
    if (clear.some(([c, r]) => Math.hypot(c.x - p.x, c.y - p.y) < r && p.z > -9)) continue; cyt.push({ p, s: rr(3, 5) }); }
  b.inst(GEO.s1, b.mat(PALETTE.cytoP, { roughness: 0.62 }), cyt, 0.22);

  // ---------- ball-and-stick renderer ----------
  const RADA = { C: 0.062, O: 0.058, N: 0.058, P: 0.072, H: 0.036 };
  const ap = {}; const apool = (k) => (ap[k] ||= new Pool(scene, GEO.s2, b.mat(PALETTE[k], { roughness: 0.32, clearcoat: 0.5 }), 400));
  ['glu', 'pyr', 'eoh', 'lac', 'co2', 'oxyA', 'hydA', 'atpMol'].forEach(apool);
  const bondP = new Pool(scene, new THREE.CylinderGeometry(1, 1, 1, 10), b.mat(PALETTE.bond, { roughness: 0.4 }), 900);
  const P = { h: new Pool(scene, GEO.s2, M.hdot, 160), e: new Pool(scene, GEO.s2, M.elec, 20), o2: new Pool(scene, GEO.s2, M.o2, 20), w: new Pool(scene, GEO.s2, M.water, 60), atp: new Pool(scene, GEO.s2, M.atpMol, 90), en: new Pool(scene, GEO.s2, M.energy, 60) };
  for (const k of ['e']) { P[k].m.material.depthTest = false; P[k].m.renderOrder = 10; }
  const atomKey = (el, tint) => (el === 'O' ? 'oxyA' : el === 'H' ? 'hydA' : tint);
  const tmp = V(), tmp2 = V();
  // atoms: [{p, el, tint, s}] ; bonds: [[i,j,s]]
  const drawAtoms = (atoms, bonds) => { for (const a of atoms) if (a.s > 0.01) ap[atomKey(a.el, a.tint)].add(a.p, RADA[a.el] * a.s);
    for (const [i, j, s] of bonds) { if (s < 0.02) continue; const A = atoms[i].p, B = atoms[j].p; tmp.copy(B).sub(A); const L = tmp.length(); if (L < 1e-4) continue; tmp2.copy(A).add(B).multiplyScalar(0.5); bondP.add(tmp2.clone(), V(0.022 * s, L, 0.022 * s), tmp.clone().normalize()); } };
  const place = (def, c, q) => def.atoms.map((a) => V(a[0], a[1], a[2]).applyQuaternion(q).add(c));
  const qOf = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
  const molAt = (def, c, q, tint, s = 1, bs = 1) => { const ps = place(def, c, q); return { atoms: ps.map((p, i) => ({ p, el: def.atoms[i][3], tint, s })), bonds: def.bonds.map(([i, j]) => [i, j, bs]) }; };
  const draw = (m) => drawAtoms(m.atoms, m.bonds);
  // morph: from atoms A (list of positions/elements) to target atoms, with index map; bonds fade between lists
  const lerpMol = (fromPs, toPs, map, els, tintA, tintB, u) => { const atoms = map.map(([i, j], n) => ({ p: fromPs[i].clone().lerp(toPs[j], u), el: els[n], tint: u < 0.5 ? tintA : tintB, s: 1 })); return atoms; };
  const ATP_CTR = (() => { let x = 0, y = 0, z = 0; ATPL.atoms.forEach((a) => { x += a[0]; y += a[1]; z += a[2]; }); const n = ATPL.atoms.length; return V(x / n, y / n, z / n); })();
  const ATPD = { atoms: ATPL.atoms.map((a) => [a[0] - ATP_CTR.x, a[1] - ATP_CTR.y, a[2] - ATP_CTR.z, a[3], a[4]]), bonds: ATPL.bonds || [] };
  const drawATP = (c, q, s) => { if (s < 0.02) return; for (let j = 0; j < 3; j++) P.atp.add(c.clone().add(V((j - 1) * 0.135, 0, 0)), 0.075 * s); };
  const drawATPmol = (c, q, s) => { if (s < 0.02) return; const ps = place(ATPD, c, q); ps.forEach((p, i) => { const el = ATPD.atoms[i][3]; ap[el === 'O' ? 'oxyA' : 'atpMol'].add(p, (RADA[el] || 0.06) * s); });
    for (const [i, j] of ATPD.bonds) { const A = ps[i], B = ps[j]; tmp.copy(B).sub(A); const L = tmp.length(); tmp2.copy(A).add(B).multiplyScalar(0.5); bondP.add(tmp2.clone(), V(0.02 * s, L, 0.02 * s), tmp.clone().normalize()); } };
  const burst = (c, t, t0, n = 10, r0 = 0.9) => { const age = t - t0; if (age < 0 || age > 1.2) return; const u = age / 1.2; for (let k = 0; k < n; k++) { const a = k * 2.399, d = r0 * (0.3 + u), y = Math.sin(k * 1.7) * 0.5; P.en.add(c.clone().add(V(Math.cos(a) * d, y * d, Math.sin(a) * d * 0.4)), 0.07 * (1 - u) + 0.01); } };
  const hd = (p, s) => P.h.add(p, s < 0.2 ? s * 0.55 : s);

  const ROT_TURN = 2.4;   // film seconds per rotor turn (illustrative); 3 ATP per turn
  const rotAngle = (t, T) => (t < T.syn[0] ? 0 : (t - T.syn[0]) / ROT_TURN * Math.PI * 2 * Math.min(1, (t - T.syn[0]) / 1.0 * 0.5 + 0.5));

  // glucose / pyruvate geometry for stage 1 and stage 6
  const qG = qOf(0.4, 0.3, 0.1), GL = place(LIG.GLC, G1, qG);
  const pyA0 = G1.clone().add(V(-0.5, 0.28, 0)), pyB0 = G1.clone().add(V(0.4, 0.04, 0));
  const qPA = qOf(0.2, 0.8, 0.3), qPB = qOf(-0.3, 2.2, 0.4);
  const PA = place(LIG.PYR, pyA0, qPA), PB = place(LIG.PYR, pyB0, qPB);
  const MAP_A = [[0, 0], [1, 3], [2, 5], [6, 1], [7, 2], [8, 4]], MAP_B = [[3, 0], [4, 3], [5, 5], [9, 1], [10, 2], [11, 4]];
  const PYRel = LIG.PYR.atoms.map((a) => a[3]);

  function update(t, T) {
    Object.values(P).forEach((p) => p.begin()); Object.values(ap).forEach((p) => p.begin()); bondP.begin();
    // ===== stage 1 (cytosol): glucose → 2 pyruvate + 4[H] + small energy (2 ATP) =====
    { const [g0, g1] = T.gly; const vis = t > g0 - 1.6 && t < g1 + 1.0;
      if (vis) { const u = ease(win(t, g0 + 0.9, g0 + 2.4)), spin = qOf(0, 0.25 * (t - g0), 0);
        const rot = (ps, c) => ps.map((p) => p.clone().sub(c).applyQuaternion(spin).add(c));
        const gl = rot(GL, G1), pa = rot(PA, pyA0), pb = rot(PB, pyB0);
        if (u <= 0) drawAtoms(gl.map((p, i) => ({ p, el: LIG.GLC.atoms[i][3], tint: 'glu', s: 1 })), LIG.GLC.bonds.map(([i, j]) => [i, j, 1]));
        else { const cur = new Array(12), half = new Array(12);
          MAP_A.forEach(([i, j]) => { cur[i] = gl[i].clone().lerp(pa[j], u); half[i] = 0; }); MAP_B.forEach(([i, j]) => { cur[i] = gl[i].clone().lerp(pb[j], u); half[i] = 1; });
          const atoms = cur.map((p, i) => ({ p, el: LIG.GLC.atoms[i][3], tint: u < 0.5 ? 'glu' : 'pyr', s: 1 }));
          const gb = 1 - ease(win(u, 0, 0.45)), nb = ease(win(u, 0.55, 1));
          const bonds = LIG.GLC.bonds.filter(([i, j]) => half[i] === half[j]).map(([i, j]) => [i, j, gb]);
          for (const [M2] of [[MAP_A], [MAP_B]]) for (const [bi, bj] of LIG.PYR.bonds) bonds.push([M2.find(([, j]) => j === bi)[0], M2.find(([, j]) => j === bj)[0], nb]);
          drawAtoms(atoms, bonds);
          // 4 [H] and 2 ATP (small energy)
          for (let k = 0; k < 4; k++) { const w = ease(win(t, g0 + 1.6 + k * 0.12, g0 + 3.4 + k * 0.12)); if (w > 0) hd(G1.clone().add(V(Math.cos(k * 1.57 + 0.6) * (0.25 + 0.5 * w), 0.1 + Math.sin(k * 1.57 + 0.6) * (0.2 + 0.32 * w), 0.3)), 0.11); }
          for (let k = 0; k < 2; k++) { const w = ease(win(t, g0 + 2.4 + k * 0.3, g0 + 3.4 + k * 0.3)); burst(G1.clone().add(V(-0.22 + 0.44 * k, -0.48 - 0.26 * k, 0.2)), t, g0 + 2.4 + k * 0.3, 10, 0.6); drawATP(G1.clone().add(V(-0.22 + 0.44 * k, -0.48 - 0.26 * k, 0.2)), qOf(0.25, 0.4, 1.57), w); } } } }
    // ===== stage 2 (matrix): pyruvate + 3 H2O → 3 CO2 + [H] + small energy =====
    { const [m0, m1] = T.mat; if (t > m0 - 1.8 && t < m1 + 1.0) { const spin = qOf(0, 0.2 * (t - m0), 0), cIn = G2.clone().add(V(-0.6, 0.3, 0)).lerp(G2, ease(win(t, m0 - 1.6, m0 + 0.4)));
        const py = place(LIG.PYR, cIn, qPA.clone().multiply(spin)), u = ease(win(t, m0 + 1.1, m0 + 2.6));
        const wPos = [0, 1, 2].map((k) => G2.clone().add(V(Math.cos(k * 2.09 + 0.4), Math.sin(k * 2.09 + 0.4), 0.15).multiplyScalar(0.82 - 0.3 * ease(win(t, m0 - 0.6, m0 + 1.1)))));
        const ws = wPos.map((c, k) => place(LIG.HOH, c, qOf(k, 0.4 * t + k, 0.2)));
        const co = [0, 1, 2].map((k) => { const a = k * 2.09 + 1.2, d = 0.45 + 0.3 * ease(win(t, m0 + 2.3, m0 + 4.6)); return place(LIG.CO2, G2.clone().add(V(Math.cos(a) * d, Math.sin(a) * d, 0.1)), qOf(0.3 * k, a, 0.4)); });
        if (u <= 0) { draw({ atoms: py.map((p, i) => ({ p, el: PYRel[i], tint: 'pyr', s: 1 })), bonds: LIG.PYR.bonds.map(([i, j]) => [i, j, 1]) });
          ws.forEach((w) => drawAtoms(w.map((p, i) => ({ p, el: LIG.HOH.atoms[i][3], tint: 'water', s: 1 })), LIG.HOH.bonds.map(([i, j]) => [i, j, 1]))); }
        else { const pC = [0, 3, 5], pO = [1, 2, 4];
          for (let k = 0; k < 3; k++) { const atoms = [{ p: py[pC[k]].clone().lerp(co[k][0], u), el: 'C', tint: 'co2', s: 1 }, { p: py[pO[k]].clone().lerp(co[k][1], u), el: 'O', tint: 'co2', s: 1 }, { p: ws[k][0].clone().lerp(co[k][2], u), el: 'O', tint: 'co2', s: 1 }];
            drawAtoms(atoms, [[0, 1, ease(win(u, 0.5, 1))], [0, 2, ease(win(u, 0.5, 1))]]);
            // water H → [H]
            for (let h = 1; h <= 2; h++) { const w = ease(win(t, m0 + 1.4, m0 + 3.6)); hd(ws[k][h].clone().lerp(G2.clone().add(V(Math.cos(k * 2.09 + h * 0.9) * 0.75, Math.sin(k * 2.09 + h * 0.9) * 0.5 + 0.1, 0.4)), w), 0.11); } }
          const pb = 1 - ease(win(u, 0, 0.4)); if (pb > 0.02) drawAtoms(py.map((p, i) => ({ p: i === 0 || i === 3 || i === 5 ? p.clone().lerp(co[[0, 3, 5].indexOf(i)][0], u) : p.clone().lerp(co[[1, 2, 4].indexOf(i)][1], u), el: PYRel[i], tint: 'pyr', s: 0 })), LIG.PYR.bonds.map(([i, j]) => [i, j, pb]));
          for (let k = 0; k < 4; k++) { const w = ease(win(t, m0 + 1.6, m0 + 3.6)); hd(G2.clone().add(V(Math.cos(k * 1.57 + 0.3) * 0.8 * w, Math.sin(k * 1.57 + 0.3) * 0.6 * w + 0.1, 0.5)), 0.11); }
          const wa = ease(win(t, m0 + 2.6, m0 + 3.6)); burst(G2.clone().add(V(0, -0.75, 0.2)), t, m0 + 2.6, 10, 0.6); drawATP(G2.clone().add(V(0, -0.75, 0.2)), qOf(0.25, 0.4, 1.57), wa); } } }
    // ===== stage 3 (inner membrane): [H] → complex I; electrons I → Q → III → cyt c → IV; O2 + [H] → H2O =====
    const [e0, e1] = T.etc;
    const cytcDockA = c3C.clone().add(V(2.2, -2.6, 0.5)), cytcDockB = c4A.clone().add(V(-1.5, -2.6, 0.5));
    { let cp = cytcDockA.clone(); if (t > e0) { const per = 2.8, ph = ((t - e0) % per) / per; cp = ph < 0.5 ? cytcDockA.clone().lerp(cytcDockB, ease(win(ph, 0.1, 0.45))) : cytcDockB.clone().lerp(cytcDockA, ease(win(ph, 0.6, 0.95))); }
      cp.y = Math.min(Math.max(cp.y, lumY - 2.5), lumY + 3.0); cytcMesh.position.copy(cp); cytcMesh.rotation.set(0.3 * t, 0.2 * t, 0); }
    if (t > e0 - 1.5 && t < T.syn[1] + 1) { const per = 2.8;
      for (let c = 0; c < 4; c++) { const tc = e0 - 1.2 + c * per; const age = t - tc; if (age < 0 || age > per * 2.2) continue;
        // 2 [H] in the matrix drift to the FMN site of complex I
        for (let k = 0; k < 2; k++) { const st = c1F.clone().add(V(-9 + 3 * k, 14 + 2 * k, 3 - 2 * k)), w = ease(clamp01(age / 1.2)); if (age < 1.3) hd(st.lerp(c1F, w), 1.1); }
        // electron path
        const path = [c1F, ...c1S, c1Q, c3Q, c3C], pt = (pts, u) => { u = clamp01(u) * (pts.length - 1); const i = Math.min(pts.length - 2, Math.floor(u)); return pts[i].clone().lerp(pts[i + 1], u - i); };
        if (age > 1.2 && age < 2.8) P.e.add(pt(path, (age - 1.2) / 1.6), 0.95);
        if (age > 2.8 && age < 4.2) P.e.add(cytcMesh.position.clone().add(V(0, 0.6, 1.5)), 0.95);
        if (age > 4.2 && age < 4.9) P.e.add(c4A.clone().lerp(c4H, (age - 4.2) / 0.7), 0.95);
        // O2 + [H] → H2O at the matrix side of complex IV
        const oSt = c4M.clone().add(V(10, 12, 3)), oAt = c4M.clone();
        if (age > 2.6 && age < 4.9) { const w = ease(clamp01((age - 2.6) / 1.8)), p = oSt.clone().lerp(oAt, w); P.o2.add(p.clone().add(V(-0.6, 0, 0)), 0.8); P.o2.add(p.clone().add(V(0.6, 0, 0)), 0.8); }
        if (age > 3.4 && age < 4.9) for (let k = 0; k < 4; k++) { const w = ease(clamp01((age - 3.4) / 1.4)); hd(c4M.clone().add(V(-7 + 4.5 * k, 9 - 2 * (k % 2), 2)).lerp(oAt, w), 0.95); }
        if (age > 4.9) { const w = ease(clamp01((age - 4.9) / 2.2)); if (age < 7.3) for (let n = 0; n < 2; n++) { const p = oAt.clone().add(V((n ? 1 : -1) * (1 + 6 * w), 3 + 9 * w, 2 * n)); P.w.add(p, 0.8); P.w.add(p.clone().add(V(0.65, 0.45, 0)), 0.45); P.w.add(p.clone().add(V(-0.65, 0.45, 0)), 0.45); }
          burst(oAt.clone().add(V(0, 2, 2)), t, tc + 4.9, 12, 5); } } }
    // ===== ATP synthase: rotor turns; 3 ATP per turn released from F1 into the matrix =====
    { const ang = rotAngle(t, T); const rot = new THREE.Matrix4().makeTranslation(rotC[0], rotC[1], 0).multiply(new THREE.Matrix4().makeRotationZ(ang)).multiply(new THREE.Matrix4().makeTranslation(-rotC[0], -rotC[1], 0));
      atpRotor.matrix.copy(H.atp).multiply(rot);
      if (t > T.syn[0]) { const nA = Math.floor((t - T.syn[0]) / (ROT_TURN / 3)); for (let k = Math.max(0, nA - 12); k <= nA; k++) { const t0 = T.syn[0] + (k + 1) * ROT_TURN / 3, age = t - t0; if (age < 0 || age > 6.5) continue;
          const a = k * 2.09, p = atpHead.clone().add(V(Math.cos(a) * (3 + 1.9 * age), 2.5 + 2.6 * age, Math.sin(a) * (2 + 0.8 * age))); for (let j = 0; j < 3; j++) P.atp.add(p.clone().add(V(j * 1.2 - 1.2, 0, 0)), 0.8); } } }
    // ===== anaerobic second stage (cytosol): pyruvate → ethanol + CO2 (left) / lactate (right); [H] from stage 1 consumed =====
    { const [a0, a1] = T.ana; if (t > a0 - 1.6 && t < a1 + 1.2) { const spin = qOf(0, 0.2 * (t - a0), 0), u = ease(win(t, a0 + 1.5, a0 + 3.1));
        const cL = G1.clone().add(V(-0.52, 0.15, 0)), cR = G1.clone().add(V(0.55, 0.15, 0)), pl = place(LIG.PYR, cL, qPA.clone().multiply(spin)), pr = place(LIG.PYR, cR, qPB.clone().multiply(spin));
        const eo = place(LIG.EOH, cL.clone().add(V(-0.1, -0.3 * u, 0)), qOf(0.3, 0.6, 0)), cdo = place(LIG.CO2, cL.clone().add(V(0.22 + 0.12 * u, 0.42 + 0.12 * u, 0.1)), qOf(0, 0.7, 0.8)), la = place(LIG.LAC, cR.clone().add(V(0, -0.3 * u, 0)), qOf(0.3, 1.8, 0.2));
        if (u <= 0) { [pl, pr].forEach((pp) => drawAtoms(pp.map((p, i) => ({ p, el: PYRel[i], tint: 'pyr', s: 1 })), LIG.PYR.bonds.map(([i, j]) => [i, j, 1]))); }
        else { const nb = ease(win(u, 0.5, 1));
          // left: C(0)+O1,OXT → CO2 ; CA(3)→C1 ; CB(5)→C2 ; O3(4)→O
          const L = [{ p: pl[0].clone().lerp(cdo[0], u), el: 'C', tint: 'co2' }, { p: pl[1].clone().lerp(cdo[1], u), el: 'O' }, { p: pl[2].clone().lerp(cdo[2], u), el: 'O' }, { p: pl[3].clone().lerp(eo[0], u), el: 'C', tint: 'eoh' }, { p: pl[5].clone().lerp(eo[1], u), el: 'C', tint: 'eoh' }, { p: pl[4].clone().lerp(eo[2], u), el: 'O' }].map((a) => ({ s: 1, tint: a.tint || 'co2', ...a }));
          if (u < 0.5) L.forEach((a) => { if (a.el === 'C') a.tint = 'pyr'; });
          drawAtoms(L, [[0, 1, nb], [0, 2, nb], [3, 4, nb], [3, 5, nb]]);
          const Rr = [[0, 0], [3, 1], [5, 2], [1, 3], [4, 4], [2, 5]].map(([i, j]) => ({ p: pr[i].clone().lerp(la[j], u), el: LIG.LAC.atoms[j][3], tint: u < 0.5 ? 'pyr' : 'lac', s: 1 }));
          drawAtoms(Rr, LIG.LAC.bonds.map(([i, j]) => [i, j, nb]));
          const ob = 1 - ease(win(u, 0, 0.45)); if (ob > 0.02) { const iL = [0, 1, 2, 3, 5, 4], iR = [0, 3, 5, 1, 4, 2];
            drawAtoms(L.map((a) => ({ ...a, s: 0 })), LIG.PYR.bonds.map(([i, j]) => [iL[i], iL[j], ob])); drawAtoms(Rr.map((a) => ({ ...a, s: 0 })), LIG.PYR.bonds.map(([i, j]) => [iR[i], iR[j], ob])); } }
        // [H] (from stage 1) flies in and is consumed
        for (let k = 0; k < 4; k++) { const tgt = k < 2 ? cL : cR, st = tgt.clone().add(V((k % 2 ? 1 : -1) * 0.55, -0.9, 0.3)), w = ease(win(t, a0 + 0.4 + 0.15 * k, a0 + 1.9 + 0.15 * k)); if (w < 1) hd(st.lerp(tgt, w), 0.11 * (1 - 0.6 * w)); } } }
    Object.values(P).forEach((p) => p.end()); Object.values(ap).forEach((p) => p.end()); bondP.end();
  }
  const rowC = H.c1 ? W(H.c1, [0, 0, 0]).lerp(W(H.atp, [0, 0, 0]), 0.5) : V(tipX - 100, MID, -2);
  const anchors = { mito: V(0, 0, 0), crista: V(HERO.x + HERO.R * 0.55, HERO.y, -10), row: rowC.clone().add(V(0, 8, 0)), rowLo: rowC.clone().add(V(0, 14, 0)),
    c1: W(H.c1, [0, 0, -4]), c1F: c1F.clone(), c3: W(H.c3, [0, 0, 0]), c4: W(H.c4, [0, 0, -1]), c4M: c4M.clone(), etc: W(H.c1, [0, 0, -3]).lerp(W(H.c4, [0, 0, -3]), 0.55).add(V(0, 4, 0)),
    atp: atpHead.clone().lerp(W(H.atp, [0, 0, 0]), 0.45), atpHead: atpHead.clone(), atpUp: atpHead.clone().add(V(0, 6, 0)),
    cyto: G1.clone(), cytoLo: G1.clone().add(V(0, -0.4, 0)), gluTop: G1.clone().add(V(0, 0.6, 0)), matrix: G2.clone(), matrixLo: G2.clone().add(V(0, -0.4, 0)),
    pyrL: G1.clone().add(V(-0.7, 0.2, 0)), pyrR: G1.clone().add(V(0.72, 0.2, 0)), anaMid: G1.clone().add(V(0, 0.1, 0)), pillL: G1.clone().add(V(-0.52, -0.3, 0)), pillR: G1.clone().add(V(0.55, -0.3, 0)), anaLo: G1.clone().add(V(0, 0.12, 0)), glyLo: G1.clone().add(V(0, -0.35, 0)), matLo: G2.clone().add(V(0, -0.25, 0)), mitoEdge: V(RM, -40, 0), outer: V(RM, 120, 0), cristaTip: V(tipX, HERO.y, 0) };
  anchors.cytc = () => cytcMesh.position.clone();
  return { anchors, update, palette: PALETTE, setPalette: () => {}, stats: { cristae: cris.length, complexes: placed.length, hero: heroN, matrixBlobs: mat2.length } };
}
