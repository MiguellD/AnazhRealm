// node ertrag.cjs <leser-aus> <front-tafel.txt> — ERTRAGS-TAFEL (1.12.): je Klasse und je Täter-Datei die Zahl der Fronten UND der offenen
// Sprossen in diesen Leitern. Ein Macher-Brief wird nach Ertrag gewählt (Sprossen je Schnitt), nicht nach der bequemsten Sprosse.
const fs = require("fs");
const [leser, tafel] = process.argv.slice(2);
const L = {};
for (const l of fs.readFileSync(leser, "utf8").split(/\r?\n/)) {
    const m = l.match(/^\s{2}(\S+) S (\d+): (PUNKT|0)/);
    if (!m) continue;
    const o = (L[m[1]] = L[m[1]] || { n: 0, b: 0 });
    o.n++; if (m[3] === "PUNKT") o.b++;
}
const offen = (leiter) => (L[leiter] ? L[leiter].n - L[leiter].b : 0);
const F = {}; let sek = null, front = null;
for (const l of fs.readFileSync(tafel, "utf8").split(/\r?\n/)) {
    let m;
    if ((m = l.match(/^== (.+?): (.+) \((\d+)\)\s*$/))) { sek = { g: m[1], k: m[2] }; front = null; continue; }
    if ((m = l.match(/^ {2}(\S+)#(\d+)\s*$/))) { front = m[1] + "#" + m[2]; if (sek && /GTX/.test(sek.g) && !F[front]) F[front] = { leiter: m[1], k: sek.k, gtx: "", radeon: "" }; continue; }
    if ((m = l.match(/^ {4}(gtx|radeon)\s+(.*)$/)) && front && F[front] && !F[front][m[1]]) F[front][m[1]] = m[2];
}
const namen = Object.keys(F);
const sum = (ns) => ns.reduce((a, n) => a + offen(F[n].leiter), 0);
const zeile = (titel, ns) => "  " + String(ns.length).padStart(3) + " Fronten · " + String(sum(ns)).padStart(4) + " offene Sprossen · " + titel;
const aus = [];
aus.push("ERTRAGS-TAFEL · Fronten " + namen.length + " · offene Sprossen in diesen Leitern " + sum(namen) + " (der Leser listet " + Object.values(L).reduce((a, o) => a + o.n, 0) + " Sprossen in " + Object.keys(L).length + " Leitern)");
aus.push("", "== je Klasse an der GTX 1060");
const jeK = {}; for (const n of namen) (jeK[F[n].k] = jeK[F[n].k] || []).push(n);
for (const k of Object.keys(jeK).sort((a, b) => sum(jeK[b]) - sum(jeK[a]))) aus.push(zeile(k, jeK[k]));
const M = "Umfang nicht erzeugbar";
const text = (n) => { const f = F[n]; return f.gtx.includes(M) ? f.gtx : f.radeon.includes(M) ? f.radeon : f.gtx || f.radeon; };
const umf = namen.filter((n) => text(n).includes(M));
const unter = (u) => /Megastadt|Metropole|10⁵ H|10⁶|Million/i.test(u) ? "Megastadt/Metropole" : /Großstadt|10⁴ H|10³ H|Häuser|Viertel|Stadt|Dorf|Siedlung/i.test(u) ? "Stadt-Größe (Häuser)" : /Bewohner|Menschen|Leiber|Menge|Personen|Spieler|Jäger|Fahrer|Händler/i.test(u) ? "Menschen/Rollen" : /Planet|Kugel|Kontinent|km²|Region|Orbit|global|Saaten|Welten|Mond/i.test(u) ? "Planet/Region/Saaten" : /Jahr|Generation|Epoche|Tage|Stunden/i.test(u) ? "Zeit-Spanne" : /Tier|Herde|Arten|Pflanz|Wald|Bäume|Fisch|Vögel/i.test(u) ? "Leben-Zahl" : "sonst";
aus.push("", "== „" + M + "“ je Unter-Klasse (" + umf.length + " Fronten, gtx- oder radeon-Wort)");
const jeU = {}; for (const n of umf) { const t = text(n); const u = t.slice(t.indexOf(M) + M.length, t.indexOf(M) + M.length + 200).replace(/^[: ]+/, ""); (jeU[unter(u)] = jeU[unter(u)] || []).push(n); }
for (const k of Object.keys(jeU).sort((a, b) => sum(jeU[b]) - sum(jeU[a]))) aus.push(zeile(k, jeU[k]));
const braucht = [["Menschen (Neulinge, Panel, R11)", /Neuling|blinde|Panel|R11|Proband/i], ["zweite Gegenstelle (Spieler B, Peers, fremdes Gerät)", /Spieler B|Peers|peers|Gegenstelle|fremdes Gerät|fremde Spieler/], ["LLM-Lauf mit Schlüssel", /LLM|Schlüssel false/], ["mehrere Saaten", /Saat/], ["Zeit-Sprung (Jahre, Generationen, Spieltage, Stunden)", /Jahr|Generation|Spieltag|1 h |Jahreszeit/]];
aus.push("", "== was die Umfang-Fronten verlangen (ein Wort kann mehrfach zählen)");
for (const [t, re] of braucht) aus.push(zeile(t, umf.filter((n) => re.test(text(n)))));
const dateiTafel = (titel, ns, max) => {
    const jeD = {};
    for (const n of ns) { const m = text(n).match(/([\w./-]+\.(?:js|cjs))/); const d = m ? m[1].replace(/^.*?(stamm\/|worlds\/|scripts\/)/, "$1") : "(kein Täter-Pfad im Wort)"; (jeD[d] = jeD[d] || []).push(n); }
    aus.push("", "== " + titel + " je Täter-Datei (erste im Wort)");
    for (const d of Object.keys(jeD).sort((a, b) => sum(jeD[b]) - sum(jeD[a])).slice(0, max)) aus.push(zeile(d + " — " + jeD[d].slice(0, 5).join(" · ") + (jeD[d].length > 5 ? " …" : ""), jeD[d]));
};
dateiTafel("„" + M + "“", umf, 16);
dateiTafel("gemessen ROT", namen.filter((n) => F[n].k === "R:gemessen ROT"), 14);
console.log(aus.join("\n"));
