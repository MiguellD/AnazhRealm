"use strict";
// werkbank-zug-ganz-selbsttest.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): zugGanzSelbsttest · stammKopfUrteil · zugOrdnungSelbsttest · umzugReihe · kaltBuecher · zugReiheLesen
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
let { Absage, HUELLE_GESETZ, KERN_BUCH, TAUSCH_NAHT, geschichteWahl, gitRuf, kaltFrachtLaden, kernRang, root, stammLib, stimmeRotEnde, tauschBeleg, topLevelBindungen, zugHalbNerv, zugMischstand, zugOrdnung } = WERKBANK_NAMEN; // prettier-ignore

// der Selbsttest der Ordnung (`tausch --aus --selbsttest`): Kern + Buch in jeder gereichten Reihe → Kern vorn, Pflicht dazwischen, das Buch
// danach; der Fall der Nacht (tetrapoda-core.js + stamm/kreatur-leben.js, das Buch zuerst gereicht); die Naht bleibt vorn; ein Zug nur aus
// Büchern hat keine Pflicht; ein Kern mit Bindungen auf oberster Ebene steht in `kalt`
function zugOrdnungSelbsttest(mutante = null) {
    const f = [];
    const M = [{ id: "samen", scripts: ["samen-core.js"] }, { id: "tetrapoda", scripts: ["tetrapoda-core.js"], liest: ["samen"] }, { id: "phyto", scripts: ["phyto-wald.js", "foundry-core.js"] }]; // prettier-ignore
    const n = (x) => x.kern || x.datei || x;
    const O = zugOrdnung([{ datei: "stamm/kreatur-leben.js" }, { kern: "tetrapoda" }], M, { mutante });
    if (O.reihe.map(n).join() !== "tetrapoda,stamm/kreatur-leben.js" || O.pflicht !== 1) f.push(`der Fall der Nacht: [${O.reihe.map(n).join()}] Pflicht ${O.pflicht}, Soll [tetrapoda,stamm/kreatur-leben.js] Pflicht 1`); // prettier-ignore
    const P = zugOrdnung(["stamm/x.js", "tetrapoda-core.js", TAUSCH_NAHT, "samen-core.js", "stamm/y.js"], M, { mutante });
    if (P.reihe.join() !== `${TAUSCH_NAHT},samen-core.js,tetrapoda-core.js,stamm/x.js,stamm/y.js` || P.pflicht !== 3) f.push(`Naht, zwei Kerne, zwei Bücher: [${P.reihe.join()}] Pflicht ${P.pflicht}`); // prettier-ignore
    for (let i = 0; i < P.reihe.length; i++) if (i >= P.pflicht && P.kerne.includes(P.reihe[i])) f.push(`ein Kern steht nach der Pflicht: ${P.reihe[i]}`);
    const H = zugOrdnung(["foundry-core.js", TAUSCH_NAHT, HUELLE_GESETZ, "foundry-bruecke.js"], M, { mutante });
    if (H.reihe.join() !== `${HUELLE_GESETZ},${TAUSCH_NAHT},foundry-core.js,foundry-bruecke.js` || H.pflicht !== 3) f.push(`die Hülle vor der Naht (Akt 3596): [${H.reihe.join()}] Pflicht ${H.pflicht}`); // prettier-ignore
    const B = zugOrdnung(["stamm/a.js", "stamm/b.js"], M, { mutante });
    if (B.kerne.length || B.reihe.join() !== "stamm/a.js,stamm/b.js") f.push(`ein Zug nur aus Büchern: ${JSON.stringify(B)}`);
    const K = zugOrdnung(["foundry-core.js", "stamm/v.js"], M, { texte: { "foundry-core.js": "const A = 1;\nlet b;\n", "stamm/v.js": "class X {}\n" }, mutante }); // prettier-ignore
    if (K.kalt.join() !== "phyto") f.push(`der kalte Kern des Zugs: [${K.kalt.join()}], Soll [phyto]`);
    if (zugOrdnung(["foundry-core.js"], M, { texte: { "foundry-core.js": "var A = 1;\n" } }).kalt.length) f.push("ein Kern ohne Bindungen steht kalt");
    // B20, der Zug der sechs Bücher an :4496 (5aec364098): das neue gelaende-boden liest `AnazhRealm.reiseLageBruch` und
    // `this._reiseLageNeu`, die erst das neue netz-portal trägt — hin der Träger zuerst, zurück der Leser zuerst
    const T = { "stamm/netz-portal.js": ["class N { a() {} }", "class N { a() {} _reiseLageNeu() {} static reiseLageBruch() {} }"], "stamm/gelaende-boden.js": ["class G { _gelaende() { return 1; } }", "class G { _gelaende() { const probe = AnazhRealm.reiseLageBruch; return this._reiseLageNeu && probe(); } }"], "stamm/dienst.js": ["class D { x() {} }", "class D { x() { return 2; } }"], "stamm/gelaende-chunks.js": ["class C { y() {} }", "class C { y() { return 3; } }"] }; // prettier-ignore
    const hin = (d) => ({ alt: (T[d] || [])[0] ?? null, neu: (T[d] || [])[1] ?? null });
    const her = (d) => ({ alt: (T[d] || [])[1] ?? null, neu: (T[d] || [])[0] ?? null });
    const R1 = zugOrdnung(["stamm/dienst.js", "stamm/gelaende-boden.js", "stamm/gelaende-chunks.js", "stamm/netz-portal.js"], M, { stand: hin, mutante }).reihe.join(); // prettier-ignore
    if (R1 !== "stamm/dienst.js,stamm/gelaende-chunks.js,stamm/netz-portal.js,stamm/gelaende-boden.js") f.push(`B20 hin: [${R1}] — Soll netz-portal vor gelaende-boden (der Takt dazwischen ruft _gelaende)`); // prettier-ignore
    const R2 = zugOrdnung(["stamm/netz-portal.js", "stamm/gelaende-boden.js"], M, { stand: her, mutante }).reihe.join();
    if (R2 !== "stamm/gelaende-boden.js,stamm/netz-portal.js") f.push(`B20 zurück: [${R2}] — Soll gelaende-boden vor netz-portal (der alte Leser verlässt das Glied zuerst)`); // prettier-ignore
    const R3 = zugOrdnung(["stamm/gelaende-boden.js", "stamm/dienst.js"], M, { stand: hin, mutante }).reihe.join();
    if (R3 !== "stamm/gelaende-boden.js,stamm/dienst.js") f.push(`B20 ohne Träger im Zug: [${R3}] — die Reihe bleibt, wie gegeben`);
    // die Zerlegung `const { reiseLageBruch } = AnazhRealm` liest das Glied wie `.reiseLageBruch`
    const Z = { "stamm/netz-portal.js": T["stamm/netz-portal.js"], "stamm/gelaende-boden.js": ["class G { _gelaende() { return 1; } }", "class G { _gelaende() { const { reiseLageBruch } = AnazhRealm; return reiseLageBruch(); } }"] }; // prettier-ignore
    const R4 = zugOrdnung(["stamm/gelaende-boden.js", "stamm/netz-portal.js"], M, { stand: (d) => ({ alt: (Z[d] || [])[0] ?? null, neu: (Z[d] || [])[1] ?? null }), mutante }).reihe.join(); // prettier-ignore
    if (R4 !== "stamm/netz-portal.js,stamm/gelaende-boden.js") f.push(`B20 Zerlegung: [${R4}] — Soll netz-portal vor gelaende-boden (const { reiseLageBruch } = AnazhRealm)`); // prettier-ignore
    // DER KREIS: a liest neu, was b neu trägt, und b, was a neu trägt — der Zug verweigert und nennt beide, 0 von 2
    const K2 = { "stamm/a.js": ["class A {}", "class A { _vonA() {} x() { return AnazhRealm._vonB(); } }"], "stamm/b.js": ["class B {}", "class B { _vonB() {} y() { return this._vonA(); } }"] }; // prettier-ignore
    let kreis = null;
    try {
        kreis = zugOrdnung(["stamm/a.js", "stamm/b.js"], M, { stand: (d) => ({ alt: (K2[d] || [])[0] ?? null, neu: (K2[d] || [])[1] ?? null }), mutante }).reihe.join(); // prettier-ignore
    } catch (e) {
        kreis = /KREIS/.test(e.message) && /stamm\/a\.js/.test(e.message) && /stamm\/b\.js/.test(e.message) ? null : e.message;
    }
    if (kreis !== null) f.push(`der Kreis zweier Bücher: [${kreis}] — Soll „KREIS im Zug“ mit beiden Namen, 0 von 2`);
    return f;
}
// DER ZUG KOMMT GANZ AN ODER GAR NICHT (ankunft2, A23; `tausch --aus --selbsttest`, ohne Welt, Millisekunden): die vier Fälle des 9.12.
// nachgestellt — (1) OMEN 17:10, platz5: nach dem Laden spielt die Geschichte stamm/siedlung-verkehr.js ohne vehicle-core.js (die Linie
// bewegte den Kern); (2) :4496, ankunft2: die kalte Fracht phyto-wald.js + phyto-core.js und die heiße stamm/vegetation-streu.js desselben
// Akts, die Linie bewegt eine Datei — Fracht und Geschichte fallen je Akt, und der Mischstand des eigenen Baums steht vor dem Ruf;
// (3) platz5: `--zurueck` des Zugs Kern + Buch geht die Reihe rückwärts; (4) platz4, Akte 4458/4487: der Zug steht, die Strömung nennt
// Rot — der Beleg steht vor dem Ende. Mutanten: „je Datei“ (Geschichte und Fracht bis A23), „zurück wie hin“, „exit vor Beleg“
function zugGanzSelbsttest(mutante = null) {
    const f = [];
    const nm = (l) => l.map((x) => (x.g || x).datei).join(",");
    // (1) der Zug ohne Kern
    const G1 = [
        { datei: "vehicle-core.js", blob: "v1".repeat(20), amKopf: "v0", nr: 4300, autor: "platz5", fremd: {} },
        { datei: "stamm/siedlung-verkehr.js", blob: "s1".repeat(20), amKopf: "s0", nr: 4300, autor: "platz5", fremd: {} },
        { datei: "stamm/x.js", blob: "x1".repeat(20), amKopf: "x0", nr: 4301, autor: "platz2", fremd: {} },
    ];
    const lin1 = (d) => ({ "vehicle-core.js": "v2", "stamm/siedlung-verkehr.js": "s0", "stamm/x.js": "x0" })[d];
    const w1 = geschichteWahl(G1, { linie: lin1, mutante: mutante === "je Datei" ? "je Datei" : null });
    if (nm(w1.spielen) !== "stamm/x.js" || nm(w1.faellt) !== "vehicle-core.js,stamm/siedlung-verkehr.js" || !/der Zug Akt 4300 fällt ganz \(vehicle-core\.js: die Linie bewegte/.test((w1.faellt[1] || {}).warum || "")) f.push(`(1) OMEN 17:10: spielt [${nm(w1.spielen)}], fällt [${w1.faellt.map((x) => `${x.g.datei}: ${x.warum}`).join(" · ")}] — Soll spielt stamm/x.js, Akt 4300 fällt ganz`); // prettier-ignore
    // der Nerv: am alten Ergebnis feuert er, am neuen schweigt er
    const alt1 = geschichteWahl(G1, { linie: lin1, mutante: "je Datei" });
    if (!zugHalbNerv(alt1.spielen, alt1.faellt) || !/Akt 4300 spielt stamm\/siedlung-verkehr\.js, aber vehicle-core\.js fiel/.test(zugHalbNerv(alt1.spielen, alt1.faellt))) f.push("(1) der Nerv ZUG HALB schweigt am halben Zug der Regel bis A23"); // prettier-ignore
    if (zugHalbNerv(w1.spielen, w1.faellt)) f.push(`(1) der Nerv feuert am ganzen Zug: ${zugHalbNerv(w1.spielen, w1.faellt)}`);
    // (2) der Mischstand an :4496 — kalte Fracht phyto, heiß stamm/vegetation-streu.js, derselbe Akt 4400
    const fracht = () => new Map([["phyto-wald.js", { text: "w", blob: "w1", amKopf: "w0", autor: "ankunft2", nr: 4400 }], ["phyto-core.js", { text: "c", blob: "c1", amKopf: "c0", autor: "ankunft2", nr: 4400 }], ["foundry-core.js", { text: "f", blob: "f1", amKopf: "f0", autor: "fell2", nr: 4401 }]]); // prettier-ignore
    const heiss = [{ datei: "stamm/vegetation-streu.js", blob: "s1", amKopf: "s0", nr: 4400, autor: "ankunft2", fremd: {} }];
    const m = mutante === "je Datei" ? "je Datei" : null;
    // (2a) die Linie bewegt phyto-wald.js: die ganze Fracht von 4400 fällt, die Geschichte spielt vegetation-streu nicht ohne sie
    const F2 = fracht();
    const fiel2 = kaltFrachtLaden(F2, { linie: (d) => ({ "phyto-wald.js": "w9", "phyto-core.js": "c0", "foundry-core.js": "f0", "stamm/vegetation-streu.js": "s0" })[d], lebend: heiss, mutante: m }); // prettier-ignore
    const w2 = geschichteWahl(heiss, { linie: () => "s0", gefallen: fiel2.akte, mutante: m });
    if (fiel2.map((x) => x.datei).join() !== "phyto-wald.js,phyto-core.js" || [...F2.keys()].join() !== "foundry-core.js" || w2.spielen.length) f.push(`(2a) Fracht fällt je Akt: fiel [${fiel2.map((x) => x.datei)}], bleibt [${[...F2.keys()]}], Geschichte spielt [${nm(w2.spielen)}] — Soll fiel phyto-wald.js,phyto-core.js, bleibt foundry-core.js, spielt nichts`); // prettier-ignore
    // (2b) die Linie bewegt die heiße stamm/vegetation-streu.js: die Fracht desselben Akts fällt mit
    const F3 = fracht();
    const fiel3 = kaltFrachtLaden(F3, { linie: (d) => ({ "phyto-wald.js": "w0", "phyto-core.js": "c0", "foundry-core.js": "f0", "stamm/vegetation-streu.js": "s9" })[d], lebend: heiss, mutante: m }); // prettier-ignore
    if (fiel3.map((x) => x.datei).join() !== "phyto-wald.js,phyto-core.js" || !/der Zug Akt 4400 fällt ganz \(stamm\/vegetation-streu\.js/.test((fiel3[0] || {}).warum || "")) f.push(`(2b) die heiße Datei fiel, die Fracht ihres Zugs blieb: fiel [${fiel3.map((x) => `${x.datei}: ${x.warum}`).join(" · ")}]`); // prettier-ignore
    // (2c) der Mischstand des eigenen Baums steht vor dem Ruf, die eigene lebende Datei und ein fremder Kern-Teil beim Namen
    const M = [{ id: "phyto", scripts: ["phyto-wald.js", "foundry-core.js", "phyto-core.js"] }, { id: "vehicle", scripts: ["vehicle-core.js"] }];
    const ms = mutante === "stumm" ? [] : zugMischstand({ dateien: ["phyto-wald.js", "phyto-core.js"], manifest: M, baumAnders: ["phyto-wald.js", "phyto-core.js", "stamm/vegetation-streu.js", "scripts/diag-phyto-tree.cjs"], lebend: [{ datei: "foundry-core.js", blob: "f1abcdef", autor: "fell2", fremd: {} }], ich: "ankunft2" }); // prettier-ignore
    if (ms.length !== 2 || !/^MISCHSTAND \(dein Baum\): stamm\/vegetation-streu\.js weicht/.test(ms[0] || "") || !/foundry-core\.js f1abcdef von fell2 reist in deinem Kern phyto/.test(ms[1] || "")) f.push(`(2c) der Mischstand: ${JSON.stringify(ms)}`); // prettier-ignore
    if (zugMischstand({ dateien: ["phyto-wald.js"], manifest: M, baumAnders: ["phyto-wald.js", "stamm/vegetation-streu.js"], lebend: [{ datei: "stamm/vegetation-streu.js", autor: "ankunft2", fremd: {} }], ich: "ankunft2" }).length) f.push("(2c) die eigene lebende Datei steht als Mischstand"); // prettier-ignore
    // (3) der Rückweg des Zugs Kern + Buch (platz5): erst das Buch, dann der Kern; Naht und Hülle zuletzt
    const MZ = [{ id: "samen", scripts: ["samen-core.js"] }, { id: "vehicle", scripts: ["vehicle-core.js"], liest: ["samen"] }];
    const zm = mutante === "zurück wie hin" ? "zurück wie hin" : null;
    const Z = zugOrdnung(["vehicle-core.js", "stamm/siedlung-verkehr.js"], MZ, { zurueck: true, mutante: zm });
    if (Z.reihe.join() !== "stamm/siedlung-verkehr.js,vehicle-core.js" || Z.pflicht !== Z.reihe.length) f.push(`(3) zurück: [${Z.reihe.join()}] Pflicht ${Z.pflicht} — Soll [stamm/siedlung-verkehr.js,vehicle-core.js] ohne Pflicht`); // prettier-ignore
    const ZN = zugOrdnung([HUELLE_GESETZ, TAUSCH_NAHT, "samen-core.js", "vehicle-core.js", "stamm/a.js"], MZ, { zurueck: true, mutante: zm });
    if (ZN.reihe.join() !== `stamm/a.js,vehicle-core.js,samen-core.js,${TAUSCH_NAHT},${HUELLE_GESETZ}`) f.push(`(3) zurück mit Naht und zwei Kernen: [${ZN.reihe.join()}]`);
    const H = zugOrdnung([HUELLE_GESETZ, TAUSCH_NAHT, "samen-core.js", "vehicle-core.js", "stamm/a.js"], MZ, {});
    if (ZN.reihe.join() !== H.reihe.slice().reverse().join()) f.push(`(3) der Rückweg ist nicht die Reihe rückwärts: hin [${H.reihe.join()}], zurück [${ZN.reihe.join()}]`); // prettier-ignore
    // (4) der Beleg vor dem Rot-Ende (platz4, Akt 4487)
    const buch = [];
    const o4 = { zug: [], bauten: [{ datei: "koerper-core.js", blob: "e78ca2d67a", fremd: true }, { datei: "stamm/stoff-gang.js", blob: "285dce94aa", fremd: true }], naht: [{ was: "koerper-core.js", urteil: "zeichnet" }] }; // prettier-ignore
    stimmeRotEnde(o4, ["5 Brüche der Ankunft am Ort"], (o) => buch.push(tauschBeleg(o, { port: 4496, weltKopf: "faac8f99", baum: "AnazhRealm-groesse" })), mutante === "exit vor Beleg" ? mutante : null); // prettier-ignore
    if (buch.length !== 1 || Object.keys(buch[0].traegt).join() !== "koerper-core.js,stamm/stoff-gang.js" || !(buch[0].rot || []).length) f.push(`(4) der Beleg vor dem Rot-Ende: ${JSON.stringify(buch)} — Soll EIN Beleg mit beiden Dateien und dem Rot`); // prettier-ignore
    return f;
}
// DIE KERNE, DIE HEUTE NUR KALT REISEN (rein, für die Antwort des Selbsttests und des Zugs): je Zeile des Manifests die Skripte mit Bindungen
// auf oberster Ebene (`topLevelBindungen`) — ihr Tausch lädt die Welt (`kaltVorab`)
function kerneKalt(manifest, lies) {
    return (manifest || []).flatMap((c) => {
        const d = (c.scripts || []).map((s) => [s, topLevelBindungen(lies(s))]).filter(([, n]) => n > 0);
        return d.length ? [`${c.id} (${d.map(([s, n]) => `${s} ${n}`).join(", ")})`] : [];
    });
}
// DER UMZUG EINES GLIEDS GEHT IN EINEM ZUG (werk27; Koordinator 22:50, gesehen an 4496 um 22:31: 39e1c159827 zog `_horizontHimmel` und
// `_horizontSicht` von stamm/dirigent-ankunft.js nach stamm/bild-himmel.js — die Naht (`stammTausch`, stamm/studio-bruecke.js) wirft
// „Stamm-Zwilling“, wenn das nehmende Buch vor dem gebenden tauscht, das gebende allein nimmt die Methode aus der Welt: „this._horizontSicht
// is not a function“, der Tausch rollte zurück, neu gebaute Stoffe warfen): je Glied, das ein Buch des Zugs abgibt (seine Fassung in der
// Welt trägt es, die neue nicht) und ein anderes nimmt (die neue trägt es, die Fassung in der Welt nicht), tauscht der Geber VOR dem
// Nehmer; sonst bleibt die Reihe des Lesens (rein, stabil; ein Kreis wirft „KREIS im Zug“). `stand(d)` → { alt, neu } die Texte der Datei.
// Band: Kahn, CACM 1962 (topologische Ordnung in O(V+E)); webpack HMR wendet alle Module eines Hashs an, bevor ein Handler läuft
// DER TRÄGER VOR SEINEM LESER (B20, Rot an :4496 06:18, Kopf 5aec364098: der Zug der sechs Bücher brach bei gelaende-chunks mit „probe is
// not a function“ — `_tauschReihe` (stamm/studio-bruecke.js) fragt vor JEDEM Buch `_bewohnerHalb` → `_koerperBodenUnter` → `_gelaende`,
// das neue gelaende-boden las `AnazhRealm.reiseLageBruch`, das erst das spätere netz-portal trägt; der Rücktausch brach ebenso, 3 von 6):
// ein Takt zwischen zwei Büchern sieht den halben Zug — liest der neue Text eines Buchs ein Glied, das ein anderes neu trägt, tauscht der
// Träger zuerst; liest der alte Text eines Buchs ein Glied, das ein anderes abgibt, und der neue nicht mehr, tauscht der Leser zuerst
// (Erlang/OTP appup 2024: DepMods vor Mod, „conversely when downgrading“; Gray 1978: N von N oder 0 von N). Mutante „leser vor träger“
function umzugReihe(liste, stand, datei = (x) => (typeof x === "string" ? x : x && x.datei), mutante = null) {
    const glieder = (t) => {
        try {
            return new Set(stammLib.glieder(String(t)).map((g) => (g.statisch ? "static " : "") + g.name));
        } catch {
            return new Set(); // ein Text, der nicht parst, gibt und nimmt nichts (sein Fehler fällt in der Naht beim Namen)
        }
    };
    const je = liste.map((x) => {
        const d = datei(x);
        const s = d && /\.m?js$/.test(d) ? stand(d) || {} : {};
        if (typeof s.alt !== "string" || typeof s.neu !== "string" || s.alt === s.neu) return null;
        const [a, n] = [glieder(s.alt), glieder(s.neu)];
        return { alt: s.alt, neu: s.neu, gibt: [...a].filter((k) => !n.has(k)), nimmt: new Set([...n].filter((k) => !a.has(k))) };
    });
    // liest ein Text das Glied `k`: `.name`, der Name in Anführung (`this[„name“]`) oder in einer Zerlegung (`const { name } = AnazhRealm`),
    // nie ein längerer Name
    const liest = (t, k) => {
        const e = k.replace(/^static /, "").replace(/[$]/g, "\\$");
        return new RegExp(`\\.${e}(?![\\w$])|["'\`]${e}["'\`]|\\{[^{}]*(?<![\\w$.])${e}(?![\\w$])[^{}]*\\}\\s*=(?![=>])`).test(t);
    };
    const vor = liste.map(() => new Map()); // vor[j]: i → das Glied, an dem j auf i wartet
    const kante = (i, j, k) => k && !vor[j].has(i) && vor[j].set(i, k);
    for (let i = 0; i < liste.length; i++)
        for (let j = 0; j < liste.length; j++) {
            if (i === j || !je[i] || !je[j]) continue;
            kante(i, j, je[i].gibt.find((k) => je[j].nimmt.has(k)));
            if (mutante === "leser vor träger") continue;
            kante(i, j, [...je[i].nimmt].find((k) => !je[j].nimmt.has(k) && liest(je[j].neu, k))); // der Träger vor dem neuen Leser
            kante(j, i, je[i].gibt.find((k) => !je[j].nimmt.has(k) && liest(je[j].alt, k) && !liest(je[j].neu, k))); // der alte Leser vor dem Geber
        }
    const fertig = new Set();
    const aus = [];
    while (aus.length < liste.length) {
        const k = liste.findIndex((_, x) => !fertig.has(x) && [...vor[x].keys()].every((v) => fertig.has(v)));
        // DER KREIS (koordinator 13.12.): liest A neu ein Glied von B und B eines von A, gibt es keine Reihe ohne halben Takt — der Zug
        // verweigert vor dem ersten Buch und nennt beide beim Namen (Gray 1978: N von N oder 0 von N), still eine Reihe wäre der halbe Zug
        if (k < 0) {
            const rest = liste.map((_, x) => x).filter((x) => !fertig.has(x));
            const paare = rest.flatMap((j) => [...vor[j]].filter(([i]) => !fertig.has(i)).map(([i, g]) => `${datei(liste[j])} wartet auf ${datei(liste[i])} (${g})`)); // prettier-ignore
            throw new Error(`KREIS im Zug: ${paare.join(" · ")} — keine Reihe ohne halben Takt, 0 von ${liste.length} getauscht; das Glied in EIN Buch legen oder in zwei Zügen tauschen`); // prettier-ignore
        }
        fertig.add(k);
        aus.push(liste[k]);
    }
    return aus;
}
// der Stand je Datei für `umzugReihe` aus dem neuen Text und der Fassung, die die Welt trägt (eine neue Datei trägt sie nicht: null)
const umzugStand = (neu, alt) => (d) => {
    let a = null;
    try {
        a = alt(d);
    } catch {}
    return { alt: a, neu: neu(d) };
};
function zugReiheLesen(liste, manifest, datei, kern) {
    const M = Array.isArray(manifest) ? manifest : [];
    const { rang } = kernRang(M);
    const id = (x) => kern(x) || (M.find((c) => (c.scripts || []).includes(datei(x))) || {}).id || null;
    // die Naht zuerst, dann der Kern (takt 15: er tauscht als Zone; was er abgibt, nimmt ein Buch nach ihm — sonst ein Zwilling)
    const naht = [...liste.filter((x) => datei(x) === TAUSCH_NAHT), ...liste.filter((x) => datei(x) === KERN_BUCH)];
    const rest = liste.filter((x) => datei(x) !== TAUSCH_NAHT && datei(x) !== KERN_BUCH);
    const kerne = rest.map((x, i) => ({ x, i, r: rang.has(id(x)) ? rang.get(id(x)) : null })).filter((e) => e.r !== null).sort((a, b) => a.r - b.r || a.i - b.i); // prettier-ignore
    return [...naht, ...kerne.map((e) => e.x), ...rest.filter((x) => !rang.has(id(x)))];
}
// DIE BÜCHER, DIE NUR KALT TAUSCHEN (OMEN D 4.12.: der Probe-Tausch von stamm/dirigent-kern.js brach im Akt mit „die Naht selbst
// lädt kalt“ — D spielte per eval ein): gelesen aus der EINEN Regel der Naht (`stammTausch` in stamm/studio-bruecke.js am Stand `ref`:
// `datei === "<buch>"`), nie eine zweite Liste. Die Folge lädt ihre Landung neu statt sie zu tauschen; `tausch` und `probe` sagen es
// VOR der Tür in einer Zeile und nennen den kalten Weg
// (`text`: die Naht am Stand `ref`, schon gelesen — der Halter des Studios liest sie neben dem Zug, nie im Takt seiner Schleife)
function kaltBuecher(ref = "HEAD", text = null) {
    const q = text != null ? text : gitRuf("show", `${ref}:${TAUSCH_NAHT}`).stdout;
    const a = q.indexOf("async stammTausch(");
    const kopf = a < 0 ? "" : q.slice(a, q.indexOf("throw bruch(", a));
    return [...kopf.matchAll(/datei === "([\w/.-]+\.js)"/g)].map((m) => m[1]);
}
// DIE TEILE DER SEITE, DIE HEISS TAUSCHEN (fluss 23; Meister 5.12.: Landung 4e0c8e6a lud die Welt 67 s neu für worlds/huelle/huelle.js):
// die Studio-Seiten, die die Welt-Seite lädt, und die Prozessoren des Audio-Fadens — gelesen aus der EINEN Regel der Naht
// (`static _seitenTeil` in stamm/studio-bruecke.js am Stand `ref`: ihre regulären Ausdrücke), nie eine zweite Liste
function seitenTeile(ref = "HEAD", text = null) {
    const q = text != null ? text : gitRuf("show", `${ref}:${TAUSCH_NAHT}`).stdout;
    const a = q.indexOf("static _seitenTeil(");
    const kopf = a < 0 ? "" : q.slice(a, q.indexOf("\n    }", a));
    // (platz8, A159) … und die Seite eines Entwurfs, die der Tausch der Naht selbst erkennt (`/^artifacts\/entwurf\/…\/index\.html$/
    // .exec(String(datei))` → `_entwurfSeiteTausch` → der EINE Eingang `_entwurfWeltLesen`): bis 16.12. hieß sie der Folge „fremd“ (die
    // Welt-Seite nennt sie nie), die Welt zeichnete fluss am sha von 07:35 weiter, während die Linie eine neue Seite trug
    const tausch = [...q.matchAll(/\/(\^[^\n]+?\$)\/\.exec\(String\(datei\)\)/g)].map((m) => new RegExp(m[1]));
    return [...kopf.matchAll(/\/(\^[^\n]+?\$)\/\.test\(/g)].map((m) => new RegExp(m[1])).concat(tausch);
}
const KALT_WEG = "der kalte Weg mit deinen Blobs und deinem Wort: `tausch <datei> --aus <baum> --kalt` — die Welt lädt EINMAL mit genau ihnen (die kalte Fracht der Tür), die Antwort nennt „kalt: Grund“, das Abnahme-Buch trägt den Beleg, danach `bild`"; // prettier-ignore
// die Absage ist eine Zeile und Exit 1, nie ein ABSTURZ mit Stapel: die Welt blieb unberührt
// — die EINE Art (scripts/lib/absage.cjs, werk 8): die kalte Absage ist ein Rufer derselben Absage wie jeder Bedienfehler, ohne Hilfe
const kaltNein = (text) => {
    throw new Absage("KALT " + text, { hilfe: "" });
};
// DIE EINE REGEL DER FÄDEN IM SELBSTTEST (`tausch --selbsttest`, die Klasse des Baums im vm, `stammLib.ladeKlasse`; `teile` ein
// anderer Stand des Stamms): ein Kommentar ist kein neues Gesetz (`_codeKern`), Leeren ist kein Bauen (`_bauerWarum`), ein Bauer der
// Welt nimmt die Ankunft am Ort (`_kammKroneMesh`: das Netz der Kamm-Krone, sein Rufer legt es in `state.kammKrone`; `_rauchZeichnen`
// über die Tafel des Takts), ein Bauer der Seite lädt laut (`_windUniformsEnsure`: `state.windUniforms` reist mit jeder Welt;
// `_weltNaht`: `_weltNahtKnoten` am Wirt) — und die Mutante, die die Seite nicht fragt, besteht nicht
// DAS URTEIL DER SEITE VOR DER LANDUNG (fluss 45; Koordinator 7.12.: `lande` meldete für f7d8f590 „heiß 1, die Welt lädt nicht neu“,
// die Folge lud dieselbe Landung an Radeon und OMEN kalt — zwei Stellen, zwei Urteile): `lande` fragt DIESELBE Regel, die die Seite
// beim Tausch fragt (`_bauerTraege`, `_bauerFaden` der Klasse am Stand des Kopfs, im vm) je geändertem Bauer der Bücher des Stamms.
// Die Gefäße, die die Welt erst beim ersten Bau legt (`if (!st.satzStoffe) st.satzStoffe = new Map()`, `X ||= new WeakMap()`), stehen
// leer wie in der Welt (ein leeres Verzeichnis bleibt ein Merker, `merkerWert`); was die Welt darüber hinaus füllt, kennt das vm nicht —
// darum sagt die Zeile „lädt neu“ nur mit dem Grund der Regel, nie still. → [{ datei, bauer, urteil, grund? }]
function stammKopfUrteil(buecher, K = stammLib.ladeKlasse(root)) {
    const vm = require("vm");
    const A = K.AnazhRealm;
    const r = vm.runInContext("new AnazhRealm()", K.ctx);
    r._seite = { felder: new Set(Object.keys(r)), zustand: [], szene: new Set() };
    let H = r._stammHerkunft();
    for (const q of H.code.values())
        for (const m of q.matchAll(/\b(this\.state|st|this|AnazhRealm)\.(\w+)(?:\|\||\?\?)?=new (Weak)?(Map|Set)\(\)/g)) {
            const o = m[1] === "AnazhRealm" ? A : m[1] === "this" ? r : r.state;
            if (o && o[m[2]] == null) o[m[2]] = vm.runInContext(`new ${m[3] || ""}${m[4]}()`, K.ctx);
        }
    // … und das Fach der Stoffe am Wirt (`if (!this._foundryMats) this._foundryMats = {}`, ein Glied von `WELT_GRENZE.wirt`): in der Welt
    // hält es, was sein Besitzer baute — im vm steht es mit EINEM Stellvertreter-Stoff (ein leeres Fach sagt der Regel nichts)
    for (const q of H.code.values())
        for (const m of q.matchAll(/if\(!this\.(\w+)\)this\.\1=\{\}|this\.(\w+)\|\|\(this\.\2=\{\}\)|this\.(\w+)(?:\|\||\?\?)=\{\}/g)) {
            const k = m[1] || m[2] || m[3];
            if (r[k] == null && A.WELT_GRENZE.wirt.includes(k)) r[k] = vm.runInContext("({ stellvertreter: { isMaterial: true } })", K.ctx); // prettier-ignore
        }
    // … und DER SATZ, DEN SEIN BAUER FAUL LEGT (werk24; `_ensureSeasonUniforms`, `_ensureAtmoUniforms`: `if (this.state.X) return
    // this.state.X; this.state.X = { … TSL.uniform … }`): in der Welt steht er nach dem ersten Bild, im vm stand er leer — die Regel sah
    // ein leeres Glied statt eines Satzes der Uniformen und sagte „lädt neu“, wo die Seite ihn am Ort folgen lässt (`_bauerFaden` (0)).
    // Gemessen 7.12.: 2 der 7 Bauer des Briefs lasen so kalt. Der Bauer legt ihn im vm wie in der Welt; das Bündel des vm trägt kein
    // TSL — solange er baut, steht ein Stellvertreter, dessen `uniform(v)` ein Uniform-Knoten ist (`isUniformNode`, wie die Regel ihn liest)
    const T3 = K.ctx.THREE;
    const ohneTsl = !!T3 && !T3.TSL && Object.isExtensible(T3);
    // … ein Knoten, der jede Kette trägt (`TSL.uniform(0).setName("x")` gibt sich selbst), nie ein Stück (`isTexture`) und nie ein Versprechen
    if (ohneTsl) T3.TSL = vm.runInContext("({ uniform(value) { const n = { isUniformNode: true, isNode: true, value }; const p = new Proxy(n, { get: (t, k) => (k in t || typeof k !== 'string' || /^(is|then$|toJSON$)/.test(k) ? t[k] : () => p) }); return p; } })", K.ctx); // prettier-ignore
    try {
        for (const [k, q] of H.code) {
            const m = /^(\w+)\(\)\{\s*if\((this\.state|this)\.(\w+)\)\s*return\s+\2\.\3\b/.exec(q);
            const o = m && (m[2] === "this" ? r : r.state);
            if (!m || m[1] !== k || !o || o[m[3]] != null || typeof r[k] !== "function") continue;
            try {
                r[k]();
            } catch {
                o[m[3]] = undefined; // ein Bau, der im vm nicht geht, bleibt leer — die Regel urteilt wie zuvor
            }
        }
    } finally {
        if (ohneTsl) delete T3.TSL;
    }
    H = r._stammHerkunft();
    const kern = (t) => A._codeKern(t);
    const meth = (text) => new Map(stammLib.glieder(text).filter((g) => g.art === "method" && !g.statisch).map((g) => [g.name, text.slice(g.knoten.start, g.knoten.end)])); // prettier-ignore
    const aus = [];
    for (const { datei, alt, neu } of buecher) {
        const [a, b] = [meth(alt), meth(neu)];
        for (const [k, t] of b) {
            if (!a.has(k) || kern(a.get(k)) === kern(t) || !r._bauerWarum(t).length) continue;
            if (r._bauerTraege(t, a.get(k), k)) {
                aus.push({ datei, bauer: k, urteil: "träge" });
                continue;
            }
            const u = r._bauerFaden(k, H);
            aus.push({ datei, bauer: k, urteil: u.grund ? "lädt neu" : u.neuBau ? "baut am Ort neu" : u.amOrt ? "die Welt am Ort" : u.satz ? "Satz am Ort" : "Faden", ...(u.grund ? { grund: u.grund } : {}) }); // prettier-ignore
        }
    }
    return aus;
}

Object.assign(WERKBANK_NAMEN, { zugOrdnungSelbsttest, zugGanzSelbsttest, kerneKalt, umzugReihe, umzugStand, zugReiheLesen, kaltBuecher, seitenTeile, KALT_WEG, kaltNein, stammKopfUrteil }); // prettier-ignore
module.exports = { binden: () => { ({ Absage, HUELLE_GESETZ, KERN_BUCH, TAUSCH_NAHT, geschichteWahl, gitRuf, kaltFrachtLaden, kernRang, root, stammLib, stimmeRotEnde, tauschBeleg, topLevelBindungen, zugHalbNerv, zugMischstand, zugOrdnung } = WERKBANK_NAMEN); } }; // prettier-ignore
