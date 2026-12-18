// Probe (Ergänzer moos-b 18.12., Mangel 3): die Rasenhöhe Ceratodon nach 10 a in ihre Teile — grüne Haut (Hleb) und braunes Akrotelm —
// und die Lehren der Höhe aller Typen (wer am Gesetz der Höhe hängt, darf nicht kippen)
//   node artifacts/entwurf/moos-b/_ergaenzer/rasenhoehe.cjs [seite.html]
const fs = require("fs"), path = require("path");
const S = fs.readFileSync(process.argv[2] || path.join(__dirname, "..", "index.html"), "utf8");
const schnitt = (s, a, e) => { const i = s.indexOf(a), j = s.indexOf(e, i); return s.slice(i, j + e.length); };
const K = new Function(schnitt(S, "// KERN-ANFANG", "// KERN-ENDE") + "\n; return { TYPEN, voll, derive, zustandGruender, akroHoehe, feld, lehren, JAHR };")(); // prettier-ignore
const q = K.voll(Object.assign({}, K.TYPEN["Hornzahnmoos"], { t: 10 * K.JAHR })), d = K.derive(q), z = K.zustandGruender(q, d, q.t);
console.log(`Ceratodon 10 a: G ${(d.G * 1e3).toFixed(1)} mm/a · vSäule ${(d.vSaeule * 1e3).toFixed(1)} · lebJahre ${d.lebJahre.toFixed(2)} · HlebMax ${(d.HlebMax * 1e3).toFixed(1)} · zerfall ${d.zerfall.toFixed(3)}/a`);
console.log(`  Gründer 0: aG ${z.aG[0].toFixed(2)} a · k ${z.k[0].toFixed(2)} · Hleb ${(z.Hleb[0] * 1e3).toFixed(1)} mm · H ${(z.H[0] * 1e3).toFixed(1)} mm · Feld (0,0) ${(K.feld(q, 0, 0).hoehe * 1e3).toFixed(1)} mm`);
for (const a of [1, 3, 5, 10, 25, 50, 100]) { const qa = K.voll(Object.assign({}, K.TYPEN["Hornzahnmoos"], { t: a * K.JAHR })); console.log(`  Rasen ${a} a: ${(K.feld(qa, 0, 0).hoehe * 1e3).toFixed(1)} mm`); }
for (const l of K.lehren(K.TYPEN["Hornzahnmoos"])) if (!l.wahr || /höhe|Höhe|Mächtigkeit|Akkumulation|Bult/.test(l.name)) console.log(`  ${l.wahr ? "wahr  " : "FALSCH"} ${l.name}: ${l.ist} ${l.einheit} (Soll ${l.soll})`);
for (const n of Object.keys(K.TYPEN)) { const dn = K.derive(K.voll(K.TYPEN[n])); console.log(`  ${n.padEnd(18)} nass ${dn.nass.toFixed(2)} · G ${(dn.G * 1e3).toFixed(1)} · zerfall ${dn.zerfall.toFixed(3)} · bultZ ${dn.bultZ.toFixed(2)} · Hwerk ${(dn.Hwerk * 1e3).toFixed(1)} mm`); }
