# EP09 · 必修1 第5章第4节《光合作用与能量转化》

[← 系列总览](../README.md)

<p><img src="media/cover_3x4.jpg" width="32%"> <img src="media/cover_4x3.jpg" width="56%"></p>

- **规格**：竖版 9:16，60fps，65 秒，10 步，原创配乐
- **视频**：720p 预览 [`photosynthesis_720p.mp4`](media/photosynthesis_720p.mp4)
- **事实表**：[`事实表.md`](事实表.md)（每个说法的出处、禁止画面清单）
- **审查记录**：[`审查记录.md`](审查记录.md)
- **制作时间**：2026-12-20
- **质量状态**：两轮审查，见 [`审查记录.md`](审查记录.md)。

## 1. 提示词

这一期是**另一个 AI Agent** 拿着项目交接包（交接说明 + 源码快照）独立做的，原始提示词不在 Claude 的对话记录里。它的做法就是本系列的标准流程（见[系列总览](../README.md)），说明交接包本身就够别人接着做。

## 2. 场景和工具

- `scene-photo.js`（新写，配新版式 `layouts/photo.js`）：色素分离、叶绿体、基粒、类囊体膜上的光系统 II / I、细胞色素 b₆f、ATP 合酶、Rubisco 等 9 种 PDB 结构（2BHW、5XNL、6RQF、1AG6、1A70、1FNB、6FKF、1RCX、4XK8）。另附快速录制入口 `tools/record-photo-fast.mjs`（平均每帧快约 11%）。
- 剧本：[`source/site2/story-photo-zh.js`](../source/site2/story-photo-zh.js)
- 配乐：[`source/tools/bgm_photo.py`](../source/tools/bgm_photo.py)（Python + numpy 代码作曲）
- 通用工具链（引擎、录制、审查、封面）见[系列总览](../README.md#通用做法)。

## 3. 原样重新渲染

在 `examples/high-school-series/source/` 下运行（先按总览装好环境）：

```
node tools/record.mjs site2 out/photosynthesis.mp4 --size 1080x1920 --dpr 2 --scale 1080x1920 --fps 60 --query story=photo-zh
```
