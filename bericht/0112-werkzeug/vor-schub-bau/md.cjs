const fs = require("fs");
const T = require("./vor-schub.json"), K = require("./koepfe.json"), W = require("./wuerfel.json");
const P = JSON.parse(fs.readFileSync("zahlen.json", "utf8"));
const eig = (k) => Object.values(k.art).includes("eigen");
for (const c of T.klassen) { const re = new RegExp(c.regex); c.min = Math.round(K.filter((k) => eig(k) && k.dateien.some((p) => re.test(p))).reduce((s, k) => s + k.min, 0)); }
const mm = (s) => (s >= 60 ? Math.floor(s / 60) + ":" + String(Math.round(s % 60)).padStart(2, "0") + " min" : Math.round(s) + " s");
const pc = (a, b) => (b ? ((100 * a) / b).toFixed(1).replace(".", ",") + " %" : "–");
const z = [];
z.push("# Die Vor-Schub-Tafel — was eine Bahn VOR dem Schub lokal fährt", "");
z.push("Stand " + P.stand + " · Quelle: " + P.laeufe + " Läufe „Code-Check“ " + P.von + " bis " + P.bis + ", davon " + P.vor + " Vorprüf-Läufe (Betreff „Vorprüfung …“) · Rufen: `curl -sO https://raw.githubusercontent.com/MiguellD/AnazhRealm/koordination/cloud-post/vor-schub.cjs && node vor-schub.cjs` (mit `--fahre` fährt es die Liste, Exit 1 beim ersten Rot).", "");
z.push("## Die Zahl", "");
z.push("- **Erst-Durchlauf (Versuch 1, " + P.batt + " volle Batterien):** grün " + P.q.gruen + " (" + pc(P.q.gruen, P.batt) + ") · rot " + P.q.rot + " (" + pc(P.q.rot, P.batt) + ") · abgebrochen " + P.q.abgebrochen + " (" + pc(P.q.abgebrochen, P.batt) + "); " + P.q.ohneVoll + " Läufe ohne Batterie (der Kopf erbte grün).");
z.push("- **Job-Minuten Versuch 1:** grün " + P.m.gruen + " · rot " + P.m.rot + " · abgebrochen " + P.m.abgebrochen + " (Summe " + (P.m.gruen + P.m.rot + P.m.abgebrochen) + "; rot trägt " + pc(P.m.rot, P.m.gruen + P.m.rot + P.m.abgebrochen) + ").");
z.push("- **Rote Batterien nach Art des Rots:** " + P.rotB + " rot, davon " + P.eigenB + " mit EIGENEM Rot (" + pc(P.eigenB, P.rotB) + "), " + (P.rotB - P.eigenB) + " nur geerbt oder gewürfelt; rote Schritte: eigen " + P.art.eigen + " · Würfel (Neulauf grün) " + P.art.wuerfel + " · Würfel-Verdacht (Würfel-Schritt ohne Neulauf) " + P.art["wuerfel-verdacht"] + " · geerbt (an der Basis rot) " + P.art.geerbt + ".");
z.push("- **Fangbar in ≤ 20 min CI-Zeit (die Tafel unten an denselben Daten):** " + P.f.gef + " von " + P.f.rot + " Batterien mit eigenem Rot = **" + pc(P.f.gef, P.f.rot) + "** (alle eigenen Roten gefangen: " + P.f.gefAlle + "); sie trugen " + P.f.minGef + " von " + P.f.minRot + " Job-Minuten. Mittlere lokale Liste " + mm(P.f.medianLokalSek) + ".");
z.push("- **Zeit-Probe (ehrlich, ohne Rückschau):** Tafel nur aus den Köpfen davor, Fang an den Köpfen danach: ab 28.11. 12 Uhr " + P.probe[0] + " · ab 29.11. 12 Uhr " + P.probe[1] + " · ab 30.11. " + P.probe[2] + ". Das eigene Rot wandert mit den neuen Linsen; die Tafel wird je Tag neu gebaut — der Bau steht in koordination `bericht/0112-werkzeug/vor-schub-bau/` (`node hol2.cjs <seit> 0 1` · `node diffs.cjs` · `node diffs2.cjs` · `node browser.cjs` · `node auswert.cjs` · `node tafel.cjs`).", "");
z.push("## Je Pfad-Klasse (sortiert nach Job-Minuten roter Batterien mit eigenem Rot)", "");
z.push("Spalten: Köpfe = Vorprüf-Batterien, deren Diff die Klasse fasst · eigen-rot = davon mit eigenem Rot · Befehl · „n von m“ = an wie vielen der eigen-roten Batterien der Klasse dieser Schritt eigen-rot war · CI-Dauer = Median der grünen Läufe des Schritts. Eine Klassen-Linse trägt die Tafel erst ab 3 eigenen Roten in der Klasse (mit 1–2 fiel die Zeit-Probe von 32 auf 27 %); seltenere stehen in der JSON unter `selten`. „Chromium“ = das Skript trägt einen Browser-Start (puppeteer · page), headless mit CPU-Klasse (in der CI ubuntu ohne Karte, in der Cloud-Bahn im Xvfb-Fenster mit Software-WebGL lauffähig); keine Zeile braucht eine echte GPU — die GPU-Wände stehen nur im Job `echt` und nie in dieser Tafel.", "");
for (const c of [...T.klassen].sort((a, b) => b.min - a.min)) {
  if (!c.koepfe) continue;
  const s = c.schritte.reduce((a, x) => a + x.sek, 0);
  z.push("### " + c.name + " — `" + c.regex + "`", "");
  z.push(c.koepfe + " Köpfe · " + c.mitEigenRot + " mit eigenem Rot · " + c.min + " Job-Minuten · Liste " + c.schritte.length + " Befehle, " + mm(s) + (c.schritte.length ? "" : (c.name === "post-vision" || c.name === "docs" ? " — LEER: kein Kopf, der NUR diese Pfade fasste, wurde in 7 Tagen eigen-rot; das Rot kam mit dem Code daneben" : " — keine Linse ≥ 3 eigene Rote hier; es greift grund-code")), "");
  if (c.schritte.length) { z.push("| Befehl | n von m | CI-Dauer | Art |", "|---|---|---|---|"); for (const x of c.schritte) z.push("| `" + (x.befehl || "–").replace(/\|/g, "\|") + "` | " + x.n + " von " + x.m + " | " + mm(x.sek) + " | " + (x.browser ? "Chromium" : "Node") + (x.job === "puls" ? " · Puls" : "") + " |"); z.push(""); }
}
z.push("## Die Würfel (rot, im Neulauf am selben Kopf grün)", "");
z.push("| Schritt | Neulauf grün | Quote |", "|---|---|---|");
for (const [n, [a, b]] of Object.entries(W).filter(([, [a]]) => a >= 2).sort((x, y) => y[1][1] / y[1][0] - x[1][1] / x[1][0] || y[1][0] - x[1][0])) z.push("| " + n.slice(0, 90) + " | " + b + " von " + a + " | " + pc(b, a) + (a >= 3 && b / a >= 2 / 3 ? " · WÜRFEL-SCHRITT" : "") + " |");
z.push("", "Ein WÜRFEL-SCHRITT (≥ 3 Neuläufe, ≥ 2/3 grün) zählt nie als eigenes Rot und steht in keiner Liste; die Mehrspieler-Wand führt.", "");
z.push("## Methode", "");
z.push("1. Läufe „Code-Check“ über die API (7 Tage), Jobs aller Versuche mit Schritten; Versuch 1 urteilt: ein roter Job = rot (auch wenn der Lauf danach abgebrochen wurde), sonst ein abgebrochener = abgebrochen.");
z.push("2. Basis je Kopf: merge-base mit origin/main; ist der Kopf schon gelandet, der main zur Zeit seines ersten Laufs. Diff = `git diff --name-only <basis> <kopf>`.");
z.push("3. Roter Schritt: GEERBT, wenn er am main-Lauf der Basis rot war; WÜRFEL, wenn derselbe Schritt am selben Kopf später grün lief; sonst EIGEN (Würfel-Schritte ausgenommen).");
z.push("4. Je Klasse gierig die Schritte mit den meisten gefangenen eigen-roten Batterien je CI-Sekunde bis ≥ 80 %; dazu grund-code für jeden Code-Diff bis 20 min.");
z.push("5. Der Fang ist dieselbe `plan()`-Funktion wie in vor-schub.cjs: die Vereinigung der Klassen-Listen nach Treffer je Sekunde, geschnitten bei 20 min; gefangen = mindestens ein eigenes Rot im Lauf. Dauer = CI-Median, der Laptop braucht mehr.", "");
fs.writeFileSync("vor-schub.md", z.join("\n") + "\n");
console.log(z.length, "Zeilen");
