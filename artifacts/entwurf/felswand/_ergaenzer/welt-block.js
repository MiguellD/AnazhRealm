// WELT-ANFANG
// =====================================================================================================
//  DIE FELSWAND IN DER WELT — der Block des Ergänzers (Glied 3, artifacts/meister-1512/ergaenzer.md, 16.12.). Der Block des Entwerfers
//  oben bleibt byte-gleich. Die Wand ist GELÄNDE: sie steht, wo der Hang der Welt Fels trägt (gelaende-core `wildnisY`: mess.hang ≥
//  tan 20°, voll ab tan 30°, `WAND_KOERPER`) und trägt das Gestein ihres Orts (gelaende-core `felsGeologie` ← `ortGestein` aus der
//  Kruste von planet-core `planetPunkt`). Die Bindung LIEST Ort, Klima, Zeit und Uhr aus den Büchern der Welt; was die Welt nicht gibt
//  (die Höhe der zusammenhängenden Steilstufe), steht als `fund` und wird bis dahin rein aus Saat und Gestein abgeleitet.
//  Drei Gesetze des Kerns überschreibt der Block (UEBERSCHRIEBEN): den Jahresgang der Luft (derive, ohne Meeresdämpfung: −4,6 °C
//  im Januar am Brandungsfuß von Cornwall statt +7,4 °C — die rosa Wand von 10-winter war Schnee unter roter Abendsonne), das
//  Nähe-Gesetz der fernen Fläche (build: der 120-m-Deckel band sie an die Welt) und das Band der Banklänge bei kleinem μ (lehren).
//  Neu ist `feld`: die Höhe des Bodens aus DEMSELBEN Gelände-Gesetz, das build abtastet (gelaende → spalte → fels/decke).
// =====================================================================================================
const KERN = { PARAMETER, GESTEIN, szene, voll, derive, gelaende, build, lehren, zeichne, STUFEN, stufeVon, BAU_PX };
const WELT = (() => {
  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  const BUDGET = 1.4e6; // Dreiecke der Wand in der Welt-Stufe (nurWerk): die Welt trägt davon einen Bruchteil ihres Bilds
  // ---------- derive: der Jahresgang mit Meeresdämpfung ----------
  // Der Kern setzt die halbe Jahresspanne 4 + 0,2·|φ| K — die Spanne des Kontinents an jeder Küste (Cornwall: 14,2 K, also −4,6 °C im
  // Januar am Brandungsfuß, Schnee 0,87). Conrad 1946: Kontinentalität K = 1,7·A/sin φ − 14 (A = Jahresspanne); umgestellt
  // A = (K + 14)·sin φ / 1,7, K ≈ 0–10 an der Westküste, 30–40 in Mitteleuropa, bis 100 in Ostsibirien. Trägt die Welt Sommer und
  // Winter des Orts (planet-core `planetOrt` klima.sommer/winter), gelten sie; ohne die Welt die Küste K 5, das Inland K 35.
  // Prüfstein: Culdrose (Met Office, Normalwerte 1991–2020) Januar ≈ 7,4 °C, Juli ≈ 16,4 °C → halbe Spanne 4,5 K.
  const CONRAD = { kueste: 5, inland: 35 };
  function jahresGang(p, d) {
    if (Number.isFinite(p.tSommer) && Number.isFinite(p.tWinter)) {
      // die Welt gibt die Luft des Orts heute; die Epoche kühlt und senkt das Meer (Fuß höher über dem Spiegel) wie im Kern
      const mitte = 0.5 * (p.tSommer + p.tWinter) - d.kalt - (6.5 * (d.hoeheEff - p.hoeheUeberMeer)) / 1000;
      return { mitte, halb: Math.max(0, 0.5 * (p.tSommer - p.tWinter)), K: NaN };
    }
    const K = d.meer ? CONRAD.kueste : CONRAD.inland;
    return { mitte: d.tJahr, halb: ((K + 14) * Math.abs(Math.sin(p.breite * RAD))) / 3.4, K };
  }
  function derive(p) {
    p = voll(p);
    const d = KERN.derive(p);
    if (d.mars) return d;
    const j = jahresGang(p, d), sud = p.breite < 0 ? -1 : 1;
    // die Zeilen 159–166 und 177 des Kerns, mit der Spanne des Orts statt 4 + 0,2·|φ|
    d.tJahr = j.mitte; d.jahrHalb = j.halb; d.kontinent = j.K;
    d.tJetzt = d.tJahr + sud * j.halb * Math.cos((2 * Math.PI * (p.tagImJahr - 200)) / 365); d.tSommer = d.tJahr + j.halb;
    d.schnee = Math.min(1, stufe(3.5, -2.5, d.tJetzt) * (0.35 + 0.65 * p.feuchte) + 0.8 * stufe(-5, -11, d.tJahr));
    d.frost = Math.exp(-Math.pow((d.tJahr + 3) / 6, 2));
    d.gras = stufe(2, 8, d.tSommer) * Math.sqrt(p.feuchte) * (1 - 0.6 * d.schnee);
    d.gruen = d.gras * (0.55 + 0.45 * Math.cos((2 * Math.PI * (p.tagImJahr - 170)) / 365) * sud);
    d.flechte = p.feuchte * stufe(-14, 2, d.tJahr) * (1 - Math.exp(-p.alter / 250));
    const raeumt = d.meer ? 0.12 : 1;
    d.schuttHoehe = Math.min(0.7, (0.05 + 0.42 * p.abtrag + 0.22 * d.frost + 0.1 * Math.min(1, p.alter / 8000)) * raeumt) * d.hoehe;
    return d;
  }
  // ---------- feld: der Boden der Welt aus DEMSELBEN Gesetz, das build abtastet ----------
  // Rahmen des Werks (Meter): x längs der Wand, z quer (die Schauseite blickt nach −z), y über dem mittleren Meer (Fuß d.yFuss).
  // Das Gelände des Kerns ist ein Höhenfeld (gelaende: spalte(x).fels(z) ist eindeutig, y1…y3 über smin): KEIN Überhang im Maß
  // des Felds — was vorsteht (die harte Bank, ≤ vorHart 0,6 m, Ausbrüche), ist Körper (build), nie Boden. Darum keine Dichte.
  // out[0] Höhe der Oberfläche (Decke über Fels) · out[1] Fels nackt 0/1 · out[2] Schutt 0/1 · out[3] Boden 0…1 · out[4] Kies 0/1
  // out[5] Höhe des Felsens unter der Decke · out[6] Hang (tan) aus dem Fels · out[7] 0
  // GEDÄCHTNIS: das Gelände eines Satzes; sein Schlüssel trägt jede Ursache des Kerns und die Luft der Welt (wegwerfbar, nie falsch)
  let _gK = null, _gG = null;
  function gelaendeVon(p) {
    p = voll(p);
    let k = "";
    for (const q of PARAMETER) k += p[q.name] + ",";
    k += p.tSommer + "," + p.tWinter;
    if (k !== _gK) { const d = derive(p); _gG = { d, G: gelaende(p, d) }; _gK = k; }
    return _gG;
  }
  function feld(p, x, z, out) {
    out = out || new Float32Array(8);
    const { G } = gelaendeVon(p), sp = G.spalte(x), hb = sp.fels(z), hs = sp.decke(z, hb);
    const kies = G.kies, boden = G.boden, schutt = G.schutt;
    const e = 0.25, gx = (G.fels(x + e, z) - G.fels(x - e, z)) / (2 * e), gz = (sp.fels(z + e) - sp.fels(z - e)) / (2 * e);
    out[0] = hs; out[1] = hs - hb < 0.02 ? 1 : 0; out[2] = schutt; out[3] = boden; out[4] = kies; out[5] = hb; out[6] = Math.hypot(gx, gz); out[7] = 0;
    return out;
  }
  // ---------- die Stufen der Netze ohne Deckel ----------
  // Der Kern nennt sein Gesetz selbst (Z. 335): „Dreieckskante ≈ 4–9 px“ — seine Schwellen 8 · 20 · 56 · 170 geben aber 6–19 px in
  // Stufe 3 und 9–19 px (ohne Grenze nach oben) in Stufe 4: Granit- und Tafel-Blöcke trugen im Mittel 15–27 px am vollen Schirm
  // (lehren 2–14). Hier wählt jeder Block die kleinste Teilung n mit Kante = Größe/n ≤ 8 px am Bau-Schirm (die erste Schwelle des Kerns), ohne Deckel bis 72.
  const STUFEN = [1, 2, 4, 9, 18, 36, 72];
  function stufeVonW(px) { for (let s = 0; s < STUFEN.length - 1; s++) if (px <= 8 * STUFEN[s]) return s; return STUFEN.length - 1; }
// @@GETRAGEN@@
  // ---------- die Stufe nach Nähe im Budget ----------
  // Die Welt-Stufe (nurWerk) zeichnet Fels, Scharniere, Schutt, Kies und die Haut — Meer, Gras, Himmel und Licht trägt die Welt.
  // Über BUDGET sinkt der Schirm-Anteil pxS der Zellen (Kosten ∝ pxS², Rk ∝ pxS) bis ≤ BUDGET; der Umriss (die Fläche) bleibt auf dem
  // Raster des vollen Schirms. Die Kosten hängen am Schirm, nie an der Weltgröße.
  // Erst grob, dann EIN Bau: die Probe am Viertel-Schirm (pxS ¼) misst D¼; zwischen ¼ und ½ wachsen die Dreiecke höchstens linear
  // (gemessen D ∝ pxS^0,2…0,8 bei 10–25 m — Zellen und Umriss bleiben am vollen Schirm), also trifft pxS = ¼·0,97·BUDGET/D¼ den Bau
  // unter BUDGET — statt bis zu neun voller Baue (Felswand 25 m: drei, 3,9 s; 10 m: fünf, 14,4 s). Budget nach Miller 1968 / Nielsen
  // 1993: erster Bau ≤ 1 s, fein ≤ 10 s (welt-pruef); liegt der Treffer doch über BUDGET, senkt die Regel darunter nach.
  function bauWelt(p, naehe, nurWerk) {
    const s0 = 0.25;
    let s = nurWerk ? Math.min(1, (s0 * 0.97 * BUDGET) / Math.max(1, build(p, naehe, nurWerk, s0).zahl.dreiecke)) : 1;
    let b = build(p, naehe, nurWerk, s), baue = nurWerk ? 2 : 1;
    for (let i = 0; i < 8 && nurWerk && b.zahl.dreiecke > BUDGET; i++, baue++) {
      s *= Math.min(0.97, 0.97 * Math.sqrt(BUDGET / b.zahl.dreiecke));
      b = build(p, naehe, nurWerk, s);
    }
    b.zahl.pxS = s;
    b.zahl.baue = baue;
    return b;
  }
  // der Umriss eines Baus am Schirm 1920 × 1080 (Blick des Kerns): je Spalte die oberste Zeile, die Fels trägt (Fläche, Scharniere,
  // Körper als Hülle ihrer acht Ecken) — Meer nur mit mitMeer (die Bedeckung der Pixel-Lehre), Gras nie. → Float32Array(1920), NaN = kein Fels
  function umriss(b, mitMeer) {
    const K = b.blick, W = 1920, H = 1080, A = K.auge, Z = K.ziel;
    let fx = Z[0] - A[0], fy = Z[1] - A[1], fz = Z[2] - A[2]; const fl = Math.hypot(fx, fy, fz); fx /= fl; fy /= fl; fz /= fl;
    let rx = -fz, rz = fx; const rl = Math.hypot(rx, rz); rx /= rl; rz /= rl; const ux = -rz * fy, uy = rz * fx - rx * fz, uz = rx * fy;
    const f = H / 2 / Math.tan((K.fov * RAD) / 2), o = new Float32Array(W).fill(NaN);
    const pr = (x, y, z, q, k) => { const vx = x - A[0], vy = y - A[1], vz = z - A[2], t = vx * fx + vy * fy + vz * fz; if (t < 0.05) return false; q[k] = W / 2 + (f * (vx * rx + vz * rz)) / t; q[k + 1] = H / 2 - (f * (vx * ux + vy * uy + vz * uz)) / t; return true; };
    const kante = (u0, v0, u1, v1) => { if (u1 < u0) { let t = u0; u0 = u1; u1 = t; t = v0; v0 = v1; v1 = t; } const a = Math.max(0, Math.ceil(u0)), e = Math.min(W - 1, Math.floor(u1)); for (let u = a; u <= e; u++) { const v = u1 > u0 ? v0 + ((v1 - v0) * (u - u0)) / (u1 - u0) : Math.min(v0, v1); if (!(o[u] <= v)) o[u] = v; } };
    const q = new Float64Array(6), netz = (P, I) => { for (let t = 0; t < I.length; t += 3) { const a = I[t] * 3, c = I[t + 1] * 3, e = I[t + 2] * 3; if (pr(P[a], P[a + 1], P[a + 2], q, 0) && pr(P[c], P[c + 1], P[c + 2], q, 2) && pr(P[e], P[e + 1], P[e + 2], q, 4)) { kante(q[0], q[1], q[2], q[3]); kante(q[2], q[3], q[4], q[5]); kante(q[4], q[5], q[0], q[1]); } } };
    netz(b.schichten.flaeche.positionen, b.schichten.flaeche.indizes);
    if (mitMeer && b.schichten.meer) netz(b.schichten.meer.positionen, b.schichten.meer.indizes);
    if (b.schichten.scharniere.indizes.length) netz(b.schichten.scharniere.positionen, b.schichten.scharniere.indizes);
    const c = new Float64Array(16);
    for (const k of b.schichten.koerper) { const m = k.matrizen; for (let i = 0; i < k.zahl; i++) { const o16 = i * 16; let n = 0; for (let e = 0; e < 8; e++) { const sx = e & 1 ? 0.5 : -0.5, sy = e & 2 ? 0.5 : -0.5, sz = e & 4 ? 0.5 : -0.5; if (pr(m[o16 + 12] + sx * m[o16] + sy * m[o16 + 4] + sz * m[o16 + 8], m[o16 + 13] + sx * m[o16 + 1] + sy * m[o16 + 5] + sz * m[o16 + 9], m[o16 + 14] + sx * m[o16 + 2] + sy * m[o16 + 6] + sz * m[o16 + 10], c, 2 * n)) n++; } if (n < 8) continue; let u0 = 1e9, u1 = -1e9, v0 = 1e9; for (let e = 0; e < 8; e++) { u0 = Math.min(u0, c[2 * e]); u1 = Math.max(u1, c[2 * e]); v0 = Math.min(v0, c[2 * e + 1]); } kante(u0, v0, u1, v0); } }
    return o;
  }
  function kantenAnteil(b, p) {
    // Anteil der sichtbaren Wandfläche (Zellen 5 × 5 m in Längs-x und Höhe y), in denen eine KANTE liegt: ein Normalen-Sprung > 30° —
    // im Netz der Fläche (Dreiecke an einer Ecke, deren Normalen mehr als 30° auseinander stehen) oder ein Körper (Platte, Säule, Block:
    // seine Kanten sind 90°-Sprünge), dessen Mitte in der Zelle liegt und der im Schirm ≥ 2 px misst. Wand = Fläche mit Neigung > 45°.
    const K = b.blick, W = 1920, H = 1080, A = K.auge, Z = K.ziel, Fl = b.schichten.flaeche, P = Fl.positionen, I = Fl.indizes;
    let fx = Z[0] - A[0], fy = Z[1] - A[1], fz = Z[2] - A[2]; const fl = Math.hypot(fx, fy, fz); fx /= fl; fy /= fl; fz /= fl;
    let rx = -fz, rz = fx; const rl = Math.hypot(rx, rz); rx /= rl; rz /= rl; const ux = -rz * fy, uy = rz * fx - rx * fz, uz = rx * fy, foc = H / 2 / Math.tan((K.fov * RAD) / 2);
    const imBild = (x, y, z) => { const vx = x - A[0], vy = y - A[1], vz = z - A[2], t = vx * fx + vy * fy + vz * fz; if (t < 0.5) return 0; const u = W / 2 + (foc * (vx * rx + vz * rz)) / t, v = H / 2 - (foc * (vx * ux + vy * uy + vz * uz)) / t; return u >= 0 && u < W && v >= 0 && v < H ? t : 0; };
    const zelle = (x, y) => Math.floor(x / 5) * 100003 + Math.floor(y / 5), wand = new Set(), kante = new Set(), fuge = new Set(), sicht = new Set(), fo = new Float64Array(8);
    const nV = P.length / 3, nx = new Float32Array(I.length / 3), ny = new Float32Array(I.length / 3), nz = new Float32Array(I.length / 3), erst = new Int32Array(nV).fill(-1), weit = new Uint8Array(nV);
    for (let t = 0, j = 0; t < I.length; t += 3, j++) {
      const a = I[t] * 3, c = I[t + 1] * 3, e = I[t + 2] * 3, ax = P[c] - P[a], ay = P[c + 1] - P[a + 1], az = P[c + 2] - P[a + 2], bx = P[e] - P[a], by = P[e + 1] - P[a + 1], bz = P[e + 2] - P[a + 2];
      let qx = ay * bz - az * by, qy = az * bx - ax * bz, qz = ax * by - ay * bx; const ql = Math.hypot(qx, qy, qz); if (!(ql > 1e-12)) continue; qx /= ql; qy /= ql; qz /= ql; nx[j] = qx; ny[j] = qy; nz[j] = qz;
      for (const v of [I[t], I[t + 1], I[t + 2]]) { if (erst[v] < 0) erst[v] = j; else { const k = erst[v]; if (nx[k] * qx + ny[k] * qy + nz[k] * qz < Math.cos(30 * RAD)) weit[v] = 1; } }
    }
    for (let v = 0; v < nV; v++) { if (erst[v] < 0) continue; const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2]; if (Math.abs(ny[erst[v]]) > Math.cos(45 * RAD)) continue; const t = imBild(x, y, z); if (!t) continue; if (p) { feld(p, x, z, fo); if (!fo[1]) continue; } const c = zelle(x, y); wand.add(c); if (weit[v]) kante.add(c); if (p && (p.bankMedian * foc) / t >= 1.5) sicht.add(c); }
    for (const k of b.schichten.koerper) { const m = k.matrizen; for (let i = 0; i < k.zahl; i++) { const o = i * 16, x = m[o + 12], y = m[o + 13], z = m[o + 14], t = imBild(x, y, z); if (!t) continue; const g = Math.max(Math.hypot(m[o], m[o + 1], m[o + 2]), Math.hypot(m[o + 4], m[o + 5], m[o + 6])); if ((g * foc) / t < 2) continue; const c = zelle(x, y); if (wand.has(c)) { kante.add(c); fuge.add(c); } } }
    let n = 0; for (const c of kante) if (wand.has(c)) n++;
    let nf = 0; for (const c of fuge) if (wand.has(c)) nf++;
    return { anteil: wand.size ? n / wand.size : 0, fugen: wand.size ? nf / wand.size : 0, sicht: wand.size ? sicht.size / wand.size : 0, zellen: wand.size };
  }
  function umrissAbstand(a, b) {
    // je Spalte der Abstand der obersten Fels-Zeile, auf den Schirm geklemmt (über dem oberen Rand = Zeile 0); fehlt Fels nur in einer der
    // beiden Stufen, zählt die ganze Höhe (1080 px)
    const k = (v) => Math.min(1080, Math.max(0, v)), d = [];
    for (let u = 0; u < a.length; u++) { const A = a[u] === a[u], B = b[u] === b[u]; if (A && B) d.push(Math.abs(k(a[u]) - k(b[u]))); else if (A !== B) d.push(1080); }
    d.sort((x, y) => x - y); return { n: d.length, mittel: d.reduce((s, x) => s + x, 0) / Math.max(1, d.length), p95: d.length ? d[Math.floor(0.95 * (d.length - 1))] : 0 };
  }

  // ---------- die Größen der Welt ----------
  const GROESSEN = [
    { name: "gestein", achse: "Art", einheit: "Zeile + 1 der Tafel GESTEIN", werte: [1, 2, 3, 4, 5, 6, 7], wert: 1, buch: "gelaende-core.js felsGeologie (G.gestein ← ortGestein aus planet-core planetPunkt)", quelle: "Hoek & Brown 1997 (UCS); die Tafel GESTEIN des Kerns — 1 Turbidit · 2 Kalk · 3 Granit · 4 Basalt · 5 Gneis · 6 Tafel-Sandstein · 7 Tonschiefer" },
    { name: "saat", achse: "Saat", einheit: "—", min: 0, max: 999999, wert: 1974, buch: "stamm/feld-dsl.js spawn_studio (ov.seed)", quelle: "Zufall nur aus der Saat (hsh des Kerns)" },
    { name: "breite", achse: "Ort", einheit: "°", min: -66, max: 66, wert: 50.77, buch: "planet-core.js planetOrt (Breite des Orts)", quelle: "Cooper 1969 (Sonnenbahn); Conrad 1946 (sin φ der Jahresspanne)" },
    { name: "hoeheM", achse: "Ort", einheit: "m über dem Meer", min: 0, max: 6000, wert: 0, buch: "planet-core.js planetPunkt hoeheM", quelle: "ICAO 6,5 K/km" },
    { name: "schwere", achse: "Ort", einheit: "m/s²", min: 3.71, max: 9.81, wert: 9.81, buch: "planet-core.js planetPlan koerper (state.gravity)", quelle: "Erde 9,81 · Mars 3,71 (West-Candor, Okubo 2010)" },
    { name: "faltung", achse: "Ort", einheit: "0…1", min: 0, max: 1, wert: 0, buch: "planet-core.js planetOrt wildnis.faltung (= gelaende-core felsGeologie t0.faltung)", quelle: "Ramsay 1967: e = 1 − cos θ, θ = faltung · FALTUNG.grad 60° (gelaende-core felsGeoGestein)" },
    { name: "fallAzimut", achse: "Ort", einheit: "° (Azimut der Fallrichtung)", min: 0, max: 360, wert: 298, buch: "gelaende-core.js felsGeologie (fall = atan2(streichS, streichC)/2 + 90°)", quelle: "Fallrichtung gegen die Wand: 0 heraus · 90 längs · 180 hinein (Kern PARAMETER fallrichtung)" },
    { name: "wandRichtung", achse: "Ort", einheit: "° (Azimut der Wandnormalen)", min: 0, max: 360, wert: 208, buch: "gelaende-core.js hoehe (Gefälle am Ort)", quelle: "Azimut der Normalen des Hangs" },
    { name: "kliffWinkel", achse: "Ort", einheit: "°", min: 60, max: 85, wert: 74, buch: "gelaende-core.js landformRegler kliffWinkel (N.tc)", quelle: "Selby 1980: Hangwinkel folgt der Gesteinsmassenfestigkeit — die Welt setzt einen Winkel, das Gestein verschiebt ihn" },
    { name: "wandHoehe", achse: "Ort", einheit: "m", min: 5, max: 600, wert: 27, fund: "Höhe der zusammenhängenden Steilstufe am Ort (m) — die Welt kennt den Hang je Punkt (wildnisY mess.hang), nicht die Stufe als Ganzes", quelle: "Ersatz: Heimat des Gesteins × exp(0,5·N(Saat)) (Selby 1993: Wandhöhen lognormal je Gestein)" },
    { name: "tSommer", achse: "Standort", einheit: "°C (Mittel des wärmsten Monats)", min: -30, max: 35, wert: 16.4, buch: "planet-core.js planetOrt klima.sommer", quelle: "Met Office, Culdrose 1991–2020 (Juli ≈ 16,4 °C); Conrad 1946" },
    { name: "tWinter", achse: "Standort", einheit: "°C (Mittel des kältesten Monats)", min: -45, max: 28, wert: 7.4, buch: "planet-core.js planetOrt klima.winter", quelle: "Met Office, Culdrose 1991–2020 (Januar ≈ 7,4 °C)" },
    { name: "regenMm", achse: "Standort", einheit: "mm/a", min: 0, max: 4000, wert: 1050, buch: "planet-core.js planetOrt regenMm", quelle: "de Martonne 1926: I = P / (T + 10); feuchte = 1 − exp(−I/30)" },
    { name: "seegang", achse: "Standort", einheit: "m (Hs)", min: 0.1, max: 6, wert: 0.9, buch: "gelaende-core.js seegangStreich (Hs aus der Streichlänge)", quelle: "Sverdrup & Munk 1947; SPM 1984" },
    { name: "zeitKa", achse: "Epoche", einheit: "ka vor heute", min: 0, max: 22, wert: 0, buch: "planet-core.js planetScheibe(plan, zeitMa) · eisMeerM", quelle: "Lambeck et al. 2014 (−134 m bei 21 ka); Annan & Hargreaves 2013 (−6 K)" },
    { name: "hebungEndeMa", achse: "Epoche", einheit: "Ma seit Ende der Hebung (0 = hebt)", min: 0, max: 600, wert: 280, buch: "planet-core.js planetPunkt orogenAlterMa · orogenAktiv", quelle: "Ahnert 1970: Abtrag ∝ Relief (0,154 mm/ka je m), mit isostatischem Ausgleich ×5,5 → τ ≈ 36 Ma; Sunamura 1992: die Brandung hält die Wand jung" },
    { name: "vereist", achse: "Epoche", einheit: "0/1", werte: [0, 1], wert: 0, buch: "planet-core.js planetOrt eis.zeit (ortEisZeit)", quelle: "Evans 1977: Kar und Grat aus der Vereisung" },
    { name: "alter", achse: "Alter", einheit: "a seit Freilegung der Haut", min: 0, max: 20000, wert: 600, buch: "stamm/feld-dsl.js _entwurfAlterP", quelle: "Lichenometrie 0,4 mm/a; Rinde (Kern d.rinde)" },
    { name: "saison", achse: "Jahreszeit", einheit: "0…1 (Phase des Jahres)", min: 0, max: 1, wert: 200 / 364, buch: "stamm/bild-himmel.js state.seasonPhase (_saisonPhaseZu)", quelle: "tagImJahr = 1 + 364·saison" },
    { name: "uhr", achse: "Tageszeit", einheit: "0…1 (Tag)", min: 0, max: 1, wert: 16 / 24, buch: "worlds/huelle/huelle.js weltUhr", quelle: "stunde = 24·uhr, sekunde = 86 400·uhr mod 600 (Phase der Wellen)" },
    { name: "gezeit", achse: "Tageszeit", einheit: "−1…1 des halben Springhubs", min: -1, max: 1, wert: 0.3, buch: "gelaende-core.js gezeitStand", quelle: "M2 12,42 h (Doodson 1921)" },
    { name: "wetter", achse: "Tageszeit", einheit: "0 klar … 1 Sturm", min: 0, max: 1, wert: 0.15, buch: "phyto-wetter.js wetterFeldAm", quelle: "Bewölkung, Nässe" },
    { name: "naehe", achse: "Nähe", einheit: "m (Auge–Wandfuß)", min: 0.5, max: 4000, wert: 32, buch: "worlds/huelle/huelle.js build-asset (Abstand → Stufe)", quelle: "Nähe-Gesetz des Kerns (stufeVon, BAU_PX)" },
  ];
  // je Achse der Welt GENAU eine Zeile
  const ACHSEN = {
    Art: { gilt: true }, Saat: { gilt: true }, Ort: { gilt: true },
    Kultur: { gilt: false, grund: "eine natürliche Felswand trägt keine Kultur — Steinbruch und Straßenanschnitt sind Werke der Siedlung, nicht dieses Gesetz" },
    Standort: { gilt: true }, Epoche: { gilt: true }, Alter: { gilt: true }, Jahreszeit: { gilt: true }, Tageszeit: { gilt: true }, "Nähe": { gilt: true },
  };
  // rein: w (je Größe ein Wert, fehlende aus der Vorgabe) → p, ein vollständiger Ursachen-Satz für WELT.KERN
  // die Vorgabe je Größe; ein FUND (wandHoehe) hat keine: ohne Wert der Welt gilt der Ersatz aus Saat und Gestein
  const VOR = {}; for (const g of GROESSEN) if (!g.fund) VOR[g.name] = g.wert;
  function bindung(w) {
    w = Object.assign({}, VOR, w || {});
    const gi = clamp(Math.round(+w.gestein) - 1, 0, GESTEIN.length - 1), G = GESTEIN[gi], S = Math.round(+w.saat) | 0;
    const tMitte = 0.5 * (+w.tSommer + +w.tWinter);
    const I = Math.max(0, +w.regenMm) / Math.max(1, tMitte + 10); // de Martonne 1926
    const frost = Math.exp(-Math.pow((tMitte + 3) / 6, 2)); // Frostsprengfenster −3…−8 °C (Hales & Roering 2007), wie der Kern
    const meer = +w.hoeheM < 6 ? 1 : 0;
    const abtrag = clamp((1 - Math.exp(-Math.max(0, +w.hebungEndeMa) / 36)) * (meer ? 0.25 : 1), 0.03, 0.95);
    const e = Math.min(0.72, Math.max(G.verkuerzung, 1 - Math.cos(clamp(+w.faltung, 0, 1) * 60 * RAD)));
    const wh = w.wandHoehe !== undefined && Number.isFinite(+w.wandHoehe) ? +w.wandHoehe : G.wandHoehe * Math.exp(0.5 * gss(S, 3, 17, 101));
    const uhr = ((+w.uhr % 1) + 1) % 1;
    const p = szene({
      gestein: gi, saat: S, naehe: +w.naehe, planet: +w.schwere < 6 ? 1 : 0, breite: +w.breite, hoeheUeberMeer: +w.hoeheM,
      wandRichtung: ((+w.wandRichtung % 360) + 360) % 360, wandNeigung: G.wandNeigung + (+w.kliffWinkel - 74), wandHoehe: wh,
      feuchte: 1 - Math.exp(-I / 30), epoche: +w.zeitKa, tagImJahr: 1 + 364 * clamp(+w.saison, 0, 1), stunde: 24 * uhr,
      wetter: +w.wetter, tide: +w.gezeit, seegang: +w.seegang, sekunde: (86400 * uhr) % 600, alter: +w.alter, abtrag,
      verkuerzung: e, fallrichtung: (((+w.fallAzimut - +w.wandRichtung) % 360) + 360) % 360,
      grat: clamp(G.grat + 0.5 * (+w.vereist ? 1 : 0) * (1 - abtrag), 0, 1), rinnen: clamp(G.rinnen * (0.6 + 0.8 * frost), 0, 1),
    });
    // die Luft der Welt reist als Ursache des Welt-Kerns (derive liest sie, jahresGang)
    p.tSommer = +w.tSommer; p.tWinter = +w.tWinter;
    return p;
  }
  const VORKOMMEN = {
    art: "gelaendeform",
    buch: "gelaende-core.js wildnisY (mess.hang ≥ WAND_KOERPER.hang 0,36–0,58 = tan 20°–30°: dort ruft der Grund wandKoerper) × felsGeologie(L).gestein (ortGestein aus planet-core planetPunkt)",
    dichte: "1 auf jedem Hang ≥ tan 30°, glatt ab tan 20° (Strahler 1950: Fels-Hänge ≥ 20°), über dem Wasser (WAND_KOERPER.ueberWasser 1 m)",
  };
  // ---------- die Lehren der Welt ----------
  function lehren(w) {
    const p = bindung(w), d = derive(p), L = [], pr = (name, soll, quelle, ist, wahr) => L.push({ name, soll, quelle, ist: typeof ist === "number" ? Math.round(ist * 1000) / 1000 : ist, wahr: !!wahr });
    // 1 der Jahresgang an der Küste: Januar am Brandungsfuß
    const pj = bindung(Object.assign({}, w, { saison: 19 / 364 })), dj = derive(pj);
    pr("halbe Jahresspanne der Luft", d.kontinent === d.kontinent ? "(K+14)·sin φ/3,4 = " + d.jahrHalb.toFixed(1) + " K" : "Welt: (Sommer − Winter)/2", "Conrad 1946; planet-core planetOrt", d.jahrHalb, d.jahrHalb >= 0 && d.jahrHalb <= 35);
    if (d.meer && Math.abs(p.breite - 50.77) < 0.01 && p.tWinter === 7.4) pr("Januar am Brandungsfuß von Cornwall", "7,4 ± 2 °C, kein Schnee", "Met Office, Culdrose 1991–2020", dj.tJetzt, Math.abs(dj.tJetzt - 7.4) <= 2 && dj.schnee < 0.05);
    // 2 Feld = Körper: die Fläche des Baus liegt auf dem Feld, wo Decke liegt; auf Fels um höchstens die Anwitterung daneben
    const b = bauWelt(p, p.naehe, true), F = b.schichten.flaeche, o = new Float32Array(8), tanW = Math.tan(d.neigung * RAD);
    let dDecke = 0, dFels = 0, nD = 0, nF = 0;
    for (let i = 0; i < F.positionen.length; i += 3 * 7) {
      // die Ecke liegt als Float32 vor: ihr Ort ist nur auf eine Einheit der letzten Stelle (ulp) bekannt — das Feld streut dort um
      // die Steilheit × ulp; diese Streuung ist das Band (IEEE 754: 2⁻²³ relativ)
      const x = F.positionen[i], z = F.positionen[i + 2], u = 2 * Math.max(Math.abs(x), Math.abs(z), 1) * Math.pow(2, -23);
      feld(p, x, z, o); const h0 = o[0], dy = Math.abs(F.positionen[i + 1] - h0), dk = o[1];
      let st = 0; for (const [ax, az] of [[u, 0], [-u, 0], [0, u], [0, -u]]) { feld(p, x + ax, z + az, o); st = Math.max(st, Math.abs(o[0] - h0)); }
      const ex = Math.max(0, dy - st - 1e-4 * Math.max(1, Math.abs(h0)) * 0);
      if (dk) { dFels = Math.max(dFels, ex); nF++; } else { dDecke = Math.max(dDecke, ex); nD++; }
    }
    const tolF = (d.vorHart + d.zurueckWeich + d.paketVor + 0.15 * p.bankMedian + 0.1) * (1 + tanW);
    pr("Feld = Fläche des Baus, wo Decke liegt", "0 m (≤ 1 mm über der Streuung am Float32-Ort)", "dasselbe Gesetz (gelaende → spalte → decke); IEEE 754", dDecke, dDecke <= 1e-3 || nD === 0);
    pr("Feld = Fläche des Baus auf Fels, bis auf die Anwitterung", "≤ (vorHart + zurückWeich + paketVor + 0,15 t + 0,1)·(1 + tan Neigung) = " + tolF.toFixed(2) + " m", "Sunamura 1992 (Anwitterung des Kerns)", dFels, dFels <= tolF);
    // 5 der Grundriss und der Kamm: Nischen unter den Rinnen, Pfeiler dazwischen (getragenes gelaende)
    {
      const Gw = gelaende(p, d), x0 = -3 * Gw.rN, x1 = Math.min(3 * Gw.rN, d.meer ? 200 : 1e9), n = Math.min(40000, Math.ceil(8 * (x1 - x0) / Math.min(0.28 * Gw.rN, Gw.hwP))), km = []; let lang = 0, xa = x0, za = Gw.kueste(x0);
      for (let i = 1; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, z = Gw.kueste(x); lang += Math.hypot(x - xa, z - za); xa = x; za = z; if (!d.meer || Math.abs(x - d.xKap) > 40) km.push(Gw.kamm(x)); }
      km.sort((u, v) => u - v); const rel = (km[Math.floor(0.95 * (km.length - 1))] - km[Math.floor(0.05 * (km.length - 1))]) / d.hoehe;
      if (Math.max(Gw.nS, Gw.nP) >= 0.2 && p.abtrag >= 0.3) { // die Nischen sind ein Erzeugnis der Rückverlegung (Schumm & Chorley 1966): eine junge Stufe (Abtrag < 0,3) steht noch gerade, das Gesetz gibt ihr Tiefe ∝ Abtrag
        pr("Grundriss der Stufe: Kante / Luftlinie über sechs Nischenabstände", "≥ 1,05 (Nischen und Pfeiler)", "Laity & Malin 1985; Howard & Selby 2009", lang / (x1 - x0), lang / (x1 - x0) >= 1.05);
        pr("Kamm zwischen Pfeiler und Nische (5.–95. Perzentil) / Wandhöhe", "≥ 0,15", "Schumm & Chorley 1966 (Rückverlegung in Nischen)", rel, rel >= 0.15);
      }
    }
    // 6 die Fugen im Bild: wo die Bank im Schirm ≥ 1,5 px misst (die Sichtweite des Kerns für die Platte), steht auf nacktem Fels eine Kante
    {
      const bF = build(p, p.naehe, true), kA = kantenAnteil(bF, p);
      if (kA.zellen >= 20 && kA.sicht > 0.1) pr("Fugen im Bild: Wandzellen 5 × 5 m auf nacktem Fels mit Platte (Kante 90°, ≥ 2 px) / Zellen in Sichtweite der Bank (≥ 1,5 px)", "≥ 0,04 (das schwächste abgenommene Bild in Gang 2: 06-sandstein 0,045; Granit Gang 2 0,50, Gang 3 0,003)", "Kern Rk (Bank ≥ 1,5 px); Twidale 1982 (Kluftkörper)", kA.fugen / kA.sicht, kA.fugen / kA.sicht >= 0.04);
    }
    // 3 das Budget der Welt-Stufe und 4 ihr Umriss gegen die volle Stufe
    pr("Dreiecke der Wand in der Welt-Stufe", "≤ " + BUDGET / 1e6 + " Mio", "Budget der Welt (Schirm, nicht Weltgröße)", b.zahl.dreiecke, b.zahl.dreiecke <= BUDGET);
    pr("Baue je Welt-Stufe", "≤ 3", "Probe + Treffer + eine Nachsenkung: erster Bau ≤ 1 s, fein ≤ 10 s (Miller 1968, Nielsen 1993)", b.zahl.baue, b.zahl.baue <= 3);
    if (b.zahl.pxS < 1) {
      const u = umrissAbstand(umriss(build(p, p.naehe, true, 1)), umriss(b));
      pr("Umriss der Welt-Stufe gegen die volle Stufe: 95 % der Spalten", "≤ 2 px (Bildfehler am Schirm ≤ 1–2 px)", "Lindstrom et al. 1996; Luebke & Erikson 1997", u.p95, u.p95 <= 2 && u.n > 0);
    }
    return L;
  }
  const KERN_WELT = Object.assign({}, KERN, { derive, gelaende, feld, build: bauWelt, lehren: lehrenKern, umriss, STUFEN, stufeVon: stufeVonW });
  const UEBERSCHRIEBEN = [
    { name: "derive", was: "Jahresgang der Luft (Zeilen 159–166, 177): halbe Spanne = die des Orts (Welt: klima.sommer/winter; ohne Welt Conrad mit K 5 an der Küste, 35 im Inland) statt 4 + 0,2·|φ|; daraus tJetzt, tSommer, Schnee, Frost, Gras, Flechte, Halde", grund: "Cornwall im Januar −4,6 °C und Schnee 0,87 am Brandungsfuß (rezept.md §5; reihe 10-winter: rosa = Schnee unter der roten Sonne 1,6° über dem Horizont)", quelle: "Conrad 1946; Met Office Culdrose 1991–2020", lehre: "Januar am Brandungsfuß von Cornwall" },
    { name: "build", was: "Nähe-Gesetz ohne 120-m-Deckel (Zeilen 517, 519), z-Abstand mit Augenhöhe; Fläche ausserhalb des Blick-Kegels 16× gröber; Meer-Ringe nach dθ/dr = h/(h² + r²) und ausserhalb des Blicks 4× gröber; Welt-Stufe nurWerk ohne Meer und Gras, pxS wählt die Netz-Stufe und zieht die Reichweite der Körper auf Rk·pxS zusammen, ausser wo ein Körper den Umriss bilden kann (Höhenwinkel ≥ Knick/Kamm − 4 Bänke)", grund: "6× ferner trug 1,4–3,0× Dreiecke je bedecktem Pixel (Deckel, Ringe unter dem Auge, Fläche ausserhalb des Blicks); Welt-Stufe bis 2,43 Mio, Umriss bis 17,5 px", quelle: "Lindstrom et al. 1996; Karis 2021; Luebke & Erikson 1997", lehre: "Dreiecke der Wand in der Welt-Stufe" },
    { name: "build/stufeVon", was: "Stufe der Netze: kleinste Teilung n aus 1·2·4·9·18·36·72 mit Kante ≤ 8 px am Bau-Schirm, nach der GRÖSSTEN Kante des Blocks (auch der Tiefe w) und des Kiesels (ohne 0,55 und ohne Deckel 3)", grund: "der Kern nennt 4–9 px, seine Schwellen gaben 6–19 px und endeten bei 18: Granit und Tafel 15–27 px mittlere Kante, Kiesel 21–23 px", quelle: "Nähe-Gesetz des Kerns (Z. 335)", lehre: "mittlere Dreieckskante am Schirm" },
    { name: "gelaende", was: "Nischen im Grundriss (Tiefe ∝ Wandhöhe·(0,15 + 0,6·Abtrag)·(0,5 + n), n = Rinnen, bis 1,4 Breiten) und Pfeiler als Prismen im Abstand der Hauptklüfte sH = 6,1·Bank/Kluftindex: ebene Front je Pfeiler in eigener Tiefe, Spalt von der Weite 2·witter an der Kluft, Kanten gefast um d.rund·sH (Twidale 1982) (Kluft-Hierarchie: der Abstand folgt der Dicke der durchschlagenen Einheit, hier des Pakets von 6,1 Bänken; Gross 1993, Bonnet u. a. 2001), Dichte 0,3·(1 − Kluftindex/2) und Kerbe im Kamm über der Nische (0,1 + 0,3·Abtrag)", grund: "die Wand lief als gerade Rampe mit gleich hohem Kamm (reihe 02-kalk, 03-granit, 06-sandstein): der Erschliessungsstand der Stufe fehlte als Ursache", quelle: "Schumm & Chorley 1966; Laity & Malin 1985; Selby 1980; Howard & Selby 2009", lehre: "Grundriss der Stufe: Kante / Luftlinie über sechs Nischenabstände" },
    { name: "lehren", was: "Band der Banklänge ±0,08 nur bei μ ≥ 200, sonst 0,70–1,08; Bankdicke aus einem Profil von 2 000 Bänken, σ über tMax gestutzt aus q50 − q16; Kante nur an sichtbaren Blöcken (nicht die verdeckte Lage, ao 0,45); Pixel-Lehre je bedecktem Pixel", grund: "Gneis 0,915; σ 0,46–0,55 aus 64 Bänken mit 4–8 unabhängigen Paketen; Kante zählte verdeckte Blöcke der Stufe 1 mit 140 px; der Blick wird fern enger (fov 50° → 30°)", quelle: "Sherwin & Chapple 1968; Hudleston 1973; Talling 2001; Cohen 1959; Karis 2021", lehre: "Banklänge bleibt bei der Faltung erhalten" },
    { name: "blick", was: "Ziel des Blicks auf der Wand: z = Küste + Höhe/tan(Neigung) statt Küste + 0,1·Wandhöhe", grund: "an einer 37°-Stufe schwebte das Ziel 14 m über dem Hang, der Blick ging 63° in den Himmel (Turbidit Nähe 8: 7 % des Schirms Fels)", quelle: "Geometrie der Stufe (derive neigung)", lehre: "Dreiecke folgen den Pixeln" },
    { name: "build/Rk", was: "Reichweite der SÄULEN (Gitter 1) nach Pixeln je Dreieck: pxB·t/(6·√Kluftindex) — eine Säule bleibt, solange ihre Stirn t × t/Kluftindex so viele Pixel deckt wie ihr Netz der Stufe 0 Dreiecke hat (36); die PLATTE bleibt bis 1,5 px Bank wie im Kern, sonst fällt die Fuge (Granit Nähe 330, Gang 3: Fugen 0,50 → 0,003)", grund: "Gneis Nähe 120: 57 620 Säulen à 36 Dreiecke auf je ≈ 9 px, 2,07 Mio Dreiecke", quelle: "Karis 2021 (Nanite: ein Dreieck je Pixel)", lehre: "Dreiecke folgen den Pixeln" },
    { name: "build/Gras", was: "Gras dünnt nach Pixeln je Halm: (0,3·pxB/(38,6·Abstand))² statt (9 m/Abstand)^1,6", grund: "Schiefer Nähe 8 → 48: Halme 37 k → 207 k bei gleichem Schirm", quelle: "Lochkamera: Fläche im Bild ∝ 1/Abstand²; Karis 2021", lehre: "Dreiecke folgen den Pixeln" },
    { name: "build/Kegel", was: "Blick-Kegel auch unter 3 m, geweitet um atan(2·tMax/Abstand)", grund: "Körper unter 3 m kamen ohne Kegel: 3,8 Mio Dreiecke an Steinen unter dem Bildrand", quelle: "Karis 2021 (0 Pixel, 0 Dreiecke)", lehre: "Dreiecke folgen den Pixeln" },
    { name: "lehren/Anwitterung", was: "hart vor weich gilt nicht im Granit", grund: "massig; Schalen sind Entlastungsklüfte im selben Gestein, kein Festigkeitskontrast (gemessen −0,123 m an anazh 32/48)", quelle: "Twidale 1982; Sunamura 1992 setzt den UCS-Kontrast voraus", lehre: "Anwitterung: kompetente Lage steht vor der weichen" },
    { name: "gelaende/q", was: "die Schräge q der Küste (Abstand normal zur Wand) aus dem Grundriss ohne die Pfeiler-Stufen", grund: "an der ebenen Kluftfläche eines Prismas ist dk/dx ≈ 7 (Granit): q stauchte den Abstand vor der Wand siebenfach, das Vorland stieg in jeder Kluft-Spalte als Hügel an (03: 21 m vor dem Auge), Schutt und Decke reichten zu weit (06)", quelle: "Geometrie der Stufe: senkrechte Pfeiler-Seiten (Kluftflächen) gehören nicht zur Küstenrichtung", lehre: "Auge über dem Gelände, Sichtlinie frei (03, 06)" },
    { name: "feld", was: "NEU: die Höhe des Bodens als reine Funktion des Orts aus gelaende(p, derive(p)) — dieselbe spalte/fels/decke, die build abtastet", grund: "der Kern trug kein Feld; die Welt ruft gelaendeform → feld", quelle: "Vertrag des Felds (welt-pruef.cjs); Kern gelaende Z. 184–244", lehre: "Feld = Fläche des Baus, wo Decke liegt" },
  ];
  return { GROESSEN, ACHSEN, bindung, VORKOMMEN, lehren, KERN: KERN_WELT, UEBERSCHRIEBEN, BUDGET, umriss, umrissAbstand, kantenAnteil };
})();
// DIE SEITE ZEIGT, WAS DIE WELT RUFT: die Bühne unter dem Block ruft build(p, p.naehe) und lehren(p) beim Namen — sie lesen dieselben
// Gesetze wie WELT.KERN (Jahresgang, Nischen, Stufen), sonst zeigte die Seite ein anderes Werk als die Welt (EINE Quelle je Domäne).
// KERN (oben) hält die Gesetze des Entwerfers unverändert für den Vergleich.
derive = WELT.KERN.derive; gelaende = WELT.KERN.gelaende; build = WELT.KERN.build; lehren = WELT.KERN.lehren;
// WELT-ENDE
