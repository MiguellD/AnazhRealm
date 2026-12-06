// AnazhRealm — phyto-blatt.js: DAS BLATT des Pflanzen-Kerns — eine Familie von phyto-core.js (dort der Namensraum
// `__phytoCore` und die Naht der Familien). Der Blatt-Atlas (Zellen, Zweige, Wedel, Maler, Mips der Zellen, Fracht), die
// Laub-Karten (`buildFoliageQuads`), die Normale und Lagen der Krone, die Blattformen (Superformel), Blüte und Saftmal, die
// Unterseite, die Klingen der L0. Rein wie der Kern: kein THREE außer dem übergebenen, kein Math.random.
(function (root) {
    // DIE NAHT DER FAMILIEN (phyto-core.js schließt sie): die Namen der anderen Familien, gebunden beim Laden und
    // noch einmal, wenn phyto-core.js als letzte Familie steht.
    const N = root.__phytoNaht || (root.__phytoNaht = { binde: [] });
    let mulberry32, _vnorm, _vcross, KARTEN_GESETZ, linZuSrgb8, LIN_AUS_SRGB8, impostorMips, bc3Kodiere;
    const binde = () => {
        ({ mulberry32, _vnorm, _vcross, KARTEN_GESETZ, linZuSrgb8, LIN_AUS_SRGB8, impostorMips, bc3Kodiere } = N);
    };
    binde();
    N.binde.push(binde);

    // DER ATLAS-STECKBRIEF (04.10., echte GPU): was der Maler in eine Zelle setzt, als ZAHL — damit die
    // Karte nur rastert, was der Atlas trägt. EIN Atlas, vier Zellen: 0 der Baum-Zweig (Laub-Karten der Bäume routen
    // `zelle % zellen`), 1 der Weiden-Zweig (die Strähnen der Trauerweide; BLATT_ATLAS_WEIDE), 2 der Großblatt-Zweig
    // (Strauch; BLATT_ATLAS_GROSS), 3 der Wedel (S3: die Nadel-Äste der Koniferen als Strähne; BLATT_ATLAS_WEDEL —
    // vorher Nadel-Zweiglein der Nadel-Karten, die mit der Wedel-Strähne gefallen sind). `kern` = halbe Ausdehnung
    // um die Zellmitte als Anteil der halben Zelle (Breitblatt reicht Alpha>0 höchstens bis 0,7148 — die
    // Laub-Karte schneidet auf ihn zu, gemessen verwarfen die ungeschnittenen Karten 84 % ihrer Fragmente);
    // `fuellung` = mittlere Alpha-Deckung der GANZEN Zelle (512er-Ast 05.10.: 0,1796/0,1786/0,1797 bis 0,709 — davor
    // 256er-Zweige 0,1758, Rosetten 0,1403/0,1749/0,1693; Nadel-Zweiglein 0,2537, davor die Striche 0,2446). Die
    // Nadel-Zelle reicht bis 0,92 der halben Zelle (kern 1) und wird auf ihre Zelle geschnitten — vorher blutete die
    // Spray in Zelle 2. gate:asset-contract malt den Atlas und hält jede Zahl gegen den Maler.
    // Integration 05.10.: die zweite Baum-Zelle war ein Zwilling der ersten (derselbe Zweig, derselbe Strom — Prüfer W5:
    // „die zwei Baum-Zellen sind fast gleich"); sie trägt seither den Weiden-Zweig, die Bäume lesen Zelle 0.
    const BLATT_ATLAS_BREIT = { zellen: 1, kern: 0.72, fuellung: 0.1796 };
    // Die Wedel-Zelle (S3, 09.10.): der Wedel reicht bis zum Rand der halben Zelle (kern 1), Füllung 0,2742 gemessen (gate:asset-contract
    // malt den Atlas und hält die Zahl gegen den Maler; vorher die Nadel-Zweiglein 0,2537, die Lanzette bis K58 0,2811, die Hand
    // aus Nadel-Büscheln bis L2 0,3603, die Büschel-Spitze bis L2-n1 0,2713).
    const BLATT_ATLAS_WEDEL = { zelle: 3, kern: 1, fuellung: 0.31 };
    // DIE GROSSBLATT-ZELLE (05.10.): das Blatt-Mass ist eine Eigenschaft der Art — die Baum-Karten (Zelle 0) tragen
    // das Natur-Blatt der Baeume (14 px in der 512er-Zelle), die kleine Karte des Strauchs und die gestreckte Straehne
    // der Weide trugen damit 0,026 bzw. 0,039 m (Hasel und Weide: 0,06–0,15 m). Zelle 2 traegt ihr den Zweig mit
    // doppelt so langen Blaettern (ZWEIG_GROSS); Kern wie die Baum-Zellen (dieselbe Karten-Geometrie).
    const BLATT_ATLAS_GROSS = { zelle: 2, fuellung: 0.1864 };
    // DIE WEIDEN-ZELLE (Integration 05.10.): die Strähnen der Trauerweide lasen die Großblatt-Zelle — runde Hasel-Blätter
    // an einer Weide (Prüfer W5, Bild weide-8m: ein dichter Quader aus runden Blättern). Zelle 1 trägt den Weiden-Zweig
    // (ZWEIG_WEIDE: lanzettliche Blätter, Breite 16–22 % der Länge, spitz zur Zweig-Spitze geneigt); Kern wie die
    // Baum-Zellen (dieselbe Strähnen-Geometrie).
    const BLATT_ATLAS_WEIDE = { zelle: 1, fuellung: 0.1346 };
    // DIE ZELLE des Atlas in Pixeln (05.10., dritter Schnitt des Blatt-Masses): 512 statt 256 — die Karte traegt doppelt
    // so viele Texel je Meter. Das Blatt behaelt seine Pixel (14), die Zelle traegt viermal so viele: das Blatt-Mass der
    // Welt halbiert sich bei gleicher Schaerfe je Blatt. Die Stufe 0 reist nur als BC1 (Karten-Codec, ¼ der Bytes); ein
    // Wirt ohne BC laedt die Kette ab Stufe 1 (256er-Zelle, das Byte-Mass von gestern) — `blattAtlasFracht`.
    const BLATT_ATLAS_ZELLE = 512;
    // DER BLATT-ZWEIG der Breitblatt-Zellen (05.10.), in Atlas-Pixeln (die Zelle misst BLATT_ATLAS_ZELLE): Haupt-Achse `achse`,
    // `seiten` Seitenzweige der Länge `seite` (wechselständig), an jedem `unter` Unterzweige der Länge `unterSeite`·seite,
    // Blatt-Abstand `abstand` je Achse, Blatt-Länge `laenge` (±18 %, die Spitze 8 % länger), Stiel `stiel`, Zahn-Höhe
    // `zahn` px bei `zaehne` Zähnen je Seite, `adern` Seitenadern-Paare, Rippe/Ader als Deckkraft des HELLEN Nervs,
    // `falz` = Abdunklung der geknickten Hälfte, `saum` = Abstand zum Kern-Rand, `strom` = der eigene Zufalls-Strom.
    // DAS BLATT-MASS (05.10., zweiter Schnitt): die Karte der L0 misst 2,5–3,2 m (Kante = Blattstelle × blattKarte), ein
    // Blatt von 27 px lag damit bei 0,37–0,49 m (Birke, Eiche, Buche; Natur 0,05–0,12 m). Die Karten-Zahl bleibt (die
    // Dreiecke der Krone hängen an ihr), die Füllung bleibt (die Deckung hängt an ihr) — der Zweig verzweigt sich und
    // trägt halb so lange Blätter, dreimal so viele: 0,18–0,25 m in der Welt. Dritter Schnitt (512er-Zelle): ein Ast mit
    // 9 Seitenzweigen zu je 4 Unterzweigen, ~600 Blätter von 14 px — 0,09–0,12 m in der Welt (die Natur).
    const ZWEIG_BLATT = {
        achse: 312,
        seite: 170,
        seiten: 9,
        unter: 5,
        unterSeite: 0.42,
        abstand: 5.1,
        laenge: 14,
        stiel: 2.5,
        zahn: 0.6,
        zaehne: 5,
        adern: 3,
        rippe: 0.45,
        ader: 0.26,
        falz: 0.07,
        saum: 2,
        linie: 1,
        breite: [0.5, 0.14],
        winkel: [0.7, 0.45],
        seitWinkel: [0.7, 0.35],
        strom: 0x1eaf,
    };
    // DER GROSSBLATT-ZWEIG (Zelle 2, BLATT_ATLAS_GROSS): der Zweig der 256er-Zelle von gestern, doppelt gross gemalt —
    // ~150 Blaetter von 28 px (`linie` = Faktor der Strich-Breiten).
    const ZWEIG_GROSS = {
        achse: 312,
        seite: 164,
        seiten: 6,
        unter: 2,
        unterSeite: 0.5,
        abstand: 12.4,
        laenge: 28,
        stiel: 5,
        zahn: 1.2,
        zaehne: 5,
        adern: 3,
        rippe: 0.45,
        ader: 0.26,
        falz: 0.07,
        saum: 2,
        linie: 2,
        breite: [0.5, 0.14],
        winkel: [0.7, 0.45],
        seitWinkel: [0.7, 0.35],
        strom: 0x1eb0,
    };
    // DER WEIDEN-ZWEIG (Zelle 1, BLATT_ATLAS_WEIDE; Integration 05.10.): der Bau des Großblatt-Zweigs (die Zelle füllt
    // ihren Kern gleichmäßig — ein V aus wenigen Ruten las in der Strähne als aufrechte Ähren), belaubt mit lanzettlichen
    // Blättern (`breite` = Breite/Länge [Basis, Zufall]: 0,13–0,18; `laenge` 40 px), fein gesägt, ohne Seitenadern,
    // spitz zur Ruten-Spitze geneigt (`winkel` [Basis, Zufall] rad: 0,45–0,75, die Baum-Zweige 0,7–1,15); `seitWinkel`
    // = Abgang der Seitenzweige [Basis, Zufall] rad. In der Strähne HÄNGT der Zweig (pushStraehne: der Ansatz oben).
    const ZWEIG_WEIDE = {
        achse: 312,
        seite: 164,
        seiten: 6,
        unter: 2,
        unterSeite: 0.5,
        abstand: 8.5,
        laenge: 40,
        stiel: 2,
        zahn: 0.3,
        zaehne: 12,
        adern: 0,
        rippe: 0.4,
        ader: 0.2,
        falz: 0.06,
        saum: 2,
        linie: 1.4,
        breite: [0.13, 0.05],
        winkel: [0.45, 0.3],
        seitWinkel: [0.7, 0.35],
        strom: 0x1eb1,
    };
    // DER WEDEL der Wedel-Zelle (S3, 09.10.), in Atlas-Pixeln: der Nadel-Ast einer Konifere als EIN flacher Wedel — eine
    // Rachis (Haupt-Achse) vom Ansatz (unterer Rand der Zelle: die Strähne legt ihn an den Träger) zur Spitze, daran
    // wechselständig `seiten` Zweiglein im Winkel `winkel` [Basis, Zufall] rad zur Spitze geneigt, ihre Länge fällt vom
    // Ansatz (`laenge` · Zellhalbe) zur Spitze auf 0 (die Wedel-Gestalt der Tanne von oben), jedes dicht benadelt: alle
    // `abstand` px je Seite eine Nadel von `nadel` px (±20 %), Breite `breite`, `nadelWinkel` rad nach vorn. Befund (W5,
    // Späher S3): die Nadel-Zelle trug radiale Zweiglein — auf der Krone las jeder Nadel-Ast als „kugeliges Büschel"
    // (Radial-Stern), die Nadel-Äste selbst als Röhren (Koniferen-L0 78–80 % Rinde). Der Wedel ist der Ast UND seine
    // Nadeln: die Strähne zieht ihn entlang der gewachsenen Bahn (foundry-core, budget.tree[Stufe].wedel).
    // DER UMRISS DES ZWEIGS (K58, 14.10.): die Zweiglein fielen zur Spitze auf 0 (`(1 − t)^0,85`) — der Wedel war eine
    // Lanzette mit Mittelrippe, und weil die Mips des Karten-Gesetzes die Deckung halten, las er ab 20 m als EIN Riesenblatt
    // (Augen-Befund 14.10.: „Nadelbäume als große kantige Karten"). Jetzt das Band eines Fichten-Zweigs: die Länge hält bis
    // zur Spitze und bricht stumpf (`(1 − t^stumpf)^0,5`), je Zweiglein um `streu` [Basis, Zufall] zerfranst, und statt 36 dichter
    // Zweiglein tragen 16 je `unter` Unter-Zweiglein (`unterLaenge` der Zweig-Länge): jedes Zweiglein ein eigener Sprüh-Büschel,
    // die Lücken zwischen ihnen überleben die tiefen Mips — die Karte liest als Hand aus Nadel-Büscheln, nie als Klinge.
    // DIE BÜSCHEL-SPITZE (L2, 15.10.): die Unter-Zweiglein füllten ab 0,35 jedes Zweigleins die äußere Hälfte — ab Mip 1
    // ein glattes Oval (Soll-Tafel laub-kante 0,33 an der Mess-Wiese). Jetzt 10 Zweiglein, offener (`winkel`), jedes mit
    // eigener Biegung (`biegung` [Gegen-Schwung, Zufall] rad) und ab `unterAb` in `unter` Unter-Zweiglein gefächert (Winkel
    // `unterWinkel` [Basis, Zufall], Länge `unterLaenge` × 0,6–1,4): ein Fichten-Zweig aus Büscheln mit Himmel dazwischen
    // bis Mip 3, die Kante zerfällt in Richtungen statt in parallele Striche.
    // DIE FISCHGRÄTE (L2-n1, 16.10.; Prüfer L2: ab Mip 1 lasen die Büschel als Korallen mit runden Löchern, Tanne L0 0,28):
    // 9 Unter-Zweiglein je Zweiglein mit kurzen Nadeln (9 px, Strich 2,5 px alle 2,5 px) — die Zweiglein tragen Gräten
    // statt dicker Bürsten, die Kante bleibt bis Mip 2 gezackt. Echte GPU, Tafel-Pose, dieselbe Welt (Atlas getauscht):
    // laub-kante 0,226 → 0,209 (Tanne L0 0,284 → 0,190); dickere Nadeln (3 px) 0,27, dünnere und lichtere 0,26. Der Strom
    // 0xb0a7 ist der Zweig, der auch die Mip-Deckung der Fichten-Karte hält (0xbeef 0,211, ihre Stufe 5 fiel um 4,2 %).
    const WEDEL_ZWEIG = {
        seiten: 10,
        laenge: 0.95,
        stumpf: 3,
        streu: [0.5, 0.8],
        unterLaenge: 0.45,
        unterAb: 0.3,
        unterWinkel: [0.4, 0.7],
        biegung: [0.18, 0.9],
        winkel: [0.55, 0.8],
        unter: 9,
        abstand: 2.5,
        nadel: 9,
        breite: 2.5,
        nadelWinkel: 1.05,
        rand: 0.92,
        strom: 0xb0a7,
    };

    // DER BLATT-ATLAS — EINE Quelle für jeden Leser (Studio, Foundry-Worker, Host): er trägt NUR den WERT
    // (grau-warm, Mittel ~1), die Artfarbe kommt aus der Vertex-Farbe (albedo = Vertex-Blatt × Atlas-Wert).
    // Zelle 0 = Baum-Zweig, 1 = Weiden-Zweig, 2 = Großblatt-Zweig, 3 = Nadel-Zweiglein (Koniferen). `doc` ist alles mit
    // createElement("canvas") — das document des Main-Threads oder die OffscreenCanvas-Hülle des Workers
    // (foundry-core); ohne → null. Der broadleaf-Modus (vier Breitblatt-Zellen) ist gefallen: Laub und Nadel
    // teilen EINEN Atlas, EIN Material, EINE Textur.
    function bakeLeafAtlasCanvas(doc) {
        if (!doc || typeof doc.createElement !== "function") return null;
        const cv = doc.createElement("canvas");
        const Z = BLATT_ATLAS_ZELLE;
        cv.width = 4 * Z;
        cv.height = Z;
        const x = cv.getContext("2d", { willReadFrequently: true });
        if (!x) return null;
        // Zellen 0..2 — DIE BLATT-ZWEIGE (05.10., Pflanzen-Nahbild; 0 Baum, 1 Weide, 2 Großblatt). Befund (Blick-Tour V18.530, Bild 05; Kartenmaß): eine
        // Zelle trug 8–9 Blätter von 76–106 px in einem Kern von 184 px — ein Blatt war die halbe Karte, in der Welt
        // 1–1,7 m lang (Eiche, Skala 3,4), flach, mit einer harten dunklen Mittelrippe (Wert 0,4). Jetzt malt jede Zelle
        // einen ZWEIG wie eine Laub-Karte der Profis: eine leicht gebogene Achse mit wechselständigen Seiten- und
        // Unterzweigen, ~150 Blätter von `laenge` px (ZWEIG_BLATT: das Blatt-Maß der Welt 0,18–0,25 m — die Füllung
        // bleibt im Steckbrief-Band, die Karten-Zahl bleibt), jedes mit gesägtem Rand (`zaehne` je Seite), weicher
        // HELLER Mittelrippe und Seitenadern (der Blattnerv ist heller als die Spreite), einer Falz-Hälfte (die Spreite
        // ist zur Rippe geknickt, die eine Seite fängt weniger Licht) und dem Verlauf Stiel → Spitze. Alles bleibt im
        // Kern (Steckbrief).
        let ZB = ZWEIG_BLATT; // je Zelle ihr Zweig (Baum ZWEIG_BLATT, Weide ZWEIG_WEIDE, Grossblatt ZWEIG_GROSS)
        let rb = mulberry32(ZB.strom);
        const rand = BLATT_ATLAS_BREIT.kern * (Z / 2) - ZB.saum; // halbe Kante des Kerns in px, abzüglich Saum
        const blatt = (bx, by, rot, L, W, v) => {
            // Ein Blatt mit Stiel: Basis (bx, by), Achse in Richtung rot (Bogenmaß, 0 = nach oben), Länge L ohne Stiel.
            const cs = (r, gg, bb, a) =>
                "rgba(" +
                Math.min(255, Math.round(r * v)) +
                "," +
                Math.min(255, Math.round(gg * v)) +
                "," +
                Math.min(255, Math.round(bb * v)) +
                "," +
                a +
                ")";
            x.save();
            x.translate(bx, by);
            x.rotate(rot);
            x.strokeStyle = cs(178, 186, 150, 1);
            x.lineWidth = 0.9 * ZB.linie;
            x.beginPath();
            x.moveTo(0, 0);
            x.lineTo(0, -ZB.stiel);
            x.stroke();
            x.translate(0, -ZB.stiel);
            // Kontur: die Spreite ist am breitesten bei ~40 % (eiförmig), gesägt — jeder Zahn steigt zur Spitze hin an
            // und fällt hart ab.
            const N = 18,
                pts = [];
            for (let s = 1; s >= -1; s -= 2)
                for (let k = 0; k <= N; k++) {
                    const t = s > 0 ? k / N : 1 - k / N;
                    const huelle = Math.pow(Math.sin(Math.PI * Math.pow(t, 0.72)), 0.9);
                    const z = (t * ZB.zaehne) % 1;
                    const w = huelle * W * 0.5 + ZB.zahn * z * Math.sin(Math.PI * Math.min(1, t * 1.15));
                    pts.push([s * w, -t * L]);
                }
            const g = x.createLinearGradient(0, 0, 0, -L);
            g.addColorStop(0, cs(206, 218, 182, 1));
            g.addColorStop(0.55, cs(232, 242, 214, 1));
            g.addColorStop(1, cs(244, 250, 230, 1));
            x.fillStyle = g;
            x.beginPath();
            x.moveTo(pts[0][0], pts[0][1]);
            for (let k = 1; k < pts.length; k++) x.lineTo(pts[k][0], pts[k][1]);
            x.closePath();
            x.fill();
            // Die Falz: die linke Spreiten-Hälfte liegt flacher zum Licht (dunkler, weich).
            x.save();
            x.clip();
            x.fillStyle = "rgba(0,0,0," + ZB.falz + ")";
            x.fillRect(-W, -L, W, L);
            // Seitenadern (paarig, zur Spitze geneigt) und die Mittelrippe — HELLER als die Spreite, weich.
            x.strokeStyle = cs(250, 255, 238, ZB.ader);
            x.lineWidth = 0.5 * ZB.linie;
            for (let k = 1; k <= ZB.adern; k++) {
                const t = k / (ZB.adern + 1),
                    y0 = -t * L * 0.92,
                    lw = W * 0.5 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.72)), 0.9);
                x.beginPath();
                x.moveTo(0, y0);
                x.lineTo(lw * 0.92, y0 - lw * 0.7);
                x.moveTo(0, y0);
                x.lineTo(-lw * 0.92, y0 - lw * 0.7);
                x.stroke();
            }
            x.strokeStyle = cs(250, 255, 238, ZB.rippe);
            x.lineWidth = 0.7 * ZB.linie;
            x.beginPath();
            x.moveTo(0, 0);
            x.lineTo(0, -L * 0.9);
            x.stroke();
            x.restore();
            x.restore();
        };
        const zweige = [];
        for (let c = 0; c < BLATT_ATLAS_BREIT.zellen; c++) zweige.push([c, ZWEIG_BLATT]);
        zweige.push([BLATT_ATLAS_WEIDE.zelle, ZWEIG_WEIDE]);
        zweige.push([BLATT_ATLAS_GROSS.zelle, ZWEIG_GROSS]);
        for (const [c, zb] of zweige) {
            if (zb !== ZB) rb = mulberry32(zb.strom); // jeder Zweig-Typ sein eigener Strom
            ZB = zb;
            const ox = c * Z + Z / 2,
                oy = Z / 2;
            // Die Achsen des Zweigs: die Haupt-Achse von unten nach oben (leicht gebogen) und je Zelle ihre
            // Seitenzweige, wechselständig. Jede Achse: Punkte p(t), Richtung d(t).
            const achsen = [];
            const bx = ox + (rb() - 0.5) * (Z / 16),
                by = oy + ZB.achse * 0.55,
                kr = (rb() - 0.5) * Z * 0.133;
            const haupt = (t) => [bx + kr * Math.sin(Math.PI * t), by - ZB.achse * t];
            achsen.push({ p: haupt, rot0: 0, len: ZB.achse, dicke: 1.6 * ZB.linie });
            const nSeit = ZB.seiten;
            for (let k = 0; k < nSeit; k++) {
                const t0 = 0.12 + (0.66 * k) / Math.max(1, nSeit - 1) + (rb() - 0.5) * 0.06,
                    s = (k + c) % 2 ? 1 : -1,
                    w = s * (ZB.seitWinkel[0] + rb() * ZB.seitWinkel[1]),
                    L = ZB.seite * (0.8 + rb() * 0.3) * (1 - 0.35 * t0),
                    p0 = haupt(t0);
                const seite = (t) => [p0[0] + Math.sin(w) * L * t, p0[1] - Math.cos(w) * L * t];
                achsen.push({ p: seite, rot0: w, len: L, dicke: 1.1 * ZB.linie });
                // Die Unterzweige: wechselständig am Seitenzweig, zur Spitze geneigt.
                for (let u = 0; u < ZB.unter; u++) {
                    const tu = (u + 1) / (ZB.unter + 1) + (rb() - 0.5) * 0.1,
                        su = (u + k) % 2 ? 1 : -1,
                        wu = w + su * (0.55 + rb() * 0.3),
                        Lu = L * ZB.unterSeite * (0.8 + rb() * 0.4) * (1 - 0.4 * tu),
                        q0 = seite(tu);
                    achsen.push({
                        p: (t) => [q0[0] + Math.sin(wu) * Lu * t, q0[1] - Math.cos(wu) * Lu * t],
                        rot0: wu,
                        len: Lu,
                        dicke: 0.8 * ZB.linie,
                    });
                }
            }
            // Der Zweig bleibt im Kern (Steckbrief): Holz und Blatt schneiden auf das Kern-Quadrat der Zelle.
            x.save();
            x.beginPath();
            x.rect(ox - rand, oy - rand, 2 * rand, 2 * rand);
            x.clip();
            // Erst das Holz (hinten), dann die Blätter.
            x.strokeStyle = "rgba(150,142,112,1)";
            x.lineCap = "round";
            for (const a of achsen) {
                x.lineWidth = a.dicke;
                x.beginPath();
                const p0 = a.p(0);
                x.moveTo(p0[0], p0[1]);
                for (let k = 1; k <= 8; k++) {
                    const q = a.p(k / 8);
                    x.lineTo(q[0], q[1]);
                }
                x.stroke();
            }
            x.lineCap = "butt";
            for (const a of achsen) {
                const nB = Math.max(2, Math.round(a.len / ZB.abstand));
                for (let k = 0; k <= nB; k++) {
                    const t = k === nB ? 1 : (k + 0.5) / (nB + 0.5),
                        q = a.p(t),
                        q2 = a.p(Math.min(1, t + 0.02)),
                        q1 = a.p(Math.max(0, t - 0.02));
                    const dr = Math.atan2(q2[0] - q1[0], -(q2[1] - q1[1])); // Achsen-Richtung (0 = nach oben)
                    const s = k % 2 ? 1 : -1;
                    const rot = k === nB ? dr : dr + s * (ZB.winkel[0] + rb() * ZB.winkel[1]);
                    let L = ZB.laenge * (0.82 + rb() * 0.36) * (k === nB ? 1.08 : 1);
                    const W = L * (ZB.breite[0] + rb() * ZB.breite[1]),
                        v = 0.86 + rb() * 0.3;
                    // Im Kern bleiben: das Blatt kürzt sich, bis Spitze und Flanken im Rand liegen (sonst fällt es).
                    const reicht = (Lx) => {
                        const ex = Math.sin(rot),
                            ey = -Math.cos(rot);
                        for (const f of [0.4, 1]) {
                            const r = (ZB.stiel + Lx * f) * 1,
                                h = f < 1 ? W * 0.5 + ZB.zahn : 0;
                            for (const sg of [-1, 1]) {
                                const px = q[0] + ex * r + sg * -ey * h - ox,
                                    py = q[1] + ey * r + sg * ex * h - oy;
                                if (Math.abs(px) > rand || Math.abs(py) > rand) return false;
                            }
                        }
                        return true;
                    };
                    while (L > ZB.laenge * 0.5 && !reicht(L)) L *= 0.9;
                    if (!reicht(L)) continue;
                    blatt(q[0], q[1], rot, L, Math.min(W, L * 0.64), v);
                }
            }
            x.restore();
        }
        // Zelle 3 — DER WEDEL (Wert-only, WEDEL_ZWEIG) für die Nadel-Äste der Koniferen (L0 distal, L1 ganz, als Strähne),
        // auf IHRE Zelle geschnitten: die Rachis vom Ansatz (unten) zur Spitze (oben), wechselständige benadelte
        // Zweiglein, deren Länge zur Spitze fällt — jede Nadel ein kurzer Strich schräg nach vorn, je Achse EIN Pfad.
        {
            const WZ = WEDEL_ZWEIG;
            const rg = mulberry32(WZ.strom); // eigener Strom (verbraucht kein Welt-RNG)
            const z0 = BLATT_ATLAS_WEDEL.zelle * Z;
            const ox = z0 + Z / 2,
                halbe = (Z / 2) * WZ.rand,
                yA = Z / 2 + halbe,
                yS = Z / 2 - halbe;
            x.save();
            x.beginPath();
            x.rect(z0, 0, Z, Z);
            x.clip();
            x.lineCap = "round";
            // Eine Achse (Start p0, Richtung w — 0 = zur Spitze —, Länge L, Krümmung k): das Holz und ihre Nadeln.
            const achse = (p0, w, L, k, dicke, nadelMul) => {
                const p = (t) => {
                    const a = w + k * t;
                    return [p0[0] + Math.sin(a) * L * t, p0[1] - Math.cos(a) * L * t];
                };
                x.strokeStyle = "rgba(150,142,112,1)";
                x.lineWidth = dicke;
                x.beginPath();
                x.moveTo(p0[0], p0[1]);
                for (let i = 1; i <= 6; i++) {
                    const q = p(i / 6);
                    x.lineTo(q[0], q[1]);
                }
                x.stroke();
                const v = 0.84 + rg() * 0.24;
                x.strokeStyle =
                    "rgba(" + Math.round(236 * v) + "," + Math.round(244 * v) + "," + Math.round(224 * v) + ",1)";
                x.lineWidth = WZ.breite;
                x.beginPath();
                const n = Math.max(2, Math.round(L / WZ.abstand));
                for (let i = 0; i < n; i++) {
                    const t = (i + 0.5) / n,
                        q = p(t),
                        a = w + k * t;
                    for (const sg of [-1, 1]) {
                        const r = a + sg * (WZ.nadelWinkel + (rg() - 0.5) * 0.4),
                            l = WZ.nadel * nadelMul * (0.8 + rg() * 0.4) * (1 - 0.3 * t);
                        x.moveTo(q[0], q[1]);
                        x.lineTo(q[0] + Math.sin(r) * l, q[1] - Math.cos(r) * l);
                    }
                }
                x.stroke();
                return p;
            };
            // Die Rachis (leicht gebogen) trägt die Zweiglein; ihre eigenen Nadeln sind kürzer (sie liegt im Wedel).
            const kr = (rg() - 0.5) * 0.12;
            const rachis = achse([ox, yA], 0, yA - yS, kr, 2.2, 0.8);
            for (let i = 0; i < WZ.seiten; i++) {
                const t = 0.04 + (0.9 * (i + 0.5)) / WZ.seiten,
                    sg = i % 2 ? 1 : -1,
                    q = rachis(t),
                    w = kr * t + sg * (WZ.winkel[0] + rg() * WZ.winkel[1]),
                    L =
                        halbe *
                        WZ.laenge *
                        Math.pow(1 - Math.pow(t, WZ.stumpf), 0.5) *
                        (WZ.streu[0] + rg() * WZ.streu[1]);
                if (L < WZ.nadel) continue;
                const kz = -sg * WZ.biegung[0] + (rg() - 0.5) * WZ.biegung[1];
                const pz = achse(q, w, L, kz, 1.3, 1);
                // Unter-Zweiglein am äußeren Teil der langen Zweiglein: die Spitze des Zweigleins fächert zum Büschel.
                for (let u = 0; u < WZ.unter && L > 6 * WZ.nadel; u++) {
                    const tu = WZ.unterAb + ((0.9 - WZ.unterAb) * u) / Math.max(1, WZ.unter - 1),
                        su = (u + i) % 2 ? 1 : -1;
                    achse(
                        pz(tu),
                        w + kz * tu + su * (WZ.unterWinkel[0] + rg() * WZ.unterWinkel[1]),
                        L * WZ.unterLaenge * (0.6 + rg() * 0.8) * (1 - 0.4 * tu),
                        (rg() - 0.5) * WZ.biegung[1],
                        0.9,
                        0.9
                    );
                }
            }
            x.restore();
        }
        return cv;
    }

    // DAS ATLAS-BILD (04.10., W5; S7: EIN Mip-Gesetz): was jeder Leser als TEXTUR hochlädt — die gemalte Leinwand,
    // gelesen und für die GPU vorbereitet, mit ihrer ganzen Mip-Kette. Befund (Lab, echte GPU): die Leinwand reicht
    // ungerade Alpha-Texel mit der Farbe 0 (schwarz) weiter — die bilineare Filterung und die Mips mischten dieses Schwarz
    // in jeden Rand (die 4-px-Nadelstriche lasen auf Armlänge mit 47 % ihrer Albedo), und die Box-Mips mittelten die
    // dünnen Striche unter die Alpha-Schwelle (Nadel-Deckung 0,24 → 0,14 auf Stufe 4). Darum:
    //   (1) jede Zelle trägt dasselbe lineare Mittel `wert` ihrer deckenden Texel (Alpha ≥ 0,5) — gleichgezogen auf
    //       das kleinste Zell-Mittel je Kanal (nur abwärts skaliert, kein Kappen);
    //   (2) die Mips sind die des Karten-Gesetzes (impostorMips, die vier Zellen als Ansichten NEBENEINANDER): je Zelle
    //       und Stufe deckt derselbe Texel-Anteil wie auf Stufe 0, die nicht deckenden Texel tragen `wert` (der Atlas
    //       „blutet"), Stufe 0 behält die Kantenglättung des Malers; unter einem Texel je Zelle mitteln die letzten
    //       Stufen die Box (die Kette reicht bis 1×1, sonst ist die Textur unvollständig);
    //   (3) die Zeilen liegen in Textur-Ordnung (Zeile 0 = v 0 = der untere Leinwand-Rand, wie eine Leinwand-Textur
    //       mit flipY), damit jede Karte dieselben UV liest wie zuvor.
    // Leser (Studio-Stoff, Host-Stoff) laden `mips` (Stufe 0 = `daten`) und teilen die Atlas-Farbe durch `wert`: der
    // Atlas trägt NUR den Wert um 1, die Albedo der Karte ist im Mittel die Vertex-Farbe (FARB-GESETZ) — wie die
    // Klinge. Ohne Leinwand → null.
    // Die zwei Schleifen über die Leinwand als kleine Kerne (w28-blatt-atlas-kalt; der Grund steht an `mipBox`): das lineare
    // Mittel der deckenden Texel der Spalten [xa, xb) — oder 1, 1, 1 — und eine Zeile der Stufe 0 (`gleich` · `leer`).
    function atlasMittel(px, W, H, xa, xb, LIN) {
        let n = 0,
            s0 = 0,
            s1 = 0,
            s2 = 0;
        for (let y = 0; y < H; y++)
            for (let x = xa; x < xb; x++) {
                const i = (y * W + x) * 4;
                if (px[i + 3] < 128) continue;
                n++;
                s0 += LIN[px[i]];
                s1 += LIN[px[i + 1]];
                s2 += LIN[px[i + 2]];
            }
        return n ? [s0 / n, s1 / n, s2 / n] : [1, 1, 1];
    }
    function atlasZeile(px, lin, i, o, W, zelle, gleich, leer) {
        for (let x = 0; x < W; x++, i += 4, o += 4) {
            const a = px[i + 3];
            if (a >= 128) {
                const t = zelle[x] * 768;
                lin[o] = gleich[t + px[i]];
                lin[o + 1] = gleich[t + 256 + px[i + 1]];
                lin[o + 2] = gleich[t + 512 + px[i + 2]];
            } else {
                lin[o] = leer[0];
                lin[o + 1] = leer[1];
                lin[o + 2] = leer[2];
            }
            lin[o + 3] = a;
        }
    }
    function bakeLeafAtlasBild(doc) {
        const cv = bakeLeafAtlasCanvas(doc);
        if (!cv) return null;
        const W = cv.width,
            H = cv.height,
            Z = W / 4;
        const px = cv.getContext("2d").getImageData(0, 0, W, H).data;
        const LIN = new Float32Array(256);
        for (let c = 0; c < 256; c++) {
            const v = c / 255;
            LIN[c] = v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
        }
        const mittel = [];
        for (let c = 0; c < 4; c++) mittel.push(atlasMittel(px, W, H, c * Z, (c + 1) * Z, LIN));
        const wert = [0, 1, 2].map((k) => Math.min(mittel[0][k], mittel[1][k], mittel[2][k], mittel[3][k]));
        // Stufe 0 linear in Textur-Ordnung: deckend gleichgezogen, sonst `wert`; Alpha roh. Das Byte eines deckenden Texels
        // hängt nur an (Zelle, Kanal, Leinwand-Byte): die 4 · 3 · 256 Werte stehen EINMAL in der Tafel `gleich`, mit derselben
        // Formel gerechnet, die bis w28-blatt-atlas-kalt je Texel und Kanal lief (eine Million Texel, drei Rundungen je Texel)
        const gleich = new Uint8Array(4 * 3 * 256),
            leer = new Uint8Array(3),
            zelle = new Uint8Array(W);
        for (let c = 0; c < 4; c++)
            for (let k = 0; k < 3; k++)
                for (let b = 0; b < 256; b++)
                    gleich[(c * 3 + k) * 256 + b] = Math.round(Math.min(1, (LIN[b] * wert[k]) / mittel[c][k]) * 255);
        for (let k = 0; k < 3; k++) leer[k] = Math.round(Math.min(1, wert[k]) * 255);
        for (let x = 0; x < W; x++) zelle[x] = Math.min(3, Math.floor(x / Z));
        const lin = new Uint8Array(W * H * 4);
        for (let y = 0; y < H; y++) atlasZeile(px, lin, y * W * 4, (H - 1 - y) * W * 4, W, zelle, gleich, leer);
        const ms = impostorMips(lin, W, H, 4, 0.5, 64, { quer: true, blut: wert, alphaRoh: true, glatt: true });
        const mips = ms.stufen.map((st) => ({ data: st.data, width: st.w, height: st.h }));
        // Unter einem Texel je Zelle: die Box (gerade Alpha), bis 1×1.
        let t = mips[mips.length - 1];
        while (t.width > 1 || t.height > 1) {
            const w2 = Math.max(1, t.width >> 1),
                h2 = Math.max(1, t.height >> 1),
                d = new Uint8Array(w2 * h2 * 4);
            for (let y = 0; y < h2; y++)
                for (let x = 0; x < w2; x++)
                    for (let k = 0; k < 4; k++) {
                        let sm = 0;
                        for (let dy = 0; dy < 2; dy++)
                            for (let dx = 0; dx < 2; dx++)
                                sm +=
                                    t.data[
                                        (Math.min(t.height - 1, 2 * y + dy) * t.width +
                                            Math.min(t.width - 1, 2 * x + dx)) *
                                            4 +
                                            k
                                    ];
                        d[(y * w2 + x) * 4 + k] = Math.round(sm / 4);
                    }
            t = { data: d, width: w2, height: h2 };
            mips.push(t);
        }
        return { breite: W, hoehe: H, daten: mips[0].data, mips: mips, wert: wert };
    }

    // DIE FRACHT DES BLATT-ATLAS (05.10.): was der Wirt als Textur laedt, je Format EINE Stufe desselben Bilds —
    //   bc    die Kette ab Stufe 0 (512er-Zelle) als BC3-sRGB (K20: bc3Kodiere, 16 B je 4×4 — die glatte Alpha der Kette reist mit;
    //         der alphaTest des Laub-Stoffs schneidet zwischen den Texeln), bis die Zelle KARTEN_GESETZ.minSeite misst;
    //   rgba  die Kette ab Stufe 1 (256er-Zelle) — der Wirt ohne BC laedt die Bytes von gestern (1,3 MB statt 5,3 MB).
    // DIE FRACHT IST VORMULTIPLIZIERT, in JEDEM Format (das Karten-Gesetz, KARTEN_GESETZ): BC1 kann es nicht anders —
    // sein Index 3 ist transparent SCHWARZ —, die rgba-Kette traegt dasselbe Gesetz (rgb · alpha, linear; ein Texel
    // ohne Deckung ist 0,0,0,0), und der EINE Leser der Welt (`_blattAtlasProbe`) teilt das gefilterte rgb durch alpha:
    // das alpha-gewichtete Mittel der deckenden Texel, kein dunkler Saum auf keiner Stufe. Befund (Pruefer W5, 05.10.):
    // die BC1-Kette ohne Teilen las das Laub 4–22 % dunkler als Labor und L2-Karte (Zelle 512 → 4 px: Y 0,956 → 0,78).
    // Das Labor (foundry-core) liest das BLUTENDE Bild selbst (bakeLeafAtlasBild), nie die Fracht.
    // `mitBc` false: nur rgba (wer nie BC laedt, kodiert nie). Leser: die Transport-Schale des Foundry-Workers
    // (das Buch) und der Wirt, der vor dem Buch malt (`_ensureFoliageClusterAtlas`). Ohne Bild → null.
    // DIE TAFEL DER VORMULTIPLIKATION (w28-blatt-atlas-kalt): das vormultiplizierte Byte hängt nur an (Alpha, Farb-Byte) —
    // 254 · 256 Werte, je Fracht EINMAL mit der Formel gerechnet, die bis dahin je Texel und Kanal lief (eine Potenz je
    // Kanal jedes Texels mit Teil-Deckung, und jede Stufe ab 1 zweimal: für die rgba-Kette und für die BC-Kette). Kein
    // Zustand im Kern: die Tafel lebt im Ruf (die Fracht entsteht einmal je Boot).
    function vorTafel() {
        const t = new Uint8Array(65536);
        for (let a = 1; a < 255; a++)
            for (let b = 0; b < 256; b++) t[(a << 8) | b] = linZuSrgb8((LIN_AUS_SRGB8[b] * a) / 255);
        return t;
    }
    function blattAtlasFracht(bild, mitBc) {
        if (!bild || !Array.isArray(bild.mips) || bild.mips.length < 2) return null;
        const T = vorTafel();
        const vor = (m) => {
            const d = new Uint8Array(m.data);
            for (let i = 0; i < d.length; i += 4) {
                const a = d[i + 3];
                if (a === 255) continue;
                if (a === 0) {
                    d[i] = d[i + 1] = d[i + 2] = 0;
                    continue;
                }
                const t = a << 8;
                d[i] = T[t | d[i]];
                d[i + 1] = T[t | d[i + 1]];
                d[i + 2] = T[t | d[i + 2]];
            }
            return { data: d, width: m.width, height: m.height };
        };
        const r = bild.mips.slice(1).map(vor);
        const out = { wert: bild.wert, rgba: { breite: r[0].width, hoehe: r[0].height, mips: r }, bc: null };
        if (mitBc !== false) {
            // BC3 (K20): die glatte Alpha der Kette reist mit (BC1 schnitt sie an 128 auf ein Bit), die Farbe
            // vormultipliziert wie die rgba-Kette. Die Kette endet, bevor eine Zellzeile unter vier Blöcke fällt: der
            // Vier-Farben-Block trägt die vormultiplizierte Farbe von Texeln sehr verschiedener Deckung nicht (die 8er-Zelle
            // las 7 % zu dunkel, gate:pflanzen-nah (F)); jenseits liest die Welt die letzte Stufe — die L1 endet bei λ ≈ 3.
            // Die vormultiplizierte Stufe ab 1 ist die der rgba-Kette (`r`, EINMAL gerechnet): der Kodierer liest sie nur.
            const bc = [];
            for (let i = 0; i < bild.mips.length; i++) {
                const m = bild.mips[i];
                if (m.width / 4 < 4 * KARTEN_GESETZ.minSeite || m.height < 4 * KARTEN_GESETZ.minSeite) break;
                const v = i ? r[i - 1] : vor(m);
                bc.push({ data: bc3Kodiere(v.data, m.width, m.height), width: m.width, height: m.height });
            }
            out.bc = { format: "bc3", breite: bild.breite, hoehe: bild.hoehe, mips: bc };
        }
        return out;
    }

    // DAS NEUE KLEID Welle 1 — DIE LAUB-GEOMETRIE aus der Vorlage (`pushLeafClusterQuad`, byte-
    // treu): ein Quad je Blatt (2 Dreiecke), die Achsen aus dir/up + Roll aus phase, die UV in
    // die Atlas-Zelle geroutet. REIN (plain Arrays raus) — der Aufrufer (Main + Portal) wickelt
    // sie in eine BufferGeometry + hängt sein Material an (das dieselben Attribute liest). Die
    // Attribute: position/normal/color/uv — der Wind liest die Gestalt selbst (`windAusschlag`), kein Schwung-Attribut.
    // `leaves`: [{pos:[x,y,z], dir:[..], up:[..], scale, needle, phase}] (aus growSkeleton; phase dreht das Quad).
    // `opts`: { leafColor:[r,g,b] 0..1, scale (Breitblatt ~2.35), needleScale (~1.3), cell (erzwingt die Zelle),
    //          kern (Atlas-Kern der Breitblatt-Zellen, `BLATT_ATLAS_BREIT.kern`; ohne = 1, die ganze Zelle) }.
    // Der Kern schneidet Quad UND UV um die Zellmitte gleich zu: jeder verbleibende Punkt liest dasselbe
    // Texel wie vorher (bildgleich), nur der leere Rand wird nicht mehr gerastert. Nadel-Karten bleiben ganz.
    function buildFoliageQuads(leaves, opts) {
        opts = opts || {};
        const col = opts.leafColor || [0.0685, 0.1946, 0.0252]; // 0x4a7a2c als sRGB-Absicht (Farb-Gesetz)
        const bScale = opts.scale != null ? opts.scale : 2.35;
        const nScale = opts.needleScale != null ? opts.needleScale : 1.3;
        const kern = opts.kern != null ? opts.kern : 1;
        if (!(kern > 0 && kern <= 1)) throw new Error("buildFoliageQuads: kern muss in (0, 1] liegen, ist " + kern);
        const list = leaves || [];
        const M = list.length;
        const positions = new Float32Array(M * 4 * 3);
        const normals = new Float32Array(M * 4 * 3);
        const colors = new Float32Array(M * 4 * 3);
        const uvs = new Float32Array(M * 4 * 2);
        const indices = new Uint32Array(M * 6);
        const corner = [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
        ];
        let vw = 0,
            iw = 0,
            qi = 0;
        for (let li = 0; li < M; li++) {
            const l = list[li];
            if (!l || !l.pos || !l.dir) continue;
            const e1 = _vnorm([l.dir[0], l.dir[1], l.dir[2]]);
            const up = l.up && Math.abs(l.up[0]) + Math.abs(l.up[1]) + Math.abs(l.up[2]) > 1e-4 ? l.up : [0, 1, 0];
            let r = _vcross(up, e1);
            let rl = Math.hypot(r[0], r[1], r[2]);
            if (rl < 1e-4) {
                r = _vcross([1, 0, 0], e1);
                rl = Math.hypot(r[0], r[1], r[2]) || 1e-9;
            }
            r = [r[0] / rl, r[1] / rl, r[2] / rl];
            const ph = l.phase || 0;
            const roll = Math.sin(ph * 3.7) * 0.45,
                ca = Math.cos(roll),
                sa = Math.sin(roll);
            const r1 = [e1[0] * ca + r[0] * sa, e1[1] * ca + r[1] * sa, e1[2] * ca + r[2] * sa];
            const r2 = [r[0] * ca - e1[0] * sa, r[1] * ca - e1[1] * sa, r[2] * ca - e1[2] * sa];
            // Die Normale zweier orthonormaler Achsen: eine Komponente, die mathematisch 0 ist, bleibt als
            // Auslöschungs-Rest (~1e-18) stehen — und dessen Wert hängt am letzten Bit von sin/cos, das die
            // Plattformen verschieden runden (V8: Linux glibc-libm, Windows fdlibm). float32 trägt den Rest
            // exakt: tanne-s12345-L1 Quad 95 war y = 2,17e-18 (Windows) gegen 3,14e-18 (Linux-CI). Reste unter
            // 1e-9 sind kein Gesetz, sondern Rauschen — sie werden 0, die Karte ist auf jeder Plattform bitgleich.
            const nrm = _vnorm(_vcross(r1, r2)).map((c) => (Math.abs(c) < 1e-9 ? 0 : c));
            const needle = !!l.needle;
            // opts.cell erzwingt die Atlas-Zelle (die Studio-Karten routen sie je Blatt); ohne opts.cell der
            // Zyklus des Steckbriefs (Nadel → ihre Zelle, sonst li % Breitblatt-Zellen).
            const cell =
                opts.cell != null ? opts.cell : needle ? BLATT_ATLAS_WEDEL.zelle : li % BLATT_ATLAS_BREIT.zellen;
            const k = needle ? BLATT_ATLAS_WEDEL.kern : kern;
            const s = (l.scale || 0.5) * (needle ? nScale : bScale) * 0.5 * k;
            // k = 1: u0 = cell·0.25, u1 = u0 + 0.25, v 0..1 — exakt die alten Werte (Byte-Treue ohne Kern).
            const u0 = cell * 0.25 + 0.125 * (1 - k),
                u1 = u0 + 0.25 * k,
                v0 = 0.5 * (1 - k),
                v1 = v0 + k;
            const base = qi * 4;
            for (let i = 0; i < 4; i++) {
                const cx = corner[i][0] * s,
                    cy = corner[i][1] * s;
                const v3 = vw * 3;
                positions[v3] = l.pos[0] + r1[0] * cx + r2[0] * cy;
                positions[v3 + 1] = l.pos[1] + r1[1] * cx + r2[1] * cy;
                positions[v3 + 2] = l.pos[2] + r1[2] * cx + r2[2] * cy;
                normals[v3] = nrm[0];
                normals[v3 + 1] = nrm[1];
                normals[v3 + 2] = nrm[2];
                colors[v3] = col[0];
                colors[v3 + 1] = col[1];
                colors[v3 + 2] = col[2];
                uvs[vw * 2] = i === 0 || i === 3 ? u0 : u1;
                uvs[vw * 2 + 1] = i < 2 ? v0 : v1;
                vw++;
            }
            indices[iw++] = base;
            indices[iw++] = base + 1;
            indices[iw++] = base + 2;
            indices[iw++] = base;
            indices[iw++] = base + 2;
            indices[iw++] = base + 3;
            qi++;
        }
        return { positions, normals, colors, uvs, indices, count: qi };
    }

    // DIE NORMALE DER KRONE (K68, Soll-Tafel laub): jede Karte der Krone lichtet mit der Normale des Kronen-Ellipsoids an
    // ihrer Stelle — der Gradient von Σ((p − c)/r)² über die Kartenwolke (c die Mitte, r die halben Ausdehnungen, mindestens
    // KRONEN_NORMALE.rMin) —, gemischt mit ihrer eigenen, zur Außenseite gewendeten Karten-Normale (Anteil KRONEN_NORMALE.karte):
    // die Krone hat eine Licht- und eine Schattenseite und liest als Volumen, nie als Stapel flacher Tafeln (SpeedTree,
    // Kugel-Normalen der Laub-Karten). Bis K68 trug jede Karte ihre flache Normale (buildFoliageQuads): je Karte EIN Ton, die
    // Nachbar-Karte im Gegenlicht schwarz neben einer im Licht. `teile`: [{ pos, nor }] (Float32Arrays je Geometrie, xyz je
    // Ecke), gemeinsam EINE Krone; die Normalen werden an Ort und Stelle überschrieben. Rein, kein THREE.
    // DIE PARTIEN DER KRONE (T2, 16.10.): trägt ein Teil seine Partie (`partie`, die Lauf-Id aus kronenPartien), lichtet jede
    // Partie als ihr EIGENES Ellipsoid — die Laubkrone liest als Ast-Partien mit je einer Licht- und Schattenseite, nie als
    // EIN Ballen (Spike T1: wie viel der Kronen-Helligkeit ein glattes Feld erklärt, Licht-R² 1-m-Blöcke, je Partie der Tiefe 2
    // 0,31–0,48 statt 0,83–0,93; das Soll-Bild 01 trägt 0,16–0,21). Teile ohne Partie bilden zusammen EINE Krone (Nadel,
    // Strauch, Trauer-Vorhang — bitgleich zu K68).
    const KRONEN_NORMALE = { karte: 0.3, rMin: 0.25, tiefe: 2 };
    function kronenNormalen(teile, opts) {
        const karte = opts && opts.karte != null ? opts.karte : KRONEN_NORMALE.karte;
        const rMin = opts && opts.rMin != null ? opts.rMin : KRONEN_NORMALE.rMin;
        const gruppen = new Map();
        for (const t of teile || []) {
            const k = t.partie == null ? -1 : t.partie;
            if (!gruppen.has(k)) gruppen.set(k, []);
            gruppen.get(k).push(t);
        }
        let n = 0;
        for (const g of gruppen.values()) n += kronenEllipsoid(g, karte, rMin);
        return n;
    }
    // Die Partie jedes Laufs eines gewachsenen Skeletts (`runMeta`, growSkeleton): sein Vorfahr der Tiefe `tiefe`
    // (KRONEN_NORMALE.tiefe; der Stamm-Lauf 0 hat Tiefe 0, jede Gabel eine mehr) — ein flacher sitzender Lauf ist seine
    // eigene. Die Eiche trägt so 12–16 Partien. Rückgabe: (run) → Partie. Leser: foundry-core (die Laub-Teile vor der Normale
    // der Krone) und gate:pflanzen-nah (V, je Partie).
    function kronenPartien(runMeta, tiefe) {
        const T = tiefe == null ? KRONEN_NORMALE.tiefe : tiefe;
        const M = runMeta || {};
        const memo = new Map();
        return (r) => {
            let p = memo.get(r);
            if (p !== undefined) return p;
            let d = 0;
            for (let x = r; x > 0 && M[x]; x = M[x].parentRun) d++;
            p = r;
            for (; d > T; d--) p = M[p].parentRun;
            memo.set(r, p);
            return p;
        };
    }
    function kronenEllipsoid(teile, karte, rMin) {
        const mn = [Infinity, Infinity, Infinity],
            mx = [-Infinity, -Infinity, -Infinity];
        for (const t of teile || [])
            for (let i = 0; i + 2 < t.pos.length; i += 3)
                for (let a = 0; a < 3; a++) {
                    const v = t.pos[i + a];
                    if (v < mn[a]) mn[a] = v;
                    if (v > mx[a]) mx[a] = v;
                }
        if (!(mx[0] >= mn[0])) return 0;
        const c = [0, 1, 2].map((a) => (mn[a] + mx[a]) / 2);
        const r2 = [0, 1, 2].map((a) => Math.pow(Math.max((mx[a] - mn[a]) / 2, rMin), 2));
        let n = 0;
        for (const t of teile) {
            const P = t.pos,
                N = t.nor;
            for (let i = 0; i + 2 < P.length; i += 3) {
                let dx = (P[i] - c[0]) / r2[0],
                    dy = (P[i + 1] - c[1]) / r2[1],
                    dz = (P[i + 2] - c[2]) / r2[2];
                const dl = Math.hypot(dx, dy, dz);
                if (dl < 1e-9) {
                    dx = 0;
                    dy = 1;
                    dz = 0;
                } else {
                    dx /= dl;
                    dy /= dl;
                    dz /= dl;
                }
                // die Karten-Normale zur Außenseite gewendet (eine Karte hat zwei Seiten; die Krone nur eine Außenseite)
                const s = N[i] * dx + N[i + 1] * dy + N[i + 2] * dz < 0 ? -karte : karte;
                const x = dx * (1 - karte) + N[i] * s,
                    y = dy * (1 - karte) + N[i + 1] * s,
                    z = dz * (1 - karte) + N[i + 2] * s;
                const l = Math.hypot(x, y, z) || 1;
                // Reste unter 1e-9 sind Rauschen der Plattform (vgl. buildFoliageQuads): 0, die Krone ist überall bitgleich
                N[i] = Math.abs(x / l) < 1e-9 ? 0 : x / l;
                N[i + 1] = Math.abs(y / l) < 1e-9 ? 0 : y / l;
                N[i + 2] = Math.abs(z / l) < 1e-9 ? 0 : z / l;
                n++;
            }
        }
        return n;
    }

    // DIE LAGEN EINER KRONE (S3, 09.10.) — der Bau-Regler der Karten-Wahl: wie viele Karten-Lagen ein Kronen-Pixel trägt,
    // wenn JEDE Blattstelle ihre Karte trüge (Kante `kante` Blatt-Größen, Kern `kern`; dieselbe Karten-Geometrie wie
    // buildFoliageQuads). Gerastert in 8 Ansichten (4 Azimute × Blick 0° und 45° von unten), `aufl` Pixel über die
    // Ausdehnung; gemittelt über die Pixel mit mindestens einer Lage. Die Stufe trägt dann den Anteil, der die Zeile
    // `lagen` hält (foundry-core `__lagenWahl`) — die Zeile IST der Regler, gate:asset-contract misst mit der kronen-linse
    // (24 Ansichten) nach: Schätzung/Messung 0,87–0,94 über 16 Laub-Gestalten (Kern V18.536).
    function kronenLagen(blaetter, kante, kern, aufl) {
        const q = buildFoliageQuads(
            blaetter.map((l) => ({ pos: l.pos, dir: l.dir, up: l.up, scale: l.scale * kante, phase: l.phase })),
            { scale: 1, cell: 0, kern: kern }
        );
        return quadLagen(q.positions, q.count, aufl);
    }
    // Die Lagen beliebiger Karten (je Karte vier Ecken in Bau-Reihenfolge, Dreiecke 0-1-2 und 0-2-3): die Strähnen der
    // Trauer-Krone und der Wedel lesen dasselbe Raster wie die Laub-Karten.
    // DIE PROBE NUR AM RAND (w28-ankunft-faden): das Raster zählt je Pixel die Lagen, das Ergebnis ist die Summe ganzer
    // Zahlen — bit-gleich, solange jedes Pixel dasselbe Urteil trägt. Bis hier fragte jedes Dreieck JEDES Pixel seines Rechtecks
    // von floor(min) bis ceil(max) mit zwei Divisionen (die Karten einer Krone sind groß: 261 Proben je Dreieck für 96 Treffer;
    // GTX 1050 kalt 6,2 CPU-s Selbstzeit auf den beiden Foundry-Fäden vor dem ersten Bild, die Hälfte jedes Laub-Körpers).
    // Jetzt je Zeile des Dreiecks — die drei Gewichte sind entlang einer Zeile LINEAR, g_i(x) = m_i + x · s_i:
    //   (1) Tragen zwei Pixel einer Zeile alle drei Gewichte ≥ LAGEN_FEST (die Rundung der Probe liegt ≥ 6-fach darunter),
    //       tragen es alle Pixel dazwischen: sie zählen ohne Probe. Die Kandidaten kommen aus den Nullstellen der Gewichte,
    //       der Beweis ist allein die Probe der zwei Enden.
    //   (2) Von dort nach links und nach rechts trägt jedes Pixel das Urteil, wie es stand — im Saum |g| < LAGEN_FEST mit den
    //       Quotienten selbst (n/fl < 0 ⟺ n und fl tragen verschiedene Vorzeichen: der Zähler ist 0 oder ≥ 2⁻¹⁵⁸, der Quotient
    //       läuft nie unter), außerhalb des Saums entscheidet das Vorzeichen allein —, bis ein Gewicht ≤ −LAGEN_FEST steht,
    //       das in der Lauf-Richtung weiter fällt: dahinter fällt jedes Pixel. Eine Zeile ohne festes Inneres (die Spitze,
    //       die flache Kante) läuft so von ihrer Mitte aus.
    //   (3) Spalten und Zeilen, deren Pixel-Mitte ≥ LAGEN_RAND außerhalb des Rechtecks der Ecken liegt, tragen ein Gewicht
    //       ≤ −LAGEN_RAND/(2·D) (D die Raster-Kante) und fielen immer.
    //   (4) Wo der Beweis nicht trägt — der Splitter (|fl| < LAGEN_SPLITTER·D³: dort urteilt die Rundung), eine Ecke ohne
    //       Zahl —, bleibt das Urteil je Pixel über das ganze Rechteck, wie es stand.
    // Die Lagen stehen als Stufen je Zeile (+1 am Anfang einer Spanne, −1 dahinter), die Summe läuft am Ende einmal durch.
    // `lagenZaehler` zählt Dreiecke, Proben und Treffer (Leser: gate:asset-contract, die Wand der Lagen-Kosten).
    const LAGEN_RAND = 0.25;
    const LAGEN_FEST = 1e-6;
    const LAGEN_SPLITTER = 1e-9;
    const _lagenZahl = { rufe: 0, dreiecke: 0, proben: 0, treffer: 0 };
    function lagenZaehler(leeren) {
        const z = {
            rufe: _lagenZahl.rufe,
            dreiecke: _lagenZahl.dreiecke,
            proben: _lagenZahl.proben,
            treffer: _lagenZahl.treffer,
        };
        if (leeren) _lagenZahl.rufe = _lagenZahl.dreiecke = _lagenZahl.proben = _lagenZahl.treffer = 0;
        return z;
    }
    function quadLagen(P, n, aufl) {
        if (!n) return 0;
        const U = new Float32Array(n * 4),
            V = new Float32Array(n * 4);
        const X = new Float64Array(n * 4),
            Y = new Float64Array(n * 4);
        const Z = _lagenZahl;
        const boden = Math.floor,
            decke = Math.ceil,
            fern = Infinity;
        Z.rufe++;
        let sQ = 0,
            nQ = 0;
        for (let k = 0; k < 8; k++) {
            const th = ((k % 4) * Math.PI) / 4,
                e = k < 4 ? 0 : Math.PI / 4;
            const cx = Math.cos(th),
                cz = Math.sin(th),
                ux = Math.sin(th) * Math.sin(e),
                uy = Math.cos(e),
                uz = -Math.cos(th) * Math.sin(e);
            let u0 = Infinity,
                u1 = -Infinity,
                v0 = Infinity,
                v1 = -Infinity;
            for (let i = 0; i < n * 4; i++) {
                U[i] = P[i * 3] * cx + P[i * 3 + 2] * cz;
                V[i] = P[i * 3] * ux + P[i * 3 + 1] * uy + P[i * 3 + 2] * uz;
                if (U[i] < u0) u0 = U[i];
                if (U[i] > u1) u1 = U[i];
                if (V[i] < v0) v0 = V[i];
                if (V[i] > v1) v1 = V[i];
            }
            const px = Math.max(u1 - u0, v1 - v0) / aufl;
            if (!(px > 0)) continue;
            const W = Math.ceil((u1 - u0) / px) + 2,
                H = Math.ceil((v1 - v0) / px) + 2;
            const buf = new Int32Array(W * H + 1); // die Stufen: +1 am Anfang einer Spanne, −1 hinter ihr
            for (let i = 0; i < n * 4; i++) {
                X[i] = (U[i] - u0) / px;
                Y[i] = (V[i] - v0) / px;
            }
            const D = Math.max(W, H);
            const splitter = Math.max(LAGEN_SPLITTER * D * D * D, 1e-6);
            let proben = 0;
            for (let c = 0; c < n; c++)
                for (let d = 0; d < 2; d++) {
                    const a = c * 4,
                        b = c * 4 + 1 + d,
                        f = c * 4 + 2 + d;
                    const ax = X[a],
                        ay = Y[a],
                        bx = X[b],
                        by = Y[b],
                        qx = X[f],
                        qy = Y[f];
                    const fl = (bx - ax) * (qy - ay) - (by - ay) * (qx - ax);
                    if (Math.abs(fl) < 1e-12) continue;
                    const x0 = Math.min(ax, bx, qx),
                        x1 = Math.max(ax, bx, qx),
                        y0 = Math.min(ay, by, qy),
                        y1 = Math.max(ay, by, qy);
                    let xa = Math.max(0, Math.floor(x0)),
                        xb = Math.min(W - 1, Math.ceil(x1)),
                        ya = Math.max(0, Math.floor(y0)),
                        yb = Math.min(H - 1, Math.ceil(y1));
                    Z.dreiecke++;
                    if (!(Math.abs(fl) >= splitter) || fl - fl !== 0) {
                        // der Splitter und die Ecke ohne Zahl: das Urteil der Quotienten über das ganze Rechteck, wie es stand
                        for (let y = ya; y <= yb; y++)
                            for (let x = xa; x <= xb; x++) {
                                const sx = x + 0.5,
                                    sy = y + 0.5;
                                const w0 = ((bx - sx) * (qy - sy) - (by - sy) * (qx - sx)) / fl,
                                    w1 = ((qx - sx) * (ay - sy) - (qy - sy) * (ax - sx)) / fl;
                                proben++;
                                if (w0 < 0 || w1 < 0 || 1 - w0 - w1 <= 0) continue;
                                buf[y * W + x]++;
                                buf[y * W + x + 1]--;
                            }
                        continue;
                    }
                    if (x0 - (xa + 0.5) >= LAGEN_RAND) xa++;
                    if (xb + 0.5 - x1 >= LAGEN_RAND) xb--;
                    if (xb + 0.5 - x1 >= LAGEN_RAND) xb--;
                    if (y0 - (ya + 0.5) >= LAGEN_RAND) ya++;
                    if (yb + 0.5 - y1 >= LAGEN_RAND) yb--;
                    if (yb + 0.5 - y1 >= LAGEN_RAND) yb--;
                    if (xb < xa || yb < ya) continue;
                    // mit dem Vorzeichen der Fläche: g_i = sg · n_i, innen ⟺ jedes g_i ≥ 0, ihre Summe ist fa
                    const sg = fl > 0 ? 1 : -1,
                        fa = sg * fl,
                        fest = LAGEN_FEST * fa;
                    const s0 = sg * (by - qy),
                        s1 = sg * (qy - ay),
                        s2 = sg * (ay - by);
                    const i0 = s0 !== 0 ? -1 / s0 : 0,
                        i1 = s1 !== 0 ? -1 / s1 : 0,
                        i2 = s2 !== 0 ? -1 / s2 : 0;
                    for (let y = ya; y <= yb; y++) {
                        const sy = y + 0.5,
                            zeile = y * W;
                        const m0 = sg * (bx * (qy - sy) - (by - sy) * qx),
                            m1 = sg * (qx * (ay - sy) - (qy - sy) * ax),
                            m2 = sg * (ax * (by - sy) - (ay - sy) * bx);
                        // die Kandidaten des festen Inneren: zwischen den Nullstellen der drei Gewichte
                        let lo = -fern,
                            hi = fern,
                            w;
                        if (s0 > 0) lo = m0 * i0;
                        else if (s0 < 0) hi = m0 * i0;
                        else if (m0 < 0) hi = -fern;
                        if (s1 > 0) {
                            if ((w = m1 * i1) > lo) lo = w;
                        } else if (s1 < 0) {
                            if ((w = m1 * i1) < hi) hi = w;
                        } else if (m1 < 0) hi = -fern;
                        if (s2 > 0) {
                            if ((w = m2 * i2) > lo) lo = w;
                        } else if (s2 < 0) {
                            if ((w = m2 * i2) < hi) hi = w;
                        } else if (m2 < 0) hi = -fern;
                        let cl = decke(lo - 0.5),
                            cr = boden(hi - 0.5);
                        if (!(cl >= xa)) cl = xa;
                        if (!(cr <= xb)) cr = xb;
                        let innen = cl <= cr;
                        if (innen) {
                            // der Beweis: beide Enden tragen alle drei Gewichte ≥ LAGEN_FEST (× |fl|, ohne Division)
                            const sl = cl + 0.5,
                                sr = cr + 0.5;
                            proben += 2;
                            innen =
                                m0 + sl * s0 >= fest &&
                                m1 + sl * s1 >= fest &&
                                m2 + sl * s2 >= fest &&
                                m0 + sr * s0 >= fest &&
                                m1 + sr * s1 >= fest &&
                                m2 + sr * s2 >= fest;
                        }
                        if (innen) {
                            buf[zeile + cl]++;
                            buf[zeile + cr + 1]--;
                        } else {
                            // kein festes Inneres: die Zeile läuft von ihrer Mitte aus
                            cr = boden((lo + hi) * 0.5);
                            if (!(cr >= xa)) cr = xa;
                            if (cr > xb) cr = xb;
                            cl = cr + 1;
                        }
                        for (let x = cl - 1; x >= xa; x--) {
                            const sx = x + 0.5;
                            const n0 = (bx - sx) * (qy - sy) - (by - sy) * (qx - sx),
                                n1 = (qx - sx) * (ay - sy) - (qy - sy) * (ax - sx);
                            const g0 = sg * n0,
                                g1 = sg * n1,
                                g2 = fa - g0 - g1;
                            proben++;
                            if (g0 >= fest && g1 >= fest && g2 >= fest) {
                                buf[zeile + x]++;
                                buf[zeile + x + 1]--;
                            } else if (g0 > -fest && g1 > -fest && g2 > -fest) {
                                // der Saum: das Urteil der Quotienten, wie es stand
                                if (!(g0 < 0 || g1 < 0 || 1 - n0 / fl - n1 / fl <= 0)) {
                                    buf[zeile + x]++;
                                    buf[zeile + x + 1]--;
                                }
                            } else if ((g0 <= -fest && s0 >= 0) || (g1 <= -fest && s1 >= 0) || (g2 <= -fest && s2 >= 0))
                                break;
                        }
                        for (let x = cr + 1; x <= xb; x++) {
                            const sx = x + 0.5;
                            const n0 = (bx - sx) * (qy - sy) - (by - sy) * (qx - sx),
                                n1 = (qx - sx) * (ay - sy) - (qy - sy) * (ax - sx);
                            const g0 = sg * n0,
                                g1 = sg * n1,
                                g2 = fa - g0 - g1;
                            proben++;
                            if (g0 >= fest && g1 >= fest && g2 >= fest) {
                                buf[zeile + x]++;
                                buf[zeile + x + 1]--;
                            } else if (g0 > -fest && g1 > -fest && g2 > -fest) {
                                if (!(g0 < 0 || g1 < 0 || 1 - n0 / fl - n1 / fl <= 0)) {
                                    buf[zeile + x]++;
                                    buf[zeile + x + 1]--;
                                }
                            } else if ((g0 <= -fest && s0 <= 0) || (g1 <= -fest && s1 <= 0) || (g2 <= -fest && s2 <= 0))
                                break;
                        }
                    }
                }
            // die Stufen laufen durch: je Pixel seine Lagen (gezählt wie zuvor in 16 Bit)
            let lagen = 0,
                treffer = 0;
            for (let i = 0; i < W * H; i++) {
                lagen += buf[i];
                treffer += lagen;
                const z = lagen & 65535;
                if (z) {
                    sQ += z;
                    nQ++;
                }
            }
            Z.proben += proben;
            Z.treffer += treffer;
        }
        return nQ ? sQ / nQ : 0;
    }

    // EINS W4 (P1) — DIE SUPERFORMEL (Gielis, Vorlage `superR` Z.240): EIN Gesetz, riesige
    // Blatt-Morphologie. r(phi) = (|cos(m·phi/4)/a|^n2 + |sin(m·phi/4)/b|^n3)^(-1/n1).
    function superR(phi, m, n1, n2, n3, a, b) {
        const t = (m * phi) / 4;
        const p1 = Math.pow(Math.abs(Math.cos(t) / a), n2);
        const p2 = Math.pow(Math.abs(Math.sin(t) / b), n3);
        return Math.pow(p1 + p2, -1 / n1);
    }
    // Die Vorlagen-Blatt-Formen (phytogenesis Z.923-926) + die Nadel aus dem Grown-Pfad
    // (Z.964: lwsc=0.085 für Koniferen — lanzettlich-schmal).
    const LEAF_SHAPES = {
        oak: { m: 9, n1: 0.7, n2: 0.6, n3: 0.6, a: 1, b: 1, wsc: 0.42 }, // gelappt
        ovate: { m: 2, n1: 1.0, n2: 1.0, n3: 1.0, a: 1, b: 1, wsc: 0.4 }, // eiförmig
        lance: { m: 2, n1: 1.0, n2: 1.0, n3: 1.0, a: 1, b: 1, wsc: 0.18 }, // lanzettlich (Weide)
        petal: { m: 2, n1: 1.0, n2: 1.0, n3: 1.0, a: 1, b: 1, wsc: 0.28 },
        needle: { m: 2, n1: 1.0, n2: 1.0, n3: 1.0, a: 1, b: 1, wsc: 0.085 },
    };

    // DAS BLÜTENBLATT (05.10., Pflanzen-Nahbild). Befund (Blick-Tour V18.530, Bild 04): die Blüte nah war eine flache
    // Scheibe — jedes Blütenblatt eine einfarbige Klinge, alle in EINER Ebene um die Achse, gleich lang. Die Natur: der
    // Grund trägt das Saftmal (tiefer und satter: die Blütenfarbe linear hoch `potenz`, Verlauf bis `grundBis` der
    // Länge), die Spitze biegt zurück (`biegen`), und kein Blatt liegt wie das andere — je Blatt ±`neigung` Hebung
    // (Anteil des Achsen-Zuschlags), ±`drehung` rad um die eigene Achse und ±`laenge` Länge, gewürfelt aus dem Ort
    // (kein rnd()-Zug: L0 und L2 bleiben dasselbe Individuum). Die Drehung rechnet als Reihe (plattformgleich, kein
    // sin/cos auf dem Würfel).
    const BLUETEN_BLATT = { grundBis: 0.38, biegen: 0.35, neigung: 0.45, drehung: 0.4, laenge: 0.14 };

    // DAS SAFTMAL (karte2.erleben.kopplung.wahrnehmung#3, Wuchs): das Mal am Grund der Blüte entsteht aus dem Sinn ihres Bestäubers.
    // DER SINN DER BIENE: drei Rezeptoren mit dem Gipfel bei 344 · 436 · 544 nm (Peitsch et al. 1992), ihre Empfindlichkeit die
    // A1-Schablone (Govardovskii et al. 2000, α- und β-Bande) an den Wellenlängen der sRGB-Primärfarben (611 · 549 · 464 nm) und dem
    // UV der Blüte (360 nm); die Erregung E = q/(q + 1) gegen das Laub (von-Kries-Anpassung an `laub`), der Ort im Farb-Sechseck
    // x = √3/2 · (E_G − E_UV), y = E_B − (E_UV + E_G)/2, der Abstand ist der Kontrast (Chittka 1992). DER BESTÄUBER: eine Blüte, die
    // der Biene vor dem Laub nicht leuchtet (Kontrast unter `schwelle` ohne UV — das „bienenschwarze“ Rot), ist eine Vogelblume
    // (Chittka & Waser 1997): sie trägt kein Mal (ihr Grund ist ihr Blatt). DAS MAL der Bienenblume: der Rand spiegelt UV (`uvRand`),
    // der Grund schluckt es (`uvGrund`) — das Bullauge, das häufigste UV-Muster der Blüten (Koski & Ashman 2014, Functional Ecology
    // 28:868; UV-Muster tragen 25–35 % der Bedecktsamer) —, und die sichtbare Farbe des Grunds ist unter den Pigmenten `male` (das
    // Gelb der Carotinoide: Vergissmeinnicht, Veilchen; das verdichtete Anthocyan der eigenen Farbe: Fingerhut) die, deren Kontrast
    // zum Rand im Sechseck der Biene am größten ist. Ein Mal unter `schwelle` (0,1 Einheiten, die Unterscheidungs-Schwelle der Biene
    // ohne Strafe-Lernen: Dyer & Chittka 2004) zählt nicht. Leser: die Blüte der Foundry (`grund` des Blütenblatts), der Bestäuber
    // (tetrapoda `bestaeuberBesuch`), der Nerv der Streu (`_saftmalSprosse`).
    const SAFTMAL_GESETZ = Object.freeze({
        rezeptoren: Object.freeze([344, 436, 544]),
        primaer: Object.freeze([611, 549, 464]),
        uvNm: 360,
        laub: Object.freeze({ rgb: Object.freeze([0.078, 0.195, 0.027]), uv: 0.04 }),
        uvRand: 0.3,
        uvGrund: 0.03,
        schwelle: 0.1,
        male: Object.freeze({ gelb: Object.freeze([0.888, 0.565, 0.023]), dicht: 2.2 }),
    });
    function _bieneSchablone(lm, l) {
        const x = lm / l,
            a = 0.8795 + 0.0459 * Math.exp(-((lm - 300) * (lm - 300)) / 11940);
        const alpha =
            1 / (Math.exp(69.7 * (a - x)) + Math.exp(28 * (0.922 - x)) + Math.exp(-14.9 * (1.104 - x)) + 0.674);
        const lb = 189 + 0.315 * lm,
            bb = -40.5 + 0.195 * lm;
        return alpha + 0.26 * Math.exp(-((l - lb) / bb) * ((l - lb) / bb));
    }
    let _bieneM = null;
    function _bieneOrt(rgb, uv) {
        const G = SAFTMAL_GESETZ;
        if (!_bieneM) {
            const W = G.primaer.concat([G.uvNm]);
            _bieneM = G.rezeptoren.map((lm) => W.map((l) => _bieneSchablone(lm, l)));
            const L = G.laub;
            _bieneM.laub = _bieneM.map((z) => z[0] * L.rgb[0] + z[1] * L.rgb[1] + z[2] * L.rgb[2] + z[3] * L.uv);
        }
        const E = _bieneM.map((z, i) => {
            const q = (z[0] * rgb[0] + z[1] * rgb[1] + z[2] * rgb[2] + z[3] * uv) / _bieneM.laub[i];
            return q / (q + 1);
        });
        return { x: (Math.sqrt(3) / 2) * (E[2] - E[0]), y: E[1] - 0.5 * (E[0] + E[2]) };
    }
    function _bieneAbstand(a, b) {
        return Math.hypot(a.x - b.x, a.y - b.y);
    }
    // die Blüte der Farbe `rgb` (linear, 0 … 1) → { biene (die Biene ist ihr Bestäuber), saftmal (ihr Mal zählt für die Biene),
    // grund (die sichtbare Farbe des Grunds, linear), kontrast (Rand ↔ Grund im Sechseck der Biene; die Vogelblume: 0), blume (die
    // Blüte ↔ Laub ohne UV) }
    function bluetenSaftmal(rgb) {
        if (!(rgb && rgb.length === 3 && rgb.every((v) => v >= 0 && v <= 1)))
            throw new Error("bluetenSaftmal: die Farbe der Blüte ist kein lineares Tripel 0 … 1");
        const G = SAFTMAL_GESETZ,
            blume = _bieneAbstand(_bieneOrt(rgb, G.uvGrund), _bieneOrt(G.laub.rgb, G.laub.uv));
        if (blume < G.schwelle) return { biene: false, saftmal: false, grund: rgb.slice(), kontrast: 0, blume: blume };
        const rand = _bieneOrt(rgb, G.uvRand),
            dicht = rgb.map((v) => Math.pow(v, G.male.dicht));
        const kg = _bieneAbstand(rand, _bieneOrt(G.male.gelb, G.uvGrund)),
            kd = _bieneAbstand(rand, _bieneOrt(dicht, G.uvGrund));
        const k = kg >= kd ? kg : kd;
        return {
            biene: true,
            saftmal: k >= G.schwelle,
            grund: kg >= kd ? G.male.gelb.slice() : dicht,
            kontrast: k,
            blume: blume,
        };
    }

    // DIE BLATT-UNTERSEITE (05.10.): die Spreite ist unten heller und matter als oben (Palisaden- gegen Schwamm-
    // Gewebe, die Behaarung) — und von unten gegen den Himmel scheint sie durch. Die Krone liest das über die
    // SICHTBARE Seite: Welt-Normale ny der gesehenen Fläche (doppelseitig: die Rückseite trägt die gespiegelte Normale)
    // nach unten gewandt = Unterseite; Gewicht clamp(0,5 − ny·steil, 0, 1), dort Albedo × `hell`, um `grau` zur
    // Luminanz entsättigt. Labor (Laub-Shader) und Welt (Laub-Stoff des Wirts) lesen DIESE Zahlen.
    const BLATT_UNTERSEITE = { hell: 1.3, grau: 0.22, steil: 1.5 };

    // EINS W4 (P1) — DIE 30-VERT-BLATT-KLINGE (der `pushLeaf`-Port, Vorlage Z.247-275): das
    // L0-Blatt ist echte 3D-GEOMETRIE — eine Superformel-Kontur über 14 Segmente (30 Verts,
    // 28 Tris je Blatt), QUER-GEMULDET (cupZ = −cup·(s−s²)·scale, cup 0.5) → die Klinge fängt
    // Licht als gekrümmte Fläche, nicht als bemalte Karte. Die Vorlage nimmt Karten NUR für
    // L1 (`useTexL = __lod===1`, Z.647); L0 sind Klingen — exakt diese Teilung stellt W4 her.
    // REIN (plain Arrays raus, kein THREE); die Attribute im SELBEN Layout wie
    // `buildFoliageQuads` (position/normal/color/uv + indices — die Float32-Naht,
    // der Aufrufer wickelt sie identisch in eine BufferGeometry). Normalen = Face-Akkumulation
    // pro Blatt (das THREE-`computeVertexNormals`-Gesetz, ohne THREE).
    // `leaves`: [{pos, dir, up, scale, needle}] (aus growSkeleton).
    // `opts`: { leafColor:[r,g,b], scale (Multiplikator, Vorlage roh=1), cup (~0.5),
    //           leafShape: Key in LEAF_SHAPES ODER {m,n1,n2,n3,a,b,wsc},
    //           grund ([r,g,b] am Klingen-Grund — die Farbe läuft bis `grundBis` (Anteil der Länge) in leafColor; die
    //                 Blüte: Saftmal und Schlund, BLUETEN_BLATT),
    //           biegen (die Spitze biegt um biegen·s²·Länge gegen die Mulde zurück — das Blütenblatt rollt sich aus der
    //                 Ebene, die Scheibe fällt) }. Ohne grund/biegen byte-gleich.
    function buildLeafBlades(leaves, opts) {
        opts = opts || {};
        const col = opts.leafColor || [0.0685, 0.1946, 0.0252]; // 0x4a7a2c als sRGB-Absicht (Farb-Gesetz)
        const sMul = opts.scale != null ? opts.scale : 1.0;
        const cup = opts.cup != null ? opts.cup : 0.5;
        const shape =
            opts.leafShape && typeof opts.leafShape === "object"
                ? opts.leafShape
                : LEAF_SHAPES[opts.leafShape] || LEAF_SHAPES.ovate;
        const SEG = 14; // (SEG+1)·2 = 30 Verts, SEG·2 = 28 Tris je Blatt (Vorlage pushLeaf)
        const VPL = (SEG + 1) * 2;
        const IPL = SEG * 6;
        const list = leaves || [];
        const M = list.length;
        const positions = new Float32Array(M * VPL * 3);
        const normals = new Float32Array(M * VPL * 3);
        const colors = new Float32Array(M * VPL * 3);
        const uvs = new Float32Array(M * VPL * 2);
        const indices = new Uint32Array(M * IPL);
        let vw = 0,
            iw = 0,
            bladeCount = 0;
        for (let li = 0; li < M; li++) {
            const l = list[li];
            if (!l || !l.pos || !l.dir) continue;
            const dirOut = _vnorm([l.dir[0], l.dir[1], l.dir[2]]);
            const up = l.up && Math.abs(l.up[0]) + Math.abs(l.up[1]) + Math.abs(l.up[2]) > 1e-4 ? l.up : [0, 1, 0];
            let right = _vcross(dirOut, up);
            let rl = Math.hypot(right[0], right[1], right[2]);
            if (rl < 1e-4) {
                right = _vcross(dirOut, [1, 0, 0]);
                rl = Math.hypot(right[0], right[1], right[2]) || 1e-9;
            }
            right = [right[0] / rl, right[1] / rl, right[2] / rl];
            const u2 = _vnorm(_vcross(right, dirOut));
            const sh = l.needle ? LEAF_SHAPES.needle : shape;
            const scale = (l.scale || 0.5) * sMul;
            const cx = l.pos[0],
                cy = l.pos[1],
                cz = l.pos[2];
            const base = vw;
            for (let i = 0; i <= SEG; i++) {
                const s = i / SEG;
                const phi = Math.PI * s; // halber Umlauf → Tropfen
                const w = superR(phi, sh.m, sh.n1, sh.n2, sh.n3, sh.a, sh.b) * sh.wsc;
                const along = s * scale;
                const cupZ0 = -cup * (s - s * s) * scale; // die Quer-MULDE (Vorlage cupZ)
                const cupZ = opts.biegen ? cupZ0 - opts.biegen * s * s * s * scale : cupZ0;
                const mx = cx + dirOut[0] * along + u2[0] * cupZ;
                const my = cy + dirOut[1] * along + u2[1] * cupZ;
                const mz = cz + dirOut[2] * along + u2[2] * cupZ;
                const ox = right[0] * w * scale,
                    oy = right[1] * w * scale,
                    oz = right[2] * w * scale;
                // Die Farbe: ohne `grund` die Blatt-Farbe, sonst der Verlauf vom Grund in sie (smoothstep bis grundBis).
                let cr = col;
                if (opts.grund) {
                    const t = Math.min(1, s / (opts.grundBis || 0.4)),
                        k = t * t * (3 - 2 * t);
                    cr = [
                        opts.grund[0] + (col[0] - opts.grund[0]) * k,
                        opts.grund[1] + (col[1] - opts.grund[1]) * k,
                        opts.grund[2] + (col[2] - opts.grund[2]) * k,
                    ];
                }
                // linke + rechte Konturspalte (2 Verts je Segment-Reihe)
                let v3 = vw * 3;
                positions[v3] = mx - ox;
                positions[v3 + 1] = my - oy;
                positions[v3 + 2] = mz - oz;
                colors[v3] = cr[0];
                colors[v3 + 1] = cr[1];
                colors[v3 + 2] = cr[2];
                uvs[vw * 2] = 0;
                uvs[vw * 2 + 1] = s;
                vw++;
                v3 = vw * 3;
                positions[v3] = mx + ox;
                positions[v3 + 1] = my + oy;
                positions[v3 + 2] = mz + oz;
                colors[v3] = cr[0];
                colors[v3 + 1] = cr[1];
                colors[v3 + 2] = cr[2];
                uvs[vw * 2] = 1;
                uvs[vw * 2 + 1] = s;
                vw++;
            }
            for (let i = 0; i < SEG; i++) {
                const a0 = base + i * 2,
                    b0 = a0 + 1,
                    a1 = a0 + 2,
                    b1 = a0 + 3;
                indices[iw++] = a0;
                indices[iw++] = b0;
                indices[iw++] = a1;
                indices[iw++] = b0;
                indices[iw++] = b1;
                indices[iw++] = a1;
            }
            // Normalen: Face-Akkumulation über die 28 Tris DIESES Blatts (computeVertexNormals-
            // Gesetz: n += (pC−pB)×(pA−pB) je Face, dann normalisieren) → die Mulde schattiert.
            for (let t = iw - IPL; t < iw; t += 3) {
                const A = indices[t] * 3,
                    B = indices[t + 1] * 3,
                    C = indices[t + 2] * 3;
                const cbx = positions[C] - positions[B],
                    cby = positions[C + 1] - positions[B + 1],
                    cbz = positions[C + 2] - positions[B + 2];
                const abx = positions[A] - positions[B],
                    aby = positions[A + 1] - positions[B + 1],
                    abz = positions[A + 2] - positions[B + 2];
                const nx = cby * abz - cbz * aby,
                    ny = cbz * abx - cbx * abz,
                    nz = cbx * aby - cby * abx;
                normals[A] += nx;
                normals[A + 1] += ny;
                normals[A + 2] += nz;
                normals[B] += nx;
                normals[B + 1] += ny;
                normals[B + 2] += nz;
                normals[C] += nx;
                normals[C + 1] += ny;
                normals[C + 2] += nz;
            }
            for (let v = base; v < vw; v++) {
                const v3 = v * 3;
                const nl = Math.hypot(normals[v3], normals[v3 + 1], normals[v3 + 2]) || 1e-9;
                normals[v3] /= nl;
                normals[v3 + 1] /= nl;
                normals[v3 + 2] /= nl;
            }
            bladeCount++;
        }
        // kompaktieren, falls Blätter übersprungen wurden (leere pos/dir)
        const out =
            bladeCount === M
                ? { positions, normals, colors, uvs, indices }
                : {
                      positions: positions.subarray(0, vw * 3).slice(),
                      normals: normals.subarray(0, vw * 3).slice(),
                      colors: colors.subarray(0, vw * 3).slice(),
                      uvs: uvs.subarray(0, vw * 2).slice(),
                      indices: indices.subarray(0, iw).slice(),
                  };
        out.count = bladeCount;
        out.vertsPerLeaf = VPL;
        return out;
    }

    Object.assign(N, {
        BLATT_ATLAS_BREIT,
        BLATT_ATLAS_WEDEL,
        BLATT_ATLAS_GROSS,
        BLATT_ATLAS_WEIDE,
        BLATT_ATLAS_ZELLE,
        ZWEIG_BLATT,
        ZWEIG_GROSS,
        ZWEIG_WEIDE,
        WEDEL_ZWEIG,
        bakeLeafAtlasCanvas,
        bakeLeafAtlasBild,
        blattAtlasFracht,
        buildFoliageQuads,
        KRONEN_NORMALE,
        kronenNormalen,
        kronenPartien,
        kronenLagen,
        lagenZaehler,
        quadLagen,
        superR,
        LEAF_SHAPES,
        BLUETEN_BLATT,
        SAFTMAL_GESETZ,
        bluetenSaftmal,
        BLATT_UNTERSEITE,
        buildLeafBlades,
    });
})(typeof self !== "undefined" ? self : typeof globalThis !== "undefined" ? globalThis : this);
