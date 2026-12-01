class AnazhRealm_siedlung_leib {
    // ===== ATLAS · Siedlung/leib — Der Leib des Bewohners im Lebenslauf: Waffe · Last · Wunde · Ersatzglied =====
    // DER LEIB IM LEBENSLAUF (rollen-menge — mensch.leib.ausdruck 2 · mensch.zukunft.leib 1 · mensch.macht.krieg 1): was der Leib
    // eines Bewohners trägt, ist eine FUNKTION seines Satzes wie sein Name und seine Krankheit (`_bewohnerLauf`, die Getter
    // `BEWOHNER_SATZ`) — die Waffe aus Rolle, Epoche und dem Ruf der Tat, die Last aus dem Akt seiner Stunde, die verheilte Wunde und das Ersatzglied
    // aus seinem Samen, seinem Alter und seinem Werk. KEIN Feld liegt im Satz: es rechnet, wenn ein Leser fragt. Die Bänder und ihre
    // Quellen: `LEIB_LAUF`; Pose, Gang und Tempo jedes Zustands trägt der Kern (koerper LEIB_SATZ: `last`, `hinkt`, `prothese`).
    // Leser: die Hand (`_stoffstromHand`: die Waffe), der Zeuge (`_bewohnerZeuge`: die Wache naht), die Haltung und der Gang
    // (`_bewohnerGemuet` → koerper `tagesHaltung` · `leibSatzBand` · `leibSatzTempo`), die Stationen ausdruck#2, zukunft.leib#1.
    _bewohnerLeibLauf(S, b, feld) {
        const L = AnazhRealm.LEIB_LAUF;
        if (feld === "waffe") {
            // die Wache trägt die Waffe ihrer Epoche (das Band: LEBENSLAUF.wache — Winchester 1285, Metropolitan Police Act 1829)
            const W = AnazhRealm.LEBENSLAUF.wache;
            if (W.rollen.includes(b.rolle)) return W.waffe.find((w) => b.epoche.jahr < w.bis).art;
            // DAS AUFGEBOT (krieg#2, Siedlung/gefecht): wer den Schrei der Tat hört (`S.schreck`: seine Frist, sein Schreck, sein
            // Blick) oder dem Aufgebot folgt, greift zur Waffe seines Hauses — „every man between fifteen years of age and sixty“
            // (Winchester 1285 c. 6): der Mann, wie ihn sein Leib zeigt (`_bewohnerZeigt`, sex < `mannSex`), zwischen `abJ` und `bisJ`
            const A = L.aufgebot;
            const K = S.schreck;
            if (!(b.alter >= A.abJ && b.alter <= A.bisJ)) return null;
            const ruf = (S.aufgebot && S.aufgebot.glieder.includes(b)) || (K && (K.frist.has(b) || K.erschrak.has(b) || K.schaut.has(b))); // prettier-ignore
            return ruf && this._bewohnerZeigt(b).sex < A.mannSex
                ? A.waffe.find((w) => b.epoche.jahr < w.bis).art
                : null;
        }
        if (feld === "last") {
            // die Last seiner Stunde: wer einkauft, trägt den Korb (der Akt des Tags, koerper `tagesPlan` → `b.akt`)
            const kg = L.last.akt[b.akt];
            return kg > 0 ? kg : null;
        }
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
    // das Aufgebot: Statute of Winchester 1285 (13 Edw. I, c. 6): jeder Mann zwischen 15 und 60 Jahren hält Waffen nach seinem Gut und
    // folgt dem Ruf („hue and cry“, c. 4); der Ärmste die kleinen Waffen — „falchions, knives and other small arms“ —, bis das Arms Act
    // 1558 die Ordnung ablöste; danach der Knüppel des Kirchspiel-Aufgebots (ANGENOMMEN). Der Satz trägt kein Geschlecht: es folgt
    // jeder Erwachsene des Alters (ANGENOMMEN — offen)
    aufgebot: Object.freeze({ abJ: 15, bisJ: 60, mannSex: 0.5, waffe: Object.freeze([Object.freeze({ bis: 1558, art: "messer" }), Object.freeze({ bis: Infinity, art: "keule" })]) }), // prettier-ignore
    // die Last je Akt (kg): der Korb des Einkaufs — ANGENOMMEN 8 kg (über `abKg` 7 der Last im Kern, Chow et al. 2005: kritisch ab
    // ~10 % des Körpergewichts); kein anderer Akt trägt eine Last
    last: Object.freeze({ akt: Object.freeze({ einkauf: 8 }) }),
    // die verheilte Wunde: Judd & Roberts 1999 (Am J Phys Anthropol 109:229, Raunds 10.–12. Jh., 170 Individuen): Brüche bei 19,4 %
    // der Bauern im Dorf, 4,7–5,5 % in der Stadt des Handwerks — das Werk ist die Ursache (`hof`: wer kein Werk hat, bestellt sein
    // Feld, `beruf` „hof“; jedes Werk 5,1 %); der Anteil des Beins an den Brüchen ANGENOMMEN ein Drittel (Arm, Bein, Rumpf)
    wunde: Object.freeze({ anteil: Object.freeze({ hof: 0.194, werk: 0.051 }), bein: 1 / 3 }),
    // das Ersatzglied: Ziegler-Graham et al. 2008 (Arch Phys Med Rehabil 89:422): 1 von 190 lebt mit dem Verlust eines Glieds
    // (USA 2005) — das Glied ANGENOMMEN das Bein (der Unterschenkel, koerper LEIB_SATZ.prothese)
    ersatzglied: Object.freeze({ anteil: 1 / 190, glied: "bein" }),
});
