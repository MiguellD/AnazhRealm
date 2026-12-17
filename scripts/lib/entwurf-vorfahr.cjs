"use strict";
// DER VORFAHR DER SEITE (platz51 A239, Koordinator 17.12. 14:40: „das Heim steht hinter der Linie … `entwurf hebe vulkanausbruch-b` hätte
// zwanzig Köpfe der Linie still überschrieben“; gemessen vulkanausbruch-b, moos-b, felswand, wolken). Eine Datei des Entwurfs im Heim darf
// die der Linie nur ersetzen, wenn sie AUS ihr entstand: der Blob der Linie steht in der Geschichte der Datei im Heim (git) oder als Basis
// im Ordner (`_basis.json`, gelegt von `entwurf hole`). Umgekehrt legt `entwurf hole` die Linie nur über eine Heim-Datei, die die Linie
// schon kennt (ein älterer Stand) — jüngere Heim-Arbeit bleibt, ausser `--sichern` legt sie als `<name>.heim-<blob12><endung>` daneben.
// Gesetz wie git selbst: ein Vorwärts-Zug ohne gemeinsamen Vorfahren ist kein Vorwärts-Zug (Chacon & Straub 2014, Pro Git §3.2 „fast-forward“).
const fs = require("fs"), path = require("path"), { spawnSync } = require("child_process"); // prettier-ignore

const VORFAHR = Object.freeze({ ordner: "artifacts/entwurf", dateien: Object.freeze(["bild.jpg", "index.html", "rezept.md"]), basis: "_basis.json" }); // prettier-ignore

// (rein) je Datei { datei, linie, heim, heimSah: Set, linieSah: Set } → { hinter: [...] (das Heim überschriebe die Linie),
// heimArbeit: [...] (die Linie überschriebe Heim-Arbeit), gleich, neu }
function vorfahrUrteil(D) {
    const hinter = [], heimArbeit = [], gleich = [], neu = []; // prettier-ignore
    for (const d of D) {
        if (!d.heim && !d.linie) continue;
        if (d.heim === d.linie) gleich.push(d.datei);
        else if (!d.linie) neu.push(d.datei);
        else if (!d.heim) continue;
        else {
            if (!d.heimSah.has(d.linie)) hinter.push(d);
            if (!d.linieSah.has(d.heim)) heimArbeit.push(d);
        }
    }
    return { hinter, heimArbeit, gleich, neu };
}

// DER NERV (O(1) auf den Blobs, die der Griff ohnehin liest): ein Heben, das eine Linien-Datei ersetzt, deren Blob das Heim nie sah → der Grund
function vorfahrHaelt(d, ersetzt) {
    if (!ersetzt || !d.linie || !d.heim || d.heim === d.linie || d.heimSah.has(d.linie)) return null;
    return `NERV vorfahr: ${d.datei} — das Heim (${d.heim.slice(0, 12)}) ersetzte die Linie (${d.linie.slice(0, 12)}), deren Stand es nie trug · Schwelle 0 · Täter scripts/lib/entwurf-vorfahr.cjs`; // prettier-ignore
}

// Selbsttest: die Mutante „Heim hinter der Linie“ feuert, der Vorwärts-Stand (Heim sah die Linie) schweigt, ältere Heim-Datei ist keine Arbeit
function vorfahrSelbsttest() {
    const S = (...x) => new Set(x);
    const alt = { datei: "index.html", linie: "L2", heim: "L1", heimSah: S("L1"), linieSah: S("L1", "L2") };
    const vor = { datei: "index.html", linie: "L2", heim: "H3", heimSah: S("L1", "L2"), linieSah: S("L1", "L2") };
    const U1 = vorfahrUrteil([alt]), U2 = vorfahrUrteil([vor]); // prettier-ignore
    const f = [];
    if (U1.hinter.length !== 1 || !vorfahrHaelt(alt, true)) f.push("die Mutante Heim hinter der Linie feuert nicht");
    if (U1.heimArbeit.length) f.push("eine ältere Heim-Datei gilt als Heim-Arbeit");
    if (U2.hinter.length || vorfahrHaelt(vor, true)) f.push("der Vorwärts-Stand hält");
    if (U2.heimArbeit.length !== 1) f.push("jüngere Heim-Arbeit fällt nicht auf");
    if (f.length) throw new Error(`entwurf-vorfahr Selbsttest: ${f.join(" · ")}`);
    return true;
}

const git = (wo, ...x) => spawnSync("git", ["-C", wo, ...x], { encoding: "utf8", maxBuffer: 64 << 20 });
// je Pfad unter <ordner> die Blobs, die die Geschichte von HEAD je trug (EIN Ruf `log --raw`)
function geschichte(wo, ordner) {
    const m = new Map(), o = git(wo, "-c", "core.quotePath=false", "log", "--format=", "--raw", "--no-abbrev", "HEAD", "--", ordner); // prettier-ignore
    for (const z of String(o.stdout || "").split("\n")) {
        const t = /^:\d+ \d+ ([0-9a-f]{40}) ([0-9a-f]{40}) \S+\t(.+)$/.exec(z);
        if (!t) continue;
        const s = m.get(t[3]) || m.set(t[3], new Set()).get(t[3]);
        for (const b of [t[1], t[2]]) if (!/^0+$/.test(b)) s.add(b);
    }
    return m;
}
// die Blobs am Kopf unter <ordner> (EIN Ruf `ls-tree`) und die der Dateien, wie sie liegen (EIN Ruf `hash-object --stdin-paths`)
function kopfBlobs(wo, ordner) {
    const m = new Map(), o = git(wo, "-c", "core.quotePath=false", "ls-tree", "-r", "HEAD", "--", ordner); // prettier-ignore
    for (const z of String(o.stdout || "").split("\n")) { const t = /^\d+ blob ([0-9a-f]{40})\t(.+)$/.exec(z); if (t) m.set(t[2], t[1]); } // prettier-ignore
    return m;
}
function dateiBlobs(wo, rels) {
    const da = rels.filter((r) => fs.existsSync(path.join(wo, r))), m = new Map(); // prettier-ignore
    if (!da.length) return m;
    const o = spawnSync("git", ["-C", wo, "hash-object", "--stdin-paths"], { input: da.join("\n") + "\n", encoding: "utf8" });
    String(o.stdout || "").trim().split("\n").forEach((b, i) => b && m.set(da[i], b.trim()));
    return m;
}
// die Lage eines Baums unter <ordner>: Geschichte + Kopf + (im Heim) die Dateien — einmal je Ruf, auch für die ganze Tafel
const lage = (wo, ordner) => ({ G: geschichte(wo, ordner), K: kopfBlobs(wo, ordner) });
const basisLesen = (heim, g) => { try { return JSON.parse(fs.readFileSync(path.join(heim, VORFAHR.ordner, g, VORFAHR.basis), "utf8")); } catch { return {}; } }; // prettier-ignore

// die Blobs eines Entwurfs: Linie = HEAD des Baums, Heim = die Datei im Heim, wie sie liegt
function vorfahrLesen(root, heim, g, LH, LL) {
    const ord = `${VORFAHR.ordner}/${g}`, B = basisLesen(heim, g); // prettier-ignore
    LH = LH || lage(heim, ord);
    LL = LL || lage(root, ord);
    const rels = VORFAHR.dateien.map((d) => `${ord}/${d}`), F = dateiBlobs(heim, rels); // prettier-ignore
    return VORFAHR.dateien.map((d, i) => {
        const rel = rels[i], linie = LL.K.get(rel) || null, heimB = F.get(rel) || null; // prettier-ignore
        const heimSah = new Set(LH.G.get(rel) || []), linieSah = new Set(LL.G.get(rel) || []); // prettier-ignore
        const k = LH.K.get(rel);
        if (k) heimSah.add(k);
        if (B[d]) heimSah.add(B[d]);
        if (linie) linieSah.add(linie);
        return { datei: d, rel, linie, heim: heimB, heimSah, linieSah };
    });
}
const kurz = (b) => (b ? b.slice(0, 12) : "—");

// `entwurf hebe` fragt VOR dem Kopieren: null | der Satz der Weigerung mit beiden Blobs und dem nächsten Ruf
function hebeWeigerung(root, heim, g) {
    vorfahrSelbsttest();
    const U = vorfahrUrteil(vorfahrLesen(root, heim, g));
    if (!U.hinter.length) return null;
    return `entwurf hebe ${g}: die Seite im Heim stammt nicht vom Stand der Linie — ${U.hinter.map((d) => `${d.datei} Linie ${kurz(d.linie)} ↔ Heim ${kurz(d.heim)}`).join(" · ")} (das Heim trug den Stand der Linie nie; das Heben überschriebe ihn still) — NÄCHSTER RUF: \`entwurf hole ${g}\` legt die Seite der Linie ins Heim${U.heimArbeit.length ? " (die Heim-Arbeit daneben mit --sichern), dann trägt ihr Ergänzer seine Änderung auf sie" : ""}`; // prettier-ignore
}

// `entwurf hole <g> [--sichern]`: die Dateien der Linie ins Heim, mit `_basis.json` als Vorfahr — nie über jüngere Heim-Arbeit
function hole(root, heim, g, sichern) {
    vorfahrSelbsttest();
    const D = vorfahrLesen(root, heim, g), U = vorfahrUrteil(D); // prettier-ignore
    if (!D.some((d) => d.linie)) return { fehler: `entwurf hole ${g}: die Linie trägt keine Datei unter ${VORFAHR.ordner}/${g} — nichts zu holen (ein neuer Entwurf beginnt im Heim)` }; // prettier-ignore
    if (U.heimArbeit.length && !sichern) return { fehler: `entwurf hole ${g}: im Heim liegt Arbeit, die die Linie nicht kennt — ${U.heimArbeit.map((d) => `${d.datei} Heim ${kurz(d.heim)} ↔ Linie ${kurz(d.linie)}`).join(" · ")} — NÄCHSTER RUF: \`entwurf hole ${g} --sichern\` legt sie als <name>.heim-<blob><endung> daneben und holt die Linie` }; // prettier-ignore
    const B = basisLesen(heim, g), gesichert = [], gelegt = []; // prettier-ignore
    fs.mkdirSync(path.join(heim, VORFAHR.ordner, g), { recursive: true });
    for (const d of D) {
        if (!d.linie || d.heim === d.linie) { if (d.linie) B[d.datei] = d.linie; continue; } // prettier-ignore
        const ziel = path.join(heim, d.rel);
        if (U.heimArbeit.includes(d)) {
            const e = path.extname(d.datei), neben = path.join(path.dirname(ziel), `${path.basename(d.datei, e)}.heim-${kurz(d.heim)}${e}`); // prettier-ignore
            fs.copyFileSync(ziel, neben);
            gesichert.push(path.basename(neben));
        }
        const o = spawnSync("git", ["-C", root, "cat-file", "blob", d.linie], { maxBuffer: 64 << 20 }), roh = o.stdout; // Bytes, nie Text
        if (o.status || !roh) return { fehler: `entwurf hole ${g}: git cat-file ${kurz(d.linie)} hielt` };
        fs.writeFileSync(ziel, roh);
        B[d.datei] = d.linie;
        gelegt.push(`${d.datei} ${kurz(d.heim)} → ${kurz(d.linie)}`);
    }
    fs.writeFileSync(path.join(heim, VORFAHR.ordner, g, VORFAHR.basis), JSON.stringify(B, null, 1) + "\n");
    return { gelegt, gesichert, gleich: U.gleich };
}

// die Tafel aller Entwürfe, die Heim UND Linie tragen: wer still überschriebe (hinter), wer Heim-Arbeit trägt
function vorfahrTafel(root, heim) {
    const o = path.join(heim, VORFAHR.ordner);
    const gs = fs.existsSync(o) ? fs.readdirSync(o).filter((g) => fs.existsSync(path.join(o, g, "index.html")) && fs.existsSync(path.join(root, VORFAHR.ordner, g, "index.html"))) : []; // prettier-ignore
    const LH = lage(heim, VORFAHR.ordner), LL = lage(root, VORFAHR.ordner); // prettier-ignore
    return gs.map((g) => ({ g, U: vorfahrUrteil(vorfahrLesen(root, heim, g, LH, LL)) }));
}

module.exports = { VORFAHR, vorfahrUrteil, vorfahrHaelt, vorfahrSelbsttest, vorfahrLesen, hebeWeigerung, hole, vorfahrTafel };
if (require.main === module) console.log(`VORFAHR Selbsttest ${vorfahrSelbsttest() ? "feuert an der Mutante, still am Vorwärts-Stand" : ""}`);
