// EP05 · 主动运输与胞吞、胞吐（人教版 生物学 必修1 第4章第2节）— vertical 9:16, Chinese, quick route, lesson layout. Scene: membrane (1 unit = 1 nm) + pump + endo/exo patches.
const C = (a, t, s, b) => ({ a, t, s, b });
const D = (d) => [0.12 * d, 0.36 * d, 0.925 * d];
const F = (d) => [0.06 * d, 0.22 * d, 0.97 * d];
export const STORY = {
  id: 'active-zh', scene: 'membrane', layout: 'lesson', look: 'vivid', palette: 'textbook', fogRel: 0.22, portraitZoom: 1, nmPerUnit: 1, ao: { r: 0.012, i: 2.2 }, camUp: [0, 1, 0],
  opts: { pump: true, endo: true },
  series: '人教版 · 生物学 必修1', chapter: '第4章 第2节', title: '主动运输与胞吞、胞吐', sub: '3D 真实比例 · 示意动画',
  footnote: '示意动画 · 膜蛋白为 PDB 实测结构 · 胞吞胞吐为剖面示意 · 时间压缩 · 伪彩',
  sources: '',
  cut: { from: 1.1, to: 1.1, t0: 0, t1: 1 }, beadCutOffset: 1.1, slab: () => -60000,
  move: 2.0,
  T: { lipid: [-99, -98], flow: [-99, -98], mix: [-99, -98], bind: [-99, -98, -97], water: [-99, -98], pump: [0.6, 14.6], pumpEnd: 21, endo: [21.4, 23.2, 26.8, 29.4], exo: [29.9, 31.6, 35.4, 37.9], recapPits: [38.2, 44.6] },
  pointsTitle: '本节要点', funcsTitle: '物质跨膜运输的方式', kpCols: 2,
  points: ['主动运输 · 逆浓度梯度', '需要载体蛋白 · 消耗能量', '胞吞 · 膜内陷形成囊泡', '胞吐 · 囊泡与细胞膜融合'],
  funcs: ['被动运输（上一期）', '主动运输', '胞吞、胞吐'],
  legend: { pump: '载体蛋白（钠钾泵）', naion: 'Na⁺', kion: 'K⁺', atpA: 'ATP / ADP', phos: '磷酸基团', head: '磷脂（头部亲水）', tail: '脂肪酸尾（疏水）', cargo: '大分子', rec: '膜上的蛋白质' },
  steps: [
    { dur: 7.5, tA: 'pumpLo', offA: D(70), tB: 'pumpLo', offB: D(62), focus: 'pump', sides: ['puOut', 'puIn'], chip: '主动运输', title: '逆着浓度梯度运进运出', text: ['物质逆浓度梯度进行跨膜运输，需要载体蛋白的协助，', '同时还需要消耗细胞内化学反应所释放的能量，这种方式叫作主动运输。'],
      call: C('pump', '钠钾泵', '示例 · Na⁺/K⁺-ATPase · PDB 3WGU', ['3 个 Na⁺ 运出细胞']), kp: [0], fn: [1], legend: ['pump', 'naion', 'kion', 'atpA', 'phos'] },
    { dur: 7.5, tA: 'pumpLo', offA: D(60), tB: 'pumpLo', offB: D(56), focus: 'pump', sides: ['puOut', 'puIn'], chip: '载体', title: '载体蛋白每次都改变构象', text: ['离子与载体蛋白结合后，在能量推动下载体蛋白空间结构发生变化，', '把离子转运到膜的另一侧并释放，随后恢复原状（钠钾泵：3 个 Na⁺ 出、2 个 K⁺ 进）。'],
      call: C('pumpHead', 'ATP 水解供能', '示意', ['磷酸基团使载体蛋白磷酸化']), kp: [1], fn: [1], legend: ['pump', 'naion', 'kion', 'atpA', 'phos'] },
    { dur: 6, tA: 'pumpLo', offA: D(64), tB: 'pumpLo', offB: D(90), focus: 'pump', sides: ['puOut', 'puIn'], chip: '意义', title: '主动运输有什么用？', text: ['主动运输普遍存在于动植物和微生物细胞中，保证细胞按照生命活动的需要，', '主动选择吸收所需要的营养物质，排出代谢废物和对细胞有害的物质。'],
      call: C('pump', '膜两侧浓度差', '外 Na⁺ 多 · 内 K⁺ 多', ['靠主动运输维持']), kp: [0, 1], fn: [1], legend: ['naion', 'kion', 'pump'] },
    { dur: 8.5, tA: 'endoTop', offA: F(720), tB: 'endo', offB: F(680), focus: 'endo', sides: ['enOut', 'enIn'], chip: '胞吞', title: '胞吞', text: ['细胞摄取大分子时，大分子先与膜上的蛋白质结合，引起这部分细胞膜内陷形成小囊，', '小囊从细胞膜上分离下来，形成囊泡，进入细胞内部（如变形虫摄取食物）。'],
      call: C('endoTop', '小囊 → 囊泡', '剖面示意', ['膜内陷 · 包住大分子']), kp: [2], fn: [2], legend: ['cargo', 'rec', 'head', 'tail'] },
    { dur: 8.5, tA: 'exo', offA: F(680), tB: 'exoTop', offB: F(720), focus: 'exo', sides: ['exOut', 'exIn'], chip: '胞吐', title: '胞吐', text: ['需要外排的大分子，先在细胞内形成囊泡，囊泡移动到细胞膜处，', '与细胞膜融合，将大分子排出细胞（如分泌蛋白的分泌）。'],
      call: C('exoTop', '囊泡与细胞膜融合', '剖面示意', ['大分子排出细胞']), kp: [3], fn: [2], legend: ['cargo', 'head', 'tail'] },
    { dur: 7, tA: 'both', offA: F(1700), tB: 'both', offB: F(1900), focus: 'both', sides: ['enOut', 'enIn'], chip: '回顾', title: '胞吞、胞吐也要消耗能量', text: ['胞吞、胞吐需要膜上蛋白质的参与，更离不开膜上磷脂双分子层的流动性，', '同样需要消耗细胞呼吸所释放的能量。'],
      call: C('endo', '膜的流动性', '胞吞 · 胞吐', ['需要膜蛋白参与 · 消耗能量']), kp: [0, 1, 2, 3], fn: [1, 2], legend: ['cargo', 'rec', 'head', 'tail'] },
  ],
};
