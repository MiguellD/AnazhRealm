#!/usr/bin/env node
// diag-kreatur-takt.cjs — DIE KREATUR-LINSE (npm run gate:kreatur-takt): das Leben der Tiere am ECHTEN Takt.
// Die Proben wohnen in scripts/lib/kreatur-proben.cjs und rufen den ECHTEN Kreatur-Takt (updateCreatures); dieselbe
// Seiten-Funktion läuft hier headless (Null-Renderer, Produktions-Boot) und mit `--werkbank <port>` im sichtbaren
// Fenster der echten GPU.
//   node scripts/diag-kreatur-takt.cjs [--proben a,b] [--selftest] [--teil=k/n] [--werkbank <port>]
//   --selftest  je Probe zuerst der Grund-Lauf (sein Urteil ist das der Probe), dann jeder alte Defekt als Täter (TAETER): er muss
//               sie ROT machen, beim Namen genannt — er fährt nur die Teile seines Urteils (die dritte Spalte; die übrigen liest er aus
//               dem Grund) und hält, wo sein Wort steht und im Grund an derselben Stelle nicht (Kreatur-Takt 22.11.: am OMEN die drei
//               Teile 2 659 → 2 045 s Uhr, 132 von 132 Tätern rot beim Namen)
//   --saat n    die Saat des Zufalls der Proben, die eine tragen (windwahl: die Uhr der Jagden, `T0` — der Vor-Richter an zwei Saaten)
//   --jagden n  die Zahl der Jagden je Lauf (windwahl: 48; die Station zählt 16 — der Vor-Richter an ihrer Zahl)
//   --teil=k/n  Teil k: die längste Probe (DAUER_S) zuerst in den leichtesten Teil, jede in GENAU einem
"use strict";
const { statikServer, CODE_OF_SEITE, werkbankRuf, teilAus, ROOT: root, hauptLauf, nullWelt, urteilEnde, argOpt: opt, weltTor, path, SELBSTTEST, jsonLesen } = require("./lib/welt-boot.cjs"); // prettier-ignore
const { KREATUR_PROBEN_SRC, PROBEN, TAETER, EIN_LAUF, STADT_ORT, urteil } = require("./lib/kreatur-proben.cjs");

const PORT = Number(process.env.KREATUR_TAKT_PORT || 4478);
const argv = process.argv.slice(2);
const WERKBANK = opt("--werkbank", null);
const SAAT = opt("--saat", null);
const JAGDEN = opt("--jagden", null);
// DER ORT der Probe (`--ort stadt-voll`: die volle Stadt der Probe bewohner, am Schirm des Profi-Bands; `--ort genesis`: ihr
// Start-Dorf ohne die Stadt) und seine Täter
const ORT = opt("--ort", null);
const taeterVon = (p) => TAETER[ORT ? `${p}@${ORT}` : p];
// DIE FESTE RAMPE der Prüfbühne (Station S2): jeder Lauf mit dem Querhang misst ihn dort ein zweites Mal, derselbe Täter
const BUEHNE_DATEI = path.join(root, "spec", "pruefbuehne", "welt.json");
const RAMPE = jsonLesen("spec/pruefbuehne/stationen.json").stationen.find((s) => s.id === "s2-hang30");
if (!RAMPE || !Number.isFinite(RAMPE.winkel))
    throw new Error("die Rampe s2-hang30 fehlt in spec/pruefbuehne/stationen.json");
// Sekunden je Probe samt Täter, fremder Welt und dem Wechsel des Messorts (er zählt bei der ersten Probe danach), die Zeilen
// „Sekunden je Probe" der drei Teile mit --selftest (werk-am-ort-2 Lauf 5, Cloud-Container, 27.11.: 1 416 · 1 458 · 1 092 s), unter
// 1 s zählt 1. Die Stadt-Proben trugen hier ihr Fünffaches (seuche 60 → 310, zielplan 80 → 330; je Täter-Lauf
// seuche 88 s, zielplan 29–35 s), die Teile der CI rissen die Frist (Kopf 3: Teil 1 > 1 568 s) — vier Teile. Neu gemessen
// (werk-am-ort-2 Kopf 7, main 0318bc05, Cloud-Container, 29.11.: von vier Teilen Teil 1 allein 1 209 s, bewohner allein
// 1 013 s, Teil 2 1 207 s, Teil 3 961 s; jagdkreis mit der Verlängerung auf 4 · n Jagden 372 s, ohne 132 s) — fünf Teile
const DAUER_S = {
    geister: 1,
    sattel: 1,
    reload: 1,
    huepfer: 4,
    wachsen: 1,
    gier: 6,
    jagd: 80,
    herde: 37,
    schwarm: 15,
    peer: 1,
    zufall: 1,
    nexus: 1,
    temperament: 1,
    abstand: 3,
    jagdkreis: 372,
    mahl: 17,
    witterung: 1,
    windwahl: 32,
    rudel: 11,
    querhang: 15,
    ferngang: 1,
    gestalt: 1,
    todlage: 1,
    bewohner: 1013,
    begegnung: 42,
    sohle: 149,
    tiersatz: 8,
    furcht: 33,
    lebensraum: 22,
    tagesbudget: 63,
    kaskade: 605,
    folgen: 83,
    zielplan: 386,
    werkort: 480,
    mengebild: 458,
    stadtplatz: 350, // Grund + Täter kiste-ohne-stand, je 174 s (Cloud)
    schreck: 664, // kollektiv-preis-1: der vierte Lauf (Täter ausweg-512) zum Preis eines der drei — 498 × 4/3 (flucht-anschluss: OMEN 453 s)
    seuche: 344,
    gehege: 67,
    erbe: 83,
    muster: 131,
    gau: 44,
    zerfall: 2,
};
const TEIL = teilAus(argv);
const gewaehlt = (() => {
    const alle = opt("--proben", null) ? opt("--proben").split(",") : PROBEN;
    // JEDE Probe der Liste trägt ihre gemessene Dauer — geprüft in JEDEM Lauf, nie erst unter --teil (oeko-kreislauf 22.11.: die
    // neue Probe zerfall lief lokal mit --proben grün und fiel erst in der CI, drei Teile rot nach einer vollen Runde)
    for (const p of PROBEN.concat(alle))
        if (!(DAUER_S[p] > 0)) throw new Error(`--teil: ${p} ohne gemessene Dauer in DAUER_S — der Teil wäre geraten`);
    if (!TEIL) return alle;
    const last = Array.from({ length: TEIL.n }, () => ({ s: 0, p: [] }));
    for (const p of [...alle].sort((a, b) => DAUER_S[b] - DAUER_S[a])) {
        const g = last.reduce((m, x) => (x.s < m.s ? x : m));
        [g.s, g.p] = [g.s + DAUER_S[p], g.p.concat(p)];
    }
    return alle.filter((p) => last[TEIL.k - 1].p.includes(p));
})();

async function headless(laeufe) {
    const server = statikServer();
    const { browser, page } = await nullWelt(server, { port: PORT, frist: 900000, viewport: ORT ? { width: 1920, height: 1080 } : undefined }, 120000, "index.html", "networkidle0"); // prettier-ignore
    page.setDefaultTimeout(880000);
    // DER HALTEPUNKT (Kreatur-Takt 22.11., `stelle` der Probe): das Urteil wohnt hier. Der Grund-Lauf legt je Punkt sein
    // Zwischen-Urteil ab; ein Täter hält am ersten Punkt, an dem sein Wort in seinem Zwischen-Urteil steht und in dem des Grunds
    // am selben Punkt nicht — gesehen an seinem Namen, wo die gesunde Welt dasselbe Fenster trägt, ohne es zu zeigen.
    const grundStellen = {};
    if (SELBSTTEST)
        await page.exposeFunction("__taeterStelle", (name, t, n, z) => {
            // ein Zwischen-Ergebnis, an dem das Urteil bricht, ist kein Punkt: der Grund legt nichts ab, der Täter fährt weiter
            let u;
            try {
                u = urteil(name, z);
            } catch {
                return false;
            }
            if (!t) return (void ((grundStellen[name] || (grundStellen[name] = {}))[n] = u.grund), false);
            const re = (taeterVon(name) || []).find(([x]) => x === t)?.[1];
            const g = grundStellen[name]?.[n];
            return !!re && !u.ok && re.test(u.grund) && g !== undefined && !re.test(g);
        });
    const [aus, dauer] = [[], {}];
    const zeit = async (p, fn) => {
        const t = Date.now();
        const z = await fn();
        dauer[p] = (dauer[p] || 0) + (Date.now() - t) / 1000;
        return z;
    };
    // das EINE Einschwingen (welt-boot `__weltStehtNach`)
    const einschwingen = () =>
        page.evaluate(() =>
            window.__weltStehtNach(() => {
                try {
                    r._gameLoopTick(performance.now());
                } catch {}
            })
        );
    const lauf = (o) =>
        page.evaluate(
            (src, o) => {
                const fn = (0, eval)("(" + src + ")");
                return fn(r, window.THREE, o);
            },
            KREATUR_PROBEN_SRC,
            o
        );
    // die EINE Warte der Welt (welt-boot `__weltDa`): erwacht, dazu der Voxel-Worker
    const bereit = () => page.evaluate(() => window.__weltDa((r) => r.state.voxelWorkerReady));
    try {
        await bereit();
        await einschwingen();
        // der Messort der Stadt (`STADT_ORT`, „stadt" folgt `--ort`): wechselt er, fährt der Lauf in einer frischen Welt —
        // die Stadt des vorigen bleibt sonst stehen (dieselbe Platte, die der erste Lauf las)
        let stadt = null;
        // ein Täter mit Teilen liest die Teile seines Grund-Laufs (er lief vor ihm auf derselben Seite)
        for (const l of laeufe) {
            const o = STADT_ORT[l.proben[0]];
            const ort = o === "stadt" ? l.ort || o : o;
            if (ort && stadt && ort !== stadt)
                await zeit(l.proben[0], async () => {
                    await page.evaluate(() => localStorage.clear());
                    await page.reload({ waitUntil: "domcontentloaded", timeout: 120000 });
                    await bereit();
                    await einschwingen();
                });
            stadt = ort || stadt;
            const grundTeile = l.grundVon != null ? aus[l.grundVon]?.[l.proben[0]]?.__teile : undefined;
            aus.push(await zeit(l.proben[0], () => lauf(grundTeile ? { ...l, grundTeile } : l)));
        }
        // eine fremde Welt aus json: frische Platte, durch die Tür (`weltTor`), geladen, eingeschwungen
        const fremdeWelt = async (json) => {
            await page.evaluate(() => localStorage.clear());
            await page.reload({ waitUntil: "domcontentloaded", timeout: 120000 });
            await weltTor(page, json);
            await bereit();
            const seed = await page.evaluate(() => st.worldMeta.seed);
            if (seed !== json.worldMeta.seed) throw new Error(`${json.worldMeta.seed} ist nicht aktiv (Seed ${seed})`);
            await einschwingen();
        };
        const mit = (probe) => laeufe.map((l, li) => [l, li]).filter(([l]) => l.proben.includes(probe));
        // je Probe ihre fremde Welt aus der Prüfbühne, ihr Feld am Ergebnis des eigenen Laufs und ihr Zusatz: die Rampe am
        // Querhang, die Gegenprobe des Lebensraums (Tiere K4: die Wildnis anderer Saat)
        const FREMD = {
            querhang: ["rampe", { hangOrt: RAMPE }, (j) => (j.playerPosition = { x: RAMPE.x, y: 40, z: RAMPE.z - 8 })],
            lebensraum: [
                "gegen",
                {},
                (j) => {
                    delete j.worldMeta.erbgut;
                    const id = "lebensraum-gegen";
                    Object.assign(j.worldMeta, { worldId: id, slug: id, seed: id });
                    Object.assign(j, { architectures: [], creatures: [], playerPosition: { x: 0, y: 80, z: 0 } });
                },
            ],
        };
        for (const [p, [feld, zusatz, welt]] of Object.entries(FREMD)) {
            if (!mit(p).length) continue;
            const json = jsonLesen(BUEHNE_DATEI);
            welt(json);
            await zeit(p, () => fremdeWelt(json));
            for (const [l, li] of mit(p)) {
                const z = await zeit(p, () => lauf({ proben: [p], taeter: l.taeter, ...zusatz }));
                if (aus[li][p]) aus[li][p][feld] = z[p] || { fehler: "die fremde Welt lief nicht" };
            }
        }
    } finally {
        await browser.close();
        server.close();
    }
    return { aus, dauer };
}

async function imFenster(laeufe) {
    const aus = [];
    for (const l of laeufe) {
        const o = await werkbankRuf(Number(WERKBANK), "/eval", {
            code: `if (!window.__fehlt) { ${CODE_OF_SEITE} } return await (${KREATUR_PROBEN_SRC})(r, T, ${JSON.stringify(l)});`,
        });
        if (!o.ergebnis) throw new Error(o.fehler || o.roh);
        aus.push(o.ergebnis);
    }
    return { aus };
}

hauptLauf(async () => {
    if (!gewaehlt.length) throw new Error("keine Probe gewählt — ohne Messung ROT");
    // je Probe ein Lauf, mit --selftest je Täter ein eigener — die Probe mit EINEM Lauf (`EIN_LAUF`) spielt alle ihre Täter
    // in ihm und gibt je Täter seine Sicht (`sicht`); das Wort, das ihn nennt, bleibt in Node
    const [laeufe, faelle] = [[], []];
    if (SELBSTTEST) {
        const ohne = gewaehlt.filter((p) => !(taeterVon(p) && taeterVon(p).length));
        if (ohne.length) {
            console.log(`❌ SELBST-TEST: Proben ohne Täter: ${ohne.join(", ")} — die Linse wäre ungeprüft`);
            process.exit(1);
        }
    }
    // DER EINE GRUND-LAUF JE PROBE (Kreatur-Takt 22.11.: 61 % der Uhr waren Täter, die jede Probe von Takt 0 neu fuhren): im
    // Selbsttest fährt zuerst die Probe ohne Täter — ihr Urteil ist das der Probe (der Lauf ohne --selftest fährt dasselbe, das
    // Tor fährt ihn nicht mehr daneben) und sie legt ihre Teile ab (`teileAblegen`). Ein Täter, dessen Zeile die Teile seines
    // Urteils nennt (TAETER, dritter Eintrag), fährt nur sie; die übrigen liest er aus diesem Grund-Lauf (`grundVon`).
    const art = opt("--art", undefined);
    for (const p of gewaehlt) {
        const [T, ein] = [SELBSTTEST ? taeterVon(p) : [[null]], SELBSTTEST && EIN_LAUF.includes(p)];
        const g = SELBSTTEST ? laeufe.push({ proben: [p], taeter: null, ort: ORT, art, teileAblegen: true }) - 1 : null;
        if (SELBSTTEST) faelle.push({ li: g, t: null, re: null });
        if (ein) laeufe.push({ proben: [p], taeter: T.map(([t]) => t), ort: ORT });
        for (const [t, re, traegt] of T) faelle.push({ li: ein ? laeufe.length - 1 : laeufe.push({ proben: [p], taeter: t, ort: ORT, art, ...(traegt && { traegt, grundVon: g }) }) - 1, t, re }); // prettier-ignore
    }
    if (SAAT != null) for (const l of laeufe) l.saat = Number(SAAT);
    if (JAGDEN != null) for (const l of laeufe) l.jagden = Number(JAGDEN);
    const t0 = Date.now();
    const { aus, dauer } = WERKBANK ? await imFenster(laeufe) : await headless(laeufe);
    console.log(
        `\n===== DIE KREATUR-LINSE (gate:kreatur-takt) — ${WERKBANK ? "sichtbares Fenster, echte GPU (Werkbank :" + WERKBANK + ")" : "headless, Null-Renderer"}${SELBSTTEST ? " — SELBST-TEST (Täter eingespielt)" : ""} =====\n`
    );
    let rot = 0;
    const zahl = { taeter: 0, gesehen: 0, grund: 0, gruen: 0 };
    for (const { li, t, re } of faelle) {
        const name = laeufe[li].proben[0];
        const e = aus[li][name];
        const z0 = e?.sicht && e.sicht[t] ? { ...e, ...e.sicht[t] } : e;
        // die Teile des Grund-Laufs druckt keine Zeile, der Haltepunkt eines Täters steht vor ihr
        const z = z0 && (z0.__teile || z0.__halt) ? (({ __teile, __halt, ...rest }) => rest)(z0) : z0;
        const halt = z0?.__halt ? ` [Haltepunkt ${z0.__halt}]` : "";
        const u = urteil(name, z);
        const gruen = t ? !u.ok && re.test(u.grund) : u.ok;
        if (!gruen) rot++;
        if (t) (zahl.taeter++, (zahl.gesehen += gruen));
        else (zahl.grund++, (zahl.gruen += gruen));
        console.log(`  ${u.ok ? "✅" : "❌"} ${name.padEnd(9)}${t ? ` [Täter ${t}]` : ""}${halt} ${JSON.stringify(z)}`);
        if (!u.ok) console.log(`       ↳ ${u.grund}`);
        if (t)
            console.log(
                `       ${
                    gruen
                        ? "✅ der Täter macht die Probe ROT und wird beim Namen genannt — die Linse sieht ihn"
                        : u.ok
                          ? "❌ der Täter bleibt unsichtbar — die Linse ist blind"
                          : `❌ rot, aber nicht aus seinem Grund (${re}) — die Linse nennt ihn nicht`
                }`
            );
    }
    const je = Object.entries(dauer || {}).map(([p, s]) => `${p}: ${Math.round(s)}`);
    // DIE ZEILE DES BEWEISES (Kreatur-Takt 22.11.): jeder Täter fällt rot an seinem Namen, jede Probe ist im Grund grün
    if (SELBSTTEST)
        console.log(
            `\n  Täter ${zahl.gesehen} von ${zahl.taeter} rot beim Namen · Grund ${zahl.gruen} von ${zahl.grund} Proben grün`
        );
    console.log(
        `\n  (${((Date.now() - t0) / 1000).toFixed(0)} s)${je.length ? ` — Sekunden je Probe: ${je.join(", ")}` : ""}`
    );
    urteilEnde(
        rot,
        SELBSTTEST
            ? `\n❌ SELBST-TEST ROT — ${zahl.taeter - zahl.gesehen} Täter unsichtbar oder nicht beim Namen genannt, ${zahl.grund - zahl.gruen} Probe(n) im Grund verletzt.`
            : `\n❌ ROT — ${rot} Probe(n) verletzt: die Kreaturen tragen ihren Defekt.`,
        SELBSTTEST
            ? `\n✅ SELBST-TEST GRÜN — jeder Täter macht seine Probe rot und wird beim Namen genannt (${zahl.taeter} Täter), jede Probe ist im Grund grün (${zahl.grund}).`
            : `\n✅ GRÜN — ${gewaehlt.join(" · ")}`
    );
});
