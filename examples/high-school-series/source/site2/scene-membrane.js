// Scene: the plasma membrane (人教版 必修1 3.1 细胞膜的结构和功能) — fluid mosaic model at true scale. 1 unit = 1 nm.
// World: membrane mid-plane y = 0 (extracellular +y), section plane z = cut (keep z ≤ cut). A 12 µm cell sphere has its top at the origin.
// Lipids: coarse-grained (Martini-style) phospholipids (12 beads) + cholesterol (8 beads), animated on the GPU by a smooth,
// area-preserving (divergence-free) lateral flow + thermal jiggle → the bilayer visibly flows without lipids passing through each other.
// Proteins: real PDB bead models oriented by OPM (3SN6 β2-adrenergic receptor + Gs; 1J4N aquaporin-1; 8GOE transporter).
import * as THREE from 'three';
import { V, ease, win, clamp01, Builder, Pool, capify, keepify, GEO } from './lib.js';
import { CELLPAL, buildCells } from './cells.js';

const OPT = globalThis.__bvOpts || {};   // per-story scene options: { transport, pump, plasmo }
const PIDS = ['3SN6', '1J4N', '8GOE', ...(OPT.transport ? ['4PYP', '1BL8'] : []), ...(OPT.pump ? ['3WGU'] : []), ...(OPT.atp ? ['1T5S'] : [])], CROWD = ['2P02', '1LI4', '2NMP', '1U72', '1LT8'];
const MOL = Object.fromEntries(await Promise.all([...PIDS.map(async (id) => [id, await (await fetch(`./molM/${id}.json`)).json()]), ...CROWD.map(async (id) => [id, await (await fetch(`./molF/${id}.json`)).json()])]));
const LIG = Object.fromEntries(await Promise.all(['ALE', ...(OPT.transport ? ['OXY', 'CO2', 'GOL', 'EOH', 'BGC'] : [])].map(async (id) => [id, await (await fetch(`./ligM/${id}.json`)).json()])));

const ATPM = OPT.atp ? await (await fetch('./lig/ATP.json')).json() : null;
export const PALETTE = {
  head: '#ffad3b', head2: '#ff8a3d', gly: '#ffd79c', tail: '#f4e8cf', chol: '#9fe07a', cholHead: '#5fcf5a', glycan: '#20c7b5',
  receptor: '#8b5cf6', gprot: '#ff6f61', aqp: '#3b82f6', trans: '#5ec8b8', mprot: '#cfc6e4', crowd: '#b3bccb', cell: '#f7cfc4', cell2: '#efe6f6',
  hero: '#ffd000', mark: '#e0218a', green: '#36f07a', red: '#ff4058', hormone: '#ff2d95', glut: '#8b5cf6', kch: '#10b981', pump: '#0891b2', capump: '#5b7fd6', caion: '#e040fb', phosPump: '#e11d48', aden: '#3b82f6', ribo: '#14b8a6', phosA: '#ff8a1f', sbond: '#ffd000', energy: '#ffe066', cargo: '#ff4f8b', rec: '#14b8a6', phos: '#e11d48', atpA: '#ff7a00', kion: '#a855f7', naion: '#facc15', small: '#ef4444', glucose: '#facc15', wall: '#bfe3a8', proto: '#ece6f7', vac: '#9d4edd', O: '#ff4d4d', H: '#ffffff', C: '#d9dde6', N: '#4a7dff',
};
if (OPT.cells) Object.assign(PALETTE, { kion: '#ec4899', kch: '#0d9488', O: '#3b9fe0', mprot: '#a99ccc' });   // EP04 v2: avoid clashes with GLUT purple / cholesterol green
const FK = [0.0785, 0.052];   // flow wave numbers (2π/80 nm, 2π/120 nm)
export function flowAt(x, z, t) {   // divergence-free lateral displacement (unit amplitude) — identical to the GPU shader
  const a1 = FK[0] * x + 0.31 * t, b1 = FK[0] * z + 0.23 * t, a2 = FK[1] * x - 0.19 * t + 1.7, b2 = FK[1] * z + 0.27 * t + 0.6;
  return [Math.sin(a1) * Math.cos(b1) + 0.7 * Math.sin(a2) * Math.cos(b2), -Math.cos(a1) * Math.sin(b1) - 0.7 * Math.cos(a2) * Math.sin(b2)]; }

export function build(scene, seed) {
  const b = new Builder(scene, seed), R = b.R, rr = (a, c) => a + (c - a) * R(), col = (k) => new THREE.Color(PALETTE[k]);
  const CUTU = (globalThis.__beadCut ||= { value: 1e6 });
  const U = { uT: { value: 0 }, uF: { value: 1 }, uCut: CUTU, uMark: { value: 0 }, uMC: { value: col('mark') }, uHideG: { value: 0 } };
  // ---------- protein bead material (whole beads dropped above the cut) ----------
  const mkBeadMat = (o = {}) => { const m = b.mat('#ffffff', { vertexColors: true, roughness: 0.5, clearcoat: 0.15, sheen: 0.25, ...o }); m.clipping = false; m.clippingPlanes = [];
    m.onBeforeCompile = (sh) => { sh.uniforms.uBeadCut = CUTU;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aCtr; varying float vCtrZ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCtrZ = (modelMatrix * ' + (o.inst ? 'instanceMatrix * ' : '') + 'vec4(aCtr, 1.0)).z;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uBeadCut; varying float vCtrZ;').replace('#include <clipping_planes_fragment>', 'if (vCtrZ > uBeadCut) discard;\n#include <clipping_planes_fragment>'); };
    m.customProgramCacheKey = () => 'mbead' + (o.inst ? 'I' : 'M') + (o.emissive ? 'E' : ''); return m; };
  const ICO = new THREE.IcosahedronGeometry(1, 1); ICO.deleteAttribute('uv');
  function beadGeo(beads, base, sel) {
    const ip = ICO.attributes.position.array, nv = ip.length / 3, list = sel ? beads.filter(sel) : beads, n = list.length;
    const pos = new Float32Array(n * nv * 3), nor = new Float32Array(pos.length), cl = new Float32Array(pos.length), ctr = new Float32Array(pos.length), c = new THREE.Color(), cb = col(base);
    list.forEach((bd, i) => { const [x, y, z, r] = bd; c.copy(cb).multiplyScalar(0.9 + 0.2 * ((i * 2654435761 >>> 0) % 1000) / 1000);
      for (let v = 0; v < nv; v++) { const o = (i * nv + v) * 3, l = Math.hypot(ip[v * 3], ip[v * 3 + 1], ip[v * 3 + 2]);
        pos[o] = x + ip[v * 3] * r; pos[o + 1] = y + ip[v * 3 + 1] * r; pos[o + 2] = z + ip[v * 3 + 2] * r; nor[o] = ip[v * 3] / l; nor[o + 1] = ip[v * 3 + 1] / l; nor[o + 2] = ip[v * 3 + 2] / l;
        ctr[o] = x; ctr[o + 1] = y; ctr[o + 2] = z; cl[o] = c.r; cl[o + 1] = c.g; cl[o + 2] = c.b; } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.BufferAttribute(cl, 3)); g.setAttribute('aCtr', new THREE.BufferAttribute(ctr, 3)); return g; }
  // ---------- collision grid ----------
  const BG = new Map(), BC = 2, bv = V();
  const hit = (x, y, z, r, tol = 0.1) => { const cx = Math.floor(x / BC), cy = Math.floor(y / BC), cz = Math.floor(z / BC);
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) { const a = BG.get((cx + dx) + ',' + (cy + dy) + ',' + (cz + dz)); if (a) for (const o of a) if ((x - o[0]) ** 2 + (y - o[1]) ** 2 + (z - o[2]) ** 2 < (r + o[3] - tol) ** 2) return true; } return false; };
  const add = (x, y, z, r) => { const k = Math.floor(x / BC) + ',' + Math.floor(y / BC) + ',' + Math.floor(z / BC); if (!BG.has(k)) BG.set(k, []); BG.get(k).push([x, y, z, r]); };
  const wsOf = (id, m, lod = 'coarse', sel) => (sel ? MOL[id][lod].filter(sel) : MOL[id][lod]).map((bd) => { bv.set(bd[0], bd[1], bd[2]).applyMatrix4(m); return [bv.x, bv.y, bv.z, bd[3]]; });

  // ---------- membrane proteins (OPM frame: z = normal, extracellular +z → world +y) ----------
  const opm = (th, p) => new THREE.Matrix4().makeRotationY(th).multiply(new THREE.Matrix4().makeBasis(V(1, 0, 0), V(0, 0, -1), V(0, 1, 0))).setPosition(p);
  const prots = [];   // {id, m, base, mesh(es), top}
  function placeProt(id, p, th, force) { const m = opm(th, p), ws = wsOf(id, m); if (!force && ws.some((w) => hit(...w))) return null; ws.forEach((w) => add(...w));
    const top = ws.reduce((a, w) => (w[1] > a[1] ? w : a), ws[0]); const pr = { id, m, base: p.clone(), top: V(top[0], top[1] + top[3], top[2]) }; prots.push(pr); return pr; }
  const site = (id, k, i = 0) => V(...MOL[id].side_info.sites[k][i]);
  // hero receptor + Gs straddling the section plane, so the cut shows it spanning the bilayer
  const MOVE = OPT.transport || OPT.pump || OPT.atp;
  const RC = placeProt('3SN6', MOVE ? V(48, 0, -22) : V(2, 0, -2.2), 0.55, true);
  // hero aquaporin: rotate so one monomer pore faces the section plane, pore centre at z ≈ -0.9
  const pore0 = site('1J4N', 'PORE', 0), thA = Math.atan2(-pore0.y, pore0.x) - Math.PI / 2;   // after basis: opm (x, y) → world (x, -z)
  const AQ = (() => { const m0 = opm(thA, V()); const pw = pore0.clone().applyMatrix4(m0); return placeProt('1J4N', V(-24 - pw.x, 0, -0.9 - pw.z), thA, true); })();
  const TR = placeProt('8GOE', MOVE ? V(36, 0, -6) : V(25, 0, -7), 1.9, true);
  // passive transport heroes (pore axis on the membrane normal, cut through the middle): GLUT1 carrier, KcsA K+ channel; active: Na+/K+-ATPase
  const GL = OPT.transport ? placeProt('4PYP', V(-3, 0, -0.2), 0.3, true) : null, KC = OPT.transport ? placeProt('1BL8', V(14, 0, -0.2), 0.0, true) : null;
  const PU = OPT.pump ? placeProt('3WGU', V(-3, 0, -0.6), 0.4, true) : null;
  const CP = OPT.atp ? placeProt('1T5S', V(-3, 0, -0.6), 0.5, true) : null;
  const others = []; for (let k = 0; k < 1500 && others.length < 26; k++) { const id = ['1J4N', '8GOE', '3SN6'][k % 3], p = V(rr(-66, 66), 0, rr(-48, -9)); const pr = placeProt(id, p, rr(0, 6.28)); if (pr) others.push(pr); }
  // meshes
  const matR = mkBeadMat({ emissive: PALETTE.receptor, emissiveIntensity: 0 }), matG = mkBeadMat({ emissive: PALETTE.gprot, emissiveIntensity: 0 }), matP = mkBeadMat(), matA = mkBeadMat({ emissive: PALETTE.aqp, emissiveIntensity: 0 });
  capify(matR, 0.72); capify(matG, 0.72); capify(matP, 0.72); capify(matA, 0.72);
  const meshOf = (g, mat, pr) => { const me = new THREE.Mesh(g, mat); me.matrixAutoUpdate = false; me.matrix.copy(pr.m); me.frustumCulled = false; scene.add(me); (pr.meshes ||= []).push(me); return me; };
  meshOf(beadGeo(MOL['3SN6'].fine, 'receptor', (bd) => bd[5] !== 1), matR, RC); meshOf(beadGeo(MOL['3SN6'].fine, 'gprot', (bd) => bd[5] === 1), matG, RC);
  meshOf(beadGeo(MOL['1J4N'].fine, 'aqp'), matA, AQ); meshOf(beadGeo(MOL['8GOE'].fine, 'trans'), matP, TR);
  const matGL = capify(mkBeadMat({ emissive: PALETTE.glut, emissiveIntensity: 0 }), 0.72), matKC = capify(mkBeadMat({ emissive: PALETTE.kch, emissiveIntensity: 0 }), 0.72), matPU = capify(mkBeadMat({ emissive: PALETTE.pump, emissiveIntensity: 0 }), 0.72);
  let glSplit = null;
  if (GL && OPT.cells) {   // EP04 v2: split GLUT1 into two halves along its long in-plane axis (MFS N/C domains sit side by side; geometric split = 示意) for an alternating-access animation
    const F = MOL['4PYP'].fine, c = F.reduce((a, d) => [a[0] + d[0] / F.length, a[1] + d[1] / F.length], [0, 0]);
    let sxx = 0, sxy = 0, syy = 0; for (const d of F) { const x = d[0] - c[0], y = d[1] - c[1]; sxx += x * x; sxy += x * y; syy += y * y; }
    const ang = 0.5 * Math.atan2(2 * sxy, sxx - syy), u = [Math.cos(ang), Math.sin(ang)], side = (d) => (d[0] - c[0]) * u[0] + (d[1] - c[1]) * u[1] > 0;
    meshOf(beadGeo(F, 'glut', (d) => side(d)), matGL, GL); meshOf(beadGeo(F, 'glut', (d) => !side(d)), matGL, GL);
    const zW = V(0, 0, 1).applyMatrix4(GL.m).sub(V(0, 0, 0).applyMatrix4(GL.m)).y > 0 ? 1 : -1;   // +1 if OPM +z points to the extracellular side
    const w = new THREE.Vector3(-u[1], u[0], 0), C0 = new THREE.Vector3(c[0], c[1], 0);
    glSplit = (s) => GL.meshes.map((me, i) => new THREE.Matrix4().makeTranslation(C0.x, C0.y, 0).multiply(new THREE.Matrix4().makeRotationAxis(w, (i ? -1 : 1) * s * zW * 0.13)).multiply(new THREE.Matrix4().makeTranslation(-C0.x, -C0.y, 0)));
  } else if (GL) meshOf(beadGeo(MOL['4PYP'].fine, 'glut'), matGL, GL); if (KC) meshOf(beadGeo(MOL['1BL8'].fine, 'kch'), matKC, KC); if (PU) meshOf(beadGeo(MOL['3WGU'].fine, 'pump'), matPU, PU);
  const matCP = capify(mkBeadMat({ emissive: PALETTE.capump, emissiveIntensity: 0 }), 0.72); if (CP) meshOf(beadGeo(MOL['1T5S'].fine, 'capump'), matCP, CP);
  const cpCa = CP ? MOL['1T5S'].side_info.sites.CA.map((q) => V(...q).applyMatrix4(CP.m)) : [], cpACP = CP ? V(...MOL['1T5S'].side_info.sites.ACP[0]).applyMatrix4(CP.m) : null;
  const GC = {}; others.forEach((pr) => meshOf(GC[pr.id] ||= beadGeo(MOL[pr.id].fine, 'mprot'), matP, pr));
  const recSite = site('3SN6', 'P0G').applyMatrix4(RC.m), gCen = (() => { const ws = wsOf('3SN6', RC.m, 'fine', (bd) => bd[5] === 1); return ws.reduce((a, w) => a.add(V(w[0], w[1], w[2])), V()).multiplyScalar(1 / ws.length); })();
  const poreW = pore0.clone().applyMatrix4(AQ.m);
  const glW = GL ? GL.base.clone() : null, kcW = KC ? V(0, 0, 0).applyMatrix4(KC.m) : null, kSites = KC ? MOL['1BL8'].side_info.sites.K.map((q) => V(...q).applyMatrix4(KC.m)) : [];
  const puNa = PU ? MOL['3WGU'].side_info.sites.NA.slice(0, 3).map((q) => V(...q).applyMatrix4(PU.m)) : [], puADP = PU ? V(...MOL['3WGU'].side_info.sites.ADP[0]).applyMatrix4(PU.m) : null;

  // ---------- cytoplasm below (other proteins, neutral) ----------
  const crowd = []; for (let k = 0; k < 4000 && crowd.length < 70; k++) { const id = CROWD[k % CROWD.length], e = Math.max(...MOL[id].extent_nm) / 2, p = V(rr(-66, 66), rr(-44, -7 - e), rr(-48, -1));
    const m = new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromEuler(new THREE.Euler(rr(0, 6), rr(0, 6), rr(0, 6))), V(1, 1, 1)), ws = wsOf(id, m); if (ws.some((w) => w[1] > -5.5 || hit(...w))) continue; ws.forEach((w) => add(...w)); crowd.push({ id, m }); }
  const byC = {}; crowd.forEach((c) => (byC[c.id] ||= []).push(c.m));
  const matI = capify(mkBeadMat({ inst: true }), 0.72);
  for (const [id, ms] of Object.entries(byC)) { const im = new THREE.InstancedMesh(beadGeo(MOL[id].fine, 'crowd'), matI, ms.length); ms.forEach((m, i) => im.setMatrixAt(i, m)); im.frustumCulled = false; scene.add(im); }

  // ---------- lipid bilayer (coarse-grained) ----------
  // template: [x, y, r, colourKey, tailWeight]  (upper leaflet; y = height above the mid-plane)
  const PC = [[0, 2.45, 0.3, 'head', 0], [0, 2.0, 0.3, 'head2', 0], [-0.2, 1.6, 0.27, 'gly', 0.1], [0.24, 1.55, 0.27, 'gly', 0.1],
    [-0.26, 1.16, 0.27, 'tail', 0.3], [-0.27, 0.78, 0.27, 'tail', 0.55], [-0.25, 0.4, 0.27, 'tail', 0.8], [-0.24, 0.03, 0.27, 'tail', 1],
    [0.27, 1.12, 0.27, 'tail', 0.3], [0.3, 0.74, 0.27, 'tail', 0.55], [0.44, 0.38, 0.27, 'tail', 0.8], [0.42, 0.02, 0.27, 'tail', 1]];
  const CH = [[0, 1.72, 0.26, 'cholHead', 0], [-0.14, 1.36, 0.26, 'chol', 0.2], [0.16, 1.3, 0.26, 'chol', 0.2], [-0.12, 1.0, 0.26, 'chol', 0.4], [0.14, 0.95, 0.26, 'chol', 0.4],
    [0, 0.66, 0.25, 'chol', 0.6], [0.02, 0.34, 0.23, 'chol', 0.8], [0.04, 0.05, 0.22, 'chol', 1]];
  const inst = [];   // {x,y,z,r,c, ax,ay,az (anchor), ph(4), mk}
  const lipids = []; const A = 0.87, X0 = -70, X1 = 70, Z0 = -50, Z1 = 0.9;
  let hero = null;
  for (const s of [1, -1]) for (let j = 0, z = Z0; z < Z1; j++, z += A * 0.866) for (let x = X0 + (j % 2) * A / 2; x < X1; x += A) {
    const px = x + rr(-0.12, 0.12), pz = z + rr(-0.1, 0.1);
    if (hit(px, s * 2.1, pz, 0.42) || hit(px, s * 1.1, pz, 0.42) || hit(px, s * 0.35, pz, 0.42)) continue;
    const chol = R() < 0.3, th = rr(0, 6.28), ct = Math.cos(th), st = Math.sin(th), ph = [rr(0, 6.28), rr(0, 6.28), rr(0, 6.28)];
    lipids.push({ x: px, z: pz, s, chol, th, ph, glyco: !chol && s > 0 && R() < 0.07, mk: s > 0 && Math.abs(px - 4) < 1.0 && pz < -2 ? 1 : 0 }); }
  // hero lipid: upper-leaflet phospholipid nearest (-7, z -0.5) on the section face
  { let bi = -1, bd = 1e9; lipids.forEach((l, i) => { if (l.s < 0 || l.chol) return; const d = (l.x + 7) ** 2 + (l.z + 0.5) ** 2; if (d < bd) { bd = d; bi = i; } }); hero = lipids[bi]; hero.hero = true; hero.glyco = false; }
  const pushTpl = (l, tpl, list) => tpl.forEach(([tx, ty, r, ck, tw]) => { const ct = Math.cos(l.th), st = Math.sin(l.th);
    list.push({ x: l.x + tx * ct, y: l.s * ty, z: l.z - tx * st, r, c: ck, ax: l.x, az: l.z, ph: [...l.ph, tw], mk: ck.startsWith('head') ? l.mk : 0 }); });
  const heroBeads = [];
  for (const l of lipids) pushTpl(l, l.chol ? CH : PC, l.hero ? heroBeads : inst);
  // glycocalyx (schematic): branched sugar chains on glycolipids and on the extracellular top of every protein
  const glycTip = [];
  function tree(p0, ax, az, n, list) { let tips = [{ p: p0.clone(), d: V(rr(-0.3, 0.3), 1, rr(-0.3, 0.3)).normalize(), left: n }], k = 0; const ph = [rr(0, 6.28), rr(0, 6.28), rr(0, 6.28), 0.6];
    while (tips.length && k < 30) { const tp = tips.shift(); if (tp.left <= 0) { glycTip.push(tp.p.clone()); continue; } const np = tp.p.clone().addScaledVector(tp.d, 0.62);
      if (hit(np.x, np.y, np.z, 0.3, 0.2)) continue; list.push({ x: np.x, y: np.y, z: np.z, r: 0.31, c: 'glycan', ax, az, ph, mk: -1 }); k++;
      tips.push({ p: np, d: tp.d.clone().add(V(rr(-0.35, 0.35), 0, rr(-0.35, 0.35))).normalize(), left: tp.left - 1 });
      if (k > 1 && R() < 0.3) tips.push({ p: np, d: V(rr(-1, 1), rr(0.2, 0.8), rr(-1, 1)).normalize(), left: Math.max(1, tp.left - 2) }); } }
  for (const l of lipids) if (l.glyco) tree(V(l.x, 2.75, l.z), l.x, l.z, 2 + Math.floor(R() * 3), inst);
  const protGly = []; for (const pr of prots) { const n = pr === RC ? 2 : 1; for (let k = 0; k < n; k++) { const s0 = inst.length; tree(pr.top.clone().add(V(rr(-1.2, 1.2), 0.2, rr(-1.2, 1.2))), pr.base.x, pr.base.z, 5 + Math.floor(R() * 4), inst); if (pr === RC && k === 0) protGly.push(inst[inst.length - 1]); } }

  // ---------- GPU flow material for lipids / cholesterol / glycans ----------
  const FLOW = `vec3 flowD(vec2 c, float t){ float a1=${FK[0]}*c.x+0.31*t, b1=${FK[0]}*c.y+0.23*t, a2=${FK[1]}*c.x-0.19*t+1.7, b2=${FK[1]}*c.y+0.27*t+0.6;
    return vec3(sin(a1)*cos(b1)+0.7*sin(a2)*cos(b2), 0.0, -cos(a1)*sin(b1)-0.7*cos(a2)*sin(b2)); }`;
  function flowMat(o = {}) { const m = b.mat('#ffffff', { roughness: 0.45, clearcoat: 0.2, sheen: 0.3, ...o }); m.clipping = false; m.clippingPlanes = [];
    m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute vec3 aAnc; attribute vec4 aPh; attribute float aMk; uniform float uT, uF; varying float vCz, vMk;\n${FLOW}`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          vec3 c0 = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; float sc = length(instanceMatrix[0].xyz);
          vec3 d = flowD(aAnc.xz, uT) * uF + vec3(sin(uT * 3.1 + aPh.x), 0.0, sin(uT * 2.7 + aPh.y)) * 0.11 + vec3(sin(uT * 4.3 + aPh.z), 0.0, cos(uT * 3.9 + aPh.z)) * 0.16 * aPh.w;
          transformed += d / sc; vCz = c0.z + d.z; vMk = aMk;`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uCut, uMark, uHideG; uniform vec3 uMC; varying float vCz, vMk;')
        .replace('#include <clipping_planes_fragment>', 'if (vCz > uCut) discard;\nif (vMk < -0.5 && uHideG > 0.5) discard;\n#include <clipping_planes_fragment>')
        .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, uMC, max(vMk, 0.0) * uMark);'); };
    m.customProgramCacheKey = () => 'flow' + (o.emissive ? 'E' : ''); return m; }
  const sphere0 = new THREE.IcosahedronGeometry(1, 1); sphere0.deleteAttribute('uv');
  function flowMesh(list, mat) { const n = list.length, im = new THREE.InstancedMesh(sphere0, mat, n), M4 = new THREE.Matrix4(), c = new THREE.Color();
    const anc = new Float32Array(n * 3), ph = new Float32Array(n * 4), mk = new Float32Array(n);
    list.forEach((e, i) => { M4.makeScale(e.r, e.r, e.r).setPosition(e.x, e.y, e.z); im.setMatrixAt(i, M4); im.setColorAt(i, c.copy(col(e.c)).multiplyScalar(0.94 + 0.12 * ((i * 2654435761 >>> 0) % 997) / 997));
      anc[i * 3] = e.ax; anc[i * 3 + 1] = 0; anc[i * 3 + 2] = e.az; ph.set(e.ph, i * 4); mk[i] = e.mk; });
    im.geometry = sphere0.clone(); im.geometry.setAttribute('aAnc', new THREE.InstancedBufferAttribute(anc, 3)); im.geometry.setAttribute('aPh', new THREE.InstancedBufferAttribute(ph, 4)); im.geometry.setAttribute('aMk', new THREE.InstancedBufferAttribute(mk, 1));
    im.frustumCulled = false; scene.add(im); return im; }
  flowMesh(inst, flowMat());
  const heroMat = flowMat({ emissive: PALETTE.hero, emissiveIntensity: 0 }); flowMesh(heroBeads, heroMat);

  // ---------- the cell (wide shots) and the cell-fusion experiment ----------
  const RCELL = 6000, holeA = 95 / RCELL;
  const cellMat = keepify(capify(b.mat(PALETTE.cell, { roughness: 0.55, sheen: 0.6 }), 0.8));
  { const g = new THREE.SphereGeometry(RCELL, 220, 140, 0, Math.PI * 2, holeA, Math.PI - holeA); g.deleteAttribute('uv'); const me = b.mesh(g, cellMat); me.position.set(0, -RCELL - 3.2, 0);
    const ol = new THREE.Mesh(new THREE.SphereGeometry(RCELL * 1.012, 160, 100), new THREE.MeshBasicMaterial({ color: '#c97f74', side: THREE.BackSide })); ol.position.copy(me.position); ol.frustumCulled = false; scene.add(ol); }
  const EXP = V(30000, -3000, -5200), RE = 4500;   // keep within the engine's default slab (z ≥ -10000)
  { const g = new THREE.SphereGeometry(RE, 160, 100); g.deleteAttribute('uv'); const me = b.mesh(g, keepify(b.mat(PALETTE.cell2, { roughness: 0.6, sheen: 0.5 }))); me.position.copy(EXP); }
  const dots = []; for (let k = 0; k < 1600; k++) { const u = rr(-1, 1), a = rr(0, 6.28), r0 = Math.sqrt(1 - u * u); const d0 = V(Math.cos(a) * r0, u, Math.sin(a) * r0);
    const side = d0.x < 0; let e; do { const u2 = rr(-1, 1), a2 = rr(0, 6.28), r2 = Math.sqrt(1 - u2 * u2); e = V(Math.cos(a2) * r2, u2, Math.sin(a2) * r2); } while (e.dot(d0) < -0.95);
    dots.push({ d0, e, side }); }
  const P = { green: new Pool(scene, GEO.s2, b.mat(PALETTE.green, { emissive: PALETTE.green, emissiveIntensity: 1.2 }), 1700), red: new Pool(scene, GEO.s2, b.mat(PALETTE.red, { emissive: PALETTE.red, emissiveIntensity: 1.2 }), 1700) };
  for (const e of ['O', 'H', 'C', 'N']) P[e] = new Pool(scene, GEO.s1, b.mat(PALETTE[e], { roughness: 0.35, emissive: PALETTE[e], emissiveIntensity: 0.35 }), 400);
  P.halo = new Pool(scene, GEO.s3, b.mat('#ffd1ea', { emissive: '#ff4fa8', emissiveIntensity: 0.7, transparent: true, opacity: 0.25, depthWrite: false }), 20);
  P.hor = new Pool(scene, GEO.s1, b.mat(PALETTE.hormone, { roughness: 0.3, emissive: PALETTE.hormone, emissiveIntensity: 0.7 }), 60);
  P.kion = new Pool(scene, GEO.s2, b.mat(PALETTE.kion, { emissive: PALETTE.kion, emissiveIntensity: 0.6 }), 160); P.naion = new Pool(scene, GEO.s2, b.mat(PALETTE.naion, { emissive: PALETTE.naion, emissiveIntensity: 0.6 }), 160);
  P.small = new Pool(scene, GEO.s1, b.mat(PALETTE.small, { roughness: 0.3, emissive: PALETTE.small, emissiveIntensity: 0.45 }), 1500); P.glu = new Pool(scene, GEO.s2, b.mat(PALETTE.glucose, { roughness: 0.3, emissive: PALETTE.glucose, emissiveIntensity: 0.35 }), 260);
  P.atp = new Pool(scene, GEO.s1, b.mat('#ff7a00', { emissive: '#ff7a00', emissiveIntensity: 0.6 }), 80);
  P.wh = new Pool(scene, GEO.s3, b.mat('#ffffff', { emissive: '#dff6ff', emissiveIntensity: 0.6, transparent: true, opacity: 0.3, depthWrite: false }), 20);
  const RAD = { C: 0.15, N: 0.145, O: 0.14, H: 0.1 }, tmp = V();
  function mol(lid, pos, q, s = 1) { P.halo.add(pos, 1.6 * s); LIG[lid].atoms.forEach((a) => { tmp.set(a[0], a[1], a[2]).applyQuaternion(q).multiplyScalar(s).add(pos); P.hor.add(tmp, 0.17 * s); }); }
  // free diffusion: small molecules (O2, CO2, glycerol, ethanol) — many outside, few inside; some cross the bilayer itself
  const bulk = []; if (OPT.pump) { for (let k = 0; k < 110; k++) { const na = k < 55, outside = na ? k < 46 : k >= 101; bulk.push({ k: na ? 'naion' : 'kion', x: rr(-30, 30), y: outside ? rr(5, 20) : -rr(5, 20), z: rr(-8, 0.8), sd: rr(0, 9) }); } }
  const smalls = []; if (OPT.transport) { const kinds = ['OXY', 'OXY', 'CO2', 'CO2', 'GOL', 'EOH']; for (let k = 0; k < 70; k++) { const out = k < 56; const x = rr(-34, -8), z = rr(-9, -0.6);
    if (Math.hypot(x - poreW.x, z - poreW.z) < 6 || (glW && Math.hypot(x - glW.x, z - glW.z) < 7)) continue; smalls.push({ id: kinds[k % kinds.length], x, z, y: OPT.cells ? (out ? rr(3.6, 6.8) : -rr(3.8, 8.5)) : (out ? rr(4, 16) : -rr(4, 14)), sd: rr(0, 9), cross: out && k % 6 === 0, ph: rr(0, 1) }); }
    smalls.push({ id: 'OXY', x: -21, z: 0.4, y: 10, sd: 1.3, cross: true, ph: 0.82 }, { id: 'CO2', x: -16, z: 0.3, y: 12, sd: 4.1, cross: true, ph: 0.35 }, { id: 'EOH', x: -26, z: 0.2, y: 11, sd: 6.2, cross: true, ph: 0.6 }); }
  function smol(lid, pos, q, s = 1) { LIG[lid].atoms.forEach((a) => { tmp.set(a[0], a[1], a[2]).applyQuaternion(q).multiplyScalar(s).add(pos); P.small.add(tmp, (a[3] === 'C' ? 0.15 : 0.14) * s); }); }
  // plant cells for the plasmolysis experiment (onion epidermis, schematic; lesson shows it with nm: 6 → ~180 × 72 µm): cell wall + shrinking protoplast + central vacuole
  const PC0 = V(52000, -6000, -16000), cells = [];
  if (OPT.plasmo) { const se = (a, b2, c, e, seg = 48) => { const g = new THREE.SphereGeometry(1, seg, seg / 2); const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = (v) => Math.sign(v) * Math.pow(Math.abs(v), e); p.setXYZ(i, f(x) * a, f(y) * b2, f(z) * c); } g.computeVertexNormals(); g.deleteAttribute('uv'); return g; };
    const gW = se(15000, 6000, 6000, 0.25), gP = se(14400, 5600, 5600, 0.32), gV = se(12500, 4400, 4400, 0.4);
    const mW = b.mat(PALETTE.wall, { transparent: true, opacity: 0.35, depthWrite: false, roughness: 0.6 }), mP = b.mat(PALETTE.proto, { transparent: true, opacity: 0.4, depthWrite: false }), mV = b.mat(PALETTE.vac, { transparent: true, opacity: 0.8, depthWrite: false });
    for (let i = -1; i <= 1; i++) for (let j = 0; j <= 1; j++) { const c = PC0.clone().add(V(i * 31000, j * -12600, 0)); const w = new THREE.Mesh(gW, mW); w.position.copy(c); scene.add(w);
      const pr = new THREE.Mesh(gP, mP); pr.position.copy(c); scene.add(pr); const va = new THREE.Mesh(gV, mV); va.position.copy(c); scene.add(va); [w, pr, va].forEach((m) => (m.frustumCulled = false)); cells.push({ c, pr, va, sd: rr(0, 1) }); } }
  // ---------- EP05: endocytosis / exocytosis — cross-section of a membrane patch (schematic, 1 unit = 1 nm) ----------
  // profile (xy plane, y = outside): flat sheet → Ω-shaped pit around a vesicle circle (radius RV) joined by neck fillets (radius RN)
  const RV = 50, RN = 9, LP = 230, EC0 = V(60000, 0, 0), EX0 = V(60000, -320, 0), pits = [];
  function profPts(h, det) {   // dense right-half polyline from the pit bottom (x = 0) outwards; det = detached vesicle (membrane nearly flat)
    const pts = []; const arc = (cx, cy, r, a0, a1, n) => { for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
    if (det == null) { const xf = Math.sqrt(Math.max(0, (RV + RN) ** 2 - (h - RN) ** 2)), b1 = Math.atan2(h - RN, xf);   // C centre (0,-h); right fillet centre (xf,-RN)
      arc(0, -h, RV, -Math.PI / 2, b1 < -Math.PI / 2 ? -Math.PI / 2 : b1, 60); const a1 = Math.atan2(-h + RN, -xf); arc(xf, -RN, RN, a1 < 0 ? a1 + 2 * Math.PI : a1, Math.PI / 2, 24);
      const x0 = pts[pts.length - 1][0]; for (let i = 1; i <= 40; i++) pts.push([x0 + (LP - x0) * i / 40, 0]); }
    else { for (let i = 0; i <= 90; i++) { const x = LP * (i / 90) ** 1.3; pts.push([x, -2 * RN * Math.exp(-((x / (RN * 1.3)) ** 2)) * det]); } }
    return pts; }
  function resample(pts, ds) { const out = []; let acc = 0, need = 0; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], L = Math.hypot(x1 - x0, y1 - y0); if (L < 1e-6) continue;
      while (need <= acc + L) { const u = (need - acc) / L; out.push([x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, (x1 - x0) / L, (y1 - y0) / L]); need += ds; } acc += L; } return out; }   // [x, y, tx, ty]
  const mkRev = (col, N, M) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * M * 3), 3)); const idx = [];
    for (let i = 0; i < N - 1; i++) for (let j = 0; j < M - 1; j++) { const a = i * M + j; idx.push(a, a + M, a + 1, a + 1, a + M, a + M + 1); } g.setIndex(idx);
    const me = new THREE.Mesh(g, b.mat(col, { roughness: 0.6, side: THREE.DoubleSide, sheen: 0.3 })); me.frustumCulled = false; scene.add(me); return { me, N, M }; };
  function setRev(R, pts, c0, off) {   // revolve right-half profile (offset along normal) around the vertical axis, back half only (z ≤ 0)
    const rs = resample(pts, 1e9); const L = (() => { let a = 0; for (let i = 1; i < pts.length; i++) a += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return a; })();
    const q = resample(pts, L / (R.N - 1.001)); const A = R.me.geometry.attributes.position;
    for (let i = 0; i < R.N; i++) { const [x, y, tx, ty] = q[Math.min(i, q.length - 1)], r = Math.max(0, x - ty * off), yy = y + tx * off;
      for (let j = 0; j < R.M; j++) { const th = Math.PI + Math.PI * j / (R.M - 1); A.setXYZ(i * R.M + j, c0.x + r * Math.cos(th), c0.y + yy, c0.z + r * Math.sin(th)); } }
    A.needsUpdate = true; R.me.geometry.computeVertexNormals(); }
  if (OPT.endo) { for (const c0 of [EC0, EX0]) pits.push({ c0, mo: mkRev(PALETTE.head, 160, 64), mi: mkRev(PALETTE.head2, 160, 64), vo: mkRev(PALETTE.head, 60, 48), vi: mkRev(PALETTE.head2, 60, 48) });
    P.mh = new Pool(scene, GEO.s1, b.mat(PALETTE.head, { roughness: 0.45 }), 7000); P.mt = new Pool(scene, GEO.s1, b.mat(PALETTE.tail, { roughness: 0.6 }), 7000);
    P.cargo = new Pool(scene, GEO.s2, b.mat(PALETTE.cargo, { emissive: PALETTE.cargo, emissiveIntensity: 0.35, roughness: 0.35 }), 400); P.rec = new Pool(scene, GEO.s1, b.mat(PALETTE.rec, { roughness: 0.4 }), 400); }
  if (OPT.pump) { P.phos = new Pool(scene, GEO.s2, b.mat(PALETTE.phos, { emissive: PALETTE.phos, emissiveIntensity: 0.7 }), 20); }
  const sideTag = (txt, pos, w) => { const cv = document.createElement('canvas'); cv.width = 384; cv.height = 128; const g = cv.getContext('2d'); g.fillStyle = 'rgba(255,255,255,0.88)'; g.beginPath(); g.roundRect(8, 14, 368, 100, 50); g.fill();
    g.fillStyle = '#0f6f69'; g.font = '800 60px "Microsoft YaHei UI", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 192, 66); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, depthWrite: false, depthTest: false })); sp.scale.set(w, w / 3, 1); sp.position.copy(pos); sp.renderOrder = 10; sp.frustumCulled = false; scene.add(sp); };
  // ---------- EP07: one ATP molecule at true size (1 unit = 1 nm), far from the membrane ----------
  const A0 = V(90000, 0, 0), atpAt = [], atpGrp = [];
  if (ATPM) { const G = (n) => /G$/.test(n) ? 'g' : /B$/.test(n) ? 'b' : /A$/.test(n) ? 'a' : /'$/.test(n) ? 'r' : 'n';
    const pts = ATPM.atoms.map((a) => V(a[0], a[1], a[2])), gp = ATPM.atoms.map((a) => G(a[4]));
    const cA = pts.filter((_, i) => gp[i] === 'n').reduce((s2, v) => s2.add(v), V()).multiplyScalar(1 / gp.filter((g) => g === 'n').length), cG = pts[ATPM.atoms.findIndex((a) => a[4] === 'PG')];
    const q = new THREE.Quaternion().setFromUnitVectors(cG.clone().sub(cA).normalize(), V(1, 0, 0)), mid = cA.clone().add(cG).multiplyScalar(0.5);
    pts.forEach((v, i) => { atpAt.push(v.clone().sub(mid).applyQuaternion(q).add(A0)); atpGrp.push(gp[i]); });
    { const bc = new THREE.Box3().setFromPoints(atpAt).getCenter(V()), sh = A0.clone().sub(V(0.3, 0, 0)).sub(bc).setZ(0); atpAt.forEach((v) => v.add(sh)); }   /* centre the molecule (and leave room for the leaving Pi on the right) */
    P.atA = new Pool(scene, GEO.s2, b.mat(PALETTE.aden, { roughness: 0.3, emissive: PALETTE.aden, emissiveIntensity: 0.25 }), 20);
    P.atR = new Pool(scene, GEO.s2, b.mat(PALETTE.ribo, { roughness: 0.3, emissive: PALETTE.ribo, emissiveIntensity: 0.25 }), 20);
    P.atP = new Pool(scene, GEO.s2, b.mat(PALETTE.phosA, { roughness: 0.3, emissive: PALETTE.phosA, emissiveIntensity: 0.3 }), 20);
    P.atPi = new Pool(scene, GEO.s2, b.mat(PALETTE.phos, { roughness: 0.3, emissive: PALETTE.phos, emissiveIntensity: 0.45 }), 10);
    P.bond = new Pool(scene, GEO.cyl, b.mat('#dfe3ea', { roughness: 0.4 }), 60);
    P.sb = new Pool(scene, GEO.cyl, b.mat(PALETTE.sbond, { emissive: PALETTE.sbond, emissiveIntensity: 0.9 }), 6);
    P.en = new Pool(scene, GEO.s3, b.mat(PALETTE.energy, { emissive: '#ffcc33', emissiveIntensity: 1.3, transparent: true, opacity: 0.4, depthWrite: false }), 30); }
  if (CP) { P.caion = new Pool(scene, GEO.s2, b.mat(PALETTE.caion, { emissive: PALETTE.caion, emissiveIntensity: 0.6 }), 60); if (!P.phos) P.phos = new Pool(scene, GEO.s2, b.mat(PALETTE.phos, { emissive: PALETTE.phos, emissiveIntensity: 0.7 }), 20); }
  const RADA = { P: 0.072, O: 0.056, N: 0.056, C: 0.058 }, NAME = ATPM ? ATPM.atoms.map((a) => a[4]) : [];
  const cylTo = (pool, a, c, r) => { const d = c.clone().sub(a), L = d.length(); P[pool].add(a.clone().add(c).multiplyScalar(0.5), V(r, r, L), d.normalize()); };
  const CARGO_S = [-112, -76, -40, -6, 28, 62, 98];
  function drawPit(pit, h, det, vy, cargoFn) {   // h: pit depth parameter; det: null (attached) or 0..1 (detached, membrane relaxing); vy: vesicle centre depth when detached
    const right = profPts(h, det), c0 = pit.c0; const full = right.slice().reverse().map(([x, y]) => [-x, y]).concat(right.slice(1));
    const rows = resample(full, 1.05); const sMid = rows.length / 2;
    for (const [x, y, tx, ty] of rows) { const nx = -ty, ny = tx; for (const [o, pool, r] of [[2.0, 'mh', 0.62], [-2.0, 'mh', 0.62], [0.95, 'mt', 0.5], [-0.95, 'mt', 0.5]]) P[pool].add(tmp.set(c0.x + x + nx * o, c0.y + y + ny * o, c0.z), r); }
    setRev(pit.mo, right, c0, 2.2); setRev(pit.mi, right, c0, -2.2);
    const vis = det != null; pit.vo.me.visible = pit.vi.me.visible = vis;
    const ves = []; if (vis) { for (let i = 0; i <= 140; i++) { const a = -Math.PI / 2 + Math.PI * 2 * i / 140; ves.push([RV * Math.cos(a), -vy + RV * Math.sin(a)]); }
      const vr = resample(ves, 1.05); for (const [x, y, tx, ty] of vr) { const nx = ty, ny = -tx; for (const [o, pool, r] of [[2.0, 'mh', 0.62], [-2.0, 'mh', 0.62], [0.95, 'mt', 0.5], [-0.95, 'mt', 0.5]]) P[pool].add(tmp.set(c0.x + x + nx * o, c0.y + y + ny * o, c0.z), r); }
      const half = []; for (let i = 0; i <= 50; i++) { const a = -Math.PI / 2 + Math.PI * i / 50; half.push([RV * Math.cos(a), -vy + RV * Math.sin(a)]); } setRev(pit.vo, half, c0, -2.2); setRev(pit.vi, half, c0, 2.2); }
    // point on the lumen-side surface at arc length s from the pit bottom (attached) or on the vesicle (detached)
    const at = (s, off) => { if (vis) { const a = -Math.PI / 2 + s / RV, rr2 = RV - off; return V(c0.x + rr2 * Math.cos(a), c0.y - vy + rr2 * Math.sin(a), c0.z); }
      const k = Math.max(0, Math.min(rows.length - 1, Math.round(sMid + s / 1.05))), [x, y, tx, ty] = rows[k]; return V(c0.x + x - ty * off, c0.y + y + tx * off, c0.z); };
    cargoFn(at); }
  const blob = (p, r, sd) => { P.cargo.add(p, r * 0.62); for (let k = 0; k < 6; k++) { const a = sd + k * 1.047; P.cargo.add(V(p.x + Math.cos(a) * r * 0.5, p.y + Math.sin(a) * r * 0.5, p.z + (k % 2 ? 0.4 : -0.4) * r), r * 0.42); } };
  const qOf = (sd, t) => new THREE.Quaternion().setFromEuler(new THREE.Euler(sd + t * 0.4, sd * 2 + t * 0.3, sd * 0.7 + t * 0.25));

  let CE = null;
  const inRecap = (t) => !!(STORYT && STORYT.recap && t > STORYT.recap[0] - 0.5);
  let STORYT = null;
  function update(t, T) {
    STORYT = T;
    Object.values(P).forEach((p) => p.begin());
    const flowAmp = 1.0 + 1.3 * ease(win(t, T.flow[0], T.flow[0] + 1.5)) * (1 - ease(win(t, T.flow[1] - 1, T.flow[1])));
    U.uT.value = t; U.uF.value = flowAmp; U.uHideG.value = t > T.flow[0] - 0.2 && t < T.flow[1] + 0.4 ? 1 : 0; U.uMark.value = ease(win(t, T.flow[0] - 0.5, T.flow[0] + 0.5)) * (1 - ease(win(t, T.flow[1] + 2, T.flow[1] + 3)));
    heroMat.emissiveIntensity = 1.2 * Math.max(0, Math.sin(Math.PI * win(t, T.lipid[0], T.lipid[1])));
    // proteins drift with the same flow field (sampled at their centre)
    for (const pr of prots) { const [dx, dz] = flowAt(pr.base.x, pr.base.z, t); const m = pr.m.clone(); m.elements[12] += dx * flowAmp; m.elements[14] += dz * flowAmp; for (const me of pr.meshes) me.matrix.copy(m); pr.disp = [dx * flowAmp, dz * flowAmp]; }
    // hormone (adrenaline) arrives and binds the receptor; receptor and G protein light up
    const bind = T.bind; { const sd = 2.3, q = qOf(sd, t), off = V(RC.disp[0], 0, RC.disp[1]); let p = null;
      if (t > bind[0] - 0.5 && t < bind[2]) { const u = win(t, bind[0], bind[1]); p = V(recSite.x - 6 + 6 * ease(u), recSite.y + 2.0 + 20 * (1 - ease(u)), recSite.z + 0.3 + Math.sin(u * 9) * 1.2 * (1 - u)).add(off); mol('ALE', p, q, 1); } update.hp = p;   /* docks at the extracellular mouth of the ligand pocket (schematic) */
      matR.emissiveIntensity = 0.35 * ease(win(t, bind[1], bind[1] + 0.6)) * (1 - ease(win(t, bind[2] - 0.6, bind[2]))); matG.emissiveIntensity = 0.3 * ease(win(t, bind[1] + 0.6, bind[1] + 1.4)) * (1 - ease(win(t, bind[2] - 0.6, bind[2]))); }
    // water molecules in single file through one aquaporin pore
    { const w = T.water; matA.emissiveIntensity = 0.06 * ease(win(t, w[0], w[0] + 0.6)) * (1 - ease(win(t, w[1] - 0.6, w[1])));
      if ((t > w[0] && t < w[1]) || inRecap(t)) for (let k = 0; k < 9; k++) { const u = ((t - w[0]) * 0.32 + k / 9) % 1, y = 9 - 18 * u, p = poreW.clone().add(V(AQ.disp[0] + Math.sin(u * 20 + k) * 0.1, 0, AQ.disp[1])); p.y = y;
        const q = qOf(k * 1.7, t * 2); P.O.add(p, 0.25); P.H.add(V(0.13, 0.1, 0).applyQuaternion(q).add(p), 0.16); P.H.add(V(-0.13, 0.1, 0).applyQuaternion(q).add(p), 0.16); if (!OPT.cells) P.wh.add(p, 0.55); } }
    // a few water molecules also cross the lipid bilayer directly (slower, scattered)
    if (t > T.water[0] && t < T.water[1]) for (let k = 0; k < 3; k++) { const u = ((t - T.water[0]) * 0.16 + k / 3) % 1, p = V(poreW.x + 6 + k * 4.5, 10 - 20 * u, 0.4); const q = qOf(k * 2.9, t * 2);
      P.O.add(p, 0.25); P.H.add(V(0.13, 0.1, 0).applyQuaternion(q).add(p), 0.16); P.H.add(V(-0.13, 0.1, 0).applyQuaternion(q).add(p), 0.16); if (!OPT.cells) P.wh.add(p, 0.55); }
    { const hide = !!(T.free && t > T.free[0] - 0.4 && t < T.free[1] + 0.4); for (const me of AQ.meshes) me.visible = !hide; if (OPT.cells) for (const pr of others) for (const me of pr.meshes) me.visible = !hide; }   /* free-diffusion step shows lipid only */
    // free diffusion of small molecules (high → low concentration, straight through the lipid bilayer)
    if (OPT.transport && T.free) for (const m of smalls) { if ((t < T.free[0] - 1 || t > T.free[1] + 1) && !inRecap(t)) continue; const q = qOf(m.sd, t); let y = m.y;
      if (m.cross) { const u = ((t - T.free[0]) * 0.18 + m.ph) % 1; y = OPT.cells ? m.y - (m.y + 5) * ease(Math.min(1, u * 1.4)) : m.y - (m.y + 10) * ease(Math.min(1, u * 1.4)); }
      const pp = V(m.x + Math.sin(t * 0.7 + m.sd) * 1.2, y + Math.cos(t * 0.6 + m.sd) * 0.8, m.z + Math.sin(t * 0.5 + m.sd * 2) * 0.5); smol(m.id, pp, q, OPT.cells ? 3.0 : 2.0); if (m.x === -21) update.freeP = pp; if (m.cross && !OPT.cells) P.halo.add(pp, 0.9); }
    // facilitated diffusion — carrier: glucose enters GLUT1, carrier changes shape, glucose released inside
    if (GL && T.carrier) { const c = T.carrier, cyc = (c[1] - c[0]) / 2; matGL.emissiveIntensity = 0.12 * ease(win(t, c[0], c[0] + 0.6)) * (1 - ease(win(t, c[1] - 0.6, c[1])));
      const NC = glSplit ? 3 : 2, cyc2 = (c[1] - c[0]) / NC;
      for (let k = 0; k < NC; k++) { const t0 = c[0] + k * cyc2, u = win(t, t0, t0 + cyc2); if (u <= 0 || u >= 1) continue; const y = u < 0.35 ? 9 - 9 * ease(u / 0.35) : u < 0.6 ? 0 : -9 * ease((u - 0.6) / 0.4);
        const p = V(glW.x + GL.disp[0], y, glSplit ? -0.05 : 0.55);   /* drawn on the cut face so it reads in front of the carrier */ const q = qOf(3 + k, t); LIG.BGC.atoms.forEach((a) => { tmp.set(a[0], a[1], a[2]).applyQuaternion(q).multiplyScalar(1.6).add(p); P.glu.add(tmp, OPT.cells ? 0.32 : 0.24); }); if (!OPT.cells) P.halo.add(p, 1.6); }
      if (OPT.cells && ((t > c[0] - 1 && t < c[1] + 1) || inRecap(t))) for (let k = 0; k < 6; k++) { const out = k < 4, p = V(glW.x + GL.disp[0] + [-7, 6, -3.5, 8.5, -6, 5][k] + Math.sin(t * 0.8 + k) * 0.6, (out ? [6.2, 7.4, 8.6, 6.8] : [-6.4, -7.6])[out ? k : k - 4] + Math.cos(t * 0.7 + k * 2) * 0.6, 0.5); const q = qOf(7 + k, t * 0.6); LIG.BGC.atoms.forEach((a) => { tmp.set(a[0], a[1], a[2]).applyQuaternion(q).multiplyScalar(1.6).add(p); P.glu.add(tmp, 0.32); }); }
      if (glSplit) { let s = 1; if (t > c[0] && t < c[1]) { const u = ((t - c[0]) / ((c[1] - c[0]) / 3)) % 1; s = u < 0.3 ? 1 : u < 0.42 ? 1 - ease(win(u, 0.3, 0.42)) : u < 0.5 ? -ease(win(u, 0.42, 0.5)) : u < 0.8 ? -1 : -1 + 2 * ease(win(u, 0.8, 0.95)); }
        glSplit(s).forEach((R, i) => GL.meshes[i].matrix.multiply(R)); }
      else { const rock = Math.sin(Math.PI * 2 * win(t, c[0], c[1]) * 2) * 0.06 * (t > c[0] && t < c[1] ? 1 : 0); for (const me of GL.meshes) me.matrix.multiply(new THREE.Matrix4().makeRotationZ(rock)); } }
    // facilitated diffusion — channel: K+ ions pass the KcsA pore in single file (inside → outside, down their gradient)
    if (KC && T.channel) { const c = T.channel; matKC.emissiveIntensity = 0.12 * ease(win(t, c[0], c[0] + 0.6)) * (1 - ease(win(t, c[1] - 0.6, c[1])));
      if ((t > c[0] && t < c[1]) || inRecap(t)) for (let k = 0; k < 8; k++) { const u = ((t - c[0]) * 0.22 + k / 8) % 1, y = -9 + 18 * u; P.kion.add(V(kcW.x + KC.disp[0], y, kcW.z + KC.disp[1]), OPT.cells ? 0.48 : 0.33); } }
    // plasmolysis: protoplast shrinks in 0.3 g/mL sucrose, recovers in clear water
    if (cells.length && T.plasmo) { const p = T.plasmo, u = ease(win(t, p[0], p[1])) - ease(win(t, p[2], p[3]));   /* 0 = turgid, 1 = plasmolysed */
      for (const c of cells) { const w = u * (0.9 + 0.2 * c.sd); c.pr.scale.set(1 - 0.28 * w, 1 - 0.5 * w, 1 - 0.5 * w); c.va.scale.set(1 - 0.38 * w, 1 - 0.62 * w, 1 - 0.62 * w); } update.plas = 1 - u; }
    // EP05 — Na+/K+ pump (Post–Albers cycle, schematic): 3 Na+ in→out with ATP → ADP + P (pump phosphorylated), then 2 K+ out→in as P leaves
    if (PU && T.pump) { const c = T.pump, cy = (c[1] - c[0]) / 2, off = V(PU.disp[0], 0, PU.disp[1]), cen = V(0, 0, 0).applyMatrix4(PU.m).add(off);
      let glow = 0;
      for (let k = 0; k < 2; k++) { const t0 = c[0] + k * cy, u = win(t, t0, t0 + cy); if (u <= 0 || u >= 1) continue;
        // ATP docks (0–0.25), splits at 0.35: ADP drifts off, P stays bound until 0.75
        const site = puADP.clone().add(off).setZ(0.9); const aIn = ease(Math.min(1, u / 0.25)); const atpP = site.clone().add(V(-8 * (1 - aIn), -10 * (1 - aIn), 0.6));
        if (u < 0.35) { P.atp.add(atpP, 0.55); P.atp.add(atpP.clone().add(V(0.9, 0.3, 0)), 0.5); for (let j = 0; j < 3; j++) P[j === 2 ? 'phos' : 'atp'].add(atpP.clone().add(V(1.7 + j * 0.9, 0.6 + j * 0.25, 0)), 0.42); }
        else { const d = ease(win(u, 0.35, 0.6)); const ad = atpP.clone().add(V(-10 * d, -8 * d, 0)); if (u < 0.6) { P.atp.add(ad, 0.55); P.atp.add(ad.clone().add(V(0.9, 0.3, 0)), 0.5); for (let j = 0; j < 2; j++) P.atp.add(ad.clone().add(V(1.7 + j * 0.9, 0.6 + j * 0.25, 0)), 0.42); }
          if (u < 0.75) { P.phos.add(site.clone().add(V(2.0, 0.9, 0.6)), 0.5); glow = 1; } else { const e = ease(win(u, 0.75, 1)); P.phos.add(site.clone().add(V(2.0 + 6 * e, 0.9 - 9 * e, 0.6)), 0.42 * (1 - e) + 0.01); } }
        // 3 Na+: inside (y -12) → sites (u 0.05–0.3) → outside (0.35–0.55)
        for (let j = 0; j < 3; j++) { const sp = puNa[j].clone().add(off), inside = V(sp.x - 4 + j * 4, -14, 0.6), out = V(sp.x - 5 + j * 5, 14, 0.6); let p;
          if (u < 0.3) p = inside.clone().lerp(sp, ease(win(u, 0.05 + j * 0.03, 0.3))); else p = sp.clone().lerp(out, ease(win(u, 0.36, 0.56))); P.naion.add(p.setZ(0.9), 0.42); }
        // 2 K+: outside → sites (0.55–0.72) → inside (0.78–0.98)
        for (let j = 0; j < 2; j++) { const sp = puNa[j].clone().add(off), out = V(sp.x - 3 + j * 6, 15, 0.6), inside = V(sp.x - 3 + j * 6, -15, 0.6); let p;
          if (u < 0.5) continue; if (u < 0.74) p = out.clone().lerp(sp, ease(win(u, 0.55, 0.72))); else p = sp.clone().lerp(inside, ease(win(u, 0.78, 0.98))); P.kion.add(p.setZ(0.9), 0.45); } }
      matPU.emissiveIntensity = 0.1 * ease(win(t, c[0], c[0] + 0.6)) * (1 - ease(win(t, c[1] - 0.6, c[1]))) + 0.25 * glow;
      const rock = glow * 0.05; for (const me of PU.meshes) me.matrix.multiply(new THREE.Matrix4().makeRotationZ(rock));
      // bulk gradient: Na+ high outside, K+ high inside (schematic counts)
      if (t > c[0] - 1 && t < (T.pumpEnd || c[1]) + 1) for (const g of bulk) P[g.k].add(V(cen.x + g.x + Math.sin(t * 0.6 + g.sd) * 0.8, g.y + Math.cos(t * 0.5 + g.sd) * 0.6, g.z), 0.42); }
    // EP05 — endocytosis then exocytosis (schematic cross-sections)
    if (pits.length) { const e = T.endo, x = T.exo, HMAX = RV + 2 * RN, tr = T.recapPits, inR = tr && t > tr[0], te = inR ? e[0] + 0.6 + (e[3] - e[0] - 0.6) * win(t, tr[0], tr[1]) : t;
      { const t0 = t; t = te;
      { const pit = pits[0]; const hb = -RV + (HMAX + RV) * ease(win(t, e[1], e[2])), det = t > e[2] ? 1 - ease(win(t, e[2], e[2] + 1.2)) : null, vy = HMAX + 70 * ease(win(t, e[2], e[3]));
        drawPit(pit, Math.min(hb, HMAX - 0.01), det, vy, (at) => { CARGO_S.forEach((s0, i) => { const bound = at(s0 * Math.min(1, 0.55 + 0.45 * ease(win(t, e[1], e[2]))), 7.5), u = ease(win(t, e[0] + i * 0.12, e[1]));
          const free = V(pit.c0.x + s0 * 1.6 + Math.sin(t * 0.7 + i) * 3, pit.c0.y + 60 + 10 * Math.sin(i * 2.1), pit.c0.z); blob(free.lerp(bound, u), 6, i); P.rec.add(at(s0 * Math.min(1, 0.55 + 0.45 * ease(win(t, e[1], e[2]))), 3.4), 2.6); }); }); }
      t = inR ? x[0] + (x[3] - x[0]) * win(t0, tr[0], tr[1]) : t0;
      { const pit = pits[1]; const vy = HMAX + 80 * (1 - ease(win(t, x[0], x[1]))), attached = t > x[1], hb = HMAX - (HMAX + RV) * ease(win(t, x[1], x[2]));
        drawPit(pit, attached ? Math.min(hb, HMAX - 0.01) : 0, attached ? null : 0, vy, (at) => { const rel = ease(win(t, x[1] + (x[2] - x[1]) * 0.35, x[3]));
          for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.4, inV = V(pit.c0.x + Math.cos(a) * 22, pit.c0.y - (attached ? Math.max(-RV + 25, HMAX - (HMAX + RV) * ease(win(t, x[1], x[2]))) : vy) + Math.sin(a) * 22, pit.c0.z);
            const out = V(pit.c0.x + (i - 2.5) * 34, pit.c0.y + 55 + 14 * Math.sin(i * 1.9), pit.c0.z); blob(inV.lerp(out, rel), 6, i); } }); }
      t = t0; } }
    // EP07 — ATP: terminal (γ) phosphate leaves (hydrolysis, energy released) then returns (synthesis, energy stored)
    if (atpAt.length && T.hyd) { const h = T.hyd, out = ease(win(t, h[0], h[1])) * (1 - ease(win(t, h[2], h[3]))), gOff = V(0.5, 0.32, 0.15).multiplyScalar(out), wob = V(0, Math.sin(t * 1.3) * 0.04, 0);
      const pos = atpAt.map((v, i) => (atpGrp[i] === 'g' ? v.clone().add(gOff) : v.clone()).add(wob));
      pos.forEach((v, i) => { const el = ATPM.atoms[i][3], g = atpGrp[i], pool = g === 'n' ? 'atA' : g === 'r' ? 'atR' : (g === 'g' && out > 0.02) ? 'atPi' : 'atP'; P[pool].add(v, RADA[el] || 0.15); });
      const iO3B = NAME.indexOf('O3B'), iPG = NAME.indexOf('PG'), iO3A = NAME.indexOf('O3A'), iPB = NAME.indexOf('PB');
      for (const [a, c] of ATPM.bonds) { const isG = (a === iO3B && c === iPG) || (a === iPG && c === iO3B), isB = (a === iO3A && c === iPB) || (a === iPB && c === iO3A);
        if (isG && out > 0.05) continue; if (isG || isB) cylTo('sb', pos[a], pos[c], 0.042 + 0.008 * Math.sin(t * 4)); else cylTo('bond', pos[a], pos[c], 0.026); }
      const burst = (t0) => { const u = win(t, t0, t0 + 1.2); if (u > 0 && u < 1) for (let k = 0; k < 10; k++) { const a = k * 0.628; P.en.add(pos[iO3B].clone().add(V(Math.cos(a) * u * 0.9, Math.sin(a) * u * 0.9, 0.3)), 0.06 * (1 - u) + 0.005); } };
      burst(h[0] + 0.2); const u2 = win(t, h[3] - 1.2, h[3]); if (u2 > 0 && u2 < 1) for (let k = 0; k < 10; k++) { const a = k * 0.628; P.en.add(pos[iO3B].clone().add(V(Math.cos(a) * (1 - u2) * 0.9, Math.sin(a) * (1 - u2) * 0.9, 0.3)), 0.06 * u2 + 0.005); }
      update.atpG = pos[iPG]; }
    // EP07 — Ca2+ pump: 2 Ca2+ bind from inside → ATP's terminal phosphate goes onto the pump (phosphorylation) → shape change → Ca2+ released outside → Pi leaves
    if (CP && T.ca) { const c = T.ca, cy = (c[1] - c[0]) / 2, off = V(CP.disp[0], 0, CP.disp[1]); let glow = 0;
      for (let k = 0; k < 2; k++) { const t0 = c[0] + k * cy, u = win(t, t0, t0 + cy); if (u <= 0 || u >= 1) continue;
        const site = cpACP.clone().add(off).setZ(0.9), aIn = ease(win(u, 0.2, 0.4)), atpP = site.clone().add(V(-9 * (1 - aIn), -8 * (1 - aIn), 0));
        if (u > 0.15 && u < 0.45) { P.atp.add(atpP, 0.55); P.atp.add(atpP.clone().add(V(0.9, 0.3, 0)), 0.5); for (let j = 0; j < 3; j++) P.atp.add(atpP.clone().add(V(1.7 + j * 0.9, 0.6 + j * 0.25, 0)), 0.42); }
        else if (u >= 0.45 && u < 0.75) { const d = ease(win(u, 0.45, 0.75)), f = 1 - ease(win(u, 0.66, 0.75)), ad = atpP.clone().add(V(-10 * d, -8 * d, 0)); P.atp.add(ad, 0.55 * f + 0.01); P.atp.add(ad.clone().add(V(0.9, 0.3, 0)), 0.5 * f + 0.01); for (let j = 0; j < 2; j++) P.atp.add(ad.clone().add(V(1.7 + j * 0.9, 0.6 + j * 0.25, 0)), 0.42 * f + 0.01); }
        if (u >= 0.45 && u < 0.8) { P.phos.add(site.clone().add(V(3.5, 0.9, 0)), 0.5); glow = 1; } else if (u >= 0.8) { const e = ease(win(u, 0.8, 1)); P.phos.add(site.clone().add(V(3.5 + 6 * e, 0.9 - 9 * e, 0)), 0.45 * (1 - e) + 0.01); }
        for (let j = 0; j < 2; j++) { const sp = cpCa[j].clone().add(off), inside = V(sp.x - 5 + j * 10, -11, 0.9), outside = V(sp.x - 5 + j * 10, 9.5, 0.9); let p;
          if (u < 0.5) p = inside.clone().lerp(sp, ease(win(u, 0.02 + j * 0.05, 0.3))); else p = sp.clone().lerp(outside, ease(win(u, 0.52, 0.78))); P.caion.add(p.setZ(0.9), 0.5); } }
      matCP.emissiveIntensity = 0.1 * ease(win(t, c[0], c[0] + 0.6)) * (1 - ease(win(t, c[1] - 0.6, c[1]))) + 0.25 * glow;
      { const cyc2 = ((t - c[0]) / cy) % 1, sw = t > c[0] && t < c[1] ? ease(win(cyc2, 0.42, 0.55)) * (1 - ease(win(cyc2, 0.8, 0.95))) : 0; for (const me of CP.meshes) me.matrix.multiply(new THREE.Matrix4().makeRotationZ(sw * 0.13)); } }
    // cell-fusion experiment: green (mouse) and red (human) labelled membrane proteins mix over ~40 min at 37 °C
    { const u = ease(win(t, T.mix[0], T.mix[1])); for (const d of dots) { const dir = d.d0.clone().lerp(d.e, u).normalize(); P[d.side ? 'green' : 'red'].add(EXP.clone().addScaledVector(dir, RE + 30), 95); } }
    if (CE) CE.update(t, T);
    Object.values(P).forEach((p) => p.end());
  }
  const heroC = V(hero.x, 1.3, hero.z);
  const anchors = { face: V(-13, 0, 0), cell: V(0, -RCELL, 0), top: V(0, 0, -6), block: V(0, -1, -10), lipid: heroC, rec: recSite.clone(), gprot: gCen, aqp: poreW.clone().setY(2.6), exp: EXP.clone(), surface: V(4, 3, -14),
    glycan: (protGly[0] ? V(protGly[0].x, protGly[0].y, protGly[0].z) : RC.top.clone()), trans: TR.top.clone() };
  if (GL) Object.assign(anchors, { freeOut: V(-30, 5.6, 0.4), freeIn: V(-30, -5.4, 0.4), freeLo: V(-21, -2.6, 0.4), freeMol: () => (update.freeP ? update.freeP.clone() : V(-21, 0, 0.4)), kchOut: kcW.clone().add(V(7.5, 3.2, 0.4)), kchIn: kcW.clone().add(V(-7.5, -3.6, 0.4)), kchLo: kcW.clone().add(V(0, -1.6, 0)), passWide: V(-5, -9.5, -2) });
  if (GL) Object.assign(anchors, { glut: glW.clone().setY(0.4), kch: kcW.clone().setY(1.0), free: V(-21, 0, 0.4), plant: PC0.clone().add(V(0, -6300, 0)), passive: V(-6, 0, -4) });
  if (PU) Object.assign(anchors, { pump: V(0, -1, 0).applyMatrix4(PU.m), pumpHead: puADP.clone() });
  if (atpAt.length) { const gc = (g) => atpAt.filter((_, i) => atpGrp[i] === g).reduce((a, v) => a.add(v), V()).multiplyScalar(1 / atpAt.filter((_, i) => atpGrp[i] === g).length);
    Object.assign(anchors, { atpMid: A0.clone(), atpLo: A0.clone().add(V(0, 0.5, 0)), atpA: gc('n'), atpR: gc('r'), atpG: () => (update.atpG ? update.atpG.clone() : gc('g')), atpB: gc('b') }); }
  if (CP) { const pc = V(0, 0, 0).applyMatrix4(CP.m); Object.assign(anchors, { capump: pc.clone().add(V(0, -2, 0)), capumpLo: pc.clone().add(V(0, -0.5, 0)), caOut: pc.clone().add(V(-10, 5.5, 0)), caIn: pc.clone().add(V(-10, -6, 0)), caWide: pc.clone().add(V(0, -2, 0)) }); }
  if (OPT.endo) Object.assign(anchors, { endo: EC0.clone().add(V(0, -95, 0)), endoTop: EC0.clone().add(V(0, -35, 0)), exo: EX0.clone().add(V(0, -105, 0)), exoTop: EX0.clone().add(V(0, -30, 0)), both: EC0.clone().add(V(0, -230, 0)), enOut: EC0.clone().add(V(-75, 22, 0)), enIn: EC0.clone().add(V(-75, -22, 0)), exOut: EX0.clone().add(V(-75, 22, 0)), exIn: EX0.clone().add(V(-75, -22, 0)), puOut: V(0, 0, 0).applyMatrix4(PU ? PU.m : new THREE.Matrix4()).add(V(-11, 7, 0)), puIn: V(0, 0, 0).applyMatrix4(PU ? PU.m : new THREE.Matrix4()).add(V(-11, -6, 0)), pumpLo: V(0, -1, 0).applyMatrix4(PU ? PU.m : new THREE.Matrix4()).add(V(0, -2, 0)) });
  anchors.hormone = () => (update.hp ? update.hp.clone() : recSite.clone());
  function census(t, T) { return { t, mix: T.mix ? win(t, T.mix[0], T.mix[1]) : 0, plas: update.plas ?? 1 }; }
  if (OPT.cells) { Object.assign(PALETTE, CELLPAL); CE = buildCells(scene, b); Object.assign(anchors, CE.anchors); }
  return { anchors, update, census, palette: PALETTE, setPalette: () => {}, stats: { lipids: lipids.length, beads: inst.length, proteins: prots.length, crowd: crowd.length } };
}
