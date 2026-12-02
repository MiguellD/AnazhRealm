#!/usr/bin/env python3
# Monte-Carlo-Strahlungstransport (alle Ordnungen, plan-parallel) fuer die Zenit-Leuchtdichte am Boden
# mit dem Medium des Spiels (foundry-core ATMO_GESETZ). Next-event-Schaetzer zum Boden-Detektor (Blick nach oben).
import numpy as np, sys
rng = np.random.default_rng(7)
E0 = 2.6 * np.pi * 16090.0  # e0(1) * EINHEIT_LX  [lx]
HR, HM = 8000.0, 1000.0
tauR = np.array([0.044, 0.1, 0.23])
wl = np.array([680.0, 550.0, 440.0])
betaM550 = -np.log(0.02) / 20000.0 - 1.16e-5
betaM0 = betaM550 * (wl / 550.0) ** -1.3          # Extinktion Aerosol am Boden je Kanal
g, omM = 0.7, 0.9
oz = np.array([0.65e-6, 1.881e-6, 0.085e-6]); ozMid, ozHalb = 25000.0, 15000.0
TOP = 100000.0
ALB = 0.2126 * 0.1003 + 0.7152 * 0.1385 + 0.0722 * 0.0449
zs = np.linspace(0, TOP, 20001); dz = zs[1] - zs[0]

def profil(c):
    bR = tauR[c] / HR * np.exp(-zs / HR)
    bMe = betaM0[c] * np.exp(-zs / HM)
    bO = oz[c] * np.maximum(0, 1 - np.abs(zs - ozMid) / ozHalb)
    return bR, bMe * omM, bR + bMe + bO
def kum(b):
    t = np.concatenate([[0], np.cumsum(0.5 * (b[1:] + b[:-1]) * dz)]); return t

def hg(mu):
    return (1 - g * g) / (4 * np.pi * (1 + g * g - 2 * g * mu) ** 1.5)
def ray(mu):
    return 3 / (16 * np.pi) * (1 + mu * mu)

def lauf(c, hgrad, N=200000, Smax=60):
    bR, bMs, bE = profil(c); tau = kum(bE); T = tau[-1]
    zAt = lambda t: np.interp(t, tau, zs)
    tAt = lambda z: np.interp(z, zs, tau)
    mus = np.sin(np.radians(hgrad))
    d = np.stack([np.zeros(N) + np.cos(np.radians(hgrad)), np.zeros(N), -np.full(N, mus)], 1)  # nach unten
    t = np.full(N, T)  # optische Tiefe von unten gezaehlt: Position
    w = np.ones(N); alive = np.ones(N, bool); L = 0.0; D = 0.0; nst = np.zeros(N)
    for _ in range(Smax):
        idx = np.nonzero(alive)[0]
        if idx.size == 0: break
        s = -np.log(rng.random(idx.size))
        dzt = d[idx, 2]
        tn = t[idx] + s * dzt
        # Boden
        bo = tn <= 0
        tp = tn > T
        # entwichen nach oben
        alive[idx[tp]] = False
        # Boden: Lambert, next-event zum Detektor nicht (Detektor blickt nach oben) — reflektiert
        ib = idx[bo]
        D += np.sum(w[ib] * (nst[ib] > 0))
        w[ib] *= ALB
        t[ib] = 0.0
        u = rng.random(ib.size); ph = 2 * np.pi * rng.random(ib.size)
        cz = np.sqrt(u); sz = np.sqrt(1 - cz * cz)
        d[ib] = np.stack([sz * np.cos(ph), sz * np.sin(ph), cz], 1)
        # Streuung im Medium
        im = idx[(~bo) & (~tp)]
        t[im] = tn[(~bo) & (~tp)]
        z = zAt(t[im])
        bRz = np.interp(z, zs, bR); bMz = np.interp(z, zs, bMs); bEz = np.interp(z, zs, bE)
        pR = bRz / bEz; pM = bMz / bEz
        mu = -d[im, 2]  # Kosinus zwischen Flugrichtung und "nach unten"
        # next event: Streuung nach unten (0,0,-1) bis zum Boden, e^{-t}
        L += np.sum(w[im] * (pR * ray(mu) + pM * hg(mu)) * np.exp(-t[im]))
        w[im] *= (pR + pM); nst[im] += 1
        # neue Richtung: Rayleigh oder HG nach Anteil
        r = rng.random(im.size) < pR / np.maximum(pR + pM, 1e-30)
        ct = np.empty(im.size)
        # HG
        nh = (~r).sum(); xi = rng.random(nh)
        ct[~r] = (1 + g * g - ((1 - g * g) / (1 - g + 2 * g * xi)) ** 2) / (2 * g)
        # Rayleigh (Verwerfung)
        nr = r.sum(); out = np.empty(0)
        while out.size < nr:
            x = rng.uniform(-1, 1, 3 * nr + 10); y = rng.uniform(0, 1.5, x.size)
            out = np.concatenate([out, x[y < 0.75 * (1 + x * x)]])
        ct[r] = out[:nr]
        st = np.sqrt(np.maximum(0, 1 - ct * ct)); ph = 2 * np.pi * rng.random(im.size)
        dd = d[im]
        a = np.where(np.abs(dd[:, 2:3]) < 0.999, np.array([[0, 0, 1.0]]), np.array([[1.0, 0, 0]]))
        u1 = np.cross(dd, a); u1 /= np.linalg.norm(u1, axis=1, keepdims=True)
        u2 = np.cross(dd, u1)
        d[im] = dd * ct[:, None] + u1 * (st * np.cos(ph))[:, None] + u2 * (st * np.sin(ph))[:, None]
        # Russisches Roulette
        kl = im[w[im] < 1e-3]
        q = rng.random(kl.size) < 0.5
        alive[kl[q]] = False; w[kl[~q]] *= 2
    # Strahl pro Flaeche: E0 * mus je Photon
    return E0 * mus * L / N, E0 * mus * D / N

def preetham(T, h):
    chi = (4 / 9 - T / 120) * (np.pi - 2 * (np.pi / 2 - np.radians(h)))
    return ((4.0453 * T - 4.971) * np.tan(chi) - 0.2155 * T + 2.4192) * 1000

Tp = (tauR[1] + betaM550 * HM) / tauR[1]
print("Truebung T", round(Tp, 3), "betaM550", betaM550, "ALB", round(ALB, 4))
for h in [float(x) for x in (sys.argv[1:] or [10, 12, 15, 20, 30, 45, 60])]:
    R = [lauf(c, h) for c in range(3)]
    Y = sum(k * r[0] for k, r in zip((0.2126, 0.7152, 0.0722), R)); Dv = sum(k * r[1] for k, r in zip((0.2126, 0.7152, 0.0722), R))
    P = preetham(Tp, h)
    print(f"h {h:5.1f}  Zenit MC {Y:7.0f} cd/m2  Preetham {P:7.0f}  EV {np.log2(Y / P):+.2f}  Dv {Dv:7.0f} lx  Lz/Dv MC {Y / Dv:.3f}  Preetham/Dv {P / Dv:.3f}")
