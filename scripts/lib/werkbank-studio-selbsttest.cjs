"use strict";
// werkbank-studio-selbsttest.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): studioSelbsttest · werkStandSelbsttest · urteilVon · raumUrteilSelbsttest · geraetHierSelbsttest · eErbeNein
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
let { Absage, HERZ_MS, RB_LIB, STUDIO_BOGEN_CODE, STUDIO_GLIED_MS, STUDIO_INSTALL, STUDIO_LAST, STUDIO_NACH_VOR, sonneDerReferenz, sonneDerSeite, sichtDerBuehne, sonnenZeitAusUhr, sonnenZeitNerv, zoneAm, uhrWiderBild, STUDIO_SONNE_DER_REFERENZ, STUDIO_LUECKE_MS, TAUSCH_NAHT, WUNDE_STILL_MS, autorName, fs, gitRuf, jsonLesen, kernVon, klonWert, opt, path, root, rufNeben, seitenTeile, studioDrei, studioGeaendert, studioGelesenNach, studioZugGanz, studioZugWeg, studioBruchKalt, studioLastZeile, studioMassZeile, studioOhneWerk, studioEingepasstOhneWerk, jahrDerReihe, stundeDerReihe, jahrInAdresse, studioSeiteDesWerks, studioPoseZeile, studioSeite, studioSichten, studioTakt, studioWeltAkt, studioWeltPlan, studioWeltZeilen, studioZustand, werkArbeiterEnde, werkBaumEnde, werkbankRuf, wundenZeilen } = WERKBANK_NAMEN; // prettier-ignore

function studioSelbsttest() {
    const f = [];
    const nein = (n) => {
        try {
            studioSeite(n);
            f.push(`studioSeite nahm „${n}“`);
        } catch {}
    };
    ["../garage", "garage/../../x", "", "kein-studio-xyz"].forEach(nein);
    if (studioSeite("garage") !== "worlds/garage/index.html") f.push("studioSeite garage");
    const g = new Map([[path.join(root, "a.js"), 10], [path.join(root, "b.js"), 10], [path.join(root, "weg.js"), 10], [path.join(root, "fehlt.js"), null], [path.join(root, "neu.js"), null]]); // prettier-ignore
    const platte = { "a.js": 10, "b.js": 11, "neu.js": 12 };
    const stand = (d) => {
        if (!(path.basename(d) in platte)) throw new Error("ENOENT");
        return platte[path.basename(d)];
    };
    const ist = studioGeaendert(g, stand).join();
    if (ist !== "b.js,weg.js,neu.js") f.push(`studioGeaendert: ${ist}, Soll b.js,weg.js,neu.js (die geänderte, die verschwundene, die entstandene — nie die gleiche, nie die weiter fehlende)`); // prettier-ignore
    if (studioGeaendert(g, stand, true, () => 7)[0] !== "b.js@11#7") f.push("studioGeaendert mitStand trägt Stand und Größe nicht");
    // EIN SPEICHERN IST EIN EREIGNIS: nach seinem Zug (der Tausch brach, die Seite holte nichts) steht kein Zug mehr an — der Fall der
    // Radeon 9.12. (stamm/koerper-leib.js, fünf Züge an EINEM Speichern); die verschwundene gilt als weg, eine ungelesene bleibt draußen
    for (const mut of [null, "ohne Ereignis"]) {
        const g2 = new Map(g);
        const vor = studioGeaendert(g2, stand, true, () => 7);
        studioGelesenNach(g2, [...vor, "nie.js@99#1"], root, mut);
        const nach = studioGeaendert(g2, stand).join();
        if (!mut && (nach !== "" || g2.has(path.join(root, "nie.js")))) f.push(`studioGelesenNach: nach dem Zug steht noch an „${nach}“, Soll nichts (ein Speichern fährt EINEN Zug)`); // prettier-ignore
        if (mut && nach === "") f.push("studioGelesenNach: die Mutante „ohne Ereignis“ fiel nicht — der Selbsttest sieht die Wiederholung nicht");
    }
    const gm = new Map([[path.join(root, "a.js"), 10]]);
    studioGelesenNach(gm, ["a.js@5#1"]);
    if (gm.get(path.join(root, "a.js")) !== 10) f.push("studioGelesenNach: ein älterer Stand nahm den gelesenen zurück");
    // EIN BUCH DES ZUGS FEHLT (platz5 A41): der Stamm brach am ersten Buch, das zweite stand alt — der Zug nennt es mit Grund; die
    // Mutante (die alte Lesart: jedes gewollte Buch gilt als getauscht) muss fallen
    for (const mut of [false, true]) {
        const ganz = mut ? () => [] : studioZugGanz;
        const halb = ganz(["stamm/a.js", "stamm/b.js"], { getauscht: [{ datei: "stamm/a.js", ns: "AnazhRealm" }], fehler: ["der Stamm — b warf"] }); // prettier-ignore
        const ok = halb.length === 1 && halb[0].datei === "stamm/b.js" && /b warf/.test(halb[0].grund);
        if (!mut && !ok) f.push(`studioZugGanz: der halbe Zug nennt ${JSON.stringify(halb)}, Soll stamm/b.js mit dem Grund der Hülle`);
        if (mut && ok) f.push("studioZugGanz: die Mutante „jedes gewollte Buch getauscht“ fiel nicht — der Selbsttest sieht den halben Zug nicht");
    }
    // EIN STOFF WIRFT IM BILD (platz5 A41): getauscht, aber `B.bild` fing den Wurf — der Weg heißt `stoff`, nie „tausch“; die Mutante
    // (die alte Lesart: getauscht heißt tausch) muss fallen
    for (const mut of [false, true]) {
        const weg = mut ? (t) => (t.getauscht.length ? "tausch" : t.fehler.length ? "brach" : "steht") : studioZugWeg;
        const ok = weg({ getauscht: [{ datei: "stamm/a.js" }], fehler: ["FEHLER STOFF: ein Stoff warf im Bild — x"] }) === "stoff" && weg({ getauscht: [{ datei: "a.js" }], fehler: [] }) === "tausch" && weg({ getauscht: [], fehler: ["y"] }) === "brach"; // prettier-ignore
        if (!mut && !ok) f.push("studioZugWeg: ein Zug, dessen Stoff im Bild warf, heißt nicht `stoff` (oder ein ganzer nicht `tausch`)");
        if (mut && ok) f.push("studioZugWeg: die Mutante „getauscht heißt tausch“ fiel nicht — der Selbsttest sieht den Stoff nicht, der im Bild warf");
    }
    // DER GEBROCHENE TAUSCH LÄDT (platz1 A52): brach heißt kalt mit Datei und Grund; ein Tausch, ein kalter Zug, ein stiller Zug bleiben
    // still — die Mutante (die alte Lesart: brach bleibt ohne Bild) muss fallen
    for (const mut of [false, true]) {
        const bk = mut ? () => [] : studioBruchKalt;
        const b = bk(["gelaende/boden.js"], { getauscht: [], kalt: [], fehler: ["nicht angekommen: __g"] });
        const ok = b.length === 1 && b[0].datei === "gelaende/boden.js" && /^der Tausch brach — nicht angekommen/.test(b[0].grund) && bk([], { getauscht: [], fehler: ["z"] })[0].datei === "-" && !bk(["a.js"], { getauscht: [{ datei: "a.js" }], fehler: ["FEHLER STOFF"] }).length && !bk(["a.js"], { getauscht: [], kalt: [{ datei: "a.js", grund: "x" }], fehler: ["y"] }).length && !bk(["a.js"], { getauscht: [], fehler: [] }).length; // prettier-ignore
        if (!mut && !ok) f.push("studioBruchKalt: ein gebrochener Tausch wird nicht kalt mit Datei und Grund (oder ein Tausch, ein kalter, ein stiller Zug feuert)");
        if (mut && ok) f.push("studioBruchKalt: die Mutante „brach bleibt ohne Bild“ fiel nicht — der Selbsttest sieht den Zug ohne Bild nicht");
    }
    if (studioZugGanz(["a.js"], { getauscht: [{ datei: "a.js" }] }).length || studioZugGanz(["a.js"], { kalt: [{ datei: "a.js" }], getauscht: [] }).length) f.push("studioZugGanz: ein ganzer oder kalter Zug hieß halb"); // prettier-ignore
    // die halb geschriebene Datei: gleicher Stand, andere Größe — die Ruhe beginnt neu, kein Zug
    let h = studioTakt({ abdruck: "", seit: null }, "a@1#0", 1000);
    h = studioTakt(h, "a@1#4096", 1200);
    if (h.zug || h.seit !== 1200) f.push("studioTakt fuhr über eine Datei, deren Größe in der Ruhe wuchs");
    // die Lücke: eine fehlende oder leere Datei fährt erst nach STUDIO_LUECKE_MS
    for (const l of ["a@weg#weg", "b@3#1|a@5#0"]) {
        const x = studioTakt({ abdruck: "", seit: null }, l, 1000);
        if (studioTakt(x, l, 1300).zug) f.push(`studioTakt fuhr in der Lücke ${l} nach 300 ms`);
        if (!studioTakt(x, l, 1000 + STUDIO_LUECKE_MS).zug) f.push(`studioTakt fuhr nach der Lücke ${l} nicht`);
    }
    if (!studioTakt(studioTakt({ abdruck: "", seit: null }, "a@5#10", 1000), "a@5#10", 1200).zug) f.push("studioTakt: eine volle Datei wartet auf die Lücke");
    // der Impuls: welche Bücher gehen, welche nur auf Zuruf, welche nie
    // ein Kern des Bodens geht wie jeder Kern: ob er am Ort ankäme, urteilt die Probe über die Änderung (`kernUrteil`), nie die Zeile
    const K = { manifest: [{ id: "koerper", scripts: ["koerper-core.js"] }, { id: "gelaende", scripts: ["gelaende-core.js"] }], wurzel: ["welt-licht.js"], kalt: ["stamm/dirigent-kern.js"], seite: ["worlds/huelle/huelle.js", "welt.css"], teil: seitenTeile("HEAD", fs.readFileSync(path.join(root, TAUSCH_NAHT), "utf8")) }; // prettier-ignore
    const p = studioWeltPlan(["koerper-core.js", "stamm/bauen.js", "welt-licht.js", "gelaende-core.js", "stamm/dirigent-kern.js", "worlds/huelle/huelle.js", "klang-motor.worklet.js", "welt.css", "worlds/portale/index.html", "worlds/portale/x.js", "scripts/x.cjs"], K); // prettier-ignore
    if (p.geht.join() !== "koerper-core.js,stamm/bauen.js,welt-licht.js,gelaende-core.js,worlds/huelle/huelle.js,klang-motor.worklet.js") f.push(`studioWeltPlan geht: ${p.geht.join()}`); // prettier-ignore
    if (p.zuruf.map((x) => `${x.d}:${x.kalt}`).join() !== "stamm/dirigent-kern.js:true,welt.css:true") f.push(`studioWeltPlan zuruf: ${JSON.stringify(p.zuruf)}`); // prettier-ignore
    if (p.ohne.join() !== "worlds/portale/index.html,worlds/portale/x.js,scripts/x.cjs") f.push(`studioWeltPlan ohne: ${p.ohne.join()}`);
    // (platz8, A159) die Seite eines Entwurfs tauscht heiß aus der Regel der Naht — ihr Bild, ihre Unterseite nicht
    if (!K.teil.some((re) => re.test("artifacts/entwurf/fluss/index.html")) || K.teil.some((re) => re.test("artifacts/entwurf/fluss/bild.jpg") || re.test("artifacts/entwurf/fluss/akt1.html"))) f.push("seitenTeile: die Seite eines Entwurfs ist kein heißer Teil der Naht"); // prettier-ignore
    // (platz8, A159) DER NERV DER SEITEN: provoziert (fluss Ist ≠ Soll) feuert er mit Seite, Soll, Ist; gleich schweigt er; die Mutante „Linie blind“ schweigt immer
    {
        const N = WERKBANK_NAMEN, welt = [["fluss", "ffa9e8a4d589"], ["moos", "aaaaaaaaaaaa"]], soll = (g) => ({ fluss: "e28bf273e28d", moos: "aaaaaaaaaaaa" })[g]; // prettier-ignore
        const n = N.entwurfLinieNerv(welt, soll), z = N.entwurfLinieZeile(n, "ddf0243ad3ab"); // prettier-ignore
        if (n.length !== 1 || !/fluss Soll e28bf273e28d Ist ffa9e8a4d589/.test(z || "")) f.push(`entwurfLinieNerv feuert nicht: ${z}`);
        if (N.entwurfLinieNerv([["fluss", "e28bf273e28d"]], soll).length || N.entwurfLinieZeile([], "x") !== null) f.push("entwurfLinieNerv: gleiche Seite feuert");
        if (N.entwurfLinieNerv(welt, soll, "Linie blind").length) f.push("entwurfLinieNerv: die Mutante blieb nicht still");
        // die verpassten Seiten (:4496 16.12.: vulkanausbruch-b bda7fe1bec74 gegen 57e85ba7ddef, der Unterschied der Köpfe leer): die
        // Folge holt sie nach; ein Macher-Tausch hält, solange die Linie die Seite seit seinem Kopf nicht änderte
        const kenn = (d, k) => ({ alt: "b1", neu: "b2", ziel: "b2" })[k];
        const vb = [{ seite: "vulkanausbruch-b", soll: "57e85ba7ddef", ist: "bda7fe1bec74", von: "laden" }];
        if (N.entwurfVerpasst(vb, kenn, "ziel").join() !== "artifacts/entwurf/vulkanausbruch-b/index.html") f.push("entwurfVerpasst: die verpasste Seite fehlt im Plan"); // prettier-ignore
        if (N.entwurfVerpasst([{ ...vb[0], von: "platz2", vonKopf: "neu" }], kenn, "ziel").length) f.push("entwurfVerpasst: der Tausch eines Machers am Stand der Linie wird überschrieben"); // prettier-ignore
        if (N.entwurfVerpasst([{ ...vb[0], von: "platz2", vonKopf: "alt" }], kenn, "ziel").length !== 1) f.push("entwurfVerpasst: ein Macher-Tausch hält eine neuere Linie auf"); // prettier-ignore
        if (N.entwurfVerpasst([{ seite: "?", fehler: "x" }], kenn, "ziel").length) f.push("entwurfVerpasst: eine Fehlzeile tauscht");
    }
    if (studioWeltAkt("stimme") !== null || studioWeltAkt("eval return r._weltOffen()").last.code !== "return r._weltOffen()") f.push("studioWeltAkt stimme/eval");
    if (studioWeltAkt("bild 1 2 3 4 5 6", "w.png").last.lz !== 6 || studioWeltAkt("bild 1 2 3 4 5 6", "w.png").last.datei !== "w.png") f.push("studioWeltAkt bild");
    for (const w of ["bild 1 2 3", "eval", "schau", ""]) {
        try {
            studioWeltAkt(w, "w.png");
            f.push(`studioWeltAkt nahm „${w}“`);
        } catch {}
    }
    // die Zeilen der Welt: eine NEUE Bruch-Zeile ist ROT, eine stehende nicht; ein Kipp → ROT ist rot
    const W = studioWeltZeilen({ kopf: "abc", tausch: ["koerper 120"], zurueck: ["koerper"], probeMs: 900, vorher: { ms: 12, bruch: ["alt"], t: 5, sprossen: [["a#1", ""]] }, nachher: { ms: 13, bruch: ["alt", "neu"], bruchSeit: [1, 9], t: 9, sprossen: [["a#1", "dc"]] }, innen: { ergebnis: { chunks: 0 } } }, "eval", 4496); // prettier-ignore
    if (!W.rot || !W.zeilen.some((z) => z.rot && /Bruch-Buch: neu/.test(z.text)) || W.zeilen.some((z) => /Bruch-Buch: alt/.test(z.text)) || !W.zeilen.some((z) => z.rot && /SPROSSE a#1: GRÜN → ROT/.test(z.text))) f.push(`studioWeltZeilen: ${JSON.stringify(W.zeilen)}`); // prettier-ignore
    if (studioWeltZeilen({ kopf: "abc", probeMs: 1, vorher: { ms: 1, bruch: [] }, nachher: { ms: 1, bruch: [] }, innen: { ergebnis: 1 } }, "eval", 4496).rot) f.push("studioWeltZeilen: eine stille Welt ROT"); // prettier-ignore
    // (platz9, A21a) die Reihe ohne Werk verweigert: provoziert (--nach ohne Werk) laut, mit Werk oder ohne --nach still
    if (!/^VERWEIGERT: Werk der Reihe unbekannt/.test(studioOhneWerk("return 1", { werk: null, unbekannt: "Werk der Reihe unbekannt — x" }) || "") || studioOhneWerk("x", { werk: "feuer a Same 1" }) !== null || studioOhneWerk(null, { werk: null, unbekannt: "y" }) !== null) f.push("studioOhneWerk verweigert nicht oder ohne Grund"); // prettier-ignore
    // (platz5, C51) die eingepasste Reihe ohne Werk des Rufers verweigert: provoziert (Wahl Vorgabe, eine Referenz) laut; mit Werk, gereicht, `--nach` oder ohne Referenz still
    if (!/^VERWEIGERT eingepasst/.test(studioEingepasstOhneWerk({ werk: null, query: "", worte: [] }, ["a.jpg"]) || "") || studioEingepasstOhneWerk({ werk: "boden moos Same 1" }, ["a.jpg"]) !== null || studioEingepasstOhneWerk({ werk: null, gereicht: { preset: "x" } }, ["a.jpg"]) !== null || studioEingepasstOhneWerk({ werk: null, nach: { kind: "boden" } }, ["a.jpg"]) !== null || studioEingepasstOhneWerk({ werk: null }, []) !== null) f.push("studioEingepasstOhneWerk verweigert nicht oder ohne Grund"); // prettier-ignore
    if (!/Werk der Reihe unbekannt/.test(studioLastZeile({ werk: null, unbekannt: "Werk der Reihe unbekannt — x" }))) f.push("studioLastZeile nennt das unbekannte Werk nicht");
    // (platz5, C51) das Jahr der Reihe: Wort vor Aufnahme-Tag vor Hochsommer; die Adresse trägt es einmal; die Seite rahmt __g
    {
        const jd = jahrDerReihe(null, ["", "002_x.jpg;u;l;w;aufgenommen 2013-10-05 Forest of Dean"]).jahr;
        let bricht = false;
        let uBricht = false;
    try { stundeDerReihe(1.5, null, null); } catch (e) { uBricht = true; } // prettier-ignore
    const su = [stundeDerReihe(0.3, { el: 42 }, 0.4).uhr, stundeDerReihe(null, { el: 42 }, 0.4).uhr, stundeDerReihe(null, { el: null }, 0.4).uhr, stundeDerReihe(null, { el: 42 }, null).uhr]; // prettier-ignore
    if (su.join() !== "0.3,0.4,0.5,0.5" || !uBricht) f.push(`stundeDerReihe: Rufer → Sonne der Referenz → Mittag ergab ${su.join()} statt 0.3,0.4,0.5,0.5, oder --uhr 1,5 nicht verweigert`); // prettier-ignore
    // (werkzeug2, A26) die Sonne der Referenz: die sichere Hand gilt, die geschätzte Pose nie — dann Ort und Tag der INDEX-Zeile
    {
        const moos = ["002_x.jpg;u;l;w;aufgenommen 2013-10-05 Ort 51.7887 N 2.5654 W"];
        const a = sonneDerReferenz({ el: 40 }, moos), b = sonneDerReferenz({ el: 4, unsicher: true }, moos); // prettier-ignore
        const c = sonneDerReferenz({ el: 4, unsicher: true }, ["aufgenommen 2013-10-05"]), d = sonneDerReferenz(null, ["aufgenommen 2013-10-05 14:30 Ort 33,5 S"]); // prettier-ignore
        const ist = [a.el, b.ort && b.ort.breite, b.ort && b.ort.uhr, b.ort && b.ort.jahr, !!c.fehlt && /Ort/.test(c.fehlt), d.ort && d.ort.breite, d.ort && d.ort.uhr].join(); // prettier-ignore
        if (ist !== "40,51.7887,,0.5407,true,-33.5,0.6042") f.push(`sonneDerReferenz: Hand → Ort/Tag → Grund ergab ${ist} statt 40,51.7887,,0.5407,true,-33.5,0.6042`); // prettier-ignore
        // (A26) die Kamera-Uhr ist Zonenzeit: Meteor 002 (Arizona, MST ohne Sommerzeit) 12:41 → wahr 12:10 (NOAA), Tswaing UTC+2,
        // Berlin im Juli MESZ, Arizona-Nachbar Utah mit MDT; der Nerv schweigt dort und feuert an einer Zone, die 5 h neben der Sonne läge
        const m = sonneDerReferenz(null, ["002;u;aufgenommen 2007-03-25 12:41 Ort 35.0280 N 111.0237 W"]);
        const z = [zoneAm(35.03, -111.02, 2007, 3, 25), zoneAm(37.1, -111.5, 2007, 3, 25), zoneAm(52.5, 13.4, 2020, 7, 1), zoneAm(-25.4, 28.08, 2014, 7, 19), zoneAm(40.7, -74, 2006, 3, 25)].map((x) => x.zone + x.sommer).join(); // prettier-ignore
        // (werkzeug2, A26 c2) wo die nautische Zone ≥ 30 min irrt: Wolfe Creek, Lonar, Sydney im Januar, Adelaide im Juli, Kathmandu, Seoul, Lhasa
        const z2 = [zoneAm(-19.17, 127.8, 2017, 4, 27), zoneAm(19.97, 76.51, 2011, 8, 14), zoneAm(-33.9, 151.2, 2015, 1, 10), zoneAm(-34.9, 138.6, 2015, 7, 1), zoneAm(27.7, 85.3, 2015, 5, 1), zoneAm(37.5, 127, 2015, 5, 1), zoneAm(29.65, 91.1, 2015, 5, 1)].map((x) => x.zone + x.sommer).join(); // prettier-ignore
        const kU = [uhrWiderBild(-30, 62), uhrWiderBild(-30, 12), uhrWiderBild(2.6, 62), uhrWiderBild(-30, null)].map((x) => (x ? 1 : 0)).join(""); // prettier-ignore
        const jS = sonneDerReferenz(null, ["aufgenommen 2017-04-27 17:18 Ort 19.1717 S 127.7956 E"]).ort.jahr;
        if (!(jS > 0.58 && jS < 0.61)) f.push(`sonneDerReferenz: Wolfe Creek 27.4. (Süden) trägt Phase ${jS} statt ≈ 0,59 (Herbst des Südens, δ +13,8°)`); // prettier-ignore
        // (platz1 C8) die Sonne der Seite eines Entwurfs: Bühne mit Kamera, Licht ohne Kamera (aufzug), Himmel 12 lx (vulkan) → −4,4°, nichts → Grund
        const sD = [sonneDerSeite({ gegenstand: "a", sicht: { licht: { el: 67.5 } } }, ""), sonneDerSeite({ gegenstand: "b", sicht: null, zahlen: { sonne: { hoehe: 31 } } }, ""), sonneDerSeite({ gegenstand: "vulkan" }, "{ name: 'himmel_lux', einheit: 'lx', wert: 12, haengt: 'Tageszeit' }"), sonneDerSeite({ gegenstand: "c" }, ""), sonneDerSeite({ gegenstand: "f" }, "const W0 = { sunEl: 12, sunAz: 68 };"), sonneDerSeite({ gegenstand: "m" }, "['sonneHoehe', 0, 90, 'Grad', 2.4],")].map((x) => (x.fehlt ? "F" : x.el)).join(); // prettier-ignore
        const sB = [sichtDerBuehne({ ort: [0.5, 0.34, 1.42], ziel: [-0.04, 0.07, -0.2], fov: 30 }), sichtDerBuehne({ ort: [0, 1, 0], ziel: [0, 1, 0], fov: 30 }), sichtDerBuehne({ ort: [0, 1, 5], fov: 30 })].map((s) => (s ? `${s.az}/${s.el}/${s.abstand.toFixed(2)}/${s.einheit}` : "-")).join(); // prettier-ignore
        if (sB !== "18.4/9/1.73/1,-,-") f.push(`sichtDerBuehne: Kamera der Vulkan-Bühne, Ort = Ziel, ohne Ziel ergab ${sB} statt 18.4/9/1.73/1,-,-`); // prettier-ignore
        if (sD !== "67.5,31,-4.4,F,12,2.4") f.push(`sonneDerSeite: Bühne, Licht ohne Kamera, Himmel 12 lx, nichts, Regler zweimal ergab ${sD} statt 67.5,31,-4.4,F,12,2.4`); // prettier-ignore
        if (kU !== "1000") f.push(`uhrWiderBild: Nacht+taghell feuert, Nacht+dunkel, Tag+taghell, ohne Helle still — ${kU} statt 1000`);
        if (z2 !== "8,5.5,11,9.5,5.75,9,8") f.push(`zoneAm: Wolfe Creek, Lonar, Sydney, Adelaide, Kathmandu, Seoul, Lhasa ${z2} statt 8,5.5,11,9.5,5.75,9,8`); // prettier-ignore
        const wahr = sonnenZeitAusUhr(2007, 3, 25, 12 + 41 / 60, 35.028, -111.0237).uhr;
        const ner = [sonnenZeitNerv(12 + 41 / 60, wahr), !!sonnenZeitNerv(12, 12 / 24 + 5 / 24), sonnenZeitNerv(23.5, 0.5 / 24)].map(String).join(); // prettier-ignore
        if (!m.ort || Math.abs(m.ort.uhr - 0.5072) > 0.0007 || m.nerv || z !== "-7,-6,2,2,-5" || ner !== "null,true,null") f.push(`sonnenZeitAusUhr: Meteor 002 wahr ${m.ort && m.ort.uhr} statt 0,5072 ±1 min, Zonen ${z} statt -7,-6,2,2,-5, Nerv ${ner} statt null,true,null`); // prettier-ignore
    }
    // DER GUSS DER BÜHNE (C61): ein Werk, das die Bühne gießt (userData.werk), wird ohne `window.__g` das Werk der Reihe — ein Kern-Werk nie
    {
        const fenster = globalThis.window, nach = { kind: "wasser", preset: "see", seed: 1 }; // prettier-ignore
        const see = { isMesh: true, geometry: { index: null, attributes: { position: { count: 6 } } }, userData: { werk: nach }, traverse(fn) { fn(this); } }; // prettier-ignore
        const buehnen = [{ szene: { userData: {}, traverse(fn) { fn(this); see.traverse(fn); } } }]; // prettier-ignore
        try {
            globalThis.window = { __studio: { buehnen } };
            const r = STUDIO_LAST({ reihe: true, nach });
            if (globalThis.window.__g !== see || !r || !r.stufen || r.stufen[0].tris !== 2) f.push(`STUDIO_LAST: das Werk der Bühne (wasser see) wurde nicht window.__g — ${JSON.stringify(r)}`); // prettier-ignore
            globalThis.window = { __studio: { buehnen }, __wasserCore: { PARAMS_BY_KIND: { wasser: {} }, buildInstance: () => ({ traverse() {} }) } }; // prettier-ignore
            STUDIO_LAST({ reihe: true, nach });
            if (globalThis.window.__g !== undefined) f.push("STUDIO_LAST: ein Kern-Werk legte den Guss der Bühne als window.__g"); // prettier-ignore
            // (werkzeug2) DAS DELTA DER SZENE: (a) ein ungezeichnetes neues Werk ersetzt ein altes window.__g, (b) die gezeichnete neue
            // Wurzel schlägt die größere ungezeichnete (Krater: Gruppe vor Umland), (c) nichts Neues → die Reihe verweigert beim Namen
            const knoten = (name, kinder = [], ecken = 0, werk = null) => { const o = { name, type: "Group", isObject3D: true, userData: werk ? { werk } : {}, children: [], parent: null, traverse(fn) { fn(o); for (const k of o.children) k.traverse(fn); } }; if (ecken) Object.assign(o, { isMesh: true, geometry: { index: null, attributes: { position: { count: ecken } } } }); for (const k of kinder) (k.parent = o), o.children.push(k); return o; }; // prettier-ignore
            const dazu = (szene, k) => ((k.parent = szene), szene.children.push(k), k);
            const fall = (alt, neu, nach) => { const szene = knoten("szene", [knoten("alt", [], 30)]); globalThis.window = { __studio: { buehnen: [{ szene }] }, __g: alt }; STUDIO_NACH_VOR(); const n = neu.map((k) => dazu(szene, k)); return { r: STUDIO_LAST({ reihe: true, nach, studio: "gelaende" }), n }; }; // prettier-ignore
            const altG = knoten("alt-g", [], 3, { kind: "alt", preset: "x", seed: 1 });
            const a = fall(altG, [knoten("krater-griff", [knoten("napf", [], 9)])], undefined);
            if (globalThis.window.__g !== a.n[0] || !a.r || a.r.werk !== "gelaende krater-griff Same ?" || a.r.stufen[0].tris !== 3) f.push(`STUDIO_LAST Delta (a): das ungezeichnete neue Werk wurde nicht das Werk der Reihe — ${JSON.stringify(a.r)}`); // prettier-ignore
            const b = fall(null, [knoten("umland", [], 600), knoten("gruppe", [knoten("napf", [], 9)], 0, { kind: "gelaende", preset: "krater" })], undefined); // prettier-ignore
            if (globalThis.window.__g !== b.n[1] || !b.r || b.r.werk !== "gelaende krater Same ?") f.push(`STUDIO_LAST Delta (b): die gezeichnete Wurzel verlor gegen das Umland — ${JSON.stringify(b.r)}`); // prettier-ignore
            const c = fall(knoten("alt-ohne", [], 3), [], undefined);
            if (!c.r || c.r.werk !== null || !studioOhneWerk("__x.lege()", c.r)) f.push(`STUDIO_LAST Delta (c): ohne Neues verweigerte die Reihe nicht — ${JSON.stringify(c.r)}`); // prettier-ignore
        } finally {
            if (fenster === undefined) delete globalThis.window;
            else globalThis.window = fenster;
        }
    }
    try { jahrDerReihe("matsch", []); } catch (e) { bricht = true; } // prettier-ignore
        if (Math.abs(jd - 0.54) > 0.01 || jahrDerReihe("winter", ["aufgenommen 2013-10-05"]).jahr !== 0.875 || jahrDerReihe("0,2", []).jahr !== 0.2 || jahrDerReihe(null, ["x"]).jahr !== 0.375 || !bricht) f.push(`jahrDerReihe: Phase des 5.10. ${jd} statt 0,54 ±0,01, oder Wort/Vorgabe/Verweigerung falsch`); // prettier-ignore
        if (jahrInAdresse("uhr=0.5", 0.54) !== "uhr=0.5&jahr=0.54" || jahrInAdresse("jahr=0.1", 0.54) !== "jahr=0.1" || jahrInAdresse("", null) !== "") f.push("jahrInAdresse legt das Jahr nicht genau einmal in die Adresse"); // prettier-ignore
        try { new Function(`return ${studioSeiteDesWerks(50)}`); } catch (e) { f.push(`studioSeiteDesWerks: kein gültiger Code — ${e.message}`); } // prettier-ignore
    }
    // der Takt: eine Änderung fährt erst nach der Ruhe EINEN Zug; ändert sie sich in der Ruhe, beginnt die Ruhe neu; nichts geändert = nichts
    let t = studioTakt({ abdruck: "", seit: null }, "a@1", 1000);
    if (t.zug) f.push("studioTakt fuhr ohne Ruhe");
    t = studioTakt(t, "a@1|b@2", 1100);
    if (t.zug || t.seit !== 1100) f.push("studioTakt: eine zweite Datei in der Ruhe beginnt die Ruhe nicht neu");
    if (!studioTakt(t, "a@1|b@2", 1250).zug) f.push("studioTakt fuhr nach 150 ms Ruhe nicht");
    if (studioTakt(t, "", 5000).zug) f.push("studioTakt fuhr ohne Änderung");
    // die Sichten und das Maß
    const s = studioSichten("frontal=0,1.10,0.55>0,1.10,0;profil=0.55,1.1,0.02>0,1.1,0.02");
    if (s.length !== 2 || s[1].name !== "profil" || s[0].ort.join() !== "0,1.1,0.55") f.push(`studioSichten: ${JSON.stringify(s)}`);
    try {
        studioSichten("frontal=0,1,0");
        f.push("studioSichten nahm eine Sicht ohne Ziel");
    } catch {}
    const mz = studioMassZeile({ nase: { wert: 52, band: [45, 50] }, kinn: 3 }, { nase: { wert: 50 }, kinn: 3 });
    if (!mz.rot || !/nase 52 \(\+2\) \[45…50\] ROT/.test(mz.zeile) || /kinn 3 \(/.test(mz.zeile)) f.push(`studioMassZeile: ${mz.zeile}`);
    if (studioMassZeile({ nase: { wert: 47, band: [45, 50] } }).rot) f.push("studioMassZeile: im Band ROT");
    // pose und Zeile
    if (studioDrei("0,-0.6,5.5", "x").join() !== "0,-0.6,5.5") f.push("studioDrei las 0,-0.6,5.5 nicht");
    for (const w of ["1,2", "1,2,x", "", "1,2,3,4"]) {
        try {
            studioDrei(w, "--kamera");
            f.push(`studioDrei nahm „${w}“`);
        } catch {}
    }
    const pz = studioPoseZeile({ ort: [0, 0.7, 6], ziel: [0, 0.6, 0], fov: 34, gesetzt: true });
    if (pz !== "Pose gesetzt 0,0.7,6 → Ziel 0,0.6,0 fov 34") f.push(`studioPoseZeile gesetzt: ${pz}`);
    if (!/Blick .* Sicht Seite$/.test(studioPoseZeile({ ort: [1, 2, 3], blick: [0, 0, -1], fov: 34, sicht: "Seite" }))) f.push("studioPoseZeile nennt Blick und Sicht nicht");
    if (studioPoseZeile(null) !== "Pose unbekannt") f.push("studioPoseZeile ohne Pose");
    // der Zustand eines Slaves: die Leiche (Protokoll „schließt“, Tür lebt) und das hängende Glied sind TOT, die Suche nicht
    const lebend = { verbindung: { steht: true, seitS: 9, grund: null }, glied: null };
    if (studioZustand(lebend, "2026-12-06T09:06:14.107Z Zug 9 (Änderung) in 48009 ms").tot) f.push("studioZustand: ein arbeitender Halter heißt TOT");
    if (!studioZustand({}, "2026-12-06T09:06:22.271Z schließt: der Browser der Hauptwerkbank schloss die Verbindung").tot) f.push("studioZustand: die Leiche (schließt, Tür lebt) heißt nicht TOT"); // prettier-ignore
    if (!studioZustand({ ...lebend, glied: { was: "reihe", seitS: STUDIO_GLIED_MS / 1000 + 1 } }, null).tot) f.push("studioZustand: das hängende Glied heißt nicht TOT");
    const sucht = studioZustand({ verbindung: { steht: false, seitS: 4, grund: "der Browser schloss" } }, null);
    if (sucht.tot || !/^SUCHT .*der Browser schloss/.test(sucht.text)) f.push(`studioZustand: die Suche — ${JSON.stringify(sucht)}`);
    // der Bogen und der Haken lassen sich lesen (sie laufen in der Seite)
    try {
        new Function(`return ${STUDIO_BOGEN_CODE()}`)();
        new Function(`return (${STUDIO_INSTALL})`)();
    } catch (e) {
        f.push(`der Code der Seite lässt sich nicht lesen: ${e.message}`);
    }
    // der Referenz-Bogen (werk17): ΔE00, Umriss, Deckung, das Maß beim Namen
    f.push(...RB_LIB().selbsttest().map((x) => `Referenz-Bogen: ${x}`));
    // (A25) die Wahl des Studio-Geräts: zwei Wahlen nach Last, --geraet zwingt, die Tür eines Halters bleibt, keine Welt-Tür gerufen
    f.push(...WERKBANK_NAMEN.studioGeraetWahlSelbsttest());
    // (A136) das Werk der Zeile am Griff: fremde Wahl und die Wolf-Reihe an Werk zerfall sind eine Absage, das Werk selbst nicht
    f.push(...WERKBANK_NAMEN.werkDerZeileSelbsttest());
    // (A134) die Maske reist als Zweiton: Byte für Byte zurück, Nerv still ohne Bruch, Mutante „ein Pixel verloren“ feuert
    f.push(...WERKBANK_NAMEN.maskeFrachtSelbsttest());
    return f;
}

// ═══ DAS HAUPTBUCH DER WERKSTATT (werk 6, 5.12.; Schöpfer: „siehst du auf jedem gerät, über die p2p verbindung, in der werkstatt,
// welche bücher ausgecheckt? … die mastersitzung (welche worker in dieser arbeiten) und die slavesitzungen und ihre worker?“) ═══
// Die TATSACHE statt der Erklärung im Plan-Blatt des Koordinators: welche Bücher ein Macher offen hält, steht in seinem Baum — die Dateien, die er gegen
// die Linie änderte (`git diff --name-only <Basis>`, Basis = merge-base HEAD origin/welt, dazu die unverfolgten), abgebildet auf
// Bücher (`buchVon`: der Kern des Manifests wie im Tausch, das Studio `worlds/<name>`, sonst die Datei). EIN Wächter je Gerät
// (`buch --wache`, abgelöst vom Rufer wie der Halter des Studios) liest die Bäume, die in der letzten Stunde arbeiteten, und sendet
// den Stand des Geräts als `werk-stand` in den Raum der Werkstatt (stamm/netz-p2p.js `_p2pMsgWerkStand`, dort steht der Vertrag
// `state.werkstatt.buch`): bei jeder Änderung (Datei-Ereignis im Baum, WERK.ruheMs Ruhe), beim Beitritt eines Teilnehmers und als
// Erneuerung alle WERK.erneuernMs; die Liste der Bäume gleicht er alle WERK.abgleichMs ab (nur `stat`). `buch` liest das Hauptbuch
// der lebenden Welt (`/lesen`, ohne die Tür) als Tabelle. Die Rolle: `meister` ist das Gerät, an dem der Signal-Dienst des Raums steht
// Bänder: eine Stunde ohne Tausch ist Rückfall (CLAUDE.md, der Betrieb) → ein Baum ohne Regung seit WERK.arbeitMs ist kein Arbeiter;
// Yjs awareness (y-protocols): Erneuerung nach outdatedTimeout/2 = 15 s
const WERK = Object.freeze({ raum: "werkstatt", pv: 1, arbeitMs: 3600e3, erneuernMs: 15e3, ruheMs: 300, abgleichMs: 60e3, groesse: 60000, vorschauB: 36864, eigenMs: 6 * 3600e3, stillMs: HERZ_MS, landeMs: 5 * 60000, schwarz: { luma: 40, anteil: 0.92 } }); // prettier-ignore
// DIE SEITE IM RAUM, gelesen im Abgleich des Wächters (ein JS-Ausdruck im Lese-Akt `werk-welt`, `r` ist die Welt): ihr Sockel
// (`_werkRaum`, stamm/netz-p2p.js `_werkRaumAuf`), ihr Wunsch im Profil (localStorage `anazh.werkstatt.raum`) und ihr Buch
const RAUM_SEITE = `(() => { const R = r._werkRaum, B = r.state.werkstatt && r.state.werkstatt.buch; let wunsch = null; try { wunsch = localStorage.getItem("anazh.werkstatt.raum"); } catch {} return { traegt: typeof r._werkRaumAuf === "function", sockel: !!R && !R.zu, peerId: R ? R.peerId : null, url: R ? R.url : null, offen: !!(B && B.raum && B.raum.offen), fehler: (B && B.raum && B.raum.fehler) || null, wunsch, buch: !!B }; })()`; // prettier-ignore
// DAS URTEIL ÜBER DEN RAUM DER SEITE (rein; fluss 24): null = sie hält ihn (oder es ist nichts zu urteilen); `{ neu: true, text }` =
// sie hält ihn NICHT und der Wächter tritt für sie bei; `{ neu: false, text }` = ihr Sockel ringt selbst (er heilt mit seiner Formel).
// `imRaum` sind die Teilnehmer, die der Dienst DIESEM Wächter nannte (null, solange er selbst nicht im Raum steht) — steht ihr
// Teilnehmer darin, hält sie den Raum am selben Dienst, gleich unter welcher Adresse sie ihn ruft
function raumUrteil(seite, imRaum, { tuer, broker } = {}) {
    if (!seite || typeof seite !== "object" || seite.traegt === false) return null; // keine Welt, oder eine Welt ohne Raum-Griff
    const wer = `die Seite der Tür :${tuer}`;
    if (seite.sockel && seite.peerId && imRaum && imRaum.has(seite.peerId)) return null;
    if (!seite.sockel) return { neu: true, text: `${wer} hielt keinen Raum (${seite.wunsch ? `Wunsch ${seite.wunsch} ohne Sockel` : "kein Wunsch im Profil"})` }; // prettier-ignore
    if (seite.offen && imRaum) return { neu: true, text: `${wer} hielt den Sockel ${seite.url}, doch der Dienst an ${broker} kennt ihren Teilnehmer ${seite.peerId} nicht` }; // prettier-ignore
    if (!seite.offen && seite.fehler) return { neu: false, text: `${wer}: Sockel zu (${seite.fehler}) — er tritt mit seiner Formel neu bei` }; // prettier-ignore
    return null; // offen ohne eigenen Raum-Blick, oder der Sockel öffnet gerade
}
// DIE LINSE DES UNBEKANNTEN GERÄTS (werkbank1, Koordinator 6.12. 19:20): `_werkstattBuch` aus der Quelle des Stamms (vm, ohne Browser)
// — ein Slave ohne `hier` zeigt KEINE fremde Kachel und sagt „Gerät unbekannt“, mit `hier` nur sein Gerät, der Meister alles.
// Mutante (die Quelle vor dem Schnitt: `nurEigen = !hierMeister && !!hier`) → die fremden Kacheln stehen = ROT
function geraetHierSelbsttest(mutante = false) {
    const f = [];
    let quelle = fs.readFileSync(path.join(root, "stamm", "werkstatt-hud.js"), "utf8");
    if (mutante) quelle = quelle.replace("const nurEigen = !hierMeister;", "const nurEigen = !hierMeister && !!hier;");
    const K = require("vm").runInNewContext(`${quelle}\n;AnazhRealm_werkstatt_hud`, { AnazhRealm: {}, _stammZonen: () => {}, Object, JSON, Math, Number, Set, Map, String, Array }); // prettier-ignore
    const roh = (url) => ({ jetzt: 1e6, raum: { url }, konflikte: [], geraete: { "DESKTOP-23QVBVH": { rolle: "slave", gehoert: 1e6, arbeiter: [] }, MiguellD: { rolle: "meister", gehoert: 1e6, arbeiter: [] }, "LAPTOP-4BN3RL0L": { rolle: "slave", gehoert: 1e6, arbeiter: [] } } }); // prettier-ignore
    const welt = (hier, url) => ({ state: { werkstatt: { buch: {}, hier } }, _werkBuchLesen: () => roh(url), _werkBlatt: () => null, _t: (k) => k });
    const lies = (hier, url) => {
        const w = welt(hier, url);
        const B = K.prototype._werkstattBuch.call(w);
        return { namen: B.geraete.map((g) => g.name).join(), zeile: K.prototype._werkstattRaumTot.call(w, B) };
    };
    const slaveOhne = lies(null, "ws://192.168.1.122:4313");
    const slaveMit = lies("DESKTOP-23QVBVH", "ws://192.168.1.122:4313");
    const meister = lies(null, "ws://127.0.0.1:4313");
    if (slaveOhne.namen || slaveOhne.zeile !== "ui.werkstatt-geraet-unbekannt") f.push(`Slave ohne hier zeigt ${slaveOhne.namen || "keine Kachel"}, Zeile ${slaveOhne.zeile} (Soll: keine fremde Kachel, „Gerät unbekannt“)`); // prettier-ignore
    if (slaveMit.namen !== "DESKTOP-23QVBVH" || slaveMit.zeile) f.push(`Slave mit hier zeigt ${slaveMit.namen} (Soll: nur DESKTOP-23QVBVH)`);
    if (meister.namen.split(",").length !== 3 || meister.zeile) f.push(`der Meister zeigt ${meister.namen} (Soll: alle drei)`);
    return f;
}
// DIE ÜBERGABE DER WACHE AN DER SEITE (tuer8): `_p2pMsgWerkStand` und der Nerv `werkKachelnStetig` aus der Quelle des Stamms (vm, ohne Browser)
// — (a) der Stand eines älteren Wächters (seit 100) ersetzt den eines jüngeren (seit 200) nie, (b) ein leerer Stand ohne Ende der Macher
// lässt den Nerv feuern (der Verlierer zweier Starts, 22:13:04), (c) die gelandeten Macher im Stand (`beendet`) und ein voller Stand
// schweigen, (d) ein leerer Stand ohne vollen Blick (ein Wächter älteren Codes) sperrt den lebenden nie. Mutante `generation` (ohne die
// Regel der Generation) → (a) ROT, Mutante `taub` (der Nerv sagt nie) → (b) ROT
function werkStandSelbsttest(mutante = null) {
    const f = [];
    let quelle = fs.readFileSync(path.join(root, "stamm", "netz-p2p.js"), "utf8");
    if (mutante === "generation") quelle = quelle.replace("S.seit < vorher.seit) return false;", "false) return false;");
    if (mutante === "taub") quelle = quelle.replace("if (a.some((x) => ende.has(x.name))) return null;", "return null;");
    if (mutante === "sieb") quelle = quelle.replace("/^[ABC]\\d{1,4}[a-z]?$/.test(x.id)", "/^[ABC]\\d{1,2}$/.test(x.id)");
    if (mutante === "zug") quelle = quelle.replace("if (ist !== x.sha) return", "if (false) return");
    const A = {};
    const K = require("vm").runInNewContext(`${quelle}\n;AnazhRealm_netz_p2p`, { AnazhRealm: A, _stammZonen: () => {}, Object, JSON, Math, Number, Set, Map, String, Array, Date, AbortSignal, performance: { now: () => 0 } }); // prettier-ignore
    const P = K.prototype;
    const bruch = [];
    const w = { state: { werkstatt: {} }, _bruchMelden: (t) => bruch.push(t), _werkRaum: null };
    for (const k of ["_werkBuch", "_werkStandSieben", "_werkKonflikte", "_fremdeZahl", "_werkBlattSieben", "_werkStufenSieben", "_werkKachelSieben", "_werkGeraetSieben"]) if (P[k]) w[k] = P[k]; // prettier-ignore
    const stand = (seit, namen, beendet = [], voll = true) => ({ type: "werk-stand", pv: 1, geraet: "LAPTOP-4BN3RL0L", rolle: "slave", seit, voll, arbeiter: namen.map((name) => ({ name, aktivUm: Date.now(), buecher: [] })), beendet: beendet.map((name) => ({ name, grund: "beendet", um: Date.now() })) }); // prettier-ignore
    const halt = () => (w.state.werkstatt.buch.geraete["LAPTOP-4BN3RL0L"] || { arbeiter: [] }).arbeiter.map((a) => a.name).join(",");
    P._p2pMsgWerkStand.call(w, stand(200, ["recherche1", "leistung2"]));
    P._p2pMsgWerkStand.call(w, stand(100, ["leistung2"]));
    if (halt() !== "recherche1,leistung2") f.push(`(a) der ältere Wächter (seit 100) ersetzte den jüngeren (seit 200): die Seite hält ${halt() || "nichts"} (Soll recherche1,leistung2)`); // prettier-ignore
    // (b) der Verlierer zweier Starts älteren Codes (ohne `voll`, seit 300) sendet leer: der Nerv feuert; (d) er hält keinen Vorrang — der
    // Stand des lebenden Wächters (seit 200) steht danach wieder
    const vor = bruch.length;
    P._p2pMsgWerkStand.call(w, stand(300, [], [], false));
    if (bruch.length !== vor + 1 || !/fielen 2 → 0/.test(bruch[bruch.length - 1] || "")) f.push(`(b) der leere Stand ohne Ende seiner Macher: der Nerv sagte ${bruch.length - vor}× (Soll 1× „fielen 2 → 0“)`); // prettier-ignore
    P._p2pMsgWerkStand.call(w, stand(200, ["recherche1", "leistung2"]));
    if (halt() !== "recherche1,leistung2") f.push(`(d) der leere Stand ohne vollen Blick (seit 300) sperrte den lebenden Wächter (seit 200): die Seite hält ${halt() || "nichts"}`); // prettier-ignore
    const still = bruch.length;
    P._p2pMsgWerkStand.call(w, stand(300, [], ["recherche1"]));
    P._p2pMsgWerkStand.call(w, stand(400, ["praesenz2"]));
    if (bruch.length !== still) f.push(`(c) der Nerv feuerte beim Ende der Macher oder einem vollen Stand: ${bruch.slice(still).join(" | ")}`); // prettier-ignore
    // (e) platz7, A20a: die Schlange reist ganz durchs Sieb — Familie (A20a/A20) mit Läufen und Soll heute, C-Zeile der Karte, offen, zu,
    // Plätze; der Nerv des Siebs schweigt; Mutante `sieb` (die alte Kennung [ABC]\d{1,2}) → A20a und C417 fallen, der Nerv feuert, (e) ROT
    const vorE = bruch.length;
    const sch = { A: [{ id: "A20a", titel: "werkbank", familie: ["A20a", "A20"], laeufe: 2, soll: "T1 4 → 4 (Soll ≥ 5)" }, { id: "A5" }], B: [{ id: "B3b", halter: "karte4" }], C: [{ id: "C417", sprosse: "planet.geologie.platten S3" }], vor: "A20a", zahl: { offen: 12, zu: 26, plaetze: 5, hier: 2 }, plaetze: [{ macher: "platz7", zeilen: ["A20a"] }, { macher: "karte4", zeilen: ["B3b"] }] }; // prettier-ignore
    P._p2pMsgWerkStand.call(w, { ...stand(500, ["platz7"]), schlange: sch });
    const GS = (w.state.werkstatt.buch.geraete["LAPTOP-4BN3RL0L"] || {}).schlange || {};
    const ids = [...(GS.A || []), ...(GS.B || []), ...(GS.C || [])].map((x) => x.id + (x.familie ? `(${x.familie.join("/")}·${x.laeufe}·${x.soll})` : "")).join(","); // prettier-ignore
    const zs = JSON.stringify(GS.zahl || null);
    if (ids !== "A20a(A20a/A20·2·T1 4 → 4 (Soll ≥ 5)),A5,B3b,C417" || zs !== JSON.stringify(sch.zahl) || (GS.plaetze || []).length !== 2) f.push(`(e) das Sieb der Schlange ließ ${ids || "nichts"} · Zahl ${zs} · Plätze ${(GS.plaetze || []).length} durch (Soll A20a(A20a/A20·2·…),A5,B3b,C417 · ${JSON.stringify(sch.zahl)} · 2)`); // prettier-ignore
    if (mutante === "sieb" ? bruch.length === vorE : bruch.length !== vorE) f.push(`(e) der Nerv des Siebs sagte ${bruch.length - vorE}× (Soll ${mutante === "sieb" ? "≥ 1" : "0"}): ${bruch.slice(vorE).join(" | ")}`); // prettier-ignore
    // (f) platz8, A122, DER ZUG DES BUCHS: `zugSha` ist sha256 (gegen node crypto, mit Umlaut, Paar, einsamem Surrogat und 0/55/56/64
    // Bytes an der Kante des Blocks), die Stücke fügen sich zum Text, das Sieb lässt keinen Pfad hinaus; ein gefügter Zug mit richtigem
    // sha schweigt, mit falschem feuert der Nerv am Empfänger laut und tauscht nichts. Mutante `zug` (der Nerv vergleicht nie) → (f) ROT
    const sha = (t) => require("crypto").createHash("sha256").update(t, "utf8").digest("hex");
    for (const t of ["", "a".repeat(55), "a".repeat(56), "a".repeat(64), "Größe ✓ 𝄞 \ud800x", "const a = 1; // Größe ✓ 𝄞\n".repeat(900)])
        if (A.zugSha(t) !== sha(t)) f.push(`(f) zugSha(${JSON.stringify(t.slice(0, 20))} · ${t.length}) = ${A.zugSha(t).slice(0, 12)} statt ${sha(t).slice(0, 12)}`); // prettier-ignore
    const text = "const a = 1; // Größe ✓ 𝄞\n".repeat(1500);
    const st = A.zugStuecke(text, A.ZUG.stueck);
    if (st.length < 2 || st.join("") !== text || st.some((s) => s.length > A.ZUG.stueck)) f.push(`(f) die ${st.length} Stücke fügen sich nicht zum Text`); // prettier-ignore
    const kopf = { type: "zug-stueck", pv: 1, id: "w-a-1", art: "stamm", was: "stamm/x.js", t: Date.now(), k: 1, j: 0, d: "stamm/x.js", sha: sha(text), n: st.length }; // prettier-ignore
    if (!A.zugSieb({ ...kopf, i: 0, teil: st[0] }) || ["../geheim.js", "/etc/x", "a/../../b"].some((d) => A.zugSieb({ ...kopf, d, i: 0, teil: "" })) || A.zugSieb({ ...kopf, sha: "x", i: 0, teil: "" })) f.push("(f) das Sieb des Zugs nimmt einen Pfad hinaus oder einen falschen sha256 — oder kein gutes Stück"); // prettier-ignore
    if (A.zugHaelt([{ d: kopf.d, sha: kopf.sha, text: st.join("") }]) !== null) f.push(`(f) der Nerv feuert beim richtigen sha: ${A.zugHaelt([{ d: kopf.d, sha: kopf.sha, text }])}`); // prettier-ignore
    for (const k of ["_zugStand", "_zugNachricht"]) w[k] = P[k];
    Object.assign(w, { _zugLebt: () => true, _werkRaumHier: () => false, _zugTausche: () => {} });
    const vorF = bruch.length;
    const falschSha = kopf.sha.replace(/^./, (c) => (c === "0" ? "1" : "0"));
    st.forEach((teil, i) => w._zugNachricht({ ...kopf, id: "w-a-2", sha: falschSha, i, teil }, "w-a"));
    const nein = bruch.slice(vorF);
    if (nein.length !== 1 || !/laut verweigert — stamm\/x\.js: sha256/.test(nein[0] || "") || w._zugStand().n.nein !== 1) f.push(`(f) der Zug mit falschem sha: der Nerv sagte ${nein.length}× (Soll 1× „laut verweigert — stamm/x.js: sha256 …“) · ${nein.join(" | ")}`); // prettier-ignore
    const kette = w._zugStand().kette;
    st.forEach((teil, i) => w._zugNachricht({ ...kopf, id: "w-a-3", i, teil }, "w-a"));
    // der richtige Zug geht in die Kette des Tauschs (`_zugTausche` läuft danach; hier zählt, dass er eingereiht und still ist)
    if (w._zugStand().kette === kette || w._zugStand().ein.size !== 0 || bruch.length !== vorF + 1) f.push(`(f) der Zug mit richtigem sha: ${w._zugStand().kette === kette ? "nicht eingereiht" : "eingereiht"}, offen ${w._zugStand().ein.size} (Soll 0), Brüche ${bruch.length - vorF - 1} (Soll 0)`); // prettier-ignore
    return f;
}
function raumUrteilSelbsttest() {
    const f = [];
    const im = new Set(["w-a"]);
    const halt = { traegt: true, sockel: true, peerId: "w-a", url: "ws://x:4313", offen: true, fehler: null, wunsch: "ws://x:4313", buch: true }; // prettier-ignore
    const fall = (name, soll, ist) => (soll === (ist ? (ist.neu ? "neu" : "ringt") : "haelt") ? 0 : f.push(`${name}: ${ist ? JSON.stringify(ist) : "null"} statt ${soll}`)); // prettier-ignore
    fall("hält", "haelt", raumUrteil(halt, im, { tuer: 1 }));
    fall("Profil gelöscht, Sockel zu (der Fund der GTX)", "neu", raumUrteil({ ...halt, sockel: false, peerId: null, offen: false, wunsch: null }, im, { tuer: 1 })); // prettier-ignore
    fall("Wunsch ohne Sockel", "neu", raumUrteil({ ...halt, sockel: false }, im, { tuer: 1 }));
    fall("offen, dem Dienst unbekannt", "neu", raumUrteil({ ...halt, peerId: "w-b" }, im, { tuer: 1, broker: "ws://x:4313" }));
    fall("Sockel ringt", "ringt", raumUrteil({ ...halt, offen: false, fehler: "der Signal-Dienst antwortet nicht" }, new Set(), { tuer: 1 })); // prettier-ignore
    fall("Wächter selbst ohne Raum", "haelt", raumUrteil({ ...halt, peerId: "w-b" }, null, { tuer: 1 }));
    fall("keine Welt", "haelt", raumUrteil(null, im, { tuer: 1 }));
    const t = raumUrteil({ ...halt, sockel: false, wunsch: null }, im, { tuer: 4496 });
    if (!t || !/:4496/.test(t.text) || !/kein Wunsch/.test(t.text)) f.push(`die Wunde nennt Tür und Grund nicht: ${t && t.text}`);
    // DAS ENDE EINES MACHERS (`werkBaumEnde` · `werkArbeiterEnde`)
    const K = "abcdef0123456789abcdef0123456789abcdef01";
    const soll = (name, ist, wahr) => (!!ist === wahr ? 0 : f.push(`${name}: ${JSON.stringify(ist)}`));
    soll("gelandet, sauber, eigene Tat → beendet", werkBaumEnde({ offen: 0, zuletztEigen: true, kopf: K, basis: K, um: 1 }), true);
    soll("frischer Checkout auf der Linie (keine Tat) → nie beendet", werkBaumEnde({ offen: 0, zuletztEigen: false, kopf: K, basis: K }), false); // prettier-ignore
    soll("ein offenes Buch → nicht beendet", werkBaumEnde({ offen: 1, zuletztEigen: true, kopf: K, basis: K }), false);
    soll("Kopf neben der Linie (nicht gelandet) → nicht beendet", werkBaumEnde({ offen: 0, zuletztEigen: true, kopf: K, basis: "0".repeat(40) }), false); // prettier-ignore
    const j = 1e12;
    const e = { kopf: "abcdef0123", um: j - 60e3 };
    soll("lebt (eben ein Laut)", werkArbeiterEnde(j - 5e3, null, j), false);
    soll("still über HERZ_MS (das OMEN: 13 min, offenes Buch)", werkArbeiterEnde(j - 13 * 60e3, null, j), true);
    soll("9 min still lebt noch", werkArbeiterEnde(j - 9 * 60e3, null, j), false);
    const b = werkArbeiterEnde(j - 30e3, e, j);
    if (!b || b.grund !== "beendet" || b.kopf !== "abcdef0123") f.push(`gelandet nennt „beendet · Kopf“ nicht: ${JSON.stringify(b)}`);
    soll("nach der Landung ein späterer Laut → arbeitet weiter", werkArbeiterEnde(e.um + WERK.landeMs + 60e3, e, j), false);
    return f;
}
// die eigenen Taten im Ref-Log eines Baums: ein Commit (auch amend) und jeder umgesetzte Kopf eines Rebase — nie der Start eines Rebase,
// nie ein Pull, nie ein Checkout (sie zeigen auf fremde Köpfe)
const WERK_EIGEN_TAT = /^(commit( \(amend\))?|(rebase|pull --rebase) \((pick|continue|reword|squash|fixup)\)):/;
// DAS WUNDEN-BLATT DES GERÄTS (werk10): der Wächter schreibt, was er ohnehin weiß — je Baum seine offenen Dateien mit Rückbau und
// fremder Landung, seine eigenen Köpfe, dazu die Bücher der anderen Geräte aus dem Raum und den Baum der Linie (die Folge) —, damit
// der Wunden-Kopf jeder Antwort NUR LIEST (eine Datei, kein git, keine Seite: eine Frage an die Seite kostete 57–1 396 ms)
const WERK_WUNDEN = path.join(require("os").tmpdir(), "anazh-werk-wunden.json");
// DAS BLATT DES PROZESSES (fluss 31, „der Prozess hat Nerven“): die Tür schreibt die Einträge ihrer Macher (Buchstabe, Kontakt, die Zeit je
// Art des Akts) bei jedem Akt und jedem Schritt; der Wunden-Kopf und der Griff `prozess` rechnen daraus jetzt (scripts/lib/schritt.cjs
// `prozessWunden`). Die Briefe: Buch → { studio, um, fuenf?, ort? }, geschrieben von `werkbank.cjs brief [--fuenf <datei>]` (werk 15)
const WERK_PROZESS = path.join(require("os").tmpdir(), "anazh-werk-prozess.json");
const WERK_BRIEFE = path.join(require("os").tmpdir(), "anazh-werk-briefe.json");
// DER BRIEF REIST MIT DEM SCHRITT (tuer3; Koordinator 17:35: patina5, gebrieft und gelandet, stand an der OMEN „ohne Brief gestartet“, weil
// sein Brief im Buch der Radeon lag): die Heim-Tür legt den Eintrag des Machers in das Brief-Buch IHRES Geräts — jeder Leser dort (Kachel,
// Prozess-Wunde, Erbe, Last) liest ihn wie einen hier geschriebenen; ein älterer Eintrag überschreibt nie einen jüngeren
function briefAnnehmen(von, brief) {
    if (!/^[\w-]{1,40}$/.test(von) || !Number.isFinite(brief.um)) return;
    const alle = werkJson(WERK_BRIEFE) || {};
    const alt = alle[von] || {};
    const heim = brief.heim && brief.heim.geraet ? { geraet: String(brief.heim.geraet).slice(0, 40), port: Number(brief.heim.port) || 0 } : null; // prettier-ignore
    if ((alt.um || 0) > brief.um || (alt.um === brief.um && JSON.stringify(alt.heim || null) === JSON.stringify(heim))) return;
    alle[von] = { studio: typeof brief.studio === "string" ? brief.studio : null, um: brief.um, ...(brief.fuenf && typeof brief.fuenf === "object" ? { fuenf: brief.fuenf, ort: String(brief.ort || "") } : {}), ...(heim ? { heim } : {}) }; // prettier-ignore
    fs.writeFileSync(WERK_BRIEFE + ".neu", JSON.stringify(alle));
    fs.renameSync(WERK_BRIEFE + ".neu", WERK_BRIEFE);
}
// der Brief des Rufers für `/schritt`: sein Eintrag im Brief-Buch hier, das Heim aus der Heim-Datei seines Baums (die Wahrheit seines Platzes,
// auch wenn der Koordinator sie von Hand umsetzte) → { um, studio, fuenf, ort, heim } | null
function briefDesRufers(wer, baum = root) {
    const e = (werkJson(WERK_BRIEFE) || {})[wer];
    if (!e) return null;
    const h = require("./welt-boot.cjs").heimLesen(baum);
    return { ...e, ...(h && h.geraet ? { heim: { geraet: h.geraet, port: h.port } } : {}) };
}
// (platz3, A22b) DER ORT DES KOPFS, async (`schritt K`): Zeile 5 des Briefs und was der Baum gegen die Linie ändert (`git diff --merge-base`
// = merge-base und diff in EINEM Ruf, der Arbeitsbaum inklusive) → ortWissen (scripts/lib/brief.cjs) + `ms` — nie wartet der Faden darauf
async function kOrtLos(autor) {
    const t0 = Date.now();
    const BR = require("./brief.cjs");
    const br = briefDesRufers(autor) || {};
    const eigen = ((await BR.gitLos(root, ["diff", "--name-only", "--merge-base", "origin/welt"])) || "").split("\n");
    const dateien = [...(String((br.fuenf && br.fuenf.ort) || br.ort || "").match(BR.ORT_DATEI) || []), ...eigen].map((d) => d.trim()).filter((d) => d && fs.existsSync(path.join(root, d))); // prettier-ignore
    return { ...(await BR.ortWissen(root, dateien, undefined, (br.fuenf && br.fuenf.sprosse) || null)), ms: Date.now() - t0 };
}
const WL = () => require("./wort.cjs"); // DAS WORT (fluss 31): Griff, Wunden-Kopf und Wächter lesen EIN Protokoll je Gerät
const HALTER_LIB = () => require("./raum-halter.cjs"); // DER HALTER DES RAUMS (platz8): der Sockel jedes Geräts zum Broker, außerhalb des Wächters
const SW_LIB = () => require("./strom-wache.cjs"); // DIE STRÖMUNG VON INNEN (werk20): die Wache jeder Seite stößt ihre Zeile selbst
function prozessSchreiben(tuer) {
    try {
        fs.writeFileSync(WERK_PROZESS + ".neu", JSON.stringify({ um: Date.now(), eintraege: Object.fromEntries(tuer.schritte), je: Object.fromEntries(tuer.je) })); // prettier-ignore
        fs.renameSync(WERK_PROZESS + ".neu", WERK_PROZESS);
    } catch (e) {
        /* das Blatt steht beim nächsten Akt */
    }
}
// die Prozess-Wunden je Macher jetzt (rein bis auf das Lesen der zwei Blätter) → { autor: [zeile] }
// das stille Gerät (rein, `wundenZeilen` (f)): 16 min still mit Macher → Wunde, 14 min oder ohne Macher → keine
function geraetStillSelbsttest() {
    const t = 1.8e12;
    const z = (gehoert, arbeiter) => wundenZeilen({ um: t, baeume: {}, fremd: { omen: { gehoert, arbeiter } } }, "/x", null, null, t).filter((x) => /^GERÄT/.test(x)); // prettier-ignore
    const f = [];
    if (z(t - 16 * 60e3, [{ name: "relief7", buecher: [] }]).length !== 1) f.push("ein Gerät mit Macher, 16 min still, steht nicht");
    if (z(t - 14 * 60e3, [{ name: "relief7", buecher: [] }]).length || z(t - 60 * 60e3, []).length) f.push("ein Gerät 14 min still oder ohne Macher steht als still");
    // (tuer7) der Erbe trägt seinen Namen: Heim-Datei licht4 im Zweig licht3 → licht4; ohne Heim-Datei der Zweig, der zuletzt sprach
    const je = { licht3: { seit: t - 60e3 } };
    if (arbeiterName({ macher: "licht4" }, "licht3", "AnazhRealm-kopf", je, t) !== "licht4") f.push("der Erbe licht4 heißt nach dem Zweig seines Erblassers");
    if (arbeiterName(null, "licht3", "AnazhRealm-kopf", je, t) !== "licht3" || arbeiterName(null, null, "AnazhRealm-kopf", {}, t) !== "AnazhRealm-kopf") f.push("ohne Heim-Datei heißt der Arbeiter nicht nach Zweig oder Baum"); // prettier-ignore
    return f;
}
// DER NAME DES ARBEITERS (tuer7; Koordinator 8.12.: „die Kachel des lebenden licht4 heißt licht3, weil das Erbe den Namen des Erblassers
// trägt“): die Heim-Datei des Baums (`heimLesen`, `macher`) ist die EINE Quelle — Kachel, Platz, Ende und das Wunden-Blatt lesen sie; der
// Zweig, den der Erbe übernahm, und der Baum gelten nur ohne sie. Band: Codd 1970 (eine Tatsache an genau einem Ort)
function arbeiterName(platz, zweig, baum, je = {}, jetzt = Date.now()) {
    if (platz && platz.macher) return platz.macher;
    return [zweig, baum].find((n) => n && je[n] && jetzt - je[n].seit < WERK.arbeitMs) || zweig || baum;
}
function prozessJetzt(jetzt = Date.now()) {
    const P = werkJson(WERK_PROZESS);
    if (!P || !P.eintraege) return {};
    const S = require("./schritt.cjs");
    const briefe = werkJson(WERK_BRIEFE) || {};
    const o = {};
    for (const [a, e] of Object.entries(P.eintraege)) {
        const z = S.prozessWunden(a, e, P.je || {}, jetzt, briefe);
        if (z.length) o[a] = z;
    }
    return o;
}
// DER HAUSHALT DES GERÄTS (scripts/lib/haushalt.cjs, brief2 6.12.): der Wächter liest die Transkripte am Gerät, trägt `haushalt` im Stand
// durch den Raum und schreibt EIN Blatt mit allen gehörten Geräten (Leser: die Tür `/akt` → `haushalt`, `werkbank.cjs brief`); die
// Eichung (`werkbank.cjs haushalt eiche <prozent> <hh:mm>`, EIN Akt je Fenster) liegt am Gerät und reist im Stand zu allen Geräten
// geladen erst beim Griff (fluss 33): jeder Reflex von werkbank.cjs las das Buch sonst beim Laden, ohne es im Feld zu nennen (REFLEX-FELD
// licht --naesse/--laub … las scripts/lib/haushalt.cjs)
const WERK_HL = () => require("./haushalt.cjs");
const werkJson = (p) => {
    try {
        return JSON.parse(fs.readFileSync(p, "utf8"));
    } catch {
        return null;
    }
};
// der Haushalt im Stand (rein): gedeckelt, nur Zahlen und Namen
const werkHaushaltStand = (H) => (H ? { beginn: H.fenster ? H.fenster.beginn : null, ende: H.fenster ? H.fenster.ende : null, quelle: H.fenster ? H.fenster.quelle : null, usd: +H.usd.toFixed(3), usdH: +H.usdH.toFixed(3), laufend: H.laufend, macherH: H.macherH == null ? null : +H.macherH.toFixed(3), je: H.je.slice(0, 12).map((z) => ({ name: z.name, modell: z.modell, usd: +z.usd.toFixed(3), usdH: +z.usdH.toFixed(3), lebt: z.lebt })), modell: Object.fromEntries(Object.entries(H.modell).map(([k, v]) => [k, +v.toFixed(3)])) } : null); // prettier-ignore
const buchVon = (d, manifest) => {
    const z = kernVon(d, manifest);
    if (z) return z.id;
    const w = /^worlds\/([\w.-]+)\//.exec(d);
    return w ? `worlds/${w[1]}` : d;
};
// DAS AUSCHECKEN IM MOMENT DER TAT (netz1, scripts/lib/wort.cjs `halterVon`): die Dateien einer Tat (`tausch`, `lande`) gegen das Wunden-Blatt
// des Geräts (seine Bäume und die Arbeiter der Geräte im Raum) — der Satz der Verweigerung oder null; der Halter hört es im selben Augenblick
// als Wort (Perforce: „also opened by“ steht bei beiden)
// DAS ERBE IM E (lauf1; der Lauf, Schritt 3: „ist die Zeile schon gelaufen, ist keiner davon ein verworfener Pfad aus dem Erbe“): die
// Zeilen, die der Brief des Machers nennt (scripts/lib/brief.cjs `zeileVon`), ihr Erbe aus der Schlange (`erbeVon`) — trifft sein Pfad
// (`pfadAus` aus dem Morphkasten an der Tür) einen verworfenen (`pfadVerworfen`), ist das ROT im E → Satz | null
async function eErbeNein(autor, tuer) {
    const S = require("./schritt.cjs");
    const BR = require("./brief.cjs");
    let b = null;
    try {
        b = JSON.parse(fs.readFileSync(require("./wort.cjs").BRIEFE_ORT, "utf8"))[autor];
    } catch {}
    const ids = b && b.fuenf ? BR.zeileVon(b.fuenf.gesetz) : [];
    if (!ids.length) return null;
    const Q = BR.schlangeHier(root, { ohneGrok: true });
    const s = ((await werkbankRuf(tuer, "/akt", undefined, undefined, null, { stand: true }).catch(() => ({}))) || {}).schritte?.[autor];
    const pfad = S.pfadAus((s && s.blaetter) || {});
    // (platz7, A20a) keine Zeile ruht: der Zähler der Läufe nennt ihr Soll heute und sperrt nie (scripts/lib/brief.cjs `laeufeVon`) — wer
    // die Zeile im Brief bekam, passiert mit ihr jedes Tor; die Familie (`familie`) trägt jede ihrer Kennungen
    for (const x of [...Q.A, ...Q.B, ...(Q.jenseits || [])].filter((y) => (y.familie || [y.id]).some((id) => ids.includes(id)))) {
        const v = S.pfadVerworfen(pfad, (x.erbe || []).filter((l) => l.urteil === "VERWORFEN").map((l) => l.zeile));
        if (v) return `schritt E ROT — dein Pfad „${pfad}“ ist im Erbe der Zeile ${x.id} verworfen („${v.slice(0, 300)}“): wähle im Morphkasten einen Entwurf, der sich an der Wurzel unterscheidet (\`schritt P --blatt "…"\`)`; // prettier-ignore
    }
    return null;
}
// DAS URTEIL DES MACHERS (lauf1, scripts/lib/schritt.cjs `landeUrteil`; davor die Richtung, tuer7): sein Stand an der Tür, sein Pfad
// (`pfadAus`: Morphkasten und Sieger) und die roten Zeilen seiner Mappe (ohne die, die A selbst erst bringt: Karte, Lehre; ohne die
// Soll-Ist-Zeile, ihre Zahlen nennt das Urteil selbst) → null | { urteil: GRÜN | STUFE | VERWORFEN, zeile, grund, verworfen } — eine rote
// Zeile der Mappe urteilt nie, sie steht offen in der Zeile URTEIL
// (platz3, A22b) `stand` — der Stand, den der Rufer eben von der Tür bekam ({ schritte: { [autor]: … } }, `schritt K` aus der Antwort
// auf /schritt): dann fragt das Urteil die Tür nicht noch einmal
// (platz1 A134) `betreff` — der Betreff des Kopfs: ohne K-Blatt trägt seine Zahl „<Größe> <vorher> -> <nachher>“ die K-Tafel (`betreffTafel`)
async function urteilVon(autor, tuer, rotZuerst = null, stand = null, betreff = "") {
    const S = require("./schritt.cjs");
    const M = require("./mappe.cjs");
    // (platz3) DIE STUMME TÜR IST KEIN PASSIERSCHEIN (`urteilDerTuer`): ohne Antwort oder ohne Stand HALT beim Namen, nie null
    // (A39c) der Stand an der Tür seines Schreibers (`wahl.stand` → Weg `/schritt`), nie an der Tausch-Tür (Terry et al. 1994 Read Your Writes)
    let akt = stand || (await werkbankRuf(tuer, "/akt", undefined, undefined, null, { stand: true }).catch((e) => ({ fehlerTuer: String((e && e.message) || e).slice(0, 160) })));
    // (platz5 A35) HEIM STUMM: der Spiegel des Baums trägt die Blätter (`spiegelSchritt`); ein Tausch dieses Laufs lebt an der stummen
    // Tür, die ihn nie zurücknimmt — dann bleibt es HALT beim Namen (`spiegelStand`), sonst urteilt `lande` laut „Heim stumm seit …“
    const stumm = akt && akt.fehlerTuer && S.heimStumm(akt.fehlerTuer);
    if (stumm) {
        const buch = (() => { try { return fs.readFileSync(path.join(root, "artifacts", "werkbank", "abnahme-buch.jsonl"), "utf8").split("\n").map((z) => { try { return JSON.parse(z); } catch { return null; } }); } catch { return []; } })(); // prettier-ignore
        const sp = S.spiegelStand(S.spiegelLies(root, autor), autor, stumm, buch.filter(Boolean));
        if (sp && !sp.spiegel.fremd) console.log(`LANDE · Heim stumm seit ${new Date(sp.spiegel.seit).toTimeString().slice(0, 5)} (${stumm}) — das Urteil liest den Spiegel deines Baums`), (akt = sp); // prettier-ignore
        else akt = { fehlerTuer: sp ? `${stumm} — ${sp.spiegel.fremd}` : `${stumm} — und dein Baum trägt keinen Spiegel (kein \`schritt\` seit dem Abgang)` };
    }
    const s = akt && akt.schritte && akt.schritte[autor];
    // (werkzeug2 A45) EIN Rechner des Urteils: Mappe und `lande` rufen dieselbe Funktion (`mappeUrteil`, mappe.cjs) — Rot-Filter, Soll
    // der Zeile, Motiv der Welt; vorher rechneten beide getrennt und die K-Zeile der Mappe stand ROT, wo `lande` GRÜN sprach
    const t = Date.now();
    const u = M.mappeUrteil(root, autor, s, { akt, tuer, rotZuerst, betreff, briefUm: (briefDesRufers(autor) || {}).um || 0 });
    rufNeben("Mappe", Date.now() - t);
    return u;
}
function halterNein(tat, dateien) {
    const manifest = jsonLesen("cores.manifest.json");
    // an der Tat vorbei gehen `--auf <halter>` (schloss1), jeder vererbte Macher (scripts/lib/schritt.cjs `vererbtVon`, 8.12.: schnee4 →
    // schnee5) und von Haus aus der Rufer selbst (A24a: über die Hand hält sein eigener Baum dieselben Bücher) — wort.cjs `halterAuf`
    const auf = WL().halterAuf(opt("--auf", ""), autorName(), [...require("./schritt.cjs").vererbtVon(werkJson(WERK_BRIEFE) || {}).keys()]);
    const h = WL().halterVon(werkJson(WERK_WUNDEN), path.resolve(root), dateien.map((d) => ({ d, buch: buchVon(d, manifest) })), Date.now(), WUNDE_STILL_MS).filter((x) => !auf.has(String(x.wer).toLowerCase())); // prettier-ignore
    if (!h.length) return null;
    const zeile = WL().halterZeile(tat, h);
    const ich = autorName() || path.basename(root);
    try {
        WL().wortAnhaengen([...new Set(h.map((x) => x.wer))].map((wer) => ({ w: WL().wortNeu({ von: ich, geraet: WL().geraetHier(), an: [wer], text: `${ich} wollte „${tat}“ und wurde verweigert — du hältst ${[...new Set(h.filter((x) => x.wer === wer).map((x) => x.d))].join(", ")} (seit du sie öffnetest); lande sie oder nimm sie zurück, dann ist sie frei` }, Date.now()) }))); // prettier-ignore
    } catch {
        /* das Wort reist mit dem nächsten Ruf — die Verweigerung steht trotzdem */
    }
    return zeile;
}
// der Broker des Raums: `--broker` (bleibt in `git config werkbank.broker`, alle Bäume des Klons), sonst der Dienst am Gerät
function werkBroker() {
    const neu = opt("--broker", "");
    if (neu) {
        if (!/^wss?:\/\/[\w.[\]:-]+\/?$/.test(neu)) throw new Absage(`--broker erwartet ws://<host>:<port>, nicht „${neu}“`);
        // geschrieben nur bei einer Änderung (der Wächter startet mit `--broker` — sein Start schreibt nichts)
        if (klonWert("werkbank.broker") !== neu) gitRuf("config", "werkbank.broker", neu);
        return neu;
    }
    return klonWert("werkbank.broker") || "ws://127.0.0.1:4313";
}
// die Bäume des Klons mit ihrer Verwaltung (`<gemeinsam>/worktrees/<id>`): Pfad, Zweig und die Zeit ihrer letzten Regung in git
// (HEAD-Log, Index) — nur `stat`, kein git-Ruf je Baum
// die Regung eines Baums in git (sein Verwaltungs-Verzeichnis `admin`: HEAD-Log, Index, HEAD) — nur `stat`
const werkRegung = (admin) => Math.max(0, ...["logs/HEAD", "index", "HEAD"].map((f) => { try { return fs.statSync(path.join(admin, f)).mtimeMs; } catch { return 0; } })); // prettier-ignore
WERKBANK_NAMEN.werkGemein = null; // das gemeinsame git-Verzeichnis des Klons, EINMAL gefragt (jeder git-Ruf ≈ 1,2 s unter Last)
function werkBaeume() {
    const gemein = WERKBANK_NAMEN.werkGemein || (WERKBANK_NAMEN.werkGemein = path.resolve(root, gitRuf("rev-parse", "--git-common-dir").stdout.trim()));
    const regung = werkRegung;
    const out = [];
    let wt = [];
    try {
        wt = fs.readdirSync(path.join(gemein, "worktrees"));
    } catch {
        /* ein Klon ohne weitere Bäume */
    }
    out.push({ pfad: path.dirname(gemein), regung: regung(gemein), admin: gemein });
    for (const id of wt) {
        const admin = path.join(gemein, "worktrees", id);
        let pfad;
        try {
            pfad = path.dirname(fs.readFileSync(path.join(admin, "gitdir"), "utf8").trim());
        } catch {
            continue;
        }
        // ein Gast-Baum (`studioGastBaum`, tuer3) ist kein Macher dieses Geräts: sein Macher steht an seinem Gerät und als Gast an der Tür
        if (/^gast-/.test(path.basename(pfad))) continue;
        if (fs.existsSync(pfad)) out.push({ pfad: path.resolve(pfad), regung: regung(admin), admin });
    }
    return out;
}
// DIE PRÜFSUMME EINES INHALTS, wie git sie dem Blob gibt (sha1 über „blob <n>\0“ + Inhalt; Text mit CRLF zuerst nach LF — das
// `* text=auto eol=lf` der .gitattributes): der Vergleich einer gespeicherten Datei mit der Basis ohne einen git-Ruf (gemessen an der
// Radeon unter Last: jeder git-Ruf ≈ 1,2 s, schon `git --version`)
// der Inhalt, wie git ihn als Blob legt (CRLF → LF in Text); EINE Stelle für werkBlob und blobLegen
function blobRoh(buf) {
    return !buf.includes(0) && buf.includes(13) ? Buffer.from(buf.toString("latin1").replace(/\r\n/g, "\n"), "latin1") : buf;
}
function werkBlob(buf) {
    buf = blobRoh(buf);
    return require("crypto").createHash("sha1").update(`blob ${buf.length}\0`).update(buf).digest("hex");
}
// DER BAUM EINES ARBEITERS (die Tatsache): `voll` liest die Basis (merge-base HEAD origin/welt), ihre Blobs (`ls-tree`) und die Dateien,
// die git sieht (`ls-files -c -o --exclude-standard`) — drei git-Rufe, nur wenn der Baum neu regsam wird oder git sich in ihm regte;
// `datei` urteilt über EINE gespeicherte Datei ohne git (`werkBlob` gegen den Blob der Basis); `stand` nennt Zweig, Bücher mit der
// Zeit ihres letzten Schreibens und den letzten Zug seines Studios. git ohne optionale Sperren: das Lesen schreibt keinen Index (sonst
// hielte der Wächter jeden Baum durch sein eigenes Lesen „regsam“)
// die Linie im FETCH_HEAD eines Baums (rein): die Zeile „<sha>\t\tbranch 'welt' of …“, sonst null
function werkLinieAusFetch(text, zweig = "welt") {
    const m = new RegExp(`^([0-9a-f]{40})\\t[^\\t\\n]*\\tbranch '${zweig}' of `, "m").exec(String(text || ""));
    return m ? m[1] : null;
}
// DER ZWEIG AUS DEM FETCH_HEAD BEIM NAMEN, nie seine erste Zeile (studio2 6.12.: ein `git fetch origin` im selben Baum zwischen Holen
// und Lesen schrieb FETCH_HEAD neu, seine erste Zeile war `koordination` — `lande` rebaste 11 537 fremde Köpfe auf sie und stand 13 min)
function fetchZweig(g, zweig) {
    try {
        return werkLinieAusFetch(fs.readFileSync(path.resolve(root, g("rev-parse", "--git-path", "FETCH_HEAD").stdout.trim()), "utf8"), zweig); // prettier-ignore
    } catch {
        return null;
    }
}

Object.assign(WERKBANK_NAMEN, { studioSelbsttest, WERK, RAUM_SEITE, raumUrteil, geraetHierSelbsttest, werkStandSelbsttest, raumUrteilSelbsttest, WERK_EIGEN_TAT, WERK_WUNDEN, WERK_PROZESS, WERK_BRIEFE, briefAnnehmen, briefDesRufers, kOrtLos, WL, HALTER_LIB, SW_LIB, prozessSchreiben, geraetStillSelbsttest, arbeiterName, prozessJetzt, WERK_HL, werkJson, werkHaushaltStand, buchVon, eErbeNein, urteilVon, halterNein, werkBroker, werkRegung, werkBaeume, blobRoh, werkBlob, werkLinieAusFetch, fetchZweig }); // prettier-ignore
module.exports = { binden: () => { ({ Absage, HERZ_MS, RB_LIB, STUDIO_BOGEN_CODE, STUDIO_GLIED_MS, STUDIO_INSTALL, STUDIO_LAST, STUDIO_NACH_VOR, sonneDerReferenz, sonneDerSeite, sichtDerBuehne, sonnenZeitAusUhr, sonnenZeitNerv, zoneAm, uhrWiderBild, STUDIO_SONNE_DER_REFERENZ, STUDIO_LUECKE_MS, TAUSCH_NAHT, WUNDE_STILL_MS, autorName, fs, gitRuf, jsonLesen, kernVon, klonWert, opt, path, root, rufNeben, seitenTeile, studioDrei, studioGeaendert, studioGelesenNach, studioZugGanz, studioZugWeg, studioBruchKalt, studioLastZeile, studioMassZeile, studioOhneWerk, studioEingepasstOhneWerk, jahrDerReihe, stundeDerReihe, jahrInAdresse, studioSeiteDesWerks, studioPoseZeile, studioSeite, studioSichten, studioTakt, studioWeltAkt, studioWeltPlan, studioWeltZeilen, studioZustand, werkArbeiterEnde, werkBaumEnde, werkbankRuf, wundenZeilen } = WERKBANK_NAMEN); } }; // prettier-ignore
