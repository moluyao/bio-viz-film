// EP02 · 细胞器之间的分工合作（人教版 生物学 必修1 第3章第2节）— vertical 9:16, Chinese, quick route, lesson layout.
// Scene: true-proportion pancreatic acinar cell (scene-acinar.js, 1 unit = 0.5 µm) + centrosome. Processes of the secretion story are parked (no animation).
import { STORY as SEC } from './story-secretion.js';
const C = (a, t, s, b) => ({ a, t, s, b });
const park = (v) => (Array.isArray(v) ? v.map(park) : typeof v === 'number' ? v + 1000 : v);
export const STORY = {
  id: 'organelles-zh', scene: 'acinar', layout: 'lesson', look: 'paper', palette: 'textbook', fog: 0.0035, portraitZoom: 1.3, nmPerUnit: 500, ao: { r: 0.015, i: 2.0 },
  series: '人教版 · 生物学 必修1', chapter: '第3章 第2节', title: '细胞器之间的分工合作', sub: '3D 真实比例 · 示意动画',
  footnote: '示意动画 · 细胞器按电镜形态与比例建模（以胰腺腺泡细胞为例）· 1 单位 = 0.5 µm · 颜色为伪彩',
  sources: '',
  cut: { from: 0.8, to: 0.8, t0: 0, t1: 1 },
  move: 2.0,
  T: Object.fromEntries(Object.entries(SEC.T).map(([k, v]) => [k, park(v)])),
  pointsTitle: '细胞器 · 分工', funcsTitle: '按膜结构分类（当前细胞器）', kpCols: 2, fnExclusive: true,
  points: ['线粒体 · 动力车间', '内质网 · 合成加工与运输', '核糖体 · 生产蛋白质', '高尔基体 · 加工包装发送', '溶酶体 · 消化车间', '中心体 · 与有丝分裂有关'],
  funcs: ['双层膜', '单层膜', '无膜结构'],
  legend: { lysoLumen: '溶酶体内腔', mitoOut: '线粒体（外膜）', mitoIn: '线粒体内膜 · 嵴', er: '粗面内质网', ribosome: '核糖体', golgi: '高尔基体', vesicle: '囊泡', lyso: '溶酶体', centriole: '中心粒', pcm: '中心粒周围物质',
    mt: '微管', envelope: '核膜', chromatin: '染色质', granuleM: '分泌颗粒', pm: '细胞膜' },
  steps: [
    { dur: 6, tA: 'acinus', offA: [-16, -70, 66], tB: 'center', offB: [4, -38, 36], focus: 'center', chip: '车间', title: '细胞里的"部门"：细胞器', text: ['细胞质中有许多忙碌不停的"部门"——细胞器。', '这是胰腺腺泡的剖面，由多个腺泡细胞（动物细胞）围成。'],
      call: C('nucleus', '细胞核', '下一期详讲', ['细胞的控制中心']), kp: [], fn: [], legend: ['envelope', 'er', 'golgi', 'mitoOut', 'granuleM', 'pm'] },
    { dur: 6.5, tA: 'mito', offA: [-0.9, -1.4, 2.8], tB: 'mito', offB: [-0.6, -1.0, 2.2], focus: 'mito', chip: '线粒体', title: '线粒体：动力车间', text: ['线粒体是细胞进行有氧呼吸的主要场所，细胞所需能量约 95% 来自线粒体。', '双层膜，内膜向内腔折叠形成嵴。'],
      call: C('mito', '线粒体', '双层膜 · 外膜与内膜之间有膜间隙', ['内膜折叠成嵴']), kp: [0], fn: [0], legend: ['mitoOut', 'mitoIn'] },
    { dur: 6.5, tA: 'rer', offA: [0.5, -1.6, 3.0], tB: 'rer', offB: [0.3, -1.1, 2.2], focus: 'rer', chip: '内质网', title: '内质网：合成、加工与运输', text: ['内质网是由膜围成的管状、泡状或扁平囊状结构连接形成的网状系统，', '是蛋白质等大分子物质的合成、加工场所和运输通道。'],
      call: C('rer', '粗面内质网', '单层膜', ['表面附着核糖体']), kp: [1], fn: [1], legend: ['er', 'ribosome'] },
    { dur: 6, tA: 'ribosome', offA: [1.1, -0.8, 1.8], tB: 'ribosome', offB: [0.8, -0.6, 1.3], focus: 'ribosome', chip: '核糖体', title: '核糖体：生产蛋白质的机器', text: ['核糖体是"生产蛋白质的机器"，', '有的附着在内质网上，有的游离分布在细胞质中。'],
      call: C('ribosome', '核糖体', '无膜结构', ['直径约 25 nm']), kp: [2], fn: [2], legend: ['ribosome', 'er'] },
    { dur: 6.5, tA: 'golgi', offA: [-0.9, -2.6, 2.6], tB: 'golgi', offB: [-0.4, -2.0, 2.0], focus: 'golgi', chip: '高尔基体', title: '高尔基体：加工、分类和包装', text: ['高尔基体主要是对来自内质网的蛋白质进行加工、分类和包装的"车间"及"发送站"。', ''],
      call: C('golgi', '高尔基体', '单层膜', ['一叠扁平的囊']), kp: [3], fn: [1], legend: ['golgi', 'vesicle', 'er'] },
    { dur: 6, tA: 'lyso', offA: [0.3, -0.9, 1.8], tB: 'lyso', offB: [0.2, -0.6, 1.3], focus: 'lyso', chip: '溶酶体', title: '溶酶体：消化车间', text: ['溶酶体内部含有多种水解酶，能分解衰老、损伤的细胞器，', '吞噬并杀死侵入细胞的病毒或细菌。'],
      call: C('lyso', '溶酶体', '单层膜', ['内含多种水解酶（深色颗粒为示意）']), kp: [4], fn: [1], legend: ['lyso', 'lysoLumen'] },
    { dur: 7, tA: 'centro', offA: [0.9, -2.6, 4.6], tB: 'centro', offB: [0.6, -2.0, 3.6], focus: 'centro', chip: '中心体', title: '中心体：与有丝分裂有关', text: ['中心体见于动物和某些低等植物细胞，由两个互相垂直排列的中心粒及周围物质组成，', '与细胞的有丝分裂有关。微管从这里向四周发出。'],
      call: C('centro', '中心体', '无膜结构', ['两个中心粒互相垂直']), kp: [5], fn: [2], legend: ['centriole', 'pcm', 'mt'] },
    { dur: 7, tA: 'center', offA: [8, -42, 40], tB: 'acinus', offB: [-10, -64, 60], focus: 'center', chip: '回顾', title: '既有分工，又有合作', text: ['各种细胞器分工明确，又协调配合，共同完成细胞的生命活动。', '植物细胞中还有叶绿体，液泡也主要存在于植物细胞中（本片以动物细胞为例）。'],
      call: C('golgi', '分工合作', '核糖体 → 内质网 → 高尔基体 → 细胞膜', ['线粒体供能']), kp: [0, 1, 2, 3, 4, 5], fn: [0, 1, 2], legend: ['mitoOut', 'er', 'golgi', 'lyso', 'centriole', 'ribosome'] },
  ],
};
