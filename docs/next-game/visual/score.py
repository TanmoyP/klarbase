"""score.py — a procedural placeholder score for the DRIFT concept teaser.

Every sound is synthesised here (additive tones, noise, a convolution reverb); no samples, no
generated-audio models. Cues are timed to teaser.html's shots at 120 bpm (one beat = 0.5 s):
cold and sparse while the Pale holds, a hit and a braam on every Ignite, a driving middle,
near silence and a heartbeat for Pale Sol, then the biggest hit and a choir for the title.
Usage: python3 score.py out.wav [seconds]
"""
import sys
import wave
import numpy as np

SR = 44100
DUR = float(sys.argv[2]) if len(sys.argv) > 2 else 42.0
N = int(SR * DUR)
L = np.zeros(N)
R = np.zeros(N)
rng = np.random.default_rng(11)
BEAT = 0.5

NOTE = {'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11}


def hz(name):  # 'F#4' -> Hz
    n, o = name[:-1], int(name[-1])
    return 440.0 * 2 ** ((12 * (o + 1) + NOTE[n] - 69) / 12)


def add(sig, t0, pan=0.0, gain=1.0):
    i = int(t0 * SR)
    if i >= N or i < 0:
        return
    sig = sig[: N - i] * gain
    L[i:i + len(sig)] += sig * np.sqrt(0.5 * (1 - pan))
    R[i:i + len(sig)] += sig * np.sqrt(0.5 * (1 + pan))


def tt(d):
    return np.arange(int(d * SR)) / SR


def lowpass(x, k):
    return np.convolve(x, np.ones(k) / k, mode='same') if k > 1 else x


def ar(n, a, r):
    """attack, hold, release envelope over n samples"""
    e = np.ones(n)
    na, nr = min(n, max(1, int(a * SR))), min(n, max(1, int(r * SR)))
    e[:na] = np.linspace(0, 1, na)
    e[-nr:] *= np.linspace(1, 0, nr) ** 1.5
    return e


# ---------- instruments ----------
def pad(notes, t0, t1, vol=0.06, a=0.4, r=0.8, bright=1.5, pan=0.0):
    """detuned additive saws: a warm string pad"""
    t = tt(t1 - t0 + r)
    s = np.zeros(len(t))
    for nm in notes:
        f = hz(nm)
        for det in (-0.1, 0.1):
            ph = rng.uniform(0, 6.28)
            for h in range(1, 8):
                s += np.sin(2 * np.pi * f * 2 ** (det / 12) * h * t + ph * h) / h ** bright
    e = ar(len(t), a, r + 0.05)
    add(s * e / (len(notes) * 2) * vol * 5, t0, pan)


def choir(notes, t0, t1, vol=0.08, a=0.6, r=1.5):
    """additive voices shaped by 'ah' formants, with vibrato"""
    t = tt(t1 - t0 + r)
    s = np.zeros(len(t))
    form = lambda x: np.exp(-((x - 800) / 130) ** 2) + 0.7 * np.exp(-((x - 1150) / 150) ** 2) + 0.3 * np.exp(-((x - 2900) / 260) ** 2) + 0.04
    for k, nm in enumerate(notes):
        f = hz(nm)
        for v in range(3):  # three singers per note
            vib = 0.004 * np.sin(2 * np.pi * (5 + v * 0.4) * t + v)
            ph = 2 * np.pi * f * (1 + (v - 1) * 0.003) * np.cumsum(1 + vib) / SR
            for h in range(1, int(4500 / f)):
                s += np.sin(h * ph) * form(h * f) / h ** 0.4
    e = ar(len(t), a, r)
    add(s * e / (len(notes) * 3) * vol * 3, t0)


def bell(name, t0, vol=0.08, dec=1.6, pan=0.0):
    """glass / music-box chime"""
    f = hz(name)
    t = tt(dec * 2.5)
    s = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t * 3)
         + 0.18 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 6) + 0.1 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 9))
    add(s * np.exp(-t / dec * 2.2) * np.minimum(1, t * 400) * vol, t0, pan)


def pluck(name, t0, vol=0.05, pan=0.0):
    """bright saw pluck for the arpeggio: high harmonics die first"""
    f = hz(name)
    t = tt(0.35)
    s = sum(np.sin(2 * np.pi * f * h * t) / h * np.exp(-t * (7 + h * 2.2)) for h in range(1, 14))
    add(s * np.minimum(1, t * 600) * vol, t0, pan)


def bass(name, t0, d=0.22, vol=0.14, drive=3.0):
    """distorted saw bass"""
    f = hz(name)
    t = tt(d)
    s = sum(np.sin(2 * np.pi * f * h * t) / h for h in range(1, 10))
    s = np.tanh(s * drive) * ar(len(t), 0.004, 0.06)
    add(lowpass(s, 6) * vol, t0)


def braam(names, t0, d=2.5, vol=0.16):
    """the Ignite: a wall of low saws through a hard drive"""
    t = tt(d)
    s = np.zeros(len(t))
    for nm in names:
        f = hz(nm)
        for det in (-0.08, 0.08):
            s += sum(np.sin(2 * np.pi * f * 2 ** (det / 12) * h * t) / h for h in range(1, 22))
    s = np.tanh(s / len(names) * 2.5)
    e = np.minimum(1, t / 0.03) * (0.35 + 0.65 * np.exp(-t * 1.6)) * np.linspace(1, 0, len(t)) ** 0.7
    add(lowpass(s * e, 14) * vol, t0)


def sub(t0, vol=0.5, d=2.4):
    """sub drop under every hit"""
    t = tt(d)
    f = 28 + 95 * np.exp(-t * 7)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.6)
    add(np.tanh(s * 1.8) * vol, t0)


def crash(t0, vol=0.1, d=3.0):
    t = tt(d)
    nz = rng.standard_normal(len(t))
    nz = nz - lowpass(nz, 5)
    add(nz * np.exp(-t * 2.2) * vol, t0, -0.2)
    add(np.roll(nz, 911) * np.exp(-t * 2.2) * vol, t0, 0.2)


def kick(t0, vol=0.42):
    t = tt(0.45)
    f = 44 + 110 * np.exp(-t * 32)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 8)
    add(np.tanh(s * 1.5) * vol, t0)


def taiko(t0, vol=0.5):
    t = tt(1.2)
    f = 68 + 45 * np.exp(-t * 18)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.4)
    nz = lowpass(rng.standard_normal(len(t)) * np.exp(-t * 30) * 0.5, 20)
    add((s + nz) * vol, t0)


def snare(t0, vol=0.14, pan=0.0):
    t = tt(0.28)
    nz = rng.standard_normal(len(t))
    nz = nz - lowpass(nz, 6)
    s = nz * np.exp(-t * 20) + 0.6 * np.sin(2 * np.pi * 185 * t) * np.exp(-t * 28)
    add(s * vol, t0, pan)


def hat(t0, vol=0.03, pan=0.25, open_=False):
    t = tt(0.25 if open_ else 0.06)
    nz = rng.standard_normal(len(t))
    nz = nz - lowpass(nz, 3)
    add(nz * np.exp(-t * (14 if open_ else 70)) * vol, t0, pan)


def anvil(t0, vol=0.18, base=880.0, pan=0.0):
    t = tt(2.0)
    s = sum(a * np.sin(2 * np.pi * base * p * t) * np.exp(-t * d) for p, a, d in ((1.0, 1.0, 2.2), (2.76, 0.55, 3.5), (5.40, 0.35, 5.0), (8.93, 0.2, 7.0)))
    s += rng.standard_normal(len(t)) * np.exp(-t * 60) * 0.6
    add(s * vol, t0, pan)


def gong(t0, vol=0.22):
    t = tt(5)
    s = sum(a * np.sin(2 * np.pi * 73.4 * p * t + p) * np.exp(-t * (0.7 + p * 0.25)) for p, a in ((1.0, 1.0), (1.47, 0.6), (2.09, 0.5), (2.56, 0.35), (3.12, 0.25)))
    add(s * np.minimum(1, t * 30) * vol, t0)


def riser(t0, t1, vol=0.1, f0=180, f1=1400):
    """noise swell plus a rising tone: tension into a hit"""
    t = tt(t1 - t0)
    x = t / (t1 - t0)
    nz = lowpass(rng.standard_normal(len(t)), 3)
    e = x ** 2.4
    add(nz * e * vol, t0, -0.3)
    add(np.roll(nz, 377) * e * vol, t0, 0.3)
    f = f0 * (f1 / f0) ** x
    add(np.sin(2 * np.pi * np.cumsum(f) / SR) * e * vol * 0.5, t0)


def whoosh(t0, d=0.35, vol=0.08):
    t = tt(d)
    nz = lowpass(rng.standard_normal(len(t)), 8)
    add(nz * np.sin(np.pi * t / d) ** 2 * vol, t0, -0.5)
    add(np.roll(nz, 199) * np.sin(np.pi * t / d) ** 2 * vol, t0, 0.5)


def wind(t0, t1, vol=0.05):
    t = tt(t1 - t0)
    nz = lowpass(rng.standard_normal(len(t)), 40) - lowpass(rng.standard_normal(len(t)), 400) * 0.5
    e = (0.6 + 0.4 * np.sin(2 * np.pi * 0.23 * t) * np.sin(2 * np.pi * 0.07 * t + 1)) * ar(len(t), 0.8, 0.8)
    add(nz * e * vol * 6, t0, -0.4)
    add(np.roll(nz, 5000) * e * vol * 6, t0, 0.4)


def crackle(t0, t1, vol=0.05):
    """fire: sparse clicks and a soft roar"""
    t = t0
    while t < t1:
        n = int(0.004 * SR)
        add(rng.standard_normal(n) * np.exp(-np.arange(n) / 30) * vol * rng.uniform(0.3, 1), t, rng.uniform(-0.7, 0.7))
        t += rng.exponential(0.035)
    tl = tt(t1 - t0)
    add(lowpass(rng.standard_normal(len(tl)), 60) * ar(len(tl), 0.2, 0.6) * vol * 2.5, t0)


def heartbeat(t0, vol=0.5):
    kick(t0, vol)
    kick(t0 + 0.25, vol * 0.6)


def hit(t0, chord, big=False):
    """an Ignite: sub, braam, crash, taiko, gong, and a bright bell cluster"""
    sub(t0, 0.55 if big else 0.42)
    braam(chord, t0, 3.2 if big else 2.2, 0.2 if big else 0.14)
    crash(t0, 0.12 if big else 0.08)
    taiko(t0, 0.6)
    gong(t0, 0.25 if big else 0.12)
    kick(t0, 0.5)


SONG = ['A4', 'D5', 'E5', 'F5', 'E5', 'D5']          # the song Sol hums, in minor
SONG_HOME = ['A4', 'D5', 'E5', 'F#5', 'E5', 'D5']    # ... and in major, once she is home

# ---------- 0–3.5 s: the Pale. wind, a low drone, glass ----------
wind(0, 10.2, 0.045)
pad(['D2', 'A2', 'D3'], 0.0, 3.6, vol=0.05, a=1.6, bright=2.4)
for i, (nm, tq) in enumerate((('A5', 0.8), ('F5', 1.6), ('E5', 2.4), ('D6', 3.0))):
    bell(nm, tq, 0.05, 2.0, pan=-0.5 + i * 0.33)
# ---------- 3.5–7 s: Pale Sol. a heartbeat and her song on a music box ----------
pad(['Bb1', 'F2', 'D3', 'A3'], 3.5, 7.0, vol=0.06, a=1.0, bright=2.2)
choir(['D4', 'F4', 'A4'], 3.6, 7.0, vol=0.035, a=1.4, r=0.6)
for k in range(4):
    heartbeat(3.5 + k, 0.32)
for i, nm in enumerate(SONG):
    bell(nm, 4.1 + i * 0.42, 0.06, 1.4, pan=0.2)
# ---------- 7–10 s: her fire. the build ----------
for nm, a_, b_ in ((['D2', 'A2', 'D3', 'F3'], 7.0, 8.0), (['Bb1', 'F2', 'Bb2', 'D3'], 8.0, 9.0), (['C2', 'G2', 'C3', 'E3'], 9.0, 9.85)):
    pad(nm, a_, b_, vol=0.08, a=0.1, r=0.15, bright=1.6)
t = 7.0
while t < 9.8:
    step = BEAT if t < 8.0 else BEAT / 2 if t < 9.0 else BEAT / 4
    taiko(t, 0.22 + 0.25 * (t - 7) / 2.8)
    t += step
riser(8.0, 9.85, 0.12)
for i, nm in enumerate(['D5', 'F5', 'A5', 'D6']):
    bell(nm, 7.4 + i * 0.5, 0.04, 1.0, pan=-0.3 + i * 0.2)
# ---------- 10 s: THE IGNITE ----------
hit(10.0, ['D1', 'D2', 'A2', 'D3'])
pad(['D3', 'A3', 'D4', 'F#4', 'A4'], 10.0, 12.0, vol=0.09, a=0.02, r=0.4, bright=1.3)
for i, nm in enumerate(['D6', 'F#6', 'A6', 'D7']):
    bell(nm, 10.0 + i * 0.06, 0.07, 2.2, pan=-0.6 + i * 0.4)
crackle(10.2, 12.0, 0.05)
riser(11.4, 12.0, 0.06)
# ---------- 12–24 s: three isles. the driving middle ----------
CH = [('D', ['D3', 'A3', 'F4'], ['D5', 'F5', 'A5', 'D6']), ('Bb', ['Bb2', 'F3', 'D4'], ['Bb4', 'D5', 'F5', 'Bb5']),
      ('F', ['F2', 'C3', 'A3'], ['F5', 'A5', 'C6', 'F6']), ('C', ['C3', 'G3', 'E4'], ['C5', 'E5', 'G5', 'C6']),
      ('G', ['G2', 'D3', 'Bb3'], ['G5', 'Bb5', 'D6', 'G6']), ('A', ['A2', 'E3', 'C#4'], ['A4', 'C#5', 'E5', 'A5'])]
BASS = {'D': 'D2', 'Bb': 'Bb1', 'F': 'F2', 'C': 'C2', 'G': 'G2', 'A': 'A1'}
BRAAM = [['D1', 'D2', 'A2', 'D3'], ['F1', 'F2', 'C3', 'F3'], ['G1', 'G2', 'D3', 'G3']]
for b, (root, chord, arp) in enumerate(CH):
    t0 = 12.0 + b * 2
    seg_i, first = b // 2, b % 2 == 0
    pad(chord, t0, t0 + 2.0, vol=0.07, a=0.05, r=0.2, bright=1.4)
    for k in range(4):
        tb = t0 + k * BEAT
        kick(tb, 0.4)
        lead_in = first and k < 2        # the frozen beat before each Ignite: just a pulse
        if not lead_in:
            if k % 2:
                snare(tb, 0.13, 0.1)
            for q in range(4):
                hat(tb + q * BEAT / 4, 0.03 if q % 2 else 0.045, 0.3)
            for q in range(2):
                bass(BASS[root], tb + q * BEAT / 2)
    for q in range(16):
        if not (first and q < 8):
            pluck(arp[q % 4] if q % 8 < 4 else arp[(3 - q) % 4], t0 + q * BEAT / 4, 0.045, -0.4 + 0.8 * (q % 2))
    if first:
        riser(t0 + 0.3, t0 + 1.0, 0.07)
        hit(t0 + 1.0, BRAAM[seg_i])
        whoosh(t0 + 1.95, 0.25)
        taiko(t0 + 2.2, 0.55)              # the boss name slams in
        anvil(t0 + 2.2, 0.08, 330, 0.0)
        crackle(t0 + 1.1, t0 + 2.0, 0.03)
# ---------- 24–28 s: the forge. one anvil per tier ----------
for i, (chord, base, bn) in enumerate(((['Bb2', 'F3', 'D4'], 660, 'Bb1'), (['C3', 'G3', 'E4'], 740, 'C2'), (['D3', 'A3', 'F4'], 880, 'D2'), (['A2', 'E3', 'C#4', 'A4'], 990, 'A1'))):
    t0 = 24.0 + i
    anvil(t0, 0.2, base)
    anvil(t0 + 0.5, 0.06, base * 1.5, 0.4)
    kick(t0, 0.45)
    taiko(t0, 0.35)
    kick(t0 + 0.5, 0.3)
    snare(t0 + 0.5, 0.1)
    pad(chord, t0, t0 + 1.0, vol=0.08, a=0.02, r=0.2, bright=1.3)
    for q in range(8):
        hat(t0 + q * 0.125, 0.035, 0.3)
    for q in range(4):
        bass(bn, t0 + q * 0.25)
riser(27.3, 28.0, 0.08)
# ---------- 28–32 s: the Beacon Map. each isle chimes as it lights ----------
for nm, t0 in ((['F2', 'C3', 'A3', 'C4'], 28.0), (['C3', 'G3', 'E4'], 29.0), (['D3', 'A3', 'F4'], 30.0), (['Bb2', 'F3', 'D4', 'A4'], 31.0)):
    pad(nm, t0, t0 + 1.0, vol=0.07, a=0.05, r=0.3, bright=1.5)
for tq, nm in ((28.0, 'D5'), (28.7, 'F5'), (29.4, 'A5'), (30.1, 'D6')):
    bell(nm, tq, 0.09, 2.0)
    bell(nm[:-1] + str(int(nm[-1]) + 1), tq + 0.08, 0.04, 1.2, 0.4)  # an octave up
    taiko(tq, 0.3)
for k in range(8):
    kick(28.0 + k * BEAT, 0.3 if k % 2 == 0 else 0.15)
    pluck(['D5', 'A5', 'F5', 'A5'][k % 4], 28.0 + k * BEAT, 0.035, 0.3)
for k in range(8):
    pluck(['D6', 'A5', 'F5', 'D5'][k % 4], 30.0 + k * BEAT / 2, 0.03, -0.3)
riser(30.8, 31.9, 0.09)
# ---------- 32–36 s: Pale Sol. near silence, a heartbeat, her song ----------
pad(['D2', 'A2'], 32.0, 36.0, vol=0.05, a=0.8, r=0.2, bright=2.6)
wind(32.0, 35.9, 0.03)
for k in range(4):
    heartbeat(32.0 + k, 0.45)
for i, nm in enumerate(SONG):
    bell(nm, 32.6 + i * 0.5, 0.07, 1.8, pan=-0.1)
riser(35.0, 35.88, 0.13)
# ---------- 36 s: the last Ignite and the title ----------
hit(36.0, ['D1', 'D2', 'A2', 'D3', 'F#3'], big=True)
choir(['D3', 'A3', 'D4', 'F#4', 'A4', 'D5'], 36.0, 41.2, vol=0.13, a=0.25, r=0.8)
pad(['D2', 'A2', 'D3', 'F#3', 'A3', 'E4'], 36.0, 41.2, vol=0.11, a=0.05, r=0.8, bright=1.4)
crackle(36.2, 41.0, 0.04)
taiko(37.2, 0.6)                           # the title slams in
anvil(37.2, 0.1, 1320, 0.0)
for i, nm in enumerate(SONG_HOME):
    bell(nm, 38.0 + i * 0.45, 0.07, 2.2, pan=0.15)

# ---------- reverb (convolution with decaying, decorrelated noise) and master ----------
ir_n = int(2.2 * SR)
ti = np.arange(ir_n) / SR
irL = rng.standard_normal(ir_n) * np.exp(-ti * 2.8)
irR = rng.standard_normal(ir_n) * np.exp(-ti * 2.8)
for ir in (irL, irR):
    ir[: int(0.012 * SR)] = 0
    ir /= np.sqrt(np.sum(ir ** 2))
size = 1 << int(np.ceil(np.log2(N + ir_n)))


def conv(x, ir):
    return np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(ir, size), size)[:N]


outL, outR = L + 0.28 * conv(L, irL), R + 0.28 * conv(R, irR)
fade = np.ones(N)
fn = int(0.8 * SR)
fade[-fn:] = np.linspace(1, 0, fn) ** 2
fade[: int(0.02 * SR)] = np.linspace(0, 1, int(0.02 * SR))
mix = np.stack([outL, outR], 1) * fade[:, None]
# a soft limiter: scale by a high percentile, not the single loudest sample, so the hits
# saturate a little and the rest of the score stays at a trailer level
q = np.percentile(np.abs(mix), 99.7)
mix = np.tanh(mix / q * 0.7) * 0.93
pcm = (mix * 32767).astype('<i2')
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
rms = np.sqrt(np.mean(mix ** 2))
print(f'score: {DUR:.1f} s, peak {np.max(np.abs(mix)):.2f}, rms {20 * np.log10(rms):.1f} dBFS, wrote {sys.argv[1]}')
