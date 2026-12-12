"use strict";
// DIE SCHLÜSSEL-TAFEL (platz1, Schlange A64; der Fall 12.12. Nacht: zwei Bäume hängten je EINE neue Zeile an referenz/REIHE.csv, beide
// „nach 57“ — der Halter (scripts/lib/wort.cjs) hielt die ganze Datei, git merge-file stritt an derselben Einfüge-Stelle, die Zeilen von
// B19 und A52 fielen). Eine Tafel mit Schlüssel ist eine MENGE von Zeilen je Schlüssel, nie ein Text je Zeilennummer: sie sperrt und
// vereint je Schlüssel — der Halter vergleicht die Schlüssel zweier Hunks, der Treiber der Register-Klasse (scripts/bump-version.cjs,
// .gitattributes merge=register) vereint je Schlüssel in drei Wegen; die Ordnung einer Tafel ist eine Funktion ihrer Zeilen.
// Shapiro, Preguiça, Baquero, Zawirski 2011 (CRDT, SSS 386–400): eine je Schlüssel nur wachsende Menge vereint durch Vereinigung —
// kommutativ, assoziativ, idempotent, 0 Konflikte; Streit bleibt nur, wo beide Seiten DENSELBEN Schlüssel verschieden änderten.

// ── CSV mit `;` (Felder in "…", "" ist ein Anführungszeichen, ein Feld darf Zeilen umbrechen) ──
function csvSaetze(text) {
    const saetze = [];
    let i = 0;
    const n = text.length;
    while (i < n) {
        const start = i;
        const felder = [];
        let feld = "";
        let inQ = false;
        for (; i < n; i++) {
            const c = text[i];
            if (inQ) {
                if (c === '"' && text[i + 1] === '"') (feld += '"'), i++;
                else if (c === '"') inQ = false;
                else feld += c;
            } else if (c === '"') inQ = true;
            else if (c === ";") felder.push(feld), (feld = "");
            else if (c === "\n" || c === "\r") break;
            else feld += c;
        }
        felder.push(feld);
        const ende = i;
        if (text[i] === "\r") i++;
        if (text[i] === "\n") i++;
        if (ende > start) saetze.push({ felder, start, ende, roh: text.slice(start, ende) });
    }
    return saetze;
}
const csvFeld = (v) => (/[;"\r\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));

// die Köpfe der Tafeln (die EINE Quelle: referenz.cjs schreibt mit ihnen)
const REIHE_KOPF = Object.freeze(["rang", "punkt", "stand", "buch", "sprosse", "was", "mass", "von", "seit", "lieferung"]);
const INDEX_KOPF = Object.freeze(["datei", "url", "lizenz", "wahrheit", "beleg", "status", "mass", "sha256"]);
const LIEFERUNG_KOPF = Object.freeze(["lieferung", "um", "ordner", "zeilen", "bilder", "mb", "ohne_datei", "unfrei", "summen", "texte", "skripte", "geliefert", "lizenz"]); // prettier-ignore
// die Ordnung der Reihe: offen nach Rang und Alter, gebrückt/belegt, dann der Rest, die jüngsten oben
const reiheStufe = (z) => (z.stand === "offen" ? 0 : z.stand === "gebrückt" || z.stand === "belegt" ? 1 : 2);
const reiheOrdnung = (a, b) => reiheStufe(a) - reiheStufe(b) || (reiheStufe(a) === 0 ? (Number(a.rang) || 0) - (Number(b.rang) || 0) || a.seit.localeCompare(b.seit) : b.seit.localeCompare(a.seit)); // prettier-ignore

// DIE TAFELN MIT SCHLÜSSEL: der Schlüssel ist die Identität einer Zeile (die Reihe: punkt · von · seit — eine Bestellung; punkt allein
// zählt je Baum hoch und doppelt sich, rang ist eine Ordnung), `ordnung` die Funktion der Reihenfolge (ohne: die von ours)
const TABELLEN = Object.freeze([
    { name: "reihe", muster: /^referenz\/REIHE\.csv$/, kopf: REIHE_KOPF, schluessel: ["punkt", "von", "seit"], ordnung: reiheOrdnung },
    { name: "lieferungen", muster: /^referenz\/LIEFERUNGEN\.csv$/, kopf: LIEFERUNG_KOPF, schluessel: ["lieferung"] },
    { name: "anker", muster: /^referenz\/anker\/[^/]+\/INDEX\.csv$/, kopf: INDEX_KOPF, schluessel: ["datei"] },
]);
const tabelleVon = (pfad) => TABELLEN.find((t) => t.muster.test(String(pfad || "").replace(/\\/g, "/"))) || null;
const schluesselAus = (spez, kopf, felder) => {
    const w = spez.schluessel.map((k) => String(felder[kopf.indexOf(k)] ?? "").trim());
    return w.some((x) => x) ? w.join(" · ") : null;
};

// (rein) die Tafel → { kopf: [Namen], kopfRoh, zeilen: [[schlüssel, roh, objekt]], nl } — wirft, wo sie keine Menge ist (ein Kopf, der
// den Schlüssel nicht trägt, ein Schlüssel doppelt, eine Zeile mit mehr Feldern als der Kopf): der Treiber fällt dann laut auf git merge-file
function tafelZerlegen(text, spez) {
    const ss = csvSaetze(String(text || ""));
    if (!ss.length) return { kopf: [...spez.kopf], kopfRoh: spez.kopf.join(";"), zeilen: [], nl: true };
    const kopf = ss[0].felder.map((k) => k.trim());
    const fehlt = spez.schluessel.filter((k) => !kopf.includes(k));
    if (fehlt.length) throw new Error(`Tafel ${spez.name}: der Kopf trägt den Schlüssel ${fehlt.join(", ")} nicht`);
    const gesehen = new Set();
    const zeilen = ss.slice(1).map((s) => {
        if (s.felder.length > kopf.length) throw new Error(`Tafel ${spez.name}: ${s.felder.length} Felder, der Kopf trägt ${kopf.length} — „${s.roh.slice(0, 60)}“`); // prettier-ignore
        const k = schluesselAus(spez, kopf, s.felder);
        if (!k) throw new Error(`Tafel ${spez.name}: eine Zeile ohne Schlüssel — „${s.roh.slice(0, 60)}“`);
        if (gesehen.has(k)) throw new Error(`Tafel ${spez.name}: der Schlüssel ${k} steht doppelt`);
        gesehen.add(k);
        return [k, s.roh, Object.fromEntries(kopf.map((n, i) => [n, String(s.felder[i] ?? "").trim()]))];
    });
    return { kopf, kopfRoh: ss[0].roh, zeilen, nl: /\n$/.test(text) };
}
const tafelText = (kopfRoh, zeilen, nl = true) => [kopfRoh, ...zeilen.map((z) => z[1])].join("\n") + (nl ? "\n" : "");

// (rein) die Schlüssel der Zeilen eines Hunks (`-`/`+`-Zeilen aus `git diff -U0`) → [Schlüssel] sortiert, oder null, wo eine Zeile keine
// ganze Zeile der Tafel ist (der Kopf, ein Feld über einen Zeilenumbruch) — dann gilt für diesen Hunk die Spanne
function schluesselDerZeilen(spez, text) {
    if (!spez) return null;
    const zs = String(text || "").split("\n").filter(Boolean).map((z) => z.slice(1));
    if (!zs.length) return null;
    const aus = new Set();
    for (const z of zs) {
        const s = csvSaetze(z);
        if (s.length !== 1 || s[0].felder.length !== spez.kopf.length || s[0].felder.map((f) => f.trim()).join(";") === spez.kopf.join(";")) return null; // prettier-ignore
        const k = schluesselAus(spez, spez.kopf, s[0].felder);
        if (!k) return null;
        aus.add(k);
    }
    return [...aus].sort();
}

// DER NERV TAFEL VERLIERT (rein, O(Zeilen), auf den Mengen, die der Treiber ohnehin rechnet): eine Zeile, die eine Seite NEU brachte
// (ihr Schlüssel fehlt in der Basis), steht im Ergebnis — sonst verlor die Vereinigung eine Zeile (Shapiro 2011: die Vereinigung wächst
// monoton). → [Schlüssel, die fehlen]
function tafelVerliert(O, A, B, R) {
    const k = (X) => new Set(X.zeilen.map((z) => z[0]));
    const [o, r] = [k(O), k(R)];
    return [...new Set([...A.zeilen, ...B.zeilen].map((z) => z[0]))].filter((x) => !o.has(x) && !r.has(x));
}

module.exports = { csvSaetze, csvFeld, REIHE_KOPF, INDEX_KOPF, LIEFERUNG_KOPF, reiheOrdnung, TABELLEN, tabelleVon, tafelZerlegen, tafelText, schluesselDerZeilen, tafelVerliert }; // prettier-ignore
