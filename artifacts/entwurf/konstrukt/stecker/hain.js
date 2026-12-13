// Stecker HAIN — der Kern von artifacts/entwurf/dichte: derive · bestand · baum · triebGeometrie · streuGeometrie · roehre unverändert.
// Der Bestand ist der des Kerns: EIN Gesetz je 240-m-Hain (Raster fest in der Welt, Saat = Saat der Adresse ⊕ Raster), als Gedächtnis
// der Funktion bestand(p) im Werker. Gebaut wird er je 40-m-KACHEL und STUFE (Schlüssel Gesetz + stabil(p) + Kachel + Stufe): die Nähe
// eines Baums ist eine Funktion der Stufe, nie des Auges — ein Baum, der steht, wird nie neu gebaut, weil ich gehe. Der Kern-Takt aus
// build() (Bäume, liegendes Totholz, Reisig, Streu, Boden) ist hier je Kachel geschrieben; nur die Streu (2,2–16 m, das Gesetz des
// Kerns) hängt am gerasterten Auge (4 m, 15°), ihre Blätter liegen aus der Saat ihrer 4-m-Zelle fest in der Welt.
// EIN Grund: jeder Fuß, jedes Totholz, jedes Streublatt und der Boden stehen auf W.hoehe — das eigene Gelände des Kerns fällt.
(function (w, f) { const s = f(); if (typeof module === 'object' && module.exports) module.exports = s; else (w.STECKER = w.STECKER || {}).hain = s; })(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const SEITE = 240, KACHEL = 40, REICH = 125, ZELLE = 4, ARTEN = ['buche', 'eiche']; // Fichte/Kiefer: das Blattflächen-Gesetz sprengt jedes Budget (zahlen.md)
  // gedachtes Auge je Stufe im Fuß-Rahmen: Stufe s gilt, solange das echte Auge ≥ NAH[s] m vor der Kachel steht — die Nähe ist die Stufe
  const NAH = [0, 12, 50], DREP = [1.6, -12, -50], STUFE_AB = [12, 50];
  // Dreiecke je Baum und Stufe, gemessen (node, Buche sdiRel 0,72, Tag 287, 40-m-Kacheln des Anker-Hains): Holz + Laub
  const TRI = { buche: [32000, 13500, 6500], eiche: [38000, 11000, 6500] }, REISIG = 0.5, STREU_DECKUNG = 1.3, STUECK = 8e6;
  const rasterSaat = (I, J) => (Math.imul(I | 0, 374761393) ^ Math.imul(J | 0, 668265263)) >>> 0;
  const vorkommen = (o) => o.wald * o.warm;
  const hain = (x, z) => ({ I: Math.round(x / SEITE), J: Math.round(z / SEITE) });
  const B = () => (typeof BAUTEIL !== 'undefined' ? BAUTEIL : require('../bauteil.js'));
  const zellSaat = (saat, i, j) => (Math.imul(i | 0, 2246822519) ^ Math.imul(j | 0, 3266489917) ^ Math.imul(saat | 0, 668265263)) >>> 0;
  const p1 = (P, x) => { P.platz(1); P.a[P.n++] = x; };
  const bestaende = new Map(); // Gedächtnis von bestand(p): der Schlüssel trägt jede Eingabe, wegwerfbar und nie falsch
  function bestandVon(K, p) {
    const key = B().stabil(p); let e = bestaende.get(key);
    if (!e) {
      const d = K.derive(p), st = K.bestand(p, d); let su = 0;
      for (const b of st.baeume) if (!b.tot) su += b.rk * b.rk;
      for (const b of st.baeume) b.blattflaeche = b.tot ? 0 : d.lai * p.seite * p.seite * b.rk * b.rk / su; // wie build(): Fläche ∝ Kronenschirm
      e = { d, st }; bestaende.set(key, e); if (bestaende.size > 6) bestaende.delete(bestaende.keys().next().value);
    }
    return e;
  }
  return {
    name: 'hain', quelle: '../dichte/index.html', punkt: true,
    exporte: ['standard', 'derive', 'bestand', 'baum', 'triebGeometrie', 'streuGeometrie', 'roehre', 'Puffer', 'hash2', 'zufall', 'gauss', 'norm', 'kreuz'],
    haengt: ['art', 'zahl', 'tagImJahr', 'wetter', 'saat', 'sockel.sonne', 'sockel.auge', 'sockel.boden'],
    kachel: KACHEL, reichweite: REICH, gewicht: 3.2, aufrufeFest: 72,
    vorkommen, hain, rasterSaat,
    // Kacheln: die 40-m-Kacheln im Schirm (Rand 0,6 rad, alles im Umkreis einer Kachel) + EINE Streu-Kachel am gerasterten Auge
    punkte(W) {
      const a = W.auge; // kein Tor am Auge: der Hain steht, wo das Ortsgesetz Laubwald trägt (eingang je Kachel) — ein Schritt aus dem Wald schaltet ihn nicht ab
      const hf = 2 * Math.atan(Math.tan(W.fovY / 2) * 4 / 3);
      const ks = B().kachelnImSchirm([a.x, a.y, a.z], a.yaw, hf, KACHEL, REICH, 0.3);
      const si = Math.round(a.x / ZELLE), sj = Math.round(a.z / ZELLE), gq = Math.round(a.yaw / 0.2618);
      ks.unshift({ i: 'S', j: 'S', streu: true, cx: si * ZELLE, cz: sj * ZELLE, gier: Math.round(gq * 0.2618 * 1e4) / 1e4, halb: Math.round((hf + 0.3 + 0.2618) / 2 * 1e4) / 1e4, groesse: ZELLE, dist: 0 });
      return ks;
    },
    eingang(K, adr, W, k) {
      const p = K.standard();
      p.art = ARTEN.includes(adr.art) ? adr.art : 'buche'; p.sdiRel = adr.zahl; p.doy = adr.tagImJahr;
      p.sonnenHoehe = Math.round(Math.max(1, W.sonne.el * 180 / Math.PI) * 10) / 10;
      p.sonnenAzimut = Math.round((((W.sonne.az * 180 / Math.PI) % 360) + 360) % 360 * 10) / 10;
      p.bewoelkung = Math.round(Math.min(1, 0.3 + 0.85 * adr.wetter) * 100) / 100;
      if (!k) return p;
      if (!ARTEN.includes(adr.art)) return null;
      if (k.streu) { p.saat = adr.saat >>> 0; p.ox = k.cx; p.oz = k.cz; p.gier = k.gier; p.halb = k.halb; return p; } // die Zellen tragen ihre Saat selbst; das gerasterte Auge steht in p (EINE Kachel-Kennung: die alte Streu hält, bis die neue liegt)
      // nur Kacheln, in denen das Ortsgesetz Laubwald trägt (Mitte + 4 Ecken) — wie der Wald
      let v = 0; for (const [u, q] of [[0, 0], [-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]]) v = Math.max(v, vorkommen(W.boden.ort(k.cx + u * KACHEL, k.cz + q * KACHEL)));
      if (v < 0.06) return null;
      const h = hain(k.cx, k.cz); p.saat = (adr.saat ^ rasterSaat(h.I, h.J)) >>> 0; p.vork = Math.round(v * 100) / 100;
      return p;
    },
    stufeFuer: (dist) => (dist < STUFE_AB[0] ? 0 : dist < STUFE_AB[1] ? 1 : 2),
    kosten(stufe, p, K, k) {
      const d = K.derive(p);
      if (k && k.streu) { const n = STREU_DECKUNG / (d.art.blattA * 0.8) * (k.halb * 256 + (Math.PI - k.halb) * 25); return { dreiecke: n * 16, aufrufe: 1, msBau: n * 2e-4 }; }
      const n = d.N * KACHEL * KACHEL / 1e4 * (p.vork || 1);
      return { dreiecke: n * (TRI[p.art] || TRI.buche)[stufe] + 800 + (stufe === 0 ? REISIG * KACHEL * KACHEL * 54 : 0), aufrufe: stufe === 0 ? 4 : 3, msBau: n * [6, 2, 0.8][stufe] };
    },
    *bau(K, p, k, stufe, W) {
      if (k.streu) { yield* this.streu(K, p, k, W); return; }
      const { d, st } = bestandVon(K, p), a = d.art; yield;
      const h = hain(k.cx, k.cz), cx0 = h.I * SEITE, cz0 = h.J * SEITE, x0 = k.cx - KACHEL / 2 - cx0, z0 = k.cz - KACHEL / 2 - cz0;
      const drin = (x, z) => x >= x0 && x < x0 + KACHEL && z >= z0 && z < z0 + KACHEL;
      // EIN Grund: ein 2-m-Raster auf W.hoehe trägt Boden, Füße und Reisig der Kachel; was hinausragt, fragt W selbst
      const S = 2, N = KACHEL / S + 1, G = new Float32Array(N * N);
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) G[j * N + i] = W.hoehe(x0 + i * S + cx0, z0 + j * S + cz0);
      const H = (x, z) => {
        const u = (x - x0) / S, v = (z - z0) / S;
        if (u < 0 || v < 0 || u > N - 1 || v > N - 1) return W.hoehe(x + cx0, z + cz0);
        const i = Math.min(N - 2, u | 0), j = Math.min(N - 2, v | 0), fu = u - i, fv = v - j, q = G[j * N + i], b = G[j * N + i + 1], c = G[(j + 1) * N + i], e = G[(j + 1) * N + i + 1];
        return q + (b - q) * fu + (c - q) * fv + (q - b - c + e) * fu * fv;
      };
      const kam = { pos: [k.cx - cx0, DREP[stufe], k.cz - cz0], pxProMeter: W.pxProMeter };
      // Teile höchstens STUECK Bytes: das Hochladen hat ein Budget je Bild, ein Teil ist die kleinste Einheit, die es verteilen kann
      const hm = G[(N >> 1) * N + (N >> 1)], kugel = [k.cx - cx0, hm + 15, k.cz - cz0, Math.hypot(KACHEL * 0.71 + 12, 28)]; // Kachel + Kronen-Überhang, bis 43 m hoch
      const ort = [cx0, 0, cz0, 0], vl = (g) => ({ pos: g.pos, nor: g.nor, idx: g.idx, attr: { uv: [g.uv, 2] } }), teile = [], trieb = { nah: K.triebGeometrie(a, true), fern: K.triebGeometrie(a, false) };
      let Gh, hr; const L = { sprossA: d.sprossFlaeche, flaeche: 0, soll: 0 }, hb = {};
      const neuHolz = () => { Gh = { pos: new K.Puffer(Float32Array, 1 << 18), nor: new K.Puffer(Float32Array, 1 << 18), uv: new K.Puffer(Float32Array, 1 << 17), holz: new K.Puffer(Float32Array, 1 << 18), idx: new K.Puffer(Uint32Array, 1 << 19), dreiecke: 0 }; hr = new K.Puffer(Float32Array, 1 << 16); };
      const neuLaub = (w) => { L[w] = { m: new K.Puffer(Float32Array, 1 << 16), info: new K.Puffer(Float32Array, 1 << 14) }; hb[w] = new K.Puffer(Float32Array, 1 << 12); };
      const gibHolz = () => { if (Gh.idx.n) { const st4 = Gh.holz.a, nv = Gh.holz.n / 4, art = new Float32Array(nv); for (let v = 0; v < nv; v++) art[v] = st4[v * 4 + 3]; teile.push({ art: 'netz', stoff: 'hainHolz', ort, kugel, pos: Gh.pos.fertig(), nor: Gh.nor.fertig(), idx: Gh.idx.fertig(), attr: { holz: [art, 1], hrel: [hr.fertig(), 1] } }); } neuHolz(); }; // vom Holz-Vierer liest der Stoff nur w (steht/liegt)
      const gibLaub = (w) => { const n = L[w].m.n / 16; if (n) teile.push({ art: 'instanzen', stoff: 'hainLaub', ort, kugel, vorlage: vl(trieb[w]), matrizen: L[w].m.fertig(), n, inst: { blatt: [L[w].info.fertig(), 4], hheb: [hb[w].fertig(), 1] } }); neuLaub(w); };
      const voll = () => { if (Gh.pos.n / 3 > STUECK / 56) gibHolz(); for (const w of ['nah', 'fern']) if (L[w].m.n / 16 > STUECK / 84) gibLaub(w); };
      neuHolz(); neuLaub('nah'); neuLaub('fern');
      let n = 0;
      // Schicht 1–2: Gerüst und Haut — im Fuß-Rahmen gebaut (der Kern rechnet b.h, b.hcb als Längen über dem Fuß), dann auf W gestellt
      for (const b of st.baeume) {
        if (!drin(b.x, b.z)) continue;
        if (K.hash2(b.saat, 17, 3) > vorkommen(W.boden.ort(b.x + cx0, b.z + cz0))) continue; // das Ortsgesetz des Bodens lichtet den Bestand
        b.boden = 0; voll(); const fuss = H(b.x, b.z), v0 = Gh.pos.n / 3, n0 = L.nah.m.n / 16, f0 = L.fern.m.n / 16;
        K.baum(b, a, kam, Gh, L, null);
        for (let v = v0; v < Gh.pos.n / 3; v++) { p1(hr, Gh.pos.a[v * 3 + 1]); Gh.pos.a[v * 3 + 1] += fuss; }
        for (let v = n0; v < L.nah.m.n / 16; v++) { p1(hb.nah, fuss); L.nah.m.a[v * 16 + 13] += fuss; }
        for (let v = f0; v < L.fern.m.n / 16; v++) { p1(hb.fern, fuss); L.fern.m.a[v * 16 + 13] += fuss; }
        if (++n % 2 === 0) yield;
      }
      // Schicht 3: liegendes Totholz (Stämme, mit Zerfall gesackt) — der Takt von build(), auf W.hoehe
      const r = K.zufall((p.saat ^ 0x9e3779b9 ^ zellSaat(p.saat, k.i, k.j)) >>> 0);
      const hrelVon = (v0) => { for (let v = v0; v < Gh.pos.n / 3; v++) p1(hr, Gh.pos.a[v * 3 + 1] - H(Gh.pos.a[v * 3], Gh.pos.a[v * 3 + 2])); };
      for (const s of st.staemme) {
        if (!drin(s.x, s.z)) continue;
        voll(); const R = s.D / 200, m = Math.max(3, Math.ceil(s.L / 0.5)), pts = [], rad = [], v0 = Gh.pos.n / 3;
        for (let i = 0; i <= m; i++) {
          const t = i / m - 0.5, x = s.x + Math.cos(s.w) * t * s.L, z = s.z + Math.sin(s.w) * t * s.L;
          const rr = R * (1 - 0.35 * (t + 0.5)) * (1 - 0.25 * s.zerfall);
          pts.push([x, H(x, z) + rr * (0.75 - 0.3 * s.zerfall), z]); rad.push(rr);
        }
        const dist = Math.max(Math.hypot(s.x - kam.pos[0], s.z - kam.pos[2]), NAH[stufe]);
        K.roehre(Gh, pts, rad, Math.max(4, Math.min(20, Math.round(6.283 * R * kam.pxProMeter / Math.max(2, dist) / 5))), [0, r(), 0, 2 + s.zerfall * 0.9],
          (i, th) => 1 - s.zerfall * 0.18 * Math.max(0, Math.sin(th)) + 0.04 * Math.sin(th * 5 + i));
        hrelVon(v0);
      }
      // Reisig: Feinholz 0,3–1 Stück je m² (Harmon 1986) — nur in der Nähe, wo es Pixel trifft (Stufe 0, wie bis 40 m im Kern)
      if (stufe === 0) {
        for (let i = 0, nR = Math.round(REISIG * KACHEL * KACHEL); i < nR; i++) {
          voll(); const v0 = Gh.pos.n / 3;
          const x = x0 + r() * KACHEL, z = z0 + r() * KACHEL, len = 0.5 + 3.5 * Math.pow(r(), 2), rr = 0.008 + 0.04 * r() * r();
          let rich = r() * 6.283, q = [x, 0, z]; const pts = [], rad = [], m = Math.max(2, Math.ceil(len / 0.2));
          for (let j = 0; j <= m; j++) { pts.push([q[0], H(q[0], q[2]) + rr * 0.8, q[2]]); rad.push(rr * (1 - 0.5 * j / m)); rich += K.gauss(r) * 0.25; q = [q[0] + Math.cos(rich) * len / m, 0, q[2] + Math.sin(rich) * len / m]; }
          K.roehre(Gh, pts, rad, 3, [3, r(), 0, 2.6], null); hrelVon(v0);
        }
      }
      yield;
      // Schicht 4: der Boden der Kachel — das 2-m-Raster selbst, Normalen aus W
      const bp = new Float32Array(N * N * 3), bn = new Float32Array(N * N * 3), bi = new Uint32Array((N - 1) * (N - 1) * 6);
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const q = j * N + i, hx = G[j * N + Math.min(N - 1, i + 1)] - G[j * N + Math.max(0, i - 1)], hz = G[Math.min(N - 1, j + 1) * N + i] - G[Math.max(0, j - 1) * N + i];
        const sx = (Math.min(N - 1, i + 1) - Math.max(0, i - 1)) * S, sz = (Math.min(N - 1, j + 1) - Math.max(0, j - 1)) * S, nn = K.norm([-hx / sx, 1, -hz / sz]);
        bp[q * 3] = x0 + i * S; bp[q * 3 + 1] = G[q]; bp[q * 3 + 2] = z0 + j * S; bn[q * 3] = nn[0]; bn[q * 3 + 1] = nn[1]; bn[q * 3 + 2] = nn[2];
      }
      let o = 0; for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) { const q = j * N + i; bi[o++] = q; bi[o++] = q + N; bi[o++] = q + 1; bi[o++] = q + 1; bi[o++] = q + N; bi[o++] = q + N + 1; }
      teile.push({ art: 'netz', stoff: 'hainBoden', ort, kugel, pos: bp, nor: bn, idx: bi, attr: { hrel: [new Float32Array(N * N), 1] } });
      gibHolz(); gibLaub('nah'); gibLaub('fern');
      yield teile;
    },
    // Schicht 5: Streu — die oberste Blattlage, 1,3 Lagen Deckung, rund ums Auge bis 5 m (der Blick nach unten trifft Streu, nicht nackten Boden), im Blick bis 16 m (danach trägt der Boden die Fläche).
    // Jede 4-m-Zelle legt ihre Blätter aus ihrer Saat: wandert das Raster, bleibt jedes Blatt liegen, wo es lag.
    *streu(K, p, k, W) {
      const d = K.derive(p), a = d.art, dichte = STREU_DECKUNG / (a.blattA * 0.8), nZ = Math.round(dichte * ZELLE * ZELLE);
      let S, hh; const teile = [], g = K.streuGeometrie(a), vor = { pos: g.pos, nor: g.nor, idx: g.idx, attr: { uv: [g.uv, 2] } };
      const neu = () => { S = { m: new K.Puffer(Float32Array, 1 << 20), info: new K.Puffer(Float32Array, 1 << 18) }; hh = new K.Puffer(Float32Array, 1 << 18); };
      const gib = () => { const n = S.m.n / 16; if (n) teile.push({ art: 'instanzen', stoff: 'hainStreu', ort: [0, 0, 0, 0], kugel: [p.ox, W.hoehe(p.ox, p.oz), p.oz, 19], vorlage: vor, matrizen: S.m.fertig(), n, inst: { blatt: [S.info.fertig(), 4], hheb: [hh.fertig(), 1] } }); neu(); };
      neu();
      const ox = p.ox, oz = p.oz, r0 = 5, r1 = 16, ci0 = Math.floor((ox - r1) / ZELLE), ci1 = Math.floor((ox + r1) / ZELLE), cj0 = Math.floor((oz - r1) / ZELLE), cj1 = Math.floor((oz + r1) / ZELLE);
      const im = (x, z) => { const dx = x - ox, dz = z - oz, dd = Math.hypot(dx, dz); if (dd > r1) return false; if (dd < r0) return true; const w = Math.atan2(dx, -dz) - p.gier; return Math.abs(Math.atan2(Math.sin(w), Math.cos(w))) < p.halb; };
      // EIN Grund: die Streu liegt auf DERSELBEN Fläche wie der Boden des Hains (W.grund, hier mit Gedächtnis der Gitterpunkte) — nicht auf einer Ebene je Zelle, die im Buckel unter dem Boden verschwindet
      const Gm = new Map(), gh = (i, j) => { const q = i * 1e6 + j; let v = Gm.get(q); if (v === undefined) { v = W.hoehe(i * 2, j * 2); Gm.set(q, v); } return v; };
      const Hs = (x, z) => { const u = x / 2, v = z / 2, i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, q = gh(i, j), b = gh(i + 1, j), c = gh(i, j + 1), e = gh(i + 1, j + 1); return q + (b - q) * fu + (c - q) * fv + (q - b - c + e) * fu * fv; };
      let z = 0;
      for (let ci = ci0; ci <= ci1; ci++) for (let cj = cj0; cj <= cj1; cj++) {
        const ex = (ci + 0.5) * ZELLE, ez = (cj + 0.5) * ZELLE, de = Math.hypot(ex - ox, ez - oz);
        if (de > r1 + 3 || (de > 3 && !im(ex + Math.sign(ox - ex) * Math.min(2.8, Math.abs(ox - ex)), ez + Math.sign(oz - ez) * Math.min(2.8, Math.abs(oz - ez))) && !im(ex, ez))) { /* Zelle sicher außerhalb? prüfe die Ecken */
          let eine = false; for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (im(ci * ZELLE + u * ZELLE, cj * ZELLE + v * ZELLE)) eine = true;
          if (!eine) continue;
        }
        if (S.m.n / 16 > STUECK / 84) gib();
        const r = K.zufall(zellSaat(p.saat, ci, cj));
        for (let i = 0; i < nZ; i++) {
          const x = ci * ZELLE + r() * ZELLE, zz = cj * ZELLE + r() * ZELLE, h = Hs(x, zz), y = h + 0.004 + r() * 0.012;
          const yw = r() * 6.283, kp = K.gauss(r) * 0.25, s = 0.85 + 0.35 * r() * (r() < 0.5 ? 1 : -0.4);
          const ax = K.norm([Math.cos(yw), kp * 0.5, Math.sin(yw)]), up0 = K.norm([K.gauss(r) * 0.2, 1, K.gauss(r) * 0.2]), zv = K.norm(K.kreuz(ax, up0)), yv = K.kreuz(zv, ax);
          const i1 = r(), i2 = r();
          if (!im(x, zz)) continue;
          S.m.p4(ax[0] * s, ax[1] * s, ax[2] * s, 0); S.m.p4(yv[0] * s, yv[1] * s, yv[2] * s, 0); S.m.p4(zv[0] * s, zv[1] * s, zv[2] * s, 0); S.m.p4(x, y, zz, 1);
          S.info.p4(i1, i2, Math.hypot(x - ox, zz - oz), 0); p1(hh, h);
        }
        if (++z % 6 === 0) yield;
      }
      gib(); yield teile;
    },
    // Stoffe, Licht und Luft des Entwurfs — WORTGLEICH; der Rahmen des Kerns ist die Welt (x, z) mit der Höhe über W (hrel/hheb)
    stoff(THREE, T, W, p0, K, U) {
      const { Fn, float, vec2, vec3, uniform, attribute, positionWorld, normalWorld, cameraPosition, mix, smoothstep, clamp, exp, max, dot, normalize, mx_noise_float, mx_fractal_noise_float, uv, abs, step, dFdx, dFdy, cross, sign, transformNormalToView } = T;
      const D = K.derive(p0);
      const uLai = uniform(D.lai), uK = uniform(D.art.kExt), uOben = uniform(D.kroneOben), uUnten = uniform(D.kroneUnten);
      const uSonne = uniform(new THREE.Vector3(...D.sonne)), uFleck = uniform(D.sonnenFleck), uDirekt = uniform(1 - p0.bewoelkung), uVerf = uniform(p0.doy - D.art.verfaerbDoy);
      const uHimmel = uniform(new THREE.Color(0.86, 0.93, 0.80)), uDachLicht = uniform(new THREE.Color(0.74, 0.84, 0.56));
      const lichtUnterDach = (y) => exp(uK.mul(uLai).mul(clamp(uOben.sub(y).div(uOben.sub(uUnten)), 0, 1)).negate());
      const sonnenFleck = (pw, tiefe) => {
        const proj = pw.xz.sub(uSonne.xz.mul(pw.y.div(uSonne.y)));
        const n = mx_fractal_noise_float(vec3(proj.x.mul(0.35), proj.y.mul(0.35), 0.5), 3, 2.0, 0.55).mul(0.5).add(0.5);
        const schwelle = float(1).sub(uFleck.pow(tiefe).mul(2.2));
        return smoothstep(schwelle, schwelle.add(0.04), n);
      };
      U.hainLicht = { sonne: uSonne, direkt: uDirekt, fleck: (pw, y) => sonnenFleck(vec3(pw.x, y, pw.z), float(1)) }; // für jeden Stoff unter dem Dach des Hains
      const tiefeIn = (y) => clamp(uOben.sub(y).div(uOben.sub(uUnten)), 0, 1);
      const lokal = (y) => vec3(positionWorld.x, y, positionWorld.z);
      // Rinde
      const holzW = attribute('holz', 'float'), hrel = attribute('hrel', 'float'), plH = lokal(hrel);
      const rindeFarbe = Fn(() => {
        const pw = plH, n = normalWorld, st = holzW;
        const fein = mx_fractal_noise_float(pw.mul(vec3(2.2, 0.7, 2.2)), 4, 2.1, 0.55), grob = mx_noise_float(pw.mul(vec3(0.5, 0.15, 0.5)));
        const grau = mix(vec3(0.19, 0.20, 0.185), vec3(0.29, 0.30, 0.28), fein.mul(0.5).add(0.5));
        const wetter = dot(n.xz, vec2(-0.85, 0.5)).mul(0.5).add(0.5), yb = pw.y;
        const algen = smoothstep(0.2, 0.7, wetter.mul(0.55).add(grob.mul(0.35)).add(0.42).sub(yb.mul(0.010)));
        let c = mix(grau, mix(vec3(0.075, 0.115, 0.045), vec3(0.15, 0.20, 0.085), fein.mul(0.5).add(0.5)), algen.mul(0.9));
        c = mix(c, vec3(0.05, 0.075, 0.035), smoothstep(0.15, 0.55, mx_noise_float(vec3(pw.x.mul(7.0), pw.y.mul(0.25), pw.z.mul(7.0)))).mul(0.55));
        const fussMoos = smoothstep(1.4, 0.1, yb).mul(smoothstep(-0.2, 0.5, fein.add(wetter.mul(0.7)).add(grob.mul(0.4))));
        const oberMoos = smoothstep(0.35, 0.85, n.y).mul(smoothstep(1.5, 2.2, st)).mul(smoothstep(-0.2, 0.3, fein));
        const moosF = mix(vec3(0.05, 0.085, 0.015), vec3(0.11, 0.16, 0.03), mx_noise_float(pw.mul(9.0)).mul(0.5).add(0.5));
        c = mix(c, moosF, clamp(max(fussMoos, oberMoos), 0, 1));
        const steht = step(0.5, st).mul(step(st, 1.5)), liegt = step(1.5, st);
        const holzF = mix(vec3(0.30, 0.28, 0.23), vec3(0.50, 0.47, 0.40), mx_noise_float(pw.mul(vec3(1.5, 6.0, 1.5))).mul(0.5).add(0.5));
        c = mix(c, holzF, smoothstep(-0.1, 0.2, fein.add(grob.mul(0.5))).mul(steht).mul(0.85));
        const moder = mix(vec3(0.10, 0.075, 0.05), vec3(0.17, 0.14, 0.10), fein.mul(0.5).add(0.5));
        return mix(c, mix(moder, moosF, smoothstep(-0.2, 0.5, n.y.add(fein.mul(0.6)))), liegt.mul(0.9));
      });
      const relief = (pw) => {
        const quer = mx_noise_float(pw.mul(vec3(3.0, 26.0, 3.0))).mul(0.35), fleck = mx_fractal_noise_float(pw.mul(vec3(9.0, 5.0, 9.0)), 3, 2.0, 0.5).mul(0.5);
        const lenti = smoothstep(0.55, 0.8, mx_noise_float(pw.mul(vec3(40.0, 120.0, 40.0)))).mul(0.25);
        const moder = step(1.5, holzW).mul(mx_fractal_noise_float(pw.mul(6.0), 3, 2.0, 0.6)).mul(1.5);
        return quer.add(fleck).add(lenti).add(moder).mul(0.012);
      };
      const hainHolz = new THREE.MeshStandardNodeMaterial({ roughness: 0.82, metalness: 0 });
      hainHolz.colorNode = rindeFarbe();
      hainHolz.normalNode = Fn(() => {
        const pw = positionWorld, n = normalWorld, h = relief(plH);
        const dpx = dFdx(pw), dpy = dFdy(pw), r1 = cross(dpy, n), r2 = cross(n, dpx), det = dot(dpx, r1);
        const grad = sign(det).mul(dFdx(h).mul(r1).add(dFdy(h).mul(r2)));
        return transformNormalToView(normalize(abs(det).mul(n).sub(grad)));
      })();
      hainHolz.roughnessNode = float(0.85);
      hainHolz.aoNode = lichtUnterDach(hrel).mul(smoothstep(-0.3, 0.6, hrel).mul(0.5).add(0.5));
      hainHolz.emissiveNode = rindeFarbe().mul(max(dot(normalWorld, uSonne), 0)).mul(sonnenFleck(plH, tiefeIn(hrel))).mul(uDirekt).mul(5.0);
      // Boden
      const plB = lokal(hrel);
      const bodenFarbe = Fn(() => {
        const pw = plB;
        const a = mx_fractal_noise_float(vec3(pw.x.mul(0.9), pw.z.mul(0.9), 0.3), 4, 2.0, 0.55), b = mx_noise_float(vec3(pw.x.mul(7.0), pw.z.mul(7.0), 1.7));
        let c = mix(vec3(0.27, 0.13, 0.06), vec3(0.40, 0.21, 0.09), a.mul(0.5).add(0.5).add(b.mul(0.15)));
        c = mix(c, vec3(0.16, 0.08, 0.04), smoothstep(0.2, 0.55, mx_noise_float(vec3(pw.x.mul(0.18), pw.z.mul(0.18), 4.0))).mul(0.5));
        const moos = smoothstep(0.55, 0.75, mx_fractal_noise_float(vec3(pw.x.mul(0.45), pw.z.mul(0.45), 9.0), 3, 2.0, 0.5).mul(0.5).add(0.5));
        return mix(c, vec3(0.06, 0.10, 0.02), moos.mul(0.85));
      });
      const hainBoden = new THREE.MeshStandardNodeMaterial({ roughness: 0.92, metalness: 0 });
      hainBoden.colorNode = bodenFarbe(); hainBoden.aoNode = lichtUnterDach(hrel.add(0.5));
      hainBoden.emissiveNode = bodenFarbe().mul(max(dot(normalWorld, uSonne), 0)).mul(sonnenFleck(plB, float(1))).mul(uDirekt).mul(5.0);
      // derselbe Grund wie der Sockel-Boden (W.hoehe): der Hain-Boden gewinnt den Gleichstand in der Tiefe, ohne gehoben zu werden
      hainBoden.polygonOffset = true; hainBoden.polygonOffsetFactor = -1; hainBoden.polygonOffsetUnits = -4;
      // Laub
      const blattA = attribute('blatt', 'vec4'), hheb = attribute('hheb', 'float'), yI = positionWorld.y.sub(hheb), plI = lokal(yI);
      const laubFarbe = Fn(() => {
        const s = clamp(uVerf.sub(blattA.x).div(7.0).add(0.6), 0, 2.2);
        const c = mix(mix(vec3(0.09, 0.20, 0.02), vec3(0.16, 0.29, 0.035), blattA.z), vec3(0.42, 0.33, 0.03), smoothstep(0.0, 1.0, s));
        return mix(c, vec3(0.30, 0.11, 0.025), smoothstep(1.0, 2.0, s));
      });
      const hainLaub = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide, roughness: 0.6, metalness: 0 });
      hainLaub.colorNode = laubFarbe();
      const lichtL = lichtUnterDach(yI).mul(exp(float(1).sub(blattA.y).mul(-1.6)));
      hainLaub.aoNode = lichtL;
      hainLaub.emissiveNode = Fn(() => {
        const v = normalize(positionWorld.sub(cameraPosition)), gegen = smoothstep(-0.05, 0.7, v.y);
        const sonne = max(dot(v, uSonne), 0).pow(3).mul(uDirekt).mul(sonnenFleck(plI, tiefeIn(yI)));
        return laubFarbe().mul(vec3(1.6, 1.9, 0.9)).mul(gegen.mul(3.2).add(sonne.mul(6.0))).mul(lichtL);
      })();
      // Streu
      const streuFarbe = Fn(() => {
        const c = mix(vec3(0.28, 0.13, 0.055), vec3(0.50, 0.26, 0.10), blattA.x);
        const alt = mix(c, vec3(0.13, 0.07, 0.035), smoothstep(0.75, 1.0, blattA.y));
        return mix(alt, alt.mul(0.7), smoothstep(0.35, 0.5, abs(uv().x.sub(0.5))));
      });
      const hainStreu = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide, roughness: 0.75, metalness: 0 });
      hainStreu.colorNode = streuFarbe(); hainStreu.aoNode = lichtUnterDach(yI.add(0.5));
      hainStreu.emissiveNode = streuFarbe().mul(max(dot(normalWorld, uSonne), 0)).mul(sonnenFleck(plI, float(1))).mul(uDirekt).mul(5.0);
      // Licht: der Himmel des Sockels (die Halbkugel des Entwurfs) — die Sonne trägt der Stoff als Flecken, darum nur der Himmel
      const nurHimmel = T.lights([U.LICHT.himmel]);
      for (const m of [hainHolz, hainBoden, hainLaub, hainStreu]) m.lightsNode = nurHimmel;
      // wo der Zerfall seinen Krümelboden trägt, schweigt der Boden des Hains (EIN Boden je Punkt); die Streu weicht nur unter dem Leib
      hainBoden.maskNode = U.ausserInsel(positionWorld, float(0.97));
      hainStreu.maskNode = U.ausserInsel(positionWorld, float(0.45));
      // Luft des Bestands: Luftlicht = das unter dem Dach ankommende Licht, Koschmieder mit V des Kerns
      const uBeta = uniform(D.beta), yF = positionWorld.y.sub(U.uFussY);
      const luftBei = (y) => mix(uDachLicht, uHimmel, lichtUnterDach(y)).mul(lichtUnterDach(y).mul(0.6).add(0.4)).mul(0.6);
      const luft = {
        farbe: luftBei(yF), anteil: float(1).sub(exp(uBeta.mul(positionWorld.sub(cameraPosition).length()).negate())),
        himmel: (dir) => mix(luftBei(float(4.0)), vec3(0.95, 0.98, 0.93), smoothstep(0.02, 0.45, dir.y)),
      };
      const stimme = (p1) => {
        const d1 = K.derive(p1); uSonne.value.set(...d1.sonne); uFleck.value = d1.sonnenFleck; uDirekt.value = 1 - p1.bewoelkung;
        U.dachHain = { himmel: Math.exp(-d1.art.kExt * d1.lai), sonne: d1.transmission };
        uVerf.value = p1.doy - d1.art.verfaerbDoy; uLai.value = d1.lai; uK.value = d1.art.kExt; uOben.value = d1.kroneOben; uUnten.value = d1.kroneUnten; uBeta.value = d1.beta;
      };
      return { stoffe: { hainHolz, hainBoden, hainLaub, hainStreu }, luft, stimme };
    },
  };
});
