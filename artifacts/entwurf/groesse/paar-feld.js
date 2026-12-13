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
    // die Abweichung des Paars (mittel je Kanal von 255, Anteil der Pixel über 8 und über 24) aus der Leinwand selbst
    const L = window.__kreuzungIntern.R.domElement, bm = await createImageBitmap(await new Promise((res) => L.toBlob(res, "image/png")));
    const c = document.createElement("canvas"); c.width = bm.width; c.height = bm.height; const g = c.getContext("2d"); g.drawImage(bm, 0, 0); // prettier-ignore
    const w = bm.width / 2, A = g.getImageData(0, 0, w, bm.height).data, B = g.getImageData(w, 0, w, bm.height).data, sm = [0, 0, 0];
    let u8 = 0, u24 = 0; // prettier-ignore
    for (let i = 0; i < A.length; i += 4) { let m = 0; for (let k = 0; k < 3; k++) { const d = Math.abs(A[i + k] - B[i + k]); sm[k] += d; if (d > m) m = d; } if (m > 8) u8++; if (m > 24) u24++; } // prettier-ignore
    const n = A.length / 4, abw = { mittel: sm.map((v) => +(v / n).toFixed(2)), ueber8: +((100 * u8) / n).toFixed(2), ueber24: +((100 * u24) / n).toFixed(2) }; // prettier-ignore
    window.__paarErgebnis = { gegen: "Entwurf live", simEntwurf: simE, schirm: r, abw, schnitt: window.kreuzungSchnitt && window.kreuzungSchnitt(), ms: Date.now() - window.__paarErgebnis.ab }; // prettier-ignore
  } catch (e) {
    window.__paarErgebnis = { fehler: String((e && e.stack) || e) };
  }
}, 50);
return "gestartet";
