// "Lesson" layout: vertical 9:16 (1080×1920) textbook-series page — light, clean, premium. Side margins ≥ 70 px.
// Header (series / chapter / title), full-bleed 3D, reticle callout, scale bar, bottom card: step title + textbook sentence +
// key-point checklist (lights up / ticks as the film covers it) + membrane-function chips. Optional experiment timer (from story.timer).
export const meta = { name: 'lesson', camShift: (i, n, portrait) => (portrait ? [0, 0.068] : [0.12, 0]), portraitShift: true };
export const css = `
  .Ls { position:absolute; font-family:"Microsoft YaHei UI","PingFang SC","Noto Sans SC",sans-serif; color:#14213d; }
  .Ls-tf { left:0; right:0; top:0; height:calc(430*var(--u)); background:linear-gradient(180deg, rgba(250,248,244,.97) 0%, rgba(250,248,244,.94) 66%, rgba(250,248,244,0)); }
  .Ls-bf { left:0; right:0; bottom:0; height:calc(700*var(--u)); background:linear-gradient(0deg, rgba(250,248,244,.96) 60%, rgba(250,248,244,0)); }
  .Ls-hd { left:calc(70*var(--u)); top:calc(76*var(--u)); display:flex; gap:calc(12*var(--u)); align-items:center; }
  .Ls-pill { font-size:calc(24*var(--u)); font-weight:700; padding:calc(8*var(--u)) calc(20*var(--u)); border-radius:99px; background:#0f9d94; color:#fff; letter-spacing:calc(1*var(--u)); }
  .Ls-pill.o { background:transparent; color:#0f9d94; border:calc(2.5*var(--u)) solid #0f9d94; }
  .Ls-title { left:calc(70*var(--u)); top:calc(150*var(--u)); font-size:calc(70*var(--u)); font-weight:900; letter-spacing:calc(2*var(--u)); }
  .Ls-sub { left:calc(72*var(--u)); top:calc(248*var(--u)); font-size:calc(26*var(--u)); color:#6b7280; letter-spacing:calc(2*var(--u)); }
  .Ls-no { right:calc(70*var(--u)); top:calc(64*var(--u)); text-align:right; font-family:Bahnschrift,"Segoe UI",sans-serif; }
  .Ls-no b { font-size:calc(72*var(--u)); font-weight:700; color:#0f9d94; line-height:1; } .Ls-no small { font-size:calc(28*var(--u)); color:#9ca3af; margin-left:calc(4*var(--u)); }
  .Ls-prog { left:calc(70*var(--u)); right:calc(70*var(--u)); top:calc(306*var(--u)); height:calc(6*var(--u)); display:flex; gap:calc(6*var(--u)); }
  .Ls-prog i { flex:1; border-radius:99px; background:rgba(20,33,61,.12); position:relative; overflow:hidden; } .Ls-prog i u { position:absolute; left:0; top:0; bottom:0; background:#0f9d94; border-radius:99px; }
  .Ls-timer { left:50%; top:calc(360*var(--u)); transform:translateX(-50%); background:rgba(255,255,255,.95); border-radius:calc(24*var(--u)); padding:calc(14*var(--u)) calc(30*var(--u)); box-shadow:0 calc(10*var(--u)) calc(30*var(--u)) rgba(20,33,61,.15); display:flex; gap:calc(22*var(--u)); align-items:baseline; font-family:Bahnschrift,"Segoe UI",sans-serif; }
  .Ls-timer b { font-size:calc(52*var(--u)); color:#14213d; } .Ls-timer span { font-size:calc(30*var(--u)); color:#ff5a36; font-weight:700; } .Ls-timer small { font-size:calc(22*var(--u)); color:#6b7280; font-family:"Microsoft YaHei UI",sans-serif; }
  .Ls-ret { width:calc(56*var(--u)); height:calc(56*var(--u)); margin:calc(-28*var(--u)) 0 0 calc(-28*var(--u)); border:calc(3*var(--u)) solid #0f9d94; border-radius:50%; background:rgba(15,157,148,.08); }
  .Ls-ret::after { content:''; position:absolute; left:50%; top:50%; width:calc(10*var(--u)); height:calc(10*var(--u)); margin:calc(-5*var(--u)) 0 0 calc(-5*var(--u)); border-radius:50%; background:#0f9d94; }
  .Ls-line { height:calc(3*var(--u)); background:#0f9d94; transform-origin:0 50%; }
  .Ls-call { background:#fff; border-radius:calc(22*var(--u)); padding:calc(14*var(--u)) calc(22*var(--u)); box-shadow:0 calc(10*var(--u)) calc(30*var(--u)) rgba(20,33,61,.18); border-left:calc(8*var(--u)) solid #0f9d94; min-width:calc(260*var(--u)); }
  .Ls-call small { display:block; font-size:calc(23*var(--u)); color:#6b7280; } .Ls-call b { display:block; font-size:calc(34*var(--u)); font-weight:900; margin:calc(2*var(--u)) 0; } .Ls-call span { font-size:calc(23*var(--u)); color:#374151; }
  .Ls-leg { right:calc(70*var(--u)); bottom:calc(724*var(--u)); background:rgba(255,255,255,.92); border-radius:calc(20*var(--u)); padding:calc(12*var(--u)) calc(18*var(--u)); font-size:calc(22*var(--u)); line-height:1.7; box-shadow:0 calc(6*var(--u)) calc(20*var(--u)) rgba(20,33,61,.12); }
  .Ls-leg i { display:inline-block; width:calc(16*var(--u)); height:calc(16*var(--u)); border-radius:50%; margin-right:calc(10*var(--u)); vertical-align:middle; box-shadow:inset 0 0 0 1px rgba(0,0,0,.15); }
  .Ls-sc { left:calc(70*var(--u)); bottom:calc(734*var(--u)); font-family:Bahnschrift,sans-serif; font-size:calc(24*var(--u)); color:#14213d; }
  .Ls-sc i { display:block; height:calc(6*var(--u)); background:#14213d; margin-top:calc(6*var(--u)); border-radius:3px; }
  .Ls-card { left:calc(46*var(--u)); right:calc(46*var(--u)); bottom:calc(62*var(--u)); height:calc(640*var(--u)); background:rgba(255,255,255,.96); border-radius:calc(40*var(--u)); box-shadow:0 calc(18*var(--u)) calc(50*var(--u)) rgba(20,33,61,.18); padding:calc(36*var(--u)) calc(40*var(--u)); }
  .Ls-st { display:flex; align-items:center; gap:calc(16*var(--u)); }
  .Ls-st em { font-style:normal; font-size:calc(24*var(--u)); font-weight:700; color:#fff; background:#ff5a36; border-radius:99px; padding:calc(6*var(--u)) calc(18*var(--u)); }
  .Ls-st b { font-size:calc(46*var(--u)); font-weight:900; }
  .Ls-q { margin-top:calc(18*var(--u)); border-left:calc(6*var(--u)) solid #0f9d94; padding-left:calc(20*var(--u)); font-size:calc(31*var(--u)); line-height:1.55; color:#1f2937; min-height:calc(126*var(--u)); }
  .Ls-card .Ls-h:first-of-type { margin-top:calc(14*var(--u)); }
  .Ls-h { margin-top:calc(22*var(--u)); font-size:calc(22*var(--u)); color:#9ca3af; letter-spacing:calc(3*var(--u)); }
  .Ls-kp { display:grid; grid-template-columns:1fr 1fr; gap:calc(10*var(--u)); margin-top:calc(10*var(--u)); }
  .Ls-kp span, .Ls-fn span { font-size:calc(24*var(--u)); padding:calc(10*var(--u)) calc(16*var(--u)); border-radius:calc(16*var(--u)); border:calc(2*var(--u)) solid #e5e7eb; color:#9ca3af; white-space:nowrap; }
  .Ls-kp span.done, .Ls-fn span.done { border-color:#0f9d94; color:#0f9d94; } .Ls-kp span.done::before, .Ls-fn span.done::before { content:'✓ '; font-weight:900; }
  .Ls-kp span.on, .Ls-fn span.on { background:#0f9d94; border-color:#0f9d94; color:#fff; font-weight:700; } .Ls-kp span.on::before, .Ls-fn span.on::before { content:'● '; }
  .Ls-fn { display:flex; gap:calc(10*var(--u)); margin-top:calc(10*var(--u)); }
  .Ls-chart { left:calc(70*var(--u)); top:calc(330*var(--u)); width:calc(940*var(--u)); height:calc(455*var(--u)); background:#fff; border-radius:calc(26*var(--u)); box-shadow:0 calc(10*var(--u)) calc(30*var(--u)) rgba(20,33,61,.12); }
  .Ls-chart svg { width:100%; height:100%; font-family:"Microsoft YaHei UI","Noto Sans SC",sans-serif; }
  .Ls-side { padding:calc(6*var(--u)) calc(18*var(--u)); border-radius:99px; background:rgba(15,111,105,.88); color:#fff; font-size:calc(26*var(--u)); font-weight:800; transform:translate(-50%,-50%); white-space:nowrap; }
  .Ls-foot { position:absolute; left:calc(14*var(--u)); right:calc(14*var(--u)); bottom:calc(-46*var(--u)); font-size:calc(21*var(--u)); color:#6b7383; line-height:1.4; text-align:center; }
`;
export const html = `
  <div class="Ls Ls-tf"></div><div class="Ls Ls-bf"></div>
  <div class="Ls Ls-hd"><span class="Ls-pill"></span><span class="Ls-pill o"></span></div>
  <div class="Ls Ls-no"><b></b><small></small></div>
  <div class="Ls Ls-title"></div><div class="Ls Ls-sub"></div><div class="Ls Ls-prog"></div>
  <div class="Ls Ls-timer"><small></small><b></b><span></span></div><div class="Ls Ls-chart"></div><div class="Ls Ls-side">细胞外</div><div class="Ls Ls-side">细胞内</div><div class="Ls Ls-side"></div>
  <div class="Ls Ls-ret"></div><div class="Ls Ls-line"></div><div class="Ls Ls-call"><small></small><b></b><span></span></div>
  <div class="Ls Ls-leg"></div><div class="Ls Ls-sc"><span></span><i></i></div>
  <div class="Ls Ls-card"><div class="Ls-st"><em></em><b></b></div><div class="Ls-q"></div>
    <div class="Ls-h Ls-h1"></div><div class="Ls-kp"></div><div class="Ls-h Ls-h2"></div><div class="Ls-fn"></div><div class="Ls-foot"></div></div>
`;
const q = (s) => document.querySelector(s);
function chartSVG(c) {
  const T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" font-size="${o.s || 25}" fill="${o.c || '#374151'}" font-weight="${o.w || 500}" text-anchor="${o.a || 'start'}" class="${o.cl || ''}">${t}</text>`;
  const axes = (x0, y0, x1, y1, xl, yl) => `<path d="M${x0},${y1} L${x0},${y0} L${x1},${y0}" stroke="#9aa3b2" stroke-width="3" fill="none"/><path d="M${x0 - 7},${y1 + 12} L${x0},${y1} L${x0 + 7},${y1 + 12} M${x1 - 12},${y0 - 7} L${x1},${y0} L${x1 - 12},${y0 + 7}" stroke="#9aa3b2" stroke-width="3" fill="none"/>` + T(x1, y0 + 34, xl, { a: 'end', s: 23, c: '#6b7280' }) + T(x0 + 12, y1 + 8, yl, { s: 23, c: '#6b7280' });
  const dr = (d, col, w = 6, dash = '') => `<path class="dr" pathLength="1" d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" style="stroke-dasharray:1;stroke-dashoffset:1"/>` + (dash ? '' : '');
  if (c.kind === 'energy') {
    const Cc = 'M100,190 L240,190 C330,190 390,105 470,105 C555,105 610,320 720,320 L900,320', A = 'M100,190 L240,190 C330,190 385,70 470,70 C560,70 610,320 720,320 L900,320', B = 'M100,190 L240,190 C330,190 395,140 470,140 C550,140 610,320 720,320 L900,320';
    return `<svg viewBox="0 0 940 455">${axes(80, 380, 915, 30, '反应过程', '能量')}${dr(A, '#9aa3b2', 5)}${dr(Cc, '#e8a33c', 4)}${dr(B, '#0f9d94', 7)}<path class="ride" d="${B}" fill="none" stroke="none"/>
      <path d="M240,190 L600,190" stroke="#c4c9d2" stroke-width="2" stroke-dasharray="8 7"/>
      <g class="lb" style="opacity:0"><path d="M455,184 L455,80 M447,94 L455,78 L463,94" stroke="#7b8494" stroke-width="3" fill="none"/><path d="M290,90 L446,90" stroke="#9aa3b2" stroke-width="2"/>${T(120, 92, '没有催化剂时', { s: 24, c: '#6b7280' })}${T(120, 122, '所需活化能', { s: 24, c: '#6b7280' })}</g>
      <g class="lb" style="opacity:0"><path d="M500,184 L500,150 M492,164 L500,148 L508,164" stroke="#0f9d94" stroke-width="4" fill="none"/><path d="M590,118 L512,166" stroke="#0f9d94" stroke-width="2"/>${T(596, 112, '酶作用时所需活化能', { s: 25, c: '#0f9d94', w: 700 })}</g>
      <g class="lb" style="opacity:0"><path d="M640,170 L560,140" stroke="#e8a33c" stroke-width="2"/>${T(646, 178, '无机催化剂', { s: 22, c: '#c47a12', w: 700 })}</g>
      <g class="lb" style="opacity:0">${T(104, 176, '初态（反应物）', { s: 22, c: '#6b7280' })}${T(898, 306, '终态（产物）', { a: 'end', s: 22, c: '#6b7280' })}</g>
      <circle class="dot" r="11" fill="#ff5a36" stroke="#fff" stroke-width="4" style="opacity:0"/></svg>`; }
  if (c.kind === 'rate') {   // transport rate vs concentration difference: free diffusion linear, facilitated diffusion saturates (limited transport proteins)
    const Fr = 'M80,380 L400,110', Fa = 'M540,380 C590,260 650,200 740,180 C800,170 850,168 900,167';
    return `<svg viewBox="0 0 940 455">${axes(80, 380, 445, 40, '浓度差', '运输速率')}${axes(540, 380, 905, 40, '浓度差', '运输速率')}${dr(Fr, '#ef4444', 7)}${dr(Fa, '#8b5cf6', 7)}
      <g class="lb" style="opacity:0">${T(250, 290, '自由扩散', { s: 26, c: '#ef4444', w: 800 })}${T(250, 320, '与浓度差成正比', { s: 21, c: '#6b7280' })}</g>
      <g class="lb" style="opacity:0">${T(900, 140, '协助扩散', { a: 'end', s: 26, c: '#7c3aed', w: 800 })}${T(900, 262, '到一定程度后不再增加', { a: 'end', s: 21, c: '#6b7280' })}${T(900, 290, '（受转运蛋白数量限制）', { a: 'end', s: 21, c: '#6b7280' })}</g>
      <g class="lb" style="opacity:0">${T(470, 440, '两图为不同物质，只比较曲线形状', { a: 'middle', s: 20, c: '#9aa3b2' })}</g></svg>`; }
  if (c.kind === 'cond') {
    const Tc = 'M70,370 C150,360 260,250 330,120 C350,85 365,85 380,130 C395,180 405,330 420,372', Pc = 'M530,372 C590,370 640,110 700,100 C760,110 810,370 880,372';
    return `<svg viewBox="0 0 940 455">${axes(60, 380, 445, 40, '温度', '酶活性')}${axes(520, 380, 905, 40, 'pH', '酶活性')}${dr(Tc, '#ff5a36', 7)}${dr(Pc, '#0f9d94', 7)}
      <g class="lb" style="opacity:0"><path d="M350,92 L350,380" stroke="#ffb199" stroke-width="2" stroke-dasharray="7 6"/>${T(338, 405, '最适温度', { a: 'middle', s: 22, c: '#ff5a36', w: 700 })}${T(100, 160, '低温：活性低', { s: 21, c: '#6b7280' })}${T(100, 188, '结构未被破坏', { s: 21, c: '#6b7280' })}</g>
      <g class="lb" style="opacity:0"><path d="M700,100 L700,380" stroke="#8fd3cc" stroke-width="2" stroke-dasharray="7 6"/>${T(700, 405, '最适 pH', { a: 'middle', s: 22, c: '#0f9d94', w: 700 })}</g>
      <g class="lb" style="opacity:0">${T(404, 196, '高温', { s: 21, c: '#b42318', w: 700 })}${T(404, 222, '变性失活', { s: 21, c: '#b42318' })}${T(712, 440, '过酸、过碱：变性失活', { a: 'middle', s: 21, c: '#b42318', w: 700 })}</g></svg>`; }
  if (c.kind === 'atp') {   // A—P~P~P with braces
    const box = (x, w, col, t, st) => `<rect x="${x}" y="70" width="${w}" height="104" rx="22" fill="${col}" ${st ? 'stroke="#b91c1c" stroke-width="6"' : ''}/>` + T(x + w / 2, 140, t, { a: 'middle', s: 60, c: '#fff', w: 900 });
    const sq = (x) => `<path class="dr" pathLength="1" d="M${x},122 q14,-22 28,0 t28,0" stroke="#e0a800" stroke-width="7" fill="none" style="stroke-dasharray:1;stroke-dashoffset:1"/>`;
    return `<svg viewBox="0 0 940 455">${box(70, 130, '#3b82f6', 'A')}<path d="M200,122 L268,122" stroke="#9aa3b2" stroke-width="7"/>${box(268, 120, '#ff8a1f', 'P')}${sq(390)}${box(448, 120, '#ff8a1f', 'P')}${sq(570)}${box(628, 120, '#ff8a1f', 'P', 1)}
      <g class="lb" style="opacity:0"><path d="M70,200 q0,24 30,24 L105,224 q30,0 30,22 q0,-22 30,-22 L170,224 q30,0 30,-24" stroke="#3b82f6" stroke-width="3" fill="none"/>${T(135, 284, '腺苷', { a: 'middle', s: 30, c: '#1d4ed8', w: 800 })}${T(135, 318, '腺嘌呤 + 核糖', { a: 'middle', s: 22, c: '#6b7280' })}</g>
      <g class="lb" style="opacity:0"><path d="M268,200 q0,24 30,24 L478,224 q30,0 30,22 q0,-22 30,-22 L718,224 q30,0 30,-24" stroke="#ff8a1f" stroke-width="3" fill="none"/>${T(508, 284, '3 个磷酸基团（P）', { a: 'middle', s: 30, c: '#c2410c', w: 800 })}</g>
      <g class="lb" style="opacity:0"><path d="M418,104 L418,40 M598,104 L598,40" stroke="#e0a800" stroke-width="2" stroke-dasharray="5 5"/>${T(508, 34, '～ 特殊的化学键', { a: 'middle', s: 26, c: '#a16207', w: 800 })}${T(598, 390, '远离 A 的特殊化学键容易断裂', { a: 'middle', s: 24, c: '#374151', w: 700 })}${T(688, 420, '末端磷酸基团具有较高的转移势能', { a: 'middle', s: 22, c: '#6b7280' })}</g>
      ${T(800, 140, 'ATP', { s: 44, c: '#14213d', w: 900 })}${T(800, 176, '腺苷三磷酸', { s: 22, c: '#6b7280' })}</svg>`; }
  if (c.kind === 'cycle') {
    return `<svg viewBox="0 0 940 455">${T(170, 238, 'ATP', { a: 'middle', s: 64, c: '#14213d', w: 900 })}${T(760, 238, 'ADP + Pi', { a: 'middle', s: 54, c: '#14213d', w: 900 })}
      ${dr('M270,170 C390,80 540,80 660,170', '#ff5a36', 7)}<path d="M640,150 L662,172 L632,176" stroke="#ff5a36" stroke-width="7" fill="none" class="lb" style="opacity:0"/>
      ${dr('M660,290 C540,380 390,380 270,290', '#0f9d94', 7)}<path d="M292,312 L268,290 L298,284" stroke="#0f9d94" stroke-width="7" fill="none" class="lb" style="opacity:0"/>
      <g class="lb" style="opacity:0">${T(465, 48, '水解（酶）：释放能量', { a: 'middle', s: 28, c: '#ff5a36', w: 800 })}${T(465, 78, '用于各项生命活动', { a: 'middle', s: 22, c: '#6b7280' })}</g>
      <g class="lb" style="opacity:0">${T(465, 388, '合成（酶）：储存能量', { a: 'middle', s: 28, c: '#0f9d94', w: 800 })}${T(465, 420, '能量来自呼吸作用，绿色植物还有光合作用', { a: 'middle', s: 22, c: '#6b7280' })}</g></svg>`; }
  if (c.kind === 'couple') {
    const card = (x, y, col, t1, t2) => `<rect x="${x}" y="${y}" width="300" height="118" rx="22" fill="${col}" opacity="0.12"/><rect x="${x}" y="${y}" width="300" height="118" rx="22" fill="none" stroke="${col}" stroke-width="3"/>` + T(x + 150, y + 52, t1, { a: 'middle', s: 30, c: col, w: 800 }) + T(x + 150, y + 90, t2, { a: 'middle', s: 21, c: '#4b5563' });
    return `<svg viewBox="0 0 940 455">${card(50, 60, '#0f9d94', '放能反应', '如葡萄糖的氧化分解')}${card(590, 60, '#ff5a36', '吸能反应', '如蛋白质合成、主动运输')}
      ${T(470, 132, 'ATP', { a: 'middle', s: 54, c: '#14213d', w: 900 })}${T(470, 352, 'ADP + Pi', { a: 'middle', s: 44, c: '#14213d', w: 900 })}
      ${dr('M410,308 C345,255 345,195 405,158', '#0f9d94', 6)}${dr('M535,158 C595,195 595,255 530,308', '#ff5a36', 6)}<path class="lb" style="opacity:0" d="M386,160 L407,157 L398,177" stroke="#0f9d94" stroke-width="6" fill="none"/><path class="lb" style="opacity:0" d="M550,304 L528,310 L536,290" stroke="#ff5a36" stroke-width="6" fill="none"/>${dr('M330,178 C345,215 352,225 362,228', '#0f9d94', 3)}${dr('M578,228 C590,222 600,205 610,178', '#ff5a36', 3)}
      <g class="lb" style="opacity:0">${T(200, 250, '放出的能量用于合成 ATP', { a: 'middle', s: 22, c: '#0f9d94', w: 700 })}</g><g class="lb" style="opacity:0">${T(740, 250, 'ATP 水解为其提供能量', { a: 'middle', s: 22, c: '#ff5a36', w: 700 })}</g>
      <g class="lb" style="opacity:0">${T(470, 410, 'ATP 是细胞内流通的能量"货币"', { a: 'middle', s: 30, c: '#14213d', w: 800 })}</g></svg>`; }
  if (c.kind === 'resp') {
    const W0 = 70, W1 = 870, wA = (W1 - W0) * 0.3405;
    return `<svg viewBox="0 0 940 455">${T(36, 100, 'C<tspan font-size="21" dy="8">6</tspan><tspan dy="-8">H</tspan><tspan font-size="21" dy="8">12</tspan><tspan dy="-8">O</tspan><tspan font-size="21" dy="8">6</tspan><tspan dy="-8"> + 6H</tspan><tspan font-size="21" dy="8">2</tspan><tspan dy="-8">O + 6O</tspan><tspan font-size="21" dy="8">2</tspan>', { s: 32, c: '#14213d', w: 800 })}
      ${dr('M440,92 L520,92', '#14213d', 4)}<path class="lb" style="opacity:0" d="M506,82 L522,92 L506,102" stroke="#14213d" stroke-width="4" fill="none"/>${T(480, 76, '酶', { a: 'middle', s: 24, c: '#0f9d94', w: 800 })}
      ${T(536, 100, '6CO<tspan font-size="21" dy="8">2</tspan><tspan dy="-8"> + 12H</tspan><tspan font-size="21" dy="8">2</tspan><tspan dy="-8">O + 能量</tspan>', { s: 32, c: '#14213d', w: 800 })}
      ${T(W0, 176, '1 mol 葡萄糖彻底氧化分解释放 2870 kJ', { s: 26, c: '#374151', w: 700 })}
      <rect x="${W0}" y="200" width="${W1 - W0}" height="70" rx="16" fill="#e5e7eb"/>
      <g class="lb" style="opacity:0"><rect x="${W0}" y="200" width="${wA}" height="70" rx="16" fill="#ff7a00"/>${T(W0 + wA / 2, 246, '约 34%', { a: 'middle', s: 30, c: '#fff', w: 900 })}${T(W0, 312, '约 977.28 kJ 储存在 ATP 中', { s: 25, c: '#c2410c', w: 800 })}</g>
      <g class="lb" style="opacity:0">${T(W0 + wA + (W1 - W0 - wA) / 2, 246, '约 66%', { a: 'middle', s: 30, c: '#6b7280', w: 900 })}${T(W1, 350, '其余能量以热能形式散失', { a: 'end', s: 25, c: '#6b7280', w: 700 })}</g>
      <g class="lb" style="opacity:0">${T(470, 420, '有机物中的化学能 → ATP 中的化学能 + 热能', { a: 'middle', s: 25, c: '#14213d', w: 800 })}</g></svg>`; }
  if (c.kind === 'cmp') {
    const rows = [['场所', '细胞质基质、线粒体', '细胞质基质'], ['氧气', '需要 O₂', '不需要 O₂'], ['产物', 'CO₂ + H₂O', '酒精 + CO₂ 或 乳酸'], ['能量', '释放大量能量', '只在第一阶段释放少量能量']];
    return `<svg viewBox="0 0 940 455"><rect x="190" y="26" width="360" height="62" rx="16" fill="#0f9d94"/><rect x="566" y="26" width="350" height="62" rx="16" fill="#a855f7"/>
      ${T(370, 68, '有氧呼吸', { a: 'middle', s: 30, c: '#fff', w: 800 })}${T(741, 68, '无氧呼吸', { a: 'middle', s: 30, c: '#fff', w: 800 })}
      ${rows.map((r, i) => `<g class="lb" style="opacity:0"><rect x="24" y="${104 + i * 86}" width="892" height="74" rx="14" fill="${i % 2 ? '#ffffff' : '#f3f5f8'}"/>${T(100, 152 + i * 86, r[0], { a: 'middle', s: 26, c: '#6b7280', w: 800 })}${T(370, 152 + i * 86, r[1], { a: 'middle', s: i === 3 ? 23 : 26, c: '#0b6b64', w: 700 })}${T(741, 152 + i * 86, r[2], { a: 'middle', s: i === 3 ? 22 : 26, c: '#7e22ce', w: 700 })}</g>`).join('')}</svg>`; }
  return ''; }
export function mount(ctx) {
  const { STORY: S, steps } = ctx;
  q('.Ls-pill').textContent = S.series; q('.Ls-pill.o').textContent = S.chapter; q('.Ls-title').textContent = S.title; q('.Ls-sub').textContent = S.sub;
  q('.Ls-prog').innerHTML = steps.map(() => '<i><u></u></i>').join(''); q('.Ls-no small').textContent = '/ ' + steps.length;
  q('.Ls-h1').textContent = S.pointsTitle || '流动镶嵌模型 · 要点'; q('.Ls-h2').textContent = S.funcsTitle || '细胞膜的功能';
  if (S.kpCols) q('.Ls-kp').style.gridTemplateColumns = `repeat(${S.kpCols},1fr)`;
  q('.Ls-kp').innerHTML = S.points.map((p) => `<span>${p}</span>`).join(''); q('.Ls-fn').innerHTML = S.funcs.map((p) => `<span>${p}</span>`).join('');
  q('.Ls-foot').innerHTML = S.sources ? `${S.footnote}<br>${S.sources}` : S.footnote;
}
export function update(t, i, ctx) {
  const { STORY: S, steps, PAL, world, ease, win, cam, anchorAt, W, H } = ctx, s = steps[i], lt = t - s.t0, a = i === 0 ? 1 : ease(win(lt, 0.25, 0.9)), u = W / 1080;   // first frame: everything already on screen (hook)
  q('.Ls-no b').textContent = String(i + 1).padStart(2, '0');
  [...q('.Ls-prog').children].forEach((el, k) => { el.firstChild.style.width = (k < i ? 100 : k > i ? 0 : Math.min(100, lt / s.dur * 100)) + '%'; });
  q('.Ls-st em').textContent = s.chip; q('.Ls-st b').textContent = s.title; q('.Ls-q').textContent = s.text.join(''); q('.Ls-q').style.opacity = a; q('.Ls-st').style.opacity = a;
  const seenK = new Set(), seenF = new Set(); steps.slice(0, i).forEach((p) => { (p.kp || []).forEach((k) => seenK.add(k)); (p.fn || []).forEach((k) => seenF.add(k)); });
  [...q('.Ls-kp').children].forEach((el, k) => { el.className = (s.kp || []).includes(k) ? 'on' : seenK.has(k) ? 'done' : ''; });
  [...q('.Ls-fn').children].forEach((el, k) => { el.className = (s.fn || []).includes(k) ? 'on' : (!S.fnExclusive && seenF.has(k)) ? 'done' : ''; });
  q('.Ls-leg').innerHTML = (s.legend || []).map((k) => `<div><i style="background:${PAL[k]}"></i>${S.legend[k]}</div>`).join(''); q('.Ls-leg').style.opacity = (s.legend || []).length ? a : 0;
  const tm = S.timer, k = world.census ? world.census(t, S.T) : {}; const tv = q('.Ls-timer'); tv.style.opacity = tm && (tm.steps ? tm.steps.includes(i) : i === tm.step) ? a : 0;
  if (tm && tm.fn) { const r = tm.fn(t); tv.querySelector('small').textContent = r[0]; tv.querySelector('b').textContent = r[1]; tv.querySelector('span').textContent = r[2] || ''; }
  else if (tm) { tv.querySelector('small').textContent = tm.label; tv.querySelector('b').textContent = Math.round((k[tm.key] || 0) * tm.to); tv.querySelector('span').textContent = tm.unit; }
  // optional chart card (story.charts[stepIndex]): 'energy' (activation energy) or 'cond' (temperature + pH curves); curves draw on, a dot rides the enzyme curve
  const ch = S.charts && S.charts[i], cv = q('.Ls-chart'); cv.style.opacity = ch ? a * (1 - ease(win(t, s.t1 - 0.4, s.t1))) * (ch.hold ? 1 - ease(win(lt, ch.hold, ch.hold + 0.6)) : 1) : 0;
  if (ch) { if (cv.dataset.k !== String(i)) { cv.dataset.k = String(i); cv.innerHTML = chartSVG(ch); }
    const p = ease(win(lt, 0.5, Math.min(s.dur * 0.55, 4))); cv.querySelectorAll('.dr').forEach((el, j) => { const pj = Math.max(0, Math.min(1, p * 1.6 - j * 0.35)); el.style.strokeDashoffset = 1 - pj; });
    cv.querySelectorAll('.lb').forEach((el, j) => { el.style.opacity = ease(win(lt, 1.6 + j * 0.45, 2.2 + j * 0.45)); });
    const rd = cv.querySelector('.ride'), dot = cv.querySelector('.dot'); if (rd && dot) { const L = rd.getTotalLength(), w = ((lt - 2.6) / 2.6) % 1; const pt = rd.getPointAtLength(Math.max(0, w) * L); dot.setAttribute('cx', pt.x); dot.setAttribute('cy', pt.y); dot.style.opacity = lt > 2.6 ? 1 : 0; } }
  const sdv = document.querySelectorAll('.Ls-side'); sdv.forEach((el, j) => { const an = s.sides && s.sides[j]; if (!an) { el.style.opacity = 0; return; } el.textContent = (s.sideText && s.sideText[j]) || (j ? '细胞内' : '细胞外'); const v = anchorAt(an, t).project(cam); const x = Math.max(130 * u, Math.min(W - 130 * u, (v.x + 1) / 2 * W)), y = (1 - v.y) / 2 * H;
    Object.assign(el.style, { left: x + 'px', top: y + 'px', opacity: (y > 340 * u && y < 1180 * u) ? a : 0 }); });
  const fd = cam.position.distanceTo(anchorAt(s.focus || s.tB, t)), ppu = H / (2 * fd * Math.tan(cam.fov * Math.PI / 360)), nm = s.nm || S.nmPerUnit || 1;
  const nice = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 1e5, 2e5, 5e5, 1e6, 2e6, 5e6, 1e7, 2e7, 5e7]; let bar = nice[0]; for (const n of nice) if (n / nm * ppu <= 220 * u) bar = n;
  q('.Ls-sc').style.opacity = s.nm < 0 ? 0 : 1; q('.Ls-sc span').textContent = bar >= 1e7 ? `${bar / 1e7} cm` : bar >= 1e6 ? `${bar / 1e6} mm` : bar >= 1000 ? `${bar / 1000} µm` : `${bar} nm`; q('.Ls-sc i').style.width = (bar / nm * ppu) + 'px';
  const c = s.call, ret = q('.Ls-ret'), line = q('.Ls-line'), box = q('.Ls-call'), ca = ease(win(lt, 0.7, 1.4)) * (1 - ease(win(t, s.t1 - 0.45, s.t1 - 0.05)));
  if (!c) [ret, line, box].forEach((el) => (el.style.opacity = 0));
  if (c) { const v = anchorAt(c.a, t).project(cam), x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H, inside = x > 90 * u && x < W - 90 * u && y > 360 * u && y < 1180 * u && v.z < 1;
    const bw = box.offsetWidth || 300 * u, bh = box.offsetHeight || 120 * u; let bx = x + 70 * u, by = c.pos === 'below' ? y + 90 * u : y - bh - 80 * u; if (bx + bw > W - 70 * u) bx = x - 70 * u - bw; if (bx < 70 * u) bx = 70 * u; if (by < 360 * u) by = y + 80 * u;
    Object.assign(ret.style, { left: x + 'px', top: y + 'px', opacity: inside ? ca : 0 }); Object.assign(box.style, { left: bx + 'px', top: by + 'px', opacity: inside ? ca : 0 });
    const ex = bx < x ? bx + bw : bx, ey = by < y ? by + bh : by, dx = ex - x, dy = ey - y, Ln = Math.hypot(dx, dy), k0 = 28 * u / Ln;
    Object.assign(line.style, { left: (x + dx * k0) + 'px', top: (y + dy * k0) + 'px', width: Math.max(0, Ln - 28 * u) + 'px', transform: `rotate(${Math.atan2(dy, dx)}rad)`, opacity: inside ? ca : 0 });
    box.querySelector('small').textContent = c.s; box.querySelector('b').textContent = c.t; box.querySelector('span').textContent = c.b.join(' · '); }
}
