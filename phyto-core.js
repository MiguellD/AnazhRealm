// AnazhRealm — phyto-core.js: DER GESETZ-WAHRE PHYTO-WUCHS-KERN (DAS NEUE KLEID, Welle 0).
// EINE Quelle für die Baum-Skelett-Wuchs-Mathematik — geladen vom Main-Thread (index.html),
// vom voxel-worker (importScripts) UND vom Terrain-Portal (phytogenesis.js). KEINE THREE-
// Referenz (läuft im Worker + headless). Wortgetreue Extraktion aus `_phytoGrowSkeleton`
// (byte-identisch aus phytogenesis v38 portiert) — jede Formel/Konstante EXAKT gleich.
//
// Der Kern ist REIN: `growSkeleton(P, seq)` nimmt den Phänotyp-Reglervektor `P` + einen
// injizierten deterministischen Strom `seq` (0..1-Generator) und gibt reine Arrays zurück
// (`{segs, leaves, trunkR, height, runMeta}`) — kein `this`, kein State, keine Zeit, kein
// Math.random. Die Gesetze: McMahon (H→D), da Vinci (r^Δ an jeder Gabel), Apikaldominanz
// (exkurrent/dekurrent), Gravitropismus, Phyllotaxis (GOLDEN-Winkel), Konifere-Whorls+Droop,
// basalStems (Strauch), Blatt-Terminierung (Nadel/Peitsche/Laub), Blatt-Budget (Card-Cap).
// Die Bake-/Farb-/Atlas-Rezepte reiten in späteren Wellen oben auf DIESER einen Quelle.
(function (root) {
    // Der Vorlagen-RNG (mulberry32) — die geteilte Quelle für die deterministischen Zufalls-Muster der Rezepte (Fels-Speckle,
    // Wuchs, Atlas, Wald), damit AnazhRealm das EXAKTE Vorlagen-Korn erbt, nicht ein zweites LCG-Muster. DER GENERATOR LEBT
    // EINMAL (Welle SAMEN): im Samen-Kern (samen-core.js `__samenCore`), gelesen je Ruf am globalen Namen — die Lese-Spur der
    // Platte (`_foundrySchale`) sieht ihn, sein Gesetz steht im Schlüssel jeder Lieferung, die zieht.
    function samenKern() {
        const S = root.__samenCore;
        if (!S) throw new Error("phyto-core: der Samen-Kern fehlt (samen-core.js lädt vor jedem Kern)");
        return S;
    }
    function mulberry32(a) {
        return samenKern().mulberry32(a);
    }
    function growSkeleton(P, seq) {
        // Der Quirl-Abstand der Konifere ist ein Wert des Gesetzes (treePhenotype → treeParams), nie ein stiller
        // Ersatz: ohne ihn bricht der Wuchs laut beim Namen (K24 — der Zwilling wuchs mit fest 0,12·H).
        if (P.conifer && !(P.whorlSpacing > 0))
            throw new Error("growSkeleton: Konifere ohne whorlSpacing (das Gesetz setzt ihn — treeParams)");
        const rnd = seq;
        const rrange = (a, b) => a + (b - a) * rnd();
        const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
        const lerp = (a, b, t) => a + (b - a) * t;
        /* V18.491.243 — Phyllotaxis golden ← PHYLO_GESETZ.golden fail-soft; Host none (PHYLO_VIS). */
        const GOLDEN_FALLBACK = Math.PI * (3 - Math.sqrt(5)); // 137.50776° Phyllotaxis
        const GOLDEN = PHYLO_GESETZ && isFinite(PHYLO_GESETZ.golden) ? PHYLO_GESETZ.golden : GOLDEN_FALLBACK;
        // Vektor-Helfer (THREE-frei, aus phytogenesis portiert).
        const vadd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
        const vscl = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
        const vdot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
        const vlen = (a) => Math.hypot(a[0], a[1], a[2]);
        const vnorm = (a) => {
            const l = vlen(a) || 1e-9;
            return [a[0] / l, a[1] / l, a[2] / l];
        };
        const vcross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
        const vlerp = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
        const vrot = (vec, axis, ang) => {
            const k = vnorm(axis),
                c = Math.cos(ang),
                s = Math.sin(ang),
                d = vdot(k, vec);
            const cr = vcross(k, vec);
            return [
                vec[0] * c + cr[0] * s + k[0] * d * (1 - c),
                vec[1] * c + cr[1] * s + k[1] * d * (1 - c),
                vec[2] * c + cr[2] * s + k[2] * d * (1 - c),
            ];
        };
        const perp = (d) => {
            const a = Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
            return vnorm(vcross(d, a));
        };
        // 2D-Value-Noise des Gnarl-Dick-Modulators: DIESELBE `vn2` wie das Rinden-Gesetz unten (Modul-Funktion
        // dieses Kerns, gehoben) — der byte-gleiche Inline-Zwilling ist gefallen.

        const segs = [],
            leaves = [];
        let maxSway = 1e-6,
            count = 0,
            runId = 0;
        const azim = { v: 0 },
            runMeta = {};
        const countCap = Number.isFinite(P.countCap) ? P.countCap : 8800;
        // McMahon: der Stammradius FOLGT aus Höhe/Schlankheit (Sicherheitsfaktor ~4 gegen
        // die Euler-Knickgrenze — echte Bäume sind viel dicker als kritisch).
        const k = lerp(13, 22, P.slim);
        const D = Math.pow((P.height / k) * 2, 1.5);
        const trunkForm = clamp(D * 0.5, 0.07, 1.25) * (P.trunkMul || 1);
        // DAS WELT-MASS (K20, 12.10.): ein Baum, dessen Phänotyp sein Maß in Metern trägt (`P.hoeheM` die Wipfel-Höhe des
        // Individuums in der Größe 1 — das Laub steht 1–2,5 m darüber —, `P.weltSkala` Meter je Vorlagen-Einheit), wächst in
        // der Welt so hoch: die Höhe trägt der Schaft (`schaftHub`, unten). Die Formel oben in Vorlagen-Einheiten las H/D 13–18
        // für jeden Baum (gate:pflanzen-nah (H)); sie bleibt das Maß der FORM — die Quirl-Teilung der Konifere liest sie —,
        // alle übrigen Radien sind relativ zum Stamm (da Vinci): das Skelett und der Zufalls-Strom hängen nicht an ihm. Ohne
        // Welt-Maß (der Bauplan-Baum der Werkstatt, das stehende Totholz — die Bruch-Höhe ist sein Maß) wächst der Stamm nach
        // der Formel oben.
        // DER STAMM AUS DER KRONE (w28-stamm-krone, STAMM_KRONE unten): der Stamm eines Laubbaums misst, was er trägt — sein
        // Querschnitt folgt aus dem Schirm der gewachsenen Krone (`stammAusKrone`, nach Wuchs und Hub), nie aus der Höhe. Der
        // Wuchs rechnet darum in der Form-Einheit `trunkForm`, und die Radien aller Stränge reisen danach mit dem Stamm
        // (da Vinci von der Wurzel: jeder Radius ist ein Anteil des Stamms — die EINE Randbedingung steht jetzt an der Krone).
        // H/D ist damit ein Mess-Ergebnis (gate:pflanzen-nah (H) hält es im Band), der Solitär trägt seinen dicken Stamm, weil
        // sein Schirm breit ist (kein eigener Faktor).
        // DIE KONIFERE trägt ihren Stamm weiter aus der Höhe (`P.hd` die Schlankheit H/D ihres Standorts, Bestand 40–100 —
        // waldwissen, McMahon 1973; der Solitär hd · FREISTAND.hd): ihr Schirm misst im Kern 19–23 m bei 22–25 m Höhe, und ihr
        // Solitär trägt den kleineren (Fichte Same 3 9,7 m Radius gegen 11,5 im Bestand) — aus ihm folgte ein Stamm von über
        // einem Meter und ein Solitär, der schlanker ist als sein Bestand. Offen, bis die Krone der Konifere ihr Maß trägt.
        // DER SOLITÄR UND DER TRAUF (K20, `P.freistand`, FREISTAND unten): ein Baum mit Licht von der Seite trägt seine Krone
        // tief — ihr tiefster Blatt-Anker bei FREISTAND.fuss seiner gewachsenen Höhe (kein Hub auf die Bestandshöhe).
        const weltMass = P.weltSkala > 0 && P.hoeheM > 0;
        const frei = weltMass && P.freistand === 1;
        const kroneTraegt = weltMass && !P.conifer;
        if (weltMass && P.conifer && !(P.hd > 0))
            throw new Error("[phyto] die Konifere im Welt-Maß trägt keine Schlankheit hd");
        if (weltMass && !(P.kroneBestand > 0 && P.kroneBestand < 1))
            throw new Error(
                "[phyto] der Baum im Welt-Maß trägt keinen Kronen-Anteil seines Bestands (kroneBestand, treeParams)"
            );
        if (P.conifer && !(P.kronenForm > 0))
            throw new Error("[phyto] die Konifere trägt keine Form ihres Kronen-Mantels (kronenForm, treeParams)");
        // DER BESTAND (T2, BESTAND unten): ein Laubbaum im Bestand wächst kurze Seitenäste und trägt seine Krone hoch und schmal.
        const bestand = kroneTraegt && !frei && bestandArt(P);
        const horst = P.basalStems > 1; // der Strauch (STRAUCH_WUCHS unten)
        const seitenast = bestand ? BESTAND.seitenast : horst ? STRAUCH_WUCHS.seitenast : 1;
        const trunkR =
            !weltMass || kroneTraegt
                ? trunkForm
                : frei
                  ? (P.height / (P.hd * FREISTAND.hd) / 2) * (P.trunkMul || 1)
                  : (P.hoeheM / P.hd / 2 / P.weltSkala) * (P.trunkMul || 1);
        // die Höhe, an der die Krone der Konifere ihr Maß nimmt (Vorlagen-Einheiten): im Welt-Maß die Höhe der Art, sonst die Form
        const kegelHoehe = P.conifer
            ? (weltMass ? P.hoeheM / P.weltSkala : P.height) * (frei ? KONIFERE_KEGEL.frei : 1)
            : 0;
        // DER AST AUS DEM KEGEL (laub-kante): ein Ast am Stamm der Konifere (der Quirl und die Seitenäste des ersten
        // Stamm-Laufs) wächst so lang, dass er mit seinen Fortsetzungen (das Leit-Kind trägt `fAst` seiner Länge je Stufe: die
        // Reihe 1 / (1 − fAst)) den Kegel seiner Art an seiner Höhe `uy` (Anteil der Form-Höhe) erreicht, quer zum Stamm unter
        // dem Winkel `wb` — unten lang, zum Wipfel kurz; `koniferenKegel` stellt ihn danach genau an den Mantel.
        const kegelAst = (uy, wb) => {
            const fAst = lerp(0.72, 0.8, P.apical),
                cb = P.crownBase || 0;
            const reich =
                P.kroneAnteil * kegelHoehe * Math.pow(clamp((1 - uy) / Math.max(1e-3, 1 - cb), 0, 1), P.kronenForm);
            return (reich * (1 - fAst)) / Math.max(0.2, Math.sin(wb));
        };

        // DER SCHIRM KENNT KEINE KAPPE (w28-stamm-krone): `countCap` schneidet Detail (der gefühlte Baum der Werkstatt wächst mit
        // 3 600 · 600 · 90 Strängen), der Stamm aber trägt die Krone des GANZEN Wuchses. Ein Lauf über der Kappe wächst darum als
        // Maß weiter (`ueberKappe`: kein Strang, kein Lauf, kein Schwung — nur die Blatt-Anker seines Schirms, `schirmNur`):
        // die Stufen eines Plans tragen denselben Stamm (Eiche 0,330 m bei 8 800 und 3 600; die Kappe 600 las 0,287, 90 las
        // 0,118 m). Nur der Laubbaum im Welt-Maß misst so; jeder andere Wuchs endet an der Kappe wie zuvor.
        const schirmNur = [];
        let ueberKappe = false;
        const grow = (pos, dir, radius, length, depth, accSway, parentRun, isLead) => {
            if (count > countCap || ueberKappe) {
                if (!kroneTraegt) return;
                if (!ueberKappe) {
                    ueberKappe = true;
                    grow(pos, dir, radius, length, depth, accSway, parentRun, isLead);
                    ueberKappe = false;
                    return;
                }
            }
            const myRun = ueberKappe ? -2 : runId++;
            if (!ueberKappe) runMeta[myRun] = { parentRun: parentRun == null ? -1 : parentRun, isLead: !!isLead };
            const rMin = trunkR * 0.045,
                lMin = P.height * 0.012;
            const NSEG = depth < 2 ? 5 : 3;
            let p = pos.slice(),
                d = vnorm(dir.slice()),
                aSw = accSway;
            const rEnd = radius * (P.conifer && isLead ? 0.975 : depth < 2 ? 0.93 : 0.86);
            const distal = clamp(1 - radius / trunkR, 0, 1);
            // Gravitropismus: der Ast biegt zur Vertikalen (aufrecht bei trop<0, hängend bei trop>0).
            const tropW = clamp(Math.abs(P.trop) * Math.pow(distal, 1.2) * 0.7, 0, 0.85);
            const tgt = [0, P.trop > 0 ? -1 : 1, 0];
            for (let i = 0; i < NSEG; i++) {
                const segLen = length / NSEG;
                d = vnorm(vlerp(d, tgt, tropW / NSEG));
                const wob = perp(d);
                d = vnorm(vadd(d, vscl(wob, (rnd() - 0.5) * 0.08 * (0.2 + 0.8 * distal))));
                if (!isLead) {
                    d = vnorm(vadd(d, [0, -0.016 * (0.3 + 0.7 * (i / NSEG)) * Math.pow(distal, 0.9), 0]));
                }
                const p2 = vadd(p, vscl(d, segLen));
                // Gnarl: dicke/ältere Äste knorrig, Zweige + Stammfuß glatt (kein Poolnudel-Look).
                const gnA = 0.05 + 0.1 * (1 - distal) * clamp(p[1] / (P.height * 0.5), 0.25, 1);
                const gnf = (pp) =>
                    1 +
                    gnA *
                        ((vn2(pp[0] * 2.1 + pp[1] * 1.3, pp[2] * 2.1 - pp[1] * 0.9) - 0.5) * 1.5 +
                            Math.sin(pp[1] * 2.7 + pp[0] * 1.8 + depth) * 0.3);
                const r0 = lerp(radius, rEnd, i / NSEG) * gnf(p),
                    r1 = lerp(radius, rEnd, (i + 1) / NSEG) * gnf(p2);
                const dSw = segLen * Math.pow(trunkR / Math.max(r0, rMin), 1.05) * 0.9;
                const sw0 = aSw,
                    sw1 = aSw + dSw;
                aSw = sw1;
                if (sw1 > maxSway && !ueberKappe) maxSway = sw1;
                const omega = clamp(0.18 + 1.7 * (r0 / trunkR), 0.18, 2.4); // f ~ r/L²
                const phase = depth * 1.7 + i * 0.6 + azim.v * 0.3;
                // Konifere-Whorls: der Leittrieb setzt in Intervallen Quirle aus Seitenästen.
                if (
                    isLead &&
                    P.conifer &&
                    P.apical > 0.62 &&
                    count < countCap - 300 &&
                    p2[1] > (P.crownBase || 0) * P.height
                ) {
                    const intn = P.height * P.whorlSpacing;
                    if (Math.floor(p2[1] / intn) > Math.floor(p[1] / intn)) {
                        const nWh = Math.round(lerp(5, 7, P.apical)),
                            uy = clamp(p2[1] / P.height, 0, 1);
                        const wShare = clamp(0.42 - 0.37 * clamp(trunkForm / 1.2, 0, 1), 0.05, 0.42);
                        const brad = r1 * Math.pow(wShare / nWh, 1 / P.delta);
                        for (let w = 0; w < nWh; w++) {
                            azim.v += GOLDEN;
                            const sd = vrot(perp(d), d, azim.v);
                            const wb = lerp(1.18, 0.62, uy);
                            let cd = vnorm(vadd(vscl(d, Math.cos(wb)), vscl(sd, Math.sin(wb))));
                            cd = vnorm(vadd(cd, [0, -(P.coniferDroop == null ? 0.22 : P.coniferDroop), 0]));
                            grow(p2, cd, brad, kegelAst(uy, wb), depth + 1, sw1, myRun, false);
                        }
                    }
                }
                if (!ueberKappe) {
                    segs.push({ p0: p, p1: p2, r0, r1, depth, sway0: sw0, sway1: sw1, phase, omega, runId: myRun });
                    count++;
                }
                p = p2;
            }
            const tip = p,
                tipDir = d,
                tipR = rEnd,
                tipSway = aSw;
            if (tipR < rMin * 1.4 || length < lMin || depth >= P.maxDepth) {
                // Blatt-Terminierung: Nadel-Büschel (Konifere) · Weiden-Peitsche (trop>0.6) · Laub-Cluster.
                if (P.conifer) {
                    const nN = Math.round(lerp(18, 32, P.leafD));
                    for (let i = 0; i < nN; i++) {
                        azim.v += GOLDEN;
                        const sd = vrot(perp(tipDir), tipDir, azim.v);
                        const ndir = vnorm(vadd(vscl(tipDir, 0.4), vscl(sd, 0.9)));
                        const bp = vadd(tip, vscl(tipDir, -length * 0.5 * rnd()));
                        leaves.push({
                            pos: bp,
                            dir: ndir,
                            up: perp(ndir),
                            scale: lerp(0.1, 0.2, P.leafD),
                            sway: tipSway,
                            phase: rnd() * 6.28,
                            omega: clamp(0.18 + 1.7 * (tipR / trunkR), 0.18, 2.4),
                            needle: true,
                            run: myRun,
                        });
                    }
                } else if (P.trop > 0.6) {
                    let wp = tip.slice(),
                        wd = tipDir.slice();
                    const whipLen = P.height * rrange(0.2, 0.38),
                        wseg = 9,
                        wr = tipR * 0.6;
                    const wRun = ueberKappe ? -2 : runId++;
                    if (!ueberKappe) runMeta[wRun] = { parentRun: myRun, isLead: false };
                    for (let s = 0; s < wseg; s++) {
                        wd = vnorm(vadd(wd, [0, -0.7, 0]));
                        const np = vadd(wp, vscl(wd, whipLen / wseg));
                        const sw0 = tipSway + s * 0.2,
                            sw1 = tipSway + (s + 1) * 0.2;
                        if (sw1 > maxSway && !ueberKappe) maxSway = sw1;
                        if (!ueberKappe)
                            segs.push({
                                p0: wp,
                                p1: np,
                                r0: wr * (1 - s / wseg),
                                r1: wr * (1 - (s + 1) / wseg),
                                depth: depth + 1,
                                sway0: sw0,
                                sway1: sw1,
                                phase: s * 0.5 + azim.v * 0.2,
                                omega: 0.45,
                                runId: wRun,
                            });
                        if (s > 0) {
                            azim.v += GOLDEN;
                            const lp = vlerp(wp, np, 0.5);
                            (ueberKappe ? schirmNur : leaves).push({
                                pos: lp,
                                dir: [0, -1, 0.0001],
                                up: [0.0001, 0, 1],
                                scale: P.leafSize * rrange(0.55, 0.8),
                                sway: sw1,
                                phase: rnd() * 6.28,
                                omega: 0.45,
                                needle: false,
                                run: wRun,
                            });
                        }
                        wp = np;
                    }
                } else {
                    const nL = Math.round(lerp(8, 16, P.leafD));
                    for (let i = 0; i < nL; i++) {
                        azim.v += GOLDEN;
                        const sd = vrot(perp(tipDir), tipDir, azim.v);
                        let ldir = vnorm(vadd(vscl(tipDir, 0.5), vscl(sd, 0.85)));
                        if (P.trop > 0.5) ldir = vnorm(vadd(ldir, [0, -0.9, 0]));
                        const bp = vadd(tip, vscl(tipDir, -length * (0.2 + 0.6 * rnd())));
                        (ueberKappe ? schirmNur : leaves).push({
                            pos: bp,
                            dir: ldir,
                            up: vnorm(vadd(perp(ldir), vscl(tipDir, 0.3))),
                            scale: P.leafSize * rrange(0.8, 1.15),
                            sway: tipSway,
                            phase: rnd() * 6.28,
                            omega: clamp(0.18 + 1.7 * (tipR / trunkR), 0.18, 2.4),
                            needle: false,
                            run: myRun,
                        });
                    }
                }
                return;
            }
            // da Vinci / Pipe-Modell: die Querschnittsfläche (r^Δ) wird an der Gabel erhalten.
            const parentArea = Math.pow(tipR, P.delta);
            let children = [];
            const lift = tip[1] < (P.crownBase || 0) * P.height; // Selbst-Astung: Schattenäste unten sterben
            if (P.apical > 0.62) {
                // EXKURRENT: starker Leittrieb + laterale Whorls (Nadelbaum-Kegel).
                const f = P.conifer
                    ? isLead
                        ? 0.94
                        : lerp(0.5, 0.72, P.apical)
                    : lerp(0.55, 0.9, (P.apical - 0.62) / 0.38);
                const nW = lift ? 0 : P.conifer ? (isLead ? 0 : Math.round(lerp(2, 4, P.apical))) : 3;
                children.push({
                    area: (lift ? 1 : f) * parentArea,
                    bend: lerp(0.04, 0.16, 1 - P.apical),
                    len: length * lerp(0.72, 0.8, P.apical),
                    lead: true,
                });
                for (let i = 0; i < nW; i++) {
                    const bend = P.conifer ? lerp(1.0, 0.5, depth / P.maxDepth) : lerp(0.6, 1.15, distal);
                    children.push({
                        area: ((1 - f) * parentArea) / nW,
                        bend,
                        // der Seitenast am Stamm der Konifere (Tiefe 0) ist ein Ast der Krone: sein Maß aus dem Kegel
                        len:
                            P.conifer && depth === 0
                                ? kegelAst(clamp(tip[1] / P.height, 0, 1), bend)
                                : length *
                                  (P.conifer ? lerp(0.4, 0.52, P.apical) : lerp(0.55, 0.72, P.apical) * seitenast),
                        lead: false,
                    });
                }
            } else if (lift) {
                children.push({ area: parentArea, bend: 0.08, len: length * 0.82, lead: true });
            } else {
                // DEKURRENT: der Leittrieb verliert sich, breit spreizende Arme bilden die Kuppel
                // (breiter als hoch — die Eiche). Die Spreizung skaliert mit der Apikaldominanz.
                children.push({
                    area: parentArea * (horst ? STRAUCH_WUCHS.leit[0] : 0.3),
                    bend: lerp(0.12, 0.3, 1 - P.apical),
                    len: length * (horst ? STRAUCH_WUCHS.leit[1] : 0.6),
                    lead: true,
                });
                const nLat = rnd() < 0.55 ? 3 : 2;
                const spread = horst ? STRAUCH_WUCHS.spreizung : lerp(0.55, 1.05, 1 - P.apical);
                for (let i = 0; i < nLat; i++)
                    children.push({
                        area: (parentArea * (horst ? 1 - STRAUCH_WUCHS.leit[0] : 0.7)) / nLat,
                        bend: spread * rrange(0.85, 1.12),
                        len: length * lerp(0.82, 0.96, P.apical) * seitenast,
                        lead: false,
                    });
            }
            for (const ch of children) {
                const cr = Math.pow(ch.area, 1 / P.delta);
                let cdir;
                if (!ch.lead) {
                    azim.v += GOLDEN;
                    const side = vrot(perp(tipDir), tipDir, azim.v);
                    cdir = vnorm(vadd(vscl(tipDir, Math.cos(ch.bend)), vscl(side, Math.sin(ch.bend))));
                    if (P.conifer) cdir = vnorm(vadd(cdir, [0, -(P.coniferDroop == null ? 0.22 : P.coniferDroop), 0]));
                } else {
                    const side = vrot(perp(tipDir), tipDir, rnd() * 6.28);
                    cdir = vnorm(vadd(vscl(tipDir, Math.cos(ch.bend)), vscl(side, Math.sin(ch.bend))));
                }
                grow(tip, cdir, cr, ch.len, depth + 1, tipSway, myRun, ch.lead);
            }
        };

        if (horst) {
            // DER STRAUCH (STRAUCH_WUCHS): mehrere basale Triebe statt eines Stamms, jeder nach seinem Rang ρ — innen steil
            // und lang, außen bogig und kurz, im Querschnitt nach dem Pipe-Modell; jeder trägt seine Partie (ein Lappen).
            const SW = STRAUCH_WUCHS;
            for (let i = 0; i < P.basalStems; i++) {
                const a = (i / P.basalStems) * 6.28 + rnd();
                const rang = rnd();
                const lean = lerp(SW.neigung[0], SW.neigung[1], rang);
                const dir = vnorm([Math.cos(a) * Math.sin(lean), Math.cos(lean), Math.sin(a) * Math.sin(lean)]);
                grow(
                    [Math.cos(a) * trunkR * 1.5, 0, Math.sin(a) * trunkR * 1.5],
                    dir,
                    trunkR * Math.pow(1 / P.basalStems, 1 / P.delta) * rrange(SW.staerke[0], SW.staerke[1]),
                    P.height * 0.5 * lerp(SW.laenge[0], SW.laenge[1], rang),
                    0,
                    0,
                    -1,
                    false
                );
            }
        } else {
            grow([0, 0, 0], [0, 1, 0], trunkR, P.height * (P.conifer ? 0.2 : 0.3), 0, 0, -1, false);
        }
        // DER HUB DES SCHAFTS reist mit (K20, das Welt-Maß): die Krone wuchs in der Form-Höhe, der Schaft trägt sie um `schaftHub`
        // (Vorlagen-Einheiten) höher — das Maß ihres Details (die Sichthöhe der SSE-Stufenwahl) ist die Höhe ohne ihn.
        // Der Solitär und der Baum am Trauf (FREISTAND.fuss): die Krone streckt sich lotrecht bis zum Wipfel seiner gewachsenen
        // Höhe h0, ihr tiefster Blatt-Anker steht bei fuss · h0 — der Stamm bleibt kurz (das Seitenlicht hält die unteren Äste).
        // Der Bestand (T2) hebt Stamm UND Krone: die Krone reicht über BESTAND.krone der Höhe (kein Ballen auf dem Stiel).
        let schaft = !weltMass
            ? 0
            : frei
              ? schaftHub(segs, leaves, runMeta, null, 0, FREISTAND.fuss[P.conifer ? "nadel" : "laub"])
              : schaftHub(segs, leaves, runMeta, P.hoeheM / P.weltSkala, bestand || P.conifer ? P.kroneBestand : 0);
        // (die Konifere im Bestand trägt ihre Krone über BESTAND.krone der Höhe wie der Laubbaum — der Kronen-Ansatz folgt dem
        // Stand: frei und am Trauf ab FREISTAND.fuss, im Bestand über BESTAND.krone; laub-kante)
        if (P.conifer)
            koniferenKegel(
                segs,
                leaves,
                runMeta,
                P.kroneAnteil * (frei ? KONIFERE_KEGEL.frei : 1),
                P.whorlSpacing * P.height,
                P.kronenForm
            );
        // die Laubkrone im Bestand trägt den Radius ihrer Zeile (`laubMantel`; eine Art ohne Zeile — der Baum der Regler — wächst frei)
        else if (bestand && P.kroneAnteil > 0)
            laubMantel(
                segs,
                leaves,
                schirmNur,
                runMeta,
                P.kroneAnteil,
                P.hoeheM / P.weltSkala,
                P._ls * (P._jungBlatt || 1)
            );
        // DIE GESTALT DES ALTERS (karte2.leben.pflanzen.lebenslauf#2): der Baum mit Alter (`alter` ≠ 1, treeParams) nimmt nach Wuchs,
        // Hub und Kegel die Form seines Lebenslaufs an (`lebenslaufForm`, das Gesetz `baumLebenslauf`) — vor dem Stamm aus der Krone:
        // die schmale junge Krone trägt den schlanken Stamm, die breite alte den dicken. Ohne Alter byte-gleich der gewachsene.
        // Der Hub des Schafts (die Sichthöhe des Wirts misst ohne ihn) folgt dem Stamm unter dem Ansatz (× `unten`).
        const lauf =
            P.alter > 0 && P.alter !== 1 && P.kind === "tree" && !P.tot ? baumLebenslauf(P.alter, P.lebensKurve) : null;
        if (lauf) schaft *= lebenslaufForm(segs, leaves, schirmNur, runMeta, lauf);
        // DER STAMM AUS DER KRONE: der Radius des Stamms aus dem Schirm, den die Krone nach Wuchs, Hub und Form spannt (vor dem
        // Blatt-Budget: jede Stufe misst dieselben Anker), jeder Strang reist mit seinem Anteil. DER STAMM WÄCHST MIT (lebenslauf):
        // der Schirm der Jugend zählt ihr Blatt im Maß des gewachsenen (`_jungBlatt`, das größere Blatt der Jugend ist kein
        // Schirm); die Konifere (ihr Stamm aus h/d der Art, nicht aus der Krone) trägt das Alter in derselben Ähnlichkeit
        // × `breite` (H ∝ BHD^⅔, McMahon 1973: h/d ∝ R^−½ — dieselbe Zahl, mit der die Krone des Laubbaums ihren Stamm trägt).
        const stammR = kroneTraegt
            ? stammAusKrone(schirmNur.length ? leaves.concat(schirmNur) : leaves, P._ls * (P._jungBlatt || 1), frei) *
              (P.trunkMul || 1)
            : trunkR * (lauf ? lauf.breite : 1);
        if (kroneTraegt || lauf) {
            const k = stammR / trunkR;
            for (const s of segs) {
                s.r0 *= k;
                s.r1 *= k;
            }
        }
        // Wind-Schwung normieren (foundry-core trägt sway0/sway1 ins Vorlagen-Attribut aWind).
        const gain = Number.isFinite(P.windGain) ? P.windGain : 1;
        for (const s of segs) {
            s.sway0 = (s.sway0 / maxSway) * gain;
            s.sway1 = (s.sway1 / maxSway) * gain;
        }
        for (const l of leaves) l.sway = (l.sway / maxSway) * gain;
        // Blatt-Budget (SpeedTree-Praxis): die Terminal-Zahl wächst ~Δ^Tiefe + explodiert; ein
        // gleichmäßiges Subsampling deckelt die Card-Zahl, die Silhouette bleibt. Per LOD gesetzt.
        const budget = Number.isFinite(P.leafBudget) ? P.leafBudget : 20000;
        if (leaves.length > budget) {
            const st = leaves.length / budget,
                kp = [];
            for (let t = 0; t < budget; t++) kp.push(leaves[Math.floor(t * st)]);
            leaves.length = 0;
            for (const _k of kp) leaves.push(_k);
        }
        return { segs, leaves, trunkR: stammR, trunkForm, height: P.height, runMeta, schaftHub: schaft };
    }
    // DER STAMM AUS DER KRONE (w28-stamm-krone): der Radius des Stamms eines Laubbaums aus dem Schirm seiner Krone, in der
    // Einheit der Blatt-Anker `leaves` (das Verhältnis ist skalenfrei). Der Schirm ist die Breite der Krone, wie der Förster
    // sie misst und wie die Kronen-Tafel FOREST_PACK.crown sie trägt: das Mittel ihrer Breite über `azimute` Richtungen (der
    // Abstand ihrer zwei äußersten Blätter je Richtung) — jeder Anker samt seinem Blatt: die Karte zeigt ihr Laub bis zum
    // Kern ihrer Zelle (BLATT_ATLAS_BREIT.kern × die Blatt-Größe über ihren Anker; `blattMass` = das Blatt-Maß der Stufe,
    // treeParams `_ls`: jede Stufe misst das Blatt der L0). Der Stamm: BHD = Schirm-⌀ ÷ `kd`.
    //   kd  das Verhältnis Kronen-⌀ ÷ BHD frei gewachsener Laubbäume: die Mitte des Bands 17–26 (Hemery, Savill & Pryor 2005,
    //       For. Ecol. Manage. 215: 285–294 — das Band wie am BESTAND unten zitiert; die Zeile je Art ist nicht nachgelesen:
    //       UNGEPRÜFT).
    // Der Schirm gegen die sichtbare Krone (Atlas-Alpha ≥ 0,5, dasselbe Maß über 8 Azimute, gate:pflanzen-nah (H), L0
    // Gestalt 1 im Bestand und frei, acht Bäume aus fünf Arten): im Mittel +1,8 %, −3 bis +8 % (ohne das Blatt −16 %, mit
    // der ganzen Blatt-Größe +9 %). gate:pflanzen-nah (H) „Krone/BHD" hält das Ergebnis an der sichtbaren Krone im Band.
    //   frei  der Solitär (`P.freistand`): Kronen-⌀ ÷ BHD offen gewachsener Eichen 24 (Demchik et al. 2017, GTR NRS-P-167: 3,253·BHD^2,004
    //       ft²/in → 24,4; Law, Johnson & Houf 1993: 23,2–23,5 bei BHD 60–100 cm); mit kd las die Solitär-Eiche BHD 79 cm mit 75 a
    //       (offen gewachsene Eichen 59 cm, J. White, Forest Research: Umfang 185 cm mit 75 a, 248 mit 103 a, 310 mit 138 a).
    const STAMM_KRONE = Object.freeze({ kd: 21.5, frei: 24, azimute: 8 });
    // DER KEGEL DER KONIFERE (laub-kante, 18.11.): die Krone der Konifere trägt ihr Maß — jeder Ast (der Lauf am Stamm samt allem, was
    // aus ihm wächst) steht im Kegel um die Stamm-Achse, der am Kronen-Fuß (dem tiefsten Ansatz eines Asts, nach dem Hub des Schafts)
    // den Radius `anteil` · H trägt und am Wipfel der Nadeln (H, die Nadel-Masse — nie der kahle Leit-Trieb) spitz endet. `anteil`
    // ist die Zeile der Art in der EINEN Kronen-Tafel des Pflanz-Gesetzes (FOREST_PACK.crown ÷ die Höhe der Größe 1, treeParams
    // `kroneAnteil`) — derselbe Radius, mit dem der Wald seine Stämme stellt (`forestTooClose`): die Krone schließt im Bestand, weil
    // Plan und Wuchs dieselbe Zahl lesen. Jeder Ast reicht um seinen Ansatz am Stamm bis an den Mantel: der Faktor, mit dem sein
    // weitester Punkt oder Nadel-Anker den Mantel berührt — wer ihn durchstößt, wird gestaucht, seine Nadeln mit ihm (`scale`: der
    // gestauchte Ast ist ein kleinerer Ast, seine Wedel-Karte folgt seinem Maß), wer vor ihm endet, gestreckt (die Reihe seiner
    // Fortsetzungen bricht am kleinsten Ast der Form ab, `growSkeleton` `kegelAst`) — Gestalt, Verzweigung, Nadel-Zahl und
    // Zufalls-Strom bleiben. Die Äste wachsen in Quirlen den Stamm hinab bis zum Kronen-Fuß, nach unten länger (der Kegel).
    // Befund (Kern, Same 1–3, r/H der Nadel-Anker je Zehntel der Höhe): bis hier wuchs der Quirl-Ast als Rekursion des Laub-Asts
    // (das Leit-Kind 0,72–0,8 seiner Länge je Stufe bis maxDepth) — der Schirm der Fichte maß r/H 0,42–0,51, der Tanne 0,30–0,46
    // gegen ihre Tafel 0,105 / 0,110 (gate:pflanzen-nah (H) nahm die Konifere aus); aus dem Dorf stand jede Fichte und Tanne als
    // runder Laub-Ballen vor dem Himmel (fimp:fichte:L2 kante 0,32, tanne 0,30). Ein Ast endet nie am Mantel (der Schnitt nahm der
    // Fichte 83 % ihrer Nadeln: die Spitzen der Rekursion lagen jenseits). `frei`: der Solitär trägt die breitere Krone
    // (UNGEPRÜFT, die Tafel kennt nur den Bestand).
    const KONIFERE_KEGEL = Object.freeze({ frei: 1.4, streck: 2.5 });
    function koniferenKegel(segs, leaves, runMeta, anteil, trieb, form) {
        if (!(anteil > 0))
            throw new Error("[phyto] der Kegel der Konifere: die Krone ihrer Art fehlt (kroneAnteil, KERN-PFLICHT)");
        let H = 0;
        for (const l of leaves) H = Math.max(H, l.pos[1]);
        if (!(H > 0)) return;
        // die Spitze des Kegels steht einen Jahrestrieb (`trieb`, der Quirl-Abstand) über der Nadel-Masse: der oberste Quirl trägt
        // seine kurzen Äste (ein Kegel, der an der Nadel-Spitze endet, nahm ihnen jedes Maß — kahle Stange)
        const Hk = H + (trieb > 0 ? trieb : 0);
        const { istStamm, astVon } = stammUndAst(runMeta);
        const aeste = new Map(); // Ast → { a: Ansatz, pkt: Set der Punkte (Arrays, je eines nur einmal) }
        const ast = (r) => {
            const w = astVon(r);
            if (w < 0 || istStamm(w)) return null;
            let A = aeste.get(w);
            if (!A) aeste.set(w, (A = { a: null, pkt: new Set(), nadeln: [] }));
            return A;
        };
        for (const s of segs) {
            const A = ast(s.runId);
            if (!A) continue;
            if (!A.a && s.runId === astVon(s.runId)) A.a = s.p0.slice();
            A.pkt.add(s.p0);
            A.pkt.add(s.p1);
        }
        for (const l of leaves) {
            const A = l.run == null ? null : ast(l.run);
            if (A) {
                A.pkt.add(l.pos);
                A.nadeln.push(l);
            }
        }
        let yFuss = H;
        for (const A of aeste.values()) if (A.a && A.nadeln.length) yFuss = Math.min(yFuss, A.a[1]);
        if (!(yFuss < H)) return;
        // DIE FORM DES MANTELS (landmarken-9): r(t) = anteil · H · t^form, t der Abstand vom Wipfel als Anteil der Kronen-Länge —
        // form 1 der Kegel (Fichte, Tanne, Mammut: byte-gleich), ½ das Paraboloid der gewölbten Krone (die Kiefer), die Zeile der
        // Krone in FOREST_PACK.kronenForm (treeParams `kronenForm`)
        const R = (y) => anteil * H * Math.pow(Math.min(1, Math.max(0, (Hk - y) / (Hk - yFuss))), form);
        for (const A of aeste.values()) {
            if (!A.a) continue;
            const a = A.a;
            const P = [...A.pkt];
            const haelt = (f) =>
                P.every((q) => {
                    const x = a[0] + (q[0] - a[0]) * f,
                        y = a[1] + (q[1] - a[1]) * f,
                        z = a[2] + (q[2] - a[2]) * f;
                    return Math.hypot(x - a[0], z - a[2]) <= R(y) + 1e-9; // um den Stamm an seinem Ansatz (der Leit-Trieb wankt)
                });
            // der Ast reicht bis an den Mantel: zu lang gestaucht, zu kurz gestreckt (höchstens `KONIFERE_KEGEL.streck`, die
            // Reihe seiner Fortsetzungen endet am kleinsten Ast der Form vor ihrer Summe)
            let lo = 0,
                hi = 1;
            if (haelt(1)) {
                if (haelt(KONIFERE_KEGEL.streck)) lo = hi = KONIFERE_KEGEL.streck;
                else ((lo = 1), (hi = KONIFERE_KEGEL.streck));
            }
            for (let i = 0; i < 12; i++) {
                const m = (lo + hi) / 2;
                if (haelt(m)) lo = m;
                else hi = m;
            }
            for (const q of P) {
                q[0] = a[0] + (q[0] - a[0]) * lo;
                q[1] = a[1] + (q[1] - a[1]) * lo;
                q[2] = a[2] + (q[2] - a[2]) * lo;
            }
            if (lo < 1) for (const l of A.nadeln) l.scale *= lo; // (gestreckt behält die Nadel ihr Maß, wie der Ast seine Stärke)
        }
    }
    // DER STAMM UND SEINE ÄSTE (die Teilung des Wuchses, gelesen vom Kegel der Konifere und von der Form des Lebenslaufs): der Stamm ist
    // die Kette der Leit-Läufe von der Wurzel (Lauf 0 und jedes Leit-Kind eines Stamm-Laufs), ein Ast der Lauf, der am Stamm ansetzt,
    // samt allem, was aus ihm wächst (`astVon`: der Ast eines Laufs; ein Lauf < 0 — über der Kappe — zählt zum Stamm).
    function stammUndAst(runMeta) {
        const stamm = new Map();
        const istStamm = (r) => {
            if (r < 0) return true;
            let v = stamm.get(r);
            if (v === undefined) {
                const m = runMeta[r];
                v = !m || m.parentRun < 0 || (m.isLead && istStamm(m.parentRun));
                stamm.set(r, v);
            }
            return v;
        };
        const astVon = (r) => {
            while (r >= 0 && runMeta[r] && !istStamm(runMeta[r].parentRun)) r = runMeta[r].parentRun;
            return r;
        };
        return { istStamm, astVon };
    }
    // DIE FORM DES LEBENSLAUFS (karte2.leben.pflanzen.lebenslauf#2, `L` = baumLebenslauf): der gewachsene Baum (Wuchs, Hub, Kegel —
    // byte-gleich der Baum ohne Alter) nimmt die Gestalt seines Alters an, die Höhe bleibt die der Vorlage (die Welt pflanzt ihn in
    // `alter` × seiner Größe: die Höhe folgt der Ertragstafel). (1) DER KRONENANSATZ: der tiefste Ast-Ansatz am Stamm kb rückt auf
    // kb · L.ansatz — der Stamm darunter und die Krone darüber strecken sich lotrecht (der Jungwuchs trägt die Krone bis zum Grund, der
    // Altbaum astet sich höher). (2) DIE BREITE: jeder Ast streckt sich quer um seinen Ansatz am Stamm (`stammUndAst`; der Stamm bleibt
    // die Achse) mit L.breite · (1 − L.kegel · u) · (1 + L.kuppel · u²), u die Höhe in der Krone (0 am Ansatz, 1 am Wipfel): jung
    // schmal und spitz (der Kegel um den Wipfeltrieb), alt breit mit flacher Kuppel. (3) DIE TOTÄSTE: im Altbaum stirbt der untere
    // Kranz — das Laub unter u < L.tot fällt, seine Äste stehen kahl (die Selbstastung im Gang). `blaetter` = Laub und die Anker über
    // der Kappe (sie messen den Schirm, aus dem der Stamm folgt); der Ast trägt Laub und Anker an seinen Punkten mit. Rückgabe: der
    // Faktor des Stamms unter dem Ansatz (`unten`), mit dem der Hub des Schafts reist.
    function lebenslaufForm(segs, laub, schirm, runMeta, L) {
        let H = 0,
            kb = Infinity;
        const erst = new Set();
        for (const s of segs) {
            H = Math.max(H, s.p0[1], s.p1[1]);
            if (erst.has(s.runId)) continue;
            erst.add(s.runId);
            const m = runMeta[s.runId];
            if (m && m.parentRun === 0) kb = Math.min(kb, s.p0[1]);
        }
        for (const l of laub) H = Math.max(H, l.pos[1]);
        if (!(kb > 1e-6) || !(H > kb))
            throw new Error(
                "[phyto] die Form des Lebenslaufs: der Baum trägt keinen Ast am Stamm (Kronenansatz, KERN-PFLICHT)"
            );
        const kb2 = Math.min(kb * L.ansatz, H * LEBENSLAUF.ansatzMax);
        const [unten, oben] = [kb2 / kb, (H - kb2) / (H - kb)];
        const { istStamm, astVon } = stammUndAst(runMeta);
        // der Ansatz jedes Asts am Stamm (vor der Form): der erste Punkt seines Laufs
        const ansatz = new Map();
        for (const s of segs)
            if (!ansatz.has(s.runId) && s.runId === astVon(s.runId)) ansatz.set(s.runId, s.p0.slice());
        const lot = (y) => (y >= kb ? kb2 + (y - kb) * oben : y > 0 ? y * unten : y);
        const quer = (y2) => {
            const u = Math.min(1, Math.max(0, (y2 - kb2) / (H - kb2)));
            return L.breite * (1 - L.kegel * u) * (1 + L.kuppel * u * u);
        };
        const gesehen = new Set();
        const forme = (q, run) => {
            if (gesehen.has(q)) return;
            gesehen.add(q);
            const y2 = lot(q[1]);
            const w = run == null || istStamm(run) ? -1 : astVon(run);
            const a = w >= 0 ? ansatz.get(w) : null;
            if (a) {
                const k = quer(y2);
                q[0] = a[0] + (q[0] - a[0]) * k;
                q[2] = a[2] + (q[2] - a[2]) * k;
            }
            q[1] = y2;
        };
        for (const s of segs) {
            forme(s.p0, s.runId);
            forme(s.p1, s.runId);
        }
        for (const l of laub) forme(l.pos, l.run);
        for (const l of schirm) forme(l.pos, l.run);
        // der untere Kranz: gemessen über die Länge der belaubten Krone (vom tiefsten Blatt zum Wipfel)
        let yL = H;
        for (const l of laub) yL = Math.min(yL, l.pos[1]);
        if (L.tot > 0 && H > yL)
            for (const liste of [laub, schirm]) {
                const lebt = liste.filter((l) => (l.pos[1] - yL) / (H - yL) >= L.tot);
                liste.length = 0;
                for (const l of lebt) liste.push(l);
            }
        return unten;
    }
    function stammAusKrone(leaves, blattMass, frei) {
        const breite = kronenSchirm(leaves, blattMass);
        if (!(breite > 0)) throw new Error("[phyto] der Stamm aus der Krone: die Krone spannt keinen Schirm");
        return breite / 2 / (frei ? STAMM_KRONE.frei : STAMM_KRONE.kd);
    }
    // DER SCHIRM DER KRONE (der EINE Messer: der Stamm aus der Krone, der Mantel der Laubkrone, das Bildpaar der Werkbank
    // `referenz bildpaar`): das Mittel ihrer Breite über STAMM_KRONE.azimute Richtungen, je Anker samt dem Kern seines Blatts
    // (`kern` × Blatt-Größe ÷ Blatt-Maß der Stufe; `kern` 0 die Spanne der Anker allein) — in der Einheit der Anker
    function kronenSchirm(leaves, blattMass, kern = BLATT_ATLAS_BREIT.kern) {
        const N = STAMM_KRONE.azimute,
            ls = blattMass > 0 ? blattMass : 1;
        let breite = 0;
        for (let k = 0; k < N; k++) {
            const c = Math.cos((k * Math.PI) / N),
                s = Math.sin((k * Math.PI) / N);
            let lo = Infinity,
                hi = -Infinity;
            for (const l of leaves) {
                const u = l.pos[0] * c + l.pos[2] * s,
                    b = (kern * l.scale) / ls;
                if (u - b < lo) lo = u - b;
                if (u + b > hi) hi = u + b;
            }
            breite += hi - lo;
        }
        return breite / N;
    }
    // DER MANTEL DER LAUBKRONE (phyto1, leben.pflanzen.arten#1): im Bestand nimmt der Nachbar die Seite — die Krone eines Laubbaums
    // wächst nie über den Radius ihrer Zeile der EINEN Kronen-Tafel (`anteil` · H, FOREST_PACK.crown ÷ die Höhe der Größe 1, treeParams
    // `kroneAnteil`; dieselbe Zahl, mit der der Wald seine Stämme stellt, wie der Kegel der Konifere). Ist ihr Schirm (`kronenSchirm`)
    // breiter, rückt jeder Ast quer zu seinem Ansatz am Stamm (`stammUndAst`, der Stamm bleibt die Achse, die Höhe bleibt), bis der Schirm
    // die Zeile trägt; die schmalere Krone bleibt, wie sie wuchs (die Gestalt behält ihren Wurf). Der Stamm folgt danach aus dem Schirm.
    // Band: Tallo, Jucker et al. 2022 (GCB 28:5254) — Hängebirke Kronenbreite ÷ Höhe 0,21·0,24·0,29 (Europa, n 641); vorher wuchs sie
    // 0,53 (ihr Wuchs hat kein Breiten-Gesetz; die Regler tragen sie nicht, landmarken-9).
    function laubMantel(segs, laub, schirm, runMeta, anteil, H, blattMass) {
        const alle = schirm.length ? laub.concat(schirm) : laub;
        const soll = 2 * anteil * H;
        const { istStamm, astVon } = stammUndAst(runMeta);
        const ansatz = new Map();
        for (const s of segs)
            if (!ansatz.has(s.runId) && s.runId === astVon(s.runId)) ansatz.set(s.runId, s.p0.slice());
        // der Schirm ist Spanne der Anker + Saum der Blätter: die Spanne rückt mit k, der Saum bleibt (zwei Züge: der Ansatz liegt nicht
        // genau auf der Achse)
        for (let zug = 0; zug < 2; zug++) {
            const ist = kronenSchirm(alle, blattMass);
            if (!(ist > soll * 1.001)) return;
            const spanne = kronenSchirm(alle, blattMass, 0);
            const k = Math.max(0.05, (soll - (ist - spanne)) / spanne);
            const gesehen = new Set();
            const quer = (q, run) => {
                if (gesehen.has(q)) return;
                gesehen.add(q);
                const w = run == null || istStamm(run) ? -1 : astVon(run);
                const a = w >= 0 ? ansatz.get(w) : null;
                if (!a) return;
                q[0] = a[0] + (q[0] - a[0]) * k;
                q[2] = a[2] + (q[2] - a[2]) * k;
            };
            for (const s of segs) {
                quer(s.p0, s.runId);
                quer(s.p1, s.runId);
            }
            for (const l of alle) quer(l.pos, l.run);
        }
    }

    // DER STROM EINES GENOMS (w4-b-pflanzen): xorshift32 über dem FNV-1a-Zustand `h` seines Namens (`<Raum>|<Same>#<Strom>`,
    // 0 → 1) — die EINE Quelle des Sub-Stroms für den Wirt (`_rollGenome(...).seq`) und den Wald-Faden (der Wuchs eines
    // Bauplans, voxel-worker `wuchs`: der Wirt schickt nur den Zustand).
    function genomStrom(h) {
        h = h || 1;
        return () => {
            h ^= h << 13;
            h >>>= 0;
            h ^= h >> 17;
            h ^= h << 5;
            h >>>= 0;
            return h / 4294967296;
        };
    }
    // DER WUCHS ALS ZAHLEN (w4-b-pflanzen, Lehre 24): das Skelett von `growSkeleton` in EINEM Float64Array — der Kopf
    // (Segmente · Blätter · Läufe · trunkR · trunkForm · height · schaftHub), je Segment 14, je Blatt 15, je Lauf 2 Zahlen
    // (ein Lauf ohne Eintrag NaN). Per Transfer vom Wald-Faden zum Wirt; `wuchsEntpacken` gibt dasselbe Skelett zurück, Feld für
    // Feld in derselben Reihe (gate:worker-dichte Teil B vergleicht Faden und Haupt-Faden Wort für Wort).
    const WUCHS_ZAHLEN = Object.freeze({ kopf: 7, seg: 14, blatt: 15, lauf: 2 });
    function wuchsPacken(w) {
        const Z = WUCHS_ZAHLEN;
        let nL = 0;
        for (const k in w.runMeta) nL = Math.max(nL, Number(k) + 1);
        const f = new Float64Array(Z.kopf + w.segs.length * Z.seg + w.leaves.length * Z.blatt + nL * Z.lauf);
        f.set([w.segs.length, w.leaves.length, nL, w.trunkR, w.trunkForm, w.height, w.schaftHub]);
        let o = Z.kopf;
        for (const s of w.segs) {
            f.set([s.p0[0], s.p0[1], s.p0[2], s.p1[0], s.p1[1], s.p1[2], s.r0, s.r1, s.depth], o);
            f.set([s.sway0, s.sway1, s.phase, s.omega, s.runId], o + 9);
            o += Z.seg;
        }
        for (const l of w.leaves) {
            f.set([l.pos[0], l.pos[1], l.pos[2], l.dir[0], l.dir[1], l.dir[2], l.up[0], l.up[1], l.up[2]], o);
            f.set([l.scale, l.sway, l.phase, l.omega, l.needle ? 1 : 0, l.run], o + 9);
            o += Z.blatt;
        }
        for (let i = 0; i < nL; i++, o += Z.lauf) {
            const m = w.runMeta[i];
            f[o] = m ? m.parentRun : NaN;
            f[o + 1] = m && m.isLead ? 1 : 0;
        }
        return f;
    }
    function wuchsEntpacken(f) {
        const Z = WUCHS_ZAHLEN;
        const [nS, nB, nL] = [f[0], f[1], f[2]];
        const segs = new Array(nS);
        const leaves = new Array(nB);
        const runMeta = {};
        let o = Z.kopf;
        for (let i = 0; i < nS; i++, o += Z.seg)
            segs[i] = {
                p0: [f[o], f[o + 1], f[o + 2]],
                p1: [f[o + 3], f[o + 4], f[o + 5]],
                r0: f[o + 6],
                r1: f[o + 7],
                depth: f[o + 8],
                sway0: f[o + 9],
                sway1: f[o + 10],
                phase: f[o + 11],
                omega: f[o + 12],
                runId: f[o + 13],
            };
        for (let i = 0; i < nB; i++, o += Z.blatt)
            leaves[i] = {
                pos: [f[o], f[o + 1], f[o + 2]],
                dir: [f[o + 3], f[o + 4], f[o + 5]],
                up: [f[o + 6], f[o + 7], f[o + 8]],
                scale: f[o + 9],
                sway: f[o + 10],
                phase: f[o + 11],
                omega: f[o + 12],
                needle: f[o + 13] === 1,
                run: f[o + 14],
            };
        for (let i = 0; i < nL; i++, o += Z.lauf)
            if (!Number.isNaN(f[o])) runMeta[i] = { parentRun: f[o], isLead: f[o + 1] === 1 };
        return { segs, leaves, trunkR: f[3], trunkForm: f[4], height: f[5], runMeta, schaftHub: f[6] };
    }

    // ── MODUL-HELFER (für die Asset-Montage, geteilt von den Bau-Funktionen unten) ──
    function _vnorm(a) {
        const l = Math.hypot(a[0], a[1], a[2]) || 1e-9;
        return [a[0] / l, a[1] / l, a[2] / l];
    }
    function _vcross(a, b) {
        return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    }

    // DIE NAHT DER FAMILIEN: der Pflanzen-Kern steht in Familien nach seinen Gesetzen — phyto-blatt.js (Blatt-Atlas, Zweig,
    // Laub-Karten, Kronen-Lagen, Blüte), phyto-geruest.js (Rinde, Röhre, Fels, Kristall), phyto-wald.js (Bestand, Rodung,
    // Ertrag, Saum, Boden-Band, Streu), phyto-wetter.js (Wetter-Tafeln, Wind am Ort, Lagen, Fronten), phyto-karte.js
    // (Rahmen, Karten-Tiefe, Blende, Saum-Ringe, Mips, BC-Codec), phyto-budget.js (das Budget-Gesetz), phyto-jahr.js
    // (Wind des Baums, Krone und Halm im Jahr, Phänologie, Herbst, Acker, Riff, Laub-Licht, Halm, Boden-Stoffe); hier
    // die Gestalt (Wuchs, Phänotyp, treeParams, Lebenslauf, Wuchs am Bild). Sie laden vor dieser Datei (cores.manifest.json
    // `scripts`), legen ihre Namen auf die Naht, und hier bindet jede die Namen der anderen; der Namensraum bleibt EINER.
    const N = root.__phytoNaht;
    if (!N)
        throw new Error("phyto-core: die Familien fehlen (phyto-*.js laden vor phyto-core.js — cores.manifest.json)");
    const {
        BLATT_ATLAS_BREIT,
        BLATT_ATLAS_WEDEL,
        BLATT_ATLAS_GROSS,
        BLATT_ATLAS_WEIDE,
        BLATT_ATLAS_ZELLE,
        ZWEIG_BLATT,
        ZWEIG_GROSS,
        ZWEIG_WEIDE,
        WEDEL_ZWEIG,
        bakeLeafAtlasCanvas,
        bakeLeafAtlasBild,
        blattAtlasFracht,
        buildFoliageQuads,
        KRONEN_NORMALE,
        kronenNormalen,
        kronenPartien,
        kronenLagen,
        lagenZaehler,
        quadLagen,
        superR,
        LEAF_SHAPES,
        BLUETEN_BLATT,
        SAFTMAL_GESETZ,
        bluetenSaftmal,
        BLATT_UNTERSEITE,
        buildLeafBlades,
        buildBoulderGeometry,
        buildBarkTubeArrays,
        buildCrystalPointGeometry,
        impostorFrame,
        karteRingHalbe,
        karteTiefe,
        karteTiefeVersatz,
        forestCellRng,
        FOREST_STAND,
        FREISTAND,
        forestSeitenlicht,
        BESTAND,
        bestandArt,
        STRAUCH_WUCHS,
        solitaerGestalt,
        RODUNG_GESETZ,
        rodungHaeuser,
        rodungKoepfe,
        rodungRadius,
        rodungRing,
        rodungOrte,
        rodungAnteil,
        rodungLeute,
        rodungParzelle,
        rodungFaktor,
        farbeLab,
        rodungBildpaar,
        forestStandDensity,
        forestGeburt,
        forestNicheWeights,
        forestOktavMittel,
        forestBestand,
        forestKronenDeckung,
        forestDachDichte,
        forestDachImBlick,
        FOREST_STUFE,
        forestStufe,
        forestNische,
        FOREST_ERTRAG,
        forestErtragKurve,
        forestErtragGroesse,
        WALD_ALTERSKLASSEN,
        forestAlterStufe,
        forestFleckPhase,
        forestTreeSize,
        forestMammutRoll,
        forestSizeAndMammut,
        FOREST_TOPOLOGY,
        FOREST_PACK,
        forestLichtung,
        forestSchluss,
        forestWaldgrenze,
        forestOrt,
        forestHangWald,
        forestOrtAbstand,
        FOREST_LAB,
        FOREST_SPECIES,
        forestLabToHost,
        forestHostToLab,
        forestGridKey,
        forestTooClose,
        forestPrioWins,
        forestCrownClear,
        FOREST_URTEIL_REIHE,
        FOREST_URTEIL_REICH,
        forestSteht,
        forestSchicht,
        forestStehende,
        forestVorher,
        forestKammKronen,
        KAMM_FELDER,
        SCATTER_STRATUM,
        scatterStratum,
        planForestCell,
        lodDitherIGN,
        lodCrossfadeMask,
        vn2,
        fbm2,
        barkProfile,
        BIRKEN_RINDE,
        STUFEN_BILD_PX,
        RINDEN_GITTER,
        buildTubeGesetz,
        WX_GESETZ,
        WX_VIS,
        WX_LICHT,
        WIND_FELD,
        WETTER_LAGE,
        lageWaerme,
        windRichtung,
        windGrund,
        MEER_FERNE,
        meerIndexK,
        wetterSturmKlima,
        wetterSturmJahr,
        wetterAt,
        RECHNUNG_ZAHL,
        frontForm,
        stufenGewichte,
        naturMisch,
        frontTafel,
        LAGE_FENSTER,
        WETTER_ORT,
        wetterFeldAm,
        windWeg,
        windProfil,
        KARTEN_GESETZ,
        karteGlaetteGaenge,
        karteRinge,
        karteSaumRinge,
        karteSaumSchluessel,
        karteSaumMuster,
        karteMasse,
        karteRang,
        impostorMips,
        bc1Kodiere,
        bc3Kodiere,
        bcDekodiere,
        bodenBand,
        bodenGewicht,
        BUDGET_GESETZ,
        LOOK_KLASSEN,
        budgetLook,
        budgetRegler,
        budgetStoff,
        budgetSeh,
        budgetFuellFarbe,
        budgetSeite,
        budgetGlut,
        budgetSippe,
        budgetGestaltVersatz,
        budgetSippen,
        budgetWurf,
        budgetZeile,
        kerneVereinen,
        budgetFrei,
        budgetErzwingen,
        WIND_GESETZ,
        boeTempo,
        stammDurchmesser,
        windSchlankheit,
        windSchlankheitAchse,
        windAusschlag,
        WIND_ZAHLEN,
        KRONE_JAHR,
        kroneImJahr,
        kroneJahrTeile,
        KRONE_BLICK,
        kroneImBlick,
        HALM_JAHR,
        halmImJahr,
        PHAENO_GESETZ,
        phaenoArt,
        gruenSumme,
        laubImJahr,
        bluehImJahr,
        KAETZCHEN_GESETZ,
        kaetzchenArt,
        kaetzchenKopplung,
        HERBST_GESETZ,
        herbstArtVon,
        herbstStuetze,
        herbstTon,
        herbstVersatz,
        herbstImJahr,
        LAUB_MISCHUNG,
        laubGebacken,
        ACKER_GESETZ,
        ackerBestand,
        ackerStand,
        ackerTage,
        RIFF_GESETZ,
        riffGradWochen,
        riffJahr,
        riffReihe,
        WIND_GLSL,
        LAUB_LICHT,
        laubDurchlass,
        HALM_GESETZ,
        halmLinie,
        halmQuer,
        halmAder,
        halmNarbe,
        streuPcg,
        streuPcgFloat,
        streuZelle,
        BODEN_STOFF_GESETZ,
        kleeStufe,
        bodenStoffe,
        STREU_WURF,
        streuRang,
        streuRangDerZelle,
        streuDeckelNachRangBricht,
        streuRegion,
        BESTAND_DICHTE,
        bestandesLai,
        lichtUnterDach,
        bestandDichte,
        bestandDichteHaelt,
        naeslundHoehe,
        kronenRadius,
        bestandBaeume,
        bestandBaeumeHaelt,
        BESTAND_KACHEL,
        bestandKachel,
        bestandZelle,
        pflanzLosHaelt,
        DICHTE,
        DICHTE_TYPEN,
        dichteParameter,
    } = N;

    // ─── DIE REZEPT→PARAMETER-PIPELINE (DAS NEUE KLEID — byte-treu aus der Vorlage) ───
    // Die Vorlage baut JEDEN Baum aus 5 Reglern (api/slim/trop/delta/leaf = das Rezept) über
    // GENAU zwei Funktionen: `phenotype()` leitet den Art-Charakter ab (Höhe/Rinde/Krone/…),
    // `deriveParamsPlant()` (hier `treeParams`) fügt Saat-Jitter + LOD hinzu → der P-Vektor für
    // `growSkeleton`. KEIN Nachbauen der Rezepte mehr — die 5 Regler fliessen durch DIESE eine
    // Quelle (Studio + Foundry-Worker lesen sie; foundry-core `deriveParamsPlant` delegiert seinen
    // Baum-Zweig hierher, K24). Portiert 1:1 aus phytogenesis v38 (`phenotype` Z.1058,
    // `deriveParamsPlant` Tree-Zweig Z.1105) — THREE-frei (der Farb-Wurf ist `hexOffsetHSL`, die
    // r128-Arithmetik). Die Zufalls-Zieh-REIHENFOLGE ist exakt die der Vorlage → derselbe Same ⇒
    // dieselbe Gestalt.
    // DER SCHAFT TRÄGT DIE HÖHE (K20): der gewachsene Baum wird so hoch, dass sein Wipfel (der höchste Strang des
    // Skeletts — dasselbe Skelett in jeder Stufe, kein Sprung zwischen L0 und L1) bei `ziel` steht, und zwar im Schaft:
    // der Stamm-Lauf (Lauf 0) streckt sich unter dem tiefsten Ast-Ansatz yb, jeder andere Lauf und jedes Blatt rückt
    // starr um ziel − h0 (auch die hängende Rute). Die Krone bleibt, wie sie wuchs — Breite, Lagen, Blatt-Zahl: die
    // Kronen-Deckung von oben (forestKronenDeckung) und die Kosten bleiben —, der Bestandsbaum steht auf seinem langen
    // Schaft (die Buche trägt ihre Krone im oberen Drittel). Der gestreckte Schaft behält die Ring-Teilung seines
    // Wuchses (je gestrecktem Strang so viele Teile, wie er länger wurde — der Wurzelanlauf bleibt rund). Der Schaft
    // wächst nur: ein Baum, dessen Wipfel schon höher steht, bleibt, wie er wuchs (ein gestauchter Schaft zog die Krone
    // in den Stamm-Abschnitt der Rinden-Linse). Punkte, die sich Stränge teilen, rücken genau einmal. Rückgabe: der Hub ziel − h0
    // (Vorlagen-Einheiten; 0, wo der Schaft nicht wächst).
    // Mit `ziel` null und `fuss` (der Solitär und der Trauf, FREISTAND.fuss) behält der Baum seine gewachsene Höhe h0, und die
    // Krone streckt sich lotrecht über [kb, h0], bis ihr tiefster Punkt (Ast-Ansatz oder hängendes Blatt, yk) bei fuss · h0 steht:
    // mit a = (yk − yb) / (h0 − yb) ist kb = (fuss · h0 − a · h0) / (1 − a) — der Stamm unter ihr wird kürzer (laub-kante-4,
    // der Waldmantel; bis dahin hob der Ansatz die Krone nur und senkte sie nie).
    // Mit `krone` (der Bestand, BESTAND.krone) hebt der Hub Stamm UND Krone: der Ast-Ansatz yb steht danach bei (1 − krone) ×
    // ziel, der Stamm streckt sich bis dorthin, und die Krone [yb, h0] streckt sich lotrecht über [(1 − krone) · ziel, ziel] —
    // ein Bestandsbaum trägt seine Krone über den oberen Teil seiner Höhe, nie als Ballen auf dem Stiel (Spike T1). Dann
    // ist der Hub DES SCHAFTS nur, was der Stamm unter der Krone wuchs (kb − yb): die gestreckte Krone ist Krone, und die
    // Sichthöhe (Höhe ohne Hub, der Wirt `_foundryGruppenHoehe`) misst sie mit — sonst las die Stufenwahl die Bestands-
    // Buche mit 8–9 statt 16–18 m und die Eiche unter der Referenz-Höhe (T2-Nachbesserung, gate:foundry-crossfade).
    // DIE JUGEND trägt den Hub ihres Stands wie der gewachsene Baum — ihre Krone bis zum Grund gibt ihr danach die Form des
    // Lebenslaufs (`lebenslaufForm`: der Kronenansatz × alter, lebenslauf#2). Bis lebenslauf#2 wuchs der Jungwuchs ohne Hub,
    // jeder Punkt × (h0 + dh) / h0 um den Fuß: der junge Baum war der verkleinerte Altbaum (Eiche 1 · 10 · 50 a dasselbe Skelett,
    // Kronenbreite ÷ Höhe 0,61, breiter als der gewachsene 0,38). Den Riesenhalm (w12: der Hub hob die kleine Krone auf einen
    // kahlen Schaft, Tanne @0,06 Kronen-Fuß 0,51 H) hält die Form fern — der Ansatz fällt mit dem Alter.
    function schaftHub(segs, leaves, runMeta, ziel, krone, fuss) {
        let h0 = 0,
            yb = Infinity;
        const erst = new Set();
        for (const s of segs) {
            h0 = Math.max(h0, s.p0[1], s.p1[1]);
            if (erst.has(s.runId)) continue;
            erst.add(s.runId);
            const m = runMeta[s.runId];
            if (m && m.parentRun === 0) yb = Math.min(yb, s.p0[1]);
        }
        if (!(yb > 1e-6) || !(h0 > yb)) return 0;
        const dh = ziel === null ? 0 : ziel - h0;
        const frei = ziel === null && fuss > 0 && fuss < 1;
        if (!(dh > 0) && !frei) return 0;
        const streck = (yb + dh) / yb;
        let kb = krone > 0 ? (1 - krone) * (h0 + dh) : 0;
        if (frei) {
            let yk = yb;
            for (const l of leaves) yk = Math.min(yk, l.pos[1]);
            const a = (yk - yb) / (h0 - yb);
            kb = Math.max(1e-3 * h0, (fuss * h0 - a * h0) / (1 - a));
        }
        const kStreck = kb > 0 ? (h0 + dh - kb) / (h0 - yb) : 0;
        const laenge = (q) => Math.hypot(q.p1[0] - q.p0[0], q.p1[1] - q.p0[1], q.p1[2] - q.p0[2]);
        const vorher = segs.map((q) => (q.runId === 0 ? laenge(q) : 0));
        const gesehen = new Set();
        const hebe = (q, stamm) => {
            if (gesehen.has(q)) return;
            gesehen.add(q);
            if (kb > 0) {
                if (!stamm || q[1] >= yb) q[1] = kb + (q[1] - yb) * kStreck;
                else if (q[1] > 0) q[1] *= kb / yb;
            } else if (!stamm || q[1] >= yb) q[1] += dh;
            else if (q[1] > 0) q[1] *= streck;
        };
        for (const q of segs) {
            hebe(q.p0, q.runId === 0);
            hebe(q.p1, q.runId === 0);
        }
        for (const l of leaves) hebe(l.pos, false);
        const lerp = (a, b, t) => a + (b - a) * t;
        const alle = segs.slice();
        segs.length = 0;
        alle.forEach((q, i) => {
            const n = vorher[i] > 0 ? Math.max(1, Math.round(laenge(q) / vorher[i])) : 1;
            if (n === 1) return void segs.push(q);
            let a = q.p0;
            for (let j = 1; j <= n; j++) {
                const t0 = (j - 1) / n,
                    t1 = j / n;
                const b =
                    j === n
                        ? q.p1
                        : [lerp(q.p0[0], q.p1[0], t1), lerp(q.p0[1], q.p1[1], t1), lerp(q.p0[2], q.p1[2], t1)];
                segs.push(
                    Object.assign({}, q, {
                        p0: a,
                        p1: b,
                        r0: lerp(q.r0, q.r1, t0),
                        r1: lerp(q.r0, q.r1, t1),
                        sway0: lerp(q.sway0, q.sway1, t0),
                        sway1: lerp(q.sway0, q.sway1, t1),
                    })
                );
                a = b;
            }
        });
        return kb > 0 ? Math.max(0, kb - yb) : dh;
    }

    function treePhenotype(api, slim, trop, delta, leaf, typ) {
        const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
        const lerp = (a, b, t) => a + (b - a) * t;
        const conif = clamp((api - 0.62) / 0.2, 0, 1);
        const isCon = conif > 0.5,
            isShrub = api < 0.22;
        const weep = !isCon && !isShrub ? clamp((trop - 0.5) / 0.4, 0, 1) : 0;
        let height = lerp(2.2, 6.0, api * 0.35 + leaf * 0.3 + (1 - slim) * 0.35);
        if (isCon) height *= 1.4;
        // `typ` (B9): die Rinde der Art (`artPhaenotyp`) — ohne ihn wählen die Schwellen der Dials, die die Art trägt
        const barkType =
            typ ||
            (isShrub
                ? "smooth"
                : isCon
                  ? slim < 0.4
                      ? "sequoia"
                      : "conifer"
                  : weep > 0.4
                    ? "willow"
                    : slim > 0.66
                      ? "birch"
                      : "oak");
        if (barkType === "sequoia") height *= 1.6;
        if (isShrub) height = lerp(1.5, 2.6, leaf * 0.5 + 0.5);
        const oakness = clamp((1 - slim) * 1.5, 0, 1) * (1 - conif) * (1 - weep * 0.7);
        const lwsc = isCon ? 0.085 : lerp(0.16, 0.44, clamp((1 - slim * 0.65) * (1 - weep * 0.55), 0, 1));
        const leafShape = {
            m: 2 + 7 * oakness,
            n1: lerp(1.0, 0.7, oakness),
            n2: lerp(1.0, 0.55, oakness),
            n3: lerp(1.0, 0.55, oakness),
            a: 1,
            b: 1,
            wsc: lwsc,
        };
        const BC = {
            oak: [0x3a2c1e, 0x6a5a44],
            conifer: [0x4a2c1a, 0x6a4a30],
            sequoia: [0x6a3a26, 0x9a5e3c],
            birch: [0x84837d, 0x8f8e88], // Betulin-Weiß roh 0,51/0,56 (Natur ~0,5 — 0xe6 lag bei 0,90: Gips)
            willow: [0x4a4438, 0x665e4c],
            smooth: [0x3a2c1e, 0x5a4a34],
        };
        const LC = {
            oak: 0x4a7a2c,
            conifer: 0x2e5526,
            sequoia: 0x3a6a30,
            birch: 0x6a8e37, // Laubkrone im Band der Karte 0,15–0,26 (Betts & Ball 1997, BOREAS: Espe 0,15): 0x8ab84a trug den Baum auf 0,294, derselbe Ton linear × 0,57
            willow: 0x6a9a3a,
            smooth: 0x4a7a2c,
        };
        const bc = BC[barkType];
        const ph = {
            kind: isShrub ? "shrub" : "tree",
            conifer: isCon,
            height,
            barkType,
            leafShape,
            barkA: bc[0],
            barkB: bc[1],
            leafCol: LC[barkType],
            coniferDroop: isCon ? clamp(0.13 + trop * 0.25, 0.05, 0.5) : undefined,
            // der Quirl-Abstand (Anteil der Form-Höhe): Fichte 0,0395 · Tanne 0,0385 → ~1 m im Welt-Maß, ein Quirl je zwei bis drei
            // Jahrestrieben (Picea abies / Abies alba im Altbestand 0,3–0,5 m je Jahr; UNGEPRÜFT je Art) — bis laub-kante
            // 0,10–0,15 (2,9 m, sieben Quirle je Baum: im Kegel standen sie als Büschel am kahlen Stamm)
            whorlSpacing: isCon ? lerp(0.035, 0.05, 1 - leaf) : undefined,
            crownBase: isCon
                ? lerp(0.1, 0.48, clamp((0.55 - slim) / 0.45, 0, 1))
                : isShrub
                  ? 0
                  : lerp(0, 0.32, clamp((api - 0.25) * 1.6, 0, 1)),
            flare: isShrub ? 0.14 : lerp(0.16, 0.52, 1 - slim),
            roots: Math.round(lerp(4, 6, 1 - slim)),
            basalStems: isShrub ? Math.round(lerp(STRAUCH_WUCHS.triebe[0], STRAUCH_WUCHS.triebe[1], api / 0.22)) : 1,
            maxDepth: Math.round(lerp(7, 10, leaf * 0.4 + slim * 0.3 + api * 0.3)),
            windGain: isCon ? lerp(0.45, 0.7, slim) : lerp(0.85, 1.3, slim * 0.5 + weep * 0.5),
            // der Kronen-Anteil im Bestand (der Schaft-Hub, BESTAND.krone): das Gesetz; die Lichtbaumart trägt ihre Zeile (die Kiefer)
            kroneBestand: BESTAND.krone,
        };
        // DIE KRONE DER KONIFERE AUS IHREM PHÄNOTYP (fachwerk-buehne, gate:studio-huelle H3): die Dials machen jeden Baum zur
        // Konifere (api > 0,72), ihre Zeile der Kronen-Tafel trug bis hier nur die Art (`art.ph.krone`) — die Eiche des Terrain-
        // Studios mit api 1 brach im Bau (`kroneAnteilDerArt`), der Zug schrieb keinen Rückgängig-Schritt. Die Rinde nennt die
        // Zeile (Mammut die Sequoia, sonst die Fichte, FOREST_PACK.crown); die Zeile der Art gilt darüber (`artPhaenotyp`).
        if (isCon) ph.krone = barkType === "sequoia" ? "mammut" : "fichte";
        return ph;
    }
    // DIE STUFEN-ABBILDUNG (Welle 6, seit K24 im Gesetzbuch): EINE Bedeutung je Bau-Stufe — welches REZEPT die Stufe
    // fährt. Der Strauch: Nah- (0) und Mittel-Stufe (1) fahren beide das Rezept 1 (Karten-Krone, Blatt-Aggregation,
    // Ring-Dünnung); einen Strauch nach Rezept 0 gibt es nicht. Jede andere Art: Rezept = Stufe. Leser: `treeParams`
    // (Blatt-Stride, Blatt-Maß, Wurzeln) und foundry-core `emitTree` (Wuchs, Wurzeln, Rinde, Krone).
    function stufenRezept(kind, stufe) {
        return kind === "shrub" && stufe === 0 ? 1 : stufe;
    }
    // ─── DER WUCHS AM BILD: wuchs(saat, d) (wuchs1, 5.12.) ───
    // Die Form eines Baums ist EINE Funktion seiner Saat und des Details d — der Höhe, die er am Schirm in Bildpunkten trägt
    // (foundry-core `LOD_AUGE.detail`: das größte Bild seiner Stufe; Infinity = die volle Form). Keine Kiste je Stufe:
    //  (a) VERSCHACHTELT — der Wuchs bei kleinem d ist ein ANFANG des Wuchses bei großem d: EIN Wuchs (der Kanon, die Saat, der
    //      Strom), EINE Reihenfolge (`wuchsReihe`: die Läufe nach Gewicht, das Blatt nach `blattReihe`), nur früher abgeschnitten.
    //      Ein Wechsel nimmt Äste und Blätter weg oder fügt sie hinzu, er würfelt nie neu (Hoppe 1996, Progressive Meshes: jede
    //      Stufe der Folge ist ein Anfang der nächsten; Weber & Penn 1995, Degradation at Range: dieselbe Saat, die Teile fallen
    //      einzeln — „removal or modification of each facet one at a time“, keine „resolution waves“).
    //  (b) DER FEHLER AM BILD (wuchs2, 5.12.) — ein Teil fällt erst, wenn sein Bild unter einem Pixel liegt (Karis 2021,
    //      Nanite: Wechsel bei Fehler < 1 px, ≈ 1 Dreieck je Pixel): ein Lauf bleibt, solange sein Durchmesser am Fuß ≥ 1 px
    //      trägt (`wuchsAnfang`: der Anfang der Reihe, Schwelle Baumhöhe ÷ 2d), ein Blatt, solange sein Maß ≥ 1 px trägt. Erst
    //      UNTER dem Pixel gilt der Flächen-Erhalt (Cook, Halstead, Planck & Ryu 2007, Stochastic Simplification of Aggregate
    //      Detail: von n Teilen bleiben u, jedes um die Fläche n/u größer — `blattAmBild`: u = n·σ², das Bleibende trägt
    //      genau 1 px). So folgt der Haushalt den Pixeln von selbst (die Zahl ∝ d² erst unter dem Pixel), ohne Konstante je
    //      Stufe. Bis wuchs2 schnitt der Anteil (d ÷ 1916)² auch über dem Pixel: die L1 am Wechsel (782 px) trug 80 von 480
    //      Blättern √6-fach vergrößert — die Silhouette sprang 12,7–56 px (Eiche 45,7, Birke 56, Kiefer 14, Tanne 12,7).
    //  (c) die Bahn eines Strangs trägt am Bild nur die Punkte, die mehr als 1 px Versatz tragen (`bahnAmBild`, Toleranz =
    //      Baumhöhe ÷ d — Douglas-Peucker auf Mitte und Radius; Karis 2021: Fehler < 1 px).
    // Kennwerte (reine Funktionen, keine Reihe): `verschachtelung` (Anteil der Äste und Blätter des kleineren Wuchses, die im
    // größeren an derselben Stelle stehen; Soll 100 %) und `sprungPx` (der Versatz der Silhouette am Wechsel in px; Band ≤ 1 px
    // Nanite, das 95. Perzentil der Kanten). Das Muster für Leib und Bau: EIN Kanon, EINE Reihenfolge nach Gewicht, die Zahl aus
    // dem Bild jedes Teils (`wuchsAnfang`, `blattAmBild`) — der Kopf nah am Auge trägt mehr als die feste Zeile, weil d groß ist,
    // nicht weil eine Stufe es sagt.
    const WUCHS_BILD = Object.freeze({ px: 1, sprungPx: 1, perzentil: 0.95 });
    // das Bild eines Maßes am Detail d: Bildpunkte je Vorlagen-Einheit (d = die Bildhöhe des Baums der Höhe H; Infinity = ∞)
    function __proPx(d, H) {
        if (!(d > 0) || !(H > 0))
            throw new Error("[phyto] wuchs am Bild: Detail d und Baumhöhe H fehlen (LOD_AUGE.detail)");
        return d / H;
    }
    // die Gewichte der Läufe geschlossen unter ihren Eltern (ein Lauf wiegt höchstens seinen Träger)
    function __wuchsGewichte(laeufe) {
        const we = new Map();
        for (const l of laeufe) {
            const p = l.eltern != null && we.has(l.eltern) ? we.get(l.eltern) : Infinity;
            we.set(l.id, Math.min(l.w, p));
        }
        return we;
    }
    // DER ANFANG AM BILD: wie viele Läufe der Reihe (`wuchsReihe`) am Detail d stehen — jeder, dessen geschlossenes Gewicht
    // (der Radius am Fuß) als Durchmesser mindestens WUCHS_BILD.px Bildpunkte trägt. Die Reihe fällt nach Gewicht, so ist das
    // ein Anfang (verschachtelt: ein größeres d nimmt einen längeren Anfang).
    function wuchsAnfang(laeufe, d, H) {
        const px = __proPx(d, H);
        let n = 0;
        for (const w of __wuchsGewichte(laeufe).values()) if (2 * w * px >= WUCHS_BILD.px) n++;
        return n;
    }
    // DIE BLÄTTER AM BILD: n Blätter vom Maß `mass` (Vorlagen-Einheiten) am Detail d → { zahl, k } — über dem Pixel alle
    // (k = 1), darunter der Flächen-Erhalt: u = n·σ² bleiben (σ = das Bild eines Blatts in px), jedes um k = √(n/u) größer.
    function blattAmBild(n, mass, d, H) {
        const sigma = mass * __proPx(d, H);
        if (!(n > 0) || sigma >= WUCHS_BILD.px) return { zahl: n, k: 1 };
        const zahl = Math.max(1, Math.min(n, Math.round(n * (sigma / WUCHS_BILD.px) ** 2)));
        return { zahl, k: Math.sqrt(n / zahl) };
    }
    // DIE REIHENFOLGE DER LÄUFE: `laeufe` = [{ id, w, eltern }] in Wuchs-Folge (ein Eltern-Lauf wuchs vor seinen Kindern; `eltern`
    // null = er hängt am Stamm). Das Gewicht eines Laufs ist seine Dicke am Fuß (da Vinci / Pipe-Modell: der Querschnitt trägt den
    // ganzen Teilbaum über ihm); es ist höchstens das seiner Eltern (`min`), so ist jeder Anfang der Reihe geschlossen — kein Ast
    // ohne seinen Träger. Stabil: gleiches Gewicht hält die Wuchs-Folge. → die ids in der Reihe.
    function wuchsReihe(laeufe) {
        const we = __wuchsGewichte(laeufe);
        return laeufe
            .map((l, i) => [l.id, we.get(l.id), i])
            .sort((a, b) => b[1] - a[1] || a[2] - b[2])
            .map((x) => x[0]);
    }
    // DIE REIHENFOLGE DER BLÄTTER: die Indizes 0..n−1 in der Folge der umgekehrten Bits (van der Corput) — jeder Anfang ist über
    // die ganze Krone gestreut, jeder größere Anfang enthält ihn.
    function blattReihe(n) {
        let b = 0;
        while (1 << b < n) b++;
        const R = [];
        for (let t = 0; t < 1 << b; t++) {
            let v = 0;
            for (let k = 0; k < b; k++) if (t & (1 << k)) v |= 1 << (b - 1 - k);
            if (v < n) R.push(v);
        }
        return R;
    }
    // DIE BAHN AM BILD: Douglas-Peucker auf Mitte und Radius einer Punkt-Folge {x, y, z, r}; ein Punkt fällt, wenn er höchstens
    // `tol` von der Strecke seiner bleibenden Nachbarn liegt (Erst- und Letzt-Punkt bleiben). tol 0 = die Folge selbst.
    // `fest(i)` (wuchs3): Punkte, die immer bleiben (der Fuß eines Stamms, die Zeile der Birke, der Stamm unter der Krone) —
    // sie teilen die Bahn wie Erst und Letzt. Bis wuchs3 rechnete foundry-core dasselbe Gesetz als Zwilling (`__ringBahn`).
    function bahnAmBild(P, tol, fest) {
        const n = P.length;
        if (!(tol > 0) || n <= 2) return P;
        const keep = new Uint8Array(n);
        keep[0] = keep[n - 1] = 1;
        if (fest) for (let i = 1; i < n - 1; i++) if (fest(i)) keep[i] = 1;
        const st = [0, n - 1];
        while (st.length) {
            const b = st.pop(),
                a = st.pop();
            if (b - a < 2) continue;
            const A = P[a],
                B = P[b];
            const dx = B.x - A.x,
                dy = B.y - A.y,
                dz = B.z - A.z,
                L2 = dx * dx + dy * dy + dz * dz;
            let best = -1,
                be = -1;
            for (let i = a + 1; i < b; i++) {
                const q = P[i];
                const t =
                    L2 > 0
                        ? Math.max(0, Math.min(1, ((q.x - A.x) * dx + (q.y - A.y) * dy + (q.z - A.z) * dz) / L2))
                        : 0;
                const e = keep[i] // ein fester Punkt teilt die Bahn
                    ? Infinity
                    : Math.max(
                          Math.hypot(A.x + dx * t - q.x, A.y + dy * t - q.y, A.z + dz * t - q.z),
                          Math.abs(A.r + (B.r - A.r) * t - q.r)
                      );
                if (e > be) [be, best] = [e, i];
            }
            if (be > tol) {
                keep[best] = 1;
                st.push(a, best, best, b);
            }
        }
        return P.filter((_, i) => keep[i]);
    }
    // VERSCHACHTELUNG (Kennwert): der Anteil der Äste (Nicht-Stamm-Läufe) und der Blatt-Anker des Skeletts `klein`, die im Skelett
    // `gross` an derselben Stelle stehen (Fuß und Spitze des Asts, Ort des Ankers). → { aeste, blaetter } je in [0, 1].
    function verschachtelung(klein, gross) {
        const k3 = (p) => p.x.toFixed(6) + "," + p.y.toFixed(6) + "," + p.z.toFixed(6);
        const ast = (b) => k3(b.points[0]) + "|" + k3(b.points[b.points.length - 1]);
        const G = new Set(gross.branches.filter((b) => !b.isTrunk).map(ast));
        const A = klein.branches.filter((b) => !b.isTrunk);
        const GA = new Set((gross.anchors || []).map(k3));
        const KA = klein.anchors || [];
        return {
            aeste: A.length ? A.filter((b) => G.has(ast(b))).length / A.length : 1,
            blaetter: KA.length ? KA.filter((a) => GA.has(k3(a))).length / KA.length : 1,
        };
    }
    // DIE SILHOUETTE eines Skeletts am Detail d: die Seiten-Ansicht (x | y) als Raster, eine Zelle = 1 px (Baumhöhe ÷ d); Äste als
    // Kapseln ihres Radius, Blätter als Scheiben ihres Maßes (`phytoLeaves` scale, sonst die Anker mit `blattR`).
    function __silhouette(S, d, H, x0, w, h) {
        const g = new Uint8Array(w * h),
            px = d / H;
        const scheibe = (x, y, r) => {
            const cx = (x - x0) * px,
                cy = y * px,
                R = Math.max(0.5, r * px);
            for (let j = Math.max(0, Math.floor(cy - R)); j <= Math.min(h - 1, Math.ceil(cy + R)); j++)
                for (let i = Math.max(0, Math.floor(cx - R)); i <= Math.min(w - 1, Math.ceil(cx + R)); i++)
                    if ((i + 0.5 - cx) ** 2 + (j + 0.5 - cy) ** 2 <= R * R) g[j * w + i] = 1;
        };
        for (const b of S.branches)
            for (let k = 1; k < b.points.length; k++) {
                const A = b.points[k - 1],
                    B = b.points[k];
                const n = Math.max(1, Math.ceil(Math.hypot(B.x - A.x, B.y - A.y) * px * 2));
                for (let t = 0; t <= n; t++)
                    scheibe(A.x + ((B.x - A.x) * t) / n, A.y + ((B.y - A.y) * t) / n, A.r + ((B.r - A.r) * t) / n);
            }
        for (const l of S.phytoLeaves || []) scheibe(l.pos[0], l.pos[1], l.scale * 0.5);
        return g;
    }
    // der Abstand jeder Zelle zur nächsten gesetzten (Chamfer 3-4, in px)
    function __abstandFeld(g, w, h) {
        const D = new Float32Array(w * h);
        for (let i = 0; i < D.length; i++) D[i] = g[i] ? 0 : 1e9;
        for (let j = 0; j < h; j++)
            for (let i = 0; i < w; i++) {
                const k = j * w + i;
                if (i > 0) D[k] = Math.min(D[k], D[k - 1] + 3);
                if (j > 0) {
                    D[k] = Math.min(D[k], D[k - w] + 3);
                    if (i > 0) D[k] = Math.min(D[k], D[k - w - 1] + 4);
                    if (i < w - 1) D[k] = Math.min(D[k], D[k - w + 1] + 4);
                }
            }
        for (let j = h - 1; j >= 0; j--)
            for (let i = w - 1; i >= 0; i--) {
                const k = j * w + i;
                if (i < w - 1) D[k] = Math.min(D[k], D[k + 1] + 3);
                if (j < h - 1) {
                    D[k] = Math.min(D[k], D[k + w] + 3);
                    if (i < w - 1) D[k] = Math.min(D[k], D[k + w + 1] + 4);
                    if (i > 0) D[k] = Math.min(D[k], D[k + w - 1] + 4);
                }
            }
        for (let i = 0; i < D.length; i++) D[i] /= 3;
        return D;
    }
    // SPRUNG (Kennwert): der Versatz der Silhouette am Wechsel von `gross` zu `klein`, gesehen am Detail d (die Bildhöhe des Baums
    // am Wechsel) — je Zelle, die nur eine der beiden deckt, ihr Abstand zur Silhouette der anderen; das Perzentil
    // WUCHS_BILD.perzentil (und das Größte) in px. `H` die Baumhöhe (Vorlagen-Einheiten). → { px, max, zellen }
    function sprungPx(klein, gross, d, H) {
        let x0 = Infinity,
            x1 = -Infinity;
        for (const S of [klein, gross]) {
            for (const b of S.branches)
                for (const p of b.points) [x0, x1] = [Math.min(x0, p.x - p.r), Math.max(x1, p.x + p.r)];
            for (const l of S.phytoLeaves || [])
                [x0, x1] = [Math.min(x0, l.pos[0] - l.scale), Math.max(x1, l.pos[0] + l.scale)];
        }
        const px = d / H,
            w = Math.ceil((x1 - x0) * px) + 4,
            h = Math.ceil(d * 1.3) + 4;
        x0 -= 2 / px;
        const A = __silhouette(klein, d, H, x0, w, h),
            B = __silhouette(gross, d, H, x0, w, h);
        const DA = __abstandFeld(A, w, h),
            DB = __abstandFeld(B, w, h);
        const v = [];
        for (let i = 0; i < A.length; i++) if (A[i] !== B[i]) v.push(A[i] ? DB[i] : DA[i]);
        if (!v.length) return { px: 0, max: 0, zellen: 0 };
        v.sort((a, b) => a - b);
        return {
            px: +v[Math.min(v.length - 1, Math.floor(v.length * WUCHS_BILD.perzentil))].toFixed(2),
            max: +v[v.length - 1].toFixed(2),
            zellen: v.length,
        };
    }
    // DIE SILHOUETTEN-PAARE (baum3, leben.pflanzen.arten#2 „100 Saaten → Wuchsform-Blindtest; Silhouetten-Paare unterscheidbar
    // ≥ 95 %“): je Gestalt (das Skelett `{segs, leaves}` von `growSkeleton` bzw. foundry `skelettDerGestalt`) ihre Seiten-Ansicht aus
    // `azimute` Richtungen als Raster n × n, auf ihren Kasten normiert (Höhe bzw. doppelte Halbbreite um die Stamm-Achse, der Fuß
    // unten) — die Wuchsform, nie die Größe. Ein Paar ist unterscheidbar, wenn es in KEINER Drehung zur Deckung kommt: sein Abstand
    // ist min über die Azimute k von 1 − IoU(A₀, B_k) (eine gedrehte Kopie ist dieselbe Gestalt) und liegt über `schwelle`.
    // Quelle: Vision Research 1996 (PubMed 8976999), Unterscheidung des Seitenverhältnisses einer Form 2,7–5,1 % — die Schwelle
    // nimmt das obere Ende (5 % der Fläche der Vereinigung); Everingham et al. 2010 (PASCAL VOC) zählt IoU ≥ 0,5 als dasselbe Ding.
    // Die Blätter fallen über `blaetter` in Schritten zusammen, ihre Scheibe wächst um √Schritt (Aggregation statt Ausdünnung, wie
    // die Stufen: Wahrnehmung ~ n·s²).
    const SILHOUETTE_PAAR = Object.freeze({ n: 32, azimute: 8, schwelle: 0.05, blaetter: 600 });
    function silhouetteMaske(nodes, azimut, n, blattMass) {
        const N = n || SILHOUETTE_PAAR.n,
            c = Math.cos(azimut),
            s = Math.sin(azimut),
            g = new Uint8Array(N * N);
        let y0 = Infinity,
            y1 = -Infinity,
            um = 0;
        const u = (p) => p[0] * c + p[2] * s;
        // das Blatt mit dem Kern seines Atlas (der EINE Messer des Schirms, `kronenSchirm`): Halbmaß kern · scale ÷ Blatt-Maß der Stufe
        const L = nodes.leaves,
            schritt = Math.max(1, Math.ceil(L.length / SILHOUETTE_PAAR.blaetter)),
            br = (BLATT_ATLAS_BREIT.kern / (blattMass > 0 ? blattMass : 1)) * Math.sqrt(schritt);
        for (const q of nodes.segs) {
            y0 = Math.min(y0, q.p0[1], q.p1[1]);
            y1 = Math.max(y1, q.p0[1], q.p1[1]);
            um = Math.max(um, Math.abs(u(q.p0)) + q.r0, Math.abs(u(q.p1)) + q.r1);
        }
        for (let i = 0; i < L.length; i += schritt) {
            const l = L[i];
            y0 = Math.min(y0, l.pos[1]);
            y1 = Math.max(y1, l.pos[1] + l.scale * br);
            um = Math.max(um, Math.abs(u(l.pos)) + l.scale * br);
        }
        const H = Math.max(y1 - y0, 2 * um, 1e-6),
            px = N / H;
        const scheibe = (x, y, r) => {
            const cx = x * px + N / 2,
                cy = (y - y0) * px,
                R = Math.max(0.5, r * px);
            for (let j = Math.max(0, Math.floor(cy - R)); j <= Math.min(N - 1, Math.ceil(cy + R)); j++)
                for (let i = Math.max(0, Math.floor(cx - R)); i <= Math.min(N - 1, Math.ceil(cx + R)); i++)
                    if ((i + 0.5 - cx) ** 2 + (j + 0.5 - cy) ** 2 <= R * R) g[j * N + i] = 1;
        };
        for (const q of nodes.segs) {
            const [a, b] = [u(q.p0), u(q.p1)];
            const k = Math.max(1, Math.ceil(Math.hypot(b - a, q.p1[1] - q.p0[1]) * px));
            for (let t = 0; t <= k; t++)
                scheibe(a + ((b - a) * t) / k, q.p0[1] + ((q.p1[1] - q.p0[1]) * t) / k, q.r0 + ((q.r1 - q.r0) * t) / k);
        }
        for (let i = 0; i < L.length; i += schritt) scheibe(u(L[i].pos), L[i].pos[1], L[i].scale * br);
        return g;
    }
    // die Masken einer Gestalt aus allen Azimuten (Leser: `silhouettenPaare`)
    function silhouetteMasken(nodes, n, blattMass) {
        const A = SILHOUETTE_PAAR.azimute,
            out = [];
        for (let k = 0; k < A; k++) out.push(silhouetteMaske(nodes, (k * 2 * Math.PI) / A, n, blattMass));
        return out;
    }
    // 1 − IoU zweier Masken (0 = deckungsgleich)
    function silhouetteAbstand(a, b) {
        let schnitt = 0,
            vereint = 0;
        for (let i = 0; i < a.length; i++) {
            if (a[i] && b[i]) schnitt++;
            if (a[i] || b[i]) vereint++;
        }
        return vereint ? 1 - schnitt / vereint : 0;
    }
    // DER BLINDTEST: `liste` = je Gestalt ihre Masken (`silhouetteMasken`), `gleich` (optional) = je Gestalt ein Schlüssel ihrer Form
    // (zwei gleiche Schlüssel sind ein Klon, ohne Rechnung). → { paare, unterscheidbar, pct, naechstes: [i, j, abstand] }
    function silhouettenPaare(liste, schwelle, gleich) {
        const S = schwelle > 0 ? schwelle : SILHOUETTE_PAAR.schwelle;
        let paare = 0,
            unterscheidbar = 0,
            naechstes = null;
        for (let i = 0; i < liste.length; i++)
            for (let j = i + 1; j < liste.length; j++) {
                paare++;
                let d = 0;
                if (!gleich || gleich[i] !== gleich[j]) {
                    d = Infinity;
                    for (const b of liste[j]) d = Math.min(d, silhouetteAbstand(liste[i][0], b));
                }
                if (d > S) unterscheidbar++;
                if (!naechstes || d < naechstes[2]) naechstes = [i, j, +d.toFixed(4)];
            }
        return { paare, unterscheidbar, pct: paare ? +((100 * unterscheidbar) / paare).toFixed(1) : 100, naechstes };
    }
    // DER NERV DER KARTE (baum3, das Gesetz der Wuchsform in jeder Stufe): trägt die Karte die Gestalt ihres Baums? `soll` = der
    // Karten-Schlüssel aus Art, Gestalt und Prägung des Baums (Stamm `_foundryKartenKey`), `ist` = der Schlüssel der Zelle, die ihm
    // gegeben wurde. Die Zahl des Tauschs (`|t<n>`) und das Präfix `fimp:` sind kein Teil der Gestalt. → null (trägt sie) oder der
    // Grund: "art" · "gestalt" · "praegung" (die Altersform/der Stempel fehlt oder ist ein anderer).
    function karteTraegtGestalt(soll, ist) {
        const teile = (k) =>
            String(k)
                .replace(/^(fimp:)+/, "")
                .replace(/\|t\d+$/, "")
                .split("|");
        const [a, b] = [teile(soll), teile(ist)];
        if (a[0] !== b[0]) return "art";
        if (a[1] !== b[1]) return "gestalt";
        return (a[2] || "") === (b[2] || "") ? null : "praegung";
    }
    // Der Farb-Wurf eines Paletten-Hex im HSL-Raum — die Arithmetik von three r128 `Color.setHex · offsetHSL · getHex`
    // (der Foundry-Worker rechnete sie über THREE): rein, renderer-frei, byte-gleich.
    function hexOffsetHSL(hex, dh, ds, dl) {
        const hx = Math.floor(hex);
        const r = ((hx >> 16) & 255) / 255,
            g = ((hx >> 8) & 255) / 255,
            b = (hx & 255) / 255;
        const max = Math.max(r, g, b),
            min = Math.min(r, g, b);
        let h, s;
        const l = (min + max) / 2;
        if (min === max) {
            h = 0;
            s = 0;
        } else {
            const d = max - min;
            s = l <= 0.5 ? d / (max + min) : d / (2 - max - min);
            switch (max) {
                case r:
                    h = (g - b) / d + (g < b ? 6 : 0);
                    break;
                case g:
                    h = (b - r) / d + 2;
                    break;
                case b:
                    h = (r - g) / d + 4;
                    break;
            }
            h /= 6;
        }
        const H = (((h + dh) % 1) + 1) % 1,
            S = Math.max(0, Math.min(1, s + ds)),
            L = Math.max(0, Math.min(1, l + dl));
        const hue = (p, q, t) => {
            if (t < 0) t += 1;
            if (t > 1) t -= 1;
            if (t < 1 / 6) return p + (q - p) * 6 * t;
            if (t < 1 / 2) return q;
            if (t < 2 / 3) return p + (q - p) * 6 * (2 / 3 - t);
            return p;
        };
        let R, G, B;
        if (S === 0) R = G = B = L;
        else {
            const p = L <= 0.5 ? L * (1 + S) : L + S - L * S,
                q = 2 * L - p;
            R = hue(q, p, H + 1 / 3);
            G = hue(q, p, H);
            B = hue(q, p, H - 1 / 3);
        }
        return ((R * 255) << 16) ^ ((G * 255) << 8) ^ ((B * 255) << 0);
    }
    // DER PHÄNOTYP EINER ART (K24): das Gesetz aus den Reglern `dials` ⊕ die Phänotyp-Zeile der Art (`art.ph`: die
    // Buche ihre glatte graue Rinde, der Karst-Baum seinen Wurzelanlauf, das Totholz seine vergraute Borke). Die EINE
    // Quelle für Rinde, Laubfarbe, Nadel-Art und Krone jedes Baums — die Ableitung `treeParams`, die Fern-Farbe und die
    // Nadel der Karte im Wirt, die Pflanzen-Linsen lesen sie; eine Hand-Abschrift im Preset gibt es nicht mehr.
    // DIE RINDE GEHÖRT DER ART (B9; Carpentier, Giguère & Gaudreault 2018, BarkNet: 23 Arten aus der Rinde allein zu 97,81 % je Baum
    // über alle Stammdurchmesser): ihr Typ (Borke, Laubton, der Mammut-Wuchs) folgt den Dials der Art (`art.s`), nie dem Zug der Hand —
    // bis B9 wählten die Schwellen der gezogenen Dials ihn: die Eiche trug ab slim 0,66 die Birke, ab trop 0,66 die Weide.
    function rindeDerArt(art) {
        const s = art && art.s;
        return s ? treePhenotype(s.api, s.slim, s.trop, s.delta, s.leaf).barkType : undefined;
    }
    function artPhaenotyp(dials, art) {
        const ph = treePhenotype(dials.api, dials.slim, dials.trop, dials.delta, dials.leaf, rindeDerArt(art));
        return art && art.ph ? Object.assign(ph, art.ph) : ph;
    }
    // DIE EINE ABLEITUNG Dials → P (K24): `dials` = {api,slim,trop,delta,leaf} (das Rezept), `seedInt` = die Saat
    // (int, treibt IR), `stufe` = die Bau-Stufe 0|1|2, `art` = das Preset der Art (seine Phänotyp-Zeile `ph`: die
    // Buche ihre glatte graue Rinde, der Karst-Baum seinen Wurzelanlauf, das Totholz seine vergraute Borke). Gibt den
    // P-Vektor für `growSkeleton` und die Bau-Stufen (foundry-core `deriveParamsPlant` delegiert hierher, Studio und
    // Foundry-Worker lesen ihn). Die Zieh-Reihenfolge ist die der Vorlage: 3 Farb-Würfe, der Wuchs-Strom, die Phase,
    // danach nur beim Totholz die Bruch-Höhe — derselbe Same ⇒ dieselbe Gestalt. `alter` (stoffe.K5#2, optional): die
    // Jugend-Gestalt desselben Individuums (JUGEND unten); ohne sie der gewachsene Baum, byte-gleich. `gestalten` (K20,
    // optional): die Bestand-Gestalten V der Art (lod.budget.gestalten, die Render-Zeile trägt der Wirt) — der Same V+1 IST
    // ihr Solitär (`solitaerGestalt`) und wächst frei, für jeden Leser derselbe Baum: Bühne, Werk und Wald des Studios, die
    // Welt, ihr Bäcker der Karte und der gefühlte Baum (bis w12-eiche-same prägte ihn der Wirt, die Bühne nie: die Eiche
    // Same 3 stand im Studio als Bestand, in der Welt als Solitär). Ohne `gestalten` kein Solitär, byte-gleich.
    function kroneAnteilDerArt(ph) {
        const r = ph.krone && FOREST_PACK.crown[ph.krone];
        if (!(r > 0) || !(ph.hoeheM > 0))
            throw new Error(
                `[phyto] die Art trägt keine Zeile der Kronen-Tafel (ph.krone ${ph.krone}, hoeheM ${ph.hoeheM})`
            );
        return r / ph.hoeheM;
    }
    function treeParams(dials, seedInt, stufe, art, weltSkala, alter, gestalten) {
        const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
        const lerp = (a, b, t) => a + (b - a) * t;
        const api = dials.api,
            delta = dials.delta,
            slim = dials.slim,
            trop = dials.trop,
            leaf = dials.leaf;
        const IR = mulberry32(((Math.floor(seedInt) + 1) * 2246822519) >>> 0);
        const J = (a) => 1 + (IR() - 0.5) * 2 * a,
            O = (a) => (IR() - 0.5) * 2 * a;
        const ph = artPhaenotyp(dials, art);
        const rezept = stufenRezept(ph.kind, stufe | 0);
        // Blatt-Stride `_lf` (Index-Ausdünnung NACH dem Wuchs, nie im Wuchs-Strom) und Blatt-Maß `ls` der Stufe:
        // Aggregation statt Ausdünnung (Wahrnehmung ~ n·s²); die Nadel-L1 trägt ihre Karten aus EINEM Blatt-Atlas.
        const lf =
                rezept === 0
                    ? 1
                    : rezept === 1
                      ? ph.conifer
                          ? 0.0265
                          : ph.kind === "shrub"
                            ? STRAUCH_WUCHS.blatt[0]
                            : 0.21
                      : 0.16,
            ls =
                rezept === 0
                    ? 1
                    : rezept === 1
                      ? ph.conifer
                          ? 1.62
                          : ph.kind === "shrub"
                            ? STRAUCH_WUCHS.blatt[1]
                            : 2.05
                      : 4.0;
        const lcol = hexOffsetHSL(ph.leafCol, (IR() - 0.5) * 0.05, (IR() - 0.5) * 0.1, (IR() - 0.5) * 0.08);
        const P = {
            kind: ph.kind,
            apical: clamp(api + O(0.1), 0, 1),
            delta: delta + O(0.1),
            slim: clamp(slim + O(0.1), 0, 1),
            trop: trop + O(0.1),
            leafD: clamp(leaf * J(0.16), 0.05, 1),
            _lf: lf,
            _ls: ls, // das Blatt-Maß der Stufe — die Laub-Krone der Baum-L1 rechnet es zurück (foundry-core, die Krone der L0)
            height: ph.height * J(0.16),
            conifer: ph.conifer,
            coniferDroop: ph.coniferDroop,
            crownBase: ph.crownBase,
            whorlSpacing: ph.whorlSpacing,
            // DIE KRONE DER KONIFERE (laub-kante): ihr Radius am Kronen-Fuß als Anteil der Höhe — die Zeile ihrer Art (`ph.krone`)
            // in der EINEN Kronen-Tafel FOREST_PACK.crown (m, Größe 1) durch die Höhe der Größe 1 (`ph.hoeheM`); growSkeleton
            // `koniferenKegel` stellt jeden Ast in diesen Kegel. Eine Konifere ohne ihre Zeile bricht laut (KERN-PFLICHT). Der Laubbaum
            // mit seiner Zeile (`ph.krone`) trägt sie als Mantel im Bestand (`laubMantel`: nie breiter als die Zeile).
            kroneAnteil: ph.conifer || ph.krone ? kroneAnteilDerArt(ph) : undefined,
            // die Form ihres Mantels (FOREST_PACK.kronenForm: 1 der Kegel, ½ das Paraboloid) und der Kronen-Anteil im Bestand
            kronenForm: ph.conifer ? FOREST_PACK.kronenForm[ph.krone] : undefined,
            kroneBestand: ph.kroneBestand,
            flare: ph.flare,
            // Das Totholz trägt seine L1 mit den Wurzeln seiner L0 (w28-nadel-stufe, lod.K5): ohne Krone ist der Fuß die halbe
            // Silhouette — vier dickere Wurzeln statt fünf standen am Haushalt 12 m über einen Bildpunkt neben der L0.
            // DER FUSS IST EINER (wuchs3): die Wurzel-Zahl ist die des Kanons in jedem Rezept — sie trägt die Strebepfeiler des
            // Stamms (seine Flöten): mit 0,8 je Rezept 1 sprang der Stammfuß der Eiche am Wechsel bis 4 px (Foundry-Gitter, 704 px).
            roots: ph.roots,
            basalStems: ph.basalStems,
            // Keine Tiefen-Reduktion je Stufe: das Skelett wächst immer voll (gleicher Same, gleicher Stamm).
            maxDepth: ph.kind === "shrub" && rezept === 2 ? 3 : Math.max(4, ph.maxDepth),
            barkA: ph.barkA,
            barkB: ph.barkB,
            leafCol: lcol,
            leafShape: ph.leafShape,
            leafSize: lerp(0.22, 0.6, leaf) * (ph.conifer ? 0.6 : 1) * J(0.12) * ls,
            windGain: ph.windGain,
            barkType: ph.barkType,
            _bphase: IR() * 6.2831,
        };
        // Totholz (stehend): die Bruch-Höhe ist ein Wurf des Individuums (nach allen anderen — jeder lebende Baum
        // zieht byte-gleich), die Krone der Fernform ist kahl.
        if (ph.tot) {
            P.tot = 1;
            P.totBruch = 0.42 + IR() * 0.26;
            P.crown = "kahl";
        }
        // DAS WELT-MASS (K20): ein lebender Baum trägt seinen Phänotyp in Metern (`ph.hoeheM` die Wipfel-Höhe der Größe 1,
        // mit dem Höhen-Wurf seiner Gestalt) und die Welt-Skala, mit der der Wald ihn pflanzt (`weltSkala`, Meter je
        // Vorlagen-Einheit — die Render-Zeile trägt der Wirt) — `growSkeleton` lässt ihn so hoch wachsen. Der Stamm des
        // Laubbaums folgt aus seiner Krone (w28-stamm-krone, STAMM_KRONE; `ph.solitaer`: die Art steht nie im Bestand — Weide
        // und Karst), die Konifere trägt die Schlankheit H/D ihres Standorts (`ph.hd`). Kein Wurf (der Zufalls-Strom bleibt);
        // ohne Welt-Skala baut er in der Form-Höhe.
        if (ph.kind === "tree" && ph.hoeheM > 0 && !ph.tot && weltSkala > 0) {
            P.hoeheM = ph.hoeheM * (P.height / ph.height);
            if (ph.conifer) P.hd = FOREST_PACK.schlank[ph.krone];
            else if (ph.hd != null)
                throw new Error("[phyto] der Laubbaum trägt keine Schlankheit hd: sein Stamm folgt aus der Krone");
            if (ph.solitaer) P.solitaer = 1;
            P.weltSkala = weltSkala;
        }
        // DIE JUGEND-GESTALT (stoffe.K5#2): `alter` ∈ (0, 1) ist der Jungwuchs desselben Individuums (derselbe Same, derselbe
        // Strom, kein Wurf mehr) — der Sämling aus dem Stubben, der Wald nach dem Brand; seine Größe ist `alter` × die des
        // gewachsenen (die Welt pflanzt ihn in dieser Skala, die Vorlage bleibt im Maß der Art: Raster, Naht und Wind messen in
        // ihr). Die Gestalt der Jugend: die Krone reicht zum Grund (der Kronenansatz × alter: kein Schatten hat die unteren Äste
        // genommen), er verzweigt in weniger Ordnungen (die Tiefe fällt bis auf JUGEND.tiefeAb ihrer selbst, nie unter
        // JUGEND.tiefe), der Anlauf wächst mit, und das Blatt wächst langsamer als der Baum (in der Vorlage × alter^−¼ — der
        // Sämling trägt wenige, große Blätter). Den Schaft des Bestands trägt die Jugend nie (`schaftHub` mit `jung`). Unter
        // fünf Ordnungen trägt ein Sämling sein Laub nur am Wipfel: der Karst @0,06 mit vier stand mit dem Kronen-Fuß bei
        // 0,34–0,47 H, gewachsen 0,12–0,25 H (gate:phyto-core „Jugend", w12-riesenhalm) — bis dahin hielt JUGEND.tiefe 3.
        // DAS ALTER IST EIN GESETZ (lebenslauf#2): `alter` ≠ 1 trägt jeder lebende Baum — jung (< 1) und alt (> 1, die Größe über
        // der Größe 1 der Ertragstafel); seine Tafel (`lebensKurve`) nennt die Jahre, aus denen die Form und die Borke folgen
        // (`baumLebenslauf`). Die Jugend wächst dazu in weniger Ordnungen (unten).
        if (alter > 0 && alter !== 1 && ph.kind === "tree" && !ph.tot) {
            P.alter = alter;
            P.lebensKurve = lebensKurveDerArt(ph);
            P.borke = baumLebenslauf(alter, P.lebensKurve).borke;
        }
        if (alter > 0 && alter < 1 && ph.kind === "tree" && !ph.tot) {
            if (P.crownBase) P.crownBase *= alter;
            if (P.flare) P.flare *= alter;
            P.leafSize *= Math.pow(alter, -0.25);
            P._jungBlatt = Math.pow(alter, -0.25); // der Schirm des Stamms misst die Krone ohne das größere Blatt der Jugend
            P.maxDepth = Math.max(
                JUGEND.tiefe,
                Math.round(P.maxDepth * (JUGEND.tiefeAb + (1 - JUGEND.tiefeAb) * alter))
            );
        }
        const T = solitaerGestalt(art && art.kind, gestalten);
        if (T && Math.floor(seedInt) === T) P.freistand = 1;
        return P;
    }
    const JUGEND = Object.freeze({ tiefe: 5, tiefeAb: 0.5 });
    // DER LEBENSLAUF DES BAUMS (karte2.leben.pflanzen.lebenslauf#2): die Gestalt folgt dem Alter, nie der Größe allein — der junge
    // Baum ist kein verkleinerter Altbaum. Eingang: `alter` = R, die Höhe in Größen 1 der Art (die Welt pflanzt ihn in R × seiner
    // Größe; R(A) die Ertragstafel FOREST_ERTRAG der Art), und ihre Tafel (`lebensKurve`); τ = A / A₁ das Alter in Reife-Altern
    // (A₁ das Alter der Größe 1: Eiche 75, Buche 72, Birke 39, Kiefer 123 a; ohne Tafel — der Mammut — τ = R). Bei R = 1 ist jede
    // Zahl 1 bzw. 0: der gewachsene Baum, byte-gleich.
    //   breite   die Krone quer: Kronenbreite ÷ Höhe ∝ H^½ — Kronen-⌀ ∝ BHD (Demchik et al. 2017, GTR NRS-P-167: Kronenfläche
    //            = 3,253 · BHD^2,004, 45 freistehende Eichen, BHD 9–92 cm, r² 0,93; Hemery et al. 2005 Kronen-⌀ ÷ BHD 17–26) und
    //            H ∝ BHD^⅔ (McMahon 1973, die elastische Ähnlichkeit) → Kronen-⌀ ∝ H^1,5. Der Keimling nie unter `breiteMin`
    //            (die Ähnlichkeit trägt erst den verholzten Baum; UNGEPRÜFT).
    //   kegel    der junge Kegel um den Wipfeltrieb: die Krone verjüngt sich zum Wipfel auf 1 − kegel·(1 − R)
    //   kuppel   die flache Kuppel des Altbaums: die Krone am Wipfel × 1 + kuppel·(1 − 1/R) — der Leittrieb verliert sich (UNGEPRÜFT)
    //   ansatz   der Kronenansatz: jung × R (die Krone reicht zum Grund, JUGEND), alt × R^ansatzAlt (die Selbstastung geht
    //            weiter: astfreier Schaft im Alter 100 Buche 16 m, Eiche 11 m bei 27 m Oberhöhe — waldwissen.net, Wertholz-
    //            produktion im Laubholz: Ansatz ÷ Höhe 0,48–0,53 und 0,37–0,45), nie über `ansatzMax` der Höhe
    //   tot      der untere Kranz der alten Krone stirbt: das Laub unter tot·(1 − 1/R) der Kronenlänge fällt (die Totäste)
    //   borke    die Furchen der Rinde: 0 die glatte Rinde der Jugend (Spiegelrinde), 1 die Borke der Art; sie reißt im Fenster
    //            `borkeAuf` der Reife auf — die Stieleiche zwischen 15 und 30 a (Universität Göttingen, Forstbotanik, Steckbrief
    //            Stieleiche; τ 0,2–0,4 der Eichen-Tafel; die übrigen Arten im selben Anteil ihrer Reife, UNGEPRÜFT) — und furcht
    //            sich danach tiefer, × τ^borkeAlt (Leser: buildTubeGesetz, die Furchen-Tiefe; die Fuß-Borke der Birke)
    const LEBENSLAUF = Object.freeze({
        breite: 0.5,
        breiteMin: 0.5,
        kegel: 0.85,
        kuppel: 0.6,
        ansatzAlt: 0.25,
        ansatzMax: 0.75,
        tot: 0.3,
        borkeAuf: Object.freeze([0.2, 0.4]),
        borkeAlt: 0.5,
    });
    // die Ertragstafel einer Art aus ihrem Phänotyp (die Höhe der Größe 1 `hoeheM`: gate:phyto-core hält Tafel und PRESETS gleich)
    // — der Name der Kurve, null ohne Tafel
    function lebensKurveDerArt(ph) {
        const K = FOREST_ERTRAG.kurven;
        for (const n of Object.keys(K)) if (K[n].hoeheM === ph.hoeheM) return n;
        return null;
    }
    function baumLebenslauf(alter, kurve) {
        const L = LEBENSLAUF,
            R = alter;
        if (!(R > 0)) throw new Error(`[phyto] der Lebenslauf braucht ein Alter (alter ${alter}, KERN-PFLICHT)`);
        const K = kurve ? forestErtragKurve(kurve) : null;
        const tau = K ? K.alter(R) / K.alter(1) : R;
        const auf = Math.min(1, Math.max(0, (tau - L.borkeAuf[0]) / (L.borkeAuf[1] - L.borkeAuf[0])));
        return Object.freeze({
            R,
            tau,
            jahre: K ? K.alter(R) : null,
            breite: Math.max(L.breiteMin, Math.pow(R, L.breite)),
            kegel: R < 1 ? L.kegel * (1 - R) : 0,
            kuppel: R > 1 ? L.kuppel * (1 - 1 / R) : 0,
            ansatz: R < 1 ? R : Math.pow(R, L.ansatzAlt),
            tot: R > 1 ? L.tot * (1 - 1 / R) : 0,
            borke: auf * auf * (3 - 2 * auf) * Math.pow(tau, L.borkeAlt),
        });
    }
    // Der radiale Vertex-Scan dazu (max x²+z² über ein xyz-Positions-Array, akkumulierend) —
    // die rotations-invariante Kronen-Spanne; rein, THREE-frei (nimmt attr.array).
    function scanRadialXZ(positions, prevMaxSq) {
        let m = prevMaxSq || 0;
        if (positions && positions.length) {
            for (let i = 0; i < positions.length; i += 3) {
                const x = positions[i],
                    z = positions[i + 2],
                    q = x * x + z * z;
                if (q > m) m = q;
            }
        }
        return m;
    }

    // DAS VERSCHMELZEN DER KERNE (w5-pipeline, pipeline.K5): die Kerne bauen auf der Engine der Welt (three r184 im
    // Foundry-Faden wie im Haupt-Faden) und hängen an keinem Addon — r128 hieß es mergeBufferGeometries, r184
    // mergeGeometries, und das Addon ist in keinem der beiden Fäden geladen. Das Gesetz ist die Rechnung, die jede
    // Golden-Stufe trägt (spec/asset-contract/v1, gemünzt unter r128 BufferGeometryUtils): die Attribute Teil um Teil
    // hintereinander (Typ, itemSize, normalized je Name gleich), der Index um die Ecken davor versetzt, `mergedUserData`
    // die userData der Teile. Ungleiche Teile (Index, Namen, Zahl) brechen laut beim Namen.
    function geoVerschmelzen(geos) {
        const T = root.THREE;
        const mitIndex = geos[0].index !== null;
        const namen = Object.keys(geos[0].attributes);
        const aus = new T.BufferGeometry();
        const ud = (aus.userData.mergedUserData = []);
        for (let i = 0; i < geos.length; i++) {
            const g = geos[i];
            const n = Object.keys(g.attributes);
            if ((g.index !== null) !== mitIndex || n.length !== namen.length || n.some((k) => !namen.includes(k)))
                throw new Error(
                    "VERSCHMELZEN: Teil " + i + " trägt andere Attribute/Index als Teil 0 (" + n.join(",") + ")"
                );
            if (Object.keys(g.morphAttributes).length)
                throw new Error("VERSCHMELZEN: Teil " + i + " trägt Morph-Attribute");
            ud.push(g.userData);
        }
        if (mitIndex) {
            const idx = [];
            let vor = 0;
            for (const g of geos) {
                const a = g.index.array;
                for (let j = 0; j < g.index.count; j++) idx.push(a[j] + vor);
                vor += g.attributes.position.count;
            }
            aus.setIndex(idx);
        }
        for (const k of namen) {
            const a0 = geos[0].attributes[k];
            let n = 0;
            for (const g of geos) {
                const a = g.attributes[k];
                if (
                    a.isInterleavedBufferAttribute ||
                    a.array.constructor !== a0.array.constructor ||
                    a.itemSize !== a0.itemSize ||
                    a.normalized !== a0.normalized
                )
                    throw new Error("VERSCHMELZEN: das Attribut " + k + " ist ungleich gebaut");
                n += a.array.length;
            }
            const arr = new a0.array.constructor(n);
            let o = 0;
            for (const g of geos) {
                arr.set(g.attributes[k].array, o);
                o += g.attributes[k].array.length;
            }
            aus.setAttribute(k, new T.BufferAttribute(arr, a0.itemSize, a0.normalized));
        }
        return aus;
    }
    // Gleiche Ecken teilen einen Index (das Gesetz der Golden-Stufen, r128 mergeVertices): je Ecke ein Schlüssel aus
    // jedem Attribut-Wert × 10^log10(1/tol), ganzzahlig abgeschnitten (~~), die erste Ecke eines Schlüssels gewinnt; gelesen
    // wird das rohe Array (r184 `getX` entnormalisiert, r128 nie).
    function eckenVerschmelzen(geo, tol) {
        const T = root.THREE;
        tol = Math.max(tol == null ? 1e-4 : tol, Number.EPSILON);
        const mul = Math.pow(10, Math.log10(1 / tol));
        const ix = geo.getIndex();
        const namen = Object.keys(geo.attributes);
        if (Object.keys(geo.morphAttributes).length) throw new Error("VERSCHMELZEN: Morph-Attribute an den Ecken");
        const n = ix ? ix.count : geo.attributes.position.count;
        const neu = {};
        for (const k of namen) {
            if (geo.attributes[k].isInterleavedBufferAttribute)
                throw new Error("VERSCHMELZEN: " + k + " ist verschränkt");
            neu[k] = [];
        }
        const schluessel = {};
        const idx = [];
        let naechste = 0;
        for (let i = 0; i < n; i++) {
            const e = ix ? ix.array[i] : i;
            let h = "";
            for (const k of namen) {
                const a = geo.attributes[k];
                for (let c = 0; c < a.itemSize; c++) h += `${~~(a.array[e * a.itemSize + c] * mul)},`;
            }
            if (h in schluessel) idx.push(schluessel[h]);
            else {
                for (const k of namen) {
                    const a = geo.attributes[k];
                    for (let c = 0; c < a.itemSize; c++) neu[k].push(a.array[e * a.itemSize + c]);
                }
                schluessel[h] = naechste;
                idx.push(naechste++);
            }
        }
        const aus = geo.clone();
        for (const k of namen) {
            const a = geo.attributes[k];
            aus.setAttribute(k, new T.BufferAttribute(new a.array.constructor(neu[k]), a.itemSize, a.normalized));
        }
        aus.setIndex(idx);
        return aus;
    }

    // V18.491.243 Lab+core Phyllotaxis; Host none (PHYLO_VIS).
    var PHYLO_GESETZ = { golden: Math.PI * (3 - Math.sqrt(5)) };
    var PHYLO_VIS = { lab: "golden-137.5", host: "none" };

    Object.assign(N, { mulberry32, _vnorm, _vcross, eckenVerschmelzen });
    for (const binde of N.binde) binde();
    delete root.__phytoNaht;

    root.__phytoCore = {
        streuPcg: streuPcg,
        streuPcgFloat: streuPcgFloat,
        streuZelle: streuZelle,
        streuRegion: streuRegion,
        streuRang: streuRang,
        streuRangDerZelle: streuRangDerZelle,
        streuDeckelNachRangBricht: streuDeckelNachRangBricht,
        STREU_WURF: STREU_WURF,
        vn2: vn2,
        fbm2: fbm2,
        barkProfile: barkProfile,
        buildTubeGesetz: buildTubeGesetz,
        STUFEN_BILD_PX: STUFEN_BILD_PX, // die Bild-Höhe eines Baums an der Nahkante seiner Stufe (S3; foundry-core: das Gerüst der L1 ohne Krone)
        impostorFrame: impostorFrame,
        karteRingHalbe: karteRingHalbe, // lod.K3 — die halbe Bild-Höhe eines Hebungs-Rings über einer Algebra
        karteTiefe: karteTiefe, // w4-laub-karte — die Tiefe je Texel der Karte (vor/hinter der Mitte des Rahmens) über einer Algebra
        karteTiefeVersatz: karteTiefeVersatz, // ihr Rückweg: der Versatz in Metern der Vorlage
        scanRadialXZ: scanRadialXZ,
        geoVerschmelzen: geoVerschmelzen, // w5-pipeline — die Teile hintereinander (das Gesetz der Golden-Stufen, kein Addon)
        eckenVerschmelzen: eckenVerschmelzen, // w5-pipeline — gleiche Ecken teilen einen Index
        forestCellRng: forestCellRng,
        FOREST_STAND: FOREST_STAND,
        FREISTAND: FREISTAND,
        forestSeitenlicht: forestSeitenlicht,
        BESTAND: BESTAND, // T2: der Laubbaum im Bestand (Seitenast-Länge und Kronen-Hub)
        bestandArt: bestandArt, // steht die Art im Bestand (Laubbaum ohne `solitaer`)?
        STAMM_KRONE: STAMM_KRONE, // w28-stamm-krone: der Stamm des Laubbaums aus dem Schirm seiner Krone
        stammAusKrone: stammAusKrone,
        kronenSchirm: kronenSchirm, // phyto1: der EINE Messer des Schirms (Stamm aus der Krone, Mantel der Laubkrone, Bildpaar)
        solitaerGestalt: solitaerGestalt,
        forestStandDensity: forestStandDensity,
        RODUNG_GESETZ: RODUNG_GESETZ,
        rodungHaeuser: rodungHaeuser,
        rodungKoepfe: rodungKoepfe,
        rodungRadius: rodungRadius,
        rodungOrte: rodungOrte,
        rodungRing: rodungRing,
        rodungAnteil: rodungAnteil,
        rodungLeute: rodungLeute,
        rodungFaktor: rodungFaktor,
        rodungParzelle: rodungParzelle,
        rodungBildpaar: rodungBildpaar,
        farbeLab: farbeLab,
        forestHangWald: forestHangWald,
        forestGeburt: forestGeburt,
        forestBestand: forestBestand,
        forestDachDichte: forestDachDichte, // B6 — die Dichte der Kronen-Fläche je Art (das Dach im Blick)
        forestDachImBlick: forestDachImBlick, // B6 — die Höhe des Walds gegen den Himmel im Blick (die Silhouette der Ferne)
        forestKronenDeckung: forestKronenDeckung, // K16: die Kronen-Deckung des gepflanzten Bestands (das Dach des Rings liest sie)
        forestOktavMittel: forestOktavMittel, // K16: die Blende einer Oktave unter einem Fußabdruck (Wert → Mittel) // K16: Bestandsdichte + Deckung unter einem Fußabdruck (die Fern-Farbe)
        forestNicheWeights: forestNicheWeights,
        forestNische: forestNische,
        FOREST_STUFE: FOREST_STUFE, // biome-hoehenstufen — das Band der Höhenstufen (DAV, Randalpen)
        forestStufe: forestStufe, // die Faktoren Laub · Tanne · Kiefer an der Höhenstufe u
        forestTreeSize: forestTreeSize,
        // der Lebenslauf des Bestands (Bahn mischwald): die Tafeln, die Kurve je Art, die Größe in der Phase, die Phase des Flecks
        FOREST_ERTRAG: FOREST_ERTRAG,
        forestErtragKurve: forestErtragKurve,
        forestErtragGroesse: forestErtragGroesse,
        WALD_ALTERSKLASSEN: WALD_ALTERSKLASSEN,
        forestAlterStufe: forestAlterStufe,
        forestFleckPhase: forestFleckPhase,
        forestVorher: forestVorher,
        forestMammutRoll: forestMammutRoll,
        forestSizeAndMammut: forestSizeAndMammut,
        FOREST_TOPOLOGY: FOREST_TOPOLOGY,
        SCATTER_STRATUM: SCATTER_STRATUM,
        scatterStratum: scatterStratum,
        FOREST_PACK: FOREST_PACK,
        FOREST_LAB: FOREST_LAB,
        FOREST_SPECIES: FOREST_SPECIES,
        forestLabToHost: forestLabToHost,
        forestHostToLab: forestHostToLab,
        forestGridKey: forestGridKey,
        forestTooClose: forestTooClose,
        forestPrioWins: forestPrioWins,
        forestCrownClear: forestCrownClear,
        FOREST_URTEIL_REIHE: FOREST_URTEIL_REIHE, // w4-b-pflanzen — die Reihe des Urteils: die eigene Zelle, Ring 1, Ring 2
        forestSteht: forestSteht, // w4-b-pflanzen — DAS EINE Urteil der Kronen-Schüchternheit (Wald-Faden und Wirt)
        forestStehende: forestStehende, // w4-b-pflanzen — der Bestand einer Zelle: ihre geborenen Darts, die stehen
        BESTAND_DICHTE: BESTAND_DICHTE, // C225 — Art-Tafel der Dichte (Reineke-b, SDImax, LAImax, k) und der Buchen-Altbestand
        bestandesLai: bestandesLai, // C225 — LAI = LAImax·(1 − e^(−3·SDIrel)) (Bréda 2003)
        lichtUnterDach: lichtUnterDach, // C225 — I/I0 = e^(−k·LAI) (Monsi & Saeki 1953)
        bestandDichte: bestandDichte, // C225 — Stammzahl, G, Dq, SDI, LAI, Licht aus Art und sdiRel (Reineke, de Liocourt)
        bestandDichteHaelt: bestandDichteHaelt, // C225 — der Nerv: SDI = sdiRel·SDImax ≤ SDImax, Licht folgt dem LAI
        naeslundHoehe: naeslundHoehe, // C225 — Höhe aus BHD (Näslund 1936)
        kronenRadius: kronenRadius, // C225 — Kronenradius aus BHD (Pretzsch 2014)
        bestandBaeume: bestandBaeume, // C225 — der Bestand des Entwurfs dichte: Hute-Erbe + de-Liocourt-Stufen im Standraum
        bestandBaeumeHaelt: bestandBaeumeHaelt, // C225 — der Nerv: gepflanzte N/ha ±15 % um d.N
        BESTAND_KACHEL: BESTAND_KACHEL, // C225 — die Kante der Kachel (48 m): das Los des Pflanz-Gangs (`_pflanzGang`)
        pflanzLosHaelt: pflanzLosHaelt, // C225 — der Nerv des Pflanz-Gangs: nach dem Weltbild nimmt jeder Gang ≥ 1 Wurf
        bestandKachel: bestandKachel, // C225 — die Kachel 48 m des Bestands der Welt (Gedächtnis je Kachel, wegwerfbar)
        bestandZelle: bestandZelle, // C225 — die Bäume des Bestands in einer Zelle des Walds: planForestCell pflanzt sie
        DICHTE: DICHTE, // einbauer3 — das Gesetzbuch der Dichte, wortgleich aus dem Entwurf artifacts/entwurf/dichte (derive → build → lehren)
        DICHTE_TYPEN: DICHTE_TYPEN, // einbauer3 — die Bestandstypen (Altbestand · Plenterwald · Altersklassenwald · Hutewald · Zerfallsphase)
        dichteParameter: dichteParameter, // einbauer3 — die Szene als Funktion der Welt: PARAMETER aus Saat, Ort, Typ, Alter, N, Boden, Hang, Jahr, Sonne
        forestSchluss: forestSchluss, // w16-wald-innen — der Kronen-Schluss des Bestands aus dem Stand (Mindestabstand × c)
        forestLichtung: forestLichtung, // w16-wald-innen — die Geburt des Walds am Stand (0 = Lichtung/Wiese)
        forestWaldgrenze: forestWaldgrenze, // w16-wald-innen-pm — die Geburt im Schnee des Sommers (gelaende-core `schnee`)
        forestOrt: forestOrt, // w20-wald-kosten — die Geburt im Saum jenseits des Siedlungsrands (fachwerk `siedlungsReich`)
        forestOrtAbstand: forestOrtAbstand, // w20-wald-kosten — der Abstand jenseits des nächsten Siedlungsrands [x, z, rand]
        forestSchicht: forestSchicht, // w16-wald-innen — die Schicht eines Darts: 1 Dach, das Alter im Zwischen-/Unterstand, 0
        FOREST_URTEIL_REICH: FOREST_URTEIL_REICH, // w16-wald-innen — die Zellen ±n, deren geborene Darts ein Bestand liest
        forestKammKronen: forestKammKronen, // w10-ferne — die Bäume des Bestands, deren Krone den Kamm gegen den Himmel trägt
        KAMM_FELDER: KAMM_FELDER,
        planForestCell: planForestCell,
        growSkeleton: growSkeleton,
        genomStrom: genomStrom, // w4-b-pflanzen — der Sub-Strom eines Genoms (xorshift32 über dem FNV-Zustand seines Namens)
        WUCHS_ZAHLEN: WUCHS_ZAHLEN, // w4-b-pflanzen — das Maß des gepackten Wuchses (Kopf · Segment · Blatt · Lauf)
        wuchsPacken: wuchsPacken, // w4-b-pflanzen — das Skelett als EIN Float64Array (der Transfer des Wald-Fadens)
        wuchsEntpacken: wuchsEntpacken, // w4-b-pflanzen — dasselbe Skelett zurück, Feld für Feld
        PHYLO_GESETZ: PHYLO_GESETZ,
        PHYLO_VIS: PHYLO_VIS,
        WX_GESETZ: WX_GESETZ,
        WX_VIS: WX_VIS,
        WX_LICHT: WX_LICHT,
        WIND_FELD: WIND_FELD, // wetter.K5 · K1 — der Wind am Ort in m/s und die Front
        windRichtung: windRichtung, // wetter.K5 — DIE EINE Wind-Richtung (Saat, Zeit)
        windGrund: windGrund, // wetter.K1 — die Grundrichtung, mit der die Fronten ziehen
        wetterAt: wetterAt, // wetter.K1 — DAS Wetter am Ort (Saat, Ort, Zeit, Δ des Orts, Jahr) → Zeile von WX_GESETZ
        frontForm: frontForm, // die Wetter-Blase — DIE Form der Front (Zahlen: wetterAt; Knoten: die Kuppel, welt-licht frontRechnung)
        RECHNUNG_ZAHL: RECHNUNG_ZAHL, // die Grundrechenarten der Form mit Zahlen
        stufenGewichte: stufenGewichte, // die Gewichte der Stufen (klar · nebel · bewoelkt · regen · sturm) aus Front und Feuchte
        naturMisch: naturMisch, // ein Kanal der Natur aus seinen fünf Zeilen über die Gewichte der Stufen
        frontTafel: frontTafel, // was die Kuppel am Spieler liest: Saat-Zahlen, Basis, Fenster der Lagen, Stufen, die Front
        LAGE_FENSTER: LAGE_FENSTER, // die Lagen vor und hinter dem Spieler, die die Kuppel trägt
        MEER_FERNE: MEER_FERNE, // planet.wetter.extreme#4 — die Fernwirkung des Meers auf den Regen (Walker-Welle, Quote je K)
        wetterMeerIndexK: meerIndexK,
        wetterSturmJahr: wetterSturmJahr, // der Sturm eines Jahrs gegen das Klima, ohne Sturm-Klima 0 (Leser: das Riff)
        wetterSturmKlima: wetterSturmKlima, // der Anteil der Sturm-Zeit im Klima des Orts (Leser: das Riff) // der Index des Beckens der Woche, den `wetterAt` liest (planet-core `planetMeerWaerme`)
        WETTER_LAGE: WETTER_LAGE, // planet.wetter.lagen#2 — der Durchzug: Phase, Front-Stärke, Druck, Drehung
        lageWaerme: lageWaerme, // planet.wetter.extreme#2 — die Wärme der Luftmasse des Blocks (K) an Ort und Uhr
        WETTER_ORT: WETTER_ORT, // wetter-am-ort — das Maß des Felds am Ort (Kante, Eingriff, Lee, Relief, Profil, Mäander)
        wetterFeldAm: wetterFeldAm, // wetter-am-ort — DAS Feld am Ort {fog, sun, grey, wind, rain} mit Relief und Eingriff
        windWeg: windWeg, // wetter-am-ort — ∫ windRichtung dτ geschlossen (der Zug der Wolken-Schicht)
        windProfil: windProfil, // wetter-am-ort — der Wind über der Höhe (Hellmann) als Faktor des Winds am Ort
        treePhenotype: treePhenotype,
        artPhaenotyp: artPhaenotyp, // K24 — der Phänotyp einer Art: Gesetz ⊕ Phänotyp-Zeile (Wirt, Linsen, treeParams)
        treeParams: treeParams, // K24 — DIE EINE Ableitung Dials → P (Studio, Foundry-Worker)
        LEBENSLAUF: LEBENSLAUF, // lebenslauf#2 — die Gestalt des Alters (Krone, Ansatz, Totäste, Borke)
        baumLebenslauf: baumLebenslauf,
        lebensKurveDerArt: lebensKurveDerArt,
        stufenRezept: stufenRezept, // K24 — das Rezept einer Bau-Stufe (foundry-core emitTree delegiert)
        WUCHS_BILD: WUCHS_BILD, // wuchs1 — DER WUCHS AM BILD: wuchs(saat, d), das Band (1 px Fehler, Sprung ≤ 1 px)
        wuchsAnfang: wuchsAnfang, // wuchs2 — wie viele Läufe der Reihe am Detail d stehen (Durchmesser ≥ 1 px)
        blattAmBild: blattAmBild, // wuchs2 — die Blätter am Detail d: alle über dem Pixel, darunter Flächen-Erhalt (Cook 2007)
        wuchsReihe: wuchsReihe, // wuchs1 — die EINE Reihenfolge der Läufe nach Gewicht (geschlossen unter Eltern)
        blattReihe: blattReihe, // wuchs1 — die EINE Reihenfolge der Blätter (van der Corput: jeder Anfang gestreut)
        bahnAmBild: bahnAmBild, // wuchs1 — die Bahn eines Strangs mit 1 px Versatz (Douglas-Peucker)
        verschachtelung: verschachtelung, // wuchs1 — Kennwert: Anteil des kleinen Wuchses im großen an derselben Stelle
        sprungPx: sprungPx, // wuchs1 — Kennwert: der Versatz der Silhouette am Wechsel in px
        SILHOUETTE_PAAR: SILHOUETTE_PAAR, // baum3 — arten#2: Raster, Azimute, Schwelle des Blindtests
        silhouetteMaske: silhouetteMaske,
        silhouetteMasken: silhouetteMasken,
        silhouetteAbstand: silhouetteAbstand,
        silhouettenPaare: silhouettenPaare, // baum3 — arten#2: der Anteil unterscheidbarer Paare (drehungsfrei)
        karteTraegtGestalt: karteTraegtGestalt, // baum3 — der Nerv der Karte: Art, Gestalt, Prägung ihres Baums
        hexOffsetHSL: hexOffsetHSL, // K24 — der Farb-Wurf im HSL-Raum (r128-Arithmetik, renderer-frei)
        bakeLeafAtlasCanvas: bakeLeafAtlasCanvas,
        bakeLeafAtlasBild: bakeLeafAtlasBild, // das Textur-Bild des EINEN Atlas: blutend, Zell-Mittel gleich, deckungstreue Mips, `wert`
        blattAtlasFracht: blattAtlasFracht, // die Fracht des Atlas je Format: BC3 ab Stufe 0 (K20), rgba ab Stufe 1 (05.10.)
        BLATT_ATLAS_ZELLE: BLATT_ATLAS_ZELLE, // die Zelle des Atlas in Pixeln (512, 05.10.)
        buildFoliageQuads: buildFoliageQuads,
        kronenNormalen: kronenNormalen, // K68: die Normale der Krone (Ellipsoid × Karte) — foundry-core vor dem Laub-Merge
        kronenPartien: kronenPartien, // T2: die Ast-Partie je Lauf — die Laubkrone lichtet je Partie
        KRONEN_NORMALE: KRONEN_NORMALE,
        mulberry32: mulberry32, // der Vorlagen-RNG (der Strom des Wuchses; gate:pflanzen-nah wächst dasselbe Skelett)
        kronenLagen: kronenLagen, // S3: die Lagen einer Krone — der Bau-Regler der Karten-Wahl (foundry-core __lagenWahl)
        quadLagen: quadLagen, // S3: die Lagen beliebiger Karten (Strähnen der Trauer-Krone)
        lagenZaehler: lagenZaehler, // die Arbeit des Lagen-Rasters: Rufe · Dreiecke · Proben · Treffer (gate:asset-contract)
        BLATT_ATLAS_BREIT: BLATT_ATLAS_BREIT, // der Atlas-Steckbrief (Zellen + Kern + Füllung) der Breitblatt-Zellen
        BLATT_ATLAS_WEDEL: BLATT_ATLAS_WEDEL, // der Atlas-Steckbrief (Zelle + Kern + Füllung) des Wedels (S3: Zelle 3)
        buildLeafBlades: buildLeafBlades, // Eins W4 (P1): die 30-Vert-Superformel-Klinge für L0
        ZWEIG_BLATT: ZWEIG_BLATT, // der Blatt-Zweig der Baum-Zellen (Pixel-Maße des Malers, 05.10.)
        ZWEIG_GROSS: ZWEIG_GROSS, // der Großblatt-Zweig der Zelle 2 (Strauch; 05.10.)
        ZWEIG_WEIDE: ZWEIG_WEIDE, // der Weiden-Zweig der Zelle 1 (die Trauer-Strähnen; Integration 05.10.)
        BLATT_ATLAS_WEIDE: BLATT_ATLAS_WEIDE, // der Atlas-Steckbrief der Weiden-Zelle (Integration 05.10.)
        BLATT_ATLAS_GROSS: BLATT_ATLAS_GROSS, // der Atlas-Steckbrief der Großblatt-Zelle (05.10.)
        WEDEL_ZWEIG: WEDEL_ZWEIG, // der Wedel der Wedel-Zelle (Pixel-Maße des Malers, S3 09.10.)
        BLUETEN_BLATT: BLUETEN_BLATT, // das Blütenblatt: Grund-Verlauf, Rückbiegung, Würfel je Blatt (05.10.)
        SAFTMAL_GESETZ: SAFTMAL_GESETZ, // erleben.kopplung.wahrnehmung#3 — das Saftmal aus dem Sinn der Biene (Farb-Sechseck)
        bluetenSaftmal: bluetenSaftmal,
        BLATT_UNTERSEITE: BLATT_UNTERSEITE, // die hellere, mattere Blatt-Unterseite — Labor-Shader und Welt-Stoff (05.10.)
        BIRKEN_RINDE: BIRKEN_RINDE, // die papierene Rinde: Lentizellen-Zeilen, Fuß-Borke, Zweig-Rinde (05.10.)
        RINDEN_GITTER: RINDEN_GITTER, // das Gitter-Gesetz der Rinde: Plattenrisse nur, was die Ringe tragen (05.10.)
        superR: superR,
        LEAF_SHAPES: LEAF_SHAPES,
        buildBoulderGeometry: buildBoulderGeometry,
        buildCrystalPointGeometry: buildCrystalPointGeometry,
        buildBarkTubeArrays: buildBarkTubeArrays,
        lodDitherIGN: lodDitherIGN, // W5.3 — das foundry-core-_dh (Interleaved-Gradient-Noise), byte-genau
        lodCrossfadeMask: lodCrossfadeMask, // W5.3 — die EINE Studio-Dither-Blenden-Quelle (FIX v37)
        KARTEN_GESETZ: KARTEN_GESETZ, // W6 — der Karten-Atlas: Schwelle · Normal-Teiler · kleinste Mip-Seite
        karteMasse: karteMasse,
        karteRang: karteRang, // GLIED Ankunft/Schlange — der Rang einer Karte in der Back-Schlange aus dem Schirm (Funkhouser 1993)
        karteRinge: karteRinge, // lod.K3 — die Hebungs-Ringe der Schicht (die Atlas-Diät)
        karteGlaetteGaenge: karteGlaetteGaenge,
        impostorMips: impostorMips,
        bc1Kodiere: bc1Kodiere,
        bc3Kodiere: bc3Kodiere, // die Fracht mit stetiger Alpha (der Blatt-Atlas, K20)
        bcDekodiere: bcDekodiere,
        karteSaumRinge: karteSaumRinge, // w4-laub-saum — der Saum je Hebungs-Ring: Seitenmaß der Texel und Kronen-Fuß
        karteSaumSchluessel: karteSaumSchluessel, // w23-karte-l2 — der Schlüssel der Wahl jeder Stufe (Band, Muster, Stamm)
        karteSaumMuster: karteSaumMuster, // das Zell-Muster des Saums (die GPU-Ablage rechnet es bitgleich)
        bodenBand: bodenBand, // Waldboden 04.10. — das Trapez-Band des Boden-Gesetzes
        bodenGewicht: bodenGewicht, // Waldboden 04.10. — das Gewicht einer Boden-Art (Labor-Wald + Nah-Streu der Welt)
        BUDGET_GESETZ: BUDGET_GESETZ, // W8 — das Budget-Gesetz: Glut-Schwelle, Teil-Deckel, Verschmelz-Deckel, Form
        budgetStoff: budgetStoff, // die EINE Material-Identität (Wirts-Material-Cache, Faltung, Wand)
        budgetRegler: budgetRegler, // die EINEN Material-Zahlen eines Stoffs (Schlüssel + Wirts-Material)
        budgetSeh: budgetSeh, // die Seh-Klasse eines Stoffs aus dem Gesetzbuch (null = Bruch)
        budgetFuellFarbe: budgetFuellFarbe, // die Füll-Farbe eines Teils ohne Vertex-Farbe (Wirt + Faltung)
        LOOK_KLASSEN: LOOK_KLASSEN, // die EINE Liste der Look-Stoffe (FELL_LOOK/HAUT_LOOK/HAAR_LOOK)
        budgetLook: budgetLook,
        budgetSeite: budgetSeite,
        budgetGlut: budgetGlut,
        budgetSippe: budgetSippe, // die EINE Verschmelz-Regel eines Teils (Wirt: Flatten + Ofen, Gesetz: Draws)
        budgetSippen: budgetSippen, // Dreiecke + Draws einer gelieferten Stufe nach der Regel des Wirts
        budgetGestaltVersatz: budgetGestaltVersatz, // dieselbe Gestalt, nur verschoben (Flügel-Instanz des Wirts) — der Versatz oder null
        budgetWurf: budgetWurf, // S3: der Schatten-Teil einer Stufe (Dreiecke, Teile)
        budgetZeile: budgetZeile, // Stufen-Klammer + Budget-Zeile eines Kerns
        kerneVereinen: kerneVereinen, // der EINE Merge der Zweit-Kern-Blöcke (Stufen · Budget · Gestalten)
        budgetErzwingen: budgetErzwingen, // DER Ausgang: faltet auf die Zeile, berichtet vorher/nachher + Bruch
        budgetFrei: budgetFrei, // E8.1: die Dreiecke, die die Zeile frei stellt (`ohneVerband`, vor der Faltung gezählt)
        boeTempo: boeTempo, // wind-saison — die Böe zieht mit dem Wind (Taylor 1938)
        WIND_GESETZ: WIND_GESETZ, // K19 — das Wind-Gesetz des Baums (f0 = kF·D/H², Stamm < Ast < Blatt, Last ∝ U^vogel)
        stammDurchmesser: stammDurchmesser, // K19 — der Fuß-Durchmesser der gelieferten Gestalt (Ring des Stamm-Strangs)
        windSchlankheit: windSchlankheit, // K19 — δ = D(Brusthöhe) / H der gelieferten Gestalt
        windSchlankheitAchse: windSchlankheitAchse, // K19 — dasselbe δ an der Stamm-Achse eines Skeletts (Werkstatt-Baum)
        windAusschlag: windAusschlag, // K19 — DER EINE Wind-Term über einer Algebra (Welt-Stoff, Labor-Shader, Linse)
        WIND_ZAHLEN: WIND_ZAHLEN, // K19 — die Zahlen-Algebra des Terms
        KRONE_JAHR: KRONE_JAHR, // w21 — das Holz der kahlen Krone (Anteil ihrer Sommer-Deckung)
        kroneImBlick: kroneImBlick, // B4 — DIE KRONE IM BLICK: die Deckung von oben auf dem Weg des Blicks (Beer–Lambert)
        KRONE_BLICK: KRONE_BLICK,
        kroneImJahr: kroneImJahr, // w21 — DIE KRONE IM JAHR über einer Algebra (Fern-Krone: Ring, Boden, Kamm, Panorama)
        kroneJahrTeile: kroneJahrTeile, // jahreslauf#2 — die Teile des Jahrs eines Punkts aus den Arten (Fern-Faden, Linse F10)
        HALM_JAHR: HALM_JAHR, // w26 — die Gestalt des Halms im Jahr: ab welcher waagrechten Normale er seine Breite trägt
        halmImJahr: halmImJahr, // w26 — DER HALM IM JAHR über einer Algebra (Nah-Wiese, Ferne, Schale, Labor): Länge × ha, Breite bleibt
        PHAENO_GESETZ: PHAENO_GESETZ, // jahreslauf#2 — die Phänologie je Art: GTS-Schwellen von Laub und Blüte (DWD 1991–2020)
        phaenoArt: phaenoArt, // jahreslauf#2 — die Schwellen einer Art [Laub, Blüte oder −1]
        gruenSumme: gruenSumme, // jahreslauf#2 — die Grünland-Temperatursumme zur Phase aus der Jahres-Welle des Orts
        laubImJahr: laubImJahr, // jahreslauf#2 — das Laub einer Art im Jahr über einer Algebra (CPU, Stoff)
        bluehImJahr: bluehImJahr, // jahreslauf#2 — die Blüte einer Art im Jahr über einer Algebra (CPU, Stoff)
        KAETZCHEN_GESETZ: KAETZCHEN_GESETZ, // jahreslauf#3 — das Kätzchen der Kätzchenblüher: Länge, Dicke, Farbe, je Trieb
        kaetzchenArt: kaetzchenArt, // jahreslauf#3 — die Zeile des Kätzchens eines Rezepts oder null
        kaetzchenKopplung: kaetzchenKopplung, // jahreslauf#3 — die Linse J: Blüte-Zeile ↔ Kätzchen → [Täter]
        HERBST_GESETZ: HERBST_GESETZ, // jahreslauf#2 — der Herbst je Art: der Ton des Laubs und sein Band (CIELAB-Buntton)
        herbstArtVon: herbstArtVon, // jahreslauf#2 — die Art des Herbsts eines Rezepts (Labor) oder null
        herbstVersatz: herbstVersatz, // jahreslauf#2 — der Versatz der Tönung einer Art an der Herbst-Stütze, je Kanal
        herbstTon: herbstTon, // jahreslauf#2 — die Tönung einer Art an der Herbst-Stütze (in der Klemme), je Kanal
        herbstStuetze: herbstStuetze, // jahreslauf#2 — die Tönung der Herbst-Stütze des Bestands, je Kanal
        herbstImJahr: herbstImJahr, // jahreslauf#2 — die Tönung einer Art im Jahr über einer Algebra (CPU, Stoff, Labor)
        LAUB_MISCHUNG: LAUB_MISCHUNG, // ferne#1 — die Mischung des gebackenen Blatts (Bäcker foundry-core `_blattTint`)
        laubGebacken: laubGebacken, // ferne#1 — das Mittel des gebackenen Blatts einer Art, linear (das Laub der Ferne)
        ACKER_GESETZ: ACKER_GESETZ, // acker-kette — der bestellte Acker: Furchen des Pflugs, die Kulturpflanze in Reihen, ihr Wuchs je Tag
        ackerStand: ackerStand, // acker-kette — der Stand des Ackers n Tage nach der Saat (Höhe, Reife, Deckung, Stoppel, Farbe)
        ackerTage: ackerTage, // acker-kette — die Tage seit der Saat des Dorfs zur Phase des Jahrs
        RIFF_GESETZ: RIFF_GESETZ, // leben.wasser.rhythmen#4 — das Riff: Grad-Wochen (NOAA CRW), Bleiche, Tod, Erholung (Gilmour 2013)
        riffGradWochen: riffGradWochen,
        riffJahr: riffJahr,
        riffReihe: riffReihe, // die Deckung des Riffs über die Jahre aus den HotSpots des Planeten (Leser: `_riffSprosse`)
        ackerBestand: ackerBestand, // getreide-feld — Pflanzen und Halme je m² aus Saat × Feldaufgang × Bestockung, die Drillreihe
        WIND_GLSL: WIND_GLSL, // K19 — die GLSL-Algebra des Terms (Labor)
        LAUB_LICHT: LAUB_LICHT, // K19 — Durchlass des Blatts (tau = T/R je Laub/Nadel) und die Vorwärts-Keule
        laubDurchlass: laubDurchlass, // K19 — DER EINE Laub-Licht-Term über einer Algebra (Welt-Stoff, Labor-Shader, Linse)
        HALM_GESETZ: HALM_GESETZ, // w4-wiese-nah — der Halm: Querschnitt, Adern, Spitze, Narbe, Cuticula, Ähre
        halmLinie: halmLinie, // w28-halm-trieb — die Mittellinie eines Blatts (Ort und Neigung bei Bogen-Anteil s)
        halmQuer: halmQuer, // die Steigung des Querschnitts (Kiel + Rippen) über einer Algebra
        halmAder: halmAder, // der Faktor der Adern und der Mittel-Rippe auf die Albedo über einer Algebra
        halmNarbe: halmNarbe, // das Licht in der Narbe (direkt · Himmel) über einer Algebra — Halm und Boden darunter
        BODEN_STOFF_GESETZ: BODEN_STOFF_GESETZ, // stoffe#2 — N und P je Zelle: Fixierer (Klee, Erle), P aus dem Gestein, die Decke
        kleeStufe: kleeStufe, // stoffe#2 — die Bindung des Klees n Jahre nach seiner Saat (Achtel)
        bodenStoffe: bodenStoffe, // stoffe#2 — N und P am Ort (rein); der Wuchs liest ihr Minimum
    };
})(typeof self !== "undefined" ? self : typeof globalThis !== "undefined" ? globalThis : this);
