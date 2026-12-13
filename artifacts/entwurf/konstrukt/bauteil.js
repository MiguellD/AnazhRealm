// bauteil.js — DER VERTRAG zwischen einem Gesetzbuch (Entwurf, Kern) und dem Sockel (Welt).
// EINE Datei, läuft in node und im Browser. Was ein Entwerfer exportiert, und was der Sockel ruft.
//
//   Adresse   — ein Vektor mit den Namen der Welt (WO · WANN · WAS · ZUFALL · BLICK). Dieselbe Adresse = dasselbe Bild.
//   Bauteil   — { name, quelle, exporte, haengt, kachel, reichweite, gewicht, vorkommen, eingang, stufeFuer, kosten, *bau, stoff }
//   Budget    — feste Dreiecke · Zeichen-Aufrufe · ms Bild · ms Bau je Bild; der Planer verteilt es VOR dem Bau.
//   Gedächtnis — Schlüssel = Name + JEDE Eingabe des Kerns (das p-Objekt) + Kachel + Stufe; wegwerfbar, nie falsch.
//   Geschichte — Ereignisse mit Zeit (ein Spieler tötet, fällt, baut); danach gilt wieder die Funktion der Uhr.
//
// node artifacts/entwurf/konstrukt/bauteil.js   → steckt die drei Kerne, prüft den Vertrag, misst Bau je Scheibe.
(function (wurzel, fabrik) {
  const B = fabrik();
  if (typeof module === 'object' && module.exports) module.exports = B; else wurzel.BAUTEIL = B;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // ---------------------------------------------------------------- 1 · DIE ADRESSE
  // Klima-Typen: dieselben Namen wie das Klima-Gesetz des Bodens (Temperatur und Niederschlag an der Bezugshöhe).
  const KLIMA = {
    kaskaden: { tJahr: 3.3, tAmplitude: 7.5, niederschlag: 2900, nsSaison: 0.85, quelle: 'NOAA Paradise USC00456898, 1 654 m' },
    mittelgebirge: { tJahr: 7.6, tAmplitude: 8.6, niederschlag: 900, nsSaison: 0.12, quelle: 'Mittelgebirgs-Buchenstufe, Jahresmittel 7–8 °C (DWD 1991–2020)' },
    boreal: { tJahr: -1.5, tAmplitude: 13, niederschlag: 550, nsSaison: 0.3, quelle: 'Taiga, Jahresmittel −2…0 °C' },
  };
  const ADRESSE = [
    { name: 'planet', gruppe: 'WO', wert: 'erde', bereich: ['erde'], quelle: 'nur die Erde ist gesteckt' },
    { name: 'breite', gruppe: 'WO', einheit: '°', wert: 46.786, bereich: [-60, 70] },
    { name: 'hoeheUeberMeer', gruppe: 'WO', einheit: 'm', wert: null, bereich: [0, 4000], quelle: 'null = der Ursprung; sonst sucht der Sockel den Ort' },
    { name: 'hang', gruppe: 'WO', einheit: '°', wert: null, bereich: [0, 50] },
    { name: 'klima', gruppe: 'WO', wert: 'kaskaden', bereich: Object.keys(KLIMA) },
    { name: 'ost', gruppe: 'WO', einheit: 'm', wert: null, quelle: 'fester Ort (überstimmt die Suche)' },
    { name: 'nord', gruppe: 'WO', einheit: 'm', wert: null },
    { name: 'epoche', gruppe: 'WANN', einheit: 'Jahr', wert: 2026 },
    { name: 'tagImJahr', gruppe: 'WANN', einheit: 'Tag', wert: 222, bereich: [1, 365] },
    { name: 'stunde', gruppe: 'WANN', einheit: 'h', wert: 16.4, bereich: [0, 24] },
    { name: 'wetter', gruppe: 'WANN', einheit: '0 klar … 1 bedeckt', wert: 0.15, bereich: [0, 1] },
    { name: 'art', gruppe: 'WAS', wert: 'buche', quelle: 'die Art des Ziels (Wald: buche · eiche · fichte · kiefer)' },
    { name: 'typ', gruppe: 'WAS', wert: 'boden,hain,wald,tal,zerfall', quelle: 'welche Gesetze gesteckt sind' },
    { name: 'alter', gruppe: 'WAS', einheit: 'h', wert: 34, quelle: 'Alter des Ereignisses am Ziel (Stunden seit dem Tod); <0 = kein Ereignis' },
    { name: 'zahl', gruppe: 'WAS', einheit: 'SDI/SDImax', wert: 0.72, bereich: [0.1, 1] },
    { name: 'kultur', gruppe: 'WAS', wert: '—', quelle: 'kein gesteckter Kern liest sie' },
    { name: 'saat', gruppe: 'ZUFALL', wert: 11 },
    { name: 'naehe', gruppe: 'BLICK', einheit: 'm', wert: 0, quelle: 'Abstand Auge–Ziel; 0 = das Auge steht am Ziel' },
    { name: 'augHoehe', gruppe: 'BLICK', einheit: 'm', wert: 1.65 },
    { name: 'gier', gruppe: 'BLICK', einheit: '° von N', wert: 20 },
    { name: 'nick', gruppe: 'BLICK', einheit: '°', wert: -7 },
    { name: 'fov', gruppe: 'BLICK', einheit: '°', wert: 38 },
    // die Kamera gehört zum Blick: Film (Tonkurve + Sensor) und Belichtung — dieselbe Welt, anders fotografiert
    { name: 'film', gruppe: 'BLICK', wert: 'aces', bereich: ['aces', 'kleinbild'], quelle: 'aces = ACES-Filmkurve · kleinbild = Neutral-Kurve, Vignette und Korn (dichte)' },
    { name: 'belichtung', gruppe: 'BLICK', einheit: 'Faktor', wert: 1.3 },
  ];
  function adresse(ueber) {
    const a = {};
    for (const f of ADRESSE) a[f.name] = f.wert;
    return Object.assign(a, ueber || {});
  }
  function ausSuche(such) { // URLSearchParams oder String → Adresse (jeder Wert setzbar)
    const q = typeof such === 'string' ? new URLSearchParams(such) : such, u = {};
    for (const f of ADRESSE) if (q.has(f.name)) { const v = q.get(f.name); u[f.name] = v === '' || isNaN(+v) ? v : +v; }
    return adresse(u);
  }
  function zuSuche(a) {
    const d = adresse(), t = [];
    for (const f of ADRESSE) if (a[f.name] !== d[f.name] && a[f.name] != null) t.push(f.name + '=' + encodeURIComponent(a[f.name]));
    return t.join('&');
  }
  // Welt-Uhr: EINE Zahl (Stunden seit Jahr 0). Tag und Stunde sind Ansichten derselben Zahl.
  function weltStunde(a) { return ((a.epoche * 365) + (a.tagImJahr - 1)) * 24 + a.stunde; }
  function ausWeltStunde(t) { const tage = Math.floor(t / 24); return { epoche: Math.floor(tage / 365), tagImJahr: (tage % 365) + 1, stunde: t - tage * 24 }; }

  // ---------------------------------------------------------------- 2 · DER KERN
  // Ein Entwurf liefert seinen Kern zwischen „// KERN-ANFANG“ und „// KERN-ENDE“ — reine Funktionen. Der Sockel steckt ihn UNVERÄNDERT.
  function steckeKern(quelltext, namen) {
    const a = quelltext.indexOf('// KERN-ANFANG'), e = quelltext.indexOf('// KERN-ENDE');
    if (a < 0 || e < a) throw new Error('kein Kern (KERN-ANFANG/KERN-ENDE fehlt)');
    const body = quelltext.slice(a, e) + '\n;return {' + namen.join(',') + '};';
    return new Function('module', body)(undefined);
  }

  // ---------------------------------------------------------------- 3 · DAS BAUTEIL
  const PFLICHT = ['name', 'quelle', 'exporte', 'haengt', 'kachel', 'reichweite', 'gewicht', 'vorkommen', 'eingang', 'stufeFuer', 'kosten', 'bau', 'stoff'];
  function pruefeBauteil(b) {
    const fehlt = PFLICHT.filter(k => b[k] === undefined);
    const namen = new Set(ADRESSE.map(f => f.name));
    const fremd = (b.haengt || []).filter(k => !namen.has(k) && !k.startsWith('sockel.'));
    return { ok: !fehlt.length && !fremd.length, fehlt, fremd };
  }
  // Teil = was ein Gesetz dem Sockel gibt: { art:'netz', stoff, pos, nor, idx, attr:{name:[Float32Array, n]} }
  //                                       { art:'instanzen', stoff, vorlage:{pos,nor,idx,attr}, matrizen(16·n), n, inst:{name:[arr,n]} }
  function dreieckeVon(teil) {
    if (teil.art === 'netz') return teil.idx.length / 3;
    return (teil.vorlage.idx.length / 3) * teil.n;
  }

  // ---------------------------------------------------------------- 4 · KACHELN
  function kachelSaat(saat, i, j, name) {
    let h = (Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263) + Math.imul(saat | 0, 1274126177)) | 0;
    for (let k = 0; k < name.length; k++) h = Math.imul(h ^ name.charCodeAt(k), 2654435761);
    h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) || 1;
  }
  // Kacheln im Schirm: Keil um die Blickrichtung (+ Rand), nächste zuerst. Kosten folgen dem Schirm, nie der Weltgröße.
  function kachelnImSchirm(auge, gier, hfov, groesse, reichweite, rand) {
    const out = [], r = Math.ceil(reichweite / groesse), ci = Math.floor(auge[0] / groesse), cj = Math.floor(auge[2] / groesse);
    const halb = hfov / 2 + (rand == null ? 0.45 : rand);
    for (let i = ci - r; i <= ci + r; i++) for (let j = cj - r; j <= cj + r; j++) {
      const cx = (i + 0.5) * groesse, cz = (j + 0.5) * groesse, dx = cx - auge[0], dz = cz - auge[2];
      const dist = Math.max(0, Math.hypot(dx, dz) - groesse * 0.7071);
      if (dist > reichweite) continue;
      if (dist > groesse) { // hinter dem Auge: weg
        const w = Math.atan2(dx, -dz), d = Math.abs(((w - gier) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI);
        if (d > halb + Math.atan(groesse / Math.max(1, dist))) continue;
      }
      out.push({ i, j, cx, cz, groesse, dist });
    }
    return out.sort((a, b) => a.dist - b.dist);
  }

  // ---------------------------------------------------------------- 5 · DAS BUDGET
  // Gemessen am Profi-Band: p95 ≤ 33 ms auf dem Standardgerät. Die Zahlen sind der Vertrag, nicht ein Wunsch.
  // 13,5 M: der ganze Hain des dichte-Entwurfs (8,64 M für ein Auge, Entwurf 8,9 ms je Bild) + Zerfall in voller Nähe (1,3 M) + Ferne
  // 24 M (Wurf 3): gemessen 13,2 M Dreiecke = 7,3 ms p50 / 21,6 ms p95 im Stand (Tab vorn, Radeon geteilt mit einer zweiten Welt) — der Hain je Kachel
  // trägt die ganze Reichweite (125 m) ohne Fläche ab 28 m
  const BUDGET = { dreiecke: 24e6, aufrufe: 64, msBild: 33, msBauJeBild: 7, msBauSprung: 120 };
  // plane(): verteilt das Budget nach Gewicht, Kachel für Kachel von nah nach fern. Ein Gesetz sagt VORHER, was eine Kachel
  // bei dieser Stufe kostet (kosten); passt sie nicht, fällt die Stufe — bis zur Fläche (Stufe 3 = keine Gestalt, der Boden trägt).
  function plane(gesetze, auftraege, budget) {
    const B = budget || BUDGET, sumG = gesetze.reduce((s, g) => s + g.bauteil.gewicht, 0), plan = [], konto = {};
    for (const g of gesetze) konto[g.bauteil.name] = { dreiecke: 0, aufrufe: 0, darfD: B.dreiecke * g.bauteil.gewicht / sumG, darfA: Math.floor(B.aufrufe * g.bauteil.gewicht / sumG) + (g.bauteil.aufrufeFest || 0), flaeche: 0, kacheln: 0 };
    for (const a of auftraege) { // a = { gesetz, kachel, p, stufeSoll }
      const k = konto[a.gesetz.bauteil.name];
      let stufe = a.stufeSoll, kost = null;
      for (; stufe < 3; stufe++) {
        kost = (a.bekannt && a.bekannt(stufe)) || a.gesetz.bauteil.kosten(stufe, a.p, a.gesetz.K, a.kachel); // gebaut = gemessen schlägt geschätzt
        if (k.dreiecke + kost.dreiecke <= k.darfD && k.aufrufe + kost.aufrufe <= k.darfA) break;
      }
      if (stufe >= 3) { k.flaeche++; k.flaecheAb = Math.min(k.flaecheAb == null ? Infinity : k.flaecheAb, a.kachel.dist); continue; } // ab hier trägt der Boden die Gestalt
      k.dreiecke += kost.dreiecke; k.aufrufe += kost.aufrufe; k.kacheln++;
      plan.push(Object.assign({}, a, { stufe, kosten: kost }));
    }
    return { plan, konto };
  }

  // ---------------------------------------------------------------- 6 · GEDÄCHTNIS
  function stabil(o) { // stabile Schreibweise eines p-Objekts: Schlüssel trägt JEDE Eingabe
    if (o === null || typeof o !== 'object') return typeof o === 'number' ? String(Math.round(o * 1e6) / 1e6) : String(o);
    if (Array.isArray(o)) return '[' + o.map(stabil).join(',') + ']';
    return '{' + Object.keys(o).sort().map(k => k + ':' + stabil(o[k])).join(',') + '}';
  }
  function schluessel(name, p, kachel, stufe) { return name + '|' + stabil(p) + '|' + (kachel ? kachel.i + ',' + kachel.j : '-') + '|' + stufe; }
  class Gedaechtnis {
    constructor(max) { this.max = max || 400; this.m = new Map(); this.treffer = 0; this.fehl = 0; }
    hat(k) { return this.m.has(k); }
    hole(k) { const v = this.m.get(k); if (v !== undefined) { this.m.delete(k); this.m.set(k, v); this.treffer++; } else this.fehl++; return v; }
    lege(k, v, wirf) { this.m.set(k, v); while (this.m.size > this.max) { const [k0, v0] = this.m.entries().next().value; this.m.delete(k0); if (wirf) wirf(v0); } }
  }

  // ---------------------------------------------------------------- 7 · GESCHICHTE
  // Ein Ereignis hat Zeit, Ort, Art. Danach gilt die Funktion: zerfall(t − t0), nicht ein gehaltener Zustand.
  class Geschichte {
    constructor() { this.e = []; this.n = 0; }
    ereignis(t, art, ort, daten) { const e = { id: ++this.n, t, art, ort, daten: daten || {} }; this.e.push(e); return e; }
    bis(t, art) { return this.e.filter(e => e.t <= t && (!art || e.art === art)); }
    leere() { this.e.length = 0; }
  }

  // ---------------------------------------------------------------- 8 · SCHEIBEN
  // Ein Bau ist ein Generator: jedes yield ist eine Scheibe. Der Werker gibt ihm ms je Bild — der Bildtakt hält nie an.
  class Werker {
    constructor(uhr) { this.uhr = uhr || (() => (typeof performance !== 'undefined' ? performance.now() : Date.now())); this.liste = []; this.scheiben = []; }
    gib(auftrag, gen, fertig) { this.liste.push({ auftrag, gen, fertig, teile: [], ms: 0 }); }
    leer() { return this.liste.length === 0; }
    lauf(ms) {
      const t0 = this.uhr();
      while (this.liste.length && this.uhr() - t0 < ms) {
        const j = this.liste[0], s = this.uhr(), r = j.gen.next(), d = this.uhr() - s;
        j.ms += d; this.scheiben.push(d); if (this.scheiben.length > 4000) this.scheiben.splice(0, 2000);
        if (r.value) j.teile.push(...[].concat(r.value));
        if (r.done) { this.liste.shift(); j.fertig(j.teile, j.ms); }
      }
      return this.uhr() - t0;
    }
  }
  function quantil(arr, q) { if (!arr.length) return 0; const s = arr.slice().sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(q * s.length))]; }

  // ---------------------------------------------------------------- 9 · ORT FINDEN („zeig mir genau dieses Bild“)
  // Sucht deterministisch (Spirale aus der Saat) den nächsten Ort, an dem Höhe, Hang und ein Wunsch (vorkommen) stimmen.
  function findeOrt(boden, a, wunsch) {
    if (a.ost != null && a.nord != null) return { x: +a.ost, z: -(+a.nord), gefunden: 'fest' };
    if (a.hoeheUeberMeer == null && a.hang == null && !wunsch) return { x: 0, z: 0, gefunden: 'ursprung' };
    let best = null;
    for (let k = 0; k < 2600; k++) {
      const r = 40 * Math.sqrt(k), w = k * 2.39996323 + (a.saat % 97);
      const x = r * Math.sin(w), z = -r * Math.cos(w), o = boden.ort(x, z);
      let kosten = 0;
      if (a.hoeheUeberMeer != null) kosten += Math.abs(o.h - a.hoeheUeberMeer) / 25;
      if (a.hang != null) kosten += Math.abs(o.neig * 180 / Math.PI - a.hang) / 2;
      if (wunsch) kosten += (1 - wunsch(o)) * 6;
      kosten += r / 4000;
      if (!best || kosten < best.kosten) best = { x, z, kosten, o };
      if (kosten < 0.35) break;
    }
    return { x: best.x, z: best.z, gefunden: 'suche', kosten: best.kosten };
  }

  return { KLIMA, ADRESSE, adresse, ausSuche, zuSuche, weltStunde, ausWeltStunde, steckeKern, PFLICHT, pruefeBauteil, dreieckeVon,
    kachelSaat, kachelnImSchirm, BUDGET, plane, stabil, schluessel, Gedaechtnis, Geschichte, Werker, quantil, findeOrt };
});

// ================================================================ node: steckt die Kerne, prüft den Vertrag, misst die Scheiben
if (typeof module === 'object' && typeof require === 'function' && require.main === module) {
  const fs = require('fs'), path = require('path'), B = module.exports, dir = __dirname;
  const S = require(path.join(dir, 'stecker', 'sockel-recht.js'));
  const lade = (name) => { const st = require(path.join(dir, 'stecker', name + '.js')); const K = B.steckeKern(fs.readFileSync(path.join(dir, st.quelle), 'utf8'), st.exporte); return { bauteil: st, K }; };
  const adr = B.ausSuche(process.argv[2] || 'breite=51.5&klima=mittelgebirge&tagImJahr=287&stunde=12.6&hoeheUeberMeer=1300&hang=4&art=buche&naehe=0&nick=9.5&fov=56');
  const t0 = Date.now(), boden = lade('boden'), wald = lade('wald'), tal = lade('tal'), zerfall = lade('zerfall');
  const gesetze = [wald, tal, zerfall];
  console.log('Kerne gesteckt in', Date.now() - t0, 'ms; Vertrag:', [boden, ...gesetze].map(g => g.bauteil.name + ' ' + (B.pruefeBauteil(g.bauteil).ok ? 'ok' : JSON.stringify(B.pruefeBauteil(g.bauteil)))).join(' · '));
  const welt = S.welt(B, boden, adr);
  console.log('Ort:', welt.ziel, 'Boden', welt.boden.ort(welt.ziel.x, welt.ziel.z).h.toFixed(0), 'm · Sonne', (welt.sonne.el * 180 / Math.PI).toFixed(1), '° · T', welt.temperatur(welt.ziel.x, welt.ziel.z).toFixed(1), '°C');
  const auge = [welt.ziel.x, 0, welt.ziel.z], hfov = 2 * Math.atan(Math.tan(adr.fov * Math.PI / 360) * 4 / 3);
  const zeilen = [];
  for (const g of gesetze) {
    const kacheln = g.bauteil.punkt ? g.bauteil.punkte(welt) : B.kachelnImSchirm(auge, adr.gier * Math.PI / 180, hfov, g.bauteil.kachel, g.bauteil.reichweite);
    const auftr = kacheln.map(k => ({ gesetz: g, kachel: k, p: g.bauteil.eingang(g.K, adr, welt, k), stufeSoll: g.bauteil.stufeFuer(k.dist) })).filter(a => a.p);
    const { plan, konto } = B.plane([g], auftr, Object.assign({}, B.BUDGET));
    // baue die ersten zwei Kacheln jeder Stufe ganz und miss Scheiben
    const W = new B.Werker(), proben = {}; let gebaut = 0;
    for (const s of [0, 1, 2]) for (const a of plan.filter(x => x.stufe === s).slice(0, 2)) {
      W.gib(a, g.bauteil.bau(g.K, a.p, a.kachel, a.stufe, welt), (teile, ms) => { const d = teile.reduce((x, t) => x + B.dreieckeVon(t), 0); (proben[s] = proben[s] || []).push({ d, ms, soll: a.kosten.dreiecke }); gebaut++; });
    }
    while (!W.leer()) W.lauf(1e9);
    const p1 = B.schluessel(g.bauteil.name, auftr[0] && auftr[0].p, kacheln[0], 0), p2 = B.schluessel(g.bauteil.name, g.bauteil.eingang(g.K, adr, welt, kacheln[0]), kacheln[0], 0);
    zeilen.push({ gesetz: g.bauteil.name, kacheln: kacheln.length, geplant: plan.length, flaeche: konto[g.bauteil.name].flaeche, dreieckePlan: Math.round(konto[g.bauteil.name].dreiecke),
      darf: Math.round(konto[g.bauteil.name].darfD), scheibeP50: B.quantil(W.scheiben, 0.5).toFixed(2), scheibeP95: B.quantil(W.scheiben, 0.95).toFixed(2), scheibeMax: Math.max(...W.scheiben).toFixed(1),
      proben: Object.entries(proben).map(([s, v]) => 's' + s + ': ' + v.map(x => (x.d / 1e3).toFixed(1) + 'k/' + (x.soll / 1e3).toFixed(1) + 'k ' + x.ms.toFixed(0) + 'ms').join(' ')).join(' | '), schluesselGleich: p1 === p2 });
  }
  console.table(zeilen);
  // Budget-Wand: der Fichten-Fall (452 M Dreiecke in der Welt) — dieselbe Anfrage gegen den Vertrag
  const fi = B.adresse(Object.assign({}, adr, { art: 'fichte', zahl: 1 }));
  const kach = B.kachelnImSchirm(auge, 0, Math.PI * 0.9, wald.bauteil.kachel, 2000, 3);
  const auf = kach.map(k => ({ gesetz: wald, kachel: k, p: wald.bauteil.eingang(wald.K, fi, welt, k), stufeSoll: 0 })).filter(a => a.p);
  let ohne = 0; for (const a of auf) ohne += wald.bauteil.kosten(0, a.p, wald.K, a.kachel).dreiecke;
  const mit = B.plane([wald], auf);
  console.log(`Fichte, sdiRel 1, 2 km, ohne Vertrag: ${(ohne / 1e6).toFixed(1)} M Dreiecke · mit Vertrag: ${(mit.konto.wald.dreiecke / 1e6).toFixed(2)} M (darf ${(mit.konto.wald.darfD / 1e6).toFixed(2)} M), ${mit.konto.wald.flaeche} Kacheln als Fläche`);
  for (const n of ['boden', 'wald', 'tal', 'zerfall']) { const t = fs.readFileSync(path.join(dir, 'stecker', n + '.js'), 'utf8').split('\n').filter(l => l.trim() && !l.trim().startsWith('//')).length; console.log('Adapter', n, t, 'Zeilen (ohne Kommentar/Leerzeilen)'); }
}
