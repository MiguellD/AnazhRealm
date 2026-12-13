// PHYTOGENESIS & LITHOS — das Labor der Pflanzen und Felsen (die Terrain-Portal-Welt; die IDENTITÄT „terrain" ist load-bearing:
// Katalog, welt_terrain-Bauplan, gespeicherte Welten). Bäume, Sträucher, Blumen, Gras, Waldboden und Felsen wachsen aus den
// Gesetzen des Kerns (foundry-core buildInstance: da Vinci Δ, McMahon-Knick, Phyllotaxis, Zingg/Wadell).
//
// DAS LABOR STEHT AUF DER EINEN BÜHNE DER WELT (huelle8 8.12., Schöpfer 7.12. ≈ 22:20: „heben wir alle aufs selbe niveau“): die
// Seite erklärt sich mit `AnazhHuelle.studio({ werk })` wie tetrapoda und das Körperstudio — three r184 WebGPU, Licht, Himmel, Uhr,
// Belichtung, Luft und Saat der Welt (die Heimat des Reiters), ihr Grund, ihre Kamera und Kugel. Das Werk { preset, seed, lod, ov }
// baut der Faden der Welt (`B.werk` → build-asset → `_foundryBuildGroup`, Stoff, Wind und Stempel der Art): die Bühne zeigt den
// Baum, den die Welt an seiner Stelle zeichnet. Band: Unity HDRP 17.0 (2024), Convert lighting — die Sonne 100 000 lx, EIN
// globales Volume, eine Szene überschreibt nur, was sie nennt; das Labor trägt kein eigenes Licht.
// Die Regler sind die Zeilen des Vertrags (foundry-core PARAMS_BY_KIND je Art, dieselben, die der Prüfer der Übergabe klemmt);
// eine Art ohne Zeilen (Strauch, Farn …) zeigt ihr Rezept in ihrer Saat; der Fels trägt seit huelle10 seine sechs Achsen. Ein unberührtes Werk reicht keine Zeile: die
// Prägung ist, was die Hand von der Ableitung des Rezepts wegzog.
//
// GEFALLEN (FUND cb7acdafe7, 4 661 Zeilen): three r128 und elf Beipack-Skripte, die sechs eigenen Lampen (Himmelslicht, Schlüssel,
// Rand, Füller, Gegenlicht, das Albedo-Licht des Karten-Bakes), Bloom, FXAA, TAA, die Lichtschäfte (Froxel-Volumen), der eigene
// Himmel, Nebel und Mond; die Zwillinge der Welt — der begehbare Wald (Pflanzung, Pfade, Lichtung, Höhle, Berg), das Wasser
// (Spiegelung, Bach, Küste), das Wetter (WX_GESETZ-Spiel), die Jahreszeit und der Wind des Labors; die Labor-Dials (DIAL_ZEILEN,
// der Zwilling der Zeilen des Vertrags) und der eigene Guss (emitGestalt).
// ZURÜCK ALS FÄCHER DER HÜLLE (huelle9 8.12.): das Wetter (fünf Wörter der Welt, ihre Decke, ihr Licht, ihre Luft und Nässe; der
// Wind ist der Kanal `wind` der Zeile) und das Jahr (vier Jahreszeiten, Laub, Blüte und Schnee der Welt) stehen in der Zeile der
// Bühne JEDES Studios (`buehne.wetter`, `buehne.jahr`; die Wörter der Brücke und `?wetter=` · `?jahr=` der Adresse ebenso). Der
// begehbare Wald fällt beim Namen: er ist die Welt selbst — „In der Welt ansehen“ trägt das Werk dorthin.
(function () {
    "use strict";
    const frage = new URLSearchParams(location.search);
    // die Zahlen von foundry-core je Ruf aus seinem Namensraum (`__terrainCore`, giesserei1 9.12.): nach einem heißen Tausch des Kerns
    // liest das Labor im nächsten Ruf die neue Fassung, nie den nackten Namen
    const kern = () => globalThis.__terrainCore;
    const L = () => kern().PORTAL_RENDER_CONFIG.lod;
    let ZEILEN = PARAMS_BY_KIND; // die Zeilen des Vertrags je Art (der Tausch des Kerns bindet sie neu, `tausch` unten)
    // DER STAND DES LABORS: das Rezept, die Saat, die Stufe; W trägt die Werte jeder Zeile der gewählten Art (in place, die Sitzung
    // und die Regler lesen DASSELBE Objekt), BASIS die Ableitung des Rezepts in dieser Saat (der Rückweg ↺ und der Maßstab der Prägung)
    let art = "eiche",
        saat = 1,
        stufe = null;
    const W = {};
    let BASIS = {};
    const artDes = (id) => kern().PHYTO_PRESETS[id].kind;
    // die Stufen, die die Bühne als Gestalt zeigt (die Karten-Stufe zeichnet die Welt aus ihrem Atlas, nie der Faden)
    const stufenDer = (k) => (L().kindStages[k] || [0]).filter((s) => !((L().budget[k] || {})[s] || {}).karte);
    // DIE ABLEITUNG DES REZEPTS (foundry-core deriveParamsPlant, der Dial-Kontext des Rezepts wie in buildInstance): die Werte der
    // Zeilen, bevor die Hand sie zieht — ein Feld, das die Ableitung nicht setzt, steht auf seiner Vorgabe
    function basisDer(id, s) {
        const pre = kern().PHYTO_PRESETS[id];
        const zeilen = ZEILEN[pre.kind] || [];
        const [sD, sR, sS] = [__dials, RNG, SEED];
        __dials = pre.s || null;
        RNG = mulberry32(Math.floor(s) >>> 0);
        SEED = s;
        let P = {};
        try {
            // der Fels leitet wie die Pflanze ab (huelle10: seine sechs Zeilen sind die Achsen von `deriveParamsRock`, dieselbe Saat)
            P = pre.panel === "rock" ? deriveParamsRock(pre) : deriveParamsPlant(pre);
        } finally {
            [__dials, RNG, SEED] = [sD, sR, sS];
        }
        const b = {};
        for (const z of zeilen) b[z.id] = typeof P[z.id] === "number" ? Math.min(z.max, Math.max(z.min, P[z.id])) : z.def;
        return b;
    }
    // DIE PRÄGUNG: jede Zeile, die die Hand von der Ableitung wegzog (die Welt klemmt sie im Prüfer der Übergabe)
    function praegung() {
        const ov = {};
        for (const z of ZEILEN[artDes(art)] || []) if (Math.abs(W[z.id] - BASIS[z.id]) > z.step / 2) ov[z.id] = W[z.id];
        return Object.keys(ov).length ? ov : null;
    }
    let STUDIO = null,
        sitz = null,
        kostenLeiste = null,
        kostenArt = null,
        reglerArt = null;
    // DER BAU: die Bühne baut das Werk neu (`S.bau`); die Kosten misst `nachBau`, wenn es steht — derselbe Stand, den das Bild zeigt
    const bauen = () => bereit && STUDIO.bau();
    let bereit = false;
    // DIE ART WECHSELT: Knopf, Regler der Zeilen ihrer Art (ein Satz der Erklärung, `S.satz`), die Stufen-Leiste
    function artSetzen(id, werte) {
        if (!kern().PHYTO_PRESETS[id]) throw new Error("Phytogenesis: kein Rezept des Kerns „" + id + "“");
        art = id;
        const k = artDes(id);
        document.querySelectorAll("#ui [data-p]").forEach((x) => x.classList.toggle("active", x.dataset.p === id));
        BASIS = basisDer(id, saat);
        for (const key of Object.keys(W)) delete W[key];
        Object.assign(W, BASIS, werte || {});
        const ort = document.getElementById("reglerArt");
        ort.textContent = "";
        const zeilen = ZEILEN[k] || [];
        const ohne = document.getElementById("artOhne");
        ohne.classList.toggle("hidden", zeilen.length > 0);
        ohne.textContent = zeilen.length ? "" : "die Art " + k + " trägt keine Zeile des Vertrags (PARAMS_BY_KIND) — das Rezept in seiner Saat";
        reglerArt = zeilen.length
            ? STUDIO.satz("art", { ort, zeilen, werte: W, sitzung: sitz, gruppen: true, ruheMs: 200, basis: () => BASIS, nachRuhe: bauen })
            : null;
        // die Stufen der Art in der Reihe der Hülle (huelle12 8.12., `stufeFach`: dieselbe Reihe wie Tier, Mensch und Haus)
        const st = stufenDer(k);
        if (stufe == null || !st.includes(stufe)) stufe = st[0];
        STUDIO.stufen.stufen(st, stufe);
    }
    // DIE KOSTEN JE STUFE: das Werk der Welt in jeder Stufe (der Faden der Bühne, `B.werk`: Gestalt UND Stoff, wie die Welt sie
    // zeichnet, abseits der Szene) gegen die Budget-Zeile der Art; die Karten-Stufe zählt als ihr Achsen-Quad
    // (2 Dreiecke, 1 Stoff).
    let kostenNr = 0;
    function kostenMessen() {
        const k = artDes(art);
        if (k !== kostenArt) {
            kostenArt = k;
            const ziel = document.getElementById("kosten");
            ziel.textContent = "";
            kostenLeiste = AnazhHuelle.kosten(ziel, {
                budget: L().budget[k],
                stufen: L().kindStages[k],
                renderer: () => STUDIO.buehne.renderer,
                titel: "KOSTEN JE STUFE · " + k,
                quelle: "gemessen am Werk der Welt je Stufe (der Faden der Bühne: build-asset → _foundryBuildGroup, Stoff der Welt; dieselbe Saat, die Prägung der Zeilen) gegen die Budget-Zeile PORTAL_RENDER_CONFIG.lod.budget." + k + "; die Karten-Stufe zählt als Achsen-Quad",
            });
        }
        const B = STUDIO.buehne,
            nr = ++kostenNr,
            ov = praegung();
        for (const s of L().kindStages[k]) {
            if ((L().budget[k][s] || {}).karte) kostenLeiste.messen(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial()), s, true);
            else
                B.werk({ preset: art, seed: saat, lod: s, ov }).then((g) => {
                    if (nr === kostenNr) kostenLeiste.messen(g, s);
                    B.werkFort(g);
                });
        }
    }
    // DIE SITZUNG DER HÜLLE: jede Tat (Regler-Zug, Rezept, Saat) ist EIN Rückgängig-Schritt über W samt Rezept und Saat
    sitz = AnazhHuelle.sitzung({
        werte: W,
        seed: saat,
        sperren: true,
        zustand: () => ({ art, saat }),
        zustandSetzen: (z) => {
            saat = z.saat;
            const w = Object.assign({}, W);
            artSetzen(z.art, w);
            sitz.seedSetzen(saat, true);
        },
        beiSeed: (n) => {
            sitz.schritt(() => {
                saat = n;
            });
            bauen();
        },
        anwenden: () => bauen(),
    });
    sitz.leiste(document.getElementById("sitzung"));
    // DIE STUNDE DER BÜHNE (das Fach UHR der Hülle): die Adresse nennt sie (`?uhr=`), sonst die Stunde, die die Bühne zuerst stellt
    let gerahmt = null;
    const UHR_W = { stunde: frage.has("uhr") && Number.isFinite(+frage.get("uhr")) ? +frage.get("uhr") * 24 : 12 };
    STUDIO = AnazhHuelle.studio({
        welt: "terrain",
        kern: kern().PHYTO_PRESETS,
        fov: 35,
        werk: () => ({ preset: art, seed: saat, ov: praegung() }),
        lod: () => stufe,
        stufe: { ort: document.getElementById("stufen"), stufen: [0], bei: (w) => ((stufe = w), bauen()) },
        uhr: {
            ort: document.getElementById("reglerZeit"),
            werte: UHR_W,
            law: "die Stunde der Sonne der Welt über der Bühne (welt-licht, die Bahn der Heimat)",
            bei: (h) => STUDIO.buehne.uhr(Math.min(1, Math.max(0, h / 24))),
        },
        nachBau: () => {
            const ld = document.getElementById("loading");
            if (ld) ld.style.display = "none";
            // EIN NEUES REZEPT STEHT IM RAHMEN (huelle9 8.12.): die Bühne rahmt nur das erste Werk (`S.rahmen`) — der Findling von 1,6 m
            // stand nach der Eiche von 21 m als Punkt im Bild; ein Zug am Regler oder eine neue Saat behält die Kamera
            if (gerahmt !== art) {
                gerahmt = art;
                STUDIO.rahmen();
            }
            subject = STUDIO.wurzel; // eslint-disable-line no-undef
            kostenMessen();
        },
    });
    // die drei Namen der Bühne für die Leser der Seite (die Albedo-Tafel, scripts/lib/albedo-tafel.cjs STUDIOS.terrain): die Szene als
    // Name der Seite, Renderer und Werk in den Wirts-Handles des Kerns (foundry-bruecke `let renderer, subject`; buildInstance stellt
    // `subject` nach jedem Guss zurück)
    Object.defineProperty(window, "scene", { get: () => STUDIO.szene });
    // die Bühne des Jahreslaufs (worlds/terrain/tal.js, einbauer4 13.12.) zeichnet auf dem Renderer DIESES Studios und hält seinen Takt an
    window.STUDIO = STUDIO;
    renderer = STUDIO.buehne.renderer; // eslint-disable-line no-undef
    artSetzen(art);
    STUDIO.steht.then(() => {
        bereit = true;
        if (!frage.has("uhr")) STUDIO.uhr.setzen(STUDIO.buehne.stunden().frueh * 24);
    });
    // DER WÜRFEL — EINE Tat: ein neuer Same zieht das Rezept, jede freie Zeile (zwischen ihrem Rand) und die Saat aus EINEM Strom
    function wuerfeln() {
        sitz.schritt(() => {
            const neu = (Date.now() ^ ((Math.random() * 4294967296) >>> 0)) >>> 0 || 1;
            const r = AnazhHuelle.zufall(neu);
            const ids = [...document.querySelectorAll("#ui [data-p]")].map((b) => b.dataset.p).filter((id) => kern().PHYTO_PRESETS[id]);
            saat = neu;
            artSetzen(ids[Math.floor(r() * ids.length)]);
            const w = {};
            for (const z of ZEILEN[artDes(art)] || []) if (!sitz.gesperrt(z.id)) w[z.id] = +(z.min + Math.round((r() * (z.max - z.min)) / z.step) * z.step).toFixed(6);
            if (reglerArt) reglerArt.setzen(w, true);
            sitz.seedSetzen(neu, true);
        });
        bauen();
    }
    document.querySelectorAll("#ui [data-p]").forEach((b) =>
        b.addEventListener("click", () => {
            sitz.schritt(() => artSetzen(b.dataset.p));
            bauen();
        })
    );
    document.querySelectorAll("#ui [data-x]").forEach((b) =>
        b.addEventListener("click", () => {
            if (b.dataset.x === "dice") return wuerfeln();
            sitz.schritt(() => {
                saat = Math.floor(Math.random() * 1e6);
                sitz.seedSetzen(saat, true);
            });
            bauen();
        })
    );

    // DIE PORTAL-BRÜCKE (W12, die EINE der Hülle): die Wörter gehen in die echten Knöpfe; „tag" und „nacht" stellen die Stunde der
    // Bühne, die Wetter-Wörter ihr Wetter, die Jahreszeiten ihr Jahr. Das Werk der Übergabe ist das Werk der Bühne, sobald seine Art
    // Zeilen des Vertrags trägt (sonst nimmt die Welt keins).
    const JAHR_MITTE = { fruehling: 0.125, sommer: 0.375, herbst: 0.625, winter: 0.875 }; // die Mitte je Jahreszeit (stamm `_seasonName`)
    const B = AnazhHuelle.bruecke({
        welt: "terrain",
        // DAS ZIEL-BILD (D8): die Hülle rendert diese Welt als Panorama aus dem Blick ihrer Kamera — die Tor-Membran der Heimat zeigt es
        panorama: () => STUDIO.steht.then(() => ({ THREE: THREE, renderer: STUDIO.buehne.renderer, scene: STUDIO.szene, kamera: STUDIO.kamera })),
        manifest: true,
        wort: (op) => {
            const knopf = document.querySelector('#ui [data-p="' + op + '"]');
            if (knopf && kern().PHYTO_PRESETS[op]) {
                knopf.click();
                B.ereignis("Im Morphologie-Labor wuchs: " + op + ".");
            } else if (op === "tag" || op === "nacht") {
                STUDIO.uhr.setzen(op === "tag" ? 11 : 23);
                STUDIO.buehne.uhr(STUDIO.uhr.stand() / 24);
                B.ereignis(op === "tag" ? "Die Sonne stieg über das Labor." : "Die Nacht legte sich über das Labor.");
            } else if (op === "neu") {
                document.querySelector('#ui [data-x="seed"]').click();
                B.ereignis("Eine neue Saat keimte im Morphologie-Labor.");
            } else if (JAHR_MITTE[op] != null) {
                // DAS WETTER UND DAS JAHR SIND FÄCHER DER BÜHNE (huelle9 8.12.): die vier Jahreszeiten stellen die Phase des Jahrs
                // (`buehne.jahr`), jedes andere Wort ist eine Zeile des Wetters der Welt (klar · bewoelkt · nebel · regen · sturm,
                // stamm `WETTER_ZEILE`; ein fremdes Wort bricht dort laut) — bis huelle8 das WX-Spiel und die SAISON des r128-Labors
                STUDIO.buehne.jahr(JAHR_MITTE[op]).then(() => STUDIO.wecke());
                B.ereignis("Das Labor steht im " + op + ".");
            } else {
                STUDIO.buehne.wetter(op).then(() => STUDIO.wecke());
                B.ereignis("Über dem Labor: " + op + ".");
            }
        },
        enter: (avatar) => {
            const name = typeof avatar.name === "string" && avatar.name ? avatar.name : "Reisender";
            const el = document.getElementById("avatar-name");
            // W13 V2 — der Vibe-Pass trägt die Identität des Reisenden mit
            if (el) el.textContent = avatar.fingerprint ? name + " · " + avatar.fingerprint : name;
        },
        werk: () => {
            const k = artDes(art);
            return ZEILEN[k] ? { kind: k, preset: art, seed: saat, ov: praegung() || {} } : null;
        },
        wurzel: () => STUDIO.wurzel,
        // DER TAUSCH (huelle `tausch`, giesserei1 9.12.): ein neues foundry-core steht im Namensraum, die Bühne trägt es (`B.tausch`) —
        // das Labor liest Tafel und Wahrnehmung je Ruf (`kern()`), bindet die Zeilen des Vertrags neu, leitet das Rezept in seiner Saat
        // neu ab (die Prägung der Hand bleibt) und baut sein Werk; Bühne, Kamera, Art, Saat und Stufe bleiben, die Seite lädt nicht
        tausch: () => {
            const ov = praegung();
            ZEILEN = PARAMS_BY_KIND;
            artSetzen(art, ov || {});
            return STUDIO.bau();
        },
    });
})();
