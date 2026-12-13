// einbauer5: das Paar der Menge an der Kreuzung — links die Bühne des Studios, rechts der Entwurf LIVE (eingebettet), beide mit
// derselben Saat und denselben 12 Bild-Zeiten (gemessen an einem echten Lauf des Entwurfs). Der Entwurf läuft hier ohne
// requestAnimationFrame: seine eigene render(now) wird zwölfmal mit den Zeiten gerufen (ein verdeckter Reiter liefert keinen rAF).
// bild.jpg trägt eine Uhr, die kein Lauf wiederholt (der Entwurf selbst gegen bild.jpg: 18,6/16,0/15,0 von 255) — darum misst das
// Paar gegen den Lauf; mit window.__paarGegen = 'bild' steht rechts bild.jpg.
// Der Bau läuft NACH dem Ruf an; das Ergebnis liegt in window.__paarErgebnis, die Leinwand trägt das Paar für den Bild-Griff.
if (!window.kreuzungPaarSchirm) return { fehler: "kreuzungPaarSchirm fehlt — kreuzung-buehne.js nicht geladen" };
const DTS = [0.05, 0.0168, 0.0253, 0.05, 0.0167, 0.0335, 0.0167, 0.0083, 0.0084, 0.0083, 0.05, 0.05];
window.__paarErgebnis = { laeuft: true, ab: Date.now() };
setTimeout(async () => {
  try {
    if (window.__paarGegen === "bild") {
      const r = await window.kreuzungPaarSchirm({ schritte: 12, dt: DTS });
      window.__paarErgebnis = { gegen: "bild.jpg", schirm: r, ms: Date.now() - window.__paarErgebnis.ab };
      return;
    }
    let fr = document.getElementById("__ent");
    if (fr) fr.remove();
    fr = document.createElement("iframe");
    fr.id = "__ent";
    fr.style.cssText = "position:fixed;left:0;top:0;width:640px;height:360px;z-index:5;opacity:0.01";
    fr.src = "../../artifacts/entwurf/groesse/index.html?still&w=2560&h=1440";
    document.body.appendChild(fr);
    await new Promise((r) => (fr.onload = r));
    const ew = fr.contentWindow;
    ew.requestAnimationFrame = () => 0; // die Schleife des Entwurfs steht; seine render(now) rufen wir selbst
    await new Promise((r) => setTimeout(r, 500));
    const blob = await new Promise((res) => {
      ew.__DTS = DTS;
      ew.eval("resize(); paused = false; let __t = last; for (const d of window.__DTS) { __t += d * 1000; render(__t); } paused = true;");
      fr.contentDocument.querySelector("canvas").toBlob(res, "image/png");
    });
    const simE = ew.eval("simT");
    fr.remove();
    const r = await window.kreuzungPaarSchirm({ schritte: 12, dt: DTS, nebenBlob: blob });
    window.__paarErgebnis = { gegen: "Entwurf live", simEntwurf: simE, schirm: r, ms: Date.now() - window.__paarErgebnis.ab };
  } catch (e) {
    window.__paarErgebnis = { fehler: String((e && e.stack) || e) };
  }
}, 50);
return "gestartet";
