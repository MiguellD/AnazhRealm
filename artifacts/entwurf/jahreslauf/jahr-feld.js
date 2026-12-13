// einbauer4: vier Punkte der Welt-Uhr auf der Bühne des Jahreslaufs (Studio terrain, tal.js) — Spätwinter · Ausaperung · Blüte ·
// Herbst, dieselbe Saat, Kamera und Stunde wie die Szene des Entwurfs; nur tagImJahr wandert. Das Ergebnis liegt in
// window.__talErgebnis (lies.js), das Blatt (2 × 2, 1920 × 1080) in window.__talBlatt (talStueck).
// node scripts/werkbank.cjs studio terrain eval artifacts/entwurf/jahreslauf/jahr-feld.js --tuer <tür>
if (!window.talFeld) return { fehler: "talFeld fehlt — tal.js nicht geladen" };
window.__talErgebnis = { laeuft: true, ab: Date.now() };
setTimeout(async () => {
  try {
    const W = window.__phytoCore.JAHRESLAUF_SZENE, PUNKTE = [["Spätwinter", 75], ["Ausaperung", 190], ["Blüte", 222], ["Herbst", 285]];
    const felder = [];
    for (let i = 0; i < PUNKTE.length; i++) felder.push(await window.talFeld(i, { welt: Object.assign({}, W, { tagImJahr: PUNKTE[i][1] }), gier: 0, nick: -7, naehe: 1, titel: PUNKTE[i][0] }));
    const b = await window.talBild({ n: 4, spalten: 2, fw: 960, fh: 540 });
    window.__talErgebnis = { felder: felder.map((f) => ({ tag: f.tag, datum: f.datum, phase: f.phase, schnee: f.schnee, gruen: f.gruen, ausaperung: f.ausaperung, sonne: f.sonne })), blatt: b, ms: Date.now() - window.__talErgebnis.ab };
  } catch (e) { window.__talErgebnis = { fehler: String(e && e.stack || e) }; }
}, 50);
return "gestartet";
