"use strict";
// DIE STRÖMUNG VON INNEN (werk20, 7.12.; Wort des Schöpfers 7.12. 13:3x: „keine aktiven messungen … passive nerven, echtzeit, fehler
// werden sofort ohne last erkannt, echtzeit fluidsimulation die jede turbulenz, strömungsänderung aufzeigt … das system pusht selbst
// und proaktiv, von innen heraus“). Jede Seite — die Welt einer Tür und jedes offene Studio — trägt EINE Wache, eingesetzt am Beginn
// ihres Dokuments: sie liest in ihrer eigenen Rate (`alleMs`) nur, was der Bild-Takt ohnehin hält (der Zähler der Bilder, Aufrufe und
// Dreiecke des letzten Bilds, ms je Buch aus `perfSense.teil`, die Uhr und den Licht-Abdruck des Himmels, die langen Aufgaben des
// Haupt-Fadens, die der Browser selbst meldet) und STÖSST eine Zeile über die Bindung der Seite (`bindung`, die Tür: `exposeFunction`,
// der Halter: `Runtime.addBinding`) nur, wenn eine Größe ihr eigenes Rauschen verlässt. Stille heißt heil: keine Abfrage, kein Akt, kein
// Prozess je Tausch. Der Kern (`stromSchritt`) ist rein und läuft in der Seite wie im Selbsttest (node, Millisekunden).
// Band: W3C Long Tasks API (Working Draft 2026-03-19): der Browser meldet Arbeit, die den Haupt-Faden ≥ 50 ms hält, selbst über
// `PerformanceObserver` — ohne Abfrage; Residuen-Monitor der Strömungsrechnung (jede Iteration zeigt ihre Residuen, gemeldet wird der
// Ausreißer, nicht der Wert); Western-Electric-Regeln der statistischen Prozesslenkung (ein Punkt jenseits 3 σ, oder eine Folge auf
// einer Seite — hier: `k` Mittelabweichungen und `halt` Takte in Folge).
//
//   STROM_BAND                         die Schwellen (Rate, Lernen, Band je Größe, Himmel, Haupt-Faden)
//   stromSchritt(Z, p, B)              rein: Zustand + EINE Lesung der Seite → { zustand, zeilen }
//   stromWacheSeite(o, schritt, B)     die Wache in der Seite (serialisiert, nie in node gerufen)
//   STROM_WACHE_INSTALL({ quelle, bindung })  der Code für `evaluateOnNewDocument` / `Page.addScriptToEvaluateOnNewDocument`
//   stromWacheSelbsttest()             die drei Täter des 7.12. als Reihen: je EINE Zeile; reines Rauschen: 0 Zeilen

// v: die Fassung der Wache — eine Seite mit älterer Wache tauscht sie beim nächsten Einsetzen (`__stromWache.v`)
const STROM_BAND = Object.freeze({
    v: 10,
    alleMs: 1000, // die eigene Rate der Wache (Engine-Gesetz: Entscheiden läuft in eigener Rate, nie im Bild)
    lernen: 8, // so viele Takte lernt eine Größe ihr Rauschen, bevor sie urteilt
    alpha: 0.2, // Gewicht der jüngsten Lesung im Mittel und im Rauschen
    k: 4, // das Band: k mittlere Abweichungen …
    halt: 3, // … und so viele Takte in Folge jenseits davon, dann EINE Zeile und das neue Mittel
    groessen: { dc: { rel: 0.15, abs: 8, name: "Aufrufe" }, dreiecke: { rel: 0.2, abs: 20000, name: "Dreiecke" }, bildrate: { rel: 0.25, abs: 3, name: "Bilder je s" }, buch: { rel: 0.5, abs: 1, name: "ms je Bild" } }, // prettier-ignore
    buchMin: 0.5, // ms je Bild — ein Buch darunter schweigt (es trägt kein Gewicht im Bild)
    stehtS: 3, // so lange ohne neues Bild bei laufendem Loop: das Bild steht
    himmelStufen: 3, // so viele Stufen der Sonne lief die Uhr, ohne dass der Licht-Abdruck wechselte: der Himmel steht
    himmelStufeMin: 0.002, // rad — die kleinste Stufe, die zählt (eine Seite ohne Stufe der Sonne)
    langMs: 250, // der Haupt-Faden: eine lange Aufgabe ab hier …
    langK: 3, // … und über dem Dreifachen ihres eigenen Mittels
    stillMs: 30000, // dieselbe Art Zeile höchstens einmal je Frist
    kameraM: 0.5, // die Kamera rückte weiter: jede Größe lernt ihr neues Mittel still (Bewegung ist keine Turbulenz)
    // DIE SPANNE (OMEN + Koordinator 14:35: „ohne Tausch und ohne Täter stößt die Wache nur, wenn der Wert die SPANNE der letzten Minuten
    // verlässt“ — 4851 stieß 5 Zeilen in 5 min bei stehendem Spieler, 4496 über 10: Atmen von LOD und Schatten): je Größe die Pegel der
    // letzten `spanneMs` in Eimern zu `eimerMs`; ohne Tausch in `tauschFensterMs` zählt nur ein Pegel jenseits der Spanne
    spanneMs: 300000,
    spanneLernMs: 120000, // so lange lernt eine Größe ihre Spanne still (nach einem Tausch urteilt das Band sofort)
    eimerMs: 10000,
    tauschFensterMs: 15000,
    // DAS PULSIEREN (Koordinator 14:34: „dirigent-kern 2,29 → 7,81 · 5,25 → 0,97 · 0,43 → 4,22 …“ — ein Buch, das zwischen zwei Pegeln
    // schwingt, ist EIN Zustand, eine Schleife im Spiel): so viele Wechsel der Richtung in der Spanne → EINE Zeile mit Periode und Glied
    pulsWechsel: 4,
    pulsAusMs: 120000, // so lange kein Wechsel mehr (mindestens drei Perioden): das Pulsieren endete — EINE Zeile
    preisMs: 0.05, // ms je Bild — darüber ist die Wache rot an sich selbst (Koordinator 14:05)
    folgerE: 0.05, // so weit wanderte die Sonnenhöhe (sin, ≈ 3°), ohne dass ein Folger der Uhr wechselte: er folgt ihr nicht mehr
});

// DER KERN (rein): `Z` der Zustand (null beim ersten Takt), `p` EINE Lesung { t (ms), bilder, dc, dreiecke, sichtbar, ruht, dauernd,
// kamera [x,y,z,qx,qy,qz,qw], uhr (Anteil des Tags), himmel (Licht-Abdruck), stufe (rad), lang (längste lange Aufgabe seit dem letzten
// Takt, ms), langN, buecher { buch: ms } } → { zustand, zeilen }
function stromSchritt(Z, p, B) {
    const z = Z || { n: 0, t: null, bilder: null, g: {}, steht: 0, stehtGesagt: false, himmel: null, lang: 0, still: {}, kamera: null };
    const zeilen = [];
    const de = (x, n = 0) => Number(x).toLocaleString("de-DE", { maximumFractionDigits: n, minimumFractionDigits: 0 });
    // eine Dauer ab 1 000 ms in Sekunden (Koordinator 14:05: „31.703 ms liest niemand sicher“)
    const dauer = (ms) => (ms >= 1000 ? `${de(ms / 1000, 1)} s` : `${de(ms)} ms`);
    const dt = z.t != null ? Math.max(0.001, (p.t - z.t) / 1000) : null;
    z.t = p.t;
    z.n++;
    const still = (art) => {
        if (z.still[art] != null && p.t - z.still[art] < B.stillMs) return false;
        z.still[art] = p.t;
        return true;
    };
    // DER HAUPT-FADEN (auch mitten im Tausch — eben den hält der Tausch): die längste lange Aufgabe des Takts gegen ihr eigenes Mittel
    if (p.sichtbar && p.lang >= B.langMs && p.lang > B.langK * z.lang && still("faden"))
        zeilen.push(`HAUPT-FADEN gehalten ${dauer(p.lang)} (${p.langN || 1} lange Aufgabe${(p.langN || 1) > 1 ? "n" : ""} im Takt, sonst ${dauer(z.lang)}) · Täter ${p.taeter || "unbekannt, weil kein Skript der Seite die Aufgabe trug (ein Ruf von außen über CDP, Laden oder Arbeit des Browsers)"}`); // prettier-ignore
    z.lang += ((p.lang || 0) - z.lang) * B.alpha;
    const lief = z.bilder != null && p.bilder !== z.bilder;
    z.bilder = p.bilder;
    // gewollte Ruhe (verdeckt, Laden, Wechsel am Ort, der Loop gehalten): nichts lernt, nichts urteilt — die Lesung danach misst gegen
    // das Mittel von vorher, und eben das ist die Turbulenz eines Tauschs
    // GEDROSSELT (Koordinator 14:05: „verdeckt oder gedrosselt: schweigen“): der Takt kam über 5 s zu spät, ohne dass eine lange Aufgabe
    // die Lücke erklärt — der Browser hält die Seite (verdeckter Reiter, Intensive Throttling), kein Bruch
    const gedrosselt = dt != null && dt > 5 && (p.lang || 0) < dt * 500;
    if (!p.sichtbar || p.ruht || gedrosselt) {
        if (!z.stehtGesagt) z.steht = 0; // Himmel und stehendes Bild behalten ihr Urteil: ein Tausch mittendrin sagt es nicht zweimal
        for (const k in z.g) z.g[k].aus = 0;
        return { zustand: z, zeilen };
    }
    // DAS BILD STEHT (nur eine Seite, die dauernd zeichnet — eine Bühne, die auf Änderung zeichnet, ruht gewollt)
    if (p.dauernd) {
        // FLANKE, NICHT PEGEL (Koordinator 14:05): EINE Zeile beim Eintritt, EINE beim Austritt, dazwischen Stille
        if (lief && z.stehtGesagt) zeilen.push(`BILD lebt wieder nach ${de(z.steht)} s`), delete z.g.bildrate; // die Rate lernt neu, still
        if (lief) (z.steht = 0), (z.stehtGesagt = false);
        else if (dt && (z.steht += dt) >= B.stehtS && !z.stehtGesagt) {
            z.stehtGesagt = true;
            zeilen.push(`BILD steht seit ${de(z.steht)} s — der Zähler der Bilder blieb bei ${de(p.bilder)}, der Loop läuft`);
        }
        if (lief && p.dc === 0 && still("schwarz")) zeilen.push("BILD zeichnet 0 Aufrufe — die Seite rendert ein leeres Bild");
    }
    // die Kamera rückte: jede Größe lernt still neu
    const k = p.kamera, k0 = z.kamera; // prettier-ignore
    const bewegt = !!(k && k0 && (Math.hypot(k[0] - k0[0], k[1] - k0[1], k[2] - k0[2]) > B.kameraM || Math.abs(k[3] * k0[3] + k[4] * k0[4] + k[5] * k0[5] + k[6] * k0[6]) < 0.9995)); // prettier-ignore
    if (k) z.kamera = k;
    // DIE GRÖSSEN: Mittel und mittlere Abweichung je Größe; `halt` Takte jenseits des Bands → EINE Zeile, das neue Mittel gilt
    // die Eimer der Spanne: je `eimerMs` das kleinste und größte gesetzte Mittel, die ältesten fallen nach `spanneMs`
    const eimer = (g, x) => {
        const E = (g.eimer = g.eimer || []);
        const e = E[E.length - 1];
        if (e && p.t - e.t < B.eimerMs) (e.lo = Math.min(e.lo, x)), (e.hi = Math.max(e.hi, x));
        else E.push({ t: p.t, lo: x, hi: x });
        while (E.length && p.t - E[0].t > B.spanneMs) E.shift();
    };
    // ein Tausch der Seite (`_tauschAnkunft`, die EINE Tür der Tausche) öffnet das Fenster, in dem das Band sofort urteilt
    if (p.tausch != null && p.tausch !== z.tausch) (z.tausch = p.tausch), (z.tauschT = p.t);
    const nachTausch = z.tauschT != null && p.t - z.tauschT <= B.tauschFensterMs;
    // DER GEWOLLTE SPRUNG (werk21, `--uhr`): ein Akt mit Rufer stellte die Stunde — was ihr folgte, lernt jede Größe still (wie eine
    // Bewegung der Kamera); was ihr NICHT folgte (Himmel, Folger der Uhr), nennen die Zeilen darunter weiter
    const imUhrAkt = !!(p.uhrAkt && (p.uhrAkt.offen || (p.uhrAkt.ende != null && p.t - p.uhrAkt.ende <= B.tauschFensterMs)));
    const groesse = (schluessel, x, art, name, glied = null) => {
        if (!Number.isFinite(x)) return;
        const G = B.groessen[art];
        const g = z.g[schluessel] || (z.g[schluessel] = { m: x, d: 0, n: 0, aus: 0, summe: 0, t0: p.t });
        g.art = art;
        g.G = G;
        g.name = name;
        g.nd = art === "buch" ? 2 : art === "bildrate" ? 1 : 0;
        g.n++;
        if (bewegt || imUhrAkt || g.n <= B.lernen) {
            if (bewegt || imUhrAkt) (g.m = x), (g.aus = 0), (g.summe = 0);
            g.d += (Math.abs(x - g.m) - g.d) * B.alpha;
            g.m += (x - g.m) * B.alpha;
            return;
        }
        const band = Math.max(B.k * g.d, G.rel * Math.abs(g.m), G.abs);
        if (Math.abs(x - g.m) <= band) {
            g.aus = 0;
            g.summe = 0;
            g.d += (Math.abs(x - g.m) - g.d) * B.alpha;
            g.m += (x - g.m) * B.alpha;
            eimer(g, x);
            if (glied && g.puls && x >= (g.puls.lo + g.puls.hi) / 2) g.hochGlied = glied;
            return;
        }
        g.aus++;
        g.summe += x;
        if (g.aus < B.halt) return;
        // laut nur nach einem Tausch (das Band) oder jenseits der Spanne der letzten Minuten; sonst setzt sich der Pegel still
        const neu = g.summe / g.aus;
        if (nachTausch || jenseits(g, neu)) return void sprung.add(g);
        wechsel(g, neu, glied);
        g.m = neu;
        g.aus = 0;
        g.summe = 0;
        eimer(g, neu);
    };
    const jenseits = (g, x) => {
        const E = g.eimer || [];
        if (p.t - g.t0 < B.spanneLernMs || !E.length) return false; // die Spanne lernt noch
        const lo = Math.min(...E.map((e) => e.lo)), hi = Math.max(...E.map((e) => e.hi)); // prettier-ignore
        const tol = Math.max(g.G.rel * Math.abs(hi), g.G.abs);
        return x < lo - tol || x > hi + tol;
    };
    // die stillen Wechsel eines Buchs: wechselt die Richtung `pulsWechsel` Mal in der Spanne, pulsiert es — EINE Zeile
    const wechsel = (g, neu, glied) => {
        const W = (g.wechsel = (g.wechsel || []).filter((w) => p.t - w.t <= B.spanneMs));
        const hoch = neu > g.m;
        if (!W.length || W[W.length - 1].hoch !== hoch) W.push({ t: p.t, hoch, lo: Math.min(neu, g.m), hi: Math.max(neu, g.m) });
        if (hoch && glied) g.hochGlied = glied;
        if (g.art !== "buch" || g.puls || W.length < B.pulsWechsel) return;
        const periode = (2 * (W[W.length - 1].t - W[0].t)) / (W.length - 1) / 1000;
        const lo = Math.min(...W.map((w) => w.lo)), hi = Math.max(...W.map((w) => w.hi)); // prettier-ignore
        g.puls = { lo, hi, periode };
        zeilen.push(`${g.name.replace(/ ms je Bild$/, "")} pulsiert ${de(lo, g.nd)} ↔ ${de(hi, g.nd)} ms je Bild, Periode ≈ ${de(periode)} s — eine Schleife im Spiel${g.hochGlied ? ` · teuerstes Glied im hohen Pegel: ${g.hochGlied}` : ""}`); // prettier-ignore
    };
    // EIN EREIGNIS = EINE ZEILE (Koordinator 14:30: an 4496 sprangen Aufrufe, Dreiecke und bild-schatten im selben Takt — drei Wecken
    // für EINE Strömungsänderung): springt eine Größe, gehen alle mit, die eben jenseits ihres Bands stehen, in DIESELBE Zeile
    const sprung = new Set();
    const teil = (g) => {
        const neu = g.summe / g.aus;
        const pz = Math.abs(g.m) > 0 ? ` (${neu >= g.m ? "+" : ""}${Math.round(((neu - g.m) / Math.abs(g.m)) * 100)} %)` : "";
        const t = `${g.name} ${de(g.m, g.nd)} → ${de(neu, g.nd)}${pz} ±${de(g.d, g.nd)}`;
        g.m = neu;
        g.aus = 0;
        g.summe = 0;
        return t;
    };
    if (lief || p.dauernd) {
        groesse("dc", p.dc, "dc", B.groessen.dc.name);
        groesse("dreiecke", p.dreiecke, "dreiecke", B.groessen.dreiecke.name);
    }
    // das stehende Bild IST der Sturz der Rate: sie urteilt nur, solange das Bild lebt (EINE Zeile je Zustand, nie zwei)
    // DIE BILDRATE AUS DER EINEN QUELLE (Koordinator 7.12.: die Wache stieß „Bilder je s 17,3 → 199,8“, `/akt.leistung.fps` zur selben
    // Zeit 37–50): `info.calls` zählt jeden Ruf von render() — Schatten, Szene, Nachbild je Bild mehrere, ein Tausch ändert ihre Zahl —
    // nie die Bilder; die Rate ist `state.fps`, dieselbe Zahl wie die Leiste und `/akt` (stamm/werkstatt-hud.js `_leistung`). Der
    // Zähler der Rufe bleibt nur das Lebenszeichen des Bilds (`lief`)
    if (p.dauernd && Number.isFinite(p.fps) && p.fps > 0 && !z.stehtGesagt) groesse("bildrate", p.fps, "bildrate", B.groessen.bildrate.name);
    for (const b in p.buecher || {}) if (p.buecher[b] >= B.buchMin || z.g["buch " + b]) groesse("buch " + b, p.buecher[b], "buch", `${b} ms je Bild`, p.glieder && p.glieder[b]);
    // DIE URSACHE-KANDIDATEN (Koordinator 14:30, der Residuen-Monitor: „ohne Tausch ist kein Täter“): was sonst flankte zwischen dem
    // Takt vor dem Sprung und jetzt — Welt-Stunde, Licht-Abdruck, Sonnenhöhe, die Folger der Uhr, Leute — aus dem, was die Lesung hält
    const ctx = { uhr: p.uhr, himmel: p.himmel, sonneE: p.sonneE, folger: p.folger ? JSON.stringify(p.folger) : null, leute: p.leute };
    const vor = (z.ctx = z.ctx || [])[0];
    if (sprung.size) {
        for (const k in z.g) if (z.g[k].aus >= 1 && (nachTausch || jenseits(z.g[k], z.g[k].summe / z.g[k].aus))) sprung.add(z.g[k]);
        const stunde = (u) => { const m = Math.round((((u % 1) + 1) % 1) * 1440); return `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; }; // prettier-ignore
        const mit = [];
        if (vor) {
            if (vor.uhr != null && p.uhr != null && stunde(vor.uhr) !== stunde(p.uhr)) mit.push(`Welt-Stunde ${stunde(vor.uhr)} → ${stunde(p.uhr)}`);
            if (vor.himmel != null && vor.himmel !== p.himmel) mit.push("Licht-Abdruck wechselte");
            if (Number.isFinite(vor.sonneE) && Number.isFinite(p.sonneE) && Math.abs(p.sonneE - vor.sonneE) >= 0.005) mit.push(`Sonnenhöhe ${de(vor.sonneE, 3)} → ${de(p.sonneE, 3)}`);
            if (vor.folger && p.folger) for (const n in p.folger) { const a = JSON.parse(vor.folger)[n]; if (a != null && p.folger[n] != null && a !== p.folger[n]) mit.push(`${n} ${a} → ${p.folger[n]}`); } // prettier-ignore
            if (Number.isFinite(vor.leute) && Number.isFinite(p.leute) && vor.leute !== p.leute) mit.push(`Leute ${vor.leute} → ${p.leute}`);
        }
        zeilen.push(`${[...sprung].map(teil).join(" · ")} · seit ${B.halt} s · zugleich: ${mit.length ? mit.join(" · ") : "nichts sonst (Uhr, Licht, Sonne, Leute standen, die Kamera auch)"}`); // prettier-ignore
    }
    z.ctx.push(ctx);
    if (z.ctx.length > B.halt + 1) z.ctx.shift();
    for (const k in z.g) {
        const g = z.g[k];
        if (!g.puls) continue;
        const letzt = (g.wechsel || []).length ? g.wechsel[g.wechsel.length - 1].t : g.t0;
        if (p.t - letzt <= Math.max(B.pulsAusMs, 3 * g.puls.periode * 1000)) continue;
        zeilen.push(`${g.name.replace(/ ms je Bild$/, "")} pulsiert nicht mehr (stand ${de(g.puls.lo, g.nd)} ↔ ${de(g.puls.hi, g.nd)}), steht bei ${de(g.m, g.nd)} ms je Bild`); // prettier-ignore
        g.puls = null;
        g.wechsel = [];
    }
    // DER HIMMEL STEHT, WÄHREND DIE UHR LÄUFT: seit dem letzten Wechsel des Licht-Abdrucks lief die Uhr über `himmelStufen` Stufen der
    // Sonne (die Sonne springt in Stufen, `_sonnenWinkel`) — dann hätte der Abdruck wechseln müssen
    if (p.uhr != null && p.himmel != null) {
        const h = z.himmel;
        const d = h ? p.uhr - h.uhr : 0;
        if (!h || h.abdruck !== p.himmel || d < 0 || d > 0.5) {
            if (h && h.gesagt && h.abdruck !== p.himmel) zeilen.push(`HIMMEL folgt wieder der Uhr (stand ${de((p.t - h.t) / 1000)} s)`);
            z.himmel = { abdruck: p.himmel, uhr: p.uhr, t: p.t, gesagt: false };
        }
        else {
            const stufe = Math.max(p.stufe || 0, B.himmelStufeMin);
            const winkel = d * 2 * Math.PI;
            if (!h.gesagt && winkel >= B.himmelStufen * stufe) {
                h.gesagt = true;
                zeilen.push(`HIMMEL steht: die Uhr lief ${de(d * 1440, 1)} min Spielzeit (Sonne ${de((winkel * 180) / Math.PI, 2)}° = ${de(winkel / stufe, 1)} Stufen), der Licht-Abdruck blieb seit ${de((p.t - h.t) / 1000)} s`); // prettier-ignore
            }
        }
    }
    // DIE FOLGER DER UHR (Koordinator 7.12.: nach jedem heißen Tausch von welt-licht.js fror an der OMEN die Tonkurve ein — „ein Tausch,
    // nach dem ein Stück Bild nicht mehr der Uhr folgt“): je Größe, die die Seite aus der Sonnenhöhe ableitet (`folger`: Belichtung k,
    // Ton-Stufe), ihr Wert gegen die Sonnenhöhe `sonneE` — wanderte die Sonne um `folgerE`, ohne dass der Wert wechselte, EINE Zeile
    z.folger = z.folger || {};
    if (Number.isFinite(p.sonneE))
        for (const n in p.folger || {}) {
            const w = p.folger[n];
            const f = z.folger[n];
            if (w == null) {
                delete z.folger[n];
                continue;
            }
            if (!f || f.wert !== w) {
                if (f && f.gesagt) zeilen.push(`${n} folgt wieder der Uhr (stand ${de((p.t - f.t) / 1000)} s bei ${f.wert})`);
                z.folger[n] = { wert: w, e: p.sonneE, t: p.t, gesagt: false };
            }
            else if (!f.gesagt && Math.abs(p.sonneE - f.e) >= B.folgerE) {
                f.gesagt = true;
                zeilen.push(`${n} folgt der Uhr nicht mehr: steht bei ${w}, während die Sonnenhöhe ${de(f.e, 3)} → ${de(p.sonneE, 3)} wanderte (seit ${de((p.t - f.t) / 1000)} s)`); // prettier-ignore
            }
        }
    return { zustand: z, zeilen };
}

// DIE WACHE IN DER SEITE (serialisiert; `o` = { v, quelle: "welt" | "studio", bindung }): sucht ihren Renderer je Takt neu (die Seite
// baut ihn erst nach dem Dokument), eine Zeile vor der Bindung wartet in `liegt`, bis die Bindung steht
function stromWacheSeite(o, schritt, B) {
    const alt = window.__stromWache;
    if (alt && alt.v === o.v) return alt.stand();
    if (alt && typeof alt.aus === "function") alt.aus();
    const W = { v: o.v, quelle: o.quelle, Z: null, lang: 0, langN: 0, zeilen: 0, letzte: null, liegt: [], takte: 0 };
    let obs = null;
    try {
        obs = new PerformanceObserver((l) => {
            for (const e of l.getEntries()) (W.langN++, e.duration > W.lang && (W.lang = e.duration));
        });
        obs.observe({ type: "longtask" });
    } catch (e) {
        W.ohneLang = String((e && e.message) || e);
    }
    // DER TÄTER (Koordinator 14:13: „gehalten 22,6 s ohne Täter ist ein Pegel, kein Befund“): die Long Animation Frames API (W3C,
    // Chrome 123) nennt je langem Bild seine Skripte ≥ 5 ms mit Quelle, Funktion und Aufrufer — der längste des Takts ist der Täter
    W.taeter = null;
    // `takeRecords` holt die Einträge, die der Browser noch nicht zustellte (das lange Bild endet VOR dem Takt, sein Eintrag kommt
    // sonst erst danach — gemessen 4474 Zug 9: „Täter unbekannt“ bei 29 s)
    let loaf = null;
    const loafNimm = (es) => {
        for (const e of es)
                for (const s of e.scripts || [])
                    if (!W.taeter || s.duration > W.taeter.ms) {
                        const datei = String(s.sourceURL || "").split(/[?#]/)[0].split("/").pop();
                        W.taeter = { ms: s.duration, text: `${s.sourceFunctionName || s.invoker || "?"}${datei ? ` (${datei}${s.sourceCharPosition >= 0 ? `@${s.sourceCharPosition}` : ""})` : ""}` }; // prettier-ignore
                    }
    };
    try {
        loaf = new PerformanceObserver((l) => loafNimm(l.getEntries()));
        loaf.observe({ type: "long-animation-frame" });
        W.mitTaeter = true;
    } catch (e) {
        W.mitTaeter = false;
    }
    const lese = () => {
        let r = null, R = null; // prettier-ignore
        if (o.quelle === "welt") {
            r = window.anazhRealm || null;
            R = r && r.state ? r.state.renderer : null;
        } else {
            const S = window.__studio;
            for (const b of (S && S.buehnen) || []) if (b && b.renderer) ((R = b.renderer), (r = b.wirt || null));
        }
        const info = R && R.info && R.info.render;
        if (!info) return null;
        const st = r && r.state;
        const buecher = {};
        const T = st && st.perfSense && st.perfSense.teil;
        const glieder = {};
        if (T && typeof r._buchVon === "function")
            for (const g in T) {
                const b = r._buchVon(g);
                buecher[b] = (buecher[b] || 0) + T[g];
                if (!glieder[b] || T[g] > glieder[b].ms) glieder[b] = { ms: T[g], name: g };
            }
        for (const b in glieder) glieder[b] = `${glieder[b].name} ${glieder[b].ms.toFixed(2)} ms`;
        const c = st && st.camera;
        const loop = typeof R.getAnimationLoop === "function" ? !!R.getAnimationLoop() : true;
        // ruht auch, solange die jüngste Ankunft nicht steht (Koordinator 14:05: „nach kaltem Laden, uebergabe und Ankunft schweigt sie,
        // bis ankunft.steht“) — dieselbe Liste, die `_ankunftStufenBild` der Tür nennt, ohne sie zu bauen
        const An = r && r._ankuenfte && r._ankuenfte[r._ankuenfte.length - 1];
        const ruht = o.quelle === "welt" && !!(!st || st.rendererReady !== true || !loop || r._weltTausch || (An && An.steht == null && (An.art === "laden" || An.art === "welt")) || (typeof r._ladeschirmSteht === "function" && r._ladeschirmSteht())); // prettier-ignore
        // die Folger der Uhr: die Belichtung k (nur ohne bestellte feste Blende — sie hält die Stunde gewollt) und die Ton-Stufe, wo die
        // Seite sie nennt (`__weltLicht.tonStand`); die Sonnenhöhe, aus der beide folgen (`_tonSonneE`). Die Ton-Stufe folgt der Uhr nur
        // im FUSS der Kurve (`tonStand().f` echt zwischen 0 und 1, welt-licht.js `tonFuss`): am Tag steht sie gewollt am Anschlag (Stufe 0,
        // mal 1), unter −20° fest am Ende der Achse — dort ist ihr Stehen Sättigung, kein Bruch (studio1 7.12.: „steht bei 1“ um 08:00–09:05)
        const LW = window.__weltLicht;
        const ton = LW && typeof LW.tonStand === "function" ? LW.tonStand() : null;
        const fest = !!(r && r._messBlende && r._messBlende.k != null);
        const folger = { "Belichtung k": !fest && Number.isFinite(R.toneMappingExposure) ? R.toneMappingExposure.toFixed(4) : null, "Ton-Stufe": ton ? (!ton.gebunden ? "ungebunden" : ton.f > 0 && ton.f < 1 ? String(ton.mal) : null) : null }; // prettier-ignore
        const sonneE = r && Number.isFinite(r._tonSonneE) ? r._tonSonneE : null;
        // die Leute der Leiste (`_lebenZahl`, ein Lauf über die Listen der Siedlungen — je Takt, nie je Bild)
        const L = r && typeof r._lebenZahl === "function" ? r._lebenZahl() : null;
        if (loaf) loafNimm(loaf.takeRecords());
        if (obs) for (const e of obs.takeRecords()) (W.langN++, e.duration > W.lang && (W.lang = e.duration));
        const lang = W.lang, langN = W.langN; // prettier-ignore
        const taeter = W.taeter ? `${W.taeter.text} ${Math.round(W.taeter.ms)} ms` : W.mitTaeter ? null : "unbekannt, weil der Browser keine Long Animation Frames meldet"; // prettier-ignore
        W.lang = 0;
        W.langN = 0;
        W.taeter = null;
        return { t: performance.now(), bilder: info.calls, fps: st && Number.isFinite(st.fps) ? st.fps : null, dc: info.drawCalls, dreiecke: info.triangles, sichtbar: document.visibilityState !== "hidden", ruht, dauernd: o.quelle === "welt", kamera: c && c.position ? [...c.position.toArray(), ...c.quaternion.toArray()] : null, uhr: st && typeof st.timeOfDay === "number" ? st.timeOfDay : null, himmel: r && (typeof r._lichtAbdruck === "number" || typeof r._lichtAbdruck === "string") ? r._lichtAbdruck : null, stufe: st && st._sonne && Number.isFinite(st._sonne.stufe) ? st._sonne.stufe : null, lang, langN, taeter, buecher, glieder, folger, sonneE, leute: L ? L.menschen : null, tausch: (r && r._tauschAnkunft) || null, uhrAkt: r && r._uhrAkt ? { offen: !!r._uhrAkt.offen, ende: r._uhrAkt.ende || null } : null }; // prettier-ignore
    };
    const stosse = (z) => {
        const f = window[o.bindung];
        if (typeof f !== "function") return void (W.liegt.length < 20 && W.liegt.push(z));
        try {
            const x = f(z);
            if (x && typeof x.catch === "function") x.catch(() => {});
        } catch (e) {
            /* die Bindung fiel: die Zeile steht in `letzte` */
        }
    };
    // DIE WACHE ZAHLT IHREN EIGENEN PREIS (Koordinator 14:05: „sie kostet nichts extra … über 0,05 ms je Bild ist sie rot an sich
    // selbst“): ms des Takts ÷ Bilder seit dem letzten Takt, gleitend (`msJeBild`, `/akt.leistung.wache`) — Flanke wie jede Größe
    const preis = (ms, p) => {
        const bilder = W.bilder0 != null && p ? p.bilder - W.bilder0 : 0;
        W.bilder0 = p ? p.bilder : W.bilder0;
        W.msTakt = W.msTakt == null ? ms : W.msTakt + (ms - W.msTakt) * B.alpha;
        if (bilder < 10) return null; // eine Bühne, die auf Änderung zeichnet: der Preis je Bild urteilt erst an Bildern
        const j = ms / bilder;
        W.msJeBild = W.msJeBild == null ? j : W.msJeBild + (j - W.msJeBild) * B.alpha;
        const rot = W.takte > B.lernen && W.msJeBild > B.preisMs;
        if (rot === !!W.preisRot) return null;
        W.preisRot = rot;
        return rot ? `WACHE kostet ${W.msJeBild.toFixed(3)} ms je Bild — über ${B.preisMs} ms, rot an sich selbst` : `WACHE kostet wieder ${W.msJeBild.toFixed(3)} ms je Bild`; // prettier-ignore
    };
    const takt = () => {
        const t0 = performance.now();
        W.takte++;
        let p = null;
        try {
            p = lese();
        } catch (e) {
            p = null;
        }
        if (W.liegt.length && typeof window[o.bindung] === "function") W.liegt.splice(0).forEach(stosse);
        const zeilen = [];
        if (p) {
            const a = schritt(W.Z, p, B);
            W.Z = a.zustand;
            zeilen.push(...a.zeilen);
        }
        const selbst = preis(performance.now() - t0, p);
        if (selbst) zeilen.push(selbst);
        for (const z of zeilen) (W.zeilen++, (W.letzte = z), stosse(z));
    };
    W.uhr = setInterval(takt, B.alleMs);
    W.aus = () => (clearInterval(W.uhr), obs && obs.disconnect());
    W.stand = () => ({ v: W.v, quelle: W.quelle, takte: W.takte, zeilen: W.zeilen, letzte: W.letzte, liegt: W.liegt.length, ohneLang: W.ohneLang || null, msTakt: W.msTakt == null ? null : +W.msTakt.toFixed(3), msJeBild: W.msJeBild == null ? null : +W.msJeBild.toFixed(4), rot: !!W.preisRot }); // prettier-ignore
    window.__stromWache = W;
    return W.stand();
}

// ── DIE STUNDE GEHÖRT ZUM BLICK WIE DIE POSE (werk21; Koordinator 7.12.: „ein Bild zu einer genannten Stunde: heute Warten auf die Uhr
// (bis 30 min) oder der Regler von Hand“) ── `schirm|blick|bild --uhr <h>`: die Tür stellt IM Akt die Stunde h (der Regler des Spielers,
// `setTimeOfDay(…, "regler")`, der EINE Uhr-Schreiber), das Bild ist die Welt, gerechnet zur Stunde h, und vor der Antwort steht die Uhr
// wieder dort, wo sie ohne den Akt stünde (Stunde vorher + gelaufene Spielzeit; der Tag der Welt ebenso). Satz 8 als Fähigkeit des
// Spiels: nach dem SPRUNG steht die Welt im ersten Bild so, wie sie dort kalt geladen stünde — was erst danach kommt oder stehen bleibt,
// hält die Stunde, statt sie zu lesen, und steht in der Antwort beim Namen seines Buchs. Die Wache schweigt über das, was folgte (ein
// gewollter Sprung ist ein Akt mit Rufer, `_uhrAkt`), und nennt nur, was nicht folgte. Band: Unreal Engine „Time of Day“ und Sequencer
// (die Szene ist eine Funktion der Zeit: ein Sprung des Reglers gibt im selben Bild die Szene der Stunde); Houdini (ein Parameter
// ändert sich, nur die abhängigen Knoten rechnen neu — was nicht neu rechnet, hängt nicht an ihm).
// landeMin: der Sprung landet auf der Stunde des Rufs auf 1 min genau (zwei Bilder Gang des Tags liegen weit darunter)
const UHR_BAND = Object.freeze({ bilderNach: 30, nachMs: 1500, kE: 0.002, sonneE: 0.005, stundeMin: 1, landeMin: 1 });
// was eine Stunde liest, beim Namen seines Buchs (der Halter der Datei nennt es `fund`)
const UHR_BUECHER = Object.freeze({ himmel: "Himmel-Abdruck (stamm/bild-himmel.js)", sonneE: "Sonnenhöhe der Tonkurve (stamm/bild-himmel.js)", k: "Belichtung k (stamm/welt-licht.js)", leute: "Leute (stamm/siedlung-bewohner.js)" }); // prettier-ignore
// IN DER SEITE (serialisiert, `page.evaluate`): die Stunde setzen, das erste Bild danach und das Bild nach UHR_BAND.bilderNach lesen
async function uhrHin(a, B) {
    const r = window.anazhRealm, st = r && r.state; // prettier-ignore
    if (!st || typeof r.setTimeOfDay !== "function") return { fehler: "die Seite trägt keine Welt mit Uhr (setTimeOfDay)" };
    const lese = () => {
        const L = typeof r._lebenZahl === "function" ? r._lebenZahl() : null;
        const O = typeof r._weltOffen === "function" ? r._weltOffen() || {} : {};
        const R = st.renderer;
        const fest = !!(r._messBlende && r._messBlende.k != null);
        return { uhr: st.timeOfDay, saison: st.season || null, phase: Number.isFinite(st.seasonPhase) ? +st.seasonPhase.toFixed(4) : null, himmel: typeof r._lichtAbdruck === "number" || typeof r._lichtAbdruck === "string" ? r._lichtAbdruck : null, sonneE: Number.isFinite(r._tonSonneE) ? r._tonSonneE : null, k: !fest && R && Number.isFinite(R.toneMappingExposure) ? R.toneMappingExposure : null, leute: L ? L.menschen : null, offen: Object.fromEntries(Object.entries(O).filter((e) => e[1])) }; // prettier-ignore
    };
    const bild = () => new Promise((ok) => requestAnimationFrame(() => ok()));
    // DIE JAHRESZEIT IST EINE EINGABE DES AKTS WIE DIE STUNDE (reise1 8.12.; fahrt1: „die Jahreszeit ist am Akt nicht stellbar“): `saison`
    // (ein Wort der Welt, `setSeason` — „frühsommer“ springt auf die Mitte seines Fensters) stellt das Jahr über den EINEN Schreiber des
    // Spielers, bevor der Akt liest; `vor` trägt das Jahr (`__uhrVor`: Anker oder Phase), `__uhrZurueck` stellt es zurück, wie es ohne
    // den Akt jetzt stünde. Ein Wort, das die Welt nicht kennt, fällt, bevor irgendetwas springt
    const JZ = typeof AnazhRealm !== "undefined" ? AnazhRealm.JAHRESZEITEN || {} : {}; // eslint-disable-line no-undef
    const jahrZahl = a.saison != null && String(a.saison).trim() !== "" && Number.isFinite(+a.saison) ? +a.saison : NaN; // der Bruchteil des Jahrs [0, 1) ist die Uhr selbst (setSeason)
    if (a.saison != null && !(jahrZahl >= 0 && jahrZahl < 1) && !JZ[String(a.saison).toLowerCase()]) return { fehler: `die Jahreszeit „${a.saison}“ kennt die Welt nicht (${Object.keys(JZ).join(", ")} oder ein Bruchteil des Jahrs in [0, 1))` }; // prettier-ignore
    // hält die Tür den Loop, läuft er für die Bilder des Sprungs (`__loop`, derselbe Griff wie der Schirm) und steht danach wieder
    const lief = !!(st.renderer && typeof st.renderer.getAnimationLoop === "function" && st.renderer.getAnimationLoop());
    if (!lief && typeof window.__loop === "function") window.__loop(true);
    const vor = { tod: st.timeOfDay, spielZeit: st.spielZeit, tag: st.worldMeta ? st.worldMeta.tag || 0 : null, ...(typeof window.__uhrVor === "function" ? { jahr: window.__uhrVor().jahr } : {}), ...lese() }; // prettier-ignore
    // DER SPRUNG UM TAGE UND JAHRE (A134): die EINE Welt-Uhr rückt vor (`_weltUhrNimm`, dieselbe Tür wie der Stand eines Mitspielers),
    // der Gang des Tags trägt die Tage im nächsten Bild (`tickDayNight`), jedes Buch, das t liest (Brand, Sukzession, Zerfall), steht
    // als Funktion der neuen Zeit; ohne `h` steht danach die Stunde von vorher (dieselbe Pose, dasselbe Licht). Ein Jahr ist
    // `jahrK · tagS / normS` Welt-Sekunden (der Kalender, `_kalender`). `uhrZurueck` stellt die Uhr um genau `vorS` zurück
    // die Stunde des Rufs: `--stunde`/`--uhr`, oder die Tür rechnete sie aus der Sonne der Bühne eines Entwurfs (`--entwurf`, `stundeVon`)
    const h = a.h, stundeVon = a.h == null ? null : a.stundeVon || "--stunde"; // prettier-ignore
    const K = (a.tage || a.jahre) && typeof r._kalender === "function" ? r._kalender() : null;
    const basisS = K ? (a.tage || 0) * K.tagS + ((a.jahre || 0) * K.jahrK * K.tagS) / K.normS : 0;
    // DER SPRUNG LANDET AUF DER STUNDE (Koordinator 15.12.: „Jahre/Tage + der Bruchteil bis zur Stunde, eine Rechnung aus der Welt-Uhr,
    // kein zweiter Sprung“): der Gang des Tags trägt `vorS / tagS` Tage (`tickDayNight`), also rückt die Uhr um den Rest bis `h` weiter —
    // EIN `_weltUhrNimm`, kein Schreiber der Stunde danach; `uhrZurueck` nimmt genau `vorS` zurück
    const zielTod = h == null ? null : (((h % 24) + 24) % 24) / 24;
    const vorS = basisS > 0 && zielTod != null ? basisS + ((((zielTod - vor.tod - basisS / K.tagS) % 1) + 1) % 1) * K.tagS : basisS;
    if ((a.tage || a.jahre) && !(vorS > 0 && typeof r._weltUhrNimm === "function" && typeof r._weltUhrNeu === "function")) return !lief && window.__loop && window.__loop(false), { fehler: "die Welt trägt keinen Kalender oder keine Tür der Welt-Uhr (_kalender, _weltUhrNimm, _weltUhrNeu)" }; // prettier-ignore
    r._uhrAkt = { nr: a.nr, autor: a.autor, h, saison: a.saison == null ? null : a.saison, vorS, offen: true, t: performance.now() };
    if (vorS > 0) {
        const s0 = st.spielZeit;
        r._weltUhrNimm(s0 + vorS);
        if (!(st.spielZeit >= s0 + vorS - 1e-6)) return (r._uhrAkt.offen = false), !lief && window.__loop && window.__loop(false), { fehler: `die Welt-Uhr nahm den Sprung nicht (${s0} → ${st.spielZeit}, Soll +${vorS.toFixed(0)} s)`, vor }; // prettier-ignore
        await bild();
        if (zielTod == null) r.setTimeOfDay(vor.tod, "regler");
    }
    if (zielTod != null && !(vorS > 0) && !r.setTimeOfDay(zielTod, "regler")) return (r._uhrAkt.offen = false), !lief && window.__loop && window.__loop(false), { fehler: "die Uhr nahm die Stunde nicht (setTimeOfDay verweigerte)", vor }; // prettier-ignore
    if (a.saison != null && !r.setSeason(String(a.saison), st.spielZeit)) return (r._uhrAkt.offen = false), !lief && window.__loop && window.__loop(false), { fehler: `die Welt nahm die Jahreszeit „${a.saison}“ nicht (setSeason verweigerte)`, vor }; // prettier-ignore
    await bild();
    await bild();
    const erst = lese();
    const t0 = performance.now();
    for (let i = 0; i < B.bilderNach && performance.now() - t0 < B.nachMs; i++) await bild();
    const nach = lese();
    if (!lief && typeof window.__loop === "function") window.__loop(false);
    return { h, stundeVon, zielTod, saison: a.saison == null ? null : a.saison, tage: a.tage || 0, jahre: a.jahre || 0, vorS, lief, vor: { ...vor, t: vor.spielZeit }, erst: { ...erst, t: st.spielZeit }, nach }; // prettier-ignore
}
// IN DER SEITE: die Uhr steht wieder, wo sie ohne den Akt stünde
// — über den EINEN Weg jedes Akts, der die Uhr stellt (`__uhrZurueck`, ausgabe-aufnahme; die Bühne gibt sie ebenso zurück, werk22)
function uhrZurueck(u) {
    const r = window.anazhRealm;
    if (typeof window.__uhrZurueck !== "function") return { fehler: "die Seite trägt `__uhrZurueck` nicht (AUSGABE_INSTALL fehlt)" };
    // der Sprung um Tage und Jahre geht zurück, wie er kam: die Welt-Uhr steht um `vorS` früher (`_weltUhrNeu`, der Anker des Tags
    // mit), und wer seinen Tag aus der Uhr liest, stellt sich neu (`_weltUhrSprung`); die Taten bleiben, ihr Bild ist f(t − Tat)
    let tZurueck = null;
    if (u.vorS > 0 && r && r.state && typeof r._weltUhrNeu === "function") {
        r._weltUhrNeu(r.state.spielZeit - u.vorS);
        r._weltUhrSprung = (r._weltUhrSprung | 0) + 1;
        tZurueck = r.state.spielZeit;
    }
    const z = window.__uhrZurueck(u.vor);
    if (tZurueck != null) z.tZurueck = tZurueck;
    if (r._uhrAkt) (r._uhrAkt.offen = false), (r._uhrAkt.ende = performance.now());
    // wie lange die Uhr fremd stand (der Schöpfer sieht die Meister-Welt, während der Akt setzt und zurückstellt)
    const fremdS = r._uhrAkt && r._uhrAkt.t != null ? Math.round((performance.now() - r._uhrAkt.t) / 100) / 10 : null;
    return { ...z, fremdS };
}
// DAS URTEIL DES SPRUNGS (rein, node und Selbsttest): u = uhrHin, z = uhrZurueck → { zeile, haelt: [Buch …], ok }
function uhrUrteil(u, z, B = UHR_BAND) {
    const hm = (t) => { const m = Math.round((((t % 1) + 1) % 1) * 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; }; // prettier-ignore
    if (!u || u.fehler) return { zeile: `UHR ROT: ${(u && u.fehler) || "keine Antwort der Seite"}`, haelt: [], ok: false };
    const { vor, erst, nach } = u;
    const sprungH = Math.abs(((((erst.uhr - vor.uhr) % 1) + 1.5) % 1) - 0.5) * 24;
    const gleich = (k, a, b) => (a == null || b == null ? a === b : k === "k" ? Math.abs(a - b) < B.kE : k === "sonneE" ? Math.abs(a - b) < B.sonneE : a === b); // prettier-ignore
    const haelt = [], folgt = []; // prettier-ignore
    for (const k of Object.keys(UHR_BUECHER)) {
        if (vor[k] == null && erst[k] == null) continue;
        const n = UHR_BUECHER[k];
        const kurz = (x) => (k === "himmel" ? "Abdruck" : k === "leute" ? String(x) : Number(x).toFixed(3));
        if (!gleich(k, erst[k], nach[k])) haelt.push(`${n} kommt nach: ${kurz(erst[k])} im ersten Bild → ${kurz(nach[k])} ${B.bilderNach} Bilder später`);
        else if (k !== "leute" && sprungH >= B.stundeMin && gleich(k, vor[k], erst[k])) haelt.push(`${n} steht: ${kurz(vor[k])} vor und nach ${sprungH.toFixed(1)} h Sprung`);
        else if (!gleich(k, vor[k], erst[k])) folgt.push(n.replace(/ \(.*$/, ""));
    }
    for (const [f, v] of Object.entries(nach.offen || {})) if (!(vor.offen || {})[f]) haelt.push(`offen ${f} ${v} nach dem Sprung (vorher 0)`);
    const zurueckMin = z ? Math.abs(((((z.ist - z.soll) % 1) + 1.5) % 1) - 0.5) * 1440 : null;
    const zurueck = z ? `Uhr zurück ${hm(z.ist)} (Soll ${hm(z.soll)}, Δ ${zurueckMin.toFixed(1)} min${z.tag !== z.tagVor ? `, Tag ${z.tagVor} → ${z.tag}` : ""}${Number.isFinite(z.fremdS) ? `; die Uhr stand ${String(z.fremdS).replace(".", ",")} s fremd` : ""})` : "Uhr NICHT zurückgestellt"; // prettier-ignore
    // das Jahr: der Sprung der Phase (Wort und Phase vorher → im ersten Bild) und ob es zurück steht (`z.jahr`, die Phase nach dem Akt)
    const jahr = u.saison != null || (vor.phase != null && erst.phase != null && vor.phase !== erst.phase) ? ` · JAHR ${vor.saison || "?"} ${vor.phase ?? "?"} → ${erst.saison || "?"} ${erst.phase ?? "?"}${z && Number.isFinite(z.jahr) ? ` (zurück ${+z.jahr.toFixed(4)})` : ""}` : ""; // prettier-ignore
    // der Sprung um Tage und Jahre: die Welt-Uhr vorher → im ersten Bild und zurück (Soll: zurück ≤ 1 Bild-Takt über dem Vorher)
    const welt = u.vorS > 0 ? ` · WELT-UHR +${u.jahre ? `${u.jahre} J ` : ""}${u.tage ? `${u.tage} T ` : ""}(${Math.round(u.vorS)} s): ${Math.round(vor.t)} → ${Math.round(erst.t)}${z && Number.isFinite(z.tZurueck) ? ` → zurück ${Math.round(z.tZurueck)}` : " NICHT zurück"}` : ""; // prettier-ignore
    // DER NERV DER LANDUNG (Koordinator 15.12.: „Sprung +10 J ohne Stunde landet 18:14“): nennt der Ruf eine Stunde, steht das erste Bild
    // auf ihr (Band `landeMin`) — sonst ist der Akt rot, mit beiden Stunden und woher die Soll-Stunde kam
    const landeMin = u.zielTod != null && erst.uhr != null ? Math.abs(((((erst.uhr - u.zielTod) % 1) + 1.5) % 1) - 0.5) * 1440 : null;
    const landet = landeMin == null ? "" : ` · LANDET ${hm(erst.uhr)}${landeMin > B.landeMin ? ` STATT ${hm(u.zielTod)} (Δ ${landeMin.toFixed(1)} min)` : ""} (Stunde aus ${u.stundeVon || "--stunde"})`; // prettier-ignore
    const ok = !!z && zurueckMin <= 1 && !(landeMin != null && landeMin > B.landeMin) && !(u.vorS > 0 && !(z && Number.isFinite(z.tZurueck) && Math.abs(z.tZurueck - vor.t) < 60));
    return { haelt, folgt, ok, zeile: `UHR ${hm(vor.uhr)} → ${hm(erst.uhr)} (Sprung ${sprungH.toFixed(1)} h)${welt}${landet}${jahr} · folgte im ersten Bild: ${folgt.join(", ") || "—"} · ${haelt.length ? `HÄLT DIE STUNDE (${haelt.length}): ${haelt.join(" · ")}` : "nichts hält die Stunde"} · ${zurueck}` }; // prettier-ignore
}

// der Code für den Beginn jedes Dokuments (und für das Einsetzen in eine stehende Seite): die Wache mit ihrem Kern und ihrem Band
const STROM_BINDUNG = "__stromStoss";
// das Fenster eines Tauschs (Koordinator 14:05: „Sekunden“): eine Zeile danach ist „ohne Tausch“ und geht nur an den Koordinator —
// halt (3 s) + Takt (1 s) + der Tausch selbst (bis 8 s heißer Einsatz in der Welt)
const STROM_TAUSCH_FRISCH_MS = 15e3;
const STROM_WACHE_INSTALL = ({ quelle, bindung = STROM_BINDUNG }) => `(${stromWacheSeite})(${JSON.stringify({ v: STROM_BAND.v, quelle, bindung })}, ${stromSchritt}, ${JSON.stringify(STROM_BAND)});`; // prettier-ignore

// DIE ZEILE AN DEN MENSCHEN (rein): die gestoßene Zeile der Seite + wer zuletzt tauschte → der Text des Worts und seine Adressen
// (`tausch` = { autor, was, um } oder null; `halter` der Halter des Orts — am Studio sein Macher, an der Welt keiner)
function stromWort(zeile, { ort, tausch, halter = null, jetzt }) {
    // ein Tausch älter als STROM_TAUSCH_FRISCH_MS ist nicht der Täter (die Seite stieß aus sich selbst, beim Namen ohne Tauschenden)
    const t = tausch && tausch.autor && Number.isFinite(tausch.um) && jetzt - tausch.um <= STROM_TAUSCH_FRISCH_MS ? tausch : null;
    // DER PREIS DES TAUSCHS GEHÖRT DEM TAUSCHENDEN (Koordinator 7.12.: „werkbank ms je Bild 0,3 → 18–20 nach einem Tausch sind der
    // Tausch selbst … mich weckt jeder seiner Tausche“): springt im Fenster eines Tauschs nur das Buch der Werkbank, ist es der Akt des
    // Lesers selbst (`akt:<autor>`, GLIED_LESER in scripts/werkbank.cjs) — KEIN Wort, an niemanden (werk26; 7.12. 19:27 weckte es den
    // Tauschenden mit „werkbank 0,23 → 28,3 ms (+12278 %)“ bei einem Tausch DESSELBEN Inhalts: ein Zeuge, der den Ladestoß als Preis
    // des Buchs liest, champion.md „ein Nerv ist ein Zeuge“); `still` nennt den Grund für das Log
    const teile = String(zeile).split(" · seit ")[0].split(" · ");
    if (t && teile.length && teile.every((x) => /^werkbank ms je Bild /.test(x))) return { text: `STROM ${ort} · ${String(zeile).slice(0, 400)} · während des Tauschs von ${t.autor} vor ${Math.max(0, Math.round((jetzt - t.um) / 1000))} s`, an: [], still: "nur das Buch werkbank sprang: der Akt des Lesers selbst, kein Preis eines Buchs" }; // prettier-ignore
    const wer = t ? ` · nach dem Tausch von ${t.autor}${t.was ? ` (${String(t.was).slice(0, 120)})` : ""} vor ${Math.max(0, Math.round((jetzt - t.um) / 1000))} s` : ` · ohne Tausch (keiner in den letzten ${STROM_TAUSCH_FRISCH_MS / 1000} s)`; // prettier-ignore
    // (platz8, A15) STROM GEHT AN DEN, DER TAUSCHTE, NIE AN DEN KOORDINATOR (DENKWEISE „Der Koordinator“ 2; 9.12.: 210 STROM-Worte in einer
    // Stunde an den Koordinator der Radeon, 80 % ohne Tausch): ohne Tausch hat die Zeile keinen Täter — sie steht im Log der Tür, die
    // Scheibe der Wache spricht zum Halter des Buchs (`scheibeRiss`), ein totes Bild der Nerv des Bilds (`bildLebt`, ROT WELT)
    if (!t && !halter) return { text: `STROM ${ort} · ${String(zeile).slice(0, 400)}${wer}`, an: [], still: "ohne Tausch kein Täter — die Zeile steht im Log, die Scheibe der Wache spricht zum Halter des Buchs" }; // prettier-ignore
    return { text: `STROM ${ort} · ${String(zeile).slice(0, 400)}${wer}`, an: [t ? t.autor : halter] };
}

function stromWacheSelbsttest() {
    const f = [];
    // ein fester Zufall (mulberry32): dieselbe Reihe in jedem Lauf
    const zufall = (s) => () => ((s = (s + 0x6d2b79f5) | 0), (((s ^ (s >>> 15)) * (1 | s)) >>> 0) / 4294967296);
    const reihe = (n, roh) => {
        const rnd = zufall(7);
        let Z = null;
        const aus = [];
        let bilder = 0;
        let uhr = 0.3;
        for (let i = 0; i < n; i++) {
            const p = roh(i, rnd);
            bilder += p.bilderJeTakt == null ? 55 + Math.round(rnd() * 6) : p.bilderJeTakt;
            uhr += p.uhrJeTakt == null ? 0.0005 : p.uhrJeTakt;
            const l = { t: i * 1000, bilder, sichtbar: true, ruht: false, dauernd: true, kamera: [0, 1.7, 0, 0, 0, 0, 1], uhr, stufe: 0.005, lang: 0, langN: 0, buecher: { bild: 4 + rnd() * 0.6 }, ...p }; // prettier-ignore
            if (l.himmel === undefined) l.himmel = uhr.toFixed(4);
            if (l.sonneE === undefined) l.sonneE = 0.3 + i * 0.001;
            if (l.folger === undefined) l.folger = { "Belichtung k": (1 + l.sonneE).toFixed(4), "Ton-Stufe": (2 * l.sonneE).toFixed(4) };
            const a = stromSchritt(Z, l, STROM_BAND);
            Z = a.zustand;
            for (const z of a.zeilen) aus.push([i, z]);
        }
        return aus;
    };
    const rauschen = (i, rnd) => ({ dc: Math.round(150 + 8 * Math.sin(i / 9) + rnd() * 10), dreiecke: Math.round(440000 + 20000 * rnd()), lang: rnd() < 0.1 ? 60 + rnd() * 60 : 0, langN: 0 }); // prettier-ignore
    // (0) REINES RAUSCHEN über zehn Minuten: keine Zeile (Zeilen ohne Änderung: 0)
    const r0 = reihe(600, rauschen);
    if (r0.length) f.push(`Rauschen trug ${r0.length} Zeilen: ${r0.slice(0, 3).map((x) => x[0] + " " + x[1]).join(" | ")}`);
    // (1) DER HIMMEL STEHT (Meister-Welt 13:05, 18 min unbemerkt): ab Takt 100 bleibt der Abdruck, die Uhr läuft weiter
    const r1 = reihe(200, (i, rnd) => ({ ...rauschen(i, rnd), ...(i >= 100 ? { himmel: "fest" } : {}) }));
    const h1 = r1.filter((x) => /^HIMMEL steht/.test(x[1]));
    if (h1.length !== 1 || r1.length !== 1 || h1[0][0] > 106) f.push(`Himmel: ${JSON.stringify(r1.slice(0, 3))} (EINE Zeile binnen 6 Takten nach dem Halt — 3 Stufen à 0,005 rad bei 0,0005 Tag je Takt)`); // prettier-ignore
    // FLANKE: der Himmel steht 100…150, dann folgt er wieder — genau zwei Zeilen (Eintritt, Austritt), dazwischen Stille
    const r1c = reihe(250, (i, rnd) => ({ ...rauschen(i, rnd), ...(i >= 100 && i < 150 ? { himmel: "fest" } : {}) }));
    if (r1c.length !== 2 || !/^HIMMEL steht/.test(r1c[0][1]) || !/^HIMMEL folgt wieder/.test(r1c[1][1]) || r1c[1][0] !== 150) f.push(`Himmel-Flanke: ${JSON.stringify(r1c)}`); // prettier-ignore
    // die Uhr steht (der Spieler hält sie): der Abdruck bleibt gewollt — keine Zeile
    const r1b = reihe(200, (i, rnd) => ({ ...rauschen(i, rnd), uhrJeTakt: 0, himmel: "fest" }));
    if (r1b.length) f.push(`Himmel bei gehaltener Uhr: ${r1b[0][1]}`);
    // (2) DIE SCHATTEN FEHLEN (takt 34 11:13, eine Stunde unbemerkt): ab Takt 300 fallen die Aufrufe des Schatten-Gangs fort
    const r2 = reihe(400, (i, rnd) => ({ ...rauschen(i, rnd), ...(i >= 300 ? { dc: Math.round(95 + rnd() * 6) } : {}) }));
    const a2 = r2.filter((x) => /^Aufrufe /.test(x[1]));
    if (a2.length !== 1 || a2[0][0] > 303 || r2.length !== 1) f.push(`Schatten: ${JSON.stringify(r2)} (EINE Zeile „Aufrufe … → …“ binnen ${STROM_BAND.halt} Takten)`); // prettier-ignore
    // EIN EREIGNIS = EINE ZEILE (4496 14:29: Aufrufe +49 %, Dreiecke +44 %, bild-schatten +130 % im selben Takt, drei Wecken): ab Takt
    // 300 springen alle drei, und die Welt-Stunde lief über 19:00 — EINE Zeile mit allen dreien und der Stunde als Kandidat
    const r2b = reihe(400, (i, rnd) => ({ ...rauschen(i, rnd), ...(i >= 300 ? { dc: Math.round(366 + rnd() * 6), dreiecke: 736000 + Math.round(rnd() * 9000), buecher: { "bild-schatten": 14 + rnd() * 0.4 } } : { buecher: { "bild-schatten": 6 + rnd() * 0.4 } }), leute: i >= 299 ? 41 : 30 })); // prettier-ignore
    if (r2b.length !== 1 || !/^Aufrufe .*Dreiecke .*bild-schatten ms je Bild .*zugleich: .*Leute 30 → 41/.test(r2b[0][1])) f.push(`EIN Ereignis: ${JSON.stringify(r2b)}`);
    // ATMEN OHNE TÄTER (4851 14:35: Dreiecke +25 %, +34 %, −23 % bei stehendem Spieler): LOD und Schatten schwingen alle 20 s zwischen zwei
    // Pegeln — ohne Tausch innerhalb der Spanne: 0 Zeilen (Dreiecke und Aufrufe pulsieren nie als Zustand, das ist Atmen)
    const r7 = reihe(900, (i, rnd) => ({ ...rauschen(i, rnd), ...(Math.floor(i / 20) % 2 ? { dreiecke: 640000 + Math.round(rnd() * 9000), dc: 190 + Math.round(rnd() * 6) } : {}) })); // prettier-ignore
    if (r7.length) f.push(`Atmen ohne Täter trug ${r7.length} Zeilen: ${r7.slice(0, 2).map((x) => x[0] + " " + x[1]).join(" | ")}`);
    // DAS PULSIEREN (4496 14:34: dirigent-kern 0,4 ↔ 5 ms): ein Buch schwingt alle 30 s bis Takt 600, dann steht es — genau ZWEI Zeilen,
    // „pulsiert … Periode ≈ 60 s … Glied“ und „pulsiert nicht mehr“
    const r8 = reihe(900, (i, rnd) => { const hoch = i < 600 && Math.floor(i / 30) % 2 === 1; return { ...rauschen(i, rnd), buecher: { bild: 4 + rnd() * 0.6, "dirigent-kern": (hoch ? 5 : 0.4) + rnd() * 0.1 }, glieder: { "dirigent-kern": hoch ? "_tickBewohner 4,1 ms" : "_takt 0,3 ms" } }; }); // prettier-ignore
    if (r8.length !== 2 || !/^dirigent-kern pulsiert 0,4\d* ↔ 5,\d* ms je Bild, Periode ≈ [56]\d s .*teuerstes Glied im hohen Pegel: _tickBewohner/.test(r8[0][1]) || !/pulsiert nicht mehr/.test(r8[1][1])) f.push(`Pulsieren: ${JSON.stringify(r8)}`); // prettier-ignore
    // NACH EINEM TAUSCH urteilt das Band sofort, auch innerhalb der Spanne: das Atmen von oben, ein Tausch bei Takt 500 und der Sprung danach
    const r9 = reihe(700, (i, rnd) => ({ ...rauschen(i, rnd), ...(Math.floor(i / 20) % 2 ? { dreiecke: 640000 + Math.round(rnd() * 9000) } : {}), tausch: i >= 500 ? "t1" : null, ...(i >= 501 ? { dreiecke: 640000 + Math.round(rnd() * 9000) } : {}) })); // prettier-ignore
    if (r9.length !== 1 || r9[0][0] > 506 || !/^Dreiecke /.test(r9[0][1])) f.push(`nach Tausch: ${JSON.stringify(r9)}`);
    // (3) DER TAUSCH HÄLT DEN HAUPT-FADEN (bewohner29 13:13): eine Aufgabe von 1 840 ms mitten im Tausch (die Seite ruht dabei)
    const r3 = reihe(200, (i, rnd) => ({ ...rauschen(i, rnd), ...(i === 120 ? { lang: 1840, langN: 1, ruht: true } : {}) }));
    if (r3.length !== 1 || r3[0][0] !== 120 || !/^HAUPT-FADEN gehalten 1,8 s /.test(r3[0][1])) f.push(`Haupt-Faden: ${JSON.stringify(r3)}`);
    // verdeckt (Studio 4474 14:01: „HAUPT-FADEN gehalten 31.703 ms“ aus einem verdeckten Reiter): schweigt
    const r3b = reihe(200, (i, rnd) => ({ ...rauschen(i, rnd), ...(i >= 100 && i < 140 ? { sichtbar: false, bilderJeTakt: 0, ...(i === 120 ? { lang: 31703, langN: 1 } : {}) } : {}) })); // prettier-ignore
    if (r3b.length) f.push(`verdeckt: ${JSON.stringify(r3b)}`);
    // (4) DAS BILD STEHT: der Zähler bleibt bei laufendem Loop — EINE Zeile nach 3 s, nicht je Takt
    const r4 = reihe(100, (i, rnd) => ({ ...rauschen(i, rnd), ...(i >= 50 ? { bilderJeTakt: 0 } : {}) }));
    if (r4.filter((x) => /^BILD steht/.test(x[1])).length !== 1) f.push(`Bild steht: ${JSON.stringify(r4)}`);
    const r4b = reihe(100, (i, rnd) => ({ ...rauschen(i, rnd), ...(i >= 50 && i < 60 ? { bilderJeTakt: 0 } : {}) }));
    if (r4b.length !== 2 || !/^BILD lebt wieder/.test(r4b[1][1])) f.push(`Bild-Flanke: ${JSON.stringify(r4b)}`);
    // (5) die Kamera rückt: kein Sprung der Arbeit ist eine Turbulenz — die Größen lernen still
    const r5 = reihe(200, (i, rnd) => ({ ...rauschen(i, rnd), ...(i >= 100 ? { dc: 230 + Math.round(rnd() * 10), kamera: [40, 1.7, 0, 0, 0, 0, 1] } : {}) })); // prettier-ignore
    if (r5.length) f.push(`Kamera gerückt: ${r5[0][1]}`);
    // (6) DIE TONKURVE FRIERT NACH DEM TAUSCH (OMEN, welt-licht.js): ab Takt 100 steht die Ton-Stufe „ungebunden“, die Sonne wandert
    const r6 = reihe(300, (i, rnd) => ({ ...rauschen(i, rnd), ...(i >= 100 ? { folger: { "Belichtung k": (1.3 + i * 0.001).toFixed(4), "Ton-Stufe": "ungebunden" } } : {}) })); // prettier-ignore
    if (r6.length !== 1 || !/^Ton-Stufe folgt der Uhr nicht mehr: steht bei ungebunden/.test(r6[0][1]) || r6[0][0] > 151) f.push(`Ton-Stufe: ${JSON.stringify(r6)}`);
    // die Sonne steht (Mittag, gehaltene Uhr): kein Folger urteilt
    const r6b = reihe(300, (i, rnd) => ({ ...rauschen(i, rnd), sonneE: 0.9, folger: { "Belichtung k": "1.2", "Ton-Stufe": "0.8" } }));
    if (r6b.length) f.push(`Folger bei stehender Sonne: ${r6b[0][1]}`);
    // DER GEWOLLTE SPRUNG (werk21): derselbe Schatten-Sprung wie oben, aber im Akt `--uhr` — die Wache schweigt über das, was folgte;
    // ohne die Marke des Akts (Mutante) stößt sie ihn
    const uhrReihe = (mitAkt) => reihe(400, (i, rnd) => ({ ...rauschen(i, rnd), ...(i >= 300 ? { dc: Math.round(366 + rnd() * 6), dreiecke: 736000 + Math.round(rnd() * 9000) } : {}), ...(mitAkt && i >= 299 ? { uhrAkt: i < 302 ? { offen: true, ende: null } : { offen: false, ende: 302000 } } : {}) })); // prettier-ignore
    if (uhrReihe(true).some(([, z]) => /^Aufrufe/.test(z))) f.push(`im Akt --uhr stieß die Wache, was folgte: ${uhrReihe(true)[0][1]}`);
    if (!uhrReihe(false).some(([, z]) => /^Aufrufe/.test(z))) f.push("Mutante (der Sprung ohne Akt) blieb still — die Reihe prüft nichts");
    // das Urteil des Sprungs: Himmel und Sonne folgen im ersten Bild, die Leute kommen nach, die Belichtung steht, die Uhr ist zurück
    const U = uhrUrteil({ vor: { uhr: 0.3, himmel: "a", sonneE: 0.2, k: 1.2, leute: 30, offen: {} }, erst: { uhr: 0.5, himmel: "b", sonneE: 0.9, k: 1.2, leute: 30, offen: {} }, nach: { uhr: 0.5, himmel: "b", sonneE: 0.9, k: 1.2, leute: 250, offen: { leute: 3 } } }, { soll: 0.3012, ist: 0.3012, tag: 4, tagVor: 4 }); // prettier-ignore
    if (!U.ok || U.haelt.length !== 3 || !/Leute .* kommt nach: 30 .* → 250/.test(U.zeile) || !/Belichtung k .* steht/.test(U.zeile) || !/folgte im ersten Bild: Himmel-Abdruck, Sonnenhöhe/.test(U.zeile)) f.push(`uhrUrteil: ${U.zeile}`); // prettier-ignore
    if (uhrUrteil({ vor: { uhr: 0.3 }, erst: { uhr: 0.5 }, nach: { uhr: 0.5 } }, { soll: 0.31, ist: 0.5, tag: 1, tagVor: 1 }).ok) f.push("uhrUrteil: eine Uhr, die nicht zurückkam, gilt als gut");
    // (reise1) der Sprung ins Jahr ohne Stunde: die Zeile nennt Wort und Phase vorher → im ersten Bild und die Phase danach
    const J = uhrUrteil({ h: null, saison: "frühsommer", vor: { uhr: 0.5, saison: "autumn", phase: 0.62 }, erst: { uhr: 0.5, saison: "spring", phase: 0.2164 }, nach: { uhr: 0.5 } }, { soll: 0.5, ist: 0.5, tag: 1, tagVor: 1, jahr: 0.6201 }); // prettier-ignore
    if (!J.ok || !/JAHR autumn 0\.62 → spring 0\.2164 \(zurück 0\.6201\)/.test(J.zeile)) f.push(`uhrUrteil Jahr: ${J.zeile}`);
    // der Sprung um Jahre (A134): die Welt-Uhr vor → erst → zurück steht in der Zeile; kam sie nicht zurück, ist das Urteil rot
    const S = { h: null, jahre: 10, tage: 0, vorS: 26400, vor: { uhr: 0.5, t: 1000 }, erst: { uhr: 0.5, t: 27400 }, nach: { uhr: 0.5 } }; // prettier-ignore
    const SU = uhrUrteil(S, { soll: 0.5, ist: 0.5, tag: 1, tagVor: 1, tZurueck: 1001 });
    if (!SU.ok || !/WELT-UHR \+10 J \(26400 s\): 1000 → 27400 → zurück 1001/.test(SU.zeile)) f.push(`uhrUrteil Sprung: ${SU.zeile}`);
    if (uhrUrteil(S, { soll: 0.5, ist: 0.5, tag: 1, tagVor: 1 }).ok) f.push("uhrUrteil Sprung: eine Welt-Uhr, die nicht zurückkam, gilt als gut");
    // der Nerv der Landung: Mutante „Sprung +10 J ohne Stunde landet 18:14“ feuert, die Landung auf 12:00 schweigt
    const SL = { ...S, h: 12, zielTod: 0.5, stundeVon: "--stunde", vor: { uhr: 18.23 / 24, t: 1000 }, erst: { uhr: 0.5, t: 27400 }, nach: { uhr: 0.5 } }; // prettier-ignore
    const SLz = { soll: 18.23 / 24, ist: 18.23 / 24, tag: 1, tagVor: 1, tZurueck: 1001 };
    const SLgut = uhrUrteil(SL, SLz);
    if (!SLgut.ok || !/LANDET 12:00 \(Stunde aus --stunde\)/.test(SLgut.zeile)) f.push(`uhrUrteil Landung: die Landung auf 12:00 gilt nicht als gut: ${SLgut.zeile}`);
    const SLmut = uhrUrteil({ ...SL, erst: { uhr: 18.23 / 24, t: 27400 } }, SLz);
    if (SLmut.ok || !/LANDET 18:14 STATT 12:00/.test(SLmut.zeile)) f.push(`uhrUrteil Landung: Mutante „Sprung +10 J ohne Stunde landet 18:14“ schweigt: ${SLmut.zeile}`);
    for (const fn of [uhrHin, uhrZurueck])
        try {
            new Function(`return (${fn})`);
        } catch (e) {
            f.push(`der Code ${fn.name} lässt sich nicht lesen: ${e.message}`);
        }
    // die Zeile an den Menschen (platz8, A15): an den Tauschenden allein, nie an den Koordinator; ohne Tausch an niemanden (still, mit Grund)
    const w = stromWort("Aufrufe 150 → 95", { ort: ":4496 welt", tausch: { autor: "bewohner29", was: "tausch stamm/x.js", um: 1000 }, jetzt: 13000 }); // prettier-ignore
    if (w.an.join() !== "bewohner29" || !/nach dem Tausch von bewohner29 .* vor 12 s$/.test(w.text)) f.push(`stromWort: ${JSON.stringify(w)}`);
    const ohne = stromWort("x", { ort: "o", tausch: null, jetzt: 0 });
    if (ohne.an.length || !ohne.still) f.push(`stromWort ohne Tausch: an ${ohne.an.join() || "niemanden, aber ohne Grund"} (Soll: niemand, still)`);
    if (stromWort("x", { ort: "o", tausch: { autor: "alt1", um: 0 }, jetzt: 16e3 }).an.length) f.push("stromWort: ein Tausch vor 16 s ist nicht der Täter (Fenster Sekunden, Koordinator 14:05)");
    // nur das Buch der Werkbank sprang im Fenster eines Tauschs: der Akt des Lesers, kein Wort (werk26); springt daneben ein anderes, an
    // den Tauschenden
    const wp = stromWort("werkbank ms je Bild 0,3 → 19,2 (+6300 %) ±0,1 · seit 3 s · zugleich: nichts sonst", { ort: "o", tausch: { autor: "bewohner30", was: "tausch stamm/x.js", um: 1000 }, jetzt: 4000 }); // prettier-ignore
    if (wp.an.length || !wp.still) f.push(`stromWort: der Akt des Lesers weckt ${wp.an.join() || "niemanden, aber ohne Grund"}`);
    if (stromWort("werkbank ms je Bild 0,3 → 19,2 · Aufrufe 150 → 95 · seit 3 s", { ort: "o", tausch: { autor: "b", um: 1000 }, jetzt: 4000 }).an.join() !== "b") f.push("stromWort: ein Sprung neben dem Preis des Tauschs erreicht den Tauschenden nicht"); // prettier-ignore
    // DIE BILDRATE IST state.fps (die Quelle von `/akt`): springen nur die Rufe von render() (ein Tausch ändert die Passe je Bild), schweigt sie;
    // fällt fps, spricht sie mit der Zahl von fps
    const rf = reihe(200, (i, rnd) => ({ ...rauschen(i, rnd), fps: 45 + rnd(), bilderJeTakt: i >= 100 ? 230 : 45 }));
    if (rf.some(([, z]) => /Bilder je s/.test(z))) f.push(`Bildrate aus den Rufen von render(): ${JSON.stringify(rf.slice(0, 2))}`);
    const rg = reihe(200, (i, rnd) => ({ ...rauschen(i, rnd), fps: i >= 150 ? 20 + rnd() : 45 + rnd(), tausch: i >= 149 ? "t1" : null }));
    if (!rg.some(([, z]) => /Bilder je s 4\d,\d → 2\d,\d/.test(z))) f.push(`fps 45 → 20 nach einem Tausch blieb stumm: ${JSON.stringify(rg)}`);
    // der Code der Seite lässt sich lesen
    try {
        new Function(STROM_WACHE_INSTALL({ quelle: "welt" }));
    } catch (e) {
        f.push(`der Code der Wache lässt sich nicht lesen: ${e.message}`);
    }
    return f;
}

module.exports = { UHR_BAND, UHR_BUECHER, uhrHin, uhrZurueck, uhrUrteil, STROM_BAND, STROM_BINDUNG, stromSchritt, stromWacheSeite, STROM_WACHE_INSTALL, stromWort, stromWacheSelbsttest };

if (require.main === module) {
    const f = stromWacheSelbsttest();
    console.log(f.length ? `strom-wache Selbsttest ROT:\n  ${f.join("\n  ")}` : "strom-wache Selbsttest GRÜN (Rauschen 0 Zeilen · Himmel · Schatten · Haupt-Faden · Bild steht · Kamera)");
    process.exit(f.length ? 1 : 0);
}
