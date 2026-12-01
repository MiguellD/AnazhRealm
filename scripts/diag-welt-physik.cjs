// ============================================================================
// gate:welt-physik — DIE PRÜFBÜHNE DES BUCHS DER WELT-PHYSIK (welt-physik-core.js, Kopf 2 saaten-sitzung, Karte 2
// leben.evolution.fremde-physik · mensch.kopplung.leib#6). Das Buch rechnet aus der Schwere und der Saat einer Welt ihren Körper,
// Stern, Bahn, Luft, Temperatur, Lösungsmittel, das Tempo des Lebens und die Statur; das Spiel liest es an EINER Stelle (das
// Gesetz der Welt `_weltGesetz`, Teil `physik`; der Leser `_weltPhysik` — das Genom des Menschen liest die Statur).
//
// DIE LEHREN (node, ≈ 1 s): L1 der Fixpunkt Erde (288,15 K, ρ 1,2252 kg/m³ gegen ISA 1,225, Wasser, Tempo 1, `weltPhysik` an
// 9,81 m/s² IST `ERDE`) · L2 Mars (g 3,71, S 0,431, z 0): Druck 3–10 mbar (wahr 6,1, NASA Mars Fact Sheet), Radius 3 390 ± 10 %
// (wahr 3 389,5 km) · L3 Venus (g 8,87, S 1,91, z 4): Druck 30–150 bar (wahr 92), T > 600 K (wahr 737), kein Lösungsmittel ·
// L4 der Mond (g 1,62, S 1, G): keine Luft (p < 10⁻⁶ bar; wahr eine Exosphäre 3·10⁻¹⁵ bar) · L5 die Küste: bei fester
// Schwere fällt der Druck nie mit wachsender Einstrahlung · L6 der Fächer 1 000 Saaten × 0,3 · 1 · 3 g: vier Lösungsmittel
// (Wasser, Ammoniak, Methan, Eis-Ozean), vier Sternklassen, die Anteile M · K · G gegen RECONS ± 25 % relativ, gezeitengebundene
// Welten > 0, der Druck der Welten mit Luft deckt 0,1–10 bar · L7 Q10 im Band 2–3 über 273–313 K (Gillooly et al. 2001) ·
// L8 die Statur: an der Erde genau 1, unter 2 g die Höhe 0,944 · L9 bit-gleich: dieselbe Saat zweimal, dieselbe Physik.
// SELBSTTEST: fünf Täter am Text des Buchs (die Erde ohne Fixpunkt · Treibhaus ohne Druck · Luft ohne Küste · Masse–Radius
// gleich dicht · der Stern ohne Anteil) fallen je ROT an ihrer Lehre.
//
// --spiel (die Welt im Null-Renderer, ≈ 60–120 s): DER KONSUM IM SPIEL — das Gesetz der Welt trägt `physik` (der Leser
// `_weltPhysik` ist an der Heimat `ERDE`), 40 Genome unter 1 g · 2 g · 0,378 g (das Wort `gravity`, die Schwere des Mars wie
// das Welt-Tor „ferne“) und zurück: die Höhe folgt der Schwere (2 g −5,6 %), zurück bit-gleich; die Physik der Welt wechselt mit
// dem Wort (Lösungsmittel, Druck), die Gunst des Flugs mit ihr (an der Erde genau 1). Leser: stamm/koerper-leib.js
// `_rollHumanoidGenome` (kh), stamm/kreatur-fauna.js `_vogelZelle` (Reviere × Gunst), stamm/speicher-welten.js `_weltGesetz`.
// ============================================================================
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { hauptLauf } = require("./lib/welt-boot.cjs");
const ROOT = path.join(__dirname, "..");
const SELBST = process.argv.includes("--selftest");
const SPIEL = process.argv.includes("--spiel");
const GE = 9.81; // g⊕ der Heimat — im Spiel `-WELT_GESETZ_ERDE.schwere` (stamm/daten.js), die Eingabe `gErde` des Buchs

function ladeBuch(text) {
    const kontext = { console, Math, Object, Number, String, Error, JSON, Array };
    kontext.globalThis = kontext;
    vm.createContext(kontext);
    vm.runInContext(fs.readFileSync(path.join(ROOT, "samen-core.js"), "utf8"), kontext, { filename: "samen-core.js" });
    vm.runInContext(text, kontext, { filename: "welt-physik-core.js" });
    if (!kontext.__weltPhysikCore) throw new Error("welt-physik-core.js lädt nicht (__weltPhysikCore fehlt)");
    return kontext.__weltPhysikCore;
}

function lehren(B) {
    const zeilen = [];
    const z = (name, ok, wert) => zeilen.push({ name, ok: !!ok, wert });
    const schutz = (fn) => {
        try {
            return fn();
        } catch (e) {
            return { wurf: String((e && e.message) || e).slice(0, 160) };
        }
    };
    // L1
    const E = B.erde(GE);
    const e9 = schutz(() => B.weltPhysik({ g: GE, gErde: GE, saat: "" }));
    z(
        "L1 Fixpunkt Erde",
        Math.abs(E.temperatur.oberflaecheK - 288.15) < 0.01 && Math.abs(E.luft.dichte - 1.225) < 0.002 && E.loesung === "wasser" && E.leben.tempo === 1 && e9 === E && E.statur.hoehe === 1,
        `T ${E.temperatur.oberflaecheK.toFixed(2)} K · ρ ${E.luft.dichte.toFixed(4)} · ${E.loesung} · Tempo ${E.leben.tempo} · weltPhysik(9,81) ${e9 === E ? "= ERDE" : JSON.stringify(e9.wurf || "≠ ERDE")}`
    );
    // L2
    const M = schutz(() => B.physikVon({ g: 3.71, gErde: GE, klasse: "G", teffK: 5772, sternFluss: 0.431, luftZ: 0 }));
    z("L2 Mars", !M.wurf && M.luft.druckBar >= 0.003 && M.luft.druckBar <= 0.01 && Math.abs(M.koerper.radiusKm / 3389.5 - 1) <= 0.1, M.wurf || `p ${(M.luft.druckBar * 1000).toFixed(2)} mbar (wahr 6,1) · R ${M.koerper.radiusKm.toFixed(0)} km (wahr 3 390)`);
    // L3
    const V = schutz(() => B.physikVon({ g: 8.87, gErde: GE, klasse: "G", teffK: 5772, sternFluss: 1.91, luftZ: 4 }));
    z("L3 Venus", !V.wurf && V.luft.druckBar >= 30 && V.luft.druckBar <= 150 && V.temperatur.oberflaecheK > 600 && V.loesung === "keins", V.wurf || `p ${V.luft.druckBar.toFixed(1)} bar (wahr 92) · T ${V.temperatur.oberflaecheK.toFixed(0)} K (wahr 737) · ${V.loesung}`);
    // L4
    const Mo = schutz(() => B.physikVon({ g: 1.62, gErde: GE, klasse: "G", teffK: 5772, sternFluss: 1, luftZ: 0 }));
    z("L4 Mond ohne Luft", !Mo.wurf && Mo.luft.druckBar < 1e-6, Mo.wurf || `p ${Mo.luft.druckBar.toExponential(2)} bar · v_esc ${Mo.koerper.vFluchtKmS.toFixed(2)} km/s`);
    // L5
    let stieg = 0;
    for (const g of [2, 5, 9, 15, 25])
        for (let i = 1; i < 40; i++) {
            const a = B.physikVon({ g, gErde: GE, klasse: "K", teffK: 4500, sternFluss: Math.pow(10, -2 + (i - 1) * 0.06), luftZ: 0 });
            const b = B.physikVon({ g, gErde: GE, klasse: "K", teffK: 4500, sternFluss: Math.pow(10, -2 + i * 0.06), luftZ: 0 });
            if (b.luft.druckBar > a.luft.druckBar + 1e-15) stieg++;
        }
    z("L5 Küste monoton", stieg === 0, `${stieg} Anstiege des Drucks mit der Einstrahlung (5 Schweren × 39 Stufen)`);
    // L6
    const loes = {}, kl = {}, bar = [];
    let geb = 0, n = 0;
    for (let i = 1; i <= 1000; i++)
        for (const f of [0.3, 1.0001, 3]) {
            const p = B.weltPhysik({ g: GE * f, gErde: GE, saat: "evo-g-saat-" + i });
            n++;
            loes[p.loesung] = (loes[p.loesung] || 0) + 1;
            kl[p.stern.klasse] = (kl[p.stern.klasse] || 0) + 1;
            if (p.bahn.gebunden) geb++;
            if (p.luft.druckBar > 1e-6) bar.push(p.luft.druckBar);
        }
    const RECONS = { M: 0.75 / 0.97, K: 0.12 / 0.97, G: 0.07 / 0.97 };
    const anteilOk = Object.keys(RECONS).every((k) => Math.abs((kl[k] || 0) / n / RECONS[k] - 1) <= 0.25);
    const vier = ["wasser", "ammoniak", "methan", "eis-ozean"].every((k) => loes[k] > 0);
    const bMin = Math.min(...bar), bMax = Math.max(...bar);
    z(
        "L6 Fächer 3 000 Welten",
        vier && Object.keys(kl).length === 4 && anteilOk && geb > 0 && bMin <= 0.1 && bMax >= 10,
        `Lösungsmittel ${JSON.stringify(loes)} · Sterne ${JSON.stringify(kl)} · gebunden ${geb} · Druck ${bMin.toExponential(1)}–${bMax.toFixed(1)} bar (${bar.length} mit Luft)`
    );
    // L7
    const q = [273.15, 288.15, 313.15].map((T) => Math.exp((B.TEMPO.energieEV / 8.617333262e-5) * 10 / (T * (T + 10))));
    z("L7 Q10 2–3", q.every((x) => x >= 2 && x <= 3) && Math.abs(E.leben.q10 - q[1]) < 1e-12, "Q10 " + q.map((x) => x.toFixed(2)).join(" / ") + " (273 / 288 / 313 K)");
    // L8
    const s2 = B.statur(2);
    z("L8 Statur", B.statur(1).hoehe === 1 && Math.abs(s2.hoehe - 0.944) < 0.001, `Höhe 1 g ${B.statur(1).hoehe} · 2 g ${s2.hoehe.toFixed(4)} · 0,378 g ${B.statur(3.71 / GE).hoehe.toFixed(4)}`);
    // L9
    const j1 = JSON.stringify(B.weltPhysik({ g: 3.71, gErde: GE, saat: "bit-gleich" })), j2 = JSON.stringify(B.weltPhysik({ g: 3.71, gErde: GE, saat: "bit-gleich" }));
    z("L9 bit-gleich", j1 === j2, j1 === j2 ? "zwei Läufe gleich" : "zwei Läufe verschieden");
    // L10 die Grenze des Flatterflugs (Pennycuick 2008): an der Erde 12 kg, dichtere Luft trägt mehr, höhere Schwere weniger, ohne Luft 0
    const mE = schutz(() => B.flugMasseMax(E));
    const mDicht = schutz(() => B.flugMasseMax(B.physikVon({ g: GE * 1.2, gErde: GE, klasse: "G", teffK: 5772, sternFluss: 1, luftZ: 2 })));
    const mDuenn = schutz(() => B.flugMasseMax(B.physikVon({ g: GE * 1.2, gErde: GE, klasse: "G", teffK: 5772, sternFluss: 1, luftZ: -2 })));
    const mMond = schutz(() => B.flugMasseMax(Mo));
    z("L10 Flug-Grenze", mE === 12 && mDicht > mDuenn && mDuenn > 0 && mMond === 0, `m_max Erde ${mE} kg · 1,2 g dicht ${Number(mDicht).toPrecision(3)} · dünn ${Number(mDuenn).toPrecision(3)} · Mond ${mMond} kg`);
    return zeilen;
}

function zeige(zeilen) {
    for (const r of zeilen) console.log(`  ${r.ok ? "✅" : "❌ ROT"} ${r.name} — ${r.wert}`);
    return zeilen.every((r) => r.ok);
}

const TEXT = fs.readFileSync(path.join(ROOT, "welt-physik-core.js"), "utf8");
function mutiere(a, b) {
    if (!TEXT.includes(a)) throw new Error("Selbsttest: das Muster des Täters steht nicht im Buch — " + a.slice(0, 60));
    return TEXT.replace(a, b);
}
const TAETER = [
    ["die Erde ohne Fixpunkt", mutiere("        if (g === gErdeVon(eingabe.gErde)) return erde(eingabe.gErde);\n", ""), /^L1 /],
    ["Treibhaus ohne Druck", mutiere("treibhausExp: 0.6", "treibhausExp: 0"), /^L3 /],
    ["Luft ohne Küste", mutiere("const haelt = koerper.vFluchtKmS > 0 ? glatt(0, LUFT.weichDex, x) : 0;", "const haelt = 1;"), /^L4 /],
    ["Masse–Radius gleich dicht", mutiere("masseRadiusExp: 1 / 3.7", "masseRadiusExp: 1 / 3"), /^L2 /],
    ["der Flug ohne Grenze", mutiere("return FLUG.masseErdeKg * Math.pow(flugGunst(physik), 1 / (FLUG.bedarfExp - FLUG.leistungExp));", "return FLUG.masseErdeKg;"), /^L10 /],
    ["der Stern ohne Anteil", mutiere('anteil: 0.75 / 0.97, teff: [2300', 'anteil: 0.25, teff: [2300').replace("anteil: 0.12 / 0.97", "anteil: 0.25").replace("anteil: 0.07 / 0.97", "anteil: 0.25"), /^L6 /],
];

async function spiel() {
    const { statikServer, nullWelt } = require("./lib/welt-boot.cjs");
    const server = statikServer();
    const { browser, page } = await nullWelt(server, { da: (r) => r.state && r.state.worldMeta, frist: 180000 });
    try {
        return await page.evaluate(() => {
            const C = r.constructor;
            const st = r.state;
            const WP = globalThis.__weltPhysikCore;
            const aus = { fehler: null };
            const halt = st.weatherEffectTime;
            const g0 = st.gravity;
            const setze = (g) => {
                st.weatherEffectTime = 0;
                try {
                    r.dslRun(["gravity", g], { source: "human" });
                } finally {
                    st.weatherEffectTime = halt;
                }
                if (st.gravity !== g) throw new Error("das Wort gravity setzt " + g + " nicht");
            };
            const kh = () => {
                let s = 0;
                for (let i = 0; i < 40; i++) s += r._rollHumanoidGenome("wp-" + i).kh;
                return s / 40;
            };
            const lage = (g) => {
                const P = r._weltPhysik();
                return { g, kh: kh(), teile: Object.keys(C._weltGesetz(st.worldMeta)), loesung: P.loesung, druckBar: P.luft.druckBar, T: P.temperatur.oberflaecheK, klasse: P.stern.klasse, erde: P === WP.erde(-C.WELT_GESETZ_ERDE.schwere), gunst: WP.flugGunst(P), flieger: r._fliegerDerWelt() };
            };
            // DIE EMULATION DER STATION fremde-physik S2: 30 Saaten unter 1,5 g, je Saat die Welt durch das Gesetz der Welt und ihre
            // Flieger (`_fliegerDerWelt`), der Anteil fliegender Arten (Arten wie die Station: Gattungen + Vogel + Bestäuber + Fisch)
            const faecher = () => {
                const arten = Object.keys(C._lebensraumGesetz().L.gattung).length + 3;
                const je = [];
                for (let i = 1; i <= 30; i++) {
                    const W = C._weltGesetz({ seed: "evo-luft-saat-" + i, gesetz: { schwere: -9.81 * 1.5 } });
                    const f = r._fliegerDerWelt(W.physik);
                    je.push({ dichte: W.physik.luft.dichte, bar: W.physik.luft.druckBar, anteil: (f.fliegend.vogel + f.fliegend.bestaeuber) / arten, mMax: f.mMax });
                }
                je.sort((a, b) => a.dichte - b.dichte);
                let verstoesse = 0;
                for (let i = 1; i < je.length; i++) if (je[i].anteil < je[i - 1].anteil) verstoesse++;
                return { n: je.length, verstoesse, barMin: Math.min(...je.map((x) => x.bar)), barMax: Math.max(...je.map((x) => x.bar)), anteile: [...new Set(je.map((x) => x.anteil))], arten };
            };
            try {
                aus.eins = lage(-9.81);
                setze(-19.62);
                aus.zwei = lage(-19.62);
                setze(-3.71);
                aus.mars = lage(-3.71);
                setze(-9.81);
                aus.zurueck = lage(-9.81);
                aus.faecher = faecher();
            } catch (e) {
                aus.fehler = String((e && e.message) || e).slice(0, 200);
            } finally {
                try {
                    setze(g0);
                } catch (e) {
                    aus.fehler = aus.fehler || "zurück: " + e.message;
                }
            }
            return aus;
        });
    } finally {
        await browser.close();
        server.close();
    }
}

hauptLauf(async () => {
    let ok = true;
    console.log("=== gate:welt-physik — das Buch der Welt-Physik (welt-physik-core.js) ===");
    ok = zeige(lehren(ladeBuch(TEXT))) && ok;
    if (SELBST) {
        console.log("\n--- Selbsttest: die Täter am Buch ---");
        for (const [name, text, zeile] of TAETER) {
            let rot;
            try {
                rot = lehren(ladeBuch(text)).filter((x) => !x.ok).map((x) => x.name);
            } catch (e) {
                rot = ["Wurf: " + e.message];
            }
            const trifft = rot.some((n) => zeile.test(n));
            console.log(`  ${trifft ? "✅" : "❌"} Täter „${name}“ → ${trifft ? "ROT an " + rot.join(", ") : "NICHT ROT an " + zeile}`);
            ok = trifft && ok;
        }
    }
    if (SPIEL) {
        console.log("\n--- Der Konsum im Spiel (Null-Renderer) ---");
        const a = await spiel();
        if (a.fehler) {
            console.log("  ❌ ROT die Probe warf: " + a.fehler);
            ok = false;
        } else {
            const cm = (x) => (x.kh * 800).toFixed(2) + " cm";
            for (const k of ["eins", "zwei", "mars", "zurueck"])
                console.log(`  ${k.padEnd(8)} g ${String(a[k].g).padStart(6)} · Höhe ${cm(a[k])} · ${a[k].loesung} · ${a[k].druckBar.toPrecision(3)} bar · ${a[k].T.toFixed(1)} K · Stern ${a[k].klasse} · Flug-Gunst ${a[k].gunst.toPrecision(3)}${a[k].erde ? " · ERDE" : ""}`);
            const ged = (a.eins.kh - a.zwei.kh) / a.eins.kh;
            const zeilen = [
                { name: "S1 das Gesetz trägt physik", ok: a.eins.teile.includes("physik") && a.eins.erde, wert: a.eins.teile.join(", ") },
                { name: "S2 die Höhe folgt der Schwere", ok: Math.abs(ged - (1 - Math.pow(2, -1 / 12))) < 1e-9 && a.mars.kh > a.eins.kh, wert: `2 g ${(-100 * ged).toFixed(2)} % · 0,378 g +${(100 * (a.mars.kh / a.eins.kh - 1)).toFixed(2)} %` },
                { name: "S3 zurück bit-gleich", ok: a.zurueck.kh === a.eins.kh && a.zurueck.erde, wert: `${a.zurueck.kh} ↔ ${a.eins.kh}` },
                { name: "S4 die Welt wechselt ihre Physik", ok: !a.mars.erde && a.mars.druckBar !== a.eins.druckBar, wert: `Mars-Schwere: ${a.mars.loesung}, ${a.mars.druckBar.toPrecision(3)} bar` },
                { name: "S5 die Luft trägt den Vogel", ok: a.eins.gunst === 1 && a.zurueck.gunst === 1 && a.mars.gunst !== 1, wert: `Flug-Gunst 1 g ${a.eins.gunst} · 2 g ${a.zwei.gunst.toPrecision(3)} · Mars-Schwere ${a.mars.gunst.toPrecision(3)}` },
                {
                    name: "S6 die Luft trägt die Art",
                    ok: a.eins.flieger.fliegend.vogel && a.eins.flieger.fliegend.bestaeuber && a.eins.flieger.mMax === 12 && !a.mars.flieger.fliegend.vogel && !a.mars.flieger.fliegend.bestaeuber,
                    wert: `Vogel ${(a.eins.flieger.masse.vogel * 1000).toFixed(0)} g · Bestäuber ${(a.eins.flieger.masse.bestaeuber * 1000).toFixed(2)} g gegen m_max 1 g ${a.eins.flieger.mMax} kg · 2 g ${a.zwei.flieger.mMax.toPrecision(3)} kg · Mars-Schwere ${a.mars.flieger.mMax.toPrecision(3)} kg (fliegt: ${a.mars.flieger.fliegend.vogel ? "Vogel " : ""}${a.mars.flieger.fliegend.bestaeuber ? "Bestäuber" : "keiner"})`,
                },
                {
                    name: "S7 Flieger-Anteil über die Luftdichte (Station fremde-physik S2)",
                    ok: a.faecher.n >= 20 && a.faecher.verstoesse === 0 && a.faecher.barMin <= 0.1 && a.faecher.barMax >= 10 && a.faecher.anteile.length >= 2,
                    wert: `${a.faecher.n} Saaten unter 1,5 g · ${a.faecher.verstoesse} Abstiege · ${a.faecher.barMin.toPrecision(2)}–${a.faecher.barMax.toPrecision(3)} bar · Anteile ${a.faecher.anteile.map((x) => (x * a.faecher.arten).toFixed(0) + "/" + a.faecher.arten).join(" · ")}`,
                },
            ];
            ok = zeige(zeilen) && ok;
        }
    }
    console.log(ok ? "\nGRÜN — das Buch der Welt-Physik" : "\nROT — das Buch der Welt-Physik");
    process.exit(ok ? 0 : 1);
});
