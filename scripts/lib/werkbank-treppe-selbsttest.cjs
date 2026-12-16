"use strict";
// werkbank-treppe-selbsttest.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): treppeSelbsttest · geschichteSelbsttest · BILD_DES_AKTS · WACHE · STICH_SEITE · stichSeiteZeile
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
let { BILD_ART, TAUSCH_BAND, TREPPE, TREPPE_UHR, WERKBANK, ableitungOffenSeite, ankunftTaeter, bildNachAbleitung, fs, geschichteWahl, gitKennung, taktVorZeile, tauschRueckGrund, tauschRueckzug, treppeBlind, treppeEile, treppeFrist, treppeHaelt, treppeRuht, treppeSchritt, treppeStapel, treppeStieg, treppeVomSchein, treppeVon, treppeWortVon, tuerAufrufErbe, tuerFristVorbei, wacheGleichesSelbsttest, wacheNachAbleitung } = WERKBANK_NAMEN; // prettier-ignore

function treppeSelbsttest() {
    const f = [];
    // DER TAKT VOR SEINER ZEILE (zug1): am eigenen Text still; die Mutante (lebendeHalter hinter dem Start, gelesen über einen Rufer — der
    // Fall 30f954aaf8) feuert beim Namen, ein Schlüssel `lebendeHalter:` im Objekt liest nichts
    f.push(...taktVorZeile([WERKBANK, ...WERKBANK_NAMEN.WERKBANK_TEILE].map((d) => fs.readFileSync(d, "utf8")).join("\n")).map((x) => `TDZ des treppeTakt: ${x}`));
    const tdz = taktVorZeile(["async function starte() {", "    const a = 1;", "    const treppeTakt = async () => {", "        if (a) b().x;", "        return { lebendeHalter: 1 };", "    };", "    const b = () => lebendeHalter();", "    setInterval(() => void treppeTakt(), 10);", "    await lade();", "    const lebendeHalter = () => [];", "}"].join("\n")); // prettier-ignore
    if (tdz.length !== 1 || !/^lebendeHalter \(Zeile 10\) liest b, den der Takt ruft,/.test(tdz[0])) f.push(`TDZ: die Mutante (lebendeHalter nach dem Start, gelesen über b) feuert nicht beim Namen — ${JSON.stringify(tdz)}`); // prettier-ignore
    const D = 1.8e12;
    const S = (o = {}) => ({ herkunft: D, bereit: true, lade: false, tausch: false, ankunft: { steht: 70, grund: null, stufen: {} }, ...o }); // prettier-ignore
    const lauf = (seite, t, kann = true, bisS = 4000) => {
        const tat = [];
        for (let s = 0; s <= bisS; s += TREPPE.taktMs / 1000) {
            const r = treppeSchritt(t, seite(s, t), D + s * 1000, kann && !tat.includes("heilen"));
            if (r.tat && r.tat !== "angekommen") tat.push(r.tat);
            if (r.tat === "heilen") Object.assign(t, { ab: D + s * 1000, halb: false }); // die Heilung lädt (`lade` stellt die Uhr, Fracht und Geschichte fallen)
            if (r.tat === "angekommen") return { tat, s, t };
            if (r.tat === "neustart") return { tat, s, t };
            if (r.tat === "sperre") return { tat, s, t };
        }
        return { tat, s: null, t };
    };
    const neu = (o = {}) => ({ stufe: 0, ab: D, nav: true, frist: treppeFrist([65, 70, 123]), dauern: [65, 70, 123], herkunft: null, ...o }); // prettier-ignore
    if (treppeFrist([65, 70, 123]) !== 246e3 || treppeFrist([]) !== 400e3 || treppeFrist([20]) !== 120e3 || treppeFrist([1500]) !== 1800e3) f.push(`die Frist des Geräts: ${[treppeFrist([65, 70, 123]), treppeFrist([]), treppeFrist([20]), treppeFrist([1500])]}`); // prettier-ignore
    // (a) Radeon 22:58: die Seite stumm nach der Navigation — Stufe 1 nach der Frist, ihre Heilung ebenso stumm → Stufe 2 (Neustart)
    const a = lauf(() => null, neu());
    if (a.tat.join() !== "heilen,neustart" || a.s !== 500) f.push(`(a) Seite stumm: ${a.tat} nach ${a.s} s (Soll heilen,neustart nach 500 s)`); // prettier-ignore
    // … der Nachfolger liest Stufe 2 aus dem Schein; seine Seite kommt nach 90 s an → 0, die Ankunft im Gedächtnis
    const nach = treppeVomSchein({ treppe: { stufe: 2, um: D, uhr: TREPPE_UHR, dauern: a.t.dauern } }, D + 5000);
    const a2 = lauf((s) => S({ herkunft: D + 1000, ...(s < 90 ? { lade: true } : {}) }), { ...nach, ab: D });
    if (nach.stufe !== 2 || a2.tat.length || a2.s !== 90 || a2.t.stufe !== 0 || a2.t.dauern.at(-1) !== 90) f.push(`(a) Nachfolger: Stufe ${nach.stufe}, ${a2.tat} an ${a2.s} s, Stufe danach ${a2.t.stufe}`); // prettier-ignore
    // (b) GTX 23:02: ein Term schließt nie („1 Bäume und Bauten wachsen“) — 1 → 2, der Nachfolger sperrt laut mit dem Term
    const term = () => S({ lade: true, ankunft: { steht: null, grund: "1 Bäume und Bauten wachsen", stufen: { quelle: 3, weltbild: null } } }); // prettier-ignore
    const b = lauf(term, neu({ dauern: [300, 500], frist: treppeFrist([300, 500]) }));
    const b2 = lauf(term, { ...treppeVomSchein({ treppe: { stufe: 2, um: D, uhr: TREPPE_UHR, dauern: [300, 500] } }, D), ab: D });
    const bt = treppeSchritt({ ...b2.t, ab: D, stufe: 2 }, term(), D + 1e7, true);
    // (platz2) die Seite antwortet nach der Heilung und hängt wieder: die Treppe sperrt laut, kein Neustart über ihr (kein zweites Laden)
    if (b.tat.join() !== "heilen,sperre" || b2.tat.join() !== "sperre" || b2.s !== 1000 || !/GESPERRT.*1 Bäume und Bauten wachsen.*Stufen offen: weltbild/.test(bt.text || "")) f.push(`(b) Term schließt nie: ${b.tat} (Soll heilen,sperre) · Nachfolger ${b2.tat} nach ${b2.s} s · ${bt.text}`); // prettier-ignore
    if (treppeSchritt(b2.t, term(), D + 2e7, true).tat !== null) f.push("(b) die Sperre sprach zweimal (Soll EINE Zeile)");
    // (c) OMEN 22:34: keine Marke vor `quelle` — die Tür lauscht noch nicht (keine Heilung), Stufe 2 nach der Frist ohne Wissen (400 s)
    const c = lauf(() => S({ bereit: undefined, nein: "die Seite lädt ihre Bücher (vor DOMContentLoaded, THREE kommt mit dem Modul)" }), { ...treppeVomSchein(null, D), ab: D }, false); // prettier-ignore
    if (c.tat.join() !== "neustart" || c.s !== 400) f.push(`(c) keine Marke: ${c.tat} nach ${c.s} s (Soll neustart nach 400 s)`);
    // (d) Meister 4496 6.12. 23:57: `seite` 0,99 s, `heimat` nie — die Seite nennt ihre Stufe (`_startHaengt`), die Sperre trägt sie
    const d = treppeHaelt(S({ lade: true, start: { stufe: "faden", ab: "seite", abS: 0.99, frist: 90, was: "die Geburt des Voxel-Fadens" } })); // prettier-ignore
    if (!/Stufe „faden“ .*90 s nach „seite“ bei 0\.99 s.*Voxel-Fadens/.test(d)) f.push(`(d) die Stufe des Starts: ${d}`);
    // (e) OMEN 4851 7.12. 00:31: die Welt spielt ab 70 s, doch heiße Tausche halten `tausch` und öffnen die Ankunft neu (`steht` null)
    // im Wechsel — die Treppe startete die spielende Welt nach 460 s neu. Ein Tausch ist keine Ladung: angekommen nach 70 s, keine Stufe
    const e = lauf((s) => S(s < 70 ? { lade: true } : { tausch: s % 20 < 10, ankunft: { steht: s % 20 < 10 ? 70 : null, grund: "offen 6", stufen: {} } }), neu({ dauern: [229, 200], frist: treppeFrist([229, 200]) })); // prettier-ignore
    if (e.tat.length || e.s !== 70) f.push(`(e) die spielende Welt im Tausch: ${e.tat} an ${e.s} s (Soll angekommen nach 70 s, keine Stufe)`); // prettier-ignore
    // die alte Seite antwortet „steht“, bevor die Navigation die neue zeigt: keine Ankunft (Mutante „ohne Herkunft“)
    if (treppeSchritt(neu({ herkunft: D - 9e5 }), S({ herkunft: D - 9e5 }), D + 10e3, true).tat === "angekommen") f.push("die alte Seite hieß angekommen");
    // eine Seite, die selbst lud, startet die Uhr; eine stehende Welt ohne Ladung bleibt still
    const selbst = { stufe: 0, ab: null, nav: true, frist: 246e3, dauern: [123], herkunft: D };
    treppeSchritt(selbst, S({ herkunft: D + 6e5, lade: true }), D + 6e5 + 3000, true);
    if (selbst.ab !== D + 6e5 || treppeSchritt({ ...selbst, ab: null, herkunft: D + 6e5 }, S({ herkunft: D + 6e5 }), D + 7e5, true).tat !== null) f.push(`die Seite lud selbst: ab ${selbst.ab}`); // prettier-ignore
    // (f) OMEN 4851 8.12. 18:53 (tuer4): die halbe Seite wirft in jedem Takt (`belichtungDerStunde is not a function`), der Ladeschirm
    // steht — Stufe 1 nach 3 Takten (30 s), nie erst nach der Frist (246 s); ein einzelner Wurf je Takt bei 20 Bildern wartet die Frist
    const wurfLauf = (dw, mutante) => {
        const t = neu();
        for (let s = 0; s <= 400; s += TREPPE.taktMs / 1000) {
            const r = treppeSchritt(t, S({ lade: true, bilder: 2 * s, wurf: dw * (s / 10), ankunft: { steht: null, grund: "bauten", stufen: { licht: null } } }), D + s * 1000, true, mutante); // prettier-ignore
            if (r.tat) return { tat: r.tat, s, text: r.text };
        }
        return { tat: null, s: null };
    };
    const fw = wurfLauf(40);
    const fm = wurfLauf(40, "ohne Wurf");
    const fe = wurfLauf(1);
    if (fw.tat !== "heilen" || fw.s !== 30 || !/warf in 3 Takten in Folge \(120 Würfe/.test(fw.text || "")) f.push(`(f) Wurf je Bild: ${fw.tat} nach ${fw.s} s (Soll heilen nach 30 s) ${fw.text || ""}`); // prettier-ignore
    if (fm.s === 30) f.push("(f) die Mutante „ohne Wurf“ heilte nach 30 s — der Fall misst nichts");
    if (fe.tat !== "heilen" || fe.s !== 250) f.push(`(f) ein Wurf je Takt: ${fe.tat} nach ${fe.s} s (Soll die Frist, heilen nach 250 s)`);
    // (g) DIE TREPPE 0 (tuer4; leib1 8.12. `leibStetig is not a function` an der angekommenen Welt): ein heißer Tausch lässt den Takt
    // werfen — im ERSTEN Takt mit Würfen fällt genau der jüngste fremde Akt (beide Dateien), heilt er, steht die Treppe still; wirft die
    // Welt weiter, lädt Stufe 1 die ganze Seite nach 3 Takten; ohne fremden Tausch dasselbe ohne Stufe 0; die Mutante „ohne Null“ wartet
    const fremdG = [{ datei: "stamm/kreatur-leib.js", autor: "leib1", nr: 7, seitS: 40 }, { datei: "stamm/siedlung-menge.js", autor: "leib1", nr: 7, seitS: 40 }, { datei: "welt-licht.js", autor: "ferne1", nr: 3, seitS: 900 }]; // prettier-ignore
    const nullLauf = (heilt, fremd, mutante, aktBei = () => null) => {
        const t = { ...neu(), ab: null };
        const z = [];
        let w = 0;
        for (let s = 0; s <= 60; s += TREPPE.taktMs / 1000) {
            if (s >= 10 && !(heilt && z.some((x) => x.tat === "zurueck"))) w += 40;
            const r = treppeSchritt(t, S({ bilder: 300 * s, wurf: w, wurfWas: w ? ["X is not a function"] : [], wurfWo: w ? ["AnazhRealm._a ← AnazhRealm._loopTakt"] : [], ankunft: { steht: true, stufen: {} } }), D + s * 1000, true, mutante, fremd, aktBei(s)); // prettier-ignore
            if (r.tat && r.tat !== "angekommen") z.push({ ...r, s }); // die erste Antwort ist die Ankunft der Seite
        }
        return z;
    };
    const g1 = nullLauf(true, fremdG);
    if (g1.length !== 1 || g1[0].tat !== "zurueck" || g1[0].s !== 10 || g1[0].nr !== 7 || g1[0].dateien.join() !== "stamm/kreatur-leib.js,stamm/siedlung-menge.js") f.push(`(g) Treppe 0: ${JSON.stringify(g1.map((x) => [x.tat, x.s, x.nr]))} (Soll EIN zurueck Akt 7 nach 10 s)`); // prettier-ignore
    const g2 = nullLauf(false, fremdG);
    if (g2.map((x) => `${x.tat}@${x.s}`).join() !== "zurueck@10,heilen@30") f.push(`(g) wirft weiter nach Treppe 0: ${g2.map((x) => `${x.tat}@${x.s}`).join()} (Soll zurueck@10,heilen@30)`); // prettier-ignore
    const g3 = nullLauf(false, []);
    if (g3.map((x) => `${x.tat}@${x.s}`).join() !== "heilen@30") f.push(`(g) ohne fremden Tausch: ${g3.map((x) => `${x.tat}@${x.s}`).join()} (Soll heilen@30)`); // prettier-ignore
    if (nullLauf(true, fremdG, "ohne Null").some((x) => x.tat === "zurueck")) f.push("(g) die Mutante „ohne Null“ tauschte zurück — der Fall misst nichts");
    // (g') DER TÄTER KAM VOR DEM ERSTEN WURF (platz8, A134; OMEN-Nacht 14./15.12.): Akt 9 tauschte, als die Seite schon warf (`wurfVor` 40
    // über dem ruhigen Zähler 0) — er ist der jüngste, fällt aber nie; Akt 7 davor fällt, die Seite steht. Kam KEIN Zug vor dem Wurf, lädt
    // die alte Treppe die Seite (heilen@30, kein Rücktausch); die Mutante „Zug nach dem Wurf“ nimmt den Unschuldigen
    const fremdN = [{ datei: "stamm/kreatur-leib.js", autor: "leib1", nr: 7, seitS: 40, wurfVor: 0 }, { datei: "welt-licht.js", autor: "ferne1", nr: 9, seitS: 5, wurfVor: 40 }]; // prettier-ignore
    const n1 = nullLauf(true, fremdN);
    if (n1.map((x) => `${x.tat}@${x.s}#${x.nr}`).join() !== "zurueck@10#7") f.push(`(g') der Zug vor dem Wurf: ${n1.map((x) => `${x.tat}@${x.s}#${x.nr}`).join()} (Soll zurueck@10#7, die Seite steht)`); // prettier-ignore
    if (!/der erste Wurf wörtlich: X is not a function @ AnazhRealm\._a/.test((n1[0] && n1[0].text) || "")) f.push(`(g') das Wort an den Täter trägt den ersten Wurf nicht wörtlich: ${(n1[0] && n1[0].text) || "-"}`); // prettier-ignore
    const n2 = nullLauf(false, fremdN.slice(1));
    if (n2.map((x) => `${x.tat}@${x.s}`).join() !== "heilen@30") f.push(`(g') nur ein Zug nach dem Wurf: ${n2.map((x) => `${x.tat}@${x.s}#${x.nr}`).join()} (Soll heilen@30, die alte Treppe)`); // prettier-ignore
    if ((nullLauf(true, fremdN, "Zug nach dem Wurf")[0] || {}).nr !== 9) f.push("(g') die Mutante „Zug nach dem Wurf“ nahm nicht den Unschuldigen — der Fall misst nichts");
    // (g'') DER WURF UNTER DER SCHAU (platz8, A134; Meister-Welt 15.12. 02:58: die Folge zog um 02:56 a549e89912 — Linie, kein fremder
    // Zug —, ihr nächster Zug ging 02:57 selbst zurück; die Schau +10 J des Koordinators (Akt 7579, 02:58:15) warf 1 031-mal, die Treppe 1
    // lud 13 s in seinem Akt die Seite neu, Heilung 6, 23 s): unter der Schau ruft die Treppe EINMAL ihren Halter und lädt nie; nach dem
    // Ende des Akts zählt sie neu — wirft die Welt weiter, heilt sie 3 Takte danach. Jede Zeile trägt den Wurf wörtlich und den Akt davor.
    // Die Mutante „Wurf im Akt lädt“ (die Treppe bis hier) lädt mitten in der Schau — ROT
    const schau = (s) => (s < 40 ? { nr: 7579, autor: "koordinator", was: "schau", weg: "/schau", seit: D, laeuft: true } : { nr: 7579, autor: "koordinator", was: "schau", weg: "/schau", ende: D + 40000, laeuft: false }); // prettier-ignore
    const wa1 = nullLauf(false, [], null, schau);
    if (wa1.map((x) => `${x.tat}@${x.s}`).join() !== "aktwurf@30,heilen@60") f.push(`(g'') Wurf unter der Schau: ${wa1.map((x) => `${x.tat}@${x.s}`).join()} (Soll aktwurf@30,heilen@60 — Neu-Ladungen im Akt 0)`); // prettier-ignore
    if (!wa1.every((x) => /der erste Wurf wörtlich: X is not a function @ AnazhRealm\._a.* · der Akt davor: Akt 7579 \(koordinator · schau, (läuft seit 30|endete vor 20) s\)/.test(x.text || ""))) f.push(`(g'') eine Stufe ohne Wurf oder Akt: ${wa1.map((x) => x.text).join(" | ")}`); // prettier-ignore
    const wa2 = nullLauf(false, [], "Wurf im Akt lädt", schau);
    if (!(wa2[0] && wa2[0].tat === "heilen" && wa2[0].s < 40)) f.push("(g'') die Mutante „Wurf im Akt lädt“ lud nicht in der Schau — der Fall misst nichts");
    const wa3 = nullLauf(false, [], null, () => ({ nr: 12, autor: "platz3", was: "tausch", weg: "/tausch", seit: D, laeuft: true }));
    if (wa3.map((x) => `${x.tat}@${x.s}`).join() !== "heilen@30") f.push(`(g'') unter einem Tausch wartet die Treppe nie: ${wa3.map((x) => `${x.tat}@${x.s}`).join()} (Soll heilen@30)`); // prettier-ignore
    // (k) DIE TREPPE ALS FUNKTION (treppe1, Schlange A2): die halbe Welt nach dem kalten Kopf (Fracht über der Linie, Radeon 65–123 s)
    // kommt nicht an — die ganze Seite nach 1 × der langsamsten Ankunft (130 s im Takt), nie erst nach 2 × (250 s); die ganze Seite
    // danach wartet 2 × bis zum Neustart (380 s). Die Mutante „halb wie ganz“ (die Frist bis treppe1) wartet 250 s — ROT
    const halbLauf = (mutante) => {
        const t = neu({ halb: true });
        const z = [];
        for (let s = 0; s <= 1000 && z.length < 2; s += TREPPE.taktMs / 1000) {
            const r = treppeSchritt(t, S({ lade: true, ankunft: { steht: null, grund: "bauten", stufen: { weltbild: null } } }), D + s * 1000, true, mutante); // prettier-ignore
            if (r.tat === "heilen") Object.assign(t, { ab: D + s * 1000, halb: false });
            if (r.tat) z.push(`${r.tat}@${s}${r.tat === "heilen" && /halbe Welt.*Fracht und Geschichte fallen/.test(r.text) ? "·halb" : ""}`);
        }
        return z.join();
    };
    const kh = halbLauf();
    if (kh !== "heilen@130·halb,sperre@380") f.push(`(k) die halbe Welt nach dem kalten Kopf: ${kh} (Soll heilen@130·halb,sperre@380 — die geheilte Seite antwortet)`);
    if (halbLauf("halb wie ganz") === kh) f.push("(k) die Mutante „halb wie ganz“ stieg wie das Gesetz — der Fall misst nichts");
    // (l) DIE UHR DER STUFE BEGINNT MIT IHRER TAT (A2, tuer-4496 9.12. 15:35): die Heilung der halben Welt wartet hinter einem Akt (dort
    // 56 s), ihre Ladung beginnt erst dann (`lade` stellt `ab`) und kommt 70 s später an — bis dahin fällt keine Sperre, der Nerv schweigt.
    // Die Mutante „Frist ab der alten Ladung“ (die Regel bis A2) sperrt 10–20 s nach der Tat — ROT, und der Nerv `treppeEile` nennt es
    const tatLauf = (mutante) => {
        const t = neu({ halb: true, dauern: [70] });
        const z = [];
        let heilS = null;
        let eile = null;
        for (let s = 0; s <= 600; s += TREPPE.taktMs / 1000) {
            if (heilS != null && s === heilS + 60) Object.assign(t, { ab: D + s * 1000, ruhtMs: 0, halb: false });
            if (heilS != null && s >= heilS + 130) break;
            const r = treppeSchritt(t, S({ lade: true, ankunft: { steht: null, grund: "bauten", stufen: { weltbild: null } } }), D + s * 1000, heilS == null, mutante); // prettier-ignore
            if (r.tat === "heilen") heilS = s;
            if (r.eile) eile = r.eile;
            if (r.tat) z.push(`${r.tat}@${s}`);
        }
        return { z: z.join(), eile };
    };
    const kl = tatLauf();
    const klm = tatLauf("Frist ab der alten Ladung");
    if (!/^heilen@\d+$/.test(kl.z) || kl.eile) f.push(`(l) die Heilung hinter einem Akt: ${kl.z}${kl.eile ? ` · ${kl.eile}` : ""} (Soll heilen@… allein — die Frist der Stufe 1 zählt ab ihrer Tat)`); // prettier-ignore
    if (!/sperre/.test(klm.z) || !klm.eile) f.push(`(l) die Mutante „Frist ab der alten Ladung“: ${klm.z}, Nerv ${klm.eile ? "feuerte" : "schwieg"} (Soll sperre und der Nerv feuert) — der Fall misst nichts`); // prettier-ignore
    if (!treppeEile({ tatAb: D, frist: 140000, stufe: 3 }, "sperre", D + 20000) || treppeEile({ tatAb: D, frist: 140000, stufe: 3 }, "sperre", D + 140000) || treppeEile({ tatAb: D, frist: 140000 }, "heilen", D)) f.push("(l) der Nerv der eilenden Treppe an seinen Kanten"); // prettier-ignore
    // die reine Funktion an ihren Kanten: Ladestufe × Zeit, ohne Stand
    const tv = (stufe, o, m) => treppeVon(stufe, { dauern: [65, 70, 123], kann: true, ladeS: null, wurfS: null, ...o }, m);
    const kanten = [
        [tv(0, { ladeS: 122, halb: true }).tat, null], [tv(0, { ladeS: 123, halb: true }).tat, "heilen"], [tv(0, { ladeS: 123 }).tat, null],
        [tv(0, { ladeS: 246 }).tat, "heilen"], [tv(0, { ladeS: 246, kann: false }).tat, "neustart"], [tv(1, { ladeS: 246, halb: true }).tat, "neustart"],
        [tv(2, { ladeS: 246 }).tat, "sperre"], [tv(3, { ladeS: 9e6 }).tat, null], [tv(0, { wurfS: 20 }).tat, null], [tv(0, { wurfS: 30 }).tat, "heilen"],
        [tv(1, { wurfS: 300 }).tat, null], [tv(0, { wurfS: 30 }, "ohne Wurf").tat, null],
        [tv(1, { ladeS: 246, antwortet: true }).tat, "sperre"], [tv(1, { ladeS: 246, antwortet: true }, "im Kreis").tat, "neustart"], [tv(1, { ladeS: 40, wurfS: 30, antwortet: true }).tat, "sperre"],
        [tv(2, { ladeS: 40, wurfS: 30, antwortet: true }).tat, "sperre"], [tv(1, { ladeS: 40, wurfS: 30 }).tat, null], [tv(0, { ladeS: 40, wurfS: 30, antwortet: true, kann: false }).tat, null], [tv(0, { ladeS: 10, halb: true }).bisS, 123], [tv(0, { ladeS: 10, halb: true, dauern: [20] }).bisS, 120],
    ]; // prettier-ignore
    const kf = kanten.findIndex(([ist, soll]) => ist !== soll);
    if (kf >= 0) f.push(`(k) treppeVon an Kante ${kf}: ${kanten[kf][0]} (Soll ${kanten[kf][1]})`);
    // der Nerv der Treppe: provoziert (ein Sprung über eine Stufe, ein Fall ohne Ankunft) feuert er, am Gesetz schweigt er
    if (!treppeStieg(0, 2, "heilen") || !treppeStieg(1, 0, null) || !treppeStieg(0, 1, null)) f.push("(k) der Nerv der Treppe schwieg am provozierten Bruch");
    if (treppeStieg(0, 1, "heilen") || treppeStieg(0, 2, "neustart") || treppeStieg(2, 0, "angekommen") || treppeStieg(1, 1, "zurueck") || treppeStieg(3, 3, null)) f.push("(k) der Nerv der Treppe feuerte am Gesetz"); // prettier-ignore
    // (h) der teure Rücktausch auf die Linie bleibt (tuer4; schnee8 an der OMEN, Bildzeit 8,4 → 205 ms): der Grund nennt die Kosten, zieht nie zurück
    // die Wache vorher und nachher als Reihe gezeichneter Bilder (`bildUhrSeite`): `V(ms)` 12 Bilder davor, `N(ms)` 20 danach
    const V = (ms, n = 12) => ({ bildMs: ms, reihe: Array(n).fill(ms), art: BILD_ART });
    const N = (ms, n = 20, mehr = {}) => ({ bildMs: ms, bilder: n, reihe: Array(n).fill(ms), art: BILD_ART, ...mehr });
    const teuer = tauschRueckGrund(V(8.4), N(205, 30), null);
    if (!teuer) f.push("(h) die Wache nannte 8,4 → 205 ms nicht — der Fall misst nichts");
    else if (tauschRueckzug(teuer, true) !== null || tauschRueckzug(teuer, false) !== teuer) f.push(`(h) der teure Weg zur Linie: Rückzug ${tauschRueckzug(teuer, true)} (Soll null), weg von ihr ${tauschRueckzug(teuer, false)}`); // prettier-ignore
    if (tauschRueckzug(teuer, true, "kostet") === null) f.push("(h) die Mutante „kostet“ blieb — der Fall misst nichts");
    // (j) DIE WACHE URTEILT NACH DER ABLEITUNG (tuer6; FUND 24d3603afd, Akt 2984 33,5 → 117,1 ms): eine provozierte lange Ableitung
    // (60 Bilder à 117 ms, dann 20 à 30 ms — die Ableitung trägt drei Viertel der Bilder, wie an der Welt bis zu 40 danach) wird getragen; ein echter Rückschritt danach (20 à 117 ms) fällt; eine Ableitung, die in
    // der Frist nicht schließt, urteilt der Nachreicher (A31b); ein Tausch ohne Ableitung urteilt wie bis hier ab dem vierten Bild. Die Mutante
    // „ab Bild 3“ (das Urteil bis tuer6) nimmt die lange Ableitung zurück — ROT; der Nerv feuert an ihr und schweigt am Gesetz
    const reihe = (...t) => t.flatMap(([n, ms]) => Array(n).fill(ms));
    const wJ = (d, ende, mutante = false) => {
        const u = mutante ? { ab: 3, ms: bildNachAbleitung(d, 0).ms } : bildNachAbleitung(d, ende);
        return { wurf: 0, naht: [], rufe: 0, bildMs: u.ms, bilder: d.length, urteilAb: u.ab, reihe: d.slice(u.ab), art: BILD_ART, ableitung: { ende, endeMs: ende == null ? null : ende * 117, ms: 20000, offen: "leiber 3, spieler 1" } }; // prettier-ignore
    };
    const lang = reihe([60, 117], [20, 30]);
    const j1 = tauschRueckGrund(V(33.5), wJ(lang, 60), null);
    if (j1) f.push(`(j) die lange Ableitung mit gleichem Bild danach fiel: ${j1}`);
    if (wacheNachAbleitung(wJ(lang, 60))) f.push("(j) der Nerv feuerte am Gesetz");
    const j2 = tauschRueckGrund(V(33.5), wJ(reihe([30, 117], [20, 117]), 30), null);
    if (!j2 || !/nach dem Ende der Ableitung in Bild 30/.test(j2)) f.push(`(j) der echte Rückschritt nach der Ableitung blieb: ${j2}`);
    // A31b: die Ableitung, die in der Frist nicht schließt, urteilt die Wache nie — der Nachreicher urteilt an der geschlossenen Welt
    const j3 = tauschRueckGrund(V(33.5), wJ(reihe([100, 117]), null), null);
    if (j3) f.push(`(j) die Wache urteilte die offene Ableitung statt des Nachreichers: ${j3}`);
    if (tauschRueckGrund(V(33.5), wJ(reihe([100, 117]), null), null, TAUSCH_BAND, true)) f.push("(j) die Ankunft am Ort ohne Ende urteilte die Bildzeit");
    const ohne = reihe([3, 400], [20, 30]);
    if (bildNachAbleitung(ohne, 0).ab !== 3 || tauschRueckGrund(V(30), wJ(ohne, 0), null)) f.push("(j) ohne Ableitung urteilt die Wache nicht ab dem vierten Bild");
    const jm = wJ(lang, 60, true);
    if (!tauschRueckGrund(V(33.5), jm, null)) f.push("(j) die Mutante „ab Bild 3“ trug die lange Ableitung — der Fall misst nichts");
    if (!wacheNachAbleitung(jm)) f.push("(j) der Nerv schwieg an der Mutante „ab Bild 3“");
    // (k) DIE SEITE KENNT DEN GIESSER (platz8 10.12., Fund platz7 Wort 5d360e02aa, 38,8 → 74,1 ms bei `ende 0`): 5 alternde Werke im
    // Schirm und 3 Abgeleitete alter Fassung halten die Ableitung offen, dieselben vor dem Tausch nicht; die Farbe des Gießers (60 Bilder
    // à 74,1 ms, dann 20 à 38,8) urteilt nach dem Ende und steht. Die Mutante „Seite ohne Gießer“ (bis platz8) schließt bei 0 — ROT
    const gAlt = { a: globalThis.anazhRealm, r: globalThis.r };
    globalThis.anazhRealm = { state: {} };
    globalThis.r = { _weltOffen: () => ({ foundry: 83, alter: 5, karten: 0, wald: 7 }), _abgeleitete: new Map([["fachwerk", { zaehle: () => ({ alt: 2, neu: 9, offen: 1 }) }]]) };
    const kSeite = (s) => {
        const o = s(null);
        return { o, ende: Object.keys(o).length ? 60 : 0, vor: Object.keys(s(o)).length };
    };
    const kMut = new Function(`return ${String(ableitungOffenSeite).replace(/const wo = [\s\S]*?z\.fassung = fassung;/, "")}`)();
    const k1 = kSeite(ableitungOffenSeite);
    const k0 = kSeite(kMut);
    globalThis.anazhRealm = gAlt.a;
    globalThis.r = gAlt.r;
    const farbe = reihe([60, 74.1], [20, 38.8]);
    if (k1.o.foundry !== 83 || k1.o.alter !== 5 || k1.o.fassung !== 3 || "karten" in k1.o || "wald" in k1.o || k1.vor) f.push(`(k) die Seite las den Gießer nicht: ${JSON.stringify(k1.o)}, über dem Vorher ${k1.vor}`); // prettier-ignore
    const kG = tauschRueckGrund(V(38.8), wJ(farbe, k1.ende), null);
    if (kG) f.push(`(k) die Ableitung des Gießers zog zurück: ${kG}`);
    if (k0.ende !== 0 || !tauschRueckGrund(V(38.8), wJ(farbe, k0.ende), null)) f.push(`(k) die Mutante „Seite ohne Gießer“ trug die Farbe — der Fall misst nichts (ende ${k0.ende})`); // prettier-ignore
    f.push(...wacheGleichesSelbsttest());
    // (i) DER TÄTER STEHT IM STAPEL (tuer4; FUND tiere1 an der OMEN): zwei fremde Tausche, der ÄLTERE (stoff-karte.js) definiert die
    // innerste werfende Funktion — er fällt, der jüngere (kreatur-leben.js) bleibt; ohne Treffer im Stapel der jüngste; Mutante „ohne Stapel“
    const texteI = { "stamm/stoff-karte.js": "class X {\n    _karteSchichtReihen(k) {\n        return k.a.b;\n    }\n    _karteJahrTakt() { this._karteSchichtReihen(); }\n}", "stamm/kreatur-leben.js": "const y = () => this._karteJahrTakt();" }; // prettier-ignore
    const fremdI = [{ datei: "stamm/kreatur-leben.js", autor: "tiere1", nr: 1081, seitS: 30 }, { datei: "stamm/stoff-karte.js", autor: "schnee8", nr: 1032, seitS: 600 }]; // prettier-ignore
    const woI = ["AnazhRealm._karteSchichtReihen ← AnazhRealm._karteJahrTakt ← AnazhRealm._loopTakt"];
    const iT = (mut, wo = woI) => nullLauf(true, treppeStapel(fremdI, wo, (d) => texteI[d]), mut).find((x) => x.tat === "zurueck");
    const i1 = iT(null);
    if (!i1 || i1.nr !== 1032 || i1.dateien.join() !== "stamm/stoff-karte.js") f.push(`(i) der Täter im Stapel: ${i1 ? `Akt ${i1.nr} ${i1.dateien}` : "keiner"} (Soll Akt 1032 stamm/stoff-karte.js)`); // prettier-ignore
    const i2 = iT(null, ["AnazhRealm._sonstwo"]);
    if (!i2 || i2.nr !== 1081) f.push(`(i) ohne Treffer im Stapel: Akt ${i2 && i2.nr} (Soll der jüngste, 1081)`);
    if ((iT("ohne Stapel") || {}).nr === 1032) f.push("(i) die Mutante „ohne Stapel“ traf den Täter — der Fall misst nichts");
    // der Stufe-2-Schein verfällt nach Frist + Gnade; die Folge liest die Frist der Tür
    if (treppeVomSchein({ treppe: { stufe: 2, um: D, uhr: TREPPE_UHR, dauern: [100] } }, D + 300e3).stufe !== 0) f.push("ein alter Stufe-2-Schein galt");
    // DER AUFRUF ERBT (netz1): der Fall 8.12. 06:45 — ein Übergabe-Kind mit „start --port 4496 --uebergabe“ über einer Welt mit Fenster erbt
    // `--echt --seite …` des Vorgängers, behält seine Datei; ein Vorgänger ohne Aufruf (älterer Code) lässt den eigenen
    const meister = { datei: "C:/mp/scripts/werkbank.cjs", argv: ["start", "--echt", "--seite", "http://localhost:4396", "--port", "4496", "--ort", "dorf"] }; // prettier-ignore
    const kind = { datei: "C:/mp2/scripts/werkbank.cjs", argv: ["start", "--port", "4496", "--uebergabe"] };
    const er = tuerAufrufErbe(kind, meister);
    if (er.aufruf.datei !== kind.datei || er.aufruf.argv.join(" ") !== meister.argv.join(" ") || !/„start --port 4496“ → „start --echt/.test(er.anders || "")) f.push(`der Aufruf erbt nicht: ${JSON.stringify(er)}`); // prettier-ignore
    if (tuerAufrufErbe(kind, undefined).aufruf.argv.join(" ") !== "start --port 4496" || tuerAufrufErbe({ ...meister, argv: [...meister.argv, "--uebergabe"] }, meister).anders !== null) f.push("der Aufruf ohne Vorgänger oder gleich"); // prettier-ignore
    if (tuerFristVorbei({ treppe: { bis: D } }, D + 30e3) || !tuerFristVorbei({ treppe: { bis: D } }, D + 61e3) || tuerFristVorbei({ treppe: { bis: null } }, D + 9e9)) f.push("tuerFristVorbei");// prettier-ignore
    // (l) DER FALL OMEN :4851 9.12. (platz2, Schlange A5): ab ≈ 08:30 und ab 09:20 hing die kalte Ankunft im Ladeschirm, jedes Bild warf
    // „KERN-PFLICHT … Hand-Mitte (leibKette, Ofen L0)“ (35 174 Würfe in 665 s); die Tür trug aus ihrem Schein Stufe 2 und das Gedächtnis
    // 18 223 … 25 543 s — die Frist am Deckel 1 800 s, die Wurf-Regel nur auf Stufe 0, kein Wort. Soll: das Gift fällt beim Lesen, eine
    // adoptierte Seite trägt die Dauer ihres Weltbilds, die erbende Tür sperrt nach 30 s laut mit Täter, ein frischer Fall heilt EINMAL
    // nach 30 s und sperrt, wenn die geheilte Seite wieder wirft; das Wort nennt Täter und Glied. Mutanten „Alter als Dauer“ und „im Kreis“ ROT
    const L0 = "Loop-Frame-Fehler abgefangen (die Welt läuft weiter): Error: KERN-PFLICHT verletzt: der Guss trägt keine Hand-Mitte (leibKette, Ofen L0)\n    at Object.leibKette (http://localhost:4347/koerper-core.js?v=18.546.658:15451:84)\n    at AnazhRealm._leibKette (http://localhost:4347/stamm/koerper-bewegung.js"; // prettier-ignore
    const gift = { treppe: { stufe: 2, um: D, ab: D - 900e3, dauern: [18223, 20630, 21126, 21419, 22230, 25543] } };
    const lG = treppeVomSchein(gift, D + 5000);
    const lR = treppeVomSchein({ treppe: { stufe: 0, um: D, dauern: [10538, 13993, 1261, 1361, 2796, 4190] } }, D + 5000); // der Schein der Radeon 9.12.
    const lE = treppeVomSchein({ treppe: { stufe: 0, um: D, uhr: TREPPE_UHR, dauern: [65, 70, 123] } }, D + 5000);
    // (A17, platz1) der Schein der OMEN 9.12. 16:31 — Dauern ab der Navigation, eine davon ein Welt-Wechsel am Ort: ohne die Uhr der Welt fällt er
    const lU = treppeVomSchein({ treppe: { stufe: 0, um: D, dauern: [64, 64, 64, 61, 64, 1149] } }, D + 5000);
    if (lU.dauern.length || lU.frist !== TREPPE.ohneMs) f.push(`(l) das Gedächtnis ohne die Uhr der Welt: [${lU.dauern}] Frist ${lU.frist / 1000} s (Soll leer, ${TREPPE.ohneMs / 1000} s)`); // prettier-ignore
    if (lR.dauern.length || lR.frist !== 400e3 || lE.dauern.join() !== "65,70,123") f.push(`(l) das Gift der Radeon: [${lR.dauern}] Frist ${lR.frist / 1000} s · ein echtes Gedächtnis [${lE.dauern}] (Soll leer, 400 s · 65,70,123)`); // prettier-ignore
    if (lG.dauern.length || lG.frist !== 400e3 || lG.stufe !== 2) f.push(`(l) das Gift im Schein: dauern ${lG.dauern} · Frist ${lG.frist / 1000} s · Stufe ${lG.stufe} (Soll keine Dauer, 400 s, Stufe 2 geerbt)`); // prettier-ignore
    // die adoptierte Seite, seit 5 h angekommen: ihre Dauer ist ihr Weltbild (64 s), nie ihr Alter; ohne Weltbild keine
    const adopt = (o, m) => { const t = treppeVomSchein(null, D); treppeSchritt(t, S({ herkunft: D - 18e6, ...o }), D, true, m); return t.dauern.join(); }; // prettier-ignore
    if (adopt({ weltbild: 64 }) !== "64" || adopt({}) !== "") f.push(`(l) die adoptierte Seite: mit Weltbild [${adopt({ weltbild: 64 })}] (Soll 64), ohne [${adopt({})}] (Soll leer)`); // prettier-ignore
    if (adopt({}, "Alter als Dauer") === "") f.push("(l) die Mutante „Alter als Dauer“ trug kein Alter — der Fall misst nichts");
    const haengt = (abS) => (s0, t) => S({ herkunft: D + abS(t) * 1000, lade: true, bereit: true, wurf: Math.max(0, 580 * (s0 - abS(t)) / 10), wurfWas: [L0], wurfWo: ["leibKette ← _leibKette ← _greifTakt ← _animateHuman"], ankunft: { steht: null, grund: "Fege-Takt nahWiese wartet, nahStreu wartet", stufen: { boden: 9.5, wald: 286 } } }); // prettier-ignore
    // die erbende Tür an der Seite der OMEN (seit 900 s im Schirm, über der Frist 400 s): sie sperrt im ersten Takt; an einer jungen
    // Seite (100 s) nach drei werfenden Takten — beide ohne zweites Laden
    const erbe = lauf(haengt(() => -900), { ...lG }, true, 2000);
    const erbeJung = lauf(haengt(() => -100), { ...treppeVomSchein(gift, D + 5000) }, true, 2000);
    const fallZ = (m) => {
        const t = treppeVomSchein(null, D);
        t.ab = D;
        const z = [];
        for (let s0 = 0; s0 <= 900 && z.length < 3; s0 += TREPPE.taktMs / 1000) {
            const r = treppeSchritt(t, haengt((tt) => (tt.heilAb == null ? 0 : tt.heilAb))(s0, t), D + s0 * 1000, true, m);
            if (r.tat === "heilen") Object.assign(t, { ab: D + s0 * 1000, heilAb: s0 });
            if (r.tat) z.push({ ...r, s: s0 });
            if (r.tat === "sperre" || r.tat === "neustart") break;
        }
        return z;
    };
    const lf = fallZ();
    const lk = fallZ("im Kreis");
    const kurz = (z) => z.map((x) => `${x.tat}@${x.s}`).join();
    if (erbe.tat.join() !== "sperre" || erbe.s !== 0 || erbeJung.tat.join() !== "sperre" || erbeJung.s !== 20) f.push(`(l) die erbende Tür (Stufe 2, Gift): ${erbe.tat} nach ${erbe.s} s, junge Seite ${erbeJung.tat} nach ${erbeJung.s} s (Soll sperre nach 0 und 20 s — die erste Lesung wirft schon, drei Takte — bis platz2 nach 1 800 s, ohne Wort)`); // prettier-ignore
    if (kurz(lf) !== "heilen@30,sperre@60") f.push(`(l) der frische Fall: ${kurz(lf)} (Soll heilen@30,sperre@60 — einmal heilen, dann laut)`);
    if (kurz(lk) === kurz(lf)) f.push("(l) die Mutante „im Kreis“ fuhr wie das Gesetz — der Fall misst nichts");
    const lw = lf[0] && treppeWortVon(lf[0], 4851, [{ datei: "stamm/koerper-bewegung.js", autor: "giesserei1", nr: 9 }], { kurz: "b639ff0c koerper: …", macher: "giesserei1" }); // prettier-ignore
    const lw3 = lf[1] && treppeWortVon(lf[1], 4851, [], null);
    if (!lw || !/^ROT WELT :4851 — DIE TREPPE 1: ANKUNFT HÄNGT seit \d+ s · wartet: das erste Weltbild — jedes Bild wirft .* · Täter: koerper-core\.js:15451 KERN-PFLICHT verletzt: der Guss trägt keine Hand-Mitte \(leibKette, Ofen L0\) \(leibKette ← /.test(lw.text) || lw.an.join() !== "giesserei1" || !/der jüngste Kopf an koerper-core\.js: b639ff0c/.test(lw.text)) f.push(`(l) das Wort der Heilung: ${lw && lw.text} → ${lw && lw.an}`); // prettier-ignore
    if (!lw3 || !/^ROT WELT :4851 — DIE TREPPE 3 — GESPERRT: ANKUNFT HÄNGT .*Täter: koerper-core\.js:15451 .*kein zweites Laden desselben Falls \(Stufe 1 → 3\)/.test(lw3.text)) f.push(`(l) das Wort der Sperre: ${lw3 && lw3.text}`); // prettier-ignore
    if (treppeWortVon({ tat: "angekommen", text: "x" }, 4851) || treppeWortVon({ tat: "zurueck", text: "x" }, 4851)) f.push("(l) eine Ankunft oder die Treppe 0 sprach ein Wort der Stufe");
    // der Halter der offenen Stufe ohne Wurf: der Wald-Plan beim Namen
    const lt = ankunftTaeter(S({ lade: true, ankunft: { steht: null, stufen: { boden: 9, wald: null }, halter: { wald: { halter: "Plan 43 Zellen im Blick (vegetation-wiese _tickWaldPlan: Schlange 43)" } } } }), false); // prettier-ignore
    if (!lt || lt.datei !== "stamm/vegetation-wiese.js" || !/_tickWaldPlan \(Stufe wald\)/.test(lt.text)) f.push(`(l) der Halter der offenen Stufe: ${JSON.stringify(lt)}`);
    // (m) DER WECHSEL AM ORT UNTER DREI BLICKEN (A17 zweiter Lauf; OMEN :4851 9.12. 18:13:33 platz7 tauscht planet-core.js, drei Blicke bis
    // 18:14:50 sehen eine stehende Welt, 18:15:49 „TREPPE 1: ANKUNFT HÄNGT seit 136 s · die Ankunft schließt nicht“ und Neu-Laden; ≈ 18:27
    // derselbe Fall nach 130 s): der Wechsel öffnet die Ladung an seiner Herkunft, drei Takte ruhen unter Akten, ab 40 s steht die Seite.
    // Soll: angekommen im ersten stehenden Takt, keine Stufe, der Nerv still; Mutante „Ruhe schiebt den Beginn“ (die Regel bis hier): keine
    // Ankunft, die Treppe 1 lädt die stehende Welt nach ihrer Frist, der Nerv feuert
    const wechsel = (m) => {
        const t = { ...treppeVomSchein({ treppe: { stufe: 0, um: D, uhr: TREPPE_UHR, dauern: [64, 63, 42, 67, 67, 64] } }, D), herkunft: D - 9e5 }; // prettier-ignore
        const seite = (s0) => S({ herkunft: D, wechsel: true, lade: s0 < 40, weltbild: s0 < 40 ? null : 40, ankunft: { steht: s0 < 40 ? null : 40, grund: null, stufen: { boden: 9, wald: s0 < 40 ? null : 38 }, offen: { foundry: "1 seit 5 s" } } }); // prettier-ignore
        const z = { tat: [], s: null, nerv: null, text: null };
        for (let s0 = 0; s0 <= 400; s0 += TREPPE.taktMs / 1000) {
            if (s0 >= 10 && s0 <= 30) {
                treppeRuht(t, m); // drei Blicke halten die Tür (`treppeTakt` ruht)
                continue;
            }
            const r = treppeSchritt(t, seite(s0), D + s0 * 1000, true, m);
            z.nerv = z.nerv || treppeBlind(t, seite(s0));
            if (r.tat === "angekommen") return { ...z, s: s0, t };
            if (r.tat) return { ...z, tat: [r.tat], s: s0, text: r.text, t };
        }
        return { ...z, t };
    };
    const mW = wechsel();
    const mA = wechsel("Ruhe schiebt den Beginn");
    if (mW.tat.length || mW.s !== 40 || mW.nerv || mW.t.dauern.join() !== "64,63,42,67,67,64") f.push(`(m) der Wechsel am Ort unter drei Blicken: ${mW.tat} an ${mW.s} s, Nerv ${mW.nerv}, Gedächtnis [${mW.t.dauern}] (Soll angekommen an 40 s, keine Stufe, Nerv still, das Gedächtnis der kalten Ladung unberührt)`); // prettier-ignore
    // der Wechsel schreibt die Frist der kalten Ladung nie (Mutante „Wechsel als Ladung“: 40 s ins Gedächtnis); die kalte Seite schon
    const mL = wechsel("Wechsel als Ladung");
    if (mL.t.dauern.at(-1) !== 40) f.push(`(m) die Mutante „Wechsel als Ladung“ schrieb nichts ins Gedächtnis — der Fall misst nichts: [${mL.t.dauern}]`); // prettier-ignore
    if (mA.tat.join() !== "heilen" || !mA.nerv || !/die Seite steht \(bereit, kein Ladeschirm\)/.test(mA.text || "")) f.push(`(m) die Mutante „Ruhe schiebt den Beginn“ fuhr nicht wie der Fall OMEN 18:15: ${mA.tat} an ${mA.s} s, Nerv ${mA.nerv && mA.nerv.slice(0, 80)}`); // prettier-ignore
    // (n) die LADUNG DER TÜR, deren Seite die Geschichte am Ort wechselt (OMEN 19:01: 13 s nach der Navigation): dieselbe kalte Ladung —
    // angekommen an 70 s, die Dauer 70 s im Gedächtnis; die Mutante „Wechsel als Ladung“ öffnet sie neu und vergisst die kalte Dauer
    const kalt = (m) => {
        const t = { ...treppeVomSchein(null, D), herkunft: D - 9e5, ab: D, tuerLadung: true, nav: true };
        for (let s0 = 0; s0 <= 400; s0 += TREPPE.taktMs / 1000) {
            const w = s0 >= 13;
            const r = treppeSchritt(t, S({ herkunft: D + (w ? 13000 : 800), wechsel: w, lade: s0 < 70, weltbild: s0 < 70 ? null : 57 }), D + s0 * 1000, true, m); // prettier-ignore
            if (r.tat) return { tat: r.tat, s: s0, dauern: t.dauern.join() };
        }
        return { tat: null, s: null, dauern: t.dauern.join() };
    };
    const nK = kalt();
    const nM = kalt("Wechsel als Ladung");
    if (nK.tat !== "angekommen" || nK.s !== 70 || nK.dauern !== "70") f.push(`(n) die Ladung der Tür mit Wechsel der Geschichte: ${nK.tat} an ${nK.s} s, Gedächtnis [${nK.dauern}] (Soll angekommen an 70 s, [70])`); // prettier-ignore
    if (nM.dauern === nK.dauern) f.push(`(n) die Mutante „Wechsel als Ladung“ fuhr wie das Gesetz — der Fall misst nichts`);
    const mH = treppeHaelt(S({ lade: true, ankunft: { steht: null, stufen: { wald: null }, halter: { wald: { halter: "Plan 5 Zellen im Blick (vegetation-wiese _tickWaldPlan)" } }, offen: { foundry: "1 seit 5 s" } } })); // prettier-ignore
    if (!/Stufen offen: wald · es hält: Plan 5 Zellen .* · offen in der Seite: foundry 1 seit 5 s/.test(mH)) f.push(`(m) der Halter im Wort: ${mH}`);
    // (o) DIE ÜBERGABE IST KEIN NEUER FALL (A157, Meister-Welt 16.12. 05:48): die Seite von vor 145 s stand gebucht, der Nachfolger erbt
    // den Schein; die Schau 14264 stellt den Ladeschirm (Boden offen) 300 s lang — Soll 0 Heilungen. Mutante „Übergabe ohne Herkunft“
    // (der Stand bis 16.12.): die fremde Ladung ab der Herkunft, ihr Alter 145 s gegen die Frist 120 s, Heilung im ersten Takt
    const oSchau = (s0) => S({ herkunft: D - 145e3, lade: s0 < 300, ankunft: { steht: null, stufen: { boden: null } } });
    const vorg = (o = {}) => ({ treppe: { stufe: 0, um: D - 2000, uhr: TREPPE_UHR, dauern: [23, 45, 60], ab: null, ruhtS: 0, herkunft: D - 145e3, ...o } }); // prettier-ignore
    const oS = lauf(oSchau, treppeVomSchein(vorg(), D), true, 400);
    const oM = lauf(oSchau,treppeVomSchein(vorg(), D, "Übergabe ohne Herkunft"), true, 0);
    if (oS.tat.length) f.push(`(o) nach der Übergabe heilt die Treppe eine stehende Welt unter der Schau: ${oS.tat} (Soll keine Tat)`);
    if (oM.tat.join() !== "heilen") f.push(`(o) die Mutante „Übergabe ohne Herkunft“ fuhr nicht wie 05:48 (Heilung im ersten Takt): ${oM.tat} an ${oM.s} s`); // prettier-ignore
    // die WIRKLICH hängende Ankunft heilt nach derselben Frist wie ohne Übergabe: offen seit 100 s, 30 s davon Ruhe unter Akten → die
    // Frist 120 s fällt bei 50 s, beim Vorgänger wie beim Nachfolger; die Mutante vergisst Beginn und Ruhe und heilt 30 s zu früh
    const hang = () => S({ herkunft: D - 100e3, lade: true, ankunft: { steht: null, stufen: { boden: null } } });
    const offen = { ab: D - 100e3, ruhtS: 30, herkunft: D - 100e3, seite: D - 100e3, nav: true };
    const bis = (r) => (r.tat.join() === "heilen" ? (r.t.tatAb - D) / 1000 : null); // der Lauf endet vor der Frist der Stufe 1
    const oV = lauf(hang, neu({ ...offen, ruhtMs: 30e3, dauern: [23, 45, 60], frist: treppeFrist([23, 45, 60]) }), true, 100);
    const oH = lauf(hang, treppeVomSchein(vorg(offen), D), true, 100);
    const oHM = lauf(hang, treppeVomSchein(vorg(offen), D, "Übergabe ohne Herkunft"), true, 100);
    if (bis(oV) !== 50 || bis(oH) !== bis(oV)) f.push(`(o) die hängende Ankunft heilt nach der Übergabe an ${bis(oH)} s, ohne Übergabe an ${bis(oV)} s (Soll beide 50 s)`); // prettier-ignore
    if (bis(oHM) === bis(oV)) f.push(`(o) die Mutante „Übergabe ohne Herkunft“ heilt die hängende Ankunft wie das Gesetz — der Fall misst nichts`); // prettier-ignore
    // ein Neu-Laden oder Ortswechsel der Seite nach der Übergabe erbt die alte Herkunft nie: seine Ladung zählt ab der neuen (D), angekommen an 60 s
    const oN = lauf((s0) => S({ herkunft: D, lade: s0 < 60, weltbild: s0 < 60 ? null : 55 }), treppeVomSchein(vorg(), D), true, 400);
    if (oN.tat.length || oN.s !== 60 || oN.t.dauern.at(-1) !== 55) f.push(`(o) die neue Herkunft nach der Übergabe: ${oN.tat} an ${oN.s} s, Gedächtnis [${oN.t.dauern}] (Soll angekommen an 60 s, 55 s im Gedächtnis)`); // prettier-ignore
    console.log(`  ÜBERGABE (Fall Meister-Welt 16.12. 05:48): stehende Seite 145 s alt unter 300 s Ladeschirm → ${oS.tat.length} Heilungen (Mutante „Übergabe ohne Herkunft“ → ${oM.tat.length}, im ersten Takt) · hängende Ankunft heilt an ${bis(oH)} s, ohne Übergabe an ${bis(oV)} s (Mutante ${bis(oHM)} s) · neue Herkunft angekommen an ${oN.s} s`); // prettier-ignore
    console.log(`  WECHSEL AM ORT UNTER DREI BLICKEN (Fall OMEN 18:15): angekommen an ${mW.s} s nach drei ruhenden Takten, Nerv ${mW.nerv ? "FEUERT" : "still"} · Mutante „Ruhe schiebt den Beginn“ → ${mA.tat} an ${mA.s} s, Nerv ${mA.nerv ? "feuert" : "STILL"}`); // prettier-ignore
    console.log(`  ANKUNFT HÄNGT (Fall OMEN 9.12.): erbende Tür → ${erbe.tat} nach ${erbe.s} s, an junger Seite nach ${erbeJung.s} s (bis platz2: Sperre nach 1 800 s, ohne Wort) · frischer Fall ${kurz(lf)} (Mutante „im Kreis“ ${kurz(lk)}) · Gift ${gift.treppe.dauern.length} Dauern → ${lG.dauern.length}, Frist 1 800 → ${lG.frist / 1000} s · Wort: ${lw ? lw.text.slice(0, 420) : "—"}`); // prettier-ignore
    console.log(`  TREPPE (gestellt): (a) stumm → Neustart nach ${a.s} s, Nachfolger steht nach ${a2.s} s · (b) Term → Sperre nach ${b.s} + ${b2.s} s · (c) keine Marke → Neustart nach ${c.s} s · (f) Wurf je Bild → ganze Seite nach ${fw.s} s (Mutante „ohne Wurf“ ${fm.s} s) · (k) halbe Welt nach dem kalten Kopf → ${kh} (Mutante „halb wie ganz“ ${halbLauf("halb wie ganz")}), treppeVon an ${kanten.length} Kanten, Nerv der Treppe feuert am provozierten Sprung · (l) Heilung 60 s hinter einem Akt → ${kl.z}, bis zur Ankunft keine Sperre (Mutante „Frist ab der alten Ladung“ ${klm.z}, Nerv der eilenden Treppe ${klm.eile ? "feuert" : "schweigt"})`); // prettier-ignore
    return f;
}
// DIE GESCHICHTE AM TÄTER (tuer4, `start --selbsttest`, ohne Welt): die echten Blobs von 658ae726 aus git — ein fremder welt-licht.js,
// getauscht, als die Linie noch 658ae726^ trug, spielt nach dem Laden am Kopf 658ae726 NIE nach (die Linie bewegte ihn); ein fremder
// Blob, dessen Datei die Linie nicht bewegte, spielt; der Blob der Linie steht in keiner Liste; die Heilung nimmt alles. Die Mutante
// „ohne Linie“ (die Regel bis tuer4) spielt den Täter — ROT
function geschichteSelbsttest() {
    const f = [];
    const blob = (ref) => gitKennung(ref);
    const [vor, nach, himmel] = [blob("658ae726^:welt-licht.js"), blob("658ae726:welt-licht.js"), blob("658ae726:stamm/bild-himmel.js")];
    if (!vor || !nach || !himmel) return ["die Blobs von 658ae726 kennt dieser Klon nicht (git fetch origin welt)"];
    const linie = (d) => ({ "welt-licht.js": nach, "stamm/bild-himmel.js": himmel, "stamm/x.js": "x0" })[d] || "";
    const G = [
        { datei: "welt-licht.js", blob: "a1".repeat(20), amKopf: vor, nr: 7, autor: "licht1", fremd: {} }, // der Täter
        { datei: "stamm/x.js", blob: "b1".repeat(20), amKopf: "x0", nr: 8, autor: "schnee8", fremd: {} }, // ein WIP, die Linie blieb
        { datei: "stamm/bild-himmel.js", blob: himmel, amKopf: blob("658ae726^:stamm/bild-himmel.js"), nr: 9, autor: "licht1", fremd: {} }, // gelandet
    ];
    const w = geschichteWahl(G, { linie });
    const namen = (l) => l.map((x) => (x.g || x).datei).join(",");
    if (namen(w.spielen) !== "stamm/x.js" || namen(w.faellt) !== "welt-licht.js" || !/die Linie bewegte welt-licht\.js seit dem Tausch \(c0dae8e9 → 44d30647\)/.test(w.faellt[0].warum)) f.push(`die Wahl am Täter: spielt [${namen(w.spielen)}], fällt [${w.faellt.map((x) => `${x.g.datei}: ${x.warum}`).join(" · ")}] (Soll spielt stamm/x.js, fällt welt-licht.js)`); // prettier-ignore
    if (!namen(geschichteWahl(G, { linie, mutante: "ohne Linie" }).spielen).split(",").includes("welt-licht.js")) f.push("die Mutante „ohne Linie“ spielt den Täter nicht — der Fall misst nichts"); // prettier-ignore
    const h = geschichteWahl(G, { linie, heilung: true });
    if (h.spielen.length || namen(h.faellt) !== "welt-licht.js,stamm/x.js") f.push(`die Heilung: spielt [${namen(h.spielen)}], fällt [${namen(h.faellt)}]`);
    const a = geschichteWahl(G, { linie, imAkt: 8 });
    if (namen(a.spielen) !== "" || !a.faellt.some((x) => x.g.nr === 8 && /Akt 8/.test(x.warum))) f.push(`der Akt, der selbst lud: ${JSON.stringify(a.faellt.map((x) => x.warum))}`); // prettier-ignore
    console.log(`  GESCHICHTE (658ae726 aus git): welt-licht.js ${vor.slice(0, 8)} → ${nach.slice(0, 8)} — der fremde Blob fällt (${w.faellt.length ? w.faellt[0].warum : "spielt!"}), die Mutante „ohne Linie“ spielt ihn`); // prettier-ignore
    return f;
}

// ── Server ──────────────────────────────────────────────────────────────────────────────────────
// DIE WACHE DES HAUPT-FADENS (fluss 28; Tür 4496 6.12.: 01:36 tötete eine 40 000er-Schleife über `lies` die Seite, 04:31 hielt eine
// Probe von himmel1 den Haupt-Faden über 20 s, eine andere 39,3 s mit 40 Takten der Bühne in EINEM inneren Akt — „DAS BILD IST TOT“,
// die Welt lud für fünf Macher neu; bis hier stand in jedem Brief des Koordinators „keine schwere Probe in der Seite“, ein Ritual von
// Hand): solange die Arbeit eines Rufers in der Seite läuft (ein Akt, ein `/lesen`), fragt die Tür den Haupt-Faden über eine eigene
// CDP-Sitzung je pingMs nach einem Lebenszeichen. Steht er länger als grenzeMs UND rechnet dort Code eines Machers (`/eval`, `/lesen`,
// auch als innerer Akt einer `/probe` — nie die Folge, nie ein Tausch, auch nicht der der Probe, nie das Gesetz der Linie), endet diese Arbeit
// (`Runtime.terminateExecution`, danach die Epoche des Abbruchs und die Heilung des Schusses, welt-boot `seitenAbbruch`); der Rufer
// bekommt den Fehler mit Dauer und Griff, die Welt lebt weiter, niemand lädt neu. Jeder Akt nennt am Ende seinen längsten Halt
// (`[tür] Akt n endet … · Haupt-Faden x s`); heilt die Welt doch, steht der Täter vorn in SEINER nächsten Antwort (`taeter`).
// Band: W3C Long Tasks API (≥ 50 ms ist eine lange Aufgabe; RAIL: Antwort binnen 100 ms); Chrome „Optimize long tasks“ —
// `scheduler.yield()` nach je 50 ms. Die Grenze 1,75 s ist 35-mal so weit (die eigenen Ladeaufgaben der Welt: 1,3 s), die Wache
// misst in Schritten von 0,25 s — der längste Halt eines Macher-Akts bleibt ≤ 2 s.
// `o`: { cdp() → die Sitzung, abbrechen() → n, heile(), laut(eintrag), schritt(autor, text), log(text), jetzt(), takt: false → kein
// eigener Takt (der Selbsttest ruft `takt`) } → { an, aus, rennen, takt, taeter, WACHE }
const WACHE = Object.freeze({ grenzeMs: 1750, pingMs: 250, frei: /^(folge|werkbank|uebergabe|buch)$/, nachMs: 30000 });
const WACHE_WECHSEL = /^(tausch|reload|probe|umstellen|heilen)\b/; // was ein freier Rufer an der Welt wechselt (die Heilung gehört ihm)
// DAS LÄNGSTE BILD DES AKTS (fluss 48, der Leser der Uhr des Bilds `__bildUhr` in der Seite): nach dem nächsten Bild des Browsers
// (höchstens 1 s — eine Lücke, die eben endete, ist dann gebucht; eine, die noch offen ist, zählt bis jetzt) das längste Bild, die
// Bilder, die über 100 ms; am Tausch dazu die Methoden, die ein EIGENES Feld der Welt-Instanz verdeckt (Fund takt 21, 7.12.: 18
// Haken von takt 20 lagen als `r[k] = alt` auf der Instanz — ein Tausch am Prototyp erreichte sie nie und meldete Erfolg). Seite
// (nr, tausch) → { maxMs, bilder, ueber100, dauerMs, verdeckt? } | { ungelesen }
const BILD_DES_AKTS = async (nr, tausch) => {
    await Promise.race([new Promise(requestAnimationFrame), new Promise((ja) => setTimeout(ja, 1000))]);
    const b = window.__bildUhr ? window.__bildUhr.lesen(nr) : null;
    const o = b || { ungelesen: window.__bildUhr ? "die Uhr des Bilds sah den Akt nicht" : "die Uhr des Bilds fehlt der Seite (vor dem Einrichten)" }; // prettier-ignore
    // die Leinwand der Welt und die Zeichen-Rufe ihres letzten Bilds (`schwarzLesen`: das schwarze Bild bei vollen Rufen)
    const R = window.anazhRealm && anazhRealm.state && anazhRealm.state.renderer, cv = R && R.domElement; // prettier-ignore
    if (cv && cv.getBoundingClientRect) {
        const q = cv.getBoundingClientRect();
        o.leinwand = [q.x, q.y, q.width, q.height];
    }
    o.rufe = window.__bildUhr ? __bildUhr.calls : -1;
    // DIE GESCHICHTE DES BODENS IM AKT (wache1, `erdbauBuchen`): die Edits, die die Welt in diesem Akt neu trägt (`__werkEdits0` setzt der
    // Beginn des Akts) — Ort, Radius, Art, und je Edit Kennung, Autor und Akt (vorlauf2); ein Akt ohne Erdbau trägt nichts
    const eds = (window.anazhRealm && anazhRealm.state && anazhRealm.state.worldMeta && anazhRealm.state.worldMeta.voxelEdits) || null;
    if (Array.isArray(eds) && Number.isFinite(window.__werkEdits0) && eds.length !== window.__werkEdits0) o.erdbau = { vor: window.__werkEdits0, nach: eds.length, neu: eds.slice(Math.max(window.__werkEdits0, eds.length - 8)).map((e) => ({ x: Math.round(e.x * 10) / 10, z: Math.round(e.z * 10) / 10, r: e.r, mode: e.mode, kennung: anazhRealm.constructor.editKennung ? anazhRealm.constructor.editKennung(e) : null, autor: e.autor || null, akt: Number.isInteger(e.akt) ? e.akt : null })) }; // prettier-ignore
    if (tausch) {
        const r = window.anazhRealm, P = Object.getPrototypeOf(r); // prettier-ignore
        const v = Object.keys(r).filter((k) => typeof r[k] === "function" && typeof P[k] === "function" && r[k] !== P[k] && k !== "_gameLoopTick" && k !== "_takt"); // prettier-ignore
        if (v.length) o.verdeckt = v;
    }
    return o;
};
const WIRKUNG_LESEN_MS = 1500;
// DER SAMMLER DER SEITE NUR AM WACHSEN (A21, platz8; OMEN 10.12.: jedes Akt-Ende hielt die Welt 325–464 ms, die Radeon 66 ms — gelesen
// mit einer Uhr der Bilder in der Seite: der Blick war 160 ms vorher fertig, das Bild stand während `aktLiegen`). Quelle: V8
// src/inspector/v8-heap-profiler-agent-impl.cc `startSampling` setzt IMMER kSamplingForceGC, und sampling-heap-profiler.cc
// `GetAllocationProfile` ruft damit `CollectAllGarbage(kSamplingProfiler)` — jede Lesung der Stichprobe ist ein voller Sammler im Faden
// der Welt; Band: W3C Long Tasks (2017) 50 ms. Gesetz: das Buch der SEITE liest der Akt nur, wenn ihr Haufen (`totalSize`, O(1), kein
// Sammler) seit der letzten Lesung um `bandByte` wuchs — darunter rauscht die Stichprobe ohnehin (±stichByte); die Fäden lesen je Akt
// weiter (ihr Sammler läuft in ihrem eigenen Faden). `hoch` ist der Haufen der letzten LESUNG, `wuchs` das Wachsen seit ihr.
// (rein) (totalSize | null, Haufen der letzten Lesung | undefined, Band) → { lesen, hoch, wuchs }
const STICH_SEITE = Object.freeze({ bandByte: 4 * 4194304, langMs: 50 });
const stichSeiteWahl = (total, hoch, band = STICH_SEITE.bandByte) => {
    if (!Number.isFinite(total)) return { lesen: true, hoch, wuchs: null };
    if (!Number.isFinite(hoch)) return { lesen: true, hoch: total, wuchs: null };
    const wuchs = total - hoch;
    return wuchs >= band ? { lesen: true, hoch: total, wuchs } : { lesen: false, hoch, wuchs };
};
// DIE WIRKUNG SAGT, WAS IST (Koordinator 10.12.: der getragene Wert hieß „ließ +0 MB“, obwohl nichts gelesen wurde, und das Wachsen
// dreier kleiner Akte landete beim vierten als SEIN Zurücklassen — ein stiller alter Wert und ein falscher Täter in der Strömung):
// der ausgelassene Akt nennt das Wachsen des Haufens und das Band, die Lesung nach ausgelassenen Akten die Zahl der Akte, über die
// ihr Zuwachs lief. (rein) ({ gelesen, wuchs, akte } | null) → „ · Buch der Seite nicht gelesen (…)“ | „ · Zuwachs der Seite über n Akte“ | ""
const stichSeiteZeile = (s, B = STICH_SEITE) => {
    if (!s) return "";
    const mb = (x) => `${x > 0 ? "+" : ""}${(x / 1048576).toFixed(1)}`;
    if (!s.gelesen) return ` · Buch der Seite nicht gelesen (Haufen wuchs ${Number.isFinite(s.wuchs) ? mb(s.wuchs) : "?"} MB seit der Lesung, Band ${B.bandByte / 1048576} MB, ${s.akte} Akt${s.akte > 1 ? "e" : ""} ausgelassen)`; // prettier-ignore
    return s.akte > 1 ? ` · Zuwachs der Seite über ${s.akte} Akte` : "";
};
// DER NERV (rein, O(1), an der Stelle, wo die Tür die Lesung der Seite fährt): ein voller Sammler im Faden der Welt ohne Wachsen über dem
// Band, der die Welt länger als STICH_SEITE.langMs hielt — der Täter ist die Lesung je Akt (`stichLesen`). → Zeile | null
const stichSeiteNerv = ({ wahl, ms } = {}, B = STICH_SEITE) => (wahl && wahl.lesen && Number.isFinite(wahl.wuchs) && wahl.wuchs < B.bandByte && ms > B.langMs ? `NERV stichSeite: die Lesung des Buchs der Seite hielt die Welt ${Math.round(ms)} ms (> ${B.langMs} ms, voller Sammler) bei ${(wahl.wuchs / 1048576).toFixed(1)} MB Wachsen unter dem Band ${B.bandByte / 1048576} MB — Täter stichLesen (werkbank.cjs)` : null); // prettier-ignore

Object.assign(WERKBANK_NAMEN, { treppeSelbsttest, geschichteSelbsttest, WACHE, WACHE_WECHSEL, BILD_DES_AKTS, WIRKUNG_LESEN_MS, STICH_SEITE, stichSeiteWahl, stichSeiteZeile, stichSeiteNerv }); // prettier-ignore
module.exports = { binden: () => { ({ BILD_ART, TAUSCH_BAND, TREPPE, TREPPE_UHR, WERKBANK, ableitungOffenSeite, ankunftTaeter, bildNachAbleitung, fs, geschichteWahl, gitKennung, taktVorZeile, tauschRueckGrund, tauschRueckzug, treppeBlind, treppeEile, treppeFrist, treppeHaelt, treppeRuht, treppeSchritt, treppeStapel, treppeStieg, treppeVomSchein, treppeVon, treppeWortVon, tuerAufrufErbe, tuerFristVorbei, wacheGleichesSelbsttest, wacheNachAbleitung } = WERKBANK_NAMEN); } }; // prettier-ignore
