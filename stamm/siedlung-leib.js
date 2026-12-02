class AnazhRealm_siedlung_leib {
    // ===== ATLAS · Siedlung/leib — Der Leib des Bewohners im Lebenslauf: Waffe · Last · Wunde · Ersatzglied =====
    // DER LEIB IM LEBENSLAUF (rollen-menge — mensch.leib.ausdruck 2 · mensch.zukunft.leib 1 · mensch.macht.krieg 1): was der Leib
    // eines Bewohners trägt, ist eine FUNKTION seines Satzes wie sein Name und seine Krankheit (`_bewohnerLauf`, die Getter
    // `BEWOHNER_SATZ`) — die Waffe aus Rolle und Epoche, die Last aus dem Akt seiner Stunde, die verheilte Wunde und das Ersatzglied
    // aus seinem Samen, seinem Alter und seinem Werk. KEIN Feld liegt im Satz: es rechnet, wenn ein Leser fragt. Die Bänder und ihre
    // Quellen: `LEIB_LAUF`; Pose, Gang und Tempo jedes Zustands trägt der Kern (koerper LEIB_SATZ: `last`, `hinkt`, `prothese`).
    // Leser: die Hand (`_stoffstromHand`: die Waffe), der Zeuge (`_bewohnerZeuge`: die Wache naht), die Haltung und der Gang
    // (`_bewohnerGemuet` → koerper `tagesHaltung` · `leibSatzBand` · `leibSatzTempo`), die Stationen ausdruck#2, zukunft.leib#1.
    _bewohnerLeibLauf(S, b, feld) {
        const L = AnazhRealm.LEIB_LAUF;
        if (feld === "waffe") {
            // die Wache trägt die Waffe ihrer Epoche (das Band: LEBENSLAUF.wache — Winchester 1285, Metropolitan Police Act 1829)
            const W = AnazhRealm.LEBENSLAUF.wache;
            if (!W.rollen.includes(b.rolle)) return null;
            return W.waffe.find((w) => b.epoche.jahr < w.bis).art;
        }
        if (feld === "last") return AnazhRealm._leibLast(b.akt, b.beruf); // die Last seiner Stunde (der Akt des Tags, koerper `tagesPlan`)
        // die Wunde und das Ersatzglied gehören dem Erwachsenen: je Feld EIN Wurf aus seinem Samen, gegen das Band seines Werks
        if (!(b.alter >= L.erwachsenJ)) return null;
        const u = AnazhRealm._leibWurf(b.same, feld);
        if (feld === "wunde") {
            const p = L.wunde.anteil[b.beruf === "hof" ? "hof" : "werk"];
            if (!(u < p)) return null;
            // das Glied der Wunde aus demselben Wurf: der Anteil des Beins an den verheilten Brüchen (`bein`)
            return { glied: u < p * L.wunde.bein ? "bein" : "arm" };
        }
        if (feld === "ersatzglied") return u < L.ersatzglied.anteil ? L.ersatzglied.glied : null;
        return AnazhRealm._kernPflichtBruch(`LEIB_LAUF: das Feld ${feld}`);
    }
    // DIE LAST EINES AKTS (kg oder null): wer einkauft, trägt die Kiste seiner Ware, der Träger des Markts die Kiste seines Werks —
    // EINE Funktion von Akt und Beruf, gelesen vom Feld `last` (der Akt seiner Stunde) und vom Tempo jedes Abschnitts seiner Kette
    // (`_bewohnerTempoAm`: der Akt, zu dem er geht)
    static _leibLast(akt, beruf) {
        const L = AnazhRealm.LEIB_LAUF.last;
        const w = L.beruf[beruf];
        const kg = w && w.akt === akt ? w.kg : L.akt[akt];
        return kg > 0 ? kg : null;
    }
    // DIE LAST IN DEN HÄNDEN (rollen-menge-2, Koordinator 2.12. 03:13 „ein Träger TRÄGT: Kiste in beiden Händen vor dem Bauch,
    // während er geht“): wer im Band „last“ geht (`b.gangBand`, der EINE Schreiber `_bewohnerGang`), dem steht die Kiste seiner Last
    // zwischen den Händen — EINE Gestalt (`LEIB_LAUF.last.gestalt`: der Bauplan der Welt, derselbe Bau wie die Kisten des Bestands,
    // `_buildArchMeshMerged`, auf das Maß der Steige), am nahen Leib ein Kind seiner Gruppe, das jedes Bild in die Mitte seiner
    // Hände stellt (`_leibLastLage`), im Satz in der Senke ihrer Gattung (`_bewohnerSatzGeraet`). Wechselt das Band, geht sie über
    // den EINEN Abschied. Bis hier trug der Satz die Last nur im Tempo und in der Pose: die Arme hielten nichts.
    _bewohnerLastBild(b) {
        const g = b && b.leib;
        if (!g || !g.userData.rig) return;
        const traegt = b.gangBand === window.__koerperCore.LEIB_SATZ.baender.indexOf("last");
        const alt = g.userData.lastBild;
        if (!!alt === traegt) return;
        if (alt) {
            g.remove(alt);
            this._disposeSoulGroup(alt);
            g.userData.lastBild = null;
            return;
        }
        const neu = this._leibLastGestalt();
        if (!neu) return;
        g.add(neu);
        g.userData.lastBild = neu;
        this._leibLastLage(g, g.userData.rig);
    }
    // die Gestalt der Last: der Bauplan auf das Maß der Steige, ihre Mitte im Ursprung (der Bau steht auf seinem Boden), im Maß der
    // Welt — das Kind der Gruppe teilt deren Skala heraus (`_leibLastLage`)
    _leibLastGestalt() {
        const GE = AnazhRealm.LEIB_LAUF.last.gestalt;
        const bp = this.state.blueprints && this.state.blueprints[GE.bauplan];
        if (!bp) return AnazhRealm._kernPflichtBruch(`LEIB_LAUF: der Bauplan ${GE.bauplan} der Last`);
        const roh = bp.parts[0].size;
        const [bx, hy, tz] = GE.massM;
        const k = this._buildArchMeshMerged(bp);
        k.scale.set(bx / roh.x, hy / roh.y, tz / roh.z);
        k.position.y = -hy / 2;
        const G = new THREE.Group();
        G.name = "last_" + GE.bauplan;
        G.add(k);
        G.userData._gehalten = true; // (das Gerät in der Hand ist keine Haut: die Ich-Regel lässt es sichtbar)
        return G;
    }
    // DIE LAGE DER LAST (je Bild, nach der Pose des Leibs, `_animateHuman`): die Mitte der beiden Handgelenke in der Gruppe, im Blick
    // des Leibs — die Hände greifen die Kiste an ihren Seiten, wo auch immer Pose, Gang und Atem sie gerade halten
    _leibLastLage(g, r, G = g.userData.lastBild) {
        if (!G || !r || !r.armL || !r.armR) return;
        g.updateMatrixWorld(true);
        const v =
            AnazhRealm._lastV || (AnazhRealm._lastV = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]);
        r.armL.wrist.getWorldPosition(v[0]);
        r.armR.wrist.getWorldPosition(v[1]);
        v[0].add(v[1]).multiplyScalar(0.5);
        g.worldToLocal(v[0]);
        g.getWorldScale(v[2]);
        G.position.copy(v[0]);
        G.scale.set(1 / v[2].x, 1 / v[2].y, 1 / v[2].z);
    }
    // EIN Wurf je Samen und Feld (der Hash des Lebenslaufs, `_bewohnerLauf` „krank“): 0 ≤ u < 1
    static _leibWurf(same, feld) {
        let h = (same ^ Math.imul(AnazhRealm.LEIB_LAUF.salz[feld], 0x9e3779b1)) >>> 0;
        h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
        h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
        return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_siedlung_leib]);

// ===== ATLAS · Siedlung/leib — Außen-Konstanten =====
// DIE BÄNDER DES LEIBS IM LEBENSLAUF (rollen-menge). Je Feld die Quelle:
AnazhRealm.LEIB_LAUF = Object.freeze({
    felder: Object.freeze(["waffe", "last", "wunde", "ersatzglied"]),
    salz: Object.freeze({ wunde: 0x5754, ersatzglied: 0x4552 }),
    erwachsenJ: 18,
    // die Last je Akt (kg): die Ware des Einkaufs — ANGENOMMEN 8 kg (über `abKg` 7 der Last im Kern, Chow et al. 2005: kritisch ab
    // ~10 % des Körpergewichts); je Beruf die Last seines Werks in seinem Akt (rollen-menge-2): der Träger des Markts (Beruf „markt“,
    // sein Werk ist der Platz) trägt in der Arbeit die Kiste der Ware vom Wagen an die Stände — ANGENOMMEN 12 kg, die volle Steige
    // Gemüse. `gestalt` ist die Last in den Händen: der Bauplan der Welt (`kiste`) auf das Maß der Steige [Breite, Höhe, Tiefe] m —
    // die Euro-Steige 400 × 300 mm (die Norm der Obst- und Gemüsekiste), 240 mm hoch (ANGENOMMEN); kein anderer Akt trägt eine Last
    last: Object.freeze({
        akt: Object.freeze({ einkauf: 8 }),
        beruf: Object.freeze({ markt: Object.freeze({ akt: "arbeit", kg: 12 }) }),
        gestalt: Object.freeze({ bauplan: "kiste", massM: Object.freeze([0.4, 0.24, 0.3]) }),
    }),
    // die verheilte Wunde: Judd & Roberts 1999 (Am J Phys Anthropol 109:229, Raunds 10.–12. Jh., 170 Individuen): Brüche bei 19,4 %
    // der Bauern im Dorf, 4,7–5,5 % in der Stadt des Handwerks — das Werk ist die Ursache (`hof`: wer kein Werk hat, bestellt sein
    // Feld, `beruf` „hof“; jedes Werk 5,1 %); der Anteil des Beins an den Brüchen ANGENOMMEN ein Drittel (Arm, Bein, Rumpf)
    wunde: Object.freeze({ anteil: Object.freeze({ hof: 0.194, werk: 0.051 }), bein: 1 / 3 }),
    // das Ersatzglied: Ziegler-Graham et al. 2008 (Arch Phys Med Rehabil 89:422): 1 von 190 lebt mit dem Verlust eines Glieds
    // (USA 2005) — das Glied ANGENOMMEN das Bein (der Unterschenkel, koerper LEIB_SATZ.prothese)
    ersatzglied: Object.freeze({ anteil: 1 / 190, glied: "bein" }),
});
