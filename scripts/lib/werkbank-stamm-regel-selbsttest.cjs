"use strict";
// werkbank-stamm-regel-selbsttest.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): stammRegelSelbsttest · REITER_SEITE · fadenBuch · weltStudioSeiten · wurzelBuecher · kernVon
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
let { ausDatei, fs, gitRuf, path, root, stammKopfUrteil, stammLib } = WERKBANK_NAMEN; // prettier-ignore

function stammRegelSelbsttest(teile) {
    const fcQuelle = fs.readFileSync(path.join(root, "foundry-core.js"), "utf8"); // EIN Leser des Ofens: Bäcker-Fall und Tafel-Zeile (A72)
    const f = [];
    let K;
    try {
        K = stammLib.ladeKlasse(root, teile ? { teile } : {});
    } catch (e) {
        return [`die Klasse lädt nicht: ${String(e.message).slice(0, 160)}`];
    }
    const A = K.AnazhRealm;
    const r = require("vm").runInContext("new AnazhRealm()", K.ctx);
    if (typeof A._codeKern !== "function" || typeof r._bauerFaden !== "function" || typeof r._stammHerkunft !== "function")
        return ["die Naht trägt die Regel nicht (`_codeKern`, `_stammHerkunft`, `_bauerFaden`): jeder geänderte Bauer ohne Faden beim Namen lädt die Welt neu"]; // prettier-ignore
    // DIE WURZEL DES STAMM-TAUSCHS (speichern1 9.12.): eine Studio-Seite ohne <base> lädt den Stamm ihrer Bühne von der Wurzel der Welt —
    // der Tausch sucht dort, nie unter der Basis des Dokuments; der Nerv feuert, wenn er am falschen Ort sucht, und schweigt am rechten
    if (typeof A.stammWurzel !== "function" || typeof A.stammPfadBruch !== "function") f.push("die Naht trägt stammWurzel/stammPfadBruch nicht — ein Stamm-Buch der Studio-Seite erreicht der Tausch nicht");
    else {
        const o = "http://127.0.0.1:5/__baum/teile/";
        const srcs = [`${o}worlds/huelle/huelle.js?v=1`, `${o}stamm/dirigent-kern.js?v=1`, `${o}stamm/koerper-leib.js?v=1`];
        if (A.stammWurzel(srcs, "stamm/dirigent-kern.js") !== o) f.push(`stammWurzel: ${A.stammWurzel(srcs, "stamm/dirigent-kern.js")}, Soll ${o}`);
        if (A.stammWurzel(["http://x/a.js", "", null], "stamm/dirigent-kern.js") !== null) f.push("stammWurzel: eine Seite ohne Kern nennt eine Wurzel");
        if (!A.stammPfadBruch(srcs, "stamm/koerper-leib.js", `${o}worlds/koerperstudio/index.html`)) f.push("NERV stammPfad: die Basis des Dokuments (der Fall 9.12.) feuert nicht");
        if (A.stammPfadBruch(srcs, "stamm/koerper-leib.js", o)) f.push("NERV stammPfad: feuert an der Wurzel des Kerns");
        if (A.stammPfadBruch(srcs, "stamm/siedlung-ort.js", o)) f.push("NERV stammPfad: feuert an einem Buch, das die Seite nicht trägt");
    }
    // EIN TAUSCH TAUSCHT DIE FUNKTION, NICHT DIE INSTANZEN (umbau1 9.12.): die Gestalt bleibt, solange kein Gießer (die Hülle der Wurzeln)
    // seinen Code ändert; der Mutant „nur die Wurzel selbst“ übersieht einen geänderten Gehilfen und fällt
    if (typeof A.gestaltGleich !== "function" || typeof A.gestaltWurzeln !== "function" || typeof A.tauschBautNeuBruch !== "function") f.push("die Naht trägt gestaltGleich/gestaltWurzeln/tauschBautNeuBruch nicht — jeder Tausch gösse alle Leiber neu"); // prettier-ignore
    else {
        const alt = new Map([["_giess", "_giess(d) { return this._form(d) + this._farbe(d); }"], ["_form", "_form(d) { return d * 2; }"], ["_farbe", "_farbe(d) {\n    // alt\n    return 1;\n}"], ["_gang", "_gang(t) { return t; }"]]); // prettier-ignore
        const je = (m) => (k) => (m.has(k) ? m.get(k) : null);
        const mit = (k, t) => new Map([...alt, [k, t]]);
        const G = (neu, w = ["_giess"]) => A.gestaltGleich(je(alt), je(neu), w);
        if (!G(mit("_gang", "_gang(t) { return t * 3; }")).gleich) f.push("gestaltGleich: der Gang ist kein Gießer — er baut nichts neu");
        if (G(mit("_form", "_form(d) { return d * 3; }")).gleich) f.push("gestaltGleich: ein geänderter Gehilfe des Gießers (_form) bleibt unerkannt");
        if (!G(mit("_farbe", "_farbe(d) {\n    // neu, zwei Zeilen\n    // lang\n    return 1;\n}")).gleich) f.push("gestaltGleich: ein Kommentar ändert die Gestalt");
        if (G(mit("_farbe", "_farbe(d) { return this._neu(d); }")).gleich) f.push("gestaltGleich: ein neuer Ruf des Gießers bleibt unerkannt");
        const mutant = (neu) => !["_giess"].some((k) => A._codeKern(je(alt)(k) || "") !== A._codeKern(je(neu)(k) || "")); // nur die Wurzel
        if (mutant(mit("_form", "_form(d) { return d * 3; }")) === G(mit("_form", "_form(d) { return d * 3; }")).gleich) f.push("gestaltGleich: der Mutant (nur die Wurzel) urteilt wie das Gesetz — der Selbsttest sieht die Hülle nicht"); // prettier-ignore
        const code = new Map([["_vorlage", "_vorlage(k, g) { const m = AnazhRealm._memo || (AnazhRealm._memo = new Map()); m.set(k, g()); }"], ["_mensch", "_mensch(d) { this.state.leute.push(d); return this._vorlage(d, () => this._giess(d)); }"], ["_fort", "_fort() { AnazhRealm._memo = null; }"], ["_gang", "_gang(t) { return t; }"]]); // prettier-ignore
        const W = A.gestaltWurzeln(code, "_memo");
        if (W.slice().sort().join() !== "_giess,_vorlage") f.push(`gestaltWurzeln: ${W.join(", ")}, Soll _giess, _vorlage (der gereichte Guss, nie der Rufer; Leeren ist kein Füllen)`);
        if (!A.tauschBautNeuBruch("stamm/koerper-leib.js", 0, 1, "_leibGussFaden")) f.push("NERV TAUSCH BAUT NEU: gebaut ohne geänderten Gießer feuert nicht");
        if (A.tauschBautNeuBruch("stamm/koerper-leib.js", 0, 0) || A.tauschBautNeuBruch("stamm/koerper-leib.js", 1, 1)) f.push("NERV TAUSCH BAUT NEU: feuert ohne Bruch");
        // jedes Gestalt-Glied einer Kern-Zeile (`KERN_TAUSCH[id].produkte[].gestalt`) steht als Glied in einer Datei seines Kerns — ein
        // verwaister Name ließe den Leser nie mehr laufen (still alt)
        const manifest = JSON.parse(fs.readFileSync(path.join(root, "cores.manifest.json"), "utf8")).filter(Boolean);
        for (const [id, Z] of Object.entries(A.KERN_TAUSCH || {}))
            for (const p of Z.produkte || [])
                for (const g of p.gestalt || []) {
                    const zeile = manifest.find((c) => c.id === id);
                    const texte = zeile ? zeile.scripts.map((d) => fs.readFileSync(path.join(root, d), "utf8")).join("\n") : "";
                    if (!new RegExp(`^\\s*(?:function ${g}\\b|(?:const|let|var) ${g}\\b)`, "m").test(texte)) f.push(`KERN_TAUSCH.${id} ${p.leser}: das Gestalt-Glied ${g} steht in keiner Datei des Kerns`); // prettier-ignore
                }
        // am echten Buch: die Gießer der Ofen-Vorlagen (`_tierOfenMemo`) tragen den Gang nicht — sein Tausch gießt keinen Leib neu
        const echt = typeof A._stammTexte === "function" ? A._stammTexte() : new Map();
        const WO = A.gestaltWurzeln(echt, "_tierOfenMemo");
        const T = (k) => (echt.has(k) ? echt.get(k) : echt.has("AnazhRealm." + k) ? echt.get("AnazhRealm." + k) : null);
        const H = A.gestaltGleich(T, (k) => (k === "_gaitTick" ? "_gaitTick() { return 0; }" : T(k)), WO);
        if (!WO.includes("_ofenVorlage")) f.push(`gestaltWurzeln(_tierOfenMemo): ${WO.slice(0, 6).join(", ")} — der Schreiber _ofenVorlage fehlt`);
        else if (!H.gleich) f.push(`gestaltGleich am echten Buch: der Gang (_gaitTick) steht in der Hülle der Gießer der Ofen-Vorlagen (${H.glieder} Glieder, Weg ${H.weg.join(" → ")}, Wurzeln ${WO.join(", ")}) — jeder Tausch des Gangs gösse alle Leiber neu`); // prettier-ignore
        // DER SCHLÜSSEL JE INSTANZ (umbau2 9.12.): er trägt jede Eingabe — die Werte UND die Fassung jedes Glieds, das ableitet; der Mutant ohne
        // die Glieder ließe nach einem Tausch des Tempos das Tempo alt und fällt
        if (["ableitungsSchluessel", "gliedFassung", "gliedFassungTausch", "giesserGlieder", "exportGlieder"].some((k) => typeof A[k] !== "function")) f.push("die Naht trägt ableitungsSchluessel/gliedFassung(Tausch)/giesserGlieder/exportGlieder nicht — ein Tausch ließe abgeleitete Werte still alt"); // prettier-ignore
        else {
            const inst = { keys: [["mensch|0|a", "mensch|1|a"]], groesse: 1.02, bau: { kopf: 0.1, bein: 0.5 } };
            const vor = A.gliedFassungTausch("probe", ["leibGehen"]);
            const gl = (v, n = ["leibGehen", "leibBauAuf"]) => n.map((k) => [k, v ? vor(k) : A.gliedFassung("probe", k)]);
            const trifft = (S) => S(inst, gl(true)) !== S(inst, gl(false));
            if (!trifft(A.ableitungsSchluessel)) f.push("ableitungsSchluessel: der Tausch des Tempos (leibGehen) trifft den Schlüssel nicht — das Tempo bliebe alt");
            if (trifft((i) => A.ableitungsSchluessel(i, []))) f.push("ableitungsSchluessel: der Mutant ohne Glieder fällt nicht — der Selbsttest sieht die Fassung nicht");
            if (A.ableitungsSchluessel(inst, gl(true, ["leibBauAuf"])) !== A.ableitungsSchluessel(inst, gl(false, ["leibBauAuf"]))) f.push("ableitungsSchluessel: ein Glied, das der Tausch nicht erreicht, ändert den Schlüssel");
            if (A.ableitungsSchluessel({ bau: { bein: 0.5, kopf: 0.1 }, groesse: 1.02, keys: inst.keys }, gl(false).reverse()) !== A.ableitungsSchluessel(inst, gl(false))) f.push("ableitungsSchluessel: die Reihe der Felder oder Glieder ändert den Schlüssel"); // prettier-ignore
            if (A.ableitungsSchluessel({ ...inst, groesse: 1.03 }, gl(false)) === A.ableitungsSchluessel(inst, gl(false))) f.push("ableitungsSchluessel: ein anderer Wert der Instanz trifft den Schlüssel nicht");
            const vorE = A.gliedFassungTausch("probe", null);
            if (vorE("leibBauAuf") === A.gliedFassung("probe", "leibBauAuf")) f.push("gliedFassungTausch: ein Urteil ohne Liste hebt die Epoche nicht — jeder Schlüssel bliebe");
            // am echten Buch: der Bäcker des Ofens (foundry-core, ganze Hülle) und die Gießer der Seite lesen das Bein (leibBauAuf), nie das
            // Tempo (leibGehen) — ein Tausch des Tempos lässt jeden Leib stehen, ein Tausch des Baus gießt
            const kt = fs.readFileSync(path.join(root, "koerper-core.js"), "utf8");
            const fc = fcQuelle;
            const ex = A.exportGlieder(A._buchGlieder(kt).rumpf, null);
            const FG = A._buchGlieder(fc).g;
            const baecker = ((/var BAKERS_BY_KIND = \{([^}]*)\}/.exec(fc) || [])[1] || "").split(",").map((s) => s.split(":")[1]).filter(Boolean).map((s) => s.trim()); // prettier-ignore
            const gg = new Set();
            for (const b of baecker) for (const g of A.giesserGlieder((k) => (FG.has(k) ? FG.get(k) : null), [b], ex, true).glieder) gg.add(g); // prettier-ignore
            const zeile = (A.KERN_TAUSCH.koerper.produkte || []).flatMap((p) => p.giesser || []);
            const HS = A.giesserGlieder(T, [...WO, ...zeile], ex);
            for (const g of HS.glieder) gg.add(g);
            if (baecker.length !== 2) f.push(`giesserGlieder: die Bäcker des Ofens (BAKERS_BY_KIND) ${baecker.join(", ")} — Soll bakeTierInstance, bakeMenschInstance`);
            if (!gg.has("leibBauAuf")) f.push(`giesserGlieder am echten Buch: leibBauAuf ${gg.has("leibBauAuf")} — der Bau des Leibs fehlt den Gießern (${gg.size} Glieder)`); // prettier-ignore
            if (gg.has("leibGehen")) f.push(`giesserGlieder am echten Buch: das Tempo (leibGehen) steht unter den Gießern (${gg.size} Glieder, Weg ${HS.weg("leibGehen").join(" → ") || "der Ofen"}) — jeder Tausch des Tempos gösse alle Leiber neu`); // prettier-ignore
            // der Bau des Leibs eines Kopfs (`_bewohnerLeibAn`): jedes Feld, das er liest, steht im Schlüssel oder am Ort (`BEWOHNER_LEIB_EINGANG`)
            const LE = A.BEWOHNER_LEIB_EINGANG;
            const liestB = new Set([...String(T("_bewohnerLeibAn") || "").matchAll(/\bb\.([A-Za-z_$][\w$]*)/g)].map((m) => m[1]));
            const ohne = LE ? [...liestB].filter((k) => !LE.schluessel.includes(k) && !LE.amOrt.includes(k)) : ["BEWOHNER_LEIB_EINGANG fehlt"];
            if (!liestB.size || ohne.length) f.push(`BEWOHNER_LEIB_EINGANG: der Bau des Leibs liest ${ohne.join(", ") || "nichts"} außerhalb von Schlüssel und Ort — ein Leib trüge still den alten Wert`); // prettier-ignore
            // DIE TIERE (umbau3 9.12., Schlange A3): der Gang ist kein Gießer — ein Tausch des Gangs lässt jedes Tier stehen, ein Tausch des
            // Baus gießt; jedes Gedächtnis am Leib eines Tiers steht in `TIER_LEIB_EINGANG.memo` (der Mutant ohne das Temperament ließe
            // nach dem Tausch des Verhaltens die alte Zahl stehen und fällt)
            const TE = A.TIER_LEIB_EINGANG;
            if (!TE || typeof A.tierLeibEingang !== "function" || typeof A.tierMemoOhneAbleitung !== "function") f.push("die Naht trägt TIER_LEIB_EINGANG/tierLeibEingang/tierMemoOhneAbleitung nicht — ein Tausch ließe die Zahlen der Tiere still alt"); // prettier-ignore
            else {
                const zeileT = manifest.find((c) => c.id === "tetrapoda");
                const tt = zeileT ? zeileT.scripts.map((d) => fs.readFileSync(path.join(root, d), "utf8")).join("\n") : "";
                const exT = A.exportGlieder(A._buchGlieder(tt).rumpf, null);
                const prodT = (A.KERN_TAUSCH.tetrapoda.produkte || []).find((p) => p.leser === "_tiereNeu");
                const gt = new Set();
                for (const b of baecker) for (const g of A.giesserGlieder((k) => (FG.has(k) ? FG.get(k) : null), [b], exT, true).glieder) gt.add(g); // prettier-ignore
                const HT = A.giesserGlieder(T, [...WO, ...((prodT && prodT.giesser) || [])], exT);
                for (const g of HT.glieder) gt.add(g);
                if (!prodT || !(prodT.giesser || []).includes("_buildCreatureGroup")) f.push("KERN_TAUSCH.tetrapoda _tiereNeu: der Gießer _buildCreatureGroup fehlt — jeder Tausch gösse jedes Tier neu");
                if (!gt.has("deriveTierParams")) f.push(`giesserGlieder am Buch der Tiere: deriveTierParams fehlt den Gießern (${gt.size} Glieder) — ein Tausch des Baus ließe die Gestalt alt`); // prettier-ignore
                for (const n of ["gangArt", "FURCHT_GESETZ", "HERDE_GESETZ"]) if (gt.has(n)) f.push(`giesserGlieder am Buch der Tiere: ${n} steht unter den Gießern (Weg ${HT.weg(n).join(" → ") || "der Ofen"}) — jeder Tausch des Gangs, der Furcht, der Herde gösse jedes Tier neu`); // prettier-ignore
                const kt = [...echt.values()].filter((t) => /(?:const|let) (?:ud|u) = (?:creature|cr|c)\.userData\b/.test(t)); // (die Glieder des Stamms am Leib eines Tiers — `ud`/`u` ist sein userData)
                const ohneM = A.tierMemoOhneAbleitung(kt, TE.memo);
                if (ohneM.length) f.push(`TIER_LEIB_EINGANG.memo: das Gedächtnis am Leib ${ohneM.join(", ")} fällt beim Tausch nicht — ein Tier trüge still die alte Zahl`); // prettier-ignore
                if (!A.tierMemoOhneAbleitung(kt, TE.memo.filter((k) => k !== "_temperament")).includes("_temperament")) f.push("tierMemoOhneAbleitung: der Mutant ohne _temperament fällt nicht — der Nerv sieht das Verhalten nicht"); // prettier-ignore
                const ud = { soul: "wolf", gussDials: { beinL: 1 }, _jungStufe: null, bodySize: 1.1, task: { name: "wander" } };
                const vorT = A.gliedFassungTausch("probeT", ["gangArt"]);
                const glT = (v) => ["deriveTierParams"].map((k) => [k, v ? vorT(k) : A.gliedFassung("probeT", k)]);
                if (A.ableitungsSchluessel(A.tierLeibEingang(ud), glT(true)) !== A.ableitungsSchluessel(A.tierLeibEingang({ ...ud, bodySize: 1.3, task: null }), glT(false))) f.push("tierLeibEingang: ein Tausch des Gangs, die Größe oder der Auftrag ändert den Schlüssel des Gusses — das Tier würde neu gegossen"); // prettier-ignore
                if (A.ableitungsSchluessel(A.tierLeibEingang(ud), glT(false)) === A.ableitungsSchluessel(A.tierLeibEingang({ ...ud, _jungStufe: 1 }), glT(false))) f.push("tierLeibEingang: eine andere Stufe des Alters trifft den Schlüssel nicht"); // prettier-ignore
                // DER SCHLÜSSEL DER VORLAGE (platz5 9.12., FUND 1b61c52e9f): er trägt die Fassung der Gießer, nie die des Buchs — ein Tausch des
                // Gangs lässt ihn stehen, ein Tausch des Baus oder ohne Liste hebt ihn; der Mutant mit dem Gang unter den Gießern fällt
                if (["giesserFassung", "gliedStand", "ofenSchluesselBruch"].some((k) => typeof A[k] !== "function")) f.push("die Naht trägt giesserFassung/gliedStand/ofenSchluesselBruch nicht — der Schlüssel der Vorlagen trüge das ganze Buch"); // prettier-ignore
                else {
                    const GZ = { glieder: ["deriveTierParams"] };
                    const gf = (g = GZ) => A.giesserFassung("probeG", g);
                    const [f0, s0] = [gf(), A.gliedStand("probeG")];
                    A.gliedFassungTausch("probeG", ["gangArt"]);
                    const [f1, s1] = [gf(), A.gliedStand("probeG")];
                    if (f0 !== "boot" || f1 !== f0) f.push(`giesserFassung: ein Tausch des Gangs hebt die Fassung der Gießer (${f0} → ${f1}) — kein stehendes Tier fände seine Vorlage`); // prettier-ignore
                    if (s1 === s0) f.push("gliedStand: ein Tausch des Gangs hebt den Stand nicht — der Satz der Fernen behielte die alten Posen");
                    A.gliedFassungTausch("probeG", []);
                    if (A.gliedStand("probeG") !== s1) f.push("gliedStand: ein Tausch ohne Glied (Kommentar) hebt den Stand — jeder Satz backte umsonst");
                    const mut = { glieder: ["deriveTierParams", "gangArt"] };
                    const m0 = gf(mut);
                    A.gliedFassungTausch("probeG", ["gangArt"]);
                    if (gf(mut) === m0) f.push("giesserFassung: der Mutant mit dem Gang unter den Gießern fällt nicht — der Selbsttest sieht die Glieder nicht");
                    if (gf() !== f0) f.push("giesserFassung: der zweite Tausch des Gangs hebt die Fassung der Gießer");
                    A.gliedFassungTausch("probeG", ["deriveTierParams"]);
                    const f2 = gf();
                    if (f2 === f0) f.push("giesserFassung: ein Tausch des Baus (deriveTierParams) trifft den Schlüssel der Vorlagen nicht — ein alter Guss läge unter dem neuen");
                    A.gliedFassungTausch("probeG", null);
                    if (gf() === f2) f.push("giesserFassung: ein Urteil ohne Liste hebt den Schlüssel der Vorlagen nicht");
                    if (!A.ofenSchluesselBruch("probeG", 0, "a", "b") || !A.ofenSchluesselBruch("probeG", 2, "a", "a")) f.push("NERV OFEN-SCHLÜSSEL: ein Sprung ohne Fall oder ein Fall ohne Sprung feuert nicht"); // prettier-ignore
                    if (A.ofenSchluesselBruch("probeG", 0, "a", "a") || A.ofenSchluesselBruch("probeG", 2, "a", "b")) f.push("NERV OFEN-SCHLÜSSEL: feuert ohne Bruch");
                    // am Stamm: der Stempel einer Art (`_ofenFassung`) nennt die Gießer ihres Buchs und des Buchs, das ihre Vorlagen fallen lässt
                    // (koerper, die Tier-Haut) — nie die Fassung des ganzen Buchs
                    const [fd, bv, tf] = [r._foundry, r._ofenBuchVon, A._fassungTafel()];
                    const tv = tf.get("tetrapoda");
                    try {
                        r._foundry = { stammbaum: { kerne: [{ kern: "tetrapoda", rezepte: ["wolf"] }] } };
                        r._ofenBuchVon = null;
                        const st0 = r._ofenFassung("wolf");
                        tf.set("tetrapoda", "probe-buch");
                        const st1 = r._ofenFassung("wolf");
                        if (st0 !== "koerper:giesser@boot+tetrapoda:giesser@boot" || st1 !== st0) f.push(`_ofenFassung(wolf): ${st0} → ${st1} nach einem Tausch des Buchs ohne Gießer — Soll koerper:giesser@boot+tetrapoda:giesser@boot, gleich`); // prettier-ignore
                    } finally {
                        [r._foundry, r._ofenBuchVon] = [fd, bv];
                        if (tv == null) tf.delete("tetrapoda");
                        else tf.set("tetrapoda", tv);
                    }
                }
            }
        }
    }
    const gleich = (a, b, soll, was) => (A._codeKern(a) === A._codeKern(b)) === soll || f.push(`_codeKern: ${was}`);
    gleich("f() {\n    // alt\n    return 1; // x\n}", "f() {\n    // neu, zwei Zeilen\n    // lang\n    return 1;\n}", true, "nur Kommentar und Umbruch trennt sie — derselbe Code");
    gleich("f() { return 1; }", "f() { return 2; }", false, "eine Zahl ändert den Code");
    gleich('f() { return "a // b"; }', 'f() { return "a // c"; }', false, "ein // in einer Zeichenkette ist kein Kommentar");
    gleich("f(s) { return s.replace(/\\/\\/x/g, 1); }", "f(s) { return s.replace(/\\/\\/y/g, 1); }", false, "ein regulärer Ausdruck mit // bleibt");
    gleich("f(a) { return `${a /* c */}x`; }", "f(a) { return `${a}x`; }", true, "ein Kommentar in ${…} einer Schablone fällt");
    gleich("f(a) { return `${a}//x`; }", "f(a) { return `${a}//y`; }", false, "ein // in einer Schablone bleibt");
    gleich("f(a) {\n    return a\n    (b);\n}", "f(a) {\n    return a (b);\n}", false, "ein Zeilenwechsel bleibt ein Zeichen (ASI)");
    r.state.farWater = { isObject3D: true };
    const w1 = r._bauerWarum("x() { this.state.farWater = null; }").join();
    const w2 = r._bauerWarum("x() { this.state.farWater = m; }").join();
    if (w1 !== "" || w2 !== "state.farWater") f.push(`_bauerWarum: Leeren ${JSON.stringify(w1)} (Soll ""), Setzen ${JSON.stringify(w2)} (Soll "state.farWater")`); // prettier-ignore
    delete r.state.farWater;
    // takt 9: der Knoten aus dem TSL des Eingangs baut (`_wegeBodenFarbe(_T, …)`), ein Kommentar, der ihn nennt, nie
    const w3 = r._bauerWarum("x(_T) { return _T.vec3(1, 2, 3); }").join();
    const w4 = r._bauerWarum("x() {\n    // T.vec3( und this.state.farWater = m\n    return 1;\n}").join();
    if (w3 !== "baut" || w4 !== "") f.push(`_bauerWarum: TSL am Eingang ${JSON.stringify(w3)} (Soll "baut"), Kommentar ${JSON.stringify(w4)} (Soll "")`); // prettier-ignore
    // die Seite wie nach init: die Felder, die der Konstruktor schrieb; die Szene leer
    r._seite = { felder: new Set(Object.keys(r)), zustand: [], szene: new Set() };
    const H = r._stammHerkunft();
    const regel = (k, H2 = H) => r._bauerFaden(k, H2);
    // DIE BAUER DES BRIEFS VOM 7.12. (werk24; das Tür-Log 4496 nannte sie 5.–6.12. elfmal „geänderte Bauer ohne Faden“): je Buch eine
    // geänderte Zeile im Bauer, das Urteil vor der Landung (`stammKopfUrteil`, dieselbe Regel wie die Seite) tauscht heiß — der Satz der
    // Uniformen, den sein Bauer faul legt, folgt am Ort; der Faden beim Namen trägt Feld und Stoff
    {
        const buch = (d) => ausDatei(path.join(root, d));
        const faelle = [
            ["stamm/stoff-material.js", "_ensureAtmoUniforms", "this.state.atmoUniforms = {", "this.state.atmoUniforms = {\n            probeWerk24: TSL.uniform(0),"],
            ["stamm/bild-himmel.js", "_ensureSeasonUniforms", "this.state.seasonUniforms = {", "this.state.seasonUniforms = {\n            probeWerk24: TSL.uniform(0),"],
            ["stamm/bild-himmel.js", "_buildStarField", "_buildStarField() {", "_buildStarField() {\n        const probeWerk24 = new THREE.BufferGeometry();"],
        ]; // prettier-ignore
        for (const [d, k, a, b] of faelle) {
            const alt = buch(d);
            if (!alt.includes(a)) {
                f.push(`die Probe der Bauer liest ${d} nicht mehr („${a}“ fehlt) — der Fall ${k} misst nichts`);
                continue;
            }
            const u = stammKopfUrteil([{ datei: d, alt, neu: alt.replace(a, b) }], K).find((x) => x.bauer === k);
            if (!u || u.grund) f.push(`${k} (${d}): eine geänderte Zeile im Bauer tauscht heiß, nicht ${JSON.stringify(u || "kein Urteil").slice(0, 200)}`); // prettier-ignore
        }
        // DER EINSTIEG UND DER ABSCHIED (werk24; Koordinator 7.12.: „baue den Faden für init und _weltAbschied“): eine stille Zeile im
        // Einstieg (die Wache des Boots, wie 22209a1a sie strich) tauscht heiß, der Abschied kommt mit der Ankunft am Ort — und die
        // Mutanten an stehenden Gliedern bleiben laut: ein Feld der Tasten, ein Haken der Szene (wie da5229ec ihn tauschte)
        const ein = "async init() {";
        const ab0 = r._bauerFaden("_weltAbschied", H);
        if (!ab0.amOrt) f.push(`_weltAbschied: allein die Ankunft am Ort ruft ihn, sein Faden ist sie — nicht ${JSON.stringify(ab0).slice(0, 200)}`);
        const zwei = [
            ["stamm/dirigent-ankunft.js", "init", ein, `${ein}\n        const probeWache = setTimeout(() => {\n            if (!this.state.rendererReady) this.log("probe", "WARN");\n        }, 25000);`, "träge"],
            ["stamm/dirigent-ankunft.js", "init", "this.state.padBelegung = this._loadKeybindings(true);", "this.state.padBelegung = this._loadKeybindings(true);\n        this.state.keybindings.probe = 1;", "lädt neu"],
            ["stamm/dirigent-ankunft.js", "init", "this.state.scene = scene;", "this.state.scene = scene;\n        scene.onBeforeRender = null;", "lädt neu"],
        ]; // prettier-ignore
        for (const [d, k, a, b, soll] of zwei) {
            const alt = buch(d);
            if (!alt.includes(a)) {
                f.push(`die Probe des Einstiegs liest ${d} nicht mehr („${a}“ fehlt) — der Fall ${k} misst nichts`);
                continue;
            }
            const u = stammKopfUrteil([{ datei: d, alt, neu: alt.replace(a, b) }], K).find((x) => x.bauer === k);
            if (!u || u.urteil !== soll) f.push(`${k} (${d}) ${soll === "lädt neu" ? "an einem stehenden Glied" : "mit stiller Zeile"}: Soll „${soll}“, Ist ${JSON.stringify(u || "kein Urteil").slice(0, 200)}`); // prettier-ignore
        }
    }
    for (const k of ["_kammKroneMesh", "_kammKroneTakt", "_rauchZeichnen"]) {
        const u = regel(k);
        if (!u.amOrt) f.push(`${k}: ein Bauer der Welt nimmt die Ankunft am Ort, nicht ${JSON.stringify(u)}`);
    }
    for (const [k, glied] of [["_windUniformsEnsure", "state.windUniforms"], ["_weltNaht", "r._weltNahtKnoten"]]) {
        const u = regel(k);
        if (!u.grund || !u.grund.includes(glied)) f.push(`${k}: ein Bauer der Seite lädt laut beim Namen ${glied}, nicht ${JSON.stringify(u)}`); // prettier-ignore
    }
    // takt 9: derselbe Bauer der Seite, wenn sein Glied ein Satz der Uniformen ist, folgt am Ort (`_satzFolgt`) — nie laut neu
    const wu = r.state.windUniforms;
    r.state.windUniforms = require("vm").runInContext("({ staerke: { isUniformNode: true, value: 1 } })", K.ctx); // ein Objekt der Seite
    const us = regel("_windUniformsEnsure");
    if (!us.satz || us.satz.join() !== "state.windUniforms") f.push(`_windUniformsEnsure: ein Satz der Uniformen folgt am Ort, nicht ${JSON.stringify(us)}`); // prettier-ignore
    r.state.windUniforms = wu;
    const blind = { ...H, greift: (m) => ({ seite: [], welt: H.greift(m).welt.concat(H.greift(m).seite) }) };
    if (!regel("_windUniformsEnsure", blind).amOrt) f.push("die Mutante, die die Seite nicht fragt, besteht nicht — die Probe trägt sie nicht");
    // DER BAUER, DER SICH SELBST ERSETZT (fluss 42; 6.12. 22:21 lud bild-himmel.js jede Welt kalt): `_buildStarField` greift zwei Glieder
    // der Seite und setzt beide ganz — er baut am Ort neu, nie laut; `_windUniformsEnsure` reicht seinen Wert, er bleibt laut (oben)
    if (typeof r._bauerNeuBau !== "function" || typeof r._bauerTraege !== "function") f.push("die Naht trägt `_bauerNeuBau`/`_bauerTraege` nicht — jeder Bauer der Seite lädt die Welt neu");
    else {
        const sf = regel("_buildStarField");
        // … seit dem Kosmos trägt ihn sein Faden beim Namen (`STAMM_FAEDEN._buildStarField` → `_kosmosFaden`, studio1 7.12.) — beides tauscht
        if (sf.faden !== "_kosmosFaden" && (!sf.neuBau || sf.neuBau.slice().sort().join() !== "state.starField,state.starFieldUniforms")) f.push(`_buildStarField: ein Bauer, der seine Glieder der Seite ganz ersetzt, baut am Ort neu, nicht ${JSON.stringify(sf)}`); // prettier-ignore
        // der Neubau gibt das Alte frei (aus dem Elter, Geometrie und Stoff, die das Neue nicht trägt); ein Wurf stellt das Alte zurück
        const spur = [];
        const stueck = (n) => ({ n, dispose: () => spur.push("dispose " + n) });
        const netz = (n, g, m) => ({ isObject3D: true, geometry: g, material: m, parent: { remove: () => spur.push("raus " + n) }, traverse(fn) { fn(this); } }); // prettier-ignore
        const geteilt = stueck("stoff");
        r.state.probeNetz = netz("alt", stueck("geo-alt"), geteilt);
        r._probeBau = function () { this.state.probeNetz = netz("neu", stueck("geo-neu"), geteilt); }; // prettier-ignore
        const z = r._bauerNeuBau("_probeBau", ["state.probeNetz"]);
        if (spur.join() !== "raus alt,dispose geo-alt" || !/neu gebaut am Ort .*1 alte Stücke frei/.test(z)) f.push(`_bauerNeuBau: ${spur.join()} · ${z} (Soll: das alte Netz raus, nur seine eigene Geometrie frei, der geteilte Stoff bleibt)`); // prettier-ignore
        const alt = r.state.probeNetz;
        r._probeBau = function () { this.state.probeNetz = null; throw new Error("bricht"); }; // prettier-ignore
        let warf = null;
        try { r._bauerNeuBau("_probeBau", ["state.probeNetz"]); } catch (e) { warf = e.message; } // prettier-ignore
        if (warf !== "bricht" || r.state.probeNetz !== alt) f.push(`_bauerNeuBau: ein Bau, der wirft, stellt das Alte zurück und steigt (${warf})`);
        delete r.state.probeNetz;
        delete r._probeBau;
        // DIE TRÄGE ÄNDERUNG (6.12. 22:11, 06e6bbb3: `init` bekam nur `this._ladeMarke("…")`): sie baut nichts, eine Zahl oder ein neues Netz schon
        const init = String(r.init);
        const ohne = init.replace(/\n\s*(?:if \([^()\n]*\) )?this\._ladeMarke\("\w+"\);[^\n]*/g, "");
        const mit = init.replace(/(async init\(\) \{)/, '$1\n        this._ladeMarke("probe");');
        const tr = [r._bauerTraege(init, ohne), r._bauerTraege(mit, init), r._bauerTraege(init.replace(/(async init\(\) \{)/, "$1\n        this.state.probe = new THREE.Mesh();"), init), r._bauerTraege(mit.replace('"probe"', '"probe2"'), mit.replace(/(async init\(\) \{)/, "$1\n        const x = 1;"))]; // prettier-ignore
        if (tr.join() !== "true,true,false,false") f.push(`_bauerTraege: ${tr.join()} (Soll true,true,false,false — Marken-Rufe bauen nichts, ein neues Netz und eine neue Zeile schon)`); // prettier-ignore
        // DIE KETTE HAT IHRE GRENZE IM GRAPHEN (fluss 45; 6.12. 23:57 lud f7d8f590 jede Welt kalt: „_foundryTreeMaterial … _bestandWild:
        // die Kette der Rufer reicht über 8 Glieder“): mit den Merkern der Welt (die Stoffe der Foundry, die Satz-Stoffe — an der Welt
        // Verzeichnisse von Gebautem) steigt sie ohne Zahl bis an ihre Grenzen und kommt am Ort an; der Zähler der Klasse
        // (`AnazhRealm._ofenTakt`) greift nichts, der Rückruf des Leerlaufs (`_gliederVorratTick`) gibt `_gliederBestellen` nichts
        // … das Urteil des Bauers über `stammKopfUrteil` (die Gefäße der Welt leer; `lande` liest es seit tuer3 nicht mehr, dort urteilt die
        // Seite im Tausch gegen die Linie): f7d8f590 kommt am Ort an
        const fs7 = (ref) => gitRuf("show", `${ref}:stamm/studio-stoff.js`).stdout;
        const ku = fs7("f7d8f590") ? stammKopfUrteil([{ datei: "stamm/studio-stoff.js", alt: fs7("f7d8f590^"), neu: fs7("f7d8f590") }], K) : []; // prettier-ignore
        const ft = ku.find((x) => x.bauer === "_foundryTreeMaterial");
        // … heiß heißt: kein Grund zum Neu-Laden — seit `_foundryTreeMaterial` einen Faden beim Namen trägt (`STAMM_FAEDEN`), sagt die Regel
        // „Faden“ statt „die Welt am Ort“; beides tauscht (werk19: der Fall stand 7.12. an jedem Nerv rot, die Klasse war gewachsen, nicht kaputt)
        if (!ft || ft.grund || !["die Welt am Ort", "Faden", "baut am Ort neu", "Satz am Ort", "träge"].includes(ft.urteil)) f.push(`f7d8f590 (_foundryTreeMaterial): das Urteil vor der Landung tauscht heiß, nicht ${JSON.stringify(ft || ku).slice(0, 200)}`); // prettier-ignore
        const kl = H.greift("_ofenVorlage").seite.filter((n) => /^A\._ofenTakt$|AnazhRealm\.\*/.test(n));
        if (kl.length) f.push(`_ofenVorlage: der Zähler der Klasse greift die Seite (${kl.join(", ")}) — ein Wert trägt kein Erzeugnis`);
        if (H.fluss("_gliederBestellen", "_gliederVorratTick") !== "verwirft") f.push(`der Rückruf des Leerlaufs reicht seinen Wert weiter: fluss(_gliederBestellen, _gliederVorratTick) = ${H.fluss("_gliederBestellen", "_gliederVorratTick")} (Soll verwirft)`); // prettier-ignore
    }
    // DIE KREATUR TAUSCHT AM ORT (gtx-kreatur-tausch, die Tiere von takt 3 `_tiereNeu`): kein Glied eines Buchs stamm/kreatur-*.js greift
    // ein Glied der Seite — die Symphonie schweigt über ihre eigene Naht (`_symphonieStill`, klang.js), der Gau-Faden wohnt neben dem
    // Planet-Faden (`_gauFrage`, gelaende-chunks.js). Bis hier griffen `spawnCreatures` und `_wesenKehrenWieder` `state.symphony`, und
    // jeder Tausch eines kreatur-Buchs mit geänderter Geburt lud laut neu („spawnCreatures greift state.symphony“); die Geburt, die
    // Wiederkehr und das Abräumen leitet jetzt ihr Leser am Ort ab. Die Mutante: die Wiederkehr greift die Symphonie wieder selbst
    const kreatur = (teile || stammLib.teileVon(root)).filter((t) => /^stamm\/kreatur-[\w-]+\.js$/.test(t.pfad));
    // die Methoden je Buch am AST (Klinge 4: `stammLib.glieder`, nie ein Kopf-Muster)
    const methoden = kreatur.map((t) => ({ t, gl: stammLib.glieder(t.text).filter((g) => g.art === "method" && !g.statisch) }));
    const kreaturGriffe = (w, H2) =>
        methoden.flatMap(({ t, gl }) =>
            [...new Set(gl.map((g) => g.name))]
                .filter((k) => typeof w[k] === "function")
                .flatMap((k) => (H2.greift(k).seite.length ? [`${t.pfad} ${k} greift ${H2.greift(k).seite.join(", ")}`] : []))
        );
    if (!kreatur.length) f.push("die Linse der Kreatur liest kein Buch stamm/kreatur-*.js — blind");
    for (const x of kreaturGriffe(r, H)) f.push(`die Kreatur tauscht nicht am Ort: ${x} — die Seite trägt es über jede Ankunft, der Tausch lädt laut neu (ein Glied der Seite fragt man über seine Naht: \`_symphonieStill\`)`); // prettier-ignore
    for (const k of ["spawnCreatureAt", "_restoreCreatureFromSnapshot", "_wesenKehrenWieder", "clearCreatures"]) {
        const u = regel(k);
        if (u.faden !== "_tiereNeu") f.push(`${k}: die Tiere kehren nicht über ihren Leser wieder (\`_tiereNeu\`), sondern ${JSON.stringify(u).slice(0, 160)}`); // prettier-ignore
    }
    const mut = Object.create(r);
    // die Mutante aus dem Glied des Buchs (sein Knoten im AST: Parameter und Rumpf), am Anfang des Rumpfs der Griff von früher
    const wk = methoden.flatMap(({ t, gl }) => gl.filter((g) => g.name === "_wesenKehrenWieder").map((g) => ({ t, f: g.knoten.value })))[0]; // prettier-ignore
    const wkQuelle = wk ? `(function (${wk.f.params.map((x) => wk.t.text.slice(x.start, x.end)).join(", ")}) { const symM = this.state.symphony; const vorM = symM && symM.enabled; if (symM) symM.enabled = vorM; ${wk.t.text.slice(wk.f.body.start + 1, wk.f.body.end)})` : "(function () {})"; // prettier-ignore
    mut._wesenKehrenWieder = require("vm").runInContext(wkQuelle, K.ctx);
    const mutTaeter = kreaturGriffe(mut, mut._stammHerkunft()).join(" · ");
    if (!/_wesenKehrenWieder greift state\.symphony/.test(mutTaeter)) f.push(`die Mutante (die Wiederkehr schaltet die Symphonie selbst) steht nicht beim Namen ROT: „${mutTaeter}“`); // prettier-ignore
    // DIE SYMPHONIE SCHWEIGT BEIM MASSEN-SPAWN (die Wirkung bleibt): jede Wiederkehr eines Stands (`spawnCreatures` mit Stash,
    // `_wesenKehrenWieder`) und jeder Wurf eines Bestands (`_kreaturWurf`) ruft seine Leiber bei stummer Symphonie, danach steht sie
    // wieder — auch wenn ein Leib wirft
    const sym = Object.create(r);
    const still = [];
    sym.state = Object.assign(Object.create(r.state), { symphony: { enabled: true }, creatureEmotions: [] });
    const leib = () => (still.push(sym.state.symphony.enabled === false), { userData: { bodySize: 1 }, position: { x: 0, z: 0 } });
    Object.assign(sym, { clearCreatures() {}, log() {}, _uiDirty() {}, _renderTaskStatusUI() {}, _kreaturVerbinden() {} });
    Object.assign(sym, { _restoreCreatureFromSnapshot: () => leib(), _bestandLeib: () => leib(), _syncBauen: (w, g) => g() });
    Object.assign(sym, { _bestandBs: () => 1, _bestandErscheint: () => true, _kreaturRaum: () => 1, getTerrainHeightAt: () => 0 });
    Object.assign(sym, { _bodenKlasseAt: () => 0, _kreaturGrundFrei: () => true });
    let wirft = false;
    try {
        sym.state._pendingCreatureSnapshots = [{}, {}, {}];
        sym.spawnCreatures();
        sym.state._pendingCreatureSnapshots = [{}, {}];
        sym._wesenKehrenWieder({ wiederkehr: [], verband: null }, null);
        sym._kreaturWurf({ x: 0, z: 0 }, null, "happy", () => 0.5, 4, [{ soul: "wolf" }, { soul: "wolf" }, { soul: "wolf" }]);
        sym._symphonieStill(() => {
            throw new Error("Leib");
        });
    } catch (e) {
        if (e.message === "Leib") wirft = sym.state.symphony.enabled === true;
        else f.push(`die Probe der stillen Symphonie bricht: ${String(e.message).slice(0, 160)}`);
    }
    if (still.length !== 8 || !still.every(Boolean) || sym.state.symphony.enabled !== true || !wirft)
        f.push(`die Symphonie schweigt beim Massen-Spawn nicht: ${still.filter(Boolean).length} von ${still.length} Leibern still (Soll 8 von 8), danach an ${sym.state.symphony.enabled}, nach einem Wurf an ${wirft}`); // prettier-ignore
    const ohneSeite = Object.create(r);
    ohneSeite._seite = undefined;
    const u0 = ohneSeite._bauerFaden("_kammKroneMesh", ohneSeite._stammHerkunft());
    if (!u0.grund) f.push("ohne `_seite` (die Seite stand nie) gehört alles der Seite — die Regel nahm die Ankunft: " + JSON.stringify(u0)); // prettier-ignore
    // DER BEWEIS AM NAMENSRAUM (fluss 22, `_nsFaehrt`): die Seite fährt den alten Rumpf von `a` — ROT, auch wenn der getragene Text
    // falsch der neue ist (der Fall samen 7ebc674f); ein Kommentar ist keine alte Fassung; die weitergereichte fremde Funktion zählt nie
    if (typeof A._nsFaehrt !== "function") return f.concat("die Naht trägt den Beweis am Namensraum nicht (`_nsFaehrt`)");
    const buch = (a) => `var __xCore = (function () {\n    function a(s) {\n        ${a}\n    }\n    function b() {\n        return 2;\n    }\n    return Object.freeze({ a, b, c: globalThis.__fremd });\n})();`; // prettier-ignore
    const [altT, neuT, komT] = [buch("return s + 1;"), buch("return s + 2;"), buch("// nur ein Wort\n        return s + 1;")];
    const ns = require("vm").runInContext(`globalThis.__fremd = function flurPlan() { return 9; }; ${altT}; __xCore`, K.ctx);
    const nf = (t, g) => A._nsFaehrt(ns, t, g).alt.join(",");
    if (nf(neuT, altT) !== "a") f.push(`_nsFaehrt: die Seite fährt a alt — Soll „a“, Ist „${nf(neuT, altT)}“`);
    if (nf(neuT, neuT) !== "a") f.push(`_nsFaehrt: mit falschem getragenem Text (= neu) bleibt a alt — Ist „${nf(neuT, neuT)}“`);
    if (nf(komT, altT) !== "") f.push(`_nsFaehrt: ein Kommentar ist keine alte Fassung — Ist „${nf(komT, altT)}“`);
    if (nf(altT, altT) !== "" || A._nsFaehrt(ns, altT, altT).n !== 2) f.push("_nsFaehrt: die getragene Fassung fährt a und b (2 geprüft), die fremde c zählt nie"); // prettier-ignore
    // DER FADEN URTEILT MIT DERSELBEN REGEL (fluss 23, voxel-worker `kern-neu` → `_quellenFahren`): die Quellen, die ein Faden
    // schickt, der das alte Buch fährt, sind ROT; die eines Fadens am neuen Text GRÜN
    if (typeof A._quellenFahren !== "function" || typeof A._nsQuellen !== "function") return f.concat("die Naht trägt das Urteil der Fäden nicht (`_quellenFahren`, `_nsQuellen`)"); // prettier-ignore
    const qAlt = A._nsQuellen(ns);
    if (A._quellenFahren(qAlt, neuT, altT).alt.join() !== "a") f.push("_quellenFahren: ein Faden am alten Text fährt a alt — nicht erkannt");
    const nsNeu = require("vm").runInContext(`${neuT}; __xCore`, K.ctx);
    if (A._quellenFahren(A._nsQuellen(nsNeu), neuT, altT).alt.length) f.push("_quellenFahren: ein Faden am neuen Text steht ROT");
    // DER RUF ZUR RUFZEIT (Koordinator 7.12., fernost: `_kernBuchUrteil`): eine Familie wie phyto-wetter (IIFE, Export
    // `Object.assign(N, {`) und ihr Kern wie phyto-core (`const {` … `} = N`, `root.__xCore = {`). Ein neuer Export und der Code-Wechsel
    // einer exportierten Funktion sind Ruf (die Funktion mit Halter-Frage), ein neuer Satz im Rumpf, ein Wert, der ein geändertes
    // Glied liest, und eine Liste in EINER Zeile bleiben Ankunft
    if (typeof A._kernBuchUrteil !== "function" || typeof A._rumpfListen !== "function") return f.concat("die Naht trägt den Ruf zur Rufzeit nicht (`_kernBuchUrteil`, `_rumpfListen`)"); // prettier-ignore
    const fam = ({ teil = "x + 1", tafel = "1", form = false, satz = "", liste = null } = {}) =>
        "(function (root) {\n    const N = root.__xNaht || (root.__xNaht = { binde: [] });\n" +
        `    function teil(x) {\n        return ${teil};\n    }\n    function rufe(x) {\n        return teil(x) * 2;\n    }\n    var TAFEL = { k: ${tafel} };\n` + // prettier-ignore
        (form ? "    function form(M) {\n        return M;\n    }\n" : "") +
        satz +
        (liste || `    Object.assign(N, {\n        rufe,\n        TAFEL,\n${form ? "        form,\n" : ""}    });\n`) +
        "})(this);\n";
    const kern = (form) => `(function (root) {\n    const N = root.__xNaht;\n    const {\n        rufe,\n${form ? "        form,\n" : ""}    } = N;\n    root.__xCore = {\n        rufe: rufe,\n${form ? "        form: form,\n" : ""}    };\n})(this);\n`; // prettier-ignore
    const ku = (a, n) => A._kernBuchUrteil("x.js", a, n);
    const sag = (u) => `welt [${u.welt.join(" | ")}] · ruf [${[...u.ruf].join(",")}] · halt [${[...u.rufHalt].join(",")}]`;
    const rufA = ku(fam(), fam({ teil: "x + 2", form: true }));
    if (rufA.welt.length || [...rufA.ruf].sort().join() !== "form,rufe" || [...rufA.rufHalt].join() !== "rufe") f.push(`Ruf: neuer Export form und neuer Code unter rufe sind Ruf ohne Ankunft (rufe mit Halter-Frage) — ${sag(rufA)}`); // prettier-ignore
    const rufK = ku(kern(false), kern(true));
    if (rufK.welt.length || [...rufK.ruf].join() !== "form" || rufK.rufHalt.size) f.push(`Ruf: der Kern liest und exportiert einen neuen Namen ohne Ankunft — ${sag(rufK)}`); // prettier-ignore
    const satzB = ku(fam(), fam({ form: true, satz: "    N.zahl = 3;\n" }));
    if (!satzB.welt.some((w) => /der Rumpf \(Kopf, Anweisungen, Export\)/.test(w))) f.push(`Gegenfall: ein neuer Satz im Rumpf (N.zahl = 3) bleibt Ankunft — ${sag(satzB)}`); // prettier-ignore
    const wertC = ku(fam(), fam({ teil: "x + 2", tafel: "teil(1)" }));
    if (!wertC.welt.some((w) => /^TAFEL \(der Rumpf liest es\)/.test(w))) f.push(`Gegenfall: ein Wert, der ein geändertes Glied liest (TAFEL = { k: teil(1) }), bleibt Ankunft — ${sag(wertC)}`); // prettier-ignore
    const zeileD = ku(fam(), fam({ form: true, liste: "    Object.assign(N, { rufe, TAFEL, form });\n" }));
    if (!zeileD.welt.some((w) => /der Rumpf/.test(w))) f.push(`Gegenfall: eine Liste in EINER Zeile bleibt Rumpf — ${sag(zeileD)}`);
    const gleichE = ku(fam(), fam());
    if (gleichE.welt.length || gleichE.ruf.size) f.push(`Ruf: ein gleicher Text ist weder Ankunft noch Ruf — ${sag(gleichE)}`);
    // DIE ZEILE EINER TAFEL (A72): am echten LOD_AUGE — eine neue Zeile, die kein Leser wählt, ist Ruf; die Zeile, die er wählt, bleibt Ankunft mit Namen
    const fc = fcQuelle;
    const anker = fc.match(/\n( +)denkmal: \[[^\]\n]*\],\n/);
    if (!anker) f.push("Tafel-Zeile: foundry-core.js trägt die Zeile `denkmal:` in LOD_AUGE.fehler.ausstattung nicht mehr — der Fall braucht einen neuen Anker"); // prettier-ignore
    else {
        const zeileF = ku(fc, fc.replace(anker[0], `${anker[0]}${anker[1]}probeA72: [0.05],\n`));
        if (zeileF.welt.length || !zeileF.ruf.has("LOD_AUGE")) f.push(`Tafel-Zeile: eine neue Zeile in LOD_AUGE.fehler.ausstattung ist Ruf, keine Ankunft — ${sag(zeileF)}`); // prettier-ignore
        const wegJ = ku(fc.replace(anker[0], `${anker[0]}${anker[1]}probeA72: [0.05],\n`), fc); // der Rückweg der Probe: die Zeile fällt
        if (wegJ.welt.length || !wegJ.ruf.has("LOD_AUGE")) f.push(`Tafel-Zeile: eine Zeile, die kein Leser wählt, fällt als Ruf, keine Ankunft — ${sag(wegJ)}`); // prettier-ignore
        const baumG = ku(fc, fc.replace('tree: je({ "*": [0.001421,', 'tree: je({ "*": [0.0015,'));
        if (!baumG.welt.some((w) => /Zeile fehler\.tree/.test(w))) f.push(`Tafel-Zeile: die Zeile fehler.tree, die der Baum liest, bleibt Ankunft mit ihrem Namen — ${sag(baumG)}`); // prettier-ignore
        const zweifelI = ku(fc, fc.replace(anker[0], `${anker[0]}${anker[1]}probeA72: [0.05],\n`).replace('return LOD_AUGE.detail(LOD_AUGE.tafel(), "tree", stufe);', 'if (stufe > 9) return LOD_AUGE.detail(LOD_AUGE.tafel(), art, stufe);\n    return LOD_AUGE.detail(LOD_AUGE.tafel(), "tree", stufe);')); // prettier-ignore
        if (!zweifelI.welt.length) f.push(`Tafel-Zeile: ein Leser, der die Tafel einmal mit einer Variablen greift, bleibt Ankunft (im Zweifel) — ${sag(zweifelI)}`); // prettier-ignore
        const kopfH = ku(fc, fc.replace("var LOD_AUGE = (function () {", "var LOD_AUGE = (function () {\n    var probeA72 = 1;"));
        if (!kopfH.welt.length) f.push(`Tafel-Zeile: eine Zeile, die kein Eintrag ist, bleibt Ankunft — ${sag(kopfH)}`);
    }
    // DER WERT IM NAMENSRAUM (B19): eine Farbe der Boden-Palette bindet der Rumpf nur an __terrainCore, die Seite liest sie nur im
    // Gedächtnis BODEN_FARBE (daten.js) — Ruf mit dem Leser _bodenNeu; jede freie Nennung bleibt Ankunft, der Nerv feuert am alten Wert
    const palette = fc.replace(/(\n +mead: )0x[0-9a-f]{6},/, "$10x2f6355,");
    const paletteK = palette === fc ? null : ku(fc, palette);
    if (!paletteK) f.push("Namensraum-Wert: foundry-core.js trägt die Zeile `mead:` in PORTAL_GROUND nicht mehr — der Fall braucht einen neuen Anker"); // prettier-ignore
    else {
        const [[k, felder] = []] = paletteK.nsWert || [];
        if (paletteK.welt.length || !k || String(felder) !== "mead") f.push(`Namensraum-Wert: eine Farbe der Boden-Palette, die nur der Namensraum bindet, fragt die Seite mit ihrem Feld mead — ${sag(paletteK)} · nsWert [${paletteK.nsWert}]`); // prettier-ignore
        // die Gestalt der Seite als Probe (die Seite selbst liest das Urteil zur Laufzeit): der Getter BODEN_FARBE wie in daten.js
        const dt = `class D {\n    static get BODEN_FARBE() {\n        const h = _gemerkt("BODEN_FARBE");\n        if (h) return h;\n        const P = globalThis.__terrainCore.${k};\n        return _merke("BODEN_FARBE", [P.mead]);\n    }\n}\n`; // prettier-ignore
        const G = k ? A._seiteGemerkt([dt], k, felder) : null;
        // der Leser, der nur ein anderes Feld greift (das Studio des Geländes liest `schnee` beim Start seines Fadens), ist unberührt
        const st = `function start() {\n    const P = globalThis.__terrainCore.${k};\n    return P.schnee;\n}\n`;
        const [Gm, Gs] = k ? [A._seiteGemerkt([st], k, ["mead"]), A._seiteGemerkt([st], k, ["schnee"])] : [];
        if (Gm && (Gm.frei.length || !Gs.frei.length)) f.push(`Namensraum-Wert: ein Leser des Felds schnee ist frei nur, wenn schnee sich ändert — mead ${JSON.stringify(Gm)} · schnee ${JSON.stringify(Gs)}`); // prettier-ignore
        if (G && (G.frei.length || G.gemerkt.join() !== "BODEN_FARBE")) f.push(`Namensraum-Wert: daten.js liest ${k} nur im Gedächtnis BODEN_FARBE — ${JSON.stringify(G)}`); // prettier-ignore
        const Gf = k ? A._seiteGemerkt([dt, `function x() {\n    return globalThis.__terrainCore.${k}.mead;\n}\n`], k) : null;
        if (Gf && !Gf.frei.length) f.push(`Namensraum-Wert: eine freie Nennung außerhalb eines Gedächtnisses bleibt Ankunft — ${JSON.stringify(Gf)}`); // prettier-ignore
        const Gk = k ? A._seiteGemerkt([`// ${k} im Kommentar\n/* ${k} */\nvar s = "${k}";\n`], k) : null;
        if (Gk && Gk.frei.length > 1) f.push(`Namensraum-Wert: ein Kommentar ist keine Nennung — ${JSON.stringify(Gk)}`);
    }
    const baumN = ku(fc, fc.replace('tree: je({ "*": [0.001421,', 'tree: je({ "*": [0.0015,'));
    if (!baumN.welt.length) f.push(`Namensraum-Wert: ein Rezept, das der Rumpf liest, bleibt Ankunft — ${sag(baumN)}`);
    const gN = { name: "BODEN_FARBE", leser: "_bodenNeu" };
    if (A.gemerktFolgtBruch(gN, {}, {}, { _bodenNeu() {} }) !== null) f.push("Nerv des Gedächtnisses: ein neuer Wert mit Leser ist still");
    if (!A.gemerktFolgtBruch(gN, gN, gN, { _bodenNeu() {} })) f.push("Nerv des Gedächtnisses: derselbe Wert nach dem Leser feuert");
    if (!A.gemerktFolgtBruch(gN, {}, {}, {})) f.push("Nerv des Gedächtnisses: ein fehlender Leser feuert");
    // (platz8 A134) DER ZUG IST ATOMAR (Zug 49dd8d46ee: der Leser des Glieds gelaende las das alte stoff-material): bei offenem Zug
    // liest der Leser eines Glieds erst nach dem letzten Glied, und dann den neuen Stand; Mutante „leser zwischen den gliedern“
    if (typeof r.zugOeffnen !== "function") f.push("Zug atomar: die Klasse öffnet keinen Zug (zugOeffnen fehlt) — jeder Leser liest im Glied");
    else {
        const zug = (mutante) => {
            const w = Object.create(r);
            let stoff = "alt";
            let gesehen = null;
            w.zugOeffnen(mutante);
            w._zugLeserOderJetzt("gelaende", () => (gesehen = stoff));
            const imZug = gesehen;
            stoff = "neu";
            const Z = w._zugNehmen();
            if (Z) A._zugLesen(Z.glieder);
            return { imZug, nach: gesehen, offen: !!w._zugLeser };
        };
        const ja = zug(null);
        if (ja.imZug !== null || ja.nach !== "neu" || ja.offen)
            f.push(`Zug atomar: der Leser eines Glieds las im Zug „${ja.imZug}“, danach „${ja.nach}“ (Soll: nichts, dann „neu“)`); // prettier-ignore
        if (zug("leser zwischen den gliedern").imZug !== "alt")
            f.push("Zug atomar: die Mutante „leser zwischen den gliedern“ bleibt still");
        const ohne = Object.create(r);
        let n = 0;
        ohne._zugLeser = null;
        ohne._zugLeserOderJetzt("gelaende", () => n++);
        if (n !== 1) f.push("Zug atomar: ohne offenen Zug liest der Leser nicht sofort");
    }
    // (platz8 A134) DAS GEDÄCHTNIS DER KLASSE fällt mit dem Tausch seiner statischen Methode: am echten Text von `_felsRechenwerkTSL`
    // nennt `_faulStatisch` `_felsRwMemo`; ein Name, den die Methode nur schreibt (keine faule Frage), bleibt; Mutante „Gedächtnis überlebt den Blob“
    {
        const fs = String(A._felsRechenwerkTSL || "");
        const FS = typeof A._faulStatisch === "function" ? A._faulStatisch.bind(A) : () => []; // die Klasse vor dem 15.12. kennt die Regel nicht
        const fN = FS(fs).join();
        if (!fs || fN !== "_felsRwMemo") f.push(`Gedächtnis der Klasse: _faulStatisch(_felsRechenwerkTSL) = ${fN || "leer"} (Soll _felsRwMemo)`);
        if (FS("static x() { AnazhRealm._zahl = 3; return 1; }").length) f.push("Gedächtnis der Klasse: ein Feld ohne faule Frage fällt");
        if (FS(fs, "Gedächtnis überlebt den Blob").length) f.push("Mutante „Gedächtnis überlebt den Blob“ nennt trotzdem ein Gedächtnis — der Fall misst nichts"); // prettier-ignore
    }
    // (A134) DER RUF LEITET AB WIE DER BAUER (platz4 :4851 der See, platz6 `wetterFeldAm` 4837 Würfe): im Ruf bekommt jedes Erzeugnis
    // der Zeile außer der Ankunft seinen Leser, die Hydrosphäre folgt dem Boden; die Mutanten (die Regeln bis 15.12.) reißen den Nerv
    {
        const PL = typeof A._kernProduktLeser === "function" ? A._kernProduktLeser.bind(A) : () => []; // die Klasse vor dem 15.12. kennt die Regel nicht
        const RS = typeof A._kernLeserRiss === "function" ? A._kernLeserRiss.bind(A) : () => null;
        const HB = typeof A._hydroFolgtBoden === "function" ? A._hydroFolgtBoden.bind(A) : () => "steht";
        const KT = (A.KERN_TAUSCH || {}).gelaende;
        const P = KT ? KT.produkte : [];
        const L = PL("ruf", P, false);
        const lN = L.map((p) => p.leser).join();
        if (lN !== "_bodenNeu") f.push(`Ruf ohne Leser: _kernProduktLeser(ruf, gelaende) = ${lN || "leer"} (Soll _bodenNeu)`);
        if (RS("ruf", P, L) !== null) f.push("Nerv des Rufs: mit dem Leser des Bodens feuert er");
        if (!RS("ruf", P, PL("ruf", P, false, "Ruf ohne Leser"))) f.push("Nerv des Rufs: die Mutante „Ruf ohne Leser“ reißt ihn nicht");
        const samen = ((A.KERN_TAUSCH || {}).samen || {}).produkte || [];
        if (PL("ruf", samen, false).length) f.push("Ruf: die Ankunft (_kernWeltAmOrt) kam im Ruf");
        const U = { betroffen: ["hoeheAm", "flaecheDerSpalte"] };
        if (HB(U) !== "neu") f.push(`Hydrosphäre nach dem Boden: eine geänderte Fläche ließ sie ${HB(U)} (Soll neu)`);
        if (HB(U, "Hydro nach Eingang") !== "steht") f.push("Mutante „Hydro nach Eingang“ misst nichts");
    }
    // (A142) JEDER KERN-BLOCK AM ANSCHLUSS: das Modul reicht jeden Namen der äußersten Ebene hinaus (nicht nur die vier des Zeichners);
    // die Kopie im Kern ist Gedächtnis nur MIT dem sha der Seite, die Mutante „Kopie ohne sha wird gelesen“ reißt den Nerv
    {
        const BN = typeof A._entwurfBlockNamen === "function" ? A._entwurfBlockNamen : () => ["PARAMETER", "derive", "build", "zeichne"]; // prettier-ignore
        const KR = typeof A._entwurfKopieRiss === "function" ? A._entwurfKopieRiss : () => null;
        const bn = BN("const PARAMETER = [];\nfunction derive(p) {\n    const innen = 1;\n    return innen;\n}\nfunction moosGewicht() {}\n").join(); // prettier-ignore
        if (bn !== "PARAMETER,derive,moosGewicht") f.push(`Anschluss ohne Zeichner: _entwurfBlockNamen = ${bn} (Soll PARAMETER,derive,moosGewicht)`); // prettier-ignore
        if (KR("zerfall", "a1b2c3d4e5f6", { SHA: "a1b2c3d4e5f6" }) !== null) f.push("Nerv der Kopie: die Kopie mit dem sha der Seite feuert");
        if (!KR("zerfall", "a1b2c3d4e5f6", { SHA: "a1b2c3d4e5f6" }, "Kopie ohne sha wird gelesen")) f.push("Nerv der Kopie: die Mutante „Kopie ohne sha wird gelesen“ reißt ihn nicht"); // prettier-ignore
        if (!KR("zerfall", "a1b2c3d4e5f6", { SHA: "000000000000" })) f.push("Nerv der Kopie: eine abweichende Kopie ist still");
        if (KR("zerfall", null, {}) !== null) f.push("Nerv der Kopie: ohne gelesene Seite feuert er");
        // die Zähler des Anschlusses: eine Kopie ohne sha, eine abweichende, eine gleiche, eine ohne Seite; die Mutante macht jede sha-los
        const EZ = typeof A._entwurfZaehler === "function" ? A._entwurfZaehler : () => ({ ohneAnschluss: -1, cacheOhneSha: -1, quelleAbweichend: -1 }); // prettier-ignore
        const sz = new Map([["eis", { hash: "a1b2c3d4e5f6" }], ["moos", { hash: "0f0f0f0f0f0f" }]]);
        const kz = [{ g: "eis", wo: "__planetCore.EIS", SHA: "a1b2c3d4e5f6" }, { g: "eis", wo: "worlds/garage/entwurf-eis.js" }, { g: "moos", wo: "__gelaendeCore.MOOS_ENTWURF", SHA: "000000000000" }, { g: "vulkan", wo: "__gelaendeCore.VULKAN" }]; // prettier-ignore
        const z0 = EZ(["sprache"], sz, kz), zm = EZ([], sz, kz, "Kopie ohne sha wird gelesen");
        if (z0.ohneAnschluss !== 1 || z0.cacheOhneSha !== 1 || z0.quelleAbweichend !== 1) f.push(`Zähler des Anschlusses: ${z0.ohneAnschluss}/${z0.cacheOhneSha}/${z0.quelleAbweichend} (Soll 1/1/1)`); // prettier-ignore
        if (zm.cacheOhneSha !== 3 || zm.quelleAbweichend !== 0) f.push(`Zähler des Anschlusses: die Mutante „Kopie ohne sha wird gelesen“ zählt ${zm.cacheOhneSha} ohne sha (Soll 3)`); // prettier-ignore
    }
    // DER NERV DES SEITEN-MODULS (A120, Armstrong 2003): ein Bau der aktuellen Fassung trägt das Modul des Registers — ein fremdes feuert
    const mE = { fassung: 2, modul: { bauer() {} } };
    if (A.seitenModulHaelt(mE, 2, mE.modul) !== null) f.push("Nerv des Seiten-Moduls: das Modul des Registers feuert");
    if (!A.seitenModulHaelt(mE, 2, { bauer() {} })) f.push("Nerv des Seiten-Moduls: ein fremdes Modul unter derselben Fassung ist still");
    if (A.seitenModulHaelt(mE, 1, {}) !== null) f.push("Nerv des Seiten-Moduls: ein Bau der vorigen Fassung feuert (er zieht nur nicht ein)");
    // DIE LÜCKE DES MODUL-TAUSCHS (A131, Erlang soft_purge): ein Name, den nur die vorige Fassung trug, fällt still; ein Name, den ein
    // lebender Leser ruft, verweigert und nennt den Leser; das Wort des Lesers in der Welt nennt bauer (der Kadaver liest seit dem
    // Anschluss die Seite, kein Modul mehr)
    const lE = [A.ENTWURF_LIEST];
    if (A.seitenModulLuecke(lE, { KERN: 1, WAHL: 1, bauer() {} }).length) f.push("Lücke des Modul-Tauschs: ein Bauer ohne buehne verweigert, obwohl kein Leser buehne ruft"); // prettier-ignore
    const lM = A.seitenModulLuecke(lE, { KERN: 1, buehne() {} });
    if (lM.length !== 1 || !lM[0].includes("feld-dsl.js _entwurfBauen")) f.push(`Lücke des Modul-Tauschs: die Mutante ohne bauer verweigert nicht mit ihrem Leser (${lM.join(" | ")})`); // prettier-ignore
    if (A.seitenModulLuecke([], {}).length) f.push("Lücke des Modul-Tauschs: ohne Leser verweigert sie (Erlang: 0 Leser -> laden)");
    if (A.GEMERKT_LESER.BODEN_FARBE !== "_bodenNeu" || typeof A.prototype._bodenNeu !== "function") f.push("Nerv des Gedächtnisses: GEMERKT_LESER.BODEN_FARBE nennt den Leser _bodenNeu der Klasse"); // prettier-ignore
    // DIE GEDÄCHTNISSE DER KARTE (karte2 9.12.): ihr Schlüssel trägt jede gelesene Eingabe (`schluesselVollstaendig`), der Mutant ohne das WGSL
    // fällt, das Gesetz des Bakes (`gesetzHuelle`) trägt jedes gelesene Gesetz — die Quelle (stamm/stoff-karte.js) ist ihr Gegenstand
    if (typeof A._karteGedaechtnisSelbsttest !== "function") f.push("die Klasse trägt _karteGedaechtnisSelbsttest nicht — die Karte bliebe nach einem Tausch des Bakes still alt"); // prettier-ignore
    else f.push(...A._karteGedaechtnisSelbsttest().map((z) => "karte: " + z));
    // DIE REISE IM EINEN UNIVERSUM (A162): Ort, Glieder und der Zoom des Auges (`reiseZoomHoehe`, sein Nerv `reiseZoomBruch`)
    if (typeof A._reiseOrtSelbsttest !== "function") f.push("die Klasse trägt _reiseOrtSelbsttest nicht — der Zoom der Reise hätte keinen Zeugen"); // prettier-ignore
    else f.push(...A._reiseOrtSelbsttest().map((z) => "reise: " + z));
    return f;
}
// DIE BÜCHER DER WURZEL (heiss-tausch-2 k4): was index.html als Skript der Wurzel lädt und kein Kern des Manifests ist (welt-licht.js)
const wurzelBuecher = (html, manifest) =>
    [...String(html).matchAll(/src="([\w-]+\.js)[?"]/g)].map((m) => m[1]).filter((d) => !manifest.some((c) => c.scripts.includes(d)));
// DER FADEN DES GESETZES (heiss-tausch-2 Scheibe D): die Datei, aus der Voxel-, Neben-, Planet- und Gau-Faden entstehen (stamm
// `FADEN_QUELLE.faden`, gelesen am Stand der Landung) — sie tauscht heiß (`stammTausch` → `_fadenTausch`), nie lädt sie die Seite neu
const fadenBuch = (quelle) => [...String(quelle).matchAll(/FADEN_QUELLE = Object\.freeze\(\{\s*faden: "([\w-]+\.js)"/g)].map((m) => m[1]);
// DER KERN EINER DATEI (EINE Regel für den Plan der Folge und das Hauptbuch der Werkstatt `buchVon`): der erste Kern des Manifests,
// dessen Skripte sie trägt — derselbe Name, unter dem der Tausch ihn nimmt
const kernVon = (d, manifest) => manifest.find((c) => c.scripts.includes(d));
// DIE STUDIO-SEITEN DER WELT (fluss 21): was die Welt-Seite `index.html` unter worlds/ als Skript oder Blatt lädt (heute die Hülle,
// das Gelände- und das Wolken-Studio) — jede andere Seite unter worlds/ gehört dem REITER ihres Studios, der seinem Baum von selbst folgt
// (A120) … UND IHRE MODULE (`lies(p)` → Text des Stands oder null): was ein Skript der Seite (index.html, jeder Kern des Manifests) unter
// worlds/ beim Pfad in Anführung nennt (`import(new URL("worlds/…"))`, das `buehne` eines Rezepts), und was ein solches Modul relativ
// importiert — die Seite tauscht es heiß (`_seitenModul` der Brücke), nie gehört es dem Reiter. Ohne `lies` nur die Skripte und Blätter
const weltStudioSeiten = (html, lies = null) => {
    const s = [...String(html).matchAll(/(?:src|href)="(worlds\/[^"?]+)/g)].map((m) => m[1]);
    if (typeof lies !== "function") return s;
    const leser = [...String(html).matchAll(/src="([^"?:#]+\.js)/g)].map((m) => m[1]).filter((p) => !/^worlds\//.test(p));
    try { for (const c of JSON.parse(lies("cores.manifest.json") || "[]")) leser.push(...[].concat(c.scripts || [])); } catch { /* ohne Manifest die Skripte der Seite */ } // prettier-ignore
    const mod = [];
    const nimm = (p) => /^worlds\/[\w/.-]+\.m?js$/.test(p) && !s.includes(p) && !mod.includes(p) && mod.push(p);
    for (const p of new Set(leser)) for (const m of String(lies(p) || "").matchAll(/["'`](worlds\/[\w/.-]+\.m?js)["'`]/g)) nimm(m[1]);
    for (let i = 0; i < mod.length; i++) for (const m of String(lies(mod[i]) || "").matchAll(/(?:\bfrom|\bimport)\s*\(?\s*["'](\.\.?\/[\w/.-]+\.m?js)["']/g)) nimm(path.posix.join(path.posix.dirname(mod[i]), m[1])); // prettier-ignore
    return [...s, ...mod];
};
// die Daten eines Studios (`worlds/<studio>/*.json`) liest nur seine eigene Seite — flur.js `daetert.json`, gelaende/studio.js
// `bedienung.json` erst hinter `?studio=gelaende` (Meister-Folge 5.12. 21:00: „neu geladen (worlds/flur/daetert.json)“ bei laufenden Machern)
// (fluss 31; Meister-Folge 6.12. 08:32 an 0a73d27c: „NEU GELADEN (worlds/flur/blick.cjs) · Bildzeit 9,1 → 57 ms“) — ein Werkzeug
// des Studios in node (`.cjs`, `.mjs`) und sein Blatt (`.md`) sind keine Datei der Seite: sie gehören dem Reiter wie seine Skripte
const REITER_SEITE = /^worlds\/(.+\.(c?js|mjs|html|css|md)|[\w-]+\/.+\.json)$/;

Object.assign(WERKBANK_NAMEN, { stammRegelSelbsttest, wurzelBuecher, fadenBuch, kernVon, weltStudioSeiten, REITER_SEITE }); // prettier-ignore
module.exports = { binden: () => { ({ ausDatei, fs, gitRuf, path, root, stammKopfUrteil, stammLib } = WERKBANK_NAMEN); } }; // prettier-ignore
