// EP07 · 细胞的能量"货币"ATP（人教版 生物学 必修1 第5章第2节）— vertical 9:16, Chinese, quick route, lesson layout. Scene: membrane (1 unit = 1 nm) + one ATP molecule + Ca2+ pump.
const C = (a, t, s, b) => ({ a, t, s, b });
const D = (d) => [0.12 * d, 0.36 * d, 0.925 * d];
const M = (d) => [0.0, 0.12 * d, 0.99 * d];
export const STORY = {
  id: 'atp-zh', scene: 'membrane', layout: 'lesson', look: 'vivid', palette: 'textbook', fogRel: 0.22, portraitZoom: 1, nmPerUnit: 1, ao: { r: 0.012, i: 2.2 }, camUp: [0, 1, 0],
  opts: { atp: true },
  series: '人教版 · 生物学 必修1', chapter: '第5章 第2节', title: '细胞的能量"货币"ATP', sub: '3D 真实结构 · 示意动画',
  footnote: '示意动画 · ATP 为实测分子结构 · Ca²⁺ 泵为 PDB 实测结构 · 时间压缩 · 伪彩',
  sources: '',
  cut: { from: 1.1, to: 1.1, t0: 0, t1: 1 }, beadCutOffset: 1.1, slab: () => -60000,
  move: 2.0,
  T: { lipid: [-99, -98], flow: [-99, -98], mix: [-99, -98], bind: [-99, -98, -97], water: [-99, -98], hyd: [16.2, 17.8, 24.5, 26.8], ca: [30.2, 37.6] },
  pointsTitle: '本节要点', funcsTitle: '合成 ATP 的能量来自', kpCols: 2, fnExclusive: true,
  points: ['结构：A—P～P～P', 'ATP 与 ADP 相互转化', 'ATP 使蛋白质磷酸化', '吸能、放能反应与 ATP'],
  funcs: ['呼吸作用', '光合作用（绿色植物）'],
  charts: { 1: { kind: 'atp' }, 3: { kind: 'cycle' }, 5: { kind: 'couple' } },
  legend: { aden: '腺嘌呤', ribo: '核糖', phosA: '磷酸基团', sbond: '特殊的化学键（～）', phos: '脱下的磷酸基团（Pi）', phosPump: '转移到泵上的磷酸基团', energy: '能量（示意）', capump: 'Ca²⁺ 泵（载体蛋白）', caion: 'Ca²⁺', atpA: 'ATP / ADP', head: '磷脂（头部亲水）' },
  steps: [
    { dur: 7, tA: 'atpMid', offA: M(11.5), tB: 'atpMid', offB: M(10.2), focus: 'atpMid', chip: 'ATP', title: '驱动细胞生命活动的直接能源物质', text: ['ATP 是腺苷三磷酸的英文名称缩写，是一种高能磷酸化合物，', '是驱动细胞生命活动的直接能源物质。'],
      call: C('atpG', '末端磷酸基团', 'ATP 分子 · 真实大小约 1.5 nm', ['转移势能较高']), kp: [], fn: [], legend: ['aden', 'ribo', 'phosA', 'sbond'] },
    { dur: 7.5, tA: 'atpLo', offA: M(10.6), tB: 'atpLo', offB: M(10.0), focus: 'atpMid', chip: '结构', title: 'ATP 的结构：A—P～P～P', text: ['A 代表腺苷（由腺嘌呤和核糖组成），P 代表磷酸基团，～代表一种特殊的化学键。', 'ATP 水解时，远离 A 的特殊化学键容易断裂。'],
      call: null, kp: [0], fn: [], legend: ['aden', 'ribo', 'phosA', 'sbond'] },
    { dur: 7.5, tA: 'atpMid', offA: M(10.0), tB: 'atpMid', offB: M(10.6), focus: 'atpMid', chip: '水解', title: 'ATP 水解：脱下末端磷酸基团', text: ['在有关酶的催化作用下，ATP 末端的磷酸基团脱离下来，', 'ATP 转化成 ADP，同时释放能量。'],
      call: C('atpG', 'Pi', '脱下的磷酸基团', ['ATP → ADP + Pi + 能量']), kp: [1], fn: [], legend: ['aden', 'ribo', 'phosA', 'phos', 'energy'] },
    { dur: 7.5, tA: 'atpLo', offA: M(10.6), tB: 'atpLo', offB: M(10.2), focus: 'atpMid', chip: '转化', title: 'ATP 与 ADP 可以相互转化', text: ['ADP 可以接受能量，与 Pi 结合重新形成 ATP。ATP 与 ADP 时刻不停地相互转化，', '并且处于动态平衡之中。'],
      call: null, kp: [1], fn: [0, 1], legend: ['aden', 'ribo', 'phosA', 'phos', 'energy'] },
    { dur: 8, move: 0.01, tA: 'capumpLo', offA: D(66), tB: 'capumpLo', offB: D(58), focus: 'capump', sides: ['caOut', 'caIn'], chip: '利用', title: 'ATP 让载体蛋白磷酸化', text: ['Ca²⁺ 泵是能催化 ATP 水解的载体蛋白。Ca²⁺ 结合后酶活性被激活，ATP 末端磷酸基团转移到泵上使其磷酸化，', '空间结构改变，将 Ca²⁺ 释放到膜外。'],
      call: C('capump', 'Ca²⁺ 泵', '示意 · 同家族结构 PDB 1T5S', ['磷酸化 → 空间结构改变']), kp: [2], fn: [], legend: ['capump', 'caion', 'atpA', 'phosPump'] },
    { dur: 6.5, tA: 'capumpLo', offA: D(70), tB: 'capumpLo', offB: D(90), focus: 'capump', chip: '能量货币', title: 'ATP 是细胞内流通的能量"货币"', text: ['吸能反应一般与 ATP 水解的反应相联系，', '放能反应一般与 ATP 的合成相联系。'],
      call: null, kp: [0, 1, 2, 3], fn: [], legend: ['capump', 'head'] },
  ],
};
