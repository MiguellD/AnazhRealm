class AnazhRealm_gelaende_grube {
    // ===== ATLAS · Gelaende/grube — das Buch der Schichten im Spiel · Schichtfolge der Welt · Wort der Grube · Fund =====
    // DIE SCHICHTFOLGE DER WELT (karte2.planet.zeit.archiv#3–#5): das Gestein unter dem Ort der Welt als Funktion seiner Geschichte —
    // der Planet-Faden fragt den Ort (die Heimat am Anker, eine Reise-Welt am Teil `ort`) zu jeder Zeit der Geschichte (schicht-core
    // `schichtZeiten`, planet-ort), das Buch der Schichten stapelt sie (schicht-core `schichtfolgeAus`): je Lage
    // Alter, Fazies und Gestein, die Lücken mit ihren Phasen. Der Kopf der Schichtfolge ist die Höhe des Orts heute im Spiel (Meer +
    // Erd-Höhe × Stauchung des Planeten). EINE je Ort und Sitzung (`_schichtfolgeJe`, eine reine Funktion von Samen, Lage und Zeit).
    // Leser (`leser`, `PLANET_LESER`): die Bohrung (das Graben nennt die Lage).
    _schichtfolgeDerWelt(leser) {
        const L = this._gelaende();
        const teil = L.ort.teil;
        const samen = this._planetSamen();
        const lage = teil
            ? Promise.resolve({ breite: teil.breite, laenge: teil.laenge, zeitMa: teil.zeitMa })
            : this._planetAnker(leser).then((a) => ({
                  breite: (a.breite * 180) / Math.PI,
                  laenge: (a.laenge * 180) / Math.PI,
                  zeitMa: 0,
              }));
        return lage.then((o) => {
            const key = samen + "|" + o.breite + "|" + o.laenge + "|" + o.zeitMa;
            const je = this._schichtfolgeJe || (this._schichtfolgeJe = new Map());
            if (!je.has(key)) {
                // ein Bruch bleibt im Gedächtnis stehen: jeder weitere Grabschlag meldet ihn (kein stiller Neuversuch)
                je.set(
                    key,
                    Promise.all(
                        globalThis.__schichtCore
                            .schichtZeiten(o.zeitMa)
                            .map((z) =>
                                this._planetAuftrag(
                                    { type: "planet-ort", samen, breite: o.breite, laenge: o.laenge, zeitMa: z },
                                    leser
                                )
                            )
                    ).then((A) => globalThis.__schichtCore.schichtfolgeAus(A, L.waterLevel))
                );
            }
            return je.get(key);
        });
    }
    // DIE BASIS DER SCHICHTFOLGE IM FELS (karte2.planet.zeit.archiv#3: „Lagen = Ablagerungs-Episoden der bereisten Geschichte“): der Fels
    // zeichnet Bänke nur, wo die Geschichte ablegte — unter der Basis der Schichtfolge liegt das Grundgebirge als EIN Körper (gelaende-core
    // `felsGeologie(L).grund`). Die Welt fragt ihre Schichtfolge EINMAL, im selben Takt wie den Anker der Sonne (`_sonnenAnkerFragen`:
    // nach dem ersten Weltbild, der Planet-Faden steht dann), und legt die Basis als Bank-Fläche s in ihr Erbgut
    // (`erbgut.schicht.grundS`, schicht-core `schichtGrundS`): der Faden des Bodens bekommt dasselbe Erbgut (`state-update`), der
    // Fein-Term des Shaders liest es je Bild (dieselbe Uniform der Geologie), die Station und das Graben lesen dieselbe Fläche. Eine
    // Antwort nach dem Welt-Wechsel gehört der alten Welt und schreibt nichts (die Frage fällt mit der Welt, `WELT_GRENZE`).
    _schichtGrundFragen() {
        if (this._schichtGrundFrage) return this._schichtGrundFrage.p;
        const frage = (this._schichtGrundFrage = { teil: this._gelaende().ort.teil });
        return (frage.p = this._schichtfolgeDerWelt("Fels").then(
            (S) =>
                this._schichtGrundFrage === frage &&
                this._schichtGrundSetzen(globalThis.__schichtCore.schichtGrundS(S)),
            (e) =>
                this._schichtGrundFrage === frage &&
                this._bruchMelden("FELS: die Schichtfolge der Welt antwortet nicht — " + String((e && e.message) || e))
        ));
    }
    // Die Basis `grundS` (Bank-Fläche s) ins Erbgut der Welt: der Faden bekommt es (sein Chunk-Bau malt die Pakete in den Vertex,
    // gelaende-core `felsStoff` → `felsGeologie`), und die Netze, deren Bank-Fläche unter die Basis reicht, bauen neu (Kosten an der
    // Änderung: s = y + Einfallen × h1 + Falte — ein Netz ganz über der Basis bleibt stehen); der Fein-Term des Shaders liest die
    // Uniform `_geo.grund` im nächsten Bild.
    _schichtGrundSetzen(grundS) {
        const E = this._erbgut();
        if (E.schicht && E.schicht.grundS === grundS) return;
        const alt = E.schicht ? E.schicht.grundS : -Infinity;
        E.schicht = Object.freeze({ grundS });
        this._voxelZustandPost({ type: "state-update", delta: { erbgut: E } });
        const G = globalThis.__gelaendeCore.felsGeologie(this._gelaende());
        const [lo, hi] = [Math.min(alt, grundS), Math.max(alt, grundS)];
        // die Bank-Fläche eines Netzes (Kasten x0…x1, y0…y1, z0…z1) überdeckt die Spanne, in der sich das Gesetz änderte
        const reicht = (x0, x1, y0, y1, z0, z1) => {
            let [h0, h1] = [Infinity, -Infinity];
            for (const x of [x0, x1])
                for (const z of [z0, z1]) {
                    const h = x * G.cs + z * G.sn;
                    [h0, h1] = [Math.min(h0, h), Math.max(h1, h)];
                }
            const a = Math.abs(G.amp);
            const s0 = y0 + Math.min(G.te * h0, G.te * h1) - a,
                s1 = y1 + Math.max(G.te * h0, G.te * h1) + a;
            return s0 <= hi && s1 >= lo;
        };
        const st = this.state;
        let n = 0;
        if (st.voxelChunks && st.voxelChunks.size) {
            if (!st.dirtyVoxelChunks) st.dirtyVoxelChunks = new Set();
            for (const [key, ch] of st.voxelChunks) {
                const m = ch && ch.mesh;
                const g = m && m.geometry;
                if (!g) continue;
                if (!g.boundingBox) g.computeBoundingBox();
                const b = g.boundingBox,
                    p = m.position;
                if (reicht(b.min.x + p.x, b.max.x + p.x, b.min.y + p.y, b.max.y + p.y, b.min.z + p.z, b.max.z + p.z)) {
                    st.dirtyVoxelChunks.add(key);
                    n++;
                }
            }
        }
        if (st.voxelMeshCache)
            for (const [key, mc] of st.voxelMeshCache) {
                const q = mc && mc.positions;
                if (!q) continue;
                let [x0, x1, y0, y1, z0, z1] = [Infinity, -Infinity, Infinity, -Infinity, Infinity, -Infinity];
                for (let i = 0; i < q.length; i += 3) {
                    [x0, x1] = [Math.min(x0, q[i]), Math.max(x1, q[i])];
                    [y0, y1] = [Math.min(y0, q[i + 1]), Math.max(y1, q[i + 1])];
                    [z0, z1] = [Math.min(z0, q[i + 2]), Math.max(z1, q[i + 2])];
                }
                if (reicht(x0, x1, y0, y1, z0, z1)) st.voxelMeshCache.delete(key);
            }
        this._schichtGrundNeu = n;
    }
    // DAS WORT DER LAGE an (x, y, z): Gestein, Alter (Ma vor der Zeit der Welt) und Milieu der Schichtfolge `S` (`_schichtfolgeDerWelt`)
    // an der Bank des Orts (schicht-core `schichtfolgeBei`: die Bank ist die Episode); eine Diskordanz darunter nennt ihre Phasen. Eine Zeile der Tafel
    // (`welt.grube.*`, Gestein je Fazies, Milieu): der Spieler liest sie in seiner Sprache (`_spielerSagt`).
    _schichtfolgeWort(S, x, y, z) {
        const a = globalThis.__schichtCore.schichtfolgeBei(S, this._gelaende(), x, y, z);
        const ma = (t) => String(Math.round(Math.abs(t)));
        const gestein = [AnazhRealm.GRUBE_GESTEIN[a.fazies]];
        if (a.lage < 0) return ["welt.grube.grund", { gestein, alter: ma(a.alterMa) }];
        const werte = { gestein, milieu: [AnazhRealm.GRUBE_MILIEU[a.milieu]], alter: ma(a.alterMa) };
        const lu = S.lagen[a.lage].lueckeUnten;
        if (!lu) return ["welt.grube.lage", werte];
        return [
            "welt.grube.lage-luecke",
            Object.assign(werte, { von: ma(lu.vonMa), bis: ma(lu.bisMa), phasen: String(lu.phasen.length) }),
        ];
    }
    // DER FUND an (x, y, z) der Schichtfolge `S` (karte2.leben.evolution.fossil): die Lage an der Bank (schicht-core
    // `schichtfolgeBei`) und ihr Fossil aus dem Baum der Formen des Planeten-Samens (`formenBaum(_planetSamen())`, `fossilBei`)
    // → { art, alterMa, fazies, faehrte? } oder null; die Fährte tritt der Gang der Tiere DIESER Welt (`_gangZeile(false)`: ihre Schwere).
    // Der EINE Leser des Funds: das Wort der Grube (`_fossilWort`) und die Station.
    _fossilAn(S, x, y, z) {
        const K = globalThis.__schichtCore;
        const lage = K.schichtfolgeBei(S, this._gelaende(), x, y, z);
        return K.fossilBei(K.formenBaum(this._planetSamen()), lage, x, y, z, this._gangZeile(false));
    }
    // DAS WORT DES FUNDS: Name der Art, ihre Klade (Tafel `welt.grube.klade.*`), ihre Zeit und ob sie heute noch lebt → eine
    // Zeile der Tafel (`welt.grube.fund`, `welt.grube.fund-lebt`) oder null ohne Fund.
    _fossilWort(S, x, y, z) {
        const f = this._fossilAn(S, x, y, z);
        if (!f) return null;
        const ma = (t) => String(Math.round(Math.abs(t) * 10) / 10);
        const a = f.art;
        if (!AnazhRealm.GRUBE_KLADE[a.klade])
            throw new Error("_fossilWort: die Klade " + a.klade + " hat keine Zeile der Tafel (GRUBE_KLADE)");
        const werte = {
            art: a.name,
            klade: [AnazhRealm.GRUBE_KLADE[a.klade]],
            gestein: [AnazhRealm.GRUBE_GESTEIN[f.fazies]],
            von: ma(a.vonMa),
            bis: ma(a.bisMa),
        };
        // DIE FÄHRTE (fossil#3): der Spieler liest den Schritt an den Siegeln (schicht-core `faehrteLesen`), nicht aus einer Zahl der Art
        if (f.faehrte) {
            const L = globalThis.__schichtCore.faehrteLesen(f.faehrte, this._gangZeile(false));
            if (!AnazhRealm.GRUBE_GANGART[L.gangart])
                throw new Error("_fossilWort: die Gangart " + L.gangart + " hat keine Zeile der Tafel (GRUBE_GANGART)");
            return [
                "welt.grube.fund-faehrte",
                Object.assign(werte, {
                    siegel: String(f.faehrte.tritte.length),
                    schritt: String(Math.round(L.schritt * 100) / 100),
                    huefte: String(Math.round(f.faehrte.huefteM * 100) / 100),
                    gangart: [AnazhRealm.GRUBE_GANGART[L.gangart]],
                }),
            ];
        }
        // der Weichkörper (schicht-core `bauplan` weich) ist der seltene Fund: der Abdruck, den das Gestein schnell versiegelte
        return [
            a.bauplan === "weich" ? "welt.grube.fund-weich" : a.lebt ? "welt.grube.fund-lebt" : "welt.grube.fund",
            werte,
        ];
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_gelaende_grube]);

// ===== ATLAS · Gelaende/grube — Außen-Konstanten =====
// die Zeilen der Tafel je Fazies und Milieu der Schichtfolge (schicht-core `SCHICHT_FAZIES`): das Wort der Grube (`_schichtfolgeWort`)
AnazhRealm.GRUBE_GESTEIN = Object.freeze({
    karbonat: "welt.grube.gestein.karbonat",
    klastisch: "welt.grube.gestein.klastisch",
    tiefsee: "welt.grube.gestein.tiefsee",
    evaporit: "welt.grube.gestein.evaporit",
    aeolisch: "welt.grube.gestein.aeolisch",
    kohle: "welt.grube.gestein.kohle",
    grund: "welt.grube.gestein.grund",
});
AnazhRealm.GRUBE_MILIEU = Object.freeze({
    meer: "welt.grube.milieu.meer",
    wueste: "welt.grube.milieu.wueste",
    land: "welt.grube.milieu.land",
});
// die Zeilen der Tafel je Klade des Baums der Formen (schicht-core `FOSSIL.kladen`): das Wort des Funds (`_fossilWort`)
AnazhRealm.GRUBE_KLADE = Object.freeze({
    foraminifere: "welt.grube.klade.foraminifere",
    trilobit: "welt.grube.klade.trilobit",
    brachiopode: "welt.grube.klade.brachiopode",
    muschel: "welt.grube.klade.muschel",
    seelilie: "welt.grube.klade.seelilie",
    ammonit: "welt.grube.klade.ammonit",
    fisch: "welt.grube.klade.fisch",
    schuppenbaum: "welt.grube.klade.schuppenbaum",
    farn: "welt.grube.klade.farn",
    insekt: "welt.grube.klade.insekt",
    dinosaurier: "welt.grube.klade.dinosaurier",
    qualle: "welt.grube.klade.qualle",
    ringelwurm: "welt.grube.klade.ringelwurm",
    saeuger: "welt.grube.klade.saeuger",
});
// die Zeilen der Tafel je Gangart des Gang-Gesetzes (tetrapoda-core `GANG_FOLGE`): das Wort der Fährte (`_fossilWort`)
AnazhRealm.GRUBE_GANGART = Object.freeze({
    schritt: "welt.grube.gangart.schritt",
    trab: "welt.grube.gangart.trab",
    galopp: "welt.grube.gangart.galopp",
});
