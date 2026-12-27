# EP08 · 必修1 第5章第3节《细胞呼吸的原理和应用》

[← 系列总览](../README.md)

<p><img src="media/cover_3x4.jpg" width="32%"> <img src="media/cover_4x3.jpg" width="56%"></p>

- **规格**：竖版 9:16，60fps，51 秒，8 步，原创配乐
- **视频**：720p 预览 [`respiration_720p.mp4`](media/respiration_720p.mp4)
- **事实表**：[`事实表.md`](事实表.md)（每个说法的出处、禁止画面清单）
- **制作时间**：2026-12-13
- **质量状态**：用户没有点名重做；自查发现也有空灰背景、ATP 画成图标的问题。

## 1. 提示词

在同一个对话里接着上一期发的，原话：

> 开始 EP08

每期开头不再重复要求，因为 skill 和前几期定下的版式、标准已经在上下文里。

## 2. 场景和工具

- `scene-mito.js`：线粒体嵴、呼吸链复合体（5LC5、1BE3、1OCC、细胞色素 c 1HRC）、ATP 合酶（6ZPO）转子旋转；有氧与无氧呼吸对比表。
- 剧本：[`source/site2/story-resp-zh.js`](../source/site2/story-resp-zh.js)
- 配乐：[`source/tools/bgm_resp.py`](../source/tools/bgm_resp.py)（Python + numpy 代码作曲）
- 通用工具链（引擎、录制、审查、封面）见[系列总览](../README.md#通用做法)。

## 3. 原样重新渲染

在 `examples/high-school-series/source/` 下运行（先按总览装好环境）：

```
node tools/record.mjs site2 out/respiration.mp4 --size 1080x1920 --dpr 2 --scale 1080x1920 --fps 60 --query story=resp-zh
```
