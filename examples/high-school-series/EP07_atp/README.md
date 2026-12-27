# EP07 · 必修1 第5章第2节《细胞的能量“货币”ATP》

[← 系列总览](../README.md)

<p><img src="media/cover_3x4.jpg" width="32%"> <img src="media/cover_4x3.jpg" width="56%"></p>

- **规格**：竖版 9:16，60fps，44 秒，6 步，原创配乐
- **视频**：720p 预览 [`atp_720p.mp4`](media/atp_720p.mp4)
- **事实表**：[`事实表.md`](事实表.md)（每个说法的出处、禁止画面清单）
- **制作时间**：2026-12-12
- **质量状态**：用户指出质量不够（分子近景背景空灰），**列为待重做**。做这期时用户补了一条要求：每期都必须遵守 Anthropic 的生物安全政策，只讲课本层面的内容。

## 1. 提示词

在同一个对话里接着上一期发的，原话：

> 继续做 EP07
>
> 继续做第7期，可以往下做。

每期开头不再重复要求，因为 skill 和前几期定下的版式、标准已经在上下文里。

## 2. 场景和工具

- `scene-membrane.js`（开 `atp`）：ATP 分子（来自 CCD 小分子结构）、水解脱下末端磷酸基团、钙泵（1T5S）磷酸化。
- 剧本：[`source/site2/story-atp-zh.js`](../source/site2/story-atp-zh.js)
- 配乐：[`source/tools/bgm_atp.py`](../source/tools/bgm_atp.py)（Python + numpy 代码作曲）
- 通用工具链（引擎、录制、审查、封面）见[系列总览](../README.md#通用做法)。

## 3. 原样重新渲染

在 `examples/high-school-series/source/` 下运行（先按总览装好环境）：

```
node tools/record.mjs site2 out/atp.mp4 --size 1080x1920 --dpr 2 --scale 1080x1920 --fps 60 --query story=atp-zh
```
