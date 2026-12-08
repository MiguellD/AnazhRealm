/* worlds/huelle/uebersicht.js — DIE EINE ÜBERSICHT DER STUDIOS (w28-studio-seiten).
 *
 * EINE Seite, EINE Liste, EINE Bühne: jede Kachel zeigt das Werk ihres Studios LEBEND — gebaut vom Foundry-Faden der Welt,
 * gezeichnet im Stoff der Welt unter ihrem Licht (AnazhHuelle.buehne `werk`), nie ein gebackenes Bild. Die Liste kommt aus dem,
 * was ist (AnazhHuelle.studios: der Export der Tor-Ziele nennt die Seiten, das Kern-Manifest die Kerne, das Buch der Welt
 * Studio, Arten und Rezepte); das Werk einer Kachel ist das reisende Werk ihrer Arten (das zuletzt gereichte der Sitzung, im
 * Tor die Prägung der Welt), sonst das erste Rezept ihrer ersten Art im Buch. Je Kachel die Zahlen: Dreiecke gegen das Budget
 * der Stufe (das Buch), der Neubau (ms, hier gemessen). Die Bild-Differenz Studio ↔ Welt (studios.K4) misst die Station der
 * Punkte-Maschine am Stand eines SHA; die Seite trägt keine Kopie ihrer Zahl — sie nennt K4 ungemessen am Stand ihrer Version.
 *
 * EIN Renderer, EINE Leinwand hinter den Kacheln: je Kachel ein Ausschnitt (Viewport + Schere) mit eigener Kamera; gezeichnet
 * wird nur, wenn sich etwas ändert (ein Werk steht, die Uhr der Bühne, Nackt, Größe, Rollen) — die Übersicht kostet im Stand nichts.
 */
(async function () {
    "use strict";
    const H = AnazhHuelle;
    const T = await H.weltThree();
    const liste = document.getElementById("kacheln");
    const meldung = document.getElementById("meldung");
    const el = (tag, klasse, text) => Object.assign(document.createElement(tag), { className: klasse || "", textContent: text == null ? "" : text });
    const zahl = (n) => Math.round(n).toLocaleString("de-DE");
    const szene = new T.Scene();
    const B = H.buehne({ szene, uhr: new URLSearchParams(location.search).get("uhr") || "frueh" });
    const R = B.renderer;
    R.domElement.className = "u-leinwand";
    R.domElement.style.visibility = "hidden"; // die Bühne zeichnet je Kachel; gezeigt wird die Leinwand der Kachel
    const kacheln = [];
    const teller = new T.Group();
    szene.add(teller);
    let [schmutz, malt] = [true, false];
    const wecke = () => (schmutz = true);
    H.kopf({ studio: null, buehne: B, beiWechsel: wecke });
    // ── DAS BILD: je Kachel ihr Ausschnitt der EINEN Leinwand ──
    const groesse = () => {
        R.setSize(innerWidth, innerHeight);
        wecke();
    };
    addEventListener("resize", groesse);
    addEventListener("scroll", wecke, { passive: true });
    const takt = () => (requestAnimationFrame(takt), male());
    // im Tor der Welt: das enter bringt die Prägungen (das reisende Werk je Rezept) — die Kacheln bauen danach neu
    // DER TAUSCH (studio 6, 6.12., huelle `tausch`): jedes Werk der Übersicht baut die Bühne, deren Faden das neue Buch schon trägt
    // (`B.tausch`) — die Seite liest das Buch neu (Budget, Art) und baut jede Kachel neu, Kachel für Kachel; sie lädt nicht
    let buch = null;
    H.bruecke({
        welt: "studios",
        label: "Studios — die Übersicht",
        enter: () => kacheln.forEach((k) => k.bauen()),
        tausch: async () => {
            buch = await B.buch();
            for (const k of kacheln) await k.bauen();
        },
    });
    try {
        await B.steht;
        B.dicht();
        let studios;
        [studios, buch] = await Promise.all([H.studios(B), B.buch()]);
        // der Stand der Seite (ihr ?v=): K4 steht hier ungemessen — die Zahl lebt an der Station, nie als Kopie in der Seite
        const stand = ((document.querySelector('script[src*="uebersicht.js"]') || {}).src || "").split("?v=")[1] || "ohne Version";
        // der Teller der Übersicht dreht jedes Werk ins Streiflicht wie das Studio (die Schauseite 40° aus der Sonne)
        const s = B.welt.richtung;
        teller.rotation.y = Math.atan2(s.x, s.z) + (40 * Math.PI) / 180;
        for (const st of studios) {
            const a = el("a", "u-kachel" + (st.kern ? "" : " u-neben"));
            a.href = st.url;
            const bild = el("div", "u-bild");
            const art = Object.keys(st.arten)[0] || null;
            const [name, werkZeile, zahlen] = [el("div", "u-name", st.name || st.id), el("div", "u-werk", ""), el("div", "u-zahlen", "")];
            for (const x of st.kern ? [bild, name, werkZeile, zahlen] : [name, werkZeile]) a.appendChild(x);
            liste.appendChild(a);
            if (!st.kern) {
                werkZeile.textContent = st.ohne ? "ohne Bild: " + st.ohne : "Nebenwelt (kein Gesetzbuch der Foundry)";
                continue;
            }
            const k = { st, a, bild, g: null, stand: null, kam: new T.PerspectiveCamera(35, 1.6, 0.05, 600), nr: 0, ms: null };
            const k4Text = "K4 ungemessen am Stand " + stand;
            a.title = "studios.K4 Bild-Differenz Studio ↔ Welt: die Station misst sie am SHA, diese Seite trägt keine Zahl";
            k.bauen = async () => {
                const nr = ++k.nr;
                const w = H.reiseFuer(st.arten, st.rezepte) || { kind: art, preset: (st.rezepte[art] || [])[0], seed: buch.art[art] && buch.art[art].werk ? 0 : 1, ov: null };
                werkZeile.textContent = (st.arten[w.kind] || w.kind) + " · " + w.preset + " …";
                const t0 = performance.now();
                try {
                    const g = await B.werk({ preset: w.preset, seed: w.seed, lod: 0, ov: w.ov });
                    if (nr !== k.nr) return B.werkFort(g);
                    B.werkFort(k.g);
                    g.visible = false;
                    teller.add(g);
                    [k.g, k.ms] = [g, performance.now() - t0];
                    const zeile = ((buch.budget[g.userData.werk.art] || {})[0] || {}).tris || 0;
                    // der Stein außer der Zeile (E8.1): `werk.frei`, der Bericht des Ausgangs — gezeigt wird alles, geurteilt ohne ihn
                    const ueber = zeile > 0 && g.userData.werk.tris - (g.userData.werk.frei || 0) > zeile;
                    werkZeile.textContent = (st.arten[w.kind] || w.kind) + " · " + w.preset + (H.reiseFuer(st.arten, st.rezepte) ? " · das reisende Werk" : "");
                    zahlen.textContent = "△ " + zahl(g.userData.werk.tris) + (zeile ? " / " + zahl(zeile) : "") + (g.userData.werk.frei > 0 ? " (Stein frei " + zahl(g.userData.werk.frei) + ")" : "") + " · Neubau " + zahl(k.ms) + " ms" + (k4Text ? " · " + k4Text : "");
                    zahlen.classList.toggle("fail", ueber);
                } catch (e) {
                    // eine Art ohne Gestalt (der Klang: eine Prägung ohne Körper) oder ein gebrochener Bau steht beim Namen
                    werkZeile.textContent = (st.arten[w.kind] || w.kind) + " · " + w.preset + " — kein Bild";
                    zahlen.textContent = String((e && e.message) || e).replace(/^DIE BÜHNE: /, "");
                    a.classList.add("u-ohne-bild");
                }
                wecke();
            };
            kacheln.push(k);
        }
        meldung.textContent = "";
        await matrixBauen(studios);
        // die Werke nacheinander (EIN Faden): die Übersicht füllt sich Kachel für Kachel
        groesse();
        takt();
        for (const k of kacheln) await k.bauen();
    } catch (e) {
        meldung.textContent = "Die Übersicht steht nicht: " + ((e && e.message) || e);
        throw e;
    }
    // ── DIE MATRIX STUDIO × FACH (huelle2 7.12., das Gesetz „ein Studio ist eine ERKLÄRUNG“): je Studio der Liste (`H.studios`) seine
    // eigenen Skripte (die Quellen neben seiner Seite, nie die Kerne und die Hülle) gelesen wie sie sind (`H.erklaerungLesen`): je Fach
    // der Erklärung „Hülle“ (die Erklärung nennt es), „eigen“ (die Seite trägt eine eigene Kopie), „direkt“ (ein Werkzeug der Hülle
    // ohne Erklärung) oder leer; rechts die eigenen Zeilen (Eigenbau neben der Hülle), unten je Fach seine Leser — ein Fach mit einem
    // Leser ist noch eine Einzelkopie.
    async function matrixBauen(studios) {
        const tafel = el("table", "u-matrix");
        const kopfZeile = el("tr");
        kopfZeile.appendChild(el("th", "", "Studio"));
        for (const f of H.FAECHER) kopfZeile.appendChild(el("th", "", f.lab));
        kopfZeile.appendChild(el("th", "", "Zeilen eigen"));
        tafel.appendChild(kopfZeile);
        const leser = {};
        const lesungen = {};
        let [auf, eigenbau, direkt] = [0, 0, 0];
        for (const st of studios) {
            const html = await fetch(st.url).then((a) => (a.ok ? a.text() : Promise.reject(new Error(st.seite + " antwortet " + a.status))));
            const ort = st.url.slice(0, st.url.lastIndexOf("/") + 1);
            const eigene = [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1].split("?")[0]).filter((s) => !/^(\.\.\/|https?:|\/)/.test(s));
            const texte = await Promise.all(eigene.map((s) => fetch(ort + s).then((a) => (a.ok ? a.text() : Promise.reject(new Error(s + " antwortet " + a.status))))));
            const lesung = (lesungen[st.id] = H.erklaerungLesen(texte.concat(html).join("\n")));
            const zeilen = texte.reduce((n, t) => n + t.split("\n").length, 0);
            const z = el("tr");
            z.appendChild(el("td", "u-m-name", st.id));
            for (const f of H.FAECHER) {
                const s = lesung.stand[f.id];
                const n = lesung.direkt[f.id] || 0;
                // ein Fach der Zeile ohne Leser und ohne Grund ist ROT (es fehlt), mit Grund steht „ohne“, der Grund im Titel; eine Welt
                // ohne Erklärung (Sandkasten) erreicht die Zeile nicht (`H.tafel` → aussen)
                const fehltHier = !s && f.buehne && lesung.stand.studio === "huelle";
                const td = el("td", "u-m-" + (s === "ohne" ? "ohne" : fehltHier ? "eigen" : s || "leer"), s === "huelle" ? "Hülle" : s === "direkt" ? n + " direkt" : s === "ohne" ? "ohne" : fehltHier ? "fehlt" : s || "·"); // prettier-ignore
                if (s === "ohne") td.title = lesung.grund[f.id];
                z.appendChild(td);
                if (s === "huelle") (leser[f.id] = leser[f.id] || []).push(st.id);
                direkt += n;
            }
            z.appendChild(el("td", "u-m-zahl", zahl(zeilen)));
            tafel.appendChild(z);
            if (lesung.stand.studio === "huelle") auf++;
            eigenbau += zeilen;
        }
        const fuss = el("tr");
        fuss.appendChild(el("td", "u-m-name", "Leser"));
        for (const f of H.FAECHER) {
            const n = (leser[f.id] || []).length;
            const td = el("td", n >= 2 ? "u-m-huelle" : n === 1 ? "u-m-eigen" : "u-m-leer", String(n));
            td.title = (leser[f.id] || []).join(" · ") || "kein Leser";
            fuss.appendChild(td);
        }
        fuss.appendChild(el("td", "u-m-zahl", ""));
        tafel.appendChild(fuss);
        // DIE TAFEL DER HÜLLE (`H.tafel`): je Fach der Zeile, wer es trägt, wer mit Grund nicht und wer ohne Wort nicht (es fehlt)
        const T = H.tafel(lesungen);
        const zeileF = H.FAECHER.filter((f) => f.buehne);
        const fehlt = zeileF.reduce((n, f) => n + T[f.id].fehlt.length, 0);
        const ohne = zeileF.reduce((n, f) => n + Object.keys(T[f.id].ohne).length, 0);
        const titel = el("div", "u-m-titel", "MATRIX · STUDIO × FACH — auf studio() " + auf + " von " + studios.length + " · Fächer der Zeile (" + zeileF.map((f) => f.lab).join(" · ") + "): getragen " + zeileF.map((f) => T[f.id].traegt.length).join(" · ") + " von " + studios.length + ", mit Grund ohne " + ohne + ", fehlt " + fehlt + " · direkte Rufe an der Erklärung vorbei " + direkt + " · Eigenbau neben der Hülle " + zahl(eigenbau) + " Zeilen"); // prettier-ignore
        liste.parentNode.insertBefore(titel, liste);
        liste.parentNode.insertBefore(tafel, liste);
        const A = achsenBauen(studios, lesungen, T.achsen);
        window.__matrix = { auf, von: studios.length, eigenbau, leser, direkt, tafel: T, fehlt, ohne, achsen: A };
    }
    // ── DIE TAFEL ACHSE × STUDIO (huelle12 8.12., `H.tafel` → achsen): je Gesetz-Achse (`H.ACHSEN`) und Studio „Hülle“ (ein Fach der
    // Hülle trägt sie), „eigen“ (ein eigener Satz: ROT, sobald ein zweites Studio die Achse liest), „fehlt“ (gelesen ohne Regler) oder
    // leer; die Kopfzeile nennt den Kern jedes Studios, der Fuß je Achse die Leser — eine Achse ohne Leser steht undefiniert
    function achsenBauen(studios, lesungen, TA) {
        const ids = studios.map((s) => s.id).filter((id) => lesungen[id] && lesungen[id].stand.studio === "huelle");
        const tafel = el("table", "u-matrix");
        const kopfZeile = el("tr");
        kopfZeile.appendChild(el("th", "", "Achse"));
        for (const id of ids) {
            const th = el("th", "", id);
            th.title = "Kern: " + (lesungen[id].kern || "keiner an der Erklärung");
            kopfZeile.appendChild(th);
        }
        kopfZeile.appendChild(el("th", "", "Leser"));
        tafel.appendChild(kopfZeile);
        const kernZeile = el("tr");
        kernZeile.appendChild(el("td", "u-m-name", "Kern"));
        for (const id of ids) kernZeile.appendChild(el("td", "u-m-leer", (lesungen[id].kern || "·").replace(/Core$/, "")));
        kernZeile.appendChild(el("td", "u-m-zahl", ""));
        tafel.appendChild(kernZeile);
        let [zwillinge, fehlt, undef] = [0, 0, []];
        for (const a of H.ACHSEN) {
            const z = TA[a.id];
            const tr = el("tr");
            tr.appendChild(el("td", "u-m-name", a.lab));
            for (const id of ids) {
                const s = lesungen[id].achsen[a.id];
                const rot = (s === "eigen" && z.zwilling) || s === "liest";
                tr.appendChild(el("td", "u-m-" + (s === "huelle" ? "huelle" : rot ? "eigen" : s === "eigen" ? "ohne" : "leer"), s === "huelle" ? "Hülle" : s === "liest" ? "fehlt" : s || "·"));
            }
            const n = el("td", z.undefiniert ? "u-m-eigen" : z.zwilling || z.fehlt.length ? "u-m-eigen" : "u-m-zahl", z.undefiniert ? "undefiniert" : String(z.leser));
            tr.appendChild(n);
            tafel.appendChild(tr);
            if (z.zwilling) zwillinge++;
            fehlt += z.fehlt.length;
            if (z.undefiniert) undef.push(a.lab);
        }
        const titel = el("div", "u-m-titel", "TAFEL · ACHSE × STUDIO — Achsen " + H.ACHSEN.length + " · Zwillinge (≥ 2 Leser, ein eigener Satz) " + zwillinge + " · Leser ohne Regler " + fehlt + " · undefiniert " + (undef.join(" · ") || "keine")); // prettier-ignore
        liste.parentNode.insertBefore(titel, liste);
        liste.parentNode.insertBefore(tafel, liste);
        return { zwillinge, fehlt, undefiniert: undef, je: TA };
    }
    async function male() {
        if (malt || !schmutz || !B.welt) return;
        [malt, schmutz] = [true, false];
        // JE KACHEL EIN BILD DER KETTE DER WELT (huelle5 7.12.): die Bühne zeichnet durch die Post-Kette ihres Wirts (Belichtung,
        // Tonkurve, Adaption, `B.bild`) — die Kette zeichnet die ganze Leinwand, kein Ausschnitt (Scissor) hält sie. Die Kamera trägt das
        // Seitenverhältnis der Kachel, die Leinwand der Bühne geht ganz in die Leinwand der Kachel (die Streckung hebt sich auf)
        try {
            for (const k of kacheln) {
                const r = k.bild.getBoundingClientRect();
                if (!k.g || r.bottom <= 0 || r.top >= innerHeight || r.width < 8) continue;
                for (const x of kacheln) if (x.g) x.g.visible = x === k;
                k.stand = B.stelle(k.g);
                const { mitte, rad } = k.stand;
                const az = teller.rotation.y + (25 * Math.PI) / 180;
                k.kam.aspect = r.width / r.height;
                [k.kam.near, k.kam.far] = [Math.max(0.02, rad / 40), 80 * rad + 400];
                k.kam.updateProjectionMatrix();
                k.kam.position.set(Math.sin(az) * Math.cos(0.2), Math.sin(0.2), Math.cos(az) * Math.cos(0.2)).multiplyScalar((rad * 1.12) / Math.sin((k.kam.fov * Math.PI) / 360) / Math.min(1, k.kam.aspect)).add(mitte);
                k.kam.lookAt(mitte);
                k.kam.updateMatrixWorld(true);
                await B.werkSteht(k.kam);
                // das Licht liegt noch nicht oder ein Vorbau steht an: das nächste Bild
                if (!B.bild(k.kam)) {
                    schmutz = true;
                    continue;
                }
                const c = k.leinwand || (k.leinwand = k.bild.appendChild(el("canvas", "u-kachel-bild")));
                const [w, h] = [Math.round(r.width * devicePixelRatio), Math.round(r.height * devicePixelRatio)];
                if (c.width !== w || c.height !== h) [c.width, c.height] = [w, h];
                c.getContext("2d").drawImage(R.domElement, 0, 0, w, h); // im selben Zug wie das Bild: die Leinwand der GPU trägt es noch
            }
        } finally {
            malt = false;
        }
    }
    // die Linsen lesen den Stand der Übersicht (Kacheln mit Werk, das letzte Bild)
    window.__uebersicht = { kacheln, buehne: B, male: () => (wecke(), male()) };
})();
