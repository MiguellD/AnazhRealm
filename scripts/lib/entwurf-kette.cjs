"use strict";
// (platz8 A159) EIN WEG, EINE TAFEL — die Kette eines Entwurfs (artifacts/meister-1512/kette.md) als EINE Rechnung je Seite:
// Aufnahme (bindung.json am sha des Kern-Blocks) · Ergänzt (Welt-Block mit Vorkommen) · Eingewoben (jede Art hat ihren Rufer in der
// Welt) · Gerufen (die Teile der Seite, die die Welt ruft, n von m — samen-core.js `entwurfTeile`, dieselbe Rechnung wie die Naht in
// stamm/studio-bruecke.js) · Bild (der Griff `entwurf integriere` trug jeden Ort an DIESEM sha der Seite). Die Zeile ist eine FUNKTION
// der Seite und der Dateien ihres Glieds; ihr Schlüssel ist sha(Seite) + sha(Glied-Dateien) — ändert eine Landung eine Glied-Datei,
// läuft genau der Wartende weiter (`weiter`). Das Bild ist GESCHICHTE (ein Lauf mit Zeit am sha der Seite), sein Gedächtnis liegt in
// artifacts/werkbank/entwurf-kette.json. Band: Little 1961 (L = λ·W) — ein Wartender, den niemand anstößt, hat W = ∞; Ohno 1988
// (Toyota, Kanban): der Zug kommt vom Glied, das frei wird, nicht von einem Takt, der fragt.
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const crypto = require("crypto");

const WURZEL = path.resolve(__dirname, "..", "..");
const ORDNER = path.join(WURZEL, "artifacts", "entwurf");
const GEDAECHTNIS = path.join(WURZEL, "artifacts", "werkbank", "entwurf-kette.json");
const GLIEDER = ["Güte", "Aufnahme", "Ergänzt", "Eingewoben", "Gerufen", "Bild"];
// (platz4 A157) DER RUFER JE ART IST GELESEN, NIE GEFÜHRT: die Arten sind die Schlüssel von samen-core.js `ENTWURF_RUFT` (EINE Liste),
// die Datei ist die des Stamms, die die Art beim Namen ruft (`_entwurfWeltSeiten("<art>")` oder `.art === "<art>"`) — eine neue Art
// mit Rufer im Stamm steht hier ohne Zeile; der Nerv `ketteHaelt` reißt, wenn eine Art dort steht und kein Buch des Stamms sie ruft
const RUF_NAME = (a) => new RegExp("(?:_entwurfWeltSeiten\\(|\\.art === )[\"']" + a + "[\"']");
let _rufer = null;
function rufer() {
    if (_rufer) return _rufer;
    const ST = path.join(WURZEL, "stamm");
    const dateien = fs.readdirSync(ST).filter((f) => f.endsWith(".js")).sort().map((f) => ["stamm/" + f, fs.readFileSync(path.join(ST, f), "utf8")]); // prettier-ignore
    _rufer = {};
    for (const a of Object.keys(kern().ENTWURF_RUFT)) {
        const d = dateien.find(([, s]) => RUF_NAME(a).test(s));
        if (d) _rufer[a] = d[0];
    }
    return _rufer;
}
// der Griff, der das Bild einer Art in der Welt nimmt (`entwurf integriere` in scripts/werkbank.cjs): der Zweig der Gelände-Form —
// das Ereignis nimmt denselben (sein Ort ist der Eintrag des Buchs der Gelände-Form, sein Tag das Fenster des Ausbruchs). Die Art linie
// hat KEINEN Zweig: ihre Seite (fluss) baut ihr Tal im eigenen Rahmen und nimmt keine Bahn der Welt — ihr Bild-Griff steht erst, wenn
// build/feld eine Bahn lesen (Fund an den Vertrag, artifacts/meister-1512/ergaenzer.md „Was die Welt ruft“); bis dahin sagt Bild es laut
// die Linie: dasselbe `bild` am Ort des Laufs (eine Reise-Welt, die Tafel braucht ort.breite; das Werk steht im Fenster ums Auge)
// (platz8 A159, Koordinator 16.12.: „jede Art nennt ihren Ort“) Linie und Fläche: der Zweig der Art (entwurf-saug integriereArt) fragt
// den Rufer der stehenden Welt nach seinem Ort (der Punkt der Bahn, die nächste tragende Zelle) — ohne Reise
const BILD_GRIFF = { gelaendeform: "scripts/werkbank.cjs", ereignis: "scripts/werkbank.cjs", linie: "scripts/werkbank.cjs", flaeche: "scripts/werkbank.cjs" }; // prettier-ignore

const sha12 = (s) => crypto.createHash("sha256").update(s).digest("hex").slice(0, 12);
const lies = (rel) => (fs.existsSync(path.join(WURZEL, rel)) ? fs.readFileSync(path.join(WURZEL, rel), "utf8") : "");

function kern() {
    require(path.join(WURZEL, "samen-core.js"));
    const SC = globalThis.__samenCore;
    if (!SC || typeof SC.entwurfTeile !== "function" || !SC.ENTWURF_RUFT) throw new Error("samen-core.js trägt entwurfTeile/ENTWURF_RUFT nicht — die Kette zählt die Teile nur mit der Rechnung der Welt (A155)"); // prettier-ignore
    return SC;
}

// die Seite wie die Welt sie lädt (stamm/gelaende-boden.js `_gelaendeFormRufen`): Kern-Block + Welt-Block, jeder Name der äußersten
// Ebene hinaus, EIN Kern (`entwurfEinKern`) — im Kontext ohne Browser (entwurf-saug `blockGlobal`), Frist 3 s
function seiteLaden(SC, S, src) {
    const kb = SC.entwurfKernBlock(src);
    if (kb == null) return { fehler: "die Seite trägt keinen KERN-Block" };
    const wb = SC.entwurfWeltBlock(src);
    const block = kb + "\n" + (wb || "");
    const namen = SC.entwurfBlockNamen(block);
    try {
        const law = vm.runInContext(block + "\n;({" + namen.join(",") + "})", S.blockGlobal(null), { filename: "kette-block", timeout: 3000 });
        return { E: SC.entwurfEinKern(law), welt: wb != null };
    } catch (e) {
        return { fehler: "der Block läuft nicht: " + String(e.message).split("\n")[0].slice(0, 120), welt: wb != null };
    }
}

function gedaechtnis() {
    try {
        return JSON.parse(fs.readFileSync(GEDAECHTNIS, "utf8"));
    } catch {
        return { zeilen: {}, bild: {}, weiter: [] };
    }
}
function gedaechtnisSchreiben(G) {
    fs.mkdirSync(path.dirname(GEDAECHTNIS), { recursive: true });
    fs.writeFileSync(GEDAECHTNIS, JSON.stringify(G, null, 1) + "\n");
}

// (platz38 A242) DIE GÜTE AM SHA DER SEITE (artifacts/meister-1512/kette.md Glied 2; meister-1712/kritiker.md, aufbereiter.md): ein
// reiner Leser des Ordners — `kritik.md` (Zeile 1 `SEITE <sha12>`, die Tafel der neun Felder kniend · ganz · Satellit × Augenblick ·
// Jahre · Jahrhunderte mit je EINEM Urteil besteht · erkennbar · fehlt, die Mängel je mit „GEHEILT, WENN“) und `aufbereitung.md` (Zeile 1
// `SEITE <davor> → <danach>`, je Mangel geheilt · halb · offen). Der sha ist der EINE der Seite (`seiteSha`); trägt die Kritik den sha
// des Texts ohne \r, ist das laut ein eigener Grund, nie ein stilles Gleich. Band: Kritiker 17.12. — beide Kritiken sahen eine alte
// Kopie (fluss 1 040 Zeilen dazu, 1 509 weg; vulkanausbruch-b 1 022 dazu), weil keine den sha ihrer Seite trug; Schwelle 0 Abweichung
const FELD_ZEILEN = ["kniend", "ganz", "satellit"];
const URTEILE = ["besteht", "erkennbar", "fehlt"];
function guete(g, seite, lesen = lies) {
    const ordner = "artifacts/entwurf/" + g + "/";
    const roh = sha12(seite || ""), ohneCR = sha12(String(seite || "").replace(/\r/g, "")); // prettier-ignore
    const r = { kritisiert: false, aufbereitet: false, grund: "", felder: { besteht: 0, erkennbar: 0, fehlt: 0, ohne: 9 }, maengel: 0, offen: 0, halb: 0 }; // prettier-ignore
    const halt = (grund) => ((r.grund = grund), r);
    const kopf = (t) => String(t || "").replace(/^﻿/, "").split("\n")[0].replace(/\r$/, "").trim();
    const shaGilt = (x, wer) => (x === roh ? "" : x === ohneCR ? wer + " am sha " + x + " des Texts ohne \\r — die Seite trägt CRLF, ihr sha ist " + roh + " (Zeilenende)" : wer + " an altem sha " + x); // prettier-ignore
    const kt = lesen(ordner + "kritik.md");
    if (!kt) return halt("keine Kritik");
    const k = /^SEITE\s+([0-9a-f]{12})$/.exec(kopf(kt));
    if (!k) return halt("Kritik ohne Kopfzeile SEITE <sha12>");
    // die Tafel: eine Zeile je Abstand, drei Zellen je Zeile, das erste Wort der Zelle ist ihr Urteil; ein zweites Urteil außerhalb der
    // Klammern macht das Feld urteilslos (je Feld EIN Urteil)
    const felder = {};
    for (const z of kt.split("\n")) {
        const m = /^\|\s*\**\s*(kniend|ganz|satellit)\s*\**\s*\|(.*)$/i.exec(z.replace(/\r$/, ""));
        if (!m) continue;
        const zellen = m[2].split("|").slice(0, 3);
        zellen.forEach((c, i) => {
            const nackt = c.replace(/\([^)]*\)/g, " ").replace(/[*_`]/g, " ").toLowerCase();
            const w = URTEILE.filter((u) => new RegExp("\\b" + u + "\\b").test(nackt));
            const erst = (nackt.trim().split(/\s+/)[0] || "").replace(/[^a-zäöü]/g, "");
            felder[m[1].toLowerCase() + i] = w.length === 1 && w[0] === erst ? erst : null;
        });
    }
    r.felder = { besteht: 0, erkennbar: 0, fehlt: 0, ohne: 0 };
    for (const z of FELD_ZEILEN) for (let i = 0; i < 3; i++) r.felder[felder[z + i] || "ohne"]++;
    // die Mängel: je Mangel EIN „GEHEILT, WENN“ (kritiker.md), ihre Nummer aus der fetten Kopfzeile (`**3 · …**` oder `**M3: …**`)
    const nummern = [...kt.matchAll(/^\*\*\s*M?(\d+)\s*[·:.]/gm)].map((m) => +m[1]);
    const wenn = (kt.match(/^.*GEHEILT,?\s*WENN/gim) || []).length;
    const ids = nummern.length >= wenn ? [...new Set(nummern)] : Array.from({ length: wenn }, (_, i) => i + 1);
    r.maengel = ids.length;
    const at = lesen(ordner + "aufbereitung.md");
    if (!at) {
        const s = shaGilt(k[1], "Kritik");
        if (s) return halt(s);
        r.kritisiert = true;
        if (r.felder.ohne) return halt("Tafel: " + r.felder.ohne + " von 9 Feldern ohne Urteil");
        if (r.maengel) return ((r.offen = r.maengel), halt("nicht aufbereitet (" + r.maengel + " Mängel offen · " + r.felder.fehlt + " von 9 Feldern fehlen)")); // prettier-ignore
        if (r.felder.fehlt) return halt(r.felder.fehlt + " von 9 Feldern fehlen, die Kritik nennt keinen Mangel");
        return r;
    }
    // die Aufbereitung hebt die Seite: ihr davor ist der sha der Kritik, ihr danach der sha der Seite jetzt
    const a = /^SEITE\s+([0-9a-f]{12})\s*(?:→|->)\s*([0-9a-f]{12})$/.exec(kopf(at));
    if (!a) return halt("Aufbereitung ohne Kopfzeile SEITE <davor> → <danach>");
    if (a[1] !== k[1]) return halt("Aufbereitung von " + a[1] + ", die Kritik sah " + k[1]);
    const s = shaGilt(a[2], "Aufbereitung");
    if (s) return halt(s);
    r.kritisiert = true;
    if (r.felder.ohne) return halt("Tafel: " + r.felder.ohne + " von 9 Feldern ohne Urteil");
    const stand = {};
    for (const z of at.split("\n").slice(1)) {
        const m = /^[\s>|*_-]*M?(\d+)\b[^\n]*?\b(geheilt|halb|offen)\b/i.exec(z);
        if (m && !(+m[1] in stand)) stand[+m[1]] = m[2].toLowerCase();
    }
    const nicht = ids.filter((i) => stand[i] !== "geheilt");
    r.halb = nicht.filter((i) => stand[i] === "halb").length;
    r.offen = nicht.length;
    r.aufbereitet = true;
    if (r.offen) return halt(r.offen + " von " + r.maengel + " Mängeln offen (" + nicht.map((i) => "M" + i + (stand[i] ? " " + stand[i] : " ohne Zeile")).join(", ") + ")"); // prettier-ignore
    return r;
}

// (rein) die Dateien, an denen ein Glied einer Seite wartet — ändert eine Landung eine davon, läuft die Zeile weiter
function gliedDateien(glied, g, arten) {
    const seite = "artifacts/entwurf/" + g + "/index.html";
    if (glied === "Güte") return [seite, "artifacts/entwurf/" + g + "/kritik.md", "artifacts/entwurf/" + g + "/aufbereitung.md"];
    if (glied === "Aufnahme") return [seite, "scripts/lib/entwurf-saug.cjs"];
    if (glied === "Ergänzt") return [seite];
    if (glied === "Eingewoben" || glied === "Gerufen") return [seite, "samen-core.js", ...arten.map((a) => rufer()[a]).filter(Boolean)];
    return [seite, ...new Set(arten.map((a) => BILD_GRIFF[a] || "scripts/werkbank.cjs"))];
}

// EINE Zeile: wo die Seite wartet, die Teile n von m, die fehlenden beim Namen
function zeile(g, SC, S, G) {
    const rel = "artifacts/entwurf/" + g + "/index.html";
    const src = lies(rel);
    const r = { g, seite: sha12(src), art: "—", arten: [], glied: null, grund: "", n: 0, m: 0, fehlt: [], ursachen: null };
    const warte = (glied, grund) => ((r.glied = glied), (r.grund = grund), r);
    if (!src) return warte("Güte", "keine Seite");
    r.guete = guete(g, src);
    // AUFNAHME: bindung.json am sha des Kern-Blocks (entwurf-saug bindungMessen schreibt ihn)
    let b = null;
    try {
        b = JSON.parse(lies("artifacts/entwurf/" + g + "/bindung.json"));
    } catch {}
    const kb = S.kernBlock(src);
    const L = seiteLaden(SC, S, src);
    if (L.E) {
        const T = SC.entwurfTeile(L.E, Object.keys(rufer()));
        Object.assign(r, { gezaehlt: true, n: T.n, m: T.m, fehlt: T.fehlt, arten: T.arten, art: T.arten.join("+") || "—" });
    }
    if (b && b.matrix && b.matrix.ursachen) {
        const U = Object.entries(b.matrix.ursachen);
        r.ursachen = { formt: U.filter(([, u]) => u.stand === "formt").length, von: U.length, nicht: U.filter(([, u]) => u.stand !== "formt").map(([n]) => n) };
    }
    // GÜTE vor der Aufnahme: eine Seite ohne Welt-Block geht erst kritisiert und aufbereitet weiter; eine Seite mit Welt-Block läuft schon
    // in der Welt — sie wartet an ihrem Glied und trägt die Güte als Spalte (kette.md Z. 58: ein Zeuge bekommt nur die Kritik)
    if (r.guete.grund && SC.entwurfWeltBlock(src) == null) return warte("Güte", r.guete.grund);
    if (!kb) return warte("Aufnahme", "kein KERN-Block");
    if (!b || !b.kern || b.kern.sha !== sha12(kb.text)) return warte("Aufnahme", b && b.kern ? "bindung.json an altem sha " + b.kern.sha : "keine bindung.json");
    if (L.fehler) return warte("Aufnahme", L.fehler);
    // ERGÄNZT: der Welt-Block des Ergänzers nennt mindestens EIN Vorkommen mit Art
    if (!L.welt) return warte("Ergänzt", "kein Welt-Block");
    if (!r.arten.length) return warte("Ergänzt", "Welt-Block ohne VORKOMMEN.art");
    // EINGEWOBEN: jede Art hat ihren Rufer in der Welt
    const ohne = r.arten.filter((a) => !rufer()[a] || !SC.ENTWURF_RUFT[a]);
    if (ohne.length) return warte("Eingewoben", "Art ohne Rufer: " + ohne.join(", "));
    // GERUFEN: jedes Teil, das die Seite trägt, ruft die Welt
    if (!r.m) return warte("Gerufen", "die Seite trägt kein Teil, das ein Rufer kennt");
    if (r.n < r.m) return warte("Gerufen", "ungerufen: " + r.fehlt.join(", "));
    // BILD: der Griff trug jeden Ort am sha DIESER Seite
    const kein = r.arten.filter((a) => !BILD_GRIFF[a]);
    if (kein.length) return warte("Bild", "kein Bild-Griff für Art " + kein.join(", "));
    if (r.arten.includes("ereignis") && !r.arten.includes("gelaendeform")) return warte("Bild", "Ereignis ohne Ort im Buch (die Gelände-Form nennt ihn)");
    const u = bildGlied(G.bild[g], r.seite, g);
    if (u.grund) return warte("Bild", u.grund);
    r.abnahme = u.abnahme;
    r.glied = "steht";
    return r;
}

// (platz8 A159, Koordinator 16.12.: „ΔBild misst, dass sich etwas geändert hat, nie ob es der Entwurf ist“) der Griff urteilt nicht
// über das Bild: er legt je Ort das Paar Seite | Welt (IM BILD), abgenommen wird mit dem Wort dessen, der es sah (`entwurf abnahme`)
function bildGlied(B, seite, g) {
    if (!B || B.seite !== seite) return { grund: B ? "Bild an altem sha " + B.seite : "kein Bild" };
    if (B.imBild == null) return { grund: "altes Urteil aus ΔBild — `entwurf integriere " + g + "` legt die Paare neu" };
    if (B.imBild < B.orte) return { grund: B.imBild + " von " + B.orte + " Orten im Bild" };
    const paare = (B.paare || []).reduce((n, p) => n + (p.paare || []).length, 0);
    if (!B.abnahme) return { grund: "IM BILD, wartet auf das Auge (" + paare + " Paare Seite | Welt) — `entwurf abnahme " + g + ' --name <wer> --grund "…"`' };
    const A = B.abnahme;
    return { abnahme: A.wer + " sah " + paare + " Paare am " + new Date(A.um).toISOString().slice(0, 16).replace("T", " ") + ": " + A.grund };
}

// (rein) DER NERV DER KETTE: eine Zeile, die über ein Glied hinaus steht, das sie nicht trägt — Bild ohne Rufer, gerufen n < m, eine
// Art in ENTWURF_RUFT ohne Rufer-Datei hier; still bis zum Bruch, Schwelle 0 (Little 1961: ein Glied ohne Durchsatz staut alles danach)
function ketteHaelt(zeilen, ruft) {
    const riss = [];
    for (const a of Object.keys(ruft || {})) if (!rufer()[a]) riss.push("Art " + a + " ohne Rufer-Datei");
    for (const r of zeilen) {
        const i = r.glied === "steht" ? GLIEDER.length : GLIEDER.indexOf(r.glied);
        if (i > GLIEDER.indexOf("Gerufen") && r.n < r.m) riss.push(r.g + " hinter Gerufen mit " + r.n + " von " + r.m);
        if (i > GLIEDER.indexOf("Eingewoben") && r.arten.some((a) => !rufer()[a])) riss.push(r.g + " hinter Eingewoben ohne Rufer");
    }
    return riss.length ? "NERV kette: " + riss.length + " Riss(e) — " + riss.slice(0, 3).join(" · ") + " · Schwelle 0 · Täter scripts/lib/entwurf-kette.cjs zeile" : null; // prettier-ignore
}

// DIE TAFEL: je Entwurf EINE Zeile, die gleiche Lücke über alle Entwürfe oben mit Zahl; der Schlüssel jeder Zeile ins Gedächtnis
function tafel(namen) {
    const t0 = Date.now();
    const SC = kern();
    const S = require("./entwurf-saug.cjs");
    const G = gedaechtnis();
    const gs = namen || fs.readdirSync(ORDNER).filter((g) => fs.existsSync(path.join(ORDNER, g, "index.html"))).sort();
    const zeilen = gs.map((g) => zeile(g, SC, S, G));
    for (const r of zeilen) {
        const d = r.glied === "steht" ? [] : gliedDateien(r.glied, r.g, r.arten);
        r.schluessel = r.seite + ":" + sha12(d.map(lies).join("\0"));
        r.dateien = d;
        G.zeilen[r.g] = { schluessel: r.schluessel, glied: r.glied, grund: r.grund, dateien: d };
    }
    if (!namen) for (const g of Object.keys(G.zeilen)) if (!gs.includes(g)) delete G.zeilen[g];
    gedaechtnisSchreiben(G);
    const luecke = {};
    for (const r of zeilen) {
        // die Güte zählt mit: wartet die Seite an ihr, steht sie als Glied; läuft sie schon in der Welt, als Spalte — je Art des Grunds EIN Fach
        const art = (s) => (/Zeilenende/.test(s) ? s.split(" ")[0] + " am sha ohne \\r (Zeilenende)" : s.replace(/ an altem sha \w+/, " an altem sha").replace(/^Aufbereitung von \w+.*$/, "Aufbereitung einer anderen Kritik").replace(/^\d+ von \d+ Mängeln offen.*$/, "Mängel offen").replace(/\s*\(.*\)$/, "").replace(/^Tafel: \d+/, "Tafel: n")); // prettier-ignore
        if (r.glied !== "steht") (luecke[r.glied + " · " + art(r.grund)] ||= []).push(r.g);
        if (r.glied !== "Güte" && r.guete && r.guete.grund) (luecke["Güte · " + art(r.guete.grund)] ||= []).push(r.g);
        for (const f of r.fehlt) (luecke["ungerufen · " + f] ||= []).push(r.g);
    }
    const oben = Object.entries(luecke).sort((x, y) => y[1].length - x[1].length);
    const z = [];
    z.push("KETTE · DIE LÜCKE ÜBER ALLE (" + zeilen.length + " Entwürfe):");
    for (const [k, v] of oben.slice(0, 8)) z.push("  " + String(v.length).padStart(3) + " × " + k + " — " + v.slice(0, 6).join(", ") + (v.length > 6 ? " …" : ""));
    for (const r of zeilen) z.push("KETTE " + r.g.padEnd(22) + " " + r.art.padEnd(13) + " " + (r.glied === "steht" ? "steht ganz, abgenommen von " + r.abnahme : "wartet an " + r.glied + " (" + r.grund + ")") + " · Teile " + r.n + " von " + r.m + (r.fehlt.length ? " (fehlt " + r.fehlt.join(", ") + ")" : "") + (r.ursachen ? " · Ursachen formt " + r.ursachen.formt + " von " + r.ursachen.von + (r.ursachen.nicht.length ? " (" + r.ursachen.nicht.slice(0, 4).join(", ") + ")" : "") : "") + (r.glied !== "Güte" && r.guete ? " · Güte " + (r.guete.grund || "steht (" + r.guete.felder.besteht + " besteht · " + r.guete.felder.erkennbar + " erkennbar · " + (r.guete.aufbereitet ? r.guete.maengel + " Mängel geheilt" : "ohne Mangel") + ")") : "")); // prettier-ignore
    const nerv = ketteHaelt(zeilen, SC.ENTWURF_RUFT);
    if (nerv) z.push(nerv);
    const steht = zeilen.filter((r) => r.glied === "steht").length;
    const kritisiert = zeilen.filter((r) => r.guete && r.guete.kritisiert).length, aufbereitet = zeilen.filter((r) => r.guete && r.guete.aufbereitet).length; // prettier-ignore
    z.push("KETTE-TAFEL · Glieder " + GLIEDER.length + " (" + GLIEDER.join(" · ") + ") · Entwürfe mit gezählten Teilen " + zeilen.filter((r) => r.gezaehlt).length + " von " + zeilen.length + " · kritisiert " + kritisiert + " · aufbereitet " + aufbereitet + " · stehen ganz " + steht + " · Wege 1 (entwurf integriere) · " + (Date.now() - t0) + " ms"); // prettier-ignore
    return { zeilen, text: z.join("\n"), nerv, ms: Date.now() - t0 };
}

// das Bild ist GESCHICHTE: der Lauf des Griffs am sha der Seite, mit Zeit
// paare = [{ort, paare: [Pfad je Pose]}]; ein neuer Lauf löscht die Abnahme (das Auge sah das alte Paar)
const seiteSha = (g) => sha12(lies("artifacts/entwurf/" + g + "/index.html")); // der EINE sha der Seite: Gedächtnis und integriere lesen ihn hier
function bildMerken(g, imBild, orte, paare) {
    const G = gedaechtnis();
    G.bild[g] = { seite: seiteSha(g), imBild, orte, paare, um: Date.now() };
    gedaechtnisSchreiben(G);
}

// die Abnahme ist GESCHICHTE: wer die Paare dieser Seite sah, wann, warum — nur an der Seite und dem Lauf, den die Tafel zeigt
function abnahme(g, wer, grund) {
    if (!wer || !grund) return { fehler: "die Abnahme verlangt --name <wer> und --grund \"…\" (wer sah die Paare, was trägt)" };
    const G = gedaechtnis();
    const B = G.bild[g];
    const seite = sha12(lies("artifacts/entwurf/" + g + "/index.html"));
    const u = bildGlied(B ? Object.assign({}, B, { abnahme: null }) : B, seite, g);
    if (!/^IM BILD/.test(u.grund || "")) return { fehler: "nicht abnehmbar: " + u.grund };
    B.abnahme = { wer, grund, um: Date.now() };
    gedaechtnisSchreiben(G);
    return { text: "ABNAHME " + g + " · " + bildGlied(B, seite, g).abnahme + " · Seite " + seite };
}

// WER WARTET, LÄUFT WEITER (aufgerufen von `lande` nach dem Schub): jede gemerkte Zeile, deren Schlüssel sich unter den Dateien der
// Landung änderte, läuft mit genau EINEM Griff weiter — `entwurf integriere <g>` (Aufnahme frisch, dann bis zum Bild), losgelöst
function weiter(geaendert, o = {}) {
    const G = gedaechtnis();
    const ziel = [];
    for (const [g, z] of Object.entries(G.zeilen || {})) {
        if (z.glied === "steht" || !(z.dateien || []).some((d) => geaendert.includes(d))) continue;
        ziel.push(g);
    }
    if (o.trocken) return ziel;
    for (const g of ziel) {
        const log = path.join(WURZEL, "artifacts", "werkbank", "kette-weiter-" + g + ".txt");
        const fd = fs.openSync(log, "w");
        const k = require("child_process").spawn(process.execPath, [path.join(WURZEL, "scripts", "werkbank.cjs"), "entwurf", "integriere", g], { cwd: WURZEL, detached: true, stdio: ["ignore", fd, fd], env: process.env, windowsHide: true }); // prettier-ignore
        k.unref();
        fs.closeSync(fd);
        (G.weiter ||= []).push({ g, um: Date.now(), war: G.zeilen[g].glied, log: path.relative(WURZEL, log) });
    }
    G.weiter = (G.weiter || []).slice(-40);
    if (ziel.length) gedaechtnisSchreiben(G);
    return ziel;
}

function selbsttest() {
    const f = [];
    const p = (name, ok, ist) => f.push({ name, ok: !!ok, ist: String(ist) });
    // der Nerv: provoziert → feuert, sauber → still
    const sauber = [{ g: "a", glied: "Bild", n: 3, m: 3, arten: ["gelaendeform"] }];
    const mutant = [{ g: "b", glied: "steht", n: 2, m: 3, arten: ["gelaendeform"] }];
    p("Nerv still ohne Bruch", ketteHaelt(sauber, { gelaendeform: [] }) === null, ketteHaelt(sauber, { gelaendeform: [] }));
    p("Nerv feuert an gerufen n < m hinter Gerufen", /b hinter Gerufen mit 2 von 3/.test(ketteHaelt(mutant, {}) || ""), ketteHaelt(mutant, {}));
    p("Nerv feuert an einer Art ohne Rufer-Datei", /Art neu ohne Rufer-Datei/.test(ketteHaelt([], { neu: [] }) || ""), ketteHaelt([], { neu: [] }));
    // die Glied-Dateien: Gerufen wartet an samen-core und am Rufer seiner Art
    const d = gliedDateien("Gerufen", "x", ["ereignis"]);
    p("Gerufen wartet an Seite, samen-core.js und Rufer", d.includes("samen-core.js") && d.includes("stamm/studio-bruecke.js") && d.includes("artifacts/entwurf/x/index.html"), d.join(","));
    // jede Art der Welt hat hier einen Rufer (die Rechnung der Welt lebt)
    const SC = kern();
    p("jede Art in ENTWURF_RUFT hat ihren Rufer", Object.keys(SC.ENTWURF_RUFT).every((a) => rufer()[a]), Object.keys(SC.ENTWURF_RUFT).map((a) => a + "=" + rufer()[a]).join(",")); // prettier-ignore
    // der Rufer ist gelesen: die Liste der Kette IST die Liste der Welt, der Name im Stamm trägt die Datei
    p("die Arten der Kette sind die Schlüssel von ENTWURF_RUFT", Object.keys(rufer()).join(",") === Object.keys(SC.ENTWURF_RUFT).filter((a) => rufer()[a]).join(","), Object.keys(rufer()).join(",")); // prettier-ignore
    p("der Name im Stamm trägt die Datei", RUF_NAME("linie").test('v.art === "linie"') && RUF_NAME("flaeche").test('_entwurfWeltSeiten("flaeche")') && !RUF_NAME("linie").test('v.art === "linien"'), ""); // prettier-ignore
    // das Bild-Glied: ein altes ΔBild-Urteil trägt nie, IM BILD wartet auf das Auge, erst die Abnahme mit Namen steht
    const alt = bildGlied({ seite: "s", trug: 3, orte: 3 }, "s", "x");
    p("ein TRÄGT aus ΔBild steht nicht mehr", /altes Urteil aus ΔBild/.test(alt.grund || ""), JSON.stringify(alt));
    const im = bildGlied({ seite: "s", imBild: 3, orte: 3, paare: [{ paare: ["a", "b"] }] }, "s", "x");
    p("IM BILD wartet auf das Auge", /^IM BILD, wartet auf das Auge \(2 Paare/.test(im.grund || ""), JSON.stringify(im));
    const halb = bildGlied({ seite: "s", imBild: 2, orte: 3 }, "s", "x");
    p("ein Ort im HALT hält das Glied", /2 von 3 Orten im Bild/.test(halb.grund || ""), JSON.stringify(halb));
    const ab = bildGlied({ seite: "s", imBild: 3, orte: 3, paare: [], abnahme: { wer: "koordinator", grund: "Kegel", um: 0 } }, "s", "x");
    p("die Abnahme nennt wer und warum", /^koordinator sah 0 Paare am 1970-01-01 00:00: Kegel$/.test(ab.abnahme || ""), JSON.stringify(ab));
    p("eine Abnahme an altem sha steht nicht", /altem sha/.test(bildGlied({ seite: "t", imBild: 3, orte: 3, abnahme: {} }, "s", "x").grund || ""), "");
    p("die Abnahme ohne Grund wird verweigert", /verlangt --name/.test(abnahme("x", "platz8", "").fehler || ""), "");
    // (platz38 A242) die Güte: je Fall ein Zeuge — Kritik am sha · an altem sha · ohne Kopfzeile · am sha ohne \r · aufbereitet mit offenem Mangel
    p("die Güte ist das erste Glied, vor der Aufnahme", GLIEDER.length === 6 && GLIEDER[0] === "Güte" && GLIEDER[1] === "Aufnahme", GLIEDER.join(","));
    const seite = "<p>seite</p>\n", danach = "<p>seite gehoben</p>\n", sS = sha12(seite), sD = sha12(danach); // prettier-ignore
    const TAFEL = "| | Augenblick | Jahre | Jahrhunderte |\n|---|---|---|---|\n| **kniend** | erkennbar gerechnet (`a.jpg`) | **fehlt** (kein Bild) | besteht neben dem Foto |\n| **GANZ** | erkennbar gerechnet | erkennbar gerechnet | fehlt |\n| **Satellit** | fehlt | fehlt (erkennbar nie) | erkennbar gerechnet |\n"; // prettier-ignore
    const MAENGEL = "**1 · Platte im Nebel**\n- GEHEILT, WENN: keine Kante\n\n**M2: Kein Blick von oben**\n- **GEHEILT, WENN:** Kontrast ≥ 0,2\n";
    const ordner = (k, a) => (rel) => (rel.endsWith("kritik.md") ? k || "" : rel.endsWith("aufbereitung.md") ? a || "" : "");
    const am = guete("x", seite, ordner("SEITE " + sS + "\n# Kritik\n" + TAFEL + MAENGEL));
    p("Kritik am sha: kritisiert, 4 von 9 fehlen, 2 Mängel, nicht aufbereitet", am.kritisiert && !am.aufbereitet && am.felder.fehlt === 4 && am.felder.erkennbar === 4 && am.felder.besteht === 1 && am.maengel === 2 && /^nicht aufbereitet \(2 Mängel offen · 4 von 9 Feldern fehlen\)$/.test(am.grund), JSON.stringify(am)); // prettier-ignore
    const altK = guete("x", seite, ordner("SEITE 0123456789ab\n" + TAFEL + MAENGEL));
    p("Kritik an altem sha wartet mit dem sha", !altK.kritisiert && altK.grund === "Kritik an altem sha 0123456789ab", altK.grund);
    const ohneKopf = guete("x", seite, ordner("# Kritik\n" + TAFEL + MAENGEL));
    p("Kritik ohne Kopfzeile gilt keiner Seite", !ohneKopf.kritisiert && /^Kritik ohne Kopfzeile/.test(ohneKopf.grund), ohneKopf.grund);
    p("keine kritik.md heißt keine Kritik", guete("x", seite, ordner("")).grund === "keine Kritik", "");
    const crlf = guete("x", seite.replace("\n", "\r\n"), ordner("SEITE " + sS + "\n" + TAFEL));
    p("ein sha, der nur am Zeilenende abweicht, ist laut ein eigener Grund", !crlf.kritisiert && /Zeilenende/.test(crlf.grund) && crlf.grund.includes(sha12(seite.replace("\n", "\r\n"))), crlf.grund); // prettier-ignore
    const offen = guete("x", danach, ordner("SEITE " + sS + "\n" + TAFEL + MAENGEL, "SEITE " + sS + " → " + sD + "\n- M1 geheilt: Paar a|b, 0 → 2 Flanken\n- **2** · halb: Kontrast 0,1\n")); // prettier-ignore
    p("aufbereitet mit offenem Mangel nennt ihn", offen.kritisiert && offen.aufbereitet && offen.offen === 1 && offen.halb === 1 && /^1 von 2 Mängeln offen \(M2 halb\)$/.test(offen.grund), JSON.stringify(offen)); // prettier-ignore
    const ganz = guete("x", danach, ordner("SEITE " + sS + "\n" + TAFEL + MAENGEL, "SEITE " + sS + " -> " + sD + "\n| 1 | geheilt |\n| 2 | geheilt |\n")); // prettier-ignore
    p("ganz aufbereitet steht die Güte", ganz.aufbereitet && ganz.grund === "" && ganz.offen === 0, JSON.stringify(ganz));
    const vorAlt = guete("x", seite, ordner("SEITE " + sS + "\n" + TAFEL + MAENGEL, "SEITE " + sS + " → " + sD + "\n1 geheilt\n2 geheilt\n")); // prettier-ignore
    p("eine Aufbereitung an altem sha steht nicht", /^Aufbereitung an altem sha /.test(vorAlt.grund), vorAlt.grund);
    p("Güte wartet an Seite, kritik.md und aufbereitung.md", gliedDateien("Güte", "x", []).join(",") === "artifacts/entwurf/x/index.html,artifacts/entwurf/x/kritik.md,artifacts/entwurf/x/aufbereitung.md", ""); // prettier-ignore
    return f;
}

module.exports = { GLIEDER, rufer, BILD_GRIFF, tafel, zeile, guete,bildGlied, abnahme, ketteHaelt, gliedDateien, bildMerken, seiteSha, weiter, gedaechtnis, selbsttest, GEDAECHTNIS }; // prettier-ignore
