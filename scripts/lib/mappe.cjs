"use strict";
// DIE MAPPE (netz1 8.12.; Wort des Schöpfers ≈ 11:55: „am schluss sollten die macher dir eine arbeit übergeben, eine art in tabellenform,
// bei der zwischenpräsentation ebenfalls, die bilder und diagramme, etc. alles das sie er stellt, auswertung etc. (kompakt quasi IPERKA
// ausgeben) … Wir machen schon alles als teilschritte aber die automatische bündelung und übersicht fehlt“): die Abgabe eines Machers ist
// EINE Seite aus dem Stand der Tür — je IPERKA-Buchstabe sein Blatt als Tabelle (Nutzwert mit Σ G × E, Soll-Ist mit Urteil je Zahl), die
// Bilder nebeneinander, die Karte mit LEHRE · GLIED · QUELLE · GRIFF, dazu GLIED und STÜTZE (kette1), und die Spalte „Soll aus dem Brief ↔ Ist“: was der Brief verlangt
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

// DIE ART DES BRIEFS (rein; mappe2 8.12., Schöpfer: „war mappe wirklich fertig, schien noch rote felder zu haben“): jede Zeile der Mappe ist
// eine Funktion von Brief und Kopf, nie eine feste Farbe — `s.ort`/`s.werktisch` fehlen ganz, wenn an dieser Tür kein Brief liegt
// (scripts/lib/schritt.cjs `schrittBild`), "" heißt ein Brief ohne fünf Zeilen → "ohne" | "leer" | "ohneStudio" | "studio"
function briefArt(s) {
    if (!s || (s.ort === undefined && s.werktisch === undefined)) return "ohne";
    if (/ohne Studio/i.test(String(s.werktisch || ""))) return "ohneStudio";
    return s.ort ? "studio" : "leer";
}
// (rein) SOLL AUS DEM BRIEF ↔ IST: je Forderung des Briefs (champion.md IPERKA, die Form der Karte) eine Zeile — fehlt sie, steht sie ROT;
// fordert der Brief sie nicht (ohne Studio: kein Studio-Bild, keine Fahrt), fällt sie; was erst der Kopf bringt (der Rumpf) oder ein
// fehlender Brief nicht sagen kann, steht OHNE (grau, zählt nicht). Band: GitHub Checks API (2025) — 8 Schlüsse eines Laufs, rot ist
// nur `failure` (mit `timed_out`, `action_required`); `neutral` und `skipped` sind eigene Zustände und halten keinen Merge.
// `kopf` der Rumpf der gelandeten Köpfe (`kopfRumpf`) oder null (noch kein Kopf)
function mappeSoll(s, bilder = [], kopf = null, glied = undefined) {
    const B = (s && s.blaetter) || {};
    const art = briefArt(s);
    const kRot = B.K ? (B.K.rot || []).length : 0;
    const kN = B.K ? (B.K.zeilen || []).length : 0;
    const kGut = B.K ? (B.K.mark || []).length : 0;
    const studio = bilder.find((b) => /studio|neben/i.test(b.name) && !/^(Fahrt|Reise)$/.test(b.rolle));
    const fahrt = bilder.filter((b) => b.rolle === "Fahrt" || b.rolle === "Reise");
    const F = (kopf && kopf.felder) || {};
    const ort = art === "ohne" ? "ohne Brief an dieser Tür" : art === "leer" ? "der Brief trägt keine fünf Zeilen" : String(s.ort || "").slice(0, 240);
    const z = [
        ["Ort und Zahl (Zeile 5 des Briefs)", ort, art === "ohne" ? "ohne" : !!s.ort],
        ["I Pflichtenheft mit Quelle (Jahr, Zahl)", B.I && `${B.I.summe} · Q ${(B.I.quelle || []).join(" | ")}`, !!B.I],
        ["P Morphkasten mit Pfad", B.P && B.P.summe, !!B.P],
        ["E Nutzwert Σ G × E", B.E && B.E.summe, !!B.E],
        // grün nur bei n von n: eine Größe ohne Urteil (keine Zahl) steht so wenig im Soll wie eine rote (Beck 2002: ein Test, der ohne
        // Erfüllung grün steht, ist schlimmer als keiner)
        ["K Soll-Ist, jede Zahl im Soll", B.K && `${B.K.summe}${kRot ? ` · ${kRot} rot` : ""}${kN - kGut - kRot > 0 ? ` · ${kN - kGut - kRot} ohne Urteil` : ""}`, !!B.K && kN > 0 && kGut === kN], // prettier-ignore
        // DER WERKTISCH (netz1 8.12.; nah1 wählte im Morphkasten „Welt 4496“ als Tausch-Ort, der Brief nannte ein Studio — es stand grün):
        // Zeile 2 des Briefs ↔ die gewählte Lösung der Teilfunktion „Tausch-Ort · Werktisch · Ort“
        art === "ohne" ? ["Werktisch aus dem Brief ↔ Tausch-Ort im Morphkasten", "ohne Brief an dieser Tür", "ohne"] : werktischZeile(s, B.P),
        ...(art === "studio" || art === "leer"
            ? [
                  ["Studio-Bild neben Referenz", studio && studio.name, !!studio],
                  // DIE FAHRT (fahrt1 8.12.): ein Übergang zeigt sich als Serie über EINE Achse mit gezählten Sprüngen, nie als Einzelbild
                  // (`studio <name> reihe --fahrt …`, `fahrt …`, `reise …` legen den Streifen in den Blatt-Ort)
                  ["R Fahrt: der Übergang als Streifen einer Achse, Sprünge gezählt", fahrt.map((b) => `${b.name}${b.fahrt ? ` (${b.fahrt})` : ""}`).join(" · "), fahrt.length > 0], // prettier-ignore
              ]
            : []),
        ["A Karte: Referenz · vorher · nachher · Sicht", B.A && `${(B.A.bilder || []).length} Bilder · ${B.A.summe}`, !!B.A && (B.A.bilder || []).length === 4],
        // DIE KARTE DES KOPFS: LEHRE · GLIED · QUELLE · GRIFF stehen EINMAL, im Commit-Rumpf (`kopfRumpf`) — vor dem ersten Kopf OHNE
        kopf
            ? ["LEHRE · GLIED · QUELLE · GRIFF (Commit-Rumpf)", RUMPF.felder.map((k) => `${k.toUpperCase()} ${F[k] ? "✓" : "fehlt"}`).join(" · ") + ` · ${kopf.koepfe.map((h) => h.slice(0, 10)).join(" ")}`, RUMPF.felder.every((k) => F[k])] // prettier-ignore
            : ["LEHRE · GLIED · QUELLE · GRIFF (Commit-Rumpf)", "kommt mit dem Kopf — `LEHRE <macher>: …` · `GLIED …` · `Quelle: …` · `GRIFF …` im Rumpf", "ohne"], // prettier-ignore
        // (kette1) DAS GLIED UND SEINE STÜTZE: das Glied der Kette aus dem Rumpf (`GLIED <macher>: <Domäne>/<Glied>`), vor dem Kopf aus Zeile 1
        // des Briefs; die Stütze ist die gemessene Realität mit Zahl, Quelle und Jahr (Quelle im Rumpf, vor dem Kopf das Q des Pflichtenhefts)
        gliedZeile(F.glied, glied, !!kopf),
        stuetzeZeile(F.quelle || (B.I && (B.I.quelle || []).join(" | ")) || "", B.I && B.I.referenz),
    ];
    return z.map(([soll, ist, st]) => ({ soll, ist: ist ? String(ist) : "fehlt", ok: st === true, ...(st === "ohne" ? { ok: true, ohne: true } : {}) })); // prettier-ignore
}

// (rein, kette1) DIE ZEILE GLIED: `rumpf` das Feld GLIED des Rumpfs, `brief` das Glied aus Zeile 1 des Briefs (undefined: kein Brief an dieser
// Tür, "": ein Brief ohne Glied — vor dem 9.12.), `mitKopf` ein Kopf ist gelandet → [Soll, Ist, ok]; ein Glied, das kein Glied der neun
// Ketten ist (scripts/lib/kette.cjs `gliedFinden`), steht ROT
function gliedZeile(rumpf, brief, mitKopf) {
    const soll = "GLIED der Kette (Zeile 1 des Briefs · Rumpf `GLIED <macher>: <Domäne>/<Glied>`)";
    const echt = (t) => !require("./kette.cjs").gliedFinden(String(t).split(/[\s·—,;(]/)[0]).fehler;
    if (mitKopf) return [soll, rumpf ? rumpf : "fehlt im Rumpf", !!rumpf && echt(rumpf)];
    if (brief === undefined) return [soll, "kommt mit dem Kopf (kein Brief an dieser Tür)", "ohne"];
    if (!brief) return [soll, "der Brief nennt kein Glied (Zeile 1 ohne „GLIED:“)", false];
    return [soll, `${brief} (aus dem Brief, der Rumpf trägt es mit dem Kopf)`, echt(brief) ? "ohne" : false];
}
// (rein, kette1) DIE ZEILE STÜTZE: das gemessene Bild der Realität ist die Stütze auf unterster Ebene — eine Quelle mit Jahr UND einer Zahl
// neben dem Jahr (Pharr et al. 2023, Lagarde & de Rousiers 2014: jede Zahl gemessen) → [Soll, Ist, ok]
const STUETZE_JAHR = /\b(1[89]\d\d|20\d\d)\b/;
function stuetzeZeile(quelle, referenz = "") {
    const q = String(quelle || "").trim();
    const ohneJahr = q.replace(STUETZE_JAHR, " ");
    const ok = STUETZE_JAHR.test(q) && /\d/.test(ohneJahr);
    const ist = q ? `${q.slice(0, 200)}${referenz ? ` · Bild ${String(referenz).slice(0, 80)}` : ""}${ok ? "" : STUETZE_JAHR.test(q) ? " — ohne Zahl neben dem Jahr" : " — ohne Jahr"}` : "";
    return ["STÜTZE: Messung oder Foto der Realität mit Zahl, Quelle, Jahr", ist, ok];
}
// (rein) Werktisch aus dem Brief ↔ gewählter Tausch-Ort im Morphkasten → [Soll, Ist, ok]: grün, wenn der Brief „ohne Studio: …“ sagt (die
// Werkbank selbst ist der Werktisch, ein Tausch-Ort im Kasten ist dann frei) oder die gewählte Lösung das Studio des Briefs (oder „Studio“) nennt
function werktischZeile(s, P) {
    const wt = String((s && s.werktisch) || "").replace(/\s+/g, " ").trim();
    const i = P ? (P.zeilen || []).findIndex((z) => /tausch-?ort|werktisch|\bort\b/i.test(String(z[0]))) : -1;
    const j = i >= 0 ? ((P.mark || []).find((m) => m[0] === i) || [])[1] : null;
    const gewaehlt = i >= 0 && j != null ? String(P.zeilen[i][j] || "") : "";
    const studio = (/worlds\/([\w-]+)/.exec(wt) || [])[1];
    const ohne = /ohne Studio/i.test(wt);
    const ok = ohne || (!!gewaehlt && (/studio/i.test(gewaehlt) || (!!studio && gewaehlt.includes(studio))));
    return [`Werktisch aus dem Brief (${wt.slice(0, 90) || "Brief ohne Zeile 2"}) ↔ Tausch-Ort im Morphkasten`, gewaehlt || (ohne ? "die Werkbank selbst (ohne Studio)" : P ? "kein Tausch-Ort im Morphkasten" : ""), ok]; // prettier-ignore
}

// DER RUMPF DES KOPFS (mappe2): die vier Zeilen der Reflexion stehen im Commit-Rumpf — `LEHRE <macher>: …`, `GLIED …: …`, `GRIFF …: …`
// (groß, so trifft kein Satz der Prosa) und `Quelle: …` / `Quelle und Band: …` / `QUELLE …: …`; je Feld die erste Zeile
const RUMPF = Object.freeze({ felder: ["lehre", "glied", "quelle", "griff"], zeile: /^\s*(LEHRE|GLIED|GRIFF|QUELLE|Quelle)(?=[\s/:(])([^:\n`]{0,40}):\s*(\S.*)$/, stundenVor: 1 }); // prettier-ignore
function rumpfFelder(text) {
    const o = {};
    for (const z of String(text || "").split("\n")) {
        const m = RUMPF.zeile.exec(z);
        const k = m && m[1].toLowerCase();
        if (k && !o[k]) o[k] = m[3].trim().slice(0, 240);
    }
    return o;
}
// (rein) die gelandeten Köpfe eines Zweigs: `hashes` seine Taten im Ref-Log (Commit, Amend, Ende eines Rebase — nie „Created from“, das ist
// der Kopf eines anderen; scripts/lib/brief.cjs `reflogTaten`), `linie` der Text von `git log --format=%x01%H%x02%B` über die Linie (und
// den Kopf) → { koepfe: [hash, neueste zuerst], felder } | null (kein Kopf gelandet). Je Feld gilt der jüngste Kopf, der es trägt (tuer1:
// LEHRE · GLIED · GRIFF im ersten Kopf, Quelle in beiden)
function kopfAus(hashes, linie, kopf = "") {
    const taten = new Set(hashes || []);
    const koepfe = [];
    const felder = {};
    for (const blk of String(linie || "").split("\x01").filter(Boolean)) {
        const [h, rumpf] = blk.split("\x02");
        const hash = (h || "").trim();
        if (!taten.has(hash) && !(kopf && hash.startsWith(kopf))) continue;
        koepfe.push(hash);
        for (const [k, v] of Object.entries(rumpfFelder(rumpf))) if (!felder[k]) felder[k] = v;
    }
    return koepfe.length ? { koepfe, felder } : null;
}
// DER RUMPF LESEN (zwei git-Rufe): Ref-Log des Zweigs <macher> im gemeinsamen Klon, die Linie seit seiner ersten Tat → `kopfAus`
function kopfRumpf(root, autor, kopf = "") {
    const g = (k) => { try { return require("child_process").execFileSync("git", ["-C", root, ...k], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], windowsHide: true, maxBuffer: 1 << 26 }); } catch { return ""; } }; // prettier-ignore
    const taten = require("./brief.cjs").reflogTaten(path.join(path.resolve(root, g(["rev-parse", "--git-common-dir"]).trim() || ".git"), "logs", "refs", "heads", autor)); // prettier-ignore
    if (!taten.length && !kopf) return null;
    const ab = Math.min(...taten.map((t) => t.ms)) / 1000;
    const was = taten.length ? [`--since=@${Math.floor(ab - RUMPF.stundenVor * 3600)}`, ...(kopf ? [kopf] : []), "origin/welt"] : ["-1", kopf];
    return kopfAus(taten.map((t) => t.h), g(["log", "--no-merges", "--format=%x01%H%x02%B", ...was]), kopf);
}
// (rein) DAS SOLL-IST JE RUNDE: Größe · Soll · vorher · K1 · K2 · K3 (je Runde ihr „nachher“, grün im Soll, rot daneben) · Richtung der
// letzten Runde (tuer7, `richtungZeile`: „besser 72 %“ des Wegs zum Soll · „gleich“ · „schlechter“ rot — nur sie hält die Landung)
function rundenTabelle(K, runden) {
    const { sollErfuellt, richtungZeile } = require("./schritt.cjs");
    const R = runden && runden.length ? runden : [K];
    const kopf = `<tr><th>Größe</th><th>Soll</th><th>vorher</th>${R.map((_, i) => `<th>K${i + 1}</th>`).join("")}<th>Richtung</th></tr>`;
    const zeilen = (K.zeilen || []).map((z) => {
        const je = R.map((r) => ((r.zeilen || []).find((x) => x[0] === z[0]) || [])[3]);
        const ri = richtungZeile(z);
        const richtung = !ri ? "<td>—</td>" : `<td class="${ri.richtung === "schlechter" ? "rot" : ri.richtung === "besser" ? "gut" : ""}">${ri.richtung}${ri.imSoll ? "" : ` ${Math.floor(ri.weg * 100)} %`}</td>`; // prettier-ignore
        return `<tr><td>${esc(z[0])}</td><td>${esc(z[1])}</td><td>${esc(z[2])}</td>${je.map((v) => { const o = v == null ? null : sollErfuellt(z[1], v); return `<td class="${o === true ? "gut" : o === false ? "rot" : ""}">${esc(v == null ? "—" : v)}</td>`; }).join("")}${richtung}</tr>`; // prettier-ignore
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
function mappeHtml(autor, s, { bilder = [], rumpf = null, soll = mappeSoll(s, bilder, rumpf), ordner = "", geraet = "", jetzt = Date.now(), kopf = "" } = {}) {
    const B = (s && s.blaetter) || {};
    const rel = (p) => { const r = path.relative(ordner || ".", p); return (r.startsWith("..") || path.isAbsolute(r) ? "file:///" + path.resolve(p) : r).replace(/\\/g, "/"); }; // prettier-ignore
    const zeit = new Date(jetzt).toTimeString().slice(0, 5);
    const name = { I: "Pflichtenheft", P: "Morphkasten", E: "Nutzwert", K: "Soll-Ist", A: "Karte" };
    const blatt = (b) => {
        const x = B[b];
        if (!x) return `<section><h2>${b} · ${name[b]}</h2><p class="rot">fehlt</p></section>`;
        const unter = b === "I" && x.quelle ? `<p>Quelle: ${esc(x.quelle.join(" | "))}${x.referenz ? ` · Referenz ${esc(x.referenz)}` : ""}</p>` : "";
        const runden = b === "K" ? (s && s.kRunden) || [] : [];
        const sum = b === "K" && runden.length ? `Runde ${runden.length} · ${x.summe || ""}` : x.summe || "";
        return `<section><h2>${b} · ${name[b]} <small>${esc(sum)}</small></h2>${b === "K" ? rundenTabelle(x, runden) : blattTabelle(x)}${unter}</section>`; // prettier-ignore
    };
    const fehl = soll.filter((z) => !z.ok).length;
    const ohne = soll.filter((z) => z.ohne).length;
    // die Karte des Kopfs: die vier Zeilen aus dem Commit-Rumpf, mit dem Kopf, der sie trägt
    const F = (rumpf && rumpf.felder) || {};
    const karteKopf = rumpf ? `<section><h2>Kopf · der Rumpf <small>${esc(rumpf.koepfe.map((h) => h.slice(0, 10)).join(" · "))}</small></h2><table>${RUMPF.felder.map((k) => `<tr><th>${k.toUpperCase()}</th><td class="${F[k] ? "" : "rot"}">${esc(F[k] || "fehlt im Rumpf")}</td></tr>`).join("")}</table></section>` : ""; // prettier-ignore
    return `<!doctype html><html><head><meta charset="utf-8"><title>Mappe ${esc(autor)}</title><style>
body{font:13px/1.35 system-ui,Segoe UI,sans-serif;margin:16px;background:#14161a;color:#e8e8e8;width:1240px}
h1{font-size:20px;margin:0 0 4px}h2{font-size:15px;margin:14px 0 4px}small{color:#9aa;font-weight:normal}
table{border-collapse:collapse;margin:2px 0}th,td{border:1px solid #3a3f47;padding:3px 7px;text-align:left;vertical-align:top;max-width:420px}
th{background:#252a31}.gut{background:#1f4d2c}.rot{background:#6b1f22;color:#fff}.ohne{background:#2a2e35;color:#9aa}p.rot{padding:3px 7px;display:inline-block}
.bilder{display:flex;flex-wrap:wrap;gap:8px}.bilder figure{margin:0;width:${MAPPE.bildPx}px}.bilder img{width:${MAPPE.bildPx}px;border:1px solid #3a3f47}.bilder figure.fahrt,.bilder figure.fahrt img{width:1236px}
figcaption{color:#aab;font-size:12px}.kopf{color:#aab}
</style></head><body>
<h1>Mappe ${esc(autor)} · ${esc((s && s.buchstabe) || "?")} (${esc((s && s.verlauf) || "")})</h1>
<div class="kopf">${esc(geraet)} · ${zeit}${kopf ? ` · Kopf ${esc(kopf)}` : ""} · ${esc((s && s.zeile) || "")}</div>
<section><h2>Soll aus dem Brief ↔ Ist <small>${soll.length - fehl - ohne} von ${soll.length - ohne}${fehl ? ` · ${fehl} ROT` : ""}${ohne ? ` · ${ohne} ohne` : ""}</small></h2>
<table><tr><th>Soll aus dem Brief</th><th>Ist</th></tr>${soll.map((z) => `<tr><td>${esc(z.soll)}</td><td class="${z.ohne ? "ohne" : z.ok ? "gut" : "rot"}">${esc(z.ist)}</td></tr>`).join("")}</table></section>
${["I", "P", "E", "K", "A"].map(blatt).join("\n")}
${karteKopf}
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
    // der Kopf: der von `lande`, sonst der, den die Tür als gelandet nennt (`gelandet: <hash>` in der Zeile des Stands) — ein Macher, dessen
    // Zweig an diesem Gerät anders heißt (schnee3 im Baum diaet), steht so nie „kommt mit dem Kopf“, wenn er längst gelandet ist
    const kopfH = o.kopf || (/gelandet: ([0-9a-f]{7,40})\b/.exec(String((s && s.zeile) || "")) || [])[1] || "";
    const rumpf = o.rumpf !== undefined ? o.rumpf : kopfRumpf(root, autor, kopfH);
    const soll = mappeSoll(s, bilder, rumpf, o.glied !== undefined ? o.glied : gliedDesBriefs(autor));
    const html = path.join(ordner, `${autor}-mappe.html`);
    fs.writeFileSync(html, mappeHtml(autor, s, { bilder, rumpf, soll, ordner, geraet: o.geraet || require("os").hostname(), jetzt, kopf: o.kopf || "" }));
    return { html, png: path.join(ordner, `${autor}-mappe.png`), soll, fehl: soll.filter((z) => !z.ok).length, bilder: bilder.length, bildPfade: bilder.map((b) => b.pfad) }; // prettier-ignore
}
// (kette1) das Glied aus Zeile 1 des Briefs des Machers (der Ort der Briefe, scripts/lib/wort.cjs `BRIEFE_ORT`) → Name | "" | undefined
function gliedDesBriefs(autor) {
    try {
        const b = JSON.parse(fs.readFileSync(require("./wort.cjs").BRIEFE_ORT, "utf8"))[autor];
        if (!b || !b.fuenf) return undefined;
        const m = /\bGLIED:\s*([^\s·,;—–()]+)/.exec(String(b.fuenf.gesetz || ""));
        return m ? m[1] : "";
    } catch {
        return undefined;
    }
}
const mappeZeile = (m) => `MAPPE ${m.png.replace(/\\/g, "/")} · Soll aus dem Brief ↔ Ist ${m.soll.length - m.fehl - m.soll.filter((z) => z.ohne).length} von ${m.soll.length - m.soll.filter((z) => z.ohne).length}${m.fehl ? ` (fehlt: ${m.soll.filter((z) => !z.ok).map((z) => z.soll).join(" · ")})` : ""} · ${m.bilder} Bilder`; // prettier-ignore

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
    if (rot.join() !== "Ort,P,K,Werktisch,R,A") f.push(`Soll ↔ Ist ROT: ${rot} (Soll Ort,P,K,Werktisch,R,A — fehlend und das rote Soll-Ist, das Studio-Bild steht, die Fahrt fehlt, die Lehre kommt erst mit dem Kopf)`); // prettier-ignore
    // (mappe2) DIE ZEILE IST EINE FUNKTION VON BRIEF UND KOPF — die vier Fälle des 8.12.:
    // tuer1 (ohne Studio, kein Tausch-Ort im Kasten, K 5 von 6 mit einer Größe ohne Zahl, Rumpf mit allen vier): Studio und Fahrt fallen,
    // der Werktisch steht, K steht ROT (nicht n von n), die Karte des Kopfs steht aus dem Rumpf
    const K56 = S.blattNorm("K", S.blattText("K", "a | ≤ 1 | 2 | 0 ; b | ≤ 1 | 2 | ? ").roh).blatt;
    const sT = { ort: "scripts/lib/wort.cjs", werktisch: "ohne Studio: das Werk ist der Weg der Werkbank selbst", blaetter: { I, P: S.blattNorm("P", S.blattText("P", "Heim | *Datei | Env").roh).blatt, E, K: K56 } }; // prettier-ignore
    const rumpfT = "Betreff\n\nQuelle: Tridgell & Mackerras 1996: 9,4 %\nLEHRE tuer1: Der Weg war blind\nGLIED tuer1: Ankunft/Schlange\nGRIFF tuer1: werkbank-heim.json\nGriff `akt`. Gemessen: 1 300 000 B"; // prettier-ignore
    const [h1, h2, hf] = ["a".repeat(40), "b".repeat(40), "f".repeat(40)];
    const kT = kopfAus([h1, h2],`\x01${h2}\x02Quelle und Band: Perforce 2025\n\x02\x01${hf}\x02LEHRE fremd: nie\nGLIED x: y\n\x02\x01${h1}\x02${rumpfT}\x02`); // prettier-ignore
    if (!kT || kT.koepfe.join() !== `${h2},${h1}` || kT.felder.quelle !== "Perforce 2025" || kT.felder.lehre !== "Der Weg war blind" || kT.felder.griff !== "werkbank-heim.json") f.push(`der Rumpf der Köpfe: ${JSON.stringify(kT)} (Soll: nur die Taten des Zweigs, je Feld der jüngste, „Griff \`akt\`“ ist Prosa)`); // prettier-ignore
    const zT = mappeSoll(sT, [], kT);
    const tRot = zT.filter((z) => !z.ok).map((z) => z.soll.split(" ")[0]);
    if (zT.some((z) => /^(Studio-Bild|R Fahrt)/.test(z.soll)) || tRot.join() !== "K,A,STÜTZE:" || !zT.find((z) => /^LEHRE/.test(z.soll)).ok || !zT.find((z) => /^GLIED/.test(z.soll)).ok) f.push(`ohne Studio (tuer1): ROT ${tRot} · Zeilen ${zT.map((z) => z.soll.split(" ")[0])} (Soll ROT K,A,STÜTZE — „Perforce 2025“ trägt keine Zahl neben dem Jahr; Studio und Fahrt fallen, LEHRE und GLIED aus dem Rumpf grün)`); // prettier-ignore
    if (!/1 ohne Urteil/.test(zT.find((z) => /^K/.test(z.soll)).ist)) f.push("K nennt die Größe ohne Urteil nicht");
    // ein Rumpf ohne GRIFF steht ROT; ohne Kopf steht die Zeile OHNE (grau, zählt nicht, hält keine Runde)
    const zG = mappeSoll(sT, [], { koepfe: [h1], felder: { lehre: "l", glied: "Licht/Auge", quelle: "q" } }).find((z) => /^LEHRE/.test(z.soll));
    const zO = mappeSoll(sT, []).find((z) => /^LEHRE/.test(z.soll));
    if (zG.ok || !/GRIFF fehlt/.test(zG.ist) || !zO.ohne || !zO.ok) f.push(`die Karte des Kopfs: ohne GRIFF ${zG.ok}, ohne Kopf ohne=${zO.ohne}`);
    // probe1 (kein Brief an dieser Tür): Ort und Werktisch stehen OHNE mit „ohne Brief“, nie „fehlt“; Studio und Fahrt fallen
    const zP = mappeSoll({ blaetter: { I, E, K: K2von2() } }, []);
    const pRot = zP.filter((z) => !z.ok).map((z) => z.soll.split(" ")[0]);
    if (pRot.join() !== "P,A" || zP.filter((z) => z.ohne).length !== 4 || !/ohne Brief/.test(zP[0].ist) || zP.some((z) => /^Studio/.test(z.soll))) f.push(`ohne Brief (probe1): ROT ${pRot}, ohne ${zP.filter((z) => z.ohne).length} (Soll ROT P,A, ohne 4: Ort, Werktisch, Lehre, Glied)`); // prettier-ignore
    const hP = mappeHtml("p1", { blaetter: { I, E, K: K2von2() } }, { bilder: [], ordner: "/b", jetzt: 0 });
    if (!/Soll aus dem Brief ↔ Ist <small>4 von 6 · 2 ROT · 4 ohne<\/small>/.test(hP) || !/<td class="ohne">ohne Brief/.test(hP)) f.push("die Seite zählt OHNE mit oder zeichnet es nicht grau"); // prettier-ignore
    function K2von2() {
        return S.blattNorm("K", S.blattText("K", "a | ≤ 1 | 2 | 0 ; b | ≥ 3 | 2 | 4").roh).blatt;
    }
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
    if (!/<th>K1<\/th><th>K2<\/th>/.test(hr) || !/<td class="rot">2<\/td><td class="gut">0<\/td><td class="gut">besser<\/td>/.test(hr) || !/Runde 2 · /.test(hr)) f.push("die Runden stehen nicht als Spalten K1 · K2 mit Urteil je Zahl und der Richtung"); // prettier-ignore
    const P = (stern) => S.blattNorm("P", S.blattText("P", `Tausch-Ort | ${stern ? "*" : ""}Studio x | ${stern ? "" : "*"}Welt 4496`).roh).blatt;
    const wt = (p) => werktischZeile({ werktisch: "2. WERKTISCH: worlds/x neben der Referenz" }, p)[2];
    if (wt(P(false)) !== false || wt(P(true)) !== true) f.push(`Werktisch ↔ Tausch-Ort: Welt ${wt(P(false))}, Studio ${wt(P(true))} (Soll false, true)`);
    // (kette1) GLIED und STÜTZE: mit Kopf urteilt der Rumpf, vor dem Kopf der Brief (ohne Brief OHNE, ein Brief ohne Glied ROT, ein Glied
    // außerhalb der neun Ketten ROT); die Stütze trägt Jahr UND Zahl
    const gz = [gliedZeile("Licht/Auge", undefined, true)[2], gliedZeile("", "Licht/Auge", true)[2], gliedZeile(null, undefined, false)[2], gliedZeile(null, "", false)[2], gliedZeile(null, "Licht/Auge", false)[2], gliedZeile(null, "Licht/Mond", false)[2], gliedZeile("Licht/Mond", undefined, true)[2]]; // prettier-ignore
    if (gz.join() !== "true,false,ohne,false,ohne,false,false") f.push(`die Zeile GLIED: ${gz.join()} (Soll true,false,ohne,false,ohne,false,false)`);
    const sz = [stuetzeZeile("Lagarde & de Rousiers 2014 | Mittag 100 000 lx")[2], stuetzeZeile("Perforce 2025")[2], stuetzeZeile("9,4 %")[2], stuetzeZeile("")[2]];
    if (sz.join() !== "true,false,false,false") f.push(`die Zeile STÜTZE: ${sz.join()} (Soll true,false,false,false — Jahr und Zahl)`);
    return f;
}

module.exports = { MAPPE, RUMPF, gliedZeile, stuetzeZeile, gliedDesBriefs, briefArt, rumpfFelder, kopfAus, kopfRumpf, mappeOrdner, mappeBilder, mappeSoll, mappeHtml, mappeSchreiben, mappeZeile, mappeSelbsttest };
