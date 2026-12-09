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

const MAPPE = Object.freeze({ bildMax: 9, bildPx: 380, endung: /\.(png|jpe?g|webp)$/i, rollen: ["Referenz", "vorher", "nachher", "Sicht der Referenz"], refRolle: "Referenz (INDEX)", fahrt: /^[\w.-]+?-(fahrt|reise)-/, serie: /-(s\d|gegen)\.jpe?g$/i, weltOrt: /eingef(ä|ae)delt|spawn|markt|dorf|t(ü|ue)r\s*\d{4}|:\d{4}\b|\bomen\b|radeon|an der welt/i }); // prettier-ignore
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
function mappeBilder(s, dateien = [], refFoto = null) {
    const A = (s && s.blaetter && s.blaetter.A) || null;
    const karte = (A && Array.isArray(A.bilder) ? A.bilder : []).map((p, i) => ({ pfad: p, name: path.basename(p), rolle: MAPPE.rollen[i] || "" })); // prettier-ignore
    // (A18) das Foto der INDEX-Zeile zuerst, das Nachher (sonst das neueste eigene Bild) unmittelbar daneben — der Vergleich ohne Blättern
    const aus = refFoto ? [{ pfad: refFoto, name: path.basename(refFoto), rolle: MAPPE.refRolle }, ...karte.filter((b) => b.rolle === "nachher"), ...karte.filter((b) => b.rolle !== "nachher")] : karte; // prettier-ignore
    const da = new Set(aus.map((b) => path.resolve(b.pfad).toLowerCase()));
    for (const d of [...dateien].sort((a, b) => b.ms - a.ms)) {
        if (!MAPPE.endung.test(d.pfad) || /-mappe\./.test(d.pfad) || da.has(path.resolve(d.pfad).toLowerCase())) continue;
        const art = (MAPPE.fahrt.exec(path.basename(d.pfad)) || [])[1];
        // (platz3, A18) ein Streifen zählt nie in den Deckel der Bilder: die Zeilen der Serie urteilen an ihm, auch im zehnten Bild des Laufs
        if (aus.length >= MAPPE.bildMax && !art) continue;
        aus.push({ pfad: d.pfad, name: path.basename(d.pfad), ms: d.ms, rolle: art ? (art === "reise" ? "Reise" : "Fahrt") : MAPPE.serie.test(d.pfad) ? "Serie" : "", ...(d.fahrt ? { fahrt: d.fahrt } : {}), ...(d.streifen ? { streifen: d.streifen } : {}) }); // prettier-ignore
    }
    return aus;
}
// DIE REFERENZ WIRD KONSUMIERT, NICHT GENANNT (platz8 9.12., Schlange A18; Schöpfer 9.12.: „der arbeiter mit schnee hat glaube ich nie
// referenzbilder oder quellen von profis, oder der vorbereiteten basisquellen von grok etc. genutzt … ist das nicht teil des informieren
// bzw. Planen in IPERKA?“ — platz3 trug als Referenz sein eigenes Bildschirmfoto, die Mappe stand grün). Band: ISO 3664:2009 P1 — der
// kritische Vergleich zweier Bilder gilt nur NEBENEINANDER unter derselben Bedingung (2000 ± 500 lx, D50); hier: das Foto der INDEX-Zeile
// neben dem Nachher, und das Paar vorher ↔ nachher nur mit gleicher Pose und gleicher Welt-Uhr (`<bild>.abnahme.json`, `blick`).
// Die Schwellen des Paars: die Kamera ≤ 0,5 m, Gier und Nick ≤ 2° (0,035 rad), die Uhr ≤ 0,1 h (die Sonne wandert 1,5°), dieselbe Saison
const PAAR = Object.freeze({ kameraM: 0.5, winkelRad: 0.035, uhrH: 0.1 });
const abnahmeNeben = (pfad) => { try { return JSON.parse(fs.readFileSync(String(pfad).replace(/\.(jpe?g|png|webp)$/i, "") + ".abnahme.json", "utf8")); } catch { return null; } }; // prettier-ignore
// (rein) a, b: zwei `*.abnahme.json` (pose, alter.uhr, alter.saison) → { gleich, grund }; eine fehlende Uhr ist UNGLEICH (vor dem 9.12.
// trug kein Blick die Uhr — sein Paar beweist nichts über das Licht)
function paarGleich(a, b) {
    if (!a || !b) return { gleich: false, grund: `ohne Abnahme am ${!a ? "vorher" : "nachher"} (\`blick\` legt <bild>.abnahme.json mit Pose und Welt-Uhr)` }; // prettier-ignore
    const pa = a.pose || {}, pb = b.pose || {}; // prettier-ignore
    const ua = a.alter && a.alter.uhr, ub = b.alter && b.alter.uhr; // prettier-ignore
    const g = [];
    if (!Number.isFinite(ua) || !Number.isFinite(ub)) g.push("ohne Welt-Uhr");
    else { const d = Math.abs(ua - ub) % 24; if (Math.min(d, 24 - d) > PAAR.uhrH) g.push(`Uhr ${ua} ↔ ${ub} h`); } // prettier-ignore
    const sa = a.alter && a.alter.saison, sb = b.alter && b.alter.saison; // prettier-ignore
    if (sa != null && sb != null && sa !== sb) g.push(`Saison ${sa} ↔ ${sb}`);
    const ka = pa.kamera, kb = pb.kamera; // prettier-ignore
    if (!Array.isArray(ka) || !Array.isArray(kb)) g.push("ohne Pose");
    else { const d = Math.hypot(ka[0] - kb[0], ka[1] - kb[1], ka[2] - kb[2]); if (!(d <= PAAR.kameraM)) g.push(`Kamera ${d.toFixed(2)} m auseinander`); } // prettier-ignore
    const w = (x, y) => { const d = Math.abs(x - y) % (2 * Math.PI); return Math.min(d, 2 * Math.PI - d); }; // prettier-ignore
    for (const k of ["gier", "nick"]) if (Number.isFinite(pa[k]) && Number.isFinite(pb[k]) && w(pa[k], pb[k]) > PAAR.winkelRad) g.push(`${k[0].toUpperCase() + k.slice(1)} ${pa[k]} ↔ ${pb[k]}`); // prettier-ignore
    return { gleich: !g.length, grund: g.length ? g.join(" · ") : `Pose und Uhr gleich (${ua} h)` };
}
// (rein bis auf den INDEX) das REF des I → { zeile (die INDEX-Zeile oder null), foto (der Pfad im Speicher des Geräts, wenn er dort liegt) }
function refVon(root, I) {
    if (!I || !I.referenz) return { zeile: null, foto: null };
    const R = require("./referenz.cjs");
    let zeile = null;
    try { zeile = R.refZeile(root, I.referenz); } catch { zeile = null; } // prettier-ignore
    let foto = null;
    try { const p = zeile && path.join(R.speicherOrt(), zeile.ordner, zeile.datei); foto = p && fs.existsSync(p) ? p : null; } catch { foto = null; } // prettier-ignore
    return { zeile, foto };
}
// (rein) DIE ZEILE REF: das I nennt eine Zeile eines INDEX (Ordner/Datei mit URL, Lizenz, Maß) UND wie Weltklasse es löst (PROFI mit Jahr)
function refZeileMappe(I, ref) {
    const soll = "REF: Zeile eines INDEX unter referenz/anker (Ordner/Datei · Lizenz · Maß) · PROFI mit Jahr";
    if (!I) return [soll, "kein Pflichtenheft", false];
    const z = ref && ref.zeile;
    const pr = Array.isArray(I.profi) && I.profi[0] ? I.profi : null;
    const ist = `${z ? `${z.name} · ${z.lizenz || "ohne Lizenz"} · ${z.mass || "ohne Maß"}${ref.foto ? " · Foto neben dem Nachher" : " · Foto nicht im Speicher (`referenz hole`)"}` : `${I.referenz ? `„${I.referenz}“` : "kein REF"} — keine Zeile eines INDEX (\`referenz suche\` · \`referenz neu\`)`} · ${pr ? `PROFI ${pr.filter(Boolean).join(" — ")}` : "PROFI fehlt"}`; // prettier-ignore
    return [soll, ist, !!z && !!pr];
}
// (rein) DIE ZEILE PAAR: vorher (A.bilder[1]) ↔ nachher (A.bilder[2]) mit ihren Abnahmen; zwei Bilder einer Studio-Reihe stehen in
// derselben Sicht (die Reihe hält sie) — ohne A kommt die Zeile mit A
function paarZeile(A, abn) {
    const soll = "Paar vorher ↔ nachher: gleiche Pose und Welt-Uhr (<bild>.abnahme.json)";
    const b = (A && Array.isArray(A.bilder) ? A.bilder : []).map(String);
    if (b.length < 3) return [soll, "kommt mit A (Referenz · vorher · nachher · Sicht)", "ohne"];
    const [a, n] = abn || [abnahmeNeben(b[1]), abnahmeNeben(b[2])];
    if (!a && !n && /studio/i.test(path.basename(b[1])) && /studio/i.test(path.basename(b[2]))) return [soll, "Studio: dieselbe Sicht der Reihe", "ohne"]; // prettier-ignore
    const p = paarGleich(a, n);
    return [soll, `${path.basename(b[1])} ↔ ${path.basename(b[2])}: ${p.grund}`, p.gleich];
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

// ── DIE SERIE HÄNGT AM GEGENSTAND (platz3 9.12., Schlange A18 Punkt 8; Schöpfer 9.12. 17:1x: „auch bildserien, kacheln über zeit wie wir
// es bei patina z.B. hatten, unterschiedlich perspektive, diese dinge scheinen wir auch nichtmehr zu nutzen beim iterieren realisieren und
// kontrolieren … oder gehen die werkzeuge und tools stück für stück wieder verloren?“) ── Bis hier verlangte die Mappe „R Fahrt“ nur mit
// Studio, nahm JEDEN Streifen JEDER Achse als Beleg und hielt nie (`urteilVon` nahm die Zeile aus) — Fahrt-Bilder in den Mappen des 9.12.:
// 6 von 362. Jetzt ist die Achse eine Funktion des GEGENSTANDS (Pflichtenheft M/W und Ort aus Zeile 5): nennt er eine, verlangt die Mappe
// im R den Streifen DIESER Achse und im K sein Urteil (0 Sprung, nicht STUMM — derselbe Name ist dieselbe Bedingung, die Werkbank legt
// den Streifen einer Achse an einem Ort immer unter demselben Namen ab); ein GEDÄCHTNIS gilt erst nach dem Sprung der Uhr (`reise … --uhr`,
// das erste Bild steht wie das gestandene, ΔBild ≤ Boden — Satz 8 der Denkweise). Band: Muybridge 1878 (12 Bilder über EINE Achse,
// Belichtung ≈ 1/1000 s, alles andere gleich), Tufte 2001 (small multiples: gleiche Größe und Bedingung, eine Variable). Die Plätze sind
// die der Bildkarte (scripts/lib/referenz.cjs BILDKARTE, A19): der Streifen liegt neben dem Foto seines Platzes.
// ein Wort beginnt nach einem Rand, der kein Buchstabe und kein Glied eines Namens ist (`stoff-gang.js`, `_festTakt`, `koerper-bewegung`
// sind Dateien und Symbole, nie der Gegenstand — am Bestand des 9.12. drei falsche Achsen)
const RAND = "(?<![a-zäöüß0-9_./-])";
const ACHSEN = Object.freeze({
    abstand: { name: "ABSTAND", plaetze: ["nah", "mittel", "fern"], wort: new RegExp(`${RAND}(nah(e|en|er)?(?![a-zäöüß])|nähe|fern(e|en|bild|sicht)?(?![a-zäöüß])|abst(a|ä)nd|distanz|horizont|lod(?![a-z])|impostor)`, "i"), strecke: /^(abstand|distanz|stufe|lod|nah|fern)/i, griff: "`fahrt abstand=300>2:6 --auf x,y,z --von x,y,z` an der Welt · `studio <name> reihe --fahrt abstand=…` im Studio" }, // prettier-ignore
    zeit: { name: "ZEIT", plaetze: ["licht", "bewegung"], wort: new RegExp(`${RAND}(uhr(?![a-zäöüß])|uhrzeit|tageszeit|stunden?(?![a-zäöüß])|nachts?(?![a-zäöüß])|dämmerung|sonnenstand|saison|jahreszeit|winter|sommer|herbst|frühling|jahr(e|en|es|s)?(?![a-zäöüß])|jahrhundert|epoche|alter(n|s|ung)?(?![a-zäöüß])|altert|patina|verwitter|verschlei(ß|ss))`, "i"), strecke: /^(uhr|stunde|jahr|alter|epoche|saison|zeit|patina|verschlei|verwitter)/i, griff: "`fahrt uhr=6>20:5 --auf x,y,z --von x,y,z` oder `reise <x> <z> --uhr <h>` an der Welt · `studio <name> reihe --fahrt regler:alter=0>1:6` im Studio" }, // prettier-ignore
    takt: { name: "BEWEGUNG", plaetze: ["bewegung"], wort: new RegExp(`${RAND}(beweg|gangart|gänger|gehen(?![a-zäöüß])|laufen|läuft|schritt(e|folge|länge)?(?![a-zäöüß])|flug|flügel|galopp|trab(?![a-zäöüß])|schwing|wind(?![a-zäöüß])|welle|animation)`, "i"), strecke: /^(takt|tempo|gang|schritt|wind)/i, griff: "`fahrt takt=0>4:6 --auf x,y,z --ziel \"<ding>\"` an der Welt · `studio <name> reihe --fahrt takt=0>2:6` im Studio" }, // prettier-ignore
    blick: { name: "BLICKRICHTUNG", plaetze: ["mittel"], wort: new RegExp(`${RAND}(blickrichtung|perspektive|gegenlicht|gegen-?blick|rundum|von allen seiten|drehteller|seitenansicht|von hinten)`, "i"), strecke: /^(gier|blick|dreh|winkel|az)/i, griff: "`studio <name> reihe --fahrt regler:drehteller=0>1:8` im Studio · an der Welt `blick --gier <r>` je Schritt" }, // prettier-ignore
});
const GEDAECHTNIS = Object.freeze({ wort: new RegExp(`${RAND}(gedächtnis|gedaechtnis|cache|zwischenspeicher|memo(ize|isiert)?(?![a-zäöüß])|im schlüssel|schlüssel trägt)`, "i"), griff: "`reise <x> <z> --uhr <h>` (das erste Bild nach dem Sprung ↔ gestanden)" }); // prettier-ignore
// (rein) DER GEGENSTAND DER ZEILE: die Forderungen und Wünsche des Pflichtenhefts — nie Quelle, REF, PROFI (sie nennen die Realität, nicht
// das Werk), nie Zeile 5 (sie nennt den Ort und seine Bedingung: „Pose …, Uhr vom Regler“, am Bestand des 9.12. auch das Erbe mit fremden
// Büchern); die Bedingung des Paars („gleiche Pose und Welt-Uhr“) ist keine Achse. Mappe und `lande` (`urteilVon`) lesen denselben Stand der
// Tür — kein Text daneben, sonst urteilten beide verschieden
function gegenstandText(s) {
    const I = s && s.blaetter && s.blaetter.I;
    return (I && Array.isArray(I.zeilen) ? I.zeilen.filter((z) => Array.isArray(z) && /^[MW]$/.test(z[0])).map((z) => z[1]) : []).join(" ; ");
}
// (rein) DIE ACHSEN DES GEGENSTANDS → { achsen: ["abstand" | "zeit" | "takt" | "blick"], gedaechtnis: bool } — dieselben Namen wie die Plätze
// der Bildkarte (ACHSEN[a].plaetze)
function achsenDesGegenstands(text) {
    // die Bedingung des Paars und eine Rate („je Stunde“, „pro Jahr“) sind keine Achse des Gegenstands
    const t = String(text || "").replace(/(gleiche[rnms]? )?pose und (welt-)?uhr|(je|pro) (stunde|jahr|tag|minute|nacht)/gi, " ");
    return { achsen: Object.keys(ACHSEN).filter((k) => ACHSEN[k].wort.test(t)), gedaechtnis: GEDAECHTNIS.wort.test(t) };
}
// (rein) DIE ACHSE EINES STREIFENS aus seinem Blatt (`<macher>-fahrt-….json` · `<macher>-reise-….json`, scripts/werkbank.cjs `fahrtBefehl`,
// `reiseBefehl`, die Fahrt der Studio-Reihe) → { achse | null, art: "fahrt" | "reise", name, spruenge, stumm, uhr, dBild, bed } | null
function streifenAchse(j, name = "") {
    if (!j || typeof j !== "object") return null;
    if (/-reise-/.test(name) || (Array.isArray(j.ort) && (j.erst || j.dBild !== undefined))) {
        const uhr = j.stunde != null && j.stunde !== "";
        return { achse: uhr || j.saison ? "zeit" : null, art: "reise", name: "reise", uhr, dBild: Number.isFinite(j.dBild) ? j.dBild : null, bed: `reise ${(j.ort || []).join(" ")}${uhr ? ` · Uhr ${j.stunde} h` : ""}${j.saison ? ` · ${j.saison}` : ""}` }; // prettier-ignore
    }
    const a = j.achse || {};
    const n = String(a.name || "");
    const ziel = String(a.ziel || n.replace(/^regler:/, ""));
    let achse = a.art === "abstand" || n === "abstand" ? "abstand" : a.art === "takt" || n === "takt" ? "takt" : null;
    if (!achse) achse = Object.keys(ACHSEN).find((k) => ACHSEN[k].strecke.test(ziel)) || null;
    const spruenge = Array.isArray(j.spruenge) ? j.spruenge.length : null;
    return { achse, art: "fahrt", name: n, spruenge, stumm: /STUMM/.test(String(j.zeile || "")), bed: `${j.wo || "?"} · ${n} ${a.von}→${a.bis} in ${a.n}` };
}
// (Platte) das Blatt neben dem Streifen lesen → `streifenAchse`
function streifenVon(pfad) {
    try {
        return streifenAchse(JSON.parse(fs.readFileSync(String(pfad).replace(MAPPE.endung, ".json"), "utf8")), path.basename(pfad));
    } catch {
        return null;
    }
}
// (rein) DAS URTEIL EINES STREIFENS im K: die Fahrt fließt (0 Sprung, nicht STUMM: die Achse erreicht das Bild), die Reise steht im ersten Bild
// wie gestanden (ΔBild ≤ Boden der Fahrt, scripts/lib/fahrt.cjs FAHRT.bodenBild) → { ok, text }
function streifenUrteil(st) {
    if (!st) return { ok: false, text: "ohne Blatt (.json neben dem Streifen)" };
    const boden = require("./fahrt.cjs").FAHRT.bodenBild;
    if (st.art === "reise") return st.dBild == null ? { ok: false, text: "ΔBild fehlt (ein Bild blieb an der Tür)" } : { ok: st.dBild <= boden, text: `ΔBild ${st.dBild} erst ↔ gestanden (Boden ${boden})` }; // prettier-ignore
    if (st.spruenge == null) return { ok: false, text: "ohne Zahl der Sprünge" };
    return { ok: st.spruenge === 0 && !st.stumm, text: st.stumm ? "STUMM — die Achse erreicht das Bild nicht" : `${st.spruenge} Sprung` };
}
// (rein) DIE ZEILEN DER SERIE einer Mappe: je Achse des Gegenstands „R Serie der Achse …“ (der Streifen dieser Achse liegt im Lauf) und
// „K Serie der Achse …“ (sein jüngstes Urteil), dazu bei einem Gedächtnis „K Sprung der Uhr“; nennt der Gegenstand keine Achse, steht EINE
// Zeile OHNE. `bilder` die der Mappe (mit `streifen`), `karte` die Bildkarte des Themas (`karteDerMappe`) oder null → [[soll, ist, ok, extra]]
function serieZeilen(text, bilder = [], karte = null, mutante = null) {
    const { achsen, gedaechtnis } = achsenDesGegenstands(text);
    const st = bilder.filter((b) => b.streifen).sort((a, b) => (b.ms || 0) - (a.ms || 0));
    const nenn = (b) => `${b.name} (${b.streifen.achse ? ACHSEN[b.streifen.achse].name : "Achse ohne Art"}${b.fahrt ? ` · ${b.fahrt}` : ""})`;
    const z = [];
    for (const a of achsen) {
        const A = ACHSEN[a];
        const eigen = st.filter((b) => mutante === "Achse blind" || b.streifen.achse === a); // Mutante: der Stand bis hier (jeder Streifen trägt)
        const fremd = st.filter((b) => b.streifen.achse !== a);
        const plaetze = karte ? karte.plaetze.filter((p) => A.plaetze.includes(p.platz)) : [];
        const extra = { achse: a, streifen: eigen.map((b) => b.pfad), karte: plaetze };
        const kn = `Bildkarte ${A.plaetze.map((p) => p.toUpperCase()).join(" · ")}`;
        z.push([`R Serie der Achse ${A.name} (${kn}): der Streifen dieser Achse im Lauf`, eigen.length ? eigen.map(nenn).join(" · ") : fremd.length ? `nur Streifen fremder Achse: ${fremd.map(nenn).join(" · ")}` : `kein Streifen — ${A.griff}`, eigen.length > 0, extra]); // prettier-ignore
        const u = eigen.length ? streifenUrteil(eigen[0].streifen) : null;
        z.push([`K Serie der Achse ${A.name}: der jüngste Streifen fließt (0 Sprung, nicht STUMM; Reise ΔBild ≤ Boden)`, u ? `${eigen[0].name}: ${u.text}${eigen[0].streifen.bed ? ` · ${eigen[0].streifen.bed}` : ""}` : "kommt mit dem Streifen der Achse", u ? u.ok : false]); // prettier-ignore
    }
    if (gedaechtnis) {
        const r = st.find((b) => b.streifen.art === "reise" && b.streifen.uhr);
        const u = r ? streifenUrteil(r.streifen) : null;
        z.push(["K Sprung der Uhr: ein Gedächtnis gilt erst, wenn das erste Bild nach dem Sprung steht wie gestanden", u ? `${r.name}: ${u.text}` : `keine Reise mit Uhr — ${GEDAECHTNIS.griff}`, u ? u.ok : false]); // prettier-ignore
    }
    if (!z.length) z.push(["R Serie: der Gegenstand nennt keine Achse (Zeit · Abstand · Bewegung · Blickrichtung) und kein Gedächtnis", "kein Streifen verlangt", "ohne"]); // prettier-ignore
    return z;
}
// (rein) DER GRIFF EINER ROTEN ZEILE DER SERIE (scripts/lib/schritt.cjs `lueckeMitGriff`): „… Serie der Achse ZEIT …“ → der Griff der Achse
function serieGriff(zeile) {
    const t = String(zeile || "");
    if (/Sprung der Uhr/.test(t)) return GEDAECHTNIS.griff;
    const a = Object.values(ACHSEN).find((A) => t.includes(`Achse ${A.name}`));
    return a ? `${a.griff}; im K derselbe Griff nach dem letzten Tausch (der Name ist die Bedingung)` : "ein Streifen belegt nur seine eigene Achse — die Achse aus dem Blatt des Streifens (`streifenAchse`)"; // prettier-ignore
}
// (rein, O(1) je Zeile) DER NERV DER ZELLE — SERIE-ACHSE: eine grüne Zeile „R Serie der Achse X“ trägt nur Streifen der Achse X (Schwelle 0:
// Tufte 2001, small multiples ändern EINE Variable — ein Streifen einer fremden Achse belegt die gefragte nie); `zeilen` die aus
// `serieZeilen`, `bilder` dieselben → "" (still) oder der Bruch beim Namen. `mappeSoll` fragt ihn auf den Zeilen, die es ohnehin rechnet
function serieHaelt(zeilen, bilder = []) {
    const achse = new Map(bilder.filter((b) => b.streifen).map((b) => [b.pfad, b.streifen.achse]));
    for (const [soll, , ok, x] of zeilen || []) {
        if (ok !== true || !x || !/^R Serie der Achse/.test(soll)) continue;
        const fremd = x.streifen.filter((p) => achse.get(p) !== x.achse);
        if (fremd.length) return `NERV SERIE-ACHSE: „${soll.split(" (")[0]}“ grün mit ${fremd.length} Streifen fremder Achse (${fremd.map((p) => `${path.basename(p)} ${achse.get(p) || "ohne Art"}`).join(", ")}; Schwelle 0) · Täter scripts/lib/mappe.cjs serieZeilen`; // prettier-ignore
    }
    return "";
}
// (Platte) DIE BILDKARTE DER MAPPE: das Thema aus dem Gegenstand (referenz.cjs BILDKARTE.themen), je Platz die belegten Fotos mit ihrem Pfad im
// Speicher des Geräts (null, wenn es dort nicht liegt) → { thema, plaetze: [{ platz, fotos: [{ name, pfad }] }] } | null
function karteDerMappe(root, text) {
    try {
        const R = require("./referenz.cjs");
        const th = Object.keys(R.BILDKARTE.themen).find((k) => R.BILDKARTE.themen[k].wort.test(String(text || "")));
        if (!th) return null;
        const k = R.bildkarte(root, th);
        const ort = R.speicherOrt();
        const foto = (x) => { const name = String(x).split(" (")[0]; const p = path.join(ort, name); return { name, pfad: fs.existsSync(p) ? p : null }; }; // prettier-ignore
        return { thema: th, plaetze: k.plaetze.map((p) => ({ platz: p.platz, fotos: p.belegt.slice(0, 2).map(foto) })) };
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
function mappeSoll(s, bilder = [], kopf = null, glied = undefined, o = {}) {
    const B = (s && s.blaetter) || {};
    const ref = o.ref !== undefined ? o.ref : refVon(o.root || path.resolve(__dirname, "../.."), B.I);
    const art = briefArt(s);
    const kRot = B.K ? (B.K.rot || []).length : 0;
    const kN = B.K ? (B.K.zeilen || []).length : 0;
    const kGut = B.K ? (B.K.mark || []).length : 0;
    const kOhne = B.K ? (B.K.zeilen || []).filter((z) => Array.isArray(z) && require("./schritt.cjs").OHNE_SPROSSE.test(String(z[0] || "").trim())).length : 0; // prettier-ignore
    const studio = bilder.find((b) => /studio|neben/i.test(b.name) && !/^(Fahrt|Reise)$/.test(b.rolle));
    // (platz7 9.12., Koordinator A18 Punkt 8) DIE SERIE GILT FÜR JEDEN GEGENSTAND AN DER WELT, nicht nur mit Studio: nennt ein Brief ohne
    // Studio einen Ort der Welt (Zeile 2 oder 5: eingefädelt, Tür, Spawn, Markt …), gilt die Serie wie im Studio — (platz3) und sie ist die
    // Serie DER ACHSE des Gegenstands (`serieZeilen`); der Streifen, dem der Rufer kein Blatt mitgab (`urteilVon`), liest es hier
    // (platz3, A18) ein Werktisch „die Werkbank selbst“ hat keinen Ort der Welt, auch wenn sein Ort von „der Mappe jedes Laufs an der Welt“ spricht
    const anWelt = art === "ohneStudio" && !/die werkbank selbst/i.test(s.werktisch || "") && MAPPE.weltOrt.test(`${s.werktisch || ""} ${s.ort || ""}`); // prettier-ignore
    const mitStreifen = bilder.map((b) => (/^(Fahrt|Reise)$/.test(b.rolle) && b.streifen === undefined ? { ...b, streifen: streifenVon(b.pfad) } : b)); // prettier-ignore
    const serie = art === "studio" || art === "leer" || anWelt ? serieZeilen(gegenstandText(s), mitStreifen, o.karte || null, o.mutante) : [];
    const nerv = serieHaelt(serie, mitStreifen);
    if (nerv) serie.push(["NERV der Serie: ein Streifen belegt nur seine eigene Achse", nerv, false]);
    const F = (kopf && kopf.felder) || {};
    const ort = art === "ohne" ? "ohne Brief an dieser Tür" : art === "leer" ? "der Brief trägt keine fünf Zeilen" : String(s.ort || "").slice(0, 240);
    const z = [
        ["Ort und Zahl (Zeile 5 des Briefs)", ort, art === "ohne" ? "ohne" : !!s.ort],
        ["I Pflichtenheft mit Quelle (Jahr, Zahl)", B.I && `${B.I.summe} · Q ${(B.I.quelle || []).join(" | ")}`, !!B.I],
        ["P Morphkasten mit Pfad", B.P && B.P.summe, !!B.P],
        ["E Nutzwert Σ G × E", B.E && B.E.summe, !!B.E],
        // grün nur bei n von n: eine Größe ohne Urteil (keine Zahl) steht so wenig im Soll wie eine rote (Beck 2002: ein Test, der ohne
        // Erfüllung grün steht, ist schlimmer als keiner)
        // (platz3) eine Zeile „ohne Sprosse | <Grund>“ misst nichts und steht nie „ohne Urteil“ (9.12.: platz3s K stand rot mit 6 von 6 Zahlen im Soll)
        ["K Soll-Ist, jede Zahl im Soll", B.K && `${B.K.summe}${kRot ? ` · ${kRot} rot` : ""}${kN - kOhne - kGut - kRot > 0 ? ` · ${kN - kOhne - kGut - kRot} ohne Urteil` : ""}`, !!B.K && kN - kOhne > 0 && kGut === kN - kOhne], // prettier-ignore
        // DER WERKTISCH (netz1 8.12.; nah1 wählte im Morphkasten „Welt 4496“ als Tausch-Ort, der Brief nannte ein Studio — es stand grün):
        // Zeile 2 des Briefs ↔ die gewählte Lösung der Teilfunktion „Tausch-Ort · Werktisch · Ort“
        art === "ohne" ? ["Werktisch aus dem Brief ↔ Tausch-Ort im Morphkasten", "ohne Brief an dieser Tür", "ohne"] : werktischZeile(s, B.P),
        ...(art === "studio" || art === "leer" ? [["Studio-Bild neben Referenz", studio && studio.name, !!studio]] : []),
        // DIE SERIE DER ACHSE (fahrt1 8.12.: ein Übergang zeigt sich als Serie über EINE Achse mit gezählten Sprüngen; platz3 A18: die Achse
        // des GEGENSTANDS, im R der Streifen, im K sein Urteil — `studio <name> reihe --fahrt …`, `fahrt …`, `reise …` legen ihn ab)
        ...serie,
        ["A Karte: Referenz · vorher · nachher · Sicht", B.A && `${(B.A.bilder || []).length} Bilder · ${B.A.summe}`, !!B.A && (B.A.bilder || []).length === 4],
        // DIE KARTE DES KOPFS: LEHRE · GLIED · QUELLE · GRIFF stehen EINMAL, im Commit-Rumpf (`kopfRumpf`) — vor dem ersten Kopf OHNE
        kopf
            ? ["LEHRE · GLIED · QUELLE · GRIFF (Commit-Rumpf)", RUMPF.felder.map((k) => `${k.toUpperCase()} ${F[k] ? "✓" : "fehlt"}`).join(" · ") + ` · ${kopf.koepfe.map((h) => h.slice(0, 10)).join(" ")}`, RUMPF.felder.every((k) => F[k])] // prettier-ignore
            : ["LEHRE · GLIED · QUELLE · GRIFF (Commit-Rumpf)", "kommt mit dem Kopf — `LEHRE <macher>: …` · `GLIED …` · `Quelle: …` · `GRIFF …` im Rumpf", "ohne"], // prettier-ignore
        // (kette1) DAS GLIED UND SEINE STÜTZE: das Glied der Kette aus dem Rumpf (`GLIED <macher>: <Domäne>/<Glied>`), vor dem Kopf aus Zeile 1
        // des Briefs; die Stütze ist die gemessene Realität mit Zahl, Quelle und Jahr (Quelle im Rumpf, vor dem Kopf das Q des Pflichtenhefts)
        gliedZeile(F.glied, glied, !!kopf),
        stuetzeZeile(F.quelle || (B.I && (B.I.quelle || []).join(" | ")) || "", B.I && B.I.referenz),
        // (A18) die Referenz ist eine Zeile eines INDEX mit ihrem Foto, das Paar trägt gleiche Pose und Uhr — beide kappen GRÜN zur STUFE
        refZeileMappe(B.I, ref),
        // (platz3) das Paar ist eines der WELT (Pose und Welt-Uhr): ein Brief ohne Studio und ohne Ort der Welt (die Werkbank selbst) hat keins —
        // bis hier stand es dort rot und hielt mit HALT jeden Kopf der Werkbank
        art === "ohneStudio" && !anWelt ? ["Paar vorher ↔ nachher: gleiche Pose und Welt-Uhr (<bild>.abnahme.json)", "ohne Studio und ohne Ort der Welt — kein Paar der Welt", "ohne"] : paarZeile(B.A, o.abnahme), // prettier-ignore
    ];
    return z.map(([soll, ist, st, extra]) => ({ soll, ist: ist ? String(ist) : "fehlt", ok: st === true, ...(st === "ohne" ? { ok: true, ohne: true } : {}), ...(extra ? { serie: extra } : {}) })); // prettier-ignore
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
    // (platz3) nennt der Brief KEIN Studio (ein Kern in node: „gelaende-core.js … reine Funktion in node“), trägt die gewählte Lösung ein
    // Wort seiner Zeile 2 — bis hier verlangte die Zeile „studio“ und stand an jedem Kern-Brief rot (9.12.: f238953471, 2f6b60fff7 GRÜN mit ihr)
    const worte = (x) => new Set(String(x).toLowerCase().split(/[^a-zäöüß0-9]+/).filter((w) => w.length >= 4));
    const teilt = !studio && !!gewaehlt && [...worte(gewaehlt)].some((w) => worte(wt).has(w));
    const ok = ohne || teilt || (!!gewaehlt && (/studio/i.test(gewaehlt) || (!!studio && gewaehlt.includes(studio))));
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
function kopfRumpf(root, autor, kopf = "", seit = 0) {
    const g = (k) => { try { return require("child_process").execFileSync("git", ["-C", root, ...k], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], windowsHide: true, maxBuffer: 1 << 26 }); } catch { return ""; } }; // prettier-ignore
    const taten = require("./brief.cjs").reflogTaten(path.join(path.resolve(root, g(["rev-parse", "--git-common-dir"]).trim() || ".git"), "logs", "refs", "heads", autor)).filter((t) => !(t.ms < seit)); // prettier-ignore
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
// (rein, lauf1) DIE K-TAFEL ZURÜCK AUS DER MAPPE (`rundenTabelle`): die Seite → [[Größe, Soll, vorher, nachher]] (nachher = die letzte Runde)
// oder null (keine K-Tafel) — so urteilt `lande --selbsttest` am Bestand der Mappen mit derselben Funktion wie `lande` (`landeUrteil`)
const unEsc = (s) => String(s).replace(/<[^>]*>/g, "").replace(/&(lt|gt|quot|amp);/g, (_, x) => ({ lt: "<", gt: ">", quot: '"', amp: "&" })[x]); // prettier-ignore
function mappeK(html) {
    const m = /<h2>K · Soll-Ist[^]*?<table>([^]*?)<\/table>/.exec(String(html || ""));
    if (!m) return null;
    const zeilen = [...m[1].matchAll(/<tr>([^]*?)<\/tr>/g)].map((r) => [...r[1].matchAll(/<td[^>]*>([^]*?)<\/td>/g)].map((c) => unEsc(c[1]).trim())).filter((z) => z.length >= 5); // prettier-ignore
    return zeilen.map((z) => [z[0], z[1], z[2], z[z.length - 2]]);
}
// (rein) ein Blatt als Tabelle: Kopf, Zeilen, grüne (`mark`) und rote (`rot`) Zellen — so, wie die Kachel es zeichnet
function blattTabelle(b) {
    const hat = (L, i, j) => (L || []).some((m) => m && m[0] === i && m[1] === j);
    const kopf = `<tr>${(b.kopf || []).map((k) => `<th>${esc(k)}</th>`).join("")}</tr>`;
    const zeilen = (b.zeilen || []).map((r, i) => `<tr>${r.map((c, j) => `<td class="${hat(b.rot, i, j) ? "rot" : hat(b.mark, i, j) ? "gut" : ""}">${esc(c)}</td>`).join("")}</tr>`).join(""); // prettier-ignore
    return `<table>${kopf}${zeilen}</table>`;
}

// (rein, platz3 A18) DIE SERIE NEBEN DER BILDKARTE: je verlangter Achse der Streifen über die ganze Breite, darunter Platz für Platz die
// Fotos der Bildkarte, die zu ihr gehören (ein leerer Platz steht rot beim Namen — `referenz karte <thema> --bestelle`)
function serieSektion(soll, rel) {
    const je = (soll || []).filter((z) => z.serie);
    if (!je.length) return "";
    const teil = (z) => {
        const x = z.serie;
        const st = x.streifen.map((p) => `<figure class="fahrt"><img src="${esc(rel(p))}"><figcaption>${esc(path.basename(p))}</figcaption></figure>`).join("") || `<p class="rot">kein Streifen der Achse ${esc(ACHSEN[x.achse].name)}</p>`; // prettier-ignore
        const pl = (x.karte || []).map((p) => (p.fotos.length ? p.fotos.map((f) => (f.pfad ? `<figure><img src="${esc(rel(f.pfad))}"><figcaption>Bildkarte ${esc(p.platz.toUpperCase())} · ${esc(f.name)}</figcaption></figure>` : `<figure><p class="ohne">Bildkarte ${esc(p.platz.toUpperCase())} · ${esc(f.name)} — nicht im Speicher (\`referenz hole\`)</p></figure>`)).join("") : `<figure><p class="rot">Bildkarte ${esc(p.platz.toUpperCase())} leer</p></figure>`)).join(""); // prettier-ignore
        return `<h2>Serie der Achse ${esc(ACHSEN[x.achse].name)} <small>${esc(z.ist)}</small></h2><div class="bilder">${st}${pl}</div>`;
    };
    return `<section>${je.map(teil).join("")}</section>`;
}
// (rein) DIE SEITE → HTML; die Bilder relativ zum Ordner der Mappe (sie liegt neben ihnen), sonst als file-Pfad
// (platz6, A22) `mappeSeiteEingebettet`: die Seite trägt jedes Bild in sich — sie zeichnet an der Heim-Tür eines fernen Machers, wo kein Pfad
// dieses Geräts gilt (`mappeLesen`: die Seite reist, das PNG kommt zurück). JEDES BILD EINMAL (A22a, gemessen an der Mappe von platz8:
// 7 Bilder aus 3 Dateien, 2 405 884 Zeichen in 51 Stücken über den Raum): das Bild trägt `data:,b<n>`, die Daten stehen je Datei EINMAL
// in einem Skript am Ende, das sie vor dem Laden setzt
function mappeSeiteEingebettet(autor, s, mit) {
    const eins = new Map();
    const html = mappeHtml(autor, s, { ...mit, relVon: (p) => `data:,b${eins.has(p) ? eins.get(p) : eins.set(p, eins.size).size - 1}` });
    const daten = [...eins.keys()].map((p) => `data:image/${/\.png$/i.test(p) ? "png" : "jpeg"};base64,${fs.readFileSync(p).toString("base64")}`);
    return html.replace("</body>", `<script>const B=${JSON.stringify(daten)};for(const i of document.images){const m=/^data:,b(\\d+)$/.exec(i.getAttribute("src")||"");if(m)i.src=B[m[1]];}</script>\n</body>`); // prettier-ignore
}
function mappeHtml(autor, s, { bilder = [], rumpf = null, soll = mappeSoll(s, bilder, rumpf), ordner = "", geraet = "", jetzt = Date.now(), kopf = "", relVon = null } = {}) {
    const B = (s && s.blaetter) || {};
    const relPfad = (p) => { const r = path.relative(ordner || ".", p); return (r.startsWith("..") || path.isAbsolute(r) ? "file:///" + path.resolve(p) : r).replace(/\\/g, "/"); }; // prettier-ignore
    const rel = relVon || relPfad;
    const zeit = new Date(jetzt).toTimeString().slice(0, 5);
    const name = { I: "Pflichtenheft", P: "Morphkasten", E: "Nutzwert", K: "Soll-Ist", A: "Karte" };
    const blatt = (b) => {
        const x = B[b];
        if (!x) return `<section><h2>${b} · ${name[b]}</h2><p class="rot">fehlt</p></section>`;
        const unter = b === "I" && x.quelle ? `<p>Quelle: ${esc(x.quelle.join(" | "))}${x.referenz ? ` · Referenz ${esc(x.referenz)}` : ""}</p>` : "";
        const runden = b === "K" ? (s && s.kRunden) || [] : [];
        const sum = b === "K" && runden.length ? `Runde ${runden.length} · ${x.summe || ""}` : x.summe || "";
        // (A14) das E ganz: je Kriterium der Basis und jedes eigene mit Anteil, Kurve, X und E je Entwurf — die Kachel trägt nur die Zeile „Basis 60 %“
        const voll = b === "E" && Array.isArray(x.voll) ? `<table><tr>${["Kriterium", "G %", "Kurve", ...(x.kopf || []).slice(2).flatMap((v) => [`X ${v}`, `E ${v}`])].map((k) => `<th>${esc(k)}</th>`).join("")}</tr>${x.voll.map((z) => `<tr>${[z[0], z[1], z[2], ...z[3].flatMap((v, j) => [v, z[4][j]])].map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</table>` : ""; // prettier-ignore
        return `<section><h2>${b} · ${name[b]} <small>${esc(sum)}</small></h2>${b === "K" ? rundenTabelle(x, runden) : blattTabelle(x)}${voll}${unter}</section>`; // prettier-ignore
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
.bilder{display:flex;flex-wrap:wrap;gap:8px}.bilder figure{margin:0;width:${MAPPE.bildPx}px}.bilder img{width:${MAPPE.bildPx}px;border:1px solid #3a3f47}.bilder figure.fahrt,.bilder figure.fahrt img{width:1236px}.paar{display:flex;gap:8px}.paar figure{margin:0;width:614px}.paar img{width:614px;border:1px solid #3a3f47}
figcaption{color:#aab;font-size:12px}.kopf{color:#aab}
</style></head><body>
<h1>Mappe ${esc(autor)} · ${esc((s && s.buchstabe) || "?")} (${esc((s && s.verlauf) || "")})</h1>
<div class="kopf">${esc(geraet)} · ${zeit}${kopf ? ` · Kopf ${esc(kopf)}` : ""} · ${esc((s && s.zeile) || "")}</div>
<section><h2>Soll aus dem Brief ↔ Ist <small>${soll.length - fehl - ohne} von ${soll.length - ohne}${fehl ? ` · ${fehl} ROT` : ""}${ohne ? ` · ${ohne} ohne` : ""}</small></h2>
<table><tr><th>Soll aus dem Brief</th><th>Ist</th></tr>${soll.map((z) => `<tr><td>${esc(z.soll)}</td><td class="${z.ohne ? "ohne" : z.ok ? "gut" : "rot"}">${esc(z.ist)}</td></tr>`).join("")}</table></section>
${["I", "P", "E", "K", "A"].map(blatt).join("\n")}
${karteKopf}
${bilder[0] && bilder[0].rolle === MAPPE.refRolle ? `<section><h2>Referenz (INDEX) ↔ ${esc(bilder[1] ? bilder[1].rolle || "das neueste eigene Bild" : "kein Bild")} <small>nebeneinander, ISO 3664</small></h2><div class="paar">${bilder.slice(0, 2).map((b) => `<figure><img src="${esc(rel(b.pfad))}"><figcaption>${esc(`${b.rolle ? `${b.rolle} · ` : ""}${b.name}`)}</figcaption></figure>`).join("")}</div></section>` : ""}
${serieSektion(soll, rel)}
<section><h2>Bilder <small>${bilder.length}</small></h2><div class="bilder">${bilder.map((b) => `<figure${/^(Fahrt|Reise)$/.test(b.rolle) ? ' class="fahrt"' : ""}><img src="${esc(rel(b.pfad))}"><figcaption>${esc(b.rolle ? `${b.rolle} · ${b.name}` : b.name)}${b.fahrt ? ` · ${esc(b.fahrt)}` : ""}</figcaption></figure>`).join("") || '<p class="rot">kein Bild</p>'}</div></section>
</body></html>`;
}

// DIE MAPPE SCHREIBEN: Ordner, Bilder des Machers, Seite → { html, png, soll, fehl } (das PNG zeichnet die Tür, `/mappe`)
function mappeSchreiben(root, autor, s, o = {}) {
    const jetzt = o.jetzt || Date.now();
    const ordner = o.ordner || mappeOrdner(root, jetzt);
    fs.mkdirSync(ordner, { recursive: true });
    // (platz6) DIE MAPPE IST DIE DES LAUFS (Schlange A13 (1); 9.12.: platz1 trug in der B9-Mappe die Tafeln von 66d7bb55, dem Kopf seines
    // vorigen Lebens an B11 — der Name eines Platzes lebt viele Läufe): Bilder und Köpfe zählen erst ab dem Beginn des Laufs (`laufSeit`)
    const seit = o.seit !== undefined ? o.seit : laufSeit(autor, s);
    const dateien = fs.readdirSync(ordner).filter((n) => n.startsWith(`${autor}-`)).map((n) => { const p = path.join(ordner, n); return { pfad: p, ms: fs.statSync(p).mtimeMs, ...(MAPPE.fahrt.test(n) && MAPPE.endung.test(n) ? { fahrt: fahrtBlatt(p), streifen: streifenVon(p) } : {}) }; }).filter((d) => !(d.ms < seit)); // prettier-ignore
    const ref = o.ref !== undefined ? o.ref : refVon(root, s && s.blaetter && s.blaetter.I);
    const bilder = mappeBilder(s, dateien, ref.foto);
    // der Kopf: der von `lande`, sonst der, den die Tür als gelandet nennt (`gelandet: <hash>` in der Zeile des Stands) — ein Macher, dessen
    // Zweig an diesem Gerät anders heißt (schnee3 im Baum diaet), steht so nie „kommt mit dem Kopf“, wenn er längst gelandet ist
    const kopfH = o.kopf || (/gelandet: ([0-9a-f]{7,40})\b/.exec(String((s && s.zeile) || "")) || [])[1] || "";
    const rumpf = o.rumpf !== undefined ? o.rumpf : kopfRumpf(root, autor, kopfH, seit);
    const soll = mappeSoll(s, bilder, rumpf, o.glied !== undefined ? o.glied : gliedDesBriefs(autor), { ref, root, karte: o.karte !== undefined ? o.karte : karteDerMappe(root, gegenstandText(s)) }); // prettier-ignore
    const html = path.join(ordner, `${autor}-mappe.html`);
    const seiteMit = { bilder, rumpf, soll, ordner, geraet: o.geraet || require("os").hostname(), jetzt, kopf: o.kopf || "" };
    fs.writeFileSync(html, mappeHtml(autor, s, seiteMit));
    // `seite()`: dieselbe Seite mit eingebetteten Bildern — erst gerechnet, wenn sie reist
    return { html, png: path.join(ordner, `${autor}-mappe.png`), soll, fehl: soll.filter((z) => !z.ok).length, bilder: bilder.length, bildPfade: bilder.map((b) => b.pfad), seite: () => mappeSeiteEingebettet(autor, s, seiteMit) }; // prettier-ignore
}
// (rein bis auf das Brief-Buch) DER BEGINN DES LAUFS: der jüngere von Brief (das Brief-Buch des Geräts) und Aufgabe (`s.aufgabe`, das I
// nach einem A) — ein Platz ohne A hält seine alte Aufgabe, sein neuer Brief beginnt den Lauf; ohne beide 0
function laufSeit(autor, s, briefe = null) {
    let b = briefe;
    if (!b)
        try {
            b = JSON.parse(fs.readFileSync(require("./wort.cjs").BRIEFE_ORT, "utf8"));
        } catch {
            b = {};
        }
    // (platz3) das Bild der Tür (`/akt`) trägt `aufgabeUm` — bis hier las der Beginn dort nur den Brief
    return Math.max(Number(b && b[autor] && b[autor].um) || 0, Number(s && (s.aufgabe != null ? s.aufgabe : s.aufgabeUm)) || 0);
}
// (rein, platz6) DAS PFLICHTENHEFT ZURÜCK AUS DER MAPPE (`blattTabelle` unter „I · Pflichtenheft“) → [[M|W, Anforderung, Soll]] | null —
// das Urteil am Bestand prüft so jede Forderung gegen die K-Tafel (scripts/lib/schritt.cjs `forderungOhneK`)
function mappeI(html) {
    const m = /<h2>I · Pflichtenheft[^]*?<table>([^]*?)<\/table>/.exec(String(html || ""));
    if (!m) return null;
    return [...m[1].matchAll(/<tr>([^]*?)<\/tr>/g)].map((r) => [...r[1].matchAll(/<td[^>]*>([^]*?)<\/td>/g)].map((c) => unEsc(c[1]).trim())).filter((z) => z.length >= 3 && /^[MW]$/.test(z[0])); // prettier-ignore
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
// DIE BUCHUNG AUS DER MAPPE (buchung1 9.12.; Schöpfer 8.12. ≈ 20:05: „lande bucht, wenn das Sprossen-Wort in K im Soll steht — kein
// Mess-Loop der Folge“). Die Nacht vom 9.12. landete 14 Köpfe, die Karte stand bei 210: luft1 trug erleben.bild.ferne#1 mit allen drei
// Wörtern im Soll und buchte nicht — die Zelle der Größe trägt 40 Zeichen (scripts/lib/schritt.cjs BLATT.zelleMax), aus
// „koschmieder_t_t_soll_min“ und „…_max“ blieb „koschmieder_t_t_sol“, und der Präfix-Abgleich allein las beide Zeilen als mehrdeutig
// (74 von 1 192 Sprossen der Liste, 65 offen, waren so über die Zelle unlesbar). Jetzt liest EINE reine Funktion, welche Sprosse ein K
// trägt: der exakte Name schlägt die Abkürzung, eine Abkürzung gilt nur eindeutig — ist sie es nicht, entscheidet der zweite Schlüssel
// der Zeile, Richtung und Soll ihrer Soll-Zelle gegen das Wort der Liste (getopt_long(3), glibc 2024: „long option names may be
// abbreviated if the abbreviation is unique or is an exact match“, sonst „?“). Ein Wort, das die Liste schweigen lässt (`schweigt`:
// die Quelle fehlt), bucht nie und steht mit seinem Grund. Leser: scripts/lib/tafel-akte.cjs `mappeAkten` (die Akte) und `lande`
// (Zeile 1, `buchungZeile`).
// (Leitern mit Bindestrich: planet.wetter.fremde-atmosphaeren, leben.evolution.fremde-physik — ohne ihn las das K sie nie)
const SPROSSE_NAME = /([a-z][a-z0-9_]*(?:\.[a-z0-9_-]+)+)(?:#|\s+S)(\d+)\b/i;
// die Zahl einer Zelle („0,18“ · „≤ 0,3 EV“ · „1 234“) wie die Tür sie liest (scripts/lib/schritt.cjs `blattZahl`) — NaN ohne Zahl
const zahlIn = (s) => {
    const m = /-?\d[\d\s  ]*(?:[.,]\d+)?/.exec(String(s == null ? "" : s));
    return m ? Number(m[0].replace(/[\s  ]/g, "").replace(",", ".")) : NaN;
};
// der Name eines Worts aus der Zelle: klein, Umlaute ausgeschrieben, Leerzeichen und Bindestriche als „_“ (die Form der Wortliste)
const wortNorm = (s) => String(s || "").trim().toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[\s-]+/g, "_").replace(/[^a-z0-9_]/g, ""); // prettier-ignore
// DIE STRENGE RICHTUNG (Koordinator 4.12., Klasse Lesefehler): „<“ und „>“ halten nur echt darunter oder darüber, „≤“ und „≥“ auch an der Grenze
const richtungHaelt = (r, x, soll) => (r === "≤" ? x <= soll : r === "<" ? x < soll : r === ">" ? x > soll : x >= soll);
// die Soll-Zelle einer Zeile → { richtung, soll } („≥ 0,8“ → ≥ 0.8; „<= 2“ → ≤ 2; „0“ → null 0)
const sollZelle = (s) => { const m = /(≤|≥|<=|>=|<|>)/.exec(String(s == null ? "" : s)); return { richtung: m ? { "<=": "≤", ">=": "≥" }[m[1]] || m[1] : null, soll: zahlIn(s) }; }; // prettier-ignore

// (rein) WELCHES WORT MEINT JEDE ZEILE: `woerter` [{ wort, richtung, soll }], `zeilen` [{ name, gekuerzt, richtung, soll, wert }] →
// je Wort { wert, mehr } — eine Zeile meint ein Wort, wenn ihr Name es exakt ist, sonst wenn er sein Anfang ist (≥ 6 Zeichen, oder
// kürzer, wenn die Zelle gekappt ist und der zweite Schlüssel stimmt); meint sie mehrere, wählt der zweite Schlüssel genau eins, sonst
// ist sie mehrdeutig. `mutante` "mehrdeutig": ohne zweiten Schlüssel (der Stand vor dem 9.12.) — der Selbsttest muss rot werden
function woerterLesen(woerter, zeilen, mutante = "") {
    const schluessel = (z, w) => z.richtung === w.richtung && Math.abs(z.soll - w.soll) < 1e-9;
    // das Wort der Liste in derselben Form wie die Zelle („luecke menschen %“ der Kamera, „Leitung getrennt“ des Netzes stehen roh in ihr)
    const N = woerter.map((w) => wortNorm(w.wort));
    const je = woerter.map(() => ({ zeilen: [], mehr: false }));
    for (const z of zeilen) {
        if (!z.name) continue;
        // eine gekappte Zelle ist nie exakt: „superkontinent“ kann „superkontinent_pct“ sein (planet.geologie.platten#6)
        const exakt = z.gekuerzt ? [] : N.map((n, i) => (n === z.name ? i : -1)).filter((i) => i >= 0);
        let mein = exakt.length
            ? exakt
            : woerter.map((w, i) => (N[i].startsWith(z.name) && (z.name.length >= 6 || (z.gekuerzt && !mutante && schluessel(z, w))) ? i : -1)).filter((i) => i >= 0); // prettier-ignore
        if (mein.length > 1 && !mutante) {
            const s = mein.filter((i) => schluessel(z, woerter[i]));
            if (s.length === 1) mein = s;
        }
        if (mein.length === 1) je[mein[0]].zeilen.push(z);
        else for (const i of mein) je[i].mehr = true;
    }
    return woerter.map((w, i) => ({ ...w, wert: je[i].zeilen.length === 1 ? je[i].zeilen[0].wert : NaN, mehr: je[i].mehr || je[i].zeilen.length > 1 })); // prettier-ignore
}

// (rein) DIE BUCHUNG EINES K: `K` das Blatt K der Tür ({ zeilen: [[Größe, Soll, vorher, nachher]] }), `worte` die Wortliste
// (plan/worte.json, roh oder als Map "leiter n" → Sprosse), o = { heute: Map leiter → heute (die Karte; sonst `heute` der Liste),
// bild (die Mappe trägt ein Bild), mutante } → { sprossen: [{ id, leiter, n, urteil: "GRÜN" | "ROT" | null, grund, werte, text, W }],
// ohne: Grund einer Zeile „ohne Sprosse“ | null }. GRÜN an der nächsten Sprosse mit Bild → die Akte; außer Soll an einer gebuchten →
// ROT (die Gegen-Akte); sonst der Grund beim Namen. Zeilen ohne Namen gehören zur zuletzt genannten Sprosse; eine Zeile
// „ohne Sprosse | <Grund>“ nennt nie eine (auch wenn ihr Grund eine Sprosse beim Namen sagt, licht6 9.12.)
function buchtAus(K, worte, o = {}) {
    const S = require("./schritt.cjs");
    const zelleMax = S.BLATT.zelleMax;
    const liste = worte instanceof Map ? worte : new Map(((worte && worte.sprossen) || []).map((s) => [s.leiter + " " + s.n, s]));
    const je = new Map();
    let jetzt = null;
    let ohne = null;
    for (const z of (K && K.zeilen) || []) {
        if (!Array.isArray(z)) continue;
        if (S.OHNE_SPROSSE.test(String(z[0]).trim())) {
            ohne = ohne || z.slice(1).filter((c) => String(c).trim() && String(c).trim() !== "—").join(" · ") || "ohne Grund";
            jetzt = null;
            continue;
        }
        const m = z.map((c) => SPROSSE_NAME.exec(String(c))).find(Boolean);
        if (m) {
            jetzt = m[1] + " " + m[2];
            if (!je.has(jetzt)) je.set(jetzt, { leiter: m[1], n: Number(m[2]), zeilen: [] });
        }
        if (!jetzt) continue;
        const nachher = z.length >= 4 ? z[3] : z[z.length - 1];
        je.get(jetzt).zeilen.push({ name: wortNorm(String(z[0]).replace(SPROSSE_NAME, "")), gekuerzt: String(z[0]).length >= zelleMax, ...sollZelle(z[1]), wert: zahlIn(nachher) }); // prettier-ignore
    }
    const sprossen = [];
    for (const [id, Z] of je) {
        const kurz = Z.leiter + "#" + Z.n;
        const aus = (urteil, grund, werte = [], text = "", W = null) => sprossen.push({ id: kurz, leiter: Z.leiter, n: Z.n, urteil, grund, werte, text, W }); // prettier-ignore
        const W = liste.get(id);
        if (!W) {
            aus(null, "die Wortliste (plan/worte.json) kennt die Sprosse nicht");
            continue;
        }
        const woerter = W.woerter && W.woerter.length ? W.woerter : W.teil || [];
        if (!woerter.length) {
            aus(null, "die Wortliste nennt kein Maß" + (W.grund ? " — " + W.grund : ""));
            continue;
        }
        const leer = woerter.filter((w) => !wortNorm(w.wort));
        if (leer.length) {
            aus(null, "die Wortliste trägt " + leer.map((w) => "ein Wort ohne Namen (" + w.richtung + " " + w.soll + ")").join(", ") + " — kein K kann es nennen, die Liste heilt es (punkte.cjs worte)"); // prettier-ignore
            continue;
        }
        const still = Object.entries(W.schweigt || {}).filter(([w]) => woerter.some((x) => x.wort === w));
        if (still.length) {
            aus(null, "das Wort " + still.map(([w, g]) => w + " schweigt (" + String(g).slice(0, 120) + ")").join(", ") + " — die Liste bucht es nicht, bis seine Quelle liegt"); // prettier-ignore
            continue;
        }
        const werte = woerterLesen(woerter, Z.zeilen, o.mutante);
        const fehlt = werte.filter((w) => !Number.isFinite(w.wert));
        if (fehlt.length) {
            aus(null, "das K trägt " + fehlt.map((w) => w.wort + (w.mehr ? " (mehrdeutig)" : "")).join(", ") + " nicht mit Zahl — die Größe heißt `" + kurz + " <wort der Liste>`", werte); // prettier-ignore
            continue;
        }
        const rot = werte.filter((w) => !richtungHaelt(w.richtung, w.wert, w.soll));
        const heute = o.heute && o.heute.has(Z.leiter) ? o.heute.get(Z.leiter) : Number(W.heute) || 0;
        const text = werte.map((w) => w.wort + " " + w.wert + (w.einheit && w.einheit !== "zahl" ? " " + w.einheit : "") + " (" + w.richtung + " " + w.soll + ")").join(" · "); // prettier-ignore
        if (!rot.length && Z.n <= heute) aus(null, "steht schon gebucht (heute " + heute + ") — " + text, werte, text, W);
        else if (!rot.length && Z.n > heute + 1) aus(null, "nicht die nächste Sprosse (heute " + heute + ") — " + text, werte, text, W);
        else if (rot.length && Z.n > heute) aus(null, "außer Soll an einer ungebuchten Sprosse, nichts zu nehmen — " + text, werte, text, W);
        else if (!rot.length && !o.bild) aus(null, "die Mappe trägt kein Bild — " + text, werte, text, W);
        else aus(rot.length ? "ROT" : "GRÜN", rot.length ? "Gegen-Akte: " + rot.map((w) => w.wort).join(", ") + " außer Soll" : "", werte, text, W);
    }
    return { sprossen, ohne };
}
// (rein) ZEILE 1 DER LANDUNG: welche Sprosse die Mappe bucht, oder warum nicht — mit dem Wort
function buchungZeile(b) {
    const ja = b.sprossen.filter((s) => s.urteil);
    if (ja.length) return "BUCHUNG " + ja.map((s) => `${s.id} ${s.urteil}${s.urteil === "ROT" ? ` (${s.grund})` : ""} — ${s.text}`).join(" · ");
    if (b.sprossen.length) return "BUCHUNG keine — " + b.sprossen.map((s) => `${s.id}: ${s.grund}`).join(" · ");
    return "BUCHUNG keine — " + (b.ohne ? `ohne Sprosse: ${b.ohne}` : "das K nennt keine Sprosse (eine Zelle `<leiter>#<n> <wort der Liste>`)");
}
// die Fälle der Nacht vom 9.12. (die Mappen in artifacts/meister-0912, das K so, wie die Tür es hält: Zellen ≤ 40 Zeichen) und ihre Liste
const BUCHUNG_FAELLE = Object.freeze({
    worte: { sprossen: [
        { leiter: "erleben.bild.ferne", n: 1, heute: 0, woerter: [{ wort: "koschmieder_t_t_soll_min", richtung: "≥", soll: 0.8, einheit: "zahl" }, { wort: "koschmieder_t_t_soll_max", richtung: "≤", soll: 1.2, einheit: "zahl" }, { wort: "ferne", richtung: "≥", soll: 0.8, einheit: "zahl" }] }, // prettier-ignore
        { leiter: "erleben.bild.nacht", n: 2, heute: 1, woerter: [{ wort: "quellen_50m_bodenfleck_1ev_anteil", richtung: "≥", soll: 0.9 }, { wort: "gassen_fotosatz_delta_ev_median", richtung: "≤", soll: 0.5, einheit: "EV" }], schweigt: { gassen_fotosatz_delta_ev_median: "kein Fotosatz im Baum" } }, // prettier-ignore
        { leiter: "erleben.spieler.praesenz", n: 1, heute: 0, woerter: [{ wort: "bild_leib_antwort_p95_ms", richtung: "≤", soll: 50, einheit: "ms" }] },
        { leiter: "same.entfaltung.schirm", n: 1, heute: 0, woerter: [], teil: [], grund: "„Frame p95 je Gerät“ nennt keinen Vergleich" },
    ] }, // prettier-ignore
    luft1: [["erleben.bild.ferne#1 koschmieder_t_t_sol", "≥ 0,8", "0,982", "1,000"], ["erleben.bild.ferne#1 koschmieder_t_t_sol", "≤ 1,2", "1,004", "1,000"], ["erleben.bild.ferne#1 ferne", "≥ 0,8", "0,995", "1,000"], ["Zahlen der Luft in bild-himmel", "0", "6", "0"], ["Bildzeit OMEN", "≤ 33 ms", "34,8", "34,0"]], // prettier-ignore
    licht6: [["ohne Sprosse", "erleben.bild.nacht#2 ungemessen, Gassen-", "—"], ["Quellen 56–112 m mit Fleck", "1", "0", "1"]],
    licht6Gemessen: [["erleben.bild.nacht#2 quellen_50m_bodenfl", "≥ 0,9", "0,4", "0,95"], ["gassen_fotosatz_delta_ev_median", "≤ 0,5", "—", "0,3"]], // prettier-ignore
    praesenz3: [["erleben.spieler.praesenz#1 bild_leib_ant", "≤ 50", "60,7", "52,1"], ["Bildzeit ms", "≤ 33 ms", "35,8", "35,6"]],
    leistung4: [["same.entfaltung.schirm#1 Gang ruhend ms", "≤ 1", "6,92", "3,72"]],
    tuer9: [["ohne Sprosse", "das Buch werkbank berührt keine Sprosse", "—"], ["Mutanten rot", "2", "0", "2"]],
});

const mappeZeile = (m) => `MAPPE ${m.png.replace(/\\/g, "/")} · Soll aus dem Brief ↔ Ist ${m.soll.length - m.fehl - m.soll.filter((z) => z.ohne).length} von ${m.soll.length - m.soll.filter((z) => z.ohne).length}${m.fehl ? ` (fehlt: ${m.soll.filter((z) => !z.ok).map((z) => z.soll).join(" · ")})` : ""} · ${m.bilder} Bilder`; // prettier-ignore

function mappeSelbsttest() {
    const f = [];
    const S = require("./schritt.cjs");
    const I = S.blattNorm("I", S.blattText("I", "M Bild über den Raum | ≥ 1000000 ; Q Perforce 2025 | exit 0 ; REF | schneegrenze/001_schneegrenze.jpg ; PROFI | Bild neben Referenz | ISO 3664 2009").roh).blatt;
    const E = S.blattNorm("E", S.blattText("E", S.NUTZWERT_BEISPIEL).roh).blatt;
    const K = S.blattNorm("K", S.blattText("K", "Bild B | ≥ 1000000 | 0 | 1300000 ; Neustarts | ≤ 0 | 1 | 2").roh).blatt;
    const s = { buchstabe: "K", verlauf: "IEK", zeile: "<script>", ort: "", blaetter: { I, E, K } };
    const bilder = mappeBilder(s, [{ pfad: "/b/n1-vorher.png", ms: 1 }, { pfad: "/b/n1-mappe.png", ms: 3 }, { pfad: "/b/n1-studio-neben.jpg", ms: 2 }]); // prettier-ignore
    if (bilder.map((b) => b.name).join() !== "n1-studio-neben.jpg,n1-vorher.png") f.push(`Bilder: ${bilder.map((b) => b.name)} (die Mappe nie, neueste zuerst)`);
    const soll = mappeSoll(s, bilder);
    const rot = soll.filter((z) => !z.ok).map((z) => z.soll.split(" ")[0]);
    if (rot.join() !== "Ort,P,K,Werktisch,A") f.push(`Soll ↔ Ist ROT: ${rot} (Soll Ort,P,K,Werktisch,A — fehlend und das rote Soll-Ist, das Studio-Bild steht, der Gegenstand „Bild über den Raum“ nennt keine Achse, die Lehre kommt erst mit dem Kopf)`); // prettier-ignore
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
    if (pRot.join() !== "P,A" || zP.filter((z) => z.ohne).length !== 5 || !/ohne Brief/.test(zP[0].ist) || zP.some((z) => /^Studio/.test(z.soll))) f.push(`ohne Brief (probe1): ROT ${pRot}, ohne ${zP.filter((z) => z.ohne).length} (Soll ROT P,A, ohne 5: Ort, Werktisch, Lehre, Glied, Paar ohne A)`); // prettier-ignore
    const hP = mappeHtml("p1", { blaetter: { I, E, K: K2von2() } }, { bilder: [], ordner: "/b", jetzt: 0 });
    if (!/Soll aus dem Brief ↔ Ist <small>5 von 7 · 2 ROT · 5 ohne<\/small>/.test(hP) || !/<td class="ohne">ohne Brief/.test(hP)) f.push("die Seite zählt OHNE mit oder zeichnet es nicht grau"); // prettier-ignore
    function K2von2() {
        return S.blattNorm("K", S.blattText("K", "a | ≤ 1 | 2 | 0 ; b | ≥ 3 | 2 | 4").roh).blatt;
    }
    // (platz3, A18) DIE SERIE HÄNGT AM GEGENSTAND — die Zeilen des 9.12. als Fälle (Soll-Zeilen der Schlange und Zeile 5 der Briefe)
    {
        const ach = (t) => { const a = achsenDesGegenstands(t); return `${a.achsen.join("+") || "–"}${a.gedaechtnis ? "+gedaechtnis" : ""}`; }; // prettier-ignore
        const faelle = [
            ["B13 Schnee (platz3): Ringe im Bild 0 an beiden Türen, Grenze am Hang in FERN sichtbar, je Abstand ein Paar gleicher Pose und Uhr neben der Karte", "abstand"],
            ["B3c Hub (platz4): im Bild eine Serie über den Abstand am Hang (nah am Fuß · mittel · fern), gleiche Pose und Welt-Uhr vorher ↔ nachher", "abstand"],
            ["B12 Epoche: im Spiel antworten am Markt Haus, Wagen und Tracht auf denselben Sprung des Jahrs im ersten Bild (Bildstreifen dreier Jahre an einer Pose)", "zeit"],
            ["A9 Stoff: Gedächtnis von _karteRechner trägt jede Eingabe im Schlüssel", "–+gedaechtnis"],
            ["B5a Hand: Eingabe → erstes Bild mit Wirkung p95 ≤ 50 ms bei 23 ms je Bild, der Griff aus der Ruhe", "–"],
            ["A16 Leute: siedlung-bewohner nach dem Tausch von koerper-core ≤ 4 ms je Bild, kein Bild über 50 ms", "–"],
            ["Paar vorher ↔ nachher: gleiche Pose und Welt-Uhr · Markt Daetert · entfernt · Nahrung", "–"],
            ["Vogel (platz7): Flügelschlag im Takt der Art", "takt"],
        ];
        for (const [t, soll] of faelle) if (ach(t) !== soll) f.push(`die Achse des Gegenstands „${t.slice(0, 60)}…“: ${ach(t)} (Soll ${soll})`);
        // die Achse eines Streifens aus seinem Blatt: Welt-Fahrt, Uhr, Regler des Studios, Reise mit und ohne Uhr
        const sa = [
            [{ wo: "welt :4496", achse: { name: "abstand", art: "abstand", von: 300, bis: 2, n: 6 }, spruenge: [], zeile: "fließend" }, "p-fahrt-welt-abstand.png", "abstand"],
            [{ wo: "welt :4496", achse: { name: "uhr", art: "stelle", von: 6, bis: 20, n: 5 }, spruenge: [{}], zeile: "1 SPRUNG" }, "p-fahrt-welt-uhr.png", "zeit"],
            [{ wo: "studio tetrapoda", achse: { name: "regler:alter", art: "regler", ziel: "alter", von: 0, bis: 1, n: 6 }, spruenge: [] }, "p-fahrt-tetrapoda-regler-alter.jpg", "zeit"],
            [{ wo: "studio tetrapoda", achse: { name: "regler:tempo", art: "regler", ziel: "tempo", von: 0, bis: 3, n: 4 }, spruenge: [], zeile: "STUMM" }, "p-fahrt-tetrapoda-regler-tempo.jpg", "takt"],
            [{ ort: [10, 20], stunde: 21, dBild: 1.2, erst: {} }, "p-reise-10-20-21h.png", "zeit"],
            [{ ort: [10, 20], stunde: null, dBild: 1.2, erst: {} }, "p-reise-10-20.png", null],
        ];
        for (const [j, n, soll] of sa) if ((streifenAchse(j, n) || {}).achse !== soll) f.push(`die Achse des Streifens ${n}: ${(streifenAchse(j, n) || {}).achse} (Soll ${soll})`);
        const B = (n, j, ms) => ({ pfad: `/b/${n}`, name: n, ms, rolle: /-reise-/.test(n) ? "Reise" : "Fahrt", streifen: streifenAchse(j, n) });
        const abst = B(...sa[0].slice(0, 2).reverse(), 5);
        const uhr = B(sa[1][1], sa[1][0], 6);
        const stumm = B(sa[3][1], sa[3][0], 7);
        const reise = (d) => B("p-reise-10-20-21h.png", { ort: [10, 20], stunde: 21, dBild: d, erst: {} }, 8);
        const zs = (t, b, m) => serieZeilen(t, b, null, m).map(([soll, ist, ok]) => `${soll.split(":")[0]}=${ok}`).join(" | ");
        const tA = "Grenze am Hang in FERN sichtbar";
        const fall = [
            [zs(tA, []), "R Serie der Achse ABSTAND (Bildkarte NAH · MITTEL · FERN)=false | K Serie der Achse ABSTAND=false", "ohne Streifen ROT in R und K"],
            [zs(tA, [uhr]), "R Serie der Achse ABSTAND (Bildkarte NAH · MITTEL · FERN)=false | K Serie der Achse ABSTAND=false", "ein Streifen fremder Achse (Uhr) trägt die Abstand-Zeile nie"],
            [zs(tA, [uhr, abst]), "R Serie der Achse ABSTAND (Bildkarte NAH · MITTEL · FERN)=true | K Serie der Achse ABSTAND=true", "der Streifen der Achse, 0 Sprung"],
            [zs("Flügelschlag im Takt", [stumm]), "R Serie der Achse BEWEGUNG (Bildkarte BEWEGUNG)=true | K Serie der Achse BEWEGUNG=false", "STUMM steht im K rot"],
            [zs("die Patina im Alter", [uhr]), "R Serie der Achse ZEIT (Bildkarte LICHT · BEWEGUNG)=true | K Serie der Achse ZEIT=false", "ein Sprung steht im K rot"],
            [zs("Gedächtnis trägt jede Eingabe", []), "K Sprung der Uhr=false", "ein Gedächtnis ohne Reise mit Uhr"],
            [zs("Gedächtnis trägt jede Eingabe", [reise(1.2)]), "K Sprung der Uhr=true", "das erste Bild nach dem Sprung steht wie gestanden"],
            [zs("Gedächtnis trägt jede Eingabe", [reise(9)]), "K Sprung der Uhr=false", "ΔBild 9 über dem Boden"],
            [zs("Bildzeit p95 am Markt", [abst]), "R Serie=ohne", "ohne Achse: eine Zeile OHNE, nichts verlangt"],
        ];
        for (const [ist, soll, was] of fall) if (ist !== soll) f.push(`die Serie (${was}): ${ist} (Soll ${soll})`);
        // DER NERV SERIE-ACHSE: provoziert (Mutante „Achse blind“, der Stand bis hier — jeder Streifen trägt) feuert er, ohne Bruch still
        const zM = serieZeilen(tA, [uhr], null, "Achse blind");
        if (!/^NERV SERIE-ACHSE: „R Serie der Achse ABSTAND“ grün mit 1 Streifen fremder Achse \(p-fahrt-welt-uhr\.png zeit/.test(serieHaelt(zM, [uhr])) || serieHaelt(serieZeilen(tA, [uhr, abst]), [uhr, abst])) f.push(`der Nerv SERIE-ACHSE: provoziert „${serieHaelt(zM, [uhr])}“, still „${serieHaelt(serieZeilen(tA, [uhr, abst]), [uhr, abst])}“`); // prettier-ignore
        const IA = { zeilen: [["M", tA, "≥ 1"]] };
        const nM = mappeSoll({ ort: "Markt", werktisch: "worlds/x", blaetter: { I: IA, E, K: K2von2() } }, [uhr], null, "", { ref: { zeile: null }, mutante: "Achse blind" }).find((z) => /^NERV der Serie/.test(z.soll)); // prettier-ignore
        if (!nM || nM.ok) f.push("der Nerv SERIE-ACHSE steht nicht als rote Zeile in der Mappe (sie hält `lande`)");
        // die Mappe: an der Welt ohne Studio (Spawn) fordert der Gegenstand mit Achse R und K; die alte Zeile „R Fahrt“ ist fort; der Streifen
        // ohne Blatt-Feld (`urteilVon` reicht nur Pfad und Zeit) liest sein Blatt selbst — hier fehlt es, er trägt nicht
        const sW = { ort: "Spawn der OMEN (Pose 1/2/3, Uhr vom Regler)", werktisch: "ohne Studio: der Griff blick, eingefädelt an der OMEN-Tür 4851", blaetter: { I: IA, E, K: K2von2() } }; // prettier-ignore
        // Zeile 5 nennt den Ort und seine Bedingung, nie den Gegenstand: „Uhr vom Regler“ (karte4 9.12.) verlangt keine Serie der Zeit
        if (mappeSoll({ ...sW, blaetter: { I, E, K: K2von2() } }, [], null, "", { ref: { zeile: null } }).some((z) => /Serie der Achse/.test(z.soll))) f.push("Zeile 5 („Uhr vom Regler“) verlangt eine Serie"); // prettier-ignore
        const zW = mappeSoll(sW, mappeBilder(sW, [{ pfad: "/b/p7-fahrt-welt-abstand.png", ms: 2 }]), null, "", { ref: { zeile: null } });
        const nW = zW.filter((z) => /Serie der Achse ABSTAND/.test(z.soll));
        if (nW.length !== 2 || nW.some((z) => z.ok) || zW.some((z) => /^R Fahrt/.test(z.soll))) f.push(`an der Welt: ${zW.map((z) => `${z.soll.slice(0, 30)}=${z.ok}`).join(" | ")} (Soll: R und K der Achse ABSTAND rot, keine Zeile „R Fahrt“)`); // prettier-ignore
        // die Werkbank selbst (ohne Studio, ohne Ort der Welt) verlangt keine Serie, auch wenn ihr Pflichtenheft „Uhr“ sagt
        const zT0 = mappeSoll({ ort: "scripts/lib/mappe.cjs", werktisch: "ohne Studio: die Werkbank", blaetter: { I: { zeilen: [["M", "Sprung der Uhr", "≤ 0"]] } } }, [], null, "", { ref: { zeile: null } }); // prettier-ignore
        if (zT0.some((z) => /Serie/.test(z.soll))) f.push("die Werkbank selbst verlangt eine Serie");
        // … auch wenn ihr Ort von „der Mappe jedes Laufs an der Welt“ spricht (die Zeile 5 von platz3 A18): kein Paar, keine Serie
        const zT1 = mappeSoll({ ort: "die Mappe jedes Laufs an der Welt (mappeSoll)", werktisch: "ohne Studio: die Werkbank selbst — reine Funktionen", blaetter: { I: { zeilen: [["M", "Gedächtnis ohne verlangten Sprung der Uhr", "≤ 0"]] }, A: { bilder: ["r.png", "v.png", "n.png", "s.png"] } } }, [], null, "", { ref: { zeile: null } }); // prettier-ignore
        if (zT1.some((z) => /Serie|Sprung der Uhr/.test(z.soll) || (/^Paar/.test(z.soll) && !z.ohne))) f.push(`die Werkbank selbst mit „an der Welt“ im Ort: ${zT1.filter((z) => /Serie|Sprung|Paar/.test(z.soll)).map((z) => `${z.soll.slice(0, 30)}=${z.ok}`).join(" | ")} (Soll: kein Paar, keine Serie)`); // prettier-ignore
        // ein Streifen zählt nie in den Deckel der Bilder (zwölf Bilder des Laufs, der Streifen das älteste)
        const viele = mappeBilder(s, [...Array.from({ length: 12 }, (_, i) => ({ pfad: `/b/n1-${i}.png`, ms: 100 + i })), { pfad: "/b/n1-fahrt-welt-abstand.png", ms: 1 }]); // prettier-ignore
        if (!viele.some((b) => b.rolle === "Fahrt") || viele.length !== MAPPE.bildMax + 1) f.push(`der Streifen fällt aus dem Deckel der Bilder: ${viele.length} Bilder`);
        // die Seite legt den Streifen und die Bildkarte seines Platzes nebeneinander (ein leerer Platz rot)
        const hS = mappeHtml("p1", sW, { bilder: [], soll: [{ soll: "R Serie der Achse ABSTAND", ist: "x", ok: true, serie: { achse: "abstand", streifen: ["/b/p1-fahrt-welt-abstand.png"], karte: [{ platz: "fern", fotos: [{ name: "schneegrenze/001.jpg", pfad: "/s/schneegrenze/001.jpg" }] }, { platz: "nah", fotos: [] }] } }], ordner: "/b", jetzt: 0 }); // prettier-ignore
        if (!/<h2>Serie der Achse ABSTAND[^]*p1-fahrt-welt-abstand\.png[^]*Bildkarte FERN · schneegrenze\/001\.jpg[^]*Bildkarte NAH leer/.test(hS)) f.push("die Seite legt Streifen und Bildkarte nicht Platz für Platz nebeneinander");
        // die zwei Mappen des 9.12., in denen „R Fahrt“ grün stand, obwohl der Streifen eine fremde Achse trug: platz4 (der Schritt-Zyklus,
        // belegt mit `blick --serie` derselben Pose) und platz2 (die Epoche, belegt mit dem Regler Rang) — beide jetzt ROT in R
        const r4 = mappeSoll({ ort: "Hang :4496", werktisch: "ohne Studio: blick an der Welt :4496", blaetter: { I: { zeilen: [["M", "Gleiten des stehenden Fusses je Richtung", "p95 ≤ 1 cm"], ["W", "Streifen eines Schritt-Zyklus je Richtung", "3 Reihen"]] } } }, mappeBilder({}, [{ pfad: "/b/platz4-b3c2-nachher-s2.jpg", ms: 1 }, { pfad: "/b/platz4-b3c2-nachher-gegen.jpg", ms: 2 }]), null, "", { ref: { zeile: null } }).find((z) => /^R Serie der Achse BEWEGUNG/.test(z.soll)); // prettier-ignore
        const r2 = mappeSoll({ ort: "Markt", werktisch: "worlds/fachwerk", blaetter: { I: { zeilen: [["M", "Tafeln mit eigenem Epochen-Knoten (REGION_HIST)", "4 → 0"]] } } }, [{ pfad: "/b/platz2-fahrt-fachwerk-regler-rang.jpg", name: "platz2-fahrt-fachwerk-regler-rang.jpg", rolle: "Fahrt", ms: 1, streifen: streifenAchse({ wo: "studio fachwerk", achse: { name: "regler:rang", art: "regler", ziel: "rang", von: 0, bis: 1, n: 6 }, spruenge: [] }) }], null, "", { ref: { zeile: null } }).find((z) => /^R Serie der Achse ZEIT/.test(z.soll)); // prettier-ignore
        if (!r4 || r4.ok || !r2 || r2.ok || !/nur Streifen fremder Achse: platz2-fahrt-fachwerk-regler-rang\.jpg \(Achse ohne Art/.test(r2.ist)) f.push(`die Mappen des 9.12. mit fremdem Streifen: platz4 ${r4 && r4.ok} · platz2 ${r2 && `${r2.ok} ${r2.ist}`} (Soll beide ROT)`); // prettier-ignore
    }
    const h = mappeHtml("n1", s, { bilder, soll, ordner: "/b", jetzt: 0 });
    if (!/<td class="gut">8.85<\/td>/.test(h) || !/<td class="rot">2<\/td>/.test(h)) f.push("die Tabellen tragen nicht Σ G × E (Sieger grün) und das Soll-Ist (rot je Zahl)");
    // (A14) die Mappe trägt die Basis ganz: je Kriterium Anteil, Kurve, X und E je Entwurf (die Kachel nur die Zeile „Basis 60 %“)
    if (!/<td>T3<\/td><td>8<\/td><td>ab 0\/1<\/td><td>0<\/td><td>10<\/td><td>0.5<\/td><td>5<\/td>/.test(h)) f.push("die Mappe trägt die Basis nicht ganz (T3: Anteil 8, Kurve ab 0/1, X 0 → E 10, X 0.5 → E 5)"); // prettier-ignore
    if (/<script>/.test(h)) f.push("die Seite trägt eine Zeile des Machers roh (Winkel)");
    if (!/P · Morphkasten<\/h2><p class="rot">fehlt/.test(h)) f.push("ein fehlendes Blatt steht nicht ROT");
    // die Runden als Spalten: K1 rot, K2 im Soll; der Werktisch „worlds/x“ ↔ gewählt „Welt 4496“ steht rot, „Studio x“ grün
    const K2 = S.blattNorm("K", S.blattText("K", "Neustarts | ≤ 0 | 1 | 0").roh).blatt;
    const K1 = S.blattNorm("K", S.blattText("K", "Neustarts | ≤ 0 | 1 | 2").roh).blatt;
    const hr = mappeHtml("n1", { ...s, blaetter: { ...s.blaetter, K: K2 }, kRunden: [K1, K2] }, { bilder: [], ordner: "/b", jetzt: 0 });
    if (!/<th>K1<\/th><th>K2<\/th>/.test(hr) || !/<td class="rot">2<\/td><td class="gut">0<\/td><td class="gut">besser<\/td>/.test(hr) || !/Runde 2 · /.test(hr)) f.push("die Runden stehen nicht als Spalten K1 · K2 mit Urteil je Zahl und der Richtung"); // prettier-ignore
    // (lauf1) die K-Tafel kommt aus der Seite zurück, mit der letzten Runde als nachher — das Urteil am Bestand liest sie so
    if (JSON.stringify(mappeK(hr)) !== JSON.stringify([["Neustarts", "≤ 0", "1", "0"]]) || JSON.stringify(mappeK(h)) !== JSON.stringify([["Bild B", "≥ 1000000", "0", "1300000"], ["Neustarts", "≤ 0", "1", "2"]]) || mappeK("<p>") !== null) f.push(`mappeK: ${JSON.stringify([mappeK(hr), mappeK(h)])}`); // prettier-ignore
    const P = (stern) => S.blattNorm("P", S.blattText("P", `Tausch-Ort | ${stern ? "*" : ""}Studio x | ${stern ? "" : "*"}Welt 4496`).roh).blatt;
    const wt = (p) => werktischZeile({ werktisch: "2. WERKTISCH: worlds/x neben der Referenz" }, p)[2];
    if (wt(P(false)) !== false || wt(P(true)) !== true) f.push(`Werktisch ↔ Tausch-Ort: Welt ${wt(P(false))}, Studio ${wt(P(true))} (Soll false, true)`);
    // (kette1) GLIED und STÜTZE: mit Kopf urteilt der Rumpf, vor dem Kopf der Brief (ohne Brief OHNE, ein Brief ohne Glied ROT, ein Glied
    // außerhalb der neun Ketten ROT); die Stütze trägt Jahr UND Zahl
    const gz = [gliedZeile("Licht/Auge", undefined, true)[2], gliedZeile("", "Licht/Auge", true)[2], gliedZeile(null, undefined, false)[2], gliedZeile(null, "", false)[2], gliedZeile(null, "Licht/Auge", false)[2], gliedZeile(null, "Licht/Mond", false)[2], gliedZeile("Licht/Mond", undefined, true)[2]]; // prettier-ignore
    if (gz.join() !== "true,false,ohne,false,ohne,false,false") f.push(`die Zeile GLIED: ${gz.join()} (Soll true,false,ohne,false,ohne,false,false)`);
    const sz = [stuetzeZeile("Lagarde & de Rousiers 2014 | Mittag 100 000 lx")[2], stuetzeZeile("Perforce 2025")[2], stuetzeZeile("9,4 %")[2], stuetzeZeile("")[2]];
    if (sz.join() !== "true,false,false,false") f.push(`die Zeile STÜTZE: ${sz.join()} (Soll true,false,false,false — Jahr und Zahl)`);
    // (buchung1) DIE BUCHUNG AUS DEM K — die Mappen der Nacht vom 9.12. als Fälle: luft1 bucht (die gekappte Zelle, der zweite Schlüssel
    // trennt min und max), der Mutant ohne zweiten Schlüssel liest sie wieder mehrdeutig, licht6 sagt „ohne Sprosse“ mit seinem Grund
    // (nie die Sprosse aus dem Grund), sein schweigendes Wort steht beim Namen, praesenz3 steht außer Soll, leistung4 ohne Maß
    const BF = BUCHUNG_FAELLE;
    const b = (k, x = {}) => buchtAus({ zeilen: BF[k] }, BF.worte, { bild: "b.png", ...x });
    const urt = (r) => r.sprossen.map((s) => s.id + " " + (s.urteil || "–")).join(",");
    const l1 = b("luft1");
    if (urt(l1) !== "erleben.bild.ferne#1 GRÜN" || !/^BUCHUNG erleben\.bild\.ferne#1 GRÜN — koschmieder_t_t_soll_min 1 \(≥ 0\.8\) · koschmieder_t_t_soll_max 1 \(≤ 1\.2\) · ferne 1 \(≥ 0\.8\)$/.test(buchungZeile(l1))) f.push(`Buchung luft1: ${urt(l1)} · ${buchungZeile(l1)} (Soll: erleben.bild.ferne#1 GRÜN, Zeile 1 mit den drei Wörtern)`); // prettier-ignore
    const lM = b("luft1", { mutante: "mehrdeutig" });
    if (urt(lM) !== "erleben.bild.ferne#1 –" || !/koschmieder_t_t_soll_min \(mehrdeutig\), koschmieder_t_t_soll_max \(mehrdeutig\)/.test(lM.sprossen[0].grund)) f.push(`der Mutant ohne zweiten Schlüssel liest luft1 nicht mehrdeutig: ${urt(lM)} · ${(lM.sprossen[0] || {}).grund}`); // prettier-ignore
    const lE = buchtAus({ zeilen: BF.luft1.slice(0, 1) }, BF.worte, { bild: "b.png" }).sprossen[0];
    if (lE.urteil || !/trägt koschmieder_t_t_soll_max, ferne nicht mit Zahl/.test(lE.grund)) f.push(`eine Zeile für min liest max mit: ${lE.urteil} · ${lE.grund}`); // prettier-ignore
    const lB = b("luft1", { bild: null }).sprossen[0];
    if (lB.urteil || !/^die Mappe trägt kein Bild/.test(lB.grund)) f.push(`luft1 ohne Bild bucht: ${lB.urteil} · ${lB.grund}`);
    const lH = b("luft1", { heute: new Map([["erleben.bild.ferne", 1]]) }).sprossen[0];
    if (lH.urteil || !/^steht schon gebucht \(heute 1\)/.test(lH.grund)) f.push(`luft1 an einer gebuchten Sprosse: ${lH.urteil} · ${lH.grund}`);
    const z6 = buchungZeile(b("licht6"));
    if (b("licht6").sprossen.length || z6 !== "BUCHUNG keine — ohne Sprosse: erleben.bild.nacht#2 ungemessen, Gassen-") f.push(`licht6 (ohne Sprosse): ${z6}`);
    const g6 = b("licht6Gemessen").sprossen[0];
    if (g6.urteil || !/^das Wort gassen_fotosatz_delta_ev_median schweigt \(kein Fotosatz im Baum\)/.test(g6.grund)) f.push(`ein schweigendes Wort bucht oder nennt seinen Grund nicht: ${g6.urteil} · ${g6.grund}`); // prettier-ignore
    const soll1 = { praesenz3: "BUCHUNG keine — erleben.spieler.praesenz#1: außer Soll an einer ungebuchten Sprosse, nichts zu nehmen — bild_leib_antwort_p95_ms 52.1 ms (≤ 50)", leistung4: "BUCHUNG keine — same.entfaltung.schirm#1: die Wortliste nennt kein Maß — „Frame p95", tuer9: "BUCHUNG keine — ohne Sprosse: das Buch werkbank berührt keine Sprosse" }; // prettier-ignore
    // die Liste, wie sie liegt: eine Leiter mit Bindestrich, ein Wort roh („luecke menschen %“), eine gekappte Zelle, die ein ganzes
    // Wort zu sein scheint („superkontinent“ ↔ „superkontinent_pct“), ein Wort ohne Namen (die Liste heilt es)
    const WL = { sprossen: [{ leiter: "planet.wetter.fremde-atmosphaeren", n: 2, heute: 1, woerter: [{ wort: "farbton_abw_grad", richtung: "≤", soll: 10 }] }, { leiter: "erleben.bild.kamera", n: 1, heute: 0, woerter: [{ wort: "luecke menschen %", richtung: "≤", soll: 2 }] }, { leiter: "planet.geologie.platten", n: 6, heute: 5, woerter: [{ wort: "superkontinent", richtung: "≥", soll: 1 }, { wort: "superkontinent_pct", richtung: "≥", soll: 30 }] }, { leiter: "a.b", n: 1, heute: 0, woerter: [{ wort: "", richtung: "≤", soll: 0 }] }] }; // prettier-ignore
    const wl = [[["planet.wetter.fremde-atmosphaeren#2 farb", "≤ 10", "14", "6"]], [["erleben.bild.kamera#1 luecke menschen %", "≤ 2", "5", "1"]], [["planet.geologie.platten#6 superkontinent", "≥ 1", "0", "1"], ["planet.geologie.platten#6 superkontinent", "≥ 30", "0", "40"]], [["a.b#1 x", "≤ 0", "1", "0"]]].map((zeilen) => buchtAus({ zeilen }, WL, { bild: "b.png" }).sprossen.map((s) => s.urteil || s.grund.slice(0, 30)).join()).join(" | "); // prettier-ignore
    if (wl !== "GRÜN | GRÜN | GRÜN | die Wortliste trägt ein Wort o") f.push(`die Liste, wie sie liegt: ${wl} (Soll GRÜN | GRÜN | GRÜN | ein Wort ohne Namen)`);
    for (const [k, z] of Object.entries(soll1)) if (!buchungZeile(b(k)).startsWith(z)) f.push(`Zeile 1 von ${k}: ${buchungZeile(b(k))} (Soll: ${z}…)`);
    // (platz6) DIE MAPPE DES LAUFS: ein Bild und ein Kopf aus dem vorigen Leben desselben Namens zählen nie — ab dem Beginn des Laufs
    // (`laufSeit`: der jüngere von Brief und Aufgabe); das Pflichtenheft kommt aus der Mappe zurück (`mappeI`)
    {
        if (laufSeit("p1", { aufgabe: 300 }, { p1: { um: 500 } }) !== 500 || laufSeit("p1", { aufgabe: 800 }, { p1: { um: 500 } }) !== 800 || laufSeit("p2", null, {}) !== 0) f.push("der Beginn des Laufs ist nicht der jüngere von Brief und Aufgabe"); // prettier-ignore
        const dir = fs.mkdtempSync(path.join(require("os").tmpdir(), "anazh-mappe-"));
        try {
            for (const n of ["p1-alt.png", "p1-neu.png"]) fs.writeFileSync(path.join(dir, n), "x");
            fs.utimesSync(path.join(dir, "p1-alt.png"), 1000, 1000);
            const m = mappeSchreiben(dir, "p1", { blaetter: { I: { zeilen: [["M", "Boot-Zeit", "≤ 46 s"]], kopf: ["", "Anforderung", "Soll"] } } }, { ordner: dir, seit: 5e6, rumpf: null, glied: "" }); // prettier-ignore
            const mI = mappeI(fs.readFileSync(m.html, "utf8"));
            const alle = mappeSchreiben(dir, "p1", { blaetter: {} }, { ordner: dir, seit: 0, rumpf: null, glied: "" });
            if (m.bildPfade.map((p) => path.basename(p)).join() !== "p1-neu.png" || alle.bilder !== 2) f.push(`die Mappe des Laufs trägt ${m.bildPfade.map((p) => path.basename(p))} (Soll p1-neu.png; ohne Beginn beide: ${alle.bilder})`); // prettier-ignore
            if (JSON.stringify(mI) !== JSON.stringify([["M", "Boot-Zeit", "≤ 46 s"]])) f.push(`das Pflichtenheft kommt nicht aus der Mappe zurück: ${JSON.stringify(mI)}`);
            // (A22) die Seite, die reist, trägt jedes Bild in sich und keinen Pfad dieses Geräts — die Seite am Ort bleibt relativ
            const reist = m.seite();
            if (!reist.includes("data:image/png;base64,eA==") || reist.includes('src="p1-neu.png"') || !fs.readFileSync(m.html, "utf8").includes('src="p1-neu.png"')) f.push("die reisende Seite der Mappe trägt ihre Bilder nicht in sich (oder die Seite am Ort verlor ihre Pfade)"); // prettier-ignore
            // (A22a) jedes Bild EINMAL: Referenz und neuestes Bild stehen im Paar UND in der Liste (4 Bilder) — die Seite trägt 2 Dateien
            const doppelt = mappeSeiteEingebettet("p1", { blaetter: {} }, { bilder: ["p1-alt.png", "p1-neu.png"].map((n, k) => ({ pfad: path.join(dir, n), name: n, rolle: k ? "nachher" : MAPPE.refRolle })), rumpf: null, soll: [], ordner: dir }); // prettier-ignore
            const nDaten = doppelt.split("base64,eA==").length - 1, nImg = (doppelt.match(/src="data:,b\d+"/g) || []).length;
            if (nDaten !== 2 || nImg !== 4) f.push(`die reisende Seite trägt ${nDaten} Bild-Daten für ${nImg} Bilder (Soll 2 für 4 — jede Datei einmal)`);
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    }
    // (A18) DIE REFERENZ WIRD KONSUMIERT — der Fall platz3 (9.12.): REF war sein eigenes Bildschirmfoto, die Mappe stand grün. Ein bloßer
    // Name und ein REF ohne PROFI stehen ROT; eine Zeile des INDEX mit PROFI grün, ihr Foto zuerst und das Nachher unmittelbar daneben
    {
        const refRot = (I0, ref) => !refZeileMappe(I0, ref)[2];
        const zS = { name: "schneegrenze/001_schneegrenze.jpg", lizenz: "CC BY 2.5", mass: "1098 m" };
        if (!refRot({ referenz: "platz3-schluss-4496.jpg", profi: ["a", "b 2009"] }, { zeile: null }) || !refRot({ referenz: zS.name }, { zeile: zS }) || refRot({ referenz: zS.name, profi: ["Bild neben Referenz", "ISO 3664 2009"] }, { zeile: zS })) f.push("die Zeile REF: ein bloßer Name oder ein REF ohne PROFI steht grün, oder die INDEX-Zeile mit PROFI rot"); // prettier-ignore
        const sA = { blaetter: { A: { bilder: ["/b/r.jpg", "/b/v.jpg", "/b/n.jpg", "/b/s.jpg"] } } };
        const bR = mappeBilder(sA, [], "/speicher/schneegrenze/001_schneegrenze.jpg").map((b) => b.rolle);
        if (bR.slice(0, 2).join() !== `${MAPPE.refRolle},nachher`) f.push(`das Foto des INDEX liegt nicht neben dem Nachher: ${bR}`);
        const hR = mappeHtml("p1", sA, { bilder: mappeBilder(sA, [], "/speicher/x.jpg"), soll: [], ordner: "/b", jetzt: 0 });
        if (!/<h2>Referenz \(INDEX\) ↔ nachher/.test(hR)) f.push("die Seite zeigt Referenz und Nachher nicht nebeneinander");
        // das Paar: gleiche Pose und Uhr grün; eine Stunde, ein Meter, eine fehlende Uhr (Blicke vor dem 9.12.) und ein fehlendes Vorher rot
        const ab = (uhr, x = 0, gier = 0.5) => ({ pose: { kamera: [x, 2, 0], gier, nick: -0.1 }, alter: { uhr, saison: "winter" } });
        const pf = [[ab(14), ab(14.05), true], [ab(14), ab(15), false], [ab(14), ab(14, 1), false], [ab(14), ab(14, 0, 0.6), false], [ab(null), ab(14), false], [null, ab(14), false], [ab(23.98), ab(0.02), true]]; // prettier-ignore
        for (const [a, b, soll] of pf) if (paarGleich(a, b).gleich !== soll) f.push(`das Paar ${JSON.stringify([a && a.alter, b && b.alter])}: ${paarGleich(a, b).grund} (Soll ${soll ? "gleich" : "ungleich"})`); // prettier-ignore
        // (platz3) der Werktisch eines Kern-Briefs: die gewählte Lösung trägt ein Wort der Zeile 2 → grün; ein fremdes Wort rot; ein Studio-Brief
        // verlangt weiter sein Studio
        const P0 = (los) => ({ zeilen: [["Tausch-Ort", "Welt 4496", los]], mark: [[0, 2]] });
        const wK = (wt, los) => werktischZeile({ werktisch: wt }, P0(los))[2];
        if (!wK("gelaende-core.js (schneeTafel, reine Funktion in node)", "Kern gelaende-core in node") || wK("gelaende-core.js (reine Funktion)", "Welt 4496") || wK("worlds/garage (das Gespann)", "Kern vehicle-core in node") || !wK("worlds/garage (das Gespann)", "Studio garage")) f.push("der Werktisch eines Kern-Briefs: das Wort der Zeile 2 trägt nicht, ein fremdes trägt, oder ein Studio-Brief geht ohne Studio"); // prettier-ignore
        // (platz3) „ohne Sprosse“ hält die Zeile K nicht rot; eine Zahl ohne Urteil weiter
        const S = require("./schritt.cjs");
        const kZ = (t) => mappeSoll({ blaetter: { K: S.blattNorm("K", S.blattText("K", t).roh).blatt } }, [], null, "", { ref: { zeile: null } }).find((z) => /^K Soll-Ist/.test(z.soll)); // prettier-ignore
        const k1 = kZ("Fehler | ≤ 0 | 2 | 0 ; ohne Sprosse | ein Apparat-Kopf | — | —");
        const k2 = kZ("Fehler | ≤ 0 | 2 | 0 ; Zeit | ≤ 5 | 9 | 7");
        if (!k1 || !k1.ok || !k2 || k2.ok) f.push(`die Zeile K: mit „ohne Sprosse“ ${k1 && k1.ist} (Soll grün) · mit einer Zahl außer Soll ${k2 && k2.ist} (Soll rot)`);
        // das Paar der Welt: ohne Studio und ohne Ort der Welt „ohne“; ohne Studio AN der Welt (Tür 4496) weiter rot
        const pW = (wt) => mappeSoll({ ...sA, werktisch: wt, ort: "x" }, [], null, "", { ref: { zeile: null }, abnahme: [ab(14), ab(16)] }).find((z) => /^Paar/.test(z.soll)); // prettier-ignore
        if (!pW("ohne Studio: die Werkbank selbst").ohne || pW("ohne Studio: eingefädelt an Tür 4496").ok) f.push("das Paar der Welt gilt an der Werkbank oder fällt an der Welt");
        const pz = paarZeile(sA.blaetter.A, [ab(14), ab(16)]);
        if (pz[2] !== false || !/^fehlt: Paar/.test(`fehlt: ${pz[0]}`) || paarZeile(null)[2] !== "ohne") f.push(`die Zeile Paar: ${JSON.stringify(pz)}`);
    }
    return f;
}

module.exports = { ACHSEN, GEDAECHTNIS, gegenstandText, achsenDesGegenstands, streifenAchse, streifenUrteil, serieZeilen, serieHaelt, serieGriff, karteDerMappe, PAAR, paarGleich, abnahmeNeben, refVon, refZeileMappe, paarZeile, MAPPE, mappeK, mappeI, laufSeit, SPROSSE_NAME, zahlIn, wortNorm, richtungHaelt, buchtAus, buchungZeile, BUCHUNG_FAELLE, RUMPF, gliedZeile, stuetzeZeile, gliedDesBriefs, briefArt, rumpfFelder, kopfAus, kopfRumpf, mappeOrdner, mappeBilder, mappeSoll, mappeHtml, mappeSchreiben, mappeZeile, mappeSelbsttest };
