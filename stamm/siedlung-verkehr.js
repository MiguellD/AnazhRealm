class AnazhRealm_siedlung_verkehr {
    // ===== ATLAS · Siedlung/verkehr — Wagen · Fahrer · Spur · Kreuzung · Wende · Platz =====
    // ═══ DER VERKEHR (Leiter mensch.netz.verkehr, gesetzt 25.10.): Wagen mit Bewohnern am Steuer auf den Trassen der Stadt ═══
    // Eine städtische Siedlung (fachwerk `verkehrVon`) fährt so viele Wagen, wie ihr Gesetz nennt — jeder gefahren von einem
    // Bewohner ihrer Liste, auf dem Netz des Gesetzes (fachwerk `verkehrsNetz`: die zweispurigen Trassen, Kreuzungen, Engen,
    // Wenden und Plätze), mit dem EINEN Fahrer (`_fahrerSchritt`, `_fahrerLinie`) und dem EINEN Fahr-Schritt des Kerns
    // (`_wagenSchritt` · vehicle-core fahrStand · `_wagenLage`). Der Fahrer hat die Rolle `fahrer` (koerper-core TAGES_GESETZ):
    // sein Werk ist der Platz seines Wagens an der Wende nahe seiner Tür — dorthin geht er am Morgen, steigt ein, fährt bis
    // zum Feierabend von Ziel zu Ziel (die Wenden der Stadt, `_verkehrZielNeu`), kehrt zum Platz zurück, steigt aus und geht
    // heim. Die Wagen leben mit der Liste ihrer Siedlung (`_bewohnerFort` nimmt sie mit) und sind Gesetz, nie Save-Byte
    // (`ausGesetz`).
    // DIE ORDNUNG AUF DER STRASSE: jede Strecke trägt zwei Spuren (rechts der Fahrt), wer vor einem fährt, deckelt sein Tempo
    // (`_verkehrFolge`: Weg bis zu ihm samt Abstand und Bremsweg), wer in der Spur steht oder geht (Bewohner, Spieler), hält
    // ihn an; Kreuzung, Enge und Wende befährt einer zur Zeit (`_verkehrZonen`: der Schlüssel des Orts, in der Reihe der
    // Wartenden, nur mit Platz dahinter — keiner hält in der Kreuzung), wer verträglich fährt, zugleich (zwei Wege durch die
    // Kreuzung, die sich nicht nahe kommen; eine Enge in einer Richtung; die Durchfahrt der Wende hintereinander). Die Bewohner
    // sehen den fahrenden Wagen als Leib mit
    // Vorrang im Raster ihres Gedränges (`_verkehrImRaster`), den stehenden als Wand.
    // DIE KOSTEN (Gebot 7): ein Wagen fern vom Spieler fährt seltener (die Leiter `VERKEHR.leiter`: derselbe Schritt mit der
    // gesammelten Zeit), seine Boxen ziehen erst ab 0,5 m nach; der Leib am Steuer lebt nur, wo sein Wagen ihn trägt (das
    // Komposit erbt die Stufe, `_archTraegt`).

    // DER VERKEHR EINER SIEDLUNG entsteht mit ihrer Liste (`_tickBewohner`, nach dem Stand der Stände): das Netz und die Wenden
    // ihres Plans v2 (`plan.verkehr`, fachwerk `verkehrsBoden` — ein Ende ohne Wende trägt keinen Wagen, und was nur noch zu
    // ihm führt, auch nicht), je Fahrer des Gesetzes der Bewohner des Hauses (Person 0) und ein Platz an der Wende nahe seiner
    // Tür (die nächste mit freiem Platz). Wer keinen findet, fährt nicht (gezählt: `ohnePlatz`).
    // DER VERKEHR ENTSTEHT IN RATEN (Gebot 7; verkehr1 6.12.): `_verkehrAnlegenGang` gibt nach je `VERKEHR.probenJeRate` neuen
    // Proben des Bodens nach — das Werk der Liste (`_bewohnerListeWerk` → `_bewohnerWerkTakt`) treibt ihn unter seiner Frist,
    // dieser Zug hier treibt ihn ganz (die Linse, node). Bis hier hielt er an Daetert 1 304 ms in EINEM Takt, davon 1 183 ms in
    // 9 331 Proben `hoeheMitHerkunft` (127 µs je Probe; 2 941 davon doppelt: der Endpunkt jedes Stücks, jeder Abbieger an der Spur)
    _verkehrAnlegen(S) {
        const g = this._verkehrAnlegenGang(S);
        let r = g.next();
        while (!r.done) r = g.next();
        return r.value;
    }
    *_verkehrAnlegenGang(S) {
        const FC = globalThis.__fachwerkCore;
        if (!FC || typeof FC.verkehrsNetz !== "function" || typeof FC.verkehrVon !== "function")
            return AnazhRealm._kernPflichtBruch("fachwerk:verkehrsNetz");
        const V = AnazhRealm.VERKEHR;
        const VG = FC.VERKEHR_GESETZ;
        const von = FC.verkehrVon(S.plan);
        // (die Stadt trägt ihren Verkehr erst, wenn sein Netz geprüft ist — dazwischen liest kein Leser ein halbes, wie vor ihm)
        const VK = {
            wagen: [],
            zonen: [],
            strecken: [],
            kp: [],
            wenden: new Map(),
            kpZone: new Map(),
            zahl: AnazhRealm._verkehrZahl(von.n),
        };
        if (!von.n) return (S.verkehr = VK);
        // DAS NETZ UND SEINE WENDEN trägt der Plan v2 (fachwerk `ortPlan` → `verkehrsBoden`, im Ort-Faden gerechnet): die Wende
        // jedes Endes, die Land und Hang tragen, liegt dort schon als Boden der Stadt
        const N = S.plan.verkehr;
        // DAS ENDE OHNE WENDE IST EIN BRUCH (Leiter mensch.netz.verkehr S2, das Gesetz des Netzes: jedes Ende eines Netzes, das Wagen
        // trägt, hat seine Wende — fachwerk `verkehrsNetz` sucht sie um das Ende und längs der Strecke): verlangt das Gesetz Wagen und
        // trägt ein Ende keine Wende (der Plan nennt es, `ohneWende`) oder fehlt das Netz, meldet der Wirt es beim Namen des Orts. Bis
        // hier fuhr eine solche Stadt still 0 Wagen (Nami an der 4851, 5.12.: zwei Enden, keine Wende, 0 von 2 Wagen, kein Wort)
        const ort = `„${S.plan.name || "?"}“ (${S.key}, ${von.n} Wagen laut Gesetz)`;
        if (!N || !Array.isArray(N.kreuzungen)) {
            this._bruchMelden(`VERKEHR: ${ort} trägt kein Netz der Wagen (Plan v2 ohne \`verkehr\`)`);
            return (S.verkehr = VK);
        }
        if (Array.isArray(N.ohneWende) && N.ohneWende.length)
            this._bruchMelden(
                `VERKEHR: ${ort} — ${N.ohneWende.length} Ende(n) ohne Wende: ${N.ohneWende.map(([, x, z]) => Math.round(x) + "/" + Math.round(z)).join(", ")} (fachwerk verkehrsNetz fand keine tragende Fläche, auch nicht längs der Strecke)` // prettier-ignore
            );
        VK.strecken = N.strecken.map((s) => Object.assign({}, s, { fahrbar: s.frei }));
        VK.kp = N.kreuzungen.map((K) => Object.assign({}, K, { verboten: (K.verboten || []).slice() }));
        for (const [ki, K] of VK.kp.entries())
            if (K.wende) VK.wenden.set(ki, Object.assign({}, K.wende, { frei: K.wende.plaetze.slice() }));
        // EINE HÖHE JE KNOTEN (Koordinator 5.12.): jede Kante liest den Boden des Gesetzes — die Welt samt ihrem Erdbau (dieselbe
        // Fläche, die der Plan legt), nie das Feld der Voxel. Bis 7cf5e3a1 las die Stufe das Feld (`getTerrainHeightAt`),
        // und das Feld trägt mehr als die Fläche: an Daetert (Radeon) lagen die Enden der Kanten am Markt 0,07–0,42 m unter dem
        // Gesetz (Welt und Plan 91,60) und 0,22–0,24 m gegeneinander versetzt — drei Stufen, keine fahrbare Wende; an Huagbog hebt
        // der Damm des Flusses (gelaende-core `gewaesserForm`, weiches Maximum über der Fläche) die Spur um 0,10 m
        // DER BODEN MIT HERKUNFT (relief3, Koordinator 5.12.: „der Bruch nennt den Täter beim Namen“): jede Probe liest
        // `hoeheMitHerkunft` — `y` ist Gesetz samt Gewässer und Edit, der Boden, auf dem das Rad steht; je Schicht die Höhe danach
        // (grund, erdbau, gewaesser, edit) und das Feld der Voxel. Bis hier las die Stufe das Gesetz allein und der Bruch verglich
        // das Feld dagegen: an Daetert (Radeon) nannte er für eine Grube 3,47 m „Fluss-Damm/Kanal“ — es war ein Grabe-Edit
        // (`carve` r 3,5 bei −42,77/91,62/−184,36). Eine Grube des Edits ist ein echtes Hindernis: die Stufe fängt sie (die Strecke
        // trägt nicht, die Wende fällt, unten sucht das Ende einen anderen Kreis), kein Bruch des Bodens
        // WAS DIE STUFE NICHT FÄNGT, MELDET DER BODEN (Koordinator 5.12., „Feature vor Richter“): auf einer Fläche des Erdbaus
        // (`flaeche`) darf weder das Gewässer (Damm, Kanal, See) noch das Feld (gegen `y`, der Rest jenseits der Schichten) um
        // mehr als `flaecheM` (fachwerk VERKEHR_GESETZ) von der Fläche liegen — die größte Abweichung ruft unten EINEN Bruch je
        // Stadt mit dem Namen der Schicht, nie dem Verkehr zugerechnet; die Stadt fährt trotzdem
        const boden = { d: 0, x: 0, z: 0, ist: 0, soll: 0, schicht: "" };
        const fehlt = (d, x, z, ist, soll, schicht) => {
            if (d > boden.d) Object.assign(boden, { d, x, z, ist, soll, schicht });
        };
        let hz = null; // (die Herkunft der letzten Probe: die Stufe nennt die Schicht, die springt)
        // (EINE Probe je Punkt: der Boden ist eine Funktion des Orts, `gemerkt`; `neu` zählt die frischen für die Rate des Gangs)
        const gemerkt = new Map();
        let neu = 0;
        const h = (x, z) => {
            const k = x + "," + z;
            hz = gemerkt.get(k);
            if (hz) return hz.y;
            hz = this.hoeheMitHerkunft(x, z);
            gemerkt.set(k, hz);
            neu++;
            if (hz.flaeche) {
                const w =
                    hz.schichten.filter((s) => s === "damm" || s === "kanal" || s === "see").join("+") || "gewaesser";
                fehlt(Math.abs(hz.gewaesser - hz.erdbau), x, z, hz.gewaesser, hz.erdbau, w);
                if (typeof hz.feld === "number") fehlt(Math.abs(hz.feld - hz.y), x, z, hz.feld, hz.y, "feld");
            }
            return hz.y;
        };
        // die Schicht, die zwischen zwei Proben springt: je Schicht ihr Beitrag (Grund, Erdbau über dem Grund, Gewässer über dem
        // Erdbau, Edit über dem Gewässer), der größte Unterschied der beiden Beiträge ist der Täter
        const anteil = (H) => ({
            grund: H.grund,
            erdbau: H.erdbau - H.grund,
            gewaesser: H.gewaesser - H.erdbau,
            edit: H.edit - H.gewaesser,
        });
        const taeter = (H0, H1) => {
            const [a, b] = [anteil(H0), anteil(H1)];
            return Object.keys(a).reduce((t, k) => (Math.abs(b[k] - a[k]) > Math.abs(b[t] - a[t]) ? k : t), "grund");
        };
        // DIE STUFE: wo der Boden längs einer Spur, eines Abbiegers oder der Bahn einer Wende je halben Meter um mehr als `stufeM`
        // springt (die Kante einer Erdbau-Platte, die Böschung neben der Trasse), steht der Wagen vor einer Wand — die Strecke
        // trägt ihn nicht, der Abbieger ist verboten, die Wende fällt (die Stellen zählt `zahl.stufen`, je Stelle `wo`: Strecke,
        // Abbieger, Wende; das Gesetz legt Kreuzung und Wende als EINE Fläche, `gate:settlement` Teil K, und jeden Abbieger als
        // Boden, fachwerk `verkehrsBoden` — die Wand hier fängt, was ein anderer Erdbau darüber legt)
        VK.zahl.stufen = [];
        const stufe = function* (P) {
            for (let i = 1; i < P.length; i++) {
                const n = Math.max(1, Math.ceil(Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z) / 0.5));
                if (neu >= V.probenJeRate) {
                    neu = 0;
                    yield;
                }
                let h0 = h(P[i - 1].x, P[i - 1].z);
                let H0 = hz;
                for (let k = 1; k <= n; k++) {
                    const [x, z] = [
                        P[i - 1].x + ((P[i].x - P[i - 1].x) * k) / n,
                        P[i - 1].z + ((P[i].z - P[i - 1].z) * k) / n,
                    ];
                    const h1 = h(x, z);
                    if (!(Math.abs(h1 - h0) <= V.stufeM))
                        return { x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10, h0, h1, schicht: taeter(H0, hz) }; // prettier-ignore
                    [h0, H0] = [h1, hz];
                }
            }
            return null;
        };
        for (const [si, s] of VK.strecken.entries())
            if (s.fahrbar)
                for (const P of s.spur) {
                    const st = yield* stufe(P);
                    if (st) [s.fahrbar, s.stelle] = [false, st];
                    if (st) VK.zahl.stufen.push(Object.assign(st, { wo: "s" + si }));
                    if (st) break;
                }
        for (const [ki, K] of VK.kp.entries())
            for (const [wort, A] of Object.entries(K.wege || {})) {
                const [si, so] = wort.split(">").map(Number);
                const [a, b] = [VK.strecken[si], VK.strecken[so]];
                const rein = a.b === ki ? a.spur[0] : a.spur[1];
                const raus = b.a === ki ? b.spur[0] : b.spur[1];
                const st = rein.length && raus.length ? yield* stufe([rein[rein.length - 1], ...A, raus[0]]) : null;
                if (st) {
                    K.verboten = (K.verboten || []).concat(wort);
                    VK.zahl.stufen.push(Object.assign(st, { wo: "k" + ki + " " + wort }));
                }
            }
        // DIE WENDE SUCHT EINEN ANDEREN KREIS (Koordinator 5.12.: die Grube eines Edits ist eine Sperre): fällt ihre Bahn an einer
        // Stufe, nimmt das Ende den nächsten Kreis, den die Suche des Plans trug (`K.wenden`, die kürzeste Bahn zuerst), dessen
        // Bahn keine Stufe trägt — die Edits kennt der Plan nicht (er ist eine Funktion von Saat und Gesetz), die Welt liest sie hier
        for (const [ki, w] of [...VK.wenden.entries()]) {
            const st = yield* stufe(w.bahn);
            if (!st) continue;
            VK.wenden.delete(ki);
            VK.zahl.stufen.push(Object.assign(st, { wo: "w" + ki }));
            for (const q of (VK.kp[ki].wenden || []).slice(1)) {
                const st2 = yield* stufe(q.bahn);
                if (st2) VK.zahl.stufen.push(Object.assign(st2, { wo: "w" + ki + "'" }));
                if (st2) continue;
                VK.wenden.set(ki, Object.assign({}, q, { frei: q.plaetze.slice(), ersatz: st.schicht }));
                break;
            }
        }
        yield;
        // DAS NETZ IN SEINER RICHTUNG (das Gesetz der Kreuzung, `verboten`): je Strecke zwei Zustände (2·si + dir, dir 0 von a nach
        // b), am Ende die Wende (zurück in die Strecke; ein Ende ohne Wende trägt keinen), an der Kreuzung jeder erlaubte Abbieger
        // (`VK.folge`, die Vorgänger `VK.vor`). Es fährt nur der Teil, in dem jeder Zustand jeden erreicht (stark zusammenhängend),
        // der längste — eine Strecke, die keiner ihrer Zustände darin trägt, fällt, und jeder Weg zu einem Ziel geht über die
        // Abbieger des Gesetzes (`_verkehrWegZu`). Bis hier zählte nur, was sich berührt: an der Kreuzung von stadt-voll verbot das
        // Gesetz 7 von 12 Abbiegern, in die Strecke einer Wende führte keiner — wer dorthin wollte, irrte (10 von 20 Wagen ohne
        // Ziel in 10 min)
        const fahrbarAn = (ki) => VK.kp[ki].strecken.filter((si) => VK.strecken[si].fahrbar);
        const nZ = 2 * VK.strecken.length;
        VK.folge = Array.from({ length: nZ }, (_, z) => {
            const s = VK.strecken[z >> 1];
            const ki = z & 1 ? s.a : s.b; // der Knotenpunkt, in den der Zustand fährt
            const K = VK.kp[ki];
            if (!s.fahrbar) return [];
            if (K.ende) return VK.wenden.has(ki) ? [z ^ 1] : [];
            return fahrbarAn(ki)
                .filter((so) => so !== z >> 1 && !(K.verboten || []).includes((z >> 1) + ">" + so))
                .map((so) => 2 * so + (VK.strecken[so].a === ki ? 0 : 1));
        });
        const vorAus = (folge) => {
            const v = Array.from({ length: nZ }, () => []);
            folge.forEach((l, z) => l.forEach((y) => v[y].push(z)));
            return v;
        };
        const reich = (z0, kanten) => {
            const da = new Uint8Array(nZ);
            const st = [z0];
            da[z0] = 1;
            while (st.length)
                for (const y of kanten[st.pop()])
                    if (!da[y]) {
                        da[y] = 1;
                        st.push(y);
                    }
            return da;
        };
        const vor0 = vorAus(VK.folge);
        const gesehen = new Uint8Array(nZ);
        let [teil, bestL] = [new Uint8Array(nZ), 0];
        for (let z = 0; z < nZ; z++) {
            if (gesehen[z] || !VK.folge[z].length) continue;
            const [hin, her] = [reich(z, VK.folge), reich(z, vor0)];
            // DER TEIL TRÄGT EINEN KREIS (Nami an der 4851, 5.12.): ein Zustand ist nur dann in ihm, wenn einer seiner Folger
            // zurück zu ihm führt — bis hier zählte auch der Zustand ohne Weg weiter als Teil (er erreicht sich selbst in null
            // Schritten): an Nami fuhr die eine Strecke von der Wende in die Kreuzung, deren Abbieger die Stufe nahm, und beide
            // Wagen standen dort Bug an Bug, 4 078 Irrwege, gemeldeter Stillstand 0
            if (!VK.folge[z].some((y) => hin[y] && her[y])) continue;
            let L = 0;
            for (let y = 0; y < nZ; y++)
                if (hin[y] && her[y]) {
                    gesehen[y] = 1;
                    L += VK.strecken[y >> 1].laenge / 2; // je Richtung die halbe Strecke
                }
            if (L > bestL) [teil, bestL] = [hin.map((h, y) => h & her[y]), L];
        }
        for (const [si, s] of VK.strecken.entries()) if (!teil[2 * si] && !teil[2 * si + 1]) s.fahrbar = false;
        VK.folge = VK.folge.map((l, z) => (teil[z] ? l.filter((y) => teil[y]) : []));
        VK.vor = vorAus(VK.folge);
        for (const s of VK.strecken) if (s.fahrbar) VK.zahl.laengeM += s.laenge;
        for (const ki of [...VK.wenden.keys()]) if (!fahrbarAn(ki).length) VK.wenden.delete(ki);
        if (boden.d > VG.flaecheM)
            this._bruchMelden(
                `BODEN: an der Spur von „${S.plan.name || S.key}“ liegt die Schicht ${boden.schicht} um ${boden.d.toFixed(2)} m neben der Fläche des Erdbaus, bei ${Math.round(boden.x)}/${Math.round(boden.z)} (${boden.schicht} ${boden.ist.toFixed(2)}, Fläche ${boden.soll.toFixed(2)}; hoeheMitHerkunft)` // prettier-ignore
            );
        // (und die Stadt, deren Netz am Ende keine fahrbare Wende trägt — die Stufe des Bodens an Strecke, Abbieger, Wende —, laut)
        if (!VK.wenden.size) {
            // je Stufe der Sprung am Boden (h0 → h1), die Schicht, die springt (grund, erdbau, gewaesser, edit), und der Plan allein
            // (`_ortGrundY`) dort — der Bruch nennt, WAS springt
            const gP = this._ortGrundY(S);
            const was = (q) => ` ${q.h0.toFixed(2)}→${q.h1.toFixed(2)} ${q.schicht} (Plan ${gP(q.x, q.z).toFixed(2)})`; // prettier-ignore
            this._bruchMelden(
                `VERKEHR: ${ort} fährt keinen Wagen — keine fahrbare Wende (Wenden im Plan ${N.kreuzungen.filter((K) => K.wende).length}, Stufen ${VK.zahl.stufen.map((q) => q.wo + "@" + Math.round(q.x) + "/" + Math.round(q.z) + was(q)).join(" ") || "keine"})` // prettier-ignore
            );
            return (S.verkehr = VK);
        }
        // DIE WENDE IST BODEN DER STADT (der Hebel der Dörfer, `_stlWegeBuild`): ihr Ring und ihre Plätze tragen Weg — die Natur
        // weicht ihnen (die Natur-Wand, `_aufWeg`), was schon dort wuchs, räumt der Takt. DER GEHWEG gehört zur Straße: jede
        // Trasse (ab `breiteM`) trägt ihn beidseits, so weit die Menge auf ihr geht (`_bewohnerStrecke`: `gehwegM` samt Streuung
        // und Kapsel) — bis hier ging sie neben der gemalten Straße, die Gangzeit auf Wegen fiel von 0,87 auf 0,51
        // DIE ABBIEGER DES NETZES (jeder Weg durch eine Kreuzung, den ein Zustand fährt, `VK.folge`): von der Spur hinein über den
        // Weg des Gesetzes (`wege`: gerade oder im Bogen) an die Spur hinaus — Boden der Stadt wie die Wende (fachwerk
        // `verkehrsBoden` legt ihn als Erdbau), Weg im Bild und Bahn im Raster der Spuren
        const abbieger = [];
        for (const [z, l] of VK.folge.entries())
            for (const y of l) {
                if (y === (z ^ 1)) continue; // die Wende: ihre Bahn liegt unten
                const [a, b] = [VK.strecken[z >> 1], VK.strecken[y >> 1]];
                const [rein, raus, K] = [a.spur[z & 1], b.spur[y & 1], VK.kp[z & 1 ? a.a : a.b]];
                if (rein.length && raus.length)
                    abbieger.push([
                        rein[rein.length - 1],
                        ...((K.wege || {})[(z >> 1) + ">" + (y >> 1)] || []),
                        raus[0],
                    ]);
            }
        const BW = AnazhRealm.BEWOHNER;
        const flaechen = {
            roads: S.plan.roads
                .filter((r) => r.w >= VG.breiteM)
                .map((r) => ({
                    pts: r.pts.map((q) => ({ x: S.ox + q.x, z: S.oz + q.z })),
                    w: 2 * (BW.gehwegM + BW.gehwegBreiteM + AnazhRealm.PLAYER_WALL_RADIUS),
                }))
                .concat(abbieger.map((pts) => ({ pts, w: 2 * VG.halbM }))),
            // DER BODEN DES VERKEHRS FÄLLT NIE UNTER DIE KAPPE (`_stlWegeBuild`): jede Form trägt eine Spur, ihre Zahl folgt dem Netz
            // (je Wende ~150). Bis w13-verkehr-heil schnitt die Kappe der Siedlung (900) still ab, was danach kam — im Netz der vier
            // Wenden von stadt-voll die Plätze der letzten (983/324): die Nachtfahrer der Wagen 2, 5 und 9 stiegen neben dem Weg ein
            kappe: Infinity,
        };
        // DER WENDEKREIS JE GATTUNG (fahrzeug-gattungen 2): der engste Bogen, den ihr Schwerpunkt im Kriechen fährt — die Lenksäule
        // trägt lenk · maxSteer / (1 + kriechMs · sfK) (der Deckel des Fahrers, `vKurve`), die Hinterachse rollt im Abstand
        // L / tan δ um die Mitte, der Schwerpunkt c vor ihr: R = √((L / tan δ)² + c²). Band: der Wendekreis von Wand zu Wand
        // eines Transporters der 3,3-m-Klasse liegt bei 12,3–13,6 m (Ford Transit L2 · VW Crafter), eines Kompakten bei
        // 10,5–11 m — hier bis an die Mitte Transporter 6,83 m, SUV 5,90 m. Leser: der Bogen zwischen Platz und Kreis
        // (`_verkehrPlatzBogen`): je Wagen seiner (`_verkehrZugPunkte`), im Boden und im Raster der weiteste; und das
        // Ausscheren der Bahn im Raster (unten, je Gattung im Wendekreis des Gesetzes).
        // DER WENDEKREIS DES GEWÄHLTEN WAGENS (Koordinator 5.12., „EINE Lage-Quelle“): auf dem Platz steht, was vehicle-core
        // `wagenFuer` aus der Gattung und dem Jahr des Orts wählt (`_verkehrFahrzeug`, dasselbe wie `_verkehrWagenStellen`) — sein
        // Fahr-Satz trägt den Wendekreis, die Linie, die Hülle und das Tempo des Fahrplans (`_verkehrFahrplanLegen`), je Wagen
        // `W.fz`. Bis hier rechnete der Bauer die Gattungen von heute: das Fuhrwerk (Radstand 2,2 m) fuhr den Kreis des Transporters
        const vcF = globalThis.__vehicleCore;
        if (!vcF || typeof vcF.flotte !== "function" || typeof vcF.gattungBand !== "function")
            return AnazhRealm._kernPflichtBruch("vehicle:flotte");
        const seed = S.plan.seed >>> 0;
        // die Gattung aus dem Anteil, der Pickup aus der Rolle des Hauses (vehicle-core `flotte`, `LAST_ROLLE`), die Form aus Rolle ×
        // Jahr × Kulturraum des Orts (`wagenFuer`, die Region des Plans)
        // — und das Motorrad aus Gegenwart und Klima des Orts (vehicle-core `einspurAnteil`, B25); der Nerv des Anteils (Ratsche)
        // liest denselben Wert, den die Flotte setzt
        const lage = this._verkehrOrt(S.plan);
        const flotte = vcF.flotte(
            von.slots.length,
            seed,
            von.slots.map((si) => S.plan.slots[si] && S.plan.slots[si].rolle),
            lage
        );
        const einRiss = vcF.einspurAnteilHaelt(lage, vcF.einspurAnteil(lage.jahr, lage));
        if (einRiss) this._bruchMelden(`VERKEHR: am Ort „${S.plan.name || "?"}“ ${einRiss} — Täter vehicle-core einspurAnteil (platz3)`); // prettier-ignore
        const jahr = lage.jahr;
        const grund = this._verkehrUntergrund(S); // (die Kufe gleitet auf dem Grund des Orts, `_verkehrFahrzeug`)
        const fahrzeuge = von.slots.map((_, w) =>
            AnazhRealm._verkehrFahrzeug(flotte[w], jahr, seed + w, S.plan.region, grund, N && N.steig)
        );
        // (der Nerv der Zeit des Einspurigen, B25: die Wahl, die `wagenFuer` setzt, nie jünger als ihre Epoche — O(1) je Wagen)
        for (const F of fahrzeuge) {
            const zRiss = vcF.einspurZeitHaelt(F.wahl.rezept, F.wahl.ov, jahr);
            if (zRiss) this._bruchMelden(`VERKEHR: am Ort „${S.plan.name || "?"}“ ${zRiss} — Täter vehicle-core einspurZeit (platz2)`); // prettier-ignore
        }
        const gattungen = [...new Map(fahrzeuge.map((F) => [F.key, F.satz]))];
        VK.wendeR = AnazhRealm._verkehrWendeR(gattungen);
        VK.wendeRMax = Math.max(...VK.wendeR.values());
        // DIE ROUTE IM KREIS IHRER LINIE (mensch.netz.verkehr S1): die Linie des Fahrers mittelt die Route je Meter über ±kurveM
        // (`_fahrerLinie`) — ein Kreis vom Radius ρ rückt dabei auf ρ · Σ cos(k/ρ) / (2·kurveM + 1) zusammen (kurveM 4, ρ 7 m:
        // 6,57 m). So weit (`linieR`, je Gattung, 1 % darüber) biegt ihre Route, dass die Linie nie enger dreht als ihr Wendekreis:
        // der Transporter 7,35 m, der SUV 6,35 m. Leser: der Bogen zwischen Platz und Kreis und die Route der Linie
        // (`_verkehrImKreis`). Die Formel ist die des Gesetzes (fachwerk `linieKreis`): mit ihr bemisst der Plan den Ring jeder
        // Wende nach dem größten Wagen der Flotte (`wendeRVon`)
        VK.linieR = new Map([...VK.wendeR].map(([g, R]) => [g, FC.linieKreis(R, AnazhRealm.VERKEHR.kurveM)]));
        VK.linieRMax = Math.max(...VK.linieR.values());
        // DIE WENDE TRÄGT DEN GRÖSSTEN WAGEN (Koordinator 6.12.): liegt ein Ring enger als die Linie eines Wagens der Flotte, schert
        // er aus ihm — laut, nie still (ein Plan vor dem Ring je Ort, ein Stil des Wirts, der vom Gesetz abweicht)
        const eng = [...VK.wenden.values()].filter((w) => w.r < VK.linieRMax - 1e-6);
        if (eng.length)
            this._bruchMelden(`VERKEHR: ${eng.length} Wende(n) von „${S.plan.name || S.key}" liegen enger (${eng[0].r} m) als die Linie des größten Wagens (${VK.linieRMax.toFixed(2)} m)`); // prettier-ignore
        // der längste halbe Wagen der Flotte (exportDrive.huelle wie `_verkehrMass`): so weit reicht eine Hülle über ihre Mitte
        // hinaus (die Boxen, die sie erreicht, `_verkehrSchritt`)
        VK.hlMax = Math.max(...gattungen.map(([, d]) => AnazhRealm._verkehrHuelle(d).hl));
        for (const w of VK.wenden.values()) {
            const ring = [];
            for (let a = 0; a <= 2 * Math.PI + 1e-9; a += 1 / w.r)
                ring.push({ x: w.x + Math.cos(a) * w.r, z: w.z + Math.sin(a) * w.r });
            flaechen.roads.push(
                { pts: ring, w: 2 * VG.halbM + VG.ringRandM },
                { pts: w.ein, w: 2 * VG.halbM },
                { pts: w.aus, w: 2 * VG.halbM }
            );
            for (const p of w.plaetze) {
                const [fx, fz] = [Math.sin(p.fahrt) * VG.parkL * 0.5, Math.cos(p.fahrt) * VG.parkL * 0.5];
                flaechen.roads.push({
                    pts: [
                        { x: p.x - fx, z: p.z - fz },
                        { x: p.x + fx, z: p.z + fz },
                    ],
                    w: VG.parkB,
                });
                // DER BOGEN ZWISCHEN PLATZ UND KREIS trägt Weg wie Ring und Platz (aus ihm, in ihn: je Punkt seines Bogens im
                // weitesten Wendekreis, breit wie der Ring) — bis pflicht.C#1 fuhr, wer ausparkte, über ungemalten Boden (stadt-voll
                // 23 Uhr: Wagen 5, 14 und 16 je 9 m von der Mitte ihrer Wende, `_aufWeg` nein)
                for (const s of [1, -1])
                    flaechen.roads.push({
                        pts: [{ x: p.x, z: p.z }, ...this._verkehrPlatzBogen(w, p, s, VK.linieRMax).B],
                        w: 2 * VG.halbM + VG.ringRandM,
                    });
            }
        }
        // (die Flächen des Bodens in Raten für sich — je `WEGE_KARTE.bauRate` Gassen eine, `_stlWegeRaten`; bis netz-14 in EINER:
        // `_stlWegeBuild` an Daetert 67 ms, und der Wendeplatz danach im selben Stück)
        yield;
        yield* this._stlWegeRaten(flaechen, { x: 0, z: 0 }, "verkehr:" + S.key);
        yield;
        // DER WENDEPLATZ IST FAHRBAHN (Koordinator 6.12., fachwerk `WENDE_ENDE`: die Wende ist ein Wendehammer am Ende der Straße):
        // der Kreis, den das Gesetz um den Ring frei hält (der Ring samt halbem Wagen und `wendeRandM`, fachwerk `versuch`), und der
        // Trichter von der Straße zu ihm (je Punkt der Bahn hinein und heraus das Stück zur Mitte) tragen den Belag der Straße, an
        // der die Wende liegt (ihr Rang `gen`, das Jahr und die Größe des Orts: fachwerk `wegQuerschnitt`) — die Insel liegt nicht
        // brach, der Platz liest sich als Teil der Straße. Bis hier trug nur das Band des Rings Weg, als getretene Erde neben dem
        // Pflaster, und die Mitte blieb Wiese
        const amPlatz = { roads: [], jahr: S.plan.jahr, groesse: S.plan.groesse, norm: S.plan.norm, kappe: Infinity };
        for (const w of VK.wenden.values()) {
            const [p, C] = [w.ein[0], { x: w.x, z: w.z }];
            let [gen, dMin] = [0, Infinity];
            for (const rd of S.plan.roads || [])
                for (const q of rd.pts || []) {
                    const d = Math.hypot(S.ox + q.x - p.x, S.oz + q.z - p.z);
                    if (d < dMin) [gen, dMin] = [rd.gen || 0, d];
                }
            amPlatz.roads.push({ pts: [C, { x: C.x + 0.05, z: C.z }], w: 2 * (w.r + VG.halbM + VG.wendeRandM), gen });
            for (const q of w.ein.concat(w.aus)) amPlatz.roads.push({ pts: [C, q], w: 2 * VG.halbM, gen });
        }
        if (amPlatz.roads.length) yield* this._stlWegeRaten(amPlatz, { x: 0, z: 0 }, "wendeplatz:" + S.key);
        yield;
        // DIE SPUREN IM RASTER (`_verkehrAufSpur`): je Zelle die Stücke der Spuren, der Abbieger, der Bahn und des Rings jeder
        // Wende, je Stück sein Ausscheren (`aus`, das fünfte Feld): in der Kurve schert der Wagen aus seiner Bahn — die weiteste
        // Gattung des Fahrzeug-Kerns in IHREM Wendekreis (`VK.wendeR`, `_verkehrAusscheren`), auf jedem Abbieger und
        // in jeder Wende; die Spur der Strecke biegt flach (0). Bis hier war die Fahrbahn überall nur den halben Wagen breit: wer am Rand
        // eines Abbiegers stand, stand nicht „auf ihr“ — der Wagen aber hielt vor ihm (seine Bahn samt Ausscheren, `_verkehrFolge`),
        // und beide warteten (stadt-voll 10 Uhr, die Kreuzung am Markt mit allen zwölf Abbiegern: 250 s, 18 Wagen dahinter). Bis
        // fahrzeug-gattungen 2 galt der längste Wagen des Stadt-Gesetzes (parkL) als Tangente: (parkL/2)²/(2·kurveR) = 0,66 m
        VK.spurRaster = new Map();
        // DER NERV DES AUSSCHERENS (B7, vehicle-core `leibAusscherenHaelt`): je Gattung schert ihr Kasten im Bogen ihrer Wende höchstens
        // so weit aus, wie der Kranz der Plätze trägt (fachwerk `verkehrsNetz`: (parkL/2)² / (2R) über die halbe Breite) — sonst sieht er
        // jeden Wagen am Platz in seiner Bahn und steht, bis der fortfährt. Einmal je Stadt, beim Namen der Gattung.
        const kurveAus = Math.max(
            ...gattungen.map(([g, d]) => {
                const [h, c] = [d.huelle, d.zweispur.c];
                const R = VK.wendeR.get(g);
                const aus = this._verkehrAusscheren({ c, bug: h.noseX, heck: h.tailX, hw: h.bw }, 1 / R);
                const riss = AnazhRealm._fahrSchrittGesetz().vc.leibAusscherenHaelt(aus, (VG.parkL / 2) ** 2 / (2 * R));
                if (riss) this._bruchMelden(`VERKEHR: ${riss} — Gattung ${g} in „${(S.plan && S.plan.name) || "?"}“ · Täter: vehicle-core leibAusscheren · stamm/siedlung-verkehr.js (_verkehrMass)`); // prettier-ignore
                return aus;
            })
        );
        const stueck = (a, b, aus) => {
            const M = AnazhRealm.BEWOHNER.rasterM;
            const rand = VG.halbM + AnazhRealm.PLAYER_WALL_RADIUS + V.spurRandM + aus; // der weiteste Leser (der Stand)
            for (
                let ix = Math.floor((Math.min(a.x, b.x) - rand) / M);
                ix <= Math.floor((Math.max(a.x, b.x) + rand) / M);
                ix++
            )
                for (
                    let iz = Math.floor((Math.min(a.z, b.z) - rand) / M);
                    iz <= Math.floor((Math.max(a.z, b.z) + rand) / M);
                    iz++
                ) {
                    const k = ix * 2097152 + iz;
                    (VK.spurRaster.get(k) || (VK.spurRaster.set(k, []), VK.spurRaster.get(k))).push(a.x, a.z, b.x, b.z, aus); // prettier-ignore
                }
        };
        const linie = (P, aus = 0) => {
            for (let i = 1; i < P.length; i++) stueck(P[i - 1], P[i], aus);
        };
        for (const s of VK.strecken) if (s.fahrbar) for (const P of s.spur) linie(P);
        // und der Weg durch jede Kreuzung (die Abbieger des Netzes)
        for (const P of abbieger) linie(P, kurveAus);
        for (const w of VK.wenden.values()) {
            linie(w.bahn, kurveAus);
            const ring = [];
            for (let a = 0; a <= 2 * Math.PI + 1e-9; a += 1 / w.r)
                ring.push({ x: w.x + Math.cos(a) * w.r, z: w.z + Math.sin(a) * w.r });
            linie(ring, kurveAus);
            // DER PLATZ UND SEIN BOGEN SIND FAHRBAHN (w28-ziel-plan): wer stundenlang steht, steht nie im Platz eines Wagens und nie
            // im Bogen, den er aus- und einparkt — der Platz bis an den Stand seines Fahrers (`standM` neben ihm), der Bogen ab dem
            // Ende des Platzes. Bis hier hielt nur die Hülle des geparkten Wagens den Stand fern: fuhr er fort, rückte der Stand
            // an seinen Ursprung zurück, und der Wagen fand ihn bei der Heimkehr im Platz (die Metropole um 10 Uhr, seit am Tor der
            // Burg auch Fremde arbeiten: Wagen 8 berührte zwei Stehende 156-mal und erreichte kein Ziel, gate:fahr-leben --verkehr)
            for (const p of w.plaetze) {
                const [fx, fz] = [Math.sin(p.fahrt) * VG.parkL * 0.5, Math.cos(p.fahrt) * VG.parkL * 0.5];
                const platzAus = VG.parkB / 2 + V.standM - 0.1 - VG.halbM - AnazhRealm.PLAYER_WALL_RADIUS - V.spurRandM;
                stueck({ x: p.x - fx, z: p.z - fz }, { x: p.x + fx, z: p.z + fz }, platzAus);
                for (const s of [1, -1])
                    linie(
                        this._verkehrPlatzBogen(w, p, s, VK.linieRMax).B.filter(
                            (q) => Math.hypot(q.x - p.x, q.z - p.z) >= VG.parkL / 2
                        )
                    );
            }
        }
        // DIE ECKEN DES BODENS DER SPUR (`_verkehrBodenEckenGang`): in Raten, einmal je Raster — jeder Edit danach kopiert sie nur
        yield* this._verkehrBodenEckenGang(VK);
        // DIE ORTE, DIE EINER ZUR ZEIT BEFÄHRT (`_verkehrZonen`: verträgliche zugleich): jede Kreuzung (drei und mehr fahrbare
        // Strecken), jede Enge, jede Wende samt Platz und ihren Bahnen bis an ihren Abzweig
        const zone = (art, x, z, r, konflikt = []) => {
            const Z = { art, x, z, r, halter: [], richtung: null, warte: [], konflikt };
            VK.zonen.push(Z);
            return Z;
        };
        // DIE ARME DER KREUZUNG (`Z.arme`, je Strecke die Stücke ihrer beiden Spuren von der Kreuzung nach außen, bis an ihren
        // Kreis verlängert — der Weg durch sie beginnt in ihrer Richtung): an ihnen misst die Durchfahrt, wie weit zwei Bahnen den
        // Raum teilen (`_verkehrLinie`, `_verkehrArmNah`)
        const arme = (ki, K) => {
            const A = new Map();
            for (const si of fahrbarAn(ki)) {
                const [s, l] = [VK.strecken[si], []];
                for (const d of [0, 1]) {
                    const P = (d === 0) === (s.b === ki) ? s.spur[d].slice().reverse() : s.spur[d];
                    if (P.length < 2) continue;
                    const L = Math.hypot(P[1].x - P[0].x, P[1].z - P[0].z) || 1;
                    const vor = Math.max(0, Math.hypot(P[0].x - K.x, P[0].z - K.z) - K.r);
                    let a = { x: P[0].x - ((P[1].x - P[0].x) / L) * vor, z: P[0].z - ((P[1].z - P[0].z) / L) * vor };
                    for (const b of P) {
                        if (Math.hypot(b.x - K.x, b.z - K.z) > K.r + V.armM) break;
                        l.push(a.x, a.z, b.x, b.z);
                        a = b;
                    }
                }
                A.set(si, l);
            }
            return A;
        };
        for (const [ki, K] of VK.kp.entries())
            if (fahrbarAn(ki).length >= 3)
                VK.kpZone.set(
                    ki,
                    Object.assign(zone("kreuzung", K.x, K.z, K.r, K.konflikt || []), { arme: arme(ki, K) })
                );
        // die Enge samt einer Wagenlänge davor (`engeRandM`): wer ihr entgegenkommt, wartet, wo der in ihr an ihm vorbeikommt — nur
        // wo eine gefahrene Spur sie trägt (`_verkehrSpur`): eine Enge hinter dem Abzweig der Wende fährt keiner, ihre Bahnen hinein
        // und heraus trennt das Gesetz (bis hier stand sie dort als Ort, und wer auf der Bahn hinein durch ihren Kreis fuhr, fuhr
        // „ohne Schlüssel“ — stadt-voll, die Enge 914/298 der Wende 908/289, 10 Uhr 157×)
        for (const s of VK.strecken)
            s.engZonen = s.fahrbar
                ? s.engen
                      .filter((e) =>
                          [0, 1].some((d) =>
                              this._verkehrSpur(VK, s, d).some((q) => Math.hypot(q.x - e.x, q.z - e.z) < e.r)
                          )
                      )
                      .map((e) => zone("enge", e.x, e.z, e.r + V.engeRandM))
                : [];
        // DIE WENDE IST IHR RING SAMT PLATZ (der Ort, an dem wer aus dem Platz oder in ihn fährt, den Weg der Durchfahrt kreuzt), IHRE
        // BEGEGNUNG EINE ENGE (fachwerk `engen`: wo Bahn hinein und heraus einander samt dem Ausscheren im Bogen näher als zwei halbe
        // Wagen kommen; je Richtung, hinein 0, heraus 1, `_verkehrZugZonen`, in ihrem genauen Maß ohne den Vorlauf `engeRandM` der
        // Strecke) — sonst kreuzen die Bahnen keinen Wagen, wer auf ihnen fährt, folgt dem vor ihm. Bis w13-verkehr-heil reichte die
        // Wende bis an den Abzweig beider Bahnen (stadt-voll, die Wende 924/354: 44,9 m, 105 m der Linie je Durchfahrt): wer
        // ausparkte, wartete, bis keiner mehr auf 105 m der Bahn fuhr (23 Uhr eine Reihe von sieben 90 s vor dem Abzweig), und wer
        // sie verträglich durchfuhr, begegnete dem Entgegenkommenden, wo beide Bahnen 2,42 m nebeneinander liefen (die Wende 908/289,
        // 0,08 m bis „Wagen in Wagen"). DIE SCHLEIFE TRÄGT, WEN SIE FASST (die Regel des Kreisverkehrs): so viele Wagen samt Abstand,
        // wie ihre Bahn außer der Begegnung lang ist, halten die Wende zugleich, wer dann kommt, wartet draußen — ohne sie hielten
        // zwei Hineinfahrende die Begegnung, der Herausfahrende wartete vor ihr und der Ring hinter ihm (die West-Wende 668/419:
        // 7 Halter, eine Fahrt 671 s).
        for (const w of VK.wenden.values()) {
            w.zone = zone("wende", w.x, w.z, w.r + VG.halbM + VG.parkRandM + VG.parkB + VG.parkL / 2);
            w.engZonen = (w.engen || []).map((e) => zone("enge", e.x, e.z, e.r));
            let L = 0;
            for (let i = 1; i < w.bahn.length; i++)
                if (!w.engZonen.some((Z) => Math.hypot(w.bahn[i].x - Z.x, w.bahn[i].z - Z.z) < Z.r))
                    L += Math.hypot(w.bahn[i].x - w.bahn[i - 1].x, w.bahn[i].z - w.bahn[i - 1].z);
            w.zone.platz = Math.max(1, Math.floor(L / (VG.parkL + V.abstandM)));
        }
        // DIE FAHRER: je Wagen des Gesetzes zwei — bei Tag die erste Person seines Hauses, bei Nacht die zweite (der Nachtfahrer,
        // koerper-core TAGES_GESETZ: am Platz wechselt die Schicht, der Wagen fährt bei Tag und bei Nacht); steht das Haus nicht
        // oder trägt es die Person nicht, fährt die erste freie der folgenden Häuser (bis hier fuhr dort keiner: 4 von 20 Wagen
        // der Metropole ohne Fahrer). Sein Platz liegt an der Wende nächst der Tür des Tagfahrers, die nächste mit freiem Platz.
        S.verkehr = VK; // (Netz, Boden, Raster und Orte stehen: die Stadt trägt ihren Verkehr, die Wagen folgen in diesem Zug)
        const leute = new Map(S.liste.map((x) => [x.seed, x]));
        const nS = S.plan.slots.length;
        const frei = (si, p) => {
            for (let k = 0; k < nS; k++) {
                const x = leute.get(`${seed}:${(si + k) % nS}:${p}`);
                // (kein Kind am Steuer und keiner unter erwachsenJ, ALTER_GESETZ: am Steuer der Schicht stand in Daetert ein 16-Jähriger,
                // sein Soll der Bildung 3,5 h je Tag fiel ganz aus — mensch.geist.tag S2; und keiner ohne Tür: sein Wagen parkt an der
                // Wende nächst SEINER Tür, ohne sie warf der Tausch „null.x“ an tuer.x, A76b)
                if (
                    x &&
                    !x.wagen &&
                    x.rolle !== "kind" &&
                    x.orte.tuer &&
                    x.orte.jahre >= window.__koerperCore.ALTER_GESETZ.erwachsenJ
                )
                    // prettier-ignore
                    return x;
            }
            return null;
        };
        // DIE FLOTTE DER STADT ist Gesetz des Fahrzeug-Kerns (vehicle-core `flotte`: seine Gattungen nach ihrem Anteil am Bestand,
        // gemischt mit dem Samen der Stadt) — der Wagen w fährt die Gattung w. Bis fahrzeug-gattungen wählte der Same jedes Fahrers
        // aus einer Tafel des Wirts (Kleinwagen, Limousine, SUV): die Stadt am Messort stadt-voll fuhr 3 Gattungen.
        for (const [w, si] of von.slots.entries()) {
            const b = frei(si, 0);
            if (!b) {
                VK.zahl.ohneFahrer++;
                continue;
            }
            b.wagen = true;
            const nacht = frei(si, 1) || frei(si + 1, 0);
            b.wagen = null;
            if (!nacht) VK.zahl.ohneNacht++;
            const tuer = b.orte.tuer;
            const wahl = [...VK.wenden.entries()]
                .filter(([, x]) => x.frei.length)
                .sort(
                    (p, q) =>
                        Math.hypot(p[1].x - tuer.x, p[1].z - tuer.z) - Math.hypot(q[1].x - tuer.x, q[1].z - tuer.z)
                )[0];
            if (!wahl) {
                VK.zahl.ohnePlatz++;
                continue;
            }
            const [ki, wende] = wahl;
            const park = wende.frei.shift();
            const gen = this._rollGenome(`${seed}:${si}`, "verkehr");
            const typ = flotte[w];
            const W = {
                S,
                b,
                fahrer: nacht ? [b, nacht] : [b],
                nr: w,
                gen,
                typ,
                // der gewählte Wagen (`_verkehrFahrzeug`): sein Schlüssel (Wendekreis, Linie, Fahrplan), die Wahl, sein Fahr-Satz
                fz: fahrzeuge[w].key,
                wahl: fahrzeuge[w].wahl,
                satz: fahrzeuge[w].satz,
                ki,
                wende,
                park,
                entry: null,
                zustand: "steht",
                heim: false,
                letzter: null,
                zugN: 0,
                F: null,
                T: { gas: 0, bremse: 0, lenken: 0, handbremse: true },
                zonen: [],
                reihe: new Set(),
                dtAcc: 0,
                takt: w,
                // der Blick des Fahrers versetzt je Wagen (`folgeTakt`): nie sieht die ganze Stadt im selben Schritt
                folgeH: (w % V.folgeTakt) * AnazhRealm.FIXED_DT,
                leiber: null,
                vorne: null,
                vorder: null,
                grund: null,
                warteS: 0,
                stehtS: 0,
                kriechS: 0,
                kriechOrt: null,
                weg: 0,
                ankunft: true,
                sitzt: false,
                // das Ziel der Fahrt (`_verkehrZielNeu`): die Wende, ihr Anlass, der Weg dorthin, der Zähler der Fahrten; die Ankünfte, die Uhr
                // des Wagens (seine Sim-Schritte) und der Anfang der Fahrt (`_verkehrAngekommen`)
                ziel: null,
                anlass: null,
                zielWeg: null,
                zielN: 0,
                ziele: 0,
                uhr: 0,
                fahrtAb: 0,
                // DIE LIEFERUNG (`_verkehrLieferung`): sein Bestand (koerper `bestandHalter` „wagen"), sein Werk und sein Stand, die
                // Wenden seiner geplanten Ziele in ihrer Folge (`_verkehrZielNeu` legt an, `_verkehrLieferAn` nimmt ab), das Bild
                // seiner Ladung (`_verkehrLadung`)
                bestand: null,
                lieferung: null,
                zielFolge: [],
                ladungBild: null,
                // DAS GESPANN IM BILD (`_verkehrGespannTakt`): null = noch nicht gefragt, false = der Wagen trägt keins (Motor, der
                // Mensch zieht) oder sein Guss brach, sonst die Gruppe seiner Tiere
                gespannBild: null,
            };
            // DER FAHRER: seine Rolle und sein Werk — der Stand neben seinem Wagen, auf der Seite fort vom Ring der Wende (nie in
            // seiner Spur), zum Wagen gewandt
            const [ux, uz] = [Math.cos(park.beta), Math.sin(park.beta)];
            const seite = VG.parkB / 2 + V.standM;
            const stand = { x: park.x + ux * seite, z: park.z + uz * seite, blick: Math.atan2(-ux, -uz) };
            for (const [k, f] of W.fahrer.entries()) {
                f.rolle = f.beruf = k ? "nachtfahrer" : "fahrer";
                f.wagen = W;
                f.orte.werk = stand;
            }
            if (!this._verkehrWagenStellen(W)) {
                VK.zahl.ohnePlatz++;
                for (const f of W.fahrer) f.wagen = null;
                continue;
            }
            VK.wagen.push(W);
        }
        // der Boden der Spur backt ab jetzt (`_verkehrBodenBacken`), nicht erst mit dem ersten Schritt: bis die Fahrer am Steuer
        // sitzen, trägt er (bis hier zahlte die erste Fahrt der Stadt ihn im Sim-Takt, 1,23 gegen 0,91 ms)
        if (VK.wagen.length) this._verkehrBoden(S, VK.wagen[0].entry);
        this._verkehrLieferung(S);
        this._verkehrRundeLegen(S);
        // (der Fahrplan entsteht in Scheiben im Takt, `_verkehrFahrplanSchritt` — bis hier in einem Zug beim Wachwerden der Stadt)
        // (die Gestalt der Flotte nennt ihre Sprosse am Plan jedes Orts, den die Sitzung kennt: `_flotteSprosse`)
        return VK;
    }
    // DIE GESTALT DER FLOTTE (mensch.fahrzeug.gestalt S1, „≥ 90 % erkannt“, vehicle-core `gattungBand`): je Wagen, ob das Auge ihn
    // BLIND aus seinen Maßen (Länge, Höhe, Radstand, Glas-Anteil, Neigung der Frontscheibe, Bodenfreiheit) als Wagen seiner Gattung
    // liest — genau sein Vorbild hält jedes Maß, kein zweites. `bau` nennt je Gattung, was das Auge liest, und die Vorbilder auf der
    // Straße (das Umfang-Maß „5 Gattungen“). DER ORT IST SEIN PLAN (Klasse „1 von 3 Orten gesehen“, Koordinator 4.12.): die Flotte
    // ist Gesetz des Plans (fachwerk `verkehrVon` → vehicle-core `flotte`, dieselbe Wahl wie `_verkehrAnlegen`), die Zeile liest
    // sie an jedem Ort, den die Sitzung kennt (`_stlWegeRaten`: der wache und der fern gemeldete), beim Samen seines Plans. Bis
    // hier las sie nur die Wagen der wachen Stadt und schwieg „1 von 3 Orten gesehen“ bei 100 %.
    // DER ORT DER FLOTTE (platz3 12.12., B25): die Gegenwart des Plans (jahr + spanne, wie `_verkehrWagenStellen`) und die EINE
    // Klima-Tafel des Orts (`_siedlungKlima`) — was vehicle-core `flotte` liest, damit das Motorrad fährt, wo Ort und Zeit es tragen
    _verkehrOrt(plan) {
        const K = this._siedlungKlima();
        return { jahr: plan.jahr + (plan.spanne || 0), winter: K.winter, sommer: K.sommer };
    }
    _flotteSprosse(plan) {
        const [FC, vcF] = [globalThis.__fachwerkCore, globalThis.__vehicleCore];
        if (!FC || typeof FC.verkehrVon !== "function") return AnazhRealm._kernPflichtBruch("fachwerk:verkehrVon");
        if (!vcF || typeof vcF.flotte !== "function" || typeof vcF.gattungBand !== "function")
            return AnazhRealm._kernPflichtBruch("vehicle:flotte");
        const von = FC.verkehrVon(plan);
        if (!von.n || !von.slots.length) return;
        // (dieselbe Flotte, die die Straße fährt — mit dem Ort; das Band der Gestalt ist eines der Wagen, das Motorrad trägt keins
        // in `GATTUNG_BAND`: es zählt hier nicht mit)
        const typen = vcF.flotte(von.slots.length, plan.seed >>> 0, von.slots.map((si) => plan.slots[si] && plan.slots[si].rolle), this._verkehrOrt(plan)).slice(0, von.slots.length).filter((t) => !(vcF.PRESETS[t].fx && vcF.PRESETS[t].fx.einspur)); // prettier-ignore
        if (!typen.length) return;
        const band = new Map(typen.map((t) => [t, vcF.gattungBand(t)]));
        const erkannt = typen.filter((t) => band.get(t) && band.get(t).erkannt).length;
        const vorbilder = [...new Set([...band.values()].filter(Boolean).map((b) => b.vorbild))];
        this._sprosse(
            "mensch.fahrzeug.gestalt",
            1,
            [{ wort: "erkannt_pct", wert: (100 * erkannt) / typen.length, richtung: "≥", soll: 90, einheit: "%" }],
            String(plan.seed >>> 0),
            Object.assign(
                { vorbilder: vorbilder.join(" "), wagen: typen.length },
                Object.fromEntries(
                    [...band].map(([g, b]) => [
                        g,
                        b
                            ? "liest " +
                              (b.liest.join("/") || "nichts") +
                              (b.aus.length ? " · außer Band " + b.aus.join(" ") : "")
                            : "ohne Band",
                    ])
                )
            )
        );
        // die Gestalt je Epoche (mensch.fahrzeug.gestalt S2, Leiter omen-d): IoU gegen die Maß-Hülle eines Museums-Objekts, im Leerlauf (vehicle-core `silhouetteZeile`)
        vcF.silhouetteZeile(typen, (s) => this._sprosse("mensch.fahrzeug.gestalt", 2, [{ wort: "silhouette_iou_masshuelle_min", wert: s.wert, richtung: "≥", soll: 0.7, einheit: "zahl" }], String(plan.seed >>> 0), s.bau)); // prettier-ignore
    }
    // DIE GATTUNGEN, DIE DIE STRASSE FÄHRT (`FLOTTE`; koordinator, 4.12.): das Boot und der Leiterwagen stehen am Ufer und im Hof, nie
    // im Ring. EINE Liste [Gattung, Fahr-Export] — der Bauer (Wendekreis, längste Hülle, Ausscheren im Raster) und `_verkehrWendeR`
    // lesen sie HIER; mein Schnitt 396635bb hatte sie dem Bauer genommen („gattungen is not defined“, stamm:lint am Zug z1029)
    static _verkehrGattungen() {
        const vc = globalThis.__vehicleCore;
        return vc.GATTUNGEN.filter((g) => vc.FLOTTE[g] > 0).map((g) => [g, vc.exportDrive(Object.assign({}, vc.PRESETS[g].s, vc.PRESETS[g].fx), g)]); // prettier-ignore
    }
    // DER WAGEN DES PLATZES (Koordinator 5.12., „EINE Lage-Quelle“): die Gattung der Flotte, das Jahr des Orts und der Same des
    // Wagens → was vehicle-core `wagenFuer` dort fahren lässt ({ rezept, ov }), sein Schlüssel (Rezept samt Stempel der Zeit) und
    // sein Fahr-Satz (`exportDrive` mit demselben Stempel, den der Bau trägt, `_verkehrWagenStellen`) — EINE Quelle für Wendekreis,
    // Linie und Fahrplan. Ohne Jahr der Wagen von heute (`wagenFuer`); `kultur` der Kulturraum des Orts (die Region des Plans).
    // DIE KUFE AUF DEM GRUND DES ORTS (Kopf „Gespanne zu Ende“): `grund` (`_verkehrUntergrund`) reist im Stempel des Schlittens
    // (vehicle-core `untergrund`: die Reibung der Kufe KUFE_REIBUNG, mit ihr die Zahl der Tiere) — nur am Schlitten der Kultur und
    // nur, wo er nicht der nackte Boden ist (das Gesetz nimmt ihn ohne Wort): jeder andere Wagen trägt seinen Stempel byte-gleich.
    // DIE FUHRE AM HANG DES ORTS (Koordinator 6.12., „Hang je Ort“): `steig` ist das steilste Stück der Fahrt des Orts (fachwerk
    // `verkehrSteig`, `plan.verkehr.steig`) — der Wagen, der Last trägt, lädt nach ihm (vehicle-core `lastSteig` → Stempel
    // `steig`, `ladungForm`); in der Ebene oder ohne Last trägt er keinen Stempel (byte-gleich).
    static _verkehrFahrzeug(typ, jahr, saat, kultur, grund, steig) {
        const vc = globalThis.__vehicleCore;
        let wahl = vc.wagenFuer(typ, jahr, saat, kultur);
        const F = wahl.ov && wahl.ov.fuhrwerk != null ? vc.FUHRWERK[wahl.ov.fuhrwerk] : null;
        if (F && F.topo === "schleife" && grund && grund !== "boden")
            wahl = Object.assign({}, wahl, { ov: Object.assign({}, wahl.ov, { untergrund: grund }) });
        const st = vc.lastSteig(steig);
        const P0 = vc.PRESETS[wahl.rezept];
        if (st != null && vc.epocheForm(Object.assign({}, P0.s, P0.fx, wahl.ov || {})).ladung)
            wahl = Object.assign({}, wahl, { ov: Object.assign({}, wahl.ov, { steig: st }) });
        const P = vc.PRESETS[wahl.rezept];
        const key = wahl.rezept + (wahl.ov ? ":" + JSON.stringify(wahl.ov) : "");
        return { key, wahl, satz: vc.exportDrive(Object.assign({}, P.s, P.fx, wahl.ov || {}), wahl.rezept) };
    }
    // DER GRUND DES ORTS (Kopf „Gespanne zu Ende“): worauf die Kufe am Platz der Siedlung gleitet, wenn ihr Verkehr entsteht — in
    // der Schnee-Decke (`_schneeTrittInDecke` > 0) Schnee, über dem Gefrierpunkt der Luft dort (`_temperaturAt`) nasser Schnee, sonst
    // der nackte Boden. → "schnee" | "nassschnee" | "boden"
    _verkehrUntergrund(S) {
        const pz = S.plan && S.plan.platz;
        if (!pz || !Number.isFinite(pz.x) || !Number.isFinite(pz.z)) return "boden";
        const y = this.getTerrainHeightAt(pz.x, pz.z);
        if (!Number.isFinite(y) || !(this._schneeTrittInDecke(pz.x, y, pz.z) > 0)) return "boden";
        return this._temperaturAt(y) > 0 ? "nassschnee" : "schnee";
    }
    // DER WENDEKREIS JE GATTUNG ALS GESETZ (koordinator, 4.12.): Funktion des Fahrzeug-Kerns und des Fahr-Stils allein, nie der
    // Siedlung — der Bauer (`_verkehrAnlegen`) und jede Bühne, die einen Verkehr ohne Plan stellt (scripts/diag-takt.cjs T11), lesen
    // ihn HIER. Bis hier rechnete ihn nur der Bauer; die Bühne trug einen Verkehr von Hand ohne `wendeR`, und seit die Folge ihn
    // liest (`_verkehrFolge`, 719490cd) stürzte die Takt-Wand am main ab („reading 'get'“, Nachwache 099e3d4c)
    // Die Formel ist die des Gesetzes (fachwerk `wendeKreis`, mit ihr bemisst der Plan den Ring der Wende), der Stil der des Wirts.
    static _verkehrWendeR(gattungen = AnazhRealm._verkehrGattungen()) {
        const [ST, FC] = [AnazhRealm.VERKEHR.stil, globalThis.__fachwerkCore];
        return new Map(gattungen.map(([g, d]) => [g, FC.wendeKreis(d, ST.lenk, ST.kriechMs)]));
    }

    // DIE LIEFERUNG (Meisterkarte 2 mensch.wirtschaft.handel S1; das Gesetz: koerper BESTAND_GESETZ, `bestandAnkunft` ·
    // `bestandZiel`): je Wagen der Stadt EIN Stand (der Reihe nach über die Händler, `_bestandAnlegen`) und EIN Werk seiner Ware —
    // das nächste zu seinem Platz, das noch kein Wagen holt; ihre Wenden sind die, die ihnen am nächsten liegen. Der Wagen fährt
    // leer zum Werk, lädt, was es hat, fährt zum Stand und lädt ab; was er trägt, steht auf seinem Dach (`_verkehrLadung`). Ein
    // Stand ohne Wagen bekommt nichts — er leert sich binnen seines Tags. Bis hier fuhr jeder Wagen von Wende zu Wende, die sein
    // Same wählte, und trug nichts (handel#1, GTX c445936d: 21 von 21 mit Fahrer, kein Satz trug eine Ware).
    _verkehrLieferung(S) {
        const KC = window.__koerperCore;
        const VK = S.verkehr;
        const staende = (S.liste || []).filter((b) => b.bestand && b.bestand.art === "stand");
        const werke = (S.liste || []).filter((b) => b.bestand && b.bestand.art === "werk");
        if (!staende.length || !werke.length || !VK.wenden.size) return;
        const wende = (p) => {
            let [ki, d] = [null, Infinity];
            for (const [k, w] of VK.wenden) {
                const q = Math.hypot(w.x - p.x, w.z - p.z);
                if (q < d) [ki, d] = [k, q];
            }
            return ki;
        };
        const h = this._weltStunde();
        const geholt = new Set();
        // DER WEG LIEGT ZWISCHEN ZWEI WENDEN: ein Werk, dessen Wende die seines Stands ist, liefert nicht — der Wagen lüde und lüde
        // im selben Halt ab, keine Ware läge je auf einem Weg (handel#1, Radeon 22.11. stadt-voll: 14 von 21 Wagen, 5 geladen, 0 gefahren);
        // findet sein Stand kein solches Werk, nimmt er den nächsten Stand der Reihe
        for (const [i, W] of VK.wagen.entries()) {
            let [st, wk, stKi] = [null, null, null];
            for (let j = 0; j < staende.length && !wk; j++) {
                st = staende[(i + j) % staende.length];
                stKi = wende(st.orte.werk);
                let d = Infinity;
                for (const b of werke) {
                    if (b.bestand.ware !== st.bestand.ware || wende(b.orte.werk) === stKi) continue;
                    const q =
                        Math.hypot(b.orte.werk.x - W.park.x, b.orte.werk.z - W.park.z) + (geholt.has(b) ? 1e6 : 0);
                    if (q < d) [wk, d] = [b, q];
                }
            }
            if (!wk) continue;
            geholt.add(wk);
            W.bestand = KC.bestandHalter("wagen", st.bestand.ware, h, 0);
            W.lieferung = {
                werk: wk,
                stand: st,
                werkKi: wende(wk.orte.werk),
                standKi: stKi,
                plan: "werk",
            };
        }
    }

    // DIE LINIE DER STADT (mensch.netz.verkehr S2, der Anlass dessen, der nichts liefert; `_verkehrAnlass`): je Wende die Häuser,
    // deren Tür ihr am nächsten liegt (je Haus EINE Tür der Liste), und die Runde über die Wenden, die Häuser tragen, als Kette der
    // nächsten Nachbarn ab der mit den meisten (`_verkehrRunde`) — Gesetz des Plans, kein Same, keine Uhr: nach dem Sprung fährt
    // dieselbe Linie.
    _verkehrRundeLegen(S) {
        const VK = S.verkehr;
        if (!VK || !VK.wenden.size) return;
        const haus = new Map();
        for (const b of S.liste || []) {
            const t = b.orte && b.orte.tuer;
            if (t) haus.set(Math.round(t.x * 10) + ":" + Math.round(t.z * 10), t);
        }
        const punkte = [...VK.wenden].map(([ki, w]) => ({ ki, x: w.x, z: w.z, haeuser: 0 }));
        for (const t of haus.values()) {
            let [p, d] = [null, Infinity];
            for (const q of punkte) {
                const e = Math.hypot(q.x - t.x, q.z - t.z);
                if (e < d) [p, d] = [q, e];
            }
            p.haeuser++;
        }
        VK.runde = AnazhRealm._verkehrRunde(punkte);
    }

    // DER FAHRPLAN DER STADT (mensch.netz.verkehr, Koordinator 5.12.: „der Wagen ist eine Funktion seiner Zeit auf seiner Linie, wie
    // die Leute die Funktion ihres Tags sind“): je Wagen die Kette seiner Anlässe ab der Wende seines Platzes (`_verkehrAnlass`,
    // dieselbe Wahl wie am Steuer), bis sie sich schließt — die LINIE; ihre Züge sind die der Fahrt (`_verkehrZugPunkte`: die Wende,
    // die Spur, der Weg des Gesetzes durch jede Kreuzung, `_verkehrWegZu`), ihr Takt das Tempo des Fahr-Satzes in geschlossener Form
    // (`_verkehrTakt`: Kurve, Bremsen, ein Halt je Wende), ganze Runden je Tag. Wagen derselben Linie teilen sie; DER VERSATZ
    // (`_verkehrVersatz`) legt jeden so in die Zeit, dass keine zwei zugleich eine Enge oder Kreuzung befahren — eine Eigenschaft
    // der Funktion, kein Ausweichen zur Laufzeit. Einmal je Stadt und Tag-Länge (Gebot 7: die Kosten an der Änderung).
    // Leser: `_verkehrWo` (die Lage zu jeder Zeit), der Takt (`_tickVerkehr`: der Wagen ohne Leib am Steuer fährt fern, `W.fern`) und der
    // Eintritt ins Bild (`_verkehrEinsteigen`). Bis hier stand jeder Wagen, dessen Fahrer keinen Leib trug, an seinem Platz (die
    // 4851 am 5.12.: Huagbog 209 m vor dem Auge, 2 von 2 „steht“, am Steuer 0).
    // Ganz in einem Zug (die Linse, node); die Welt legt ihn in Scheiben über die Bilder (`_verkehrFahrplanSchritt`).
    _verkehrFahrplanLegen(S) {
        const gang = this._verkehrFahrplanGang(S);
        for (;;) {
            const r = gang.next();
            if (r.done) return r.value;
        }
    }

    // DER FAHRPLAN IN SCHEIBEN (Gebot 7, Koordinator 5.12.: „Legen des Fahrplans im Bild ≤ 8 ms je Takt“): der Fahrplan ist eine
    // reine Funktion der Stadt — `_tickVerkehr` legt ihn Stück für Stück, höchstens `legenJeBild` Scheiben je Bild über alle
    // Städte (eine Scheibe: der Takt einer Linie oder ein Anlauf des Versatzes), bis er fertig ist. Bis dahin fährt die Stadt nach
    // dem alten (die neue Tag-Länge) oder steht, wie vor dem Fahrplan (der Wagen ohne `W.fahrplan`, das Wachwerden). Bis hier legte
    // ihn `_verkehrAnlegen` und `_tickVerkehr` in einem Zug: Daetert mit Engstellen samt Sicht ~250 ms (node) — ein Stau von 15
    // Bildern beim Wachwerden der Stadt. → der Rest der Scheiben dieses Bilds
    // DER ABGERISSENE GANG (6.12. 08:03, Folge: „Generator is already running at _verkehrFahrplanGang.next“ je Bild): beendet die Tür
    // einen Akt mitten im Leib des Gangs, beginnt er neu aus seiner Quelle — der EINE Fahrer jedes gehaltenen Gangs (`_gang`); bis
    // bewohner25 trug der Fahrplan dafür einen eigenen Merker `laeuft`.
    _verkehrFahrplanSchritt(S, tagS, rest) {
        const VK = S.verkehr;
        let F = VK.fahrplanGang;
        if (!F || F.tagS !== tagS)
            F = VK.fahrplanGang = { tagS, gang: this._gang("verkehrFahrplan", () => this._verkehrFahrplanGang(S)) };
        for (; rest > 0; rest--) {
            const r = F.gang.next();
            if (r.done) {
                if (VK.fahrplanGang === F) VK.fahrplanGang = null;
                return rest - 1;
            }
        }
        return rest;
    }

    // (der Fahrplan als Gang: jedes `yield` ist eine Scheibe; erst am Ende gilt er — `VK.fahrplan` und `W.fahrplan` zugleich)
    *_verkehrFahrplanGang(S) {
        const VK = S.verkehr;
        const G = AnazhRealm.VERKEHR_FAHRPLAN;
        const V = AnazhRealm.VERKEHR;
        const FP = { tagS: this._kalender().tagS, linien: [], treffen: 0, kern: 0, ohneLinie: 0 };
        if (!VK.zahl.eintritt) VK.zahl.eintritt = { n: 0, maxM: 0, summeM: 0 };
        if (!VK.wagen.length || VK.wenden.size < 2 || !VK.folge) {
            for (const W of VK.wagen) W.fahrplan = null;
            return (VK.fahrplan = FP);
        }
        if (!VK.runde) this._verkehrRundeLegen(S); // (ein Verkehr von vor der Linie, der Tausch am Ort)
        const wenden = [...VK.wenden.keys()];
        const fahrbar = (ki) => VK.kp[ki].strecken.find((x) => VK.strecken[x].fahrbar);
        // der Weg EINES Anlasses als Züge, wie `_verkehrZuege` ihn legt: die Wende, an der er beginnt, dann die Strecken über den
        // kürzesten Abbieger zum Ziel, durch jede andere Wende hindurch — null, wo das Netz ihn nicht trägt
        const weg = (leg, nr) => {
            const zu = this._verkehrWegZu(S, leg.nach);
            const out = [{ art: "wende", ki: leg.von, leg: nr }];
            let [si, ki0, vor, von] = [fahrbar(leg.von), leg.von, undefined, undefined];
            for (let n = 0; n < 64 && si !== undefined; n++) {
                const dir = VK.strecken[si].a === ki0 ? 0 : 1;
                out.push({ art: "strecke", si, dir, vor, von, leg: nr });
                const s = VK.strecken[si];
                const ki = dir === 0 ? s.b : s.a;
                if (VK.kp[ki].ende) {
                    if (ki === leg.nach) return out;
                    if (!VK.wenden.has(ki)) return null;
                    out.push({ art: "wende", ki, leg: nr });
                    [si, ki0, vor, von] = [fahrbar(ki), ki, undefined, undefined];
                    continue;
                }
                const so = zu.get(2 * si + dir);
                if (so === undefined || !VK.folge[2 * si + dir].some((y) => y >> 1 === so)) return null;
                [vor, von, ki0] = [(VK.kp[ki].wege || {})[si + ">" + so] || [], si, ki];
                si = so;
            }
            return null;
        };
        // (die Kreuzungen des Netzes: drei und mehr Strecken, auch wo eine nicht befahren wird — die Vorfahrt, unten)
        const kreuz = VK.kp.filter((K) => K.r > 0 && (K.strecken || []).length >= 3).map((K) => ({ x: K.x, z: K.z, r: K.r })); // prettier-ignore
        const orte = VK.zonen.map((Z) =>
            Z.art === "wende" ? null : { x: Z.x, z: Z.z, r: Z.r, sicht: Z.art === "enge" }
        );
        const gesetz = {
            tagS: FP.tagS,
            tempoMs: V.tempoMs,
            querMs2: G.querMs2,
            bremsMs2: V.bremsMs2,
            kriechMs: V.stil.kriechMs,
            kurveM: V.kurveM,
            haltS: G.haltS,
            haltRandS: G.haltRandS,
            haltMinS: G.haltMinS,
            haltLadenS: G.haltLadenS,
            reaktionS: G.reaktionS,
        };
        const je = new Map();
        const wahl = [];
        for (const W of VK.wagen) {
            const L = W.lieferung ? { werkKi: W.lieferung.werkKi, standKi: W.lieferung.standKi, plan: W.lieferung.plan } : null; // prettier-ignore
            const [kette, da] = [[], new Map()];
            let von = W.ki;
            const zustand = () => von + ":" + (L ? L.plan : "");
            while (!da.has(zustand()) && kette.length < 64) {
                da.set(zustand(), kette.length);
                const A = AnazhRealm._verkehrAnlass(von, wenden, L, VK.runde);
                if (!A) break;
                kette.push({ von, nach: A.ki, plan: L ? L.plan : null });
                if (L && A.plan) L.plan = A.plan;
                von = A.ki;
            }
            const ab = da.get(zustand());
            let ring = ab === undefined ? [] : kette.slice(ab);
            // dieselbe Runde ab einem anderen Anlass ist dieselbe Linie (die Drehung ab dem kleinsten Schlüssel)
            const wort = (l) => l.von + ">" + l.nach + ":" + (l.plan || "");
            if (ring.length) {
                let k0 = 0;
                ring.forEach((l, k) => wort(l) < wort(ring[k0]) && (k0 = k));
                ring = ring.slice(k0).concat(ring.slice(0, k0));
            }
            const key = ring.map(wort).join(" ");
            if (!je.has(key)) je.set(key, { ring, W, wagen: [] });
            je.get(key).wagen.push(W);
            wahl.push(key);
        }
        // DIE LINIE TRÄGT IHRE TEMPO-KLASSE (Koordinator 6.12., „die Karren kriechen“; Form folgt Funktion): ein Fahrzeug fährt nie
        // unter seinem Schritt, nur damit es eine Linie mit einem langsameren teilt — dieselbe Runde fahren Wagen, deren Tempo
        // (`_verkehrFahrGesetz`) um höchstens `tempoTeilt` auseinander liegt, als EINE Linie; die übrigen je ihre eigene, die der
        // Versatz und die Engen wie jede andere frei halten. Gruppiert wird vom Schnellsten her: wer um mehr als `tempoTeilt`
        // langsamer ist als der Erste seiner Gruppe, beginnt die nächste. Bis hier fuhr an Nami der Daihachiguruma (Mensch, vmax
        // 1,3 m/s) und der Handkarren in der Linie des Ochsenkarrens (0,8 m/s) — 640 von 642 Punkten auf 0,69 m/s.
        for (const [key, E] of [...je]) {
            const tempo = (w) => this._verkehrFahrGesetz(gesetz, w).tempoMs;
            const gruppen = [];
            for (const w of E.wagen.slice().sort((a, b) => tempo(b) - tempo(a))) {
                const gr = gruppen[gruppen.length - 1];
                if (gr && tempo(gr[0]) <= tempo(w) * G.tempoTeilt + 1e-9) gr.push(w);
                else gruppen.push([w]);
            }
            if (gruppen.length < 2) continue;
            je.delete(key);
            gruppen.forEach((gr, nr) => {
                const k2 = key + " |" + nr; // (die Klasse: 0 die schnellste)
                const wagen = E.wagen.filter((w) => gr.includes(w));
                je.set(k2, { ring: E.ring, W: wagen[0], wagen });
                for (const w of wagen) wahl[VK.wagen.indexOf(w)] = k2;
            });
        }
        // DIE LINIE FÄHRT IM GESETZ IHRES LANGSAMSTEN WAGENS (Koordinator 5.12., „EINE Lage-Quelle“): Tempo, Anfahren und Bremsen
        // je Wagen aus seinem Fahr-Satz (`_verkehrFahrGesetz`), die Linie das Kleinste über ihre Wagen — wer schneller könnte, folgt
        // in ihr (auf der Spur überholt keiner), und kein Leib bleibt hinter seiner Funktion zurück; der Langsamste liegt in ihrer
        // Tempo-Klasse (oben), nie mehr als `tempoTeilt` unter dem Schnellsten
        const index = new Map();
        for (const [key, { ring, W, wagen }] of je) {
            let P = null;
            const zuege = ring.length ? ring.map((l, nr) => weg(l, nr)) : [];
            if (zuege.length && zuege.every(Boolean)) {
                const flach = [].concat(...zuege);
                const T = flach.map((m) => {
                    const pts = this._verkehrZugPunkte(S, W, m);
                    // DER HALT DER LINIE: an der Wende, an der ein Anlass beginnt, ihr fernster Punkt (dort lädt, wer liefert)
                    const halt = m.art === "wende" && (m === flach[0] || flach[flach.indexOf(m) - 1].leg !== m.leg) ? pts.length >> 1 : -1; // prettier-ignore
                    // DIE DAUER DES HALTS FOLGT DER ROLLE (Koordinator 5.12.): wer liefert, lädt dort (`haltLadenS`), wer die Linie
                    // fährt, lässt aus- und einsteigen (`haltS`)
                    return { pts, halt, haltS: halt < 0 ? 0 : ring[m.leg].plan ? G.haltLadenS : G.haltS };
                });
                const g = wagen
                    .map((w) => this._verkehrFahrGesetz(gesetz, w))
                    .reduce((a, b) =>
                        Object.assign({}, a, {
                            tempoMs: Math.min(a.tempoMs, b.tempoMs),
                            kriechMs: Math.min(a.kriechMs, b.kriechMs),
                            anfahrMs2: Math.min(a.anfahrMs2 || a.bremsMs2, b.anfahrMs2 || b.bremsMs2),
                            bremsMs2: Math.min(a.bremsMs2, b.bremsMs2),
                        })
                    );
                yield; // (die Züge der Linie eine Scheibe, ihr Takt die nächsten)
                P = yield* AnazhRealm._verkehrTaktGang(T, orte, g);
                yield; // (der Takt eine Scheibe, die Hülle der Linie die nächste)
                // (die Länge des längsten Wagens: so weit steht der nächste der Kolonne dahinter, samt `lueckeM`)
                const laengeM = Math.max(...wagen.map((w) => (w.satz && w.satz.huelle ? AnazhRealm._verkehrHuelle(w.satz).laenge : G.laengeM))); // prettier-ignore
                // (die Hülle des Leibs wie `_verkehrMass` — Wagen + Gespann, `_verkehrHuelle` — je Linie die weiteste ihrer Wagen)
                const hl = Math.max(...wagen.map((w) => (w.satz && w.satz.huelle ? AnazhRealm._verkehrHuelle(w.satz).hl : G.laengeM / 2))); // prettier-ignore
                const hw = Math.max(...wagen.map((w) => (w.satz && w.satz.huelle ? AnazhRealm._verkehrHuelle(w.satz).hw : globalThis.__fachwerkCore.VERKEHR_GESETZ.halbM))); // prettier-ignore
                if (P) Object.assign(P, { zuege: flach, legs: ring, roh: T, gesetz: g, wagen, laengeM, hl, hw, ring: FP.linien.length }); // prettier-ignore
            }
            if (P) FP.linien.push(P);
            index.set(key, P ? FP.linien.length - 1 : -1);
            yield;
        }
        for (let i = 0; i < wahl.length; i++) wahl[i] = index.get(wahl[i]);
        // DER TAKT DER STADT (der integrale Taktfahrplan): jede Linie fährt den Takt der längsten — Linien verschiedener Runde
        // verschöben sich im Lauf des Tags gegeneinander, und jede Enge, die sie teilen, träfe sie einmal zugleich
        // DER TAKT TRÄGT DIE FLOTTE (Engstellen mit Sicht, Koordinator 5.12.): an jedem Ort ohne Richtung (die Kreuzung, der Halt)
        // liegen die Durchfahrten aller Wagen hintereinander, je samt `randS`, auf jeder Linie folgen ihre Wagen einander je
        // `abstandS`, und in keiner Engstelle begegnen sich zwei (der Versatz, `_verkehrVersatz`: Treffen 0) — trägt der Takt das
        // nicht, fährt die Stadt eine Runde weniger je Tag (der Takt länger; der Rest liegt an den Halten, die Fahrt bleibt im
        // Tempo ihrer Wagen, `_verkehrTakt`), bis er es trägt, höchstens `taktMehrN` Runden über die Last hinaus. Bis hier fuhr sie den Takt der längsten Runde:
        // Daetert (12 Wagen auf einer Linie, zwei Halte) 156,5 s, am Halt brauchten 12 Wagen je 16,1 s — der Versatz fand keinen
        // Platz (3 Treffen), Wagen 0 und 11 hielten je Runde 12 s ineinander
        // DIE KOLONNE HÄLT ALS GANZES (Koordinator 5.12., „Halt je Wagen“): die Wagen einer Linie fahren in Kolonnen zu K, der j-te
        // jeder Kolonne hält am Platz j — j · (Länge + `lueckeM`) vor dem Halt der Linie, hinter dem vor ihm —, alle zugleich,
        // und fahren zugleich an (je Platz eine Linie: `_verkehrTakt` mit `haltZurueckM`; der Versatz legt die Kolonne als eine,
        // `_verkehrVersatz` `kopf`). Am Halt liegt so je Platz EINE Kolonne zur Zeit, nicht jeder Wagen: K = 1 ist die Linie von
        // vorher. Bis hier hielt jeder Wagen am selben Punkt: Daetert (12 Wagen, zwei Halte) brauchte am Halt 12 · 14 s = 168 s je
        // Runde — der Takt wuchs von 156,5 auf 180 s, die Fahrten am Ziel fielen 110 → 96 (12 min)
        const roh = FP.linien;
        const wahlRoh = wahl.slice();
        // DIE VORFAHRT AN DER KREUZUNG (Koordinator 6.12.): jede Kreuzung des Netzes (drei und mehr Strecken) trägt das Gesetz der
        // Zeit (`_verkehrVorfahrt`: ab 1934 die Hauptstraße, dann von rechts; davor wer zuerst kommt) — als Warten im Plan jeder
        // Kolonne (`_verkehrVersatzGang` mit `vf`), nie als Physik. Die Hauptstraße ist der breitere Weg des Plans an der Einfahrt.
        const jahr = S.plan.jahr + (S.plan.spanne || 0);
        FP.regel = jahr >= 1934 ? "1937" : "zuerst";
        const wegeP = (S.plan.roads || []).filter((rd) => rd.pts && rd.pts.length > 1);
        const breite = (x, z) => {
            let [b, d] = [0, Infinity];
            for (const rd of wegeP)
                for (let k = 1; k < rd.pts.length; k++) {
                    const [ax, az, bx, bz] = [S.ox + rd.pts[k - 1].x, S.oz + rd.pts[k - 1].z, S.ox + rd.pts[k].x, S.oz + rd.pts[k].z]; // prettier-ignore
                    const L2 = (bx - ax) ** 2 + (bz - az) ** 2;
                    const t =
                        L2 > 1e-9 ? Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / L2)) : 0;
                    const q = Math.hypot(x - ax - (bx - ax) * t, z - az - (bz - az) * t);
                    if (q < d) [d, b] = [q, rd.w || 0];
                }
            return b;
        };
        const kw0 = yield* AnazhRealm._verkehrEngGang(roh, kreuz, { randL: G.huelleRandM, randQ: G.huelleQuerM, weitM: G.kreuzWeitM, folgeM: V.tempoMs * G.abstandS, lueckeM: G.engLueckeM }); // prettier-ignore
        yield; // (die Engen eine Scheibe, ihr Gesetz die nächste)
        kw0.vor = AnazhRealm._verkehrVorfahrt(kw0.wege, FP.regel, breite);
        yield;
        // (je Lage der Linien die Vorfahrt des Versatzes: ihre Haltlinien, ihre Halte — so viel kürzer, wie die Rolle trägt: wer die
        // Linie fährt, bis `haltMinS`, wer lädt, nie — und das Gesetz; nur wo alle Linien denselben Takt fahren)
        const vfVon = (linien) =>
            kw0.wege.length && linien.every((P) => Math.abs(P.T - linien[0].T) < 1e-6)
                ? {
                      passe: linien.map((P) => AnazhRealm._verkehrKreuzHaltlinien(P, kw0)),
                      halte: linien.map((P) =>
                          (P.halte || []).map((h) => {
                              const dauer = P.auf[h] - P.ab[h];
                              // (die Halte geben her, was über ihrer Rolle liegt: wer lädt, bis `haltLadenS`, wer die Linie fährt, bis `haltMinS`)
                              const cap = Math.max(
                                  0,
                                  dauer - (dauer >= G.haltLadenS - 1e-6 ? G.haltLadenS : G.haltMinS)
                              );
                              return { ab: P.ab[h], auf: P.auf[h], cap };
                          })
                      ),
                      kreuzt: (a, b) => kw0.wege[a].zone.has(b),
                      vor: (a, b) => kw0.vor[a][b],
                      randS: G.kreuzRandS,
                      maxW: linien[0].T / 4,
                  }
                : null;
        const legen = function* (k, K) {
            const out = [];
            for (const P of roh) {
                // (nie mehr Plätze, als die Linie Wagen hat)
                for (let j = 0; j < Math.min(K, P.wagen.length); j++) {
                    const Gj = Object.assign({}, P.gesetz, { T: FP.tagS / k - 1e-6, haltZurueckM: j * (P.laengeM + G.lueckeM) }); // prettier-ignore
                    const Q = yield* AnazhRealm._verkehrTaktGang(P.roh, orte, Gj);
                    out.push(Object.assign(Q, { zuege: P.zuege, legs: P.legs, gesetz: P.gesetz, ring: P.ring, platz: j, laengeM: P.laengeM, hl: P.hl, hw: P.hw, folgeS: 0 })); // prettier-ignore
                    yield;
                    // (der j-te folgt dem vor ihm so viel später, dass er ihm nirgends näher kommt als am Halt und sein Leib den des
                    // vorderen nie berührt, `_verkehrKolonneFolge`)
                    if (j > 0) {
                        const [A, B] = [out[out.length - 2], Q];
                        const d = yield* AnazhRealm._verkehrKolonneFolgeGang(A, B, P.laengeM + G.lueckeM / 2, G.schrittS / 4, G.huelleQuerM); // prettier-ignore
                        Q.folgeS = A.folgeS + d;
                    }
                }
            }
            yield; // (die Folge der Kolonne eine Scheibe, ihre Plätze am Halt die nächste)
            yield* AnazhRealm._verkehrHaltePlaetzeGang(out);
            yield;
            // (DIE KREUZUNG IST EIN ORT DES VERSATZES: je Paar sich berührender Wege, ihr Kern die Zone, in der sich die Leiber
            // berühren — wer denselben Weg fährt, folgt)
            if (mitVf) for (const P of out) AnazhRealm._verkehrKreuzBelegt(P, kw0);
            return out;
        };
        // (je Wagen sein Platz: die Wagen jeder Linie der Reihe nach in Kolonnen zu K — der erste jeder Kolonne ist ihr Kopf)
        const kolonnen = (linien, K) => {
            const [w2, kopf, n] = [[], [], new Map()];
            for (const [w, ri] of wahlRoh.entries()) {
                if (ri < 0) {
                    [w2[w], kopf[w]] = [-1, w];
                    continue;
                }
                const q = n.get(ri) || 0;
                n.set(ri, q + 1);
                const j = q % Math.min(K, roh[ri].wagen.length);
                w2[w] = linien.findIndex((P) => P.ring === ri && P.platz === j);
                kopf[w] = j === 0 ? w : kopf[wahlRoh.lastIndexOf(ri, w - 1)];
            }
            return { wahl: w2, kopf };
        };
        const last = (linien, wl) => {
            const zahl = linien.map(() => 0);
            for (const li of wl) if (li >= 0) zahl[li]++;
            const je = new Map();
            let m = 0;
            linien.forEach((P, li) => {
                m = Math.max(m, zahl[li] * G.abstandS);
                for (const [o, a, b, seite] of P.belegt)
                    if (seite === undefined) je.set(o, (je.get(o) || 0) + zahl[li] * (b - a + G.randS));
            });
            for (const x of je.values()) m = Math.max(m, x);
            return m;
        };
        const gv = { tagS: FP.tagS, randS: G.randS, abstandS: G.abstandS, schrittS: G.schrittS, suchN: G.suchN, suchFolgeN: G.suchFolgeN, suchBreit: G.suchBreit }; // prettier-ignore
        // (wo die Vorfahrt gilt, legt die Suche alle Kolonnen gemeinsam samt ihrem Warten, `_verkehrKolonnenGang`)
        // (findet sie keinen Plan, dessen Warten der Takt trägt: kommt noch ein Versuch, zählt er nicht; sonst gilt der Versatz der
        // Reihe nach (`fehl`), und die Stadt legt ihren Plan neu wie ohne die Engen aus dem Leib)
        let mitVf = true;
        const versatz = function* (L, ko, weiter) {
            const vf = mitVf ? vfVon(L) : null;
            if (vf) vf.weiter = weiter;
            yield; // (das Gesetz der Engen eine Scheibe, die Suche die nächsten)
            const r = vf ? yield* AnazhRealm._verkehrKolonnenGang(L, ko.wahl, gv, ko.kopf, vf) : null;
            if (!vf || r.summe < Infinity || weiter)
                return r || (yield* AnazhRealm._verkehrVersatzGang(L, ko.wahl, gv, ko.kopf));
            return Object.assign(yield* AnazhRealm._verkehrVersatzGang(L, ko.wahl, gv, ko.kopf), { fehl: true });
        };
        // (der Takt der Stadt ist tagS / k: ganze Runden je Tag — knapp darunter gefragt, trägt `_verkehrTakt` genau k). Trägt er
        // die Last nicht, hält zuerst die Kolonne länger zusammen (K + 1, bis `kolonneN`), dann fährt die Stadt eine Runde weniger
        // (bis zur längsten Linie: eine kürzere trägt nie mehr Plätze, als sie Wagen hat, `legen` — bis die Tempo-Klasse Linien
        // teilte, hielt die kürzeste die Kolonne jeder anderen: an Nami trug der Ochsenkarren allein K = 1 für drei Wagen der schnellen)
        const Kmax = Math.max(1, Math.min(G.kolonneN, Math.max(...roh.map((P) => P.wagen.length))));
        let [k, K, vs, ko] = [1, 1, null, null];
        const waehle = function* () {
            k = roh.length ? Math.max(1, Math.floor(FP.tagS / Math.max(...roh.map((P) => P.T0)))) : 1;
            K = 1;
            FP.linien = yield* legen(k, K);
            ko = kolonnen(FP.linien, K);
            while (last(FP.linien, ko.wahl) > FP.linien[0].T && (K < Kmax || k > 1)) {
                if (K < Kmax) K++;
                else k--;
                FP.linien = yield* legen(k, K);
                ko = kolonnen(FP.linien, K);
            }
            // (`weiter`: kommt danach noch ein Versuch, darf die Suche aufgeben, sobald kein Plan ohne Treffen im Kern mehr möglich ist)
            const weiter = (n) => n < G.taktMehrN && (K < Kmax || k > 1);
            vs = yield* versatz(FP.linien, ko, weiter(0));
            for (let n = 0; vs.kern && n < G.taktMehrN && (K < Kmax || k > 1); n++) {
                if (K < Kmax) K++;
                else k--;
                // (die Reserve des Takts liegt in den Halten — dort holt die Kolonne ihr Warten ein; die Fahrt bleibt im Tempo ihrer Wagen)
                const L = yield* legen(k, K);
                const k2 = kolonnen(L, K);
                const v2 = yield* versatz(L, k2, weiter(n + 1));
                if (v2.summe < vs.summe) [FP.linien, vs, ko] = [L, v2, k2];
            }
        };
        yield* waehle();
        if (vs.fehl) {
            mitVf = false;
            yield* waehle();
        }
        for (let i = 0; i < wahl.length; i++) wahl[i] = ko.wahl[i];
        FP.kolonne = Math.max(1, ...FP.linien.map((P) => P.platz + 1));
        [FP.treffen, FP.kern] = [vs.treffen, vs.kern];
        // (die Zahl der Vorfahrt: Kolonnen, die warten, und wie lange je Takt)
        const ws = (vs.warten || []).filter(Boolean).flat();
        FP.kreuz = { wege: kw0.wege.length, wartend: ws.length, summeS: ws.reduce((x, q) => x + q[1], 0), maxS: Math.max(0, ...ws.map((q) => q[1])) }; // prettier-ignore
        // (erst jetzt gilt er: die Stadt und jeder Wagen zugleich)
        VK.fahrplan = FP;
        for (const [w, W] of VK.wagen.entries())
            if (wahl[w] >= 0)
                W.fahrplan = { li: wahl[w], phi: vs.phi[w], kopf: ko.kopf[w], warp: vs.ver && vs.ver[w] ? vs.ver[w].r : null }; // prettier-ignore
            else [W.fahrplan, FP.ohneLinie] = [null, FP.ohneLinie + 1];
        if (FP.ohneLinie)
            this._bruchMelden(`VERKEHR: „${S.plan.name || "?"}“ (${S.key}) — ${FP.ohneLinie} Wagen ohne Linie im Fahrplan (das Netz trägt die Kette ihrer Anlässe nicht)`); // prettier-ignore
        return FP;
    }

    // DAS GESETZ DES TAKTS EINES WAGENS (Koordinator 5.12., „EINE Lage-Quelle“): Tempo und Anfahren liest der Fahrplan aus dem
    // Fahr-Satz des GEWÄHLTEN Wagens (`W.satz`, `_verkehrFahrzeug`: `exportDrive` des Rezepts, das `wagenFuer` dem Ort gibt) —
    // höchstens sein vmax und das Tempo der Stadt, Anfahren höchstens seine Beschleunigung (kAcc · vmax) und `bremsMs2`, Bremsen
    // höchstens seine Bremse; das Kriechen nie über sein Tempo. Das Fuhrwerk (`karren`, ein Pferd im Schritt) fährt 1,6 m/s und
    // fährt mit 0,96 m/s² an. Bis hier las der Fahrplan das Tempo der Stadt (8,3 m/s) für jeden Wagen: der Leib des Fuhrwerks kam
    // später an, als die Funktion ihn zeigte, und das Bild des fernen Wagens glitt im Tempo eines Autos.
    _verkehrFahrGesetz(gesetz, W) {
        const d = W.satz;
        if (!d) return gesetz;
        const tempoMs = Math.min(gesetz.tempoMs, d.vmax);
        return Object.assign({}, gesetz, {
            tempoMs,
            kriechMs: Math.min(gesetz.kriechMs, tempoMs),
            anfahrMs2: Math.min(gesetz.bremsMs2, d.kAcc * d.vmax),
            bremsMs2: Math.min(gesetz.bremsMs2, d.lenkung.brakeDecel),
        });
    }

    // DIE STUNDE DER SIEDLUNG (dieselbe wie `_tickBewohner`, `state.timeOfDay`)
    _verkehrStunde() {
        const st = this.state.timeOfDay;
        return ((((Number.isFinite(st) ? st : 0.5) % 1) + 1) % 1) * 24;
    }

    // IN SEINER SCHICHT: sein Tag (`_bewohnerWo`, die Funktion seines Tags) hat ihn jetzt an seinem Werk, dem Stand am Wagen — nicht
    // drinnen, nicht unterwegs dorthin. Ist die Frist der Ketten in diesem Takt voll (null), gilt, was er zuletzt war.
    _verkehrSchicht(b, stunde) {
        const w = this._bewohnerWo(b, stunde);
        if (!w) return b.schichtJetzt === true;
        // (am Wagen, der fern fährt, ist sein Ort der Wagen: `_bewohnerWo` → `wagen`)
        return (b.schichtJetzt = !w.drinnen && !w.von && (w.wagen || w.ort === b.orte.werk));
    }

    // WO DER WAGEN IST — wo(Wagen, t) (Koordinator 5.12.: Lage und Tempo zu jeder Welt-Zeit ohne Leib rechenbar): ist einer seiner
    // Fahrer in seiner Schicht, die Lage seiner Linie zur Stunde (`_verkehrLage`: geschlossene Form aus Linie, Takt und Versatz — kein
    // Zähler, der außer dem Blick weiterzählt), sonst sein Platz. → { faehrt, x, z, gier, v, fahrer, linie, zug } oder null (ohne
    // Fahrplan). Leser: der Takt (`_tickVerkehr`, der Wagen fern), der Eintritt ins Bild (`_verkehrEinsteigen`), jede Linse.
    _verkehrWo(W, stunde = this._verkehrStunde()) {
        const FP = W.S && W.S.verkehr && W.S.verkehr.fahrplan;
        const wf = W.fahrplan;
        if (!FP || !wf || FP.tagS !== this._kalender().tagS) return null;
        const f = W.fahrer.find((x) => this._verkehrSchicht(x, stunde));
        if (!f) return { faehrt: false, x: W.park.x, z: W.park.z, gier: W.park.fahrt, v: 0, fahrer: null };
        return Object.assign(this._verkehrLinieLage(W, stunde), { fahrer: f });
    }

    // DIE LAGE SEINER LINIE zur Stunde, ohne die Frage nach der Schicht (`_verkehrWo` fragt sie; der Tag des Fahrers am fernen
    // Wagen, siedlung-bewohner `_bewohnerWo`, weiß sie schon) → { x, z, gier, v, s, i, faehrt, linie, zug, tau } oder null.
    // DIE FUNKTION TRÄGT DAS WARTEN (Koordinator 5.12. 18:44): die Lage ist f(t − δ) — δ (`W.delta`, s) ist EIN Wert je Wagen, kein
    // Zähler: er ändert sich nur am Ende eines Wartens (`_verkehrWarteSchritt`) und wenn der vor ihm wartete (`_verkehrWartenErbt`)
    _verkehrLinieLage(W, stunde) {
        const FP = W.S && W.S.verkehr && W.S.verkehr.fahrplan;
        const wf = W.fahrplan;
        if (!FP || !wf) return null;
        const [P, tau] = [FP.linien[wf.li], stunde * this._bewohnerStundeSek() + wf.phi - (W.delta || 0)];
        // (die Vorfahrt, `_verkehrWarp`: an der Haltlinie steht er, danach fährt er später, bis er es in den Halten eingeholt hat)
        if (!wf.warp) return this._verkehrLinieBei(W, P, tau);
        const z = AnazhRealm._verkehrWarpZeit(wf.warp, P.T, tau);
        // (bremst er oder fährt er an, zeigt er den Ort seines Wegs: die Zeit, zu der die Linie dort ist, mit seinem Tempo)
        const L = this._verkehrLinieBei(W, P, z.s === undefined ? z.tau : AnazhRealm._verkehrZeitBei(P, z.s).tau);
        if (z.s !== undefined) L.v = z.v;
        L.roh = tau;
        if (z.steht) L.v = 0;
        if (z.wartet) L.wartet = true;
        return L;
    }
    // die Lage der Linie P zur Linien-Zeit τ samt ihrem Zug (`zugAb`)
    _verkehrLinieBei(W, P, tau) {
        const L = AnazhRealm._verkehrLage(P, tau);
        L.tau = tau;
        let [lo, hi] = [0, P.zugAb.length - 1];
        while (lo < hi) {
            const m = (lo + hi + 1) >> 1;
            if (P.zugAb[m] <= L.i) lo = m;
            else hi = m - 1;
        }
        return Object.assign(L, { faehrt: true, linie: P, zug: lo });
    }

    // DIE ORTE SEINER LINIE (je `ortM` ein Punkt, einmal je Linie): der Blick trägt den Fahrer des fernen Wagens, wenn er einen
    // von ihnen trägt (siedlung-bewohner `_bewohnerOrteImBlick`) — dann fragt er die Lage zur Stunde (`_bewohnerWo`)
    _verkehrLinieOrte(W) {
        const FP = W.S && W.S.verkehr && W.S.verkehr.fahrplan;
        const P = FP && W.fahrplan && FP.linien[W.fahrplan.li];
        if (!P) return [];
        if (!P.orte) {
            P.orte = [];
            let ab = -Infinity;
            for (let i = 0; i < P.n; i++)
                if (P.s[i] - ab >= AnazhRealm.VERKEHR_FAHRPLAN.ortM) {
                    ab = P.s[i];
                    P.orte.push({ x: P.x[i], z: P.z[i] });
                }
        }
        return P.orte;
    }

    // DAS BILD FOLGT DER FUNKTION (Koordinator 5.12. 18:0x): ein Wagen, der fern fährt, steht im Bild, wo seine Linie ihn zur Stunde
    // hat — mit Richtung, Tempo und Rädern, die mit seinem Weg drehen (`wheelAng` = s / radR, wie der Fahr-Satz abrollt) —, sobald
    // diese Lage oder sein Bild im Blick der Kamera oder im Nah-Ring (`blickNahM`) liegt; ohne Leib und ohne Fahrer-Leib: ein
    // Wagen, der von Weitem fährt. Außer dem Blick bewegt sich nichts (Gebot 7: die Kosten je Bild nur für den, den das Auge sieht;
    // seine Blocker ziehen je `boxFernM` nach). → ob er gestellt wurde
    _verkehrFernBild(W, stunde, auge) {
        const e = W.entry;
        if (!e || !e._fahr || !e._fahrSatz) return false;
        const L = this._verkehrLinieLage(W, stunde);
        if (!L) return false;
        if (!this._verkehrGesehen(W, L, auge) && !this._verkehrGesehen(W, e.position, auge)) return false;
        this._verkehrFernStellen(W, L.x, L.z, L.gier, L.v, L.s);
        return true;
    }
    // DAS FERNE BILD NACH DER KAMERA (dirigent-takt, direkt vor dem Zeichnen; Koordinator 5.12.: „ein Wagen steht im ersten Bild nach
    // einer Drehung nicht mehr am alten Ort“): der Takt des Verkehrs läuft vor der Kamera, sein Kegel ist der des letzten Bilds —
    // dreht der Blick, zeichnete das erste Bild den fernen Wagen dort, wo sein Bild zuletzt stand (Huagbog 4851: W0 am Platz
    // −3781/−1129, im Bild danach an seiner Lage 48,3 m fort). Hier fragt jeder ferne Wagen, dessen Bild dieser Takt nicht stellte
    // (`fernBildN`), mit dem Kegel der neuen Kamera noch einmal (`_verkehrFernBild`). Kosten je fernem Wagen eine Lage der Linie
    // und zwei Kegel-Tests; gestellt wird nur, wen das Auge jetzt trägt.
    _verkehrNachKamera() {
        const alle = this._bewohnerSiedlungen;
        const cam = this.state.camera;
        const n = this._verkehrBildN;
        if (!alle || !cam) return;
        let [stunde, auge] = [null, null];
        for (const S of alle.values()) {
            const VK = S.verkehr;
            if (!VK || !VK.wagen.length) continue;
            for (const W of VK.wagen) {
                if (!W.fern || W.fernBildN === n) continue;
                if (stunde === null) {
                    cam.updateMatrixWorld();
                    this._verkehrBlick = null; // (der Kegel der neuen Kamera, `_verkehrImBlick`)
                    [stunde, auge] = [this._verkehrStunde(), this._lodAuge() || (this.state.playerMesh && this.state.playerMesh.position)]; // prettier-ignore
                }
                if (!this._verkehrFernBild(W, stunde, auge)) continue;
                W.fernBildN = n;
                // (die Wache merkt das Bild, das dieses Bild zeichnet, `_verkehrBildWache`)
                const a = W.wacheBild;
                if (a && a.n === n) [a.x, a.z, a.v, a.gestellt] = [W.entry.position.x, W.entry.position.z, Math.abs(W.entry._fahr.speed) || 0, "kamera"]; // prettier-ignore
            }
        }
        // DAS GESPANN STEHT, WO DAS BILD SEINEN WAGEN ZEICHNET: was nach dem Takt des Verkehrs gestellt wurde (eben hier, der ferne
        // Wagen), zieht seine Tiere jetzt nach (`_verkehrGespannStellen`) — sonst stünde das Gespann ein Bild lang am alten Ort
        for (const S of alle.values())
            for (const W of (S.verkehr && S.verkehr.wagen) || []) {
                const G = W.gespannBild;
                if (G && G.visible && G.userData.neu) this._verkehrGespannStellen(G, true);
            }
    }
    // DIE BLASE (Schöpfer 7.12. 00:52: „ferne Dinge laufen autonom aus Saat und Zeit, nur eine Blase um den Spieler oder ein
    // Werkzeug greift ein“): WER IST DRIN — die EINE Frage des Verkehrs und seiner Gespanne, an der Lage x/z mit dem Halbmesser r
    // des Dings um die Mitte (der Spieler, sonst das genannte Auge). Drinnen simuliert die CPU voll (der Fahr-Satz, der Gang), draußen
    // ist der Wagen seine Funktion f(Fahrplan, Stunde) (`_verkehrFolgt`, `_verkehrFernBild`) und kehrt mit seiner Abweichung zu ihr
    // zurück (`_verkehrWarteEnde`). Bis hier fragte jede Stelle selbst (`blickNahM` an sechs Orten). Der Halbmesser ist der Nah-Ring
    // des Verkehrs, bis die Gestalt der Blase für alle (bewohner19: Wirkung und Reichweite eines Werkzeugs) ihn trägt — dann tauscht
    // nur diese Funktion. → bool
    _blaseDrin(x, z, r = 0, mitte = this.state.playerMesh && this.state.playerMesh.position) {
        if (!mitte) return false;
        const R = AnazhRealm.VERKEHR.blickNahM + r;
        return (x - mitte.x) ** 2 + (z - mitte.z) ** 2 < R * R;
    }
    // trägt das Auge den Wagen W an der Lage q (in der Blase um das Auge, `_blaseDrin`, oder im Kegel der Kamera, auf der Höhe
    // seines Bilds)? (q null: nein)
    _verkehrGesehen(W, q, auge = this._lodAuge() || (this.state.playerMesh && this.state.playerMesh.position)) {
        if (!q || !W.entry) return false;
        if (this._blaseDrin(q.x, q.z, 0, auge)) return true;
        return this._verkehrImBlick({ x: q.x, y: W.entry.position.y, z: q.z }, W.hl + 1);
    }
    // der Wagen ohne Fahrer an eine Lage gestellt (die Ankunft ohne Sim: Fahr-Zustand, Stand auf dem Boden, Bild, Blocker).
    // DER STAND JE `standM` (Gebot 7): die Ebene der vier Räder über Gesetz und Sicht (fahrStand + `_wagenSicht`, 0,46 ms)
    // fragt er, wenn er `standM` seiner Linie weiter ist; dazwischen steigt er auf ihrer Steigung (dy = ds · tan steig, wie
    // der Fahr-Schritt die Rate des Bodens liest), Gier, Räder und Tempo folgen jedem Bild.
    // (`folgt`: der Wagen am Steuer, `_verkehrFolgt` — gezeichnet nur, wenn `bild`; seine Blocker ziehen je `boxM` nach)
    _verkehrFernStellen(W, x, z, gier, v, s, folgt = null) {
        const e = W.entry;
        const fz = e._fahr;
        const { vc } = AnazhRealm._fahrSchrittGesetz();
        Object.assign(fz, { x, z, yaw: gier - Math.PI / 2, vlong: v, vlat: 0, yawRate: 0, speed: v });
        // (die Krümmung der Linie an seinem Ort, B7: das Gespann geht sie voraus — der Kasten der Funktion steht tangential, c 0)
        const FP = W.S && W.S.verkehr && W.S.verkehr.fahrplan;
        const PL = FP && W.fahrplan ? FP.linien[W.fahrplan.li] : null;
        [fz.kappa, fz.kappaC] = [PL ? AnazhRealm._verkehrKruemmung(PL, s) : 0, 0];
        fz.wheelAng = s / (e._fahrSatz.radR > 0 ? e._fahrSatz.radR : 0.33);
        [e._rideYaw, e.position.x, e.position.z] = [gier, x, z];
        const st = W.fernStand;
        const ds = st ? s - st.s : NaN;
        if (ds >= 0 && ds < AnazhRealm.VERKEHR_FAHRPLAN.standM) {
            const dy = ds * Math.tan(fz.steig || 0);
            fz.y = st.y + dy;
            e.position.y = e._rideY = st.py + dy;
            e.rotationY = this._rittGier(e, gier);
            [e._ridePhase, e._rideSp] = [fz.wheelAng / 1.6, v];
        } else {
            fz.y = NaN;
            vc.fahrStand(fz, e._fahrSatz, this._fahrBoden(e), 0);
            if (Number.isFinite(fz.y)) this._wagenLage(e, fz);
            W.fernStand = Number.isFinite(fz.y) ? { s, y: fz.y, py: e.position.y } : null;
        }
        if (!W.fernBild && !folgt) {
            W.fernBild = true;
            this._archFahrt(e, true); // seine Stufe folgt seiner Lage wie die des fahrenden
        }
        // DER FERNE WAGEN IST EIN LEIB IM GANG (bewohner24, `_blockerImGang`): wer seiner Linie als Funktion folgt (`W.fern`), wandert
        // wie der am Steuer — seine Hülle meldet sich nur der Wache des Verkehrs; die Wache der Wege hört ihn vom Platz gehen und an
        // ihm ankommen (`_verkehrFernHeim` stellt mit `fern` aus). Bis hier hörte sie jeden Stempel je `boxFernM`: am Markt Daetert
        // ließ der Karren #1154 das Werk der Wache der 695 Leute 11-mal je Minute neu rechnen (`/akt` leistung.leute.anstoss)
        if (!folgt) e._verkehrFern = W.fern === true;
        const B = W.fernStempel;
        if (!B || Math.hypot(B.x - x, B.z - z) >= (folgt ? folgt.boxM : AnazhRealm.VERKEHR.boxFernM)) {
            W.fernStempel = { x, z };
            this._blockerBewegt(e, e.blockerAABBs ? 0 : undefined);
            if (e.blockerAABBs) {
                this._populateBlockerAABBs(e);
                e._blockerStampAt = null;
            }
        }
        // DAS BILD ZAHLT, WAS SICH ÄNDERTE (Gebot 7; verkehr1 6.12.): wer wartet oder hält, steht Bild um Bild an derselben Lage —
        // seine Instanz-Matrix (`_archInstanceUpdate`, 0,075 ms je Wagen) bleibt, solange Lage, Gier, Rad, Stufe und Slots
        // dieselben sind. Bis hier schrieb sie jeder Ruf neu: am Markt Daetert warteten 11 Wagen am Spieler, je Bild 41,6-mal
        // dieselbe Matrix (3,1 ms)
        if (folgt && !folgt.bild) return;
        const Gz = W.fernGez || (W.fernGez = { x: NaN, y: NaN, z: NaN, g: NaN, r: NaN, lod: NaN, slots: null });
        const lod = Number.isFinite(e._servedLod) ? e._servedLod : e._lodLevel;
        if (
            Gz.x === x &&
            Gz.z === z &&
            Gz.y === e.position.y &&
            Gz.g === gier &&
            Gz.r === fz.wheelAng &&
            Gz.lod === lod &&
            Gz.slots === e.instSlots &&
            W.bildOrt &&
            W.bildOrt.x === x &&
            W.bildOrt.z === z
        )
            return;
        Object.assign(Gz, { x, y: e.position.y, z, g: gier, r: fz.wheelAng, lod, slots: e.instSlots });
        this._verkehrBild(e);
    }
    // die Schicht ist aus (kein Fahrer in ihr): der Wagen, dessen Bild der Funktion folgte, steht wieder an seinem Platz
    _verkehrFernHeim(W) {
        W.fern = false;
        if (!W.fernBild) return;
        const p = W.park;
        [W.fernStempel, W.fernStand] = [null, null];
        this._verkehrFernStellen(W, p.x, p.z, p.fahrt, 0, 0);
        W.fernStand = null;
        W.fernBild = false;
        this._archFahrt(W.entry, false);
    }

    // DER WAGEN KOMMT AN (die Wende seines Ziels liegt hinter ihm, `_verkehrZonen`): die Wende ist die älteste geplante
    // (`zielFolge`); ist sie die seines Werks, lädt er, die seines Stands, lädt er ab (beide, wo eine Wende beide trägt)
    _verkehrLieferAn(S, W) {
        const ki = W.zielFolge.shift();
        const L = W.lieferung;
        if (!L || ki == null) return;
        const KC = window.__koerperCore;
        const h = this._weltStunde();
        const Z = S.verkehr.zahl.ladung;
        if (ki === L.werkKi) {
            Z.amWerk++;
            this._scheuneFassen(L.werk.bestand, h); // die Ernte des Hofs vor dem Wagen (nach der Uhr, `_scheuneFassen`)
            this._stoffstromFassen(L.werk.bestand, h); // die Barren des Ofens vor dem Wagen (die Kette nach der Uhr)
            Z.geladen += KC.bestandAnkunft(W.bestand, L.werk.bestand, h);
        }
        if (ki === L.standKi) {
            Z.amStand++;
            Z.abgeladen -= KC.bestandAnkunft(W.bestand, L.stand.bestand, h);
            this._bestandBild(L.stand, true);
        }
        this._verkehrLadung(W);
    }

    // DIE LADUNG IM BILD: je angefangene Kiste seines Bestands (BESTAND_GESETZ.kiste) eine Kiste der Welt (der Bauplan `kiste`) auf
    // seinem Dach, längs seiner Achse — an der Lage, die sein Bild trägt, in seiner Neigung (`_archEntryWorldMatrix`): die Matrix
    // schreibt nur `_verkehrBild` (`amBild`, wo der Eintrag die Lage des Bilds trägt, dieselbe, aus der die Instanz ihre Matrix
    // nimmt) und die Geburt der Gruppe; jeder andere Ruf (die Ankunft, die Sicht im Takt) zählt nur die Kisten. Bis hier schrieb
    // auch die Ankunft die Matrix — an der Lage der Simulation, vor dem Bild des Wagens: die Kisten standen neben ihm in der Luft
    // (stadt-voll, Radeon 22.11.). Gezeichnet, wo der Wagen in einer 3D-Stufe steht (`_archTraegt`, das Komposit erbt —
    // `_tickVerkehr` hält die Sicht). Je Wagen EINE Gruppe, einmal gebaut.
    _verkehrLadung(W, amBild = false) {
        const e = W.entry;
        const H = W.bestand;
        if (!e || !H) return;
        const KC = window.__koerperCore;
        const k = Math.ceil((H.n[H.ware] || 0) / KC.BESTAND_GESETZ.kiste - 1e-9);
        let G = W.ladungBild;
        if (!G) {
            const bp = this.state.blueprints && this.state.blueprints.kiste;
            if (!k || !bp || !this.state.scene) return;
            const um = this._fahrUmriss(e);
            const kM = AnazhRealm.BESTAND_BILD.kisteM;
            const m = Math.ceil(H.cap / KC.BESTAND_GESETZ.kiste);
            const sc = Number.isFinite(e.scale) && e.scale > 0 ? e.scale : 1;
            // DIE KISTEN SIND SENKEN IHRER STOFFE (`_senken`, wie die Kisten der Stände — Koordinator 6.12., Fund aus Radeons
            // einheit 9): je Stoff der Kiste EINE Instanz-Senke über die m Plätze des Dachs, gezeigt die ersten k (`_instanzZahl`).
            // Bis hier war jede Kiste ein eigenes Netz je Stoff (m × Stoffe Meshes je Wagen, jedes mit Wurf, und je Ruf m Schreiber
            // der Sicht). Der Rahmen der Gestalt: Bug +x, die Höhe ab dem Ursprung der Instanz — das Dach `dach`; die Senken stehen in
            // einer Gruppe in 1 ÷ der Größe des Eintrags (die Kiste trägt ihr Maß der Welt, nie die Größe des Wagens)
            const plaetze = [];
            for (let j = 0; j < m; j++) plaetze.push([(um.bug + um.heck) / 2 + (j - (m - 1) / 2) * kM, um.dach, 0]);
            const K = this._senken(bp, plaetze, 0, "ladung-kiste");
            if (!K) return;
            K.scale.setScalar(1 / sc);
            K.updateMatrix();
            K.matrixAutoUpdate = false;
            G = new THREE.Group();
            G.matrixAutoUpdate = false;
            G.add(K);
            G.userData.senke = K;
            this.state.scene.add(G);
            W.ladungBild = G;
            amBild = true;
        }
        if (amBild) {
            this._archEntryWorldMatrix(e, G.matrix);
            G.matrixWorldNeedsUpdate = true;
        }
        if (G.userData.kisten !== k) for (const t of G.userData.senke.children) AnazhRealm._instanzZahl(t, k);
        G.userData.kisten = k;
        G.visible = k > 0 && this._archTraegt(e);
    }

    // DAS GESPANN IM BILD (Kopf „Wer zieht, steht im Bild“): vor dem Fuhrwerk gehen die Tiere, die der Fahrzeug-Kern ihm gibt
    // (vehicle-core `exportDrive.gespann`: Art, Zahl, Form, die Plätze — je Tier der Boden-Punkt unter der Mitte seines Rumpfs im
    // Rahmen des Wagens, Bug +x, Blick +x; ohne Tier fehlt das Feld). Der Leib jedes Tiers kommt aus DEMSELBEN Ofen wie das Wild:
    // die Vorlage der Art (nah und grob) bestellt das Werk der Foundry (`_ofenVorlageBestellen`, nie ein Guss im Haupt-Faden —
    // Lehre 14), jedes Tier ist ein Klon der Vorlage wie jede Kreatur (`_buildCreatureGroup`: Klon, Rebind, Gelenk-Gestalt).
    // Seine Lage ist eine Funktion der Lage seines Wagens, nie eine eigene Quelle: das Bild des Wagens (`_verkehrBild`) schreibt die
    // Matrix (`_verkehrGespannLage`), die Tiere stehen an ihr (`_verkehrGespannStellen`). Gezeichnet, wo der Wagen gezeichnet ist
    // (`_archIsRendered`, auch auf seiner Fernstufe — die Tiere wählen ihre Stufe selbst), es geht mit ihm (`_verkehrFort`). Je Takt und Wagen:
    // die Stufe jedes Tiers (`_gelenkStufe`, das Fell `_fellBildschirmGesetz` — die Sicht des Wilds, `_leibSicht`) und, nach der
    // Anim-Raten-Leiter (`_creatureAnimDiv`), sein Gang aus dem EINEN Gang-Gesetz der Tiere (`_animateTierBaum` → tetrapoda
    // `tierPose`): das Tempo misst der Gang selbst an der Lage des Leibs — fährt der Wagen, geht das Tier im Schritt mit ihm,
    // steht er, steht es. `rest` = so viele Leiber darf dieses Bild noch klonen. → die Zahl der geklonten Leiber
    // DIE MENSCHEN AM ZUG (Kopf „Wer zieht oder trägt, steht im Bild — auch wenn es Menschen sind“): zieht, schiebt oder trägt der
    // Mensch (vehicle-core `exportDrive.traeger`: Zahl, Griff, Schritt, je Mensch sein Platz und seine Haltung), stehen an den Plätzen
    // Leiber aus den Gestalten der Siedlung `S` (`_verkehrGespannMenschen`: die Tracht ihres Orts und ihrer Zeit), gestellt wie das
    // Gespann (`_verkehrGespannStellen`, ihr Stand `_verkehrGespannFuss`), ihr Gang aus dem EINEN Gang-Gesetz des Menschen
    // (`_verkehrGespannMenschGang`).
    _verkehrGespannTakt(W, auge, dt, rest, S) {
        const e = W.entry;
        let G = W.gespannBild;
        if (G && G.userData.entry !== e) G = this._verkehrGespannFort(W); // (ein neuer Eintrag trägt sein eigenes Gespann)
        // DAS GESPANN STEHT IN JEDER GEZEICHNETEN STUFE SEINES WAGENS (Kopf „Gespanne zu Ende“): die Tiere sind Wild, kein Fahrgast —
        // ihr Leib wählt seine Stufe selbst (`_gelenkStufe`, die grobe Gestalt jenseits der Grenze wie jedes Wild); auf der Fernstufe
        // des Wagens (`_servedLod` 2, wo der Fahrer nicht sitzt, `_archTraegt`) fuhr der Wagen bis hier ohne Zug
        const traegt = this._archIsRendered(e);
        // DER ALTE GUSS WIRD AM ORT NEU GEGOSSEN (Hülles Naht, Fassung): trägt das fertige Gespann die Fassung eines Buchs, das
        // seither getauscht wurde, bestellt es die Vorlagen am neuen; erst wenn sie liegen und dieses Bild alle Leiber klonen darf,
        // geht das alte und das neue steht im selben Bild — bis dahin steht das alte (kein Loch im Bild, kein Warten auf den Wagen)
        if (
            traegt &&
            G &&
            G.userData.fertig &&
            !G.userData.mensch &&
            (G.userData.fassung || null) !== this._gespannFassung(G.userData.art)
        ) {
            const V = this._verkehrGespannVorlagen(G.userData.art, e.position);
            if (V && rest >= G.userData.plaetze.length) G = this._verkehrGespannFort(W);
        }
        this._verkehrGespannAbgeleitet();
        let n = 0;
        // DER BAU IN SCHEIBEN (Gebot 7): ein Klon kostet um 1 ms (`_buildCreatureGroup`) — ein Dorf, das mit 20 Wagen ins Bild
        // kommt, klonte sonst bis 160 Leiber in einem Bild; so baut jedes Bild höchstens `leiberJeBild`, und das Gespann zeigt sich
        // erst, wenn es ganz steht
        if (traegt && rest > 0 && (!G || !G.userData.fertig)) {
            n = this._verkehrGespannBauen(W, rest, S);
            G = W.gespannBild;
        }
        if (!G) return n;
        const U = G.userData;
        const sicht = traegt && U.fertig;
        // DAS GESPANN IM TIER-SATZ (netz 7.12.; Schöpfer 00:52 „eine bubble um uns … muss die engine darunter genial sein“): außerhalb
        // der Blase (`_blaseDrin` um die Kugel des Gespanns) ist jedes Tier eine Zeile im Satz seiner Gestalt (`_verkehrGespannSatz`,
        // derselbe Baustein wie Wild und Bewohner) — die Gruppe zeichnet nicht, kein Skelett, keine Stufe, kein Fell je Bild; die CPU
        // schreibt die Zeile nur, wenn das Tier sich rührte (`_tierSatzStempel`). Drinnen lebt es als Leib. Bis hier war jedes Tier ein
        // voller Leib mit eigenen Zügen (L0 8, L1 5 Draws je Tier in Bild und Kaskade, profiband.K1): am Start-Ort 31 Tiere an 12 Wagen
        const drin = sicht && !U.mensch && this._blaseDrin(U.kugel.x, U.kugel.z, U.r, auge);
        const Zs = sicht && !U.mensch && !drin ? this._verkehrGespannSatz(G) : null;
        if (G.visible !== (sicht && !Zs)) G.visible = sicht && !Zs;
        if (U.seilBild && U.seilBild.visible !== sicht) U.seilBild.visible = sicht;
        if (U.tr) this._verkehrSeilGespannt(W, "seilG", sicht);
        // DER WEG ALS ZEILE (`_verkehrGespannWegAn`): solange der Wagen sein Stück fährt, wie die Zeile es sagt, steht und geht das
        // Gespann im Stoff — kein Stellen, kein Hang, kein Schreiben; weicht er ab, biegt, hält oder kommt die Blase, endet das Stück
        // (ohne Satz nennt das Ende seinen Grund: außer Sicht, in der Blase, oder der Satz trägt das Gespann nicht — voll/gefallen)
        if (U.weg && !(Zs && this._verkehrGespannWegHaelt(G, Zs))) {
            if (!Zs) U.weg.grund = !sicht ? "sicht" : drin ? "blase" : "ohneSatz";
            this._verkehrGespannWegAb(G);
        }
        if (!sicht || U.weg) return n;
        // der Ritt des Spielers stellt den Wagen ohne `_verkehrBild` (koerper-fahrt `_rittMeshPose`): sein Gespann liest den Eintrag
        const pl = this.state.player;
        if (pl && pl.mountedArch === e.id) this._verkehrGespannLage(W);
        let neu = U.neu;
        if (neu) this._verkehrGespannStellen(G, false);
        const v = Math.abs((e._fahr && e._fahr.speed) || 0);
        const laeuft = v > AnazhRealm.VERKEHR_GESPANN.laeuftMs;
        for (const a of G.children) {
            a.userData._laeuft = laeuft; // (`_kreaturLaeuft`: jenseits der Grenze geht, wer läuft, auf der Grobstufe weiter)
            if (Zs) continue;
            const war = a.userData._gelenk.istFern;
            const fern = this._gelenkStufe(a, auge, a.position);
            if (fern !== war) neu = true; // (der Wechsel nach fern stellt die Knochen in die Ruhe, `_gelenkRuhe`)
            if (!U.mensch) this._fellBildschirmGesetz(a, a.userData._tierBaum, auge, !fern);
        }
        if (U.mensch) {
            if (this._verkehrGespannMenschGang(G, auge, dt, v, laeuft)) neu = true;
            if (neu) for (const a of G.children) this._leibMatrix(a);
            return n;
        }
        if (Zs) {
            for (const a of G.children) this._verkehrGespannZeile(a, Zs, dt);
            this._verkehrGespannWegAn(W, G, Zs);
            return n;
        }
        // (wer aus dem Satz kommt, steht in diesem Bild wieder als Leib: Stufe und Pose jetzt, nie das Standbild vom Eintritt)
        let raus = false;
        for (const a of G.children)
            if (a.userData._satz) {
                a.userData._satz = null;
                raus = true;
            }
        // DER GANG NACH DER LEITER DES WILDS (EIN Takt je Gespann: seine Tiere stehen beieinander) — außer Blick und außer dem
        // Nah-Ring ruht er (die Pose hält, der Schatten des nahen Gespanns bleibt im Ring)
        const [a0, K] = [G.children[0], U.kugel];
        const tb0 = a0.userData._tierBaum;
        const d = Math.hypot(K.x - auge.x, K.z - auge.z);
        const sieht =
            this._blaseDrin(K.x, K.z, U.r, auge) || this._verkehrImBlick(K, U.r + AnazhRealm.VERKEHR_GESPANN.saumM);
        const gang = tb0._gang;
        const div =
            sieht && dt > 0
                ? this._creatureAnimDiv(d, this._gelenkAb(a0), gang ? gang.omega : 0, dt, laeuft, gang ? gang.tast : 0, v, tb0.beinL) // prettier-ignore
                : 0;
        if (raus || (div !== 0 && (U.takt = (U.takt + 1) % div) === 0)) {
            const t = this.state.creatureAnimationTime;
            for (const a of G.children) this._animateTierBaum(a, t, a.userData._gangPhase, true, null);
            neu = true;
        }
        // der Leib ruht im Szenen-Gang (`_ruhendeWurzel`): seine Matrizen zieht nur nach, wer ihn rührte (`_leibMatrix`)
        if (neu) for (const a of G.children) this._leibMatrix(a);
        return n;
    }

    // DAS GESPANN AM AUGE DES BILDS (werk 32, der Ruf von `_leiberAmAuge` — das Bild ohne Takt: der Schuss, die Pose einer Probe, das
    // Porträt): jedes gebaute Gespann wählt am Auge der gesetzten Kamera, wie es der nächste Takt täte — Blase oder Satz, die Stufe
    // jedes Tiers, sein Fell —, über DENSELBEN Takt (`_verkehrGespannTakt`) ohne Klon (Rest 0: kein Leib entsteht im Bild) und ohne
    // Zeit (dt 0: kein Schritt des Gangs, nur wer aus dem Satz tritt, steht in der Pose seiner Uhr). Bis hier wählte das Gespann nur im
    // Verkehrs-Takt am Auge des Spielers (`_tickVerkehr`): das Pferd vor der Kamera einer Pose 160 m vom Spieler stand im Bild als
    // Zeile des Satzes, ohne Fell (fell4 8.12.). → die Zahl der Gespanne, die gewählt haben
    _verkehrGespannAmAuge(auge) {
        const alle = this._bewohnerSiedlungen;
        if (!alle || !auge) return 0;
        let n = 0;
        for (const S of alle.values())
            for (const W of (S.verkehr && S.verkehr.wagen) || [])
                if (W.entry && W.gespannBild) {
                    this._verkehrGespannTakt(W, auge, 0, 0, S);
                    n++;
                }
        return n;
    }

    // DER SATZ DES GESPANNS (kreatur-leben `_tierSatzFuer` mit eigenem Bauer: das Gespann hat keine Seele): der Back-Leib ist ein Leib
    // des Gespanns aus den Vorlagen seiner Art (`_verkehrGespannLeib` — derselbe Guss, dieselbe Grobstufe, also derselbe Schlüssel wie
    // das Wild dieser Gestalt). → der fertige Satz mit Platz, sonst null (bis er gebacken ist, bleibt der Leib)
    _verkehrGespannSatz(G) {
        const U = G.userData;
        const a0 = G.children[0];
        if (!a0 || !a0.userData._gelenk || typeof this._tierSatzFuer !== "function") return null;
        const Z = this._tierSatzFuer(a0, (V) => {
            // (die Vorlagen, die der Leib hält, `_tierSatzFuer`; ohne sie die des Memos)
            const [t0, t1] = V || [
                this._ofenKreaturTemplate(U.art, null, 0),
                this._ofenKreaturTemplate(U.art, null, 1),
            ];
            const L = t0 && t1 ? this._verkehrGespannLeib(t0, t1) : null;
            if (L) delete L.updateMatrixWorld; // (der Back-Leib geht im Backen: seine Knochen ziehen nach, er ruht nie, `_ruhendeWurzel`)
            return L;
        });
        if (!Z || !Z.fertig) return null;
        let frei = Z.satz.cap - Z.glieder.length;
        for (const a of G.children) if (Z.glieder.includes(a)) frei++;
        return frei >= G.children.length ? Z : null;
    }
    // DIE ZEILE EINES GESPANN-TIERS im Satz Z: es tritt ein (Band, Phase und Gewicht aus seinem Gang, `_tierSatzEin`), steht in der
    // Reihe des Satzes bis zum nächsten Takt des Satzes (`_satzTakt`: `_tickTierSatz` hält, wer im nächsten Takt dabei ist), sein
    // Gang rückt mit seinem Weg (`_tierSatzGang`) — und gerührt hat es sich nur, wenn der Stempel es sagt: dann schreibt das Bild
    // seine Zeile (`_tierSatzImBild`), sonst nichts
    _verkehrGespannZeile(a, Z, dt) {
        const u = a.userData;
        if (u._satz !== Z) {
            u._satz = null; // (ein gefallener Satz, `_tierSatzFort`: kein Austritt als Wild, der Leib hat keine Seele)
            this._tierSatzEin(a, Z);
            a.visible = true; // (nicht der Leib verbirgt sich, die Gruppe: ohne den Satz zeigt sie ihn wieder, `_verkehrGespannTakt`)
        }
        if (!Z.glieder.includes(a)) Z.glieder.push(a);
        u._satzTakt = (this._tierSatzTakt || 0) + 1;
        this._tierSatzGang(a, dt);
        if (this._tierSatzStempel(a)) u._satzVer = (u._satzVer || 0) + 1;
    }

    // DER WEG DES GESPANNS ALS ZEILE (netz 7.12., Schöpfer 00:52 „die engine darunter genial“; derselbe Mechanismus wie bewohner21,
    // stoff-gang `aWeg`): fährt der Wagen vorwärts im Gang, ist das Gespann im Satz eine Funktion der Welt-Uhr — je Tier Abgang, Tempo,
    // Länge des Stücks und Gang-Zyklen je Meter in seiner Zeile (`_tierSatzPlaetze`: die Matrix in der Mitte des Stücks, das Gefälle
    // als Hub des ganzen Tiers, `aWegY`), der Stoff rechnet Ort und Phase (`_wegS` im `_gangSatzKnoten`). Gemessen wird an der Uhr der Lage
    // des Wagens (`U.mZeit`, `_verkehrGespannLage`), nie an der Uhr seiner Linie: so trägt dieselbe Zeile den Wagen der Funktion
    // (fern) und den am Steuer (Fahr-Satz) — die FREIGABE hält, solange er dort ist, wo die Zeile ihn hat (`_verkehrGespannWegHaelt`,
    // die Flugsicherung wie bewohner21). Das Stück gilt, wenn das Gewicht des Gangs jedes Tiers im Satz steht (`wegGangSaum`: nah am Gewicht, das das Gang-Gesetz seinem Tempo und seiner Beinlänge gibt, tetrapoda `gangSatz`; das Stück trägt es) und sein Grund in der Mitte auf
    // der Geraden liegt (`wegGrundM`, sonst halbiert es sich zweimal). Bis hier stellte jedes Bild jedes Tier an seinen Platz (vier
    // Hang-Proben je Tier) und schrieb seine Zeile im Auge und im Wurf neu: in Nami 3 fahrende Tiere ≈ 31 Zeilen je Sekunde und Tier.
    // → ob das Stück jetzt gilt
    _verkehrGespannWegAn(W, G, Z) {
        const U = G.userData;
        const VG = AnazhRealm.VERKEHR_GESPANN;
        const fz = W.entry._fahr;
        const v = fz ? fz.vlong : 0;
        const m = U.M.elements;
        // (die Zahl der Stücke und je Grund der Versuche, die fielen: `_gespannWegZahl`, der Kennwert des Wegs)
        const Zahl = this._gespannWegZaehler();
        const nein = (k) => ((Zahl.nein[k] = (Zahl.nein[k] || 0) + 1), false);
        if (!(Z.satz.weg > 0) || !(v > VG.laeuftMs) || !Number.isFinite(U.mZeit)) return false;
        // (ein Versuch, der fiel, wartet, bis der Wagen `wegMinM` weiter ist — kein Stück je Bild an einer Kuppe)
        if (U.wegVersuch && Math.hypot(m[12] - U.wegVersuch[0], m[14] - U.wegVersuch[1]) < VG.wegMinM) return false;
        U.wegVersuch = [m[12], m[14]];
        const h = Math.hypot(m[0], m[2]) || 1;
        const [ux, uz] = [m[0] / h, m[2] / h];
        // (das Gewicht und der Schritt je Tier aus dem EINEN Gang-Gesetz am Tempo des Wagens: tetrapoda `gangSatz`, wie `_tierSatzSchritt`
        // es je Takt rechnet — bis hier der Fixpunkt des Menschen-Gewichts `_gaitBlendStep`, an keiner Beinlänge)
        const TC = globalThis.__tetrapodaCore;
        const gang = new Map();
        for (const a of G.children) {
            const u = a.userData;
            if (u._satz !== Z) return nein("satz");
            if (!(Z.schritt[u._satzBand] > 0)) return nein("schritt");
            const sc = a.scale.x || 1;
            const gs = TC.gangSchritt(
                Math.abs(v),
                u._tierBaum.beinL * sc,
                this._gangZeile(false),
                u._satzWahl && u._satzWahl.art
            );
            const GS = TC.gangSatz(gs, Z.schritt[u._satzBand] * sc);
            if (!(GS.schritt > 0)) return nein("schritt");
            gang.set(a, GS);
            const dw = Math.abs(GS.w - u._satzW);
            if (!(dw < VG.wegGangSaum)) return ((Zahl.gangD += Number.isFinite(dw) ? dw : 1), nein("gang"));
        }
        let L = VG.wegStueckM;
        const y1 = [];
        for (let i = 0; ; i++) {
            let gerade = true;
            for (const a of G.children) {
                const [x0, y0, z0] = [a.position.x, a.position.y, a.position.z];
                const ye = this._verkehrGespannGrundAn(a, x0 + ux * L, z0 + uz * L);
                const ym = this._verkehrGespannGrundAn(a, x0 + (ux * L) / 2, z0 + (uz * L) / 2);
                if (!Number.isFinite(ye) || !(Math.abs(ym - (y0 + ye) / 2) <= VG.wegGrundM)) gerade = false;
                y1.push(ye);
                if (!gerade) break;
            }
            if (gerade) break;
            if (i >= 2 || L / 2 < VG.wegMinM) return nein("grund");
            [L, y1.length] = [L / 2, 0];
        }
        const E = this._wegUhr().E;
        const m4 = new THREE.Matrix4();
        G.children.forEach((a, i) => {
            const u = a.userData;
            const sc = a.scale.z || 1;
            const [x0, y0, z0] = [a.position.x, a.position.y, a.position.z];
            const g = (y1[i] - y0) / L;
            const F = { t0: U.mZeit, v, L, x0, y0, z0, ux, uz, g, k: 1 / gang.get(a).schritt, halb: L / 2 };
            F.m4 = m4.clone().compose(a.position.set(x0 + (ux * L) / 2, y0 + (g * L) / 2, z0 + (uz * L) / 2), a.quaternion, a.scale); // prettier-ignore
            // (die Höhe des Stücks reist als Versatz des ganzen Tiers, nie als Scherung seiner Tiefe — stoff-gang `aWegY`, bewohner31)
            [F.m4.elements[8], F.m4.elements[9], F.m4.elements[10]] = [ux * sc, 0, uz * sc];
            F.zeile = [U.mZeit - E, v / sc, L / sc, sc / gang.get(a).schritt, (g * sc) / (a.scale.y || sc)]; // prettier-ignore
            u._satzWeg = F;
            u._satzW = gang.get(a).w;
            u._satzVer = (u._satzVer || 0) + 1;
        });
        U.weg = { t0: U.mZeit, v, L, mx: m[12], mz: m[14], ux, uz, kx: U.kugel.x, kz: U.kugel.z };
        U.wegVersuch = null;
        Zahl.an++;
        return true;
    }
    // DER ZÄHLER DER STÜCKE (`_gespannWegZahl`: an · ende · ab · je Grund `nein` · je Ende die gelaufenen Meter `meter` · Summe der
    // Gang-Lücken `gangD` der Versuche, die am Gang fielen): ein Zähler älterer Gestalt — Zustand der Welt aus einem Blob vor dem
    // heißen Tausch (4851 Akt 25–27: ohne `nein` „reading 'gang'“ im Loop) — geht und zählt neu, nie ein Wurf
    _gespannWegZaehler() {
        const Z = this._gespannWegZahl;
        return Z && Z.nein && Z.meter
            ? Z
            : (this._gespannWegZahl = { an: 0, ende: 0, ab: 0, nein: {}, meter: {}, gangD: 0 });
    }
    // HÄLT DAS STÜCK? Der Wagen steht, wo die Zeile ihn hat (höchstens `wegAbweichM` daneben, an der Uhr seiner Lage), blickt längs
    // des Stücks (`wegWendeRad`), das Stück ist nicht zu Ende, und jedes Tier trägt seine Zeile im Satz Z. Dann hält jedes Tier
    // seinen Platz in der Reihe des Satzes (`_satzTakt`), und die Kugel des Gespanns geht mit der Uhr (die Blase fragt sie). → bool
    _verkehrGespannWegHaelt(G, Z) {
        const U = G.userData;
        const F = U.weg;
        const VG = AnazhRealm.VERKEHR_GESPANN;
        const m = U.M.elements;
        const s = F.v * (U.mZeit - F.t0);
        const h = Math.hypot(m[0], m[2]) || 1;
        const grund = !(s < F.L)
            ? "ende"
            : Math.hypot(m[12] - F.mx - F.ux * s, m[14] - F.mz - F.uz * s) > VG.wegAbweichM
              ? "abweich"
              : Math.abs((m[0] / h) * F.uz - (m[2] / h) * F.ux) > VG.wegWendeRad
                ? "wende"
                : null;
        if (grund) return (void (F.grund = grund), false);
        const takt = (this._tierSatzTakt || 0) + 1;
        for (const a of G.children) {
            const u = a.userData;
            if (u._satz !== Z || !u._satzWeg) return (void (F.grund = "satz"), false);
            u._satzTakt = takt;
            if (!Z.glieder.includes(a)) Z.glieder.push(a);
        }
        const sJ = Math.min(F.L, Math.max(0, F.v * (this._bildZeit - F.t0)));
        [U.kugel.x, U.kugel.z] = [F.kx + F.ux * sJ, F.kz + F.uz * sJ];
        return true;
    }
    // DAS STÜCK ENDET: jedes Tier steht, wo die Uhr es hinstellt, mit der Phase, die der Stoff zeigte — der nächste Takt stellt es
    // wieder an seinen Platz am Wagen (`neu`), sein Gang misst ab hier (`_satzX`)
    _verkehrGespannWegAb(G) {
        const U = G.userData;
        const T = this._bildZeit;
        const Zahl = this._gespannWegZaehler();
        const gr = (U.weg && U.weg.grund) || "ungezaehlt";
        Zahl[gr === "ende" ? "ende" : "ab"]++;
        Zahl.nein["ab:" + gr] = (Zahl.nein["ab:" + gr] || 0) + 1;
        const W0 = U.weg;
        if (W0) Zahl.meter[gr] = (Zahl.meter[gr] || 0) + Math.min(W0.L, Math.max(0, W0.v * (U.mZeit - W0.t0)) || 0);
        U.weg = null;
        U.neu = true;
        for (const a of G.children) {
            const u = a.userData;
            const F = u._satzWeg;
            if (!F) continue;
            const s = Math.min(F.L, Math.max(0, F.v * (T - F.t0)));
            u._satzPh += s * F.k;
            a.position.set(F.x0 + F.ux * s, F.y0 + F.g * s, F.z0 + F.uz * s);
            [u._satzX, u._satzZ] = [a.position.x, a.position.z];
            u._satzWeg = null;
            u._satzVer = (u._satzVer || 0) + 1;
        }
    }
    // DER GRUND DES TIERS an (x, z): sein Stand dort nach demselben Hang-Gesetz (`_verkehrGespannHang`), ohne dass es dort steht —
    // Lage, Neigung, Träger und die Kasse seiner Probe kehren zurück. → die Höhe seines Ursprungs
    _verkehrGespannGrundAn(a, x, z) {
        const ud = a.userData;
        const [p, rx, rz, tr, cx, cz] = [a.position.clone(), a.rotation.x, a.rotation.z, ud._traegerY, ud.cachedGroundX, ud.cachedGroundZ]; // prettier-ignore
        const Gr = ud._gespannGrund ? { ...ud._gespannGrund } : null;
        a.position.set(x, p.y, z);
        this._verkehrGespannHang(a, p.y);
        const y = a.position.y;
        a.position.copy(p);
        [a.rotation.x, a.rotation.z, ud._traegerY, ud.cachedGroundX, ud.cachedGroundZ] = [rx, rz, tr, cx, cz];
        if (Gr) Object.assign(ud._gespannGrund, Gr);
        return y;
    }

    // DER BAU DES GESPANNS (`_verkehrGespannTakt`, höchstens `rest` Leiber je Ruf): das Gespann des Wagens aus seinem Fahr-Gesetz
    // (`_fahrzeugGesetzFor` — derselbe Stempel der Zeit, den der Bau trägt), die Vorlagen seiner Art aus dem Ofen
    // (`_verkehrGespannVorlagen`; im Flug baut noch nichts), dann je Platz ein Leib (`_verkehrGespannLeib`). Bricht die Gestalt
    // (fail-closed in `_gelenkGestalt`, laut), fährt der Wagen ohne Gespann — nie ein Ersatz-Körper. → die Zahl der geklonten Leiber
    _verkehrGespannBauen(W, rest, S) {
        const e = W.entry;
        let G = W.gespannBild;
        if (!G) {
            const fzg = this._fahrzeugGesetzFor(e);
            // (das Tier zieht — `gespann` —, sonst der Mensch — `traeger`, `_verkehrGespannMenschen`)
            const gs = fzg && fzg.drive && (fzg.drive.gespann || fzg.drive.traeger);
            if (!gs || !Array.isArray(gs.plaetze) || !gs.plaetze.length) {
                W.gespannBild = false;
                return 0;
            }
            if (!this.state.scene) return 0;
            const mensch = gs.art === "mensch";
            // DER FAHRER ZIEHT SELBST (`traeger.fahrer`, `_verkehrGespannFahrer`): sein Platz trägt keinen zweiten Leib
            const plaetze = mensch && gs.fahrer != null ? gs.plaetze.filter((_, i) => i !== gs.fahrer) : gs.plaetze;
            if (!plaetze.length) {
                W.gespannBild = false;
                return 0;
            }
            const V = mensch
                ? this._verkehrGespannMenschen(S, { plaetze }, e)
                : this._verkehrGespannVorlagen(gs.art, e.position);
            if (!V) {
                if (V === false) W.gespannBild = false;
                return 0;
            }
            // die Kugel des Gespanns im Rahmen des Wagens (die Mitte der Plätze, der fernste Platz + eine halbe Leibeslänge und
            // der Kopf: `saumM`) — der Blick und die Leiter messen an ihr (`_verkehrGespannStellen` trägt sie in die Welt)
            const [mx, mz] = [0, 2].map((k) => plaetze.reduce((s, q) => s + (k ? q.z : q.x), 0) / plaetze.length);
            const r = Math.max(...plaetze.map((q) => Math.hypot(q.x - mx, q.z - mz))) + AnazhRealm.VERKEHR_GESPANN.saumM; // prettier-ignore
            G = new THREE.Group();
            G.visible = false;
            G.userData = {
                entry: e,
                art: gs.art,
                mensch,
                fassung: mensch ? null : this._gespannFassung(gs.art), // (die Fassung des Buchs, aus dem die Vorlagen kamen)
                eineGestalt: mensch && V.every((x) => x === V[0]),
                plaetze,
                // (Seil und Strick: der Träger-Satz des Kerns — `_verkehrGespannSeil`)
                tr: mensch && gs.plaetze.some((q) => q.lose) ? gs : null,
                vorlagen: V,
                M: new THREE.Matrix4(),
                mitte: { x: mx, z: mz },
                kugel: { x: e.position.x, y: e.position.y, z: e.position.z },
                r,
                neu: true,
                takt: 0,
                fertig: false,
            };
            this.state.scene.add(G);
            W.gespannBild = G;
        }
        const U = G.userData;
        let n = 0;
        while (G.children.length < U.plaetze.length && n < rest) {
            const a = U.mensch
                ? this._verkehrGespannMenschLeib(U.vorlagen[G.children.length])
                : this._verkehrGespannLeib(U.vorlagen[0], U.vorlagen[1]);
            n++;
            if (!a) {
                this._verkehrGespannFort(W);
                W.gespannBild = false;
                return n;
            }
            const P = U.plaetze[G.children.length];
            a.userData._gespannPlatz = U.mensch ? P : { x: P.x, z: P.z };
            a.userData.fassung = U.fassung;
            // (EINE Gestalt für alle: die Größe je Platz aus dem Samen des Wagens, ±4 %; GEWÄHLT)
            if (U.mensch && U.eineGestalt) a.scale.setScalar(1 + 0.08 * ((((e.seed >>> 0) * 2654435761 + G.children.length * 40503) >>> 0) / 4294967296 - 0.5)); // prettier-ignore
            // (… und die Farben seiner Tracht aus dem Samen seines Platzes, in der Tracht von Ort und Zeit, `_verkehrGespannTracht`)
            if (U.mensch && U.eineGestalt) this._verkehrGespannTracht(a, S, U.vorlagen[G.children.length], `${e.seed >>> 0}:traeger:${P.i}`); // prettier-ignore
            // die Tiere treten nicht im Gleichschritt (der Versatz der Phase je Platz, wie jedes Wild seinen eigenen trägt)
            a.userData._gangPhase = G.children.length * AnazhRealm.VERKEHR_GESPANN.phaseJeTier;
            // der Mensch trägt seinen Gang an sich (der Halter des EINEN Gang-Takts, `_gaitTick`: Phase, Gewicht) und seine Haltung
            if (U.mensch)
                [a.userData._halter, a.userData._haltung] = [
                    { walkPhase: a.userData._gangPhase },
                    P.haltung || "zieht",
                ];
            G.add(a);
        }
        if (G.children.length === U.plaetze.length) {
            [U.fertig, U.vorlagen] = [true, null]; // (die Leiber halten ihre Vorlagen selbst, `_ofenVorlagenBinden`)
            this._verkehrGespannLage(W);
        }
        return n;
    }

    // DIE FASSUNG EINES GESPANNS (Hülles Naht, `_ofenFassung`): die Fassung des Buchs, das seine Art gießt — vor dem ersten Tausch
    // („boot“) und ohne Naht null, wie an jedem Gespann, das vor ihr stand
    _gespannFassung(art) {
        const f = this._ofenFassung(art);
        return f && /@(?!boot(\+|$))/.test(f) ? f : null; // (ein Teil nach dem ersten Tausch: sonst „boot“)
    }
    // DAS GESPANN ALS ABGELEITETES (Hülles Naht `_abgeleitetMelden`, einmal je Wirt): `kernTausch` zählt nach dem Tausch von
    // tetrapoda und vehicle die Gespanne alt · neu · offen; `erneuere` leert nie — es nennt die alten, der Takt gießt sie am Ort
    // neu, sobald ihr Wagen gezeichnet wird (`_verkehrGespannTakt`)
    _verkehrGespannAbgeleitet() {
        if (this._gespannGemeldet || typeof this._abgeleitetMelden !== "function") return;
        this._gespannGemeldet = true;
        const zaehle = () => {
            const z = { alt: 0, neu: 0, offen: 0 };
            for (const S of (this._bewohnerSiedlungen && this._bewohnerSiedlungen.values()) || [])
                for (const W of (S.verkehr && S.verkehr.wagen) || []) {
                    const G = W.gespannBild;
                    if (G === false) continue;
                    if (!G || !G.userData.fertig) z.offen++;
                    else if (!G.userData.mensch) (G.userData.fassung || null) === this._gespannFassung(G.userData.art) ? z.neu++ : z.alt++; // prettier-ignore
                }
            return z;
        };
        this._abgeleitetMelden("gespann", { buecher: ["tetrapoda", "vehicle"], zaehle, erneuere: () => zaehle().alt });
    }

    // DIE VORLAGEN EINER ART (nah und grob) AUS DEM OFEN DES WILDS: liegen beide im Memo (oder roh, `_ofenRohGiessen`), gibt der Ofen
    // sie her (`_ofenKreaturTemplate` trifft das Memo, er gießt nicht); sonst bestellt er sie beim Werk der Foundry
    // (`_ofenVorlageBestellen`, wie das Jungtier `_jungVorlageDa`; je Schlüssel EIN Auftrag) und die Antwort ist null — ein späteres
    // Bild baut. Bricht ein Auftrag (er steht beim Namen im Bruch-Buch) oder kennt der Kern die Art nicht, ist die Antwort false:
    // kein Gespann dieser Art in dieser Welt, kein zweiter Auftrag je Bild. → [t0, t1] | null | false
    _verkehrGespannVorlagen(art, wo) {
        const B = this._verkehrGespannBruch || (this._verkehrGespannBruch = new Set());
        const Q = this._verkehrGespannFlug || (this._verkehrGespannFlug = new Set());
        // DIE FASSUNG (Hülles Naht, `_ofenFassung`): der Bruch gilt für die Fassung, an der er brach, der Merker des Flugs steht
        // unter dem Schlüssel samt Fassung (`_ofenKreaturKey`) und fällt mit der Frist der Naht (`_fassungBestellung`) — nach einem
        // Tausch bestellt das nächste Bild am neuen Buch, nie hängt ein Gespann für immer „offen“ (Nami 6.12., das Japanrind)
        const fA = this._ofenFassung(art);
        const bArt = fA ? art + "|" + fA : art;
        if (B.has(art) || B.has(bArt)) return false;
        const d = this._ofenKreaturDials(art, null);
        if (!d) {
            B.add(art);
            this.log(
                `GESPANN: die Art „${art}“ steht in keiner Gattung des Kreatur-Kerns — die Wagen fahren ohne sie`,
                "WARN"
            );
            return false;
        }
        const [memo, roh] = [AnazhRealm._tierOfenMemo, AnazhRealm._ofenRohMemo];
        let da = true;
        for (const lod of [0, 1]) {
            const key = this._ofenKreaturKey(art, d.dials, lod);
            if ((memo && memo.has(key)) || (roh && roh.has(key))) continue;
            da = false;
            if (Q.has(key)) continue;
            Q.add(key);
            // (der Bruch beim Namen wie jede Vorlage des Ofens, `kreatur-erbe` Jung-Vorlage: ein schon gemeldeter reicht `_stoffBruch`
            // weiter; die Art fällt für diese Welt — kein zweiter Auftrag je Bild)
            const auftrag = this._ofenVorlageBestellen(art, d, lod, { x: wo.x, z: wo.z }).catch((e) => {
                B.add(bArt);
                return this._stoffBruch("die Vorlage des Gespanns " + art, e);
            });
            (fA && typeof this._fassungBestellung === "function"
                ? Promise.resolve(this._fassungBestellung("gespann " + art + "|" + lod, key, fA, auftrag))
                : auftrag
            ).finally(() => Q.delete(key));
        }
        if (!da) return null;
        const [t0, t1] = [this._ofenKreaturTemplate(art, null, 0), this._ofenKreaturTemplate(art, null, 1)];
        return t0 && t1 && t0.teile && t0.teile.wolf ? [t0, t1] : false;
    }

    // EIN LEIB DES GESPANNS: der Klon der Vorlage wie jede Kreatur (`_buildCreatureGroup` — dieselben Schritte: die Körper-Kugel trägt
    // die Beine `_tierReichKugel`, Klon und Rebind an SEINE Knochen, die Hülle in der EINEN Welt-Größe tetrapoda MASSSTAB, die Sohle
    // auf dem Boden `−minY`, die gelenkige Grobstufe `_gelenkGestalt`, die Anmeldung bei den Vorlagen `_ofenVorlagenBinden`), mit dem
    // Baum, den das Gang-Gesetz liest (`_tierBaum`: Glieder, Schwanz, Hüft-Höhe, Bein-Maße). Ohne Seele: die Haltung ist die Ruhe-Zeile
    // des Kerns (`_motionStudioProfil` → tetrapoda MOTION idle). `_gespannMitte` = so weit (m) liegt die Mitte seines Rumpfs (der vier
    // Hüften) vor seinem Ursprung — der Platz des Kerns meint die Mitte des Rumpfs. Die Wurzel ruht im Szenen-Gang
    // (`_ruhendeWurzel`, K59): ihre Matrizen zieht der Takt nach, wenn Lage oder Pose sich ändern. null = fail-closed (laut).
    _verkehrGespannLeib(t0, t1) {
        const core = globalThis.__tetrapodaCore;
        const f = core.MASSSTAB.meterJeEinheit;
        AnazhRealm._tierReichKugel(t0);
        const klon = t0.root.clone(true);
        const teile = {};
        klon.traverse((o) => {
            if ((o.isGroup || o.isBone) && o.name) teile[o.name] = o;
        });
        AnazhRealm._ofenKlonRebind(klon, teile);
        const wrap = this._leibHuelle();
        wrap.scale.setScalar(f);
        wrap.position.y = -t0.minY * f;
        wrap.add(klon);
        const leib = new THREE.Group();
        leib.add(wrap);
        const gelenk = this._gelenkGestalt(core, "kreatur", wrap, klon, teile, t1);
        if (!gelenk) return null;
        this._ofenVorlagenBinden(leib, [t0, t1]);
        const T0 = t0.teile;
        const lage = (o) => new THREE.Vector3().setFromMatrixPosition(o.matrixWorld);
        leib.userData._gelenk = gelenk;
        leib.userData._tierBaum = {
            teile,
            tailSegs: (t0.tailNamen || []).map((nm) => teile[nm]).filter(Boolean),
            f,
            beinL: (lage(T0.legHL).y - t0.minY) * f,
            bein: core.tierBeinMass(THREE, t0, f),
            wrap,
        };
        leib.userData._gespannMitte = ((lage(T0.legFL).z + lage(T0.legFR).z + lage(T0.legHL).z + lage(T0.legHR).z) / 4) * f; // prettier-ignore
        // DER LEIB AM HANG wie jedes Wild (`_verkehrGespannHang`): erst die Gier, dann Nick und Wank im Rahmen des Leibs (Euler YXZ,
        // `_buildCreatureGroup`), die Proben vorn und hinten unter den Hufen (die halbe Länge Vorder- bis Hinterhuf, `_kreaturHalbLaenge`
        // liest sie; ohne Seelen-Teile nähme sie die Bezugslänge 1,2 m — 0,42 m statt 0,61 m beim Pferd)
        leib.rotation.order = "YXZ";
        const [hv, hh] = [T0.flP || T0.legFL, T0.hlP || T0.legHL];
        leib.userData._slopeHalbLen = Math.max(0.25, ((lage(hv).z - lage(hh).z) / 2) * f);
        this._gelenkStufe(leib, 0);
        this._tierBaumNeutralStance(leib, false); // er steht in der Kern-STAND_POSE, bis sein Gang ihn auswertet
        leib.updateMatrixWorld = AnazhRealm._ruhendeWurzel;
        return leib;
    }

    // DIE LAGE DES GESPANNS = DIE LAGE DES BILDS SEINES WAGENS: die Matrix der Räder (`_archEntryWorldMatrix` ungefedert — Gier,
    // Gelände-Nick und -Wank, die Ebene der Sicht; nie die Federn des Aufbaus: die Tiere gehen auf dem Boden, nicht auf dem Kasten),
    // gerufen, wo der Eintrag die Lage des Bilds trägt (`_verkehrBild`, wie die Ladung), beim Bau und im Ritt. Gestellt wird erst im
    // Takt bzw. im Bild nach der Kamera (`neu`): ein Wagen, den ein Bild zweimal stellt, zieht seine Tiere einmal nach.
    _verkehrGespannLage(W) {
        const G = W.gespannBild;
        if (!G || !G.userData.fertig) return;
        this._archEntryWorldMatrix(W.entry, G.userData.M, true);
        // (die Krümmung seiner Bahn an dieser Lage, B7: das Gespann geht sie voraus — der Fahr-Satz aus dem Lenkwinkel, die Funktion
        // aus ihrer Linie; der Ritt des Spielers und der stehende Wagen ohne sie: gerade)
        // (im Rahmen der Matrix, die den Maßstab des Wagens trägt: die Krümmung mal, die Hinterachse durch ihn)
        const fz = W.entry._fahr;
        const sc = W.entry.scale > 0 ? W.entry.scale : 1;
        [G.userData.kappa, G.userData.kappaC] =
            fz && Number.isFinite(fz.kappa) ? [fz.kappa * sc, (fz.kappaC || 0) / sc] : [0, 0];
        G.userData.neu = true;
        G.userData.mZeit = this._bildZeit; // (die Uhr dieser Lage: an ihr mißt der Weg als Zeile, `_verkehrGespannWegAn`)
    }

    // DIE TIERE AN IHRE PLÄTZE: je Tier der Platz des Kerns durch die Matrix des Wagens (Bug +x), sein Blick die Achse des Wagens
    // (der Leib blickt längs +z seiner Gier, tetrapoda `tierPose`: vor = (sin, cos)), sein Ursprung um die Mitte seines Rumpfs
    // zurück (`_gespannMitte`), seine Höhe, sein Nick und Wank aus dem Boden an seinem Ort (`_verkehrGespannHang`). Bis hier stand
    // jedes Tier auf der Ebene der Räder seines Wagens, 3–9 m hinter ihm: am Kamm schwebten die Hufe, in der Mulde standen sie im
    // Boden. `zieht`: die Matrizen gleich nach (`_leibMatrix`), sonst zieht sie der Takt nach der Pose.
    _verkehrGespannStellen(G, zieht) {
        const U = G.userData;
        const m = U.M.elements;
        const h = Math.hypot(m[0], m[2]) || 1;
        const [fx, fz] = [m[0] / h, m[2] / h];
        const gier = Math.atan2(fx, fz);
        const v = this._verkehrGespannV || (this._verkehrGespannV = new THREE.Vector3());
        // DAS TIER GEHT DIE LINIE (platz5 9.12., B7 — vehicle-core `gespannImBogen`; das Gesetz: „ein Wagen ist ein Gänger wie Mensch
        // und Tier und geht durch niemanden und nichts“): wer zieht, führt — sein Platz liegt auf dem Bogen, den der Wagen fährt (die
        // Krümmung `U.kappa` aus `_verkehrGespannLage`), um seinen Abstand voraus, sein Blick die Tangente dort. Bis hier stand es starr
        // auf der Achse des Kastens: in der Wende von Daetert (R 5,79 m) das vorderste Pferd des Planwagens 6,56 m neben dem Bogen, durch
        // den Kranz der Plätze. Der Mensch am Zug hält seinen Griff am Kasten (er bleibt im Rahmen).
        const VC = AnazhRealm._fahrSchrittGesetz().vc;
        const kap = U.mensch ? 0 : U.kappa || 0;
        for (const a of G.children) {
            const P = a.userData._gespannPlatz;
            const r = U.mensch ? 0 : a.userData._gespannMitte; // (der Platz des Menschen ist die Mitte seines Leibs)
            // der Mensch steht lotrecht unter seinem Platz auf der Höhe seiner Hände (am Hang kippt der Rahmen des Wagens, der Mensch
            // nicht: so bleibt sein Griff vor ihm, wo er ihn in der Ebene hätte)
            const hY =
                U.mensch && P.haende && P.haende.length ? P.haende.reduce((s, q) => s + q[1], 0) / P.haende.length : 0;
            // (die Mitte seines Rumpfs auf dem Bogen, sein Blick die Tangente dort: + zur Seite −z des Rahmens wächst die Gier)
            const lage = kap ? VC.gespannImBogen(P.x, P.z, kap, U.kappaC) : null;
            const [bx, bz, dg] = lage || [P.x, P.z, 0];
            // DER NERV DES GESPANNS (vehicle-core `gespannImBogenHaelt`, auf der Lage, die das Bild ohnehin setzt): ohne Zahl oder
            // weiter vom Wagen, als sein Weg lang ist — der Bruch beim Namen, im selben Bild
            const riss = lage && VC.gespannImBogenHaelt(P.x, P.z, lage);
            if (riss) this._bruchMelden(`VERKEHR: ${riss} · Täter: vehicle-core gespannImBogen · stamm/siedlung-verkehr.js (_verkehrGespannStellen)`); // prettier-ignore
            const g2 = gier + dg;
            const [sx, sz] = kap ? [Math.sin(g2), Math.cos(g2)] : [fx, fz];
            v.set(bx, hY, bz).applyMatrix4(U.M);
            a.position.set(v.x - sx * r, v.y, v.z - sz * r);
            if (hY) v.set(P.x, 0, P.z).applyMatrix4(U.M);
            a.rotation.set(0, g2, 0);
            if (U.mensch) {
                this._verkehrGespannFuss(a, v.y);
                this._verkehrGespannGriffe(a, U.M);
            } else this._verkehrGespannHang(a, v.y);
            if (zieht && !U.tr) this._leibMatrix(a);
        }
        // SEIL UND STRICK (`_verkehrGespannSeil`): gespannt zwischen den Leibern, wo sie stehen — die Hände an ihnen
        if (U.tr) {
            const leib = U.leibJe || (U.leibJe = new Map());
            for (const a of G.children) leib.set(a.userData._gespannPlatz.i, a);
            this._verkehrGespannSeil(U, U.tr, U.M, leib);
            for (const a of G.children) {
                const P = a.userData._gespannPlatz;
                if (P.lose) this._verkehrGespannLoseGriffe(a, U.griffe.get(P.i));
                if (zieht) this._leibMatrix(a);
            }
        }
        const km = kap ? VC.gespannImBogen(U.mitte.x, U.mitte.z, kap, U.kappaC) : [U.mitte.x, U.mitte.z]; // (die Kugel geht mit)
        v.set(km[0], 0, km[1]).applyMatrix4(U.M);
        [U.kugel.x, U.kugel.y, U.kugel.z] = [v.x, v.y, v.z];
        U.neu = false;
    }

    // DAS TIER STEHT AUF DEM BODEN AN SEINEM ORT (Kopf „Gespanne zu Ende“): dasselbe Hang-Gesetz wie das Wild (`updateCreatures`):
    // vier Proben im Rahmen des Leibs (`_creatureSlopeProben`: vorn und hinten unter den Hufen, links und rechts quer, je der Stand
    // der Sicht um ihr Gesetz) tragen Höhe, Nick und Wank; ohne finite Probe die Sicht unter der Mitte. Ihr Bezug ist das Gesetz
    // unter der Mitte des Leibs (eine Probe wie die vier, `_creatureSlopeProbe`: je 0,5 m Weg und mit der Kasse des Wilds; wo
    // sie noch fehlt, die Ebene der Räder am Platz, `ebene`) — nie die Ebene allein: am Kamm lag sie 2 m über dem Boden der
    // Pferde der Kutsche, und die Proben hielten sie für eine Kante. Der Träger der Pfoten (`_traegerY`): die Pfoten-IK stellt
    // jeden Huf auf den Boden unter ihm (`_kreaturFussBoden`), wie beim Wild.
    _verkehrGespannHang(a, ebene) {
        const ud = a.userData;
        const G = ud._gespannGrund || (ud._gespannGrund = { x: NaN, z: NaN, g: NaN });
        this._creatureSlopeProbe(G, a.position.x, a.position.z, Number.isFinite(G.g) ? G.g : ebene);
        const mitte = Number.isFinite(G.g) ? G.g : ebene;
        if (Number.isFinite(G.g)) [ud.cachedGroundX, ud.cachedGroundZ] = [G.x, G.z]; // (der Ort, an dem die Mitte ihr Gesetz las)
        const sp = this._creatureSlopeProben(a, mitte);
        let y = sp ? sp.mitte : this._standSicht(a.position.x, a.position.z, mitte, false);
        if (!Number.isFinite(y)) y = ebene;
        a.position.y = y;
        a.rotation.x = sp ? sp.pitch : 0;
        a.rotation.z = sp ? sp.roll : 0;
        [ud._traegerY, ud._traegerStruktur] = [y, false];
    }

    // DER MENSCH STEHT AUF DEM BODEN AN SEINEM ORT (wie das Tier, `_verkehrGespannHang`): das Gesetz unter der Mitte seines Leibs
    // (`_creatureSlopeProbe`, je 0,5 m Weg; wo es fehlt, die Ebene der Räder am Platz) trägt den Stand der Sicht (`_standSicht`) unter
    // den Ecken seines Fußabdrucks (`VERKEHR_GESPANN.sohleM`: Ferse und Zehe beider Füße). Er lehnt sich nicht mit dem Hang, sondern in
    // den Zug (die Lehne seines Platzes, vehicle-core `traeger`: tan θ = Zug / Gewicht); der Fuß legt sich in die Steigung unter ihm
    // (`_fussNick`: das Sprunggelenk um Lehne + Steigung zurück, `_verkehrGespannHaltung`), die Sohle in der Mitte zwischen dem höchsten
    // und dem tiefsten Rest ihrer Ecken. Er lehnt um den Ursprung (PLAYER_FOOT_OFFSET × Größe über der Sohle): die Sohle bleibt an
    // ihrem Platz und auf ihrer Höhe. Bis hier lehnte er mit der halben Steigung — bergauf nach hinten, gegen den Zug.
    _verkehrGespannFuss(a, ebene) {
        const ud = a.userData;
        const G = ud._gespannGrund || (ud._gespannGrund = { x: NaN, z: NaN, g: NaN });
        const [px, pz] = [a.position.x, a.position.z];
        this._creatureSlopeProbe(G, px, pz, Number.isFinite(G.g) ? G.g : ebene);
        const mitte = Number.isFinite(G.g) ? G.g : ebene;
        const [quer, vor, hinten] = AnazhRealm.VERKEHR_GESPANN.sohleM;
        const [s, c] = [Math.sin(a.rotation.y), Math.cos(a.rotation.y)]; // (der Leib blickt längs +z seiner Gier: vor = (sin, cos))
        const g = [];
        for (const l of [vor, -hinten])
            for (const q of [-quer, quer])
                g.push(this._standSicht(px + s * l + c * q, pz + c * l - s * q, mitte, false));
        let [y, steig, wank] = [NaN, 0, 0];
        if (g.every(Number.isFinite)) {
            // die Steigung längs (Zehe gegen Ferse) und quer (die Seite +x des Leibs gegen −x); die Ecken der Sohle in ihr heben sich
            // um l · sin(Steigung) und q · sin(Wank)
            steig = Math.atan2((g[0] + g[1] - g[2] - g[3]) / 2, vor + hinten);
            wank = Math.atan2((g[1] + g[3] - g[0] - g[2]) / 2, 2 * quer);
            const r = g.map(
                (h, i) => h - (i < 2 ? vor : -hinten) * Math.sin(steig) - (i % 2 ? quer : -quer) * Math.sin(wank)
            );
            y = (Math.min(...r) + Math.max(...r)) / 2;
        }
        if (!Number.isFinite(y)) y = this._standSicht(px, pz, mitte, false);
        if (!Number.isFinite(y)) y = mitte;
        const lehne = (ud._gespannPlatz && ud._gespannPlatz.lehne) || 0; // (+x neigt den Kopf nach vorn)
        const d = AnazhRealm.PLAYER_FOOT_OFFSET * (a.scale.x || 1);
        a.position.set(px + s * d * Math.sin(lehne), y + d * Math.cos(lehne), pz + c * d * Math.sin(lehne));
        a.rotation.x = ud._lehne = lehne;
        ud._fussNick = -(lehne + steig);
        ud._fussWank = wank;
        // (der Stand: der Boden unter der Mitte der Sohle — Seil und Strick greifen im Rahmen des Leibs, `_verkehrGespannSeil`)
        const st = ud._stand || (ud._stand = { x: 0, y: 0, z: 0 });
        [st.x, st.y, st.z] = [px, y, pz];
    }

    // DIE GRIFFE IN DER WELT: die Punkte der Hände am Holz (vehicle-core `traeger` je Platz `haende`, im Rahmen des Wagens) durch die
    // Matrix seines Bilds — wie die Plätze (`_verkehrGespannStellen`)
    _verkehrGespannGriffe(a, M) {
        const ud = a.userData;
        const H = (ud._gespannPlatz && ud._gespannPlatz.haende) || [];
        const Z = ud._griff || (ud._griff = []);
        Z.length = H.length;
        for (let i = 0; i < H.length; i++) (Z[i] || (Z[i] = new THREE.Vector3())).set(H[i][0], H[i][1], H[i][2]).applyMatrix4(M); // prettier-ignore
    }

    // DIE HALTUNG AM GRIFF (über der Pose des Gangs, je Pose absolut — der Gang setzt die Glieder jedes Mal aus ihrer Ruhe): die Lehne in
    // den Zug (`_lehne`, die Wurzel), der Fuß in der Steigung (`_fussNick`, beide Sprunggelenke), und jede Hand an ihrem Griff
    // (`_griff`): je Griff der Arm, dessen Schulter ihm näher ist, gestellt von `_verkehrGespannArm`. Die Beine bleiben die des Gangs;
    // ein Arm ohne Griff (die innere Hand des Trägers) schwingt im Gang.
    _verkehrGespannHaltung(a) {
        const ud = a.userData;
        const r = ud.rig;
        a.rotation.x = ud._lehne || 0;
        if (!r) return;
        if (r.legL && r.legR) for (const leg of [r.legL, r.legR]) if (leg.ankle) [leg.ankle.rotation.x, leg.ankle.rotation.z] = [leg.ankle.rotation.x + (ud._fussNick || 0), leg.ankle.rotation.z + (ud._fussWank || 0)]; // prettier-ignore
        const Z = ud._griff;
        if (!Z || !Z.length || !r.armL || !r.armR) return;
        a.updateWorldMatrix(true, true);
        const V = this._griffV || (this._griffV = [0, 1, 2, 3, 4, 5, 6].map(() => new THREE.Vector3()));
        // DER LEIB BEUGT SICH ZUM GRIFF, DEN DER ARM NICHT REICHT (das Holz am Wagen ist fest, der Boden unter dem Menschen nicht der des
        // Wagens: in der Mulde liegt das Heck tiefer vor dem Schieber, als die Ebene sagt): um die Füße (`_stand`) kippt er um den Rest
        // über der Reichweite (der Arm um 5 % gestreckt mit der Hand: 1,05 × Arm) ÷ die Höhe der Schulter, dreimal nachgeführt, höchstens 15° — der Fuß nickt dagegen
        const st = ud._stand;
        if (st) {
            const [s, c] = [Math.sin(a.rotation.y), Math.cos(a.rotation.y)];
            const d0 = AnazhRealm.PLAYER_FOOT_OFFSET * (a.scale.x || 1);
            let dTh = 0;
            for (let k = 0; k < 3; k++) {
                const [sL, sR] = [r.armL.shoulder.getWorldPosition(V[0]), r.armR.shoulder.getWorldPosition(V[1])];
                const L = sL.distanceTo(r.armL.elbow.getWorldPosition(V[2])) + V[2].distanceTo(r.armL.wrist.getWorldPosition(V[3])); // prettier-ignore
                let [ueber, vorn] = [0, 1];
                for (const z of Z) {
                    const sh = z.distanceTo(sL) <= z.distanceTo(sR) ? sL : sR;
                    const u = z.distanceTo(sh) - 1.05 * L;
                    if (u > ueber) [ueber, vorn] = [u, (z.x - sh.x) * s + (z.z - sh.z) * c >= 0 || z.y < sh.y ? 1 : -1];
                }
                if (ueber < 0.005) break;
                const hS = Math.max(0.5, (sL.y + sR.y) / 2 - st.y);
                const th = Math.max(-0.26, Math.min(0.26, dTh + (vorn * ueber) / hS)) - dTh;
                if (Math.abs(th) < 1e-4) break;
                dTh += th;
                a.rotation.x = (ud._lehne || 0) + dTh;
                a.position.set(st.x + s * d0 * Math.sin(a.rotation.x), st.y + d0 * Math.cos(a.rotation.x), st.z + c * d0 * Math.sin(a.rotation.x)); // prettier-ignore
                if (r.legL && r.legR) for (const leg of [r.legL, r.legR]) if (leg.ankle) leg.ankle.rotation.x -= th;
                a.updateWorldMatrix(true, true);
            }
            if (!dTh) a.position.set(st.x + s * d0 * Math.sin(a.rotation.x), st.y + d0 * Math.cos(a.rotation.x), st.z + c * d0 * Math.sin(a.rotation.x)); // prettier-ignore
        }
        const [pL, pR, mi] = [r.armL.shoulder.getWorldPosition(V[0]), r.armR.shoulder.getWorldPosition(V[1]), V[2]];
        mi.addVectors(pL, pR).multiplyScalar(0.5);
        // je Griff der nähere Arm (zwei Griffe: die Zuordnung mit der kleineren Summe der Wege)
        const zuL = Z.length === 1 ? Z[0].distanceTo(pL) <= Z[0].distanceTo(pR) : Z[0].distanceTo(pL) + Z[1].distanceTo(pR) <= Z[0].distanceTo(pR) + Z[1].distanceTo(pL); // prettier-ignore
        const paare =
            Z.length === 1
                ? [[zuL ? r.armL : r.armR, Z[0]]]
                : [
                      [r.armL, zuL ? Z[0] : Z[1]],
                      [r.armR, zuL ? Z[1] : Z[0]],
                  ];
        const vor = V[3].set(Math.sin(a.rotation.y), 0, Math.cos(a.rotation.y));
        for (const [arm, ziel] of paare) {
            // der Ellbogen weist nach hinten, unten und ein wenig nach außen (am Leib vorbei, nie durch ihn)
            const pol = V[4].subVectors(arm.shoulder.getWorldPosition(V[5]), mi);
            pol.y = 0;
            pol.normalize()
                .multiplyScalar(0.3)
                .add(V[6].set(0, -1, 0))
                .addScaledVector(vor, -0.8);
            this._verkehrGespannArm(arm, ziel, pol);
        }
    }

    // DER ARM ZUM GRIFF (Zwei-Gelenk-IK Schulter → Ellbogen → Handgelenk): die Längen sind die des Leibs (Oberarm und Unterarm am Rig —
    // bei Drillis & Contini 0,186 und 0,146 × Körperhöhe), der Ellbogen nach dem Kosinus-Satz in der Ebene, die `pol` aufspannt; die Hand
    // greift mit der Mitte ihrer Fläche (0,13 × Arm ≈ 0,043 × Körperhöhe vor dem Handgelenk auf der Linie des Unterarms — nachgeführt).
    // Jenseits der Reichweite streckt sich der Arm zum Griff. Gerechnet im Rahmen des Rumpfs (dem Elternteil der Schulter): die Wurzel des
    // Gusses ist quer gestaucht (0,93 : 1 : 0,93), darunter sind die Knochen starr — dort ist die Drehung eines Knochens genau, in der Welt
    // wäre sie geschert und die Hand fände ihren Griff nie.
    _verkehrGespannArm(arm, Z, pol) {
        const [S, E, W] = [arm.shoulder, arm.elbow, arm.wrist];
        const T = S.parent;
        const V = this._armV || (this._armV = [0, 1, 2, 3, 4, 5, 6, 7].map(() => new THREE.Vector3()));
        const [q, qs] = this._armQ || (this._armQ = [new THREE.Quaternion(), new THREE.Quaternion()]);
        T.updateWorldMatrix(true, false);
        const Zt = T.worldToLocal(V[0].copy(Z));
        const polT = T.worldToLocal(V[1].copy(Z).add(pol)).sub(Zt);
        const ps = S.position;
        const lage = () => {
            S.updateMatrix();
            E.updateMatrix();
            V[2].copy(E.position).applyMatrix4(S.matrix);
            V[3].copy(W.position).applyMatrix4(E.matrix).applyMatrix4(S.matrix);
        };
        lage();
        const [pe, pw] = [V[2], V[3]];
        const [a, b] = [ps.distanceTo(pe), pe.distanceTo(pw)];
        const hand = 0.13 * (a + b);
        const ziel = V[4].copy(Zt);
        for (let k = 0; k < 4; k++) {
            const d = V[5].subVectors(ziel, ps);
            const L = Math.min(a + b - 1e-4, Math.max(Math.abs(a - b) + 1e-4, d.length()));
            d.normalize();
            const cosA = (a * a + L * L - b * b) / (2 * a * L);
            const p = V[6].copy(polT).addScaledVector(d, -polT.dot(d)).normalize();
            const ell = V[7]
                .copy(ps)
                .addScaledVector(d, a * cosA)
                .addScaledVector(p, a * Math.sqrt(Math.max(0, 1 - cosA * cosA)));
            // die Schulter: der Ellbogen dorthin
            q.setFromUnitVectors(V[6].subVectors(pe, ps).normalize(), ell.sub(ps).normalize());
            S.quaternion.premultiply(q);
            lage();
            // der Ellbogen: das Handgelenk auf L vor die Schulter (die Drehung im Rumpf, in den Rahmen der Schulter zurück)
            const wz = d.multiplyScalar(L).add(ps);
            q.setFromUnitVectors(V[6].subVectors(pw, pe).normalize(), wz.sub(pe).normalize());
            qs.copy(S.quaternion).invert();
            E.quaternion.premultiply(q.premultiply(qs).multiply(S.quaternion));
            lage();
            // das Handgelenk um die Hand vor dem Griff, auf der Linie des Unterarms
            ziel.subVectors(pw, pe).normalize().multiplyScalar(-hand).add(Zt);
        }
        S.updateWorldMatrix(false, true);
    }

    // DAS SEIL UNTER ZUG UND DER STRICK (Kopf „Das Seil zeichnet der Wirt“): Seil und Strick sind lose (vehicle-core `traeger`: je Platz
    // `lose`, am Seil die `reihe`, am Strick sein `anker` an der Ecke des Wagens, die Spitze der Kufe `seilAnker`). Der Wagen trägt sie
    // nicht mehr in seinem Rahmen — am Hang, in der Mulde und auf dem Kamm stehen seine Zieher nicht in ihm (eine Mulde von 3 % je m² hob
    // die vierte Reihe am Seil 1 m über das Seil im Rahmen). Der Wirt spannt sie, wo die Leiber stehen: je Zieher der Punkt seiner
    // vorderen Hand im Rahmen des Leibs (der Stand `_stand` unter der Mitte der Sohle, die Gier des Wagens, aufrecht — dort, wo die
    // Hand in der Ebene vor ihm wäre), am Seil je Reihe die Mitte der beiden Hände des Paars, der Einzelne vorn am Brustgurt (`gurt`).
    // Ein Seil unter Zug ist gerade: von der Kufe zur ersten Reihe, von Reihe zu Reihe, vom Anker in die Hand — je Stück eine Gerade,
    // die hintere Hand 0,12 m davor auf ihr (der Abstand der Hände am Seil, vehicle-core `haende`). Ein Platz ohne Leib (der Fahrer
    // neben dem Gespann, das Gespann vor dem Fahrer) steht, wie er stünde (`_verkehrGespannStand`). → H.griffe: je Platz die Hände
    // (Welt); H.seilBild das Bild (`_verkehrGespannSeilBild`)
    _verkehrGespannSeil(H, tr, M, leibJe) {
        const m = M.elements;
        const [h, hq] = [Math.hypot(m[0], m[2]) || 1, Math.hypot(m[8], m[10]) || 1];
        const ax = H.seilAchse || (H.seilAchse = [0, 0, 0, 0]);
        [ax[0], ax[1], ax[2], ax[3]] = [m[0] / h, m[2] / h, m[8] / hq, m[10] / hq];
        const griffe = H.griffe || (H.griffe = new Map());
        const V = H.seilV || (H.seilV = []);
        let nv = 0;
        const vek = () => V[nv] || (V[nv] = new THREE.Vector3());
        const neu = () => (vek(), V[nv++]);
        // ein Punkt q (Rahmen des Wagens) im Rahmen des Leibs am Platz P
        const leibPunkt = (P, st, q, aus) =>
            aus.set(st.x + ax[0] * (q[0] - P.x) + ax[2] * (q[2] - P.z), st.y + q[1], st.z + ax[1] * (q[0] - P.x) + ax[3] * (q[2] - P.z)); // prettier-ignore
        const standVon = (P) => {
            const a = leibJe.get(P.i);
            return a && a.userData._stand ? a.userData._stand : this._verkehrGespannStand(H, P, M);
        };
        const haende = (i, n) => {
            let Z = griffe.get(i);
            if (!Z) griffe.set(i, (Z = []));
            for (let k = Z.length; k < n; k++) Z.push(new THREE.Vector3());
            Z.length = n;
            return Z;
        };
        const LH = 0.12;
        const segs = H.seilSegs || (H.seilSegs = []);
        segs.length = 0;
        // die Reihen am Seil (einmal je Satz)
        if (H.reihenVon !== tr) {
            H.reihenVon = tr;
            const am = tr.plaetze.filter((q) => q.lose === "seil");
            H.reihen = [...new Set(am.map((q) => q.reihe))]
                .sort((a, b) => a - b)
                .map((r) => am.filter((q) => q.reihe === r));
        }
        if (tr.seilAnker && H.reihen.length) {
            let vor = neu().set(tr.seilAnker[0], tr.seilAnker[1], tr.seilAnker[2]).applyMatrix4(M);
            for (const reihe of H.reihen) {
                const F = neu().set(0, 0, 0);
                const t = neu();
                const gurt = reihe.length === 1 && reihe[0].gurt;
                for (const P of reihe) F.add(leibPunkt(P, standVon(P), gurt ? P.gurt : P.haende[0], t));
                F.multiplyScalar(1 / reihe.length);
                const d = neu().subVectors(F, vor);
                const L = d.length() || 1;
                d.multiplyScalar(1 / L);
                for (const P of reihe) {
                    const Z = haende(P.i, P.haende.length);
                    if (gurt) for (let k = 0; k < Z.length; k++) leibPunkt(P, standVon(P), P.haende[k], Z[k]);
                    else {
                        Z[0].copy(F);
                        for (let k = 1; k < Z.length; k++) Z[k].copy(F).addScaledVector(d, -Math.min(LH * k, L / 2));
                    }
                }
                segs.push(vor, F, 0.012);
                vor = F;
            }
        }
        for (const P of tr.plaetze) {
            if (P.lose !== "strick") continue;
            const A = neu().set(P.anker[0], P.anker[1], P.anker[2]).applyMatrix4(M);
            const Z = haende(P.i, P.haende.length);
            leibPunkt(P, standVon(P), P.haende[0], Z[0]);
            const d = neu().subVectors(Z[0], A);
            const L = d.length() || 1;
            for (let k = 1; k < Z.length; k++) Z[k].copy(Z[0]).addScaledVector(d, -Math.min(LH * k, L / 2) / L);
            segs.push(A, Z[0], 0.008);
        }
        this._verkehrGespannSeilBild(H, segs);
    }
    // DAS LOSE SEIL TRITT ZURÜCK (vehicle-core `seilLose`, Folge des Kopfs „Das Seil zeichnet der Wirt“): EINE Quelle des Seils — solange
    // das Gespann des Wagens (`seilG`) oder sein ziehender Fahrer allein (`seilF`) das Seil spannt, steht das lose Seil des Wagens nicht
    // (`_archBlattMatrix` nullt seine Matrix; der Wechsel setzt die Blätter des Eintrags neu, `_archInstanceUpdate`)
    _verkehrSeilGespannt(W, wer, an) {
        W[wer] = an;
        const e = W.entry;
        const soll = !!(W.seilG || W.seilF);
        if (!e || !!e._seilGespannt === soll) return;
        e._seilGespannt = soll;
        if (e.instanced) this._archInstanceUpdate(e);
    }
    // DER STAND EINES PLATZES OHNE LEIB (`_verkehrGespannSeil`): ein Stellvertreter, gestellt wie der Leib (`_verkehrGespannStellen`:
    // lotrecht unter dem Platz auf der Höhe der Hände, `_verkehrGespannFuss`) → sein Stand
    _verkehrGespannStand(H, P, M) {
        const D = H.stellvertreter || (H.stellvertreter = new Map());
        let a = D.get(P.i);
        if (!a) {
            a = new THREE.Object3D();
            a.rotation.order = "YXZ";
            a.userData._gespannPlatz = P;
            D.set(P.i, a);
        }
        const m = M.elements;
        const h = Math.hypot(m[0], m[2]) || 1;
        const v = this._verkehrGespannStandV || (this._verkehrGespannStandV = new THREE.Vector3());
        const hY = P.haende && P.haende.length ? P.haende.reduce((s, q) => s + q[1], 0) / P.haende.length : 0;
        v.set(P.x, hY, P.z).applyMatrix4(M);
        a.position.set(v.x, v.y, v.z);
        a.rotation.set(0, Math.atan2(m[0] / h, m[2] / h), 0);
        v.set(P.x, 0, P.z).applyMatrix4(M);
        this._verkehrGespannFuss(a, v.y);
        return a.userData._stand;
    }
    // die Hände am Seil (`_verkehrGespannSeil`) als Griffe des Leibs (`_griff`, `_verkehrGespannHaltung`)
    _verkehrGespannLoseGriffe(a, Z) {
        if (!Z) return;
        const G = a.userData._griff || (a.userData._griff = []);
        G.length = Z.length;
        for (let k = 0; k < Z.length; k++) (G[k] || (G[k] = new THREE.Vector3())).copy(Z[k]);
    }
    // DAS BILD VON SEIL UND STRICK: je gerades Stück ein Zylinder (die geteilte Gestalt, der Toon-Stoff des dunklen Holzes wie das
    // Seil des Wagens, vehicle-core `holzDunkel`), in der Welt gestellt (die Matrix je Stück; kein Wurf — ein Seil von 2 cm wirft
    // keinen Schatten, den das Auge auf 10 m liest). `segs`: [A, B, r, …]
    _verkehrGespannSeilBild(H, segs) {
        let B = H.seilBild;
        if (!B) {
            if (!this.state.scene) return;
            B = H.seilBild = new THREE.Group();
            B.name = "gespann-seil";
            B.matrixAutoUpdate = false;
            this.state.scene.add(B);
        }
        const geo = this._seilGestalt || (this._seilGestalt = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true));
        const mat = this._seilStoff || (this._seilStoff = this._buildToonNodeMaterial({ color: 0x3d2b1c }));
        const [d, q, sk] =
            this._seilV || (this._seilV = [new THREE.Vector3(), new THREE.Quaternion(), new THREE.Vector3()]);
        const Y = this._seilY || (this._seilY = new THREE.Vector3(0, 1, 0));
        let k = 0;
        for (let i = 0; i + 2 < segs.length; i += 3) {
            const [A, E, r] = [segs[i], segs[i + 1], segs[i + 2]];
            let c = B.children[k++];
            if (!c) {
                c = new THREE.Mesh(geo, mat);
                c.matrixAutoUpdate = false;
                c.castShadow = c.receiveShadow = false;
                c.userData.gespannSeil = true;
                B.add(c);
            }
            d.subVectors(E, A);
            const L = d.length();
            c.visible = L > 1e-4;
            if (!c.visible) continue;
            q.setFromUnitVectors(Y, d.multiplyScalar(1 / L));
            d.addVectors(A, E).multiplyScalar(0.5);
            c.matrix.compose(d, q, sk.set(r, L, r));
            c.matrixWorld.copy(c.matrix);
        }
        for (; k < B.children.length; k++) B.children[k].visible = false;
    }
    // DIE TRACHT DES PLATZES (Kopf „Das Seil zeichnet der Wirt“, 2): trägt der Ort nur EINE Gestalt am Zug, trägt jeder Platz die Farben
    // seiner Tracht aus seinem Samen — in der Tracht von Ort und Zeit (`_bewohnerTracht`: die Farben des Plans `kleidung.farben` nach
    // ihrem Anteil, der Schuh im Leder der Tracht, das Bein nie in der Farbe des Oberteils), als Palette in der Ton-Tafel wie jeder
    // Bewohner (`_bewohnerGenome`: `__ton` [seine Zeile, die der Gestalt]); der Schnitt bleibt der der Gestalt (ihr Guss). Die Zeile
    // geht mit dem Gespann (`_verkehrGespannFort`).
    _verkehrGespannTracht(a, S, Gs, samen) {
        const kc = window.__koerperCore;
        const T = S && S.plan && S.plan.kleidung;
        const SC = globalThis.__samenCore;
        if (!kc || typeof kc.menschPalette !== "function" || !kc.CLOTH_COLORS || !T || !Gs || !Gs.tonZeile || !SC)
            return;
        const tuch = Object.keys(kc.CLOTH_COLORS);
        const w = SC.mulberry32(SC.samenHash(samen));
        const wurf = () => tuch[Math.min(tuch.length - 1, Math.floor(w() * tuch.length))];
        const d = this._bewohnerTracht({ topColor: wurf(), bottomColor: wurf(), shoeColor: wurf(), gender: Gs.dK.gender }, T, tuch, { x: S.ox, z: S.oz }); // prettier-ignore
        const farben = { topColor: d.topColor, bottomColor: d.bottomColor, shoeColor: d.shoeColor };
        if (Gs.dK.ueber && d.ueberColor) farben.ueberColor = d.ueberColor;
        const z = this._tonZeile(kc.menschPalette(Object.assign({}, Gs.dK, farben), Gs.f.skin, Gs.f.hair, samen));
        if (!z) return;
        a.userData._tonEigen = z;
        a.traverse((n) => {
            if (n.isMesh) n.userData.__ton = [z, Gs.tonZeile];
        });
    }

    // DER FAHRER ZIEHT SELBST (vehicle-core `traeger.fahrer`: am Handkarren, an der Schleife, am Daihachiguruma und Teguruma — wo kein
    // Fahrgast reist): der Bewohner am Steuer sitzt nicht auf der Ladung, er steht an seinem Platz (der erste Zieher) wie jeder Träger —
    // gestellt durch die Matrix seines Wagens (`_archEntryWorldMatrix`, ungefedert), sein Stand `_verkehrGespannFuss`, sein Gang aus dem
    // EINEN Gang-Takt im Tempo des Wagens, seine Hände am Griff (`_verkehrGespannHaltung`). Gezeichnet, wo der Wagen gezeichnet ist (wie am
    // Steuer, `_verkehrSitz`). → stellt er? (false: der Wagen trägt keinen ziehenden Fahrer — er sitzt)
    _verkehrGespannFahrer(W, p) {
        const e = W.entry;
        if (W.fahrerVon !== e) {
            W.fahrerVon = e;
            const fzg = this._fahrzeugGesetzFor(e);
            const tr = fzg && fzg.drive && fzg.drive.traeger;
            W.fahrerZug = tr && tr.fahrer != null ? tr.plaetze[tr.fahrer] : null;
            W.fahrerTr = W.fahrerZug && W.fahrerZug.lose ? tr : null;
        }
        const P = W.fahrerZug;
        if (!P) return false;
        const g = W.b.leib;
        const sicht = this._archTraegt(e) && this._bewohnerLeibAn(W.b._feldLageVon.S, W.b);
        if (sicht !== g.visible) g.visible = sicht;
        if (!sicht) {
            this._bewohnerLeibAb(W.b);
            if (W.fahrerSeil && W.fahrerSeil.seilBild) W.fahrerSeil.seilBild.visible = false;
            if (W.fahrerTr) this._verkehrSeilGespannt(W, "seilF", false);
            g.position.set(e.position.x, e.position.y, e.position.z);
            W.sitzt = false;
            return true;
        }
        const M = W.fahrerM || (W.fahrerM = new THREE.Matrix4());
        this._archEntryWorldMatrix(e, M, true);
        const m = M.elements;
        const h = Math.hypot(m[0], m[2]) || 1;
        const v = this._verkehrGespannV || (this._verkehrGespannV = new THREE.Vector3());
        // (lotrecht unter seinem Platz auf der Höhe seiner Hände, wie jeder Träger — `_verkehrGespannStellen`)
        const hY = P.haende && P.haende.length ? P.haende.reduce((s, q) => s + q[1], 0) / P.haende.length : 0;
        v.set(P.x, hY, P.z).applyMatrix4(M);
        g.userData._gespannPlatz = P;
        g.position.set(v.x, v.y, v.z);
        g.rotation.set(0, Math.atan2(m[0] / h, m[2] / h), 0);
        v.set(P.x, 0, P.z).applyMatrix4(M);
        this._verkehrGespannFuss(g, v.y);
        this._verkehrGespannGriffe(g, M);
        // SEIN SEIL (der Erste am Seil oder Strick): das Gespann spannt es, wo es steht (`_verkehrGespannStellen`), sonst er allein
        if (W.fahrerTr) {
            const G = W.gespannBild;
            const U = G && G.userData.fertig && G.userData.tr ? G.userData : null;
            let Z = U && U.griffe ? U.griffe.get(P.i) : null;
            const H = W.fahrerSeil || (W.fahrerSeil = {});
            if (!Z) {
                const leib = H.leibJe || (H.leibJe = new Map());
                leib.set(P.i, g);
                this._verkehrGespannSeil(H, W.fahrerTr, M, leib);
                Z = H.griffe.get(P.i);
            }
            if (H.seilBild && H.seilBild.visible !== !U) H.seilBild.visible = !U;
            this._verkehrSeilGespannt(W, "seilF", !U);
            this._verkehrGespannLoseGriffe(g, Z);
        }
        this._gelenkStufe(g, p, e.position);
        const uhr = this.state.creatureAnimationTime;
        const dt = Number.isFinite(W.fahrerUhr) ? Math.min(0.25, Math.max(0, uhr - W.fahrerUhr)) : 0;
        W.fahrerUhr = uhr;
        const H = W.fahrerHalter || (W.fahrerHalter = {});
        const vW = Math.abs((e._fahr && e._fahr.speed) || 0);
        const laeuft = vW > AnazhRealm.VERKEHR_GESPANN.laeuftMs;
        const gang = this._gaitTick(g, H, laeuft ? vW : 0, dt, null);
        this._animateHuman(g, uhr, H.walkPhase || 0, laeuft, false, null, gang);
        this._verkehrGespannHaltung(g);
        this._leibMatrix(g);
        W.sitzt = false;
        return true;
    }

    // DIE MENSCHEN AM ZUG AUS DER SIEDLUNG: je Platz eine Gestalt der Siedlung `S` (`_bewohnerGestalten` — der Leib und die Tracht
    // ihres Plans: die Kleidung der Kultur und der Zeit des Orts, `S.plan.kleidung`), erwachsen (16–55 Jahre) und, wo die Siedlung
    // ihn trägt, ein Mann (die Läufer, Träger und Zieher der Quellen); der Same des Wagens wählt reihum. Ihre Vorlagen bestellt der
    // Bewohner-Weg (`_bewohnerVorlagen`): liegen sie noch nicht im Memo, baut ein späteres Bild (null — nie ein Guss im Haupt-Faden,
    // Lehre 14). Ohne Gestalten (keine Siedlung, keine Bewohner) false: der Wagen fährt ohne Träger. → [Gestalt je Platz] | null | false
    _verkehrGespannMenschen(S, gs, e) {
        if (!S || !Array.isArray(S.gestalten)) return S && S.gestalten === null ? false : null;
        if (!S.gestalten.length) return false;
        if (S.koerperNeu) return null; // (das neue Körper-Buch backt seine Vorlagen noch, `_bewohnerKoerperNeu`)
        const memo = AnazhRealm._tierOfenMemo;
        const reif = S.gestalten.filter((G) => G.gen && G.gen.jahre >= 16 && G.gen.jahre <= 55);
        const mann = reif.filter((G) => G.gen.sex >= 0.5);
        const wahl = mann.length ? mann : reif.length ? reif : S.gestalten;
        const ab = (e.seed >>> 0) % wahl.length;
        const aus = gs.plaetze.map((_, i) => wahl[(ab + i) % wahl.length]);
        for (const G of aus) if (!memo || !G.keys.every((k) => memo.has(k))) return null;
        return aus;
    }

    // EIN MENSCH AM ZUG: der EINE Mensch-Bau unter den Dials seiner Gestalt (`_buildHumanGroup`, wie der Leib des Bewohners
    // `_bewohnerLeibAn`: die Übergabe des Spielers ruht — der Sentinel des Mitspielers), seine Haltung jenseits der Stufen-Grenze fest
    // (`haltungFest`), die Wurzel im Szenen-Gang in Ruhe (`_ruhendeWurzel`). null = fail-closed (laut).
    _verkehrGespannMenschLeib(G) {
        const alt = this._activePeerUebergabe;
        this._activePeerUebergabe = {};
        let k = null;
        try {
            k = this._buildHumanGroup(G.ov);
        } finally {
            this._activePeerUebergabe = alt;
        }
        const gl = k && k.userData._gelenk;
        if (!k || !k.userData.rig || !gl) {
            if (k) this._disposeSoulGroup(k);
            this._bruchMelden("GESPANN: der Mensch-Bau lieferte keinen Leib für den Träger");
            return null;
        }
        gl.haltungFest = true;
        this._gelenkStufe(k, 0);
        k.updateMatrixWorld = AnazhRealm._ruhendeWurzel;
        return k;
    }

    // DER GANG DER MENSCHEN AM ZUG nach der Leiter des Menschen (`_creatureAnimDiv`, EIN Takt je Wagen: seine Träger gehen beieinander):
    // je Leib der EINE Gang-Takt (`_gaitTick` an seinem Halter — das Tempo ist das des Wagens: fährt er, geht der Mensch mit ihm; der
    // Läufer der Rikscha trabt, wo die Fahrt es verlangt) und die Pose des Menschen (`_animateHuman`), darüber seine Haltung am Griff
    // (`_verkehrGespannHaltung`). Außer Blick und außer dem Nah-Ring ruht er. → wurde gestellt?
    _verkehrGespannMenschGang(G, auge, dt, v, laeuft) {
        const U = G.userData;
        const [a0, K] = [G.children[0], U.kugel];
        const d = Math.hypot(K.x - auge.x, K.z - auge.z);
        const sieht =
            this._blaseDrin(K.x, K.z, U.r, auge) || this._verkehrImBlick(K, U.r + AnazhRealm.VERKEHR_GESPANN.saumM);
        U.animDt = (U.animDt || 0) + (dt > 0 ? dt : 0);
        const h0 = a0.userData._halter;
        const beinL = U.beinL || (U.beinL = this._gaitBeinMass(a0.userData.rig).L);
        const om = h0._gait ? h0._gait.omega : 0;
        const div = sieht && U.animDt > 0 ? this._creatureAnimDiv(d, this._gelenkAb(a0), om, U.animDt, laeuft, 0, v, beinL) : 0; // prettier-ignore
        if (div === 0 || (U.takt = (U.takt + 1) % div) !== 0) return false;
        const dtA = Math.min(0.25, U.animDt);
        U.animDt = 0;
        const t = this.state.creatureAnimationTime;
        for (const a of G.children) {
            const h = a.userData._halter;
            const gang = this._gaitTick(a, h, laeuft ? v : 0, dtA, null);
            this._animateHuman(a, t, h.walkPhase || 0, laeuft, false, null, gang);
            this._verkehrGespannHaltung(a); // (die Lehne, der Fuß, die Hände am Griff)
        }
        return true;
    }

    // DAS GESPANN GEHT (mit seinem Wagen, `_verkehrFort`, oder vor dem Gespann eines neuen Eintrags): aus der Szene, der EINE
    // Entsorgungs-Weg der Leiber (`_disposeSoulGroup`: die geteilte Geometrie der Vorlage bleibt, jeder Leib gibt seine Vorlagen
    // zurück — die letzte Rückgabe macht sie räumbar). → null
    _verkehrGespannFort(W) {
        const G = W.gespannBild;
        if (G) {
            if (this.state.scene) this.state.scene.remove(G);
            if (G.userData.seilBild && this.state.scene) this.state.scene.remove(G.userData.seilBild);
            for (const a of G.children) if (a.userData._tonEigen) this._tonZeileFrei(a.userData._tonEigen); // (die Tracht des Platzes)
            this._disposeSoulGroup(G);
        }
        if (W.fahrerSeil && W.fahrerSeil.seilBild && this.state.scene) this.state.scene.remove(W.fahrerSeil.seilBild);
        const e0 = (G && G.userData.entry) || W.entry;
        if (e0 && e0._seilGespannt) this._verkehrSeilGespannt({ entry: e0 }, "seilG", false);
        [W.seilG, W.seilF] = [false, false];
        W.fahrerSeil = null;
        W.gespannBild = null;
        return null;
    }

    // LIEGT (x, z) IN DER SPUR EINES WAGENS? Näher als ein halber Wagen samt Kapsel, seinem Ausscheren in der Kurve (das fünfte
    // Feld des Stücks) und `rand` an einer Spur, einem Abbieger, der Bahn, dem Ring, einem Platz oder Park-Bogen einer Wende (das Raster der Spuren,
    // `VK.spurRaster`) — DIE FAHRBAHN, das EINE Gesetz, nach dem Fuß und Wagen die Straße teilen. Leser: der Stand der Bewohner
    // (`_bewohnerStandPruefen`, `spurRandM` Raum), und mit `rand` 0 jeder Ort, den ein Gehender wählt — der Punkt seines Wegs
    // (`_bewohnerStrecke`), der Punkt um einen Stehenden (`_bewohnerUm`), der Platz, auf den er tritt (`_bewohnerPlatz`), der
    // Schritt, mit dem er ausweicht (`_bewohnerAusweichen`).
    _verkehrAufSpur(S, x, z, rand = AnazhRealm.VERKEHR.spurRandM) {
        const VK = S.verkehr;
        const M = AnazhRealm.BEWOHNER.rasterM;
        const l = VK && VK.spurRaster && VK.spurRaster.get(Math.floor(x / M) * 2097152 + Math.floor(z / M));
        if (!l) return false;
        const r0 = globalThis.__fachwerkCore.VERKEHR_GESETZ.halbM + AnazhRealm.PLAYER_WALL_RADIUS + rand;
        for (let i = 0; i < l.length; i += 5) {
            const [ax, az, bx, bz, r] = [l[i], l[i + 1], l[i + 2], l[i + 3], r0 + l[i + 4]];
            const [dx, dz] = [bx - ax, bz - az];
            const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
            if ((x - ax - dx * t) ** 2 + (z - az - dz * t) ** 2 < r * r) return true;
        }
        return false;
    }

    // QUERT DAS BEIN a → b DIE FAHRBAHN, STATT LÄNGS IHR ZU GEHEN? Die Kapsel liegt auf ihm höchstens `querBreiten` Breiten der
    // Fahrbahn (zwei Spuren samt halbem Wagen und Kapsel) in der Bahn eines Wagens (`_verkehrAufSpur` ohne Rand, je halben Meter):
    // gerade hinüber oder schräg bis 30°. Leser: der Weg der Bewohner (`_bewohnerStrecke`).
    _verkehrQuert(S, a, b) {
        const VG = globalThis.__fachwerkCore.VERKEHR_GESETZ;
        const L = Math.hypot(b.x - a.x, b.z - a.z);
        const n = Math.max(1, Math.ceil(L / 0.5));
        const max = AnazhRealm.VERKEHR.querBreiten * 2 * (VG.spurM + VG.halbM + AnazhRealm.PLAYER_WALL_RADIUS);
        let drin = 0;
        for (let k = 0; k <= n; k++) {
            const t = k / n;
            if (this._verkehrAufSpur(S, a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t, 0) && (drin += L / n) > max)
                return false;
        }
        return true;
    }

    // DIE METER EINES WEGS AUF DER FAHRBAHN (von `von` über die Punkte `pts`, je halben Meter `_verkehrAufSpur` ohne Rand). Leser:
    // die Seite des Gehwegs (`_bewohnerStrecke`: die Seite, die weniger über die Fahrbahn führt) und der Stand diesseits seiner
    // Tür (`_bewohnerStandPruefen`).
    // `genug`: der Leser will nur wissen, ob mehr als so viele Meter auf ihr liegen — sie endet am ersten, der es zeigt (der Stand
    // diesseits seiner Tür fragt `0`: an der Stadt fragte jede Suche eines Stands je Punkt den ganzen Weg ab, 250 146 Wege und
    // 8,38 Mio. `_verkehrAufSpur` in EINER Prüfung der Stände, 3,55 s Null-Renderer).
    _verkehrFahrbahnM(S, von, pts, genug = Infinity) {
        let m = 0;
        for (let i = 0, a = von; i < pts.length; a = pts[i++]) {
            const b = pts[i];
            const L = Math.hypot(b.x - a.x, b.z - a.z);
            const n = Math.max(1, Math.ceil(L / 0.5));
            for (let k = 1; k <= n; k++)
                if (
                    this._verkehrAufSpur(S, a.x + ((b.x - a.x) * k) / n, a.z + ((b.z - a.z) * k) / n, 0) &&
                    (m += L / n) > genug
                )
                    return m;
        }
        return m;
    }

    // DER VORRANG DER FAHRBAHN: beansprucht ein Wagen der Stadt (er fährt) die Querung des Bewohners b? Sie liegt vor seinem Bug,
    // in seiner Bahn, und er ist dort, bevor b hinüber ist (unten) — außer b hält selbst einen Wagen (`W.wer`, `_verkehrFolge`): dann
    // geht b zuerst. Wer steht, beansprucht nichts: vor dem
    // wartenden Wagen geht man hinüber. Bis hier beanspruchte auch der stehende Wagen den Punkt — der Gehende am Rand wartete auf
    // ihn, er auf einen anderen, und der Halter der Kreuzung auf den Gehenden (stadt-voll 10 Uhr, 250 s, 18 Wagen dahinter); davor
    // hielt der Halter einer Enge für den, der in der Kurve am Rand auf ihn wartete. DIE LÜCKE IM STROM: wer schon `vorrangWarteS`
    // vor Leibern steht, beansprucht seine Bahn (`vorrangM`) auch stehend — wer in ihr geht, geht zu Ende, wer an den Rand kommt,
    // wartet. Bis w13-verkehr-heil querte der Markt um 10 Uhr ohne Ende vor dem Halter der Kreuzung (stadt-voll, Minute 5–9 nach
    // dem Sprung: Reihen von 5–7 Wagen dahinter, je 27–29 m in der Minute). Leser: der Gang der Bewohner (`_bewohnerGehen`).
    // DER VORRANG LIEST DIE BAHN, DIE ER FÄHRT (heim2-w20-wald-kosten): beansprucht ist, was in seiner Bahn liegt — das Band um
    // seine Linie voraus (`W.F`: halber Wagen, Kapsel, `seitM` und sein Ausscheren `rund`), dasselbe Band, in dem er vor einem
    // Leib hält (`_verkehrFolge`) —, nie ein Strahl längs seiner Nase; wer einen Ort hält (`hat`), beansprucht seine Bahn durch
    // ihn bis zu seinem Ende (der Ort gehört ihm, bis er hinaus ist). Wer selbst einen Wagen hält, geht zu Ende — ihm gilt kein
    // Vorrang. Bis hier fragte der Strahl geradeaus: in der Kurve der Kreuzung am Markt (stadt-voll 10 Uhr) lag die Bahn des
    // Halters neben ihm, und die Querenden traten hinein — 28 % der Zeit hielt ein Leib den Halter der Kreuzung (jetzt 21–23 %).
    // DIE QUERUNG IST EINE RAUM-ZEIT-RESERVIERUNG (w27-verkehr-leib; Dresner & Stone: wer den geteilten Raum betritt, hat seine
    // Durchfahrt bis hinter ihn): wer mit dem Tempo (vx, vz) von (x, z) auf die Fahrbahn oder in die Bahn eines Wagens träte, prüft
    // seine GANZE Querung — jede Bahn, die er binnen einer Breite der Fahrbahn kreuzt, mit der Zeit, in der er sie belegt
    // (`_verkehrQuerung`): ein Wagen beansprucht sie, wenn er an seinem Ort ist, bevor er sie verlassen hat (samt `querRandS`), und
    // nicht schon vorbei, wenn er hineintritt; ohne Zeit, was ein Halter durch seinen Ort fährt und die Lücke im Strom. Wer schon
    // auf der Fahrbahn oder in einer beanspruchten Bahn ist, hält seine Reservierung und geht zu Ende — der Wagen wartet die Dauer
    // seiner Querung (`_verkehrFolge`) —, nie in die Bahn eines anderen, die der beansprucht: an ihrem Rand wartet er (tages-gesetz 4,
    // unten). Bis w27-verkehr-leib fragte er nur den nächsten Schritt (0,1 s) gegen die Bahn eines Wagens
    // binnen `lueckeS` (höchstens `vorrangM`): wer die erste Spur betrat, stand in ihr vor dem Wagen der zweiten, und der Wagen der
    // ersten hielt vor ihm (stadt-voll 10 Uhr: Halte vor Querenden ~250 Wagen-Sekunden je Stunde). Liefert true (er wartet am Rand),
    // das Tempo, mit dem er eine Bahn quer räumt (unten), oder false.
    _verkehrVorrang(S, x, z, vx, vz, b) {
        const V = AnazhRealm.VERKEHR;
        const R = AnazhRealm.PLAYER_WALL_RADIUS;
        const VG = globalThis.__fachwerkCore.VERKEHR_GESETZ;
        const sp = Math.hypot(vx, vz);
        const [nx, nz] = [x + (vx / sp) * V.querSchrittM, z + (vz / sp) * V.querSchrittM];
        // der billige Filter zuerst (Lehre 25): wer nicht an die Fahrbahn tritt, fragt keinen Wagen; wer von außen auf sie tritt,
        // fragt seine ganze Querung, wer auf ihr geht, jede Bahn, in die er tritt (die Kreuzung: Fahrbahn von Rand zu Rand)
        if (!(sp > 0) || !this._verkehrAufSpur(S, nx, nz)) return false;
        let [traf, tritt, raeum] = [false, !this._verkehrAufSpur(S, x, z, 0) && this._verkehrAufSpur(S, nx, nz, 0), null]; // prettier-ignore
        for (const W of S.verkehr.wagen) {
            const e = W.entry;
            const F = W.F;
            if (W.zustand !== "faehrt" || !e || !e._fahr || !F) continue;
            const v = Math.max(0, e._fahr.vlong);
            // ohne Zeit beansprucht: die Lücke im Strom (`vorrangM`, wer schon `vorrangWarteS` vor Leibern steht) und die Bahn durch
            // den Ort, den er hält
            let bahn = 0;
            if (W.leibS >= V.vorrangWarteS) bahn = V.vorrangM;
            for (const y of W.zonen) if (y.hat && !y.weg) bahn = Math.max(bahn, y.aus - F.s - W.hl);
            const r0 = W.hw + R + V.seitM;
            // so weit fährt er, während einer eine Breite der Fahrbahn samt seiner Bahn quert
            const H = Math.min(V.folgeM, Math.max(bahn, (v * (2 * r0 + VG.breiteM)) / sp + v * V.querRandS));
            if (!(H > 0) || (x - e.position.x) ** 2 + (z - e.position.z) ** 2 > (W.hl + H + r0 + VG.breiteM + 1) ** 2)
                continue;
            // sein Ort an der Linie voraus (der Fußpunkt, `_verkehrFolge`): quer (rechts +) und längs, je Stück der Linie
            let [bq, bi, bs, bQ, bt] = [Infinity, -1, 0, 0, 0];
            for (let i = F.i; i + 1 < F.pts.length && F.bogen[i] <= F.s + W.hl + H; i++) {
                const [a, c] = [F.pts[i], F.pts[i + 1]];
                const [dx, dz] = [c.x - a.x, c.z - a.z];
                const l = Math.hypot(dx, dz) || 1;
                const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (l * l)));
                const q2 = (x - a.x - dx * t) ** 2 + (z - a.z - dz * t) ** 2;
                if (q2 < bq)
                    [bq, bi, bs, bQ, bt] = [q2, i, F.bogen[i] + t * l, ((x - a.x) * -dz + (z - a.z) * dx) / l, t];
            }
            const d = bs - F.s - W.hl - R;
            if (bi < 0 || d < -R) continue;
            const [a, c] = [F.pts[bi], F.pts[bi + 1]];
            const l = Math.hypot(c.x - a.x, c.z - a.z) || 1;
            const B = r0 + AnazhRealm._verkehrRundAm(F, bi, bt);
            const u = (vx * -(c.z - a.z) + vz * (c.x - a.x)) / l;
            // wer längs in die Bahn tritt (quer langsamer als `querMs`), belegt sie, solange er in ihr ginge
            const Q =
                AnazhRealm._verkehrQuerung(bQ, u, B) ||
                (Math.abs(bQ + (u / sp) * V.querSchrittM) <= B ? [0, Infinity] : null);
            if (!Q || Math.abs(bQ) > B + VG.breiteM) continue;
            // der Wagen, der vor ihm hält (`W.wer`), beansprucht seine Bahn gegen ihn: wer aus ihr trat, tritt nicht wieder hinein
            const belegt =
                W.wer === b ||
                Math.max(0, d) <= bahn ||
                (v * (Q[1] + V.querRandS) > d && d + 2 * (W.hl + R) > v * Q[0]);
            if (!belegt) continue;
            if (Math.abs(bQ) <= B) {
                // er steht schon in der Bahn, die einer beansprucht: verlässt er sie in der Dauer einer Querung, geht er hinüber —
                // nie in die Bahn eines anderen, die der beansprucht (unten); sonst RÄUMT ER SIE QUER (er gibt sie frei), nie längs
                if (d > 0 && Q[1] > (2 * B) / sp + V.querRandS) raeum = { q: bQ, B, nx: -(c.z - a.z) / l, nz: (c.x - a.x) / l }; // prettier-ignore
                continue;
            }
            traf = true;
            tritt = tritt || Q[0] * sp <= V.querSchrittM;
        }
        // DER LEIB GIBT DIE BAHN FREI (w27-verkehr-leib): wer vor dem Bug in ihr steht oder längs geht, tritt mit seinem Tempo quer
        // aus ihr an den Rand neben der Fahrbahn (dort fährt kein Wagen) — auf seiner Seite, nie über die Linie —, wo keine Wand
        // den Schritt schneidet und auf ihm kein Leib näher als zwei Kapseln steht; und wartet dort, bis die Bahn frei ist (oben).
        // Trägt seine Seite nicht, geht er seinen Weg — nie in eine Bahn, die ein anderer beansprucht (unten) —, und der Wagen umfährt
        // ihn (`_verkehrFolge`). Bis hier ging er, wohin sein Weg
        // und sein Ausweichen ihn führten: an der Kreuzung am Markt tänzelten #7:58:0 und #7:54:4 längs der Bahn ihres Halters
        // (stadt-voll 10 Uhr, 22–49 s, die Kreuzung stand, „fahrend je Minute“ 0 m)
        if (raeum) {
            const K = 2 * R + 0.01;
            const s = Math.sign(raeum.q) || 1;
            const w = raeum.B - s * raeum.q + V.querSchrittM; // so weit bis jenseits der Bahn
            const [ux, uz] = [raeum.nx * s, raeum.nz * s];
            const [p, m] = [1, 0.5].map((f) => ({ x: x + ux * w * f, z: z + uz * w * f }));
            const frei =
                !this._verkehrAufSpur(S, p.x, p.z, 0) &&
                !this._bewohnerWand({ x, z }, p) &&
                this._bewohnerNaechster(S, b, p.x, p.z) >= K &&
                this._bewohnerNaechster(S, b, m.x, m.z) >= K;
            if (frei) return { vx: ux * sp, vz: uz * sp };
        }
        // DIE BAHN DES ANDEREN (tages-gesetz 4): wer in der Bahn des einen steht oder sie nicht räumen kann, betritt nie die Bahn,
        // die ein anderer beansprucht — er wartet an ihrem Rand: der Wagen der Bahn, in der er steht, fährt nie schneller, als er vor
        // ihm noch hielte (`_verkehrFolge`, `querHaltM`), der andere sieht ihn erst in seiner Bahn. Bis hier hob die eine Bahn das
        // Warten vor der anderen auf, und wer die seine nicht räumen konnte, ging seinen Weg: stadt-voll 10 Uhr ging das Kind
        // 7:288:5 längs in der Bahn eines Wagens, trat 3 m vor dem Bug des Wagens 7 (8,2 m/s) in dessen Bahn und stand dort — der
        // Wagen bremste bis 4,4 m/s, „berührt Bewohner 11×“
        return traf && tritt;
    }

    // DER WAGEN STEHT AUF SEINEM PLATZ: das Werk des Gesetzes (`fahrzeug_<typ>`, ausGesetz, präzise — die Wende ist sein Platz),
    // sein Fahr-Zustand auf der Ebene seiner Räder (vehicle-core fahrZustand · fahrStand), seine Lage, sein Bild.
    // DER WAGEN LIEST DIE EPOCHE SEINES ORTS (Koordinator 5.12.): was auf dem Platz der Gattung `W.typ` steht, sagt vehicle-core
    // `wagenFuer` aus dem Jahr des Orts (seine Gegenwart, plan.jahr + spanne) — vor dem Motor das Fuhrwerk (`fahrzeug_karren`),
    // danach die Gattung auf der Zeit-Achse ihres Jahrs (der Stempel `epoche`); `W.typ` bleibt die Gattung des Platzes (sein
    // Wendekreis). Bis hier stand in jedem Ort der Wagen von heute — um die Welt anazh-realm-seed 313 von 313 Wagen in 28 Plänen
    // außerhalb der Epoche ihres Orts (Gegenwart 928 bis 1949), der SUV am Markt von Daetert inbegriffen.
    _verkehrWagenStellen(W) {
        const p = W.park;
        const wahl = W.wahl || globalThis.__vehicleCore.wagenFuer(W.typ, W.S.plan.jahr + (W.S.plan.spanne || 0), (W.S.plan.seed >>> 0) + W.nr, W.S.plan.region); // prettier-ignore
        const e = this.spawnArchitecture(
            "fahrzeug_" + wahl.rezept,
            { x: p.x, y: this.getTerrainHeightAt(p.x, p.z) + 0.5, z: p.z },
            {
                seed: Math.floor(W.gen.axis("same") * 4294967296) >>> 0,
                rotationY: p.fahrt - Math.PI / 2,
                silent: true,
                precise: true,
                ausGesetz: true,
                ...(wahl.ov ? { studioOv: wahl.ov } : null),
            }
        );
        if (!e) return false;
        W.entry = e;
        e._verkehrWagen = W;
        this._verkehrNahVorrat(e);
        const prof = this._vehicleProfile(e);
        const G = prof && this._fahrSatz(e, prof);
        if (!G) {
            this.removeArchitecture(e, { still: true });
            return false;
        }
        const { vc } = AnazhRealm._fahrSchrittGesetz();
        [e._rideYaw, e._sitzHeight] = [p.fahrt, this._sitzHoehe(e)]; // der Ursprung seines Fahrers: der Sitz des Gesetzes
        const fz = (e._fahr = vc.fahrZustand(p.x, p.z, p.fahrt - Math.PI / 2));
        vc.fahrStand(fz, G, this._fahrBoden(e), 0);
        if (Number.isFinite(fz.y)) this._wagenLage(e, fz);
        this._verkehrMass(W);
        this._verkehrBild(e);
        return true;
    }

    // DIE NAHE GESTALT REIST VOR DEM WAGEN (Koordinator 6.12., Nami 4851): ein Wagen fährt — er braucht seine nahen Stufen (L1, L0),
    // bevor er beim Auge ankommt, nicht erst dort. Bis hier bestellte er sie, wenn die Distanz-Stufe ihn nah nannte: ein Karren
    // ist ≈ 20 s im Nah-Ring des Spielers, die Bestellung stand hinter dem Laden des Orts in der Schlange der Werkstatt — die
    // Ziehenden gingen ohne Karren vorbei (L0 und L1 aller vier Wagen von Nami ungegossen, nur die Karte L2 stand). Die Gestalt
    // eines Wagens liest kein d am Bild (Art vehicle, kein `amBild`): EIN Guss je Stufe trägt jede Ferne. Bestellt am Platz, beim
    // Stellen — der Rang der Werkstatt ist sein Ort, der Ort liegt beim Auge.
    _verkehrNahVorrat(e) {
        if (!e || !e.instFoundry || !this._foundryEnabled()) return;
        const preset = this._foundryPresetForEntry(e);
        if (preset) for (const lod of [1, 0]) this._foundryFlattenFor(e, preset, lod);
    }

    // DAS MASS DES WAGENS IM VERKEHR (fahrzeug-gattungen 2): Folge, Begegnung, Kette, Stauraum, das Umfahren und die Linse rechnen
    // mit den Stationen der Gattung (vehicle-core `exportDrive.huelle`: Bug noseX · Heck tailX · halbe Breite bw, × Größe),
    // symmetrisch um den Ursprung des Wagens und so lang, dass das Rechteck den Leib trägt: hl = max(Bug, −Heck). Bis hier fror das
    // Stellen das MITTEL (Bug − Heck)/2 ein: der Kompakt ragt mit dem Bug 2,02 m vor seinen Ursprung, der Verkehr rechnete 1,92 m —
    // stadt-voll 23 Uhr strich der Transporter (Wagen 8) am wartenden Kompakt (Wagen 4) bei 844/435 vorbei, 0,17 m im Rechteck,
    // ein Stoß am Leib. NUR DAS GESETZ, nie die gezeichnete Gestalt (`_fahrUmriss` nach `_wagenMassSetzen`): sie trifft mit dem Bau
    // ein, wann die Seite ihn liefert — die Stunde hinge an ihrer Vorgeschichte (gate:fahr-leben VK-V rot um 10 und 23 Uhr, als der
    // Verkehr ihr Maß übernahm). Die Haut über den Stationen (Bug 0,12–0,14 m, Heck 0,13–0,15 m) trägt das Gesetz noch nicht.
    // DAS GESPANN GEHÖRT ZUM LEIB (Kopf „Gespanne zu Ende“): vor dem Fuhrwerk gehen seine Tiere (exportDrive.gespann: Bug und halbe
    // Breite am Guss) — die Hülle ist Wagen + Gespann (`_verkehrHuelle`, das Größere je Maß). Bis hier endete sie an der Nase des
    // Kastens: die Pferde der Kutsche standen 8 m außerhalb des Rechtecks, mit dem Folge, Begegnung und Linse rechnen.
    _verkehrMass(W) {
        const e = W.entry;
        const fzg = this._fahrzeugGesetzFor(e);
        const h = fzg && fzg.drive && fzg.drive.huelle;
        if (!h || !(h.noseX > h.tailX) || !(h.bw > 0))
            return AnazhRealm._kernPflichtBruch("vehicle:exportDrive.huelle (" + e.type + ")");
        const sc = Number.isFinite(e.scale) ? e.scale : 1;
        const M = AnazhRealm._verkehrHuelle(fzg.drive, sc);
        [W.hl, W.hw, W.bug, W.heck] = [M.hl, M.hw, M.bug, M.heck];
        // die Hinterachse hinter dem Schwerpunkt (exportDrive.zweispur.c, der Fahr-Satz rechnet mit ihr): um sie dreht der Leib im
        // Bogen (`_verkehrAusscheren`)
        const c = fzg.drive.zweispur && fzg.drive.zweispur.c;
        if (!(c > 0)) return AnazhRealm._kernPflichtBruch("vehicle:exportDrive.zweispur.c (" + e.type + ")");
        W.c = c * sc;
        // DER KASTEN, DER IM BOGEN AUSSCHERT (platz5 9.12., B7): starr am Leib hängt nur der Wagen selbst (Bug noseX · Heck tailX · halbe
        // Breite bw) — sein Gespann geht die Linie voraus (vehicle-core `gespannImBogen`, `_verkehrGespannStellen`) und schert nicht mit
        // ihm aus (`_verkehrAusscheren`); `radstand` Vorder- bis Hinterachse (die Krümmung aus dem Lenkwinkel, `_verkehrSchritt`)
        const b = fzg.drive.zweispur.b > 0 ? fzg.drive.zweispur.b : c;
        W.kasten = { c: W.c, bug: h.noseX * sc, heck: h.tailX * sc, hw: h.bw * sc, radstand: (b + c) * sc };
    }

    // DAS AUSSCHEREN DES LEIBS IM BOGEN der Krümmung k (fahrzeug-gattungen 2): so weit ragt der Leib über seine halbe Breite hinaus
    // aus der Linie, die sein Schwerpunkt fährt. Der Wagen rollt um seine Hinterachse (das Einspur-Modell, das der Fahr-Satz
    // fährt): der Mittelpunkt des Bogens liegt quer zur Hinterachse im Abstand Rr = √(R² − c²), der Leib steht um asin(c·k) schräg
    // zur Linie — außen trägt die Ecke an Bug oder Heck √((c + x)² + (Rr + hw)²) − R, innen die Flanke an der Hinterachse R − Rr.
    // Bis hier galt der Leib als Tangente der Linie am Schwerpunkt (l²·k/2, der Fall c = 0): der Transporter (c 1,65 m) stand im
    // Umfahren um den Spieler 14,5° schräg zur Linie, seine Ecke ragte 0,92 statt 0,62 m aus ihr, und die Folge sah die Nase des
    // wartenden Kompakts „frei“ — 0,07 m Wagen an Wagen (stadt-voll 23 Uhr, 844/435). Leser: die Linie (`F.rund`), das Fenster der
    // Folge (`_verkehrFolge`).
    // DAS AUSSCHEREN IST EIN GESETZ DES KERNS (platz5 9.12., B7: vehicle-core `leibAusscheren` — EINE Quelle für Folge, Spur-Raster und
    // Linie): der Kasten des Wagens (`W.kasten`, ohne sein Gespann — es geht die Linie voraus), die Gattung des Rasters (ohne Wagen)
    // der Leib, wie er gereicht wird. Bis hier rechnete der Wirt es selbst, mit dem Gespann starr am Kasten.
    _verkehrAusscheren(W, k) {
        if (W.entry && !W.kasten) this._verkehrMass(W); // (ein Wagen, gestellt vor diesem Gesetz, mißt seinen Kasten einmal nach)
        return AnazhRealm._fahrSchrittGesetz().vc.leibAusscheren(W.entry ? W.kasten : W, k);
    }

    // DER KENNWERT DES VERKEHRS (verkehr2 6.12., mensch.netz.massenverkehr S1; `_leistung` → `/akt` leistung.verkehr — EIN Ruf für
    // jeden Macher und die Folge): über alle Städte die fahrenden Wagen, die im Blick, die wartenden (davon vor einem Leib — dem
    // Spieler, einem Bewohner), die Paare fahrender Wagen im Blick, deren Hüllen sich JETZT überdecken (`_verkehrLeibUeber`), die
    // Stöße Wagen in Wagen seit dem Laden (`zahl.stoss.wagen`, je Paar und Warten) und die Zeit des Buchs je Bild (die Buch-Uhr).
    // Er liest nur, je Puls der Tür einmal (≈ 1 Hz) — 12 Wagen: 66 Paare.
    _verkehrKennwert() {
        const k = { wagen: 0, blick: 0, wartend: 0, leib: 0, durch: 0, stoss: 0, ms: null };
        for (const S of (this._bewohnerSiedlungen && this._bewohnerSiedlungen.values()) || []) {
            const VK = S.verkehr;
            if (!VK || !VK.wagen || !VK.wagen.length) continue;
            k.stoss += (VK.zahl && VK.zahl.stoss && VK.zahl.stoss.wagen) | 0;
            const da = [];
            for (const W of VK.wagen) {
                if (W.zustand !== "faehrt" || !W.entry) continue;
                k.wagen++;
                if (W.warte) k.wartend++;
                if (W.warte && W.warte.art === "leib") k.leib++;
                if (!W.imBlick) continue;
                k.blick++;
                da.push(W);
            }
            const g = (W) => ({ x: W.entry.position.x, z: W.entry.position.z, gier: W.entry._rideYaw || 0 });
            for (let i = 0; i < da.length; i++)
                for (let j = i + 1; j < da.length; j++)
                    if (AnazhRealm._verkehrLeibUeber(g(da[i]), da[i], g(da[j]), da[j])) k.durch++;
        }
        const s = this.state.perfSense;
        const ms = s && s.buch && s.buch["siedlung-verkehr"];
        k.ms = Number.isFinite(ms) ? Math.round(ms * 100) / 100 : null;
        return k;
    }

    // IM BLICK DER KAMERA: die Kugel (Mitte `m` — die Lage des Wagens oder sein letztes Bild —, Radius r) schneidet das Frustum
    // der Kamera dieses Schritts (ohne Kamera: ja). Leser: das Bild des Verkehrs (`_verkehrSchritt`).
    _verkehrImBlick(m, r) {
        const cam = this.state.camera;
        if (!cam) return true;
        let B = this._verkehrBlick;
        if (!B) {
            const M = this._verkehrBlickM || (this._verkehrBlickM = new THREE.Matrix4());
            const F = this._verkehrBlickF || (this._verkehrBlickF = new THREE.Frustum());
            F.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
            B = this._verkehrBlick = F;
        }
        const K = this._verkehrBlickK || (this._verkehrBlickK = new THREE.Sphere());
        K.center.set(m.x, m.y, m.z);
        K.radius = r;
        return B.intersectsSphere(K);
    }

    // DAS BILD DES WAGENS: der EINE Visual-Weg (die Instanz-Matrix des Studio-Wagens samt Rädern, sonst die Gruppen-Pose) — an
    // seiner Sim-Lage oder an der gleitenden Lage `q` dieses Bilds (`_verkehrGleit`), die Sim-Lage bleibt unberührt.
    _verkehrBild(e, q) {
        const fz = q && e._fahr;
        const s = fz && (this._verkehrBildSim || (this._verkehrBildSim = { x: 0, y: 0, z: 0, g: 0, r: 0 }));
        const lege = (L, aus) => {
            if (aus)
                [aus.x, aus.y, aus.z, aus.g, aus.r] = [
                    e.position.x,
                    e.position.y,
                    e.position.z,
                    e._rideYaw,
                    fz.wheelAng,
                ];
            [e.position.x, e.position.y, e.position.z] = [L.x, L.y, L.z]; // die Lage des Eintrags ist ein Feld-Satz, kein Vektor
            e._rideYaw = L.g;
            fz.wheelAng = L.r;
            e.rotationY = this._rittGier(e, L.g);
        };
        if (fz) lege(q, s);
        if (e.instanced) this._archInstanceUpdate(e);
        else if (e.mesh) this._rittMeshPose(e);
        if (e._verkehrWagen && e._verkehrWagen.ladungBild) this._verkehrLadung(e._verkehrWagen, true); // die Ladung an derselben Lage
        if (e._verkehrWagen && e._verkehrWagen.gespannBild) this._verkehrGespannLage(e._verkehrWagen); // das Gespann an derselben Lage
        if (fz) lege(s);
        const W = e._verkehrWagen; // wo sein Bild steht (`_verkehrSchritt`: steht es im Blick, zeichnet er nach)
        if (W) {
            const [L, o] = [q || e.position, W.bildOrt || (W.bildOrt = { x: 0, y: 0, z: 0 })];
            [o.x, o.y, o.z] = [L.x, L.y, L.z];
        }
    }

    // EIN ZUSTAND IN DIE SPUR (`W.spur`, höchstens `spurN`, der älteste fällt): die Lage, Gier und Rad-Winkel des Wagens zur Zeit
    // `t` der Spur (ab ihrem Beginn, die Summe der Schritte seither). Leser: `_verkehrGleit`.
    _verkehrZustand(W, Sp, t) {
        const [e, n] = [W.entry, AnazhRealm.VERKEHR.spurN];
        const z = Sp.length >= n ? Sp.shift() : {};
        [z.t, z.x, z.y, z.z, z.g, z.r] = [t, e.position.x, e.position.y, e.position.z, e._rideYaw, e._fahr.wheelAng];
        Sp.push(z);
    }

    // DIE LAGE IM BILD (Fiedler „Fix Your Timestep!", der Leib des Spielers `_applyFixedInterpolation`): zwischen den zwei Zuständen
    // der Spur (`_verkehrZustand`), die die Uhr des Bilds dieses Wagens (`W.bildD`) einschließen. Die Uhr geht mit der Wanduhr der
    // Bilder (`R`: die Uhr des Wagens, die Schritte seither `dtAcc` und der Rest des Akkumulators `_fixedAlpha`) und holt je Bild
    // `bildHolen` ihres Abstands zum Soll ein — das Soll liegt die Dauer seines jüngsten Schritts weniger einen Sim-Schritt hinter
    // R (`h − FIXED_DT`, k · FIXED_DT seiner Stufe): der ferne Wagen, der jeden k-ten Schritt schreitet, gleitet durch die k
    // Bilder, statt k − 1 zu stehen und dann zu springen. Wechselt die Stufe (k 1 · 2 · 4 · 8 mit Abstand und Blick, die Kappe
    // schiebt auf), wandert das Soll — die Uhr folgt ihm weich durch die Spur, nie im Sprung; ein aufgeschobener Schritt gleitet
    // höchstens einen Sim-Schritt über den jüngsten Zustand hinaus. Ohne Spur, nach einer Lage, die kein Schritt schrieb
    // (gestellt, geparkt, die Ankunft, der Ritt), oder ohne Bewegung in der Spur: null — das Bild zeigt die Sim-Lage. Leser: das
    // Bild des Wagens und der Leib am Steuer (`_tickVerkehr`, `_verkehrSitz`).
    _verkehrGleit(W) {
        const [Sp, e] = [W.spur, W.entry];
        const N = Sp && Sp.length > 1 ? Sp[Sp.length - 1] : null;
        if (!N || !e || !e._fahr || e.position.x !== N.x || e.position.z !== N.z || e.position.y !== N.y) return null;
        if (Sp.every((s) => s.x === N.x && s.z === N.z && s.y === N.y && s.g === N.g)) return null;
        const [V, DT] = [AnazhRealm.VERKEHR, AnazhRealm.FIXED_DT];
        const fa = this.state._fixedAlpha;
        const R = N.t + W.dtAcc - (1 - (Number.isFinite(fa) ? Math.max(0, Math.min(1, fa)) : 1)) * DT;
        const soll = R - (N.t - Sp[Sp.length - 2].t - DT);
        let D = W.bildD + (R - W.bildR);
        D = Math.abs(soll - D) < N.t - Sp[0].t ? D + (soll - D) * V.bildHolen : soll;
        D = Math.max(Sp[0].t, Math.min(N.t + DT, D));
        [W.bildD, W.bildR] = [D, R];
        let i = Sp.length - 2;
        while (i > 0 && Sp[i].t > D) i--;
        const [A, B] = [Sp[i], Sp[i + 1]];
        const a = B.t > A.t ? (D - A.t) / (B.t - A.t) : 1;
        const q = W.gleit || (W.gleit = { x: 0, y: 0, z: 0, g: 0, r: 0, a: 1 });
        q.x = A.x + (B.x - A.x) * a;
        q.y = A.y + (B.y - A.y) * a;
        q.z = A.z + (B.z - A.z) * a;
        q.g = A.g + Math.atan2(Math.sin(B.g - A.g), Math.cos(B.g - A.g)) * a;
        q.r = A.r + (B.r - A.r) * a;
        q.a = a;
        return q;
    }

    // DER VERKEHR IM BILD-TAKT (nach den Bewohnern, `_loopWeatherAndGrowth`): wer an seinem Werk steht und dessen Wagen parkt,
    // steigt ein; wessen Soll vom Werk geht, fährt heim; wessen Wagen heimkam, steigt aus. Der Leib am Steuer sitzt, wo der Sitz
    // des Wagens ihn trägt (`_applySeatPose` am Wagen, `_sitzLage`), gezeichnet nur in der 3D-Stufe seines Wagens (`_archTraegt`).
    _tickVerkehr() {
        const alle = this._bewohnerSiedlungen;
        const pm = this.state.playerMesh;
        if (!alle || !pm) return;
        const V = AnazhRealm.VERKEHR;
        const p = this._lodAuge() || pm.position; // das Auge der Stufen: die Nah-Wahl und die Stufe der Fahrer messen von ihm
        const stunde = this._verkehrStunde();
        const tagS = this._kalender().tagS;
        const bildN = (this._verkehrBildN = (this._verkehrBildN || 0) + 1); // (das Bild, `_verkehrBildWache`)
        let legenRest = AnazhRealm.VERKEHR_FAHRPLAN.legenJeBild; // (die Scheiben des Fahrplans in diesem Bild, über alle Städte)
        // (das Gespann: die Leiber, die dieses Bild über alle Städte klonen darf, und der Schritt der Kreatur-Uhr seit dem Bild davor —
        // `updateCreatures` rückt sie im selben Takt vor uns vor; der Gang der Tiere liest dieselbe Uhr, `_tierWirt`)
        let gespannRest = AnazhRealm.VERKEHR_GESPANN.leiberJeBild;
        const uhr = this.state.creatureAnimationTime;
        const gespannDt = Number.isFinite(this._verkehrGespannUhr) ? Math.max(0, uhr - this._verkehrGespannUhr) : 0;
        this._verkehrGespannUhr = uhr;
        // DER FAHRPLAN DES NÄCHSTEN ORTS ZUERST (Koordinator 6.12., „Kosten nach Abstand zum Auge“): fährt jeder Ort im Ring, legt
        // die Scheiben dieses Bilds der Ort, der dem Auge am nächsten liegt und noch keinen Fahrplan trägt — der ferne wartet, bis der
        // nahe steht (sein Wagen steht bis dahin am Platz). Bis hier legte, wer in der Folge der Liste zuerst kam
        let [legenS, legenD] = [null, Infinity];
        for (const S of alle.values()) {
            const VK = S.verkehr;
            if (!VK || !VK.wagen.length || !S.liste || (VK.fahrplan && VK.fahrplan.tagS === tagS)) continue;
            const d = (S.ox - p.x) ** 2 + (S.oz - p.z) ** 2;
            if (d < legenD) [legenS, legenD] = [S, d];
        }
        // DIE UHR NENNT DIE TEILE DES TAKTS (Koordinator 6.12., „verkehr-Kosten je Bild“): was der Takt des Verkehrs für andere
        // Bücher ruft (die Kisten der Stände, siedlung-bewohner) und seine teuren Glieder (das Gespann, der Fahrer am Steuer, der
        // Fahrplan) tragen ihren eigenen Schnitt der Buch-Uhr (`_perfSenseLap`, das Buch nach dem Namen) — bis hier lag alles unter
        // `_tickVerkehr`, und siedlung-verkehr trug die Stände des Markts mit. Je Schnitt zwei Lesungen der Wanduhr
        const lap = (n) => this._perfSenseLap(n);
        for (const S of alle.values()) {
            const VK = S.verkehr;
            if (S.liste) {
                lap("_tickVerkehr");
                this._bestandBildTakt(S); // die Kisten der nahen Stände folgen dem Verbrauch (auch im Dorf ohne Wagen)
                lap("_bestandBildTakt");
            }
            if (!VK || !VK.wagen.length || !S.liste) continue;
            if (VK.boden && VK.boden.offen && VK.boden.offen.length) this._verkehrBodenPumpe(VK.boden);
            // (der Fahrplan entsteht mit dem Verkehr, `_verkehrAnlegen`; hier für den Verkehr von vor ihm und nach einer neuen Tag-Länge)
            if (S === legenS) {
                lap("_tickVerkehr");
                legenRest = this._verkehrFahrplanSchritt(S, tagS, legenRest);
                lap("_verkehrFahrplanSchritt");
            }
            for (const W of VK.wagen) {
                // DAS GESPANN ERBT DIE STUFE seines Wagens (wie die Ladung, `_verkehrGespannTakt`) — vor allem anderen: der ferne
                // Wagen ohne Fahrer-Leib verlässt diese Schleife früh; was ihn danach noch stellt, zieht das Bild nach der Kamera nach
                if (W.entry && W.gespannBild !== false) {
                    lap("_tickVerkehr");
                    gespannRest -= this._verkehrGespannTakt(W, p, gespannDt, gespannRest, S);
                    lap("_verkehrGespannTakt");
                }
                // DER WAGEN OHNE LEIB AM STEUER FÄHRT FERN (Koordinator 5.12.: der Wagen ist eine Funktion seiner Zeit): steht er in der
                // Sim und ist der Fahrer seiner Schicht (`_verkehrSchicht`) ungeboren — der Blick trägt ihn nicht, `_bewohnerBraucht` —,
                // fährt der Wagen seine Linie als f(t) (`W.fern`, die Lage `_verkehrWo`), ohne Physik, ohne Bild, ohne Zähler; trägt der
                // Fahrer seiner Schicht einen Leib, tritt der Wagen dort in die Fahrt, wo die Funktion ihn hat (`ankunft`,
                // `_verkehrEinsteigen`), nie am Platz. (`zustand` bleibt der der Sim — „faehrt“ heißt dort: am Steuer, im Fahr-Satz.) Bis
                // hier stand er ohne Leib an seinem Platz (siedlung-verkehr.js:1110 `if (!g) continue`).
                if (W.entry && W.zustand === "steht" && W.fahrplan && !W.b.amSteuer) {
                    // (wer jetzt Schicht hat, liest er je `schichtH` der Uhr neu — nie je Bild und Wagen, Gebot 7 — IN SEINER PHASE
                    // (bewohner32, koerper `phasenTakt` aus dem Samen des Wagens): bis hier las jeder Wagen, sobald `schichtH` seit
                    // seinem letzten Lesen um war — nach dem Sprung der Uhr lasen alle im selben Bild und blieben im Gleichschritt,
                    // je `schichtH` die ganze Flotte in einem Bild)
                    const n = window.__koerperCore.phasenTakt((W.schichtSame ??= W.gen.axis("schicht") * 4294967296), stunde, AnazhRealm.VERKEHR_FAHRPLAN.schichtH); // prettier-ignore
                    if (n !== W.schichtN)
                        [W.schichtN, W.schichtF] = [n, W.fahrer.find((x) => this._verkehrSchicht(x, stunde)) || null]; // prettier-ignore
                    const f = W.schichtF;
                    // (fern fährt, wessen Fahrer der Schicht ungeboren ist — und bleibt es, bis der Geborene am Steuer sitzt: sein Bild
                    // folgt der Funktion bis zum Eintritt, `_verkehrFernBild`; wer schon am Platz steht und geboren ist, steigt dort ein)
                    if (f && (W.fern || !f.leib)) {
                        if (!W.fern) W.ankunft = true; // (die nächste Fahrt beginnt, wo die Funktion ihn hat)
                        [W.b, W.fern] = [f, true];
                        if (this._verkehrFernBild(W, stunde, p)) W.fernBildN = bildN; // (gestellt in diesem Bild, `_verkehrNachKamera`)
                        if (!f.leib) continue;
                    } else if (!f && W.fern) this._verkehrFernHeim(W);
                } else if (W.fern) W.fern = false;
                // DIE LADUNG ERBT DIE STUFE (das Komposit): gezeichnet nur, wo der Wagen in einer 3D-Stufe steht
                const G = W.ladungBild;
                if (G && G.visible !== (G.userData.kisten > 0 && !!W.entry && this._archTraegt(W.entry)))
                    this._verkehrLadung(W);
                // DAS BILD DES WAGENS je Bild (`_verkehrSchritt` merkt, wer sich bewegte, `bildAlt`): die Instanz-Matrix samt Rädern
                // schreibt das Bild, nicht der Schritt — bis w13-verkehr-heil schrieb sie jeder Sim-Schritt (stadt-voll 10 Uhr 0,25 von
                // 1,53 ms je Schritt, `_archInstanceUpdate`). DAS BILD GLEITET (`_verkehrGleit`): zwischen zwei Schritten zeichnet
                // jedes Bild die Lage seiner Zeit, sobald sie sich bewegt — der Leib am Steuer sitzt an derselben
                // (wer der Funktion folgt und gesehen wird, steht je Bild, wo sie ihn hat — die Lage ist geschlossen, kein Gleiten)
                if (
                    W.folgt &&
                    W.zustand === "faehrt" &&
                    (W.bildSieht || this._blaseDrin(W.entry.position.x, W.entry.position.z))
                )
                    this._verkehrFolgt(S, W);
                const sicht =
                    W.entry &&
                    W.zustand === "faehrt" &&
                    !W.folgt &&
                    (this._blaseDrin(W.entry.position.x, W.entry.position.z) || W.bildSieht); // (wer der Funktion folgt, zeichnet sein Schritt, `_verkehrFolgt`)
                const q = (W.gleitJetzt = sicht && !(this.state.player && this.state.player.mountedArch === W.entry.id) ? this._verkehrGleit(W) : null); // prettier-ignore
                const o = W.bildOrt;
                if (sicht && (W.bildAlt || (q && (!o || q.x !== o.x || q.y !== o.y || q.z !== o.z)))) {
                    this._verkehrBild(W.entry, q);
                    W.bildAlt = false;
                }
                // DER SCHICHTWECHSEL: steht der Wagen und will sein Fahrer nicht ans Werk, fährt, wer jetzt dorthin soll
                if (W.zustand === "steht" && !W.b.amSteuer && W.b.ziel !== W.b.orte.werk) {
                    const f = W.fahrer.find((x) => x.ziel === x.orte.werk);
                    if (f) W.b = f;
                }
                const b = W.b;
                const g = b.leib;
                if (!g || !W.entry) continue;
                const werk = b.orte.werk;
                // WER NOCH ANKOMMT, STEIGT NICHT EIN (das Gesetz von `_tickBewohner`: wer ankommt, handelt nicht, bis seine Ankunft
                // dran ist): springt die Uhr, steigt jeder Fahrer aus (`_verkehrSprung`) — bis hier stieg, wer vor dem Sprung an
                // seinem Werk stand, im selben Bild mit Ziel und Lage von VOR dem Sprung wieder ein und verbrauchte die erste Fahrt
                // seines Wagens (`W.ankunft`); seine Ankunft ließ ihn danach aus- und neu einsteigen, und der Wagen trug die
                // Geschichte der Seite (VK-V: stadt-voll 10 Uhr, Fahrer #4263651351 in Wagen 20, Bild 0 um 1,5 cm getrennt, 3 von 3 Läufen)
                if (
                    W.zustand === "steht" &&
                    !b.amSteuer &&
                    !b.ankunft &&
                    b.da &&
                    b.ziel === werk &&
                    Math.hypot(g.position.x - werk.x, g.position.z - werk.z) < V.einsteigM
                )
                    this._verkehrEinsteigen(S, W);
                // heim fährt, wessen Soll vom Werk ging — am Steuer ist sein Werk sein Wagen (`_bewohnerSoll`), davor der Stand
                else if (
                    b.amSteuer &&
                    W.zustand === "faehrt" &&
                    !W.heim &&
                    b.ziel !== werk &&
                    b.ziel !== W.entry.position
                )
                    this._verkehrHeim(S, W);
                else if (b.amSteuer && W.zustand === "steht") this._verkehrAussteigen(S, b);
                if (b.amSteuer) {
                    lap("_tickVerkehr");
                    this._verkehrSitz(W, p);
                    lap("_verkehrSitz");
                }
            }
            this._verkehrBildWache(S, bildN);
        }
    }

    // DIE WACHE DER EINEN LAGE (mensch.netz, Koordinator 5.12. „EINE Lage-Quelle auch beim Eintritt“: der Wagen ist EINE Funktion
    // der Zeit, der Leib liest sie): je Bild je Wagen sein Bild (die gleitende Lage, sonst die des Eintrags) gegen das im Bild
    // davor — weiter als 1 m samt dem 1,5-fachen seines Wegs ist ein Sprung (`zahl.sprung`); ein ferner Wagen im Bild, dessen
    // Fahrer zu Fuß gezeichnet steht, trägt zwei Lagen (`zahl.zweiLagen`, je Eintritt einmal). GEZEICHNET IST, WAS DIE KAMERA DES
    // BILDS SAH: der Takt läuft vor der Kamera (dirigent-takt `_loopWeatherAndGrowth` vor `_loopCamera`) — sein Kegel ist der des
    // letzten Bilds, also urteilt die Wache hier über die Lage, die das letzte Bild zeichnete (`W.wacheBild`, gemerkt am Ende des
    // Takts davor), und vergleicht sie mit der davor. Zählt nur, nie greift sie ein; je Wagen ein Kegel-Test. `n`: das Bild.
    _verkehrBildWache(S, n) {
        const Z = S.verkehr.zahl;
        const t = this.state.spielZeit;
        for (const W of S.verkehr.wagen) {
            const e = W.entry;
            if (!e) continue;
            const a = W.wacheBild && W.wacheBild.n === n - 1 ? W.wacheBild : null; // (das letzte Bild)
            if (a) {
                a.gez = this._verkehrImBlick(a, W.hl + 1);
                const b = a.vor; // (das Bild davor, schon geurteilt)
                const d = b && a.gez && b.gez ? Math.hypot(a.x - b.x, a.z - b.z) : 0;
                if (d && d > 1 + 1.5 * Math.max(a.v, b.v) * Math.max(0, a.t - b.t)) {
                    const Sp = Z.sprung || (Z.sprung = { n: 0, maxM: 0, letzter: null });
                    [Sp.n, Sp.maxM] = [Sp.n + 1, Math.max(Sp.maxM, d)];
                    Sp.letzter = { i: S.verkehr.wagen.indexOf(W), m: Math.round(d * 100) / 100, x: Math.round(a.x), z: Math.round(a.z), von: [Math.round(b.x), Math.round(b.z)], n: a.n, fern: a.fern, zustand: a.zustand, gestellt: a.gestellt, vor: { fern: b.fern, zustand: b.zustand, gestellt: b.gestellt }, t: Math.round(a.t) }; // prettier-ignore
                }
                const zwei = a.gez && a.zwei;
                if (zwei) {
                    const Zl = Z.zweiLagen || (Z.zweiLagen = { n: 0, bilder: 0 });
                    Zl.bilder++;
                    if (!W.zweiLagen) Zl.n++;
                }
                W.zweiLagen = zwei;
                a.vor = null;
            }
            const q = W.zustand === "faehrt" && W.gleitJetzt ? W.gleitJetzt : e.position;
            const g = W.b && W.b.leib;
            W.wacheBild = {
                n,
                x: q.x,
                y: e.position.y,
                z: q.z,
                t,
                v: e._fahr ? Math.abs(e._fahr.speed) || 0 : 0,
                fern: !!W.fern,
                zustand: W.zustand,
                gestellt: W.fernBildN === n ? "takt" : null, // (wer das ferne Bild in diesem Bild stellte: der Takt, sonst `_verkehrNachKamera`)
                zwei: !!(W.fern && W.fernBild && g && g.visible && !W.b.amSteuer && !g.userData._drinnen),
                gez: false,
                vor: a,
            };
        }
    }

    // DER FAHRER IM BILD: DAS KOMPOSIT ERBT (das EINE Stufen-Gesetz) — wessen Wagen in einer 3D-Stufe gezeichnet ist
    // (`_archTraegt`), dessen Fahrer sitzt sichtbar am Steuer; die Kosten trägt die Stufe des Wagens (der Schirm, nie die Stadt),
    // je Bild zieht ein sichtbarer Leib seine Knochen nur nach, wenn sein Wagen sich bewegte. Leser: der Takt des Verkehrs
    // (`_tickVerkehr`, je Wagen nach dem Einsteigen — wer in diesem Takt einstieg, sitzt in diesem Bild) und DIE NAHT DER STUFE
    // (`_kompositErbt`: Culling und Stufen-Wahl laufen nach dem Takt des Verkehrs, vor dem Bild — der Wechsel setzt den Fahrer
    // im selben Bild). Bis w4-verkehr-c2 wählte das Maß der Bewohner (`BEWOHNER.nahLeiber`, 4) die Bedeutendsten (stadt-voll um
    // 10 Uhr fuhr jeder dritte Wagen im Bild leer, 4266 von 12098 Wagen-Bildern), danach urteilte der Takt vor dem Wechsel der
    // Stufe: der Wagen, der ins Bild kam, fuhr ein Bild lang leer (10 Uhr 24×, 23 Uhr 11× „im Bild ohne gezeichneten Fahrer").
    _verkehrSitz(W, p) {
        if (this._verkehrGespannFahrer(W, p)) return; // (der Fahrer, der selbst zieht, steht an seinem Platz)
        const g = W.b.leib;
        const e = W.entry;
        // (w28-leib-im-ring: der Fahrer im gezeichneten Wagen ist ein Leser des Leibs — er zieht mit dem Bild des Wagens
        // in die Hülle und geht mit ihm; trägt der Bau ihn nicht, fährt der Wagen ohne Bild des Fahrers, laut)
        const sicht = this._archTraegt(e) && this._bewohnerLeibAn(W.b._feldLageVon.S, W.b);
        if (sicht !== g.visible) g.visible = sicht;
        if (!sicht) {
            this._bewohnerLeibAb(W.b);
            // ungezeichnet folgt der Leib seinem Wagen nur mit der Lage (kein Knochen): wer ihn liest (die Linse, die Ankunft),
            // findet ihn im Wagen — bis hier blieb er am Platz, an dem er einstieg
            g.position.set(e.position.x, e.position.y, e.position.z);
            W.sitzt = false;
            return;
        }
        // DER SICHTBARE LEIB AM STEUER: die Sitz-Pose hängt am Sitz des Wagens, nie an seiner Lage — gesetzt beim Eintritt ins
        // Bild und nach jedem Wechsel der Gelenk-Stufe (`_gelenkStufe` stellt die Knochen fern in Ruhe); die Knochen zieht er nur
        // nach, wenn sein Wagen sich seit dem letzten Bild bewegte (Kosten an Änderung). Bis hier rechnete `_sitzLage` je Bild
        // dieselbe Lage samt eigenem Knochen-Gang neu (Messort stadt, Null-Renderer: 0,12 ms je Takt im Stand)
        // DER FAHRER WECHSELT AN DER GRENZE DER MENGE (Fund bewohner 6, 6.12.; Gebot 7): sein Leib zeigt die Grobstufe, wo die Menge
        // ihren feinen Leib verlässt — das EINE Gesetz des Wechsels in der Zeile `satz` (`_wechselGesetz`, 1080 Zeilen: 16,7 m),
        // auf die Grenze seiner Gestalt abgebildet (dieselbe Wahl `_gelenkStufe`, derselbe Abstand vom Wagen). Bis hier trug er
        // die nahe Stufe bis 235,8 m (Zeile `koerper`): Fahrer in 144–177 m mit 39 966 statt 13 845 Dreiecken, im Haushalt der Menge
        const [zl, wa] = [this._schirm().hoehe, this._schirm().wahl];
        const Gr = this._verkehrSitzGrenze;
        const q2 = !Gr || Gr.zl !== zl || Gr.wa !== wa ? (this._verkehrSitzGrenze = { zl, wa, k: (AnazhRealm._wechselGesetz("koerper", 1, 1, zl) / AnazhRealm._wechselGesetz("koerper", 1, 1, zl, "satz")) ** 2 }).k : Gr.k; // prettier-ignore
        const fern = this._gelenkStufe(g, ((e.position.x - p.x) ** 2 + (e.position.y - p.y) ** 2 + (e.position.z - p.z) ** 2) * q2); // prettier-ignore
        const sitzH = Number.isFinite(e._sitzHeight) ? e._sitzHeight : AnazhRealm.MOUNT_FOLLOW_HEIGHT;
        const q = W.gleitJetzt || e.position; // er sitzt, wo sein Wagen in diesem Bild gezeichnet ist (`_verkehrGleit`)
        this._wagenSichtFrisch(e);
        const [x, y, z] = [q.x, q.y - 0.5 + sitzH + (e._rideHeave || 0) + (e._sichtHub || 0), q.z]; // (im gezeichneten Wagen, `_wagenSicht`)
        const gier = W.gleitJetzt ? W.gleitJetzt.g : Number.isFinite(e._rideYaw) ? e._rideYaw : g.rotation.y;
        const L = W.leibLage || (W.leibLage = { x: NaN, y: NaN, z: NaN, gier: NaN });
        if (W.sitzt && W.sitzFern === fern && L.x === x && L.y === y && L.z === z && L.gier === gier) return;
        g.position.set(x, y, z);
        g.rotation.set(0, gier, 0);
        if (!W.sitzt || W.sitzFern !== fern) {
            this._applySeatPose(g, 0, e);
            [W.sitzt, W.sitzFern] = [true, fern]; // (die Gelenk-Stufe des Sitzenden; `W.fern` ist der Wagen ohne Leib, `_tickVerkehr`)
        }
        this._leibMatrix(g);
        Object.assign(L, { x, y, z, gier });
    }

    // DER FAHRER STEIGT EIN: er verlässt das Gedränge (kein Kreis, kein Satz, kein Feld, keine Ankunft im Takt — sein Leib gehört
    // dem Wagen; er ist nicht drinnen wie im Haus, sondern am Steuer: sein Ort ist der Wagen, `_bewohnerSoll`, gezeichnet in
    // dessen 3D-Stufe, `_verkehrSitz`; kein Feld trägt ihn, `_kzBesitztFeld`), der Wagen verlässt die Wand der Wege
    // (`_verkehrFaehrt`: ab hier ist er ein Leib mit Vorrang; die Wache erfährt, dass seine Hülle vom Platz ging), und er fährt
    // los — vom Platz über die Wende auf die Trasse. Die ERSTE Fahrt
    // nach der Ankunft der Siedlung beginnt, wo sein Tag ihn sähe (`_verkehrAnkunft`): unterwegs auf seiner Route.
    _verkehrEinsteigen(S, W) {
        const b = W.b;
        const g = b.leib;
        const e = W.entry;
        b.amSteuer = true;
        [b.kreis, b.nah, b.weg, b.drehen, b.vx, b.vz, b.platz] = [false, false, null, null, 0, 0, false];
        this._bewohnerRasterLage(S, b);
        if (g.userData._kzGlieder) for (const gl of g.userData._kzGlieder) this._weltFeldAktiv(gl.handle, false);
        g.visible = false;
        (e._passagiere || (e._passagiere = new Set())).add(g); // das Komposit: er zeigt sich nur mit der Stufe des Wagens
        W.sitzt = false;
        this._bewohnerSatzSchreiben(S);
        // (die Wache hört die Hülle vom Platz gehen; ab hier hört nur die Wache des Verkehrs ihn, `_blockerWacheWechsel`)
        this._blockerWacheWechsel(e, this._wacheGehoert(e), e._wacheGang ?? false, null, true);
        e._verkehrFaehrt = true;
        this._archFahrt(e, true); // seine Stufe folgt auch dem wandernden Auge (`_archBewegteUrteilen`)
        W.zustand = "faehrt";
        W.heim = false;
        W.letzter = null;
        // die Folge seiner Ziele beginnt neu (die alte Linie fällt); wer Ware trägt, fährt zuerst zum Stand (koerper `bestandZiel`)
        W.zielFolge.length = 0;
        // DIE ERSTE FAHRT TRÄGT, WAS IHR TAG IHR GAB (`ankunft`: die Ankunft der Stadt, der Sprung der Uhr): sein Same wählt das Stück
        // seiner Lieferung — auf dem Weg zum Stand hat er am Werk geladen, durch den EINEN Schreiber (koerper `bestandAnkunft`, das
        // Werk gibt ab, was er trägt). Bis hier stand nach jeder Ankunft jeder Wagen leer auf dem Weg zum Werk (handel#1, Radeon
        // 22.11. stadt-voll: nach 48 s der nächste 154 m vor seinem Werk, 0 von 21 trugen eine Ware)
        if (W.ankunft && W.lieferung && W.gen.axis("fracht") < 0.5) {
            this._scheuneFassen(W.lieferung.werk.bestand); // die Ernte des Hofs vor dem Wagen (`_scheuneFassen`)
            this._stoffstromFassen(W.lieferung.werk.bestand); // die Barren des Ofens vor dem Wagen (`_stoffstromFassen`)
            const n = window.__koerperCore.bestandAnkunft(W.bestand, W.lieferung.werk.bestand, this._weltStunde());
            if (n > 0) S.verkehr.zahl.ladung.geladen += n;
            this._verkehrLadung(W);
        }
        if (W.lieferung) W.lieferung.plan = window.__koerperCore.bestandZiel(W.bestand);
        // DER EINTRITT AUS DEM FAHRPLAN (Koordinator 5.12.): die erste Fahrt nach der Ankunft beginnt, wo die Funktion seiner Zeit ihn
        // hat (`_verkehrWo`) — im Zug seiner Linie, mit dem Anlass dieses Stücks, in Lage, Richtung und Tempo
        const fp = W.ankunft ? this._verkehrWo(W) : null;
        const vor = W.fernBild ? { x: e.position.x, z: e.position.z } : null; // (das Bild, das der Funktion bis hier folgte)
        [W.fern, W.fernBild, W.fernStempel, W.fernStand] = [false, false, null, null]; // (sein Bild folgte der Funktion bis hier; ab jetzt der Fahr-Satz)
        if (fp && fp.faehrt) {
            const m = fp.linie.zuege[fp.zug];
            const leg = fp.linie.legs[m.leg];
            if (W.lieferung && leg.plan) W.lieferung.plan = leg.plan;
            this._verkehrZielNeu(S, W, leg.von);
            W.fahrtAb = W.uhr;
            // DER EINTRITT IST EINE LAGE (Koordinator 5.12.: EINE Lage-Quelle je Wagen, der Leib liest sie): er steht an der Lage der
            // Funktion (keine Suche um sie) und folgt ihr im selben Schritt (`_verkehrFolgt`) — der Fahr-Satz trägt nur seine
            // Linie für die Heimfahrt. Gezählt (`zahl.eintritt`) wird der Weg zwischen dem Bild davor (der Funktion, `vor`) und dem
            // danach: Soll 0. Bis hier suchte die Ankunft ±30 m um die Lage einen Punkt ohne anderen Wagen und Leib, und der Wagen
            // fuhr von dort im Fahr-Satz, bis ihn kein Auge sah — an Huagbog sprang W0 danach 25 m in 3,4 s
            this._verkehrLinieAusLage(S, W, fp);
            this._verkehrFolgt(S, W);
            const E = S.verkehr.zahl.eintritt || (S.verkehr.zahl.eintritt = { n: 0, maxM: 0, summeM: 0 });
            const d = Math.hypot(e.position.x - (vor ? vor.x : fp.x), e.position.z - (vor ? vor.z : fp.z));
            [E.n, E.summeM, E.maxM] = [E.n + 1, E.summeM + d, Math.max(E.maxM, d)];
            W.eintritt = {
                x: fp.x,
                z: fp.z,
                sprungM: Math.round(d * 100) / 100,
                v: Math.round(fp.v * 10) / 10,
                folgt: !!W.folgt,
            };
        } else {
            this._verkehrZielNeu(S, W, W.ki); // die erste Fahrt: von der Wende seines Platzes zu einer anderen
            W.fahrtAb = W.uhr;
            this._verkehrLinie(S, W, this._verkehrZuege(S, W), true);
            if (W.ankunft) this._verkehrAnkunft(S, W);
        }
        W.ankunft = false;
    }

    // DIE LINIE DES FAHR-SATZES AUS DER LAGE DER FUNKTION (`fp`, `_verkehrLinieLage`: Zug, Lage, Richtung, Tempo): der Zug, in dem die
    // Funktion ihn hat, und die Züge danach — er steht am Punkt dieser Linie, der ihrer Lage am nächsten liegt (`_verkehrAnkunft`).
    // Leser: der Eintritt (`_verkehrEinsteigen`) und das Ende der Folge (`_verkehrFolgt`, heim fährt der Fahr-Satz)
    _verkehrLinieAusLage(S, W, fp) {
        const e = W.entry;
        const m0 = Object.assign({}, fp.linie.zuege[fp.zug], { ziel: false });
        m0.pts = this._verkehrZugPunkte(S, W, m0);
        m0.zonen = this._verkehrZugZonen(S, m0);
        fp.bisM = 20; // (die Lage der Funktion liegt auf seinem ersten Zug: so weit sucht die Ankunft sie)
        for (let i = 1; i < m0.pts.length; i++) fp.bisM += Math.hypot(m0.pts[i].x - m0.pts[i - 1].x, m0.pts[i].z - m0.pts[i - 1].z); // prettier-ignore
        W.letzter = m0;
        [e.position.x, e.position.z, e._rideYaw] = [fp.x, fp.z, fp.gier];
        this._verkehrLinie(S, W, [m0, ...this._verkehrZuege(S, W)], true);
        this._verkehrAnkunft(S, W, fp);
    }

    // DER LEIB LIEST DIE FUNKTION (Koordinator 5.12. 18:28: EINE Lage-Quelle je Wagen, die Funktion seiner Zeit — der Leib liest
    // sie, nie umgekehrt): wer am Steuer sitzt und eine Linie im Fahrplan hat, steht in jedem seiner Schritte, wo sie ihn zur
    // Stunde hat (`_verkehrLinieLage`, Lage, Richtung, Tempo, Räder: `_verkehrFernStellen`) — ohne Kräfte, ohne Folge, ohne
    // Orte, die er belegt: der Fahrplan hält sie frei (`_verkehrVersatz`, Treffen 0), also kann kein Wagen mit Leib anders stehen
    // als seine Funktion. Seine Fahrten zählt der Zug der Linie: beginnt ein neues Stück (`leg`), ist er angekommen
    // (`_verkehrAngekommen`, `_verkehrLieferAn`) und fährt den nächsten Anlass (`_verkehrZielNeu`). Er tritt in die Folge, wenn
    // ihn kein Auge sieht (der Sprung bleibt ungesehen) oder seine Funktion ihm binnen `folgeM` nahe ist; heim fährt der Fahr-Satz
    // (sein Fahrer ging aus der Schicht, `_verkehrHeim`) — die Linie beginnt dort, wo die Funktion ihn ließ. Bis hier fuhr der Leib
    // im Fahr-Satz und die Funktion daneben: an Huagbog standen beide Wagen vor einem Bewohner in der Bahn und hinter ihm, 264 s
    // lang 0 Fahrten. → ob er in diesem Schritt der Funktion folgte
    _verkehrFolgt(S, W) {
        const VK = S.verkehr;
        const V = AnazhRealm.VERKEHR;
        const e = W.entry;
        const fz = e._fahr;
        let L =
            !W.heim && W.fahrplan && VK.fahrplan && e._fahrSatz
                ? this._verkehrLinieLage(W, this._verkehrStunde())
                : null;
        if (!L) {
            if (W.folgt) {
                // DIE HEIMFAHRT BEGINNT, WO ER STEHT (netz-16, Nami: „zwei wagen“): endet die Folge im Warten, endet das Warten
                // an seinem Punkt (δ dort, `_verkehrWarteEnde` mit seiner Linie) — die Lage, aus der der Fahr-Satz beginnt (Lh),
                // ist dann die, an der er steht. Bis hier fiel das Warten ohne δ, und Lh war die Funktion OHNE dieses Warten: der
                // Wartende sprang im Blick um seinen ganzen Rückstand vor (an der 4851 Wagen 1 145 m, `zahl.sprung` bis 258 m) —
                // der Folgende einer Kolonne in den Leib dessen, hinter dem er wartete, und beide steckten im Fahr-Satz ineinander
                // (Wagen 0 und 2 bei −3608/−1008, „steckt … ohne Grund“)
                const Pw = W.fahrplan && VK.fahrplan ? VK.fahrplan.linien[W.fahrplan.li] : null;
                if (W.warte) this._verkehrWarteEnde(S, W, Pw || null);
                W.folgt = false;
                [W.fernStand, W.fernStempel] = [null, null];
                const Lh = W.fahrplan && VK.fahrplan ? this._verkehrLinieLage(W, this._verkehrStunde()) : null;
                if (Lh) this._verkehrLinieAusLage(S, W, Lh);
            }
            return false;
        }
        const nah = this._blaseDrin(e.position.x, e.position.z); // (drinnen der Fahr-Satz, draußen die Funktion)
        if (!W.folgt) {
            if (!(Math.hypot(L.x - fz.x, L.z - fz.z) < AnazhRealm.VERKEHR_FAHRPLAN.folgeM || (!W.bildSieht && !nah)))
                return false;
            for (const Z of VK.zonen) {
                AnazhRealm._verkehrLos(Z, W);
                AnazhRealm._verkehrReihe(Z, W, false);
            }
            W.zonen = [];
            Object.assign(W, { folgt: true, folgtLeg: undefined, fernStand: null, fernStempel: null, grund: null, wer: null, umfahr: null, vorne: null, vorder: null }); // prettier-ignore
            Object.assign(W, { stehtS: 0, festOrt: null, kriechS: 0, kriechOrt: null });
            if (W.spur) W.spur.length = 0;
        }
        const [x0, z0] = [fz.x, fz.z];
        const Lw = this._verkehrUmfahrLage(W, this._verkehrWarteSchritt(S, W, L, W.bildSieht || nah));
        this._verkehrFernStellen(W, Lw.x, Lw.z, Lw.gier, Lw.v, Lw.s, { bild: W.bildSieht || nah, boxM: W.d2 < V.huelleM * V.huelleM ? 0.5 : V.boxFernM }); // prettier-ignore
        L = Lw;
        const dw = Math.hypot(fz.x - x0, fz.z - z0);
        if (dw < V.trasseM) {
            W.weg += dw;
            VK.zahl.km += dw / 1000;
        }
        const leg = L.linie.zuege[L.zug].leg;
        if (W.folgtLeg !== undefined && leg !== W.folgtLeg) {
            this._verkehrAngekommen(S, W);
            this._verkehrLieferAn(S, W);
        }
        if (leg !== W.folgtLeg && (W.folgtLeg !== undefined || !W.zielFolge.length)) {
            W.zielFolge.length = 0;
            this._verkehrZielNeu(S, W, L.linie.legs[leg].von);
            if (W.folgtLeg === undefined) W.fahrtAb = W.uhr;
        }
        W.folgtLeg = leg;
        return true;
    }

    // DAS WARTEN (Koordinator 5.12. 18:44, „die Funktion trägt das Warten“): steht ein Leib (Bewohner, Spieler) oder ein Wagen in
    // seiner Bahn binnen Bremsweg samt `abstandM` (`_verkehrBahnVorn`, nur im Blick: außer ihm gibt es keine Leiber, und δ steht),
    // bremst er mit dem Gesetz des Fahr-Satzes (`bremsMs2`) vor ihm bis in den Stand — sein Weg ist ab hier der Weg auf seiner
    // Linie (`weg`), seine Zeit die Linien-Zeit, die an diesem Punkt steht (`_verkehrZeitBei`). Ist die Bahn frei und trifft die
    // verschobene Zeit keinen Ort eines anderen (Enge, Kreuzung, Halt, `_verkehrOrtTrifft` — sonst wartet er, der Spätere, weiter),
    // fährt er an (`bremsMs2`), bis er das Tempo der Funktion an seinem Punkt hat: dort endet das Warten, δ = t − τ, und Lage und
    // Tempo sind wieder die geschlossene Form, nur verschoben (`_verkehrWarteEnde`). → die Lage dieses Schritts (wie L)
    // DIE LAGE IM AUSWEICHEN (`W.umfahr`, gesetzt in `_verkehrBahnVorn`): quer zur Fahrt um o (m, + auf der Normalen (cos g, −sin g)),
    // voll im Kern um den Leib (± `kern` um seinen Punkt `s` der Linie), davor und danach je `umfahrRampeM` linear, die Gier um die
    // Steigung der Rampe gedreht; hinter der Rampe fällt das Ausweichen. → L (verschoben)
    _verkehrUmfahrLage(W, L) {
        const U = W.umfahr;
        if (!U || !L || !L.linie) return L;
        const V = AnazhRealm.VERKEHR;
        const PL = L.linie.L;
        const d = ((((L.s - U.s + PL / 2) % PL) + PL) % PL) - PL / 2; // (vor dem Leib < 0)
        const ad = Math.abs(d);
        if (d > U.kern + V.umfahrRampeM) {
            W.umfahr = null;
            return L;
        }
        if (ad >= U.kern + V.umfahrRampeM) return L;
        const w = ad <= U.kern ? 1 : 1 - (ad - U.kern) / V.umfahrRampeM;
        const k = ad <= U.kern ? 0 : (-Math.sign(d) * U.o) / V.umfahrRampeM; // (dO/ds: vor ihm steigt sie, danach fällt sie)
        const g = L.gier;
        L.x += Math.cos(g) * U.o * w;
        L.z -= Math.sin(g) * U.o * w;
        L.gier = g + Math.atan(k);
        return L;
    }

    _verkehrWarteSchritt(S, W, L, sieht) {
        const V = AnazhRealm.VERKEHR;
        const P = L.linie;
        const um = (x, m) => ((x % m) + m) % m;
        // (Bremsen und Anfahren des Wagens, wie seine Linie sie fährt: `_verkehrFahrGesetz`)
        const brems = (P.gesetz && P.gesetz.bremsMs2) || V.bremsMs2;
        const anfahr = (P.gesetz && P.gesetz.anfahrMs2) || brems;
        const jetzt = (L.roh !== undefined ? L.roh : L.tau) + (W.delta || 0); // (die Zeit ohne Warten: Tag-Sekunde + φ)
        // WER UNGESEHEN FÄHRT, FÄHRT NIE IN EINEN WARTENDEN (verkehr2 6.12.): steht ein Wartender binnen beider halber Längen samt
        // Bremsweg und `abstandM` vor seiner Lage, fragt auch der Ungesehene seine Bahn und wartet hinter ihm. Bis hier fragte nur,
        // wen das Auge trug — das Erbe des Wartens (`_verkehrWartenErbt`) greift erst am ENDE eines Wartens: an der Marktstraße
        // Daetert fuhr Wagen 3 ungesehen auf seiner Linie in Wagen 6, der vor einem Leib stand (4,1 m Mitte zu Mitte, danach sah er
        // ihn und wartete IN ihm)
        if (!sieht) {
            const reich = W.hl + (L.v * L.v) / (2 * brems) + V.abstandM + V.umfahrRampeM;
            sieht = S.verkehr.wagen.some(
                (o) => o !== W && o.warte && o.entry && Math.hypot(o.entry.position.x - L.x, o.entry.position.z - L.z) < reich + o.hl // prettier-ignore
            );
        }
        let w = W.warte;
        if (!w) {
            if (!sieht || !(L.v > 0.05)) return L; // (im Halt wartet die Linie selbst)
            const vorn = this._verkehrBahnVorn(S, W, P, L.s, L.v);
            if (!(vorn.gap < (L.v * L.v) / (2 * brems) + V.abstandM + 1)) return L;
            w = W.warte = { tau0: L.tau, s0: L.s, weg: 0, v: L.v, t: jetzt, ab: jetzt, wer: vorn.wer, art: vorn.art };
            S.verkehr.zahl.warten = (S.verkehr.zahl.warten || 0) + 1;
        }
        if (!sieht) return this._verkehrWarteEnde(S, W, P);
        const dt = Math.min(1, Math.max(0, um(jetzt - w.t + 1, P.T) - 1));
        w.t = jetzt;
        const tauW = () => AnazhRealm._verkehrZeitNah(P, w.s0 + w.weg, w.tau0);
        let tau = tauW();
        const vF = AnazhRealm._verkehrLage(P, tau).v;
        // DER STEHENDE BLICKT IM TAKT SEINER REAKTION (Gebot 7; verkehr1 6.12.): wer im Warten steht (w.v < 0,05), fragt seine
        // Bahn und die Orte je `blickS` Spiel-Sekunden neu, dazwischen gilt sein letzter Blick (er steht: Lücke und Zeit
        // bleiben dieselben). Band: die Reaktion des Fahrers auf ein erwartetes Ereignis 0,7 s, unerwartet 1,25–1,5 s (Green
        // 2000, „How long does it take to stop?“) — 0,25 s liegt darunter, kein Anfahren kommt später als ein Mensch. Bis hier
        // blickte er jedes Bild: am Markt Daetert (8 Wartende) 0,057 ms Bahn und 0,31 ms Orte je Ruf, 3,8 ms je Bild
        const uhr = this.state.spielZeit;
        const steht = w.v < 0.05;
        const B = steht && w.blick && uhr >= w.blick.t && uhr - w.blick.t < AnazhRealm.VERKEHR_FAHRPLAN.blickS ? w.blick : null; // prettier-ignore
        const vorn = B ? B.vorn : this._verkehrBahnVorn(S, W, P, um(w.s0 + w.weg, P.L), Math.max(vF, w.v));
        const vStop = vorn.gap > V.abstandM ? Math.sqrt(2 * brems * (vorn.gap - V.abstandM)) : 0;
        // (frei: steht er, fragt er die Orte vor ihm mit der Zeit, an der er steht — fährt ein anderer binnen der Lücke hinein, wartet er)
        const halt = B ? B.halt : vorn.gap === Infinity && steht && this._verkehrOrtWartet(S, W, P, tau);
        w.blick = steht ? B || { t: uhr, vorn, halt } : null;
        const soll = Math.min(vF, vStop, halt ? 0 : Infinity);
        w.v = soll < w.v ? soll : Math.min(soll, w.v + anfahr * dt);
        w.weg += w.v * dt;
        tau = tauW();
        if (vorn.gap === Infinity && !halt && w.v >= AnazhRealm._verkehrLage(P, tau).v - 0.05)
            return this._verkehrWarteEnde(S, W, P);
        [w.wer, w.art] = vorn.gap !== Infinity ? [vorn.wer, vorn.art] : [null, halt ? "ort" : null]; // (frei: kein Wagen hält ihn, der Kreis im Warten liest nur, was jetzt hält)
        return Object.assign(this._verkehrLinieBei(W, P, tau), { v: w.v });
    }
    // DAS ENDE DES WARTENS: δ = t − τ an seinem Punkt (ein Wert, gesetzt; `P` null: die Folge endet, er wartet nicht mehr), und wer
    // ungesehen hinter ihm auf derselben Linie fährt oder einen Ort nach ihm befährt, erbt sein Warten (`_verkehrWartenErbt`)
    _verkehrWarteEnde(S, W, P) {
        const w = W.warte;
        W.warte = null;
        if (!w || !P) return P ? this._verkehrLinieLage(W, this._verkehrStunde()) : null;
        const um = (x, m) => ((x % m) + m) % m;
        const tau = AnazhRealm._verkehrZeitNah(P, w.s0 + w.weg, w.tau0);
        const d = um(w.t - tau, P.T); // (δ mod T: die Linie wiederholt sich je Takt)
        const Z = S.verkehr.zahl;
        Z.warteS = (Z.warteS || 0) + um(d - (W.delta || 0), P.T);
        const dAlt = W.delta || 0;
        W.delta = d;
        this._verkehrWartenErbt(S, W, dAlt);
        return this._verkehrLinieLage(W, this._verkehrStunde());
    }
    // WER NACH IHM KOMMT, ERBT SEIN WARTEN (`_verkehrWarten`, rein): je Wagen seiner Stadt die verschobene Phase φ − δ; der, der
    // ungesehen hinter ihm folgte oder einen Ort nach ihm befährt, wartet um so viel länger, wie er ihn sonst einholte (ein Sprung
    // seines δ, ungesehen). Wer im Blick ist, sieht ihn in seiner Bahn und wartet selbst (`_verkehrWarteSchritt`).
    _verkehrWartenErbt(S, W, dAlt) {
        const VK = S.verkehr;
        const FP = VK.fahrplan;
        const G = AnazhRealm.VERKEHR_FAHRPLAN;
        const wahl = VK.wagen.map((o) => (o.fahrplan ? o.fahrplan.li : -1));
        const phi = VK.wagen.map((o) => (o.fahrplan ? o.fahrplan.phi - (o.delta || 0) : 0));
        // FEST IST, WEN DAS AUGE TRÄGT (mensch.netz, Koordinator 5.12. „EINE Lage-Quelle“): sein Bild, seine Lage zur Stunde oder
        // sein Leib am Steuer im Blick oder im Nah-Ring (`_verkehrGesehen`, dasselbe Urteil wie das Bild des fernen Wagens) — bis
        // hier galt nur das Bild im Kegel: der ferne Wagen, dessen Bild außer Blick stand (Süwert: 28 m hinter seiner Lage), dessen
        // Lage aber im Blick fuhr, erbte das Warten und sprang im Bild (an Huagbog W0 25 m in 3,4 s)
        const stunde = this._verkehrStunde();
        const fest = VK.wagen.map(
            (o) =>
                o === W ||
                !!o.warte ||
                !!o.folgt ||
                (o.entry && this._verkehrGesehen(o, o.entry.position)) ||
                this._verkehrGesehen(o, this._verkehrLinieLage(o, stunde))
        );
        const alt = phi.slice();
        alt[VK.wagen.indexOf(W)] = W.fahrplan.phi - dAlt;
        const kopf = VK.wagen.map((o, i) => (o.fahrplan && o.fahrplan.kopf !== undefined ? o.fahrplan.kopf : i));
        const mehr = AnazhRealm._verkehrWarten(FP.linien, wahl, phi, VK.wagen.indexOf(W), { tagS: FP.tagS, randS: G.randS, abstandS: G.abstandS, schrittS: G.schrittS }, fest, alt, kopf); // prettier-ignore
        for (const [i, x] of mehr) {
            const o = VK.wagen[i];
            o.delta = (o.delta || 0) + x;
            VK.zahl.erbt = (VK.zahl.erbt || 0) + 1;
        }
    }
    // DIE LÜCKE VOR IHM (verkehr2 6.12.; Lückenannahme wie an jeder Einmündung ohne Signal): steht er frei in seiner Bahn, fährt er an,
    // wenn kein anderer einen Ort, den er binnen `lueckeS` erreicht, zur selben Zeit befährt (`_verkehrLuecke`, samt `randS`) — die
    // Zeit des anderen ist die, an der er JETZT ist: die seiner Funktion (φ − δ zur Stunde) oder, wartet er, die an seinem Punkt.
    // Wer wartend steht, hält einen Ort nur, wenn er darin steht (sonst wartet er selbst auf die Lücke), und wer über die Kette seines
    // Wartens auf ihn wartet, nie. Bis hier fragte der Wartende, ob seine verschobene Zeit IRGENDEINEN im ganzen Takt öfter träfe als
    // im Fahrplan (`_verkehrOrtTrifft` über 22 Orte je Linie) — gegen die alten δ der Wartenden: an Daetert stand der Kopf zweier
    // Ketten mit δ 221 s gegen 8 andere „ort“, 8 von 12 Wagen warteten ≥ 125 s, ohne Spieler auf der Straße.
    // (nur gegen den, der nicht erben kann: im Blick oder wartend — wer ungesehen fährt, erbt sein Warten, `_verkehrWartenErbt`)
    _verkehrOrtWartet(S, W, P, tau) {
        const VK = S.verkehr;
        const FP = VK.fahrplan;
        const G = AnazhRealm.VERKEHR_FAHRPLAN;
        const jetzt = this._verkehrStunde() * this._bewohnerStundeSek();
        for (const o of VK.wagen) {
            if (o === W || !o.fahrplan || !(o.warte || (o.entry && this._verkehrImBlick(o.entry.position, o.hl + 1)))) continue; // prettier-ignore
            const B = FP.linien[o.fahrplan.li];
            const ow = o.warte;
            const steht = !!ow && ow.v < 0.05;
            if (steht) {
                let k = o;
                for (let n = 0; k && k.warte && n < VK.wagen.length; n++) k = k.warte.wer;
                if (k === W) continue;
            }
            const tb = ow
                ? AnazhRealm._verkehrZeitNah(B, ow.s0 + ow.weg, ow.tau0)
                : jetzt + o.fahrplan.phi - (o.delta || 0);
            if (AnazhRealm._verkehrLuecke(P, tau, B, tb, steht, G)) return true;
        }
        return false;
    }
    // WAS IN SEINER BAHN STEHT (im Blick): Bewohner (mit Leib, nicht drinnen, nicht am Steuer), der Spieler (wenn er nicht dieses
    // Steuer hält) und jeder andere Wagen der Stadt — der nächste vor ihm auf seiner Linie P ab `s`, binnen Bremsweg zu `v` samt
    // `abstandM` und `leuteRandM`, quer näher als der halbe Wagen samt Leib (Kapsel) oder halbem Wagen und `seitM`. Wer schon
    // in seinem Leib steht (Lücke ≤ 0), ist ein Stoß (`zahl.stoss.leib`, einmal je Leib und Warten). → { gap (m, Infinity: frei), wer, art }
    _verkehrBahnVorn(S, W, P, s, v) {
        const V = AnazhRealm.VERKEHR;
        const R = AnazhRealm.PLAYER_WALL_RADIUS;
        // (samt der Rampe des Ausweichens: wer einen Leib früh sieht, schert vor ihm aus, statt vor ihm zu halten)
        const bis = W.hl + (v * v) / (2 * V.bremsMs2) + V.abstandM + V.leuteRandM + R + V.umfahrRampeM + 1;
        // das Fenster der Linie: die Punkte ab s bis s + bis (um den Ring)
        const pts = [];
        let [lo, hi] = [0, P.n - 1];
        while (lo < hi) {
            const m = (lo + hi + 1) >> 1;
            if (P.s[m] <= s) lo = m;
            else hi = m - 1;
        }
        for (let k = 0, i = lo; k < P.n; k++, i = (i + 1) % P.n) {
            const sl = P.s[i] + (i < lo ? P.L : 0) - s;
            pts.push({ x: P.x[i], z: P.z[i], s: sl });
            if (sl > bis) break;
        }
        const [x0, x1, z0, z1] = [Math.min(...pts.map((q) => q.x)) - 6, Math.max(...pts.map((q) => q.x)) + 6, Math.min(...pts.map((q) => q.z)) - 6, Math.max(...pts.map((q) => q.z)) + 6]; // prettier-ignore
        const auf = (x, z) => {
            let [bq, bs, bn] = [Infinity, 0, 0];
            for (let i = 0; i + 1 < pts.length; i++) {
                const [a, b] = [pts[i], pts[i + 1]];
                const [dx, dz] = [b.x - a.x, b.z - a.z];
                const l2 = dx * dx + dz * dz || 1;
                const u = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / l2));
                const q2 = (x - a.x - dx * u) ** 2 + (z - a.z - dz * u) ** 2;
                // (die Seite: + auf der Normalen (dz, −dx) der Fahrt — dieselbe, auf die `_verkehrUmfahrLage` ausschert)
                if (q2 < bq) [bq, bs, bn] = [q2, a.s + u * (b.s - a.s), (x - a.x) * dz - (z - a.z) * dx];
            }
            return { quer: Math.sqrt(bq), s: bs, q: bn < 0 ? -Math.sqrt(bq) : Math.sqrt(bq) };
        };
        let best = { gap: Infinity, wer: null, art: null };
        // DER LEIB FÄHRT SEINE BAHN AB (verkehr2 6.12.): vor einem Wagen ist frei, so weit meine Hülle auf meiner Linie vorrücken
        // kann, ehe sie seine Hülle berührt (`_verkehrLeibUeber`, die Trennachsen-Probe des Plans, quer samt `seitM`) — je Punkt der
        // Linie (≈ 1 m), meine Gier die des Stücks. Bis hier galt seine MITTE: quer näher als beider halbe Breite, Lücke = Abstand
        // der Mitten längs meiner Bahn − beider halbe Länge. Ein Gespann von 16,8 m, das quer vor mir kreuzt, trug seine Mitte
        // außerhalb meiner Bahn, sein Leib lag schon darin: an Daetert standen Wagen 0 und 1 7,2 m, 0 und 10 2,3 m Mitte zu Mitte
        // ineinander. → die freie Strecke (m), Infinity: frei bis an das Ende des Fensters
        const bahnFrei = (O) => {
            const b = { x: O.entry.position.x, z: O.entry.position.z, gier: O.entry._rideYaw || 0 };
            let frei = 0;
            for (let i = 0; i + 1 < pts.length; i++) {
                const [p, q] = [pts[i], pts[i + 1]];
                if (q.s <= 0) continue;
                const u = p.s < 0 ? -p.s / (q.s - p.s) : 0; // (der erste Halt der Probe ist meine Lage jetzt)
                const a = {
                    x: p.x + (q.x - p.x) * u,
                    z: p.z + (q.z - p.z) * u,
                    gier: Math.atan2(q.x - p.x, q.z - p.z),
                };
                if (AnazhRealm._verkehrLeibUeber(a, W, b, O, 0, V.seitM / 2)) return frei;
                frei = Math.max(0, p.s);
            }
            return Infinity;
        };
        const pruefe = (x, z, halb, quer, wer, art) => {
            const m = art === "wagen" ? halb : 0; // (ein langer Leib reicht mit seiner halben Länge über seine Mitte hinaus)
            if (x < x0 - m || x > x1 + m || z < z0 - m || z > z1 + m) return;
            const a = auf(x, z);
            // VON ZWEI WAGEN WARTET DER HINTERE (verkehr1 6.12.): ein Wagen steht vor mir, wenn seine Mitte vor meiner liegt — ein
            // Leib schon, wenn er bis an mein Heck reicht. Bis hier zählte auch der Wagen, dessen Mitte bis zu einem halben Wagen
            // hinter meiner lag: lagen zwei ineinander, sah jeder den anderen vorn, und beide standen für immer (am Markt Daetert
            // Wagen 0 und 6, 1,8 m Mitte zu Mitte, jeder „wartet auf“ den anderen, v 0, Weg 0, δ 84 s)
            if (a.quer > quer + m || a.s < (art === "wagen" ? 0 : -W.hl)) return;
            // DER KREIS IM WARTEN LÖST SICH (verkehr1 6.12.): an einer Einmündung liegt die Mitte des Nachbarn auf beiden Linien vorn;
            // wartet der vor mir (über die Kette seines Wartens) schon auf mich, fährt von diesem Kreis der mit der kleinsten Nummer
            // — die anderen warten, bis er fort ist (am Markt Daetert: drei Kreise, zwei Wagen je Kreis, alle 84 s und länger)
            if (art === "wagen") {
                let [o, min] = [wer, Math.min(W.nr, wer.nr)];
                for (let n = 0; o && o.warte && n < S.verkehr.wagen.length; n++) {
                    o = o.warte.wer;
                    if (o === W) {
                        if (W.nr === min) return;
                        break;
                    }
                    if (o && o.nr !== undefined) min = Math.min(min, o.nr);
                }
            }
            // DER WAGEN WEICHT DEM LEIB AUS (verkehr2 6.12., das Gesetz des Fahr-Satzes `_verkehrUmfahren` im Modus der Funktion):
            // steht ein Leib in seiner Bahn, schert er um ihn aus
            // (zur nähern Seite, trägt sie nicht: zur anderen, je höchstens `umfahrMaxM`), so weit, dass
            // zwischen Flanke und Kapsel `seitM` samt `umfahrRandM` bleibt, wenn seine Flanke dort auf der Fahrbahn bleibt
            // (`_verkehrAufSpur` ohne Rand) und die Rampe vor ihm Platz hat; sonst hält er vor ihm. Bis hier hielt jeder Wagen vor
            // dem Spieler auf der Straße und mit ihm alle dahinter: an der Marktstraße Daetert (drei Linien auf einer Straße)
            // warteten 10 von 11
            if (art === "leib") {
                const U = W.umfahr;
                const noetig = W.hw + R + V.seitM + V.umfahrRandM;
                if (U && U.wer === wer && Math.abs(a.q - U.o) >= noetig - 0.05) return;
                if (!U && a.s - (W.hl + R + 1) >= V.umfahrRampeM) {
                    const Lq = P.L;
                    const sAbs = (((s + a.s) % Lq) + Lq) % Lq;
                    const ort = AnazhRealm._verkehrLage(P, AnazhRealm._verkehrZeitBei(P, sAbs).tau);
                    const [nx, nz] = [Math.cos(ort.gier), -Math.sin(ort.gier)];
                    const flanke = (o) => {
                        const f = o + Math.sign(o) * W.hw;
                        return this._verkehrAufSpur(S, ort.x + nx * f, ort.z + nz * f, -R);
                    };
                    // (zur Seite, die weniger ausschert; trägt sie die Flanke nicht, zur anderen)
                    const wahl = [a.q - noetig, a.q + noetig].sort((u, w) => Math.abs(u) - Math.abs(w));
                    const o = wahl.find((u) => Math.abs(u) <= V.umfahrMaxM && flanke(u));
                    if (o !== undefined) {
                        W.umfahr = { wer, s: sAbs, o, kern: W.hl + R + 1 };
                        S.verkehr.zahl.umfahren = (S.verkehr.zahl.umfahren || 0) + 1;
                        return;
                    }
                }
            }
            const gap = art === "wagen" ? bahnFrei(wer) : a.s - W.hl - halb;
            if (gap === Infinity) return;
            if (gap <= 0 && art === "wagen") {
                // (Leib in Leib: einmal je Paar und Warten gezählt — der Leser der Durchdringungen, `_verkehrKennwert`)
                const w = W.warte;
                const merk = w ? w.stoss || (w.stoss = new Set()) : null;
                if (merk && !merk.has(wer)) {
                    merk.add(wer);
                    S.verkehr.zahl.stoss.wagen++;
                }
            }
            if (gap <= 0 && art === "leib") {
                const w = W.warte;
                const merk = w ? w.stoss || (w.stoss = new Set()) : null;
                if (merk && !merk.has(wer)) {
                    merk.add(wer);
                    S.verkehr.zahl.stoss.leib++;
                }
            }
            if (gap < best.gap) best = { gap, wer, art };
        };
        for (const b of S.liste || []) {
            const g = b.leib;
            if (!g || b.drinnen || b.amSteuer || b.wagenLeib || !g.visible) continue;
            pruefe(g.position.x, g.position.z, R, W.hw + R + V.seitM, b, "leib");
        }
        const pm = this.state.playerMesh;
        const pl = this.state.player;
        if (pm && !(pl && W.entry && pl.mountedArch === W.entry.id)) pruefe(pm.position.x, pm.position.z, R, W.hw + R + V.seitM, null, "leib"); // prettier-ignore
        for (const O of S.verkehr.wagen)
            if (O !== W && O.entry && (O.zustand === "faehrt" || O.fernBild))
                pruefe(O.entry.position.x, O.entry.position.z, O.hl, W.hw + O.hw + V.seitM, O, "wagen");
        return best;
    }

    // DIE ERSTE FAHRT (die Ankunft: der Tag ist f(Same, t), auch für den, den keiner sah): der Wagen steht nicht am Platz, sondern
    // so weit auf seiner Route, wie sein Same sagt (`ankunft` × die Länge der Route), mindestens `ankunftAbstandM` von jedem
    // anderen Wagen und außerhalb jedes Orts, den einer zur Zeit befährt — sonst `ankunftSchrittM` weiter, und wo keiner
    // trägt, fährt er vom Platz.
    // AUS DEM FAHRPLAN (`fp`, `_verkehrWo`): der Punkt seiner Linie, der der Lage der Funktion am nächsten liegt — immer dort, keine
    // Suche um sie (EINE Lage-Quelle: den Ort hält der Fahrplan frei, `_verkehrVersatz`); er fährt mit dem Tempo der Funktion los.
    // Ein Wagen, der fern fährt (`W.fern`), steht an keinem Ort der Straße (sein Bild ruht am Platz), er zählt nie als anderer.
    _verkehrAnkunft(S, W, fp) {
        const V = AnazhRealm.VERKEHR;
        const F = W.F;
        const e = W.entry;
        const fz = e._fahr;
        if (!F || !fz) return;
        // jeder andere Wagen, auch der am Platz (er fährt gleich los oder steht dort bis zum Abend)
        const andere = S.verkehr.wagen.filter((o) => o !== W && o.entry && !o.fern);
        let s0 = F.lang * (0.15 + 0.7 * W.gen.axis("ankunft"));
        if (fp) {
            let [k, d] = [0, Infinity];
            for (let j = 0; j < F.pts.length && F.bogen[j] < (fp.bisM || 60); j++) {
                const q = Math.hypot(F.pts[j].x - fp.x, F.pts[j].z - fp.z);
                if (q < d) [k, d] = [j, q];
            }
            s0 = F.bogen[k] + 1e-3; // (am Punkt k selbst, nicht am Stück davor)
        }
        const reihe = fp
            ? [s0]
            : Array.from({ length: 24 }, (_, n) => s0 + n * V.ankunftSchrittM).filter((s) => s < F.lang - 30);
        for (const s of reihe) {
            const frei = !fp; // (aus dem Fahrplan steht er an der Lage der Funktion)
            let i = 0;
            while (i + 1 < F.pts.length - 1 && F.bogen[i + 1] < s) i++;
            const q = F.pts[i];
            const r = F.pts[i + 1];
            if (
                frei &&
                andere.some((o) => Math.hypot(o.entry.position.x - q.x, o.entry.position.z - q.z) < V.ankunftAbstandM)
            )
                // prettier-ignore
                continue;
            // kein Leib und kein Stand eines Bewohners unter ihm (wer dort steht, geht oder noch hinkommt, stünde in der Hülle).
            // WER NOCH ANKOMMT, STEHT NIRGENDS (w28-verkehr-takt, mensch.K2: der Tag nach dem Sprung ist f(Same, t)): sein Leib
            // steht, wo er VOR dem Sprung stand — das Raster der Leiber führt ihn nicht (`_bewohnerRasterLage`, seit heil-wackler),
            // der Wagen sah ihn hier weiter. Der Fahrer steigt in der Reihe der Liste ein, die Köpfe hinter ihm kommen erst an:
            // stand einer von ihnen vor dem Sprung auf dem Punkt des Samens, rückte der Wagen weiter oder blieb am Platz, und die
            // Stunde danach hing an der Vorgeschichte der Seite (stadt-voll 10 Uhr, vier Läufe desselben Stands: Wagen 16 begann
            // 82,9 · 0 · 0 · 98,0 m auf seiner Route; fahrend je Minute 67 · 67 · 48 · 39 · 39 · 52 m, im Zug 28)
            const nah = (o) => o && Math.hypot(o.x - q.x, o.z - q.z) < W.hl + 1;
            const unter = (b) =>
                (b.leib && !b.drinnen && !b.amSteuer && !b.ankunft && nah(b.leib.position)) ||
                AnazhRealm.BEWOHNER.staende.some((k) => nah(b.orte[k]));
            if (frei && S.liste.some(unter)) continue;
            // (aus dem Fahrplan steht er auch in einem Ort: den hält der Versatz frei, und wer drinnen steht, fährt zuerst hinaus —
            // `_verkehrZonen`, `drinnen`; bis hier rückte er hinter jeden Ort, ein Sprung von median 9,4 m, bis 24 m an Huagbog)
            if (frei && !fp && W.zonen.some((z) => s + W.hl >= z.ein - 2 && s - W.hl <= z.aus + 2)) continue;
            const fahrt = Math.atan2(r.x - q.x, r.z - q.z);
            Object.assign(fz, { x: q.x, z: q.z, yaw: fahrt - Math.PI / 2, ...AnazhRealm.VERKEHR_STEHT, y: NaN });
            // mit dem Tempo der Funktion (längs, der Fahr-Satz nimmt es auf); den Sprung des Eintritts zählt `_verkehrEinsteigen`
            if (fp) [fz.vlong, fz.speed] = [fp.v, fp.v];
            e._rideYaw = fahrt;
            e.position.x = q.x;
            e.position.z = q.z;
            const { vc } = AnazhRealm._fahrSchrittGesetz();
            vc.fahrStand(fz, e._fahrSatz, this._fahrBoden(e), 0);
            if (Number.isFinite(fz.y)) this._wagenLage(e, fz);
            // der neue Platz gestempelt (kein Beweger); der nächste Fahr-Schritt stempelt mit seinem Rand (`_wagenSchritt`)
            this._blockerBewegt(e, e.blockerAABBs ? 0 : undefined);
            if (e.blockerAABBs) {
                this._populateBlockerAABBs(e);
                e._blockerStampAt = null;
            }
            [F.i, F.s] = [i, F.bogen[i]];
            W.ankunftOrt = { x: q.x, z: q.z, s: Math.round(s) };
            for (const z of W.zonen) if (z.aus + W.hl < s) z.weg = true;
            this._verkehrBild(e);
            return;
        }
    }

    // DER FAHRER FÄHRT HEIM (sein Soll ging vom Werk): die Route, die er voraus hat, fährt er zu Ende; was sie danach verlängert,
    // ist der kürzeste Weg über die fahrbaren Strecken zur Wende seines Platzes und dort in den Platz (`_verkehrZuege`).
    _verkehrHeim(S, W) {
        W.heim = true;
        W.heimWeg = this._verkehrWegZu(S, W.ki);
    }

    // DAS ZIEL DER FAHRT (Leiter mensch.netz.verkehr: jeder Wagen erreicht sein Ziel): eine Wende der Stadt außer der, an der er ist (`von`)
    // — dorthin fährt er den kürzesten Weg (`_verkehrWegZu`), durch ihren Kreis, dann zur nächsten. Bis hier wählte der Same an
    // jeder Kreuzung eine Strecke: der Wagen fuhr, kam aber nirgends an.
    // DIE LIEFERUNG WÄHLT (handel S1, `_verkehrLieferung`): wer eine Lieferung fährt, fährt im Wechsel zur Wende seines Werks und
    // seines Stands (`lieferung.plan`, gesetzt beim Einsteigen aus seinem Bestand, koerper `bestandZiel`). Jede geplante Wende geht
    // in die Folge seiner Ziele (`zielFolge`): die Ankunft liest sie in derselben Folge.
    // JEDE FAHRT HAT IHREN ANLASS (Leiter mensch.netz.verkehr S2, „Verkehr mit Anlass“; `_verkehrAnlass`): wer liefert, fährt
    // zum Werk, um zu laden, und zum Stand, um abzuladen — liegt das Ziel seines Plans dort, wo er schon ist, fährt er gleich
    // das andere Stück (an `von` lädt bzw. lädt er ab, sobald er ankommt, `_verkehrLieferAn`); wer nichts liefert, fährt die
    // LINIE seiner Stadt (`VK.runde`, `_verkehrRundeLegen`): von Wende zu Wende in der Folge der Runde, jede mit den Häusern, deren
    // nächste sie ist. Kein Ziel fällt mehr aus dem Würfel. Bis hier wählte der Same des Wagens die Wende, wo er nichts lieferte
    // oder sein Plan dort lag, wo er war (Meisterkarte 2: „Fahrer würfelt eine Wende“; die Wagen der Dörfer an der 4851 am
    // 5.12. fuhren alle ohne Lieferung) — der Wagen fuhr, aber zu nichts.
    _verkehrZielNeu(S, W, von) {
        const VK = S.verkehr;
        const A = AnazhRealm._verkehrAnlass(von, [...VK.wenden.keys()], W.lieferung, VK.runde);
        if (!A) return;
        W.zielN++;
        if (W.lieferung && A.plan) W.lieferung.plan = A.plan;
        W.ziel = A.ki;
        W.anlass = A;
        VK.zahl.anlass[A.art] = (VK.zahl.anlass[A.art] || 0) + 1;
        W.zielFolge.push(W.ziel);
        W.zielWeg = this._verkehrWegZu(S, W.ziel);
        S.verkehr.zahl.ziele.gesetzt++;
    }

    // ANGEKOMMEN (die Wende seines Ziels liegt hinter ihm, `_verkehrZonen`; heim: er parkt): die Fahrt ist gezählt — ihre Dauer in
    // der Uhr seines Wagens (`W.uhr`, die Zeit seiner Sim-Schritte), die längste je Stadt; die nächste beginnt hier.
    _verkehrAngekommen(S, W) {
        const Z = S.verkehr.zahl.ziele;
        const d = W.uhr - W.fahrtAb;
        W.ziele++;
        Z.erreicht++;
        if (d > Z.laengsteS) Z.laengsteS = d;
        W.fahrtAb = W.uhr;
    }

    // DER FAHRER STEIGT AUS (der Wagen steht auf seinem Platz — oder sofort: die Uhr sprang, `_tickBewohner` stellt ihn neu): der
    // Wagen wird wieder Wand (die Wache erfährt seinen Stand), der Leib steht neben der Tür (sein Werk, `orte.werk`) in der
    // Ruhe der Vorlage und gehört wieder dem Gedränge; sein Weg beginnt dort (`stand`).
    _verkehrAussteigen(S, b, sofort = false) {
        const W = b.wagen;
        if (!W) return;
        if (sofort && W.zustand === "faehrt") {
            const e = W.entry;
            const fz = e._fahr;
            const p = W.park;
            Object.assign(fz, { x: p.x, z: p.z, yaw: p.fahrt - Math.PI / 2, ...AnazhRealm.VERKEHR_STEHT, y: NaN });
            e._rideYaw = p.fahrt;
            e.position.x = p.x;
            e.position.z = p.z;
            const { vc } = AnazhRealm._fahrSchrittGesetz();
            vc.fahrStand(fz, e._fahrSatz, this._fahrBoden(e), 0);
            if (Number.isFinite(fz.y)) this._wagenLage(e, fz);
            this._verkehrParken(S, W);
            W.ankunft = true; // die Uhr sprang: seine nächste Fahrt beginnt, wo sein Tag ihn sähe
        }
        const g = b.leib;
        b.amSteuer = false;
        if (W.entry && W.entry._passagiere) W.entry._passagiere.delete(g);
        if (!g) return;
        const rig = g.userData.rig;
        if (rig && rig._sitzLage) this._sitzLageLoesen(rig);
        this._animateHuman(g, 0, 0, false, false, null);
        const werk = b.orte.werk;
        this._bewohnerStellen(b, g, werk.x, werk.z);
        g.rotation.set(0, werk.blick, 0);
        g.visible = false;
        this._leibMatrix(g);
        Object.assign(b, { stand: werk, da: b.ziel === werk, weg: null, tagVon: null, zielUhr: NaN, lageNeu: true });
        this._bewohnerRasterLage(S, b);
        this._bewohnerWecken(S, b); // sein Takt geht ab hier wieder im Gedränge
        W.sitzt = false;
    }

    // DER WAGEN PARKT: er steht (Federn null, die Ebene seiner Räder), seine Orte gibt er frei, er wird Wand der Wege.
    _verkehrParken(S, W) {
        const e = W.entry;
        const fz = e._fahr;
        Object.assign(fz, AnazhRealm.VERKEHR_STEHT, {
            vy: 0,
            fNick: 0,
            fNickV: 0,
            fWank: 0,
            fWankV: 0,
            fHub: 0,
            fHubV: 0,
        });
        for (const Z of S.verkehr.zonen) {
            AnazhRealm._verkehrLos(Z, W);
            AnazhRealm._verkehrReihe(Z, W, false);
        }
        W.zustand = "steht";
        W.zonen = [];
        W.letzter = null;
        W.F = null;
        [W.folgt, W.folgtLeg, W.warte] = [false, undefined, null];
        [e._verkehrFaehrt, e._verkehrFern] = [false, false]; // (er steht: die Wache der Wege hört ihn ankommen, `_blockerImGang`)
        this._archFahrt(e, false);
        this._blockerBewegt(e, e.blockerAABBs ? 0 : undefined); // er steht: sein Platz ohne Rand, kein Beweger
        if (e._fahrAchseX) this._wagenGrund(e); // der Halm weicht dem geparkten Wagen
        if (e.blockerAABBs) {
            this._populateBlockerAABBs(e);
            e._blockerStampAt = null;
        }
        this._verkehrBild(e);
    }

    // DER SPRUNG DER UHR (`_tickBewohner`, mensch.K2: der Tag danach ist f(Same, t)) trifft auch den Wagen: wer am Steuer sitzt,
    // steigt aus, jeder Wagen steht frisch auf seinem Platz (ein neuer Fahr-Zustand, der Fahrer ohne Gas und Lenkung), seine nächste
    // Fahrt beginnt, wo sein Tag ihn sähe (`ankunft`), die Ziele und Züge seines Samens zählen von vorn, sein Takt steht wie beim
    // Anlegen, und kein Warten, Stehen oder Umfahren der Fahrt davor bleibt. Bis w13-verkehr-heil trug der Wagen seine Geschichte
    // über den Sprung (Lenkwinkel, Zähler des Samens, Takt): wer vorher öfter fuhr, wählte danach ein anderes Ziel, und dieselbe
    // Stunde fuhr je Lauf anders (die Linse VK um 10 Uhr: drei Läufe desselben Stands, drei Urteile).
    _verkehrSprung(S) {
        const { vc } = AnazhRealm._fahrSchrittGesetz();
        for (const W of S.verkehr.wagen) {
            if (W.b.amSteuer) this._verkehrAussteigen(S, W.b, true);
            const [e, p] = [W.entry, W.park];
            if (W.fernBild) this._archFahrt(e, false); // (das Bild, das der Funktion folgte, steht wieder am Platz)
            [e._rideYaw, e.position.x, e.position.z] = [p.fahrt, p.x, p.z];
            const fz = (e._fahr = vc.fahrZustand(p.x, p.z, p.fahrt - Math.PI / 2));
            vc.fahrStand(fz, e._fahrSatz, this._fahrBoden(e), 0);
            if (Number.isFinite(fz.y)) this._wagenLage(e, fz);
            const folgeH = (W.nr % AnazhRealm.VERKEHR.folgeTakt) * AnazhRealm.FIXED_DT; // wie beim Anlegen
            Object.assign(W, {
                T: { gas: 0, bremse: 0, lenken: 0, handbremse: true },
                ankunft: true,
                zielN: 0,
                anlass: null,
                zugN: 0,
                ...{
                    fern: false,
                    fernBild: false,
                    fernStempel: null,
                    fernStand: null,
                    schichtN: NaN,
                    folgt: false,
                    folgtLeg: undefined,
                    warte: null,
                    // DAS WARTEN SPRINGT NICHT MIT (netz-16, der Schöpfer an Nami: „sie fahren ineinander, zwei wagen“): δ ist das
                    // Warten der Fahrt davor (`_verkehrWarteEnde`) — nach dem Sprung fährt jeder Wagen die Funktion seines Samens,
                    // f(t − 0), wie der Versatz sie frei hielt (Treffen 0). Bis hier trug δ über jeden Sprung: an der 4851 nach
                    // jedem Stellen der Uhr auf 12:00 Wagen 0 δ 251,2 s, Wagen 2 δ 259,7 s. Die Kolonne fährt Leib an Leib (Platz 0
                    // und 1, 4,6 s): liegt δ des Kopfs um 1 s über dem des Folgenden, decken sich ihre Hüllen 422 s je Takt, ab
                    // 5 s liegen sie auf 0,01 m übereinander (Nami, node, `_verkehrLage` je halbe Sekunde)
                    delta: 0,
                },
            });
            Object.assign(W, { takt: W.nr, denk: 0, folgeH, dtAcc: 0, aufgeschoben: false, kurz: false, heim: false });
            Object.assign(W, {
                leibS: 0,
                warteS: 0,
                stehtS: 0,
                festOrt: null,
                kriechS: 0,
                kriechOrt: null,
                umfahr: null,
                weicht: null,
                gesperrt: false,
                durch: null,
                wartet: null,
            });
            Object.assign(W, {
                vorne: null,
                vorder: null,
                grund: null,
                wer: null,
                platzLeib: null,
                bildRuht: false,
                bildAlt: true,
                // das gleitende Bild (`_verkehrGleit`): die Spur der Zustände, die Uhr des Bilds, die Lage dieses Bilds, wo es steht
                ...{
                    spur: null,
                    bildD: NaN,
                    bildR: NaN,
                    gleit: null,
                    gleitJetzt: null,
                    bildOrt: null,
                    bildSieht: false,
                },
            });
        }
    }

    // DIE ROUTE IM VORAUS: die nächsten Züge (Strecke in einer Richtung, Wende, aus dem Platz, in den Platz) nach dem letzten
    // (`W.letzter`; keiner: aus dem Platz), bis `vorausM` Meter neu sind. Nach einer Strecke an einer Kreuzung die Strecke des
    // kürzesten Wegs zu seinem Ziel (`W.zielWeg`; trägt der Abbieger sie nicht, wählt der Same eine der anderen fahrbaren, nie
    // zurück), am Ende die Wende — ist sie sein Ziel, trägt ihr Zug es (`ziel`) und das nächste gilt; heim (`W.heimWeg`) der
    // kürzeste Weg zur Wende seines Platzes, dort hinein — dann endet die Route.
    _verkehrZuege(S, W) {
        const V = AnazhRealm.VERKEHR;
        const VK = S.verkehr;
        const neu = [];
        let vor = 0;
        const legen = (m) => {
            m.pts = this._verkehrZugPunkte(S, W, m);
            m.zonen = this._verkehrZugZonen(S, m);
            for (let i = 1; i < m.pts.length; i++)
                vor += Math.hypot(m.pts[i].x - m.pts[i - 1].x, m.pts[i].z - m.pts[i - 1].z);
            neu.push((W.letzter = m));
        };
        if (!W.letzter) legen({ art: "aus", ki: W.ki });
        for (let n = 0; vor < V.vorausM && n < 64 && W.letzter.art !== "ein"; n++) {
            const m = W.letzter;
            if (m.art === "aus" || m.art === "wende") {
                const si = VK.kp[m.ki].strecken.find((x) => VK.strecken[x].fahrbar);
                legen({ art: "strecke", si, dir: VK.strecken[si].a === m.ki ? 0 : 1 });
                continue;
            }
            const s = VK.strecken[m.si];
            const ki = m.dir === 0 ? s.b : s.a;
            if (VK.kp[ki].ende) {
                const ziel = !W.heim && ki === W.ziel;
                legen(W.heim && ki === W.ki ? { art: "ein", ki } : { art: "wende", ki, ziel });
                if (ziel) this._verkehrZielNeu(S, W, ki);
                continue;
            }
            // die Abbieger des Netzes in seiner Richtung (`VK.folge`) und der kürzeste zu seinem Ziel (`_verkehrWegZu`); trägt
            // keiner das Ziel (es liegt außer dem Netz — nie im stark zusammenhängenden Teil), irrt er, gezählt (`zahl.irrweg`)
            const an = VK.folge[2 * m.si + m.dir].map((y) => y >> 1);
            const zu = W.heim ? W.heimWeg : W.zielWeg;
            let si = zu ? zu.get(2 * m.si + m.dir) : undefined;
            if (si === undefined || !an.includes(si)) {
                VK.zahl.irrweg++;
                si = an[Math.floor(W.gen.axis("zug" + W.zugN++) * an.length) % an.length];
            }
            if (si === undefined) break;
            // durch die Kreuzung der Weg des Gesetzes (gerade oder im Bogen, `wege`)
            const vor = (VK.kp[ki].wege || {})[m.si + ">" + si] || [];
            legen({ art: "strecke", si, dir: VK.strecken[si].a === ki ? 0 : 1, vor, von: m.si });
        }
        return neu;
    }

    // DER WEG ZUR WENDE `ki` (heim zur Wende seines Platzes, `_verkehrHeim`; zum Ziel der Fahrt, `_verkehrZielNeu`) im Netz in
    // seiner Richtung (`VK.folge`, Strecke × Richtung): je Zustand die Strecke, über die der kürzeste Weg aus seinem Ende zu ihr
    // geht — rückwärts von den Zuständen, die in ihr Ende fahren (Dijkstra über die Vorgänger `VK.vor`), je Wende einmal: das
    // Netz steht. Bis hier zählte die Richtung nicht (Dijkstra über die Knotenpunkte): verbot das Gesetz der Kreuzung den
    // Abbieger, wählte der Same, und der Wagen irrte.
    _verkehrWegZu(S, ki) {
        const VK = S.verkehr;
        const memo = VK.wegZu || (VK.wegZu = new Map());
        if (memo.has(ki)) return memo.get(ki);
        const nZ = VK.folge.length;
        const lang = (z) => VK.strecken[z >> 1].laenge;
        const dist = new Float64Array(nZ).fill(Infinity);
        const offen = [];
        for (let z = 0; z < nZ; z++) {
            const s = VK.strecken[z >> 1];
            if (VK.folge[z].length && (z & 1 ? s.a : s.b) === ki) [dist[z], offen[offen.length]] = [lang(z), z];
        }
        while (offen.length) {
            offen.sort((a, b) => dist[b] - dist[a]);
            const z = offen.pop();
            for (const y of VK.vor[z])
                if (dist[z] + lang(y) < dist[y]) {
                    dist[y] = dist[z] + lang(y);
                    offen.push(y);
                }
        }
        const ueber = new Map();
        for (let z = 0; z < nZ; z++) {
            let b = -1;
            for (const y of VK.folge[z]) if (dist[y] < (b < 0 ? Infinity : dist[b])) b = y;
            if (b >= 0) ueber.set(z, b >> 1);
        }
        memo.set(ki, ueber);
        return ueber;
    }

    // DIE PUNKTE EINES ZUGS: die Spur der Strecke in seiner Richtung; die Bahn der Wende; aus dem Platz (vorwärts auf den Kreis,
    // den Bogen bis zum Übergang der Wende `aus` in die Spur) und in ihn (über den Übergang `ein` an den Kreis, den Bogen bis vor den
    // Platz, auf ihn). Zwischen Platz und Kreis
    // fährt er den Bogen SEINES Wendekreises (`VK.wendeR` seiner Gattung, `_verkehrPlatzBogen`), der in der Richtung des Platzes
    // beginnt (endet): so fährt ihn der Wagen — und der Wagen im Platz vor (hinter) ihm steht auf ihm, er wartet, bis der fort
    // ist. Bis hier lief die Sehne zum Kreis 48° aus dem Stand: der Wagen fuhr geradeaus in den Platz vor ihm (23 Uhr, die Wende
    // der Metropole: 92 und 123 Berührungen).
    _verkehrZugPunkte(S, W, m) {
        const VK = S.verkehr;
        if (m.art === "strecke") {
            return (m.vor || []).concat(this._verkehrSpur(VK, VK.strecken[m.si], m.dir));
        }
        const w = VK.wenden.get(m.ki);
        if (m.art === "wende") return w.bahn;
        const pk = W.park;
        const kreis = (a) => ({ x: w.x + Math.cos(a) * w.r, z: w.z + Math.sin(a) * w.r });
        const um = (a, b) => {
            let d = (b - a) * w.dreh;
            d -= Math.floor(d / (2 * Math.PI)) * 2 * Math.PI;
            return d;
        };
        const [tx, tz] = [Math.sin(pk.fahrt), Math.cos(pk.fahrt)];
        const bogen = (s) => this._verkehrPlatzBogen(w, pk, s, VK.linieR.get(W.fz || W.typ));
        const schritt = AnazhRealm.VERKEHR.platzBogenM / w.r;
        const pts = [];
        if (m.art === "aus") {
            const { B, a } = bogen(1);
            pts.push({ x: pk.x, z: pk.z }, ...B);
            const a0 = a + w.dreh * schritt;
            const span = um(a0, w.aout);
            for (let t = 0; t <= span + 1e-9; t += 1 / w.r) pts.push(kreis(a0 + w.dreh * t));
            pts.push(...w.aus); // vom Kreis über den Übergang der Wende in die Spur hinaus (fachwerk `uebergang`)
            return pts;
        }
        const { B, a } = bogen(-1);
        const span = um(w.ain, a - w.dreh * schritt);
        pts.push(...w.ein); // aus der Spur über den Übergang der Wende an den Kreis
        for (let t = 0; t <= span + 1e-9; t += 1 / w.r) pts.push(kreis(w.ain + w.dreh * t));
        pts.push(...B.reverse());
        pts.push({ x: pk.x, z: pk.z });
        pts.push({ x: pk.x + tx * 0.6, z: pk.z + tz * 0.6 });
        return pts;
    }

    // DER BOGEN ZWISCHEN PLATZ UND KREIS (die Wende `w`, der Platz `pk`, der Wendekreis `R`): vom Platz (vorwärts, s = 1: aus
    // ihm; rückwärts, s = −1: in ihn) der Bogen im Wendekreis zur Seite der Mitte, dann gerade an den Kreis — die Gerade berührt
    // Bogen und Kreis (die äußere Tangente beider: ihre Normale m trägt m · (C − O) = r − R, C die Mitte des Bogens, O die der
    // Wende), so dreht die Linie nirgends enger als R und tritt in der Richtung des Kreises auf ihn — { B: die Punkte des Bogens,
    // je Meter einer, und der Fußpunkt auf dem Kreis; a: sein Winkel am Kreis }. Bis hier endete der Bogen im Wendekreis des
    // Gesetzes (`kurveR` 5,5 m) nach 45° und lief als Sehne quer auf den Kreis: die Linie des Fahrers glättete den Knick über
    // ±kurveM in einen Bogen von 4,3 m, den kein Wagen fährt — der Transporter 8 (Wendekreis 6,83 m) schwang aus seinem Platz an der
    // Wende 746/573 0,88 m neben seine Linie und strich 0,13 m am SUV 17 zwei Plätze vor ihm vorbei, den die Folge an der Linie
    // „frei“ sah (stadt-voll 10 Uhr, Sekunde 3). Leser: die Züge aus dem Platz und in ihn (`_verkehrZugPunkte`, R seiner
    // Gattung) und der Boden der Wende (`_verkehrAnlegen`: Weg und Raster im weitesten Wendekreis).
    _verkehrPlatzBogen(w, pk, s, R) {
        const [tx, tz] = [Math.sin(pk.fahrt), Math.cos(pk.fahrt)];
        const innen = -tz * (w.x - pk.x) + tx * (w.z - pk.z) > 0 ? 1 : -1;
        const [nx, nz] = [-tz * innen, tx * innen];
        const [cx, cz] = [pk.x + nx * R, pk.z + nz * R];
        const al = Math.acos(Math.max(-1, Math.min(1, (w.r - R) / Math.hypot(cx - w.x, cz - w.z))));
        const B = [];
        const n = Math.ceil(al * R);
        for (let k = 1; k <= n; k++) {
            const f = (k * al) / n;
            B.push({
                x: pk.x + nx * R * (1 - Math.cos(f)) + s * tx * R * Math.sin(f),
                z: pk.z + nz * R * (1 - Math.cos(f)) + s * tz * R * Math.sin(f),
            });
        }
        const q = B[B.length - 1];
        const [mx, mz] = [(q.x - cx) / R, (q.z - cz) / R];
        B.push({ x: w.x + mx * w.r, z: w.z + mz * w.r });
        return { B, a: Math.atan2(mz, mx) };
    }

    // DIE GEFAHRENE SPUR einer Strecke in der Richtung `dir` (0: von a nach b) — DER ABZWEIG DER WENDE (fachwerk `verkehrsNetz`:
    // `einAb`, `ausAb`): die Spur in ein Ende endet, wo die Bahn hinein sie verlässt; die Spur aus ihm beginnt, wo die Bahn heraus
    // sie trifft — das Stück dahinter fährt keiner. Leser: die Punkte eines Zugs (`_verkehrZugPunkte`) und die Engen
    // (`_verkehrAnlegen`: ein Ort nur, wo eine gefahrene Spur ihn trägt).
    _verkehrSpur(VK, s, dir) {
        const [wA, wB] =
            dir === 0 ? [VK.wenden.get(s.a), VK.wenden.get(s.b)] : [VK.wenden.get(s.b), VK.wenden.get(s.a)];
        const P = s.spur[dir];
        return P.slice(wA ? wA.ausAb : 0, P.length - (wB ? wB.einAb : 0));
    }

    // DIE ORTE EINES ZUGS, die einer zur Zeit befährt (in seiner Folge, je Ort {Z, dir}): die Kreuzung an seinem Anfang (durch sie
    // führt sein Weg, `vor` — so liegt sie in derselben Linie wie der Zug, der sie durchfährt), dann die Engen der Strecke in ihrer
    // Richtung (dir: wer in derselben Richtung fährt, folgt dem, der schon darin ist); die Wende samt Platz.
    _verkehrZugZonen(S, m) {
        const VK = S.verkehr;
        if (m.art !== "strecke") {
            // DIE BEGEGNUNG DER WENDE (`w.engZonen`, vom Abzweig her): wer hinein fährt (Durchfahrt, in den Platz), durchfährt sie
            // vor der Wende in Richtung 0, wer heraus fährt (Durchfahrt, aus dem Platz), danach in Richtung 1 — dieselbe Enge zweimal
            // in EINEM Zug, die zweite Durchfahrt hinter der ersten (`_verkehrLinie`). Bis hier begegneten sich dort zwei Wagen, die
            // beide den Schlüssel der Wende hielten (die Durchfahrten verträglich): stadt-voll 908/289, 0,08 m bis „Wagen in Wagen"
            const w = VK.wenden.get(m.ki);
            const hin = m.art === "aus" ? [] : w.engZonen.map((Z) => ({ Z, dir: 0 }));
            const her = m.art === "ein" ? [] : w.engZonen.map((Z) => ({ Z, dir: 1 })).reverse();
            return [...hin, { Z: w.zone, dir: null, ziel: !!m.ziel, durch: m.art === "wende" }, ...her];
        }
        const s = VK.strecken[m.si];
        const ki = m.dir === 0 ? s.a : s.b;
        // (durch die Kreuzung sein Weg `wort`, von>nach: wer einen verträglichen fährt, fährt zugleich — `_verkehrZonen`)
        const z = VK.kpZone.has(ki)
            ? [{ Z: VK.kpZone.get(ki), dir: null, wort: m.von === undefined ? null : m.von + ">" + m.si }]
            : [];
        for (const Z of m.dir === 0 ? s.engZonen : s.engZonen.slice().reverse()) z.push({ Z, dir: m.dir });
        return z;
    }

    // DIE ROUTE IM KREIS DER GATTUNG (mensch.netz.verkehr S1): die Punkte der Züge (die Spur, der Abbieger der Kreuzung im Bogen
    // des Stadt-Gesetzes `kurveR` 5,5 m, der Ring der Wende `wendeM` 7 m) fährt ein Wagen, der nie enger dreht als `R` (`linieR`
    // seiner Gattung): je Meter ein Schritt, gelenkt auf den Punkt der Route `R`/2 voraus (Pure Pursuit, Coulter 1992: κ =
    // 2·sin α / d), κ höchstens 1/R — auf einem Bogen weiter als R fährt er ihn genau, in einem engeren schert er nach außen,
    // wie sein Leib es täte. `gier` (die Gier des Wagens, `_rideYaw`) gibt die erste Richtung, sonst die Route. → { pts, meter }:
    // die Route der Linie und der Meter auf ihr zu einem Meter der Punkte (die Fenster der Orte). Bis hier glättete die Linie die
    // Punkte nur über ±kurveM: der Transporter (Wendekreis 6,83 m) fuhr im Abbieger 5,5 m und im Ring 6,57 m — sein Leib lief
    // 1,53 m neben seiner Linie, und die Folge, die an der Linie maß, sah den Wagen daneben „frei“ (stadt-voll 23 Uhr, Wagen 6|16)
    _verkehrImKreis(pts, R, gier) {
        const [P, s] = [[], []];
        for (const q of pts) {
            const p = P[P.length - 1];
            if (!p) {
                P.push({ x: q.x, z: q.z });
                s.push(0);
                continue;
            }
            const d = Math.hypot(q.x - p.x, q.z - p.z);
            const n = Math.ceil(d);
            for (let t = 1; t <= n; t++) {
                P.push({ x: p.x + ((q.x - p.x) * t) / n, z: p.z + ((q.z - p.z) * t) / n });
                s.push(s[s.length - 1] + d / n);
            }
        }
        const n = P.length;
        if (n < 3 || !(R > 0)) return { pts, meter: (m) => m };
        const [voraus, SCHRITT] = [R / 2, 0.999];
        let [x, z, j] = [P[0].x, P[0].z, 0];
        let k0 = 1;
        while (k0 < n - 1 && s[k0] < 1) k0++;
        // die Gier des Wagens (x = sin, z = cos), wenn sie nach vorn zeigt — sonst die Richtung der Route
        let h = Math.atan2(P[k0].z - z, P[k0].x - x);
        if (Number.isFinite(gier) && Math.cos(Math.atan2(Math.cos(gier), Math.sin(gier)) - h) > 0)
            h = Math.atan2(Math.cos(gier), Math.sin(gier));
        const [Q, qs, qm] = [[{ x, z }], [0], [0]];
        for (let schritt = 0; schritt < 3 * n + 50; schritt++) {
            // sein Fußpunkt: der nächste Punkt der Route binnen zweier Vorausweiten vor dem letzten (nie zurück) — neben dem Ring
            // der Wende (er fährt ihn 0,35 m weiter) hielt der Vergleich nur mit dem Nachbarn den Fuß fest, der Punkt fiel hinter ihn
            for (
                let i = j + 1, best = Math.hypot(P[j].x - x, P[j].z - z);
                i < n && s[i] - s[j] <= 2 * voraus + 2;
                i++
            ) {
                const q = Math.hypot(P[i].x - x, P[i].z - z);
                if (q < best) [best, j] = [q, i];
            }
            let t = j;
            while (t + 1 < n && s[t] < s[j] + voraus) t++;
            const [dx, dz] = [P[t].x - x, P[t].z - z];
            const d = Math.hypot(dx, dz);
            const a = Math.atan2(dz, dx) - h;
            const al = Math.atan2(Math.sin(a), Math.cos(a));
            if (t === n - 1 && (d <= 1 || Math.cos(al) <= 0)) break; // am Ende: das letzte Stück fährt er gerade
            // DER PUNKT HINTER IHM: er wendet im vollen Einschlag (κ = 1/R zur Seite des Punkts) — bis hier lenkte 2·sin α / d
            // dort gegen null, und der Wagen fuhr geradeaus fort (Limousine 2217: 1 km über die Wende 904/290 hinaus und zurück)
            const k =
                Math.cos(al) < 0 ? (al < 0 ? -1 : 1) / R : Math.max(-1 / R, Math.min(1 / R, (2 * Math.sin(al)) / d));
            if (Math.hypot(P[j].x - x, P[j].z - z) > 2 * R + voraus) {
                this._bruchMelden(`VERKEHR: die Linie verlor ihre Route bei ${Math.round(x)}/${Math.round(z)} (${Math.round(s[j])} m) — sie fährt die Punkte der Züge`); // prettier-ignore
                return { pts, meter: (m) => m };
            }
            // der Schritt knapp unter einem Meter: die Linie des Fahrers teilt ein Stück über 1 m (`Math.ceil`) in halbe, und ihr
            // Mittel über ±kurveM PUNKTE lief dort über ungleiche Meter — die Linie wellte sich (Transporter 2211: 6,3 m im Bogen 7,35)
            const hm = h + (k * SCHRITT) / 2;
            [x, z, h] = [x + Math.cos(hm) * SCHRITT, z + Math.sin(hm) * SCHRITT, h + k * SCHRITT];
            Q.push({ x, z });
            qs.push(s[j]);
            qm.push(qm[qm.length - 1] + SCHRITT);
        }
        const L = Q[Q.length - 1];
        const ende = P[n - 1];
        const dE = Math.hypot(ende.x - L.x, ende.z - L.z);
        if (dE < 0.5 && Q.length > 1) [Q.pop(), qs.pop(), qm.pop()];
        Q.push({ x: ende.x, z: ende.z });
        qs.push(s[n - 1]);
        qm.push(qm[qm.length - 1] + Math.hypot(ende.x - Q[Q.length - 2].x, ende.z - Q[Q.length - 2].z));
        // der Meter der Linie zu einem Meter der Punkte: der erste Schritt, dessen Fußpunkt ihn erreicht
        const meter = (m) => {
            if (!(m > 0)) return m;
            let [i, o] = [0, qs.length - 1];
            while (i < o) {
                const c = (i + o) >> 1;
                if (qs[c] < m) i = c + 1;
                else o = c;
            }
            return qs[i] >= m ? qm[i] : qm[qm.length - 1] + (m - qs[qs.length - 1]);
        };
        return { pts: Q, meter };
    }

    // DIE LINIE DES FAHRERS (`_fahrerLinie`, dieselbe wie am Steuer des Spielers) aus den Punkten der neuen Züge — am Anfang der
    // Fahrt sie allein (`anfang`), sonst ab dem Wagen der Rest der alten Linie und dahinter sie; ihre Orte (je Ort Ein- und
    // Ausfahrt auf der Linie, in ihrer Folge): die Orte vor ihm, die er noch nicht hinter sich hat, dann die der neuen Züge. Was
    // er hält und nicht mehr vor sich hat, gibt er frei.
    // Jeder Ort gilt im Fenster seines Zugs (`von`–`bis`, Meter der Punkte): die Kreuzung am Ende ihrer Strecke samt dem Weg durch
    // sie, die Enge in ihrer Strecke, die Wende in ihrem Zug — wer an einem Ort vorbeistreift, ehe er ihn durchfährt, fährt dort
    // nicht ohne Schlüssel hindurch.
    _verkehrLinie(S, W, zuege, anfang) {
        const e = W.entry;
        const alt = W.F;
        const pts = [];
        const Z = [];
        let L = 0;
        const dazu = (q) => {
            const p = pts[pts.length - 1];
            if (p) L += Math.hypot(q.x - p.x, q.z - p.z);
            pts.push(q);
        };
        // DER REST DER ALTEN LINIE AUS IHRER ROUTE (`roh`, die Punkte vor der Glättung): bis w13-verkehr-heil glättete jedes Anhängen
        // und jedes Umfahren den schon geglätteten Rest noch einmal über ±`kurveM` — der Ring der Wende (7 m) schrumpfte mit jedem
        // Durchgang zu seiner Mitte, und wer ihn fuhr, fuhr in sein Inneres (stadt-voll 23 Uhr: Wagen 1 stand 2,8 m neben der Mitte
        // der Wende 924/354 vor dem Hang, 35 s ohne Grund)
        if (!anfang && alt) {
            dazu({ x: e.position.x, z: e.position.z });
            for (let i = alt.i + 2; i < alt.roh.length; i++) dazu(alt.roh[i]);
            for (const z of W.zonen)
                if (!z.weg)
                    Z.push({
                        Z: z.Z,
                        dir: z.dir,
                        wort: z.wort,
                        ziel: z.ziel,
                        durch: z.durch,
                        hat: z.hat,
                        von: Math.max(0, z.ein - alt.s) - 3,
                        bis: z.aus - alt.s + 3,
                    });
        }
        for (const m of zuege) {
            const von = L - 3;
            for (const q of m.pts) dazu(q);
            for (const z of m.zonen)
                if (!Z.length || Z[Z.length - 1].Z !== z.Z)
                    Z.push({
                        Z: z.Z,
                        dir: z.dir,
                        wort: z.wort,
                        ziel: z.ziel,
                        durch: z.durch,
                        von,
                        bis: L + 2 * z.Z.r + 5,
                    });
        }
        const G = this._verkehrImKreis(pts, S.verkehr.linieR.get(W.fz || W.typ), e._rideYaw);
        for (const z of Z) [z.von, z.bis] = [G.meter(z.von), G.meter(z.bis)];
        const F = this._fahrerLinie(G.pts, AnazhRealm.VERKEHR.kurveM, AnazhRealm.VERKEHR.stil);
        if (!F) return;
        W.F = F;
        // die Ausscherung je Punkt (`_verkehrFolge`, `rundAn`): der Leib im Bogen (`_verkehrAusscheren`), κ die schärfste Krümmung
        // binnen seiner halben Länge um ihn (höchstens die seines Wendekreises, `VK.wendeR` seiner Gattung) — einmal je Linie, nie
        // je Ecke und Leib
        const kR = S.verkehr.wendeR.get(W.fz || W.typ);
        F.rund = F.k.map((_, i) => {
            let k = 0;
            for (let j = i; j >= 0 && F.bogen[i] - F.bogen[j] <= W.hl; j--) if (F.k[j] > k) k = F.k[j];
            for (let j = i + 1; j < F.k.length && F.bogen[j] - F.bogen[i] <= W.hl; j++) if (F.k[j] > k) k = F.k[j];
            return this._verkehrAusscheren(W, Math.min(2 * k, 1 / kR));
        });
        // DER LEIB AUS SEINER LAGE (fahrzeug-gattungen 2): die neue Linie beginnt am Wagen, sein Leib aber steht, wie er stand.
        // Das Einspur-Modell ohne Schlupf hinten (der Fahr-Satz): die Hinterachse rollt, wohin der Leib zeigt — sie folgt dem
        // Schwerpunkt auf seiner Schleppkurve im Abstand c, die Schräge gegen die Linie fällt je c um 1/e, ihr Grenzwert im Bogen
        // ist asin(c·k) (`_verkehrAusscheren`). Über fünf c (die Schräge ≤ 1 % der ersten) trägt jede Ecke seines Rechtecks so weit
        // über die halbe Breite, wie sie neben dem Stück der Linie um sie liegt — das `rund` an ihrem Fußpunkt, wo es den Bogen
        // übersteigt. Bis hier galt nur der eingeschwungene Bogen: der Transporter 6 umfuhr einen Bewohner, die neue Linie begann
        // 9° neben seiner Gier und bog binnen 2 m weitere 9°, die Ecke am Bug ragte 0,42 m über das Band (stadt-voll 10 Uhr, 824/442)
        // DER FUSS WANDERT (tages-gesetz 2): die Linie trägt je Meter einen Punkt, der Fuß einer Ecke aber geht zwischen zwei
        // Punkten über die Stücke dazwischen — das `rund` der Ecke gilt an jedem Stück von ihrem Fuß am einen Punkt bis zu dem am
        // nächsten (das größere der beiden). Bis hier trug es nur das Stück am Punkt: der SUV 14 stand beim Bau 13,5° schräg, das
        // rund 0,607 lag am Stück 2, 0,29 m weiter lag der Fuß seiner Bug-Ecke auf Stück 3 mit dem rund des Bogens 0,27, und die
        // Ecke ragte 0,374 m über das Band (stadt-voll 10 Uhr, 826/442)
        // DER STARRE LEIB IST DER KASTEN (platz5 9.12., rot am Kopf B7): aus seiner Lage schert nur, was starr am Kasten hängt (`W.kasten`,
        // Bug · Heck · halbe Breite) — das Gespann geht die Linie voraus (`gespannImBogen`) und trägt nur seine Breite in die Bahn (`W.hw`).
        // Bis hier drehte das Rechteck ±hl der Hülle um die Hinterachse: der Planwagen (Bug der Tiere 11,54 m) schwenkte 11,54 m Phantom
        // HINTER seinem Heck (−1,75 m) über die Linie, `rund` am Anfang 7,42 m, und er sah den Nachbarn am Kranz in seiner Bahn (OMEN
        // 9.12. 20:0x, Daetert nach dem Neu-Legen: Wagen 0, 1, 9 kriechen 3 nach 100 s, 0 m ihrer Linie)
        const g0 = e._rideYaw;
        if (!W.kasten) this._verkehrMass(W);
        const K = W.kasten;
        if (Number.isFinite(g0) && W.c > 0 && K) {
            let [hx, hz] = [e.position.x - Math.sin(g0) * W.c, e.position.z - Math.cos(g0) * W.c];
            const n = F.pts.length;
            const fuss = AnazhRealm._verkehrEcken.map(() => null);
            for (let i = 0; i < n && F.bogen[i] - F.bogen[0] <= 5 * W.c + W.hl; i++) {
                const P = F.pts[i];
                const l = Math.hypot(P.x - hx, P.z - hz) || 1;
                const [fx, fz] = [(P.x - hx) / l, (P.z - hz) / l];
                [hx, hz] = [P.x - fx * W.c, P.z - fz * W.c];
                let [j0, j1] = [i, i];
                while (j0 > 0 && F.bogen[i] - F.bogen[j0] < W.hl + 2) j0--;
                while (j1 < n - 1 && F.bogen[j1] - F.bogen[i] < W.hl + 2) j1++;
                for (let ek = 0; ek < AnazhRealm._verkehrEcken.length; ek++) {
                    const [u, w] = AnazhRealm._verkehrEcken[ek];
                    if (!u || !w) continue;
                    const ul = AnazhRealm._verkehrEckeL(K, u);
                    const [x, z] = [P.x + fx * ul + fz * K.hw * w, P.z + fz * ul - fx * K.hw * w];
                    let [bq, bj] = [Infinity, -1];
                    for (let j = j0; j < j1; j++) {
                        const [p, q] = [F.pts[j], F.pts[j + 1]];
                        const [dx, dz] = [q.x - p.x, q.z - p.z];
                        const t0 = ((x - p.x) * dx + (z - p.z) * dz) / (dx * dx + dz * dz || 1);
                        if ((j === 0 && t0 < 0) || (j === n - 2 && t0 > 1)) continue; // ohne Fuß auf der Linie (vor ihrem Anfang, hinter ihrem Ende)
                        const t = Math.max(0, Math.min(1, t0));
                        const d = Math.hypot(x - p.x - dx * t, z - p.z - dz * t);
                        if (d < bq) [bq, bj] = [d, j];
                    }
                    if (bj < 0) continue;
                    const [j0f, r0f] = fuss[ek] || [bj, bq - W.hw];
                    const rf = Math.max(r0f, bq - W.hw);
                    for (let j = Math.min(j0f, bj); j <= Math.max(j0f, bj); j++) if (rf > F.rund[j]) F.rund[j] = rf;
                    fuss[ek] = [bj, bq - W.hw];
                }
            }
        }
        const vorher = W.zonen;
        W.zonen = [];
        // DIE DURCHFAHRT (EIN Gesetz, unten ihr Ende): tritt ein Ort zweimal in die Linie (die Enge vor der Wende hinein und
        // heraus), beginnt die zweite Durchfahrt hinter der ersten
        const nach = new Map();
        for (const { Z: z, dir, wort, ziel, durch, hat, von, bis } of Z) {
            const i0 = nach.has(z) ? nach.get(z) + 1 : 0;
            let i = i0;
            while (i < F.pts.length && F.bogen[i] < von) i++;
            while (i < F.pts.length && F.bogen[i] <= bis && Math.hypot(F.pts[i].x - z.x, F.pts[i].z - z.z) >= z.r) i++;
            if (i >= F.pts.length || F.bogen[i] > bis) continue;
            // die Durchfahrt beginnt, wo die Linie in EINEM Zug in den Kreis tritt — auch vor dem Fenster ihres Zugs: die Bahn heraus
            // der Wende läuft schon im Kreis der Enge, deren Spur sie trifft (stadt-voll, die Wende 741/579: 5 m vor der Mitte der
            // Enge 736/556), und wer dort wartete, wartete in ihr (10 Uhr 521× „ohne Schlüssel im Ort")
            while (i > i0 && Math.hypot(F.pts[i - 1].x - z.x, F.pts[i - 1].z - z.z) < z.r) i--;
            let j = i;
            while (j + 1 < F.pts.length && Math.hypot(F.pts[j + 1].x - z.x, F.pts[j + 1].z - z.z) < z.r) j++;
            // DIE KREUZUNG REICHT, SO WEIT ZWEI BAHNEN DEN RAUM TEILEN (Dresner & Stone: reserviert ist die Fläche, die zwei
            // Bahnen teilen, nie ein Kreis): die Durchfahrt beginnt, wo seine Bahn (halber Wagen samt Ausscheren und `seitM`) der
            // Spur eines ANDEREN Arms näher kommt als deren halbe Breite, und endet, wo sie hinter der Kreuzung wieder frei von
            // jedem anderen Arm liegt — vor ihr hält er dort (die Haltelinie), in ihr hält er sie bis dorthin. Bis w28-verkehr-graph
            // war sie der Kreis des Gesetzes (`K.r`): wo zwei Arme spitz zusammenlaufen, lag die Haltelinie des einen in der Bahn
            // aus der Kreuzung in den anderen — stadt („dorf 7 120"), die Kreuzung am Markt 663/422, Arme West und Nordwest 28°
            // auseinander: die Limousine 2 hielt 0,9 m vor dem Kreis, ihre Ecke 0,54 m neben der Linie des Halters 4 (halbe
            // Breite 0,95), 4 stand in der Kreuzung vor ihr, sie vor 4 — nach 20 s stand der Markt, 3 Ankünfte in 190 s
            if (z.arme && wort) {
                const [arm0, arm1] = wort.split(">").map(Number);
                const breit = W.hw + globalThis.__fachwerkCore.VERKEHR_GESETZ.halbM + AnazhRealm.VERKEHR.seitM;
                const teilt = (k, arm) => AnazhRealm._verkehrArmNah(z, F.pts[k], arm, breit + F.rund[k]);
                while (i > i0 && teilt(i - 1, arm0)) i--;
                while (j + 1 < F.pts.length && teilt(j + 1, arm1)) j++;
            }
            nach.set(z, j);
            // die Wende beginnt eine Wagenlänge vor ihrer Bahn: wer aus ihr in seine Spur einbiegt, hat den Bogen am Ende der
            // Strecke hinter sich, bevor er den Wartenden passiert — bis hier wartete der im Bogen (10 Uhr: beide 40 s, der
            // Wartende 1,21 m neben der Bahn bei 1,31 m Breite samt Bogen)
            const vorlauf = z.art === "wende" ? globalThis.__fachwerkCore.VERKEHR_GESETZ.parkL : 0;
            W.zonen.push({
                Z: z,
                dir,
                wort,
                ziel,
                durch,
                ein: Math.max(0, F.bogen[i] - vorlauf),
                aus: F.bogen[j],
                weg: false,
                hat: !!hat,
            });
        }
        W.zonen.sort((a, b) => a.ein - b.ein);
        // DIE DURCHFAHRT HÄLT, SOLANGE ER ZWISCHEN DEN ORTEN NIE HÄLT (das Gesetz der Kette: wer zwischen zwei Orten nicht halten
        // kann, fährt beide mit einem Schlüssel): verlässt die Linie den Kreis einer Enge und tritt sie wieder in ihn, ohne
        // dazwischen einen Punkt außerhalb jedes Orts seiner Linie zu berühren (der Ring der Wende, deren Bahn hinein und heraus
        // den Kreis kreuzen), reicht die Durchfahrt bis zum letzten Punkt dieses Wiedereintritts — vor der nächsten Durchfahrt
        // desselben Orts (oben, `nach`). Bis hier endete sie am ersten Austritt: an der Wende 994/372 von stadt-voll fuhr die Bahn heraus durch
        // den Kreis der Enge 980,8/366, ohne dass eine Durchfahrt sie trug — Wagen 18 fuhr dort ohne Schlüssel (10 Uhr 207×,
        // 23 Uhr 247×), verdeckt, solange die Kette den Schlüssel der gefahrenen Durchfahrt noch einmal nahm und nie abgab.
        const imOrt = (k) => W.zonen.some((y) => Math.hypot(F.pts[k].x - y.Z.x, F.pts[k].z - y.Z.z) < y.Z.r);
        for (const [n, y] of W.zonen.entries()) {
            if (y.Z.art !== "enge") continue;
            const naechste = W.zonen.slice(n + 1).find((x) => x.Z === y.Z);
            const drin = (k) => Math.hypot(F.pts[k].x - y.Z.x, F.pts[k].z - y.Z.z) < y.Z.r;
            let k = 0;
            while (k < F.pts.length && F.bogen[k] <= y.aus) k++;
            for (; k < F.pts.length && imOrt(k) && !(naechste && F.bogen[k] >= naechste.ein); k++)
                if (drin(k)) y.aus = F.bogen[k];
        }
        // was er hielt und in der neuen Linie nicht mehr hält (keine gehaltene Durchfahrt desselben Orts), gibt er frei
        for (const a of vorher) if (a.hat && !W.zonen.some((z) => z.hat && z.Z === a.Z)) AnazhRealm._verkehrLos(a.Z, W);
    }

    // DAS SOLL-TEMPO EINES WAGENS (m/s): das Tempo seiner Linie im Fahrplan (`P.gesetz.tempoMs`, das Gesetz ihres langsamsten
    // Wagens in ihrer Tempo-Klasse), ohne Linie sein eigenes Fahr-Gesetz (`_verkehrFahrGesetz`: höchstens sein vmax und das Tempo
    // der Stadt). Leser: die Kriech-Wache in `_verkehrSchritt`.
    _verkehrSollMs(VK, W) {
        const V = AnazhRealm.VERKEHR;
        const P = W.fahrplan && VK.fahrplan ? VK.fahrplan.linien[W.fahrplan.li] : null;
        if (P && P.gesetz && P.gesetz.tempoMs > 0) return P.gesetz.tempoMs;
        return W.satz && W.satz.vmax > 0 ? Math.min(V.tempoMs, W.satz.vmax) : V.tempoMs;
    }

    // DER VERKEHR IM SIM-SCHRITT (`_stepFixedSim`, nach dem Nachlauf): je fahrendem Wagen nach seiner Stufe (die Ferne und der
    // Schirm sparen Aufrufe, nie Zeit — derselbe Schritt mit der gesammelten Zeit) der Fahrer (Folge, Orte, `_fahrerSchritt`), der
    // EINE Fahr-Schritt des Kerns, die Lage und das Bild; vorn hängt die Route ihre nächsten Züge an, heim parkt der Wagen am Ende.
    // DIE KOSTEN (Gebot 7: an Schirm und Änderung, nie an der Zahl der Wagen): die Stufe ist die Leiter vom Auge (`VERKEHR.leiter`)
    // und außer dem Blick der Kamera (jenseits der Hülle) mindestens `ausBlick`; höchstens `kappe` Wagen schreiten je Sim-Schritt —
    // wer fällig ist und darüber liegt, schreitet im nächsten mit seiner Zeit, zuerst wer am weitesten hinter seiner Stufe liegt
    // (keiner verhungert), im Blick vor dem Rest. Wer vor ihm fährt, findet die Belegung (`_verkehrBelegung`), nie die ganze Stadt.
    // Bis w13-verkehr-heil schritt jeder Fällige, und jeder fragte jeden (stadt-voll 23 Uhr an der Radeon: CPU-Takt p50 16,5 →
    // 37,3 ms, die Fege-Takte der Nah-Wiese verhungerten über dem Markt)
    _verkehrSchritt(dt) {
        const alle = this._bewohnerSiedlungen;
        const pm = this.state.playerMesh;
        if (!alle || !pm) return;
        this._verkehrBlick = null; // das Frustum der Kamera, einmal je Schritt (`_verkehrImBlick`)
        const V = AnazhRealm.VERKEHR;
        const { vc } = AnazhRealm._fahrSchrittGesetz();
        const p = pm.position;
        const auge = this._lodAuge() || p;
        const pl = this.state.player;
        // DER WAGEN SCHREITET JE BILD, NICHT JE SIM-SCHRITT (Koordinator 6.12., Radeon am Markt Daetert 17:37: `_verkehrSchritt`
        // 4,8 ms je Bild bei 18 Bildern/s — 3,3 Sim-Schritte je Bild, je Wagen und Schritt Kräfte, Stand, Rad im Boden, Wind, Haft
        // und Hülle, 0,10–0,17 ms an der 4851): wie das Wild (`_creatureAnimDiv`) nah höchstens EIN Schritt je Bild mit der Zeit,
        // die er sammelte, fern erst, wenn diese Zeit seine Stufe füllt (`leiter`: k Sim-Schritte) — so ist kein Schritt länger als
        // bisher, nur keiner kürzer als das Bild. Die Kräfte teilt der Kern selbst (`fahrKraefte`: je `reifen.taktHz`). Das Bild
        // ist das des Takts (`_verkehrBildN`); trägt eine Folge von Sim-Schritten keins (ein Lauf ohne `_tickVerkehr`, ein Bild mit
        // mehr als `bildSchritteMax` Schritten), beginnt nach so vielen Schritten ein neues — nah bleibt der Schritt ≤ 4/60 s.
        // Bis hier schritt jeder nahe Wagen in jedem Sim-Schritt (die Leiter zählte Sim-Schritte, nie Bilder)
        const B = this._verkehrSchrittBild || (this._verkehrSchrittBild = { n: NaN, schritte: 0, id: 0 });
        if (B.n !== this._verkehrBildN || ++B.schritte >= V.bildSchritteMax)
            [B.n, B.schritte, B.id] = [this._verkehrBildN, 0, B.id + 1];
        for (const S of alle.values()) {
            const VK = S.verkehr;
            if (!VK || !VK.wagen.length) continue;
            this._verkehrBelegung(VK);
            const faellig = VK.faellig || (VK.faellig = []);
            faellig.length = 0;
            for (const W of VK.wagen) {
                const e = W.entry;
                if (W.zustand !== "faehrt" || !e || !e._fahr || !W.F) continue;
                if (pl && pl.mountedArch === e.id) continue; // der Spieler sitzt am Steuer: der Ritt führt
                W.dtAcc += dt;
                // (der Wagen der Funktion urteilt über Blick und Stufe einmal je Bild — seine Lage ändert nur die Stunde des Bilds)
                if (W.folgt && W.folgtN === this._verkehrBildN) continue;
                W.d2 = (e.position.x - p.x) ** 2 + (e.position.z - p.z) ** 2;
                const a2 = (e.position.x - auge.x) ** 2 + (e.position.z - auge.z) ** 2;
                let k = 1;
                for (const [m, n] of V.leiter) if (a2 >= m * m) k = n;
                // DAS LETZTE BILD ZÄHLT MIT (w28-verkehr-bild): wer außer Blick fuhr, ließ sein Bild am Rand des Blicks stehen — dreht
                // die Kamera, stand dort ein Wagen, der längst weiterfuhr (Werkbank am Messort stadt: Bild 17–94 m neben der Lage
                // dreier Wagen außer Blick). Steht sein Bild im Blick, zeichnet er nach und verlässt ihn (`bildSieht`, nur das Bild —
                // die Stufe des Schritts liest die Lage allein, `imBlick`: die Sim ist f(Same, t), nie f(was gezeichnet war))
                W.imBlick = this._verkehrImBlick(e.position, W.hl + 1);
                W.bildSieht = W.imBlick || (W.bildAlt && !!W.bildOrt && this._verkehrImBlick(W.bildOrt, W.hl + 1));
                if (!W.imBlick && W.d2 >= V.huelleM * V.huelleM) k = Math.max(k, V.ausBlick);
                W.k = k;
                if (W.folgt) W.folgtN = this._verkehrBildN;
                if (!W.aufgeschoben && (W.schrittBild === B.id || W.dtAcc < k * AnazhRealm.FIXED_DT - 1e-9)) continue;
                W.schrittBild = B.id;
                faellig.push(W);
            }
            if (faellig.length > V.kappe) {
                // der Verzug: die gesammelte Zeit je Schritt seiner Stufe — wer aufgeschoben wurde, liegt vorn
                faellig.sort((a, b) => b.dtAcc / b.k - a.dtAcc / a.k || b.imBlick - a.imBlick);
                for (let n = V.kappe; n < faellig.length; n++) faellig[n].aufgeschoben = true;
                VK.zahl.aufgeschoben = (VK.zahl.aufgeschoben || 0) + faellig.length - V.kappe;
                faellig.length = V.kappe;
            }
            for (const W of faellig) {
                W.aufgeschoben = false;
                const e = W.entry;
                const [d2, k] = [W.d2, W.k];
                const h = W.dtAcc;
                W.dtAcc = 0;
                W.uhr += h; // die Uhr des Wagens: die Dauer jeder Fahrt (`_verkehrAngekommen`)
                // DER WAGEN DER FUNKTION IST f(Uhr), KEIN SCHRITT (Gebot 7; verkehr1 6.12.): die Stunde steht über alle Sim-Schritte
                // eines Bilds still (dirigent-takt: `tickDayNight` vor `_loopFixedStep`), also stellt ihn höchstens EIN Ruf je
                // Bild (`folgtN`) — den gesehenen der Takt des Bilds (`_tickVerkehr`, nach allen Schritten, zur Stunde des Bilds),
                // den ungesehenen der erste Schritt des Bilds, in der Leiter seiner Stufe. Bis hier stellte und zeichnete jeder
                // Schritt und der Takt ihn noch einmal an dieselbe Lage: am Markt Daetert (11 Wagen, 17 Bilder/s) 49,7 Rufe je Bild
                if (W.folgt && (W.bildSieht || this._blaseDrin(e.position.x, e.position.z))) continue;
                if (this._verkehrFolgt(S, W)) continue; // (wer der Funktion folgt, schreitet nicht im Fahr-Satz)
                let F = W.F;
                // DER FAHRER SIEHT (Folge, Orte) je `folgeTakt` Sim-Schritte seiner Zeit (nah und fern: wer fern seltener schreitet,
                // sieht in seinem Schritt, sobald die Zeit voll ist — bis hier sah der Wagen zwischen 40 und 100 m öfter als der nahe)
                // und LENKT nah jeden `denkTakt`-ten Schritt — die Physik und das Bild tragen jeden (Lehre 25: 50 ms Blick bei 30 km/h
                // sind 0,42 m, die Haltelinie fragt `frageM` voraus; der Wagen fährt glatt); fern lenkt er in jedem seiner Schritte
                W.folgeH = (W.folgeH || 0) + h;
                if (W.folgeH >= V.folgeTakt * AnazhRealm.FIXED_DT - 1e-9) {
                    F.deckel = this._verkehrFolge(S, W, p, W.folgeH);
                    W.folgeH = 0;
                    if (W.umfahr && this._verkehrUmfahren(S, W, W.umfahr)) F = W.F;
                }
                // (er lenkt nach seiner Zeit: ein Schritt, der `denkTakt` Sim-Schritte trägt, lenkt immer)
                if (
                    k > 1 ||
                    h >= V.denkTakt * AnazhRealm.FIXED_DT - 1e-9 ||
                    (W.denk = ((W.denk || 0) + 1) % V.denkTakt) === 0
                )
                    this._fahrerSchritt(W.T, F, e, e.position);
                const fz = e._fahr;
                const x0 = fz.x;
                const z0 = fz.z;
                // nah die volle Hülle (`huelleM`), je Schritt die Boxen (`genauM`) und jedes Rad auf seinem Boden (`radFeinM`); fern
                // die Spur des Gesetzes. Wer steht und kein Gas gibt, schiebt nichts: keine Hülle, keine Boxen, kein neues Bild
                // (Lehre 25 — in der Warteschlange stand die Hälfte der Stadt und zahlte je Schritt wie ein Fahrender)
                // Wer schon einen Schritt ruht (die Handbremse hält ihn, der Kern trüge ihn nirgends hin), rechnet keine Kräfte und
                // keinen Stand, bis sein Fahrer wieder Gas gibt (Gebot 7: Kosten an Änderung)
                const ruht = fz.speed < V.ruheMs && !(W.T.gas > 0);
                // DIE SPUR DER ZUSTÄNDE (Fiedler „Fix Your Timestep!", der Puffer der Interpolation wie in Source „entity
                // interpolation"): die Lagen der letzten `spurN` Schritte auf der Uhr des Wagens — das Bild gleitet zwischen ihnen
                // (`_verkehrGleit`). Steht der Wagen nicht, wo der letzte Schritt ihn ließ (gestellt, die Ankunft), beginnt sie neu
                const Sp = W.spur || (W.spur = []);
                const L0 = Sp[Sp.length - 1];
                if (!L0 || L0.x !== e.position.x || L0.z !== e.position.z || L0.y !== e.position.y) Sp.length = 0;
                if (!Sp.length) (([W.bildD, W.bildR] = [NaN, NaN]), this._verkehrZustand(W, Sp, 0)); // die Uhr der Spur beginnt bei 0 (die Stunde ohne Vorgeschichte: nie die Uhr des Wagens, ihr Rundungsfehler trägt seine Geschichte)
                let gegner = null;
                // DIE BOXEN, DIE EINE HÜLLE ERREICHT: die Hülle des nahen Wagens (bis `huelleM`) prüft jeden Wagen, an den sie reicht
                // — samt dem längsten Wagen der Flotte und dem eigenen halben (`VK.hlMax` + `W.hl`) —, also ziehen dessen Boxen nach
                // wie die eines nahen. Bis hier zog sie nur, wer selbst nah war: der Transporter 6, 14,8 m vom Spieler, trug seine
                // Boxen bis `boxFernM` hinter sich, und der Supersport 0, der ihm 2,11 m dahinter folgte, stieß an die Boxen 2,02 m
                // hinter dem Wagen — Luft (stadt-voll 23 Uhr, Probe 21635 und 30730 bei 841/432 und 831/444: 3 Stöße Wagen an Wagen)
                const greift = d2 < (V.huelleM + VK.hlMax + W.hl) ** 2;
                if (!(ruht && W.bildRuht && W.T.handbremse)) {
                    e._radGrob = d2 >= V.radFeinM * V.radFeinM;
                    gegner = this._wagenSchritt(
                        e,
                        { throttle: W.T.gas, brake: W.T.bremse, steer: W.T.lenken, hand: W.T.handbremse },
                        h,
                        !ruht && (d2 < V.genauM * V.genauM || greift),
                        !ruht && d2 < V.huelleM * V.huelleM,
                        greift ? 0.5 : V.boxFernM
                    );
                    vc.fahrStand(fz, e._fahrSatz, this._fahrBoden(e), h);
                    if (Number.isFinite(fz.y)) this._wagenLage(e, fz);
                    e._rideSteerYaw = fz.steer;
                    // die Krümmung seiner Bahn (B7, das Gespann geht sie voraus, `_verkehrGespannLage`): der Lenkwinkel des Fahr-Satzes —
                    // die Hinterachse rollt im Abstand L / tan δ um den Mittelpunkt, der Ursprung c davor (+ wohin die Gier wächst)
                    if (!W.kasten) this._verkehrMass(W);
                    const tg = Math.tan(fz.steer || 0);
                    fz.kappa = Math.abs(tg) > 1e-6 ? Math.sign(tg) / Math.hypot(W.kasten.radstand / tg, W.c) : 0;
                    fz.kappaC = W.c;
                }
                this._verkehrZustand(W, Sp, Sp[Sp.length - 1].t + h);
                // DAS BILD zahlt, wer sich bewegte und im Blick ist (Gebot 7: Kosten an Schirm und Änderung) — einmal je Bild im
                // Takt des Verkehrs (`_tickVerkehr`), nie je Sim-Schritt: wer außer Blick fuhr, zeichnet nach, sobald er hineinkommt
                W.bildAlt = W.bildAlt || !ruht || !W.bildRuht;
                W.bildRuht = ruht;
                const dw = Math.hypot(fz.x - x0, fz.z - z0);
                W.weg += dw;
                VK.zahl.km += dw / 1000;
                if (gegner)
                    for (const o of gegner) {
                        const art = o && o._verkehrWagen ? "wagen" : o && o.isObject3D ? "leib" : "bau";
                        VK.zahl.stoss[art]++;
                    }
                // WER STECKT: steht er ohne Grund (kein Wagen, kein Leib, kein Ort vor ihm), zählt die Zeit; über `festS` ein Fall
                if (fz.speed < V.parkMs && !W.grund && !F.ende) {
                    if ((W.stehtS += h) > V.festS && !W.festOrt) {
                        W.festOrt = {
                            x: Math.round(fz.x * 10) / 10,
                            z: Math.round(fz.z * 10) / 10,
                            s: Math.round(F.s),
                        };
                        VK.zahl.fest++;
                        // DER WAGEN HAT EINE STIMME (Schöpfer 2.12., „das System merkt die Brüche selbst“): wer steckt, meldet es EINMAL
                        // über den EINEN Melder — Ort (auf den Meter), Stadt und Nummer; jede offene Welt nennt ihn in Sekunden. Bis hier
                        // zählte nur `zahl.fest`, und erst die Fahr-Linse der Nachwache nannte ihn (stadt-voll, Wagen 9 bei 836/441, 668 s)
                        this._bruchMelden(
                            `VERKEHR: Wagen ${VK.wagen.indexOf(W)} in „${(S.plan && S.plan.name) || "?"}“ steckt bei ${Math.round(fz.x)}/${Math.round(fz.z)} — ${Math.round(W.stehtS)} s ohne Grund (kein Wagen, kein Leib, kein Ort vor ihm), ${Math.round(F.s)} m auf seiner Linie`
                        );
                    }
                } else [W.stehtS, W.festOrt] = [0, null];
                // WER KRIECHT (Koordinator 5.12. 18:28, Nami und Huagbog: am Steuer, „faehrt“, 0,49 m/s Bug an Bug, gemeldeter
                // Stillstand 0 — wer wartet, trägt einen Grund, und das Stecken zählte nur ohne ihn): fährt er langsamer als
                // `kriechAnteil` seines Soll-Tempos (`tempoMs`; die Kehre trägt `stil.kriechMs` darüber) länger als `kriechS`, aus
                // welchem Grund auch immer — nur nicht am Ende seiner Route (der Platz) und nicht in der Ankunft der Stadt —, ist es
                // ein Fall (`zahl.kriechen`, einmal je Fall, mit Ort, Grund und dem, der ihn hält). Er zählt zum Stillstand.
                // DIE SCHWELLE IST DAS SOLL DES WAGENS (Koordinator 6.12., Nami Wagen 2 „kriecht … unter 2,075 m/s, Grund keiner“): ein
                // Teil des Tempos seiner Linie (`_verkehrSollMs`: das Gesetz ihres langsamsten Wagens, ohne Linie sein Fahr-Gesetz) —
                // bis hier `kriechAnteil` des Tempos der Stadt (8,3 m/s), und jeder Ochsenkarren (0,8 m/s) und Daihachiguruma (1,3), den
                // der Spieler 15 s nah hielt, meldete sich, wo er sein Tempo fuhr
                const kriechMs = V.kriechAnteil * this._verkehrSollMs(VK, W);
                if (fz.speed < kriechMs && !F.ende) {
                    if ((W.kriechS = (W.kriechS || 0) + h) > V.kriechS && !W.kriechOrt) {
                        const wer = W.wer && W.wer._verkehrWagen ? "Wagen " + VK.wagen.indexOf(W.wer._verkehrWagen) : VK.wagen.includes(W.wer) ? "Wagen " + VK.wagen.indexOf(W.wer) : W.wer && W.wer.name ? W.wer.name : null; // prettier-ignore
                        W.kriechOrt = { x: Math.round(fz.x * 10) / 10, z: Math.round(fz.z * 10) / 10, s: Math.round(F.s), grund: W.grund, wer }; // prettier-ignore
                        VK.zahl.kriechen = (VK.zahl.kriechen || 0) + 1; // (ein Verkehr von vor dem Kriechen trägt den Zähler nicht)
                        this._bruchMelden(
                            `VERKEHR: Wagen ${VK.wagen.indexOf(W)} in „${(S.plan && S.plan.name) || "?"}“ kriecht bei ${Math.round(fz.x)}/${Math.round(fz.z)} — ${Math.round(W.kriechS)} s unter ${Math.round(kriechMs * 1000) / 1000} m/s, Grund ${W.grund || "keiner"}${wer ? " (" + wer + ")" : ""}, ${Math.round(F.s)} von ${Math.round(F.lang)} m seiner Linie`
                        );
                    }
                } else [W.kriechS, W.kriechOrt] = [0, null];
                // die Route voraus: trägt die Linie keine `vorausM` / 2 mehr oder nicht die ganze Kette vor ihm (`kurz`,
                // `_verkehrZonen`), hängen die nächsten Züge an
                if (W.letzter && W.letzter.art !== "ein" && (W.kurz || F.lang - F.s < V.vorausM / 2)) {
                    W.kurz = false;
                    this._verkehrLinie(S, W, this._verkehrZuege(S, W), false);
                }
                if (W.heim && F.ende && fz.speed < V.parkMs) {
                    this._verkehrAngekommen(S, W); // heim: sein Platz ist das Ziel der letzten Fahrt
                    this._verkehrParken(S, W);
                }
            }
        }
    }

    // DIE BELEGUNG (Gebot 7: wer vor ihm fährt, kostet die Nachbarschaft, nie die Stadt): je Zelle von `belegungM` die Wagen, deren
    // Mitte in ihr liegt — einmal je Sim-Schritt gelegt; die Folge (`_verkehrFolge`) fragt nur die Zellen um ihr Fenster, samt
    // `belegungRandM` (so weit fährt ein Wagen der fernsten Stufe in einem Schritt) — dieselben Wagen wie die ganze Liste.
    _verkehrBelegung(VK) {
        const B = VK.belegung || (VK.belegung = new Map());
        for (const l of B.values()) l.length = 0;
        const M = AnazhRealm.VERKEHR.belegungM;
        for (const W of VK.wagen) {
            const e = W.entry;
            if (!e) continue;
            const k = Math.floor(e.position.x / M) * 2097152 + Math.floor(e.position.z / M);
            (B.get(k) || (B.set(k, []), B.get(k))).push(W);
        }
    }

    // DER DECKEL DES FAHRERS (m/s): das Tempo der Stadt (`tempoMs`), der Wagen vor ihm in seiner Spur (der Weg bis zu seinem Heck
    // samt `abstandM`, sein Tempo und der Bremsweg `bremsMs2`), wer in seiner Spur steht oder geht (Bewohner, Spieler: bis
    // `abstandM` vor ihm hält er; wer steht, macht ihm nach `platzS` Platz, `_bewohnerPlatz`), und der nächste Ort, den einer zur
    // Zeit befährt (`_verkehrZonen`).
    _verkehrFolge(S, W, sp, h) {
        const V = AnazhRealm.VERKEHR;
        const F = W.F;
        const e = W.entry;
        const fz = e._fahr;
        const v = Math.max(0, fz.vlong);
        let deckel = V.tempoMs;
        [W.grund, W.wer, W.umfahr] = [null, null, null];
        // das Fenster der Linie voraus: von F.i bis folgeM
        let j1 = F.i;
        while (j1 + 1 < F.pts.length && F.bogen[j1 + 1] < F.s + V.folgeM) j1++;
        // ein Punkt (x, z) auf der Linie voraus zwischen den Punkten `vonI` und `bisI`: Weg und Abstand quer (null: nicht im
        // Fenster)
        const auf = (x, z, bisI = j1, vonI = F.i) => {
            let [bq, bs, bi, bt] = [Infinity, 0, -1, 0];
            for (let i = vonI; i < bisI; i++) {
                const a = F.pts[i];
                const b = F.pts[i + 1];
                const dx = b.x - a.x;
                const dz = b.z - a.z;
                const l2 = dx * dx + dz * dz || 1;
                const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / l2));
                const qx = x - a.x - dx * t;
                const qz = z - a.z - dz * t;
                const q2 = qx * qx + qz * qz;
                if (q2 < bq) {
                    bq = q2;
                    bs = F.bogen[i] + t * Math.sqrt(l2);
                    bi = i;
                    bt = t;
                }
            }
            return bi < 0 ? null : { s: bs, quer: Math.sqrt(bq), i: bi, t: bt };
        };
        // er hält `abstandM` hinter dem Punkt, an dem der vor ihm hielte (v² = vO² + 2·b·(Lücke − Abstand); wer näher ist als der
        // Abstand, fährt langsamer als der vor ihm, im Maß der Lücke — ohne Lücke steht er, nie in ihn)
        // DIE RAUM-ZEIT DER QUERUNG (`tAus`, `_verkehrQuerung`): verlässt der Leib die Bahn, bevor der Wagen an seinem Ort ist, fährt
        // er so, dass er erst `querRandS` danach dort ankommt (Lücke durch Zeit), nie schneller, als er vor dem Leib noch hielte, wenn
        // der stehen bliebe (`querHaltM` vor seiner Kapsel) — er wartet die Dauer der Querung, nie bis zum Stand
        // DIE ZEITLÜCKE (fahrzeug1 9.12., vehicle-core `folgeTempo`, Gipps 1981): hinter einem Wagen hält er dazu `zeitLueckeS` seines
        // Tempos — im Gleichgewicht folgt er abstandM + T · v (T + abstandM / v Sekunden); vor dem Leib ohne Zeit (T 0, byte-gleich).
        // Bis hier folgte er auch dem Wagen ohne Zeit: im Tempo der Stadt 2,5 m hinter ihm, 0,3 s.
        const folge = AnazhRealm._fahrSchrittGesetz().vc.folgeTempo;
        const halt = (gap, vO, grund, wer = null, tAus = Infinity, T = 0) => {
            let w = folge(gap, vO, V.bremsMs2, V.abstandM, T);
            if (tAus < Infinity)
                w = Math.max(w, Math.min(gap / (tAus + V.querRandS), Math.sqrt(2 * V.bremsMs2 * Math.max(0, gap - V.querHaltM)))); // prettier-ignore
            if (w < deckel) [deckel, W.grund, W.wer] = [w, grund, wer]; // der Täter beim Namen (die Linse VK)
        };
        // DER WAGEN VOR IHM: nur wer in der Hülle des Fensters steht (samt seiner halben Länge und der Bahn), wird gefragt.
        // In der Kurve schert der starre Wagen aus seiner Bahn (`_verkehrAusscheren`; κ höchstens die SEINES Wendekreises, `VK.wendeR`; die gemittelte
        // Krümmung der Linie zählt doppelt) — so viel breiter ist seine Bahn dort (bis hier streifte er im Ring der Wende den Wagen
        // am Platz, in der Kreuzung den Stehenden an ihrer Innenseite). κ ist die schärfste AM ORT des anderen (`rundAn`: binnen
        // seiner halben Länge um dessen Fußpunkt — dort steht sein Leib, wenn er ihn passiert); die des ganzen Fensters (`rund`)
        // filtert nur vor. Bis hier galt sie überall: wer an der Haltelinie der Wende wartete, sperrte dem, der aus dem Ring kam,
        // die gerade Bahn heraus (beide standen 40 s)
        [W.vorne, W.vorder] = [null, null];
        let [hx0, hx1, hz0, hz1] = [Infinity, -Infinity, Infinity, -Infinity];
        let kMax = 0;
        for (let i = F.i; i <= j1; i++) {
            const q = F.pts[i];
            if (q.x < hx0) hx0 = q.x;
            if (q.x > hx1) hx1 = q.x;
            if (q.z < hz0) hz0 = q.z;
            if (q.z > hz1) hz1 = q.z;
            if (F.k[i] > kMax) kMax = F.k[i];
        }
        const rund = this._verkehrAusscheren(W, Math.min(2 * kMax, 1 / S.verkehr.wendeR.get(W.fz || W.typ)));
        const rundAn = (q) => AnazhRealm._verkehrRundAm(F, q.i, q.t);
        const rand = W.hw + V.seitM + 3;
        // nur wer in den Zellen der Belegung um das Fenster steht (`_verkehrBelegung`, samt dem Weg eines Schritts), nie die Stadt
        const BM = V.belegungM;
        const [bx0, bx1] = [Math.floor((hx0 - rand - V.belegungRandM) / BM), Math.floor((hx1 + rand + V.belegungRandM) / BM)]; // prettier-ignore
        const [bz0, bz1] = [Math.floor((hz0 - rand - V.belegungRandM) / BM), Math.floor((hz1 + rand + V.belegungRandM) / BM)]; // prettier-ignore
        const kandidaten = this._verkehrKandidaten || (this._verkehrKandidaten = []);
        kandidaten.length = 0;
        for (let ix = bx0; ix <= bx1; ix++)
            for (let iz = bz0; iz <= bz1; iz++) {
                const l = S.verkehr.belegung.get(ix * 2097152 + iz);
                if (l) for (const O of l) kandidaten.push(O);
            }
        const A = S.verkehr.zahl.arbeit;
        [A.folge, A.paare] = [A.folge + 1, A.paare + kandidaten.length];
        // der Erste im Kreis aus Wagen-Kanten (`_verkehrKreisDurch`): an dem, vor dem er stand, fährt er ohne den Rand vorbei
        const durch = W.durch && W.durch.F === F && F.s < W.durch.bis ? W.durch.O : null;
        for (const O of kandidaten) {
            if (O === W || !O.entry) continue;
            const o = O.entry;
            if (
                o.position.x < hx0 - rand ||
                o.position.x > hx1 + rand ||
                o.position.z < hz0 - rand ||
                o.position.z > hz1 + rand
            )
                continue;
            // sein Rechteck (er kann quer stehen: in der Kreuzung, am Platz, einscherend): die Ecke, die auf der Linie vor seiner
            // Mitte am nächsten liegt und quer in seiner Bahn (`seitM`; wer ihm entgegenkommt, fährt in seiner eigenen Spur — die
            // Enge befährt einer zur Zeit: er fährt an ihm vorbei, solange zwischen beiden `begegnungM` bleibt). Bis hier zählte
            // nur die Mitte des anderen vor der seinen: wer vom Platz neben ihm einscherte, blieb unsichtbar (103 Berührungen in 40 s)
            // (der billige Filter zuerst: seine Mitte fern der Linie, dann die Ecken nur im Stück um ihren Fußpunkt — Lehre 25)
            const c = auf(o.position.x, o.position.z);
            if (!c || c.quer > O.hl + W.hw + rund + V.seitM) continue;
            const [von, bis] = [Math.max(F.i, c.i - V.eckeStueck), Math.min(j1, c.i + V.eckeStueck + 1)];
            const ry = Number.isFinite(o._rideYaw) ? o._rideYaw : 0;
            const [fx, fzz] = [Math.sin(ry), Math.cos(ry)];
            // WER STEHT, kommt ihm weder entgegen noch fährt er neben ihm: an ihm vorbei genügt der Raum der Begegnung. Bis
            // heim2-w13-verkehr-heil verlangte er den Seitenraum eines Fahrenden (`seitM`) auch vor dem, der an der Haltelinie
            // wartete: der Halter der Kreuzung am Markt, der um den Spieler ausscherte, sah die Nase von Wagen 19 am Arm daneben
            // 1,61 m neben seiner Linie, 19 wartete auf ihn, er auf 19 (VK 10 und 23 Uhr: ab Minute 4–9 fuhr keiner, 0 m)
            const ruht = !(O.zustand === "faehrt" && o._fahr && !(o._fahr.speed < V.ruheMs));
            let a = null;
            let lt = 0;
            let eng = false; // reicht sein Leib samt Ausscheren an eine Ecke, ohne jeden Rand (`_verkehrKreisDurch`: wer vorbeikommt)
            // (seine Ecken von Heck bis Bug, `_verkehrEckeL`: hinter dem Heck steht kein Leib — bis hier ±hl, der Phantom-Schwanz des
            // Gespanns hinter dem geparkten Wagen am Kranz sperrte dem Nachbarn die Ausfahrt)
            for (let ek = 0; ek < 5; ek++) {
                const [u, w] = AnazhRealm._verkehrEcken[ek];
                const ul = AnazhRealm._verkehrEckeL(O, u);
                const riss = u && AnazhRealm._verkehrEckeHaelt(O, ul);
                if (riss) this._bruchMelden(`VERKEHR: ${riss} — Wagen ${S.verkehr.wagen.indexOf(O)} in „${(S.plan && S.plan.name) || "?"}“ · Täter: stamm/siedlung-verkehr.js (_verkehrEckeL, _verkehrFolge)`); // prettier-ignore
                const uw = AnazhRealm._verkehrEckeW(O, u) * w;
                const q = auf(o.position.x + fx * ul + fzz * uw, o.position.z + fzz * ul - fx * uw, bis, von);
                if (!q || q.s <= F.s) continue;
                if (q.quer <= W.hw + rundAn(q)) eng = true;
                if (a && q.s >= a.s) continue;
                const b = F.pts[Math.min(F.pts.length - 1, q.i + 1)];
                const t = Math.atan2(b.x - F.pts[q.i].x, b.z - F.pts[q.i].z);
                if (q.quer > W.hw + rundAn(q) + (O === durch ? 0 : ruht || Math.cos(ry - t) < -0.5 ? V.begegnungM : V.seitM)) continue; // prettier-ignore
                [a, lt] = [q, t];
            }
            if (!a) continue;
            const of = o._fahr;
            const vO = of && O.zustand === "faehrt" ? Math.max(0, of.vlong * Math.cos(ry - lt)) : 0;
            const gap = a.s - F.s - W.hl;
            const d = { gap, v: vO, s: a.s, O, quer: a.quer, rund: rundAn(a), eng };
            if (!W.vorne || gap < W.vorne.gap) W.vorne = d;
            // DER VORDERE IN SEINER RICHTUNG (`vorder`: sein Weg liegt längs der Linie, wie die Begegnung entgegen cos < −0,5): der
            // Kopf der Reihe vor ihm, die der Stauraum und der Kopf der Wartenden lesen (`_verkehrZonen`) — wer seine Linie quert,
            // steht im Ort, nie in seiner Ausfahrt. Bis heim2-w20-wald-kosten las beide `vorne`: wer an der Haltelinie wartete, sah
            // den Halter, der vor seinem Bug durch die Kreuzung bog, mit dem Tempo längs seiner Linie (quer: 0) als stehende Reihe
            // in seiner Ausfahrt, hieß `gesperrt` und verlor den Kopf der Reihe — sechs Wagen anderer Arme fuhren vor ihm
            // (stadt-voll 10 Uhr: Wagen 14 am Arm Ost 39 s an der Haltelinie, 8 m in Minute 8)
            if (Math.cos(ry - lt) > 0.5 && (!W.vorder || gap < W.vorder.gap)) W.vorder = d;
            halt(gap, vO, "wagen", O, Infinity, V.zeitLueckeS);
        }
        // WER IN DER SPUR STEHT ODER GEHT: die Bewohner im Raster um das Fenster, der Spieler
        // (nur vor seinem Bug: wer neben ihm geht, weicht ihm selbst — `_verkehrImRaster`)
        const R = AnazhRealm.PLAYER_WALL_RADIUS;
        // wer vor ihm in seiner Richtung geht, dem folgt er in dessen Tempo (der Gang längs der Linie); wer steht oder entgegen
        // kommt, vor dem hält er
        const pruefe = (x, z, leib, vx, vz) => {
            const a = auf(x, z, jL);
            if (!a || a.s <= F.s + W.hl - R) return;
            const gap = a.s - F.s - W.hl - R;
            const [p, b] = [F.pts[a.i], F.pts[Math.min(F.pts.length - 1, a.i + 1)]];
            const l = Math.hypot(b.x - p.x, b.z - p.z) || 1;
            const [tx, tz] = [(b.x - p.x) / l, (b.z - p.z) / l];
            // DER RAUM NEBEN IHM wie neben einem Wagen (oben): an dem, der steht oder ihm entgegenkommt, genügt der Raum der
            // Begegnung, wer quert oder vor ihm geht, braucht den Seitenraum (bis w27-verkehr-leib jeder: wer am Rand entgegenkam,
            // hielt ihn, ~150 Wagen-Sekunden je Stunde, stadt-voll 10 Uhr)
            const sp = Math.hypot(vx || 0, vz || 0);
            const B = W.hw + R + rundAn(a) + (sp < V.umfahrMs || (vx || 0) * tx + (vz || 0) * tz < -0.5 * sp ? V.begegnungM : V.seitM); // prettier-ignore
            if (a.quer > B) return;
            // wer quert, ist nach `tAus` aus seiner Bahn (quer zur Linie am Fußpunkt, rechts +: (−tz, tx)) — der Wagen wartet die
            // Dauer der Querung; wer steht oder ihr folgt, hält ihn, bis er beiseite tritt (unten)
            const Q = AnazhRealm._verkehrQuerung((x - p.x) * -tz + (z - p.z) * tx, (vx || 0) * -tz + (vz || 0) * tx, B);
            const tAus = Q ? Q[1] : Infinity;
            halt(gap, Math.max(0, (vx || 0) * tx + (vz || 0) * tz), "leib", leib, tAus);
            // WER STEHT UND NICHT WEICHT, um den fährt er (`_verkehrUmfahren`), den nächsten zuerst: der Spieler (`leib` null — kein
            // Gedränge fragt ihn nach Platz) sofort, ein Bewohner, der nach `umfahrNachS` noch in der Bahn steht (sein Platz fand
            // keinen Ort; bis w13-verkehr-heil hielt er drei Wagen eine Minute vor der Wende 924/354, 10 Uhr)
            // (wer die Bahn nicht verlässt, w27-verkehr-leib: wer steht, und wer in ihr längs geht — `tAus` Infinity — wie er)
            const steht = sp < V.umfahrMs || (leib && tAus === Infinity);
            if (steht && (!leib || W.leibS >= V.umfahrNachS) && !(W.umfahr && W.umfahr.s <= a.s))
                W.umfahr = { x, z, i: a.i, t: a.t, s: a.s };
            // Platz verlangt er von dem, der ihn hält — dem Stehenden wie dem Gehenden, der nicht aus der Bahn kommt (ein langsamer
            // Gänger hielt die Enge 30 s, sechs Wagen dahinter) — gegen die Bahn AM ORT des Leibs (das Stück der Linie um seinen
            // Fußpunkt, je `platzBahnM` davor und dahinter, jedes Stück der Bahn — nie ihre Sehne) und je `platzS` wieder, solange
            // er bleibt: auch wer schon beiseite trat (für einen anderen oder zu knapp), tritt weiter. Bis hier fragte er nur, wer
            // noch nie beiseite trat, gegen die Sehne von 6 m — in der Kurve der Kreuzung lag der Platz „daneben" 0,6 m in der Bahn,
            // und Wagen und Bewohner warteten aufeinander (10 Uhr: Kreuzung und Enge der Metropole standen 40 s). DER LEIB, DER DIE
            // BAHN NICHT VERLÄSST (`tAus` Infinity: er steht in ihr, er folgt ihr, er kommt entgegen), GIBT SIE FREI: er tritt
            // beiseite, sobald er den Wagen hält, nie erst nach `platzS` — wer quert, ist nach der Querung aus ihr. Bis w27-verkehr-leib
            // wartete der Wagen vor jedem `platzS`, der Querende wie der Stehende (stadt-voll 10 Uhr: ~210 Halte vor Leibern je
            // Stunde, die Reihen dahinter 640–760 Wagen-Sekunden)
            const frage = tAus === Infinity && !(W.warteS > 0);
            if (leib && gap < V.abstandM + 1 && v < 0.5 && ((W.warteS += h) > V.platzS || frage)) {
                let [i0, i2] = [a.i, a.i + 1];
                while (i0 > 0 && F.bogen[a.i] - F.bogen[i0] < V.platzBahnM) i0--;
                while (i2 < F.pts.length - 1 && F.bogen[i2] - F.bogen[a.i] < V.platzBahnM) i2++;
                const q = F.pts[i2];
                const fuer = W.platzLeib || (W.platzLeib = { leib: e, weg: [q], wi: 0, drinnen: false, kF: 0 });
                [fuer.weg[0], fuer.kF, W.warteS] = [q, W.hw + R + V.seitM + rundAn(a), 1e-9]; // gefragt: wieder nach `platzS`
                this._bewohnerPlatz(S, leib, F.pts.slice(i0, i2 + 1), null, fuer, fuer.kF);
            }
        };
        // die Leiber zählen nur bis zu seinem Bremsweg samt Abstand voraus (Lehre 25): die Zellen des Rasters längs der Linie
        // dort (je Stück von höchstens der Bahn-Breite die Zellen um seinen Punkt, jede einmal: `vkStempel`), nie das Rechteck
        // des ganzen Fensters — bis hier fragte er das Rechteck: in der Gasse am Markt der Löwenanteil seines Sim-Takts
        const BW = AnazhRealm.BEWOHNER;
        const RS = S.raster;
        const bis = F.s + W.hl + (v * v) / (2 * V.bremsMs2) + V.abstandM + V.leuteRandM;
        let jL = F.i;
        while (jL < j1 && F.bogen[jL] <= bis) jL++;
        if (RS && j1 > F.i) {
            const r2 = W.hw + R + V.seitM + rund;
            const M = BW.rasterM;
            const st = (this._verkehrStempel = (this._verkehrStempel || 0) + 1);
            // die Punkte der Linie je höchstens r2 + 1 m (die Punkte liegen je Meter): wer der Linie näher ist als r2, ist einem
            // von ihnen näher als r2 + (r2 + 1) / 2 — der billige Filter vor dem Fußpunkt (`auf`)
            const P = this._verkehrProben || (this._verkehrProben = []);
            P.length = 0;
            for (let i = F.i, sZ = -Infinity; i <= jL; i++)
                if (i === jL || F.bogen[i] - sZ >= r2) [sZ, P[P.length]] = [F.bogen[i], F.pts[i]];
            const g2 = (r2 + (r2 + 1) / 2) ** 2;
            for (const q of P)
                for (let ix = Math.floor((q.x - r2) / M); ix <= Math.floor((q.x + r2) / M); ix++)
                    for (let iz = Math.floor((q.z - r2) / M); iz <= Math.floor((q.z + r2) / M); iz++) {
                        const l = RS.get(ix * 2097152 + iz);
                        if (!l || l.vkStempel === st) continue;
                        l.vkStempel = st;
                        for (const o of l) {
                            if (o.wagenLeib || !o.leib || o.drinnen) continue;
                            const lp = o.leib.position;
                            let nah = false;
                            for (let k = 0; !nah && k < P.length; k++)
                                nah = (lp.x - P[k].x) ** 2 + (lp.z - P[k].z) ** 2 < g2;
                            if (nah) pruefe(lp.x, lp.z, o, o.vx, o.vz);
                        }
                    }
        }
        const sa = this._spielerLageAlt;
        if (sp && !(this.state.player && this.state.player.mountedArch === e.id))
            pruefe(sp.x, sp.z, null, sa ? sa.vx : 0, sa ? sa.vz : 0);
        if (W.grund !== "leib" || v >= 0.5) W.warteS = 0;
        // wie lange er schon vor Leibern steht (`_verkehrVorrang`: ab `vorrangWarteS` beansprucht er seine Bahn auch stehend)
        W.leibS = W.grund === "leib" && v < 0.5 ? (W.leibS || 0) + h : 0;
        // DIE ORTE, DIE EINER ZUR ZEIT BEFÄHRT
        const z = this._verkehrZonen(S, W, v);
        if (z < deckel) [deckel, W.grund, W.wer] = [z, "ort", null];
        return deckel;
    }

    // DER STEHENDE, DER NIE WEICHT (der Spieler in der Bahn, der Bewohner ohne Platz, `_verkehrFolge`): der Wagen fährt um ihn —
    // seine Linie schert im Stück um ihn aus (je `umfahrRampeM` davor und danach, dazwischen voll), so weit, dass zwischen der
    // Flanke und der Kapsel `seitM` samt Ausscheren und `umfahrRandM` bleibt; zur Seite fort von ihm, rechts (fort vom
    // Gegenverkehr), solange `umfahrMaxM` trägt, sonst links (wer entgegenkommt, sieht ihn in seiner Bahn, `_verkehrFolge`). Die
    // Orte der Kette rechnet die neue Linie (`_verkehrLinie`, aus der Route vor der Glättung). Bis w13-verkehr-heil hielt jeder
    // vor ihm, bis er ging: an der Radeon stand der Spieler 0,5 m neben der Mitte der Kreuzung am Markt (der Ort des Messorts
    // stadt-voll), ihre Halter warteten auf ihn, die Stadt dahinter — 15–55 s nach dem Sprung fuhren 8 und 9 von 20 Wagen 30 m.
    // Liefert, ob die Linie neu ist.
    _verkehrUmfahren(S, W, u) {
        const V = AnazhRealm.VERKEHR;
        const F = W.F;
        const R = AnazhRealm.PLAYER_WALL_RADIUS;
        const P = F.roh; // die Route vor der Glättung: die neue Linie glättet aus ihr (`_verkehrLinie`)
        const a = F.pts[u.i]; // der Stehende quer zur gefahrenen Linie
        const b = F.pts[Math.min(F.pts.length - 1, u.i + 1)];
        const l = Math.hypot(b.x - a.x, b.z - a.z) || 1;
        const q = ((u.x - a.x) * -(b.z - a.z) + (u.z - a.z) * (b.x - a.x)) / l; // rechts der Fahrt (+): (−tz, tx)
        const noetig = W.hw + R + V.seitM + AnazhRealm._verkehrRundAm(F, u.i, u.t) + V.umfahrRandM;
        if (Math.abs(q) >= noetig) return false;
        // die Linie rechts an ihm vorbei (er bleibt links), sonst links (er bleibt rechts) — `off` > 0 schert nach links
        const rechts = noetig + q;
        const off = rechts <= V.umfahrMaxM ? -rechts : noetig - q;
        const kern = W.hl + R + 1;
        // DIE RAMPE LIEGT VOR DEM WAGEN (tages-gesetz 4): seine neue Linie beginnt an ihm (`_verkehrLinie`) — schert sie schon an
        // ihm aus, beginnt sie neben ihm, quer zu seiner Gier, und kein Einschlag trägt den Leib auf sie. Wer dem Stehenden näher
        // ist als Kern und Rampe, umfährt von hier nie: er wartet, der Leib tritt beiseite (`_bewohnerPlatz`). Bis hier galt die
        // Rampe um den Stehenden, wo immer der Wagen stand: SUV 17 hielt 4,3 m vor ihm an der Wende 854/407 (stadt-voll 10 Uhr),
        // die Linie begann 66° neben seiner Gier, er fuhr in ihr, und nach 0,88 m ragte seine Ecke 0,612 m über das Band
        if (u.s - F.s < kern + V.umfahrRampeM) return false;
        const w = (s) => {
            const d = Math.abs(s - u.s);
            return d <= kern ? 1 : d >= kern + V.umfahrRampeM ? 0 : 1 - (d - kern) / V.umfahrRampeM;
        };
        const neu = P.map((p, i) => {
            const g = w(F.bogen[i]);
            if (!g) return p;
            const [p0, p1] = [P[Math.max(0, i - 1)], P[Math.min(P.length - 1, i + 1)]];
            const L = Math.hypot(p1.x - p0.x, p1.z - p0.z) || 1;
            const [rx, rz] = [-(p1.z - p0.z) / L, (p1.x - p0.x) / L];
            return { x: p.x - rx * off * g, z: p.z - rz * off * g };
        });
        // nie in einen Ort, den seine Kette nicht trägt: wer neben der Spur an einer Kreuzung vorbei umführe, führe ohne Schlüssel
        // durch sie (bis hier, 10 Uhr: Wagen 3 umfuhr einen Bewohner vor der Kreuzung am Markt, 614 Proben ohne Schlüssel in ihr)
        const fremd = (q) => (Z) => (q.x - Z.x) ** 2 + (q.z - Z.z) ** 2 < Z.r * Z.r && !W.zonen.some((z) => z.Z === Z);
        if (neu.some((q, i) => q !== P[i] && S.verkehr.zonen.some(fremd(q)))) return false;
        const deckel = F.deckel;
        F.roh = neu;
        this._verkehrLinie(S, W, [], false);
        if (W.F === F) {
            F.roh = P;
            return false;
        }
        W.F.deckel = deckel;
        W.umfahren = (W.umfahren || 0) + 1;
        S.verkehr.zahl.umfahren = (S.verkehr.zahl.umfahren || 0) + 1;
        return true;
    }

    // DER SCHLÜSSEL DER ORTE (Kreuzung, Enge, Wende): wer einen Ort hinter sich hat, gibt ihn frei; vor dem nächsten fragt er ihn,
    // sobald sein Bremsweg samt `frageM` an dessen Haltelinie (`vorM` vor der Einfahrt) reicht — mit den Orten, die gleich
    // dahinter folgen (näher als zwei Wagen samt Abstand: er hält nie zwischen ihnen), in der Reihe der Wartenden, nur wenn
    // hinter dem letzten Platz für ihn ist (der Wagen vor ihm). Bekommt er ihn nicht, hält er an der Linie (der Deckel).
    // DER SCHLÜSSEL GILT JE DURCHFAHRT (`hat` am Ort seiner Linie): was er von einer Kette schon hält, fährt er; gefragt wird ab
    // dem ersten Ort, den er nicht hält — bis hier fuhr, wer den ersten Ort der Kette hielt, ohne den Rest zu fragen. DIE KETTE
    // TRÄGT EINEN ORT JE RICHTUNG EINMAL: die Enge vor der Wende (der Strecke wie die Begegnung der Wende) fährt er hinein und
    // heraus — liegen beide Durchfahrten näher als zwei Wagen samt Abstand an der Wende, hält er sie in einer Kette hin und zurück
    // (die Richtung „hin und zurück": kein anderer fährt in ihr, bis er hinaus ist), sonst fragt er die Durchfahrt heraus vor ihr
    // wie jede andere Enge (bis w13-verkehr-heil trug die Kette einen Ort nie zweimal). DIE KETTE IST GANZ: reicht seine
    // Linie nicht über ihr Ende hinaus (zwei Wagen, Abstand und der Vorlauf einer Wende), hängt die Route erst an (`kurz`, der
    // Sim-Schritt), dann fragt er. Bis hier gab er die Enge hinter der ersten Durchfahrt frei, deren zweite seine Kette schon
    // trug: der Entgegenkommende nahm sie, und beide standen Bug an Bug in ihr — stadt-voll 10 Uhr an beiden Sackgassen mit Enge
    // (736/556 und 679/441), die halbe Stadt dahinter (8 Ankünfte in 10 min).
    // DER RANG IM KREIS AUS WAGEN-KANTEN (`_verkehrZonen`): es fährt, wer einen Ort hält, sonst die kleinste Nummer (der ältere
    // Eintrag der Stadt — derselbe Rang wie die übrige Regel des Graphen). Der Erste fährt an dem vorbei, vor dem er hält, ohne den
    // Raum der Begegnung (`durch`, gelesen in `_verkehrFolge`): sein Leib samt Ausscheren bleibt frei, nur der Rand fällt — bis zwei
    // Wagenlängen weiter auf seiner Linie. Liefert { O, F, bis } für den Ersten, sonst null; der Täter `--mutante-kreis`
    // (diag-fahr-leben) stellt ihn still.
    // VOR DEM RANG: ES FÄHRT, WER VORBEIKOMMT. Reicht sein Leib samt Ausscheren selbst an den, vor dem er hält (`eng`, die Ecke
    // des anderen binnen seiner halben Breite und dem `rund` an ihrem Fuß, `_verkehrFolge`), nimmt ihm `durch` nur den Rand, nie
    // den Leib — er stünde mit dem Vortritt weiter, der andere ohne. Dann fährt der Erste derer, die vorbeikommen; kommt keiner
    // vorbei, gilt der Rang allein. Bis hier fuhr stets der Rang: im Bogen vor der Wende 746/573 hielt Wagen 8 (der kleinere)
    // 0,8 m tiefer als sonst, die Bug-Ecke von 9 lag 1,84 m neben seiner Linie, sein Leib im Bogen reichte 1,88 m — 8 hatte
    // `durch` und stand, 9 kam vorbei und wartete (stadt-voll 10 Uhr, ab Sekunde 30 „8>9“: jede Änderung der Vertikale, die 9
    // einen Zentimeter anders halten ließ, rückte seine Ecke über die Grenze zweier Stücke der Linie, an der das `rund` um 0,12 m
    // sprang — 8 sah ihn erst 2,93 statt 8,9 m vor sich; die Bahn ist jetzt stetig, `_verkehrRundAm`)
    _verkehrKreisDurch(W, kreis) {
        const haelt = (X) => !!X.F && X.zonen.some((z) => z.hat && !z.weg);
        const frei = (X) => !(X.vorne && X.vorne.O === X.wer && X.vorne.eng);
        let erster = null;
        for (const [X] of kreis)
            if (
                !erster ||
                frei(X) > frei(erster) ||
                (frei(X) === frei(erster) &&
                    (haelt(X) > haelt(erster) || (haelt(X) === haelt(erster) && X.nr < erster.nr)))
            )
                erster = X;
        if (erster !== W || !W.wer) return null;
        return { O: W.wer, F: W.F, bis: W.F.s + 2 * (W.hl + W.wer.hl) + AnazhRealm.VERKEHR.abstandM };
    }
    _verkehrZonen(S, W, v) {
        const V = AnazhRealm.VERKEHR;
        const F = W.F;
        const vor = F.s + W.hl;
        // DER WARTE-GRAPH (w28-verkehr-graph; Coffman 1971: ein Stau ist ein Kreis im Graphen „wer wartet auf wen“): steht er
        // (unter 0,5 m/s), sucht er den Kreis durch sich — seine Kanten aus dem letzten Schritt (`wartet`), die der anderen, wie sie
        // zuletzt fragten (`_verkehrKreis`). Im Kreis gibt EINER nach, immer derselbe: der kleinste, der einen Ort hält, gibt seine
        // Kette ab und lässt den fahren, der auf ihn wartet (`weicht`); hält keiner einen Ort, wird der kleinste Kopf einer Reihe im
        // Kreis übergangen (`gesperrt`). Diese EINE Regel ersetzt drei Orts-Regeln: „wer hält und vor einem steht, der auf denselben
        // Ort wartet, gibt ihn ab“ (w12), „der Kopf der Reihe hält sie nur, wenn seine Kette frei ist“ (5192ad31) und „der Kopf ohne
        // Platz gibt sie frei“ (e35b2c72) — jede war ein Kreis, an einer Geometrie benannt (23 Uhr: drei Wagen einer Wende 40 s; 23 Uhr
        // ab Minute 5 keiner der 20 Wagen; 10 Uhr: im Netz der vier Wenden ab Minute 1 keiner)
        const kreis = v < 0.5 ? AnazhRealm._verkehrKreis(W, S.verkehr.zahl.arbeit) : null;
        W.wartet = null;
        // kreis[i] = [Wagen, Art seiner Kante zum nächsten]; der letzte wartet auf ihn selbst (kreis[0])
        const n = kreis ? kreis.length : 0;
        const nrn = (wer) => (kreis || []).filter(wer).map(([X]) => X.nr);
        const halter = nrn(([X]) => !!X.F && X.zonen.some((z) => z.hat && !z.weg));
        const koepfe = nrn((_, i) => kreis[(i + n - 1) % n][1] === "kopf");
        // DER KREIS AUS WAGEN-KANTEN LÖST SICH (tages-gesetz 2; die Verklemmung, Rang nach Zeitstempel): wartet jeder im Kreis nur
        // auf den Wagen vor seinem Bug, löst kein Ort ihn — EINER fährt (`_verkehrKreisDurch`), der Halter behält seine Kette. Bis
        // hier löste der Graph nur Kreise über Halter und Kopf: im Bogen vor der Wende 746/573 standen zwei Entgegenkommende Bug
        // an Bug, jeder 0,04–0,10 m im Raum der Begegnung des anderen (stadt-voll 10 Uhr, Kopf 99b234d7: „8>9“ ab Sekunde 30,
        // danach 21 von 21 Wagen)
        const rein = n > 0 && kreis.every(([, art]) => art === "wagen");
        if (rein) W.durch = this._verkehrKreisDurch(W, kreis);
        else if (W.durch && !(W.durch.F === F && F.s < W.durch.bis)) W.durch = null;
        const gibtAb = !rein && halter.length > 0 && Math.min(...halter) === W.nr;
        W.gesperrt = !halter.length && koepfe.length > 0 && Math.min(...koepfe) === W.nr;
        for (const z of W.zonen)
            if (!z.weg && F.s - W.hl > z.aus) {
                [z.weg, z.hat] = [true, false];
                if (!W.zonen.some((y) => y.hat && y.Z === z.Z)) AnazhRealm._verkehrLos(z.Z, W);
                if (z.ziel) {
                    this._verkehrAngekommen(S, W); // die Wende seines Ziels liegt hinter ihm
                    this._verkehrLieferAn(S, W); // dort lädt er oder lädt ab
                }
            }
        const i0 = W.zonen.findIndex((z) => !z.weg);
        if (i0 < 0) return Infinity;
        // DIE KETTE TRÄGT NUR, WAS VOR IHM LIEGT: eine Durchfahrt, die er schon hinter sich hat (`weg`), gehört ihr nie — auch wo sie
        // in der Folge nach dem ersten offenen Ort steht (die Enge, die die Bahn hinein der Wende kreuzt, endet vor der Wende). Bis
        // hier trug die Kette sie mit und er nahm ihren Schlüssel noch einmal (`drinnen`), den er nie wieder abgab: stadt-voll
        // 23 Uhr hielt Wagen 7 die Enge 980,8/366 vor der Wende 994/372 vom Ring bis ans Ende, ab Minute 9 fuhr dort keiner mehr;
        // 10 Uhr fragte er die Durchfahrt heraus derselben Enge nie (17 040× „ohne Schlüssel im Ort", eine Fahrt 712 s).
        const voll = [W.zonen[i0]];
        for (let k = i0 + 1; k < W.zonen.length; k++) {
            const z = W.zonen[k];
            if (z.weg) continue;
            if (
                z.ein - voll[voll.length - 1].aus < 2 * W.hl + V.abstandM &&
                !voll.some((y) => y.Z === z.Z && y.dir === z.dir)
            )
                voll.push(z);
            else break;
        }
        // ER GIBT AB (der Warte-Graph oben): die ganze Kette, die er hält (sonst hielte er dem anderen den Ort dahinter), und er
        // fragt erst wieder, wenn der, der auf ihn wartete, an keinem Ort seiner Route mehr wartet
        if (gibtAb && voll[0].hat) {
            for (const z of voll) z.hat = false;
            for (const z of voll) if (!W.zonen.some((y) => y.hat && y.Z === z.Z)) AnazhRealm._verkehrLos(z.Z, W);
            W.weicht = kreis[n - 1][0];
        }
        if (W.weicht && !W.zonen.some((z) => !z.weg && W.weicht.reihe.has(z.Z))) W.weicht = null;
        const rand = 2 * W.hl + V.abstandM + globalThis.__fachwerkCore.VERKEHR_GESETZ.parkL;
        if (W.letzter && W.letzter.art !== "ein" && F.lang < voll[voll.length - 1].aus + rand) W.kurz = true;
        // DER STAURAUM (jede Kette bleibt frei — wer in sie fährt, muss aus ihr hinaus können; SUMO „keep clear“): hinter ihrem Ende
        // braucht er Platz, wo die Reihe vor ihm STEHEN WIRD, nicht wo sie fährt — jeder vor ihm hält, wo er steht (unter 1 m/s), an
        // der Haltelinie seines nächsten Orts, den er noch nicht hält, oder hinter dem vor ihm mit Abstand, das Engste gilt. Bis
        // w13-verkehr-heil genügte, dass der Vordere fuhr (über 1 m/s): er hielt kurz danach vor dem nächsten Ort, und der Halter
        // blieb in der Kette (stadt-voll 23 Uhr, Minute 10: Wagen 18 mit dem Heck 0,5 m in der Enge 818/467 hinter 19 und 4 vor der
        // Kreuzung am Markt, die 9 mit dem Heck 1,5 m hielt, 9 hinter 5 und 14 vor der Enge — ein Kreis, keiner der 20 Wagen fuhr)
        const raum = (ende) => {
            let stopp = Infinity;
            if (!W.vorder) return true;
            const reihe = [];
            let [O, s, vO] = [W.vorder.O, W.vorder.s, W.vorder.v];
            for (const war = new Set(); O && !war.has(O) && war.size < 20;) {
                war.add(O);
                const z = O.F && O.zonen.find((y) => !y.weg && !y.hat);
                const eigen = vO <= 1 || !O.F ? s : z ? s + Math.max(0, z.ein - V.vorM - O.F.s - O.hl) : Infinity;
                reihe.push([O, eigen]);
                if (!O.vorder || eigen === s) break;
                [s, vO, O] = [s + 2 * O.hl + O.vorder.gap, O.vorder.v, O.vorder.O];
            }
            for (let k = reihe.length - 1; k >= 0; k--)
                stopp = Math.min(reihe[k][1], stopp - V.abstandM - 2 * reihe[k][0].hl);
            return stopp > ende + 2 * W.hl + V.abstandM;
        };
        // DER STAURAUM GILT BIS ZUR EINFAHRT: wer seine Kette hält, aber noch vor ihr halten kann, prüft ihn bis dorthin — füllt sich
        // der Raum hinter ihr, seit er sie bekam (ein Wagen bog vor ihm ein, die Reihe vor der nächsten Enge wuchs), gibt er sie
        // zurück und wartet davor. Bis w13-verkehr-heil galt der Schlüssel, sobald er gegeben war: der Halter fuhr ein und stand mit
        // dem Heck in der Kreuzung am Markt (stadt-voll 23 Uhr, Minute 2: Wagen 16 0,5 m in ihr hinter 6 und 9 vor der Enge 818/467,
        // die 0 mit dem Heck hielt, 0 hinter 18 und 4 vor der Kreuzung — derselbe Kreis wie ohne Stauraum, nur früher)
        const vorKette = (z) => z.ein - V.vorM - vor > (v * v) / (2 * V.bremsMs2);
        if (voll[0].hat && voll.every((z) => z.hat)) {
            if (!vorKette(voll[0]) || raum(voll[voll.length - 1].aus)) return Infinity;
            for (const z of voll) z.hat = false;
            for (const z of voll) if (!W.zonen.some((y) => y.hat && y.Z === z.Z)) AnazhRealm._verkehrLos(z.Z, W);
        }
        const j0 = voll.findIndex((z) => !z.hat);
        const kette = voll.slice(j0);
        const z0 = kette[0];
        const dEin = z0.ein - V.vorM - vor;
        if (dEin > (v * v) / (2 * V.bremsMs2) + V.frageM) return Infinity;
        const halt = Math.sqrt(2 * V.bremsMs2 * Math.max(0, dEin));
        if (W.kurz) return halt;
        const Z = z0.Z;
        for (const o of Z.warte.slice())
            if (!(o.zustand === "faehrt" && o.zonen.some((z) => z.Z === Z && !z.weg)))
                AnazhRealm._verkehrReihe(Z, o, false);
        const ende = kette[kette.length - 1].aus;
        const platz = raum(ende);
        // wer schon im Ort steht (seine Einfahrt hinter seinem Bug: vom Platz an der Wende, nach einem Halt in ihr), muss hinaus —
        // ihn hält die Reihe der Wartenden nicht (bis hier wartete er hinter dem Kopf der Reihe, dem er selbst im Weg stand:
        // sieben Wagen an einer Wende, keiner hielt den Schlüssel)
        const drinnen = z0.ein <= vor;
        // VERTRÄGLICH sind zwei Wege durch dieselbe Kreuzung, die das Gesetz zugleich fahren lässt (fachwerk `konflikt`), und zwei,
        // die durch die Wende fahren (ihre Bahn kreuzt keinen Wagen, fachwerk `verkehrsNetz`: sie folgen einander) — wer aus dem Platz
        // oder in ihn fährt, fährt allein in ihr. Bis w4-verkehr-c2 fuhr einer zur Zeit durch jede Wende (stadt-voll: 35 Ziele in
        // 10 min, 8 Wagen ohne Ziel)
        const vertraeglich = (z, o) => {
            if (z.Z.art === "wende") return !!z.durch && o.zonen.some((y) => y.Z === z.Z && !y.weg && y.durch);
            if (z.Z.art !== "kreuzung" || !z.wort) return false;
            const q = o.zonen.find((y) => y.Z === z.Z && !y.weg);
            return !!(q && q.wort && !z.Z.konflikt.includes(z.wort + "|" + q.wort));
        };
        // frei ist ein Ort, den keiner hält, den nur er hält, eine Enge, durch die schon einer in seiner Richtung fährt, oder eine
        // Kreuzung, deren Halter alle verträgliche Wege fahren (bis hier einer zur Zeit: an der Mitte der Metropole kam in 40 s
        // nicht jeder 30 m weit)
        const darf = (z) =>
            (!z.Z.platz || z.Z.halter.includes(W) || z.Z.halter.length < z.Z.platz) &&
            (!z.Z.halter.length ||
                z.Z.halter.every((o) => o === W || vertraeglich(z, o)) ||
                (z.Z.art === "enge" && z.Z.richtung === z.dir));
        // der Kopf der Reihe: der erste Wartende, vor dem keiner in seiner Spur auf denselben Ort wartet (bis hier stand an der
        // Spitze, wer zuerst fragte — auch hinter einem, der nach ihm kam: beide warteten aufeinander), außer dem, den der
        // Warte-Graph übergeht (`gesperrt`, oben)
        const kopf = Z.warte.find((o) => o === W || (!o.gesperrt && !(o.vorder && o.vorder.O.reihe.has(Z))));
        // vor dem Kopf vorbei nur, wer ihm nicht im Weg ist (verträglich mit ihm: der Kopf wartet nie länger seinetwegen)
        if (!W.weicht && kette.every(darf) && (drinnen || !kopf || kopf === W || vertraeglich(z0, kopf)) && platz) {
            for (const z of kette) {
                z.hat = true;
                const zurueck = z.Z.halter.includes(W) && z.Z.richtung !== null && z.Z.richtung !== z.dir;
                if (!z.Z.halter.includes(W)) z.Z.halter.push(W);
                z.Z.richtung = zurueck || z.Z.richtung === "hin und zurück" ? "hin und zurück" : z.dir;
            }
            AnazhRealm._verkehrReihe(Z, W, false);
            return Infinity;
        }
        // SEINE KANTEN IM WARTE-GRAPHEN (`wartet`, gelesen im nächsten Schritt von `_verkehrKreis`): wem er weicht, wer einen Ort
        // seiner Kette hält, der ihm nicht verträglich ist, der Kopf der Reihe vor ihm, der vor ihm, hinter dem kein Platz ist
        const wo = `${Math.round(Z.x)}/${Math.round(Z.z)}`;
        W.wartet = { auf: W.weicht ? [[W.weicht, "weicht", wo]] : [] };
        for (const z of kette)
            if (!darf(z))
                for (const o of z.Z.halter)
                    if (o !== W && !W.wartet.auf.some((a) => a[0] === o)) W.wartet.auf.push([o, "halter", wo]);
        if (kopf && kopf !== W && !drinnen && !vertraeglich(z0, kopf)) W.wartet.auf.push([kopf, "kopf", wo]);
        if (!platz && W.vorder) W.wartet.auf.push([W.vorder.O, "platz", wo]);
        AnazhRealm._verkehrReihe(Z, W, true);
        return halt;
    }

    // DER BODEN DER SPUR (Lehre 14 und 25: der Takt kostet, was ihn betrifft): die Wagen einer Stadt fahren dieselben Spuren —
    // der Boden ihrer Räder (`_fahrBoden`, der EINE Boden des Fahr-Schritts) gemerkt im Raster von `bodenM`, je Punkt bilinear
    // aus seinen vier Ecken (jede einmal gefragt, solange kein Edit den Boden ändert: `_editGenZaehler`). Bis hier fragte jeder
    // Schritt jedes Rads die Säule (`_koerperBodenUnter` 0,04 ms — in der Metropole 3 ms je Schritt).
    // DIE ECKE IST EINE FUNKTION IHRES ORTS: gefragt von der Oberkante ihrer Säule (`_voxelSurfaceY`), nie aus der Höhe des Wagens,
    // der sie zuerst braucht, oder des Takts, der sie vorab backt (`backMs`, Wanduhr). Bis w13-verkehr-heil trug sie die Höhe dessen,
    // der zuerst fragte (`_werkBoden`: der Grund unter seinem Fahr-Zustand) — derselbe Stand fuhr je Lauf um Millimeter anders
    // (stadt-voll 10 Uhr: Wagen 9 am Anfang 43,084 gegen 43,082 m seiner Linie), und die Stadt lief auseinander.
    _verkehrBoden(S, e) {
        const VK = S.verkehr;
        this._voxelEditKarte(); // trägt jeden neuen Edit nach: sein Zähler ist der Stand des Bodens
        const gen = this._editGenZaehler | 0;
        let B = VK.boden;
        if (!B || B.gen !== gen) {
            const ecke = (x, z) => this._koerperBodenUnter(x, this._voxelSurfaceY(x, z), z);
            B = VK.boden = { gen, karte: new Map(), roh: ecke };
            VK.zahl.bodenNeu = (VK.zahl.bodenNeu || 0) + 1;
            this._verkehrBodenBacken(S, B);
        }
        if (e._verkehrBodenFn && e._verkehrBodenKarte === B) return e._verkehrBodenFn;
        e._verkehrBodenKarte = B;
        const roh = this._fahrBodenRoh(e);
        const m = AnazhRealm.VERKEHR.bodenM;
        const ecke = (i, j) => {
            const k = i * 2097152 + j;
            let v = B.karte.get(k);
            if (v === undefined && Number.isFinite((v = B.roh(i * m, j * m)))) B.karte.set(k, v); // ungebaut: nie gemerkt
            return v;
        };
        return (e._verkehrBodenFn = (x, z) => {
            const [fx, fz] = [x / m, z / m];
            const [i, j] = [Math.floor(fx), Math.floor(fz)];
            const [tx, tz] = [fx - i, fz - j];
            const [a, b, c, d] = [ecke(i, j), ecke(i + 1, j), ecke(i, j + 1), ecke(i + 1, j + 1)];
            if (!(Number.isFinite(a) && Number.isFinite(b) && Number.isFinite(c) && Number.isFinite(d)))
                return roh(x, z);
            return (a * (1 - tx) + b * tx) * (1 - tz) + (c * (1 - tx) + d * tx) * tz;
        });
    }

    // DER BODEN DER SPUR VORAB (Lehre 14: gecacht und vorgebacken, frame-adaptiv): jede Ecke des Rasters (`bodenM`) unter den
    // Stücken des Spur-Rasters (die Spuren, die Wege durch die Kreuzungen, Bahn und Ring jeder Wende) bis `bodenRandM` neben
    // ihnen — die Liste hier, gebacken je Bild höchstens `backMs` im Takt des Verkehrs (`_tickVerkehr`); ein neuer Stand des
    // Bodens (ein Edit) backt neu. Bis hier zahlte der Sim-Schritt jede neue Ecke unter einem Rad (`_koerperBodenUnter`): ein
    // Drittel seines Takts in den ersten 40 s der Metropole (der Leerlauf des Fadens kam im Takt der Sonde nie).
    // DIE ECKEN SIND EINE FUNKTION DES RASTERS, NICHT DES EDITS (Gebot 7, netz-14: die Kosten an der Änderung): welche Ecken der
    // Boden der Spur backt, hängt nur an den Stücken des Spur-Rasters — ein Edit ändert ihre Höhen, nie ihre Liste. Sie liegt
    // gemerkt am Verkehr (`VK.bodenEcken`, gelegt in Raten im Gang des Verkehrs, `_verkehrBodenEckenGang`); ein neuer Stand des
    // Bodens kopiert sie nur. Bis hier rechnete jeder Edit der Welt (auch ein Wasser-Feld fern der Stadt, `_editGenZaehler`) sie
    // im Takt des Verkehrs neu, über jedes Stück jeder Zelle des Rasters (ein Stück, das drei Zellen berührt, dreimal): an der
    // 4851 Nami 4 594 Stücke (986 verschiedene), 79 653 Punkte, 318 612 Einträge — 177 ms in EINEM Bild („STOCKER 525 ms:
    // _tickVerkehr (siedlung-verkehr) 171.4“), und beim Anlegen dasselbe im Werk der Liste (`bewohner` 299–396 ms)
    _verkehrBodenBacken(S, B) {
        const VK = S.verkehr;
        if (!VK.bodenEcken || VK.bodenEcken.raster !== VK.spurRaster) {
            // (ein Verkehr ohne die gemerkte Liste — gelegt vor diesem Buch, der Tausch an einer lebenden Stadt: einmal ganz)
            const g = this._verkehrBodenEckenGang(VK);
            while (!g.next().done);
        }
        B.offen = VK.bodenEcken.ecken.slice();
    }
    // DIE ECKEN DES BODENS DER SPUR IN RATEN (der Gang des Verkehrs, `_verkehrAnlegenGang`; je `eckenJeRate` Stücke eine Rate): je
    // Stück des Rasters EINMAL (es liegt in jeder Zelle, die es berührt), je Punkt im Raster `bodenM` längs und bis `bodenRandM`
    // quer seine Zelle, am Ende je Zelle ihre vier Ecken — dieselbe Menge wie bis hier je Punkt vier Ecken. → { raster, ecken }
    *_verkehrBodenEckenGang(VK) {
        const V = AnazhRealm.VERKEHR;
        const m = V.bodenM;
        const R = VK.spurRaster;
        const [stuecke, zellen] = [new Set(), new Set()];
        for (const l of R.values())
            for (let i = 0; i < l.length; i += 5) {
                const [ax, az, bx, bz] = [l[i], l[i + 1], l[i + 2], l[i + 3]];
                const k = ax + "," + az + "," + bx + "," + bz;
                if (stuecke.has(k)) continue;
                stuecke.add(k);
                if (stuecke.size % V.eckenJeRate === 0) yield;
                const L = Math.hypot(bx - ax, bz - az) || 1;
                const [nx, nz] = [-(bz - az) / L, (bx - ax) / L];
                for (let t = 0; t <= L; t += m)
                    for (let q = -V.bodenRandM; q <= V.bodenRandM; q += m) {
                        const [x, z] = [ax + ((bx - ax) * t) / L + nx * q, az + ((bz - az) * t) / L + nz * q];
                        zellen.add(Math.floor(x / m) * 2097152 + Math.floor(z / m));
                    }
            }
        const ecken = new Set();
        let n = 0;
        for (const c of zellen) {
            if (n++ % (8 * V.eckenJeRate) === 0) yield;
            ecken
                .add(c)
                .add(c + 1)
                .add(c + 2097152)
                .add(c + 2097153); // die vier Ecken der Zelle
        }
        yield;
        return (VK.bodenEcken = { raster: R, ecken: [...ecken] });
    }
    _verkehrBodenPumpe(B) {
        const m = AnazhRealm.VERKEHR.bodenM;
        const t0 = performance.now();
        for (let n = 0; B.offen.length; n++) {
            if (!(n & 15) && performance.now() - t0 > AnazhRealm.VERKEHR.backMs) return;
            const k = B.offen.pop();
            const i = Math.round(k / 2097152);
            const v = B.karte.has(k) ? NaN : B.roh(i * m, (k - i * 2097152) * m);
            if (Number.isFinite(v)) B.karte.set(k, v);
        }
    }

    // DER WAGEN IM GEDRÄNGE (`_tickBewohner`, vor dem Takt der Köpfe; die Zelle legt `_bewohnerRasterLage`): je fahrendem Wagen drei Leiber längs seiner Achse
    // (Bug, Mitte, Heck; je Radius die halbe Breite × √2 — so deckt der vordere und hintere Leib die Ecken, deren Abstand zu
    // seiner Mitte; `kR` die Berührung samt Kapsel) mit seinem Tempo und Vorrang (`rueck` ∞; der fahrende mit `weg`: keiner
    // geht um ihn wie um einen Stehenden; der ruhende ohne — um ihn geht man; seinen Platz verlangt keiner) — das Ausweichen der
    // Bewohner (`_bewohnerAusweichen`) sieht ihn wie den Spieler.
    _verkehrImRaster(S) {
        const VK = S.verkehr;
        if (!VK || !VK.wagen.length) return;
        // ein neues Raster (die Liste der Siedlung wechselte, `_tickBewohner`) kennt keinen Leib des Wagens
        if (VK.raster !== S.raster) for (const W of VK.wagen) for (const o of W.leiber || []) o.rk = undefined;
        VK.raster = S.raster;
        for (const W of VK.wagen) {
            const e = W.entry;
            const faehrt = W.zustand === "faehrt" && e && e._fahr;
            // wer nicht fährt, steht auf seinem Platz als Wand der Wege: seine Leiber verlassen das Raster
            if (!faehrt) {
                for (const o of W.leiber || []) {
                    o.drinnen = true;
                    this._bewohnerRasterLage(S, o);
                }
                continue;
            }
            const fz = e._fahr;
            const [cy, sy] = [Math.cos(fz.yaw), Math.sin(fz.yaw)];
            const vx = fz.vlong * cy - fz.vlat * sy;
            const vz = -fz.vlong * sy - fz.vlat * cy;
            const [fx, fzz] = [Math.sin(e._rideYaw || 0), Math.cos(e._rideYaw || 0)];
            const L =
                W.leiber ||
                (W.leiber = [0, 1, 2].map(() => ({
                    leib: { position: { x: 0, z: 0 } },
                    vx: 0,
                    vz: 0,
                    weg: true,
                    rueck: Infinity,
                    same: -2,
                    drinnen: false,
                    // DER LEIB DES WAGENS heißt `wagenLeib`, nie `wagen`: `wagen` trägt der Bewohner, der ihn fährt (Fahrer und
                    // Nachtfahrer, `_verkehrAnlegen`) — auch zu Fuß. Bis hier hieß beides `wagen`, und jeder Leser, der den Leib des
                    // Wagens überging, überging den Fahrer mit: kein Wagen hielt vor einem Fahrer, der über seine Bahn ging, keiner
                    // bat ihn um Platz (stadt-voll 10 Uhr: Wagen 3 fuhr mit 7,6 m/s durch den Nachtfahrer 7:82:1 an der Bahn der
                    // Wende 924/354, 9 Proben „berührt Bewohner")
                    wagenLeib: W,
                    kR: W.hw * Math.SQRT2 + AnazhRealm.PLAYER_WALL_RADIUS + 0.05,
                    rk: undefined, // seine Zelle (`_bewohnerRasterLage`): die Gestalt steht ab der Geburt (Lehre 25)
                })));
            const mitte = (W.bug + W.heck) / 2;
            const ab = Math.max(0, (W.bug - W.heck) / 2 - W.hw);
            // der ruhende Wagen ist ein Stehender: um ihn geht der Gehende (`_bewohnerUm`), statt vor ihm zu warten, während er auf
            // ihn wartet (die Enge stand 40 s: ein Gehender 2,9 m vor dem Bug, beide warteten)
            const geht = !(fz.speed < AnazhRealm.VERKEHR.ruheMs);
            for (const [n, o] of L.entries()) {
                o.weg = geht;
                const s = mitte + (n - 1) * ab;
                [o.leib.position.x, o.leib.position.z, o.vx, o.vz] = [
                    e.position.x + fx * s,
                    e.position.z + fzz * s,
                    vx,
                    vz,
                ];
                o.drinnen = false;
                this._bewohnerRasterLage(S, o);
            }
        }
    }

    // DER VERKEHR GEHT MIT SEINER SIEDLUNG (`_bewohnerFort`): jeder Wagen verlässt den Bestand, jeder Fahrer seinen Wagen.
    _verkehrFort(S) {
        const VK = S.verkehr;
        if (!VK) return;
        for (const W of VK.wagen) {
            for (const f of W.fahrer) {
                f.amSteuer = false;
                f.wagen = null;
            }
            if (W.entry) W.entry._passagiere = null;
            if (W.entry) this.removeArchitecture(W.entry, { still: true });
            W.entry = null;
            if (W.ladungBild) {
                this.state.scene.remove(W.ladungBild);
                this._senkenWeg(W.ladungBild.userData.senke); // die Senken der Kisten (`_verkehrLadung`)
                W.ladungBild = null;
            }
            this._verkehrGespannFort(W); // die Tiere gehen mit ihrem Wagen
        }
        S.verkehr = null;
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_siedlung_verkehr]);

// ===== ATLAS · Siedlung/verkehr — Außen-Konstanten =====
// die Mitte und die vier Ecken eines Wagens (je ±halbe Länge, ±halbe Breite: `_verkehrFolge`)
AnazhRealm._verkehrEcken = Object.freeze([
    [0, 0],
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
]);
// DIE LÄNGE DER ECKE u eines Leibs M (rein, platz5 9.12.): vorn (u > 0) sein Bug, hinten (u < 0) sein Heck, die Mitte 0 — der Leib
// reicht von Heck bis Bug, nie ±hl. `M` trägt bug/heck (`_verkehrMass`: die Hülle samt Gespann; `W.kasten`: der starre Kasten); ohne
// sie die halbe Länge. Band: Fancher & Winkler, SAE 2000-01-0465 — jeder Teil eines Zugs fährt um seinen eigenen Abstand von der
// Achse, die Kupplung hinter ihm ist kein Leib; bis hier trug der Planwagen 9,8 m Phantom hinter seinem Heck. → m (+ vor dem Ursprung)
AnazhRealm._verkehrEckeL = function (M, u) {
    if (!u) return 0;
    const x = u > 0 ? M.bug : M.heck;
    return Number.isFinite(x) ? x : u * M.hl;
};
// DIE HALBE BREITE AN DER ECKE u (rein, platz5 9.12. R2): hinten steht, was das Heck trägt — ist es der Kasten (`M.kasten.heck` = Heck
// der Hülle), seine halbe Breite, nie die des Gespanns vor ihm (die Hülle nimmt je Maß das Größere). Bis hier ragte das Heck des
// geparkten Handkarrens (Kasten 0,60 m) 0,68 m breit: die Ausfahrt des Nachbarn am Kranz lief 0,95 m an ihm vorbei, verlangt waren
// 0,98 — er stand. → m
AnazhRealm._verkehrEckeW = function (M, u) {
    const K = M.kasten;
    return u < 0 && K && K.hw > 0 && Math.abs(M.heck - K.heck) < 1e-3 ? Math.min(K.hw, M.hw) : M.hw;
};
// DER NERV DER ECKE (O(1), auf der Länge, die die Folge ohnehin setzt): eine Ecke liegt zwischen Heck und Bug ihres Leibs — dahinter
// oder davor ein Phantom, das die Bahn des Nachbarn sperrt (Schwelle: die Stationen des Leibs selbst, 1 mm). → null oder der Grund
AnazhRealm._verkehrEckeHaelt = function (M, x) {
    if (!Number.isFinite(x)) return `ECKE OHNE ZAHL (${x})`;
    if (Number.isFinite(M.heck) && Number.isFinite(M.bug) && (x < M.heck - 1e-3 || x > M.bug + 1e-3))
        return `ECKE AUSSERHALB DES LEIBS: ${x.toFixed(2)} m, der Leib reicht ${M.heck.toFixed(2)} … ${M.bug.toFixed(2)} m`;
    return null;
};
// DER VERKEHR DES WIRTS (das Gesetz der Menge, des Netzes, der Wende und des Platzes lebt in fachwerk VERKEHR_GESETZ; hier, wie
// der Wirt fährt; welche Gattungen die Stadt fährt, sagt der Fahrzeug-Kern, vehicle-core `flotte`) · stufeM = so viel darf der Boden der Spur je halben Meter springen (mehr ist eine
// Wand: die Kante einer Erdbau-Platte) · ruheMs = darunter (ohne Gas) ruht ein Wagen: keine Hülle, keine Boxen, kein neues
// Bild · spurRandM = so viel Raum hält ein Stand über
// den halben Wagen und die Kapsel hinaus von jeder Spur (der Seitenraum `seitM` und das Ausscheren in der engsten Kurve,
// (parkL/2)²/(2·kurveR) = 0,66 m: kein Stand liegt in der Bahn, vor der ein Wagen hält) · querBreiten = so viele Breiten der
// Fahrbahn trägt ein Bein des Fußes in ihr, das sie quert (`_verkehrQuert`; mehr geht längs) · vorrangM = so weit vor seinem
// Bug beansprucht ein Wagen die Fahrbahn auch stehend, wenn er schon `vorrangWarteS` vor Leibern wartet (die Lücke im Strom;
// sonst beansprucht er sie in der Zeit, `_verkehrVorrang`) · DIE RAUM-ZEIT DER QUERUNG (`_verkehrQuerung`): querMs = wer quer
// langsamer geht, quert nicht (er steht, folgt, kommt entgegen), querRandS = so lange nach dem Ende der Querung ist ein Wagen
// frühestens an ihrem Ort, querHaltM = so weit vor der Kapsel eines Querenden hielte der Wagen noch, bliebe der stehen,
// querSchrittM = so weit vor der Fahrbahn oder einer Bahn entscheidet der Leib seine Querung · stil = der Fahrstil der Stadt (`_fahrerLinie`):
// quer = so viel des Reibkreises trägt seine Kurve (3,9 m/s² quer), lenk = so viel des Einschlags, den die Säule bei diesem Tempo
// trägt, brems = so fest bremst er vor ihr (3,9 m/s²), kriechMs = so langsam fährt er höchstens um eine Kehre; bis hier fuhr die
// Stadt den Stil des Ritts (85 % des Reibkreises, 8,3 m/s²
// quer): der Wagen kam mit 7 m/s in den Abbieger, und jede Korrektur der Linie ließ ihn schleudern · bodenM = das Raster des gemerkten Bodens der Spur (`_verkehrBoden`), bodenRandM = so weit neben jedem Stück der Spur backt er ihn vorab (`_verkehrBodenBacken`), eckenJeRate = so viele Stücke der Spur legt eine Rate seiner Ecken (`_verkehrBodenEckenGang`, ≈ 1,5 ms), backMs = so lange backt er ihn je Bild (`_verkehrBodenPumpe`) · kurveM = so weit mittelt die Linie seines Fahrers (`_fahrerLinie`; seine Spuren, Bögen und Kreise sind Gesetz — über die ±8 m des Wegenetzes schrumpfte der Kreis der Wende von 6,5 auf 5 m, der Knick am Ende der Strecke schnitt 2 m in die Gegenspur)
// · radFeinM = so nah federt jedes Rad einzeln auf seinem Boden ·
// standM = der Stand des Fahrers neben der Tür seines Wagens · einsteigM = so nah an ihm steigt er ein · tempoMs = das
// Tempo der Stadt (30 km/h) · folgeM = so weit sieht der Fahrer voraus (Wagen, Leiber) · abstandM = so weit hält er hinter
// einem Wagen und vor einem Leib · seitM = der Raum quer neben ihm · begegnungM = so viel Raum braucht er zwischen sich und
// einem, der ihm entgegenkommt · bremsMs2 = so fest bremst er für die Folge und vor einem
// Ort · vorM = die Haltelinie vor einem Ort · frageM = so viel vor seinem Bremsweg fragt er den Ort · platzS = so lange
// wartet er auf einen, der in seiner Spur steht, dann macht der ihm Platz (neben der Bahn je `platzBahnM` um seinen Fußpunkt) ·
// engeRandM = so weit vor einer Enge wartet, wer ihr entgegenkommt · armM = so weit über ihren Kreis hinaus misst eine Kreuzung
// die Spuren ihrer Arme (`Z.arme`: wo zwei Bahnen den Raum teilen) · blickNahM = so nah zeichnet ein Wagen auch außer dem Blick
// der Kamera (sein Schatten, die Ego-Sicht) · folgeTakt / denkTakt = nah sieht (Folge, Orte) und lenkt der Fahrer jeden so
// vielten Sim-Schritt (fern: jeden seiner Schritte der Leiter) · boxFernM = fern vom Spieler (über `huelleM`) ziehen seine
// Blocker erst nach so vielen Metern nach (dort fragt sie keiner) · eckeStueck = so viele Punkte der Linie (je Meter) um den
// Fußpunkt seiner Mitte sucht er die Ecken eines anderen · vorausM = so weit reicht seine Route voraus ·
// platzBogenM = der Bogen zwischen Platz und Kreis · leuteRandM = so weit über Bremsweg und Abstand hinaus sieht er Leiber · parkMs = darunter steht er (am Platz parkt er) · festS = so lange
// steht er ohne Grund, dann steckt er (gezählt, `zahl.fest`) · kriechAnteil / kriechS = langsamer als dieser Teil seines Soll-Tempos (`_verkehrSollMs`),
// länger als so lange: er kriecht, mit welchem Grund auch immer (gezählt, `zahl.kriechen`) · ankunftAbstandM /
// ankunftSchrittM = die Ankunft auf der Route: Abstand zum nächsten Wagen, Schritt der Suche · leiter = [Abstand m,
// Schritt-Teiler]: so selten fährt ein ferner Wagen · genauM = so nah zieht er seine Boxen je Schritt nach (sonst ab 0,5 m) ·
// huelleM = so nah fährt er mit der Probe seiner Hülle (Bau, Leib, Spieler; fern trägt die freie Spur des Gesetzes) · kappe = so
// viele Wagen schreiten höchstens je Sim-Schritt (`_verkehrSchritt`: der Rest mit seiner Zeit im nächsten) · ausBlick = so selten
// schreitet ein Wagen außer dem Blick der Kamera mindestens (jenseits der Hülle) · belegungM / belegungRandM = die Zelle der
// Belegung (`_verkehrBelegung`) und der Weg, den ein Wagen in einem Schritt höchstens fährt · umfahrMs = unter diesem Tempo steht,
// wen er umfährt (`_verkehrUmfahren`; den Bewohner erst nach umfahrNachS), umfahrRandM = so viel Raum hält er über `seitM` hinaus, umfahrRampeM = so lang schert er
// aus und ein, umfahrMaxM = so weit schert er höchstens rechts aus (sonst links). Wie nah der Leib sichtbar am Steuer sitzt, sagt
// die Stufe seines Wagens (`_archTraegt`), kein eigener Kreis.
AnazhRealm.VERKEHR = Object.freeze({
    stufeM: 0.2,
    ruheMs: 0.05,
    platzBahnM: 3,
    blickNahM: 8,
    trasseM: 30,
    trasseRandM: 3,
    trasseNick: 0.08,
    bildHolen: 0.1,
    spurN: 4,
    eckeStueck: 5,
    denkTakt: 2,
    folgeTakt: 3,
    boxFernM: 2,
    armM: 16,
    engeRandM: 5,
    spurRandM: 1,
    querBreiten: 2,
    vorrangM: 8,
    vorrangWarteS: 3,
    querMs: 0.3,
    querRandS: 0.5,
    querHaltM: 0.5,
    querSchrittM: 0.5,
    stil: Object.freeze({ quer: 0.4, lenk: 1, brems: 0.4, kriechMs: 2.5 }),
    bodenM: 0.5,
    bodenRandM: 1.5,
    eckenJeRate: 96,
    kurveM: 4,
    backMs: 0.5,
    radFeinM: 20,
    standM: 0.7,
    einsteigM: 1.5,
    tempoMs: 8.3,
    folgeM: 40,
    abstandM: 2.5,
    // die Zeitlücke hinter dem Wagen vor ihm (s): die des IDM, Treiber · Hennecke · Helbing 2000 (T 1,5 s, s0 2 m) — `_verkehrFolge`
    zeitLueckeS: 1.5,
    seitM: 0.3,
    begegnungM: 0.1,
    bremsMs2: 3.5,
    vorM: 1,
    frageM: 4,
    platzS: 2,
    vorausM: 160,
    platzBogenM: 4,
    kappe: 12,
    // so viele Sim-Schritte trägt ein Bild des Verkehrs höchstens, bevor ein neues beginnt (`_verkehrSchritt`): der nahe Wagen
    // schreitet je Bild, nie länger als 4/60 s (GEWÄHLT)
    bildSchritteMax: 4,
    ausBlick: 4,
    belegungM: 16,
    belegungRandM: 2,
    umfahrMs: 0.3,
    umfahrNachS: 4,
    umfahrRandM: 0.25,
    umfahrRampeM: 6,
    umfahrMaxM: 2.2,
    leuteRandM: 4,
    parkMs: 0.3,
    festS: 10,
    kriechAnteil: 0.25,
    kriechS: 15,
    ankunftAbstandM: 14,
    ankunftSchrittM: 15,
    leiter: Object.freeze([
        Object.freeze([0, 1]),
        Object.freeze([40, 2]),
        Object.freeze([100, 4]),
        Object.freeze([200, 8]),
    ]),
    genauM: 12,
    huelleM: 12,
    // so viele neue Proben des Bodens (`hoeheMitHerkunft`, ≈ 0,13 ms je Probe) trägt eine Rate des Gangs, der den Verkehr anlegt
    // (`_verkehrAnlegenGang`): ≈ 1 ms, das Werk der Liste geht danach in seine Frist zurück (Chou 2021: 33,3 ms je Bild)
    probenJeRate: 8,
});

// DER WAGEN STEHT (gestellt: in den Platz, an den Ort der Ankunft, nach dem Sprung der Uhr): jedes Tempo des Fahr-Zustands null,
// auch das abgeleitete `speed` (vehicle-core: hypot(vlong, vlat) je Unter-Schritt) — bis w4-verkehr-c2 trug der gestellte Wagen
// das Tempo seiner letzten Fahrt (5,55 m/s im Platz nach dem Sprung auf 23 Uhr: er hieß fahrend, ruhte nie)
AnazhRealm.VERKEHR_STEHT = Object.freeze({ vlong: 0, vlat: 0, yawRate: 0, speed: 0 });

// DAS GESPANN IM BILD (`_verkehrGespannTakt`): leiberJeBild = so viele Tier-Leiber klont ein Bild über alle Städte höchstens (ein
// Klon um 1 ms, `_buildCreatureGroup`; GEWÄHLT) · phaseJeTier = so weit (rad) versetzt jeder Platz den Takt seiner Beine gegen den davor
// (kein Gleichschritt; GEWÄHLT) · laeuftMs = ab diesem Tempo des Wagens läuft sein Gespann (`_kreaturLaeuft`; die Schwelle des Wilds,
// `_kreaturLaufTakt`: ein ab 0,2 m/s) · saumM = so viel trägt die Kugel des Gespanns über den fernsten Platz hinaus (eine halbe
// Leibeslänge samt Kopf; GEWÄHLT) · sohleM = der Fußabdruck des Menschen am Zug [quer, vor, hinten] um die Mitte seines Leibs (die
// Ecken, unter denen sein Stand den Boden liest, `_verkehrGespannFuss`; GEMESSEN am Guss des Menschen, Stufe 0, Sohle unter 2 cm:
// quer ±0,196 m, Zehe +0,201 m, Ferse −0,089 m) · lehne = so viel der Steigung unter seinem Fuß nimmt seine Lehne in den Hang (GEWÄHLT)
AnazhRealm.VERKEHR_GESPANN = Object.freeze({
    leiberJeBild: 2,
    phaseJeTier: 1.3,
    laeuftMs: 0.2,
    saumM: 2,
    sohleM: [0.196, 0.201, 0.089],
    lehne: 0.5,
    // DER WEG ALS ZEILE (`_verkehrGespannWegAn`, wie bewohner21 `wegStueckM` · `wegMinM` · `wegGangW` (hier `wegGangSaum`) · `wegGrundM`): das längste Stück
    // (m; KREATUR_SATZ.wegM trägt die Kugel des Satzes darum), das kürzeste, das eine Zeile lohnt (ein gescheiterter Versuch wartet
    // so weit), wie nah das Gewicht des Gangs am Fixpunkt seines Tempos stehen muss (`_gaitBlendStep`; 0,1 = ein Zehntel der Schritt-
    // Weite, der Sprung beim Abgang; bei 0,39 m/s verschiebt schon 5 mm/s Zittern des je Takt gemessenen Tempos das Ziel um 0,017), der Grund in der Mitte neben der Geraden (sonst halbiert
    // sich das Stück) — und die FREIGABE: so weit (m) darf der Wagen von seiner Zeile weichen, so weit (rad, Sinus) sein Blick
    // drehen, ehe das Stück endet (5 cm in ≥ 8 m Abstand, außerhalb der Blase: unter einem Pixel bei 1080 Zeilen und 60° Blick; GEWÄHLT)
    wegStueckM: 8,
    wegMinM: 1.5,
    wegGangSaum: 0.1,
    wegGrundM: 0.03,
    wegAbweichM: 0.05,
    wegWendeRad: 0.02,
});

// DIE HÜLLE DES LEIBS IM VERKEHR (`_verkehrMass`, der Bauer `VK.hlMax`, der Fahrplan je Linie): aus dem Fahr-Satz `d` (vehicle-core
// exportDrive) × Größe `sc` — Bug und Heck die Stationen des Wagens, vor ihm sein Gespann (`gespann.bug`, `gespann.halb`: die Nase
// und die halbe Breite der Tiere am Guss), je Maß das Größere; `hl` = max(Bug, −Heck) (das Rechteck symmetrisch um den Ursprung,
// so lang, dass es den Leib trägt), `laenge` = Bug − Heck. Ein Wagen ohne Tier trägt seine Stationen allein (byte-gleich).
// DIE MENSCHEN AM ZUG GEHÖREN ZUM LEIB wie das Gespann (`traeger`: Bug, Heck — der Schieber hinter dem Wagen —, halbe Breite), und das
// Gespann, das hinter dem Kasten geht (die Trage: `gespann.heck`), längt das Heck.
AnazhRealm._verkehrHuelle = function (d, sc = 1) {
    const [h, g, t] = [d.huelle, d.gespann, d.traeger];
    const bug = Math.max(h.noseX, g && g.bug > 0 ? g.bug : -Infinity, t && t.bug > 0 ? t.bug : -Infinity) * sc;
    const heck = Math.min(h.tailX, g && g.heck < 0 ? g.heck : Infinity, t && t.heck < 0 ? t.heck : Infinity) * sc;
    const hw = Math.max(h.bw, g && g.halb > 0 ? g.halb : -Infinity, t && t.halb > 0 ? t.halb : -Infinity) * sc;
    return { bug, heck, hl: Math.max(bug, -heck), hw, laenge: bug - heck };
};

// DER FAHRPLAN (`_verkehrFahrplanLegen`, der Wagen als Funktion seiner Zeit): haltS = so lange hält die Linie an jeder Wende, an der
// ein Anlass beginnt (dazu der Rest bis zum Takt der Stadt, `_verkehrTakt`) · haltRandS = so lange vor der Ankunft und nach der
// Abfahrt hält der Versatz den Halt frei (der nächste Wagen holt den Haltenden nie ein) · querMs2 = so viel Querbeschleunigung trägt
// seine Kurve (der Stil der Stadt, `VERKEHR.stil.quer` des Reibkreises: 3,9 m/s²) · randS = so lange vor und nach einer Enge oder
// Kreuzung hält der Versatz sie frei · abstandS = so weit folgen zwei Wagen derselben Linie einander höchstens nah (8,3 m/s · 6 s =
// 50 m) · schrittS = das Raster der Wahl des Versatzes
// · schichtH = so oft (Stunden der Uhr) liest der Takt, wer am Wagen Schicht hat ·
// ortM = so dicht trägt die Linie ihre Orte für den Blick auf den Fahrer (`_verkehrLinieOrte`) · standM = so weit (m seiner Linie) steigt
// das Bild des fernen Wagens auf der Steigung seines letzten Stands, ehe es die Ebene der Räder neu fragt (`_verkehrFernStellen`) · folgeM
// = so nah (m) muss die Funktion dem gesehenen Wagen am Steuer sein, damit er ihr folgt (`_verkehrFolgt`; ungesehen folgt er sofort)
// · reaktionS = die Reaktionszeit der Haltesichtweite (RAL 2012 / RASt 06: 2 s; AASHTO 2,5 s), ab der die Linie eine Engstelle hält
// (`_verkehrTakt`, `sicht`) · tempoTeilt = so weit (Verhältnis) darf das Tempo der Wagen einer Linie auseinander liegen — wer langsamer ist, fährt seine eigene (`_verkehrFahrplanGang`; ein Mensch am Daihachiguruma geht 1,0–1,3 m/s, ein Ochse 0,7–0,9) · taktMehrN = so viele Runden je Tag weniger versucht der Takt höchstens über die Last hinaus, bis der
// Versatz ohne Treffen trägt (`_verkehrFahrplanLegen`) · legenJeBild = so viele Scheiben des Fahrplans legt ein Bild über alle
// Städte (`_verkehrFahrplanSchritt`; eine Scheibe: der Takt einer Linie oder ein Anlauf des Versatzes) · kolonneN = so viele Wagen
// hält eine Kolonne höchstens zusammen (`_verkehrFahrplanGang`: je Platz einer am Halt) · lueckeM = so viel Luft steht zwischen
// zweien der Kolonne am Halt (die Schlange im Stau: 7–7,5 m je Wagen, HCM, bei 4,5–5 m Länge) · laengeM = die Länge eines Wagens
// ohne Hülle im Fahr-Satz · haltLadenS = so lange hält, wer liefert (laden, abladen; die Linie hält `haltS`: aussteigen, einsteigen)
// · huelleQuerM = so viel weiter als seine Hülle hält der Wagen der Kolonne den Leib des vorderen (`_verkehrKolonneFolgeGang`)
// · huelleRandM = so viel länger zählt die Vorfahrt jeden Leib (die Punkte der Linie liegen je Meter; die Haltlinie liegt so weit
// vor der Kreuzung) · kreuzRandS = so lange nach der Durchfahrt des Bevorrechtigten wartet der Wartepflichtige noch · kreuzWeitM =
// so weit über ihren Kreis hinaus sucht die Vorfahrt, wo sich die Wege einer Kreuzung berühren · blickS = so oft (Spiel-s) fragt,
// wer im Warten steht, seine Bahn und die Orte neu (`_verkehrWarteSchritt`; unter der Reaktion 0,7 s, Green 2000) · lueckeS = so
// nah (s) muss ein Ort vor dem Anfahrenden liegen, damit er die Lücke an ihm fragt (`_verkehrLuecke`; HCM-Grenzlücke 4,1–7,1 s)
AnazhRealm.VERKEHR_FAHRPLAN = Object.freeze({
    blickS: 0.25,
    lueckeS: 7.1,
    reaktionS: 2,
    taktMehrN: 2,
    tempoTeilt: 1.2,
    legenJeBild: 1,
    kolonneN: 4,
    lueckeM: 2.5,
    laengeM: 4.5,
    haltLadenS: 30,
    huelleQuerM: 0.1,
    huelleRandM: 0.5,
    kreuzRandS: 1,
    kreuzWeitM: 15,
    haltMinS: 4,
    engLueckeM: 15,
    schichtH: 0.01,
    ortM: 10,
    standM: 1,
    folgeM: 3,
    haltS: 8,
    haltRandS: 2,
    querMs2: 3.9,
    randS: 2,
    abstandS: 6,
    schrittS: 1,
});

// DER TAKT EINER LINIE — rein: die Züge eines Rings ([{ pts, halt }], halt der Index des Punkts, an dem sie hält, sonst −1), die Orte,
// die einer zur Zeit befährt ([{ x, z, r, sicht }] oder null; `sicht`: die Engstelle, gehalten ab der Haltesichtweite vor ihr), das
// Gesetz G { tagS, tempoMs, querMs2, bremsMs2, anfahrMs2 (ohne: bremsMs2), kriechMs, kurveM, haltS, reaktionS }.
// Je Punkt das Tempo des Fahr-Satzes in geschlossener Form: höchstens tempoMs, in der Kurve √(querMs2 · R) (R der Umkreis der
// Punkte ±kurveM, mindestens kriechMs), am Halt 0, dazwischen Anfahren und Bremsen mit bremsMs2 (vor und zurück um den Ring);
// zwischen zwei Punkten gleichmäßig beschleunigt. Ganze Runden je Tag: T = tagS / k, der Rest geht an die Halte. → { x, z, s, v,
// ab, auf (die Zeit der Ankunft und Abfahrt je Punkt in [0, T)), T, k, L, zugAb (der erste Punkt je Zug), belegt [[ort, von, bis,
// seite, kernVon, kernBis]] (die Zeit je Durchfahrt eines Orts, bis > T, wo sie über den Anfang reicht, von < 0, wo die Sicht vor
// ihm über den Anfang reicht; `seite` die Seite, von der er in eine Engstelle fährt; der Kern die Zeit IN ihm, ohne Sicht und Rand)
// } oder null.
AnazhRealm._verkehrTakt = function (zuege, orte, G) {
    const gang = AnazhRealm._verkehrTaktGang(zuege, orte, G);
    for (;;) {
        const r = gang.next();
        if (r.done) return r.value;
    }
};
// (der Takt als Gang: die Punkte, die Kurve, der Rest je eine Scheibe — `_verkehrFahrplanGang`; kalt, ehe der Takt der Seite
// übersetzt ist, kostet eine Linie von 1091 Punkten in einem Zug 7–10 ms)
AnazhRealm._verkehrTaktGang = function* (zuege, orte, G) {
    // (näher als r: das Quadrat entscheidet, wo es weit genug von r² liegt — nur knapp daran fragt Math.hypot, dasselbe Urteil wie
    // immer, ohne seinen Preis je Punkt; Gebot 7)
    const naeher = (dx, dz, r) => {
        const [q, r2] = [dx * dx + dz * dz, r * r];
        return q < r2 * (1 - 1e-9) ? true : q > r2 * (1 + 1e-9) ? false : Math.hypot(dx, dz) < r;
    };
    const [X, Z, H, zugAb] = [[], [], [], []];
    for (const m of zuege) {
        zugAb.push(X.length);
        m.pts.forEach((q, k) => {
            const n = X.length;
            if (n && naeher(q.x - X[n - 1], q.z - Z[n - 1], 0.05)) {
                if (k === m.halt) H[n - 1] = m.haltS || G.haltS;
                return;
            }
            X.push(q.x);
            Z.push(q.z);
            H.push(k === m.halt ? m.haltS || G.haltS : 0);
        });
    }
    while (X.length > 2 && naeher(X[X.length - 1] - X[0], Z[Z.length - 1] - Z[0], 0.05)) {
        X.pop();
        Z.pop();
        H.pop();
    }
    const n = X.length;
    if (n < 3) return null;
    const nx = (i) => (i + 1) % n;
    const s = new Float64Array(n + 1);
    for (let i = 0; i < n; i++) s[i + 1] = s[i] + Math.hypot(X[nx(i)] - X[i], Z[nx(i)] - Z[i]);
    const L = s[n];
    const ds = (i) => s[i + 1] - s[i];
    // DER HALT JE WAGEN (die Kolonne hält als Ganzes, Koordinator 5.12.): der Wagen am Platz j der Kolonne hält `haltZurueckM`
    // vor dem Halt der Linie — hinter dem vor ihm, nie in ihm. `halte`: die Halte in der Folge der Linie (je Platz derselbe Halt)
    const halte = [];
    for (let i = 0; i < n; i++) if (H[i]) halte.push(i);
    if (G.haltZurueckM > 0)
        for (const [h, i] of halte.entries()) {
            let j = i;
            for (let m = 0; m < n && (s[i] - s[j] + L) % L < G.haltZurueckM; m++) j = (j - 1 + n) % n;
            if (H[j]) continue; // (ein anderer Halt liegt dort: der Platz bleibt am Halt)
            [H[j], H[i], halte[h]] = [H[i], 0, j];
        }
    yield;
    // die Kurve: die Krümmung der Linie je Punkt (`_verkehrLinieKrumm`, der Umkreis über ±kurveM)
    const v = new Float64Array(n);
    const kr = AnazhRealm._verkehrLinieKrumm(X, Z, s, L, G.kurveM);
    for (let i = 0; i < n; i++) {
        const R = kr[i] ? 1 / Math.abs(kr[i]) : Infinity;
        v[i] = H[i] ? 0 : Math.min(G.tempoMs, Math.max(G.kriechMs, Math.sqrt(G.querMs2 * R)));
    }
    yield;
    // Anfahren und Bremsen um den Ring (zweimal herum: der Anfang erbt vom Ende)
    // (anfahren mit `anfahrMs2`, der Beschleunigung des Wagens — ohne sie wie gebremst)
    const anfahr = G.anfahrMs2 > 0 ? G.anfahrMs2 : G.bremsMs2;
    for (let k = 0; k < 2 * n; k++) {
        const i = k % n;
        v[nx(i)] = Math.min(v[nx(i)], Math.sqrt(v[i] * v[i] + 2 * anfahr * ds(i)));
    }
    for (let k = 2 * n - 1; k >= 0; k--) {
        const i = k % n;
        v[i] = Math.min(v[i], Math.sqrt(v[nx(i)] * v[nx(i)] + 2 * G.bremsMs2 * ds(i)));
    }
    const dt = (i) => (v[i] + v[nx(i)] > 1e-6 ? (2 * ds(i)) / (v[i] + v[nx(i)]) : ds(i) / 0.5);
    let [fahr, nH] = [0, 0];
    let haltSumme = 0; // (die Dauer jedes Halts aus der Rolle seines Anlasses, `_verkehrFahrplanGang`)
    for (let i = 0; i < n; i++) [fahr, nH, haltSumme] = [fahr + dt(i), nH + (H[i] ? 1 : 0), haltSumme + H[i]];
    const T0 = fahr + haltSumme;
    // (der Takt der Stadt `G.T`, so er die Runde trägt: alle Linien einer Stadt fahren denselben, sonst träfen sich zwei im Lauf des Tags)
    // DER HALT TRÄGT DEN TAKT DER STADT (Koordinator 6.12.): fehlt der Linie zum Takt der Stadt weniger, als ihre Halte kürzer sein
    // dürfen (bis `haltMinS`; wer lädt, `haltLadenS`, nie), hält sie so viel kürzer — je Halt nach dem, was er hergibt. Bis hier fuhr
    // sie dann eine Runde weniger je Tag: in Daetert mit Kolonnen zu vier der vierte Platz (T0 156,7 s gegen 156,5 s) 163,6 s — die
    // Stadt fuhr zwei Takte, und der Versatz trug nicht
    const kurz = (i) => (G.T > 0 && G.haltMinS !== undefined && H[i] && !(H[i] >= G.haltLadenS - 1e-6) ? Math.max(0, H[i] - G.haltMinS) : 0); // prettier-ignore
    let kurzS = 0;
    for (let i = 0; i < n; i++) kurzS += kurz(i);
    const k = Math.max(1, Math.floor(G.tagS / (G.T >= T0 - kurzS ? G.T : T0)));
    const T = G.tagS / k;
    if (T < T0 && kurzS > 0) {
        const q = Math.min(1, (T0 - T) / kurzS);
        for (let i = 0; i < n; i++) {
            const x = kurz(i) * q;
            [H[i], haltSumme] = [H[i] - x, haltSumme - x];
        }
    }
    // DER REST BIS ZUM TAKT GEHT AN DEN HALT, NIE AN DIE FAHRT (Koordinator 6.12., „die Karren kriechen“; der Taktfahrplan der
    // Bahn: gefahren wird im eigenen Tempo, gewartet am Knoten — laden, verschnaufen): was der Takt über Fahrt und Halte hinaus
    // verlangt, liegt zu gleichen Teilen an den Halten der Linie; das v-Profil bleibt min(Tempo, Kurve, Anfahren, Bremsen). Ohne
    // Halt dehnt der Rest die Fahrt wie bisher. Bis hier hielt jeder Halt höchstens `haltS` länger und der Rest dehnte die Fahrt
    // (gleichmäßig langsamer): an Nami fiel der Ochsenkarren von 0,8 auf 0,69 m/s, im Bild maß Radeon 0,33 m/s — „der Zug kriecht“
    const mehr = nH ? Math.max(0, T - fahr - haltSumme) / nH : 0;
    const dehn = (T - haltSumme - nH * mehr) / fahr;
    const [ab, auf] = [new Float64Array(n), new Float64Array(n)];
    for (let i = 0, t = 0; i < n; i++) {
        ab[i] = t;
        auf[i] = t + (H[i] ? H[i] + mehr : 0);
        t = auf[i] + dt(i) * dehn;
    }
    for (let i = 0; i < n; i++) v[i] /= dehn;
    // die Durchfahrten der Orte: je Lauf der Punkte in seinem Kreis die Zeit vom ersten bis hinter den letzten
    const belegt = [];
    (orte || []).forEach((O, oi) => {
        if (!O) return;
        const drin = (i) => naeher(X[i] - O.x, Z[i] - O.z, O.r);
        const laeufe = [];
        for (let i = 0; i < n; i++) {
            if (!drin(i) || (i > 0 && drin(i - 1))) continue;
            let j = i;
            while (j + 1 < n && drin(j + 1)) j++;
            laeufe.push([i, j + 1 < n ? ab[j + 1] : T]);
        }
        // (ein Lauf über den Anfang des Rings: der letzte und der erste sind einer)
        if (laeufe.length > 1 && drin(0) && drin(n - 1)) {
            const erst = laeufe.shift();
            laeufe[laeufe.length - 1][1] = T + erst[1];
        }
        for (const [i, bis] of laeufe) {
            // DIE ENGSTELLE MIT SICHT (`O.sicht`, Koordinator 5.12.): in sie fährt nur, wem sie frei gemeldet ist, noch ehe er sie
            // sieht — die Linie hält sie ab dem Punkt, an dem er vor ihr noch halten könnte: die Haltesichtweite (RAL 2012 / RASt 06:
            // Reaktionsweg v · tR mit tR = 2 s, dazu der Bremsweg v² / (2 a); AASHTO „stopping sight distance“ ebenso, a = 3,4 m/s²)
            // aus dem Tempo der Linie davor und dem Bremsen des Fahr-Satzes (`bremsMs2`). Bei 8,3 m/s 26 m — bis hier hielt der
            // Fahrplan die Enge nur, solange einer in ihrem Kreis fuhr
            let k = i;
            if (O.sicht)
                for (let m = 0, vm = v[i], z = 0; z < n && m < vm * G.reaktionS + (vm * vm) / (2 * G.bremsMs2); z++) {
                    k = (k - 1 + n) % n;
                    m += ds(k);
                    vm = Math.max(vm, v[k]);
                }
            // (die Seite, von der er in die Engstelle fährt: dieselbe Linie in derselben Richtung folgt sich selbst, `_verkehrOrtTrifft`)
            const e = (i - 1 + n) % n;
            // (samt dem Kern: die Zeit, in der er IN ihr fährt — der Versatz wiegt ihn schwerer als die Sicht davor)
            belegt.push([oi, ab[k] - (k > i ? T : 0), bis, O.sicht ? Math.atan2(Z[e] - O.z, X[e] - O.x) : undefined, ab[i], bis]); // prettier-ignore
        }
    });
    // DER HALT IST EIN ORT (die Linie holt dort den ein, der vor ihr hält): belegt von der Ankunft bis zur Abfahrt samt `haltRandS`
    // (auch sein Kern: so lange bremst der Nächste hinein, fährt der Haltende an), sein Name die Stelle (dieselbe Wende einer anderen
    // Linie ist derselbe Halt)
    for (let i = 0; i < n; i++)
        if (H[i]) belegt.push(["h" + Math.round(X[i]) + "," + Math.round(Z[i]), ab[i] - G.haltRandS, auf[i] + G.haltRandS, undefined, ab[i] - G.haltRandS, auf[i] + G.haltRandS]); // prettier-ignore
    return { x: X, z: Z, s, v, kr, ab, auf, T, T0, k, L, zugAb, belegt, n, halte };
};

// DIE KOLONNE IM BOGEN (Koordinator 5.12.: die Kolonne hält als Ganzes) — rein: der Wagen B am Platz hinter A hält zugleich mit A,
// `folgeM` hinter ihm; im Fahren fährt jeder seine Linie, und wo A langsamer wird (die Kehre), holte B ihn ein — darum folgt B um
// d Sekunden später, das kleinste d (je `schritt`) mit dem Abstand längs der Bahn nirgends unter `folgeM` (je `schritt` der
// Runde gefragt; je d eine Scheibe). Bis hier fuhr der Dritte jeder Kolonne von Daetert in der Kehre bei −104/−129 je Runde 9 s
// näher als 2,4 m hinter dem Zweiten. DER LEIB IN DER KEHRE (Koordinator 6.12.): längs der Bahn hält er den Abstand, quer über
// den Bogen nicht — wo A um 90° gedreht ist, schwenkt sein Heck über die Bahn von B; folgt B dicht (längs näher als vier
// Abstände), berührt sein Leib den von A nie (`_verkehrLeibUeber`, die Hülle beider samt `rand`). Bis hier stießen in der Kehre
// von Daetert (−104/−132) die Leiber der Kolonne je Runde bis 0,59 m ineinander. → d (s)
AnazhRealm._verkehrKolonneFolgeGang = function* (A, B, folgeM, schritt, rand) {
    const leib = A.hl > 0 && B.hl > 0 && rand !== undefined;
    const [hA, hB] = [A.halte && A.halte[0], B.halte && B.halte[0]];
    if (hA === undefined || hB === undefined) return 0;
    const off = B.ab[hB] - A.ab[hA]; // (B bei τ + off steht, wo A bei τ: zugleich am Halt)
    const T = A.T;
    // (je 240 Fragen eine Scheibe: der Takt des Fuhrwerks im Dorf ist lang — Nami T 900 s, eine Runde in einer Scheibe 1,8 ms; je
    // 480 trug Daetert mit drei Wenden 2 ms)
    let frage = 0;
    for (let d = 0; d < T / 4; d += schritt) {
        let gut = true;
        for (let t = 0; t < T && gut; t += schritt) {
            if (++frage % 240 === 0) yield;
            const [a, b] = [AnazhRealm._verkehrLage(A, t), AnazhRealm._verkehrLage(B, t + off - d)];
            // (der Abstand längs der Bahn: beide fahren dieselbe, nur ihre Halte liegen je Platz anders)
            const ds = (((a.s - b.s) % A.L) + A.L) % A.L;
            if (ds < folgeM && (a.v > 0 || b.v > 0)) gut = false;
            else if (leib && ds < 4 * folgeM && (a.v > 0 || b.v > 0) && AnazhRealm._verkehrLeibUeber(a, A, b, B, rand))
                gut = false;
        }
        if (gut) return d;
        yield;
    }
    return 0;
};

// DIE PLÄTZE DER HALTE SIND ORTE (die Kolonne, `_verkehrFahrplanGang`) — rein: jeder Platz, an dem eine Linie hält (`halte`), ist
// für jede andere Linie, die in seiner Richtung über ihn fährt (näher als die Länge des Wagens, der dort steht), ein Ort ohne
// Richtung: belegt, solange sie über ihn fährt (`belegt` wie `_verkehrTakt`, sein Name der des Halts). Der Versatz legt so keine
// Kolonne in eine, die vor ihr hält. Schreibt in `linien[*].belegt`. Als Gang je vier Plätze einer Linie eine Scheibe (Daetert
// mit drei Wenden: alle in einer 1,8 ms); `_verkehrHaltePlaetze` in einem Zug.
AnazhRealm._verkehrHaltePlaetzeGang = function* (linien) {
    const name = (P, i) => "h" + Math.round(P.x[i]) + "," + Math.round(P.z[i]);
    const plaetze = new Map();
    let zahl = 0;
    for (const P of linien)
        for (const i of P.halte || []) {
            const j = (i + 1) % P.n;
            plaetze.set(name(P, i), {
                x: P.x[i],
                z: P.z[i],
                dx: P.x[j] - P.x[i],
                dz: P.z[j] - P.z[i],
                r: P.laengeM || 0,
            });
        }
    for (const P of linien) {
        const eigen = new Set((P.halte || []).map((i) => name(P, i)));
        for (const [o, Q] of plaetze) {
            if (eigen.has(o) || !(Q.r > 0)) continue;
            const drin = (i) => {
                const j = (i + 1) % P.n;
                const [dx, dz] = [P.x[i] - Q.x, P.z[i] - Q.z];
                return dx * dx + dz * dz < Q.r * Q.r && (P.x[j] - P.x[i]) * Q.dx + (P.z[j] - P.z[i]) * Q.dz > 0;
            };
            const laeufe = [];
            for (let i = 0; i < P.n; i++) {
                if (!drin(i) || (i > 0 && drin(i - 1))) continue;
                let j = i;
                while (j + 1 < P.n && drin(j + 1)) j++;
                laeufe.push([P.ab[i], j + 1 < P.n ? P.ab[j + 1] : P.T]);
            }
            if (laeufe.length > 1 && drin(0) && drin(P.n - 1)) {
                const erst = laeufe.shift();
                laeufe[laeufe.length - 1][1] = P.T + erst[1];
            }
            for (const [a, b] of laeufe) P.belegt.push([o, a, b, undefined, a, b]);
            if (++zahl % 4 === 0) yield;
        }
    }
    return linien;
};
AnazhRealm._verkehrHaltePlaetze = function (linien) {
    for (const g = AnazhRealm._verkehrHaltePlaetzeGang(linien); ;) {
        const r = g.next();
        if (r.done) return r.value;
    }
};

// DIE ENGEN AUS DEM LEIB (Koordinator 6.12.: die Vorfahrt; Form folgt Funktion) — rein, als Gang (je 32 Punkte eine Scheibe): wo der
// Leib einer Linie (`hl`, `hw` samt `randL`, `randQ`, `_verkehrLeibUeber`) den einer anderen berührt — oder ihren eigenen an einer
// anderen Stelle (längs der Bahn weiter als `folgeM`: näher folgt sie sich selbst, der Versatz hält `abstandS`) —, können zwei Wagen
// dort nicht aneinander vorbei: ein enges Stück. Jeder Lauf solcher Punkte einer Linie ist ein Weg (Lücken kürzer als `lueckeM`
// gehören dazu: dort stünde die Kolonne in beiden), je Paar sich berührender Wege die Zone, in der sich die Leiber berühren
// (`zone`, einen Punkt weiter je Seite) — die Kreuzung (`ki`: ihr Kreis samt Hülle und `weitM` trägt die Mitte des Wegs) wie die
// Engstelle, die der Plan nicht als Zone kennt. DIE HALTLINIE liegt am Anfang der ersten Zone: dort steht der Leib, ohne einen
// anderen Weg zu berühren (`_verkehrKreuzHaltlinien`). Jedes Paar ist ein Ort des Versatzes (`_verkehrKreuzBelegt`), sein Gesetz die
// Vorfahrt (`_verkehrVorfahrt`), sein Warten Teil des Plans jeder Kolonne (`_verkehrVersatzGang` mit `vf`, `_verkehrWarp`). Bis hier
// kannte der Plan nur die Engstellen des Netzes (zwei in Daetert): in Daetert berühren sich die Leiber der Linie an elf Stücken,
// die Kreuzung bei −120/−180 und die Rampe bei −45/−155 trafen die Kolonnen ungewarnt. `linien`: die rohen des Fahrplans, je Ring
// eine (dieselben Punkte wie jeder Platz der Kolonne) → { wege: [{ ring, ki, ein, aus, pts, hl, hw, zone: Map(b → [k0, k1]) }],
// je: je Linie [{ weg, idx (die Punkte der Linie) }] }
AnazhRealm._verkehrEngGang = function* (linien, kreuz, G) {
    const gier = (P, i) => {
        for (let k = 1; k < P.n; k++) {
            const j = (i + k) % P.n;
            if (Math.hypot(P.x[j] - P.x[i], P.z[j] - P.z[i]) > 1e-6)
                return Math.atan2(P.x[j] - P.x[i], P.z[j] - P.z[i]);
        }
        return 0;
    };
    const um = (x, m) => ((x % m) + m) % m;
    const G_ = linien.map((P) => {
        const g = new Float64Array(P.n);
        for (let i = 0; i < P.n; i++) g[i] = gier(P, i);
        return g;
    });
    yield; // (die Gier jeder Linie eine Scheibe)
    const hit = linien.map((P) => new Uint8Array(P.n));
    const paare = [];
    let zaehl = 0;
    for (const [la, A] of linien.entries())
        for (let lb = la; lb < linien.length; lb++) {
            const B = linien[lb];
            const weit = A.hl + A.hw + B.hl + B.hw + 2 * (G.randL + G.randQ);
            const raster = new Map();
            for (let j = 0; j < B.n; j++) {
                const k = Math.floor(B.x[j] / weit) + "," + Math.floor(B.z[j] / weit);
                if (!raster.has(k)) raster.set(k, []);
                raster.get(k).push(j);
            }
            for (let i = 0; i < A.n; i++) {
                const [cx, cz] = [Math.floor(A.x[i] / weit), Math.floor(A.z[i] / weit)];
                const a = { x: A.x[i], z: A.z[i], gier: G_[la][i] };
                for (let dx = -1; dx <= 1; dx++)
                    for (let dz = -1; dz <= 1; dz++)
                        for (const j of raster.get(cx + dx + "," + (cz + dz)) || []) {
                            if (la === lb && (j <= i || Math.min(um(A.s[j] - A.s[i], A.L), um(A.s[i] - A.s[j], A.L)) < G.folgeM)) continue; // prettier-ignore
                            if (la !== lb && Math.cos(G_[lb][j] - a.gier) > 0.9) continue; // (zwei Ringe in einer Richtung folgen sich)
                            if (!AnazhRealm._verkehrLeibUeber(a, A, { x: B.x[j], z: B.z[j], gier: G_[lb][j] }, B, G.randL, G.randQ)) continue; // prettier-ignore
                            hit[la][i] = hit[lb][j] = 1;
                            paare.push(la, i, lb, j);
                        }
                if (++zaehl % 8 === 0) yield;
            }
        }
    // (die Läufe je Linie, Lücken kürzer als `lueckeM` geschlossen; je Lauf ein Weg samt einem Punkt davor und dahinter)
    const wege = [];
    const je = linien.map(() => []);
    const lauf = linien.map((P) => new Int32Array(P.n).fill(-1));
    for (const [li, P] of linien.entries()) {
        const n = P.n;
        const h = hit[li];
        let s0 = 0;
        while (s0 < n && h[s0]) s0++;
        if (s0 >= n) continue;
        const L = [];
        for (let u = 1; u <= n; u++) {
            const i = (s0 + u) % n;
            if (!h[i] || h[(i - 1 + n) % n]) continue;
            let j = i;
            while (h[(j + 1) % n]) j = (j + 1) % n;
            if (L.length && um(P.s[i] - P.s[L[L.length - 1][1]], P.L) < G.lueckeM) L[L.length - 1][1] = j;
            else L.push([i, j]);
        }
        if (L.length > 1 && um(P.s[L[0][0]] - P.s[L[L.length - 1][1]], P.L) < G.lueckeM) L[0][0] = L.pop()[0];
        for (const [i0, i1] of L) {
            const idx = [];
            for (let i = (i0 - 1 + n) % n; ; i = (i + 1) % n) {
                idx.push(i);
                if (i === (i1 + 1) % n || idx.length > n) break;
            }
            const pts = idx.map((i) => ({ x: P.x[i], z: P.z[i], gier: G_[li][i], i }));
            const mi = pts[pts.length >> 1];
            const ki = kreuz.findIndex((K) => Math.hypot(mi.x - K.x, mi.z - K.z) < K.r + P.hl + G.weitM);
            for (const [k, i] of idx.entries()) if (k > 0 && k < idx.length - 1) lauf[li][i] = wege.length;
            wege.push({
                ring: li,
                ki,
                ein: pts[0],
                aus: pts[pts.length - 1],
                pts,
                idx,
                hl: P.hl,
                hw: P.hw,
                zone: new Map(),
            });
            je[li].push({ weg: wege.length - 1, idx });
        }
    }
    yield;
    // (je Paar sich berührender Punkte die Zone beider Wege — je Weg seine Punkte als Karte, je 1 024 Paare eine Scheibe: an
    // Daetert mit drei Wenden trug das Suchen im Index aller Paare 4,7 ms in einer)
    const stelle = new Map();
    const dazu = (a, b, i) => {
        const W = wege[a];
        if (!stelle.has(W)) stelle.set(W, new Map(W.idx.map((j, k) => [j, k]).reverse()));
        const k = stelle.get(W).has(i) ? stelle.get(W).get(i) : -1;
        const z = W.zone.get(b);
        if (!z) W.zone.set(b, [k, k]);
        else [z[0], z[1]] = [Math.min(z[0], k), Math.max(z[1], k)];
    };
    for (let q = 0; q < paare.length; q += 4) {
        if (q && q % 4096 === 0) yield;
        const [a, b] = [lauf[paare[q]][paare[q + 1]], lauf[paare[q + 2]][paare[q + 3]]];
        if (a < 0 || b < 0 || a === b) continue;
        dazu(a, b, paare[q + 1]);
        dazu(b, a, paare[q + 3]);
    }
    for (const W of wege)
        for (const z of W.zone.values()) [z[0], z[1]] = [z[0] - 1, Math.min(W.pts.length - 1, z[1] + 1)];
    return { wege, je };
};
// (die Durchfahrten der Linie P als Orte des Versatzes: je Paar sich berührender Wege ein Ort, belegt über die Zone — sein Kern
// ganz: dort berühren sich die Leiber; wer denselben Weg fährt, folgt: seine Seite 0, die des anderen π) → P
AnazhRealm._verkehrKreuzBelegt = function (P, kw) {
    if (!kw) return P;
    for (const p of kw.je[P.ring] || [])
        for (const [b, [k0, k1]] of kw.wege[p.weg].zone) {
            const t0 = P.ab[p.idx[k0]];
            const t1 = t0 + ((((P.ab[p.idx[k1]] - t0) % P.T) + P.T) % P.T);
            const [o, seite] = ["k" + Math.min(p.weg, b) + "|" + Math.max(p.weg, b), p.weg < b ? 0 : Math.PI];
            P.belegt.push([o, t0, t1, seite, t0, t1]);
        }
    return P;
};
// (die Haltlinien der Linie P: je Durchfahrt, deren Weg einen anderen kreuzt, die Zeit an der Haltlinie und hinter der letzten
// Zone) → [{ weg, tH, t1 }]
AnazhRealm._verkehrKreuzHaltlinien = function (P, kw) {
    const out = [];
    for (const p of (kw && kw.je[P.ring]) || []) {
        const Z = [...kw.wege[p.weg].zone.values()];
        if (!Z.length) continue;
        const tH = P.ab[p.idx[Math.min(...Z.map((z) => z[0]))]];
        const t1 = P.ab[p.idx[Math.max(...Z.map((z) => z[1]))]];
        out.push({ weg: p.weg, tH, t1: tH + ((((t1 - tH) % P.T) + P.T) % P.T) });
    }
    return out;
};
// DAS GESETZ ZWISCHEN ZWEI WEGEN, DIE SICH KREUZEN (`regel`): → je Paar a, b +1 (a fährt vor b), −1 (b vor a), 0 (wer zuerst kommt)
//  · „1937“ (Reichs-Straßenverkehrs-Ordnung vom 28.5.1934; Straßenverkehrs-Ordnung vom 13.11.1937, RGBl. I S. 1179, § 13 —
//    wiedergegeben im GBl. DDR 1953 S. 269): die Hauptstraße vor der Nebenstraße (hier: der breitere Arm des Plans an der Einfahrt,
//    `breite`, um mehr als 0,5 m), an gleichrangigen Straßen wer von rechts kommt; kommen sie einander entgegen, wartet, wer links
//    abbiegt; aus demselben Arm folgt man sich
//  · „zuerst“ (vor 1934, das Fuhrwerk): wer zuerst an die Kreuzung kommt, fährt zuerst
// Die Richtung der Ankunft ist die von der Einfahrt zur Mitte der Zone, in der sich die Wege berühren (nicht die Mitte des Knotens:
// die Linie schneidet ihn oft nur am Rand); rechts von der Fahrt g liegt (−cos g, sin g) — B kommt von rechts, wenn er nach links von
// A fährt: sin(gB − gA) > 0
AnazhRealm._verkehrVorfahrt = function (wege, regel, breite) {
    const wi = (a) => Math.atan2(Math.sin(a), Math.cos(a));
    // (die Breite je Weg erst, wo ein Paar sie fragt: an Daetert las `breite` jede Straße je Weg, 3,4 ms in einer Scheibe)
    const brJe = new Map();
    const br = (a) => {
        if (!brJe.has(a)) brJe.set(a, breite ? breite(wege[a].ein.x, wege[a].ein.z) : 0);
        return brJe.get(a);
    };
    const mitte = (A, [k0, k1]) => {
        let [x, z] = [0, 0];
        for (let k = k0; k <= k1; k++) [x, z] = [x + A.pts[k].x, z + A.pts[k].z];
        return [x / (k1 - k0 + 1), z / (k1 - k0 + 1)];
    };
    return wege.map((A, a) =>
        wege.map((B, b) => {
            if (regel !== "1937" || !A.zone.has(b) || !B.zone.has(a) || A.ki < 0 || A.ki !== B.ki) return 0;
            if (Math.abs(br(a) - br(b)) > 0.5) return br(a) > br(b) ? 1 : -1;
            const [ma, mb] = [mitte(A, A.zone.get(b)), mitte(B, B.zone.get(a))];
            const [mx, mz] = [(ma[0] + mb[0]) / 2, (ma[1] + mb[1]) / 2];
            const [gA, gB] = [Math.atan2(mx - A.ein.x, mz - A.ein.z), Math.atan2(mx - B.ein.x, mz - B.ein.z)];
            const rel = wi(gB - gA);
            if (Math.abs(rel) < Math.PI / 4) return 0;
            const links = (W) => wi(W.aus.gier - W.ein.gier) > Math.PI / 6;
            if (Math.abs(rel) > (3 * Math.PI) / 4) return links(A) === links(B) ? 0 : links(A) ? -1 : 1;
            return Math.sin(rel) > 0 ? -1 : 1;
        })
    );
};
// DAS WARTEN IM PLAN EINES WAGENS — rein: die Linie P, seine Phase `ph`, die Warten seiner Kolonne `waits` ([[a, w]]: ab der
// Tag-Sekunde a — der Kopf käme an die Haltlinie — wartet sie w Sekunden: der Kopf an der Haltlinie, jeder andere hinter ihm, wo er
// dann ist) und die Halte seiner Linie `halte` ([{ ab, auf, cap }], cap: so viel kürzer darf er dort halten — bis auf die
// Mindestdauer seiner Rolle, `haltMinS`). DER BREMSWEG (`lag` { b, a }, Koordinator 6.12.): er hält nicht aus dem Stand — er bremst
// mit der Verzögerung b seines Fahr-Satzes (`bremsMs2`, `_verkehrFahrGesetz`, aus vehicle-core) und beginnt dort, wo sein
// Bremsweg v²/(2 b) bis zum Halt-Punkt das Tempo der Linie erreicht (`_verkehrBremsStueck`); er fährt mit seinem Anfahren a an, bis
// er das Tempo der Linie erreicht. Das Bremsen liegt im Warten (w ≥ `lagB`), das Anfahren kostet `lagA` dazu. Nach dem Warten fährt
// er so viel später wie die Linie, bis er es in den Halten eingeholt hat: er hält dort kürzer und fährt ab wie im Plan, was ein
// Halt nicht trägt, holt der nächste ein. Je Takt holt er alles ein, oder der Plan trägt nicht (null). → { r: die Stücke seiner
// Zeit (r: Linien-Zeit ohne Warten, Tag-Sekunde + φ; u = r − r0) — [r0, r1, 0, q]: τ = r − q, er fährt q später; [r0, r1, 1, q]: er
// steht an der Haltlinie, τ = q; [r0, r1, 2, q]: er hält im Halt, τ = q; [r0, r1, 3, τ0, τ1, s0, v0, b]: er bremst, s = s0 + v0 u −
// b u²/2; [r0, r1, 4, τ0, τ1, s0, a]: er fährt an, s = s0 + a u²/2 (τ0, τ1: die Linien-Zeit am Anfang und Ende des Stücks); außerhalb
// fährt er die Linie —, sBei(x): um wie viel später er die Linien-Zeit x erreicht }. Die Lage springt nie: an der Haltlinie bleibt
// sie stehen, im Halt steht sie am Halt (jede Linien-Zeit des Halts trägt dieselbe Lage), Bremsen und Anfahren treffen die Linie
// in Ort und Tempo.
AnazhRealm._verkehrWarp = function (P, ph, waits, halte, lag = null) {
    const T = P.T;
    const um = (x) => ((x % T) + T) % T;
    const umL = (x) => ((x % P.L) + P.L) % P.L;
    if (!halte || !halte.length) return null;
    const s0 = halte[0].auf;
    const H = halte.map((h) => [s0 + um(h.ab - s0), h]).sort((x, y) => x[0] - y[0]);
    const Wt = waits.map(([a, w]) => [s0 + um(a + ph - s0), w]).sort((x, y) => x[0] - y[0]);
    const r = [];
    let [d, rc, hi, wi] = [0, s0, 0, 0];
    while (hi < H.length) {
        const [tab, h] = H[hi];
        const rh = tab + d;
        if (wi < Wt.length && Wt[wi][0] < rh) {
            const [rw, w] = Wt[wi++];
            const ts = rw - d; // (die Linien-Zeit des Halt-Punkts)
            const B = lag ? AnazhRealm._verkehrBremsStueck(P, ts, lag.b, lag.a) : null;
            if (lag && !B) return null;
            const [lb, la] = B ? [B.lagB, B.lagA] : [0, 0];
            const rb = B ? B.t0 + d : rw; // (er beginnt zu bremsen, wo die Linie ihn ohne Warten hätte)
            // (bremst er, ehe das Anfahren davor endet, oder ist das Warten kürzer als sein Bremsen, trägt der Plan nicht)
            if (rb < rc - 1e-9 || w < lb - 1e-9) return null;
            if (rb > rc && d > 0) r.push([rc, rb, 0, d]);
            if (B) r.push([rb, rb + B.v0 / lag.b, 3, B.t0, ts, B.s0, B.v0, lag.b]);
            r.push([B ? rb + B.v0 / lag.b : rw, rw + w, 1, ts]);
            if (B) r.push([rw + w, rw + w + B.u, 4, ts, B.t1, B.sh, lag.a]);
            [d, rc] = [d + w + la, rw + w + (B ? B.u : 0)];
            continue;
        }
        if (rc > rh + 1e-9) return null; // (das Anfahren reicht in den Halt)
        const tauf = tab + (h.auf - h.ab);
        if (d > 0) {
            const aus = Math.max(0, d - h.cap);
            if (rh > rc) r.push([rc, rh, 0, d]);
            r.push([rh, tauf + aus, 2, tab]);
            [d, rc] = [aus, tauf + aus];
        } else rc = tauf;
        hi++;
    }
    if (d > 1e-6 || wi < Wt.length) return null;
    // (die Umkehr: zu welcher Zeit r er die Linien-Zeit x erreicht — im Stand der Haltlinie und des Halts nie gefragt)
    const sBei = (x) => {
        for (const p of r) {
            const art = p[2];
            if (art === 1 || art === 2) continue;
            const t0 = art === 0 ? p[0] - p[3] : p[3];
            const y = um(x - t0);
            if (y >= (art === 0 ? p[1] - p[0] : p[4] - p[3])) continue;
            if (art === 0) return p[3];
            const ds = umL(AnazhRealm._verkehrLage(P, t0 + y).s - p[5]);
            const u = art === 3 ? (p[6] - Math.sqrt(Math.max(0, p[6] * p[6] - 2 * p[7] * ds))) / p[7] : Math.sqrt((2 * ds) / p[6]); // prettier-ignore
            return p[0] + u - t0 - y;
        }
        return 0;
    };
    return { r, sBei };
};
// DAS BREMSEN VOR DEM HALT-PUNKT UND DAS ANFAHREN DANACH — rein: die Linie P hielte zur Linien-Zeit ts (am Ort sh); ein Wagen mit der
// Verzögerung b und dem Anfahren a, der dort steht. Rückwärts: der Bremsweg bis sh, √(2 b (sh − s)), trifft das Tempo der Linie
// (zwischen zwei Punkten wächst v² gleichmäßig mit dem Weg) bei s0 — dort beginnt er zu bremsen, mit v0; vorwärts: √(2 a (s − sh))
// trifft es bei s1 — dort fährt er wieder die Linie. → { t0, s0, v0 (der Beginn des Bremsens), sh, t1, u (die Dauer des Anfahrens),
// lagB, lagA (so viel später als die Linie macht ihn das Bremsen, das Anfahren) } oder null (ein Halt der Linie liegt dazwischen)
AnazhRealm._verkehrBremsStueck = function (P, ts, b, a) {
    const [n, T] = [P.n, P.T];
    const um = (x, m) => ((x % m) + m) % m;
    const q = AnazhRealm._verkehrLage(P, ts);
    const [sh, i] = [q.s, q.i];
    const ds = (j) => P.s[j + 1] - P.s[j];
    const c = (j) => (P.v[(j + 1) % n] ** 2 - P.v[j] ** 2) / Math.max(1e-9, ds(j)); // (v² je Meter auf dem Stück ab j)
    let s0 = null;
    for (let k = 0; k < n && s0 === null; k++) {
        const j = (i - k + n) % n;
        if (!(P.v[j] > 0) && k > 0) return null;
        const D = um(sh - P.s[j], P.L);
        if (P.v[j] ** 2 <= 2 * b * D) s0 = P.s[j] + Math.min(k ? ds(j) : D, Math.max(0, (2 * b * D - P.v[j] ** 2) / Math.max(1e-9, c(j) + 2 * b))); // prettier-ignore
    }
    let s1 = null;
    const vh2 = P.v[i] ** 2 + c(i) * (sh - P.s[i]);
    for (let k = 1; k <= n && s1 === null; k++) {
        const j = (i + k) % n;
        const p = (j - 1 + n) % n;
        const [Dp, vp2] = k === 1 ? [0, vh2] : [um(P.s[p] - sh, P.L), P.v[p] ** 2];
        if (P.v[j] ** 2 <= 2 * a * um(P.s[j] - sh, P.L) || !(P.v[j] > 0)) {
            if (!(P.v[j] > 0)) return null;
            s1 = (k === 1 ? sh : P.s[p]) + Math.min(um(P.s[j] - sh, P.L) - Dp, Math.max(0, (vp2 - 2 * a * Dp) / Math.max(1e-9, 2 * a - c(p)))); // prettier-ignore
        }
    }
    if (s0 === null || s1 === null) return null;
    const v0 = Math.sqrt(2 * b * um(sh - s0, P.L));
    const u = Math.sqrt((2 * um(s1 - sh, P.L)) / a);
    const t0 = ts - um(ts - AnazhRealm._verkehrZeitBei(P, s0).tau, T);
    const t1 = ts + um(AnazhRealm._verkehrZeitBei(P, s1).tau - ts, T);
    return { t0, s0: um(s0, P.L), v0, sh, t1, u, lagB: v0 / b - (ts - t0), lagA: u - (t1 - ts) };
};
// DIE LINIEN-ZEIT DES WAGENS MIT SEINEM WARTEN — rein: r (Tag-Sekunde + φ − δ) → { tau (die Zeit, deren Lage er zeigt) oder s und v
// (er bremst, er fährt an: sein Ort auf der Linie und sein Tempo), steht, wartet (er bremst vor der Haltlinie, steht an ihr, fährt von
// ihr an) } aus den Stücken `warp` (`_verkehrWarp`)
AnazhRealm._verkehrWarpZeit = function (warp, T, r) {
    for (const p of warp) {
        const [r0, r1, art, q] = p;
        const u = (((r - r0) % T) + T) % T;
        if (u >= r1 - r0) continue;
        if (art === 0) return { tau: r - q, steht: false, wartet: false };
        if (art === 3)
            return { s: p[5] + p[6] * u - (p[7] * u * u) / 2, v: p[6] - p[7] * u, steht: false, wartet: true };
        if (art === 4) return { s: p[5] + (p[6] * u * u) / 2, v: p[6] * u, steht: false, wartet: true };
        return { tau: q + (r - r0 - u), steht: true, wartet: art === 1 };
    }
    return { tau: r, steht: false, wartet: false };
};

// DIE KOLONNEN GEMEINSAM (Koordinator 6.12.: die Vorfahrt an der Kreuzung trägt) — rein, als Gang: der Versatz aller Kolonnen samt
// ihrem Warten, wo die Engen aus dem Leib (`_verkehrEngGang`) und ihr Gesetz (`_verkehrVorfahrt`) gelten (`vf`, wie
// `_verkehrFahrplanGang` es legt: { passe, halte, kreuzt, vor, randS, maxW }). Die Kolonnen werden nicht mehr der Reihe nach gesetzt:
// eine Suche in die Tiefe (je Kopf die Versätze je `schrittS`, die besten zuerst, zurück, wo keiner trägt) legt sie gemeinsam, und
// das Warten jeder Kolonne an jeder Haltlinie ist eine Größe des ganzen Plans (`warten`): die Kolonnen fahren in der Folge der Zeit
// über vier Takte, jede, die an eine Haltlinie kommt, wartet, solange ein Weg, der ihren kreuzt, belegt ist oder einer mit Vorfahrt
// vor ihr hineinkommt — so wartet auch eine schon gesetzte auf eine, die später gesetzt wird, und die Kolonnen warten im Kreis, wie
// auf der eingleisigen Strecke. Gezählt wird der ganze Plan (`kosten`): jeder Ort jedes Wagens samt seinem Warten (`_verkehrWarp`,
// `sBei`), die Kolonnen auf einer Bahn nie näher als `abstandS` hinter dem letzten Wagen der vorderen. Trägt das Warten der Takt nicht
// (die Halte holen es nicht ein), trägt der Versatz nicht. Je `suchFolgeN` Versätze eine Scheibe, höchstens `suchN` Versätze; der erste
// Plan ohne Treffen gilt. Bis hier setzte der Versatz die Kolonnen der Reihe nach und wartete nur auf gesetzte: Daetert mit der Kehre
// bei −120/−180 blieb mit 30 Treffen im Kern hängen. → wie `_verkehrVersatzGang` samt { warten (je Kopf [[a, w]]), warteS, ver (je
// Wagen sein `_verkehrWarp`) }
AnazhRealm._verkehrKolonnenGang = function* (linien, wahl, G, kopf, vf) {
    const um = (x, P) => ((x % P) + P) % P;
    const kp = kopf || wahl.map((_, w) => w);
    const ankunft = (P) => (P.halte && P.halte.length ? P.ab[P.halte[0]] : 0) - (P.folgeS || 0);
    const off = wahl.map((li, w) => (li < 0 ? 0 : ankunft(linien[li]) - ankunft(linien[wahl[kp[w]]])));
    const glieder = wahl.map(() => []);
    wahl.forEach((li, w) => li >= 0 && glieder[kp[w]].push(w));
    const koepfe = wahl.map((li, w) => (li >= 0 && kp[w] === w ? w : -1)).filter((w) => w >= 0);
    const phi = wahl.map(() => 0);
    if (!koepfe.length) return { phi, treffen: 0, kern: 0, summe: 0, warten: [], warteS: 0, ver: [] };
    const T = linien[wahl[koepfe[0]]].T;
    const KERN = { abstand: 1e6, kern: 1e3, rand: 1 };
    const ring = (A, B) => A === B || (A.ring !== undefined && A.ring === B.ring);
    const nah = (x) => um(x + T / 2, T) - T / 2;
    const trifft = (a0, a1, b0, b1) => um(b0 - a0, T) < a1 - a0 || um(a0 - b0, T) < b1 - b0;
    // (je Kopf: die Folge seiner Halte und Haltlinien ab dem ersten Halt — `dur`: bis der letzte Wagen seiner Kolonne hinter der
    // letzten Zone ist —, seine Spanne bis zum letzten Wagen und sein Bremsen und Anfahren: das kleinste seiner Wagen, je Tempo
    // seiner Linie) — je Haltlinie eine Scheibe (das Bremsen jedes Wagens: an Lustaesgas alle Köpfe in einer 1,8 ms)
    const kopfGang = function* (c) {
        const li = wahl[c];
        const H = vf.halte[li];
        const s0 = H.length ? H[0].auf : 0;
        const ev = [];
        for (const h of H) ev.push([um(h.ab - s0, T), 0, h]);
        for (const p of vf.passe[li]) {
            let dur = p.t1 - p.tH;
            for (const m of glieder[c]) {
                const q = vf.passe[wahl[m]].find((x) => x.weg === p.weg);
                if (q) dur = Math.max(dur, nah(q.t1 - off[m] - p.tH));
            }
            ev.push([um(p.tH - s0, T), 1, { weg: p.weg, dur }]);
        }
        ev.sort((x, y) => x[0] - y[0]);
        const gs = glieder[c].map((m) => linien[wahl[m]].gesetz || {});
        const b = Math.min(...gs.map((g) => g.bremsMs2 || Infinity));
        const a = Math.min(...gs.map((g) => g.anfahrMs2 || g.bremsMs2 || Infinity));
        const lag = b < Infinity && a < Infinity ? { b, a } : null;
        for (const [, art, e] of ev)
            if (art) {
                // (das Bremsen jedes Wagens der Kolonne, wo er dann ist — das längste; das Anfahren des Kopfs)
                const tH = vf.passe[li].find((p) => p.weg === e.weg).tH;
                const B = glieder[c].map(
                    (m) => lag && AnazhRealm._verkehrBremsStueck(linien[wahl[m]], tH + off[m], b, a)
                );
                [e.lb, e.la] = B.every(Boolean) ? [Math.max(0, ...B.map((x) => x.lagB)), B[0].lagA] : [0, 0];
                yield;
            }
        const spanne = Math.max(0, ...glieder[c].map((m) => -off[m]));
        return { c, li, s0, ev, lag, spanne };
    };
    const K = [];
    for (const c of koepfe) K.push(yield* kopfGang(c));
    yield; // (das Bremsen der Köpfe eine Scheibe: das Fuhrwerk des Dorfs bremst lang)
    // DAS WARTEN ALLER (die Kolonnen I mit den Versätzen fs): in der Folge der Zeit, je Kolonne ihre Halte (dort holt sie ein) und
    // Haltlinien — kommt sie an eine, wartet sie, bis jeder Weg, der ihren kreuzt und belegt ist oder belegt wird, ehe sie samt
    // `randS` hindurch ist, frei ist: belegt von jeder, die vor ihr an ihre Haltlinie kam, und von jeder, die nach dem Gesetz vor ihr
    // fährt und kommt, ehe sie hindurch wäre. Drei Takte; es gilt der mittlere (jede andere fährt in ihm schon und noch). → { warten:
    // je Kolonne [[a, w]] (a: Tag-Sekunde mod T) oder null, fenster: je Kolonne [[weg, ein mod T, Dauer]] }
    const NC = 3;
    const nW = Math.max(0, ...K.map((k) => Math.max(-1, ...k.ev.filter((e) => e[1]).map((e) => e[2].weg)))) + 1;
    const kreuzL = [];
    const vorL = [];
    for (let a = 0; a < nW; a++) {
        [kreuzL[a], vorL[a]] = [[], []];
        for (let b = 0; b < nW; b++)
            if (vf.kreuzt(a, b)) {
                kreuzL[a].push(b);
                if (vf.vor(a, b) < 0) vorL[a].push(b);
            }
    }
    const simuliere = (I, fs) => {
        const st = I.map((k, x) => ({ k: K[k], f: fs[x], j: 0, n: 0, d: 0, tot: false, w: [] }));
        const fenster = kreuzL.map(() => []); // (je Weg: i, n, ein, aus)
        const zeit = (S, j, n, d) => S.k.s0 + S.k.ev[j][0] + n * T - S.f + d;
        for (let schritt = 0; schritt < 64 * NC * I.length; schritt++) {
            let [x, bt] = [-1, Infinity];
            for (let i = 0; i < st.length; i++)
                if (!st[i].tot && st[i].n < NC) {
                    const t = zeit(st[i], st[i].j, st[i].n, st[i].d);
                    if (t < bt) [x, bt] = [i, t];
                }
            if (x < 0) break;
            const S = st[x];
            const [, art, e] = S.k.ev[S.j];
            if (art === 0) S.d = Math.max(0, S.d - e.cap);
            else {
                let w = 0;
                for (let r = 0; r < 16; r++) {
                    const [von, ende] = [bt + w - vf.randS, bt + w + e.dur + (w > 0 ? e.la : 0) + vf.randS];
                    let bis = -Infinity;
                    for (const b of kreuzL[e.weg]) {
                        const F = fenster[b];
                        for (let q = 0; q < F.length; q += 4)
                            if (F[q] !== x && F[q + 3] > von && F[q + 2] < ende)
                                bis = Math.max(bis, F[q + 3] + vf.randS);
                    }
                    // (wer nach dem Gesetz vor ihr fährt und kommt, ehe sie hindurch wäre: seine nächsten Haltlinien)
                    if (vorL[e.weg].length)
                        for (let z = 0; z < st.length; z++) {
                            const Z = st[z];
                            if (z === x || Z.tot) continue;
                            let [j, n, d] = [Z.j, Z.n, Z.d];
                            for (let q = 0; q < 2 * Z.k.ev.length; q++) {
                                const t = zeit(Z, j, n, d);
                                if (t > ende) break;
                                const [, a2, e2] = Z.k.ev[j];
                                if (a2 === 0) d = Math.max(0, d - e2.cap);
                                else if (t >= bt && vorL[e.weg].includes(e2.weg))
                                    bis = Math.max(bis, t + e2.dur + vf.randS);
                                if (++j >= Z.k.ev.length) [j, n] = [0, n + 1];
                            }
                        }
                    if (!(bis > bt + w + 1e-9)) break;
                    w = Math.max(bis - bt, e.lb);
                    if (w > vf.maxW) break;
                }
                if (w > vf.maxW) S.tot = true;
                if (w > 0) {
                    S.w.push(S.n, um(bt, T), w);
                    S.d += w + e.la;
                }
                fenster[e.weg].push(x, S.n, bt + w, bt + w + e.dur + (w > 0 ? e.la : 0));
            }
            if (++S.j >= S.k.ev.length) {
                if (S.d > 1e-6) S.tot = true;
                [S.j, S.n] = [0, S.n + 1];
            }
        }
        const warten = st.map((S) => {
            if (S.tot) return null;
            const w = [];
            for (let q = 0; q < S.w.length; q += 3) if (S.w[q] === 1) w.push([S.w[q + 1], S.w[q + 2]]);
            return w;
        });
        // (je Kolonne die Fenster ihres mittleren Takts: so liegt sie, wenn eine weitere dazukommt)
        const fe = st.map(() => []);
        fenster.forEach((F, weg) => {
            for (let q = 0; q < F.length; q += 4)
                if (F[q + 1] === 1) fe[F[q]].push([weg, um(F[q + 2], T), F[q + 3] - F[q + 2]]);
        });
        return { warten, fenster: fe };
    };
    // (der Abstand zweier Kolonnen auf einer Bahn — a mit Versatz fa und Warten Va, b ebenso: Δ(τ), wie viel später b die Linien-
    // Zeit τ erreicht als a, an jeder Grenze ihres Wartens und dazwischen gefragt; der Kopf der hinteren nie näher als `abstandS`
    // am letzten Wagen der vorderen) → true, wo sie sich zu nah kommen
    const zuNah = (a, fa, Va, b, fb, Vb) => {
        if (!ring(linien[a.li], linien[b.li])) return false;
        const pk = [];
        for (const V of [Va, Vb])
            if (V)
                for (const [r0, r1, art, q, t1] of V.r)
                    pk.push(art === 0 ? r0 - q : q, art === 0 ? r1 - q : art >= 3 ? t1 : q);
        if (!pk.length) pk.push(0);
        pk.sort((u, v) => u - v);
        const s = (V, t) => (V ? V.sBei(t) : 0);
        for (let i = 0; i < pk.length; i++) {
            const t1 = i + 1 < pk.length ? pk[i + 1] : pk[0] + T;
            for (const t of [pk[i] + 1e-6, (pk[i] + t1) / 2]) {
                const d = nah(fa - fb + s(Vb, t) - s(Va, t));
                if (d < G.abstandS + a.spanne && d > -(G.abstandS + b.spanne)) return true;
            }
        }
        return false;
    };
    // DIE KOSTEN DES GANZEN PLANS (die Kolonnen I mit den Versätzen fs und dem Warten aller, `simuliere`): je Ort jedes Paar der
    // Durchfahrten zweier Wagen verschiedener Kolonnen (wie `_verkehrVersatzGang`: dieselbe Bahn in derselben Richtung folgt sich,
    // der Rand mit `randS`, der Kern schwerer), dazu je zwei Kolonnen auf einer Bahn ihr Abstand (`zuNah`) → { summe, treffen, kern,
    // n: { rand, kern, abstand }, warteS, wg (je Wagen m, ph, V), orte (je Ort die Durchfahrten), kv (je Kolonne das Warten ihres
    // Kopfs), fenster } oder null (das Warten trägt der Takt nicht)
    const kosten = (I, fs, W) => {
        const wg = [];
        const kv = [];
        let warteS = 0;
        for (let x = 0; x < I.length; x++) {
            const k = K[I[x]];
            const wx = W.warten[x];
            if (!wx) return null;
            for (const q of wx) warteS += q[1];
            for (const m of glieder[k.c]) {
                const A = linien[wahl[m]];
                const ph = um(fs[x] + off[m], T);
                const V = wx.length ? AnazhRealm._verkehrWarp(A, ph, wx, vf.halte[wahl[m]], k.lag) : null;
                if (wx.length && !V) return null;
                wg.push({ m, x, A, ph, V });
                if (m === k.c) kv[x] = V;
            }
        }
        const orte = new Map();
        for (const g of wg)
            for (const e of g.A.belegt) {
                const s = (t, ende) => (g.V ? g.V.sBei(ende ? t - 1e-6 : t + 1e-6) : 0);
                const o = { x: g.x, A: g.A, seite: e[3], d0: e[1] - g.ph + s(e[1]), d1: e[2] - g.ph + s(e[2], 1) };
                if (e[4] !== undefined) [o.k0, o.k1] = [e[4] - g.ph + s(e[4]), e[5] - g.ph + s(e[5], 1)];
                if (!orte.has(e[0])) orte.set(e[0], []);
                orte.get(e[0]).push(o);
            }
        const n = { rand: 0, kern: 0, abstand: 0 };
        for (const L of orte.values())
            for (let p = 0; p < L.length; p++)
                for (let q = p + 1; q < L.length; q++) {
                    const [a, b] = [L[p], L[q]];
                    if (a.x === b.x) continue;
                    if (ring(a.A, b.A) && a.seite !== undefined && Math.cos(a.seite - b.seite) > 0) continue;
                    if (trifft(a.d0 - G.randS, a.d1 + G.randS, b.d0, b.d1)) n.rand++;
                    if (a.k0 !== undefined && b.k0 !== undefined && trifft(a.k0, a.k1, b.k0, b.k1)) n.kern++;
                }
        for (let x = 0; x < I.length; x++)
            for (let y = x + 1; y < I.length; y++) if (zuNah(K[I[x]], fs[x], kv[x], K[I[y]], fs[y], kv[y])) n.abstand++;
        return Object.assign(wert(n), { n, warteS, wg, orte, kv, fenster: W.fenster, warten: W.warten });
    };
    const wert = (n) => ({
        summe: n.abstand * KERN.abstand + n.kern * KERN.kern + n.rand * KERN.rand,
        treffen: n.abstand + n.rand,
        kern: n.abstand + n.kern,
    });
    // (der ganze Plan in zwei Scheiben: das Warten, dann die Kosten — ein Ort mit langem Takt, das Fuhrwerk des Dorfs (Nami: T 900 s),
    // trägt in jedem viel Zeit; in einer Scheibe zusammen 1,8 ms)
    const planeGang = function* (I, fs) {
        yield;
        const W = simuliere(I, fs);
        yield;
        return kosten(I, fs, W);
    };
    // (der Zuwachs: die Kolonne d kommt beim Versatz f mit ihren Warten wc zum Plan p der gesetzten, deren Warten bleiben — es zählen
    // nur ihre Orte gegen die der gesetzten und ihr Abstand zu ihnen) → wie `kosten` ohne wg, orte, kv, oder null
    const zuwachs = (p, d, f, wc) => {
        const k = K[d];
        const n = Object.assign({}, p.n);
        let kvd = null;
        for (const m of glieder[k.c]) {
            const A = linien[wahl[m]];
            const ph = um(f + off[m], T);
            const V = wc.length ? AnazhRealm._verkehrWarp(A, ph, wc, vf.halte[wahl[m]], k.lag) : null;
            if (wc.length && !V) return null;
            if (m === k.c) kvd = V;
            for (const e of A.belegt) {
                const L = p.orte.get(e[0]);
                if (!L) continue;
                const s = (t, ende) => (V ? V.sBei(ende ? t - 1e-6 : t + 1e-6) : 0);
                const [d0, d1] = [e[1] - ph + s(e[1]), e[2] - ph + s(e[2], 1)];
                const [k0, k1] = e[4] !== undefined ? [e[4] - ph + s(e[4]), e[5] - ph + s(e[5], 1)] : [];
                for (const b of L) {
                    if (ring(A, b.A) && e[3] !== undefined && Math.cos(e[3] - b.seite) > 0) continue;
                    if (trifft(d0 - G.randS, d1 + G.randS, b.d0, b.d1)) n.rand++;
                    if (k0 !== undefined && b.k0 !== undefined && trifft(k0, k1, b.k0, b.k1)) n.kern++;
                }
            }
        }
        for (let x = 0; x < d; x++) if (zuNah(K[x], p.fs[x], p.kv[x], k, f, kvd)) n.abstand++;
        let warteS = p.warteS;
        for (const q of wc) warteS += q[1];
        return Object.assign(wert(n), { n, warteS });
    };
    // (billig: kreuzt keines der Fenster der Kolonne d beim Versatz f eines der gesetzten samt `randS`, wartet keine anders als in p
    // und sie nie — der Zuwachs ohne Warten; sonst null: dann wartet das Ganze neu)
    const billig = (p, d, f) => {
        const k = K[d];
        for (const [t, art, e] of k.ev) {
            if (!art) continue;
            const t0 = um(k.s0 + t - f, T);
            for (const F of p.fenster)
                for (const [weg, y0, yL] of F)
                    if (vf.kreuzt(e.weg, weg) && trifft(t0 - vf.randS, t0 + e.dur + vf.randS, y0, y0 + yL)) return null;
        }
        return zuwachs(p, d, f, []);
    };
    // (der ganze Versatz: alle warten neu — bleiben die Warten der gesetzten, der Zuwachs, sonst der ganze Plan)
    const gleich = (a, b) => a && b && a.length === b.length && a.every((q, i) => Math.abs(q[0] - b[i][0]) < 1e-9 && Math.abs(q[1] - b[i][1]) < 1e-9); // prettier-ignore
    const ganz = function* (p, d, f) {
        const fs = p.fs.concat(f);
        const W = simuliere([...Array(d + 1).keys()], fs);
        if (!W.warten[d]) return null;
        let bleibt = true;
        for (let x = 0; x < d && bleibt; x++) bleibt = gleich(W.warten[x], p.warten[x]);
        if (bleibt) return zuwachs(p, d, f, W.warten[d]);
        // (der ganze Plan zählt in einer eigenen Scheibe)
        yield;
        takt = 0;
        const r = kosten([...Array(d + 1).keys()], fs, W);
        return r && Object.assign(r, { fs });
    };
    // DIE SUCHE IN DIE TIEFE: der erste Kopf steht, je weiteren Kopf jeder Versatz je `schrittS` mit dem Plan aller gezählt (billig,
    // wo keiner anders wartet); weiter mit den besten (je Lauf gleich guter Versätze sein Anfang, seine Mitte, sein Ende, höchstens
    // `suchBreit`), zurück, wo der Plan schlechter ist als der beste ganze. Je `suchFolgeN` Einheiten eine Scheibe (ein billiger
    // Versatz eine, ein ganzer Plan `suchPlanN`; 2 — je 24 trug Lustaesgas, das Fuhrwerk der Antike, 1,9 ms in einer), höchstens
    // `suchN`; der erste Plan ohne Treffen gilt sofort
    const N = K.length;
    let M = 0;
    // (das Raster der Versätze: je `schrittS`, höchstens `suchM` je Takt — das Fuhrwerk fährt 1200 s)
    const schritt = Math.max(G.schrittS, T / (G.suchM || 240));
    while (M * schritt < T) M++;
    const [folgeN, maxN, breit, planN] = [G.suchFolgeN || 2, G.suchN || 8000, G.suchBreit || 6, G.suchPlanN || 3];
    const vorN = G.suchVorN || 2000;
    let [zahl, takt, best] = [0, 0, null];
    // (kommt nach dieser Suche noch ein Versuch, `vf.weiter`: nur Pläne ohne Treffen im Kern — gibt es keinen, gibt sie auf)
    const schranke = vf.weiter ? KERN.kern : Infinity;
    const arbeit = (x) => {
        zahl += x;
        takt += x;
        if (takt < folgeN) return false;
        takt = 0;
        return true;
    };
    yield;
    const p0 = Object.assign(yield* planeGang([0], [0]), { fs: [0] }); // (der erste Plan wie jeder: das Warten, die Kosten je eine Scheibe)
    const stapel = [{ p: p0, kinder: null, i: 0 }];
    if (N === 1) best = p0;
    yield;
    while (
        stapel.length &&
        N > 1 &&
        !(best && best.summe === 0) &&
        !(zahl >= (vf.weiter ? vorN : maxN) && (best || vf.weiter))
    ) {
        const top = stapel[stapel.length - 1];
        const d = top.p.fs.length;
        if (!top.kinder) {
            const I = [...Array(d + 1).keys()];
            const L = [];
            for (let m = 0; m < M; m++) {
                const f = m * schritt;
                let r = billig(top.p, d, f);
                if (arbeit(1)) yield;
                if (!r) {
                    r = yield* ganz(top.p, d, f);
                    if (arbeit(planN * (d + 1))) yield;
                }
                if (r) L.push({ m, f, summe: r.summe, warteS: r.warteS, r });
            }
            // (je Lauf gleich guter Versätze drei, die besten zuerst)
            const gut = new Map();
            for (const q of L) gut.set(q.m, q);
            // (je Versatz die Länge seines Laufs gleich guter nach vorn, ringsum höchstens M — in zwei Gängen rückwärts statt je
            // Versatz den Lauf abzuschreiten: trugen alle M gleich, schritt jeder den ganzen Ring, an Lustaesgas 5 ms in einer Scheibe)
            const lang = new Int32Array(M);
            for (let k = 2 * M - 1; k >= 0; k--) {
                const m = k % M;
                const q = gut.get(m);
                const n = gut.get((m + 1) % M);
                lang[m] = !q ? 0 : n && n.summe === q.summe ? Math.min(M, 1 + lang[(m + 1) % M]) : 1;
            }
            const wahl3 = [];
            for (const q of L) {
                const vor = gut.get((q.m - 1 + M) % M);
                if (vor && vor.summe === q.summe && L.length < M) continue;
                const n = lang[q.m];
                wahl3.push(q);
                if (n > 2) wahl3.push(gut.get((q.m + (n >> 1)) % M));
                if (n > 1) wahl3.push(gut.get((q.m + n - 1) % M));
            }
            wahl3.sort((a, b) => a.summe - b.summe || a.warteS - b.warteS);
            top.kinder = wahl3.slice(0, breit);
            if (d + 1 === N) {
                const q = top.kinder[0];
                if (
                    q &&
                    q.summe < schranke &&
                    (!best || q.summe < best.summe || (q.summe === best.summe && q.warteS < best.warteS))
                ) {
                    const fs = top.p.fs.concat(q.f);
                    const p = q.r.wg ? q.r : yield* planeGang(I, fs);
                    if (p) best = Object.assign(p, { fs });
                    if (arbeit(planN * (d + 1))) yield;
                }
                stapel.pop();
                continue;
            }
        }
        const q = top.kinder[top.i++];
        if (!q || q.summe >= (best ? Math.min(best.summe, schranke) : schranke)) {
            stapel.pop();
            continue;
        }
        const fs = top.p.fs.concat(q.f);
        const p = q.r.wg ? q.r : yield* planeGang([...Array(d + 1).keys()], fs);
        if (arbeit(planN * (d + 1))) yield;
        if (p) stapel.push({ p: Object.assign(p, { fs }), kinder: null, i: 0 });
    }
    if (!best) return { phi, treffen: Infinity, kern: Infinity, summe: Infinity, warten: [], warteS: 0, ver: [], zahl };
    // (der Plan: je Wagen sein Versatz und sein Warten; je Kopf seine Warten — gedreht wie der Versatz der Reihe nach: die Kolonne
    // nach der größten Lücke zwischen zweien fährt bei 0, die übrigen vor ihr; die Zeit ist gleich, der Plan derselbe)
    const reihe = best.fs.map((f, x) => [um(f, T), x]).sort((a, b) => a[0] - b[0]);
    let [luecke, ab] = [-1, 0];
    reihe.forEach(([f], i) => {
        const g = i ? f - reihe[i - 1][0] : f + T - reihe[reihe.length - 1][0];
        if (g > luecke + 1e-9) [luecke, ab] = [g, f];
    });
    if (ab) {
        const fs = best.fs.map((f) => um(f - ab, T));
        const p = yield* planeGang([...Array(N).keys()], fs);
        if (p && p.summe === best.summe) best = Object.assign(p, { fs });
    }
    const warten = wahl.map(() => null);
    const ver = wahl.map(() => null);
    yield; // (das Warten des gewählten Plans eine eigene Scheibe: an Lustaesgas mit dem Rest der Suche 2 ms)
    const W = simuliere([...Array(N).keys()], best.fs);
    W.warten.forEach((w, x) => w && w.length && (warten[K[x].c] = w));
    for (const g of best.wg) [phi[g.m], ver[g.m]] = [g.ph, g.V];
    return { phi, treffen: best.treffen, kern: best.kern, summe: best.summe, warten, warteS: best.warteS, ver, zahl };
};

// DER LEIB BERÜHRT DEN LEIB — rein: zwei Rechtecke um ihre Mitte (x, z; vorn x = sin gier, z = cos gier), je halb so lang wie
// `hl` und halb so breit wie `hw` (die Hülle des Wirts, `_verkehrMass`), beide um `rand` größer, überlappen (Trennachsen:
// keine der vier Achsen trennt sie). Der Plan zählt mit derselben Hülle, an der der Leib stößt.
AnazhRealm._verkehrLeibUeber = function (a, A, b, B, randL = 0, randQ = randL) {
    const [dx, dz] = [b.x - a.x, b.z - a.z];
    const [sa, ca, sb, cb] = [Math.sin(a.gier), Math.cos(a.gier), Math.sin(b.gier), Math.cos(b.gier)];
    for (const [ux, uz] of [
        [sa, ca],
        [ca, -sa],
        [sb, cb],
        [cb, -sb],
    ]) {
        const ra = (A.hl + randL) * Math.abs(sa * ux + ca * uz) + (A.hw + randQ) * Math.abs(ca * ux - sa * uz);
        const rb = (B.hl + randL) * Math.abs(sb * ux + cb * uz) + (B.hw + randQ) * Math.abs(cb * ux - sb * uz);
        if (Math.abs(dx * ux + dz * uz) >= ra + rb) return false;
    }
    return true;
};

// DIE LAGE AUF DER LINIE ZUR ZEIT τ (s) — rein, geschlossen (`_verkehrTakt`): der Punkt, an dem τ mod T liegt (Suche über die
// Ankünfte), steht er im Halt, dort; sonst gleichmäßig beschleunigt zum nächsten. → { x, z, gier (wie `_rideYaw`: atan2(dx, dz)),
// v (m/s), i, s (m auf der Linie), t }. Kein Zustand, kein Zähler: jede Welt-Zeit trägt ihre Lage.
AnazhRealm._verkehrLage = function (P, tau) {
    const n = P.n;
    const t = ((tau % P.T) + P.T) % P.T;
    let [lo, hi] = [0, n - 1];
    while (lo < hi) {
        const m = (lo + hi + 1) >> 1;
        if (P.ab[m] <= t) lo = m;
        else hi = m - 1;
    }
    const [i, j] = [lo, (lo + 1) % n];
    const [dx, dz] = [P.x[j] - P.x[i], P.z[j] - P.z[i]];
    const ds = Math.hypot(dx, dz) || 1e-9;
    const gier = Math.atan2(dx, dz);
    if (t < P.auf[i]) return { x: P.x[i], z: P.z[i], gier, v: 0, i, s: P.s[i], t };
    const dt = Math.max(1e-9, (j === 0 ? P.T : P.ab[j]) - P.auf[i]);
    const u = Math.min(dt, t - P.auf[i]);
    const [v0, v1] = [P.v[i], P.v[j]];
    const a = (v1 - v0) / dt;
    const d = v0 + v1 > 1e-6 ? Math.min(ds, v0 * u + 0.5 * a * u * u) : (ds * u) / dt;
    return { x: P.x[i] + (dx * d) / ds, z: P.z[i] + (dz * d) / ds, gier, v: v0 + a * u, i, s: P.s[i] + d, t };
};

// DIE KRÜMMUNG EINER LINIE JE PUNKT — rein: der Umkreis der Punkte kurveM vor und hinter jedem (sein Kehrwert, 0 auf der Geraden),
// mit Vorzeichen: + wohin die Gier der Linie atan2(dx, dz) wächst. Aus ihr folgt das Tempo im Takt (√(querMs2 · R), `_verkehrTakt`)
// und der Bogen, den das Gespann des fernen Wagens vorausgeht (B7, platz5 9.12., `_verkehrKruemmung`). → Float64Array (1/m)
AnazhRealm._verkehrLinieKrumm = function (X, Z, s, L, kurveM) {
    const n = X.length;
    const nx = (i) => (i + 1) % n;
    const kr = new Float64Array(n);
    for (let i = 0; i < n; i++) {
        let [a, b] = [(i - 1 + n) % n, nx(i)];
        for (let m = 0; m < n && (s[i] - s[a] + L) % L < kurveM; m++) a = (a - 1 + n) % n;
        for (let m = 0; m < n && (s[b] - s[i] + L) % L < kurveM; m++) b = nx(b);
        const [px, pz, qx, qz, rx, rz] = [X[a], Z[a], X[i], Z[i], X[b], Z[b]];
        const [ab, bc, ca] = [Math.hypot(qx - px, qz - pz), Math.hypot(rx - qx, rz - qz), Math.hypot(px - rx, pz - rz)];
        const kreuz = (qx - px) * (rz - pz) - (rx - px) * (qz - pz);
        kr[i] = Math.abs(kreuz) / 2 > 1e-9 ? (-2 * kreuz) / (ab * bc * ca) : 0;
    }
    return kr;
};
// DIE KRÜMMUNG DER LINIE P BEI s: die des Punkts am Fuß des Stücks (`kr` des Takts — ein Gedächtnis der Linie, ihr Schlüssel ist
// die Linie selbst; trägt eine Linie es nicht, rechnet sie es hier einmal). → 1/m
AnazhRealm._verkehrKruemmung = function (P, s) {
    if (!P || !(P.n > 2) || !(P.L > 0)) return 0;
    const kr = P.kr || (P.kr = AnazhRealm._verkehrLinieKrumm(P.x, P.z, P.s, P.L, AnazhRealm.VERKEHR.kurveM));
    const sm = ((s % P.L) + P.L) % P.L;
    let [lo, hi] = [0, P.n - 1];
    while (lo < hi) {
        const m = (lo + hi + 1) >> 1;
        if (P.s[m] <= sm) lo = m;
        else hi = m - 1;
    }
    return kr[lo];
};

// DIE ZEIT AN EINEM PUNKT DER LINIE (die Umkehr von `_verkehrLage`) — rein: die Linien-Zeit τ (mod T), zu der die Linie bei s (m)
// steht; im Halt die Abfahrt. → { tau, v, i }
AnazhRealm._verkehrZeitBei = function (P, s) {
    const n = P.n;
    const sm = ((s % P.L) + P.L) % P.L;
    let [lo, hi] = [0, n - 1];
    while (lo < hi) {
        const m = (lo + hi + 1) >> 1;
        if (P.s[m] <= sm) lo = m;
        else hi = m - 1;
    }
    const [i, j] = [lo, (lo + 1) % n];
    const ds = P.s[i + 1] - P.s[i] || 1e-9;
    const dt = Math.max(1e-9, (j === 0 ? P.T : P.ab[j]) - P.auf[i]);
    const [v0, v1] = [P.v[i], P.v[j]];
    const a = (v1 - v0) / dt;
    const d = Math.min(ds, sm - P.s[i]);
    let u;
    if (v0 + v1 <= 1e-6) u = (d * dt) / ds;
    else if (Math.abs(a) < 1e-9) u = v0 > 1e-9 ? d / v0 : 0;
    else u = (-v0 + Math.sqrt(Math.max(0, v0 * v0 + 2 * a * d))) / a;
    u = Math.max(0, Math.min(dt, u));
    return { tau: P.auf[i] + u, v: v0 + a * u, i };
};

// (die Zeit an s, die τ0 am nächsten liegt — vor oder nach ihm um höchstens einen halben Takt: der Wartende rückt nur wenig vor)
AnazhRealm._verkehrZeitNah = function (P, s, tau0) {
    const d = AnazhRealm._verkehrZeitBei(P, s).tau - tau0;
    return tau0 + ((((d + P.T / 2) % P.T) + P.T) % P.T) - P.T / 2;
};

// DAS TREFFEN AN EINEM ORT — rein (der Versatz und das Warten lesen es): die Linie A mit Phase fa und B mit fb (Linien-Zeit =
// Tag-Sekunde + Phase) befahren einen Ort ihrer `belegt` zugleich (samt `randS`) → wie oft
AnazhRealm._verkehrOrtTrifft = function (A, fa, B, fb, G) {
    const um = (x, P) => ((x % P) + P) % P;
    const trifft = (a0, a1, b0, b1, P) => um(b0 - a0, P) < a1 - a0 || um(a0 - b0, P) < b1 - b0;
    const gleich = Math.abs(A.T - B.T) < 1e-6;
    let n = 0;
    for (const [oa, a0, a1, sa] of A.belegt)
        for (const [ob, b0, b1, sb] of B.belegt) {
            if (oa !== ob) continue;
            // DIE ENGSTELLE TRÄGT EINE RICHTUNG ZUR ZEIT (wie ihre Zone in der Welt, `_verkehrZonen`): dieselbe Linie in derselben
            // Richtung (sie fährt von derselben Seite hinein, `_verkehrTakt`) folgt sich selbst je `abstandS` — nur der Gegenverkehr trifft
            if ((A === B || (A.ring !== undefined && A.ring === B.ring)) && sa !== undefined && Math.cos(sa - sb) > 0) continue; // prettier-ignore
            if (gleich) {
                if (trifft(a0 - fa - G.randS, a1 - fa + G.randS, b0 - fb, b1 - fb, A.T)) n++;
                continue;
            }
            for (let p = 0; p < A.k; p++) {
                const x0 = a0 - fa + p * A.T - G.randS;
                const q0 = Math.floor((x0 - (b0 - fb)) / B.T);
                for (const q of [q0, q0 + 1])
                    if (trifft(x0, a1 - fa + p * A.T + G.randS, b0 - fb + q * B.T, b1 - fb + q * B.T, G.tagS)) n++;
            }
        }
    return n;
};

// DIE LÜCKE AN EINEM ORT — rein (verkehr2 6.12., `_verkehrOrtWartet`): A zur Linien-Zeit ta (er steht und fährt jetzt an) und B zur
// Linien-Zeit tb (`steht`: B wartet stehend). Je Ort, den beide befahren (die Gleichrichtung derselben Linie folgt sich, wie in
// `_verkehrOrtTrifft`), die Zeit bis in seinen Kern und wieder hinaus — 0, wer schon drin ist. Zählt nur ein Ort, den A binnen
// `lueckeS` erreicht; B hält ihn, wenn er darin steht, oder fährt er, wenn sich beide Fenster samt `randS` überdecken. → true: A wartet.
// Band: die Grenzlücke der Einmündung ohne Signal, HCM 2010 (Tafel der Grenzlücken, wiedergegeben in PTV Visum „Two-way stop nodes“):
// 4,1 s (Linksabbieger der Hauptstraße) bis 7,1 s (Linksabbieger der Nebenstraße) — der Wagen nimmt die längste
AnazhRealm._verkehrLuecke = function (A, ta, B, tb, steht, G) {
    const um = (x, P) => ((x % P) + P) % P;
    // (die Zeit bis in den Kern [k0, k1] und hinaus, zur Linien-Zeit t)
    const fenster = (k0, k1, t, T) => {
        const r = um(t - k0, T);
        return r <= k1 - k0 ? [0, k1 - k0 - r] : [T - r, T - r + k1 - k0];
    };
    for (const [oa, , , sa, ka0, ka1] of A.belegt) {
        const [da0, da1] = fenster(ka0, ka1, ta, A.T);
        if (da0 > G.lueckeS) continue;
        for (const [ob, , , sb, kb0, kb1] of B.belegt) {
            if (oa !== ob) continue;
            if ((A === B || (A.ring !== undefined && A.ring === B.ring)) && sa !== undefined && Math.cos(sa - sb) > 0) continue; // prettier-ignore
            const [db0, db1] = fenster(kb0, kb1, tb, B.T);
            if (steht ? db0 === 0 : db0 < da1 + G.randS && da0 < db1 + G.randS) return true;
        }
    }
    return false;
};

// DAS ERBE DES WARTENS — rein (Koordinator 5.12. 18:44): der Wagen `a` wartete (seine Phase `phi[a]` ist schon φ − δ). DIE KOLONNE
// WARTET ALS GANZES (`kopf`: je Wagen der Kopf seiner Kolonne, `_verkehrFahrplanGang`; ohne ist jeder Wagen seine eigene): die
// Kolonne von a wartet mit ihm; jede andere, die eine wartende jetzt öfter trifft als im Fahrplan (Wagen in Wagen auf derselben
// Linie näher als `abstandS`, dann im Ort, dann in seinem Rand), wartet so viel länger, wie es braucht, ohne eine andere wartende
// öfter zu treffen (je `schrittS`) — höchstens so lange wie a: dann steht sie zu ihm wie im Fahrplan. Der Reihe nach, bis keine mehr
// erbt. `fest`: wer nicht erbt (der Wartende selbst, wer im Blick ist: er sieht ihn und wartet selbst); `phiAlt`: die Phasen vor dem
// Warten. → Map(Wagen → mehr Warten, s); `phi` trägt danach die neuen Phasen. Bis hier erbte nur, wer auf derselben Linie näher als
// `abstandS` folgte oder einen Ort zugleich befuhr: Daetert nach 36 Warten (3/10/30 s je Wagen) 942 s Wagen in Wagen
AnazhRealm._verkehrWarten = function (linien, wahl, phi, a, G, fest = [], phiAlt = null, kopf = null) {
    const um = (x, P) => ((x % P) + P) % P;
    const nah = (x, P) => um(x + P / 2, P) - P / 2; // (vorzeichenrichtig, um 0)
    const alt = phiAlt || phi.slice(); // (die Reihe auf der Linie vor dem Warten: wer hinter wem fuhr)
    const mehr = new Map();
    // (die Kolonnen: je Kopf seine Wagen; ohne `kopf` ist jeder Wagen seine eigene)
    const kp = kopf || wahl.map((_, w) => w);
    const glieder = new Map();
    wahl.forEach((li, w) => li >= 0 && glieder.set(kp[w], (glieder.get(kp[w]) || []).concat(w)));
    // (wie oft trifft die Kolonne X die Kolonne C, C um d später als ihre Phasen `ph`)
    const G0 = Object.assign({}, G, { randS: 0 });
    const treffen = (X, C, ph, d) => {
        let n = 0;
        for (const x of X)
            for (const c of C) {
                const [A, B] = [linien[wahl[x]], linien[wahl[c]]];
                // (hinter ihm auf derselben Linie näher als abstandS: Wagen in Wagen — schwerer als jedes Treffen)
                if (wahl[x] === wahl[c] && Math.abs(nah(ph[x] - (ph[c] - d), A.T)) < G.abstandS) n += 1e6;
                // (ein Treffen ohne Rand wiegt schwerer als eines im Rand: kein Warten tauscht ein Treffen im Rand gegen eines im Ort)
                n += 1e3 * AnazhRealm._verkehrOrtTrifft(A, ph[x], B, ph[c] - d, G0) + AnazhRealm._verkehrOrtTrifft(A, ph[x], B, ph[c] - d, G); // prettier-ignore
            }
        return n;
    };
    // (die Kolonne des Wartenden wartet mit ihm)
    const k0 = kp[a];
    for (const w of glieder.get(k0) || [])
        if (w !== a && !fest[w] && alt[a] - phi[a] > alt[w] - phi[w]) {
            const d = alt[a] - phi[a] - (alt[w] - phi[w]);
            phi[w] -= d;
            mehr.set(w, (mehr.get(w) || 0) + d);
        }
    // (fest: die Kolonne des Wartenden — sie wartet mit ihm, nie mehr — und jede, die das Auge trägt)
    const fix = [...glieder].filter(([k, C]) => k === k0 || C.some((c) => fest[c])).map(([, C]) => C);
    const reihe = [k0];
    for (let runde = 0; reihe.length && runde < 64; runde++) {
        const X = glieder.get(reihe.shift());
        for (const [k, C] of glieder) {
            if (fix.includes(C) || C === X) continue;
            // (gegen X, jede feste und jede, die schon wartet: so löst C kein Treffen, indem es ein anderes schafft)
            const gegen = [...glieder.values()].filter((Y) => Y !== C && (Y === X || fix.includes(Y) || Y.some((y) => mehr.has(y)))); // prettier-ignore
            // (der Spätere: trifft C die Kolonne X jetzt öfter als im Fahrplan — dessen Treffen im Rand trägt der Versatz —, wartet
            // C, bis es nicht mehr öfter ist; je `schrittS`, höchstens einen Takt)
            const soll = gegen.map((Y) => treffen(Y, C, alt, 0));
            const gut = (d) => gegen.every((Y, i) => treffen(Y, C, phi, d) <= soll[i]);
            if (treffen(X, C, phi, 0) <= treffen(X, C, alt, 0)) continue;
            // (höchstens so lange, wie der Wartende wartet: dann steht C zu ihm wie im Fahrplan — trägt kein kürzeres Warten alle,
            // wartet es so lange, und jede, die es danach trifft, folgt ihm ebenso: höchstens wartet die Runde als Ganzes)
            const bis = alt[a] - phi[a] - (alt[C[0]] - phi[C[0]]);
            let warte = bis;
            for (let m = 1; m * G.schrittS < bis; m++)
                if (gut(m * G.schrittS)) {
                    warte = m * G.schrittS;
                    break;
                }
            if (!(warte > 0)) continue;
            for (const c of C) {
                phi[c] -= warte;
                mehr.set(c, (mehr.get(c) || 0) + warte);
            }
            reihe.push(k);
        }
    }
    return mehr;
};

// DER VERSATZ DES FAHRPLANS — rein (Koordinator 5.12.: „die Begegnung mehrerer Wagen ohne Leib löst der Fahrplan“): je Wagen (`wahl`,
// der Index seiner Linie, −1 ohne) die Zeit φ, um die er seine Linie versetzt fährt (die Lage zur Tages-Sekunde d ist die der Linie
// bei d + φ). Gewählt der Reihe nach, zuerst gleich verteilt über die Wagen seiner Linie, dann je `schrittS` weiter: der erste
// Versatz, bei dem kein Ort (Enge, Kreuzung, `belegt`) zugleich samt `randS` von einem anderen befahren wird und kein Wagen derselben
// Linie näher als `abstandS` folgt; trägt keiner, der mit den wenigsten Treffen (gezählt; gewogen: Wagen in Wagen, dann der Kern
// eines Orts, dann sein Rand). Linien verschiedener Runde vergleichen sich über den Tag (`tagS`, ganze Runden: beide wiederholen sich
// in ihm). → { phi: [s], treffen (samt Rand), kern (im Kern, samt Wagen in Wagen), summe (gewogen) }.
AnazhRealm._verkehrVersatz = function (linien, wahl, G, kopf) {
    const gang = AnazhRealm._verkehrVersatzGang(linien, wahl, G, kopf);
    for (;;) {
        const r = gang.next();
        if (r.done) return r.value;
    }
};
// (der Versatz als Gang: jeder Anlauf eine Scheibe, `_verkehrFahrplanGang`)
// DIE KOLONNE ALS EINE (`kopf`: je Wagen der Kopf seiner Kolonne, `_verkehrFahrplanGang`): der Versatz wählt ihn für den Kopf, jeder
// Wagen der Kolonne fährt um so viel versetzt, dass er zugleich mit dem Kopf an seinem Platz hält (`off`: die Ankunft am ersten Halt
// seiner Linie gegen die des Kopfs) — die Bögen aller Wagen der Kolonne zählen für die eine Wahl
AnazhRealm._verkehrVersatzGang = function* (linien, wahl, G, kopf = null) {
    const phi = wahl.map(() => 0);
    const gesetzt = [];
    let [treffen, kern, summe] = [0, 0, 0];
    const um = (x, P) => ((x % P) + P) % P;
    const kp = kopf || wahl.map((_, w) => w);
    const ankunft = (P) => (P.halte && P.halte.length ? P.ab[P.halte[0]] : 0) - (P.folgeS || 0);
    const off = wahl.map((li, w) => (li < 0 ? 0 : ankunft(linien[li]) - ankunft(linien[wahl[kp[w]]])));
    const glieder = wahl.map(() => []);
    wahl.forEach((li, w) => li >= 0 && glieder[kp[w]].push(w));
    const ring = (A, B) => A === B || (A.ring !== undefined && A.ring === B.ring);
    const proLinie = new Map();
    // (der Rückfall der Bögen, Linien verschiedenen Takts: je Versatz jedes Paar der Durchfahrten, `_verkehrOrtTrifft`)
    const konflikt = (w, f) => {
        const A = linien[wahl[w]];
        let n = 0;
        for (const v of gesetzt) {
            const B = linien[wahl[v]];
            // (Wagen in Wagen auf derselben Linie wiegt schwerer als jedes Treffen an einem Ort: trägt der Takt nicht alle, begegnen
            // sich lieber zwei an einem Ort, als dass einer im anderen fährt — der Versatz der Kolonne legte sonst Wagen aufeinander)
            if (wahl[v] === wahl[w] && Math.min(um(f - phi[v], A.T), um(phi[v] - f, A.T)) < G.abstandS)
                n += KERN.abstand;
            // (die Tages-Zeit der Durchfahrt: Linien-Zeit − φ, `_verkehrOrtTrifft`)
            n += AnazhRealm._verkehrOrtTrifft(A, f, B, phi[v], G);
        }
        return n;
    };
    // DIE BÖGEN DES VERSATZES (die Kosten der Wahl, Engstellen mit Sicht): fahren alle Linien denselben Takt (`_verkehrFahrplanLegen`),
    // ist jedes Treffen mit einem gesetzten Wagen v ein Bogen der Versätze f — dieselbe Bedingung wie `_verkehrOrtTrifft`, nach f
    // aufgelöst (um(c1 + f − φv) < L1 oder um(c2 − f + φv) < L2), je Paar der Linien EINMAL —, und jeder Versatz zählt nur die Bögen.
    // Bis hier fragte jeder Versatz jedes Paar der Durchfahrten neu: mit den Engstellen samt Sicht 6,2 s für Daetert (node)
    // DAS GEWICHT DER TREFFEN: Wagen in Wagen auf derselben Linie (näher als `abstandS`) vor dem Treffen IM Ort (sein Kern: in der
    // Engstelle, im Halt — dort stehen zwei Bug an Bug oder ineinander) vor dem Treffen in seinem Rand (die Sicht vor der Engstelle,
    // `randS`, `haltRandS`: der Wagen sieht den anderen und hielte) — trägt der Takt nicht alle, bleiben Treffen im Rand
    const KERN = { abstand: 1e6, kern: 1e3, rand: 1 };
    const paare = new Map();
    const paar = (la, lb) => {
        const k = la + "|" + lb;
        if (paare.has(k)) return paare.get(k);
        const [A, B, l] = [linien[la], linien[lb], []];
        for (const [oa, a0, a1, sa, ka0, ka1] of A.belegt)
            for (const [ob, b0, b1, sb, kb0, kb1] of B.belegt) {
                if (oa !== ob || (ring(A, B) && sa !== undefined && Math.cos(sa - sb) > 0)) continue;
                l.push([b0 - a0 + G.randS, a1 - a0 + 2 * G.randS, a0 - G.randS - b0, b1 - b0, KERN.rand]);
                if (ka0 !== undefined) l.push([kb0 - ka0, ka1 - ka0, ka0 - kb0, kb1 - kb0, KERN.kern]);
            }
        paare.set(k, l);
        return l;
    };
    const boegen = (w) => {
        const A = linien[wahl[w]];
        const B = [];
        for (const v of gesetzt) {
            if (Math.abs(linien[wahl[v]].T - A.T) > 1e-6) return null;
            if (wahl[v] === wahl[w]) B.push(um(phi[v] - G.abstandS, A.T), 2 * G.abstandS, KERN.abstand);
            for (const [c1, L1, c2, L2, g] of paar(wahl[w], wahl[v])) B.push(um(phi[v] - c1, A.T), L1, g, um(phi[v] + c2 - L2, A.T), L2, g); // prettier-ignore
        }
        return B;
    };
    const zahl = new Map();
    wahl.forEach((li) => li >= 0 && zahl.set(li, (zahl.get(li) || 0) + 1));
    // (die Wahl der Reihe nach, bis acht Anläufe: je Anlauf beginnt jede Linie um einen anderen Teil ihres Takts versetzt — der
    // beste gilt, der erste ohne Treffen sofort). DIE KOLONNE (Engstellen mit Sicht): jeder zweite Anlauf reiht die Wagen einer
    // Linie dicht hintereinander (der nächste sucht ab `abstandS` hinter dem vorigen) — durch eine Engstelle, die die Linie hin und
    // her befährt, fährt eine Richtung zur Zeit, die Kolonne hin, dann die Kolonne her (die eingleisige Strecke); gleich verteilt
    // träfe jeder Wagen hin einen her. Bis hier begann jeder Anlauf der ersten Linie (li 0) am selben Ort: acht gleiche Anläufe
    let bestes = null;
    const vorig = new Map();
    for (let lauf = 0; lauf < 8 && !(bestes && bestes.summe === 0); lauf++) {
        [gesetzt.length, treffen, kern, summe] = [0, 0, 0, 0];
        proLinie.clear();
        vorig.clear();
        for (const [w, li] of wahl.entries()) {
            if (li < 0 || kp[w] !== w) continue;
            const A = linien[li];
            const r = proLinie.get(li) || 0;
            proLinie.set(li, r + 1);
            const basis =
                lauf % 2 && vorig.has(li)
                    ? vorig.get(li) + G.abstandS + (lauf >> 1) * G.schrittS
                    : (r * A.T) / zahl.get(li) + (lauf * (li + 1) * A.T) / (8 * Math.max(1, zahl.get(li)));
            let [best, bestN] = [basis, Infinity];
            // (die Bögen der Kolonne: die jedes Wagens um seinen Versatz gegen den Kopf verschoben)
            let B = [];
            for (const m of glieder[w]) {
                const Bm = boegen(m);
                if (!Bm) {
                    B = null;
                    break;
                }
                for (let i = 0; i < Bm.length; i += 3)
                    B.push(off[m] ? um(Bm[i] - off[m], A.T) : Bm[i], Bm[i + 1], Bm[i + 2]);
            }
            yield; // (die Bögen der Kolonne eine Scheibe, ihre Summe die nächste)
            if (B) {
                const [F, n] = AnazhRealm._verkehrBogenSumme(B, basis, A.T, G.schrittS);
                for (let m = 0; m < F.length && bestN > 0; m++) if (n[m] < bestN) [best, bestN] = [F[m], n[m]];
            } else
                for (let m = 0; m * G.schrittS < A.T && bestN > 0; m++) {
                    const f = um(basis + m * G.schrittS, A.T);
                    let n = 0;
                    for (const g of glieder[w]) n += konflikt(g, f + off[g]);
                    if (n < bestN) [best, bestN] = [f, n];
                }
            for (const m of glieder[w]) phi[m] = off[m] ? um(best + off[m], A.T) : best;
            vorig.set(li, best);
            if (bestN !== Infinity) {
                treffen += Math.floor(bestN / KERN.abstand) + (bestN % KERN.kern);
                kern += Math.floor(bestN / KERN.abstand) + Math.floor((bestN % KERN.abstand) / KERN.kern);
                summe += bestN;
            }
            gesetzt.push(...glieder[w]);
            yield; // (je Kopf eine Scheibe: das Fuhrwerk der Stadt trägt lange Bögen)
        }
        if (!bestes || summe < bestes.summe) bestes = { phi: phi.slice(), treffen, kern, summe };
        yield;
    }
    return bestes || { phi, treffen: 0, kern: 0, summe: 0 };
};

// DIE SUMME DER BÖGEN je Versatz (Gebot 7, Koordinator 5.12.: der Fahrplan im Bild ≤ 8 ms) — rein: die Versätze f_m = um(basis +
// m · schritt, T) (m · schritt < T) und je f_m die Summe der Gewichte g aller Bögen [c, L, g] aus B (flach je drei), die f_m
// tragen: um(f_m − c, T) < L. Ein Bogen deckt in m einen (umlaufenden) Bereich: die Grenzen gerechnet, die Summe als
// Differenzen-Reihe (O(Bögen + Versätze)); an jeder Grenze entscheidet die Bedingung selbst über die zwei Versätze um sie (dort
// rundet die Rechnung anders) — das Ergebnis gleicht dem Fragen je Versatz und Bogen aufs Bit. Bis hier fragte der Versatz jeden
// Versatz jeden Bogen (O(Bögen · Versätze)): Daetert mit Engstellen samt Sicht 48 ms je `_verkehrVersatz` (node).
// → [F (die Versätze), n (die Summen)]
AnazhRealm._verkehrBogenSumme = function (B, basis, T, schritt) {
    const um = (x, P) => ((x % P) + P) % P;
    let M = 0;
    while (M * schritt < T) M++;
    const F = new Float64Array(M);
    for (let m = 0; m < M; m++) F[m] = um(basis + m * schritt, T);
    const d = new Float64Array(M + 1);
    const n = new Float64Array(M);
    const dazu = (lo, hi, g) => {
        if (lo < 0) lo = 0;
        if (hi > M) hi = M;
        if (lo < hi) {
            d[lo] += g;
            d[hi] -= g;
        }
    };
    const da = new Int32Array(M); // (je Versatz der Bogen, an dessen Grenze er zuletzt geprüft wurde: einmal je Bogen)
    const eps = 1e-6 * schritt;
    // (x auf dem Umlauf: nah an einem Versatz des Rasters, an 0 oder am Takt)
    const knapp = (x) => {
        const y = x >= T ? x - T : x;
        const q = y / schritt;
        return Math.abs(q - Math.round(q)) < 1e-6 || y < eps || T - y < eps;
    };
    const pruefe = (c, L, g, lo1, hi1, hi2, i) => {
        for (const b of [lo1, hi1, hi2, 0])
            for (let k = b - 1; k <= b + 1; k++) {
                const m = ((k % M) + M) % M;
                if (da[m] === i + 1) continue;
                da[m] = i + 1;
                const ist = um(F[m] - c, T) < L;
                const soll = (m >= lo1 && m < hi1) || m < hi2;
                if (ist !== soll) n[m] += ist ? g : -g;
            }
    };
    for (let i = 0; i < B.length; i += 3) {
        const c = B[i];
        const L = B[i + 1];
        const g = B[i + 2];
        if (!(L > 0)) continue; // (um ≥ 0: kein Versatz liegt in einem leeren Bogen)
        if (L >= T) {
            dazu(0, M, g); // (um < T: jeder)
            continue;
        }
        const a = um(c - basis, T);
        const lo1 = Math.ceil(a / schritt);
        const hi1 = Math.ceil(Math.min(a + L, T) / schritt);
        const hi2 = a + L > T ? Math.ceil((a + L - T) / schritt) : 0;
        dazu(lo1, hi1, g);
        dazu(0, hi2, g);
        // (die Grenzen: liegt ein Versatz kaum weiter als die Rundung vom Anfang oder Ende des Bogens — auch über den Umlauf des
        // Takts —, entscheidet die Bedingung selbst über ihn und seine Nachbarn; weiter weg rundet keine Rechnung anders)
        if (knapp(a)) pruefe(c, L, g, lo1, hi1, hi2, i);
        else if (knapp(a + L)) pruefe(c, L, g, lo1, hi1, hi2, i);
    }
    for (let m = 0, s = 0; m < M; m++) n[m] += s += d[m];
    return [F, n];
};

// DIE ZAHLEN DES VERKEHRS einer Siedlung (`S.verkehr.zahl`), EINE Quelle: der Verkehr der Stadt (`_verkehrAnlegen`) und jede Linse,
// die einen Verkehr stellt (diag-takt T11), bauen sie hier — bis hier baute die Takt-Wand ihr eigenes `zahl: {}`, und die gezählte
// Arbeit des Warte-Graphen warf in ihr (z403: „Cannot read properties of undefined (reading 'folge')"). `soll`: die Wagen des Gesetzes.
AnazhRealm._verkehrZahl = (soll) => ({
    soll,
    ohnePlatz: 0,
    ohneFahrer: 0,
    ohneNacht: 0,
    laengeM: 0,
    km: 0,
    fest: 0,
    kriechen: 0,
    irrweg: 0,
    stoss: { wagen: 0, bau: 0, leib: 0 },
    ziele: { gesetzt: 0, erreicht: 0, laengsteS: 0 },
    // DIE LIEFERUNG (handel S1, `_verkehrLieferAn`): die Ankünfte am Werk und am Stand, die geladenen und abgeladenen Einheiten
    ladung: { amWerk: 0, amStand: 0, geladen: 0, abgeladen: 0 },
    // DIE ARBEIT DES TAKTS (gezählt, nie die Wanduhr): Blicke eines Fahrers (`_verkehrFolge`), die Wagen, die er dabei prüft (die
    // Zellen der Belegung um sein Fenster), die Suchen und die Schritte des Warte-Graphen (`_verkehrKreis`)
    arbeit: { folge: 0, paare: 0, kreise: 0, kreis: 0 },
    // DER ANLASS JE GESETZTER FAHRT (`_verkehrAnlass`: laden · abladen · linie); was `ziele.gesetzt` darüber hinaus zählt, fuhr ohne
    anlass: {},
    // EINE LAGE-QUELLE IM BILD (mensch.netz, `_verkehrBildWache`): der Sprung eines gezeichneten Wagens zwischen zwei Bildern über
    // 1 m samt seinem Weg (n, der größte, der letzte) und die Bilder, in denen ein ferner Wagen fährt, während sein Fahrer zu Fuß
    // gezeichnet steht (n Eintritte, Bilder)
    sprung: { n: 0, maxM: 0, letzter: null },
    zweiLagen: { n: 0, bilder: 0 },
});

// DER ANLASS DER NÄCHSTEN FAHRT (mensch.netz.verkehr S2, „Verkehr mit Anlass“) — rein: aus der Wende, an der der Wagen ist (`von`),
// den Wenden der Stadt, seiner Lieferung (`_verkehrLieferung`: Werk und Stand, `plan` das nächste Stück) und der Linie der Stadt
// (`VK.runde`, `_verkehrRunde`). Wer liefert, fährt sein Stück: zum Werk „laden“, zum Stand „abladen“ — liegt es an `von`, das
// andere (dort lädt er bei der Ankunft, `_verkehrLieferAn`). Wer nicht liefert, fährt die Linie: die nächste Wende der Runde nach
// `von` („linie“, mit den Häusern, die sie bedient). → { ki, art, plan?, haeuser? } oder null (keine andere Wende). Kein Würfel.
// Leser: `_verkehrZielNeu`.
AnazhRealm._verkehrAnlass = function (von, wenden, L, runde) {
    if (!wenden.some((ki) => ki !== von)) return null;
    if (L && L.werkKi !== L.standKi && wenden.includes(L.werkKi) && wenden.includes(L.standKi)) {
        const werk = { ki: L.werkKi, art: "laden", plan: "stand" };
        const stand = { ki: L.standKi, art: "abladen", plan: "werk" };
        const [a, b] = L.plan === "stand" ? [stand, werk] : [werk, stand];
        return a.ki !== von ? a : b;
    }
    const R = (runde || []).filter((r) => wenden.includes(r.ki));
    if (R.length < 2) {
        const ki = wenden.find((k) => k !== von);
        return { ki, art: "linie", haeuser: 0 };
    }
    const r = R[(R.findIndex((q) => q.ki === von) + 1) % R.length];
    return { ki: r.ki, art: "linie", haeuser: r.haeuser };
};

// DIE RUNDE DER LINIE (`_verkehrRundeLegen`) — rein: aus den Wenden [{ ki, x, z, haeuser }] die, die Häuser bedienen (tragen
// weniger als zwei welche, alle), als Kette der nächsten Nachbarn ab der mit den meisten Häusern (gleich viele: die kleinere ki)
// — die Linie fährt sie in dieser Folge und vom Ende zurück an den Anfang. → [{ ki, haeuser }].
AnazhRealm._verkehrRunde = function (punkte) {
    const mit = punkte.filter((p) => p.haeuser > 0);
    const rest = (mit.length >= 2 ? mit : punkte).slice();
    if (!rest.length) return [];
    rest.sort((p, q) => q.haeuser - p.haeuser || p.ki - q.ki);
    const R = [rest.shift()];
    while (rest.length) {
        const a = R[R.length - 1];
        let [j, d] = [0, Infinity];
        rest.forEach((q, k) => {
            const e = Math.hypot(q.x - a.x, q.z - a.z);
            if (e < d) [j, d] = [k, e];
        });
        R.push(rest.splice(j, 1)[0]);
    }
    return R.map((p) => ({ ki: p.ki, haeuser: p.haeuser }));
};

// DIE ZAHLEN DER SPROSSE S2 (mensch.netz.verkehr: „10 Wagen, je ein Bewohner am Steuer · 0 Berührung, 0 Stillstand · 100 % am
// Ziel UND Wagen im Bild“) — rein, aus dem Verkehr EINER Stadt (`S.verkehr`): ein Stand jetzt; mit `vorher` (ein Stand davor) die
// Zahlen des Fensters dazwischen. `traegt(entry)`: ist der Wagen gezeichnet (`_archTraegt`), sonst gilt jeder. Berührung ist
// jeder Stoß des Takts (`zahl.stoss`: Wagen, Bau, Leib), Stillstand jedes Stecken ohne Grund (`zahl.fest`, über `festS`), am Ziel
// jeder Wagen, der im Fenster eine Fahrt setzte und ankam; im Bild, wer im Blick der Kamera gezeichnet ist (`W.imBlick`).
AnazhRealm._verkehrSprosse = function (VK, traegt, vorher) {
    const Z = VK.zahl;
    const W = VK.wagen;
    const st = {
        soll: Z.soll,
        wagen: W.length,
        mitFahrer: W.filter((w) => w.fahrer && w.fahrer.length).length,
        amSteuer: W.filter((w) => w.b && w.b.amSteuer).length,
        // (fahrend: am Steuer in der Sim oder fern als Funktion seiner Zeit, `W.fern` · `_verkehrWo`; `fern` zählt die zweiten)
        faehrt: W.filter((w) => w.zustand === "faehrt" || w.fern).length,
        fern: W.filter((w) => w.fern).length,
        eintritt: Object.assign({ n: 0, maxM: 0, summeM: 0 }, Z.eintritt),
        sprung: Object.assign({ n: 0, maxM: 0, letzter: null }, Z.sprung),
        zweiLagen: Object.assign({ n: 0, bilder: 0 }, Z.zweiLagen),
        treffen: VK.fahrplan ? VK.fahrplan.treffen : null,
        // (davon im Kern eines Orts: zwei IN der Engstelle, im Halt, in der Kreuzung — der Rest am Rand, die Sicht davor)
        treffenKern: VK.fahrplan ? VK.fahrplan.kern : null,
        takt: VK.fahrplan && VK.fahrplan.linien.length ? Math.round(VK.fahrplan.linien[0].T * 10) / 10 : null,
        imBild: W.filter((w) => w.entry && w.imBlick && (!traegt || traegt(w.entry))).length,
        beruehrung: Z.stoss.wagen + Z.stoss.bau + Z.stoss.leib,
        // (der Stillstand fasst das Stecken ohne Grund und das Kriechen mit Grund; `kriecht` die Wagen, die es jetzt tun)
        stillstand: Z.fest + (Z.kriechen || 0),
        kriechen: Z.kriechen || 0,
        kriecht: W.filter((w) => w.kriechOrt).length,
        // (das Warten vor einem Leib oder Wagen in der Bahn, `_verkehrWarteSchritt`: Fälle, ihre Zeit in s, die Erben, wer jetzt wartet)
        warten: Z.warten || 0,
        warteS: Math.round((Z.warteS || 0) * 10) / 10,
        erbt: Z.erbt || 0,
        wartet: W.filter((w) => w.warte).length,
        gesetzt: Z.ziele.gesetzt,
        erreicht: Z.ziele.erreicht,
        anlass: Object.assign({}, Z.anlass),
        je: W.map((w) => [w.zielN, w.ziele]),
    };
    const v = vorher || { beruehrung: 0, stillstand: 0, kriechen: 0, gesetzt: 0, erreicht: 0, anlass: {}, je: [] };
    const nAnlass = (a) => Object.values(a).reduce((s, n) => s + n, 0);
    const fenster = {
        // (Sprünge im Bild und Eintritte mit zwei Lagen im Fenster; ein `vorher` ohne sie zählt ab 0)
        sprung: st.sprung.n - ((v.sprung && v.sprung.n) || 0),
        zweiLagen: st.zweiLagen.n - ((v.zweiLagen && v.zweiLagen.n) || 0),
        eintritte: st.eintritt.n - ((v.eintritt && v.eintritt.n) || 0),
        beruehrung: st.beruehrung - v.beruehrung,
        stillstand: st.stillstand - v.stillstand,
        kriechen: st.kriechen - (v.kriechen || 0),
        fahrten: st.gesetzt - v.gesetzt,
        ohneAnlass: st.gesetzt - v.gesetzt - (nAnlass(st.anlass) - nAnlass(v.anlass)),
        // je Wagen: setzte er im Fenster eine Fahrt (oder fuhr er schon), und kam er an?
        gefahren: 0,
        amZiel: 0,
    };
    st.je.forEach(([n, z], i) => {
        const [n0, z0] = v.je[i] || [0, 0];
        if (n > n0 || z > z0) fenster.gefahren++;
        if (z > z0) fenster.amZiel++;
    });
    st.fenster = fenster;
    st.s2 =
        st.wagen >= 10 &&
        st.mitFahrer >= 10 &&
        fenster.beruehrung === 0 &&
        fenster.stillstand === 0 &&
        fenster.ohneAnlass === 0 &&
        fenster.gefahren >= 10 &&
        fenster.amZiel === fenster.gefahren &&
        st.imBild > 0;
    return st;
};

// DIE REIHE DER WARTENDEN eines Orts (`Z.warte`, in der Folge ihrer Frage) und je Wagen die Orte, an denen er wartet (`W.reihe`):
// wer in einer Reihe steht, fragt die Menge des Wagens, nie die Liste (die Kopf-Suche, `_verkehrZonen`, ging je Wartendem die
// Reihe ab — die Quadrat-Suche je Ort und Wagen bis w13-verkehr-heil). `an`: hinein (einmal), sonst hinaus.
AnazhRealm._verkehrReihe = function (Z, W, an) {
    if (an === W.reihe.has(Z)) return;
    if (an) {
        W.reihe.add(Z);
        Z.warte.push(W);
    } else {
        W.reihe.delete(Z);
        Z.warte.splice(Z.warte.indexOf(W), 1);
    }
};

// DAS AUSSCHEREN AM FUSS (i, t) eines Stücks der Linie F (`F.rund` je Punkt, `_verkehrLinie`): stetig längs der Linie — linear
// zwischen den Punkten des Stücks, an jedem Punkt das größte `rund` um ihn (er und seine Nachbarn): nie kleiner als das `rund` am
// Anfang des Stücks, das bis hier galt, und ohne Sprung an der Grenze zweier Stücke. Bis hier las jeder Leser `F.rund[i]` am
// Anfang des Stücks: an der Grenze zweier Stücke sprang die Bahn des Wagens um bis zu 0,12 m — eine Ecke, 1 cm neben der Grenze,
// lag einmal in ihr und einmal nicht (stadt-voll 10 und 23 Uhr, die Haltelinie vor der Wende 746/573: die Bug-Ecke des Wartenden
// 1,827 m neben der Linie, die Schwelle 1,941 oder 1,821 m; der Entgegenkommende sah ihn 8,9 m oder erst 2,9 m vor sich, hielt dann
// 0,8 m tiefer im Bogen, sein Leib reichte an ihn, und beide standen — „8>9“, „2>8“). Leser: die Folge (`_verkehrFolge`: Wagen,
// Leib, Platz), die Querung (`_verkehrQuerung`) und das Umfahren (`_verkehrUmfahren`).
AnazhRealm._verkehrRundAm = function (F, i, t = 0) {
    const r = F.rund;
    const n = r.length - 1;
    const am = (k) => Math.max(r[k], r[k > 0 ? k - 1 : k], r[k < n ? k + 1 : k]);
    const a = am(i);
    return i < n ? a + (am(i + 1) - a) * (t || 0) : a;
};

// DER KREIS DURCH W IM WARTE-GRAPHEN (`_verkehrZonen`): die Kanten eines Wagens sind, worauf er an einem Ort wartet (`wartet`), und
// der Wagen vor ihm, vor dem er hält (`grund` „wagen“, `wer`) — Tiefe höchstens 12. Liefert [[Wagen, Art seiner Kante], …] ab W
// oder null; jeder Schritt zählt in `A` (`zahl.arbeit.kreis`). Leser: `_verkehrZonen` (wer nachgibt).
AnazhRealm._verkehrKreis = function (W, A) {
    A.kreise++;
    const pfad = [];
    let ohne = null; // von dort führt kein Weg zu W
    const gang = (X) => {
        A.kreis++;
        const a = X.wartet ? X.wartet.auf : null;
        const n = (a ? a.length : 0) + (X.grund === "wagen" && X.wer && X.wer.zonen ? 1 : 0);
        for (let i = 0; i < n; i++) {
            const [O, art] = a && i < a.length ? a[i] : [X.wer, "wagen"];
            if (O === W) return pfad.concat([[X, art]]);
            if (O === X || (ohne && ohne.has(O)) || pfad.length >= 12 || pfad.some((p) => p[0] === O)) continue;
            pfad.push([X, art]);
            const k = gang(O);
            pfad.pop();
            if (k) return k;
            (ohne || (ohne = new Set())).add(O);
        }
        return null;
    };
    return gang(W);
};

// LIEGT p NÄHER ALS r AN DER SPUR EINES ARMS DER KREUZUNG Z, außer dem Arm `ausser` (die Strecke, auf der er selbst fährt)? Die
// Stücke je Arm legt `_verkehrAnlegen` (`Z.arme`). Leser: die Durchfahrt der Kreuzung (`_verkehrLinie`).
AnazhRealm._verkehrArmNah = function (Z, p, ausser, r) {
    for (const [si, l] of Z.arme) {
        if (si === ausser) continue;
        for (let i = 0; i < l.length; i += 4) {
            const [dx, dz] = [l[i + 2] - l[i], l[i + 3] - l[i + 1]];
            const t = Math.max(0, Math.min(1, ((p.x - l[i]) * dx + (p.z - l[i + 1]) * dz) / (dx * dx + dz * dz || 1)));
            if ((p.x - l[i] - dx * t) ** 2 + (p.z - l[i + 1] - dz * t) ** 2 < r * r) return true;
        }
    }
    return false;
};

// DER SCHLÜSSEL GEHT ZURÜCK: W hält den Ort Z nicht mehr (hält ihn keiner, hat er keine Richtung).
AnazhRealm._verkehrLos = function (Z, W) {
    const k = Z.halter.indexOf(W);
    if (k >= 0) Z.halter.splice(k, 1);
    if (!Z.halter.length) Z.richtung = null;
};

// DIE RAUM-ZEIT DER QUERUNG (w27-verkehr-leib, Dresner & Stone): ein Leib quer zur Linie eines Wagens — Abstand q, Tempo u quer
// (rechts +) — belegt dessen Bahn (halbe Breite B) von [0] bis [1] Sekunden ab jetzt; wer quer langsamer als `querMs` geht (er
// steht, er folgt ihr, er kommt entgegen), belegt sie, solange er in ihr ist (Infinity); wer neben ihr nicht in sie geht, nie
// (null). Das EINE Gesetz, nach dem Wagen und Leib den Raum der Straße in der Zeit teilen: der Wagen wartet die Dauer der Querung
// (`_verkehrFolge`), der Leib betritt die Bahn nur, wo kein Wagen vor ihrem Ende an seinem Ort ist (`_verkehrVorrang`).
AnazhRealm._verkehrQuerung = function (q, u, B) {
    const drin = Math.abs(q) <= B;
    if (!(Math.abs(u) >= AnazhRealm.VERKEHR.querMs)) return drin ? [0, Infinity] : null;
    const [s, au] = [Math.sign(u), Math.abs(u)];
    const aus = (B - q * s) / au;
    return aus > 0 ? [Math.max(0, (-B - q * s) / au), aus] : null;
};
