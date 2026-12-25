"""score.py — a procedural placeholder score for the DRIFT concept teaser.

Every sound is synthesised here (additive tones, noise, a convolution reverb); no samples, no
generated-audio models. Cues are timed to teaser.html's shots at 100 bpm (one beat = 0.6 s).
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
rng = np.random.default_rng(7)
BEAT = 0.6


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


NOTE = {'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11}


def m(name):  # 'F#4' -> midi
    n, o = name[:-1], int(name[-1])
    return 12 * (o + 1) + NOTE[n]


def add(sig, t0, pan=0.0, gain=1.0):
    i = int(t0 * SR)
    if i >= N:
        return
    sig = sig[: N - i] * gain
    L[i:i + len(sig)] += sig * np.sqrt(0.5 * (1 - pan))
    R[i:i + len(sig)] += sig * np.sqrt(0.5 * (1 + pan))


def env(n, a, r, hold=None):
    e = np.ones(n)
    na, nr = max(1, int(a * SR)), max(1, int(r * SR))
    e[:na] = np.linspace(0, 1, na) ** 2 if na < n else np.linspace(0, 1, n) ** 2
    if nr < n:
        e[-nr:] *= np.linspace(1, 0, nr) ** 1.5
    return e


def pad(notes, t0, t1, vol=0.08, bright=1.6, a=0.6, r=0.9, pan=0.0):
    """additive saw-like voices, detuned in pairs, soft attack: a string/organ pad"""
    n = int((t1 - t0 + r) * SR)
    t = np.arange(n) / SR
    s = np.zeros(n)
    for k, name in enumerate(notes):
        f = hz(m(name))
        for det in (-0.12, 0.12):
            ff = f * 2 ** (det / 12)
            ph = rng.uniform(0, 6.28)
            for h in range(1, 7):
                s += np.sin(2 * np.pi * ff * h * t + ph * h) / h ** bright
    e = env(n, a, r)
    e[int((t1 - t0) * SR):] *= np.linspace(1, 0, n - int((t1 - t0) * SR)) if n > int((t1 - t0) * SR) else 1
    s *= e * (1 + 0.04 * np.sin(2 * np.pi * 0.25 * t))
    add(s / (len(notes) * 2) * vol * 6, t0, pan)


def bell(name, t0, vol=0.12, dec=1.6, pan=0.0):
    """music-box / glass chime: a few inharmonic partials with fast decay"""
    f = hz(m(name)) if isinstance(name, str) else name
    n = int(dec * 2.5 * SR)
    t = np.arange(n) / SR
    s = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t * 3)
         + 0.18 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 6) + 0.1 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 9))
    s *= np.exp(-t / dec * 2.2) * np.minimum(1, t * 400)
    add(s * vol, t0, pan)


def kick(t0, vol=0.5):
    n = int(0.5 * SR)
    t = np.arange(n) / SR
    f = 45 + 85 * np.exp(-t * 28)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7)
    add(s * vol, t0)


def taiko(t0, vol=0.55):
    n = int(1.2 * SR)
    t = np.arange(n) / SR
    f = 70 + 40 * np.exp(-t * 18)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.2)
    nz = rng.standard_normal(n) * np.exp(-t * 30) * 0.4
    nz = np.convolve(nz, np.ones(24) / 24, mode='same')
    add((s + nz) * vol, t0)


def snare(t0, vol=0.12, pan=0.0):
    n = int(0.25 * SR)
    t = np.arange(n) / SR
    nz = rng.standard_normal(n)
    nz = nz - np.convolve(nz, np.ones(6) / 6, mode='same')  # crude high-pass
    s = nz * np.exp(-t * 22) + 0.5 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30)
    add(s * vol, t0, pan)


def anvil(t0, vol=0.22, base=880.0, pan=0.0):
    n = int(2.0 * SR)
    t = np.arange(n) / SR
    s = np.zeros(n)
    for p, a, d in ((1.0, 1.0, 2.2), (2.76, 0.55, 3.5), (5.40, 0.35, 5.0), (8.93, 0.2, 7.0), (13.3, 0.1, 9.0)):
        s += a * np.sin(2 * np.pi * base * p * t) * np.exp(-t * d)
    s += rng.standard_normal(n) * np.exp(-t * 60) * 0.6
    add(s * vol, t0, pan)


def swell(t0, t1, vol=0.08, bright=True):
    """filtered-noise riser"""
    n = int((t1 - t0) * SR)
    t = np.arange(n) / SR
    nz = rng.standard_normal(n)
    k = 3 if bright else 40
    nz = np.convolve(nz, np.ones(k) / k, mode='same')
    e = (t / (t1 - t0)) ** 2.2
    add(nz * e * vol, t0, -0.3)
    add(np.roll(nz, 377) * e * vol, t0, 0.3)


def gong(t0, vol=0.25):
    n = int(5 * SR)
    t = np.arange(n) / SR
    s = np.zeros(n)
    for p, a in ((1.0, 1.0), (1.47, 0.6), (2.09, 0.5), (2.56, 0.35), (3.12, 0.25)):
        s += a * np.sin(2 * np.pi * 73.4 * p * t + p) * np.exp(-t * (0.7 + p * 0.25))
    s *= np.minimum(1, t * 30)
    add(s * vol, t0)


def scratch(t0, t1, vol=0.03):
    """pencil on paper: short bursts of band-limited noise"""
    t = t0
    while t < t1:
        d = rng.uniform(0.08, 0.22)
        n = int(d * SR)
        nz = rng.standard_normal(n)
        nz = nz - np.convolve(nz, np.ones(4) / 4, mode='same')
        e = np.sin(np.linspace(0, np.pi, n)) ** 2
        add(nz * e * vol, t, rng.uniform(-0.6, 0.6))
        t += d + rng.uniform(0.02, 0.12)


# --- 0–7 s: sketch, ink, the Hush (D minor, sparse) ---
scratch(0.2, 3.3)
pad(['D3', 'A3', 'F4'], 0.0, 3.6, vol=0.05, bright=2.2, a=1.5)
for i, nm in enumerate(['A5', 'D6', 'F5', 'E5', 'A5', 'C6']):
    bell(nm, 0.6 + i * 0.6 + (0.3 if i == 4 else 0), vol=0.07, pan=rng.uniform(-0.5, 0.5))
swell(2.6, 3.45, 0.05, bright=False)
taiko(3.45, 0.35)
pad(['Bb2', 'F3', 'D4', 'C5'], 3.45, 7.2, vol=0.07, bright=2.0)
for i, nm in enumerate(['D5', 'F5', 'Bb5', 'A5', 'F5', 'D5']):
    bell(nm, 3.9 + i * 0.55, vol=0.06, pan=-0.3 + i * 0.12)
# --- 7–10.5 s: push in on Pip, heartbeat, tension ---
pad(['G2', 'D3', 'Bb3', 'E4'], 7.2, 9.0, vol=0.07, bright=1.8)
pad(['A2', 'E3', 'A3', 'C#4', 'E4'], 9.0, 10.5, vol=0.08, bright=1.6, a=0.3)
for t in (7.2, 7.5, 8.4, 8.7, 9.6, 9.9):
    kick(t, 0.32 if (t * 10) % 3 < 1.5 else 0.2)
swell(9.2, 10.5, 0.12)
# --- 10.5 s: the lantern catches (D major bloom) ---
taiko(10.5, 0.6)
gong(10.5, 0.12)
pad(['D3', 'A3', 'D4', 'F#4', 'A4', 'E5'], 10.5, 13.5, vol=0.1, bright=1.4, a=0.05)
for i, nm in enumerate(['D5', 'F#5', 'A5', 'D6', 'F#6', 'A6']):
    bell(nm, 10.5 + i * 0.07, vol=0.09, dec=2.2, pan=-0.6 + i * 0.24)
for i in range(10):
    bell(['A5', 'D6', 'F#5', 'A5'][i % 4], 11.4 + i * 0.3, vol=0.05, pan=0.4 if i % 2 else -0.4)
# --- 13.5–25.5 s: chapter montage, one chord per chapter, a chime on each paint flood ---
CH = [('D', ['D3', 'A3', 'D4', 'F#4'], ['D5', 'F#5', 'A5', 'F#5']),
      ('B', ['B2', 'F#3', 'B3', 'D4'], ['B4', 'D5', 'F#5', 'D5']),
      ('G', ['G2', 'D3', 'G3', 'B3'], ['G5', 'B5', 'D6', 'B5']),
      ('A', ['A2', 'E3', 'A3', 'C#4'], ['A5', 'C#6', 'E6', 'C#6']),
      ('E', ['E2', 'B2', 'G3', 'B3', 'D4'], ['E5', 'G5', 'B5', 'D6'])]
for i, (root, chord, arp) in enumerate(CH):
    t0 = 13.5 + i * 2.4
    taiko(t0, 0.5)
    pad(chord, t0, t0 + 2.4, vol=0.09, bright=1.5, a=0.08, r=0.4)
    add(np.zeros(1), t0)
    bass = hz(m(chord[0]) - 12)
    for b in range(4):
        kick(t0 + b * BEAT, 0.34)
        if b % 2:
            snare(t0 + b * BEAT, 0.07, 0.2)
        nb = int(0.5 * SR)
        tb = np.arange(nb) / SR
        add(np.sin(2 * np.pi * bass * tb) * np.exp(-tb * 4) * 0.25, t0 + b * BEAT)
    for k in range(8):
        bell(arp[k % 4], t0 + k * 0.3, vol=0.045, dec=0.9, pan=-0.5 + (k % 4) * 0.33)
    bell(arp[2], t0 + 0.45, vol=0.11, dec=2.0)  # the flood
    swell(t0 + 1.9, t0 + 2.4, 0.04)
# --- 25.5–30.5 s: the forge, an anvil on each tier ---
for i, (chord, base) in enumerate(((['B2', 'F#3', 'D4'], 660), (['G2', 'D3', 'B3'], 740), (['D3', 'A3', 'F#4'], 880), (['A2', 'E3', 'C#4', 'A4'], 990))):
    t0 = 25.5 + i * 1.2
    anvil(t0, 0.2, base)
    anvil(t0 + 0.6, 0.07, base * 1.5, pan=0.4)
    kick(t0, 0.4)
    kick(t0 + 0.6, 0.25)
    pad(chord, t0, t0 + 1.2, vol=0.09, bright=1.3, a=0.02, r=0.3)
    snare(t0 + 0.9, 0.06)
pad(['A2', 'E3', 'A3', 'C#4'], 30.3, 30.8, vol=0.06)
# --- 30.5–36 s: path space, a climb that keeps rising ---
for i, (chord, t0, t1) in enumerate(((['G2', 'D3', 'G3', 'B3'], 30.5, 32.0), (['A2', 'E3', 'A3', 'C#4'], 32.0, 33.6), (['B2', 'F#3', 'B3', 'D4'], 33.6, 34.8), (['A2', 'E3', 'A3', 'C#4', 'E4'], 34.8, 36.0))):
    pad(chord, t0, t1, vol=0.09, bright=1.4, a=0.1, r=0.3)
scale = ['D5', 'E5', 'F#5', 'G5', 'A5', 'B5', 'C#6', 'D6', 'E6', 'F#6', 'G6', 'A6']
for k in range(18):
    bell(scale[min(len(scale) - 1, k * 2 // 3)], 30.6 + k * 0.3, vol=0.05, dec=0.8, pan=-0.5 + (k % 3) * 0.5)
for b in range(int((36 - 30.6) / BEAT)):
    kick(30.6 + b * BEAT, 0.3)
t = 34.2
while t < 36.0:
    snare(t, 0.03 + 0.12 * (t - 34.2) / 1.8, rng.uniform(-0.3, 0.3))
    t += 0.15 if t < 35.2 else 0.075
swell(33.6, 36.0, 0.14)
# --- 36 s: the title ---
taiko(36.0, 0.7)
gong(36.0, 0.3)
pad(['D2', 'A2', 'D3', 'F#3', 'A3', 'D4', 'E4', 'A4'], 36.0, 40.5, vol=0.12, bright=1.5, a=0.03, r=1.5)
for i, nm in enumerate(['D5', 'A5', 'F#5', 'D6']):
    bell(nm, 36.0 + i * 0.09, vol=0.1, dec=2.6, pan=-0.45 + i * 0.3)
for i, nm in enumerate(['A5', 'F#5', 'E5', 'D5']):
    bell(nm, 38.4 + i * 0.6, vol=0.06, dec=2.0, pan=0.3 - i * 0.2)

# --- reverb (convolution with decaying, decorrelated noise) and master ---
ir_n = int(2.4 * SR)
tt = np.arange(ir_n) / SR
irL = rng.standard_normal(ir_n) * np.exp(-tt * 2.6)
irR = rng.standard_normal(ir_n) * np.exp(-tt * 2.6)
for ir in (irL, irR):
    ir[: int(0.012 * SR)] = 0
    ir /= np.sqrt(np.sum(ir ** 2))
size = 1 << int(np.ceil(np.log2(N + ir_n)))


def conv(x, ir):
    return np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(ir, size), size)[:N]


wetL, wetR = conv(L, irL), conv(R, irR)
outL, outR = L + 0.32 * wetL, R + 0.32 * wetR
fade = np.ones(N)
fn = int(0.8 * SR)
fade[-fn:] = np.linspace(1, 0, fn) ** 2
fade[: int(0.02 * SR)] = np.linspace(0, 1, int(0.02 * SR))
mix = np.stack([outL, outR], 1) * fade[:, None]
mix = np.tanh(mix / np.max(np.abs(mix)) * 1.4) / np.tanh(1.4) * 0.89
pcm = (mix * 32767).astype('<i2')
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print(f'score: {DUR:.1f} s, peak {np.max(np.abs(mix)):.2f}, wrote {sys.argv[1]}')
