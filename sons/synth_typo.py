"""Piste son provisoire de la planche typographie (17,5 s), synthétisée.
À remplacer par de vrais enregistrements (Freesound, Soundly…). Aucune musique."""
import numpy as np, wave, sys
SR = 48000; DUR = 17.5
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


def tap(g=1.0):
    n = int(0.06 * SR); t = np.arange(n) / SR
    return norm(bp(noise(n), 1500, 6000) * np.exp(-t * 90)) * g
def stamp():
    n = int(0.35 * SR); t = np.arange(n) / SR
    thud = np.sin(2 * np.pi * 90 * t) * np.exp(-t * 22) + 0.6 * np.sin(2 * np.pi * 140 * t) * np.exp(-t * 30)
    return norm(thud + 0.7 * bp(noise(n), 200, 3000) * np.exp(-t * 45))
def click():
    n = int(0.05 * SR); t = np.arange(n) / SR
    return norm(bp(noise(n), 2000, 9000) * np.exp(-t * 260) + 0.5 * np.sin(2 * np.pi * 1800 * t) * np.exp(-t * 200))
def marker(d):
    n = int(d * SR); x = bp(noise(n), 1800, 6000)
    return norm(x * (0.6 + 0.4 * np.abs(np.sin(np.linspace(0, 18, n))))) * env(n, 0.02, 0.08)

for i in range(7): put(0.3 + i * 0.19, tap(), 0.05)          # mots de la petite ligne
put(1.8, slap(), 0.20)                                     # « simple. » se pose
put(2.45, pen(0.7), 0.13)                                  # ellipse
put(3.32, whoosh(0.3, 300, 3000), 0.10)                    # sortie (coupe au pic)
put(3.95, tap(), 0.05)
put(4.55, stamp(), 0.40)                                   # tampon « Ajournée. »
put(6.32, whoosh(0.3, 300, 3000), 0.10)
for t0 in (7.0, 8.25, 8.6): put(t0, slap(), 0.16)          # pavés
put(7.4, slap(), 0.18)
put(7.75, marker(0.42), 0.12)                              # surligneur
put(9.92, whoosh(0.3, 300, 3000), 0.10)
for i in range(6): put(10.45 + i * 0.16, tap(0.6), 0.04)
put(11.55, click(), 0.30)                                  # contrast callout
put(12.05, pen(0.55), 0.12)                                # soulignement
put(13.52, whoosh(0.3, 300, 3000), 0.10)

out = out / (np.max(np.abs(out)) + 1e-9) * 0.8
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((out * 32767).astype(np.int16).tobytes())
print("ok", sys.argv[1])
