"use strict";
// werkbank-studio-halter.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): studioHalter
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
let { Absage, BLICK_SCHWARZ, FAHRT_LIB, INHALT_SCHATTEN_PP, KALT_WEG, RB_LIB, STUDIO_BILDTAKT_MS, STUDIO_BOGEN_CODE, STUDIO_BOGEN_HOEHE, STUDIO_CODE, STUDIO_DAUMEN, STUDIO_INSTALL, STUDIO_LAST, STUDIO_NACH_VOR, sonneDerReferenz, sonneDerSeite, sichtDerBuehne, STUDIO_SONNE_DER_REFERENZ, STUDIO_HELLE_DER_REFERENZ, uhrWiderBild, STUDIO_LEER_SPANNE, STUDIO_POSE, STUDIO_REGLER, STUDIO_REIHE_AM_ORT, STUDIO_REISE, STUDIO_REITER, STUDIO_RUHE, STUDIO_RUHE_MS, STUDIO_SCHEIBE, STUDIO_SCHLUSS_MS, STUDIO_SICHT, STUDIO_STAND, STUDIO_STEHT, STUDIO_STILL_MS, STUDIO_TAKT_MS, STUDIO_TUER, STUDIO_UHR, STUDIO_WELT_MS, STUDIO_WELT_WARTE_MS, STUDIO_WIEDER_MS, STUDIO_WIEDER_TAKT_MS, SW_LIB, TAUSCH_NAHT, WACHE, WL, ablage, abnahmeBasis, abnahmeBuchen, abnahmePatch, ausDatei, autorName, browserAnschluss, fadenBuch, fehlerText, fs, gitDa, gitRuf, http, istWeltSeite, jsonAb, jsonLesen, kaltBuecher, ordnerFuer, path, pngHelle, root, seitenTeile, sleep, statikServer, stromKann, studioBildArt, studioCdpFehler, studioGastIst, studioGeaendert, studioGelesenNach, studioZugGanz, studioZugWeg, studioBruchKalt, studioLastZeile, studioMassZeile, studioOhneWerk, studioEingepasstOhneWerk, jahrDerReihe, stundeDerReihe, jahrInAdresse, studioSeiteDesWerks, STUDIO_SEITE_OHNE_WERK, studioMeister, studioPoseZeile, studioSeite, studioSichtGedaechtnis, studioTakt, studioWegZeile, studioWeltAkt, studioWeltPlan, studioWeltZeilen, studioZugZeile, topLevelBindungen, weltSteht, werkBlob, werkbankRuf, wurzelBuecher, zugReihe } = WERKBANK_NAMEN; // prettier-ignore

// (platz7 A150) DER WERT VON `--nach` IN DER ANTWORT: der Ausdruck (ein Versprechen wird erwartet) reist flach als Wert — Funktion,
// NaN, undefined, Kreis und Object3D beim Namen, je Ebene höchstens 64 Glieder; `roh` legt das Ergebnis für `STUDIO_LAST` ab
const studioNachJs = (code, name, roh) => `(async () => { const r = await (async () => { ${code}\n})(); ${roh ? "window.__studioNachRoh = r; " : ""}const da = new WeakSet(); const flach = (v, t) => { if (v === undefined) return "undefined"; if (typeof v === "function") return "[Funktion " + (v.name || "anonym") + "]"; if (typeof v === "number" && !isFinite(v)) return String(v); if (v === null || typeof v !== "object") return v; if (v.isObject3D) return { object3d: v.name || v.type, kinder: v.children.length }; if (da.has(v)) return "[Kreis]"; if (t > 5) return "[tief]"; da.add(v); if (Array.isArray(v) || ArrayBuffer.isView(v)) return Array.from(v).slice(0, 64).map((x) => flach(x, t + 1)); const w = {}; for (const k of Object.keys(v).slice(0, 64)) w[k] = flach(v[k], t + 1); return w; }; return r === undefined ? undefined : flach(r, 0); })()\n//# sourceURL=werkbank/studio/${name}-nach.js`; // prettier-ignore

// (in der Seite des Reiters) die Seite eines Entwurfs als Rahmen breit x hoch: laden, zwei Bilder stehen lassen, im dritten ihre
// Leinwände zusammensetzen (die markierten `canvas[data-az]`, sonst jede sichtbare) über dem Grund der Seite — das Bild liegt in
// `window.__studioGross` (der Halter liest es in Scheiben), die Antwort trägt seine Länge
const ENTWURF_RAHMEN_ZEICHNEN = String(async function (a, kachelGitter) {
    const alt = document.getElementById("az-entwurf");
    if (alt) alt.remove();
    const f = document.createElement("iframe");
    f.id = "az-entwurf";
    f.style.cssText = `position:fixed;left:0;top:0;width:${a.breit}px;height:${a.hoch}px;border:0;margin:0;padding:0;pointer-events:none;z-index:2147483647;visibility:visible`;
    const ende = Date.now() + a.frist;
    // (platz8 A159) `bis` begrenzt EIN Warten (der Auftrag am Gerät 2,5 s, der Bau 10 s): die Weigerung kommt mit ihren Zahlen, bevor die
    // Tür ihre 60 s schneidet (OMEN 16.12.: „binnen 60 s kam kein Bild von der Tür“, ohne eine Zahl des Halters)
    const warte = (p, was, bis = Infinity) => { const ms = Math.max(0, Math.min(bis, ende - Date.now())); return Promise.race([p, new Promise((_, nein) => setTimeout(() => nein(Object.assign(new Error(`${was} kam nicht binnen ${(ms / 1000).toFixed(1)} s`), { karte: bis < Infinity, zahlen: bis < Infinity })), ms))]); }; // prettier-ignore
    // (platz8 A159) die Uhr der Karte lebt vor dem try: der Fang unten liest `lang` — im Block stand sie, die Weigerung der Karte kam als
    // „ReferenceError: lang is not defined“ (entwurf integriere vulkanausbruch-b, OMEN 16.12.), ihr Grund ging verloren
    let vor = 0, lang = 0, je = 0; // prettier-ignore
    // DAS FOTO IN KACHELN (platz8 A159, Koordinator 16.12.: drei Seiten-Fotos verweigert, die Karte 1817 ms in einem Bild): die Seite zeichnet
    // je Bild nur EINE Kachel ihrer Szene (`camera.setViewOffset` auf einer Leinwand von Kachel-Größe) und gibt die Karte dazwischen frei; das
    // Studio setzt die Kacheln zusammen. Die Zahl folgt aus der gemessenen Zeit der ersten Kachel: Bild ≈ (Kachel − 16,7 ms) × g² + 16,7 ms,
    // g = ⌈√(Bild / (karteMs / 2))⌉ ∈ 1..8 (Microsoft 2021, TdrDelay 2 s: ein Paket der GPU, das länger hält, setzt das Gerät zurück)
    const AUFTRAG_HALT = 250, AUFTRAG_SOLL = 100, VORLAUF_HALT = 1000; // prettier-ignore
    const K = { g: 4, i: 0, seit: 0, n: 0, t: 0, ms: 0, kamera: 0, ziel: 0, W: 0, H: 0, pr: 1, dom: null, klein: false, leinwand: null, offen: false, direkt: false, schere: false, geschnitten: false, quad: null }; // prettier-ignore
    // DIE SCHERE IM RENDERTARGET (platz8 A159, Koordinator 16.12.: vulkanausbruch-b hielt die Karte 1000 ms, die Szene ging nur in Rendertargets):
    // zeichnet eine Seite ihre Szene in ein Rendertarget und erst Mischen, Bloom und Film auf die Leinwand, schneidet die Schere je Bild EINE
    // Kachel der Szene im Rendertarget (rt.scissor); die übrigen Kacheln bleiben aus den Bildern davor stehen, die billigen Pässe laufen ganz
    // — ohne Naht im Bloom. Gelöscht wird nur die Kachel: WebGPU löscht mit loadOp „clear“ die ganze Fläche (W3C WebGPU, GPURenderPassDescriptor),
    // darum löscht ein Quad mit der Farbe und Tiefe des Löschens nur die Kachel; glClear hält die Schere selbst (Khronos GL ES 3.0, 4.1.2)
    // ein Ziel OHNE Tiefe (das Volumen) bekommt ein Quad ohne Tiefe: eine Pipeline mit Tiefen-Zustand an einem Pass ohne Tiefen-Anhang ist
    // ein Validierungsfehler, und WebGPU verwirft dann den GANZEN Pass (W3C WebGPU, „render pass validation“) — so fehlte die Fahne
    const leere = (THREE, r, sc, rt) => {
        const T = THREE.TSL, tief = !!rt.depthBuffer; // prettier-ignore
        if (!K.quad) {
            if (!T || !THREE.QuadMesh || !THREE.NodeMaterial) throw new Error("die Schere einer WebGPU-Seite braucht THREE.TSL, THREE.QuadMesh und THREE.NodeMaterial am globalen THREE"); // prettier-ignore
            (K.qf = T.uniform(new THREE.Vector4())), (K.qt = T.uniform(1)); // prettier-ignore
            const mat = (d) => {
                const m = new THREE.NodeMaterial();
                (m.fragmentNode = K.qf), (m.depthTest = false), (m.depthWrite = d), (m.blending = THREE.NoBlending), (m.transparent = false); // prettier-ignore
                if (d) m.depthNode = K.qt;
                return new THREE.QuadMesh(m);
            };
            (K.quad = { true: mat(true), false: mat(false) }), (K.neu = true); // prettier-ignore
        }
        const bg = sc.background && sc.background.isColor ? sc.background : null, f = bg || r.getClearColor(new THREE.Color()), al = bg ? 1 : r.getClearAlpha(); // prettier-ignore
        K.qf.value.set(f.r * al, f.g * al, f.b * al, al);
        K.qt.value = r.getClearDepth();
        K.quad[tief].render(r);
    };
    // die Kachel `i` im Gitter g×g eines Ziels — einer Fläche oder EINER Seite eines Würfels (seite, mip wie setRenderTarget)
    const schere = (THREE, r, weiter, sc, c, rt, g, i, seite = 0, mip = 0) => {
        const cx = i % g, cy = Math.floor(i / g), W = rt.width, H = rt.height; // prettier-ignore
        const x0 = Math.floor((W * cx) / g), x1 = Math.floor((W * (cx + 1)) / g), y0 = Math.floor((H * cy) / g), y1 = Math.floor((H * (cy + 1)) / g); // prettier-ignore
        // WebGPURenderer zählt die Schere von oben (setScissorRect; sein GL-Zweig kippt selbst), WebGLRenderer von unten (glScissor)
        const alt = { s: rt.scissor.clone(), st: rt.scissorTest, rst: r.getScissorTest(), ac: r.autoClear };
        rt.scissor.set(x0, r.isWebGPURenderer ? y0 : H - y1, x1 - x0, y1 - y0);
        rt.scissorTest = true;
        r.setScissorTest(true);
        r.setRenderTarget(rt, seite, mip); // WebGLRenderer liest rt.scissor beim Setzen des Ziels
        try {
            if (r.isWebGPURenderer && alt.ac) (r.autoClear = false), leere(THREE, r, sc, rt); // prettier-ignore
            return weiter(sc, c);
        } finally {
            rt.scissor.copy(alt.s);
            rt.scissorTest = alt.st;
            r.setScissorTest(alt.rst);
            r.autoClear = alt.ac;
            r.setRenderTarget(rt, seite, mip);
        }
    };
    // DIE UMGEBUNG IN KACHELN (Koordinator 16.12.: der Würfel der Seite hielt die Schlange 5332 ms an einem Stück — Windows setzt die
    // Karte nach TdrDelay 2 s ohne Antwort zurück, Microsoft Learn): jede Seite des Würfels geht an ihrem Ort durch DIESELBE Schere,
    // jede Kachel ein eigener render, also EIN Auftrag (queue.submit), die Karte frei zwischen zweien. Die Probenzahl bleibt (Stoff
    // und Szene der Seite), nur die Stückelung ist des Halters; die Reihenfolge der Seite bleibt (der Würfel steht vor ihrer Umgebung).
    // Die Aufträge stehen hintereinander in der Schlange: einer beginnt, wenn er eingereicht UND der vorige fertig ist —
    // gemessen wird ab da (`onSubmittedWorkDone`, W3C WebGPU), nie die Wartezeit hinter dem Vorgänger. DER BAU GEHT VOR (OMEN 16.12.:
    // an Ort und Stelle hielt die erste Kachel 4523 ms, die nächsten 0 ms — der Bau der Pipelines, nie das Zeichnen): die erste Seite
    // eines Würfels startet `compileAsync` und zeichnet nicht, die Seiten warten in der Reihe und gehen nach dem Bau gezeichnet; die
    // Umgebung (PMREM) der Seite entsteht danach neu (`pmremVersion`, three r17x), bis dahin aus dem leeren Würfel
    const WUERFEL_G = 4;
    const wuerfelSpaeter = (THREE, r, dev, weiter, sc, c, rt) => {
        const j = { weiter, sc, c, rt, seite: r.getActiveCubeFace(), mip: r.getActiveMipmapLevel(), gm: rt.texture.generateMipmaps }; // prettier-ignore
        if (K.wkomp) return void K.wq.push(j);
        const tk = performance.now();
        K.wq = [j];
        K.wkomp = r.compileAsync(sc, c).then(() => dev.queue.onSubmittedWorkDone()).then(() => {
            K.wbau = performance.now() - tk;
            const alt = [r.getRenderTarget(), r.getActiveCubeFace(), r.getActiveMipmapLevel()], ziele = new Set(); // prettier-ignore
            try {
                for (const q of K.wq.splice(0)) r.setRenderTarget(q.rt, q.seite, q.mip), wuerfel(THREE, r, dev, q.weiter, q.sc, q.c, q.rt, q.gm), ziele.add(q.rt.texture); // prettier-ignore
            } finally {
                r.setRenderTarget(...alt);
            }
            K.wo = "die neue Umgebung (PMREM)";
            for (const t of ziele) t.pmremVersion++;
            // die neue Umgebung ändert die Knoten jedes Stoffs, der sie liest: der Bau geht dem nächsten Bild wieder voraus (OMEN 16.12.,
            // Entwurf vulkan: das erste Bild danach hielt 613 ms in EINEM Auftrag)
            (K.gebaut = {}), (K.wkomp = null);
        }).catch((e) => (K.halt = K.halt || `die Umgebung (Würfel) nach dem Bau: ${e && e.message}`)); // prettier-ignore
    };
    const wuerfel = (THREE, r, dev, weiter, sc, c, rt, gm = rt.texture.generateMipmaps) => {
        const seite = r.getActiveCubeFace(), mip = r.getActiveMipmapLevel(), tex = rt.texture, g = WUERFEL_G; // prettier-ignore
        let out;
        for (let i = 0; i < g * g; i++) {
            // die Stufen (Mipmaps) baut erst die letzte Kachel einer Seite — CubeCamera.update gibt sie nur der sechsten frei
            tex.generateMipmaps = i === g * g - 1 ? gm : false;
            K.wo = `${g}×${g}#${i} Würfel-Seite ${seite}`;
            try {
                out = schere(THREE, r, weiter, sc, c, rt, g, i, seite, mip);
            } finally {
                tex.generateMipmaps = gm;
            }
            K.wn = (K.wn || 0) + 1;
        }
        K.wg = g;
        return out;
    };
    // DER AUFTRAG IST EIN `queue.submit` (W3C WebGPU) — was die Karte am Stück hält, ob es ein render der Seite, ein Pass der Umgebung
    // (PMREM), eine Kachel oder ein Rechnen ist (OMEN 16.12.: „304 ms 8×8#0 Leinwand“ waren die Pässe der neuen Umgebung UND die
    // Kachel in einem render). Die Aufträge stehen hintereinander in der Schlange: einer beginnt, wenn er eingereicht UND der vorige
    // fertig ist — gemessen wird ab da, nie die Wartezeit hinter dem Vorgänger; über AUFTRAG_HALT bricht der Halter beim Namen ab
    const auftraege = (dev) => {
        const q = dev.queue, s0 = q.submit;
        K.wfrei = 0;
        q.submit = function (puffer) {
            const ein = performance.now(), iv = K.wo || "die Seite", n = (K.nauf = (K.nauf || 0) + 1), vor = !K.wo && !(K.vorlauf > 0); // prettier-ignore
            const r = s0.call(this, puffer);
            K.geraet = true;
            K.fertig = q.onSubmittedWorkDone().then(() => {
                const jetzt = performance.now(), d = jetzt - Math.max(ein, K.wfrei); // prettier-ignore
                K.wfrei = jetzt;
                K.auftrag = Math.max(K.auftrag || 0, d);
                if (/Würfel/.test(iv)) K.wuerfel = Math.max(K.wuerfel || 0, d);
                K.atop = (K.atop || []).concat([`${Math.round(d)} ms ${iv} (Auftrag ${n})`]).sort((x, y) => parseInt(y) - parseInt(x)).slice(0, 3); // prettier-ignore
                // DER VORLAUF DER SEITE IST NICHT TEILBAR (platz8 A159, OMEN 16.12.: moos-b reichte vor dem ersten Bild des Halters EINEN Auftrag
                // von 327 ms ein, der Halt kam, als er schon gelaufen war, und verweigerte jedes Foto): was die Seite vor dem ersten Auftrag des
                // Halters einreicht, kann keine Kachel kleiner machen — er hält erst über der Hälfte von TdrDelay 2 s (Microsoft Learn, TDR)
                // DER BAU IST EBENSO UNTEILBAR (platz51 A239, OMEN 17.12. 14:56: vulkanausbruch-b „der Bau Schicht 2 (Bild 2), Auftrag 1“
                // 259 ms über 250 — die Pipelines und ersten Puffer, die `compileAsync` einreicht, zeichnen keine Kachel)
                const grenze = vor || K.fest || /^der Bau /.test(iv) ? VORLAUF_HALT : AUFTRAG_HALT;
                if (d > grenze && !K.halt) (K.haltMs = d), (K.halt = `ein Auftrag hielt die Karte ${Math.round(d)} ms (${iv}${vor ? " im Vorlauf" : ""}, Auftrag ${n}) — über ${grenze} ms je Auftrag bricht das Studio ab, bevor ein Auftrag TdrDelay 2 s reißt`); // prettier-ignore
            });
            return r;
        };
    };
    // DER AUFTRAG AM GERÄT, EIN Maß für beide Wege (Schere im Ziel, Kachel der Leinwand): jeder render ist EIN Auftrag (queue.submit),
    // seine Zeit misst `onSubmittedWorkDone` (W3C WebGPU); über AUFTRAG_HALT bricht der Halter beim Namen ab. DAS GITTER AUS DEM AUFTRAG:
    // die Zeit wächst mit der Fläche der Kachel (1/g²) — über dem Soll wird sie so klein, dass er es hält (g · √(d/Soll), höchstens
    // `max`); hielten die ersten acht Kacheln nach dem Werk je ≤ ein Viertel des Solls, halbiert sich das Gitter EINMAL
    const miss = (dev, iv, max) => {
        const t0 = performance.now();
        // das Gitter folgt der Summe der Aufträge EINES render (die Kachel bestimmt sie); den einzelnen Auftrag misst `auftraege`
        dev.queue.onSubmittedWorkDone().then(() => {
            const d = performance.now() - t0;
            K.rmax = Math.max(K.rmax || 0, d);
            const neu = (g) => ((K.g = g), (K.i = 0), (K.seit = 0), (K.rmax = 0), (K.gwahl = (K.gwahl || []).concat(`${g}×${g} nach ${Math.round(d)} ms`))); // prettier-ignore
            // DIE ZEIT IST FEST + FLÄCHE, d = F + A/g² (platz8 A159, OMEN 16.12., moos-b: 16×16 → 31×31 hielt 356 → 355 ms, 1×1 aber
            // 3579 ms — die Polster zahlen ihre Ecken in jeder Kachel, die Schere schneidet nur die Fläche): fiel sie nach dem Wachsen des
            // Gitters nicht um die Hälfte des Fallens der Fläche (fluss 16.12.: 22 → 29, 174 → 174 ms), ist F ≈ d und jede Kachel zahlt es ganz — dann wird das Gitter gröber, solange der nächste
            // Schritt unter 0,8·VORLAUF_HALT bleibt; der feste Auftrag hält bis VORLAUF_HALT wie der Vorlauf. DER DECKEL (Koordinator 16.12.:
            // „die Dauer EINER Kachel vor dem ersten großen Auftrag kennen“; moos-b: F + 4·(d − F) sagte 355 ms für 1×1, gemessen 3579 ms und
            // die Tür :4851 fiel): der nächste Schritt rechnet ohne festen Teil, Fläche ×4 → 4·d, gemessen an DIESER Kachel — nie größer
            const grob = 4 * d <= 0.8 * VORLAUF_HALT;
            if (K.gvor && K.g > K.gvor && d > K.dvor * (1 - 0.5 * (1 - (K.gvor / K.g) ** 2)) && !K.fest) (K.fest = Math.round(d)), (K.gvor = 0), K.haltMs <= VORLAUF_HALT && (K.halt = null), neu(Math.max(1, Math.floor(K.g / 2))); // prettier-ignore
            else if (K.fest && K.g > 1 && K.seit >= 1 && grob) neu(Math.max(1, Math.floor(K.g / 2)));
            else if (d > AUFTRAG_SOLL && K.g < max && !K.fest) (K.gvor = K.g), (K.dvor = d), neu(Math.min(max, Math.ceil(K.g * Math.sqrt(d / AUFTRAG_SOLL)))); // prettier-ignore
            else if (max && K.warm && !K.halb && K.g >= 4 && K.seit >= 8 && K.rmax <= AUFTRAG_SOLL / 4) (K.halb = true), neu(K.g / 2); // prettier-ignore
        });
    };
    // DER BAU DER PIPELINES OHNE AUFTRAG, EINMAL je Schicht der Kamera (OMEN 16.12., Entwurf vulkan: das Gedächtnis wechselte in jedem
    // Bild seine Größe — 157 Bilder, keine Kachel): `compileAsync` (three r17x) baut, das Bild zeichnet nicht, `bild()` wartet auf den
    // Bau; was danach noch baut, misst der Auftrag selbst
    const baue = (r, sc, c, pc) => {
        K.gebaut = K.gebaut || {};
        // solange der Bau einer Schicht läuft, zeichnet sie nicht (platz51 A239, fluss 17.12. kalt: der Bau lief noch, das nächste Bild der
        // Leinwand baute dieselben Pipelines im render — ein Auftrag 9746 ms, das Fünffache von TdrDelay 2 s)
        // der Schlüssel ist, was die Pipeline wählt: Schicht · Szene · ihr Ersatz-Stoff (fluss 17.12. kalt: der Bau der Seite stand für
        // Schicht 1, die Maske — dieselbe Schicht, eine andere Szene mit Ersatz-Stoff — baute im render, ein Auftrag 6303 ms)
        const id = (o) => (o ? K.ids.get(o) || (K.ids.set(o, ++K.idn), K.idn) : 0);
        (K.ids = K.ids || new WeakMap()), (K.idn = K.idn || 0);
        const m = `${c.layers.mask}·${id(sc)}·${id(sc.overrideMaterial)}`; // das Ziel nicht: ein Ping-Pong der Seite trägt je Bild ein anderes
        // DAS WERK KOMMT SPÄTER ALS DER BAU (platz51 A239, bodenhaut 17.12.: der Arbeiter der Seite liefert das Netz nach Bild 5, der Bau
        // der Schicht stand — die erste Kachel danach baute und lud es im Auftrag, 1590 ms über 250): der Schlüssel trägt auch, WAS die
        // Szene zeichnet (Netz · Stoff); ein neues Netz baut wieder, höchstens viermal je Schicht — eine Seite, die je Bild neu formt, misst der Auftrag
        let inh = "";
        sc.traverseVisible((o) => (o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.geometry && (inh += `${o.geometry.id}:${sc.overrideMaterial ? 0 : [].concat(o.material).map((x) => (x ? x.id : 0)).join(",")};`)); // prettier-ignore
        (K.inhalt = K.inhalt || {}), (K.neubau = K.neubau || {});
        if (K.gebaut[m] === "steht" && K.inhalt[m] !== inh && (K.neubau[m] || 0) < 4) (K.neubau[m] = (K.neubau[m] || 0) + 1), (K.gebaut[m] = null); // prettier-ignore
        K.inhalt[m] = inh;
        if (K.gebaut[m]) return K.gebaut[m] === "baut";
        (K.gebaut[m] = "baut"), (K.neu = true), (K.wo = `der Bau Schicht ${m} (Bild ${K.n + 1})`);
        const vor = pc.size, tk = performance.now(), n = K.n, p = r.compileAsync(sc, c); // prettier-ignore
        K.ksync = Math.max(K.ksync || 0, performance.now() - tk); // der Bau der Knoten (TSL → WGSL) auf der CPU, im Faden der Seite
        (K.kompWas = `der Bau der Pipelines Schicht ${m} (Bild ${n}, ${sc.name || sc.type} · Kamera ${c.type} aspect ${Number(c.aspect).toFixed(2)})`), (K.komp = p.finally(((G) => () => ((G[m] = "steht"), (K.nachBau = `Schicht ${m}`)))(K.gebaut)).then(() => { const d = performance.now() - tk; K.kompMs = Math.max(K.kompMs || 0, d); K.ktop = (K.ktop || []).concat([`${Math.round(d)} ms ${pc.size - vor} Pipelines Schicht ${m} (Bild ${n})`]).sort((x, y) => parseInt(y) - parseInt(x)).slice(0, 3); })); // prettier-ignore
        return true;
    };    const kachel = (THREE) =>        function (weiter, sc, c) {
            const ziel = this.getRenderTarget ? this.getRenderTarget() : null;
            const dv0 = this.backend && this.backend.device;
            if (dv0 && K.dv !== dv0) (K.dv = dv0), auftraege(dv0);
            if (!sc || !sc.isScene || !c || !c.isPerspectiveCamera) {
                const r = weiter(sc, c);
                // das fertige Bild einer geschnittenen Seite kommt als Quad auf die Leinwand: im selben Task in die Leinwand des Studios
                if (K.schere && !ziel && K.dom && K.dom.width) {
                    if (!K.leinwand) (K.leinwand = document.createElement("canvas")), (K.leinwand.width = K.dom.width), (K.leinwand.height = K.dom.height); // prettier-ignore
                    K.leinwand.getContext("2d").drawImage(K.dom, 0, 0, K.leinwand.width, K.leinwand.height);
                }
                return r;
            }
            // die sechs Seiten einer Umgebung (CubeCamera in ein Würfel-Ziel) sind nie die Kamera des Fotos (OMEN 16.12., Entwurf vulkan: der
            // Haken griff die erste Würfel-Seite, 6 von 303 Kamera-Bildern gingen ins Ziel, 0 Kacheln)
            // — an einem Gerät zeichnet der Halter sie selbst, in Kacheln (`wuerfel` oben)
            if ((ziel && ziel.isCubeRenderTarget) || (c.parent && c.parent.isCubeCamera)) {
                const dv = this.backend && this.backend.device;
                if (!dv || !ziel || !ziel.isCubeRenderTarget) return weiter(sc, c);
                return wuerfelSpaeter(THREE, this, dv, weiter, sc, c, ziel);
            }
            // DIE KAMERA DES FOTOS RAHMT DIE LEINWAND (platz51 A239, fluss 17.12.: `PMREMGenerator.fromScene` zeichnete vor dem ersten Bild
            // sechs Seiten mit einer PerspectiveCamera 90°/1 in sein Ziel — der Haken nahm sie als Kamera, 6 von 988 Kamera-Bildern ins
            // Ziel, 0 Kacheln, die Umgebung in EINE Kachel geschnitten): die Kachel schneidet `setViewOffset(W, H)` der Leinwand — eine
            // Kamera, deren Seitenverhältnis nicht das der Leinwand ist (Umgebung, Spiegel-Würfel, Karte), ist nie das Foto und zeichnet ganz
            const sz = K.dom ? null : this.getSize(K.v2 || (K.v2 = new THREE.Vector2())), lw = K.dom ? K.W : sz.x, lh = K.dom ? K.H : sz.y; // prettier-ignore
            if (lh && Math.abs(c.aspect - lw / lh) > 0.01 * (lw / lh)) return (K.fremd = (K.fremd || 0) + 1), (K.fremdA = c.aspect), weiter(sc, c); // prettier-ignore
            K.kamera++;
            if (ziel) K.ziel++;
            if (K.cam && K.cam !== c) return weiter(sc, c); // die Kachel folgt EINER Kamera, der ersten der Seite
            K.cam = c;
            K.wo = `${ziel ? "Ziel" : "Leinwand"} ${K.g}×${K.g}#${K.i} Schicht ${c.layers.mask} (Bild ${K.n + 1})`;
            // DER BAU ENDET MIT SEINEM ERSTEN AUFTRAG (platz51 A239, bodenhaut 17.12.: der erste render nach `compileAsync` hielt 1590 · 950 ·
            // 477 ms in Auftrag 1, die Aufträge danach 11–67 ms, in 8×8 wie in 4×4): die Puffer, die der Bau schrieb (`queue.writeBuffer`,
            // das Netz des Arbeiters), gehen erst mit ihm ans Gerät — keine Kachel teilt sie, er hält bis VORLAUF_HALT und wählt kein Gitter
            const bauAuftrag = K.nachBau;
            if (bauAuftrag) (K.wo = `der Bau ${K.nachBau}, sein erster Auftrag · ${K.wo}`), (K.nachBau = null); // prettier-ignore
            // der erste Auftrag der Leinwand ist klein: an einem Gerät beginnt die Kachel bei 8×8, das Gitter folgt dem gemessenen Auftrag
            if (!ziel && !K.direkt) (K.direkt = true), (K.schere = false), (K.leinwand = null), this.backend && this.backend.device && ((K.g = 8), (K.i = 0), (K.seit = 0)); // prettier-ignore
            // der Rand eines Bilds: ein Task (rAF) zeichnet ein Bild — eine Seite mit Rendertargets zeichnet ihre Szene darin mehrmals (Szene, Volumen)
            if (!K.offen) {
                K.offen = true;
                setTimeout(() => (K.offen = false), 0);
                const jetzt = performance.now();
                K.iv = K.geschnitten ? `${K.g}×${K.g}#${K.i}` : "ganz";
                if (K.geschnitten) (K.geschnitten = false), (K.i = (K.i + 1) % (K.g * K.g)), K.seit++; // prettier-ignore
                // das Bild, in dem die Schere ihr Lösch-Quad zum ersten Mal zeichnet, baut seine Pipelines auf der CPU (eine Sekunde an der OMEN,
                // 16.12.: „1003 ms 4×4#1 (Bild 2)“, danach 102 ms) — es wählt weder das Gitter noch zählt es auf der Karte
                if (K.neu) K.neu = false;
                else if (K.n >= 2 && K.t) {
                    const m = jetzt - K.t;
                    // die drei längsten Bilder mit ihrer Kachel: ob die Karte an EINER Kachel (der Fahne) oder am ganzen Weg hängt
                    (K.top = (K.top || []).concat([`${Math.round(m)} ms ${K.iv} (Bild ${K.n}${K.warm ? "" : ", die Seite baut"})`]).sort((x, y) => parseInt(y) - parseInt(x)).slice(0, 3)); // prettier-ignore
                    // VOR DEM WERK baut die Seite (Pipelines, Umwelt, das Werk selbst): an der OMEN 16.12. hielten Himmelskacheln #0/#1 dort
                    // 600–1200 ms in JEDEM Gitter, nach dem Werk 102 ms — diese Bilder zählen nur gegen die harte Frist, nie für das Gitter
                    if (!K.warm) (K.vorMs = Math.max(K.vorMs || 0, m)), K.bereit && m <= a.karteMs && ((K.warm = true), (K.kal = true), (K.ms = 0), (K.rmax = 0)); // prettier-ignore
                    else if (!K.schere && !K.geraet) {
                        // ohne Schere misst die Lücke von Bild zu Bild die Kachel; unter der Schere misst das Gerät selbst jeden Auftrag (unten)
                        K.ms = Math.max(K.ms, m);
                        const g = kachelGitter(m, K.g, a.karteMs);
                        if (K.kal ? g !== K.g : g > K.g) (K.g = g), (K.i = 0), (K.seit = 0), (K.runde = jetzt), (K.ms = 0); // prettier-ignore
                        K.kal = false;
                    } else K.ms = Math.max(K.ms, m);
                }
                if (!K.n) K.erst = jetzt;
                K.t = jetzt;
                K.n++;
                if (!K.dom) {
                    const s = this.getSize(new THREE.Vector2());
                    (K.W = s.x), (K.H = s.y), (K.pr = this.getPixelRatio ? this.getPixelRatio() : 1), (K.dom = this.domElement); // prettier-ignore
                }
            }
            // DAS OHR AM GERÄT: ein Validierungsfehler der GPU wirft nie in die Seite (W3C WebGPU, „uncapturederror“) — der Pass fällt still
            // weg (so fehlte die Fahne unter dem Lösch-Quad); er geht in dieselben Fehler der Seite, die jede Weigerung nennt
            const dev = this.backend && this.backend.device, fw = this.domElement && this.domElement.ownerDocument.defaultView; // prettier-ignore
            if (dev && fw && !K.ohr) (K.ohr = true), dev.addEventListener("uncapturederror", (e) => (fw.__azFehler = fw.__azFehler || []).push(`WebGPU: ${String(e.error && e.error.message).slice(0, 160)}`)); // prettier-ignore
            if (ziel) {
                // DER AUFTRAG AM GERÄT (platz8 A159, Koordinator 16.12.: die OMEN verlor ihre Karte unter dieser Seite — die Lücke von Bild zu
                // Bild misst die CPU, nie den Auftrag): unter der Schere beginnt das Gitter bei der KLEINSTEN Kachel 16×16, jeder render ins
                // Ziel ist EIN Auftrag (WebGPURenderer reicht ihn mit queue.submit ein), seine Zeit misst `onSubmittedWorkDone` (W3C WebGPU),
                // Pipeline-Bau eingeschlossen; Soll ≤ 100 ms je Auftrag, über AUFTRAG_HALT bricht der Halter beim Namen ab — ein Achtel von
                // TdrDelay 2 s (Microsoft Learn, „Timeout Detection and Recovery“): die Nachbar-Kachel der Fahne trägt nie das Achtfache
                if (!K.direkt && !K.schere) (K.g = 16), (K.i = 0), (K.seit = 0); // prettier-ignore
                // DER KOMPILIER-AUFTRAG GEHT VOR (OMEN 16.12., Entwurf vulkan: der erste Auftrag 16×16#0 der Schicht 1 hielt 4146 ms — die
                // Pipelines des Volumens, gebaut im ersten render): vor jedem Bild ins Ziel baut `compileAsync` (three r17x) die Pipelines
                // ohne Auftrag; das erste Bild jeder Schicht zeichnet nicht, `bild()` wartet auf den Bau, und der nächste
                // Auftrag trägt nur noch Zeichnen — der Bau steht mit Zahl im Zustand des Fotos
                if (dev && !K.direkt) {
                    // DER VORLAUF DER SEITE: was sie vor ihrem ersten Bild einreichte (Rechnen, Texturen backen), endet vor dem ersten
                    // Auftrag des Halters — `onSubmittedWorkDone` wartet auf ALLES Eingereichte, sonst trüge der erste Auftrag ihre Arbeit
                    if (K.vorlauf == null) {
                        const tv = performance.now();
                        (K.vorlauf = 0), (K.neu = true); // das Bild des Vorlaufs und das des Baus zählen nicht als Bild der Karte
                        (K.kompWas = `der Vorlauf der Seite vor ihrem ersten Bild ins Ziel (${sc.name || sc.type} · Kamera ${c.type})`), (K.komp = dev.queue.onSubmittedWorkDone().then(() => (K.vorlauf = performance.now() - tv))); // prettier-ignore
                        return;
                    }
                    const pc = this._pipelines && this._pipelines.caches;
                    // die Map der Seite stammt aus IHREM Fenster: `instanceof Map` des Halters sagt dort nein (OMEN 16.12.)
                    if (!pc || typeof pc.size !== "number") return void (K.halt = K.halt || "three ohne Pipeline-Gedächtnis (renderer._pipelines.caches): der Halter trennt den Bau der Pipelines nicht vom Auftrag"); // prettier-ignore
                    // EINMAL je Schicht der Kamera (OMEN 16.12., Entwurf vulkan: das Gedächtnis wechselte in jedem Bild seine Größe — 157
                    // Bilder, keine Kachel): was danach noch baut, misst der Auftrag selbst
                    if (baue(this, sc, c, pc)) return;
                }
                const iv =`${K.g}×${K.g}#${K.i} Schicht ${c.layers.mask} (Bild ${K.n})`;
                const z0 = this.info.render.drawCalls, r = K.direkt || K.g <= 1 ? weiter(sc, c) : ((K.geschnitten = true), (K.schere = true), schere(THREE, this, weiter, sc, c, ziel, K.g, K.i)); // prettier-ignore
                // die Züge je Schicht der Kamera: zeichnet die Seite eine Schicht (das Volumen) mit 0 Zügen, steht es im Zustand des Fotos
                ((K.zuege = K.zuege || {}), (K.zuege[c.layers.mask] = this.info.render.drawCalls - z0)); // prettier-ignore
                if (dev && K.schere && !bauAuftrag) miss(dev, iv, 32);
                return r;
            }
            // DER BAU GEHT AUCH AUF DER LEINWAND VOR (OMEN 16.12., Entwurf vulkan: ihr erster Auftrag hielt 1240 ms — die Pipelines der Szene)
            const pl = this.backend && this.backend.device && this._pipelines && this._pipelines.caches;
            if (pl && typeof pl.size === "number" && baue(this, sc, c, pl)) return;
            if (K.g <= 1) {
                if (K.klein) this.setSize(K.W, K.H, false), (K.klein = false); // prettier-ignore
                return weiter(sc, c);
            }
            const g = K.g, tw = Math.ceil(K.W / g), th = Math.ceil(K.H / g), x = (K.i % g) * tw, y = Math.floor(K.i / g) * th; // prettier-ignore
            this.setSize(tw, th, false);
            K.klein = true;
            c.setViewOffset(K.W, K.H, x, y, tw, th);
            try {
                const r = weiter(sc, c);
                if (!K.leinwand) (K.leinwand = document.createElement("canvas")), (K.leinwand.width = Math.round(K.W * K.pr)), (K.leinwand.height = Math.round(K.H * K.pr)); // prettier-ignore
                // im selben Task wie das Bild: eine WebGPU-Leinwand trägt es nur bis zum Ende des Tasks (W3C WebGPU, Canvas Rendering)
                K.leinwand.getContext("2d").drawImage(K.dom, Math.round(x * K.pr), Math.round(y * K.pr), K.dom.width, K.dom.height);
                K.i = (K.i + 1) % (g * g);
                K.seit++;
                if (this.backend && this.backend.device && !bauAuftrag) miss(this.backend.device, `${g}×${g}#${(K.i + g * g - 1) % (g * g)} Leinwand (Bild ${K.n})`, 8);
                return r;
            } finally {
                c.clearViewOffset();
            }
        };
    // trägt eine Seite ihre Kamera nicht am Haken, nennt die Weigerung die Zeile, die ihr fehlt
    const hakenFehlt = (w) =>
        !w || !Array.isArray(w.__azHaken) ? " — die Seite trägt ihre Kamera nicht am Haken: es fehlt `window.THREE = THREE` vor ihrem ersten render (der Fang greift nur ein globales THREE)"
        : !K.kamera && K.fremd ? ` — der Haken sah ${K.fremd} Bilder einer PerspectiveCamera, keines rahmt die Leinwand (aspect ${Number(K.fremdA).toFixed(3)} ≠ ${(K.W / K.H || 0).toFixed(3)}): die Kamera des Fotos trägt das Seitenverhältnis der Leinwand` // prettier-ignore
        : !K.kamera ? " — der Haken sah kein render(szene, PerspectiveCamera): es fehlt die Zeile `renderer.render(scene, camera)` mit einer PerspectiveCamera"
        : K.schere || K.geraet || K.vorlauf != null ? ` · Vorlauf der Seite ${Math.round(K.vorlauf || 0)} ms · Bau der Pipelines ${Math.round(K.kompMs || 0)} ms (davon im Faden der Seite ${Math.round(K.ksync || 0)} ms)${K.ktop ? ` (${K.ktop.join(", ")})` : ""} · in Kacheln ${K.g}×${K.g} mit der Schere im Rendertarget, der längste Auftrag am Gerät ${Math.round(K.auftrag || 0)} ms${K.atop ? ` (${K.atop.join(", ")})` : ""}${K.gwahl ? `, Gitter ${K.gwahl.join(" → ")}` : ""}, das längste Bild ${Math.round(K.ms)} ms`
        : ` · in Kacheln ${K.g}×${K.g}, die längste Kachel ${Math.round(K.ms)} ms — der feste Teil des Bilds (Ecken, Rechnung) hält die Karte, nicht die Fläche`; // prettier-ignore
    try {
        const geladen = new Promise((ja) => (f.onload = ja));
        K.ab = performance.now();
        // DER HAKEN VOR DEM ERSTEN BILD: der Fang der Seite (ENTWURF_FANG) ruft ihn, bevor ihr Modul läuft — hing er erst nach `load`,
        // zeichnete die Seite ihr erstes Bild GANZ, ohne Schere (vulkanausbruch-b: die Fahne ganz ≈ 25 s am Gerät, OMEN 16.12. Karte verloren)
        // DER HAKEN DES HALTERS IST DAS INNERSTE GLIED (platz51 A239, fluss 17.12.: `entwurf bild fluss` hielt den Faden 1,8 s an der Maske —
        // `compileAsync` baute die Pipelines der Seite, die Maske zeichnete danach mit ihrem weißen overrideMaterial und baute ihre im
        // render): `__azInnen` stellt ihn hinter Maske, Licht und Sicht (ENTWURF_FANG), Bau und Schere sehen die Szene, wie sie zeichnet
        const innen = (h) => ((h.__azInnen = 1), h);
        window.__azFang = (fw) => (K.frueh = true) && fw.__azHaken.push(innen(function (weiter, sc, c) {
            return fw.THREE && fw.THREE.Vector2 ? (K.hk || (K.hk = kachel(fw.THREE))).call(this, weiter, sc, c) : weiter(sc, c);
        })); // prettier-ignore
        f.src = a.url;
        document.body.appendChild(f);
        await warte(geladen, "das Laden der Seite");
        const w = f.contentWindow, d = f.contentDocument; // prettier-ignore
        if (!d || !d.body) return { fehler: "der Rahmen trägt kein Dokument" };
        if (Array.isArray(w.__azHaken) && !K.frueh && w.THREE && w.THREE.Vector2) w.__azHaken.push(innen(kachel(w.THREE))); // prettier-ignore
        const halte = () => {
            throw Object.assign(new Error(`${K.halt}${hakenFehlt(w)}`), { karte: true });
        };
        // DIE FRIST DER KARTE (A146): das längste Bild, nachdem die Seite zweimal zeichnete (Bau und Pipelines davor zählen nicht) — hält
        // eines die Karte länger als a.karteMs, weigert das Studio die Seite, bevor der Treiber fällt (Windows TdrDelay 2 s → DEVICE_HUNG)
        d.addEventListener("visibilitychange", (e) => e.isTrusted && (vor = 0)); // ein verdecktes Fenster drosselt sein Bild — die Lücke ist nicht die Karte
        // EINE SEITE, DIE NUR AUF ÄNDERUNG ZEICHNET (platz8 A159: vulkanausbruch-b „zeichnet nur, wenn sichtbar und etwas sich geändert hat“ —
        // nach zwei Bildern stand sie, die Runde der Kacheln kam 0 von 16 in 42 s): der Halter weckt sie je Bild mit dem Ereignis, auf das jede
        // solche Seite hört — „wieder sichtbar“ (W3C Page Visibility) —, sie zeichnet mit IHREM ganzen Weg, Pässe und Schichten wie im Spiel
        // zwischen zwei Aufträgen gibt der Halter die Karte frei: das nächste Bild weckt er erst, wenn das Gerät den letzten Auftrag beendet hat
        // (platz8 A159) ist die Zeit fest (K.fest), trägt die Schlange bis zwei Aufträge je VORLAUF_HALT (OMEN 16.12., moos-b: 775 + 1096 ms);
        // (platz51 A239) immer: die Schlange der Karte teilt die Seite mit der Welt nach der Reise (OMEN 17.12. 14:58: die Welt hielt 3478 ms,
        // das Ende kam nicht binnen 2,5 s) — die Länge JEDES eigenen Auftrags misst `auftraege` ohne die Wartezeit, das Band bleibt dort
        // DER KALTE BAU HÄLT NICHTS (platz51 A239, fluss 17.12.: die Maske kalt „der Bau der Pipelines kam nicht binnen 10 s“, warm 0 ms,
        // der Faden der Seite 36 ms): `compileAsync` baut im GPU-Prozess, weder Karte noch Faden warten — die Frist ist die des Bilds (55 s)
        // abzüglich der Runde der Kacheln, nie die Länge eines Auftrags (die misst `auftraege`)
        const KOMP_FRIST = 40000;
        let b0 = 0;
        const bild = async () => (K.wkomp && (await warte(K.wkomp, "der Bau und die Kacheln der Umgebung (Würfel)", 10000)), K.fertig && (await warte(K.fertig, "das Ende des letzten Auftrags am Gerät", 2500 + 2 * VORLAUF_HALT)), K.komp && (await warte(K.komp, K.kompWas || "der Vorlauf oder der Bau der Pipelines der Seite", KOMP_FRIST)), (K.komp = null), K.halt && halte(), (b0 = w.__azBilder || 0), d.dispatchEvent(new Event("visibilitychange")), warte(new Promise((ja) => w.requestAnimationFrame((t) => { // prettier-ignore
            // gezählt wird ab dem dritten Bild der Kamera: die zwei davor zeichnet die Seite ganz, ihre Zeit wählt die Kacheln — eine Seite mit
            // Rendertargets ruft render vielmals je Bild, die Zahl der Rufe (`__azBilder`) ist dort kein Bild
            // sieht der Haken die Kamera, misst ER das Bild (von Bild zu Bild der Seite, ohne das Bau-Bild der Schere) — die Lücke des rAF
            // hier fiel um ein Bild versetzt und zählte den Bau mit
            if (Array.isArray(w.__azHaken) && K.kamera) lang = K.warm ? K.ms : K.vorMs || 0;
            else if (!K.geraet && vor && !d.hidden && (Array.isArray(w.__azHaken) ? (w.__azBilder || 0) >= 2 : je >= 2)) lang = Math.max(lang, t - vor); // prettier-ignore
            vor = t;
            je++;
            ja();
        })), "ein gezeichnetes Bild", 20000).then(() => {
            // EINE SEITE, DIE NUR BEI ÄNDERUNG ZEICHNET UND AUF KEIN EREIGNIS HÖRT (platz51 A239, bodenhaut 17.12.: „steht alles, steht die
            // Grafikkarte“ — nach vier gleichen Bildern rief sie render nie mehr, 9 Bilder, 0 von 64 Kacheln in 48,7 s): kam in diesem Bild
            // kein render, ruft der Halter IHR letztes render (Szene und Kamera der Seite, `__azLetzt` des Fangs) — derselbe Weg durch jeden Haken
            if (Array.isArray(w.__azHaken) && typeof w.__azLetzt === "function" && (w.__azBilder || 0) === b0) w.__azLetzt();
            // unter der Schere richtet der Auftrag am Gerät (K.halt); die Lücke von Bild zu Bild hält dort und vor dem Werk nur die harte Frist
            if (K.halt) halte();
            const frist = !K.warm || K.schere || K.geraet ? 1500 : a.karteMs;
            if (lang > frist) throw Object.assign(new Error(`die Seite hält die Karte ${Math.round(lang)} ms in einem Bild (Frist ${frist} ms) — das Studio weigert sie, bevor der Treiber fällt (TdrDelay 2 s)${K.top ? ` · die längsten: ${K.top.join(", ")}` : ""}${hakenFehlt(w)}`), { karte: true }); // prettier-ignore
        }));
        // DIE BÜHNE DES PAARS (A246 S9, skelett `?foto=`): ihre Tafel `data-az` trägt das Bild, sobald `__azBuehne` steht — sie reißt mit
        // dem Grund der Seite; die Zusage legt `start()` der Seite nach ihren Modulen, darum erst ihr Erscheinen, dann ihr Stehen
        if (/[?&]foto=(bild|maske)(&|$)/.test(a.url)) {
            while (!w.__azBuehne && Date.now() < ende - 3000) await new Promise((ja) => setTimeout(ja, 50));
            if (!w.__azBuehne) return { fehler: `die Bühne des Paars meldete sich nicht binnen ${Math.round((a.frist - 3000) / 1000)} s (kein \`__azBuehne\` — ihr start() lief nicht: Samen-Kern oder Hülle fehlt)` }; // prettier-ignore
            await warte(w.__azBuehne, "die Bühne des Paars (skelett ?foto)");
        }
        await bild();
        await bild();
        // eine Seite mit Haken (ENTWURF_FANG) zeichnet nach `await renderer.init()` erst NACH ihrem load (WebGPU, platz5 A102): bis zu
        // ihrem ersten render warten, dann zwei Bilder — sonst fehlt der Streifen der Maske (Kopf 0,0)
        // der Fang zählt die Bilder JEDER Kopie mit Renderer — auch des Fotos ohne Glied in der Kette (platz8 A134: das Foto einer
        // WebGPU-Seite kam nach zwei Bildern, vor ihrem ersten render, und war leer)
        if (Array.isArray(w.__azHaken)) {
            // erklärt die Seite ihr Werk (`__azWerkSoll`, platz5 A102), zählt erst ein Bild MIT ihm — nie das erste (Umwelt, Schatten, alte Szene)
            // sonst erst ein GEFÜLLTES Bild (`__azGefuellt`, ENTWURF_FANG: Leinwand, Renderer gebaut, Himmel oder Netz) — nie ein leeres
            while (!(w.__azWerkSoll ? w.__azWerk : w.__azGefuellt) && !w.__sichtFehler && Date.now() < ende - 3000) await bild();
            const warf = (w.__azFehler || []).length ? ` — die Seite warf „${w.__azFehler.join(" | ").slice(0, 300)}“` : " — die Seite warf nichts, ihr Renderer wurde nie gebaut oder nie gerufen"; // prettier-ignore
            if (w.__azWerkSoll && !w.__azWerk && w.__azBilder) return { fehler: `die Seite erklärt ihr Werk (userData.werk), zeichnete binnen ${Math.round((a.frist - 3000) / 1000)} s aber keine Szene mit ihm (Bilder ${w.__azBilder}) — keine Maske ohne Werk${warf}` }; // prettier-ignore
            if (!w.__azBilder) return { fehler: `die Seite rief render ihres Renderers nicht binnen ${Math.round((a.frist - 3000) / 1000)} s nach dem Laden — kein gezeichnetes Bild, kein Foto, keine Maske${warf}` }; // prettier-ignore
            if (!w.__azWerkSoll && !w.__azGefuellt) return { fehler: `die Seite zeichnete binnen ${Math.round((a.frist - 3000) / 1000)} s nur leere Bilder (Bilder ${w.__azBilder}, keines auf die Leinwand mit gebautem Renderer und Himmel oder sichtbarem Netz) — kein Foto einer leeren Seite${warf}` }; // prettier-ignore
            // die Seite steht, sobald EIN Bild nach dem Werk die Karte hält (OMEN 16.12.: Bild 3–5 hielten 1688 · 1112 · 1030 ms an Kachel
            // #0 in 11×11, 4×4 und 16×16 — der Preis fiel nicht mit der Kachel, er ist der Bau der Seite, nicht ihre Szene)
            K.bereit = true;
            while (!K.warm && !w.__sichtFehler && Date.now() < ende - 3000) await bild();
            // eine ganze Runde Kacheln nach dem Werk — erst dann trägt die Leinwand des Fotos jede Kachel aus der stehenden Szene
            const s0 = K.seit, g0 = K.g, r0 = performance.now(); // prettier-ignore
            while (K.g > 1 && K.seit - (K.g === g0 ? s0 : 0) < K.g * K.g && !w.__sichtFehler && Date.now() < ende - 3000) await bild();
            K.rundeMs = performance.now() - r0;
            if (K.g > 1 && !K.leinwand) return { fehler: `die Seite zeichnete keine Kachel (Kacheln ${K.g}×${K.g}, Bilder ${w.__azBilder}, ins Ziel ${K.ziel || 0} von ${K.kamera || 0} Kamera-Bildern, unter der Schere ${K.schere ? "ja" : "nie"}, warm ${K.warm ? "ja" : "nie"}, Kacheln gezeichnet ${K.seit || 0})${hakenFehlt(w)}` }; // prettier-ignore
            // nie ein Foto aus halben Kacheln (fail-soft wäre ein Flicken alter und neuer Szene): die Runde, die die Frist schnitt, nennt ihre Zahlen
            if (K.g > 1 && K.seit - (K.g === g0 ? s0 : 0) < K.g * K.g && !w.__sichtFehler) return { fehler: `die Runde der Kacheln kam nicht binnen der Frist: ${K.seit - (K.g === g0 ? s0 : 0)} von ${K.g * K.g} Kacheln (${K.g}×${K.g}${K.schere ? ", Schere" : ""}) in ${(K.rundeMs / 1000).toFixed(1)} s, das längste Bild ${Math.round(K.ms)} ms · erstes Bild ${((K.erst - K.ab) / 1000).toFixed(1)} s nach dem Laden-Start · Bilder ${w.__azBilder}${warf}` }; // prettier-ignore
        }
        if (w.__sichtFehler) return { fehler: `die Sicht der Seite warf „${String(w.__sichtFehler).slice(0, 200)}“ — kein Bild in falscher Sicht` };
        // DAS FOTO IST DAS BILD DER SEITE, NIE IHR LETZTER PASS (platz51 A239, vulkanausbruch-b 17.12.: fiel das Gitter auf 1×1, zeichnete
        // `__azLetzt` im Foto den letzten Szenen-Pass roh auf die Leinwand — ohne Mischen, Volumen und Film; der Haken nahm ihn als Kamera
        // der Leinwand, schnitt sie auf 240×135 und das Foto kam schwarz oder nur Himmel): der Halter weckt die Seite wie in jedem Bild, und
        // zeichnete sie in diesem Bild selbst, trägt ihre Leinwand im selben Bild ihren ganzen Weg — neu gezeichnet wird nur, wenn sie schwieg
        const bf = w.__azBilder || 0;
        d.dispatchEvent(new Event("visibilitychange"));
        return await warte(new Promise((ja, nein) => w.requestAnimationFrame(() => {
            try {
                const c = document.createElement("canvas");
                c.width = a.breit;
                c.height = a.hoch;
                const g = c.getContext("2d");
                const leer = (x) => !x || x === "transparent" || /^rgba\(.*,\s*0\)$/.test(x);
                const gb = w.getComputedStyle(d.body).backgroundColor, gh = w.getComputedStyle(d.documentElement).backgroundColor; // prettier-ignore
                g.fillStyle = !leer(gb) ? gb : !leer(gh) ? gh : "#ffffff"; // der Grund, den der Browser unter eine Seite ohne Farbe legt
                g.fillRect(0, 0, a.breit, a.hoch);
                const grund = [...g.getImageData(0, 0, 1, 1).data];
                // der Haken zeichnet das letzte Bild der Seite IM SELBEN TASK neu (`__azLetzt`): eine WebGPU-Leinwand trägt ihr Bild nur bis
                // zum Ende des Tasks, in dem es entstand (W3C WebGPU, Canvas Rendering: „get a copy of the image contents of a context“) — danach ist sie schwarz
                const gekachelt = K.g > 1 && K.leinwand; // die Kacheln liegen schon in der 2D-Leinwand des Studios, sie trägt ihr Bild über jeden Task
                if (!gekachelt && w.__azLetzt && Array.isArray(w.__azHaken) && (w.__azBilder || 0) === bf) w.__azLetzt();
                const markiert = [...d.querySelectorAll("canvas[data-az]")];
                let n = 0;
                const spur = [];
                for (const cv of markiert.length ? markiert : [...d.querySelectorAll("canvas")]) {
                    const r = cv.getBoundingClientRect();
                    if (r.width < 1 || r.height < 1 || w.getComputedStyle(cv).visibility === "hidden" || !cv.width || !cv.height) continue;
                    const q = gekachelt && cv === K.dom ? K.leinwand : cv;
                    g.imageSmoothingEnabled = Math.abs(q.width - r.width) > 0.5 || Math.abs(q.height - r.height) > 0.5;
                    g.drawImage(q, r.left, r.top, r.width, r.height);
                    spur.push(g.getImageData(1, 1, 1, 1).data[0]);
                    n++;
                }
                if (!n) return ja({ fehler: "die Seite trägt keine sichtbare Leinwand" });
                // DER NERV DES FOTOS (platz51 A239): trägt keine Leinwand ein Pixel bei, ist das Foto der Grund unter der Seite (bei laufender
                // Welt kam vulkanausbruch-b weiß, Luma 255, σ 0) — dann kein Foto, sondern sein Halt mit Zustand
                // — und ist es schwarz (Y' < 0,02 auf ≥ 90 % der Stellen, FFmpeg blackdetect wie `MOTIV` in mappe.cjs; derselbe Lauf kam
                // nach dem Schnitt des Grunds als Film-Vignette über leerem rtScene, Ecke 2,4,8), ist es kein Foto des Werks
                const px = g.getImageData(0, 0, a.breit, a.hoch).data;
                let [anders, dunkel, stellen] = [0, 0, 0];
                for (let i = 0; i < px.length; i += 4 * 97) {
                    if (Math.abs(px[i] - grund[0]) + Math.abs(px[i + 1] - grund[1]) + Math.abs(px[i + 2] - grund[2]) > 3) anders = 1; // prettier-ignore
                    if ((0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]) / 255 < 0.02) dunkel++;
                    stellen++;
                }
                if (anders && dunkel >= 0.9 * stellen) return ja({ fehler: `das Foto ist schwarz (Y' < 0,02 auf ${Math.round((100 * dunkel) / stellen)} % der Stellen, Band ≥ 90 %, FFmpeg blackdetect): die Leinwand zeichnete, aber nicht das Werk — Kacheln ${K.g}×${K.g}, Runde ${K.seit || 0} Kacheln, gefüllt ab Bild ${w.__azGefuellt || "nie"} von ${w.__azBilder || 0}, Züge je Schicht ${K.zuege ? Object.entries(K.zuege).map(([m, z]) => `${m}:${z}`).join(" ") : "—"}, Ecke ${[...g.getImageData(1, 1, 1, 1).data].join(",")}` }); // prettier-ignore
                if (!anders) return ja({ fehler: `das Foto ist der Grund unter der Seite (${grund.slice(0, 3).join(",")} überall): keine Leinwand trug ein Pixel bei — Kacheln ${K.g}×${K.g}, Runde ${K.seit || 0} Kacheln, gefüllt ab Bild ${w.__azGefuellt || "nie"} von ${w.__azBilder || 0}, Leinwände ${n}${(w.__azFehler || []).length ? ` · Fehler „${w.__azFehler.join(" | ").slice(0, 200)}“` : ""}` }); // prettier-ignore
                window.__studioGross = c.toDataURL(a.art, 0.9);
                const zustand = `Kacheln ${K.g}×${K.g}${K.schere ? " Schere" : ""} (${K.geraet ? `der längste Auftrag am Gerät ${Math.round(K.auftrag || 0)} ms${K.atop ? ` (${K.atop.join(", ")})` : ""}${K.vorlauf ? `, Vorlauf der Seite ${Math.round(K.vorlauf)} ms` : ""}${K.wn ? `, die Umgebung ${K.wn} Aufträge (je Seite ${K.wg}×${K.wg}), der längste ${Math.round(K.wuerfel || 0)} ms, ihr Bau davor ${Math.round(K.wbau || 0)} ms ohne Auftrag` : ""}${K.gwahl ? `, Gitter ${K.gwahl.join(" → ")}` : ""}, das längste Bild` : "längste"} ${Math.round(K.ms)} ms${K.rundeMs ? `, die Runde ${(K.rundeMs / 1000).toFixed(1)} s` : ""}${K.erst ? `, erstes Bild ${((K.erst - K.ab) / 1000).toFixed(1)} s` : ""}) · Züge je Schicht ${K.zuege ? Object.entries(K.zuege).map(([m, n]) => `${m}:${n}`).join(" ") : "—"}${(w.__azFehler || []).length ? ` · Fehler „${w.__azFehler.join(" | ").slice(0, 240)}“` : ""} · Bilder ${w.__azBilder || 0} · Haken ${(w.__azHaken || []).length} · Neuzeichnen ${w.__azLetzt ? "ja" : "nein"} · Leinwände ${markiert.map((cv) => { const q = cv.getBoundingClientRect(); return `${cv.width}x${cv.height}@${Math.round(q.left)},${Math.round(q.top)}/${Math.round(q.width)}x${Math.round(q.height)}/${w.getComputedStyle(cv).visibility}`; }).join(",") || "ohne Marke"} · Ecke ${[...g.getImageData(1, 1, 1, 1).data].join(",")} (je Leinwand ${spur.join(">")}) · Streifen-Ecke ${markiert.filter((cv) => cv.height <= 30).map((cv) => { const x = cv.getContext("2d"); return x ? [...x.getImageData(1, 1, 1, 1).data].join(",") : "kein 2d"; }).join(";") || "—"}`; // prettier-ignore
                ja({ gross: window.__studioGross.length, leinwaende: n, seite: (w.__azFehler || []).slice(0, 3), zustand, karte: Math.round(lang) });
            } catch (e) {
                nein(e);
            }
        })), "das Bild");
    } catch (e) {
        // jede Absage nach dem ersten Kamera-Bild trägt die Zahlen des Halters (Vorlauf, Bau, längster Auftrag), nie nur ihren Satz
        if (e && (e.karte || K.kamera)) return { fehler: K.kamera && f.contentWindow && !(e.karte && !e.zahlen) ? `${e.message}${hakenFehlt(f.contentWindow)}` : e.message, karte: e.karte ? Math.round(lang) : undefined }; // prettier-ignore
        throw e;
    } finally {
        f.remove();
    }
});

async function studioHalter() {
    const meister = studioMeister();
    const gelesen = new Map();
    const seiten = statikServer({
        keinCache: true,
        wandle: (p, d) => {
            // die Mess-Kopie einer Entwurf-Seite (`_az-*.html`, entwurfBild) ist kein Buch: sie geschrieben → kein Zug, der die Seite unter dem Rahmen neu lädt (platz5 A102: Kopf 0,0)
            if (/(^|\/)artifacts\/entwurf\/[\w-]+\/_az-[\w.-]+\.html$/.test(String(p).replace(/\\/g, "/"))) return d;
            const fp = path.join(root, p);
            try {
                gelesen.set(fp, d ? fs.statSync(fp).mtimeMs : null);
            } catch {
                gelesen.set(fp, null);
            }
            return d;
        },
    });
    await seiten.lausche(0);
    const ZIEL = ablage(`studio-${STUDIO_TUER}.ziel.json`), REIHE = ablage(`studio-${STUDIO_TUER}.reihe.json`); // prettier-ignore
    const BILD = ablage(`studio-${STUDIO_TUER}.jpg`), ZUG = ablage(`studio-${STUDIO_TUER}.zug.json`); // prettier-ignore
    const sag = (t) => console.log(`[studio] ${new Date().toISOString()} ${t}`);
    // DIE GESTOSSENE ZEILE DER BÜHNE (werk20, `SW_LIB().STROM_BINDUNG`): NUR an den Halter dieses Studios (Koordinator 14:13: „ein
    // Studio ist dein Werktisch — jede Zeile weckt mich, Last am falschen Ort“; an den Koordinator stößt nur eine WELT-Tür)
    // DER ZUG IST SEIN EIGENER TÄTER (Koordinator 14:13, 4474: „HAUPT-FADEN gehalten 22,6 s · ohne Tausch“ — gemessen: 22,6 s fielen in
    // Zug 6 (öffnen, Laden 24,7 s), 19,2 s und „Dreiecke 3 Mio → 19,7 Mio → 187“ in Zug 7 (Sichten 20,7 s) — der Halter selbst hielt die
    // Seite): eine Zeile während eines Zugs (und `ZUG_NACHKLANG_MS` danach) stößt nie, sie steht in der Antwort DIESES Zugs mit ihm als Täter
    const ZUG_NACHKLANG_MS = 6000;
    let zugJetzt = null, zugEnde = 0; // prettier-ignore
    const stromStoss = (zeile) => {
        const W = WL();
        if (zugJetzt || Date.now() - zugEnde < ZUG_NACHKLANG_MS) {
            const o = zugJetzt;
            const wer = o ? `Täter: Zug ${o.nr} (${o.grund}) dieses Halters, nach Schritt ${Object.keys(o.schritte || {}).pop() || "Beginn"}` : "Nachklang des letzten Zugs dieses Halters"; // prettier-ignore
            if (o) (o.strom = o.strom || []).push(`${zeile} · ${wer}`);
            return void sag(`STROM im Zug (stößt nicht): ${zeile} · ${wer}`);
        }
        let t = null;
        try {
            t = letzter && letzter.getauscht && letzter.getauscht.length ? { autor: autorName() || "studio", was: `Zug ${letzter.nr}: ${letzter.getauscht.join(", ")}`, um: Date.parse(letzter.wann) } : null; // prettier-ignore
        } catch {
            /* vor dem ersten Zug */
        }
        const w = SW_LIB().stromWort(zeile, { ort: `studio ${z.name || "?"} :${STUDIO_TUER}`, tausch: t, halter: autorName() || "werkbank", jetzt: Date.now() }); // prettier-ignore
        if (w.still) return sag(`${w.text} — still: ${w.still}`);
        const an = [autorName() || "werkbank"];
        sag(`${w.text} → ${an.join(", ")}`);
        try {
            W.wortAnhaengen([{ w: W.wortNeu({ von: "strom", geraet: W.geraetHier(), an, text: w.text, stoss: true }, Date.now()) }]);
        } catch (e) {
            sag(`STROM: das Wort fiel (${fehlerText(e).split("\n")[0]})`);
        }
    };
    const BAUM = path.basename(root);
    if (!/^[\w-]+$/.test(BAUM)) throw new Absage(`studio: der Name des Baums „${BAUM}“ taugt nicht als Pfad (nur Buchstaben, Ziffern, - und _)`);
    const ID = STUDIO_REITER(STUDIO_TUER), RAHMEN = `werkstatt-${ID}`; // prettier-ignore
    const PRAEFIX = `/__baum/${BAUM}`;
    const fehler = [];
    let geworfen = 0;
    let ersterWurf = null;
    let geladenWarter = null;
    let zu = false;
    let rahmenId = null;
    const kontexte = new Map(); // die Ausführungs-Kontexte (Haupt-Welt je Rahmen): `sitzung|id` → frameId
    const meinKontext = (s, id) => kontexte.get(`${s}|${id}`) === rahmenId && rahmenId !== null;
    const wegKontexte = (s) => [...kontexte.keys()].filter((k) => k.startsWith(s + "|")).forEach((k) => kontexte.delete(k));
    // DIE VERBINDUNG ZUR WELT-SEITE ist ein Zustand, kein Einmal (studio1 6.12.: die Heilung der Meister-Welt — „Browser und Seite neu“,
    // die Übergabe der Tür — riss sie, der Halter starb daran im `schluss` und ließ seine Tür als Leiche stehen): `anschliessen` hängt
    // sich an die Welt-Seite des LEBENDEN Browsers der Hauptwerkbank; reißt sie, sucht der Halter sie im Takt STUDIO_WIEDER_TAKT_MS
    // neu und fährt danach EINEN Zug („Wiederkehr“) — findet er sie binnen STUDIO_WIEDER_MS nicht, schließt er laut mit dem Grund.
    // Band: der Vite-Client pingt nach „server connection lost“ alle 1000 ms (client.ts `waitForSuccessfulPing`) und lädt dann neu
    let A = null; // { cdp, ende, offen } der lebenden Verbindung
    let S = null; // die Sitzung an der Welt-Seite
    // DER RAHMEN IN SEINEM EIGENEN PROZESS (takt 11; Schöpfer 6.12.: „ihr habt das system wieder umgangen statt es robuster zu
    // machen“ — das eigene Fenster b915a76f fiel): ein Rahmen derselben Site wie die Welt teilt ihren Prozess und Haupt-Faden (Chromium
    // Site Isolation: Site = Schema + eTLD+1, der Port zählt nicht) — lud die Welt, wartete jeder Zug bis 180 s und lud danach neben
    // ihr (GTX: Speichern → Bild 45,8 · 66,6 · 140,8 · 274,9 s). Der Rahmen lädt darum vom Statik-Server DIESES Halters unter dem
    // Zwilling-Namen der Welt (`ORT`: localhost ↔ 127.0.0.1, eine andere Site): Chrome gibt ihm einen eigenen Renderer (out-of-process
    // iframe), er bleibt ein Reiter der Werkstatt in IHREM Browser. `SR` ist seine Sitzung (Target.setAutoAttach an der Welt-Seite,
    // angehalten, bis die Haken stehen); jeder Schritt des Zugs spricht mit ihr, nie mit dem Haupt-Faden der Welt
    let SR = null;
    let ORT = null;
    const haken = { reise: null }; // das Reise-Skript des laufenden Ladens: steht es, bevor der Rahmen seine Sitzung hat, setzt sie es
    let ursprung = null;
    let weltZiel = null;
    const verbindung = { steht: false, seit: Date.now(), grund: "noch nicht verbunden", wieder: 0 };
    // DAS EINE TOR IN DIE SEITE (A239): jeder Code, den der Halter reicht, geht durch die Ratsche der CSP (referenz-bogen torDerSeite) —
    // ein Bau aus Text nach dem ersten await steht ROT mit seinem Namen, bevor die Seite ihn als EvalError ohne Täter verschluckt
    const cdp = (m, p, s, frist) => {
        const nerv = m === "Runtime.evaluate" || m === "Page.addScriptToEvaluateOnNewDocument" ? RB_LIB().torDerSeite(m, p) : null;
        if (nerv) return Promise.reject(new Error(nerv));
        return A ? A.cdp(m, p, s, frist) : Promise.reject(new Error(`studio: ${m} ohne Verbindung — ${verbindung.grund}`)); // prettier-ignore
    };
    // der Haken vor dem ersten Skript — nur im obersten Dokument der Rahmen-Sitzung (`SR`), nie in einem Rahmen des Studios
    const nurImRahmen = (code) => `if (window.name === ${JSON.stringify(RAHMEN)}) { ${code} }`;
    // DIE SITZUNG DES RAHMENS (`Target.attachedToTarget` an der Welt-Seite, angehalten): ist es unser Rahmen (die Kennung des Ziels
    // ist die des Rahmens im Baum der Welt), stehen erst die Haken (STUDIO_INSTALL, die Reise), dann läuft er; jedes fremde Ziel läuft
    // sofort weiter und wird losgelassen
    const rahmenSitzung = async (p) => {
        const s = p.sessionId;
        // hängt der Rahmen an, bevor der Halter seine Kennung kennt (die Welt lud neu, ihre Werkstatt stellt den Reiter von selbst
        // wieder her), ist er am ORT erkennbar: nur dieser Halter liefert unter dem Zwilling-Namen — losgelassen käme er nie wieder
        if (rahmenId === null && p.targetInfo.type === "iframe" && ORT && String(p.targetInfo.url || "").startsWith(ORT + "/")) rahmenId = p.targetInfo.targetId; // prettier-ignore
        if (p.targetInfo.type !== "iframe" || p.targetInfo.targetId !== rahmenId) {
            if (p.targetInfo.type === "iframe") sag(`ein Rahmen-Ziel ${p.targetInfo.targetId} (${String(p.targetInfo.url || "ohne Adresse").slice(0, 80)}) ist nicht meiner (${rahmenId}) — losgelassen`); // prettier-ignore
            await cdp("Runtime.runIfWaitingForDebugger", {}, s).catch(() => {});
            return void cdp("Target.detachFromTarget", { sessionId: s }).catch(() => {});
        }
        SR = s;
        try {
            for (const x of ["Page.enable", "Runtime.enable", "Network.enable"]) await cdp(x, {}, s);
            await cdp("Page.addScriptToEvaluateOnNewDocument", { source: nurImRahmen(`(${STUDIO_INSTALL})()`) }, s);
            // DIE STRÖMUNG VON INNEN (werk20): die Wache der Bühne und ihre Bindung — die Zeile kommt als `Runtime.bindingCalled` (`hoerer`)
            await cdp("Runtime.addBinding", { name: SW_LIB().STROM_BINDUNG }, s);
            await cdp("Page.addScriptToEvaluateOnNewDocument", { source: nurImRahmen(SW_LIB().STROM_WACHE_INSTALL({ quelle: "studio" })) }, s);
            if (haken.reise) haken.reise.id = (await cdp("Page.addScriptToEvaluateOnNewDocument", { source: haken.reise.source }, s)).identifier; // prettier-ignore
        } catch (e) {
            fehler.push(`[Rahmen] die Haken standen nicht: ${fehlerText(e).split("\n")[0]}`);
        }
        await cdp("Runtime.runIfWaitingForDebugger", {}, s).catch(() => {});
    };
    const anschliessen = async () => {
        const B = await browserAnschluss(meister, "studio");
        try {
            // DIE WELT-SEITE (die eine Seite im Browser der Hauptwerkbank, `istWeltSeite`): flach anhängen — der Halter spricht nur mit
            // seinem Rahmen (Kontext und Netz des Rahmens), nie mit der Welt selbst, außer über die Werkstatt (`_werkstatt…`)
            const { targetInfos } = await B.cdp("Target.getTargets");
            const ws = targetInfos.find((t) => t.type === "page" && istWeltSeite(t.url));
            if (!ws) throw new Error(`studio: keine Welt-Seite im Browser der Hauptwerkbank :${meister} (${targetInfos.map((t) => t.type + " " + t.url).join(" | ").slice(0, 200)})`); // prettier-ignore
            const u = new URL(ws.url);
            if (!/^(localhost|127\.0\.0\.1)$/.test(u.hostname)) throw new Error(`studio: die Welt-Seite ${u.origin} steht nicht auf diesem Gerät (localhost oder 127.0.0.1) — der Rahmen braucht den Zwilling-Namen für seinen eigenen Prozess`); // prettier-ignore
            const { sessionId } = await B.cdp("Target.attachToTarget", { targetId: ws.targetId, flatten: true });
            B.hoere((d) => B === A && hoerer(d));
            [A, S, SR, ursprung, weltZiel] = [B, sessionId, null, u.origin, ws.targetId];
            ORT = `http://${u.hostname === "localhost" ? "127.0.0.1" : "localhost"}:${seiten.address().port}`;
            kontexte.clear();
            rahmenId = null;
            for (const x of ["Page.enable", "Runtime.enable", "Network.enable"]) await cdp(x, {}, S);
            await cdp("Fetch.enable", { patterns: [{ urlPattern: `${ursprung}${PRAEFIX}/*`, requestStage: "Request" }] }, S);
            await cdp("Target.setAutoAttach", { autoAttach: true, waitForDebuggerOnStart: true, flatten: true }, S);
            Object.assign(verbindung, { steht: true, seit: Date.now(), grund: null });
            jsonAb(ZIEL, { reiter: ID, welt: weltZiel, pid: process.pid, meister });
        } catch (e) {
            if (A === B) A = null;
            B.ende();
            throw e;
        }
    };
    // der Riss: die Verbindung ist weg (der Browser schloss sie, die Welt-Seite ging zu) — suchen, nie sterben, solange die Frist läuft
    let suche = null;
    const riss = (grund) => {
        if (zu || suche) return;
        const alt = A;
        A = null;
        if (alt) alt.ende();
        Object.assign(verbindung, { steht: false, seit: Date.now(), grund });
        sag(`die Verbindung riss: ${grund} — der Halter sucht die Welt-Seite neu (alle ${STUDIO_WIEDER_TAKT_MS} ms, höchstens ${STUDIO_WIEDER_MS / 1000} s)`); // prettier-ignore
        suche = (async () => {
            let letzt = null;
            for (let n = 0; n * STUDIO_WIEDER_TAKT_MS < STUDIO_WIEDER_MS && !zu; n++) {
                await sleep(STUDIO_WIEDER_TAKT_MS);
                try {
                    await anschliessen();
                    verbindung.wieder++;
                    sag(`wieder verbunden nach ${((Date.now() - verbindung.seit) / 1000).toFixed(1)} s (${grund})`);
                    return true;
                } catch (e) {
                    letzt = fehlerText(e).split("\n")[0];
                }
            }
            await schluss(`die Welt-Seite kam binnen ${STUDIO_WIEDER_MS / 1000} s nicht zurück (${grund}; zuletzt: ${letzt || "-"})`, 1);
            return false;
        })().finally(() => (suche = null));
        // die Wiederkehr: EIN Zug am neuen Anschluss (der Reiter entsteht neu, das Bild steht wieder) — wie Vite nach dem Ping neu lädt
        suche.then((ok) => ok && z.name && inKette(() => zug("Wiederkehr"), "Zug Wiederkehr").catch((e) => sag(`Zug brach: ${fehlerText(e)}`)));
    };
    // jedes Glied der Kette wartet, solange der Halter sucht (die Suche endet verbunden oder mit `schluss`), nie länger
    const verbunden = async () => {
        if (suche) await suche;
        if (!A) throw new Error(`studio: keine Verbindung zur Welt-Seite — ${verbindung.grund}`);
    };
    // die Welt-Seite fragen (nur die Werkstatt: `anazhRealm._werkstatt…`)
    const welt = async (ausdruck) => {
        const r = await cdp("Runtime.evaluate", { expression: `(() => { const r = window.anazhRealm; if (!r || typeof r._werkstattOeffne !== "function") throw new Error("die Welt trägt keine Werkstatt der Studios (_werkstattOeffne) — ihr Stamm ist älter als dieser Halter"); return ${ausdruck}; })()`, returnByValue: true }, S); // prettier-ignore
        if (r.exceptionDetails) throw new Error(studioCdpFehler(r.exceptionDetails));
        return r.result.value;
    };
    // DER SCHLUSS ENDET IMMER (studio1 6.12.: er wartete auf eine Frage an der toten Verbindung und kam nie zu `process.exit`): das
    // Aufräumen in der Seite hat SCHLUSS_MS, danach endet der Prozess — mit Exit 1, wenn er nicht auf Wunsch schloss
    const schluss = async (grund, code = 0) => {
        if (zu) return;
        zu = true;
        sag(`schließt: ${grund}`);
        const raeumen = (async () => {
            await welt(`r._werkstattSchliesse(${JSON.stringify(ID)})`).catch(() => {});
            await cdp("Fetch.disable", {}, S).catch(() => {});
            await cdp("Target.detachFromTarget", { sessionId: S }).catch(() => {});
        })();
        await Promise.race([raeumen, sleep(STUDIO_SCHLUSS_MS)]);
        try {
            fs.unlinkSync(ZIEL);
        } catch {}
        if (A) A.ende();
        process.exit(code);
    };
    // DIE AUSLIEFERUNG DES BAUMS: jede Anfrage unter `/__baum/<baum>/` aus dem Statik-Server dieses Baums (dort steht, was der Rahmen
    // las — der Takt der Echtzeit liest `gelesen`), mit dessen Köpfen; bricht sie, scheitert die Anfrage laut im Rahmen (Fehler-Zeile)
    const liefere = (p) => {
        const u = new URL(p.request.url);
        const weg = u.pathname.slice(PRAEFIX.length) + u.search;
        const nein = (e) => (fehler.push(`[Auslieferung] ${weg}: ${e.message}`), cdp("Fetch.failRequest", { requestId: p.requestId, errorReason: "Failed" }, S).catch(() => {})); // prettier-ignore
        http.get({ host: "127.0.0.1", port: seiten.address().port, path: weg || "/" }, (res) => {
            const teile = [];
            res.on("data", (c) => teile.push(c));
            res.on("end", () => cdp("Fetch.fulfillRequest", { requestId: p.requestId, responseCode: res.statusCode, responseHeaders: Object.entries(res.headers).map(([name, value]) => ({ name, value: String(value) })), body: Buffer.concat(teile).toString("base64") }, S).catch(nein)); // prettier-ignore
        }).on("error", nein);
    };
    const hoerer = (d) => {
        if (d.method === "__zu") return void riss("der Browser der Hauptwerkbank schloss die Verbindung");
        if (d.method === "Target.detachedFromTarget" && d.params && d.params.sessionId === S) return void riss("die Welt-Seite ging zu");
        if (d.method === "Target.detachedFromTarget" && d.params && d.params.sessionId === SR) return void ((SR = null), wegKontexte(d.params.sessionId)); // prettier-ignore
        if (d.sessionId !== S && (!SR || d.sessionId !== SR)) return;
        const s = d.sessionId;
        const p = d.params || {};
        if (d.method === "Fetch.requestPaused") return void liefere(p);
        if (d.method === "Target.attachedToTarget" && s === S) return void rahmenSitzung(p);
        if (d.method === "Runtime.bindingCalled" && s === SR && p.name === SW_LIB().STROM_BINDUNG) return void stromStoss(String(p.payload || ""));
        if (d.method === "Runtime.executionContextCreated" && p.context.auxData && p.context.auxData.isDefault) kontexte.set(`${s}|${p.context.id}`, p.context.auxData.frameId); // prettier-ignore
        else if (d.method === "Runtime.executionContextDestroyed") kontexte.delete(`${s}|${p.executionContextId}`);
        else if (d.method === "Runtime.executionContextsCleared") wegKontexte(s);
        else if (d.method === "Runtime.exceptionThrown" && meinKontext(s, p.exceptionDetails.executionContextId)) (geworfen++, (ersterWurf = ersterWurf || studioCdpFehler(p.exceptionDetails)), fehler.push(studioCdpFehler(p.exceptionDetails))); // prettier-ignore
        else if (d.method === "Runtime.consoleAPICalled" && p.type === "error" && meinKontext(s, p.executionContextId)) {
            const t = (p.args || []).map((a) => (a.value !== undefined ? a.value : a.description || "")).join(" ");
            if (!/favicon|^Failed to load resource/.test(t)) fehler.push(("[konsole] " + t).slice(0, 300));
        } else if (d.method === "Network.responseReceived" && p.frameId === rahmenId && p.response && p.response.status >= 400 && !/favicon/.test(p.response.url)) // prettier-ignore
            fehler.push(`[${p.response.status}] ${p.response.url.replace(/^https?:\/\/[^/]+/, "")}`);
        else if (d.method === "Page.frameStoppedLoading" && p.frameId === rahmenId && geladenWarter) geladenWarter();
        else if (d.method === "Page.frameNavigated" && s === S && p.frame && !p.frame.parentId) {
            try {
                weltNeu();
            } catch (e) {
                sag(`die Welt-Seite lädt neu, bevor der Halter stand: ${fehlerText(e).split("\n")[0]}`); // vor dem ersten Reiter gibt es keinen
            }
        }
    };
    // DIE WELT-SEITE LÄDT NEU (Heilung, „LÄDT NEU“ eines Tauschs): der Halter bleibt angehängt (kein `detachedFromTarget`), aber Rahmen,
    // Reiter und Kachel der Werkstatt sind fort. Bis 6.12. merkte er es nur als `executionContextsCleared` und öffnete nichts — der
    // Reiter kam erst mit dem nächsten Speichern, und ein Zug, der ins Laden fiel, stand ROT wegen der Welt. Jetzt: das Laden zählt
    // (`weltLadungen`), ein wartendes Laden des Rahmens endet sofort, und EIN Glied öffnet den Reiter wieder, sobald die Welt steht
    let weltLadungen = 0;
    let weltSeit = 0;
    let weltWieder = null;
    const weltNeu = () => {
        weltLadungen++;
        weltSeit = Date.now();
        rahmenId = null;
        z.geladen = 0;
        if (geladenWarter) geladenWarter();
        sag(`die Welt-Seite lädt neu (${weltLadungen}. seit dem Start des Halters) — der Reiter kehrt von selbst zurück, sobald sie steht`);
        if (!z.name || weltWieder) return;
        weltWieder = inKette(async () => {
            const w = await weltSteht("Wiederkehr des Reiters");
            await reiter(z.name);
            await melde({});
            sag(`der Reiter ${ID} steht wieder (${z.name}) — die Welt stand nach ${(w.ms / 1000).toFixed(1)} s${w.grund ? ` (${w.grund})` : ""}`);
        }, "Reiter nach dem Laden der Welt")
            .catch((e) => sag(`der Reiter kehrte nicht zurück: ${fehlerText(e).split("\n")[0]}`))
            .finally(() => (weltWieder = null));
    };
    // STEHT DIE SEITE? Ihre Werkstatt lebt (`_werkstattOeffne`, ein Dokument mit body) — NICHT das erste Weltbild: der Rahmen zieht in
    // seinem eigenen Prozess (`ORT`), der Reiter braucht von der ladenden Welt nur den Platz in ihrer Werkstatt (Koordinator 6.12.: „der
    // Reiter zieht, sobald die Seite steht, nicht erst die Welt“) — gefragt im Takt STUDIO_WIEDER_TAKT_MS, das laufende Glied nennt das
    // Warten (`/akt` glied); nach STUDIO_WELT_MS fährt es trotzdem und sagt es. → { ms, grund } — grund nur, wenn sie nicht stand
    const WELT_STEHT = `(() => { const r = window.anazhRealm; return !!(r && typeof r._werkstattOeffne === "function" && document.body); })()`; // prettier-ignore
    const weltSteht = async (was) => {
        const t0 = Date.now();
        for (;;) {
            const r = await cdp("Runtime.evaluate", { expression: WELT_STEHT, returnByValue: true }, S, 5000).catch(() => null);
            if (r && r.result && r.result.value === true) return { ms: Date.now() - t0, grund: null };
            const n = Date.now() - t0;
            if (n >= STUDIO_WELT_MS) return { ms: n, grund: `die Seite der Welt trug nach ${STUDIO_WELT_MS / 1000} s keine Werkstatt — ${was} fährt trotzdem` }; // prettier-ignore
            if (glied) glied.was = `${was} — wartet auf die Seite der Welt (sie lädt seit ${Math.round((Date.now() - (weltSeit || t0)) / 1000)} s)`;
            await sleep(STUDIO_WIEDER_TAKT_MS);
        }
    };
    // der erste Anschluss sucht wie jeder spätere (studio1 6.12.: die Tür :4496 nannte während einer Heilung kurz kein Profil — der
    // neue Halter starb mit Exit 2, sein Rufer stand ROT), höchstens STUDIO_WIEDER_MS — der Rufer wartet so lange auf die Tür
    for (let n = 1; ; n++) {
        try {
            await anschliessen();
            break;
        } catch (e) {
            if (n * STUDIO_WIEDER_TAKT_MS >= STUDIO_WIEDER_MS) throw e;
            if (n === 1 || n % 10 === 0) sag(`die Welt-Seite steht noch nicht (${fehlerText(e).split("\n")[0].slice(0, 200)}) — der Halter sucht weiter`);
            await sleep(STUDIO_WIEDER_TAKT_MS);
        }
    }
    // der Reiter: öffnen (idempotent — ein freigegebener Rahmen entsteht neu), den Rahmen im Baum der Seite finden
    const reiter = async (name) => {
        const o = await welt(`r._werkstattOeffne(${JSON.stringify({ id: ID, name, welt: `__baum/${BAUM}/${studioSeite(name)}`, baum: BAUM, macher: autorName() || null, neutral: true, src: false, zieht: true })})`); // prettier-ignore
        // DER RAHMEN STEHT IN SEINEM EIGENEN PROZESS (studio 4, 6.12.: Zug 28 der schmiede stand ROT „der Rahmen steht nicht im Baum der
        // Welt-Seite“, 7 s nach Zug 27 — Rahmen und Reiter standen, die Welt hielt nur ihn): ein geladener Rahmen ist ein Ziel eigener
        // Sitzung (`SR`, out-of-process iframe), und der Baum der Welt-Seite nennt ihn nicht mehr — die Kennung seines Ziels IST die des
        // Rahmens. Steht er noch (nicht neu), bleibt die Kennung; nur ein neuer Rahmen wird im Baum gesucht
        if (!o.neu && rahmenId && SR) return o;
        await rahmenHolen();
        return o;
    };
    // DEN RAHMEN HOLEN (huelle 6.12., Fund 39af794996 und Fernost Zug 169/170: „steht nicht im Baum der Welt-Seite“ / „trägt keinen
    // Kontext“ — nach dem Neuladen der Welt, im zweiten Zug je Halter und im Bild mit Pose): der Baum der Welt-Seite nennt einen
    // Rahmen im eigenen Prozess NICHT, und ein Ziel, das anhing, bevor der Halter seine Kennung kannte, ließ `rahmenSitzung` für immer
    // los. Darum: die Kennung nennt das Element selbst (`DOM.describeNode` → frameId, auch für einen Rahmen im eigenen Prozess; der
    // Baum bleibt Rückfall), und fehlt die Sitzung eines solchen Rahmens, hängt der Halter sie nach (`Target.attachToTarget`) — ein
    // Rahmen im Prozess der Welt hat kein Ziel, dann spricht der Zug über die Welt-Seite wie bisher
    const rahmenHolen = async () => {
        let id = null;
        const r = await cdp("Runtime.evaluate", { expression: `document.querySelector(${JSON.stringify(`iframe[name="${RAHMEN}"]`)})` }, S).catch(() => null); // prettier-ignore
        const oid = r && r.result && r.result.objectId;
        if (oid) {
            const d = await cdp("DOM.describeNode", { objectId: oid }, S).catch(() => null);
            cdp("Runtime.releaseObject", { objectId: oid }, S).catch(() => {});
            id = (d && d.node && d.node.frameId) || null;
        }
        if (!id) {
            const such = (b) => (b.frame.name === RAHMEN ? b.frame.id : (b.childFrames || []).map(such).find(Boolean) || null);
            id = such((await cdp("Page.getFrameTree", {}, S)).frameTree);
        }
        if (!id) throw new Error(`studio: der Rahmen ${RAHMEN} steht nicht in der Welt-Seite (weder Element noch Baum)`);
        if (id !== rahmenId) SR = null; // ein anderer Rahmen: die alte Sitzung gehört nicht zu ihm
        rahmenId = id;
        if (SR) return;
        const a = await cdp("Target.attachToTarget", { targetId: id, flatten: true }).catch(() => null);
        if (a && a.sessionId && !SR) await rahmenSitzung({ sessionId: a.sessionId, targetInfo: { type: "iframe", targetId: id } });
    };
    // der Kontext des Rahmens: steht seine Sitzung (`SR`, eigener Prozess), NUR aus ihr — der Kontext des leeren Rahmens im Prozess
    // der Welt (about:blank vor dem ersten Laden) bleibt in ihrer Sitzung stehen, wenn der Rahmen auszieht (huelle 6.12., Zug 149:
    // `lesen` traf about:blank ohne ein Skript, die Seite lud daneben)
    const rahmenKontext = () => {
        const alle = [...kontexte].filter(([, f]) => f === rahmenId).map(([k]) => k.split("|"));
        return (SR && alle.filter((k) => k[0] === SR).pop()) || alle.pop();
    };
    const werte = async (ausdruck, frist) => {
        let k = rahmenKontext();
        if (!k && rahmenId) k = (await rahmenHolen().catch(() => {}), rahmenKontext()); // die Sitzung fiel (Rahmen im eigenen Prozess): nachhängen
        if (!k) throw new Error(`studio: der Rahmen ${RAHMEN} trägt keinen Kontext (nicht geladen?)`);
        const r = await cdp("Runtime.evaluate", { expression: ausdruck, contextId: Number(k[1]), awaitPromise: true, returnByValue: true }, k[0], frist); // prettier-ignore
        if (r.exceptionDetails) throw new Error(studioCdpFehler(r.exceptionDetails));
        return r.result.value;
    };
    // Werte reisen als JSON, Rechner als Quelltext im Ausdruck selbst (`fn`) — nie als Text, den die Seite nach einem `await` erst baut
    const ruf = (f, arg, ...fn) => werte(`(${f})(${[arg === undefined ? "undefined" : JSON.stringify(arg), ...fn.map(String)].join(", ")})`);
    // DER SLAVE HÄLT DEN WIRT NIE AN (studio1 6.12.; Fund am OMEN: ein `--nach` baute 220 Häuser in der Seite, der Haupt-Faden der
    // Meister-Welt stand ≈ 22 s, die Werkbank erklärte sie für tot und lud sie für alle neu): der Rahmen des Studios rechnet im
    // Haupt-Faden der Welt (gleicher Ursprung) — Code des Machers (`--nach`, `--mass`, `eval`, `lesen`) steht darum unter DERSELBEN
    // Wache wie ein Akt der Tür (`WACHE`, `tuerWache`): ein Lebenszeichen der Welt-Seite je pingMs; bleibt es grenzeMs aus, endet die
    // Arbeit (`Runtime.terminateExecution`) und der Zug steht ROT mit Dauer und Griff — die Welt lebt weiter, niemand lädt neu
    // DAS LEBENSZEICHEN KOMMT VON DER WELT (werkzeug1, A78b; Fund am OMEN 13.12.: 6 von 7 Entwürfen fielen mit „hielt den Haupt-Faden
    // der Welt 1.8 s“, gefragt war aber `SR` — der Rahmen in SEINEM Prozess, oben): die Wache fragt die Welt-Seite `S`; teilt der Rahmen
    // ihren Prozess (ohne `SR`), ist es derselbe Faden; steht er im eigenen, schneidet ihn erst RAHMEN_GRENZE_MS (Nielsen 1993: nach
    // 10 s verliert der Wartende den Faden) — eine Seite, die sich festrechnet, hält den Rahmen nie für den nächsten Ruf fest
    const RAHMEN_GRENZE_MS = 10000;
    // DIE GRENZE FOLGT DEM PROZESS, NIE DEM GERÄT (platz5 A134; OMEN 14.12.: `entwurf bild vulkan` (webgpu) hielt die Welt-Seite
    // 1,8 s, der Rahmen stand in SEINEM Prozess — die Welt wartete am GPU-Prozess, den die Pipelines des Entwurfs füllten, kein Skript
    // des Rahmens lief in ihr; der Schnitt bei 1,75 s nahm die Maske, frei wurde nichts): mit eigenem Prozess gilt für beide Fäden
    // RAHMEN_GRENZE_MS, ohne ihn die Grenze der Tür
    const wacheGrenze = (eigen) => (eigen ? RAHMEN_GRENZE_MS : WACHE.grenzeMs);
    const wacheHaupt = async (was, arbeit) => {
        const eigen = !!(SR && SR !== S);
        const faeden = [{ s: S, grenze: wacheGrenze(eigen), wo: "den Haupt-Faden der Welt", ping: null }];
        if (eigen) faeden.push({ s: SR, grenze: RAHMEN_GRENZE_MS, wo: "den Faden seines Rahmens", ping: null });
        let schnitt = null;
        const uhr = setInterval(() => {
            const t = Date.now();
            for (const f of faeden) {
                if (!f.ping) {
                    const q = (f.ping = { seit: t });
                    cdp("Runtime.evaluate", { expression: "0", returnByValue: true }, f.s, 5000).catch(() => {}).finally(() => f.ping === q && (f.ping = null)); // prettier-ignore
                } else if (!schnitt && t - f.ping.seit >= f.grenze) ((schnitt = { ms: t - f.ping.seit, f }), cdp("Runtime.terminateExecution", {}, SR || S).catch(() => {})); // prettier-ignore
            }
        }, WACHE.pingMs);
        try {
            const x = await arbeit();
            if (schnitt) throw new Error("abgebrochen");
            return x;
        } catch (e) {
            if (schnitt) throw new Error(`${was} hielt ${schnitt.f.wo} ${(schnitt.ms / 1000).toFixed(1)} s — abgebrochen an der Grenze ${schnitt.f.grenze / 1000} s, die Welt lebt weiter (teile die Arbeit in Scheiben: je Einheit \`await __scheibe()\` — der EINE Griff der Tür in der Seite, ≤ 40 ms)`); // prettier-ignore
            throw e;
        } finally {
            clearInterval(uhr);
        }
    };
    // die Übersicht der Leiste: Zug · Urteil · Sekunden Speichern → Blatt (Gesetz 3)
    // DAS LETZTE BLATT reist mit (werkstatt-hud `_werkstattKacheln`: die Kachel am Rand der Welt): der Bogen an der festen Adresse, sobald er
    // neu geschrieben ist — EINMAL je Blatt, nie je Meldung
    let blattStand = 0;
    const blattNeu = () => {
        const t = fs.existsSync(BILD) ? fs.statSync(BILD).mtimeMs : 0;
        if (!t || t === blattStand) return {};
        blattStand = t;
        return { blatt: "data:image/jpeg;base64," + fs.readFileSync(BILD).toString("base64") };
    };
    const melde = (felder) => welt(`r._werkstattMelde(${JSON.stringify(ID)}, ${JSON.stringify({ ...felder, ...blattNeu() })})`).catch((e) => sag(`die Leiste nahm die Meldung nicht: ${e.message}`)); // prettier-ignore
    // die Seite zeichnet selbst: zwei gleiche Abzüge nacheinander, höchstens 12 (die Sicht rastet gedämpft ein); der Zug nimmt höchstens
    // 6 (studio1 6.12.: eine Seite, die sich selbst bewegt — Wolken im Shader, der Schwarm —, wird nie gleich: 12 Abzüge kosteten
    // terrain 6,7 s seines Zugs, die Hälfte der Grenze von 10 s).
    // DIE RUHE URTEILT IN DER SEITE (studio 6, 6.12.): die Abzüge vergleichen ihre Pixel dort (`STUDIO_RUHE`: ein Hash über die volle
    // Leinwand je Abzug), kodiert und gereicht wird EIN Bild — bis hier reiste jeder Abzug als Bild durch CDP und wurde als Bild
    // verglichen (fachwerk: Sichten 2,3–2,5 s je Zug für zwei bis drei Abzüge)
    const ruhigesBild = async (hoechstens = 12, art = "image/png") => {
        const r = await ruf(STUDIO_RUHE, { hoechstens, art, takt: STUDIO_BILDTAKT_MS, schwarz: BLICK_SCHWARZ.max, leer: STUDIO_LEER_SPANNE });
        return { png: Buffer.from(await grossHolen(r.gross), "base64"), gleich: r.gleich, mitte: r.mitte || null };
    };
    // DAS GROSSE BILD REIST IN SCHEIBEN (studio 6, 6.12.; Fund des OMEN 39af794996: „bild --kamera … · Seite steht seit undefined s“,
    // dann „der Browser der Werkbank schloss die Verbindung (Runtime.evaluate)“ — an der Radeon nachgestellt: das PNG der Pose,
    // 1896 × 966, reiste als EINE Antwort von 8 281 950 Zeichen, und der Browser schloss den DevTools-Port; ein Text von 4 000 000
    // Zeichen kam an, einer von 8 300 000 riss die Verbindung): die Seite hält das Bild (`window.__studioGross`), der Halter liest es in
    // Scheiben von STUDIO_SCHEIBE Zeichen. Band: puppeteer liest große Antworten als Strom in Stücken (`IO.read`, Vorgabe-Stück 1 MB)
    const grossHolen = async (n) => {
        let s = "";
        for (let i = 0; i < n; i += STUDIO_SCHEIBE) s += await werte(`window.__studioGross.slice(${i}, ${i + STUDIO_SCHEIBE})`);
        await werte("void (window.__studioGross = null)").catch(() => {});
        return s;
    };
    // der Stand des Baums (Kopf + ungebuchte Dateien): zwei git-Rufe, je ≈ 1 s an der Radeon — sie laufen NEBEN dem Zug, nie in seiner Reihe
    const gitNeben = (...arg) => new Promise((ok) => require("child_process").execFile("git", arg, { cwd: root, maxBuffer: 1 << 24, windowsHide: true }, (e, out) => ok(e ? "" : String(out)))); // prettier-ignore
    const baumStand = async () => {
        // ungebucht heißt auch NEU (platz5 C51): `ls-files -o` unter stamm/ und worlds/ neben dem Diff — eine neue Datei des Gast-Baums stand sonst in keinem Zug
        const [kopf, diff, neu] = await Promise.all([gitNeben("rev-parse", "--short", "HEAD"), gitNeben("diff", "--name-only", "HEAD"), gitNeben("ls-files", "-o", "--exclude-standard", "--", "stamm", "worlds")]); // prettier-ignore
        return { baum: `${path.basename(root)} ${kopf.trim()}`, schmutzig: [...new Set(`${diff}\n${neu}`.split("\n").map((d) => d.trim()).filter(Boolean))] };
    };
    const z = { name: null, query: "", worte: [], werk: null, geladen: 0, last: null };
    // jede Bühne steht und zeichnete n Bilder (höchstens 30 s): vier nach dem Laden (die Pipelines der neuen Seite), EINES nach dem
    // Tausch — gezeichnet vom Warter selbst (`STUDIO_STEHT`), nie erhofft vom Takt des Reiters; → true | die Stufe, an der er stand
    const stehtNach = (n) => `(${STUDIO_STEHT})(${JSON.stringify({ n, frist: 30000 })})`;
    const steht = stehtNach(4);
    // EIN ZUG IST EIN TAUSCH, NIE EIN LADEN (studio 4, 6.12.; Wort des Schöpfers 6.12.: „die werkstatt startet noch zu oft neu, nicht
    // mit hotswaps, wir iterieren noch nicht in echtzeit“ — bis hier lud JEDER Zug die Seite neu: OMEN > 400 Seiten-Ladungen an einem
    // Tag, Radeon schmiede Speichern → Bild 8,9–13,3 s): steht der Rahmen mit seiner Seite, tauscht der Zug die geänderten Dateien
    // IN ihr — der Tausch der Hülle (worlds/huelle/huelle.js `tausch`: der Kern lädt heiß, die Seite nimmt an, Bühne und Kamera
    // bleiben). Geladen wird nur noch, wo der Tausch nicht geht, und die Zeile des Zugs nennt WELCHE Datei und WARUM (`o.kalt`) — das
    // ist die fehlende Fähigkeit beim Namen, nie ein stilles Laden. → { getauscht, ms } | { kalt: [{ datei, grund }] } | { fehler }
    const tauschen = async (dateien) => {
        if (!z.geladen) return { kalt: [{ datei: "-", grund: "der Rahmen trägt noch keine Seite" }] };
        // KEIN BUCH GEÄNDERT, KEIN LADEN (werk20; gemessen 7.12. über alle Studio-Logs des Geräts: 106 von 196 kalten Ladungen waren
        // „Reihe: die Seite entsteht neu“ oder „kein Buch geändert — der Zuruf lädt die Seite“ — dieselbe Seite, dieselben Bytes): die
        // Seite steht, der Zug schießt nur neu
        if (!dateien.length) return { getauscht: [], fehler: [], ms: 0 };
        if (!SR || !rahmenKontext()) return { kalt: [{ datei: "-", grund: "der Rahmen steht nicht (die Werkstatt gab ihn frei, höchstens vier leben)" }] }; // prettier-ignore
        fehler.length = 0;
        geworfen = 0;
        ersterWurf = null;
        const r = await werte(`(async () => { const H = window.AnazhHuelle; if (!H || typeof H.tausch !== "function") return { getauscht: [], kalt: [{ datei: "worlds/huelle/huelle.js", grund: "die Seite trägt keine Hülle mit Tausch" }], fehler: [] }; return H.tausch(${JSON.stringify(dateien)}); })()`, 60000); // prettier-ignore
        if (r.kalt.length) return { kalt: r.kalt, ms: r.ms };
        const t0 = Date.now();
        const st = r.getauscht.length ? await werte(stehtNach(1), 35000).catch((e) => `B.steht warf: ${fehlerText(e).split("\n")[0]}`) : true; // prettier-ignore
        if (st !== true) r.fehler.push(`die Bühne stand nach dem Tausch nicht binnen 30 s (${st})`);
        r.stehtMs = Date.now() - t0;
        return r;
    };
    // DAS LADEN (nur noch kalt, beim Namen — `tauschen` oben ist der Weg jedes Zugs): die Seite neu, bis die Brücke rief und jede Bühne
    // steht, dann die Wörter der Welt
    const laden = async () => {
        const t0 = Date.now();
        const l0 = weltLadungen;
        const weltLud = () => {
            if (weltLadungen !== l0) throw new Error("die Welt-Seite lud neu, während der Rahmen lud — der Zug zählt nicht");
        };
        gelesen.clear();
        fehler.length = 0;
        geworfen = 0;
        ersterWurf = null;
        // das gereichte Werk reist über sessionStorage; OHNE Werk nimmt derselbe Haken es zurück (OMEN 5.12.: `--werk null` trug das
        // alte Werk über jedes Laden weiter — der Haken setzte nur, löschte nie)
        const K = JSON.stringify(STUDIO_REISE);
        // der Rahmen lädt aus dem Statik-Server DIESES Halters unter dem Zwilling-Namen der Welt (`ORT`, eigener Prozess): steht seine
        // Sitzung schon, trägt sie das Reise-Skript; sonst setzt `rahmenSitzung` es, bevor der Rahmen läuft
        await reiter(z.name);
        haken.reise = { source: nurImRahmen(z.werk ? `sessionStorage.setItem(${K}, ${JSON.stringify(JSON.stringify(z.werk))})` : `sessionStorage.removeItem(${K})`), id: null }; // prettier-ignore
        const sr = SR;
        if (sr) haken.reise.id = (await cdp("Page.addScriptToEvaluateOnNewDocument", { source: haken.reise.source }, sr)).identifier;
        // die Stunde der Reihe steht in der Adresse (werk30): eine Reihe zeigt jeden Zug zur Stunde ihres Vorher, die Heimat der Welt nimmt
        // sie ihr nicht (huelle `uhrDerAdresse`; kleid2 8.12.: Vorher Zug 98 nachts, Nachher Zug 105 mittags)
        const qy = RB_LIB().uhrInAdresse(z.query, reihe && reihe.name === z.name ? reihe.uhr : null);
        z.uhrAdresse = qy !== String(z.query || "") ? reihe.uhr : null;
        // (platz5, C51) das Jahr der Reihe steht in der Adresse (`jahrDerReihe`): die Bühne nimmt es vor dem Jahr der Heimat-Welt
        const qj = jahrInAdresse(qy, reihe && reihe.name === z.name ? reihe.jahr : null);
        z.jahrAdresse = qj !== qy ? reihe.jahr : null;
        const url = `${ORT}/${studioSeite(z.name)}${qj ? "?" + qj : ""}`;
        try {
            const geladen = new Promise((ja, nein) => {
                const u = setTimeout(() => ((geladenWarter = null), nein(new Error(`studio: ${url} lud nicht binnen 120 s`))), 120000);
                geladenWarter = () => ((geladenWarter = null), clearTimeout(u), ja());
            });
            // die Frist darf ablaufen, während `Page.navigate` noch hängt (platz51 A239, 17.12.: die Welt rechnete 202 s am Stück, die
            // Frist fiel unbeachtet und riss den Halter ohne Grund-Zeile) — sie wird unten mit ihrem Grund geworfen, nie als Absturz
            geladen.catch(() => {});
            const n = await cdp("Page.navigate", sr ? { url } : { url, frameId: rahmenId }, sr || S);
            if (n.errorText) throw new Error(`studio: ${url} — ${n.errorText}`);
            await geladen;
            // ohne eigene Sitzung spräche jeder Blick mit dem leeren Rahmen im Prozess der Welt (und wartete auf IHREN Faden, 25 s):
            // die Sitzung des ausgezogenen Rahmens nachhängen, bevor der Zug ihn fragt
            if (!SR) await rahmenHolen().catch((e) => sag(`die Sitzung des Rahmens fehlt nach dem Laden: ${fehlerText(e).split("\n")[0]}`)); // prettier-ignore
            if (!SR) fehler.push(`[Rahmen] ${url} lud ohne eigenen Prozess — die Welt-Seite gab ihn nicht als Ziel (Target.setAutoAttach)`);
        } finally {
            const h = haken.reise;
            haken.reise = null;
            if (h.id && SR) await cdp("Page.removeScriptToEvaluateOnNewDocument", { identifier: h.id }, SR).catch(() => {});
        }
        weltLud();
        // DIE BRÜCKE IST EIN ANGEBOT DER HÜLLE, KEINE PFLICHT DES STUDIOS (studio1 6.12.: schwarm und begegnung tragen keine Hülle — jeder
        // ihrer Züge stand 30 s und hieß ROT „die Brücke rief nicht“, obwohl ihre Seite zeichnete): nach dem Laden (jedes klassische
        // Skript lief) sagt der Haken, ob die Seite die Hülle trägt (`window.AnazhHuelle`); nur dann wartet der Zug ≤ 30 s auf
        // `AnazhHuelle.bruecke(…)`, nach dem ersten Wurf noch 1,5 s — und nennt den Wurf als Grund, nie „rief nicht“ allein
        let bruecke = false;
        let huelle = true;
        let huelleDa = false;
        // gezählte Blicke à 100 ms (gate:altlasten Warte-Wand): 300 = 30 s, nach dem ersten Wurf 15 = 1,5 s
        for (let n = 0, nachWurf = 0; n < 300 && nachWurf <= 15; n++) {
            const s = await werte("(() => { const S = window.__studio; return S ? { b: !!S.bruecke, h: !!window.AnazhHuelle } : null; })()").catch(() => null); // prettier-ignore
            huelleDa = huelleDa || !!(s && s.h);
            if ((bruecke = !!(s && s.b))) break;
            if (s && !s.h && !geworfen) {
                huelle = false;
                break;
            }
            if (geworfen) nachWurf++;
            weltLud();
            await sleep(100);
        }
        if (bruecke || !huelle) {
            const st = await werte(steht, 35000).catch((e) => `B.steht warf: ${fehlerText(e).split("\n")[0]}`);
            if (st !== true) fehler.push(`die Bühne stand nicht binnen 30 s (${st})`);
            for (const w of z.worte)
                if (!(await werte(`(() => { const b = window.__studio.bruecke; return b && b.wort ? (b.wort(${JSON.stringify(w)}), true) : false; })()`).catch(() => false))) // prettier-ignore
                    fehler.push(`die ${bruecke ? "Brücke" : "Seite ohne Hülle"} trägt das Wort „${w}“ nicht`);
            if (z.worte.length && bruecke) await werte(steht, 35000).catch(() => {});
        } else fehler.unshift(ersterWurf ? `die Seite warf${huelleDa ? ", bevor die Brücke rief" : ""}: ${ersterWurf}` : "die Seite trägt die Hülle, rief aber binnen 30 s nicht `AnazhHuelle.bruecke(…)` — kein Werk im Studio"); // prettier-ignore
        z.geladen = Date.now();
        sag(`geladen ${url} in ${Date.now() - t0} ms${bruecke ? "" : huelle ? " — ohne Brücke" : " — Seite ohne Hülle (das Bild der Seite)"}`);
        return { url, ladeMs: Date.now() - t0, bruecke, huelle };
    };
    // DIE REIHE (`studio <name> reihe …`): steht einmal, gemerkt in studio-<tür>.reihe.json (ein neuer Halter findet sie und ihr Vorher)
    let reihe = null;
    try {
        reihe = jsonLesen(REIHE);
    } catch {}
    let zugNr = (reihe && reihe.zug) || 0;
    let fertigNr = zugNr;
    let letzter = null;
    try {
        letzter = jsonLesen(ZUG);
    } catch {}
    let ruhe = null;
    // (platz8 A159) die Ruhe des Wegwerf-Studios nach einem Entwurf-Bild: Maske und zweites Foto folgen binnen Sekunden, die Frist eines Bilds ist 60 s
    const ENTWURF_RUHE_MS = 30000;
    const wecke =() => (clearTimeout(ruhe), (ruhe = setTimeout(() => void schluss(`${STUDIO_RUHE_MS / 60000} min ohne Ruf und ohne Zug`), STUDIO_RUHE_MS)));
    // DER ZUG (der EINE Weg, von selbst nach der Ruhe oder auf `reihe`/`tausch`): laden → LAST → --nach → Sichten → --mass → Bogen
    // EIN ZUG FÄLLT NIE WEGEN DER WELT (studio1 6.12.: koerperstudio Zug 2 fuhr 17 s nach einem Neu-Laden der Meister-Welt los und stand
    // ROT 101,4 s, bewohner 9 Zug 9 ROT 101,8 s — dieselbe Kette): er wartet benannt, bis die Welt steht (`weltSteht`); lädt sie WÄHREND
    // des Zugs neu, zählt der Zug nicht (kein Blatt, kein Urteil, keine Meldung) und fährt neu, sobald sie wieder steht — höchstens dreimal
    const zug = async (grund, ab = []) => {
        for (let n = 1; ; n++) {
            const w = await weltSteht(`Zug ${grund}`);
            let o;
            try {
                o = await zugEinmal(grund, ab, w);
            } finally {
                zugJetzt = null;
                zugEnde = Date.now();
            }
            if (!o.weltLud || n >= 3) return o;
            sag(`Zug ${o.nr} (${grund}) fiel in ein Neu-Laden der Welt — er zählt nicht und fährt neu, sobald sie steht`);
        }
    };
    const zugEinmal = async (grund, ab = [], w = { ms: 0, grund: null }) => {
        wecke();
        const l0 = weltLadungen;
        const t0 = Date.now();
        const bs = baumStand();
        const R = reihe && reihe.name === z.name ? reihe : { name: z.name, sichten: [], vorher: {} };
        // Speichern → Bild: vom jüngsten Stand der geänderten Dateien (ohne Änderung: vom Ruf) bis zum Bild auf der Platte
        const gespeichert = Math.max(0, ...ab.map((x) => Number(String(x).split("@").pop().split("#")[0]) || 0)) || t0;
        const o = { nr: ++zugNr, grund, studio: z.name, wann: new Date().toISOString(), gespeichert, getauscht: ab.map((x) => String(x).replace(/@[^@]*$/, "")), fehler: [], schritte: {} }; // prettier-ignore
        zugJetzt = o; // die Wache der Bühne schreibt ab hier in DIESEN Zug (`stromStoss`)
        // die Zeit je Schritt (ms): wo ein Zug seine Sekunden lässt, steht in seiner Zeile
        let tS = t0;
        const schritt = (n) => ((o.schritte[n] = Date.now() - tS), (tS = Date.now()));
        // EIN STUDIO-ZUG KOSTET DAS STUDIO, NIE DIE WELT (studio 5, 6.12.; Wort des Schöpfers 6.12.: „die werkstatt startet noch zu oft
        // neu … sehe das sie bei kontrolle teils mehrere minuten stehen“): bis hier stieß jeder GRÜNE Zug an einem Buch der Welt (und
        // jede Reihe, jeder Zug mit `--welt`) die Probe an der Meister-Welt an — sie hält ihren Loop, tauscht jede ungebuchte Datei des
        // Baums hin und zurück: gemessen fachwerk Zug 52 (nur ein Kommentar in fachwerk-core.js) STOCKER 8 942 ms im Haupt-Faden der
        // Meister-Welt, 23,6 s im Akt, Speichern → Urteil der Welt 37,9 s. Der Rahmen des Studios läuft in seinem EIGENEN Prozess (`ORT`),
        // und eine Bühne der Hülle trägt den Stamm der Welt selbst (huelle `B.tausch`: der Faden und das Buch der Welt, neu am Zug) — das
        // Werk urteilt dort; die Welt urteilt beim Landen (`lande` → die Folge) und auf Zuruf (`studio <name> welt`, `weltHand`), nie je Zug
        o.welt = null;
        // der Weg des Zugs: der Tausch, wo die Seite steht und nur Dateien sich änderten (`Änderung` · `tausch`); eine neue Seite
        // (Reihe, öffnen, andere Parameter, Wiederkehr) lädt — ihr Grund steht in der Zeile wie der jeder kalten Datei
        try {
            // die Reihe an derselben Seite (Name, Parameter, Werk gleich — `tat`) ist ein Zug am Ort wie die Änderung, nie ein Laden
            const t = grund === "Änderung" || grund === "tausch" || grund === STUDIO_REIHE_AM_ORT ? await tauschen(o.getauscht) : { kalt: [{ datei: "-", grund: `${grund}: die Seite entsteht neu` }] }; // prettier-ignore
            // der gebrochene Tausch (nichts getauscht, ein Fehler) lädt die Studio-Seite mit Datei und Grund — nie ein Zug ohne Bild
            const bruch = studioBruchKalt(o.getauscht, t);
            if (bruch.length) t.kalt = bruch;
            if (t.kalt && t.kalt.length) {
                // DAS KALTE LADEN SAGT SICH BEIM SPEICHERN (Koordinator 14:05: „koerperstudio.js lädt kalt: 15 Top-Level-Bindungen“ in
                // derselben Antwort, nie als Fehler nach 25 s): die Zahl der Bindungen je Datei — die Zeile steht im Log, BEVOR das Laden beginnt,
                // und im Zug („KALT …“); sie stößt nicht (der Halter ist ihr Leser, seine Antwort trägt sie)
                o.kalt = t.kalt.map((k) => {
                    if (!/Top-Level/.test(k.grund) || k.datei === "-") return k;
                    let n = null;
                    try {
                        n = topLevelBindungen(fs.readFileSync(path.join(root, k.datei), "utf8"));
                    } catch {
                        /* die Datei liegt nicht im Baum: der Grund der Hülle allein */
                    }
                    return n == null ? k : { ...k, grund: `${n} Top-Level-Bindungen (const · let · class) — ein zweites Laden bindet sie nicht neu` };
                });
                if (o.kalt.some((k) => k.datei !== "-")) sag(`Zug ${o.nr} lädt kalt: ${o.kalt.filter((k) => k.datei !== "-").map((k) => (k.datei === "-" ? k.grund : `${path.basename(k.datei)}: ${k.grund.split(" — ")[0]}`)).join(" · ")}`); // prettier-ignore
                Object.assign(o, await laden());
                o.weg = "laden";
            } else {
                // ein Tausch ohne getauschtes Buch, der einen Fehler trägt, BRACH — „kein Buch geändert“ hieß bis hier auch der Zug, dessen
                // Stamm-Buch der Tausch nicht erreichte (garage :4472 9.12., stamm/siedlung-ort.js)
                o.weg = studioZugWeg(t); // getauscht, aber ein Stoff warf im Bild: `stoff` (huelle `B.bild`, FEHLER STOFF)
                o.tauschMs = t.ms;
                o.stehtMs = t.stehtMs;
                o.tauschNs = t.getauscht.map((x) => x.ns);
                o.fehler.push(...(t.fehler || []));
                // DER HALBE ZUG IST ROT (platz5 A41, `studioZugGanz`): das Buch, das die Hülle nicht tauschte, steht mit Namen im Zug —
                // `getauscht` nennt nur, was getauscht IST, der Rest ist ein FEHLER (der Wächter antwortet mit Code 1)
                if (o.weg === "tausch" || o.weg === "stoff") {
                    o.gewollt = o.getauscht.length;
                    o.halb = studioZugGanz(o.getauscht, t);
                    if (o.halb.length) {
                        const fehlt = new Set(o.halb.map((h) => h.datei));
                        o.getauscht = o.getauscht.filter((d) => !fehlt.has(d));
                        o.fehler.push(...o.halb.map((h) => `ZUG HALB: ${h.datei} nicht getauscht — ${h.grund}`));
                    }
                }
                z.geladen = z.geladen || Date.now();
            }
        } catch (e) {
            // DER TAUSCH BRACH, DIE SEITE LUD NICHT (speichern1 9.12.: Zug 2 an :4472 hieß „lud die Seite — KALT ohne Grund“, als die Seite
            // binnen 60 s nicht antwortete): der Weg heißt beim Namen, nie ein kaltes Laden, das nicht stattfand
            o.weg = o.weg || (o.kalt && o.kalt.length ? "laden" : "brach");
            o.fehler.push(fehlerText(e).split("\n")[0]);
        }
        // dieses Speichern ist gefahren: sein Stand gilt als gelesen, auch wenn der Tausch brach (`studioGelesenNach`)
        if (o.weg !== "laden") studioGelesenNach(gelesen, ab);
        // DIE STUNDE DER REIHE (werk30; platz6 C61 `stundeDerReihe`): der erste Zug einer Reihe ohne `--uhr` stellt die Stunde der Sonne
        // ihrer Referenz (die Höhe el der Spalte LICHT auf der Bahn der Bühne), sonst den Mittag — nie die Stunde der Heimat (nachts: die
        // Seite schwarz); nennt die Adresse sie nicht, lädt er EINMAL mit ihr (`uhrInAdresse` in `laden`), ab da steht jeder Zug dort
        if (R === reihe && R.uhr == null && !o.fehler.length) {
            const d0 = (R.neben || []).find((d) => fs.existsSync(d));
            let licht = null;
            try { licht = d0 ? (require("./referenz.cjs").poseZumBild(root, require("crypto").createHash("sha256").update(fs.readFileSync(d0)).digest("hex")) || {}).licht || null : null; } catch (e) { licht = null; } // prettier-ignore
            // (werkzeug2, A26) die Sonne der Referenz: ein sicheres LICHT der Hand, sonst Ort und Tag der Aufnahme über `bahnImJahr`
            const sr = sonneDerReferenz(licht, R.zeilen);
            let so = sr.ort ? await ruf(STUDIO_SONNE_DER_REFERENZ, sr.ort).catch((e) => ({ fehlt: fehlerText(e).split("\n")[0] })) : null; // prettier-ignore
            // (werkzeug2, A26) eine Kamera-Uhr, die die Sonne in die Nacht stellt, prüft das Foto selbst: ist es taghell, reißt der Nerv
            // und die Reihe nimmt den wahren Mittag des Tags — nie eine Nacht-Bühne aus einer falschen Uhr
            if (so && so.el < -6 && sr.ort.uhr != null) {
                const hell = await ruf(STUDIO_HELLE_DER_REFERENZ, { bild: `data:image/${/\.png$/i.test(d0) ? "png" : "jpeg"};base64,${fs.readFileSync(d0).toString("base64")}` }).catch((e) => ({ fehlt: fehlerText(e).split("\n")[0] })); // prettier-ignore
                const nerv = uhrWiderBild(so.el, hell.l, path.basename(d0));
                if (nerv) {
                    sr.ort.uhr = null;
                    sr.grund = sr.grund.replace(/ \d{1,2}:\d{2} \([^)]*\)/, ", wahrer Mittag") + ` · ${nerv}`;
                    so = await ruf(STUDIO_SONNE_DER_REFERENZ, sr.ort).catch((e) => ({ fehlt: fehlerText(e).split("\n")[0] })); // prettier-ignore
                } else if (hell.l != null) sr.grund += ` · das Foto trägt L* ${hell.l}, die Nacht der Uhr steht`;
            }
            if (so && Number.isFinite(so.az)) sr.grund += ` · Azimut der Sonne ${so.az}° von Nord (die Blickrichtung des Fotos offen ohne LICHT der Hand)`; // prettier-ignore
            // (platz3 A71, platz1 C8) ist die Referenz das bild.jpg eines Entwurfs, fragt die Reihe das Licht SEINER Seite, nie ein Datum
            // (`sonneDerSeite`: Sonne der Bühne, auch ohne Kamera, sonst die Beleuchtungsstärke ihres Himmels) — nie verweigert, wo sie eines trägt
            const ebL = !Number.isFinite(sr.el) && d0 && path.basename(d0) === "bild.jpg" ? require("./entwurf-saug.cjs").entwurfBuehne(path.basename(path.dirname(d0)), path.dirname(path.dirname(d0))) : null; // prettier-ignore
            const sS = ebL ? sonneDerSeite(ebL, ebL.html && fs.existsSync(ebL.html) ? fs.readFileSync(ebL.html, "utf8") : "") : null; // prettier-ignore
            const elE = sS && Number.isFinite(sS.el) ? sS.el : null;
            const el = Number.isFinite(sr.el) ? sr.el : elE != null ? elE : so && Number.isFinite(so.el) ? so.el : null;
            R.sonne = { el, grund: el == null ? [(so && so.fehlt) || sr.fehlt, sS && sS.fehlt].filter(Boolean).join(" · ") : elE != null && !Number.isFinite(sr.el) ? sS.grund : sr.grund, dekl: so ? so.dekl : undefined }; // prettier-ignore
            // eine Referenz ohne sichere Sonne (kein LICHT der Hand, kein Ort und Tag) verweigert beim Namen — nie still die Vorgabe
            // (platz7 C51: die Reihe stand mit 4°, a* +15 kam vom Licht); der Rufer nennt `--uhr` oder die INDEX-Zeile Ort und Tag
            if (el == null && d0) o.fehler.push(`VERWEIGERT Sonne der Reihe: ${R.sonne.grund} — kein Bild neben ${path.basename(d0)} unter einer geratenen Sonne; die INDEX-Zeile nennt „aufgenommen JJJJ-MM-TT“ und „Ort <Breite> N|S“, oder die Reihe trägt --uhr`); // prettier-ignore
            const us = el != null ? await ruf(RB_LIB().SONNEN_UHR_CODE, { el, nahe: 0.4 }).catch(() => null) : null; // prettier-ignore
            const st = stundeDerReihe(null, el == null ? null : { el }, us);
            if (el == null) st.grund += ` — ${R.sonne.grund}`;
            else st.grund += ` (${R.sonne.grund})`;
            const s = st.uhr;
            R.uhr = s;
            R.uhrGrund = st.grund;
            o.sonne = { uhr: s, el: R.sonne.el, dekl: R.sonne.dekl, grund: st.grund };
            if (!o.fehler.length && !/(^|&)uhr=/.test(z.query || "") && z.uhrAdresse !== s)
                try {
                    Object.assign(o, await laden());
                    o.weg = "laden";
                    o.kalt = [...(o.kalt || []).filter((k) => k.datei !== "-"), { datei: "-", grund: `die Reihe hält die Stunde ${s} in der Adresse (${st.grund})` }]; // prettier-ignore
                } catch (e) {
                    o.fehler.push(`die Stunde der Reihe: ${fehlerText(e).split("\n")[0]}`);
                }
        }
        // DIE REIHE STELLT DEN GEGENSTAND DES ENTWURFS (platz3 A71, entwurf-saug.cjs `wahlDesEntwurfs` · `entwurfFremd`; Hartley &
        // Zisserman 2004: ein Abgleich gilt nur zwischen Bildern DESSELBEN Objekts): steht die Reihe neben artifacts/entwurf/<g>/bild.jpg
        // und ohne `--nach`, liest sie, was die Seite zeigt (Sitzungen + `bruecke.werk()`); zeigt sie nicht <g>, spricht sie das Wort der
        // Brücke, das <g> trägt, wartet auf das Stehen und liest ZURÜCK — zeigt sie noch immer ein fremdes Ding, ist die Reihe ROT mit
        // beiden Namen und misst nichts; Maß, Last und Bogen hängen ab hier am Gegenstand des Entwurfs
        const ES = require("./entwurf-saug.cjs");
        // (A136 platz1) trägt die belegte Zeile „Werk <g>“, ist <g> der Gegenstand — auch mit `--nach` und neben einem eigenen Foto
        const gEntwurf = R.werkDerZeile || (R.nach ? null : ES.entwurfAusNeben(R.neben));
        const GEZEIGT = "(() => { const t = []; try { for (const s of (window.__studio || {}).sitzungen || []) { try { const z = s.zustand ? s.zustand() : null; if (z) for (const v of Object.values(z)) if (typeof v === 'string') t.push(v); } catch (e) {} } const w = window.__studio.bruecke && window.__studio.bruecke.werk ? window.__studio.bruecke.werk() : null; if (w) t.push(w.kind || w.art || '', w.preset || w.rezept || ''); } catch (e) {} return t.filter(Boolean).join(' '); })()"; // prettier-ignore
        o.gegenstand = null;
        if (gEntwurf && o.weg !== "brach") {
            let gezeigt = await werte(GEZEIGT).catch(() => "");
            let wort = null;
            // zeigt die Seite eine Hand-Gestalt mit dem Namen (motorrad_supersport), trägt die Brücke aber die eingebaute Art
            // entwurf_<g> (A102), stellt die Reihe die Art — gleich mit gleich heißt das Werk des Entwurfs, nie sein Zwilling
            // (platz2 A138) nur das EIGENE Wort entwurf_<g> hält die Reihe an — ein fremder Entwurf (galaxien nach
            // fremde-atmosphaeren auf derselben Seite) wird gewechselt, nie als „schon ein Entwurf“ stehen gelassen
            if (!String(gezeigt).split(/\s+/).includes("entwurf_" + gEntwurf)) {
                const dsl = await werte("(() => { try { return (window.__studio.bruecke.dsl || []).map(String); } catch (e) { return []; } })()").catch(() => []); // prettier-ignore
                const eb = ES.entwurfBuehne(gEntwurf);
                const w = ES.wahlDesEntwurfs(gEntwurf, dsl, eb && eb.vorzug);
                if (w && (!ES.gegenstandPasst(gEntwurf, gezeigt) || w === "entwurf_" + gEntwurf)) wort = w;
                if (wort) {
                    await werte(`(() => { const b = window.__studio.bruecke; return b && b.wort ? (b.wort(${JSON.stringify(wort)}), true) : false; })()`).catch(() => false); // prettier-ignore
                    await werte(stehtNach(1), 35000).catch(() => {});
                    gezeigt = await werte(GEZEIGT).catch(() => "");
                }
            }
            const fremd = ES.entwurfFremd(gEntwurf, gezeigt, wort);
            o.gegenstand = { entwurf: gEntwurf, wort, gezeigt: String(gezeigt).slice(0, 120), fremd: !!fremd };
            if (fremd) o.fehler.unshift(fremd);
            // GLEICH MIT GLEICH (platz2 A71, entwurf-saug.cjs `gestaltDesEntwurfs`; Hartley & Zisserman 2004: verglichen wird nur
            // dasselbe Objekt in demselben Maß): trägt der Entwurf ein Maß (buehne.json groesse, Halte aus der Tafel seines Vorzugs),
            // baut die Seite jede Gestalt des Kerns einmal, misst ihre Kiste, und die Reihe stellt den Same der nächsten Gestalt über das
            // Feld der Hülle (`.h-same-feld`, der Weg der Hand) — über 20 % Höhe daneben ist ROT mit beiden Zahlen
            const soll = !fremd ? ES.entwurfMassVon(gEntwurf) : null;
            if (soll && soll.groesse) {
                const GESTALTEN = "(() => { try { const w = window.__studio.bruecke.werk(); const K = Object.keys(window).filter((n) => /^__\\w+Core$/.test(n)).map((n) => window[n]).filter((k) => k && typeof k.buildInstance === 'function' && ((k.AUSSTATTUNG && k.AUSSTATTUNG[w.preset]) || (k.PARAMS_BY_KIND && k.PARAMS_BY_KIND[w.kind])))[0]; if (!K) return null; const A = (K.AUSSTATTUNG && K.AUSSTATTUNG[w.preset]) || {}; const V = A.gestalten | 0; if (!(V > 1)) return null; const T = window.THREE, out = []; for (let g = 1; g <= V; g++) { const i = K.buildInstance(w.preset, g, 2); i.updateMatrixWorld(true); const b = new T.Box3().setFromObject(i), s = b.getSize(new T.Vector3()); const m = typeof K[w.preset + 'Mass'] === 'function' ? K[w.preset + 'Mass'](g) : null; out.push({ gestalt: g, name: m && m.name, groesse: [s.x, s.y, s.z].map((x) => +x.toFixed(2)), halte: m && m.P && m.P.etagen }); i.traverse((o) => { if (o.geometry && o.geometry.dispose) o.geometry.dispose(); }); } return { V, seed: w.seed, out }; } catch (e) { return null; } })()"; // prettier-ignore
                const kg = await werte(GESTALTEN, 20000).catch(() => null);
                const gw = kg && kg.out ? ES.gestaltDesEntwurfs(soll, kg.out) : null;
                if (gw) {
                    gw.vorher = kg.seed;
                    if (gw.gestalt && kg.seed !== gw.gestalt) {
                        for (const s of ES.gestaltSame(gw.gestalt, kg.V)) {
                            await werte(`(() => { const f = document.querySelector('.h-same-feld'); if (!f) return false; f.value = ${s}; f.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`).catch(() => false); // prettier-ignore
                            await werte(stehtNach(1), 35000).catch(() => {});
                            const ist = await werte("(() => { try { return window.__studio.bruecke.werk().seed; } catch (e) { return null; } })()").catch(() => null); // prettier-ignore
                            if (ist === gw.gestalt) { gw.same = s; break; } // prettier-ignore
                        }
                        if (gw.same == null) gw.rot = gw.rot || `GLEICH MIT GLEICH ROT: das Feld der Hülle stellt Gestalt ${gw.gestalt} ${gw.name} nicht (Same ${kg.V} Versuche, steht ${kg.seed})`; // prettier-ignore
                    }
                    o.gestalt = gw;
                    if (gw.rot) o.fehler.unshift(gw.rot);
                }
            }
        }
        schritt(o.weg === "laden" ? "laden" : "tausch");
        // (werkzeug2) das Werk der Reihe ist das Delta der Szene: vor `--nach` merkt die Seite ihre Objekte (`STUDIO_NACH_VOR`), der
        // Ausdruck legt sein Ergebnis roh in window.__studioNachRoh (ein Object3D reist nie als Wert), `STUDIO_LAST` nimmt, was neu kam
        const nachEval = async (was, code) => {
            try {
                return await wacheHaupt(`--${was}`, () => werte(was !== "nach" ? `(async () => { ${code}\n})()\n//# sourceURL=werkbank/studio/${z.name}-${was}.js` : studioNachJs(code, z.name, true), 120000)); // prettier-ignore
            } catch (e) {
                o.fehler.push(`--${was}: ${fehlerText(e).split("\n")[0]}`);
                return undefined;
            }
        };
        if (R.nach) {
            await ruf(STUDIO_NACH_VOR).catch((e) => o.fehler.push(`das Vorher der Szene: ${fehlerText(e).split("\n")[0]}`));
            o.nach = await nachEval("nach", R.nach);
            if (o.nach === undefined) o.nachLeer = true; // JSON trägt kein undefined — die Antwort nennt es beim Namen
        }
        schritt("nach");
        // die Last NACH `--nach`: sie misst das Werk der Reihe (`STUDIO_LAST`), nie still das der Brücke
        try {
            const last = await ruf(STUDIO_LAST, { reihe: !!R.nach, nach: o.nach === undefined ? null : o.nach, studio: z.name });
            if (last) Object.assign(o, { last, lastVor: z.last }), (z.last = last);
        } catch (e) {
            o.fehler.push(`LAST: ${fehlerText(e).split("\n")[0]}`);
        }
        schritt("last");
        // DIE REIHE OHNE WERK VERWEIGERT (platz9, A21a; `studioOhneWerk`): kein Bild, kein Bogen — die Verweigerung steht vorn beim Namen
        const ohneWerk = studioOhneWerk(R.nach, o.last);
        if (ohneWerk) o.fehler.unshift(ohneWerk);
        // DIE PHASE DER REIHE (werk30, der Haken `S.takt`): die Takt-Uhr des Studios steht für Sichten und Referenz auf der Phase des
        // Vorher (der erste Zug nimmt seine, auf 1/60 s gerundet) — danach läuft sie weiter
        let phase = null;
        if (R === reihe)
            phase = await werte(`(() => { const U = (window.__studio || {}).takt; if (!U || !U.stelle) return null; return +U.stelle(${R.phase == null ? "Math.round(U.uhr * 60) / 60" : Number(R.phase)}).toFixed(4); })()`).catch((e) => (o.fehler.push(`die Phase der Reihe: ${fehlerText(e).split("\n")[0]}`), null)); // prettier-ignore
        if (phase != null && R.phase == null) R.phase = phase;
        let sichten = R.sichten && R.sichten.length ? R.sichten : [{ name: "seite" }];
        // (platz5, C51) DIE SEITE ZEIGT DAS WERK DES RUFERS (`studioSeiteDesWerks`): mit `--nach` und ohne `--sichten` rahmt sie
        // window.__g; legte `--nach` keins, verweigert sie beim Namen — nie die Kamera der Bühne unter dem Namen des Werks
        if (R.nach && !(R.sichten && R.sichten.length) && !ohneWerk) {
            const s = await werte(studioSeiteDesWerks(R.fov)).catch(() => null);
            if (s && s.ort) sichten = [{ name: "seite", ort: s.ort, ziel: s.ziel, fov: s.fov || null }];
            else (sichten = []), o.fehler.unshift(STUDIO_SEITE_OHNE_WERK);
        }
        // das Nachher bleibt als Leinwand in der Seite (STUDIO_POSE `merke`); nur die Seite ohne Pose reist als PNG
        const nachher = {};
        for (const v of ohneWerk ? [] : sichten) {
            try {
                if (!v.ort) nachher[v.name] = await ruhigesBild(6, "image/jpeg").then((rb) => ((o.mitte = o.mitte || rb.mitte), { b64: rb.png.toString("base64"), art: "image/jpeg" })); // JPEG: der Kodierer der Seite steht am Haupt-Faden der Welt — ein PNG der vollen Leinwand kostet ihn ein Mehrfaches
                else {
                    const p = await ruf(STUDIO_POSE, { ort: v.ort, ziel: v.ziel, fov: v.fov || R.fov || null, merke: v.name });
                    if (p.fehlt) throw new Error(p.fehlt);
                    nachher[v.name] = { sicht: v.name };
                }
            } catch (e) {
                o.fehler.push(`Sicht ${v.name}: ${fehlerText(e).split("\n")[0]}`);
            }
        }
        schritt("sichten");
        // DAS BENANNTE MASS (werk17): `@name` aus scripts/lib/referenz-bogen.cjs MASSE oder `name=<code>` — der Bogen nennt die Namen
        if (R.mass)
            try {
                const mp = RB_LIB().massPlan(R.mass);
                o.massNamen = mp.namen;
                o.mass = await nachEval("mass", mp.code);
            } catch (e) {
                o.fehler.push(`--mass: ${fehlerText(e).split("\n")[0]}`);
            }
        schritt("mass");
        // DER REFERENZ-BOGEN (werk17, scripts/lib/referenz-bogen.cjs): je Referenz das Werk in ihrer Sicht — EINPASSEN (Umriss gegen
        // Umriss) → STUDIO_POSE in dieser Sicht → ZEICHNEN (Farbe, die zwei Zellen) — vier Werte in einer Zeile, für jedes Studio gleich
        o.referenz = [];
        // die Wahl dieses Zugs: das Werk (Art, Preset, Saat), die Parameter der Seite ohne die Uhr, die Worte, das gereichte Werk
        const nachArt = o.nach && typeof o.nach === "object" ? Object.fromEntries(["kind", "art", "preset", "rezept", "seed"].filter((k) => o.nach[k] != null).map((k) => [k, o.nach[k]])) : {}; // prettier-ignore
        // das Werk der Brücke (`bruecke.werk()`, dasselbe, das die Welt durchs Tor bekommt) — die Last kennt es nur, wo ein Kern es baut
        const bw = await werte("(() => { try { const w = window.__studio.bruecke.werk(); return w ? { kind: w.kind || w.art || null, preset: w.preset || w.rezept || null, seed: w.seed == null ? null : w.seed } : null; } catch (e) { return null; } })()").catch(() => null); // prettier-ignore
        const bwName = bw && bw.kind ? `${bw.kind} ${bw.preset} Same ${bw.seed == null ? "?" : bw.seed}` : null;
        const wahl = { werk: (R.nach && o.last && o.last.werk) || bwName || (o.last && o.last.werk) || null, query: String(z.query || "").split("&").filter((p) => p && !/^(uhr|jahr)=/.test(p)).join("&"), worte: z.worte || [], ...(z.werk ? { gereicht: z.werk } : {}), ...(Object.keys(nachArt).length ? { nach: nachArt } : {}) }; // prettier-ignore
        const la = (R.nach && o.last && o.last.art) || (bw && bw.kind ? bw : null) || (o.last && o.last.art) || {};
        // (platz5, C51) DIE EINGEPASSTE REIHE MISST DAS WERK DES RUFERS (`studioEingepasstOhneWerk`): ohne Werk kein Bogen, die
        // Verweigerung steht vorn; mit `--nach` nimmt das Einpassen nur window.__g, nie was die Szene sonst trägt
        const eingepasstOhne = ohneWerk ? null : studioEingepasstOhneWerk(wahl, R.neben);
        if (eingepasstOhne) o.fehler.unshift(eingepasstOhne);
        // DIE BÜHNE DES ENTWURFS (platz3 A71, scripts/lib/entwurf-saug.cjs `entwurfBuehne`): trägt ein Wort des Werks einen Entwurf mit
        // bild.jpg, ist sein Bild die erste Referenz und seine Kamera die Sicht — ohne Suche, ohne Gedächtnis; die Sonne stellt das Licht
        // die Worte des Werks: Name, Art, Preset, die Wahl des Zugs UND die Wahl der Seite (jede Sitzung `opt.zustand()`, live — Garage
        // presetId, Fachwerk Ausstattung; werkbank-studio-ruhe.cjs STUDIO_INSTALL merkt sie); trifft keines einen Entwurf, sagt die Reihe es
        const wahlSeite = ohneWerk || eingepasstOhne ? "" : await werte("(() => { try { return ((window.__studio || {}).sitzungen || []).map((s) => { try { const z = s.zustand ? s.zustand() : null; return z ? Object.values(z).filter((v) => typeof v === 'string').join(' ') : ''; } catch (e) { return ''; } }).join(' '); } catch (e) { return ''; } })()").catch(() => ""); // prettier-ignore
        // die Worte des GEZEIGTEN, nie der gereichten Wahl (A71: `JSON.stringify(wahl)` fand den Entwurf aus dem, was der Macher reichte,
        // während die Seite gt zeigte — 3 von 3 Reihen nahmen ein fremdes Ding mit Zahl ab); der Entwurf aus `neben` geht vor
        const fremdNeben = !!(o.gegenstand && o.gegenstand.fremd);
        // (platz3 C294) steht die Reihe mit `--nach` neben artifacts/entwurf/<g>/bild.jpg, ist <g> trotzdem die Bühne des Fotos: die
        // Kamera, die das Bild nahm, gilt für jedes Werk daneben (Zug 16: der Frischling neben zerfall stand in der gemerkten Rate-Sicht
        // 285°/0° statt in der des Fotos 7,6°/64,7°, weil „wolf“ keinen Entwurf nennt)
        const worteWerk = [(o.gegenstand && o.gegenstand.entwurf) || ES.entwurfAusNeben(R.neben), z.name, la.kind, la.preset, wahlSeite].filter(Boolean).join(" "); // prettier-ignore
        const EB = ohneWerk || eingepasstOhne || fremdNeben ? null : ES.entwurfBuehne(worteWerk);
        // steht die Kamera der Seite erst zur Laufzeit (kein buehne.json, keine Zahl im Quelltext), trägt die Bühne sie (`userData.sicht`,
        // vom Bauer aus der Kamera der Seite genommen): sie ist die Sicht von bild.jpg (`sichtDerBuehne`) — gesucht wird nur ohne beide
        // die Sicht hängt am Werk des Entwurfs (der Bühne `gruppe`, referenz-bogen WERK_FINDEN `userData.werk`), das auch unter `window.__g`
        // stehen kann: Ort und Ziel gehen in die Koordinaten des Werks, das EINPASSEN klont (__g, wo es Kinder trägt, sonst die Gruppe selbst)
        // (A246) die Kamera, die das Paar zeichnete (`userData.sicht` mit `quelle` EINSTELLUNG, skelett `paarZeichnen`), schlägt die aus
        // dem Quelltext geratene (fluss: „Flanke“ 239 m neben dem Auge der Einstellung) — nur die vermessene Seite (buehne.json) steht darüber
        // — vermessen heißt: buehne.json stammt aus dem Zug des Fotos (entwurf-saug `entwurfBuehne` gibt az · el nur dann; ZWEI KAMERAS
        // lassen sie fehlen, dann ist die Kamera des Paars die Sicht von bild.jpg)
        const seiteVermessen = !!(EB && EB.bild && fs.existsSync(path.join(path.dirname(EB.bild), "buehne.json")) && EB.sicht && Number.isFinite(EB.sicht.az) && Number.isFinite(EB.sicht.el)); // prettier-ignore
        const sichtRoh = EB && !seiteVermessen ? await werte("(() => { const __s = window.__studio || {}, B = (__s.buehnen || [])[0], g = window.__g, hatG = !!(g && g.traverse && g.children && g.children.length); const wo = [hatG ? g : null, B && B.szene].filter(Boolean); let s = null, m0 = null; for (const o of wo) o.traverse((m) => { if (!s && m.userData && m.userData.sicht) (s = m.userData.sicht), (m0 = m); }); if (!s) return { leer: 'kein userData.sicht unter window.__g noch in der Szene der Bühne' }; const t = hatG ? g : m0; t.updateMatrixWorld(true); const V = m0.position.constructor, w = (a) => t.worldToLocal(m0.localToWorld(new V(a[0], a[1], a[2]))).toArray(); return { ort: w(s.ort), ziel: w(s.ziel), fov: s.fov, licht: s.licht || null, quelle: s.quelle || null }; })()").catch((e) => ({ leer: fehlerText(e).split("\n")[0] })) : null; // prettier-ignore
        const sichtLauf = sichtDerBuehne(sichtRoh);
        const sichtB = EB && (!EB.sicht || (sichtLauf && sichtLauf.quelle === "EINSTELLUNG")) ? sichtLauf : null; // prettier-ignore
        if (EB && !EB.sicht && !sichtB) o.fehler.push(`ENTWURF ${EB.gegenstand}: weder die Bühne noch ihr Werk nennen eine Kamera (${(sichtRoh && sichtRoh.leer) || "userData.sicht ohne Ort, Ziel, fov"}) — der Bogen hält, er rät keine Sicht`); // prettier-ignore
        if (!(ohneWerk || eingepasstOhne || fremdNeben)) o.entwurf = ES.entwurfZeile(EB, wahlSeite || la.preset || wahl.werk, ES.entwuerfe());
        const nebenListe = [...new Set([...(EB ? [EB.bild] : []), ...(R.neben || [])].map((d) => path.resolve(root, d)))];
        for (const [i, d] of (ohneWerk || eingepasstOhne || fremdNeben ? [] : nebenListe).slice(0, 3).entries()) {
            try {
                // eine Bühne ohne Kamera reist leer: der Bogen hält mit den fehlenden Feldern beim Namen (referenz-bogen `buehneSichtFehlt`)
                // die Kamera der EINSTELLUNG ersetzt nur die Kamera: Maske und Welt-Foto gehören zu bild.jpg und gehen mit (platz53: „maske.png keine Datei“)
                const ausEntwurf = EB && d === path.resolve(EB.bild) ? (sichtB ? { ...sichtB, maske: EB.sicht && EB.sicht.maske, welt: EB.sicht && EB.sicht.welt } : EB.sicht || {}) : null; // prettier-ignore
                const roh = fs.readFileSync(d);
                const ref = { b64: roh.toString("base64"), art: studioBildArt(d) };
                // DIE POSE DER REFERENZ (pose1 8.12., scripts/lib/referenz.cjs `poseZumBild`: die Spalten licht · blick ihres INDEX, gefunden
                // am sha256 der Bytes): der Blick engt die Suche der Sicht ein, das Licht stellt Uhr, Wetter und die Drehung von Werk und
                // Kamera der Bühne — der Bogen misst ΔE00 unter dem Licht der Bühne UND unter dem der Referenz, am selben Stoff im selben Zug
                const sha = require("crypto").createHash("sha256").update(roh).digest("hex");
                const poseRef = require("./referenz.cjs").poseZumBild(root, sha);
                const blick = poseRef && poseRef.blick && !poseRef.blick.fehler ? poseRef.blick : null;
                const licht = ausEntwurf && ausEntwurf.licht ? { ...ausEntwurf.licht, art: "sonne" } : poseRef && poseRef.licht && !poseRef.licht.fehler ? poseRef.licht : null; // prettier-ignore
                const schluessel = RB_LIB().sichtSchluessel({ ref: sha, rahmen: R.rahmen || null, kopf: R.kopf || null, art: la.kind || z.name, preset: la.preset || JSON.stringify(wahl), blick }); // prettier-ignore
                const gm = R.sichtNeu || ausEntwurf ? null : studioSichtGedaechtnis(schluessel);
                // die Maske des Entwurfs geht mit (maske.png neben bild.jpg, `entwurf bild`): EINPASSEN nimmt sie statt der Schwelle des Fotos
                const maskeB64 = ausEntwurf && ausEntwurf.maske && fs.existsSync(ausEntwurf.maske) ? fs.readFileSync(ausEntwurf.maske).toString("base64") : null; // prettier-ignore
                // A78 das Foto im Licht der Welt (`<foto>-welt.png`, entwurfBuehne `welt`): Farbe und L* messen gegen es, der Umriss bleibt der des Fotos
                const weltB64 = ausEntwurf && ausEntwurf.welt && fs.existsSync(ausEntwurf.welt) ? fs.readFileSync(ausEntwurf.welt).toString("base64") : null; // prettier-ignore
                const e = await ruf(RB_LIB().EINPASSEN_CODE, { ref, rahmen: R.rahmen || null, stoff: R.stoff || null, kopf: R.kopf || null, deckungMin: RB_LIB().SICHT_DECKUNG_MIN, nr: i, sicht: gm && gm.sicht, blick, nurG: !!R.nach, buehne: ausEntwurf && { ...ausEntwurf, gegenstand: ausEntwurf.gegenstand || EB.gegenstand, maskeB64, weltB64 } }); // prettier-ignore
                if (e.fehlt) throw new Error(e.fehlt);
                if (ausEntwurf && ausEntwurf.rahmen && e.umrissVon === "rahmen") o.rahmenMotiv = { ...ausEntwurf.rahmen, gegenstand: EB.gegenstand }; // prettier-ignore
                else if (ausEntwurf && e.umrissVon !== "maske.png") o.fehler.push(`ENTWURF ${EB.gegenstand}: der Umriss der Referenz kam aus ${e.umrissVon || "?"}, nicht aus maske.png (${ausEntwurf.maske || "keine Datei"})`); // prettier-ignore
                if (!e.gemerkt && e.sicht && e.merkbar) studioSichtGedaechtnis(schluessel, { sicht: e.sicht, datei: path.basename(d), studio: z.name, baum: path.basename(root), gestalt: e.deckungGestalt, wann: new Date().toISOString() }); // prettier-ignore
                // A89 die geschlossene Bühne des Entwurfs (entwurf-saug `buehneGlieder`): sein Grund statt Himmel, die Ferne endet hinter dem Werk
                const zuFuer = (ort) => { const G = e.grundBuehne; if (!G) return null; const motiv = Math.hypot(...ort.map((v, k) => v - G.mitte[k])); const gl = ausEntwurf && ausEntwurf.glieder; return { nr: G.nr, motiv, r: G.r, far: motiv + 1.25 * G.r, schaerfe: gl && gl.traegt && gl.traegt.schaerfe ? gl.schaerfe : null, gobo: gl && gl.traegt && gl.traegt.gobo ? gl.gobo : null }; }; // prettier-ignore
                const p = await ruf(STUDIO_POSE, { ort: e.pose.ort, ziel: e.pose.ziel, fov: e.pose.fov, merke: `eingepasst-${i}`, buehne: zuFuer(e.pose.ort), nurWerk: !!ausEntwurf }, WERKBANK_NAMEN.werkKiste); // prettier-ignore
                if (p.fehlt) throw new Error(p.fehlt);
                // C8 in der Sicht des Entwurfs steht nur das Werk und sein Grund (STUDIO_POSE `nurWerk`): die Zeile nennt, was fiel
                if (p.fremd) o.fremdImRahmen = { vorher: p.fremd.imRahmen, aus: p.fremd.aus, nachher: 0, werk: p.fremd.werk };
                const nervZu = RB_LIB().geschlossenHaelt(ausEntwurf && ausEntwurf.glieder, p.geschlossen);
                if (nervZu) o.fehler.push(`REFERENZ ${path.basename(d)}: ${nervZu}`);
                if (!nervZu && p.geschlossen && ausEntwurf.glieder.traegt.nebel && e.ausEntwurf && Array.isArray(e.ausEntwurf.luecken)) e.ausEntwurf.luecken = e.ausEntwurf.luecken.filter((l) => !/^Nebel/.test(l)); // prettier-ignore
                const nervAuge = p.geschlossen && ausEntwurf.glieder.traegt.schaerfe ? require("./entwurf-saug.cjs").schaerfeHaelt(ausEntwurf.glieder.schaerfe, p.geschlossen.schaerfe) : null; // prettier-ignore
                if (nervAuge) o.fehler.push(`REFERENZ ${path.basename(d)}: ${nervAuge}`);
                else if (p.geschlossen && p.geschlossen.schaerfe && e.ausEntwurf && Array.isArray(e.ausEntwurf.luecken)) e.ausEntwurf.luecken = e.ausEntwurf.luecken.filter((l) => !/^Schärfentiefe/.test(l)); // prettier-ignore
                const nervKrone = p.geschlossen && ausEntwurf.glieder.traegt.gobo ? require("./entwurf-saug.cjs").goboHaelt(ausEntwurf.glieder.gobo, p.geschlossen.gobo) : null; // prettier-ignore
                if (nervKrone) o.fehler.push(`REFERENZ ${path.basename(d)}: ${nervKrone}`);
                else if (p.geschlossen && p.geschlossen.gobo && e.ausEntwurf && Array.isArray(e.ausEntwurf.luecken)) e.ausEntwurf.luecken = e.ausEntwurf.luecken.filter((l) => !/^Gobo/.test(l)); // prettier-ignore
                const f = await ruf(RB_LIB().ZEICHNEN_CODE, { nr: i });
                if (f.fehlt) throw new Error(f.fehlt);
                let farbe = f.farbe, farbeBuehne = null, L = null; // prettier-ignore
                if (licht)
                    try {
                        L = await ruf(RB_LIB().LICHT_CODE, { licht, ort: e.pose.ort, ziel: e.pose.ziel, fov: e.pose.fov });
                        if (!L.fehlt) {
                            const pl = await ruf(STUDIO_POSE, { ort: L.ort, ziel: L.ziel, fov: e.pose.fov, merke: `eingepasst-${i}-licht`, buehne: zuFuer(L.ort), nurWerk: !!ausEntwurf }, WERKBANK_NAMEN.werkKiste); // prettier-ignore
                            if (pl.fehlt) throw new Error(pl.fehlt);
                            const fl = await ruf(RB_LIB().ZEICHNEN_CODE, { nr: i, unter: "licht" });
                            if (fl.fehlt) throw new Error(fl.fehlt);
                            [farbeBuehne, farbe] = [f.farbe, fl.farbe];
                        }
                    } catch (x) {
                        L = { fehlt: fehlerText(x).split("\n")[0] };
                    } finally {
                        const zr = await ruf(RB_LIB().ZURUECK_CODE, {}).catch((x) => ({ fehlt: fehlerText(x).split("\n")[0] }));
                        if (zr && zr.fehlt) o.fehler.push(`REFERENZ ${path.basename(d)}: die Bühne kam nicht zurück — ${zr.fehlt}`);
                    }
                // A78 das Licht des Entwurfs IST das Licht der Referenz (sein Foto zeigt die Bühne des Entwurfs): poseRef trägt es mit seiner
                // Herkunft, der Nerv `lichtSeiteHaelt` prüft die Seite im Licht an den Werten, die BUEHNE_LICHT ohnehin rechnet
                const pr = ausEntwurf && ausEntwurf.licht ? { ...(poseRef || { name: path.basename(d), blick: null }), licht: { ...licht, quelle: `Entwurf ${EB.gegenstand}` } } : poseRef || { name: path.basename(d), licht: null, blick: null }; // prettier-ignore
                const nerv = L && !L.fehlt ? RB_LIB().lichtSeiteHaelt(licht, L) : null;
                if (nerv) o.fehler.push(`REFERENZ ${path.basename(d)}: ${nerv}`);
                const nervMass = RB_LIB().buehneMassHaelt(e && e.ausEntwurf); // A86: das Werk füllt im Bild, was das Motiv im Entwurf füllt
                if (nervMass) o.fehler.push(`REFERENZ ${path.basename(d)}: ${nervMass}`);
                const nervZiel = RB_LIB().buehneZielHaelt(e && e.ausEntwurf); // C8: die Sicht des Entwurfs zielt auf die Kiste des Werks
                if (nervZiel) o.fehler.push(`REFERENZ ${path.basename(d)}: ${nervZiel}`);
                const nervMaske = RB_LIB().maskeTraegtWerk(e && e.ausEntwurf); // A239: die Maske trägt den ganzen Gegenstand, sonst fällt sein Rest aus jeder Zahl
                if (nervMaske) o.fehler.push(`REFERENZ ${path.basename(d)}: ${nervMaske}`);
                o.referenz.push({ nr: i, datei: path.basename(d), rahmen: R.rahmen || null, ...e, geschwisterAus: p.geschwister || 0, farbe, farbeBuehne, licht: L, poseRef: pr }); // prettier-ignore
            } catch (e) {
                o.fehler.push(`REFERENZ ${path.basename(d)}: ${fehlerText(e).split("\n")[0]}`);
            }
        }
        if (R.sichtNeu && R === reihe) R.sichtNeu = false;
        schritt("referenz");
        // DIE FAHRT (fahrt1 8.12., scripts/lib/fahrt.cjs): EINE Achse in n Schritten — je Schritt der Wert (Regler über seinen echten Weg ·
        // Takt-Uhr · Abstand der Kamera · `--stelle`), das Bild in der ersten Sicht (sonst der Kamera der Seite), sein Daumen und die
        // Zahlen von `--mass`; ΔBild und ΔZahl je Übergang, der Sprung beim Namen. Danach steht der Wert wieder, wo er stand
        if (R.fahrt)
            try {
                const F = FAHRT_LIB(), a = F.achse(R.fahrt), werteF = F.schritte(a); // prettier-ignore
                let v = (R.sichten || []).find((s) => s.ort);
                if (!v) {
                    const p = (await werte(STUDIO_STAND)).pose;
                    if (!p || !p.ort || !p.blick) throw new Error("die Fahrt braucht eine Sicht (--sichten) oder eine Kamera der Seite");
                    v = { name: "seite", ort: p.ort, ziel: p.ort.map((x, i) => +(x + 5 * p.blick[i]).toFixed(3)) };
                }
                const mp = R.mass ? RB_LIB().massPlan(R.mass) : null;
                const flach = (m) => Object.fromEntries(Object.entries(m && typeof m === "object" ? m : {}).map(([k, x]) => [k, x && typeof x === "object" ? x.wert : x]).filter(([, x]) => typeof x === "number")); // prettier-ignore
                const stelle = async (x) => {
                    if (a.art === "regler") {
                        const r = await ruf(STUDIO_REGLER, { id: a.ziel, x });
                        if (r.fehlt) throw new Error(r.fehlt);
                        if (!r.takt) ohneTakt.push(x);
                        return r.alt;
                    }
                    if (a.art === "takt") return werte(`(() => { const U = (window.__studio || {}).takt; if (!U || !U.stelle) throw new Error("die Seite trägt keine Takt-Uhr (o.takt im Studio der Hülle)"); return U.stelle(${Number(phase || 0)} + ${x}); })()`); // prettier-ignore
                    if (!R.stelle) throw new Error(`die Achse ${a.name} verlangt --stelle "<code mit x>"`);
                    return wacheHaupt("--stelle", () => werte(`(async (x) => { ${R.stelle}\n})(${x})\n//# sourceURL=werkbank/studio/${z.name}-stelle.js`, 60000)); // prettier-ignore
                };
                const daumenF = [], zahlenF = [], ist = [], ohneTakt = []; // prettier-ignore
                let alt;
                for (const [i, x] of werteF.entries()) {
                    const r = a.art === "abstand" ? undefined : await stelle(x);
                    if (i === 0) alt = r;
                    if (a.art !== "abstand") await werte(stehtNach(2), 35000).catch(() => {});
                    const p = await ruf(STUDIO_POSE, { ort: a.art === "abstand" ? F.ortImAbstand(v.ort, v.ziel, x) : v.ort, ziel: v.ziel, fov: R.fov || null, merke: `fahrt-${i}` }); // prettier-ignore
                    if (p.fehlt) throw new Error(`Schritt ${i + 1} (${a.name} ${x}): ${p.fehlt}`);
                    const d = await ruf(STUDIO_DAUMEN, `fahrt-${i}`);
                    daumenF.push(d ? Float32Array.from(d) : null);
                    zahlenF.push(mp ? flach(await nachEval("mass", mp.code)) : {});
                    ist.push(x);
                }
                if (a.art === "regler" && typeof alt === "number") await ruf(STUDIO_REGLER, { id: a.ziel, x: alt });
                else if (a.art === "takt") await werte(`(() => { const U = (window.__studio || {}).takt; return U && U.stelle ? U.stelle(${Number(phase || 0)}) : null; })()`); // prettier-ignore
                else if (a.art === "stelle" && typeof alt === "number") await stelle(alt);
                o.fahrt = { ...F.fahrtMass(a, ist, daumenF, zahlenF), sicht: v.name, zurueck: alt === undefined ? null : alt };
                // ein Schritt, dessen Bild dem davor gleicht, obwohl die Achse ging (ΔBild 0), steht beim Namen — ein Regler ohne Bild-Takt dazu
                const gleich = o.fahrt.dBild.map((d, i) => (d === 0 ? `${a.name} ${ist[i]} → ${ist[i + 1]}` : null)).filter(Boolean);
                if (gleich.length || ohneTakt.length) o.fahrt.zeile += ` · STEHT: ${gleich.length ? `Bild gleich trotz Achse bei ${gleich.join(", ")}` : ""}${ohneTakt.length ? `${gleich.length ? " · " : ""}kein Bild-Takt nach dem Regler bei ${ohneTakt.join(", ")}` : ""}`; // prettier-ignore
            } catch (e) {
                o.fehler.push(`FAHRT ${R.fahrt}: ${fehlerText(e).split("\n")[0]}`);
            }
        schritt("fahrt");
        // DIE BEDINGUNG DES ZUGS (werk30): Stunde der Bühne, Phase der Takt-Uhr, Wahl, Sicht je Referenz — dann läuft die Uhr weiter
        if (phase != null) await werte("(() => { const U = (window.__studio || {}).takt; if (U) U.halt = null; return true; })()").catch(() => false); // prettier-ignore
        // (platz6, A21a; FUND e237b2d4cd: GLEICH MIT GLEICH prüfte kein Licht) das Licht der Referenz, unter dem der Zug die Farbe maß, je Referenz
        o.bedingung = { stunde: await werte(STUDIO_UHR).catch(() => null), phase, wahl, sicht: Object.fromEntries(o.referenz.map((r) => [r.datei, r.sicht])), licht: Object.fromEntries(o.referenz.map((r) => [r.datei, RB_LIB().lichtBedingung(r.licht)])) }; // prettier-ignore
        if (weltLadungen !== l0) return Object.assign(o, { weltLud: true });
        if (w.ms >= 1000) o.weltWarten = { s: +(w.ms / 1000).toFixed(1), grund: w.grund };
        const mz = studioMassZeile(o.mass, letzter && letzter.studio === z.name ? letzter.mass : null);
        if (mz.zeile && o.massNamen) mz.zeile += ` · Maße dieses Zugs: ${o.massNamen.join(" · ")}`;
        o.fehler.unshift(...fehler.filter((f) => !o.fehler.includes(f)));
        const lastZeile = o.last ? studioLastZeile(o.last, o.lastVor).trim() : "";
        // das Vorher: der erste Zug der Reihe (eine neue Reihe nimmt ein neues), gemerkt in Bogen-Größe; die Referenz ebenso, einmal je Stand
        const erster = R === reihe && !reihe.vorherZug;
        const vorherZug = erster ? o.nr : R.vorherZug || null;
        Object.assign(o, await bs, { massZeile: mz.zeile, massRot: mz.rot, lastZeile, vorherZug });
        o.speichernBisBildS = +((Date.now() - gespeichert) / 1000).toFixed(1);
        const klein = (d) => {
            try {
                return { b64: fs.readFileSync(d).toString("base64"), art: studioBildArt(d) };
            } catch (e) {
                return { fehlt: e.code || e.message };
            }
        };
        const neben = R.neben || [];
        const refKlein = (i) => {
            const d = neben[i], k = ablage(`studio-${STUDIO_TUER}.referenz-${i}.jpg`); // prettier-ignore
            const stand = `${d}@${fs.existsSync(d) ? fs.statSync(d).mtimeMs : "weg"}@${STUDIO_BOGEN_HOEHE}`;
            if (R.referenz && R.referenz[i] === stand && fs.existsSync(k)) return klein(k);
            return { ...klein(d), merke: `referenz-${i}`, stand };
        };
        const reihen = sichten.map((v, i) => {
            const n = Math.min(i, neben.length - 1);
            const nh = nachher[v.name];
            return {
                name: v.name,
                feld: R.feld || [],
                zellen: [
                    erster && nh ? { titel: `VORHER Zug ${o.nr}`, ...nh, merke: `vorher-${v.name}`, rolle: "werk" } : R.vorher && R.vorher[v.name] ? { titel: `VORHER Zug ${vorherZug}`, ...klein(R.vorher[v.name]), rolle: "werk" } : null, // prettier-ignore
                    { titel: `NACHHER Zug ${o.nr}`, ...(nh || { fehlt: "kein Bild" }), rolle: "werk" },
                    neben.length ? { titel: `REFERENZ ${path.basename(neben[n])}`, ...refKlein(n), rolle: "ref" } : null,
                ].filter(Boolean),
            };
        });
        // die Reihe des Referenz-Bogens: das Werk in der eingepassten Sicht · die Referenz im selben Ausschnitt
        // (pose1: trägt die Referenz ihr Licht, steht das Werk zweimal — unter dem Licht der Bühne und unter dem der Referenz)
        for (const r of o.referenz) reihen.push({ name: `eingepasst ${r.nr + 1}`, feld: [], zellen: [{ titel: `WERK${r.farbeBuehne ? " im Licht der BÜHNE" : " in der Sicht der Referenz"} · ${Math.round(r.deckung * 100)} % gedeckt${r.farbeBuehne ? ` · ΔE00 ${r.farbeBuehne.gesamt}` : ""}`, sicht: `eingepasst-${r.nr}` }, ...(r.farbeBuehne ? [{ titel: `WERK im Licht der REFERENZ · Sonne ${r.licht.sonne.az}°/${r.licht.sonne.el}° · ΔE00 ${r.farbe.gesamt}`, sicht: `eingepasst-${r.nr}-licht` }] : []), { titel: `REFERENZ ${r.datei}`, sicht: `referenz-eingepasst-${r.nr}` }] }); // prettier-ignore
        // DAS KACHELFENSTER DER FAHRT: je Schritt eine Kachel, der Wert und das ΔBild zur Kachel davor im Titel, die Kachel nach einem Sprung rot
        const fahrtReihe = o.fahrt ? { name: `FAHRT ${o.fahrt.achse.name}`, frei: true, feld: [], zellen: o.fahrt.werte.map((x, i) => { const s = o.fahrt.spruenge.filter((q) => q.i === i - 1); return { titel: `${s.length ? "SPRUNG " : ""}${o.fahrt.achse.name.replace(/^regler:/, "")} ${x}${i ? ` · Δ ${o.fahrt.dBild[i - 1] ?? "—"}` : ""}`, sicht: `fahrt-${i}`, rot: s.length > 0 }; }) } : null; // prettier-ignore
        if (fahrtReihe) reihen.push(fahrtReihe);
        // DER INHALT DES BILDS VORHER → NACHHER (werk19; Fall des Koordinators 7.12. 12:56: Kopf e6fc9503 zeichnete im Studio keine
        // Schatten, takt 34 landete 11:13 ohne ein Wort davon in seiner Antwort): Luma und Anteil der dunklen Fläche (Luma < 48) des
        // Seiten-Bilds auf 64 × 36 (`STUDIO_RUHE`, dasselbe Maß, das „das Bild zeigt nichts“ urteilt), gegen den ersten Zug der Reihe;
        // wandert die dunkle Fläche um INHALT_SCHATTEN_PP Punkte, ist die Zeile ROT — ein Schatten, der fällt, steht in SEINER Antwort
        // GLEICH MIT GLEICH (werk30): das Vorher trägt seine Bedingung; weicht die dieses Zugs ab, nennt die Fußzeile sie beim Namen und
        // der Inhalt druckt keine Zahl gegen das Vorher
        if (erster) R.bedingung = o.bedingung;
        const abweichung = R === reihe && !erster ? RB_LIB().bedingungVergleich(R.bedingung, o.bedingung) : [];
        const bz = R === reihe ? RB_LIB().bedingungZeile(o.bedingung, abweichung, erster ? null : vorherZug) : { text: "" };
        o.gleich = R === reihe ? { vorherZug, abweichung: abweichung.map((x) => x.was), zeile: bz.text } : null;
        const iv = reihe && reihe.name === z.name && !abweichung.length ? reihe.mitte || null : null;
        if (o.mitte && reihe && reihe.name === z.name && !reihe.mitte) reihe.mitte = o.mitte;
        const inhaltRot = !!(o.mitte && iv && Math.abs(o.mitte.schatten - iv.schatten) >= INHALT_SCHATTEN_PP);
        const inhaltStudio = o.mitte ? { text: `${inhaltRot ? "ROT " : ""}INHALT · Luma ${iv && iv.mittel !== o.mitte.mittel ? `${iv.mittel} → ` : ""}${o.mitte.mittel} · dunkle Fläche ${iv && iv.schatten !== o.mitte.schatten ? `${iv.schatten} → ` : ""}${o.mitte.schatten} %${iv ? " (gegen den ersten Zug der Reihe)" : ""}`, rot: inhaltRot } : null; // prettier-ignore
        if (inhaltRot) o.fehler.push(inhaltStudio.text);
        const zeilen = [
            { text: `STUDIO ${z.name} · Zug ${o.nr} (${grund}) · Baum ${o.baum}${o.schmutzig.length ? " + " + o.schmutzig.join(", ") : ""} · Speichern → Zug ${o.speichernBisBildS} s · ${studioWegZeile(o)}${o.nach !== undefined ? " · nach → " + JSON.stringify(o.nach).slice(0, 80) : ""}`, rot: false }, // prettier-ignore
            ...(bz.text ? [bz] : []),
            ...(inhaltStudio && !inhaltRot ? [inhaltStudio] : []),
            ...(lastZeile ? [{ text: lastZeile, rot: /ROT/.test(lastZeile) }] : []),
            ...(mz.zeile ? [{ text: mz.zeile, rot: mz.rot }] : []),
            ...o.referenz.map((r) => ({ text: RB_LIB().zeile(r), rot: false })),
            ...(o.fahrt ? [{ text: o.fahrt.zeile, rot: o.fahrt.spruenge.length > 0 }] : []),
            ...o.fehler.slice(0, 6).map((f) => ({ text: `FEHLER ${f}`, rot: true })),
        ];
        // (platz9, A21a) OHNE WERK KEIN BILD: ein Bogen ohne das Werk der Reihe zeigte das Motiv nie — kein Abzug an der festen Adresse,
        // den eine Mappe als Nachher tragen könnte; die Verweigerung steht in `fehler` (sieh nennt sie)
        if (ohneWerk) (fs.rmSync(BILD, { force: true }), (o.bild = null));
        else try {
            const b = await ruf(STUDIO_BOGEN_CODE(), { reihen, zeilen, hoehe: STUDIO_BOGEN_HOEHE, art: "image/jpeg" });
            // (platz7 A150) das Bild trägt Werk und Zug (`studio-<tür>-<werk>-<zug>.jpg`), die feste Adresse bleibt der Zeiger auf das jüngste
            const benannt = ablage(`studio-${STUDIO_TUER}-${String(z.name).replace(/[^\w.-]+/g, "_")}-${o.nr}.jpg`);
            fs.writeFileSync(benannt, Buffer.from(b.bild, "base64"));
            fs.copyFileSync(benannt, BILD);
            o.bild = benannt;
            if (b.korn && b.korn.length) o.korn = b.korn;
            for (const [k, w] of Object.entries(b.gemerkt || {})) {
                const d = ablage(`studio-${STUDIO_TUER}.${k}.jpg`);
                fs.writeFileSync(d, Buffer.from(w, "base64"));
                if (k.startsWith("vorher-")) (reihe.vorher[k.slice(7)] = d), (reihe.vorherZug = o.nr);
                else if (reihe && reihe.name === z.name) (reihe.referenz = reihe.referenz || {})[k.slice(9)] = reihen.flatMap((r) => r.zellen).find((c) => c.merke === k).stand; // prettier-ignore
            }
        } catch (e) {
            // kein stilles Alt-Bild: scheitert der Bogen, fällt das Bild an der festen Adresse
            fs.rmSync(BILD, { force: true });
            o.bild = null;
            o.fehler.push(`der Bogen brach: ${fehlerText(e).split("\n")[0]}`);
        }
        if (reihe) jsonAb(REIHE, { ...reihe, zug: o.nr });
        // DER STREIFEN DER FAHRT IN DER MAPPE (fahrt1): ein Abzug des Kachelfensters, kein zweiter Weg — im Blatt-Ort des Machers
        // (`<macher>-fahrt-<studio>-<achse>.jpg` + `.json` mit Werten, ΔBild, ΔZahl, Sprüngen), die Mappe zeigt ihn in Runde R
        if (fahrtReihe)
            try {
                const ML = require("./mappe.cjs"), ordner = ML.mappeOrdner(root); // prettier-ignore
                fs.mkdirSync(ordner, { recursive: true });
                const stamm = path.join(ordner, `${autorName() || "studio"}-fahrt-${z.name}-${o.fahrt.achse.name.replace(/[^\w-]+/g, "-")}`);
                const b = await ruf(STUDIO_BOGEN_CODE(), { reihen: [fahrtReihe], zeilen: [{ text: `STUDIO ${z.name} · Zug ${o.nr} · Baum ${o.baum} · Sicht ${o.fahrt.sicht}`, rot: false }, { text: o.fahrt.zeile, rot: o.fahrt.spruenge.length > 0 }], hoehe: 300, art: "image/jpeg", breite: 1800 }); // prettier-ignore
                fs.writeFileSync(stamm + ".jpg", Buffer.from(b.bild, "base64"));
                const { achse: fa, werte: fw, dBild, dZahl, spruenge, zeile } = o.fahrt;
                jsonAb(stamm + ".json", { wo: `studio ${z.name}`, zug: o.nr, wann: o.wann, baum: o.baum, achse: fa, werte: fw, dBild, dZahl, spruenge, zeile });
                o.fahrt.bild = stamm + ".jpg";
            } catch (e) {
                o.fehler.push(`der Streifen der Fahrt: ${fehlerText(e).split("\n")[0]}`);
            }
        bogen = o.bild ? { nr: o.nr, reihen, zeilen } : null;
        schritt("bogen");
        // der Bogen steht: die Messung der Seite (die Kosten-Leiste der Hülle) darf wieder bauen — `tausch` hielt sie an (huelle `zugEnde`)
        await werte("(() => { const H = window.AnazhHuelle; return !!(H && typeof H.zugEnde === 'function' && H.zugEnde()); })()").catch(() => false); // prettier-ignore
        o.speichernBisBildS = +((Date.now() - gespeichert) / 1000).toFixed(1);
        o.zugMs = Date.now() - t0;
        // die Leiste der Werkstatt: Zug · Urteil (ROT: ein Fehler, eine Last über der Zeile, ein Maß außerhalb des Bands) · Speichern → Blatt
        o.urteil = o.fehler.length || /ROT/.test(lastZeile) || mz.rot ? "ROT" : "GRÜN";
        // DAS STUDIO BUCHT SEINEN ZUG (werk19, gelesen von `landeAbnahme` mit `studio`): je Datei unter stamm/ oder worlds/, die der Baum
        // gegen die Linie ändert, der Blob, den dieser Zug trug, und die Kennung der Änderung — und ob sein Bild lebte. Die Zeile steht
        // auf dem Zug (`o.abnahme`, platz8): im Gast-Baum bucht der Halter nie selbst, der Rufer bucht sie im Buch SEINES Baums
        try {
            const basis = abnahmeBasis();
            // das Geänderte UND das Neue unter stamm/ und worlds/ (platz5 C51: das Beet worlds/gelaende/boden-moos.js, neu im Gast-Baum, fehlte im Zug)
            // (platz5 A102) und der Ordner des Entwurfs (artifacts/entwurf/<g>/): sein Leser ist dieser Zug, die Wand des Bilds fragt seinen Blob
            // (platz5 A134) und jede geänderte Datei, die dieser Rahmen las (`gelesen`, der Statik-Server) — ein Kern an der Wurzel
            // (phyto-core.js) steht im Beleg, wenn das Studio ihn lud: `lande` fragt denselben Beleg (`studioBelegDateien`)
            const geladen = new Set([...gelesen.keys()].map((d) => path.relative(root, d).replace(/\\/g, "/")));
            // (platz51 A239, kalte Stoppuhr 17.12. 17:45: Station Seite 90,9 s) DER ZUG BUCHT NUR DEN ENTWURF, DEN ER LAS: ein fremder Ordner unter
            // artifacts/entwurf/ (208 ungebuchte Dateien von bodenhaut nach einem `entwurf hebe`) kostete je Datei einen git-Prozess im Takt des
            // Halters — seine Tür schwieg Minuten, `/akt` antwortete nicht. Ein Entwurf-Ordner zählt, wenn dieser Rahmen eine Datei aus ihm lud
            const las = new Set([...geladen].map((d) => (/^artifacts\/entwurf\/[^/]+\//.exec(d) || [])[0]).filter(Boolean));
            const ds = basis ? WERKBANK_NAMEN.studioBelegDateien(WERKBANK_NAMEN.baumAenderung(basis, ["."]), geladen).filter((d) => (!/^artifacts\/entwurf\//.test(d) || las.has((/^artifacts\/entwurf\/[^/]+\//.exec(d) || [])[0])) && fs.existsSync(path.join(root, d))) : []; // prettier-ignore
            o.abnahme = studioZugZeile(o, STUDIO_TUER, Object.fromEntries(ds.map((d) => [d, werkBlob(fs.readFileSync(path.join(root, d)))])), ds.length ? abnahmePatch(basis, ds) : {}); // prettier-ignore
            if (o.abnahme && !studioGastIst()) abnahmeBuchen(o.abnahme);
        } catch (e) {
            o.fehler.push(`das Abnahme-Buch nahm den Zug nicht: ${String(e.message).slice(0, 120)}`);
        }
        letzter = o;
        fertigNr = o.nr;
        jsonAb(ZUG, o);
        if (o.getauscht.length) o.welt = weltNur(o, `WELT nur auf Zuruf — der Zug hielt die Meister-Welt nicht an: \`studio ${o.studio} welt\` trägt ${o.getauscht.slice(0, 3).join(", ")} in ihre Probe`); // prettier-ignore
        await melde({ zug: o.nr, urteil: o.urteil, sek: o.speichernBisBildS, text: zeilen.map((x) => x.text).join(" · ").slice(0, 600) });
        sag(`Zug ${o.nr} (${grund}) in ${o.zugMs} ms, Speichern → Bild ${o.speichernBisBildS} s · ${studioWegZeile(o)}${o.fehler.length ? " · FEHLER " + o.fehler[0] : ""}`); // prettier-ignore
        return o;
    };
    // ── DER IMPULS (`studioWeltPlan` · `studioWeltAkt` · `studioWeltZeilen`): EIN Impuls zugleich; ein Zug, der während eines Impulses
    // fertig wird, wartet als EINER (der jüngste), nie als Schlange — die Welt urteilt über den Stand des Baums, nicht über jeden Zwischenstand
    let bogen = null;
    let weltLauf = null;
    let weltWunsch = null;
    const weltOffen = () => !!weltLauf || !!weltWunsch;
    const weltDatei = ablage(`studio-${STUDIO_TUER}.welt.png`);
    // was die Welt liest, aus DIESEM Baum: Manifest, Bücher der Wurzel und Faden, die kalten Bücher, die Skripte der Seite
    const weltKenntnis = async () => {
        const manifest = jsonLesen("cores.manifest.json");
        const html = ausDatei(path.join(root, "index.html"));
        const wurzel = [...wurzelBuecher(html, manifest), ...fadenBuch(ausDatei(path.join(root, "stamm/gelaende-chunks.js")))];
        const seite = [...html.matchAll(/src="([^"?]+)/g)].map((m) => m[1]);
        const naht = await gitNeben("show", `HEAD:${TAUSCH_NAHT}`);
        return { manifest, wurzel, kalt: kaltBuecher("HEAD", naht), seite, teil: seitenTeile("HEAD", naht) };
    };
    // der Stand eines Impulses als Zeile (ohne Antwort der Welt): ausgelassen, nur auf Zuruf, wartet — laut, nie still
    const weltNur = (o, text, rot = false) => ({ zeilen: [{ text, rot }], rot, fertig: true, speichernBisWeltS: +((Date.now() - (o.gespeichert || Date.now())) / 1000).toFixed(1) }); // prettier-ignore
    // nur auf Zuruf (`weltHand`): ein Zug stößt die Meister-Welt nie selbst an (`zugEinmal`, studio 5)
    const weltAnstoss = (o, R, grund) => {
        if (weltWunsch && weltWunsch.o !== o) weltWunsch.o.welt = weltNur(weltWunsch.o, `WELT — übersprungen: Zug ${o.nr} trägt den jüngeren Stand`);
        weltWunsch = { o, R, grund };
        if (!weltLauf)
            weltLauf = (async () => {
                while (weltWunsch) {
                    const w = weltWunsch;
                    weltWunsch = null;
                    let e = null;
                    try {
                        e = await weltImpuls(w);
                    } catch (x) {
                        e = weltNur(w.o, `WELT ROT — der Impuls brach: ${fehlerText(x).split("\n")[0]}`, true);
                    }
                    w.o.welt = e;
                    // das Urteil der Welt steht in der Leiste, sobald es kam (ein ROT der Welt färbt den Reiter)
                    if (letzter === w.o && e.fertig) await melde({ urteil: e.rot || w.o.urteil === "ROT" ? "ROT" : "GRÜN", sek: e.bisBlattS ?? e.speichernBisWeltS });
                    if (letzter === w.o || !letzter) jsonAb(ZUG, w.o);
                    sag(`Welt zu Zug ${w.o.nr}: ${e.zeilen[0].text}`);
                }
            })().finally(() => (weltLauf = null));
        return { zeilen: [{ text: "WELT: der Impuls fährt", rot: false }], fertig: false };
    };
    const weltImpuls = async ({ o, R }) => {
        const K = await weltKenntnis();
        // NUR DAS BUCH DES ZUGS (studio 5, 6.12.): bis hier trug der Impuls jede ungebuchte Datei des Baums in die Probe, und die
        // Meister-Welt tauschte sie alle hin und zurück; ein Zug ohne Änderung (Reihe, Zuruf) trägt den Stand des Baums
        const dateien = (o.getauscht || []).length ? [...new Set(o.getauscht)] : [...new Set(o.schmutzig || [])];
        const plan = studioWeltPlan(dateien, K);
        const kalt = plan.zuruf.filter((x) => x.kalt);
        const geht = [...plan.geht, ...plan.zuruf.filter((x) => !x.kalt).map((x) => x.d)];
        const vorweg = kalt.length ? [{ text: `  KALT, nie im Impuls: ${kalt.map((x) => `${x.d}: ${x.grund}`).join(" · ")} — ${KALT_WEG}`, rot: false }] : []; // prettier-ignore
        // die Tür: hält ein anderer Akt sie, wartet der Impuls höchstens STUDIO_WELT_WARTE_MS und sagt es
        const tw = Date.now();
        let h = null;
        let wer = null;
        for (let n = 0; ; n++) {
            const t = await werkbankRuf(meister, "/akt").catch((e) => ({ fehler: e.message }));
            if (t.fehler) return weltNur(o, `WELT ROT — die Tür :${meister} antwortet nicht: ${t.fehler}`, true);
            h = t.halter;
            if (h) wer = h;
            if (!h || n * 250 >= STUDIO_WELT_WARTE_MS) break; // gezählte Blicke à 250 ms (gate:altlasten Warte-Wand)
            await sleep(250);
        }
        if (h) return weltNur(o, `WELT WARTET NICHT LÄNGER — die Tür :${meister} hält Akt ${h.nr} (${h.autor} · ${h.was}, seit ${h.seitS} s): der Impuls zu Zug ${o.nr} ist nach ${STUDIO_WELT_WARTE_MS / 1000} s ausgelassen — der nächste Zug oder \`studio ${o.studio} welt\``); // prettier-ignore
        const gewartet = Date.now() - tw;
        const mit = geht.some((d) => K.manifest.some((c) => c.scripts.includes(d))) && !geht.includes("cores.manifest.json") ? ["cores.manifest.json"] : []; // prettier-ignore
        const texte = Object.fromEntries(zugReihe([...geht, ...mit], K.manifest).filter((d) => fs.existsSync(path.join(root, d))).map((d) => [d, fs.readFileSync(path.join(root, d), "utf8")])); // prettier-ignore
        const art = String(R && R.welt != null ? R.welt : "stimme").split(/\s+/)[0];
        fs.rmSync(weltDatei, { force: true });
        const nebenZug = fertigNr < o.nr; // die Probe beginnt, während das Studio noch zieht
        const a = await werkbankRuf(meister, "/probe", { texte, baum: path.basename(root), studio: o.studio, innen: studioWeltAkt(R && R.welt != null ? R.welt : "stimme", weltDatei) }); // prettier-ignore
        const W = studioWeltZeilen(a, art, meister, a.kopf ? stromKann(gitDa("diff", "-U3", a.kopf, "--", ...Object.keys(texte)).stdout) : null);
        W.zeilen.splice(1, 0, ...vorweg);
        if (wer) W.zeilen.splice(1, 0, { text: `  die Tür hielt Akt ${wer.nr} (${wer.autor} · ${wer.was}) — der Impuls wartete ${(gewartet / 1000).toFixed(1)} s`, rot: false }); // prettier-ignore
        const bildW = a.innen && a.innen.datei && fs.existsSync(a.innen.datei) ? a.innen.datei : null;
        // das Blatt des Zugs trägt die Welt: ihre Zeilen unter denen des Studios, ihr Bild als Spalte WELT — nur, solange kein jüngerer Zug stand
        const s = +((Date.now() - o.gespeichert) / 1000).toFixed(1);
        // die Bildzeit der Welt nahm die Probe, während das Studio im selben Browser zog: sie steht dann beim Namen, nie als Maß des Kopfs
        W.zeilen[0].text += ` · Speichern → Urteil der Welt ${s} s (von Hand)${nebenZug || fertigNr < o.nr ? " · Bildzeit neben dem Zug des Studios" : ""}`;
        await inKette(async () => {
            if (letzter !== o || !bogen || bogen.nr !== o.nr) return;
            const zelle = bildW ? { titel: `WELT :${meister}`, b64: fs.readFileSync(bildW).toString("base64"), art: studioBildArt(bildW) } : null; // prettier-ignore
            const reihen = bogen.reihen.map((r, i) => ({ name: r.name, zellen: [...r.zellen.map(({ merke, ...c }) => c), ...(i === 0 && zelle ? [zelle] : [])] })); // prettier-ignore
            const b = await ruf(STUDIO_BOGEN_CODE(), { reihen, zeilen: [...bogen.zeilen, ...W.zeilen], hoehe: STUDIO_BOGEN_HOEHE, art: "image/jpeg" });
            fs.writeFileSync(BILD, Buffer.from(b.bild, "base64"));
            if (o.bild && o.bild !== BILD) fs.copyFileSync(BILD, o.bild); // das benannte Bild des Zugs trägt das Urteil der Welt mit
        });
        return { ...W, fertig: true, speichernBisWeltS: s, bisBlattS: +((Date.now() - o.gespeichert) / 1000).toFixed(1), bild: bildW, kopf: a.kopf, probeMs: a.probeMs }; // prettier-ignore
    };
    // DIE KETTE: Züge und Akte der Tür nacheinander, nie zwei zugleich an derselben Seite
    let kette = Promise.resolve();
    let laufend = 0;
    // ein verdeckter Rahmen zeichnet nur, solange ein Glied der Kette läuft (Gesetz 2 der Werkstatt: `_werkstattZug`)
    const zieht = (an) => (rahmenId || an ? welt(`r._werkstattZug(${JSON.stringify(ID)}, ${an})`).catch(() => {}) : null);
    // das laufende Glied steht an `/akt` (`glied`: was, seit wann) — der Rufer liest daran, ob der Halter arbeitet oder hängt
    let glied = null;
    const inKette = (f, was = "Akt") => {
        laufend++;
        const p = kette.then(async () => (await verbunden(), (glied = { was, seit: Date.now() }), await zieht(true), f())).finally(() => ((glied = null), laufend--, laufend || zieht(false))); // prettier-ignore
        kette = p.catch(() => {});
        return p;
    };
    const offen = () => laufend > 0 || (!!z.name && studioGeaendert(gelesen).length > 0);
    // DER TAKT: ändert sich eine gelesene Datei und ruht der Baum STUDIO_STILL_MS, fährt EIN Zug — kein Griff des Machers
    let takt = { abdruck: "", seit: null };
    const tick = () => {
        if (z.name && !laufend) {
            const ab = studioGeaendert(gelesen, undefined, true);
            takt = studioTakt(takt, ab.join("|"), Date.now());
            if (takt.zug) {
                takt = { abdruck: "", seit: null };
                inKette(() => zug("Änderung", ab), "Zug Änderung").catch((e) => sag(`Zug brach: ${fehlerText(e)}`));
            }
        }
        setTimeout(tick, takt.abdruck ? STUDIO_STILL_MS : STUDIO_TAKT_MS);
    };
    // SIEH (außerhalb der Kette): der Zug nach dem letzten Speichern — wartet ≤ 60 s, solange ein Zug fährt oder eine Änderung ansteht,
    // dann ≤ 90 s auf das Urteil der Welt (Tür 20 s + die Frist der Probe); `ohneWelt` nur auf das Studio
    const sieh = async (seit, ohneWelt) => {
        const t0 = Date.now();
        const soll = seit != null ? Number(seit) + 1 : offen() ? fertigNr + 1 : fertigNr;
        // gezählte Blicke à 100 ms (gate:altlasten Warte-Wand): 600 = 60 s auf den Zug, 900 = 90 s auf die Welt
        for (let n = 0; n < 600 && (fertigNr < soll || offen()); n++) await sleep(100);
        if (!ohneWelt) for (let n = 0; n < 900 && weltOffen(); n++) await sleep(100);
        return { zug: letzter, gewartetMs: Date.now() - t0, offen: offen(), weltOffen: weltOffen(), soll };
    };
    // DER IMPULS VON HAND (`studio <name> welt`, außerhalb der Kette): der Stand des Baums zum Zug davor, auch ein Kern des Bodens
    const weltHand = async () => {
        if (!letzter) throw new Absage("noch kein Zug — erst `studio <name> reihe …`");
        weltAnstoss(letzter, reihe, "Zuruf");
        while (weltOffen()) await sleep(100);
        return { zug: letzter };
    };
    // DER STAND EINER ANTWORT der Akte eval · lesen · bild · oeffne: Studio, Parameter, Werk, Maß, Pose, die Fehler der Seite
    const stand = async () => ({ studio: z.name, query: z.query, worte: z.worte, gereicht: z.werk, ...(await werte(STUDIO_STAND)), fehler: fehler.slice(0, 20), ...(await baumStand()) }); // prettier-ignore
    // DAS BILD EINES ENTWURFS AM WERKTISCH DES MACHERS (werkzeug1, A78; Fund: `entwurf bild` zeichnete Maske und zweites Foto an der
    // Tür der Welt, ein Reiter dort hielt die Meister-Welt 6,6 s): die Seite des Entwurfs lädt als Rahmen IM Reiter dieses Halters (eigener
    // Prozess, Zwilling-Ursprung), steht nach zwei gezeichneten Bildern (MDN 2024: zwei requestAnimationFrame = ein Bild steht) und wird
    // im dritten Bild — nach dem Zeichnen der Seite, vor dem Zeigen — aus ihren Leinwänden `canvas[data-az]` zusammengesetzt, 1 CSS-px =
    // 1 px wie `/mappe`; der Streifen der Bühne ohne Glätten, damit seine Bytes tragen. Antwort wie `/mappe`: { datei, ms }
    const entwurfZeichnen = async (b) => {
        const weg = String(b.weg || "").replace(/\\/g, "/");
        // die Kopie einer Seite ohne three oder die Bühne des Paars (skelett `?foto=bild|maske`, A246 S9: Auge der Seite, Licht der Welt)
        if (!/^(artifacts\/entwurf\/[\w-]+\/[\w.-]+\.html|worlds\/huelle\/skelett\.html\?g=[\w-]+&foto=(bild|maske))$/.test(weg) || !fs.existsSync(path.join(root, weg.split("?")[0])) || !/\.(png|jpe?g)$/i.test(String(b.datei || ""))) throw new Error(`entwurf: { weg: artifacts/entwurf/<g>/<seite>.html | worlds/huelle/skelett.html?g=<g>&foto=bild|maske, datei: <bild.png|jpg>, breit, hoch } — nicht ${weg}`); // prettier-ignore
        if (!z.name) throw new Error(`entwurf: an der Tür :${STUDIO_TUER} steht kein Reiter (\`studio <name> reihe --tuer ${STUDIO_TUER} …\` öffnet ihn)`); // prettier-ignore
        const t0 = Date.now();
        const breit = Math.min(3840, Math.max(320, Math.round(Number(b.breit) || 1280))), hoch = Math.min(2160, Math.max(240, Math.round(Number(b.hoch) || 900))); // prettier-ignore
        const jpg = /\.jpe?g$/i.test(b.datei);
        // die Frist der Seite (platz5 A134): vulkan baut synchron (build, Zeile 740) und zeichnet die Szene MIT Werk erst nach Bau und
        // Umwelt-Würfel — 25 s nahmen nur die frühen Würfel-Bilder (Maske 10 %, „ZWEI KAMERAS“); die Welt hält das nicht, die Wache oben schon
        // das Buch der Karte (A146): das Fenster steht darin, solange es die Karte hält — fällt das Gerät, nennt die Tür es als Täter
        const kid = `studio-${STUDIO_TUER}-${t0}`;
        WERKBANK_NAMEN.karteBuchen({ id: kid, fenster: `Studio :${STUDIO_TUER} · Entwurf ${weg}`, autor: autorName() || "studio", ab: t0 });
        let r;
        try {
            r = await wacheHaupt("entwurf", () => werte(`(${ENTWURF_RAHMEN_ZEICHNEN})(${JSON.stringify({ url: `${ORT}/${weg}${weg.includes("?") ? "&" : "?"}az=${t0}`, breit, hoch, art: jpg ? "image/jpeg" : "image/png", frist: 55000, karteMs: WERKBANK_NAMEN.KARTE_FRIST_MS })}, ${WERKBANK_NAMEN.kachelGitter})`, 60000)); // prettier-ignore
        } finally {
            // (platz8 A159) DIE KARTE NUR FÜR DAS BILD: der Rahmen der Seite fällt hier, auch wenn die Wache die Seite abbrach (terminateExecution
            // überspringt ihr eigenes `finally`, die Seite zeichnete im Reiter weiter — OMEN 16.12.: vulkan hielt die Karte, das Gerät fiel);
            // bleibt ein Rahmen oder antwortet der Reiter nicht, schließt der Halter: Seite zu, Gerät frei (Microsoft TDR: TdrDelay 2 s)
            const rest = await werte(`(() => { const f = document.getElementById("az-entwurf"); if (f) { try { f.src = "about:blank"; } catch (e) {} f.remove(); } return document.querySelectorAll("iframe#az-entwurf").length; })()`, 5000).catch(() => -1); // prettier-ignore
            WERKBANK_NAMEN.karteBuchen({ id: kid, ende: Date.now(), ms: r && r.karte, rahmen: rest });
            if (rest !== 0) setTimeout(() => void schluss(`die Seite ${weg} blieb nach dem Bild im Reiter (${rest < 0 ? "der Reiter antwortete nicht" : `${rest} Rahmen`}) — Seite zu, Gerät frei`), 50); // prettier-ignore
            // das Wegwerf-Studio des Entwurfs („bild“, entwurfFern) lebt nach dem Auftrag nur ENTWURF_RUHE_MS — bricht sein Rufer ab, schließt es selbst
            else if (z.name === "bild") (clearTimeout(ruhe), (ruhe = setTimeout(() => void schluss(`entwurf ${weg}: ${ENTWURF_RUHE_MS / 1000} s ohne Ruf nach dem Bild — Seite zu, Gerät frei`), ENTWURF_RUHE_MS))); // prettier-ignore
        }
        if (r.fehler) throw new Error(`entwurf ${weg}: ${r.fehler}`);
        const daten = await grossHolen(r.gross);
        fs.mkdirSync(path.dirname(b.datei), { recursive: true });
        fs.writeFileSync(b.datei, Buffer.from(daten.slice(daten.indexOf(",") + 1), "base64"));
        return { datei: b.datei, ms: Date.now() - t0, leinwaende: r.leinwaende, seite: r.seite || [], zustand: r.zustand || "", tuer: STUDIO_TUER };
    };
    const tat = async (b) => {
        const v = b.verb;
        if (v === "ende") return { ende: true };
        if (v === "entwurf") return entwurfZeichnen(b);
        // die Parameter bleiben stehen, bis ein Ruf sie nennt (ein anderes Studio beginnt bei seiner Vorgabe)
        const da = b.name === z.name;
        const soll = { name: b.name, query: b.query ?? (da ? z.query : ""), worte: b.worte ?? (da ? z.worte : []), werk: b.werk !== undefined ? b.werk : da ? z.werk : null }; // prettier-ignore
        const neu = !da || soll.query !== z.query || JSON.stringify(soll.worte) !== JSON.stringify(z.worte) || JSON.stringify(soll.werk) !== JSON.stringify(z.werk); // prettier-ignore
        Object.assign(z, soll);
        if (v === "reihe") {
            // eine neue Reihe an derselben Seite erbt Stunde (die der Bühne, die Adresse trägt sie) und Phase der Reihe davor (werk30):
            // zwei Reihen ohne Änderung drucken dieselben Zahlen
            const vor = reihe && reihe.name === z.name && !neu ? reihe : null;
            // die Stunde des Rufers (`--uhr`, platz9 A21a), sonst stellt der erste Zug die Sonne der Referenz (`stundeDerReihe`, platz6 C61)
            // (werkzeug1, A39d) EINE Seite je Reihe: ohne Referenz und ohne Vorgänger ist die Stunde die Vorgabe der reinen Funktion — sie
            // steht VOR dem ersten Laden in der Adresse (vorher lud die Seite zweimal, ohne und mit `uhr=0.5`, je 5–7 s; Nielsen 1993: 10 s)
            const uhr = b.uhr != null ? stundeDerReihe(b.uhr).uhr : !vor && !(b.neben || []).length ? stundeDerReihe(null).uhr : null;
            // (platz5, C51) das Jahr des Rufers (`--jahr`), sonst der Aufnahme-Tag der Referenz (ihre INDEX-Zeile), sonst Hochsommer
            // (werkzeug2, A26) Ort und Tag der Aufnahme: eine Commons-Referenz ohne Spalte „aufnahme“ fragt EINMAL ihre Metadaten,
            // die Antwort ist Gedächtnis im INDEX (auch „ohne Sonne: …“) — danach rechnet `sonneDerReferenz` die Sonne jeder Reihe
            for (const d of b.neben || []) {
                const t = String(d).split(/[\\/]/).filter(Boolean);
                const idx = path.join(root, "referenz", "anker", t[t.length - 2] || "-", "INDEX.csv");
                const l = fs.existsSync(idx) ? fs.readFileSync(idx, "utf8").split(/\r?\n/).find((x) => x.startsWith(t[t.length - 1] + ";")) || "" : ""; // prettier-ignore
                if (l && /wikimedia\.org/.test(l) && !require("./referenz.cjs").aufnahmeGilt(l.split(";").pop())) await require("./referenz.cjs").aufnahmenHolen(root, `${t[t.length - 2]}/${t[t.length - 1]}`).catch((e) => sag(`die Aufnahme der Referenz ${t[t.length - 1]}: ${fehlerText(e).split("\n")[0]}`)); // prettier-ignore
            }
            const zeilen = (b.neben || []).map((d) => {
                try {
                    // die Referenz heißt `<ordner>/<datei>` unter referenz/anker (am Gast-Gerät steht sie im Gast-Baum, nie am Pfad des Rufers)
                    const t = String(d).split(/[\\/]/).filter(Boolean);
                    const n = t[t.length - 1];
                    return fs.readFileSync(path.join(root, "referenz", "anker", t[t.length - 2] || "", "INDEX.csv"), "utf8").split(/\r?\n/).find((l) => l.startsWith(n + ";")) || ""; // prettier-ignore
                } catch (e) {
                    return "";
                }
            });
            const jr = jahrDerReihe(b.jahr, zeilen);
            reihe = { name: z.name, werkDerZeile: b.werkDerZeile || null, nach: b.nach || null, sichten: b.sichten || [], fov: b.fov || null, neben: b.neben || [], feld: b.feld || [], rahmen: b.rahmen || null, stoff: b.stoff || null, kopf: b.kopf || null, mass: b.mass || null, fahrt: b.fahrt || null, stelle: b.stelle || null, welt: b.welt, vorher: {}, vorherZug: null, uhr, jahr: jr.jahr, jahrGrund: jr.grund, zeilen, phase: vor ? vor.phase : null, sichtNeu: !!b.sichtNeu }; // prettier-ignore
            const amOrt = !neu && !!z.geladen && (uhr == null || /(^|&)uhr=/.test(z.query || "") || z.uhrAdresse === uhr) && (/(^|&)jahr=/.test(z.query || "") || z.jahrAdresse === jr.jahr); // prettier-ignore
            return { zug: await zug(amOrt ? STUDIO_REIHE_AM_ORT : "Reihe", amOrt ? studioGeaendert(gelesen, undefined, true) : []) };
        }
        const ab = z.geladen ? studioGeaendert(gelesen, undefined, true) : [];
        let o = {};
        if (v === "tausch" || neu || ab.length || !z.geladen) o.zug = await zug(v === "tausch" ? "tausch" : neu || !z.geladen ? "öffnen" : "Änderung", ab);
        o.seitLadenS = +((Date.now() - z.geladen) / 1000).toFixed(1);
        // DIE TAT DER WELT (`--op`, B13a): die Op läuft durch `dslRun` des Bühnen-Wirts (derselbe Stamm wie die Welt), die Uhr springt
        // um `--alter` s, und der Takt der Wege-Karte malt die Taten (Lava, Asche) an der Mitte der Bühne — dann steht das Bild
        if (b.op) {
            const op = JSON.stringify(b.op);
            const alter = Number.isFinite(b.alter) ? b.alter : 0;
            o.ergebnis = await werte(`(async () => { const B = ((window.__studio || {}).buehnen || []).filter((b) => b && typeof b.engine === "function").pop(); if (!B) throw new Error("die Seite trägt keine Bühne mit Wirt (window.__studio.buehnen)"); const w = await B.engine(); const r = w.dslRun(${op}, { source: "studio" }); w.state.spielZeit = (w.state.spielZeit || 0) + ${alter}; w._lavaTaktT = -Infinity; w._lavaListe = undefined; const st = w.state.wegeKarte && w.state.wegeKarte.stufen[0]; const o = Array.isArray(${op}) ? ${op} : []; w._tickWegeKarte(st && st.zentriert ? { x: st.mitteX, y: 0, z: st.mitteZ } : { x: +o[1] || 0, y: 0, z: +o[3] || 0 }); if (window.__studio.wecke) window.__studio.wecke(); return { ok: r.ok, log: r.log.slice(0, 6), spielZeit: +w.state.spielZeit.toFixed(1), taten: ((w.state.worldMeta && w.state.worldMeta.taten) || []).length }; })()`, 60000).catch((e) => ({ fehler: fehlerText(e).split("\n")[0] })); // prettier-ignore
        }
        if (v === "eval" || v === "lesen") {
            const t0 = Date.now();
            try {
                o.ergebnis = await wacheHaupt(v, () => werte(`(async () => { ${b.code}\n})()\n//# sourceURL=werkbank/studio/${z.name}.js`, 120000)); // prettier-ignore
            } catch (e) {
                o.fehler = fehlerText(e).split("\n")[0];
            }
            o.ms = Date.now() - t0;
        }
        if (v === "bild" && b.sicht) {
            const s = await ruf(STUDIO_SICHT, b.sicht);
            if (s.fehlt) throw new Absage(`studio ${z.name} bild --sicht: ${s.fehlt}`);
            o.sicht = s.sicht;
        }
        const f = o.fehler;
        o = { ...o, ...(await stand()) };
        if (f) o.fehler = f;
        if (v === "bild") {
            let png = null;
            if (b.kamera) {
                const p = await ruf(STUDIO_POSE, { ort: b.kamera, ziel: b.ziel, fov: b.fov || null });
                if (p.fehlt) throw new Absage(`studio ${z.name} bild --kamera: ${p.fehlt}`);
                png = Buffer.from(await grossHolen(p.gross), "base64");
                Object.assign(o, { pose: p.pose, gleichNach: p.gleich });
            } else {
                const r = await ruhigesBild();
                png = r.png;
                o.gleichNach = r.gleich;
                // die Pose nach dem Einrasten (vor ihm las der Stand die Kugel unterwegs)
                if (o.sicht) o.pose = { ...((await werte(STUDIO_STAND)).pose || {}), sicht: o.sicht };
            }
            if (!o.gleichNach) o.unruhig = "zwei Bilder nacheinander blieben verschieden (12 Versuche) — die Seite steht nicht";
            // (platz6) die Uhr der Bühne zum Bild (Bruchteil des Tags) — das Paar vorher ↔ nachher (mappe.cjs paarGleich) liest `buehne.uhr`
            o.buehne = { uhr: await werte(STUDIO_UHR).catch(() => null) };
            const h = pngHelle(png);
            if (h.mittel < BLICK_SCHWARZ.mittel && h.max < BLICK_SCHWARZ.max) o.schwarz = `die Leinwand ist schwarz (Luma ${h.mittel} im Mittel, ${h.max} hellstes Pixel)`;
            let bild = png;
            // die Referenz im selben Bild: derselbe Bogen wie der Zug (Studio · Referenz), keine zweite Seite
            if (b.neben) {
                const studioZeile = `STUDIO ${z.name} · ${o.werk ? `${o.werk.kind} ${o.werk.preset} Same ${o.werk.seed}` : "ohne Werk"} · ${studioPoseZeile(o.pose)} · Baum ${o.baum}${o.schmutzig.length ? " + " + o.schmutzig.join(", ") : ""}`; // prettier-ignore
                const reihen = [{ name: z.name, zellen: [{ titel: "STUDIO", b64: png.toString("base64") }, { titel: `REFERENZ ${path.basename(b.neben)}`, b64: fs.readFileSync(b.neben).toString("base64"), art: studioBildArt(b.neben) }] }]; // prettier-ignore
                bild = Buffer.from((await ruf(STUDIO_BOGEN_CODE(), { reihen, zeilen: [{ text: studioZeile, rot: false }], hoehe: 720 })).bild, "base64");
            }
            ordnerFuer(b.datei);
            fs.writeFileSync(b.datei, bild);
            jsonAb(b.datei.replace(/\.png$/i, "") + ".abnahme.json", { bild: b.datei, neben: b.neben || null, wann: new Date().toISOString(), luma: h, ...o });
            o.bild = b.datei;
        }
        return o;
    };
    const tuer = http.createServer((req, res) => {
        let d = "";
        req.setEncoding("utf8").on("data", (c) => (d += c));
        req.on("end", () => {
            const antwort = (o) => (res.writeHead(200, { "Content-Type": "application/json" }), res.end(JSON.stringify(o)));
            // `/akt` trägt kein Feld `halter` und kein `reihe` (werkbankRuf liest beide als Akte, die an der Tür warten)
            // DAS LEBENSZEICHEN (studio1 6.12.): die Verbindung zur Welt-Seite (`steht` oder seit wann sie sucht, mit Grund), das laufende
            // Glied der Kette und ob der Halter schließt — der Rufer und die Zeile `studio` lesen daran Arbeit, Suche und Tod
            if (req.url === "/akt") return antwort({ studio: z.name, zug: fertigNr, alterS: letzter ? Math.round((Date.now() - Date.parse(letzter.wann)) / 1000) : null, fehler: letzter ? letzter.fehler.length : 0, ersterFehler: letzter && letzter.fehler[0] ? letzter.fehler[0] : null, baum: path.basename(root), pid: process.pid, code: STUDIO_CODE, meister, hatReihe: !!(reihe && reihe.name === z.name), verbindung: { steht: verbindung.steht, seitS: Math.round((Date.now() - verbindung.seit) / 1000), grund: verbindung.grund, wieder: verbindung.wieder }, glied: glied && { was: glied.was, seitS: Math.round((Date.now() - glied.seit) / 1000) }, zu }); // prettier-ignore
            wecke();
            let b = {};
            try {
                b = JSON.parse(d || "{}");
            } catch {}
            // DER HALTER ERBT DEN RUFER (studio3 6.12.): sein Impuls (`/probe` an der Tür des Meisters) steht unter dem Namen, der zuletzt rief
            if (typeof b.autor === "string" && /^[w.-]{1,40}$/.test(b.autor) && b.autor !== process.env.WERKBANK_AUTOR) (sag(`Autor ${process.env.WERKBANK_AUTOR || "—"} → ${b.autor}`), (process.env.WERKBANK_AUTOR = b.autor)); // prettier-ignore
            // (platz7 A150) `sieh --nach "<ausdruck>"`: nach dem Zug fragt der Ausdruck die stehende Seite — er ändert das Werk der Reihe
            // nicht, die Antwort trägt seinen Wert in der Zeile NACH
            if (req.url === "/sieh" && typeof b.nach === "string") {
                const blick = async (r) => {
                    if (!r.zug) return r;
                    const v = await inKette(() => werte(studioNachJs(b.nach, z.name, false)), "sieh --nach").catch((e) => `[Fehler ${fehlerText(e).split("\n")[0]}]`); // prettier-ignore
                    return { ...r, zug: { ...r.zug, nach: v, nachLeer: v === undefined } };
                };
                return void sieh(b.seit, b.ohneWelt).then(blick).then(antwort, (e) => antwort({ fehler: fehlerText(e).split("\n")[0] })); // prettier-ignore
            }
            if (req.url === "/sieh") return void sieh(b.seit, b.ohneWelt).then(antwort, (e) => antwort({ fehler: fehlerText(e).split("\n")[0] }));
            if (req.url === "/welt") return void weltHand().then(antwort, (e) => antwort({ fehler: fehlerText(e).split("\n")[0] }));
            // DAS ENDE STEHT NIE HINTER DER KETTE (studio1 6.12.: `ende` wartete hinter einem hängenden Zug — der Halter ließ sich nicht
            // ablösen): es antwortet sofort und schließt; ein laufender Zug fällt mit dem Prozess
            if (b.verb === "ende") return void (antwort({ ende: true, glied }), setTimeout(() => void schluss(`ende${b.grund ? " — " + b.grund : ""}`), 50)); // prettier-ignore
            inKette(() => tat(b), String(b.verb || "Akt")).then(antwort, (e) => antwort({ fehler: fehlerText(e).split("\n")[0] }));
        });
    });
    await new Promise((ja, nein) => tuer.once("error", nein).listen(STUDIO_TUER, "127.0.0.1", ja));
    process.on("SIGINT", () => void schluss("SIGINT"));
    process.on("SIGTERM", () => void schluss("SIGTERM"));
    wecke();
    tick();
    sag(`Tür :${STUDIO_TUER} offen, Seiten :${seiten.address().port}, Reiter ${ID} in der Werkstatt der Welt ${ursprung} (Hauptwerkbank :${meister}), Baum unter ${PRAEFIX}, Halter ${process.pid}`); // prettier-ignore
}

Object.assign(WERKBANK_NAMEN, { studioHalter }); // prettier-ignore
module.exports = { binden: () => { ({ Absage, BLICK_SCHWARZ, FAHRT_LIB, INHALT_SCHATTEN_PP, KALT_WEG, RB_LIB, STUDIO_BILDTAKT_MS, STUDIO_BOGEN_CODE, STUDIO_BOGEN_HOEHE, STUDIO_CODE, STUDIO_DAUMEN, STUDIO_INSTALL, STUDIO_LAST, STUDIO_NACH_VOR, sonneDerReferenz, sonneDerSeite, sichtDerBuehne, STUDIO_SONNE_DER_REFERENZ, STUDIO_HELLE_DER_REFERENZ, uhrWiderBild, STUDIO_LEER_SPANNE, STUDIO_POSE, STUDIO_REGLER, STUDIO_REIHE_AM_ORT, STUDIO_REISE, STUDIO_REITER, STUDIO_RUHE, STUDIO_RUHE_MS, STUDIO_SCHEIBE, STUDIO_SCHLUSS_MS, STUDIO_SICHT, STUDIO_STAND, STUDIO_STEHT, STUDIO_STILL_MS, STUDIO_TAKT_MS, STUDIO_TUER, STUDIO_UHR, STUDIO_WELT_MS, STUDIO_WELT_WARTE_MS, STUDIO_WIEDER_MS, STUDIO_WIEDER_TAKT_MS, SW_LIB, TAUSCH_NAHT, WACHE, WL, ablage, abnahmeBasis, abnahmeBuchen, abnahmePatch, ausDatei, autorName, browserAnschluss, fadenBuch, fehlerText, fs, gitDa, gitRuf, http, istWeltSeite, jsonAb, jsonLesen, kaltBuecher, ordnerFuer, path, pngHelle, root, seitenTeile, sleep, statikServer, stromKann, studioBildArt, studioCdpFehler, studioGastIst, studioGeaendert, studioGelesenNach, studioZugGanz, studioZugWeg, studioBruchKalt, studioLastZeile, studioMassZeile, studioOhneWerk, studioEingepasstOhneWerk, jahrDerReihe, stundeDerReihe, jahrInAdresse, studioSeiteDesWerks, STUDIO_SEITE_OHNE_WERK, studioMeister, studioPoseZeile, studioSeite, studioSichtGedaechtnis, studioTakt, studioWegZeile, studioWeltAkt, studioWeltPlan, studioWeltZeilen, studioZugZeile, topLevelBindungen, weltSteht, werkBlob, werkbankRuf, wurzelBuecher, zugReihe } = WERKBANK_NAMEN); } }; // prettier-ignore
