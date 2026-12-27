# EP05 · 必修1 第4章第2节《主动运输与胞吞、胞吐》

[← 系列总览](../README.md)

<p><img src="media/cover_3x4.jpg" width="32%"> <img src="media/cover_4x3.jpg" width="56%"></p>

- **规格**：竖版 9:16，60fps，45 秒，6 步，原创配乐
- **视频**：720p 预览 [`active-transport_720p.mp4`](media/active-transport_720p.mp4)
- **事实表**：[`事实表.md`](事实表.md)（每个说法的出处、禁止画面清单）
- **制作时间**：2026-12-12
- **质量状态**：用户指出质量不够（篇幅短，胞吞胞吐是平面示意），**列为待重做**。

## 1. 提示词

在同一个对话里接着上一期发的，原话：

> 继续做，下一期再做给我做两三期。你按照课本来记得啊，按照课本的章节结构、内容和主要内容去做。

每期开头不再重复要求，因为 skill 和前几期定下的版式、标准已经在上下文里。

## 2. 场景和工具

- `scene-membrane.js`（开 `pump`、`endo`）：钠钾泵（3WGU）逆浓度梯度运输、构象变化；胞吞和胞吐用剖面示意。
- 剧本：[`source/site2/story-active-zh.js`](../source/site2/story-active-zh.js)
- 配乐：[`source/tools/bgm_active.py`](../source/tools/bgm_active.py)（Python + numpy 代码作曲）
- 通用工具链（引擎、录制、审查、封面）见[系列总览](../README.md#通用做法)。

## 3. 原样重新渲染

在 `examples/high-school-series/source/` 下运行（先按总览装好环境）：

```
node tools/record.mjs site2 out/active-transport.mp4 --size 1080x1920 --dpr 2 --scale 1080x1920 --fps 60 --query story=active-zh
```
