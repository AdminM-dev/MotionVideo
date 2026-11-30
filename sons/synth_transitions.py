"""Piste son provisoire de la planche transitions (21 s) — un bruitage par transition, bas, synthétisée.
À remplacer par de vrais enregistrements (Freesound, Soundly…). Aucune musique."""
import numpy as np, wave, sys
SR = 48000; DUR = 21.0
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
room = bp(noise(N), 60, 900); room = norm(room) * 0.005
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


def marker(d):
    n = int(d * SR); x = bp(noise(n), 1800, 6000)
    return norm(x * (0.6 + 0.4 * np.abs(np.sin(np.linspace(0, 18, n))))) * env(n, 0.02, 0.08)
def thump():
    n = int(0.3 * SR); t = np.arange(n) / SR
    return norm(np.sin(2 * np.pi * 70 * t) * np.exp(-t * 14) + 0.3 * bp(noise(n), 100, 800) * np.exp(-t * 20))

S = 3.0
put(0 * S + 1.0, whoosh(0.32, 300, 3500), 0.10)     # coupe au pic (zoom)
put(1 * S + 1.0, whoosh(0.3, 300, 3500), 0.10)      # coupe même direction
put(2 * S + 1.0, rustle(1.1), 0.14)                 # page qui tourne
put(3 * S + 1.0, whoosh(0.9, 500, 5000), 0.10)      # feuille qui balaie
put(4 * S + 1.0, whoosh(0.7, 100, 900), 0.08); put(4 * S + 1.7, thump(), 0.12)   # plongée dans le point
put(5 * S + 0.3, marker(0.45), 0.08)                # surligneur…
put(5 * S + 1.0, whoosh(0.8, 400, 3000), 0.06)      # … qui devient volet
put(6 * S + 1.0, whoosh(0.9, 600, 4000), 0.08)      # la goutte traverse

out = out / (np.max(np.abs(out)) + 1e-9) * 0.45
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((out * 32767).astype(np.int16).tobytes())
print("ok", sys.argv[1])
