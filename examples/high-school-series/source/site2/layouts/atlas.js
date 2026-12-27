// "Atlas" layout: premium dark editorial overlay for full-bleed 3D (designed for the Blender route, portrait 1080×1350).
// Same camera shift as "bench" so it can be composited over frames rendered for bench. Every number is still sourced:
// scale bar from the camera, step/enzyme/vitamin/product from the story, pathway highlights from story.mapOn.
export const meta = { name: 'atlas', camShift: (i, n, portrait) => (portrait ? [0, 0.116] : [0.14, 0.02]), portraitShift: true };
export const css = `
  .A { position:absolute; font-family:"Segoe UI Variable Display","Segoe UI",sans-serif; color:#fff; }
  .A-topfade { left:0; right:0; top:0; height:calc(330*var(--u)); background:linear-gradient(180deg, rgba(7,9,16,.9), rgba(7,9,16,.72) 50%, rgba(7,9,16,0)); }
  .A-botfade { left:0; right:0; bottom:0; height:calc(560*var(--u)); background:linear-gradient(0deg, rgba(7,9,16,.92) 55%, rgba(7,9,16,.55) 80%, rgba(7,9,16,0)); }
  .A-brand { left:calc(56*var(--u)); top:calc(44*var(--u)); }
  .A-brand small { display:block; font-family:Bahnschrift,sans-serif; font-size:calc(14*var(--u)); letter-spacing:calc(5*var(--u)); color:#ffb000; }
  .A-brand b { display:block; font-size:calc(36*var(--u)); font-weight:600; letter-spacing:calc(-.3*var(--u)); margin-top:calc(4*var(--u)); }
  .A-brand span { display:block; font-size:calc(15*var(--u)); color:#aab2c8; margin-top:calc(2*var(--u)); letter-spacing:calc(.3*var(--u)); }
  .A-step { right:calc(56*var(--u)); top:calc(40*var(--u)); text-align:right; }
  .A-step b { font-family:Bahnschrift,sans-serif; font-weight:300; font-size:calc(64*var(--u)); line-height:1; letter-spacing:calc(-1*var(--u)); }
  .A-step b small { font-size:calc(20*var(--u)); color:#8a93ab; margin-left:calc(4*var(--u)); }
  .A-step span { display:block; font-family:Bahnschrift,sans-serif; font-size:calc(13*var(--u)); letter-spacing:calc(3*var(--u)); color:#aab2c8; text-transform:uppercase; margin-top:calc(4*var(--u)); }
  .A-prog { left:calc(56*var(--u)); right:calc(56*var(--u)); top:calc(150*var(--u)); height:calc(3*var(--u)); display:flex; gap:calc(5*var(--u)); }
  .A-prog i { flex:1; background:rgba(255,255,255,.18); border-radius:2px; position:relative; overflow:hidden; } .A-prog i u { position:absolute; left:0; top:0; bottom:0; background:#ffb000; }
  .A-meth { left:calc(56*var(--u)); top:calc(170*var(--u)); font-family:Bahnschrift,sans-serif; font-size:calc(14*var(--u)); letter-spacing:calc(2*var(--u)); color:#c4cadb; text-shadow:0 1px 4px rgba(0,0,0,.8); text-transform:uppercase; }
  .A-meth b { color:#ffd27a; letter-spacing:calc(.5*var(--u)); text-transform:none; font-size:calc(18*var(--u)); margin-left:calc(8*var(--u)); font-weight:600; }
  .A-meth i { display:inline-block; width:calc(10*var(--u)); height:calc(10*var(--u)); border-radius:50%; background:#ffb000; box-shadow:0 0 calc(12*var(--u)) #ffb000; margin-right:calc(10*var(--u)); vertical-align:middle; }
  .A-legend { right:calc(56*var(--u)); top:calc(168*var(--u)); text-align:right; font-size:calc(13.5*var(--u)); line-height:1.75; color:#e6e9f3; text-shadow:0 1px 4px rgba(0,0,0,.8); }
  .A-legend i { display:inline-block; width:calc(9*var(--u)); height:calc(9*var(--u)); border-radius:50%; margin-left:calc(8*var(--u)); vertical-align:middle; }
  .A-ret { width:calc(46*var(--u)); height:calc(46*var(--u)); margin:calc(-23*var(--u)) 0 0 calc(-23*var(--u)); border:calc(1.5*var(--u)) solid rgba(255,255,255,.95); border-radius:50%; box-shadow:0 0 0 calc(1*var(--u)) rgba(0,0,0,.25); }
  .A-ret::after { content:''; position:absolute; left:50%; top:50%; width:calc(6*var(--u)); height:calc(6*var(--u)); margin:calc(-3*var(--u)) 0 0 calc(-3*var(--u)); border-radius:50%; background:#fff; }
  .A-line { height:calc(1.5*var(--u)); background:rgba(255,255,255,.9); transform-origin:0 50%; }
  .A-call { padding:calc(10*var(--u)) calc(16*var(--u)); border-radius:calc(14*var(--u)); background:rgba(8,10,18,.72); border:1px solid rgba(255,255,255,.16); min-width:calc(200*var(--u)); }
  .A-call small { display:block; font-family:Bahnschrift,sans-serif; font-size:calc(11.5*var(--u)); letter-spacing:calc(2*var(--u)); color:#ffb000; text-transform:uppercase; }
  .A-call b { display:block; font-size:calc(22*var(--u)); font-weight:600; margin:calc(2*var(--u)) 0; } .A-call span { font-size:calc(14*var(--u)); color:#cdd3e4; }
  .A-scale { left:calc(56*var(--u)); top:calc(858*var(--u)); font-family:Bahnschrift,sans-serif; font-size:calc(14*var(--u)); color:#fff; text-shadow:0 1px 3px rgba(0,0,0,.6); }
  .A-scale i { display:block; height:calc(3*var(--u)); background:#fff; margin-top:calc(5*var(--u)); border-radius:2px; box-shadow:0 1px 3px rgba(0,0,0,.5); }
  .A-panel { left:calc(40*var(--u)); right:calc(40*var(--u)); top:calc(910*var(--u)); bottom:calc(36*var(--u)); border-radius:calc(30*var(--u)); background:rgba(10,12,22,.78); border:1px solid rgba(255,255,255,.12); padding:calc(26*var(--u)) calc(30*var(--u)) calc(16*var(--u)); }
  .A-hd { display:flex; gap:calc(20*var(--u)); align-items:flex-start; }
  .A-num { font-family:Bahnschrift,sans-serif; font-weight:700; font-size:calc(64*var(--u)); line-height:.9; color:transparent; -webkit-text-stroke:calc(1.5*var(--u)) #ffb000; min-width:calc(84*var(--u)); }
  .A-title { font-size:calc(29*var(--u)); font-weight:600; line-height:1.15; letter-spacing:calc(-.2*var(--u)); }
  .A-cap { font-size:calc(16.5*var(--u)); line-height:1.5; color:#c8cfe0; margin-top:calc(8*var(--u)); font-weight:350; }
  .A-row { display:grid; grid-template-columns:1fr calc(250*var(--u)); gap:calc(22*var(--u)); margin-top:calc(16*var(--u)); }
  .A-map svg { width:100%; height:calc(172*var(--u)); }
  .A-map rect { fill:rgba(255,255,255,.05); stroke:rgba(255,255,255,.22); stroke-width:1.2; } .A-map rect.on { fill:rgba(255,176,0,.18); stroke:#ffb000; stroke-width:2.2; }
  .A-map text { fill:#8f97ad; font-family:"Segoe UI",sans-serif; } .A-map text.on { fill:#ffd27a; font-weight:700; } .A-map text.g { fill:#5f6780; font-family:Bahnschrift; letter-spacing:2px; }
  .A-map path { stroke:rgba(255,255,255,.2); fill:none; stroke-width:2; } .A-map path.on { stroke:#ffb000; stroke-width:3.2; }
  .A-kv { display:flex; flex-direction:column; gap:calc(12*var(--u)); border-left:1px solid rgba(255,255,255,.12); padding-left:calc(20*var(--u)); }
  .A-kv div small { display:block; font-family:Bahnschrift,sans-serif; font-size:calc(11.5*var(--u)); letter-spacing:calc(2.5*var(--u)); color:#7f88a2; text-transform:uppercase; }
  .A-kv div b { font-size:calc(18*var(--u)); font-weight:600; color:#fff; } .A-kv div:nth-child(2) b { color:#7de8ff; } .A-kv div:nth-child(3) b { color:#ffd27a; }
  .A-fact { margin-top:calc(14*var(--u)); font-size:calc(13.5*var(--u)); color:#aeb6cc; } .A-fact b { font-family:Bahnschrift,sans-serif; font-size:calc(11*var(--u)); letter-spacing:calc(2*var(--u)); color:#ffb000; margin-right:calc(10*var(--u)); }
  .A-foot { position:absolute; left:calc(30*var(--u)); right:calc(30*var(--u)); bottom:calc(14*var(--u)); font-size:calc(9.6*var(--u)); color:#6f7790; line-height:1.4; }
`;
export const html = `
  <div class="A A-topfade"></div><div class="A A-botfade"></div>
  <div class="A A-brand"><small></small><b></b><span></span></div>
  <div class="A A-step"><b></b><span></span></div>
  <div class="A A-prog"></div>
  <div class="A A-meth"><i></i><span class="A-mt"></span><b></b></div>
  <div class="A A-legend"></div>
  <div class="A A-ret"></div><div class="A A-line"></div><div class="A A-call"><small></small><b></b><span></span></div>
  <div class="A A-scale"><span></span><i></i></div>
  <div class="A A-panel">
    <div class="A-hd"><div class="A-num"></div><div><div class="A-title"></div><div class="A-cap"></div></div></div>
    <div class="A-row"><div class="A-map"></div><div class="A-kv"></div></div>
    <div class="A-fact"><b>DID YOU KNOW</b><span></span></div>
    <div class="A-foot"></div>
  </div>
`;
const q = (s) => document.querySelector(s);
export function mount(ctx) {
  const { STORY: S, steps } = ctx, M = S.map;
  q('.A-brand small').textContent = S.brand; q('.A-brand b').textContent = S.title; q('.A-brand span').textContent = S.sub; q('.A-mt').textContent = S.clockTitle || '';
  q('.A-prog').innerHTML = steps.map(() => '<i><u></u></i>').join('');
  q('.A-kv').innerHTML = S.strip.map((c) => `<div><small>${c.l}</small><b></b></div>`).join('');
  q('.A-foot').innerHTML = `${S.footnote}<br>${S.sources}`;
  const node = ([k, x, y, w, t]) => `<rect data-k="${k}" x="${x - w / 2}" y="${y - 12}" width="${w}" height="24" rx="12"/><text data-k="${k}" x="${x}" y="${y + 5}" text-anchor="middle" font-size="13">${t}</text>`;
  const edge = ([k, d, lx, ly, t]) => `<path data-k="${k}" d="${d}" marker-end="url(#aa)"/>${t ? `<text data-k="${k}" x="${lx}" y="${ly}" font-size="11" text-anchor="middle">${t}</text>` : ''}`;
  q('.A-map').innerHTML = `<svg viewBox="0 0 660 175"><defs><marker id="aa" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#8f97ad" stroke="none"/></marker></defs>
    ${M.groups.map(([x, t]) => `<text class="g" x="${x}" y="12" font-size="10" text-anchor="middle">${t}</text>`).join('')}${M.edges.map(edge).join('')}${M.nodes.map(node).join('')}</svg>`;
}
export function update(t, i, ctx) {
  const { STORY: S, steps, DURATION, PAL, world, ease, win, cam, anchorAt, W, H } = ctx, s = steps[i], lt = t - s.t0, a = ease(win(lt, 0.25, 0.9)), u = W / 1080;
  q('.A-step b').innerHTML = `${String(i + 1).padStart(2, '0')}<small>/ ${steps.length}</small>`; q('.A-step span').textContent = s.chip;
  [...q('.A-prog').children].forEach((el, k) => { const f = k < i ? 1 : k > i ? 0 : Math.min(1, lt / s.dur); el.firstChild.style.width = (f * 100) + '%'; });
  q('.A-meth b').textContent = S.clockFn ? S.clockFn(t, i) : '';
  q('.A-legend').innerHTML = (s.legend || []).map((k) => `<div>${S.legend[k]}<i style="background:${PAL[k]}"></i></div>`).join(''); q('.A-legend').style.opacity = a;
  q('.A-num').textContent = String(i + 1).padStart(2, '0'); q('.A-title').textContent = s.title; q('.A-cap').textContent = s.text.join(' '); q('.A-title').style.opacity = a; q('.A-cap').style.opacity = a;
  const k = world.census(t, S.T); [...q('.A-kv').children].forEach((el, j) => { el.querySelector('b').textContent = S.strip[j].f(k); });
  q('.A-fact span').textContent = S.notes[i % S.notes.length];
  const on = (S.mapOn && S.mapOn[i]) || []; q('.A-map').querySelectorAll('[data-k]').forEach((e) => e.classList.toggle('on', on.includes(e.dataset.k)));
  // scale bar at the focus plane
  const fd = cam.position.distanceTo(anchorAt(s.focus || s.tB, t)), ppu = H / (2 * fd * Math.tan(cam.fov * Math.PI / 360)), nmpu = S.nmPerUnit || 20;
  const nice = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000]; let bar = nice[0]; for (const n of nice) if (n / nmpu * ppu <= 180 * u) bar = n;
  q('.A-scale span').textContent = bar >= 1000 ? `${bar / 1000} µm` : `${bar} nm`; q('.A-scale i').style.width = (bar / nmpu * ppu) + 'px';
  // callout pinned to a live 3D anchor
  const c = s.call, ret = q('.A-ret'), line = q('.A-line'), box = q('.A-call'), ca = ease(win(lt, 0.6, 1.3)) * (1 - ease(win(t, s.t1 - 0.45, s.t1 - 0.05)));
  if (c) { const v = anchorAt(c.a, t).project(cam), x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H, inside = x > 60 * u && x < W - 60 * u && y > 230 * u && y < 870 * u && v.z < 1;
    const bw = box.offsetWidth || 240 * u, bh = box.offsetHeight || 90 * u; let bx = x + 80 * u, by = y - bh - 80 * u; if (bx + bw > W - 40 * u) bx = x - 80 * u - bw; if (by < 230 * u) by = y + 80 * u;
    Object.assign(ret.style, { left: x + 'px', top: y + 'px', opacity: inside ? ca : 0 }); Object.assign(box.style, { left: bx + 'px', top: by + 'px', opacity: inside ? ca : 0 });
    const ex = bx < x ? bx + bw : bx, ey = by < y ? by + bh : by, dx = ex - x, dy = ey - y, Ln = Math.hypot(dx, dy), k0 = 23 * u / Ln;
    Object.assign(line.style, { left: (x + dx * k0) + 'px', top: (y + dy * k0) + 'px', width: Math.max(0, Ln - 23 * u) + 'px', transform: `rotate(${Math.atan2(dy, dx)}rad)`, opacity: inside ? ca : 0 });
    box.querySelector('small').textContent = c.s; box.querySelector('b').textContent = c.t; box.querySelector('span').textContent = c.b.join(' · '); }
}
