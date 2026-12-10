// paare.cjs — VOM SPIEL-BILD ZUM BLINDEN BLATT einer 2afc-Sprosse (R11, 26.11.): die Spiel-Bilder EINES Kopfs an EINEM Gerät gegen
// Korpus-Fotos DESSELBEN Motivs, jedes Bild durch denselben Canvas wie die Eichung (bild.cjs: 6 % Rand weg, 480 × 320, eine
// Zwischenbreite, ein Kodierer — die Bedingung, unter der der Prüfer geeicht ist), dazu Fang-Aufgaben mit bekannter Antwort (ein
// Foto des Motivs gegen seine gestörte Fassung, Stufe 3 — die Herkunft „stoerung“ der Eichung), dann das Blatt in Teilen zu 25.
//
//   node vision/pruefer/paare.cjs --sprosse <leiter#n> --spiel <Ordner der Spiel-Bilder> --sha <Kopf> --geraet "<Gerät>"
//        --ziel <Korpus-Ordner> --zuordnung <Ordner außerhalb des Korpus> --bauer <Kennung> --port <Tür: der Canvas von bild.cjs>
//        [--aus <Ordner, sonst der Korpus>] [--saat 1]
//        [--kennung <leiter.n-bK>: das zweite Blatt derselben Sprosse in eigenem Ordner, das erste bleibt als Akte stehen]
//        [--posten <Welt-Baum> statt --spiel: die Bild-Posten der Folge (`werkbank folge --tafel`, je neuer Ort-Akte einer Sprosse mit
//         blindem Teil EIN passives Bild unter artifacts/werkbank/blind-posten/<leiter.n>/ mit .json: Kopf, Gerät, Ort, Pose) — genommen
//         wird jedes Bild, dessen .json DIESE Sprosse, DIESEN Kopf (--sha, Präfix) und DIESE Geräteklasse trägt]
//
// → <aus>/paare/<leiter.n>/ (paare.json + Bilder) · <aus>/blatt/<leiter.n>/teil-01 … (das sieht der Prüfer) ·
//   <zuordnung>/<leiter.n>/teil-01 … (die Wahrheit, getrennt) · <aus>/kontakt/<leiter.n>/teil-NN.jpg (der Bogen für das Auge des Bauers)
//
// WAS DIE SPIEL-BILDER SIND: Schüsse aus dem Ausgabe-Pfad der Spiel-Kamera (Werkbank /bild — der Weg, den die Stationen der Karte
// für ihre Augen-Sprossen rufen), ≥ 40 VERSCHIEDENE Posen am Motiv der Sprosse, alle am selben Kopf und Gerät. Die Sprosse und ihr
// Motiv-Satz stehen in quellen.json `fronten2afc` (a: Schwelle im Satz · b: ≥ 40 gesichtete Fotos des Motivs · c: die Station schießt
// den Fächer); fehlt eines, verweigert das Werkzeug beim Namen — nie ein Blatt aus einem fremden Motiv („Korpus fehlt: …“).
"use strict";
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const MANIFEST = path.join(__dirname, "quellen.json");
// JE TEIL 12 (29.11., mensch.stadt.groesse#1 an e80f9c5d: ein Prüfer-Kontext verweigerte einen Teil zu 25 Paaren — 50 Bilder auf einmal; der
// Koordinator legt seither `blatt --teil 12`): ein Kontext sieht höchstens 24 Bilder
const W = 480, H = 320, JE_TEIL = 12, FANG = 10, FANG_STUFE = 3, BUNT_MIN = 6;
const FRAGE = "Welches der beiden Bilder ist das Foto?"; // die Frage der Eichung 2afc × paar — eine andere Frage wäre eine andere Aufgabe
const sha = (b) => crypto.createHash("sha256").update(b).digest("hex");
const zufall = (saat) => { let s = saat >>> 0 || 1; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
const mische = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// DIE BILD-POSTEN DER FOLGE (fluss 4.12.): je .json { leiter, sprosse, sha, geraet: Klasse, bild: { datei } } — die Klasse des Geräts
// aus seinem Namen („GTX 1060“ → gtx, „Radeon 890M“ → radeon) oder wörtlich; ein Posten ohne lesbares .json zählt nie
const klasseVon = (g) => (/gtx|geforce|nvidia/i.test(g) ? "gtx" : /radeon|890m|amd/i.test(g) ? "radeon" : String(g).toLowerCase());
function postenBilder(dir, id, kopf, geraet) {
    if (!fs.existsSync(dir)) return [];
    const [leiter, n] = id.split("#");
    return fs.readdirSync(dir).filter((x) => x.endsWith(".json")).map((x) => { try { return JSON.parse(fs.readFileSync(path.join(dir, x), "utf8")); } catch { return null; } }) // prettier-ignore
        .filter((j) => j && j.leiter === leiter && String(j.sprosse) === String(n) && String(j.sha || "").startsWith(String(kopf)) && j.geraet === klasseVon(geraet) && j.bild && j.bild.datei && fs.existsSync(path.join(dir, j.bild.datei))) // prettier-ignore
        .map((j) => j.bild.datei);
}
async function haupt(argv) {
    const arg = (n, d) => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : d);
    for (const n of ["--sprosse", "--sha", "--geraet", "--ziel", "--zuordnung", "--bauer"]) if (!arg(n)) throw new Error(n + " fehlt (Kopf der Datei)");
    if (!arg("--spiel") && !arg("--posten")) throw new Error("--spiel oder --posten fehlt (Kopf der Datei)");
    const P = require("./pruefer.cjs"), bild = require("./bild.cjs");
    const id = arg("--sprosse"), ziel = path.resolve(arg("--ziel")), aus = path.resolve(arg("--aus", ziel)), zuWurzel = path.resolve(arg("--zuordnung")), saat = +arg("--saat", 1);
    if (zuWurzel === aus || zuWurzel.startsWith(aus + path.sep)) throw new Error("die Zuordnung liegt AUSSERHALB des Blatt-Ordners — der Prüfer sieht ihn");
    const z = P.sprosseVon(id);
    if (z && z.art === "ordnen") return klasseBlatt(arg, P, bild, z, id, ziel, aus, zuWurzel, saat);
    if (!z || z.art !== "2afc") throw new Error("die Sprosse " + id + " ist im Zensus keine 2afc-Sprosse");
    if (!z.schwelle.mass) throw new Error("verweigert: " + id + " — " + z.schwelle.grund);
    const M = JSON.parse(fs.readFileSync(MANIFEST, "utf8"));
    const zeile = (M.fronten2afc || []).find((x) => x.id === id);
    if (!zeile || !(zeile.saetze || []).length) throw new Error("Korpus fehlt: " + id + " trägt in quellen.json fronten2afc keinen Motiv-Satz" + (zeile ? " (" + zeile.fehlt + ")" : ""));
    const nicht = new Set((M.nicht || []).map((x) => x.datei)), gesehen = new Set();
    const fotos = zeile.saetze.flatMap((sid) => { const s = M.saetze.find((x) => x.id === sid); if (!s) throw new Error("Korpus fehlt: der Satz „" + sid + "“ steht nicht im Manifest"); return (s.dateien || []).filter((f) => !nicht.has(sid + "/" + f.datei)).map((f) => ({ f, pfad: path.join(ziel, s.ablage, f.datei), rel: s.ablage + "/" + f.datei })); })
        .filter((x) => !gesehen.has(x.f.sha256) && gesehen.add(x.f.sha256));
    for (const x of fotos) if (!fs.existsSync(x.pfad)) throw new Error("Korpus fehlt: " + x.rel + " liegt nicht in " + ziel);
    // die Spiel-Bilder: jede Bild-Datei des Ordners in ihrer Namens-Folge, Doppel (gleiche Bytes) zählen einmal
    const spielDir = arg("--posten") ? path.join(path.resolve(arg("--posten")), "artifacts", "werkbank", "blind-posten", id.replace("#", ".")) : path.resolve(arg("--spiel")), sg = new Set();
    const spiel = (arg("--posten") ? postenBilder(spielDir, id, arg("--sha"), arg("--geraet")) : fs.readdirSync(spielDir)).filter((n) => /\.(png|jpe?g)$/i.test(n)).sort().map((n) => ({ n, b: fs.readFileSync(path.join(spielDir, n)) })).filter((x) => { const h = sha(x.b); return !sg.has(h) && sg.add(h); });
    if (spiel.length < P.MIN_PAARE) throw new Error("Spiel-Bilder fehlen: " + spiel.length + " verschiedene in " + spielDir + " < " + P.MIN_PAARE + " (ein Fächer von Posen am Motiv, EIN Kopf, EIN Gerät)");
    const B = await bild.oeffne({ port: arg("--port") });
    console.log("Canvas in der stehenden Seite der Tür " + B.port);
    try {
        // die Buntheit verriete die Seite an der Form: ein schwarz-weißes Foto neben einem farbigen Spiel-Bild — und eine farbige Karte neben
        // einer grauen Schummerung (planet.geologie.platten#1: beide Seiten grau) — gemessen an der Spiel-Seite, nicht von Hand
        const spielBunt = [];
        for (const x of spiel) spielBunt.push(await B.bunt(x.b));
        const farbig = [];
        for (const x of mische(fotos, zufall(saat))) if (gleicheBuntheit(spielBunt, await B.bunt(fs.readFileSync(x.pfad)))) farbig.push(x);
        const n = Math.min(spiel.length, farbig.length);
        if (n < P.MIN_PAARE) throw new Error("Korpus fehlt: " + id + " trägt " + farbig.length + " Fotos des Motivs in der Buntheit der Spiel-Seite (" + (spielGrau(spielBunt) ? "grau" : "farbig") + ") < " + P.MIN_PAARE + " (Sätze " + zeile.saetze.join(", ") + ")");
        // die Fang-Fotos: zuerst die unbenutzten, sonst vom Anfang (ein Foto steht dann in zwei Aufgaben, nie in derselben)
        const fang = farbig.slice(n).concat(farbig).slice(0, FANG);
        const kennung = arg("--kennung") || id.replace("#", "."), pd = path.join(aus, "paare", kennung), blattW = path.join(aus, "blatt", kennung), zuW = path.join(zuWurzel, kennung), kontaktW = path.join(aus, "kontakt", kennung);
        for (const d of [pd, blattW, zuW, kontaktW]) fs.rmSync(d, { recursive: true, force: true });
        fs.mkdirSync(pd, { recursive: true });
        const norm = (b, stufe) => B.norm(b, { w: W, h: H, stufe, vor: W });
        const aufgaben = [];
        for (let i = 0; i < n; i++) {
            const a = "m" + String(i + 1).padStart(2, "0");
            fs.writeFileSync(path.join(pd, a + "-0.jpg"), await norm(fs.readFileSync(farbig[i].pfad), 0));
            fs.writeFileSync(path.join(pd, a + "-1.jpg"), await norm(spiel[i].b, 0));
            aufgaben.push({ bilder: [a + "-0.jpg", a + "-1.jpg"], wahr: 0, quelle: [farbig[i].rel, "spiel: " + spiel[i].n] });
        }
        for (let i = 0; i < fang.length; i++) {
            const a = "f" + String(i + 1).padStart(2, "0"), b = fs.readFileSync(fang[i].pfad);
            fs.writeFileSync(path.join(pd, a + "-0.jpg"), await norm(b, 0));
            fs.writeFileSync(path.join(pd, a + "-1.jpg"), await norm(b, FANG_STUFE));
            aufgaben.push({ bilder: [a + "-0.jpg", a + "-1.jpg"], wahr: 0, fang: true, quelle: [fang[i].rel, fang[i].rel + " · Stufe " + FANG_STUFE] });
        }
        fs.writeFileSync(path.join(pd, "paare.json"), JSON.stringify({ sprosse: id, art: "2afc", form: "paar", frage: FRAGE, bauer: arg("--bauer"), sha: arg("--sha"), geraet: arg("--geraet"), herkunft: "spiel", pixel: W + "×" + H, aufgaben }, null, 1) + "\n");
        const teile = P.teileBauen(pd, blattW, zuW, saat * 100, JE_TEIL);
        fs.mkdirSync(kontaktW, { recursive: true });
        for (const t of teile) {
            const blatt = JSON.parse(fs.readFileSync(path.join(blattW, t.teil, "blatt.json"), "utf8"));
            const zellen = blatt.aufgaben.flatMap((a) => a.bilder.map((nm) => ({ b: fs.readFileSync(path.join(blattW, t.teil, nm)), text: nm.replace(/\.jpg$/, "").replace(/^0+/, "") })));
            fs.writeFileSync(path.join(kontaktW, t.teil + ".jpg"), await B.kontakt(zellen, { spalten: 6, tw: 192, th: 128 }));
        }
        console.log("BLATT " + id + " (" + z.schwelle.wort + "): " + n + " Paare Foto gegen Spiel-Bild + " + fang.length + " Fang-Aufgaben in " + teile.length + " Teilen → " + blattW + " · Zuordnung getrennt in " + zuW + " · Bögen in " + kontaktW);
    } finally {
        await B.zu();
    }
    return 0;
}
// ORDNEN × KLASSE (26.11. abends): das Blatt aus dem FÄCHER — `--spiel` ist der Ordner der Sprosse im Fächer (akte/NN.json + bild/NN.png,
// vision/pruefer/faecher.cjs). Es zählt nur ein Bild, dessen Akte „traegt“ sagt (die Abnahme der Werkbank nennt das Motiv), dessen
// Bytes die Akte nennt (sha256) und das ≥ 720 Zeilen trägt; die Wahrheit je Bild ist die KLASSE, die das Gesetz der Adresse in die
// Akte schrieb (nie von Hand), die Frage steht am Fächer der Sprosse. Jedes Bild durch denselben Canvas wie die Eichung ordnen × klasse
// (480 × 320, Stufe 0), dann Teile zu 25. Fang-Aufgaben verlangt das Urteil nur, wo ein ratender Prüfer GRÜN läse (stumpf „gruen“) —
// dort verweigert dieser Weg beim Namen, bis ein Fang-Satz der Klasse gebaut ist.
async function klasseBlatt(arg, P, bild, z, id, ziel, aus, zuWurzel, saat) {
    if (!z.schwelle.mass) throw new Error("verweigert: " + id + " — " + z.schwelle.grund);
    if (z.stumpf === "gruen") throw new Error("Fang fehlt: " + id + " — ein ratender Prüfer läse hier GRÜN, das Klassen-Blatt trägt noch keine Fang-Aufgaben");
    const F = require("./faecher.cjs").SPROSSEN[id];
    if (!F || !F.frage) throw new Error("kein Fächer mit Frage für " + id + " (vision/pruefer/faecher.cjs SPROSSEN)");
    const dir = path.resolve(arg("--spiel")), gesehen = new Set(), kopf = new Set(), geraet = new Set();
    const akten = fs.readdirSync(path.join(dir, "akte")).filter((n) => /^\d+\.json$/.test(n)).sort().map((n) => JSON.parse(fs.readFileSync(path.join(dir, "akte", n), "utf8")));
    const bilder = [];
    for (const a of akten) {
        if (!a.traegt || a.klasse == null) continue;
        const f = path.join(dir, "bild", String(a.nr).padStart(2, "0") + ".png");
        const b = fs.readFileSync(f);
        if (sha(b) !== a.sha256) throw new Error("falscher Hash: " + f + " ist nicht das Bild seiner Akte");
        if (!(a.zeilen >= 720)) throw new Error(f + ": " + a.zeilen + " Zeilen < 720");
        if (gesehen.has(a.sha256)) continue;
        // DIE FOLGE (faecher.cjs D.folge): die Aufgabe trägt alle Bilder der Pose in ihrer Reihe, jedes mit dem Hash seiner Akte
        const folge = F.folge ? folgeVon(a, F.folge.n).map((x) => ({ x, b: fs.readFileSync(path.join(dir, "bild", x.datei)) })) : null;
        if (folge) for (const { x, b: bk } of folge) if (sha(bk) !== x.sha256) throw new Error("falscher Hash: " + x.datei + " ist nicht das Bild seiner Folge");
        gesehen.add(a.sha256), kopf.add(a.sha), geraet.add(a.geraet);
        bilder.push({ a, b, f, folge });
    }
    if (kopf.size > 1 || geraet.size > 1) throw new Error("der Fächer trägt nicht EINEN Kopf und EIN Gerät: " + [...kopf].join(" | ") + " · " + [...geraet].join(" | "));
    if (bilder.length < P.MIN_PAARE) throw new Error("Umfang nicht erzeugbar: " + bilder.length + " von " + P.MIN_PAARE + " Bildern tragen das Motiv (" + dir + ")");
    if (arg("--sha") && !String([...kopf][0]).startsWith(arg("--sha"))) throw new Error("--sha " + arg("--sha") + " ist nicht der Kopf des Fächers " + [...kopf][0]);
    const optionen = [...new Set(bilder.map((x) => String(x.a.klasse)))].sort();
    if (optionen.length < 2) throw new Error("eine Klasse allein ist keine Ordnung: " + optionen.join());
    const B = await bild.oeffne({ port: arg("--port") });
    console.log("Canvas in der stehenden Seite der Tür " + B.port);
    try {
        const kennung = arg("--kennung") || id.replace("#", "."), pd = path.join(aus, "paare", kennung), blattW = path.join(aus, "blatt", kennung), zuW = path.join(zuWurzel, kennung), kontaktW = path.join(aus, "kontakt", kennung);
        for (const d of [pd, blattW, zuW, kontaktW]) fs.rmSync(d, { recursive: true, force: true });
        fs.mkdirSync(pd, { recursive: true });
        const aufgaben = [];
        for (let i = 0; i < bilder.length; i++) {
            const x = bilder[i], k = "k" + String(i + 1).padStart(2, "0"), namen = x.folge ? x.folge.map((_, j) => k + "-" + (j + 1) + ".jpg") : [k + ".jpg"];
            for (let j = 0; j < namen.length; j++) fs.writeFileSync(path.join(pd, namen[j]), await B.norm(x.folge ? x.folge[j].b : x.b, { w: W, h: H, stufe: 0, vor: W }));
            aufgaben.push({ bilder: namen, wahr: String(x.a.klasse), quelle: ["faecher: " + path.basename(dir) + "/bild/" + path.basename(x.f) + " · " + x.a.wort + " · Uhr " + x.a.uhr] });
        }
        const je = {};
        for (const x of aufgaben) je[x.wahr] = (je[x.wahr] || 0) + 1;
        fs.writeFileSync(path.join(pd, "paare.json"), JSON.stringify({ sprosse: id, art: "ordnen", form: "klasse", frage: F.frage, optionen, bauer: arg("--bauer"), sha: [...kopf][0], geraet: arg("--geraet"), herkunft: "spiel", pixel: W + "×" + H, gesetz: F.gesetz, aufgaben }, null, 1) + "\n");
        const teile = P.teileBauen(pd, blattW, zuW, saat * 100, JE_TEIL);
        fs.mkdirSync(kontaktW, { recursive: true });
        for (const t of teile) {
            const blatt = JSON.parse(fs.readFileSync(path.join(blattW, t.teil, "blatt.json"), "utf8"));
            const zellen = blatt.aufgaben.flatMap((a) => a.bilder.map((nm) => ({ b: fs.readFileSync(path.join(blattW, t.teil, nm)), text: nm.replace(/\.jpg$/, "").replace(/^0+/, "") })));
            fs.writeFileSync(path.join(kontaktW, t.teil + ".jpg"), await B.kontakt(zellen, { spalten: 6, tw: 192, th: 128 }));
        }
        console.log("BLATT " + id + " (" + z.schwelle.wort + "): " + aufgaben.length + " Bilder in " + optionen.length + " Klassen " + JSON.stringify(je) + " in " + teile.length + " Teilen → " + blattW + " · Zuordnung getrennt in " + zuW + " · Bögen in " + kontaktW + " · Teile " + teile.map((t) => t.teil + " " + t.zuordnungSha256.slice(0, 12)).join(", "));
    } finally {
        await B.zu();
    }
    return 0;
}
// DIE BUNTHEIT DER SPIEL-SEITE (29.11.): ist der Median der Spiel-Bilder grau (< BUNT_MIN), tragen nur graue Fotos, sonst nur farbige —
// dieselbe Schwelle, eine Regel für beide Fälle
const median = (a) => { const b = [...a].sort((x, y) => x - y); return b.length ? (b.length % 2 ? b[(b.length - 1) / 2] : (b[b.length / 2 - 1] + b[b.length / 2]) / 2) : 0; };
const spielGrau = (spielBunt) => median(spielBunt) < BUNT_MIN;
const gleicheBuntheit = (spielBunt, fotoBunt) => (spielGrau(spielBunt) ? fotoBunt < BUNT_MIN : fotoBunt >= BUNT_MIN);
// die Folge einer Akte (faecher.cjs D.folge): genau n Bilder, das erste ist das Bild der Akte (ihr Hash) — sonst kein Blatt, beim Namen
function folgeVon(a, n) {
    const f = a.folge;
    if (!Array.isArray(f) || f.length !== n) throw new Error("Folge fehlt: Akte " + a.nr + " trägt " + (Array.isArray(f) ? f.length : 0) + " von " + n + " Bildern");
    if (f[0].sha256 !== a.sha256 || f[0].datei !== String(a.nr).padStart(2, "0") + ".png") throw new Error("Folge falsch: das erste Bild der Akte " + a.nr + " ist nicht ihr Bild");
    return f;
}
function selbsttest() {
    const fa = { nr: 3, sha256: "aa", folge: [{ datei: "03.png", sha256: "aa" }, { datei: "03-2.png", sha256: "bb" }, { datei: "03-3.png", sha256: "cc" }] };
    const wirft = (f) => { try { f(); return false; } catch (e) { return true; } };
    const farbigesSpiel = [20, 31, 4, 18], grauesSpiel = [0, 0, 0.4, 0], F = [
        ["die Folge: eine Akte mit n Bildern, das erste ihr eigenes, trägt; eine kürzere oder eine mit fremdem ersten Bild wirft beim Namen", folgeVon(fa, 3).length === 3 && wirft(() => folgeVon(fa, 5)) && wirft(() => folgeVon(Object.assign({}, fa, { sha256: "zz" }), 3)) && wirft(() => folgeVon({ nr: 1, sha256: "aa" }, 3))],
        ["farbiges Spiel: ein farbiges Foto trägt, ein schwarz-weißes nicht (die Regel vor dem 29.11.)", gleicheBuntheit(farbigesSpiel, 12) && !gleicheBuntheit(farbigesSpiel, 1)],
        ["graues Spiel (Schummerung): ein graues Raster-Bild trägt, eine farbige Karte nicht", gleicheBuntheit(grauesSpiel, 0) && !gleicheBuntheit(grauesSpiel, 25)],
        ["Attrappe der alten Regel (nur ≥ BUNT_MIN): an grauem Spiel fiele jedes graue Foto — ROT", !(0 >= BUNT_MIN) && gleicheBuntheit(grauesSpiel, 0)],
        ["die Bild-Posten der Folge: genommen wird nur der Posten DIESER Sprosse, DIESES Kopfs, DIESER Klasse mit Bild", (() => {
            const d = fs.mkdtempSync(path.join(require("os").tmpdir(), "posten-"));
            try {
                const p = (name, o) => { fs.writeFileSync(path.join(d, name + ".jpg"), "x"); fs.writeFileSync(path.join(d, name + ".json"), JSON.stringify({ leiter: "a.b", sprosse: 2, sha: "c03e1c62ff", geraet: "gtx", bild: { datei: name + ".jpg" }, ...o })); }; // prettier-ignore
                p("gut"), p("radeon", { geraet: "radeon" }), p("alt", { sha: "deadbeef" }), p("s3", { sprosse: 3 });
                fs.writeFileSync(path.join(d, "ohne-bild.json"), JSON.stringify({ leiter: "a.b", sprosse: 2, sha: "c03e1c62", geraet: "gtx", bild: { datei: "fehlt.jpg" } }));
                return postenBilder(d, "a.b#2", "c03e1c62", "GTX 1060").join() === "gut.jpg" && postenBilder(d, "a.b#2", "c03e1c62", "Radeon 890M").join() === "radeon.jpg" && postenBilder(path.join(d, "nie"), "a.b#2", "c", "gtx").length === 0; // prettier-ignore
            } finally {
                fs.rmSync(d, { recursive: true, force: true });
            }
        })()],
    ];
    for (const x of F) console.log((x[1] ? "GRÜN " : "ROT  ") + x[0]);
    const rot = F.filter((x) => !x[1]).length;
    console.log(F.length - rot + " GRÜN · " + rot + " ROT");
    return rot ? 1 : 0;
}
if (require.main === module && process.argv.includes("--selftest")) process.exitCode = selbsttest();
else if (require.main === module) haupt(process.argv.slice(2)).then((c) => { process.exitCode = c; }, (e) => { console.error(e.message); process.exitCode = 2; });
module.exports = { postenBilder, klasseVon, gleicheBuntheit, spielGrau, folgeVon };
