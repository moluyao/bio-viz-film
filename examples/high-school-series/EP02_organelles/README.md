# EP02 · 必修1 第3章第2节《细胞器之间的分工合作》

[← 系列总览](../README.md)

<p><img src="media/cover_3x4.jpg" width="32%"> <img src="media/cover_4x3.jpg" width="56%"></p>

- **规格**：竖版 9:16，60fps，52 秒，8 步，原创配乐
- **视频**：720p 预览 [`organelles_720p.mp4`](media/organelles_720p.mp4)
- **事实表**：[`事实表.md`](事实表.md)（每个说法的出处、禁止画面清单）
- **制作时间**：2026-12-11
- **质量状态**：用户认可的**质量标杆**之一。

## 1. 提示词

在同一个对话里接着上一期发的，原话：

> 可以继续做下一期了。

每期开头不再重复要求，因为 skill 和前几期定下的版式、标准已经在上下文里。

## 2. 场景和工具

- `scene-acinar.js`：胰腺腺泡细胞。线粒体、粗面内质网、高尔基体、溶酶体、中心体、核糖体都按电镜真实形态和比例程序建模，不做简化。
- 剧本：[`source/site2/story-organelles-zh.js`](../source/site2/story-organelles-zh.js)
- 配乐：[`source/tools/bgm_organelles.py`](../source/tools/bgm_organelles.py)（Python + numpy 代码作曲）
- 通用工具链（引擎、录制、审查、封面）见[系列总览](../README.md#通用做法)。

## 3. 原样重新渲染

在 `examples/high-school-series/source/` 下运行（先按总览装好环境）：

```
node tools/record.mjs site2 out/organelles.mp4 --size 1080x1920 --dpr 2 --scale 1080x1920 --fps 60 --query story=organelles-zh
```
