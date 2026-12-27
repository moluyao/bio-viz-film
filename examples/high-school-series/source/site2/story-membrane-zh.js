// Story: 细胞膜的结构和功能（人教版 生物学 必修1 第3章第1节）— vertical 9:16, Chinese, quick route. Fact sheet: review/事实表_细胞膜.md
const C = (a, t, s, b) => ({ a, t, s, b });
const D = (d) => [0.12 * d, 0.36 * d, 0.925 * d];      // front–above view: section face + top surface (classic textbook block)
const Dt = (d) => [0.06 * d, 0.78 * d, 0.62 * d];      // more top-down: outer surface
export const STORY = {
  id: 'membrane-zh', scene: 'membrane', layout: 'lesson', look: 'vivid', palette: 'textbook', fogRel: 0.22, portraitZoom: 1, nmPerUnit: 1, ao: { r: 0.012, i: 2.2 }, camUp: [0, 1, 0],
  series: '人教版 · 生物学 必修1', chapter: '第3章 第1节', title: '细胞膜的结构和功能', sub: '3D 真实比例 · 示意动画',
  footnote: '示意动画 · 膜蛋白为 PDB 实测结构（珠子模型）· 运动经放大与时间压缩 · 糖被、荧光点、激素结合位置为示意 · 颜色为伪彩',
  sources: '',
  cut: { from: 1.1, to: 1.1, t0: 0, t1: 1 }, beadCutOffset: 1.1,
  move: 2.0,
  T: { lipid: [6.5, 11.6], flow: [12.2, 19], mix: [20.6, 26.2], bind: [41.2, 43.6, 46.6], water: [47.4, 53] },
  points: ['磷脂双分子层是基本支架', '膜具有流动性', '蛋白质镶、嵌、贯穿', '糖被：识别与信息交流'],
  funcs: ['分隔细胞与外界', '控制物质进出', '进行细胞间的信息交流'],
  timer: { step: 4, label: '37 ℃', to: 40, unit: 'min', key: 'mix' },
  legend: { head: '磷脂（头部亲水）', tail: '脂肪酸尾（疏水）', chol: '胆固醇', receptor: '受体蛋白', gprot: 'G 蛋白（膜内表面）', aqp: '水通道蛋白', trans: '转运蛋白', mprot: '其他膜蛋白', glycan: '糖被（示意）',
    cell: '细胞膜', crowd: '细胞质中的蛋白质', hero: '一个磷脂分子', mark: '被标记的一列磷脂', green: '小鼠细胞膜蛋白（绿色荧光）', red: '人细胞膜蛋白（红色荧光）', hormone: '肾上腺素（激素）', O: '水分子' },
  steps: [
    { dur: 6, tA: 'face', offA: D(120), tB: 'face', offB: D(80), focus: 'face', chip: '支架', title: '细胞膜：细胞的边界', text: ['细胞膜将细胞与外界环境分隔开。剖开它：', '磷脂双分子层构成膜的基本支架。'],
      call: C('face', '磷脂双分子层', '剖面', ['膜的基本支架']), kp: [0], fn: [0], legend: ['head', 'tail', 'chol', 'mprot', 'glycan', 'crowd'] },
    { dur: 6, tA: 'lipid', offA: D(42), tB: 'lipid', offB: D(28), focus: 'lipid', chip: '磷脂', title: '磷脂：头部亲水，尾部疏水', text: ['磷脂头部亲水，朝向膜两侧的水环境；尾部疏水，藏在膜中间。', '动物细胞膜中还有胆固醇（绿色）。'],
      call: { ...C('lipid', '磷脂分子', '金色高亮', ['头部亲水 · 两条尾疏水']), pos: 'below' }, kp: [0], fn: [], legend: ['hero', 'head', 'tail', 'chol'] },
    { dur: 7, tA: 'surface', offA: Dt(95), tB: 'surface', offB: Dt(82), focus: 'surface', chip: '流动', title: '细胞膜具有流动性', text: ['构成膜的磷脂分子可以侧向自由移动，', '膜中的蛋白质大多也能运动（洋红色为被标记的一列磷脂）。'],
      call: C('surface', '流动的膜', '像液体一样', ['磷脂、蛋白质都在动']), kp: [1], fn: [], legend: ['mark', 'head', 'mprot'] },
    { dur: 8, tA: 'exp', offA: D(42000), tB: 'exp', offB: D(36000), focus: 'exp', chip: '实验', title: '实验证据：人鼠细胞融合', text: ['用绿色、红色荧光分别标记小鼠和人细胞膜上的蛋白质，两细胞融合后，', '在 37 ℃ 下经过 40 min，两种荧光均匀分布。'],
      call: C('exp', '人鼠融合细胞', '1970 年', ['荧光点为示意放大']), kp: [1], fn: [], legend: ['green', 'red'] },
    { dur: 7, tA: 'gprot', offA: D(78), tB: 'rec', offB: D(62), focus: 'rec', chip: '蛋白质', title: '蛋白质：镶、嵌、贯穿', text: ['蛋白质有的镶在磷脂双分子层表面（如 G 蛋白），有的部分或全部嵌入其中，', '有的贯穿整个磷脂双分子层（如受体蛋白）。'],
      call: C('gprot', 'G 蛋白', 'PDB 3SN6', ['镶在膜的内表面']), kp: [2], fn: [], legend: ['receptor', 'gprot', 'mprot'] },
    { dur: 6, tA: 'glycan', offA: Dt(72), tB: 'glycan', offB: Dt(54), focus: 'glycan', chip: '糖被', title: '膜的外表面：糖被', text: ['细胞膜外表面的糖类分子与蛋白质结合成糖蛋白，与脂质结合成糖脂，这些糖类分子叫作糖被，', '与细胞表面的识别、细胞间的信息传递等功能密切相关。'],
      call: C('glycan', '糖被', '只在膜外侧', ['识别 · 信息传递']), kp: [3], fn: [], legend: ['glycan', 'receptor', 'head'] },
    { dur: 7, tA: 'rec', offA: D(64), tB: 'rec', offB: D(46), focus: 'hormone', chip: '交流', title: '细胞间的信息交流', text: ['激素随血液到达靶细胞，与细胞膜表面的受体结合，', '把信息传递给细胞（以肾上腺素为例）。'],
      call: C('rec', '受体蛋白', 'β₂ 肾上腺素受体 · PDB 3SN6', ['贯穿整个膜']), kp: [], fn: [2], legend: ['hormone', 'receptor', 'gprot'] },
    { dur: 6, tA: 'aqp', offA: D(48), tB: 'aqp', offB: D(36), focus: 'aqp', chip: '进出', title: '控制物质进出细胞', text: ['细胞膜控制物质进出细胞：', '水分子可以借助水通道蛋白进出细胞（第4章详讲）。'],
      call: C('aqp', '水通道蛋白', 'AQP1 · PDB 1J4N', ['水分子排队通过']), kp: [], fn: [1], legend: ['aqp', 'O'] },
    { dur: 6, tA: 'block', offA: D(120), tB: 'block', offB: D(210), focus: 'block', chip: '回顾', title: '流动镶嵌模型', text: ['磷脂双分子层是基本支架，蛋白质镶嵌其中，', '外表面有糖被，整个膜具有流动性。'],
      call: C('rec', '流动镶嵌模型', '1972 年提出', ['有大量实验证据支持']), kp: [0, 1, 2, 3], fn: [0, 1, 2], legend: ['head', 'chol', 'receptor', 'aqp', 'glycan', 'crowd'] },
  ],
};
