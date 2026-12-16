"use strict";
// werkbank-folge-befehl.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): folgeBefehl
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
let { ANKUNFT_FRIST_S, BLICK_SCHWARZ, FOLGE_NEU, FOLGE_SAMMEL, FOLGE_STAND_ROT, FOLGE_STAND_TAETER, FOLGE_STREIFEN_SEITE, FOLGE_WUNDEN, LADE_KLASSE_OHNE, PORT, SCHIRM_OHNE, SCHWARZ, SELBST, TAUSCH_NAHT, TUER_HEISS, WELT_BEREIT, WERK, WERKBANK, ZURUECK, abgleichPlan, attrappeAn, berichtEin, bildGriff, bildUrteil, bildZeile, bruchFremd, buchNamen, buchZeile, eigenerCode, endeMit, evalRuf, fadenBuch, fadenNamen, fehltZeile, folgeAnkunftSelbsttest, folgeBandPruefen, folgeBereit, folgeDelta, folgeGit, folgeHaeltStreifen, folgeHolHaelt, folgeHerz, folgeHerzFrist, folgeHerzUrteil, folgeAndere, folgeHueter, folgeHueterLebt, folgeJung, FOLGE_LESUNG, folgeGlied, folgeGliedSelbsttest, folgeLesungTakt, folgeKonflikt, folgeLadeGrund, folgeNachleseSelbsttest, folgeOhneAntwort, folgeOhneStand, folgePlan, folgeRuheZeile, folgeSchlaf, folgeSchritt, folgeSchwund, folgeSchwundUrteil, folgeStand, folgeSteht, folgeStreifen, folgeTraegt, folgeUebergabeTakt, folgeUrteil, folgeWip, folgeWunde, folgeWundeAblegen, folgeWundenSieben, folgeZug, folgeZurueck, fs, gitObjekte, gitRuf, gitText, griffZeilen, hat, heilKreist, jsonLesen, kaltBuecher, karteStandSchreiben, kernRang, kippIds, klasseName, kleinStufe, kopfKann, kreisDerLandung, ladeBild, ladeBuchNeu, ladeBuchen, ladeTafel, ladungAnkunft, leseRuf, leserHoertUmzug, linieStossLesen, linieStossen, loopGabe, loopVorUrteil, manifestFormWechsel, mitteAus, mitteWeg, nebenRuf, nervEigen, nervGlied, nervWo, nervZeilen, ohneStand, opt, ortGleich, path, pngHelle, pulsSeite, raumDa, raumWiederkehr, raumZeile, root, rufe, scheinVorBoot, schirmBild, schirmBuchNeu, schirmBuchen, schirmKurz, schnappWahl, schubUrteil, schwarzUhr, schwarzUrteil, schwundFehlt, seitenTeile, selbstTaeter, spielRot, navigationsWurf, SELBST_EREIGNIS_MS, selbsttestEnde, speicherFalte, heapJeTausch, heapJeTauschNerv, seiteJeTauschNerv, speicherOrte, speicherReise, stammLib, standSag, stimmeNeu, stimmeOffen, stimmeSteht, streifenWechsel, studioFensterFallen, tauschGebuchtJe, totenschein, tuerDa, tuerEinreihen, tuerFreiAbwarten, tuerUebergeben, tuerWahl, umzugHalter, umzugLaeuftZeile, urteilAblegen, urteilAus, urteilGesetz, urteilLeitern, urteilWelt, urteilZeilen, wacheBefehlSelbsttest, weltFassung, weltStandSelbsttest, weltStudioSeiten, weltZeile, werkbankRuf, werkzeugStempel, werkzeugZeile, werkzeugeFehlen, wundenAmTaeter, wundenZeilen, wurzelBuecher, zeugenBuchen, zugReihe, zurueckBaum, zurueckBetreff, zurueckHalbiere } = WERKBANK_NAMEN; // prettier-ignore

async function folgeBefehl() {
    if (SELBST) {
        const gl = await folgeGliedSelbsttest();
        const f = [...(await folgeAnkunftSelbsttest()), ...folgeNachleseSelbsttest(), ...weltStandSelbsttest(), ...gl];
        if (gl.mass) console.log(`GLIED · Takt der Lesung 40 ms, Nachlese hält 300 ms: die Landung bricht sie nach ${gl.mass.bruchMs} ms · ${gl.mass.lesungen} Lesungen, längste Lücke ${gl.mass.lueckeMs} ms`); // prettier-ignore
        // (A115) die Mutanten der Frist: ohne Frist hängt die Runde, ohne eigenen Takt schweigt die Lesung — beide machen ihn rot
        for (const m of ["ohne-frist", "lesung-im-schritt"]) if (!(await folgeGliedSelbsttest(m)).length) f.push(`folgeGliedSelbsttest: die Mutante „${m}“ bleibt grün`); // prettier-ignore
        const M = [
            { id: "koerper", scripts: ["koerper-core.js"] },
            { id: "phyto", scripts: ["phyto-core.js", "foundry-core.js"] },
        ];
        const soll = (dateien, kerne, laden, stamm = "") => {
            const p = folgePlan(dateien, M, wurzelBuecher(`<script src="koerper-core.js?v=1"></script><script src="welt-licht.js?v=1" defer></script>`, M)); // prettier-ignore
            if (p.kerne.join() !== kerne || p.laden.join() !== laden || p.stamm.join() !== stamm) f.push(`folgePlan(${dateien.join(", ")}) = [${p.kerne.join()}] [${p.laden.join()}] [${p.stamm.join()}], Soll [${kerne}] [${laden}] [${stamm}]`); // prettier-ignore
        };
        // DAS BILD LEBT ODER IST TOT (`bildUrteil`, `bildZeile`): der Zähler steht → tot nach der Frist (≤ 30 s gemeldet); er läuft mit
        // 0 Rufen bei bereiter Welt → tot; der Ladeschirm → nicht tot bis zu seiner Frist; das lebende Bild, ein Akt, die ruhende Welt → nie
        {
            const S = (o) => ({ herkunft: 1, bilder: 100, rufe: 900, bereit: true, lade: false, tausch: false, loop: true, verloren: false, verdeckt: false, ...o }); // prettier-ignore
            const lauf = (proben, aktEnde = null, seite = pulsSeite, tempo) => {
                let st = null, erst = null; // prettier-ignore
                for (const [t, s, ruht] of proben) {
                    const u = bildUrteil(st, seite(s), { jetzt: t * 1000, ruht: ruht || null, aktEnde, tempo });
                    st = u.stand;
                    if (u.tot && erst == null) erst = [t, u.tot];
                }
                return erst;
            };
            const steht = lauf([[0, S()], [10, S({ bilder: 160 })], [20, S({ bilder: 160 })], [30, S({ bilder: 160 })], [40, S({ bilder: 160 })]]); // prettier-ignore
            if (!steht || steht[0] !== 30 || !/kein neues Bild seit 20 s/.test(steht[1])) f.push(`bildUrteil Zähler steht: ${JSON.stringify(steht)}`); // prettier-ignore
            const leer = lauf([[0, S()], [10, S({ bilder: 160, rufe: 0 })], [20, S({ bilder: 220, rufe: 0 })], [30, S({ bilder: 280, rufe: 0 })]]); // prettier-ignore
            if (!leer || leer[0] !== 30 || !/0 Zeichen-Rufe/.test(leer[1])) f.push(`bildUrteil 0 Rufe bei bereit: ${JSON.stringify(leer)}`);
            const lade = lauf([[0, S({ lade: true, bilder: 3 })], [10, S({ lade: true, bilder: 3 })], [200, S({ lade: true, bilder: 3 })], [250, S({ bilder: 9 })], [260, S({ bilder: 70 })]]); // prettier-ignore
            if (lade) f.push(`bildUrteil Ladeschirm ist kein totes Bild: ${JSON.stringify(lade)}`);
            const ladeEwig = lauf([[0, S({ lade: true })], [150, S({ lade: true })], [300, S({ lade: true })]]);
            if (!ladeEwig || ladeEwig[0] !== 300 || !/Ladeschirm steht seit 300 s/.test(ladeEwig[1])) f.push(`bildUrteil Ladeschirm über der Frist: ${JSON.stringify(ladeEwig)}`); // prettier-ignore
            // die kalte Ankunft der 1050 (fluss 33, Mutante „die Frist zählt ab dem Beginn des Ladens“): 19 min Ladeschirm, die Seite regt sich
            // je Schlag → nie tot; danach steht ihre Regung 300 s → tot, die Zeile nennt beides
            const kalt = lauf([...Array.from({ length: 115 }, (_, i) => [i * 10, S({ lade: true, bilder: 3, abrufe: i >> 1 })]), ...[1150, 1300, 1450].map((t) => [t, S({ lade: true, bilder: 3, abrufe: 57 })])]); // prettier-ignore
            if (!kalt || kalt[0] !== 1450 || !/seit 1450 s, ohne Regung seit 310 s/.test(kalt[1])) f.push(`bildUrteil die kalte Ankunft, die sich regt: ${JSON.stringify(kalt)}`); // prettier-ignore
            const wechsel = lauf([[0, S({ tausch: true, lade: true })], [120, S({ tausch: true, lade: true })]]);
            if (!wechsel || !/Welt-Wechsel am Ort steht seit 120 s/.test(wechsel[1])) f.push(`bildUrteil Welt-Wechsel über der Frist: ${JSON.stringify(wechsel)}`); // prettier-ignore
            const lebend = lauf([0, 10, 20, 30, 40, 50].map((t) => [t, S({ bilder: 100 + 60 * t })]));
            if (lebend) f.push(`bildUrteil lebendes Bild: ${JSON.stringify(lebend)}`);
            const akt = lauf([[0, S()], [10, S(), "ein Akt hält die Tür"], [20, S(), "ein Akt hält die Tür"], [30, S(), "ein Akt hält die Tür"], [40, S({ bilder: 101 })]]); // prettier-ignore
            if (akt) f.push(`bildUrteil ein Akt hält den Loop gewollt: ${JSON.stringify(akt)}`);
            // die stumme Seite nach einem Akt der Welt (Umstellen → Laden): 22 s Stau ist kein Tod, erst die Frist des Ladens; ohne Akt tot nach 20 s
            const stau = lauf([[0, S()], [10, null], [32, null], [40, S({ bilder: 400 })]], 0);
            if (stau) f.push(`bildUrteil stumme Seite nach dem Umstellen ist Stau, kein Tod: ${JSON.stringify(stau)}`);
            const stauEwig = lauf([[0, S()], [100, null], [200, null], [300, null]], 0);
            if (!stauEwig || stauEwig[0] !== 300 || !/Frist des Ladens 300 s/.test(stauEwig[1])) f.push(`bildUrteil stumme Seite über der Ladefrist: ${JSON.stringify(stauEwig)}`); // prettier-ignore
            const laedtStumm = lauf([[0, S({ lade: true })], [10, null], [100, null], [200, S({ bilder: 5 })]]);
            if (laedtStumm) f.push(`bildUrteil Ladeschirm, dann stumm: ${JSON.stringify(laedtStumm)}`);
            if (!heilKreist(1000, 1000 + 300000) || heilKreist(1000, 1000 + 700000) || heilKreist(null, 5)) f.push("heilKreist: zweimal binnen 600 s kreist, danach nicht, nie geheilt nie"); // prettier-ignore
            // DER GRIFF DES HERZSCHLAGS (fluss 46, `bildGriff`) — die drei Tode der Nacht 6./7.12. als Fälle: Radeon 21:58:58Z (Akt 725
            // folge · tausch endete 15 s davor, „kein neues Bild … 22 Bilder“), 22:26:59Z (Akt 741, 20 s davor), OMEN 00:22:57 („0 Zeichen-
            // Rufe … 109266 Bilder“ nach Schau und Lesen): beim ersten Urteil ein Anstoß mit dem Namen des Akts, nie ein Laden (Soll 0 von
            // 3); steht das Bild 20 s nach dem Anstoß noch, lädt die Werkbank (Soll 1 von 1); die stumme Seite heilt sofort, die Heilung kreist nie
            {
                const J = 1e9, akt = (nr, vorS, was = "tausch") => ({ nr, autor: "folge", was, ende: J - vorS * 1000 }); // prettier-ignore
                const tode = [
                    [{ tot: "kein neues Bild seit 20 s bei bereiter Welt (22 Bilder) — der Loop läuft, die Seite zeichnet nicht" }, S({ bilder: 22 }), akt(725, 15)],
                    [{ tot: "kein neues Bild seit 20 s bei bereiter Welt (22 Bilder) — der Loop läuft, die Seite zeichnet nicht" }, S({ bilder: 22 }), akt(741, 20)],
                    [{ tot: "das Bild zeichnet seit 20 s 0 Zeichen-Rufe bei bereiter Welt (schwarz, 109266 Bilder)" }, S({ bilder: 109266, rufe: 0 }), akt(9, 5, "schau")],
                ]; // prettier-ignore
                const griffe = (fn) => tode.map(([u, s, a]) => fn(u, s, { anstoss: null, letzterAkt: a, geheilt: null, jetzt: J }));
                const g1 = griffe(bildGriff);
                const geladen = g1.filter((g) => g.griff === "heilen").length;
                if (geladen || g1.some((g, i) => g.griff !== "anstoss" || !new RegExp(`Akt ${tode[i][2].nr} \\(folge · `).test(g.zeile))) f.push(`bildGriff: die drei Tode der Nacht luden ${geladen} von 3 neu (Soll 0, je ein Anstoß mit dem Akt) — ${JSON.stringify(g1)}`); // prettier-ignore
                const zwei = bildGriff(tode[0][0], tode[0][1], { anstoss: J - 20000, letzterAkt: tode[0][2], geheilt: null, jetzt: J });
                if (zwei.griff !== "heilen" || !/auch 20 s nach dem Anstoß/.test(zwei.zeile)) f.push(`bildGriff: das Bild steht nach dem Anstoß noch — Soll heilen, ist ${JSON.stringify(zwei)}`); // prettier-ignore
                const stumm = bildGriff({ tot: "die Seite antwortet seit 20 s nicht (der Haupt-Faden steht)" }, null, { anstoss: null, letzterAkt: null, geheilt: null, jetzt: J }); // prettier-ignore
                const kreist = bildGriff(tode[0][0], tode[0][1], { anstoss: J - 20000, letzterAkt: null, geheilt: J - 100000, jetzt: J });
                const vorn = bildGriff(tode[0][0], S({ bilder: 22, verdeckt: true }), { anstoss: null, letzterAkt: null, geheilt: null, jetzt: J });
                if (stumm.griff !== "heilen" || kreist.griff !== "kreist" || vorn.griff !== "vorn") f.push(`bildGriff: stumme Seite heilt, Kreis lädt nicht, verdeckter Tab vorn — ${JSON.stringify([stumm, kreist, vorn])}`); // prettier-ignore
                // die Mutante der Regel bis fluss 46 (das erste Urteil über ein stehendes Bild lädt neu) fällt hier
                const alt = (u, s, z) => (s && s.verdeckt ? { griff: "vorn" } : heilKreist(z.geheilt, z.jetzt) ? { griff: "kreist" } : { griff: "heilen", zeile: "" }); // prettier-ignore
                if (!griffe(alt).some((g) => g.griff === "heilen")) f.push("Mutante (das erste Urteil lädt neu) blieb grün");
                // im Lauf: das Bild steht ab 0 s → Anstoß beim ersten Urteil (20 s), das Urteil zählt neu, Laden erst beim zweiten (50 s)
                let [stand, anstoss, wege] = [null, null, []];
                for (const t of [0, 10, 20, 30, 40, 50, 60]) {
                    const u = bildUrteil(stand, pulsSeite(S({ bilder: 160 })), { jetzt: t * 1000, ruht: null, aktEnde: null });
                    stand = u.stand;
                    if (!u.tot) continue;
                    const g = bildGriff(u, S({ bilder: 160 }), { anstoss, letzterAkt: null, geheilt: null, jetzt: t * 1000 });
                    wege.push(`${t}:${g.griff}`);
                    if (g.griff === "anstoss") [anstoss, stand] = [t * 1000, null];
                    else break; // derselbe Tod steht (`puls.tot`), die Heilung läuft
                }
                if (wege.join(" ") !== "20:anstoss 50:heilen") f.push(`bildGriff im Lauf: ${wege.join(" ")}, Soll 20:anstoss 50:heilen`);
            }
            // DAS VERLORENE GERÄT HEILT DIE TÜR SELBST (A146) — der Fall der Meister-Welt :4496 am 15.12.: verloren 12:32:02Z, geheilt
            // 12:32:12Z, wieder verloren 12:32:52Z, die Hand erst 12:43:32Z (11,6 min ohne Bild). Soll: Karte da → heilt nach der Pause der
            // Serie (≤ 2 min ohne Bild); Karte fort oder nur der Rückfall → heilt nicht und nennt es; keine Zeile ruft „die Hand“
            {
                const N = WERKBANK_NAMEN, T = (m, s) => Date.UTC(2026, 11, 15, 12, m, s); // prettier-ignore
                const uV = { tot: "das Gerät der GPU ist verloren (device lost) — kein Bild kommt mehr" }, sV = { verloren: true }; // prettier-ignore
                const karte = { da: true, rueckfall: false, name: "amd rdna-3" };
                const zeilen = [];
                const griff = (z) => {
                    const g = bildGriff(uV, sV, z);
                    zeilen.push(g.zeile);
                    return g;
                };
                // im Lauf je Schlag (10 s): das Gerät ist verloren in [12:32:02, Heilung 1) und ab 12:32:52 bis Heilung 2
                let [heilungen, seit, geheilt, ohneBildMs, wege] = [[], null, null, 0, []];
                for (let t = T(32, 2); t <= T(45, 2); t += 10000) {
                    const tot = heilungen.length === 0 || (heilungen.length === 1 && t >= T(32, 52));
                    if (!tot) {
                        seit = null;
                        continue;
                    }
                    if (seit == null) seit = t;
                    const g = griff({ anstoss: null, letzterAkt: null, geheilt, heilungen, karte, seit, jetzt: t });
                    wege.push(`${new Date(t).toISOString().slice(14, 19)}:${g.griff}`);
                    if (g.griff !== "heilen") continue;
                    ohneBildMs += t - seit;
                    [geheilt, heilungen, seit] = [t, [...heilungen, t], null];
                    if (heilungen.length === 2) break;
                }
                if (heilungen.length !== 2 || ohneBildMs / 60000 > 2 || wege.join(" ") !== "32:02:heilen 32:52:wartet 33:02:heilen") f.push(`das verlorene Gerät im Fall 15.12. 13:32: ${wege.join(" ")} · ${(ohneBildMs / 60000).toFixed(1)} min ohne Bild (Soll 32:02:heilen 32:52:wartet 33:02:heilen, ≤ 2 min)`); // prettier-ignore
                const zu = { anstoss: null, letzterAkt: null, geheilt: T(32, 12), heilungen: [T(32, 12)], seit: T(32, 52), jetzt: T(33, 22) };
                const fort = griff({ ...zu, karte: { da: false, name: null } }), stumm = griff({ ...zu, karte: null }), weich = griff({ ...zu, karte: { da: true, rueckfall: true, name: "SwiftShader" } }); // prettier-ignore
                if ([fort, stumm, weich].some((g) => g.griff !== "ohne karte" || !/heilt nicht/.test(g.zeile))) f.push(`das verlorene Gerät ohne Karte heilt nicht und nennt es: ${JSON.stringify([fort, stumm, weich])}`); // prettier-ignore
                // die Pause wächst (10 · 20 · 40 s …, Decke 300 s), die Ruhe von 10 min setzt sie zurück, 8 je Stunde sind die Decke
                const serie = (n, abstand) => Array.from({ length: n }, (_, i) => T(0, 0) - (n - i) * abstand);
                const p3 = N.heilPause(serie(3, 30000), T(0, 0)), p9 = N.heilPause(serie(6, 60000), T(0, 0)), ruhe = N.heilPause([T(0, 0) - 660000], T(0, 0)); // prettier-ignore
                const decke = N.heilPause(serie(8, 420000), T(0, 0));
                if (p3.k !== 3 || p3.pauseMs !== 40000 || p9.pauseMs !== 300000 || ruhe.k !== 0 || ruhe.inMs !== 0 || !decke.voll || !(decke.inMs > 0)) f.push(`heilPause (10·2^(k−1) s, Decke 300 s, Ruhe 10 min, 8 je Stunde): ${JSON.stringify([p3, p9, ruhe, decke])}`); // prettier-ignore
                if (griff({ ...zu, heilungen: serie(8, 420000).map((x) => x - T(0, 0) + T(33, 22)), karte }).griff !== "wartet") f.push("das verlorene Gerät: die Decke von 8 Heilungen je Stunde hielt nicht"); // prettier-ignore
                // die Mutante bis A146 (der Kreis hält den Tod, die Zeile ruft die Hand) — keine Zeile dieses Laufs trägt sie
                zeilen.push(bildGriff({ tot: "kein neues Bild seit 20 s bei bereiter Welt (22 Bilder) — der Loop läuft, die Seite zeichnet nicht" }, S({ bilder: 22 }), { anstoss: 1e9 - 20000, letzterAkt: null, geheilt: 1e9 - 100000, jetzt: 1e9 }).zeile); // prettier-ignore
                if (zeilen.some((z) => /braucht die Hand/.test(z))) f.push(`eine Zeile der Tür ruft die Hand, die die Wand verweigert: ${zeilen.find((z) => /braucht die Hand/.test(z))}`); // prettier-ignore
                // der Täter: das Fenster, das zur Zeit des Verlusts die Karte hielt (das längste Bild zuerst), nie eines, das lange zu war
                const buch = [
                    { id: "s", fenster: "Studio :4471 · Entwurf artifacts/entwurf/vulkan/index.html", autor: "platz5", ab: T(31, 30) },
                    { id: "b", fenster: "Bühne :4472", autor: "platz3", ab: T(20, 0) },
                    { id: "b", ende: T(25, 0), ms: 900 },
                    { id: "k", fenster: "Studio :4473 · Entwurf artifacts/entwurf/kiesel/index.html", autor: "platz4", ab: T(31, 0) },
                    { id: "k", ende: T(31, 50), ms: 40 },
                ]; // prettier-ignore
                const taeter = N.karteTaeter(buch, T(32, 2)), keiner = N.karteTaeter(buch.slice(1, 3), T(32, 2)); // prettier-ignore
                const tot = N.karteTaeter([{ id: "v", fenster: "Studio :4471 · Entwurf artifacts/entwurf/vulkan/_az-sicht.html", autor: "platz8", ab: T(20, 0) }], T(32, 2)); // prettier-ignore
                if (tot) f.push(`karteTaeter nennt die offene Zeile eines toten Halters von vor 12 min: ${JSON.stringify(tot)}`);
                if (!taeter || taeter.autor !== "platz5" || keiner) f.push(`karteTaeter (offenes Fenster zur Zeit des Verlusts, nie eines, das 7 min zu war): ${JSON.stringify([taeter, keiner])}`); // prettier-ignore
                if (!(N.KARTE_FRIST_MS > 33 && N.KARTE_FRIST_MS < 2000)) f.push(`KARTE_FRIST_MS ${N.KARTE_FRIST_MS} liegt nicht zwischen einem Bild (33 ms) und TdrDelay (2 s)`); // prettier-ignore
                // das Gitter der Kacheln: die Seite, die die Karte 1817 ms in einem Bild hielt, zeichnet in Kacheln, deren jede unter der halben
                // Frist bleibt; ein leichtes Bild bleibt ganz; die Grenze 8 hält ein Foto unter 64 Bildern
                const gitterBricht = (G) => {
                    const kg = [G(1817, 1, N.KARTE_FRIST_MS), G(130, 4, N.KARTE_FRIST_MS), G(16, 4, N.KARTE_FRIST_MS), G(60000, 1, N.KARTE_FRIST_MS)]; // prettier-ignore
                    const kachelMs = (1817 - 16.7) / (kg[0] * kg[0]) + 16.7;
                    return kachelMs > N.KARTE_FRIST_MS / 2 || kg[1] !== 4 || kg[2] !== 1 || kg[3] !== 8 ? JSON.stringify([kg, Math.round(kachelMs)]) : ""; // prettier-ignore
                };
                const gb = gitterBricht(N.kachelGitter);
                if (gb) f.push(`kachelGitter (1817 ms ganz → jede Kachel ≤ halbe Frist, im Gitter 4 gemessen bleibt 4, leicht → 1, Decke 8): ${gb}`); // prettier-ignore
                // Mutante „Kachel misst das ganze Bild“: wer die Zeit einer Kachel für das ganze Bild nimmt, fällt beim zweiten Messen auf 1 zurück
                if (!gitterBricht((ms, g, frist) => Math.min(8, Math.max(1, Math.ceil(Math.sqrt(ms / (frist / 2))))))) f.push("kachelGitter: die Mutante „Kachel misst das ganze Bild“ bleibt still"); // prettier-ignore
            }
            const ohneMotor = lauf([[0, { herkunft: 2, ohneThree: true, dcl: true }]]);
            if (!ohneMotor || ohneMotor[0] !== 0 || !/THREE fehlt/.test(ohneMotor[1])) f.push(`bildUrteil Seite ohne THREE ist tot beim ersten Schlag: ${JSON.stringify(ohneMotor)}`); // prettier-ignore
            // DIE HEILUNG URTEILT AM FORTSCHRITT (werkbank1) — je Fall die Mutante, die den Täter trägt, ROT:
            // (a) GTX 4490 16:10:45: die Seite lädt ihre Bücher (vor DOMContentLoaded, THREE fehlt noch, die Globalen wachsen) → nie tot;
            // Mutante „readyState statt DOMContentLoaded“ (THREE fehlt = gebrochen) lädt sie beim ersten Schlag neu
            const buecher = Array.from({ length: 12 }, (_, i) => [i * 10, { herkunft: 3, ohneThree: true, dcl: false, globale: 300 + 30 * i, abrufe: 120 }]); // prettier-ignore
            const readyState = (s) => (s && s.ohneThree ? { ...pulsSeite(s), gebrochen: "THREE fehlt nach dem Laden der Seite" } : pulsSeite(s));
            if (lauf(buecher)) f.push(`bildUrteil die Seite vor DOMContentLoaded lädt, ohne THREE ist kein Bruch: ${JSON.stringify(lauf(buecher))}`); // prettier-ignore
            if (!lauf(buecher, null, readyState)) f.push("Mutante (readyState statt DOMContentLoaded) blieb grün — der Selbsttest sieht den Täter von 16:10:45 nicht");
            // (b) die Ankunft regt sich nur in ihrem Grund (Abrufe und Globale stehen, der Streu-Takt zählt): 400 s Ladeschirm → nie tot;
            // Mutante „die Regung ohne die Ankunft“ (die alte Unterschrift: Abrufe · Geometrien · Texturen · Logbuch) lädt sie nach 300 s neu
            const grundLauf = Array.from({ length: 41 }, (_, i) => [i * 10, S({ lade: true, bilder: 3, abrufe: 250, ankunft: { art: "laden", grund: `streuLod ${20 * i}/820`, stufen: { boden: null }, max: {} } })]); // prettier-ignore
            if (lauf(grundLauf)) f.push(`bildUrteil die Ankunft, die sich in ihrem Grund regt: ${JSON.stringify(lauf(grundLauf))}`);
            if (!lauf(grundLauf, null, (s) => pulsSeite(s && { ...s, ankunft: null }))) f.push("Mutante (Regung ohne die Ankunft) blieb grün — der Selbsttest sieht den Fortschritt der Ankunft nicht");
            // (c) das Gerät im eigenen Tempo: je 150 s eine Regung, dann 310 s Stille → nicht tot (Frist 3 × 150 s); 500 s Stille → tot;
            // Mutante „feste Frist“ (tempo 0) lädt sie nach 300 s neu
            const zaeh = [0, 150, 300, 450].map((t, i) => [t, S({ lade: true, bilder: 3, abrufe: i })]).concat([[600, S({ lade: true, bilder: 3, abrufe: 3 })], [760, S({ lade: true, bilder: 3, abrufe: 3 })]]); // prettier-ignore
            const zaehEwig = zaeh.concat([[950, S({ lade: true, bilder: 3, abrufe: 3 })]]);
            if (lauf(zaeh)) f.push(`bildUrteil das langsame Gerät im eigenen Tempo: ${JSON.stringify(lauf(zaeh))}`);
            if (!lauf(zaehEwig) || lauf(zaehEwig)[0] !== 950) f.push(`bildUrteil das langsame Gerät ohne Regung über 3 × seiner Lücke: ${JSON.stringify(lauf(zaehEwig))}`); // prettier-ignore
            if (!lauf(zaeh, null, pulsSeite, 0)) f.push("Mutante (feste Frist statt Tempo) blieb grün — der Selbsttest sieht das langsame Gerät nicht");
            // DER LADESCHIRM HAT EINEN NAMEN (`schirmBuchen`): die erste Ankunft trägt ihre Ladung (17:28:44 Heilung → 17:40 Schirm), der
            // Welt-Wechsel am Ort den Akt, ein Schirm ohne alles zählt `ohne`; das Ende trägt die Dauer
            {
                const SB = schirmBuchNeu(0);
                const LB = { letzte: [{ um: new Date(1000).toISOString(), klasse: "Heilung", text: "DAS BILD IST TOT", autor: null }] };
                const k = (t, akt) => ({ jetzt: t, ladeBuch: LB, akt });
                const z1 = schirmBuchen(SB, { herkunft: 1300, lade: true }, k(11000));
                schirmBuchen(SB, { herkunft: 1300, lade: true }, k(21000));
                schirmBuchen(SB, { herkunft: 1300, bereit: true }, k(700000));
                const z2 = schirmBuchen(SB, { herkunft: 1300, lade: true, tausch: true }, k(800000, { nr: 9, autor: "gtx", was: "tausch", ende: 790000 }));
                schirmBuchen(SB, { herkunft: 1300, bereit: true }, k(810000));
                const z3 = schirmBuchen(SB, { herkunft: 1300, lade: true }, k(2000000));
                const zl = schirmBuchen(SB, { herkunft: 9e9, lade: true }, k(2100000));
                const ok = z1.klasse === "Ladung: Heilung" && SB.letzte[0].dauerS === 689 && z2.klasse === "Welt-Wechsel am Ort" && /Akt 9 \(gtx · tausch\)/.test(z2.ursache) && z3.klasse === SCHIRM_OHNE && zl.klasse === "Ladung: selbst" && SB.n === 4 && SB.ohne === 1; // prettier-ignore
                if (!ok) f.push(`schirmBuchen: ${JSON.stringify(SB)}`);
                const bild = schirmBild(SB, { stand: { regung: 2090000 }, ankunft: { steht: null, grund: "Dorf offen 1" } }, 2100000);
                if (!bild.jetzt || bild.jetzt.regungVorS !== 10 || bild.jetzt.grund !== "Dorf offen 1" || bild.ohne !== 1) f.push(`schirmBild: ${JSON.stringify(bild)}`);
                const w = [weltZeile({ ladeschirm: { jetzt: { klasse: "Ladung: Heilung", ursache: "x", seitS: 40, regungVorS: 3, grund: "Dorf offen 1" } } }), weltZeile({ ankunft: { art: "laden", seitS: 655, stufen: { boden: 286.2, bauten: null }, steht: null, grund: "Dorf offen 1" } }), weltZeile({ ankunft: { art: "laden", steht: 412.5 } })]; // prettier-ignore
                if (!/^WELT LADESCHIRM seit 40 s — Ladung: Heilung: x · letzte Regung vor 3 s · offen: Dorf offen 1$/.test(w[0]) || !/^WELT LÄDT seit 655 s \(laden\) — Stufen boden 286 s · bauten offen · offen: Dorf offen 1$/.test(w[1]) || w[2] !== "WELT STEHT (Ankunft laden stand nach 413 s)") f.push(`weltZeile: ${JSON.stringify(w)}`); // prettier-ignore
            }
            // DIE ANKUNFT HÄLT DEN FADEN (werkbank1, Täter 18:57:43 UTC): bereit, Ankunft offen, der Faden steht 90 s → nie tot; das Bild steht,
            // die Ankunft regt sich → nie tot; Mutante „die Ankunft zählt nicht“ (ohne `ankunft`) → tot nach 20 s
            if (!scheinVorBoot({ um: 1000 }, 100000, 50) || scheinVorBoot({ um: 60000 }, 100000, 50) || !scheinVorBoot({}, 100000, 50)) f.push("scheinVorBoot: ein Schein vor dem Start des Geräts gehört keinem lebenden Prozess, einer danach schon");
            const A = (g) => ({ art: "laden", steht: null, grund: g, stufen: {}, max: {} });
            const stummAnk = [[0, S({ ankunft: A("Wald 266") })], [10, null], [30, null], [60, null], [90, null], [100, S({ bilder: 400, ankunft: A("Wald 300") })]]; // prettier-ignore
            const standAnk = [0, 10, 20, 30, 40, 60, 90].map((t, i) => [t, S({ bilder: 100, ankunft: A(`Wald ${266 + i}`) })]);
            const ohneAnk = (s) => pulsSeite(s && { ...s, ankunft: null });
            if (lauf(stummAnk) || lauf(standAnk)) f.push(`bildUrteil die Ankunft hält den Faden: ${JSON.stringify([lauf(stummAnk), lauf(standAnk)])}`); // prettier-ignore
            if (!lauf(stummAnk, null, ohneAnk) || !lauf(standAnk, null, ohneAnk)) f.push("Mutante (die Ankunft zählt nicht) blieb grün — der Selbsttest sieht die Heilungen 10 und 11 nicht");
            const standGestanden = lauf([0, 10, 20, 30].map((t) => [t, S({ bilder: 100, ankunft: { art: "laden", steht: 40 } })]));
            if (!standGestanden || standGestanden[0] !== 20) f.push(`bildUrteil die gestandene Ankunft, das Bild steht: ${JSON.stringify(standGestanden)}`);
            const stumm = lauf([[0, S()], [10, null], [20, null], [30, null]]);
            if (!stumm || stumm[0] !== 20 || !/antwortet seit 20 s nicht/.test(stumm[1])) f.push(`bildUrteil die Seite antwortet nicht: ${JSON.stringify(stumm)}`); // prettier-ignore
            const neu = lauf([[0, S({ bilder: 5000 })], [10, S({ herkunft: 2, bilder: 4 })], [20, S({ herkunft: 2, bilder: 60 })]]);
            if (neu) f.push(`bildUrteil eine neue Seite zählt neu: ${JSON.stringify(neu)}`);
            const z1 = bildZeile(null, { bild: { tot: "kein neues Bild seit 20 s" } });
            const z2 = bildZeile(z1.wort, { heilt: { grund: "DAS BILD IST TOT: x", seitS: 4 }, bild: { tot: "x" } });
            const z3 = bildZeile(z2.wort, { bild: { tot: null, bilder: 80, rufe: 700 } });
            const z4 = bildZeile(z3.wort, { bild: { tot: null } });
            const z5 = bildZeile(null, {});
            if (!/^ROT: DAS BILD IST TOT/.test(z1.zeile) || !/^ROT: DIE WELT HEILT seit 4 s/.test(z2.zeile) || !/^GEHEILT: .*80 Bilder, 700/.test(z3.zeile) || z4.zeile || z5.zeile) f.push(`bildZeile: ${JSON.stringify([z1, z2, z3, z4, z5])}`); // prettier-ignore
            // DIE WERKZEUGE FEHLEN (fluss 33, Mutante „der Schlag prüft nur THREE“): die bereite Seite ohne den Stempel der Tür fehlt,
            // die ladende, die wechselnde, die ohne Motor und die mit dem Stempel nie
            const B = (o) => ({ herkunft: 1, bilder: 9, rufe: 300, bereit: true, lade: false, tausch: false, loop: true, ...o });
            const wf = [werkzeugeFehlen(B({ werkzeug: null }), "7:1"), werkzeugeFehlen(B({ werkzeug: "6:1" }), "7:1"), werkzeugeFehlen(B({ werkzeug: "7:1" }), "7:1"), werkzeugeFehlen(B({ lade: true }), "7:1"), werkzeugeFehlen(B({ tausch: true }), "7:1"), werkzeugeFehlen(B({ bereit: false }), "7:1"), werkzeugeFehlen({ herkunft: 1, gebrochen: "THREE fehlt" }, "7:1"), werkzeugeFehlen(null, "7:1")]; // prettier-ignore
            if (wf.join() !== "true,true,false,false,false,false,false,false") f.push(`werkzeugeFehlen: ${wf.join()}`);
            const wz1 = werkzeugZeile(null, { werkzeuge: { n: 1, wo: "der Herzschlag der Tür", fehlten: ["__loop", "__buehne"], ms: 840, um: new Date(1e12).toISOString() } }, 1e12 + 5000); // prettier-ignore
            const wz2 = werkzeugZeile(wz1.n, { werkzeuge: { n: 1, wo: "x", fehlten: [], ms: 1, um: new Date(1e12).toISOString() } }, 1e12 + 9000);
            const wz3 = werkzeugZeile(null, { werkzeuge: { n: 4, wo: "x", fehlten: [], ms: 1, um: new Date(1e12).toISOString() } }, 1e12 + 700000);
            const wz4 = werkzeugZeile(3, {});
            if (!/^WERKZEUGE FEHLTEN der Seite \(__loop, __buehne\) — der Herzschlag der Tür: .* 840 ms/.test(wz1.zeile) || wz2.zeile || wz3.zeile || wz3.n !== 4 || wz4.zeile || wz4.n !== 3) f.push(`werkzeugZeile: ${JSON.stringify([wz1, wz2, wz3, wz4])}`); // prettier-ignore
            // DER STOSS DER LINIE (fluss 33, Mutante „die Folge schläft ihren Takt“): ohne Stoß schläft sie ganz, ein Stoß weckt sie im nächsten Blick
            const sd = path.join(require("os").tmpdir(), `anazh-stoss-selbst-${process.pid}.json`);
            linieStossen("a".repeat(40), "radeon", sd);
            const um0 = linieStossLesen(sd).um;
            const still = await folgeSchlaf(60, um0, () => linieStossLesen(sd), 10);
            setTimeout(() => linieStossen("b".repeat(40), "omen", sd), 30);
            const weck = await folgeSchlaf(5000, um0, () => linieStossLesen(sd), 10);
            fs.rmSync(sd, { force: true });
            if (still || !weck || weck.geraet !== "omen" || weck.kopf !== "b".repeat(40) || weck.wartete > 1000) f.push(`folgeSchlaf: ohne Stoß ${JSON.stringify(still)} · mit Stoß ${JSON.stringify(weck)} (Soll null · omen ≤ 1 s)`); // prettier-ignore
        }
        soll(["koerper-core.js", "scripts/werkbank.cjs", "CLAUDE.md", "package.json"], "koerper", "");
        soll(["phyto-core.js", "foundry-core.js"], "phyto", "");
        soll(["koerper-core.js", "stamm/dienst.js", ".github/workflows/check.yml", "spec/abnahme/soll-tafel.json"], "koerper", "", "stamm/dienst.js");
        soll(["stamm/siedlung-bewohner.js", "index.html"], "", "index.html", "stamm/siedlung-bewohner.js");
        // die Studio-Seite worlds/fachwerk/index.html gehört dem Reiter (fluss 21): bis hier lud sie die Welt neu
        soll(["index.html", "worlds/fachwerk/index.html", "worlds/tor-ziele.json", ".gitignore"], "", "index.html,worlds/tor-ziele.json");
        soll(["welt-licht.js", "koerper-core.js"], "koerper", "", "welt-licht.js");
        // der Faden des Gesetzes tauscht heiß: sein Name kommt aus der Quelle des Stamms, nie aus einer Liste der Werkbank
        const faden = fadenBuch('AnazhRealm.FADEN_QUELLE = Object.freeze({\n    faden: "voxel-worker.js",\n    kerne: []');
        if (faden.join() !== "voxel-worker.js") f.push(`fadenBuch = [${faden.join()}], Soll [voxel-worker.js]`);
        {
            const p = folgePlan(["voxel-worker.js", "stamm/dienst.js"], M, faden);
            if (p.laden.length || p.stamm.join() !== "voxel-worker.js,stamm/dienst.js") f.push(`folgePlan(voxel-worker.js) = laden [${p.laden.join()}] stamm [${p.stamm.join()}], Soll laden [] stamm [voxel-worker.js,stamm/dienst.js]`); // prettier-ignore
        }
        // DIE FOLGE HÄLT SICH SELBST: ein Buch des Werkzeugs, dessen Platte sich nach dem ersten Blick änderte, steht beim Namen (ein
        // später geladenes zählt ab seinem ersten Blick, ein Buch außerhalb von scripts/ nie); der Hüter lebt, ein toter Prozess nicht
        {
            const L = (n) => path.join(root, "scripts", "lib", n);
            const t = { [WERKBANK]: 1, [L("a.cjs")]: 1, [L("b.cjs")]: 5, [path.join(root, "x.js")]: 1 };
            const cache = [L("a.cjs"), path.join(root, "x.js")];
            const blick = eigenerCode(() => cache, (f) => t[f]);
            const b0 = blick().join();
            (t[L("a.cjs")] = 2), (t[path.join(root, "x.js")] = 9), cache.push(L("b.cjs"));
            const b1 = blick().join();
            t[L("b.cjs")] = 6;
            const b2 = blick().join();
            if (`${b0} | ${b1} | ${b2}` !== " | scripts/lib/a.cjs | scripts/lib/a.cjs,scripts/lib/b.cjs") f.push(`eigenerCode: ${b0} | ${b1} | ${b2}`); // prettier-ignore
            if (!folgeHueterLebt(process.pid) || folgeHueterLebt(2147483646)) f.push("folgeHueterLebt: der eigene Prozess lebt nicht oder ein toter lebt");
            // DER WACHHUND (A65): das Urteil still vor dem ersten Schlag und bis zur Frist, rot danach; der echte Hüter beendet ein
            // Kind, das einmal schlägt und dann hängt (Atomics.wait, wie ein git fetch ohne Frist), und startet es neu — ein Kind, das
            // schlägt und endet, nennt er STARB und nie HING
            const U = (herz, jetzt) => folgeHerzUrteil({ herz, jetzt, frist: 300000 }).lebt;
            if (folgeHerzFrist(15000) !== 300000 || folgeHerzFrist(60000) !== 600000 || !U(0, 9e12) || !U(1000, 301000) || U(1000, 301001)) f.push("folgeHerzFrist/folgeHerzUrteil: die Frist oder das Urteil weicht vom Band ab (300 s, 10 Takte, still vor dem ersten Schlag)"); // prettier-ignore
            // EINE FOLGE JE TÜR: der ältere lebende Hüter derselben Tür hält den neuen; sein Kind, die fremde Tür, die einmalige
            // Folge und mein eigenes Kind halten nie — Mutante (der Jüngere gewinnt) feuert
            {
                const F = (pid, ppid, cmd, seit) => ({ pid, ppid, cmd: `node scripts/werkbank.cjs folge --von origin/welt ${cmd}`, seit });
                const L = [F(10, 1, "--port 4496", "2026-12-15T04:45:00+01:00"), F(11, 10, "--port 4496", "2026-12-15T04:45:01+01:00"), F(20, 2, "--port 4496", "2026-12-15T11:13:43+01:00"), F(21, 20, "--port 4496", "2026-12-15T11:13:44+01:00"), F(30, 3, "--port 4851", "2026-12-15T01:00:00+01:00"), F(40, 4, "--einmal --port 4496", "2026-12-15T01:00:00+01:00")]; // prettier-ignore
                const nur = (pids) => L.filter((p) => pids.includes(p.pid));
                if (folgeAndere(L, 20, 4496) !== 10 || folgeAndere(L, 10, 4496) !== null || folgeAndere(L, 21, 4496) !== 10 || folgeAndere(nur([20, 21, 30, 40]), 20, 4496) !== null || folgeAndere(L, 99, 4496) !== 10) f.push("folgeAndere: EINE Folge je Tür hält nicht (der Ältere hält den Neuen, sonst keiner)"); // prettier-ignore
                const jung = (l, ich) => folgeAndere(l.map((p) => ({ ...p, seit: p.seit && new Date(9e12 - Date.parse(p.seit)).toISOString() })), ich, 4496); // prettier-ignore
                if (jung(L, 20) === 10) f.push("folgeAndere: die Mutante (der Jüngere gewinnt) bleibt still");
            }
            const kindDatei = (n, k) => { const d = path.join(require("os").tmpdir(), `folge-herz-${process.pid}-${n}.cjs`); fs.writeFileSync(d, k); return d; }; // prettier-ignore
            const haengt = kindDatei("haengt", "process.send({ herz: 1, was: 'git fetch' }, () => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 20000));"); // prettier-ignore
            const gesund = kindDatei("gesund", "process.send({ herz: 1, was: 'runde' }, () => setTimeout(() => process.exit(0), 300));");
            const zeilen = [];
            const t0 = Date.now();
            await folgeHueter(() => "--", { argv: [haengt], frist: 800, max: 2, sag: (z) => zeilen.push(z) });
            const hangS = (Date.now() - t0) / 1000;
            await folgeHueter(() => "--", { argv: [gesund], frist: 800, max: 1, sag: (z) => zeilen.push(z) });
            for (const d of [haengt, gesund]) fs.rmSync(d, { force: true });
            const hing = zeilen.filter((z) => /HING: .*„git fetch“/.test(z)).length, starb = zeilen.filter((z) => /STARB/.test(z)).length; // prettier-ignore
            if (hing !== 2 || starb !== 1 || zeilen.length !== 3 || hangS > 10) f.push(`folgeHueter: der Wachhund beendete ${hing}/2 hängende Kinder in ${hangS.toFixed(1)} s, ${starb}/1 gesundes STARB — ${zeilen.join(" | ").slice(0, 300)}`); // prettier-ignore
        }
        // DER STAND WARTET IN LESE-RUFEN (nie ein Halter über die Frist), sagt es EINMAL ab 60 s und gibt nach 600 s beim Grund auf;
        // der Streifen nennt beim Rot des Stands den Akt als Täter, die Streifen der Welt stehen je Wechsel EINMAL im Log; der Nerv
        // trägt Autor und Baum und seinen eigenen Streifen
        {
            let t = 0;
            const gesagt = [];
            const antworten = [{ fehler: "ECONNREFUSED" }, { ergebnis: { nein: "das Buch fehlt" } }, ...Array(40).fill({ ergebnis: { nein: "ein Bild der lebenden Welt dauert 4100 ms" } }), { ergebnis: { ms: 31 } }]; // prettier-ignore
            const b = await folgeBereit(async () => antworten.shift(), () => t, async (ms) => void (t += ms), (z) => gesagt.push(z));
            if (b.bildMs !== 31 || b.wartMs !== 84000 || gesagt.length !== 1 || !/seit 60 s — ein Bild der lebenden Welt dauert 4100 ms/.test(gesagt[0])) f.push(`folgeBereit: ${JSON.stringify(b)} · ${gesagt.join(" | ")}`); // prettier-ignore
            t = 0;
            const nie = await folgeBereit(async () => ({ ergebnis: { nein: "der Stamm lebt nicht" } }), () => t, async (ms) => void (t += ms), () => {}).then(() => "gab auf nie", (e) => e.message); // prettier-ignore
            if (!/binnen 600 s nicht bereit für den Stand — der Stamm lebt nicht/.test(nie)) f.push(`folgeBereit ohne Welt: ${nie}`);
            // der Augenblick der Bereitschaft steht am Blick, der sie zuerst sah (nach 9 s), nie am späteren Kopf des Takts; eine
            // Welt, deren Laden die Folge nie sah, nennt keinen
            {
                t = 1000;
                const B = new Map(), z = []; // prettier-ignore
                const w = [{ ergebnis: { herkunft: 0, nein: "der Ladeschirm steht" } }, { ergebnis: { herkunft: 0, nein: "das Buch fehlt" } }, { ergebnis: { herkunft: 0, ms: 20 } }]; // prettier-ignore
                await folgeBereit(async () => w.shift(), () => t, async (ms) => void (t += 2 * ms), (x) => z.push(x), B);
                t = 99000;
                const j = await folgeJung(B, (x) => z.push(x), async () => ({ ergebnis: { herkunft: 0, ms: 20 } }), () => t);
                const B2 = new Map();
                await folgeBereit(async () => ({ ergebnis: { herkunft: 0, ms: 20 } }), () => t, async () => {}, (x) => z.push(x), B2);
                if (B.get(0) !== 9000 || z.length !== 1 || !/die Welt steht nach 9 s .*Ladeschirm weg.* · Grund: OHNE NAMEN/.test(z[0]) || j !== null || B2.get(0) !== 99000) f.push(`weltSteht: ${B.get(0)} · ${B2.get(0)} · ${z.join(" | ")} · ${j}`); // prettier-ignore
                // das Buch der Ladungen (takt 6): je Klasse, je Stunde, ohne Namen — ein Ruf ohne Grund zählt als „ohne Grund“
                const LB = ladeBuchNeu(0);
                ladeBuchen(LB, { klasse: "Heilung", text: "DAS BILD IST TOT" }, 1000);
                ladeBuchen(LB, null, 2000);
                const lb = ladeBild(LB, 7200000);
                if (lb.n !== 2 || lb.ohne !== 1 || lb.je.Heilung !== 1 || lb.jeStunde !== 1 || lb.letzte[1].klasse !== LADE_KLASSE_OHNE) f.push(`ladeBuch: ${JSON.stringify(lb)}`); // prettier-ignore
                // (werk28) das Laden an der Tür vorbei nennt seinen Auslöser: der Fall 8.12. 00:11:44 — Akt 2080 hielt die Tür 34 s, die
                // Seite warf davor; ohne Akt und Zeile sagt er es; der Schirm einer Absage trägt den Satz
                const T0 = 1e6;
                const s1 = selbstTaeter({ halter: { nr: 2080, autor: "fell1", was: "tausch phyto", seit: T0 - 34000 }, zuvor: null, bruch: { um: T0 - 800, text: "WELT-WECHSEL: der Tausch am Ort brach" }, jetzt: T0, art: "reload" }); // prettier-ignore
                const s2 = selbstTaeter({ halter: null, zuvor: { nr: 7, autor: "x", was: "tausch y", ende: T0 - 60000 }, bruch: { um: T0 - 60000, text: "alt" }, jetzt: T0, verworfen: true }); // prettier-ignore
                const s3 = selbstTaeter({ halter: null, zuvor: { nr: 7, autor: "x", was: "tausch y", ende: T0 - 3000 }, bruch: null, jetzt: T0 });
                const sk = schirmKurz({ klasse: "Ladung: selbst", ursache: s1.text });
                if (s1.text !== "die Seite lud sich selbst (reload) · im Akt 2080 (fell1 · tausch phyto, seit 34 s) · zuletzt rot vor 0.8 s: WELT-WECHSEL: der Tausch am Ort brach" || s1.aktNr !== 2080 || s1.autor !== "fell1" || !/^Chrome verwarf .* · kein Akt und keine rote Zeile/.test(s2.text) || s2.aktNr !== null || s3.text !== "die Seite lud sich selbst · 3 s nach Akt 7 (x · tausch y)" || !/^Ladung: selbst — die Seite lud sich selbst \(reload\) · im Akt 2080/.test(sk)) f.push(`selbstTaeter: ${s1.text} | ${s2.text} | ${s3.text} | ${sk}`); // prettier-ignore
                // (platz3, A128) die rote Zeile des Spiels erreicht den Täter: der Melder schreibt console.log „[…] [ERROR] …“ — der Fall der
                // OMEN 14.12. (Akt 8399: „seit 29 s“ ohne Grund); eine Zeile ohne den Kopf des Melders bleibt still, der Wurf der Navigation heißt so
                const zeile = "[AnazhRealm V18.546.658] [ERROR] WELT-WECHSEL: der Tausch am Ort brach (x is not a function at _weltAnkunft) — die Seite lädt neu";
                const r1 = spielRot(zeile);
                const s4 = selbstTaeter({ halter: { nr: 8399, autor: "platz3", was: "tausch", seit: T0 - 29000 }, zuvor: null, bruch: { um: T0 - 400, text: r1 }, jetzt: T0, art: "reload" }); // prettier-ignore
                if (r1 !== zeile.slice(33) || spielRot("[AnazhRealm V18.546.658] [INFO] WELT-WECHSEL steht") !== null || spielRot("der Tausch [ERROR] brach") !== null || spielRot(null) !== null || spielRot(`[x] [ERROR] ${"a".repeat(900)}`).length !== 200) f.push(`spielRot: ${r1}`); // prettier-ignore
                if (!/seit 29 s\) · zuletzt rot vor 0\.4 s: WELT-WECHSEL: der Tausch am Ort brach \(x is not a function at _weltAnkunft\) — die Seite lädt neu$/.test(s4.text)) f.push(`selbstTaeter mit der roten Zeile des Spiels: ${s4.text}`); // prettier-ignore
                if (!navigationsWurf("Execution context was destroyed, most likely because of a navigation.") || navigationsWurf("x is not a function") || navigationsWurf(null) || !(SELBST_EREIGNIS_MS >= 1500)) f.push("navigationsWurf: der Wurf der Navigation heißt nicht so, oder ein Wurf des Buchs heißt Navigation"); // prettier-ignore
            }
            const o = { ziel: "49ff06e4db00", landungen: ["49ff06e4db wetter: x"], taeter: ["49ff06e4db wetter: x"], tat: ["neu geladen (phyto)"], rot: ["DIE WELT STEHT NICHT MEHR — die offene Welt gibt keinen Stand — TÜR: Akt 38 (folge · eval) hielt die Welt 60 s"] }; // prettier-ignore
            const s1 = folgeStreifen(o);
            const s2 = folgeStreifen({ ...o, rot: ["Bildzeit 8 → 40 ms · Täter-Kopf 49ff06e4db wetter: x"] });
            const s3 = folgeStreifen({ ...o, tat: ["keine Datei der Seite"], rot: [] });
            if (!/^FOLGE ROT · der Stand-Akt der Folge, nicht die Landung \(Zug auf 49ff06e4\) · DIE WELT STEHT NICHT MEHR/.test(s1) || s2 !== "FOLGE ROT · 49ff06e4db wetter · Bildzeit 8 → 40 ms" || s3 !== undefined || folgeStreifen({ ...o, tat: ["a", "b"], rot: [] }) !== null) f.push(`folgeStreifen: ${s1} | ${s2} | ${s3}`); // prettier-ignore
            // (bruch1) der KREIS der Landung (FUND 4ced956eaf): der Kreis am Glied Ankunft/Bild, dessen dritter Kopf landet, steht im Streifen —
            // ohne Rot als eigener Satz mit dem landenden Kopf, mit Rot hinter ihm; ein Kreis, den diese Landung nicht trägt, schweigt
            const h = (c) => c.repeat(40);
            const kr = [{ datei: "stamm/dirigent-takt.js", glied: "Ankunft/Bild", woerter: ["bildzeit"], koepfe: [h("1"), h("2"), "49ff06e4db" + "0".repeat(30)] }]; // prettier-ignore
            const ok = kreisDerLandung(kr, ["49ff06e4db" + "0".repeat(30)]);
            const k1 = folgeStreifen({ ...o, rot: [], tat: ["a", "b"], kreis: ok });
            const k2 = folgeStreifen({ ...o, rot: ["Bildzeit 8 → 40 ms · Täter-Kopf 49ff06e4db wetter: x"], kreis: ok });
            if (k1 !== "FOLGE ROT · 49ff06e4db wetter · KREIS stamm/dirigent-takt.js · Glied Ankunft/Bild · 3 Köpfe ohne Kern-Funktion — der nächste Kopf schneidet das Glied im Kern" || k2 !== "FOLGE ROT · 49ff06e4db wetter · Bildzeit 8 → 40 ms · KREIS stamm/dirigent-takt.js · Glied Ankunft/Bild · 3 Köpfe ohne Kern-Funktion" || kreisDerLandung(kr, [h("9")]).length) f.push(`der KREIS im Streifen: ${k1} | ${k2}`); // prettier-ignore
            // (A22b) der Halt der Folge steht ROT im Banner mit der Datei, den Köpfen hinter der Linie und dem Beginn
            const hs = folgeHaeltStreifen({ ziel: "2e357ed03c00", koepfe: ["a", "b", "c"], haelt: "Konflikt des WIP mit origin/welt an referenz/REIHE.csv (WIP ohne Autor, Linie stoff-gang: 1 Konflikt(e) im Dreiweg) — nichts angefasst, der Autor führt" }, "origin/welt", new Date(2026, 11, 10, 0, 49).getTime()); // prettier-ignore
            if (hs !== "FOLGE ROT · HÄLT vor origin/welt 2e357ed0 · 3 Köpfe hinter der Linie seit 00:49 · Konflikt des WIP mit origin/welt an referenz/REIHE.csv (WIP ohne Autor, Linie stoff-gang: 1 Konflikt(e) im Dreiweg)") f.push(`folgeHaeltStreifen: ${hs}`); // prettier-ignore
            // die Wunde zum Täter (fluss 26): ein Rot mit Täter-Kopf steht, das Rot des Stands und ein Schritt ohne Rot nie; dieselbe Zeile einmal
            const wu = folgeWunde({ ...o, rot: ["Bruch-Buch: KERN-TAUSCH fachwerk: wirft beim Laden · Täter-Kopf 85f244f2 x"], taeter: ["85f244f2 MiguellD: feld: y"] }, 5, "RADEON", 4496); // prettier-ignore
            let blatt = { wunden: [{ kopf: "85f244f2", zeile: "KERN-TAUSCH fachwerk: wirft beim Laden", um: 1 }, { kopf: "aaaa111", zeile: "z", um: 0 }] };
            folgeWundeAblegen(wu, () => blatt, (b) => (blatt = b));
            if (!wu || wu.kopf !== "85f244f2" || wu.zeile !== "KERN-TAUSCH fachwerk: wirft beim Laden" || folgeWunde({ ...o, taeter: ["85f244f2 x"] }, 5, "R", 1) !== null || folgeWunde({ ...o, rot: [], taeter: ["85f244f2 x"] }, 5, "R", 1) !== null || blatt.wunden.map((x) => x.um).join() !== "5,0") f.push(`folgeWunde: ${JSON.stringify(wu)} · Blatt ${JSON.stringify(blatt)}`); // prettier-ignore
            // der Rückweg (fluss 27): die Wunde eines fremden Geräts trifft den Baum, der den Kopf landete — einmal, mit dem ersten Tragen;
            // eine alte und eine ohne Kopf fallen im Sieb (die Mutante „gelandet nie lesen“ trüge sie an jedem Baum)
            const jw = Date.now();
            const gs = folgeWundenSieben([{ kopf: "85f244f2", zeile: "Z", um: jw - 30e3, geraet: "GTX", port: 4490 }, { kopf: "nein", zeile: "x", um: jw }, { kopf: "abcdef12", zeile: "alt", um: jw - 2 * WERK.arbeitMs }], jw); // prettier-ignore
            const gt = new Map();
            const wt = wundenAmTaeter([...gs, ...gs], { "/a": { gelandet: [{ h: "85f244f2aaaa" }] }, "/b": { gelandet: [{ h: "1234567" }] } }, gt, jw);
            const wt2 = wundenAmTaeter(gs, { "/a": { gelandet: [{ h: "85f244f2aaaa" }] } }, gt, jw + 9000);
            const wz = wundenZeilen({ um: jw, baeume: { [path.resolve("/a")]: { offen: [], gelandet: [] } }, taeter: wt.map((x) => ({ ...x, baum: path.resolve("/a") })) }, path.resolve("/a"), null, null, jw).filter((z) => /^FOLGE @GTX: Z · an deinem Kopf 85f244f2aa/.test(z)); // prettier-ignore
            if (gs.length !== 1 || wt.length !== 1 || wt[0].baum !== "/a" || wt[0].s !== 30 || wt2[0].s !== 30 || wz.length !== 1) f.push(`Rückweg der Wunde: Sieb ${gs.length} · am Täter ${JSON.stringify(wt)} · nach 9 s ${wt2.length && wt2[0].s} · Zeilen ${wz.length}`); // prettier-ignore
            const fiel = "Tausch stamm/dirigent-takt.js + stamm/siedlung-bewohner.js: der erste Takt nach dem Zug (2 Bücher) warf: x";
            {
            const bild = [
                { autor: "tag", datei: "stamm/x.js", seitS: 720, kopf: "abcdef1234", gebucht: false },
                { autor: "tag", datei: "stamm/x.js", seitS: 900, kopf: "0000000000", gebucht: false },
                { autor: "flur", datei: "stamm/x.js", seitS: 60, kopf: "1111111111", gebucht: true },
                { autor: "wald", datei: "stamm/x.js", seitS: 2400, kopf: "2222222222", gebucht: false },
                { autor: "laden", datei: "stamm/x.js", seitS: 30, kopf: "3333333333", gebucht: false },
                { autor: "fluss", datei: "stamm/x.js", seitS: 10, kopf: "4444444444", gebucht: false },
                { autor: "dorf", datei: "stamm/y.js", seitS: 10, kopf: "5555555555", gebucht: false },
            ];
            const g = griffZeilen(bild, ["stamm/x.js"], "fluss");
            if (g.join("|") !== "stamm/x.js hält tag seit 12 min (Kopf abcdef12, ungelandet)") f.push("der Griff nennt nur den ungelandeten fremden Tausch derselben Datei unter 30 min, je Autor den jüngsten: " + JSON.stringify(g)); // prettier-ignore
        }
        {
            // das Zurück: die Halbierung findet jeden Täter in höchstens log2(n)+1 Proben; ohne Beweis oder ohne GRÜN baut sie nichts zurück
            const C = ["h1", "h2", "h3", "h4", "h5"];
            for (const t of C) {
                const r = await zurueckHalbiere(C, async (S) => S.includes(t));
                if (r.taeter !== t || r.wege.length > 4) f.push(`zurueckHalbiere findet ${t} nicht in ≤ 4 Proben: ${JSON.stringify(r)}`);
            }
            if ((await zurueckHalbiere(C, async () => null)).taeter !== null) f.push("ohne Beweis nennt die Halbierung einen Täter");
            if ((await zurueckHalbiere(C, async () => false)).taeter !== null) f.push("ohne GRÜN nennt die Halbierung einen Täter");
            if (zurueckBetreff("abcdef1234567", "SPROSSE weg.x S3: GRÜN → ROT (fertig RUND)") !== "folge: zurück abcdef12 · weg.x S3: GRÜN → ROT (… …)") f.push("der Betreff des Zurück trägt ein Siegel-Wort: " + zurueckBetreff("abcdef1234567", "SPROSSE weg.x S3: GRÜN → ROT (fertig RUND)")); // prettier-ignore
            if (kippIds(["SPROSSE weg.x S3: GRÜN → ROT (a)", "SPROSSE b S1: ohne Zeile → GRÜN"]).join() !== "weg.x S3") f.push("kippIds liest die gekippte Sprosse nicht");
            // der Baum ohne einen Kopf in einem Wegwerf-Klon: der Rückbau des mittleren Kopfs über den jüngsten; ein Rückbau, der nicht mischt, ist null
            const d = fs.mkdtempSync(path.join(require("os").tmpdir(), "zurueck-selbst-"));
            const git = folgeGit(d);
            const g = (...a) => git(a).stdout.trim();
            try {
                g("init", "-q", "-b", "welt");
                g("config", "user.email", "folge@selbst");
                g("config", "user.name", "folge");
                const z = (a, b, c) => fs.writeFileSync(path.join(d, "x.js"), [a, "m1", "m2", "m3", b, "m4", "m5", "m6", c, ""].join("\n"));
                z("a0", "b0", "c0");
                g("add", "-A");
                g("commit", "-q", "-m", "basis");
                z("a1", "b0", "c0");
                g("commit", "-q", "-am", "h1");
                z("a1", "b1", "c0");
                g("commit", "-q", "-am", "h2");
                const h2 = g("rev-parse", "HEAD");
                z("a1", "b1", "c1");
                g("commit", "-q", "-am", "h3");
                const t = zurueckBaum(git, [h2], g("rev-parse", "HEAD"));
                const x = t && g("show", t + ":x.js");
                if (x !== ["a1", "m1", "m2", "m3", "b0", "m4", "m5", "m6", "c1"].join("\n")) f.push("zurueckBaum baut den mittleren Kopf nicht zurück: " + JSON.stringify(x));
                z("a1", "b9", "c1");
                g("commit", "-q", "-am", "h4 an derselben Zeile");
                if (zurueckBaum(git, [h2], g("rev-parse", "HEAD")) !== null) f.push("zurueckBaum mischt einen Rückbau, der nicht mischt");
            } finally {
                fs.rmSync(d, { recursive: true, force: true });
            }
        }
        const s4 = folgeStreifen({ ...o, tat: ["a", "kein Neu-Laden: …"], rot: [fiel], tauschFiel: fiel });
            if (!s4 || !s4.includes("der erste Takt nach dem Zug")) f.push(`folgeStreifen: ein gefallener Tausch steht nicht als Streifen: ${s4}`);
            // die Tür antwortete nicht (ihre Frist, ein Riss) ≠ der Tausch fiel beim Namen
            const ohne = [{ fehler: "TÜR: Akt 381 … beendet (Frist 60 s …)", laut: true }, { fehler: "/tausch: read ECONNRESET", riss: true }, { fehler: "der erste Takt warf: x" }, { zug: [] }].map(folgeOhneAntwort).join(); // prettier-ignore
            if (ohne !== "true,true,false,false") f.push(`folgeOhneAntwort: ${ohne}, Soll true,true,false,false`);
            // DER SCHWUND (fluss 28, 05:02): die halbe Stadt (Objekte 416 → 212, Dreiecke 691 690 → 221 605) steht; ein Kopf, der nur
            // Dreiecke spart, nie; eine Welt unter 50 Objekten im Blick urteilt nicht. Die Mutante „Schwund nie“ hieße die halbe Stadt grün
            const kl = (n) => ({ haus: [n, 0] });
            const sw = [folgeSchwund({ klassen: kl(416), dreiecke: 691690 }, { klassen: kl(212), dreiecke: 221605 }), folgeSchwund({ klassen: kl(416), dreiecke: 691690 }, { klassen: kl(410), dreiecke: 221605 }), folgeSchwund({ klassen: kl(20), dreiecke: 9000 }, { klassen: kl(2), dreiecke: 100 })]; // prettier-ignore
            if (!/416 → 212.*691\.690 → 221\.605/.test(sw[0] || "") || sw[1] || sw[2]) f.push(`folgeSchwund: ${sw.map(String).join(" | ")} — Soll die halbe Stadt beim Namen, das Sparen und die leere Welt nie`); // prettier-ignore
            // DIE ABLEITUNG SCHLIESST ZUERST (fluss 36, Meister 17:29: 138 → 0 im Loch des fachwerk-Tauschs, frisch „ganz“): das Nachher,
            // das baut, wartet (auch hinter einem Vorher, das baute); nach der Frist urteilt es mit den offenen Feldern beim Namen; ein
            // Vorher, das baute, lädt nie — sein Schwund steht ROT; die ganze Welt urteilt wie bisher
            const V = { klassen: kl(138), dreiecke: 264840, baut: [] }, N = { klassen: kl(0), dreiecke: 1, baut: ["foundry 23", "karten 12"] }; // prettier-ignore
            const VB = { ...V, baut: ["dorf 1"] };
            const su = [folgeSchwundUrteil(V, N), folgeSchwundUrteil(V, N, (ANKUNFT_FRIST_S + 1) * 1000), folgeSchwundUrteil(VB, N), folgeSchwundUrteil(VB, { ...N, baut: [] }), folgeSchwundUrteil(V, { ...N, baut: [] }), folgeSchwundUrteil(V, { klassen: kl(130), dreiecke: 250000, baut: [] })]; // prettier-ignore
            if (!(su[0].wartet && !su[0].schwund) || !/foundry 23/.test(su[1].schwund || "") || !su[2].wartet || !(/dorf 1/.test(su[3].rot || "") && !su[3].schwund) || !su[4].schwund || Object.keys(su[5]).length) f.push(`folgeSchwundUrteil: ${JSON.stringify(su)} — Soll warten · nach der Frist beim Namen · hinter dem bauenden Vorher warten, dann ROT ohne Laden · die ganze Welt urteilt · keine Spur ohne Schwund`); // prettier-ignore
            // DER ABGLEICH STATT DES LADENS (fluss 47): die fünf halben Welten der Nacht (Tür-Log 4496 6.12.: 310 → 129, 298 → 122, 289 → 125,
            // 275 → 131, 314 → 127 Objekte im Blick) — ihre Klassen nannte das Log nicht, sie stehen hier in der Mischung des Markts Daetert
            // (gelesen 7.12. ≈ 01:20 an 4496: bewohner 68 · f 52 · Gespann 50 · Arena 44 · Tafel 18 · Streu 13 · spieler 13 …), je Fall
            // fehlt eine andere Familie. Jeder Fall nennt das Fehlende und hat einen Bauer, keiner lädt; der Gegenfall (eine Klasse ohne
            // Bauer) steht ROT. Die Mutante „Schwund lädt die Seite“ (der alte Ruf in `folgeSchritt`) fällt rot
            const markt = (o) => ({ bewohner: [68, 250067], "f:haus:L0": [30, 30000], "f:baum:L1": [22, 15000], _verkehrGespannTakt: [50, 50640], "geometrie-arena": [44, 465426], "tafel-gedeckn": [18, 6528], "fscatter:gras:L1": [13, 29012], spieler: [13, 51202], "leer:f:x:L0": [9, 0], ...o }); // prettier-ignore
            const faelle = [
                ["310 → 129 (ferne · baum/wiese)", markt({ bewohner: [0, 0], _verkehrGespannTakt: [0, 0], "tafel-gedeckn": [0, 0] }), ["_bewohnerFortAlle", "_verkehrWagenNeu"]], // prettier-ignore
                ["298 → 122 (vehicle d1e9c74d)", markt({ _verkehrGespannTakt: [0, 0], "geometrie-arena": [0, 0], "f:haus:L0": [2, 900] }), ["_kernWeltAmOrt"]], // prettier-ignore
                ["289 → 125 (karte · fachwerk)", markt({ "geometrie-arena": [0, 0], "f:haus:L0": [0, 0], "f:baum:L1": [0, 0], "fscatter:gras:L1": [0, 0] }), ["_kernWeltAmOrt"]], // prettier-ignore
                ["275 → 131 (verkehr e3f42be8)", markt({ bewohner: [3, 9000], _verkehrGespannTakt: [0, 0], spieler: [0, 0] }), ["_bewohnerFortAlle", "_verkehrWagenNeu", "_spielerLeibNeu"]], // prettier-ignore
                ["314 → 127 (stamm/bild-schatten.js)", markt({ "geometrie-arena": [0, 0], bewohner: [0, 0], "leer:f:x:L0": [0, 0] }), ["_kernWeltAmOrt"]], // prettier-ignore
            ];
            for (const [name, ist, soll] of faelle) {
                const fe = schwundFehlt({ klassen: markt({}) }, { klassen: ist });
                const p = abgleichPlan(fe);
                const leser = p.bauer.map((z) => z.leser).join(",");
                if (leser !== soll.join(",") || p.ohne.length || !fe.length || fe.some(([k]) => k.startsWith("leer:")) || !fehltZeile(fe).includes(" → 0")) f.push(`ABGLEICH ${name}: Bauer ${leser || "keiner"}, ohne ${p.ohne}, fehlt ${fehltZeile(fe)} — Soll ${soll.join(",")}, jede fehlende Klasse beim Namen, die leere Hülle nie`); // prettier-ignore
                if (soll[0] === "_kernWeltAmOrt" && p.bauer[0].klassen.length !== fe.length) f.push(`ABGLEICH ${name}: die Welt am Ort trägt ${p.bauer[0].klassen.length} von ${fe.length} fehlenden Klassen — Soll alle`); // prettier-ignore
            }
            const gegen = abgleichPlan(schwundFehlt({ klassen: { "UNBENANNT:Mesh": [120, 9000], bewohner: [60, 1000] } }, { klassen: { bewohner: [1, 10] } })); // prettier-ignore
            if (gegen.ohne.join() !== "UNBENANNT:Mesh" || gegen.bauer.map((z) => z.leser).join() !== "_bewohnerFortAlle") f.push(`ABGLEICH Gegenfall: ohne ${gegen.ohne}, Bauer ${gegen.bauer.map((z) => z.leser)} — Soll die Klasse ohne Bauer beim Namen (ROT), die Leute trotzdem gebaut`); // prettier-ignore
            // Fall Folge :4496 11.12. 14:54 (planet): „kein Bauer für tier-satz“ ROT neben „die Welt ist ganz“ — ruft der Plan die Welt am
            // Ort, trägt sie auch die Klasse ohne Zeile (ohne leer, die Klasse in ihrem Bauer); die Mutante „ohne neben der Welt“ fällt rot
            const ort = abgleichPlan(schwundFehlt({ klassen: { "geometrie-arena": [42, 9000], "UNBENANNT:Mesh": [4, 900], "tier-satz": [4, 800] } }, { klassen: { "geometrie-arena": [19, 4000] } })); // prettier-ignore
            if (ort.ohne.length || ort.bauer.map((z) => z.leser).join() !== "_kernWeltAmOrt" || ort.bauer[0].klassen.length !== 3) f.push(`ABGLEICH 14:54 (Welt am Ort + Klasse ohne Zeile): Bauer ${ort.bauer.map((z) => z.leser)}, ohne ${ort.ohne}, getragen ${ort.bauer[0] && ort.bauer[0].klassen.length} von 3 — Soll die Welt am Ort trägt alle, kein „kein Bauer“-ROT`); // prettier-ignore
            if (abgleichPlan([["tier-satz", 4, 0]]).bauer.map((z) => z.leser).join() !== "_tiereNeu") f.push("ABGLEICH tier-satz: Soll Bauer _tiereNeu (die Tiere am Ort)"); // prettier-ignore
            if (/rufe\("\/reload", \{ grund: \{ klasse: "Schwund/.test(folgeSchritt.toString())) f.push("folgeSchritt: der Schwund lädt die Seite (Mutante „Schwund nach dem Tausch“ → /reload) — Soll der Abgleich am Ort"); // prettier-ignore
            // das verlorene Schloss: Ref vorwärts → weiter; Ref still oder rückwärts (Netz, Zwang) → hält; ein ganzer Fetch hält nie
            {
                const vorn = (a, b) => a === "A" && b === "B";
                const hol = [[1, "A", "B"], [1, null, "B"], [1, "A", "A"], [1, "A", null], [1, "B", "A"], [0, "A", null]].map((x) => folgeHolHaelt(x[0], x[1], x[2], vorn)).join(); // prettier-ignore
                if (hol !== "false,false,true,true,true,false") f.push(`folgeHolHaelt: ${hol}, Soll false,false,true,true,true,false`);
            }
            // die Daten eines Studios gehören dem Reiter, das Manifest trägt ohne Form-Wechsel (Meister-Folge 5.12. 21:00 und 21:02)
            {
                const pj = folgePlan(["worlds/flur/daetert.json", "worlds/gelaende/bedienung.json", "worlds/tor-ziele.json", "worlds/flur/blick.cjs", "worlds/flur/BLATT.md"], [], [], [], [], []); // prettier-ignore
                if (pj.reiter.join() !== "worlds/flur/daetert.json,worlds/gelaende/bedienung.json,worlds/flur/blick.cjs,worlds/flur/BLATT.md" || pj.laden.join() !== "worlds/tor-ziele.json") f.push(`folgePlan Studio-Daten und Werkzeuge: ${JSON.stringify(pj)}`); // prettier-ignore
                // die Referenz und jede Text-Tafel lädt keine Welt (Meister-Folge 6.12. 15:45:25: kalt 57 s an einem referenz-Kopf)
                const pr = folgePlan(["referenz/LIEFERUNGEN.csv", "referenz/anker/12c-flacher-bach/INDEX.csv", "referenz/TAFEL.md", "referenz/lieferung/p25/antwort.json", "worlds/flur/maße.csv", "index.html"], [], [], [], [], []); // prettier-ignore
                if (pr.laden.join() !== "index.html" || pr.stamm.length || pr.kerne.length) f.push(`folgePlan Referenz und Text-Tafeln laden die Welt nie: ${JSON.stringify(pr)}`); // prettier-ignore
                const m0 = [{ id: "a", scripts: ["a.js"], ns: "__a", vertrag: "a.js" }, { id: "b", scripts: ["b.js"], ns: "__b" }];
                const mLiest = [{ ...m0[0], liest: ["b"] }, { ...m0[1], liest: ["a"], spur: "x" }];
                const mNeu = [m0[0], { ...m0[1], scripts: ["b.js", "b2.js"] }, { id: "c", scripts: ["c.js"], ns: "__c" }];
                const fw = [manifestFormWechsel(m0, mLiest), manifestFormWechsel(m0, mNeu), manifestFormWechsel(m0, [m0[1], m0[0]])].map((x) => x.join("/")).join(" | "); // prettier-ignore
                if (fw !== " | b/c | die Reihe der Kerne") f.push(`manifestFormWechsel: „${fw}“, Soll „ | b/c | die Reihe der Kerne“`);
                const gm = folgeLadeGrund(["cores.manifest.json"], [], "b26deffbb3", ["c"]);
                if (gm !== "cores.manifest.json (die Ladeform der Seite wechselt: c) · Kopf b26deffb") f.push(`folgeLadeGrund Manifest: ${gm}`);
                const echt = JSON.parse(fs.readFileSync(path.join(root, "cores.manifest.json"), "utf8"));
                if (manifestFormWechsel(echt, echt.map((c) => ({ ...c, liest: [...(c.liest || []), "planet"] }))).length) f.push("manifestFormWechsel: eine neue liest-Zeile am echten Manifest wechselt die Form"); // prettier-ignore
            }
            // die Studio-Seite gehört dem Reiter: worlds/tetrapoda/* lädt die Welt nie neu; die Hülle (index.html lädt sie) und der
            // Prozessor des Klangs tauschen heiß (`seitenTeile` aus der Naht dieses Baums, fluss 23), ein Blatt der Seite lädt neu
            {
                const seite = weltStudioSeiten('<script src="worlds/huelle/huelle.js?v=1" defer></script><link href="worlds/x/a.css">');
                const teil = seitenTeile("HEAD", fs.readFileSync(path.join(root, TAUSCH_NAHT), "utf8"));
                const p = folgePlan(["worlds/tetrapoda/tetrapoda.js", "worlds/tetrapoda/index.html", "worlds/huelle/huelle.js", "worlds/tor-ziele.json", "klang-motor.worklet.js", "foundry-bruecke.js", "worlds/x/a.css"], [], [], [], seite, teil); // prettier-ignore
                if (teil.length !== 4 || seite.join() !== "worlds/huelle/huelle.js,worlds/x/a.css" || p.reiter.join() !== "worlds/tetrapoda/tetrapoda.js,worlds/tetrapoda/index.html" || p.stamm.join() !== "worlds/huelle/huelle.js,klang-motor.worklet.js,foundry-bruecke.js" || p.laden.join() !== "worlds/tor-ziele.json,worlds/x/a.css") f.push(`folgePlan Reiter: teil ${teil.length} seite [${seite}] reiter [${p.reiter}] stamm [${p.stamm}] laden [${p.laden}] — Soll teil 4 (Worklet, Seite, Brücke, Entwurf-Seite), reiter tetrapoda.js,index.html, stamm huelle.js,klang-motor.worklet.js,foundry-bruecke.js, laden tor-ziele.json,a.css`); // prettier-ignore
                // DIE SEITE NENNT SIE NIE (fluss 45; e397a87a lud 6.12. 23:45 jede Welt kalt für signaling-server.js): am Stand des Baums
                // sind Dienst, Werkzeug und Startskript unbeteiligt, der Dienst steht beim Namen; Worker, Worklet und der Speicher-Faden
                // nennt die Seite — sie bleiben, was sie waren
                const T = ladeTafel(["signaling-server.js", "save-server.js", "eslint.config.mjs", "start.bat", "voxel-worker.js", "speicher-faden.js", "klang-motor.worklet.js"], "HEAD", "HEAD"); // prettier-ignore
                if (T.plan.fremd.join() !== "signaling-server.js,save-server.js,eslint.config.mjs,start.bat" || T.plan.dienste.join() !== "signaling-server.js (npm run signaling),save-server.js (npm run start)" || T.plan.laden.join() !== "speicher-faden.js" || T.grund === null) f.push(`ladeTafel Dateien, die die Seite nie nennt: fremd [${T.plan.fremd}] dienste [${T.plan.dienste}] laden [${T.plan.laden}] (Soll fremd signaling-server.js,save-server.js,eslint.config.mjs,start.bat · dienste mit npm run · laden speicher-faden.js)`); // prettier-ignore
                // DIE SEITE EINES ENTWURFS IST NICHT DIE SEITE DER WELT (koordinator 12.12.: eb695a037f lud die Meister-Welt 73 s kalt): ihr
                // index.html und ihr Bild nennt die Seite nie — nichts lädt. (platz8, A159, 16.12.: die Welt zeichnete fluss am sha von 07:35, weil
                // die Folge ihr index.html „fremd“ nannte) ihr index.html tauscht HEISS über die Naht (`_entwurfSeiteTausch` → `_entwurfWeltLesen`), ihr Bild bleibt fremd
                const TE = ladeTafel(["artifacts/entwurf/erde/index.html", "artifacts/entwurf/erde/bild.jpg"], "HEAD", "HEAD");
                if (TE.plan.fremd.join() !== "artifacts/entwurf/erde/bild.jpg" || TE.plan.stamm.join() !== "artifacts/entwurf/erde/index.html" || TE.plan.laden.length) f.push(`ladeTafel Entwurfs-Seite: fremd [${TE.plan.fremd}] stamm [${TE.plan.stamm}] laden [${TE.plan.laden}] (Soll index.html heiß, Bild fremd, nichts lädt)`); // prettier-ignore
                const g = folgeLadeGrund(["stamm/dirigent-kern.js", "worlds/x/a.css"], ["stamm/dirigent-kern.js"], "7ee5513882");
                if (g !== "stamm/dirigent-kern.js (die Naht des Tauschs selbst), worlds/x/a.css (kein heißer Weg: weder Kern, Stamm, Wurzel noch Faden) · Kopf 7ee55138") f.push(`folgeLadeGrund: ${g}`); // prettier-ignore
            }
            // die Kosten an der Änderung (`tauschGebuchtJe`): zwei Rufe für jede Zahl von Einträgen, dasselbe Urteil wie je Eintrag
            {
                const tx = { "J:a.js": "x 2.0 y", "K:a.js": "x 1.0 y", "J:package.json": '{"version":"2.0"}', "K:package.json": '{"version":"1.0"}', b1: "x 1.0 y", b2: "anders" }; // prettier-ignore
                const kennung = { "J:a.js": "bJ", "J:c.js": "b3" };
                let n = 0;
                const ob = (namen, nk) => (n++, new Map(namen.map((x) => [x, nk ? kennung[x] || null : tx[x] != null ? Buffer.from(tx[x]) : null])));
                const L = [{ kopf: "K", datei: "a.js", blob: "b1", amKopf: "b1" }, { kopf: "K", datei: "a.js", blob: "b2", amKopf: "b1" }, { kopf: "K", datei: "c.js", blob: "b3", amKopf: "" }, { kopf: "K", datei: "a.js", blob: null, amKopf: "" }]; // prettier-ignore
                const L60 = Array.from({ length: 60 }, (_, i) => L[i % 4]);
                const u = tauschGebuchtJe(L60, "J", ob);
                if (n !== 2 || L.map((t) => u.get(t)).join() !== "true,false,true,false") f.push(`tauschGebuchtJe: ${n} Rufe für 60 Einträge, Urteile ${L.map((t) => u.get(t)).join()} — Soll 2 Rufe, true,false,true,false`); // prettier-ignore
                const g2 = gitObjekte(["x", "y:z"], false, () => ({ status: 0, stdout: Buffer.from("aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa blob 3\nabc\ny:z missing\n") })); // prettier-ignore
                if (String(g2.get("x")) !== "abc" || g2.get("y:z") !== null) f.push(`gitObjekte liest die Antwort von cat-file falsch: ${[...g2].join(" | ")}`);
            }
            const g = new Map();
            const w = [streifenWechsel(g, [["nerv-banner-form", "NERV ROT · form"]]), streifenWechsel(g, [["nerv-banner-form", "NERV ROT · form"]]), streifenWechsel(g, [])].map((z) => z.join("/")).join(" | "); // prettier-ignore
            if (w !== "STREIFEN nerv-banner-form: NERV ROT · form |  | STREIFEN nerv-banner-form FÄLLT") f.push(`streifenWechsel: ${w}`);
            // die Welt sammelt, bis sie bereit war und ihren Ring trug; ein Lese-Fehler hält nie; nach maxMs ist sie nie jung
            {
                let jetzt = 100000;
                const B = new Map(), z = [], k = { herkunft: 100000 }; // prettier-ignore
                const J = (e) => folgeJung(B, (x) => z.push(x), async () => (e ? { ergebnis: { ...k, ...e } } : { fehler: "weg" }), () => jetzt); // prettier-ignore
                const j1 = await J({ nein: "das Buch fehlt" });
                jetzt += 40000;
                const j2 = await J({ ms: 30 });
                jetzt += 30000;
                const j3 = await J({ ms: 30 });
                jetzt += 31000;
                const j4 = await J({ ms: 30 });
                const j5 = await J(null);
                jetzt = 100000 + FOLGE_SAMMEL.maxMs;
                B.clear();
                const j6 = await J({ nein: "der Stamm lebt nicht" });
                if (!/noch nicht bereit/.test(j1) || !/trägt ihren Ring für die Tafel bis/.test(j2) || j2 !== j3 || j4 !== null || j5 !== null || j6 !== null || z.length !== 1 || !/^die Welt steht nach 40 s/.test(z[0])) f.push(`folgeJung: ${[j1, j2, j3, j4, j5, j6].join(" | ")} · ${z.join(" | ")}`); // prettier-ignore
                // DIE HÄNGENDE WELT (fluss 42, GTX 6.12.): die Heilung lädt sie alle 300 s neu, nie bereit — nach maxMs ab dem ERSTEN Laden
                // nimmt sie den Kopf, auch wenn das jüngste Laden eben erst begann (bis hier sammelte jedes Laden neu: der tote Kreis)
                const H = new Map(), h = []; // prettier-ignore
                const nie = async (herkunft, t) => folgeJung(H, (x) => h.push(x), async () => ({ ergebnis: { herkunft, nein: "der Ladeschirm steht" } }), () => t); // prettier-ignore
                const h1 = await nie(0, 10000), h2 = await nie(300000, 310000), h3 = await nie(600000, 610000); // prettier-ignore
                if (!/noch nicht bereit/.test(h1) || !/noch nicht bereit/.test(h2) || h3 !== null) f.push(`folgeJung hängt: ${[h1, h2, h3].join(" | ")} — eine Welt, die über Ladungen hinweg nie stand, nimmt den Kopf nach ${FOLGE_SAMMEL.maxMs / 1000} s`); // prettier-ignore
            }
            // der Streifen gehört dem, der die Datei berührte: ein Selbsttest-Rot ohne Datei und ein Rot an fremden Büchern malen keinen
            const NZ = ["NERV diag-studio-vertrag: ❌ ROT — 3 Verletzung(en): gelaende-core.js: §9 Gesetz-Kern", "NERV diag-altlasten --selftest: ❌ SELBST-TEST: die Instanz-Wand feuert nicht (oder steht heute rot)", "NERV diag-wetter-wache --quelle: ❌ (W) WANDUHR _kronenFeldKandidaten — gelaende-fern:1482 performance.now", "NERV diag-altlasten: ❌ Entsorgungs-Wand: stamm/gelaende-fern.js:1568"]; // prettier-ignore
            const ne = (eigen) => NZ.map((z) => (nervEigen(z, eigen) ? 1 : 0)).join("");
            if (ne(["stamm/siedlung-bewohner.js", "scripts/werkbank.cjs"]) !== "0000" || ne(["stamm/gelaende-fern.js"]) !== "0011" || ne(["gelaende-core.js"]) !== "1000") f.push(`nervEigen: ${ne(["stamm/siedlung-bewohner.js"])} ${ne(["stamm/gelaende-fern.js"])} ${ne(["gelaende-core.js"])}`); // prettier-ignore
            const n = nervWo("form", "1a2b3c4d", true);
            if (n.text !== "form · Baum 1a2b3c4d+WIP" || n.id !== "nerv-banner-form" || nervWo("", "x", false).id !== "nerv-banner-ohne_Autor") f.push(`nervWo: ${JSON.stringify(n)}`); // prettier-ignore
        }
        // DIE NAHT LÄDT KALT: ihr Name kommt aus `stammTausch` des Stamms (nie eine Liste der Werkbank), die Folge lädt ihre Landung neu
        {
            // (takt 15 b595efbe: der Kern tauscht als Zone — die Naht nennt kein kaltes Buch mehr; der Leser bleibt scharf am Text)
            const kalt = kaltBuecher();
            if (kalt.length) f.push(`kaltBuecher = [${kalt.join()}], Soll [] (stammTausch in stamm/studio-bruecke.js: der Kern tauscht als Zone)`); // prettier-ignore
            const kaltText = kaltBuecher(null, 'async stammTausch(datei) { if (datei === "stamm/a-kalt.js") return 1; throw bruch(');
            if (kaltText.join() !== "stamm/a-kalt.js") f.push(`kaltBuecher liest die Naht nicht: [${kaltText.join()}], Soll [stamm/a-kalt.js]`);
            const zr = zugReihe([{ kern: "phyto" }, { datei: "stamm/dienst.js" }, { datei: TAUSCH_NAHT }], []).map((x) => x.kern || x.datei).join();
            if (zr !== `${TAUSCH_NAHT},phyto,stamm/dienst.js`) f.push(`zugReihe = [${zr}], Soll [${TAUSCH_NAHT},phyto,stamm/dienst.js] (die Naht tauscht vor jedem Buch)`); // prettier-ignore
            // DIE REIHE DES LESENS (fluss 26): der Samen-Baum vor jedem Kern, jeder Kern nach dem, was er liest (transitiv), am echten Manifest
            const echtM = jsonLesen("cores.manifest.json");
            const zk = (l) => zugReihe(l, echtM).map((x) => x.kern || x.datei || x).join();
            for (const [l, soll] of [
                [[{ kern: "fachwerk" }, { kern: "samen" }], "samen,fachwerk"],
                [[{ datei: "stamm/x.js" }, { kern: "fachwerk" }, { kern: "vehicle" }, { kern: "planet" }], "planet,vehicle,fachwerk,stamm/x.js"],
                [["fachwerk-core.js", TAUSCH_NAHT, "samen-core.js", "stamm/y.js"], `${TAUSCH_NAHT},samen-core.js,fachwerk-core.js,stamm/y.js`],
            ])
                if (zk(l) !== soll) f.push(`zugReihe(${l.map((x) => x.kern || x.datei || x).join()}) = [${zk(l)}], Soll [${soll}] (ein Kern tauscht nach dem, was er liest)`); // prettier-ignore
            // DER UMZUG (werk27, der Fall 39e1c159827): bild-himmel nimmt `_horizontSicht`, das dirigent-ankunft abgibt — der Geber zuerst,
            // ein Zug ohne Umzug bleibt, wie gegeben; ohne Stand (die Mutante, der Stand vor werk27) stünde der Nehmer vorn
            const U = { "stamm/bild-himmel.js": ["class A { b() {} }", "class A { b() {} _horizontSicht() {} }"], "stamm/dirigent-ankunft.js": ["class B { _horizontSicht() {} c() {} }", "class B { c() {} }"], "stamm/z.js": ["class C { d() {} }", "class C { e() {} }"] }; // prettier-ignore
            const ur = (l, s) => zugReihe(l.map((d) => ({ datei: d })), [], undefined, undefined, s).map((x) => x.datei).join();
            const st = (d) => ({ alt: (U[d] || [])[0] ?? null, neu: (U[d] || [])[1] ?? null });
            if (ur(["stamm/bild-himmel.js", "stamm/z.js", "stamm/dirigent-ankunft.js"], st) !== "stamm/z.js,stamm/dirigent-ankunft.js,stamm/bild-himmel.js") f.push(`umzugReihe: der Nehmer tauscht vor dem Geber (${ur(["stamm/bild-himmel.js", "stamm/z.js", "stamm/dirigent-ankunft.js"], st)})`); // prettier-ignore
            if (ur(["stamm/z.js", "stamm/bild-himmel.js"], st) !== "stamm/z.js,stamm/bild-himmel.js") f.push("umzugReihe: ein Zug ohne Geber änderte die Reihe");
            if (ur(["stamm/bild-himmel.js", "stamm/dirigent-ankunft.js"], null) !== "stamm/bild-himmel.js,stamm/dirigent-ankunft.js") f.push("umzugReihe: die Mutante ohne Stand misst nichts"); // prettier-ignore
            const kr = kernRang(echtM);
            if (kr.kreis.length) f.push(`cores.manifest.json liest im Kreis: ${kr.kreis.join(", ")} — ein Zug hat dann keine Reihe`);
            if (kernRang([{ id: "a", liest: ["b"] }, { id: "b", liest: ["a"] }]).kreis.join() !== "a") f.push("kernRang: der Kreis a ↔ b steht nicht beim Namen");
            const p = folgePlan(["stamm/a-kalt.js", "stamm/dienst.js"], M, [], kaltText);
            if (p.laden.join() !== "stamm/a-kalt.js" || p.stamm.join() !== "stamm/dienst.js") f.push(`folgePlan(a-kalt) = laden [${p.laden.join()}] stamm [${p.stamm.join()}], Soll laden [stamm/a-kalt.js] stamm [stamm/dienst.js]`); // prettier-ignore
            const pk = folgePlan(["stamm/dirigent-kern.js"], M, [], kalt);
            if (pk.laden.length || pk.stamm.join() !== "stamm/dirigent-kern.js") f.push(`folgePlan(dirigent-kern) = laden [${pk.laden.join()}] stamm [${pk.stamm.join()}], Soll heiß (der Kern als Zone)`); // prettier-ignore
        }
        // DIE PROBE DER LANDUNG in einem Wegwerf-Klon: Vorlauf (keine Probe) · sauberer Dreiweg · echter Konflikt beim Pfad ·
        // gelöscht ↔ geändert · ein Wurf von git ist ein Werkzeug-Fehler, nie ein Konflikt
        {
            const fs = require("fs");
            const d = fs.mkdtempSync(path.join(require("os").tmpdir(), "folge-selbst-"));
            const git = folgeGit(d);
            const g = (...a) => {
                const r = git(a);
                if (r.status !== 0) throw new Error(`Selbsttest git ${a.join(" ")}: ${r.stderr}`);
                return r.stdout.trim();
            };
            const schreib = (n, t) => fs.writeFileSync(path.join(d, n), t);
            const zeilen = (n, a, b) => [...Array(n)].map((_, i) => (i === a ? b : "z" + i)).join("\n") + "\n";
            try {
                g("init", "-q", "-b", "basis");
                g("config", "user.email", "folge@selbst");
                g("config", "user.name", "folge");
                schreib("a.txt", zeilen(20, -1));
                schreib("b.txt", "b\n");
                g("add", "-A");
                g("commit", "-q", "-m", "basis");
                const basis = g("rev-parse", "HEAD");
                schreib("a.txt", zeilen(20, 2, "main"));
                g("commit", "-q", "-am", "main");
                const ziel = g("rev-parse", "HEAD");
                const pruef = (wo, soll) => {
                    const k = folgeKonflikt(git, g("merge-base", "HEAD", wo), wo);
                    const ist = JSON.stringify(k && (k.werkzeug ? "werkzeug" : k.an));
                    if (ist !== JSON.stringify(soll)) f.push(`folgeKonflikt ${JSON.stringify(soll)}: ${ist}`);
                };
                g("checkout", "-q", basis);
                pruef(ziel, null); // Vorlauf: HEAD ist Vorfahr
                g("checkout", "-q", "-b", "eigen", basis);
                schreib("a.txt", zeilen(20, 17, "eigen"));
                g("commit", "-q", "-am", "eigen sauber");
                pruef(ziel, null); // sauberer Dreiweg in derselben Datei
                schreib("a.txt", zeilen(20, 2, "anders"));
                g("commit", "-q", "-am", "eigen Konflikt");
                pruef(ziel, ["a.txt"]); // dieselbe Zeile, zwei Fassungen
                // derselbe Dreiweg unter einem Treiber des Pfads: der Treiber richtet (wie git selbst), nie der blanke Zeilen-Dreiweg
                // der Treiber als Datei (A38: `node -e "…"` trägt Zeichen der Schale, `befehlArgv` las ihn als null — der Selbsttest stand rot)
                const nimm = path.join(d, ".git", "nimm.cjs").replace(/\\/g, "/");
                fs.writeFileSync(nimm, "require('fs').copyFileSync(process.argv[3], process.argv[2]);\n");
                g("config", "merge.nimm.driver", `node ${nimm} %A %B`);
                schreib(".gitattributes", "a.txt merge=nimm\n");
                pruef(ziel, null);
                fs.rmSync(path.join(d, ".gitattributes"));
                g("checkout", "-q", "-b", "weg", basis);
                g("rm", "-q", "a.txt");
                g("commit", "-q", "-m", "weg");
                pruef(ziel, ["a.txt"]); // gelöscht ↔ geändert
                const k = folgeKonflikt(git, "0000000000000000000000000000000000000000", ziel);
                if (!(k && k.werkzeug && /git read-tree \(git version/.test(k.werkzeug))) f.push(`folgeKonflikt Wurf: ${JSON.stringify(k)}`);
                // DIE FOLGE MIT WIP: gleich · gemischt · Fortsetzung desselben Autors · der fremde Konflikt hält, nichts angefasst;
                // danach zieht der Baum auf die Linie und jede Datei trägt ihren Fall
                g("checkout", "-q", "-b", "linie", basis);
                for (const n of ["c.txt", "d.txt", "e.txt"]) schreib(n, zeilen(20, -1));
                g("add", "-A");
                g("commit", "-q", "-m", "basis wip");
                const wipBasis = g("rev-parse", "HEAD");
                for (const [n, wer] of [["a.txt", "holz"], ["c.txt", "holz"], ["d.txt", "form"], ["e.txt", "holz"]]) {
                    schreib(n, zeilen(20, 2, "linie " + n));
                    g("commit", "-q", "-am", `${wer}: ${n}`);
                }
                const linie = g("rev-parse", "HEAD");
                g("checkout", "-q", wipBasis);
                schreib("a.txt", zeilen(20, 2, "linie a.txt")); // gleich
                schreib("c.txt", zeilen(20, 17, "wip")); // gemischt
                schreib("d.txt", zeilen(20, 2, "form weiter")); // Fortsetzung von form
                schreib("e.txt", zeilen(20, 2, "form anders")); // fremd: holz änderte die Zeile
                const w1 = folgeWip(git, d, linie, () => "form");
                const fall = (w) => w.faelle.map((x) => `${x.d} ${x.fall}`).join(", ") + " | " + w.konflikt.map((x) => `${x.d} ${x.autor}/${x.linie.join("/")}`).join(", "); // prettier-ignore
                if (fall(w1) !== "a.txt gleich, c.txt gemischt, d.txt fortsetzung | e.txt form/holz") f.push(`folgeWip: ${fall(w1)}`);
                if (g("rev-parse", "HEAD") !== wipBasis || fs.readFileSync(path.join(d, "e.txt"), "utf8") !== zeilen(20, 2, "form anders")) f.push("folgeWip fasste den Baum an");
                // (A134) der Baum ohne Heim eines Machers ist der einer geteilten Tür: die Folge räumt e.txt (Patch + HEAD); mit Heim hält sie
                const { folgeWerktisch, zurueckImBaum } = WERKBANK_NAMEN;
                const heimOhne = folgeWerktisch(d);
                const heimMit = folgeWerktisch(d, () => ({ geraet: "OMEN", port: 4851, macher: "platz7" }));
                let patch = "";
                const lies0 = (n) => fs.readFileSync(path.join(d, n), "utf8");
                const rz = zurueckImBaum(["e.txt"], { git: (...a) => git(a), autor: "folge-wip", ablegen: (n, t) => ((patch = t), n) });
                if (heimOhne || !heimMit || rz.zurueck.length !== 1 || !/form anders/.test(patch) || lies0("e.txt").replace(/\r\n/g, "\n") !== git(["show", "HEAD:e.txt"]).stdout.replace(/\r\n/g, "\n") || folgeWip(git, d, linie, () => "form").konflikt.length) // prettier-ignore
                    f.push(`folge räumt den Tür-Baum: Werktisch ohne Heim ${heimOhne}, mit ${heimMit} · zurück ${JSON.stringify(rz)} · Patch ${patch.length} B · e.txt ${JSON.stringify(lies0("e.txt").slice(0, 40))}`); // prettier-ignore
                const w2 = folgeWip(git, d, linie, () => "form");
                const h = folgeZug(git, d, linie, w2.faelle);
                const lies = (n) => fs.readFileSync(path.join(d, n), "utf8");
                const c = lies("c.txt").split("\n");
                if (h || g("rev-parse", "HEAD") !== linie || c[2] !== "linie c.txt" || c[17] !== "wip" || lies("d.txt") !== zeilen(20, 2, "form weiter") || g("status", "--porcelain", "--untracked-files=no") !== "M c.txt\n M d.txt".trim()) // prettier-ignore
                    f.push(`folgeZug: ${h} · HEAD ${g("rev-parse", "HEAD") === linie} · c ${c[2]}/${c[17]} · status ${JSON.stringify(g("status", "--porcelain", "--untracked-files=no"))}`); // prettier-ignore
            } finally {
                require("./git-frage.cjs").gitFrageSync(d).aus(); // das Glied des Wegwerf-Baums tritt ab, bevor er fällt (folgeWip fragt an ihm)
                fs.rmSync(d, { recursive: true, force: true });
            }
        }
        // DIE TÜR: die Folge tritt vor die wartenden Macher, hinter eine wartende Folge; ein Ruf, den die Werkbank mit 0 byte schließt, ist ein Fehler beim Namen
        {
            const reihe = (...n) => n.map((autor) => ({ autor }));
            const z = (r) => r.map((x) => x.autor).join(",");
            const t1 = z(tuerEinreihen(reihe("holz", "form"), { autor: "folge" }));
            const t2 = z(tuerEinreihen(reihe("folge", "holz"), { autor: "folge" }));
            const t3 = z(tuerEinreihen(reihe("folge"), { autor: "holz" }));
            if (`${t1} | ${t2} | ${t3}` !== "folge,holz,form | folge,folge,holz | folge,holz") f.push(`tuerEinreihen: ${t1} | ${t2} | ${t3}`);
            // die Übergabe tritt vor alle, auch vor die Folge (fluss 23); ihr Kind entsteht erst an der freien Tür, sonst nennt sie den Halter
            const t4 = z(tuerEinreihen(reihe("folge", "holz"), { autor: "uebergabe" }));
            if (t4 !== "uebergabe,folge,holz") f.push(`tuerEinreihen uebergabe: ${t4}`);
            // DER LOOP GEHT MIT DEM HALTER (fluss 30): Ende, Frist (verwaist) und Rufer fort geben ihn der lebenden Welt zurück, ein zweiter Ruf
            // für einen Akt, der nicht mehr hält, nie; die Heilung urteilt nie über einen ausgeschalteten Loop. Die Mutante „der Akt an der
            // Frist gibt nichts zurück“ (die Regel bis fluss 30: `welt.lebt && !akt.verwaist`) fiele hier
            const loopFaelle = (gabe, vor) => {
                const a = { nr: 1 }, v = { nr: 2, verwaist: true }; // prettier-ignore
                return [gabe(true, a, a), gabe(true, v, v), !gabe(true, a, v), !gabe(false, a, a), vor({ loop: false, lade: true }, true, null), !vor({ loop: false }, true, "ein Akt hält die Tür"), !vor({ loop: true }, true, null), !vor({ loop: false }, false, null)].map((x) => (x ? 1 : 0)).join(""); // prettier-ignore
            };
            const lf = loopFaelle(loopGabe, loopVorUrteil);
            if (lf !== "11111111") f.push(`loopGabe/loopVorUrteil: ${lf}, Soll 11111111 (Ende · Frist · zweiter Ruf · ruhende Welt · Ladeschirm ohne Loop · Akt hält · Loop läuft · ruhende Welt)`); // prettier-ignore
            if (loopFaelle((l, akt, h) => l && h === akt && !akt.verwaist, loopVorUrteil) === "11111111") f.push("Mutante (der Akt an der Frist gibt den Loop nicht zurück) blieb grün");
            if (loopFaelle(loopGabe, (s, l, ruht) => !!(s && s.loop === false && !s.lade && l && !ruht)) === "11111111") f.push("Mutante (der Ladeschirm verdeckt den ausgeschalteten Loop) blieb grün");
            // DER LESER WARTET NIE OHNE ANTWORT (fluss 30): hinter einem Tausch, Neu-Laden, Umstellen hört ein Leser (`/lesen`, `/schirm`, eval
            // `liest`) sofort, wer die Welt umzieht; hinter einer Probe oder einem eval reiht er sich ein, ein ändernder Akt immer
            {
                const U = /^\/(umstellen|reload|heilen|tausch)\b/;
                const t = { nr: 7, autor: "takt3", was: "tausch stamm/dienst.js", weg: "/tausch", seit: 1000 };
                const lh = [leserHoertUmzug(t, "/lesen", null, U), leserHoertUmzug(t, "/schirm", "aendert", U), leserHoertUmzug(t, "/eval", "liest", U), !leserHoertUmzug(t, "/eval", "aendert", U), !leserHoertUmzug({ ...t, weg: "/probe" }, "/lesen", null, U), !leserHoertUmzug(null, "/lesen", null, U), leserHoertUmzug({ ...t, weg: "/reload" }, "/lesen", null, U)].map((x) => (x ? 1 : 0)).join(""); // prettier-ignore
                // DER SPEICHER MIT NAMEN (fluss 30): gleiche Dateien gezählt, ?v= fort, ein Blob nach self.name; die Falte nimmt vor · Spitze ·
                // nach und nennt die größten Isolate zuerst (Mutante „die Spitze ist die letzte Lesung“ fiele)
                const fn = fadenNamen(["http://x/stamm/gelaende-worker.js?v=3", "http://x/stamm/gelaende-worker.js?v=3", "blob:http://x/ab", "blob:http://x/cd"], [null, null, "physik", null]).join(); // prettier-ignore
                if (fn !== "gelaende-worker.js,gelaende-worker.js #2,physik,blob") f.push(`fadenNamen: ${fn}`);
                const sf = speicherFalte([{ mb: 1000, isolate: [] }, { mb: 1900.4 }, null, { mb: 1200.6, isolate: [{ name: "seite", mb: 900.2 }, { name: "physik", mb: null }, { name: "gelaende-worker.js", mb: 300.4 }] }]); // prettier-ignore
                if (!sf || sf.vorMb !== 1000 || sf.spitzeMb !== 1900 || sf.nachMb !== 1201 || sf.lesungen !== 3 || sf.isolate.map((x) => `${x.name}:${x.mb}`).join() !== "seite:900,gelaende-worker.js:300,physik:null") f.push(`speicherFalte: ${JSON.stringify(sf)}`); // prettier-ignore
                if (speicherFalte([]) !== null) f.push("speicherFalte ohne Lesung trägt eine Zahl");
                // HEAP JE TAUSCH (A63): die Welt lebt daneben (seite +98, voxel +91) — still; jeder Faden hält die alte Fassung (+4) — feuert
                const fd = (d, laut = {}) => ["seite", "voxel", "fern", "fern-2", "fern-3", "fern-4", "kamm"].map((name) => ({ name, mb: 100 + (laut[name] ?? d) })); // prettier-ignore
                const vor0 = { mb: 700, isolate: fd(0) };
                const still = speicherFalte([vor0, { mb: 1800 }], null, { mb: 889, ms: 900, isolate: fd(0.3, { seite: 98, voxel: 91 }) }); // prettier-ignore
                const reisst = speicherFalte([vor0, { mb: 1800 }], null, { mb: 724, ms: 900, isolate: fd(4) });
                if (!still || still.jeTauschMb !== 1.8 || heapJeTauschNerv(still, "platz3 · tausch x.js") !== null || !/Heap je Tausch \+1\.8 MB/.test(still.zeile)) f.push(`heapJeTausch still: ${still && still.jeTauschMb} ${still && still.zeile}`); // prettier-ignore
                if (!reisst || reisst.jeTauschMb !== 24 || !/^NERV HEAP JE TAUSCH: platz3 · tausch x\.js ließ nach dem Collector 24 MB/.test(heapJeTauschNerv(reisst, "platz3 · tausch x.js") || "")) f.push(`heapJeTauschNerv feuert nicht: ${reisst && reisst.jeTauschMb}`); // prettier-ignore
                if (speicherFalte([vor0], null, null).gesammeltMb !== undefined || heapJeTausch(null, null) !== null) f.push("heapJeTausch ohne Sammeln trägt eine Zahl"); // prettier-ignore
                // DIE SEITE JE TAUSCH (A148): gemessen OMEN :4851 das bild-tiefe-Paar, gehalten 4 463 → 4 476 — still; eine alte Fassung, die
                // ihre Puffer hält (+320) — feuert am Täter; der erste Tausch seit dem Laden hat kein Vorher — keine Zahl
                const sg = (vor, nach) => speicherFalte([vor0, { mb: 1800 }], null, { mb: 889, ms: 900, isolate: fd(0), seite: { belegtMb: 1500 + (nach - vor) / 4, gehaltenMb: nach }, seiteVorher: vor == null ? null : { belegtMb: 1500, gehaltenMb: vor } }); // prettier-ignore
                const sStill = sg(4463, 4476);
                const sReisst = sg(4463, 4783);
                if (!sStill || !sStill.seiteJe || sStill.seiteJe.gehaltenMb !== 13 || seiteJeTauschNerv(sStill, "platz5 · tausch x.js") !== null || !/Seite nach dem Collector belegt 1503 · gehalten 4476 MB \(\+13 seit dem vorigen Tausch/.test(sStill.zeile)) f.push(`seiteJeTausch still: ${sStill && sStill.zeile}`); // prettier-ignore
                if (!/^NERV SEITE JE TAUSCH: platz5 · tausch x\.js ließ der Seite nach dem Collector \+320 MB \(belegt \+80; gehalten 4463 → 4783 MB\)/.test(seiteJeTauschNerv(sReisst, "platz5 · tausch x.js") || "")) f.push(`seiteJeTauschNerv feuert nicht: ${JSON.stringify(sReisst && sReisst.seiteJe)}`); // prettier-ignore
                if (sg(null, 4476).seiteJe !== null || seiteJeTauschNerv(sg(null, 4476), "x") !== null) f.push("die Seite ohne vorigen Tausch trägt eine Zahl je Tausch"); // prettier-ignore
                // DAS BUCH, DAS LIEGEN LÄSST (takt 11): die drei größten ab 1 MB, das Vorzeichen bleibt; die Karte kennt Stamm und Kerne
                const bz = buchZeile(new Map([["gelaende-core", 8.4 * 1048576], ["bild-hoehle", -3 * 1048576], ["klein", 0.4 * 1048576], ["a", 2 * 1048576], ["b", 1.5 * 1048576]]), 1048576); // prettier-ignore
                if (bz !== "gelaende-core +8 · bild-hoehle -3 · a +2") f.push(`buchZeile: ${bz}`);
                const bn = buchNamen();
                if (bn.get("_buchVon") !== "dirigent-regler" || bn.get("erdbauRaster") !== "gelaende-core") f.push(`buchNamen: _buchVon → ${bn.get("_buchVon")}, erdbauRaster → ${bn.get("erdbauRaster")}`); // prettier-ignore
                // DER RAUM KOMMT WIEDER (takt 11, `raumDa`): ein toter Dienst an einem freien Port dieses Geräts steht nach einem Ruf, ein
                // fremder Broker bleibt unberührt
                {
                    const port = await new Promise((ja) => { const s = require("net").createServer().listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => ja(p)); }); }); // prettier-ignore
                    const gesagt = [];
                    const r1 = await raumDa((z) => gesagt.push(z), `ws://127.0.0.1:${port}`).catch((e) => e.message);
                    const pid = Number((/Prozess (\d+)/.exec(gesagt[0] || "") || [])[1]);
                    const r2 = await raumDa((z) => gesagt.push(z), `ws://127.0.0.1:${port}`).catch((e) => e.message); // er lebt: kein Wort
                    if (pid) try { process.kill(pid); } catch {} // prettier-ignore
                    raumWiederkehr.length = 0;
                    if (r1 !== null || r2 !== null || gesagt.length !== 1 || !/Signal-Dienst :\d+ war tot .* wieder da/.test(gesagt[0])) f.push(`raumDa: ${JSON.stringify([r1, r2, gesagt])}`); // prettier-ignore
                    if ((await raumDa(() => f.push("raumDa weckte einen fremden Broker"), "ws://10.255.255.1:4313")) !== null) f.push("raumDa: der fremde Broker antwortet nicht mit null"); // prettier-ignore
                }
                // DER WÄCHTER KOMMT WIEDER (A36, `wacheDa`): ohne Zeichen und lebend kein Ruf · tot EIN Satz je Hebung · der vierte Tod binnen
                // 10 min bleibt liegen und sagt es · nach dem Fenster hebt sie wieder · ohne Baum der Linie wirft sie beim Namen
                {
                    const gesagt = [], geweckt = []; // prettier-ignore
                    const zettel = [], getoetet = []; // prettier-ignore
                    // (A38) jeder Fall ohne Datei: Herz, letzte Zeile und Zettel stehen im Fall; `herzVon` null = ein Wächter alten Codes
                    const wd = (zeichen, lebt, t, x = {}) => WERKBANK_NAMEN.wacheDa((z) => gesagt.push(z), { linie: "/linie", zeichen: () => zeichen, lebt: () => lebt, herz: () => null, letzte: () => "Error: Sockel zu", ablegen: (z) => zettel.push(z), wecke: (l) => (geweckt.push(l), { tot: 7, pid: 9, baum: "linie" }), jetzt: t, ...x }).catch((e) => e.message); // prettier-ignore
                    WERKBANK_NAMEN.wacheWiederkehr.length = 0;
                    const w0 = [await wd(null, false, 1e6), await wd({ pid: 7 }, true, 1e6)];
                    const w1 = [await wd({ pid: 7 }, false, 1e6), await wd({ pid: 7 }, false, 1e6 + 1), await wd({ pid: 7 }, false, 1e6 + 2)];
                    const w4 = await wd({ pid: 7 }, false, 1e6 + 3);
                    const w5 = await wd({ pid: 7 }, false, 1e6 + 600e3 + 3);
                    const ohne = await WERKBANK_NAMEN.wacheDa(() => {}, { zeichen: () => ({ pid: 7 }), herz: () => null, letzte: () => null, ablegen: () => {}, lebt: () => false, wecke: () => null, jetzt: 3e6 }).catch((e) => e.message); // prettier-ignore
                    WERKBANK_NAMEN.wacheWiederkehr.length = 0;
                    if (w0.some((x) => x !== null) || w1.some((x) => x !== null) || w5 !== null || geweckt.length !== 4 || geweckt[0] !== "/linie" || gesagt.length !== 4 || !/Wächter des Geräts war tot \(Prozess 7: sein Prozess endete · letzte Zeile „Error: Sockel zu“\).*gehoben: Prozess 9 aus dem Baum linie/.test(gesagt[0]) || zettel.length !== 4 || zettel[0].grund !== "sein Prozess endete" || zettel[0].um !== 1e6) f.push(`wacheDa: ${JSON.stringify([w0, w1, w5, geweckt.length, gesagt[0], zettel[0]])}`); // prettier-ignore
                    if (!/starb 4-mal binnen 10 min \(sein Prozess endete\) — er bleibt liegen/.test(String(w4)) || !/kam nicht wieder/.test(String(ohne))) f.push(`wacheDa hält die Grenze nicht oder schweigt ohne Baum: ${w4} · ${ohne}`); // prettier-ignore
                    // (A38) LEBT, FEHLT IM RAUM: (a) das Herz schlägt, der Raum antwortete zuletzt vor 10 min → die Folge beendet ihn und hebt ihn, der
                    // Zettel trägt Grund und letzte Zeile; (b) sein Takt steht (Herz 10 min alt) → ebenso; (c) gesund im Raum (vor 15 s) und das Herz
                    // eines fremden Prozesses (die Ablösung) rühren ihn nie; (d) Mutante „lebt = gesund“ (bis 11.12.) → er bleibt liegen
                    const T = 5e6;
                    const krank = (herz, x = {}) => { let lebt = true; return wd({ pid: 7, seit: T - 3600e3 }, null, T, { lebt: () => lebt, herz: () => herz, toete: (p) => (getoetet.push(p), (lebt = false)), warte: async () => {}, ...x }); }; // prettier-ignore
                    const vor = [gesagt.length, zettel.length];
                    const ka = await krank({ pid: 7, um: T - 15e3, raumUm: T - 600e3 });
                    const kb = await krank({ pid: 7, um: T - 600e3, raumUm: T - 600e3 });
                    const kc = [await krank({ pid: 7, um: T - 15e3, raumUm: T - 15e3 }), await krank({ pid: 8, um: T - 600e3, raumUm: T - 600e3 })];
                    const km = await krank({ pid: 7, um: T - 15e3, raumUm: T - 600e3 }, { mutante: "lebt = gesund" });
                    const zah = (n) => zettel[vor[1] + n] || {};
                    WERKBANK_NAMEN.wacheWiederkehr.length = 0;
                    if (ka !== null || kb !== null || kc.some((x) => x !== null) || getoetet.join() !== "7,7" || gesagt.length - vor[0] !== 2 || zettel.length - vor[1] !== 2 || !/^sein Prozess lebt, er fehlt im Raum seit \d\d:\d\d$/.test(zah(0).grund || "") || zah(0).zeile !== "Error: Sockel zu" || !/^sein Prozess lebt, sein Takt steht seit/.test(zah(1).grund || "") || !/Wächter des Geräts war krank \(Prozess 7: sein Prozess lebt, er fehlt im Raum/.test(gesagt[vor[0]] || "")) f.push(`(A38) lebt, fehlt im Raum: ${JSON.stringify([ka, kb, kc, getoetet, zettel.slice(vor[1]), gesagt.slice(vor[0])])}`); // prettier-ignore
                    if (km !== null || getoetet.length !== 2 || zettel.length - vor[1] !== 2) f.push("(A38) Mutante „lebt = gesund“ blieb grün — der lebende Wächter ohne Raum bliebe liegen"); // prettier-ignore
                    // ein Kranker, der nicht endet, wird nie doppelt gehoben; die letzte Zeile eines Stapels ist der Fehler, nie ein Rahmen
                    const zaeh = await wd({ pid: 7, seit: T - 3600e3 }, true, T + 1, { herz: () => ({ pid: 7, um: T, raumUm: T - 600e3 }), toete: () => {}, warte: async () => {} }); // prettier-ignore
                    WERKBANK_NAMEN.wacheWiederkehr.length = 0;
                    const stapel = WERKBANK_NAMEN.wacheLetzteZeile("bereit\nC:\\x\\buch-wache.cjs:12\n    throw e;\nError: Sockel zu\n    at a (x.js:1:1)\n    at b (y.js:2:2)\n\nNode.js v22.1.0\n"); // prettier-ignore
                    // (A38) der Tod wird am Start-Ort Geschichte, gleich WER hebt (Wunde, Hand): totes Zeichen ohne Zettel → Zettel mit seiner pid und
                    // letzten Zeile, der bis zum Stand reist; liegt sein Zettel schon (wacheDa) oder lebt er → keiner; Mutante „Wecken stumm“ → keiner
                    const wtg = (z, ztl, l, m) => WERKBANK_NAMEN.wacheTodGefunden(z, ztl, () => l, 9e6, "Error: Sockel zu", m);
                    const g1 = wtg({ pid: 7 }, null, false), gm = wtg({ pid: 7 }, null, false, "Wecken stumm");
                    const gtmp = path.join(require("os").tmpdir(), `anazh-wache-tod-probe-${process.pid}.json`);
                    fs.writeFileSync(gtmp, JSON.stringify(g1 || {}));
                    const gst = require("./schritt.cjs").geraetAusStand({ tod: WERKBANK_NAMEN.wacheTod(9e6 + 1, gtmp) });
                    fs.rmSync(gtmp, { force: true });
                    if (!g1 || g1.pid !== 7 || g1.um !== 9e6 || g1.zeile !== "Error: Sockel zu" || !/^sein Prozess endete/.test(g1.grund) || wtg({ pid: 7 }, { pid: 7 }, false) !== null || wtg({ pid: 7 }, null, true) !== null || (wtg({ pid: 7 }, { pid: 5 }, false) || {}).pid !== 7 || wtg(null, null, false) !== null || !gst.tod || gst.tod.um !== 9e6 || gst.tod.zeile !== "Error: Sockel zu") f.push(`(A38) der Tod am Start-Ort: ${JSON.stringify([g1, gst.tod])}`); // prettier-ignore
                    if (gm !== null) f.push("(A38) Mutante „Wecken stumm“ blieb grün — ein Tod, den die Wunde hebt, bliebe ohne Zettel"); // prettier-ignore
                    if (!/krank \(Prozess 7: .*\) und endet nicht/.test(String(zaeh)) || getoetet.length !== 2 || stapel !== "Error: Sockel zu" || WERKBANK_NAMEN.wacheLetzteZeile("\n\n") !== null) f.push(`(A38) der zähe Kranke oder die letzte Zeile: ${zaeh} · ${stapel}`); // prettier-ignore
                }
                // DIE REISE DES SPEICHERS (takt 7): Markt → Nami → Markt — die Rückkehr nennt den Rest am Abschied des Markts
                const sA = { mb: 1400, isolate: [{ name: "seite", mb: 500 }, { name: "feld", mb: 900 }] };
                const sB = { mb: 1700, isolate: [{ name: "seite", mb: 450 }, { name: "feld", mb: 1250 }] };
                const R1 = speicherReise(sA, sB, "-54 -181", "-3700 -942", []);
                const O1 = speicherOrte([], R1);
                const R2 = speicherReise(sB, { mb: 1450, isolate: [{ name: "seite", mb: 500 }, { name: "feld", mb: 950 }] }, "-3700 -942", "-54 -181", O1); // prettier-ignore
                if (!R1 || R1.entfaltetMb !== 350 || R1.zurueckMb !== 50 || R1.rueckkehr !== null || R1.faeden[0].name !== "feld") f.push(`speicherReise hin: ${JSON.stringify(R1)}`); // prettier-ignore
                if (!R2 || !R2.rueckkehr || R2.rueckkehr.ersteMb !== 1400 || R2.rueckkehr.restMb !== 50) f.push(`speicherReise zurück: ${JSON.stringify(R2)}`); // prettier-ignore
                if (speicherOrte(O1, R2).find((o) => o.ort === "-54 -181").restMb !== 50) f.push("speicherOrte trägt den Rest der Rückkehr nicht");
                if (speicherReise(null, sB, "a", "b", []) !== null) f.push("speicherReise ohne Lesung trägt eine Zahl");
                // DER ORT IST SEINE LAGE (takt 8): der Abschied hieß nach dem gewanderten Spieler („-55 -182“), die Rückkehr nach dem Ruf
                // („-54 -181“) — derselbe Ort binnen eines Chunks; ein Ort 40 m daneben ist ein anderer
                const R3 = speicherReise(sB, sA, "-3700 -942", "-54 -181", speicherOrte([], speicherReise(sA, sB, "-55 -182", "-3700 -942", []))); // prettier-ignore
                if (!R3 || !R3.rueckkehr || R3.rueckkehr.restMb !== 0) f.push(`ortGleich: die Rückkehr um einen Schritt daneben fand ihren Ort nicht (${JSON.stringify(R3 && R3.rueckkehr)})`); // prettier-ignore
                if (ortGleich("-54 -181", "-54 -221") || !ortGleich("nami", "nami") || ortGleich("nami", "-54 -181")) f.push("ortGleich: 40 m daneben, eine id oder id ↔ Lage urteilt falsch"); // prettier-ignore
                // WER DEN REST HÄLT (fluss 52): Markt → fern → Markt in EINER Seite — der Rest steht beim Isolat, beim Buch und bei der
                // GPU-Art, die ihn hält; nach einer Ladung (andere Herkunft) misst keine Rückkehr gegen die alte Seite. Mutanten: der
                // Halter liest die Bücher nicht (nur den Haufen) · die Seite wird nicht verglichen
                {
                    const M = 1048576;
                    const L = (mb, feld, gk, tex, h = 7) => ({ mb, herkunft: h, isolate: [{ name: "seite", mb: mb - feld }, { name: "feld", mb: feld }], buecher: new Map([["gelaende-chunks", gk * M], ["bild-hoehle", 4 * M]]), stellen: new Map([["gelaende-core netzNeu:617", gk * M]]), gpu: { texturen: tex * M, puffer: 100 * M, speicher: 0, programme: 0 } }); // prettier-ignore
                    const halterFaelle = (reise, orteF) => {
                        const r1 = reise(L(1400, 900, 50, 200), L(1700, 1250, 300, 260), "-54 -181", "-3695 -942", []);
                        const o1 = orteF([], r1);
                        const r2 = reise(L(1700, 1250, 300, 260), L(1520, 1020, 160, 230), "-3695 -942", "-54 -181", o1);
                        const o2 = orteF(o1, r2);
                        const r3 = reise(L(1520, 1020, 160, 230, 8), L(1450, 950, 60, 200, 8), "-54 -181", "-3695 -942", o2); // eine neue Seite
                        const h = r2 && r2.rueckkehr && r2.rueckkehr.halter;
                        return [
                            !!h && h.haufen[0].name === "feld" && h.haufen[0].mb === 120,
                            !!h && !!h.buecher && h.buecher[0].name === "gelaende-chunks" && h.buecher[0].mb === 110,
                            !!h && h.gpuMb === 30 && h.gpu[0].name === "texturen",
                            !!h && /^Haufen \+120 \(feld \+120\) · Bücher gelaende-chunks \+110 · Stellen gelaende-core netzNeu:617 \+110 · GPU \+30 \(texturen \+30\)$/.test(h.zeile),
                            !!r3 && r3.rueckkehr === null && orteF(o2, r3).length === 2 && orteF(o2, r3).every((o) => o.stand.herkunft === 8),
                            o2.find((o) => o.ort === "-54 -181").halter === (h && h.zeile) && !("stand" in ohneStand(o2[0])),
                        ].map((x) => (x ? 1 : 0)).join(""); // prettier-ignore
                    };
                    const hf = halterFaelle(speicherReise, speicherOrte);
                    if (hf !== "111111") f.push(`speicherHalter: ${hf}, Soll 111111 (Haufen · Buch · GPU · Zeile · neue Seite misst keine Rückkehr · das Buch der Orte trägt den Halter, der Leser keinen Stand)`); // prettier-ignore
                    // eine neue Tür (neue Stichprobe) zwischen Abschied und Rückkehr: der Haufen misst, die Bücher nicht — und der Ort
                    // trägt danach die Bücher der neuen Tür
                    {
                        const p = (l, s) => Object.assign(l, { stich: s });
                        const o1 = speicherOrte([], speicherReise(p(L(1400, 900, 50, 200), 1), p(L(1700, 1250, 300, 260), 1), "-54 -181", "-3695 -942", [])); // prettier-ignore
                        const r2 = speicherReise(p(L(1700, 1250, 300, 260), 2), p(L(1520, 1020, 160, 230), 2), "-3695 -942", "-54 -181", o1); // prettier-ignore
                        const h = r2 && r2.rueckkehr && r2.rueckkehr.halter;
                        const m = speicherOrte(o1, r2).find((o) => o.ort === "-54 -181");
                        if (!h || h.buecher !== null || h.haufen[0].mb !== 120 || !/früheren Tür/.test(h.zeile) || m.stand.stich !== 2 || m.stand.isolate.feld !== 900) f.push(`speicherHalter über eine neue Tür: ${JSON.stringify(h)} · Stand ${JSON.stringify(m && m.stand && { stich: m.stand.stich, feld: m.stand.isolate.feld })}`); // prettier-ignore
                    }
                    const ohneBuch = (v, n, ...x) => speicherReise({ ...v, buecher: null, stellen: null }, { ...n, buecher: null, stellen: null }, ...x);
                    if (halterFaelle(ohneBuch, speicherOrte) === "111111") f.push("Mutante (der Halter liest die Bücher nicht) blieb grün");
                    if (halterFaelle((v, n, a, b, o) => speicherReise({ ...v, herkunft: null }, { ...n, herkunft: null }, a, b, o), speicherOrte) === "111111") f.push("Mutante (die Rückkehr vergleicht über eine Ladung hinweg) blieb grün"); // prettier-ignore
                }
                if (lh !== "1111111") f.push(`leserHoertUmzug: ${lh}, Soll 1111111 (lesen · schirm · eval liest · eval ändert · hinter Probe · ohne Halter · hinter reload)`); // prettier-ignore
                if (!/^Tausch läuft seit 41 s \(Akt 7 · takt3 · tausch stamm\/dienst\.js\)/.test(umzugLaeuftZeile(t, 42400))) f.push(`umzugLaeuftZeile: ${umzugLaeuftZeile(t, 42400)}`); // prettier-ignore
            }
            // kein Autor zweimal, solange ein anderer wartet — die Übergabe, die Heilung und die Folge bleiben vorn (A134: auch ihr Tausch nach
            // ihrem eval geht vor den Macher, der Kopf der Linie ist die Voraussetzung jedes Griffs), ein Autor allein läuft weiter
            const wahl = [[reihe("folge", "einheit4"), "folge"], [reihe("folge", "einheit4"), "einheit4"], [reihe("folge", "folge"), "folge"], [reihe("uebergabe", "x"), "uebergabe"], [reihe("werkbank", "x"), "werkbank"], [reihe("a", "b"), null], [[], "a"], [reihe("a", "b"), "a"]].map(([q, l]) => tuerWahl(q, l)).join(); // prettier-ignore
            if (wahl !== "0,0,0,0,0,0,-1,1") f.push(`tuerWahl: ${wahl}, Soll 0,0,0,0,0,0,-1,1`);
            const akte = [{ halter: { nr: 197, autor: "stadt2", was: "probe" }, reihe: [], vorgemerkt: null }, { halter: null, reihe: [{}], vorgemerkt: null }, { halter: null, reihe: [], vorgemerkt: null }]; // prettier-ignore
            const gesagt = [];
            const frei = await tuerFreiAbwarten((x) => gesagt.push(x), 5000, async () => akte.shift());
            if (!(frei >= 400) || !/Akt 197: stadt2 · probe/.test(gesagt[0] || "")) f.push(`tuerFreiAbwarten: wartete ${frei} ms, sagte ${JSON.stringify(gesagt)}`); // prettier-ignore
            const nie = await tuerFreiAbwarten(() => {}, 300, async () => ({ halter: { nr: 5, autor: "x", was: "bild" }, reihe: [], vorgemerkt: null })).then(() => "frei", (e) => e.message); // prettier-ignore
            if (!/blieb \d+ s belegt \(Akt 5: x · bild\) — kein Kind entstand/.test(nie)) f.push(`tuerFreiAbwarten an belegter Tür: ${nie}`);
            // (A134) die vorgemerkte Tür ist frei, sobald ihr Halter endet — die Reihe dahinter reist mit, sie hält das Kind nicht mehr
            const vm = await tuerFreiAbwarten(() => {}, 300, async () => ({ halter: null, reihe: [{}, {}, {}], vorgemerkt: { bis: 1 } })).then((ms) => ms < 250, (e) => e.message); // prettier-ignore
            if (vm !== true) f.push(`tuerFreiAbwarten an vorgemerkter Tür mit Reihe: ${vm}`);
            // (A134 07:14) die Tür älteren Codes (ohne `vorgemerkt`) hält den Übergeber nicht: vier Macher in Halter und Reihe, er geht sofort zum Kind
            const altT = await tuerFreiAbwarten(() => {}, 300, async () => ({ halter: { nr: 10520, autor: "platz7", was: "tausch" }, reihe: [{}, {}, {}] })).then((ms) => ms < 250, (e) => e.message); // prettier-ignore
            if (altT !== true) f.push(`tuerFreiAbwarten an der Tür älteren Codes: ${altT}`);
            // (A134) der fremde Blob unter der Linie fällt im Zug der Folge zurück; die Mutante „nur neu“ (der Stand bis hier) schweigt
            f.push(...require("./linie-luecke.cjs").linieLueckeSelbsttest());
            if (!require("./linie-luecke.cjs").linieLueckeSelbsttest("nur neu").length) f.push("linieLuecke: die Mutante „nur neu“ fiel nicht durch");
            if (!/^[0-9a-f]{12}$/.test(werkzeugStempel())) f.push(`werkzeugStempel: ${werkzeugStempel()}`);
            f.push(...wacheBefehlSelbsttest());
            // wer den Umzug hält: die Schleife, das Offene ohne die Nullen, der letzte Bruch der Ruhe
            const h1 = umzugHalter({ chunks: 4, foundry: 0, dorf: 27, huellen: 3 }, { name: "Messort hochhaus-dach: das Dach bei 122 m", n: 8400 }, { grund: "Fege-Takt strom" }); // prettier-ignore
            const h2 = umzugHalter({ chunks: 0 }, null, null);
            if (h1 !== "Messort hochhaus-dach: das Dach bei 122 m seit Takt 8400 · offen: chunks 4 · dorf 27 · huellen 3 · die Ruhe brach zuletzt: Fege-Takt strom" || h2 !== "keine wartende Schleife · offen: nichts") f.push(`umzugHalter: ${h1} | ${h2}`); // prettier-ignore
            const leer = require("http").createServer((q, a) => q.on("data", () => {}).on("end", () => a.end()));
            await new Promise((ja) => leer.listen(0, "127.0.0.1", ja));
            attrappeAn(leer.address().port);
            const w = await werkbankRuf(leer.address().port, "/akt", {}).then((o) => "Antwort " + JSON.stringify(o), (e) => e.message);
            leer.close();
            if (!/0 byte/.test(w)) f.push(`werkbankRuf bei 0 byte: ${w}`);
        }
        // WAS DIE WELT NEU MELDET: eine alte Zeile schweigt, eine neue steht beim Namen, derselbe Wurf zählt nicht zweimal
        const st = (vor, nach, soll, was) => {
            const z = stimmeNeu({ bruch: [], wurf: null, ...vor }, { bruch: [], wurf: null, ...nach }).join(" | ");
            if (z !== soll) f.push(`stimmeNeu ${was}: „${z}“, Soll „${soll}“`);
        };
        st({ bruch: ["A"] }, { bruch: ["A"] }, "", "die alte Zeile schweigt");
        st({ bruch: ["A"] }, { bruch: ["A", "BEWOHNER: kein Weg"] }, "Bruch-Buch: BEWOHNER: kein Weg", "die neue Zeile steht beim Namen");
        st({ wurf: "x" }, { wurf: "x" }, "", "derselbe Wurf zählt nicht zweimal");
        st({}, { wurf: "TypeError: y" }, "der Loop wirft: TypeError: y", "der neue Wurf steht beim Namen");
        // DER SCHMERZ DES NERVS: je rotem Glied eine Zeile mit seinem Namen und seinem letzten roten Wort; ein grüner Nerv schweigt
        const nz = nervZeilen({ rot: [{ cmd: "node scripts/diag-betriebsgesetz.cjs", ausgang: 1, worte: ["❌ erste", "❌ Zitat-Wand: der Name _x fehlt"] }, { cmd: "npm run lint", ausgang: 2, worte: [] }] }).join(" | ");
        if (nz !== "NERV diag-betriebsgesetz: ❌ Zitat-Wand: der Name _x fehlt | NERV lint: Ausgang 2") f.push("nervZeilen: „" + nz + "“");
        const ng = [nervGlied("eslint stamm phyto-core.js worlds/gelaende"), nervGlied("node scripts/diag-altlasten.cjs --selftest"), nervGlied("node scripts/format-teile.cjs --selftest stamm")].join(" | ");
        if (ng !== "eslint | diag-altlasten --selftest | format-teile --selftest") f.push("nervGlied: „" + ng + "“");
        if (nervZeilen({ rot: [] }).length) f.push("nervZeilen: ein grüner Nerv spricht");
        // das Glied, das an der Grenze fiel, spricht beim Namen (fluss 23) — auch im Wunden-Kopf des Machers
        const grz = nervZeilen({ rot: [], ende: "Lebensgrenze 50 s", grenze: ["node scripts/diag-wetter-wache.cjs --quelle"] }).join(" | ");
        if (grz !== "NERV an der Lebensgrenze 50 s fiel 1 Glied ungeurteilt (diag-wetter-wache --quelle) — sie feuern im nächsten Impuls vorn (sofort: der Griff `nerv ganz`)") f.push(`nervZeilen an der Grenze: ${grz}`); // prettier-ignore
        const grw = wundenZeilen(null, "/b", { u: { rot: [], laeuft: 0, ende: "Lebensgrenze 50 s", grenze: ["node scripts/diag-wetter-wache.cjs --quelle"] }, um: Date.now() }, null, Date.now()); // prettier-ignore
        if (!grw.some((z) => z.startsWith("NERV an der Lebensgrenze 50 s fiel 1 Glied ungeurteilt (diag-wetter-wache --quelle)"))) f.push(`wundenZeilen an der Grenze: ${JSON.stringify(grw)}`); // prettier-ignore
        // die Flut fällt: 41 Grenz-Glieder sind EINE Zeile, `node --check x.js` heißt x.js (Meister 5.12.)
        const grf = nervZeilen({ rot: [], ende: "Lebensgrenze 50 s", grenze: ["node --check a.js", "node --check b.js", "node scripts/c.cjs --x", "npm run d", "node --check e.js"] }); // prettier-ignore
        if (grf.length !== 1 || !grf[0].includes("fielen 5 Glieder ungeurteilt (a.js, b.js, c --x, d …)")) f.push(`nervZeilen Flut: ${JSON.stringify(grf)}`); // prettier-ignore
        // DIE WELT OHNE STAND: neu gebrochen ROT beim Namen, weiter gebrochen ROT, geheilt eine Tat, beide stehen → das Urteil fährt
        const fs0 = folgeOhneStand(new Error("folge: die offene Welt gibt keinen Stand — Zeit um")).fehlt;
        const sw = [folgeSteht(null, fs0), folgeSteht(fs0, fs0), folgeSteht(fs0, null), folgeSteht(null, null)].map((x) => (x ? x.rot || x.tat : "null")).join(" | ");
        if (sw !== "DIE WELT STEHT NICHT MEHR — die offene Welt gibt keinen Stand — Zeit um | die Welt steht weiter nicht — die offene Welt gibt keinen Stand — Zeit um | GEHEILT: die Welt steht wieder (vorher: die offene Welt gibt keinen Stand — Zeit um) | null") f.push("folgeSteht: „" + sw + "“");
        // der Gegenfall der GTX 1050 (fluss 47, 7.12. 01:17): die Welt läuft, die Lesung riss ihre Grenze — kein „steht nicht“, nie ROT
        const gtx = folgeOhneStand(new Error("folge: die offene Welt gibt keinen Stand — TÜR: der Lese-Ruf (gtx · lesen) hielt den Haupt-Faden 1.8 s — abgebrochen an der Grenze 1.75 s, die Welt lebt weiter (teile die Arbeit in Scheiben)")).fehlt; // prettier-ignore
        const sg = [folgeSteht(null, gtx), folgeSteht(gtx, null), folgeSteht(gtx, fs0)];
        if (sg[0].rot || !/kein Urteil: die Lesung der Folge riss/.test(sg[0].tat) || sg[1].rot || /GEHEILT/.test(sg[1].tat) || !/^DIE WELT STEHT NICHT MEHR/.test(sg[2].rot || "")) f.push(`folgeSteht GTX: ${JSON.stringify(sg)} — Soll: eine Lesung über ihrer Grenze urteilt nie „steht nicht“, ein echtes Fehlen danach schon`); // prettier-ignore
        // DIE RUHE IST DAS WORT DER SEITE (fluss 37): geschlossen mit Wartezeit, sofort ohne, offen an der Frist beim Namen
        const ru = [folgeRuheZeile({ baut: [], gewartetMs: 12400, bilder: 45 }), folgeRuheZeile({ baut: [], gewartetMs: 300, bilder: 45 }), folgeRuheZeile({ baut: ["foundry 3", "karten 2"], gewartetMs: 240100 })].join(" | "); // prettier-ignore
        if (ru !== "nachher geschlossen nach 12 s (die Seite sagt es, 45 Bilder gelesen) | nachher geschlossen (die Seite sagt es, 45 Bilder gelesen) | nachher baut die Welt nach 240 s noch (foundry 3, karten 2) — der Vergleich steht an einer Welt im Bau") f.push("folgeRuheZeile: " + ru); // prettier-ignore
        // DAS URTEIL AN ZEIT UND ARBEIT: die Mitlast (Bildzeit allein, unter dem Doppelten) urteilt nie, die Arbeit am Schirm immer
        const urteil = (nach, muster, was) => {
            const u = folgeUrteil({ ms: 30, dc: 120, dreiecke: 500000 }, { ms: 30, dc: 120, dreiecke: 500000, ...nach });
            if (muster ? !u.rot.some((x) => muster.test(x)) : u.rot.length) f.push(`folgeUrteil ${was}: [${u.rot.join(" | ")}] · ${u.tat}`);
            return u;
        };
        if (!/Mitlast des Geräts/.test(urteil({ ms: 47 }, null, "Bildzeit +57 % bei gleicher Arbeit urteilt nicht").tat)) f.push("folgeUrteil: die Mitlast steht nicht beim Namen in der Zeile"); // prettier-ignore
        urteil({ dc: 126, dreiecke: 520000, ms: 32 }, null, "+5 % Arbeit, +2 ms urteilt nicht");
        urteil({ dc: 140 }, /Arbeit am Schirm springt: 120 → 140 Zeichen-Aufrufe/, "+17 % Zeichen-Aufrufe ROT beim Namen");
        urteil({ dreiecke: 600000 }, /500000 → 600000 Dreiecke/, "+20 % Dreiecke ROT beim Namen");
        urteil({ dc: 140, ms: 47 }, /Bildzeit springt: 30 → 47 ms/, "Bildzeit MIT der Arbeit ROT");
        urteil({ ms: 61 }, /Bildzeit springt: 30 → 61 ms/, "Bildzeit über dem Doppelten allein ROT");
        // DER EINGESCHWUNGENE SPRUNG (platz5 16.12.: 8,1 → 109,1 ms blieb grün unter einem Bildrate-Band mit Ladezeiten bei 5 fps)
        {
            const R = { bildrate: [60, 20, 5, 120, 30] };
            const gv = { regen: [["tropfen", 1]], wald: [["baum", 2]] }, gn = { regen: [["tropfen", 96]], wald: [["baum", 2.5]] }; // prettier-ignore
            const u = folgeUrteil({ ms: 8.1, dc: 120, dreiecke: 500000, rausch: R, glieder: gv }, { ms: 109.1, dc: 120, dreiecke: 500000, haelften: { ms: [104, 109.1] }, glieder: gn }); // prettier-ignore
            if (!u.rot.some((x) => /Bildzeit springt: 8\.1 → 109\.1 ms · eingeschwungen 109\.1 ms .*Täter-Buch regen \+95\.0 ms/.test(x))) f.push(`folgeUrteil eingeschwungen: [${u.rot.join(" | ")}] · ${u.tat}`); // prettier-ignore
            const still = folgeUrteil({ ms: 8.1, dc: 120, dreiecke: 500000, rausch: R }, { ms: 109.1, dc: 120, dreiecke: 500000, haelften: { ms: [109.1, 9] } }); // prettier-ignore
            if (still.rot.some((x) => /Bildzeit/.test(x))) f.push(`folgeUrteil Ausschlag vor dem Einschwingen: ${still.rot.join(" | ")}`);
        }
        // WER STIEG: die Gruppe mit dem größten Anstieg der Dreiecke zuerst, eine neue beim Namen, eine gefallene nie; der Täter-Kopf vorn
        {
            const kv = { "f:eiche:L0": [10, 100000], "g:chunk": [40, 300000], "tier:reh": [2, 5000] };
            const kn = { "f:eiche:L0": [12, 160000], "g:chunk": [40, 290000], "bauSatz:dorf": [30, 140000], "tier:reh": [2, 5000] };
            const u = folgeUrteil({ ms: 30, dc: 52, dreiecke: 405000, klassen: kv }, { ms: 30, dc: 84, dreiecke: 595000, klassen: kn }, ["fe50b3c7 micha: omen-a: DICHTE-Schnitt", "0ab41c45 x: y"]); // prettier-ignore
            const soll = "die Arbeit am Schirm springt: 52 → 84 Zeichen-Aufrufe, 405000 → 595000 Dreiecke je Bild · gestiegen im Blick: bauSatz:dorf (neu) +140000 Dreiecke +30 Objekte, f:eiche:L0 +60000 Dreiecke +2 Objekte · Täter-Kopf fe50b3c7 micha: omen-a: DICHTE-Schnitt (+1 weitere an der Seite: 0ab41c45)"; // prettier-ignore
            if (u.rot[0] !== soll) f.push(`folgeUrteil wer stieg: ${u.rot[0]}`);
            const ohne = folgeUrteil({ ms: 30, dc: 52, dreiecke: 405000 }, { ms: 30, dc: 84, dreiecke: 595000 });
            if (!/die Gruppen fehlen \(die Welt gab keine/.test(ohne.rot[0] || "")) f.push(`folgeUrteil ohne Gruppen: ${ohne.rot[0]}`);
        }
        // DER KOPF TRÄGT NUR, WAS ER BERÜHREN KANN (fluss 25): die zwei Falsch-Rot der Meister-Folge 5.12. als reine Fälle — e724f1f3
        // (verkehr, stellt das Bild ferner Wagen früher) und a1b64a38 (flur, die Gehre als Keil) gießen keine der Gruppen, die stiegen
        {
            const d1 = "-                if (!ruht && !zwischen) this._verkehrNachKamera(); // das ferne Bild\n+                    if (!ruht) this._verkehrNachKamera();";
            const e1 = folgeUrteil({ ms: 34.8, dc: 89, dreiecke: 329410, klassen: { "nahWiese:L1": [3, 100000], bauSatz: [10, 50000], vogel: [1, 1000] } }, { ms: 75.5, dc: 100, dreiecke: 551983, klassen: { "nahWiese:L1": [4, 383424], bauSatz: [15, 115230], vogel: [2, 35580] } }, ["e724f1f3223 micha: verkehr: das ferne Bild"], kopfKann(d1)); // prettier-ignore
            if (e1.rot.length || !/keine Zeile des Kopfs nennt die Gruppe: nahWiese:L1/.test(e1.offen[0] || "")) f.push(`folgeUrteil e724f1f3: rot ${JSON.stringify(e1.rot)} offen ${JSON.stringify(e1.offen)}`); // prettier-ignore
            const d2 = "+    // die Gehre ist EIN Keil am Stoß\n+    const keil = gehreKeil(stoss, flur);";
            const e2 = folgeUrteil({ ms: 61.3, dc: 101, dreiecke: 539434, klassen: {} }, { ms: 62.2, dc: 202, dreiecke: 522509, klassen: { "bewohner-satz": [7, 316120], "f:kompakt_fwd:L0": [12, 25376], "UNBENANNT:Mesh": [64, 17376] } }, ["a1b64a38f3d MiguellD: flur: die Gehre"], kopfKann(d2)); // prettier-ignore
            if (e2.rot.length || !e2.offen.length) f.push(`folgeUrteil a1b64a38: rot ${JSON.stringify(e2.rot)}`);
            // der echte Täter: sein Diff nennt die Gruppe — ROT mit Täter-Kopf
            const e3 = folgeUrteil({ ms: 30, dc: 52, dreiecke: 405000, klassen: { bauSatz: [10, 100] } }, { ms: 30, dc: 84, dreiecke: 595000, klassen: { bauSatz: [30, 190100] } }, ["abc12345 x: y"], kopfKann("+    m.name = \"bauSatz\";")); // prettier-ignore
            if (!/Täter-Kopf abc12345/.test(e3.rot[0] || "")) f.push(`folgeUrteil echter Täter: ${JSON.stringify(e3)}`);
            // der Blick wanderte: kein Urteil
            {
                const l1 = folgeUrteil({ ms: 30, dc: 213, dreiecke: 405000, geladen: 1 }, { ms: 30, dc: 277, dreiecke: 595000, geladen: 2 }, ["50179cbc x: y"]); // prettier-ignore
                const l2 = folgeUrteil({ ms: 30, dc: 213, dreiecke: 405000, geladen: 1 }, { ms: 30, dc: 277, dreiecke: 595000, geladen: 1 }, ["50179cbc x: y"]); // prettier-ignore
                if (l1.rot.length || !/lud zwischen vorher und nachher neu/.test(l1.tat) || !l2.rot.length) f.push(`folgeUrteil über ein Neu-Laden: ${JSON.stringify(l1.rot)} · gleiche Seite ${l2.rot.length} rot`); // prettier-ignore
                const uw = umzugHalter({ chunks: 0 }, null, null, { was: "die Ankunft (_weltAnkunft)", s: 41 });
                if (!/^der Welt-Wechsel wartet seit 41 s: die Ankunft \(_weltAnkunft\) · /.test(uw)) f.push(`umzugHalter liest den Welt-Wechsel nicht: ${uw}`); // prettier-ignore
            }
            const e4 = folgeUrteil({ ms: 30, dc: 52, dreiecke: 405000, blick: [0, 90, 0, 0, 0, 0, 1] }, { ms: 30, dc: 84, dreiecke: 595000, blick: [12, 90, 0, 0, 0, 0, 1] }); // prettier-ignore
            if (e4.rot.length || !/der Blick wanderte 12\.0 m/.test(e4.tat)) f.push(`folgeUrteil Blick: ${JSON.stringify(e4)}`);
            if (klasseName("f:kompakt_fwd:L0") !== "kompakt_fwd" || klasseName("UNBENANNT:Mesh") !== null || klasseName("tier:reh") !== "reh" || kopfKann("Drehung")("tier:reh")) f.push("klasseName/kopfKann: der Name der Gruppe als Wort"); // prettier-ignore
            // die offene Sprosse ist OFFEN, nie ROT; dieselbe Form mit neuem Ort ist kein neuer Bruch; der Betrieb ist nicht der Kopf
            const sp = (o) => `SPROSSE same.kopplung.aufwaerts S2 ROT: bildpaar_10km_delta_e_sonst_max 14.99 (Soll ≤ 1) · am Ort ${o}`;
            const bw = (x) => `BEWOHNER: wohnhaus #431794 — der Ort ${x}/-541.6 im Dorf-Plan „Daetert" erreicht keinen Weg frei`;
            const nS = stimmeNeu({ bruch: [bw("-478.4")], wurf: null }, { bruch: [bw("-376.7"), sp("51,82"), sp("99,78"), "ORT: neu"], wurf: null });
            if (nS.join("|") !== "Bruch-Buch: ORT: neu") f.push(`stimmeNeu Form/Sprosse: ${JSON.stringify(nS)}`);
            const oS = stimmeOffen({ bruch: [sp("51,82"), sp("99,78")] });
            if (oS.length !== 1 || !/same\.kopplung\.aufwaerts S2 reißt an 2 Orten/.test(oS[0])) f.push(`stimmeOffen: ${JSON.stringify(oS)}`);
            const bf = ["Bruch-Buch: TÜR: Akt 785 (wuchs3 · bild) hielt die Welt 60 s [Akt 785 · wuchs3 · bild]", "Bruch-Buch: werkstatt: das Buch x ist 2× offen [Akt 18 · folge · tausch]", "Bruch-Buch: NERV diag-x: ❌ y [Besitzer ohne Datei · gerufen von stadt3 · Baum 7e63d762]", "Bruch-Buch: DIE WELT HEILTE nach 6 s", "Bruch-Buch: BEWOHNER: neu [Akt 773 · folge · eval]"].map(bruchFremd); // prettier-ignore
            if (bf.join("|") !== "aus dem Akt von wuchs3|die Werkstatt|der Nerv eines Baums|die Tür|") f.push(`bruchFremd: ${bf.join("|")}`);
            const fd = folgeDelta({ rot: [], gruen: ["SPROSSE a S1: ROT → GRÜN"], offen: ["x"], steht: ["y", "z"] });
            if (fd !== "GRÜN · Delta: neu rot 0, neu grün 1 · offen 1 · steht 2") f.push(`folgeDelta: ${fd}`);
        }
        // DER SCHLECHTESTE ORT UND DIE MINDESTZAHL (Schranke b, Koordinator 4.12.): `_sprosse` aus stamm/dienst.js am Kopf, an einer
        // Attrappe der Welt — ein Ort ⇒ die Zeile urteilt schon (GRÜN, `orte` 1; die Mindestzahl hält allein tafel-buch über die Akten
        // aller Geräte), drei Orte mit einem schlechten ⇒ ROT mit dem schlechtesten Wert und seinem Ort, eine Welt-Zeile urteilt an EINEM Ort
        {
            const q = gitText("show", "HEAD:stamm/dienst.js");
            // die Methode am NAMEN (gate:apparat Klinge 3: `stammLib.methodeAm`), nie an ihrer Parameter-Liste
            const m = stammLib.kopf(q, "_sprosse") < 0 ? null : stammLib.methodeAm(q, "_sprosse");
            if (!m || !/\braum\b/.test(m.args)) f.push("_sprosse: die Methode mit Geltungsraum fehlt in stamm/dienst.js am Kopf");
            else {
                // DER SAMMLER DES WIRTS: `_wirtSammler` am Kopf trägt Stand und Orte in die Grenze ein, der Abschied liest die Eintragung
                const ws = stammLib.kopf(q, "_wirtSammler") < 0 ? null : stammLib.methodeAm(q, "_wirtSammler");
                const AR = { WELT_GRENZE: { sammler: new Set() } };
                const sp = new Function("AnazhRealm", "return function _sprosse(" + m.args + ") {" + m.rumpf + "}")(AR); // prettier-ignore
                const W = { state: { spielZeit: 0 }, meld: [], _bruchMelden(z) { this.meld.push(z); } }; // prettier-ignore
                if (!ws) f.push("_wirtSammler fehlt in stamm/dienst.js am Kopf (der Nerv fiele mit jedem Wechsel)");
                else W._wirtSammler = new Function("AnazhRealm", "return function _wirtSammler(" + ws.args + ") {" + ws.rumpf + "}")(AR); // prettier-ignore
                const M = (v) => [{ wort: "ks", wert: v, richtung: "≤", soll: 0.25 }];
                const S = () => W._sprossenStand.get("t.flur S2");
                sp.call(W, "t.flur", 2, M(0.1), "ort-a");
                const s1 = S();
                if (!(s1.schweigt === null && !s1.rot.length && s1.orte === 1 && !W.meld.length)) f.push("_sprosse ein Ort urteilt nicht (die Stille unter drei Orten fiel, das Buch hält die Mindestzahl): " + JSON.stringify(s1)); // prettier-ignore
                // ROT an einem Ort spricht auch (ohne Melder: der Ort hielt dort nie)
                sp.call(W, "t.eins", 1, M(0.9), "ort-x");
                const e1 = W._sprossenStand.get("t.eins S1");
                if (!(e1.schweigt === null && e1.rot.join() === "ks" && e1.orte === 1 && !W.meld.length)) f.push("_sprosse ein Ort ROT: " + JSON.stringify(e1)); // prettier-ignore
                sp.call(W, "t.flur", 2, M(1.0), "ort-b");
                sp.call(W, "t.flur", 2, M(0.2), "ort-c");
                const s3 = S();
                if (!(s3.schweigt === null && s3.rot.join() === "ks" && s3.masse[0].wert === 1 && s3.masse[0].ort === "ort-b" && s3.orte === 3)) f.push("_sprosse drei Orte, einer schlecht ⇒ ROT am schlechtesten: " + JSON.stringify(s3)); // prettier-ignore
                // DIE STILLE ZEILE (Koordinator 4.12., same.preis): `still` ⇒ die Zeile schweigt mit dem Grund, ein Wert über dem Soll ist kein
                // ROT und kein Bruch (die Boot-Lesung mit 50 ms)
                {
                    const n0 = W.meld.length;
                    sp.call(W, "t.preis", 1, [{ wort: "bild_p95_ms", wert: 50, richtung: "≤", soll: 34 }], undefined, null, "welt", "Welt steht nicht (offen: wald 1200, spielZeit 67 s)"); // prettier-ignore
                    const st = W._sprossenStand.get("t.preis S1");
                    if (!(st && st.schweigt === "Welt steht nicht (offen: wald 1200, spielZeit 67 s)" && !st.rot.length && W.meld.length === n0)) f.push("_sprosse still: " + JSON.stringify(st) + " · Melder " + (W.meld.length - n0)); // prettier-ignore
                    sp.call(W, "t.preis", 1, [{ wort: "bild_p95_ms", wert: 50, richtung: "≤", soll: 34 }], undefined, null, "welt");
                    const st2 = W._sprossenStand.get("t.preis S1");
                    if (!(st2.schweigt === null && st2.rot.join() === "bild_p95_ms" && W.meld.length === n0 + 1)) f.push("_sprosse ohne still (stehende Welt): " + JSON.stringify(st2)); // prettier-ignore
                }
                // die Ort-Akte: je Ort die Werte DIESES Orts (`jeOrt`), daraus schreibt die Folge je Ort eine Akte
                const jo = JSON.stringify((s3.jeOrt || []).map((x) => [x.ort, x.masse[0].wert]));
                if (jo !== '[["ort-a",0.1],["ort-b",1],["ort-c",0.2]]') f.push("_sprosse je Ort die eigenen Werte (jeOrt): " + jo);
                sp.call(W, "t.flur", 2, M(0.1), "ort-b"); // der Ort heilt ⇒ GRÜN über alle drei
                if (S().rot.length || S().masse[0].wert !== 0.2) f.push("_sprosse der geheilte Ort zählt neu: " + JSON.stringify(S()));
                sp.call(W, "t.himmel", 1, M(0.1), "", null, "welt");
                const sw = W._sprossenStand.get("t.himmel S1");
                if (!(sw.schweigt === null && !sw.rot.length && sw.raum === "welt" && sw.orte === 1)) f.push("_sprosse eine Welt-Zeile urteilt an einem Ort: " + JSON.stringify(sw)); // prettier-ignore
                // DIE STRENGE RICHTUNG (Koordinator 4.12.: „0 bei „> 0“ ⇒ ROT“): „>“/„<“ reißen an der Grenze, „≥“/„≤“ halten dort
                const R = (r, wert) => (sp.call(W, "t.streng", 1, [{ wort: "w", wert, richtung: r, soll: 0 }], "", null, "welt"), W._sprossenStand.get("t.streng S1").rot.join()); // prettier-ignore
                const streng = [R(">", 0), R(">", 0.5), R("≥", 0), R("<", 0), R("<", -0.5), R("≤", 0)].join("|");
                if (streng !== "w|||w||") f.push("_sprosse die strenge Richtung (> 0 bei 0 ⇒ ROT, ≥ 0 bei 0 ⇒ GRÜN; < ebenso): " + streng);
                const ein = [...AR.WELT_GRENZE.sammler].sort().join();
                if (ein !== "_sprossenOrte,_sprossenStand") f.push("_sprosse trägt Stand und Orte nicht als Sammler des Wirts ein: " + (ein || "keiner")); // prettier-ignore
                if (!/const bleibtFeld = [^\n]*G\.sammler\.has\(k\)/.test(gitText("show", "HEAD:stamm/speicher-laden.js")))
                    f.push("der Abschied (stamm/speicher-laden.js bleibtFeld) liest WELT_GRENZE.sammler nicht: der Nerv fiele mit jedem Wechsel");
            }
        }
        // DER PREIS AUS DEM RING (Koordinator 4.12., passiv): `_preisFenster` aus stamm/dirigent-regler.js am Kopf an einem Ring von
        // Hand — 60 s ohne Akt: sauber mit p95/max; ein Akt eines Machers im Fenster bricht es beim Namen; der eigene Lese-Akt nicht;
        // ein junger Ring (Neu-Laden) bricht es
        {
            const q = gitText("show", "HEAD:stamm/dirigent-regler.js");
            // die Methoden am NAMEN (gate:apparat Klinge 3: `stammLib.methodeAm`), nie an ihrer Parameter-Liste
            const amNamen = (name, AR, vor = "") => {
                if (stammLib.kopf(q, name) < 0) return null;
                const m = stammLib.methodeAm(q, name);
                return new Function("AnazhRealm", vor + "return function " + name + "(" + m.args + ") {" + m.rumpf + "}")(AR);
            };
            const pf = amNamen("_preisFenster", { BILD_RING_S: 60, BILD_RING_HZ: 144 });
            if (!pf) f.push("_preisFenster fehlt in stamm/dirigent-regler.js am Kopf");
            else {
                const ring = (alter, akt) => {
                    const L = 8640, R = { ms: new Float32Array(L), t: new Float64Array(L), akt: new Int32Array(L), i: 0, n: 0, start: performance.now() - alter * 1000, akte: new Map([[7, { name: "holz · tausch stamm/x.js", art: "aendert" }], [9, { name: "folge · lesen", art: "aendert" }], [11, { name: "folge · eval", art: "liest" }]]) }; // prettier-ignore
                    for (let k = 0; k < 1800; k++) {
                        R.ms[R.i] = k === 900 ? 120 : 20 + (k % 10);
                        R.t[R.i] = performance.now() - (1800 - k) * 33;
                        R.akt[R.i] = akt && k > 1000 && k < 1010 ? akt : 0;
                        R.i++, R.n++;
                    }
                    return { state: { flightRecorder: { bildRing: R } } };
                };
                const p1 = pf.call(ring(600, 0));
                const p2 = pf.call(ring(600, 7));
                globalThis.__werkAkt = { nr: 9 };
                const p3 = pf.call(ring(600, 9));
                globalThis.__werkAkt = null;
                const p4 = pf.call(ring(20, 0));
                const p5 = pf.call(ring(600, 11)); // ein Akt der Art „liest“ (der Neben-Ruf der Folge) bricht nicht
                const z = [p1.sauber, p1.bild_p95_ms, p1.bild_max_ms, p2.sauber, p2.brach.join(), p3.sauber, p4.sauber, /^Neu-Laden vor 20/.test(p4.brach[0] || ""), p5.sauber].join(" | "); // prettier-ignore
                if (z !== "true | 29 | 120 | false | Akt 7 holz · tausch stamm/x.js | true | false | true | true") f.push("_preisFenster: " + z);
                // DER RING TRÄGT GEZEICHNETE BILDER (Koordinator 4.12.): 30 Bilder/s des Browsers, 100 und 200 Takte/s (Warten der Werkbank
                // treibt Takte ohne Bild) ⇒ je Bild EIN Platz, die Takt-Zeit gesammelt; die Deckung 60 s, das p95 die Zeit je Bild (≈ 33 ms)
                const AR = { BILD_RING_S: 60, BILD_RING_HZ: 144 };
                const tick = amNamen("_bildRingTick", AR);
                if (!tick) f.push("_bildRingTick fehlt in stamm/dirigent-regler.js am Kopf");
                else {
                    const pf2 = amNamen("_preisFenster", AR);
                    for (const hz of [100, 200]) {
                        const fr = {}, dt = 1000 / hz;
                        let jetzt = 1e6, geschrieben = 0;
                        for (let k = 0; k < hz * 120; k++) (jetzt += dt), (geschrieben += tick(fr, dt, jetzt, Math.floor(jetzt / (1000 / 30))) ? 1 : 0); // prettier-ignore
                        const P = pf2.call({ state: { flightRecorder: fr } });
                        const zz = [Math.round(geschrieben / 120), P.sauber, P.bilder >= 1795 && P.bilder <= 1805, P.bild_p95_ms >= 33 && P.bild_p95_ms <= 40].join(" | ");
                        if (zz !== "30 | true | true | true") f.push("_bildRingTick bei 30 Bildern/s und " + hz + " Takten/s: " + zz + " (" + JSON.stringify(P).slice(0, 160) + ")");
                    }
                    // DER RING TRÄGT 60 s BEI JEDER BILDRATE (Koordinator 4.12., Radeon an c1d17345 „trägt nur 45.7 s“): 300 Bilder/s über
                    // 120 s — 16 von 17 Bildern 0,6–1,6 ms, jedes 17. 30–48 ms (Mittel ≈ 3,3 ms) — ⇒ das Fenster ist ganz und sauber, p95
                    // und max gleich denen der VOLLEN Liste, die Zahl der Bilder bis auf einen Platz am Rand
                    {
                        const fr = {}, voll = [];
                        let jetzt = 1e6;
                        for (let k = 0; k < 300 * 120; k++) {
                            const ms = k % 17 === 0 ? 30 + (k % 7) * 3 : 0.6 + (k % 11) / 10;
                            jetzt += ms;
                            tick(fr, ms, jetzt, jetzt);
                            voll.push([jetzt, ms]);
                        }
                        const fenster = voll.filter(([t]) => t >= jetzt - 60000).map(([, ms]) => ms).sort((x, y) => x - y);
                        const P = pf2.call({ state: { flightRecorder: fr } });
                        const r2 = (x) => Math.round(x * 100) / 100;
                        const hz = Math.round(voll.length / ((jetzt - 1e6) / 1000));
                        const zz = [hz >= 290, P.sauber, P.bild_p95_ms === r2(fenster[Math.ceil(0.95 * fenster.length) - 1]), P.bild_max_ms === r2(fenster[fenster.length - 1]), Math.abs(P.bilder - fenster.length) <= 16].join(" | "); // prettier-ignore
                        // DIE STEHENDE WELT ZUERST (Koordinator 4.12.): 120 s Boot mit 50 ms je Bild und offenem Wald ⇒ kein Preis, „Welt steht
                        // nicht (offen: wald 1200, spielZeit 67 s)“; nur leute offen ⇒ „leute kreist“; danach 80 s leer ⇒ sauber. Die Zeile
                        // same.preis (`_preisZeile`) gibt den Grund als `still` an _sprosse — nie ROT
                        {
                            const ARp = { BILD_RING_S: 60, BILD_RING_HZ: 144, PREIS_RUHE_S: 65, PREIS_ZEILE: { leiter: "same.preis", p95: 34, max: 101, takt: 10 } }; // prettier-ignore
                            const tickP = amNamen("_bildRingTick", ARp), pfP = amNamen("_preisFenster", ARp), pz = amNamen("_preisZeile", ARp); // prettier-ignore
                            if (!pz) f.push("_preisZeile fehlt in stamm/dirigent-regler.js am Kopf");
                            else {
                                let offen = { wald: 1200, leute: 0 }, t0 = 1e6;
                                const welt = { state: { spielZeit: 67, flightRecorder: {} }, _weltOffen: () => offen, rufe: [], _sprosse(...a) { this.rufe.push(a); } }; // prettier-ignore
                                welt._preisFenster = pfP;
                                welt._preisZeile = pz;
                                const lauf = (s) => { for (let k = 0; k < s * 20; k++) (t0 += 50), tickP.call(welt, welt.state.flightRecorder, 50, t0, t0); }; // prettier-ignore
                                lauf(120);
                                const boot = pfP.call(welt);
                                const zBoot = welt.rufe[welt.rufe.length - 1] || [];
                                offen = { wald: 0, leute: 2882 };
                                lauf(30);
                                const leute = pfP.call(welt);
                                offen = { wald: 0, leute: 0 };
                                lauf(80);
                                const steht = pfP.call(welt);
                                const zSteht = welt.rufe[welt.rufe.length - 1] || [];
                                const zp = [boot.sauber, boot.stehtNicht, zBoot[6], leute.stehtNicht, steht.sauber, steht.bild_p95_ms, zSteht[6] === null, zSteht[0], zSteht[5]].join(" | "); // prettier-ignore
                                if (zp !== "false | Welt steht nicht (offen: wald 1200, spielZeit 67 s) | Welt steht nicht (offen: wald 1200, spielZeit 67 s) | leute kreist (Welt steht nicht: leute 2882) | true | 50 | true | same.preis | welt") f.push("Preis an der stehenden Welt: " + zp); // prettier-ignore
                            }
                        }
                        if (zz !== "true | true | true | true | true") f.push("_bildRingTick bei " + hz + " Bildern/s: " + zz + " (" + JSON.stringify(P).slice(0, 200) + ", voll p95 " + fenster[Math.ceil(0.95 * fenster.length) - 1] + " max " + fenster[fenster.length - 1] + " n " + fenster.length + ")"); // prettier-ignore
                    }
                }
            }
        }
        f.push(...require("./tafel-akte.cjs").selbsttest().map((x) => "Akte der Mappe: " + x));
        // die Helligkeit des Blicks: ein PNG je Filter (0 · 1 Sub · 2 Up · 3 Mittel · 4 Paeth) liest dieselben Pixel; ein schwarzes
        // Bild liegt unter BLICK_SCHWARZ, ein graues (Luma 128) darüber
        const pngAus = (pix, W, H, filter) => {
            const zeilen = [];
            for (let y = 0; y < H; y++) {
                const z = pix.subarray(y * W * 3, (y + 1) * W * 3), v = y ? pix.subarray((y - 1) * W * 3, y * W * 3) : Buffer.alloc(W * 3); // prettier-ignore
                const k = Buffer.alloc(W * 3);
                for (let i = 0; i < W * 3; i++) {
                    const a = i >= 3 ? z[i - 3] : 0, b = v[i], c = i >= 3 ? v[i - 3] : 0, p = a + b - c; // prettier-ignore
                    const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); // prettier-ignore
                    k[i] = (z[i] - [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][filter]) & 255;
                }
                zeilen.push(Buffer.from([filter]), k);
            }
            const stueck = (art, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); return Buffer.concat([l, Buffer.from(art, "latin1"), d, Buffer.alloc(4)]); }; // prettier-ignore
            const ihdr = Buffer.alloc(13);
            ihdr.writeUInt32BE(W, 0), ihdr.writeUInt32BE(H, 4), (ihdr[8] = 8), (ihdr[9] = 2);
            return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), stueck("IHDR", ihdr), stueck("IDAT", require("zlib").deflateSync(Buffer.concat(zeilen))), stueck("IEND", Buffer.alloc(0))]); // prettier-ignore
        };
        const bunt = Buffer.alloc(5 * 4 * 3);
        for (let i = 0; i < bunt.length; i++) bunt[i] = (i * 37 + 11) & 255;
        const hSoll = JSON.stringify(pngHelle(pngAus(bunt, 5, 4, 0)));
        for (const fi of [1, 2, 3, 4]) if (JSON.stringify(pngHelle(pngAus(bunt, 5, 4, fi))) !== hSoll) f.push(`pngHelle: Filter ${fi} liest ${JSON.stringify(pngHelle(pngAus(bunt, 5, 4, fi)))} statt ${hSoll}`); // prettier-ignore
        const schwarz = pngHelle(pngAus(Buffer.alloc(48), 4, 4, 0)), grau = pngHelle(pngAus(Buffer.alloc(48, 128), 4, 4, 2)); // prettier-ignore
        const istSchwarz = (h) => h.mittel < BLICK_SCHWARZ.mittel && h.max < BLICK_SCHWARZ.max;
        if (!istSchwarz(schwarz) || istSchwarz(grau) || grau.mittel !== 128) f.push(`BLICK_SCHWARZ: schwarz ${JSON.stringify(schwarz)} · grau ${JSON.stringify(grau)}`); // prettier-ignore
        // DAS SCHWARZE BILD BEI VOLLEN RUFEN (`schwarzUrteil`): zwei schwarze Bilder bei 300 Rufen sind TOT, auch unter einem Fadenkreuz
        // (10 helle von 400 Pixeln); EIN schwarzes, schwarz neben grau, schwarz ohne Rufe und die Nacht (Luma 2 überall: ein Rest an
        // Helligkeit) sind es nicht. Die Mutanten „ein Bild genügt“ und „ohne Zeichen-Rufe“ bestehen nicht
        const kreuz = Buffer.alloc(20 * 20 * 3);
        for (let i = 0; i < 10; i++) kreuz.fill(255, (i * 41) * 3, (i * 41) * 3 + 3);
        const [hk, nacht] = [pngHelle(pngAus(kreuz, 20, 20, 1)), pngHelle(pngAus(Buffer.alloc(48, 2), 4, 4, 0))];
        const su = (hs, rufe, S) => (schwarzUrteil(hs, rufe, S) ? "tot" : "-");
        const szw = [su([schwarz, schwarz], 300), su([hk, hk], 300), su([schwarz], 300), su([schwarz, grau], 300), su([schwarz, schwarz], 0), su([nacht, nacht], 300)].join(" "); // prettier-ignore
        if (szw !== "tot tot - - - -") f.push(`schwarzUrteil: ${szw}, Soll tot tot - - - - (schwarz · Fadenkreuz · eins · grau · ohne Rufe · Nacht)`);
        const ohneRufe = new Function(`return (${String(schwarzUrteil).replace("!(rufe > 0) || ", "")})`)();
        if (su([schwarz], 300, { ...SCHWARZ, folge: 1 }) !== "tot" || !ohneRufe([schwarz, schwarz], 0, SCHWARZ)) f.push("schwarzUrteil: ein Mutant (ein Bild genügt · ohne Zeichen-Rufe) besteht"); // prettier-ignore
        // (platz6 A158) DIE NACHT IST KEIN TOTES BILD: das Fadenkreuz (97,5 % Luma 0, zehn helle) unter der Sonne bei −20° ist die
        // bedeckte Nacht mit Sternen (OMEN 15.12. 23:40, Welt-Uhr 20:32) — lebt; dasselbe bei −3° (Dämmerung) und ohne gelesene Sonne
        // tot wie zuvor; das ganz schwarze Bild (NaN) in der Nacht tot. Die Mutante „die Sonne zählt nicht“ fällt am ersten Fall
        const so = (h, y) => ({ ...h, sonne: Math.sin((y * Math.PI) / 180) });
        const suhr = [su([so(hk, -20), so(hk, -20)], 300), su([so(hk, -3), so(hk, -3)], 300), su([so(schwarz, -20), so(schwarz, -20)], 300), su([so(hk, -20), hk], 300)].join(" "); // prettier-ignore
        if (suhr !== "- tot tot tot") f.push(`schwarzUrteil der Uhr: ${suhr}, Soll - tot tot tot (Nacht mit Stern · Dämmerung · NaN in der Nacht · Sonne ungelesen)`); // prettier-ignore
        if (!/Sonne -20° — Nacht, und kein Pixel lebt/.test(schwarzUrteil([so(schwarz, -20), so(schwarz, -20)], 300) || "")) f.push("schwarzUrteil: das tote Bild der Nacht nennt die Sonne nicht"); // prettier-ignore
        // der Nerv der Uhr: dunkel ohne Sonne feuert, dunkel mit Sonne und hell ohne Sonne still
        const suhrN = [schwarzUhr([schwarz, schwarz], 300), schwarzUhr([so(schwarz, -20), so(schwarz, -20)], 300), schwarzUhr([grau, grau], 300)].map((z) => (z ? "feuert" : "still")).join(" "); // prettier-ignore
        if (suhrN !== "feuert still still") f.push(`der Nerv schwarz-uhr: ${suhrN}, Soll feuert still still (dunkel ohne Sonne · dunkel mit Sonne · hell)`); // prettier-ignore
        if (schwarzUhr([schwarz, schwarz], 300, undefined, "taub")) f.push("der Nerv schwarz-uhr: die Mutante „taub“ feuert noch — die Probe ist vakuös"); // prettier-ignore
        if (!/NERV schwarz-uhr: 2 von 2 .*Täter: stamm\/bild-himmel\.js/.test(schwarzUhr([schwarz, schwarz], 300) || "")) f.push("der Nerv schwarz-uhr nennt Zahl und Täter nicht"); // prettier-ignore
        if (schwarz.nullN !== 16 || grau.nullN !== 0) f.push(`pngHelle: nullN schwarz ${schwarz.nullN} · grau ${grau.nullN}, Soll 16 · 0`);
        // DIE AUFNAHME MIT AUSSCHNITT (`schnappWahl`): eine offene wartet, die Seite auf 32 × 18 heilt, die volle Leinwand nimmt; die
        // Mutante (der Stand vor treiber 3: jede Leinwand wird genommen, auch neben einer offenen Aufnahme) besteht nicht
        const snw = (g) => [g([0, 0, 1280, 720], {}), g([0, 0, 32, 18], null), g([0, 0, 1280, 720], null)].join(" ");
        if (snw(schnappWahl) !== "warten heilen nehmen") f.push(`schnappWahl: ${snw(schnappWahl)}, Soll warten heilen nehmen (offen · 32 × 18 · 1280 × 720)`); // prettier-ignore
        if (snw(() => "nehmen") === "warten heilen nehmen") f.push("schnappWahl: die Mutante (jede Leinwand wird genommen) besteht");
        // DIE ANSICHT BLEIBT (treiber 4, `mitteWeg`): Chrome als Modell nach content/browser/devtools/protocol/page_handler.cc — eine
        // Aufnahme mit `clip` merkt sich die Ansicht und stellt sie auf clip × scale, ihr Ende stellt die gemerkte zurück, eine Sitzung,
        // die vorher geht, nie (WeakPtr); ein Screencast rührt sie nicht an; setDeviceMetricsOverride MIT Maß setzt sie, clear nicht.
        // Fall: zwei kleine Bilder überlappen (die Folge neben der Tür) · die Sitzung geht mitten im Bild (Akt 65, die Übergabe) — die
        // Ansicht bleibt 1920 × 1080. Die Mutante (der Weg bis treiber 3, `clip` mit `scale`) lässt genau das Maß der 4851 stehen, 32 × 18
        const ansicht = (schritte, a = [1920, 1080]) => {
            const gemerkt = new Map();
            for (const [art, id, w] of schritte) {
                const c = w && w.params && w.params.clip;
                if (art === "auf" && w.methode === "Page.captureScreenshot" && c) (gemerkt.set(id, a), (a = [Math.ceil(c.width * (c.scale || 1)), Math.ceil(c.height * (c.scale || 1))])); // prettier-ignore
                else if (art === "ende" && gemerkt.has(id)) (a = gemerkt.get(id)), gemerkt.delete(id);
                else if (art === "los") gemerkt.delete(id);
                else if (art === "heil" && w.methode === "Emulation.setDeviceMetricsOverride" && w.params.width > 0) a = [w.params.width, w.params.height];
            }
            return a.join(" × ");
        };
        const vollL = [0, 0, 1920, 1080];
        const clipWeg = (b, l) => ({ methode: "Page.captureScreenshot", params: { format: "png", clip: { x: l[0] + l[2] / 4, y: l[1] + l[3] / 4, width: l[2] / 2, height: l[3] / 2, scale: b / (l[2] / 2) } } }); // prettier-ignore
        const ansF = (weg) => [ansicht([["auf", "A", weg(SCHWARZ.breite, vollL)], ["auf", "B", weg(64, vollL)], ["ende", "A"], ["ende", "B"]]), ansicht([["auf", "A", weg(SCHWARZ.breite, vollL)], ["los", "A"]])].join(" · "); // prettier-ignore
        if (ansF((b) => mitteWeg(b)) !== "1920 × 1080 · 1920 × 1080") f.push(`mitteWeg: die Ansicht wird ${ansF((b) => mitteWeg(b))}, Soll 1920 × 1080 · 1920 × 1080 (zwei überlappen · die Sitzung geht im Bild)`); // prettier-ignore
        if (ansF(clipWeg) !== "32 × 18 · 32 × 18") f.push(`mitteWeg: die Mutante (clip mit scale) lässt ${ansF(clipWeg)} stehen, Soll 32 × 18 · 32 × 18 — das Modell trifft Chrome nicht`); // prettier-ignore
        const kleinH = (heil) => ansicht([["auf", "A", clipWeg(SCHWARZ.breite, vollL)], ["los", "A"], ["heil", 0, heil]]);
        if (kleinH({ methode: "Emulation.setDeviceMetricsOverride", params: { width: 1920, height: 1080 } }) !== "1920 × 1080" || kleinH({ methode: "Emulation.clearDeviceMetricsOverride", params: {} }) !== "32 × 18") f.push("fensterStellen: im Modell heilt das Fenster mit Maß nicht oder die Räumung ohne Maß heilt (06:11–06:17 wirkte sie nie)"); // prettier-ignore
        // die Stufen: Fenster, dann Browser, dann EINMAL rot, dann still; die Mutante (der Stand bis treiber 3: räumen, dann rot) besteht nicht
        const stw = (g) => [1, 2, 3, 4].map((n) => g(n) || "-").join(" ");
        if (stw(kleinStufe) !== "fenster browser rot -") f.push(`kleinStufe: ${stw(kleinStufe)}, Soll fenster browser rot -`);
        if (stw((n) => (n === 1 ? "räumen" : n === 2 ? "rot" : null)) === "fenster browser rot -") f.push("kleinStufe: die Mutante (räumen, dann rot) besteht");
        // die Mitte im Bild des Compositors: 64 × 36 aus einer Ansicht 1920 × 1080 → 32 × 18 Pixel ab (16, 9); `pngHelle` zählt nur sie
        if (JSON.stringify(mitteAus(vollL, { deviceWidth: 1920, deviceHeight: 1080 }, 64, 36)) !== "[16,9,48,27]") f.push(`mitteAus: ${JSON.stringify(mitteAus(vollL, { deviceWidth: 1920, deviceHeight: 1080 }, 64, 36))}, Soll [16,9,48,27]`); // prettier-ignore
        const halb = Buffer.alloc(4 * 4 * 3);
        for (let y = 0; y < 4; y++) halb.fill(128, (y * 4 + 2) * 3, (y * 4 + 4) * 3);
        const [hh0, hh1] = [pngHelle(pngAus(halb, 4, 4, 1), [2, 0, 4, 4]), pngHelle(pngAus(halb, 4, 4, 1))];
        if (hh0.mittel !== 128 || hh0.nullN !== 0 || hh0.n !== 8 || hh1.nullN !== 8) f.push(`pngHelle: der Ausschnitt liest ${JSON.stringify(hh0)} (ganz ${JSON.stringify(hh1)}), Soll mittel 128 · nullN 0 · n 8`); // prettier-ignore
        // DER RAUM DER LADUNG (`raumZeile`, fluss 51): leer heißt Haufen ≤ 100 MB UND der alte Renderer ging; ein Haufen darüber oder
        // kein gegangener Renderer ist laut; nach der Ankunft trägt die Zeile Sekunden und MB
        const raz = (r) => raumZeile({ vorMb: 1494, isolateVor: 15, ms: 900, ...r });
        const rzw = [raz({ leerMb: 4, prozess: { ging: [11], neu: [12] } }), raz({ leerMb: 4, prozess: { ging: [], neu: [] } }), raz({ leerMb: 900, prozess: { ging: [11], neu: [12] } }), raz({ leerMb: 4, prozess: null })].map((z) => (/^lud in einen leeren/.test(z) ? "leer" : /^LUD IN EINEN RAUM, DER NICHT/.test(z) ? "VOLL" : "?")).join(" "); // prettier-ignore
        if (rzw !== "leer VOLL VOLL leer") f.push(`raumZeile: ${rzw}, Soll leer VOLL VOLL leer (ging · keiner ging · Haufen 900 · Renderer ungelesen)`);
        // DAS GEHEN DER ALTEN WELT (ankunftg4): lebt ihr Renderer nach dem Schließen noch, ist der Raum nicht leer, laut beim Namen; ging er,
        // nennt die Zeile Gerät und Ende; die Uhr der Seite und eine abgelöste Ankunft stehen in derselben Zeile
        const gw = (lebt) => raz({ leerMb: 4, prozess: { ging: [11], neu: [12] }, gehen: { geraet: "zerstört (destroyed)", geraetMs: 120, pid: 11, endeMs: lebt ? 20000 : 900, lebt } }); // prettier-ignore
        if (!/^LUD IN EINEN RAUM, DER NICHT LEER WURDE.*RENDERER DER ALTEN WELT 11 LEBTE 20 s/.test(gw(true)) || !/^lud in einen leeren Raum.*ihr Renderer 11 endete 900 ms nach dem Schließen/.test(gw(false))) f.push(`raumZeile: das Gehen der alten Welt — ${gw(true)} | ${gw(false)}`); // prettier-ignore
        const uz0 = raz({ leerMb: 4, prozess: { ging: [11], neu: [12] }, uhr: { html: 0.33, skript: 13.59, hielt: { ab: 0.88, dauer: 11.75, stil: 1.23, wer: "das Bild der Seite", bilder: 4, summe: 14.27 }, stau: ["samen-core.js", 14.11], da: ["vendor/CSMFrustum.js", 45.93], spaet: ["vendor/CSMFrustum.js", 45.92], aus: 3.79, skripte: [], quelle: 49.72 }, abgeloest: { s: 63.3, durch: "tausch stamm/x.js (ankunftg3)" } }); // prettier-ignore
        const lum = "2026-12-07T10:00:24.441Z", ldn = { art: "laden", um: "2026-12-07T10:00:36.000Z", abgeloest: 63.3, steht: null }; // prettier-ignore
        const la = [ladungAnkunft({}, { art: "laden", um: ldn.um, glieder: { uhr: { html: 1 } } }, lum), ladungAnkunft({}, { art: "tausch", was: "stamm/x.js", letzte: [ldn] }, lum), ladungAnkunft({}, { art: "tausch", letzte: [{ ...ldn, steht: 100 }] }, lum), ladungAnkunft({}, { art: "tausch", letzte: [{ ...ldn, um: "2026-12-07T09:28:55.000Z" }] }, lum)]; // prettier-ignore
        if (JSON.stringify(la) !== '[{"uhr":{"html":1}},{"abgeloest":{"s":63.3,"durch":"tausch stamm/x.js"}},null,null]') f.push(`ladungAnkunft: ${JSON.stringify(la)}, Soll Uhr · abgelöst · stand (gilt) · fremde Ladung (nichts)`); // prettier-ignore
        if (!/HTML 0.33 → erster Skript-Abruf 13.59 s \(das Bild hielt den Parser 11.75 s ab 0.88 s, Stil und Layout ab 1.23 s\).*quelle 49.72 s.*ABGELÖST nach 63.3 s von tausch stamm\/x.js \(ankunftg3\) — die Zahl der Ankunft gilt nicht$/.test(uz0)) f.push(`raumZeile: Uhr und Ablösung — ${uz0}`); // prettier-ignore
        if (!/Renderer 11 → 12 · bereit nach 30 s · der Blick ganz nach 41 s bei 812 MB \(lebend 640\)$/.test(raz({ leerMb: 4, prozess: { ging: [11], neu: [12] }, bereitS: 30, nachMb: 812, lebtMb: 640, stehtS: 41 }))) f.push("raumZeile: die Ankunft fehlt in der Zeile"); // prettier-ignore
        // DAS URTEIL JE KOPF: die Leitern der Bücher, ihre Zeilen im Stand, die Ablage (ein vorläufiges überschreibt kein getauschtes),
        // die Zeilen für den Autor; DER STAND DER WELT: derselbe Grund (andere Ziffern, andere Akte) steht einmal
        const lt = urteilLeitern(['this._sprosse("mensch.nahrung.flur", 2, [', "x._sprosse( 'leben.wasser.rhythmen', n"]);
        if ([...lt].join() !== "mensch.nahrung.flur,leben.wasser.rhythmen") f.push(`urteilLeitern: ${[...lt].join()}`);
        const gz = urteilGesetz([["mensch.nahrung.flur S2", ""], ["mensch.nahrung.flur S3", "deckung"], ["leben.wasser.rhythmen S1", "STILL: kein Fall"], ["planet.wetter.extreme S1", "x"]], lt); // prettier-ignore
        if (gz.map((g) => g.urteil).join() !== "GRÜN,ROT,STILL" || gz[1].wort !== "deckung") f.push(`urteilGesetz: ${JSON.stringify(gz)}`);
        const uo = fs.mkdtempSync(path.join(require("os").tmpdir(), "urteil-selbst-"));
        const ust = { ms: 30, dc: 90, dreiecke: 300000, offen: { chunks: 2 } };
        urteilAblegen(["aaaa"], urteilAus({ ziel: "zz", landungen: [], tat: ["stamm/x.js heiß getauscht (40 ms)"], rot: ["die Bildzeit springt: 30 → 70 ms"], vor: ust, nach: { ...ust, ms: 70, offen: {} } }, { gesetz: gz, alterS: 400 }), uo); // prettier-ignore
        urteilAblegen(["aaaa", "bbbb"], urteilAus({ ziel: "zz", sammelt: "2 Köpfe vor dem Neu-Laden", landungen: [], tat: [], rot: [] }), uo);
        const ua = JSON.parse(fs.readFileSync(path.join(uo, "aaaa.json"), "utf8")), ub = JSON.parse(fs.readFileSync(path.join(uo, "bbbb.json"), "utf8")); // prettier-ignore
        fs.rmSync(uo, { recursive: true, force: true });
        if (ua.stand !== "getauscht" || ub.stand !== "sammelt") f.push(`urteilAblegen: ${ua.stand}/${ub.stand} statt getauscht/sammelt`);
        const uz = urteilZeilen(ua).join("\n");
        if (!/400 s alt/.test(uz) || !/Bildzeit 30 → 70 ms · 90 → 90 Aufrufe/.test(uz) || !/offen chunks 2 → nichts/.test(uz) || !/ROT: die Bildzeit/.test(uz) || !/GESETZ mensch.nahrung.flur S3 ROT: deckung/.test(uz)) f.push(`urteilZeilen: ${uz}`); // prettier-ignore
        const tr = folgeTraegt([{ datei: "a.js", blob: "b1" }, { datei: "a.js", blob: "b2" }, { datei: "c.js", blob: null }], (d) => (d === "a.js" ? "b2" : "x"));
        if (!tr("a.js") || tr("c.js") || tr("d.js") || folgeTraegt([{ datei: "a.js", blob: "b1" }, { datei: "a.js", blob: "b2" }], () => "b1")("a.js")) f.push("folgeTraegt: der letzte Tausch je Datei mit Blob gleich dem Ziel trägt, sonst nicht"); // prettier-ignore
        const sz = [];
        for (const g of ["das Fenster brach: Akt 12 form · probe · Akt 13 folge · eval", "das Fenster brach: Akt 99 auge · bild", "kein Bild in den letzten 5 s (der Loop steht)", "das Fenster brach: Akt 7 folge · eval"]) standSag(() => "00:00", "preis-selbst", g, (z) => sz.push(z)); // prettier-ignore
        if (sz.length !== 3) f.push(`standSag: ${sz.length} Zeilen statt 3 (derselbe Grund mit anderen Akten steht einmal) — ${sz.join(" | ")}`);
        // das fremde Rot hält nicht (`schubUrteil`): erdbau kippt GRÜN → ROT, stand 60 s vor dem Akt ROT, der Diff nennt die Leiter nicht →
        // fremd; flur kippt neu (nie ROT gesehen) → eigen; dieselbe Leiter im Diff → eigen; ein Rot älter als das Fenster → eigen
        const st0 = (sp, bruch = [], je) => ({ bruch, wurf: null, sprossen: sp, ...(je && { sprossenJe: je }) });
        const kv = st0([["mensch.nahrung.erdbau S3", ""], ["mensch.nahrung.flur S2", ""], ["leben.tiere.arten S1", "a"]]);
        const kn = st0([["mensch.nahrung.erdbau S3", "terrassen_ueber_schwelle_pct"], ["mensch.nahrung.flur S2", "deckung"], ["leben.tiere.arten S1", "b"]]); // prettier-ignore
        const kg = new Map([["mensch.nahrung.erdbau S3", 940000]]);
        const k1 = schubUrteil(kv, kn, new Set(), kg, 1000000, 1000000), k2 = schubUrteil(kv, kn, new Set(["mensch.nahrung.erdbau"]), kg, 1000000, 1000000), k3 = schubUrteil(kv, kn, new Set(), kg, 1700000, 1700000); // prettier-ignore
        if (k1.eigen.length !== 1 || !/flur/.test(k1.eigen[0]) || k1.fremd.length !== 1 || !/vor 60 s/.test(k1.fremd[0]) || k2.eigen.length !== 2 || k3.eigen.length !== 2) f.push(`schubUrteil Kipp: ${JSON.stringify([k1, k2.eigen.length, k3.eigen.length])}`); // prettier-ignore
        // DER FALL „auge“ (4.12., sechsmal gehalten): erdbau stand vor dem Tausch ROT (7 von 8 Orten unter 80), eine neue Bruch-Zeile
        // derselben Sprosse am Ort 594043044 hielt den Schub — bis hier ROT, jetzt fremd; derselbe Fall mit schlechterem Wert hält
        const eb = "SPROSSE mensch.nahrung.erdbau S3 ROT: terrassen_ueber_schwelle_pct 12.5 (Soll ≥ 80) · am Ort 594043044 [Akt 81 · auge · probe]";
        const ej = (w, orte) => [["mensch.nahrung.erdbau S3", { masse: [["terrassen_ueber_schwelle_pct", w, "≥", 80]], orte }]];
        const ev = st0([["mensch.nahrung.erdbau S3", "terrassen_ueber_schwelle_pct"]], [], ej(5, [["594043044", ""], ["496348792", "terrassen_ueber_schwelle_pct"]])); // prettier-ignore
        const en = (w) => st0([["mensch.nahrung.erdbau S3", "terrassen_ueber_schwelle_pct"]], [eb], ej(w, [["594043044", "terrassen_ueber_schwelle_pct"], ["496348792", "terrassen_ueber_schwelle_pct"]])); // prettier-ignore
        const a1 = schubUrteil(ev, en(5), new Set()), a2 = schubUrteil(ev, en(2), new Set()), a3 = schubUrteil({ ...ev, sprossenJe: undefined }, { ...en(5), sprossenJe: undefined }, new Set()); // prettier-ignore
        if (a1.eigen.length || !/stand vor deinem Tausch schon ROT/.test(a1.fremd[0] || "") || a2.eigen.length !== 1 || !/5 → 2/.test(a2.eigen[0]) || a3.eigen.length) f.push(`schubUrteil auge: ${JSON.stringify([a1, a2, a3])}`); // prettier-ignore
        // DER ORT DES SPIELERS (netz.gestalt S1, „auge“): GRÜN vor dem Tausch, ROT nur an einem Ort, den die Welt erst danach sah → fremd;
        // reißt ein Ort, den sie kannte → eigen
        const nj = (orte) => [["mensch.netz.gestalt S1", { masse: [["saaten", 1, "≥", 3]], orte }]];
        const nv = st0([["mensch.netz.gestalt S1", ""]], [], nj([["a", ""], ["b", ""], ["c", ""]]));
        const n1 = schubUrteil(nv, st0([["mensch.netz.gestalt S1", "saaten"]], [], nj([["a", ""], ["b", ""], ["c", ""], ["d", "saaten"]])), new Set()); // prettier-ignore
        const n2 = schubUrteil(nv, st0([["mensch.netz.gestalt S1", "saaten"]], [], nj([["a", "saaten"], ["b", ""], ["c", ""]])), new Set());
        if (n1.eigen.length || !/am Ort des Spielers/.test(n1.fremd[0] || "") || n2.eigen.length !== 1) f.push(`schubUrteil Ort: ${JSON.stringify([n1, n2])}`); // prettier-ignore
        // ein neuer Bruch ohne Sprosse und ein neuer Wurf bleiben eigen
        const b1 = schubUrteil(st0([]), { ...st0([], ["BEWOHNER: x"]), wurf: "TypeError" }, new Set());
        if (b1.eigen.length !== 2) f.push(`schubUrteil Bruch: ${JSON.stringify(b1)}`);
        // DER RÜCKTAUSCH (stamm/gelaende-fern.js, 4.12. 21:36): ein GRÜNER Schub (Text „neu“) steht in der Welt, ihr gemeldeter Kopf trägt
        // noch „alt“ — die Probe danach tauschte auf `git show <welt.kopf>` zurück („alt“), jetzt auf das, was die Welt trug („neu“)
        const zeig = (ref) => (ref === "lade:stamm/x.js" ? { status: 0, stdout: "alt" } : { status: 128, stdout: "" });
        const wt = new Map([["stamm/x.js", "neu"]]);
        if (weltFassung(wt, "stamm/x.js", "lade", zeig) !== "neu" || weltFassung(new Map(), "stamm/x.js", "lade", zeig) !== "alt") f.push("weltFassung: die Probe tauscht auf den Text zurück, den die Welt trug"); // prettier-ignore
        // (platz3, A128) DIE DATEI, DIE DIE WELT NIE TRUG: mit `nie` ist ihr Vorher dieser Wert, ohne ihn wirft die Fassung weiter (die Probe)
        let wurf = null;
        try { weltFassung(new Map(), "worlds/x/entwurf-neu.js", "lade", zeig); } catch (e) { wurf = e.message; } // prettier-ignore
        if (weltFassung(new Map(), "worlds/x/entwurf-neu.js", "lade", zeig, null) !== null || weltFassung(wt, "stamm/x.js", "lade", zeig, null) !== "neu" || !/trägt die Welt nicht/.test(String(wurf))) f.push("weltFassung nie: das Vorher einer neuen Datei ist null, die Fassung ohne `nie` wirft"); // prettier-ignore
        // DAS STEHENDE BRUCH, DAS WIEDERKAM (9ee62210 flur, „Marktstand 0 in ‚Miwert‘“): vor trug es nicht (aus dem Buch von 64 gefallen),
        // eine Stimme sah es aber vor `vor.t` — nicht neu, es steht beim Namen; ein Bruch, zum ersten Mal nach `vor.t` gesehen, ist neu
        const mz = "BEWOHNER: Marktstand 0 in ‚Miwert‘ — kein Händler [Akt 900 · folge · tausch]";
        const sv = { bruch: ["x"], wurf: null, t: 2000 }, sn = { bruch: ["x", mz, "NEU: y"], bruchSeit: [100, 500, 2500], wurf: null, t: 3000 }; // prettier-ignore
        const sN = stimmeNeu(sv, sn), sS = stimmeSteht(sv, sn);
        if (sN.length !== 1 || !/NEU: y/.test(sN[0]) || sS.length !== 1 || !/Miwert.*steht seit/.test(sS[0]) || stimmeNeu({ bruch: ["x"], wurf: null }, sn).length !== 2) f.push(`stimmeNeu/stimmeSteht: ${JSON.stringify([sN, sS])}`); // prettier-ignore
        return selbsttestEnde(f, "das Urteil der Folge: die Arbeit am Schirm (Zeichen-Aufrufe, Dreiecke) nennt den Sprung, die Bildzeit nur mit ihr oder über dem Doppelten, die Mitlast steht beim Namen und urteilt nie; der Plan der Folge: das Buch eines Kerns tauscht heiß (zwei Dateien eines Kerns EIN Tausch), ein Buch des Stamms tauscht heiß (sein Gesetz neu, sein Zustand bleibt), eine Seite (index.html) lädt neu, Werkzeug · Soll · Blätter berühren die Welt nicht; die Probe der Landung trägt an jeder git-Fassung (Vorlauf ohne Probe, Dreiweg im Wegwerf-Index, Konflikt beim Pfad, ein Wurf von git als Werkzeug-Fehler)");
    }
    const takt = Math.max(10, Number(opt("--takt", 60))) * 1000;
    const lebt = hat("lebt");
    const von = String(opt("--von", "origin/main"));
    const uhr = () => new Date().toTimeString().slice(0, 5);
    // DIE FOLGE HÄLT SICH SELBST (`folgeHueter`): die Schleife läuft im Kind; der Hüter startet es neu, wenn es sein eigenes Werkzeug
    // nachzog (`FOLGE_NEU`) oder starb — `--einmal` bleibt ein Lauf ohne Hüter
    if (!hat("einmal") && !process.env.WERKBANK_FOLGE_HUETER) return folgeHueter(uhr, { frist: folgeHerzFrist(takt) });
    const eigen = hat("einmal") ? null : eigenerCode();
    if (eigen) berichtEin(), totenschein(`folge-${PORT}`, (z) => console.log(`FOLGE ${uhr()}: ${z}`));
    if (eigen) setInterval(() => folgeHueterLebt(Number(process.env.WERKBANK_FOLGE_HUETER)) || process.exit(0), 2000).unref(); // prettier-ignore
    const banner = (text) => nebenRuf(`r._kernBanner("folge-banner", ${JSON.stringify(text)}); return true;`);
    if (eigen) await tuerDa((z) => console.log(`FOLGE ${uhr()}: ${z}`)).catch((e) => console.log(`FOLGE ${uhr()} ROT: ${String(e.message || e).slice(0, 400)}`)); // die tote Tür kommt wieder, bevor die Folge sie braucht (takt 10) — was nicht kam, nennt der Takt weiter, die Folge stirbt nie daran
    if (lebt) await evalRuf("if (window.__buehneAus) __buehneAus(); __loop(true); return true;").catch((e) => console.log(`FOLGE ${uhr()} ROT: die Welt lebt nicht an (${String(e.message || e).slice(0, 200)}) — der Takt fragt weiter`)); // prettier-ignore
    await rufe("/weltkopf", { lebt: !!lebt }).catch(() => null);
    console.log(`FOLGE ${uhr()}: die offene Welt (Port ${PORT}) folgt ${von} — Takt ${takt / 1000} s${lebt ? ", die Welt lebt" : ""} · die Karte 2 bucht bei „lande“ aus der Mappe, die Folge misst für sie nichts`);
    let gehalten = null;
    let haeltSeit = null; // (A22b) seit wann die Folge hält — ihr Streifen steht im Banner der Welt, bis ein Zug ihn nimmt
    let wurf = null;
    let standRot = false;
    const streifen = new Map();
    // DAS ALTER DER WELT (FOLGE_SAMMEL): je geladener Seite (`performance.timeOrigin`) der Augenblick, an dem die Folge sie bereit
    // sah — EINE Zeile „die Welt steht nach n s“ je Laden (die Boot-Zeit, Laden → bereit, an jedem Blick gelesen: `weltSteht`)
    const bereit = WELT_BEREIT;
    let gesammelt = null;
    // DAS URTEIL JE KOPF (`urteilAblegen`): reißt die Ablage, steht es beim Namen — nie still
    let urteilOffen = null;
    const urteilFehlt = (f) => {
        try {
            f();
        } catch (e) {
            console.log(`FOLGE ${uhr()} URTEIL nicht abgelegt — ${String((e && e.message) || e).slice(0, 200)}`);
        }
    };
    let bildWort = null;
    const wiederRot = { tuer: null, raum: null, wache: null }; // der Grund, warum die tote Tür (`tuerDa`), der tote Raum (`raumDa`) oder der tote Wächter (`wacheDa`) nicht wiederkam — EINMAL je Wortlaut im Log
    const wiederRotAn = (was) => (e) => { const w = String(e.message || e).slice(0, 400); if (w !== wiederRot[was]) console.log(`FOLGE ${uhr()} ROT: ${w}`); wiederRot[was] = w; return null; };
    let stossUm = (linieStossLesen() || {}).um || 0; // der letzte Stoß der Linie, den diese Folge sah (`folgeSchlaf`)
    let werkN = null; // das Mal der Werkzeuge der Tür, das diese Folge zuletzt nannte (`werkzeugZeile`)
    let hauptKlonWort = null; // der Halt des Haupt-Klons, den diese Folge zuletzt nannte
    // der Code, den diese Folge fährt, und die Übergabe der Tür im Takt (`folgeUebergabeTakt`)
    const meinCode = eigen ? werkzeugStempel() : null;
    let uebergabe = { offen: !!eigen, ab: 0 };
    const bandWort = await folgeBandPruefen(
        () => leseRuf(`const b = document.getElementById("folge-banner"); return b ? b.textContent : null;`).then((a) => a && a.ergebnis),
        (k) => { const d = gitRuf("show", "--format=", "-U0", k); return d.status === 0 ? d.stdout : null; }, // prettier-ignore
        banner,
        (behalte) => {
            try {
                const b = JSON.parse(fs.readFileSync(FOLGE_WUNDEN(), "utf8"));
                const n = (b.wunden || []).length;
                b.wunden = (b.wunden || []).filter(behalte);
                fs.writeFileSync(FOLGE_WUNDEN() + ".neu", JSON.stringify(b));
                fs.renameSync(FOLGE_WUNDEN() + ".neu", FOLGE_WUNDEN());
                return n - b.wunden.length;
            } catch {
                return 0;
            }
        }
    ).catch((e) => `das stehende Band ist nicht prüfbar — ${String((e && e.message) || e).slice(0, 120)}`);
    if (bandWort) console.log(`FOLGE ${uhr()}: ${bandWort}`);
    // (A115) DER EIGENE TAKT DER LESUNG neben der Runde (`folgeLesungTakt`): liest die Runde die Linie 2 Takte lang nicht (ein Glied
    // hängt), liest sie das Kind selbst — `git ls-remote`, nie fetch — und nennt sie der Tür; ein neuer Kopf bricht die lesenden Glieder
    const zweig = /^origin\/(.+)$/.exec(von);
    const lsRemote = (z) => new Promise((ok) => require("child_process").execFile("git", ["ls-remote", "origin", `refs/heads/${z}`], { cwd: root, encoding: "utf8", timeout: 20000, windowsHide: true }, (e, aus) => ok(e ? null : (/^([0-9a-f]{40})/.exec(aus || "") || [])[1] || null))); // prettier-ignore
    if (zweig && !hat("einmal")) folgeLesungTakt({ taktMs: 2 * takt, kopfFern: () => lsRemote(zweig[1]), melden: (kopf) => rufe("/weltkopf", { linie: kopf, takt: takt / 1000 }), sag: (z) => console.log(`FOLGE ${uhr()} ${z}`) }); // prettier-ignore
    let landGesehen = FOLGE_LESUNG.landung;
    for (;;) {
        // JEDES AWAIT DER RUNDE IST EIN GLIED MIT NAMEN UND FRIST (`folgeGlied`, A115): ein lesendes fällt beim Riss auf seinen Ersatz
        // (die mit `bleibt` nie durch eine Landung), ein schreibendes nennt den Riss; die Runde über 2 Takten nennt ihre längsten Glieder
        const zeiten = [];
        const rundeT0 = Date.now();
        const G = (name, frist, arbeit, o = {}) => folgeGlied(name, frist, arbeit, { sag: (z) => console.log(`FOLGE ${uhr()} ${z}`), zeiten, ...o });
        folgeHerz("die Runde (/akt, Tür, Raum, Wächter)"); // der Schlag an den Wachhund des Hüters (`folgeHerzUrteil`)
        // DAS BILD DER WELT (`bildZeile`, der Herzschlag der Tür): je Takt ein freier Ruf `/akt` — tot oder heilend steht ROT in der
        // nächsten Zeile, das Wiederkommen als GEHEILT. Die Tür vergaß die lebende Welt (sie startete neu, die Folge nicht): die Folge
        // sagt es ihr wieder, sonst ruht der Herzschlag gewollt und sähe kein totes Bild
        let tuerFehlt = null;
        let tuerBild = await G("der Akt der Tür (/akt)", 10000, () => rufe("/akt").catch((e) => ((tuerFehlt = e), null)), { ersatz: null, bleibt: true }); // prettier-ignore
        // die Tür starb zwischen zwei Takten (takt 10, `tuerDa`): sie kommt wieder, die Folge liest danach ihr Bild
        if (eigen && tuerFehlt && /ECONNREFUSED/.test(String(tuerFehlt.message || tuerFehlt)))
            tuerBild = await G("die Tür kommt wieder (tuerDa)", 120000, () => tuerDa((z) => console.log(`FOLGE ${uhr()}: ${z}`)).then(() => ((wiederRot.tuer = null), rufe("/akt").catch(() => null)), wiederRotAn("tuer")), { ersatz: null, bleibt: true }); // prettier-ignore
        // der Raum aller Geräte (takt 11, `raumDa`): hält dieses Gerät den Signal-Dienst und schweigt er, kommt er wieder
        if (eigen) await G("der Raum (raumDa)", 60000, () => raumDa((z) => console.log(`FOLGE ${uhr()}: ${z}`)).then(() => (wiederRot.raum = null), wiederRotAn("raum")), { ersatz: null, bleibt: true }); // prettier-ignore
        // der Wächter des Geräts (A36, `wacheDa`): lebt sein Prozess nicht, hebt ihn die Folge — ein Gerät ohne Sitzung hat keinen anderen Aufseher
        if (eigen) await G("der Wächter (wacheDa)", 60000, () => WERKBANK_NAMEN.wacheDa((z) => console.log(`FOLGE ${uhr()}: ${z}`)).then(() => (wiederRot.wache = null), wiederRotAn("wache")), { ersatz: null, bleibt: true }); // prettier-ignore
        if (eigen) await G("die Fenster der Studios (studioFensterFallen)", 30000, () => studioFensterFallen((z) => console.log(`FOLGE ${uhr()}: ${z}`)).catch(() => 0), { ersatz: 0, bleibt: true }); // prettier-ignore
        uebergabe = await G("die Übergabe der Tür (folgeUebergabeTakt)", 150000, () => folgeUebergabeTakt(uebergabe, meinCode, tuerBild, (z) => console.log(`FOLGE ${uhr()}: ${z}`))); // prettier-ignore
        if (lebt && tuerBild && tuerBild.lebt === false) {
            await G("die Bühne lebt (/eval)", 15000, () => evalRuf("if (window.__buehneAus) __buehneAus(); __loop(true); return true;").catch(() => null), { ersatz: null, bleibt: true }); // prettier-ignore
            await G("die Welt lebt (/weltkopf)", 10000, () => rufe("/weltkopf", { lebt: true }).catch(() => null), { ersatz: null, bleibt: true });
            console.log(`FOLGE ${uhr()}: die Tür trug die lebende Welt nicht (neu gestartet?) — die Welt lebt wieder, ihr Herzschlag urteilt`);
        }
        const bz = bildZeile(bildWort, tuerBild);
        bildWort = bz.wort;
        if (bz.zeile) console.log(`FOLGE ${uhr()} ${bz.zeile}`);
        // DIE WERKZEUGE DER TÜR (fluss 33): richtete die Tür sie neu ein, steht es EINMAL je Mal in der Zeile — mit Namen und Leser
        const wz = werkzeugZeile(werkN, tuerBild);
        werkN = wz.n;
        if (wz.zeile) console.log(`FOLGE ${uhr()} ${wz.zeile}`);
        const jung = await G("das Alter der Welt (folgeJung)", 15000, () => folgeJung(bereit, (z) => console.log(`FOLGE ${uhr()}: ${z}`)), { ersatz: null }); // prettier-ignore
        // die Schleife lebt weiter, was immer ein Schritt wirft (die Seite mitten im Laden, die Werkbank kurz weg): der Wurf steht
        // je Wortlaut EINMAL laut in der Zeile, der nächste Takt versucht es neu — eine tote Folge sieht keine Heilung
        folgeHerz(`der Schritt (git fetch ${von}, Tausch, Laden)`);
        const o = await G("der Schritt (fetch, Nachlese, Tausch, Laden)", 180000, () => folgeSchritt(von, { jung, takt: takt / 1000 })).catch((e) => {
            const wort = String((e && e.message) || e).slice(0, 300);
            if (wurf !== wort) console.log(`FOLGE ${uhr()} WIRFT: ${wort}`);
            wurf = wort;
            if (hat("einmal")) throw e;
            return undefined;
        });
        if (o !== undefined) wurf = null;
        // (A22b) die Welt trägt die Linie wieder ohne Schritt der Folge (der Halt fiel von Hand): ihr Streifen fällt im selben Takt
        if (o === null && haeltSeit !== null) (haeltSeit = null), (gehalten = null), await G("der Streifen fällt (banner)", 10000, () => Promise.all([banner(null).catch(() => null), rufe("/weltkopf", { haelt: null }).catch(() => null)]), { ersatz: null }); // prettier-ignore
        if (o && o.sammelt) {
            if (gesammelt !== o.ziel + o.sammelt) console.log(`FOLGE ${uhr()} SAMMELT vor ${von} ${o.ziel.slice(0, 8)}: ${o.sammelt}`), urteilFehlt(() => urteilAblegen(o.koepfe, urteilAus(o))); // prettier-ignore
            gesammelt = o.ziel + o.sammelt;
        } else if (o && o.haelt) {
            if (haeltSeit === null) haeltSeit = Date.now();
            if (gehalten !== o.ziel + o.haelt) {
                console.log(`FOLGE ${uhr()} HÄLT${o.ziel ? ` vor ${von} ` + o.ziel.slice(0, 8) : ""}: ${o.haelt}`);
                urteilFehlt(() => urteilAblegen(o.koepfe || [], urteilAus(o)));
                await G("der Streifen des Halts (banner)", 10000, () => banner(folgeHaeltStreifen(o, von, haeltSeit)).catch((e) => console.log(`FOLGE ${uhr()}: der Streifen des Halts erreicht die Welt nicht — ${String(e.message).slice(0, 120)}`)), { ersatz: null }); // prettier-ignore
                // (A134) der Halt steht im Stand der Tür (`akt.folgeHaelt`): Brief, Wahl und Hand nennen ihn mit Datei, nie „folgt ja“
                await G("der Halt im Stand der Tür (/weltkopf)", 10000, () => rufe("/weltkopf", { haelt: { datei: (o.haeltDateien || []).join(", ") || null, grund: String(o.haelt).slice(0, 240), seit: haeltSeit } }).catch(() => null), { ersatz: null }); // prettier-ignore
            }
            gehalten = o.ziel + o.haelt;
        } else if (o) {
            gehalten = gesammelt = null;
            // DIE ZEILE JE KOPF IST FÜR JEDES GERÄT GLEICH (fluss 25): Kopf · Delta (neu rot · neu grün) · offen · steht — nur das neue Rot färbt
            console.log(`FOLGE ${uhr()} → ${von} ${o.ziel.slice(0, 8)} (${o.landungen.length} Commits): ${o.tat.join(" · ")} · ${folgeDelta(o)}`);
            for (const l of o.landungen.slice(0, 6)) console.log("    " + l);
            // DER HAUPT-KLON FOLGT MIT JEDER LANDUNG (dienst 1, scripts/lib/erwachen.cjs `hauptKlonFolgen`; 7.12.: 1 294 Köpfe zurück, die
            // Sitzung lud CLAUDE.md vom 4.12.): vorwärts nur sauber auf main — ein Halt steht EINMAL je Wortlaut
            if (eigen) {
                const hk = require("./erwachen.cjs").hauptKlonFolgen((cwd, ...a) => require("child_process").spawnSync("git", a, { cwd, encoding: "utf8", windowsHide: true }), root); // prettier-ignore
                const w = hk.rot ? hk.zeile.replace(/\d+/g, "#") : null;
                if (hk.vorgefuehrt || (w && w !== hauptKlonWort)) console.log(`FOLGE ${uhr()} HAUPT-KLON: ${hk.zeile}`);
                hauptKlonWort = w;
            }
            for (const x of o.rot) console.log(`  ROT${FOLGE_STAND_ROT.test(x) ? ` (Täter: ${FOLGE_STAND_TAETER})` : ""}: ${x}`);
            for (const x of o.gruen || []) console.log(`  GRÜN: ${x}`);
            for (const x of o.offen || []) console.log(`  OFFEN: ${x}`);
            zeugenBuchen([...(o.offen || []), ...(o.steht || [])], "folge"); // die stehenden Brüche je Buch (A54): `/akt` → `zeugen`
            if (o.steht && o.steht.length) console.log(`  STEHT (färbt den Kopf nicht): ${o.steht.slice(0, 3).join(" | ")}${o.steht.length > 3 ? ` … ${o.steht.length}` : ""}`);
            standRot = o.rot.some((x) => FOLGE_STAND_ROT.test(x)) || (standRot && !(o.tat.length > 1));
            const still = (wort) => ({ gesetz: [{ id: "die Welt", urteil: "STILL", wort }] });
            const welt = await G("das Urteil der Welt (urteilWelt)", 20000, () => urteilWelt(o).catch((e) => still(`ihr Stand fehlt — ${String(e.message).slice(0, 120)}`)), { ersatz: still("ihr Stand fehlt — die Frist (20 s) riss oder eine Landung ging vor") }); // prettier-ignore
            urteilOffen = { koepfe: o.koepfe, u: urteilAus(o, welt) };
            urteilFehlt(() => urteilAblegen(urteilOffen.koepfe, urteilOffen.u));
            if (o.kipp && o.kipp.length && PORT === ZURUECK.port && !hat("einmal")) {
                const z = await G("das Zurück des Kipp-Kopfs (folgeZurueck)", 180000, () => folgeZurueck(o, uhr)).catch((e) => `ZURÜCK warf — ${String((e && e.message) || e).slice(0, 200)}`);
                if (z) console.log(`FOLGE ${uhr()} ${z}`), urteilOffen.u.rot.push(z);
            }
            // DIE GLIEDER NACH DER LANDUNG (fluss 25 fiel der Impuls hier; fluss 31 fiel auch das Urteil in `lande`): die Glieder der
            // gelandeten Bücher urteilen die Vorab-Statik im Zug und die Batterie am main, ihr Rot trägt die Nachwache als Wunde zum Täter
            // (bruch1) der KREIS der Landung: EIN Lesen der Linie je Landung (scripts/lib/kette.cjs `kreiseLesen`, Gedächtnis je Kopf) — nur
            // die Kreise, in denen ein Kopf DIESER Landung steht. Das Gesetz des Kreises ist das der PLATTE, nie das des Prozesses
            // (platz7, 9.12. 21:53: d7bc32b447 schnitt den falschen Kreis in kette.cjs, die Folge urteilte ihn mit der Fassung ihres
            // Starts, setzte das Banner ROT und startete erst danach mit dem neuen Code — das Rot blieb stehen): kette.cjs ist rein,
            // ihr Laden kostet ≈ 2 ms je Landung (Erlang/OTP Code Loading: ein voll benannter Ruf geht an die aktuelle Fassung)
            try {
                delete require.cache[require.resolve("./kette.cjs")];
                const KT = require("./kette.cjs");
                o.kreis = kreisDerLandung(KT.kreiseLesen(root), o.koepfe);
                for (const k of o.kreis) console.log(`  ${KT.kreisText(k)}`);
            } catch (e) {
                console.log(`FOLGE ${uhr()}: die Kreise der Landung sind nicht lesbar — ${String((e && e.message) || e).slice(0, 160)}`);
            }
            // (A22b) der Streifen des Halts fällt mit dem ersten Zug danach, auch wenn dieser Schritt selbst keinen setzt
            const s = folgeStreifen(o) === undefined && haeltSeit !== null ? null : folgeStreifen(o);
            if (haeltSeit !== null) await G("der Halt fällt im Stand der Tür (/weltkopf)", 10000, () => rufe("/weltkopf", { haelt: null }).catch(() => null), { ersatz: null }); // prettier-ignore
            haeltSeit = null;
            if (s !== undefined) await G("der Streifen der Landung (banner)", 10000, () => banner(s).catch((e) => console.log(`FOLGE ${uhr()}: der Streifen erreicht die Welt nicht — ${String(e.message).slice(0, 120)}`)), { ersatz: null }); // prettier-ignore
            try {
                folgeWundeAblegen(folgeWunde(o, Date.now(), require("os").hostname().replace(/[^\w.-]/g, "-").slice(0, 40), PORT)); // das Gerät beim Namen (bis fluss 27 fiel `\w` beim Einsetzen: „--------“)
            } catch (e) {
                console.log(`FOLGE ${uhr()}: die Wunde steht nicht im Blatt — ${String((e && e.message) || e).slice(0, 120)}`);
            }
        } else if (standRot) {
            // DER STREIFEN FÄLLT MIT DER HEILUNG: steht ein Rot des Stands, liest die Folge in jedem Takt ohne Landung den Stand neu —
            // gibt die Welt ihn, fällt der Streifen mit EINER Zeile; bis hier blieb „DIE WELT STEHT NICHT MEHR“ stehen, als sie längst stand
            const n = await G("der Stand der Welt (folgeStand)", 20000, () => folgeStand().catch(folgeOhneStand), { ersatz: folgeOhneStand(new Error("die Frist des Stands (20 s) riss oder eine Landung ging vor")) }); // prettier-ignore
            if (!n.fehlt) {
                standRot = false;
                console.log(`FOLGE ${uhr()} GEHEILT: die Welt steht wieder (Bildzeit ${n.ms} ms, ${n.dc} Zeichen-Aufrufe) — der Streifen fällt`); // prettier-ignore
                await G("der Streifen der Heilung (banner)", 10000, () => banner(null).catch(() => {}), { ersatz: null });
            }
        }
        // DER SPIEGEL DER STREIFEN: jeder Streifen über der Welt (außer dem eigenen) steht beim Erscheinen, Wechseln und Fallen EINMAL im
        // Log — kein Streifen am Schirm ohne Zeile (Koordinator 4.12.: „NERV ROT diag-start-rezept“ stand am Schirm, in keinem Log)
        const streifenJetzt = await G("der Spiegel der Streifen (/lesen)", 10000, () => leseRuf(FOLGE_STREIFEN_SEITE).catch(() => null), { ersatz: null }); // prettier-ignore
        if (streifenJetzt) for (const z of streifenWechsel(streifen, streifenJetzt.ergebnis || [])) console.log(`FOLGE ${uhr()} ${z}`);
        // der Stand der Karte am Zweig (`/akt` → karte.stand): EIN Holen, kein Akt — gebucht wird nur bei `lande` aus der Mappe (buch8)
        try {
            karteStandSchreiben(require("./tafel-akte.cjs"));
        } catch {
            /* der nächste Takt liest ihn */
        }
        if (urteilOffen) urteilFehlt(() => urteilAblegen(urteilOffen.koepfe, urteilOffen.u));
        urteilOffen = null;
        if (hat("einmal")) return endeMit(o ? "" : `FOLGE ${uhr()}: der Baum trägt ${von}`, !(o && (o.haelt || o.rot.length)));
        const neu = eigen && eigen();
        if (neu && neu.length) {
            console.log(`FOLGE ${uhr()}: ihr eigenes Werkzeug kam mit der Landung (${neu.join(", ")}) — sie startet mit dem neuen Code neu`); // prettier-ignore
            // der Code der TÜR kam mit (werkbank.cjs, scripts/lib): die Tür übergibt sich an ihren Nachfolger, die Welt lädt nicht neu —
            // nie für ihre heißen Wege (`TUER_HEISS`, reise1): die lädt die Tür beim nächsten Ruf selbst
            if (neu.some((f) => /^scripts\/(werkbank\.cjs|lib\/)/.test(f) && !TUER_HEISS.includes(f)))
                await G("die Tür übergibt sich (tuerUebergeben)", 150000, () => tuerUebergeben((z) => console.log(`FOLGE ${uhr()}: ${z}`))).then(
                    (z) => console.log(`FOLGE ${uhr()}: die Tür lebt mit dem neuen Code — ${z}`),
                    (e) => console.log(`FOLGE ${uhr()}: die Tür übergab sich NICHT — ${e.message}`)
                );
            process.exit(FOLGE_NEU);
        }
        // DER STOSS WECKT, DER TAKT IST NUR NOCH DAS NETZ DARUNTER (fluss 33, `folgeSchlaf`)
        const rundeMs = Date.now() - rundeT0;
        if (rundeMs > 2 * takt) {
            const glieder = zeiten.reduce((s, [, ms]) => s + ms, 0);
            const lang = [...zeiten].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n, ms]) => `${n} ${(ms / 1000).toFixed(1)} s`); // prettier-ignore
            console.log(`FOLGE ${uhr()} RUNDE ${(rundeMs / 1000).toFixed(1)} s (über 2 Takten): ${lang.join(" · ")} · synchron dazwischen ${((rundeMs - glieder) / 1000).toFixed(1)} s`); // prettier-ignore
        }
        // (A115) DIE LANDUNG GEHT VOR: kam in der Runde eine (`folgeLandung` der Lesung), schläft die Runde nicht, sonst weckt sie den Schlaf
        const vorrang = FOLGE_LESUNG.landung > landGesehen;
        const stossOderLandung = () => { const s = linieStossLesen(); return s && s.um > stossUm ? s : FOLGE_LESUNG.landung > landGesehen ? { kopf: FOLGE_LESUNG.landKopf, geraet: "der Lesung", um: FOLGE_LESUNG.landung } : null; }; // prettier-ignore
        if (vorrang) console.log(`FOLGE ${uhr()} VORRANG: die Landung ${String(FOLGE_LESUNG.landKopf).slice(0, 8)} kam in der Runde — der Schritt geht ohne Schlaf`); // prettier-ignore
        const st = vorrang ? null : await G("der Schlaf der Runde (folgeSchlaf)", takt + 5000, () => folgeSchlaf(takt, stossUm, stossOderLandung), { ersatz: null, bleibt: true }); // prettier-ignore
        landGesehen = FOLGE_LESUNG.landung;
        if (st) (stossUm = Math.max(stossUm, st.um)), console.log(`FOLGE ${uhr()}: STOSS der Linie von ${st.geraet}: ${String(st.kopf).slice(0, 10)} — die Folge holt nach ${(st.wartete / 1000).toFixed(2)} s statt nach dem Takt von ${takt / 1000} s`); // prettier-ignore
    }
}

Object.assign(WERKBANK_NAMEN, { folgeBefehl }); // prettier-ignore
module.exports = { binden: () => { ({ ANKUNFT_FRIST_S, BLICK_SCHWARZ, FOLGE_NEU, FOLGE_SAMMEL, FOLGE_STAND_ROT, FOLGE_STAND_TAETER, FOLGE_STREIFEN_SEITE, FOLGE_WUNDEN, LADE_KLASSE_OHNE, PORT, SCHIRM_OHNE, SCHWARZ, SELBST, TAUSCH_NAHT, TUER_HEISS, WELT_BEREIT, WERK, WERKBANK, ZURUECK, abgleichPlan, attrappeAn, berichtEin, bildGriff, bildUrteil, bildZeile, bruchFremd, buchNamen, buchZeile, eigenerCode, endeMit, evalRuf, fadenBuch, fadenNamen, fehltZeile, folgeAnkunftSelbsttest, folgeBandPruefen, folgeBereit, folgeDelta, folgeGit, folgeHaeltStreifen, folgeHolHaelt, folgeHerz, folgeHerzFrist, folgeHerzUrteil, folgeAndere, folgeHueter, folgeHueterLebt, folgeJung, FOLGE_LESUNG, folgeGlied, folgeGliedSelbsttest, folgeLesungTakt, folgeKonflikt, folgeLadeGrund, folgeNachleseSelbsttest, folgeOhneAntwort, folgeOhneStand, folgePlan, folgeRuheZeile, folgeSchlaf, folgeSchritt, folgeSchwund, folgeSchwundUrteil, folgeStand, folgeSteht, folgeStreifen, folgeTraegt, folgeUebergabeTakt, folgeUrteil, folgeWip, folgeWunde, folgeWundeAblegen, folgeWundenSieben, folgeZug, folgeZurueck, fs, gitObjekte, gitRuf, gitText, griffZeilen, hat, heilKreist, jsonLesen, kaltBuecher, karteStandSchreiben, kernRang, kippIds, klasseName, kleinStufe, kopfKann, kreisDerLandung, ladeBild, ladeBuchNeu, ladeBuchen, ladeTafel, ladungAnkunft, leseRuf, leserHoertUmzug, linieStossLesen, linieStossen, loopGabe, loopVorUrteil, manifestFormWechsel, mitteAus, mitteWeg, nebenRuf, nervEigen, nervGlied, nervWo, nervZeilen, ohneStand, opt, ortGleich, path, pngHelle, pulsSeite, raumDa, raumWiederkehr, raumZeile, root, rufe, scheinVorBoot, schirmBild, schirmBuchNeu, schirmBuchen, schirmKurz, schnappWahl, schubUrteil, schwarzUhr, schwarzUrteil, schwundFehlt, seitenTeile, selbstTaeter, spielRot, navigationsWurf, SELBST_EREIGNIS_MS, selbsttestEnde, speicherFalte, heapJeTausch, heapJeTauschNerv, seiteJeTauschNerv, speicherOrte, speicherReise, stammLib, standSag, stimmeNeu, stimmeOffen, stimmeSteht, streifenWechsel, studioFensterFallen, tauschGebuchtJe, totenschein, tuerDa, tuerEinreihen, tuerFreiAbwarten, tuerUebergeben, tuerWahl, umzugHalter, umzugLaeuftZeile, urteilAblegen, urteilAus, urteilGesetz, urteilLeitern, urteilWelt, urteilZeilen, wacheBefehlSelbsttest, weltFassung, weltStandSelbsttest, weltStudioSeiten, weltZeile, werkbankRuf, werkzeugStempel, werkzeugZeile, werkzeugeFehlen, wundenAmTaeter, wundenZeilen, wurzelBuecher, zeugenBuchen, zugReihe, zurueckBaum, zurueckBetreff, zurueckHalbiere } = WERKBANK_NAMEN); } }; // prettier-ignore
