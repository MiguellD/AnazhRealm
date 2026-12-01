#!/usr/bin/env node
// ============================================================================
// DIE MARKT-LINSE (gate:markt-buch, markt-buch-1 · Meisterkarte 2 mensch.wirtschaft.markt#2 · stoffstrom#2).
//
// DER STAND LIEST DAS BUCH: der echte Wirt (stamm, `grundWirt` — dieselbe Klasse, die die Welt bootet) legt eine Siedlung mit
// Feld, Schmiede, Jäger und Händlern an (`_bestandAnlegen`), und die Linse fragt die Kette, die der Spieler sieht:
//   B1 DER MARKT STEHT     der Ort mit Ständen trägt den Markt des Buchs (`S.markt`, markt-core `marktOrt`), je Händler ein Stand
//                          mit seinem Platz im Buch (`standI`)
//   B2 JEDE WARE TRÄGT PREIS  `_marktLesen` nennt für jede Ware, die ein Stand führt (die Kiste seines Halters und die Waren des
//                          Buchs, `marktStand`), einen Preis > 0 — Soll: zehn Waren an einem Markt, keine ohne Preis
//   B3 DIE TAFEL SPRICHT   vor dem Tausch schreibt der Händler die Tafel seines Stands (`_marktTafel` → Tagebuch
//                          `journal.markt-tafel`) mit dem Preis aus dem Buch
//   B4 DIE MISSERNTE WIRKT  an einer Kopie des Markts der Welt (die Welt bleibt, wie sie stand): Ernte 7/10 über den Horizont —
//                          Brot ≥ +30 % in drei Tagen, nach der neuen Ernte fällt es (der Richter markt#2)
//   B5 EINE QUELLE         die Herstellung steht NUR im Buch: koerper `BESTAND_GESETZ` trägt keine `herstellung` mehr, und die Rate
//                          jedes Werks ist die des Buchs mal dem Können seines Menschen
//   B6 DAS DORF OHNE STAND  ein Ort ohne Händler (Feld, Kirche, Gasthaus) trägt sein Buch wie jeder (stoffstrom#2): sieben Tage weit
//                          (an einer Kopie) bewegen sich ≥ 10 Waren, hinein − hinaus relativ im Band ±0,1 — ohne eine Tafel
// --selftest: je ein Täter beim Namen — der Ort ohne Markt, der Preis ohne Knappheit, die stumme Tafel, der Zwilling der Herstellung
// im koerper-Kern, das Dorf ohne Buch — jeder MUSS seine Zeile rot machen (kein vakuöses Grün).
//   node scripts/diag-markt-buch.cjs [--selftest]
// ============================================================================
"use strict";
const path = require("path");
const { urteilEnde, SELBSTTEST } = require("./lib/welt-boot.cjs");
const stamm = require("./lib/stamm.cjs");

function urteil(mutante) {
    const eingriff = (A, ctx) => {
        const P = A.prototype;
        if (mutante === "ohneMarkt") {
            const an = P._bestandAnlegen;
            P._bestandAnlegen = function (liste, S) {
                an.call(this, liste, S);
                S.markt = null;
            };
        }
        if (mutante === "ohneKnappheit") {
            // der vereinfachte Zwilling: der Preis ist nur die Kette der Kosten (Rohstoff zum Grundpreis, Lohn, Rezept) — die
            // Versorgung v liest er, aber die Knappheit (King/Davenant) wirkt nicht
            const MC = ctx.__marktCore;
            ctx.__marktCore = Object.freeze(Object.assign({}, MC, {
                marktPreis: (M, h) => {
                    const v = MC.marktPreis(M, h);
                    const aus = {};
                    const preis = {};
                    for (const w of MC.FOLGE) {
                        const W = MC.WAREN[w];
                        let k = W.rezept ? W.lohn || 0 : W.basis;
                        if (W.rezept) for (const z of Object.keys(W.rezept)) k += W.rezept[z] * preis[z];
                        preis[w] = k;
                        aus[w] = { preis: k, v: v[w].v, kosten: k };
                    }
                    return aus;
                },
            })); // prettier-ignore
        }
        if (mutante === "tafelStumm") P._marktTafel = () => null;
        if (mutante === "dorfOhneBuch") {
            // der alte Weg: nur ein Ort mit Stand trug ein Buch
            const an = P._bestandAnlegen;
            P._bestandAnlegen = function (liste, S) {
                an.call(this, liste, S);
                if (S.markt && !S.markt.staende.length) S.markt = null;
            };
        }
        if (mutante === "zwilling") {
            const KC = ctx.__koerperCore;
            const B = Object.assign({}, KC.BESTAND_GESETZ, { herstellung: { feld: { ware: "kraut", jeStunde: 2 } } });
            ctx.__koerperCore = Object.freeze(Object.assign({}, KC, { BESTAND_GESETZ: Object.freeze(B) }));
        }
    };
    const { r, A, st, ctx } = stamm.grundWirt(path.join(__dirname, ".."), null, eingriff);
    const MC = ctx.__marktCore;
    const rot = [];
    const aus = {};
    st.materials = st.materials || {};
    for (const P of Object.values(MC.HERSTELLUNG)) st.materials[P.ware] = st.materials[P.ware] || {};
    const epoche = { jahr: 1500, n: 2, rang: 0, name: "mittelalter" };
    // eine Siedlung des Wirts: je Beruf seine Köpfe, der Händler mit seinem Stand am Platz
    const siedlung = (seed, berufe) => {
        const S = { plan: { seed, slots: [], name: "markt", jahr: 1500 }, liste: [], wirt: r, ox: 0, oz: 0 };
        let i = 0;
        for (const [beruf, n] of berufe)
            for (let k = 0; k < n; k++, i++) {
                const haendler = beruf === "markt";
                const b = { seed: seed + ":" + i + ":0", same: seed + 97 * i, rolle: haendler ? "haendler" : null, beruf, heim: i, orte: { werk: haendler ? { x: i, z: 0, stand: k } : { x: i, z: 5 } }, epoche, sied: S }; // prettier-ignore
                Object.defineProperties(b, A.BEWOHNER_SATZ);
                S.liste.push(b);
            }
        r._bestandAnlegen(S.liste, S);
        return S;
    };
    const tafeln = [];
    r.journalAppend = (art, satz, daten) => satz && satz[0] === "journal.markt-tafel" && tafeln.push({ satz, daten });
    const S = siedlung(4242, [["feld", 8], ["schmiede", 2], ["jaeger", 1], ["markt", 4], ["kirche", 1], ["gasthaus", 4]]); // prettier-ignore
    const h = r._weltStunde();
    const staende = S.liste.filter((b) => b.bestand && b.bestand.art === "stand");
    // B1
    aus.staende = staende.length;
    if (!S.markt) rot.push(`B1 der Ort mit ${staende.length} Ständen trägt keinen Markt des Buchs (S.markt null) — Täter: stamm/siedlung-bewohner.js _bestandAnlegen (markt-core marktOrt)`); // prettier-ignore
    else if (S.markt.staende.length !== staende.length || staende.some((b) => !(b.bestand.standI >= 0))) rot.push(`B1 das Buch trägt ${S.markt.staende.length} Stände, der Wirt ${staende.length} (standI fehlt) — Täter: _bestandAnlegen`); // prettier-ignore
    // B2
    const waren = new Set();
    let P = null;
    if (S.markt) {
        P = r._marktLesen(S, h);
        for (const b of staende) {
            waren.add(b.bestand.ware);
            for (const w of Object.keys(MC.marktStand(S.markt, b.bestand.standI))) waren.add(w);
        }
    }
    const mitPreis = [...waren].filter((w) => P && P[w] && Number.isFinite(P[w].preis) && P[w].preis > 0);
    aus.waren = waren.size;
    aus.mitPreis = mitPreis.length;
    if (S.markt && (mitPreis.length < 10 || mitPreis.length < waren.size))
        rot.push(`B2 an den Ständen stehen ${waren.size} Waren, ${mitPreis.length} mit Preis (Soll ≥ 10, jede) — Täter: stamm _marktLesen · markt-core marktPreis`); // prettier-ignore
    // B3
    if (S.markt && staende.length) r._marktTafel(S, staende[0], h);
    const tafel = tafeln[0];
    aus.tafel = tafel ? tafel.satz[1].tafel : null;
    if (S.markt && !(tafel && tafel.daten && tafel.daten.preis && /\d\.\d\d/.test(tafel.satz[1].tafel)))
        rot.push(`B3 die Tafel des Stands schweigt: kein journal.markt-tafel mit Preis vor dem Tausch — Täter: stamm _marktTafel (der Tausch _bestandTausch ruft sie)`); // prettier-ignore
    // B4
    if (S.markt) {
        const M = structuredClone(S.markt);
        const H = MC.PREIS.horizontTage;
        const brot = () => ctx.__marktCore.marktPreis(M).brot.preis;
        const tage = (d) => MC.marktFassen(M, (M.tag + d) * 24);
        const p0 = brot();
        MC.marktErnte(M, 0.7, M.tag, H);
        tage(3);
        const p3 = brot();
        tage(H - 3);
        const pEnde = brot();
        tage(3);
        const pNach = brot();
        aus.brot = [p0, p3, pEnde, pNach].map((x) => +x.toFixed(3));
        aus.brotPlus = p3 / p0 - 1;
        aus.nachErnte = pNach / pEnde - 1;
        if (!(aus.brotPlus >= 0.3) || !(aus.nachErnte < 0))
            rot.push(`B4 die Missernte ohne Wirkung: Brot ${aus.brot.join(" → ")} (+${(100 * aus.brotPlus).toFixed(1)} % in 3 Tagen, Soll ≥ 30 %; nach der Ernte ${(100 * aus.nachErnte).toFixed(1)} %, Soll < 0) — Täter: markt-core knappheit · marktPreis`); // prettier-ignore
    }
    // B5
    const B = ctx.__koerperCore.BESTAND_GESETZ;
    if ("herstellung" in B) rot.push(`B5 ein Zwilling: koerper BESTAND_GESETZ trägt wieder eine herstellung (${Object.keys(B.herstellung).join(", ")}) neben dem Buch des Markts (markt-core HERSTELLUNG)`); // prettier-ignore
    const werke = S.liste.filter((b) => b.bestand && b.bestand.art === "werk");
    const falsch = werke.filter((b) => Math.abs(b.bestand.rate - MC.HERSTELLUNG[b.beruf].jeStunde * b.bestand.koennen) > 1e-9);
    aus.werke = werke.length;
    if (!werke.length || falsch.length) rot.push(`B5 ${falsch.length} von ${werke.length} Werken tragen eine Rate neben dem Buch (HERSTELLUNG × Können) — Täter: _bestandAnlegen · koerper bestandHalter`); // prettier-ignore
    // B6
    const D = siedlung(5151, [["feld", 6], ["kirche", 1], ["gasthaus", 2], ["kind", 20]]);
    const tafelnVor = tafeln.length;
    if (!D.markt) rot.push(`B6 das Dorf ohne Stand (${D.liste.length} Köpfe) trägt kein Buch: S.markt null — sein Brot, sein Bier, sein Holz gehen in keinen Strom (stoffstrom#2) — Täter: _bestandAnlegen`); // prettier-ignore
    else {
        const M = structuredClone(D.markt);
        MC.marktFassen(M, h);
        const b0 = structuredClone(M.buch);
        const B0 = MC.marktBilanz(M);
        MC.marktFassen(M, h + 24 * 7);
        const B1 = MC.marktBilanz(M);
        const imStrom = MC.NAMEN.filter((w) => ["her", "ein", "ver", "zutat"].some((k) => M.buch[k][w] - b0[k][w] > 1e-9));
        const [hin, her] = [B1.hinein - B0.hinein, B1.hinaus - B0.hinaus];
        aus.dorf = { koepfe: D.liste.length, staende: D.markt.staende.length, imStrom, bilanz: (hin - her) / Math.max(1, hin + her) };
        if (D.markt.staende.length || tafeln.length !== tafelnVor) rot.push(`B6 das Dorf ohne Händler trägt ${D.markt.staende.length} Stände im Buch — Täter: markt-core marktOrt`); // prettier-ignore
        if (imStrom.length < 10 || !(Math.abs(aus.dorf.bilanz) <= 0.1))
            rot.push(`B6 im Dorf ohne Stand bewegen sich über 7 Tage ${imStrom.length} Waren (${imStrom.join(", ")}; Soll ≥ 10), hinein − hinaus relativ ${aus.dorf.bilanz.toFixed(4)} (Band ±0,1) — Täter: markt-core _tag · kapazitaet`); // prettier-ignore
    }    return { rot, aus };
}

if (SELBSTTEST) {
    const faelle = [
        ["ohneMarkt", "B1"],
        ["ohneKnappheit", "B4"],
        ["tafelStumm", "B3"],
        ["zwilling", "B5"],
        ["dorfOhneBuch", "B6"],
    ];
    const blind = [];
    for (const [m, zeile] of faelle) {
        const u = urteil(m);
        if (!u.rot.some((t) => t.startsWith(zeile))) blind.push(`${m} (erwartet ${zeile}, rot: ${u.rot.join(" · ") || "nichts"})`);
    }
    urteilEnde(blind.length, `❌ ROT — die Markt-Linse ist blind: ${blind.join(" · ")}`, `✅ Selbsttest: fünf Täter beim Namen erkannt (ohne Markt → B1, Preis ohne Knappheit → B4, stumme Tafel → B3, Zwilling der Herstellung → B5, Dorf ohne Buch → B6).`); // prettier-ignore
} else {
    const t0 = Date.now();
    const { rot, aus } = urteil(null);
    urteilEnde(
        rot.length,
        `❌ ROT — ${rot.join(" · ")}`,
        `✅ DER STAND LIEST DAS BUCH — ${aus.staende} Stände, ${aus.mitPreis} von ${aus.waren} Waren mit Preis, Tafel „${aus.tafel}“ · Missernte 7/10: Brot ${aus.brot.join(" → ")} (+${(100 * aus.brotPlus).toFixed(1)} % in 3 Tagen, nach der Ernte ${(100 * aus.nachErnte).toFixed(1)} %) · ${aus.werke} Werke auf der Rate des Buchs, koerper ohne herstellung · das Dorf ohne Stand (${aus.dorf.koepfe} Köpfe): ${aus.dorf.imStrom.length} Waren im Strom über 7 Tage, Bilanz ${aus.dorf.bilanz.toFixed(4)} (${Date.now() - t0} ms)` // prettier-ignore
    );
}
