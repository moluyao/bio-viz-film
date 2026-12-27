# EP04 · 必修1 第4章第1节《被动运输》

[← 系列总览](../README.md)

<p><img src="media/cover_3x4.jpg" width="32%"> <img src="media/cover_4x3.jpg" width="56%"></p>

- **规格**：竖版 9:16，60fps，65 秒，10 步（v2 重制版），原创配乐
- **视频**：720p 预览 [`passive-transport_720p.mp4`](media/passive-transport_720p.mp4)
- **事实表**：[`事实表.md`](事实表.md)（每个说法的出处、禁止画面清单）
- **审查记录**：[`审查记录.md`](审查记录.md)
- **制作时间**：2026-12-12 首版，之后按新标准重做
- **质量状态**：**按新标准重做的样板**：科学、画面各审两轮，第一轮必须改 11 条、建议改 17 条，全部改完，审查原文见 [`审查记录.md`](审查记录.md)。

## 1. 提示词

在同一个对话里接着上一期发的，原话：

> 继续做，下一期再做给我做两三期。你按照课本来记得啊，按照课本的章节结构、内容和主要内容去做。
>
> 之后你在做每期的时候，注意一下这个内容质量，就是不要为了偷懒而做一些降低质量的事情。
>
> 我指的不是08，我指的是前03到08之间，你看看你有没有偷懒。我们之前做第一期和第二期的时候，我觉得质量还行啊。你再看看，整体总结一下吧。
>
> 先重做 EP04–07

每期开头不再重复要求，因为 skill 和前几期定下的版式、标准已经在上下文里。

## 2. 场景和工具

- `scene-membrane.js`（开 `transport`、`cells`）+ `cells.js`：从厘米级的渗透装置，到玻璃纸、红细胞、洋葱表皮细胞质壁分离，再一路放大到纳米级的水通道蛋白（1J4N）、葡萄糖载体 GLUT1（4PYP，两半交替开口）、钾离子通道 KcsA（1BL8）。新增两幅速率曲线图。
- 剧本：[`source/site2/story-passive-zh.js`](../source/site2/story-passive-zh.js)
- 配乐：[`source/tools/bgm_passive2.py`](../source/tools/bgm_passive2.py)（Python + numpy 代码作曲）
- 通用工具链（引擎、录制、审查、封面）见[系列总览](../README.md#通用做法)。

## 3. 原样重新渲染

在 `examples/high-school-series/source/` 下运行（先按总览装好环境）：

```
node tools/record.mjs site2 out/passive-transport.mp4 --size 1080x1920 --dpr 2 --scale 1080x1920 --fps 60 --query story=passive-zh
```
