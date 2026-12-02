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
//   B7 DIE AUSLAGE IST DAS BUCH  der Stand k, wie ihn die Welt stellt (`_ortStuecke` → `gestalt` → fachwerk `buildInstance`, nah und
//                          mittel), zeigt genau die Waren des Buchs `M.staende[k]`: gemessen an der Farbe jeder Ware (ihr Farbton,
//                          markt-core `AUSLAGE`) in den Feldern der Auslage (Tisch, Ablage, Boden seitlich) — keine fehlt, keine fremd
//   B8 DIE KISTE STEHT OFFEN  die Kisten des Bestands jedes Stands, wie der Wirt sie stellt (`_bestandKisten`), tragen obenauf die
//                          Ware ihres Halters in ihren Stücken (markt-core `kisteFuellung`, Stoff = die Ware) — der Ort und das
//                          Material der Bühne sind gestellt (Boden 0, kein Grundriss, ein schlichtes Material), die Kette nicht
//   B9 DER HÄNDLER STEHT HINTER DER THEKE  am Plan der Stadt (`exportSettlement` „dorf 7 300“ und „dorf 7 30“) tritt kein Mast in den
//                          Raum des Händlers (fachwerk `haendlerPunkt`, `MARKT_GESETZ.haendlerRaumM` = Kapsel + Raum eines Gehenden):
//                          sonst rückt ihn der Wirt aus der Wand fort (Bild 50faf759: hinter der Theke stand niemand, 3,0 m daneben);
//                          und jede Front blickt zur Gasse (der Gast näher an ihr als sein Stand — die Reihe 0–2 kehrte ihr den Rücken)
//   B11 DER HÄNDLER STEHT AN DER THEKE  das Werk des Händlers (`_haendlerWerk`) gegen die Wand seines Stands (die Boxen des Bauplans):
//                          der Wirt rückt ihn nicht (`_standRand`: an der Theke kein Gehraum), Luft vor der Kante ≤ 0,15 m (Bild
//                          92ec1a12: die Händlerin an der Ecke, 1,37 m hinter der Kante, am rechten Stand niemand)
//   B10 DER NACHBAR TRÄGT EINE ANDERE WARE  am Raster der Stadt („dorf 7 300“) trägt kein Stand dieselbe Kiste wie sein nächster
//                          (Bild 50faf759: drei Buden im Blick, dreimal Fleisch — `W[k mod |W|]` gab jeder Spalte eine Ware)
// --selftest: je ein Täter beim Namen — der Ort ohne Markt, der Preis ohne Knappheit, die stumme Tafel, der Zwilling der Herstellung
// im koerper-Kern, das Dorf ohne Buch, die Auslage aus dem Würfel (die Gestalt 1–3 des alten Stands), die geschlossene Kiste (die
// Kiste ohne Ware, wie bis markt-buch-1), die Laterne an der Theke (der Setzer ohne den Raum des Händlers), die Front ohne Gasse (die Parität der Zeile), die Spalte mit einer Ware (`W[k mod |W|]`) — jeder MUSS seine Zeile rot
// machen (kein vakuöses Grün).
//   node scripts/diag-markt-buch.cjs [--selftest]
// ============================================================================
"use strict";
const path = require("path");
const { urteilEnde, SELBSTTEST, studioKern } = require("./lib/welt-boot.cjs");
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
        // der alte Rand: auch an der Theke hält der Händler den Raum eines Gehenden zur Wand (0,75 m)
        if (mutante === "randAnTheke") P._standRand = () => A.BEWOHNER.standRandM;
        if (mutante === "kisteSpalte") {
            // das alte Gesetz: Stand k trägt die Ware W[k mod |W|], gleich wer neben ihm steht
            const an = P._bestandAnlegen;
            P._bestandAnlegen = function (liste, S) {
                an.call(this, liste, S);
                const W = [...new Set(liste.filter((b) => b.bestand && b.bestand.art === "stand").map((b) => b.bestand.ware))].sort(); // prettier-ignore
                for (const b of liste) if (b.bestand && b.bestand.art === "stand") b.bestand.ware = W[b.bestand.standI % W.length];
            };
        }
        if (mutante === "dorfOhneBuch") {
            // der alte Weg: nur ein Ort mit Stand trug ein Buch
            const an = P._bestandAnlegen;
            P._bestandAnlegen = function (liste, S) {
                an.call(this, liste, S);
                if (S.markt && !S.markt.staende.length) S.markt = null;
            };
        }
        if (mutante === "auslageZufall") {
            // der alte Stand: seine Gestalt ist eine der drei des Würfels, nicht das Sortiment des Buchs
            const O = A.ORT_AUSSTATTUNG;
            A.ORT_AUSSTATTUNG = Object.freeze({ ...O, stand: Object.freeze({ ...O.stand, gestalt: (k) => 1 + (k % 3) }) });
        }
        if (mutante === "kisteZu") {
            // die alte Kiste: der braune Quader, die Ware unsichtbar
            const MC = ctx.__marktCore;
            ctx.__marktCore = Object.freeze(Object.assign({}, MC, { kisteFuellung: () => [] }));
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
    const siedlung = (seed, berufe, raster = null) => {
        const nStand = berufe.filter(([b]) => b === "markt").reduce((a, [, n]) => a + n, 0);
        const staende = raster || Array.from({ length: nStand }, (_, k) => ({ x: k, z: 0 }));
        const S = { plan: { seed, slots: [], name: "markt", jahr: 1500, staende }, liste: [], wirt: r, ox: 0, oz: 0 };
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
    }
    // B7
    if (S.markt) {
        const FC = studioKern("fachwerk-core.js", "__fachwerkCore"); // mit dem Buch, das es beim Namen liest (welt-boot KERN_LIEST)
        const Z = r._ortStuecke(S.plan).find((z) => z.art === "stand");
        const lin = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
        const chroma = (c) => [c[0] / (c[0] + c[1] + c[2]), c[1] / (c[0] + c[1] + c[2]), (c[0] + c[1] + c[2]) / 3];
        // die Felder der Auslage am Stand (fachwerk `ausMarktstand`: Tisch hT 0,86 m, Ablage 0,30 m, der Boden neben dem Tisch)
        const imFeld = (x, y) => (y > 0.87 && y < 1.5 && Math.abs(x) < 0.97) || (y > 0.305 && y < 0.8 && Math.abs(x) < 0.97) || (Math.abs(x) > 1.1 && y < 0.9); // prettier-ignore
        const gezeigt = (g) => {
            const F = [];
            g.traverse((o) => {
                if (!o.isMesh) return;
                const [C, Pp] = [o.geometry.attributes.color, o.geometry.attributes.position];
                for (let i = 0; i < C.count; i++) if (imFeld(Pp.getX(i), Pp.getY(i))) F.push(chroma([C.getX(i), C.getY(i), C.getZ(i)]));
            });
            return MC.BUCH_WAREN.filter((w) => {
                const z = chroma(MC.AUSLAGE[w].ton.map(lin));
                return F.filter((c) => Math.abs(c[0] - z[0]) < 0.012 && Math.abs(c[1] - z[1]) < 0.012 && c[2] / z[2] > 0.35 && c[2] / z[2] < 1.25).length >= 8; // prettier-ignore
            });
        };
        const falsch = [];
        aus.auslage = [];
        for (let k = 0; Z && k < S.markt.staende.length; k++) {
            const soll = [...S.markt.staende[k].waren].sort();
            for (const lod of [0, 1]) {
                const g = FC.buildInstance("marktstand", Z.liste[k].gestalt, lod, null);
                const ist = gezeigt(g).sort();
                if (ist.join() !== soll.join()) falsch.push(`Stand ${k} L${lod}: Buch ${soll.join(",")} ↔ gezeigt ${ist.join(",") || "nichts"}`); // prettier-ignore
                if (!lod) aus.auslage.push(ist.join("+"));
            }
        }
        if (!Z || falsch.length) rot.push(`B7 die Auslage ist nicht das Buch: ${Z ? falsch.join(" · ") : "der Plan trägt keinen Stand (_ortStuecke)"} — Täter: stamm ORT_AUSSTATTUNG.stand.gestalt · fachwerk ausMarktstand (markt-core auslageWaren)`); // prettier-ignore
    }
    // B8
    {
        const T = ctx.THREE;
        st.scene = new T.Scene();
        [r._imGrundriss, r._bodenSichtAt] = [() => null, () => 0]; // der Ort ist gestellt: Boden 0, kein Haus im Weg
        r._buildToonNodeMaterial = (o) => Object.assign(new T.MeshBasicMaterial({ vertexColors: true }), { userData: { stoff: o.stoff } }); // prettier-ignore
        const zu = [];
        aus.kisten = [];
        for (const b of staende) {
            const G = r._bestandKisten(b, 2);
            const ecken = {};
            if (G)
                G.children[0].traverse((o) => {
                    if (!o.isMesh) return;
                    let n = 0;
                    const p = o.geometry.attributes.position;
                    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0.6) n++; // obenauf (der Deckel bei 0,6 m)
                    ecken[o.userData.stoff] = (ecken[o.userData.stoff] || 0) + n;
                });
            const w = b.bestand.ware;
            if (!G || !(ecken[w] >= 100)) zu.push(`Stand ${b.bestand.standI} (${w}): obenauf ${JSON.stringify(ecken)}`);
            else aus.kisten.push(`${w} ${ecken[w]}`);
        }
        if (zu.length) rot.push(`B8 die Kiste des Stands zeigt ihre Ware nicht: ${zu.join(" · ")} — Täter: stamm _bestandKisten (markt-core kisteFuellung)`); // prettier-ignore
    }
    // B9 — am Plan der Stadt, wie die Welt ihn gründet (`exportSettlement`, „dorf 7 300“ = stadt-voll, „dorf 7 30“ = stadt); der Täter
    // stellt die Laterne, wie der Setzer ohne den Raum des Händlers sie stellte (1,16 m hinter der Theke des ersten Stands)
    {
        const MG = studioKern("fachwerk-core.js", "__fachwerkCore").MARKT_GESETZ;
        const [kapsel, gehen] = [ctx.__koerperCore.LEIB.kapsel.radiusM, A.BEWOHNER.standRandM];
        if (Math.abs(MG.haendlerRaumM - (kapsel + gehen)) > 1e-9) rot.push(`B9 der Raum des Händlers ${MG.haendlerRaumM} m ist nicht seine Kapsel ${kapsel} + der Raum eines Gehenden ${gehen} (stamm BEWOHNER.standRandM) — Täter: fachwerk MARKT_GESETZ.haendlerRaumM`); // prettier-ignore
        const FCp = studioKern("fachwerk-core.js", "__fachwerkCore");
        const zuNah = [];
        aus.theke = [];
        for (const [seed, nH] of [[7, 300], [7, 30]]) {
            const P = FCp.exportSettlement({ seed, nH });
            // der Täter: der Setzer ohne den Raum des Händlers — die Laterne, wie sie an dorf 7 300 stand (1,16 m hinter der Theke)
            if (mutante === "laterneAnTheke") {
                const p0 = FCp.platzAnziehung(P).punkte.find((p) => p.art === "haendler");
                if (p0) P.laternen = (P.laternen || []).concat([{ x: p0.x + p0.qx * 1.16, z: p0.z + p0.qz * 1.16 }]);
            }
            // der Täter der Front: die Reihe aus der Parität ihrer Zeile — beide Reihen nach Norden, wie bis markt-buch-1
            if (mutante === "frontWeg") P.staende = P.staende.map((q) => Object.assign({}, q, { th: 0 }));
            const soll = FCp.AUSSTATTUNG.laterne.tritt.r + MG.haendlerRaumM;
            const PA = FCp.platzAnziehung(P);
            const hp = PA.punkte.filter((p) => p.art === "haendler");
            // DIE FRONT ZUR GASSE: der Gast steht näher an der Gasse des Markts (der Mitte des Platzes ohne Gasse) als sein Stand
            const c = PA.gang || { x: P.platz.cx, z: P.platz.cz, ux: 0, uz: 0 };
            const zurGasse = (x, z) => (c.ux || c.uz ? Math.abs((x - c.x) * -c.uz + (z - c.z) * c.ux) : Math.hypot(x - c.x, z - c.z)); // prettier-ignore
            for (const g of PA.punkte.filter((p) => p.art === "gast"))
                if (zurGasse(g.x, g.z) >= zurGasse(g.zu.x, g.zu.z)) zuNah.push(`dorf ${seed} ${nH} Stand ${g.stand}: die Front kehrt der Gasse den Rücken (der Gast ${zurGasse(g.x, g.z).toFixed(1)} m, der Stand ${zurGasse(g.zu.x, g.zu.z).toFixed(1)} m von ihr; Täter: fachwerk dorfLayout th der Reihe)`); // prettier-ignore
            if (!hp.length) zuNah.push(`dorf ${seed} ${nH} trägt keinen Stand`);
            for (const p of hp) {
                const l = (P.laternen || []).reduce((m, q) => (Math.hypot(q.x - p.x, q.z - p.z) < Math.hypot(m.x - p.x, m.z - p.z) ? q : m), { x: Infinity, z: Infinity }); // prettier-ignore
                const d = Math.hypot(l.x - p.x, l.z - p.z);
                if (d < soll) zuNah.push(`dorf ${seed} ${nH} Stand ${p.stand}: die Laterne ${l.x.toFixed(1)}/${l.z.toFixed(1)} ${d.toFixed(2)} m hinter der Theke (Soll ≥ ${soll.toFixed(2)})`); // prettier-ignore
                else aus.theke.push(d);
            }
        }
        if (zuNah.length) rot.push(`B9 der Händler steht nicht hinter seiner Theke: ${zuNah.join(" · ")} — der Wirt rückt ihn aus der Wand (\`_bewohnerWand\`, standRandM) — Täter: fachwerk dorfLayout \`setz\` (der Raum des Händlers, \`haendlerPunkt\`)`); // prettier-ignore
    }
    // B11 — DER HÄNDLER STEHT AN DER THEKE: am Plan der Stadt das Werk jedes Händlers, wie der Wirt es baut (`_haendlerWerk`), gegen
    // die Wand seines Stands, wie die Welt sie stellt (die Boxen des Bauplans `marktstand_dorf`, `_blockerComputePartAABB`) — der Wirt
    // rückt ihn nicht (`_bewohnerWand` mit seinem Rand `_standRand`), und er steht an der Kante (Luft ≤ 0,15 m). Der Täter
    // `fernVonTheke` stellt den alten Punkt (1,85 m von der Mitte, Bild 92ec1a12), `randAnTheke` den alten Rand (0,75 m Gehraum)
    {
        const FCq = studioKern("fachwerk-core.js", "__fachwerkCore");
        const MG = FCq.MARKT_GESETZ;
        const alt = MG.spaltM;
        if (mutante === "fernVonTheke") MG.spaltM = 0.92;
        // der Täter `eigenOhneWirkung`: der Kern kennt den Händler seines Tritts nicht (`imPlatzStueck` ohne `eigen`)
        const stueck0 = FCq.imPlatzStueck;
        if (mutante === "eigenOhneWirkung") FCq.imPlatzStueck = (plan, x, z, saum, gang) => stueck0(plan, x, z, saum, gang);
        const nahe = r._blockerNahe;
        try {
            const bp = st.blueprints.marktstand_dorf;
            const [tisch, kapsel] = [bp.parts[0].size.z / 2, ctx.__koerperCore.LEIB.kapsel.radiusM];
            if (Math.abs(MG.thekeM - tisch) > 1e-9 || Math.abs(MG.kapselM - kapsel) > 1e-9) rot.push(`B11 die Theke des Gesetzes (${MG.thekeM} m, Kapsel ${MG.kapselM}) ist nicht die Wand des Bauplans (${tisch} m) und die Kapsel des Leibs (${kapsel}) — Täter: fachwerk MARKT_GESETZ.thekeM · kapselM`); // prettier-ignore
            // die Schranke der Linse, unabhängig vom Gesetz: die Hand greift die hintere Reihe der Ware (0,18 m hinter der Mitte) aus
            // ≤ 0,8 m (Greifraum nach vorn, DIN 33402) — Luft vor der Kante höchstens 0,15 m
            const LUFT_MAX = 0.15;
            const fern = [];
            aus.anTheke = [];
            for (const [seed, nH] of [[7, 300], [7, 30]]) {
                const P = FCq.exportSettlement({ seed, nH });
                for (const p of FCq.platzAnziehung(P).punkte.filter((u) => u.art === "haendler")) {
                    const q = P.staende[p.stand];
                    const w = r._haendlerWerk({ ox: 0, oz: 0 }, p, null);
                    const y = r.getTerrainHeightAt(q.x, q.z);
                    const ent = { position: { x: q.x, y, z: q.z }, x: q.x, y, z: q.z, rotationY: q.th || 0, scale: 1 };
                    const boxen = bp.parts.map((t) => r._blockerComputePartAABB(ent, t)).filter(Boolean);
                    r._blockerNahe = (x, z, R, _, k) => k.push({ blockerAABBs: boxen });
                    const wand = r._bewohnerWand(w, w, true, r._standRand(w));
                    const kante = Math.hypot(w.x - q.x, w.z - q.z) - tisch;
                    // DER TRITT DES STANDS GEHÖRT SEINEM HÄNDLER: sein Punkt liegt in keinem Stück des Platzes außer seinem
                    // eigenen Tritt (fachwerk `imPlatzStueck` … `eigen` — die Frage des Wirts und der Kreatur-Linse)
                    const stueck = FCq.imPlatzStueck(P, w.x, w.z, 0, false, p.stand);
                    if (stueck) fern.push(`dorf ${seed} ${nH} Stand ${p.stand}: im Stück „${stueck}“ (Soll: nur sein eigener Tritt)`);
                    else if (wand || kante - kapsel > LUFT_MAX) fern.push(`dorf ${seed} ${nH} Stand ${p.stand}: ${wand ? "der Wirt rückt ihn aus der Wand (Rand " + r._standRand(w) + " m)" : (kante - kapsel).toFixed(2) + " m Luft vor der Theke (Soll ≤ " + LUFT_MAX + ")"}`); // prettier-ignore
                    else aus.anTheke.push(kante - kapsel);
                }
            }
            if (fern.length) rot.push(`B11 der Händler steht nicht an seiner Theke: ${fern.join(" · ")} — Täter: fachwerk haendlerPunkt (MARKT_GESETZ thekeM + kapselM + spaltM) · imPlatzStueck (eigen) · stamm _standRand (theke)`); // prettier-ignore
        } finally {
            MG.spaltM = alt;
            FCq.imPlatzStueck = stueck0;
            r._blockerNahe = nahe;
        }
    }
    // B10 — am Raster der Stadt, wie der Plan es stellt (`exportSettlement` „dorf 7 300“: drei Spalten, zwei Reihen)
    {
        const raster = studioKern("fachwerk-core.js", "__fachwerkCore").exportSettlement({ seed: 7, nH: 300 }).staende.map((q) => ({ x: q.x, z: q.z })); // prettier-ignore
        const S2 = siedlung(7300, [["feld", 8], ["schmiede", 2], ["jaeger", 2], ["markt", raster.length]], raster);
        const ST = S2.liste.filter((b) => b.bestand && b.bestand.art === "stand");
        const gleich = [];
        for (const b of ST) {
            const q = raster[b.bestand.standI];
            const n = ST.filter((c) => c !== b).sort((u, v) => Math.hypot(raster[u.bestand.standI].x - q.x, raster[u.bestand.standI].z - q.z) - Math.hypot(raster[v.bestand.standI].x - q.x, raster[v.bestand.standI].z - q.z))[0]; // prettier-ignore
            if (n && n.bestand.ware === b.bestand.ware) gleich.push(`Stand ${b.bestand.standI} und ${n.bestand.standI} (${b.bestand.ware})`);
        }
        aus.nachbar = ST.map((b) => b.bestand.ware).join(",");
        if (ST.length < 3 || gleich.length) rot.push(`B10 der nächste Stand trägt dieselbe Kiste: ${gleich.join(" · ") || `nur ${ST.length} Stände`} — Täter: stamm _bestandAnlegen (die Ware des Stands)`); // prettier-ignore
    }
    return { rot, aus };
}

if (SELBSTTEST) {
    const faelle = [
        ["ohneMarkt", "B1"],
        ["ohneKnappheit", "B4"],
        ["tafelStumm", "B3"],
        ["zwilling", "B5"],
        ["dorfOhneBuch", "B6"],
        ["auslageZufall", "B7"],
        ["kisteZu", "B8"],
        ["laterneAnTheke", "B9"],
        ["frontWeg", "B9"],
        ["kisteSpalte", "B10"],
        ["fernVonTheke", "B11"],
        ["randAnTheke", "B11"],
        ["eigenOhneWirkung", "B11"],
    ];
    const blind = [];
    for (const [m, zeile] of faelle) {
        const u = urteil(m);
        if (!u.rot.some((t) => t.startsWith(zeile))) blind.push(`${m} (erwartet ${zeile}, rot: ${u.rot.join(" · ") || "nichts"})`);
    }
    urteilEnde(blind.length, `❌ ROT — die Markt-Linse ist blind: ${blind.join(" · ")}`, `✅ Selbsttest: dreizehn Täter beim Namen erkannt (ohne Markt → B1, Preis ohne Knappheit → B4, stumme Tafel → B3, Zwilling der Herstellung → B5, Dorf ohne Buch → B6, Auslage aus dem Würfel → B7, geschlossene Kiste → B8, Laterne an der Theke → B9, die Front ohne Gasse → B9, die Spalte mit einer Ware → B10, der Händler hinter dem Tritt → B11, der Gehraum an der Theke → B11, der Tritt ohne seinen Händler → B11).`); // prettier-ignore
} else {
    const t0 = Date.now();
    const { rot, aus } = urteil(null);
    urteilEnde(
        rot.length,
        `❌ ROT — ${rot.join(" · ")}`,
        `✅ DER STAND LIEST DAS BUCH — ${aus.staende} Stände, ${aus.mitPreis} von ${aus.waren} Waren mit Preis, Tafel „${aus.tafel}“ · Missernte 7/10: Brot ${aus.brot.join(" → ")} (+${(100 * aus.brotPlus).toFixed(1)} % in 3 Tagen, nach der Ernte ${(100 * aus.nachErnte).toFixed(1)} %) · ${aus.werke} Werke auf der Rate des Buchs, koerper ohne herstellung · das Dorf ohne Stand (${aus.dorf.koepfe} Köpfe): ${aus.dorf.imStrom.length} Waren im Strom über 7 Tage, Bilanz ${aus.dorf.bilanz.toFixed(4)} · die Auslage der Stände (nah und mittel) ist das Buch: ${aus.auslage.join(" · ")} · die Kisten offen, obenauf ${aus.kisten.join(" · ")} Ecken Ware · hinter jeder Theke frei (${aus.theke.length} Händler, nächste Laterne ≥ ${Math.min(...aus.theke).toFixed(2)} m) · an der Theke (${aus.anTheke.length} Händler, Luft vor der Theke ≤ ${Math.max(...aus.anTheke).toFixed(2)} m, der Wirt rückt keinen) · am Raster der Stadt je Nachbar eine andere Kiste: ${aus.nachbar} (${Date.now() - t0} ms)` // prettier-ignore
    );
}
