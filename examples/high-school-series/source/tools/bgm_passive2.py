# Original BGM for EP04 v2 被动运输 (人教版 必修1 4.1) (~65 s), synthesized with numpy — timed to the story events.
#   python tools/bgm_passive2.py out.wav [duration]
# 92 BPM, F major / D minor. Soft pad + plucked arpeggio throughout; a bell "ding" on every methyl hand-off
# (m1, m2, sam, m3, m4, m5, mthf), groove from the MS step, darker minor bed while Hcy accumulates, warm final chord.
import numpy as np, wave, sys
from scipy.signal import lfilter
SR = 48000; DUR = float(sys.argv[2]) if len(sys.argv) > 2 else 65.0; N = int(SR * DUR)
L = np.zeros(N); R = np.zeros(N); rng = np.random.default_rng(404); BEAT = 60 / 88
EV = {'imp': 6.5, 'm1': 34.5, 'dark0': 20.0, 'dark1': 29.4, 'acc': 999, 'recap': 59.0}
BELLS = [(0.4, 86), (6.5, 90), (13.0, 93), (20.0, 88), (27.0, 91), (34.5, 86), (40.5, 90), (46.5, 93), (53.0, 88), (59.0, 86)]
t_ = lambda n: np.arange(n) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def add(sig, t0, pan=0.0, g=1.0):
    i = int(t0 * SR); j = min(N, i + len(sig)); s = sig[:j - i] * g
    if j <= i: return
    L[i:j] += s * np.sqrt(0.5 * (1 - pan)); R[i:j] += s * np.sqrt(0.5 * (1 + pan))
def lp(x, fc):
    if np.isscalar(fc): a = np.exp(-2 * np.pi * fc / SR); return lfilter([1 - a], [1, -a], x)
    a = np.exp(-2 * np.pi * np.asarray(fc) / SR); y = np.empty_like(x); z = 0.0
    for k in range(len(x)): z = (1 - a[k]) * x[k] + a[k] * z; y[k] = z
    return y
def env(n, a, r):
    e = np.ones(n); A = max(1, int(a * SR)); Rr = max(1, int(r * SR)); e[:A] = np.linspace(0, 1, A); e[-Rr:] *= np.linspace(1, 0, Rr); return e
saw = lambda f, n: 2 * ((f * t_(n) + rng.random()) % 1) - 1
MAJ = [[55, 62, 66, 69, 71], [52, 59, 62, 67, 71], [48, 55, 60, 64, 67], [50, 57, 62, 66, 69]]   # F, Dm, Bb, C (add9-ish)
MIN = [[52, 59, 62, 67], [48, 55, 60, 64], [45, 52, 57, 60], [47, 54, 59, 63]]                     # Dm, Bb, Gm, A
BAR = 4 * BEAT
t = 0.0; k = 0
while t < DUR - 1.0:
    dark = EV['dark0'] <= t < EV['dark1']; ch = (MIN if dark else MAJ)[k % 4]; n = int(min(BAR * 2 + 0.6, DUR - t) * SR)
    x = sum(saw(hz(m) * (1 + d * 0.003), n) for m in ch for d in (-1, 0, 1)); bright = 600 + (900 if EV['m1'] <= t < EV['acc'] else 0) + (600 if t >= EV['recap'] else 0)
    add(lp(x, bright) * env(n, 1.0, 1.2), t, rng.uniform(-0.3, 0.3), 0.045)
    if t >= EV['imp']: add(np.sin(2 * np.pi * hz(ch[0] - 12) * t_(n)) * env(n, 0.05, 0.4), t, 0, 0.14 if not dark else 0.18)
    t += BAR * 2; k += 1
# plucked arpeggio (8ths), thinner at the start, denser during the cycle
t = 3.0; st = 0
while t < DUR - 1.5:
    k = int(t // (BAR * 2)); dark = EV['dark0'] <= t < EV['dark1']; ch = (MIN if dark else MAJ)[k % 4]; m = ch[[1, 2, 3, -1, 3, 2][st % 6]] + 12
    if (t > EV['imp'] or st % 2 == 0) and rng.random() < (0.55 if dark else 0.9):
        n = int(0.5 * SR); tt = t_(n); s = (np.sin(2 * np.pi * hz(m) * tt) + 0.3 * np.sin(4 * np.pi * hz(m) * tt)) * np.exp(-tt * 7); s[:150] *= np.linspace(0, 1, 150)
        add(s, t, [-0.5, 0.5][st % 2], 0.06)
    t += BEAT / 2; st += 1
# soft groove from the MS step to the accumulation step, lighter heartbeat during accumulation
def kick(g):
    n = int(0.4 * SR); tt = t_(n); return np.sin(2 * np.pi * np.cumsum(46 + 85 * np.exp(-tt * 28)) / SR) * np.exp(-tt * 9) * g
def hat(g):
    n = int(0.15 * SR); x = rng.standard_normal(n); x = x - lp(x, 6500); return x * np.exp(-t_(n) * 35) * g
t = EV['m1'] - 1.0; b = 0
while t < EV['recap'] + 4:
    if t < EV['acc']: add(kick(0.42), t); add(hat(0.04), t + BEAT / 2, 0.3)
    elif b % 2 == 0: add(kick(0.36), t)
    t += BEAT; b += 1
# riser into the RFC import, bell on every methyl hand-off, sparkle on the two reactions that close the cycles
n = int(2.4 * SR); tt = t_(n); x = rng.standard_normal(n); add((lp(x, 300 + 5000 * (tt / tt[-1]) ** 2) - lp(x, 200)) * (tt / tt[-1]) ** 1.6 * 0.35, EV['imp'] - 2.4)
def bell(t0, m, g=0.09, pan=0.0):
    n = int(2.2 * SR); tt = t_(n); s = (np.sin(2 * np.pi * hz(m) * tt) + 0.5 * np.sin(2 * np.pi * hz(m) * 2.76 * tt) * np.exp(-tt * 3) + 0.25 * np.sin(2 * np.pi * hz(m) * 5.4 * tt) * np.exp(-tt * 6)) * np.exp(-tt * 2.2)
    add(s, t0, pan, g)
for t0, m in BELLS:
    bell(t0, m, 0.08, rng.uniform(-0.4, 0.4))
for m in [67, 74, 78, 81, 86]:
    n = int(6.0 * SR); tt = t_(n); add(np.sin(2 * np.pi * hz(m) * tt) * np.sin(np.pi * np.clip(tt / 6.0, 0, 1)) ** 1.5, EV['recap'], rng.uniform(-0.4, 0.4), 0.045)
def verb(x, k=1.0):
    y = np.zeros_like(x)
    for d, g in [(0.031, 0.5), (0.047, 0.45), (0.071, 0.4), (0.113, 0.35), (0.167, 0.3), (0.241, 0.25)]:
        D = int(d * k * SR); z = np.zeros_like(x); z[D:] = x[:-D] * g
        for _ in range(3): z[D:] += z[:-D] * 0.35
        y += z
    return x + 0.25 * lp(y, 5000) / 3
L = verb(L); R = verb(R, 1.13); out = np.stack([L, R], 1)
F = int(2.0 * SR); out[-F:] *= np.linspace(1, 0, F)[:, None]; out[:int(0.05 * SR)] *= np.linspace(0, 1, int(0.05 * SR))[:, None]
out /= np.abs(out).max() / 0.89
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes()); w.close(); print('ok', DUR)
