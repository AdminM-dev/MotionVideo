"""Piste son provisoire de la planche bibliothèque (13 s), synthétisée.
À remplacer par de vrais enregistrements (Freesound, Soundly…). Aucune musique."""
import numpy as np, wave, sys
SR = 48000; DUR = 13.0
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

# plongée : souffle qui monte, coupé net au raccord (2,4 s)
n = int(2.1 * SR); w = noise(n)
lo = bp(w, 200, 1200); hi = bp(w, 1200, 5000)
k = np.linspace(0, 1, n) ** 2
put(0.3, norm(lo * (1 - k) + hi * k) * k * env(n, 0.3, 0.02), 0.22)

# surligneur (feutre) pendant qu'il se rétracte
n = int(1.1 * SR); x = bp(noise(n), 1800, 6000)
mod = 0.6 + 0.4 * np.abs(np.sin(np.linspace(0, 40, n)))
put(2.6, norm(x * mod) * env(n, 0.05, 0.4), 0.12)

# étagère qui glisse, puis quatre livres posés
n = int(0.5 * SR); put(3.3, norm(bp(noise(n), 150, 900)) * env(n, 0.05, 0.3), 0.10)
def tok(f0=200):
    n = int(0.18 * SR); t = np.arange(n) / SR
    body = np.sin(2 * np.pi * f0 * t) * np.exp(-t * 32)
    click = bp(noise(n), 1500, 6000) * np.exp(-t * 180)
    return norm(body + 0.5 * click)
for i in range(4): put(3.55 + i * 0.12 + 0.22, tok(170 + 25 * i), 0.22)

# livre tiré hors de l'étagère : frottement carton
n = int(0.7 * SR); x = bp(noise(n), 300, 2500)
grain = (rng.random(n) < 0.02).astype(float); grain = np.convolve(grain, np.hanning(200), "same")
put(4.6, norm(x * (0.5 + grain)) * env(n, 0.05, 0.25), 0.16)
# trajectoire en arc : souffle d'air
n = int(1.4 * SR); x = bp(noise(n), 250, 2000); put(5.0, norm(x) * np.sin(np.linspace(0, np.pi, n)) ** 2, 0.08)
# il se pose
put(6.0, tok(120), 0.14)

# couverture qui s'ouvre : léger grincement de carton + claquement doux
n = int(0.5 * SR); x = bp(noise(n), 400, 1500) * (0.6 + 0.4 * np.sin(np.linspace(0, 30, n)))
put(6.9, norm(x) * env(n, 0.05, 0.3), 0.10)
n = int(0.6 * SR); put(7.1, norm(bp(noise(n), 200, 3000)) * np.sin(np.linspace(0, np.pi, n)) ** 3, 0.12)
put(7.75, tok(140) * 0.7, 0.12)

# pages qui tournent : froissement
def rustle(d=0.75):
    n = int(d * SR); x = bp(noise(n), 900, 7000)
    crink = np.convolve((rng.random(n) < 0.004).astype(float), np.hanning(400), "same")
    shape = np.sin(np.linspace(0, np.pi, n)) ** 1.5
    return norm(x * (0.35 + crink) * shape)
put(8.0, rustle(), 0.20)
put(8.75, rustle(0.8), 0.20)

# la goutte : petits bruits doux à l'impulsion et à la réception
def blip(f0=520, f1=380, d=0.07):
    n = int(d * SR); t = np.arange(n) / SR
    f = np.linspace(f0, f1, n); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 45)
for t0 in (8.0, 8.75): put(t0 - 0.03, blip(480, 620), 0.07)
for t0 in (8.45, 9.2): put(t0, blip(560, 360), 0.09)

# le texte arrive : léger tapotement de papier
put(9.7, norm(bp(noise(int(0.12 * SR)), 1000, 5000)) * np.exp(-np.arange(int(0.12 * SR)) / SR * 40), 0.06)

# stylo : l'ellipse qui se trace
n = int(0.85 * SR); x = bp(noise(n), 2500, 9000)
speed = np.sin(np.linspace(0.2, np.pi - 0.2, n)) * (0.7 + 0.3 * np.abs(np.sin(np.linspace(0, 22, n))))
put(10.7, norm(x * speed) * env(n, 0.02, 0.08), 0.12)

out = out / (np.max(np.abs(out)) + 1e-9) * 0.8
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((out * 32767).astype(np.int16).tobytes())
print("ok", sys.argv[1])
