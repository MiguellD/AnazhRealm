// einbauer4: EIN Feld der Bühne des Jahreslaufs mit den Parametern des Entwurfs (Saat 11, Tag 222, 16:24, gier 0, nick −7), dazu der
// Vergleich mit bild.jpg und die Kosten. Der Bau (≈ 7 s, eine reine Funktion des Kerns) läuft NACH dem Ruf an; das Ergebnis liegt in
// window.__talErgebnis (einbau4-lies.js liest es).
if (!window.talFeld) return { fehler: "talFeld fehlt — tal.js nicht geladen" };
window.__talErgebnis = { laeuft: true, ab: Date.now() };
setTimeout(async () => {
  try {
    const r = await window.talFeld(0, { welt: window.__phytoCore.JAHRESLAUF_SZENE, gier: 0, nick: -7, naehe: 1 });
    const v = await window.talVergleich(0, "../../artifacts/entwurf/jahreslauf/bild.jpg");
    const k = await window.talKosten(10);
    const b = await window.talBild({ n: 1, neben: "../../artifacts/entwurf/jahreslauf/bild.jpg", spalten: 2 });
    window.__talErgebnis = { feld: r, vergleich: v, kosten: k, blatt: b, ms: Date.now() - window.__talErgebnis.ab };
  } catch (e) { window.__talErgebnis = { fehler: String(e && e.stack || e) }; }
}, 50);
return "gestartet";
