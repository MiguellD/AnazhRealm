class AnazhRealm_siedlung_zug {
    // ===== ATLAS · Siedlung/zug — Der Zug der Stadt: der Takt des Fests (Spiel und Zug) · Fest-Tag · Route · Aufstellung · Ruf · Kordon · der Leib im Zug =====
    // DER TAKT DES FESTS (mensch.menge.kollektiv#3): je Takt und Siedlung das Spiel des Abends (`_spielTag`) und der Zug der Stadt
    // (`_zugTakt`) — die zwei gemeinsamen Akte der Stadt an EINER Stelle des Bewohner-Takts.
    _festTakt(S, stunde) {
        this._spielTag(S, stunde);
        this._zugTakt(S, stunde);
    }

    // DER ZUG DER STADT (mensch.menge.kollektiv#3, „ein Zug mit Ziel, Ruf und Kordon"): am Fest-Tag (`ZUG_GESETZ.jeTage`, der Tag
    // der Prozesse `_weltTag`) ruft ein Ausrufer die Stadt um `sammelnH` zum Zug; wer gerufen ist, tritt an seinem Platz der
    // Aufstellung an (Reihe × Spur auf der Route, die Spitze vorn), die Wachen und je `kordonJe`-ter Gerufene stehen als Kordon
    // an Posten beiderseits der Route. Um `aufbruchH` bricht der Zug auf: die Spitze geht im Tempo des Fundamental-Diagramms bei
    // der Dichte des Zugs (Weidmann 1993), jeder hält seine Reihe hinter ihr, bis die Spitze am Ziel (dem Platz der Stadt) steht;
    // um `endeH` löst er sich, jeder geht seinen Tag. Der Zug ist f(Tag, Uhr): seine Lage zur Stunde ist die Funktion der Uhr,
    // wer nach einem Sprung der Uhr ankommt (`ankunft`), steht an seinem Platz im Zug. Bis hier kannte der Plan der Stunde sechs
    // Akte, keinen gemeinsamen (koerper TAGES_GESETZ): an stadt-voll 1 357 Bewohner, keiner im Zug.
    _zugTakt(S, stunde) {
        const G = AnazhRealm.ZUG_GESETZ;
        const tag = Math.floor(this._weltTag());
        const fest = ((tag % G.jeTage) + G.jeTage) % G.jeTage === G.festTag;
        const im = fest && stunde >= G.sammelnH && stunde < G.endeH;
        let Z = S.zug;
        if (Z && (!im || Z.tag !== tag || Z.liste !== S.liste)) Z = this._zugAus(S);
        if (!im || !S.plan || !S.plan.platz || !S.liste || !S.liste.length) return;
        if (!Z) Z = S.zug = this._zugAnlegen(S, tag);
        if (!Z.gilt) return;
        const sek = this._bewohnerStundeSek();
        const marsch = stunde >= G.aufbruchH;
        Z.sKopf = marsch ? Math.min(Z.R, Z.L0 + Z.v * (stunde - G.aufbruchH) * sek) : Z.L0;
        Z.halt = Z.sKopf >= Z.R;
        // DER RUF (klang STIMME.laute.halten, der gehaltene Ruf am EINEN Laut-Chokepoint `_bewohnerLaut`): der Ausrufer ruft je
        // `rufS` Sekunden der Welt-Uhr, solange die Stadt sich sammelt, und einmal zum Aufbruch — die Zeile `zug` nennt, was er ruft
        const welt = this.state.spielZeit || 0;
        const art = marsch ? (Z.aufbruch ? null : "aufbruch") : welt - Z.rufT >= G.rufS ? "ruf" : null;
        if (art && Z.herold) {
            Z.rufT = welt;
            Z.rufe++;
            if (art === "aufbruch") Z.aufbruch = true;
            const ruf = Z.herold.leib && this._bewohnerLaut(Z.herold, "halten");
            if (ruf) this._untertitel("zug", art, null, ruf.pan);
        }
        // DER ANTRITT: zum Aufbruch tritt in den Zug, wer an seinem Platz der Aufstellung steht (`joinM`); wer nach einem Sprung der
        // Uhr ankam, steht an seinem Platz im Zug der Stunde (f(Tag, Uhr)) — wer drinnen war, tritt aus seiner Tür. Wer im Zug geht,
        // trägt den Weg des Zugs: nahm ihm ein anderer Leser den Weg (die Ankunft setzt ihren Pfad über das Netz, an dessen Ende der
        // Gleichschritt ihn „ankommen" ließ — an stadt-voll standen so 159 im Zug still), tritt er neu an
        // der Sprung der Uhr, wie ihn der Bewohner-Takt liest (`sprungH`, der Sprung der Welt-Uhr `_weltUhrSprung`): jeder Gerufene
        // kommt danach an seinem Platz an — auch wer seine Ankunft im Takt des Sprungs selbst bekommt
        // (ein Zug, der erst im Marsch entsteht — der Sprung über seine Grenze, die Liste neu —, ist derselbe Fall)
        const dU = Z.uhr === undefined ? 12 : Math.abs(stunde - Z.uhr);
        const wu = this._weltUhrSprung | 0;
        // (im Takt des Sprungs stellt keiner: der Bewohner-Takt setzt nach diesem Takt des Fests jedem seine Ankunft, die ihn nach
        // seinem Tag stellt — wer vorher an seinen Platz trat, stand danach 3–4 m daneben und holte auf: der Kopf maß 1,17 m/s)
        const sprung = Math.min(dU, 24 - dU) >= AnazhRealm.BEWOHNER.sprungH || (Z.wu ?? wu) !== wu;
        if (sprung) for (const b of Z.zug) b.zugSprung = true;
        [Z.uhr, Z.wu] = [stunde, wu];
        for (const b of Z.zug) {
            if (!marsch || sprung) continue;
            if (b.ankunft) {
                b.zugSprung = true;
                continue;
            }
            const g = b.leib;
            if (!g || b.amSteuer) continue;
            if (b.zugSprung) {
                const P = this._zugPlatz(Z, b.zug, Z.sKopf);
                [b.drinnen, b.hinaus, g.userData._drinnen, b.zugSprung] = [false, false, false, false];
                this._bewohnerStellen(b, g, P.x, P.z);
                g.rotation.y = P.blick;
                this._bewohnerRasterLage(S, b);
                this._zugTritt(S, Z, b);
            } else if (b.zugIn) {
                if (b.weg !== b.zugWeg && !(Z.halt && b.da)) this._zugTritt(S, Z, b);
            } else if (!Z.aufbruchVorbei && !b.drinnen) {
                const nah = Math.hypot(g.position.x - b.zug.sammel.x, g.position.z - b.zug.sammel.z) <= G.joinM;
                if (nah) this._zugTritt(S, Z, b);
            }
        }
        if (marsch) Z.aufbruchVorbei = true;
    }

    // ER TRITT IN DEN ZUG: sein Ziel ist sein Platz, wenn die Spitze am Ziel steht (`ende`), sein Weg der eine Punkt dorthin — den
    // Gang trägt der Zug (`_zugLenk`), nie ein Pfad über das Netz; sein Tempo ist das des Zugs (geliehen, wie der Läufer des Spiels)
    _zugTritt(S, Z, b) {
        const g = b.leib;
        const e = b.zug.ende;
        b.zugIn = true;
        if (b.gangTempo == null) b.gangTempo = b.tempo;
        b.tempo = Z.v;
        [b.ziel, b.drinnenSoll, b.da, b.stand, b.tagVon, b.tag, b.platz, b.drehen] = [e, false, false, null, null, null, false, null]; // prettier-ignore
        [b.weg, b.wi, b.wegRestAb, b.linie] = [[e], 0, new Float64Array(1), { x: g.position.x, z: g.position.z }];
        b.zugWeg = b.weg;
        b.wegRest = Math.hypot(e.x - g.position.x, e.z - g.position.z);
        this._bewohnerWecken(S, b);
    }

    // DER ZUG LÖST SICH (endeH, ein anderer Tag, eine neue Liste): jeder Gerufene geht seinen Tag (sein Soll liest den Zug nicht
    // mehr, das Tempo seines Gangs kehrt mit dem nächsten Ziel zurück, `_bewohnerZiel`)
    _zugAus(S) {
        const Z = S.zug;
        for (const b of Z.wer) {
            [b.zug, b.zugIn, b.zugSprung, b.zugWeg] = [null, false, false, null];
            this._bewohnerWecken(S, b);
        }
        S.zug = null;
        return null;
    }

    // DIE AUFSTELLUNG des Tags `tag` an der Siedlung S: die Route (vom fernsten Tor-Punkt eines Hauses über das Netz der Wege zum
    // Platz, `_bewohnerStrecke`), ihre freie Breite je Meter (kein Grundriss, Land), die Gerufenen (jeder Bewohner außer dem Kranken
    // und dem, der am Steuer, an der Theke oder auf Streife steht — der Wächter steht Kordon), je Gerufenem Reihe und Spur, die
    // Posten des Kordons. Liefert { gilt, … } — gilt false, wo kein Weg zum Platz trägt (laut gezählt, `ohne`).
    _zugAnlegen(S, tag) {
        const G = AnazhRealm.ZUG_GESETZ;
        const pz = S.plan.platz;
        const ziel = { x: S.ox + pz.cx, z: S.oz + pz.cz };
        const Z = {
            tag,
            liste: S.liste,
            gilt: false,
            wer: [],
            rufe: 0,
            rufT: -Infinity,
            aufbruch: false,
            herold: null,
        };
        // die Kandidaten des Starts: die Punkte vor den Türen, die fernsten zuerst (Abstand zum Platz)
        const vor = [...new Set(S.liste.map((b) => b.orte && b.orte.vor).filter(Boolean))];
        vor.sort((a, c) => Math.hypot(c.x - ziel.x, c.z - ziel.z) - Math.hypot(a.x - ziel.x, a.z - ziel.z));
        let route = null;
        for (const v of vor.slice(0, G.startKandidaten)) {
            const pts = this._bewohnerStrecke(S, v, ziel, 0, 0, true, null);
            if (!pts || !pts.length) continue;
            const r = this._zugRoute([v].concat(pts));
            if (!route || r.R > route.R) route = r;
        }
        if (!route || !(route.R > 0)) return ((Z.ohne = "kein Weg zum Platz"), Z);
        Object.assign(Z, route);
        // die freie Breite je Seite: je Meter der Route der weiteste Versatz (in Schritten von viertelM), bis zu dem der Boden trägt
        const halb = ((G.spuren - 1) / 2) * G.querM + G.kordonAbM;
        Z.frei = [];
        for (let s = 0; s <= Z.R; s += 1) {
            const P = this._zugAuf(Z, s);
            const je = [-1, 1].map((sg) => {
                let o = 0;
                for (let w = G.viertelM; w <= halb + 1e-9; w += G.viertelM) {
                    const [x, z] = [P.x + P.nx * sg * w, P.z + P.nz * sg * w];
                    if (!this._landAt(x, z) || ["haus", "bau"].includes(this._imGrundriss(x, z, G.saumM))) break;
                    o = w;
                }
                return o;
            });
            Z.frei.push(je);
        }
        // die Gerufenen in der Reihe der Liste; der Kordon zuerst aus den Wächtern, dann je `kordonJe`-ter
        const RO = window.__koerperCore.TAGES_GESETZ.rollen;
        const rufbar = S.liste.filter((b) => b.orte && !b.krank && !G.ohneRollen.includes(b.rolle) && !(RO[b.rolle] && RO[b.rolle].streife)); // prettier-ignore
        const waechter = S.liste.filter((b) => b.orte && !b.krank && RO[b.rolle] && RO[b.rolle].streife);
        const posten = [];
        for (let s = G.kordonM / 2; s < Z.R; s += G.kordonM)
            for (const sg of [-1, 1]) {
                const P = this._zugAuf(Z, s);
                if (this._zugFrei(Z, s, sg) < halb) continue; // keine Breite neben dem Zug: dort steht kein Posten
                posten.push({ x: P.x + P.nx * sg * halb, z: P.z + P.nz * sg * halb, blick: Math.atan2(-P.nx * sg, -P.nz * sg), s }); // prettier-ignore
            }
        const kordon = waechter.slice(0, posten.length);
        const zug = [];
        for (let i = 0; i < rufbar.length; i++)
            if (kordon.length < posten.length && i % G.kordonJe === G.kordonJe - 1) kordon.push(rufbar[i]);
            else zug.push(rufbar[i]);
        kordon.forEach((b, i) => (b.zug = { post: posten[i] }));
        // Reihe und Spur: die Spitze vorn, je Reihe `spuren` Plätze quer (`querM`), die Reihen `reiheM` = 1 ÷ (Dichte · querM)
        // auseinander — so trägt der Zug die Dichte des Gesetzes; seine Länge L0 ist die Strecke der Aufstellung
        Z.reiheM = 1 / (G.dichte * G.querM);
        Z.reihen = Math.ceil(zug.length / G.spuren);
        Z.L0 = Math.min(Z.R, Z.reihen * Z.reiheM);
        Z.v = AnazhRealm._zugTempo(G.dichte);
        zug.forEach((b, i) => {
            const z = (b.zug = { reihe: Math.floor(i / G.spuren), spur: (i % G.spuren) - (G.spuren - 1) / 2 });
            const p0 = this._zugPlatz(Z, z, Z.L0);
            const p1 = this._zugPlatz(Z, z, Z.R);
            z.sammel = { x: p0.x, z: p0.z, blick: p0.blick };
            z.ende = { x: p1.x, z: p1.z, blick: p1.blick, tempo: Z.v };
        });
        Z.herold = zug[0] || null;
        Z.wer = kordon.concat(zug);
        Z.zug = zug;
        Z.kordon = kordon;
        Z.posten = posten;
        Z.gilt = zug.length > 0;
        return Z;
    }

    // die Route als Linie: Punkte, Länge je Punkt (s) und die Länge R
    _zugRoute(pts) {
        const s = [0];
        for (let i = 1; i < pts.length; i++)
            s.push(s[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z));
        return { route: pts.map((p) => ({ x: p.x, z: p.z })), routeS: s, R: s[s.length - 1] };
    }

    // der Punkt der Route bei s (geklemmt), ihre Richtung (tx, tz) und die Normale (nx, nz)
    _zugAuf(Z, s) {
        const [P, L] = [Z.route, Z.routeS];
        const t = Math.max(0, Math.min(Z.R, s));
        let i = 1;
        while (i < L.length - 1 && L[i] < t) i++;
        const [a, e] = [P[i - 1], P[i]];
        const d = L[i] - L[i - 1] || 1;
        const k = (t - L[i - 1]) / d;
        const [tx, tz] = [(e.x - a.x) / d, (e.z - a.z) / d];
        return { x: a.x + (e.x - a.x) * k, z: a.z + (e.z - a.z) * k, tx, tz, nx: -tz, nz: tx };
    }

    // die freie Breite der Seite sg (−1 · +1) bei s
    _zugFrei(Z, s, sg) {
        const f = Z.frei[Math.max(0, Math.min(Z.frei.length - 1, Math.round(s)))];
        return f[sg < 0 ? 0 : 1];
    }

    // DER PLATZ IM ZUG bei der Spitze sKopf: seine Reihe hinter der Spitze, seine Spur quer — wo die Gasse enger ist als die Spur,
    // rückt er auf ihre freie Breite
    _zugPlatz(Z, z, sKopf) {
        const G = AnazhRealm.ZUG_GESETZ;
        const s = Math.max(0, sKopf - z.reihe * Z.reiheM);
        const P = this._zugAuf(Z, s);
        const sg = Math.sign(z.spur);
        const o = sg ? Math.min(Math.abs(z.spur) * G.querM, this._zugFrei(Z, s, sg)) * sg : 0;
        return { x: P.x + P.nx * o, z: P.z + P.nz * o, blick: Math.atan2(P.tx, P.tz), s };
    }

    // DAS SOLL IM ZUG (der Leser: `_bewohnerSoll`, nach Brand und Weichen): am Fest-Tag zwischen `sammelnH` und `endeH` der Posten
    // des Kordons, vor dem Aufbruch der Platz der Aufstellung, im Zug sein Platz am Ziel — sonst null (sein Tag)
    _zugSoll(b, stunde) {
        const z = b.zug;
        const G = AnazhRealm.ZUG_GESETZ;
        if (!z || stunde < G.sammelnH || stunde >= G.endeH) return null;
        if (z.post) return { ziel: z.post, drinnen: false, akt: "arbeit" };
        if (stunde < G.aufbruchH) return { ziel: z.sammel, drinnen: false, akt: "besuch" };
        return b.zugIn ? { ziel: z.ende, drinnen: false, akt: "besuch" } : null;
    }

    // DER GANG IM ZUG (der Leser: `_bewohnerGehen`, an der Stelle des Ausweichens): wer im Zug geht, geht im Gleichschritt auf
    // seinen Platz der Stunde zu — das Tempo des Zugs längs der Route und die Ablage zum Platz binnen `folgeS` Sekunden, gedeckelt
    // bei `aufholM`; er weicht keinem im Zug (die Reihe hält den Abstand, `querM` · `reiheM` über der Kapsel des Leibs). Steht die
    // Spitze am Ziel und er an seinem Platz, geht er den letzten Schritt genau (sein Weg endet, `da`). `k` gleicht das Aufholen des
    // Gangs aus (dt ÷ dtW). Bis hier wich jeder im Zug jedem Nachbarn (`_bewohnerAusweichen`): an stadt-voll standen 624 von 1 205
    // im Zug weiter als 2 m hinter ihrem Platz (Median 2,06 m).
    _zugLenk(S, b, x, z, k) {
        const Z = S.zug;
        if (!Z) return null;
        const G = AnazhRealm.ZUG_GESETZ;
        const P = this._zugPlatz(Z, b.zug, Z.sKopf);
        const [dx, dz] = [P.x - x, P.z - z];
        if (Z.halt && Math.hypot(dx, dz) < G.genauM) return null;
        const T = this._zugAuf(Z, P.s);
        const v = Z.halt ? 0 : Z.v;
        let [vx, vz] = [v * T.tx + dx / G.folgeS, v * T.tz + dz / G.folgeS];
        const l = Math.hypot(vx, vz);
        if (l > G.aufholM) [vx, vz] = [(vx * G.aufholM) / l, (vz * G.aufholM) / l];
        return { vx: vx * k, vz: vz * k };
    }

    // DER ZENSUS DES ZUGS (Leser: die Station kollektiv#3 und die Werkbank): die Route, die Spitze des Gesetzes, die Gerufenen, der
    // Kordon, die Rufe — die Lage der Leiber misst der Leser selbst
    _zugZensus(S) {
        const Z = S && S.zug;
        if (!Z) return null;
        return {
            gilt: Z.gilt,
            ohne: Z.ohne || null,
            tag: Z.tag,
            R: Z.R,
            L0: Z.L0,
            v: Z.v,
            sKopf: Z.sKopf,
            reiheM: Z.reiheM,
            gerufen: Z.zug ? Z.zug.length : 0,
            kordon: Z.kordon ? Z.kordon.length : 0,
            posten: Z.posten ? Z.posten.length : 0,
            rufe: Z.rufe,
        };
    }

    // DAS TEMPO DES ZUGS bei der Dichte ρ (P/m²): das Fundamental-Diagramm der Fußgänger (Weidmann 1993, Transporttechnik der
    // Fussgänger, IVT ETH Schriftenreihe 90: v(ρ) = v0 · (1 − exp(−γ · (1/ρ − 1/ρmax))), v0 1,34 m/s, γ 1,913 P/m², ρmax 5,4 P/m²)
    static _zugTempo(rho) {
        const W = AnazhRealm.ZUG_GESETZ.weidmann;
        return W.v0 * (1 - Math.exp(-W.gamma * (1 / rho - 1 / W.rhoMax)));
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_siedlung_zug]);

// ===== ATLAS · Siedlung/zug — Außen-Konstanten =====
// DAS GESETZ DES ZUGS (mensch.menge.kollektiv#3). Die Dichte 1,5 P/m² ist die Stufe E des Gehwegs (Fruin 1971, Pedestrian Planning
// and Design: 0,5–0,9 m² je Person — der dichte Zug, in dem jeder noch geht); bei ihr trägt das Fundamental-Diagramm (Weidmann 1993)
// 0,81 m/s — im Band der Prozession 0,5–1 m/s. Der Querabstand 0,75 m: die Schulterbreite des Körper-Ellipsoids (Fruin 1971,
// 0,61 × 0,46 m) mit dem Saum der Kapsel des Leibs (koerper LEIB.kapsel 0,35 m). ANGENOMMEN: der Fest-Tag je sieben Tage (die
// Woche), die Stunden des Zugs (14,5 Uhr Ruf: zwei Stunden des Tags tragen den Gang durch die Stadt zur Aufstellung, 16,5 Uhr Aufbruch, 19 Uhr Ende), der Takt des Rufs, der Kordon je 15 m beiderseits.
AnazhRealm.ZUG_GESETZ = Object.freeze({
    jeTage: 7,
    festTag: 6,
    sammelnH: 14.5,
    aufbruchH: 16.5,
    endeH: 19,
    dichte: 1.5,
    querM: 0.75,
    spuren: 4,
    weidmann: Object.freeze({ v0: 1.34, gamma: 1.913, rhoMax: 5.4 }),
    joinM: 3,
    folgeS: 1,
    aufholM: 1.6,
    genauM: 0.3,
    rufS: 20,
    kordonM: 15,
    kordonAbM: 0.875,
    kordonJe: 25,
    viertelM: 0.25,
    saumM: 0.35,
    startKandidaten: 6,
    ohneRollen: Object.freeze(["fahrer", "nachtfahrer", "haendler"]),
});
