"use strict";
// DIE REFERENZ IST EINE FÄHIGKEIT DES SYSTEMS (fluss 34; Schöpfer 6.12. ≈ 14:50: „in iperka ist das man quellen, bilder, referenzen
// nutzt, sowohl über netztwerkzugriff selbst rechechiert, sowie die vorarbeit von grok nutzt, alle geräte, master wie slave“).
// Die QUELLE ist die Zeile in git (`referenz/anker/<ordner>/INDEX.csv`: datei;url;lizenz;wahrheit;beleg;status;mass;sha256), das BILD
// ein Zwischenspeicher je Gerät außerhalb jedes Baums (EIN Ort, genannt vom Geräte-Stand `~/.anazh-werk-referenz.json`) — nie ein Foto
// in git, nie nur ein Link. Die Zeile ist der Zeiger wie bei Git LFS (Spec v1, 2015: oid = sha256 in Kleinbuchstaben-Hex, der Zeiger
// < 1024 Byte): die Zeile nennt die Bytes, der Speicher trägt sie, `hole` prüft sie.
//   referenz suche "<wort> …"            Zeilen aller INDEX, die JEDES Wort tragen (Wahrheit und Maß zählen doppelt)
//   referenz hole <ordner>/<datei>        der Pfad im Speicher (sha256 geprüft), sonst GET der Datei — nur PD · CC0 · CC BY · CC BY-SA
//   referenz neu <ordner> <url> --lizenz … --mass "…" --beleg "…" [--wahrheit "…"]   die neue Quelle als Zeile mit sha256
//   referenz bruecke <lieferordner>       eine Lieferung (Grok, jede Form) wird Zeilen der EINEN Form mit sha256 (Gegenprobe: Lizenz ohne
//                                         NC/ND, jede Datei da, SHA256SUMS), ihr Text kommt an die Linie, ihre Fotos in den Speicher
//   referenz bildpaar [<art> …]          das Bildpaar-Maß je Baum-Gestalt: ihre Silhouette (Skelett) gegen das Band ihrer Foto-Zeile (≥ 0,7)
//   referenz ort <ordner> [--eingang <ordner>]   der EINE Speicher dieses Geräts (außerhalb jedes Baums oder von git ausgenommen) und
//                                         der Eingang der Lieferungen (der Brief nennt jede, die noch nicht gebrückt ist)
// DER DECKEL (Schöpfer 6.12. ≈ 15:07: „nicht speicher überfüllt, ram etc.“): EIN Deckel je Gerät (REFERENZ.deckelMB, an jedem Gerät
// gleich); über ihm weicht das längst Ungenutzte, die Zeile in git bleibt. Geladen wird nur, was ein Macher beim Namen holt, eine Datei
// zur Zeit, sie strömt auf die Platte (nie ganz im RAM), und von Commons die verkleinerte Fassung statt des Originals.
// `studio <name> reihe|bild --neben <ordner>/<datei>` nimmt die Referenz beim NAMEN (werkbank.cjs `studioBefehl`).
// Groks Lieferungen sind DATEN: nichts daraus wird ausgeführt; der Griff ruft eine URL nur ab (GET) und sendet nichts aus dem Projekt.
const fs = require("fs");
const path = require("path");
const { Absage } = require("./absage.cjs"); // die EINE Art des Bedienfehlers (werk 8): eine Zeile, die Hilfe, Exit 1
const os = require("os");
const crypto = require("crypto");
const { execFileSync } = require("child_process");

const REFERENZ = {
    breite: 1280, // die Commons-Stufe des Abrufs (MediaWiki „Common thumbnail sizes“: 960 · 1280 · 1920 — Groks Kopien tragen 1024 px)
    maxBytes: 40 * 2 ** 20,
    zeitMs: 60000,
    zeileMaxB: 1024, // Git-LFS-Spec v1: ein Zeiger ist kleiner als 1024 Byte — eine NEUE Zeile auch
    poseMaxB: 256, // der Nachtrag einer Pose (licht + blick mit Grund) wächst den Satz um weniger als das
    treffer: 20,
    // der Deckel des Speichers je Gerät: Groks ganze Lieferung (≈ 1,2 GB nach den Brücken des 6.12.) plus Luft für Abrufe — an einer
    // 256-GB-Platte unter 1 %; der Radeon (162 GB frei) und der GTX gleich
    deckelMB: 2048,
    textMaxB: 2 * 2 ** 20, // eine Text-Datei einer Lieferung an die Linie höchstens 2 MB
};
const BILD_ENDUNG = /\.(jpe?g|png|webp|gif|tiff?)$/i;
const TEXT_ENDUNG = /\.(md|txt|csv|tsv|json)$/i;
const SKRIPT_ENDUNG = /\.(py|ps1|sh|bat|cmd|js|cjs|mjs|exe|vbs)$/i;
const KOPF = require("./tabelle.cjs").INDEX_KOPF;
const STAND = path.join(os.homedir(), ".anazh-werk-referenz.json");
const AGENT = "referenz-griff/1.0 (nur Abruf freier Dateien)";

// ── CSV mit `;` und die Köpfe der Tafeln: die EINE Quelle ist die Schlüssel-Tafel (scripts/lib/tabelle.cjs, A64) ──
const { csvSaetze, csvFeld, REIHE_KOPF, reiheOrdnung } = require("./tabelle.cjs");
// eine Tafel aus einer Datei: der erste Satz ist der Kopf; ein Satz mit MEHR Feldern als der Kopf fällt LAUT (OMEN 6.12.: ein `;` ohne
// Anführung in `mass` schnitt die Zeile still am 8. Trenner, die Maße fehlten) — nie gekürzt, beim Namen: Datei, Zeile, Feldzahl und
// das Feld, das den Trenner trägt (das Feld vor dem ersten, das mit Leerzeichen beginnt; sonst das letzte des Kopfs)
function csvTafel(datei, text = fs.readFileSync(datei, "utf8")) {
    const ss = csvSaetze(text);
    if (!ss.length) return ss;
    const kopf = ss[0].felder.map((k) => k.trim());
    for (const z of ss.slice(1)) {
        if (z.felder.length <= kopf.length) continue;
        const j = z.felder.findIndex((f, i) => i > 0 && /^\s/.test(f));
        const t = j > 0 ? j - 1 : kopf.length - 1;
        const zeile = text.slice(0, z.start).split("\n").length;
        throw new Error(`${datei}:${zeile}: ${z.felder.length} Felder, der Kopf trägt ${kopf.length} — ein \`;\` ohne Anführung in Feld ${t + 1} (${kopf[t] || "?"} nach dem Kopf: „${String(z.felder[t]).slice(0, 60)}“); das Feld gehört in "…" (der Griff schreibt so), nichts wird gekürzt`); // prettier-ignore
    }
    return ss;
}

const sha256 = (buf) => crypto.createHash("sha256").update(buf).digest("hex");
const shaDatei = (p) => sha256(fs.readFileSync(p));
const ankerOrdner = (root) => path.join(root, "referenz", "anker");

// alle Zeilen aller INDEX (der Kopf benennt die Spalten, jede Reihenfolge gilt)
function indexLesen(root) {
    const w = ankerOrdner(root);
    const zeilen = [];
    if (!fs.existsSync(w)) return zeilen;
    for (const ordner of fs.readdirSync(w).sort()) {
        const f = path.join(w, ordner, "INDEX.csv");
        if (!fs.existsSync(f)) continue;
        const [kopf, ...rest] = csvTafel(f);
        if (!kopf) continue;
        for (const s of rest) {
            const z = { ordner };
            kopf.felder.forEach((k, j) => (z[k.trim()] = (s.felder[j] || "").trim()));
            if (!z.datei) continue;
            z.name = `${ordner}/${z.datei}`;
            zeilen.push(z);
        }
    }
    return zeilen;
}

// frei heißt: gemeinfrei, CC0, CC BY, CC BY-SA — nie NC, nie ND, nie ohne Lizenz
// nur der Lizenz-Teil zählt, nie der Urheber („ND State Soil Conservation“ ist kein NoDerivs): „Lizenz: Y“ hinter dem
// Urheber, sonst der Teil vor „| autor:“/„; Urheber“, und in „Urheber / Lizenz“ der Teil hinter dem letzten „ / “
// (A19) eine Verneinung ist kein Name: „CC BY 4.0, nicht NC/ND“ (V-mensch.sport.arena-S3) nennt keine unfreie Lizenz
const lizenzRoh = (l) => String(l || "").toLowerCase().replace(/(^|[^a-zäöü])(nicht|kein|keine|ohne|not|no)\s+(nc|nd)(\s*(\/|,|und|oder|or|and)\s*(nc|nd))?(?![a-z])/g, "$1"); // prettier-ignore
const lizenzTeil = (l) => {
    const roh = lizenzRoh(l);
    const hinter = /lizenz:\s*(.*)$/.exec(roh);
    return hinter ? hinter[1] : roh.split(/\s*\|\s*|;\s*urheber|autor:/)[0].split(" / ").pop();
};
const UNFREI_WORT = /(^|[^a-z])(nc|nd)([^a-z]|$)|non-?commercial|no-?deriv|all rights|fair use/;
function lizenzFrei(l) {
    const s = lizenzTeil(l);
    if (UNFREI_WORT.test(s)) return false;
    return /^\s*(public domain|gemeinfrei|pd([^a-z]|$)|cc0|cc[ -]?by(-sa)?([^a-z]|$))/.test(s);
}
// (A19) unfrei BENANNT: die Lizenz nennt NC · ND · non-commercial · fair use · alle Rechte — im GANZEN Lizenz-Teil (hinter „Lizenz:“ bis
// „|“, sonst vor „| autor:“/„; Urheber“), nie nur hinter dem letzten „ / “ (18a: „CC BY‐NC ‐ … / …“ las sich zur Hälfte frei). Eine leere
// oder unbekannte Angabe ist nicht frei, aber kein Urteil über eine Quelle — sie hält nur ihre eigene Zeile an
const lizenzUnfrei = (l) => {
    const roh = lizenzRoh(l);
    const hinter = /lizenz:\s*(.*)$/.exec(roh);
    return UNFREI_WORT.test((hinter ? hinter[1] : roh).split(/\s*\|\s*|;\s*urheber|autor:/)[0]);
};

// die URL des Abrufs: eine Commons-Dateiseite wird ihre Datei in der Normstufe (Special:FilePath leitet auf upload.wikimedia.org)
function abrufUrl(url) {
    const m = /^https?:\/\/commons\.wikimedia\.org\/wiki\/File:(.+)$/i.exec(String(url).trim());
    if (!m) return String(url).trim();
    let name = m[1].split("#")[0].split("?")[0];
    try {
        name = decodeURIComponent(name);
    } catch {
        /* bleibt roh */
    }
    return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(name.replace(/ /g, "_"))}?width=${REFERENZ.breite}`;
}

// die Art an den ersten Bytes (nie am Namen, nie am Content-Type allein)
function bildArt(b) {
    if (!b || b.length < 12) return null;
    if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
    if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "png";
    if (b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") return "webp";
    return null;
}

// ── der EINE Speicher des Geräts ──
function standLesen(stand = STAND) {
    try {
        return JSON.parse(fs.readFileSync(stand, "utf8"));
    } catch {
        return null;
    }
}
function speicherOrt(o = {}) {
    if (o.ort) return o.ort;
    const s = standLesen(o.stand);
    if (!s || !s.ort) throw new Absage(`referenz: dieses Gerät nennt keinen Speicher — einmal \`node scripts/werkbank.cjs referenz ort <ordner außerhalb jedes Baums>\` (Geräte-Stand ${o.stand || STAND})`); // prettier-ignore
    return s.ort;
}
function ortSetzen(pfad, o = {}) {
    const p = path.resolve(String(pfad || ""));
    if (!pfad) throw new Absage("referenz ort: der Ordner fehlt");
    fs.mkdirSync(p, { recursive: true });
    // im Baum nur, wenn git ihn ausnimmt (die Lieferung der Radeon liegt unter artifacts/, gitignored) — nie ein Foto in git
    let imBaum = false;
    try {
        execFileSync("git", ["-C", p, "rev-parse", "--show-toplevel"], { stdio: "pipe", windowsHide: true });
        imBaum = true;
    } catch {
        /* außerhalb jedes Baums */
    }
    if (imBaum) {
        try {
            execFileSync("git", ["-C", p, "check-ignore", "-q", "."], { stdio: "pipe", windowsHide: true });
        } catch {
            throw new Absage(`referenz ort: ${p} liegt in einem Baum, den git nicht ausnimmt — ein Foto käme in git`);
        }
    }
    const s = { ...(standLesen(o.stand) || {}), ort: p.replace(/\\/g, "/"), um: Date.now(), geraet: os.hostname() };
    if (o.eingang) {
        if (!fs.existsSync(o.eingang)) throw new Absage(`referenz ort: der Eingang ${o.eingang} fehlt`);
        s.eingang = path.resolve(o.eingang).replace(/\\/g, "/");
    }
    fs.writeFileSync(o.stand || STAND, JSON.stringify(s, null, 1));
    return s;
}
// DER EINE LESER DES FOTOS (werkzeug1, A75): ein Anker-Pfad („referenz/anker/<ordner>/<datei>“ oder „<ordner>/<datei>“, datei auch
// „bilder/…“) → die Datei, wo sie auf dem Gerät liegt — zuerst der Speicher (`referenz ort`), dann der Eingang der Lieferung — als
// Funktion von Pfad und Dateien, ohne Kopie (die Suchliste der Profis: PATH, ld.so; Nielsen 1993: die Antwort bleibt unter 10 s, kein
// Kopierlauf). Brief, Mappe und `hole` lesen ihn; `orte` aus fotoOrte(), `steht` (Test) ersetzt fs.existsSync
const fotoOrte = (o = {}) => {
    const s = o.ort !== undefined && o.eingang !== undefined ? {} : standLesen(o.stand) || {};
    return { ort: o.ort !== undefined ? o.ort : s.ort || null, eingang: o.eingang !== undefined ? o.eingang : s.eingang || null };
};
function fotoOrt(name, o = {}) {
    const n = String(name || "").replace(/\\/g, "/").replace(/^referenz\/anker\//, "");
    if (!/^[^/.][^/]*\/[^/]/.test(n) || n.split("/").includes("..")) return null;
    const orte = o.orte || fotoOrte(o);
    const steht = o.steht || fs.existsSync;
    for (const [aus, d] of [["speicher", orte.ort], ["eingang", orte.eingang]]) {
        if (!d) continue;
        const p = path.join(d, ...n.split("/"));
        if (steht(p)) return { pfad: p.replace(/\\/g, "/"), aus };
    }
    return null;
}
// (werkzeug1, A75) EIN ZIELBILD IST EIN FOTO DER WELT: eine INDEX-Zeile, deren Quelle eine Vektor-Zeichnung ist (Commons „….svg“, als PNG
// gerastert) oder deren Wahrheit mit Schema · Diagramm · Grafik · Plot · Skizze · Bildschirmfoto beginnt, trägt kein Zielbild — der
// Brief nimmt sie nie als FOTO, die Bestellung nennt sie mit dem Grund; eine Webcam-Aufnahme bleibt ein Foto → Grund | null
const ZIELBILD = Object.freeze({ vektor: /\.svg(\?|$|\/|\.png$)|[-_]svg[-_.]/i, schema: /^\W*(schema|schematisch|diagramm|diagram|grafik|graph|plot|kurve|skizze|zeichnung|bildschirmfoto|screenshot)\b/i }); // prettier-ignore
function zielbildNein(z) {
    if (!z) return "kein Zielbild: keine INDEX-Zeile";
    if (ZIELBILD.vektor.test(String(z.url || "")) || ZIELBILD.vektor.test(String(z.datei || ""))) return "kein Zielbild: Schema (Vektor-Zeichnung)"; // prettier-ignore
    const w = ZIELBILD.schema.exec(String(z.wahrheit || ""));
    return w ? `kein Zielbild: ${w[1]} statt Foto` : null;
}
// (werkzeug1, A75) die Bestellung einer Zeile an den Lieferanten — die EINE Form, die `referenz reihe` schreibt und der Brief nennt
const bestellWas = (x, s = null, sid = "") => `Quelle mit Zahl für: ${x.titel} (Schlange ${x.id}, Buch ${x.buch}, Ort ${x.ort}${s ? `; Sprosse ${sid}: ${s.richter}` : ""})`; // prettier-ignore
// NERV fotoHaelt (werkzeug1, A75): das FOTO einer Start-Zeile liegt auf dem Gerät und ist ein Zielbild — geprüft an Werten, die der
// Brief ohnehin rechnet (O(1) je Start); reißt es, steht der Ort, der Wert und der Täter (Shore 2004: fail fast, der Bruch beim Namen)
// (werkzeug1, A75) und es stammt aus einem Motiv-Ordner seiner Sprosse (`motiv` die Ordner aus motivOrdner): das Dorf am Hudson als FOTO der
// fremden Atmosphären lag und war ein Foto — der Nerv sah es nicht, das Auge des Koordinators sah es
const fotoNerv = (id, foto, zeile, steht = fs.existsSync, motiv = null) => { const nein = !foto || !steht(foto) ? "liegt nicht auf dem Gerät" : zielbildNein(zeile) || (motiv && !motiv.includes(zeile && zeile.ordner) ? `kein Motiv der Sprosse: Ordner ${(zeile && zeile.ordner) || "—"} statt ${motiv.join(" / ") || "—"}` : null); return nein ? `NERV fotoHaelt: der Start ${id} trägt FOTO ${foto || "—"}, doch es ${nein.replace(/^kein/, "ist kein")} (Schwelle: liegt, ist Foto der Welt und zeigt das Motiv, Shore 2004 fail fast) · Täter scripts/lib/referenz.cjs fotoOrt/zielbildNein/motivOrdner` : null; }; // prettier-ignore
// (rein, werkzeug1 A75) DAS MOTIV EINER SPROSSE: die Anker-Ordner, die ihren Gegenstand ZEIGEN — Stufe 1 der Ordner der Sprosse selbst
// (sprosse-<leiter>.<n>, V-<leiter>-S<n>[-…]), Stufe 2 einer ihrer Leiter (sprosse-<leiter>.*, V-<leiter>-*), Stufe 3 ein Ordner, der den
// Gegenstand (das letzte Glied) im Namen trägt; die erste Stufe mit Ordnern gilt. Bis A75 wählten Methoden-Worte des Titels („gegen“,
// „Bildreihe“, „Fotos“) den Anker: 6 von 6 Starts trugen ein fremdes Motiv. Band: Deng 2009 (ImageNet, CVPR) — das Bild einer Klasse kommt
// aus dem Ordner ihres Synsets, ≈ 1 000 je Klasse, nie aus einem Stichwort-Treffer. `sprosse` „planet.wetter.fremde-atmosphaeren S1“ → [ordner]
function motivOrdner(sprosse, ordner = []) {
    const m = /^([a-z]+(?:\.[a-z0-9-]+)+)(?:\s+S(\d+))?/.exec(String(sprosse || "").trim());
    if (!m) return [];
    const [, l, n] = m;
    const g = `-${l.split(".").pop()}-`;
    const O = [...new Set(ordner)].filter(Boolean).sort();
    const stufen = [(o) => n && (o === `sprosse-${l}.${n}` || o === `V-${l}-S${n}` || o.startsWith(`V-${l}-S${n}-`)), (o) => o.startsWith(`sprosse-${l}.`) || o.startsWith(`V-${l}-`), (o) => `-${o.replace(/[._]/g, "-")}-`.includes(g)]; // prettier-ignore
    for (const f of stufen) {
        const aus = O.filter(f);
        if (aus.length) return aus;
    }
    return [];
}
// (rein, werkzeug1 A75) DAS BILD DER REIHE: aus den Foto-Zeilen der Motiv-Ordner das, dessen Wahrheit, Maß oder Dateiname die meisten
// Worte des Titels trägt (Tageszeit, Wetter, Stufe — nie blind das erste); bei Gleichstand das liegende vor dem Namen. `liegt(z)` →
// { pfad } | null wird nur für die Besten gefragt (≤ eine Gruppe stat). → { zeile, ort, punkte } | null (keine Foto-Zeile)
function reiheWahl(zeilen, titel, liegt = () => null) {
    const ws = [...new Set(faltWort(titel).split(/[^a-z0-9]+/).filter((w) => w.length >= ANKER.wortMin && !ANKER.leer.has(w)))];
    const satz = (z) => new Set(faltWort(`${z.wahrheit || ""} ${z.mass || ""} ${z.datei || ""}`).split(/[^a-z0-9]+/));
    const R = (zeilen || []).filter((z) => z && z.name && !zielbildNein(z)).map((z) => { const s = satz(z); return { z, p: ws.filter((w) => s.has(w)).length }; }); // prettier-ignore
    if (!R.length) return null;
    R.sort((a, b) => b.p - a.p || a.z.name.localeCompare(b.z.name));
    const beste = R.filter((r) => r.p === R[0].p);
    for (const r of beste) { const lg = liegt(r.z); if (lg) return { zeile: r.z, ort: lg.pfad, punkte: r.p }; } // prettier-ignore
    return { zeile: R[0].z, ort: null, punkte: R[0].p };
}
// ── suche ──
function suche(root, worte, o = {}) {
    const ws = String(worte || "")
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean);
    if (!ws.length) throw new Absage('referenz suche: das Wort fehlt (`referenz suche "fachwerk"`)');
    const zeilen = o.zeilen || indexLesen(root);
    const treffer = [];
    for (const z of zeilen) {
        const stark = `${z.wahrheit || ""} ${z.mass || ""}`.toLowerCase();
        const schwach = `${z.name} ${z.beleg || ""} ${z.url || ""}`.toLowerCase();
        let punkte = 0;
        let alle = true;
        for (const w of ws) {
            if (stark.includes(w)) punkte += 2;
            else if (schwach.includes(w)) punkte += 1;
            else alle = false;
        }
        if (alle) treffer.push({ z, punkte });
    }
    treffer.sort((a, b) => b.punkte - a.punkte || a.z.name.localeCompare(b.z.name));
    return { treffer, ordner: new Set(treffer.map((t) => t.z.ordner)).size, zeilen: zeilen.length };
}

// ── DIE REFERENZ WIRD KONSUMIERT, NICHT BENANNT (platz8 9.12., Schlange A18; Schöpfer 9.12. 16:3x: „der arbeiter mit schnee hat glaube
// ich nie referenzbilder oder quellen von profis, oder der vorbereiteten basisquellen von grok etc. genutzt … wo haben wir noch solche
// löcher im system“) ── Bis hier war „REF | <bild>“ im Pflichtenheft ein Name, den niemand prüfte: platz3 (Schnee) nahm den eigenen
// Fehler-Screenshot als Referenz, platz1 das eigene Nachher-Bild — der Ordner referenz/anker/schneegrenze lag ungelesen daneben. Jetzt ist
// REF eine ZEILE eines INDEX (Ordner/Datei mit URL, Lizenz, Maß): `refZeile` findet sie (der ganze Name, sonst ein eindeutiger
// Dateiname — die Tür vor A18 kürzte REF auf den Dateinamen), `ankerFuer` nennt die Anker, deren Wahrheit und Maß die Worte einer Zeile
// tragen, `refNein` ist die Weigerung des Griffs `schritt I` mit diesen Ankern beim Pfad und dem Weg `referenz neu`, wenn keiner passt.
// Band: ISO 3664:2009 P1 — ein kritischer Vergleich legt zwei Bilder NEBENEINANDER unter derselben Bedingung (2000 ± 500 lx, D50); ein
// Bild ohne Gegenstück aus der Realität ist kein Vergleich. (rein über `zeilen`) → die Zeile oder null
function refZeile(root, name, zeilen = null) {
    const n = String(name || "").trim().replace(/\\/g, "/").replace(/^referenz\/anker\//, "");
    if (!n) return null;
    const Z = zeilen || indexLesen(root);
    const ganz = Z.find((z) => z.name === n);
    if (ganz) return ganz;
    if (n.includes("/")) return null;
    const je = Z.filter((z) => z.datei === n);
    return je.length === 1 ? je[0] : null;
}
// (rein über `zeilen`) DIE ANKER EINER ZEILE: die tragenden Wörter des Texts (≥ 5 Buchstaben, Umlaute gefaltet) gegen Wahrheit, Maß und
// Ordner jeder INDEX-Zeile — je Treffer im Ordnernamen 3, in Wahrheit oder Maß 2, im Beleg 1; die besten `n`, je Ordner höchstens zwei
const ANKER = Object.freeze({ n: 5, jeOrdner: 2, wortMin: 5, punkteMin: 3, leer: new Set(["schlange", "zeile", "gesetz", "werkbank", "soll", "bild", "bilder", "nicht", "einer", "jeder", "durch", "unter", "ueber", "keine", "allen", "gleich", "zwischen", "wieder", "erste", "ersten", "immer", "nach", "welt"]) }); // prettier-ignore
const faltWort = (s) => String(s || "").toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
function ankerFuer(root, text, o = {}) {
    const ws = [...new Set(faltWort(text).split(/[^a-z0-9]+/).filter((w) => w.length >= ANKER.wortMin && !ANKER.leer.has(w)))];
    if (!ws.length) return [];
    const Z = o.zeilen || indexLesen(root);
    const wortSatz = (s) => new Set(faltWort(s).split(/[^a-z0-9]+/));
    const treffer = [];
    for (const z of Z) {
        const ord = wortSatz(z.ordner);
        // (platz8, A24a) Ordner, MASS und Beleg zählen ganze Worte: als Teilstring trug jedes Wort der Zeile fremde Anker herein („stehen“
        // in „stehend“ — Porsche am Strassenrand und kleid-lagen-stehend im Brief des Buchs werkbank, ≈ 1 000 Zeichen in jedem Ruf)
        const stark = wortSatz(`${z.wahrheit || ""} ${z.mass || ""}`);
        const schwach = wortSatz(z.beleg || "");
        let p = 0;
        let n = 0;
        for (const w of ws) {
            const q = ord.has(w) ? 3 : stark.has(w) ? 2 : schwach.has(w) ? 1 : 0;
            p += q;
            n += q ? 1 : 0;
        }
        // (platz8, A24a) ab ANKER.punkteMin aus ZWEI Worten: ein einzelnes geteiltes Wort zog fremde Anker in jeden Brief (Buch werkbank:
        // Kutsche, Porsche, Shibuya, Muybridge — ≈ 1 000 Zeichen in jedem Ruf); ein Anker teilt mit der Zeile mindestens zwei Worte
        if (p >= ANKER.punkteMin && n >= 2) treffer.push({ z, p });
    }
    treffer.sort((a, b) => b.p - a.p || (b.z.mass ? 1 : 0) - (a.z.mass ? 1 : 0) || a.z.name.localeCompare(b.z.name));
    const je = new Map();
    const aus = [];
    for (const t of treffer) {
        if (aus.length >= (o.n || ANKER.n)) break;
        if ((je.get(t.z.ordner) || 0) >= ANKER.jeOrdner) continue;
        // (werkzeug1, A75) `liegt(z)` → { pfad } | null erst hier, nach der Reihe der Punkte: wenige stat je Zeile statt einer je INDEX-Zeile
        const lg = o.liegt ? o.liegt(t.z) : null;
        if (o.liegt && !lg) continue;
        je.set(t.z.ordner, (je.get(t.z.ordner) || 0) + 1);
        aus.push({ name: t.z.name, pfad: `referenz/anker/${t.z.name}`, ...(lg ? { ort: lg.pfad, ordner: t.z.ordner } : {}), wahrheit: String(t.z.wahrheit || "").slice(0, 90), mass: String(t.z.mass || "").slice(0, 90), lizenz: t.z.lizenz || "", punkte: t.p }); // prettier-ignore
    }
    return aus;
}
const ankerText = (a) => `\`${a.pfad}\`${a.mass ? ` MASS ${a.mass}` : a.wahrheit ? ` — ${a.wahrheit}` : ""}`;
// (rein über `zeilen`) DIE WEIGERUNG DES PFLICHTENHEFTS: `referenz` der Name aus „REF | …“, `text` die Worte der Zeile (Brief) → null (eine
// Zeile eines INDEX) oder der Satz mit den passenden Ankern beim Pfad — passt keiner, ist `referenz neu` der Weg, nie ein Verbot
function refNein(root, referenz, text = "", o = {}) {
    const Z = o.zeilen || indexLesen(root);
    if (refZeile(root, referenz, Z)) return null;
    const a = ankerFuer(root, text, { zeilen: Z });
    const was = String(referenz || "").trim() ? `„${String(referenz).trim().slice(0, 80)}“ ist keine Zeile eines INDEX unter referenz/anker` : "REF fehlt";
    const neu = "`referenz neu <ordner> <url> --lizenz … --mass \"<Zahl mit Einheit>\" --beleg \"…\"` (Fachquelle mit Seite, Commons PD/CC0/CC BY/CC BY-SA), dann „REF | <ordner>/<datei>“"; // prettier-ignore
    return `schritt --blatt I: ${was} — die Referenz wird konsumiert, nie nur benannt (A18): „REF | <ordner>/<datei>“ aus einem INDEX. ${a.length ? `Zu deiner Zeile passen: ${a.map(ankerText).join(" · ")}` : "Zu deiner Zeile passt kein Anker"} — sonst legst du ihn an: ${neu}`; // prettier-ignore
}
// ── hole: Treffer im Speicher mit geprüftem sha256, sonst GET der Datei ──
// eine Datei strömt auf die Platte: Prüfsumme im Fluss, die Grenze im Fluss, die Art an den ersten Bytes — nie ganz im RAM
async function abholen(url, ziel, o = {}) {
    const holen = o.abruf || fetch;
    const r = await holen(url, { headers: { "User-Agent": AGENT }, redirect: "follow", signal: AbortSignal.timeout(o.zeitMs || REFERENZ.zeitMs) });
    if (!r.ok) throw new Error(`referenz: ${url} antwortet ${r.status}`);
    const lang = Number(r.headers.get("content-length") || 0);
    if (lang > REFERENZ.maxBytes) throw new Error(`referenz: ${url} trägt ${lang} Byte (Grenze ${REFERENZ.maxBytes})`);
    fs.mkdirSync(path.dirname(ziel), { recursive: true });
    const tmp = `${ziel}.${process.pid}.teil`;
    const h = crypto.createHash("sha256");
    const fd = fs.openSync(tmp, "w");
    let n = 0;
    let kopf = Buffer.alloc(0);
    try {
        for await (const stueck of r.body) {
            const b = Buffer.from(stueck);
            n += b.length;
            if (n > REFERENZ.maxBytes) throw new Error(`referenz: ${url} trägt mehr als ${REFERENZ.maxBytes} Byte`);
            if (kopf.length < 16) kopf = Buffer.concat([kopf, b.subarray(0, 16)]);
            h.update(b);
            fs.writeSync(fd, b);
        }
        fs.closeSync(fd);
        const art = bildArt(kopf);
        if (!art) throw new Error(`referenz: ${url} liefert kein Bild (${r.headers.get("content-type") || "ohne Art"}, ${n} Byte) — die Zeile nennt eine Seite, nicht die Datei`); // prettier-ignore
        fs.renameSync(tmp, ziel);
        return { art, sha: h.digest("hex"), bytes: n };
    } catch (e) {
        try {
            fs.closeSync(fd);
        } catch {
            /* schon zu */
        }
        fs.rmSync(tmp, { force: true });
        throw e;
    }
}
// das Buch des Speichers: was dieses Gerät selbst holte (sha256, url) und wann ein Name zuletzt gebraucht wurde
const buchDatei = (ort) => path.join(ort, ".speicher.json");
function buchLesen(ort) {
    try {
        const b = JSON.parse(fs.readFileSync(buchDatei(ort), "utf8"));
        return { abgeholt: b.abgeholt || {}, genutzt: b.genutzt || {} };
    } catch {
        return { abgeholt: {}, genutzt: {} };
    }
}
const buchSchreiben = (ort, b) => fs.writeFileSync(buchDatei(ort), JSON.stringify(b));
// DER DECKEL: über REFERENZ.deckelMB weicht das längst Ungenutzte (genutzt, sonst die Zeit der Datei); `schone` weicht nie
function raeumen(ort, o = {}) {
    const deckel = (o.deckelMB != null ? o.deckelMB : REFERENZ.deckelMB) * 2 ** 20;
    const b = buchLesen(ort);
    const alle = [];
    const lauf = (d, rel) => {
        for (const e of fs.readdirSync(d, { withFileTypes: true })) {
            if (e.name.startsWith(".")) continue;
            const p = path.join(d, e.name);
            const n = rel ? `${rel}/${e.name}` : e.name;
            if (e.isDirectory()) lauf(p, n);
            else if (BILD_ENDUNG.test(e.name)) {
                const st = fs.statSync(p);
                alle.push({ p, n, bytes: st.size, zuletzt: b.genutzt[n] || st.mtimeMs });
            }
        }
    };
    if (fs.existsSync(ort)) lauf(ort, "");
    let summe = alle.reduce((x, f) => x + f.bytes, 0);
    const vorher = summe;
    const gewichen = [];
    // (werkzeug1, A75) zuerst weicht, was im Eingang der Lieferung doppelt liegt — fotoOrt findet es dort, das Gerät verliert 0 MB; erst
    // dann das längst Ungenutzte (gefragt nur über dem Deckel: ein stat je Datei)
    const ein = o.eingang !== undefined ? o.eingang : fotoOrte({ stand: o.stand }).eingang;
    if (summe > deckel && ein) for (const f of alle) f.doppelt = fs.existsSync(path.join(ein, ...f.n.split("/")));
    let verloren = 0;
    for (const f of alle.sort((x, y) => (y.doppelt ? 1 : 0) - (x.doppelt ? 1 : 0) || x.zuletzt - y.zuletzt)) {
        if (summe <= deckel) break;
        if (o.schone && o.schone.includes(f.n)) continue;
        fs.rmSync(f.p, { force: true });
        summe -= f.bytes;
        if (!f.doppelt) verloren += f.bytes;
        gewichen.push(f.n);
        delete b.genutzt[f.n];
    }
    if (gewichen.length) buchSchreiben(ort, b);
    return { vorherMB: +(vorher / 2 ** 20).toFixed(1), nachherMB: +(summe / 2 ** 20).toFixed(1), deckelMB: deckel / 2 ** 20, gewichen, verlorenMB: +(verloren / 2 ** 20).toFixed(1), dateien: alle.length - gewichen.length }; // prettier-ignore
}
async function hole(root, name, o = {}) {
    const n = String(name || "").replace(/\\/g, "/");
    const zeilen = o.zeilen || indexLesen(root);
    const z = zeilen.find((x) => x.name === n);
    if (!z) {
        const vor = suche(root, path.basename(n).replace(/\.[a-z]+$/i, "").replace(/[-_]+/g, " ").split(" ").slice(0, 2).join(" ") || "x", { zeilen }).treffer.slice(0, 3).map((t) => t.z.name); // prettier-ignore
        throw new Absage(`referenz hole: kein INDEX nennt „${n}“${vor.length ? ` (nah: ${vor.join(" · ")})` : ""} — der Name ist <ordner>/<datei> aus \`referenz suche\``); // prettier-ignore
    }
    const ort = speicherOrt(o);
    const p = path.join(ort, z.ordner, z.datei);
    const buch = buchLesen(ort);
    const ab = buch.abgeholt;
    const genutzt = (r) => {
        buch.genutzt[n] = Date.now();
        buchSchreiben(ort, buch);
        return r;
    };
    if (fs.existsSync(p)) {
        const sha = shaDatei(p);
        if (z.sha256 && sha === z.sha256) return genutzt({ pfad: p, wie: "Speicher, sha256 der Zeile", sha });
        if (ab[n] && ab[n].sha256 === sha) return genutzt({ pfad: p, wie: "Speicher, sha256 der eigenen Abholung", sha });
        throw new Error(`referenz hole: ${p} trägt sha256 ${sha.slice(0, 12)}…, ${z.sha256 ? `die Zeile nennt ${z.sha256.slice(0, 12)}…` : "weder die Zeile noch die eigene Abholung nennt eine"} — die Datei ist verändert oder fremd; gelöscht holt der Griff sie neu`); // prettier-ignore
    }
    // (werkzeug1, A75) im Eingang der Lieferung liegt sie schon: der EINE Leser gibt ihren Ort, keine Kopie, kein Abruf
    const ein = fotoOrt(n, { orte: { ort: null, eingang: o.eingang !== undefined ? o.eingang : fotoOrte({ stand: o.stand }).eingang } });
    if (ein) return { pfad: ein.pfad, wie: "Eingang der Lieferung (fotoOrt, ohne Kopie)", sha: shaDatei(ein.pfad) };
    if (!lizenzFrei(z.lizenz)) throw new Absage(`referenz hole: ${n} trägt die Lizenz „${String(z.lizenz).slice(0, 80)}“ — geholt wird nur PD · CC0 · CC BY · CC BY-SA`); // prettier-ignore
    if (!z.url) throw new Error(`referenz hole: die Zeile ${n} nennt keine URL`);
    const url = abrufUrl(z.url);
    const { sha, bytes } = await abholen(url, p, o);
    ab[n] = { sha256: sha, url, um: Date.now() };
    genutzt();
    const r = raeumen(ort, { schone: [n], deckelMB: o.deckelMB });
    const anders = z.sha256 && z.sha256 !== sha ? ` · die Zeile nennt die Kopie des Lieferanten (${z.sha256.slice(0, 12)}…), geholt ist die Datei der Quelle` : ""; // prettier-ignore
    return { pfad: p, wie: `geholt von ${new URL(url).host}, ${Math.round(bytes / 1024)} kB${anders} · Speicher ${r.nachherMB} von ${r.deckelMB} MB${r.gewichen.length ? `, gewichen ${r.gewichen.length} (zuerst das im Eingang Doppelte, dann das längst Ungenutzte${r.verlorenMB ? `; ${r.verlorenMB} MB ohne zweiten Ort auf dem Gerät — der Deckel ${r.deckelMB} MB hielt nicht` : ""})` : ""}`, sha }; // prettier-ignore
}

// ── neu: die neue Quelle wird eine Zeile mit sha256 ──
const slug = (url) => {
    let s = String(url).split("?")[0].split("#")[0].split("/").pop() || "quelle";
    try {
        s = decodeURIComponent(s);
    } catch {
        /* roh */
    }
    return (
        s
            .replace(/^File:/i, "")
            .replace(/\.[a-z0-9]{2,4}$/i, "")
            .toLowerCase()
            .normalize("NFKD")
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "")
            .slice(0, 46) || "quelle"
    );
};
async function neu(root, ordner, url, f = {}, o = {}) {
    if (!/^[a-z0-9][a-z0-9._-]*$/.test(String(ordner || ""))) throw new Absage(`referenz neu: der Ordner „${ordner}“ ist kein Name (a-z 0-9 . _ -)`); // prettier-ignore
    if (!/^https?:\/\//.test(String(url || ""))) throw new Absage("referenz neu: die URL fehlt (http/https)");
    if (!lizenzFrei(f.lizenz)) throw new Absage(`referenz neu: die Lizenz „${f.lizenz || ""}“ ist nicht frei — nur PD · CC0 · CC BY · CC BY-SA (mit Urheber)`); // prettier-ignore
    if (!f.mass) throw new Absage('referenz neu: --mass fehlt — die Zahl, die das Bild belegt (z. B. "Traufhöhe 6,2 m; Gefach 0,9 × 1,1 m")');
    if (!f.beleg) throw new Absage("referenz neu: --beleg fehlt — woher die Zahl kommt (Fachquelle mit Seite, Wikidata-Eigenschaft)");
    if (f.licht) poseText("licht", f.licht);
    if (f.blick) poseText("blick", f.blick);
    const zeilen =indexLesen(root).filter((z) => z.ordner === ordner);
    const doppelt = zeilen.find((z) => z.url === url);
    if (doppelt) throw new Absage(`referenz neu: ${url} steht schon als ${doppelt.name}`);
    const ort = speicherOrt(o);
    const roh = path.join(ort, ordner, `.neu-${process.pid}`);
    const { art, sha } = await abholen(abrufUrl(url), roh, o);
    const nr = zeilen.reduce((m, z) => Math.max(m, Number((/^(\d+)_/.exec(z.datei) || [])[1] || 0)), 0) + 1;
    const datei = `${String(nr).padStart(3, "0")}_${slug(url)}.${art}`;
    const p = path.join(ort, ordner, datei);
    fs.renameSync(roh, p);
    const b = buchLesen(ort);
    b.genutzt[`${ordner}/${datei}`] = Date.now();
    buchSchreiben(ort, b);
    const idx = path.join(ankerOrdner(root), ordner, "INDEX.csv");
    fs.mkdirSync(path.dirname(idx), { recursive: true });
    if (!fs.existsSync(idx)) fs.writeFileSync(idx, KOPF.join(";") + "\n");
    const kopf = spaltenSichern(idx);
    const pose = { licht: f.licht ? poseText("licht", f.licht) : "", blick: f.blick ? poseText("blick", f.blick) : "" };
    const kopfP = pose.licht || pose.blick ? kopfWachsen(idx, POSE_SPALTEN) : kopf;
    const werte = { datei, url, lizenz: f.lizenz, wahrheit: f.wahrheit || f.mass, beleg: f.beleg, status: "ok", mass: f.mass, sha256: sha, ...pose }; // prettier-ignore
    const zeile = kopfP.map((k) => csvFeld(werte[k] != null ? werte[k] : "")).join(";");
    if (Buffer.byteLength(zeile) >= REFERENZ.zeileMaxB) throw new Absage(`referenz neu: die Zeile trägt ${Buffer.byteLength(zeile)} Byte — ein Zeiger bleibt unter ${REFERENZ.zeileMaxB} (kürzer: --wahrheit, --beleg)`); // prettier-ignore
    const t = fs.readFileSync(idx, "utf8");
    fs.writeFileSync(idx, t + (t.endsWith("\n") || !t ? "" : "\n") + zeile + "\n");
    return { name: `${ordner}/${datei}`, pfad: p, sha, zeile, index: idx };
}

// der Kopf eines INDEX trägt `mass` und `sha256`; fehlen sie, wachsen alle Sätze um zwei leere Felder (die Sätze bleiben Byte für Byte)
function spaltenSichern(idx, spalten = ["mass", "sha256"]) {
    const t = fs.readFileSync(idx, "utf8");
    const ss = csvTafel(idx, t);
    const kopf = ss[0].felder.map((k) => k.trim());
    const fehlt = spalten.filter((k) => !kopf.includes(k));
    if (!fehlt.length) return kopf;
    let aus = "";
    let bis = 0;
    for (const s of ss) {
        aus += t.slice(bis, s.ende) + (s === ss[0] ? fehlt.map((k) => ";" + k).join("") : ";".repeat(fehlt.length));
        bis = s.ende;
    }
    fs.writeFileSync(idx, aus + t.slice(bis));
    return kopf.concat(fehlt);
}

// ── DIE POSE DER AUFNAHME (pose1 8.12.; Schöpfer 8.12. ≈ 14:30: „das fahrzeug gegen das licht … der macher hätte für bessere
// ergebnisse das objekt besser im raum gedreht“): jede Zeile trägt, unter welchem Licht und aus welchem Blick ihr Bild entstand —
// zwei Spalten des INDEX, die Zahlen zuerst, die Begründung hinter „—“ (geschätzt aus Schlagschatten, Horizont, Fluchten). Band:
// Debevec 1998 (SIGGRAPH, „Rendering Synthetic Objects into Real Scenes“): das Licht der Aufnahme ist ein Datum, das Objekt steht
// darunter; Hold-Geoffroy u. a. 2017 (CVPR §6.1): die Sonne aus EINEM Bild liegt bei 80 % der Bilder binnen 45° — die Schätzung
// ist einen Quadranten genau, die Bühne stellt sie auf ≤ 5° (`studio <name> reihe --neben`, referenz-bogen.cjs `BUEHNE_LICHT`).
//   licht  "az <°> el <°> <art> — <Grund>"  az: die Sonne um die Hochachse RELATIV ZUR KAMERA (0 im Rücken des Fotografen =
//          Vorderlicht, +90 rechts von ihm, −90 links, ±180 Gegenlicht) · el: ihre Höhe über dem Horizont · art: sonne · bedeckt ·
//          nebel · regen · daemmerung
//   blick  "az <°> el <°> [fov <°>] — <Grund>"  az: wo die Kamera um das Motiv steht (0 vor seiner Schauseite, 90 Schauseite im
//          Bild LINKS, 270 Schauseite im Bild RECHTS, 180 von hinten — die Richtung der Sicht des Bogens) · el: die Höhe des Auges
//          über der Mitte des Motivs · fov: der senkrechte Bildwinkel, nur wenn das Bild ihn trägt
const POSE_SPALTEN = ["licht", "blick"];
const LICHT_ART = ["sonne", "bedeckt", "nebel", "regen", "daemmerung", "nacht"];
// "az -20 el 50 sonne — Grund" → { az, el, art | fov, s, unsicher, grund } (rein); ein Fehler fällt beim Namen (Absage).
// (pose2) „az ?“ / „el ?“: die Größe trägt das Bild nicht (der Blick um das Motiv, die Sonne unter Wolken) — sie stellt nichts;
// „s 0,6“: die Sicherheit einer Schätzung (0 … 1); „unsicher“: die Pose stellt nichts, sie steht beim Namen
function poseLesen(art, text) {
    const roh = String(text || "").trim();
    if (!roh) return null;
    const [kern, ...g] = roh.split(/\s+—\s+|\s+--\s+/);
    const offen = (k) => new RegExp(`(?:^|\\s)${k}\\s*\\?`).test(kern);
    const zahl = (k) => {
        const m = new RegExp(`(?:^|\\s)${k}\\s*(-?\\d+(?:[.,]\\d+)?)`).exec(kern);
        return m ? Number(m[1].replace(",", ".")) : null;
    };
    const p = { az: zahl("az"), el: zahl("el"), grund: g.join(" — ").trim() || null };
    const nein = (w) => {
        throw new Absage(`referenz ${art}: „${roh}“ — ${w}; Form: ${art === "licht" ? '"az <° relativ zur Kamera, 0 = Sonne im Rücken | ?> el <° über dem Horizont | ?> <sonne|bedeckt|nebel|regen|daemmerung|nacht> [s <0…1>] [unsicher] — <Grund>"' : '"az <° um das Motiv, 0 = vor der Schauseite, 270 = Schauseite im Bild rechts | ?> el <° | ?> [fov <°>] [d <m Abstand>] [h <m Augenhöhe>] [takt <s>] [s <0…1>] [unsicher] — <Grund>"'}`); // prettier-ignore
    };
    if (p.az == null ? !offen("az") : !(p.az >= -180 && p.az <= 360)) nein("az fehlt oder liegt außerhalb −180 … 360");
    if (p.el == null ? !offen("el") : !(p.el >= -30 && p.el <= 90)) nein("el fehlt oder liegt außerhalb −30 … 90");
    const s = zahl("s");
    if (s != null && !(s >= 0 && s <= 1)) nein("s (Sicherheit) liegt außerhalb 0 … 1");
    if (s != null) p.s = s;
    if (/(?:^|\s)unsicher(?:\s|$)/.test(kern)) p.unsicher = true;
    if (art === "licht") {
        const a = (/[a-zäöü]+$/i.exec(kern.replace(/(?:^|\s)(?:az|el|s)\s*(?:-?\d+(?:[.,]\d+)?|\?)/g, "").replace(/(?:^|\s)unsicher(?=\s|$)/g, "").trim()) || [])[0]; // prettier-ignore
        p.art = a ? a.toLowerCase().replace("ä", "ae") : null;
        if (!LICHT_ART.includes(p.art)) nein(`die Art des Lichts fehlt (${LICHT_ART.join(" · ")})`);
    } else {
        p.fov = zahl("fov");
        if (p.fov != null && !(p.fov > 1 && p.fov < 120)) nein("fov liegt außerhalb 1 … 120");
        // (A19) der Platz der Bildkarte: Abstand zum Gegenstand d, Augenhöhe h (beide m), der Takt einer Reihe oder eines Videos (s)
        for (const [k, lo, hi] of [["d", 0.01, 1e6], ["h", -100, 1e4], ["takt", 1e-4, 1e7]]) {
            const v = zahl(k);
            if (v == null) continue;
            if (!(v >= lo && v <= hi)) nein(`${k} liegt außerhalb ${lo} … ${hi}`);
            p[k] = v;
        }
    }
    if (!p.grund) nein("die Begründung fehlt hinter „—“ (woran das Bild es zeigt)");
    return p;
}
// der Kopf eines INDEX wächst um Spalten, die Sätze bleiben Byte für Byte (ein kürzerer Satz liest sich leer) → der Kopf
function kopfWachsen(idx, spalten) {
    const t = fs.readFileSync(idx, "utf8");
    const ss = csvTafel(idx, t);
    const kopf = ss[0].felder.map((k) => k.trim());
    const fehlt = spalten.filter((k) => !kopf.includes(k));
    if (fehlt.length) fs.writeFileSync(idx, t.slice(0, ss[0].ende) + fehlt.map((k) => ";" + k).join("") + t.slice(ss[0].ende));
    return kopf.concat(fehlt);
}
// die Spalte in der EINEN Form (rein, geprüft)
function poseText(art, text) {
    const p = poseLesen(art, text);
    return poseForm(art, p);
}
// eine Pose (Objekt) → die Spalte in der EINEN Form (rein; auch für die Schätzung, `referenz pose` zeigt beide gleich)
function poseForm(art, p) {
    const z = (v) => (v == null ? "?" : String(+v.toFixed(1)));
    const zu = `${p.s != null ? ` s ${String(+p.s.toFixed(2))}` : ""}${p.unsicher ? " unsicher" : ""}`;
    return art === "licht" ? `az ${z(p.az)} el ${z(p.el)} ${p.art}${zu} — ${p.grund}` : `az ${z(p.az)} el ${z(p.el)}${p.fov != null ? ` fov ${z(p.fov)}` : ""}${["d", "h", "takt"].map((k) => (p[k] != null ? ` ${k} ${+p[k].toPrecision(4)}` : "")).join("")}${zu} — ${p.grund}`; // prettier-ignore
}
// die Pose einer Zeile → { licht, blick } (je null ohne Spalte, { fehler } bei einer Spalte außer Form)
function poseVon(z) {
    if (!z) return { licht: null, blick: null };
    const sicher = (art) => {
        try {
            return poseLesen(art, z[art]);
        } catch (e) {
            return { fehler: e.message };
        }
    };
    return { licht: sicher("licht"), blick: sicher("blick") };
}
// die Pose zum Inhalt eines Bilds (sha256) aus allen INDEX — der Bogen kennt die Referenz als Bytes. (pose2) Was die Zeile nicht von
// Hand trägt, ist eine FUNKTION der Bytes (referenz-pose.cjs `poseAusBytes`): jede Referenz, auch eine ohne Zeile, trägt Licht und
// Blick; `geschaetzt` nennt, welche Spalte gerechnet ist
// (die Bytes: gereicht, sonst die Datei der Zeile im Speicher des Geräts). Eine UNSICHERE Schätzung trägt `fehler` beim Namen — jeder
// Leser, der nur Poses ohne Fehler stellt (`studio … reihe --neben`), stellt sie nicht, und der Bogen nennt sie „unsicher (s …)“
function poseZumBild(root, sha, bytes = null, zeilen = null) {
    const z = (zeilen || indexLesen(root)).find((x) => x.sha256 && x.sha256 === sha);
    const hand = z ? poseVon(z) : { licht: null, blick: null };
    const fehlt = (p) => !p || p.fehler;
    if (!fehlt(hand.licht) && !fehlt(hand.blick)) return { name: z.name, ...hand, geschaetzt: { licht: false, blick: false } };
    if (!bytes && z)
        try {
            const p = path.join(speicherOrt(), z.ordner, z.datei);
            if (fs.existsSync(p)) bytes = fs.readFileSync(p);
        } catch {
            /* ohne Speicher: nur von Hand */
        }
    if (!bytes) return z ? { name: z.name, ...hand, geschaetzt: { licht: false, blick: false } } : null;
    const e = require("./referenz-pose.cjs").poseAusBytes(bytes);
    const name = z ? z.name : null;
    if (e.fehlt) return { name, ...hand, geschaetzt: { licht: false, blick: false }, unlesbar: e.fehlt };
    const benannt = (p) => (p.unsicher ? { ...p, fehler: `unsicher (s ${String(p.s).replace(".", ",")}): ${p.grund}` } : p);
    return { name, licht: fehlt(hand.licht) ? benannt(e.licht) : hand.licht, blick: fehlt(hand.blick) ? benannt(e.blick) : hand.blick, geschaetzt: { licht: fehlt(hand.licht), blick: fehlt(hand.blick) }, spur: e.spur }; // prettier-ignore
}
// NACHTRAGEN (`referenz pose <ordner>/<datei> --licht "…" --blick "…"`): der Kopf wächst um die Spalten, nur dieser Satz ändert sich
function poseSetzen(root, name, f = {}) {
    const [ordner, datei] = String(name || "").split("/");
    const idx = path.join(ankerOrdner(root), ordner || "-", "INDEX.csv");
    if (!datei || !fs.existsSync(idx)) throw new Absage(`referenz pose: „${name}“ — erwartet <ordner>/<datei> eines INDEX`);
    const neu_ = {};
    for (const k of POSE_SPALTEN) if (f[k]) neu_[k] = poseText(k, f[k]);
    if (!Object.keys(neu_).length) throw new Absage('referenz pose: --licht "…" oder --blick "…" fehlt');
    // nur der Kopf wächst (ein Satz mit weniger Feldern liest sich leer, `indexLesen`) — die anderen Sätze bleiben Byte für Byte, ein
    // Nachtrag an EINER Referenz berührt nie die Zeilen der anderen Macher am selben INDEX
    const t = fs.readFileSync(idx, "utf8");
    const ss = csvTafel(idx, t);
    const kopf = ss[0].felder.map((k) => k.trim());
    const kopfNeu = kopf.concat(POSE_SPALTEN.filter((k) => !kopf.includes(k)));
    const iD = kopf.indexOf("datei");
    const s = ss.slice(1).find((x) => (x.felder[iD] || "").trim() === datei);
    if (!s) throw new Absage(`referenz pose: ${datei} steht nicht in ${path.relative(root, idx).replace(/\\/g, "/")}`);
    const felder = s.felder.slice();
    while (felder.length < kopfNeu.length) felder.push("");
    for (const [k, v] of Object.entries(neu_)) felder[kopfNeu.indexOf(k)] = v;
    const zeile = felder.map(csvFeld).join(";");
    // (C34) der Nachtrag misst, was ER bringt: der Satz stand schon im INDEX (sein Zeiger galt beim Holen), die Pose ist kurz — eine
    // senkrechte Pose ist Höhe, Richtung und Brennweite (Meteor Crater 001: Satz 1041 B, die Pose 25 B, früher verweigert)
    const zuwachs = Buffer.byteLength(zeile) - Buffer.byteLength(s.felder.map(csvFeld).join(";"));
    if (zuwachs >= REFERENZ.poseMaxB) throw new Absage(`referenz pose: die Pose trüge ${zuwachs} Byte — eine Pose bleibt unter ${REFERENZ.poseMaxB} (kürzer begründen)`); // prettier-ignore
    const kopfZeile = kopfNeu.length > kopf.length ? t.slice(0, ss[0].ende) + kopfNeu.slice(kopf.length).map((k) => ";" + k).join("") : t.slice(0, ss[0].ende); // prettier-ignore
    fs.writeFileSync(idx, kopfZeile + t.slice(ss[0].ende, s.start) + zeile + t.slice(s.ende));
    return { index: idx, zeile, ...neu_ };
}

// ── DIE AUFNAHME (werkzeug2, A26): Ort und Tag der Kamera aus den Metadaten der Quelle, EINMAL geholt, als Gedächtnis im INDEX ──
// (rein) der Titel einer Commons-Datei aus ihrer Adresse (wiki/File:, wiki/Datei:, upload.wikimedia.org …/thumb/…) — sonst null
function commonsTitel(url) {
    const u = String(url || "");
    let m = /commons\.wikimedia\.org\/wiki\/(?:File|Datei|Image):([^?#]+)/i.exec(u);
    if (!m) m = /upload\.wikimedia\.org\/wikipedia\/commons\/(?:thumb\/)?[0-9a-f]\/[0-9a-f]{2}\/([^/?#]+)/i.exec(u);
    if (!m) return null;
    try {
        return decodeURIComponent(m[1]).replace(/_/g, " ");
    } catch {
        return m[1].replace(/_/g, " ");
    }
}
// Der Stand des Lesers (Satz 8: der Schlüssel des Gedächtnisses trägt seine Eingabe) — c2 liest EXIF-Uhr, Datei- und Kategorie-Lage.
const AUFNAHME_STAND = "c2";
// (rein) gilt ein gemerkter Text noch? c2 gilt immer; ältere gelten nur mit Uhr UND Ort, „ohne Sonne“ und Tag ohne Uhr fragen neu
function aufnahmeGilt(text) {
    const t = String(text || "");
    if (!t.trim()) return false;
    if (new RegExp(`·\\s*${AUFNAHME_STAND}\\s*$`).test(t)) return true;
    return /aufgenommen\s+\d{4}-\d{2}-\d{2}\s+\d{1,2}:\d{2}/.test(t) && /Ort\s+\d/.test(t);
}
const TAG_UHR = /(\d{4})[-:](\d{2})[-:](\d{2})(?:[ T](\d{1,2}):(\d{2}))?/;
// (rein) die Uhr der Aufnahme: EXIF DateTimeOriginal/Digitized ist die Kamera-Uhr; das Datum der Beschreibung gilt vor ihr nur, wenn es
// weder der Hochlade-Tag ist noch „upload“ sagt noch am selben Tag (±1) liegt — dann trägt die Beschreibung, die Kamera ging falsch
function uhrDerAufnahme(ext, exif) {
    const w = (k) => String((ext && ext[k] && ext[k].value) || "").replace(/<[^>]*>/g, " ").trim();
    const tagVon = (m) => (m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) / 864e5 : NaN);
    const be = /upload/i.test(w("DateTimeOriginal")) ? null : TAG_UHR.exec(w("DateTimeOriginal"));
    const ho = TAG_UHR.exec(w("DateTime"));
    const ex = [exif && exif.DateTimeOriginal, exif && exif.DateTimeDigitized].map((v) => TAG_UHR.exec(String(v || ""))).find((m) => m && +m[1] >= 1990 && m[4] != null); // prettier-ignore
    const nimm = (m, quelle) => ({ tag: `${m[1]}-${m[2]}-${m[3]}`, uhr: m[4] != null ? `${m[4].padStart(2, "0")}:${m[5]}` : null, quelle }); // prettier-ignore
    if (ex && (!be || (ho && tagVon(be) === tagVon(ho)) || Math.abs(tagVon(be) - tagVon(ex)) <= 1)) return nimm(ex, "EXIF");
    if (be && +be[1] >= 1900) return nimm(be, "Beschreibung");
    return null;
}
// (rein) die Lage aus Kandidaten {b,l}: Mittel und Streuung (Breite, Länge·cos) — der NERV ortStreuung: über 1° reißt die Lage
// (Meeus 1998 / NOAA GML: 1° Breite ≈ 1° Sonnenhöhe am Mittag — eine Lage, die weiter streut, verfehlt das Band der Sonne)
const ORT_STREUUNG_GRAD = 1;
function ortStreuung(kand) {
    const k = (kand || []).filter((p) => Number.isFinite(p.b) && Number.isFinite(p.l) && Math.abs(p.b) <= 90 && Math.abs(p.l) <= 180);
    if (!k.length) return null;
    const b = k.reduce((s, p) => s + p.b, 0) / k.length;
    const l = k.reduce((s, p) => s + p.l, 0) / k.length;
    const c = Math.cos((b * Math.PI) / 180);
    const db = Math.max(...k.map((p) => p.b)) - Math.min(...k.map((p) => p.b));
    const dl = (Math.max(...k.map((p) => p.l)) - Math.min(...k.map((p) => p.l))) * c;
    const streu = Math.max(db, dl);
    return { b, l, streu, reisst: streu > ORT_STREUUNG_GRAD };
}
const aufErde = (c) => !c.globe || /^earth$/i.test(c.globe);
// (rein) eine Commons-Seite (imageinfo mit extmetadata+metadata, coordinates, categories) und die Lage ihrer Kategorien
// (Map Titel → {b,l} der ersten Ebene, kat2: Titel → [Eltern-Titel], die Lage der Eltern in derselben Map) → { text } oder { fehlt }
function aufnahmeAusCommons(seite, katOrt = new Map(), kat2 = new Map()) {
    const ii = (seite && seite.imageinfo && seite.imageinfo[0]) || {};
    const ext = ii.extmetadata || {};
    const exif = {};
    const flach = (xs) => (xs || []).forEach((m) => (Array.isArray(m.value) ? flach(m.value) : (exif[m.name] = m.value)));
    flach(ii.metadata);
    const z = uhrDerAufnahme(ext, exif);
    const fuss = ` · ${AUFNAHME_STAND}`;
    if (!z) return { fehlt: `ohne Sonne: kein Aufnahmetag in den Metadaten${fuss}` };
    const w = (k) => parseFloat(String((ext[k] && ext[k].value) || "").replace(/<[^>]*>/g, ""));
    const stufen = [
        ["GPS", [{ b: w("GPSLatitude"), l: w("GPSLongitude") }]],
        ["Datei", ((seite && seite.coordinates) || []).filter(aufErde).map((c) => ({ b: c.lat, l: c.lon }))],
    ];
    const kats = ((seite && seite.categories) || []).map((c) => c.title);
    const eins = kats.filter((k) => katOrt.has(k));
    stufen.push([`Kategorie ${eins.map((k) => k.replace(/^Category:/, "")).join(", ")}`, eins.map((k) => katOrt.get(k))]);
    const zwei = [...new Set(kats.flatMap((k) => kat2.get(k) || []))].filter((k) => katOrt.has(k));
    stufen.push([`Kategorie² ${zwei.map((k) => k.replace(/^Category:/, "")).join(", ")}`, zwei.map((k) => katOrt.get(k))]);
    for (const [quelle, kand] of stufen) {
        const o = ortStreuung(kand);
        if (!o) continue;
        if (o.reisst) return { fehlt: `ohne Sonne: der Ort streut ${o.streu.toFixed(1)}° über ${quelle} (Band ≤ ${ORT_STREUUNG_GRAD}°)${fuss}`, streu: o.streu }; // prettier-ignore
        const ort = `${Math.abs(o.b).toFixed(4)} ${o.b < 0 ? "S" : "N"} ${Math.abs(o.l).toFixed(4)} ${o.l < 0 ? "W" : "E"}`;
        return { text: `aufgenommen ${z.tag}${z.uhr ? " " + z.uhr : ""} Ort ${ort} · Uhr ${z.quelle} · Ort ${quelle}${fuss}`, quelle, uhr: z.quelle }; // prettier-ignore
    }
    return { fehlt: `ohne Sonne: kein Ort in den Metadaten, der Datei oder ihren Kategorien${fuss}` };
}
// die Spalte „aufnahme“ eines Satzes setzen — der Kopf wächst wie bei der Pose, die anderen Sätze bleiben Byte für Byte
function aufnahmeSetzen(root, ordner, datei, text) {
    const idx = path.join(ankerOrdner(root), ordner, "INDEX.csv");
    const t = fs.readFileSync(idx, "utf8");
    const ss = csvTafel(idx, t);
    const kopf = ss[0].felder.map((k) => k.trim());
    const kopfNeu = kopf.includes("aufnahme") ? kopf : kopf.concat("aufnahme");
    const iD = kopf.indexOf("datei");
    const s = ss.slice(1).find((x) => (x.felder[iD] || "").trim() === datei);
    if (!s) throw new Absage(`referenz aufnahme: ${datei} steht nicht in ${ordner}/INDEX.csv`);
    const felder = s.felder.slice();
    while (felder.length < kopfNeu.length) felder.push("");
    felder[kopfNeu.indexOf("aufnahme")] = text;
    const zeile = felder.map(csvFeld).join(";");
    const kopfZeile = kopfNeu.length > kopf.length ? t.slice(0, ss[0].ende) + ";aufnahme" : t.slice(0, ss[0].ende);
    fs.writeFileSync(idx, kopfZeile + t.slice(ss[0].ende, s.start) + zeile + t.slice(s.ende));
    return zeile;
}
// `referenz aufnahme <ordner>[/<datei>]`: je 50 Commons-Titel EINE Anfrage (imageinfo/extmetadata), jede Antwort wird Gedächtnis —
// auch „ohne Sonne: <Grund>“, damit keine Reihe zweimal fragt; Sätze, die schon eine Aufnahme tragen, fragen nie
async function aufnahmenHolen(root, name, { neu = false } = {}) {
    const [ordner, nur] = String(name || "").split("/");
    const idx = path.join(ankerOrdner(root), ordner || "-", "INDEX.csv");
    if (!ordner || !fs.existsSync(idx)) throw new Absage(`referenz aufnahme: „${name}“ — erwartet <ordner>[/<datei>] eines INDEX`);
    const ss = csvTafel(idx, fs.readFileSync(idx, "utf8"));
    const kopf = ss[0].felder.map((k) => k.trim());
    const [iD, iU, iA] = ["datei", "url", "aufnahme"].map((k) => kopf.indexOf(k));
    const offen = [];
    for (const s of ss.slice(1)) {
        const datei = (s.felder[iD] || "").trim();
        if (!datei || (nur && datei !== nur)) continue;
        if (!neu && iA >= 0 && aufnahmeGilt(s.felder[iA])) continue;
        const titel = commonsTitel(s.felder[iU]);
        if (titel) offen.push({ datei, titel });
    }
    const aus = { gefragt: offen.length, mitSonne: 0, ohne: 0, rufe: 0, zeilen: [] };
    const frage = (p) => commonsFrage(p, () => aus.rufe++);
    for (let i = 0; i < offen.length; i += 50) {
        const teil = offen.slice(i, i + 50);
        const { seiten, norm } = await frage(`prop=imageinfo|coordinates|categories&iiprop=extmetadata|metadata&iiextmetadatafilter=GPSLatitude|GPSLongitude|DateTimeOriginal|DateTime&coprimary=all&coprop=type|globe&colimit=max&clshow=!hidden&cllimit=max&titles=${encodeURIComponent(teil.map((x) => "File:" + x.titel).join("|"))}`); // prettier-ignore
        const seite = (x) => seiten.get(norm.get("File:" + x.titel) || "File:" + x.titel);
        // die Lage der Kategorien: nur für Dateien ohne eigene Lage, erste Ebene, dann die Eltern der Kategorien ohne Lage
        const katOrt = new Map();
        const kat2 = new Map();
        const ohneLage = teil.map(seite).filter((p) => p && !(p.coordinates || []).some(aufErde));
        const k1 = [...new Set(ohneLage.flatMap((p) => (p.categories || []).map((c) => c.title)))];
        const ortVon = (p) => (p.coordinates || []).filter(aufErde)[0];
        for (const s1 of await katSeiten(frage, k1, "coordinates|categories")) {
            const c = ortVon(s1);
            if (c) katOrt.set(s1.title, { b: c.lat, l: c.lon });
            else kat2.set(s1.title, (s1.categories || []).map((c) => c.title));
        }
        for (const s2 of await katSeiten(frage, [...new Set([...kat2.values()].flat())], "coordinates")) {
            const c = ortVon(s2);
            if (c) katOrt.set(s2.title, { b: c.lat, l: c.lon });
        }
        for (const x of teil) {
            const p = seite(x);
            const a = p && p.imageinfo ? aufnahmeAusCommons(p, katOrt, kat2) : { fehlt: `ohne Sonne: Commons kennt die Datei nicht · ${AUFNAHME_STAND}` }; // prettier-ignore
            aufnahmeSetzen(root, ordner, x.datei, a.text || a.fehlt);
            aus[a.text ? "mitSonne" : "ohne"]++;
            aus.zeilen.push(`${x.datei}: ${a.text || a.fehlt}`);
        }
    }
    return aus;
}
// EINE Frage an Commons samt ihrer Fortsetzungen; die Seiten fügen ihre Listen (categories, coordinates) zusammen
async function commonsFrage(teil, zaehle) {
    const seiten = new Map();
    const norm = new Map();
    let weiter = "";
    for (let n = 0; n < 20; n++) {
        zaehle();
        const r = await fetch(`https://commons.wikimedia.org/w/api.php?action=query&format=json&${teil}${weiter}`, { headers: { "User-Agent": AGENT }, signal: AbortSignal.timeout(20000) }); // prettier-ignore
        if (!r.ok) throw new Absage(`referenz aufnahme: Commons antwortet ${r.status}`);
        const j = await r.json();
        for (const x of (j.query && j.query.normalized) || []) norm.set(x.from, x.to);
        for (const p of Object.values((j.query && j.query.pages) || {})) {
            const alt = seiten.get(p.title);
            if (!alt) seiten.set(p.title, p);
            else for (const k of ["categories", "coordinates", "imageinfo"]) if (p[k]) alt[k] = k === "imageinfo" ? alt[k] || p[k] : (alt[k] || []).concat(p[k]); // prettier-ignore
        }
        if (!j.continue) break;
        weiter = Object.entries(j.continue).map(([k, v]) => `&${k}=${encodeURIComponent(v)}`).join("");
    }
    return { seiten, norm };
}
// die Seiten einer Liste von Kategorien, je 50 eine Frage
async function katSeiten(frage, titel, prop) {
    const aus = [];
    for (let i = 0; i < titel.length; i += 50) {
        const { seiten } = await frage(`prop=${prop}&coprimary=all&coprop=type|globe&colimit=max&clshow=!hidden&cllimit=max&titles=${encodeURIComponent(titel.slice(i, i + 50).join("|"))}`); // prettier-ignore
        aus.push(...seiten.values());
    }
    return aus;
}

// ── DIE POSEN ALLER REFERENZEN (pose2): je Zeile die Pose von Hand und die Schätzung aus den Bytes im Speicher des Geräts ──
function posenRechnen(root, zeilen, o = {}) {
    const RP = require("./referenz-pose.cjs");
    let ort = null;
    try {
        ort = speicherOrt();
    } catch {
        /* ohne Speicher: nur von Hand */
    }
    return zeilen.map((z) => {
        const hand = poseVon(z);
        const p = ort && path.join(ort, z.ordner, z.datei);
        if (!p || !fs.existsSync(p)) return { z, hand, fehlt: "ohne Bild an diesem Gerät" };
        const B = RP.bildLesen(fs.readFileSync(p));
        if (B.fehlt) return { z, hand, fehlt: B.fehlt };
        const e = RP.poseSchaetzen(B);
        return { z, hand, licht: e.licht, blick: e.blick, spur: e.spur, ...(o.mitBild ? { bild: B, himmel: e.himmel } : {}) };
    });
}
// die Schätzung gegen die Posen von Hand (Sonne als Winkel zwischen zwei Richtungen, Blick als Höhe) und gegen die Sonnenhöhe, die
// eine Zeile aus Zeit und Ort ihrer Aufnahme trägt (tageszeit-licht: „berechnete Sonnenhoehe x Grad“) → Zahlen (rein über `rs`)
function posenPruefen(rs) {
    const RP = require("./referenz-pose.cjs");
    const med = (a) => {
        if (!a.length) return null;
        const s = Float64Array.from(a).sort();
        return (s[Math.floor((s.length - 1) / 2)] + s[Math.ceil((s.length - 1) / 2)]) / 2;
    };
    const sonne = [], blick = [], hoehe = [], art = []; // prettier-ignore
    for (const r of rs) {
        if (r.fehlt) continue;
        const H = r.hand;
        if (H.licht && !H.licht.fehler && H.licht.art === "sonne" && H.licht.az != null && H.licht.el != null) {
            const e = r.licht;
            const f = e.az != null && e.el != null ? RP.sonnenFehler(H.licht, e) : 180;
            sonne.push({ name: r.z.name, f, sicher: !e.unsicher && e.az != null, hand: H.licht, e });
        }
        if (H.blick && !H.blick.fehler && H.blick.el != null) blick.push({ name: r.z.name, f: Math.abs(H.blick.el - r.blick.el), sicher: !r.blick.unsicher });
        const m = /berechnete Sonnenhoehe (-?\d+(?:\.\d+)?) Grad/.exec(r.z.beleg || "");
        if (m) {
            const wahr = Number(m[1]);
            const soll = wahr < -6 ? "nacht" : wahr < 6 ? "daemmerung" : "tag";
            const ist = r.licht.art === "nacht" ? "nacht" : r.licht.art === "daemmerung" ? "daemmerung" : "tag";
            art.push({ name: r.z.name, ok: soll === ist, soll, ist });
            if (wahr > 6 && r.licht.el != null && (r.licht.art === "sonne" || r.licht.art === "daemmerung")) hoehe.push({ name: r.z.name, f: Math.abs(wahr - r.licht.el), sicher: !r.licht.unsicher }); // prettier-ignore
        }
    }
    return {
        sonne: { n: sonne.length, median: med(sonne.map((x) => x.f)), nSicher: sonne.filter((x) => x.sicher).length, medianSicher: med(sonne.filter((x) => x.sicher).map((x) => x.f)), unter45: sonne.filter((x) => x.f < 45).length, je: sonne }, // prettier-ignore
        blick: { n: blick.length, median: med(blick.map((x) => x.f)), je: blick },
        hoehe: { n: hoehe.length, median: med(hoehe.map((x) => x.f)) },
        tageszeit: { n: art.length, treffer: art.filter((x) => x.ok).length, matrix: art.reduce((m, x) => ((m[`${x.soll}→${x.ist}`] = (m[`${x.soll}→${x.ist}`] || 0) + 1), m), {}) },
    };
}
// `referenz posen [<ordner>[,…] | <ordner>/<datei>[,…]] [--tafel <png>] [--blind] [--n <zahl>]`
function posenBefehl(root, rest, argv) {
    const t0 = Date.now();
    const alle = indexLesen(root);
    const wahl = rest[0] ? rest[0].split(",") : null;
    // die Pose rechnet sich, wenn ein Leser die Referenz öffnet (poseZumBild) — nie als Schleife über alle 5 701 (Schöpfer 8.12.
    // ≈ 17:20: „passive Nerven statt Mess-Loops“); `posen` nimmt Ordner, Namen oder den Prüfsatz von Hand
    if (!wahl && !argv.includes("--hand")) throw new Absage("referenz posen: <ordner>[,…] | <ordner>/<datei>[,…] | --hand (der Prüfsatz) — keine Reihe über alle Referenzen; jeder Leser rechnet die Pose seiner Referenz selbst"); // prettier-ignore
    let zeilen = wahl ? alle.filter((z) => wahl.includes(z.ordner) || wahl.includes(z.name)) : alle;
    if (wahl && wahl.every((w) => w.includes("/"))) zeilen = wahl.map((w) => zeilen.find((z) => z.name === w)).filter(Boolean);
    if (argv.includes("--hand")) zeilen = zeilen.filter((z) => z.licht || z.blick); // der Prüfsatz: nur Zeilen mit einer Pose von Hand
    const n = Number(optAus(argv, "--n")) || 0;
    if (n) zeilen = zeilen.filter((_, i) => i % Math.max(1, Math.floor(zeilen.length / n)) === 0).slice(0, n);
    const tafel = optAus(argv, "--tafel");
    const rs = posenRechnen(root, zeilen, { mitBild: !!tafel });
    const ms = Date.now() - t0;
    const ok = rs.filter((r) => !r.fehlt);
    const handL = rs.filter((r) => r.hand.licht && !r.hand.licht.fehler).length;
    const lichtS = ok.filter((r) => !r.licht.unsicher).length, blickS = ok.filter((r) => !r.blick.unsicher).length; // prettier-ignore
    const arten = {};
    for (const r of ok) arten[r.licht.unsicher ? "unsicher" : r.licht.art] = (arten[r.licht.unsicher ? "unsicher" : r.licht.art] || 0) + 1;
    const fehlt = {};
    for (const r of rs.filter((x) => x.fehlt)) fehlt[r.fehlt.split(" — ")[0].slice(0, 60)] = (fehlt[r.fehlt.split(" — ")[0].slice(0, 60)] || 0) + 1;
    const pz = (a, b) => `${a} von ${b} (${b ? ((100 * a) / b).toFixed(1).replace(".", ",") : 0} %)`;
    console.log(`POSEN ${wahl ? wahl.join(",") : "aller INDEX"}: ${rs.length} Referenzen in ${ms} ms — mit Pose (Licht und Blick, je mit Sicherheit) ${pz(ok.length, rs.length)}, von Hand ${handL}`); // prettier-ignore
    console.log(`  LICHT sicher ${pz(lichtS, ok.length)} · ${Object.entries(arten).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(" · ")}`); // prettier-ignore
    console.log(`  BLICK sicher ${pz(blickS, ok.length)} (die Höhe; die Seite um das Motiv trägt kein Bild allein, az ?)`);
    if (Object.keys(fehlt).length) console.log(`  OHNE POSE beim Namen: ${Object.entries(fehlt).map(([k, v]) => `${k} ${v}`).join(" · ")}`);
    const P = posenPruefen(rs);
    const z1 = (v) => (v == null ? "—" : String(+v.toFixed(1)).replace(".", ","));
    if (P.sonne.n) console.log(`  PRÜFSATZ Sonne (${P.sonne.n} von Hand): Median-Fehler ${z1(P.sonne.median)}° · binnen 45° ${P.sonne.unter45} · sicher ${P.sonne.nSicher}, ihr Median ${z1(P.sonne.medianSicher)}°`); // prettier-ignore
    for (const x of P.sonne.je) console.log(`    ${x.name}: Hand az ${x.hand.az} el ${x.hand.el} ↔ geschätzt az ${x.e.az ?? "?"} el ${x.e.el ?? "?"} ${x.e.art}${x.e.unsicher ? " unsicher" : ""} s ${x.e.s} → ${z1(x.f)}°`); // prettier-ignore
    if (P.blick.n) console.log(`  PRÜFSATZ Blick-Höhe (${P.blick.n} von Hand): Median-Fehler ${z1(P.blick.median)}° · ${P.blick.je.map((x) => `${x.name.split("/")[1].slice(0, 12)} ${z1(x.f)}°${x.sicher ? "" : " (unsicher)"}`).join(" · ")}`); // prettier-ignore
    if (P.tageszeit.n) console.log(`  ZEIT UND ORT der Aufnahme (Sonnenhöhe aus EXIF): Tag/Dämmerung/Nacht getroffen ${pz(P.tageszeit.treffer, P.tageszeit.n)} (${Object.entries(P.tageszeit.matrix).map(([k, v]) => `${k} ${v}`).join(" · ")}) · Sonnenhöhe am Tag Median-Fehler ${z1(P.hoehe.median)}° (n ${P.hoehe.n})`); // prettier-ignore
    if (tafel) {
        const RP = require("./referenz-pose.cjs");
        const ein = rs.map((r) => ({ bild: r.bild, himmel: r.himmel, pose: r.fehlt ? null : r, hand: r.hand.licht && !r.hand.licht.fehler ? r.hand.licht : null })); // prettier-ignore
        fs.writeFileSync(tafel, RP.tafelPng(ein, { blind: argv.includes("--blind"), zelle: Number(optAus(argv, "--zelle")) || undefined, spalten: Number(optAus(argv, "--spalten")) || undefined }));
        console.log(`  TAFEL ${tafel}: ${rs.length} Zellen${argv.includes("--blind") ? " blind (nur Bild und Nummer)" : " — Himmel blau, Horizont rot (gestrichelt = unsicher), Kippung weiß, Sonne von oben: gelb geschätzt, grau unsicher, grün von Hand"}`); // prettier-ignore
        rs.forEach((r, i) => console.log(`    ${i + 1} ${r.z.name}${r.fehlt ? " — " + r.fehlt : ` · LICHT ${r.licht.art} az ${r.licht.az ?? "?"} el ${r.licht.el ?? "?"} s ${r.licht.s} · BLICK el ${r.blick.el} s ${r.blick.s}`}`)); // prettier-ignore
    }
}

// ── DIE BILDKARTE (A19, Schöpfer 9.12. ≈ 17:00: „grok sollte bilderkarten erstellen von objekten aus guten perspektiven, unterschiedlichen
// distanzen oder bewegung, je nach thema“): je Thema feste PLÄTZE — NAH · MITTEL · FERN · BEWEGUNG · LICHT —, gefüllt aus der EINEN Form
// (Spalte `blick` mit d/h/takt, Spalte `licht`), keine neue Datei-Art. Band: Unity Photogrammetry Workflow (Lachambre, Lagarde, Jover
// 2017) — zuerst die Umgebung (S. 33), der Gegenstand aus 1–2 m mit 90 % Überdeckung, Boden 2 × 2 m mit 5-cm-Maßstab im Bild, das Detail
// am Nahpunkt; daraus NAH 0,2–2 m mit Maßstab · MITTEL 2–100 m aus Augenhöhe · FERN ≥ 100 m.
const BILDKARTE = Object.freeze({
    plaetze: [
        { platz: "nah", d: [0.2, 2], soll: "Korn, Faser, Kante aus 0,3–1 m mit Maßstab (5-cm-Lineal) im Bild" },
        { platz: "mittel", d: [2, 100], soll: "der Gegenstand im Zusammenhang aus Augenhöhe (h ≈ 1,6 m), 3–20 m" },
        { platz: "fern", d: [100, Infinity], soll: "Landschaft bis zum Horizont, ≥ 100 m" },
        { platz: "bewegung", soll: "Reihe oder Video mit Takt (blick … takt <s>), der Gegenstand im Wandel" },
        { platz: "licht", soll: "derselbe Gegenstand unter einer zweiten Art des Lichts (Spalte licht)" },
    ],
    themen: {
        schnee: {
            wort: /schnee|snow|firn|harsch/i,
            soll: {
                nah: "Korn und Kruste auf Pflaster, 0,3–1 m mit Maßstab — Korngröße in mm, Krustendicke in cm",
                mittel: "verschneiter Platz mit Spuren und schneefreiem Grund unter Dächern, 5–20 m aus Augenhöhe — Breite des freien Streifens unter der Traufe in m",
                fern: "die Schneegrenze am Hang, km — Höhe der Grenze in m ü. M.",
                bewegung: "ein Schritt sinkt ein: Reihe ≥ 3 Bilder mit Takt — Einsinktiefe in cm bei Neuschnee und bei Altschnee",
                licht: "Schnee unter Sonne und unter bedecktem Himmel — Albedo oder Helligkeit beider",
            },
        },
    },
});
const bildkarteThemen = (text) => Object.keys(BILDKARTE.themen).filter((k) => k === String(text).toLowerCase() || BILDKARTE.themen[k].wort.test(String(text || ""))); // prettier-ignore
// der Platz einer Zeile (rein): BEWEGUNG trägt takt, sonst entscheidet d; ohne d kein Platz (die Zeile ist ungeortet)
function bildkartePlatz(blick) {
    if (!blick || blick.fehler) return null;
    if (blick.takt != null) return "bewegung";
    if (blick.d == null) return null;
    return (BILDKARTE.plaetze.find((p) => p.d && blick.d >= p.d[0] && blick.d < p.d[1]) || {}).platz || null;
}
// (platz6, A19) die BESTELLUNG eines Ordners (rein): `K-<thema>-<platz>[-ersatz|-reihe|-nachtrag…]` → { thema, platz, punkt } | null — der Ordner
// ist die Antwort auf genau einen Platz; die Zeile, die der Lieferer dort „passt“ nennt, steht in ihm, auch ohne d (Lachambre, Lagarde,
// Jover 2017: der Platz ist ein Abstandsband — NAH 0,2–2 m · MITTEL 2–100 m · FERN ≥ 100 m —, die Bestellung nennt das Band)
function bildkarteOrdner(ordner) {
    const m = /^K-([a-z]+)-([a-z]+)(?:-|$)/i.exec(String(ordner || ""));
    if (!m) return null;
    const thema = m[1].toLowerCase(), platz = m[2].toLowerCase(); // prettier-ignore
    if (!BILDKARTE.themen[thema] || !BILDKARTE.plaetze.some((p) => p.platz === platz)) return null;
    return { thema, platz, punkt: `K-${thema}-${platz}` };
}
// die Karte eines Themas aus den INDEX-Zeilen und der Reihe (`K-<thema>-<platz>`) → { thema, zeilen, ungeortet, ausBestellung,
// eingeschraenkt, plaetze: [{ platz, soll, belegt: [name (Herkunft)], bestellt: [punkt], leer }] }. Der Platz einer Zeile ist eine
// FUNKTION: ihr eigenes blick (d · takt) zuerst, sonst die Bestellung ihres Ordners, wenn der Lieferer sie „passt“ nennt; „eingeschränkt“
// und eine Lücke belegen nie
function bildkarte(root, thema, { zeilen = indexLesen(root), reihe = fs.existsSync(reiheDatei(root)) ? reiheLesen(root) : [] } = {}) {
    const T = BILDKARTE.themen[thema];
    if (!T) throw new Absage(`referenz karte: kein Thema „${thema}“ — Themen: ${Object.keys(BILDKARTE.themen).join(" · ")}`);
    const zs = zeilen.filter((z) => (bildkarteOrdner(z.ordner) || {}).thema === thema || T.wort.test(`${z.ordner} ${z.datei} ${z.wahrheit} ${z.mass}`)); // prettier-ignore
    const je = new Map(BILDKARTE.plaetze.map((p) => [p.platz, []]));
    const lichter = new Map();
    let ungeortet = 0, ausBestellung = 0, eingeschraenkt = 0; // prettier-ignore
    for (const z of zs) {
        const p = poseVon(z);
        const eigen = bildkartePlatz(p.blick);
        const b = eigen ? null : bildkarteOrdner(z.ordner);
        const passt = b && b.thema === thema && /^passt/i.test(String(z.status || "").trim());
        if (b && b.thema === thema && !passt) eingeschraenkt++;
        const pl = eigen || (passt ? b.platz : null);
        if (eigen) je.get(pl).push(`${z.ordner}/${z.datei}${p.blick.d != null ? ` (d ${p.blick.d} m)` : ` (takt ${p.blick.takt} s)`}`);
        else if (pl) je.get(pl).push(`${z.ordner}/${z.datei} (Bestellung ${b.punkt}, ohne d)`), ausBestellung++;
        else ungeortet++;
        if (eigen && p.licht && !p.licht.fehler && p.licht.art) lichter.set(p.licht.art, `${z.ordner}/${z.datei} (${p.licht.art})`);
    }
    if (lichter.size >= 2) je.set("licht", [...lichter.values(), ...je.get("licht")]);
    const plaetze = BILDKARTE.plaetze.map((p) => {
        const punkt = `K-${thema}-${p.platz}`;
        const r = reihe.filter((z) => z.punkt === punkt && !String(z.stand).startsWith("gestrichen"));
        return { platz: p.platz, soll: T.soll[p.platz] || p.soll, belegt: je.get(p.platz), bestellt: r.map((z) => `${z.punkt} ${z.stand}`), leer: !je.get(p.platz).length }; // prettier-ignore
    });
    return { thema, zeilen: zs.length, ungeortet, ausBestellung, eingeschraenkt, plaetze };
}
// NERV karteHaelt (rein, platz6 A19): die Reihe sagt „gebrückt“, die Karte sagt „leer“ — der Punkt ist zu, aber sein Platz trägt kein Foto
// (bis 9.12.: vier Punkte K-schnee-* schlossen nach dem Namen, zwei auf eine Lücke). Schwelle 0: ein Platz ist belegt nur durch eine Zeile
// in ihm (Lachambre 2017: der Platz ist ein Foto im Abstandsband, nie ein Name) → null | der Riss beim Namen
function karteHaelt(reihe, karte) {
    const leer = new Set(karte.plaetze.filter((p) => p.leer).map((p) => `K-${karte.thema}-${p.platz}`));
    const riss = (reihe || []).filter((z) => z.stand === "gebrückt" && leer.has(z.punkt));
    return riss.length ? `${riss.map((z) => `${z.punkt} gebrückt (${z.lieferung || "ohne Lieferung"})`).join(" · ")} — der Platz ist leer` : null;
}
function bildkarteText(k, reihe = null) {
    const leer = k.plaetze.filter((p) => p.leer).length;
    const riss = reihe ? karteHaelt(reihe, k) : null;
    return [
        `- BILDKARTE ${k.thema.toUpperCase()} (${k.plaetze.length - leer} von ${k.plaetze.length} Plätzen belegt; ${k.zeilen} Zeilen zum Thema, ${k.ungeortet} ohne Platz — ihr \`blick\` nennt kein d/takt${k.ausBestellung ? `; ${k.ausBestellung} stehen durch ihre Bestellung, ohne d — der Lieferer trägt \`blick … d <m>\` nach, damit die Abnahme im selben Abstand steht` : ""}${k.eingeschraenkt ? `; ${k.eingeschraenkt} „eingeschränkt“ belegen nicht` : ""}):`, // prettier-ignore
        ...(riss ? [`  ${GROK_ZEICHEN.fehlt} RISS karteHaelt: ${riss}`] : []),
        ...k.plaetze.map((p) => `  ${p.leer ? GROK_ZEICHEN.fehlt : GROK_ZEICHEN.liegt} ${p.platz.toUpperCase()}: ${p.leer ? `LEER — Soll: ${p.soll}` : p.belegt.slice(0, 2).map((x) => `\`${x}\``).join(" · ")}${p.bestellt.length ? ` · Reihe: ${p.bestellt.join(" · ")}` : p.leer ? ` · nicht bestellt (\`referenz karte ${k.thema} --bestelle\`)` : ""}`), // prettier-ignore
    ];
}
// die leeren Plätze einer Karte als Zeilen der Reihe `K-<thema>-<platz>` (Grok sieht sie im PULS) → [punkt]
function bildkarteBestellen(root, thema, f = {}) {
    const k = bildkarte(root, thema);
    const zeilen = reiheLesen(root);
    const offen = zeilen.filter((z) => z.stand === "offen");
    let rang = Math.max(REIHE_RANG.macher, ...offen.filter((z) => z.rang < REIHE_RANG.vorlauf).map((z) => z.rang));
    const neu = [];
    for (const p of k.plaetze.filter((x) => x.leer && !x.bestellt.length)) {
        const punkt = `K-${thema}-${p.platz}`;
        zeilen.push({ rang: ++rang, punkt, stand: "offen", buch: f.buch || thema, sprosse: f.sprosse || "", was: `Bildkarte ${thema}, Platz ${p.platz.toUpperCase()}: ${p.soll} (Ordner \`${punkt}\`, je Foto die Spalte blick „az … el … d <m> h <m>${p.platz === "bewegung" ? " takt <s>" : ""} — Grund“ und licht; Lizenz PD · CC0 · CC BY · CC BY-SA)`, mass: p.soll.split(" — ").pop(), von: f.von || "bildkarte", seit: lokal(), lieferung: "" }); // prettier-ignore
        neu.push(punkt);
    }
    if (neu.length) reiheSchreiben(root, zeilen, { puls: f.puls, repo: f.repo });
    return neu;
}

// ── bruecke: EINE Lieferung (Grok, jede Form) wird Zeilen der EINEN Form; ersetzt das Hand-Werkzeug grok-bruecke.cjs (koordination) ──
// Gegenprobe vor jedem Schreiben: SHA256SUMS der Lieferung (Pfad nach dem Namen der Lieferung), Lizenz ohne NC/ND (unfreie Zeilen
// fallen beim Namen), jede Datei da. Ein Ordner mit INDEX(_v<n>).csv ist ein Foto-Ordner (die höchste Fassung gilt); seine Fotos
// gehen als KOPIE in den Speicher (nie doppelt, die Lieferung bleibt ganz), sein Text neben den INDEX; jeder andere Text an referenz/lieferung/<lieferung>/.
// Skripte einer Lieferung sind DATEN: nie ausgeführt, nie an die Linie — sie stehen gezählt in LIEFERUNGEN.csv.
const LIEF_KOPF = ["lieferung", "um", "ordner", "zeilen", "bilder", "mb", "ohne_datei", "unfrei", "summen", "texte", "skripte", "geliefert", "lizenz"];
function zeileNormal(kopf, felder) {
    const k = kopf.map((x) => x.trim().toLowerCase());
    const g = (...namen) => {
        for (const n of namen) {
            const i = k.indexOf(n);
            if (i >= 0 && felder[i] != null && String(felder[i]).trim()) return String(felder[i]).trim();
        }
        return "";
    };
    const lizenz0 = g("lizenz", "lizenz wörtlich");
    const urheber = g("urheber");
    return {
        datei: g("datei"),
        url: g("url", "quelle-url", "quelle"),
        lizenz: urheber && !lizenz0.includes(urheber) ? `${lizenz0} | autor: ${urheber}` : lizenz0,
        wahrheit: g("wahrheit") || [g("motiv"), g("ort") && `Ort: ${g("ort")}`, g("datum") && `Datum: ${g("datum")}`].filter(Boolean).join("; "),
        beleg: g("beleg") || g("notiz"),
        status: g("status") || "ok",
        mass: g("mass"),
        sha256: g("sha256"),
    };
}
// die Zeilen eines Ordners in den INDEX der Linie: ein Satz mit gleicher Datei erhält sein sha256 (der Satz bleibt bis dahin Byte für
// Byte), ein neuer Satz kommt in der Form des Kopfs ans Ende
function indexMischen(idx, zeilen) {
    fs.mkdirSync(path.dirname(idx), { recursive: true });
    if (!fs.existsSync(idx)) fs.writeFileSync(idx, KOPF.join(";") + "\n");
    const kopf = spaltenSichern(idx);
    const t = fs.readFileSync(idx, "utf8");
    const ss = csvTafel(idx, t);
    const iD = kopf.indexOf("datei");
    const iS = kopf.indexOf("sha256");
    const je = new Map(zeilen.map((z) => [z.datei, z]));
    const z = { gepraegt: 0, schon: 0, angehaengt: 0, anders: [] };
    let aus = t.slice(0, ss[0].ende);
    let bis = ss[0].ende;
    const da = new Set();
    for (const s of ss.slice(1)) {
        const datei = (s.felder[iD] || "").trim();
        da.add(datei);
        const neu = je.get(datei);
        let roh = s.roh;
        if (neu && neu.sha256) {
            if (s.felder[iS] === neu.sha256) z.schon++;
            else if (s.felder[iS]) z.anders.push(datei);
            else {
                const felder = s.felder.slice();
                while (felder.length < kopf.length) felder.push("");
                felder[iS] = neu.sha256;
                roh = iS === s.felder.length - 1 && s.roh.endsWith(";") ? s.roh + neu.sha256 : felder.map(csvFeld).join(";");
                z.gepraegt++;
            }
        }
        aus += t.slice(bis, s.start) + roh;
        bis = s.ende;
    }
    aus += t.slice(bis);
    for (const n of zeilen.filter((x) => !da.has(x.datei))) {
        aus += (aus.endsWith("\n") ? "" : "\n") + kopf.map((k) => csvFeld(n[k] != null ? n[k] : "")).join(";") + "\n";
        z.angehaengt++;
    }
    fs.writeFileSync(idx, aus);
    return z;
}
// (A19) DIE LIZENZ EINER LIEFERUNG UND JE DATEI (rein über den Ordner `q`, Schöpfer 9.12. 15:50: „NC bleibt verboten … bei Widerspruch die
// strengere Fassung“). Bis hier urteilte die Brücke nur je FOTO-Zeile eines INDEX: die 14 Lieferungen von 9.12. 15:28–15:44 trugen ihre
// Lizenz in Tafeln, ANTWORT und Beleg-Dateien, ihre Daten (harvard_DB_1000_1day.csv, 6 845 Zeilen) und ganzen Texte gingen an die Linie.
// Jetzt sammelt die Brücke jede ANGABE der Lieferung — die Lizenz-Spalte jeder Tafel und jedes INDEX, die Zeilen „Lizenz…:“ der ANTWORT,
// jede Beleg-Datei der Lizenz (Name mit lizenz · license · fairuse) — und urteilt: nennt sie unfreie Angaben und keine freie, fällt die
// Lieferung GANZ (nichts an die Linie, kein Foto in den Speicher, ihre Zahlen kommen nur als Zitat mit Autor und Jahr in einen Kopf);
// sonst fällt je DATEI, was eine unfreie Zeile nennt (Belegdatei, Quelle) oder als Beleg einer unfreien Lizenz liegt. → { frei, unfrei, ohne,
// ganz, dateien: Set(rel) }
function lieferungLizenz(q) {
    const r = { frei: [], unfrei: [], ohne: 0, ganz: false, dateien: new Set() };
    const alle = [];
    const lauf = (d, rel) => {
        for (const e of fs.readdirSync(d, { withFileTypes: true })) {
            const n = rel ? `${rel}/${e.name}` : e.name;
            if (e.isDirectory()) {
                if (!e.name.startsWith(".")) lauf(path.join(d, e.name), n);
            } else alle.push(n);
        }
    };
    lauf(q, "");
    const da = new Set(alle);
    const angabe = (l, quelle, nennt = []) => {
        const v = String(l || "").trim();
        if (!v || /^[—–-]$/.test(v)) return void r.ohne++;
        if (lizenzUnfrei(v)) {
            r.unfrei.push({ lizenz: v.slice(0, 160), quelle });
            for (const x of nennt) r.dateien.add(x);
        } else if (lizenzFrei(v)) r.frei.push({ lizenz: v.slice(0, 160), quelle });
        else r.ohne++;
    };
    for (const n of alle) {
        const p = path.join(q, n);
        const dir = path.posix.dirname(n);
        if (/(^|\/)(tafel[^/]*|INDEX(_v\d+)?)\.csv$/i.test(n)) {
            let T = [];
            try {
                T = csvTafel(p);
            } catch {
                continue; // die Gegenprobe der Tafel fällt in `bruecke` laut
            }
            if (!T.length) continue;
            const kopf = T[0].felder.map((k) => k.trim().toLowerCase());
            const iL = kopf.findIndex((k) => k.startsWith("lizenz"));
            if (iL < 0) continue;
            for (const s of T.slice(1)) {
                // die Dateien, die der Satz nennt: jedes Feld, in Stücke an „|“, „;“, „,“ und Leerraum, das eine Datei der Lieferung ist
                const nennt = new Set();
                for (const feld of s.felder)
                    for (const t of String(feld || "").split(/\s*[|;,]\s*|\s+/)) {
                        const k = t.replace(/^\.\//, "").replace(/\\/g, "/");
                        for (const c of [k, dir === "." ? k : `${dir}/${k}`]) if (c && da.has(c)) nennt.add(c);
                    }
                angabe(s.felder[iL], n, [...nennt]);
            }
        } else if (/\.md$/i.test(n)) {
            const t = fs.statSync(p).size <= REFERENZ.textMaxB ? fs.readFileSync(p, "utf8") : "";
            for (const z of t.split(/\r?\n/)) {
                const m = /^[\s*_>#-]*lizenz[^:\n]{0,40}:\**\s*(.+)$/i.exec(z);
                if (m) angabe(m[1].replace(/\*+/g, ""), n);
            }
        } else if (/(lizenz|license|licence|fairuse|rights)[^/]*\.(txt|md|html?|json)$/i.test(n)) {
            const t = fs.statSync(p).size <= REFERENZ.textMaxB ? fs.readFileSync(p, "utf8") : "";
            // eine Beleg-Datei der Lizenz ist nie selbst ein Freibrief und nie ein Urteil über die Lieferung: nennt sie Unfreies (die Kopie
            // einer Seite unter NC), fällt SIE — die Suchweg-Ordner (…-ersatz) bleiben, ihre Kopie der PhenoCam-Bedingungen nicht
            const m = /[^.\n]*(non-?commercial|by-nc|no-?deriv|by-nd)[^.\n]*/i.exec(t);
            if (m) (r.belege = r.belege || []).push({ lizenz: m[0].trim().slice(0, 160), quelle: n }), r.dateien.add(n);
        }
    }
    // GANZ: die Lieferung nennt unfreie Angaben, keine freie, und die unfreien überwiegen die unbestimmten (19b-nachtrag: EINE Zeile
    // IPCC „non-commercial use“ neben 60 Zeilen ohne Angabe fällt nur mit ihren Dateien)
    r.ganz = r.unfrei.length > 0 && r.frei.length === 0 && r.unfrei.length >= r.ohne;
    if (r.ganz) for (const n of alle) r.dateien.add(n);
    return r;
}
// der Nerv der Brücke (rein): was sie gleich schreibt, gegen das Urteil der Lizenz → null | der Riss beim Namen
function lizenzHaelt(L, q, raus, unfreiBild = new Set()) {
    for (const x of raus) {
        const rel = path.relative(q, x.von).replace(/\\/g, "/");
        if (L.ganz) return `die ganz unfreie Lieferung schriebe ${rel} (${L.unfrei.length} unfreie Angaben → 0 Dateien)`;
        if (L.dateien.has(rel)) return `${rel} nennt eine unfreie Zeile und ginge hinaus`;
        if (unfreiBild.has(path.resolve(x.von))) return `das Foto ${rel} einer unfreien Zeile ginge in den Speicher`;
    }
    return null;
}
function bruecke(root, quelle, o = {}) {
    const q = path.resolve(String(quelle || ""));
    if (!quelle || !fs.existsSync(q) || !fs.statSync(q).isDirectory()) throw new Absage(`referenz bruecke: ${q} ist kein Ordner`);
    const lief = path.basename(q);
    const ort = speicherOrt(o);
    const r = { lieferung: lief, ordner: [], zeilen: 0, bilder: 0, bytes: 0, ohne: [], unfrei: [], summen: { ok: 0, anders: [], fehlt: [] }, texte: 0, skripte: [], zuGross: [], kopiert: 0, index: { gepraegt: 0, schon: 0, angehaengt: 0, anders: [] } }; // prettier-ignore
    // (1) die Prüfsummen der Lieferung
    const sums = path.join(q, "SHA256SUMS.txt");
    const shaJe = new Map(); // rel → sha (einmal gerechnet)
    const shaVon = (rel) => shaJe.get(rel) || shaJe.set(rel, shaDatei(path.join(q, rel))).get(rel);
    if (fs.existsSync(sums))
        for (const z of fs.readFileSync(sums, "utf8").split(/\r?\n/)) {
            const m = /^([0-9a-f]{64})\s+\*?(.+)$/i.exec(z.trim());
            if (!m) continue;
            const pf = m[2].replace(/\\/g, "/");
            const i = pf.indexOf(`/${lief}/`);
            const rel = i >= 0 ? pf.slice(i + lief.length + 2) : pf.replace(/^\.\//, "");
            if (!fs.existsSync(path.join(q, rel))) r.summen.fehlt.push(rel);
            else if (shaVon(rel) === m[1].toLowerCase()) r.summen.ok++;
            else r.summen.anders.push(rel);
        }
    // (2) jede Tafel der Lieferung, bevor ein Byte geschrieben wird (ein Satz mit zu vielen Feldern fällt die ganze Lieferung)
    const tafeln = (d) => {
        for (const e of fs.readdirSync(d, { withFileTypes: true }))
            if (e.isDirectory() && !e.name.startsWith("_") && !e.name.startsWith(".")) tafeln(path.join(d, e.name));
            else if (e.isFile() && /^INDEX(_v\d+)?\.csv$/i.test(e.name)) csvTafel(path.join(d, e.name));
    };
    tafeln(q);
    // (2b, A19) die Lizenz je Lieferung und je Datei: eine unfreie Lieferung fällt GANZ, sonst fällt jede Datei, die eine unfreie Zeile
    // nennt oder Unfreies belegt — vor dem ersten Byte
    const L = lieferungLizenz(q);
    r.lizenz = L.ganz ? `ganz unfrei: ${L.unfrei[0].lizenz.replace(/[;\r\n]+/g, " ").slice(0, 90)}` : L.dateien.size ? `${L.dateien.size} Dateien unfrei` : "frei"; // prettier-ignore
    // (3) die Dateien der Lieferung, je Ordner
    const ordnerIndex = (d) => {
        const n = fs.readdirSync(d).filter((f) => /^INDEX(_v\d+)?\.csv$/i.test(f));
        return n.sort((a, b) => Number((/_v(\d+)/i.exec(a) || [0, 1])[1]) - Number((/_v(\d+)/i.exec(b) || [0, 1])[1])).pop() || null;
    };
    const texte = [];
    const unfreiBild = new Set(); // die Fotos unfreier Zeilen: nie in den Speicher
    const fotos = [];
    const lauf = (d, rel) => {
        const idxName = ordnerIndex(d);
        const fotoOrdner = idxName && rel !== "" ? path.basename(d) : idxName ? lief : null;
        if (fotoOrdner) {
            const [kopf, ...saetze] = csvTafel(path.join(d, idxName));
            const zeilen = [];
            for (const s of saetze) {
                const z = zeileNormal(kopf.felder, s.felder);
                if (!z.datei) continue;
                r.zeilen++;
                if (!lizenzFrei(z.lizenz)) {
                    r.unfrei.push(`${fotoOrdner}/${z.datei}`);
                    unfreiBild.add(path.resolve(d, z.datei));
                    continue;
                }
                const f = path.join(d, z.datei);
                const imSpeicher = path.join(ort, fotoOrdner, z.datei);
                if (fs.existsSync(f)) {
                    z.sha256 = shaVon(path.relative(q, f).replace(/\\/g, "/"));
                    r.bilder++;
                    r.bytes += fs.statSync(f).size;
                } else if (!z.sha256 && fs.existsSync(imSpeicher) && path.resolve(d) !== path.join(ort, fotoOrdner)) z.sha256 = shaDatei(imSpeicher); // prettier-ignore
                else if (!fs.existsSync(imSpeicher)) r.ohne.push(`${fotoOrdner}/${z.datei}`);
                zeilen.push(z);
            }
            const m = indexMischen(path.join(ankerOrdner(root), fotoOrdner, "INDEX.csv"), zeilen);
            for (const k of ["gepraegt", "schon", "angehaengt"]) r.index[k] += m[k];
            r.index.anders.push(...m.anders);
            r.ordner.push(fotoOrdner);
        }
        for (const e of fs.readdirSync(d, { withFileTypes: true })) {
            const p = path.join(d, e.name);
            const n = rel ? `${rel}/${e.name}` : e.name;
            if (e.isDirectory()) {
                if (!e.name.startsWith("_") && !e.name.startsWith(".")) lauf(p, n);
                continue;
            }
            if (fotoOrdner && /^INDEX(_v\d+)?\.csv$/i.test(e.name)) continue;
            if (SKRIPT_ENDUNG.test(e.name)) r.skripte.push(n);
            else if (L.dateien.has(n) && !o.nervProbe) r.unfrei.push(`${lief}/${n}`);
            else if (fotoOrdner && BILD_ENDUNG.test(e.name)) {
                // (A19) die Lieferung bleibt beim Lieferer ganz und prüfbar gegen ihre SHA256SUMS: die Brücke KOPIERT, sie zieht nie (bis
                // hier zog sie 814 Fotos aus Groks Ordnern, 203 davon aus unfreien Lieferungen)
                const nach = path.join(ort, fotoOrdner, e.name);
                if (path.resolve(p) === path.resolve(nach) || (unfreiBild.has(path.resolve(p)) && !o.nervProbe)) continue;
                fs.mkdirSync(path.dirname(nach), { recursive: true });
                if (!fs.existsSync(nach)) fotos.push({ von: p, nach });
                else if (shaDatei(nach) !== shaDatei(p)) r.index.anders.push(`${fotoOrdner}/${e.name} (im Speicher anders)`);
            } else if (TEXT_ENDUNG.test(e.name)) {
                if (fs.statSync(p).size > REFERENZ.textMaxB) r.zuGross.push(n);
                else texte.push({ von: p, nach: fotoOrdner ? path.join(ankerOrdner(root), fotoOrdner, e.name) : path.join(root, "referenz", "lieferung", lief, ...n.split("/")) }); // prettier-ignore
            }
        }
    };
    if (L.ganz) r.unfrei.push(`${lief} (ganz: ${L.unfrei.length} unfreie Angaben, keine freie)`);
    if (!L.ganz || o.nervProbe) lauf(q, "");
    // DER NERV lizenzHaelt (A19): bevor ein Byte die Lieferung verlässt — keine Datei einer ganz unfreien Lieferung, keine Datei, die eine
    // unfreie Zeile nennt, kein Foto einer unfreien Zeile (Schwelle 0, Gesetz: CC-Lizenzen, NC = „not primarily intended for commercial
    // advantage“, Creative Commons 4.0 §1(i)); still bis zum Bruch, O(Dateien der Lieferung), die die Brücke ohnehin trägt
    const riss = lizenzHaelt(L, q, [...texte, ...fotos], unfreiBild);
    if (riss) throw new Absage(`NERV lizenzHaelt (referenz.cjs bruecke, Buch referenz): ${riss} — vor dem ersten Byte, nichts geschrieben`);
    for (const ft of fotos) {
        fs.mkdirSync(path.dirname(ft.nach), { recursive: true });
        fs.copyFileSync(ft.von, ft.nach);
        r.kopiert++;
    }
    for (const t of texte) {
        fs.mkdirSync(path.dirname(t.nach), { recursive: true });
        fs.copyFileSync(t.von, t.nach);
        r.texte++;
    }
    // (3) die Buchung der Lieferung: der Brief nennt jede Lieferung des Eingangs, die hier fehlt
    const lb = path.join(root, "referenz", "LIEFERUNGEN.csv");
    const alt = fs.existsSync(lb) ? csvTafel(lb).slice(1).filter((s) => s.felder[0] !== lief).map((s) => s.roh) : []; // prettier-ignore
    const zeile = [lief, lokal(), r.ordner.join(" "), r.zeilen, r.bilder, (r.bytes / 2 ** 20).toFixed(1), r.ohne.length, r.unfrei.length, fs.existsSync(sums) ? `${r.summen.ok} ok · ${r.summen.anders.length} anders · ${r.summen.fehlt.length} fehlt` : "keine", r.texte, r.skripte.join(" "), lokal(fs.statSync(q).mtimeMs), r.lizenz].map(csvFeld).join(";"); // prettier-ignore
    fs.mkdirSync(path.dirname(lb), { recursive: true });
    fs.writeFileSync(lb, [LIEF_KOPF.join(";"), ...alt, zeile].join("\n") + "\n");
    r.speicher = raeumen(ort, { deckelMB: o.deckelMB });
    // die Lieferung schließt ihre Punkte der Reihe (ohne Hand)
    if (fs.existsSync(reiheDatei(root))) {
        const zeilen = reiheLesen(root);
        r.geschlossen = reiheSchliessen(root, zeilen);
        reiheSchreiben(root, zeilen, { repo: o.repo, puls: o.puls });
    }
    return r;
}

// ── was der Brief eines Buchs von selbst nennt (scripts/lib/brief.cjs): die Ordner und Wissens-Tafeln zum Buch, die ungebrückten
// Lieferungen des Eingangs mit Alter, die Reihe der Bestellungen des Buchs (referenz/REIHE.csv). Die Ordner: die Tafel nennt je Ordner die
// Leitern, die er richtet; ein Ordner `sprosse-<leiter>.<n>` nennt seine Leiter im Namen; ein gebrückter Ordner ohne Tafel-Reihe trifft
// am Wort (das letzte Glied jeder Leiter, der Name des Buchs). Erst die Leiter genau, sonst ihre Familie (die ersten zwei Glieder).
function referenzReihen(root) {
    const tafel = (() => {
        try {
            return fs.readFileSync(path.join(root, "referenz", "TAFEL.md"), "utf8");
        } catch {
            return "";
        }
    })();
    const reihen = [];
    for (const z of tafel.split("\n")) {
        const m = /^\|\s*`([^`]+)`\s*\|\s*(\d+)\s*\|[^|]*\|([^|]*)\|([^|]*)\|/.exec(z);
        if (m) reihen.push({ ordner: m[1], fotos: Number(m[2]), wahrheit: m[3].trim(), leitern: m[4] });
    }
    const w = ankerOrdner(root);
    if (fs.existsSync(w))
        for (const o of fs.readdirSync(w))
            if (fs.existsSync(path.join(w, o, "INDEX.csv")) && !reihen.some((r) => r.ordner === o)) reihen.push({ ordner: o, fotos: null, wahrheit: "", leitern: /^sprosse-/.test(o) ? o.replace(/^sprosse-/, "").replace(/\.\d+$/, "") : "" }); // prettier-ignore
    return reihen;
}
function ordnerFuerLeitern(root, leitern, worte = [], reihen = referenzReihen(root)) {
    const aus = new Map();
    for (const l of leitern) {
        const genau = reihen.filter((r) => new RegExp(`(^|[^\\w.])${l.replace(/\./g, "\\.")}([^\\w.]|$)`).test(r.leitern));
        const fam = l.split(".").slice(0, 2).join(".");
        const nah = genau.length ? genau : reihen.filter((r) => r.leitern.includes(fam + "."));
        for (const r of nah) if (!aus.has(r.ordner)) aus.set(r.ordner, { ...r, leiter: l, genau: genau.length > 0 });
    }
    const ws = worte.map((x) => String(x).toLowerCase()).filter((x) => x.length >= 4);
    for (const r of reihen) if (!aus.has(r.ordner) && ws.some((x) => r.ordner.toLowerCase().includes(x))) aus.set(r.ordner, { ...r, leiter: "Wort", genau: false }); // prettier-ignore
    return [...aus.values()];
}
function lieferungenOffen(root, o = {}) {
    const s = o.eingang ? { eingang: o.eingang } : standLesen(o.stand) || {};
    if (!s.eingang || !fs.existsSync(s.eingang)) return { eingang: s.eingang || null, offen: [] };
    const lb = path.join(root, "referenz", "LIEFERUNGEN.csv");
    const gebrueckt = new Set(fs.existsSync(lb) ? csvTafel(lb).slice(1).map((x) => x.felder[0]) : []);
    const jetzt = o.jetzt || Date.now();
    const offen = [];
    for (const e of fs.readdirSync(s.eingang, { withFileTypes: true }))
        if (e.isDirectory() && !gebrueckt.has(e.name)) {
            const mtimeMs = fs.statSync(path.join(s.eingang, e.name)).mtimeMs;
            offen.push({ name: e.name, mtimeMs, stunden: +((jetzt - mtimeMs) / 3.6e6).toFixed(1) });
        }
    return { eingang: s.eingang, offen: offen.sort((a, b) => a.stunden - b.stunden) };
}
// (platz7, A21) DAS GEDÄCHTNIS DES VORRATS: der Vorrat ist eine FUNKTION der Dateien unter referenz/, des Geräte-Stands und des Eingangs —
// sein Schlüssel ist der Stempel (mtime, Größe) jeder Datei, die er liest, und die Namen jedes Ordners, den er aufzählt; wegwerfbar, nie
// falsch (DENKWEISE Satz 8). Er liegt als Datei, weil jeder Griff der Hand in einem frischen Faden rechnet. Ein Stempel jünger als RACY_MS
// zur Zeit des Rechnens trägt keinen Schlüssel (die Uhr der Platte löst grob auf; git nennt es „racy clean“) — dann rechnet der nächste neu.
// Martin 2013 (aosabook, Ninja): der No-op-Lauf fragt nur Stempel statt Inhalte — SCons 30 s bis zum Start gegen Ninja knapp unter 1 s, Faktor >= 30 (CC BY 3.0).
const VORRAT_MS = 150; // Band: Faktor >= 10 unter dem Neu-Lauf 0,8-1,6 s (gemessen 10.12.)
const RACY_MS = 2000;
const VORRAT_FORM = 1;
const vorratDatei = (root) => path.join(os.tmpdir(), `anazh-vorrat-${crypto.createHash("sha1").update(path.resolve(root).toLowerCase()).digest("hex").slice(0, 12)}.json`); // prettier-ignore
// Die Stempel fragt der Schlüssel parallel im libuv-Pool, während der Brief in git rechnet: je INDEX die Datei, je Lieferung der Ordner
// (seine mtime ändert sich mit jedem Eintrag, der kommt oder geht), vom Eingang nur die Namen — das Alter der offenen rechnet die Uhr.
async function vorratSchluessel(root) {
    const P = fs.promises;
    const ls = (p) => P.readdir(p).then((x) => x.sort(), () => null);
    const st = (p) => P.stat(p).then((s) => ({ p, s }), () => ({ p, s: null }));
    const ref = path.join(root, "referenz");
    const anker = ankerOrdner(root);
    const lw = path.join(ref, "lieferung");
    const [stand, ao, lo] = await Promise.all([P.readFile(STAND, "utf8").then((t) => JSON.parse(t), () => ({})), ls(anker), ls(lw)]);
    const eo = stand.eingang ? await ls(stand.eingang) : null;
    const S = await Promise.all([STAND, ...["TAFEL.md", "REIHE.csv", "LIEFERUNGEN.csv"].map((f) => path.join(ref, f)), ...(ao || []).map((o) => path.join(anker, o, "INDEX.csv")), ...(lo || []).map((l) => path.join(lw, l))].map(st)); // prettier-ignore
    let juengst = 0;
    const teile = [`anker:${(ao || []).join("/")}`, `lieferung:${(lo || []).join("/")}`, `eingang:${stand.eingang || ""}:${(eo || []).join("/")}`];
    for (const { p, s } of S) {
        if (s) juengst = Math.max(juengst, s.mtimeMs);
        teile.push(s ? `${p}:${s.mtimeMs}:${s.size}` : `${p}:-`);
    }
    return { schluessel: crypto.createHash("sha1").update(teile.join("\n")).digest("hex"), juengst, stempel: S.length };
}
// der Nerv (reine Funktion, O(1)): ein Ruf, dessen Schlüssel sich nicht änderte, kostet mehr als das Band — das Gedächtnis griff nicht
const vorratNerv = (v) => (v && v.treffer && v.ms > VORRAT_MS ? `NERV vorratGedaechtnis: der Vorrat traf sein Gedächtnis und kostete doch ${Math.round(v.ms)} ms (Schwelle ${VORRAT_MS} ms, Martin 2013: No-op fragt nur Stempel, Faktor >= 30) bei ${v.stempel} Stempeln · Täter scripts/lib/referenz.cjs briefVorrat` : null); // prettier-ignore
// (platz7, A21) DER VORRAT DES BRIEFS: was `briefZeilen` liest, ohne die Worte des Buchs zu kennen (INDEX je Anker, TAFEL, REIHE, Eingang,
// Lieferungen, Speicher) — der Brief liest ihn, während die Linie in git rechnet, statt danach im Faden (Glied Referenz 0,8 s, 10.12.)
async function briefVorrat(root, o = {}) {
    const t0 = Date.now();
    const jetzt = o.jetzt || t0;
    const datei = o.datei || vorratDatei(root);
    const [k, roh] = await Promise.all([vorratSchluessel(root), fs.promises.readFile(datei, "utf8").catch(() => null)]);
    let alt = null;
    try {
        alt = roh && JSON.parse(roh);
    } catch {
        /* kein Gedächtnis: rechnen */
    }
    let v;
    const treffer = !!(alt && alt.form === VORRAT_FORM && alt.schluessel === k.schluessel);
    if (treffer) v = alt.vorrat;
    else {
        v = vorratRechnen(root);
        if (k.juengst < t0 - (o.racyMs ?? RACY_MS)) {
            const tmp = `${datei}.${process.pid}.tmp`;
            try {
                fs.writeFileSync(tmp, JSON.stringify({ form: VORRAT_FORM, schluessel: k.schluessel, vorrat: v }));
                fs.renameSync(tmp, datei);
            } catch {
                /* ein Gedächtnis, das nicht liegt, rechnet beim nächsten Ruf neu — nie falsch */
            }
        }
    }
    // die Stunden des Eingangs sind eine Funktion der Uhr und der offenen Ordner, nie des Gedächtnisses
    const mt = await Promise.all(v.lo.offen.map((x) => fs.promises.stat(path.join(v.lo.eingang, x.name)).then((s) => s.mtimeMs, () => x.mtimeMs))); // prettier-ignore
    v.lo.offen = v.lo.offen.map((x, i) => ({ ...x, mtimeMs: mt[i], stunden: +((jetzt - mt[i]) / 3.6e6).toFixed(1) })).sort((a, b) => a.stunden - b.stunden); // prettier-ignore
    const ms = Date.now() - t0;
    v.gedaechtnis = { treffer, ms, stempel: k.stempel };
    v.nerv = vorratNerv(v.gedaechtnis);
    return v;
}
function vorratRechnen(root) {
    let ort = null;
    try {
        ort = speicherOrt();
    } catch {
        /* ohne Speicher */
    }
    const lw = path.join(root, "referenz", "lieferung");
    const lieferDateien = [];
    if (fs.existsSync(lw)) for (const l of fs.readdirSync(lw)) for (const f of fs.readdirSync(path.join(lw, l)).filter((x) => /\.(csv|md)$/i.test(x))) lieferDateien.push(`${l}/${f}`); // prettier-ignore
    return { ort, zeilen: indexLesen(root), reihen: referenzReihen(root), reiheAlle: reiheLesen(root), lo: lieferungenOffen(root), lieferDateien };
}
function briefZeilen(root, { leitern = [], buch = "", sprossen = [], text = "", vorrat = null } = {}) {
    const worte = [buch, ...leitern.map((l) => l.split(".").pop())];
    const o = [];
    const V = vorrat || briefVorrat(root);
    // (platz8, A18) DIE ANKER DER ZEILE beim Pfad: die Worte der Zeile (Titel der Schlange, Gesetz des Briefs) gegen jeden INDEX — das
    // Pflichtenheft nimmt einen davon (oder einen neuen aus `referenz neu`) als REF; bis hier stand je Zeile nur ein Zeichen ● ○ ✕
    const refZeile = (anker) =>
        o.push(`- REF für dein Pflichtenheft („REF | <ordner>/<datei>“ — der Griff \`schritt I\` nimmt nur eine Zeile eines INDEX): ${anker.length ? anker.map(ankerText).join(" · ") : 'kein Anker trägt die Worte deiner Zeile — lege ihn an: `referenz neu <ordner> <url> --lizenz … --mass "<Zahl>" --beleg "…"`'}`); // prettier-ignore
    const { ort, zeilen } = V;
    const ordner = ordnerFuerLeitern(root, leitern, worte, V.reihen);
    // (platz8, A24a) die Ordner des Buchs zuerst: trägt das Buch eigene Ordner (Leiter oder Name), stehen ihre Zeilen als REF — die
    // Worte der Zeile allein zogen fremde Anker (Buch werkbank: Kutsche, Porsche, Muybridge, ≈ 1 000 Zeichen in jedem Ruf), während
    // `werkbank-tor-stage-gate` fehlte; ohne eigenen Ordner gilt die Suche über die Worte der Zeile
    if (text) {
        const eigen = zeilen.filter((z) => ordner.some((r) => r.ordner === z.ordner)).sort((a, b) => (b.mass ? 1 : 0) - (a.mass ? 1 : 0)); // prettier-ignore
        refZeile(eigen.length ? eigen.slice(0, ANKER.n).map((z) => ({ pfad: `referenz/anker/${z.name}`, mass: String(z.mass || "").slice(0, 90), wahrheit: String(z.wahrheit || "").slice(0, 90) })) : ankerFuer(root, text)); // prettier-ignore
    }
    const zahl = (n) => {
        const zs = zeilen.filter((z) => z.ordner === n);
        const da = ort ? zs.filter((z) => fs.existsSync(path.join(ort, z.ordner, z.datei))).length : 0;
        return `${zs.length} Zeilen${ort ? `, ${da} im Speicher` : ""}`;
    };
    o.push(`- Referenz zum Buch (\`referenz/\`, Groks Vorarbeit): ${ordner.length ? ordner.slice(0, 6).map((r) => `\`${r.ordner}\` (${zahl(r.ordner)}${r.genau ? "" : r.leiter === "Wort" ? ", am Wort" : ", Familie"})`).join(" · ") : "kein Ordner richtet die Leitern des Buchs"}${ort ? "" : " · dieses Gerät nennt keinen Speicher (`referenz ort <ordner>`)"}`); // prettier-ignore
    // (recherche1) je Sprosse des Buchs und des Orts: was geliefert liegt — der Ordner, der ihre Leiter genau richtet, zwei Zeilen mit MASS
    // zuerst, und ihre Punkte der Reihe mit Lieferung (die Tafel unter referenz/lieferung/)
    const reihen = V.reihen;
    const reiheAlle = V.reiheAlle;
    for (const s of [...new Map(sprossen.map((x) => [`${x.leiter}#${x.n}`, x])).values()].slice(0, 4)) {
        const id = `${s.leiter}#${s.n}`;
        const ord = ordnerFuerLeitern(root, [s.leiter], [], reihen).filter((r) => r.genau);
        const bsp = zeilen.filter((z) => ord.some((r) => r.ordner === z.ordner)).sort((a, b) => (b.mass ? 1 : 0) - (a.mass ? 1 : 0)).slice(0, 2); // prettier-ignore
        const rz = reiheAlle.filter((z) => z.sprosse === id && !String(z.stand).startsWith("gestrichen"));
        o.push(`- Referenz zur Sprosse ${id}: ${ord.length ? ord.slice(0, 3).map((r) => `\`${r.ordner}\` (${zahl(r.ordner)})`).join(" · ") : "kein Ordner"}${bsp.length ? ` — ${bsp.map((z) => `\`${z.name}\`${z.mass ? ` MASS ${String(z.mass).slice(0, 80)}` : ""}`).join(" · ")}` : ""} · Reihe: ${rz.length ? rz.map((z) => `${z.punkt} ${z.stand}${z.lieferung ? ` → \`referenz/lieferung/${z.lieferung}\`` : ""}`).join(" · ") : ord.length ? "belegt, der Ordner ist die Lieferung" : "keine Bestellung"}`); // prettier-ignore
    }
    const tafeln = V.lieferDateien.filter((lf) => worte.some((w) => w.length >= 4 && lf.split("/").pop().toLowerCase().includes(w.toLowerCase())));
    if (tafeln.length) o.push(`- Wissens-Tafeln zum Buch: ${tafeln.slice(0, 5).map((x) => `\`referenz/lieferung/${x}\``).join(" · ")}`);
    const lo = V.lo;
    if (lo.offen.length) o.push(`- UNGEBRÜCKT im Eingang: ${lo.offen.slice(0, 5).map((x) => `${x.name} (${x.stunden} h)`).join(" · ")} — \`referenz bruecke ${lo.eingang}/<lieferung>\``); // prettier-ignore
    const reihe = reiheDesBuchs(root, { buch, leitern }, reiheAlle);
    const offen = reihe.filter((z) => z.stand === "offen");
    const zu = reihe.filter((z) => z.stand === "gebrückt");
    if (reihe.length) o.push(`- Reihe bei Grok (referenz/REIHE.csv): offen ${offen.length}${offen.length ? ` — ${offen.slice(0, 3).map((z) => `${z.punkt} (Rang ${z.rang}, seit ${z.seit}): ${z.was.slice(0, 90)}`).join(" · ")}` : ""} · gebrückt ${zu.length}${zu.length ? ` — ${zu.slice(0, 3).map((z) => `${z.punkt} → ${z.lieferung}`).join(" · ")}` : ""}`); // prettier-ignore
    for (const th of bildkarteThemen([buch, ...leitern].join(" "))) o.push(...bildkarteText(bildkarte(root, th, { zeilen, reihe: reiheAlle }), reiheAlle));
    o.push('- fehlt eine Zahl: `referenz bestelle "<was, mit Pose>" --mass "<die Zahl, die fehlt>" --buch <buch> [--sprosse <leiter>#<n>]` (Grok sieht sie mit deinem Kopf)'); // prettier-ignore
    o.push('- der Griff: `referenz suche "<wort>"` → `studio <name> reihe --neben <ordner>/<datei>` · fehlt es: selbst im Netz (Fachquelle mit Seite, Commons PD/CC0/CC-BY/CC-BY-SA) → `referenz neu <ordner> <url> --lizenz … --mass "…" --beleg "…"`'); // prettier-ignore
    return o;
}

// ── DIE REIHE DER BESTELLUNGEN (Schöpfer 6.12. ≈ 15:26: „ein backlog mit aufträgen, darüber solche welche manuell mit höheren
// prioritäten eingeschoben werden“): referenz/REIHE.csv an der Linie, oben das Nächste — Grok liest von oben, er fährt keines unserer
// Werkzeuge. Die Reihe ist eine FUNKTION des Backlogs (recherche1 8.12.; vorher wuchs sie nur, wenn jemand `referenz reihe` rief, und nur
// für Sprossen mit einem Wort der Wirklichkeit — 0 von 20 Schlangen-Zeilen hatten eine Bestellung): jede freie Zeile der SCHLANGE (A, B
// im neuesten PLAN.md, scripts/lib/brief.cjs `schlangeLesen`) und jede nächste, ungebuchte Sprosse der Wortliste ergibt genau EINE
// Bestellung „Quelle mit Zahl für …“, Rang in der Reihenfolge der Schlange (A, B, dann die Sprossen mit Maß-Wort zuerst); was eine
// Lieferung schloss oder ein Ordner in referenz/ genau richtet, fällt als erledigt. Darüber bleibt die Hand: der Macher im I (`referenz
// bestelle`) hinter dem Bestand und der EINSCHUB (`--vor`) über allem, beide nie gestrichen. Die Lieferung schließt den Punkt ohne Hand:
// `bruecke` liest die Kennungen eines Lieferordners (Ordner `12c-…`, Lieferung `p25-…`, Datei `punkt18a_…`, Name `V-<leiter>-S<n>`) und
// setzt „gebrückt“ an jeder offenen Zeile, die VOR der Lieferung bestellt war (eine Kennung ohne Buchstaben deckt ihre Buchstaben).
// Band: Kanban-Pull (Anderson 2010: die Bestellung steht in der Eingangs-Schlange, bevor ein Platz frei wird — 6,5-fache Durchlaufzeit
// brachte über 30-fach mehr Fehler) und Toyota Kata (Rother 2009: die Vorbereitung liegt am Ort des nächsten Versuchs).
const REIHE_RANG = { einschub: 1, macher: 500, vorlauf: 1000 };
const REIHE_VON = Object.freeze({ schlange: "schlange (PLAN.md)", vorlauf: "vorlauf (Karte 2)" });
const lokal = (ms = Date.now()) => {
    const d = new Date(ms);
    const z = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}`;
};
const reiheDatei = (root) => path.join(root, "referenz", "REIHE.csv");
function csvObjekte(datei) {
    if (!fs.existsSync(datei)) return [];
    const [kopf, ...rest] = csvTafel(datei);
    return rest.map((s) => Object.fromEntries(kopf.felder.map((k, i) => [k.trim(), (s.felder[i] || "").trim()])));
}
const reiheLesen = (root) => csvObjekte(reiheDatei(root)).map((z) => ({ ...z, rang: Number(z.rang) || 0 }));
function reiheSchreiben(root, zeilen, o = {}) {
    zeilen.sort(reiheOrdnung);
    fs.mkdirSync(path.dirname(reiheDatei(root)), { recursive: true });
    fs.writeFileSync(reiheDatei(root), [REIHE_KOPF.join(";"), ...zeilen.map((z) => REIHE_KOPF.map((k) => csvFeld(z[k] != null ? z[k] : "")).join(";"))].join("\n") + "\n"); // prettier-ignore
    if (o.puls) pulsSchreiben(o.repo || root, zeilen, typeof o.puls === "string" ? o.puls : null);
    return zeilen;
}
// DER PULS (recherche1; Schöpfer 8.12. ≈ 22:3x: „er hat es lokal abgelegt, er hat auch Zugriff auf das Gerät … können wir nicht die
// Antwort ins System, eine Schnittstelle?“): jede Änderung der Reihe schreibt `PULS.md` NEBEN Groks Eingang (`~/.anazh-werk-referenz.json`
// → eingang, sein `claude-paket-2611/antwort`) — die nächsten Punkte mit Richter-Satz, die Form der Lieferung, die jüngsten Zeilen seines
// Briefkastens (origin/koordination:cloud-post/grok.md, neueste oben). Er liest EINE Datei statt zu warten; kein Abruf, kein Schlüssel.
const PULS = Object.freeze({ punkte: 5, briefZeilen: 24 });
function pulsText(zeilen, brief, jetzt = lokal()) {
    const offen = zeilen.filter((z) => z.stand === "offen").sort((a, b) => a.rang - b.rang);
    const n = (s) => zeilen.filter((z) => z.stand === s).length;
    return [
        `# PULS — ${jetzt} (geschrieben von der Reihe, referenz/REIHE.csv an der Linie \`welt\`)`,
        "",
        `Die Reihe: offen ${offen.length} · gebrückt ${n("gebrückt")} · belegt ${n("belegt")}. Lies von oben — die nächsten ${PULS.punkte}:`,
        "",
        ...offen.slice(0, PULS.punkte).map((z, i) => `${i + 1}. **${z.punkt}** (Rang ${z.rang}${z.sprosse ? `, Sprosse ${z.sprosse}` : ""}${z.buch ? `, Buch ${z.buch}` : ""}) — ${z.was}${z.mass ? ` · MASS ${z.mass}` : ""}`), // prettier-ignore
        "",
        "## Die Form der Lieferung",
        "",
        "- je Punkt EIN Ordner in `antwort/`, benannt nach dem Punkt ganz (`V-planet.wasser.tiefsee-S2`, `S-A3-1a2b3c`, `17a-…`; ein Nachtrag `<punkt>-nachtrag`) — der Name schließt den Punkt",
        "- darin `ANTWORT.md` (was, wo, Zweifel) · Zahlen als `tafel_<punkt>.csv` (Wert und Einheit wie gedruckt, Quelle, Jahr, URL, Lizenz wörtlich, Fundstelle mit Seite) · Fotos mit `INDEX.csv` (`" + KOPF.join(";") + "`) · `SHA256SUMS.txt` mit relativen Pfaden", // prettier-ignore
        "- nur freie Lizenzen (PD, CC0, CC BY, CC BY-SA) — eine Lieferung, die nur NC/ND nennt (Tafel, ANTWORT, Beleg), fällt GANZ und schließt keinen Punkt; in einer gemischten fällt jede Datei einer NC/ND-Zeile. Eine unfreie Quelle mit Zahl schick nicht: nenne ihre Zahl mit Autor und Jahr in der Tafel einer FREIEN Quelle oder in `WORT.md`; Skripte werden nie ausgeführt und nicht übernommen", // prettier-ignore
        "- nur Gegenstände der Wirklichkeit: was draußen steht und sich messen oder fotografieren lässt — nie ein Maß des Programms (Frame, Saat, Panel, Bildpaar); eine BILDKARTE (`K-<thema>-<platz>`) füllt einen Platz NAH (0,2–2 m mit Maßstab) · MITTEL (2–100 m aus Augenhöhe) · FERN (≥ 100 m) · BEWEGUNG (Reihe oder Video mit Takt) · LICHT (zweite Art des Lichts): je Foto `blick` „az … el … d <m> h <m> [takt <s>] — Grund“ und `licht` im INDEX", // prettier-ignore
        "- die Brücke läuft von selbst, sobald der Ordner liegt (die Wache des Geräts, ≤ 60 s); ihr Ergebnis kommt als Wort zurück",
        "- freier Text an uns (Zweifel, Fund, Rückfrage): `antwort/WORT.md` — jede neue Fassung wird ein `WORT von grok` in unserer Leitung",
        "",
        "## Dein Briefkasten (origin/koordination:cloud-post/grok.md, die jüngsten Zeilen)",
        "",
        ...String(brief || "(nicht lesbar)").split(/\r?\n/).filter((x) => x.trim()).slice(0, PULS.briefZeilen).map((x) => x.slice(0, 400)),
        "",
    ].join("\n");
}
function pulsSchreiben(repo, zeilen, eingang = null) {
    const ein = eingang || (standLesen() || {}).eingang;
    if (!ein || !fs.existsSync(ein)) return null;
    let brief = "";
    try {
        brief = execFileSync("git", ["-C", repo, "show", "origin/koordination:cloud-post/grok.md"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], windowsHide: true, maxBuffer: 1 << 26 }); // prettier-ignore
    } catch {}
    const datei = path.join(path.dirname(ein), "PULS.md");
    fs.writeFileSync(datei, pulsText(zeilen, brief));
    return datei;
}
// die Kennungen einer gebrückten Lieferung: ihre Ordner, ihr Name, ihre Dateien `punkt<id>_…` und Unterordner `<id>-…`
function lieferKennungen(root, l) {
    const ids = new Set();
    // die Punkte aus dem Backlog tragen ihren Namen ganz: `V-<leiter>-S<n>` (Sprosse) und `S-<A|B><n>-<6 hex>` (Schlange) — Grok legt sie
    // als Ordner `V-erleben.sinn.ziele-S2[-nachtrag]` und Datei `tafel_V-…-S2_B151.csv` (6.12.: 31 Lieferungen, keine schloss ihren Punkt);
    // (A19) eine Leiter trägt Bindestriche (`leben-formt-planet`, `ein-ereignis`: sechs Lieferungen schlossen ihren Punkt nie), und der Platz
    // einer Bildkarte heißt `K-<thema>-<platz>`
    const nimm = (n) => {
        const m = /^(\d+[a-z]?)-/.exec(n) || /^punkt(\d+[a-z]?)[_.-]/i.exec(n);
        if (m) ids.add(m[1].toLowerCase());
        for (const b of String(n).matchAll(/(?:^|[^a-z0-9.])(v-[a-z][a-z0-9.-]*?[a-z0-9]-s\d+|s-[ab]\d+-[0-9a-f]{6}|k-[a-z]+-[a-z]+)(?=$|[^a-z0-9])/gi)) ids.add(b[1].toLowerCase()); // prettier-ignore
    };
    nimm(l.lieferung);
    for (const o of String(l.ordner || "").split(/\s+/)) nimm(o);
    const p = /(?:^|-)p(\d+[a-z]?)(?=-|$)/.exec(l.lieferung);
    if (p) ids.add(p[1]);
    const lauf = (d) => {
        if (!fs.existsSync(d)) return;
        for (const e of fs.readdirSync(d, { withFileTypes: true })) {
            nimm(e.name);
            if (e.isDirectory()) lauf(path.join(d, e.name));
        }
    };
    lauf(path.join(root, "referenz", "lieferung", l.lieferung));
    return ids;
}
function reiheSchliessen(root, zeilen = reiheLesen(root)) {
    // (A19) eine unfreie Lieferung schließt keinen Punkt: sie kam nie an die Linie
    const lief = csvObjekte(path.join(root, "referenz", "LIEFERUNGEN.csv")).filter((l) => !/^ganz unfrei/.test(l.lizenz || "")).map((l) => ({ ...l, ids: lieferKennungen(root, l) })); // prettier-ignore
    let n = 0;
    // (platz6) der Platz einer Bildkarte schließt nur, wenn die Karte ihn danach belegt zeigt — eine Lücke („nichts geliefert“, ein leerer
    // INDEX) oder nur „eingeschränkt“ lässt ihn offen, beim Namen in `lieferung` (vorher: 4 von 4 K-Punkten gebrückt bei leerem Platz)
    const karten = new Map();
    const indexZeilen = [];
    const karte = (th) => {
        if (!indexZeilen.length) indexZeilen.push(...indexLesen(root));
        if (!karten.has(th)) karten.set(th, bildkarte(root, th, { zeilen: indexZeilen, reihe: [] }));
        return karten.get(th);
    };
    for (const z of zeilen.filter((x) => x.stand === "offen")) {
        const id = z.punkt.toLowerCase();
        const nr = (/^(\d+)/.exec(id) || [])[1];
        const l = lief.find((x) => (x.geliefert || x.um) > z.seit && (x.ids.has(id) || (nr && x.ids.has(nr) && id !== nr)));
        if (!l) continue;
        const b = bildkarteOrdner(z.punkt);
        if (b && karte(b.thema).plaetze.find((p) => p.platz === b.platz).leer) {
            z.lieferung = `${l.lieferung} — Platz leer`;
            continue;
        }
        Object.assign(z, { stand: "gebrückt", lieferung: l.lieferung }), n++;
    }
    return n;
}
// DIE REIHE AUS DEM BACKLOG (rein): `zeilen` die Reihe (wird verändert), `schlange` { A, B, fehlt } aus `schlangeLesen` (je Zeile id, buch,
// titel, ort, sprosse „<leiter> S<n>“, halter), `worte` die Wortliste, `belegt(leiter)` → der Ordner, der die Leiter genau richtet, oder
// null. Jeder Posten (freie A/B-Zeile, nächste ungebuchte Sprosse) hat genau EINEN Träger: eine lebende Zeile mit seinem Punkt oder seiner
// Sprosse (die Hand zuerst), sonst entsteht sie; eine abgeleitete offene Zeile ohne Posten fällt mit Grund (nur, wenn ihre Quelle las).
// → { neu, gefallen, belegt, posten: [{ punkt, id (A3 | null), frei, vorher, traeger }] }
const massText = (s) => ((s && s.woerter) || []).map((w) => `${w.wort} ${w.richtung} ${w.soll}${w.einheit && w.einheit !== "zahl" ? " " + w.einheit : ""}`).join(" · "); // prettier-ignore
const sprossenReihe = (worte) => {
    const sp = ((worte && worte.sprossen) || []).filter((s) => s.naechste && !s.gebucht);
    return [...sp.filter((s) => (s.woerter || []).length), ...sp.filter((s) => !(s.woerter || []).length)];
};
// (A19) DER GEGENSTAND DER WIRKLICHKEIT (Schöpfer 9.12. ≈ 17:00: „seine liste mit offen 69 dinge … die nichts für ihn sind, er quellen und
// bildreferenzsucher“): Grok bestellt nur, was in der Welt draußen steht und sich messen oder fotografieren lässt. Ein Satz (Richter einer
// Sprosse, Titel einer Zeile) zerfällt an „;“ in Glieder; ein Glied, das das Programm misst (Saat, Frame, Heap, Panel, Bildpaar, Zeugen …),
// ist nie Grok's — wirklich ist der Satz, wenn ein Glied OHNE Programm-Wort einen Gegenstand draußen nennt (Nebel, Blühzeit, Donner,
// Feld-Ethogramm, Video). `streng` (die abgeleiteten Zeilen) verlangt den Gegenstand; ohne `streng` (die Hand) fällt nur der Satz, dessen
// Glieder alle das Programm messen. Geeicht an Groks eigener Liste vom 9.12. (WORT.md, 13 „Prüfregel ohne Ordner“) und an den 69 offenen
// Zeilen von 17:00: 10 bleiben, 59 fallen. → { ja, grund, glied }
const PROGRAMM_WORT = /\bsaat|saaten|spiel|frame|\bp9\d|heap|vram|\bboot|\bpx\b|pixel|korpus|panel|prüf|tagebuch|gerät|studio|werkbank|station|mutante|third|ausgabe|posen|stufenwechsel|gang-bahn|zufall|zeugen|neuling|würfe|verben|klick|mitschnitt|bildpaar|im bild|tote minuten|grabung|\bbyte|\bkern\b|labor|speichern|injektion/i; // prettier-ignore
const WIRKLICH_WORT = /video|foto|zeitraffer|feld-|ethogramm|gemessen|\breale?n?\b|nebel|blüh|laich|mondphase|sturm|fisch|erosion|rutsch|donner|blitz|regen|schnee|wind|strömung|küste|wüste|boden|fluss|flur|gezeiten|brandung|wald|ernte|vogel|herde|schwarm|korn|kruste|pflaster|dach/i; // prettier-ignore
function gegenstandWirklich(text, { streng = true } = {}) {
    const glieder = String(text || "").split(/\s*;\s*/).map((g) => g.trim()).filter(Boolean);
    const frei = glieder.filter((g) => !PROGRAMM_WORT.test(g));
    const glied = streng ? frei.find((g) => WIRKLICH_WORT.test(g)) : frei[0];
    if (glied) return { ja: true, glied };
    const p = glieder.map((g) => (PROGRAMM_WORT.exec(g) || [])[0]).filter(Boolean);
    return { ja: false, grund: p.length ? `misst das Programm („${[...new Set(p.map((x) => x.toLowerCase()))].slice(0, 3).join("“, „")}“)` : "nennt keinen Gegenstand draußen" }; // prettier-ignore
}
const hex6 = (t) => crypto.createHash("sha1").update(String(t)).digest("hex").slice(0, 6);
function reiheAusBacklog(zeilen, { schlange = null, worte = null, belegt = () => null, jetzt = lokal() } = {}) {
    const lebt = (z) => !String(z.stand).startsWith("gestrichen");
    const abgeleitet = (z) => z.von === REIHE_VON.schlange || z.von === REIHE_VON.vorlauf;
    const je = new Map(((worte && worte.sprossen) || []).map((s) => [`${s.leiter}#${s.n}`, s]));
    const posten = [];
    const schlangeLas = !!(schlange && !(schlange.fehlt || []).some((f) => /keinen Abschnitt/.test(f)) && [...(schlange.A || []), ...(schlange.B || [])].length); // prettier-ignore
    for (const x of schlangeLas ? [...schlange.A, ...schlange.B] : []) {
        const sid = x.sprosse ? String(x.sprosse).trim().replace(/\s+S(\d+)$/, "#$1") : "";
        const s = je.get(sid);
        const w = /^A/i.test(x.id) ? { ja: false, grund: "Zeile des Blocks A (die Werkbank selbst)" } : gegenstandWirklich(s ? `${x.titel}; ${s.richter}` : x.titel); // prettier-ignore
        posten.push({ wirklich: w, punkt: `S-${x.id}-${hex6(x.titel)}`, id: x.id, von: REIHE_VON.schlange, sprosse: sid, buch: x.buch || "", frei: !x.halter, was: bestellWas(x, s, sid), mass: massText(s) }); // prettier-ignore
    }
    const sp = sprossenReihe(worte);
    for (const s of sp) posten.push({ wirklich: gegenstandWirklich(s.richter), punkt: `V-${s.leiter}-S${s.n}`, id: null, von: REIHE_VON.vorlauf, sprosse: `${s.leiter}#${s.n}`, buch: "", frei: true, was: `Quelle mit Zahl für: ${s.richter}`, mass: massText(s) }); // prettier-ignore
    const r = { neu: 0, gefallen: 0, belegt: 0, kein: 0, posten: [] };
    const traeger = new Set();
    const vonSprosse = new Map();
    let rang = REIHE_RANG.vorlauf;
    for (const p of posten) {
        const q = { punkt: p.punkt, id: p.id, frei: p.frei, sprosse: p.sprosse, vorher: false, traeger: null };
        if (!p.wirklich.ja) {
            // kein Posten für Grok: keine Bestellung, kein rotes Zeichen; die abgeleitete offene Zeile fällt mit Grund
            for (const z of zeilen.filter((y) => y.stand === "offen" && abgeleitet(y) && y.punkt === p.punkt))
                (z.stand = `gestrichen: kein Gegenstand der Wirklichkeit — ${p.wirklich.grund}`), r.gefallen++, r.kein++;
            continue;
        }
        r.posten.push(q);
        if (p.sprosse && vonSprosse.has(p.sprosse)) {
            q.traeger = vonSprosse.get(p.sprosse);
            q.vorher = !!(q.traeger && q.traeger.vorher);
            continue;
        }
        rang++;
        const kand = zeilen.filter((z) => lebt(z) && (z.punkt === p.punkt || (p.sprosse && z.sprosse === p.sprosse)));
        let z = kand.find((x) => x.punkt === p.punkt) || kand.find((x) => !abgeleitet(x)) || kand[0] || null;

        const ordner = p.sprosse ? belegt(p.sprosse.split("#")[0]) : null;
        q.vorher = !!z || !!ordner; // ein Ordner, der die Leiter genau richtet, IST die Lieferung
        if (!z && p.frei && !ordner) {
            z = { rang, punkt: p.punkt, stand: "offen", buch: p.buch, sprosse: p.sprosse, was: p.was, mass: p.mass, von: p.von, seit: jetzt, lieferung: "" }; // prettier-ignore
            zeilen.push(z);
            r.neu++;
        } else if (z && abgeleitet(z) && z.stand === "offen") {
            Object.assign(z, { rang, was: p.was, mass: p.mass, buch: z.buch || p.buch });
            if (ordner) Object.assign(z, { stand: "belegt", lieferung: ordner }), r.belegt++;
        }
        if (!z && ordner) q.belegt = ordner;
        if (z) traeger.add(z);
        q.traeger = z ? { punkt: z.punkt, stand: z.stand, vorher: q.vorher } : q.belegt ? { punkt: null, stand: "belegt", lieferung: ordner, vorher: true } : null; // prettier-ignore
        if (p.sprosse && q.traeger) vonSprosse.set(p.sprosse, q.traeger); // die gehaltene Zeile ohne Bestellung lässt ihre Sprosse frei
    }
    for (const z of zeilen) {
        if (z.stand !== "offen" || !abgeleitet(z) || traeger.has(z)) continue;
        if (z.von === REIHE_VON.vorlauf && !sp.length) continue;
        if (z.von === REIHE_VON.schlange && !schlangeLas) continue;
        const doppelt = zeilen.find((x) => x !== z && traeger.has(x) && z.sprosse && x.sprosse === z.sprosse);
        z.stand = `gestrichen: ${doppelt ? `doppelt zu ${doppelt.punkt}` : z.von === REIHE_VON.vorlauf ? "die Sprosse ist nicht mehr die nächste" : "die Zeile steht nicht mehr in der Schlange"}`; // prettier-ignore
        r.gefallen++;
    }
    return r;
}
// offene Bestellungen ohne Bezug: eine abgeleitete Zeile, die keinen Posten trägt (die Hand hat ihren Bezug im Namen)
const ohneBezug = (zeilen, r) => {
    const t = new Set(r.posten.map((p) => p.traeger && p.traeger.punkt).filter(Boolean));
    return zeilen.filter((z) => z.stand === "offen" && (z.von === REIHE_VON.schlange || z.von === REIHE_VON.vorlauf) && !t.has(z.punkt)).length; // prettier-ignore
};
function worteLesen(root) {
    try {
        return JSON.parse(execFileSync("git", ["-C", root, "show", "origin/punkte-maschine:plan/worte.json"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], windowsHide: true, maxBuffer: 64 * 2 ** 20 })); // prettier-ignore
    } catch {
        return null;
    }
}
const belegtVon = (root) => {
    const reihen = referenzReihen(root);
    return (leiter) => (ordnerFuerLeitern(root, [leiter], [], reihen).find((x) => x.genau) || {}).ordner || null;
};
// die Reihe frisch: schließen, was Lieferungen deckten, dann die Funktion des Backlogs; `o.repo` der Klon für git (die Brücke rechnet in
// einem Wegwerf-Baum), `o.schlange`/`o.worte` übersteuern die Quellen (Selbsttest). → { zeilen, geschlossen, neu, gefallen, belegt, vorher, nachher }
function reiheFrisch(root, o = {}) {
    const repo = o.repo || root;
    const zeilen = reiheLesen(root);
    const geschlossen = reiheSchliessen(root, zeilen);
    const worte = o.worte === false ? null : o.worte || worteLesen(repo);
    let schlange = o.schlange;
    if (schlange === undefined)
        try {
            schlange = require("./brief.cjs").schlangeHier(repo, { ohneGrok: true });
        } catch {
            schlange = null;
        }
    const probe = zeilen.map((z) => ({ ...z }));
    const r0 = reiheAusBacklog(probe, { schlange, worte, belegt: belegtVon(root) });
    const vorher = { schlangeMit: r0.posten.filter((p) => p.id && p.frei && p.vorher).length, schlangeFrei: r0.posten.filter((p) => p.id && p.frei).length, ohneBezug: ohneBezug(zeilen, r0) }; // prettier-ignore
    const r = reiheAusBacklog(zeilen, { schlange, worte, belegt: belegtVon(root) });
    const nachher = { schlangeMit: r.posten.filter((p) => p.id && p.frei && p.traeger).length, schlangeFrei: vorher.schlangeFrei, ohneBezug: ohneBezug(zeilen, r), sprossen: r.posten.filter((p) => !p.id).length, sprossenMit: r.posten.filter((p) => !p.id && p.traeger).length }; // prettier-ignore
    reiheSchreiben(root, zeilen, { repo, puls: o.puls });
    return { zeilen, geschlossen, neu: r.neu, gefallen: r.gefallen, belegt: r.belegt, vorher, nachher, posten: r.posten };
}
function bestelle(root, was, f = {}) {
    if (!String(was || "").trim()) throw new Absage('referenz bestelle: was fehlt — `referenz bestelle "<was, mit Pose>" --mass "<die Zahl, die fehlt>"`');
    if (!f.mass) throw new Absage("referenz bestelle: --mass fehlt — die EINE Zahl mit Einheit, die das Foto oder die Tafel belegen soll");
    const w = gegenstandWirklich(`${was}; ${f.mass}`, { streng: false });
    if (!w.ja) throw new Absage(`referenz bestelle: „${String(was).slice(0, 80)}“ ${w.grund} — Grok liefert Bildkarten und Messtafeln der Wirklichkeit, nie ein Maß des Programms; das misst der Macher selbst`); // prettier-ignore
    const zeilen = reiheLesen(root);
    const nr = Math.max(0, ...zeilen.map((z) => Number((/^(\d+)/.exec(z.punkt) || [])[1] || 0))) + 1;
    const offen = zeilen.filter((z) => z.stand === "offen");
    const rang = f.vor ? Math.min(REIHE_RANG.einschub + 1, ...offen.map((z) => z.rang)) - 1 : Math.max(REIHE_RANG.macher, ...offen.filter((z) => z.rang < REIHE_RANG.vorlauf).map((z) => z.rang)) + 1; // prettier-ignore
    const z = { rang, punkt: String(nr), stand: "offen", buch: f.buch || "", sprosse: f.sprosse || "", was: String(was).trim(), mass: f.mass, von: `${f.von || "unbenannt"}${f.vor ? " (Einschub)" : ""}`, seit: lokal(), lieferung: "" }; // prettier-ignore
    zeilen.push(z);
    reiheSchreiben(root, zeilen, { puls: f.puls });
    return { ...z, oben: zeilen.findIndex((x) => x === z) + 1 };
}
function streiche(root, punkt, grund, o = {}) {
    if (!grund) throw new Absage("referenz streiche: --grund fehlt — gestrichen wird nur offen, beim Namen, mit Grund");
    const zeilen = reiheLesen(root);
    const z = zeilen.find((x) => x.punkt === punkt);
    if (!z) throw new Absage(`referenz streiche: kein Punkt ${punkt} in der Reihe`);
    z.stand = `gestrichen: ${grund}`;
    reiheSchreiben(root, zeilen, { puls: o.puls });
    return z;
}
// DIE ANTWORT HEREIN (recherche1; Schöpfer 8.12. ≈ 22:3x „eine Schnittstelle“): die Wache des Geräts (scripts/werkbank.cjs `werkSchlange`,
// je WERK_SCHLANGE_MS) sieht im Eingang einen Ordner, den die Linie nicht kennt (LIEFERUNGEN.csv an origin/welt, jünger als
// EINHOLEN.tage) — `bruecke` läuft ohne Hand in einem Wegwerf-Baum aus origin/welt:referenz (der Arbeitsbaum der Wache bleibt unberührt),
// mit ihrer Gegenprobe (Lizenz ohne NC/ND je Zeile, sha256 gegen SHA256SUMS, kein Skript ausgeführt noch übernommen), dann die Reihe frisch
// und EIN Kopf über einen Wegwerf-Index auf `welt` (nur referenz/, er lädt keine Welt). Das Ergebnis und jede neue Fassung von
// `antwort/WORT.md` gehen als `WORT von grok` mit Stoß an den Koordinator des Geräts. Bis 8.12. lagen 31 Lieferungen 50 h ungebrückt.
const EINHOLEN = Object.freeze({ tage: 7, wortMax: 600, versuche: 3 });
const GROK_STAND = path.join(os.homedir(), ".anazh-werk-grok.json");
function grokStandLesen(datei = GROK_STAND) {
    try {
        return JSON.parse(fs.readFileSync(datei, "utf8"));
    } catch {
        return {};
    }
}
function wortGrok(text, o = {}) {
    if (o.still) return null;
    const W = require("./wort.cjs");
    const g = W.geraetHier();
    const w = W.wortNeu({ von: "grok", geraet: g, an: [`koordinator@${g}`], text: String(text).slice(0, EINHOLEN.wortMax), stoss: true }, Date.now()); // prettier-ignore
    W.wortAnhaengen([{ w }]);
    return w;
}
function einholen(repo, o = {}) {
    const s = o.eingang ? { eingang: o.eingang } : standLesen() || {};
    if (!s.eingang || !fs.existsSync(s.eingang)) return { ohne: "kein Eingang an diesem Gerät" };
    const gs = o.grokStand || GROK_STAND;
    const G = grokStandLesen(gs);
    const r = { gebrueckt: [], abgewiesen: [], wort: null, kopf: null, punkte: [] };
    const git = (args, env) => execFileSync("git", ["-C", repo, ...args], { encoding: "utf8", windowsHide: true, maxBuffer: 1 << 27, stdio: ["pipe", "pipe", "pipe"], env: { ...process.env, ...(env || {}) } }); // prettier-ignore
    // (1) sein freies Wort
    const wd = path.join(s.eingang, "WORT.md");
    if (fs.existsSync(wd)) {
        const t = fs.readFileSync(wd, "utf8").trim();
        const h = sha256(Buffer.from(t));
        if (t && h !== G.wortSha) {
            G.wortSha = h;
            G.wort = { text: t.slice(0, EINHOLEN.wortMax), um: Date.now() };
            r.wort = G.wort.text;
            wortGrok(t.replace(/\s+/g, " "), o);
        }
    }
    // (2) die neuen Ordner: die Linie kennt sie nicht
    const linie = o.linie || "origin/welt";
    const bekannt = () => {
        try {
            return new Set(csvTafel("LIEFERUNGEN.csv", git(["show", `${linie}:referenz/LIEFERUNGEN.csv`])).slice(1).map((x) => x.felder[0]));
        } catch {
            return new Set();
        }
    };
    const jetzt = Date.now();
    const neu = (k) => fs.readdirSync(s.eingang, { withFileTypes: true }).filter((e) => e.isDirectory() && !/^[_.]/.test(e.name) && !k.has(e.name) && (!o.nur || o.nur.includes(e.name)) && !(G.abgewiesen || {})[e.name] && jetzt - fs.statSync(path.join(s.eingang, e.name)).mtimeMs < EINHOLEN.tage * 864e5).map((e) => e.name).sort(); // prettier-ignore
    let kand = neu(bekannt());
    if (kand.length && o.holen !== false) {
        try {
            git(["fetch", "-q", "origin", "welt", "main"]);
        } catch {}
        kand = neu(bekannt());
    }
    for (let versuch = 1; kand.length && versuch <= EINHOLEN.versuche && !r.kopf; versuch++) {
        const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "referenz-einholen-"));
        try {
            const env = { GIT_INDEX_FILE: path.join(tmp, "index") };
            const basis = git(["rev-parse", linie]).trim();
            git(["read-tree", `${basis}:referenz`], env);
            git(["checkout-index", "-a", "-f", `--prefix=${path.join(tmp, "baum", "referenz").replace(/\\/g, "/")}/`], env);
            const baum = path.join(tmp, "baum");
            const vor = new Map(reiheLesen(baum).map((z) => [z.punkt, z.stand]));
            r.gebrueckt = [];
            r.abgewiesen = [];
            for (const name of kand)
                try {
                    const b = bruecke(baum, path.join(s.eingang, name), { repo, ort: o.ort });
                    r.gebrueckt.push({ name, zeilen: b.zeilen, texte: b.texte, bilder: b.bilder, unfrei: b.unfrei.length, anders: b.summen.anders.length + b.index.anders.length, skripte: b.skripte.length }); // prettier-ignore
                } catch (e) {
                    r.abgewiesen.push({ name, grund: String((e && e.message) || e).split("\n")[0].slice(0, 200) });
                }
            const f = reiheFrisch(baum, { repo, puls: o.puls === false ? false : s.eingang, schlange: o.schlange, worte: o.worte });
            r.punkte = f.zeilen.filter((z) => z.stand === "gebrückt" && vor.get(z.punkt) === "offen").map((z) => z.punkt);
            // der Kopf: jede Datei des Wegwerf-Baums in einen Index aus der Basis, ein Baum, ein Commit, ein Schub
            const env2 = { GIT_INDEX_FILE: path.join(tmp, "index2") };
            git(["read-tree", basis], env2);
            const dateien = [];
            const lauf = (d) => {
                for (const e of fs.readdirSync(d, { withFileTypes: true })) (e.isDirectory() ? lauf : (p) => dateien.push(p))(path.join(d, e.name));
            };
            lauf(path.join(baum, "referenz"));
            const shas = execFileSync("git", ["-C", repo, "hash-object", "-w", "--stdin-paths"], { input: dateien.join("\n") + "\n", encoding: "utf8", windowsHide: true, maxBuffer: 1 << 27, stdio: ["pipe", "pipe", "pipe"] }).trim().split(/\r?\n/); // prettier-ignore
            const info = dateien.map((p, i) => `100644 ${shas[i]}\t${path.relative(baum, p).replace(/\\/g, "/")}`).join("\n") + "\n";
            execFileSync("git", ["-C", repo, "update-index", "--index-info"], { input: info, env: { ...process.env, ...env2 }, windowsHide: true }); // prettier-ignore
            const t = git(["write-tree"], env2).trim();
            if (t === git(["rev-parse", `${basis}^{tree}`]).trim()) break;
            const zeilen = r.gebrueckt.reduce((a, x) => a + x.zeilen, 0);
            const unfrei = r.gebrueckt.reduce((a, x) => a + x.unfrei, 0);
            const msg = `referenz: die Wache brückt ${r.gebrueckt.length} Lieferungen von Grok ohne Hand · Punkte der Reihe offen → gebrückt ${r.punkte.length}, Zeilen ${zeilen}, NC/ND ${unfrei}\n\n${r.gebrueckt.map((x) => `- ${x.name}: ${x.zeilen} Zeilen, ${x.texte} Texte, ${x.bilder} Bilder, NC/ND ${x.unfrei}, Summen anders ${x.anders}, Skripte nicht übernommen ${x.skripte}`).join("\n")}${r.abgewiesen.length ? `\n${r.abgewiesen.map((x) => `- ABGEWIESEN ${x.name}: ${x.grund}`).join("\n")}` : ""}\n\nGeschlossen: ${r.punkte.join(" · ") || "—"}\n`; // prettier-ignore
            const c = execFileSync("git", ["-C", repo, "commit-tree", t, "-p", basis, "-F", "-"], { input: msg, encoding: "utf8", windowsHide: true }).trim(); // prettier-ignore
            if (o.schieben === false) r.kopf = c;
            else
                try {
                    git(["push", "-q", "origin", `${c}:refs/heads/welt`]);
                    r.kopf = c;
                    try {
                        git(["push", "-q", "origin", `${c}:refs/heads/main`]);
                    } catch {}
                    try {
                        git(["fetch", "-q", "origin", "welt", "main"]);
                    } catch {}
                } catch {
                    try {
                        git(["fetch", "-q", "origin", "welt", "main"]);
                    } catch {}
                    kand = neu(bekannt());
                }
        } finally {
            fs.rmSync(tmp, { recursive: true, force: true });
        }
    }
    for (const x of r.abgewiesen) (G.abgewiesen || (G.abgewiesen = {}))[x.name] = { grund: x.grund, um: jetzt };
    if (r.kopf || r.abgewiesen.length) {
        const zeilen = r.gebrueckt.reduce((a, x) => a + x.zeilen, 0);
        const unfrei = r.gebrueckt.reduce((a, x) => a + x.unfrei, 0);
        const text = `Lieferung ${r.gebrueckt.map((x) => x.name).slice(0, 6).join(", ")}${r.gebrueckt.length > 6 ? ` (+${r.gebrueckt.length - 6})` : ""}: ${zeilen} Foto-Zeilen, ${r.gebrueckt.reduce((a, x) => a + x.texte, 0)} Texte, ${unfrei} NC/ND, Punkte ${r.punkte.length ? r.punkte.slice(0, 6).join(", ") + (r.punkte.length > 6 ? ` (+${r.punkte.length - 6})` : "") : "keine"} geschlossen${r.kopf ? ` · Kopf ${r.kopf.slice(0, 8)} ${o.schieben === false ? "gebaut, nicht geschoben (trocken)" : "an welt"}` : ""}${r.abgewiesen.length ? ` · ABGEWIESEN ${r.abgewiesen.map((x) => `${x.name}: ${x.grund}`).join("; ")}` : ""}`; // prettier-ignore
        wortGrok(text, o);
        G.letzte = { namen: r.gebrueckt.map((x) => x.name), um: jetzt, text, kopf: r.kopf };
    }
    if (r.kopf) delete G.fehler;
    if (r.wort || r.kopf || r.abgewiesen.length) fs.writeFileSync(gs, JSON.stringify(G, null, 1));
    return r;
}
// DER ANSTOSS DER WACHE (rein bis auf das Lesen, ≈ 0,1 s): ist im Eingang etwas fällig — ein Ordner, den die Linie nicht kennt, oder eine
// neue Fassung von WORT.md —, startet die Wache EIN Kind `node scripts/lib/referenz.cjs einholen` (Brücke, Fetch und Schub dauern
// 10–30 s; die Wache wartet nie darauf, ein zweites Kind entsteht nicht, solange das erste lebt). Sein Log: artifacts/werkbank/einholen.log
let einholenKind = null;
function einholenFaellig(repo, o = {}) {
    const s = o.eingang ? { eingang: o.eingang } : standLesen() || {};
    if (!s.eingang || !fs.existsSync(s.eingang)) return null;
    const G = grokStandLesen(o.grokStand);
    const wd = path.join(s.eingang, "WORT.md");
    const wort = fs.existsSync(wd) && sha256(Buffer.from(fs.readFileSync(wd, "utf8").trim())) !== G.wortSha;
    let bekannt = new Set();
    try {
        bekannt = new Set(csvTafel("LIEFERUNGEN.csv", execFileSync("git", ["-C", repo, "show", "origin/welt:referenz/LIEFERUNGEN.csv"], { encoding: "utf8", windowsHide: true, stdio: ["ignore", "pipe", "ignore"] })).slice(1).map((x) => x.felder[0])); // prettier-ignore
    } catch {}
    const jetzt = Date.now();
    const kand = fs.readdirSync(s.eingang, { withFileTypes: true }).filter((e) => e.isDirectory() && !/^[_.]/.test(e.name) && !bekannt.has(e.name) && !(G.abgewiesen || {})[e.name] && jetzt - fs.statSync(path.join(s.eingang, e.name)).mtimeMs < EINHOLEN.tage * 864e5).map((e) => e.name); // prettier-ignore
    return wort || kand.length ? { wort, kand } : null;
}
function einholenAnstossen(repo) {
    if (einholenKind && einholenKind.exitCode === null) return { laeuft: einholenKind.pid };
    const f = einholenFaellig(repo);
    if (!f) return null;
    const log = path.join(repo, "artifacts", "werkbank", "einholen.log");
    fs.mkdirSync(path.dirname(log), { recursive: true });
    const fd = fs.openSync(log, "a");
    fs.writeSync(fd, `\n${lokal()} fällig: ${f.kand.length} Ordner${f.wort ? " und WORT.md" : ""}\n`);
    einholenKind = require("child_process").spawn(process.execPath, [__filename, "einholen"], { cwd: repo, stdio: ["ignore", fd, fd], windowsHide: true }); // prettier-ignore
    fs.closeSync(fd);
    return { gestartet: einholenKind.pid, ...f };
}
// DER BLOCK „GROK“ DER WERKSTATT (recherche1): was Grok an der Linie liest, seine letzte Lieferung, sein letztes Wort und je Zeile der
// Schlange ein Zeichen — ● liegt (gebrückt oder ein Ordner richtet die Sprosse) · ○ bestellt · ✕ frei und ohne Bestellung an der Linie (rot)
// · – gehalten ohne Bestellung. (liest die Reihe des Baums, rechnet die Funktion auf einer Kopie) → { offen, geliefert, …, je: { A3: "●" } }
const GROK_ZEICHEN = Object.freeze({ liegt: "●", bestellt: "○", fehlt: "✕", gehalten: "–" });
function grokBlock(root, S, worte, o = {}) {
    const zeilen = reiheLesen(root);
    const lief = csvObjekte(path.join(root, "referenz", "LIEFERUNGEN.csv"));
    const r = reiheAusBacklog(zeilen.map((z) => ({ ...z })), { schlange: S, worte, belegt: belegtVon(root) });
    const zeichen = (q) => (q.traeger && q.vorher ? (q.traeger.stand === "offen" ? GROK_ZEICHEN.bestellt : GROK_ZEICHEN.liegt) : q.frei ? GROK_ZEICHEN.fehlt : GROK_ZEICHEN.gehalten); // prettier-ignore
    const je = {};
    for (const q of r.posten) {
        if (q.id) je[q.id] = zeichen(q);
        else if (q.sprosse) je[q.sprosse] = zeichen(q);
    }
    const um = lief.map((l) => l.geliefert || l.um).filter(Boolean).sort().pop() || null;
    const G = grokStandLesen(o.grokStand);
    const offen = zeilen.filter((z) => z.stand === "offen").sort((a, b) => a.rang - b.rang);
    return {
        offen: offen.length,
        geliefert: zeilen.filter((z) => z.stand === "gebrückt" || z.stand === "belegt").length,
        letzte: um,
        letzteH: um ? +((Date.now() - new Date(um.replace(" ", "T")).getTime()) / 3.6e6).toFixed(1) : null,
        naechste: offen.slice(0, 3).map((z) => ({ punkt: z.punkt, was: z.was.slice(0, 120) })),
        fehlen: r.posten.filter((q) => q.frei && !(q.traeger && q.vorher)).length,
        wort: G.wort ? { text: G.wort.text.slice(0, 200), um: G.wort.um } : null,
        lieferung: G.letzte ? { text: G.letzte.text.slice(0, 200), um: G.letzte.um } : null,
        fehler: G.fehler ? `die Brücke brach ${lokal(G.fehler.um)}: ${G.fehler.text}` : null,
        je,
    };
}
// die Zeilen der Reihe eines Buchs (brief): sein Name, seine Leitern, das letzte Glied jeder Leiter im Text
function reiheDesBuchs(root, { buch = "", leitern = [] } = {}, alle = reiheLesen(root)) {
    const ws = [buch, ...leitern.map((l) => l.split(".").pop())].map((x) => String(x).toLowerCase()).filter((x) => x.length >= 4);
    return alle.filter((z) => z.buch === buch || leitern.some((l) => z.sprosse.startsWith(l + "#")) || ws.some((w) => `${z.was} ${z.punkt}`.toLowerCase().includes(w))); // prettier-ignore
}

// ── der Befehl ──
const optAus = (argv, k) => {
    const i = argv.indexOf(k);
    return i >= 0 ? argv[i + 1] : undefined;
};
// ── DAS BILDPAAR DER GESTALT (leben.pflanzen.arten#1, Wort `herbar_bildpaar_gestalt ≥ 0,7`) ──
// Die Silhouette der Gestalt gegen ihr Foto-Paar: je Baum-Art das Skelett ihrer Bestand-Gestalten 1..V in der Stufe 0
// (foundry-core `skelettDerGestalt` — derselbe Wuchs, den Welt und Studio zeichnen) gibt Kronenbreite ÷ Höhe (phyto-core `kronenSchirm`,
// der EINE Messer des Gesetzes: die Breite über 8 Azimute samt Blatt-Kern) und Höhe ÷ Stamm-⌀ (der Schaft der Silhouette); die Referenz trägt dieselben
// Zahlen als Band Q25·Median·Q75 in der Zeile ihres Fotos (`mass`: `gestalt=<art> kronenbreite_hoehe a·b·c hoehe_durchmesser a·b·c`).
// Je Zahl 1 im Band, sonst Nähe zur nächsten Kante (min ÷ max); das Bildpaar-Maß ist das Mittel. Band: Tallo, Jucker et al. 2022
// (Global Change Biology 28:5254, zenodo 6637599, CC BY 4.0), Europa, Höhe ≥ 8 m, ohne Ausreißer — Stieleiche 0,32·0,46·0,63 (n 1 990).
const BILDPAAR = Object.freeze({ soll: 0.7, samenMax: 6, stufe: 0, zahlen: ["kronenbreite_hoehe", "hoehe_durchmesser"] });
function bildpaarBand(mass) {
    const g = /gestalt=([a-z]+)/.exec(String(mass || ""));
    if (!g) return null;
    const band = { art: g[1] };
    for (const k of BILDPAAR.zahlen) {
        const m = new RegExp(k + "\\s+([\\d,.]+)·([\\d,.]+)·([\\d,.]+)").exec(mass);
        if (m) band[k] = m.slice(1, 4).map((x) => Number(x.replace(",", ".")));
    }
    return band;
}
function bildpaarNaehe(wert, band) {
    if (!band || !(wert > 0)) return null;
    const [lo, , hi] = band;
    if (wert >= lo && wert <= hi) return 1;
    const kante = wert < lo ? lo : hi;
    return Math.min(wert, kante) / Math.max(wert, kante);
}
// die Silhouette eines Skeletts: { kronenbreite_hoehe, hoehe_durchmesser }
function bildpaarSilhouette(s, core) {
    const L = s.nodes.leaves;
    const H = Math.max(...s.nodes.segs.map((q) => q.p1[1]), ...L.map((l) => l.pos[1]));
    const B = L.length ? core.kronenSchirm(L, s.P._ls) : 0;
    return { kronenbreite_hoehe: B / H, hoehe_durchmesser: H / (2 * s.nodes.trunkR) };
}
function bildpaar(root, arten = []) {
    const { fadenScope } = require("../lib/welt-boot.cjs");
    const sb = fadenScope(["phyto-core.js", "foundry-core.js"]);
    const P = require("vm").runInContext("PRESETS", sb);
    const gestalten = require("vm").runInContext("__gestaltenArt", sb);
    const baender = new Map();
    for (const z of indexLesen(root)) {
        const b = bildpaarBand(z.mass);
        if (b) baender.set(b.art, { ...b, name: z.name, lizenz: z.lizenz });
    }
    const zeilen = [];
    for (const [id, pre] of Object.entries(P)) {
        if (pre.kind !== "tree" || (pre.ph && pre.ph.tot) || (arten.length && !arten.includes(id))) continue;
        const V = Math.min(BILDPAAR.samenMax, gestalten(id));
        const je = [];
        for (let seed = 1; seed <= V; seed++) je.push(bildpaarSilhouette(sb.skelettDerGestalt(id, seed, BILDPAAR.stufe), sb.__phytoCore));
        const med = (k) => {
            const a = je.map((x) => x[k]).sort((x, y) => x - y);
            return a[Math.floor((a.length - 1) / 2)];
        };
        const ist = Object.fromEntries(BILDPAAR.zahlen.map((k) => [k, med(k)]));
        const band = baender.get(id) || null;
        const naehe = band ? BILDPAAR.zahlen.map((k) => bildpaarNaehe(ist[k], band[k])).filter((x) => x != null) : [];
        const mass = naehe.length ? naehe.reduce((s, x) => s + x, 0) / naehe.length : null;
        zeilen.push({ art: id, V, ist, band, naehe, mass });
    }
    return zeilen;
}

async function referenzBefehl(argv, ctx) {
    const root = ctx.root;
    const pos = argv.filter((x, i) => !x.startsWith("--") && !(i > 0 && argv[i - 1].startsWith("--") && !["--selbsttest", "--vor"].includes(argv[i - 1])));
    const [verb, ...rest] = pos;
    if (argv.includes("--selbsttest")) return ctx.selbsttestEnde(await referenzSelbsttest(), "die Zeile ist der Zeiger: ein Satz über zwei Zeilen liest sich ganz, die Suche verlangt jedes Wort, der Treffer im Speicher steht nur mit passendem sha256 (die veränderte Datei fällt beim Namen), der fehlende kommt per GET von 127.0.0.1 und trägt danach die eigene Abholung, eine NC-Lizenz fällt vor dem ersten Byte, eine Seite statt eines Bilds fällt, `neu` schreibt die Zeile mit sha256 unter 1024 Byte und nie dieselbe URL zweimal, `bruecke` überführt jede Form (auch die 8 Spalten, INDEX_v2 gilt) in die EINE mit sha256, prüft SHA256SUMS am Pfad nach dem Lieferungs-Namen, kopiert die Fotos in den Speicher (die Lieferung bleibt ganz), den Text an die Linie, kein Skript, eine Lieferung, die nur Unfreies nennt, fällt ganz und eine gemischte je Datei, und der Eingang nennt sie danach nicht mehr; über dem Deckel weicht das längst Ungenutzte, die Reihe trägt den Einschub über allem, den Macher hinter dem Bestand, darunter die Funktion des Backlogs (jede freie Schlangen-Zeile und nächste Sprosse genau eine Bestellung, die freie ohne Bestellung rot, das Doppelte und das Alte fallen beim Namen, ein zweiter Lauf ändert nichts), eine Lieferung schließt nur, was vor ihr bestellt war, und ein neuer Ordner im Eingang wird ohne Hand in einem Wegwerf-Baum gebrückt und als EIN Kopf geschoben, sein WORT.md ein Wort"); // prettier-ignore
    if (verb === "ort") {
        if (!rest[0]) {
            const s = standLesen();
            if (!s) return console.log("REFERENZ-SPEICHER: keiner — `referenz ort <ordner> [--eingang <ordner>]`");
            const r = raeumen(s.ort);
            const lo = lieferungenOffen(root);
            return console.log(`REFERENZ-SPEICHER ${s.ort} (Gerät ${s.geraet}) · ${r.dateien} Bilder, ${r.nachherMB} von ${r.deckelMB} MB${r.gewichen.length ? ` · gewichen ${r.gewichen.length}, davon ${r.verlorenMB} MB ohne zweiten Ort (Eingang)` : ""} · Eingang ${s.eingang || "—"}${lo.offen.length ? ` · UNGEBRÜCKT ${lo.offen.map((x) => `${x.name} (${x.stunden} h)`).join(", ")}` : ""}`); // prettier-ignore
        }
        const s = ortSetzen(rest[0], { eingang: optAus(argv, "--eingang") });
        const r = raeumen(s.ort);
        return console.log(`REFERENZ-SPEICHER ${s.ort} · ${r.dateien} Bilder, ${r.nachherMB} von ${r.deckelMB} MB${s.eingang ? ` · Eingang ${s.eingang}` : ""} — der Geräte-Stand ${STAND} nennt ihn jedem Baum dieses Geräts`); // prettier-ignore
    }
    if (verb === "suche") {
        const t0 = Date.now();
        const r = suche(root, rest.join(" "));
        let ort = null;
        try {
            ort = speicherOrt();
        } catch {
            /* ohne Speicher: nur die Zeilen */
        }
        console.log(`SUCHE „${rest.join(" ")}“: ${r.treffer.length} Zeilen in ${r.ordner} Ordnern von ${r.zeilen} (${Date.now() - t0} ms)${ort ? "" : " · dieses Gerät nennt keinen Speicher (`referenz ort <ordner>`)"}`); // prettier-ignore
        for (const { z } of r.treffer.slice(0, Number(optAus(argv, "--n")) || REFERENZ.treffer)) {
            const da = ort && fs.existsSync(path.join(ort, z.ordner, z.datei)) ? "liegt" : lizenzFrei(z.lizenz) ? "holbar" : "nicht frei";
            console.log(`  ${z.name} · ${da} · ${String(z.lizenz).split(/[|;(]/)[0].trim()} · ${String(z.wahrheit).replace(/\s+/g, " ").slice(0, 150)}${z.mass ? ` · MASS ${z.mass}` : ""}`); // prettier-ignore
        }
        if (r.treffer.length) console.log(`  → \`referenz hole <ordner>/<datei>\` · neben dem Werk: \`studio <name> reihe --neben <ordner>/<datei>\``);
        return;
    }
    if (verb === "hole") {
        if (!rest[0]) throw new Absage("referenz hole: <ordner>/<datei> fehlt");
        for (const n of rest[0].split(",")) {
            const r = await hole(root, n);
            console.log(`${r.pfad}\n  ${n} · ${r.wie} · sha256 ${r.sha.slice(0, 16)}…`);
            // (pose2) beim Einlegen trägt die Referenz Licht und Blick — von Hand aus der Zeile, sonst die Funktion ihrer Bytes
            const p = poseZumBild(root, r.sha, fs.readFileSync(r.pfad));
            if (p && p.licht && (!p.licht.fehler || p.licht.unsicher)) console.log(`  LICHT ${p.geschaetzt && p.geschaetzt.licht ? "geschätzt" : "von Hand"} ${poseForm("licht", p.licht)}`); // prettier-ignore
            if (p && p.blick && (!p.blick.fehler || p.blick.unsicher)) console.log(`  BLICK ${p.geschaetzt && p.geschaetzt.blick ? "geschätzt" : "von Hand"} ${poseForm("blick", p.blick)}`); // prettier-ignore
        }
        return;
    }
    // (werkzeug2 A94) DAS GEDÄCHTNIS DES UMRISSES (der Leser: der blinde Beobachter der Epoche, schritt.cjs `epocheFotoVorbilder`):
    // `referenz umriss <ordner>/<datei> <jahr> <zweispur|einspur> <vorbild|zurueck> [x0,y0,x1,y1]` legt eine Zeile, `referenz umriss
    // <ordner>` rechnet jede aus den Bytes neu; `--tafel <png>` legt die Masken (blau) nebeneinander, das Auge prüft jeden Rahmen
    if (verb === "umriss") {
        if (!rest[0]) throw new Absage("referenz umriss: <ordner>[/<datei> <jahr> <zweispur|einspur> <vorbild|zurueck> [x0,y0,x1,y1]] fehlt");
        const S = require("./schritt.cjs"), P = require("./referenz-pose.cjs"); // prettier-ignore
        const [ordner, eine] = rest[0].split("/");
        const gp = path.join(root, "referenz/anker", ordner, "UMRISS.json");
        const G = fs.existsSync(gp) ? JSON.parse(fs.readFileSync(gp, "utf8")) : {};
        if (eine) {
            const jahr = Number(rest[1]);
            if (!Number.isFinite(jahr) || !/^(zweispur|einspur)$/.test(rest[2]) || !/^(vorbild|zurueck)$/.test(rest[3])) throw new Absage(`referenz umriss ${rest[0]}: Jahr, Bauart (zweispur|einspur) und Rolle (vorbild|zurueck) fehlen`); // prettier-ignore
            const rahmen = rest[4] ? rest[4].split(",").map(Number) : [0, 0, 1, 1];
            if (rahmen.length !== 4 || !rahmen.every((v) => v >= 0 && v <= 1)) throw new Absage(`referenz umriss ${rest[0]}: Rahmen "${rest[4]}" — vier Zahlen 0…1 mit Komma, in PowerShell in Anführung`); // prettier-ignore
            G[eine] = { jahr, bauart: rest[2], rolle: rest[3], rahmen };
        }
        const tafel = [], zeilen = []; // prettier-ignore
        for (const [datei, e] of Object.entries(G).sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
            if (eine && datei !== eine && !optAus(argv, "--tafel")) continue;
            const h = await hole(root, `${ordner}/${datei}`);
            const B = P.bildLesen(fs.readFileSync(h.pfad));
            const U = !B.fehlt && S.epocheFotoUmriss(B, e.rahmen);
            if (!U) {
                zeilen.push(`  ${datei}: kein Umriss (${B.fehlt || "leer"})`);
                delete e.m;
                continue;
            }
            Object.assign(e, { sha256: h.sha, m: U.m.map((v) => v.map((x) => Math.round(x * 1e4) / 1e4)) });
            e.amRahmen = Math.round(1000 * U.amRahmen) / 1000;
            zeilen.push(`  ${tafel.length + 1} ${datei.slice(0, 40)} · ${e.jahr} ${e.bauart} ${e.rolle} · Rahmen ${e.rahmen.join(",")} · Maske am Rahmen ${Math.round(100 * U.amRahmen)} %${U.amRahmen > S.EPOCHE_MASKE_MAX ? " KEIN UMRISS (der Rahmen, nicht das Fahrzeug)" : U.amRahmen < S.EPOCHE_MASKE_MIN ? " KEIN UMRISS (Speichen oder Schatten, nicht das Fahrzeug)" : ""} · L/H ${Math.exp(U.m[0][0]).toFixed(2)}`); // prettier-ignore
            tafel.push({ bild: B, himmel: U.maske });
        }
        const sortiert = Object.fromEntries(Object.entries(G).sort((a, b) => (a[0] < b[0] ? -1 : 1)));
        fs.writeFileSync(gp, JSON.stringify(sortiert, null, 1) + "\n");
        if (optAus(argv, "--tafel")) fs.writeFileSync(optAus(argv, "--tafel"), P.tafelPng(tafel, { spalten: 6, zelle: 200 }));
        return console.log(`UMRISS ${ordner}: ${Object.keys(G).length} Zeilen im Gedächtnis (${path.relative(root, gp).replace(/\\/g, "/")})\n${zeilen.join("\n")}`); // prettier-ignore
    }
    if (verb === "neu") {
        const r = await neu(root, rest[0], rest[1], { lizenz: optAus(argv, "--lizenz"), mass: optAus(argv, "--mass"), beleg: optAus(argv, "--beleg"), wahrheit: optAus(argv, "--wahrheit"), licht: optAus(argv, "--licht"), blick: optAus(argv, "--blick") }); // prettier-ignore
        return console.log(`NEU ${r.name} · sha256 ${r.sha.slice(0, 16)}… · Bild ${r.pfad}\n  Zeile in ${path.relative(root, r.index).replace(/\\/g, "/")} (${Buffer.byteLength(r.zeile)} Byte) — sie landet mit deinem Kopf`); // prettier-ignore
    }
    if (verb === "aufnahme") {
        if (!rest[0]) throw new Absage("referenz aufnahme: <ordner>[/<datei>] fehlt — holt Ort und Tag der Kamera aus Commons ins INDEX (Spalte aufnahme)"); // prettier-ignore
        const a = await aufnahmenHolen(root, rest[0], { neu: argv.includes("--neu") });
        return console.log(`AUFNAHME ${rest[0]}: ${a.gefragt} gefragt · ${a.mitSonne} mit Ort und Tag · ${a.ohne} ohne Sonne · ${a.rufe} Netzrufe\n${a.zeilen.slice(0, 12).map((z) => "  " + z).join("\n")}`); // prettier-ignore
    }
    if (verb === "pose") {
        if (!rest[0]) throw new Absage('referenz pose: <ordner>/<datei> fehlt — `referenz pose <ordner>/<datei> --licht "az … el … sonne — …" --blick "az … el … — …"`'); // prettier-ignore
        if (optAus(argv, "--licht") || optAus(argv, "--blick")) {
            const r = poseSetzen(root, rest[0], { licht: optAus(argv, "--licht"), blick: optAus(argv, "--blick") });
            console.log(`POSE gesetzt in ${path.relative(root, r.index).replace(/\\/g, "/")} (${Buffer.byteLength(r.zeile)} Byte) — jede \`studio <name> reihe --neben ${rest[0]}\` stellt Werk, Kamera und Sonne danach`); // prettier-ignore
        }
        const z = indexLesen(root).find((x) => x.name === rest[0]);
        if (!z) throw new Absage(`referenz pose: ${rest[0]} steht in keinem INDEX`);
        const h = poseVon(z);
        const [e] = posenRechnen(root, [z]);
        const t = (k, v, wer) => (!v ? `${k.toUpperCase()} ${wer} —` : v.fehler ? `${k.toUpperCase()} ${wer} FEHLER ${v.fehler}` : `${k.toUpperCase()} ${wer} ${poseForm(k, v)}`); // prettier-ignore
        return console.log(`POSE ${rest[0]}\n  ${t("licht", h.licht, "von Hand")}\n  ${t("blick", h.blick, "von Hand")}${e.fehlt ? `\n  GESCHÄTZT — ${e.fehlt}` : `\n  ${t("licht", e.licht, "geschätzt")}\n  ${t("blick", e.blick, "geschätzt")}${argv.includes("--spur") ? `\n  SPUR ${JSON.stringify(e.spur)}` : ""}`}`); // prettier-ignore
    }
    if (verb === "posen") return posenBefehl(root, rest, argv);
    if (verb === "reihe") {
        const r = reiheFrisch(root, { puls: true });
        const offen = r.zeilen.filter((z) => z.stand === "offen");
        const n = (s) => r.zeilen.filter((z) => z.stand === s).length;
        console.log(`REIHE referenz/REIHE.csv = f(Schlange, nächste Sprossen): ${r.zeilen.length} Zeilen · offen ${offen.length} · gebrückt ${n("gebrückt")} · belegt ${n("belegt")} · gestrichen ${r.zeilen.filter((z) => z.stand.startsWith("gestrichen")).length} · eben geschlossen ${r.geschlossen} · neu ${r.neu}, belegt ${r.belegt}, gefallen ${r.gefallen}`); // prettier-ignore
        console.log(`  Schlange-Zeilen (frei) mit Bestellung ${r.vorher.schlangeMit} → ${r.nachher.schlangeMit} von ${r.nachher.schlangeFrei} · offen ohne Bezug ${r.vorher.ohneBezug} → ${r.nachher.ohneBezug} · nächste Sprossen mit Träger ${r.nachher.sprossenMit} von ${r.nachher.sprossen}${(standLesen() || {}).eingang ? ` · PULS ${path.join(path.dirname(standLesen().eingang), "PULS.md")}` : ""}`); // prettier-ignore
        for (const z of offen.slice(0, Number(optAus(argv, "--n")) || 10)) console.log(`  ${z.rang} · ${z.punkt} · ${z.was.slice(0, 110)}${z.mass ? ` · MASS ${z.mass.slice(0, 60)}` : ""} · ${z.von}`); // prettier-ignore
        return;
    }
    if (verb === "einholen") {
        const t0 = Date.now();
        const r = einholen(root, { schieben: !argv.includes("--trocken"), nur: optAus(argv, "--nur") ? optAus(argv, "--nur").split(",") : null });
        if (r.ohne) return console.log(`EINHOLEN: ${r.ohne}`);
        console.log(`EINHOLEN ${Date.now() - t0} ms · gebrückt ${r.gebrueckt.length}${r.gebrueckt.length ? ` (${r.gebrueckt.map((x) => `${x.name} ${x.zeilen} Zeilen, NC/ND ${x.unfrei}`).join(" · ")})` : ""} · Punkte geschlossen ${r.punkte.length}${r.punkte.length ? ` (${r.punkte.slice(0, 8).join(", ")})` : ""} · abgewiesen ${r.abgewiesen.length}${r.abgewiesen.length ? ` (${r.abgewiesen.map((x) => `${x.name}: ${x.grund}`).join("; ")})` : ""}${r.wort ? ` · WORT von grok: ${r.wort.slice(0, 120)}` : ""}${r.kopf ? ` · Kopf ${r.kopf.slice(0, 10)}${argv.includes("--trocken") ? " (trocken, nicht geschoben)" : " an welt"}` : ""}`); // prettier-ignore
        return;
    }
    if (verb === "bestelle") {
        const z = bestelle(root, rest.join(" "), { mass: optAus(argv, "--mass"), buch: optAus(argv, "--buch"), sprosse: optAus(argv, "--sprosse"), vor: argv.includes("--vor"), von: process.env.WERKBANK_AUTOR, puls: true }); // prettier-ignore
        return console.log(`BESTELLT Punkt ${z.punkt} · Rang ${z.rang} (Platz ${z.oben} der Reihe) · ${z.was.slice(0, 100)} · MASS ${z.mass} — die Zeile landet mit deinem Kopf, Grok liest referenz/REIHE.csv von oben`); // prettier-ignore
    }
    if (verb === "karte") {
        const th = rest[0] || "";
        if (!BILDKARTE.themen[th]) throw new Absage(`referenz karte <thema> [--bestelle] — Themen: ${Object.keys(BILDKARTE.themen).join(" · ")}`);
        const neu = argv.includes("--bestelle") ? bildkarteBestellen(root, th, { buch: optAus(argv, "--buch"), von: process.env.WERKBANK_AUTOR, puls: true }) : []; // prettier-ignore
        for (const z of bildkarteText(bildkarte(root, th), reiheLesen(root))) console.log(z);
        if (neu.length) console.log(`BESTELLT ${neu.join(" · ")} — die Zeilen landen mit deinem Kopf, Grok liest sie im PULS`);
        return;
    }
    if (verb === "bildpaar") {
        const t0 = Date.now();
        const z = bildpaar(root, rest);
        const f2 = (x) => (x == null ? "—" : x.toFixed(2).replace(".", ","));
        const unter = z.filter((x) => x.mass == null || x.mass < BILDPAAR.soll);
        console.log(`BILDPAAR je Gestalt (Silhouette des Skeletts, Stufe ${BILDPAAR.stufe}, Gestalten 1..V ≤ ${BILDPAAR.samenMax}, gegen das Band der Foto-Zeile) · Soll ≥ ${f2(BILDPAAR.soll)} · ${z.length - unter.length} von ${z.length} im Soll · ${Date.now() - t0} ms`); // prettier-ignore
        for (const x of z) {
            const teil = BILDPAAR.zahlen.map((k) => `${k} ${f2(x.ist[k])}${x.band && x.band[k] ? ` [${x.band[k].map(f2).join("·")}]` : ""}`).join(" · ");
            console.log(`  ${x.mass == null ? "OFFEN" : x.mass >= BILDPAAR.soll ? "GRÜN " : "ROT  "} ${x.art.padEnd(7)} ${f2(x.mass)} · ${teil}${x.band ? ` · ${x.band.name}` : " · keine Foto-Zeile mit Band (`gestalt=" + x.art + "` im mass)"}`); // prettier-ignore
        }
        if (unter.some((x) => x.mass != null)) process.exitCode = 1;
        return;
    }
    if (verb === "streiche") {
        const z = streiche(root, rest[0], optAus(argv, "--grund"), { puls: true });
        return console.log(`GESTRICHEN Punkt ${z.punkt}: ${z.stand}`);
    }
    if (verb === "bruecke") {
        const r = bruecke(root, rest[0], { puls: true });
        const n = (l) => (l.length ? `${l.length} (${l.slice(0, 3).join(", ")}${l.length > 3 ? " …" : ""})` : "0");
        console.log(`BRÜCKE ${r.lieferung}: ${r.ordner.length} Foto-Ordner · ${r.zeilen} Zeilen · ${r.bilder} Bilder · ${(r.bytes / 2 ** 20).toFixed(1)} MB · ohne Datei ${n(r.ohne)} · unfrei (NC/ND/ohne) ${n(r.unfrei)}`); // prettier-ignore
        console.log(`  Prüfsummen ${r.summen.ok} ok · anders ${n(r.summen.anders)} · fehlt ${n(r.summen.fehlt)} · INDEX: sha256 neu ${r.index.gepraegt}, schon ${r.index.schon}, Zeilen neu ${r.index.angehaengt}, anders ${n(r.index.anders)}`); // prettier-ignore
        console.log(`  Text an die Linie ${r.texte} · Fotos in den Speicher kopiert ${r.kopiert} · Lizenz ${r.lizenz}${r.geschlossen != null ? ` · Punkte der Reihe gebrückt ${r.geschlossen}` : ""} · Skripte (Daten, nie ausgeführt, nicht übernommen) ${n(r.skripte)}${r.zuGross.length ? ` · zu groß ${n(r.zuGross)}` : ""} · Speicher ${r.speicher.nachherMB} von ${r.speicher.deckelMB} MB${r.speicher.gewichen.length ? `, gewichen ${r.speicher.gewichen.length}` : ""}`); // prettier-ignore
        if (r.summen.anders.length || r.unfrei.length || r.index.anders.length) process.exitCode = 1;
        return;
    }
    // ohne (bekannten) Unterbefehl: die Griffe, kein Absturz (Koordinator 6.12.: „ReferenceError: was is not defined“ an dieser Zeile)
    console.log('REFERENZ — die Griffe: suche "<wort>" | hole <ordner>/<datei> | neu <ordner> <url> --lizenz … --mass … --beleg … [--licht … --blick …] | pose <ordner>/<datei> [--licht "az … el … sonne — Grund" --blick "az … el … — Grund"] | bruecke <lieferordner> | einholen [--trocken] [--nur <lieferung,…>] | reihe [--n] | bestelle "<was>" --mass … [--buch …] [--sprosse <leiter>#<n>] [--vor] | bildpaar [<art> …] | streiche <punkt> --grund … | ort [<ordner> --eingang <ordner>] | --selbsttest'); // prettier-ignore
    if (verb) process.exitCode = 1;
}

// ── der Selbsttest: ein Baum, ein Speicher und ein Server an 127.0.0.1 ──
async function referenzSelbsttest() {
    const f = [];
    // (werkzeug2, A26) die Aufnahme: der Titel aus jeder Commons-Form, Ort und Tag aus extmetadata, ohne Ort ein Grund statt einer Sonne
    {
        const t = [commonsTitel("https://commons.wikimedia.org/wiki/File:Meteor_Crater_in_Arizona_(441917596).jpg"), commonsTitel("https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Tswaing%2001.jpg/800px-Tswaing%2001.jpg"), commonsTitel("https://example.org/x.jpg")].join("|"); // prettier-ignore
        const m = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { value: v }]));
        const s = (ext, o = {}) => ({ imageinfo: [{ extmetadata: m(ext), metadata: Object.entries(o.exif || {}).map(([name, value]) => ({ name, value })) }], coordinates: o.coord, categories: (o.kat || []).map((title) => ({ title })) }); // prettier-ignore
        const kOrt = new Map([["Category:Meteor Crater", { b: 35.0272, l: -111.0225 }], ["Category:Arizona", { b: 34.2, l: -111.6 }], ["Category:Utah", { b: 39.3, l: -111.7 }]]); // prettier-ignore
        const k2 = new Map([["Category:Craters of Coconino", ["Category:Meteor Crater"]]]);
        const a = aufnahmeAusCommons(s({ GPSLatitude: "35.028", GPSLongitude: "-111.0237", DateTimeOriginal: "2007-03-25 12:41:09" }));
        const b = aufnahmeAusCommons(s({ DateTimeOriginal: "2010:07:07" }));
        // der Hochlade-Tag in der Beschreibung weicht der Kamera-Uhr, die Lage kommt aus der Kategorie (Meteor 001)
        const c = aufnahmeAusCommons(s({ DateTimeOriginal: "2012-05-01", DateTime: "2012-05-01 10:00:00" }, { exif: { DateTimeOriginal: "2004:07:12 07:20:31" }, kat: ["Category:Meteor Crater", "Category:Arizona"] }), kOrt, k2); // prettier-ignore
        const d = aufnahmeAusCommons(s({ DateTimeOriginal: "2012-05-01" }, { kat: ["Category:Arizona", "Category:Utah"] }), kOrt, k2); // NERV: 5,1° streut
        const e = aufnahmeAusCommons(s({ DateTimeOriginal: "2012-05-01" }, { coord: [{ lat: -4.6, lon: 137.4, globe: "mars" }] }));
        const g = aufnahmeAusCommons(s({ DateTimeOriginal: "uploaded 2019-01-02" }, { exif: { DateTimeDigitized: "2018:12:30 16:05:00" }, kat: ["Category:Craters of Coconino"] }), kOrt, k2); // prettier-ignore
        const h = aufnahmeAusCommons(s({ DateTimeOriginal: "1999-08-11" }, { exif: { DateTimeOriginal: "2015:01:01 00:00:00" }, coord: [{ lat: 35, lon: -111 }] })); // prettier-ignore
        const gilt = [`aufgenommen 2007-03-25 12:41 Ort 1 N 2 E · Uhr EXIF · Ort GPS · ${AUFNAHME_STAND}`, "aufgenommen 2007-03-25 12:41 Ort 35.0280 N 111.0237 W", "aufgenommen 2010-07-07 Ort 1 N 2 E", "ohne Sonne: kein Ort in den Metadaten", ""].map(aufnahmeGilt).join(""); // prettier-ignore
        if (t !== "Meteor Crater in Arizona (441917596).jpg|Tswaing 01.jpg|") f.push(`aufnahme: Titel ${t}`);
        if (a.text !== "aufgenommen 2007-03-25 12:41 Ort 35.0280 N 111.0237 W · Uhr Beschreibung · Ort GPS · c2") f.push(`aufnahme: Meteor GPS „${a.text}“`); // prettier-ignore
        if (!/kein Ort/.test(b.fehlt || "")) f.push(`aufnahme: ohne Ort „${b.fehlt}“`);
        if (!/^aufgenommen 2004-07-12 07:20 Ort 34\.61\d\d N 111\.31\d\d W · Uhr EXIF · Ort Kategorie Meteor Crater, Arizona · c2$/.test(c.text || "")) f.push(`aufnahme: EXIF + Kategorie „${c.text || c.fehlt}“`); // prettier-ignore
        if (!/streut 5\.1°/.test(d.fehlt || "")) f.push(`aufnahme: der Nerv ortStreuung feuert nicht bei Arizona+Utah „${d.text || d.fehlt}“`); // prettier-ignore
        if (!/kein Ort/.test(e.fehlt || "")) f.push(`aufnahme: eine Mars-Lage gab eine Erd-Sonne „${e.text || e.fehlt}“`);
        if (!/^aufgenommen 2018-12-30 16:05 Ort 35\.0272 N 111\.0225 W · Uhr EXIF · Ort Kategorie² Meteor Crater/.test(g.text || "")) f.push(`aufnahme: „uploaded“ + zweite Ebene „${g.text || g.fehlt}“`); // prettier-ignore
        if (!/^aufgenommen 1999-08-11 Ort 35\.0000 N 111\.0000 W · Uhr Beschreibung · Ort Datei/.test(h.text || "")) f.push(`aufnahme: eine falsche Kamera-Uhr schlug die Beschreibung „${h.text || h.fehlt}“`); // prettier-ignore
        if (gilt !== "truetruefalsefalsefalse") f.push(`aufnahme: aufnahmeGilt ${gilt} (Soll c2 · alt mit Uhr gilt · Tag ohne Uhr, ohne Sonne, leer fragen neu)`); // prettier-ignore
    }
    // (platz8, A24a) der Anker teilt mit der Zeile zwei ganze Worte: ein geteiltes Wort („stehend“ ⊃ „stehen“, Porsche) zieht keinen
    // fremden Anker in den Brief; Ordner und MASS mit zwei Worten der Zeile treffen
    {
        const zl = [{ name: "gt-wagen/porsche.jpg", ordner: "gt-wagen", wahrheit: "Porsche stehend am Strassenrand", mass: "" }, { name: "schnee-dach/a.jpg", ordner: "schnee-dach", wahrheit: "Schneelast auf dem Dach", mass: "Schnee 30 cm auf Dachneigung" }]; // prettier-ignore
        const a = ankerFuer(null, "bis diese Läufe stehen, Porsche", { zeilen: zl });
        const b = ankerFuer(null, "Schneelast auf der Dachneigung", { zeilen: zl });
        if (a.length || b.map((x) => x.name).join() !== "schnee-dach/a.jpg") f.push(`ankerFuer: ein Wort zog ${a.map((x) => x.name)} · zwei Worte ${b.map((x) => x.name)}`); // prettier-ignore
    }
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "referenz-selbst-"));
    const root = path.join(tmp, "baum");
    const ort = path.join(tmp, "speicher");
    const ordner = path.join(root, "referenz", "anker", "haus");
    fs.mkdirSync(ordner, { recursive: true });
    const jpg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.from("JFIF-selbsttest-fachwerk")]);
    const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.from("png-selbsttest")]);
    let rufe = 0;
    const server = require("http").createServer((req, res) => {
        rufe++;
        if (req.url.startsWith("/bild.jpg")) return res.end(jpg);
        if (req.url.startsWith("/neu.png")) return res.end(png);
        res.setHeader("content-type", "text/html");
        res.end("<html>Seite</html>");
    });
    await new Promise((r) => server.listen(0, "127.0.0.1", r));
    const base = `http://127.0.0.1:${server.address().port}`;
    try {
        const shaJpg = sha256(jpg);
        fs.writeFileSync(
            path.join(ordner, "INDEX.csv"),
            [
                "datei;url;lizenz;wahrheit;beleg;status",
                `001_fachwerk.jpg;${base}/bild.jpg;CC BY-SA 4.0;"Fachwerkhaus; Baujahr 1612";Wikidata P571;ok`,
                `002_seite.jpg;${base}/seite;CC0;"Satz über
zwei Zeilen";Museum;ok`,
                `003_nc.jpg;${base}/bild.jpg;CC BY-NC 2.0;Fachwerk unfrei;x;ok`,
                `004_fehlt.jpg;${base}/bild.jpg;Public domain;Speicher fehlt;x;ok`,
            ].join("\n") + "\n"
        );
        const roh0 = fs.readFileSync(path.join(ordner, "INDEX.csv"), "utf8");
        // (1) der Satz über zwei Zeilen
        const z0 = indexLesen(root);
        if (z0.length !== 4 || z0[1].wahrheit !== "Satz über\nzwei Zeilen") f.push(`(1) CSV: ${z0.length} Sätze, „${z0[1] && z0[1].wahrheit}“`);
        // (2) die Suche verlangt jedes Wort
        if (suche(root, "fachwerk 1612").treffer.length !== 1 || suche(root, "fachwerk").treffer.length !== 2 || suche(root, "fachwerk ziegel").treffer.length) f.push("(2) die Suche verlangt nicht jedes Wort"); // prettier-ignore
        // (3) bruecke einer Lieferung, die schon im Speicher liegt (ort/haus): mass;sha256 hängen an, jeder Satz bleibt bis dahin Byte für Byte
        fs.mkdirSync(path.join(ort, "haus"), { recursive: true });
        fs.writeFileSync(path.join(ort, "haus", "001_fachwerk.jpg"), jpg);
        fs.copyFileSync(path.join(ordner, "INDEX.csv"), path.join(ort, "haus", "INDEX.csv"));
        const u = bruecke(root, path.join(ort, "haus"), { ort });
        const roh1 = fs.readFileSync(path.join(ordner, "INDEX.csv"), "utf8");
        const erwartet = roh0.replace("beleg;status\n", "beleg;status;mass;sha256\n").split(";ok\n").join(";ok;;\n").replace(";ok;;\n", `;ok;;${shaJpg}\n`); // prettier-ignore
        if (u.index.gepraegt !== 1 || u.ohne.length !== 2 || u.unfrei.length !== 1 || u.kopiert !== 0 || roh1 !== erwartet) f.push(`(3) bruecke im Speicher: ${JSON.stringify({ g: u.index.gepraegt, o: u.ohne, u: u.unfrei, z: u.kopiert })} · ${JSON.stringify(roh1.slice(0, 300))}`); // prettier-ignore
        // (4) der Treffer mit passendem sha256
        const h1 = await hole(root, "haus/001_fachwerk.jpg", { ort });
        if (!/sha256 der Zeile/.test(h1.wie)) f.push(`(4) Treffer: ${h1.wie}`);
        // (5) die veränderte Datei fällt beim Namen
        fs.writeFileSync(path.join(ort, "haus", "001_fachwerk.jpg"), png);
        const e5 = await hole(root, "haus/001_fachwerk.jpg", { ort }).then(() => "", (e) => e.message);
        if (!/verändert/.test(e5)) f.push(`(5) die veränderte Datei steht: „${e5}“`);
        // (6) der fehlende kommt per GET von 127.0.0.1 und trägt danach die eigene Abholung
        const vor6 = rufe;
        const h6 = await hole(root, "haus/004_fehlt.jpg", { ort });
        const h6b = await hole(root, "haus/004_fehlt.jpg", { ort });
        if (rufe !== vor6 + 1 || !/geholt von 127\.0\.0\.1/.test(h6.wie) || !/eigenen Abholung/.test(h6b.wie) || shaDatei(h6.pfad) !== shaJpg) f.push(`(6) Abruf: ${h6.wie} · ${h6b.wie} · Rufe ${rufe - vor6}`); // prettier-ignore
        // (7) NC fällt vor dem ersten Byte
        const vor7 = rufe;
        const e7 = await hole(root, "haus/003_nc.jpg", { ort }).then(() => "", (e) => e.message);
        if (!/nur PD/.test(e7) || rufe !== vor7) f.push(`(7) NC: „${e7}“, Rufe ${rufe - vor7}`);
        // (8) eine Seite statt eines Bilds fällt
        const e8 = await hole(root, "haus/002_seite.jpg", { ort }).then(() => "", (e) => e.message);
        if (!/kein Bild/.test(e8) || fs.existsSync(path.join(ort, "haus", "002_seite.jpg"))) f.push(`(8) Seite: „${e8}“`);
        // (9) neu: die Zeile mit sha256 unter 1024 Byte, nie dieselbe URL zweimal, nie ohne Maß
        const n9 = await neu(root, "haus", `${base}/neu.png`, { lizenz: "CC0", mass: "Traufhöhe 6,2 m", beleg: "Selbsttest S. 1" }, { ort });
        const z9 = indexLesen(root).find((z) => z.name === n9.name);
        if (!z9 || z9.sha256 !== sha256(png) || z9.mass !== "Traufhöhe 6,2 m" || n9.name !== "haus/005_neu.png" || !fs.existsSync(n9.pfad)) f.push(`(9) neu: ${JSON.stringify(z9)}`); // prettier-ignore
        const e9 = await neu(root, "haus", `${base}/neu.png`, { lizenz: "CC0", mass: "x", beleg: "y" }, { ort }).then(() => "", (e) => e.message);
        if (!/steht schon/.test(e9)) f.push(`(9) dieselbe URL zweimal: „${e9}“`);
        const e9b = await neu(root, "haus", `${base}/bild.jpg`, { lizenz: "CC0", beleg: "y" }, { ort }).then(() => "", (e) => e.message);
        if (!/--mass fehlt/.test(e9b)) f.push(`(9) ohne Maß: „${e9b}“`);
        // (9b) die Pose der Aufnahme: nachgetragen wächst der Kopf um licht · blick, nur ihr Satz ändert sich; ohne Grund, ohne Art fällt sie
        const vor9 = fs.readFileSync(path.join(ordner, "INDEX.csv"), "utf8");
        poseSetzen(root, n9.name, { licht: "az -20 el 50 sonne — Flanke zur Kamera hell", blick: "az 270 el 5 — Front im Bild rechts" });
        const p9 = poseVon(indexLesen(root).find((z) => z.name === n9.name));
        const nach9 = fs.readFileSync(path.join(ordner, "INDEX.csv"), "utf8");
        if (!(p9.licht && p9.licht.az === -20 && p9.licht.el === 50 && p9.licht.art === "sonne" && p9.blick && p9.blick.az === 270 && p9.blick.fov == null)) f.push(`(9b) Pose: ${JSON.stringify(p9)}`); // prettier-ignore
        if (nach9.split("\n")[1] !== vor9.split("\n")[1] || !nach9.split("\n")[0].endsWith(";licht;blick")) f.push("(9b) der Nachtrag änderte fremde Sätze oder den Kopf falsch"); // prettier-ignore
        if ((poseZumBild(root, sha256(png)) || { licht: {} }).licht.az !== -20) f.push("(9b) die Pose zum Bild las sich nicht über sha256");
        for (const [art, t, w] of [["licht", "az 10 el 40 — Grund", /Art/], ["licht", "az 10 el 40 sonne", /Begründung/], ["blick", "el 4 — x", /az fehlt/], ["licht", "az 10 el 95 sonne — x", /el fehlt/]]) {
            let e = "";
            try {
                poseLesen(art, t);
            } catch (x) {
                e = x.message;
            }
            if (!w.test(e)) f.push(`(9b) ${art} „${t}“ fiel nicht beim Namen: „${e}“`);
        }
        // (9c, pose2) die Pose als Funktion der Bytes: „az ?“, Sicherheit und „unsicher“ lesen sich und schreiben sich in der EINEN Form;
        // eine Zeile ohne Pose von Hand trägt die Schätzung aus den Bytes, die Pose von Hand geht vor; die Schätzung prüft sich selbst
        const q9 = poseLesen("blick", "az ? el 3.5 s 0.65 — Horizont");
        if (!(q9.az == null && q9.el === 3.5 && q9.s === 0.65 && !q9.unsicher) || poseForm("blick", q9) !== "az ? el 3.5 s 0.65 — Horizont") f.push(`(9c) Blick mit az ?: ${JSON.stringify(q9)}`); // prettier-ignore
        const q9l = poseLesen("licht", "az ? el ? bedeckt s 0.2 unsicher — grau");
        if (!(q9l.art === "bedeckt" && q9l.unsicher && q9l.az == null)) f.push(`(9c) Licht unsicher: ${JSON.stringify(q9l)}`);
        const g9 = poseZumBild(root, sha256(png), png);
        if (!(g9 && g9.licht.az === -20 && g9.geschaetzt && !g9.geschaetzt.licht)) f.push(`(9c) die Pose von Hand ging der Schätzung nicht vor: ${JSON.stringify(g9 && g9.geschaetzt)}`); // prettier-ignore
        f.push(...require("./referenz-pose.cjs").selbsttest().map((x) => `(9c) Schätzung: ${x}`));
        // (10) die Commons-Seite wird ihre Datei, die Lizenzen lesen sich
        if (abrufUrl("https://commons.wikimedia.org/wiki/File:S%C3%A3o_Bento_(1).JPG") !== `https://commons.wikimedia.org/wiki/Special:FilePath/S%C3%A3o_Bento_(1).JPG?width=${REFERENZ.breite}`) f.push(`(10) Commons: ${abrufUrl("https://commons.wikimedia.org/wiki/File:S%C3%A3o_Bento_(1).JPG")}`); // prettier-ignore
        const frei = ["Public domain (Met Open Access)", "Public domain | autor: USDA / ND State Soil Conservation Committee", "CC0", "CC BY-SA 4.0; Urheber: x", "CC BY 2.0 | autor: y", "PD-old", "Urheber: Everglades NPS, Lizenz: Public domain", "Urheber: タクナワン / Lizenz: CC0", "Huangdan2060 / CC BY-SA 4.0"]; // prettier-ignore
        const unfrei = ["CC BY-NC 2.0", "CC BY-ND 4.0", "", "Copyrighted", "CC BY-NC-SA 3.0", "Urheber: x, Lizenz: CC BY-NC 4.0", "CC0 Fan / CC BY-ND 2.0"]; // prettier-ignore
        const falsch = [...frei.filter((l) => !lizenzFrei(l)), ...unfrei.filter(lizenzFrei)];
        if (falsch.length) f.push(`(10) Lizenz falsch gelesen: ${falsch.join(" · ")}`);
        // (11) die Ordner einer Leiter: genau, sonst die Familie
        fs.writeFileSync(path.join(root, "referenz", "TAFEL.md"), "| `haus` | 5 | 5 ok | Baujahr | mensch.bau.huelle · mensch.stadt.form | — | x |\n| `essen` | 3 | 3 ok | Gericht | mensch.nahrung.hand | — | x |\n"); // prettier-ignore
        const o11 = ordnerFuerLeitern(root, ["mensch.bau.huelle", "mensch.nahrung.flur"]).map((r) => `${r.ordner}:${r.genau}`).join(",");
        if (o11 !== "haus:true,essen:false") f.push(`(11) Ordner der Leitern: ${o11}`);
        // (12) bruecke einer Lieferung in der 8-Spalten-Form: INDEX_v2 gilt, die Prüfsumme liest sich am Pfad nach dem Lieferungs-Namen,
        // das Foto zieht in den Speicher, der Text an die Linie, das Skript nirgends hin; der Eingang nennt sie vorher, danach nicht
        const ein = path.join(tmp, "eingang");
        const lf = path.join(ein, "fotos-x", "12c-bach");
        fs.mkdirSync(lf, { recursive: true });
        fs.writeFileSync(path.join(lf, "01_a.jpg"), jpg);
        fs.writeFileSync(path.join(lf, "KONTAKTBOGEN.jpg"), png);
        fs.writeFileSync(path.join(lf, "SUCHWEG.txt"), "Suchweg");
        fs.writeFileSync(path.join(lf, "INDEX.csv"), "datei;url;lizenz;wahrheit;beleg;status\nalt.jpg;x;CC0;alt;x;ok\n");
        fs.writeFileSync(path.join(lf, "INDEX_v2.csv"), `Datei;Motiv;Ort;Datum;Quelle-URL;Urheber;Lizenz wörtlich;Notiz\n01_a.jpg;Bach über Kies;Hagen;2024;${base}/bild.jpg;Fischer;CC BY-SA 4.0;passend\n02_fehlt.jpg;Furt;Detmold;2024;${base}/bild.jpg;G;CC BY-SA 4.0;passend\n`); // prettier-ignore
        fs.writeFileSync(path.join(ein, "fotos-x", "ANTWORT.md"), "Antwort");
        fs.writeFileSync(path.join(ein, "fotos-x", "pruefe.py"), "print(1)");
        fs.writeFileSync(path.join(ein, "fotos-x", "SHA256SUMS.txt"), `${shaJpg}  /workspace/paket/fotos-x/12c-bach/01_a.jpg\n${sha256(png)}  /workspace/paket/fotos-x/12c-bach/02_fehlt.jpg\n`); // prettier-ignore
        const vor12 = lieferungenOffen(root, { eingang: ein }).offen.map((x) => x.name).join(",");
        const b12 = bruecke(root, path.join(ein, "fotos-x"), { ort });
        const z12 = indexLesen(root).filter((z) => z.ordner === "12c-bach");
        const kopf12 = fs.readFileSync(path.join(root, "referenz", "anker", "12c-bach", "INDEX.csv"), "utf8").split("\n")[0];
        const fehl12 = [
            vor12 !== "fotos-x" && `vorher offen „${vor12}“`,
            kopf12 !== KOPF.join(";") && `Kopf ${kopf12}`,
            (z12.length !== 2 || z12[0].sha256 !== shaJpg || z12[0].lizenz !== "CC BY-SA 4.0 | autor: Fischer" || !/Ort: Hagen/.test(z12[0].wahrheit) || z12[1].sha256) && `Zeilen ${JSON.stringify(z12)}`,
            (b12.zeilen !== 2 || b12.bilder !== 1 || b12.ohne.join() !== "12c-bach/02_fehlt.jpg") && `Zahlen ${b12.zeilen}/${b12.bilder}/${b12.ohne}`,
            (b12.summen.ok !== 1 || b12.summen.fehlt.join() !== "12c-bach/02_fehlt.jpg") && `Summen ${JSON.stringify(b12.summen)}`,
            (!fs.existsSync(path.join(ort, "12c-bach", "01_a.jpg")) || !fs.existsSync(path.join(ort, "12c-bach", "KONTAKTBOGEN.jpg"))) && "das Foto kam nicht in den Speicher",
            (!fs.existsSync(path.join(lf, "01_a.jpg")) || b12.kopiert !== 2) && `die Brücke zog das Foto aus der Lieferung (kopiert ${b12.kopiert}) — sie kopiert, die Lieferung bleibt ganz`, // prettier-ignore
            (!fs.existsSync(path.join(root, "referenz", "anker", "12c-bach", "SUCHWEG.txt")) || !fs.existsSync(path.join(root, "referenz", "lieferung", "fotos-x", "ANTWORT.md"))) && "der Text fehlt an der Linie",
            (b12.skripte.join() !== "pruefe.py" || fs.existsSync(path.join(root, "referenz", "lieferung", "fotos-x", "pruefe.py"))) && "das Skript kam an die Linie",
            lieferungenOffen(root, { eingang: ein }).offen.length && "danach noch offen",
        ].filter(Boolean);
        if (fehl12.length) f.push(`(12) bruecke 8 Spalten: ${fehl12.join(" · ")}`);
        // (12b, A19) die Lizenz je Lieferung und je Datei: eine Lieferung, die nur Unfreies nennt (Tafel CC BY-NC mit ihrer Daten-Datei,
        // ANTWORT „Lizenz: CC BY-NC-SA“, ein Foto-Ordner unter NC), fällt GANZ — kein Text an der Linie, kein Foto im Speicher, die
        // Buchung nennt sie; eine gemischte fällt je Datei (die Daten der NC-Zeile und die Kopie der NC-Seite), die freie Datei kommt
        const l12b = path.join(ein, "p99-nc");
        fs.mkdirSync(path.join(l12b, "daten"), { recursive: true });
        fs.mkdirSync(path.join(l12b, "99-foto"), { recursive: true });
        fs.writeFileSync(path.join(l12b, "tafel_99.csv"), "groesse;wert;lizenz (wörtlich);belegdatei\nsitzhoehe;457 mm;CC BY-NC 4.0;daten/harvard_1day.csv\n");
        fs.writeFileSync(path.join(l12b, "daten", "harvard_1day.csv"), "date;gcc\n2023-05-09;0.41\n");
        fs.writeFileSync(path.join(l12b, "ANTWORT.md"), "# Antwort\n**Lizenz:** CC BY-NC-SA 4.0 (die strengere von zwei Angaben)\n");
        fs.writeFileSync(path.join(l12b, "99-foto", "INDEX.csv"), `${KOPF.join(";")}\na.jpg;u;CC BY-NC 4.0;Wald;b;ok;;\n`);
        fs.writeFileSync(path.join(l12b, "99-foto", "a.jpg"), jpg);
        const l12m = path.join(ein, "p98-mix");
        fs.mkdirSync(path.join(l12m, "daten"), { recursive: true });
        fs.mkdirSync(path.join(l12m, "belege"), { recursive: true });
        fs.writeFileSync(path.join(l12m, "tafel_98.csv"), "groesse;wert;lizenz;belegdatei\nhoehe;6 m;CC BY 4.0;daten/frei.csv\nsitz;45 cm;CC BY-NC 4.0;daten/unfrei.csv | belege/seite.html\n"); // prettier-ignore
        for (const n of ["daten/frei.csv", "daten/unfrei.csv", "belege/seite.html"]) fs.writeFileSync(path.join(l12m, n), "x");
        fs.writeFileSync(path.join(l12m, "belege", "lizenz_woertlich.txt"), "imagery is available for non-commercial scientific purposes");
        let nerv12 = "";
        try {
            const l12p = path.join(tmp, "probe", "p97-nc");
            fs.cpSync(l12b, l12p, { recursive: true });
            fs.renameSync(path.join(l12p, "99-foto"), path.join(l12p, "97-foto"));
            bruecke(root, l12p, { ort, nervProbe: true }); // der Bruch provoziert: die ganz unfreie Lieferung liefe an den Toren vorbei
        } catch (e) {
            nerv12 = String(e.message);
        }
        const b12b = bruecke(root, l12b, { ort });
        const b12m = bruecke(root, l12m, { ort });
        const lief12 = csvObjekte(path.join(root, "referenz", "LIEFERUNGEN.csv"));
        const an = (lief, n) => fs.existsSync(path.join(root, "referenz", "lieferung", lief, ...n.split("/")));
        const fehl12b = [
            (fs.existsSync(path.join(root, "referenz", "lieferung", "p99-nc")) || fs.existsSync(path.join(ankerOrdner(root), "99-foto"))) && "die unfreie Lieferung kam an die Linie (Daten-Datei, ANTWORT oder INDEX)", // prettier-ignore
            fs.existsSync(path.join(ort, "99-foto", "a.jpg")) && "das Foto der unfreien Lieferung kam in den Speicher",
            !/^ganz unfrei: CC BY-NC/.test((lief12.find((l) => l.lieferung === "p99-nc") || {}).lizenz || "") && `die Buchung nennt die unfreie Lieferung nicht: ${JSON.stringify(lief12.find((l) => l.lieferung === "p99-nc"))}`, // prettier-ignore
            (!an("p98-mix", "daten/frei.csv") || !an("p98-mix", "tafel_98.csv")) && "die freie Datei der gemischten Lieferung fehlt",
            (an("p98-mix", "daten/unfrei.csv") || an("p98-mix", "belege/seite.html") || an("p98-mix", "belege/lizenz_woertlich.txt")) && `eine unfreie Datei der gemischten Lieferung kam an die Linie (${b12m.unfrei.join(", ")})`, // prettier-ignore
            (lizenzUnfrei("CC BY 4.0, nicht NC/ND") || !lizenzUnfrei("Creative Commons ‐ CC BY‐NC ‐ Namensnennung ‐ Nicht kommerziell 4.0 / Haas")) && "die Lizenz-Wörter lesen sich falsch (Verneinung, Teil hinter „ / “)", // prettier-ignore
            !fs.existsSync(path.join(l12b, "daten", "harvard_1day.csv")) && "die Brücke löschte in der Lieferung",
            !/^NERV lizenzHaelt .*ganz unfreie Lieferung schriebe/.test(nerv12) && `der Nerv schwieg beim provozierten Bruch: „${nerv12.slice(0, 120)}“`,
        ].filter(Boolean);
        if (fehl12b.length) f.push(`(12b) Lizenz je Lieferung und je Datei: ${fehl12b.join(" · ")} · ${JSON.stringify(b12b.unfrei)}`);
        // (13) der Deckel: über ihm weicht das längst Ungenutzte, das Geschonte nie
        const r13 = raeumen(ort, { deckelMB: 60 / 2 ** 20, schone: ["haus/005_neu.png"] });
        if (!r13.gewichen.length || r13.gewichen.includes("haus/005_neu.png") || !fs.existsSync(path.join(ort, "haus", "005_neu.png")) || r13.nachherMB * 2 ** 20 > 60) f.push(`(13) Deckel: ${JSON.stringify(r13)}`); // prettier-ignore
        // (13b, werkzeug1 A75) der EINE Leser des Fotos: Speicher, dann Eingang, ohne Kopie · ein Schema ist kein Zielbild · ankerFuer nimmt
        // nur, was liegt · der Deckel verdrängt zuerst das im Eingang Doppelte · der Nerv fotoHaelt feuert am provozierten Bruch
        const t13 = fs.mkdtempSync(path.join(os.tmpdir(), "anazh-fotoort-"));
        try {
            const sp = path.join(t13, "sp");
            const ei = path.join(t13, "ein");
            const leg = (d, n, bytes = 40) => { fs.mkdirSync(path.dirname(path.join(d, n)), { recursive: true }); fs.writeFileSync(path.join(d, n), Buffer.alloc(bytes, 7)); }; // prettier-ignore
            leg(sp, "haus/a.jpg");
            leg(ei, "haus/a.jpg");
            leg(ei, "fern/bilder/b.jpg");
            leg(sp, "haus/c.jpg");
            fs.utimesSync(path.join(sp, "haus", "c.jpg"), new Date(2020, 0, 1), new Date(2020, 0, 1));
            const orte = { ort: sp, eingang: ei };
            const o1 = fotoOrt("referenz/anker/haus/a.jpg", { orte });
            const o2 = fotoOrt("fern/bilder/b.jpg", { orte });
            const Z = [
                { ordner: "bergwiese-nebel", datei: "x.jpg", name: "bergwiese-nebel/x.jpg", wahrheit: "", mass: "", beleg: "" },
                { ordner: "bergwiese-webcam", datei: "y.jpg", name: "bergwiese-webcam/y.jpg", wahrheit: "", mass: "", beleg: "" },
            ];
            const a5 = ankerFuer(root, "Webcam Bergwiese Nebel Morgen", { zeilen: Z, n: 1, liegt: (z) => (z.ordner === "bergwiese-webcam" ? { pfad: "/da/y.jpg" } : null) })[0]; // prettier-ignore
            const r6 = raeumen(sp, { deckelMB: 50 / 2 ** 20, eingang: ei });
            const fehl13b = [
                !(o1 && o1.aus === "speicher" && o1.pfad === path.join(sp, "haus", "a.jpg").replace(/\\/g, "/")) && `(1) Speicher zuerst: ${JSON.stringify(o1)}`,
                !(o2 && o2.aus === "eingang" && /\/fern\/bilder\/b\.jpg$/.test(o2.pfad)) && `(2) Eingang mit bilder/…: ${JSON.stringify(o2)}`,
                (fotoOrt("haus/fehlt.jpg", { orte }) || fotoOrt("../haus/a.jpg", { orte }) || fotoOrt("a.jpg", { orte })) && "(3) ein fehlendes oder fremdes Foto fand einen Ort", // prettier-ignore
                !/Schema \(Vektor/.test(zielbildNein({ datei: "001_criss-cross-merge-fix.png", url: "https://commons.wikimedia.org/wiki/Special:FilePath/Criss-cross-merge-fix.svg?width=900", wahrheit: "Drei-Wege-Mischung" }) || "") && "(4a) die gerasterte SVG gilt als Zielbild", // prettier-ignore
                !/Diagramm statt Foto/.test(zielbildNein({ datei: "x.png", url: "https://a/x.png", wahrheit: "Diagramm diffuse Albedo je Oberflaeche" }) || "") && "(4b) das Diagramm gilt als Zielbild", // prettier-ignore
                zielbildNein({ datei: "bilder/rainier_0400PM.jpg", url: "https://commons.wikimedia.org/wiki/File:Air_Web_Cam_Photo.jpg", wahrheit: "Webcam-Bild, Blick vom Paradise Ski Dorm" }) && "(4c) das Webcam-Foto fiel als Schema", // prettier-ignore
                !(a5 && a5.name === "bergwiese-webcam/y.jpg" && a5.ort === "/da/y.jpg") && `(5) ankerFuer nahm, was nicht liegt: ${JSON.stringify(a5)}`,
                !(r6.gewichen.length === 1 && r6.gewichen[0] === "haus/a.jpg" && r6.verlorenMB === 0 && fs.existsSync(path.join(sp, "haus", "c.jpg"))) && `(6) der Deckel verdrängte nicht zuerst das Doppelte: ${JSON.stringify(r6)}`, // prettier-ignore
                !/^NERV fotoHaelt: der Start C1 .*liegt nicht auf dem Gerät/.test(fotoNerv("C1", path.join(t13, "weg.jpg"), { url: "https://a/b.jpg", wahrheit: "Foto" }) || "") && "(7a) der Nerv fotoHaelt schweigt am fehlenden Foto", // prettier-ignore
                !/ist kein Zielbild/.test(fotoNerv("C2", o2.pfad, { url: "https://a/b.svg", wahrheit: "x" }) || "") && "(7b) der Nerv fotoHaelt schweigt am Schema",
                fotoNerv("C3", o2.pfad, { url: "https://a/b.jpg", wahrheit: "Foto der Bergwiese" }) && "(7c) der Nerv fotoHaelt feuert ohne Bruch",
                // (A75) das Motiv: das Dorf am Hudson als FOTO der fremden Atmosphären reißt den Nerv; der Mars-Abend schweigt
                !/kein Motiv der Sprosse: Ordner hudson-dorf/.test(fotoNerv("C4", o2.pfad, { url: "https://a/b.jpg", wahrheit: "Foto", ordner: "hudson-dorf" }, fs.existsSync, ["sprosse-planet.wetter.fremde-atmosphaeren.1"]) || "") && "(7d) der Nerv fotoHaelt schweigt am fremden Motiv", // prettier-ignore
                fotoNerv("C5", o2.pfad, { url: "https://a/b.jpg", wahrheit: "Foto", ordner: "sprosse-planet.wetter.fremde-atmosphaeren.1" }, fs.existsSync, ["sprosse-planet.wetter.fremde-atmosphaeren.1"]) && "(7e) der Nerv fotoHaelt feuert am Motiv der Sprosse", // prettier-ignore
                motivOrdner("planet.wetter.fremde-atmosphaeren S1", ["hudson-dorf", "sprosse-planet.wetter.fremde-atmosphaeren.1", "sprosse-planet.wetter.fremde-atmosphaeren.2"]).join() !== "sprosse-planet.wetter.fremde-atmosphaeren.1" && "(9a) motivOrdner nimmt nicht den Ordner der Sprosse", // prettier-ignore
                motivOrdner("leben.pflanzen.jahreslauf S3", ["V-leben.pflanzen.jahreslauf-S2-phenocam", "baum-jahreslauf", "x"]).join() !== "V-leben.pflanzen.jahreslauf-S2-phenocam" && "(9b) motivOrdner fällt nicht auf die Leiter", // prettier-ignore
                motivOrdner("planet.vulkan.lava S1", ["vulkan-lava-kruste-hon1994", "lavendel"]).join() !== "vulkan-lava-kruste-hon1994" && "(9c) motivOrdner findet den Gegenstand im Namen nicht", // prettier-ignore
                motivOrdner("mensch.stadt.messlatte S1", ["hudson-dorf", "latte"]).length && "(9d) motivOrdner erfindet ein Motiv (die Bestellung fiele still)", // prettier-ignore
                (() => { const Z = [{ name: "m/1.jpg", datei: "1.jpg", url: "https://a/1.jpg", wahrheit: "Koerper: Mars; Tageszeit: Mittag" }, { name: "m/2.jpg", datei: "2.jpg", url: "https://a/2.jpg", wahrheit: "Koerper: Mars; Tageszeit: Abend (Sonnenuntergang)" }, { name: "m/3.svg", datei: "3.svg", url: "https://a/3.svg", wahrheit: "Abend Abend Sonnenuntergang" }]; const w = reiheWahl(Z, "Mars-Himmel am Abend gegen Fotos", (z) => (z.name === "m/2.jpg" ? { pfad: "/da/2.jpg" } : null)); const v = reiheWahl(Z, "Mars-Himmel am Abend", () => null); return !(w && w.zeile.name === "m/2.jpg" && w.ort === "/da/2.jpg" && v && v.zeile.name === "m/2.jpg" && v.ort === null) && `(10) reiheWahl nimmt nicht das Bild mit dem Wort des Titels: ${JSON.stringify([w, v])}`; })(), // prettier-ignore
                bestellWas({ titel: "Nebel", id: "C9", buch: "wetter", ort: "a.js" }) !== "Quelle mit Zahl für: Nebel (Schlange C9, Buch wetter, Ort a.js)" && "(8) die Bestellung trägt nicht die Form der Reihe", // prettier-ignore
            ].filter(Boolean);
            if (fehl13b.length) f.push(`(13b) der Leser des Fotos: ${fehl13b.join(" · ")}`);
        } finally {
            fs.rmSync(t13, { recursive: true, force: true });
        }
        // (14) die Reihe: der Einschub steht über allem, der Macher hinter dem Bestand, jede nächste Sprosse eine Bestellung, die belegte keine
        // (ein Ordner richtet sie genau); eine Lieferung schließt nur, was VOR ihr bestellt war (24 deckt 24a, nie das spätere 24b)
        const zr = [
            { rang: 100, punkt: "24", stand: "offen", buch: "", sprosse: "", was: "Bein", mass: "", von: "k", seit: "2026-12-05 13:00", lieferung: "" },
            { rang: 101, punkt: "24b", stand: "offen", buch: "", sprosse: "", was: "Wolf", mass: "", von: "k", seit: "2026-12-06 15:13", lieferung: "" },
            { rang: 102, punkt: "12c", stand: "offen", buch: "", sprosse: "", was: "Flur und Ernte", mass: "", von: "k", seit: "2026-12-04 17:31", lieferung: "" },
        ];
        reiheSchreiben(root, zr);
        const wl = { sprossen: [{ leiter: "mensch.nahrung.flur", n: 2, naechste: true, richter: "Feldgrößen gegen reale Flur", woerter: [{ wort: "ks", richtung: "≤", soll: 0.25 }] }, { leiter: "mensch.bau.huelle", n: 3, naechste: true, richter: "Blindpaar gegen Foto" }, { leiter: "x.y.z", n: 1, naechste: true, richter: "Nebelhäufigkeit am Ostrand gegen Küstenmessung" }, { leiter: "p.r.g", n: 1, naechste: true, richter: "Frame p95 je Gerät, Wiese und Genesis" }] }; // prettier-ignore
        const lbz = path.join(root, "referenz", "LIEFERUNGEN.csv");
        fs.appendFileSync(lbz, "wissen-2026-12-06-p24;2026-12-06 15:00;;0;0;0.0;0;0;keine;1;;2026-12-06 08:17\n");
        const f14 = reiheFrisch(root, { worte: wl, schlange: null });
        const st = Object.fromEntries(f14.zeilen.map((z) => [z.punkt, z.stand]));
        const b14 = bestelle(root, "Sense in der Reihe", { mass: "Schwadbreite 1,8 m", buch: "fluss", von: "fluss34" });
        const e14 = bestelle(root, "Minka", { mass: "Traufhöhe 3,1 m", vor: true, von: "koordinator" });
        const oben = reiheLesen(root).filter((z) => z.stand === "offen").map((z) => z.punkt).join(",");
        const fehl14 = [
            (st["24"] !== "gebrückt" || st["24b"] !== "offen" || st["12c"] !== "gebrückt") && `Schließen ${JSON.stringify(st)}`,
            (f14.neu !== 2 || !st["V-mensch.nahrung.flur-S2"] || !st["V-x.y.z-S1"] || st["V-mensch.bau.huelle-S3"] || st["V-p.r.g-S1"]) && `Backlog ${f14.neu} ${Object.keys(st).join(",")}`,
            oben !== `${e14.punkt},24b,${b14.punkt},V-mensch.nahrung.flur-S2,V-x.y.z-S1` && `Reihe von oben ${oben}`,
            reiheDesBuchs(root, { buch: "fluss", leitern: ["mensch.nahrung.flur"] }).length !== 3 && "die Reihe des Buchs",
        ].filter(Boolean);
        if (fehl14.length) f.push(`(14) Reihe: ${fehl14.join(" · ")}`);
        // (15) ein `;` ohne Anführung (OMEN 6.12.): MEHR Felder als der Kopf fallen LAUT — in bruecke (vor dem ersten Byte), beim Lesen
        // und damit in neu — mit Datei, Zeile, Feldzahl und dem Feld; der Griff selbst schreibt ein Feld mit `;` in Anführung
        const l15 = path.join(tmp, "eingang", "p31-2026-12-06");
        fs.mkdirSync(path.join(l15, "31-schrein"), { recursive: true });
        fs.writeFileSync(path.join(l15, "31-schrein", "INDEX.csv"), `${KOPF.join(";")}\nok.jpg;u;CC0;w;b;ok;Torii 4 m;\ntorii.jpg;u;CC0;w;b;ok;Torii 4 m; Halle 5 m; Stufe 0,18 m;\n`); // prettier-ignore
        const wirf = (fn) => {
            try {
                fn();
                return "";
            } catch (e) {
                return String(e.message);
            }
        };
        const vorher15 = fs.existsSync(path.join(ankerOrdner(root), "31-schrein"));
        const w15 = wirf(() => bruecke(root, l15, { ort }));
        fs.mkdirSync(path.join(ankerOrdner(root), "31-schrein"), { recursive: true });
        fs.copyFileSync(path.join(l15, "31-schrein", "INDEX.csv"), path.join(ankerOrdner(root), "31-schrein", "INDEX.csv"));
        const r15 = wirf(() => indexLesen(root));
        const fehl15 = [
            !/31-schrein[\\/]INDEX\.csv:3: 10 Felder, der Kopf trägt 8 .*Feld 7 \(mass/.test(w15) && `bruecke schwieg oder nannte falsch: „${w15.slice(0, 160)}“`,
            vorher15 && "Vorbedingung",
            !/INDEX\.csv:3: 10 Felder/.test(r15) && `der Leser schwieg: „${r15.slice(0, 120)}“`,
            csvFeld("Torii 4 m; Halle 5 m") !== '"Torii 4 m; Halle 5 m"' && "der Griff schreibt `;` ohne Anführung",
        ].filter(Boolean);
        if (fehl15.length) f.push(`(15) Feldzahl: ${fehl15.join(" · ")}`);
        // (16) das Bildpaar: das Band liest sich aus `mass`, im Band ist die Nähe 1, außerhalb min ÷ max zur nächsten Kante — die
        // Mutante (die Birke vor phyto1: Kronenbreite ÷ Höhe 0,43 gegen 0,21·0,24·0,29, H ÷ D 35 gegen 89·103·116) fällt unter 0,7
        const b16 = bildpaarBand("gestalt=birke kronenbreite_hoehe 0,21·0,24·0,29 hoehe_durchmesser 89·103·116 (n 641)");
        const m16 = (k, h) => (bildpaarNaehe(k, b16.kronenbreite_hoehe) + bildpaarNaehe(h, b16.hoehe_durchmesser)) / 2;
        const fehl16 = [
            !(b16 && b16.art === "birke" && b16.hoehe_durchmesser[2] === 116) && `das Band las sich nicht: ${JSON.stringify(b16)}`,
            m16(0.25, 100) !== 1 && "im Band nicht 1",
            !(m16(0.43, 35.5) < BILDPAAR.soll) && `die Mutante steht im Soll (${m16(0.43, 35.5).toFixed(2)})`,
            bildpaarBand("kronenbreite_hoehe 0,2·0,3·0,4") !== null && "eine Zeile ohne `gestalt=` trägt ein Band",
        ].filter(Boolean);
        if (fehl16.length) f.push(`(16) Bildpaar: ${fehl16.join(" · ")}`);
        // (17) die Reihe als Funktion des Backlogs: die freie Schlangen-Zeile ohne Bestellung steht ROT (✕) und erhält genau eine, die
        // gehaltene keine, die Sprosse einer B-Zeile trägt die Hand (ihre Vorlauf-Zeile fällt als doppelt), die alte Sprosse fällt mit
        // Grund, der Rang folgt der Schlange; ein zweiter Lauf ändert nichts. Der Puls nennt den obersten Punkt und die Form
        const zs = [
            { rang: 100, punkt: "H1", stand: "offen", buch: "", sprosse: "a.b.c#1", was: "Hand", mass: "", von: "koordinator", seit: "2026-12-01 10:00", lieferung: "" }, // prettier-ignore
            { rang: 1001, punkt: "V-alt.x.y-S1", stand: "offen", buch: "", sprosse: "alt.x.y#1", was: "alt", mass: "", von: REIHE_VON.vorlauf, seit: "2026-12-01 10:00", lieferung: "" }, // prettier-ignore
            { rang: 1002, punkt: "V-a.b.c-S1", stand: "offen", buch: "", sprosse: "a.b.c#1", was: "doppelt", mass: "", von: REIHE_VON.vorlauf, seit: "2026-12-01 10:00", lieferung: "" }, // prettier-ignore
        ];
        const S17 = { A: [{ id: "A1", buch: "werkbank", titel: "Speichern bis Bild ≤ 10 s", ort: "x.cjs", sprosse: null, halter: null }, { id: "A2", buch: "w", titel: "gehalten", ort: "y", sprosse: null, halter: "tuer6" }], B: [{ id: "B4", buch: "wetter", titel: "Donner-Verzug gegen Blitzortung", ort: "w.js", sprosse: null, halter: null }, { id: "B5", buch: "w", titel: "Frame p95 im Sturm", ort: "w.js", sprosse: null, halter: null }, { id: "B1", buch: "menge", titel: "Leiber", ort: "z", sprosse: "a.b.c S1", halter: null }], fehlt: [] }; // prettier-ignore
        const w17 = { sprossen: [{ leiter: "a.b.c", n: 1, naechste: true, richter: "Fischdichte je Stunde gegen Feldzählung", woerter: [{ wort: "k", richtung: "≤", soll: 1 }] }, { leiter: "d.e.f", n: 2, naechste: true, richter: "Blühzeit je Breitengrad gegen Beobachtung" }] }; // prettier-ignore
        const p0 = reiheAusBacklog(zs.map((z) => ({ ...z })), { schlange: S17, worte: w17 }).posten.find((p) => p.id === "B4");
        const r17 = reiheAusBacklog(zs, { schlange: S17, worte: w17 });
        const s17 = Object.fromEntries(zs.map((z) => [z.punkt, z]));
        const a1 = zs.find((z) => z.punkt.startsWith("S-B4-"));
        const r17b = reiheAusBacklog(zs, { schlange: S17, worte: w17 });
        const puls = pulsText(zs, "## 8.12. Koordinator → Grok — die Reihe wächst aus dem Backlog");
        const fehl17 = [
            !(p0 && p0.frei && !p0.vorher) && "die freie Zeile ohne Bestellung steht nicht rot",
            (r17.neu !== 2 || !a1 || a1.rang !== 1001 || zs.some((z) => /^S-(A1|A2|B5)-/.test(z.punkt)) || r17.posten.some((q) => /^(A1|B5)$/.test(q.id)) || !s17["V-d.e.f-S2"] || s17["V-d.e.f-S2"].rang !== 1003) && `neu ${r17.neu} ${zs.map((z) => `${z.punkt}:${z.rang}`).join(",")}`, // prettier-ignore
            s17.H1.stand !== "offen" && "die Hand fiel",
            !/^gestrichen: doppelt zu H1/.test(s17["V-a.b.c-S1"].stand) && `doppelt: ${s17["V-a.b.c-S1"].stand}`,
            !/nicht mehr die nächste/.test(s17["V-alt.x.y-S1"].stand) && `alt: ${s17["V-alt.x.y-S1"].stand}`,
            (r17b.neu || r17b.gefallen) && `zweiter Lauf ${r17b.neu}/${r17b.gefallen}`,
            (!/^1\. \*\*H1\*\*/m.test(puls) || !/WORT\.md/.test(puls) || !/Koordinator → Grok/.test(puls)) && "der Puls",
        ].filter(Boolean);
        if (fehl17.length) f.push(`(17) Reihe aus dem Backlog: ${fehl17.join(" · ")}`);
        // (18) die Antwort herein, ohne Hand: ein neuer Ordner im Eingang wird in einem Wegwerf-Baum gebrückt und als EIN Kopf an welt
        // geschoben (ein Klon gegen einen nackten Ursprung) — sein Punkt schließt, das Skript bleibt draußen, WORT.md wird ein Wort; der
        // zweite Lauf findet nichts Neues
        const g18 = (cwd, ...a) => execFileSync("git", a, { cwd, encoding: "utf8", windowsHide: true, stdio: ["ignore", "pipe", "pipe"] });
        const ur = path.join(tmp, "ur.git");
        fs.mkdirSync(ur);
        g18(ur, "init", "-q", "--bare");
        const kl = path.join(tmp, "klon");
        g18(tmp, "clone", "-q", ur, kl);
        g18(kl, "config", "user.email", "selbsttest@werkbank");
        g18(kl, "config", "user.name", "selbsttest");
        reiheSchreiben(kl, [{ rang: 1001, punkt: "V-a.b.c-S1", stand: "offen", buch: "", sprosse: "a.b.c#1", was: "R1", mass: "", von: REIHE_VON.vorlauf, seit: "2026-01-01 10:00", lieferung: "" }]); // prettier-ignore
        fs.writeFileSync(path.join(kl, "referenz", "LIEFERUNGEN.csv"), LIEF_KOPF.join(";") + "\n");
        g18(kl, "add", "-A");
        g18(kl, "commit", "-q", "-m", "basis");
        g18(kl, "push", "-q", "origin", "HEAD:refs/heads/welt");
        g18(kl, "fetch", "-q", "origin");
        const e18 = path.join(tmp, "ein18");
        fs.mkdirSync(path.join(e18, "V-a.b.c-S1"), { recursive: true });
        fs.writeFileSync(path.join(e18, "V-a.b.c-S1", "ANTWORT.md"), "Lücke mit Grund");
        fs.writeFileSync(path.join(e18, "V-a.b.c-S1", "tafel_V-a.b.c-S1_B1.csv"), "Punkt;Wert\nV-a.b.c-S1;3\n");
        fs.writeFileSync(path.join(e18, "V-a.b.c-S1", "pruefe.py"), "print(1)");
        fs.writeFileSync(path.join(e18, "WORT.md"), "Zweifel an Punkt 3");
        const o18 = { eingang: e18, grokStand: path.join(tmp, "grok.json"), still: true, puls: false, schlange: null, worte: false, ort, holen: false }; // prettier-ignore
        const r18 = einholen(kl, o18);
        const reihe18 = g18(kl, "show", "origin/welt:referenz/REIHE.csv");
        const baum18 = g18(kl, "ls-tree", "-r", "--name-only", "origin/welt");
        const r18b = einholen(kl, o18);
        const fehl18 = [
            (!r18.kopf || r18.punkte.join() !== "V-a.b.c-S1") && `Kopf ${r18.kopf} Punkte ${r18.punkte}`,
            !/V-a\.b\.c-S1;gebrückt/.test(reihe18) && `die Reihe an welt: ${reihe18.split("\n")[1]}`,
            (!baum18.includes("referenz/lieferung/V-a.b.c-S1/ANTWORT.md") || baum18.includes("pruefe.py")) && "Text oder Skript an welt falsch",
            r18.wort !== "Zweifel an Punkt 3" && `Wort ${r18.wort}`,
            (r18b.kopf || r18b.gebrueckt.length || r18b.wort) && "der zweite Lauf brückte erneut",
            fs.statSync(kl).isDirectory() && g18(kl, "status", "--porcelain").trim() && "der Arbeitsbaum wurde berührt",
        ].filter(Boolean);
        if (fehl18.length) f.push(`(18) Antwort herein: ${fehl18.join(" · ")}`);
        // (19) DER PLATZ IST EINE FUNKTION DER LIEFERUNG (platz6, A19): die Bestellung im Ordner trägt den Platz einer „passt“-Zeile ohne d,
        // das eigene blick geht vor, „eingeschränkt“ und eine Lücke belegen nie — und ein K-Punkt schließt nur auf einen belegten Platz;
        // der Nerv karteHaelt feuert am provozierten Bruch (gebrückt bei leerem Platz) und schweigt ohne ihn
        const k19 = (o, zeilen) => {
            fs.mkdirSync(path.join(ankerOrdner(root), o), { recursive: true });
            fs.writeFileSync(path.join(ankerOrdner(root), o, "INDEX.csv"), `${[...KOPF, "blick"].join(";")}\n${zeilen.join("\n")}${zeilen.length ? "\n" : ""}`); // prettier-ignore
        };
        fs.rmSync(path.join(ankerOrdner(root), "31-schrein"), { recursive: true, force: true }); // der kaputte INDEX aus (15) hat seinen Fall getragen
        k19("K-schnee-mittel", []); // die Lücke: „nichts geliefert“
        k19("K-schnee-nah-ersatz", ["a.jpg;u;CC0;w;b;eingeschränkt: Makro einer Flocke;m;", "b.jpg;u;CC0;w;b;passt: Hang;m;;az ? el 4 d 3000 — der Hang km entfernt"]); // prettier-ignore
        k19("K-schnee-licht-ersatz-reihe", ["c.jpg;u;CC BY 4.0;w;b;passt: derselbe Ort bedeckt und unter Sonne;m;"]);
        fs.appendFileSync(lbz, ["K-schnee-mittel", "K-schnee-nah-ersatz", "K-schnee-licht-ersatz-reihe"].map((o) => `${o};2026-12-09 20:00;${o};0;0;0.0;0;0;keine;1;;2026-12-09 20:00;frei\n`).join("")); // prettier-ignore
        const kz = ["mittel", "nah", "licht"].map((p, i) => ({ rang: 500 + i, punkt: `K-schnee-${p}`, stand: "offen", buch: "schnee", sprosse: "", was: `Bildkarte schnee ${p}`, mass: "", von: "bildkarte", seit: "2026-12-09 17:00", lieferung: "" })); // prettier-ignore
        const kk = bildkarte(root, "schnee", { reihe: [] });
        const pl19 = Object.fromEntries(kk.plaetze.map((p) => [p.platz, p.belegt.length]));
        const n19 = reiheSchliessen(root, kz);
        const st19 = Object.fromEntries(kz.map((z) => [z.punkt, z.stand]));
        const still19 = karteHaelt(kz, kk);
        const riss19 = karteHaelt(kz.map((z) => (z.punkt === "K-schnee-nah" ? { ...z, stand: "gebrückt", lieferung: "K-schnee-nah-ersatz" } : z)), kk); // prettier-ignore
        const fehl19 = [
            JSON.stringify(["K-schnee-bewegung-ersatz-reihe", "K-schnee-nah", "K-foo-nah", "K-schnee-oben", "V-a-S1"].map((o) => (bildkarteOrdner(o) || {}).platz || null)) !== '["bewegung","nah",null,null,null]' && "bildkarteOrdner", // prettier-ignore
            (pl19.nah !== 0 || pl19.mittel !== 0 || pl19.fern < 1 || pl19.licht !== 1 || kk.eingeschraenkt !== 1 || kk.ausBestellung !== 1) && `die Plätze ${JSON.stringify(pl19)} · eingeschränkt ${kk.eingeschraenkt} · aus Bestellung ${kk.ausBestellung} (Soll nah 0 · mittel 0 · fern ≥ 1 · licht 1 · 1 · 1)`, // prettier-ignore
            (n19 !== 1 || st19["K-schnee-licht"] !== "gebrückt" || st19["K-schnee-mittel"] !== "offen" || st19["K-schnee-nah"] !== "offen" || !/Platz leer/.test(kz[0].lieferung)) && `Schließen auf belegten Platz: ${n19} ${JSON.stringify(st19)} ${kz[0].lieferung}`, // prettier-ignore
            still19 && `der Nerv karteHaelt feuert ohne Bruch: ${still19}`,
            !/K-schnee-nah gebrückt/.test(riss19 || "") && "der Nerv karteHaelt schweigt am provozierten Bruch (gebrückt bei leerem Platz)",
        ].filter(Boolean);
        if (fehl19.length) f.push(`(19) Bildkarte aus der Lieferung: ${fehl19.join(" · ")}`);
        // (20) das Gedächtnis des Vorrats (platz7, A21): gleicher Stempel → Treffer mit gleichem Wert · neuer Ordner, geänderte Datei → neu
        // gerechnet · der Nerv feuert am provozierten Bruch, still ohne
        const vd = path.join(tmp, "vorrat.json");
        const v1 = await briefVorrat(root, { datei: vd, racyMs: -1e9 });
        const v2 = await briefVorrat(root, { datei: vd, racyMs: -1e9 });
        const pa = path.join(ankerOrdner(root), "vorrat-probe");
        fs.mkdirSync(pa, { recursive: true });
        fs.writeFileSync(path.join(pa, "INDEX.csv"), "datei;lizenz\nprobe1.jpg;CC0\n");
        const v3 = await briefVorrat(root, { datei: vd, racyMs: -1e9 });
        fs.writeFileSync(path.join(pa, "INDEX.csv"), "datei;lizenz\nprobe1.jpg;CC0\nprobe2.jpg;CC0\n");
        const v4 = await briefVorrat(root, { datei: vd, racyMs: -1e9 });
        fs.writeFileSync(path.join(pa, "INDEX.csv"), "datei;lizenz\nprobe1.jpg;CC0\nprobe3.jpg;CC0\nprobe4.jpg;CC0\n");
        const v5 = await briefVorrat(root, { datei: vd }); // frisch geschrieben: racy, nie gespeichert
        const v6 = await briefVorrat(root, { datei: vd });
        const fehl20 = [
            (v1.gedaechtnis.treffer || !v2.gedaechtnis.treffer || JSON.stringify(v1.zeilen) !== JSON.stringify(v2.zeilen)) && `gleicher Stempel: Treffer ${v1.gedaechtnis.treffer}/${v2.gedaechtnis.treffer} (Soll nein/ja, gleiche Zeilen)`, // prettier-ignore
            (v3.gedaechtnis.treffer || v3.zeilen.length !== v2.zeilen.length + 1) && `neuer Ordner: Treffer ${v3.gedaechtnis.treffer}, Zeilen ${v2.zeilen.length} -> ${v3.zeilen.length} (Soll nein, +1)`, // prettier-ignore
            (v4.gedaechtnis.treffer || v4.zeilen.length !== v3.zeilen.length + 1) && `geänderte Datei: Treffer ${v4.gedaechtnis.treffer}, Zeilen ${v3.zeilen.length} -> ${v4.zeilen.length} (Soll nein, +1)`, // prettier-ignore
            (v5.gedaechtnis.treffer || v6.gedaechtnis.treffer || v6.zeilen.length !== v4.zeilen.length + 1) && `racy: Treffer ${v5.gedaechtnis.treffer}/${v6.gedaechtnis.treffer}, Zeilen ${v6.zeilen.length} (Soll nein/nein: ein frischer Stempel trägt keinen Schlüssel)`, // prettier-ignore
            !/NERV vorratGedaechtnis: .* 400 ms/.test(vorratNerv({ treffer: true, ms: 400, stempel: 3 }) || "") && "der Nerv vorratGedaechtnis schweigt am provozierten Bruch",
            (vorratNerv({ treffer: true, ms: 20 }) || vorratNerv({ treffer: false, ms: 900 })) && "der Nerv vorratGedaechtnis feuert ohne Bruch",
        ].filter(Boolean);
        if (fehl20.length) f.push(`(20) Gedächtnis des Vorrats: ${fehl20.join(" · ")}`);
    } catch (e) {
        f.push(`der Selbsttest warf: ${e.stack || e}`);
    } finally {
        server.close();
        fs.rmSync(tmp, { recursive: true, force: true });
    }
    return f;
}

// `--neben <ordner>/<datei>`: ein Name aus einem INDEX (kein Laufwerk, kein Pfad nach oben), den es als Datei nicht gibt
const istName = (d) => /^[a-z0-9][a-z0-9._-]*\/[^/\\:]+$/i.test(String(d)) && !fs.existsSync(path.resolve(String(d)));

module.exports = { refZeile, ankerFuer, fotoOrt, fotoOrte, zielbildNein, ZIELBILD, bestellWas, fotoNerv, motivOrdner, reiheWahl, ankerText, refNein, ANKER, POSE_SPALTEN, poseLesen, poseText, poseForm, poseVon, poseZumBild, poseSetzen, commonsTitel, aufnahmeAusCommons, aufnahmeGilt, uhrDerAufnahme, ortStreuung, AUFNAHME_STAND, aufnahmeSetzen, aufnahmenHolen, posenRechnen, posenPruefen, csvTafel, REFERENZ, BILDPAAR, bildpaar, bildpaarBand, bildpaarNaehe, referenzBefehl, referenzSelbsttest, indexLesen, suche, hole, neu, bruecke, raeumen, ortSetzen, speicherOrt, lizenzFrei, abrufUrl, ordnerFuerLeitern, lieferungenOffen, briefZeilen, briefVorrat, vorratNerv, reiheLesen, reiheFrisch, reiheAusBacklog, grokBlock, einholen, einholenFaellig, einholenAnstossen, pulsText, GROK_ZEICHEN, bestelle, streiche, istName, csvSaetze, BILDKARTE, bildkarte, bildkarteText, bildkarteBestellen, bildkartePlatz, bildkarteOrdner, karteHaelt, gegenstandWirklich, lieferungLizenz, lizenzUnfrei }; // prettier-ignore

// das Kind der Wache (`einholenAnstossen`): `node scripts/lib/referenz.cjs einholen` im Baum der Wache — eine Zeile ins Log
if (require.main === module && process.argv[2] === "einholen") {
    const t0 = Date.now();
    try {
        const r = einholen(process.cwd());
        console.log(`${lokal()} EINHOLEN ${Date.now() - t0} ms · ${r.ohne || `gebrückt ${r.gebrueckt.length} · Punkte ${r.punkte.length} · abgewiesen ${r.abgewiesen.length} · Wort ${r.wort ? "ja" : "nein"} · Kopf ${r.kopf || "—"}`}`); // prettier-ignore
    } catch (e) {
        // der Bruch steht rot im Block Grok der Werkstatt (`grokBlock` → fehler), nie nur im Log
        const G = grokStandLesen();
        G.fehler = { text: String((e && e.message) || e).split("\n")[0].slice(0, 200), um: Date.now() };
        fs.writeFileSync(GROK_STAND, JSON.stringify(G, null, 1));
        console.log(`${lokal()} EINHOLEN BRUCH ${Date.now() - t0} ms · ${e.stack || e}`);
        process.exitCode = 1;
    }
}
