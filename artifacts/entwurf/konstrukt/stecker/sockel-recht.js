// Was der Sockel jedem Gesetz gibt: Ort (Boden + Suche), Uhr, Licht (Sonne), Luft (Sichtweite), Klima am Ort, Geschichte.
// Alles eine Funktion der Adresse; der Boden ist selbst ein gestecktes Gesetz (Rolle „boden“).
(function (w, f) { const s = f(); if (typeof module === 'object' && module.exports) module.exports = s; else w.SOCKEL_RECHT = s; })(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const glatt = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const WALD_ARTEN = ['buche', 'eiche', 'fichte', 'kiefer'];
  function welt(B, boden, adr, alt) {
    const p = boden.bauteil.eingang(boden.K, adr), d = boden.K.derive(p), K = boden.K;
    const W = { adr, p, d, K, t: B.weltStunde(adr) };
    // Höhenstufe der Buche: wärmster Monat ≥ 13 °C (Ellenberg 1996: Buchenwälder enden, wo das Juli-Mittel unter 13–14 °C fällt)
    W.warm = (h) => glatt(12.2, 13.8, K.temperatur(p, p.tWaermsterTag, h));
    W.hoehe = (x, z, s) => d.hoehe(x, z, s || 0.5);
    // EIN Grund: die Fläche, auf der alles steht und liegt (Boden des Hains, Streu, Leib) — W.hoehe auf dem 2-m-Gitter, bilinear
    W.grund = (x, z) => { const u = x / 2, v = z / 2, i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, q = W.hoehe(i * 2, j * 2), b = W.hoehe(i * 2 + 2, j * 2), c = W.hoehe(i * 2, j * 2 + 2), e = W.hoehe(i * 2 + 2, j * 2 + 2); return q + (b - q) * fu + (c - q) * fv + (q - b - c + e) * fu * fv; };
    W.boden = { hoehe: W.hoehe, ort: (x, z) => { const o = d.ortInfo(x, z, 1); o.warm = W.warm(o.h); return o; } };
    // Klima am Ort zur Stunde: Tagesmittel aus dem Klima-Gesetz + Tagesgang (Maximum 15 h)
    W.temperatur = (x, z) => K.temperatur(p, adr.tagImJahr, W.hoehe(x, z)) + 0.5 * p.tagesSpanne * Math.cos(2 * Math.PI * (adr.stunde - 15) / 24);
    W.sonne = d.sonne; W.sonnenRichtung = d.sonnenRichtung; W.sonnenFarbe = d.sonnenFarbe; W.sichtweite = p.sichtweite;
    W.pxProMeter = 960 / (2 * Math.tan((adr.fov || 38) * Math.PI / 360));
    // Ort: fest, Ursprung oder gesucht — der Wunsch folgt der Art des Ziels
    const wunsch = WALD_ARTEN.includes(adr.art) ? (o) => o.wald * o.warm : (adr.art === 'tanne' || adr.art === 'hemlock') ? (o) => o.wald * (1 - o.warm) : null;
    W.ziel = B.findeOrt(W.boden, adr, adr.hoeheUeberMeer != null || adr.hang != null ? wunsch : null);
    W.ziel.h = W.hoehe(W.ziel.x, W.ziel.z);
    // Geschichte: bleibt über Sprünge; die Adresse trägt sie als „alter“ (Stunden seit dem Ereignis am Ziel)
    W.geschichte = alt ? alt.geschichte : new B.Geschichte();
    const yaw = ((adr.gier || 0) - p.blickAz) * Math.PI / 180, vor = [Math.sin(yaw), -Math.cos(yaw)];
    const abst = adr.naehe > 0 ? 0 : 4.0; // steht das Auge am Ziel, liegt das Ereignis 4 m vor ihm
    W.ereignisOrt = [W.ziel.x + vor[0] * abst, W.ziel.z + vor[1] * abst];
    if (adr.alter != null && adr.alter >= 0 && String(adr.typ).includes('zerfall')) {
      const nah = W.geschichte.e.find(e => e.art === 'tod' && Math.hypot(e.ort[0] - W.ereignisOrt[0], e.ort[1] - W.ereignisOrt[1]) < 30);
      if (!nah) W.geschichte.ereignis(W.t - adr.alter, 'tod', W.ereignisOrt.slice(), { art: 'sus scrofa', saat: (adr.saat * 7919 + 4242) >>> 0 });
    }
    // Auge: am Ziel (naehe 0) oder naehe m vor dem Ereignis, Blick darauf
    if (adr.naehe > 0) {
      const ex = W.ereignisOrt[0] - vor[0] * adr.naehe, ez = W.ereignisOrt[1] - vor[1] * adr.naehe;
      W.auge = { x: ex, z: ez, y: W.hoehe(ex, ez, 0.05) + adr.augHoehe, ziel: [W.ereignisOrt[0], W.hoehe(W.ereignisOrt[0], W.ereignisOrt[1], 0.05) + 0.03, W.ereignisOrt[1]] };
    } else W.auge = { x: W.ziel.x, z: W.ziel.z, y: W.hoehe(W.ziel.x, W.ziel.z, 0.05) + adr.augHoehe, yaw, nick: (adr.nick || 0) * Math.PI / 180 };
    return W;
  }
  return { welt, WALD_ARTEN, glatt };
});
