"""Piste son provisoire de la planche volumes (13,5 s), synthétisée.
À remplacer par de vrais enregistrements (Freesound, Soundly…). Aucune musique."""
import numpy as np, wave, sys
SR = 48000; DUR = 13.5
N = int(SR * DUR)
rng = np.random.default_rng(7)
out = np.zeros(N)

def noise(n): return rng.standard_normal(n)
def bp(x, lo, hi):  # passe-bande par FFT
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(X, len(x))
def env(n, a=0.01, r=0.1, shape=None):
    t = np.arange(n) / SR; d = n / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.minimum(1, (d - t) / max(r, 1e-4))
    return np.clip(e, 0, 1)
def put(t0, x, g=1.0):
    i = int(t0 * SR); j = min(N, i + len(x))
    out[i:j] += g * x[: j - i]
def norm(x): return x / (np.max(np.abs(x)) + 1e-9)

# ambiance de pièce, très basse
room = bp(noise(N), 60, 900); room = norm(room) * 0.012
out += room


def tok(f0=200):
    n = int(0.18 * SR); t = np.arange(n) / SR
    return norm(np.sin(2 * np.pi * f0 * t) * np.exp(-t * 32) + 0.5 * bp(noise(n), 1500, 6000) * np.exp(-t * 180))
def rustle(d=0.75):
    n = int(d * SR); x = bp(noise(n), 900, 7000)
    crink = np.convolve((rng.random(n) < 0.004).astype(float), np.hanning(400), "same")
    return norm(x * (0.35 + crink) * np.sin(np.linspace(0, np.pi, n)) ** 1.5)
def blip(f0=520, f1=380, d=0.07):
    n = int(d * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * np.cumsum(np.linspace(f0, f1, n)) / SR) * np.exp(-t * 45)
def whoosh(d, lo=250, hi=2500):
    n = int(d * SR); return norm(bp(noise(n), lo, hi)) * np.sin(np.linspace(0, np.pi, n)) ** 2
def slap():
    n = int(0.16 * SR); t = np.arange(n) / SR
    return norm(bp(noise(n), 300, 4000) * np.exp(-t * 38) + 0.4 * np.sin(2 * np.pi * 150 * t) * np.exp(-t * 30))
def pen(d):
    n = int(d * SR); x = bp(noise(n), 2500, 9000)
    sp = np.sin(np.linspace(0.2, np.pi - 0.2, n)) * (0.7 + 0.3 * np.abs(np.sin(np.linspace(0, 22, n))))
    return norm(x * sp) * env(n, 0.02, 0.08)

put(0.3, whoosh(1.6, 200, 1800), 0.10)                 # recul : la carte était une page
put(1.42, blip(480, 620), 0.07); put(2.0, blip(560, 360), 0.09)   # la goutte saute sur la page de gauche
put(1.9, rustle(1.2), 0.24)                             # la grande page tourne
put(2.95, slap() * 0.6, 0.12)                           # elle se pose
put(2.42, blip(480, 620), 0.06); put(3.05, blip(560, 360), 0.08)
for t0 in (3.3, 3.72, 4.12, 4.55):                      # les volumes : apparaissent d'un coup, puis se posent
    put(t0, slap(), 0.16); put(t0 + 0.46, slap() * 0.7, 0.12)
put(6.3, pen(0.9), 0.13)                                # le stylo entoure le 04
put(7.25, pen(0.55), 0.10)                              # « ton histoire » s'écrit
put(7.75, pen(0.4), 0.11)                               # la flèche
put(7.52, blip(480, 620), 0.07); put(8.2, blip(560, 360), 0.10)   # la goutte saute dessus
put(8.2, whoosh(1.4, 150, 1500), 0.10)                 # plongée
n = int(0.5 * SR); x = bp(noise(n), 400, 1500) * (0.6 + 0.4 * np.sin(np.linspace(0, 30, n)))
put(9.7, norm(x) * env(n, 0.05, 0.3), 0.09)             # la couverture s'ouvre
put(9.9, rustle(0.9), 0.18)
put(9.72, blip(480, 620), 0.06); put(10.45, blip(560, 360), 0.08)
put(10.85, norm(bp(noise(int(0.12 * SR)), 1000, 5000)) * np.exp(-np.arange(int(0.12 * SR)) / SR * 40), 0.06)
put(12.2, pen(0.85), 0.13)                              # le stylo entoure « chapitre. »

out = out / (np.max(np.abs(out)) + 1e-9) * 0.8
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((out * 32767).astype(np.int16).tobytes())
print("ok", sys.argv[1])
