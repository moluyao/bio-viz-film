// EP03 · 细胞核的结构和功能（人教版 生物学 必修1 第3章第3节）— vertical 9:16, Chinese, quick route, lesson layout. Scene: acinar cell (1 unit = 0.5 µm).
import { STORY as SEC } from './story-secretion.js';
const C = (a, t, s, b) => ({ a, t, s, b });
const park = (v) => (Array.isArray(v) ? v.map(park) : typeof v === 'number' ? v + 1000 : v);
export const STORY = {
  id: 'nucleus-zh', scene: 'acinar', layout: 'lesson', look: 'paper', palette: 'textbook', fog: 0.0035, portraitZoom: 1.3, nmPerUnit: 500, opts: { envAlpha: 0.45 }, ao: { r: 0.015, i: 2.0 },
  series: '人教版 · 生物学 必修1', chapter: '第3章 第3节', title: '细胞核的结构和功能', sub: '3D 真实比例 · 示意动画',
  footnote: '示意动画 · 真实比例（胰腺腺泡细胞）· 颜色为伪彩',
  sources: '',
  cut: { from: 0.8, to: 0.8, t0: 0, t1: 1 },
  move: 2.0,
  T: { ...Object.fromEntries(Object.entries(SEC.T).map(([k, v]) => [k, park(v)])), exp: [14.0, 19.0], imp: [15.2, 18.8] },
  pointsTitle: '细胞核的结构', funcsTitle: '细胞核的功能', kpCols: 2,
  points: ['核膜 · 双层膜', '核孔 · 物质交换和信息交流', '核仁 · RNA 合成、核糖体形成', '染色质 · DNA + 蛋白质'],
  funcs: ['遗传信息库', '细胞代谢和遗传的控制中心'],
  legend: { envelope: '核膜', envelopeIn: '核膜（内膜）', chromatin: '染色质', nucleolus: '核仁', er: '粗面内质网', ribosome: '核糖体', npc: '核孔复合体', mrna: 'mRNA（示意）', prot: '进入细胞核的蛋白质（示意）', mitoOut: '线粒体' },
  steps: [
    { dur: 6, tA: 'nucMid', offA: [2, -15, 20], tB: 'nucMid', offB: [1, -11, 15], focus: 'nucMid', chip: '控制中心', title: '细胞核：细胞的控制中心', text: ['细胞核是遗传信息库，', '是细胞代谢和遗传的控制中心。'],
      call: C('nucMid', '细胞核', '直径约 6 µm（这个细胞）', ['剖开来看']), kp: [], fn: [0, 1], legend: ['envelope', 'chromatin', 'nucleolus', 'er'] },
    { dur: 6.5, tA: 'envEdge', offA: [0.1, -0.5, 2.6], tB: 'envEdge', offB: [0.05, -0.28, 1.5], focus: 'envEdge', chip: '核膜', title: '核膜：双层膜', text: ['核膜是双层膜（外膜半透明显示），', '把核内物质与细胞质分开。'],
      call: C('pore', '核膜', '外膜（半透明）+ 内膜', ['圆环处是核孔']), kp: [0], fn: [], legend: ['envelope', 'envelopeIn', 'er', 'ribosome'] },
    { dur: 8, tA: 'pore', offA: [0.5, -1.0, 1.5], tB: 'pore', offB: [0.32, -0.62, 0.95], focus: 'pore', chip: '核孔', title: '核孔：核质之间的通道', text: ['核孔实现核质之间频繁的物质交换和信息交流：', 'mRNA 从这里出细胞核，一些蛋白质从这里进入细胞核。'],
      call: C('pore', '核孔', '直径约 0.1 µm', ['白色 mRNA 由核内向外（示意）']), kp: [1], fn: [], legend: ['envelope', 'mrna'] },
    { dur: 6, tA: 'nucleolus', offA: [1, -4.5, 6.5], tB: 'nucleolus', offB: [0.6, -3.2, 4.6], focus: 'nucleolus', chip: '核仁', title: '核仁', text: ['核仁与某种 RNA 的合成以及核糖体的形成有关。', ''],
      call: C('nucleolus', '核仁', '颜色较深的区域', ['与核糖体形成有关']), kp: [2], fn: [], legend: ['nucleolus', 'chromatin'] },
    { dur: 7, tA: 'chromatin', offA: [0.8, -2.2, 3.4], tB: 'chromatin', offB: [0.5, -1.5, 2.4], focus: 'chromatin', chip: '染色质', title: '染色质：DNA 的主要载体', text: ['染色质主要由 DNA 和蛋白质组成，DNA 是遗传信息的载体。', '染色质和染色体是同一物质在细胞不同时期的两种存在状态。'],
      call: C('chromatin', '染色质', 'DNA + 蛋白质', ['电镜下深染的团块']), kp: [3], fn: [0], legend: ['chromatin', 'envelope'] },
    { dur: 6.5, tA: 'nucMid', offA: [3, -16, 22], tB: 'center', offB: [4, -34, 32], focus: 'nucMid', chip: '回顾', title: '细胞的控制中心', text: ['核膜（上有核孔）、核仁和染色质等构成细胞核，', '它是细胞代谢和遗传的控制中心。'],
      call: C('nucMid', '细胞核', '遗传信息库', ['代谢和遗传的控制中心']), kp: [0, 1, 2, 3], fn: [0, 1], legend: ['envelope', 'chromatin', 'nucleolus', 'er', 'mitoOut'] },
  ],
};
