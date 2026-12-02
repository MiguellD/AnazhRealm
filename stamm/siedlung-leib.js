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
        if (feld === "last") return AnazhRealm._leibLast(b.akt, b.beruf, b.same); // die Last seiner Stunde (der Akt des Tags, koerper `tagesPlan`)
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
    // DIE LAST EINES AKTS ({kg, art} oder null): wer einkauft, trägt den Korb seiner Ware am Arm, der Träger des Markts die Last
    // seines Werks — die Kiste vor dem Bauch oder den Sack auf der Schulter, EIN Wurf aus seinem Samen (der Sackträger bleibt
    // Sackträger, sein Werk ist seine Rolle). EINE Funktion von Akt, Beruf und Samen, gelesen vom Feld `last` (der Akt seiner
    // Stunde) und vom Tempo jedes Abschnitts seiner Kette (`_bewohnerTempoAm`: der Akt, zu dem er geht). Die Art nennt das Band
    // des Gangs (koerper LEIB_SATZ: das Wort mit Feld `last` und dieser `art`), Gewicht und Gestalt stehen in `LEIB_LAUF.last.art`.
    static _leibLast(akt, beruf, same) {
        const L = AnazhRealm.LEIB_LAUF.last;
        const w = L.beruf[beruf];
        const arten = w && w.akt === akt ? w.arten : L.akt[akt];
        if (!arten) return null;
        const art = arten.length > 1 ? arten[Math.floor(AnazhRealm._leibWurf(same, "last") * arten.length)] : arten[0];
        return { kg: L.art[art].kg, art };
    }
    // DIE LAST AM LEIB (rollen-menge-2, Koordinator 2.12. 03:13 „ein Träger TRÄGT: Kiste in beiden Händen vor dem Bauch, während er
    // geht“, 05:06 „Last und Haltung verschieden (Sack auf der Schulter, Korb am Arm, Kiste vor dem Bauch)“): wer in einem Band der
    // Last geht (`b.gangBand`, der EINE Schreiber `_bewohnerGang`; koerper LEIB_SATZ: das Wort mit Feld `last`), dem steht die
    // Gestalt seiner Art am Leib — EINE Gestalt je Art (`LEIB_LAUF.last.art`: die Kiste ist der Bauplan der Welt, derselbe Bau wie
    // die Kisten des Bestands; Korb und Sack sind Teile im Vokabular der Baupläne), am nahen Leib ein Kind seiner Gruppe, das
    // jedes Bild an ihren Griff stellt (`_leibLastLage`), im Satz in der Senke ihres Bands (`_bewohnerSatzGeraet`). Wechselt das
    // Band, geht sie über den EINEN Abschied. Bis hier trug jeder Träger dieselbe Kiste in derselben Haltung (4a589fa0).
    _bewohnerLastBild(b) {
        const g = b && b.leib;
        if (!g || !g.userData.rig) return;
        const art = AnazhRealm._leibLastArt(b.gangBand);
        const alt = g.userData.lastBild;
        if (alt && alt.userData.lastArt === art) return;
        if (alt) {
            g.remove(alt);
            this._disposeSoulGroup(alt);
            g.userData.lastBild = null;
        }
        if (!art) return;
        const neu = this._leibLastGestalt(art);
        if (!neu) return;
        g.add(neu);
        g.userData.lastBild = neu;
        this._leibLastLage(g, g.userData.rig);
    }
    // die Art der Last im Band `band` des Gangs (koerper LEIB_SATZ.baender: das Wort mit Feld `last`) oder null
    static _leibLastArt(band) {
        const KS = window.__koerperCore.LEIB_SATZ;
        const w = KS.baender[band];
        return w && KS[w].feld === "last" ? KS[w].art : null;
    }
    // die Gestalt der Last `art`, ihr Griff im Ursprung, im Maß der Welt — das Kind der Gruppe teilt deren Skala heraus
    // (`_leibLastLage`): die Kiste der Bauplan der Welt auf das Maß der Steige (ihre Mitte im Ursprung, der Bau steht auf seinem
    // Boden), Korb und Sack ihre Teile (`teile`, gebaut wie jeder Bauplan, `_buildArchMeshMerged`)
    _leibLastGestalt(art) {
        const GE = AnazhRealm.LEIB_LAUF.last.art[art];
        if (!GE) return AnazhRealm._kernPflichtBruch(`LEIB_LAUF: die Art ${art} der Last`);
        let k;
        if (GE.bauplan) {
            const bp = this.state.blueprints && this.state.blueprints[GE.bauplan];
            if (!bp) return AnazhRealm._kernPflichtBruch(`LEIB_LAUF: der Bauplan ${GE.bauplan} der Last`);
            const roh = bp.parts[0].size;
            const [bx, hy, tz] = GE.massM;
            k = this._buildArchMeshMerged(bp);
            k.scale.set(bx / roh.x, hy / roh.y, tz / roh.z);
            k.position.y = -hy / 2;
        } else k = this._buildArchMeshMerged(GE);
        const G = new THREE.Group();
        G.name = "last_" + art;
        G.add(k);
        G.userData._gehalten = true; // (das Gerät in der Hand ist keine Haut: die Ich-Regel lässt es sichtbar)
        G.userData.lastArt = art;
        return G;
    }
    // DIE LAGE DER LAST (je Bild, nach der Pose des Leibs, `_animateHuman`): die Mitte ihrer Griff-Gelenke (`griff`: je Eintrag
    // [Arm, Gelenk] des Rigs) in der Gruppe, um `abM` im Blick des Leibs versetzt — die Hände greifen die Kiste an ihren Seiten, der
    // Henkel des Korbs liegt auf dem Unterarm, der Sack auf der Schulter, wo auch immer Pose, Gang und Atem sie gerade halten
    _leibLastLage(g, r, G = g.userData.lastBild) {
        if (!G || !r || !r.armL || !r.armR) return;
        const GE = AnazhRealm.LEIB_LAUF.last.art[G.userData.lastArt];
        g.updateMatrixWorld(true);
        const v =
            AnazhRealm._lastV || (AnazhRealm._lastV = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]);
        v[0].set(0, 0, 0);
        for (const [arm, gelenk] of GE.griff) v[0].add(r[arm][gelenk].getWorldPosition(v[1]));
        v[0].multiplyScalar(1 / GE.griff.length);
        g.worldToLocal(v[0]);
        g.getWorldScale(v[2]);
        G.position.set(v[0].x + GE.abM[0] / v[2].x, v[0].y + GE.abM[1] / v[2].y, v[0].z + GE.abM[2] / v[2].z);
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
    salz: Object.freeze({ wunde: 0x5754, ersatzglied: 0x4552, last: 0x4c41 }),
    erwachsenJ: 18,
    // DIE LAST (rollen-menge-2): je Akt die Arten, die er trägt — die Ware des Einkaufs im Korb am Arm; je Beruf die Arten seines Werks
    // in seinem Akt — der Träger des Markts (Beruf „markt“, sein Werk ist der Platz) bringt die Ware vom Wagen an die Stände, als
    // Kiste vor dem Bauch oder als Sack auf der Schulter (die Markt-Ordnungen der Städte führen Träger und Sackträger neben den
    // Feilhaltenden; welcher er ist, wirft sein Samen, `_leibLast`). Je Art das Gewicht (kg, über `abKg` 7 der Last im Kern, Chow et
    // al. 2005: kritisch ab ~10 % des Körpergewichts), die Gestalt und ihr Griff (`griff` die Gelenke des Rigs, deren Mitte sie
    // trägt, `abM` der Versatz im Blick des Leibs, m):
    //   kiste — die volle Steige Gemüse, ANGENOMMEN 12 kg; der Bauplan der Welt (`kiste`) auf das Maß der Euro-Steige 400 × 300 mm
    //           (die Norm der Obst- und Gemüsekiste), 240 mm hoch (ANGENOMMEN); zwischen den Handgelenken;
    //   korb  — die Ware des Einkaufs, ANGENOMMEN 8 kg (der Korb des Muybridge, Plate 217, trug 30 lb = 13,6 kg); der Weidenkorb
    //           ⌀ 0,36 → 0,28 m, 0,2 m tief, sein Henkel 0,34 m breit, 3,5 cm stark (ANGENOMMEN), aus Holz im Ton der geschälten
    //           Weide (an c3da54d4 im Ton des Holzes: auf 15 m ein dunkler Bottich ohne Henkel); der Henkel liegt auf dem rechten
    //           Unterarm, zwei Drittel zum Handgelenk;
    //   sack  — das Korn des Markts, ANGENOMMEN 25 kg (der Jutesack fasst üblich ca. 50 kg, Getreidesack 1960 — halb gefüllt, wie
    //           ihn einer auf der Schulter trägt); 0,76 × ⌀ 0,28 m, der Länge nach über der rechten Schulter, vorn 34° tiefer als
    //           hinten (er hängt vor der Brust herab, wo die Hand sein Ende greift); die Welt trägt keinen Stoff aus Faser —
    //           ANGENOMMEN Leder (Zündung 573 K) in der Farbe der Jute.
    last: Object.freeze({
        akt: Object.freeze({ einkauf: Object.freeze(["korb"]) }),
        beruf: Object.freeze({ markt: Object.freeze({ akt: "arbeit", arten: Object.freeze(["kiste", "sack"]) }) }),
        art: Object.freeze({
            kiste: Object.freeze({ kg: 12, bauplan: "kiste", massM: Object.freeze([0.4, 0.24, 0.3]), griff: Object.freeze([["armL", "wrist"], ["armR", "wrist"]]), abM: Object.freeze([0, 0, 0]) }), // prettier-ignore
            korb: Object.freeze({
                kg: 8,
                name: "last_korb",
                parts: Object.freeze([
                    Object.freeze({ shape: "cylinder", material: "holz", color: 0xd9b77a, segments: 12, size: Object.freeze({ x: 0.36, y: 0.2, z: 0.28 }), position: Object.freeze({ x: 0, y: -0.27, z: 0 }) }), // prettier-ignore
                    Object.freeze({ shape: "box", material: "holz", color: 0xc49a5c, size: Object.freeze({ x: 0.035, y: 0.16, z: 0.035 }), position: Object.freeze({ x: -0.16, y: -0.09, z: 0 }) }), // prettier-ignore
                    Object.freeze({ shape: "box", material: "holz", color: 0xc49a5c, size: Object.freeze({ x: 0.035, y: 0.16, z: 0.035 }), position: Object.freeze({ x: 0.16, y: -0.09, z: 0 }) }), // prettier-ignore
                    Object.freeze({ shape: "box", material: "holz", color: 0xc49a5c, size: Object.freeze({ x: 0.355, y: 0.035, z: 0.035 }), position: Object.freeze({ x: 0, y: 0, z: 0 }) }), // prettier-ignore
                ]),
                griff: Object.freeze([
                    ["armR", "elbow"],
                    ["armR", "wrist"],
                    ["armR", "wrist"],
                ]),
                abM: Object.freeze([0, 0.04, 0]),
            }),
            sack: Object.freeze({
                kg: 25,
                name: "last_sack",
                parts: Object.freeze([
                    Object.freeze({ shape: "cylinder", material: "leder", color: 0x9a8458, segments: 10, size: Object.freeze({ x: 0.28, y: 0.48, z: 0.28 }), rotation: Object.freeze({ x: Math.PI / 2 + 0.6, y: 0, z: 0 }), position: Object.freeze({ x: 0, y: 0, z: 0 }) }), // prettier-ignore
                    Object.freeze({ shape: "sphere", material: "leder", color: 0x9a8458, segments: 10, size: Object.freeze({ x: 0.28, y: 0.28, z: 0.28 }), position: Object.freeze({ x: 0, y: -0.135, z: 0.198 }) }), // prettier-ignore
                    Object.freeze({ shape: "sphere", material: "leder", color: 0x9a8458, segments: 10, size: Object.freeze({ x: 0.28, y: 0.28, z: 0.28 }), position: Object.freeze({ x: 0, y: 0.135, z: -0.198 }) }), // prettier-ignore
                ]),
                griff: Object.freeze([["armR", "shoulder"]]),
                abM: Object.freeze([0, 0.14, 0]),
            }),
        }),
    }),
    // die verheilte Wunde: Judd & Roberts 1999 (Am J Phys Anthropol 109:229, Raunds 10.–12. Jh., 170 Individuen): Brüche bei 19,4 %
    // der Bauern im Dorf, 4,7–5,5 % in der Stadt des Handwerks — das Werk ist die Ursache (`hof`: wer kein Werk hat, bestellt sein
    // Feld, `beruf` „hof“; jedes Werk 5,1 %); der Anteil des Beins an den Brüchen ANGENOMMEN ein Drittel (Arm, Bein, Rumpf)
    wunde: Object.freeze({ anteil: Object.freeze({ hof: 0.194, werk: 0.051 }), bein: 1 / 3 }),
    // das Ersatzglied: Ziegler-Graham et al. 2008 (Arch Phys Med Rehabil 89:422): 1 von 190 lebt mit dem Verlust eines Glieds
    // (USA 2005) — das Glied ANGENOMMEN das Bein (der Unterschenkel, koerper LEIB_SATZ.prothese)
    ersatzglied: Object.freeze({ anteil: 1 / 190, glied: "bein" }),
});
