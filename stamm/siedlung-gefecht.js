class AnazhRealm_siedlung_gefecht {
    // ===== ATLAS · Siedlung/gefecht — Das Aufgebot und sein Gefecht: der Ruf der Tat · wer naht, ficht · das Buch des Gefechts =====
    // DAS AUFGEBOT (rollen-menge — Meisterkarte 2 mensch.macht.krieg#2; das Buch: gefecht-core.js): schlägt der Täter am Ort, ruft
    // der Schrei der Tat (`S.schreck`, die Hörweite der Erschrockenen) die Siedlung — und wer ihn hört und zwischen 15 und 60 Jahre
    // zählt, greift zur Waffe seines Hauses und naht dem Täter, statt zu weichen (Statute of Winchester 1285: „hue and cry“, jeder
    // Mann von 15 bis 60 hält Waffen und folgt dem Ruf; die Waffe: Siedlung/leib `LEIB_LAUF.aufgebot`). WER NAHT, FICHT (`_gefechtStellen`,
    // der EINE Eingang aus `_bewohnerNahen`): die Wache stellt den Täter zum Zweikampf (koerper `spielKampf`, `_bewohnerHiebTakt` —
    // mensch.macht.krieg#1), das Aufgebot zum GEFECHT: steht der erste auf die Länge der Klinge vor dem Täter, stellt das Buch die
    // Seiten (`gefechtAufstellung` mit den Lagen der Leiber: das Aufgebot gegen den Täter) und schreitet je Takt (`gefechtSchritt`).
    // Das Buch trägt die Moral, die Flucht und den Hieb; die Welt trägt den Gang — der Leib nähert sich (`_bewohnerNahen`) und flieht
    // (`_bewohnerWeichen`, derselbe Fortlauf wie der des Zeugen), seine Lage kehrt je Takt ins Buch zurück. DIE FOLGE: wer bricht,
    // flieht; wer fällt, verlässt den Kampf und geht heim (ANGENOMMEN: ein Bewohner stirbt im Wirt nicht — sein Tod hat keinen Leib,
    // die Akte zählt ihn); fällt der Täter, trifft ihn die Klinge (`damagePlayer`). Jedes Gefecht reist als Akte in die Siedlung
    // (`S.gefechte`: Tote, Verwundete, Geflohene, Entkommene je Seite). Bis hier stellte JEDER Bewaffnete den Täter zum eigenen
    // Zweikampf — n Zweikämpfe statt eines Gefechts, ohne Moral, ohne Flucht.
    _gefechtStellen(S, b) {
        if (AnazhRealm.LEBENSLAUF.wache.rollen.includes(b.rolle)) {
            (this._hiebe || (this._hiebe = new Map())).set(b, { S, K: null, t0: null, i: 0, treffer: [0, 0] });
            return;
        }
        const A = S.aufgebot || (S.aufgebot = { G: null, glieder: [], ab: this.state.spielZeit, zu: null });
        if (!A.G && !A.glieder.includes(b)) A.glieder.push(b);
    }
    // DAS GEFECHT IM TAKT (je Siedlung mit Aufgebot, aus `_bewohnerTakt`): vor dem ersten Kontakt wartet es, solange einer naht
    // (`GEFECHT_LAUF.wartenS`); dann die Lagen der Welt ins Buch, ein Schritt, die Zustände zurück in die Welt.
    _gefechtTakt(S, dt, stunde) {
        const A = S.aufgebot;
        const GC = window.__gefechtCore;
        const t = this.state.playerMesh.position;
        const reichM = GC.GEFECHT_GESETZ.leib.reichM;
        if (!A.G) {
            const nah = A.glieder.filter((b) => b.leib && b.akt === "hieb");
            if (!nah.length || this.state.spielZeit - A.ab > AnazhRealm.GEFECHT_LAUF.wartenS)
                return this._gefechtEnde(S, stunde);
            if (!nah.some((b) => Math.hypot(b.leib.position.x - t.x, b.leib.position.z - t.z) <= reichM + 0.5)) return;
            const KC = window.__koerperCore;
            const kP = KC.leibKoennen(Object.assign({}, KC.START_PARAMS, this._koerperStudioDials() || {})).kraft;
            const same = (nah[0].same ^ Math.imul(Math.floor(this._weltTag()), 0x9e3779b1)) >>> 0;
            A.glieder = nah;
            A.G = GC.gefechtAufstellung(same, [
                { n: nah.length, kraft: nah.map((b) => b.koennen.kraft), rolle: "verteidiger", lagen: nah.map((b) => ({ x: b.leib.position.x, z: b.leib.position.z })) }, // prettier-ignore
                { n: 1, kraft: kP, rolle: "angreifer", lagen: [{ x: t.x, z: t.z }] },
            ]);
            A.zu = A.G.k.map((k) => k.zustand);
        }
        const G = A.G;
        const Z = GC.ZUSTAND;
        // die Welt ins Buch: der Leib steht, wo er geht; der Täter, wo der Spieler steht
        for (const [i, b] of A.glieder.entries()) if (b.leib && Z[G.k[i].zustand] !== "tot") [G.k[i].x, G.k[i].z] = [b.leib.position.x, b.leib.position.z]; // prettier-ignore
        const T = G.k[A.glieder.length];
        [T.x, T.z] = [t.x, t.z];
        GC.gefechtSchritt(G, Math.max(0, dt || 0));
        // das Buch in die Welt: je Kämpfer, dessen Zustand sich wandelte
        const belegt = new Set(S.liste.map((x) => x.ziel));
        for (const [i, b] of A.glieder.entries()) {
            const z = Z[G.k[i].zustand];
            if (G.k[i].zustand === A.zu[i]) continue;
            A.zu[i] = G.k[i].zustand;
            b.gegner = null;
            if (z === "flieht") this._bewohnerWeichen(S, b, { x: T.x, z: T.z }, stunde, belegt);
            else if (z === "wund" || z === "tot") this._gefechtHeim(S, b, stunde);
        }
        for (const [i, b] of A.glieder.entries()) if (Z[G.k[i].zustand] === "steht") b.gegner = "spieler";
        const zt = Z[T.zustand];
        if (T.zustand !== A.zu[A.glieder.length] && (zt === "wund" || zt === "tot")) {
            const kraft = A.glieder.reduce((a, b) => a + b.koennen.kraft, 0) / A.glieder.length;
            this.damagePlayer(this._kampfRohSchaden(null, "rumpf", this._kampfStats().damage * kraft), "gefecht");
        }
        A.zu[A.glieder.length] = T.zustand;
        if (G.ende) this._gefechtEnde(S, stunde);
    }
    // wer fällt oder bleibt, geht heim in seinen Tag (wie die Wache nach dem Zweikampf)
    _gefechtHeim(S, b, stunde) {
        b.gegner = null;
        b.weichen = null;
        this._bewohnerUhrNach(S, b);
        this._bewohnerZiel(b, stunde, true);
        this._bewohnerWecken(S, b);
    }
    // DAS ENDE: die Akte in die Siedlung, die Stehenden heim, das Aufgebot löst sich
    _gefechtEnde(S, stunde) {
        const A = S.aufgebot;
        S.aufgebot = null;
        if (A.G) (S.gefechte || (S.gefechte = [])).push(window.__gefechtCore.gefechtAkte(A.G));
        for (const [i, b] of A.glieder.entries()) if (!A.G || A.G.k[i].zustand === 0) this._gefechtHeim(S, b, stunde);
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_siedlung_gefecht]);

// ===== ATLAS · Siedlung/gefecht — Außen-Konstanten =====
// DAS AUFGEBOT IM WIRT (rollen-menge): wie lange das Aufgebot nach dem Ruf auf den ersten Kontakt wartet, bevor es sich löst
// (ANGENOMMEN 60 s: der Täter ist fort, wenn keiner ihn in einer Minute stellt). Das Gesetz des Gefechts trägt das Buch
// (gefecht-core `GEFECHT_GESETZ`), die Waffe des Aufgebots der Leib (Siedlung/leib `LEIB_LAUF.aufgebot`).
AnazhRealm.GEFECHT_LAUF = Object.freeze({ wartenS: 60 });
