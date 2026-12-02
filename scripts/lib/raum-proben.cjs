"use strict";
// scripts/lib/raum-proben.cjs — DIE FUNKTION DES RAUMS (raum-funktion, Karte mensch.bau.innen#3; Teil I der Settlement-Linse
// `node scripts/diag-settlement.cjs --nur-i`, ihr Selbsttest in `--selftest`). Die Linse misst KONSUM, nie Existenz: je Bau des
// Plans baut sie das Haus durch den EINEN Weg der Welt (`hausParams` → `HAUS`, wie `buildInstance`), stellt das Auge in die
// Tür-Pose der Station (k2-mensch-bau: 1,6 m hinter der Haustür, Auge 1,4 m, Blick 7 m ins Haus, fov 75° bei 16:9) und
// fragt je Gerät (die Marke `geraet` in `furniture`) den Strahl vom Auge gegen die gebauten Wände (`solids`). Ein Werk-Bau mit
// Haustür, aus dessen Tür kein Gerät seiner Funktion im Bild steht, fällt beim Namen: „Werk-Bau <rolle> ohne Gerät seiner
// Funktion“. Ein Werk-Bau ohne Raumprogramm fällt beim Namen; ein Wohnhaus, das Gerät trägt oder eine Werk-Funktion, fällt beim
// Namen (das Wohnprogramm bleibt, wie es stand). Leser: gate:settlement (check.yml Gruppe 7), die Vorprüfung der Bahn raum-funktion.
const RAUM_ORT = { seed: 7, nH: 300 }; // der Messort stadt-voll („dorf 7 300“)
const POSE = { tief: 1.6, auge: 1.4, blick: 7, ziel: 1.2, tanV: Math.tan((37.5 * Math.PI) / 180), aspekt: 16 / 9 };
// LESBAR: ein Gerät liest der Prüfer, wenn ≥ 25 % seines Kastens frei im Bild stehen und das Freie ≥ 0,5 % des Bilds deckt (bei 640×360
// ≈ 1 150 px, ein Kasten von ≈ 34 px im Geviert — geeicht an den Tür-Bildern der Bahn: das Pult des Pfarrhauses 0,74 % liest, der
// Schanktisch des Gasthauses 0,16 % nicht)
const LESBAR = { frei: 0.25, anteil: 0.005 };
const WOHN_FUNK = new Set(["kueche", "stube", "vorrat", "kammer"]);
const OHNE_WERK = new Set(["wohnhaus"]); // die Rolle des Wohn-Loses — jede andere Rolle ist ein Werk-Bau (die Scheune eingeschlossen)

// der Schnitt der Strecke a→b mit einem Quader (Slab), ohne die Enden (0,02 · 0,98)
function trifft(a, b, q) {
    let t0 = 0.02,
        t1 = 0.98;
    for (let i = 0; i < 3; i++) {
        const d = b[i] - a[i];
        if (Math.abs(d) < 1e-9) {
            if (a[i] < q.min[i] || a[i] > q.max[i]) return false;
            continue;
        }
        let u = (q.min[i] - a[i]) / d,
            v = (q.max[i] - a[i]) / d;
        if (u > v) [u, v] = [v, u];
        t0 = Math.max(t0, u);
        t1 = Math.min(t1, v);
        if (t0 > t1) return false;
    }
    return true;
}
// steht der Punkt p im Bild des Auges e (Blick zum Ziel l) und frei von jeder Wand?
function imBild(e, l, p, solids) {
    const f = [l[0] - e[0], l[1] - e[1], l[2] - e[2]],
        fl = Math.hypot(...f);
    f.forEach((v, i) => (f[i] = v / fl));
    const d = [p[0] - e[0], p[1] - e[1], p[2] - e[2]],
        zc = d[0] * f[0] + d[1] * f[1] + d[2] * f[2];
    if (zc < 0.3) return false;
    const up = [0, f[2], -f[1]],
        yc = d[1] * up[1] + d[2] * up[2],
        xc = d[0];
    if (Math.abs(xc) > zc * POSE.tanV * POSE.aspekt || Math.abs(yc) > zc * POSE.tanV) return false;
    return !solids.some((q) => trifft(e, p, q));
}
// das Haus eines Slots auf dem Weg der Welt (buildInstance: hausParams des Rezepts, der Same des Slots, die Parameter der Nahstufe
// `stufe0Param` — Türme und Armut sparen dort Möbel; die Linse sieht, was die Welt baut, nie das volle Gesetz daneben)
function hausVon(FC, s, mat) {
    const P = FC.hausParams(FC.PRESETS[s.kultur], s.ov || null);
    if (!(s.ov && s.ov.seed != null)) P.seed = s.seed;
    return FC.HAUS(globalThis.THREE, mat, FC.stufe0Param(P));
}
// die Tür-Pose der Station im Rahmen des Hauses: die Haustür steht an der Front (−z, `tuer`), der Blick führt ihre Normale ins Haus
// (+z), das Auge 1,6 m hinein, das Ziel 7 m hinein. Die Station leitet die Richtung heute aus der Mitte des Grundrisses ab (`sl.obb`);
// trägt der Grundriss Hof oder Anbau, blickt sie die Fassade entlang (der Kandidat: cloud-post/raum-funktion-station/)
function poseVon(tu) {
    const p = (t, h) => [tu.x, tu.y + h, tu.z + t];
    return [p(POSE.tief, POSE.auge), p(POSE.blick, POSE.ziel)];
}
// was den Blick sperrt: die Wände (`solids`), das Gezeichnete, das den Gang nicht hält (`strahl`: Geländer, Wangen, Stäbe), und jeder Lauf
// des Erdgeschosses als Block seiner Stufen (Tritt und Setzstufe bis zum Boden — von der Seite ist die Treppe eine Masse, kein Gitter)
function sperren(H) {
    const D = H.dims,
        L = (H.solids || []).concat(H.strahl || []);
    for (const f of D.flights || [])
        if (Math.abs(f.base - D.tuer.y) < 0.05)
            for (let i = 0; i < f.N; i++) {
                const za = f.zFoot + f.dir * i * f.go,
                    zb = za + f.dir * f.go;
                L.push({ min: [f.x0, f.base, Math.min(za, zb)], max: [f.x1, f.base + f.rise * (i + 1), Math.max(za, zb)] });
            }
    return L;
}
// der Bild-Anteil eines Geräts (`f`, ein Kasten) im Blick `b` (raumBlick): seine Punkte im Gitter n×n×n, der Anteil im Bild und frei
// (`frei`), mal der Fläche seines Umrisses auf dem Schirm (`flaeche`, Anteil am Bild) — das Maß, das der Prüfer liest (`anteil`)
function bildAnteil(b, f, n = 6) {
    const e = b.e,
        l = b.l,
        fv = [l[0] - e[0], l[1] - e[1], l[2] - e[2]],
        fl = Math.hypot(...fv);
    fv.forEach((v, i) => (fv[i] = v / fl));
    const up = [0, fv[2], -fv[1]],
        sx = POSE.tanV * POSE.aspekt,
        sy = POSE.tanV;
    const proj = (p) => {
        const d = [p[0] - e[0], p[1] - e[1], p[2] - e[2]],
            zc = d[0] * fv[0] + d[1] * fv[1] + d[2] * fv[2];
        return zc < 0.3 ? null : [d[0] / zc / sx, (d[1] * up[1] + d[2] * up[2]) / zc / sy];
    };
    let x0 = 1,
        x1 = -1,
        y0 = 1,
        y1 = -1,
        frei = 0;
    for (let i = 0; i < 8; i++) {
        const q = proj([i & 1 ? f.max[0] : f.min[0], i & 2 ? f.max[1] : f.min[1], i & 4 ? f.max[2] : f.min[2]]);
        if (!q) continue;
        x0 = Math.min(x0, Math.max(-1, q[0]));
        x1 = Math.max(x1, Math.min(1, q[0]));
        y0 = Math.min(y0, Math.max(-1, q[1]));
        y1 = Math.max(y1, Math.min(1, q[1]));
    }
    for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++)
            for (let k = 0; k < n; k++) {
                const p = [0, 1, 2].map((a, ai) => f.min[a] + ((([i, j, k][ai] + 0.5) / n) * (f.max[a] - f.min[a])));
                if (imBild(e, l, p, b.wand)) frei++;
            }
    const flaeche = x1 > x0 && y1 > y0 ? ((x1 - x0) * (y1 - y0)) / 4 : 0;
    return { frei: frei / n ** 3, flaeche, anteil: (frei / n ** 3) * flaeche };
}
// je Bau: seine Funktionen im Erdgeschoss, sein Gerät, das Gerät im Bild der Tür
function raumBlick(FC, s, mat) {
    const H = hausVon(FC, s, mat),
        D = H.dims,
        eg = D.rooms.filter((r) => r.floor === 0).map((r) => r.func),
        alle = H.furniture.filter((f) => f.geraet && f.min[1] < D.egTop),
        ger = alle.filter((f) => f.funk === D.funktion); // das Gerät DER Funktion des Baus (die erste Werk-Klasse seines Programms)
    if (!D.tuer) return { tuer: false, funktion: D.funktion, eg, ger: alle.length, sicht: [] };
    const [e, l] = poseVon(D.tuer);
    const wand = sperren(H);
    const b = { e, l, wand },
        sicht = ger.filter((f) => {
            const m = bildAnteil(b, f);
            return m.frei >= LESBAR.frei && m.anteil >= LESBAR.anteil;
        });
    return { tuer: true, funktion: D.funktion, eg, ger: alle.length, sicht: [...new Set(sicht.map((f) => f.geraet))], H, e, l, wand, kandidat: ger };
}
// der Gang der Linse: je Rolle n Bauten, mit Tür, mit Gerät im Bild, die Wörter des Geräts; Wohnhäuser gezählt
function raumFunktion(FC, o = {}) {
    const t0 = Date.now(),
        ort = o.ort || RAUM_ORT,
        A = FC.exportSettlement(ort),
        M = {},
        mat = (r) => M[r] || (M[r] = Object.assign(new globalThis.THREE.MeshBasicMaterial(), { __role: r }));
    const je = {},
        fehl = [];
    let wohn = 0,
        wohnRot = 0;
    for (const s0 of A.slots) {
        const s = o.slot ? o.slot(s0) : s0,
            werk = !OHNE_WERK.has(s.rolle);
        // der Selbsttest fährt je Mutante nur die Rollen, an denen sie fällt (`o.nur`), höchstens `o.je` Bauten je Rolle
        if (o.nur && !o.nur.has(s0.rolle)) continue;
        if (o.je && ((werk ? (je[s.rolle] || {}).n : wohn) || 0) >= o.je) continue;
        if (werk && !(s.ov && s.ov.programm)) {
            fehl.push(`Werk-Bau ${s.rolle} ohne Raumprogramm (ov.programm leer, #${s.seed})`);
            continue;
        }
        let b;
        try {
            b = raumBlick(FC, s, mat);
        } catch (e) {
            fehl.push(`Werk-Bau ${s.rolle} bricht: ${String(e.message || e).slice(0, 160)}`);
            continue;
        }
        if (!werk) {
            wohn++;
            if (b.ger || b.eg.some((f) => !WOHN_FUNK.has(f))) wohnRot++;
            continue;
        }
        const r = je[s.rolle] || (je[s.rolle] = { n: 0, tuer: 0, sicht: 0, geraet: {} });
        r.n++;
        r.funktion = b.funktion;
        if (!b.tuer) continue;
        r.tuer++;
        if (b.sicht.length) r.sicht++;
        for (const g of b.sicht) r.geraet[g] = (r.geraet[g] || 0) + 1;
    }
    for (const [rolle, r] of Object.entries(je))
        if (r.tuer && r.sicht < r.tuer) fehl.push(`Werk-Bau ${rolle} ohne Gerät seiner Funktion (${r.tuer - r.sicht} von ${r.tuer} aus der Tür)`);
    if (wohnRot) fehl.push(`${wohnRot} von ${wohn} Wohnhäusern tragen Gerät oder eine Werk-Funktion (das Wohnprogramm stand)`);
    return { ort, rollen: Object.keys(je).length, werk: Object.values(je).reduce((a, r) => a + r.n, 0), wohn, je, fehl, ms: Date.now() - t0 };
}
// das Urteil (I1)
function raumUrteil(R, check) {
    const ohneTuer = Object.entries(R.je)
        .filter(([, r]) => r.tuer < r.n)
        .map(([k, r]) => `${k} ${r.n - r.tuer}`);
    check(
        `I1 DIE FUNKTION DES RAUMS: ${R.werk} Werk-Bauten in ${R.rollen} Rollen an „dorf ${R.ort.seed} ${R.ort.nH}“ — aus jeder Tür das Gerät der Funktion im Bild; ${R.wohn} Wohnhäuser im Wohnprogramm${ohneTuer.length ? "; ohne Haustür (Rundbau, kein Tür-Blick): " + ohneTuer.join(", ") : ""}`,
        !R.fehl.length,
        R.fehl.slice(0, 6).join(" · ")
    );
}
// DIE TÄTER (der Selbsttest): der Kern vor dem Schnitt — die Wand des Flurs steht, das Gerät fehlt, das Programm fällt aufs Wohnen
const RAUM_TAETER = {
    "Flurwand zu": [["r.offen=k===0&&!!RAUM_OFFEN[r.func];", "r.offen=false;"]],
    // seit haus-stoff-1 Kopf 2 stellt der Kern das Gerät der Funktion an zwei Zeilen: die Zelle (GER) und das Hauptstück in der Diele
    "ohne Gerät": [
        ["      else if(GER[room.func]) GER[room.func]();\n", ""],
        ["if(WERKHAUS&&RP.funktion&&ROLLEN_HAUPT[RP.funktion]&&rooms.some(r=>r.floor===0&&r.offen)){", "if(0){"],
    ],
    "Wohnprogramm für alle": [["const RP=P.programm?raumProgramm(P.programm,P.grundriss):null;", "const RP=null;"]],
    "Nahstufe spart das Gerät": [['moebel: tuer ? "tuer" : false', "moebel: false"]],
};
const RAUM_SOLL = {
    "Flurwand zu": /ohne Gerät seiner Funktion/,
    "ohne Gerät": /ohne Gerät seiner Funktion/,
    "Wohnprogramm für alle": /ohne Gerät seiner Funktion/,
    "Nahstufe spart das Gerät": /Werk-Bau wohnturm ohne Gerät seiner Funktion/,
    "ohne Programm": /ohne Raumprogramm/,
    "Wohnhaus mit Laden": /Wohnhäusern tragen Gerät/,
};
// DER SELBSTTEST (diag-settlement --selftest): je Täter am Kern und je Täter am Plan fällt die Linse beim Namen — je Mutante nur die
// Rollen, an denen sie fällt (Schank, Laden, Werk; der Turm der Nahstufe; das Wohnhaus), höchstens drei Bauten je Rolle
function raumSelbsttest(FC, kernText, check) {
    const { kernMutante, kernAusText } = require("./los-proben.cjs");
    const W = { nur: new Set(["gasthaus", "kaufhaus", "werkstatt"]), je: 2 },
        kauf = FC.exportSettlement(RAUM_ORT).slots.find((s) => s.rolle === "kaufhaus").ov.programm;
    const fall = {
        "Flurwand zu": W,
        "ohne Gerät": W,
        "Wohnprogramm für alle": W,
        "Nahstufe spart das Gerät": { nur: new Set(["wohnturm"]), je: 3 },
        "ohne Programm": { nur: new Set(["gasthaus"]), je: 1, slot: (s) => ({ ...s, ov: { ...s.ov, programm: null } }) },
        "Wohnhaus mit Laden": { nur: new Set(["wohnhaus"]), je: 3, slot: (s) => ({ ...s, ov: { ...(s.ov || {}), programm: kauf } }) },
    };
    const sauber = raumFunktion(FC, { nur: new Set(["gasthaus", "wohnturm", "wohnhaus"]), je: 3 });
    check("Selbst-Test I: der Kern des Schnitts hält an Schank, Turm und Wohnhaus ✅", !sauber.fehl.length, sauber.fehl.join(" · "));
    for (const [name, o] of Object.entries(fall)) {
        let K = FC,
            fehlt = "";
        if (RAUM_TAETER[name]) {
            const m = kernMutante(kernText, RAUM_TAETER[name]);
            fehlt = m.fehlt || "";
            K = m.text ? kernAusText(m.text, "raum-" + name) : null;
        }
        const R = K ? raumFunktion(K, o) : { fehl: [] };
        check(`Selbst-Test I: „${name}“ fällt beim Namen → ROT`, RAUM_SOLL[name].test(R.fehl.join(" · ")), fehlt || R.fehl.join(" · ") || "die Linse blieb grün");
    }
}
module.exports = { raumFunktion, raumUrteil, raumSelbsttest, raumBlick, poseVon, bildAnteil, LESBAR, RAUM_ORT, RAUM_TAETER, RAUM_SOLL, POSE };
