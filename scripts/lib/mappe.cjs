"use strict";
// DIE MAPPE (netz1 8.12.; Wort des Schöpfers ≈ 11:55: „am schluss sollten die macher dir eine arbeit übergeben, eine art in tabellenform,
// bei der zwischenpräsentation ebenfalls, die bilder und diagramme, etc. alles das sie er stellt, auswertung etc. (kompakt quasi IPERKA
// ausgeben) … Wir machen schon alles als teilschritte aber die automatische bündelung und übersicht fehlt“): die Abgabe eines Machers ist
// EINE Seite aus dem Stand der Tür — je IPERKA-Buchstabe sein Blatt als Tabelle (Nutzwert mit Σ G × E, Soll-Ist mit Urteil je Zahl), die
// Bilder nebeneinander, die Karte mit LEHRE · UMWEG · QUELLE · GRIFF, und die Spalte „Soll aus dem Brief ↔ Ist“: was der Brief verlangt
// und fehlt, steht ROT sichtbar, nie eine Weigerung. Band: Sobek & Smalley 2008 (Toyota A3: die ganze Arbeit auf EINEM Blatt, ≈ 7
// Felder, lesbar in ≈ 5 min); Tufte 2001 (small multiples: Bilder gleicher Größe nebeneinander, der Vergleich ohne Blättern).
const fs = require("fs");
const path = require("path");

const MAPPE = Object.freeze({ bildMax: 9, bildPx: 380, endung: /\.(png|jpe?g|webp)$/i, rollen: ["Referenz", "vorher", "nachher", "Sicht der Referenz"], fahrt: /^[\w.-]+?-(fahrt|reise)-/ }); // prettier-ignore
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]); // prettier-ignore
const tagVon = (jetzt) => { const d = new Date(jetzt); return String(d.getDate()).padStart(2, "0") + String(d.getMonth() + 1).padStart(2, "0"); }; // prettier-ignore

// der Blatt-Ort des Geräts (dieselbe Vorlage wie der Brief, scripts/lib/brief.cjs: `git config werkbank.blaetter`, sonst
// <Hauptbaum>/artifacts/meister-{tag}) → der Ordner von heute
function mappeOrdner(root, jetzt = Date.now()) {
    const g = (k) => { try { return require("child_process").execFileSync("git", ["-C", root, ...k], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], windowsHide: true }).trim(); } catch { return ""; } }; // prettier-ignore
    const v = g(["config", "--get", "werkbank.blaetter"]) || `${path.dirname(path.resolve(root, g(["rev-parse", "--git-common-dir"]) || ".git")).replace(/\\/g, "/")}/artifacts/meister-{tag}`; // prettier-ignore
    return v.replace("{tag}", tagVon(jetzt));
}

// (rein) die Bilder der Mappe: die vier der Karte (A) zuerst mit ihrer Rolle, dann die eigenen Bilder des Machers im Blatt-Ort
// (`<macher>-*.png|jpg`, die neuesten zuerst, ohne die Mappe selbst) — `dateien` [{ pfad, ms }] → [{ pfad, name, rolle }]
function mappeBilder(s, dateien = []) {
    const A = (s && s.blaetter && s.blaetter.A) || null;
    const aus = (A && Array.isArray(A.bilder) ? A.bilder : []).map((p, i) => ({ pfad: p, name: path.basename(p), rolle: MAPPE.rollen[i] || "" })); // prettier-ignore
    const da = new Set(aus.map((b) => path.resolve(b.pfad).toLowerCase()));
    for (const d of [...dateien].sort((a, b) => b.ms - a.ms)) {
        if (aus.length >= MAPPE.bildMax) break;
        if (!MAPPE.endung.test(d.pfad) || /-mappe\./.test(d.pfad) || da.has(path.resolve(d.pfad).toLowerCase())) continue;
        const art = (MAPPE.fahrt.exec(path.basename(d.pfad)) || [])[1];
        aus.push({ pfad: d.pfad, name: path.basename(d.pfad), rolle: art ? (art === "reise" ? "Reise" : "Fahrt") : "", ...(d.fahrt ? { fahrt: d.fahrt } : {}) }); // prettier-ignore
    }
    return aus;
}
// (Platte) DAS BLATT EINER FAHRT neben ihrem Streifen (`<macher>-fahrt-….json`, scripts/lib/fahrt.cjs): die Zahl der Sprünge, bei der
// Reise das ΔBild erst ↔ gestanden
function fahrtBlatt(pfad) {
    try {
        const j = JSON.parse(fs.readFileSync(pfad.replace(MAPPE.endung, ".json"), "utf8"));
        // die Fahrt: Sprünge, STUMM (die Achse erreicht das Bild nicht), die Tür-Zeit der Welt-Fahrt; die Reise: ΔBild erst ↔ gestanden
        const tuer = j.tuer ? ` · Tür ${j.tuer.s} s in ${j.tuer.akte} Akten` : "";
        return Array.isArray(j.spruenge) ? `${j.spruenge.length} Sprung${/STUMM/.test(j.zeile || "") ? " · STUMM" : ""} · ${j.achse ? j.achse.name : ""}${tuer}` : j.dBild != null ? `ΔBild ${j.dBild} erst ↔ gestanden` : null; // prettier-ignore
    } catch {
        return null;
    }
}

// (rein) SOLL AUS DEM BRIEF ↔ IST: je Forderung des Briefs (champion.md IPERKA, die Form der Karte) eine Zeile — fehlt sie, steht sie ROT
function mappeSoll(s, bilder = []) {
    const B = (s && s.blaetter) || {};
    const kRot = B.K ? (B.K.rot || []).length : 0;
    const R = (B.A && B.A.reflexion) || {};
    const studio = bilder.find((b) => /studio|neben/i.test(b.name) && !/^(Fahrt|Reise)$/.test(b.rolle));
    const fahrt = bilder.filter((b) => b.rolle === "Fahrt" || b.rolle === "Reise");
    const z = [
        ["Ort und Zahl (Zeile 5 des Briefs)", s && s.ort && String(s.ort).slice(0, 240), !!(s && s.ort)],
        ["I Pflichtenheft mit Quelle (Jahr, Zahl)", B.I && `${B.I.summe} · Q ${(B.I.quelle || []).join(" | ")}`, !!B.I],
        ["P Morphkasten mit Pfad", B.P && B.P.summe, !!B.P],
        ["E Nutzwert Σ G × E", B.E && B.E.summe, !!B.E],
        ["K Soll-Ist, jede Zahl im Soll", B.K && `${B.K.summe}${kRot ? ` · ${kRot} rot` : ""}`, !!B.K && !kRot],
        // DER WERKTISCH (netz1 8.12.; nah1 wählte im Morphkasten „Welt 4496“ als Tausch-Ort, der Brief nannte ein Studio — es stand grün):
        // Zeile 2 des Briefs ↔ die gewählte Lösung der Teilfunktion „Tausch-Ort · Werktisch · Ort“
        werktischZeile(s, B.P),
        ["Studio-Bild neben Referenz", studio && studio.name, !!studio],
        // DIE FAHRT (fahrt1 8.12.): ein Übergang zeigt sich als Serie über EINE Achse mit gezählten Sprüngen, nie als Einzelbild
        // (`studio <name> reihe --fahrt …`, `fahrt …`, `reise …` legen den Streifen in den Blatt-Ort)
        ["R Fahrt: der Übergang als Streifen einer Achse, Sprünge gezählt", fahrt.map((b) => `${b.name}${b.fahrt ? ` (${b.fahrt})` : ""}`).join(" · "), fahrt.length > 0], // prettier-ignore
        ["A Karte: Referenz · vorher · nachher · Sicht", B.A && `${(B.A.bilder || []).length} Bilder · ${B.A.summe}`, !!B.A && (B.A.bilder || []).length === 4],
        ["LEHRE · UMWEG · QUELLE · GRIFF", B.A && ["LEHRE", ...Object.keys(R).map((k) => k.toUpperCase())].join(" · "), !!B.A && Object.keys(R).length === 3],
    ];
    return z.map(([soll, ist, ok]) => ({ soll, ist: ist ? String(ist) : "fehlt", ok: !!ok }));
}

// (rein) Werktisch aus dem Brief ↔ gewählter Tausch-Ort im Morphkasten → [Soll, Ist, ok]: grün, wenn der Brief „ohne Studio: …“ sagt oder
// die gewählte Lösung das Studio des Briefs (oder „Studio“) nennt
function werktischZeile(s, P) {
    const wt = String((s && s.werktisch) || "").replace(/\s+/g, " ").trim();
    const i = P ? (P.zeilen || []).findIndex((z) => /tausch-?ort|werktisch|\bort\b/i.test(String(z[0]))) : -1;
    const j = i >= 0 ? ((P.mark || []).find((m) => m[0] === i) || [])[1] : null;
    const gewaehlt = i >= 0 && j != null ? String(P.zeilen[i][j] || "") : "";
    const studio = (/worlds\/([\w-]+)/.exec(wt) || [])[1];
    const ok = !!gewaehlt && (/ohne Studio/i.test(wt) || /studio/i.test(gewaehlt) || (!!studio && gewaehlt.includes(studio)));
    return [`Werktisch aus dem Brief (${wt.slice(0, 90) || "kein Brief"}) ↔ Tausch-Ort im Morphkasten`, gewaehlt || (P ? "kein Tausch-Ort im Morphkasten" : ""), ok]; // prettier-ignore
}
// (rein) DAS SOLL-IST JE RUNDE: Größe · Soll · vorher · K1 · K2 · K3 (je Runde ihr „nachher“, grün im Soll, rot daneben)
function rundenTabelle(K, runden) {
    const { sollErfuellt } = require("./schritt.cjs");
    const R = runden && runden.length ? runden : [K];
    const kopf = `<tr><th>Größe</th><th>Soll</th><th>vorher</th>${R.map((_, i) => `<th>K${i + 1}</th>`).join("")}</tr>`;
    const zeilen = (K.zeilen || []).map((z) => {
        const je = R.map((r) => ((r.zeilen || []).find((x) => x[0] === z[0]) || [])[3]);
        return `<tr><td>${esc(z[0])}</td><td>${esc(z[1])}</td><td>${esc(z[2])}</td>${je.map((v) => { const o = v == null ? null : sollErfuellt(z[1], v); return `<td class="${o === true ? "gut" : o === false ? "rot" : ""}">${esc(v == null ? "—" : v)}</td>`; }).join("")}</tr>`; // prettier-ignore
    });
    return `<table>${kopf}${zeilen.join("")}</table>`;
}
// (rein) ein Blatt als Tabelle: Kopf, Zeilen, grüne (`mark`) und rote (`rot`) Zellen — so, wie die Kachel es zeichnet
function blattTabelle(b) {
    const hat = (L, i, j) => (L || []).some((m) => m && m[0] === i && m[1] === j);
    const kopf = `<tr>${(b.kopf || []).map((k) => `<th>${esc(k)}</th>`).join("")}</tr>`;
    const zeilen = (b.zeilen || []).map((r, i) => `<tr>${r.map((c, j) => `<td class="${hat(b.rot, i, j) ? "rot" : hat(b.mark, i, j) ? "gut" : ""}">${esc(c)}</td>`).join("")}</tr>`).join(""); // prettier-ignore
    return `<table>${kopf}${zeilen}</table>`;
}

// (rein) DIE SEITE → HTML; die Bilder relativ zum Ordner der Mappe (sie liegt neben ihnen), sonst als file-Pfad
function mappeHtml(autor, s, { bilder = [], soll = mappeSoll(s, bilder), ordner = "", geraet = "", jetzt = Date.now(), kopf = "" } = {}) {
    const B = (s && s.blaetter) || {};
    const rel = (p) => { const r = path.relative(ordner || ".", p); return (r.startsWith("..") || path.isAbsolute(r) ? "file:///" + path.resolve(p) : r).replace(/\\/g, "/"); }; // prettier-ignore
    const zeit = new Date(jetzt).toTimeString().slice(0, 5);
    const name = { I: "Pflichtenheft", P: "Morphkasten", E: "Nutzwert", K: "Soll-Ist", A: "Karte" };
    const blatt = (b) => {
        const x = B[b];
        if (!x) return `<section><h2>${b} · ${name[b]}</h2><p class="rot">fehlt</p></section>`;
        const unter = b === "I" && x.quelle ? `<p>Quelle: ${esc(x.quelle.join(" | "))}${x.referenz ? ` · Referenz ${esc(x.referenz)}` : ""}</p>` : "";
        const runden = b === "K" ? (s && s.kRunden) || [] : [];
        const sum = b === "K" && runden.length ? `Runde ${runden.length} von 3 · ${x.summe || ""}` : x.summe || "";
        return `<section><h2>${b} · ${name[b]} <small>${esc(sum)}</small></h2>${b === "K" ? rundenTabelle(x, runden) : blattTabelle(x)}${unter}</section>`; // prettier-ignore
    };
    const fehl = soll.filter((z) => !z.ok).length;
    return `<!doctype html><html><head><meta charset="utf-8"><title>Mappe ${esc(autor)}</title><style>
body{font:13px/1.35 system-ui,Segoe UI,sans-serif;margin:16px;background:#14161a;color:#e8e8e8;width:1240px}
h1{font-size:20px;margin:0 0 4px}h2{font-size:15px;margin:14px 0 4px}small{color:#9aa;font-weight:normal}
table{border-collapse:collapse;margin:2px 0}th,td{border:1px solid #3a3f47;padding:3px 7px;text-align:left;vertical-align:top;max-width:420px}
th{background:#252a31}.gut{background:#1f4d2c}.rot{background:#6b1f22;color:#fff}p.rot{padding:3px 7px;display:inline-block}
.bilder{display:flex;flex-wrap:wrap;gap:8px}.bilder figure{margin:0;width:${MAPPE.bildPx}px}.bilder img{width:${MAPPE.bildPx}px;border:1px solid #3a3f47}.bilder figure.fahrt,.bilder figure.fahrt img{width:1236px}
figcaption{color:#aab;font-size:12px}.kopf{color:#aab}
</style></head><body>
<h1>Mappe ${esc(autor)} · ${esc((s && s.buchstabe) || "?")} (${esc((s && s.verlauf) || "")})</h1>
<div class="kopf">${esc(geraet)} · ${zeit}${kopf ? ` · Kopf ${esc(kopf)}` : ""} · ${esc((s && s.zeile) || "")}</div>
<section><h2>Soll aus dem Brief ↔ Ist <small>${soll.length - fehl} von ${soll.length}${fehl ? ` · ${fehl} ROT` : ""}</small></h2>
<table><tr><th>Soll aus dem Brief</th><th>Ist</th></tr>${soll.map((z) => `<tr><td>${esc(z.soll)}</td><td class="${z.ok ? "gut" : "rot"}">${esc(z.ist)}</td></tr>`).join("")}</table></section>
${["I", "P", "E", "K", "A"].map(blatt).join("\n")}
<section><h2>Bilder <small>${bilder.length}</small></h2><div class="bilder">${bilder.map((b) => `<figure${/^(Fahrt|Reise)$/.test(b.rolle) ? ' class="fahrt"' : ""}><img src="${esc(rel(b.pfad))}"><figcaption>${esc(b.rolle ? `${b.rolle} · ${b.name}` : b.name)}${b.fahrt ? ` · ${esc(b.fahrt)}` : ""}</figcaption></figure>`).join("") || '<p class="rot">kein Bild</p>'}</div></section>
</body></html>`;
}

// DIE MAPPE SCHREIBEN: Ordner, Bilder des Machers, Seite → { html, png, soll, fehl } (das PNG zeichnet die Tür, `/mappe`)
function mappeSchreiben(root, autor, s, o = {}) {
    const jetzt = o.jetzt || Date.now();
    const ordner = o.ordner || mappeOrdner(root, jetzt);
    fs.mkdirSync(ordner, { recursive: true });
    const dateien = fs.readdirSync(ordner).filter((n) => n.startsWith(`${autor}-`)).map((n) => { const p = path.join(ordner, n); return { pfad: p, ms: fs.statSync(p).mtimeMs, ...(MAPPE.fahrt.test(n) && MAPPE.endung.test(n) ? { fahrt: fahrtBlatt(p) } : {}) }; }); // prettier-ignore
    const bilder = mappeBilder(s, dateien);
    const soll = mappeSoll(s, bilder);
    const html = path.join(ordner, `${autor}-mappe.html`);
    fs.writeFileSync(html, mappeHtml(autor, s, { bilder, soll, ordner, geraet: o.geraet || require("os").hostname(), jetzt, kopf: o.kopf || "" }));
    return { html, png: path.join(ordner, `${autor}-mappe.png`), soll, fehl: soll.filter((z) => !z.ok).length, bilder: bilder.length };
}
const mappeZeile = (m) => `MAPPE ${m.png.replace(/\\/g, "/")} · Soll aus dem Brief ↔ Ist ${m.soll.length - m.fehl} von ${m.soll.length}${m.fehl ? ` (fehlt: ${m.soll.filter((z) => !z.ok).map((z) => z.soll).join(" · ")})` : ""} · ${m.bilder} Bilder`; // prettier-ignore

function mappeSelbsttest() {
    const f = [];
    const S = require("./schritt.cjs");
    const I = S.blattNorm("I", S.blattText("I", "M Bild über den Raum | ≥ 1000000 ; Q Perforce 2025 | exit 0").roh).blatt;
    const E = S.blattNorm("E", S.blattText("E", "I | II ; Treue | 40 | 8 | 6 ; Kosten | 20 | 5 | 6").roh).blatt;
    const K = S.blattNorm("K", S.blattText("K", "Bild B | ≥ 1000000 | 0 | 1300000 ; Neustarts | ≤ 0 | 1 | 2").roh).blatt;
    const s = { buchstabe: "K", verlauf: "IEK", zeile: "<script>", ort: "", blaetter: { I, E, K } };
    const bilder = mappeBilder(s, [{ pfad: "/b/n1-vorher.png", ms: 1 }, { pfad: "/b/n1-mappe.png", ms: 3 }, { pfad: "/b/n1-studio-neben.jpg", ms: 2 }]); // prettier-ignore
    if (bilder.map((b) => b.name).join() !== "n1-studio-neben.jpg,n1-vorher.png") f.push(`Bilder: ${bilder.map((b) => b.name)} (die Mappe nie, neueste zuerst)`);
    const soll = mappeSoll(s, bilder);
    const rot = soll.filter((z) => !z.ok).map((z) => z.soll.split(" ")[0]);
    if (rot.join() !== "Ort,P,K,Werktisch,R,A,LEHRE") f.push(`Soll ↔ Ist ROT: ${rot} (Soll Ort,P,K,Werktisch,R,A,LEHRE — fehlend und das rote Soll-Ist, das Studio-Bild steht, die Fahrt fehlt)`);
    // die Fahrt: ein Streifen im Blatt-Ort trägt die Zeile R, mit seiner Zahl der Sprünge
    const mitFahrt = mappeBilder(s, [{ pfad: "/b/n1-fahrt-tetrapoda-regler-alter.jpg", ms: 4, fahrt: "0 Sprung · regler:alter" }]);
    const zf = mappeSoll(s, mitFahrt).find((z) => /^R Fahrt/.test(z.soll));
    if (!zf || !zf.ok || !/0 Sprung/.test(zf.ist) || mitFahrt[0].rolle !== "Fahrt") f.push(`die Fahrt trägt die Zeile R nicht: ${JSON.stringify(zf)}`);
    const h = mappeHtml("n1", s, { bilder, soll, ordner: "/b", jetzt: 0 });
    if (!/<td class="gut">420<\/td>/.test(h) || !/<td class="rot">2<\/td>/.test(h)) f.push("die Tabellen tragen nicht Σ G × E (Sieger grün) und das Soll-Ist (rot je Zahl)");
    if (/<script>/.test(h)) f.push("die Seite trägt eine Zeile des Machers roh (Winkel)");
    if (!/P · Morphkasten<\/h2><p class="rot">fehlt/.test(h)) f.push("ein fehlendes Blatt steht nicht ROT");
    // die Runden als Spalten: K1 rot, K2 im Soll; der Werktisch „worlds/x“ ↔ gewählt „Welt 4496“ steht rot, „Studio x“ grün
    const K2 = S.blattNorm("K", S.blattText("K", "Neustarts | ≤ 0 | 1 | 0").roh).blatt;
    const K1 = S.blattNorm("K", S.blattText("K", "Neustarts | ≤ 0 | 1 | 2").roh).blatt;
    const hr = mappeHtml("n1", { ...s, blaetter: { ...s.blaetter, K: K2 }, kRunden: [K1, K2] }, { bilder: [], ordner: "/b", jetzt: 0 });
    if (!/<th>K1<\/th><th>K2<\/th>/.test(hr) || !/<td class="rot">2<\/td><td class="gut">0<\/td>/.test(hr) || !/Runde 2 von 3/.test(hr)) f.push("die Runden stehen nicht als Spalten K1 · K2 mit Urteil je Zahl");
    const P = (stern) => S.blattNorm("P", S.blattText("P", `Tausch-Ort | ${stern ? "*" : ""}Studio x | ${stern ? "" : "*"}Welt 4496`).roh).blatt;
    const wt = (p) => werktischZeile({ werktisch: "2. WERKTISCH: worlds/x neben der Referenz" }, p)[2];
    if (wt(P(false)) !== false || wt(P(true)) !== true) f.push(`Werktisch ↔ Tausch-Ort: Welt ${wt(P(false))}, Studio ${wt(P(true))} (Soll false, true)`);
    return f;
}

module.exports = { MAPPE, mappeOrdner, mappeBilder, mappeSoll, mappeHtml, mappeSchreiben, mappeZeile, mappeSelbsttest };
