// worlds/bild — DAS STUDIO DES BILDS (takt 32, 7.12.; Denkweise Satz 3: „das Studio prüft das WERK, die Welt prüft das BILD“ ·
// Betrieb Regel 2: „ein riskanter Vorversuch läuft zuerst im Studio, nie an der geteilten Welt“).
// Die Bühne zeichnet mit dem Renderer der Welt (jede Bühne der Hülle steht auf Gerät und Kette der Welt, `_rendererDerWelt`): die Diät je Programm, DIE
// ANSICHT (bild-diaet 15), der EINE Knoten je Quelle, die Schatten-Diät, die Erst-Zeichnung. Auf ihr steht EIN Haus der Welt und ein
// Kreis von Leibern aus dem Ofen der Welt — Stoffe, Klone, Schatten-Stoff und Bündel wie am Markt, in einer Seite statt 7,8 GB.
// Sie zeichnet JEDES Bild (die Welt tut es auch): die Bild-Werte (Zeit, Wind, Bewegung) wechseln je Bild, ihre Kosten sind die Klasse.
// Der Stand oben links und `window.__bild.stand()` (die Zeile der Werkbank, `--mass`): geteilte Ladungen je Bild, Glieder der
// Ansicht, Abschnitte je Bild, die Helligkeit des Bilds wird nicht hier gelesen — das Bild der Werkbank zeigt sie.
// Ein heißer Tausch dieser Seite baut KEINE zweite Bühne: `AnazhHuelle.studio` nimmt die neue Erklärung an seinem Platz (huelle
// `studioJe`), der Stand nennt die Leinwände der Seite (EINE, wie oft sie auch tauscht). Band: Epic 2024, Unreal Live Coding
// Reinstancing — die alte Instanz wird abgebaut, jeder Verweis zeigt auf die neue. Das neue Werk zeichnet sein erstes Bild selbst
// (huelle `S.bau` → `B.bild`), auch im verdeckten Reiter der Werkstatt, der keinen rAF gibt (WHATWG: „update the rendering“ nur für sichtbare Dokumente).
"use strict";
(function () {
    const LEIBER = 10; // zehn Leiber im Kreis um das Haus: zehn Programme der Haut, jedes mit Bewegung und Wind
    const RING = 9; // m vom Anker des Hauses
    const app = document.getElementById("app");
    const standEl = document.getElementById("stand");
    // das erste Rezept einer Art im Buch der Welt (`_foundry.recipes`: preset → { kind, … })
    const rezeptDer = (wirt, art) => {
        const R = wirt._foundry.recipes;
        return Object.keys(R).find((k) => R[k] && R[k].kind === art) || null;
    };
    const stand = { bilder: 0, ladungen: 0, abschnitte: 0, jeBild: 0, abschnitteJeBild: 0, glieder: 0, leiber: 0, marktGlieder: 0, fehler: null }; // prettier-ignore
    let neben = null;
    // die Leiber im Kreis — einmal je Seite (ein neuer Bau des Hauses an einer anderen Stufe baut sie nicht neu)
    const nebenWerke = (g, S) => {
        if (neben) return;
        const B = S.buehne;
        neben = B.engine().then(async (wirt) => {
            // DAS HAUS ZUERST (studio10 7.12.): die Leiber und der Markt kommen nach dem Vorbau des Hauses — bis hier kamen sie
            // währenddessen aus dem Faden, jeder neue weckte einen weiteren Vorbau der ganzen Szene, und das Werk stand erst, als
            // der letzte stand (Nerv `B.kalt`: Werk 2,2 s, bereit 32,7 s nach dem Ruf der Bühne)
            await B.werkSteht(S.kamera);
            const leib = rezeptDer(wirt, "koerper");
            if (!leib) throw new Error("DAS BILD: das Buch der Welt trägt keinen Leib (Art koerper)");
            // die Werke kommen zugleich aus dem Faden und treten in EINEM Zug auf die Bühne: EIN Vorbau für alle Leiber, einer für
            // den Markt (bis hier trat jeder einzeln auf, jeder weckte einen Vorbau der ganzen Szene)
            const leiber = await Promise.all(Array.from({ length: LEIBER }, (_, i) => B.werk({ preset: leib, seed: i + 1, lod: 0 })));
            leiber.forEach((w, i) => {
                const a = (i / LEIBER) * Math.PI * 2;
                w.position.set(Math.cos(a) * RING, 0, Math.sin(a) * RING);
                w.rotation.y = -a + Math.PI / 2;
                S.teller.add(w);
                stand.leiber++;
            });
            await marktBuendel(wirt, S);
            S.wecke();
        });
        neben.catch((e) => (stand.fehler = String((e && e.message) || e)));
    };
    // DAS BÜNDEL DES MARKTS (takt 34, 7.12.; Koordinator: „ein Bündel mit Leibern in die Bühne, in der Größenordnung der Welt“): die
    // Welt zeichnet ihre Bauten in Bündeln je Region (siedlung-bauten `_buendelTraegt`: EINE BundleGroup je Streu-/Platzier-Region,
    // einmal aufgenommen, dann abgespielt) — hier EIN Bündel aus dem Buch der Welt: Häuser, Ausstattung, Bäume und Wagen je eigener
    // Rezepte (viele Programme), zweimal gestellt (jeder Klon ein Render-Objekt wie am Markt). An ihm läuft, was die Bühne bis hier
    // nie trug: ein Bündel nimmt nach dem Umbau eines seiner Programme neu auf (bild-diaet 17), statt die alte Aufnahme abzuspielen
    const MARKT = Object.freeze({ haus: 6, ausstattung: 12, tree: 4, vehicle: 3, ringM: 24, kloneM: 9 });
    const marktBuendel = async (wirt, S) => {
        const T = window.THREE;
        const R = wirt._foundry.recipes;
        const bg = new T.BundleGroup();
        bg.name = "markt";
        const namen = ["haus", "ausstattung", "tree", "vehicle"].flatMap((art) => Object.keys(R).filter((k) => R[k] && R[k].kind === art).slice(0, MARKT[art])); // prettier-ignore
        const werke = await Promise.all(namen.map((preset) => S.buehne.werk({ preset, seed: 7, lod: 0 })));
        werke.forEach((w, i) => {
            const a = (i / werke.length) * Math.PI * 2;
            for (let k = 0; k < 2; k++) {
                const x = k === 0 ? w : w.clone();
                const r = MARKT.ringM + k * MARKT.kloneM;
                x.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
                x.rotation.y = -a;
                bg.add(x);
            }
        });
        let glieder = 0;
        bg.traverse((o) => (glieder += o.isMesh ? 1 : 0));
        stand.marktGlieder = glieder;
        S.teller.add(bg);
        bg.needsUpdate = true;
    };
    // der Zähler je Bild: die geteilten Gruppen, die luden (bild-diaet `_diaetGruppeLaden`), und die Abschnitte der Ansicht
    let vor = null;
    const zaehlen = () => {
        const A = typeof AnazhRealm === "function" ? AnazhRealm._ansicht : null; // eslint-disable-line no-undef
        if (!A) return;
        const jetzt = { l: A.ladungen | 0, a: A.abschnitte | 0 };
        if (vor) {
            stand.bilder++;
            stand.jeBild = jetzt.l - vor.l;
            stand.abschnitteJeBild = jetzt.a - vor.a;
            stand.ladungen += stand.jeBild;
            stand.abschnitte += stand.abschnitteJeBild;
        }
        vor = jetzt;
        stand.glieder = A.glieder.length;
        if (stand.bilder % 120 === 1) fahrt().catch((e) => (stand.fehler = String((e && e.message) || e)));
        if (stand.bilder % 15 === 0)
            standEl.textContent =
                `DAS BILD · Renderer der Welt\ngeteilte Ladungen je Bild ${stand.jeBild} · Abschnitte ${stand.abschnitteJeBild}\n` +
                `Leinwände ${document.querySelectorAll("canvas").length} · Glieder der Ansicht ${stand.glieder} · Leiber ${stand.leiber} · Bündel des Markts ${stand.marktGlieder} Glieder${stand.fehler ? "\nFEHLER " + stand.fehler : ""}${stand.fahrt ? "\n" + stand.fahrt : ""}`;
    };
    const STUDIO = AnazhHuelle.studio({
        welt: "bild",
        ziel: app,
        fov: 40,
        // die Bühne nennt der Ansicht ihren Wirt (bild-diaet `_ansichtWirt`: die Welt-Werte seiner Sätze, die Fassung (16))
        werk: (wirt) => ((AnazhRealm._ansicht.wirt = wirt), { preset: rezeptDer(wirt, "haus"), seed: 1 }), // eslint-disable-line no-undef
        nachBau: nebenWerke,
        // jedes Bild zeichnet (wach), und jedes gezeichnete zählt
        takt: () => (zaehlen(), true),
    });
    // DIE FAHRT DER UHR (licht1 8.12.): die Belichtung als reine Funktion der Uhr (welt-licht `belichtungFahrt` über
    // `belichtungDerStunde`) unter Himmel, Tafel, Anker, Glocke und Leuchten DIESER Bühne — 24 Stunden in EINEM Ruf, ohne ein Bild zu
    // zeichnen, je Stunde EV der Kamera neben dem EV, das dasselbe Gesetz an der gemessenen REF stellt (spec/farbe/tag-ref.json, USNO
    // Circular 171). Die Zeile des Stands und `--mass` lesen sie: max |Δ| (Soll ≤ 0,3 EV, erleben.bild.himmel S2) und der Gang je Stunde
    let ref = null;
    const fahrt = async (n = 24) => {
        const W = STUDIO.buehne && STUDIO.buehne.welt;
        if (!W || !W.tafeln || !W.tafeln.tafel || !(W.tafeln.belichtung > 0)) return null;
        ref = ref || (await (await fetch("spec/farbe/tag-ref.json")).json());
        // UNTER DER BEDINGUNG DER REF (USNO: klare Luft, der Vollmond der Sonne gegenüber — die Bahn der Bühne, `BUEHNE_BAHN`) und das
        // Licht des Wetters DIESER Bühne (ihre Tafel gilt seinem Medium); ohne Leuchten und Glocke — die REF misst den Himmel allein
        const L = window.__weltLicht;
        const o = { himmel: { bahn: L.BUEHNE_BAHN, licht: W.licht }, tafel: W.tafeln.tafel, anker: W.tafeln.belichtung };
        const F = L.belichtungFahrt(o, ref, n);
        F.wetter = W.licht.wetter || "klar";
        const f = (x, d = 2) => (x >= 0 ? "+" : "") + x.toFixed(d);
        stand.fahrt = `FAHRT DER UHR ${n} h (Wetter ${F.wetter}, Vollmond gegenüber wie die REF) · max |Δ| an ${F.punkte.length} Messpunkten der REF ${F.maxAbw.toFixed(2)} EV (≤ 0,3), an den Stunden ${F.maxStunde.toFixed(2)} · Gang ${F.maxGang.toFixed(2)} EV/h · Sprung je Uhrschritt (${(F.sprung.schritt * 86400).toFixed(0)} s) ${F.sprung.ev.toFixed(3)} EV um ${(F.sprung.uhr * 24).toFixed(2)} h (≤ 0,1; ${F.sprung.auswertungen} Auswertungen)\n` + F.zeilen.map((z) => `${String(Math.round(z[0] * 24)).padStart(2, "0")}h ${z[1].toFixed(0).padStart(3)}° ${f(z[6], 1)}`).join(" · ").replace(/((?:[^·]+·){6})/g, "$1\n"); // prettier-ignore
        // die letzte Fahrt für die Werkbank (`studio bild reihe --fahrt uhr=0>1:24 --mass`): die Zeile der Stunde, die die Bühne zeigt
        window.__bild.letzte = F;
        return F;
    };
    window.__bild = {
        studio: STUDIO,
        fahrt,
        // die Zeile der Werkbank: das Mittel über die Bilder seit dem letzten Ruf
        stand: () => {
            const o = Object.assign({}, stand);
            // die Leinwände der Seite: EINE Bühne je Studio, wie oft die Seite auch tauscht (huelle `studioJe`, Fund 233b56b7c0)
            o.leinwaende = document.querySelectorAll("canvas").length;
            o.mittelJeBild = stand.bilder ? +(stand.ladungen / stand.bilder).toFixed(1) : 0;
            [stand.bilder, stand.ladungen, stand.abschnitte] = [0, 0, 0];
            return o;
        },
    };
    // DER NEUE BAU NACH DEM TAUSCH (die zweite Bau-Reihenfolge): nach einem Tausch des Stamms baut die Bühne ein Programm, das das
    // neue Gesetz zum ersten Mal sieht — ein Leib mehr aus dem Ofen (neue Saat) und eine Kugel, deren Farbe die Bild-Werte der Welt
    // liest (die Zeit der Bühne, der Wind, wenn er steht). So trägt ein Tausch dieselbe Lage wie an der Meister-Welt: stehende
    // Programme mit dem alten Gesetz, neue mit dem neuen, in EINEM Bild
    let nachTausch = 0;
    const neuerBau = async () => {
        const B = STUDIO.buehne;
        const wirt = await B.engine();
        const T = window.THREE,
            L = T.TSL;
        nachTausch++;
        const wind = wirt.state.windUniforms ? Object.values(wirt.state.windUniforms).find((u) => u && u.isUniformNode && u.nodeType === "float") : null; // prettier-ignore
        const welle = L.sin(L.time.mul(1.7).add(nachTausch)).mul(0.5).add(0.5);
        const stoff = new T.MeshStandardNodeMaterial({ roughness: 0.6 });
        stoff.colorNode = L.vec3(welle, wind ? L.fract(wind) : L.float(0.4), L.float(0.8).sub(welle.mul(0.5)));
        const kugel = new T.Mesh(new T.SphereGeometry(0.8, 24, 16), stoff);
        kugel.position.set(RING * 0.6, 0.8 + nachTausch * 0.2, -RING * 0.6);
        kugel.castShadow = true;
        STUDIO.teller.add(kugel);
        const leib = rezeptDer(wirt, "koerper");
        const w = await B.werk({ preset: leib, seed: 100 + nachTausch, lod: 0 });
        w.position.set(-RING * 0.5, 0, RING * 0.5 + nachTausch);
        STUDIO.teller.add(w);
        stand.leiber++;
        STUDIO.wecke();
    };
    AnazhHuelle.bruecke({
        welt: "bild",
        label: "Das Bild",
        dsl: [],
        wort: () => {},
        tausch: () => neuerBau(),
        panorama: () => ({ THREE: window.THREE, renderer: STUDIO.buehne.renderer, scene: STUDIO.szene, kamera: STUDIO.kamera }),
    });
})();
