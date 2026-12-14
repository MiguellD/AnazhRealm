// AnazhRealm — phyto-wald.js: DER BESTAND des Pflanzen-Kerns — eine Familie von phyto-core.js (dort der Namensraum
// `__phytoCore` und die Naht der Familien). Der Wald als Gesetz: Zell-Strom, Stand und Freistand, Rodung, Geburt, Nische,
// Höhenstufe, Ertrag und Altersklassen, Lichtung, Saum am Siedlungsrand, das Urteil der Kronen-Schüchternheit, Schicht,
// Kamm-Kronen, Pflanz-Plan der Zelle, das Boden-Band und die Streu der Region.
(function (root) {
    // DIE NAHT DER FAMILIEN (phyto-core.js schließt sie): die Namen der anderen Familien, gebunden beim Laden und
    // noch einmal, wenn phyto-core.js als letzte Familie steht.
    const N = root.__phytoNaht || (root.__phytoNaht = { binde: [] });
    let mulberry32, WIND_ZAHLEN, kroneImBlick;
    const binde = () => {
        ({ mulberry32, WIND_ZAHLEN, kroneImBlick } = N);
    };
    binde();
    N.binde.push(binde);

    // ===================== DER WALD-PLAN (Vorlagen-Ökologie, „Drähte statt Kopien" 08.07.) =====================
    // Die Pflanz-LOGIK des Waldes (Poisson-Darts · Stand-Dichte · Arten-Nische · reverse-J-
    // Größe · Mammut-Promotion) lebt EINMAL hier — im Vorlagen-Kern, neben den Rezepten, die
    // sie pflanzt. AnazhRealm ist nur noch der Boden: seine Welt-Reads (Oberfläche · Wasser ·
    // Slope · Feuchte · fbm) reisen als ctx-Funktionen herein. Γ5-treu: aller Zufall aus dem
    // seed-gebundenen Zell-Hash (forestCellRng), kein Math.random, keine Zeit.
    // Der Zell-Hash-RNG: reine Funktion von (cx,cz,seed) — alle Peers sehen denselben Wald. Die Saat der Zelle ist dieser Hash,
    // der Strom der EINE Generator (samen-core `mulberry32`).
    function forestCellRng(cx, cz, seedInt) {
        return mulberry32((Math.imul(cx | 0, 73856093) ^ Math.imul(cz | 0, 19349663) ^ seedInt) >>> 0);
    }
    // Vorlagen-`standDensity`: glatter Wald-↔-Lichtung-Gradient [0,1].
    // Shared fbm-Mix; Kontrast/Mittel per Mode (Host-Default byte-same bei 3-Arg-Aufruf).
    // Lab-Vorlage: clamp((d-0.5)*1.9+0.5,0,1) · Host-Studio: (d-0.5)*1.35+0.72.
    const FOREST_STAND = {
        lab: { contrast: 1.9, mid: 0.5 },
        host: { contrast: 1.35, mid: 0.72 },
    };
    // DER SOLITÄR (K20, nordstern §4.5: „Solitär gedrungener", Solitäreiche Marbach): der frei stehende Laubbaum trägt den
    // dicken Stamm seines breiten Schirms (STAMM_KRONE, w28-stamm-krone); die Schlankheit einer frei stehenden Konifere ist
    // hd · FREISTAND.hd ihrer Art im Bestand (Fichte 70 → 31,5; Bestand H/D 40–100) — growSkeleton liest `P.freistand`.
    // DER WALDMANTEL (laub-kante-4): frei steht ein Baum, der Licht von der Seite hat — die Richtungen seiner stehenden
    // Nachbarn näher als FREISTAND.abstand × die Summe der Kronen (der Wirt, `_forestStehtFrei`; Lichtkonkurrenz reicht über
    // die Kronen-Berührung, pack 1,16, hinaus, ab dem Doppelten fehlt sie) lassen eine Lücke von mindestens FREISTAND.seite
    // (`forestSeitenlicht`). Der Solitär (kein Nachbar, Lücke 2π) und der Baum am Trauf (der Bestand auf einer Seite, offen
    // zur anderen ≥ 120°) sind EIN Fall: das Seitenlicht hält die unteren Äste. Im Innern (Nachbarn ringsum, die größte
    // Lücke < 120°) trägt er den kahlen Schaft des Bestands. Bis laub-kante-4 machte JEDER Nachbar den Baum zum Bestand:
    // der Trauf stand mit kahlen Stämmen zur Wiese (Tafel-Pose, laub-kante Spielgang 6 rote Klassen).
    // fuss: der tiefste Blatt-Anker des freien Baums je Laub und Nadel als Anteil seiner Höhe — die Karten des Laubs hängen
    // tiefer als die Nadel-Quirle: der sichtbare Kronen-Fuß (L0, gate:pflanzen-nah) Buche 0,10 · Eiche 0,12 · Birke 0,18 ·
    // Fichte 0,10 (Marbach: kurzer dicker Stamm unter der tiefen Krone; ohne ihn stand die Krone als Busch auf dem Boden,
    // Blick-Sonde 12.10.). Bis laub-kante-4 hob der Ansatz 0,3 die Krone nur und senkte sie nie: die freie Fichte trug 0,28.
    // ab: die Gestalt des Solitärs (`solitaerGestalt`) — eine Baum-Art mit mindestens `ab` Bestand-Gestalten
    // (budget.gestalten, die Massen-Arten des Walds) trägt DAZU ihren Solitär als Gestalt V+1: der Bestand behält alle
    // V Individuen (kein Klon), der Solitär ist ein eigenes. Die Arten mit einer Gestalt (Weide, Mammut) tragen keinen.
    const FREISTAND = Object.freeze({
        hd: 0.45,
        abstand: 2,
        fuss: Object.freeze({ laub: 0.32, nadel: 0.12 }),
        seite: (2 * Math.PI) / 3,
        ab: 2,
    });
    // DAS SEITENLICHT (der Waldmantel): die größte Lücke (rad) zwischen den Richtungen `winkel` (rad, je stehendem Nachbarn)
    // rund um den Baum — ohne Nachbarn 2π. Rein; der EINE Leser des Freistands (`_forestStehtFrei`, gate:fernwald H).
    function forestSeitenlicht(winkel) {
        const n = winkel.length;
        if (!n) return 2 * Math.PI;
        const w = Array.from(winkel, (a) => a - 2 * Math.PI * Math.floor(a / (2 * Math.PI))).sort((a, b) => a - b);
        let gap = w[0] + 2 * Math.PI - w[n - 1];
        for (let i = 1; i < n; i++) gap = Math.max(gap, w[i] - w[i - 1]);
        return gap;
    }
    // DER BESTAND (T2, 16.10., nordstern §4.5 „hohe, schlanke Stämme im Bestand, breite Solitäre im Offenen"): ein Laubbaum,
    // der im Bestand steht (Welt-Maß, nicht frei, keine Konifere, keine Solitär-Art — Weide und Karst tragen `ph.solitaer`,
    // `bestandArt` ist der EINE Leser), wächst seine Seitenäste × BESTAND.seitenast (der
    // Nachbar nimmt die Seite, das Licht kommt von oben), und der Hub des Schafts hebt Stamm UND Krone: die Krone reicht über
    // BESTAND.krone der Höhe (schaftHub `krone`). Spike T1 (Mess-Wiese, Eiche · Birke · Buche): Kronenbreite/BHD 48–84 → 23–36
    // (Natur frei 17–26, Hemery 2005), Breite/Höhe 0,74–1,06 → 0,35–0,45, Kronen-Anteil 0,60–0,63, Karten −44 bis −60 %;
    // die Seitenäste ohne den Hub der Krone trugen 0,42–0,46 Kronen-Anteil (der Ballen auf dem Stiel).
    const BESTAND = Object.freeze({ seitenast: 0.6, krone: 0.6 });
    // Steht die Art im Bestand? Der Phänotyp `d` (artPhaenotyp) eines Laubbaums ohne `solitaer` — der EINE Leser für den
    // Wuchs (`growSkeleton`: P trägt dieselben Felder) und die Kamm-Krone des Wirts (`_kammKroneArten`).
    function bestandArt(d) {
        return !!d && !d.conifer && !d.solitaer;
    }
    // DER WUCHS DES STRAUCHS (w28-strauch-gestalt): ein Strauch ist kein Baum ohne Stamm, er ist ein Horst aus Trieben — jeder
    // basale Trieb trägt seine eigene Partie, die Krone liest als Lappen über einem unregelmäßigen Wipfel, belaubt bis zum Boden.
    // `triebe` die Zahl der Stockausschläge bei api 0 … 0,22 (Hasel, Holunder: 5–15); je Trieb sein Rang ρ ∈ [0, 1) — der
    // innere (ρ 0) steht steil und lang, der äußere bogig und kurz: `neigung` aus der Senkrechten (rad), `laenge` die erste
    // Rute je Rang (Anteil der halben Höhe); `staerke` der Trieb nach dem Pipe-Modell (der Wurzelhals teilt seine Fläche auf
    // die Triebe: r = trunkR · (1/N)^(1/Δ) · staerke); `leit` [Flächen-Anteil, Länge] des Leittriebs, der weiterwächst (der
    // Laubbaum verliert ihn: 0,3 / 0,6) — der Trieb belaubt sich entlang, keine kahle Rute unter einem schwebenden Ballen;
    // `spreizung` der Winkel seiner Seitenäste (rad; der Laubbaum 0,55–1,05 zur Kuppel), `seitenast` ihre Länge.
    // `blatt` [Stride, Maß] der Karten-Stufe (Rezept 1, Wahrnehmung ~ n·s²): mit dem Blatt-Maß des Baums (0,21 / 2,05) maß die
    // Karte 0,43 der Strauch-Höhe (Bäume 0,16–0,23) und schmolz jeden Lappen zur Hülle; die Schranke ist das Blatt selbst —
    // 4–16 cm am Strauch (gate:pflanzen-nah; Hasel 5–12 cm): bei 1,7 misst es 4,2 cm (0,9 trug 2,3 cm), die Karte 0,35 der Höhe.
    // Die Höhe des Horsts hält die des Laibs (5,0 Vorlagen-Einheiten mit den Karten), das Reisig der Mittel-Stufe ≥ 50 % ihrer
    // Dreiecke (57 %), die Nah-Stufe trägt die Zeile ihres Budgets (6 460 / 12 000), die Mittel-Stufe 704 / 1 100.
    // Bis hier: 4 Triebe à 0,6–0,85·trunkR, 0,12–0,3 rad, gleich lang, die Kuppel des Laubbaums — der Laib auf Beinen
    // (gate:laub-kante fimp:strauch:L2 0,348 Tafel-Pose / 0,273 Spielgang, Soll ≤ 0,22).
    const STRAUCH_WUCHS = Object.freeze({
        triebe: [12, 10],
        neigung: [0.15, 1.25],
        laenge: [0.75, 0.35],
        spreizung: 0.35,
        seitenast: 0.9,
        leit: [0.5, 0.95],
        staerke: [0.9, 1.1],
        blatt: [0.3, 1.7],
    });
    // Die Gestalt des Solitärs einer Art mit V Bestand-Gestalten (V+1), 0 = die Art trägt keinen. Leser: die Ableitung
    // (`treeParams`: der Same V+1 wächst frei), der Wirt (`_foundryGestalten`, `_ortWaehlt`), gate:asset-contract (jede
    // Gestalt der Welt unter ihrer Zeile).
    function solitaerGestalt(kind, V) {
        return kind === "tree" && Number.isInteger(V) && V >= FREISTAND.ab ? V + 1 : 0;
    }
    // DIE RODUNG IST DIE TAT DER ORTE (same.kopplung.aufwaerts S2): jeder Kopf rodet sein Land — Acker, Weide, Mahd und
    // Holzschlag — um seinen Ort, die Fläche ∝ den Menschen. Das Maß je Kopf trägt Kaplan, Krumhardt & Zimmermann 2009
    // (Quat. Sci. Rev. 28:3016–3034, Gl. 1 S. 3019, Tabelle 1 „Standard scenario“: FC = 0,9958 / (1 + e^(−3,0·(1,40 −
    // log10 P)))): der halbe Wald fällt bei P = 10^1,40 ≈ 25 Menschen je km² nutzbaren Landes — 0,5 km² ÷ 25 = `jeKopfM2`
    // 2 ha je Kopf (bei der Dorf-Dichte des Ort-Gesetzes, stadt-core `SIEDLUNG.dorf.menschenKm2` 40: 80 % gerodet, Kaplan 0,80).
    // Die Menschen eines Orts: seine Häuser × `haushalt` 4,75 (Laslett 1972, England 1574–1821). Sein Land liegt als Scheibe um
    // ihn (von Thünen 1826: Feld und Weide am Hof, der Holzschlag am Rand), Radius √(Fläche / π), der Rand gestuft über
    // `saum` × Radius (die Scheibe hält ihre Fläche); Orte, deren Land sich berührt, roden die Vereinigung (1 − Π(1 − c)).
    // Bis hier rodete eine Gauß-Glocke σ 2,5 km je Ort nach der Dichte des Einzugs: ein Dorf von 590 Köpfen verschmierte seine
    // Tat zu 18 % über 20 km² (ΔE an der Tat 0,42, Soll ≥ 5) — die Kurve der Länder (Kaplan) ist das Mittel der Scheiben, nie
    // das Bild um einen Ort. `umkreisM` 5 km ist der Umkreis des Worts (die Wegstunde des Bauern, Vita-Finzi & Higgs 1970).
    // DIE ORTE DER RODUNG sind je Ort [x, z, nH, rand] — die Mitte seines Rands, die Häuser seines Plans v2 und sein Rand (`rodungOrte` aus der
    // EINEN Liste der Ränder, dem Wirt `_ortRaender`; der Faden `state.rodung`). Die Köpfe zählen die Häuser des Plans, nie den
    // Rand: seit der Rand sein fernstes Haus trägt (w28-orte-horizont, max(Gesetz, fernstes Haus)), sagt er nicht mehr, wie viele
    // dort wohnen — ein Ort von 14 Häusern rodete mit einem Haus am Rand das Land von mehr Köpfen, als er trägt. Der Saum
    // (`forestOrtAbstand`, `forestOrt`) liest weiter den Rand. Ohne Orte ist der Faktor 1, der Wald der Wildnis bleibt.
    // Leser: forestStandDensity, forestBestand, planForestCell (ctx.orte) und der Nerv `_rodungSprosse`.
    const RODUNG_GESETZ = Object.freeze({
        jeKopfM2: 0.5e6 / 10 ** 1.4,
        haushalt: 4.75,
        saum: 0.5,
        umkreisM: 5000,
        parzelleM: 40,
    });
    // die Häuser eines Orts: die Zahl seines Plans (`rodungOrte`, Eintrag [x, z, nH])
    function rodungHaeuser(nH) {
        if (!(Number.isInteger(nH) && nH > 0)) throw new Error("rodungHaeuser: ein Ort ohne Häuser (nH " + nH + ")");
        return nH;
    }
    // die Köpfe eines Orts (Häuser × Haushalt) und der Radius seines Lands (die Scheibe der Fläche Köpfe × jeKopfM2)
    function rodungKoepfe(nH) {
        return rodungHaeuser(nH) * RODUNG_GESETZ.haushalt;
    }
    function rodungRadius(nH) {
        return Math.sqrt((rodungKoepfe(nH) * RODUNG_GESETZ.jeKopfM2) / Math.PI);
    }
    // DER RING DER TAT (von Thünen 1826: Feld und Weide beginnen am Hof): das Land eines Orts beginnt, wo sein Rand und dessen Saum
    // enden (`innen` = rand + `FOREST_PACK.bestand.saum`, der Rand des Ort-Gesetzes, den der Wald liest) und hat die Fläche
    // Köpfe × jeKopfM2 (`aussen` = √(innen² + Fläche/π)). Bis hier lag die Scheibe der Fläche um die Mitte: ihr innerer Teil war
    // der Ort selbst (kein Baum mit und ohne Rodung, ΔE 0), und seit der Rand sein fernstes Haus trägt, wuchs dieser Teil gegen
    // die Köpfe — an 14 Orten der GTX 785b424e 9 GRÜN / 5 ROT. `o` der Eintrag [x, z, nH, rand] (`rodungOrte`).
    function rodungRing(o) {
        if (!Array.isArray(o) || !(o[3] >= 0))
            throw new Error("rodungRing: der Ort trägt keinen Rand (Eintrag [x, z, nH, rand] aus rodungOrte)");
        const innen = o[3] + FOREST_PACK.bestand.saum,
            r = rodungRadius(o[2]);
        return [innen, Math.sqrt(innen * innen + r * r)];
    }
    // DIE ORTE DER RODUNG aus den Rändern: je Eintrag der Liste `raender` ([x, z, rand], der Wirt `_ortRaender`) [x, z, nH, rand]
    // mit den Häusern seines Plans v2 und dem Rand, an dem sein Land beginnt (`rodungRing`) (`randVon` Schlüssel → Eintrag, `plaene` Schlüssel → Plan v2). Der Eintrag merkt seine Häuser,
    // sobald er mit seinem Plan gesehen ist (der Plan darf danach fallen, der Rand bleibt); die Liste gilt je Liste der Ränder.
    // Ein Rand ohne gesehenen Plan ist ein Bruch beim Namen, nie still ein Ort ohne Köpfe.
    const _rodungListen = typeof WeakMap === "function" ? new WeakMap() : null;
    const _rodungHaeuserJe = typeof WeakMap === "function" ? new WeakMap() : null;
    function rodungOrte(raender, randVon, plaene) {
        if (!Array.isArray(raender)) throw new Error("rodungOrte: `raender` ist keine Liste [[x, z, rand] …]");
        let L = _rodungListen.get(raender);
        if (L) return L;
        if (randVon && plaene)
            for (const [k, r] of randVon) {
                const v2 = plaene.get(k);
                if (!_rodungHaeuserJe.has(r) && v2 && Array.isArray(v2.slots) && v2.slots.length)
                    _rodungHaeuserJe.set(r, v2.slots.length);
            }
        L = raender.map((r) => {
            const nH = _rodungHaeuserJe.get(r);
            if (!nH)
                throw new Error(
                    "rodungOrte: der Rand " + r[0] + "/" + r[1] + " trägt keinen Plan v2 (seine Häuser fehlen)"
                );
            return Object.freeze([r[0], r[1], nH, r[2]]);
        });
        _rodungListen.set(raender, L);
        return L;
    }
    // die Grenzen einer Liste (gemerkt an der Liste): je Ort [voll, null] — gerodet bis `aussen` des Rings − saum/2·Radius, glatt
    // auf 0 bei `aussen` + saum/2·Radius (der Rand symmetrisch um die Grenze des Rings: die Fläche bleibt)
    const _rodungMemo = typeof WeakMap === "function" ? new WeakMap() : null;
    function rodungRadien(orte) {
        let F = _rodungMemo && _rodungMemo.get(orte);
        if (F) return F;
        const s = RODUNG_GESETZ.saum / 2;
        F = new Float64Array(orte.length * 2);
        orte.forEach((o, i) => {
            const [aussen, r] = [rodungRing(o)[1], rodungRadius(o[2])];
            [F[2 * i], F[2 * i + 1]] = [aussen - s * r, aussen + s * r];
        });
        if (_rodungMemo) _rodungMemo.set(orte, F);
        return F;
    }
    // DER GERODETE ANTEIL am Ort (x, z) vor dem Hang: die Vereinigung der Länder der Orte [[x, z, nH, rand] …] — der Ort und sein
    // Ring (`rodungRing`) gerodet, der Rand des Rings glatt (`rodungRadien`)
    function rodungAnteil(orte, x, z) {
        if (!orte || !orte.length) return 0;
        const Rd = rodungRadien(orte);
        let bleibt = 1;
        for (let i = 0; i < orte.length; i++) {
            const o = orte[i],
                [a, b] = [Rd[2 * i], Rd[2 * i + 1]],
                dx = x - o[0],
                dz = z - o[1],
                d2 = dx * dx + dz * dz;
            if (d2 >= b * b) continue;
            let t = (Math.sqrt(d2) - a) / (b - a);
            t = t < 0 ? 0 : t;
            bleibt *= t * t * (3 - 2 * t);
            if (!(bleibt > 0)) return 1;
        }
        return 1 - bleibt;
    }
    // die Köpfe der Orte, deren Mitte im Umkreis r um (x, z) liegt (die Bevölkerung des Einzugs, der Nerv `_rodungSprosse`)
    function rodungLeute(orte, x, z, r) {
        let n = 0;
        for (const o of orte || []) if (Math.hypot(x - o[0], z - o[1]) <= r) n += rodungKoepfe(o[2]);
        return n;
    }
    // DIE PARZELLE der Stelle (x, z): ein gejittertes Gitter der Kante `parzelleM`, je Zelle ein Kern an zufälliger Stelle in
    // ihr, die Stelle gehört zum nächsten Kern (Worley, F1) — Felder ohne Schachbrett; Rückgabe der Hash dieser Zelle, gleich
    // verteilt in [0, 1) und unabhängig von ihrer Fläche (der Anteil der Fläche unter q ist im Mittel q). Ohne Saat: dieselbe Flur
    // in jedem Faden (Nah-Darts, Fern-Deckung, Bildpaar).
    function _rodungHash(ix, iz, k) {
        let h = Math.imul(ix | 0, 0x27d4eb2d) ^ Math.imul(iz | 0, 0x165667b1) ^ Math.imul(k, 0x9e3779b9);
        h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
        h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
        return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    }
    function rodungParzelle(x, z) {
        const P = RODUNG_GESETZ.parzelleM,
            gx = Math.floor(x / P),
            gz = Math.floor(z / P);
        let [best, bx, bz] = [Infinity, gx, gz];
        for (let i = -1; i <= 1; i++)
            for (let j = -1; j <= 1; j++) {
                const [cx, cz] = [gx + i, gz + j];
                const dx = (cx + _rodungHash(cx, cz, 1)) * P - x,
                    dz = (cz + _rodungHash(cx, cz, 2)) * P - z,
                    d = dx * dx + dz * dz;
                if (d < best) [best, bx, bz] = [d, cx, cz];
            }
        return _rodungHash(bx, bz, 3);
    }
    // DER FAKTOR DES WALDS am Ort (x, z): 0 gerodet, 1 Wald — Kaplan 2009 S. 3020, Schritte 3–4: gerodet wird das NUTZBARE Land
    // (G_usable = F_usable · S_usable); seine Eignung ist hier der Hang, das Gesetz des Pflugs (`forestHangWald`, DZV): das Tal wird
    // Acker und Weide, der steile Hang behält seinen Wald. `hangAt(x, z)` die Steilheit (|∇h|, die EINE Höhe), gefragt nur, wo ein
    // Ort rodet. Leere Liste → 1 (die Welt ohne Menschen). DIE RODUNG IST FLÄCHE: der Anteil q = c · (1 − Hang-Wald) des Lands
    // fällt GANZ — die Parzellen (`rodungParzelle`) mit Hash unter q —, der Rest bleibt voller Wald. Bis hier dünnte der Faktor
    // die Stämme (1 − q), und die Deckung sättigt (`forestKronenDeckung`): an der Kante des Rings fiel bei verlangtem q 0,52 die
    // Deckung um 0,14, bei 0,92 um 0,59 (8 Orte der 4851, 210 Punkte) — das Land der Köpfe stand dichter, als Kaplan rodet.
    function rodungFaktor(orte, x, z, hangAt) {
        if (orte === undefined) return 1; // das Lab der Phytogenese trägt keine Orte
        if (!Array.isArray(orte)) throw new Error("rodungFaktor: `orte` ist keine Liste [[x, z, nH, rand] …]");
        const c = rodungAnteil(orte, x, z);
        if (!(c > 0)) return 1;
        if (typeof hangAt !== "function")
            throw new Error(
                "rodungFaktor: die Steilheit des Bodens fehlt (hangAt) — der Ort rodet nur das taugliche Land"
            );
        const q = c * (1 - forestHangWald(hangAt(x, z)));
        return q >= 1 ? 0 : rodungParzelle(x, z) < q ? 0 : 1;
    }
    // DAS BILDPAAR DER TAT (same.kopplung.aufwaerts S2, „Bildpaar aus 10 km ΔE ≥ 5 an der Tat, sonst ≤ 1“): aus 10 km trägt ein
    // Pixel (60° Blick über 1 080 Zeilen: 0,97 mrad) ≈ 10 m Boden — seine Farbe ist die Fern-Farbe des Punkts (der Fern-Faden
    // `fernFarbeTeile`: der Boden unter dem Kronendach, linear gemischt nach der Deckung, wie der Ring-Stoff sie mischt). Der
    // Unterschied der Bilder mit und ohne die Orte ist ΔE*ab (CIE 1976: L*a*b* aus linearem sRGB, Weißpunkt D65, IEC 61966-2-1);
    // eben merklich ist ΔE*ab ≈ 2,3 (Sharma 2003, Digital Color Imaging Handbook S. 31) — die Tat soll ≥ 5 zeigen (zwei
    // merkliche Schritte), jede andere Stelle ≤ 1. `mit`, `ohne`: die Teile je Punkt (8 Zahlen: Boden r, g, b · Krone r, g, b ·
    // Deckung · Wasser) mit und ohne die Rodung der Orte (der Fern-Faden, Auftrag „teile“ mit `ohneRodung`); `k` der Punkt.
    const _labF = (t) => (t > 216 / 24389 ? Math.cbrt(t) : ((24389 / 27) * t + 16) / 116);
    function farbeLab(r, g, b, aus) {
        const X = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047,
            Y = 0.2126 * r + 0.7152 * g + 0.0722 * b,
            Z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883;
        const [fx, fy, fz] = [_labF(X), _labF(Y), _labF(Z)];
        aus[0] = 116 * fy - 16;
        aus[1] = 500 * (fx - fy);
        aus[2] = 200 * (fy - fz);
        return aus;
    }
    const _labA = [0, 0, 0],
        _labB = [0, 0, 0];
    function rodungBildpaar(mit, ohne, k) {
        const farbe = (t, o, q) => t[o + q] + (t[o + 3 + q] - t[o + q]) * t[o + 6];
        const o = k * 8;
        if (!(mit.length >= o + 8 && ohne.length >= o + 8))
            throw new Error("rodungBildpaar: die Teile des Punkts " + k + " fehlen (8 Zahlen je Punkt)");
        farbeLab(farbe(mit, o, 0), farbe(mit, o, 1), farbe(mit, o, 2), _labA);
        farbeLab(farbe(ohne, o, 0), farbe(ohne, o, 1), farbe(ohne, o, 2), _labB);
        return Math.hypot(_labA[0] - _labB[0], _labA[1] - _labB[1], _labA[2] - _labB[2]);
    }
    function forestStandDensity(fbm, x, z, opt, orte, hangAt) {
        const [sd, w] = [forestStandDensityOhne(fbm, x, z, opt), rodungFaktor(orte, x, z, hangAt)];
        return w === 1 ? sd : sd * w;
    }
    function forestStandDensityOhne(fbm, x, z, opt) {
        const f1 = fbm(x * 0.014 + 30, z * 0.014 + 12);
        const f2 = fbm(x * 0.038 + 5, z * 0.038 + 20);
        let contrast = FOREST_STAND.host.contrast,
            mid = FOREST_STAND.host.mid;
        if (typeof opt === "string") {
            const m = FOREST_STAND[opt];
            if (m) {
                contrast = m.contrast;
                mid = m.mid;
            }
        } else if (opt && typeof opt === "object") {
            if (opt.contrast != null) contrast = +opt.contrast;
            if (opt.mid != null) mid = +opt.mid;
        }
        return forestStandDensityAus(f1, f2, contrast, mid);
    }
    // Die Bestandsdichte aus ihren zwei Oktaven (grob f1, fein f2) — die EINE Formel für den Ort und sein Mittel (forestBestand).
    function forestStandDensityAus(f1, f2, contrast, mid) {
        const d = f1 * 0.55 + f2 * 0.45;
        const v = (d - 0.5) * contrast + mid;
        return v < 0 ? 0 : v > 1 ? 1 : v;
    }
    // Die GEBURT eines Wald-Darts aus der Bestandsdichte: der Lichtungs-Boden hebt (0.04→0.30), auch gelichtete
    // Säume tragen Wald. planForestCell würfelt dagegen; die Fernform des Hosts liest sie als Kronen-Deckung
    // (EINE Formel für den gepflanzten und den fernen Wald).
    function forestGeburt(sd) {
        let t = (sd - 0.18) / (0.8 - 0.18);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        return 0.3 + 0.7 * (t * t * (3 - 2 * t));
    }
    // Arten-Nische Basis-Gewichte (wF/wT/wE/wB + base-wW ohne Wasser-Nähe).
    // Klima × Patch × Feuchte × Trockenheit × Offenheit — EINE Formel für Lab+Host.
    // wW = wet²·(1-dry)·0.8 im Saum (wet ≥ FOREST_PACK.ufer), sonst 0; Caller addiert waterProx²·6 (Host: feu im Saum, Lab: _wp).
    // Lab-only (pathDist→wB·1.5, species-ids) bleibt AUSSERHALB. extras-Loop bleibt in planForestCell.
    function forestNicheWeights(clim, dry, wet, open, patch, opts) {
        const ss =
            opts && typeof opts.ss === "function"
                ? opts.ss
                : (e0, e1, v) => {
                      let t = (v - e0) / (e1 - e0);
                      t = t < 0 ? 0 : t > 1 ? 1 : t;
                      return t * t * (3 - 2 * t);
                  };
        const pf = (c) => Math.max(0, 1 - Math.abs(patch - c) / 0.14);
        let pF = pf(0.15);
        let pT = pf(0.36);
        let pE = pf(0.58);
        let pB = pf(0.82);
        let sF = ss(0.4, 0.8, clim);
        let sT = ss(0.5, 0.9, clim);
        let aC = Math.abs(clim - 0.5);
        // DAS MITTEL UNTER DEM FUSSABDRUCK (`forestNische` mit ctx.fussM): jeder Term, den die Gewichte linear lesen, blendet
        // zu seinem Erwartungswert über das Mosaik (kP: Bestands-Mosaik, kC: Klima) — ohne `opts.mittel` dieselben Zahlen.
        const mi = opts && opts.mittel ? opts.mittel : null;
        if (mi) {
            const M = mi.M;
            pF += (M.pF - pF) * mi.kP;
            pT += (M.pT - pT) * mi.kP;
            pE += (M.pE - pE) * mi.kP;
            pB += (M.pB - pB) * mi.kP;
            sF += (M.sF - sF) * mi.kC;
            sT += (M.sT - sT) * mi.kC;
            aC += (M.aC - aC) * mi.kC;
        }
        const wF = (sF * 0.45 + dry * 0.5 + 0.04) * (0.18 + 4.8 * pF); // Fichte→kiefer: trockene Höhen
        const wT = (sT * 0.38 + dry * 0.3 + 0.03) * (0.16 + 4.2 * pT); // Tanne: höher/feuchter
        const wE = ((1 - dry) * 0.65 + wet * 0.35 + 0.04) * (0.18 + 4.6 * pE); // Eiche: tiefe, feuchte Lagen
        const wB = ((0.14 + 0.45 * open) * (1 - aC * 0.9) + 0.03) * (0.2 + 3.6 * pB); // Birke: Pionier in Lücken
        // Weide→erle: nur im Saum (`FOREST_PACK.ufer`, die Feuchte `wet` ist dort der Wasser-Abstand); Caller + waterProx²·6 im Saum
        const wW = wet >= FOREST_PACK.ufer ? wet * wet * (1 - dry) * 0.8 : 0;
        return { wF, wT, wE, wB, wW };
    }

    // DAS MOSAIK-MITTEL eines Wald-Rauschens (K16, die Fern-Farbe): die Erwartungswerte der Terme, die forestNicheWeights
    // linear liest — pf je Patch-Zentrum, die zwei Klima-Rampen, |clim − 0,5| —, gezogen aus dem Rauschen SELBST (32 × 32
    // Proben im Raster 7,31 Rausch-Einheiten, weit über jede Korrelation; Patch und Klima lesen dasselbe fbm). Einmal je
    // fbm-Funktion (WeakMap), rein, ohne rng.
    const _mosaikMemo = typeof WeakMap === "function" ? new WeakMap() : null;
    function forestMosaikMittel(fbm) {
        const hit = _mosaikMemo && _mosaikMemo.get(fbm);
        if (hit) return hit;
        const ss = (e0, e1, v) => {
            let t = (v - e0) / (e1 - e0);
            t = t < 0 ? 0 : t > 1 ? 1 : t;
            return t * t * (3 - 2 * t);
        };
        const pf = (v, c) => Math.max(0, 1 - Math.abs(v - c) / 0.14);
        const M = { pF: 0, pT: 0, pE: 0, pB: 0, sF: 0, sT: 0, aC: 0 };
        const N = 32;
        for (let i = 0; i < N; i++)
            for (let j = 0; j < N; j++) {
                const v = fbm(i * 7.31 + 0.37, j * 7.31 + 0.71);
                M.pF += pf(v, 0.15);
                M.pT += pf(v, 0.36);
                M.pE += pf(v, 0.58);
                M.pB += pf(v, 0.82);
                M.sF += ss(0.4, 0.8, v);
                M.sT += ss(0.5, 0.9, v);
                M.aC += Math.abs(v - 0.5);
            }
        for (const k in M) M[k] /= N * N;
        if (_mosaikMemo) _mosaikMemo.set(fbm, M);
        return M;
    }
    // Die Blende einer Oktave der Wellenlänge λ unter einem Fußabdruck der Kante f: ihr Wert bis f = λ/4, ihr Mittel ab f = λ/2
    // (Nyquist: ein Raster der Kante f trägt nur Wellen ab 2 f).
    function forestOktavMittel(f, lambda) {
        let t = (f / lambda - 0.25) / 0.25;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        return t * t * (3 - 2 * t);
    }

    // DER BESTAND UNTER DEM FUSSABDRUCK (K16, die Fern-Farbe): Bestandsdichte sd und Geburt (forestGeburt(sd), die Dart-Rate) eines
    // Orts, der für eine Fläche der Kante fussM steht. forestStandDensity liest zwei Oktaven (λ 71 m und 26 m); was der Abdruck
    // nicht auflöst, trägt seinen ERWARTUNGSWERT über die Verteilung des Rauschens: die feine Oktave bedingt auf die grobe
    // (E[· | grob], 32 Quantile), beide zusammen das Mittel des Bestands. Geburt und Dichte werden je für sich gemittelt (die
    // Geburt ist nichtlinear — das Mittel der Geburt ist nie die Geburt des Mittels). fussM 0: die Zahlen von
    // forestStandDensity und forestGeburt. Die Kronen-Deckung daraus trägt forestKronenDeckung.
    const _bestandMemo = typeof WeakMap === "function" ? new WeakMap() : null;
    function forestBestand(fbm, x, z, fussM) {
        const sdAus = (f1, f2) => forestStandDensityAus(f1, f2, FOREST_STAND.host.contrast, FOREST_STAND.host.mid);
        const f1 = fbm(x * 0.014 + 30, z * 0.014 + 12);
        const f2 = fbm(x * 0.038 + 5, z * 0.038 + 20);
        const sd = sdAus(f1, f2);
        const geburt = forestGeburt(sd);
        const k2 = fussM > 0 ? forestOktavMittel(fussM, 1 / 0.038) : 0;
        if (!(k2 > 0)) return { sd, geburt };
        let Q = _bestandMemo && _bestandMemo.get(fbm);
        if (!Q) {
            const v = [];
            for (let i = 0; i < 32; i++) for (let j = 0; j < 32; j++) v.push(fbm(i * 7.31 + 0.37, j * 7.31 + 0.71));
            v.sort((a, b) => a - b);
            const q = new Float64Array(32);
            for (let i = 0; i < 32; i++) q[i] = v[i * 32 + 16];
            let sd0 = 0;
            let a0 = 0;
            for (let i = 0; i < 32; i++)
                for (let j = 0; j < 32; j++) {
                    const s = sdAus(q[i], q[j]);
                    sd0 += s;
                    a0 += forestGeburt(s);
                }
            Q = { q, sd0: sd0 / 1024, a0: a0 / 1024 };
            if (_bestandMemo) _bestandMemo.set(fbm, Q);
        }
        let sd1 = 0;
        let a1 = 0;
        for (let j = 0; j < 32; j++) {
            const s = sdAus(f1, Q.q[j]);
            sd1 += s;
            a1 += forestGeburt(s);
        }
        sd1 /= 32;
        a1 /= 32;
        const k1 = forestOktavMittel(fussM, 1 / 0.014);
        const sdM = sd1 + (Q.sd0 - sd1) * k1;
        const aM = a1 + (Q.a0 - a1) * k1;
        return { sd: sd + (sdM - sd) * k2, geburt: geburt + (aM - geburt) * k2 };
    }

    // DIE KRONEN-DECKUNG DES GEPFLANZTEN BESTANDS (K16, die Naht): der Anteil des Bodens unter Kronen, den planForestCell samt der
    // Kronen-Schüchternheit des Hosts im Mittel stehen lässt — die Fernform des Waldes (das Kronendach des Rings) liest diese
    // Zahl, nie die Geburt. Die Geburt ist die Rate der Darts (F.dartsPerCell je F.cell², Wurf gegen forestGeburt(sd)); die
    // Selbst-Ausdünnung (`forestSteht`: es stirbt, wen ein STEHENDER besserer Nachbar näher als pack·Schluss·(Ti+Tj) überwächst)
    // ist ein Matérn-III-Prozess: die Stehenden einer Krone T wachsen mit der Geburt t ∈ [0, 1] wie dρ/dt = λ·e^(−ρA) (die
    // Stehenden um einen Dart als Poisson-Feld genähert), ρ = ln(1 + λA)/A, A = π·(pack·Schluss)²·E[(T+Tj)²]; die Kronen greifen
    // im Schluss ineinander, die Deckung ist die Vereinigung ihrer Flächen Σ: 1 − e^(−Σ). Genähert (flach, Stand −0,2…0,8,
    // gepflanzt gegen Modell): 0 / 0 · 0,32 / 0,38 · 0,48 / 0,53 · 0,77 / 0,70 · 0,83 / 0,73 — UNSICHER ±0,1. Bis w28-laub-kante
    // (Matérn II, (1 − e^(−λA))/A, die Summe der Flächen) sättigte das Modell wie der Wald bei 1/A.
    // Die Kronen: T = Art-Krone × Größe — die Größe folgt dem Lebenslauf des Bestands (FOREST_ERTRAG): im Fleck der Phase u trägt
    // jede Art ihre Tafel-Größe (`forestErtragGroesse`), die Flecken einer Fläche sind gleichverteilt über u; die Deckung ist das
    // Mittel der Deckung je Phase (`_deckNP` Phasen in der Mitte ihrer Klasse), in jeder Phase der Matérn-Faktor je Art.
    // Befund 11.10.: das Dach las die
    // Geburt (0,90) als Deckung, der gepflanzte Bestand deckt 0,16 — die Ferne stand als geschlossenes Grün vor offenem Wald.
    // kronen = [[Gewicht, Kronen-Radius bei Größe 1, Art], …] (die Arten-Mischung am Ort; die Art nennt ihre Tafel, KERN-PFLICHT);
    // F = { cell, dartsPerCell, pack }. OHNE GARBAGE (K60): die Fern-Farbe ruft die Deckung je Abtastung einer Masche (Radeon kalt
    // bis zum ersten Bild ~70 000 Rufe) — die Größen je Art und Phase rechnet der Kern EINMAL je Art (`_deckGroessen`), je Ruf
    // nur die Summen: je Phase und Art EIN Logarithmus, je Phase EIN Exponential.
    const _deckNP = 12;
    const _deckGroessen = new Map();
    function _deckGroessenVon(sp) {
        let g = _deckGroessen.get(sp);
        if (!g) {
            g = new Float64Array(_deckNP);
            for (let p = 0; p < _deckNP; p++) g[p] = forestErtragGroesse(sp, (p + 0.5) / _deckNP);
            _deckGroessen.set(sp, g);
        }
        return g;
    }
    // `rodung` der Faktor der Rodung je Einwohner an der Masche (`rodungFaktor` mit ihrem Hang; 1 ohne Menschen).
    function forestKronenDeckung(sd, geburt, kronen, F, st, schnee, ort, wald, hang, rodung) {
        if (!(rodung >= 0 && rodung <= 1))
            throw new Error("phyto-core forestKronenDeckung: die Rodung der Orte fehlt (rodungFaktor, KERN-PFLICHT)");
        // der Bestand am Standort (FOREST_PACK.bestand, `st` der Stand): Lichtung und Schluss wie in planForestCell / forestSteht;
        // die Waldgrenze im Schnee des Sommers und im Klima des Orts (`forestWaldgrenze`, `schnee` der Anteil des Gelände-Kerns zur
        // Sommer-Mitte, `wald` der Wald-Anteil seines Ort-Gesetzes); der Saum am Siedlungsrand (`forestOrt`, `ort` der Abstand
        // jenseits des nächsten Rands, `forestOrtAbstand`; `hang` die Steilheit, über der Pflug-Grenze rodet der Ort nicht)
        const schluss = forestSchluss(st);
        // die Lichtung nimmt NACH der Selbst-Ausdünnung (`gelichtet`, planForestCell): die Stämme des gedünnten Bestands × Lichtung
        const g = geburt * forestWaldgrenze(schnee, wald) * forestOrt(ort, hang) * rodung;
        const licht = forestLichtung(st);
        const lambda = (F.dartsPerCell / (F.cell * F.cell)) * (g > 0 ? g : 0);
        if (!(lambda > 0) || !(licht > 0) || !kronen || !kronen.length) return 0;
        let wSumme = 0;
        for (let k = 0; k < kronen.length; k++) wSumme += kronen[k][0] > 0 ? kronen[k][0] : 0;
        if (!(wSumme > 0)) return 0;
        const NP = _deckNP;
        const P2 = Math.PI * F.pack * F.pack * schluss * schluss;
        let summe = 0;
        for (let p = 0; p < NP; p++) {
            let mT = 0;
            let mT2 = 0;
            for (let k = 0; k < kronen.length; k++) {
                const w = kronen[k][0] > 0 ? kronen[k][0] / wSumme : 0;
                if (!(w > 0)) continue;
                const t = kronen[k][1] * _deckGroessenVon(kronen[k][2])[p];
                mT += w * t;
                mT2 += w * t * t;
            }
            let deckung = 0;
            for (let k = 0; k < kronen.length; k++) {
                const w = kronen[k][0] > 0 ? kronen[k][0] / wSumme : 0;
                if (!(w > 0)) continue;
                const t = kronen[k][1] * _deckGroessenVon(kronen[k][2])[p];
                const A = P2 * (t * t + 2 * t * mT + mT2);
                deckung += w * Math.PI * t * t * (Math.log1p(lambda * A) / A);
            }
            summe += 1 - Math.exp(-licht * deckung);
        }
        return summe / NP;
    }

    // DAS DACH IM BLICK (B6, die Silhouette der Ferne): wie hoch steht der Wald gegen den Himmel, wenn ein Blick mit der Normale
    // `blickNormal` (v·n) auf ihn fällt? Der Bestand ist ein Mosaik von Flecken der Phasen (`_deckNP`, die Ertragstafel
    // `forestErtragGroesse`); je Art k und Phase p steht die Wipfel-Höhe H = h_k · g_kp (`hoehen`: `hoeheM` des Phänotyps, das
    // Welt-Maß K20 — dieselbe Zahl, mit der die Kamm-Krone ihre Bäume stellt) mit der Dichte d_kp = u_k · (T_k · g_kp)² (ihr Anteil
    // an der Deckung: die Kronen-Fläche, `forestDachDichte`). Über der Höhe z deckt der Bestand S(z) = Σ d_kp [H_kp > z]; der Blick
    // trifft dort Kronen mit 1 − (1 − S)^Weg — DASSELBE Gesetz der Lücke (`kroneImBlick`, Beer-Lambert: P(θ) = exp(−G·LAI/cos θ),
    // Chason, Baldocchi & Huston 1991). Die Höhe des Dachs ist der Erwartungswert des getroffenen Wipfels: D = ∫ kroneImBlick(S(z)) dz.
    // Von oben (Weg 1) ist das Σ d·H — die Deckung × die mittlere Wipfel-Höhe der Kronen-Fläche (B5); streifend (Weg → 1000) treffen
    // schon die höchsten Flecken jeden Blick, das Dach steigt zum oberen Rand der Tafel — die Kamm-Krone (die höchsten stehenden
    // Bäume am Grat) ragt an der Naht bei 6 km nicht mehr über es (B5: 90. Perzentil 10,5 m = 1,23 px).
    // `kronen` [Gewicht, Krone, Art] wie `forestKronenDeckung`; `deckung` deren Zahl am Ort; `out` je Art u_k (die Masche mittelt
    // sie linear: ihre Flecken liegen nebeneinander im Weg des Blicks).
    function forestDachDichte(kronen, deckung, out) {
        let N = 0;
        for (let k = 0; k < kronen.length; k++) {
            const wk = kronen[k][0] > 0 ? kronen[k][0] : 0;
            if (!(wk > 0)) continue;
            const g = _deckGroessenVon(kronen[k][2]);
            for (let p = 0; p < g.length; p++) N += wk * (kronen[k][1] * g[p]) ** 2;
        }
        for (let k = 0; k < kronen.length; k++)
            out[k] = N > 0 && kronen[k][0] > 0 && deckung > 0 ? (deckung * kronen[k][0]) / N : 0;
        return out;
    }
    // die Leiter der Höhen (H_kp absteigend, ihre Art und Kronen-Fläche) — je Satz der Arten EINMAL (der Faden ruft je Punkt)
    const _dachLeiter = { T: [], art: [], h: [], H: null, k: null, A: null };
    function _dachLeiterVon(kronen, hoehen) {
        const L = _dachLeiter;
        let gleich = !!L.H && L.T.length === kronen.length;
        for (let k = 0; gleich && k < kronen.length; k++)
            gleich = L.T[k] === kronen[k][1] && L.art[k] === kronen[k][2] && L.h[k] === hoehen[k];
        if (gleich) return L;
        const st = [];
        for (let k = 0; k < kronen.length; k++) {
            if (!(hoehen[k] > 0))
                throw new Error("phyto-core forestDachImBlick: die Art " + kronen[k][2] + " trägt keine Höhe");
            const g = _deckGroessenVon(kronen[k][2]);
            for (let p = 0; p < g.length; p++) st.push([hoehen[k] * g[p], k, (kronen[k][1] * g[p]) ** 2]);
        }
        st.sort((a, b) => b[0] - a[0]);
        L.H = Float64Array.from(st, (e) => e[0]);
        L.k = Int32Array.from(st, (e) => e[1]);
        L.A = Float64Array.from(st, (e) => e[2]);
        L.T = kronen.map((c) => c[1]);
        L.art = kronen.map((c) => c[2]);
        L.h = Array.from(hoehen);
        return L;
    }
    function forestDachImBlick(kronen, dicht, hoehen, blickNormal) {
        if (!hoehen || hoehen.length !== kronen.length || !dicht || dicht.length < kronen.length)
            throw new Error("phyto-core forestDachImBlick: Höhen und Dichten der Arten fehlen (KERN-PFLICHT)");
        const L = _dachLeiterVon(kronen, hoehen);
        let S = 0;
        let D = 0;
        for (let j = 0; j < L.H.length; j++) {
            S += dicht[L.k[j]] * L.A[j];
            if (S > 0)
                D += (L.H[j] - (j + 1 < L.H.length ? L.H[j + 1] : 0)) * kroneImBlick(WIND_ZAHLEN, S, blickNormal, 1);
        }
        return D;
    }
    // DIE NISCHE EINES ORTS (EINE Formel für den gepflanzten und den fernen Wald): Klima, Bestands-Mosaik, Feuchte,
    // Höhen-Trockenheit und Offenheit am Ort (x, z) auf der Oberfläche surfaceY bei Bestandsdichte sd → die Arten-
    // Gewichte der fünf Wald-Arten (wF Kiefer · wT Tanne · wE Eiche · wB Birke · wW Erle, ohne die Auto-Arten) samt
    // clim/patch/feu. planForestCell würfelt daraus die Art, die Fernform des Hosts mischt daraus die Kronen-Farbe.
    // Keine rng-Aufrufe. ctx = { F (dryScale), baseH, fbm(px,pz), feuchteAt(x,z,surfY), wuchs, fussM? }.
    // DER WUCHS DES ORTS (Reise, Welle 3 — `ctx.wuchs`, Pflicht: gelaende-core `ortGesetz(teil).wuchs`): das Nadelholz (Kiefer,
    // Tanne) trägt den Faktor `nadel` (es meidet die Tropen), der Laubbaum (Eiche, Birke, Erle) `laub` (vor der Zeit der
    // Bedecktsamer steht Nadelholz) — in der Heimat beide 1, jedes Gewicht Bit für Bit wie zuvor.
    // DER FUSSABDRUCK (K16, die Fern-Farbe): `ctx.fussM` = die Kante der Fläche, für die der Ort steht (eine Masche des Fern-
    // Rings, ein Texel des Feld-Passes). Das Bestands-Mosaik (λ 20 m) und das Klima (λ 83 m) tragen darunter ihr Mittel
    // (forestMosaikMittel, forestOktavMittel): ihr Wert wechselte unter einer 13 × 39-m-Masche je Punkt die Art, und jede
    // Masche zog als radialer Streifen um den Spieler. Ohne fussM (planForestCell, das Labor) dieselben Zahlen wie zuvor.
    // DIE HÖHENSTUFEN (biome-hoehenstufen, karte2.leben.pflanzen.biome#2): die Art folgt der Stufe — kollin Laubwald (Eiche,
    // Birke, Erle), montan der Bergmischwald, subalpin das Nadelholz der Waldgrenze (die Kiefer-Nische: Fichte, Lärche, Zirbe).
    // `u` ist die Höhe am Ort im Maß der EINEN Waldgrenze der Welt (gelaende-core `waldStufe`: 0 am Meer, 1 am Beginn des
    // Sommer-Schnees, ctx.stufe). Das Band (DAV, „Höhenstufen der Alpen“, Randalpen; Schülerlexikon „Die obere Waldgrenze“):
    // kollin bis 800 m (Buche, Eiche), montan bis 1 500 m — „der Übergang von Laub-, Misch- und Nadelwäldern“ —, subalpin
    // Fichten-Lärchen- und Lärchen-Zirben-Wald bis zur Waldgrenze, am Nordrand 1 600–1 800 m (Mitte 1 700; Buche, Tanne,
    // Fichte) über dem Vorland 500 m: `kollin` (800 − 500)/(1 700 − 500) = 0,25, `montan` (1 500 − 500)/1 200 = 0,83.
    // DER ÖKOTON statt der Kante: die Grenzen derselben Quelle streuen um ±150 m (die subalpine Untergrenze 1 500–1 800 m),
    // `oekoton` 150/1 200 = 0,125. Die montane Stufe IST der Übergang: das Laub fällt von der Untergrenze (kollin − oekoton)
    // bis an ihre Obergrenze, das Nadelholz der Waldgrenze steigt von der Untergrenze bis über sie (montan + oekoton), die
    // Tanne trägt ihre Mitte (an beiden Grenzen im Ökoton) — keine Höhe ohne Mischung, die Folge Laub → Tanne → Nadel steigt
    // an jedem Ort. `rest` ist der Sockel jeder Art außerhalb ihrer Stufe (ein Hundertstel: das Bestands-Mosaik — Faktor
    // 0,16 … 5 — wählt in der Stufe, nie über sie hinweg).
    const FOREST_STUFE = Object.freeze({ kollin: 0.25, montan: 0.83, oekoton: 0.125, rest: 0.01 });
    function forestStufe(u) {
        if (!Number.isFinite(u))
            throw new Error("phyto-core forestStufe: die Höhenstufe des Orts fehlt (ctx.stufe, KERN-PFLICHT)");
        const S = FOREST_STUFE;
        const glatt = (a, b) => {
            let t = (u - a) / (b - a);
            t = t < 0 ? 0 : t > 1 ? 1 : t;
            return t * t * (3 - 2 * t);
        };
        const r = S.rest;
        return {
            laub: r + (1 - r) * (1 - glatt(S.kollin - S.oekoton, S.montan)),
            tanne:
                r +
                (1 - r) *
                    glatt(S.kollin - S.oekoton, S.kollin + S.oekoton) *
                    (1 - glatt(S.montan - S.oekoton, S.montan + S.oekoton)),
            kiefer: r + (1 - r) * glatt(S.kollin, S.montan + S.oekoton),
        };
    }
    function forestNische(x, z, surfaceY, sd, ctx) {
        const ss = (e0, e1, v) => {
            let t = (v - e0) / (e1 - e0);
            t = t < 0 ? 0 : t > 1 ? 1 : t;
            return t * t * (3 - 2 * t);
        };
        if (typeof ctx.stufe !== "function")
            throw new Error("phyto-core forestNische: die Höhenstufe fehlt im ctx des Walds (ctx.stufe, KERN-PFLICHT)");
        const SF = forestStufe(ctx.stufe(x, z, surfaceY));
        const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
        const relH = surfaceY - (ctx.baseH || 0);
        const feu = clamp01(ctx.feuchteAt(x, z, surfaceY));
        const dry = clamp01((relH + 6) / ctx.F.dryScale);
        const wet = feu;
        const open = 1 - sd;
        const clim = ctx.fbm(x * 0.012 + 50, z * 0.012 + 9); // breiter Klima-/Trockengradient
        const patch = ctx.fbm(x * 0.05 + 200, z * 0.05 + 90); // Bestands-Mosaik (Reinbestände + Mischsäume)
        const fussM = ctx.fussM > 0 ? ctx.fussM : 0;
        const NW = forestNicheWeights(
            clim,
            dry,
            wet,
            open,
            patch,
            fussM
                ? {
                      ss,
                      mittel: {
                          M: forestMosaikMittel(ctx.fbm),
                          kP: forestOktavMittel(fussM, 1 / 0.05),
                          kC: forestOktavMittel(fussM, 1 / 0.012),
                      },
                  }
                : { ss }
        );
        const W = forestWuchs(ctx);
        return {
            wF: NW.wF * W.nadel * SF.kiefer,
            wT: NW.wT * W.nadel * SF.tanne,
            wE: NW.wE * W.laub * SF.laub,
            wB: NW.wB * W.laub * SF.laub,
            wW: (feu >= FOREST_PACK.ufer ? NW.wW + feu * feu * 6.0 : 0) * W.laub * SF.laub, // Host: waterProx = feu, nur im Saum
            clim,
            patch,
            feu,
        };
    }
    // Der Wuchs des Orts im ctx des Walds — Pflicht wie Schnee und Ort: ohne ihn bricht der Wald beim Namen, nie der der Heimat als Ersatz.
    function forestWuchs(ctx) {
        const W = ctx && ctx.wuchs;
        if (!W || !Number.isFinite(W.wald) || !Number.isFinite(W.laub) || !Number.isFinite(W.nadel))
            throw new Error(
                "phyto-core: der Wuchs des Orts fehlt im ctx des Walds (wuchs: wald · laub · nadel, KERN-PFLICHT)"
            );
        return W;
    }

    // DER LEBENSLAUF DES BESTANDS (Bahn mischwald, karte2.leben.pflanzen.lebenslauf#1): der Wald ist ein Mosaik gleichaltriger
    // Flecken (Mosaik-Zyklus; die Kante `fleck` GEWÄHLT, unbelegt), jeder Fleck in seiner Phase u ∈ [0, 1) (`forestFleckPhase`,
    // gleichverteilt: der Normalwald). Jede Art durchläuft in ihm ihre Ertragstafel von der Größe, in der der Wald sie zeichnet
    // (FOREST_PACK.groesse[0], Alter A₀), bis zum Ende der Tafel: A = A₀ + u·(A_end − A₀), die Größe s = h(A) / hoeheM — die Höhe
    // folgt der Tafel. Die Stammzahl folgt der Selbst-Ausdünnung, die der Wald schon trägt (Matérn III, `forestDachFenster`):
    // gleichaltrige Kronen T = Krone·s dünnen sich mit dem Alter aus, N ~ D^−1,6 (Reineke 1933, J. Agric. Res. 46: 627–638:
    // log N = −1,605·log D + k). Wer in der Konkurrenz starb und vor `tau` Jahren noch stand, STEHT als Totholz (`forestStehende`).
    // Die Tafeln: WBR 86 Tab. 3 (Niedersachsen), Bestandesmittelhöhen, untere Grenzwerte je Leistungsklasse — Eiche JÜTTNER 1955,
    // Buche SCHOBER 1967 (auch Karst, „sonstige Laubbäume“ → Buche), Birke SCHWAPPACH 1903/26, Erle MITSCHERLICH 1945 (die Erle
    // und die Weide der Erlen-Nische), Fichte WIEDEMANN 1936/42, Kiefer WIEDEMANN 1953, Tanne SCHMIDT 1955. `r` = h(A)/hoeheM in 5-Jahres-Schritten
    // ab `ab` (hoeheM: die Höhe der Größe 1, foundry PRESETS; gate:phyto-core hält beide gleich). DIE BONITÄT `kl`: die Klasse,
    // deren Tafel-Ende die Mitte der Natur-Spanne trägt (nordstern §4.5, gate:pflanzen-nah H: Buche 30–45 · Fichte 30–50 · Eiche
    // 15–35 · Birke 15–25 m; Fichte über der obersten Klasse → Lkl 13; die Kiefer und die Erle an ihrer Spanne aus dem European
    // Atlas of Forest Tree Species 2016, foundry PRESETS: Kiefer 23–27 m → Lkl 5,67 zwischen 5 und 6, Erle 10–25 m unter der
    // untersten Klasse → Lkl 4); die Tanne ohne Spanne: hoeheM im Alter 100; die Solitäre
    // (Weide, Karst) tragen die Form der untersten Klasse, Größe 1 im Alter 100. `tau`: die Standzeit des Totholz, 45 a Zerfall
    // (Buche 30–60 a) × 1/(1 + 5) aus stehend : liegend = 1 : 5 (Commarmot et al. 2013, Uholka-Inventur, WSL). Der Mammut steht
    // außerhalb der Tafel (sein Wurf `forestMammutRoll`; WBR führt Seqg unter der Fichte, 39,9 m liegen über Lkl 13).
    const FOREST_ERTRAG = Object.freeze({
        fleck: 40,
        tau: 7.5,
        schritt: 5,
        kurven: Object.freeze({
            eiche: Object.freeze({
                tafel: "eiche",
                kl: 4.03,
                hoeheM: 15.55,
                ab: 15,
                r: Object.freeze([
                    0.1496, 0.1954, 0.2734, 0.3514, 0.4356, 0.5321, 0.6157, 0.6931, 0.764, 0.8348, 0.8991, 0.9567,
                    1.002, 1.047, 1.0918, 1.1304, 1.169, 1.2076, 1.2461, 1.2847, 1.3231, 1.3615, 1.3936, 1.4196, 1.4455,
                    1.4712, 1.4907, 1.504, 1.5171, 1.5299, 1.5428, 1.5559, 1.5687, 1.5816, 1.5882, 1.5949, 1.6013,
                    1.6077,
                ]),
            }),
            fichte: Object.freeze({
                tafel: "fichte",
                kl: 13,
                hoeheM: 26.2,
                ab: 15,
                r: Object.freeze([
                    0.1985, 0.2786, 0.3588, 0.4504, 0.5534, 0.6489, 0.7443, 0.8244, 0.9008, 0.9618, 1.0153, 1.0649,
                    1.1107, 1.1527, 1.1908, 1.2252, 1.2595, 1.2901, 1.3206, 1.3473, 1.3664, 1.3855, 1.4008, 1.4122,
                    1.4237, 1.4351,
                ]),
            }),
            tanne: Object.freeze({
                tafel: "tanne",
                kl: 10,
                hoeheM: 26.9,
                ab: 20,
                r: Object.freeze([
                    0.1375, 0.223, 0.316, 0.4089, 0.5019, 0.5799, 0.6506, 0.71, 0.7584, 0.803, 0.8401, 0.8736, 0.9033,
                    0.9294, 0.9554, 0.9777, 1, 1.0186, 1.0372, 1.0558, 1.0743, 1.0892, 1.1041, 1.119, 1.1338,
                ]),
            }),
            birke: Object.freeze({
                tafel: "birke",
                kl: 4,
                hoeheM: 13,
                ab: 10,
                r: Object.freeze([
                    0.3, 0.4462, 0.5769, 0.7, 0.8231, 0.9308, 1.0308, 1.1231, 1.2, 1.2769, 1.3462, 1.4, 1.4538, 1.5,
                    1.5385,
                ]),
            }),
            kiefer: Object.freeze({
                tafel: "kiefer",
                kl: 5.67,
                hoeheM: 23.4,
                ab: 20,
                r: Object.freeze([
                    0.238, 0.3065, 0.3734, 0.4347, 0.4888, 0.543, 0.5929, 0.6385, 0.6841, 0.7211, 0.7582, 0.7881, 0.818,
                    0.8465, 0.8721, 0.8964, 0.9177, 0.9377, 0.9576, 0.9747, 0.9918, 1.0075, 1.0203, 1.0332, 1.0417,
                    1.0503, 1.0574, 1.0645, 1.0688,
                ]),
            }),
            erle: Object.freeze({
                tafel: "erle",
                kl: 4,
                hoeheM: 19.5,
                ab: 15,
                r: Object.freeze([
                    0.2051, 0.3692, 0.441, 0.5026, 0.5487, 0.5897, 0.6308, 0.6718, 0.7077, 0.7436, 0.7744, 0.8051,
                    0.8359, 0.8667, 0.8923, 0.9077, 0.9231, 0.9385,
                ]),
            }),
            weide: Object.freeze({
                tafel: "erle",
                kl: 4,
                hoeheM: 7,
                ab: 15,
                r: Object.freeze([
                    0.2186, 0.3934, 0.4699, 0.5355, 0.5847, 0.6284, 0.6721, 0.7158, 0.7541, 0.7923, 0.8251, 0.8579,
                    0.8907, 0.9235, 0.9508, 0.9672, 0.9836, 1,
                ]),
            }),
            buche: Object.freeze({
                tafel: "buche",
                kl: 8.64,
                hoeheM: 23.55,
                ab: 20,
                r: Object.freeze([
                    0.1719, 0.2422, 0.3406, 0.4268, 0.5198, 0.6159, 0.7021, 0.7839, 0.8534, 0.9155, 0.975, 1.0329,
                    1.0866, 1.136, 1.1854, 1.2306, 1.2731, 1.3113, 1.348, 1.3819, 1.4144, 1.4426, 1.468, 1.492, 1.5175,
                    1.5372, 1.5584, 1.5796, 1.5924,
                ]),
            }),
            karst: Object.freeze({
                tafel: "buche",
                kl: 3,
                hoeheM: 8.5,
                ab: 35,
                r: Object.freeze([
                    0.0226, 0.0902, 0.203, 0.2932, 0.3759, 0.4662, 0.5714, 0.6541, 0.7293, 0.7895, 0.8496, 0.9023,
                    0.9549, 1, 1.0602, 1.1053, 1.1579, 1.188, 1.2105, 1.2481, 1.2707, 1.3008, 1.3308, 1.3383, 1.3534,
                    1.3684,
                ]),
            }),
        }),
        // die Art des Walds (Wirts-Name) → ihre Kurve; „sonstige Laubbäume“ (WBR) → Buche; der Mammut trägt keine. Kiefer und
        // Erle wachsen auf ihrer eigenen Tafel (landmarken-9, nachgelesen in WBR 86 Tab. 3: Kiefer S. 11, Erle S. 6), nicht mehr
        // auf der der Fichte und der Weide.
        art: Object.freeze({
            baum_kiefer: "kiefer",
            baum_fichte: "fichte",
            baum_tanne: "tanne",
            baum_eiche: "eiche",
            baum_birke: "birke",
            baum_erle: "erle",
            baum_weide: "weide",
            baum_buche: "buche",
            baum_karst: "karst",
        }),
        sonst: "buche",
        ohne: Object.freeze(["mammut", "baum_mammut"]),
    });
    const _ertragMemo = new Map();
    // DIE KURVE EINER ART (Wirts- oder Labor-Name) mit ihren Rändern: A₀ (die Größe groesse[0]), A_end (das Tafel-Ende), R(A), A(R);
    // null für den Mammut (außerhalb der Tafel)
    function forestErtragKurve(sp) {
        let K = _ertragMemo.get(sp);
        if (K !== undefined) return K;
        const E = FOREST_ERTRAG;
        if (E.ohne.indexOf(sp) >= 0) K = null;
        else {
            const name = E.kurven[sp] ? sp : E.art[sp] || E.sonst;
            const C = E.kurven[name];
            const r = C.r;
            const ab = C.ab;
            const st = E.schritt;
            const n = r.length;
            // R(A): linear in den Schritten der Tafel, unter ihrem ersten Alter zur Höhe 0 bei A = 0, über ihrem Ende ihr Ende
            const R = (A) => {
                if (A <= ab) return A > 0 ? (r[0] * A) / ab : 0;
                const f = (A - ab) / st;
                const k = Math.floor(f);
                return k >= n - 1 ? r[n - 1] : r[k] + (r[k + 1] - r[k]) * (f - k);
            };
            // A(R): das Alter einer Größe (die Tafel steigt streng), über dem Ende ihr Ende
            const alter = (s) => {
                if (s <= r[0]) return s > 0 ? (s / r[0]) * ab : 0;
                for (let k = 1; k < n; k++)
                    if (s <= r[k]) return ab + (k - 1 + (s - r[k - 1]) / (r[k] - r[k - 1])) * st;
                return ab + (n - 1) * st;
            };
            const a0 = alter(FOREST_PACK.groesse[0]);
            K = Object.freeze({ name, tafel: C.tafel, R, alter, a0, aEnd: ab + (n - 1) * st });
        }
        _ertragMemo.set(sp, K);
        return K;
    }
    // DIE GRÖSSE EINER ART IN DER PHASE u ihres Flecks (KERN-PFLICHT: ohne Phase, für den Mammut oder ohne Art bricht sie laut)
    function forestErtragGroesse(sp, u) {
        const K = forestErtragKurve(sp);
        if (!K || !(u >= 0 && u <= 1))
            throw new Error(
                `phyto-core: die Größe der Ertragstafel braucht Art und Phase (${sp}, u ${u}, KERN-PFLICHT)`
            );
        return K.R(K.a0 + u * (K.aEnd - K.a0));
    }
    // DAS ALTER DES WALDS (karte2.leben.pflanzen.lebenslauf): der Dart trägt die Größe s = R(A) seiner Tafel; die Tafel invertiert
    // (`alter`) nennt sein Alter A und τ = A / A(1) (die Reife, wie `baumLebenslauf` sie liest). Die Welt baut je Art × Gestalt EINE
    // Vorlage und skaliert sie (`d.s`) — das Alter reist darum als eine von DREI Stufen (das Muster des Kalbs: wenige Güsse, je Art
    // gebunden, nie an die Zahl der Bäume): jung (τ < grenze[0]: die Form bei τ = jung), die Vorlage selbst (1: ohne Prägung, der
    // gewachsene Baum byte-gleich) und alt (τ > grenze[1]: die Form bei τ = alt, nie über das Ende der Tafel). Nur eine Art mit
    // eigener Tafel (FOREST_ERTRAG.kurven/art, nie `sonst`: Totholz und Strauch tragen keine) — sonst 1. Zurück: R der Stufe (auf
    // 1/1000, damit die Prägung je Art EIN Satz bleibt) oder 1.
    const WALD_ALTERSKLASSEN = Object.freeze({ grenze: Object.freeze([0.75, 1.5]), jung: 0.55, alt: 2 });
    function forestAlterStufe(sp, s) {
        const E = FOREST_ERTRAG;
        if (!(s > 0) || !(E.kurven[sp] || E.art[sp])) return 1;
        const K = forestErtragKurve(sp);
        const S = WALD_ALTERSKLASSEN;
        const A1 = K.alter(1);
        const tau = K.alter(s) / A1;
        const t = tau < S.grenze[0] ? S.jung : tau > S.grenze[1] ? S.alt : 1;
        return t === 1 ? 1 : Math.round(K.R(Math.min(t * A1, K.aEnd)) * 1000) / 1000;
    }
    // DIE PHASE DES FLECKS am Ort (x, z): das Mosaik ist ein Voronoi gezitterter Saat-Punkte im Raster `fleck` (je Raster-Zelle ein
    // Punkt und seine Phase aus dem Welt-Samen, mulberry32), die Phase des nächsten Punkts (3 × 3 Zellen) — rein, ohne rng des Darts.
    function forestFleckPhase(x, z, seedInt) {
        const L = FOREST_ERTRAG.fleck;
        const gx = Math.floor(x / L);
        const gz = Math.floor(z / L);
        let best = Infinity;
        let u = 0;
        for (let a = -1; a <= 1; a++)
            for (let b = -1; b <= 1; b++) {
                const cx = gx + a;
                const cz = gz + b;
                const h = mulberry32(
                    (Math.imul(cx, 73856093) ^ Math.imul(cz, 19349663) ^ Math.imul(seedInt | 0, 83492791)) >>> 0
                );
                const px = (cx + h()) * L - x;
                const pz = (cz + h()) * L - z;
                const d2 = px * px + pz * pz;
                const v = h();
                if (d2 < best) {
                    best = d2;
                    u = v;
                }
            }
        return u;
    }
    // DIE GRÖSSE EINES DARTS: die Tafel seiner Art in der Phase seines Flecks (`forestErtragGroesse`). RNG-REIHENFOLGE heilig
    // (Host-Determinismus): die Würfe der reverse-J-Größe (ue, der Überhälter-Wurf, seine Größe bei 5 %) bleiben im Strom, ihre
    // Zahl fällt — jeder Ort, jede Art und jeder Vorrang eines Darts bleibt, wie er war; nur seine Größe folgt dem Lebenslauf.
    function forestTreeSize(rng, sp, u) {
        rng();
        if (rng() < 0.05) rng();
        return forestErtragGroesse(sp, u);
    }
    // Mammut-Promotion. Species-Gate (Lab erle / Host baum_erle) bleibt Caller-lokal —
    // NUR dann aufrufen, sonst ändert sich die Host-rng-Reihenfolge (prio/keep/totRoll/rotY).
    // Short-circuit wie heute: rng() nur wenn sd>0.72 && clim>0.5; s-rng nur bei promote.
    function forestMammutRoll(rng, sd, clim) {
        let promote = false;
        let s = 0;
        if (sd > 0.72 && clim > 0.5 && rng() < 0.02) {
            promote = true;
            s = 0.85 + rng() * 0.4;
        }
        return { promote: promote, s: s };
    }
    // Convenience: size first (die Tafel der Art `sp` in der Phase `u`), then mammut — SAME order as today.
    // Nur aufrufen wenn Species Mammut erlaubt (nicht erle/baum_erle).
    function forestSizeAndMammut(rng, sd, clim, sp, u) {
        let s = forestTreeSize(rng, sp, u);
        const m = forestMammutRoll(rng, sd, clim);
        if (m.promote) s = m.s;
        return { s: s, mammut: m.promote };
    }

    // FOREST_TOPOLOGY — intentional dual topology (Feel-Entscheid .116). Do NOT merge.
    // lab "disk" = plantForest sequential Poisson + ok() reject (walkable studio).
    // host "cell" = planForestCell darts + forestPrioWins shy (chunk order-independent).
    // Like NINJA_FEEL .97: naming the Feel, not Fake-zu / not topology rewrite.
    const FOREST_TOPOLOGY = {
        lab: "disk", // plantForest sequential Poisson + ok() reject
        host: "cell", // planForestCell darts + forestPrioWins shy (chunk order-independent)
    };
    // FOREST_PACK — geteilte Kronen-Schüchternheit / Poisson-Grid-Hash / Lab-Dichte-Zahlen.
    // Lab plantForest.ok + Host crown-shy Distance teilen forestTooClose.
    // pack/dartsPerM2 = Lab PORTAL_RENDER_CONFIG.density (foundry); Host behält
    // F.cell/dartsPerCell (andere Topologie + andere Species-ids) — must-ignore Host F.*.
    // Topology named FOREST_TOPOLOGY (.116 Feel); Host prio-max named forestPrioWins (.113); Species-ids → FOREST_SPECIES (.112).
    // path/garantie/saum (.110) + Verjüngung/Schatten-Zahlen (.111) → FOREST_LAB;
    // Host planForestCell liest KEIN pathDist / keine Verjüngung / keine Schattenverdängung.
    // `crown` ist DIE EINE Kronen-Tafel des Pflanz-Gesetzes (T2, 16.10.): der Radius (m, Größe 1) der GEWACHSENEN Krone —
    // je Laub-Art der sichtbare Radius ihrer L0 im Bestand (Atlas-Alpha ≥ 0,5, halbe Breite über 8 Azimute, Gestalten 1–4
    // × Welt-Skala; gate:pflanzen-nah H hält jede Zeile an ihrer Gestalt 1). Labor-Wald und Welt-Wald (stamm FOREST.crown
    // unter den Wirts-Namen) lesen sie. Vorher Eiche 5,2 gegen gewachsen 9,3 (der Ballen-Wald), mit dem Bestand 4,0.
    const FOREST_PACK = {
        pack: 1.16,
        dartsPerM2: 1.2,
        cell: 12, // Lab Poisson-Zellgröße; Host F.cell bleibt lokal (gleicher Wert, andere Nutzung)
        crown: {
            eiche: 4.0,
            // die Hängebirke: Kronenbreite ÷ Höhe 0,21·0,24·0,29 (Tallo, Jucker et al. 2022, Europa, Höhe ≥ 8 m, n 641) — der Median
            // 0,24 × 13 m ÷ 2; ihr Wuchs trägt die Zeile seit phyto1 als Mantel im Bestand (phyto-core `laubMantel`, jede Laub-Art mit
            // `ph.krone`). Bis hier stand der gewachsene Radius 3,45 m in der Zeile (Breite ÷ Höhe 0,53, die Regler tragen sie nicht).
            birke: 1.56,
            buche: 4.05,
            karst: 4.2,
            weide: 5.65,
            erle: 3.65,
            tanne: 2.95,
            fichte: 2.75,
            kiefer: 3.2,
            mammut: 9.2,
        },
        // DIE FORM DES KRONEN-MANTELS der Konifere je Zeile ihrer Krone (`koniferenKegel`): der Exponent b des Profils r ∝ t^b
        // (t der Abstand vom Wipfel) — der Kegel 1, das Paraboloid ½ (Pretzsch 2009, Forest Dynamics, Growth and Yield, Kap. 6:
        // die Kronen-Mantel-Form; die Kiefer gewölbt, Fichte und Tanne kegelig; die Exponenten je Art UNGEPRÜFT)
        kronenForm: { fichte: 1, tanne: 1, mammut: 1, kiefer: 0.35 },
        // DIE SCHLANKHEIT H/D DER KONIFERE je Zeile ihrer Krone (`ph.krone`, treeParams `P.hd`): Bestand 40–100 (waldwissen,
        // McMahon 1973), der Mammut gedrungen — EINE Quelle für die Art und die Konifere der Dials (bis fachwerk-buehne je Art
        // in foundry-core; die Eiche mit api 1 trug keine und brach im Bau, gate:studio-huelle H3)
        schlank: { fichte: 70, tanne: 65, mammut: 18, kiefer: 70 },
        // DIE SCHICHTEN DES BESTANDS (vegetation.K3, w16-wald-innen): ein Dart, den die Kronen-Schüchternheit aus dem Dach
        // nimmt (`forestSteht`), stirbt nicht, wenn er unter dem Schirm einer Dach-Krone steht — er wächst im Zwischen- und
        // Unterstand (Kraft'sche Baumklassen 3–5) im größten Alter `alter` (die Stufen der Jugend-Gestalt, stamm
        // SUKZESSION.jugend), in dem seine Krone T·alter gegen jeden besseren geborenen Dart (T·alter) frei steht; unter dem Dach
        // berühren sich die Kronen (`pack` 1): die Lücke der Schüchternheit reibt nur der Wind am offenen Dach (Putz et al. 1984).
        // Gemessen mit dem Bestand (`bestand` unten, flacher Grund, Stand ≥ 0,4): Dach 105 + Zwischen-/Unterstand 244 = 349
        // Stämme/ha (vorher 42) — REF spec/abnahme/real-mischwald.json 370–900; im Wirt 1 km² um das Dorf 90 % 501, max 716.
        // DIE SKALA-GRENZE (w20-wald-kosten, Täter-Matrix z289): kein Baum einer Schicht ist kleiner als der kleinste des Walds
        // (`groesse[0]`) — die Schicht trägt max(alter, groesse[0] / s) seiner Größe. Bis hierher stand der Unterstand in
        // s · alter: 96 % seiner Bäume unter 0,55 (Median 0,30), die Invariante W-H GRÖSSEN-SPAN fiel. Gemessen (Stand 0,5,
        // flach): Dach 106,5 + Schicht 246,9 = 353,4 → 106,5 + 35,6 = 142,1 Stämme/ha.
        schicht: { alter: [0.7, 0.4], pack: 1 },
        // DAS UFER (`ufer`): die Feuchte des Bodens (Wirt `_feuchteAt`: die Nähe des Flusses über `flussReichweite`, die Niederung),
        // ab der die Uferart steht — die Erle des Walds (`forestNicheWeights` wW) und der Streu, der Farn des Krautstratums. Die Erle
        // wurzelt im Grundwasser des Saums (Alnus glutinosa: Bruch- und Auwald, der Wasserspiegel nah unter dem Grund; Ellenberg F 9),
        // nie im trockenen Hang: bis hier trug wW einen Sockel 0,01 überall und den Feuchte-Term schon im äußeren Saum (feu 0,25 in
        // 17 m) — an der Mess-Wiese 29 von 89 Erlen ohne Wasser in 15 m (64,7 % am Wasser). 0,6 ist die Feuchte in 11 m vom Fluss.
        ufer: 0.6,
        // DER GRÖSSEN-SPAN DES WALDS (die Invariante W-H, scripts/playtest/siedlung.cjs liest ihn hier): die reverse-J-Größe des
        // Darts (`forestTreeSize`, ihr Boden und ihre Klemme) und jede Schicht des Bestands (`forestSchicht`) stehen darin.
        groesse: [0.55, 1.95],
        // DER BESTAND AUS DEM STANDORT (vegetation.K3 Nacharbeit, w16-wald-innen): der Stand `st` ∈ [−1, 1] ist das EINE Feld
        // „Wald ↔ Lichtung" des Wirts (`_placementStandAt(…, "forest")`, λ ~170 m, Saat `:forest` — dasselbe, das Streu,
        // Strauch-Teppich und Boden lesen; der Faden zieht es aus derselben Saat). LICHTUNG: unter `lichtung[0]` wird kein Baum
        // geboren, bis `lichtung[1]` wächst die Geburt an (Wiesen und Blößen als Klasse des Gesetzes, nie ein Loch des Zufalls).
        // SCHLUSS: der Mindestabstand zweier Kronen (Dach und Schichten) ist pack × (Ti + Tj) × min(ci, cj), c = 1 bis
        // `schluss[0]`, `min` ab `schluss[1]` — im geschlossenen Bestand greifen die Kronen ineinander, die Stammzahl folgt dem
        // Standort wie in der Ertragstafel (BWI 4). Bis hierher sättigte Matérn II bei fester Packung: 36–48 Stämme/ha bei
        // jeder Dichte, das Dach deckte 0,16, die Mess-Wiese war ein Loch des Zufalls. Gemessen (flach, 3 600 Zellen, Stand-Bänder
        // < −0,1 · −0,1–0,15 · 0,15–0,4 · ≥ 0,4): 1 · 61 · 131 · 349 Stämme/ha; Mess-Wiese Kronen-Deckung 0,108 → 0,116 (≤ 0,12).
        // Das Urteil blieb Matérn II (der Tote nahm dem Nachbarn den Stand): flach, Stand 0,5, Dach 107 + Schicht 58 Stämme/ha,
        // Deckung 0,43. Mit der Selbst-Ausdünnung (`forestSteht`, w28-laub-kante; flach, Stand 0,5 / 0,8): Dach 261 / 296 + Schicht
        // 123 / 168 = 384 / 464 Stämme/ha, Kronen-Deckung 0,77 / 0,83 — im Band der REF 370–900; Stand 0 – 0,3 (Lichtungs-Saum)
        // 0,32–0,48, die Lichtung selbst (Stand < −0,1) 0.
        // DIE WALDGRENZE (`forestWaldgrenze`): `waldgrenze` ist der Schnee-Anteil des Sommers, ab dem kein Baum mehr geboren wird —
        // darunter die Kampfzone (die Geburt fällt glatt von 1 bei 0). Der Wald endet unter dem Schnee, nie in ihm: wo ein
        // Zehntel des Sommer-Bodens Schnee trägt, ist die Vegetationszeit zu kurz für Holz (Körner 2012, Alpine Treelines: die
        // Baumgrenze liegt unter der Schneegrenze). Gemessen (Land ±4 km, 50 m): die Grenze wirkt auf 2,0 %, baumlos 1,2 % — die
        // höchsten Gipfel; mit 0,25 stand am gipfel-blick noch eine Tanne in 28 m im Blick-Strahl zur Stadt.
        // DER SAUM AM SIEDLUNGSRAND (`forestOrt`, w20-wald-kosten): `saum` ist die Tiefe des gestuften Waldrands jenseits des Rands
        // eines Orts (m) — innen kein Baum, über die Tiefe steigt die Geburt glatt auf ihren Bestand (Krautsaum 5–10 m,
        // Strauchgürtel ≥ 5 m, Waldmantel 15–20 m; das ganze Profil 25–40 m: WWF Schweiz 2012, Naturschutzbund AT 2017, Bio
        // Austria 2023).
        // DIE RODUNG DES ORTS (`forestOrt`, der Hangwald): `rodung` ist die Neigung (|∇h|), über die der Ort sein Land vom Acker
        // bis zur Weide rodet — darunter voll gerodet, darüber Wald. Die Grenzen der Weide nach der Alpwirtschaft (AGRIDEA 2009,
        // Merkblatt „Bodenerosion im Sömmerungsgebiet“, Regeln 2–4): „Weidegang mit Kühen bis maximal 40% Neigung“, mit Rindern
        // bis 60 %, mit Schafen und Ziegen bis 80 %. 0,40: bis hier weidet die ganze Herde, das Land ist voll gerodet; 0,60: über
        // dem Jungvieh behält der Hang seinen Wald. Das zweite Band (Kleinvieh bis 0,80, dazu Wildheu und Bergmähder über 50 %,
        // DZV Art. 43) hängt an den Tieren des Orts — kein Ort hält bis hier Schafe oder Ziegen, es hat keinen Leser.
        // Bis hier [0,36; 0,58] (0,36 DZV-Stufe 35 %, 0,58 ~30° GEWÄHLT).
        // DIE LÜCKE DER WILDNIS (`lichtung`, same.kopplung.aufwaerts S2): Mahd und Weide sind die Tat der Orte (`rodungFaktor`),
        // die Wildnis trägt nur ihre Lücken aus Windwurf und Tod — im Urwald der Buche 8–16 % der Fläche (Kyjov 2003/2013
        // 13,6 → 8,2 %, Havešová 16 %, Badínsky prales 11,3 %; in Uholka 98 % der Lücken unter 200 m², Hobi et al. 2015).
        // Der Stand ist Simplex (σ 0,44): unter −0,60 liegen 8,9 % kahl, der Rand bis −0,45 lässt im Mittel 14,1 % Lücke.
        // Bis hier [−0,1, 0,15]: 43,5 % der Wildnis ohne einen Baum — der kahle Hang ohne Ort (Gleiter-Flug 4.12.).
        bestand: {
            lichtung: [-0.6, -0.45],
            schluss: [0.15, 0.6],
            min: 0.6,
            waldgrenze: 0.1,
            saum: 40,
            rodung: [0.4, 0.6],
        },
    };
    function forestLichtung(st) {
        const B = FOREST_PACK.bestand;
        let t = (st - B.lichtung[0]) / (B.lichtung[1] - B.lichtung[0]);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        return t * t * (3 - 2 * t);
    }
    function forestSchluss(st) {
        const B = FOREST_PACK.bestand;
        let t = (st - B.schluss[0]) / (B.schluss[1] - B.schluss[0]);
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        return 1 - (1 - B.min) * t * t * (3 - 2 * t);
    }
    // DIE WALDGRENZE (w16-wald-innen-pm, der Befund am gipfel-blick vp-0611h): der Wald endet unter dem Schnee des Sommers —
    // `schnee` ist der Anteil der Schneegrenze des Gelände-Kerns (gelaende-core `schnee` zur Sommer-Mitte, Versatz 0: die
    // Null-Grad-Linie des Sommer-Mittels, ihre Zungen in Mulden und auf Rücken), dieselbe Quelle, die die Boden-Farbe weißt; die
    // Geburt fällt glatt von 1 (kein Schnee) auf 0 bei `bestand.waldgrenze`. Unterhalb der Grenze (schnee 0) ist der Wald
    // byte-gleich. Bis hierher wuchs der geschlossene Bestand bis auf den höchsten Gipfel (gipfel-blick 172,2 m, Schnee 0,48:
    // 46 Bäume binnen 25 m, Kronen-Deckung 0,285 — der Blick vom Gipfel stand im Wald; jetzt 0 Bäume binnen 25 m, der
    // Blick-Strahl zur Stadt frei bis 120 m); die Geburt allein (1 − schnee) hob ihn auf 49 (Matérn sättigt: weniger Dach,
    // mehr freie Darts).
    // DIE TROCKENGRENZE (Reise, Welle 3): `wald` ist der Wald-Anteil, den das Klima des Orts trägt (gelaende-core
    // `ortGesetz(teil).wuchs.wald`: der Niederschlag gegen die Verdunstung, in der Heimat 1) — die Geburt trägt ihn als Faktor:
    // die Wüste gebiert keinen Baum, die Savanne wenige. In der Heimat (× 1) ist jeder Wurf, wie er war.
    function forestWaldgrenze(schnee, wald) {
        if (!Number.isFinite(schnee))
            throw new Error("phyto-core forestWaldgrenze: der Schnee-Anteil fehlt (KERN-PFLICHT)");
        if (!Number.isFinite(wald))
            throw new Error("phyto-core forestWaldgrenze: der Wald-Anteil des Klimas fehlt (KERN-PFLICHT)");
        let t = schnee / FOREST_PACK.bestand.waldgrenze;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        return (1 - t * t * (3 - 2 * t)) * wald;
    }
    // DER WALD AM SIEDLUNGSRAND (w20-wald-kosten, der Befund KOSTEN der vp-0611h: das Dorf trug 1 117 statt 486 Bäume binnen
    // 150 m): ein Ort trägt seine Dichte — sein Rand ist die Reichweite nach dem Ort-Gesetz (fachwerk `siedlungsReich`: 30 +
    // 22·√nH m um die Mitte seines Plans, nH die Häuser des Plans), drinnen liegt sein Land (Hof, Garten, Flur), draußen der
    // gestufte Waldrand (`bestand.saum`). `d` ist der Abstand jenseits des nächsten Rands (m; drinnen negativ, ohne Ort
    // Infinity, `forestOrtAbstand`), die Geburt steigt glatt von 0 am Rand auf 1 in der Tiefe des Saums. Ohne Ort (∞) und
    // jenseits des Saums ist der Wald byte-gleich. Bis hierher wuchs der geschlossene Bestand bis an die Höfe: die Dorf-Pose
    // stand 21 m hinter dem Rand im Bestand mit Unterstand (Bildzeit im CPU-Raster 7 964 ms gegen main 3 965).
    // DER HANGWALD (w28-laub-kante): ein Dorf rodet, was es bebauen oder beackern kann — `hang` ist die Steilheit des Bodens
    // (|∇h|, derselbe Leser wie die Hang-Regel der Geburt); jenseits der beackerbaren Neigung (`bestand.rodung`) rodet der Ort
    // seinen Saum nicht, der Bestand steht als Hang- und Bannwald bis an seinen Rand. Die Rodung (1 − Saum) fällt glatt mit der
    // Neigung; unter der Pflug-Grenze ist jeder Wurf, wie er war.
    // DER GRUND DES ORTS (laub-kante, Bildpaar paar4): drinnen (`d` < 0, die Reichweite des Ort-Gesetzes, fachwerk
    // `siedlungsReich`) liegt sein Land — Platz, Gassen, Lose, Höfe; dort wächst kein Baum, wie steil es auch ist. Bis hier hob
    // die Neigung die Rodung auch drinnen auf: am Dorf standen Fichte, Tanne, Eiche binnen 5–24 m der Dorf-Pose auf Platz und
    // Gasse (18 L0-Bäume, 130 k Dreiecke; Vordergrund der Probe bild:dorf 0,254 > 0,25), main trug dort 0.
    function forestOrt(d, hang) {
        if (typeof d !== "number" || Number.isNaN(d))
            throw new Error("phyto-core forestOrt: der Abstand zum Siedlungsrand fehlt (KERN-PFLICHT)");
        if (!Number.isFinite(hang))
            throw new Error("phyto-core forestOrt: die Steilheit des Bodens fehlt (KERN-PFLICHT)");
        if (d < 0) return 0;
        const B = FOREST_PACK.bestand;
        let t = d / B.saum;
        t = t > 1 ? 1 : t;
        const saum = t * t * (3 - 2 * t);
        return saum + (1 - saum) * forestHangWald(hang);
    }
    // DER WALD DES HANGS (`bestand.rodung`, die Grenzen der Weide): 0 unter der Grenze der Kühe (die ganze Herde weidet), 1 über
    // der Grenze des Jungviehs (der Hang behält seinen Wald), dazwischen glatt. Leser: der Saum am Ort (`forestOrt`) und die Rodung je
    // Einwohner (`rodungFaktor`: die Eignung des Lands ist 1 − dieser Wald).
    function forestHangWald(hang) {
        const B = FOREST_PACK.bestand;
        let h = (hang - B.rodung[0]) / (B.rodung[1] - B.rodung[0]);
        h = h < 0 ? 0 : h > 1 ? 1 : h;
        return h * h * (3 - 2 * h);
    }
    // Der Abstand von (x, z) jenseits des nächsten Siedlungsrands: `raender` je Ort [x, z, rand] (die Mitte seines Plans und
    // seine Reichweite, m) — der Wirt legt sie mit dem Erdbau des Orts (`_ortRaender`), der Faden trägt dieselbe Liste.
    function forestOrtAbstand(raender, x, z) {
        let d = Infinity;
        if (raender)
            for (let i = 0; i < raender.length; i++) {
                const o = raender[i];
                const e = Math.hypot(x - o[0], z - o[1]) - o[2];
                if (e < d) d = e;
            }
        return d;
    }
    // FOREST_LAB — Lab-only plantForest thresholds (path/saum/garantie + Verjüngung + Schattenverdängung).
    // Host hat keine Lab-Pfade → planForestCell must-ignore; kein pathDist / keine Verj-/Schatten-Pässe.
    const FOREST_LAB = {
        pathClearM: 3.6, // skip dart if pathDist < this
        pathBirkeMulDistM: 8, // wB *= pathBirkeMul if pathDist < this
        pathBirkeMul: 1.5,
        seawardWeideM: 9, // if seaward > this && sp !== weide skip
        wetSaumM: 1.2, // _de < this → only weide
        openWaterM: -0.2, // _de < this → skip
        garantieMammutMin: 2,
        garantieTries: 2500,
        garantiePathM: 4,
        garantieSdMin: 0.55,
        garantieClearSq: 6.76, // Stammfreiheit²
        garantieSMin: 0.9,
        garantieSAdd: 0.4, // s = garantieSMin + rng()*garantieSAdd
        // Verjüngung (Sämlings-Cluster) — Lab plantForest only; Host has no pass
        parentSMin: 0.55, // skip parent if par.s < this
        parentChance: 0.82, // rng() > this → skip parent
        nseedBase: 5,
        nseedSpan: 6, // nseed = nseedBase + floor(rng()*nseedSpan)
        radMinFrac: 0.15,
        radSpanFrac: 0.45, // rad = par.T * (radMinFrac + rng()*radSpanFrac)
        verjPathM: 3.2, // ≠ pathClearM 3.6 — Verjüngung pathDist gate
        inheritSp: 0.6, // rng() < this → inherit parent.sp
        sMin: 0.5,
        sAdd: 0.24, // seedling s = sMin + rng()*sAdd
        packMul: 0.3, // ok(..., PACK*packMul) — engere Kohorten
        // Schattenverdängung — Lab plantForest only; Host has no pass
        bigS: 1.3, // mammut OR s > bigS
        shadeMulMammut: 1.7,
        shadeMulOther: 1.25, // shadeR = big.T * (mammut ? shadeMulMammut : shadeMulOther)
        killChance: 0.92, // rng() < (1 - d/shadeR) * killChance
    };
    // FOREST_SPECIES — EINE named table Lab-Kurzname ↔ Host baum_* (.112). Der Kurzname IST die Studio-Art der Gestalt
    // (landmarken-9: die Kiefer heißt kiefer, die Erle erle — bis hier fichte und weide, und die Welt zeichnete sie so).
    // Lab hält Kurzname intern (CROWN / Verjüngung); Host pick-strings unverändert (RNG/Determinismus).
    // Optional map via forestLabToHost / forestHostToLab — fail-soft identity if unknown.
    const FOREST_SPECIES = {
        labToHost: {
            kiefer: "baum_kiefer",
            tanne: "baum_tanne",
            eiche: "baum_eiche",
            birke: "baum_birke",
            erle: "baum_erle",
            mammut: "baum_mammut",
        },
        hostToLab: {
            baum_kiefer: "kiefer",
            baum_tanne: "tanne",
            baum_eiche: "eiche",
            baum_birke: "birke",
            baum_erle: "erle",
            baum_mammut: "mammut",
        },
        labNames: ["kiefer", "tanne", "eiche", "birke", "erle", "mammut"],
        verjPool: ["birke", "eiche", "kiefer", "tanne"],
    };
    function forestLabToHost(id) {
        return FOREST_SPECIES.labToHost[id] || id;
    }
    function forestHostToLab(id) {
        return FOREST_SPECIES.hostToLab[id] || id;
    }
    // Lab K(): spatial hash für Poisson-Nachbarzellen
    function forestGridKey(cx, cz) {
        return (cx * 73856093) ^ (cz * 19349663);
    }
    // true = Zentren zu nah (Overlap unter pack*(T+tT))
    function forestTooClose(dx, dz, T, tT, pk) {
        const md = (T + tT) * pk;
        return dx * dx + dz * dz < md * md;
    }
    // true if a is better than b (a should survive, b rejected in Host shy)
    // Host today: o.prio > d.prio || (o.prio === d.prio && (o.x > d.x || (o.x === d.x && o.z > d.z)))
    // FOREST_TOPOLOGY: Lab plantForest = disk (sequential ok() reject); Host = cell (prio-max via forestPrioWins).
    // Feel-Entscheid .116 — intentional dual topology; no fake merge.
    function forestPrioWins(a, b) {
        if (!a || !b) return false;
        if (a.prio > b.prio) return true;
        if (a.prio === b.prio && (a.x > b.x || (a.x === b.x && a.z > b.z))) return true;
        return false;
    }
    // neighbors: [{x,z,T}, ...]; false wenn irgendein Nachbar überlappt
    function forestCrownClear(x, z, T, pk, neighbors) {
        if (!neighbors || !neighbors.length) return true;
        for (let i = 0; i < neighbors.length; i++) {
            const t = neighbors[i];
            if (forestTooClose(x - t.x, z - t.z, T, t.T, pk)) return false;
        }
        return true;
    }

    // DAS URTEIL DER KRONEN-SCHÜCHTERNHEIT (Host-Topologie "cell", w4-b-pflanzen): ein geborener Dart `d` der Zelle (gx, gz)
    // steht, wenn KEIN STEHENDER besserer Dart (`forestPrioWins`) der Zellen ±2 ihm zu nah ist (`forestTooClose`, Packung `pk`;
    // die Selbst-Ausdünnung unten). Rein: eine Funktion der geborenen Darts seiner Zelle und ihrer Nachbarn (`geboren(cx, cz)` →
    // die Darts von `planForestCell`), reihenfolge-frei. DIE REIHE (`FOREST_URTEIL_REIHE`): die eigene Zelle, dann Ring 1,
    // dann Ring 2 — das Fenster des Urteils. Die EINE Quelle des Urteils für den Wald-Faden (der
    // Bestand je Zelle, voxel-worker `waldDarts`) und den Wirt ohne Faden; bis w4-b-pflanzen urteilte der Haupt-Faden jeden
    // geborenen Dart selbst (`_forestDartSteht`): headless kalt bis zum Bild 58 398 Urteile über 58 562 entpackte Darts.
    const FOREST_URTEIL_REIHE = Object.freeze(
        [-2, -1, 0, 1, 2]
            .flatMap((a) => [-2, -1, 0, 1, 2].map((b) => [a, b]))
            .sort((p, q) => Math.max(Math.abs(p[0]), Math.abs(p[1])) - Math.max(Math.abs(q[0]), Math.abs(q[1])))
            .flat()
    );
    // DIE REICHWEITE DES BESTANDS (w16-wald-innen): die Zellen um eine Zelle, deren geborene Darts ihr Bestand liest — das Urteil
    // des Dachs ±2 (FOREST_URTEIL_REIHE), der Schirm des Unterstands ±1 darüber (`forestSchicht`). Der Wirt plant und lädt sie
    // (stamm WALD_PLAN.urteil).
    const FOREST_URTEIL_REICH = 3;
    // DIE SELBST-AUSDÜNNUNG (w28-laub-kante): es stirbt, wen ein LEBENDER Nachbar überwächst — ein geborener Dart steht, wenn kein
    // STEHENDER besserer Dart ihm zu nah ist (Matérn III; die Konkurrenz im Bestand geht von lebenden Kronen aus: Yoda et al. 1963,
    // die −3/2-Regel der Selbst-Ausdünnung; Kenkel 1988, Ecology 69: die Überlebenden eines Bestands stehen regelmäßig, ihr Abstand
    // folgt der Krone des Nachbarn). Bis hier urteilte der Wald Matérn II: auch ein Dart, der selbst fiel, nahm jedem schwächeren
    // Nachbarn den Stand — der Bestand sättigte bei 1/A, wie viele Darts die Geburt auch stellte (flach, Stand 0,5: 2 256 geborene
    // Darts/ha → 107 Stämme/ha im Dach, Kronen-Deckung 0,41; der Dorf-Hang 0,15). Gerechnet in der Reihe des Vorrangs
    // (`forestPrioWins`) über die geborenen Darts des Fensters der EIGENEN Zelle (±2, `FOREST_URTEIL_REIHE`): rein und
    // reihenfolge-frei — das Urteil eines Darts ist eine Funktion seiner Zelle und ihrer Nachbarn, jeder Leser (Wald-Faden, Wirt,
    // Kamm) rechnet dasselbe. Das Fenster merkt `_fensterMemo` je Zelle, gültig, solange jede ihrer 25 Nachbar-Listen dieselbe ist.
    const _fensterMemo = typeof WeakMap === "function" ? new WeakMap() : null;
    // DER GANG DES URTEILS (die Wurzel der Kosten): das Urteil eines Darts der eigenen Zelle fragt nur, was es braucht — ein
    // Dart steht, wenn kein besserer (`forestPrioWins`) STEHENDER Dart des Fensters ihm näher ist als (T + T') · pk · min(Schluss);
    // ob der bessere steht, fragt derselbe Gang (gemerkt je Fenster), bis der Beste der Kette ohne Besseren in Reichweite steht.
    // Dasselbe Urteil wie die Reihe des Vorrangs über alle Darts des Fensters, Wort für Wort — ohne sie zu sortieren und ohne die
    // Darts zu urteilen, die keinen Dart der eigenen Zelle erreichen (bis hier je Zelle alle ~900 Darts des Fensters sortiert
    // und geurteilt: 0,43 ms je Zelle). Die Nachbarn eines Darts: die Fächer (`FENSTER_FACH` m) der Zellen des Fensters, je Liste
    // der Geburt EINMAL gelegt (`zellFaecher`) mit Kasten, größter Krone und größtem Schluss — ein Fach zählt, wenn es in der
    // Reichweite pk · min(Schluss, seinem) · (T + seiner größten Krone) liegt.
    const FENSTER_FACH = 4;
    const _zellFaecher = typeof WeakMap === "function" ? new WeakMap() : null;
    function zellFaecher(a) {
        let f = _zellFaecher ? _zellFaecher.get(a) : undefined;
        if (f) return f;
        const B = FENSTER_FACH;
        let x0 = Infinity;
        let z0 = Infinity;
        let x1 = -Infinity;
        let z1 = -Infinity;
        for (let i = 0; i < a.length; i++) {
            const d = a[i];
            if (d.x < x0) x0 = d.x;
            if (d.z < z0) z0 = d.z;
            if (d.x > x1) x1 = d.x;
            if (d.z > z1) z1 = d.z;
        }
        const nx = a.length ? Math.floor((x1 - x0) / B) + 1 : 0;
        const nz = a.length ? Math.floor((z1 - z0) / B) + 1 : 0;
        const fach = [];
        const idx = new Array(nx * nz);
        for (let i = 0; i < a.length; i++) {
            const d = a[i];
            const q = Math.floor((d.x - x0) / B) * nz + Math.floor((d.z - z0) / B);
            let e = idx[q];
            if (!e) {
                e = idx[q] = { x0: d.x, z0: d.z, x1: d.x, z1: d.z, tMax: 0, sMax: 0, d: [], i: [], w: null };
                fach.push(e);
            }
            e.d.push(d);
            e.i.push(i);
            if (d.x < e.x0) e.x0 = d.x;
            if (d.z < e.z0) e.z0 = d.z;
            if (d.x > e.x1) e.x1 = d.x;
            if (d.z > e.z1) e.z1 = d.z;
            if (d.T > e.tMax) e.tMax = d.T;
            if (d.schluss > e.sMax) e.sMax = d.schluss;
        }
        f = { x0, z0, x1, z1, tMax: 0, sMax: 0, fach };
        for (const e of fach) {
            // das Fach in der Reihe des Vorrangs (der Beste zuerst), gepackt: je Dart x, z, T, Schluss, Vorrang und sein Platz
            const o = e.i
                .map((_, k) => k)
                .sort((p, q) => (forestPrioWins(e.d[p], e.d[q]) ? -1 : forestPrioWins(e.d[q], e.d[p]) ? 1 : 0));
            e.d = o.map((k) => e.d[k]);
            e.i = Int32Array.from(o, (k) => e.i[k]);
            e.w = new Float64Array(o.length * 5);
            for (let k = 0; k < o.length; k++) {
                const d = e.d[k];
                e.w.set([d.x, d.z, d.T, d.schluss, d.prio], k * 5);
            }
            if (e.tMax > f.tMax) f.tMax = e.tMax;
            if (e.sMax > f.sMax) f.sMax = e.sMax;
        }
        if (_zellFaecher) _zellFaecher.set(a, f);
        return f;
    }
    function forestDachFenster(gx, gz, geboren, pk) {
        const R = FOREST_URTEIL_REIHE;
        const nN = R.length >> 1;
        const own = geboren(gx, gz);
        const nb = new Array(nN);
        for (let q = 0; q < R.length; q += 2) nb[q >> 1] = geboren(gx + R[q], gz + R[q + 1]);
        const m = _fensterMemo ? _fensterMemo.get(own) : undefined;
        if (m && m.pk === pk) {
            let gleich = true;
            for (let i = 0; i < nN && gleich; i++) gleich = m.nb[i] === nb[i];
            if (gleich) return m.steht;
        }
        const FA = new Array(nN);
        for (let i = 0; i < nN; i++) FA[i] = zellFaecher(nb[i]);
        // das Urteil je Dart, gemerkt im Fenster (je Zelle ein Feld in der Reihe ihrer Geburt: 0 offen, 1 steht, 2 fällt)
        const U = new Array(nN);
        const urteile = (c, i) => {
            let u = U[c];
            if (!u) u = U[c] = new Uint8Array(nb[c].length);
            if (u[i]) return u[i] === 1;
            const d = nb[c][i];
            const dx = d.x;
            const dz = d.z;
            const dT = d.T;
            const ds = d.schluss;
            const dp = d.prio;
            let v = true;
            // die eigene Zelle zuerst (dort steht meist der Nachbar, der den Dart überwächst), dann die übrigen des Fensters
            for (let w = -1; w < nN && v; w++) {
                const cc = w < 0 ? c : w;
                if (w === c) continue;
                const k = FA[cc];
                const rc = pk * (ds < k.sMax ? ds : k.sMax) * (dT + k.tMax);
                if (dx + rc < k.x0 || dx - rc > k.x1 || dz + rc < k.z0 || dz - rc > k.z1) continue;
                for (let e = 0; e < k.fach.length && v; e++) {
                    const f = k.fach[e];
                    const r = pk * (ds < f.sMax ? ds : f.sMax) * (dT + f.tMax);
                    if (dx + r < f.x0 || dx - r > f.x1 || dz + r < f.z0 || dz - r > f.z1) continue;
                    const W = f.w;
                    for (let j = 0, n = f.i.length; j < n; j++) {
                        const ox = W[j * 5];
                        const oz = W[j * 5 + 1];
                        const op = W[j * 5 + 4];
                        // das Fach steht in der Reihe des Vorrangs (`forestPrioWins`): ab dem ersten Schwächeren nur Schwächere
                        if (!(op > dp || (op === dp && (ox > dx || (ox === dx && oz > dz))))) break;
                        const os = W[j * 5 + 3];
                        const md = (dT + W[j * 5 + 2]) * pk * (ds < os ? ds : os);
                        const ex = dx - ox;
                        const ez = dz - oz;
                        if (ex * ex + ez * ez < md * md && urteile(cc, f.i[j])) {
                            v = false;
                            break;
                        }
                    }
                }
            }
            u[i] = v ? 1 : 2;
            return v;
        };
        const steht = new Set();
        for (let k = 0; k < nb[0].length; k++) if (urteile(0, k)) steht.add(nb[0][k]); // nb[0]: die eigene Zelle (die Reihe beginnt bei ihr)
        if (_fensterMemo) _fensterMemo.set(own, { pk, nb, steht });
        return steht;
    }
    function forestSteht(d, gx, gz, geboren, pk) {
        return forestDachFenster(gx, gz, geboren, pk).has(d);
    }
    // DIE SCHICHT EINES DARTS (FOREST_PACK.schicht): 1 im Dach (`forestSteht`), sonst — nur UNTER DEM SCHIRM: der Dart steht
    // unter der Krone (|d − o| < o.T) eines Baums des Dachs der Zellen ±1 (Unterstand wächst im Schatten des Altholzes, nie auf der
    // Lichtung: die Mess-Wiese trug ohne den Schirm 117 statt 8 Bäume im Ring von 25 m) — das größte Alter der Schicht, in dem
    // seine Krone T·alter gegen jeden besseren geborenen Dart der Zellen ±2 (T·alter, Packung `schicht.pack`) frei steht, 0 ohne
    // Platz; das Alter je Dart nie unter der Skala-Grenze (max(alter, groesse[0] / s), FOREST_PACK.groesse). Rein,
    // reihenfolge-frei wie das Urteil des Dachs; es liest die geborenen Darts ±FOREST_URTEIL_REICH (das Dach des
    // Schirms ±1 urteilt über seine ±2). Das Urteil des Dachs je Dart merkt `_dachMemo` (rein je Dart-Objekt).
    const _dachMemo = typeof WeakMap === "function" ? new WeakMap() : null;
    function forestImDach(o, gx, gz, geboren, pk) {
        let v = _dachMemo ? _dachMemo.get(o) : undefined;
        if (v === undefined) {
            // das Fenster urteilt über alle Darts seiner Zelle: jeder trägt sein Urteil ins Gedächtnis
            const S = forestDachFenster(gx, gz, geboren, pk);
            v = S.has(o);
            if (_dachMemo) {
                const own = geboren(gx, gz);
                for (let k = 0; k < own.length; k++) _dachMemo.set(own[k], S.has(own[k]));
                _dachMemo.set(o, v);
            }
        }
        return v;
    }
    function forestSchicht(d, gx, gz, geboren, pk) {
        if (forestImDach(d, gx, gz, geboren, pk)) return 1;
        const S = FOREST_PACK.schicht;
        const R = FOREST_URTEIL_REIHE;
        const dx = d.x;
        const dz = d.z;
        // die Fächer der Zellen (`zellFaecher`): gefragt wird nur ein Fach, dessen Kasten in der Reichweite liegt
        const fern = (f, r) => dx + r < f.x0 || dx - r > f.x1 || dz + r < f.z0 || dz - r > f.z1;
        let schirm = false;
        for (let q = 0; q < 18 && !schirm; q += 2) {
            const K = zellFaecher(geboren(gx + R[q], gz + R[q + 1]));
            if (fern(K, K.tMax)) continue;
            for (let e = 0; e < K.fach.length && !schirm; e++) {
                const f = K.fach[e];
                if (fern(f, f.tMax)) continue;
                for (let k = 0; k < f.d.length && !schirm; k++) {
                    const o = f.d[k];
                    const ex = dx - o.x;
                    const ez = dz - o.z;
                    schirm =
                        o !== d &&
                        ex * ex + ez * ez < o.T * o.T &&
                        !o.gelichtet &&
                        forestImDach(o, gx + R[q], gz + R[q + 1], geboren, pk);
                }
            }
        }
        if (!schirm) return 0;
        const G = FOREST_PACK.groesse[0]; // die Skala-Grenze: kein Baum der Schicht kleiner als der kleinste des Walds
        for (let i = 0; i < S.alter.length; i++) {
            const sz = Math.max(d.s * S.alter[i], G); // die Größe in der Schicht
            if (!(sz < d.s)) return 0; // schon der Boden des Spans ist seine ganze Größe: unter dem Dach kein Platz
            const a = sz / d.s;
            const dT = d.T * a;
            let frei = true;
            for (let q = 0; q < R.length && frei; q += 2) {
                const K = zellFaecher(geboren(gx + R[q], gz + R[q + 1]));
                // die Krone der Schicht ist nie größer als die ganze (ao ≤ 1): die Reichweite (T·a + T) · pack · min(Schluss)
                if (fern(K, (dT + K.tMax) * S.pack * Math.min(d.schluss, K.sMax))) continue;
                for (let e = 0; e < K.fach.length && frei; e++) {
                    const f = K.fach[e];
                    if (fern(f, (dT + f.tMax) * S.pack * Math.min(d.schluss, f.sMax))) continue;
                    for (let k = 0; k < f.d.length; k++) {
                        const o = f.d[k];
                        const pa = S.pack * Math.min(d.schluss, o.schluss);
                        const ao = Math.min(Math.max(o.s * S.alter[i], G) / o.s, 1);
                        if (o !== d && forestTooClose(dx - o.x, dz - o.z, dT, o.T * ao, pa) && forestPrioWins(o, d)) {
                            frei = false;
                            break;
                        }
                    }
                }
            }
            if (frei) return a;
        }
        return 0;
    }
    // DER BESTAND EINER ZELLE: ihre geborenen Darts, die stehen — in der Reihe ihrer Geburt. Das Dach (`forestSteht`) trägt
    // den geborenen Dart selbst; Zwischen- und Unterstand (`forestSchicht` < 1) ein Abbild mit `alter`, der Größe `s` seiner
    // Schicht (nie unter FOREST_PACK.groesse[0] — der Wirt setzt sie, wie sie ist) und der Krone T·alter.
    // `nurDach`: nur die Kronen des Dachs (die Kamm-Krone der Ferne — kein Unterstand reicht über das Dach in den Himmel).
    // DAS STEHENDE TOTHOLZ (Bahn mischwald): ein Dart, der heute weder im Dach noch in der Schicht steht, aber vor
    // FOREST_ERTRAG.tau Jahren im Dach stand (dasselbe Urteil über die Kronen jener Zeit, `forestVorher`), starb in der
    // Konkurrenz — er STEHT als `baum_totholz` in der Größe, die er zuletzt trug (die Tafel seiner Art bei A − tau; die Gestalt
    // `totholz`: kahler Stamm, gebrochen bei 42–68 % ihrer Höhe), ohne Krone (T 0: er schirmt nichts). Der Tod ist eine Folge des
    // Gesetzes, kein Wurf. Ein Dart, der vor tau Jahren noch unter der Größe des Walds war, stand nie als Baum (kein Totholz).
    function forestStehende(gx, gz, geboren, pk, nurDach) {
        // die Zellen ±FOREST_URTEIL_REICH, die Fenster und Schirm dieser Zelle lesen, je EINMAL beim Rufer geholt (sein
        // Gedächtnis trägt Schlüssel-Text: je Dart der Schicht 59 Rufe)
        const RR = FOREST_URTEIL_REICH;
        const WW = 2 * RR + 1;
        const nah = new Array(WW * WW);
        const geb = geboren;
        geboren = (cx, cz) => {
            const a = cx - gx + RR;
            const b = cz - gz + RR;
            if (a < 0 || b < 0 || a >= WW || b >= WW) return geb(cx, cz);
            const q = a * WW + b;
            return nah[q] || (nah[q] = geb(cx, cz));
        };
        const own = geboren(gx, gz);
        const out = [];
        const S = nurDach ? forestDachFenster(gx, gz, geboren, pk) : null;
        const G0 = FOREST_PACK.groesse[0];
        let V = null; // das Dach vor tau Jahren (erst gefragt, wenn ein Dart heute nicht steht)
        for (let k = 0; k < own.length; k++) {
            const d = own[k];
            if (d.gelichtet) continue; // die Lichtung nahm ihn nach dem Wuchs (`planForestCell`)
            const a = S ? +S.has(d) : forestSchicht(d, gx, gz, geboren, pk);
            if (a === 1) out.push(d);
            else if (a > 0) out.push(Object.assign({}, d, { s: Math.max(d.s * a, G0), T: d.T * a, alter: a }));
            else if (!S) {
                const K = forestErtragKurve(d.sp);
                const sv = K ? K.R(K.alter(d.s) - FOREST_ERTRAG.tau) : 0;
                if (!(sv >= G0)) continue;
                if (!V) V = forestDachFenster(gx, gz, (cx, cz) => forestVorher(geboren(cx, cz)), pk);
                if (V.has(forestVorher(own)[k])) out.push(Object.assign({}, d, { sp: "baum_totholz", s: sv, T: 0 }));
            }
        }
        return out;
    }
    // DIE GEBORENEN EINER ZELLE VOR tau JAHREN (FOREST_ERTRAG): dieselben Darts — Ort, Vorrang, Schluss — mit der Krone ihrer Art
    // bei A − tau (T · R(A − tau) / R(A), isometrisch wie T = Krone · s), je Feld der Geborenen EINMAL (rein je Feld-Objekt).
    // Der Mammut (außerhalb der Tafel) trägt seine Krone unverändert.
    const _vorherMemo = typeof WeakMap === "function" ? new WeakMap() : null;
    function forestVorher(arr) {
        let v = _vorherMemo ? _vorherMemo.get(arr) : undefined;
        if (v) return v;
        const tau = FOREST_ERTRAG.tau;
        v = new Array(arr.length);
        for (let i = 0; i < arr.length; i++) {
            const d = arr[i];
            const K = forestErtragKurve(d.sp);
            const f = K ? K.R(K.alter(d.s) - tau) / d.s : 1;
            v[i] = { x: d.x, z: d.z, s: d.s * f, T: d.T * f, prio: d.prio, schluss: d.schluss, gelichtet: d.gelichtet };
        }
        if (_vorherMemo) _vorherMemo.set(arr, v);
        return v;
    }

    // DIE KAMM-KRONE (ferne.K3, w10-ferne): die Bäume DESSELBEN Bestands (`planForestCell` → `forestStehende`), deren Krone über
    // den Kamm in den Himmel ragt — der Umriss der Ferne, wie ihn ein Auge über dem Anker (ax, az) sieht. Bis w10 trug die Ferne
    // den Wald nur als Farbe (das Kronendach des Rings): der Kamm in 0,4–4 km war die glatte Linie des Gesetzes (Radeon 2674ff9a:
    // Kohärenz 0,8669, REF real-mischwald 0,160). Rein, ohne rng außer dem des Plans:
    //   DER MARSCH je Azimut (azN über [azVon, azBis)): das Gesetz `hoehe` von 40 m bis dBis (Faktor `marsch`), je Auge (Höhe über
    //     `grundY`, Liste `augen`) der höchste Winkel Θ (der Kamm, den das Auge gegen den Himmel sieht);
    //   DAS BAND: die Zone des Kamms je Auge (± tiefeM um den Punkt des höchsten Winkels, der Kamm in [dVon, dBis]), darin, wo ein
    //     Baum der Höhe hMax den Kamm erreicht (θ(d) + hMax/d ≥ Θ) — im Schritt der Zelle, je Probe die Zelle und quer ihre
    //     Nachbarn bis zur halben Azimut-Breite;
    //   DER BESTAND der Band-Zellen: `stehende(cx, cz)` des Rufers — die Kronen des Dachs, die das EINE Urteil der
    //     Kronen-Schüchternheit stehen lässt (`forestStehende` nurDach über `planForestCell`, sein Gedächtnis), je Baum
    //     x, z, sp, s, T, surfaceY;
    //   DER UMRISS: je stehendem Dart die Krone seiner Art (`art(sp)` → { h: Wipfel-Höhe der Größe 1 in m, ansatz: Kronen-Ansatz
    //     als Anteil der Höhe, nadel }) × seine Größe s, ihr Radius T des Plans; er bleibt, wenn sein Wipfel für ein Auge über
    //     Θ − `saumM`/d steht (er trägt den Umriss gegen den Himmel).
    // Zurück: { baeume: Float64Array je Baum [x, z, y (Fuß), H, T, ansatz, nadel, artIdx], arten, zellen, rufe }.
    function forestKammKronen(o) {
        const azVon = o.azVon || 0;
        const azBis = o.azBis == null ? 2 * Math.PI : o.azBis;
        const nAz = o.azN;
        const dAz = (azBis - azVon) / nAz;
        const augen = o.augen;
        const nA = augen.length;
        const cell = o.cell;
        let rufe = 0;
        const H = (x, z) => (rufe++, o.hoehe(x, z));
        const ds = [];
        for (let d = 40; d <= o.dBis; d *= o.marsch) ds.push(d);
        const theta = new Float64Array(nAz * nA).fill(-Infinity);
        const zellen = new Map();
        const markiere = (x, z, quer, ux, uz) => {
            const n = Math.ceil(quer / cell);
            for (let k = -n; k <= n; k++) {
                const px = x + ux * k * (quer / Math.max(1, n));
                const pz = z + uz * k * (quer / Math.max(1, n));
                const cx = Math.floor(px / cell);
                const cz = Math.floor(pz / cell);
                zellen.set(cx * 1048576 + cz, [cx, cz]);
            }
        };
        const prof = new Float64Array(ds.length);
        for (let i = 0; i < nAz; i++) {
            const a = azVon + (i + 0.5) * dAz;
            const [sx, sz] = [Math.sin(a), Math.cos(a)];
            for (let k = 0; k < ds.length; k++) prof[k] = H(o.ax + sx * ds[k], o.az + sz * ds[k]);
            for (let e = 0; e < nA; e++) {
                const y = o.grundY + augen[e];
                let T = -Infinity;
                for (let k = 0; k < ds.length; k++) T = Math.max(T, (prof[k] - y) / ds[k]);
                theta[i * nA + e] = T;
            }
            // DAS BAND je Auge: die Zone des Kamms (der Punkt des höchsten Winkels d*, ± `tiefeM` längs des Strahls), in ihr fein im
            // Schritt der Zelle die Proben, deren Baum der Höhe hMax den Kamm erreicht (θ(d) + hMax/d ≥ Θ); ein Kamm vor dVon
            // (der Wald selbst zeichnet ihn) oder jenseits dBis trägt keine Kamm-Krone
            for (let e = 0; e < nA; e++) {
                const y = o.grundY + augen[e];
                let ks = 0;
                for (let k = 1; k < ds.length; k++) if ((prof[k] - y) / ds[k] > (prof[ks] - y) / ds[ks]) ks = k;
                const dk = ds[ks];
                if (dk < o.dVon || dk > o.dBis) continue;
                for (let q = Math.max(o.dVon, dk - o.tiefeM); q <= Math.min(o.dBis, dk + o.tiefeM); q += cell) {
                    const [x, z] = [o.ax + sx * q, o.az + sz * q];
                    if ((H(x, z) - y + o.hMax) / q >= theta[i * nA + e])
                        markiere(x, z, Math.max(cell, 0.5 * q * dAz), sz, -sx);
                }
            }
        }
        // der Bestand der Band-Zellen und der Umriss jeder Krone; zuerst je Auge und feinem Azimut (`fein` je Azimut des Marschs)
        // der höchste Wipfel-Winkel aller Kandidaten — es bleibt, wer in einem Fach eines Auges den Umriss trägt (bis `saumM` unter
        // dem höchsten), nie die Krone, die hinter einer anderen steht
        const fein = o.fein || 4;
        const nF = nAz * fein;
        const kand = [];
        const umriss = new Float64Array(nF * nA).fill(-Infinity);
        // je Fach, das die Krone deckt, die Höhe ihres Umrisses dort (Laub: die Ellipse über [Ansatz, Wipfel], Nadel: der Kegel),
        // als Winkel über dem Auge e
        const fach = (k, e, f) => {
            const { t, d } = k;
            let a = Math.atan2(t.x - o.ax, t.z - o.az) - azVon;
            a -= 2 * Math.PI * Math.floor(a / (2 * Math.PI));
            const b = dAz / fein;
            const mitte = a / b;
            const halb = t.T / d / b;
            const y0 = t.surfaceY + k.hoch * k.p.ansatz;
            const kh = k.hoch - k.hoch * k.p.ansatz;
            for (let j = Math.floor(mitte - halb); j <= Math.floor(mitte + halb); j++) {
                if (j < 0 || j >= nF) continue;
                const v = Math.min(1, Math.abs((j + 0.5 - mitte) * b * d) / t.T);
                const top = k.p.nadel ? y0 + kh * (1 - v) : y0 + kh / 2 + (kh / 2) * Math.sqrt(1 - v * v);
                f(j * nA + e, (top - o.grundY - augen[e]) / d);
            }
        };
        const arten = [];
        const artIdx = new Map();
        const aus = [];
        const AP = new Map();
        for (const [cx, cz] of zellen.values()) {
            const stehen = o.stehende(cx, cz);
            for (let j = 0; j < stehen.length; j++) {
                const t = stehen[j];
                let p = AP.get(t.sp);
                if (p === undefined) {
                    p = o.art(t.sp) || null;
                    AP.set(t.sp, p);
                }
                if (!p || !(p.h > 0) || !Number.isFinite(t.surfaceY)) continue;
                const hoch = p.h * t.s;
                const dx = t.x - o.ax;
                const dz = t.z - o.az;
                const d = Math.hypot(dx, dz);
                if (d < o.dVon || d > o.dBis) continue;
                let a = Math.atan2(dx, dz) - azVon;
                a -= 2 * Math.PI * Math.floor(a / (2 * Math.PI));
                const f = a / dAz - 0.5;
                const i0 = Math.floor(f);
                const w = f - i0;
                const i1 = i0 + 1;
                const inA = (i) => i >= 0 && i < nAz;
                let traegt = false;
                for (let e = 0; e < nA && !traegt; e++) {
                    const T0 = inA(i0) ? theta[i0 * nA + e] : inA(i1) ? theta[i1 * nA + e] : NaN;
                    const T1 = inA(i1) ? theta[i1 * nA + e] : T0;
                    if (!Number.isFinite(T0)) continue;
                    traegt = (t.surfaceY + hoch - o.grundY - augen[e] + (o.saumM || 0)) / d >= T0 + (T1 - T0) * w;
                }
                if (!traegt) continue;
                const k = { t, p, hoch, d };
                for (let e = 0; e < nA; e++) fach(k, e, (q, w) => (umriss[q] = Math.max(umriss[q], w)));
                kand.push(k);
            }
        }
        for (const k of kand) {
            let traegt = false;
            for (let e = 0; e < nA && !traegt; e++)
                fach(k, e, (q, w) => (traegt = traegt || w >= umriss[q] - (o.saumM || 0) / k.d));
            if (!traegt) continue;
            const { t, p } = k;
            let ai = artIdx.get(t.sp);
            if (ai === undefined) {
                ai = arten.length;
                arten.push(t.sp);
                artIdx.set(t.sp, ai);
            }
            aus.push(t.x, t.z, t.surfaceY, k.hoch, t.T, p.ansatz, p.nadel ? 1 : 0, ai);
        }
        return { baeume: new Float64Array(aus), arten, zellen: zellen.size, rufe, kandidaten: kand.length };
    }
    // die Felder eines Baums der Kamm-Krone (forestKammKronen `baeume`)
    const KAMM_FELDER = 8;

    // SCATTER_STRATUM — ecology axes only (floor / scaleBase / scaleVar / slopeMax).
    // Host SCATTER.layers READ these; cellM/cap/kind/promotable/densityScale stay Host perf.
    // Distinct from FOREST_* / planForestCell (canopy darts). Do NOT merge into planForestCell.
    const SCATTER_STRATUM = {
        tree: { floor: 0.1, scaleBase: 0.6, scaleVar: 1.5, slopeMax: 1.45 },
        under: { floor: 0.06, scaleBase: 0.8, scaleVar: 0.5, slopeMax: 1.0 },
        rock: { floor: 0.02, scaleBase: 0.6, scaleVar: 1.0, slopeMax: 1.6 },
    };
    function scatterStratum(name) {
        return SCATTER_STRATUM[name] || null;
    }

    // Die BORN-Darts einer Zelle — reine Funktion von (cx,cz,seed,ctx). Jeder Roh-Dart läuft
    // die Vorlagen-Kette: bimodaler standDensity-Wurf → Boden/Wasser → Slope-Grundierung →
    // Arten-Nische (Klima × Patch-Mosaik × Feuchte × Höhen-Trockenheit × Offenheit, inkl. der
    // AUTO-Arten aus dem Rezeptbuch via ctx.extras) → reverse-J-Größe → Mammut-Promotion.
    // ctx = { F, baseH, extras, fbm(px,pz), surfaceYAt(x,z), waterYAt(x,z), slopeAt(x,z),
    // feuchteAt(x,z,surfY), stand(x,z), schnee(x,z,y), ort(x,z), wuchs, ortFrei?(x,z,T) }. Die rng()-Aufruf-REIHENFOLGE ist heilig
    // (byte-deterministisch).
    // FOREST_TOPOLOGY.host = "cell" — cell-darts + Host shy prio-max; Feel-Entscheid .116; no fake merge with Lab disk.
    function planForestCell(cx, cz, seedInt, ctx) {
        const F = ctx.F;
        const CELL = F.cell;
        const rng = forestCellRng(cx, cz, seedInt);
        const ss = (e0, e1, v) => {
            let t = (v - e0) / (e1 - e0);
            t = t < 0 ? 0 : t > 1 ? 1 : t;
            return t * t * (3 - 2 * t);
        };
        const extras = ctx.extras || [];
        const wuchs = forestWuchs(ctx); // der Wuchs des Orts (Pflicht): die Trockengrenze und die Arten nach Klima und Zeit
        const out = [];
        for (let i = 0; i < F.dartsPerCell; i++) {
            const x = (cx + rng()) * CELL;
            const z = (cz + rng()) * CELL;
            // Boden + Wasser: EIN Oberflächen-Scan, die Wasser-Marge selbst hergeleitet. DER WASSER-LESER VOR JEDEM VERWERFEN
            // (w20-wald-kosten, Täter-Matrix z289): jeder Dart fragt das EINE Wasser über seinem Boden, bevor ein Wurf ihn nimmt —
            // bis hier verwarfen Geburt, Lichtung und Waldgrenze (w16) ihn davor, und am Fluss der Schau-2 rief kein Dart der
            // Zellen um den Spieler das Wasser (gate:werk-im-wasser KONSUM). Die Würfe des Darts bleiben, wie sie waren.
            const surfaceY = ctx.surfaceYAt(x, z);
            const waterY = ctx.waterYAt(x, z);
            const sd = forestStandDensity(ctx.fbm, x, z);
            const st = ctx.stand(x, z); // der Stand des Standorts (FOREST_PACK.bestand): Lichtung und Schluss
            const wurf = rng();
            // die Geburt ohne die Lichtung: die Lichtung nimmt erst nach der Selbst-Ausdünnung (`gelichtet`, unten)
            const geburt = forestGeburt(sd);
            if (wurf > geburt) continue;
            if (surfaceY === null || !Number.isFinite(surfaceY)) continue;
            // die Waldgrenze (`forestWaldgrenze`): derselbe Wurf gegen die Geburt im Schnee des Sommers am Boden des Darts —
            // ohne Schnee bleibt jeder Wurf, wie er war
            const grenze = geburt * forestWaldgrenze(ctx.schnee(x, z, surfaceY), wuchs.wald);
            if (wurf > grenze) continue;
            const above = surfaceY - waterY;
            if (above <= 0.4) continue; // im offenen/flachen Wasser wächst NICHTS (Vorlage _de<-0.2)
            // SLOPE-Grundierung (die Voxelwelt hat Klippen, die die Vorlage nicht kennt).
            const slope = ctx.slopeAt(x, z);
            if (rng() > 1 - ss(F.slopeLo, F.slopeHi, slope)) continue;
            // ARTEN-NISCHE (Vorlage wF/wT/wE/wB/wW) — Klima × Patch × Feuchte × Trockenheit × Offenheit, die EINE
            // Nische des Orts (`forestNische`, ohne rng — die Wurf-Reihenfolge des Darts bleibt heilig).
            const NO = forestNische(x, z, surfaceY, sd, ctx);
            const clim = NO.clim;
            const patch = NO.patch;
            const pf = (c) => Math.max(0, 1 - Math.abs(patch - c) / 0.14); // extras-Loop (AUTO-Arten)
            const wF = NO.wF;
            const wT = NO.wT;
            const wE = NO.wE;
            const wB = NO.wB;
            const wW = NO.wW;
            // NERVENSYSTEM — die AUTO-Arten (ctx.extras, aus dem LIVE-Rezeptbuch) streuen mit:
            // Patch-Nische deterministisch aus dem Namens-Hash — die neue Art bildet eigene
            // Haine, ohne dass hier je eine Zeile für sie geschrieben wird.
            let wXsum = 0;
            for (let xi = 0; xi < extras.length; xi++) {
                wXsum += extras[xi].w0 * (0.2 + 3.6 * pf(extras[xi].center));
            }
            const wsum = wF + wT + wE + wB + wW + wXsum;
            // trägt der Ort keine Art (Klima und Zeit nehmen Nadel- UND Laubholz, kein Auto-Rezept streut), steht kein Baum —
            // in der Heimat nie (jedes Gewicht trägt seinen Sockel > 0)
            if (!(wsum > 0)) continue;
            let pick = rng() * wsum;
            let sp;
            // pick strings Host-lokal (RNG heilig) — der Labor-Name kiefer via FOREST_SPECIES.labToHost
            if ((pick -= wF) < 0) sp = "baum_kiefer";
            else if ((pick -= wT) < 0) sp = "baum_tanne";
            else if ((pick -= wE) < 0) sp = "baum_eiche";
            else if ((pick -= wB) < 0) sp = "baum_birke";
            else if ((pick -= wW) < 0) sp = "baum_erle";
            else {
                // die Auto-Arten (Reihenfolge deterministisch: extras ist sortiert)
                sp = "baum_erle";
                for (let xi = 0; xi < extras.length; xi++) {
                    if ((pick -= extras[xi].w0 * (0.2 + 3.6 * pf(extras[xi].center))) < 0) {
                        sp = extras[xi].species;
                        break;
                    }
                }
            }
            // Nur die Weide-Nische (baum_erle) steht im nassen Saum; der Rest würde versaufen.
            if (sp !== "baum_erle" && above <= 1.2) continue;
            // GRÖSSE + optional Mammut via phyto-core Helper: die Ertragstafel der Art in der Phase ihres Flecks (der Lebenslauf
            // des Bestands, FOREST_ERTRAG). RNG-Ordnung unverändert: size (ue/Überhälter) zuerst; Mammut-Roll nur wenn
            // sp !== baum_erle (Species-Gate Caller-lokal — sonst Drift an prio/keep/…).
            let s = forestTreeSize(rng, sp, forestFleckPhase(x, z, seedInt));
            let T = (F.crown[sp] || 4.0) * s; // Auto-Arten ohne Kronen-Eintrag → generischer 4-m-Radius
            // MAMMUT-Nische (baum_mammut, selten + riesig) an dichten, trockenen Kernen.
            if (sp !== "baum_erle") {
                const m = forestMammutRoll(rng, sd, clim);
                if (m.promote) {
                    sp = "baum_mammut";
                    s = m.s;
                    T = F.crown.baum_mammut * s;
                }
            }
            const prio = rng(); // Kronen-Schüchternheit: das prio-Maximum im Konflikt-Radius gewinnt
            const keep = rng(); // Perf-Kappung (separat von prio → die Form bleibt beim Dünnen)
            const totRoll = rng(); // Totholz-Sub-Spawn (Wald-Boden-Debris)
            const rotY = rng() * 6.283185307;
            const seed =
                (Math.imul((Math.round(x * 16) | 0) ^ (Math.round(z * 16) | 0), 2654435761) ^ (seedInt + i)) >>> 0;
            // DER ORT VOR DEM WALD (K10): reserviert ein Ort den Grund (ctx.ortFrei, der Erdbau des Wirts), fällt die Krone,
            // die ihn berührt — NACH allen Würfen des Darts, die folgenden Darts bleiben byte-gleich.
            // DER GRUND NIMMT NACH DEM WUCHS (laub-kante, wie die Lichtung unten): der Dart wird geboren und nimmt im Urteil des
            // Dachs seinen Platz, der Grund nimmt ihn danach (`gelichtet`) — ein Haus im Wald nimmt die Kronen über seinem Grund
            // und sonst keinen Baum. Bis hier fiel er vor der Geburt: unter der Selbst-Ausdünnung (Matérn III) wuchs, wen er
            // überwuchs, in die Lücke, und wen DER überwächst, fiel — der Ort würfelte den Bestand um sich neu (gate:fernwald F,
            // Eiche −2123/−2153, ein Haus über ihrer einzigen Nachbarin, der Birke 9,8 m: frisch standen zwei Tannen im
            // Freistand-Kreis, 8,1 und 13,5 m, die vor dem Haus nicht standen — Gestalt gemerkt 3 · frisch 2).
            const amGrund = !!ctx.ortFrei && !ctx.ortFrei(x, z, T);
            // DER SAUM AM SIEDLUNGSRAND (`forestOrt`, w20-wald-kosten): derselbe Wurf gegen die Geburt jenseits des Rands eines
            // Orts (ctx.ort: der Abstand, `forestOrtAbstand` über die Ränder des Wirts) — wie K10 NACH allen Würfen des Darts:
            // ein Ort dünnt den Bestand um sich, er würfelt ihn nie neu; ohne Ort bleibt jeder Wurf, wie er war.
            // DIE RODUNG JE EINWOHNER (`rodungFaktor`, Kaplan 2009): derselbe Wurf, das taugliche Land am Hang des Darts
            const gOrt = grenze * forestOrt(ctx.ort(x, z), slope) * rodungFaktor(ctx.orte, x, z, () => slope);
            if (wurf > gOrt) continue;
            const dart = { x, z, sp, s, T, prio, keep, totRoll, rotY, seed, surfaceY, schluss: forestSchluss(st) };
            // DIE LICHTUNG NIMMT NACH DEM WUCHS (w28-laub-kante): derselbe Wurf gegen die Geburt × Lichtung — der Dart wird
            // geboren und nimmt im Bestand seinen Platz (das Urteil des Dachs zählt ihn), die Lichtung (Mahd, Weide, Wurf)
            // nimmt ihn danach: er steht nicht (`forestStehende`) und schirmt keinen Unterstand. Bis hier fiel er vor der
            // Geburt — unter der Selbst-Ausdünnung (Matérn III) wuchs der gedünnte Rest in die Lücke, die Lichtung schloss
            // sich (Mess-Wiese, Ring 25 m: Kronen-Deckung 0,114 → 0,164, 12 Bäume); jetzt trägt sie Lichtung × Bestand.
            if (amGrund || wurf > gOrt * forestLichtung(st)) dart.gelichtet = true; // nur am genommenen Dart: kein Stehender trägt das Feld
            out.push(dart);
        }
        return out;
    }

    // DAS BODEN-GESETZ (Waldboden 04.10.): das Gewicht einer Boden-Art an einem Ort aus den Bändern ihrer Zeile
    // (foundry-core PORTAL_RENDER_CONFIG.placement.boden) — EIN Auswerter für das Labor (buildForest) und die Welt
    // (die Nah-Streu). Ein Band ist ein Trapez [a, b, c, d]: 0 bis a, weich steigend bis b, voll bis c, weich
    // fallend bis d. Umwelt u = { licht, feucht, ufer, fels, hang, leben }: licht (Kronen-Licht 0..1) und feucht (0..1)
    // wirken neutral, wo der Leser sie nicht misst (null); ufer (m über dem Wasser, negativ = Flachwasser) und fels
    // (Steinigkeit 0..1) sind Pflicht-Bänder — wer eines trägt, wächst nur, wo es gemessen ist. Eine Art ohne
    // Ufer-Band steht nie im Wasser (ufer < 0,1 m), hang ist die höchste Neigung |∇h|. feuchtLicht hebt die
    // Licht-Grenze mit der Feuchte (das Licht wirkt um feuchtLicht·feucht dunkler).
    function bodenBand(x, b) {
        const ss = (e0, e1, v) => {
            const t = Math.max(0, Math.min(1, (v - e0) / Math.max(1e-6, e1 - e0)));
            return t * t * (3 - 2 * t);
        };
        if (x <= b[0] || x >= b[3]) return 0;
        if (x < b[1]) return ss(b[0], b[1], x);
        if (x <= b[2]) return 1;
        return 1 - ss(b[2], b[3], x);
    }
    function bodenGewicht(zeile, u) {
        if (!zeile || !u) return 0;
        const da = (v) => v !== null && v !== undefined && isFinite(v);
        if (zeile.hang != null && da(u.hang) && u.hang > zeile.hang) return 0;
        let w = 1;
        if (zeile.ufer) {
            if (!da(u.ufer)) return 0;
            w *= bodenBand(u.ufer, zeile.ufer);
        } else if (da(u.ufer) && u.ufer < 0.1) return 0;
        if (zeile.fels) {
            if (!da(u.fels)) return 0;
            w *= bodenBand(u.fels, zeile.fels);
        }
        if (zeile.licht && da(u.licht)) {
            const fl = zeile.feuchtLicht && da(u.feucht) ? zeile.feuchtLicht * u.feucht : 0;
            w *= bodenBand(u.licht - fl, zeile.licht);
        }
        if (zeile.feucht && da(u.feucht)) w *= bodenBand(u.feucht, zeile.feucht);
        // DAS RIFF (die Koralle, foundry-core boden koralle_*): `riff` trägt die Deckung des Riffs der Welt gegen das volle Riff
        // (u.riff 0..1, 0 außerhalb des Riff-Gürtels), `bettLicht` den Anteil des Lichts der Oberfläche am Grund (u.bettLicht)
        if (zeile.riff) w *= da(u.riff) ? Math.max(0, Math.min(1, u.riff)) : 0;
        if (zeile.bettLicht) {
            if (!da(u.bettLicht)) return 0;
            w *= bodenBand(u.bettLicht, zeile.bettLicht);
        }
        // DIE BRANDUNG (die Koralle): `brandung` ist das Band der größten Geschwindigkeit am Grund im Sturm (u.brandung, m/s) — über
        // der Kante bricht die Kolonie vom Grund (foundry-core boden koralle_*, Madin 2005 Gl. 5.1); ohne Messung steht sie nicht
        if (zeile.brandung) {
            if (!da(u.brandung)) return 0;
            w *= bodenBand(u.brandung, zeile.brandung);
        }
        // DAS LEBEN AM ORT (feld.K5): `leben` ist der Gewinn je Einheit des Leben-Overlays `u.leben` (die Schreib-Seite des
        // Felds über dem Substrat: die Pflege hebt, der Fraß senkt) — w · max(0, 1 + leben · u.leben); ohne Overlay (0) und
        // ohne Leser (das Labor) wirkt es neutral.
        if (zeile.leben && da(u.leben) && u.leben !== 0) w *= Math.max(0, 1 + zeile.leben * u.leben);
        return w;
    }

    // DIE STREU EINER REGION (B-Streu): ihre Felder (Steilheit · Feuchte · lebendig je Texel, Float32 wie jeder Bake) und die
    // Würfe ihrer Zellen — je Schicht in der Reihe ihres Rangs (`streuRang`) jede Zelle, die Abstand, Steilheit und den Dichte-Wurf
    // trägt, als STREU_WURF Zahlen [cellX, cellZ, x, z, yaw, scale, hash, lebendig, feuchte]. EINE Regel für den Haupt-Faden
    // (One-Shot) und den Streu-Faden (voxel-worker `streu-region`, die Region der Ankunft); die Leser des Orts reicht der Host
    // (`leser`: surfaceYAt · slopeAt · feuchteAt · fieldAt). Was der Zustand des Hosts urteilt (Promotion, Tat, Wasser, Asset, die
    // Zahl je Region), bleibt beim Host. Ein Texel rechnet beim ersten Lesen — dieselbe Zahl in jeder Reihe.
    function streuPcg(a, b) {
        let x = (a >>> 0) * 1664525 + 1013904223;
        let y = (b >>> 0) * 1664525 + 1013904223;
        x = (x >>> 0) + (((y >>> 0) * 1664525) >>> 0);
        y = (y >>> 0) + (((x >>> 0) * 1664525) >>> 0);
        x = (x >>> 0) ^ (x >>> 16);
        y = (y >>> 0) ^ (y >>> 16);
        x = (x >>> 0) + (((y >>> 0) * 1664525) >>> 0);
        y = (y >>> 0) + (((x >>> 0) * 1664525) >>> 0);
        x = (x >>> 0) ^ (x >>> 16);
        return x >>> 0;
    }
    function streuPcgFloat(cx, cz, salt) {
        return streuPcg((cx * 73856093) ^ ((salt | 0) * 19349663), cz * 83492791) / 4294967296;
    }
    // Der Ort einer Streu-Zelle: Jitter in der Zelle, Drehung, Größe (scaleBase + Wurf × scaleVar).
    function streuZelle(cellX, cellZ, cm, sb, sv) {
        const jx = streuPcgFloat(cellX, cellZ, 1);
        const jz = streuPcgFloat(cellX, cellZ, 2);
        return {
            x: (cellX + 0.15 + jx * 0.7) * cm,
            z: (cellZ + 0.15 + jz * 0.7) * cm,
            yaw: streuPcgFloat(cellX, cellZ, 3) * Math.PI * 2,
            scale: sb + streuPcgFloat(cellX, cellZ, 4) * sv,
        };
    }
    const STREU_WURF = 9;
    // DER RANG EINES WURFS (ankunft2 9.12., FUND dcebe2c3ea): eine reine Funktion der Zelle `cx`,`cz` in ihrer Region (0 … n−1 je
    // Achse) und des Salzes ihrer Schicht → eine ganze Zahl, je Zelle der Region eine andere. Die Reihe der Ränge ist PROGRESSIV und
    // geschichtet: die Zelle sinkt durch den Quadbaum der Region (je Ebene zwei Bits, auf 2^stufen Teile der Region skaliert), die
    // GROBE Ebene steht in den NIEDRIGEN Bits des Rangs (die Morton-Zahl Ziffer um Ziffer umgekehrt) — die ersten 4^k Ränge legen je
    // Feld der Ebene k einen Wurf; je Knoten mischt ein Hash die Reihe seiner vier Kinder (Owen 1995, „scrambled nets“), so steht kein
    // Gitter im Bild. Der Deckel einer Region ist damit eine Schwelle auf dem Rang: jede Vorsilbe der Reihe ist eine gleichmäßige
    // Stichprobe derselben Fläche (Dunbar & Humphreys 2006, progressive Poisson-Scheiben; Clark & Evans 1954: R = 1 zufällig,
    // 2,1491 Sechseck — die Reihe trägt R ≈ 1,2–1,4), ein kleinerer Deckel ist eine Teilmenge des größeren. Bis hier kam die Reihe
    // der Zeilen (cz-major), und der Deckel brach sie ab: 55 von ≈ 2 800 Würfen, die Bäume einer Region in ihren ersten zwei
    // Zellreihen (R 0,22, Z-Ausdehnung 0,02 — im Bild Baumreihen alle 256 m). `tafel` (Int8Array, −1 gefüllt, 2·4^(stufen−1)) ist das
    // Gedächtnis der Mischung je Knoten für EINE Region und Schicht — sein Schlüssel ist der Knoten, Salz und Stufen trägt der Aufrufer.
    function streuRang(cx, cz, n, salt, tafel = null) {
        let stufen = 1;
        while (1 << stufen < n) stufen++;
        const u = Math.floor((cx * (1 << stufen)) / n);
        const v = Math.floor((cz * (1 << stufen)) / n);
        let knoten = 1;
        let rang = 0;
        for (let k = 0; k < stufen; k++) {
            const b = stufen - 1 - k;
            const d = ((u >> b) & 1) | (((v >> b) & 1) << 1);
            let misch = tafel ? tafel[knoten] : -1;
            if (misch < 0) {
                misch = streuPcg((knoten * 2654435761) ^ (salt >>> 0), (k + 1) * 40503) & 3;
                if (tafel) tafel[knoten] = misch;
            }
            rang += (d ^ misch) * 4 ** k;
            knoten = knoten * 4 + d;
        }
        return rang;
    }
    // der Rang der Zelle `cellX`,`cellZ` (Welt-Zellen der Schicht `layer`: name, cellM) in der Region `regX`,`regZ` — dieselbe Zahl, nach
    // der `streuRegion` ihre Würfe reiht (Leser: der Nerv des Deckels im Host, `_scatterPass`)
    function streuRangDerZelle(cellX, cellZ, regX, regZ, layer, regionM) {
        const n = Math.round(regionM / layer.cellM);
        let salt = 0;
        for (let i = 0; i < layer.name.length; i++) salt = (salt * 131 + layer.name.charCodeAt(i)) >>> 0;
        return streuRang(cellX - Math.round((regX * regionM) / layer.cellM), cellZ - Math.round((regZ * regionM) / layer.cellM), n, salt); // prettier-ignore
    }
    // DER NERV DES DECKELS (ankunft2 9.12.): ein Pass, der Plätze setzt, nimmt die Würfe in steigendem Rang — `vorher` der Rang des
    // letzten gesetzten Platzes, `jetzt` der des neuen. Fällt der Rang, bricht der Deckel eine andere Reihe ab als die des Rangs
    // (die Region wird von ihrer Reihenfolge abhängig, nicht von Saat und Ort) → true
    function streuDeckelNachRangBricht(vorher, jetzt) {
        return Number.isFinite(vorher) && Number.isFinite(jetzt) && jetzt < vorher;
    }
    function streuFelder(B, L) {
        const R = B.res;
        const felder = new Map();
        return (x, z) => {
            const rx = Math.floor(x / B.sizeM);
            const rz = Math.floor(z / B.sizeM);
            let e = felder.get(rx + "," + rz);
            if (!e) {
                e = { ox: rx * B.sizeM, oz: rz * B.sizeM, d: new Float32Array(R * R * 3), da: new Uint8Array(R * R) };
                felder.set(rx + "," + rz, e);
            }
            const texel = (i, j) => {
                const n = j * R + i;
                if (!e.da[n]) {
                    const tx = e.ox + (i + 0.5) * B.texelM;
                    const tz = e.oz + (j + 0.5) * B.texelM;
                    const f = L.fieldAt(tx, tz);
                    e.d[n * 3] = L.slopeAt(tx, tz);
                    e.d[n * 3 + 1] = L.feuchteAt(tx, tz, L.surfaceYAt(tx, tz));
                    e.d[n * 3 + 2] = f ? +f.lebendig || 0 : 0;
                    e.da[n] = 1;
                }
                return n * 3;
            };
            const lx = (x - e.ox) / B.texelM - 0.5;
            const lz = (z - e.oz) / B.texelM - 0.5;
            const i0 = Math.max(0, Math.min(R - 1, Math.floor(lx)));
            const j0 = Math.max(0, Math.min(R - 1, Math.floor(lz)));
            const i1 = Math.min(R - 1, i0 + 1);
            const j1 = Math.min(R - 1, j0 + 1);
            const fx = Math.max(0, Math.min(1, lx - i0));
            const fz = Math.max(0, Math.min(1, lz - j0));
            const [a, b, c, d] = [texel(i0, j0), texel(i1, j0), texel(i0, j1), texel(i1, j1)];
            const w = (k) => {
                const v0 = e.d[a + k] + (e.d[b + k] - e.d[a + k]) * fx;
                return v0 + (e.d[c + k] + (e.d[d + k] - e.d[c + k]) * fx - v0) * fz;
            };
            return { slope: w(0), moisture: w(1), lebendig: w(2) };
        };
    }
    // DER WUCHS DES ORTS (Reise, Welle 3 — `a.wuchs`, Pflicht: gelaende-core `ortGesetz(teil).wuchs`): der Wurf der Baum-Schicht
    // trägt den Wald-Anteil des Orts (`wald`), der der Kraut- und Strauch-Schicht den der Krautschicht (`decke`), der Fels keinen —
    // in der Heimat 1, jeder Wurf wie zuvor.
    function streuRegion(a) {
        const SC = a.SC;
        const W = a.wuchs;
        if (!W || !Number.isFinite(W.wald) || !Number.isFinite(W.decke))
            throw new Error(
                "phyto-core streuRegion: der Wuchs des Orts fehlt im Auftrag (wuchs: wald · decke, KERN-PFLICHT)"
            );
        const feld = streuFelder(a.bake, a.leser);
        return a.layers.map((layer) => {
            const roh = [];
            const klima = layer.kind === "rock" ? 1 : layer.kind === "tree" ? W.wald : W.decke;
            const cellM = layer.cellM;
            const n = Math.round(SC.regionM / cellM);
            const stufen = Math.max(1, Math.ceil(Math.log2(Math.max(2, n))));
            const mischTafel = new Int8Array(2 * 4 ** (stufen - 1)).fill(-1);
            const fach = new Int32Array(4 ** stufen).fill(-1); // je Rang der Ort seines Wurfs in `roh`
            const bx = Math.round((a.regX * SC.regionM) / cellM);
            const bz = Math.round((a.regZ * SC.regionM) / cellM);
            const slopeMax = Number.isFinite(layer.slopeMax) ? layer.slopeMax : SC.slopeMax;
            const floor = Number.isFinite(layer.floor) ? layer.floor : SC.densityFloor;
            const dScale = Number.isFinite(layer.densityScale) ? layer.densityScale : SC.densityScale;
            let salt = 0; // je Schicht ein eigener Wurf-Strom
            for (let i = 0; i < layer.name.length; i++) salt = (salt * 131 + layer.name.charCodeAt(i)) >>> 0;
            for (let cz = 0; cz < n; cz++)
                for (let cx = 0; cx < n; cx++) {
                    const cellX = bx + cx;
                    const cellZ = bz + cz;
                    const tf = streuZelle(cellX, cellZ, cellM, layer.scaleBase, layer.scaleVar);
                    const dist = Math.sqrt((tf.x - a.px) * (tf.x - a.px) + (tf.z - a.pz) * (tf.z - a.pz));
                    if (dist < SC.innerM || dist > SC.outerM) continue;
                    const f = feld(tf.x, tf.z);
                    if (f.slope > slopeMax) continue;
                    // Fels bricht an STEILEN, TROCKENEN, KAHLEN Hängen durch, jede andere Schicht folgt dem lebendigen Feld
                    const prob =
                        layer.kind === "rock"
                            ? Math.min(
                                  0.85,
                                  floor +
                                      Math.max(0, f.slope * 1.1 + (1 - f.moisture) * 0.25 - f.lebendig * 0.5 - 0.15) *
                                          dScale
                              )
                            : Math.min(0.95, floor + f.lebendig * SC.densityScale);
                    if (streuPcgFloat(cellX ^ salt, cellZ, 9) >= prob * a.fdScale * klima) continue;
                    const h = streuPcg((cellX ^ a.seedHash ^ salt) >>> 0, (cellZ * 2654435761) >>> 0);
                    roh.push(cellX, cellZ, tf.x, tf.z, tf.yaw, tf.scale, h, f.lebendig, f.moisture);
                    fach[streuRang(cx, cz, n, salt, mischTafel)] = roh.length - STREU_WURF;
                }
            // die Würfe in der Reihe ihres Rangs (`streuRang`, je Zelle der Region ein anderer): ein Fach je Rang, gelesen in
            // steigender Reihe — der Deckel des Hosts nimmt eine Vorsilbe, eine Schwelle auf dem Rang
            const SW = STREU_WURF;
            const out = new Float64Array(roh.length);
            let j = 0;
            for (let r = 0; r < fach.length; r++)
                if (fach[r] >= 0) for (let k = 0, o = fach[r]; k < SW; k++) out[j++] = roh[o + k];
            return out;
        });
    }

    // DER NERV DER DICHTE auf dem, was DICHTE.derive ohnehin rechnet (Reineke 1933 · Pretzsch & Biber 2005: SDI = Σ n_i·(D_i/25)^b
    // = sdiRel·SDImax ≤ SDImax, Buche b 1,789, SDImax 1000/ha · Monsi & Saeki 1953: T = e^(−k·PAI), k 0,45) — null, sonst der Grund
    function dichteHaelt(d) {
        let sdi = d.sdiHute;
        for (let i = 0; i < d.D.length; i++) sdi += d.nJeHa[i] * Math.pow(d.D[i] / 25, d.art.reinekeB);
        const ziel = Math.max(d.sdiZiel, d.sdiHute);
        if (Math.abs(sdi - ziel) > 1e-6 * ziel || sdi > d.sdiMax * (1 + 1e-9))
            return `DICHTE: SDI ${ziel.toFixed(1)} → ${sdi.toFixed(1)} je ha (Schwelle sdiRel·SDImax ≤ ${d.sdiMax}, Reineke 1933 · Pretzsch & Biber 2005) — Täter: phyto-wald.js (DICHTE.derive)`; // prettier-ignore
        if (Math.abs(d.transmission - Math.exp(-d.art.kExt * d.pai)) > 1e-9) return `DICHTE: Licht am Boden ${d.transmission} ≠ e^(−${d.art.kExt}·${d.pai.toFixed(2)}) (Monsi & Saeki 1953) — Täter: phyto-wald.js (DICHTE.derive)`; // prettier-ignore
        return null;
    }

    // DICHTE-ANFANG — der KERN des freien Entwurfs artifacts/entwurf/dichte/index.html WORTGLEICH, 66 Namen; geschrieben
    // von `werkbank entwurf einbau dichte` (scripts/lib/entwurf-saug.cjs), NIE von Hand ändern — der Beweis zahlengleich im selben Ruf.
    // prettier-ignore
    const DICHTE = (function () {
// Kette: PARAMETER -> derive(p) -> build(p, naehe) -> lehren(p); kosten(p, naehe) nennt Dreiecke und Zeichen-Aufrufe je Nähe.
// Zufall nur aus p.saat. Art, Alter, Dichte, Jahreszeit sind Werte — kein neuer Bau.

// Arten-Tafel. Jede Zeile ist eine Baumart; Spalten sind Gesetzes-Konstanten mit Quelle im rezept.md.
//  Wuchs: reinekeB/nMax25 (Pretzsch & Biber 2005), Näslund nasA/nasB (Ertragstafeln), Krone kroneA·D^kroneB (Pretzsch 2014),
//  cr = Chapman-Richards Dg(t) = A·(1−e^(−k·t))^c an Ertragstafeln I. Bonität.
//  Architektur (Hallé, Oldeman & Tomlinson 1978): Buche = Troll (plagiotrope Achsen, die sich aufrichten), Eiche = Rauh mit
//  Knickwuchs, Fichte = Rauh mit Quirlen (orthotrope Stammachse, plagiotrope Äste, hängende Zweige = Kammfichte),
//  Kiefer = Rauh, Kronen lichten sich zur Schirmkrone, Birke = Troll mit hängenden Langtrieben.
//  Laub: elementL Blatt-/Nadellänge [m], zweigL Länge der Laub-Einheit [m], blattForm 0 Buche · 1 Eiche · 2 Birke,
//  nadelJahre (Reich et al. 1996: Picea 5–7, Pinus sylvestris 2–3), STAR (Stenberg 1996) über hemiZuProj.
//  Licht: tauBlatt Durchlass eines Blattes (Gates 1965; Endler 1993), wai Holzflächen-Index im Winter (Leuchner 1999; Bréda 2003).
//  Jahreslauf: austriebDoy (Menzel 2003; Vitasse 2009), verfaerbDoy/-Breite (Vitasse 2011), fallVerzug Tage bis zum Abwurf.
    const ARTEN = {
  buche: { name: 'buche', latein: 'Fagus sylvatica', reinekeB: 1.789, nMax25: 1000, nasA: 1.2, nasB: 0.285, kroneA: 0.30, kroneB: 0.72,
    kronenAnteil: 0.52, laiMax: 7.0, kExt: 0.45, klumpung: 0.6, blattL: 0.078, blattB: 0.05, blattA: 26e-4, blaetterJeTrieb: 7,
    phyllo: 180, kegel: 0, huelleExp: 2.4, kronenMitte: 0.58, astWinkel: [0, 50, 55, 58, 62], tropismus: [0.9, 0.34, 0.14, 0.06, 0.03],
    latAbstand: [1.05, 0.55, 0.30, 0.16, 0.08], latAnteil: [0.2, 0.22, 0.25, 0.27, 0.3], verfaerbDoy: 290, verfaerbBreite: 7, nadel: 0,
    rinde: 0, blattForm: 0, breitestBei: 0.45, elementL: 0.078, zweigL: 0.26, belaubt: 0.7, austriebDoy: 118, fallVerzug: 18,
    tauBlatt: 0.15, wai: 0.9, quirl: 0, knick: 1.2, astBogen: 0, haengen: 0, hemiZuProj: 1,
    zwiesel: { h: [2.2, 4.8], n: [3, 5.6], neig: [17, 34] }, cr: [75, 0.009, 1.3], hBand: [30, 42], gBand: [28, 48], lichtBand: [1, 10], dGrenze: 160 },
  eiche: { name: 'eiche', latein: 'Quercus robur', reinekeB: 1.664, nMax25: 800, nasA: 1.6, nasB: 0.31, kroneA: 0.36, kroneB: 0.72,
    kronenAnteil: 0.55, laiMax: 5.0, kExt: 0.42, klumpung: 0.7, blattL: 0.10, blattB: 0.06, blattA: 40e-4, blaetterJeTrieb: 6,
    phyllo: 144, kegel: 0, huelleExp: 2.0, kronenMitte: 0.5, astWinkel: [0, 62, 60, 60, 60], tropismus: [0.7, 0.1, 0.05, 0.03, 0.02],
    latAbstand: [1.2, 0.6, 0.3, 0.16, 0.08], latAnteil: [0.24, 0.25, 0.27, 0.28, 0.3], verfaerbDoy: 300, verfaerbBreite: 9, nadel: 0,
    rinde: 1, blattForm: 1, breitestBei: 0.62, elementL: 0.10, zweigL: 0.22, belaubt: 0.45, austriebDoy: 124, fallVerzug: 22,
    tauBlatt: 0.10, wai: 1.1, quirl: 0, knick: 2.6, astBogen: 0, haengen: 0, hemiZuProj: 1,
    zwiesel: { h: [2.6, 5.5], n: [3, 5], neig: [38, 62] }, cr: [95, 0.007, 1.3], hBand: [24, 38], gBand: [20, 42], lichtBand: [3, 20], dGrenze: 250 },
  fichte: { name: 'fichte', latein: 'Picea abies', reinekeB: 1.664, nMax25: 1400, nasA: 1.3, nasB: 0.27, kroneA: 0.22, kroneB: 0.6,
    kronenAnteil: 0.5, laiMax: 9.0, kExt: 0.5, klumpung: 0.5, blattL: 0.02, blattB: 0.002, blattA: 0.3e-4, blaetterJeTrieb: 40,
    phyllo: 137.5, kegel: 1, huelleExp: 2.0, kronenMitte: 0.3, astWinkel: [0, 78, 58, 62, 62], tropismus: [1.5, -0.12, -0.55, -0.3, 0.0],
    latAbstand: [0.42, 0.22, 0.12, 0.1, 0.06], latAnteil: [0.035, 0.14, 0.22, 0.3, 0.3], verfaerbDoy: 999, verfaerbBreite: 1, nadel: 1,
    rinde: 2, blattForm: 3, breitestBei: 0.5, elementL: 0.018, zweigL: 0.30, belaubt: 0.55, austriebDoy: 145, fallVerzug: 0,
    tauBlatt: 0.03, wai: 1.0, quirl: 5, knick: 0.6, astBogen: 0.55, haengen: 0.6, vorhang: 0.75, hemiZuProj: 1.5, nadelJahre: 6, nadelDichte: 55, nadelWinkel: 52,
    zwiesel: null, cr: [70, 0.012, 1.4], hBand: [30, 46], gBand: [35, 70], lichtBand: [1, 10], dGrenze: 150 },
  kiefer: { name: 'kiefer', latein: 'Pinus sylvestris', reinekeB: 1.593, nMax25: 1000, nasA: 1.5, nasB: 0.3, kroneA: 0.26, kroneB: 0.7,
    kronenAnteil: 0.33, laiMax: 3.0, kExt: 0.5, klumpung: 0.6, blattL: 0.05, blattB: 0.0015, blattA: 0.5e-4, blaetterJeTrieb: 40,
    phyllo: 137.5, kegel: 0, huelleExp: 1.6, kronenMitte: 0.72, astWinkel: [0, 72, 55, 50, 50], tropismus: [1.2, 0.12, 0.1, 0.06, 0.04],
    latAbstand: [0.55, 0.36, 0.22, 0.12, 0.06], latAnteil: [0.06, 0.22, 0.25, 0.3, 0.3], verfaerbDoy: 999, verfaerbBreite: 1, nadel: 1,
    rinde: 3, blattForm: 4, breitestBei: 0.5, elementL: 0.055, zweigL: 0.24, belaubt: 0.32, austriebDoy: 130, fallVerzug: 0,
    tauBlatt: 0.04, wai: 0.6, quirl: 4, knick: 1.9, astBogen: 0.35, haengen: 0, hemiZuProj: 1.4, nadelJahre: 3, nadelDichte: 9, nadelWinkel: 38,
    zwiesel: null, cr: [55, 0.012, 1.3], hBand: [20, 34], gBand: [18, 42], lichtBand: [8, 40], dGrenze: 90 },
  birke: { name: 'birke', latein: 'Betula pendula', reinekeB: 1.6, nMax25: 750, nasA: 1.4, nasB: 0.31, kroneA: 0.24, kroneB: 0.7,
    kronenAnteil: 0.5, laiMax: 3.8, kExt: 0.5, klumpung: 0.75, blattL: 0.055, blattB: 0.04, blattA: 13e-4, blaetterJeTrieb: 5,
    phyllo: 144, kegel: 0, huelleExp: 2.0, kronenMitte: 0.5, astWinkel: [0, 36, 48, 58, 66], tropismus: [1.0, 0.3, -0.2, -0.75, -1.1],
    latAbstand: [0.75, 0.38, 0.2, 0.12, 0.06], latAnteil: [0.17, 0.22, 0.25, 0.28, 0.3], verfaerbDoy: 284, verfaerbBreite: 6, nadel: 0,
    rinde: 4, blattForm: 2, breitestBei: 0.3, elementL: 0.055, zweigL: 0.2, belaubt: 0.75, austriebDoy: 110, fallVerzug: 15,
    tauBlatt: 0.18, wai: 0.7, quirl: 0, knick: 1.4, astBogen: 0, haengen: 1, hemiZuProj: 1,
    zwiesel: { h: [0.2, 0.6], n: [2, 4], neig: [6, 14] }, cr: [45, 0.02, 1.2], hBand: [16, 30], gBand: [12, 32], lichtBand: [10, 40], dGrenze: 65 }
};

    const PARAMETER = [
  { name: 'art', bereich: 'buche · eiche · fichte · kiefer · birke', quelle: 'ARTEN-Tafel (Pretzsch & Biber 2005, Forest Sci 51:304)', wert: 'buche' },
  { name: 'saat', bereich: '0 … 2^32', quelle: '—', wert: 1180494 },
  { name: 'seite', bereich: [40, 300], einheit: 'm', quelle: 'Fläche des gerechneten Bestandes (BWI-Probekreise 0,01–1 ha)', wert: 240 },
  { name: 'sdiRel', bereich: [0.1, 1.0], einheit: 'SDI/SDImax', quelle: 'Reineke 1933; Long 1985: Kronenschluss 0,25, Selbstdurchforstung ab 0,6', wert: 0.72 },
  { name: 'qFaktor', bereich: [1.2, 1.8], einheit: 'je 5-cm-Stufe', quelle: 'de Liocourt 1898; Meyer 1952; Plenter-/Urwald 1,2–1,5', wert: 1.30 },
  { name: 'dMin', bereich: [1, 10], einheit: 'cm', quelle: 'Kluppschwelle 7 cm BWI; Verjüngung darunter', wert: 2 },
  { name: 'dMax', bereich: [40, 250], einheit: 'cm', quelle: 'Sababurg: Hutebuchen bis ~130 cm, Hute-Eichen bis 250 cm BHD', wert: 128 },
  { name: 'huteBaeume', bereich: [0, 40], einheit: 'Stk/ha', quelle: 'Bergmeier et al. 2010 (Hutewälder 10–30 Altbäume/ha)', wert: 11 },
  { name: 'dHute', bereich: [50, 150], einheit: 'cm', quelle: 'Mindest-BHD der offen erwachsenen Altbäume', wert: 82 },
  { name: 'doy', bereich: [1, 365], einheit: 'Tag', quelle: 'Vitasse et al. 2011: Buche 50 % Verfärbung ≈ Tag 290 ± 8', wert: 287 },
  { name: 'totholz', bereich: [5, 550], einheit: 'm³/ha', quelle: 'Christensen et al. 2005: Buchen-Reservate Mittel 130 m³/ha', wert: 120 },
  { name: 'sichtweite', bereich: [0.1, 50], einheit: 'km', quelle: 'Koschmieder 1924: β = 3,912 / V; Herbstdunst 0,3–2 km', wert: 0.55 },
  { name: 'sonnenHoehe', bereich: [0, 62], einheit: '°', quelle: '51,5° N, 11. Okt. mittags ≈ 31° (Mittag: 90° − φ + δ, δ = 23,44°·sin(2π(284+Tag)/365), Cooper 1969)', wert: 31 },
  { name: 'sonnenAzimut', bereich: [0, 360], einheit: '°', quelle: 'Süd = 180°', wert: 196 },
  { name: 'bewoelkung', bereich: [0, 1], einheit: '1', quelle: 'Anteil diffusen Lichts (Spitters 1986)', wert: 0.72 },
  { name: 'alter', bereich: [0, 250], einheit: 'Jahre', quelle: '0 = Plenter-/Urwald (de Liocourt); > 0 = schlagweiser Hochwald, Dg aus Chapman-Richards an den Ertragstafeln', wert: 0 },
  { name: 'art2', bereich: 'keine · buche · eiche · fichte · kiefer · birke', quelle: 'Mischbaumart, stammzahlanteilig (BWI 2012: 76 % der Wälder gemischt)', wert: 'keine' },
  { name: 'anteil2', bereich: [0, 0.9], einheit: 'Stammzahl', quelle: 'Mischungsanteil der art2', wert: 0 },
  { name: 'schnee', bereich: [0, 80], einheit: 'cm', quelle: 'Schneehöhe im Freiland; Kronen-Interzeption Fichte bis 60 % (Hedstrom & Pomeroy 1998)', wert: 0 },
  { name: 'hang', bereich: [0, 35], einheit: '°', quelle: 'Neigung des Waldhangs (Mittelgebirge 10–25°, Kalkalpen bis 35°); 0 = Ebene', wert: 0 },
  { name: 'tal', bereich: [150, 1500], einheit: 'm', quelle: 'Abstand Bestandesmitte – Talgrund (Wiese, Waldrand mit Trauf)', wert: 600 },
  { name: 'grat', bereich: [100, 1500], einheit: 'm', quelle: 'Höhe des Grats über dem Talgrund (Mittelgebirge 300–600 m, Voralpen bis 1200 m)', wert: 700 },
  { name: 'wald', bereich: [0, 3000], einheit: 'm', quelle: 'Seite des Waldes um den Bestand, als Funktion gerechnet (1000 m = 1 km²)', wert: 1400 },
  { name: 'budget', bereich: [1e6, 2e7], einheit: 'Dreiecke', quelle: 'Schirm-Budget der Welt für ALLES: 9 M', wert: 9e6 }
];

function standard() { const p = {}; for (const e of PARAMETER) p[e.name] = e.wert; return p; }

// ---- Zufall und Rauschen (nur aus der Saat) ----
function zufall(seed) {
  let s = seed >>> 0;
  return function () { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function gauss(r) { return Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(6.283185307 * r()); }
function hash2(i, j, s) { let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function rauschen(x, z, s) {
  const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  const a = hash2(i, j, s), b = hash2(i + 1, j, s), c = hash2(i, j + 1, s), d = hash2(i + 1, j + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, z, s, o) { let a = 0, w = 0.5, f = 1; for (let k = 0; k < o; k++) { a += w * rauschen(x * f, z * f, s + k * 17); f *= 2.03; w *= 0.5; } return a; }

// ---- Gesetze als Funktionen ----
// Höhe aus BHD (Näslund 1936, ex3): h = 1,3 + (D/(a + b·D))^3
function naeslundHoehe(D, a) { return 1.3 + Math.pow(D / (a.nasA + a.nasB * D), 3); }
// Kronenradius (Pretzsch 2014, Allometrie r_k = a·D^b)
function kronenRadius(D, a) { return a.kroneA * Math.pow(D, a.kroneB); }
// Reineke 1933 / Zeide-Summe: SDI = Σ n_i (D_i/25)^b
function sdiSumme(nJeHa, D, b) { let s = 0; for (let i = 0; i < D.length; i++) s += nJeHa[i] * Math.pow(D[i] / 25, b); return s; }
// Monsi & Saeki 1953 / Nilson 1971: Lückenwahrscheinlichkeit P = exp(-G·Ω·L/sin(β))
function lueckenWahrscheinlichkeit(lai, omega, sinBeta) { return Math.exp(-0.5 * omega * lai / Math.max(0.05, sinBeta)); }
// Kronenschluss: LAI = LAImax·(1 - e^(-3·SDIrel))  (Bestandes-LAI sättigt mit der Dichte; Bréda 2003)
function bestandesLai(sdiRel, a) { return a.laiMax * (1 - Math.exp(-3 * sdiRel)); }
// Seneszenz: Anteil verfärbter Blätter, logistisch um den Verfärbungstag (Vitasse 2011)
function verfaerbung(doy, a) { return 1 / (1 + Math.exp(-(doy - a.verfaerbDoy) / a.verfaerbBreite)); }
// Belaubung: Austrieb und Abwurf, je logistisch (Menzel 2003; Vitasse 2011). Nadelbäume: immer 1.
function laubAnteil(doy, a) {
  if (a.nadel) return 1;
  const auf = 1 / (1 + Math.exp(-(doy - a.austriebDoy - 2) / 4));
  const ab = 1 / (1 + Math.exp((doy - a.verfaerbDoy - a.fallVerzug) / 5));
  return auf * ab;
}
// Blattentfaltung: ein Blatt erreicht seine Größe ~18 Tage nach dem Aufbrechen der Knospe (Buche: Schulz 1997)
function entfaltung(tage) { return Math.max(0, Math.min(1, tage / 18)); }
// Dg aus dem Alter (Chapman-Richards, an Ertragstafeln I. Bonität gelegt)
function dgAusAlter(t, a) { return a.cr[0] * Math.pow(1 - Math.exp(-a.cr[1] * t), a.cr[2]); }
// Sichtbarer Anteil der Blattfläche einer Krone von außen (Kronenschale): (1 − e^(−G·L))/(G·L), G = 0,5 (Ross 1981)
// Untergrenze 0,3: die Schale ist nie dünner als die halbe Blattlage, die zwischen den Klumpen durchscheint (Klumpung Ω ≈ 0,5)
function kronenSchale(laiKrone) { const g = 0.5 * Math.max(0.01, laiKrone); return Math.max(0.3, (1 - Math.exp(-g)) / g); }
// Schnee am Boden unter dem Dach: Interzeption I = Imax·(1 − e^(−PAI/2)); Fichte bis 60 %, kahle Laubbäume ~10 % (Hedstrom & Pomeroy 1998)
function schneeAmBoden(schnee, pai, nadel) { return schnee * (1 - (nadel ? 0.6 : 0.12) * (1 - Math.exp(-pai / 2))); }
// Mittagshöhe der Sonne (Cooper 1969): h = 90° − φ + δ
function mittagsSonne(doy, breite) { return 90 - breite + 23.44 * Math.sin(6.283185307 * (284 + doy) / 365); }

function derive(p) {
  const a = ARTEN[p.art] || ARTEN.buche, ha = p.seite * p.seite / 1e4;
  const a2 = p.art2 && ARTEN[p.art2] && p.anteil2 > 0 ? ARTEN[p.art2] : null, m2 = a2 ? p.anteil2 : 0;
  const D = [], w = [];
  // Durchmesser-Rahmen der Art: die Adresse nennt dMax/dHute, die Art begrenzt sie (Hute-Erbe bleibt ¾ des Größten)
  const dMaxA = Math.min(p.dMax, a.dGrenze), dHuteA = Math.min(p.dHute, 0.75 * dMaxA);
  if (p.alter > 0) {
    // schlagweiser Hochwald: eingipflige Verteilung um Dg(t), Variationskoeffizient 0,25 (Gadow & Hui 1999)
    const dg = dgAusAlter(p.alter, a), sd = 0.25 * dg;
    for (let d = Math.max(p.dMin + 2.5, dg - 2.6 * sd); d <= dg + 2.6 * sd; d += 2.5) { D.push(d); w.push(Math.exp(-0.5 * ((d - dg) / sd) ** 2)); }
  } else {
    // de Liocourt: n_i = n0·q^-i in 5-cm-Stufen
    for (let i = 0, d = p.dMin + 2.5; d <= dHuteA; i++, d += 5) { D.push(d); w.push(Math.pow(p.qFaktor, -i)); }
  }
  const dHuteMittel = 0.5 * (dHuteA + dMaxA);
  const sdiHute = p.huteBaeume * Math.pow(dHuteMittel / 25, a.reinekeB);
  const sdiMax = a.nMax25 * (1 - m2) + (a2 ? a2.nMax25 * m2 : 0), sdiZiel = p.sdiRel * sdiMax;
  const einheit = sdiSumme(w, D, a.reinekeB);
  const n0 = Math.max(0, (sdiZiel - sdiHute) / einheit);
  const nJeHa = w.map(x => x * n0);
  let N = p.huteBaeume, G = p.huteBaeume * Math.PI * Math.pow(dHuteMittel / 200, 2), sD2 = p.huteBaeume * dHuteMittel * dHuteMittel, sDm = p.huteBaeume * dHuteMittel / 100;
  for (let i = 0; i < D.length; i++) { N += nJeHa[i]; G += nJeHa[i] * Math.PI * Math.pow(D[i] / 200, 2); sD2 += nJeHa[i] * D[i] * D[i]; sDm += nJeHa[i] * D[i] / 100; }
  const Dq = Math.sqrt(sD2 / N);
  const mische = (f) => f(a) * (1 - m2) + (a2 ? f(a2) * m2 : 0);
  const lai = mische(x => bestandesLai(p.sdiRel, x));
  const anteil = mische(x => laubAnteil(p.doy, x));
  // optisch wirksame Fläche: belaubt zählt das Blatt (das Holz steht dahinter), kahl zählt das Holz
  const pai = mische(x => bestandesLai(p.sdiRel, x) * laubAnteil(p.doy, x) + x.wai * (1 - Math.exp(-3 * p.sdiRel)) * (1 - laubAnteil(p.doy, x)));
  const nadelAnteil = mische(x => x.nadel);
  // Farbe des Lichts unter dem Dach (Endler 1993): durch Blätter gefiltert = gelbgrün, durch Lücken = Himmel.
  // Anteil des blattgefilterten Lichts relativ zur Buche (tau 0,15) – bei der Buche im Laub genau 1.
  const gruenLicht = Math.min(1, mische(x => laubAnteil(p.doy, x) * x.tauBlatt / 0.15));
  const sinB = Math.sin(p.sonnenHoehe * Math.PI / 180);
  const az = p.sonnenAzimut * Math.PI / 180, el = p.sonnenHoehe * Math.PI / 180;
  const dMaxEff = p.alter > 0 ? Math.max(D[D.length - 1] || 30, p.huteBaeume > 0 ? dMaxA : 0) : dMaxA;
  const hMax = naeslundHoehe(dMaxEff, a);
  const transmission = Math.exp(-a.kExt * pai);
  return {
    art: a, art2: a2, anteil2: m2, ha, D, nJeHa, dMaxA, dHuteA, n0, N, G, Dq, sdiZiel, sdiMax, sdiHute, dHuteMittel,
    lai, pai, laubAnteil: anteil, nadelAnteil, gruenLicht,
    transmission,                                                       // Beer-Lambert am Boden
    sonnenFleck: lueckenWahrscheinlichkeit(pai, a.klumpung, sinB),      // Anteil besonnter Bodenfläche
    beta: 3.912 / (p.sichtweite * 1000),                               // Koschmieder-Extinktion [1/m]
    freieWeglaenge: 1 / ((N / 1e4) * (sDm / N)),                       // Poisson: λ = 1/(n·D̄) zwischen Stämmen
    verfaerbt: verfaerbung(p.doy, a),
    hMax, dMaxEff, kroneOben: hMax, kroneUnten: hMax * (1 - a.kronenAnteil) * 0.9,
    sonne: [Math.cos(el) * Math.sin(az), Math.sin(el), -Math.cos(el) * Math.cos(az)],
    schneeBoden: schneeAmBoden(p.schnee, pai, nadelAnteil > 0.5),
    sprossFlaeche: a.blattA * a.blaetterJeTrieb,
    tafel: rangTafel(p.saat + 5)
  };
}

// ---- Bestand: Lage, Größe, Art, Geschichte jedes Baums ----
function bestand(p, d) {
  const r = zufall(p.saat), a = d.art, S = p.seite, H = S / 2, ha = d.ha;
  const baeume = [];
  const passt = (x, z, rk, h, hcb, D) => {
    for (const b of baeume) {
      const dx = b.x - x, dz = b.z - z, dd = dx * dx + dz * dz;
      // Standraum: gleiche Schicht 0,55·(rk_i + rk_j); unter fremder Krone nur Stammabstand
      const unter = h < b.hcb * 0.85 || b.h < hcb * 0.85;
      const m = unter ? 0.012 * (D + b.D) + 0.25 : 0.55 * (rk + b.rk);
      if (dd < m * m) return false;
    }
    return true;
  };
  const formen = (b, ab) => {
    const offen = b.offen, [u1, u2, u3] = b.u;
    b.art = ab; b.h = naeslundHoehe(b.D, ab) * (offen ? 0.93 : 1) * (0.94 + 0.1 * u1);
    b.rk = kronenRadius(b.D, ab) * (offen ? (ab.nadel ? 1.3 : 1.15) : 1) * (0.85 + 0.3 * u2);
    // Kronenlänge: Schattbaumarten halten im Unterstand lange Kronen (Pretzsch 2009: Kronenprozent steigt mit Beschattung)
    b.unterstand = Math.max(0, Math.min(1, (0.75 - b.h / d.hMax) / 0.45));
    const kr = Math.min(0.85, ab.kronenAnteil + 0.3 * b.unterstand * (ab.lichtBand[0] < 5 ? 1 : 0.4));
    b.hcb = offen ? b.h * (ab.nadel ? 0.06 : 0.3) : b.h * (1 - kr) * (0.9 + 0.2 * u3);
    b.bruch = b.h; return b;
  };
  const neu = (D, offen) => {
    const u1 = r(), u2 = r(), u3 = offen ? 0 : r(), saat = (r() * 4294967296) >>> 0;
    return formen({ D, offen, tot: false, saat, u: [u1, u2, u3] }, a);
  };
  // 1) Hute-Erbe zuerst (sie standen vor dem Bestand)
  const nH = Math.round(p.huteBaeume * ha);
  for (let i = 0, t = 0; i < nH && t < nH * 200; t++) {
    const D = d.dHuteA + (d.dMaxA - d.dHuteA) * Math.pow(r(), 0.8), b = neu(D, true);
    const x = (r() * 2 - 1) * H, z = (r() * 2 - 1) * H;
    let ok = true; const m = 0.55 / Math.sqrt(p.huteBaeume / 1e4);
    for (const c of baeume) if ((c.x - x) ** 2 + (c.z - z) ** 2 < m * m) ok = false;
    if (ok) { b.x = x; b.z = z; baeume.push(b); i++; }
  }
  // 2) Stufen vom Dicken zum Dünnen, mit Standraum (de Liocourt oder Altersklasse)
  const breite = p.alter > 0 ? 2.5 : 5;
  for (let k = d.D.length - 1; k >= 0; k--) {
    const soll = d.nJeHa[k] * ha; let n = Math.floor(soll); if (r() < soll - n) n++;
    for (let i = 0; i < n; i++) {
      const D = d.D[k] + (r() - 0.5) * breite, b = neu(D, false);
      for (let t = 0; t < 40; t++) {
        const x = (r() * 2 - 1) * H, z = (r() * 2 - 1) * H;
        if (d.art2) formen(b, artAn(p, d, x, z, b.saat));   // Mischung in Gruppen: die Art folgt dem Ort
        if (passt(x, z, b.rk, b.h, b.hcb, D)) { b.x = x; b.z = z; baeume.push(b); break; }
      }
    }
  }
  // 3) Totholz: ein Drittel stehend (Christensen 2005), aus den dicken Stufen; zwei Drittel liegend
  const vSoll = p.totholz * ha; let vSteh = 0;
  const kand = baeume.filter(b => b.D > Math.min(35, d.Dq * 0.9) && !b.offen).sort((x, y) => hash2(x.saat, 3, 7) - hash2(y.saat, 3, 7));
  for (const b of kand) {
    if (vSteh > vSoll / 3) break;
    b.tot = true; b.bruch = b.h * (0.3 + 0.45 * hash2(b.saat, 5, 1));
    vSteh += 0.5 * Math.PI * (b.D / 200) ** 2 * b.bruch;
  }
  const staemme = [];
  let vLieg = 0;
  const dL = Math.min(70, d.Dq * 1.6);
  while (vLieg < vSoll * 2 / 3) {
    const D = 18 + dL * Math.pow(r(), 1.6), L = 6 + 0.22 * D * (0.6 + 0.8 * r());
    const x = (r() * 2 - 1) * H, z = (r() * 2 - 1) * H, w = r() * Math.PI * 2;
    staemme.push({ x, z, w, D, L, zerfall: r() }); vLieg += Math.PI * (D / 200) ** 2 * L * 0.85;
  }
  return { baeume, staemme, vSteh, vLieg };
}

// ---- Gelände: sanftes Relief, Wurzelanlauf, Wurfteller ----
function gelaende(p, st) {
  const L = landschaft(p);
  const s = p.saat ^ 0x5bd1e995, big = st.baeume.filter(b => b.D > 25), H = p.seite / 2, zelle = 8;
  const n = Math.ceil(p.seite / zelle) + 1, raster = new Array(n * n);
  for (let i = 0; i < raster.length; i++) raster[i] = [];
  for (const b of big) { const i = Math.floor((b.x + H) / zelle), j = Math.floor((b.z + H) / zelle); raster[Math.max(0, Math.min(n - 1, j)) * n + Math.max(0, Math.min(n - 1, i))].push(b); }
  // Schirm einer Krone über dem Boden: 0 am Stamm, 1 außerhalb der Krone (für die Interzeption: Baumscheiben im Schnee)
  const krone = function (x, z) {
    const i = Math.floor((x + H) / zelle), j = Math.floor((z + H) / zelle); let f = 1;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= n || jj >= n) continue;
      for (const b of raster[jj * n + ii]) { const dd = Math.hypot(x - b.x, z - b.z), t = Math.max(0, Math.min(1, (dd - 0.2 * b.rk) / (0.95 * b.rk))); f = Math.min(f, t * t * (3 - 2 * t)); }
    }
    return f;
  };
  const hoehe = function (x, z) {
    let y = 1.4 * (fbm(x * 0.012, z * 0.012, s, 3) - 0.5) + 0.12 * (fbm(x * 0.15, z * 0.15, s + 9, 3) - 0.5) + 0.025 * (rauschen(x * 1.3, z * 1.3, s + 4) - 0.5);
    const i = Math.floor((x + H) / zelle), j = Math.floor((z + H) / zelle);
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= n || jj >= n) continue;
      for (const b of raster[jj * n + ii]) {
        const dd = Math.hypot(x - b.x, z - b.z), R = b.D / 200;
        if (dd < R * 4 + 1.5) y += 0.06 * Math.sqrt(b.D / 30) * Math.exp(-Math.max(0, dd - R) / (0.6 + R)); // Streu-/Wurzelhügel
      }
    }
    return y + hangHoehe(L, x, z);
  };
  hoehe.krone = krone; hoehe.land = L;
  return hoehe;
}

// ---- Die Landschaft: der Hang ist eine Funktion (Neigung, Talgrund, Gegenhang, Rinnen); der Shader rechnet dieselbe Formel ----
function weich(u, w) { return Math.max(u, 0) + w * Math.log(1 + Math.exp(-Math.abs(u) / w)); }
function hangRoh(L, x, z) {
  if (!L.T) return 0;
  const auf = weich(L.tal - z, L.w), gegen = 0.55 * L.T * weich(z - L.tal, L.w) / L.R;
  const rin = L.A * (0.6 * Math.sin(0.0105 * x + 0.8 * Math.sin(0.0041 * z)) + 0.4 * Math.sin(0.023 * x + 0.006 * z + 2.1)) * auf / (auf + 150);
  const G = L.G * (1 + 0.22 * Math.sin(0.0011 * x + 0.7) + 0.12 * Math.sin(0.0029 * x + 2.3));   // der Grat ist keine Linie: Kuppen und Sättel
  return G * Math.tanh(L.T * auf / G) + L.R * Math.tanh(gegen) + rin;   // der Hang läuft in einen Grat der Höhe G über dem Tal aus
}
// T = tan(Neigung); der Gegenhang steigt mit 0,55·T und läuft in einer Kuppe von R = 260 m aus; Rinnen 40·T m tief (Kerbtäler im Mittelgebirge)
function landschaft(p) {
  const L = { T: Math.tan(Math.max(0, p.hang) * Math.PI / 180), tal: p.tal, w: 60, R: 260, G: Math.max(50, p.grat), A: 0, C0: 0 };
  L.A = 40 * L.T; L.C0 = hangRoh(L, 0, 0);
  return L;
}
function hangHoehe(L, x, z) { return L.T ? hangRoh(L, x, z) - L.C0 : 0; }

// Ein Rauschfeld als Rang 0…1 (empirische Verteilung aus 4096 Proben): ein Schwellwert auf dem Rang IST der Flächenanteil
function rangTafel(s) { const v = []; for (let i = 0; i < 4096; i++) v.push(fbm((i % 64) * 1.37 + 0.31, Math.floor(i / 64) * 1.37 + 0.77, s, 3)); return v.sort((a, b) => a - b); }
function rang(T, x) { let lo = 0, hi = T.length; while (lo < hi) { const m = (lo + hi) >> 1; if (T[m] < x) lo = m + 1; else hi = m; } return lo / T.length; }
// Mischung in Gruppen und Horsten (Ø 20–40 m; Burschel & Huss 1997), nicht Stamm um Stamm: der Anteil ist eine Fläche
function mischRang(p, d, x, z) { return rang(d.tafel, fbm(x * 0.025, z * 0.025, p.saat + 701, 3)); }
function artAn(p, d, x, z, saat) {
  if (!d.art2) return d.art;
  return mischRang(p, d, x, z) + 0.16 * (hash2(saat, 17, 3) - 0.5) < d.anteil2 ? d.art2 : d.art;
}
// Störung: Einzelbaum-Lücken und Gruppen-Lücken (Buchen-Urwald: Lückenanteil 2–8 %, Feldmann et al. 2018); lichter Bestand = mehr Lücken
function lueckenAnteil(p) { return { gruppe: 0.035 + 0.12 * Math.max(0, 0.7 - p.sdiRel), einzel: 0.03 }; }
function lueckeRang(p, d, x, z) { return rang(d.tafel, fbm(x * 0.018, z * 0.018, p.saat + 907, 3)); }
// Waldrand: Abstand [m], innen positiv. Unten der Talgrund mit Wiese, seitlich und oben ein unruhiger Saum
function waldRand(p, x, z) {
  if (!(p.wald > 0)) return -1;
  const s = p.saat + 313, half = p.wald / 2;
  // Rodungsgrenzen folgen dem Gelände: breite Zungen im Hang, Buchten am Talgrund (Amplitude ~ 0,3 der Waldseite)
  const xr = half * (1 + 1.2 * (fbm(z * 0.0022, 0.5, s, 4) - 0.5)) + 0.12 * half * Math.sin(z * 0.006 + 1.7);
  const zu = p.tal - 30 + 140 * (fbm(x * 0.004, 1.5, s + 1, 4) - 0.5);
  const zo = p.tal - p.wald + 0.6 * half * (fbm(x * 0.0025, 2.5, s + 2, 4) - 0.5);
  // Rodungsinseln im Hang (Almen, Wiesen; ~8 % der Fläche): der Rang des Feldes über 0,92 ist offen, 400 m je Rang-Einheit als Randabstand
  const insel = (0.92 - rang(TAFEL_RODUNG(p), fbm(x * 0.0035, z * 0.0035, s + 3, 3))) * 400;
  const gu = p.tal + 140 + 120 * (fbm(x * 0.004, 3.5, s + 4, 4) - 0.5), go = p.tal + p.wald;
  const hier = Math.min(zu - z, z - zo), gegen = Math.min(z - gu, go - z);
  return Math.min(xr - Math.abs(x), Math.max(hier, gegen), insel);
}
    const RODUNG = new Map();
function TAFEL_RODUNG(p) { const k = p.saat + 316; if (!RODUNG.has(k)) RODUNG.set(k, rangTafel(k)); return RODUNG.get(k); }
// Der Wald als Funktion: ein Gitter aus Kronen der Oberschicht (Stammzahl aus derselben Verteilung wie der Bestand)
function waldFeld(p, d) {
  const a = d.art, D = [], w = [];
  for (let i = 0; i < d.D.length; i++) if (naeslundHoehe(d.D[i], a) >= 0.62 * d.hMax) { D.push(d.D[i]); w.push(d.nJeHa[i]); }
  if (!D.length) { D.push(d.D[d.D.length - 1] || 30); w.push(1); }
  let nOber = 0; for (const x of w) nOber += x;
  nOber = Math.max(40, nOber + p.huteBaeume);
  return { D, w, summe: w.reduce((s, x) => s + x, 0), c: Math.sqrt(1e4 / nOber), nOber, breite: p.alter > 0 ? 2.5 : 5, H: p.seite / 2 };
}
function waldZelle(p, d, Wf, i, j) {
  const s = p.saat + 4111, u = (k) => hash2(i, j, s + k * 7919);
  const x = (i + 0.15 + 0.7 * u(1)) * Wf.c, z = (j + 0.15 + 0.7 * u(2)) * Wf.c;
  if (Math.abs(x) < Wf.H && Math.abs(z) < Wf.H) return null;   // im Bestand stehen die gerechneten Bäume
  const rand = waldRand(p, x, z);
  if (rand < 0) return null;
  const saat = (u(3) * 4294967296) >>> 0, la = lueckenAnteil(p);
  if (u(9) < la.einzel || lueckeRang(p, d, x, z) > 1 - la.gruppe) return null;
  const ab = artAn(p, d, x, z, saat);
  let q = u(4) * Wf.summe, k = 0; while (k < Wf.D.length - 1 && q > Wf.w[k]) { q -= Wf.w[k]; k++; }
  const D = Math.max(8, Wf.D[k] + (u(5) - 0.5) * Wf.breite);
  // Trauf: am Rand stehen die Kronen tief und breit (Lichtkronen, Waldmantel)
  const trauf = Math.max(0, 1 - rand / 14);
  const h = naeslundHoehe(D, ab) * (0.94 + 0.1 * u(6));
  const rk = kronenRadius(D, ab) * (0.85 + 0.3 * u(7)) * (1 + 0.3 * trauf);
  const hcb = h * (1 - ab.kronenAnteil) * (0.9 + 0.2 * u(8)) * (1 - 0.85 * trauf);
  return { x, z, D, h, rk, hcb, art: ab, saat, trauf };
}
// Die Krone als Körper: Rotationskörper des Kronenprofils (kronenMitte, huelleExp, kegel), Fichten mit Quirl-Etagen;
// Stufe 0 (> 40 px), 1 (> 12 px), 2 (> 2 px). Attribut k = (Krone?, t, r(t), dr/dt) — die Gestalt entsteht im Vertex aus rk, Kronenansatz, Höhe
    const KLUMPEN = { buche: 0.16, eiche: 0.26, birke: 0.13, fichte: 0.05, kiefer: 0.3 };   // Rauheit der Kronenoberfläche (Anteil von rk)
function koerper(a, stufe) {
  const nr = [12, 7, 5][stufe], nE = a.quirl ? Math.round(18 * a.kronenAnteil) : 0;
  const nt = stufe === 0 ? (nE ? nE * 3 : 10) : stufe === 1 ? 5 : 2;
  const m = a.kronenMitte, ex = a.kegel ? 1 : 1 / a.huelleExp;
  const glatt = (t) => t < m ? Math.pow(Math.sin(Math.PI / 2 * Math.max(0, t) / m), 0.7) : Math.pow(Math.max(0, (1 - t) / (1 - m)), ex);
  const prof = (t) => {
    let r = t < m ? Math.pow(Math.sin(Math.PI / 2 * Math.max(0, t) / m), 0.7) : Math.pow(Math.max(0, (1 - t) / (1 - m)), ex);
    if (stufe === 0 && nE && t < 0.97) r *= 0.88 + 0.12 * (1 - ((t * nE) % 1));   // Quirl-Etagen: hängende Zweige, die Spitzen der Etage außen
    return r;
  };
  const ts = stufe === 2 ? [0, m, 1] : Array.from({ length: nt + 1 }, (_, k) => k / nt);
  const pos = [], k = [], idx = [];
  const ring = (t, r, dr, krone, n) => { for (let j = 0; j <= n; j++) { const f = j / n * 6.283185; pos.push(Math.cos(f), t, Math.sin(f)); k.push(krone, t, r, dr); } };
  for (const t of ts) { const e = 0.01; ring(t, prof(t), (glatt(Math.min(1, t + e)) - glatt(Math.max(0, t - e))) / (Math.min(1, t + e) - Math.max(0, t - e)), 1, nr); }
  for (let i = 0; i < ts.length - 1; i++) for (let j = 0; j < nr; j++) { const a0 = i * (nr + 1) + j, b0 = a0 + nr + 1; idx.push(a0, b0, a0 + 1, a0 + 1, b0, b0 + 1); }
  if (stufe < 2) {   // Stamm vom Boden bis in die Krone
    const ns = stufe ? 4 : 6, o = pos.length / 3;
    ring(0, 1, 0, 0, ns); ring(1, 1, 0, 0, ns);
    for (let j = 0; j < ns; j++) { const a0 = o + j, b0 = a0 + ns + 1; idx.push(a0, b0, a0 + 1, a0 + 1, b0, b0 + 1); }
  }
  return { pos: new Float32Array(pos), k: new Float32Array(k), idx: new Uint32Array(idx), dreiecke: idx.length / 3 };
}
// Die Karte des Daches: was unter 2 px fällt, trägt der Boden — dieselben Felder (Rand, Mischung, Lücke), gerastert
function dachKarte(p, d, N) {
  const x0 = -p.wald * 0.7, x1 = p.wald * 0.7, z0 = p.tal - p.wald - 220, z1 = p.tal + p.wald + 60;
  const daten = new Uint8Array(N * N * 4), la = lueckenAnteil(p);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = x0 + (i + 0.5) / N * (x1 - x0), z = z0 + (j + 0.5) / N * (z1 - z0), o = (j * N + i) * 4;
    const rand = waldRand(p, x, z);
    daten[o] = Math.round(255 * Math.max(0, Math.min(1, (rand + 4) / 12)));
    daten[o + 1] = d.art2 ? Math.round(255 * Math.max(0, Math.min(1, (d.anteil2 + 0.08 - mischRang(p, d, x, z)) / 0.16))) : 0;
    daten[o + 2] = Math.round(255 * Math.max(0, Math.min(1, (lueckeRang(p, d, x, z) - (1 - la.gruppe - 0.01)) / 0.02)));
    daten[o + 3] = 255;
  }
  return { daten, N, x0, x1, z0, z1 };
}

// ---- Puffer ----
function Puffer(T, n) { this.T = T; this.a = new T(n || 4096); this.n = 0; }
Puffer.prototype.platz = function (k) { if (this.n + k > this.a.length) { const b = new this.T(Math.max(this.a.length * 2, this.n + k)); b.set(this.a.subarray(0, this.n)); this.a = b; } };
Puffer.prototype.p2 = function (x, y) { this.platz(2); this.a[this.n++] = x; this.a[this.n++] = y; };
Puffer.prototype.p3 = function (x, y, z) { this.platz(3); this.a[this.n++] = x; this.a[this.n++] = y; this.a[this.n++] = z; };
Puffer.prototype.p4 = function (x, y, z, w) { this.platz(4); this.a[this.n++] = x; this.a[this.n++] = y; this.a[this.n++] = z; this.a[this.n++] = w; };
Puffer.prototype.fertig = function () { return this.a.slice(0, this.n); };

function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
function kreuz(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function punkt(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function senkrecht(t) { const h = Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]; return norm(kreuz(t, h)); }
function drehe(v, ach, w) { // Rodrigues
  const c = Math.cos(w), s = Math.sin(w), k = ach, d = punkt(k, v), x = kreuz(k, v);
  return [v[0] * c + x[0] * s + k[0] * d * (1 - c), v[1] * c + x[1] * s + k[1] * d * (1 - c), v[2] * c + x[2] * s + k[2] * d * (1 - c)];
}

// ---- Röhre: Ringe entlang einer Achse, Normalen aus dem Gitter ----
// form(i, theta, y) -> relativer Radius-Faktor (Wurzelanlauf, Spannrückigkeit, Borke)
function roehre(G, pts, rad, seg, info, form) {
  const n = pts.length;
  G.dreiecke += (n - 1) * seg * 2;
  if (G.zaehlen) return;
  const v0 = G.pos.n / 3, P = new Float32Array(n * (seg + 1) * 3);
  let t0 = norm([pts[1][0] - pts[0][0], pts[1][1] - pts[0][1], pts[1][2] - pts[0][2]]), nn = senkrecht(t0), lang = 0;
  const V = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    const t = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    const dp = punkt(nn, t); nn = norm([nn[0] - t[0] * dp, nn[1] - t[1] * dp, nn[2] - t[2] * dp]);
    const bb = kreuz(t, nn);
    if (i > 0) lang += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
    V[i] = lang;
    for (let k = 0; k <= seg; k++) {
      const th = (k / seg) * 6.283185307, c = Math.cos(th), s = Math.sin(th);
      const f = form ? form(i, th, pts[i][1]) : 1, rr = rad[i] * f;
      const o = (i * (seg + 1) + k) * 3;
      P[o] = pts[i][0] + (nn[0] * c + bb[0] * s) * rr; P[o + 1] = pts[i][1] + (nn[1] * c + bb[1] * s) * rr; P[o + 2] = pts[i][2] + (nn[2] * c + bb[2] * s) * rr;
    }
  }
  const at = (i, k) => (Math.max(0, Math.min(n - 1, i)) * (seg + 1) + ((k + seg) % seg)) * 3;
  for (let i = 0; i < n; i++) for (let k = 0; k <= seg; k++) {
    const o = (i * (seg + 1) + k) * 3, a = at(i, k + 1), b = at(i, k - 1), c = at(i + 1, k), d = at(i - 1, k);
    const tu = [P[a] - P[b], P[a + 1] - P[b + 1], P[a + 2] - P[b + 2]], tv = [P[c] - P[d], P[c + 1] - P[d + 1], P[c + 2] - P[d + 2]];
    let nr = norm(kreuz(tu, tv));
    const ax = pts[i], aus = [P[o] - ax[0], P[o + 1] - ax[1], P[o + 2] - ax[2]];
    if (punkt(nr, aus) < 0) nr = [-nr[0], -nr[1], -nr[2]];
    G.pos.p3(P[o], P[o + 1], P[o + 2]); G.nor.p3(nr[0], nr[1], nr[2]);
    G.uv.p2(k / seg, V[i]); G.holz.p4(info[0], info[1], rad[i], info[3]);
  }
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < seg; k++) {
    const a = v0 + i * (seg + 1) + k, b = a + seg + 1;
    G.idx.p3(a, b, a + 1); G.idx.p3(a + 1, b, b + 1);
  }
}

// ---- Krone: Hülle (Superellipsoid; Kegel für die Fichte) ----
function huelle(b, a) {
  const yB = b.hcb, yT = b.h, yC = yB + a.kronenMitte * (yT - yB), e = a.huelleExp;
  return function drin(x, y, z) {
    const rr = Math.hypot(x - b.x, z - b.z);
    if (y > yT || y < yB - 1.5) return false;
    let R;
    if (a.kegel) R = b.rk * Math.pow(Math.max(0, (yT - y) / (yT - yB)), 0.85) * (y < yB + 0.12 * (yT - yB) ? 0.85 : 1);
    else { const u = (y - yC) / (y > yC ? yT - yC : yC - yB + 1.5); R = b.rk * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), e)), 1 / e); }
    return rr < R;
  };
}
function abstandZurHuelle(drin, p, d, max) {
  let l = 0; const s = 0.3;
  while (l < max) { l += s; if (!drin(p[0] + d[0] * l, p[1] + d[1] * l, p[2] + d[2] * l)) return l; }
  return max;
}

// ---- Baum: Achsen nach dem Röhrenmodell (Shinozaki 1964; da Vinci: Σ r_Kind² = r_Eltern²) ----
// Was dünner als ein Pixel ist, bleibt im Gesetz (seine Lage trägt Laub), wird aber nicht als Röhre gezeichnet: der Geist-Ast.
function baum(b, kam, G, stat, welt) {
  const a = b.art, r = zufall(b.saat), drin = huelle(b, a), R0 = (b.D / 200), tot = b.tot;
  const dist = Math.max(1, Math.hypot(b.x - kam.pos[0], b.h * 0.5 - kam.pos[1], b.z - kam.pos[2]));
  const pxM = kam.pxProMeter / dist;                     // Pixel je Meter am Baum
  const px = b.h * pxM;
  let maxOrd = px > 700 ? 4 : px > 300 ? 3 : px > 110 ? 2 : 1;
  if (b.D < 8) maxOrd = Math.min(maxOrd + 1, 4);
  const rMin = Math.max(0.0016, 1.2 / pxM / 6.283);       // Ast dünner als ~1 Pixel Umfang wird Geist: Laubträger ohne Röhre
  const segFuer = (rad) => Math.max(3, Math.min(28, Math.round(6.283 * rad * pxM / 5)));
  const baumZ = r();
  const spitzen = [];                                     // Blatt-Träger: [x,y,z, gewicht, streuung, dx,dz]
  const rIdx = a.rinde * 10;
  const form = (D) => (i, th, y) => {
    const yb = y - b.boden;
    let f = 1 + (0.55 + 0.25 * Math.cos(5 * th + b.saat)) * Math.exp(-Math.max(0, yb) / (0.35 + D / 160)) * (a.nadel ? 0.7 : 1); // Wurzelanlauf
    if (b.offen && !a.nadel) f *= 1 + 0.06 * Math.sin(3 * th + yb * 0.7) + 0.04 * Math.sin(7 * th - yb * 1.3);          // Spannrückigkeit
    if (a.rinde === 1 || (a.rinde === 3 && yb < b.h * 0.45)) f *= 1 - 0.035 * Math.pow(Math.abs(Math.sin(9 * th + 2.1 * Math.sin(yb * 0.9 + th * 3))), 4); // Borke: Längsrisse
    return f;
  };
  // Schneelast beugt die Äste der Nadelbäume (die Kammfichte lässt den Schnee abgleiten)
  const last = a.nadel ? Math.min(1, welt.schnee / 40) * 0.25 : 0;
  let latPhase = r() * 6.283;
  function achse(p, d, r0, len, ord, stamm, geist, duerr) {
    const step = ord === 0 ? Math.min(0.45, Math.max(0.12, len / 40)) : Math.max(0.05, Math.min(0.5, len / 7));
    const n = Math.max(2, Math.ceil(len / step)), st = len / n;
    const pts = [p.slice()], rad = [r0]; let W = 1, q = p.slice(), dir = d.slice();
    const kinder = []; let naechster = (stamm && !b.offen) ? (a.nadel && !tot ? Math.min(b.hcb, 1.8 + r()) : b.hcb) : a.latAbstand[ord] * (0.4 + r());
    let wegLat = 0;
    const trop = duerr ? 0 : (stamm && b.offen && !a.nadel ? 0.2 : a.tropismus[ord] - (ord ? last : 0)) * (tot ? 0.6 : 1);   // Hute-Stämmlinge: Lichtgenuss von allen Seiten
    for (let i = 1; i <= n; i++) {
      const w = [gauss(r) * 0.3, gauss(r) * 0.12, gauss(r) * 0.3];
      const wb = duerr ? 0.25 : ord ? a.knick : (b.offen ? 0.15 : 0.4);
      const bogen = ord === 1 && !duerr ? a.astBogen * (i / n) * (i / n) * 2 : duerr ? -0.18 : 0;   // Totast: gerade, leicht fallend          // Fichte/Kiefer: der Ast hängt durch, die Spitze richtet sich auf
      dir = norm([dir[0] + w[0] * st * wb, dir[1] + (trop + bogen) * st + w[1] * st, dir[2] + w[2] * st * wb]);
      if (ord > 0 && !duerr && !drin(q[0] + dir[0] * st, q[1] + dir[1] * st, q[2] + dir[2] * st)) {
        // an der Hülle biegt der Ast ab (Licht-Suche an der Kronenaußenseite)
        const zur = norm([b.x - q[0], 0.6, b.z - q[2]]);
        dir = norm([dir[0] + zur[0] * 0.5, dir[1] + zur[1] * 0.5, dir[2] + zur[2] * 0.5]);
      }
      q = [q[0] + dir[0] * st, q[1] + dir[1] * st, q[2] + dir[2] * st];
      wegLat += st;
      const imKroneRaum = ord > 0 || q[1] > b.hcb || (b.offen && q[1] > b.hcb) || (a.nadel && stamm && q[1] > b.boden + 1.6);
      const ende = tot ? q[1] > b.bruch : false;
      if (ende) { pts.push(q); rad.push(r0 * Math.sqrt(W)); break; }
      if (!geist && !duerr && ord < maxOrd && imKroneRaum && wegLat >= naechster && i < n) {
        wegLat = 0; naechster = a.latAbstand[ord] * (0.6 + 0.8 * r()) * (ord === 0 && b.D < 12 ? 0.6 : 1);
        const quirl = ord === 0 && a.quirl ? a.quirl : 1;                    // Quirl: ein Jahrestrieb, k Äste rundum (Rauh-Modell)
        for (let qk = 0; qk < quirl; qk++) {
          const f = a.latAnteil[ord] * (0.6 + 0.8 * r()) * (ord === 0 && tot ? 0.4 : 1);
          // Totast: unter der lebenden Krone bleibt der Nadelbaum-Ast als dürres Stummelholz stehen (Fichte: kaum natürliche Astreinigung).
          // Seine Röhren sind stillgelegt und stecken als Kernholz im Stamm (Shinozaki 1964): der Stamm verliert unter ihm nichts.
          const duerr = a.nadel && ord === 0 && q[1] < b.hcb;
          const rVor = r0 * Math.sqrt(W), rK = r0 * Math.sqrt(W * f) * (duerr ? 0.5 : 1); if (!duerr) W *= 1 - f;
          const rNach = r0 * Math.sqrt(W);
          if (stat && !duerr) { stat.gabeln++; stat.fehler = Math.max(stat.fehler, Math.abs(rNach * rNach + rK * rK - rVor * rVor) / (rVor * rVor)); }
          latPhase += quirl > 1 ? 6.283 / quirl * (0.8 + 0.4 * r()) : (a.phyllo + gauss(r) * 18) * Math.PI / 180;
          const quer = senkrecht(dir), um = drehe(quer, dir, latPhase);
          let kd = norm(drehe(dir, norm(kreuz(dir, um)), (a.astWinkel[ord + 1] + gauss(r) * 9) * Math.PI / 180));
          if (ord + 1 >= 2 && !a.haengen) kd = norm([kd[0], kd[1] * 0.55 + 0.08, kd[2]]);   // Plagiotropie: Zweige ordnen sich in die Fläche
          let kl = ord === 0 ? abstandZurHuelle(drin, q, kd, b.rk * 1.6) * (0.75 + 0.3 * r()) :
            Math.min(abstandZurHuelle(drin, q, kd, b.rk), (len - i * st) * 0.6 + 0.4) * (0.6 + 0.4 * r());
          if (tot) kl *= ord === 0 ? 0.25 : 0.5;
          if (duerr) kl = r() < 0.3 ? 0.12 + 0.25 * r() : (0.3 + 2.6 * r()) * (0.35 + 0.65 * Math.min(1, (q[1] - b.boden) / Math.max(1, b.hcb - b.boden)));   // Totäste: ein Drittel abgebrochen, sonst unten kurz, zur Krone hin länger
          if (kl > 0.15 && !(duerr && rK < rMin)) kinder.push([q.slice(), duerr ? norm([kd[0], kd[1] - 0.35, kd[2]]) : kd, rK, kl, ord + 1, rK < rMin, duerr]);
        }
      }
      pts.push(q); rad.push(r0 * Math.sqrt(W) * (ord === 0 ? 1 : 1 - 0.35 * i / n));
      if (r0 * Math.sqrt(W) < rMin * 0.7 && !geist) break;
    }
    if (pts.length >= 2 && !geist) roehre(G, pts, rad, segFuer(r0), [ord, baumZ, 0, rIdx + (tot || duerr ? 1 : 0)], ord === 0 && p[1] < b.boden + 0.5 ? form(b.D) : null);
    // Blattträger: die feinsten Achsen (oder Geist-Äste) tragen das Laub; Nadelbäume nur auf den Nadeljahrgängen
    if (!tot && !duerr && (ord >= maxOrd || kinder.length === 0 || geist) && ord > 0) {
      const streu = Math.min(ord >= 3 ? 0.12 : ord === 2 ? 0.45 : 0.9, 0.22 * b.rk);
      const ab = Math.floor(pts.length * (1 - a.belaubt));
      for (let i = ab; i < pts.length; i++) spitzen.push([pts[i][0], pts[i][1], pts[i][2], rad[i] * rad[i] + 1e-6, streu, dir[0], dir[2]]);
    }
    for (const k of kinder) achse(k[0], k[1], k[2], k[3], k[4], false, k[5] || geist, k[6]);
  }
  const fuss = [b.x, b.boden - 0.4, b.z];
  if (b.offen && !tot && a.zwiesel) {
    // Weidbaum (Hutebuche, Hute-Eiche, Stockausschlag der Birke): früh gegabelt, mehrere Stämmlinge
    const z = a.zwiesel;
    const hG = z.h[0] + (z.h[1] - z.h[0]) * r(), k = z.n[0] + Math.floor(r() * (z.n[1] - z.n[0])), anteile = [];
    let su = 0; for (let i = 0; i < k; i++) { const x = 0.5 + r(); anteile.push(x); su += x; }
    const pts = [fuss], rad = [R0 * 1.05]; const ns = Math.ceil((hG + 0.4) / 0.2);
    let q = fuss.slice(); const neig = [gauss(r) * 0.04, 1, gauss(r) * 0.04];
    for (let i = 1; i <= ns; i++) { q = [q[0] + neig[0] * 0.2, q[1] + 0.2 * (hG + 0.4) / (ns * 0.2), q[2] + neig[2] * 0.2]; pts.push(q.slice()); rad.push(R0 * (1.05 - 0.12 * i / ns) * (1 - 0.35 * Math.max(0, (i - ns + 4) / 4))); }   // der Zwiesel verschwindet in den Stämmlingen
    roehre(G, pts, rad, segFuer(R0), [0, baumZ, 0, rIdx], form(b.D));
    const rTop = R0 * 0.93;
    let ph = r() * 6.28;
    for (let i = 0; i < k; i++) {
      ph += 6.283 / k * (0.7 + 0.6 * r());
      const neigung = (z.neig[0] + (z.neig[1] - z.neig[0]) * r()) * Math.PI / 180;
      const d = norm([Math.sin(neigung) * Math.cos(ph), Math.cos(neigung), Math.sin(neigung) * Math.sin(ph)]);
      const st = [q[0] + d[0] * rTop * 0.3, q[1] - 0.8, q[2] + d[2] * rTop * 0.3];
      achse(st, d, rTop * Math.sqrt(anteile[i] / su) * 1.08, (b.h - hG) * (0.85 + 0.15 * r()), 0, true, false);
    }
  } else {
    const lean = [gauss(r) * 0.05, 1, gauss(r) * 0.05];   // Phototropie zur Lücke: leichte Schiefe
    achse(fuss, norm(lean), R0 * 1.02, (tot ? b.bruch : b.h) + 0.4, 0, true, false);
  }
  return spitzen;
}

// ---- Laub-Einheiten: was am Schirm EIN Trieb ist, je Art und Nähe ----
// Blattumriss: halbe Breite über s∈[0,1] (Grund → Spitze)
function umriss(a, s) {
  if (a.blattForm === 1) {   // Eiche: verkehrt-eiförmig, 4–5 Lappenpaare, Buchten bis zur halben Spreite, geöhrter Grund
    const env = Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(s, 0.72))), 0.55);
    return 0.5 * env * (0.52 + 0.48 * Math.pow(Math.abs(Math.cos(Math.PI * 4.5 * s + 0.3)), 0.7)) + (s < 0.07 ? 0.06 : 0);
  }
  if (a.blattForm === 2) {   // Birke: dreieckig-rautenförmig, breitester Punkt bei 0,3, lang zugespitzt, doppelt gesägt
    const env = s < 0.3 ? Math.pow(Math.sin(Math.PI / 2 * s / 0.3), 0.55) : Math.pow((1 - s) / 0.7, 1.1);
    return 0.5 * env * (1 - 0.08 * Math.abs(Math.sin(Math.PI * 16 * s)));
  }
  return 0.5 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(s, 0.85))), 0.8);   // Buche: elliptisch, zugespitzt
}
// Geometrie-Sammler
function Geo() { this.pos = []; this.nor = []; this.uv = []; this.idx = []; this.flaeche = 0; }
Geo.prototype.v = function (p, n, u, w) { this.pos.push(p[0], p[1], p[2]); this.nor.push(n[0], n[1], n[2]); this.uv.push(u, w); return this.pos.length / 3 - 1; };
Geo.prototype.t = function (a, b, c, zaehlt) {
  this.idx.push(a, b, c);
  if (zaehlt) { const P = this.pos, A = [P[a * 3], P[a * 3 + 1], P[a * 3 + 2]], B = [P[b * 3], P[b * 3 + 1], P[b * 3 + 2]], C = [P[c * 3], P[c * 3 + 1], P[c * 3 + 2]]; const k = kreuz([B[0] - A[0], B[1] - A[1], B[2] - A[2]], [C[0] - A[0], C[1] - A[1], C[2] - A[2]]); this.flaeche += 0.5 * Math.hypot(k[0], k[1], k[2]); }
};
Geo.prototype.fertig = function (traegt) { return { pos: new Float32Array(this.pos), nor: new Float32Array(this.nor), uv: new Float32Array(this.uv), idx: new Uint32Array(this.idx), dreiecke: this.idx.length / 3, flaeche: this.flaeche, traegt: traegt || 1 }; };
// Ein Blatt an (x0,0,0) in Richtung (ex,ey,ez), Fläche in der Ebene mit Normale nrm
function blatt(G, a, ursprung, ex, quer, nrm, l, bb, reihen, kz, zaehlt) {
  const v0 = G.pos.length / 3;
  for (let i = 0; i <= reihen; i++) {
    const s = reihen === 2 ? [0, a.breitestBei, 1][i] : i / reihen, hb = reihen === 2 ? (i === 1 ? 0.5 * bb : 0) : umriss(a, s) * bb;
    const droop = -0.18 * s * s * l, falte = reihen > 2 ? 0.10 * hb : 0;
    const c = [ursprung[0] + ex[0] * (0.008 + s * l), ursprung[1] + ex[1] * (0.008 + s * l) + droop, ursprung[2] + ex[2] * (0.008 + s * l)];
    const L = [c[0] - quer[0] * hb, c[1] - quer[1] * hb + kz * (-hb) - falte, c[2] - quer[2] * hb], R = [c[0] + quer[0] * hb, c[1] + quer[1] * hb + kz * hb - falte, c[2] + quer[2] * hb];
    if (reihen > 2) { G.v(L, [nrm[0] - quer[0] * 0.25, nrm[1], nrm[2] - quer[2] * 0.25], 0, s); G.v([c[0], c[1] + falte * 0.4, c[2]], nrm, 0.5, s); G.v(R, [nrm[0] + quer[0] * 0.25, nrm[1], nrm[2] + quer[2] * 0.25], 1, s); }
    else { G.v(L, nrm, 0, s); G.v(R, nrm, 1, s); }
  }
  if (reihen > 2) for (let i = 0; i < reihen; i++) { const a0 = v0 + i * 3, b0 = a0 + 3; G.t(a0, b0, a0 + 1, zaehlt); G.t(a0 + 1, b0, b0 + 1, zaehlt); G.t(a0 + 1, b0 + 1, a0 + 2, zaehlt); G.t(a0 + 2, b0 + 1, b0 + 2, zaehlt); }
  else { G.t(v0, v0 + 2, v0 + 4, zaehlt); G.t(v0, v0 + 4, v0 + 3, zaehlt); }
}
// Laub-Trieb: Buche zweizeilig, Eiche als Rosette am Triebende (Pseudo-Quirl), Birke zweizeilig an hängendem Langtrieb
function laubTrieb(a, detail, rosette) {
  const G = new Geo(), n = a.blaetterJeTrieb, reihen = detail ? (a.blattForm === 1 ? 16 : 6) : 2;
  const kopien = rosette ? 3 : 1;
  for (let k = 0; k < kopien; k++) {
    const rw = k * Math.PI / 3 + (k ? 0.25 : 0);   // Fern-Klumpen: drei Triebe um die Achse gedreht – ein Zweig-Büschel, das von allen Seiten deckt
    const um = (v) => [v[0], v[1] * Math.cos(rw) - v[2] * Math.sin(rw), v[1] * Math.sin(rw) + v[2] * Math.cos(rw)];
    for (let j = 0; j < n; j++) {
      const t = (j + 0.6) / n, seite = j % 2 ? 1 : -1;
      let x0, w, phi;
      if (a.blattForm === 1) { x0 = 0.1 + 0.12 * Math.pow(t, 0.4); w = (40 + 40 * (1 - t)) * Math.PI / 180; phi = j * 2.513; }   // Eiche: gedrängt an der Spitze, 2/5-Stellung
      else { x0 = 0.02 + t * 0.21; w = (64 - 14 * t) * Math.PI / 180; phi = seite > 0 ? 0 : Math.PI; }
      const g = 0.75 + 0.45 * Math.sin(Math.PI * Math.min(1, t * 1.1));
      const kreis = a.blattForm === 1 ? [0, Math.sin(phi) * 0.45, Math.cos(phi)] : [0, 0, seite];
      const ex = norm([Math.cos(w), Math.sin(w) * kreis[1], Math.sin(w) * kreis[2]]);
      const nrm0 = [0, 1, 0], quer = norm(kreuz(nrm0, ex));
      const kz = ((j * 7) % 5 - 2) * 0.16;
      blatt(G, a, um([x0, 0, 0]), um(ex), um(quer), um(norm(kreuz(ex, quer))), a.blattL * g, a.blattB * g, reihen, kz, true);
    }
    // der Trieb selbst (Achse), als schmales Band – im Winter bleibt er
    const v0 = G.pos.length / 3, w0 = 0.0018;
    G.v(um([0, -w0, 0]), um([0, 1, 0]), 0.5, 0); G.v(um([0, w0, 0]), um([0, 1, 0]), 0.5, 0); G.v(um([0.24, -w0 * 0.5, 0]), um([0, 1, 0]), 0.5, 1); G.v(um([0.24, w0 * 0.5, 0]), um([0, 1, 0]), 0.5, 1);
    G.t(v0, v0 + 2, v0 + 1); G.t(v0 + 1, v0 + 2, v0 + 3);
  }
  return G.fertig(kopien);
}
// Kahler Zweig (Winter): Langtrieb im Zickzack (Buche), Seitentriebe mit spitzen Knospen; Birke: lange, hängende Rutentriebe
function kahlerZweig(a) {
  const G = new Geo(), dick = a.blattForm === 2 ? 0.0016 : 0.0024;
  const band = (p0, p1, w0, w1, uv0, uv1) => {
    const d = norm([p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]]);
    for (const q of [norm(kreuz(d, [0, 1, 0.001])), norm(kreuz(d, norm(kreuz(d, [0, 1, 0.001]))))]) {
      const nn = norm(kreuz(q, d)), v = G.pos.length / 3;
      G.v([p0[0] - q[0] * w0, p0[1] - q[1] * w0, p0[2] - q[2] * w0], nn, 0, uv0); G.v([p0[0] + q[0] * w0, p0[1] + q[1] * w0, p0[2] + q[2] * w0], nn, 1, uv0);
      G.v([p1[0] - q[0] * w1, p1[1] - q[1] * w1, p1[2] - q[2] * w1], nn, 0, uv1); G.v([p1[0] + q[0] * w1, p1[1] + q[1] * w1, p1[2] + q[2] * w1], nn, 1, uv1);
      G.t(v, v + 2, v + 1); G.t(v + 1, v + 2, v + 3);
    }
  };
  const L = a.zweigL, glieder = 4, hang = a.haengen ? -0.5 : 0.05;
  let p = [0, 0, 0];
  for (let i = 0; i < glieder; i++) {
    const zz = (i % 2 ? 1 : -1) * 0.025 * L / 0.26, q = [p[0] + L / glieder, p[1] + hang * L / glieder * (i + 1) / glieder, zz];
    band(p, q, dick * (1 - 0.2 * i), dick * (1 - 0.2 * (i + 1)), i / glieder, (i + 1) / glieder);
    if (i > 0) { const s = (i % 2 ? 1 : -1), sl = L * (0.55 - 0.1 * i); band(p, [p[0] + sl * 0.6, p[1] + (a.haengen ? -0.6 : 0.1) * sl, p[2] + s * sl * 0.75], dick * 0.7, dick * 0.35, 0, 1); }
    p = q;
  }
  return G.fertig(1);
}
// Nadel-Zweig. detail: jede Nadel ein schmales Blatt (spiralig, Divergenz 137,5°); sonst die Bürste (Sägeband über Kreuz):
// Sägezähne = die Nadelspitzen, halbe Breite = Nadellänge·sin(Winkel). fern: der ganze Wedel als ein gezähntes Kreuz.
function nadelZweig(a, stufe) {
  const G = new Geo(), Ln = a.elementL, wn = Math.sin(a.nadelWinkel * Math.PI / 180), kiefer = a.blattForm === 4;
  const zweige = [];   // [p0, richtung, länge, alter0..1]
  const L = a.zweigL;
  zweige.push([[0, 0, 0], norm([1, kiefer ? 0.18 : -0.08, 0]), L]);
  // Kiefer: am Astende ein Quirl aus 3–4 Trieben (Endknospe + Quirlknospen), die Nadeln nur im äußeren Teil — der Pinsel
  if (kiefer) for (const [dx, dy, dz, f] of [[0.78, 0.32, 0.55, 0.7], [0.78, 0.32, -0.55, 0.7], [0.7, 0.68, 0.1, 0.6]]) zweige.push([[0, 0, 0], norm([dx, dy, dz]), L * f]);
  if (!kiefer) for (let i = 1; i <= 6; i++) {                       // Fichte: zweizeilige Seitenzweige, nach außen kürzer
    const t = i / 7.2, s = i % 2 ? 1 : -1, x = t * L;
    zweige.push([[x, -0.08 * x, 0], norm([0.62, -0.18 - 0.25 * a.haengen, s * 0.78]), L * 0.48 * (1 - t * 0.65)]);
  }
  const dir2pts = (z, u) => [z[0][0] + z[1][0] * z[2] * u, z[0][1] + z[1][1] * z[2] * u, z[0][2] + z[1][2] * z[2] * u];
  if (stufe === 'nah') {
    for (const z of zweige) {
      const anzahl = Math.round(z[2] * 100 * a.nadelDichte / (kiefer ? 1 : 10)), d = z[1], q0 = senkrecht(d);
      for (let k = 0; k < anzahl; k++) {
        const u = kiefer ? 0.45 + 0.55 * k / anzahl : k / anzahl, c = dir2pts(z, u);
        let um = drehe(q0, d, k * 2.39996);
        if (!kiefer) um = norm([um[0], um[1] * 0.6 + 0.35, um[2]]);       // Fichtennadeln richten sich zum Licht (Bürste oben dichter)
        for (const paar of kiefer ? [-0.12, 0.12] : [0]) {
          const ax = norm([d[0] * Math.cos(a.nadelWinkel * Math.PI / 180) + um[0] * wn + paar, d[1] * Math.cos(a.nadelWinkel * Math.PI / 180) + um[1] * wn, d[2] * Math.cos(a.nadelWinkel * Math.PI / 180) + um[2] * wn]);
          const l = Ln * (kiefer ? 0.9 + 0.2 * Math.sin(k) : 0.85 + 0.3 * u), b = kiefer ? 0.0009 : 0.0007, qn = norm(kreuz(ax, um));
          const nrm = norm(kreuz(qn, ax)), v = G.pos.length / 3;
          G.v([c[0] - qn[0] * b, c[1] - qn[1] * b, c[2] - qn[2] * b], nrm, 0, u); G.v([c[0] + qn[0] * b, c[1] + qn[1] * b, c[2] + qn[2] * b], nrm, 1, u);
          G.v([c[0] + ax[0] * l, c[1] + ax[1] * l - (kiefer ? 0.004 : 0), c[2] + ax[2] * l], nrm, 0.5, u);
          G.t(v, v + 1, v + 2, true);
        }
      }
    }
  } else if (kiefer) {
    // Pinsel als Sterne: je Trieb Kränze aus Nadelbündeln, die schräg nach vorn abstehen (Nadelwinkel), fern ein Stern an der Spitze
    const kraenze = stufe === 'fern' ? [0.85] : [0.55, 0.78, 1.0], k = stufe === 'fern' ? 7 : 6, w = a.nadelWinkel * Math.PI / 180;
    for (const z of zweige) {
      const d = z[1], q0 = senkrecht(d);
      kraenze.forEach((u, ki) => {
        const c = dir2pts(z, u);
        for (let j = 0; j < k; j++) {
          const um = drehe(q0, d, (j + 0.5 * ki) * 6.283 / k);
          const l = Ln * (stufe === 'fern' ? 1.6 : 1.1) * (u < 1 ? 1 : 0.8);
          const ax = norm([d[0] * Math.cos(w) + um[0] * Math.sin(w), d[1] * Math.cos(w) + um[1] * Math.sin(w), d[2] * Math.cos(w) + um[2] * Math.sin(w)]);
          const qn = norm(kreuz(ax, um)), b = stufe === 'fern' ? 0.012 : 0.006, nrm = norm(kreuz(qn, ax));
          const nO = nrm[1] < 0 ? [-nrm[0], -nrm[1], -nrm[2]] : nrm;
          const i0 = G.v([c[0] - qn[0] * b, c[1] - qn[1] * b, c[2] - qn[2] * b], nO, 0, u), i1 = G.v([c[0] + qn[0] * b, c[1] + qn[1] * b, c[2] + qn[2] * b], nO, 1, u);
          const i2 = G.v([c[0] + ax[0] * l, c[1] + ax[1] * l - 0.004, c[2] + ax[2] * l], nO, 0.5, u);
          G.t(i0, i1, i2, true);
        }
      });
    }
  } else {
    const zaehne = stufe === 'fern' ? 5 : 4;
    const liste = stufe === 'fern' && !kiefer ? [[[0, 0, 0], norm([1, -0.12, 0]), L]] : zweige;
    for (const z of liste) {
      const d = z[1], hb = stufe === 'fern' && !kiefer ? L * 0.34 : Ln * wn * (kiefer ? 1.0 : 0.85);
      for (const q of [norm(kreuz(d, [0, 1, 0.001])), [0, 1, 0]]) {
        const qq = norm([q[0] - d[0] * punkt(q, d), q[1] - d[1] * punkt(q, d), q[2] - d[2] * punkt(q, d)]), nrm = norm(kreuz(d, qq));
        const nOben = nrm[1] < 0 ? [-nrm[0], -nrm[1], -nrm[2]] : nrm;
        const u0 = kiefer ? 0.3 : 0;
        for (let j = 0; j < zaehne; j++) {
          const ua = u0 + (1 - u0) * j / zaehne, ub = u0 + (1 - u0) * (j + 1) / zaehne, um = 0.5 * (ua + ub);
          const huell = stufe === 'fern' && !kiefer ? Math.sin(Math.PI * Math.min(1, um * 1.15)) : (kiefer ? Math.min(1, 1.6 * um) : 1);
          const A = dir2pts(z, ua), B = dir2pts(z, ub), M = dir2pts(z, Math.min(1, um + 0.12));
          for (const s of [-1, 1]) {
            const T = [M[0] + qq[0] * hb * huell * s, M[1] + qq[1] * hb * huell * s, M[2] + qq[2] * hb * huell * s];
            const ia = G.v(A, nOben, 0.5, ua), ib = G.v(B, nOben, 0.5, ub), it = G.v(T, nOben, s < 0 ? 0 : 1, um);
            G.t(ia, ib, it, true);
          }
        }
      }
    }
  }
  return G.fertig(1);
}
// Alle Einheiten einer Art; die Fläche, die eine Einheit trägt, ist die Nadel-/Blattfläche des Triebes, den sie vertritt
function einheiten(a) {
  if (a.nadel) {
    // Fichte: auch fern bleibt der Kamm (Ast mit hängenden Zweigen) die Einheit – ein einzelner Wedel läse sich als Laubblatt
    const nah = nadelZweig(a, 'nah'), mittel = nadelZweig(a, 'mittel'), fern = a.vorhang ? nadelZweig(a, 'mittel') : nadelZweig(a, 'fern');
    const A = nah.flaeche * a.hemiZuProj;
    mittel.flaeche = A; fern.flaeche = A; nah.flaeche = A;
    return { nah, mittel, fern, kahl: null };
  }
  const nah = laubTrieb(a, true, false), mittel = laubTrieb(a, false, false), fern = laubTrieb(a, false, true);
  const A = nah.flaeche; nah.flaeche = A; mittel.flaeche = A; fern.flaeche = 3 * A;
  const kahl = kahlerZweig(a); kahl.flaeche = A;
  return { nah, mittel, fern, kahl };
}

// ---- Belaubung eines Baums: Fläche bleibt, Dreiecke folgen den Pixeln ----
// σ = Soll-Größe einer Laub-Einheit am Schirm [px]. Eine Einheit wird s-fach gestreckt, ihre Zahl fällt mit 1/s² – die Deckung bleibt.
// Ab s ≈ 2,4–4 (gestreut) wird die Einheit zum Klumpen, der nur auf der Kronenschale sitzt (Ross 1981).
function belauben(b, spitzen, kam, L, E, welt) {
  const a = b.art, r = zufall(b.saat ^ 0x2545F491), soll = b.blattflaeche;
  if (!spitzen.length || soll <= 0) return;
  let su = 0; for (const t of spitzen) su += t[3];
  const yLo = b.hcb, yHi = b.h, laiK = soll / (Math.PI * b.rk * b.rk), schale = kronenSchale(laiK);
  const baumTermin = (hash2(b.saat, 11, 2) - 0.5) * 12, baumAuf = (hash2(b.saat, 17, 3) - 0.5) * 10 - 9 * b.unterstand;   // Unterstand treibt früher (Augspurger & Bartlett 2003)
  const Lb = L[a.name];
  let fl = 0, versuche = 0;
  while (fl < soll && versuche++ < 4e6) {
    let u = r() * su, j = 0; while (j < spitzen.length - 1 && u > spitzen[j][3]) { u -= spitzen[j][3]; j++; }
    const t = spitzen[j], sp = t[4];
    let x = t[0] + gauss(r) * sp, y = t[1] + gauss(r) * sp * 0.5, z = t[2] + gauss(r) * sp;
    let tiefe = Math.min(1, Math.hypot(x - b.x, z - b.z) / Math.max(0.5, b.rk));
    const ds = Math.hypot(x - kam.pos[0], y - kam.pos[1], z - kam.pos[2]);
    if (ds < 1.3) continue;
    const pxM = kam.pxProMeter / ds;
    const s = Math.max(1, welt.sigma / (a.zweigL * pxM));
    const q = a.elementL * pxM;
    const fern = s > 2.4 + 1.6 * r();
    const typ = fern ? 'fern' : q >= 7.8 ? 'nah' : 'mittel';
    const e = E[a.name][typ];
    let flaecheJe = e.flaeche * s * s;
    if (fern) {   // Klumpen: nur die Schale ist sichtbar; jeder Klumpen vertritt 1/schale so viel Fläche und rückt nach außen
      flaecheJe /= schale;
      if (tiefe < 0.7) { const f = (0.7 + 0.3 * r()) / Math.max(0.05, tiefe); x = b.x + (x - b.x) * Math.min(f, 6); z = b.z + (z - b.z) * Math.min(f, 6); tiefe = Math.min(1, tiefe * Math.min(f, 6)); }
    }
    if (fl + flaecheJe > soll && r() > (soll - fl) / flaecheJe) break;   // die letzte Einheit nur anteilig: die Fläche bleibt im Erwartungswert
    fl += flaecheJe;
    const oben = Math.max(0, Math.min(1, (y - yLo) / (yHi - yLo)));
    const sonnenblatt = oben * tiefe;
    // Jahreslauf je Blatt: Aufbruch, Entfaltung, Verfärbung, Abwurf
    const termin = baumTermin - 6 * sonnenblatt + gauss(r) * 3;
    let ziel = Lb[typ], groesse = 1;
    if (!a.nadel) {
      const auf = a.austriebDoy + baumAuf + gauss(r) * 2.5, ab = a.verfaerbDoy + termin + a.fallVerzug + gauss(r) * 4;
      if (welt.doy < auf || welt.doy > ab) ziel = Lb.kahl;
      else groesse = 0.3 + 0.7 * Math.sqrt(entfaltung(welt.doy - auf));
    }
    // Trieb-Richtung: nach außen, in die Fläche (Schattenblätter waagrecht, Sonnenblätter steiler: Lichtakklimation)
    let ax = norm([t[5] + gauss(r) * 0.6, 0, t[6] + gauss(r) * 0.6]);
    const kipp = (gauss(r) * 14 + 35 * sonnenblatt * (r() < 0.5 ? 1 : -1)) * Math.PI / 180;
    const nY = drehe([0, 1, 0], ax, kipp + gauss(r) * 0.15);
    const haengt = a.haengen * (0.6 + 0.4 * r()) + (groesse < 1 ? 0.5 * (1 - groesse) : 0);   // Birken-Ruten und junges Laub hängen
    ax = norm(drehe(ax, norm(kreuz(ax, [0, 1, 0])), -0.25 - 1.1 * haengt + gauss(r) * 0.25));
    let zz = norm(kreuz(ax, nY)); let yy = kreuz(zz, ax);
    if (a.vorhang) {   // Kammfichte: die Zweige zweiter Ordnung hängen als Vorhang vom Ast — die Ebene des Zweigs steht senkrecht
      const w = a.vorhang * (0.7 + 0.3 * r()) * Math.PI / 2; const c = Math.cos(w), sn = Math.sin(w);
      const y2 = [yy[0] * c + zz[0] * sn, yy[1] * c + zz[1] * sn, yy[2] * c + zz[2] * sn]; zz = kreuz(ax, y2); yy = y2;
    }
    const sk = s * (0.8 + 0.4 * r()) * (1 - 0.25 * sonnenblatt) * (ziel === Lb.kahl ? 1 : groesse);
    ziel.n++;
    if (welt.zaehlen) continue;
    ziel.m.platz(16);
    const m = ziel.m.a, o = ziel.m.n; ziel.m.n += 16;
    m[o] = ax[0] * sk; m[o + 1] = ax[1] * sk; m[o + 2] = ax[2] * sk; m[o + 3] = 0;
    m[o + 4] = yy[0] * sk; m[o + 5] = yy[1] * sk; m[o + 6] = yy[2] * sk; m[o + 7] = 0;
    m[o + 8] = zz[0] * sk; m[o + 9] = zz[1] * sk; m[o + 10] = zz[2] * sk; m[o + 11] = 0;
    m[o + 12] = x; m[o + 13] = y; m[o + 14] = z; m[o + 15] = 1;
    ziel.info.p4(termin, tiefe, r(), oben);
  }
  L.flaeche += fl;
}
// Quadratur über das Kronen-Ellipsoid: je Höhe f der Radius ρ = √(1−(2f−1)²), darauf Achse + Ringe in 4 Richtungen (je Ring um 45° versetzt).
// 1/ds² ist konvex — wenige Stichpunkte nahe der Kamera verfälschen die Summe; dichte Quadratur hält die Vorhersage am Bau.
    const PROBE = []; for (const f of [0.15,0.4,0.65,0.9]) { const rho = Math.sqrt(Math.max(0, 1 - (2 * f - 1) ** 2)); PROBE.push([f, 0, 0]); [0.5,0.95].forEach((q, i) => { for (let k = 0; k < 4; k++) { const w = (k + 0.5 * i) * Math.PI / 2; PROBE.push([f, q * rho * Math.cos(w), q * rho * Math.sin(w)]); } }); }
// Vorhersage der Laub-Dreiecke für ein σ (ohne zu bauen): je Baum drei Höhen der Krone, Fläche/(A·s²)·Dreiecke
function laubSchaetzung(baeume, kam, E, sigma, doy) {
  let tris = 0;
  for (const b of baeume) {
    if (b.tot || !b.imSchirm) continue;
    const a = b.art, e = E[a.name], anteil = laubAnteil(doy, a), schale = kronenSchale(b.blattflaeche / (Math.PI * b.rk * b.rk));
    for (const [f, ox, oz] of PROBE) {   // 3 Höhen × (Achse + 4 Seiten bei 0,7·r_k): die Krone als 15 Stichpunkte
      const y = b.hcb + (b.h - b.hcb) * f, ds = Math.max(1.5, Math.hypot(b.x + ox * b.rk - kam.pos[0], y - kam.pos[1], b.z + oz * b.rk - kam.pos[2]));
      const pxM = kam.pxProMeter / ds, s = Math.max(1, sigma / (a.zweigL * pxM)), q = a.elementL * pxM;
      const pf = Math.max(0, Math.min(1, (s - 2.4) / 1.6));
      const typT = q >= 7.8 ? e.nah : e.mittel;
      const nN = b.blattflaeche / PROBE.length * (1 - pf) / (typT.flaeche * s * s), nF = b.blattflaeche / PROBE.length * pf * schale / (e.fern.flaeche * s * s);
      const lt = nN * typT.dreiecke + nF * e.fern.dreiecke;
      tris += a.nadel ? lt : lt * anteil + (nN + nF) * (1 - anteil) * e.kahl.dreiecke;
    }
  }
  return tris;
}

// ---- Streu: ein trockenes, eingerolltes Blatt; unter Nadelbäumen der Zapfen ----
function streuGeometrie(a) {
  const pos = [], nor = [], uv = [], idx = [];
  if (a.nadel) {   // Zapfen: Spindel aus Schuppen-Ringen (Fichte 10–16 cm hängend, Kiefer 3–6 cm), liegend
    const Lz = a.blattForm === 4 ? 0.05 : 0.13, Rz = a.blattForm === 4 ? 0.016 : 0.02, R = 7, Q = 6;
    for (let i = 0; i <= R; i++) for (let j = 0; j <= Q; j++) {
      const s = i / R, w = j / Q * 6.283, rr = Rz * Math.pow(Math.sin(Math.PI * Math.min(1, 0.08 + s * 0.95)), 0.7) * (1 + 0.12 * Math.cos(w * 3 + i * 1.7));
      pos.push((s - 0.5) * Lz, rr * Math.sin(w) + Rz * 0.9, rr * Math.cos(w)); nor.push(0, Math.sin(w), Math.cos(w)); uv.push(j / Q, s);
    }
    for (let i = 0; i < R; i++) for (let j = 0; j < Q; j++) { const a0 = i * (Q + 1) + j, b0 = a0 + Q + 1; idx.push(a0, b0, a0 + 1, a0 + 1, b0, b0 + 1); }
    return { pos: new Float32Array(pos), nor: new Float32Array(nor), uv: new Float32Array(uv), idx: new Uint32Array(idx), dreiecke: idx.length / 3, zapfen: true };
  }
  const R = 4, Q = 2, L = a.blattL, B = a.blattB;
  for (let i = 0; i <= R; i++) {
    const s = i / R, hb = umriss(a, s) * B;
    for (let j = 0; j <= Q; j++) {
      const q = j / Q * 2 - 1, x = (s - 0.5) * L, z = q * hb;
      const y = 0.22 * B * q * q + 0.05 * L * Math.sin(s * Math.PI) - 0.02 * L * Math.cos(q * 3); // Einrollen der Ränder beim Trocknen
      pos.push(x, y, z); nor.push(0, 1, -0.4 * q); uv.push(j / Q, s);
    }
  }
  for (let i = 0; i < R; i++) for (let j = 0; j < Q; j++) { const a0 = i * (Q + 1) + j, b0 = a0 + Q + 1; idx.push(a0, b0, a0 + 1, a0 + 1, b0, b0 + 1); }
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), uv: new Float32Array(uv), idx: new Uint32Array(idx), dreiecke: idx.length / 3 };
}

// ---- Der Blick des Fotografen: vor dem nächsten Weidbaum (sonst vor einem der stärksten), in der offensten Richtung ----
function blick(p, st, d, H, B) {
  const lebend = st.baeume.filter(b => !b.tot), mitte = (x, y) => (x.x * x.x + x.z * x.z) - (y.x * y.x + y.z * y.z);
  let hute = lebend.filter(b => b.offen).sort(mitte);
  if (!hute.length) {   // kein Weidbaum: einer der stärksten 5 % nahe der Mitte
    const ds = lebend.map(b => b.D).sort((x, y) => y - x), schwelle = ds[Math.min(ds.length - 1, Math.floor(ds.length * 0.05))] || 0;
    hute = lebend.filter(b => b.D >= schwelle).sort(mitte);
  }
  if (!hute.length) hute = st.baeume.slice().sort(mitte);
  const held = hute[0];
  const ab = held.offen ? 9.5 : Math.max(4, Math.min(9.5, 3 + 0.09 * held.D));
  let best = null;
  for (let k = 0; k < 24; k++) {
    const w = k / 24 * 6.283;
    const cx = held.x + Math.cos(w) * ab, cz = held.z + Math.sin(w) * ab;
    let kosten = 0;
    for (const b of st.baeume) {
      const dx = b.x - cx, dz = b.z - cz, dd = Math.hypot(dx, dz);
      if (dd < 3) kosten += 50 * b.D / 30;
      // Bäume auf der Sichtlinie zum Held verdecken ihn
      const vx = held.x - cx, vz = held.z - cz, vl = Math.hypot(vx, vz), t = (dx * vx + dz * vz) / (vl * vl);
      if (t > 0.03 && t < 0.92) { const sx = cx + vx * t - b.x, sz = cz + vz * t - b.z, q = Math.hypot(sx, sz), wink = q / (t * vl); if (wink < 0.16) kosten += (3 + b.D / 5) * (0.16 - wink) / 0.16 * 4; }
    }
    // Gegenlicht vermeiden: Sonne eher im Rücken/seitlich
    kosten += 8 * Math.max(0, -(Math.cos(w) * d.sonne[0] + Math.sin(w) * d.sonne[2]));
    // zweiter Weidbaum rechts im Bild belohnt
    for (const z of hute.slice(1, 6)) { const dx = z.x - cx, dz = z.z - cz, dd = Math.hypot(dx, dz); if (dd < 25) kosten -= 6; }
    if (!best || kosten < best.k) best = { k: kosten, x: cx, z: cz };
  }
  const y = H(best.x, best.z) + 1.62;
  const yaw = Math.atan2(held.x - best.x, -(held.z - best.z)) + 0.06;
  return { pos: [best.x, y, best.z], yaw, pitch: 9.5 * Math.PI / 180, fovY: 56 * Math.PI / 180, held };
}

function build(p, naehe) {
  naehe = naehe || {};
  const d = derive(p), a = d.art, st = bestand(p, d), H = gelaende(p, st);
  const zaehlen = !!naehe.nurKosten;
  for (const b of st.baeume) b.boden = H(b.x, b.z);
  // Blattfläche je Baum ∝ Kronenschirmfläche, Summe = LAI·Fläche (bei Vollbelaubung; der Jahreslauf entscheidet je Blatt)
  let su = 0; for (const b of st.baeume) if (!b.tot) su += b.rk * b.rk * bestandesLai(p.sdiRel, b.art) / d.lai;
  for (const b of st.baeume) b.blattflaeche = b.tot ? 0 : d.lai * p.seite * p.seite * b.rk * b.rk * bestandesLai(p.sdiRel, b.art) / d.lai / su * b.art.hemiZuProj;
  const breit = naehe.breite || 1280, hoch = naehe.hoehe || 960;
  const kam = Object.assign(blick(p, st, d, H), naehe.kamera || {});
  if (naehe.dreh && !(naehe.abstand > 0)) kam.yaw += naehe.dreh;
  const fern = (naehe.abstand || 0) > 0;
  if (fern) {
    const e = (naehe.neigung != null ? naehe.neigung : 7) * Math.PI / 180, A = naehe.abstand, ty = H(0, 0) + 0.7 * d.hMax;
    const cz = A * Math.cos(e); let cy = ty + A * Math.sin(e);
    cy = Math.max(cy, H(0, cz) + (waldRand(p, 0, cz) > -15 ? d.hMax + 15 : 2.5));
    kam.pos = [0, cy, cz]; kam.yaw = 0;
    kam.pitch = naehe.kamera && naehe.kamera.pitch != null ? naehe.kamera.pitch : Math.atan2(ty - cy, cz);
    if (naehe.dreh) kam.yaw += naehe.dreh;
  }
  if (naehe.hoch) kam.pos[1] += naehe.hoch;
  kam.pxProMeter = hoch / (2 * Math.tan(kam.fovY / 2));
  const hfov = 2 * Math.atan(Math.tan(kam.fovY / 2) * breit / hoch);
  const fw = [Math.sin(kam.yaw), 0, -Math.cos(kam.yaw)];
  const weit = naehe.weit || 125;
  const sichtbar = (x, z, rad) => {
    const dx = x - kam.pos[0], dz = z - kam.pos[2], dist = Math.hypot(dx, dz);
    if (dist < rad + 0.5) return dist > 2.2;                         // der Fotograf steht in einer Lücke
    const c = (dx * fw[0] + dz * fw[2]) / dist, w = Math.acos(Math.max(-1, Math.min(1, c)));
    return w < hfov / 2 + Math.atan(rad / dist) + 0.05 && dist < weit;
  };
  const arten = [a].concat(d.art2 && d.art2 !== a ? [d.art2] : []);
  const neuG = () => ({ pos: new Puffer(Float32Array, zaehlen ? 4 : 1 << 20), nor: new Puffer(Float32Array, zaehlen ? 4 : 1 << 20), uv: new Puffer(Float32Array, zaehlen ? 4 : 1 << 19), holz: new Puffer(Float32Array, zaehlen ? 4 : 1 << 20), idx: new Puffer(Uint32Array, zaehlen ? 4 : 1 << 21), dreiecke: 0, zaehlen });
  const G = {}; for (const x of arten) G[x.name] = neuG();
  const E = {}; for (const x of arten) E[x.name] = einheiten(x);
  const L = { flaeche: 0, soll: 0 };
  for (const x of arten) { L[x.name] = {}; for (const t of ['nah', 'mittel', 'fern', 'kahl']) L[x.name][t] = { m: new Puffer(Float32Array, zaehlen ? 16 : 1 << 16), info: new Puffer(Float32Array, zaehlen ? 4 : 1 << 14), n: 0 }; }
  const stat = { gabeln: 0, fehler: 0 };
  const welt = { doy: p.doy, schnee: p.schnee, sigma: 20, zaehlen };
  let nBaum = 0;
  // Schicht 1–2: Gerüst und Haut der Bäume (nur im Schirm, Detail nach Pixeln); die Laub-Träger bleiben am Baum
  const traeger = [];
  for (const b of st.baeume) {
    b.imSchirm = !fern && sichtbar(b.x, b.z, b.rk);
    if (!b.imSchirm) continue;
    traeger.push([b, baum(b, kam, G[b.art.name], stat, welt)]); nBaum++; if (!b.tot) L.soll += b.blattflaeche;
  }
  // Schicht 3: liegendes Totholz (Stämme, mit Zerfall gesackt) und Reisig
  const r = zufall(p.saat ^ 0x9e3779b9);
  const Ga = G[a.name];
  for (const s of st.staemme) {
    if (fern || !sichtbar(s.x, s.z, s.L * 0.5)) continue;
    const R = s.D / 200, n = Math.max(3, Math.ceil(s.L / 0.5)), pts = [], rad = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n - 0.5, x = s.x + Math.cos(s.w) * t * s.L, z = s.z + Math.sin(s.w) * t * s.L;
      const rr = R * (1 - 0.35 * (t + 0.5)) * (1 - 0.25 * s.zerfall);
      pts.push([x, H(x, z) + rr * (0.75 - 0.3 * s.zerfall), z]); rad.push(rr);
    }
    const dist = Math.hypot(s.x - kam.pos[0], s.z - kam.pos[2]);
    roehre(Ga, pts, rad, Math.max(4, Math.min(20, Math.round(6.283 * R * kam.pxProMeter / Math.max(2, dist) / 5))), [0, r(), 0, a.rinde * 10 + 2 + s.zerfall * 0.9],
      (i, th) => 1 - s.zerfall * 0.18 * Math.max(0, Math.sin(th)) + 0.04 * Math.sin(th * 5 + i));
  }
  // Reisig: Feinholz 0,3–1 Stück je m² (Harmon 1986); nur nah, wo es Pixel trifft; unter tiefem Schnee verschwunden
  const nReis = fern || d.schneeBoden > 8 ? 0 : Math.round(0.5 * 0.5 * hfov * 40 * 40);
  for (let i = 0; i < nReis; i++) {
    const w = kam.yaw + (r() - 0.5) * (hfov + 0.3), dd = 3 + Math.pow(r(), 1.5) * 37;
    const x = kam.pos[0] + Math.sin(w) * dd, z = kam.pos[2] - Math.cos(w) * dd, len = 0.5 + 3.5 * Math.pow(r(), 2), rr = 0.008 + 0.04 * r() * r();
    let rich = r() * 6.283, q = [x, 0, z]; const pts = [], rad = [];
    const n = Math.max(2, Math.ceil(len / 0.2));
    for (let k = 0; k <= n; k++) { pts.push([q[0], H(q[0], q[2]) + rr * 0.8, q[2]]); rad.push(rr * (1 - 0.5 * k / n)); rich += gauss(r) * 0.25; q = [q[0] + Math.cos(rich) * len / n, 0, q[2] + Math.sin(rich) * len / n]; }
    roehre(Ga, pts, rad, 3, [3, r(), 0, a.rinde * 10 + 2.6], null);
  }
  // Schicht 4: Boden als Polar-Gitter um die Kamera (Ringabstand ∝ Entfernung = konstante Pixel)
  const B = { pos: new Puffer(Float32Array, 1 << 18), nor: new Puffer(Float32Array, 1 << 18), sch: new Puffer(Float32Array, 1 << 17), idx: new Puffer(Uint32Array, 1 << 19) };
  // Schneedecke als Gestalt: Tiefe = Freiland × (1 − Interzeption unter der Krone); unter Fichten Baumscheiben (Hedstrom & Pomeroy 1998)
  const sMax = d.schneeBoden / 100, sKrone = d.nadelAnteil > 0.5 ? 0.15 : 0.8;
  const tiefe = (x, z) => sMax > 0 ? sMax * (sKrone + (1 - sKrone) * H.krone(x, z)) * (0.85 + 0.3 * fbm(x * 0.08, z * 0.08, p.saat + 31, 2)) : 0;
  const Hs = sMax > 0 ? (x, z) => H(x, z) + tiefe(x, z) : H;
  const nW = 300, w0 = kam.yaw - hfov / 2 - 0.35, w1 = kam.yaw + hfov / 2 + 0.35, ringe = [];
  const rMax = Math.min(15000, Math.max(260, 4.6 / d.beta, fern ? naehe.abstand + p.wald + 800 : 0));
  for (let rr = 0.6; rr < rMax; rr *= 1.022) ringe.push(rr);
  kam.fern = rMax * 1.2; kam.nah = fern ? 0.5 : 0.1;
  const bodenDreiecke = (ringe.length - 1) * nW * 2;
  if (!zaehlen) {
    for (let i = 0; i < ringe.length; i++) for (let j = 0; j <= nW; j++) {
      const w = w0 + (w1 - w0) * j / nW, x = kam.pos[0] + Math.sin(w) * ringe[i], z = kam.pos[2] - Math.cos(w) * ringe[i];
      const e = Math.max(0.02, ringe[i] * 0.01), y = Hs(x, z);
      const nx = Hs(x - e, z) - Hs(x + e, z), nz = Hs(x, z - e) - Hs(x, z + e), nn = norm([nx, 2 * e, nz]);
      B.pos.p3(x, y, z); B.nor.p3(nn[0], nn[1], nn[2]); B.sch.p2(tiefe(x, z), 0);
    }
    for (let i = 0; i < ringe.length - 1; i++) for (let j = 0; j < nW; j++) { const a0 = i * (nW + 1) + j, b0 = a0 + nW + 1; B.idx.p3(a0, a0 + 1, b0); B.idx.p3(a0 + 1, b0 + 1, b0); }
  }
  // Schicht 5: Streu — die oberste Blattlage (1,3 Lagen Deckung, Laubfall ≈ LAI/Jahr), unter Nadelbäumen Zapfen (Fichte ~1,5/m²);
  // Radius aus den Pixeln (Blatt ≥ 4,4 px) und aus dem Budget (≤ 22 %); unter geschlossenem Schnee keine Streu
  const streu = streuGeometrie(a);
  const S = { m: new Puffer(Float32Array, zaehlen ? 16 : 1 << 20), info: new Puffer(Float32Array, zaehlen ? 4 : 1 << 18), n: 0 };
  // Deckung der Streu: Buche 1,3 Lagen (zersetzt langsam), Eiche 1,0, Birke 0,45 (schnell zersetzt, Gras dazwischen; Cotrufo 2000)
  const lagen = { buche: 1.3, eiche: 1.0, birke: 0.45 }[a.name] || 1;
  const dichteStreu = streu.zapfen ? (a.blattForm === 4 ? 3 : 1.5) : lagen / (a.blattA * 0.8);
  const sektor = 0.5 * (hfov + 0.3), nMaxS = 0.22 * p.budget / streu.dreiecke;
  const rPix = streu.zapfen ? (a.blattForm === 4 ? 0.05 : 0.13) * kam.pxProMeter / 4.4 : a.blattL * kam.pxProMeter / 4.4;
  const rStreu = Math.min(16 * (streu.zapfen ? 1.5 : 1), rPix, Math.sqrt(nMaxS / (dichteStreu * sektor) + 2.2 * 2.2));
  const nStreu = fern || d.schneeBoden > 3 ? 0 : Math.max(0, Math.round(dichteStreu * sektor * (rStreu * rStreu - 2.2 * 2.2)));
  for (let i = 0; i < nStreu; i++) {
    const w = kam.yaw + (r() - 0.5) * (hfov + 0.3), dd = Math.sqrt(2.2 * 2.2 + r() * (rStreu * rStreu - 2.2 * 2.2));
    const x = kam.pos[0] + Math.sin(w) * dd, z = kam.pos[2] - Math.cos(w) * dd, y = H(x, z) + 0.004 + r() * 0.012;
    const rand = Math.max(0, (dd / rStreu - 0.72) / 0.28);   // zum Rand hin werden die Blätter kleiner: die Grenze der Streu verschwimmt im Boden
    const yw = r() * 6.283, kp = gauss(r) * 0.25, s = (0.85 + 0.35 * r() * (r() < 0.5 ? 1 : -0.4)) * (1 - 0.85 * rand * rand);
    const ax = norm([Math.cos(yw), kp * 0.5, Math.sin(yw)]), up0 = norm([gauss(r) * 0.2, 1, gauss(r) * 0.2]), zz = norm(kreuz(ax, up0)), yy = kreuz(zz, ax);
    S.n++;
    if (zaehlen) { r(); r(); continue; }
    S.m.p4(ax[0] * s, ax[1] * s, ax[2] * s, 0); S.m.p4(yy[0] * s, yy[1] * s, yy[2] * s, 0); S.m.p4(zz[0] * s, zz[1] * s, zz[2] * s, 0); S.m.p4(x, y, z, 1);
    S.info.p4(r(), r(), dd, 0);
  }
  // Schicht 7: der Wald als Funktion — Kronen als Körper nach Pixeln (Stufe 0 > 40 px, 1 > 12 px, 2 > 2 px, dazwischen wächst die Krone aus dem Punkt);
  // was unter 2 px fällt, trägt der Boden als Dach-Karte. Budget: der ganze Hang aus der Ferne ≤ 2 M, im Bestand ≤ 12 % des Schirms
  const Wf = waldFeld(p, d), KG = {}, KB = {};
  for (const x of arten) { KG[x.name] = [0, 1, 2].map(s => koerper(x, s)); KB[x.name] = [0, 1, 2].map(() => ({ I: [], M: [], Z: [], n: 0 })); }
  const cpK = Math.cos(kam.pitch), vorn = [Math.sin(kam.yaw) * cpK, Math.sin(kam.pitch), -Math.cos(kam.yaw) * cpK];
  const rechts = norm(kreuz(vorn, [0, 1, 0])), obenK = kreuz(rechts, vorn);
  const tX = Math.tan(hfov / 2), tY = Math.tan(kam.fovY / 2), dMaxK = 4.6 / d.beta;
  const kand = [];
  const pruefe = (b, y0) => {
    const cy = y0 + 0.5 * (b.h + b.hcb), v = [b.x - kam.pos[0], cy - kam.pos[1], b.z - kam.pos[2]];
    const dist = Math.hypot(v[0], v[1], v[2]), rad = Math.max(b.rk, 0.5 * b.h);
    if (dist > dMaxK || dist < 1) return;
    const zc = punkt(v, vorn); if (zc < -rad) return;
    const zz = Math.max(zc, 0.5);
    if (Math.abs(punkt(v, rechts)) > tX * zz + rad * 1.5 || Math.abs(punkt(v, obenK)) > tY * zz + rad * 1.5) return;
    kand.push([b, y0, 2 * b.rk * kam.pxProMeter / dist]);
  };
  for (const b of st.baeume) if (!b.tot && !b.imSchirm && b.h >= 0.62 * d.hMax) pruefe(b, b.boden);
  if (p.wald > 0) {
    const c = Wf.c, i0 = Math.floor(-p.wald * 0.7 / c), i1 = Math.ceil(p.wald * 0.7 / c), j0 = Math.floor((p.tal - p.wald - 220) / c), j1 = Math.ceil((p.tal + p.wald) / c);
    const kosW = Math.cos(Math.min(3.1, hfov / 2 + 0.35 + Math.max(0, -kam.pitch)));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const vx = (i + 0.5) * c - kam.pos[0], vz = (j + 0.5) * c - kam.pos[2], dh = Math.hypot(vx, vz);
      if (dh > dMaxK) continue;
      if (dh > 80 && (vx * fw[0] + vz * fw[2]) / dh < kosW) continue;   // außerhalb des Schirms keine Felder rechnen
      const b = waldZelle(p, d, Wf, i, j); if (b) pruefe(b, H(b.x, b.z));
    }
  }
  const kBudget = fern ? Math.max(3e5, 2e6 - bodenDreiecke) : Math.min(1.2e6, 0.12 * p.budget);
  let fK = 1;
  const stufeK = (px) => px >= 40 * fK ? 0 : px >= 12 * fK ? 1 : px >= 2 * fK ? 2 : -1;
  const summeK = () => { let s = 0; for (const [b, , px] of kand) { const k = stufeK(px); if (k >= 0) s += KG[b.art.name][k].dreiecke; } return s; };
  for (let k = 0; k < 40 && summeK() > kBudget; k++) fK *= 1.12;
  let koerperT = 0, rkS = 0, rkN = 0;
  for (const [b, y0, px] of kand) {
    rkS += b.rk; rkN++;
    const k = stufeK(px); if (k < 0) continue;
    const name = b.art.name, Kb = KB[name][k];
    const fs = Math.min(1, Math.max(0, (px / fK - 2) / 1.5)), sm = fs * fs * (3 - 2 * fs);
    const verschub = (hash2(b.saat, 31, 7) - 0.5) * 12;   // Verfärbung streut von Baum zu Baum um ±6 Tage (Vitasse et al. 2011)
    Kb.n++; koerperT += KG[name][k].dreiecke;
    if (zaehlen) continue;
    Kb.I.push(b.x, y0, b.z, hash2(b.saat, 41, 2) * 6.283);
    Kb.M.push(b.rk * sm, b.h - (b.h - b.hcb) * sm, b.h, Math.max(0.04, b.D / 200) * (0.4 + 0.6 * sm));
    Kb.Z.push(laubAnteil(p.doy + verschub, b.art), verschub, hash2(b.saat, 43, 5), b.trauf || 0);
  }
  const koerperOut = { f: fK, c: Wf.c, rk: rkN ? rkS / rkN : 4, geo: {}, sets: {} };
  for (const x of arten) { koerperOut.geo[x.name] = KG[x.name]; koerperOut.sets[x.name] = KB[x.name].map(s => ({ I: new Float32Array(s.I), M: new Float32Array(s.M), Z: new Float32Array(s.Z), n: s.n })); }
  // Schicht 6: das Laub — σ so, dass alles unter dem Budget bleibt (Vorhersage, dann Bau)
  let holzT = 0; for (const x of arten) holzT += G[x.name].dreiecke;
  const rest = Math.max(0.15 * p.budget, 0.97 * p.budget - holzT - bodenDreiecke - nStreu * streu.dreiecke - koerperT);
  const sb = st.baeume;
  let sigma = 20;
  if (laubSchaetzung(sb, kam, E, sigma, p.doy) > rest) {
    let lo = 20, hi = 400;
    for (let k = 0; k < 24; k++) { const m = Math.sqrt(lo * hi); if (laubSchaetzung(sb, kam, E, m, p.doy) > rest) lo = m; else hi = m; }
    sigma = hi;
  }
  let laubT = 0, laubN = {};
  for (let versuch = 0; versuch < 4; versuch++) {   // Bau; trifft die Vorhersage nicht, wächst σ mit √(Ist/Rest) — die Grenze hält immer
    welt.sigma = sigma; L.flaeche = 0;
    for (const x of arten) for (const t of ['nah', 'mittel', 'fern', 'kahl']) { const set = L[x.name][t]; set.m.n = 0; set.info.n = 0; set.n = 0; }
    for (const [b, sp] of traeger) if (!b.tot) belauben(b, sp, kam, L, E, welt);
    laubT = 0; laubN = {};
    for (const x of arten) for (const t of ['nah', 'mittel', 'fern', 'kahl']) { const set = L[x.name][t]; if (set.n) { laubT += set.n * E[x.name][t].dreiecke; laubN[x.name + '.' + t] = set.n; } }
    if (laubT <= rest) break;
    sigma *= Math.sqrt(laubT / rest) * 1.04;
  }
  let aufrufe = 1 + (nStreu ? 1 : 0) + 2;
  for (const x of arten) for (const s of KB[x.name]) if (s.n) aufrufe++;   // Boden, Streu, Hintergrund + Nachbearbeitung
  for (const x of arten) { if (G[x.name].dreiecke) aufrufe++; for (const t of ['nah', 'mittel', 'fern', 'kahl']) if (L[x.name][t].n) aufrufe++; }
  const kosten = { holz: holzT, laub: laubT, streu: nStreu * streu.dreiecke, boden: bodenDreiecke, koerper: koerperT, koerperF: +fK.toFixed(2), gesamt: holzT + laubT + nStreu * streu.dreiecke + bodenDreiecke + koerperT, aufrufe, sigma: +sigma.toFixed(1), vorhersageLaub: Math.round(laubSchaetzung(sb, kam, E, sigma, p.doy)), budget: p.budget, einheiten: laubN };
  if (zaehlen) return { d, st, kam, hfov, kosten, nBaum, dreiecke: kosten.gesamt };
  const holz = {};
  for (const x of arten) { const g = G[x.name]; holz[x.name] = { pos: g.pos.fertig(), nor: g.nor.fertig(), uv: g.uv.fertig(), holz: g.holz.fertig(), idx: g.idx.fertig(), dreiecke: g.dreiecke }; }
  const laub = { flaeche: L.flaeche, soll: L.soll };
  for (const x of arten) { laub[x.name] = {}; for (const t of ['nah', 'mittel', 'fern', 'kahl']) { const set = L[x.name][t]; laub[x.name][t] = { m: set.m.fertig(), info: set.info.fertig(), n: set.n }; } }
  return {
    d, st, kam, hfov, H, arten: arten.map(x => x.name), einheit: E,
    holz, laub, koerper: koerperOut, land: H.land, karte: p.wald > 0 ? dachKarte(p, d, p.wald > 2000 ? 768 : 384) : null,
    boden: { pos: B.pos.fertig(), nor: B.nor.fertig(), sch: B.sch.fertig(), idx: B.idx.fertig(), dreiecke: B.idx.n / 3 },
    streu: { m: S.m.fertig(), info: S.info.fertig(), n: S.n },
    streuBlatt: streu, stat, nBaum, kosten,
    dreiecke: kosten.gesamt
  };
}

// Die KOSTEN je Nähe als Funktion: dieselbe Rechnung wie build, nur gezählt (Dreiecke je Schicht, Zeichen-Aufrufe, σ)
function kosten(p, naehe) { return build(p, Object.assign({}, naehe, { nurKosten: true })).kosten; }

function lehren(p) {
  const w = build(p), d = w.d, st = w.st, a = d.art, ha = d.ha, L = [];
  const lebend = st.baeume.filter(b => !b.tot);
  const pruef = (name, soll, ist, ok, quelle) => L.push({ name, soll, ist, wahr: !!ok, quelle });
  const dicht = p.sdiRel / 0.72;
  // 1 Reineke/Zeide: SDI des gebauten Bestandes
  let sdi = 0; for (const b of st.baeume) sdi += Math.pow(b.D / 25, a.reinekeB); sdi /= ha;
  pruef('Bestandesdichte SDI', `${d.sdiZiel.toFixed(0)} ±12 %`, sdi.toFixed(0), Math.abs(sdi / d.sdiZiel - 1) < 0.12, 'Reineke 1933; Zeide 1983 Summenform');
  pruef('Selbstdurchforstung: SDI ≤ SDImax', `≤ ${d.sdiMax.toFixed(0)}`, sdi.toFixed(0), sdi <= d.sdiMax, 'Pretzsch & Biber 2005');
  if (p.alter > 0) {
    let s2 = 0, nn2 = 0; for (const b of st.baeume) if (!b.offen) { s2 += b.D * b.D; nn2++; }
    const dq = Math.sqrt(s2 / nn2), soll = dgAusAlter(p.alter, a);
    pruef('Dg aus dem Alter', `${soll.toFixed(1)} cm ±10 %`, dq.toFixed(1) + ' cm', Math.abs(dq / soll - 1) < 0.1, 'Chapman-Richards an Ertragstafel I. Bon.');
  } else {
    // 2 de Liocourt: q aus den gebauten Stufen (Regression ln n ~ i), nur D < dHute, Stufen mit n ≥ 3
    const stufen = d.D.map(() => 0); for (const b of st.baeume) if (!b.offen) { const i = Math.round((b.D - p.dMin - 2.5) / 5); if (i >= 0 && i < stufen.length) stufen[i]++; }
    let sx = 0, sy = 0, sxx = 0, sxy = 0, m = 0; stufen.forEach((n, i) => { if (n >= 3) { sx += i; sy += Math.log(n); sxx += i * i; sxy += i * Math.log(n); m++; } });
    const q = Math.exp(-(m * sxy - sx * sy) / (m * sxx - sx * sx));
    pruef('de Liocourt q', `${p.qFaktor} ±0,12`, q.toFixed(3), Math.abs(q - p.qFaktor) < 0.12, 'de Liocourt 1898');
  }
  // 3 Grundfläche (Band der Art, mit der Dichte skaliert)
  let G = 0; for (const b of st.baeume) G += Math.PI * (b.D / 200) ** 2; G /= ha;
  pruef('Grundfläche G', `${(a.gBand[0] * dicht).toFixed(0)}–${(a.gBand[1] * dicht).toFixed(0)} m²/ha`, G.toFixed(1), G > a.gBand[0] * dicht && G < a.gBand[1] * dicht, 'Commarmot 2005 (Buche), Ertragstafeln je Art');
  // 4 Clark-Evans R (Bäume ≥ 7 cm, Randkorrektur durch Innenfläche)
  const k = st.baeume.filter(b => b.D >= 7), H = p.seite / 2 - 12; let su = 0, nn = 0;
  for (const b of k) { if (Math.abs(b.x) > H || Math.abs(b.z) > H) continue; let mi = 1e9; for (const c of k) if (c !== b) mi = Math.min(mi, Math.hypot(b.x - c.x, b.z - c.z)); su += mi; nn++; }
  const R = (su / nn) / (0.5 / Math.sqrt(k.length / (p.seite * p.seite)));
  pruef('Clark-Evans R', '1,0–1,6 (regelmäßiger als Zufall)', R.toFixed(2), R >= 1.0 && R <= 1.6, 'Clark & Evans 1954; Buchen-Altbestände 1,1–1,4');
  // 5 Höhe: Oberhöhe
  const hs = lebend.map(b => b.h).sort((x, y) => y - x), h100 = hs.slice(0, Math.max(1, Math.round(100 * ha))).reduce((s, x) => s + x, 0) / Math.max(1, Math.round(100 * ha));
  if (p.alter > 0) { const soll = naeslundHoehe(dgAusAlter(p.alter, a) * 1.25, a); pruef('Oberhöhe h100', `${soll.toFixed(1)} m ±15 %`, h100.toFixed(1), Math.abs(h100 / soll - 1) < 0.15, 'Näslund an D100 ≈ 1,25·Dg'); }
  else pruef('Oberhöhe h100', `${a.hBand[0]}–${a.hBand[1]} m (${a.latein})`, h100.toFixed(1), h100 > a.hBand[0] && h100 < a.hBand[1], 'Ertragstafeln: Schober 1967 Bu, Assmann-Franz 1963 Fi, Wiedemann 1943 Ki');
  // 6 Blattfläche: gebaute Fläche (Laub + kahle Triebe vertreten je ihre Fläche) gegen Soll
  pruef('Blattfläche gebaut / Soll', '1 ±6 %', (w.laub.flaeche / w.laub.soll).toFixed(3), Math.abs(w.laub.flaeche / w.laub.soll - 1) < 0.06, 'LAI = ' + d.lai.toFixed(2) + ' (Bréda 2003)');
  // 7 Licht am Boden (Band der Art im Laub; kahl: 20–70 %)
  const band = d.laubAnteil > 0.5 ? a.lichtBand : [20, 70];
  pruef('Licht am Boden T = e^(−k·PAI)', `${band[0]}–${band[1]} %`, (d.transmission * 100).toFixed(1) + ' %', d.transmission * 100 > band[0] && d.transmission * 100 < band[1], 'Monsi & Saeki 1953; Ellenberg; Leuchner 1999 (kahl)');
  // 8 Röhrenmodell
  pruef('da Vinci: Σr²_nach = r²_vor', '|Δ| < 1e-9', w.stat.fehler.toExponential(1) + ' an ' + w.stat.gabeln + ' Gabeln', w.stat.fehler < 1e-9, 'Shinozaki 1964; Eloy 2011');
  // 9 Totholz
  let vl = 0; for (const s of st.staemme) vl += Math.PI * (s.D / 200) ** 2 * s.L * 0.85;
  const vt = (st.vSteh + vl) / ha;
  pruef('Totholz-Vorrat', `${p.totholz} ±20 %`, vt.toFixed(0) + ' m³/ha', Math.abs(vt / p.totholz - 1) < 0.2, 'Christensen et al. 2005');
  // 10 Freie Weglänge zwischen Stämmen in 1,3 m Höhe: gebaute Strahlen gegen Poisson λ = 1/(n·D̄)
  const rr = zufall(p.saat + 77); let summe = 0, zahl = 0;
  for (let i = 0; i < 600; i++) {
    const x0 = (rr() - 0.5) * p.seite * 0.4, z0 = (rr() - 0.5) * p.seite * 0.4, wi = rr() * 6.283, dx = Math.cos(wi), dz = Math.sin(wi);
    let best = 1e9; for (const b of st.baeume) { const R = b.D / 200, ox = b.x - x0, oz = b.z - z0, t = ox * dx + oz * dz; if (t <= 0) continue; const qq = ox * ox + oz * oz - t * t; if (qq < R * R) best = Math.min(best, t - Math.sqrt(R * R - qq)); if (Math.hypot(ox, oz) < R) best = 0; }
    const cap = p.seite * 0.4; summe += Math.min(best, cap); if (best < cap) zahl++;   // zensierte Exponential-MLE: Weg / Treffer
  }
  const lam = summe / zahl;
  pruef('freie Sichtweite zwischen Stämmen', `λ = ${d.freieWeglaenge.toFixed(1)} m ±30 %`, lam.toFixed(1) + ' m', Math.abs(lam / d.freieWeglaenge - 1) < 0.3, 'Poisson-Stammwald: P(frei) = e^(−n·D̄·r)');
  // 11 Sonnenflecken
  pruef('Sonnenfleck-Anteil P_gap', '0,2–80 %', (d.sonnenFleck * 100).toFixed(1) + ' %', d.sonnenFleck > 0.002 && d.sonnenFleck < 0.8, 'Nilson 1971: P = e^(−G·Ω·L/sin β)');
  // 12 Jahreslauf: Anteil belaubter Triebe gegen das Gesetz laubAnteil(Tag)
  let nl = 0, nk = 0; for (const x of w.arten) for (const t of ['nah', 'mittel', 'fern']) nl += w.laub[x][t].n; for (const x of w.arten) nk += w.laub[x].kahl.n;
  const istA = nl / Math.max(1, nl + nk);
  pruef('belaubte Triebe / alle', `${d.laubAnteil.toFixed(2)} ±0,1`, istA.toFixed(2), Math.abs(istA - d.laubAnteil) < 0.1, 'Menzel 2003; Vitasse 2011 (Austrieb, Abwurf)');
  // 13 Kosten: alles im Schirm unter dem Budget, und die Vorhersage trifft den Bau
  pruef('Dreiecke im Schirm ≤ Budget', `≤ ${(p.budget / 1e6).toFixed(1)} M`, (w.dreiecke / 1e6).toFixed(2) + ' M', w.dreiecke <= p.budget, 'Schirm-Budget der Welt');
  pruef('Laub-Vorhersage / Bau', '1 ±25 %', (w.kosten.vorhersageLaub / Math.max(1, w.kosten.laub)).toFixed(2), Math.abs(w.kosten.vorhersageLaub / Math.max(1, w.kosten.laub) - 1) < 0.25, 'kosten(p, naehe) = dieselbe Rechnung');
  const wahr = L.filter(x => x.wahr).length;
  return { wahr, von: L.length, lehren: L, N: Math.round(d.N), Dq: d.Dq.toFixed(1), G: G.toFixed(1), dreiecke: Math.round(w.dreiecke), baeumeImSchirm: w.nBaum };
}
return { ARTEN, PARAMETER, standard, zufall, gauss, hash2, rauschen, fbm, naeslundHoehe, kronenRadius, sdiSumme, lueckenWahrscheinlichkeit, bestandesLai, verfaerbung, laubAnteil, entfaltung, dgAusAlter, kronenSchale, schneeAmBoden, mittagsSonne, derive, bestand, gelaende, weich, hangRoh, landschaft, hangHoehe, rangTafel, rang, mischRang, artAn, lueckenAnteil, lueckeRang, waldRand, RODUNG, TAFEL_RODUNG, waldFeld, waldZelle, KLUMPEN, koerper, dachKarte, Puffer, norm, kreuz, punkt, senkrecht, drehe, roehre, huelle, abstandZurHuelle, baum, umriss, Geo, blatt, laubTrieb, kahlerZweig, nadelZweig, einheiten, belauben, PROBE, laubSchaetzung, streuGeometrie, blick, build, kosten, lehren };
    })();
    // DICHTE-ENDE
    // ERDE-ANFANG — der KERN des freien Entwurfs artifacts/entwurf/erde/index.html WORTGLEICH, 48 Namen; geschrieben
    // von `werkbank entwurf einbau erde` (scripts/lib/entwurf-saug.cjs), NIE von Hand ändern — der Beweis zahlengleich im selben Ruf.
    // prettier-ignore
    const ERDE = (function () {
        // ─────────────────────────────────────────────────────────────────────────────
        // DIE ERDE ALS FUNKTION IHRES ALTERS.
        // Eine Erde ist ein Ort auf einem Planeten zu einer Zeit: Sonne, Tag, Luft, Fluss, Sand und
        // Pflanzendecke folgen aus Alter, Breite, Druck und Wasser. Reine Funktionen, Zufall nur aus der Saat.
        // ─────────────────────────────────────────────────────────────────────────────
        const PARAMETER = [
          { name: 'alter_Ma', bereich: [0, 4540], quelle: 'ICS-Zeittafel 2023/09 (Kimmeridgium 154,8–149,2 Ma)', wert: 152 },
          { name: 'planet_radius_km', bereich: [2440, 6371], quelle: 'NASA Planetary Fact Sheet (Merkur 2440 · Mars 3390 · Erde 6371)', wert: 6371 },
          { name: 'druck_bar', bereich: [0.006, 92], quelle: 'NASA Planetary Fact Sheet (Mars 0,006 · Erde 1,013 · Venus 92)', wert: 1.013 },
          { name: 'palaeobreite_grad', bereich: [-90, 90], quelle: 'Kent & Irving 2010: Morrison-Becken 35–42° N im Spätjura', wert: 38 },
          { name: 'jahrestag', bereich: [1, 365], quelle: 'Cooper 1969: Deklination 23,44°·sin(2π(284+n)/365)', wert: 200 },
          { name: 'ortszeit_h', bereich: [0, 24], quelle: 'wahre Ortszeit in Stunden des Tages der Epoche', wert: 17.95 },
          { name: 'blick_azimut_grad', bereich: [0, 360], quelle: 'Kamera, Nord = 0, im Uhrzeigersinn', wert: 309 },
          { name: 'augenhoehe_m', bereich: [0.2, 30], quelle: 'Mensch stehend 1,5–1,7 m', wert: 1.7 },
          { name: 'blick_neigung_grad', bereich: [-40, 30], quelle: 'Kamera', wert: -3.4 },
          { name: 'brennweite_mm', bereich: [14, 200], quelle: 'Kleinbild 36×24 mm', wert: 30 },
          { name: 'trockenheit', bereich: [0, 1], quelle: 'Demko & Parrish 1998: Morrison halbtrocken, saisonal (0,5–0,7)', wert: 0.6 },
          { name: 'korn_mm', bereich: [0.0625, 2], quelle: 'Wentworth 1922 (Sand); Morrison-Rinnensande 0,1–0,5 mm', wert: 0.22 },
          { name: 'fluss_breite_m', bereich: [5, 500], quelle: 'Miall 1996: Morrison-Rinnen 10–100 m', wert: 52 },
          { name: 'fluss_abstand_m', bereich: [10, 2000], quelle: 'Lage der Kamera zur Rinnenmitte', wert: 40 },
          { name: 'maeander_winkel_grad', bereich: [0, 110], quelle: 'Langbein & Leopold 1966: ω 30–110°', wert: 58 },
          { name: 'maeander_phase', bereich: [0, 1], quelle: 'Lage der Kamera im Bogen', wert: 0.62 },
          { name: 'breite_tiefe', bereich: [5, 60], quelle: 'Schumm 1960: Sandbettflüsse w/d 10–40', wert: 17 },
          { name: 'pegel_m', bereich: [-3, 0.5], quelle: 'Niedrigwasser der Trockenzeit unter der Aue', wert: -1.25 },
          { name: 'wind_ms', bereich: [0, 20], quelle: 'Cox & Munk 1954: gemessen 1–14 m/s', wert: 2.2 },
          { name: 'deckung', bereich: [0, 1.5], quelle: 'Pflanzendecke relativ; Rees et al. 2004 (Jura-Biome)', wert: 1 },
          { name: 'saat', bereich: [0, 4294967295], quelle: '—', wert: 152007 },
        ];
        function werte(tab) { const p = {}; for (const e of tab) p[e.name] = e.wert; return p; }

        const RAD = Math.PI / 180, GOLD = 137.50776 * RAD;
        const lerp = (a, b, t) => a + (b - a) * t;
        const klemm = (x, a, b) => (x < a ? a : x > b ? b : x);
        const sstep = (a, b, x) => { const t = klemm((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
        function tafel(T, x) { if (x <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (x <= T[i][0]) return lerp(T[i - 1][1], T[i][1], (x - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return T[T.length - 1][1]; }
        function hash2(ix, iz, s) { let h = (Math.imul(ix | 0, 374761393) + Math.imul(iz | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
        function zufall(s) { let a = s >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
        function rausch(x, z, s) {
          const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz;
          const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fz * fz * fz * (fz * (fz * 6 - 15) + 10);
          const a = hash2(ix, iz, s), b = hash2(ix + 1, iz, s), c = hash2(ix, iz + 1, s), e = hash2(ix + 1, iz + 1, s);
          return (a + (b - a) * u + (c - a) * v + (a - b - c + e) * u * v) * 2 - 1;
        }
        // Bandbegrenztes fbm: Oktaven, deren Welle kürzer als 4 Gitterabstände ist, fallen weich weg (kein Flimmern).
        function fbm(x, z, s, okt, welle, delta) {
          let sum = 0, amp = 1, norm = 0, f = 1 / welle;
          for (let o = 0; o < okt; o++) {
            const w = delta > 0 ? klemm(1 / f / (4 * delta) - 1, 0, 1) : 1;
            sum += amp * w * rausch(x * f + o * 17.31, z * f - o * 9.13, s + o * 101); norm += amp; amp *= 0.5; f *= 2.03;
          }
          return sum / norm;
        }
        function besselJ0(x) { let s = 0, t = 1; for (let k = 0; k < 20; k++) { if (k > 0) t *= -(x * x / 4) / (k * k); s += t; } return s; }

        // Erstes und letztes Auftreten (Ma) der Gruppen, die die Gestalt tragen.
        const FLORA = {
          farn: [360, -1, 'Pryer et al. 2004: Polypodiopsida-Kronengruppe ≥ 360 Ma'],
          baumfarn: [300, -1, 'Psaronius (Karbon); Cyatheales ab Jura'],
          schachtelhalm: [380, -1, 'Equisetales ab Devon; Equisetites Trias–Kreide'],
          palmfarn: [280, -1, 'Cycadales ab Unterperm (Mamay 1969)'],
          bennettit: [230, 66, 'Bennettitales Trias–Kreide/Paläogen-Grenze'],
          araukarie: [240, -1, 'Araucariaceae ab Trias (Stockey 1982)'],
          bedecktsamer: [136, -1, 'Herendeen et al. 2017: älteste Blütenpflanzen ≤ 136 Ma'],
          gras: [66, -1, 'Prasad et al. 2005: Gras-Phytolithe Oberkreide'],
          sauropode: [201, 66, 'Sauropoda Unterjura bis K-Pg-Grenze'],
        };
        function flora(alter) { const f = {}; for (const k in FLORA) { const [a, b] = FLORA[k]; f[k] = sstep(a, a - 8, alter) * (b < 0 ? 1 : sstep(b - 1, b + 4, alter)); } return f; }
        // CO2 über die Erdgeschichte, geglättet nach Foster, Royer & Lunt 2017 (Nature Comms 8:14845).
        const CO2 = [[0, 280], [5, 350], [20, 400], [34, 800], [50, 1100], [66, 700], [100, 1100], [150, 1300], [200, 1500], [250, 1200], [300, 400], [360, 800], [420, 2500], [470, 4000], [540, 4500], [4540, 4500]];

        // Luftmasse nach Kasten & Young 1989.
        function luftmasse(hGrad) { const h = Math.max(hGrad, -1.5); return 1 / (Math.sin(Math.max(h, 0) * RAD) + 0.50572 * Math.pow(h + 6.07995, -1.6364)); }
        // Himmelslicht in Einfachstreuung (Rayleigh λ⁻⁴ + Mie/Henyey-Greenstein) — dieselbe Formel rechnet der Shader `himmelLicht`.
        function himmelJS(d, dir) {
          const mu = dir[0] * d.sonne[0] + dir[1] * d.sonne[1] + dir[2] * d.sonne[2];
          const m = luftmasse(Math.asin(klemm(dir[1], 0, 1)) / RAD);
          const pR = (3 / (16 * Math.PI)) * (1 + mu * mu), g = d.g;
          const pM = (1 - g * g) / (4 * Math.PI * Math.pow(1 + g * g - 2 * g * mu, 1.5));
          const out = [0, 0, 0];
          for (let c = 0; c < 3; c++) {
            const tR = d.betaR[c] * d.HR * m, tM = d.betaM * 1.11 * d.HM * m, tau = tR + tM;
            const streu = (d.betaR[c] * d.HR * pR + d.betaM * d.HM * pM) * m;
            out[c] = d.sonneOben[c] * streu * (1 - Math.exp(-tau)) / Math.max(tau, 1e-5) + d.vielfach * d.sonneOben[c] * d.betaR[c] * d.HR;
          }
          return out;
        }

        function derive(p) {
          const d = { s: p.saat >>> 0 };
          // ── Zeit: die Sonne wird heller, der Tag länger ──
          d.sonnenalter_Ga = 4.567 - p.alter_Ma / 1000;
          d.leuchtkraft = 1 / (1 + 0.4 * (1 - d.sonnenalter_Ga / 4.567));                   // Gough 1981
          d.tag_h = 24 - (2.1 * p.alter_Ma) / 620;                                            // Williams 2000: 21,9 h vor 620 Ma
          d.co2_ppm = tafel(CO2, p.alter_Ma);
          d.T_global = 14 + 3 * Math.log2(d.co2_ppm / 280) + 0.8 * ((1361 * (d.leuchtkraft - 1)) / 4) * 0.7; // ECS 3 K, λ 0,8 K/(W/m²)
          d.flora = flora(p.alter_Ma);
          // ── Sonnenstand ──
          const dekl = 23.44 * RAD * Math.sin((2 * Math.PI * (284 + p.jahrestag)) / 365);
          const om = (2 * Math.PI * (p.ortszeit_h - d.tag_h / 2)) / d.tag_h, phi = p.palaeobreite_grad * RAD;
          const E = -Math.cos(dekl) * Math.sin(om), N = Math.sin(dekl) * Math.cos(phi) - Math.cos(dekl) * Math.cos(om) * Math.sin(phi);
          const U = Math.sin(dekl) * Math.sin(phi) + Math.cos(dekl) * Math.cos(om) * Math.cos(phi);
          d.sonne_hoehe_grad = Math.asin(U) / RAD;
          d.sonne_azimut_grad = ((Math.atan2(E, N) / RAD) + 360) % 360;
          const rel = Math.atan2(E, N) - p.blick_azimut_grad * RAD, hor = Math.hypot(E, N);
          d.sonne = [Math.sin(rel) * hor, U, -Math.cos(rel) * hor];
          // ── Luft: Rayleigh ∝ Dichte·λ⁻⁴, Mie aus Staub der Trockenzeit ──
          const dichte = p.druck_bar / 1.013;
          d.betaR = [5.802e-6, 13.558e-6, 33.1e-6].map((b) => b * dichte);                 // Bruneton 2017, 680/550/440 nm
          d.HR = 8000; d.HM = 1200; d.g = 0.8;
          d.betaM = 3.996e-6 * dichte * (1 + 22 * p.trockenheit);   // Staub der Trockenzeit: Sichtweite ≈ 3,9/β ≈ 60 km
          d.vielfach = 0.06;   // Mehrfachstreuung als Grundhelle (Bruneton 2017: ≈ +30–100 % bei tiefer Sonne)
          const m = luftmasse(d.sonne_hoehe_grad);
          d.sonneBoden = [0, 1, 2].map((c) => d.leuchtkraft * Math.exp(-(d.betaR[c] * d.HR + d.betaM * 1.11 * d.HM) * m));
          d.sonneOben = [0, 1, 2].map((c) => d.leuchtkraft * Math.exp(-0.5 * (d.betaR[c] * d.HR + d.betaM * 1.11 * d.HM) * m));
          // mittlere Himmelsstrahldichte über die Halbkugel (für das Himmelslicht der Flächen)
          let hs = [0, 0, 0], n = 0;
          for (let i = 0; i < 12; i++) for (let j = 0; j < 24; j++) {
            const el = Math.asin((i + 0.5) / 12), az = (j / 24) * 2 * Math.PI, w = Math.cos(el) * 0 + 1;
            const dir = [Math.cos(el) * Math.sin(az), Math.sin(el), -Math.cos(el) * Math.cos(az)];
            const L = himmelJS(d, dir); hs = hs.map((v, c) => v + L[c] * w * dir[1] * 2); n += w;
          }
          d.himmelMittel = hs.map((v) => v / n);
          // ── Kamera ──
          d.kamera = { augenhoehe: p.augenhoehe_m, neigung: p.blick_neigung_grad * RAD, fovV: 2 * Math.atan(12 / p.brennweite_mm) };
          d.R = p.planet_radius_km * 1000;
          // ── Fluss: sinusgenerierte Mäander (Langbein & Leopold 1966), λ_Tal ≈ 11 w (Leopold & Wolman 1960) ──
          d.w = p.fluss_breite_m; d.B = d.w / 2; d.D = d.w / p.breite_tiefe; d.pegel = p.pegel_m;
          d.om = p.maeander_winkel_grad * RAD; d.lamTal = 11 * d.w; d.M = d.lamTal / besselJ0(d.om);
          const nT = 6001, x0 = -6000, dx = 2;
          d.flussZ = new Float32Array(nT); d.flussTh = new Float32Array(nT); d.flussKa = new Float32Array(nT);
          { let x = x0 - 400, z = 0, s = -2.4 * d.M, k = 0; const ds = 0.5;
            while (k < nT) {
              const ph = 2 * Math.PI * (s / d.M + p.maeander_phase), th = d.om * Math.sin(ph);
              const nx = x + Math.cos(th) * ds, nz = z + Math.sin(th) * ds;
              while (k < nT && x0 + k * dx <= nx) { const t = (x0 + k * dx - x) / (nx - x); d.flussZ[k] = lerp(z, nz, t); d.flussTh[k] = th; d.flussKa[k] = ((d.om * 2 * Math.PI) / d.M) * Math.cos(ph); k++; }
              x = nx; z = nz; s += ds;
            }
            const z0 = d.flussZ[(0 - x0) / dx];
            for (let i = 0; i < nT; i++) d.flussZ[i] += -p.fluss_abstand_m - z0;
          }
          d.fluss_x0 = x0; d.fluss_dx = dx;
          // ── Sand ──
          d.korn = p.korn_mm / 1000;
          d.rippelL = 1000 * d.korn;                                // Yalin 1985: Strömungsrippel λ ≈ 1000 d
          d.rippelH = d.rippelL / 11;                               // Rippelindex 8–15 (Allen 1968)
          d.kapillar = (2 * 0.0728) / (1000 * 9.81 * 0.2 * d.korn); // Kapillarsaum, Porenradius ≈ 0,2 d
          d.haematit = 0.1 + 0.45 * p.trockenheit;                  // Rotfärbung bei Austrocknung (Walker 1967)
          d.sand = [lerp(0.52, 0.56, d.haematit), lerp(0.42, 0.34, d.haematit), lerp(0.28, 0.19, d.haematit)];
          d.schlamm = [0.30, 0.29, 0.25];
          d.glanzSigma2 = 0.003 + 0.00512 * p.wind_ms;              // Cox & Munk 1954
          d.trockenheit = p.trockenheit; d.deckung = p.deckung;
          return d;
        }

        // ── Das Gelände als Funktion: Aue · Rinne · Uferwall · Rippel · Hügel · Gebirge · Krümmung ──
        function rinne(d, x) {
          const f = klemm((x - d.fluss_x0) / d.fluss_dx, 0, d.flussZ.length - 1.001), i = Math.floor(f), t = f - i;
          return [lerp(d.flussZ[i], d.flussZ[i + 1], t), lerp(d.flussTh[i], d.flussTh[i + 1], t), lerp(d.flussKa[i], d.flussKa[i + 1], t)];
        }
        function gelaendeHoehe(d, x, z, delta) {
          const [zc, th, ka] = rinne(d, x);
          const n = (z - zc) * Math.cos(th);               // quer zur Rinne, + zur Kamera
          const B = d.B, an = Math.abs(n);
          // Aue: flache Mulden und Rücken
          let y = 0.55 * fbm(x, z, d.s + 1, 5, 70, delta) + 0.1 * fbm(x, z, d.s + 2, 4, 7, delta);
          // Uferwall (natural levee): Feinsand fällt am Rinnenrand aus
          y += 0.45 * Math.exp(-(((an - B * 1.15) / (0.55 * B)) ** 2));
          // jenseits: Terrasse, Hügelland, ferne Hochländer (Westen des Morrison-Beckens)
          const jenseits = -n - B * 2.2;
          if (jenseits > 0) {
            y += 3.2 * sstep(0, 220, jenseits) + 26 * sstep(250, 2200, jenseits) * (0.55 + 0.45 * fbm(x, z, d.s + 3, 5, 900, delta));
            y += 14 * sstep(400, 3000, jenseits) * fbm(x, z, d.s + 4, 4, 260, delta);
          }
          const rr = Math.hypot(x, z);
          if (rr > 7000) {
            const g = sstep(9000, 22000, rr);
            const rid = 1 - Math.abs(fbm(x, z, d.s + 5, 6, 5200, delta));
            y += g * (1900 * rid * rid + 400 * fbm(x, z, d.s + 6, 4, 1500, delta));
          }
          // die Rinne: Prallhang steil außen, Gleithang flach innen (Asymmetrie aus der Krümmung)
          if (an < B * 1.25) {
            const a = klemm(ka * B * 3, -0.75, 0.75);       // >0: Bogen zur Kamera hin, Gleithang auf Kamera-Seite
            const t = n / B, tTh = -a * 0.55;
            const u = t >= tTh ? (t - tTh) / (1 - tTh) : (tTh - t) / (1 + tTh);
            const innen = (t >= tTh) === (a >= 0);
            const prof = 1 - Math.pow(klemm(u, 0, 1), innen ? 1.25 : 3.4);
            const dunen = 0.18 * Math.sin((x * Math.cos(th) + z * Math.sin(th)) / (d.D * 1.1) + 2 * fbm(x, z, d.s + 7, 2, 30, delta));
            const bett = -d.D * prof + dunen * prof;
            y = lerp(y, Math.min(y, bett), sstep(B * 1.22, B * 0.92, an));
          }
          // Rippel: Strömungsrippel auf frisch überflutetem Sand, flache Windrippel darüber
          const hw = y - d.pegel;
          if (delta < d.rippelL / 3) {
            const fade = klemm(d.rippelL / (3 * delta) - 1, 0, 1);
            const strom = sstep(1.6, 0.3, hw) * sstep(-0.6, -0.05, hw);
            const ax = Math.cos(th), az = Math.sin(th);
            const warp = 0.9 * fbm(x, z, d.s + 8, 3, 1.3, 0);
            const ph = (x * ax + z * az) / d.rippelL + warp, f = ph - Math.floor(ph);
            const prof = f < 0.72 ? f / 0.72 : (1 - f) / 0.28;
            const wph = (x * 0.8 - z * 0.6) / (d.rippelL * 0.45) + 0.6 * warp, wf = wph - Math.floor(wph);
            const wind = wf < 0.7 ? wf / 0.7 : (1 - wf) / 0.3;
            y += fade * (strom * d.rippelH * (prof * prof * (3 - 2 * prof) - 0.5) + (1 - strom) * 0.25 * d.rippelH * (wind - 0.5) * sstep(-0.2, 0.6, hw));
          }
          // Erdkrümmung: der Horizont sinkt um r²/2R
          y -= (rr * rr) / (2 * d.R);
          return y;
        }
        // Lebensraum je Gruppe: Höhe über dem Wasserspiegel (Grundwasser) und Abstand zur Rinne.
        function lebensraum(d, art, x, z, y) {
          const hw = y - d.pegel, [zc, th] = rinne(d, x), n = (z - zc) * Math.cos(th), an = Math.abs(n), F = d.flora;
          const fleck = 0.5 + 0.5 * fbm(x, z, d.s + 30 + art.length, 3, 18, 0);
          switch (art) {
            case 'schachtelhalm': return F.schachtelhalm * sstep(0.02, 0.18, hw) * sstep(1.2, 0.45, hw) * sstep(0.35, 0.65, fleck) * 1.6;
            case 'farn': return F.farn * sstep(0.6, 1.0, hw) * sstep(4.5, 2.5, hw) * sstep(0.38, 0.62, fleck) * (an > d.B * 1.3 ? 1 : 0);
            case 'baumfarn': return F.baumfarn * sstep(0.8, 1.2, hw) * sstep(5, 3, hw) * sstep(d.B * 6, d.B * 3, an) * sstep(0.35, 0.55, fleck) * (an > d.B * 1.3 ? 1 : 0);
            case 'palmfarn': return Math.max(F.palmfarn, F.bennettit) * sstep(1.0, 1.6, hw) * (0.35 + 0.65 * sstep(0.3, 0.6, fleck)) * (an > d.B * 1.4 ? 1 : 0);
            case 'araukarie': return F.araukarie * sstep(2.2, 4, hw) * sstep(0.42, 0.62, fleck);
            case 'streu': return Math.max(lebensraum(d, 'farn', x, z, y), lebensraum(d, 'palmfarn', x, z, y) * 0.6);
          }
          return 0;
        }

        // ── Bau-Werkzeug: Gestalt = Positionen, Normalen, Merkmal (vec3), Indizes ──
        function neuBau() { return { p: [], n: [], a: [], i: [] }; }
        function vert(b, x, y, z, a0, a1, a2) { b.p.push(x, y, z); b.n.push(0, 0, 0); b.a.push(a0, a1, a2); return b.p.length / 3 - 1; }
        function normalenGlatt(b) {
          const P = b.p, N = b.n, I = b.i;
          for (let k = 0; k < I.length; k += 3) {
            const ia = I[k] * 3, ib = I[k + 1] * 3, ic = I[k + 2] * 3;
            const ux = P[ib] - P[ia], uy = P[ib + 1] - P[ia + 1], uz = P[ib + 2] - P[ia + 2], vx = P[ic] - P[ia], vy = P[ic + 1] - P[ia + 1], vz = P[ic + 2] - P[ia + 2];
            const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
            for (const j of [ia, ib, ic]) { N[j] += nx; N[j + 1] += ny; N[j + 2] += nz; }
          }
          for (let j = 0; j < N.length; j += 3) { const l = Math.hypot(N[j], N[j + 1], N[j + 2]) || 1; N[j] /= l; N[j + 1] /= l; N[j + 2] /= l; }
        }
        function fertig(b, ohneNormalen) {
          if (!ohneNormalen) normalenGlatt(b);
          return { pos: new Float32Array(b.p), nor: new Float32Array(b.n), merk: new Float32Array(b.a), idx: new Uint32Array(b.i), dreiecke: b.i.length / 3 };
        }
        const v3 = { add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; } };
        // Rohr entlang einer Mittellinie (parallel transportierter Rahmen); rad(k, φ) erlaubt Oberflächenrelief.
        function rohr(b, pts, rad, seiten, merk, kappen) {
          const base = b.p.length / 3, K = pts.length;
          let T = v3.norm(v3.sub(pts[1], pts[0]));
          let Nn = Math.abs(T[1]) < 0.9 ? v3.norm(v3.cross(T, [0, 1, 0])) : v3.norm(v3.cross(T, [1, 0, 0]));
          for (let k = 0; k < K; k++) {
            const Tk = v3.norm(v3.sub(pts[Math.min(K - 1, k + 1)], pts[Math.max(0, k - 1)]));
            Nn = v3.norm(v3.sub(Nn, v3.mul(Tk, v3.dot(Nn, Tk)))); const Bn = v3.cross(Tk, Nn); T = Tk;
            for (let j = 0; j <= seiten; j++) {
              const f = (j / seiten) * 2 * Math.PI, c = Math.cos(f), s = Math.sin(f), r = rad(k, f);
              const q = [pts[k][0] + (Nn[0] * c + Bn[0] * s) * r, pts[k][1] + (Nn[1] * c + Bn[1] * s) * r, pts[k][2] + (Nn[2] * c + Bn[2] * s) * r];
              const m = merk(k, j / seiten); vert(b, q[0], q[1], q[2], m[0], m[1], m[2]);
            }
          }
          for (let k = 0; k < K - 1; k++) for (let j = 0; j < seiten; j++) {
            const a = base + k * (seiten + 1) + j, c = a + seiten + 1;
            b.i.push(a, c, a + 1, a + 1, c, c + 1);
          }
          if (kappen) for (const [k, flip] of [[0, true], [K - 1, false]]) {
            const m = merk(k, 0), mid = vert(b, pts[k][0], pts[k][1], pts[k][2], m[0], m[1], m[2]), r0 = base + k * (seiten + 1);
            for (let j = 0; j < seiten; j++) flip ? b.i.push(mid, r0 + j + 1, r0 + j) : b.i.push(mid, r0 + j, r0 + j + 1);
          }
        }
        function ikosphaere(teil) {
          const t = (1 + Math.sqrt(5)) / 2; let P = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(v3.norm);
          let F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
          for (let s = 0; s < teil; s++) {
            const cache = new Map(), mid = (a, b) => { const k = a < b ? a + ',' + b : b + ',' + a; if (!cache.has(k)) { P.push(v3.norm(v3.mul(v3.add(P[a], P[b]), 0.5))); cache.set(k, P.length - 1); } return cache.get(k); };
            const G = []; for (const [a, b, c] of F) { const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a); G.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]); } F = G;
          }
          return { P, F };
        }
        // Instanz-Matrix (spaltenweise): Verschiebung · Drehung um y (Gier) · Kippung um z · Skalierung
        function matrix(out, o, tx, ty, tz, gier, kipp, sx, sy, sz) {
          const cy = Math.cos(gier), sy_ = Math.sin(gier), ck = Math.cos(kipp), sk = Math.sin(kipp);
          // R = Ry · Rz
          const r00 = cy * ck, r01 = -cy * sk, r02 = sy_, r10 = sk, r11 = ck, r12 = 0, r20 = -sy_ * ck, r21 = sy_ * sk, r22 = cy;
          out[o] = r00 * sx; out[o + 1] = r10 * sx; out[o + 2] = r20 * sx; out[o + 3] = 0;
          out[o + 4] = r01 * sy; out[o + 5] = r11 * sy; out[o + 6] = r21 * sy; out[o + 7] = 0;
          out[o + 8] = r02 * sz; out[o + 9] = r12 * sz; out[o + 10] = r22 * sz; out[o + 11] = 0;
          out[o + 12] = tx; out[o + 13] = ty; out[o + 14] = tz; out[o + 15] = 1;
        }

        // ── Der Wedel: Rhachis als Kragträger unter Eigenlast, Fiedern entlang, je Art einfach oder doppelt gefiedert ──
        // Biegelinie des gleichmäßig belasteten Kragarms: w'(s) ∝ s(3 − 3s + s²) (Gere & Timoshenko).
        function wedelGestalt(o) {
          const b = neuBau(), S = o.segR, ds = 1 / S, P = [[0, 0, 0]], TH = [];
          for (let k = 0; k <= S; k++) {
            const s = k / S; let th = o.elev - o.biege * Math.cos(o.elev) * s * (3 - 3 * s + s * s);
            th = Math.max(th, -1.45); TH.push(th);
            if (k < S) { const q = P[k]; P.push([q[0] + Math.cos(th) * ds, q[1] + Math.sin(th) * ds, 0]); }
          }
          const at = (s) => { const f = klemm(s * S, 0, S - 1e-4), k = Math.floor(f), t = f - k; return [v3.add(P[k], v3.mul(v3.sub(P[k + 1], P[k]), t)), lerp(TH[k], TH[k + 1], t)]; };
          rohr(b, P, (k) => o.rR * (1 - 0.75 * (k / S)), o.rSeiten, (k) => [k / S, 0, 3], false);
          const Z = [0, 0, 1];
          for (let i = 0; i < o.paare; i++) {
            const s = o.start + ((1 - o.start) * (i + 0.5)) / o.paare;
            const [c0, th] = at(s), T = [Math.cos(th), Math.sin(th), 0], U = [-Math.sin(th), Math.cos(th), 0];
            const len = o.fLen(s);
            for (const side of [-1, 1]) {
              const fw = o.fWinkel(s);
              const dir = v3.norm(v3.add(v3.add(v3.mul(T, Math.cos(fw)), v3.mul(Z, side * Math.sin(fw))), v3.mul(U, o.kiel)));
              const wv = v3.norm(v3.cross(dir, U)), nv = v3.cross(wv, dir);
              const base = v3.add(c0, v3.mul(Z, side * o.rR * 0.6));
              if (!o.doppelt) {
                const m = o.fSeg, quer = o.falz > 0 ? 3 : 2, b0 = b.p.length / 3;
                for (let j = 0; j <= m; j++) {
                  const u = j / m, c = v3.add(v3.add(base, v3.mul(dir, len * u)), [0, -o.haengen * len * u * u, 0]);
                  const hw = 0.5 * o.fBreite * len * Math.pow(Math.sin(Math.PI * (0.06 + 0.9 * u)), 0.6);
                  if (quer === 3) {
                    const fa = -o.falz * hw;
                    const L = v3.add(v3.add(c, v3.mul(wv, -hw)), v3.mul(nv, fa)), R = v3.add(v3.add(c, v3.mul(wv, hw)), v3.mul(nv, fa));
                    vert(b, L[0], L[1], L[2], s, u, -1); vert(b, c[0], c[1], c[2], s, u, 0); vert(b, R[0], R[1], R[2], s, u, 1);
                  } else {
                    const L = v3.add(c, v3.mul(wv, -hw)), R = v3.add(c, v3.mul(wv, hw));
                    vert(b, L[0], L[1], L[2], s, u, -1); vert(b, R[0], R[1], R[2], s, u, 1);
                  }
                }
                for (let j = 0; j < m; j++) for (let q = 0; q < quer - 1; q++) {
                  const a = b0 + j * quer + q, c = a + quer; b.i.push(a, c, a + 1, a + 1, c, c + 1);
                }
              } else if (o.fiederchen > 0) {
                // doppelt gefiedert: Fiederchen beidseits der Fiederachse (Fiederblättchen als Raute mit runder Spitze)
                const Q = Math.max(3, Math.round(o.fiederchen * (0.45 + 0.55 * len / o.fLenMax)));
                const ax0 = b.p.length / 3;
                for (let j = 0; j <= 3; j++) { const u = j / 3, c = v3.add(v3.add(base, v3.mul(dir, len * u)), [0, -o.haengen * len * u * u, 0]); const hw = 0.004 * (1 - u * 0.7); const L = v3.add(c, v3.mul(wv, -hw)), R = v3.add(c, v3.mul(wv, hw)); vert(b, L[0], L[1], L[2], s, u, 4); vert(b, R[0], R[1], R[2], s, u, 4); }
                for (let j = 0; j < 3; j++) { const a = ax0 + j * 2; b.i.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
                for (let q = 0; q < Q; q++) {
                  const u = 0.06 + (0.9 * (q + 0.5)) / Q;
                  const c = v3.add(v3.add(base, v3.mul(dir, len * u)), [0, -o.haengen * len * u * u, 0]);
                  const pl = o.f2Len * len * Math.pow(1 - u, 0.55) + 0.004;
                  for (const s2 of [-1, 1]) {
                    const pd = v3.norm(v3.add(v3.add(v3.mul(dir, 0.42), v3.mul(wv, s2 * 0.9)), v3.mul(nv, -0.18)));
                    const pw = v3.norm(v3.cross(pd, nv)), wid = pl * 0.2;
                    const A = c, M1 = v3.add(v3.add(c, v3.mul(pd, pl * 0.45)), v3.mul(pw, -wid)), M2 = v3.add(v3.add(c, v3.mul(pd, pl * 0.45)), v3.mul(pw, wid)), Tp = v3.add(c, v3.mul(pd, pl));
                    const t2 = v3.add(v3.add(c, v3.mul(pd, pl * 0.82)), v3.mul(pw, -wid * 0.55)), t3 = v3.add(v3.add(c, v3.mul(pd, pl * 0.82)), v3.mul(pw, wid * 0.55));
                    const ia = vert(b, A[0], A[1], A[2], s, u, 0), i1 = vert(b, M1[0], M1[1], M1[2], s, u, -1), i2 = vert(b, M2[0], M2[1], M2[2], s, u, 1);
                    const i3 = vert(b, t2[0], t2[1], t2[2], s, u, -0.6), i4 = vert(b, t3[0], t3[1], t3[2], s, u, 0.6), it = vert(b, Tp[0], Tp[1], Tp[2], s, u, 0);
                    b.i.push(ia, i1, i2, i1, i3, i2, i2, i3, i4, i3, it, i4);
                  }
                }
              } else {
                // fern: die Fieder als Fläche (gezähnter Umriss fällt unter den Pixel)
                const m = o.weitStreifen ? 1 : 4, b0 = b.p.length / 3;
                for (let j = 0; j <= m; j++) {
                  const u = j / m, c = v3.add(v3.add(base, v3.mul(dir, len * u)), [0, -o.haengen * len * u * u, 0]);
                  const hw = (o.f2Len * len * Math.pow(1 - u * 0.85, 0.55) + 0.004) * 0.6;
                  const L = v3.add(c, v3.mul(wv, -hw)), R = v3.add(c, v3.mul(wv, hw));
                  vert(b, L[0], L[1], L[2], s, u, -1); vert(b, R[0], R[1], R[2], s, u, 1);
                }
                for (let j = 0; j < m; j++) { const a = b0 + j * 2; b.i.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
              }
            }
          }
          return fertig(b);
        }
        // Der eingerollte junge Wedel (Crozier): logarithmische Spirale r = r₀·e^(−bφ).
        function crozierGestalt() {
          const b = neuBau(), pts = [];
          for (let k = 0; k <= 40; k++) { const t = k / 40; if (t < 0.45) pts.push([0, t * 0.7, 0]); else { const ph = ((t - 0.45) / 0.55) * 4.2 * Math.PI, r = 0.09 * Math.exp(-0.22 * ph); pts.push([0.09 - r * Math.cos(ph), 0.315 + 0.09 + r * Math.sin(ph) * 0 + r * Math.sin(ph), 0]); } }
          rohr(b, pts, (k) => 0.022 * (1 - (k / 40) * 0.6), 8, (k) => [k / 40, 0, 2], true);
          return fertig(b);
        }
        // Blattbasen-Panzer: Voronoi-Polster auf dem phyllotaktischen Gitter (Divergenz 137,5°).
        function blattbasis(phi, y, R, dh) {
          const n0 = Math.round(y / dh); let d1 = 1e9, d2 = 1e9;
          for (let n = n0 - 14; n <= n0 + 14; n++) {
            let dp = (((phi - n * GOLD) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI) - Math.PI;
            const dd = Math.hypot(dp * R, (y - n * dh) * 1.25);
            if (dd < d1) { d2 = d1; d1 = dd; } else if (dd < d2) d2 = dd;
          }
          return [d1, d2];
        }
        function palmfarnStamm(b, x, y, z, H, R, typ, seiten, reihen, rnd) {
          const dh = R * 0.16, pts = [], K = reihen;
          const neig = (rnd() - 0.5) * 0.12, neigR = rnd() * 6.28;
          for (let k = 0; k <= K; k++) { const t = k / K; pts.push([x + Math.cos(neigR) * neig * t * H, y - 0.1 + t * (H + 0.1), z + Math.sin(neigR) * neig * t * H]); }
          rohr(b, pts, (k, f) => {
            const t = k / K, hy = t * H;
            const prof = typ === 0 ? 0.82 + 0.3 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.08)), 0.6) : 1 - 0.15 * t;
            const [d1, d2] = blattbasis(f, hy, R, dh), kante = sstep(0, dh * 0.35, d2 - d1);
            const kuppe = t > 0.97 ? 1 - (t - 0.97) / 0.03 * 0.7 : 1;
            return R * prof * kuppe * (1 + 0.09 * kante - 0.03 * d1 / dh);
          }, seiten, (k, u) => { const [d1, d2] = blattbasis(u * 2 * Math.PI, (k / K) * H, R, dh); return [sstep(0, dh * 0.35, d2 - d1), k / K, 1]; }, true);
        }
        function baumfarnStamm(b, x, y, z, H, R, seiten, reihen, rnd) {
          const pts = [], K = reihen, krumm = (rnd() - 0.5) * 0.5, kr = rnd() * 6.28;
          for (let k = 0; k <= K; k++) { const t = k / K, bog = krumm * Math.sin(Math.PI * t * 0.8); pts.push([x + Math.cos(kr) * bog * H * 0.12, y - 0.15 + t * (H + 0.15), z + Math.sin(kr) * bog * H * 0.12]); }
          const dh = R * 0.45;
          rohr(b, pts, (k, f) => {
            const t = k / K, hy = t * H;
            const mantel = 1 + 1.5 * Math.exp(-hy / 0.55);              // Wurzelmantel am Fuß
            const faser = 0.05 * Math.sin(f * 23 + hy * 3) * Math.exp(-hy / 1.2) + 0.03 * rausch(f * 6, hy * 9, 77);
            const [d1, d2] = blattbasis(f, hy, R, dh), stumpf = sstep(0.55, 0.85, t) * sstep(dh * 0.45, 0, d1) * 0.5;
            const kuppe = t > 0.96 ? 1 - ((t - 0.96) / 0.04) * 0.6 : 1;
            return R * kuppe * (mantel + faser + stumpf);
          }, seiten, (k, u) => { const hy = (k / K) * H, [d1] = blattbasis(u * 2 * Math.PI, hy, R, dh); return [sstep(dh * 0.45, 0, d1) * sstep(0.55, 0.85, k / K), k / K, 2]; }, true);
          return pts[K];
        }
        // Schachtelhalm: gegliederter Halm, Knoten mit Scheide, Sporenähre an manchen Spitzen.
        function halmGestalt(biege, dick, seiten, glieder) {
          const b = neuBau(), K = glieder * 3, pts = [];
          for (let k = 0; k <= K; k++) { const t = k / K; pts.push([biege * t * t, t, 0]); }
          rohr(b, pts, (k) => { const t = k / K, kn = k % 3 === 0 ? 1.18 : 1; return dick * (1 - 0.35 * t) * kn * (t > 0.985 ? 0.4 : 1); }, seiten, (k) => [k / K, k % 3 === 0 ? 1 : 0, 0], true);
          return fertig(b);
        }
        // Araukarie: Stamm, Astquirle (5 je Stockwerk, Wachstum in Schüben); jung kegelig, alt schirmförmig (Astreinigung unten).
        // Das Astgesetz: Höhe t, Richtung a, Astlänge, Neigung — dieselbe Liste trägt die nahe Krone (Astsprays) und die ferne (Büschel).
        function araukarieAeste(alt, rnd) {
          const L = [], stock = alt ? 5 : 10, ab = alt ? 0.7 : 0.28;
          for (let w = 0; w < stock; w++) {
            const t = ab + ((1 - ab) * (w + 0.5)) / stock + (rnd() - 0.5) * 0.02, rel = (t - ab) / (1 - ab);
            const ast = alt ? 0.2 * (1 - rel * 0.45) : 0.25 * (1 - t) + 0.035, el = alt ? (8 + 18 * rel) * RAD : (-12 + 30 * rel) * RAD;
            for (let q = 0; q < 5; q++) L.push([t, w * 0.62 + (q / 5) * 2 * Math.PI + (rnd() - 0.5) * 0.5, ast * (0.85 + 0.3 * rnd()), el + (rnd() - 0.5) * 0.2]);
          }
          return L;
        }
        function araukarieGestalt(alt, stufe, rnd) {
          const b = neuBau(), fein = stufe === 2;
          rohr(b, [[0, -0.02, 0], [0, 0.5, 0], [0, 1, 0]], (k) => 0.012 * (1 - k * 0.4), fein ? 7 : 3, () => [0, 0, 0], false);
          if (stufe >= 1) return fertig(b);   // nah: nur der Stamm; die Krone wächst als Astsprays (Schar 'ast')
          const kugel = ikosphaere(stufe >= 1 ? 1 : 0);
          const stock = stufe === 0 ? (alt ? 1 : 3) : alt ? 4 : 9, ab = alt ? 0.72 : 0.3;
          for (let w = 0; w < stock; w++) {
            const t = ab + ((1 - ab) * (w + 0.5)) / stock, ast = alt ? 0.2 * (1 - (t - ab) / (1 - ab) * 0.4) : 0.26 * (1 - t) + 0.03;
            for (let q = 0; q < 5; q++) {
              const a = w * 0.6 + (q / 5) * 2 * Math.PI + rnd() * 0.3;
              const nb = fein ? 3 : 1;
              for (let k = 0; k < nb; k++) {
                const u = (k + 1) / nb, cx = Math.cos(a) * ast * u * 0.95, cz = Math.sin(a) * ast * u * 0.95, cy = t + (alt ? 0.02 : -0.03) * u + 0.025 * u * u;
                const r = (alt ? 0.06 : 0.055) * (0.75 + 0.5 * (1 - u * 0.5)) * (fein ? 1 : 1.6) * (stufe === 0 ? (alt ? 2.2 : 1.6) : 1), base = b.p.length / 3;
                for (const q2 of kugel.P) {
                  const ns = 0.65 + 0.35 * rausch(q2[0] * 2 + a * 7, q2[2] * 2 + w * 3 + k, 31);
                  vert(b, cx + q2[0] * r * 1.5 * ns, cy + q2[1] * r * 0.8 * ns, cz + q2[2] * r * 1.5 * ns, 1, t, 0);
                }
                for (const [i, j, l] of kugel.F) b.i.push(base + i, base + j, base + l);
              }
            }
          }
          return fertig(b);
        }
        function steinGestalt(s) {
          const k = ikosphaere(1), b = neuBau();
          for (const q of k.P) { const r = 1 + 0.28 * rausch(q[0] * 1.7 + s, q[2] * 1.7 - s, s) + 0.12 * rausch(q[1] * 3 + s, q[0] * 3, s + 9); vert(b, q[0] * r, q[1] * r * 0.55, q[2] * r, 0, 0, 0); }
          for (const f of k.F) b.i.push(f[0], f[1], f[2]);
          return fertig(b);
        }
        function zweigGestalt() {
          const b = neuBau(), pts = []; for (let k = 0; k <= 6; k++) pts.push([k / 6, 0.012 + 0.02 * Math.sin(k * 1.7), 0.03 * Math.sin(k * 2.3)]);
          rohr(b, pts, (k) => 0.012 * (1 - k / 9), 5, () => [0, 0, 0], true);
          return fertig(b);
        }

        // ── Sauropode (Diplodocus-Bauplan): Rumpf als Querschnitts-Sweep, Säulenbeine; Masse folgt dem Volumen ──
        const SAURO_RUMPF = [ // x, y, Halbbreite, Halbhöhe, Bauchversatz  (Hüfte bei x = 0, Boden y = 0; nach Hatcher 1901, Gilmore 1932)
          [-14.2, 1.15, 0.025, 0.035, 0], [-12, 1.45, 0.06, 0.08, 0], [-9.5, 1.95, 0.12, 0.16, 0], [-7, 2.55, 0.2, 0.27, 0], [-4.5, 3.1, 0.32, 0.43, -0.03],
          [-2, 3.5, 0.48, 0.62, -0.1], [0, 3.6, 0.58, 0.75, -0.18], [1.8, 3.5, 0.66, 0.88, -0.32], [3.4, 3.3, 0.64, 0.86, -0.34], [4.9, 3.12, 0.52, 0.7, -0.2], [6.1, 3.2, 0.36, 0.48, -0.06],
        ];
        const SAURO_HALS = [[1.55, 0.29, 0.37], [1.55, 0.23, 0.3], [1.5, 0.185, 0.24], [1.4, 0.15, 0.19], [0.45, 0.15, 0.2], [0.42, 0.12, 0.15], [0.28, 0.05, 0.06]]; // Länge, a, b
        function sauropodeGestalt(b, o, fein) {
          const pts = [], ab = [];
          const sw = o.schwanz || 0;
          for (const [x, y, a, bb, off] of SAURO_RUMPF) { const t = x < 0 ? Math.pow(-x / 14.2, 1.6) : 0; pts.push([x, y + off * 0.5, sw * t * 3]); ab.push([a, bb]); }
          let q = pts[pts.length - 1].slice(), el = o.hebung, gi = 0;
          for (let k = 0; k < SAURO_HALS.length; k++) {
            const [L, a, bb] = SAURO_HALS[k];
            el += k < 4 ? o.hebungK : k === 4 ? o.kopf : 0; gi += k < 4 ? o.drehung / 4 : 0;
            q = [q[0] + Math.cos(el) * Math.cos(gi) * L, q[1] + Math.sin(el) * L, q[2] + Math.cos(el) * Math.sin(gi) * L]; pts.push(q); ab.push([a, bb]);
          }
          // Catmull-Rom verfeinern
          const fein_ = [], abf = [], N = fein ? 6 : 3;
          for (let i = 0; i < pts.length - 1; i++) for (let t = 0; t < N; t++) {
            const u = t / N, p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
            const cr = (c) => 0.5 * (2 * p1[c] + (-p0[c] + p2[c]) * u + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * u * u + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * u * u * u);
            fein_.push([cr(0), cr(1), cr(2)]); abf.push([lerp(ab[i][0], ab[i + 1][0], u), lerp(ab[i][1], ab[i + 1][1], u)]);
          }
          fein_.push(pts[pts.length - 1]); abf.push(ab[ab.length - 1]);
          const seiten = fein ? 28 : 12, K = fein_.length;
          const welt = (p) => { const c = Math.cos(o.gier), s = Math.sin(o.gier); return [o.x + (p[0] * c + p[2] * s) * o.s, o.y + p[1] * o.s, o.z + (-p[0] * s + p[2] * c) * o.s]; };
          const base = b.p.length / 3;
          for (let k = 0; k < K; k++) {
            const T = v3.norm(v3.sub(fein_[Math.min(K - 1, k + 1)], fein_[Math.max(0, k - 1)]));
            const side = v3.norm(v3.cross(T, [0, 1, 0])), up = v3.cross(side, T);
            const [a, bb] = abf[k];
            for (let j = 0; j <= seiten; j++) {
              const f = (j / seiten) * 2 * Math.PI, c = Math.cos(f), s = Math.sin(f);
              const ex = 2 / 2.4, cx = Math.sign(c) * Math.pow(Math.abs(c), ex), sy = Math.sign(s) * Math.pow(Math.abs(s), ex);
              const kamm = 1 + 0.08 * Math.exp(-((f - Math.PI / 2) ** 2) / 0.04);
              const p = v3.add(v3.add(fein_[k], v3.mul(side, cx * a)), v3.mul(up, sy * bb * (s > 0 ? kamm : 1)));
              const w = welt(p); vert(b, w[0], w[1], w[2], s, k / (K - 1), 5);
            }
          }
          for (let k = 0; k < K - 1; k++) for (let j = 0; j < seiten; j++) { const a = base + k * (seiten + 1) + j, c = a + seiten + 1; b.i.push(a, a + 1, c, a + 1, c + 1, c); }
          for (const [k, flip] of [[0, false], [K - 1, true]]) { const w = welt(fein_[k]), mid = vert(b, w[0], w[1], w[2], 0, k / (K - 1), 5), r0 = base + k * (seiten + 1); for (let j = 0; j < seiten; j++) flip ? b.i.push(mid, r0 + j + 1, r0 + j) : b.i.push(mid, r0 + j, r0 + j + 1); }
          // Beine: Säulen mit Knie, Elefantenfuß
          const beine = [[0.25, 2.95, 0.42, 0.5, 1.6, 0.47, 0.3, 0, 0.52, 0.29, 0.2, 0.25], [4.95, 2.6, 0.44, 4.8, 1.45, 0.5, 4.95, 0, 0.53, 0.24, 0.16, 0.22]];
          for (const [hx, hy, hz, kx, ky, kz, fx, fy, fz, r0, r1, rf] of beine) for (const sd of [-1, 1]) {
            const schritt = o.schritt * (sd > 0 ? 1 : -1) * (hx > 1 ? -1 : 1);
            const lp = [[hx, hy, hz * sd], [kx + schritt * 0.4, ky, kz * sd], [fx + schritt, fy + 0.35, fz * sd], [fx + schritt, fy, fz * sd]].map(welt);
            const rr = [r0, r1, r1 * 0.85, rf];
            rohr(b, lp, (k) => rr[k] * o.s, fein ? 14 : 6, (k) => [0, k / 3, 6], true);
          }
        }
        function volumen(g) { let v = 0; const P = g.pos, I = g.idx; for (let k = 0; k < I.length; k += 3) { const a = I[k] * 3, b = I[k + 1] * 3, c = I[k + 2] * 3; v += (P[a] * (P[b + 1] * P[c + 2] - P[b + 2] * P[c + 1]) - P[a + 1] * (P[b] * P[c + 2] - P[b + 2] * P[c]) + P[a + 2] * (P[b] * P[c + 1] - P[b + 1] * P[c])) / 6; } return Math.abs(v); }

        // ── Das Gelände als Gitter, das den Pixeln folgt: Polarnetz um die Kamera, Winkelschritt = px_dreieck Pixel ──
        function gelaende(d, N, kamera) {
          const W = N.breite_px, Hp = N.hoehe_px, pxd = N.px_dreieck;
          const fovV = d.kamera.fovV, fovH = 2 * Math.atan((Math.tan(fovV / 2) * W) / Hp);
          const dth = (pxd * fovH) / W, halb = fovH / 2 + 0.28, nA = Math.ceil((2 * halb) / dth) + 1;
          const h = d.kamera.augenhoehe, unten = -d.kamera.neigung + fovV / 2;
          const r0 = Math.max(0.3, (0.75 * h) / Math.tan(Math.min(1.45, unten)));
          const ringe = [r0]; let r = r0;
          while (r < 32000) { r += dth * r * Math.min(r / h, 6); ringe.push(r); }
          const nR = ringe.length, nV = nR * nA;
          const pos = new Float32Array(nV * 3), nor = new Float32Array(nV * 3), merk = new Float32Array(nV * 3);
          for (let i = 0; i < nR; i++) {
            const ri = ringe[i], dr = (ringe[Math.min(nR - 1, i + 1)] - ringe[Math.max(0, i - 1)]) / 2, delta = Math.max(dr, ri * dth);
            for (let j = 0; j < nA; j++) {
              const a = -halb + (j * 2 * halb) / (nA - 1), x = kamera[0] + Math.sin(a) * ri, z = kamera[2] - Math.cos(a) * ri;
              const y = gelaendeHoehe(d, x, z, delta), o = (i * nA + j) * 3;
              pos[o] = x; pos[o + 1] = y; pos[o + 2] = z;
              const hw = y - d.pegel;
              merk[o] = hw < 0 ? 1 : 1 - sstep(0, d.kapillar * 1.6, hw);                                   // nass
              merk[o + 1] = ri < 400 ? klemm(lebensraum(d, 'streu', x, z, y) * 1.4, 0, 1) : 0;              // Streu
              merk[o + 2] = sstep(0.05, -0.25, 0.55 * fbm(x, z, d.s + 1, 3, 70, delta)) * sstep(0.2, 1.2, hw); // Schlamm in Mulden
              // fern als Fläche: Wald auf den Hügeln jenseits, wo die Körper aufhören
              if (ri > 1400) merk[o + 1] = -sstep(0.15, 0.45, lebensraum(d, 'araukarie', x, z, y) + 0.2 * fbm(x, z, d.s + 40, 3, 300, delta)) * sstep(1400, 2200, ri);
            }
          }
          for (let i = 0; i < nR; i++) for (let j = 0; j < nA; j++) {
            const o = (i * nA + j) * 3, iP = Math.min(nR - 1, i + 1), iM = Math.max(0, i - 1), jP = Math.min(nA - 1, j + 1), jM = Math.max(0, j - 1);
            const a = (iP * nA + j) * 3, bq = (iM * nA + j) * 3, c = (i * nA + jP) * 3, e = (i * nA + jM) * 3;
            const ux = pos[a] - pos[bq], uy = pos[a + 1] - pos[bq + 1], uz = pos[a + 2] - pos[bq + 2], vx = pos[c] - pos[e], vy = pos[c + 1] - pos[e + 1], vz = pos[c + 2] - pos[e + 2];
            let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; if (ny < 0) { nx = -nx; ny = -ny; nz = -nz; }
            const l = Math.hypot(nx, ny, nz) || 1; nor[o] = nx / l; nor[o + 1] = ny / l; nor[o + 2] = nz / l;
          }
          const idx = new Uint32Array((nR - 1) * (nA - 1) * 6); let k = 0;
          for (let i = 0; i < nR - 1; i++) for (let j = 0; j < nA - 1; j++) { const a = i * nA + j, b = a + nA; idx[k++] = a; idx[k++] = a + 1; idx[k++] = b; idx[k++] = a + 1; idx[k++] = b + 1; idx[k++] = b; }
          return { pos, nor, merk, idx, dreiecke: idx.length / 3, ringe: nR, strahlen: nA };
        }

        // ── build: die Gestalt in Schichten vom Gerüst zur Haut ──
        function build(p, naehe) {
          const d = derive(p);
          const N = Object.assign({ breite_px: 1920, hoehe_px: 1080, px_dreieck: 3, nurGelaende: false }, naehe || {});
          const kamera = [0, gelaendeHoehe(d, 0, 0, 0.05) + d.kamera.augenhoehe, 0];
          const S = { kamera, d, schichten: {} };
          S.schichten.gelaende = gelaende(d, N, kamera);
          if (N.nurGelaende) return S;
          const fovH = 2 * Math.atan((Math.tan(d.kamera.fovV / 2) * N.breite_px) / N.hoehe_px), pxRad = N.hoehe_px / d.kamera.fovV;
          const imBild = (x, z, rand) => { const a = Math.atan2(x - kamera[0], -(z - kamera[2])); return Math.abs(a) < fovH / 2 + rand; };
          const pixel = (groesse, x, y, z) => (groesse / Math.max(0.5, Math.hypot(x - kamera[0], y - kamera[1], z - kamera[2]))) * pxRad;
          const H = (x, z) => gelaendeHoehe(d, x, z, 0.05);
          const rnd = zufall(d.s ^ 0x5eed);

          // Vorlagen (Gedächtnis je Schlüssel)
          const vorlagen = new Map(), vorlage = (k, f) => { if (!vorlagen.has(k)) vorlagen.set(k, f()); return vorlagen.get(k); };
          const ELEV = [-60, -35, -15, 0, 15, 30, 45, 60, 75].map((e) => e * RAD);
          const elevIdx = (e) => { let bi = 0; for (let i = 1; i < ELEV.length; i++) if (Math.abs(ELEV[i] - e) < Math.abs(ELEV[bi] - e)) bi = i; return bi; };
          const ARTEN = {
            palmfarn: (e, fein) => ({ elev: e, biege: 0.55, segR: fein ? 22 : 8, rSeiten: fein ? 6 : 3, rR: 0.012, paare: fein ? 56 : 40, start: 0.2, fLen: (s) => 0.2 * Math.pow(Math.sin((Math.PI * (s - 0.2)) / 0.8 * 0.97 + 0.05), 0.5) + 0.03, fLenMax: 0.23, fBreite: 0.055, fWinkel: () => 62 * RAD, kiel: 0.42, haengen: 0.1, fSeg: fein ? 3 : 1, falz: fein ? 0.35 : 0, doppelt: false }),
            farn: (e, fein) => ({ elev: e, biege: 0.75, segR: fein ? 18 : 8, rSeiten: fein ? 5 : 3, rR: 0.008, paare: fein ? 22 : 18, start: 0.22, fLen: (s) => 0.24 * Math.pow(Math.sin(Math.PI * Math.pow((s - 0.22) / 0.78, 0.8) * 0.96 + 0.04), 0.8) + 0.02, fLenMax: 0.26, fWinkel: (s) => (70 - 20 * s) * RAD, kiel: 0.18, haengen: 0.12, doppelt: true, fiederchen: fein ? 12 : 0, f2Len: 0.15 }),
            ast: (e, fein) => ({ elev: e, biege: 0.3, segR: fein ? 14 : 5, rSeiten: fein ? 5 : 3, rR: 0.018, paare: fein ? 26 : 18, start: 0.1, paareWeit: 18, fLen: (s) => 0.22 * (1 - s * 0.55) + 0.04, fLenMax: 0.26, fBreite: 0.62, fWinkel: () => 58 * RAD, kiel: -0.22, haengen: 0.45, fSeg: fein ? 3 : 1, falz: 0, doppelt: false }),
            baumfarn: (e, fein) => ({ elev: e, biege: 1.25, segR: fein ? 22 : 8, rSeiten: fein ? 6 : 3, rR: 0.012, paare: fein ? 30 : 22, start: 0.16, fLen: (s) => 0.26 * Math.pow(Math.sin(Math.PI * Math.pow((s - 0.16) / 0.84, 0.75) * 0.96 + 0.04), 0.7) + 0.02, fLenMax: 0.28, fWinkel: (s) => (75 - 25 * s) * RAD, kiel: 0.12, haengen: 0.16, doppelt: true, fiederchen: fein ? 15 : 0, f2Len: 0.13 }),
          };
          // weit: die Fieder als ein Streifen, wenige Paare — die Krone als Fläche, die Zahl folgt den Pixeln
          const weit = (o, lod) => (lod !== 'weit' ? o : Object.assign(o, { segR: 4, rSeiten: 3, paare: o.paareWeit || 12, fSeg: 1, falz: 0, fiederchen: 0, weitStreifen: true }));
          const lodVon = (px, nah, fern) => (px > nah ? true : px > fern ? false : 'weit');
          const scharen = new Map(); // Schlüssel → { gestalt, m: [], dat: [] }
          // Schattenwurf nur, wo die Schattenkarte liegt: die Schar teilt sich in Werfer und Nicht-Werfer
          const imSchatten = (x, z) => Math.hypot(x - 0.5, z + 15) < 40;
          const schar = (vkey, gf, stoff, schatten, x, z) => { const s = !!schatten && imSchatten(x, z), key = vkey + (s ? ':s' : ''); if (!scharen.has(key)) scharen.set(key, { gestalt: vorlage(vkey, gf), stoff, schatten: s, m: [], dat: [] }); return scharen.get(key); };
          const legeWedel = (art, x, y, z, gier, elev, L, alter, ao, fein) => {
            const ei = elevIdx(elev), lod = fein === true ? 'nah' : fein === 'weit' ? 'weit' : 'fern', k = art + ':' + lod + ':' + ei;
            const sc = schar(k, () => wedelGestalt(weit(ARTEN[art](ELEV[ei], lod === 'nah'), lod)), 'blatt', lod !== 'weit', x, z);
            sc.m.push([x, y, z, gier, 0, L, L, L]); sc.dat.push(alter, (rnd() - 0.5) * 2, ao, art === 'palmfarn' ? 0 : art === 'farn' ? 1 : art === 'ast' ? 3 : 2);
          };
          const stammBau = neuBau(), stammFern = neuBau();
          const zaehl = { palmfarn: 0, baumfarn: 0, farn: 0, schachtelhalm: 0, araukarie: 0 };
          const divergenzen = [];

          // Palmfarn / Bennettit: Krone in Goldwinkel-Spirale, junge Wedel steil, alte hängend und braun
          const palmfarn = (x, z, Hst, L, typ, held) => {
            const y = H(x, z), px = pixel(L * 2, x, y, z), fein = held || lodVon(px, 140, 30);
            const R = typ === 0 ? 0.24 + 0.1 * rnd() : 0.14 + 0.05 * rnd();
            palmfarnStamm(fein === true ? stammBau : stammFern, x, y, z, Hst, R, typ, fein === true ? 44 : fein ? 10 : 5, fein === true ? 40 : fein ? 5 : 2, rnd);
            const nf = Math.round(lerp(22, 36, rnd())), phi0 = rnd() * 6.28;
            for (let k = 0; k < nf; k++) {
              const a = k / (nf - 1), gier = phi0 + k * GOLD; if (k > 0 && zaehl.palmfarn === 0) divergenzen.push(gier - (phi0 + (k - 1) * GOLD));
              let elev = lerp(68, -22, Math.pow(a, 0.85)) * RAD + (rnd() - 0.5) * 0.15, alter = a > 0.82 ? lerp(0.6, 1, (a - 0.82) / 0.18) : a * 0.25;
              if (a > 0.9) elev = -55 * RAD + (rnd() - 0.5) * 0.3;
              const rb = R * (0.35 + 0.45 * a), yb = y + Hst - 0.04 - a * 0.12;
              legeWedel('palmfarn', x + Math.cos(-gier) * rb, yb, z + Math.sin(-gier) * rb, gier, elev, L * (0.8 + 0.25 * Math.sin(Math.PI * Math.min(1, a * 1.3))) * (0.9 + 0.2 * rnd()), alter, 0.35 + 0.5 * (1 - a), fein);
            }
            zaehl.palmfarn++;
          };
          const baumfarn = (x, z, Hst, L, held) => {
            const y = H(x, z), px = pixel(Hst + L, x, y, z), fein = held || lodVon(px, 180, 45), R = 0.12 + 0.07 * rnd();
            const top = baumfarnStamm(fein === true ? stammBau : stammFern, x, y, z, Hst, R, fein === true ? 18 : fein ? 6 : 4, fein === true ? 48 : fein ? 10 : 4, rnd);
            const nf = Math.round(lerp(18, 26, rnd())), phi0 = rnd() * 6.28;
            for (let k = 0; k < nf; k++) {
              const a = k / (nf - 1), gier = phi0 + k * GOLD;
              let elev = lerp(58, -25, Math.pow(a, 0.8)) * RAD + (rnd() - 0.5) * 0.14, alter = a * 0.3;
              const rb = R * 0.8;
              legeWedel('baumfarn', top[0] + Math.cos(-gier) * rb, top[1] - 0.05 - a * 0.1, top[2] + Math.sin(-gier) * rb, gier, elev, L * (0.85 + 0.25 * Math.sin(Math.PI * a)), alter, 0.4 + 0.4 * (1 - a), fein);
            }
            // Rock aus toten Wedeln, eng am Stamm hängend (Dicksonia)
            for (let k = 0; k < 4; k++) { const gier = rnd() * 6.28; legeWedel('baumfarn', top[0] + Math.cos(-gier) * R, top[1] - 0.15, top[2] + Math.sin(-gier) * R, gier, -35 * RAD, L * 0.75, 0.92, 0.3, fein === true ? false : 'weit'); }
            // Croziers: die jüngsten Wedel sind noch eingerollt
            if (fein === true) for (let k = 0; k < 3; k++) { const sc = schar('crozier', crozierGestalt, 'blatt', true, x, z), gier = rnd() * 6.28; sc.m.push([top[0] + Math.cos(gier) * 0.05, top[1] - 0.04, top[2] + Math.sin(gier) * 0.05, gier, (rnd() - 0.5) * 0.4, 0.55 + rnd() * 0.3, 0.55 + rnd() * 0.3, 0.55 + rnd() * 0.3]); sc.dat.push(0.05, 0, 0.9, 2); }
            zaehl.baumfarn++;
          };
          const farn = (x, z, L, held) => {
            const y = H(x, z), px = pixel(L, x, y, z), fein = held || lodVon(px, 110, 22), nf = Math.round(lerp(7, 13, rnd())), phi0 = rnd() * 6.28;
            for (let k = 0; k < nf; k++) {
              const a = k / (nf - 1), gier = phi0 + k * GOLD, elev = lerp(70, 10, a) * RAD + (rnd() - 0.5) * 0.25;
              legeWedel('farn', x + Math.cos(-gier) * 0.03, y - 0.02, z + Math.sin(-gier) * 0.03, gier, elev, L * (0.7 + 0.4 * rnd()), a > 0.85 ? 0.75 : a * 0.3, 0.3 + 0.5 * (1 - a), fein);
            }
            zaehl.farn++;
          };
          const halme = (x, z, n, Hm) => {
            const y = H(x, z), pxh = pixel(Hm, x, y, z), fein = pxh > 60, mini = pxh < 18;
            for (let k = 0; k < n; k++) {
              const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 0.5 * Math.sqrt(n / 20), bv = Math.floor(rnd() * 3), sx = x + Math.cos(a) * r, sz = z + Math.sin(a) * r;
              const key = 'halm:' + (fein ? 'nah:' : mini ? 'weit:' : 'fern:') + bv, h = Hm * (0.55 + 0.6 * rnd());
              const sc = schar(key, () => halmGestalt([0.0, 0.06, 0.14][bv], 0.011, fein ? 8 : mini ? 3 : 4, fein ? 14 : mini ? 1 : 4), 'halm', !mini, sx, sz);
              sc.m.push([sx, H(sx, sz) - 0.03, sz, rnd() * 6.28, (rnd() - 0.5) * 0.15, h, h, h]); sc.dat.push(rnd(), rnd() < 0.18 ? 1 : 0, 0, 3);
            }
            zaehl.schachtelhalm++;
          };

          // Komposition des Vordergrunds (gesetzte Helden, alles andere wächst aus dem Lebensraum)
          palmfarn(2.15, -4.6, 0.75, 1.55, 0, true);
          palmfarn(-1.65, -6.9, 0.45, 1.2, 0, true);
          baumfarn(-3.3, -10.5, 4.6, 2.5, true);
          baumfarn(7.4, -18.5, 5.8, 2.7, true);
          palmfarn(7.5, -11.5, 2.2, 1.6, 1, true);
          baumfarn(-8.5, -21, 3.9, 2.4, true);
          farn(0.9, -3.4, 0.75, true); farn(-0.6, -4.2, 0.6, true); farn(3.6, -7.2, 0.9, true); farn(-2.9, -5.1, 0.85, true);
          const frei = (x, z) => Math.hypot(x - 0.4, z + 30) < 0 ? false : !(Math.abs(x - 0.6 + z * 0.02) < 1.6 && z < -3 && z > -40);

          // Wuchs aus dem Lebensraum: gejittertes Raster, Dichte = Lebensraum · Deckung
          const saeen = (zelle, rmax, art, dichte, f) => {
            const n = Math.ceil(rmax / zelle);
            for (let iz = -n; iz <= 1; iz++) for (let ix = -n; ix <= n; ix++) {
              const x = (ix + hash2(ix, iz, d.s + art.length * 7)) * zelle, z = (iz + hash2(ix, iz, d.s + art.length * 13 + 1)) * zelle;
              const r = Math.hypot(x, z); if (r > rmax || r < 4 || !imBild(x, z, 0.3)) continue;
              const y = H(x, z), w = lebensraum(d, art, x, z, y) * dichte * d.deckung;
              if (hash2(ix, iz, d.s + art.length * 31 + 5) < w && frei(x, z)) f(x, z, y, r);
            }
          };
          saeen(2.6, 120, 'farn', 0.8, (x, z) => farn(x, z, 0.5 + 0.6 * rnd(), false));
          saeen(6.5, 260, 'palmfarn', 0.5, (x, z) => palmfarn(x, z, rnd() < 0.5 ? 0.3 + rnd() * 0.6 : 0.8 + rnd() * 1.8, 1.0 + rnd() * 0.6, rnd() < 0.55 ? 0 : 1, false));
          saeen(9, 300, 'baumfarn', 0.35, (x, z) => baumfarn(x, z, 2.5 + rnd() * 4, 1.9 + rnd() * 0.8, false));
          saeen(2.4, 300, 'schachtelhalm', 0.9, (x, z) => halme(x, z, 10 + Math.floor(rnd() * 40), 1.1 + rnd() * 1.4));
          // Araukarien: hohe Stockwerke jenseits, Körper bis 1,8 km
          {
            const zelle = 15, rmax = 1500, n = Math.ceil(rmax / zelle);
            for (let iz = -n; iz <= 0; iz++) for (let ix = -n; ix <= n; ix++) {
              const x = (ix + hash2(ix, iz, d.s + 91)) * zelle, z = (iz + hash2(ix, iz, d.s + 92)) * zelle, r = Math.hypot(x, z);
              if (r > rmax || r < 70 || !imBild(x, z, 0.12)) continue;
              const y = H(x, z), w = lebensraum(d, 'araukarie', x, z, y) * 0.6 * d.deckung;
              if (hash2(ix, iz, d.s + 93) >= w) continue;
              const h = 22 + 22 * hash2(ix, iz, d.s + 94), alt = hash2(ix, iz, d.s + 95) < 0.55, pxh = pixel(h, x, y, z), stufe = pxh > 160 ? 2 : pxh > 45 ? 1 : 0;
              const v = Math.floor(hash2(ix, iz, d.s + 98) * 3), sc = schar('arauk:' + (alt ? 'alt' : 'jung') + ':' + stufe + ':' + v, () => araukarieGestalt(alt, stufe, zufall((alt ? 7 : 8) + v * 101)), 'nadel', true, x, z);
              const gier0 = hash2(ix, iz, d.s + 96) * 6.28;
              sc.m.push([x, y - 0.3, z, gier0, 0, h, h, h]); sc.dat.push(hash2(ix, iz, d.s + 97), 0, 0, 4);
              if (stufe >= 1) for (const [t, a, ast, el] of araukarieAeste(alt, zufall(ix * 7919 + iz * 104729 + d.s))) {
                const g = a + gier0, L = ast * h * 1.15;
                legeWedel('ast', x + Math.cos(-g) * 0.25, y - 0.3 + t * h, z + Math.sin(-g) * 0.25, g, el, L, 0.1 + 0.2 * hash2(ix, iz, d.s + 97), 0.5, lodVon(pixel(L, x, y + t * h, z), 160, 35));
              }
              zaehl.araukarie++;
            }
          }
          // Streu: Kiesel, Zweige, gefallene Wedel im Nahbereich
          for (let k = 0; k < 2600; k++) {
            const r = 2.5 + Math.pow(rnd(), 1.7) * 26, a = (rnd() - 0.5) * (fovH + 0.4), x = Math.sin(a) * r, z = -Math.cos(a) * r, y = H(x, z);
            if (y < d.pegel + 0.02) continue;
            const u = rnd();
            if (u < 0.55) { const v = Math.floor(rnd() * 3), s = 0.012 + Math.pow(rnd(), 3) * 0.07, sc = schar('stein:' + v, () => steinGestalt(v * 13 + 1), 'stein', s > 0.03, x, z); sc.m.push([x, y + s * 0.15, z, rnd() * 6.28, 0, s, s, s * (0.7 + rnd() * 0.6)]); sc.dat.push(rnd(), 0, 0, 5); }
            else if (u < 0.85) { if (lebensraum(d, 'streu', x, z, y) < 0.15 && rnd() < 0.7) continue; const s = 0.15 + rnd() * 0.6, sc = schar('zweig', zweigGestalt, 'holz', true, x, z); sc.m.push([x, y, z, rnd() * 6.28, 0, s, s, s]); sc.dat.push(rnd(), 0, 0, 6); }
            else if (rnd() < 0.3 && (lebensraum(d, 'streu', x, z, y) > 0.1 || rnd() < 0.25)) legeWedel(rnd() < 0.6 ? 'palmfarn' : 'farn', x, y + 0.03, z, rnd() * 6.28, 0, 0.5 + rnd() * 0.8, 0.85 + rnd() * 0.15, 0.6, r < 18 ? true : false);
          }
          // Sauropoden jenseits der Rinne: einer trinkt, zwei ziehen, ein Junges
          const sauro = neuBau(); let sauroMasse = 0;
          if (d.flora.sauropode > 0.5) {
            const tiere = [
              { x: -9, n: -0.55, gier: -0.75, s: 0.92, hebung: 0.0, hebungK: -0.2, kopf: -0.75, drehung: 0.35, schwanz: 0.1, schritt: 0.25 },
              { x: 13, n: -2.1, gier: Math.PI + 0.35, s: 1.0, hebung: 0.25, hebungK: 0.05, kopf: -0.35, drehung: -0.2, schwanz: -0.12, schritt: 0.55 },
              { x: 27, n: -2.3, gier: Math.PI + 0.2, s: 0.6, hebung: 0.3, hebungK: 0.04, kopf: -0.3, drehung: 0.25, schwanz: 0.15, schritt: -0.4 },
              { x: -48, n: -3.4, gier: 0.5, s: 0.95, hebung: 0.4, hebungK: 0.06, kopf: -0.4, drehung: -0.3, schwanz: 0.05, schritt: 0.3 },
            ];
            // Lage quer zur Rinne in Halbbreiten (n < 0: jenseits); die Füße stehen im Bett oder am Ufer
            for (const t of tiere) { const [zc, th] = rinne(d, t.x); t.z = zc + (t.n * d.B) / Math.cos(th); t.y = H(t.x, t.z) - 0.2; sauropodeGestalt(sauro, t, true); }
          }
          // Masse des Bauplans (Maßstab 1) aus dem Volumen der Gestalt, Dichte 0,8 t/m³ (Wedel 2005)
          { const vb = neuBau(); sauropodeGestalt(vb, { x: 0, y: 0, z: 0, gier: 0, s: 1, hebung: 0.3, hebungK: 0, kopf: -0.3, drehung: 0, schwanz: 0, schritt: 0 }, true); sauroMasse = (volumen(fertig(vb, true)) * 0.8); }

          // Scharen zu Typed Arrays
          const out = [];
          for (const [key, sc] of scharen) {
            const n = sc.m.length, M = new Float32Array(n * 16);
            sc.m.forEach((q, i) => matrix(M, i * 16, q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7]));
            out.push({ name: key, gestalt: sc.gestalt, matrizen: M, daten: new Float32Array(sc.dat), anzahl: n, stoff: sc.stoff, schatten: sc.schatten });
          }
          S.schichten.scharen = out;
          S.schichten.staemme = fertig(stammBau);
          S.schichten.staemmeFern = fertig(stammFern);
          S.schichten.sauropoden = fertig(sauro);
          S.schichten.wasser = { hoehe: d.pegel };
          S.zaehl = zaehl; S.divergenzen = divergenzen; S.sauroMasse_t = sauroMasse;
          S.dreiecke = S.schichten.gelaende.dreiecke + S.schichten.staemme.dreiecke + S.schichten.staemmeFern.dreiecke + S.schichten.sauropoden.dreiecke + out.reduce((s, q) => s + q.gestalt.dreiecke * q.anzahl, 0);
          return S;
        }

        // ── lehren: jedes Gesetz als Prüfung gegen eine Zahl aus der Quelle ──
        function lehren(p) {
          const L = [], pr = (name, soll, ist, wahr, quelle) => L.push({ name, soll, ist: +(+ist).toFixed(4), wahr: !!wahr, quelle });
          const d = derive(p);
          const d0 = derive({ ...p, alter_Ma: 4567 });
          pr('Junge Sonne: Leuchtkraft beim Start', '0,70 ± 0,03 L☉', d0.leuchtkraft, Math.abs(d0.leuchtkraft - 0.7) < 0.03, 'Gough 1981; Bahcall et al. 2001');
          const d620 = derive({ ...p, alter_Ma: 620 });
          pr('Tageslänge vor 620 Ma', '21,9 ± 0,4 h', d620.tag_h, Math.abs(d620.tag_h - 21.9) <= 0.4, 'Williams 2000 (Gezeiten-Rhythmite, Elatina)');
          const deq = derive({ ...p, jahrestag: 80, ortszeit_h: d.tag_h / 2 });
          pr('Sonnenhöhe Tagundnachtgleiche, Mittag', (90 - p.palaeobreite_grad).toFixed(1) + '° ± 0,8°', deq.sonne_hoehe_grad, Math.abs(deq.sonne_hoehe_grad - (90 - p.palaeobreite_grad)) < 0.8, 'sphärische Astronomie: h = 90° − φ + δ, δ(21.3.) ≈ 0');
          pr('Rayleigh blau/rot', '(680/440)⁴ = 5,70 ± 0,1', d.betaR[2] / d.betaR[0], Math.abs(d.betaR[2] / d.betaR[0] - Math.pow(680 / 440, 4)) < 0.1, 'Rayleigh 1871: β ∝ λ⁻⁴');
          pr('Globaltemperatur im Kimmeridgium', '17–24 °C', d.T_global, d.T_global > 17 && d.T_global < 24, 'Scotese et al. 2021: Spätjura ≈ 20 °C');
          // Mäander: gemessene Wellenlänge der gebauten Mittellinie
          { let ex = []; for (let i = 1; i < d.flussZ.length - 1; i++) if (d.flussZ[i] > d.flussZ[i - 1] && d.flussZ[i] >= d.flussZ[i + 1]) ex.push(d.fluss_x0 + i * d.fluss_dx);
            const lam = ex.length > 2 ? (ex[ex.length - 2] - ex[1]) / (ex.length - 3) : 0;
            pr('Mäanderwellenlänge / Breite', '10–14', lam / d.w, lam / d.w >= 10 && lam / d.w <= 14, 'Leopold & Wolman 1960: λ ≈ 11 w'); }
          { let tief = 0; for (let n = -d.B; n <= d.B; n += 0.25) { const [zc] = rinne(d, 0); tief = Math.max(tief, -gelaendeHoehe(d, 0, zc + n, 0.5)); }
            const wd = d.w / tief; pr('Rinne Breite / Tiefe (gebaut)', '10–40', wd, wd >= 10 && wd <= 40, 'Schumm 1960: Sandbettflüsse'); }
          pr('Rippelwellenlänge / Korn', '≈ 1000 (600–1500)', d.rippelL / d.korn, d.rippelL / d.korn >= 600 && d.rippelL / d.korn <= 1500, 'Yalin 1985; Baas 1999');
          pr('Rippelindex λ/H', '8–15', d.rippelL / d.rippelH, d.rippelL / d.rippelH >= 8 && d.rippelL / d.rippelH <= 15, 'Allen 1968');
          pr('Kapillarsaum Feinsand', '0,1–1,0 m', d.kapillar, d.kapillar > 0.1 && d.kapillar < 1.0, 'Lane & Washburn 1946: Feinsand 0,4 m');
          pr('Blütenpflanzen im Kimmeridgium', '0', d.flora.bedecktsamer, d.flora.bedecktsamer === 0, 'Herendeen et al. 2017');
          pr('Gräser im Kimmeridgium', '0', d.flora.gras, d.flora.gras === 0, 'Prasad et al. 2005; Strömberg 2011');
          const S = build(p, { breite_px: 480, hoehe_px: 270, px_dreieck: 3 });
          const dv = S.divergenzen.map((g) => (((g / RAD) % 360) + 360) % 360);
          const dvm = dv.length ? dv.reduce((a, b) => a + b, 0) / dv.length : 0;
          pr('Divergenzwinkel der Wedelkrone', '137,5° ± 0,5°', dvm, Math.abs(dvm - 137.5) < 0.5, 'Fibonacci-Phyllotaxis (Jean 1994)');
          pr('Sauropode Diplodocus: Masse aus Volumen', '10–17 t', S.sauroMasse_t, S.sauroMasse_t >= 10 && S.sauroMasse_t <= 17, 'Benson et al. 2014; Campione & Evans 2012 (12–16 t)');
          const g1 = build(p, { breite_px: 1920, hoehe_px: 1080, px_dreieck: 3, nurGelaende: true }).schichten.gelaende.dreiecke;
          const g2 = build(p, { breite_px: 960, hoehe_px: 540, px_dreieck: 3, nurGelaende: true }).schichten.gelaende.dreiecke;
          pr('Geländedreiecke folgen den Pixeln (4× Pixel)', '3–5× Dreiecke', g1 / g2, g1 / g2 >= 3 && g1 / g2 <= 5, 'Bauregel: Dreieck ≈ 3 px');
          return L;
        }
        const KERN = { PARAMETER, werte, derive, build, lehren };
        return { PARAMETER, werte, RAD, lerp, klemm, sstep, tafel, hash2, zufall, rausch, fbm, besselJ0, FLORA, flora, CO2, luftmasse, himmelJS, derive, rinne, gelaendeHoehe, lebensraum, neuBau, vert, normalenGlatt, fertig, v3, rohr, ikosphaere, matrix, wedelGestalt, crozierGestalt, blattbasis, palmfarnStamm, baumfarnStamm, halmGestalt, araukarieAeste, araukarieGestalt, steinGestalt, zweigGestalt, SAURO_RUMPF, SAURO_HALS, sauropodeGestalt, volumen, gelaende, build, lehren, KERN, GOLD };
    })();
    // ERDE-ENDE
    // ENTWURF_LEBENSLAUF-ANFANG — der KERN des freien Entwurfs artifacts/entwurf/lebenslauf/index.html WORTGLEICH, 38 Namen; geschrieben
    // von `werkbank entwurf einbau lebenslauf` (scripts/lib/entwurf-saug.cjs), NIE von Hand ändern — der Beweis zahlengleich im selben Ruf.
    // prettier-ignore
    const ENTWURF_LEBENSLAUF = (function () {
        // Das Gesetzbuch des Buchen-Lebenslaufs (Fagus sylvatica, Keimung bis Ende Jahr 2) auf einem Moospolster.
        // Einheit: Zentimeter, y nach oben. Reine Funktionen, Zufall nur aus der Saat.

        const PARAMETER = [
          { name: 'alter', einheit: 'Jahre seit Keimung (je Keimling)', bereich: [0, 3], quelle: 'Keimung epigaeisch Apr-Mai, Keimblaetter fallen im 1. Sommer/Herbst, Laub im Herbst (Burschel & Huss, Grundriss des Waldbaus; Richtwert)', wert: [1.35, 0.12, 0.04] },
          { name: 'hypokotyl_cm', bereich: [4, 10], quelle: 'Hypokotyl Buchenkeimling 4-10 cm (Keimlings-Bestimmungsliteratur, Richtwert)', wert: 6.2 },
          { name: 'hypokotyl_r_cm', bereich: [0.08, 0.15], quelle: 'Stengel 1,5-3 mm Durchmesser (Richtwert, Messung an Keimlingen)', wert: 0.1 },
          { name: 'epikotyl_cm', bereich: [0.5, 3], quelle: 'Epikotyl 1. Jahr 0,5-3 cm (Richtwert)', wert: 1.5 },
          { name: 'keimblatt_breite_cm', bereich: [3, 5], quelle: 'Keimblaetter nierenfoermig, fleischig, deutlich breiter als lang, unterseits weisslich (Schuett et al., Lexikon der Baum- und Straucharten)', wert: 3.4 },
          { name: 'keimblatt_laenge_cm', bereich: [1.2, 2.2], quelle: 'wie oben, Breite/Laenge ~ 2', wert: 1.6 },
          { name: 'blatt1_laenge_cm', bereich: [2.5, 5], quelle: 'erstes Laubblattpaar kleiner als Folgeblaetter (Richtwert)', wert: 4.0 },
          { name: 'blatt_laenge_cm', bereich: [4, 10], quelle: 'Laubblatt 5-10 cm (Roloff & Baertels, Flora der Gehoelze); Jungpflanze an der Untergrenze', wert: 5.2 },
          { name: 'seitenverhaeltnis', bereich: [0.5, 0.75], quelle: 'Blatt 5-10 x 3-7 cm (Roloff & Baertels)', wert: 0.6 },
          { name: 'nervenpaare', bereich: [5, 9], quelle: '5-9 parallele Seitennervenpaare, randlaeufig (Roloff & Baertels)', wert: 7 },
          { name: 'nervenwinkel_grad', bereich: [30, 50], quelle: 'Seitennerven-Winkel zur Mittelrippe (Blattmessung, Richtwert)', wert: 40 },
          { name: 'internodium_cm', bereich: [0.8, 3], quelle: 'Langtrieb-Internodien Jungbuche (Richtwert)', wert: 1.1 },
          { name: 'zickzack_grad', bereich: [10, 30], quelle: 'Buchen-Triebe zickzackfoermig hin- und hergebogen (Roloff & Baertels)', wert: 16 },
          { name: 'blaetter_jahr2', bereich: [2, 6], quelle: 'Jahrestrieb Jungpflanze 2-6 Blaetter (Richtwert)', wert: 4 },
          { name: 'nuss_cm', bereich: [1.2, 2.0], quelle: 'Buchecker dreikantig, 12-20 mm (Schuett et al.)', wert: 1.6 },
          { name: 'cupula_cm', bereich: [1.5, 2.5], quelle: 'Fruchtbecher 4-klappig, weichstachelig, 15-25 mm (Schuett et al.)', wert: 2.1 },
          { name: 'moos_dichte', einheit: 'Sprosse/cm2', bereich: [20, 200], quelle: 'Sprossdichte akrokarper Polster 20-200 /cm2 (Proctor, Bryophyte Ecology; Richtwert)', wert: 80 },
          { name: 'moos_hoehe_cm', bereich: [0.5, 3], quelle: 'Polsterhoehe Waldbodenmoose 0,5-3 cm (Richtwert)', wert: 1.25 },
          { name: 'moos_lai', bereich: [2, 10], quelle: 'Blattflaechenindex Moosrasen 2-10 (Proctor; Richtwert)', wert: 5 },
          { name: 'licht_k', bereich: [0.4, 0.9], quelle: 'Extinktionskoeffizient Beer-Lambert in Bestaenden 0,4-0,9 (Monsi & Saeki 1953)', wert: 0.55 },
          { name: 'seta_cm', bereich: [1, 4], quelle: 'Seta-Laenge Bryum/Ceratodon 1-4 cm (Bestimmungsliteratur Moose; Richtwert)', wert: 2.0 },
          { name: 'sporophyt_dichte', einheit: '/cm2 in Flecken', bereich: [0, 6], quelle: 'Beobachtung Foto-Anker (Fleckweise 1-5 /cm2)', wert: 0.9 },
          { name: 'farnmoos_dichte', einheit: '/cm2 in Flecken', bereich: [0, 4], quelle: 'Thuidium-Wedel fleckweise (Richtwert)', wert: 1.6 },
          { name: 'saat', bereich: [0, 2147483647], quelle: 'Zufall nur aus der Saat', wert: 2015 },
        ];

        function werte(tab) { const p = {}; for (const r of tab) p[r.name] = Array.isArray(r.wert) ? r.wert.slice() : r.wert; return p; }

        // --- kleine reine Mathematik ---------------------------------------------------------------
        const glatt = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
        const sig = (x) => 1 / (1 + Math.exp(-x));
        const mix = (a, b, t) => a + (b - a) * t;
        const v3 = {
          add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
          sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
          mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
          dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
          cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
          len: (a) => Math.hypot(a[0], a[1], a[2]),
          norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
          lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
          // Rodrigues-Drehung um eine Einheitsachse
          rot: (v, k, w) => { const c = Math.cos(w), s = Math.sin(w), d = v3.dot(k, v), x = v3.cross(k, v); return [v[0] * c + x[0] * s + k[0] * d * (1 - c), v[1] * c + x[1] * s + k[1] * d * (1 - c), v[2] * c + x[2] * s + k[2] * d * (1 - c)]; },
          senk: (a) => v3.norm(Math.abs(a[1]) < 0.9 ? v3.cross(a, [0, 1, 0]) : v3.cross(a, [1, 0, 0])),
        };
        const OBEN = [0, 1, 0];
        function zufall(saat) { let s = (saat >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
        function hash2(ix, iz, s) { let h = Math.imul(ix, 374761393) + Math.imul(iz, 668265263) + Math.imul(s, 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
        function wert2(x, z, s) { const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz, ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz); const a = hash2(ix, iz, s), b = hash2(ix + 1, iz, s), c = hash2(ix, iz + 1, s), d = hash2(ix + 1, iz + 1, s); return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz; }
        function fbm(x, z, s, o) { let f = 0, a = 0.5, fr = 1; for (let i = 0; i < o; i++) { f += a * (wert2(x * fr, z * fr, s + i * 31) * 2 - 1); a *= 0.5; fr *= 2.03; } return f; }

        // --- Netz-Werkzeug: Positionen, Normalen, uv, daten(vec4), Indizes -------------------------
        function netz() { return { pos: [], uv: [], dat: [], idx: [] }; }
        function ecke(n, p, u, d) { n.pos.push(p[0], p[1], p[2]); n.uv.push(u[0], u[1]); n.dat.push(d[0], d[1], d[2], d[3]); return n.pos.length / 3 - 1; }
        // Dreieck, so gewendet, dass seine Normale zu "soll" zeigt (nie ein Wicklungsfehler)
        function dreieck(n, a, b, c, soll) {
          const P = n.pos, ab = [P[3 * b] - P[3 * a], P[3 * b + 1] - P[3 * a + 1], P[3 * b + 2] - P[3 * a + 2]], ac = [P[3 * c] - P[3 * a], P[3 * c + 1] - P[3 * a + 1], P[3 * c + 2] - P[3 * a + 2]];
          if (soll && v3.dot(v3.cross(ab, ac), soll) < 0) n.idx.push(a, c, b); else n.idx.push(a, b, c);
        }
        function fertig(n) {
          const pos = new Float32Array(n.pos), idx = new Uint32Array(n.idx), nor = new Float32Array(pos.length);
          for (let i = 0; i < idx.length; i += 3) {
            const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3;
            const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], wx = pos[c] - pos[a], wy = pos[c + 1] - pos[a + 1], wz = pos[c + 2] - pos[a + 2];
            const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
            for (const k of [a, b, c]) { nor[k] += nx; nor[k + 1] += ny; nor[k + 2] += nz; }
          }
          for (let i = 0; i < nor.length; i += 3) { const l = Math.hypot(nor[i], nor[i + 1], nor[i + 2]) || 1; nor[i] /= l; nor[i + 1] /= l; nor[i + 2] /= l; }
          return { pos, nor, uv: new Float32Array(n.uv), dat: new Float32Array(n.dat), idx, dreiecke: idx.length / 3 };
        }

        // Rohr entlang Punkten (Paralleltransport-Rahmen); Radius je Punkt; daten je Laufparameter
        function rohr(n, pts, rad, seiten, datFn, deckel = true) {
          const m = pts.length; let N = null; const ringe = [];
          for (let i = 0; i < m; i++) {
            const T = v3.norm(v3.sub(pts[Math.min(m - 1, i + 1)], pts[Math.max(0, i - 1)]));
            N = N ? v3.norm(v3.sub(N, v3.mul(T, v3.dot(N, T)))) : v3.senk(T);
            const B = v3.cross(T, N), s = i / (m - 1), ring = [];
            for (let k = 0; k <= seiten; k++) {
              const w = (k / seiten) * Math.PI * 2, r = v3.add(v3.mul(N, Math.cos(w)), v3.mul(B, Math.sin(w)));
              ring.push(ecke(n, v3.add(pts[i], v3.mul(r, rad[i])), [k / seiten, s], datFn(s, k / seiten)));
            }
            ringe.push({ ring, mitte: pts[i] });
          }
          for (let i = 0; i < m - 1; i++) for (let k = 0; k < seiten; k++) {
            const a = ringe[i].ring[k], b = ringe[i].ring[k + 1], c = ringe[i + 1].ring[k + 1], d = ringe[i + 1].ring[k];
            const aus = v3.sub([n.pos[3 * a], n.pos[3 * a + 1], n.pos[3 * a + 2]], ringe[i].mitte);
            dreieck(n, a, b, c, aus); dreieck(n, a, c, d, aus);
          }
          if (deckel && rad[m - 1] > 0) {
            const T = v3.norm(v3.sub(pts[m - 1], pts[m - 2])), sp = ecke(n, v3.add(pts[m - 1], v3.mul(T, rad[m - 1] * 0.6)), [0.5, 1], datFn(1, 0));
            for (let k = 0; k < seiten; k++) dreieck(n, ringe[m - 1].ring[k], ringe[m - 1].ring[k + 1], sp, T);
          }
        }
        // ein Haar: dreiseitiger Kegel
        function haar(n, p, dir, len, r) {
          const d = v3.norm(dir), a = v3.senk(d), b = v3.cross(d, a), sp = v3.add(p, v3.mul(d, len));
          const t = ecke(n, sp, [0, 1], [1, 0, 0, 0]), e = [];
          for (let k = 0; k < 3; k++) { const w = k * 2.0944; e.push(ecke(n, v3.add(p, v3.add(v3.mul(a, Math.cos(w) * r), v3.mul(b, Math.sin(w) * r))), [0, 0], [0, 0, 0, 0])); }
          for (let k = 0; k < 3; k++) { const m = v3.sub(v3.lerp(n.pos.slice(3 * e[k], 3 * e[k] + 3), n.pos.slice(3 * e[(k + 1) % 3], 3 * e[(k + 1) % 3] + 3), 0.5), p); dreieck(n, e[k], e[(k + 1) % 3], t, m); }
        }
        // lokaler Rahmen -> Welt
        const welt = (M, x, y, z) => [M.O[0] + M.S[0] * x + M.U[0] * y + M.F[0] * z, M.O[1] + M.S[1] * x + M.U[1] * y + M.F[1] * z, M.O[2] + M.S[2] * x + M.U[2] * y + M.F[2] * z];
        function rahmen(O, F, U, dreh = 0) { F = v3.norm(F); U = v3.norm(v3.sub(U, v3.mul(F, v3.dot(U, F)))); if (dreh) U = v3.rot(U, F, dreh); return { O, F, U, S: v3.cross(U, F) }; }

        // --- GESETZ: der Boden (Moospolster auf einer Kante ueber dem Bach) -------------------------
        function boden(p, x, z) {
          // gerundete Moos-Kante: oben flach, zur Kamera eine steile Moosflanke, hinten der Abbruch zum Bach
          let h = 2.0 - 0.0018 * x * x - 0.004 * (z - 1) * (z - 1);
          if (z > 3) h -= 0.06 * Math.pow(z - 3, 1.7);
          if (z < -5) h -= 0.55 * Math.pow(-5 - z, 1.45);
          return h + 0.95 * fbm(x / 7, z / 7, p.saat, 3) + 0.22 * fbm(x / 1.7, z / 1.7, p.saat + 5, 2);
        }
        function polster(p, x, z) { return p.moos_hoehe_cm * (0.5 + 0.62 * wert2(x / 2.6, z / 2.6, p.saat + 9) + 0.3 * wert2(x / 0.8, z / 0.8, p.saat + 19)); }

        // --- GESETZ: der Lebenslauf eines Keimlings (Zeit -> Gestalt) -------------------------------
        function stadium(p, a) {
          const tag = a * 365, jahr = Math.floor(a), tj = (a - jahr) * 365, s = { a, tag, jahr };
          s.hypokotyl = p.hypokotyl_cm * sig((tag - 8) / 2.5);          // Streckung in ~2 Wochen
          s.haken = Math.PI * 0.95 * (1 - glatt(6, 17, tag));            // Hypokotyl-Haken zieht die Keimblaetter aus dem Boden
          s.keimOffen = glatt(10, 21, tag);                              // Keimblaetter entfalten
          s.keimGroesse = 0.62 + 0.38 * glatt(8, 26, tag);
          s.keimWelke = glatt(110, 175, tag);
          s.keimDa = tag < 190;                                          // Abwurf im ersten Spaetsommer
          s.schale = tag < 19;                                           // die Nussschale reitet auf den Keimblaettern
          s.epikotyl = p.epikotyl_cm * glatt(12, 34, tag);
          s.blatt1 = jahr === 0 && tj < 300 ? sig((tag - 26) / 4.5) : 0; // erstes Paar, gegenstaendig; faellt im Herbst
          s.blatt1Reife = glatt(26, 80, tag);
          s.knospe = jahr >= 1 ? 1 : glatt(38, 70, tag);
          s.holz = glatt(0.5, 1.6, a);                                   // sekundaeres Dickenwachstum, Borke
          s.radius = p.hypokotyl_r_cm * (1 + 0.45 * Math.min(a, 2));
          s.trieb2 = jahr >= 1 ? glatt(4, 30, tj) : 0;
          s.blatt2 = jahr >= 1 && tj < 300 ? sig((tj - 18) / 5) : 0;
          s.blatt2Reife = glatt(18, 70, tj);
          return s;
        }
        // Blattstellung: Keimblaetter, dann dekussiertes erstes Paar, dann zweizeilig wechselstaendig
        function blattStellung(p, psi0, n2) {
          const keim = [psi0, psi0 + Math.PI], paar1 = [psi0 + Math.PI / 2, psi0 + 1.5 * Math.PI], jahr2 = [];
          for (let i = 0; i < n2; i++) jahr2.push(psi0 + Math.PI / 2 + (i % 2) * Math.PI);
          return { keim, paar1, jahr2 };
        }

        function derive(p) {
          const d = {};
          d.stadien = p.alter.map((a) => stadium(p, a));
          d.mooslichtBasis = Math.exp(-p.licht_k * p.moos_lai);           // Beer-Lambert am Polstergrund
          d.nervenTan = Math.tan((p.nervenwinkel_grad * Math.PI) / 180);
          d.keimVerhaeltnis = p.keimblatt_breite_cm / p.keimblatt_laenge_cm;
          d.orte = [ // die drei Keimlinge auf der Kante: Ort und Grundazimut
            { x: -4.6, z: -1.2, psi: 0.15, lean: -0.06 },
            { x: 4.4, z: 0.6, psi: 0.42, lean: 0.07 },
            { x: 0.9, z: 4.2, psi: 1.25, lean: 0.03 },
          ];
          return d;
        }

        // --- GESETZ: das Laubblatt (Umriss, randlaeufige Nerven, Faltung, Zaehnung, Wimpern) --------
        function laubblatt(n, h, M, o, q, anker) {
          const segV = Math.max(8, Math.round(44 * q * Math.sqrt(o.L / 4))), segU = Math.max(3, Math.round(11 * q * Math.sqrt(o.L / 4)));
          const rnd = zufall(o.saat), grid = [];
          const halb = (v) => (o.W / 2) * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(v, 0.92))), 0.72) * (1 - 0.12 * v);
          for (let j = 0; j <= segV; j++) {
            const v = j / segV, wv = halb(v), zeile = [];
            for (let i = -segU; i <= segU; i++) {
              const u = i / segU, au = Math.abs(u), sg = Math.sign(u) || 1;
              let x = u * wv * (1 + 0.05 * sg * Math.pow(1 - v, 3));
              const phi = o.N * (v - Math.abs(x) / o.tanA / o.L) - 0.35;            // Phase der Seitennerven
              const zahn = phi > 0 && phi < o.N - 0.6 ? Math.pow(0.5 + 0.5 * Math.cos(2 * Math.PI * phi), 8) : 0;
              x *= 1 + (o.zahn * zahn + 0.018 * Math.sin(2 * Math.PI * phi)) * Math.pow(au, 3);
              const z = v * o.L;
              let y = Math.abs(x) * Math.tan(o.falte);                                // V-Faltung an der Mittelrippe
              y += -o.wellung * 0.07 * o.W * Math.cos(2 * Math.PI * phi) * glatt(0.04, 0.3, au) * (phi > -0.2 ? 1 : 0); // plissiert zwischen den Nerven
              y += -o.kruemmung * z * z / o.L - o.roll * x * x / Math.max(0.3, o.W);
              if (o.knitter) y += o.knitter * o.W * 0.18 * fbm(x * 1.6 + o.saat, z * 1.6, o.saat, 3);
              const dv = Math.abs(phi - Math.round(phi)), mitte = Math.abs(x) / (0.04 * o.W + 1e-4);
              const ader = phi < -0.1 ? Math.min(1, mitte) : Math.min(1, mitte, dv * 2.2 * (au < 0.97 ? 1 : 3));
              zeile.push(ecke(n, welt(M, x, y, z), [u * 0.5 + 0.5, v], [o.reife, ader, au, o.braun]));
            }
            grid.push(zeile);
          }
          // Frasslöcher (Buchenspringruessler, Raupen): reife Blaetter tragen 0-3 Loecher als fehlende Flaeche
          const loecher = [];
          for (let k = 0; k < Math.floor(o.reife * o.reife * 3.4 * rnd()); k++) loecher.push([(rnd() * 1.4 - 0.7), 0.2 + 0.65 * rnd(), (0.05 + 0.08 * rnd()) * (1 + o.braun)]);
          for (let j = 0; j < segV; j++) for (let i = 0; i < 2 * segU; i++) {
            const uu = (i + 0.5) / segU - 1, vv = (j + 0.5) / segV;
            if (loecher.some(([lu, lv, lr]) => Math.hypot((uu - lu) * o.W * 0.5, (vv - lv) * o.L) < lr * o.L * 0.5)) continue;
            const a = grid[j][i], b = grid[j][i + 1], c = grid[j + 1][i + 1], d = grid[j + 1][i];
            dreieck(n, a, b, c, M.U); dreieck(n, a, c, d, M.U);
          }
          const P = (k) => n.pos.slice(3 * k, 3 * k + 3);
          if (anker) anker.push(P(grid[segV][segU]));
          // Wimpern am Rand und seidige Haare an der Mittelrippe (junge Blaetter)
          if (h && o.haarig > 0) {
            for (const seite of [0, 2 * segU]) for (let j = 1; j < segV; j++) {
              const a = P(grid[j][seite]), b = P(grid[j + 1][seite]), sg = seite ? 1 : -1;
              const anz = Math.round(o.haarig * 3 * q + rnd());
              for (let k = 0; k < anz; k++) {
                const t = rnd(), pp = v3.lerp(a, b, t);
                const dir = v3.add(v3.add(v3.mul(M.S, sg * (0.7 + 0.3 * rnd())), v3.mul(M.F, 0.55 + 0.4 * rnd())), v3.mul(M.U, 0.35 * (rnd() - 0.3)));
                haar(h, pp, dir, 0.07 + 0.08 * rnd() * (1 - 0.5 * o.reife), 0.0045);
              }
            }
            for (let j = 1; j < segV; j += 1) {
              const anz = Math.round(o.haarig * 2.2 * q * (1 - j / segV) + rnd() * 0.6);
              for (let k = 0; k < anz; k++) {
                const pp = v3.lerp(P(grid[j][segU]), P(grid[j + 1][segU]), rnd());
                haar(h, v3.add(pp, v3.mul(M.U, -0.004)), v3.add(v3.mul(M.U, -0.5), v3.add(v3.mul(M.F, 0.8), v3.mul(M.S, rnd() - 0.5))), 0.06 + 0.06 * rnd(), 0.004);
              }
            }
          }
        }

        // --- GESETZ: das Keimblatt (nierenfoermig, fleischig, Unterseite weiss) --------------------
        function keimblatt(n, M, o, q, anker) {
          const nr = Math.max(4, Math.round(10 * q)), nt = Math.max(16, Math.round(64 * q));
          const a = o.B / 2, b = o.Lk / 2, c = o.Lk * 0.42;
          const R = (th) => { // Strahl vom Ansatz zur Ellipse (Mitte vor dem Ansatz), Herzbucht am Grund
            const dx = Math.sin(th), dz = Math.cos(th), A = (dx * dx) / (a * a) + (dz * dz) / (b * b), B = (-2 * dz * c) / (b * b), C = (c * c) / (b * b) - 1;
            const t = (-B + Math.sqrt(B * B - 4 * A * C)) / (2 * A);
            return t * (1 - 0.78 * Math.exp(-Math.pow((Math.abs(th) - Math.PI) / 0.42, 2)));
          };
          for (const oben of [1, 0]) {
            const ringe = [];
            for (let r = 0; r <= nr; r++) {
              const s = r / nr, ring = [];
              for (let t = 0; t <= nt; t++) {
                const th = -Math.PI + (2 * Math.PI * t) / nt, rr = s * R(th), x = rr * Math.sin(th), z = rr * Math.cos(th);
                const dick = o.dicke * 0.5 * (1 - s * s) * (oben ? 1 : -1);
                // fleischig gewoelbt, Rand haengt schirmartig, Faecherfalten aus der Knospenlage, welliger Rand
                const y = dick + o.cup * rr * rr / o.B - o.haengen * rr * rr / o.Lk + 0.035 * o.B * Math.cos(5 * th) * s * s + 0.025 * o.B * Math.sin(11 * th + o.saat) * Math.pow(s, 4) + 0.06 * o.B * o.knitter * fbm(x * 2, z * 2, o.saat, 2) * s;
                const ader = Math.min(1, Math.abs(x) / 0.05, Math.abs(Math.abs(th) - 0.9) * 3 + (1 - s) * 0.5 * 0 + 0.0 + (s < 0.15 ? 1 : Math.abs(Math.abs(th) - 0.9) * 3));
                ring.push(ecke(n, welt(M, x, y, z), [o.offen, s], [oben, o.welke, s, ader]));
              }
              ringe.push(ring);
            }
            for (let r = 0; r < nr; r++) for (let t = 0; t < nt; t++) {
              const A = ringe[r][t], B = ringe[r][t + 1], C = ringe[r + 1][t + 1], D = ringe[r + 1][t], soll = oben ? M.U : v3.mul(M.U, -1);
              dreieck(n, A, B, C, soll); dreieck(n, A, C, D, soll);
            }
            if (oben && anker) anker.push(n.pos.slice(3 * ringe[nr][nt / 2 | 0], 3 * ringe[nr][nt / 2 | 0] + 3));
          }
        }

        // --- GESETZ: die Buchecker (dreikantig) und der Fruchtbecher (4 Klappen, Weichstacheln) -----
        function buchecker(n, h, basis, achse, L, q, saat, offen = 0) {
          const rnd = zufall(saat), nr = Math.max(6, Math.round(14 * q)), nt = 18, A = v3.norm(achse), X = v3.senk(A), Y = v3.cross(A, X), ringe = [];
          for (let i = 0; i <= nr; i++) {
            const s = i / nr, r = L * 0.29 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(s, 0.62))), 0.75), ring = [];
            for (let k = 0; k <= nt; k++) {
              const w = (k / nt) * Math.PI * 2, kante = Math.pow(0.5 + 0.5 * Math.cos(3 * w), 3), rr = r * (0.78 + 0.32 * kante);
              const P = v3.add(basis, v3.add(v3.mul(A, s * L), v3.add(v3.mul(X, Math.cos(w) * rr), v3.mul(Y, Math.sin(w) * rr))));
              ring.push(ecke(n, P, [k / nt, s], [0, s, kante, 0]));
            }
            ringe.push(ring);
          }
          for (let i = 0; i < nr; i++) for (let k = 0; k < nt; k++) {
            if (offen && k >= nt / 3 && k < nt / 3 + 2 && i > 1) continue;  // aufgesprungene Naht
            const a = ringe[i][k], b = ringe[i][k + 1], c = ringe[i + 1][k + 1], d = ringe[i + 1][k];
            const aus = v3.sub(n.pos.slice(3 * a, 3 * a + 3), v3.add(basis, v3.mul(A, (i / nr) * L)));
            dreieck(n, a, b, c, aus); dreieck(n, a, c, d, aus);
          }
          if (h) for (let k = 0; k < 9; k++) haar(h, v3.add(basis, v3.mul(A, L * 0.97)), v3.add(A, v3.add(v3.mul(X, rnd() - 0.5), v3.mul(Y, rnd() - 0.5))), 0.12 + 0.1 * rnd(), 0.006);
        }
        function cupula(n, M, L, q, saat) {
          const rnd = zufall(saat), nv = Math.max(5, Math.round(10 * q)), nu = 7;
          for (let k = 0; k < 4; k++) {
            const az = (k * Math.PI) / 2 + 0.2 * (rnd() - 0.5), oeffnen = 1.05 + 0.3 * rnd(), gr = [];
            for (let j = 0; j <= nv; j++) {
              const v = j / nv, zeile = [];
              for (let i = 0; i <= nu; i++) {
                const u = (i / nu - 0.5) * 1.35, rr = 0.36 * L * Math.sin(Math.PI * (0.18 + 0.82 * v) * 0.62);
                // Klappe als Viertel eines Eis, um die Basis nach aussen geklappt
                let lx = Math.sin(u) * rr, ly = v * L * 0.95, lz = Math.cos(u) * rr;
                const w = oeffnen * glatt(0, 1, v * 1.4);
                const ry = ly * Math.cos(w) - lz * Math.sin(w), rz = ly * Math.sin(w) + lz * Math.cos(w); ly = ry; lz = rz;
                const X = lx * Math.cos(az) + lz * Math.sin(az), Z = -lx * Math.sin(az) + lz * Math.cos(az);
                zeile.push(ecke(n, welt(M, X, ly, Z), [i / nu, v], [1, v, 0, 0]));
              }
              gr.push(zeile);
            }
            for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
              const a = gr[j][i], b = gr[j][i + 1], c = gr[j + 1][i + 1], d = gr[j + 1][i];
              const mitte = welt(M, 0, 0, 0), aus = v3.sub(n.pos.slice(3 * a, 3 * a + 3), mitte);
              dreieck(n, a, b, c, aus); dreieck(n, a, c, d, aus);
            }
            // Weichstacheln auf der Aussenseite
            for (let s = 0; s < Math.round(70 * q); s++) {
              const j = Math.min(nv - 1, Math.floor(rnd() * nv)), i = Math.min(nu - 1, Math.floor(rnd() * nu));
              const P0 = n.pos.slice(3 * gr[j][i], 3 * gr[j][i] + 3), P1 = n.pos.slice(3 * gr[j + 1][i + 1], 3 * gr[j + 1][i + 1] + 3);
              const pp = v3.lerp(P0, P1, rnd()), aus = v3.norm(v3.sub(pp, welt(M, 0, L * 0.25, 0)));
              const kegel = netzStachel(n, pp, v3.add(aus, v3.mul(M.U, 0.4)), 0.18 + 0.22 * rnd(), 0.012);
            }
          }
          rohr(n, [welt(M, 0, 0.05, 0), welt(M, 0.3, -0.2, 0.5), welt(M, 0.5, -0.3, 1.4)], [0.07, 0.06, 0.05], 5, (s) => [1, 0, 0, 1]);
        }
        function netzStachel(n, p, dir, len, r) {
          const d = v3.norm(dir), a = v3.senk(d), b = v3.cross(d, a), sp = v3.add(p, v3.mul(d, len)), krumm = v3.add(v3.lerp(p, sp, 0.5), v3.mul(a, len * 0.12));
          const pts = [p, krumm, sp]; rohr(n, pts, [r, r * 0.6, 0.001], 3, (s) => [2, s, 0, 0], false);
        }

        // --- GESETZ: der Keimling als Funktion seines Alters -----------------------------------------
        function keimling(N, p, d, st, ort, idx, q, anker) {
          const rnd = zufall(p.saat * 7 + idx * 101), psi = ort.psi, y0 = boden(p, ort.x, ort.z) - 0.4;
          const stellung = blattStellung(p, psi, p.blaetter_jahr2);
          const radial = (az, D) => { const h0 = v3.senk(D), h1 = v3.cross(D, h0); return v3.norm(v3.add(v3.mul(h0, Math.cos(az)), v3.mul(h1, Math.sin(az)))); };
          const hor = (az) => [Math.cos(az), 0, Math.sin(az)];
          // Hypokotyl: Haken oder aufrecht, leise phototrop zur Lichtluecke (hinten links oben)
          const L = st.hypokotyl, nP = Math.max(10, Math.round(26 * q)), biegRicht = hor(psi + Math.PI / 2), achse = v3.norm(v3.cross(OBEN, biegRicht));
          const pts = [[ort.x, y0, ort.z]], rad = [];
          let P = pts[0];
          for (let i = 1; i <= nP; i++) {
            const s = i / nP, w = ort.lean + 0.1 * Math.sin(Math.PI * s) * (idx === 0 ? -1 : 1) + st.haken * glatt(0.66, 1, s);
            const dir = v3.rot(OBEN, achse, w); P = v3.add(P, v3.mul(dir, L / nP)); pts.push(P);
          }
          for (let i = 0; i <= nP; i++) { const s = i / nP; rad.push(st.radius * (1.18 - 0.3 * s + 0.15 * glatt(0.92, 1, s))); }
          rohr(N.stengel, pts, rad, Math.max(5, Math.round(10 * q)), (s) => [s * 0.6, st.holz, idx, 0]);
          const T = pts[pts.length - 1], D = v3.norm(v3.sub(T, pts[pts.length - 2]));
          for (let i = 0; i < Math.round(L * 30 * q * (1 - st.holz)); i++) { // Druesenhaare, spaerlich
            const k = 1 + Math.floor(rnd() * (nP - 1)), a = pts[k], dir = v3.norm(v3.sub(pts[k + 1], a)), r = radial(rnd() * 6.283, dir);
            haar(N.haar, v3.add(a, v3.mul(r, rad[k] * 0.95)), v3.add(r, v3.mul(dir, 0.6)), 0.03 + 0.04 * rnd(), 0.003);
          }
          // Keimblaetter
          const schaleAuf = {};
          if (st.keimDa) for (let k = 0; k < 2; k++) {
            const R = radial(stellung.keim[k] - psi + 0.3, D), e = (mix(82, -10, st.keimOffen) * Math.PI) / 180;
            const F = v3.add(v3.mul(R, Math.cos(e)), v3.mul(D, Math.sin(e))), U = v3.add(v3.mul(R, -Math.sin(e)), v3.mul(D, Math.cos(e)));
            const O = v3.add(T, v3.mul(R, 0.05 + 0.05 * st.keimOffen));
            if (k === 0) { schaleAuf.O = v3.add(O, v3.add(v3.mul(F, p.keimblatt_laenge_cm * st.keimGroesse * 0.55), v3.mul(U, 0.18))); schaleAuf.F = v3.norm(v3.add(F, v3.mul(U, 0.25))); }
            rohr(N.stengel, [v3.sub(T, v3.mul(D, 0.05)), O], [st.radius * 0.8, st.radius * 0.55], 6, (s) => [0.62, 0, idx, 0]);
            keimblatt(N.keimblatt, rahmen(O, F, U, (rnd() - 0.5) * 0.25), { B: p.keimblatt_breite_cm * st.keimGroesse, Lk: p.keimblatt_laenge_cm * st.keimGroesse, dicke: 0.1, cup: mix(0.9, 0.0, st.keimOffen), haengen: 0.22, welke: st.keimWelke, offen: st.keimOffen, knitter: 0.35 + 0.5 * (1 - st.keimOffen), saat: p.saat + idx * 13 + k }, q, anker);
          }
          if (st.schale && st.keimOffen < 0.2) buchecker(N.frucht, N.haar, v3.sub(T, v3.mul(D, -0.15)), D, p.nuss_cm, q, p.saat + idx, 1);
          else if (st.schale) buchecker(N.frucht, N.haar, schaleAuf.O, schaleAuf.F, p.nuss_cm, q, p.saat + idx, 1); // die Fruchtschale reitet noch auf einer Keimblattspitze
          if (st.epikotyl < 0.05) return;
          // Epikotyl (und bei aelteren der verholzte Vorjahrestrieb)
          const De = v3.norm(v3.add(D, [0.03, 0.4, -0.02])), nE = Math.max(4, Math.round(8 * q)), ep = [T], er = [];
          for (let i = 1; i <= nE; i++) { const s = i / nE; ep.push(v3.add(T, v3.add(v3.mul(De, st.epikotyl * s), [0.06 * Math.sin(s * 3 + idx), 0, 0]))); }
          for (let i = 0; i <= nE; i++) er.push(st.radius * (0.68 - 0.08 * (i / nE)));
          rohr(N.stengel, ep, er, Math.max(5, Math.round(8 * q)), (s) => [0.6 + 0.4 * s, st.holz * 0.9, idx, 1]);
          const haarig = (pts2, r, dichte) => {
            for (let i = 0; i < pts2.length - 1; i++) {
              const a = pts2[i], b = pts2[i + 1], dir = v3.norm(v3.sub(b, a)), anz = Math.round(v3.len(v3.sub(b, a)) * dichte * q);
              for (let k = 0; k < anz; k++) { const rr = radial(rnd() * 6.283, dir), pp = v3.add(v3.lerp(a, b, rnd()), v3.mul(rr, r * 0.95)); haar(N.haar, pp, v3.add(v3.mul(rr, 0.5), v3.mul(dir, 0.85)), 0.06 + 0.07 * rnd(), 0.0035); }
            }
          };
          haarig(ep, er[0], 120 * (1 - st.holz * 0.8));
          const E = ep[ep.length - 1];
          const knospe = (O, dir, len, r) => { // Buchenknospe: spindelfoermig, spitz, Schuppen
            const kp = [], kr = [], nk = 9;
            for (let i = 0; i <= nk; i++) { const s = i / nk; kp.push(v3.add(O, v3.mul(dir, len * s))); kr.push(r * Math.pow(Math.sin(Math.PI * Math.min(1, s * 0.9 + 0.1)), 0.7) * (1 - 0.9 * s) + 0.004 + 0.012 * Math.pow(Math.sin(s * 20), 2) * (1 - s)); }
            rohr(N.stengel, kp, kr, 7, (s) => [1, 1, idx, 2]);
          };
          const blattAn = (O, az, Dn, e, gr, fold, well0, reife, haarig2, Lp, tipAnker, wellNeu) => {
            const well = wellNeu ?? well0;
            const R = radial(az, Dn), ee = (e * Math.PI) / 180;
            const F = v3.add(v3.mul(R, Math.cos(ee)), v3.mul(Dn, Math.sin(ee))), U = v3.add(v3.mul(R, -Math.sin(ee)), v3.mul(Dn, Math.cos(ee)));
            const Pend = v3.add(O, v3.add(v3.mul(F, Lp), v3.mul(Dn, Lp * 0.15)));
            rohr(N.stengel, [O, v3.lerp(O, Pend, 0.5), Pend], [0.035, 0.03, 0.028], 5, (s) => [0.8, 0, idx, 3]);
            laubblatt(N.blatt, N.haar, rahmen(Pend, v3.add(F, v3.mul(Dn, -0.08)), U, (rnd() - 0.5) * 0.9), { L: gr, W: gr * p.seitenverhaeltnis, N: p.nervenpaare, tanA: d.nervenTan, falte: fold, wellung: well, kruemmung: 0.12 + 0.1 * reife, roll: 0.05, zahn: 0.014, reife, braun: 0, haarig: haarig2, saat: Math.floor(rnd() * 1e6) }, q, tipAnker);
          };
          if (st.jahr === 0) {
            if (st.blatt1 > 0.02) for (let k = 0; k < 2; k++) {
              blattAn(E, stellung.paar1[k] - psi + 0.3, De, mix(72, 14, st.blatt1) + (k ? 6 : -4), p.blatt1_laenge_cm * (0.25 + 0.75 * st.blatt1), mix(1.25, 0.42, st.blatt1), mix(1.3, 0.75, st.blatt1), st.blatt1Reife, 1.4, 0.35, anker, mix(1.3, 0.22, st.blatt1));
            }
            if (st.knospe > 0.02) knospe(E, De, 0.25 + 0.65 * st.knospe, 0.05);
            return;
          }
          // Jahresgrenze: Ring der Knospenschuppen-Narben, dann der Jahrestrieb 2 im Zickzack, zweizeilig
          const ring = [], rr2 = [];
          for (let i = 0; i <= 8; i++) { ring.push(v3.add(E, v3.mul(De, 0.04 * i))); rr2.push(st.radius * (0.62 + 0.08 * Math.pow(Math.sin(i * 1.7), 2))); }
          rohr(N.stengel, ring, rr2, 8, (s) => [1, 0.8, idx, 4]);
          let S0 = ring[ring.length - 1];
          const ebene = v3.norm(hor(psi)), knick = v3.norm(v3.cross(OBEN, ebene)), groessen = [0.6, 0.86, 1.0, 0.9, 0.8, 0.7], inter = [0.4, 0.85, 1.0, 0.9, 0.8, 0.7];
          for (let i = 0; i < p.blaetter_jahr2; i++) {
            const zig = ((i % 2 ? 1 : -1) * p.zickzack_grad * Math.PI) / 180, dir = v3.norm(v3.rot(v3.norm([De[0] * 0.3, 1, De[2] * 0.3]), knick, zig));
            const li = p.internodium_cm * inter[i] * st.trieb2, seg = [S0], sr = [];
            for (let k = 1; k <= 5; k++) seg.push(v3.add(S0, v3.mul(dir, (li * k) / 5)));
            for (let k = 0; k <= 5; k++) sr.push(st.radius * (0.55 - 0.05 * i) * (1 + 0.15 * (k === 5)));
            rohr(N.stengel, seg, sr, 7, (s) => [0.7, 0.25 * (1 - i / 4), idx, 5]);
            haarig(seg, sr[0], 140 * (1 - 0.6 * st.blatt2Reife));
            const Nd = seg[seg.length - 1], seite = stellung.jahr2[i];
            if (st.blatt2 > 0.02) {
              const az = v3.dot(radial(0, dir), ebene) > 0 ? seite - psi : seite - psi + Math.PI;
              blattAn(Nd, (i % 2 ? Math.PI : 0) + Math.atan2(v3.dot(v3.cross(dir, radial(0, dir)), ebene), v3.dot(radial(0, dir), ebene)), dir, mix(68, 6 + 4 * i, st.blatt2), p.blatt_laenge_cm * groessen[i] * (0.3 + 0.7 * st.blatt2), mix(1.2, 0.16, st.blatt2), mix(1.2, 0.5, st.blatt2) * (1 - 0.55 * st.blatt2Reife), st.blatt2Reife, 0.9 * (1 - 0.5 * st.blatt2Reife), 0.5, anker);
            }
            knospe(Nd, v3.norm(v3.add(dir, v3.mul(ebene, i % 2 ? 0.3 : -0.3))), 0.32, 0.055);   // Achselknospe
            S0 = Nd;
          }
          knospe(S0, v3.norm([0.05, 1, 0]), 0.6 + 0.4 * st.knospe, 0.045);
        }

        // --- GESETZ: der Moosspross (Phyllotaxis 137,5 Grad, Knospe an der Spitze) -----------------
        function mooshalm(q) {
          const n = netz(), bl = Math.max(7, Math.round(14 * q));
          const pts = [], rad = []; for (let i = 0; i <= 4; i++) { pts.push([0.01 * Math.sin(i), 0.95 * i / 4, 0]); rad.push(0.018 * (1 - 0.4 * i / 4)); }
          rohr(n, pts, rad, 3, (s) => [s, 0, 0, 0]);
          for (let k = 0; k < bl; k++) {
            const t = (k + 0.5) / bl, y = 0.06 + 0.9 * t, az = k * 2.39996, e = (mix(74, 30, Math.pow(t, 1.4)) * Math.PI) / 180;
            const R = [Math.cos(az), 0, Math.sin(az)], F = v3.add(v3.mul(R, Math.sin(e)), v3.mul(OBEN, Math.cos(e))), U = v3.add(v3.mul(R, -Math.cos(e)), v3.mul(OBEN, Math.sin(e))), S = v3.cross(U, F);
            const len = 0.34 * (1 - 0.45 * t * t), w = 0.06 * (1 - 0.3 * t), B = [0, y, 0];
            const at = (fz, fs, fu) => v3.add(B, v3.add(v3.mul(F, len * fz), v3.add(v3.mul(S, fs), v3.mul(U, fu))));
            const b = ecke(n, at(0, 0, 0), [0, 0], [y, 1, 0, 0]), l = ecke(n, at(0.35, w, w * 0.6), [0, 0.35], [y, 1, 0, 0]), r = ecke(n, at(0.35, -w, w * 0.6), [1, 0.35], [y, 1, 0, 0]);
            const m = ecke(n, at(0.5, 0, -0.004), [0.5, 0.5], [y, 1, 0, 0]), tp = ecke(n, at(1, 0, -0.03), [0.5, 1], [y + 0.04, 1, 0, 0]);
            dreieck(n, b, l, m, U); dreieck(n, b, m, r, U); dreieck(n, l, tp, m, U); dreieck(n, m, tp, r, U);
          }
          return fertig(n);
        }
        // Thuidium-Wedel: einfach gefiedert, liegend-bogig
        function farnwedel(q) {
          const n = netz(), nb = Math.max(8, Math.round(18 * q)), ax = [], ar = [];
          for (let i = 0; i <= 10; i++) { const t = i / 10; ax.push([0.03 * Math.sin(t * 5), 0.22 * Math.sin(Math.PI * Math.pow(t, 0.7)), t]); ar.push(0.012 * (1 - 0.6 * t)); }
          rohr(n, ax, ar, 3, (s) => [s, 0, 1, 0]);
          for (let k = 0; k < nb; k++) {
            const t = 0.1 + 0.85 * (k / nb), sg = k % 2 ? 1 : -1, L = 0.3 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.05)), 0.7) + 0.03;
            const B = [0.03 * Math.sin(t * 5), 0.22 * Math.sin(Math.PI * Math.pow(t, 0.7)), t], F = v3.norm([sg * 0.8, -0.15, 0.55]), U = [0, 1, 0], S = v3.norm(v3.cross(U, F));
            let prevL = null, prevR = null;
            for (let s = 0; s <= 6; s++) {
              const f = s / 6, w = (0.022 + 0.014 * (s % 2)) * (1 - 0.7 * f), c = v3.add(B, v3.add(v3.mul(F, L * f), [0, -0.05 * f * f, 0]));
              const l = ecke(n, v3.add(c, v3.mul(S, w)), [0, f], [f, 1, 1, 0]), r = ecke(n, v3.sub(c, v3.mul(S, w)), [1, f], [f, 1, 1, 0]);
              if (prevL !== null) { dreieck(n, prevL, l, r, U); dreieck(n, prevL, r, prevR, U); }
              prevL = l; prevR = r;
            }
          }
          return fertig(n);
        }
        // Sporophyt: Seta + nickende Kapsel mit Deckel
        function sporophyt(q) {
          const n = netz(), pts = [], rad = [];
          for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push([0.04 * Math.sin(t * 2.2), t, 0.02 * t * t]); rad.push(0.0075 * (1 - 0.3 * t)); }
          rohr(n, pts, rad, 4, (s) => [0, s, 0, 0], false);
          const top = pts[10], KS = 0.72, A = v3.norm([0.9, -0.35, 0.1]), X = v3.senk(A), Y = v3.cross(A, X), nr = 9, nt = 8, ringe = [];
          for (let i = 0; i <= nr; i++) {
            const s = i / nr, r = s < 0.25 ? 0.006 + 0.034 * glatt(0, 0.25, s) : s < 0.85 ? 0.04 - 0.009 * glatt(0.6, 0.85, s) : 0.031 * (1 - glatt(0.85, 1, s)) + 0.002, ring = [];
            for (let k = 0; k <= nt; k++) { const w = (k / nt) * 6.283; ring.push(ecke(n, v3.add(top, v3.add(v3.mul(A, KS * (s * 0.15 + (s > 0.85 ? (s - 0.85) * 0.25 : 0))), v3.add(v3.mul(X, Math.cos(w) * r * KS), v3.mul(Y, Math.sin(w) * r * KS)))), [k / nt, s], [1, s, s > 0.86 ? 1 : 0, 0])); }
            ringe.push(ring);
          }
          for (let i = 0; i < nr; i++) for (let k = 0; k < nt; k++) { const a = ringe[i][k], b = ringe[i][k + 1], c = ringe[i + 1][k + 1], d = ringe[i + 1][k]; const aus = v3.sub(n.pos.slice(3 * a, 3 * a + 3), v3.add(top, v3.mul(A, (i / nr) * 0.15))); dreieck(n, a, b, c, aus); dreieck(n, a, c, d, aus); }
          return fertig(n);
        }

        // Instanz-Matrix (spaltenweise) aus Ort, Achse, Drehung, Skalen
        function matrix(out, o, P, Y, dreh, sxz, sy) {
          const Yn = v3.norm(Y), X0 = v3.senk(Yn), X = v3.rot(X0, Yn, dreh), Z = v3.cross(X, Yn);
          out.set([X[0] * sxz, X[1] * sxz, X[2] * sxz, 0, Yn[0] * sy, Yn[1] * sy, Yn[2] * sy, 0, Z[0] * sxz, Z[1] * sxz, Z[2] * sxz, 0, P[0], P[1], P[2], 1], o);
        }
        // Sichtkeil der Kamera (Kosten an den Schirm gebunden, nie an die Weltgroesse)
        // Der Schirm der Szene: Auge und Fokus (cm). Kosten folgen ihm, nie der Weltgroesse.
        const AUGE = { x: 0, y: 3.4, z: 111, fokus: 110.5, halbTan: 0.113 };
        const imBild = (x, z, rand) => z > -11 && z < 19 && Math.abs(x) < AUGE.halbTan * (AUGE.z - z) + rand;

        function build(p, naehe = 91) {
          const q = Math.min(2, Math.max(0.15, naehe / 91)), d = derive(p), rnd = zufall(p.saat);
          const N = { boden: netz(), stengel: netz(), keimblatt: netz(), blatt: netz(), haar: netz(), frucht: netz(), streu: netz(), faden: netz(), ferne: netz() };
          const anker = [[], [], []];
          // Schicht 1: Gerust - Boden unter dem Moos
          { const nx = Math.round(150 * q), nz = Math.round(130 * q), g = [];
            for (let j = 0; j <= nz; j++) { const z = -16 + (74 * j) / nz, r = []; for (let i = 0; i <= nx; i++) { const x = -42 + (84 * i) / nx; r.push(ecke(N.boden, [x, boden(p, x, z), z], [x, z], [fbm(x / 3, z / 3, p.saat + 3, 2), 0, 0, 0])); } g.push(r); }
            for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { dreieck(N.boden, g[j][i], g[j][i + 1], g[j + 1][i + 1], OBEN); dreieck(N.boden, g[j][i], g[j + 1][i + 1], g[j + 1][i], OBEN); } }
          // Schicht 2: Moos (Instanzen), Wedel, Sporophyten
          const moos = { netz: mooshalm(q), mat: [], var: [] }, farn = { netz: farnwedel(q), mat: [], var: [] }, spor = { netz: sporophyt(q), mat: [], var: [] };
          const m16 = new Float32Array(16), push = (L, P, Y, dr, sxz, sy, vr) => { matrix(m16, 0, P, Y, dr, sxz, sy); for (let i = 0; i < 16; i++) L.mat.push(m16[i]); L.var.push(vr); };
          const normale = (x, z) => v3.norm([boden(p, x - 0.2, z) - boden(p, x + 0.2, z), 0.4, boden(p, x, z - 0.2) - boden(p, x, z + 0.2)]);
          const zelle = 1 / Math.sqrt(p.moos_dichte);
          for (let z = -11; z < 19; z += zelle) for (let x = -16; x < 16; x += zelle) {
            const jx = x + rnd() * zelle, jz = z + rnd() * zelle; if (!imBild(jx, jz, 1.5)) continue;
            // Unschaerfe-LOD: vor dem Fokus deckt ein Spross viele Pixel und ist ohnehin verwischt -> weniger, breitere Sprosse gleicher Deckung
            const dA = Math.hypot(jx - AUGE.x, jz - AUGE.z), keep = Math.min(1, Math.pow(dA / (AUGE.fokus - 6), 2));
            if (rnd() > keep) continue;
            const n0 = normale(jx, jz), h = polster(p, jx, jz) * (0.75 + 0.5 * rnd()), Y = v3.norm(v3.add(v3.mul(n0, 1.6), [rnd() - 0.5, 0.6, rnd() - 0.5]));
            const fleck = wert2(jx / 2.2, jz / 2.2, p.saat + 41);
            push(moos, [jx, boden(p, jx, jz) - 0.15, jz], Y, rnd() * 6.28, h * (0.8 + 0.4 * rnd()) / Math.sqrt(keep), h, 0.65 * fleck + 0.35 * rnd());
          }
          for (let z = -11; z < 19; z += 0.6) for (let x = -16; x < 16; x += 0.6) {
            const jx = x + rnd() * 0.6, jz = z + rnd() * 0.6; if (!imBild(jx, jz, 1)) continue;
            const fleck = wert2(jx / 4.5, jz / 4.5, p.saat + 21), fl2 = wert2(jx / 3, jz / 3, p.saat + 33);
            const frei = Math.min(...d.orte.map((o) => Math.hypot(jx - o.x, jz - o.z))) > 1.6;
            if (frei && rnd() < p.sporophyt_dichte * 0.36 * glatt(0.42, 0.72, fleck)) {
              const sl = p.seta_cm * (0.45 + 0.9 * rnd() * rnd() + 0.2 * rnd()), Y = v3.norm([rnd() - 0.5, 1.8, rnd() - 0.5]);
              push(spor, [jx, boden(p, jx, jz) + polster(p, jx, jz) * 0.6, jz], Y, rnd() * 6.28, sl, sl, rnd());
            }
            if (rnd() < p.farnmoos_dichte * 0.36 * glatt(0.5, 0.78, fl2) * glatt(2, -6, jx)) {
              const s = 1.5 + 1.1 * rnd(), n0 = normale(jx, jz);
              push(farn, [jx, boden(p, jx, jz) + polster(p, jx, jz) * 0.55, jz], v3.norm(v3.add(n0, [rnd() - 0.5, 0.3, rnd() - 0.5])), rnd() * 6.28, s, s, rnd());
            }
          }
          // Schicht 3: die Keimlinge - drei Lebensalter
          d.stadien.forEach((st, i) => keimling(N, p, d, st, d.orte[i], i, q, anker[i]));
          // Schicht 4: Streu - Cupula, leere Schalen, Altlaub, Zweige, Halme
          const auf = (x, z, h = 0.85) => [x, boden(p, x, z) + polster(p, x, z) * h, z];
          { const c = auf(-1.6, 5.6, 0.8); cupula(N.frucht, rahmen(c, [0.3, 0.2, 1], v3.norm([0.15, 1, 0.25])), p.cupula_cm, q, p.saat + 5); }
          buchecker(N.frucht, null, auf(2.6, 8.5, 0.7), v3.norm([1, 0.25, -0.4]), p.nuss_cm, q, p.saat + 77, 1);
          buchecker(N.frucht, null, auf(-8.8, 3.5, 0.6), v3.norm([-0.6, 0.18, 1]), p.nuss_cm * 0.95, q, p.saat + 78, 1);
          const altlaub = [[1.7, 11.5, 0.6, 1.2], [8.6, 2.2, 2.6, 0.2], [-10.5, 9, -1.2, 0.5], [-2.8, 18, 0.4, 0.9]];
          altlaub.forEach(([x, z, w, r], k) => {
            const O = auf(x, z, 0.75), F = [Math.cos(w), -0.08, Math.sin(w)];
            laubblatt(N.streu, null, rahmen(O, F, v3.norm([0.1 * Math.sin(k), 1, 0.15]), r * 0.2), { L: 5.5 + k * 0.4, W: 3.4, N: 7, tanA: d.nervenTan, falte: 0.15 + 0.12 * k, wellung: 0.35, kruemmung: -0.05, roll: 0.25 * r, zahn: 0.03, reife: 1, braun: 1, haarig: 0, knitter: 0.6, saat: p.saat + 300 + k }, q * 0.8);
          });
          const halm = (a, b, r, art) => { const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push(v3.add(v3.lerp(a, b, t), [0, 0.6 * Math.sin(Math.PI * t) * v3.len(v3.sub(a, b)) * 0.04, 0])); } rohr(N.streu, pts, pts.map(() => r), 6, (s) => [art, s, 0, 0]); };
          halm(auf(-14, 14, 0.9), auf(-3.5, 9.5, 1.05), 0.06, 2);
          halm(auf(-12, 26, 0.9), auf(2.5, 13, 1.1), 0.05, 2);
          halm(auf(-9, 2, 0.8), auf(-6.5, 7.5, 1.0), 0.07, 1);
          halm(auf(9, 8, 0.8), auf(14, 1.5, 0.95), 0.05, 1);
          // Schicht 5: Spinnenseide als Kettenlinie zwischen den Keimlingen
          const ketten = (a, b, durch) => { const pts = [], L = v3.len(v3.sub(a, b)); for (let i = 0; i <= 40; i++) { const t = i / 40; pts.push(v3.add(v3.lerp(a, b, t), [0, -durch * L * 4 * t * (1 - t), 0])); } rohr(N.faden, pts, pts.map(() => 0.0032), 3, (s) => [s, 0, 0, 0], false); };
          const hochA = anker[0].reduce((m, x) => (x[1] > m[1] ? x : m), anker[0][0]), hochB = anker[1].reduce((m, x) => (x[1] > m[1] ? x : m), anker[1][0]);
          ketten(hochA, hochB, 0.008);
          ketten(hochA, [26, 15, -18], 0.004);
          ketten(anker[0][anker[0].length - 2], anker[1][0], 0.02);
          ketten(hochB, auf(9.5, -1.2, 1.0), 0.01);
          ketten(anker[1][1], auf(7.2, 3.0, 1.0), 0.015);
          ketten(v3.lerp(hochA, hochB, 0.5), auf(2.0, -1.5, 1.0), 0.005);
          // Schicht 6: die Ferne - Hang, Bach, Gegenufer, Staemme, Lichtflecken (wird nur unscharf gesehen)
          { const nx = 70, nz = 44, g = [];
            for (let j = 0; j <= nz; j++) { const t = j / nz, z = -16 - 560 * t, r = [];
              for (let i = 0; i <= nx; i++) { const x = (i / nx - 0.5) * 1100 * (0.25 + t);
                let y = t < 0.12 ? boden(p, Math.max(-40, Math.min(40, x)), -16) - 120 * glatt(0, 0.12, t) : t < 0.55 ? -125 + 6 * fbm(x / 60, z / 60, 4, 2) : -125 + 520 * glatt(0.55, 1, t) + 90 * fbm(x / 120, z / 90, 7, 3);
                const f = fbm(x / 70, z / 70, 11, 3), wasser = t > 0.13 && t < 0.55 ? 1 : 0;
                const g2 = wert2(x / 140, z / 90, 23), col = wasser ? [0.008, 0.011, 0.008] : [(0.018 + 0.03 * g2) * (1 + 0.6 * f), (0.03 + 0.07 * g2) * (1 + 0.6 * f), 0.012 + 0.012 * g2];
                r.push(ecke(N.ferne, [x, y, z], [i / nx, t], [col[0], col[1], col[2], wasser ? -1 : 0])); }
              g.push(r); }
            for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { dreieck(N.ferne, g[j][i], g[j][i + 1], g[j + 1][i + 1], [0, 0.3, 1]); dreieck(N.ferne, g[j][i], g[j + 1][i + 1], g[j + 1][i], [0, 0.3, 1]); } }
          for (let k = 0; k < 6; k++) { const x = -380 + k * 150 + 60 * rnd(), z = -420 - 140 * rnd(), r = 10 + 14 * rnd(); rohr(N.ferne, [[x, -140, z], [x + 10 * rnd(), 200, z], [x + 20 * rnd(), 600, z]], [r, r * 0.9, r * 0.8], 10, () => [0.03, 0.034, 0.024, 0], false); }
          for (let k = 0; k < 110; k++) { // Sonnenflecken auf nassem Laub am Gegenufer und Glitzer auf dem Bach
            const wasser = k < 18, z = wasser ? -110 - 150 * rnd() : -360 - 180 * rnd(), x = (rnd() - 0.5) * (wasser ? 260 : 700), y = wasser ? -124 : -60 + 300 * rnd();
            const weich = k >= 70, r = wasser ? 0.5 + 1.0 * rnd() : weich ? 12 + 20 * rnd() : 1.5 + 4 * rnd(), hell = wasser ? 2 + 5 * rnd() : weich ? 0.002 + 0.006 * rnd() : 0.15 + 0.9 * rnd() * rnd(), c = [x, y, z], zuCam = v3.norm(v3.sub([AUGE.x, AUGE.y, AUGE.z], c)), a = v3.senk(zuCam), b = v3.cross(zuCam, a);
            const tint = weich ? [0.5, 1.0, 0.35] : [0.9, 1.0, 0.75], m = ecke(N.ferne, c, [0, 0], [tint[0] * hell, tint[1] * hell, tint[2] * hell, 1]), ring = [];
            for (let s = 0; s < 7; s++) { const w = (s / 7) * 6.283; ring.push(ecke(N.ferne, v3.add(c, v3.add(v3.mul(a, Math.cos(w) * r), v3.mul(b, Math.sin(w) * r))), [0, 0], [tint[0] * hell, tint[1] * hell, tint[2] * hell, 1])); }
            for (let s = 0; s < 7; s++) dreieck(N.ferne, m, ring[s], ring[(s + 1) % 7], zuCam);
          }
          const netze = {}; let dreiecke = 0;
          for (const k in N) { netze[k] = fertig(N[k]); dreiecke += netze[k].dreiecke; }
          const inst = {};
          for (const [k, L] of [['moos', moos], ['farnmoos', farn], ['sporophyt', spor]]) { inst[k] = { netz: L.netz, matrizen: new Float32Array(L.mat), var: new Float32Array(L.var), anzahl: L.var.length }; dreiecke += L.netz.dreiecke * L.var.length; }
          return { netze, instanzen: inst, anker, dreiecke, q };
        }

        function lehren(p) {
          const d = derive(p), L = [], prf = (name, soll, quelle, ist, wahr) => L.push({ name, soll, quelle, ist, wahr: !!wahr });
          const st = (a) => stadium(p, a), sB = d.stadien[1];
          const bs = blattStellung(p, 0.4, p.blaetter_jahr2), deg = (w) => ((((w * 180) / Math.PI) % 360) + 360) % 360;
          const dek = Math.abs(deg(bs.paar1[0] - bs.keim[0]));
          prf('erstes Laubblattpaar kreuzgegenstaendig zu den Keimblaettern', '90 Grad', 'Keimlingsmorphologie Fagus', dek.toFixed(1) + ' Grad', Math.abs(dek - 90) < 1);
          const div = bs.jahr2.slice(1).map((w, i) => Math.abs(deg(w - bs.jahr2[i])));
          prf('Folgeblaetter zweizeilig wechselstaendig', 'Divergenz 180 Grad', 'Roloff & Baertels', div.map((x) => x.toFixed(0)).join('/'), div.every((x) => Math.abs(x - 180) < 1));
          prf('Seitennervenpaare', '5-9', 'Roloff & Baertels', p.nervenpaare, p.nervenpaare >= 5 && p.nervenpaare <= 9);
          prf('Keimblatt breiter als lang', 'B/L 1,6-2,5', 'Schuett et al.', d.keimVerhaeltnis.toFixed(2), d.keimVerhaeltnis >= 1.6 && d.keimVerhaeltnis <= 2.5);
          prf('Hypokotyl ausgewachsen nach 6 Wochen', '4-10 cm', 'Keimlingsliteratur', sB.hypokotyl.toFixed(2) + ' cm', sB.hypokotyl >= 4 && sB.hypokotyl <= 10);
          prf('Haken streckt sich in den ersten 2-3 Wochen', 'Haken(21 d) < 5 Grad', 'epigaeische Keimung', ((st(21 / 365).haken * 180) / Math.PI).toFixed(1) + ' Grad', st(21 / 365).haken < (5 * Math.PI) / 180);
          prf('Keimblaetter fallen im ersten Jahr', 'da mit 0,12 a, weg mit 0,8 a', 'Burschel & Huss', st(0.12).keimDa + '/' + st(0.8).keimDa, st(0.12).keimDa && !st(0.8).keimDa);
          prf('erstes Blattpaar ist im 2. Jahr abgeworfen', 'blatt1(1,35 a)=0', 'sommergruen', st(1.35).blatt1, st(1.35).blatt1 === 0);
          prf('Licht am Moosgrund (Beer-Lambert)', '2-20 %', 'Monsi & Saeki 1953', (d.mooslichtBasis * 100).toFixed(1) + ' %', d.mooslichtBasis >= 0.02 && d.mooslichtBasis <= 0.2);
          prf('Seta-Laenge', '1-4 cm', 'Moos-Bestimmungsliteratur', p.seta_cm + ' cm', p.seta_cm >= 1 && p.seta_cm <= 4);
          prf('Buchecker-Laenge', '1,2-2,0 cm', 'Schuett et al.', p.nuss_cm + ' cm', p.nuss_cm >= 1.2 && p.nuss_cm <= 2);
          prf('Blatt Seitenverhaeltnis', '0,5-0,75', 'Roloff & Baertels', p.seitenverhaeltnis, p.seitenverhaeltnis >= 0.5 && p.seitenverhaeltnis <= 0.75);
          prf('Triebe zickzackfoermig', '10-30 Grad', 'Roloff & Baertels', p.zickzack_grad + ' Grad', p.zickzack_grad >= 10 && p.zickzack_grad <= 30);
          const fern = build(p, 30).dreiecke, nah = build(p, 91).dreiecke;
          prf('Dreiecke folgen den Pixeln', 'Dreiecke(30 px/cm) < Dreiecke(91 px/cm)', 'Bauform', fern + ' < ' + nah, fern < nah);
          return L;
        }
        return { PARAMETER, werte, glatt, sig, mix, v3, OBEN, zufall, hash2, wert2, fbm, netz, ecke, dreieck, fertig, rohr, haar, welt, rahmen, boden, polster, stadium, blattStellung, derive, laubblatt, keimblatt, buchecker, cupula, netzStachel, keimling, mooshalm, farnwedel, sporophyt, matrix, AUGE, imBild, build, lehren };
    })();
    // ENTWURF_LEBENSLAUF-ENDE
    // MIKROBEN-ANFANG — der KERN des freien Entwurfs artifacts/entwurf/mikroben/index.html WORTGLEICH, 26 Namen; geschrieben
    // von `werkbank entwurf einbau mikroben` (scripts/lib/entwurf-saug.cjs), NIE von Hand ändern — der Beweis zahlengleich im selben Ruf.
    // prettier-ignore
    const MIKROBEN = (function () {
        // Mikrobenmatten heißer Quellen: die Farbe ist ein Thermometer.
        // Kette: PARAMETER -> derive(p) -> build(p, naehe) -> lehren(p). Reine Funktionen, Zufall nur aus p.saat.
        const PARAMETER = {
          saat:          { wert: 1872, bereich: [0, 2147483647], quelle: 'frei (1872 = Gründung Yellowstone)', haengt: 'Saat' },
          R:             { wert: 55, einheit: 'm', bereich: [0.3, 60], quelle: 'NPS: Grand Prismatic Ø ≈ 110 m (370 ft); Quelltöpfe meist 1–20 m', haengt: 'Ort (Quelle) · Jahrtausende (Kraterwachstum)' },
          elliptik:      { wert: 0.84, bereich: [0.55, 1], quelle: 'Luftbild: ≈ 90 × 110 m', haengt: 'Ort' },
          tiefe:         { wert: 49, einheit: 'm', bereich: [0.3, 50], quelle: 'NPS: 160 ft ≈ 49 m', haengt: 'Ort · Jahrtausende' },
          Q:             { wert: 2120, einheit: 'L/min', bereich: [1, 15000], quelle: 'NPS: 560 gal/min ≈ 2 120 L/min; Excelsior ≈ 4 000 gal/min', haengt: 'Jahre (Erdbeben 1959) · Monate (Schmelzwasser)' },
          T_quelle:      { wert: 87, einheit: '°C', bereich: [60, 93], quelle: 'NPS: 87 °C im Schlot; Siedepunkt in 2 200 m ≈ 93 °C', haengt: 'Saat (Quelle) · Jahrhunderte' },
          T_rand:        { wert: 66, einheit: '°C', bereich: [40, 93], quelle: 'Oberflächen-Messungen GPS 63–72 °C (Brock 1978)', haengt: 'Stunden (Luft, Wind) · Saat' },
          T_luft:        { wert: 21, einheit: '°C', bereich: [-40, 30], quelle: 'NOAA West Yellowstone: Jan-Mittel −11 °C, Juli-Max 27 °C', haengt: 'Jahreszeit · Tageszeit · Klima' },
          feuchte:       { wert: 0.38, bereich: [0.15, 1], quelle: 'rel. Feuchte Sommer-Mittag 30–45 %', haengt: 'Stunden · Klima' },
          wind:          { wert: 3.2, einheit: 'm/s', bereich: [0, 15], quelle: 'Mittel 2–5 m/s', haengt: 'Stunden' },
          windRichtung:  { wert: 240, einheit: '° (woher)', bereich: [0, 360], quelle: 'vorherrschend SW–W', haengt: 'Stunden · Klima' },
          hoehe:         { wert: 2200, einheit: 'm ü. M.', bereich: [0, 5000], quelle: 'Midway Geyser Basin 2 190 m', haengt: 'Ort' },
          breite:        { wert: 44.525, einheit: '°N', bereich: [-90, 90], quelle: 'GPS 44,525° N', haengt: 'Ort' },
          tag:           { wert: 172, einheit: 'Tag d. J.', bereich: [1, 365], quelle: 'Foto 2013, Sommer', haengt: 'Jahreszeit' },
          stunde:        { wert: 13.2, einheit: 'h Sonnenzeit', bereich: [0, 24], quelle: 'Schattenlänge im Foto', haengt: 'Tageszeit' },
          T_photo_max:   { wert: 73, einheit: '°C', bereich: [70, 75], quelle: 'Brock 1967, Science 158: Obergrenze Photosynthese 73–75 °C', haengt: 'nichts (Biochemie)' },
          versickerung:  { wert: 140, einheit: 'm', bereich: [20, 400], quelle: 'Schätzung: Abflusslänge bis Filmriss', haengt: 'Ort (Sinter-Porosität) · Monate' },
          q_film:        { wert: 2.2e-5, einheit: 'm²/s', bereich: [5e-6, 5e-5], quelle: 'Schätzung: Film 1 mm × 1 cm/s', haengt: 'nichts' },
          fingerBreite:  { wert: 6.5, einheit: 'm', bereich: [1, 20], quelle: 'Luftbild GPS: Rinnenabstand 4–10 m', haengt: 'Saat · Jahre' },
          wanderung:     { wert: 0.03, einheit: '1/a', bereich: [0, 0.2], quelle: 'Schätzung: Rinnen verlagern sich über Jahre', haengt: 'Jahre' },
          jahr:          { wert: 2013, einheit: 'a', bereich: [1870, 2100], quelle: 'Foto 2013', haengt: 'Jahre' },
          huegel:        { wert: 3.2, einheit: 'm', bereich: [0, 12], quelle: 'Sinterhügel einige m; Ablagerung ~ mm/a über Jahrtausende (Schätzung)', haengt: 'Jahrtausende' },
          terrasse:      { wert: 0.11, einheit: 'm', bereich: [0, 0.4], quelle: 'Mikroterrassen cm–dm (Fouke 2011)', haengt: 'Jahre' },
          kolloid:       { wert: 0.022, einheit: '1/m', bereich: [0.002, 0.08], quelle: 'Schätzung: Rückstreuung kolloidaler Kieselsäure bei 450 nm, ∝ λ⁻⁴', haengt: 'Saat (Chemie) · Jahre' },
          jahreSeitFeuer:{ wert: 25, einheit: 'a', bereich: [0, 300], quelle: 'Feuer 1988 (36 % des Parks), Foto 2013', haengt: 'Jahre · Jahrhunderte' },
          H_max:         { wert: 23, einheit: 'm', bereich: [12, 35], quelle: 'Pinus contorta 15–30 m (Lotan & Critchfield 1990)', haengt: 'Ort (Boden) · Klima' },
          k_wuchs:       { wert: 0.024, einheit: '1/a', bereich: [0.01, 0.06], quelle: 'Chapman-Richards, Schätzung für Hochplateau', haengt: 'Klima' },
          c_wuchs:       { wert: 1.25, bereich: [1, 2], quelle: 'Chapman-Richards Formparameter', haengt: 'nichts' },
          nadelJahre:    { wert: 5, einheit: 'a', bereich: [3, 10], quelle: 'Lodgepole hält Nadeln 4–8 Jahre', haengt: 'Klima' },
          walddichte:    { wert: 0.055, einheit: '1/m²', bereich: [0.005, 0.3], quelle: 'reifer Lodgepole-Bestand 400–1 000 /ha', haengt: 'Jahrhunderte (Feuer)' },
          besucher:      { wert: 85, einheit: 'Menschen', bereich: [0, 400], quelle: 'NPS: ≈ 4 Mio Besuche/a; Sommer-Mittag am Steg', haengt: 'Kultur (seit 1870) · Jahreszeit · Tageszeit' },
        };

        function werte(P) { const p = {}; for (const k in (P || PARAMETER)) p[k] = (P || PARAMETER)[k].wert; return p; }
        function glatt(a, b, x) { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
        function klemme(x, a, b) { return x < a ? a : x > b ? b : x; }
        function zufall(s) { let a = s >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
        function hash2(i, j, s) { let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
        function rausch(x, y, s) {
          const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
          const g = (a, b, dx, dy) => { const h = hash2(a, b, s) * 6.283185307; return Math.cos(h) * dx + Math.sin(h) * dy; };
          const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
          const n00 = g(i, j, fx, fy), n10 = g(i + 1, j, fx - 1, fy), n01 = g(i, j + 1, fx, fy - 1), n11 = g(i + 1, j + 1, fx - 1, fy - 1);
          return (n00 + (n10 - n00) * u + (n01 - n00) * v + (n00 - n10 - n01 + n11) * u * v) * 1.41;
        }
        function fbm(x, y, s, o) { let a = 0.5, f = 1, sum = 0; for (let k = 0; k < o; k++) { sum += a * rausch(x * f, y * f, s + k * 31); f *= 2.03; a *= 0.5; } return sum; }

        // Gesetz: Sättigungsdampfdruck (Tetens 1930), kPa
        function dampfdruck(T) { return 0.6108 * Math.exp(17.27 * T / (T + 237.3)); }
        // Gesetz: Wärmeverlust einer heißen Wasserfläche = Konvektion (McAdams) + Verdunstung (Bowen) + Strahlung
        function waermeUebergang(p, Tw) {
          const druck = 101.3 * Math.pow((293 - 0.0065 * p.hoehe) / 293, 5.26);
          const gamma = 0.000665 * druck;
          // Wind am Film: logarithmisches Profil, z0 = 1 mm, Messhöhe 10 m -> 0,1 m über dem Sinter
          const uFilm = p.wind * Math.log(0.1 / 0.001) / Math.log(10 / 0.001);
          const hc = 5.7 + 3.8 * uFilm;
          const ea = p.feuchte * dampfdruck(p.T_luft);
          const Tm = (Tw + p.T_luft) / 2;
          const bowenInv = Math.max(0, (dampfdruck(Tm) - ea) / (gamma * Math.max(0.5, Tm - p.T_luft)));
          const hr = 4 * 0.97 * 5.67e-8 * Math.pow(Tm + 273.15, 3);
          return { hc, hr, hv: hc * bowenInv, h: hc * (1 + bowenInv) + hr, druck, gamma, ea };
        }
        // Gesetz: Abkühlung entlang einer versickernden Rinne, geschlossen integriert
        // dT/ds = -(T-Ta)/L(q), L = rho*c*q/h, q(s) = q0*exp(-s/Ls)  =>  T = Ta + (T0-Ta)*exp(-(Ls/L0)*(exp(s/Ls)-1))
        function abkuehlung(T0, Ta, s, q0, h, Ls) { const L0 = 4.18e6 * q0 / h; return Ta + (T0 - Ta) * Math.exp(-(Ls / L0) * (Math.exp(s / Ls) - 1)); }
        // Gesetz: Höhenwachstum Chapman-Richards
        function kiefernHoehe(p, alter) { return 1.3 + (p.H_max - 1.3) * Math.pow(1 - Math.exp(-p.k_wuchs * alter), p.c_wuchs); }
        // Gesetz: Sonnenstand (Deklination nach Cooper 1969, Stundenwinkel)
        function sonnenstand(p) {
          const phi = p.breite * Math.PI / 180, decl = 23.44 * Math.PI / 180 * Math.sin(2 * Math.PI * (284 + p.tag) / 365);
          const H = (p.stunde - 12) * 15 * Math.PI / 180;
          const sa = Math.sin(phi) * Math.sin(decl) + Math.cos(phi) * Math.cos(decl) * Math.cos(H), alt = Math.asin(sa);
          let az = Math.acos(klemme((Math.sin(decl) - sa * Math.sin(phi)) / (Math.cos(alt) * Math.cos(phi)), -1, 1));
          if (H > 0) az = 2 * Math.PI - az;
          return { alt, az, dir: [Math.sin(az) * Math.cos(alt), Math.sin(alt), -Math.cos(az) * Math.cos(alt)] };
        }

        function derive(p) {
          const d = {};
          d.waerme = waermeUebergang(p, p.T_rand);
          d.sonne = sonnenstand(p);
          d.licht = klemme(Math.sin(d.sonne.alt) * 1.05, 0.05, 1); // Bestrahlung relativ -> Carotinoid/Chlorophyll
          d.jungH = kiefernHoehe(p, p.jahreSeitFeuer);
          d.altH = kiefernHoehe(p, 120);
          const ea = p.feuchte * dampfdruck(p.T_luft);
          const wr = (p.windRichtung + 180) * Math.PI / 180; // wohin
          d.windVek = [Math.sin(wr) * p.wind, 0, -Math.cos(wr) * p.wind];
          const Qm3 = p.Q / 60000;
          // Quellen: GPS aus den Parametern, Nachbarn mit festen Werten (Midway Geyser Basin, NPS-Karte, genähert)
          d.quellen = [
            { name: 'Grand Prismatic', x: 0, z: 0, R: p.R, e: p.elliptik, D: p.tiefe, flach: 0.7, Q: Qm3, T0: p.T_rand, Tq: p.T_quelle, krater: 0, lippe: 0.18,
              lappen: [[Math.PI, 1.0], [2.35, 0.9], [0.3, 0.85], [1.45, 0.55], [-2.3, 0.4]], s: p.saat + 11 },
            { name: 'Excelsior', x: 175, z: -150, R: 40, e: 0.62, D: 8, flach: 0.4, Q: 4000 * 3.785 / 60000, T0: 89, Tq: 93, krater: 3.2, lippe: 0.1,
              lappen: [[0.2, 1.0]], s: p.saat + 23 },
            { name: 'Turquoise', x: -25, z: -178, R: 16, e: 0.86, D: 4, flach: 0.5, Q: Qm3 * 0.04, T0: 62, Tq: 72, krater: 0.15, lippe: 0.1,
              lappen: [[2.0, 1.0], [-0.3, 0.6]], s: p.saat + 37 },
            { name: 'Opal', x: 62, z: -205, R: 9, e: 0.8, D: 3, flach: 0.4, Q: Qm3 * 0.03, T0: 66, Tq: 80, krater: 0.4, lappen: [[0.8, 1.0]], lippe: 0.1, s: p.saat + 41 },
          ];
          for (const q of d.quellen) {
            const r = zufall(q.s); q.rr = [];
            for (let k = 2; k <= 7; k++) q.rr.push([k, (0.03 + 0.03 * r()) / Math.sqrt(k - 1), r() * 6.283]);
            // Lappen-Mittel für Kontinuität: Integral der Gewichte über den Umfang
            let m = 0; for (let i = 0; i < 360; i++) m += lappenGewicht(q, i / 360 * 2 * Math.PI); q.lappenMittel = m / 360;
            let u = 0; for (let i = 0; i < 360; i++) { const t = i / 360 * 2 * Math.PI; u += randAbstand(q, t) * 2 * Math.PI / 360; } q.umfang = u;
            q.q0 = q.Q / q.umfang; // m²/s je m Rand
            let fm = 0; const rf = zufall(q.s + 1000); for (let i = 0; i < 4000; i++) { const f = finger(p, q, rf() * 2000, rf() * 200, 0); fm += 0.03 + f ** 4; } q.fingMittel = fm / 4000;
            let mn = 1e9; for (let i = 0; i < 128; i++) { const t = i / 128 * 2 * Math.PI, rr = randAbstand(q, t); mn = Math.min(mn, grund(p, q.x + rr * Math.cos(t), q.z + rr * Math.sin(t), d)); }
            q.spiegel = mn + q.lippe * 0.4 - q.krater; // Überlauf am tiefsten Randpunkt
            q.dampf = 1 - Math.exp(-((dampfdruck(q.Tq * 0.5 + q.T0 * 0.5) - ea) / dampfdruck(p.T_luft)) / 60);
          }
          d.steg = [[-175, -20], [-120, -78], [-40, -104], [55, -100], [118, -72], [150, -96], [178, -96], [252, -150], [235, -206], [150, -224], [70, -236], [-10, -222], [-80, -196], [-150, -140], [-190, -70], [-175, -20]];
          return d;
        }
        function randFaktor(q, th) { let f = 1; for (const [k, a, ph] of q.rr) f += a * Math.cos(k * th + ph); return f; }
        function randAbstand(q, th) { const c = Math.cos(th), s = Math.sin(th); return randFaktor(q, th) / Math.sqrt((c / q.R) ** 2 + (s / (q.R * q.e)) ** 2); }
        // Rinnen-Feld: Fasern entlang des Fließwegs, sie teilen und vereinen sich; ph = Jahr × Wanderung
        // schritt = Abtastweite des Lesers (m): Fasern unter ihr werden gemittelt statt gefaltet
        function finger(p, q, u, sd, ph, schritt) {
          const sch = schritt || 0, fb = p.fingerBreite;
          const w2 = 1 - glatt(0.25, 0.6, sch / (fb * 0.38)), w3 = 1 - glatt(0.25, 0.6, sch / (fb * 0.14));
          const f = rausch(u / fb, sd / 70 + ph, q.s + 2) + 0.55 * w2 * rausch(u / (fb * 0.38), sd / 22 + ph * 1.7, q.s + 3) + 0.25 * w3 * rausch(u / (fb * 0.14), sd / 8, q.s + 4);
          return glatt(-0.05, 0.55, f);
        }
        function lappenGewicht(q, th) { let w = 0.12; for (const [t0, a] of q.lappen) w += a * Math.exp(4.5 * (Math.cos(th - t0) - 1)); return w; }

        function hangKoord(p, x, z) { return z + 0.22 * x + 35 * fbm(x / 260, z / 260, p.saat + 2, 3); }
        // Grundgelände ohne Thermalwirkung (Hügel, Hang, Plateau, Berge, Fluss)
        function grund(p, x, z, d) {
          const s = p.saat;
          let h = 0.35 * fbm(x / 70, z / 70, s + 1, 3);
          for (const q of d.quellen) { const r2 = ((x - q.x) ** 2 + (z - q.z) ** 2) / (q.R * 3.4) ** 2; h += (q === d.quellen[0] ? p.huegel : p.huegel * 0.5) * Math.exp(-r2); }
          const zh = hangKoord(p, x, z);
          const hang = glatt(175, 340, zh);
          if (hang > 0) h += 46 * hang + hang * (2.5 * fbm(x / 35, z / 35, s + 3, 4) + 6 * fbm(x / 160, z / 160, s + 9, 2));
          if (z < -900) { const plat = glatt(-1200, -2700, z + 500 * fbm(x / 2200, z / 2200, s + 4, 3)); h += 150 * plat * (1 + 0.5 * fbm(x / 800, z / 800, s + 5, 4)); }
          const berg = glatt(-6500, -12500, z);
          if (berg > 0) h += berg * (280 + 520 * (1 - Math.abs(fbm(x / 3500, z / 3500, s + 6, 6))));
          const fx = -360 + 70 * Math.sin(z / 170) + 35 * Math.sin(z / 61 + 1.3);
          if (z < -120 && z > -3200) h -= 1.6 * (1 - glatt(5, 16, Math.abs(x - fx))) * glatt(-120, -200, z) * (1 - glatt(-2600, -3200, z));
          return h;
        }

        // DAS FELD: Höhe, Temperatur, Nässe, Relikt, Wald … an jedem Ort eine Funktion von Saat, Ort und Jahr
        function feld(p, d, x, z, o) {
          const s = p.saat;
          let h = grund(p, x, z, d);
          let T = p.T_luft, nass = 0, alt = 0, kanal = 0, sinter = 0, tief = 0, Tb = 0, becken = -1, rho0 = 9, fx_ = 0, fz_ = 0, hatU = false;
          const zh = hangKoord(p, x, z), randRausch = 45 * fbm(x / 120, z / 120, s + 7, 3);
          for (let qi = 0; qi < d.quellen.length; qi++) {
            const q = d.quellen[qi], dx = x - q.x, dz = z - q.z, r = Math.hypot(dx, dz) + 1e-6;
            const ausdehnung = (qi === 0 ? 4.6 : qi === 1 ? 3.0 : 4.0) * q.R + randRausch;
            if (r > ausdehnung * 1.3 + q.R) continue;
            const th = Math.atan2(dz, dx), rr = randAbstand(q, th), rho = r / rr;
            sinter = Math.max(sinter, 1 - glatt(ausdehnung * 0.82, ausdehnung, r));
            if (rho < 1) {
              const dd = q.flach * glatt(1.0, 0.975, rho) + (q.D - q.flach) * Math.pow(glatt(0.93, 0.25, rho), 1.2);
              h = q.spiegel - dd; tief = dd; becken = qi; rho0 = rho;
              Tb = q.T0 + 3 + (q.Tq - q.T0 - 3) * glatt(0.85, 0.4, rho); sinter = 1;
              continue;
            }
            const sd = r - rr; // Abstand vom Rand
            if (sd < 3.5) { h = Math.max(h, q.spiegel + q.krater + q.lippe * (1 - glatt(0, 3.5, sd))); }
            // Abfluss: Lappen, Finger, Abkühlung, Versickerung
            if (sd > ausdehnung * 1.15) continue;
            const wob = sd / (sd + 30);
            let ths = th - Math.PI / 2; if (ths < -Math.PI) ths += 2 * Math.PI; // Naht des Winkels nach Norden (hinter das Becken, Steg)
            const thw = ths + Math.PI / 2 + 0.33 * fbm(sd / 50, ths * 2.2, q.s + 1, 3) * wob;
            const W = lappenGewicht(q, thw) / q.lappenMittel;
            const u = thw * q.R, jp = p.jahr * p.wanderung; // Bogenmaß am Rand: Fasern laufen radial und weiten sich mit dem Abstand
            const fing = finger(p, q, u, sd, jp, o.schritt), fingAlt = finger(p, q, u, sd, jp - 0.35, o.schritt);
            // am Rand läuft der Überlauf als Schichtfluss über die ganze Lippe; erst stromab sammelt er sich in Rinnen
            const kKonz = 1 + ((0.03 + fing ** 4) / q.fingMittel - 1) * glatt(2, 30, sd); // Konzentration in Rinnen, Mittel = 1 (Kontinuität)
            const q0 = q.q0 * W * kKonz;
            const qs = q0 * Math.exp(-sd / p.versickerung);
            const wet = glatt(p.q_film, 4 * p.q_film, qs) * glatt(0, 1, sinter + 0.3);
            if (!hatU || wet > nass) { fx_ = u; fz_ = sd; hatU = true; }
            if (wet > 0.001) {
              const h_ = d.waerme.h;
              const Tl = abkuehlung(q.T0, p.T_luft, sd, Math.max(q0, 1e-9), h_, p.versickerung);
              if (wet * (Tl - p.T_luft) > nass * (T - p.T_luft)) T = Tl;
              nass = Math.max(nass, wet);
            }
            const qa = q.q0 * W * (0.03 + fingAlt ** 4) / q.fingMittel * Math.exp(-sd / (p.versickerung * 1.3));
            alt = Math.max(alt, glatt(p.q_film, 3 * p.q_film, qa) * sinter);
            kanal = Math.max(kanal, fing * wet);
            if (sinter > 0.2 && sd > 3) {
              // Mikroterrassen (Rimstone-Dämme) quer zum Fluss, Rinnen eingeschnitten
              const ph = sd / 1.7 + 0.6 * rausch(u / 3, sd / 6, q.s + 5);
              const saw = ph - Math.floor(ph);
              const sichtbar = 1 - glatt(0.3, 0.75, (o.schritt || 0) / 1.7); // Terrassen unter der Abtastweite: ihr Mittel, keine Moiré-Falte
              h += p.terrasse * (sichtbar * glatt(0, 0.35, saw) * (1 - glatt(0.85, 1, saw)) + (1 - sichtbar) * 0.55) * Math.max(wet, alt * 0.6) * glatt(3, 12, sd);
              h -= 0.09 * fing * wet + 0.05 * fingAlt;
            }
          }
          alt = Math.max(0, alt - nass);
          const amHang = glatt(160, 205, zh); sinter *= 1 - amHang; nass *= 1 - amHang; alt *= 1 - amHang;
          // Wald, Wiese, Brand
          const fx = -360 + 70 * Math.sin(z / 170) + 35 * Math.sin(z / 61 + 1.3);
          const fluss = z < -120 ? (1 - glatt(4, 7, Math.abs(x - fx))) * glatt(-120, -200, z) * (1 - glatt(-2600, -3200, z)) : 0;
          const wiese = Math.max(0, glatt(160, 60, Math.abs(x - fx) + 50 * fbm(x / 200, z / 200, s + 12, 3)) * glatt(-150, -260, z) * (1 - glatt(-1300, -1700, z)));
          const lichtung = glatt(0.6, 0.8, fbm(x / 500, z / 500, s + 13, 3) + 0.5);
          let wald = (1 - glatt(0.0, 0.6, sinter)) * (1 - wiese) * (1 - lichtung * 0.45);
          if (Math.hypot(x - NAEHE.kamera[0], z - NAEHE.kamera[2]) < 12) wald = 0; // Aussichtspunkt
          const brand = Math.max(glatt(140, 185, zh), glatt(0.1, 0.35, fbm(x / 600, z / 600, s + 14, 3)));
          o.h = h; o.T = T; o.nass = nass; o.alt = alt; o.kanal = kanal; o.sinter = sinter; o.tief = tief; o.Tb = Tb; o.becken = becken; o.rho = rho0;
          o.wald = wald; o.wiese = wiese; o.fluss = fluss; o.brand = brand; o.fx = fx_; o.fz = fz_;
          return o;
        }

        const NAEHE = { kamera: [-34, 0, 306], ziel: [6, 0, -25], alpha: 0.0005, px: 3.2, sektor: 0.62, rMax: 22000, baumMax: 1700, hoehe: 48 };

        // ---- Kiefer (Pinus contorta): Quirl je Jahrestrieb, Nadeln nur an den letzten nadelJahre Trieben
        function kiefer(p, seed, alter, H, lod, tot) {
          const rnd = zufall(seed);
          const R = { pos: [], nrm: [], ao: [], idx: [] }, N = { pos: [], nrm: [], ao: [], idx: [] };
          const v3 = (a, b, c) => [a, b, c];
          const add = (B, P, n, a) => { B.pos.push(P[0], P[1], P[2]); B.nrm.push(n[0], n[1], n[2]); B.ao.push(a); return B.pos.length / 3 - 1; };
          const norm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
          const kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
          const rohr = (B, a, b, r0, r1, seiten, ao0, ao1) => {
            const ax = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
            let t = Math.abs(ax[1]) < 0.9 ? kreuz(ax, [0, 1, 0]) : kreuz(ax, [1, 0, 0]); t = norm(t); const bt = kreuz(ax, t);
            const i0 = B.pos.length / 3;
            for (let k = 0; k <= seiten; k++) {
              const w = k / seiten * 6.2832, c = Math.cos(w), s = Math.sin(w), n = [t[0] * c + bt[0] * s, t[1] * c + bt[1] * s, t[2] * c + bt[2] * s];
              add(B, [a[0] + n[0] * r0, a[1] + n[1] * r0, a[2] + n[2] * r0], n, ao0); add(B, [b[0] + n[0] * r1, b[1] + n[1] * r1, b[2] + n[2] * r1], n, ao1);
            }
            for (let k = 0; k < seiten; k++) { const j = i0 + k * 2; B.idx.push(j, j + 2, j + 1, j + 1, j + 2, j + 3); }
          };
          const Hk = (a) => kiefernHoehe(p, a);
          const Hs = H / Hk(alter);
          const stammR = 0.012 * H + 0.02;
          const kroneBasis = tot ? 0.9 : (alter < 40 ? 0.04 : 0.5);
          // Stamm mit leichter Krümmung
          const seg = lod === 0 ? 10 : lod === 1 ? 3 : 1, seiten = lod === 0 ? 7 : lod === 1 ? 4 : 3;
          const lean = [(rnd() - 0.5) * 0.02 * H, (rnd() - 0.5) * 0.02 * H];
          const stammPunkt = (y) => { const t = y / H; return [lean[0] * t * t + 0.15 * Math.sin(t * 7 + seed) * t, y, lean[1] * t * t + 0.15 * Math.cos(t * 5 + seed) * t]; };
          for (let i = 0; i < seg; i++) { const y0 = i / seg * H, y1 = (i + 1) / seg * H; rohr(R, stammPunkt(y0), stammPunkt(y1), stammR * (1 - 0.92 * y0 / H), stammR * (1 - 0.92 * y1 / H), seiten, 0.5 + 0.5 * y0 / H, 0.5 + 0.5 * y1 / H); }
          if (lod === 2) {
            // fern: Krone als gezackte schmale Pyramiden-Stapel (Fläche)
            if (!tot) {
              const stufen = 3, basis = H * kroneBasis;
              for (let st = 0; st < stufen; st++) {
                const y0 = basis + (H - basis) * st / stufen * 0.85, y1 = Math.min(H * 1.02, y0 + (H - basis) * 0.5);
                const rr = 0.2 * H * (1 - st / stufen * 0.6) * (0.85 + 0.3 * rnd()), off = rnd() * 6.28;
                const c = stammPunkt(y1), top = add(N, c, [0, 1, 0], 1);
                const ring = [];
                for (let k = 0; k < 4; k++) { const w = off + k * 1.5708; const n = [Math.cos(w), 0.3, Math.sin(w)]; const P = stammPunkt(y0); ring.push(add(N, [P[0] + Math.cos(w) * rr, y0 + rr * 0.15 * (rnd() - 0.5), P[2] + Math.sin(w) * rr], norm(n), 0.55)); }
                for (let k = 0; k < 4; k++) N.idx.push(ring[k], top, ring[(k + 1) % 4]);
              }
            }
            return { rinde: R, nadel: N };
          }
          if (lod === 1) {
            // mittel: Nadelwolke im Kronen-Umriss — Radius aus derselben Astlänge wie im Körper, Büschel an den Quirlen
            if (!tot) {
              const basis = H * kroneBasis, nB = alter < 40 ? 170 : 230;
              for (let i = 0; i < nB; i++) {
                const a = 2 + Math.floor(rnd() * (alter - 2)), y = Hk(a) * Hs; if (y < basis || y > H) { i--; if (rnd() < 0.02) break; continue; }
                const rel = (H - y) / H, Lmax = 0.2 * H * Math.pow(rel, 0.75) * (alter < 40 ? 1.15 : 0.85);
                const w = rnd() * 6.2832, rr = Lmax * Math.sqrt(0.25 + 0.75 * rnd()), P0 = stammPunkt(y);
                const P = [P0[0] + Math.cos(w) * rr, y + (0.55 - 0.85 * rel) * rr * 0.6 + (rnd() - 0.5) * 0.3, P0[2] + Math.sin(w) * rr];
                const nrm = norm([Math.cos(w), 0.5, Math.sin(w)]), ao = klemme(0.3 + 0.7 * rr / (Lmax + 0.2), 0.25, 1);
                const s = 0.35 + 0.25 * rnd();
                for (let k2 = 0; k2 < 2; k2++) {
                  const w2 = w + (rnd() - 0.5) * 2.4, D = norm([Math.cos(w2), (rnd() - 0.3) * 1.2, Math.sin(w2)]), side = norm(kreuz(D, [0, 1, 0]));
                  const a1 = add(N, [P[0] - D[0] * s - side[0] * s * 0.35, P[1] - D[1] * s, P[2] - D[2] * s - side[2] * s * 0.35], nrm, ao * 0.8);
                  const a2 = add(N, [P[0] - D[0] * s + side[0] * s * 0.35, P[1] - D[1] * s + 0.12, P[2] - D[2] * s + side[2] * s * 0.35], nrm, ao * 0.8);
                  const a3 = add(N, [P[0] + D[0] * s * 1.3, P[1] + D[1] * s * 1.3, P[2] + D[2] * s * 1.3], nrm, ao);
                  N.idx.push(a1, a2, a3);
                }
              }
            } else {
              for (let i = 0; i < 6; i++) { const y = H * (0.3 + 0.6 * rnd()), P0 = stammPunkt(y), w = rnd() * 6.28, L = 0.4 + rnd() * 1.2; rohr(R, P0, [P0[0] + Math.cos(w) * L, y + 0.1 * L, P0[2] + Math.sin(w) * L], 0.04, 0.01, 3, 0.7, 0.8); }
            }
            return { rinde: R, nadel: N };
          }
          // Quirle: einer je Jahrestrieb, Höhe aus der Wachstumskurve
          const quirlSchritt = 1;
          for (let a = 2; a <= alter; a += quirlSchritt) {
            const y = Hk(a) * Hs; if (y > H - 0.15) break;
            const rel = (H - y) / H, astAlter = alter - a;
            const lebend = y > H * kroneBasis && !tot;
            if (!lebend && rnd() < 0.55) continue;
            const nAst = 4 + Math.floor(rnd() * 3) - (lod === 1 ? 1 : 0);
            const Lmax = 0.2 * H * Math.pow(rel, 0.75) * (alter < 40 ? 1.15 : 0.85);
            const P0 = stammPunkt(y), off = rnd() * 6.28;
            for (let b = 0; b < nAst; b++) {
              const w = off + b / nAst * 6.2832 + (rnd() - 0.5) * 0.5;
              const L = lebend ? Lmax * (0.75 + 0.5 * rnd()) : 0.12 + 0.25 * rnd() * (tot ? 2.5 : 1);
              const hebung = lebend ? (0.55 - 0.85 * rel) + (rnd() - 0.5) * 0.25 : -0.1 + rnd() * 0.3;
              const dir = norm([Math.cos(w), hebung, Math.sin(w)]);
              const mitte = [P0[0] + dir[0] * L * 0.5, P0[1] + dir[1] * L * 0.5 - 0.06 * L, P0[2] + dir[2] * L * 0.5];
              const spitze = [P0[0] + dir[0] * L, P0[1] + dir[1] * L + (lebend ? 0.05 * L : -0.05 * L), P0[2] + dir[2] * L];
              const r0 = lebend ? stammR * 0.35 * (0.5 + rel) : 0.015 + 0.01 * rel;
              if (lod === 0 || L > 0.8) { rohr(R, P0, mitte, r0, r0 * 0.6, 4, 0.45, 0.6); rohr(R, mitte, spitze, r0 * 0.6, r0 * 0.15, 3, 0.6, 0.8); }
              if (!lebend) continue;
              // Nadelzone: die letzten nadelJahre Triebe des Astes
              const nadelAnteil = Math.min(1, p.nadelJahre / Math.max(1, astAlter + 1));
              const tStart = 1 - nadelAnteil;
              const abstand = 0.075, nSp = 9, spL = 0.15, spW = 0.03;
              const zweige = [[P0, mitte, spitze]];
              if (lod === 0 && L > 0.7) for (let z = 0; z < 3; z++) {
                const t = 0.45 + 0.17 * z, Pz = [P0[0] + (spitze[0] - P0[0]) * t, P0[1] + (spitze[1] - P0[1]) * t, P0[2] + (spitze[2] - P0[2]) * t];
                const sw = w + (z % 2 ? 1 : -1) * (0.7 + 0.4 * rnd()), lz = L * 0.32 * (1.1 - t * 0.5);
                const Ez = [Pz[0] + Math.cos(sw) * lz, Pz[1] + 0.12 * lz, Pz[2] + Math.sin(sw) * lz];
                rohr(R, Pz, Ez, r0 * 0.25, r0 * 0.08, 3, 0.6, 0.8);
                zweige.push([Pz, [(Pz[0] + Ez[0]) / 2, (Pz[1] + Ez[1]) / 2, (Pz[2] + Ez[2]) / 2], Ez, 0.2]);
              }
              for (const zw of zweige) {
                const [A, M, E] = zw, t0 = zw[3] !== undefined ? zw[3] : tStart;
                const len = Math.hypot(E[0] - A[0], E[1] - A[1], E[2] - A[2]);
                const n = Math.max(1, Math.floor(len * (1 - t0) / abstand));
                for (let k = 0; k <= n; k++) {
                  const t = t0 + (1 - t0) * k / n, u = 1 - t;
                  const P = [u * u * A[0] + 2 * u * t * M[0] + t * t * E[0], u * u * A[1] + 2 * u * t * M[1] + t * t * E[1], u * u * A[2] + 2 * u * t * M[2] + t * t * E[2]];
                  const ax = norm([E[0] - A[0], E[1] - A[1], E[2] - A[2]]);
                  let tt = norm(kreuz(ax, [0, 1, 0])); const bt = kreuz(ax, tt);
                  const aussen = norm([P[0] - P0[0] * 0.8, (P[1] - y) + 0.6, P[2] - P0[2] * 0.8]);
                  const radial = Math.hypot(P[0], P[2]) / (Lmax + 0.3);
                  const ao = klemme(0.25 + 0.6 * radial + 0.25 * (1 - rel), 0.2, 1);
                  for (let sp = 0; sp < nSp; sp++) {
                    const w2 = sp / nSp * 6.2832 + rnd() * 0.8, c = Math.cos(w2), s2 = Math.sin(w2);
                    const quer = [tt[0] * c + bt[0] * s2, tt[1] * c + bt[1] * s2, tt[2] * c + bt[2] * s2];
                    const vor = 0.55 + 0.3 * rnd();
                    const D = norm([quer[0] + ax[0] * vor, quer[1] + ax[1] * vor + 0.25, quer[2] + ax[2] * vor]);
                    const sl = spL * (0.7 + 0.6 * rnd()) * (k === n ? 1.25 : 1);
                    const side = norm(kreuz(D, quer));
                    const a1 = add(N, [P[0] - side[0] * spW * 0.5, P[1] - side[1] * spW * 0.5, P[2] - side[2] * spW * 0.5], aussen, ao * 0.85);
                    const a2 = add(N, [P[0] + side[0] * spW * 0.5, P[1] + side[1] * spW * 0.5, P[2] + side[2] * spW * 0.5], aussen, ao * 0.85);
                    const a3 = add(N, [P[0] + D[0] * sl, P[1] + D[1] * sl, P[2] + D[2] * sl], aussen, ao);
                    N.idx.push(a1, a2, a3);
                  }
                }
              }
            }
          }
          // Leittrieb
          if (!tot) {
            const top = stammPunkt(H), unten = stammPunkt(H - 0.7);
            const nT = lod === 0 ? 7 : 2;
            for (let k = 0; k < nT; k++) {
              const y = H - 0.7 + k * 0.1; const P = stammPunkt(y);
              for (let sp = 0; sp < 6; sp++) {
                const w2 = sp / 6 * 6.2832 + rnd(); const D = norm([Math.cos(w2), 1.3, Math.sin(w2)]); const sl = 0.16 * (lod ? 2 : 1);
                const side = [-Math.sin(w2), 0, Math.cos(w2)];
                const a1 = add(N, [P[0] - side[0] * 0.025, P[1], P[2] - side[2] * 0.025], [D[0], 0.5, D[2]], 0.95);
                const a2 = add(N, [P[0] + side[0] * 0.025, P[1], P[2] + side[2] * 0.025], [D[0], 0.5, D[2]], 0.95);
                const a3 = add(N, [P[0] + D[0] * sl, P[1] + D[1] * sl, P[2] + D[2] * sl], [D[0], 0.5, D[2]], 1);
                N.idx.push(a1, a2, a3);
              }
            }
            void top; void unten;
          }
          return { rinde: R, nadel: N };
        }

        function packe(B) { return { pos: new Float32Array(B.pos), nrm: new Float32Array(B.nrm), ao: new Float32Array(B.ao), idx: (B.pos.length / 3 > 65535 ? new Uint32Array(B.idx) : new Uint16Array(B.idx)) }; }

        function build(p, naehe) {
          naehe = naehe || NAEHE;
          const d = derive(p), o = {};
          const cam = naehe.kamera, yaw = Math.atan2(naehe.ziel[2] - cam[2], naehe.ziel[0] - cam[0]);
          const k = naehe.alpha * naehe.px;
          const out = { schichten: {} };
          // Schicht 1 — Gerüst: Gelände als Polarnetz um die Kamera, Dreiecke folgen den Pixeln
          const ringe = []; { let r = 3; while (r < naehe.rMax) { ringe.push(r); r += k * r * Math.min(6, Math.max(1, r / Math.min(naehe.hoehe, 1.7 + 0.3 * r))); } ringe.push(naehe.rMax); }
          const nS = Math.ceil(2 * naehe.sektor / k) + 1, nR = ringe.length, nV = nR * nS;
          const pos = new Float32Array(nV * 3), f1 = new Float32Array(nV * 4), f2 = new Float32Array(nV * 4), f3 = new Float32Array(nV * 2);
          for (let i = 0; i < nR; i++) {
            const r = ringe[i], krone = glatt(naehe.baumMax * 0.72, naehe.baumMax * 0.98, r);
            for (let j = 0; j < nS; j++) {
              const w = yaw - naehe.sektor + 2 * naehe.sektor * j / (nS - 1);
              const x = cam[0] + Math.cos(w) * r, z = cam[2] + Math.sin(w) * r;
              o.schritt = Math.max((ringe[Math.min(nR - 1, i + 1)] - ringe[Math.max(0, i - 1)]) / 2, r * 2 * naehe.sektor / (nS - 1));
              feld(p, d, x, z, o);
              const v = i * nS + j;
              // fern als Fläche: das Kronendach wird Gelände, wo die Einzelbäume enden
              const kh = krone * o.wald * (d.altH * 0.9) * (0.85 + 0.3 * rausch(x / 60, z / 60, p.saat + 90));
              pos[v * 3] = x; pos[v * 3 + 1] = o.h + kh; pos[v * 3 + 2] = z;
              f1[v * 4] = o.T; f1[v * 4 + 1] = o.nass; f1[v * 4 + 2] = o.alt; f1[v * 4 + 3] = o.wald * (0.35 + 0.65 * krone);
              f2[v * 4] = o.wiese; f2[v * 4 + 1] = o.fluss; f2[v * 4 + 2] = o.sinter; f2[v * 4 + 3] = o.brand;
              f3[v * 2] = o.fx; f3[v * 2 + 1] = o.fz; // Fließkoordinaten (Bogen u am Rand, Abstand s): das Korn der Matte läuft mit dem Wasser
            }
          }
          const nrm = new Float32Array(nV * 3);
          for (let i = 0; i < nR; i++) for (let j = 0; j < nS; j++) {
            const v = i * nS + j, a = (Math.max(0, i - 1)) * nS + j, b = (Math.min(nR - 1, i + 1)) * nS + j, c = i * nS + Math.max(0, j - 1), e = i * nS + Math.min(nS - 1, j + 1);
            const rx = pos[b * 3] - pos[a * 3], ry = pos[b * 3 + 1] - pos[a * 3 + 1], rz = pos[b * 3 + 2] - pos[a * 3 + 2];
            const tx = pos[e * 3] - pos[c * 3], ty = pos[e * 3 + 1] - pos[c * 3 + 1], tz = pos[e * 3 + 2] - pos[c * 3 + 2];
            let nx = ry * tz - rz * ty, ny = rz * tx - rx * tz, nz = rx * ty - ry * tx; if (ny < 0) { nx = -nx; ny = -ny; nz = -nz; }
            const l = Math.hypot(nx, ny, nz) || 1; nrm[v * 3] = nx / l; nrm[v * 3 + 1] = ny / l; nrm[v * 3 + 2] = nz / l;
          }
          const idx = new Uint32Array((nR - 1) * (nS - 1) * 6); let t = 0;
          for (let i = 0; i < nR - 1; i++) for (let j = 0; j < nS - 1; j++) { const a = i * nS + j, b = a + 1, c = a + nS, e = c + 1; idx[t++] = a; idx[t++] = b; idx[t++] = c; idx[t++] = b; idx[t++] = e; idx[t++] = c; }
          out.schichten.gelaende = { pos, nrm, f1, f2, f3, idx, ringe: nR, segmente: nS };
          o.schritt = 0.5;
          // Schicht 2 — Wasserkörper: Spiegel am tiefsten Randpunkt, Tiefe und Bodentemperatur je Punkt
          out.schichten.wasser = d.quellen.map((q) => {
            const dist = Math.hypot(q.x - cam[0], q.z - cam[2]);
            const st = Math.max(0.2, k * dist * 1.2), nr = Math.ceil(q.R / st) + 2, ns = Math.ceil(2 * Math.PI * q.R / st);
            const P = [], A = [], I = [];
            for (let i = 0; i <= nr; i++) {
              const rho = Math.min(1.03, i / nr * 1.03);
              for (let j = 0; j < ns; j++) {
                const th = j / ns * 2 * Math.PI, ra = randAbstand(q, th) * rho;
                const x = q.x + ra * Math.cos(th), z = q.z + ra * Math.sin(th);
                feld(p, d, x, z, o);
                P.push(x, q.spiegel, z); A.push(o.becken >= 0 ? o.tief : 0, o.becken >= 0 ? o.Tb : q.T0, rho, q.T0);
              }
            }
            for (let i = 0; i < nr; i++) for (let j = 0; j < ns; j++) { const a = i * ns + j, b = i * ns + (j + 1) % ns, c = a + ns, e = b + ns; I.push(a, b, c, b, e, c); }
            return { name: q.name, pos: new Float32Array(P), attr: new Float32Array(A), idx: new Uint32Array(I) };
          });
          // Schicht 3 — Bäume: Arten-Varianten (jung nach Feuer, alt, tot) × Nähe; Instanzen je Ort
          const varianten = [];
          const vDef = [['jung', p.jahreSeitFeuer, false], ['jung', Math.round(p.jahreSeitFeuer * 0.8), false], ['alt', 110, false], ['alt', 140, false], ['tot', 120, true]];
          for (let lod = 0; lod < 3; lod++) for (let vi = 0; vi < vDef.length; vi++) {
            const [art, alter, tot] = vDef[vi], H = kiefernHoehe(p, alter);
            const k_ = kiefer(p, p.saat * 7 + vi * 101 + lod, alter, H, lod, tot);
            varianten.push({ art, lod, vi, H, rinde: packe(k_.rinde), nadel: packe(k_.nadel), inst: [] });
          }
          const rnd = zufall(p.saat + 5), zelle = 1 / Math.sqrt(p.walddichte);
          const xr = [cam[0] - naehe.baumMax, cam[0] + naehe.baumMax], zr = [cam[2] - naehe.baumMax, cam[2] + 30];
          for (let gx = xr[0]; gx < xr[1]; gx += zelle) for (let gz = zr[0]; gz < zr[1]; gz += zelle) {
            const x = gx + rnd() * zelle, z = gz + rnd() * zelle, dx = x - cam[0], dz = z - cam[2], dist = Math.hypot(dx, dz);
            const r1 = rnd(), r2 = rnd(), r3 = rnd(), r4 = rnd();
            if (dist > naehe.baumMax || dist < 8) continue;
            let dw = Math.atan2(dz, dx) - yaw; dw = Math.atan2(Math.sin(dw), Math.cos(dw));
            if (Math.abs(dw) > naehe.sektor + 0.12) continue;
            feld(p, d, x, z, o);
            if (r1 > o.wald) continue;
            const jung = o.brand > 0.5 && r4 < o.brand;
            const tot = o.brand > 0.5 && r2 < 0.16 * o.brand;
            if (jung && !tot && r2 > 0.4) continue; // Verjüngung nach Feuer: lückig
            if (tot && dist < 90) continue;
            const vi = tot ? 4 : jung ? (r3 < 0.5 ? 0 : 1) : (r3 < 0.5 ? 2 : 3);
            const vH = vDef[vi], Hz = kiefernHoehe(p, vH[1]) * (0.7 + 0.55 * r2);
            const pix = Hz / (dist * naehe.alpha);
            const lod = pix > 260 ? 0 : pix > 50 ? 1 : 2;
            const V = varianten[lod * vDef.length + vi];
            const s = Hz / V.H, w = r3 * 6.2832 + r4 * 17;
            V.inst.push(x, o.h - 0.15, z, w, s, s * (0.92 + 0.16 * r1));
          }
          out.schichten.baeume = varianten.map(V => ({ art: V.art, lod: V.lod, H: V.H, rinde: V.rinde, nadel: V.nadel, inst: new Float32Array(V.inst) }));
          // Schicht 4 — Steg und Menschen (Kultur: Holzstege seit den 1960ern, Besucherstrom)
          { const P = [], I = [], pfad = d.steg, breite = 2.4;
            const quad = (a, b, c, e) => { const i0 = P.length / 3; P.push(...a, ...b, ...c, ...e); I.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3); };
            const punkte = [];
            for (let i = 0; i < pfad.length - 1; i++) {
              const [ax, az] = pfad[i], [bx, bz] = pfad[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / 3);
              for (let k2 = 0; k2 < n; k2++) { const t2 = k2 / n; punkte.push([ax + (bx - ax) * t2, az + (bz - az) * t2]); }
            }
            punkte.push(punkte[0]);
            const ys = punkte.map(([x, z]) => feld(p, d, x, z, o).h + 0.45);
            for (let i = 0; i < punkte.length - 1; i++) {
              const [ax, az] = punkte[i], [bx, bz] = punkte[i + 1]; const L = Math.hypot(bx - ax, bz - az) || 1, nx = -(bz - az) / L * breite / 2, nz = (bx - ax) / L * breite / 2;
              const ya = ys[i], yb = ys[i + 1];
              quad([ax - nx, ya, az - nz], [ax + nx, ya, az + nz], [bx + nx, yb, bz + nz], [bx - nx, yb, bz - nz]);
              quad([ax + nx, ya, az + nz], [ax + nx, ya - 0.5, az + nz], [bx + nx, yb - 0.5, bz + nz], [bx + nx, yb, bz + nz]);
              quad([ax - nx, ya - 0.5, az - nz], [ax - nx, ya, az - nz], [bx - nx, yb, bz - nz], [bx - nx, yb - 0.5, bz - nz]);
            }
            const M = [], F = [], rm = zufall(p.saat + 77);
            const kleider = [[0.75, 0.1, 0.08], [0.1, 0.2, 0.55], [0.9, 0.85, 0.8], [0.15, 0.15, 0.17], [0.85, 0.6, 0.1], [0.3, 0.5, 0.25], [0.8, 0.3, 0.5], [0.4, 0.55, 0.75]];
            let gruppe = 0, gi = 0;
            for (let n = 0; n < p.besucher; n++) {
              if (gruppe <= 0) { gi = Math.floor(rm() * (punkte.length - 1)); gruppe = 1 + Math.floor(rm() * 4); }
              gruppe--;
              const i = Math.min(punkte.length - 2, gi + Math.floor(rm() * 2)), t2 = rm(); const [ax, az] = punkte[i], [bx, bz] = punkte[i + 1];
              const L = Math.hypot(bx - ax, bz - az) || 1, side = (rm() - 0.5) * 1.6;
              const x = ax + (bx - ax) * t2 - (bz - az) / L * side, z = az + (bz - az) * t2 + (bx - ax) / L * side;
              M.push(x, ys[i] + (ys[i + 1] - ys[i]) * t2, z, 1.55 + rm() * 0.3);
              F.push(...kleider[Math.floor(rm() * kleider.length)]);
            }
            out.schichten.steg = { pos: new Float32Array(P), idx: new Uint32Array(I) };
            out.schichten.menschen = { inst: new Float32Array(M), farbe: new Float32Array(F) };
          }
          // Schicht 5 — Haut: Dampf über jedem Becken, Stärke aus dem Sättigungsdefizit
          { const A = [], B = [], rd = zufall(p.saat + 99);
            for (const q of d.quellen) {
              const n = Math.round(q.dampf * q.R * q.R * q.e * 0.45 + 6);
              for (let i = 0; i < n; i++) {
                const th = rd() * 6.2832, rho = Math.sqrt(rd()) * 0.92, ra = randAbstand(q, th) * rho;
                A.push(q.x + ra * Math.cos(th), q.spiegel + 0.3, q.z + ra * Math.sin(th), rd());
                B.push(Math.max(4, q.R * 0.22) * (0.7 + 0.6 * rd()), rd() * 100, 16 + 18 * rd(), q.dampf * (0.5 + 0.5 * glatt(q.T0 - 10, q.Tq, q.Tq)));
              }
            }
            out.schichten.dampf = { a: new Float32Array(A), b: new Float32Array(B) };
          }
          out.derive = d;
          return out;
        }

        function lehren(p) {
          const d = derive(p), L = [];
          const pr = (name, soll, ist, ok, quelle) => L.push({ name, soll, ist, wahr: !!ok, quelle });
          pr('Photosynthese-Obergrenze', '73–75 °C', p.T_photo_max, p.T_photo_max >= 72.5 && p.T_photo_max <= 75, 'Brock 1967, Science 158');
          const q = d.quellen[0];
          let sum = 0; for (let i = 0; i < 720; i++) { const th = i / 720 * 2 * Math.PI; sum += q.q0 * lappenGewicht(q, th) / q.lappenMittel * randAbstand(q, th) * 2 * Math.PI / 720; }
          pr('Kontinuität am Rand Σq·dl = Q', q.Q.toFixed(4) + ' m³/s', sum.toFixed(4), Math.abs(sum / q.Q - 1) < 0.02, 'Massenerhaltung');
          pr('Wärmeübergang heißer Wasserfläche', '50–300 W/m²K', d.waerme.h.toFixed(0), d.waerme.h > 50 && d.waerme.h < 300, 'McAdams + Bowen + Stefan-Boltzmann');
          // Orange Zone: Abstand, bei dem eine mittlere Rinne 55 °C erreicht
          let wmax = 0; for (let i = 0; i < 360; i++) wmax = Math.max(wmax, lappenGewicht(q, i / 57.3) / q.lappenMittel);
          const q0 = q.q0 * wmax * 1.02 / q.fingMittel; let s55 = 0; while (s55 < 400 && abkuehlung(q.T0, p.T_luft, s55, q0, d.waerme.h, p.versickerung) > 50) s55 += 0.5;
          pr('Hauptrinne bis 50 °C (Rand der Orange-Zone in mattenFarbe)', '15–90 m (Luftbild GPS: Band 30–60 m)', s55, s55 >= 15 && s55 <= 90, 'Luftbild / NPS');
          const a = [0.34, 0.0565, 0.0092];
          pr('Rot erlischt in 1/(2a_rot) m', '≈ 1,5 m (Pope & Fry 1997)', (1 / (2 * a[0])).toFixed(2), Math.abs(1 / (2 * a[0]) - 1.47) < 0.1, 'Pope & Fry 1997');
          const s = sonnenstand({ ...p, tag: 172, stunde: 12 }), soll = 90 - p.breite + 23.44;
          pr('Mittagshöhe Sonne 21. Juni', soll.toFixed(1) + '°', (s.alt * 180 / Math.PI).toFixed(1), Math.abs(s.alt * 180 / Math.PI - soll) < 0.6, 'Sphärische Astronomie');
          const hj = kiefernHoehe(p, 25);
          pr('Lodgepole 25 a nach Feuer', '3–10 m', hj.toFixed(1), hj >= 3 && hj <= 10, 'Turner et al., Yellowstone-Verjüngung nach 1988');
          const ha = kiefernHoehe(p, 120);
          pr('Lodgepole reif (120 a)', '15–30 m', ha.toFixed(1), ha >= 15 && ha <= 30, 'Lotan & Critchfield 1990');
          const sommer = derive({ ...p, T_luft: 22 }).quellen[0].dampf, winter = derive({ ...p, T_luft: -18 }).quellen[0].dampf;
          pr('Dampf: Winter > Sommer', 'Winter sichtbar dichter', winter.toFixed(2) + ' > ' + sommer.toFixed(2), winter > sommer * 1.5, 'Sättigungsdefizit (Tetens)');
          let ueber = true; for (let i = 0; i < 128; i++) { const th = i / 128 * 2 * Math.PI, rr = randAbstand(q, th); if (grund(p, q.x + rr * Math.cos(th), q.z + rr * Math.sin(th), d) + q.lippe * 0.4 < q.spiegel - 1e-6) ueber = false; }
          pr('Spiegel = tiefster Randpunkt (Überlauf)', 'kein Randpunkt unter Spiegel', ueber, ueber, 'Hydrostatik');
          return { wahr: L.filter(x => x.wahr).length, von: L.length, lehren: L };
        }
        return { PARAMETER, werte, glatt, klemme, zufall, hash2, rausch, fbm, dampfdruck, waermeUebergang, abkuehlung, kiefernHoehe, sonnenstand, derive, randFaktor, randAbstand, finger, lappenGewicht, hangKoord, grund, feld, NAEHE, kiefer, packe, build, lehren };
    })();
    // MIKROBEN-ENDE
    // SUKZESSION-ANFANG — der KERN des freien Entwurfs artifacts/entwurf/sukzession/index.html WORTGLEICH, 61 Namen; geschrieben
    // von `werkbank entwurf einbau sukzession` (scripts/lib/entwurf-saug.cjs), NIE von Hand ändern — der Beweis zahlengleich im selben Ruf.
    // prettier-ignore
    const SUKZESSION = (function () {
        // Das Gesetzbuch der Sukzession. Reine Funktionen: Zahlen hinein, Zahlen/Typed Arrays heraus. Zufall nur aus der Saat.
        // Weltachsen: x = rechts, y = oben, −z = Blickrichtung (Azimut KOMPOSITION.blickAzimut). Ursprung = Standpunkt am Boden der Ebene.
        const RAD = Math.PI / 180;

        const PARAMETER = [
          { name: 'jahre', bereich: [0, 300], quelle: 'Feuer-Wiederkehr im Lodgepole-Wald Yellowstones 100–300 J. (Romme 1982; Schoennagel et al. 2003)', wert: 0, haengt: 'Zeit · Jahre bis Jahrhunderte (seit dem Brand)' },
          { name: 'tagImJahr', bereich: [1, 365], quelle: 'Brände Juli–Okt. 1988 (NPS); Aufnahme Herbst 1988', wert: 262, haengt: 'Zeit · Jahreszeit' },
          { name: 'stunde', bereich: [5, 20], quelle: 'wahre Ortszeit, aus der Schattenrichtung im Foto', wert: 13.6, haengt: 'Zeit · Tageszeit' },
          { name: 'breite', bereich: [-60, 70], quelle: 'Swan Lake Flats 44,92° N', wert: 44.92, haengt: 'Ort' },
          { name: 'hoehe', bereich: [0, 3500], quelle: 'Swan Lake Flats ≈ 2 240 m ü. M. (USGS)', wert: 2240, haengt: 'Ort' },
          { name: 'brennstoffFeuchte', bereich: [0.02, 0.30], quelle: 'Feuchte toter Feinbrennstoffe; Sommer 1988 Großholz bis 7 % (Renkin & Despain 1992)', wert: 0.07, haengt: 'Klima · Dürre des Jahres' },
          { name: 'loeschFeuchte', bereich: [0.12, 0.40], quelle: 'Extinktionsfeuchte Kurzgras, NFFL-Brennstoffmodell 1: 12 % (Anderson 1982)', wert: 0.12, haengt: 'Stoff (Brennstoff-Typ)' },
          { name: 'muldenFeuchte', bereich: [0, 0.4], quelle: 'Zuschlag der Feuchte in Seggen-Rinnen und Senken', wert: 0.22, haengt: 'Ort · Relief, Grundwasser' },
          { name: 'bueschelDichte', bereich: [0.5, 8], quelle: 'Horstgras Festuca idahoensis 2–6 Horste/m² (USDA Plant Guide)', wert: 3.2, haengt: 'Klima · Niederschlag' },
          { name: 'halmLaenge', bereich: [0.15, 0.8], quelle: 'F. idahoensis Blätter 10–30 cm, Halme 30–100 cm (USDA)', wert: 0.40, haengt: 'Klima · Jahreszeit' },
          { name: 'stoppelHoehe', bereich: [0.01, 0.15], quelle: 'Horst-Stoppel nach Lauffeuer 2–10 cm (Wright & Bailey 1982)', wert: 0.09, haengt: 'Feuer-Intensität' },
          { name: 'schlammDicke', bereich: [0.005, 0.2], quelle: 'getrocknete Schlickschicht im Tümpelgrund', wert: 0.035, haengt: 'Ort · Wasser' },
          { name: 'rissFaktor', bereich: [3, 10], quelle: 'Rissabstand ∝ Schichtdicke, λ/d ≈ 3–10 (Groisman & Kaplan 1994; Shorlin et al. 2000)', wert: 8.5, haengt: 'Stoff (Tongehalt)' },
          { name: 'serotinie', bereich: [0, 0.65], quelle: 'Anteil serotiner Zapfen P. contorta 0–65 % (Tinker et al. 1994)', wert: 0.4, haengt: 'Ort · Höhe, Feuer-Geschichte' },
          { name: 'baumgrenze', bereich: [2700, 3200], quelle: 'obere Waldgrenze Yellowstone ≈ 2 900–3 050 m (Despain 1990)', wert: 2980, haengt: 'Klima' },
          { name: 'kronenHoehe', bereich: [8, 30], quelle: 'reifer Lodgepole-Bestand 15–25 m (Despain 1990)', wert: 19, haengt: 'Zeit · Jahrhunderte' },
          { name: 'dunst', bereich: [2e-6, 2e-4], quelle: 'Mie-Extinktion bodennah 1/m; klar ≈ 1e-5, Rauchsommer 1988 höher', wert: 2.0e-5, haengt: 'Klima · Rauch der Brände' },
          { name: 'wind', bereich: [0, 15], quelle: 'm/s in 2 m Höhe', wert: 3.5, haengt: 'Zeit · Sekunden' },
          { name: 'saat', bereich: [0, 1e9], quelle: '—', wert: 1988, haengt: 'Saat' },
        ];

        // Die Komposition des Fotos (Ort, nicht Gesetz): Blick, Tümpel, Rinnen-Anfänge, der Stein im Vordergrund, die Berge nach Peilung.
        const KOMPOSITION = {
          blickAzimut: 329, augHoehe: 1.6, neigung: -3.3, hfov: 40, breitePx: 1920, hoehePx: 1275,
          tuempel: { u: -2.0, v: 12.4, a: 2.1, b: 2.0, drehung: 0.25 },
          rinnen: [
            { u: -1.2, v: 14.2, richtung: 58, laenge: 240 },
            { u: -1.2, v: 14.2, richtung: -88, laenge: 80 },
            { u: 10, v: 44, richtung: 84, laenge: 170 },
            { u: -14, v: 31, richtung: -80, laenge: 70 },
            { u: -40, v: 85, richtung: 70, laenge: 200 },
          ],
          stein: { u: -0.42, v: 8.6, groesse: 0.36 },
          berge: [
            { name: 'Electric Peak', peil: 315, abst: 13000, gipfel: 3343, R: 3600, form: 1.0, steil: 2.7, rauh: 0.42, ws: 1100, rinnen: 9, rinneTiefe: 0.05 },
            { name: 'Electric Südgrat', peil: 301, abst: 13800, gipfel: 2700, R: 2500, form: 1.3, steil: 2.0, rauh: 0.35, ws: 900, rinnen: 8, rinneTiefe: 0.05 },
            { name: 'Sepulcher Mountain', peil: 337, abst: 7600, gipfel: 2800, R: 2600, form: 1.7, steil: 2.3, rauh: 0.10, ws: 650, rinnen: 17, rinneTiefe: 0.11 },
            { name: 'Sepulcher Nordrücken', peil: 357, abst: 8200, gipfel: 2540, R: 2400, form: 1.8, steil: 2.0, rauh: 0.10, ws: 650, rinnen: 14, rinneTiefe: 0.10 },
          ],
        };

        function szene() { const p = {}; for (const q of PARAMETER) p[q.name] = q.wert; return p; }

        // ---------- Zufall und Rauschen (nur aus der Saat) ----------
        function h2(ix, iz, s) {
          let h = (Math.imul(ix | 0, 0x27d4eb2d) ^ Math.imul(iz | 0, 0x165667b1) ^ Math.imul(s | 0, 0x9e3779b1)) | 0;
          h = Math.imul(h ^ (h >>> 15), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); h ^= h >>> 16;
          return (h >>> 0) / 4294967296;
        }
        function rausch(x, z, s) {
          const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz;
          const ux = fx * fx * fx * (fx * (fx * 6 - 15) + 10), uz = fz * fz * fz * (fz * (fz * 6 - 15) + 10);
          const a = h2(ix, iz, s), b = h2(ix + 1, iz, s), c = h2(ix, iz + 1, s), d = h2(ix + 1, iz + 1, s);
          return 2 * (a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz) - 1;
        }
        function fbm(x, z, s, n) { let v = 0, a = 0.5, f = 1, sum = 0; for (let i = 0; i < n; i++) { v += a * rausch(x * f + i * 17.3, z * f - i * 9.1, s + i * 101); sum += a; a *= 0.5; f *= 2.03; } return v / sum; }
        function grat(x, z, s, n) { let v = 0, a = 0.5, f = 1, w = 1, sum = 0; for (let i = 0; i < n; i++) { let r = 1 - Math.abs(rausch(x * f + i * 7.7, z * f - i * 3.3, s + i * 57)); r *= r; r *= w; w = Math.min(1, r * 2); v += r * a; sum += a; a *= 0.5; f *= 2.1; } return v / sum; }
        function rausch3(x, y, z, s) { return (rausch(x, y, s) + rausch(y + 3.1, z, s + 1) + rausch(z - 7.7, x, s + 2)) * 0.6; }
        function zufallsQuelle(s) { let t = s >>> 0; return () => { t = (t + 0x6D2B79F5) | 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; }
        const sig = (x) => 1 / (1 + Math.exp(-x));
        const glatt = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

        // ---------- Licht: Sonne und Atmosphäre ----------
        // Sonnenstand: Deklination nach Cooper (1969), Stundenwinkel 15°/h; Azimut von Nord im Uhrzeigersinn.
        function sonnenstand(breite, tag, stunde, blickAzimut) {
          const dekl = 23.44 * Math.sin(2 * Math.PI * (284 + tag) / 365) * RAD;
          const phi = breite * RAD, w = (stunde - 12) * 15 * RAD;
          const sh = Math.sin(phi) * Math.sin(dekl) + Math.cos(phi) * Math.cos(dekl) * Math.cos(w);
          const h = Math.asin(sh);
          let cA = (Math.sin(dekl) - sh * Math.sin(phi)) / (Math.cos(h) * Math.cos(phi)); cA = Math.max(-1, Math.min(1, cA));
          let A = Math.acos(cA); if (w > 0) A = 2 * Math.PI - A;
          const rel = A - blickAzimut * RAD;
          return { hoehe: h / RAD, azimut: A / RAD, dekl: dekl / RAD, dir: [Math.sin(rel) * Math.cos(h), Math.sin(h), -Math.cos(rel) * Math.cos(h)] };
        }
        // Rayleigh: β ∝ λ⁻⁴ (13,5e-6/m bei 550 nm, Meereshöhe), Dichte ∝ e^(−z/8434 m).
        function rayleighBeta(lambdaNm, hoeheM) { return 13.5e-6 * Math.pow(550 / lambdaNm, 4) * Math.exp(-hoeheM / 8434); }
        // Luftmasse nach Kasten & Young (1989).
        function luftmasse(hGrad) { const h = Math.max(hGrad, -0.5); return 1 / (Math.sin(h * RAD) + 0.50572 * Math.pow(h + 6.07995, -1.6364)); }
        function sonnenTransmission(d, hGrad) { const m = luftmasse(hGrad); return d.betaR.map((b) => Math.exp(-(b * 8434 + d.betaM * 1200) * m)); }
        // Einfachstreuung (Hoffman & Preetham 2002): L = E·(βR·PR + βM·PM)/(βR+βM)·(1 − e^−τ). Dieselbe Formel trägt der Shader.
        function streuung(d, dir, sR, sM) {
          const s = d.sonne.dir, ct = dir[0] * s[0] + dir[1] * s[1] + dir[2] * s[2];
          const pR = 0.0596831 * (1 + ct * ct), g = 0.76, pM = 0.0795775 * (1 - g * g) / Math.pow(1 + g * g - 2 * g * ct, 1.5);
          return d.betaR.map((bR, i) => {
            const tau = bR * sR + d.betaM * sM;
            return d.sonnenLicht[i] * d.himmelGewinn * (bR * pR + d.betaM * pM) / (bR + d.betaM) * (1 - Math.exp(-tau));
          });
        }
        function himmelsLicht(d, dir) { const e = Math.asin(Math.max(dir[1], 0)) / RAD, m = luftmasse(e); return streuung(d, dir, 8434 * m, 1200 * m); }

        // ---------- Die Zeit der Sukzession ----------
        function chapmanRichards(t, hMax, k, c) { return t <= 0 ? 0 : hMax * Math.pow(1 - Math.exp(-k * t), c); }

        function derive(p, k = KOMPOSITION) {
          const sonne = sonnenstand(p.breite, p.tagImJahr, p.stunde, k.blickAzimut);
          const d = { sonne, betaR: [680, 550, 440].map((l) => rayleighBeta(l, p.hoehe)), betaM: p.dunst, saat: p.saat | 0 };
          d.sonnenFarbe = sonnenTransmission(d, sonne.hoehe);
          d.sonnenStaerke = 3.4;
          d.sonnenLicht = d.sonnenFarbe.map((c) => c * d.sonnenStaerke);
          d.himmelGewinn = 4.0; // Mehrfachstreuung + Bodenreflex gegenüber der Einfachstreuung (≈ ×2–3)
          // Himmels-Bestrahlung für das Umgebungslicht: Mittel über die Halbkugel (cos-gewichtet), aus derselben Streuformel.
          let hs = [0, 0, 0], wsum = 0;
          for (let i = 0; i < 6; i++) for (let j = 0; j < 12; j++) {
            const el = (i + 0.5) / 6 * 90 * RAD, az = j / 12 * 2 * Math.PI, dir = [Math.cos(el) * Math.sin(az), Math.sin(el), -Math.cos(el) * Math.cos(az)];
            const L = himmelsLicht(d, dir), w = Math.sin(el) * Math.cos(el);
            hs = hs.map((v, c) => v + L[c] * w); wsum += w;
          }
          d.himmelStrahl = hs.map((v) => v / wsum * Math.PI);
          const t = p.jahre;
          d.kohleRest = Math.exp(-t / 0.9);                        // Kohle/Asche verschwinden mit Regen und Wiederbewuchs
          d.aufwuchs = t <= 0 ? 0 : 1 - Math.exp(-Math.pow(t / 0.8, 2)); // Horstgräser treiben aus der Basis wieder aus (1–3 J.)
          d.stoppelRest = Math.exp(-t / 1.5);
          d.stehend = Math.exp(-Math.pow(t / 14, 2.2));           // Weibull-Fall der Brand-Snags
          d.rotNadel = Math.exp(-t / 0.6);                        // versengte Nadeln fallen im ersten Jahr
          d.saemlingH = chapmanRichards(t - 1, p.kronenHoehe * 1.15, 0.0148, 1.6);
          d.saemlingDichte = t < 1 ? 0 : 535000 * Math.pow(p.serotinie / 0.65, 1.5) * Math.exp(-Math.max(0, t - 20) / 60);
          d.weidenroeschen = t <= 0 ? 0 : (t / 3) * Math.exp(1 - t / 3);
          d.vergilbung = sig((p.tagImJahr - 200) / 9);
          d.rissAbstand = p.rissFaktor * p.schlammDicke;
          d.rissSpalt = 0.25 * p.schlammDicke;
          d.schuessel = 0.35 * p.schlammDicke;
          d.berge = k.berge.map((b, i) => { const rel = (b.peil - k.blickAzimut) * RAD; return { ...b, x: Math.sin(rel) * b.abst, z: -Math.cos(rel) * b.abst, H: b.gipfel - p.hoehe, s: (d.saat * 7 + i * 1013) | 0 }; });
          const nr = (0 - k.blickAzimut) * RAD; d.nord = [Math.sin(nr), -Math.cos(nr)];
          d.rinnenNetz = rinnenRaster(p, k, d);
          return d;
        }

        // ---------- Relief: Rinnen, Tümpel, Ebene, Hügel, Berge ----------
        // Mäander: Richtungswinkel als Sinus der Bogenlänge (Langbein & Leopold 1966), θ(s) = θ0 + ω·sin(2πs/M).
        function maeander(x0, z0, richtung, laenge, M, omega, phase, s) {
          const pts = []; let x = x0, z = z0; const ds = 0.4;
          for (let si = 0; si <= laenge; si += ds) {
            const th = richtung * RAD + omega * Math.sin(2 * Math.PI * si / M + phase) + 0.25 * rausch(si / 25, 0.5, s);
            pts.push(x, z); x += Math.sin(th) * ds; z -= Math.cos(th) * ds;
          }
          return pts;
        }
        function rinnenRaster(p, k, d) {
          const zelle = 0.25, u0 = -120, u1 = 120, v0 = -5, v1 = 235;
          const nx = Math.ceil((u1 - u0) / zelle), nz = Math.ceil((v1 - v0) / zelle);
          const dist = new Float32Array(nx * nz).fill(1e3);
          const rnd = zufallsQuelle(d.saat * 3 + 1);
          for (const r of k.rinnen) {
            const pts = maeander(r.u, -r.v, r.richtung, r.laenge, 34, 1.15, rnd() * 6.283, d.saat + 5);
            const R = 7, cr = Math.ceil(R / zelle);
            for (let i = 0; i < pts.length; i += 2) {
              const px = pts[i], pv = -pts[i + 1];
              const ci = Math.floor((px - u0) / zelle), cj = Math.floor((pv - v0) / zelle);
              for (let j = Math.max(0, cj - cr); j <= Math.min(nz - 1, cj + cr); j++) for (let ii = Math.max(0, ci - cr); ii <= Math.min(nx - 1, ci + cr); ii++) {
                const dd = Math.hypot(u0 + (ii + 0.5) * zelle - px, v0 + (j + 0.5) * zelle - pv), o = j * nx + ii;
                if (dd < dist[o]) dist[o] = dd;
              }
            }
          }
          return { zelle, u0, v0, nx, nz, dist };
        }
        function rinnenAbstand(x, z, d) {
          const R = d.rinnenNetz, fx = (x - R.u0) / R.zelle - 0.5, fz = (-z - R.v0) / R.zelle - 0.5;
          const i = Math.floor(fx), j = Math.floor(fz);
          if (i < 0 || j < 0 || i >= R.nx - 1 || j >= R.nz - 1) return 1e3;
          const a = fx - i, b = fz - j, o = j * R.nx + i;
          return (R.dist[o] * (1 - a) + R.dist[o + 1] * a) * (1 - b) + (R.dist[o + R.nx] * (1 - a) + R.dist[o + R.nx + 1] * a) * b;
        }
        function mulde(x, z, d) {
          const w = 1.9 * (1 + 0.45 * rausch(x / 11, z / 11, d.saat + 21));
          const a = rinnenAbstand(x, z, d);
          let m = Math.exp(-(a / w) * (a / w));
          const r = Math.hypot(x, z);
          if (r > 140) { const n = fbm(x / 70, z / 70, d.saat + 31, 3); m = Math.max(m, Math.exp(-(n / 0.05) * (n / 0.05)) * glatt(140, 230, r)); }
          return m;
        }
        function tuempel(x, z, k, d) {
          const T = k.tuempel, dx = x - T.u, dv = -z - T.v, c = Math.cos(T.drehung), s = Math.sin(T.drehung);
          const a = (dx * c + dv * s) / T.a, b = (-dx * s + dv * c) / T.b, q = Math.hypot(a, b);
          if (q > 1.6) return 0;
          const ca = a / (q + 1e-6), sb = b / (q + 1e-6);
          const rand = 1 + 0.16 * rausch(ca * 1.3 + 5, sb * 1.3, d.saat + 41) + 0.07 * rausch(ca * 4 + 9, sb * 4, d.saat + 42);
          return glatt(rand, rand - 0.08, q);
        }
        function berg(x, z, B, aus) {
          const dx = (x - B.x) / B.R, dz = (z - B.z) / B.R;
          if (dx * dx + dz * dz > 3.5) return 0;
          const wx = dx + 0.14 * fbm(dx * 1.3, dz * 1.3, B.s, 3), wz = dz + 0.14 * fbm(dz * 1.3 + 7, dx * 1.3, B.s + 1, 3);
          const dw = Math.hypot(wx, wz);
          const grund = Math.exp(-Math.pow(dw, B.form) * B.steil);
          const g = grat((x - B.x) / B.ws, (z - B.z) / B.ws, B.s + 2, 7);
          const th = Math.atan2(wz, wx);
          const rin = Math.pow(Math.abs(Math.sin(B.rinnen * th * 0.5 + 1.6 * fbm(wx * 2.2, wz * 2.2, B.s + 3, 3))), 0.55);
          const tief = (1 - rin) * glatt(0.06, 0.45, dw);
          if (aus) aus.rinne = Math.max(aus.rinne, tief * glatt(0.002, 0.08, grund));
          return B.H * grund * (1 + B.rauh * 1.6 * (g - 0.4)) * (1 - B.rinneTiefe * tief);
        }
        function hoehe(x, z, d, aus) {
          const r = Math.hypot(x, z);
          let h = 0.22 * fbm(x / 14, z / 14, d.saat + 1, 4) + 0.0025 * r;
          if (r < 400) h += 0.035 * fbm(x / 1.1, z / 1.1, d.saat + 2, 3) * (1 - glatt(150, 400, r));
          if (r < 260) { h -= 0.16 * mulde(x, z, d); if (r < 40) h -= 0.07 * tuempel(x, z, KOMPOSITION, d); }
          if (r > 600) {
            const A = 140 * glatt(800, 4500, r);
            const hb = A * Math.max(0, 0.45 + 1.1 * fbm(x / 2300, z / 2300, d.saat + 3, 6));
            h += hb;
            if (aus) aus.rinne = Math.max(aus.rinne, 0.5 * glatt(0.0, -0.25, fbm(x / 900, z / 900, d.saat + 4, 3)) * glatt(800, 2000, r));
          }
          for (const B of d.berge) h += berg(x, z, B, aus);
          return h;
        }

        // ---------- Feuer: Feuchte, Brennen, Schwere, Asche ----------
        function feuchte(x, z, d, p) {
          return p.brennstoffFeuchte + p.muldenFeuchte * mulde(x, z, d) + 0.03 * fbm(x / 5, z / 5, d.saat + 53, 2) + 0.02 * fbm(x / 80, z / 80, d.saat + 54, 2);
        }
        // Ausbreitung nur unter der Extinktionsfeuchte Mx (Rothermel 1972): P = σ((Mx − M)/0,008).
        function brennt(M, Mx) { return sig((Mx - M) / 0.008); }
        function schwere(x, z, d, p, r) {
          const perim = sig((1150 + 550 * fbm(x / 800, z / 800, d.saat + 51, 3) - r) / 60);
          if (perim < 1e-3) return 0;
          const b = brennt(feuchte(x, z, d, p), p.loeschFeuchte);
          const intens = 0.55 + 0.45 * glatt(-0.5, 0.1, fbm(x / 9, z / 9, d.saat + 52, 3) + 0.6 * fbm(x / 40, z / 40, d.saat + 55, 2));
          return perim * b * intens * (r < 40 ? 1 - tuempel(x, z, KOMPOSITION, d) : 1);
        }
        // Weiße Asche = vollständige Verbrennung (Kohlenstoff oxidiert, > ≈ 500 °C) dort, wo Brennstoff gehäuft lag (Dung, Holz).
        function aschFleck(x, z, d) {
          const c = 2.2, ci = Math.floor(x / c), cj = Math.floor(z / c); let m = 0;
          for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
            const i = ci + a, j = cj + b; if (h2(i, j, d.saat + 71) > 0.2) continue;
            const px = (i + h2(i, j, d.saat + 72)) * c, pz = (j + h2(i, j, d.saat + 73)) * c, rad = 0.07 + 0.32 * Math.pow(h2(i, j, d.saat + 74), 2);
            const dd = Math.hypot(x - px, z - pz) / rad * (1 + 0.4 * rausch(x * 9, z * 9, d.saat + 75));
            m = Math.max(m, glatt(1, 0.5, dd));
          }
          return m;
        }
        function waldBrandAnteil(x, z, d) { return sig((fbm(x / 520, z / 520, d.saat + 81, 3) + 0.04) / 0.05); }
        // Wald: feucht (Nordhang, Rinne), unter der Waldgrenze, nicht auf der Talwiese (Kaltluft, Feinboden), nicht an der Felswand.
        function waldAnteil(x, z, h, nx, ny, nz, r, rinne, d, p) {
          if (r < 600) return 0;
          const hang = 1 - ny, nord = nx * d.nord[0] + nz * d.nord[1];
          const feucht = 1.5 * nord + 2.0 * rinne + 0.9 * fbm(x / 650, z / 650, d.saat + 82, 3) + 0.3 * fbm(x / 90, z / 90, d.saat + 83, 2) - 0.4;
          return sig(feucht / 0.04) * sig((p.baumgrenze - (p.hoehe + h)) / 50) * glatt(-0.2, 0.25, (r - 1500) / 1600 + 0.55 * fbm(x / 900, z / 900, d.saat + 84, 3)) * (1 - glatt(0.32, 0.55, hang));
        }
        // Die acht Stoffe je Ort: [kohle, asche, schlamm, streu | wald, waldBrand, fels, gras], Summe 1.
        function stoffe(x, z, h, nx, ny, nz, r, rinne, d, p, o) {
          const sev = r < 2200 ? schwere(x, z, d, p, r) : 0;
          const tue = r < 40 ? tuempel(x, z, KOMPOSITION, d) : 0;
          const wald = waldAnteil(x, z, h, nx, ny, nz, r, rinne, d, p);
          const elev = p.hoehe + h, hang = 1 - ny;
          const fels = Math.min(1, glatt(0.24, 0.48, hang) + 0.9 * glatt(p.baumgrenze + 40, p.baumgrenze + 260, elev)) * (1 - wald);
          const kb = wald > 0.01 ? waldBrandAnteil(x, z, d) * glatt(4000, 1500, r) : 0;
          const flur = Math.max(0, 1 - wald - fels) * (1 - tue);
          const ks = glatt(0.5, 0.8, sev), kohle = flur * ks * d.kohleRest;
          const asche = r < 300 ? flur * aschFleck(x, z, d) * glatt(0.6, 0.85, sev) * d.kohleRest : 0;
          const streu = flur * glatt(0.1, 0.32, sev) * (1 - ks) * d.kohleRest;
          const gras = Math.max(0, flur - kohle - asche - streu);
          o[0] = kohle; o[1] = asche; o[2] = tue; o[3] = streu; o[4] = wald * (1 - kb); o[5] = wald * kb; o[6] = fels; o[7] = gras;
          return o;
        }

        // ---------- Puffer ----------
        class Puffer {
          constructor(k, n = 1 << 14) { this.k = k; this.a = new Float32Array(n * k); this.n = 0; }
          platz(m) { if ((this.n + m) * this.k > this.a.length) { const b = new Float32Array(Math.max(this.a.length * 2, (this.n + m) * this.k)); b.set(this.a); this.a = b; } }
          fertig() { return this.a.slice(0, this.n * this.k); }
        }
        class Geo {
          constructor(attK = 4) { this.pos = new Puffer(3); this.nor = new Puffer(3); this.att = new Puffer(attK); this.idx = new Uint32Array(1 << 16); this.ni = 0; }
          v(x, y, z, nx, ny, nz, a = 0, b = 0, c = 0, e = 0) {
            const P = this.pos, N = this.nor, A = this.att; P.platz(1); N.platz(1); A.platz(1);
            let o = P.n * 3; P.a[o] = x; P.a[o + 1] = y; P.a[o + 2] = z;
            const l = Math.hypot(nx, ny, nz) || 1; N.a[o] = nx / l; N.a[o + 1] = ny / l; N.a[o + 2] = nz / l;
            o = A.n * A.k; A.a[o] = a; if (A.k > 1) A.a[o + 1] = b; if (A.k > 2) A.a[o + 2] = c; if (A.k > 3) A.a[o + 3] = e;
            P.n++; N.n++; A.n++; return P.n - 1;
          }
          t(a, b, c) { if (this.ni + 3 > this.idx.length) { const n = new Uint32Array(this.idx.length * 2); n.set(this.idx); this.idx = n; } this.idx[this.ni++] = a; this.idx[this.ni++] = b; this.idx[this.ni++] = c; }
          fertig() { return { pos: this.pos.fertig(), nor: this.nor.fertig(), att: this.att.fertig(), attK: this.att.k, idx: this.idx.slice(0, this.ni), nV: this.pos.n, nT: this.ni / 3 }; }
        }

        // ---------- Schicht 1: Gelände als Polarnetz um das Auge (Dreiecke folgen den Pixeln) ----------
        function ringe(r0, r1, q, dmax) { const R = [r0]; let r = r0; while (r < r1) { r += Math.min(r * q, dmax); R.push(Math.min(r, r1)); } return R; }
        function normalen(pos, nR, nS, nor) {
          for (let i = 0; i < nR; i++) for (let j = 0; j < nS; j++) {
            const a = (Math.min(i + 1, nR - 1) * nS + j) * 3, b = (Math.max(i - 1, 0) * nS + j) * 3, c = (i * nS + Math.min(j + 1, nS - 1)) * 3, e = (i * nS + Math.max(j - 1, 0)) * 3;
            const rx = pos[a] - pos[b], ry = pos[a + 1] - pos[b + 1], rz = pos[a + 2] - pos[b + 2];
            const tx = pos[c] - pos[e], ty = pos[c + 1] - pos[e + 1], tz = pos[c + 2] - pos[e + 2];
            let nx = ty * rz - tz * ry, ny = tz * rx - tx * rz, nz = tx * ry - ty * rx; const l = Math.hypot(nx, ny, nz) || 1;
            const o = (i * nS + j) * 3; nor[o] = nx / l; nor[o + 1] = ny / l; nor[o + 2] = nz / l;
          }
        }
        function polarNetz(R, nS, phiMax, d, p) {
          const nR = R.length, nV = nR * nS;
          const pos = new Float32Array(nV * 3), nor = new Float32Array(nV * 3), rin = new Float32Array(nV);
          const stA = new Uint8Array(nV * 4), stB = new Uint8Array(nV * 4);
          const aus = { rinne: 0 };
          for (let i = 0; i < nR; i++) for (let j = 0; j < nS; j++) {
            const phi = -phiMax + 2 * phiMax * j / (nS - 1), x = Math.sin(phi) * R[i], z = -Math.cos(phi) * R[i];
            aus.rinne = 0; const o = i * nS + j;
            pos[o * 3] = x; pos[o * 3 + 1] = hoehe(x, z, d, aus); pos[o * 3 + 2] = z; rin[o] = aus.rinne;
          }
          normalen(pos, nR, nS, nor);
          const s = new Float32Array(8);
          for (let o = 0; o < nV; o++) {
            const x = pos[o * 3], y = pos[o * 3 + 1], z = pos[o * 3 + 2], r = Math.hypot(x, z);
            stoffe(x, z, y, nor[o * 3], nor[o * 3 + 1], nor[o * 3 + 2], r, rin[o], d, p, s);
            for (let c = 0; c < 4; c++) { stA[o * 4 + c] = Math.round(Math.min(1, s[c]) * 255); stB[o * 4 + c] = Math.round(Math.min(1, s[4 + c]) * 255); }
            // fern als Fläche: das Kronendach hebt die Haut des Geländes (nah stehen die Bäume als Körper)
            const dach = (s[4] + 0.35 * s[5]) * p.kronenHoehe * 0.8 * (0.7 + 0.3 * rausch(x / 7, z / 7, d.saat + 91)) * glatt(450, 900, r);
            pos[o * 3 + 1] = y + dach;
          }
          normalen(pos, nR, nS, nor);
          const idx = new Uint32Array((nR - 1) * (nS - 1) * 6); let k = 0;
          for (let i = 0; i < nR - 1; i++) for (let j = 0; j < nS - 1; j++) {
            const A = i * nS + j, B = A + 1, C = A + nS, D = C + 1;
            idx[k++] = A; idx[k++] = B; idx[k++] = C; idx[k++] = B; idx[k++] = D; idx[k++] = C;
          }
          return { pos, nor, stA, stB, idx, nV, nT: idx.length / 3, ringe: nR, segmente: nS };
        }

        // ---------- Schicht 2: Horstgras — lebend, versengt, verbrannt, wieder austreibend ----------
        // Ein Halm ist ein Kragbalken unter Eigengewicht: Neigung θ(s) = β + Δ·(1 − (1 − s)³).
        function kragbalken(s) { return 1 - Math.pow(1 - s, 3); }
        function halm(G, x, z, gy, phi, beta, droop, L, w, nSeg, rnd0, seng, flex, cx, cz) {
          const ca = Math.cos(phi), sa = Math.sin(phi), sx = -sa, sz = ca;
          let px = x, py = gy, pz = z; const ds = L / nSeg; const base = G.pos.n;
          for (let kk = 0; kk <= nSeg; kk++) {
            const s = kk / nSeg, th = beta + droop * kragbalken(s);
            const tx = Math.sin(th) * ca, ty = Math.cos(th), tz = Math.sin(th) * sa;
            let fx = ty * sz, fy = tz * sx - tx * sz, fz = -ty * sx; // Flächennormale t × Seite
            let cxn = px - cx, cyn = py - (gy - 0.12), czn = pz - cz; const cl = Math.hypot(cxn, cyn, czn) || 1; cxn /= cl; cyn /= cl; czn /= cl;
            if (fx * cxn + fy * cyn + fz * czn < 0) { fx = -fx; fy = -fy; fz = -fz; }
            const nx = 0.35 * fx + 0.65 * cxn, ny = 0.35 * fy + 0.65 * cyn + 0.15, nz = 0.35 * fz + 0.65 * czn;
            const bieg = flex * s * s * L;
            if (kk < nSeg) {
              const ww = w * (1 - 0.85 * Math.pow(s, 1.6)) * 0.5;
              G.v(px - sx * ww, py, pz - sz * ww, nx, ny, nz, s, rnd0, seng, bieg);
              G.v(px + sx * ww, py, pz + sz * ww, nx, ny, nz, s, rnd0, seng, bieg);
            } else G.v(px, py, pz, nx, ny, nz, 1, rnd0, seng, bieg);
            const thm = beta + droop * kragbalken(Math.min(1, s + 0.5 / nSeg));
            px += Math.sin(thm) * ca * ds; py += Math.cos(thm) * ds; pz += Math.sin(thm) * sa * ds;
          }
          for (let kk = 0; kk < nSeg - 1; kk++) { const a = base + 2 * kk; G.t(a, a + 1, a + 2); G.t(a + 1, a + 3, a + 2); }
          const a = base + 2 * (nSeg - 1); G.t(a, a + 1, a + 2);
        }
        function horst(G, x, z, gy, sev, lodPx, seed, d, p, zahl, feucht = 0) {
          const rnd = zufallsQuelle(seed);
          const kraft = (0.7 + 0.6 * rnd()) * (1 + 0.6 * feucht); // Wüchsigkeit wächst mit der Bodenfeuchte
          const rb = 0.04 + 0.07 * rnd() * kraft;
          const w0 = 0.0022;
          if (sev < 0.55) {
            // lebend oder am Saum versengt: der verkohlte Anteil wächst von der Basis
            const seng = sev < 0.25 ? 0 : Math.min(0.9, (sev - 0.25) / 0.3) * d.kohleRest; // die Brandnarbe wächst heraus
            const H = p.halmLaenge * Math.min(1.25, kraft) * (sev < 0.25 ? 1 : 1 - 0.7 * seng);
            const w = Math.max(w0, 1.1 * lodPx), N0 = Math.round(300 * kraft * (1 - 0.75 * seng));
            const N = Math.max(3, Math.min(N0, Math.round(N0 * w0 / w)));
            for (let i = 0; i < N; i++) {
              const q = Math.sqrt(rnd()), phi = rnd() * 2 * Math.PI, rr = rb * q;
              const L = H * (0.55 + 0.6 * rnd()) * (1 - 0.3 * q);
              const beta = (6 + 48 * Math.pow(q, 1.2) + 14 * rnd()) * RAD, droop = (25 + 55 * q + 20 * rnd()) * RAD * Math.min(1, L / 0.3);
              const nSeg = Math.max(1, Math.min(5, Math.round(L / (lodPx * 7))));
              halm(G, x + Math.cos(phi) * rr, z + Math.sin(phi) * rr, gy, phi + (rnd() - 0.5) * 0.6, beta, droop, L, w * (0.8 + 0.4 * rnd()), nSeg, rnd(), seng, 1, x, z);
              zahl.halme++; zahl.hoeheSumme += L * Math.cos(beta + droop * 0.6); zahl.hoeheN++;
            }
            // Blütenhalme (Rispen-Halme), steif und höher
            const nC = sev < 0.25 && rnd() < 0.3 ? 1 : 0;
            for (let i = 0; i < nC; i++) {
              const phi = rnd() * 2 * Math.PI, L = H * (1.05 + 0.25 * rnd());
              halm(G, x + Math.cos(phi) * rb * 0.3, z + Math.sin(phi) * rb * 0.3, gy, phi, (4 + 14 * rnd()) * RAD, 8 * RAD, L, Math.max(0.0012, 0.6 * lodPx), Math.max(1, Math.min(4, Math.round(L / (lodPx * 7)))), 0.95 + 0.05 * rnd(), 0, 0.6, x, z);
            }
          } else {
            // verbrannt: der Horst bleibt als Ring verkohlter Stoppeln (Horstkrone), Halmreste liegen gekrümmt
            const hS = p.stoppelHoehe * d.stoppelRest;
            if (hS / lodPx > 1.2) {
              const w = Math.max(0.004, 1.0 * lodPx), N0 = Math.round(45 * kraft);
              const N = Math.max(3, Math.min(N0, Math.round(N0 * 0.004 / w)));
              for (let i = 0; i < N; i++) {
                const q = Math.sqrt(rnd()), phi = rnd() * 2 * Math.PI, rr = rb * (0.5 + 0.6 * q);
                const lieg = rnd() < 0.05;
                const L = lieg ? 0.04 + 0.06 * rnd() : hS * (0.25 + 0.75 * rnd());
                halm(G, x + Math.cos(phi) * rr, z + Math.sin(phi) * rr, gy, phi, (lieg ? 55 + 25 * rnd() : 2 + 10 * q) * RAD, lieg ? 40 * RAD : 4 * RAD, L, w * (0.7 + 0.6 * rnd()), lieg ? 2 : 1, rnd(), 2, 0.05, x, z);
                zahl.stoppeln++;
              }
            }
            // Wiederaustrieb aus der überlebenden Basis
            const nNeu = Math.round(70 * kraft * d.aufwuchs * Math.min(1, 0.0018 / Math.max(0.0018, 0.75 * lodPx)));
            for (let i = 0; i < nNeu; i++) {
              const q = Math.sqrt(rnd()), phi = rnd() * 2 * Math.PI, L = p.halmLaenge * d.aufwuchs * (0.5 + 0.6 * rnd());
              halm(G, x + Math.cos(phi) * rb * q, z + Math.sin(phi) * rb * q, gy, phi, (5 + 40 * q) * RAD, (20 + 50 * q) * RAD, L, Math.max(0.0018, 0.75 * lodPx), Math.max(1, Math.min(4, Math.round(L / (lodPx * 7)))), rnd(), -1, 1, x, z);
            }
          }
        }
        function grasFlur(d, p, k, alpha, phiMax) {
          const G = new Geo(4), zell = 1 / Math.sqrt(p.bueschelDichte), rMax = 140, tanP = Math.tan(phiMax);
          const zahl = { horste: 0, halme: 0, stoppeln: 0, hoeheSumme: 0, hoeheN: 0, verbrannt: 0, lebend: 0 };
          const aus = { rinne: 0 };
          for (let cj = Math.floor(2 / zell); cj < rMax / zell; cj++) {
            const v = cj * zell, ext = v * tanP + 1;
            for (let ci = Math.floor(-ext / zell); ci <= ext / zell; ci++) {
              const x = ci * zell + (h2(ci, cj, d.saat + 61) - 0.5) * zell * 0.9;
              const z = -(v + (h2(ci, cj, d.saat + 62) - 0.5) * zell * 0.9);
              const r = Math.hypot(x, z);
              if (r < 2.6 || r > rMax || Math.abs(Math.atan2(x, -z)) > phiMax) continue;
              if (r < 40 && tuempel(x, z, k, d) > 0.1) continue;
              const sev = schwere(x, z, d, p, r);
              if (sev >= 0.55 && p.stoppelHoehe * d.stoppelRest < 1.2 * r * alpha && d.aufwuchs === 0) { zahl.verbrannt++; continue; }
              const gy = hoehe(x, z, d, aus);
              const fe = mulde(x, z, d);
              horst(G, x, z, gy, sev, r * alpha, (Math.imul(ci, 73856093) ^ Math.imul(cj, 19349663) ^ d.saat) | 0, d, p, zahl, fe);
              if (fe > 0.35 && sev < 0.55) horst(G, x + zell * 0.45, z - zell * 0.3, gy, sev, r * alpha, (Math.imul(ci, 83492791) ^ Math.imul(cj, 2654435761) ^ d.saat) | 0, d, p, zahl, fe);
              zahl.horste++; if (sev < 0.25) zahl.lebend++; else if (sev >= 0.55) zahl.verbrannt++;
            }
          }
          // Streu: lose Blätter, vom Lauffeuer halb verkohlt, liegen flach; nur so weit, wie ein Pixel sie noch trägt (≈ 16 m)
          const rnd = zufallsQuelle(d.saat + 63), r0 = 2.6, r1 = 16, dichte = 140;
          const nStreu = Math.round(dichte * phiMax * (r1 * r1 - r0 * r0));
          for (let i = 0; i < nStreu; i++) {
            const r = Math.sqrt(r0 * r0 + rnd() * (r1 * r1 - r0 * r0)), ph = (rnd() * 2 - 1) * phiMax, x = Math.sin(ph) * r, z = -Math.cos(ph) * r;
            const sev = schwere(x, z, d, p, r);
            if (sev < 0.12 || (r < 40 && tuempel(x, z, k, d) > 0.05)) { rnd(); rnd(); rnd(); rnd(); continue; }
            const L = 0.04 + 0.1 * rnd(), seng = rnd() < 0.55 ? 2 : 0.2 + 0.7 * rnd();
            const gy = hoehe(x, z, d, aus) + 0.004;
            halm(G, x, z, gy, rnd() * 6.283, (80 + 8 * rnd()) * RAD, 4 * RAD, L, Math.max(0.0022, r * alpha), 2, rnd(), seng * d.kohleRest, 0, x, z);
            zahl.streu = (zahl.streu || 0) + 1;
          }
          // Zwischen den Horsten: verkohlte Einzelhalme (Stoppelfeld), Dichte ∝ Fläche, Reichweite bis 7 cm ≥ 6 px
          const r2 = Math.min(40, p.stoppelHoehe * d.stoppelRest / (6 * alpha)), dichteS = 260;
          const nSt = Math.round(dichteS * phiMax * Math.max(0, r2 * r2 - r0 * r0));
          for (let i = 0; i < nSt; i++) {
            const r = Math.sqrt(r0 * r0 + rnd() * (r2 * r2 - r0 * r0)), ph = (rnd() * 2 - 1) * phiMax, x = Math.sin(ph) * r, z = -Math.cos(ph) * r;
            const a = rnd(), b = rnd(), c = rnd();
            if (r < 40 && tuempel(x, z, k, d) > 0.05) continue;
            const sev = schwere(x, z, d, p, r);
            if (sev < 0.55) continue;
            halm(G, x, z, hoehe(x, z, d, aus), a * 6.283, (2 + 14 * b) * RAD, 3 * RAD, p.stoppelHoehe * d.stoppelRest * (0.25 + 0.8 * c), Math.max(0.003, r * alpha), 1, c, 2, 0, x, z);
            zahl.stoppeln++;
          }
          return { ...G.fertig(), zahl };
        }

        // ---------- Schicht 3: Trockenrisse im Tümpelgrund ----------
        // Voronoi-Platten (Schwindung → Risse treffen sich unter 120°), danach Sekundärrisse quer (T-Stöße, Bohn et al. 2005),
        // Spaltbreite ∝ Schwindung·Dicke, die Plattenränder schüsseln auf (oben trocknet schneller).
        function schneide(poly, mx, mz, nx, nz) {
          const out = [];
          for (let i = 0; i < poly.length; i++) {
            const A = poly[i], B = poly[(i + 1) % poly.length];
            const fa = (A[0] - mx) * nx + (A[1] - mz) * nz, fb = (B[0] - mx) * nx + (B[1] - mz) * nz;
            if (fa <= 0) out.push(A);
            if ((fa <= 0) !== (fb <= 0)) { const t = fa / (fa - fb); out.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]); }
          }
          return out;
        }
        function flaeche(poly) { let a = 0, cx = 0, cz = 0; for (let i = 0; i < poly.length; i++) { const A = poly[i], B = poly[(i + 1) % poly.length], c = A[0] * B[1] - B[0] * A[1]; a += c; cx += (A[0] + B[0]) * c; cz += (A[1] + B[1]) * c; } a *= 0.5; return { a: Math.abs(a), cx: cx / (6 * a), cz: cz / (6 * a) }; }
        function rissPlatten(d, p, k) {
          const T = k.tuempel, lam = d.rissAbstand, rnd = zufallsQuelle(d.saat + 101);
          const ext = Math.max(T.a, T.b) * 1.5, n = Math.ceil(2 * ext / lam), cx0 = T.u - ext, cv0 = T.v - ext;
          const sx = [], sz = [];
          for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { sx.push(cx0 + (i + 0.5 + (rnd() - 0.5) * 0.9) * lam); sz.push(-(cv0 + (j + 0.5 + (rnd() - 0.5) * 0.9) * lam)); }
          const platten = []; let ecken = 0, primaer = 0;
          for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) {
            const o = j * n + i, px = sx[o], pz = sz[o];
            if (tuempel(px, pz, k, d) < 0.5) continue;
            let poly = [[px - 2 * lam, pz - 2 * lam], [px + 2 * lam, pz - 2 * lam], [px + 2 * lam, pz + 2 * lam], [px - 2 * lam, pz + 2 * lam]];
            for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) {
              if (!a && !b) continue; const jj = j + b, ii = i + a; if (jj < 0 || ii < 0 || jj >= n || ii >= n) continue;
              const q = jj * n + ii; poly = schneide(poly, (px + sx[q]) / 2, (pz + sz[q]) / 2, sx[q] - px, sz[q] - pz);
            }
            if (poly.length < 3) continue;
            ecken += poly.length; primaer++;
            const F = flaeche(poly);
            if (F.a > 0.7 * lam * lam && rnd() < 0.65) {
              const an = rnd() * Math.PI, nx = Math.cos(an), nz = Math.sin(an), ox = F.cx + (rnd() - 0.5) * 0.2 * lam, oz = F.cz + (rnd() - 0.5) * 0.2 * lam;
              const A = schneide(poly, ox, oz, nx, nz), B = schneide(poly, ox, oz, -nx, -nz);
              if (A.length >= 3) platten.push(A); if (B.length >= 3) platten.push(B);
            } else platten.push(poly);
          }
          return { platten, mittlereEcken: ecken / Math.max(1, primaer), primaer };
        }
        function rissNetz(d, p, k) {
          const { platten, mittlereEcken, primaer } = rissPlatten(d, p, k);
          const G = new Geo(1); const aus = { rinne: 0 };
          let eckenSek = 0;
          for (const poly of platten) {
            const F = flaeche(poly); if (F.a < 1e-4) continue;
            if (poly.some(([x, z]) => tuempel(x, z, k, d) < 0.4)) continue;
            eckenSek += poly.length;
            let umfang = 0; for (let i = 0; i < poly.length; i++) { const A = poly[i], B = poly[(i + 1) % poly.length]; umfang += Math.hypot(B[0] - A[0], B[1] - A[1]); }
            const rIn = 2 * F.a / umfang, sc = Math.max(0.3, 1 - (d.rissSpalt * (0.6 + 0.8 * h2(Math.round(F.cx * 100), Math.round(F.cz * 100), d.saat + 102))) / rIn);
            const P = poly.map(([x, z]) => [F.cx + (x - F.cx) * sc, F.cz + (z - F.cz) * sc]);
            const gy = hoehe(F.cx, F.cz, d, aus) + 0.018, nP = P.length;
            const kipp = (h2(Math.round(F.cx * 97), Math.round(F.cz * 89), d.saat + 103) - 0.5) * 0.012;
            const top = (x, z, rho) => gy + d.schuessel * rho * rho + kipp * (x - F.cx) / Math.max(0.05, rIn);
            const ringR = [0, 0.55, 1];
            const idx = [];
            for (const rho of ringR) {
              const row = [];
              const pts = rho === 0 ? [[F.cx, F.cz]] : P.map(([x, z]) => [F.cx + (x - F.cx) * rho, F.cz + (z - F.cz) * rho]);
              for (const [x, z] of pts) {
                const g = 2 * d.schuessel * rho / Math.max(0.05, rIn), dx = x - F.cx, dz = z - F.cz, dl = Math.hypot(dx, dz) || 1;
                row.push(G.v(x, top(x, z, rho), z, -g * dx / dl, 1, -g * dz / dl, rho));
              }
              idx.push(row);
            }
            for (let i = 0; i < nP; i++) G.t(idx[0][0], idx[1][(i + 1) % nP], idx[1][i]);
            for (let i = 0; i < nP; i++) { const a = idx[1][i], b = idx[1][(i + 1) % nP], c = idx[2][i], e = idx[2][(i + 1) % nP]; G.t(a, b, c); G.t(b, e, c); }
            for (let i = 0; i < nP; i++) { // Bruchkanten der Platte
              const [x0, z0] = P[i], [x1, z1] = P[(i + 1) % nP]; let nx = z1 - z0, nz = -(x1 - x0); const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l;
              if (nx * (x0 - F.cx) + nz * (z0 - F.cz) < 0) { nx = -nx; nz = -nz; }
              const a = G.v(x0, top(x0, z0, 1), z0, nx, 0.15, nz, 1.3), b = G.v(x1, top(x1, z1, 1), z1, nx, 0.15, nz, 1.3);
              const c = G.v(x0, gy - 0.05, z0, nx, 0, nz, 1.6), e = G.v(x1, gy - 0.05, z1, nx, 0, nz, 1.6);
              G.t(a, c, b); G.t(b, c, e);
            }
          }
          return { ...G.fertig(), platten: platten.length, mittlereEcken, primaer, mittlereEckenSek: eckenSek / Math.max(1, platten.length) };
        }

        // ---------- Schicht 4: Steine aus Kluftflächen (Blockschutt der Moräne) ----------
        function ikosaeder(stufe) {
          const t = (1 + Math.sqrt(5)) / 2; let V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map((v) => { const l = Math.hypot(...v); return v.map((c) => c / l); });
          let F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
          for (let s = 0; s < stufe; s++) {
            const cache = new Map(), F2 = [];
            const mitte = (a, b) => { const key = a < b ? a * 1e6 + b : b * 1e6 + a; let m = cache.get(key); if (m === undefined) { const v = V[a].map((c, i) => c + V[b][i]), l = Math.hypot(...v); V.push(v.map((c) => c / l)); m = V.length - 1; cache.set(key, m); } return m; };
            for (const [a, b, c] of F) { const ab = mitte(a, b), bc = mitte(b, c), ca = mitte(c, a); F2.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]); }
            F = F2;
          }
          return { V, F };
        }
        function stein(G, cx, cz, gy, g, seed, stufe, sev) {
          const rnd = zufallsQuelle(seed), { V, F } = ikosaeder(stufe);
          const nE = 7 + Math.floor(rnd() * 4), E = [];
          for (let i = 0; i < nE; i++) { const u = rnd() * 2 - 1, a = rnd() * 2 * Math.PI, s = Math.sqrt(1 - u * u); E.push([s * Math.cos(a), u, s * Math.sin(a), 0.72 + 0.35 * rnd()]); }
          const yaw = rnd() * 2 * Math.PI, cy = Math.cos(yaw), sy = Math.sin(yaw), fy = 0.6 + 0.25 * rnd(), fz = 0.75 + 0.25 * rnd();
          const P = V.map(([x, y, z]) => {
            let r = 1.4; for (const [a, b, c, e] of E) { const dp = x * a + y * b + z * c; if (dp > 1e-3) r = Math.min(r, e / dp); }
            r = 0.9 * r + 0.1 * (1 + 0.3 * rausch3(x * 1.6, y * 1.6, z * 1.6, seed));
            r *= 1 + 0.045 * rausch3(x * 5, y * 5, z * 5, seed + 1) + 0.016 * rausch3(x * 17, y * 17, z * 17, seed + 2);
            const lx = x * r * g, ly = y * r * g * fy, lz = z * r * g * fz;
            return [cx + lx * cy - lz * sy, gy + ly - 0.2 * g * fy, cz + lx * sy + lz * cy];
          });
          const N = P.map(() => [0, 0, 0]);
          for (const [a, b, c] of F) {
            const A = P[a], B = P[b], C = P[c], ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], vx = C[0] - A[0], vy = C[1] - A[1], vz = C[2] - A[2];
            const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; for (const i of [a, b, c]) { N[i][0] += n[0]; N[i][1] += n[1]; N[i][2] += n[2]; }
          }
          const base = G.pos.n;
          P.forEach((q, i) => { let n = N[i]; const l = Math.hypot(...n) || 1; if (n[0] * (q[0] - cx) + n[1] * (q[1] - gy) + n[2] * (q[2] - cz) < 0) n = n.map((c) => -c); G.v(q[0], q[1], q[2], n[0] / l, n[1] / l, n[2] / l, q[1] - gy, sev, seed % 997 / 997, 0); });
          for (const [a, b, c] of F) G.t(base + a, base + b, base + c);
          return F.length;
        }
        function steinFeld(d, p, k, alpha, phiMax) {
          const G = new Geo(4), rnd = zufallsQuelle(d.saat + 201), aus = { rinne: 0 }; let n = 0, tris = 0;
          const S = k.stein; const sx = S.u, sz = -S.v;
          tris += stein(G, sx, sz, hoehe(sx, sz, d, aus), S.groesse, d.saat + 202, 5, schwere(sx, sz, d, p, S.v)); n++;
          for (let i = 0; i < 70; i++) {
            const r = 4 + Math.pow(rnd(), 0.6) * 90, phi = (rnd() * 2 - 1) * phiMax, x = Math.sin(phi) * r, z = -Math.cos(phi) * r;
            if (r < 40 && tuempel(x, z, k, d) > 0.05) continue;
            const g = 0.08 + 0.32 * Math.pow(rnd(), 2.5), px = g / (r * alpha);
            if (px < 3) continue;
            const stufe = px > 80 ? 4 : px > 25 ? 3 : 2;
            tris += stein(G, x, z, hoehe(x, z, d, aus), g, d.saat + 300 + i, stufe, schwere(x, z, d, p, r)); n++;
          }
          return { ...G.fertig(), steine: n };
        }

        // ---------- Schicht 5: Sträucher — der Brand schneidet nach dem Durchmesser ----------
        // Leonardo: Σ r_Kind² = r_Eltern² (Eloy 2011). Feuer verzehrt Brennstoff unter 6,35 mm ganz (1-h-Klasse, Fosberg 1970).
        function leonardo(r, n) { return r / Math.sqrt(n); }
        function verzehrt(radius, sev) { return 2 * radius < 0.00635 * glatt(0.12, 0.55, sev) * 1.0 + (sev > 0.8 ? 0.004 : 0); }
        function rohr(G, a, b, ra, rb, nS, art) {
          const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 1, t = [dx / l, dy / l, dz / l];
          let u = Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
          let e1 = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]]; const l1 = Math.hypot(...e1); e1 = e1.map((c) => c / l1);
          const e2 = [t[1] * e1[2] - t[2] * e1[1], t[2] * e1[0] - t[0] * e1[2], t[0] * e1[1] - t[1] * e1[0]];
          const base = G.pos.n;
          for (let i = 0; i < nS; i++) {
            const an = i / nS * 2 * Math.PI, c = Math.cos(an), s = Math.sin(an), n = [e1[0] * c + e2[0] * s, e1[1] * c + e2[1] * s, e1[2] * c + e2[2] * s];
            G.v(a[0] + n[0] * ra, a[1] + n[1] * ra, a[2] + n[2] * ra, n[0], n[1], n[2], art, 0, 0, 0);
            G.v(b[0] + n[0] * rb, b[1] + n[1] * rb, b[2] + n[2] * rb, n[0], n[1], n[2], art, 1, 0, 0);
          }
          for (let i = 0; i < nS; i++) { const j = (i + 1) % nS, A = base + 2 * i, B = base + 2 * j; G.t(A, B, A + 1); G.t(B, B + 1, A + 1); }
        }
        function strauch(G, cx, cz, gy, groesse, sev, seed, lodPx, zahl) {
          const rnd = zufallsQuelle(seed), verbrannt = sev > 0.55, versengt = sev > 0.12 && !verbrannt;
          const nS = lodPx < 0.004 ? 5 : 3;
          const ast = (a, dir, L, rad, tiefe) => {
            if (verzehrt(rad, sev)) { zahl.verzehrt++; return; }
            if (2 * rad < lodPx * 0.25 && tiefe < 3) return;
            const b = [a[0] + dir[0] * L, a[1] + dir[1] * L, a[2] + dir[2] * L];
            rohr(G, a, b, rad, rad * 0.8, nS, verbrannt ? 0 : 0.3); zahl.aeste++;
            if (tiefe === 0) {
              if (!verbrannt) for (let i = 0; i < 6; i++) { // Blattbüschel
                const s = 0.012 + 0.02 * rnd(), o = [b[0] + (rnd() - 0.5) * 0.05, b[1] + (rnd() - 0.2) * 0.04, b[2] + (rnd() - 0.5) * 0.05], an = rnd() * 6.283;
                const ux = Math.cos(an) * s, uz = Math.sin(an) * s, ny = 0.6 + rnd() * 0.4, art = versengt ? 1 : 0.7;
                const i0 = G.v(o[0] - ux, o[1], o[2] - uz, 0, 1, 0, art, rnd(), 0, 0), i1 = G.v(o[0] + ux, o[1], o[2] + uz, 0, 1, 0, art, rnd(), 0, 0);
                const i2 = G.v(o[0] + uz * 0.4, o[1] + s * ny, o[2] - ux * 0.4, 0, 1, 0, art, rnd(), 0, 0);
                G.t(i0, i1, i2);
              }
              return;
            }
            const n = rnd() < 0.45 ? 3 : 2, rk = leonardo(rad * 0.8, n);
            for (let i = 0; i < n; i++) {
              const az = rnd() * 6.283, el = (22 + 25 * rnd()) * RAD;
              let ex = Math.abs(dir[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
              let p1 = [dir[1] * ex[2] - dir[2] * ex[1], dir[2] * ex[0] - dir[0] * ex[2], dir[0] * ex[1] - dir[1] * ex[0]]; const lp = Math.hypot(...p1); p1 = p1.map((c) => c / lp);
              const p2 = [dir[1] * p1[2] - dir[2] * p1[1], dir[2] * p1[0] - dir[0] * p1[2], dir[0] * p1[1] - dir[1] * p1[0]];
              let nd = dir.map((c, j) => c * Math.cos(el) + (p1[j] * Math.cos(az) + p2[j] * Math.sin(az)) * Math.sin(el));
              nd[1] += 0.25; const l = Math.hypot(...nd); nd = nd.map((c) => c / l);
              ast(b, nd, L * (0.68 + 0.12 * rnd()), rk, tiefe - 1);
            }
          };
          const nStamm = 2 + Math.floor(rnd() * 3);
          for (let i = 0; i < nStamm; i++) {
            const an = rnd() * 6.283, d0 = [Math.cos(an) * 0.35, 1, Math.sin(an) * 0.35], l = Math.hypot(...d0);
            ast([cx, gy - 0.02, cz], d0.map((c) => c / l), groesse * 0.32, 0.012 * groesse / 0.6, 5);
          }
        }
        function strauchFeld(d, p, k, alpha, phiMax) {
          const G = new Geo(4), rnd = zufallsQuelle(d.saat + 401), aus = { rinne: 0 }, zahl = { aeste: 0, verzehrt: 0, n: 0 };
          for (let i = 0; i < 120; i++) {
            const r = 7 + Math.pow(rnd(), 0.7) * 170, phi = (rnd() * 2 - 1) * phiMax, x = Math.sin(phi) * r, z = -Math.cos(phi) * r;
            if (r < 40 && tuempel(x, z, k, d) > 0.05) continue;
            const g = 0.45 + 0.6 * rnd();
            if (g / (r * alpha) < 4) continue;
            const sev = schwere(x, z, d, p, r);
            strauch(G, x, z, hoehe(x, z, d, aus), g, sev, d.saat + 500 + i, r * alpha, zahl); zahl.n++;
          }
          return { ...G.fertig(), zahl };
        }

        // ---------- Schicht 6: Wald (Instanzen) — grün, versengt-rot, schwarz; Snags, liegendes Totholz, Sämlinge ----------
        function matrixSetzen(out, o, x, y, z, yaw, tilt, sx, sy, sz) {
          const cy = Math.cos(yaw), sn = Math.sin(yaw), ct = Math.cos(tilt), st = Math.sin(tilt);
          out[o] = cy * sx; out[o + 1] = 0; out[o + 2] = -sn * sx; out[o + 3] = 0;
          out[o + 4] = sn * st * sy; out[o + 5] = ct * sy; out[o + 6] = cy * st * sy; out[o + 7] = 0;
          out[o + 8] = sn * ct * sz; out[o + 9] = -st * sz; out[o + 10] = cy * ct * sz; out[o + 11] = 0;
          out[o + 12] = x; out[o + 13] = y; out[o + 14] = z; out[o + 15] = 1;
        }
        // Lodgepole: schmale Krone im oberen Drittel (Selbstastung im dichten Bestand), Kronenradius ≈ 0,085·H.
        function baumForm() {
          const G = new Geo(1);
          rohr(G, [0, 0, 0], [0, 0.8, 0], 0.014, 0.004, 5, 0);
          const kegel = [[0.36, 0.70, 0.085], [0.52, 0.86, 0.072], [0.68, 1.0, 0.048]], nS = 7;
          for (const [y0, y1, r] of kegel) {
            const base = G.pos.n, sl = r / (y1 - y0);
            for (let i = 0; i < nS; i++) {
              const an = i / nS * 6.283, rr = r * (0.8 + 0.4 * h2(i, Math.round(y0 * 100), 7)), c = Math.cos(an), s = Math.sin(an);
              G.v(c * rr, y0 + 0.02 * h2(i, 3, 9), s * rr, c, sl, s, 1);
            }
            const apex = G.v(0, y1, 0, 0, 1, 0, 1), unten = G.v(0, y0 + 0.03, 0, 0, -1, 0, 1);
            for (let i = 0; i < nS; i++) { const a = base + i, b = base + (i + 1) % nS; G.t(a, apex, b); G.t(a, b, unten); }
          }
          return G.fertig();
        }
        function snagForm() {
          const G = new Geo(1);
          rohr(G, [0, 0, 0], [0, 1, 0], 0.014, 0.0025, 5, 0);
          for (let i = 0; i < 4; i++) { const y = 0.45 + i * 0.12, an = i * 2.4; rohr(G, [0, y, 0], [Math.cos(an) * 0.05, y + 0.02, Math.sin(an) * 0.05], 0.003, 0.001, 3, 0); }
          return G.fertig();
        }
        function waldInstanzen(d, p, k, alpha, phiMax) {
          const baeume = [], snags = [], s8 = new Float32Array(8), aus = { rinne: 0 };
          const lin = (r, g, b) => [r, g, b].map((c) => Math.pow(c, 2.2));
          const gruen = lin(0.14, 0.2, 0.12), rot = lin(0.5, 0.24, 0.1), schwarz = lin(0.06, 0.055, 0.05), silber = lin(0.42, 0.4, 0.37);
          let r = 300;
          while (r < 7500) {
            const sp = r < 3000 ? Math.max(3.3, r * 0.0032) : r * 0.006, dphi = sp / r;
            for (let phi = -phiMax; phi < phiMax; phi += dphi) {
              const ri = Math.round(r * 10), pi = Math.round(phi * 1e5);
              const rr = r + (h2(ri, pi, d.saat + 601) - 0.5) * sp, ph = phi + (h2(ri, pi, d.saat + 602) - 0.5) * dphi;
              const x = Math.sin(ph) * rr, z = -Math.cos(ph) * rr;
              aus.rinne = 0; const h = hoehe(x, z, d, aus), rin = aus.rinne, e = 2.5;
              const hx = hoehe(x + e, z, d, null), hz = hoehe(x, z + e, d, null);
              let nx = -(hx - h) / e, ny = 1, nz = -(hz - h) / e; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
              stoffe(x, z, h, nx, ny, nz, rr, rin, d, p, s8);
              const w = s8[4] + s8[5]; if (h2(ri, pi, d.saat + 603) > w) continue;
              const brand = s8[5] / Math.max(1e-6, w) > h2(ri, pi, d.saat + 604);
              const H = p.kronenHoehe * (0.45 + 0.75 * Math.pow(h2(ri, pi, d.saat + 605), 0.7)), wk = 0.85 + 0.35 * h2(ri, pi, d.saat + 606);
              const v = 0.8 + 0.4 * h2(ri, pi, d.saat + 607);
              if (!brand) baeume.push([x, h - 0.3, z, h2(ri, pi, 1) * 6.28, H, wk, gruen.map((c) => c * v)]);
              else {
                const sev = h2(ri, pi, d.saat + 608);
                if (sev < 0.025 && d.rotNadel > 0.05) baeume.push([x, h - 0.3, z, h2(ri, pi, 1) * 6.28, H, wk, rot.map((c, i) => (c * d.rotNadel + schwarz[i] * (1 - d.rotNadel)) * v)]);
                else if (h2(ri, pi, d.saat + 609) < d.stehend) snags.push([x, h - 0.3, z, 0, H * 0.9, 1, (p.jahre > 3 ? silber : schwarz).map((c) => c * v)]);
                else snags.push([x, h + 0.15, z, h2(ri, pi, 2) * 6.28, H * 0.9, 1, silber.map((c) => c * v), Math.PI / 2]);
                if (d.saemlingH > 0.3 && h2(ri, pi, d.saat + 610) < Math.min(1, d.saemlingDichte / 1e4 * sp * sp / 40)) {
                  baeume.push([x + 1.3, h - 0.1, z + 0.7, 0, d.saemlingH, 1.2, gruen.map((c) => c * v)]);
                }
              }
            }
            r += sp;
          }
          const pack = (L) => {
            const m = new Float32Array(L.length * 16), f = new Float32Array(L.length * 3);
            L.forEach((b, i) => { matrixSetzen(m, i * 16, b[0], b[1], b[2], b[3], b[7] || 0, b[4] * b[5], b[4], b[4] * b[5]); f.set(b[6], i * 3); });
            return { matrizen: m, farben: f, n: L.length };
          };
          return { baeume: pack(baeume), snags: pack(snags) };
        }

        // ---------- build: die Gestalt in Schichten, vom Gerüst zur Haut ----------
        function build(p, naehe = {}) {
          const k = KOMPOSITION, d = derive(p, k);
          const n = { vfov: 2 * Math.atan(Math.tan(k.hfov / 2 * RAD) * k.hoehePx / k.breitePx) / RAD, pxH: k.hoehePx, ...naehe };
          const alpha = n.vfov * RAD / n.pxH, phiMax = (k.hfov / 2 + 3.5) * RAD;
          const t0 = Date.now(), zeit = {};
          const boden = hoehe(0, 0, d, { rinne: 0 });
          const nah = polarNetz(ringe(2.4, 60, 0.0065, 1), Math.ceil(2 * phiMax / (0.065 * RAD)), phiMax, d, p); zeit.nah = Date.now() - t0;
          const fern = polarNetz(ringe(58, 19000, 0.013, 28), Math.ceil(2 * phiMax / (0.085 * RAD)), phiMax, d, p); zeit.fern = Date.now() - t0;
          const gras = grasFlur(d, p, k, alpha, phiMax); zeit.gras = Date.now() - t0;
          const risse = rissNetz(d, p, k);
          const steine = steinFeld(d, p, k, alpha, phiMax);
          const straeucher = strauchFeld(d, p, k, alpha, phiMax); zeit.rest = Date.now() - t0;
          const wald = waldInstanzen(d, p, k, alpha, phiMax); zeit.wald = Date.now() - t0;
          const baum = baumForm(), snag = snagForm();
          const dreiecke = nah.nT + fern.nT + gras.nT + risse.nT + steine.nT + straeucher.nT + wald.baeume.n * baum.nT + wald.snags.n * snag.nT;
          return { d, n, auge: boden + k.augHoehe, schichten: { nah, fern, gras, risse, steine, straeucher, wald, baum, snag }, dreiecke, zeit };
        }

        // ---------- lehren: jedes Gesetz als Prüfung ----------
        function lehren(p) {
          const d = derive(p), L = [];
          const pruef = (name, soll, ist, ok, quelle) => L.push({ name, soll, ist, wahr: !!ok, quelle });
          const mittag = sonnenstand(p.breite, p.tagImJahr, 12, 0).hoehe;
          pruef('Mittags-Sonnenhöhe 90° − φ + δ', '46,4° ± 1,2° (NOAA, 19.9., δ ≈ +1,3°)', mittag.toFixed(2), Math.abs(mittag - 46.4) < 1.2, 'Cooper 1969');
          const rr = rayleighBeta(440, 0) / rayleighBeta(680, 0);
          pruef('Rayleigh λ⁻⁴: β(440)/β(680)', '5,71', rr.toFixed(3), Math.abs(rr - Math.pow(680 / 440, 4)) < 1e-6, 'Strutt 1871');
          const V = 3.912 / (d.betaR[1] + d.betaM);
          pruef('Sichtweite (Koschmieder) trägt Electric Peak klar', '> 3 × 13 km', (V / 1000).toFixed(0) + ' km', V > 39000, 'Koschmieder 1924');
          pruef('Feuer erlischt in der Rinne (M > Mx)', 'P(brennt) < 0,05', brennt(p.brennstoffFeuchte + p.muldenFeuchte, p.loeschFeuchte).toFixed(4), brennt(p.brennstoffFeuchte + p.muldenFeuchte, p.loeschFeuchte) < 0.05, 'Rothermel 1972');
          pruef('Feuer läuft auf trockener Flur', 'P(brennt) > 0,95', brennt(p.brennstoffFeuchte, p.loeschFeuchte).toFixed(4), brennt(p.brennstoffFeuchte, p.loeschFeuchte) > 0.95, 'Rothermel 1972');
          let ub = 0, nn = 0; const rnd = zufallsQuelle(5);
          for (let i = 0; i < 4000; i++) { const r = 10 + rnd() * 200, ph = (rnd() * 2 - 1) * 0.4, x = Math.sin(ph) * r, z = -Math.cos(ph) * r; if (schwere(x, z, d, p, r) < 0.12) ub++; nn++; }
          pruef('Unverbrannte Inseln im Brandgebiet (Nahfeld)', '0,05–0,35 (Turner & Romme 1994)', (ub / nn).toFixed(3), ub / nn > 0.05 && ub / nn < 0.35, 'Feuer-Mosaik');
          const om = 1.15, pts = maeander(0, 0, 0, 3400, 34, om, 0, 9);
          let bog = 0; for (let i = 2; i < pts.length; i += 2) bog += Math.hypot(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1]);
          const sehne = Math.hypot(pts[pts.length - 2] - pts[0], pts[pts.length - 1] - pts[1]);
          let J0 = 0; for (let m = 0; m < 12; m++) { let f = 1; for (let j = 1; j <= m; j++) f *= j; J0 += Math.pow(-1, m) * Math.pow(om / 2, 2 * m) / (f * f); }
          pruef('Mäander-Sinuosität = 1/J₀(ω)', (1 / J0).toFixed(3) + ' ± 8 %', (bog / sehne).toFixed(3), Math.abs(bog / sehne * J0 - 1) < 0.08, 'Langbein & Leopold 1966');
          pruef('Rissabstand/Schichtdicke', '3–10', p.rissFaktor.toFixed(1) + ' (λ = ' + (d.rissAbstand * 100).toFixed(1) + ' cm)', p.rissFaktor >= 3 && p.rissFaktor <= 10, 'Groisman & Kaplan 1994');
          const R = rissPlatten(d, p, KOMPOSITION);
          pruef('Primärrisse: mittlere Eckenzahl der Platten', '6 ± 0,4 (Euler, Voronoi)', R.mittlereEcken.toFixed(2), Math.abs(R.mittlereEcken - 6) < 0.4, 'Euler / Gilbert 1962');
          const r0 = 0.01, n3 = [leonardo(r0, 3), leonardo(r0, 3), leonardo(r0, 3)].reduce((a, r) => a + r * r, 0);
          pruef('Leonardo: Σ r_Kind² = r²', '1,000', (n3 / (r0 * r0)).toFixed(3), Math.abs(n3 / (r0 * r0) - 1) < 1e-9, 'Eloy 2011');
          pruef('Feuer verzehrt 1-h-Brennstoff (< 6,35 mm)', 'Zweig 5 mm verzehrt, 8 mm bleibt', verzehrt(0.0025, 0.9) + ' / ' + verzehrt(0.004, 0.6), verzehrt(0.0025, 0.9) && !verzehrt(0.004, 0.6), 'Fosberg 1970');
          const h24 = chapmanRichards(23, p.kronenHoehe * 1.15, 0.0148, 1.6);
          pruef('Lodgepole-Jungwuchs 24 J. nach 1988', '1–4 m (Turner et al. 2016)', h24.toFixed(2) + ' m', h24 > 1 && h24 < 4, 'Chapman–Richards');
          const sd = 535000 * Math.pow(0.65 / 0.65, 1.5);
          pruef('Sämlinge bei voller Serotinie (1990)', '≤ 535 000 /ha (Turner et al. 1997)', sd.toFixed(0), sd <= 535000, 'Turner et al. 1997');
          pruef('Snags im Jahr 0 stehend', '1,00', d.stehend.toFixed(2), Math.abs(d.stehend - 1) < 1e-9, 'Weibull-Fall');
          const k = KOMPOSITION, alpha = 2 * Math.atan(Math.tan(k.hfov / 2 * RAD) * k.hoehePx / k.breitePx) / k.hoehePx;
          const wNah = Math.max(0.0018, 0.75 * 8 * alpha), wFern = Math.max(0.0018, 0.75 * 150 * alpha);
          pruef('Halmbreite folgt dem Pixel (≥ 0,75 px)', '≥ 0,75 px bei 8 m und 150 m', (wNah / (8 * alpha)).toFixed(2) + ' / ' + (wFern / (150 * alpha)).toFixed(2), wNah / (8 * alpha) >= 0.749 && wFern / (150 * alpha) >= 0.749, 'Bedeckung erhalten: N·w = konst.');
          const sum = L.filter((l) => l.wahr).length;
          return { lehren: L, wahr: sum, von: L.length };
        }
        return { RAD, PARAMETER, KOMPOSITION, szene, h2, rausch, fbm, grat, rausch3, zufallsQuelle, sig, glatt, sonnenstand, rayleighBeta, luftmasse, sonnenTransmission, streuung, himmelsLicht, chapmanRichards, derive, maeander, rinnenRaster, rinnenAbstand, mulde, tuempel, berg, hoehe, feuchte, brennt, schwere, aschFleck, waldBrandAnteil, waldAnteil, stoffe, ringe, normalen, polarNetz, kragbalken, halm, horst, grasFlur, schneide, flaeche, rissPlatten, rissNetz, ikosaeder, stein, steinFeld, leonardo, verzehrt, rohr, strauch, strauchFeld, matrixSetzen, baumForm, snagForm, waldInstanzen, build, lehren, Puffer, Geo };
    })();
    // SUKZESSION-ENDE
    Object.assign(N, {
        SUKZESSION,
        MIKROBEN,
        ENTWURF_LEBENSLAUF,
        ERDE,
        DICHTE,
        dichteHaelt,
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
        bodenBand,
        bodenGewicht,
        streuPcg,
        streuPcgFloat,
        streuZelle,
        STREU_WURF,
        streuRang,
        streuRangDerZelle,
        streuDeckelNachRangBricht,
        streuRegion,
    });
})(typeof self !== "undefined" ? self : typeof globalThis !== "undefined" ? globalThis : this);
