"use strict";
// werkbank-lande-selbsttest.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): landeSelbsttest
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
let { EXISTENZ_DATEIEN, LANDE_TAKT_BRAUCHT, LINIE_REF, STUDIO_GAST, WERKBANK, abnahmeBasis, abnahmeBuchLesen, rotBildAus, landungFehlt, landungFehltZeile, selbstBeleg,abnahmePatch, eigeneZeilen, existenzOhneSperre, frageJeProzess, fs, gastZugAbnahme, gitDa, gitKennung, gitRuf, gitZeile, landeAbnahme, landeBasis, landeBetreff, landeEigen, landeFremd, landeHaupt, landeJsonZurueck, landeMain, linieHolen, landeRennen, landeSchloss, landeSchlossZeile, landeUmzug, landeVoraussetzungen, landungenFalte, namenFehlen, namenLeser, path, raumZugBuchung, raumZugNerv, root, rufe, studioGastIst, studioZugZeile } = WERKBANK_NAMEN; // prettier-ignore

function landeSelbsttest() {
    const f = [...WERKBANK_NAMEN.baumAenderungSelbsttest()]; // die neue Datei der Platte steht in Halter, Blick und Buch (platz5 C51)
    // DER GERUFENE NAME (werk 3): der Fall 38ff10d8 (drei Glieder fallen, zwei Leser rufen sie) fällt beim Namen; ein umgezogenes Glied, ein
    // ungelesenes und ein Kopf ohne Verlust gehen durch; die Mutante „ohne-leser“ nähme 38ff10d8 — der Selbsttest fällt an ihr
    {
        const alt = new Map([["stamm/bild-diaet.js", "AnazhRealm._diaetGang = function () {};\nAnazhRealm._diaetRefresh = function () {};\nAnazhRealm._diaetStoffVerpasst = (a) => a;\nAnazhRealm._diaetTot = 1;\nAnazhRealm._diaetUmzug = 2;"]]); // prettier-ignore
        const neu = new Map([["stamm/bild-diaet.js", "AnazhRealm._diaetGang = function () { return AnazhRealm._diaetRefresh(); };"], ["stamm/bild-ansicht.js", "AnazhRealm._diaetUmzug = 2;"]]); // prettier-ignore
        const leser = (n) => new Map(n.map((x) => [x, { _diaetRefresh: ["scripts/diag-kamera-treue.cjs:590", "stamm/bild-diaet.js:1"], _diaetStoffVerpasst: ["scripts/diag-vendor-anker.cjs:78"] }[x] || []])); // prettier-ignore
        const z = namenFehlen(alt, neu, leser);
        if (z.length !== 2 || !/_diaetRefresh fällt aus dem Buch, 2 Leser.*diag-kamera-treue\.cjs:590/.test(z[0]) || !/_diaetStoffVerpasst.*diag-vendor-anker/.test(z[1])) f.push(`der gerufene Name (38ff10d8): ${JSON.stringify(z)}`); // prettier-ignore
        if (namenFehlen(alt, alt, leser).length) f.push("ein Kopf ohne Verlust fiel an der Wand der Namen");
        if (namenFehlen(alt, neu, leser, "ohne-leser").length) f.push("Mutante „ohne-leser“ meldete etwas — sie soll 38ff10d8 nehmen");
        // die Klasse im Skript eines Studios ist kein Glied der Welt (huelle8 8.12., terrain/phytogenesis.js): ihr `render()` fällt still
        if (namenFehlen(new Map([["worlds/terrain/phytogenesis.js", "class Pass {\n    render(r) {}\n}"]]), new Map([["worlds/terrain/phytogenesis.js", ""]]), () => new Map([["render", ["stamm/bild-kosten.js:2369"]]])).length) f.push("die Methode im Skript eines Studios fiel als Glied der Welt"); // prettier-ignore
        // der Leser: eine Definition im Buch zählt nie, ein Kommentar nie, die Zeile mit Revision liest sich wie ohne
        const L = namenLeser(["_x"], "abc", () => ({ stdout: "abc:stamm/a.js:3:AnazhRealm._x = 1;\nabc:stamm/a.js:9:    // ruft AnazhRealm._x\nabc:scripts/diag-a.cjs:7:const v = AnazhRealm._x;\nabc:stamm/b.js:2:AnazhRealm._y = AnazhRealm._x;\n" })); // prettier-ignore
        if (JSON.stringify(L.get("_x")) !== JSON.stringify(["scripts/diag-a.cjs:7", "stamm/b.js:2"])) f.push(`der Leser der Namen: ${JSON.stringify(L.get("_x"))}`);
        // DIE METHODE (werk23, der Fall fa097082 an der 4496): dirigent-regler verliert `_geraeteMessungAblage`, bild-kosten ruft sie über
        // `this.` — rot beim Leser; dieselbe Methode in einem anderen Buch (umgezogen) geht durch; `.update` eines fremden Dings liest nie
        const regA = "class AnazhRealm_regler {\n    _geraeteMessungAblage() {\n        return 1;\n    }\n    _bleibt(a) {\n        if (a) {\n        }\n    }\n}";
        const regN = "class AnazhRealm_regler {\n    _bleibt(a) {\n        if (a) {\n        }\n    }\n}";
        const grep = (zeilen) => () => ({ stdout: zeilen.map((z) => `k1:${z}`).join("\n") });
        const ruf = grep(["stamm/bild-kosten.js:2786:        if (this._geraeteMessung === undefined) this._geraeteMessungAblage();", "stamm/x.js:4:        mesh._geraeteMessungAblage;"]); // prettier-ignore
        const m = namenFehlen(new Map([["stamm/dirigent-regler.js", regA]]), new Map([["stamm/dirigent-regler.js", regN]]), (n, art) => namenLeser(n, "k1", ruf, art)); // prettier-ignore
        if (m.length !== 1 || !/^die Methode _geraeteMessungAblage\(\) fällt aus dem Buch, 1 Leser.*bild-kosten\.js:2786$/.test(m[0])) f.push(`die Methode (fa097082): ${JSON.stringify(m)}`); // prettier-ignore
        // (platz7) das `get() {` eines Deskriptors am Kopf des Buchs ist keine Methode der Klasse: ein Gesetz, das `static get` seiner Zone wird, verliert nichts
        const gesA = "class AnazhRealm_leib {\n    _a() {\n        return 1;\n    }\n}\n_stammZonen(AnazhRealm, [AnazhRealm_leib]);\nObject.defineProperty(AnazhRealm, \"X\", {\n    get() {\n        return 1;\n    },\n});\n"; // prettier-ignore
        const gesN = "class AnazhRealm_leib {\n    _a() {\n        return 1;\n    }\n    static get X() {\n        return 1;\n    }\n}\n_stammZonen(AnazhRealm, [AnazhRealm_leib]);\n"; // prettier-ignore
        const mapGet = grep(["stamm/dirigent-kern.js:1141:            const d = this.get(t);"]);
        const ges = namenFehlen(new Map([["stamm/koerper-leib.js", gesA]]), new Map([["stamm/koerper-leib.js", gesN]]), (n, art) => namenLeser(n, "k1", mapGet, art)); // prettier-ignore
        if (ges.length) f.push(`ein Gesetz, das \`static get\` seiner Zone wird, fiel an der Wand der Namen: ${JSON.stringify(ges)}`);
        const um = grep(["stamm/bild-kosten.js:2786:        this._geraeteMessungAblage();", "stamm/bild-kosten.js:3001:    _geraeteMessungAblage() {"]);
        if (namenFehlen(new Map([["stamm/dirigent-regler.js", regA]]), new Map([["stamm/dirigent-regler.js", regN]]), (n, art) => namenLeser(n, "k1", um, art)).length) f.push("eine umgezogene Methode fiel an der Wand der Namen"); // prettier-ignore
        // `ueber`: die Welt trägt bild-kosten schon ohne den Ruf — die Zeile der Revision fällt, der Text darüber liest nicht
        const ue = namenLeser(["_geraeteMessungAblage"], "k1", ruf, new Map([["_geraeteMessungAblage", "this."]]), new Map([["stamm/bild-kosten.js", "    _kosten() {\n        return 0;\n    }"]])); // prettier-ignore
        if (ue.get("_geraeteMessungAblage").length) f.push(`der Text über der Revision: ${JSON.stringify(ue.get("_geraeteMessungAblage"))}`);
        // DER NAME NUR IM TEXT (Koordinator 18:0x, 75280aa3eab): Zeichenketten und Kommentare lesen nie — der echte Rufer im selben
        // Satz und im Code eines `${…}` bleibt Leser
        const nurText = grep([
            'scripts/werkbank.cjs:11061:        const ruf = grep(["stamm/bild-kosten.js:2786:        this._geraeteMessungAblage();"]);',
            "scripts/werkbank.cjs:14249:    f.push('TypeError: this._geraeteMessungAblage is not a function');",
            "stamm/y.js:7:        x(); /* this._geraeteMessungAblage() */ y(); // ruft this._geraeteMessungAblage()",
        ]);
        if (namenFehlen(new Map([["stamm/dirigent-regler.js", regA]]), new Map([["stamm/dirigent-regler.js", regN]]), (n, art) => namenLeser(n, "k1", nurText, art)).length) f.push("ein Name nur in Zeichenkette oder Kommentar zählte als Leser"); // prettier-ignore
        const echt = grep(['stamm/z.js:9:        const t = `${this._geraeteMessungAblage()} ms`;', 'stamm/z.js:12:        f("x", this._geraeteMessungAblage(), "y");']); // prettier-ignore
        const L2 = namenLeser(["_geraeteMessungAblage"], "k1", echt, new Map([["_geraeteMessungAblage", "this."]]));
        if (L2.get("_geraeteMessungAblage").length !== 2) f.push(`der Rufer im Code (\`\${…}\`, zwischen Zeichenketten): ${JSON.stringify(L2.get("_geraeteMessungAblage"))}`); // prettier-ignore
        // DAS FELD IST KEIN LESER (scheibe1 9.12., Fund f651cc77bc): `F.scheibe` und `mat.userData.scheibe` lesen `AnazhRealm.scheibe` nie,
        // `AnazhRealm.scheibe(…)` und der Alias derselben Datei (`const A = AnazhRealm;` … `A.scheibe`) lesen; die Mutante „feld-liest“
        // nähme das Feld als Leser — der Selbsttest fällt an ihr
        const feld = grep(["stamm/gelaende-fern.js:2999:            const n = Math.min(fr.totalVerts, von + F.scheibe) - von;", "stamm/stoff-material.js:2693:                if (!mat.userData.scheibe)", "stamm/stoff-karte.js:1024:            const s = AnazhRealm.scheibe(b, a);", "scripts/diag-x.cjs:4:    const A = AnazhRealm;", "scripts/diag-x.cjs:9:    const s = A.scheibe(b, a);", "scripts/diag-y.cjs:3:    const s = A.scheibe(b, a);"]); // prettier-ignore
        const gl = new Map([["scheibe", "AnazhRealm."]]);
        const LF = namenLeser(["scheibe"], "k1", feld, gl).get("scheibe");
        if (JSON.stringify(LF) !== JSON.stringify(["stamm/stoff-karte.js:1024", "scripts/diag-x.cjs:9"])) f.push(`das Feld ist kein Leser eines Glieds (F.scheibe, mat.userData.scheibe; der Alias nur in seiner Datei): ${JSON.stringify(LF)}`); // prettier-ignore
        if (!namenLeser(["scheibe"], "k1", feld, gl, null, undefined, "feld-liest").get("scheibe").includes("stamm/gelaende-fern.js:2999")) f.push("Mutante „feld-liest“ nahm F.scheibe nicht als Leser — sie soll den Fall f651cc77bc tragen"); // prettier-ignore
        // DER FREMDE EMPFÄNGER (kosten2 9.12., Fund 2bfb00c107; davor leistung4 `_weltNeu`): `r._gangStand` in koerper-core.js ist das Feld
        // eines Rigs (r.hips), kein Ruf der Welt — ein Kern hält die Welt nie in `r`/`this`; der Ruf über die Welt im Stamm, im Skript und
        // über `anazhRealm` im Kern bleibt Leser. Die Mutante „fremder-empfaenger“ nähme das Rig als Welt — der Selbsttest fällt an ihr
        const rig = grep([
            "koerper-core.js:14914:        if (r._gangStand) r._gangStand[0] = r._gangStand[1] = true;",
            "koerper-core.js:14957:            r._gangStand = r._gangStand || [false, false];",
            "stamm/w.js:5:        this._gangStand();",
            "scripts/diag-y.cjs:3:    const s = r._gangStand();",
            "phyto-x.js:2:    const s = anazhRealm._gangStand();",
            "stamm/koerper-leib.js:890:        const st = r._gangStand;",
            "stamm/v.js:4:        zelle: (r) => r._gangStand(),",
            "scripts/diag-z.cjs:8:    if (typeof r._gangStand === \"function\") {",
        ]); // prettier-ignore
        const me = new Map([["_gangStand", "this."]]);
        const LR = namenLeser(["_gangStand"], "k1", rig, me).get("_gangStand");
        if (JSON.stringify(LR) !== JSON.stringify(["stamm/w.js:5", "scripts/diag-y.cjs:3", "phyto-x.js:2", "stamm/v.js:4", "scripts/diag-z.cjs:8"])) f.push(`das Feld eines fremden Empfängers ist kein Leser einer Welt-Methode (koerper-core r._gangStand, 2bfb00c107): ${JSON.stringify(LR)}`); // prettier-ignore
        if (!namenLeser(["_gangStand"], "k1", rig, me, null, undefined, "fremder-empfaenger").get("_gangStand").includes("koerper-core.js:14914")) f.push("Mutante „fremder-empfaenger“ nahm das Rig nicht als Welt — sie soll den Fall 2bfb00c107 tragen"); // prettier-ignore
    }
    // DIE WAND DES BILDS (werk 2): je Fall der Täter beim Namen; die Mutante „ohne-bild“ (der Tausch allein genügt) nähme den Kopf, der
    // nur tauschte — der Selbsttest fällt an ihr. Fälle: himmel2 6./7.12. (die Landung vor dem Bild), der Kopf ohne Seitenbezug
    {
        const [b1, b2, b3] = ["a1", "b2", "c3"].map((x) => x.padEnd(40, "0"));
        const J = 1e8;
        const buch = abnahmeBuchLesen("werk2", J, [{ um: J - 8e6, autor: "werk2", art: "probe", traegt: { "stamm/a.js": b1 } }, { um: J - 6e6, autor: "werk2", art: "probe", traegt: { "stamm/b.js": b2 }, bild: "x.png", abnahme: "x.abnahme.json" }, { um: J - 4e6, autor: "werk2", art: "blick", code: { "scripts/werkbank.cjs": b3 }, abnahme: "y.abnahme.json" }, { um: J - 4e6, autor: "fremd", art: "probe", traegt: { "stamm/c.js": b3 }, abnahme: "z.abnahme.json" }, { um: J - 9e7, autor: "werk2", art: "probe", traegt: { "stamm/d.js": b1 }, abnahme: "alt.abnahme.json" }].map((z) => JSON.stringify(z)).join("\n")); // prettier-ignore
        const fall = (d, blob, art, soll, mut = null) => {
            const z = landeAbnahme([{ d, blob, art, grund: "Bauer der Seite" }], buch, J, mut);
            if (soll === null ? z.length : !(z.length === 1 && soll.test(z[0]))) f.push(`Wand (${d}, ${art}${mut ? `, Mutante ${mut}` : ""}): ${JSON.stringify(z)}`); // prettier-ignore
        };
        fall("stamm/a.js", b1, "heiss", /^kein Bild nach dem Tausch von stamm\/a\.js \(a1000000, getauscht vor 133 min\) — `werkbank probe stamm\/a\.js -- bild/); // prettier-ignore
        fall("stamm/b.js", b2, "heiss", null);
        fall("stamm/b.js", b1, "heiss", /^stamm\/b\.js getauscht als b2000000, dein Kopf trägt a1000000/);
        fall("stamm/c.js", b3, "heiss", /^stamm\/c\.js nie getauscht/); // der Tausch eines anderen Autors belegt nie
        fall("stamm/d.js", b1, "heiss", /^stamm\/d\.js nie getauscht/); // älter als das Fenster
        fall("index.html", b1, "kalt", /^index\.html tauscht nicht heiß \(Bauer der Seite\) — der kalte Weg: `tausch index\.html --aus \.`/); // ohne kalten Tausch (werk29)
        fall("scripts/werkbank.cjs", b3, "werk", null);
        fall("scripts/werkbank.cjs", b2, "werk", /^scripts\/werkbank\.cjs: dein letztes Bild lief mit c3000000, dein Kopf trägt b2000000 — `werkbank blick`/); // prettier-ignore
        fall("docs/x.md", b1, "werk", /^docs\/x\.md: kein Bild nach dem Kopf — `werkbank blick`/);
        if (landeAbnahme([{ d: "stamm/a.js", blob: b1, art: "heiss" }], buch, J, "ohne-bild").length) f.push("Mutante „ohne-bild“ (der Tausch allein genügt) nimmt den Kopf ohne Bild nicht — der Fall misst nichts"); // prettier-ignore
        if (!landeAbnahme([{ d: "stamm/a.js", blob: b1, art: "heiss" }], buch, J).length) f.push("die Landung ohne Bild nach dem Tausch geht durch");
        // DAS ROTE BILD (platz8 A134, Felswand 14.12. 22:4x: „Ankunft im Blick offen“, eine Kiefer in 129 m): die Wurf-Zeile der Tür → das
        // Buch trägt Grund und Pfad OHNE `abnahme`; die Wand nennt „Bild rot: <Grund>“, nie „kein Bild“, und nimmt den Kopf nie. Die Mutante
        // „rot-als-kein-bild“ (der alte Satz) fällt am Fall
        const wurf = "ABNAHME ROT [Ankunft im Blick offen: kiefer 1 seit 10 s (Täter wald)] · ROT-Bild C:/a/bild-rot.png";
        const rb = rotBildAus(wurf);
        if (!rb || rb.rotBild !== "C:/a/bild-rot.png" || !/^ABNAHME ROT \[Ankunft im Blick offen/.test(rb.rot) || rotBildAus("kein Bild: Zeitüberschreitung")) f.push(`rotBildAus liest die Wurf-Zeile der Tür nicht: ${JSON.stringify(rb)}`); // prettier-ignore
        const rotBuch = abnahmeBuchLesen("werk2", J, [{ um: J - 8e6, autor: "werk2", art: "tausch", traegt: { "stamm/e.js": b2 } }, { um: J - 7e6, autor: "werk2", art: "bild-rot", rotTraegt: { "stamm/e.js": b2 }, ...rb }].map((z) => JSON.stringify(z)).join("\n")); // prettier-ignore
        const rotZ = landeAbnahme([{ d: "stamm/e.js", blob: b2, art: "heiss" }], rotBuch, J);
        if (!(rotZ.length === 1 && /^Bild rot nach dem Tausch von stamm\/e\.js \(b2000000\): ABNAHME ROT \[Ankunft im Blick offen: kiefer 1 .*\(ROT-Bild C:\/a\/bild-rot\.png\) — heile den genannten Täter/.test(rotZ[0]))) f.push(`Wand: ein rotes Bild heißt nicht „Bild rot: <Grund>“ — ${JSON.stringify(rotZ)}`); // prettier-ignore
        if (!/^kein Bild nach dem Tausch von stamm\/e\.js/.test(landeAbnahme([{ d: "stamm/e.js", blob: b2, art: "heiss" }], rotBuch, J, "rot-als-kein-bild")[0] || "")) f.push("Mutante „rot-als-kein-bild“ hielt nicht mit dem alten Satz — der Fall misst nichts"); // prettier-ignore
        // WAS DIE LANDUNG VERLANGEN WIRD (werkzeug2, A68): dieselbe Rechnung für `lande` und den Fuß jeder Antwort ab E — je Fall die Zeile
        const lf = (je, kopf, mut = null) => landungFehlt(je, buch, kopf, J, mut);
        const kern = lf([{ d: "stamm/c.js", blob: b3, art: "heiss" }], "werkbank: x");
        if (!(kern.fehlt.length === 2 && /^zur Landung fehlt \(2\): stamm\/c\.js /.test(landungFehltZeile(kern)) && kern.fehlt.some((z) => /^stamm\/c\.js nie getauscht — `werkbank probe stamm\/c\.js -- bild/.test(z)))) f.push(`landungFehlt (Kern-Datei ohne Welt-Beleg): ${landungFehltZeile(kern)}`); // prettier-ignore
        // JE LÜCKE IHRE REGEL (platz5 A134): jede Zeile von `fehlt` trägt Datei:Zeile der Regel, die sie schrieb — `lande` nennt alle Halte mit Ort in einem Ruf
        if (!(kern.fehlt.orte && kern.fehlt.orte.length === kern.fehlt.length && kern.fehlt.orte.every((o) => /^werkbank-lande-abnahme\.cjs:\d+$/.test(o)))) f.push(`landungFehlt: die Lücken tragen keinen Ort ihrer Regel (${JSON.stringify(kern.fehlt.orte)})`); // prettier-ignore
        // DER BELEG GILT DEM WERK (platz5 A134): das letzte lebende Bild, das ein heißes Werk trug, gibt `lande` Dateien, Tür und Pose seiner Probe
        {
            const pz = { pose: { kamera: [10, 20, 30], blick: [0, 0, 1] } };
            const lies = (a) => (a === "gut.json" ? pz : null);
            const je = [{ d: "stamm/c.js", blob: b3, art: "heiss", linie: b1 }, { d: "stamm/d.js", blob: b2, art: "heiss" }]; // prettier-ignore
            const z = (o) => ({ art: "blick", tuer: 4851, geraet: "hier", bild: "x.jpg", abnahme: "gut.json", um: J - 1, traegt: { "stamm/c.js": b2 }, ...o }); // prettier-ignore
            const sb = selbstBeleg(je, [z({})], lies, "hier");
            // (platz7 A164, FUND 4a0001de84) ein Eintrag ohne Gerät gilt nie als hier, ein Eintrag der OMEN löst keine Probe an 127.0.0.1
            // aus, und die Tür der Meister-Welt fährt `lande` nie — `fern` nennt das Gerät, das die Probe braucht
            const fernO = [];
            if (selbstBeleg(je, [z({ geraet: undefined })], lies, "hier")) f.push("Mutante „ein Eintrag ohne Gerät gilt als hier“ blieb grün — `lande` probt ein fremdes Bild an 127.0.0.1"); // prettier-ignore
            if (selbstBeleg(je, [z({ geraet: "LAPTOP-4BN3RL0L" })], lies, "MiguellD", 4496, fernO) || !(fernO.length === 1 && fernO[0].geraet === "LAPTOP-4BN3RL0L" && fernO[0].tuer === 4851)) f.push(`selbstBeleg: ein Eintrag der OMEN fährt an der Radeon oder bleibt ungenannt (${JSON.stringify(fernO)})`); // prettier-ignore
            const fernM = [];
            if (selbstBeleg(je, [z({ geraet: "MiguellD", tuer: 4496 })], lies, "MiguellD", 4496, fernM) || !(fernM[0] && fernM[0].meister)) f.push("selbstBeleg fährt eine Probe an der Tür der Meister-Welt"); // prettier-ignore
            if (!(sb && sb.tuer === 4851 && sb.dateien.join() === "stamm/c.js,stamm/d.js" && sb.pose.join(" ") === "10 20 30 10 20 50")) f.push(`selbstBeleg (lebendes Bild mit Werk): ${JSON.stringify(sb)}`); // prettier-ignore
            if (selbstBeleg(je, [z({ lebt: false })], lies)) f.push("selbstBeleg nimmt ein Bild, das nicht lebte");
            if (selbstBeleg(je, [z({ traegt: { "stamm/c.js": b1 } })], lies)) f.push("selbstBeleg nimmt ein Bild, das nur die Linie trug");
            if (selbstBeleg(je, [z({ abnahme: "weg.json" })], lies)) f.push("selbstBeleg nimmt ein Bild ohne Pose");
        if (selbstBeleg(je, [z({ geraet: "anderes-geraet" })], lies, "hier")) f.push("selbstBeleg nimmt ein Bild eines anderen Geräts");
        }
        const studio = lf([{ d: "worlds/x/a.js", blob: b1, art: "werk" }], "studio x: y");
        if (!studio.fehlt.some((z) => /^worlds\/x\/a\.js \(a1000000\): nie getauscht — Speichern im Studio/.test(z))) f.push(`landungFehlt (Studio-Datei ungespeichert): ${JSON.stringify(studio.fehlt)}`); // prettier-ignore
        const ohneW = lf([{ d: "src/x.js", blob: b1, art: "werk" }, { d: "stamm/c.js", blob: b3, art: "heiss" }], "werkbank: x · ohne Welt: Apparat der Werkbank");
        if (!(ohneW.ohneWelt === "Apparat der Werkbank" && ohneW.fehlt.length === 2 && ohneW.fehlt.every((z) => /^stamm\/c\.js /.test(z)))) f.push(`landungFehlt (Zeile ohne Welt: nur das Buch ohne Seitenbezug fällt aus, der Kern bleibt): ${JSON.stringify(ohneW.fehlt)}`); // prettier-ignore
        if (lf([{ d: "src/x.js", blob: b1, art: "werk" }], "werkbank: x · ohne Welt: Apparat", "ohne-welt-blind").fehlt.length !== 1) f.push("Mutante „ohne-welt-blind“ nimmt die Zeile ohne Welt trotzdem — der Fall misst nichts"); // prettier-ignore
        const skr = lf([{ d: "scripts/lib/x.cjs", blob: b2, art: "werk" }, { d: "docs/y.md", blob: b2, art: "werk" }], "werkbank: x");
        if (skr.fehlt.length || skr.skript.length !== 1 || skr.ohneSeite.length !== 1 || landungFehltZeile(skr) !== "") f.push(`landungFehlt (Skript und Blatt ohne Seite verlangen kein Bild): ${JSON.stringify(skr.fehlt)}`); // prettier-ignore
        // (platz5 A134, Fund d6298177de) EIN BILD NUR, WO EINES GESCHULDET IST: keine geänderte Zeile nennt ein Glied der Bild-Kette
        // und der Betreff trägt eine Zahl → die Wand leer; ohne Zahl oder mit Mutante „Bild immer geschuldet“ → die Wand steht
        {
            const AZ = WERKBANK_NAMEN.aenderungZeichnet;
            const azJetzt = [AZ("@@ -1 +1 @@\n+    const m = new THREE.Mesh(g, mat);"), AZ("@@ -1 +1 @@\n+    const n = quittung(zug) + 1;\n-    const n = 0;"), AZ("+ const n = 1;", "Bild immer geschuldet")].join("|"); // prettier-ignore
            if (azJetzt !== "true|false|true") f.push(`aenderungZeichnet (Mesh zeichnet, Quittung nicht, Mutante immer): ${azJetzt} (Soll true|false|true)`);
            const NZ = [{ d: "stamm/netz-p2p.js", blob: b3, art: "heiss", zeichnet: false }];
            const nzMit = lf(NZ, "netz x: GitHub-Rufe je Zug 1 -> 0");
            const nzOhne = lf(NZ, "netz x: quittung");
            const nzMut = lf(NZ, "netz x: GitHub-Rufe je Zug 1 -> 0", "Bild immer geschuldet");
            const nzZeich = lf([{ ...NZ[0], zeichnet: true }], "netz x: GitHub-Rufe je Zug 1 -> 0");
            if (nzMit.fehlt.length || nzMit.ohneBild.length !== 1) f.push(`A134 Kopf ohne Bild mit Zahl: die Wand ${JSON.stringify(nzMit.fehlt)} (Soll leer)`);
            if (!nzOhne.fehlt.length) f.push("A134 Kopf ohne Bild OHNE Zahl im Betreff landet ohne Beleg");
            if (!nzMut.fehlt.length) f.push("Mutante „Bild immer geschuldet“ nimmt den Kopf ohne Bild trotzdem — der Fall misst nichts");
            if (!nzZeich.fehlt.length) f.push("A134 eine Änderung, die zeichnet, landet mit Zahl allein ohne Bild");
            // (platz8 A134, E-27a/c) DIE ABNAHME DURCH DEN NERV: Nerv im Soll, mit Mutante im Kopf → kein Bild hält, STUFE an Bild-Formen
            // wird GRÜN; Nerv ohne Mutante · Zahl nur im Betreff · Mutante „Bild hält trotz Nerv“ → die Wand steht wie bis hier
            const NA = WERKBANK_NAMEN.nervAbnahme;
            const NH = WERKBANK_NAMEN.nervHebt;
            const nervZ = "netz x: Gleichstand 3 -> 0\n\nNERV huelleHaelt: 0 (Soll ≤ 1) · Mutante „Hülle bricht“ · stamm/netz-p2p.js";
            const kernT = { "stamm/netz-p2p.js": "function huelleHaelt(){} // Mutante „Hülle bricht“" };
            const nervJa = NA(nervZ, (d) => kernT[d], ["stamm/netz-p2p.js"]);
            const nervOhneMut = NA(nervZ, () => "function huelleHaelt(){}", ["stamm/netz-p2p.js"]);
            const nervNurBetreff = NA(nervZ, () => "", []);
            const ZE = [{ ...NZ[0], zeichnet: true }];
            const lfN = (nerv, mut = null) => landungFehlt(ZE, buch, nervZ, J, mut, null, nerv);
            const uS = { urteil: "STUFE", ganz: true, fehlt: [], ohneSoll: [], offenW: [], zuOffen: ["Welt-Paar: ohne Bild der Griffe"], offen: ["ZU fehlt: Welt-Paar"], zeile: "URTEIL A1: STUFE · ZU OFFEN (bucht nicht): Welt-Paar: ohne Bild der Griffe" }; // prettier-ignore
            const ja = lfN(nervJa);
            const gehoben = NH(uS, nervJa);
            if (!(nervJa && nervJa.ok && !ja.fehlt.length && ja.nervBeleg.length === 1 && gehoben.urteil === "GRÜN" && /ABNAHME DURCH NERV huelleHaelt 0/.test(gehoben.zeile) && !gehoben.offen.length)) f.push(`E-27a Nerv im Soll, kein Bild: landet nicht (${JSON.stringify({ nervJa, fehlt: ja.fehlt, u: gehoben.urteil })})`); // prettier-ignore
            if (!(nervOhneMut && !nervOhneMut.ok && lfN(nervOhneMut).fehlt.length && NH(uS, nervOhneMut).urteil === "STUFE")) f.push("E-27c Nerv ohne Mutante hält nicht"); // prettier-ignore
            if (!(nervNurBetreff && !nervNurBetreff.ok && NA("netz x: Gleichstand 3 -> 0", () => "", []) === null && lfN(nervNurBetreff).fehlt.length)) f.push("E-27a Zahl nur im Betreff hält nicht"); // prettier-ignore
            if (!(lfN(nervJa, "Bild hält trotz Nerv").fehlt.length && NH(uS, nervJa, "Bild hält trotz Nerv").urteil === "STUFE")) f.push("Mutante „Bild hält trotz Nerv“ nimmt den Nerv trotzdem — der Fall misst nichts"); // prettier-ignore
            // (platz8 A159) an der kranken Welt (tot, heilend, Meister-Welt :4496 stumm) ist das Bild geschuldet, nie der Halt — Mutante „Bild hält an kranker Welt“
            const WK = WERKBANK_NAMEN.weltKrank;
            const tot = "WELT :4496 TOT: das Gerät der GPU ist verloren (device lost)";
            const lfW = (welt, mut = null) => landungFehlt(ZE, buch, nervZ, J, mut, null, null, welt);
            const kr = lfW(tot);
            if (!(kr.fehlt.length === 0 && kr.geschuldet.length === lfW("WELT STEHT").fehlt.length && /GESCHULDET.*Nachholer: `werkbank probe .+ -- bild/.test(kr.geschuldet[0] || ""))) f.push(`kranke Welt: das Bild hält statt geschuldet (${JSON.stringify({ fehlt: kr.fehlt, geschuldet: kr.geschuldet })})`); // prettier-ignore
            if (!lfW(tot, "Bild hält an kranker Welt").fehlt.length || !lfW("WELT STEHT").fehlt.length) f.push("Mutante „Bild hält an kranker Welt“ oder die stehende Welt hält nicht — der Fall misst nichts"); // prettier-ignore
            if (!(WK(["WELT HEILT seit 4 s: x"]) && WK(["WELT: still", "WELT :4496: die Tür antwortet nicht"]) && !WK(["WELT: ECONNREFUSED — die Welt des Heims steht still", "WELT :4496 STEHT"]))) f.push("weltKrank liest die Zeilen der Welt falsch"); // prettier-ignore
            if (NH({ ...uS, ohneSoll: ["Gleichstand"] }, nervJa).urteil !== "STUFE") f.push("E-27a der Nerv hebt eine Zeile, deren Soll ungemessen blieb"); // prettier-ignore
            // (platz8 A134, „Nerv gebaut, Wand hält“) der Wert in mehreren Wörtern trägt (platz3: „Tag 3 1,31, …“); jede `NERV `-Zeile, die das
            // Muster verfehlt, hält LAUT mit ihrem Glied — je Glied eine Mutante; die Halt-Zeile der Wand nennt den Nerv-Weg zuerst
            const kernB = { "stamm/b.js": "function bauchHaelt(){} // Mutante „Bauch bricht“" };
            const mehr = NA("b x: 3 -> 0\nNERV bauchHaelt: Tag 3 1,31 (Soll ≤ 2) · Mutante „Bauch bricht“ · stamm/b.js", (d) => kernB[d], ["stamm/b.js"]); // prettier-ignore
            if (!(mehr && !mehr.form && mehr.wert === "Tag 3 1,31" && mehr.datei === "stamm/b.js")) f.push(`Nerv mit Wert in mehreren Wörtern fällt still durch: ${JSON.stringify(mehr)}`); // prettier-ignore
            const verfehlt = [
                ["NERV : 1 (Soll ≤ 2) · Mutante „m“ · a.js", /der Name fehlt/],
                ["NERV x: (Soll ≤ 2) · Mutante „m“ · a.js", /der Wert fehlt/],
                ["NERV x: 1 · Mutante „m“ · a.js", /„\(Soll <soll>\)“ fehlt/],
                ["NERV x: 1 (Soll ≤ 2) · a.js", /Mutante .* fehlt/],
                ["NERV x: 1 (Soll ≤ 2) · Mutante „m“", /<datei>“ fehlt/],
                ["NERV x: 1 (Soll ≤ 2) · Mutante „m“ · a.js und b.js", /<datei>“ fehlt/],
            ];
            for (const [z, re] of verfehlt) {
                const v = NA(`k: 1 -> 0\n${z}`, () => "x", []);
                if (!(v && v.form && !v.ok && re.test(v.grund))) f.push(`NERV-Zeile verfehlt das Muster, hält nicht laut mit ihrem Glied: ${z} → ${JSON.stringify(v)}`); // prettier-ignore
            }
            // (platz8 A134) DIE LETZTE ZEILE: GELANDET nur mit eigener Lesung der Linie und Ausgang 0; jedes andere Ende nennt seinen Grund
            const LS = WERKBANK_NAMEN.landeSchlussZeile;
            const lsJetzt = [LS(0, "abcdef123456", true), LS(1, "abc", true, "Halt oben"), LS(0, "abc", false), LS(0, "abc", true, "--trocken, kein Schub"), LS(1, "abc", false)].join("|"); // prettier-ignore
            if (lsJetzt !== "GELANDET abcdef1234 auf origin/welt|NICHT GELANDET: Halt oben|NICHT GELANDET: origin/welt trägt den Kopf abc nicht (git branch -r --contains)|NICHT GELANDET: --trocken, kein Schub|NICHT GELANDET: Ausgang 1 ohne Grund-Zeile (der Fehler steht oben)") f.push(`landeSchlussZeile: ${lsJetzt}`); // prettier-ignore
            const NW = WERKBANK_NAMEN.nervWegZeile;
            if (!(NW(null).includes(WERKBANK_NAMEN.NERV_FORMAT) && /HIELT: .*verfehlt/.test(NW(NA("NERV x: 1", () => "", []))))) f.push("die Wand des Bilds nennt den Nerv-Weg nicht zuerst mit dem Format"); // prettier-ignore
        }
        // (platz5 A102) NUR DAS STUDIO LIEST den Entwurf und worlds/ ohne Leser: (a) lebender Studio-Zug mit dem Blob → die Wand leer;
        // (b) ohne Zug → `studio <name> sieh`, nie `blick`; mit Leser in stamm/ ist worlds/ wieder Welt; Mutante „Entwurf braucht Tür-Bild“
        {
            const E = [{ d: "artifacts/entwurf/zerfall/index.html", blob: b1, art: "werk" }, { d: "worlds/tetrapoda/entwurf-zerfall.js", blob: b2, art: "werk" }]; // prettier-ignore
            const BK = { "stamm/kreatur-leben.js": "export const a = 1;" };
            const ez = [{ art: "studio", studio: "entwurf", tuer: 4473, zug: 1, um: J - 60000, lebt: true, studioCode: { [E[0].d]: b1, [E[1].d]: b2 } }, { art: "karte", um: J - 1000 }]; // prettier-ignore
            const ea = landungFehlt(E, ez, "entwurf: x", J, null, BK);
            const eb = landungFehlt(E, [], "entwurf: x", J, null, BK);
            const em = landungFehlt(E, ez, "entwurf: x", J, "Entwurf braucht Tür-Bild", BK);
            const el = landungFehlt(E, ez, "entwurf: x", J, null, { "stamm/kreatur-leben.js": 'import("worlds/tetrapoda/entwurf-zerfall.js");' });
            if (ea.fehlt.length || ea.nurStudio.length !== 2 || ea.jeWelt.length) f.push(`A102 (a) Entwurf mit lebendem Studio-Zug: die Wand ${JSON.stringify(ea.fehlt)}, nur Studio ${ea.nurStudio.length} (Soll leer, 2)`); // prettier-ignore
            if (eb.fehlt.length !== 2 || !eb.fehlt.every((z) => /`studio <name> sieh`/.test(z) && !/blick|`tausch`/.test(z))) f.push(`A102 (b) Entwurf ohne Zug: ${JSON.stringify(eb.fehlt)} (Soll 2 × \`studio <name> sieh\`, nie blick)`); // prettier-ignore
            if (!em.fehlt.some((z) => /`werkbank blick`/.test(z))) f.push("A102: Mutante „Entwurf braucht Tür-Bild“ bleibt still — der Fall misst nichts");
            if (el.jeWelt.length !== 1 || el.jeWelt[0].d !== E[1].d || el.nurStudio.length !== 1) f.push(`A102: worlds/ mit Leser in stamm/ ist Welt: jeWelt ${JSON.stringify(el.jeWelt.map((x) => x.d))} (Soll die worlds/-Datei)`); // prettier-ignore
        }
        // DER LETZTE KALTE WEG (giesserei1 9.12., Fall foundry-core 22 `const` → `var`): die Welt hält die Bindungen der Linie lexikalisch,
        // der Tausch verweigert heiß (`neuLaden` beim Namen) und kalt (`--echt`) — davor fiel der Kopf an „nie getauscht“. Jetzt nimmt
        // die Wand den Übergang, sofern die Probe ihn befindet; die Mutante „ohne-befund“ nähme auch einen weiter kalten Kopf
        {
            const KH = require("./kern-heiss.cjs");
            const Z = { id: "phyto", scripts: ["phyto-core.js", "foundry-core.js"], bruecke: "foundry-bruecke.js" };
            const pc = "(function (root) {\n    root.__phytoCore = {};\n})(this);\n";
            const linieT = { "phyto-core.js": pc, "foundry-core.js": "var __terrainCore = {};\nconst WIND = {};\nconst SEASON = {};\n" };
            const kopfT = { "phyto-core.js": pc, "foundry-core.js": "var __terrainCore = {};\nvar WIND = {};\nvar SEASON = {};\n" };
            const kaltT = { "phyto-core.js": pc, "foundry-core.js": "var __terrainCore = {};\nvar WIND = {};\nconst SEASON = {};\n" };
            const L = (o) => (d) => (d in o ? o[d] : null);
            const w = (u) => landeAbnahme([{ d: "foundry-core.js", blob: b1, art: "heiss", linie: b2, ...(u ? { uebergang: u.grund } : {}) }], buch, J);
            const vor = w(null);
            if (!(vor.length === 1 && /^foundry-core\.js nie getauscht/.test(vor[0]))) f.push(`der letzte kalte Weg, davor: der Kopf ohne Tausch hält nicht beim Täter (${JSON.stringify(vor)})`); // prettier-ignore
            const u = KH.kernUebergang(Z, L(linieT), L(kopfT));
            if (!u || !u.dateien.includes("foundry-bruecke.js") || !/foundry-core\.js 2 Bindungen/.test(u.grund)) f.push(`der Übergang const → var wird nicht befunden: ${JSON.stringify(u)}`); // prettier-ignore
            else if (w(u).length) f.push(`der befundene Übergang const → var fällt an der Wand: ${w(u).join(" | ")}`);
            if (KH.kernUebergang(Z, L(linieT), L(kaltT))) f.push("ein Übergang zu einem weiter kalten Kopf (const am Kopf) wird befunden");
            if (KH.kernUebergang(Z, L(kopfT), L(kopfT))) f.push("ein Kern, der an der Linie schon heiß war, trägt einen kalten Übergang");
            const sf = (u) => landeAbnahme([{ d: "speicher-faden.js", blob: b1, art: "kalt", grund: "Seite", ...(u ? { uebergang: u } : {}) }], buch, J); // prettier-ignore
            if (sf("speicher-faden.js lädt nur mit der Seite").length || !/der kalte Weg/.test(sf(null).join())) f.push(`die Datei, die nur mit der Seite lädt: mit Befund ${sf("x").join()} / ohne ${sf(null).join()}`); // prettier-ignore
            if (!KH.kernUebergang(Z, L(linieT), L(kaltT), "ohne-befund")) f.push("Mutante „ohne-befund“ hält den weiter kalten Kopf auch — der Fall misst nichts");
            // (platz5 A134) ein Kern, der am Ort NEU ankommt: die Probe bucht den Befund, die Wand nimmt das Studio-Bild dieses Blobs
            const an = { um: J - 60000, autor: "platz4", art: "ankunft", ankunft: { "phyto-core.js": b1 }, grund: "phyto kommt am Ort neu an" };
            const sb = (lebt, blob = b1) => ({ um: J - 30000, autor: "platz4", art: "studio", studioCode: { "phyto-core.js": blob }, lebt });
            const ak = (zz, m = null) => landeAbnahme([{ d: "phyto-core.js", blob: b1, art: "heiss", linie: b2 }], zz, J, m);
            if (!/kommt am Ort neu an .*studio <name> sieh/.test(ak([an]).join())) f.push(`die Ankunft ohne Studio-Bild hält nicht beim Griff: ${ak([an]).join()}`); // prettier-ignore
            if (ak([an, sb(true)]).length) f.push(`die Ankunft mit lebendem Studio-Bild fällt an der Wand: ${ak([an, sb(true)]).join()}`);
            if (!/lebte das Bild NICHT/.test(ak([an, sb(false)]).join())) f.push("die Ankunft mit totem Studio-Bild geht durch");
            if (!/kommt am Ort neu an/.test(ak([an, sb(true, b2)]).join())) f.push("das Studio-Bild eines fremden Blobs belegt die Ankunft");
            // (platz49) den lebenden Studio-Zug eines Kerns nimmt die Wand seit (b) auch ohne Ankunft — die Mutante misst am Befund allein
            if (!/nie getauscht/.test(ak([an], "ohne-ankunft").join())) f.push("Mutante „ohne-ankunft“ hält den Kopf nicht — der Fall misst nichts"); // prettier-ignore
            // (platz5 A134, Fund ad066c181c) DER BELEG IST DER DES STUDIOS: der Kopf von sukzession (phyto-core.js · phyto-wald.js an der
            // Wurzel, stamm/ · worlds/ · Entwurf daneben) — der Halter bucht, was er lud (`studioBelegDateien`), der ferne Rufer bucht
            // dieselbe Zeile (`raumZugBuchung`), die Wand der Ankunft fragt sie. Mutante „ohne-wurzel“ (nur Präfixe): die Wand bleibt rot
            const SB = WERKBANK_NAMEN.studioBelegDateien;
            const ae = ["phyto-core.js", "phyto-wald.js", "stamm/vegetation-wiese.js", "worlds/fachwerk/entwurf-sukzession.js", "README.md", "platz4-msg.txt"]; // prettier-ignore
            const gl = new Set(["phyto-core.js", "phyto-wald.js", "stamm/vegetation-wiese.js", "index.html", "README.md"]);
            const blobs = { "phyto-core.js": b1, "phyto-wald.js": b2 };
            const kopfW = ["phyto-core.js", "phyto-wald.js"].map((d) => ({ d, blob: blobs[d], art: "heiss", linie: "9f".padEnd(40, "0") }));
            const anW = { um: J - 60000, autor: "platz4", art: "ankunft", ankunft: blobs, grund: "phyto kommt am Ort neu an" };
            const belegt = (mut) => {
                const ds = SB(ae, gl, mut);
                const zl = studioZugZeile({ studio: "fachwerk", nr: 9, wann: "2026-12-14T12:00:00.000Z", bild: "s.jpg", fehler: [] }, 4474, Object.fromEntries(ds.map((d) => [d, blobs[d] || "7e".padEnd(40, "0")])), {}); // prettier-ignore
                const fern = raumZugBuchung(zl, [], "OMEN");
                return { ds, hier: landeAbnahme(kopfW, [anW, { um: J - 30000, autor: "platz4", ...zl }], J), fern: fern ? landeAbnahme(kopfW, [anW, { um: J - 30000, autor: "platz4", ...fern }], J) : ["der ferne Rufer bucht nichts"] }; // prettier-ignore
            };
            const bJ = belegt(null);
            const bM = belegt("ohne-wurzel");
            if (bJ.ds.join() !== "phyto-core.js,phyto-wald.js,stamm/vegetation-wiese.js,worlds/fachwerk/entwurf-sukzession.js,README.md") f.push(`der Beleg des Studios: ${bJ.ds.join()} (Soll: die Wurzel-Kerne, die Bücher der Welt und was der Rahmen las, nie die Kladde)`); // prettier-ignore
            if (bJ.hier.length || bJ.fern.length) f.push(`ein Kopf mit Wurzel-Kern fällt an der Wand trotz Studio-Bild: hier ${bJ.hier.join()} · fern ${bJ.fern.join()}`); // prettier-ignore
            if (bM.hier.length !== 2 || !/phyto-core\.js .*kommt am Ort neu an/.test(bM.hier.join())) f.push(`Mutante „ohne-wurzel“ (Wurzel-Kern fehlt im Beleg) hält die Wand nicht: ${bM.hier.join()}`); // prettier-ignore
            // (platz5 A134, Fund e0cf2c5858) EIN NEUES WERK HAT KEIN VORHER: phyto-wald.js fehlt an der Linie (`linie: null`), die Probe buchte
            // keine Ankunft, die Tür verweigerte die Studio-Seite — ein früherer Tausch gegen den eigenen Stand stand im Buch (Zeile 560)
            const nw = [{ d: "phyto-wald.js", blob: b2, art: "heiss", linie: null }];
            const tz = { um: J - 90000, autor: "platz4", art: "tausch", traegt: { "phyto-wald.js": b2 }, von: { "phyto-wald.js": b1 }, bild: true };
            const sw = (lebt) => ({ um: J - 30000, autor: "platz4", art: "studio", studioCode: { "phyto-wald.js": b2 }, lebt });
            const nz = (zz, m = null) => landeAbnahme(nw, zz, J, m).join(" | ");
            if (nz([sw(true)])) f.push(`ein neues Werk mit lebendem Studio-Bild fällt an der Wand: ${nz([sw(true)])}`);
            if (nz([tz, sw(true)])) f.push(`ein neues Werk mit Studio-Bild hält an einem Tausch gegen den eigenen Stand: ${nz([tz, sw(true)])}`);
            if (nz([tz])) f.push(`ein neues Werk mit Tausch und Bild hält „gegen die Linie“, die es nicht gibt: ${nz([tz])}`);
            if (!/ist neu, die Linie trägt kein Vorher .*studio <name> sieh/.test(nz([]))) f.push(`ein neues Werk ohne jeden Beleg nennt den Studio-Griff nicht: ${nz([])}`); // prettier-ignore
            if (!/neu, die Linie trägt kein Vorher|nie getauscht/.test(nz([sw(false)]))) f.push("ein neues Werk mit totem Studio-Bild geht durch");
            if (!/NICHT heiß|nie gegen die Linie/.test(nz([tz, sw(true)], "neu braucht Vorher"))) f.push(`Mutante „neu braucht Vorher“ nimmt das neue Werk — der Fall misst nichts: ${nz([tz, sw(true)], "neu braucht Vorher")}`); // prettier-ignore
            if (raumZugBuchung({ ...studioZugZeile({ studio: "x", nr: 1, wann: "w", bild: "b", fehler: [] }, 1, { "../aus.js": b1 }, {}) }, [], "OMEN")) f.push("ein ferner Beleg mit Aufstieg (../) wird gebucht");
        }
        // HEISS GEGEN DIE LINIE (tuer3, Täter 658ae726 von licht1, 8.12.): welt-licht.js tauschte an der Radeon heiß gegen seinen vorigen
        // Tausch (von ≠ Linie), das Bild stand — die Wand nahm ihn, die OMEN lud gegen die Linie kalt und lag tot. Die Blobs sind die echten
        // aus git (Linie 658ae726^, Kopf 658ae726), sonst synthetisch; die Mutante „ohne-linie“ (das alte Urteil) nimmt ihn
        {
            const [lin, kop] = [gitKennung("658ae726^:welt-licht.js") || "1a".padEnd(40, "0"), gitKennung("658ae726:welt-licht.js") || "2b".padEnd(40, "0")]; // prettier-ignore
            const zw = "3c".padEnd(40, "0");
            const t = (von, kalt = null) => abnahmeBuchLesen("licht1", J, [{ um: J - 3e5, autor: "licht1", art: "tausch", traegt: { "welt-licht.js": kop }, von: { "welt-licht.js": von }, ...(kalt ? { kalt } : { lebt: true }) }, { um: J - 2e5, autor: "licht1", art: "bild", traegt: { "welt-licht.js": kop }, bild: "l.png", abnahme: "l.abnahme.json" }].map((z) => JSON.stringify(z)).join("\n")); // prettier-ignore
            const w = (b, mut = null) => landeAbnahme([{ d: "welt-licht.js", blob: kop, art: "heiss", linie: lin }], b, J, mut);
            const taeter = w(t(zw));
            if (!(taeter.length === 1 && /tauschte heiß nur gegen 3c000000 \(den Stand der Welt deiner Tür\), nie gegen die Linie/.test(taeter[0]))) f.push(`Täter 658ae726: der heiße Tausch gegen den eigenen vorigen Stand landet (${JSON.stringify(taeter)})`); // prettier-ignore
            if (w(t(zw), "ohne-linie").length) f.push("Mutante „ohne-linie“ hält den Täter auch — der Fall misst nichts");
            // (platz49) DER KERN IM STUDIO · DIE FERNE PROBE: (b) ein lebender Studio-Zug mit genau dem Blob belegt den Kern, ein toter nie,
            // ein Buch des Stamms nie (nur `*-core.js`), die Mutante „nur-welt“ hält ihn wieder; (a) eine Probe der Hand, deren Änderung
            // (Patch-ID) die von Linie → Kopf ist, tauschte gegen die Linie, auch wenn ihr `von` die alte Linie nennt — ein Tausch nie
            {
                const [K, L, A, P] = ["4a", "5b", "6c", "7d"].map((s) => s.padEnd(40, "0"));
                const sz = (lebt, d = "gelaende-core.js") => ({ um: J - 2e5, autor: "platz47", art: "studio", studio: "huelle", tuer: 4475, lebt, studioCode: { [d]: K } }); // prettier-ignore
                const kw = (b, d = "gelaende-core.js", mut = null) => landeAbnahme([{ d, blob: K, art: "heiss", linie: L }], b, J, mut).join(" | ");
                if (kw([sz(true)])) f.push(`(b) der lebende Studio-Zug desselben Blobs belegt den Kern nicht: ${kw([sz(true)])}`);
                if (!/nie getauscht/.test(kw([sz(true)], "gelaende-core.js", "nur-welt"))) f.push("(b) Mutante „nur-welt“ nimmt den Kern ohne Tausch — der Fall misst nichts"); // prettier-ignore
                if (!/nie getauscht/.test(kw([sz(false)]))) f.push("(b) ein toter Studio-Zug belegt den Kern — fail-soft");
                // (A235) der Kern lud, nur die maske.png der Referenz fehlte: belegt; „nur-lebend“ hält ihn wieder; ein Kern-Fehler daneben nie
                const mk = "ENTWURF fluss: der Umriss der Referenz kam aus GrabCut, nicht aus maske.png (keine Datei)";
                const kz = (o) => studioZugZeile({ nr: 1, studio: "huelle.skelett", bild: "studio-4477.jpg", ...o }, 4477, { "gelaende-core.js": K }, {}); // prettier-ignore
                const nurMaske = { ...kz({ fehler: [mk] }), um: J - 2e5 };
                if (nurMaske.lebt || !nurMaske.kernGeladen || kw([nurMaske])) f.push(`(b) der Zug, der nur an der fehlenden maske.png starb, belegt den geladenen Kern nicht: ${kw([nurMaske])}`); // prettier-ignore
                if (!/nie getauscht/.test(kw([nurMaske], "gelaende-core.js", "nur-lebend"))) f.push("(b) Mutante „nur-lebend“ nimmt den Zug ohne Referenz-Maske — der Fall misst nichts"); // prettier-ignore
                // über den Raum (ein Studio am OMEN, gebucht hier): die Buchung trägt kernGeladen mit, sonst hielt die Wand den fernen Zug
                const fern = { ...raumZugBuchung({ ...kz({ fehler: [mk] }), wann: "w" }, [], "OMEN"), um: J - 2e5 };
                if (fern.kernGeladen !== true || kw([fern])) f.push(`(b) der ferne Zug verliert kernGeladen in der Buchung hier: ${kw([fern])}`);
                if (kz({ fehler: [mk, "eval brach"] }).kernGeladen || kz({ bild: null, fehler: [mk] }).kernGeladen || !kz({}).kernGeladen) f.push("(b) kernGeladen gilt auch mit Kern-Fehler oder ohne Bild — fail-soft"); // prettier-ignore
                if (!/nie getauscht/.test(kw([sz(true, "stamm/q.js")], "stamm/q.js"))) f.push("(b) ein Studio-Zug belegt ein Buch des Stamms, das kein Kern ist");
                const pr = (art) => ({ um: J - 2e5, autor: "platz46", geraet: "LAPTOP-4BN3RL0L", hand: true, art, tuer: 4851, traegt: { "planet-core.js": A }, von: { "planet-core.js": "8e".padEnd(40, "0") }, patch: { "planet-core.js": P }, lebt: true, bild: "f.png", abnahme: "f.abnahme.json" }); // prettier-ignore
                const pw = (b, mut = null) => landeAbnahme([{ d: "planet-core.js", blob: K, art: "heiss", linie: L, patch: P }], b, J, mut).join(" | ");
                if (pw([pr("probe")])) f.push(`(a) die ferne Probe derselben Änderung belegt den Kopf nicht: ${pw([pr("probe")])}`);
                if (!/nie gegen die Linie/.test(pw([pr("probe")], "probe braucht von"))) f.push("(a) Mutante „probe braucht von“ nimmt die ferne Probe — der Fall misst nichts"); // prettier-ignore
                if (!/nie gegen die Linie/.test(pw([pr("tausch")]))) f.push("(a) ein Tausch gegen den Stand der Tür belegt über die Patch-ID — nur die Probe misst von der Linie"); // prettier-ignore
                if (!/nie gegen die Linie/.test(pw([{ ...pr("probe"), lebt: false }]))) f.push("(a) eine rote Probe belegt den Kopf");
            }
            // (A117) DIE HEIM-TÜR NACH DER LANDUNG: der Fall A113 mit seinen echten Blobs — Tausch 354e01ca an 4851, Kopf 9baf13fc → nachziehen;
            // ein Zurück auf die Linie danach, ein Tausch desselben Blobs, eine Probe, eine fremde Tür → still
            {
                const HN = WERKBANK_NAMEN.heimNachzug;
                const fk = "fachwerk-core.js";
                const [vor, lin] = ["354e01ca6fe2cfdabe5c267b4fa0ed6437770510", "9baf13fc757f163775b6081751a3176214f15be9"];
                const tz = (um, art, b, tuer = 4851) => ({ um, autor: "platz2", art, tuer, traegt: { [fk]: b, "cores.manifest.json": "4a76db81".padEnd(40, "0") } }); // prettier-ignore
                const a113 = HN([tz(1, "tausch", vor)], { [fk]: lin });
                if (!(a113.tuer === 4851 && a113.dateien.join() === fk && a113.traegt[fk] === vor)) f.push(`A117 Fall A113: die Heim-Tür mit 354e01ca zieht nicht nach (${JSON.stringify(a113)})`); // prettier-ignore
                if (HN([tz(1, "tausch", vor), tz(2, "zurueck", lin)], { [fk]: lin }).dateien.length) f.push("A117: nach dem Zurück auf die Linie zieht die Landung trotzdem nach");
                if (HN([tz(1, "tausch", lin)], { [fk]: lin }).dateien.length) f.push("A117: der getauschte Blob gleich dem Kopf zieht nach");
                if (HN([tz(1, "tausch", lin), { ...tz(2, "probe", vor) }], { [fk]: lin }).dateien.length) f.push("A117: eine Probe (ihr Inhalt geht zurück) zieht nach");
                if (HN([tz(1, "tausch", vor, 4496), tz(2, "tausch", lin)], { [fk]: lin }).dateien.length) f.push("A117: ein alter Tausch an einer anderen Tür zieht an der Heim-Tür nach");
                if (HN([], { [fk]: lin }).tuer !== null) f.push("A117: ohne Tausch nennt der Nachzug eine Tür");
            }
            // (A117) DER BELEG HÄNGT AM BLOB — die drei Fälle des 13.12. mit ihren Blobs: A113 (b21c69a3) tauschte der Koordinator aus seinem
            // Baum gegen die Linie, Bild danach → das fremde Buch belegt den Kopf des Machers; A116 (ddc50a3b) prüfte platz2 mit Bild, die
            // OMEN trug davor 35b3a3bd → EIN Rot mit EINEM Griff (die Probe), nach der Probe von der Linie still; A110 (9a96232a) nie an einer
            // Tür, das Studio des Entwurfs lebte zuletzt nicht → das Rot nennt Bild und Griff. Mutante: ohne `je` liest die Wand nur den Autor
            {
                const fk = "fachwerk-core.js";
                const B = (s) => s.padEnd(40, "0");
                const [lin, a113, a116, quer] = [B("9baf13fc"), B("b21c69a3"), B("ddc50a3b"), B("35b3a3bd")];
                const zeile = (o) => JSON.stringify(o);
                const kopf113 = [{ d: fk, blob: a113, art: "heiss", linie: lin }];
                const koord = [zeile({ um: J - 4e5, autor: "koordinator", art: "tausch", tuer: 4496, traegt: { [fk]: a113 }, von: { [fk]: lin }, lebt: true }), zeile({ um: J - 3e5, autor: "koordinator", art: "bild", traegt: { [fk]: a113 }, bild: "k.png", abnahme: "k.abnahme.json" }), zeile({ um: J - 3e5, autor: "koordinator", art: "tausch", tuer: 4496, traegt: { [fk]: B("7b8b0575") }, von: { [fk]: lin }, lebt: true })].join("\n"); // prettier-ignore
                const mit = abnahmeBuchLesen("platz2", J, "", kopf113, [koord]);
                if (landeAbnahme(kopf113, mit, J).length || mit.length !== 2) f.push(`A117 Fall A113: der Tausch des Koordinators gegen die Linie mit Bild belegt den Kopf des Machers nicht (${mit.length} Zeilen, ${landeAbnahme(kopf113, mit, J).join(" | ")})`); // prettier-ignore
                if (!/nie getauscht/.test(landeAbnahme(kopf113, abnahmeBuchLesen("platz2", J, "", null, [koord]), J).join())) f.push("A117 Mutante „nur der Autor“: ohne die Blobs des Kopfs belegt das fremde Buch trotzdem — der Fall misst nichts"); // prettier-ignore
                const probe = (von, um) => zeile({ um, autor: "platz2", art: "probe", tuer: 4851, traegt: { [fk]: a116 }, von: { [fk]: von }, lebt: true, bild: "p.png", abnahme: "p.abnahme.json" }); // prettier-ignore
                const kopf116 = [{ d: fk, blob: a116, art: "heiss", linie: lin }];
                const r116 = landeAbnahme(kopf116, abnahmeBuchLesen("platz2", J, probe(quer, J - 5e5), kopf116, []), J);
                if (!(r116.length === 1 && /der EINE Griff: `werkbank probe fachwerk-core\.js -- bild/.test(r116[0]) && !/--zurueck|--aus/.test(r116[0]))) f.push(`A117 Fall A116: die Probe gegen 35b3a3bd nennt nicht genau EINEN Griff (${JSON.stringify(r116)})`); // prettier-ignore
                if (landeAbnahme(kopf116, abnahmeBuchLesen("platz2", J, [probe(quer, J - 5e5), probe(lin, J - 1e5)].join("\n"), kopf116, []), J).length) f.push("A117 Fall A116: die Probe von der Linie mit Bild belegt den Kopf nicht"); // prettier-ignore
                // (platz6 A117, Koordinator 23:12) die Tür trug b54f6fa6 aus ihrem Laden, die Linie 9baf13fc: `probeQuer` nennt das Buch,
                // dieselbe Rechnung trägt danach `von` = Linie, und die Wand nimmt den Kopf; Mutante: die Welt trägt die Linie → still
                const PQ = WERKBANK_NAMEN.probeQuer;
                const laden = B("b54f6fa6");
                const pq = PQ({ [fk]: laden, "cores.manifest.json": B("1") }, { [fk]: lin, "cores.manifest.json": B("2") });
                if (!(pq.length === 1 && pq[0].d === fk && pq[0].von === laden && pq[0].linie === lin)) f.push(`A117 Fall b54f6fa6: probeQuer nennt das quere Buch nicht (${JSON.stringify(pq)})`); // prettier-ignore
                if (PQ({ [fk]: lin }, { [fk]: lin }).length || PQ({ neu: B("3") }, { neu: null }).length) f.push("A117 Mutante probeQuer: die Welt auf der Linie (oder ein neues Buch) heißt quer"); // prettier-ignore
                // (platz5 A134, Fund 22c7737cb2) die Linie nennt der Rufer (Spitze wie `lande`): die Welt trägt die Spitze `lin`, der alte
                // `welt.kopf` stünde auf `laden` — mit dem Wort des Rufers 0 quer; ohne Wort (Mutante tuer-kopf) nimmt die Probe nichts, laut
                const PL = WERKBANK_NAMEN.probeLinie, K = B("9961b09b"); // prettier-ignore
                const wortL = WERKBANK_NAMEN.probeLinieWort(K, [fk, "neu.js"], (x) => (x === `${K}:${fk}` ? lin : null));
                const pl = PL(wortL, [fk, "neu.js"]);
                if (pl.fehler || pl.kopf !== K || PQ({ [fk]: lin }, pl.blobs).length) f.push(`A134 Fund 22c7737cb2: die Linie des Rufers hält die Probe quer (${JSON.stringify(pl)})`); // prettier-ignore
                if (!PL(wortL, [fk], "tuer-kopf").fehler || !PL(null, [fk]).fehler || !PL({ kopf: "9961b09b", blobs: {} }, [fk]).fehler) f.push("A134 Mutante tuer-kopf: eine Probe ohne die Linie des Rufers läuft still weiter"); // prettier-ignore
                // (platz1) der Zug der Probe auf die Linie trägt sein Ziel: die Wache der Tür (`tauschOhneZiel`) lässt ihn durch, je queres Buch ein Text;
                // Mutante: das Wort nur mit texte (bis e242fcf231 → hier) weist die Wache ab
                const { probeZugWort: PZ, tauschOhneZiel: TO } = WERKBANK_NAMEN;
                const zw = PZ([...pq, { d: "stamm/b.js" }], (d) => `T ${d}`, "platz1");
                if (TO(zw) || zw.datei !== fk || String(zw.mit) !== "stamm/b.js" || Object.keys(zw.texte).length !== 2 || zw.aus.baum !== "platz1") f.push(`A117 Zug der Probe: die Wache weist ihn ab oder ein Buch fehlt (${JSON.stringify(zw).slice(0, 160)})`); // prettier-ignore
                if (!TO({ texte: zw.texte, aus: zw.aus })) f.push("A117 Mutante Zug nur mit texte: die Wache lässt ihn durch");
                // (platz5 A134) Kopf 83163cb743: Ankunft samen-core + Leser feld-dsl — EIN Ruf trägt beide; das Manifest bleibt nur mit einem Kern im Rest
                const { probeRestNachAnkunft: PR } = WERKBANK_NAMEN;
                const MZ = [{ id: "samen", scripts: ["samen-core.js"] }, { id: "phyto", scripts: ["phyto-core.js"] }];
                const tz = { "samen-core.js": "S", "stamm/feld-dsl.js": "F", "cores.manifest.json": "M" };
                const rz = PR(tz, ["samen-core.js"], MZ), rk = PR({ ...tz, "phyto-core.js": "P" }, ["samen-core.js"], MZ); // prettier-ignore
                if (Object.keys(rz).join() !== "stamm/feld-dsl.js" || rz["stamm/feld-dsl.js"] !== "F" || Object.keys(rk).sort().join() !== "cores.manifest.json,phyto-core.js,stamm/feld-dsl.js" || Object.keys(PR({ "samen-core.js": "S", "cores.manifest.json": "M" }, ["samen-core.js"], MZ)).length) f.push(`A134 Zug aus Ankunft + Leser: der Rest des Zugs ist falsch (${JSON.stringify([rz, rk])})`); // prettier-ignore
                // (platz8 A134) Zeuge platz4 probe-hof2: der Boden fiel 38 → 10 in 40 s, die feste Frist nannte es rot; der Wärter wartet,
                // solange er fällt (Neubau ≈ 60 s → 0), steht er 10 s, nennt er den Stillstand, fällt er zu langsam, den Deckel
                const { bodenWeiter: BW, bodenUrteil: BU, BODEN_STILL_MS: BS, BODEN_DECKEL_MS: BD } = WERKBANK_NAMEN;
                const warte = (offenBei, mut) => { let min = offenBei(0), fiel = 0, t = 0; while (BW({ offen: offenBei(t), wartMs: t, fielMs: fiel }, BS, BD, mut)) { t += 500; if (offenBei(t) < min) [min, fiel] = [offenBei(t), t]; } return { offen0: offenBei(0), offen: offenBei(t), wartS: t / 1000, stillS: (t - fiel) / 1000 }; }; // prettier-ignore
                const hof = (t) => Math.max(0, 38 - Math.floor((38 * t) / 60000)), steht = (t) => Math.max(10, 38 - Math.floor(t / 500)), zaeh = (t) => 100 - Math.floor(t / 5000); // prettier-ignore
                const [bh, bs, bz, bm] = [warte(hof), warte(steht), warte(zaeh), warte(hof, "feste Frist")].map((x) => ({ ...x, u: BU(x, BS, BD) }));
                if (bh.u.rot || bh.wartS < 55 || bh.wartS > 61 || !/Kacheln\/s/.test(bh.u.zeile)) f.push(`A134 Boden probe-hof2: der fallende Neubau steht nicht in ≈ 60 s grün (${JSON.stringify(bh)})`); // prettier-ignore
                if (!/ohne Fall/.test(bs.u.rot || "") || bs.wartS > 30 || !/am Deckel 120 s/.test(bz.u.rot || "") || !/Kacheln\/s/.test(bz.u.rot)) f.push(`A134 Boden: Stillstand oder Deckel stehen nicht beim Namen (${JSON.stringify([bs.u, bz.u])})`); // prettier-ignore
                if (!bm.u.rot) f.push("A134 Mutante feste Frist: auch sie stünde grün — der Fall probe-hof2 trennt die feste Frist nicht vom Wärter"); // prettier-ignore
                // (platz8 A134) die Kette des Tauschs läuft 3 s mit 0 offen (der Neubau ist noch nicht gesetzt), dann fallen 38 Kacheln:
                // der Wärter wartet über die 0 hinweg; die Mutante „Tausch zählt nicht“ hält beim ersten Blick auf 0 an
                const lw = (mut) => { let t = 0; while (BW({ offen: t < 3000 ? 0 : hof(t - 3000), wartMs: t, fielMs: t, lauf: t < 3000 ? "gelaende-core.js" : null }, BS, BD, mut)) t += 500; return t; }; // prettier-ignore
                const [lwN, lwM] = [lw(), lw("Tausch zählt nicht")];
                if (lwN < 60000 || lwM !== 0 || !/läuft nach/.test(BU({ offen0: 0, offen: 0, lauf: "x", wartS: 120, stillS: 0 }, BS, BD).rot || "")) f.push(`A134 Boden im Tausch: der Wärter hält bei der 0 vor dem Neubau (${lwN} ms, Mutante ${lwM} ms)`); // prettier-ignore
                if (Object.keys(PR(tz, ["samen-core.js"], MZ, "nur Ankunft gebucht")).join() === "stamm/feld-dsl.js") f.push("A134 Mutante nur Ankunft gebucht besteht: der Leser des Zugs bliebe ungetauscht und ungebucht — drei `lande` für einen Zug"); // prettier-ignore
                if (!/nie gegen die Linie|der EINE Griff/.test(landeAbnahme(kopf116, abnahmeBuchLesen("platz2", J, probe(laden, J - 5e5), kopf116, []), J).join())) f.push("A117 Fall b54f6fa6: die Probe vom Laden belegt den Kopf an der Wand — von und Linie gehen auseinander"); // prettier-ignore
                const em = "worlds/garage/entwurf-motorrad.js";
                const st = (um, lebt) => zeile({ um, autor: "platz5", art: "studio", tuer: 4475, studioCode: { [em]: B("722bcdf7") }, lebt });
                const kopf110 = [{ d: "vehicle-core.js", blob: B("9a96232a"), art: "heiss", linie: B("add26e1f") }, { d: em, blob: B("722bcdf7"), art: "werk", linie: null }]; // prettier-ignore
                const r110 = landeAbnahme(kopf110, abnahmeBuchLesen("platz5", J, [st(J - 9e5, true), st(J - 6e5, false)].join("\n"), kopf110, []), J, null, { ohne: null, nur: [] }).join(" | "); // prettier-ignore
                if (!/lebte das Bild NICHT/.test(r110) || !/vehicle-core\.js nie getauscht — `werkbank probe vehicle-core\.js -- bild/.test(r110)) f.push(`A117 Fall A110: das Rot nennt das fehlende Bild nicht mit seinem Griff (${r110.slice(0, 300)})`); // prettier-ignore
            }
            if (w(t(lin)).length) f.push(`der heiße Tausch gegen die Linie mit Bild danach fällt: ${w(t(lin)).join(" | ")}`);
            const kaltL = w(t(lin, "geänderte Exporte ohne Faden: belichtungDerStunde"));
            if (!(kaltL.length === 1 && /NICHT heiß \(geänderte Exporte ohne Faden: belichtungDerStunde\) — der fehlende Faden/.test(kaltL[0]))) f.push(`der kalte Zug gegen die Linie nennt den fehlenden Faden nicht: ${JSON.stringify(kaltL)}`); // prettier-ignore
        }
        // DIE STRÖMUNG IN LANDE (werk20): der letzte Tausch des Blobs entscheidet — lebte das Bild nicht, fällt er beim Namen; lebte es,
        // will die Wand die Karte danach, nie einen Studio-Zug
        {
            const S = (lebt, karte) => abnahmeBuchLesen("werk20", J, [{ um: J - 5e5, autor: "werk20", art: "tausch", traegt: { "stamm/s.js": b1 }, lebt }, ...(karte ? [{ um: J - 1e5, autor: "werk20", art: "karte" }] : [])].map((z) => JSON.stringify(z)).join("\n")); // prettier-ignore
            const st = (b) => landeAbnahme([{ d: "stamm/s.js", blob: b1, art: "heiss" }], b, J, "ohne-bild", { ohne: null });
            if (!st(S(false, true)).some((z) => /lebte das Bild NICHT/.test(z))) f.push(`lande liest die Strömung: ein Tausch ohne lebendes Bild ging durch (${st(S(false, true)).join(" | ")})`); // prettier-ignore
            if (st(S(true, true)).length) f.push(`lande liest die Strömung: Tausch lebte + Karte fiel (${st(S(true, true)).join(" | ")})`);
            if (st(S(true, false)).length) f.push(`lande hält ohne Karte nach dem lebenden Tausch (A134: kein Blatt ist Pflicht): ${st(S(true, false)).join(" | ")}`); // prettier-ignore
            if (st(S(undefined, true)).length) f.push(`lande staut: ein Tausch vor werk20 (ohne Urteil) fiel (${st(S(undefined, true)).join(" | ")})`);
        }
        // DER ZUG ÜBER DEN RAUM (platz8, FUND 7a1561faa9; fahrzeug1 9.12.: worlds/garage/garage.js lief nur im Studio, 16 Züge an der OMEN im
        // Gast-Baum, gebucht nur dort — der Kopf 704bc1f5 landete „ohne Studio“): der Halter im Gast-Baum bucht nicht bei sich und legt die
        // Zeile auf den Zug, der Wächter liest sie aus dem Zug-Blatt des Gast-Baums, der Rufer bucht sie EINMAL — `lande` hier nimmt den Kopf.
        // Die Mutante „nur-dort“ (der Stand davor: der Rufer bucht nie) hält ihn beim Täter
        {
            const gast = fs.mkdtempSync(path.join(require("os").tmpdir(), "gast-platz8-"));
            try {
                const G = "worlds/garage/garage.js";
                const zug = { nr: 16, studio: "garage", wann: new Date(J - 3e5).toISOString(), urteil: "GRÜN", bild: "studio-4473.jpg" };
                zug.abnahme = studioZugZeile(zug, 4473, { [G]: b1 }, { [G]: b2 });
                // LANGSAM IST NICHT TOT (A27): GRÜN mit Bild lebt · ROT aus Last nach 108 s mit Bild lebt, die Zeit steht als Zahl · ein Fehler oder kein Bild ist tot
                const Lz = (o) => studioZugZeile({ ...zug, ...o }, 4473, { [G]: b1 }, {});
                if (!Lz({}).lebt || !Lz({ urteil: "ROT", zugMs: 108000, fehler: [] }).lebt || Lz({ urteil: "ROT", zugMs: 108000 }).zugMs !== 108000 || Lz({ fehler: ["eval brach"] }).lebt || Lz({ bild: null }).lebt) f.push("der Studio-Zug lebt nach dem Urteil statt nach Bild und Fehler — ein langsamer Zug mit Bild hiess tot (C56)"); // prettier-ignore
                // (platz8 A134) OHNE BILD HÄLT „Studio gab kein Bild“ mit der Zeile des Halters, auch ohne Fehler; mit Bild bleibt der erste Fehler
                const kb = Lz({ bild: null, fehler: ["[konsole] laut", "Sicht a: Studio gab kein Bild: kein Abzug — Stufe GPU-Rückweg"] }).tot;
                if (kb !== "Studio gab kein Bild: kein Abzug — Stufe GPU-Rückweg" || Lz({ bild: null }).tot !== "Studio gab kein Bild (der Halter nannte keinen Grund)" || Lz({ fehler: ["eval brach"] }).tot !== "eval brach") f.push(`der tote Zug ohne Bild heißt nicht „Studio gab kein Bild“: ${kb}`); // prettier-ignore
                // DER TOTE ZUG NENNT SEINEN GRUND (platz5 A134): der Halt der Bild-Wand trägt den ersten Fehler des Halters, nie nur „lebte NICHT“
                if (!/nicht aus maske\.png/.test(Lz({ fehler: ["ENTWURF felswand: der Umriss der Referenz kam aus ?, nicht aus maske.png (keine Datei)"] }).tot || "") || "tot" in Lz({})) f.push("der tote Studio-Zug verschweigt seinen Grund (buendel C14: FEHLER ENTWURF ohne maske.png hiess nur „lebte NICHT“)"); // prettier-ignore
                fs.mkdirSync(path.join(gast, "artifacts", "werkbank"), { recursive: true });
                if (studioGastIst(gast)) f.push("ein Baum ohne Gast-Blatt gilt als Gast-Baum — sein Halter bucht nie bei sich");
                fs.writeFileSync(path.join(gast, "artifacts", "werkbank", STUDIO_GAST.manifest), JSON.stringify([G]));
                fs.writeFileSync(path.join(gast, "artifacts", "werkbank", "studio-4473.zug.json"), JSON.stringify(zug));
                if (!studioGastIst(gast)) f.push("der Gast-Baum (sein Blatt gast-texte.json) wird nicht erkannt — sein Halter buchte ein zweites Buch");
                const antwort = { gast: "Gast-Baum gast-AnazhRealm-brand", code: 0, abnahme: gastZugAbnahme(gast, 4473) };
                const hier = [{ um: J - 4e5, autor: "platz8", art: "blick", code: { [G]: b1 }, traegt: {}, abnahme: "b.abnahme.json" }];
                const karte = { um: J - 1e5, autor: "platz8", art: "karte" };
                const L = (zeilen) => abnahmeBuchLesen("platz8", J, zeilen.map((z) => JSON.stringify(z)).join("\n"));
                const wand = (buch) => landeAbnahme([{ d: G, blob: b1, art: "werk" }], buch, J, null, { ohne: null });
                const buchen = (mut) => { const n = raumZugBuchung(antwort.abnahme, L(hier), "OMEN", mut); return n ? [{ um: J - 2e5, autor: "platz8", ...n }] : []; }; // prettier-ignore
                const n = buchen(null);
                const nach = wand(L([...hier, ...n, karte]));
                if (n.length !== 1 || n[0].geraet !== "OMEN" || n[0].studioCode[G] !== b1 || nach.length) f.push(`der Zug an der OMEN: gebucht ${JSON.stringify(n)}, lande hier ${JSON.stringify(nach)} (Soll eine Zeile, die Wand leer)`); // prettier-ignore
                if (raumZugBuchung(antwort.abnahme, L([...hier, ...n]), "OMEN")) f.push("derselbe Zug, zweimal geantwortet (zweites `sieh`), steht zweimal im Buch");
                if (raumZugNerv(antwort, [G]) || !raumZugNerv({ ...antwort, abnahme: undefined }, [G]) || raumZugNerv({ ...antwort, abnahme: undefined }, ["scripts/x.cjs"])) f.push("der Nerv des fernen Zugs: feuert mit Zeile, schweigt ohne sie, oder feuert ohne Buch der Welt"); // prettier-ignore
                const mut = wand(L([...hier, ...buchen("nur-dort"), karte]));
                if (!(mut.length === 1 && /^worlds\/garage\/garage\.js \(a1000000\): nie getauscht/.test(mut[0]))) f.push(`Mutante „nur-dort“ (der Rufer bucht nie) nahm den Kopf: ${JSON.stringify(mut)} — der Fall 704bc1f5 misst nichts`); // prettier-ignore
            } finally {
                fs.rmSync(gast, { recursive: true, force: true });
            }
        }
        // UMGESETZT, DIESELBE ÄNDERUNG (werk 4, a7a10e3c 7.12.): das Bild lief mit Blob b1 und Patch P; der Kopf, auf die weitergelaufene
        // Linie umgesetzt, trägt b2 mit Patch P → gilt; eine andere Änderung (Patch Q) → rot beim Namen; die Mutante „ohne-patch“ (der
        // Blob allein) fällt am umgesetzten Kopf; ein Tausch (heiß) gilt nie über die Patch-ID
        {
            const [P, Q] = ["p", "q"].map((x) => x.repeat(40).replace(/[pq]/g, (c) => (c === "p" ? "e" : "f")));
            const bu = abnahmeBuchLesen("werk4", J, [{ um: J - 1e6, autor: "werk4", art: "blick", code: { "scripts/lib/x.cjs": b1, "stamm/e.js": b1 }, patch: { "scripts/lib/x.cjs": P, "stamm/e.js": P }, traegt: {}, abnahme: "w.abnahme.json" }].map((z) => JSON.stringify(z)).join("\n")); // prettier-ignore
            const um = (blob, patch, art = "werk", mut = null) => landeAbnahme([{ d: art === "werk" ? "scripts/lib/x.cjs" : "stamm/e.js", blob, art, patch }], bu, J, mut); // prettier-ignore
            if (um(b2, P).length) f.push(`umgesetzt mit derselben Änderung verlangt ein neues Bild: ${um(b2, P).join(" | ")}`);
            if (!/dein letztes Bild lief mit a1000000, dein Kopf trägt b2000000/.test(um(b2, Q)[0] || "")) f.push(`eine andere Änderung am umgesetzten Kopf geht durch: ${JSON.stringify(um(b2, Q))}`); // prettier-ignore
            if (!um(b2, P, "werk", "ohne-patch").length) f.push("Mutante „ohne-patch“ nimmt den umgesetzten Kopf — der Fall misst nichts");
            if (!um(b2, P, "heiss").length) f.push("ein Bild aus dem Baum (Code, kein Tausch) belegt eine Datei, die heiß tauscht");
            if (!um(b2, undefined).length) f.push("ein Kopf ohne Patch-ID gilt am fremden Blob");
            // (werk 5) der Tausch trägt die Kennung, das Bild danach nur den Blob der Welt: der umgesetzte Kopf (b3, dieselbe Änderung P)
            // gilt über den Blob, den der Tausch DERSELBEN Änderung trug; ohne die Kennung (Mutante) fällt er
            const bt = abnahmeBuchLesen("werk5", J, [{ um: J - 2e6, autor: "werk5", art: "tausch", traegt: { "stamm/f.js": b1 }, patch: { "stamm/f.js": P } }, { um: J - 1e6, autor: "werk5", art: "bild", traegt: { "stamm/f.js": b1 }, bild: "f.png", abnahme: "f.abnahme.json" }].map((z) => JSON.stringify(z)).join("\n")); // prettier-ignore
            const tb = (patch, mut = null) => landeAbnahme([{ d: "stamm/f.js", blob: b3, art: "heiss", patch }], bt, J, mut);
            if (tb(P).length) f.push(`Tausch und Bild derselben Änderung tragen den umgesetzten Kopf nicht: ${tb(P).join(" | ")}`);
            if (!tb(Q).length || !tb(P, "ohne-patch").length) f.push("eine andere Änderung oder die Mutante „ohne-patch“ nimmt den Tausch am fremden Blob");
        }
        // DIE ÄNDERUNG DES MACHERS IN EINEM ECHTEN KLON (werk 5): ein Klon im Temp-Ordner mit Linie, eigenem Kopf und fremden Landungen.
        // Fall „fremde Zeilen dazwischen gelandet → gilt“: das Bild lief am Kopf über L0, die Linie landete eine fremde Zeile direkt neben
        // dem eigenen Hunk, der Kopf steht umgesetzt über ihr — dieselbe Kennung; die Mutante „mit-kontext“ (drei Zeilen Kontext) fällt.
        // Fall „erster blick nach Commit → gilt“: der erste Kopf landete (origin/welt bleibt alt, der FETCH_HEAD gehört einem anderen
        // Ruf), ein frischer Kopf ändert dieselbe Datei — die Basis ist der gelandete Kopf (`refs/worktree/linie`); die Mutante „ohne-linie“
        // misst gegen origin/welt und trägt den gelandeten Kopf mit (fällt). Linsen: am Kopf zählen nur die eigenen Zeilen
        {
            const tmp = fs.mkdtempSync(path.join(require("os").tmpdir(), "werk5-abnahme-"));
            const env = { ...process.env, GIT_AUTHOR_NAME: "w", GIT_AUTHOR_EMAIL: "w@x", GIT_COMMITTER_NAME: "w", GIT_COMMITTER_EMAIL: "w@x", GIT_CONFIG_NOSYSTEM: "1" }; // prettier-ignore
            const rufIn = (input, ...a) => require("child_process").spawnSync("git", ["-c", "gc.auto=0", "-c", "maintenance.auto=false", ...a], { cwd: tmp, input, encoding: "utf8", env, windowsHide: true }); // prettier-ignore
            const ruf = (...a) => rufIn("", ...a);
            const kennung = (n) => ruf("rev-parse", "-q", "--verify", n).stdout.trim();
            const C = "^{" + "commit}";
            const z0 = Array.from({ length: 30 }, (_, i) => `const z${i} = ${i};`);
            const setz = (z, je) => z.map((x, i) => (je[i] !== undefined ? je[i] : x));
            const eigen1 = setz(z0, { 10: `const k = gitRuf("cat-file", "-p", \`\${x}${C}\`);` });
            const Hz = setz(eigen1, { 8: `const f = gitRuf("cat-file", "-p", \`\${y}${C}\`);`, 25: "const z25 = 2500;" }); // der Kopf, umgesetzt über die fremde Landung F
            const Fz = setz(z0, { 8: Hz[8], 25: Hz[25] });
            const E2z = setz(Hz, { 20: "const z20 = 2000;" });
            const x1 = ["const x = 1;"];
            // ALLE Köpfe in EINEM `git fast-import` (Ref refs/k/<name>, ohne Arbeitsbaum): L0 · E1 über L0 · F über L0 · H über F · F2 über H
            // (eine fremde Datei) · E2 über H (der frische Kopf) · H2 = E2 umgesetzt über F2
            const koepfe = [["L0", null, { "w.cjs": z0 }], ["E1", "L0", { "w.cjs": eigen1 }], ["F", "L0", { "w.cjs": Fz }], ["H", "F", { "w.cjs": Hz }], ["F2", "H", { "w.cjs": Hz, "x.cjs": x1 }], ["E2", "H", { "w.cjs": E2z }], ["H2", "F2", { "w.cjs": E2z, "x.cjs": x1 }]]; // prettier-ignore
            const strom = koepfe.map(([n, e, dateien], i) => [`commit refs/k/${n}`, `mark :${i + 1}`, "committer w <w@x> 0 +0000", "data 1", "k", ...(e ? [`from :${koepfe.findIndex((k) => k[0] === e) + 1}`] : []), "deleteall", ...Object.entries(dateien).flatMap(([d, z]) => { const t = z.join("\n") + "\n"; return [`M 100644 inline ${d}`, `data ${Buffer.byteLength(t)}`, t]; }), ""].join("\n")).join("\n") + "\n"; // prettier-ignore
            try {
                ruf("init", "-q", "--bare");
                const fi = rufIn(strom, "fast-import", "--quiet");
                if (fi.status !== 0) throw new Error(`fast-import: ${String(fi.stderr).trim().split("\n")[0]}`);
                const [L0, F, H, F2] = ["L0", "F", "H", "F2"].map((n) => `refs/k/${n}`);
                ruf("update-ref", "refs/remotes/origin/welt", L0);
                ruf("symbolic-ref", "HEAD", "refs/k/E1");
                const bild = abnahmePatch(abnahmeBasis({ ruf, kennung, fetch: null }), ["w.cjs"], "HEAD", ruf);
                const bildK = abnahmePatch(L0, ["w.cjs"], "HEAD", ruf, "mit-kontext");
                const lande = abnahmePatch(F, ["w.cjs"], H, ruf);
                const je = (p, b, mut = null) => landeAbnahme([{ d: "w.cjs", blob: "e".repeat(40), art: "werk", patch: p["w.cjs"] }], abnahmeBuchLesen("werk5", J, JSON.stringify({ um: J - 1e3, autor: "werk5", art: "blick", code: { "w.cjs": "d".repeat(40) }, patch: b, abnahme: "b.abnahme.json" })), J, mut); // prettier-ignore
                if (!bild["w.cjs"] || je(lande, bild).length) f.push(`fremde Zeilen dazwischen gelandet: das Bild gilt nicht (${JSON.stringify(bild)} ↔ ${JSON.stringify(lande)})`); // prettier-ignore
                if (!je(abnahmePatch(F, ["w.cjs"], H, ruf, "mit-kontext"), bildK).length) f.push("Mutante „mit-kontext“ nimmt den Kopf mit der fremden Nachbarzeile — der Fall misst nichts"); // prettier-ignore
                // die Linsen am umgesetzten Kopf: Zeile 9 fremd (gelandet, eine Zeile Abstand), Zeile 11 eigen — nur die eigene steht; ohne
                // `nur` (die Mutante „ganzes Buch“) hält auch die fremde
                const nur = eigeneZeilen(ruf("diff", "-U0", F, H, "--", "w.cjs").stdout);
                const ex = existenzOhneSperre(Hz.join("\n"), "w.cjs", nur);
                if (ex.length !== 1 || !ex[0].startsWith("w.cjs:11 ")) f.push(`Linse an fremden Zeilen: ${JSON.stringify(ex)} (eigen ${[...nur].join(",")})`);
                if (existenzOhneSperre(Hz.join("\n"), "w.cjs").length !== 2) f.push("Mutante „ganzes Buch“ hält den Kopf nicht an der fremden Zeile 9 — der Fall misst nichts"); // prettier-ignore
                // erster blick nach Commit: H landete (`lande` setzt den Ref des Baums), eine fremde Landung F2 folgt, origin/welt bleibt L0,
                // der FETCH_HEAD trägt die Linie nicht; der frische Kopf E2 ändert dieselbe Datei
                ruf("update-ref", LINIE_REF, H);
                ruf("symbolic-ref", "HEAD", "refs/k/E2");
                const b2 = abnahmePatch(abnahmeBasis({ ruf, kennung, fetch: null }), ["w.cjs"], "HEAD", ruf);
                const b2m = abnahmePatch(abnahmeBasis({ ruf, kennung, fetch: null, mutante: "ohne-linie" }), ["w.cjs"], "HEAD", ruf);
                const l2 = abnahmePatch(F2, ["w.cjs"], "refs/k/H2", ruf);
                if (!b2["w.cjs"] || je(l2, b2).length) f.push(`der erste blick nach dem Commit gilt nicht (${JSON.stringify(b2)} ↔ ${JSON.stringify(l2)})`);
                if (!je(l2, b2m).length) f.push("Mutante „ohne-linie“ (die Basis aus origin/welt) nimmt den ersten blick — der Fall misst nichts");
            } finally {
                fs.rmSync(tmp, { recursive: true, force: true });
            }
        }
        // DAS ALTE GIT (Fund 357c8b1603, OMEN git 2.30.1): der Hauptbaum kommt aus `.git`/`commondir`, nie aus einem Schalter ab git 2.31;
        // die Mutante — die Antwort des alten git auf den Schalter path-format, der Schalter wörtlich — nennt keinen Hauptbaum
        {
            const g = require("./git-frage.cjs").gemeinVon(root);
            const r = gitRuf("rev-parse", "--git-common-dir").stdout.trim();
            if (!g || path.resolve(g) !== path.resolve(root, r)) f.push(`gemeinVon ${g} ≠ git ${r}`);
            if (landeHaupt("--path-" + "format=absolute\n" + r, root) !== null) f.push("Mutante „wörtlicher Schalter“ nennt einen Hauptbaum");
            if (landeHaupt(path.join(root, ".git"), root) !== null || landeHaupt("C:/m/.git", "C:/m/b") !== path.resolve("C:/m")) f.push("landeHaupt: Hauptbaum oder Baum falsch");
            if ([WERKBANK, ...WERKBANK_NAMEN.WERKBANK_TEILE].some((d) => fs.readFileSync(d, "utf8").includes("--path-" + "format"))) f.push("die Werkbank ruft einen Schalter ab git 2.31 (path-format)");
        }
        // DAS FREMDE SCHLOSS (Fund 117240273b): die Zeile von werk1 7.12. 02:31 — Pfad, Alter, Baum; nie „Konflikt“ oder „dieselben Zeilen“
        const sz = "error: Unable to create 'C:/mess/m924/.git/worktrees/himmel7/index.lock': File exists.\n\nAnother git process seems to be running";
        const s = landeSchloss(sz, 10e3, () => ({ mtimeMs: 4e3 }));
        if (!s || s.pfad !== "C:/mess/m924/.git/worktrees/himmel7/index.lock" || s.alterS !== 6 || s.baum !== "himmel7") f.push(`landeSchloss: ${JSON.stringify(s)}`); // prettier-ignore
        const sl = landeSchlossZeile({ stderr: sz }, () => "git 4711");
        if (!/^ein fremdes git-Schloss hält deinen Baum, kein Konflikt: C:\/mess\/m924\/\.git\/worktrees\/himmel7\/index\.lock \(.*Baum himmel7; git läuft jetzt: git 4711\)/.test(sl) || /dieselben Zeilen|mische von Hand/.test(sl)) f.push(`landeSchlossZeile: ${sl}`); // prettier-ignore
        if (landeSchloss("CONFLICT (content): Merge conflict in stamm/x.js") !== null) f.push("landeSchloss nennt einen echten Konflikt ein Schloss");
    }
    // DIE EXISTENZ-FRAGE HOLT NIE (werk 1): die Mutante — der Wächter vor dem Schnitt — fällt beim Namen; die Blob-Frage der Tafel, der
    // Kommentar und die gesperrte Frage stehen; die echte Werkbank und ihre Bibliothek tragen 0; und die Sperre hält an DIESEM git
    const C = "^{" + "commit}";
    const [E, CE, RP] = ["-" + "e", '"cat-file", "-' + 'e"', '"rev-' + 'parse"'];
    const mut = [`if (gitRuf(${CE}, \`\${s.kopf}${C}\`).status !== 0) stoss();`, `git(["merge-base", "--is-` + `ancestor", k, "origin/main"]);`]; // prettier-ignore
    const heil = [`if (gitDa(${CE}, \`\${s.kopf}${C}\`).status !== 0) stoss();`, `gitRuf(${CE}, \`origin/tafel:akten/\${d}\`);`, `// gitRuf(${RP}, \`\${k}${C}\`)`, `git(["merge-base", "--is-` + `ancestor", k, "origin/main"], { GIT_NO_LAZY_FETCH: "1" });`]; // prettier-ignore
    const em = existenzOhneSperre(mut.join("\n"), "m.cjs");
    if (em.length !== 2 || !em[0].startsWith("m.cjs:1 ") || !em[1].startsWith("m.cjs:2 ")) f.push(`Mutante (Existenz-Ruf ohne die Sperre) nicht beim Namen: ${JSON.stringify(em)}`); // prettier-ignore
    const eh = existenzOhneSperre(heil.join("\n"), "h.cjs");
    if (eh.length) f.push(`die gesperrte Frage, die Blob-Frage oder der Kommentar fiel: ${eh.join(" | ")}`);
    const lib = fs.readdirSync(path.join(root, "scripts", "lib")).map((d) => "scripts/lib/" + d).filter((d) => EXISTENZ_DATEIEN.test(d));
    const echt = ["scripts/werkbank.cjs", ...lib].flatMap((d) => existenzOhneSperre(fs.readFileSync(path.join(root, d), "utf8"), d));
    if (echt.length) f.push(`${echt.length} Existenz-Fragen ohne Sperre: ${echt.slice(0, 4).join(" | ")}`);
    const t0 = Date.now();
    const da = gitDa("cat-file", E, "0123456789abcdef0123456789abcdef01234567" + C);
    if (da.status === 0 || /fetch|remote:/i.test(String(da.stderr)) || Date.now() - t0 > 30e3) f.push(`gitDa holte oder kannte einen erfundenen Kopf (${da.status}, ${Date.now() - t0} ms): ${gitZeile(da)}`); // prettier-ignore
    // EINE FRAGE, EIN PROZESS (werk 4): die Mutanten — `rev-parse` je Name über gitRuf, `cat-file -e` über gitDa, mit Schalter vor dem
    // Namen — fallen beim Namen; das Glied, die Fragen ohne Namen (`--git-common-dir`, `--abbrev-ref`) und der Kommentar stehen; die echte
    // Werkbank und ihre Bibliothek tragen 0; und das Glied antwortet an DIESEM Klon in einem Prozess, ein erfundener Kopf ist unbekannt
    const fm = frageJeProzess([`const k = gitRuf(${RP}, "HEAD").stdout.trim();`, `if (gitDa(${CE}, \`\${s.kopf}${C}\`).status) stoss();`, `const v = gitRuf(${RP}, "-q", "--verify", von).stdout;`].join("\n"), "m.cjs"); // prettier-ignore
    if (fm.length !== 3 || !fm[2].startsWith("m.cjs:3 ")) f.push(`Mutante (eine Frage, ein Prozess) nicht beim Namen: ${JSON.stringify(fm)}`);
    const fq = frageJeProzess([`const k = gitKennung("HEAD");`, `gitRuf(${RP}, "--git-common-dir")`, `gitRuf(${RP}, "--abbrev-ref", "HEAD")`, `// gitRuf(${RP}, "HEAD")`].join("\n"), "h.cjs"); // prettier-ignore
    if (fq.length) f.push(`das Glied, die Frage ohne Namen oder der Kommentar fiel: ${fq.join(" | ")}`);
    const fe = ["scripts/werkbank.cjs", ...lib].flatMap((d) => frageJeProzess(fs.readFileSync(path.join(root, d), "utf8"), d));
    if (fe.length) f.push(`${fe.length} Fragen je Prozess: ${fe.slice(0, 4).join(" | ")}`);
    const t1 = Date.now();
    const [kH, kD, kX] = ["HEAD", "HEAD:scripts/werkbank.cjs", "0123456789abcdef0123456789abcdef01234567" + C].map((n) => gitKennung(n));
    const t2 = Date.now();
    for (let i = 0; i < 10; i++) gitKennung("HEAD:scripts/lib/git-frage.cjs");
    const msWarm = (Date.now() - t2) / 10;
    if (!/^[0-9a-f]{40}$/.test(kH) || !/^[0-9a-f]{40}$/.test(kD) || kX !== "") f.push(`gitKennung: HEAD ${kH} · Pfad ${kD} · erfunden „${kX}“`);
    if (msWarm > 200) f.push(`gitKennung warm ${msWarm} ms je Frage (Soll < 50 ms an der GTX) — fragt es je Frage einen Prozess?`);
    console.log(`gitKennung: 3 Fragen kalt in ${t2 - t1} ms (ein Worker, ein cat-file), warm ${msWarm.toFixed(1)} ms je Frage`);
    const BETRIEB = require("../diag-betriebsgesetz.cjs");
    const h = 3600e3;
    const R = [{ sha: "c3", ms: 10 * h, msg: "rebase (finish): x" }, { sha: "c2", ms: 9 * h, msg: "commit: fluss: a 1 → 2" }, { sha: "c1", ms: 8 * h, msg: "reset: moving to origin/welt" }, { sha: "c0", ms: 1 * h, msg: "branch: Created from origin/welt" }]; // prettier-ignore
    // main folgt nur vorwärts (fluss 32): Vorfahr → Schub kopf:main; fremder Stand am main → kein Schub, beim Namen; gleich → nichts
    // (main kommt aus dem FETCH_HEAD beim Namen, `fetchZweig`: die Probe legt ihn als Datei — bis 7.12. las sie die Kennung selbst als
    // Pfad, und alle drei Fälle standen „FETCH_HEAD trägt main nicht“)
    const [m1, k9] = ["a1", "c9"].map((k) => k.padEnd(40, "0"));
    const fh = path.join(require("os").tmpdir(), `anazh-lande-fetch-${process.pid}`);
    for (const [vorfahr, M, soll, schub] of [[true, m1, /main folgt der Linie: a100000000 → c900000000 \(3 Köpfe\)/, 1], [false, m1, /trägt, was die Linie nicht trägt — main bleibt/, 0], [true, k9, /main steht schon/, 0]]) { // prettier-ignore
        const rufe = [];
        fs.writeFileSync(fh, `${M}\t\tbranch 'main' of https://x\n`);
        const gf = (...a) => (rufe.push(a.join(" ")), { status: a[0] === "merge-base" ? (vorfahr ? 0 : 1) : 0, stdout: a[0] === "rev-parse" ? fh : a[0] === "rev-list" ? "3" : "", stderr: "" }); // prettier-ignore
        const z = landeMain(gf, k9, gf);
        if (!soll.test(z) || rufe.filter((r) => r === `push -q origin ${k9}:refs/heads/main`).length !== schub || rufe.some((r) => /--force|\+c9/.test(r))) f.push(`landeMain (${vorfahr ? "Vorfahr" : "fremd"}, ${M.slice(0, 2)}): ${z} · ${rufe.join(" | ")}`); // prettier-ignore
    }
    // (platz9, A21a) der gefallene Schub: provoziert (Empty reply, dann Erfolg) geht er ein zweites Mal; abgewiesen nie; drei Fehler → bleibt
    for (const [fehler, soll, schub] of [[["Empty reply from server"], /main folgt der Linie: .* im 2\. Versuch/, 2], [["! [rejected] (fetch first)"], /main bleibt bei a100000000 — der Schub fiel 1-mal/, 1], [["x", "x", "x", "x"], /der Schub fiel 3-mal/, 3]]) { // prettier-ignore
        const rufe = [], rest = [...fehler]; // prettier-ignore
        fs.writeFileSync(fh, `${m1}\t\tbranch 'main' of https://x\n`);
        const gf = (...a) => (rufe.push(a.join(" ")), a[0] === "push" && rest.length ? { status: 1, stdout: "", stderr: rest.shift() } : { status: 0, stdout: a[0] === "rev-parse" ? fh : a[0] === "rev-list" ? "3" : "", stderr: "" }); // prettier-ignore
        const z = landeMain(gf, k9, gf, 0);
        if (!soll.test(z) || rufe.filter((r) => r.startsWith("push ")).length !== schub) f.push(`landeMain gefallener Schub (${fehler[0]}): ${z} · ${rufe.join(" | ")}`); // prettier-ignore
    }
    // (platz1 A134) die Linie aus der Ferne nur, wo sie fehlt: tragen alle Spitzen im Baum, fällt kein fetch (7,2 s → ls-remote 0,7 s);
    // provoziert (main fehlt im Baum) holt EIN fetch nur main und liest es aus dem FETCH_HEAD; gibt die Ferne nichts, steht der Fehler
    for (const [daMain, soll, holt] of [[true, "", 0], [false, "main", 1]]) {
        const rufe = [];
        fs.writeFileSync(fh, `${m1}\t\tbranch 'main' of https://x\n`);
        const gf = (...a) => (rufe.push(a.join(" ")), { status: 0, stdout: a[0] === "ls-remote" ? `${k9}\trefs/heads/welt\r\n${m1}\trefs/heads/main\r\n` : a[0] === "rev-parse" ? fh : "", stderr: "" }); // prettier-ignore
        const h = linieHolen(gf, ["welt", "main"], (n) => (!daMain && n === m1 ? "" : n));
        const fetche = rufe.filter((r) => r.startsWith("fetch "));
        if (h.spitze?.welt !== k9 || h.spitze?.main !== m1 || h.geholt.join() !== soll || fetche.length !== holt || (holt && fetche[0] !== "fetch -q --refmap= origin +refs/heads/main")) f.push(`linieHolen (main ${daMain ? "da" : "fehlt"}): ${JSON.stringify(h)} · ${rufe.join(" | ")}`); // prettier-ignore
    }
    // die Spur der Tafel: steht origin/<spur> auf der Spitze, kein fetch; ging sie weiter, holt derselbe EINE fetch sie mit ihrer Spur
    for (const [steht, holt] of [[true, 0], [false, 1]]) {
        const rufe = [];
        const gf = (...a) => (rufe.push(a.join(" ")), { status: 0, stdout: a[0] === "ls-remote" ? `${k9}\trefs/heads/welt\n${m1}\trefs/heads/pm\n` : a[0] === "rev-parse" ? fh : "", stderr: "" }); // prettier-ignore
        const h = linieHolen(gf, ["welt"], (n) => (n === "refs/remotes/origin/pm" ? (steht ? m1 : k9) : n), ["pm"]);
        const fetche = rufe.filter((r) => r.startsWith("fetch "));
        if (fetche.length !== holt || (holt && fetche[0] !== "fetch -q --refmap= origin +refs/heads/pm:refs/remotes/origin/pm")) f.push(`linieHolen Spur (${steht ? "steht" : "ging weiter"}): ${JSON.stringify(h)} · ${rufe.join(" | ")}`); // prettier-ignore
    }
    if (!linieHolen(() => ({ status: 128, stdout: "", stderr: "fatal: unable to access" }), ["welt"]).fehler) f.push("linieHolen: die stumme Ferne nennt keinen Fehler");
    fs.rmSync(fh, { force: true });
    const b = [landeBasis(R, 10 * h), landeBasis(R, 20 * h), landeBasis(R, 40 * h)].join();
    if (b !== "c0,c1,") f.push(`landeBasis: ${b}, Soll c0,c1, (der älteste Stand im Fenster, über ein reset hinweg)`);
    const e = [...landeEigen([...R, { sha: "c4", msg: "commit (amend): fluss: b 3 → 4" }, { sha: "c5", msg: "rebase (pick): fluss: c 5" }])].join("|"); // prettier-ignore
    if (e !== "fluss: a 1 → 2|fluss: b 3 → 4|fluss: c 5") f.push(`landeEigen: ${e}`);
    const fremd = new Map([["aaaa1111", { autor: "satz", betreff: "satz: die Zeile 0 → 1" }]]);
    const z = landeFremd([{ datei: "stamm/x.js", kopf: "aaaa1111" }, { datei: "stamm/x.js", kopf: "aaaa1111" }, { datei: "stamm/x.js", kopf: "bbbb" }], fremd); // prettier-ignore
    if (z.join() !== "stamm/x.js · Kopf aaaa1111 · Autor satz („satz: die Zeile 0 → 1“) · 2 Zeilen") f.push(`landeFremd: ${z.join()}`);
    if (landeFremd([{ datei: "stamm/x.js", kopf: "aaaa1111" }], fremd, ["aaaa"]).length) f.push("landeFremd: --nimmt aaaa nimmt den Kopf nicht");
    // DER UMZUG IST KEIN RÜCKBAU (fluss 28, der Kopf 9aac2471): u umgezogen in eine andere Datei, neu eingerückt → frei; s ein Abbild
    // von früher nimmt einen reinen Zusatz ganz → zurück; v es setzt das Vorbild wieder ein → zurück; w der Kopf setzt die Stelle anders,
    // das Vorbild kehrt nicht zurück → frei; x eine lange Zeile desselben fremden Hunks lebt am Kopf → frei; y eine Plus-Zeile desselben
    // Hunks verwandelt sie (kernText → kernTexte) → frei; die kurze Zeile folgt ihrem Hunk (s} zurück, u} frei). Die Mutante „Plus-Zeilen
    // je Datei“ (die Wand bis 6.12.) hielte u; die Mutante „jede fremde Zeile mit Vorbild ist anders gesetzt“ ließe v durch
    const UZ = (k, t, hunk) => ({ datei: "phyto-core.js", kopf: k, text: t, hunk });
    const uLang = "const wald = forestAlterStufe(alter, LB_WALD.length);";
    const uz = landeUmzug(
        [UZ("u", "    " + uLang, "h1"), UZ("u", "}", "h1"), UZ("s", "export const eicheFrei = solitaerStamm(h, d, 15.7);", "h2"), UZ("s", "}", "h2"), UZ("v", "const ferne = blattBacken(erle, deltaE, 0.0);", "h3"), UZ("w", "const kernQuelle = kernText(\"foundry\");", "h4"), UZ("x", "return _kernTexte[kern] || (_kernTexte[kern] = ausDatei(kern));", "h5"), UZ("y", "function kernText(kern) { return lesen(kern + \"-core.js\"); }", "h6")], // prettier-ignore
        new Set([uLang, "const neueStelle = etwasGanzAnderes(nichtVerwandt);", "const ferne = blattBacken(erle, deltaE, 9.9);", "function kernTexte(kern) { return lesen(kern + \"-core.js\"); }"]), // prettier-ignore
        new Map([["h2", ["const neueStelle = etwasGanzAnderes(nichtVerwandt);"]], ["h6", ["function kernTexte(kern) { return lesen(kern + \"-core.js\"); }"]]]), // prettier-ignore
        new Map([
            ["s\u0000phyto-core.js", [{ plus: ["export const eicheFrei = solitaerStamm(h, d, 15.7);", "}"], minus: [] }]],
            ["v\u0000phyto-core.js", [{ plus: ["const ferne = blattBacken(erle, deltaE, 0.0);"], minus: ["const ferne = blattBacken(erle, deltaE, 9.9);"] }]],
            ["w\u0000phyto-core.js", [{ plus: ["const kernQuelle = kernText(\"foundry\");"], minus: ["const kernText = ausDatei(path.join(__dirname, foundry));"] }]],
            ["x\u0000phyto-core.js", [{ plus: ["return _kernTexte[kern] || (_kernTexte[kern] = ausDatei(kern));", "// DER EINE LESER DER KERNE: je Kern ein Text"], minus: [] }]],
        ]),
        new Map([["phyto-core.js", new Set(["// DER EINE LESER DER KERNE: je Kern ein Text"])]]),
    );
    if (uz.map((z) => z.kopf + (z.text === "}" ? "}" : "")).join() !== "s,s},v") f.push(`landeUmzug: zurück ${uz.map((z) => z.kopf + (z.text === "}" ? "}" : "")).join() || "—"} — Soll s,s},v (der Umzug u, das Andere w, der lebende Hunk x, die Verwandlung y sind kein Rückbau)`); // prettier-ignore
    // ein einzeiliges JSON-Golden: die fremde Prägung bleibt in jedem Schlüssel → still; fällt ein Schlüssel zurück → beim Namen
    const J = [{ kopf: null, text: '{"a":1,"b":{"c":2},"e":[1,2]}' }, { kopf: "aaaa1111", text: '{"a":1,"b":{"c":3},"d":4,"e":[1,2]}' }];
    const j1 = landeJsonZurueck("r.json", J, '{"a":5,"b":{"c":3},"d":4,"e":[1,2,9]}');
    const j2 = landeJsonZurueck("r.json", J, '{"a":5,"b":{"c":2},"e":[1,2]}').map((x) => x.schluessel).join();
    const j3 = landeJsonZurueck("r.json", J, '{"a":1,"b":{"c":7},"d":4,"e":[1,2]}');
    if (j1.length || j2 !== "b.c,d" || j3.length) f.push(`landeJsonZurueck: eigene Prägung ${JSON.stringify(j1)} · Rückbau ${j2}, Soll b.c,d · anders gesetzt ${JSON.stringify(j3)}`); // prettier-ignore
    const jz = landeFremd(landeJsonZurueck("r.json", J, '{"a":1,"b":{"c":2},"e":[1,2]}'), fremd);
    if (jz.join() !== "r.json · Kopf aaaa1111 · Autor satz („satz: die Zeile 0 → 1“) · 2 Schlüssel (b.c, d)") f.push(`landeFremd an JSON: ${jz.join()}`);
    const bt = landeBetreff(["fluss: a 1 → 0", "fluss: alles fertig 2", "fluss: ohne Zahl", "fluss: 3 [ci voll]"], (s) => BETRIEB.siegelBefund(s, 5)); // prettier-ignore
    if (bt.length !== 3 || !/fertig/.test(bt[0]) || !/keine Zahl/.test(bt[1]) || !/ci voll/.test(bt[2])) f.push(`landeBetreff: ${bt.join(" | ")}`);
    if (BETRIEB.siegelBefund("x: RUND 1", 0) !== null) f.push("landeBetreff: bei Karte 2 ganz gebucht ist das Siegel legal");
    // die Voraussetzungen des Takts: ein frischer Baum ohne node_modules und ohne Haken nennt beide mit Handgriff, ein ganzer keinen
    const alle = new Set(["scripts/hooks/pre-push", ...LANDE_TAKT_BRAUCHT.map(([d]) => d)]);
    const v0 = landeVoraussetzungen({ dateien: new Set(["scripts/hooks/pre-push"]), hooksPath: "", haupt: "C:\\haupt" });
    if (v0.length !== 2 || !v0[0].includes('-Target "C:\\haupt\\node_modules"') || !/Prettier, Lint/.test(v0[0]) || !v0[1].includes("git config core.hooksPath scripts/hooks")) f.push(`landeVoraussetzungen: frischer Baum ${v0.join(" | ")}`); // prettier-ignore
    if (landeVoraussetzungen({ dateien: alle, hooksPath: "scripts/hooks", haupt: null }).length) f.push("landeVoraussetzungen: ein ganzer Baum hält");
    if (!/npm ci/.test(landeVoraussetzungen({ dateien: new Set(["scripts/hooks/pre-push"]), hooksPath: "scripts/hooks", haupt: null })[0] || "")) f.push("landeVoraussetzungen: der Hauptbaum ohne node_modules nennt `npm ci` nicht"); // prettier-ignore
    // DAS RENNEN (fluss 27): der Haken, der den Kopf auf die weitergegangene Linie umstellte, ist ein Rennen; sein Rot im Takt nie
    const rn = [
        [" ! [rejected]        HEAD -> welt (fetch first)", true],
        ["HAKEN: umgestellt auf die Linie (ab12cd34) — dein Kopf ist jetzt 99887766 ohne Merge; schiebe neu (derselbe Befehl)\nerror: failed to push some refs", true], // prettier-ignore
        ["HAKEN: die Linie ging weiter — `git pull --rebase origin welt` und schiebe neu (kein Merge auf der Linie)", true],
        ["HAKEN: der Schub auf welt HÄLT — ROT im Takt\nerror: failed to push some refs\n ! [remote rejected] (pre-push hook declined)", false],
        ["HAKEN: die Linie (ab12cd34) und dein Kopf ändern dieselben Zeilen in a.js — mische von Hand", false],
        ["error: remote unpack failed: index-pack failed\n ! [remote rejected]         HEAD -> welt (failed)\nerror: failed to push some refs", true], // prettier-ignore
    ].filter(([z, soll]) => landeRennen(z) !== soll);
    if (rn.length) f.push(`landeRennen: ${rn.map(([z, soll]) => `„${z.slice(0, 50)}“ Soll ${soll}`).join(" | ")}`);
    // die Bilanz der Ablage faltet je Gerät Mittel, Rennen, neu gelaufene Glieder (Leser: `/akt` → `landungen`)
    {
        const j = Date.parse("2026-12-06T08:00:00Z");
        const B = landungenFalte([JSON.stringify({ um: j - 1e3, autor: "a", s: 100, neu: 5, inhalt: 20, rennen: 0 }), "kaputt", JSON.stringify({ um: j - 2e3, autor: "b", s: 300, neu: 1, inhalt: 9, rennen: 2 }), JSON.stringify({ um: j - 7 * 3600e3, autor: "alt", s: 999 })].join("\n"), j); // prettier-ignore
        if (!B || B.n !== 2 || B.mittelS !== 200 || B.rennen !== 2 || B.neu !== 6 || B.inhalt !== 29) f.push(`landungenFalte: ${JSON.stringify(B)}`);
    }
    // (lauf1) DAS URTEIL AM BESTAND (scripts/lib/schritt.cjs `landeUrteil`, Fälle und Mutanten im Selbsttest von `schritt`; davor die
    // Halb-Wand am Bestand, platz1): (1) die Mappen des Tags (`mappeK` liest ihre K-Tafel, die letzte Runde ist nachher) — wie viele GRÜN,
    // STUFE, VERWORFEN gewesen wären; (2) die halben Köpfe der Linie binnen 24 h (EIN git-Ruf) — wie viele die Halb-Wand anhielt, die jetzt
    // als STUFE landen (eine offene Zeile mit mehr als 0 % des Wegs), und wie viele nur gleich standen
    {
        const S = require("./schritt.cjs");
        const M = require("./mappe.cjs");
        const n = { GRÜN: 0, STUFE: 0, VERWORFEN: 0, HALT: 0 }; // (platz3) HALT: eine Forderung ohne K-Zeile hält die Landung
        const warum = { schlechter: 0, gleich: 0, ohne: 0 };
        let ohneK = 0;
        const ohneI = [];
        try {
            const o = M.mappeOrdner(root);
            for (const d of fs.readdirSync(o).filter((x) => /-mappe\.html$/.test(x))) {
                // (platz6) mit dem Pflichtenheft der Mappe (`mappeI`): ganz im Soll, aber eine Forderung ohne K-Zeile, ist STUFE, nie GRÜN
                const html = fs.readFileSync(path.join(o, d), "utf8");
                const K = M.mappeK(html);
                const I = M.mappeI(html);
                const u = K && K.length ? S.landeUrteil({ blaetter: { K: { zeilen: K }, ...(I && I.length ? { I: { zeilen: I } } : {}) } }, d.replace(/-mappe\.html$/, ""), "") : null; // prettier-ignore
                if (u && u.ganz && (u.ohneK || []).length) ohneI.push(`${d.replace(/-mappe\.html$/, "")} (${u.ohneK.join(" · ").slice(0, 60)})`);
                if (!u) ohneK++;
                else (n[u.urteil]++, u.urteil === "VERWORFEN" && warum[/schlechter/.test(u.grund) ? "schlechter" : /keine Zahl besser/.test(u.grund) ? "gleich" : "ohne"]++); // prettier-ignore
            }
            console.log(`URTEIL am Bestand der Mappen (${o}): GRÜN ${n.GRÜN} · STUFE ${n.STUFE} · HALT ${n.HALT} · VERWORFEN ${n.VERWORFEN} (schlechter ${warum.schlechter} · gleich ${warum.gleich} · ohne Zahl ${warum.ohne}) · ohne K-Tafel ${ohneK} · Forderung ohne K-Zeile (ganz im Soll → HALT) ${ohneI.length}${ohneI.length ? `: ${ohneI.join(" · ")}` : ""}`); // prettier-ignore
        } catch (e) {
            console.log(`URTEIL am Bestand der Mappen: liest sich nicht (${String((e && e.message) || e).slice(0, 120)})`);
        }
        const out = gitRuf("log", "origin/welt", "--no-merges", "--since=24 hours ago", "-E", "--grep=^HALB [^ ]+: ", "--format=%x01%h%x02%B").stdout || ""; // prettier-ignore
        const H = out.split("\x01").filter(Boolean).map((b) => { const [h, rumpf] = b.split("\x02"); const z = (/^HALB [^\n]*/m.exec(rumpf) || [""])[0]; return { h, blocker: /^BLOCKER\b/m.test(rumpf), weg: [...z.matchAll(/\(Soll [^)]*\) (\d+) % des Wegs/g)].map((m) => Number(m[1])) }; }); // prettier-ignore
        const kOffen = H.filter((k) => k.weg.length);
        const wand = kOffen.filter((k) => !k.blocker);
        console.log(`URTEIL am Bestand der Linie 24 h: ${H.length} halbe Köpfe, ${kOffen.length} mit Soll-Ist außer Soll — die Halb-Wand hätte ${wand.length} angehalten; davon STUFE ${wand.filter((k) => k.weg.some((w) => w > 0)).length} (eine offene Zeile ging Weg), nur gleich in den offenen Zeilen ${wand.filter((k) => !k.weg.some((w) => w > 0)).length} (VERWORFEN, wenn auch keine Zeile im Soll besser wurde)`); // prettier-ignore
    }
    return f;
}

Object.assign(WERKBANK_NAMEN, { landeSelbsttest }); // prettier-ignore
module.exports = { binden: () => { ({ EXISTENZ_DATEIEN, LANDE_TAKT_BRAUCHT, LINIE_REF, STUDIO_GAST, WERKBANK, abnahmeBasis, abnahmeBuchLesen, rotBildAus, landungFehlt, landungFehltZeile, selbstBeleg,abnahmePatch, eigeneZeilen, existenzOhneSperre, frageJeProzess, fs, gastZugAbnahme, gitDa, gitKennung, gitRuf, gitZeile, landeAbnahme, landeBasis, landeBetreff, landeEigen, landeFremd, landeHaupt, landeJsonZurueck, landeMain, linieHolen, landeRennen, landeSchloss, landeSchlossZeile, landeUmzug, landeVoraussetzungen, landungenFalte, namenFehlen, namenLeser, path, raumZugBuchung, raumZugNerv, root, rufe, studioGastIst, studioZugZeile } = WERKBANK_NAMEN); } }; // prettier-ignore
