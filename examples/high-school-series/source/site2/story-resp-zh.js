// EP08 · 细胞呼吸的原理和应用（人教版 生物学 必修1 第5章第3节）— vertical 9:16, Chinese, quick route, lesson layout.
// Scene: mitochondrion (1 unit = 1 nm), crista membrane with real respiratory-chain structures, true-size small molecules.
const C = (a, t, s, b) => ({ a, t, s, b });
const M = (d) => [0.0, 0.12 * d, 0.99 * d];
const D = (d) => [0.1 * d, 0.3 * d, 0.95 * d];
export const STORY = {
  id: 'resp-zh', scene: 'mito', layout: 'lesson', look: 'vivid', palette: 'textbook', fogRel: 0.26, portraitZoom: 1, nmPerUnit: 1, ao: { r: 0.012, i: 2.4 }, camUp: [0, 1, 0],
  series: '人教版 · 生物学 必修1', chapter: '第5章 第3节', title: '细胞呼吸的原理和应用', sub: '3D 真实结构 · 示意动画',
  footnote: '示意动画 · 蛋白质为 PDB 实测结构 · 小分子为真实分子结构 · 时间压缩 · 伪彩',
  sources: '',
  cut: { from: 0, to: 0, t0: 0, t1: 1 },
  move: 2.0,
  T: { gly: [7.0, 11.6], mat: [14.2, 18.6], etc: [21.0, 27.0], syn: [26.2, 34.4], ana: [40.6, 45.4] },
  pointsTitle: '本节要点', funcsTitle: '无氧呼吸的产物', kpCols: 2, fnExclusive: true,
  points: ['第一阶段：细胞质基质', '第二阶段：线粒体基质', '第三阶段：线粒体内膜', '无氧：仅第一阶段释放少量能量'],
  funcs: ['酒精 + CO₂', '乳酸'],
  charts: { 5: { kind: 'resp' }, 7: { kind: 'cmp' } },
  legend: { outer: '线粒体外膜', inner: '线粒体内膜（折叠成嵴）', matrixP: '线粒体基质中的酶', cytoP: '细胞质基质中的蛋白质',
    glu: '葡萄糖', pyr: '丙酮酸', hdot: '[H]', atpMol: 'ATP（示意）', energy: '能量（示意）', co2: 'CO₂', water: 'H₂O', o2: 'O₂', eoh: '酒精', lac: '乳酸',
    c1: '呼吸链复合体 I', c3: '呼吸链复合体 III', c4: '呼吸链复合体 IV', oxyA: 'O 原子（白色为 H）', atp: 'ATP 合成酶', rotor: 'ATP 合成酶转子', cytc: '细胞色素 c', elec: '电子传递（示意）' },
  steps: [
    { dur: 5.5, tA: 'mito', offA: D(9400), tB: 'mito', offB: D(8000), focus: 'mito', chip: '线粒体', title: '细胞呼吸：有机物氧化分解释放能量', text: ['细胞呼吸是指有机物在细胞内经过一系列的氧化分解，生成二氧化碳或其他产物，', '释放能量并生成 ATP 的过程。线粒体是有氧呼吸的主要场所。'],
      call: C('cristaTip', '嵴', '内膜向内折叠形成', ['增大了内膜面积']), kp: [], fn: [], legend: ['outer', 'inner', 'matrixP'] },
    { dur: 7.0, tA: 'glyLo', offA: M(7.8), tB: 'glyLo', offB: M(7.2), focus: 'cyto', chip: '第一阶段', title: '第一阶段：在细胞质基质中', text: ['1 分子葡萄糖分解成 2 分子丙酮酸，产生少量 [H]，', '并释放少量能量。这一阶段不需要氧的参与。'],
      call: null, kp: [0], fn: [], legend: ['glu', 'pyr', 'hdot', 'atpMol', 'energy'] },
    { dur: 7.0, move: 0.01, tA: 'matLo', offA: M(7.8), tB: 'matLo', offB: M(7.2), focus: 'matrix', chip: '第二阶段', title: '第二阶段：在线粒体基质中', text: ['丙酮酸和水彻底分解成二氧化碳和 [H]，', '并释放少量能量。这一阶段不需要氧直接参与。'],
      call: null, kp: [1], fn: [], legend: ['pyr', 'oxyA', 'co2', 'hdot', 'atpMol', 'energy'] },
    { dur: 7.0, tA: 'etc', offA: M(205), tB: 'etc', offB: M(180), focus: 'etc', chip: '第三阶段', title: '第三阶段：在线粒体内膜上', text: ['前两个阶段产生的 [H]，经过一系列化学反应，与氧结合形成水，', '同时释放出大量的能量。'],
      call: C('c4M', '[H] + O₂ → H₂O', '内膜上的呼吸链 · PDB 实测结构', ['需要氧的参与']), kp: [2], fn: [], legend: ['hdot', 'o2', 'water', 'c1', 'c3', 'c4'] },
    { dur: 6.0, tA: 'atp', offA: M(150), tB: 'atp', offB: M(128), focus: 'atp', chip: '大量 ATP', title: '释放的能量大量用于合成 ATP', text: ['内膜上的 ATP 合成酶像一台旋转的分子机器，', '在第三阶段合成大量 ATP。'],
      call: C('atpHead', 'ATP 合成酶', 'PDB 6ZPO · 牛心线粒体', ['转子旋转 · 合成 ATP']), kp: [2], fn: [], legend: ['atp', 'rotor', 'atpMol'] },
    { dur: 6.0, tA: 'crista', offA: D(1500), tB: 'crista', offB: D(1250), focus: 'crista', chip: '总反应式', title: '有氧呼吸的总反应式', text: ['1 mol 葡萄糖彻底氧化分解，可释放 2870 kJ 能量，', '其中约 977.28 kJ 储存在 ATP 中，其余以热能形式散失。'],
      call: null, kp: [0, 1, 2], fn: [], legend: ['outer', 'inner', 'atp'] },
    { dur: 6.5, tA: 'anaLo', offA: M(7.8), tB: 'anaLo', offB: M(7.2), focus: 'cyto', chip: '无氧呼吸', title: '无氧呼吸：全过程在细胞质基质中', text: ['第一阶段与有氧呼吸相同；第二阶段丙酮酸在不同酶的催化下，', '分解成酒精和 CO₂，或者转化成乳酸。只在第一阶段释放少量能量。'],
      call: C('anaMid', '或者', '不同的酶催化不同的途径', []), sides: ['pillL', 'pillR'], sideText: ['酒精 + CO₂（如酵母菌）', '乳酸（如乳酸菌）'], kp: [3], fn: [0, 1], legend: ['eoh', 'co2', 'lac'] },
    { dur: 6.0, tA: 'mito', offA: D(8400), tB: 'mito', offB: D(10000), focus: 'mito', chip: '应用', title: '有氧与无氧呼吸的比较 · 应用', text: ['中耕松土促进根的有氧呼吸；包扎伤口选用透气的消毒纱布，', '抑制厌氧菌繁殖；酿酒利用酵母菌的无氧呼吸；提倡慢跑等有氧运动。'],
      call: null, kp: [0, 1, 2, 3], fn: [0, 1], legend: ['outer', 'inner'] },
  ],
};
