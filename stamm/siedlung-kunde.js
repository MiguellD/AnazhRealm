class AnazhRealm_siedlung_kunde {
    // ===== ATLAS · Siedlung/kunde — Die Kunde des Orts (kunde-core.js): die Akte mit Wer · Was · Wo · der Augenzeuge · die gehörte Kunde der Geborenen =====
    // DIE AKTE DES ORTS (kunde-core.js `akteAn`, geteilter-sinn#2): sah ein Bewohner die Tat, legt sein Ort sie ab — Wer (der Name
    // des Spielers, sonst sein Etikett) · Was · Wo; sie reist im Stand der Welt (`worldMeta.settlementCells`), der Ort trägt die
    // jüngsten `aktenMax` (fachwerk WACHSTUM). Bis 1.12. trug nur ein wachsender Ort eine Akte, und die ohne Wer und Wo.
    _kundeAkte(c, o) {
        c.akten = globalThis.__kundeCore.akteAn(c.akten, this.state, o, "ui.schoepfer-2");
        c.akten.splice(0, c.akten.length - globalThis.__fachwerkCore.WACHSTUM.aktenMax);
    }

    // DER AUGENZEUGE (kunde-core.js `erzaehlt`, n 0): was einer sah, erinnert er aus erster Hand — Wer · Was · Wo am Ort der
    // Tat (das EINE Gedächtnis, `_creatureRemember`); bis 1.12. erinnerte er nur, dass es der Spieler war.
    _kundeGesehen(o) {
        const K = globalThis.__kundeCore;
        return K.erzaehlt(K.akte(this.state.spielZeit, o, this.state.player, "ui.schoepfer-2"), 0);
    }

    // DIE KUNDE GEHÖRT (kunde-core.js, Daley & Kendall 1964 · J. Assmann 1992): wer am Ort geboren wird — auch bei der Gegenstelle,
    // die die Welt im Stand empfing —, hört die lebende Kunde seines Orts (jünger als `gedaechtnisJahre` in Kalender-Jahren) aus
    // zweiter Hand (n 1: Wer · Was · der Ort); sie erreicht den Anteil 1 − θ der Bewohner (θ = e^(−2(1−θ)), `ungehoert`), wer
    // sie hört, liest sein Same gegen die Uhr der Tat. Ein Gerücht der Gewalt ist Gewalt im Gedächtnis: die Furcht liest es.
    _kundeHoert(S, b) {
        const K = globalThis.__kundeCore;
        const c = ((this.state.worldMeta || {}).settlementCells || {})[S.key];
        if (!b.leib || !c || !Array.isArray(c.akten)) return;
        const { jahrK } = this._kalender();
        const jetzt = this._kalenderZeit();
        const reicht = 1 - K.ungehoert();
        for (const a of c.akten) {
            if (!K.lebt((jetzt - this._kalenderZeit(a.t)) / jahrK, false)) continue;
            if (((b.same ^ Math.imul(Math.floor(a.t * 1000) | 0, 0x9e3779b1)) >>> 0) / 4294967296 >= reicht) continue;
            this._creatureRemember(b.leib, a.type, K.erzaehlt(a, 1, S.key));
        }
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_siedlung_kunde]);
