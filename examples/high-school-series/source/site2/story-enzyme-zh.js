// EP06 · 降低化学反应活化能的酶（人教版 生物学 必修1 第5章第1节）— vertical 9:16, Chinese, quick route, lesson layout. Scene: catalase (1 unit = 1 nm) + test-tube bench.
const C = (a, t, s, b) => ({ a, t, s, b });
const D = (d) => [0.1 * d, 0.3 * d, 0.95 * d];
export const STORY = {
  id: 'enzyme-zh', scene: 'enzyme', layout: 'lesson', look: 'vivid', palette: 'textbook', fogRel: 0.25, portraitZoom: 1, nmPerUnit: 1, ao: { r: 0.012, i: 2.2 }, camUp: [0, 1, 0],
  series: '人教版 · 生物学 必修1', chapter: '第5章 第1节', title: '降低化学反应活化能的酶', sub: '3D 真实结构 · 示意动画',
  footnote: '示意动画 · 过氧化氢酶为 PDB 实测结构 · 小分子放大显示 · 时间压缩 · 伪彩',
  sources: '',
  cut: { from: 1.1, to: 1.1, t0: 0, t1: 1 }, beadCutOffset: 1.1,
  move: 2.0,
  T: { bench: [0, 8.5], react: [8, 21.5], fast: [21.5, 29], spec: [29, 35.5] },
  pointsTitle: '酶的作用和特性', funcsTitle: '酶的本质', kpCols: 2, fnExclusive: true,
  points: ['降低化学反应的活化能', '高效性', '专一性', '作用条件较温和'],
  funcs: ['绝大多数酶是蛋白质', '少数酶是 RNA'],
  charts: { 1: { kind: 'energy' }, 5: { kind: 'cond' } },
  legend: { cat: '过氧化氢酶（4 个亚基）', heme: '血红素（活性部位）', O: 'O 原子', H: 'H 原子', o2: 'O₂', glucose: '葡萄糖', liquid: 'H₂O₂ 溶液', bubble: '气泡（O₂）' },
  steps: [
    { dur: 8, tA: 'bench', offA: [0, 60, 680], tB: 'bench', offB: [0, 50, 600], focus: 'bench', nm: -1, chip: '实验', title: '比较过氧化氢在不同条件下的分解', text: ['4 支试管各装 2 mL 过氧化氢溶液，1 号常温作对照；2 号 90 ℃ 水浴，少量气泡；3 号加 FeCl₃ 溶液，气泡较多；', '4 号加肝脏研磨液（含过氧化氢酶），产生大量气泡。'],
      call: C('tube4', '肝脏研磨液', '含过氧化氢酶', ['气泡最多']), kp: [], fn: [], legend: [] },
    { dur: 7, tA: 'catHi', offA: D(40), tB: 'catHi', offB: D(34), focus: 'cat', chip: '活化能', title: '酶为什么能加快反应？', text: ['分子从常态转变为容易发生化学反应的活跃状态所需要的能量，叫作活化能。', '同无机催化剂相比，酶降低活化能的作用更显著，因而催化效率更高。'],
      call: null, kp: [0], fn: [], legend: ['cat', 'heme'] },
    { dur: 6.5, tA: 'catDn', offA: D(30), tB: 'catDn', offB: D(25), focus: 'cat', chip: '本质', title: '酶是什么？', text: ['酶是活细胞产生的具有催化作用的有机物，', '其中绝大多数酶是蛋白质（萨姆纳证明脲酶是蛋白质），少数是 RNA（切赫、奥尔特曼发现）。'],
      call: C('cat', '过氧化氢酶', '人红细胞 · PDB 1DGF', ['4 个亚基 · 每个含 1 个血红素']), kp: [0], fn: [0, 1], legend: ['cat', 'heme'] },
    { dur: 7.5, tA: 'site', offA: D(16), tB: 'site', offB: D(12), focus: 'site', chip: '高效性', title: '高效性', text: ['酶的催化效率大约是无机催化剂的 10⁷～10¹³ 倍。', '过氧化氢酶：2 H₂O₂ → 2 H₂O + O₂。'],
      call: C('site', '活性部位', '血红素', ['2 H₂O₂ → 2 H₂O + O₂']), kp: [1], fn: [], legend: ['heme', 'O', 'H', 'o2'] },
    { dur: 6.5, tA: 'site', offA: D(18), tB: 'site', offB: D(20), focus: 'site', chip: '专一性', title: '专一性', text: ['每一种酶只能催化一种或一类化学反应。', '过氧化氢酶能分解 H₂O₂，却不能催化葡萄糖的反应。'],
      call: C('glu', '葡萄糖', '不是它的底物', ['不被催化']), kp: [2], fn: [], legend: ['glucose', 'O', 'H', 'heme'] },
    { dur: 7.5, tA: 'catHi', offA: D(30), tB: 'catHi', offB: D(40), focus: 'cat', chip: '条件', title: '作用条件较温和', text: ['过酸、过碱或温度过高，会使酶的空间结构遭到破坏，使酶永久失活；', '低温时酶活性很低，但空间结构稳定，适宜温度下活性可以升高，所以酶适宜在低温下保存。'],
      call: null, kp: [3], fn: [], legend: ['cat', 'heme'] },
  ],
};
