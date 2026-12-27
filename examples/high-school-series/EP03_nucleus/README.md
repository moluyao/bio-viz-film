# EP03 · 必修1 第3章第3节《细胞核的结构和功能》

[← 系列总览](../README.md)

<p><img src="media/cover_3x4.jpg" width="32%"> <img src="media/cover_4x3.jpg" width="56%"></p>

- **规格**：竖版 9:16，60fps，40 秒，6 步，原创配乐
- **视频**：720p 预览 [`nucleus_720p.mp4`](media/nucleus_720p.mp4)
- **事实表**：[`事实表.md`](事实表.md)（每个说法的出处、禁止画面清单）
- **制作时间**：2026-12-12
- **质量状态**：用户自查时认为偏短（只有 6 步），以后可能补到 8–10 步。

## 1. 提示词

在同一个对话里接着上一期发的，原话：

> 继续第 3 期

每期开头不再重复要求，因为 skill 和前几期定下的版式、标准已经在上下文里。

## 2. 场景和工具

- 沿用 EP02 的腺泡细胞场景（`scene-acinar.js`），核膜调成半透明（`envAlpha: 0.45`），展示双层核膜、核孔、核仁和染色质。
- 剧本：[`source/site2/story-nucleus-zh.js`](../source/site2/story-nucleus-zh.js)
- 配乐：[`source/tools/bgm_nucleus.py`](../source/tools/bgm_nucleus.py)（Python + numpy 代码作曲）
- 通用工具链（引擎、录制、审查、封面）见[系列总览](../README.md#通用做法)。

## 3. 原样重新渲染

在 `examples/high-school-series/source/` 下运行（先按总览装好环境）：

```
node tools/record.mjs site2 out/nucleus.mp4 --size 1080x1920 --dpr 2 --scale 1080x1920 --fps 60 --query story=nucleus-zh
```
