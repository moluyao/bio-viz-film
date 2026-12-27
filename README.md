**English** · [中文](README.zh-CN.md)

# bio-viz-film

**A Claude Code skill for making professor-grade 3D biology explainer videos from code — with a built-in accuracy protocol so the animation never invents science.**

![preview](examples/secretion/media/preview.gif)

Give it a textbook section, a paper figure, or a process ("secretory pathway", "exocytosis", "viral entry"). It builds a procedural cutaway cell in three.js, animates the *real* process as a pure function of time, and records it frame-by-frame into a deterministic 1080p/4K video:

Pick a layout per video (`?layout=`):

| layout | what you get |
|---|---|
| `clean` | pure 3D footage, no page or text at all — for your own voice-over / editing |
| `lecture` (default) | dark academic layout: step number + serif title, textbook-wording captions, pathway navigator, legend, sources |
| `reel` | Showreel: one bold hook per step, legend, "pseudo-colour" chip — vertical-feed friendly |
| `notes` | light "handout" layout: 3D on the left, every step listed on a paper sidebar — for courseware |
| `dashboard` | live tracking panel: how many labeled molecules sit in each compartment, counted from the model itself (and labeled as such) |
| your own | drop a `layouts/<name>.js` (meta / css / html / mount / update) and design it for the topic |

## New: high-school 3D biology series (9 episodes)

<p><img src="examples/high-school-series/EP01_membrane/media/cover_3x4.jpg" width="15%"> <img src="examples/high-school-series/EP02_organelles/media/cover_3x4.jpg" width="15%"> <img src="examples/high-school-series/EP04_passive-transport/media/cover_3x4.jpg" width="15%"> <img src="examples/high-school-series/EP08_respiration/media/cover_3x4.jpg" width="15%"> <img src="examples/high-school-series/EP09_photosynthesis/media/cover_3x4.jpg" width="15%"></p>

Chinese high-school textbook (PEP Biology 1), from the cell membrane to photosynthesis. Vertical 9:16, 40–65 s each. Every episode comes with the prompts actually used (mostly one line: "next episode"), tools and PDB structures, fact sheet, review notes, a 720p preview, and the full source to re-render it exactly: [`examples/high-school-series/`](examples/high-school-series/) (Chinese).

## v4: real protein structures, two render routes (new)

<p><img src="examples/thylakoid/media/cover_h.jpg" width="62%"> <img src="examples/thylakoid/media/cover_v.jpg" width="30%"></p>

New case: **the light reactions of photosynthesis on the thylakoid membrane** (high-school textbook level, English on-screen text).

| | |
|---|---|
| Pro route (Blender Cycles, path-traced) | [`thylakoid_pro_720p.mp4`](examples/thylakoid/media/thylakoid_pro_720p.mp4) |
| Quick route vs Pro route, side by side | [`thylakoid_quick_vs_pro_720p.mp4`](examples/thylakoid/media/thylakoid_quick_vs_pro_720p.mp4) |
| 1080p masters (with soundtrack) | [Release v4.0](https://github.com/moluyao/bio-viz-film/releases/tag/v4.0) |

- **Every protein is a real atomic structure.** `tools/pdb2beads.py` downloads PDB/mmCIF (RCSB), or the membrane-oriented version from the **OPM** database, and coarse-grains it into 0.6 / 1.4 nm beads, with chlorophyll, carotenoid and metal clusters coloured by class. It also exports key sites (Mn cluster, quinone sites, hemes, Fe–S clusters) so the process animation starts from the real positions. The film uses 9 structures: PSII–LHCII, b₆f, PSI, ATP synthase (rotor chains tagged so the c₁₄ ring really turns), LHCII, plastocyanin, ferredoxin, FNR and Rubisco.
- **Zero intersections, checked:** placement uses a bead-level collision grid, and `tools/check.mjs` re-checks every bead of every molecule (2,459 molecules → 0 overlapping pairs).
- **Two routes, one scene:**
  - **Quick route:** three.js + N8AO ambient occlusion, about 15 min for a 49 s film.
  - **Pro route:** the same scene is exported (`tools/export_blender.mjs`), rebuilt in Blender with geometry nodes and Cycles point clouds (`tools/blender_build.py`), path-traced with GPU denoising, and the web dashboard is composited back on top (`record.mjs --overlay-dir`). It runs at about 4 s/frame on a laptop iGPU after tuning: GPU-only, denoise on the GPU. See `references/two-routes.md`.
- **New layout `bench`:** a light "lab instrument" page with a framed live 3D window, reticle callouts pinned to 3D anchors, a scale bar measured from the camera, model counters, and cards tagged MODEL / TYPICAL / TEXTBOOK. Every number on the page has a stated origin.
- **Science review:** an independent review found inconsistent counters and pH timing; both were fixed. The counters now follow one O₂ worth of stoichiometry: 8 photons, 4 e⁻, 12 H⁺, 2 NADPH, ~2.6 ATP.
- Also new: a chemical-synapse case (`scene-synapse.js`, bench layout), original synthesized soundtracks timed to each film's events (`tools/bgm_*.py`), and an NPU (OpenVINO) feasibility test for AI frame interpolation (it runs, but the quality wasn't good enough, so it isn't used).

## v3: true proportions + Showreel mode

- **No simplified organelles.** Every structure follows EM data at true proportions (1 unit = 0.5 µm): pyramidal acinar cells forming an acinus, 16 parallel RER cisternae studded with 25 nm ribosomes, 6-cisterna Golgi stacks with dilated fenestrated rims, condensing vacuoles (Ø ~1.5 µm) maturing into ~0.9 µm zymogen granules, cristae-filled mitochondria, 100 nm microvilli. The camera zooms continuously over three orders of magnitude instead of rescaling anything. Dimension table: `references/morphology-acinar.md`.
- **Showreel mode** for the scroll-stopping version of the same science: `look=vivid|neon|academic|paper`, `palette=candy|sunset|neon|textbook`, `fx=channels` (pixel-scan wipe to the next pseudo-colour palette), `layout=reel` (one bold hook per step + legend + "pseudo-colour, not microscopy" chip), vertical 1080×1920. Ask in plain words: *"make a bright, punchy vertical reel of this"*.
- Five independent review rounds so far; the latest verdicts: lecture cut usable for teaching, showreel fixed after round 5 (legend colour clashes, overexposed fusion shot, a stray fragment).

## Why another bio-viz tool

Most AI-made "science" animations look great and are quietly wrong: fake dashboards, made-up numbers, ribosomes swimming into the ER, proteins floating naked through the cytoplasm. This skill treats accuracy as the first requirement:

1. **Fact sheet first** — every caption and number gets a source (textbook section / DOI). Unverified → not on screen.
2. **Forbidden-shots list** — the known misconceptions for the topic, written down before any animation.
3. **Two independent reviews** — a fresh sub-agent plays *cell-biology professor + science-film art director*, reviews stills, captions and the process code, and must answer "usable for teaching: yes / no".
4. **Fix everything rated "error" or "misleading", re-review, then render.**

No fake data panels, no ATP laser beams, no "magic" — if a mechanism is unsettled, the film shows *where* the label is over time, not a made-up mechanism.

## Case study: the secretory pathway (high-school textbook)

People's Education Press *Biology, Compulsory 1*, §3.2 "Synthesis and transport of secretory proteins" — a guinea-pig pancreatic acinar cell and Palade's ³H-leucine pulse-chase experiment. 87 s, 11 steps (+ a 37 s vertical showreel).

| | |
|---|---|
| ![](examples/secretion/media/still_6.jpg) | ![](examples/secretion/media/still_13.jpg) |
| A real acinus: ~9 pyramidal cells around a central lumen | Free ribosome starts the chain; signal peptide in cyan |
| ![](examples/secretion/media/still_27.jpg) | ![](examples/secretion/media/still_36.jpg) |
| Chain enters the RER lumen through the translocon | Vesicle on its way from the ER exit site to the cis-Golgi |
| ![](examples/secretion/media/still_46.jpg) | ![](examples/secretion/media/still_64.jpg) |
| Label moves cis → trans through a 6-cisterna Golgi stack | Zymogen granule heads for the apical membrane |

![](examples/secretion/media/still_80.jpg)
*Replay of the pulse-chase: label appears in the RER (3 min) → Golgi (17 min) → apical vesicles & outside (117 min), textbook data.*

- 🎬 Videos (720p, in repo): [lecture](examples/secretion/media/secretion_lecture_720p.mp4) · [showreel (vertical)](examples/secretion/media/secretion_showreel_720p.mp4)
- 🎞 Full 1080p60 masters: see **Releases**
- 🔍 Honest self-audit of organelle shapes + comparison with a viral cell video: [`examples/secretion/形态核查与对标对比.md`](examples/secretion/形态核查与对标对比.md) (Chinese)
- 📝 The three review rounds that shaped it: [`examples/secretion/`](examples/secretion/) (in Chinese) — round 1 caught fabricated dashboard data and wrong organelle anatomy in the first prototype; round 2 caught label non-conservation and missing membrane dynamics; round 3 verdict: *usable for teaching with minor fixes* (both fixed before rendering).

What the animation gets right (and what the reviews enforced):
- the labeled protein is **conserved** — a cohort of 12 molecules, each traceable in every frame
- after entering the ER, cargo is **always inside a lumen or a vesicle**
- budding and fusion are **membrane events** (buds grow out of the membrane; an Ω-shaped pore opens and the vesicle membrane merges into the plasma membrane)
- the ribosome stays on the **cytosolic side**; secretion is **apical only**; Golgi **in at cis, out at trans**
- mitochondria have a double membrane with cristae **inside**

## How it works

```
template/site2/
  scene-*.js   procedural structures (instanced beads, seeded RNG, baked AO) + update(t, T): the process as a pure function of t
  story-*.js   steps, camera moves, captions, legend, sources, process time windows
  engine.js    renderer (bloom, depth of field, ACES), camera timeline, lecture overlay
  index.html   lecture layout
template/tools/
  record.mjs   deterministic frame recorder (headless Chrome → ffmpeg), supersampling via --dpr 2 --scale
  sheet2.py    contact sheets for review · probe.mjs / hidetest.mjs  debug artifacts by ray-casting / hiding objects
references/    accuracy-protocol · techniques · new-scene guide · science checklist · pitfalls · research landscape
```

New topic = usually a new `story-*.js`; new organism/organelle = a new `scene-*.js` following the same interface.

## Install & run

```bash
# as a Claude Code skill
git clone https://github.com/moluyao/bio-viz-film ~/.claude/skills/bio-viz-film

# render the example (needs Chrome + ffmpeg)
cd ~/.claude/skills/bio-viz-film/template/tools && npm install
cd .. 
node tools/record.mjs site2 out/lecture.mp4 --size 1920x1080 --dpr 2 --scale 1920x1080
node tools/record.mjs site2 out/clean.mp4   --size 1920x1080 --dpr 2 --scale 1920x1080 --query layout=clean
# preview live: serve template/site2 with any static server and open index.html (space = pause)
```

Then just ask Claude: *"Turn textbook section X into a 3D explainer"*, *"animate viral entry for my thesis defense"*, *"make a clean 3D clip of exocytosis"*.

The skill's working docs (`SKILL.md`, `references/`) are written in Chinese; Claude reads them fine in any language and will answer in yours.

## Honest limits

- Procedural, **schematic** models — not molecular structures. Sizes keep only their relative order and the film says *"not to scale"*. For real PDB/cryo-EM structures use Molecular Nodes, Mol\* or ChimeraX (see `references/techniques.md`).
- Reviews are done by AI sub-agents against cited sources; they catch a lot, but for publication-grade material have a domain expert sign off.
- Rendering is offline (≈15–20 min for 83 s at 2× supersampled 1080p60 on a consumer GPU).

## License

MIT for this skill. three.js (vendored, `template/site2/vendor`) is MIT — see `THREE_LICENSE`. Textbook wording is quoted for educational use; sources are cited on screen.
