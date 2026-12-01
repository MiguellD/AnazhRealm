class AnazhRealm_siedlung_zug {
    // ===== ATLAS · Siedlung/zug — Der Zug der Stadt: der Takt des Fests (Spiel und Zug) · Fest-Tag · Route · Aufstellung · Ruf · Kordon · der Leib im Zug =====
    // DER TAKT DES FESTS (mensch.menge.kollektiv#3): je Takt und Siedlung das Spiel des Abends (`_spielTag`) und der Zug der Stadt
    // (`_zugTakt`) — die zwei gemeinsamen Akte der Stadt an EINER Stelle des Bewohner-Takts.
    _festTakt(S, stunde) {
        this._spielTag(S, stunde);
        this._zugTakt(S, stunde);
    }

    // DER ZUG DER STADT (mensch.menge.kollektiv#3, „ein Zug mit Ziel, Ruf und Kordon"): das Gesetz trägt das Buch der Menge
    // (menge-core.js `__mengeCore`, gelesen über `Gesetz("menge:…")`), hier lebt nur die Welt. Am Fest-Tag (`fenster`, der Tag
    // der Prozesse `_weltTag`) ruft ein Ausrufer die Stadt um `sammelnH` zum Zug; wer gerufen ist, tritt an seinem Platz der
    // Aufstellung an (Reihe × Spur auf der Route, die Spitze vorn), die Wachen und je `kordonJe`-ter Gerufene stehen als Kordon
    // an Posten beiderseits der Route. Um `aufbruchH` bricht der Zug auf: die Spitze geht im Tempo des Fundamental-Diagramms bei
    // der Dichte des Zugs (Weidmann 1993), jeder hält seine Reihe hinter ihr, bis die Spitze am Ziel (dem Platz der Stadt) steht;
    // um `endeH` löst er sich, jeder geht seinen Tag. Der Zug ist f(Tag, Uhr): seine Lage zur Stunde ist die Funktion der Uhr,
    // wer nach einem Sprung der Uhr ankommt (`ankunft`), steht an seinem Platz im Zug. Bis hier kannte der Plan der Stunde sechs
    // Akte, keinen gemeinsamen (koerper TAGES_GESETZ): an stadt-voll 1 357 Bewohner, keiner im Zug.
    _zugTakt(S, stunde) {
        const G = AnazhRealm.Gesetz("menge:ZUG");
        const tag = Math.floor(this._weltTag());
        const { im, marsch } = AnazhRealm.Gesetz("menge:fenster")(tag, stunde);
        let Z = S.zug;
        if (Z && (!im || Z.tag !== tag || Z.liste !== S.liste)) Z = this._zugAus(S);
        if (!im || !S.plan || !S.plan.platz || !S.liste || !S.liste.length) return;
        if (!Z) Z = S.zug = this._zugAnlegen(S, tag);
        if (!Z.gilt) return;
        const K = AnazhRealm.Gesetz("menge:kopf")(stunde, Z.R, Z.L0, Z.v, this._bewohnerStundeSek());
        [Z.sKopf, Z.halt] = [K.s, K.halt];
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
        // (im Takt des Sprungs stellt keiner: der Bewohner-Takt setzt nach diesem Takt des Fests jedem seine Ankunft, die ihn nach
        // seinem Tag stellt — wer vorher an seinen Platz trat, stand danach 3–4 m daneben und holte auf: der Kopf maß 1,17 m/s)
        // (EINE Frage, `_bewohnerSprung` — der Zug trägt seine Uhr wie die Siedlung; ein Zug ohne Uhr ist im Sprung)
        const sprung = Z.uhrStunde == null || this._bewohnerSprung(Z, stunde);
        if (sprung) for (const b of Z.zug) b.zugSprung = true;
        [Z.uhrStunde, Z.weltUhrSprung] = [stunde, this._weltUhrSprung | 0];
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

    // DIE AUFSTELLUNG des Tags `tag` an der Siedlung S: die Route (vom fernsten Punkt des Pflasters über das Netz der Wege zum
    // Platz, `ZUG.belag`), ihre freie Breite je Meter (kein Grundriss, Land), die Gerufenen (jeder Bewohner außer dem Kranken
    // und dem, der am Steuer, an der Theke oder auf Streife steht — der Wächter steht Kordon), je Gerufenem Reihe und Spur, die
    // Posten des Kordons. Liefert { gilt, … } — gilt false, wo kein Weg zum Platz trägt (laut gezählt, `ohne`).
    _zugAnlegen(S, tag) {
        const G = AnazhRealm.Gesetz("menge:ZUG");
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
        // DER WEG DES ZUGS IST DAS PFLASTER (Koordinator 1.12. 21:10, Bild der echten GPU am Fest-Tag 17:18: „der Fest-Zug geht als
        // Säule quer über die WIESE neben der gepflasterten Gasse"): die Route geht nur über Kanten, deren beide Knoten auf einem Weg
        // mit dem gezeichneten Belag `ZUG.belag` liegen (fachwerk `wegeNetz` je Knoten `belag`, derselbe `wegQuerschnitt`, den der
        // Maler der Wege-Karte zeichnet) — keine Naht (sie liegt als Feldweg), keine Gasse aus Erde, keine Kante hinter einer Wand
        // (`_bewohnerKante`) — vom Knoten am Platz bis zum fernsten Punkt des Pflasters, den er erreicht (der Anfang des Zugs). Bis
        // hier nahm sie den kürzesten Weg über das ganze Netz von der fernsten Tür: an stadt-voll standen 749 von 1 213 Gerufenen
        // auf den Gassen r67 · r72 (Belag Erde, im Bild der GPU Rasen) neben der gepflasterten Straße.
        const N = this._bewohnerNetz(S);
        const kn = N.knoten;
        const n = kn.length;
        const naht = new Set(N.grund.naehte.map(([i, j]) => Math.min(i, j) * n + Math.max(i, j)));
        const traegt = (i, j) =>
            kn[i].belag === G.belag &&
            kn[j].belag === G.belag &&
            !naht.has(Math.min(i, j) * n + Math.max(i, j)) &&
            this._bewohnerKante(N, i, j);
        // der Knoten am Platz: der nächste auf dem Pflaster, von dem das Ziel frei in gerader Linie liegt
        const amPlatz = kn
            .map((q, i) => i)
            .filter((i) => kn[i].belag === G.belag)
            .sort(
                (i, j) =>
                    Math.hypot(kn[i].x - ziel.x, kn[i].z - ziel.z) - Math.hypot(kn[j].x - ziel.x, kn[j].z - ziel.z)
            )
            .find((i) => !this._bewohnerWand(kn[i], ziel));
        let route = null;
        if (amPlatz !== undefined) {
            const TC = globalThis.__tetrapodaCore;
            const L = new Float64Array(n);
            const vor = TC.wegBaum(n, N.kanten, amPlatz, traegt, L);
            let a = amPlatz;
            for (let i = 0; i < n; i++) if (L[i] < Infinity && L[i] > L[a]) a = i;
            const kette = TC.wegKette(vor, amPlatz, a);
            if (kette && kette.length > 1)
                route = this._zugRoute(
                    kette
                        .reverse()
                        .map((i) => kn[i])
                        .concat([ziel])
                );
        }
        if (!route || !(route.R > 0)) return ((Z.ohne = "kein Weg des Pflasters zum Platz"), Z);
        Object.assign(Z, route);
        // die freie Breite je Seite: je Meter der Route der weiteste Versatz (in Schritten von viertelM), bis zu dem der Boden trägt
        const halb = AnazhRealm.Gesetz("menge:halbBreite")();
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
        for (const s of AnazhRealm.Gesetz("menge:posten")(Z.R))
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
        // Reihe und Spur, Länge der Aufstellung L0 und Tempo: die Aufstellung des Gesetzes (`form`, `platzImZug`)
        Object.assign(Z, AnazhRealm.Gesetz("menge:form")(zug.length, Z.R));
        const platz = AnazhRealm.Gesetz("menge:platzImZug");
        zug.forEach((b, i) => {
            const z = (b.zug = platz(i));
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
        const { s, quer } = AnazhRealm.Gesetz("menge:stelle")(z.reihe, z.spur, sKopf, Z.reiheM);
        const P = this._zugAuf(Z, s);
        const sg = Math.sign(quer);
        const o = sg ? Math.min(Math.abs(quer), this._zugFrei(Z, s, sg)) * sg : 0;
        return { x: P.x + P.nx * o, z: P.z + P.nz * o, blick: Math.atan2(P.tx, P.tz), s };
    }

    // DAS SOLL IM ZUG (der Leser: `_bewohnerSoll`, nach Brand und Weichen): am Fest-Tag zwischen `sammelnH` und `endeH` der Posten
    // des Kordons, vor dem Aufbruch der Platz der Aufstellung, im Zug sein Platz am Ziel — sonst null (sein Tag)
    _zugSoll(b, stunde) {
        const z = b.zug;
        const G = AnazhRealm.Gesetz("menge:ZUG");
        if (!z || stunde < G.sammelnH || stunde >= G.endeH) return null;
        if (z.post) return { ziel: z.post, drinnen: false, akt: "arbeit" };
        if (stunde < G.aufbruchH) return { ziel: z.sammel, drinnen: false, akt: "besuch" };
        return b.zugIn ? { ziel: z.ende, drinnen: false, akt: "besuch" } : null;
    }

    // DER GANG IM ZUG (der Leser: `_bewohnerGehen`, an der Stelle des Ausweichens): wer im Zug geht, geht im Gleichschritt auf
    // seinen Platz der Stunde zu (der Gleichschritt des Gesetzes `gleichschritt`: das Tempo des Zugs längs der Route und die Ablage
    // zum Platz binnen `folgeS` Sekunden, gedeckelt bei `aufholM`); er weicht keinem im Zug (die Reihe hält den Abstand, `querM` · `reiheM` über der Kapsel des Leibs). Steht die
    // Spitze am Ziel und er an seinem Platz, geht er den letzten Schritt genau (sein Weg endet, `da`). `k` gleicht das Aufholen des
    // Gangs aus (dt ÷ dtW). Bis hier wich jeder im Zug jedem Nachbarn (`_bewohnerAusweichen`): an stadt-voll standen 624 von 1 205
    // im Zug weiter als 2 m hinter ihrem Platz (Median 2,06 m).
    _zugLenk(S, b, x, z, k) {
        const Z = S.zug;
        if (!Z) return null;
        const P = this._zugPlatz(Z, b.zug, Z.sKopf);
        const T = this._zugAuf(Z, P.s);
        const u = AnazhRealm.Gesetz("menge:gleichschritt")(Z.v, T.tx, T.tz, P.x - x, P.z - z, Z.halt);
        return u && { vx: u.vx * k, vz: u.vz * k };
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
}
_stammZonen(AnazhRealm, [AnazhRealm_siedlung_zug]);
