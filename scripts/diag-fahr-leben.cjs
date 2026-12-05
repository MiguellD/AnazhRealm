// diag-fahr-leben.cjs — DIE FAHR-LINSE DES LEBENS (Familie fahren): sie fährt den Ritt durch den ECHTEN
// Spiel-Takt (`_gameLoopTick` — Akkumulator, Sim-Schritte, Interpolation, Frame-Tick), nie an ihm vorbei, und sie ruft
// den Fahr-Schritt des Kerns selbst (vehicle-core), nie einen Nachbau. Die Befunde je Zeile tragen die Commit-Messages.
//
//   node scripts/diag-fahr-leben.cjs [--selftest | --kette | --kern | --koerper | --rueckmeldung | --wegenetz [--mutante]]
//   Port: FAHR_LEBEN_PORT (Standard 4413)
"use strict";
const {
    statikServer,
    eichMs,
    mass,
    alsSelbsttest,
    nullRenderer,
    ROOT: root,
    hauptLauf,
    pruefer,
    wandEnde,
    selbsttestEnde,
    starteBrowser,
    path,
    studioKern,
} = require("./lib/welt-boot.cjs");

const PORT = Number(process.env.FAHR_LEBEN_PORT || 4413);
const schalter = (f) => process.argv.includes(f);
const TAETER = schalter("--taeter");
const ZEIT = schalter("--zeit"); // die Wanduhr des Sim-Takts urteilt nur ein Band-Gerät (`zeit:gate:verkehr-takt`)
// eine Stunde, eine Dauer (`--stunde 10 --sek 60`): der Verkehr kurz, wo ein Bruch steht — die Wand fährt beide Stunden voll
const zahlNach = (f) => (process.argv.includes(f) ? Number(process.argv[process.argv.indexOf(f) + 1]) : null);
const [STUNDE, SEK] = [zahlNach("--stunde"), zahlNach("--sek")];

const { errs, check } = pruefer();
const taeter = (v, trenner = " · ") => (v.length ? " — Täter: " + v.join(trenner) : "");
// DAS URTEIL EINER TÄTER-LISTE (Takt · Halt · Wechsel · Reifen · Station · Bahn · Wegenetz · Verkehr): je Zeile [hält, der
// Täter beim Namen] — die Texte der Zeilen, die nicht halten, in ihrer Folge (bis heim2-w13-verkehr-heil sammelte jedes sein
// eigenes `out.push`); Körper, Rückmeldung und Kette urteilen je Kanal
const urteil = (zeilen) => zeilen.flatMap(([ok, t]) => (ok ? [] : [t]));

// ── DAS TAKT-VERDIKT (pure Funktion; Browser-Probe UND Selbst-Test). Rückgabe: die Täter beim Namen. ──
const TAKT = { gierGrad: 0.5, wegAnteil: 0.02, wegMinM: 0.4, wegFahrtMinM: 5, haltM: 0.05, versatzM: 0.01 };
function taktVerdict(m, minWeg = TAKT.wegFahrtMinM) {
    if (!m || m.gestartet !== true) return ["start"];
    if (!(m.frames > 0)) return ["frames 0"];
    const [s, f] = [m.simWeg || 0, m.fahrWeg || 0];
    return urteil([
        [m.teleport === 0, `teleport ${m.teleport}/${m.frames}`],
        [m.simWeg >= minWeg, `sim-weg ${s.toFixed(2)} m (keine Fahrt)`],
        [Math.abs(s - f) <= Math.max(TAKT.wegMinM, TAKT.wegAnteil * s), `weg sim ${s.toFixed(2)} ≠ fahrt ${f.toFixed(2)} m`],
        [!Number.isFinite(m.luft) || m.luft === 0, `luft ${m.luft}/${m.schritte}`],
        [!Number.isFinite(m.gierGrad) || m.gierGrad <= TAKT.gierGrad, `gier ${m.gierGrad?.toFixed(1)}°`],
        // DIE GERITTEN-WAND: der Eintrag steht auf dem Reiter (Distanz 0), seine Stufe ist 0 — nie die Karte unter dem Reiter
        [m.versatz <= TAKT.versatzM, `versatz ${Number(m.versatz).toFixed(3)} m (der Eintrag folgt dem Reiter nicht)`],
        [m.stufe === 0, `stufe ${m.stufe} (geritten nie Grob- oder Kartenstufe)`],
    ]);
}
// T6 DIE FAHRT DER WELT-ZEIT (fahrt-weltzeit 22.11.; `weltzeit` in fahr-proben): nach N Sim-Schritten derselbe Weg und dasselbe Tempo
// über der Karte, vor der Karte und im doppelten Bildtakt — die Schwelle aus der Messung am Schnitt (GTX 1060: alle drei Fahrten
// 32,253 m / 16,114 m/s, Δ 0; am main d3f43d76 ohne Karte 43,673 m / 21,067 m/s); die zwei gepflanzten Täter liegen weit jenseits
// von ihr (Dämpfung je Bild 17,69 ↔ 22,50 m, Tor der Karte 43,67 ↔ 32,25 m), sonst ist die Linse blind.
const WELTZEIT = { sM: 0.05, vMs: 0.05 };
function weltzeitVerdict(w) {
    if (!w || !w.karte) return ["T6 ohne Fahrt"];
    const A = w.karte;
    const weg = (B) => !B || Math.abs(B.s - A.s) > WELTZEIT.sM || Math.abs(B.v - A.v) > WELTZEIT.vMs;
    const zahl = (B) => (B ? `${B.s.toFixed(2)} m / ${B.v.toFixed(2)} m/s` : "keine Fahrt");
    const [d1, d2] = w.taeterBild || [];
    return urteil([
        [A.mitKarte, `die Karte kam nicht unter die Bahn (vakuös: ${zahl(A)} ohne Vergleich)`],
        [!weg(w.ohneKarte), `die Fahrt hängt am Bau-Stand der Karte: ohne Karte ${zahl(w.ohneKarte)} (μ ${w.ohneKarte?.haft}), mit Karte ${zahl(A)} (μ ${A.haft})`], // prettier-ignore
        [!weg(w.takt2), `die Fahrt hängt am Bildtakt: im doppelten Takt ${zahl(w.takt2)}, im Muster ${zahl(A)}`],
        [!!d1 && !!d2 && (Math.abs(d1.s - d2.s) > WELTZEIT.sM || Math.abs(d1.v - d2.v) > WELTZEIT.vMs), `der Täter Dämpfung je Bild bleibt unsichtbar (${zahl(d1)} gegen ${zahl(d2)})`], // prettier-ignore
        [weg(w.taeterKarte), `der Täter Tor der Karte bleibt unsichtbar (${zahl(w.taeterKarte)} gegen ${zahl(A)})`],
    ]);
}
// Am Hang ohne Taste: kein Teleport, der Wagen hält, die Gier steht.
function haltVerdict(m) {
    if (!m || m.gestartet !== true) return ["start"];
    return urteil([
        [m.teleport === 0, `teleport ${m.teleport}/${m.frames}`],
        [m.fahrWeg <= TAKT.haltM, `rollt ${(m.fahrWeg || 0).toFixed(2)} m (v ${(m.v || 0).toFixed(1)} m/s)`],
        [m.gierGesamt <= TAKT.gierGrad, `gier ${(m.gierGesamt || 0).toFixed(1)}°`],
    ]);
}
// T4 Der Wechsel am Steilhang (F1): jede zeichnende Stufe am Wagen, je Rückkehr nach Third (Ego drehte ≥ egoGrad) die Kamera
// nach 10 Bildern am Ziel ihres Gesetzes (Gier + driftFolge · Drift, H3), Ruck (das Soll von fahrzeug.K3 Staffel 2, vorher 0,07: die Bildzeit zitterte die Feder 0,03) und
// Gleichlauf p95, Höhe über der Ebene des Wagens p05.
const WECHSEL = {
    stufeM: 0.2,
    egoGrad: 70,
    azGrad: 10,
    ruckM: 0.02,
    gleichMax: 0.2,
    hochMin: 10,
    wiederaufGrad: 1,
    sprungM: 0.5,
    abV: 7.5,
    fovGrad: 0.5,
    // die Reihe je Lauf: geradeaus · die Maus hält das Rig 0,6 und 1,2 rad seitlich (der Wagen steht zwischen Kamera und Flanke:
    // dort sprang sie 10,04 und 8,85 m) · −0,6 rad (die freie Seite) · 10 Bilder rechts gelenkt
    reihe: [
        { lenk: 0, bilder: 0 },
        { lenk: 0, bilder: 0, maus: 0.6 },
        { lenk: 0, bilder: 0, maus: 1.2 },
        { lenk: 0, bilder: 0, maus: -0.6 },
        { lenk: 1, bilder: 10 },
    ],
};
// DER TÄTER DES SPRUNGS (front-brand): je Sicht über dem Soll das Bild des größten Wegs (j, der Abstieg fällt in Bild 3), der
// Halt des Arm-Wurfs und wer ihn hielt — ein Bau (`bau` ≤ `t`: die Kugel am Werk, im Abstieg der verlassene Wagen) oder das
// Gelände —, der Arm danach, der Rest des Übergangs und der Wagen, wie er im Bild des Abstiegs stand (Stufe, Maß der
// gezeichneten Gestalt, Nick · Wank, Boxen). Ohne Wurf im Bild (Ego) nennt die Zeile nur Bild und Rest.
// Der Halter beim Namen: fällt der Wurf OHNE den verlassenen Wagen frei (`frei` 1), hält ER den Arm.
const werText = (x) =>
    `Bild ${x.j}: ` +
    (x.t == null
        ? "kein Arm-Wurf"
        : x.t >= 1
          ? `der Arm steht frei (${x.arm}, Wurf ${x.len} m)`
          : `der Arm fällt auf ${x.arm} — der Wurf (${x.len} m) hält bei ${x.t} ${x.frei >= 1 ? "am verlassenen Wagen" : x.bau <= x.t ? "an einem Bau" : `am Gelände (Bau ${x.bau})`}`) +
    (x.schulter || x.steig ? `, der Drehpunkt rückt (Schulter ${x.schulter} m · Aufstieg ${x.steig} m)` : "") +
    (Math.abs(x.leib) >= 0.25
        ? `, der Leib tritt ${x.leib} m in EINEM Bild${x.aufBau ? " auf einen Bau" : ""} — die Kamera geht ${x.hoch} m in der Höhe mit`
        : Math.abs(x.deckel) >= 0.25
          ? `, der Boden-Deckel springt ${x.deckel} m`
          : "") +
    `, Rest des Übergangs ${x.rest} m` +
    (x.wagen
        ? `, der Wagen Stufe ${x.wagen.stufe}${x.wagen.mass ? "" : " OHNE Gestalt-Maß"} · Nick ${x.wagen.nick}° · Wank ${x.wagen.wank}° · ${x.wagen.blocker} Boxen`
        : "");
function abWerText(m) {
    const z = (m.abWer || []).flatMap((x, i) =>
        x && m.abSprung[i] > WECHSEL.sprungM ? [`${i ? "Ego" : "Third"} ${werText(x)}`] : []
    );
    return z.length ? ` — ${z.join(" · ")}` : "";
}
// DIE REIHE DER ABSTIEGE (`WECHSEL.reihe`): je Lage ein frischer GT vom Start-Ort — G geradeaus, L/R gelenkt, die Zahl die
// gelenkten Bilder —, dann der Abstieg in Third. `--reihe n` (die Suche) fährt das Gitter Lenkung × Bilder (je 10) bis n Lagen.
const wechselReihe = (n) => {
    if (!(n > 0)) return WECHSEL.reihe;
    const g = [0.6, -0.6, 1.2, -1.2, 1.8, -1.8, 2.4, -2.4, 3.1].map((maus) => ({ lenk: 0, bilder: 0, maus }));
    for (let b = 0; g.length < n; b += 10) for (const lenk of b ? [-1, 1, 0] : [0]) if (g.length < n) g.push({ lenk, bilder: b });
    return g.slice(0, n);
};
const reiheText = (m) =>
    (m.abReihe || [])
        .filter((a) => !(a.v >= WECHSEL.abV && a.sprung <= WECHSEL.sprungM))
        .map((a) => `${a.lage} (${a.v} m/s) ${a.sprung} m${a.wer ? ` ${werText(a.wer)}` : ""}`)
        .join(" · ");
const wechselBericht = (m) => {
    const vW = wechselVerdict(m);
    check(
        "T4 Wechsel Third → Ego → Third in der Fahrt am Steilhang bergab: jede Stufe am Wagen, die Kamera hinter ihm, über der Fahrbahn, ohne Ruck",
        vW.length === 0,
        `${JSON.stringify(m)}${taeter(vW)}`
    );
};
function wechselVerdict(m) {
    if (!m || m.gestartet !== true) return [m && !m.ort ? "steilhang: kein Ort (vakuös)" : "wechsel start"];
    const W = WECHSEL;
    return urteil([
        [m.stufeM <= W.stufeM, `stufe ${m.stufeWer} ${m.stufeM} m neben dem Wagen (sie fährt nicht mit)`],
        [m.band > 0, "band: kein Band-Partner im Ritt (vakuös)"],
        [
            m.ego.length === 2 && m.ego.every((g) => g >= W.egoGrad),
            `ego: die Gier drehte ${m.ego.join(" · ")}° (vakuös, Soll 2 × ≥ ${W.egoGrad}°)`,
        ],
        [
            m.nach10.length === 2 && m.nach10.every((g) => g <= W.azGrad),
            `kamera ${m.nach10.join(" · ")}° neben der Gier 10 Bilder nach dem Wechsel (die alte Richtung)`,
        ],
        [
            m.abSprung.length === 2 && m.abV.every((v) => v >= W.abV) && m.abSprung.every((x) => x <= W.sprungM),
            `absteigen in voller Fahrt (${m.abV.join(" · ")} m/s): die Kamera springt ${m.abSprung.join(" · ")} m je Bild (Third · Ego, Soll ≤ ${W.sprungM})${abWerText(m)}`,
        ],
        [
            (m.abReihe || []).length >= W.reihe.length && !reiheText(m),
            (m.abReihe || []).length >= W.reihe.length
                ? `absteigen, die Reihe der Lagen (Third, Soll ≤ ${W.sprungM} m je Bild bei ≥ ${W.abV} m/s): ${reiheText(m)}`
                : `absteigen, die Reihe: ${(m.abReihe || []).length} von ${W.reihe.length} Lagen gefahren (vakuös)`,
        ],
        // die Lage, an der die Kamera sprang, ist bewiesen gefahren: in mindestens einer Lage glitt der Arm zum verlassenen Wagen
        [
            !W.reihe.length || (m.abReihe || []).some((a) => a.zieht > 0),
            "absteigen, die Reihe: in keiner Lage stand der verlassene Wagen im Arm (vakuös — die Maus-Lagen treffen ihn nicht mehr)",
        ],
        [
            m.abFov?.length === 3 && m.abFov.every((x) => x <= W.fovGrad),
            `sichtfeld: Ego → Third und der Abstieg in voller Fahrt springen ${m.abFov?.join(" · ")}° je Bild (Wechsel · Third · Ego, Soll ≤ ${W.fovGrad})`,
        ],
        // eine Zahl ohne Bilder ist nie grün (null ist nie 0, Lehre 17)
        [m.ruckN >= 20 && m.ruckP95 <= W.ruckM, `ruck p95 ${m.ruckP95} m quer je Bild (Soll ≤ ${W.ruckM}, ${m.ruckN} Bilder)`],
        [
            m.gleichN >= 20 && m.gleichP95 <= W.gleichMax,
            `gleichlauf p95 ${m.gleichP95} (Soll ≤ ${W.gleichMax}, ${m.gleichN} Bilder): das Bild neben der Physik`,
        ],
        [
            m.hochN >= 20 && m.hochP05 >= W.hochMin,
            `hoch p05 ${m.hochP05}° über der Ebene des Wagens (Soll ≥ ${W.hochMin}°, ${m.hochN} Bilder)`,
        ],
        [
            m.wiederauf <= W.wiederaufGrad,
            Number.isFinite(m.wiederauf)
                ? `wiederaufstieg ${m.wiederauf}° neben der Gier`
                : "wiederaufstieg: kein Bild ohne Sim-Schritt (vakuös)",
        ],
    ]);
}

// DAS FAHR-GESETZ EINES REZEPTS (der Satz, den Probefahrt und Welt fahren): exportDrive über die Vorgabe und den Patch des Rezepts.
const gesetzVon = (VC, pid) => VC.fahrGesetz(VC.exportDrive({ ...VC.DEFAULT_P, ...VC.presetPatch(pid) }));
// DIE ART DER GATTUNG (vehicle-core `gattungArt`): trägt sie einen Motor, fährt sie auf Land — was das Gesetz ihr nicht gibt
// (Drehzahl ohne Motor, Rückwärtsgang an Land ohne Rad), misst die Linse an ihr nicht; ohne das Feld (ein alter Kern) misst sie alles.
const artVon = (VC, pid) =>
    VC.exportDrive({ ...VC.DEFAULT_P, ...VC.presetPatch(pid) }).art || { motor: true, medium: "land" };
// ── K2–K4, K6–K8 — DER FAHR-SCHRITT AM KERN SELBST (Node; dieselbe Funktion, die Probefahrt und Welt rufen). ──
function kernProbe(VC) {
    if (!VC || typeof VC.fahrSchritt !== "function" || typeof VC.fahrGesetz !== "function")
        return [["K2 der Kern trägt den Fahr-Schritt", false, "vehicle-core ohne fahrSchritt/fahrGesetz"]];
    const DT = 1 / 60;
    const lauf = (pid, boden, n, eingabe, x0) => {
        const G = gesetzVon(VC, pid);
        const z = VC.fahrZustand(x0 || 0, 0, 0);
        VC.fahrStand(z, G, boden, 0);
        const m = { luft: 0, sprung: 0, G, z };
        let y0 = z.y;
        for (let i = 0; i < n; i++) {
            VC.fahrSchritt(z, eingabe(i, z), G, boden, DT);
            m.sprung = Math.max(m.sprung, Math.abs(z.y - y0));
            y0 = z.y;
            if (z.luft) m.luft++;
        }
        return m;
    };
    const rad = (g) => (g * Math.PI) / 180;
    const out = [];
    // K2 — die Steig-Grenze je Rezept (Vollgas 4 s aus dem Stand: kommt er 0,5 m voran?) gegen tan α = μ.
    const grenzen = [];
    let k2 = true;
    for (const pid of Object.keys(VC.PRESETS)) {
        let lo = 0;
        let hi = 89;
        for (let it = 0; it < 22; it++) {
            const a = (lo + hi) / 2;
            const t = Math.tan(rad(a));
            const m = lauf(
                pid,
                (x) => x * t,
                240,
                () => ({ throttle: 1 })
            );
            if (m.z.x > 0.5) lo = a;
            else hi = a;
        }
        const mu = VC.FAHR.maxGrip * gesetzVon(VC, pid).grip;
        const soll = (Math.atan(mu) * 180) / Math.PI;
        grenzen.push(`${pid} ${lo.toFixed(1)}°/${soll.toFixed(1)}°`);
        if (!(lo <= soll + 0.5)) k2 = false;
    }
    out.push(["K2 Reibkreis längs: kein Rezept steigt steiler als tan α = μ", k2, grenzen.join(" · ")]);
    // K3 — Halt am 21°-Hang ohne Eingabe; über dem Reibkreis (50°) rutscht der Wagen.
    const h21 = lauf(
        "gt",
        (x) => x * Math.tan(rad(21)),
        300,
        () => ({})
    );
    const h50 = lauf(
        "gt",
        (x) => x * Math.tan(rad(50)),
        120,
        () => ({})
    );
    out.push([
        "K3 Halt: 21°-Hang ohne Eingabe hält (≤ 0,01 m, Gier 0), 50° rutscht",
        Math.abs(h21.z.x) <= 0.01 && Math.abs(h21.z.yaw) < 1e-6 && h50.z.x < -1,
        `21°: ${h21.z.x.toFixed(3)} m · 50°: ${h50.z.x.toFixed(2)} m`,
    ]);
    // K4 — der Quer-Hangabtrieb (Gefälle nach +z: links = −z liegt höher).
    const quer = (a) => (x, z) => -z * Math.tan(rad(a));
    const q35 = lauf("gt", quer(35), 300, () => ({ throttle: 0.4 }));
    const q30 = lauf("gt", quer(30), 300, () => ({}));
    const q50 = lauf("gt", quer(50), 300, () => ({}));
    out.push([
        "K4 Querhang: Fahrt längs 35° ohne Lenkung driftet talwärts, am Stand hält 30°, 50° rutscht",
        q35.z.z > 0.3 && Math.abs(q30.z.z) <= 0.01 && q50.z.z > 1,
        `35° Fahrt ${q35.z.z.toFixed(2)} m · 30° Stand ${q30.z.z.toFixed(3)} m · 50° Stand ${q50.z.z.toFixed(2)} m`,
    ]);
    // K5 (die Vertikale: Kuppe, Klippe) richtet seit w11-fahrzeug die Prüfstrecke der Garage — Kuppe, Kicker, Lücke, Tisch und
    // Landung im Gelände-Gesetz, gefahren vom Fahrer der Linie (gate:garage-labor G11: Flug, Landestoß, Bodenkontakt, Federweg).
    // K7 — DIE WAND IST EIN SPRUNG DES BODENS: der GT steht auf ebenem Boden, dann liegt der Boden
    // unter ihm auf einmal 0,35 m höher (der Schub des Wirts quer auf höheren Grund). Die Wand hält EINEN Schritt (der Wirt
    // schiebt heraus), dann steigt der Wagen auf sein Gesetz, je Schritt höchstens eine Stufe.
    {
        const G7 = gesetzVon(VC, "gt");
        const z7 = VC.fahrZustand(0, 0, 0);
        VC.fahrStand(z7, G7, () => 0, 0);
        const hoch = () => 0.35;
        const ys = [];
        for (let i = 0; i < 6; i++) {
            VC.fahrStand(z7, G7, hoch, DT);
            ys.push(z7.y);
        }
        const stufe7 = VC.FAHR.schritt.stufeRad * G7.radR;
        const gehalten = Math.abs(ys[0]) <= 1e-9;
        const steigt = ys.slice(1).every((y, i) => y - (i === 0 ? ys[0] : ys[i]) <= stufe7 + 1e-9);
        const steht = Math.abs(ys[2] - 0.35) <= 0.01 && Math.abs(ys[5] - 0.35) <= 0.01;
        out.push([
            "K7 die Wand ist ein Sprung des Bodens: sie hält EINEN Schritt, dann steigt der Wagen auf sein Gesetz (je Schritt ≤ eine Stufe) — nie für immer darunter",
            gehalten && steigt && steht,
            `Boden +0,35 m: Höhe je Schritt ${ys.map((y) => y.toFixed(3)).join(" · ")} (Stufe ${stufe7.toFixed(3)} m)`,
        ]);
    }
    // K6 — DIE VERWINDUNG: bilinear verwundener Boden, die vier Aufstandspunkte ±tau um die Ebene. Kein Rad
    // liegt tiefer im Boden als sein Federweg (auf.hub — der GT federt ein Rad einzeln, ein starres Werk nie), und wo der
    // Federweg trägt, hebt die Verwindung den Wagen nicht.
    const Pv = { ...VC.DEFAULT_P, ...VC.presetPatch("gt") };
    const Dv = VC.exportDrive(Pv);
    const Ggt = VC.fahrGesetz(Dv);
    const av = Ggt.auf;
    const starr = VC.fahrGesetz(Dv, { vorn: av.vorn, hinten: av.hinten, quer: av.quer, bauch: av.bauch, hub: 0 });
    const mL = (av.vorn + av.hinten) / 2;
    const hL = (av.vorn - av.hinten) / 2;
    const verwunden = (tau) => (x, z) => tau * ((x - mL) / hL) * (-z / av.quer);
    const tief = (G, tau) => {
        const boden = verwunden(tau);
        const z = VC.fahrZustand(0, 0, 0);
        VC.fahrStand(z, G, boden, 0);
        let pen = 0;
        // Fahrt-Rahmen des Kerns bei yaw 0: vorn +x, links −z
        for (const l of [av.vorn, av.hinten])
            for (const q of [av.quer, -av.quer]) {
                const ebene = z.y + Math.tan(z.steig) * l + Math.tan(z.wank) * q;
                pen = Math.max(pen, boden(l, -q) - ebene);
            }
        return { pen, y: z.y };
    };
    const hubGt = av.hub > 0 ? av.hub : 0;
    const v45 = tief(Ggt, 0.45);
    const s45 = tief(starr, 0.45);
    const v10 = tief(Ggt, 0.1);
    out.push([
        "K6 Verwindung: kein Rad tiefer im Boden als sein Federweg (GT: radHub × radR, starr: 0); im Federweg hebt sie nicht",
        hubGt > 0 && v45.pen <= hubGt + 1e-9 && s45.pen <= 1e-9 && Math.abs(v10.y) <= 1e-9,
        `GT tau 0,45: ${v45.pen.toFixed(3)} m im Boden (Federweg ${hubGt.toFixed(3)}) · starr tau 0,45: ${s45.pen.toFixed(3)} m · GT tau 0,10: Hub ${v10.y.toFixed(3)} m`,
    ]);
    const r8 = (out.reifen = reifenMessung(VC)); // die Zeile REIFEN liest die Station fahrzeug.K1
    const v8 = reifenVerdict(r8);
    out.push([
        `K8 Reifen (fahrzeug.K1): Spitze je Achse und Rezept bei 6–10°, bis 30° ≥ 15 % Abfall; Takt ≥ 240 Hz, die Kosten gegen die Eichung (≤ ${TAKT_EICH.k8} Eichungen je 1000 Schritte)`,
        !v8.length,
        `Takt ${r8.hz} Hz · ${r8.kostenUs} µs · ${r8.kostenEich} Eichungen je 1000 (Eichung ${r8.eichMs} ms) ${v8.join(" · ")}`,
    ]);
    const [G9, m9] = [gesetzVon(VC, "gt"), { achse: 0, lenk: 0, schwimm: 0 }];
    lauf(
        "gt",
        () => 0,
        270,
        (i, z) => {
            const w = +((Math.abs(Math.atan2(z.vlat, z.vlong)) * 180) / Math.PI).toFixed(1);
            if (i < 150) m9.achse = Math.max(m9.achse, w);
            else
                [m9.schwimm, m9.lenk] = [
                    Math.max(m9.schwimm, w),
                    Math.max(m9.lenk, +(Math.abs(z.yawRate * z.speed) / (G9.g * G9.maxGrip * G9.grip)).toFixed(2)),
                ];
            return { throttle: 1, steer: +(i >= 150) };
        }
    );
    out.push([
        "K9 Fahr-Gefühl: Gas, dann voller Einschlag — Fahrt an der Bug-Achse ≤ 10°, v·ω ≤ 1,8 g·μ, Schwimmwinkel ≤ 40°",
        !gefuehlVerdict(m9).length,
        JSON.stringify(m9),
    ]);
    // K10 DER TRITT IST ANALOG (w16-fahrt-weg): der GT nach 4 s Gas 0,5 s Bremse — ein Viertel Tritt verliert halb so viel
    // Tempo wie ein halber (0,4–0,6; beide unter dem Reibkreis, der Fahrtwind zählt in beide). Bis hier bremste jeder Druck voll:
    // der Abzug des Pads ein Schalter, der Fahrer der Welt drehte sich im Bogen (am Kern von main ROT: 1,00).
    const ab = (b) =>
        lauf(
            "gt",
            () => 0,
            270,
            (i) => (i < 240 ? { throttle: 1 } : { brake: b })
        ).z.speed;
    const k10 = (ab(0) - ab(0.25)) / (ab(0) - ab(0.5));
    out.push(["K10 der Tritt ist analog", Math.abs(k10 - 0.5) <= 0.1, k10.toFixed(2)]);
    const r11 = (out.boden = bodenMessung(VC)); // die Zeile BODEN liest die Station fahrzeug-medium (Fahrt je Boden, Rinne)
    const v11 = bodenVerdict(r11);
    out.push([
        "K11 das Rad im Boden (fahrzeug-medium): der GT bremst 50 → 1 km/h auf Fels, trockenem und nassem Lehm drei verschiedene Wege; Roll-Widerstand je Boden im Band der Quelle, er sinkt ein und gräbt nach 10 Durchfahrten die Rinne",
        !v11.length,
        `Weg ${r11.weg.fest} · ${r11.weg.trocken} · ${r11.weg.nass} m · f_r ${r11.fr.fest} · ${r11.fr.trocken} · ${r11.fr.nass} · Einsinken ${r11.sinkCm} cm · Rinne 1/10 ${r11.rinne.z1} → ${r11.rinne.z10} cm (Fels ${r11.rinne.fels}) · Kufe ${r11.kufe} ${v11.join(" · ")}`,
    ]);
    return out;
}
// ── K11 DAS RAD IM BODEN (fahrzeug-medium, karte2.mensch.fahrzeug.medium#2 „die Saat ändert die Physik nicht“): der Boden unter
// dem Rad ist ein Teil der Fahrt — Haftung, Roll-Widerstand und Einsinken (vehicle-core `radImBoden`, Bekker; der Wirt reicht ihn
// als e.boden). Das Orakel ist die QUELLE, nie die Zeile des Spiels: der Druck-Einsinken-Satz von Lean Clay bei 22 % / 32 % Wasser
// (Wong 2001 über NASA/TM-20250006958 Tafel 1). Die Bänder des Roll-Widerstands F/N des PKW-Rads: auf Beton 0,010–0,015
// (Gillespie, Bosch 0,013), auf mittelfestem Boden 0,04–0,08 (Engineering ToolBox; Wong 0,08, Bosch „unbefestigt“ 0,05), auf
// dem Acker 0,10–0,35 (Bosch); die Rinne nach 10 Durchfahrten 1,65–6,48 × der ersten (US Army: +65 … 548 %), auf Fels keine.
// Bis fahrzeug-medium fuhr der Kern auf jedem Boden dieselbe Fahrt (exportDrive trug kein Rad im Boden: am alten Kern ROT).
const BODEN_QUELLE = {
    lehm: { trocken: { n: 0.2, kc: 16.43, kphi: 1724.69 }, nass: { n: 0.15, kc: 1.52, kphi: 119.61 } },
    fest: [0.01, 0.015],
    trocken: [0.04, 0.08],
    nass: [0.1, 0.35],
    rinne: [1.65, 6.48],
    wegM: 0.1, // drei Wege, je zwei mindestens so weit verschieden
};
function bodenMessung(VC) {
    const DT = 1 / 60;
    const G = gesetzVon(VC, "gt");
    const Q = BODEN_QUELLE;
    const satz = (w) => (typeof VC.radImBoden === "function" && G.rad ? VC.radImBoden(G.rad, Q.lehm, w, 0) : null);
    const r3 = (v) => +v.toFixed(3);
    const bremse = (b) => {
        const z = VC.fahrZustand(0, 0, 0);
        VC.fahrStand(z, G, () => 0, 0);
        z.vlong = z.speed = 50 / 3.6;
        let s = 0;
        for (let i = 0; i < 1200 && z.vlong > VC.FAHR.schritt.bremsV; i++) {
            const x0 = z.x;
            VC.fahrKraefte(z, { brake: 1, boden: b }, G, DT); // die Folge von fahrSchritt (Kräfte, dann Stand) über die Exporte
            VC.fahrStand(z, G, () => 0, DT);
            s += z.x - x0;
        }
        return { s: r3(s), y: z.y };
    };
    const [tr, na] = [satz(0), satz(1)];
    const [f, t, n] = [bremse(null), bremse(tr), bremse(na)];
    const cr = G.reibung / G.g;
    const z = (k) => (typeof VC.radImBoden === "function" && G.rad ? VC.radImBoden(G.rad, Q.lehm, 1, k).z : 0);
    const kufe = (() => {
        const Gk = VC.fahrGesetz(VC.exportDrive({ ...VC.DEFAULT_P, epoche: 0 }));
        return Gk && Gk.rad && Gk.rad.kufe && Gk.rad.l > 0 ? `${Gk.rad.l.toFixed(2)} m Läufer` : "kein Läufer";
    })();
    return {
        weg: { fest: f.s, trocken: t.s, nass: n.s },
        fr: { fest: r3(cr), trocken: r3(cr + (tr ? tr.fr : 0)), nass: r3(cr + (na ? na.fr : 0)) },
        sinkCm: +((f.y - n.y) * 100).toFixed(2),
        sollCm: na ? +(na.z * 100).toFixed(2) : 0,
        rinne: {
            z1: +(z(0) * 100).toFixed(2),
            z10: +(z(9) * 100).toFixed(2),
            fels: typeof VC.radImBoden === "function" ? VC.radImBoden(G.rad, null, 1, 9).z : 0,
        },
        kufe,
    };
}
const bodenVerdict = (m) => {
    const Q = BODEN_QUELLE;
    const im = (v, [lo, hi]) => v >= lo && v <= hi;
    const o = [];
    const w = m.weg;
    if (!(w.fest - w.trocken >= Q.wegM && w.trocken - w.nass >= Q.wegM)) o.push(`fahrt: ${w.fest} · ${w.trocken} · ${w.nass} m (jeder Boden dieselbe Fahrt)`);
    for (const k of ["fest", "trocken", "nass"]) if (!im(m.fr[k], Q[k])) o.push(`f_r ${k} ${m.fr[k]} ∉ [${Q[k]}]`);
    if (!(m.sollCm > 0) || Math.abs(m.sinkCm - m.sollCm) > 0.05) o.push(`einsinken: ${m.sinkCm} cm im Stand gegen ${m.sollCm} cm des Gesetzes`);
    if (!(m.rinne.z1 > 0) || !im(m.rinne.z10 / m.rinne.z1, Q.rinne) || m.rinne.fels !== 0) o.push(`rinne: ${m.rinne.z1} → ${m.rinne.z10} cm, Fels ${m.rinne.fels}`);
    if (m.kufe === "kein Läufer") o.push("kufe: der Schlitten trägt keinen Läufer im Boden");
    return o;
};
// K9 DAS FAHR-GEFÜHL AM KERN (bis w12-fahrzeug-decke gate:vehicle-drive B-e am Ritt der Welt — die Welt fährt diesen Schritt,
// S1 Labor = Welt; das Bild folgt der Gier: Playtest V18150Ride; der Rad-Kontakt: Station R, p75 ≤ 0,03 m): der GT 150 Schritte
// Gas geradeaus, dann 120 mit vollem Einschlag — achse die Fahrt an der Bug-Achse · lenk die Quer-Kinematik v·ω in der
// Reifen-Grenze g·μ · schwimm im vollen Einschlag läuft er nicht quer.
const GEFUEHL = { achse: 10, lenk: 1.8, schwimm: 40 };
const gefuehlVerdict = (m) =>
    Object.keys(GEFUEHL)
        .filter((k) => !(m[k] <= GEFUEHL[k]))
        .map((k) => `${k} ${m[k]}`);
// ── K8 DER REIFEN: die Seitenkraft je 0,1° Schlupf bis 30°, vorn vlat = c·ω, hinten −b·ω (die andere Achse schlupffrei);
// der Takt (`taktHz`) bei 12 m/s, Vollgas und vollem Einschlag; in der Welt (W-Kette, `reifenWeltVerdict`) der Bremsweg
// 50 → 0 km/h Gras gegen Weg (`boden`), nass gegen trocken auf beiden (KETTE.nass), μ(gras) halb in der Stoff-Zeile (`zeile`) ──
const REIFEN = { spitze: [6, 10], abfall: 0.15, hz: 240, boden: 1.5, nass: 1.3, zeile: 1.3, labor: 1 };
// DER TAKT des Fahr-Schritts an EINEM Aufruf (z, e, G, dt): die gröbste Teilung in n gleiche Aufrufe, die Tempo, Gier und
// Lenkung nicht mehr ändert, als Rate n / dt — K8 am Kern, in der Seite (`__taktHz`) an jedem Schritt der Welt (S1).
function taktHz(VC, z0, e, G, dt) {
    const lauf = (n, z = { ...z0 }) => {
        for (let k = 0; k < n; k++) VC.fahrKraefte(z, e, G, dt / n);
        return [z.vlong, z.vlat, z.yawRate, z.yaw, z.steer].join();
    };
    let n = 1;
    while (n < 16 && lauf(2 * n) === lauf(1)) n *= 2;
    return n / dt;
}
function reifenMessung(VC) {
    const m = { achsen: [] };
    let G;
    for (const pid of Object.keys(VC.PRESETS)) {
        G = gesetzVon(VC, pid);
        for (const [wo, hebel] of [
            ["vorn", G.c],
            ["hinten", -G.b],
        ]) {
            const f = [];
            for (let g = 1; g <= 300; g++) {
                const w = ((15 + G.slipEps) * Math.tan((g * Math.PI) / 1800)) / G.L;
                const z = Object.assign(VC.fahrZustand(0, 0, 0), { vlong: 15, yawRate: w, vlat: hebel * w });
                f.push(Math.abs(VC.fahrKraefte(z, {}, G, 0).aLat));
            }
            const i = f.indexOf(Math.max(...f));
            m.achsen.push({ wo: pid + " " + wo, spitze: (i + 1) / 10, abfall: 1 - f[299] / f[i] });
        }
    }
    m.hz = taktHz(VC, Object.assign(VC.fahrZustand(0, 0, 0), { vlong: 12 }), { throttle: 1, steer: 1 }, G, 1 / 60);
    // DIE KOSTEN GEGEN DIE EICHUNG (`eichMs`): 20 Blöcke zu 1000 Kräfte-Schritten, je Block die Eichung daneben
    const z = VC.fahrZustand(0, 0, 0);
    let [ms, eich] = [0, 0];
    for (let b = 0; b < 20; b++) {
        const t0 = performance.now();
        for (let i = 0; i < 1000; i++) VC.fahrKraefte(z, { throttle: 1, steer: i & 64 ? 1 : -1 }, G, 1 / 60);
        ms += performance.now() - t0;
        eich += eichMs(TAKT_EICH.eichN);
    }
    [m.kostenUs, m.eichMs, m.kostenEich] = [+(ms / 20).toFixed(2), +(eich / 20).toFixed(4), +(ms / eich).toFixed(2)];
    return m;
}
function reifenVerdict(m) {
    if (!m.achsen.length) return ["reifen ohne Achse"];
    return urteil([
        ...m.achsen.flatMap((a) => [
            [a.spitze >= REIFEN.spitze[0] && a.spitze <= REIFEN.spitze[1], `spitze ${a.wo} ${a.spitze}°`],
            [a.abfall >= REIFEN.abfall, `abfall ${a.wo} ${Math.round(a.abfall * 100)} %`],
        ]),
        [m.hz >= REIFEN.hz, `takt ${m.hz} Hz`],
        // ZEIT (w28-tor-bruch, z388): Eichungen sind Wanduhr auf dem geteilten Läufer — am Lande-Tor meldet die Schwelle (`mass`); eine
        // fehlende Messung (blind) bleibt BRUCH
        [m.kostenEich != null && mass("ZEIT", m.kostenEich <= TAKT_EICH.k8, `kosten ${m.kostenEich} Eichungen je 1000`), `kosten ${m.kostenEich} Eichungen je 1000 Schritte (Soll ≤ ${TAKT_EICH.k8}; ${m.kostenUs} µs, Eichung ${m.eichMs} ms)`], // prettier-ignore
    ]);
}

// ── DAS STATIONS-VERDIKT (pure Funktion; Browser-Probe UND Selbst-Test). ──
const STATION = {
    laborM: 0.01,
    sprungM: 0.5,
    querM: 0.3,
    rolleRad: 1,
    lenkRad: 0.1,
    spaltM: 0.03,
    schubM: 0.01,
    sattelRad: 0.01,
    standM: 0.05,
    // S4: die Flug-Höhe der Station (Räder über dem Grund), ab der abgestiegen wird — 10× die Stand-Toleranz: ein Wagen, der in
    // der Luft hängen bliebe, steht dort sichtbar über ihr. Die Landform trägt an der Wiese einen Hang von 3,7 m: der Wagen
    // fliegt 87 Takte, höchstens 0,69 m über dem Grund (die 1 m davor fand nur die 8,5-m-Klippe der alten Welt).
    flugM: 0.5,
    // L (die Orte der Leben-Schau): eine Rad-Stufe des GT (FAHR.schritt.stufeRad · radR ≈ 0,17 m) ist das Maß
    unterM: 0.2, // so tief darf der Wagen höchstens unter der Ebene seiner Räder liegen (einen Schritt lang: die Wand)
    unterN: 3, // so viele Sim-Schritte höchstens mehr als 5 cm darunter (die Wand hält einen, das Steigen zwei)
    versetztM: 0.2, // so weit versetzt der Kontakt-Löser den Wagen je Schritt höchstens über die eigene Fahrt hinaus
    wegM: 5, // so weit fährt der GT mit W nach dem Kontakt mindestens (er steht nie für immer)
    randM: 10, // der Spalt ist ein Spalt: der Rand liegt so hoch über seinem Grund (sonst ist L2 vakuös)
    fallM: 3, // so tief fällt der Wagen hinter der Kante mindestens
    // L3–L5 der Stoß: das EINE Impuls-Gesetz (Masse aus Leib und Kern, Stoß-Zahl, Impuls-Austausch)
    stossVMin: 3, // m/s: so schnell fährt der GT mindestens in den Stoß (sonst ist die Probe vakuös)
    rueckprallMs: -0.3, // m/s: so weit rückwärts prallt der Wagen am Fels in den 8 Schritten nach dem Stoß mindestens
    wagenWegM: 0.3, // m: so weit rutscht der gestoßene geparkte GT mindestens
    wagenFahrt: 0.2, // Anteil der Fahrt, den der stoßende Wagen nach dem Stoß mit einem gleich schweren behält
    baerWegM: 0.5, // m: so weit stößt der Wagen den Bären mindestens
    baerFahrt: 0.5, // Anteil der Fahrt, den der Wagen nach dem Stoß mit dem leichteren Bären behält
    wagenHaltM: 0.05, // m: so weit rutscht ein gebremster GT höchstens, wenn ein Mensch gegen ihn läuft
    lockstepM: 1e-6, // m: so weit dürfen Wagen und Bär nach 200 Sim-Schritten je nach Bildrate abweichen (0710-5)
    sitzM: 0.03, // m: so weit dürfen die Oberschenkel über oder in der Sitzfläche liegen (0710-4 Klasse 4)
    ankerM: 0.05, // m: so weit darf das Hüftgelenk neben dem Sitz-Anker stehen
    blickGrad: 5, // °: so weit darf der sitzende Leib neben die Fahrt schauen
    schwimmTiefM: 0.25, // m: so tief darf ein gleitender Schwimmer unter seiner Schwimm-Linie liegen (die Wellen ±0,2)
    hautAussen: 0.005, // Anteil der Haut des Reiters, der je Richtung außerhalb der Hülle des Wagens liegen darf
    spielerDv: 0.3, // m/s: so viel bekommt der Spieler mindestens vom rutschenden GT
    spielerTiefM: 0.12, // m: höchstens EIN Frame der Anfahrt (zwei Sim-Schritte bei 3,5 m/s) zwischen Kapsel und Blocker-Box
    liegtM: 0.05, // m: so weit darf die Quer-Weite der Hülle des liegenden Wagens neben seinen gezeichneten Ecken stehen (form#2)
};
function stationVerdict(s) {
    if (!s || !s.kern) return ["kern ohne fahrSchritt"];
    // je Probe `x` (fehlt sie oder hält ihre Vorbedingung nicht: ihr EINER Täter `t`) ihre Zeilen `z(x)`
    const probe = (x, t, z) => (x ? z(x) : [[false, t]]);
    const flug = (a) => a.imFlug && a.hoehe >= STATION.flugM;
    const hk = s.huelleKonsum || {};
    // (`ruheS` null: sie schliefen nie ein — `null <= 2` ist wahr, bis same.physik.reaktion#2 fiel der Stapel, der nie ruht, grün)
    const ruht = (k) => k && Number.isFinite(k.ruheS) && k.ruheS <= 2 && [k.boden, ...k.fugen].every((d) => Math.abs(d) <= 0.02);
    const [fk, sw, ls, sch, rw, sp, lk] = [s.frei, s.spielerWagen, s.lockSchwimmer, s.schwimmer, s.reiter, s.spalt, s.lockstep]; // prettier-ignore
    return urteil([
        ...probe(s.labor?.schritte > 0 && s.labor, "labor keine Spur", (l) => [
            [l.maxM <= STATION.laborM, `labor≠welt ${l.maxM.toFixed(3)} m (Schritt ${l.bei})`],
        ]),
        ...probe(s.klippe, "klippe nicht gefunden", (k) => [
            [k.sprung <= STATION.sprungM, `klippe-sprung ${k.sprung.toFixed(2)} m je Schritt`],
            [k.luft > 0, "klippe ohne Flug"],
        ]),
        ...probe(s.absteigen, "absteigen keine Probe", (a) =>
            probe(flug(a), `absteigen nicht im Flug (vakuös, ${(a.hoehe || 0).toFixed(2)} m)`, () => [
                [
                    Math.abs(a.ueberBoden) <= STATION.standM,
                    `absteigen-luft: der Wagen hängt ${a.ueberBoden.toFixed(2)} m über der Ebene seiner Räder`,
                ],
                [a.sprung <= STATION.sprungM, `absteigen-sprung ${a.sprung.toFixed(2)} m je Schritt`],
            ])
        ),
        ...probe(s.quer, "querhang nicht gefunden", (q) => [
            [q.drift >= STATION.querM, `querhang ohne Abtrieb (Quer-Abdrift ${q.drift.toFixed(2)} m)`],
        ]),
        ...probe(s.raeder, "raeder keine Probe", (rd) => [
            ...probe(rd.leaves > 0, "raeder starr (keine Rad-Instanz)", () => [
                [rd.rolle >= STATION.rolleRad, `raeder rollen nicht (${rd.rolle.toFixed(2)} rad)`],
                [
                    rd.lenk >= STATION.lenkRad && rd.lenkHinten <= 0.01,
                    `raeder lenken nicht (vorn ${rd.lenk.toFixed(3)} · hinten ${rd.lenkHinten.toFixed(3)} rad)`,
                ],
                // der Bremssattel (R:s) steht je Ecke als eigenes Leaf und hängt an der Nabe wie im Labor: er rollt nie
                ...probe(rd.stehend > 0, "raeder ohne Sattel (kein stehendes Rad-Leaf)", () => [
                    [rd.stehRolle <= STATION.sattelRad, `raeder Sattel rollt (${rd.stehRolle.toFixed(2)} rad)`],
                ]),
            ]),
            [rd.tauchBremse <= STATION.spaltM, `raeder tauchen beim Bremsen ${rd.tauchBremse?.toFixed(3)} m`],
            [rd.spaltP75 <= STATION.spaltM, `raeder Spalt p75 ${rd.spaltP75?.toFixed(3)} m`],
        ]),
        ...probe(s.pflicht, "pflicht keine Probe", (pf) =>
            probe(
                pf.satz === "bruch" && pf.ebene === "bruch",
                `pflicht still (fahrSatz ${pf.satz} · rittEbene ${pf.ebene})`,
                () => [[pf.leser === true, "pflicht-leser: _fahrSatz/_rittEbene lesen den Kern nicht durch _fahrSchrittGesetz"]]
            )
        ),
        ...["gleiten", "kapsel", "leibWagen", "leibTier"].map((k) => [
            hk[k] === true,
            `huelle-konsum ${k}: ${s.huelleKonsum ? "der Leser ruft die EINE Quelle nicht" : "keine Probe"}`,
        ]),
        ...probe(s.huelleHang, "huelle-hang keine Probe", (hg) =>
            probe(hg.schub >= 0.5, `huelle-hang vakuös (Schub ${(hg.schub || 0).toFixed(2)} m)`, () => [
                [hg.eindringen <= 0.01, `huelle-hang Schub ins Gelände ${hg.eindringen?.toFixed(2)} m`],
            ])
        ),
        // H4b DIE HÜLLE LIEGT MIT DEM BILD (form#2): der gekippte Wagen stößt mit dem Grundriss, den `_wagenLage` zeichnet
        ...probe(s.huelleLiegt, "huelle-liegt keine Probe", (hl) =>
            probe(hl.kipp >= 1.2, `huelle-liegt vakuös (Kipp ${(hl.kipp || 0).toFixed(2)} rad)`, () => [
                [
                    hl.fehl <= STATION.liegtM,
                    `huelle-liegt: stamm/koerper-bewegung.js _fahrHuelleStellen — der liegende Wagen trägt die Hülle des stehenden (quer ${hl.huelle.map((v) => v.toFixed(2)).join("…")} m, gezeichnet ${hl.bild.map((v) => v.toFixed(2)).join("…")} m)`,
                ],
            ])
        ),
        ...probe(s.huelleSchub, "huelle-schub keine Probe", (h) => [
            [h.weg <= STATION.schubM, `huelle-schub ein Wesen schob den Wagen ${h.weg?.toFixed(2)} m`],
        ]),
        // L1 DER HANGFUSS: nach JEDER Kontakt-Antwort steht der Wagen wieder auf dem Gesetz, der Schub je Schritt ist
        // begrenzt, er fährt weiter.
        ...probe(s.hangfuss, "hangfuss keine Probe", (hf) =>
            probe(
                hf.ziel && hf.kontakte >= 1,
                `hangfuss vakuös (Feuerstelle ${hf.ziel ? "steht" : "fehlt" + (hf.fehlt ? ": " + hf.fehlt : "")}, ${hf.kontakte || 0} Kontakte)`,
                () => [
                    [
                        hf.unterMax <= STATION.unterM && hf.unterN <= STATION.unterN,
                        `hangfuss-unter: der Wagen liegt ${hf.unterMax?.toFixed(2)} m unter der Ebene seiner Räder (${hf.unterN} Schritte > 0,05 m) — eine Kontakt-Antwort ohne Erdung`,
                    ],
                    [
                        hf.schubMax <= STATION.versetztM,
                        `hangfuss-schub: der Kontakt-Löser versetzt den Wagen in EINEM Schritt ${hf.schubMax?.toFixed(2)} m`,
                    ],
                    [hf.weg >= STATION.wegM, `hangfuss-steht: mit W nur ${hf.weg?.toFixed(2)} m gefahren`],
                ]
            )
        ),
        // L3–L5 DER STOSS: ein Stoß hat eine Folge — Rückprall am Fels, der Gegner bekommt seinen Impuls, ein Ereignis
        // für Kamera und Klang.
        ...[
            ["stossFels", "stoss-fels"],
            ["stossWagen", "stoss-wagen"],
            ["stossBaer", "stoss-baer"],
        ].flatMap(([k, name]) =>
            probe(s[k], `${name} keine Probe`, (m) =>
                probe(
                    m.kontakt >= 0 && m.vVor >= STATION.stossVMin,
                    `${name} vakuös (kein Stoß aus ≥ 3 m/s: Kontakt ${m.kontakt}, ${(m.vVor || 0).toFixed(2)} m/s)`,
                    () => {
                        const was = `${m.vVor.toFixed(2)} → ${m.vNach.toFixed(2)} m/s`;
                        const [wagen, baer] = [k === "stossWagen", k === "stossBaer"];
                        return [
                            // der Stoß gilt der Annäherung: gleitet der Gegner schon schneller fort, als der Wagen nachkommt, stößt
                            // nichts — die Ursache vor ihrem Symptom (der Wagen verliert dann Fahrt an einen Gegner, der schon fort ist)
                            [
                                !(m.ohneAnnaeherung > 0),
                                `${name}: Stoß ohne Annäherung (${m.ohneAnnaeherung}×, der Gegner glitt schon schneller fort) — die Fahrt statt der Relativ-Geschwindigkeit`,
                            ],
                            [
                                k !== "stossFels" || m.vMinNach <= STATION.rueckprallMs,
                                `${name}: kein Rückprall (${was}, kleinste Fahrt danach ${m.vMinNach?.toFixed(2)} m/s) — ein Stopp ohne Folge`,
                            ],
                            [
                                !(wagen || baer) || m.zielWeg >= (wagen ? STATION.wagenWegM : STATION.baerWegM),
                                wagen
                                    ? `${name}: der geparkte GT bewegt sich ${m.zielWeg?.toFixed(2)} m (${was}) — er bekommt keinen Impuls`
                                    : `${name}: der Bär bewegt sich ${m.zielWeg?.toFixed(2)} m (${was}) — er bekommt keinen Impuls`,
                            ],
                            [
                                !(wagen || baer) || m.vNach >= (wagen ? STATION.wagenFahrt : STATION.baerFahrt) * m.vVor,
                                wagen
                                    ? `${name}: der Wagen steht nach dem Stoß (${was}) — kein Impuls-Austausch`
                                    : `${name}: der Wagen steht am Bären (${was}) — kein Impuls-Austausch nach Masse`,
                            ],
                            [
                                m.ereignisse >= 1 && m.ruck > 0,
                                `${name}: kein Stoß-Ereignis (${m.ereignisse} Ereignisse, Kamera-Ruck ${(m.ruck || 0).toFixed(2)}) — keine Rückmeldung`,
                            ],
                        ];
                    }
                )
            )
        ),
        // K3 (physik.K3) DER FREIE KÖRPER: die Kisten ruhen ≤ 2 s am Boden und jede auf der darunter (±2 cm), zittern danach und
        // wach ≤ 1 cm; der Wagen kippt das Fass > 45°; die Mutanten (Schwere 0, ohne Stoß) fallen. DER FLACHE KÖRPER (ein Brett,
        // zwei Scheiben übereinander) schläft ≤ 2 s ein, das Brett liegt auf dem Boden (±5 mm), nie in ihm.
        ...probe(fk?.fass, "frei keine Probe", () => [
            [ruht(fk.kisten), "frei-ruhe: die Kisten ruhen nicht am Boden"],
            [fk.kisten.zittern <= 0.01 && fk.wachZittern <= 0.01, "frei-zittern über 1 cm"],
            [
                !!fk.flach && Number.isFinite(fk.flach.ruheS) && fk.flach.ruheS <= 2,
                `frei-flach: ${fk.flach ? fk.flach.wach : "?"} von 3 flachen Körpern schlafen nach 4 s nicht (die Wahl der vier Kontakte nimmt, was über einem tieferen liegt)`,
            ],
            [
                !!fk.flach && Math.abs(fk.flach.boden) <= 0.005,
                `frei-flach: das Brett liegt ${fk.flach ? (fk.flach.boden * 1000).toFixed(1) : "?"} mm zum Boden (Soll ±5 mm)`,
            ],
            [fk.fass.kipp > 45, "frei-fass: der Wagen kippt das Fass nicht"],
            // same.physik.koerper#1: das Fass aus 4,5 m ruht auf weichem Grund ≤ 2 s nach der Landung — es rollt als Kreis
            // (`_freiRandFuss`) und hält mit dem Rollwiderstand der Stoffe (`_rollWiderstand`, C_rr > 0 auf weichem Grund); ohne
            // ihn liegt es anders (der Löser liest ihn)
            [
                fk.fassFall && fk.fassFall.ruheS !== null && fk.fassFall.ruheS <= 2 && fk.fassFall.crr > 0,
                `frei-fass-ruhe: das Fass ruht auf ${fk.fassFall?.boden} ${fk.fassFall ? fk.fassFall.ruheS : "–"} s nach der Landung (≤ 2, C_rr ${fk.fassFall?.crr}) — Täter \`_rollWiderstand\` / \`_freiRandFuss\` (stamm/koerper-frei.js)`,
            ],
            // der Löser erfindet keine Arbeit: nach der Landung (ab 0,5 s) steigt die Energie des Fasses nie über ihr Tief (≤ 1 J,
            // der Wind am Ort trägt weniger) — vorher schaukelte das stehende Fass im Gras ohne Ende, +18 J in 8 s
            [
                fk.fassFall && fk.fassFall.anstiegJ <= 1,
                `frei-energie: das Fass gewinnt nach der Landung ${fk.fassFall?.anstiegJ} J (≤ 1) — Täter \`_freiRandFuss\` (der Anker wandert mit der Neigung) / die Bremse \`_freiZiehen\` (stamm/koerper-frei.js)`,
            ],
            [
                fk.fassFall && fk.fassFallOhneRoll && fk.fassFallOhneRoll.ruheS !== fk.fassFall.ruheS,
                "frei-mutante: ohne Rollwiderstand ruht das Fass wie mit ihm (vakuös: der Löser liest ihn nicht)",
            ],
            // same.physik.flug#1: Stein und Feder fliegen in stiller Luft wie die Rechnung (±10 %), der Wind trägt die Feder
            // weiter; ohne Luft fliegt die Feder wie der Stein
            [
                fk.luft?.stein?.abwPct <= 10 && fk.luft?.feder?.abwPct <= 10,
                `frei-luft: Wurfweiten gegen die Rechnung mit Luft — Stein ${fk.luft?.stein?.abwPct} %, Feder ${fk.luft?.feder?.abwPct} % (≤ 10) — Täter \`_freiLuftPacken\` / \`_freiZiehen\` (stamm/koerper-frei.js)`,
            ],
            [
                fk.luftWind?.feder?.weite > (fk.luft?.feder?.weite ?? Infinity) + 0.2,
                `frei-luft-wind: der Wind 2 m/s längs der Bahn trägt die Feder nicht (${fk.luftWind?.feder?.weite} gegen ${fk.luft?.feder?.weite} m) — \`_windAt\` in \`_freiLuftPacken\``,
            ],
            [fk.ohneLuft?.feder?.abwPct > 10, "frei-mutante: ohne Luft fliegt die Feder wie die Rechnung (vakuös)"],
            // der Wind kostet, was ihn ändert: 20 fallende Körper fragen `_windAt` in 30 Schritten höchstens je windS einmal
            // (main 7e73426e: je Körper je Schritt, 600 Fragen; 200 Kisten 1,84 ms je Schritt gegen 0,46 ohne Luft)
            [
                fk.windPreis?.koerper === 20 && fk.windPreis.lesen <= fk.windPreis.soll,
                `frei-luft-preis: ${fk.windPreis?.koerper} fallende Körper fragen den Wind ${fk.windPreis?.lesen}× in ${fk.windPreis?.schritte} Schritten (Soll ≤ ${fk.windPreis?.soll}) — Täter \`_freiLuftPacken\` (stamm/koerper-frei.js: \`K.wind\`, FREI.luft.windM/windS)`,
            ],
            [
                fk.windPreisOhneMerken?.lesen > (fk.windPreis?.soll ?? Infinity),
                "frei-mutante: ohne das Merken (`K.wind`) fragt der Löser den Wind nicht öfter (vakuös: die Probe zählt nicht)",
            ],
            // same.physik.flug#2: der Ball — Drall lenkt ihn wie die Messung (±25 %), er prallt mit der Stoßzahl seiner Stoffe (±10 %)
            // (main 7e73426e: der Ball eine Kiste, Drall ohne Wirkung, Abprall aus 2 m auf Stein 0,354 m — EINE Zahl 0,2 je Paar)
            [
                fk.ball?.kugel === true && fk.ball.ablenkAbwPct <= 25,
                `frei-drall: der Freistoß mit Drall lenkt ${fk.ball?.ablenkung} m gegen die Rechnung ${fk.ball?.rechnung} m (${fk.ball?.ablenkAbwPct} %, ≤ 25; Kugel ${fk.ball?.kugel}) — Täter die Magnus-Kraft in \`_freiZiehen\` / die Kugel in \`_freiKoerperSetzen\` (stamm/koerper-frei.js)`,
            ],
            [
                fk.ball?.prallAbwPct <= 10,
                `frei-prall: der Ball springt aus 2 m auf Stein ${fk.ball?.prallH} m — Stoßzahl ${fk.ball?.prallAbwPct} % neben dem FIFA-Band (≤ 10) — Täter \`_freiPrallZahl\` (stamm/koerper-frei.js)`,
            ],
            [
                fk.ball?.zerfallPct >= 4 && fk.ball.zerfallPct <= 8,
                `frei-drall-zerfall: der Drall des Balls fällt bis kurz nach dem Scheitel um ${fk.ball?.zerfallPct} % (Band der Messungen 4–8 %) — Täter FREI.luft.drallZerfall / \`_freiZiehen\` (stamm/koerper-frei.js)`,
            ],
            // same.physik.flug#3: das Tauchen — Holz und Eis schwimmen in der Tiefe ihres Dichteverhältnisses (±5 %), der Stein
            // liegt auf dem Grund (main b3740dd5: der Löser las kein Wasser, Holz 3,42 m tief statt 0,22 m, 1 485 %)
            [
                fk.tauch?.holz?.abwPct <= 5 && fk.tauch.eis?.abwPct <= 5,
                `frei-tauchen: Holz taucht ${fk.tauch?.holz?.tiefe} m (Soll ${fk.tauch?.holz?.soll}, ${fk.tauch?.holz?.abwPct} %), Eis ${fk.tauch?.eis?.tiefe} m (Soll ${fk.tauch?.eis?.soll}, ${fk.tauch?.eis?.abwPct} %; je ≤ 5)${fk.tauch?.fehlt ? " — " + fk.tauch.fehlt : ""} — Täter \`_freiAuftrieb\` / \`_freiWasserPacken\` (stamm/koerper-frei.js)`,
            ],
            [
                fk.tauch?.stein?.ueberGrund < 0.05,
                `frei-sinken: der Stein-Würfel liegt ${fk.tauch?.stein?.ueberGrund} m über dem Grund (< 0,05) — Täter \`_freiAuftrieb\` (stamm/koerper-frei.js)`,
            ],
            [fk.tauchOhneWasser?.holz?.abwPct > 5, "frei-mutante: ohne Wasser schwimmt das Holz doch (vakuös)"],
            // same.physik.flug#3: das Segel — das Boot des Anlegers schwimmt im Wasser (sein Rumpf, nie Reifen: main b3740dd5 glitt es
            // mit der Gleitreibung der Kufe, vmax 0,01 m/s), der Ruderer bringt es auf das Tempo seiner 100 W gegen die Haut (ITTC,
            // Band 1,6–2,4 m/s), und die Polare hat ihre Form: gegen den Wind keine Fahrt, am Wind (45°) Fahrt, halber Wind oder raum am
            // schnellsten, vor dem Wind langsamer
            [
                fk.segel?.rumpf === true && fk.segel.rudern >= 1.6 && fk.segel.rudern <= 2.4,
                `segel-rudern: das Boot des Anlegers rudert ${fk.segel?.rudern} m/s (Band 1,6–2,4; Rumpf im Fahr-Satz ${fk.segel?.rumpf}, Tiefgang ${fk.segel?.tiefe} m)${fk.segel?.fehlt ? " — " + fk.segel.fehlt : ""} — Täter \`fahrRumpf\` / \`bootFahrt\` (vehicle-core.js) · \`_fahrSatz\` / \`_vehicleProfile\` rumpf (stamm/koerper-fahrt.js)`,
            ],
            [
                ((p) => {
                    const max = p ? Math.max(p[45], p[90], p[135], p[180]) : NaN;
                    return p && p[0] <= 0.1 && p[45] >= 0.4 * max && (p[90] === max || p[135] === max) && p[180] < max;
                })(fk.segel?.polar),
                `segel-polar: das Segelboot bei 3 m/s Wind, Kurs zum Wind 0 · 45 · 90 · 135 · 180° → ${fk.segel?.polar ? [0, 45, 90, 135, 180].map((k) => fk.segel.polar[k]).join(" · ") : "—"} m/s (Soll: gegen den Wind ≤ 0,1, am Wind ≥ 0,4 × das schnellste, das schnellste bei 90 oder 135°, vor dem Wind langsamer) — Täter \`segelTrimm\` / \`fahrRumpf\` (vehicle-core.js)`,
            ],
            // die Polare im starken Wind (8 m/s): halber Wind schneller als am Wind (× 1,2) und als vor dem Wind — main b3740dd5
            // hatte keinen Rumpf, der WIP 14 deckelte ihn auf die Rumpfgeschwindigkeit (3,32 m/s an jedem Kurs); der Wellen-Widerstand
            // nach Holtrop (`rumpfWelle`) bremst ihn
            [
                ((p) => p && p[90] >= 1.2 * p[45] && p[180] < p[90])(fk.segel?.sturm),
                `segel-sturm: das Segelboot bei 8 m/s Wind, Kurs 45 · 90 · 180° → ${fk.segel?.sturm ? [45, 90, 180].map((k) => fk.segel.sturm[k]).join(" · ") : "—"} m/s (Soll: halber Wind ≥ 1,2 × am Wind, vor dem Wind langsamer — kein Deckel plättet die Polare) — Täter \`rumpfWelle\` / \`rumpfWelleGesetz\` · der Deckel in \`fahrTakt\` (vehicle-core.js)`,
            ],
            // die Krängung: am Wind bei 6 m/s legt sich das Boot nach Lee (über 3°, unter dem Kipp-Winkel), auf dem anderen Bug zur
            // anderen Seite — die Wank-Feder des Bilds liest das Aufrichten des Rumpfs, nie die Querlast der Reifen
            [
                ((k, kipp) => k && Math.abs(k[45]) >= 3 && Math.abs(k[45]) <= kipp && Math.abs(k[315]) >= 3 && k[45] * k[315] < 0)(fk.segel?.kraeng, fk.segel?.kippGrad),
                `segel-kraengung: am Wind bei 6 m/s krängt das Boot ${fk.segel?.kraeng ? fk.segel.kraeng[45] + "° / " + fk.segel.kraeng[315] : "—"}° (Bug 45 / 315°; Soll je Bug ≥ 3° nach Lee, ≤ Kipp-Winkel ${fk.segel?.kippGrad}°, gegensinnig) — Täter \`fahrRumpf\` z.krang · \`fahrStand\` fWank · \`bootFahrt\` kraeng (vehicle-core.js)`,
            ],
            [fk.segelOhneRumpf?.rudern < 1, "segel-mutante: auf Reifen rudert das Boot doch (vakuös)"],
            // same.physik.flug#3: die Strömung am Rumpf — das Boot ohne Ruder treibt im Fluss mit dem Wasser (Drift über Grund =
            // Strömung längs seines Wegs ±15 %; main b3740dd5 lag es im Fluss fest)
            [
                fk.strom?.rumpf === true && fk.strom.abwPct <= 15,
                `strom-boot: das Ruderboot treibt im Fluss mit ${fk.strom?.drift ? fk.strom.drift.join("/") : "—"} m/s gegen die Strömung ${fk.strom?.strom ? fk.strom.strom.join("/") : "—"} m/s (Abweichung ${fk.strom?.abwPct} %, Soll ≤ 15; Rumpf ${fk.strom?.rumpf}, Tiefgang ${fk.strom?.tiefe} m)${fk.strom?.fehlt ? " — " + fk.strom.fehlt : ""} — Täter \`_wagenSchritt\` Strömung (stamm/koerper-fahrt.js) · \`_waterFlowAt\` (stamm/wasser-hydro.js)`,
            ],
            [fk.stromOhne?.abwPct > 50, "strom-mutante: ohne Strömung treibt das Boot doch (vakuös)"],
            [fk.ballOhneMagnus?.ablenkAbwPct > 25, "frei-mutante: ohne Magnus lenkt der Drall den Ball wie die Rechnung (vakuös)"],
            [!(fk.ballOhneZerfall?.zerfallPct >= 4), "frei-mutante: ohne Zerfall fällt der Drall doch (vakuös)"],
            [fk.ballPrallEins?.prallAbwPct > 10, "frei-mutante: mit EINER Stoßzahl 0,2 prallt der Ball wie das FIFA-Band (vakuös)"],
            [!ruht(fk.schwerelos), "frei-mutante: ohne Schwere ruhen die Kisten am Boden (vakuös)"],
            [fk.fassOhneStoss && fk.fassOhneStoss.kipp < 45, "frei-mutante: ohne Stoß kippt das Fass (vakuös)"],
        ]),
        // L6 SPIELER UND WAGEN: Impuls in beide Richtungen, keine Durchdringung.
        ...probe(sw?.a && sw.b, "spieler-wagen keine Probe", () => {
            const [a, b] = [sw.a, sw.b];
            // im Lauf = er geht (die Kadenz folgt der Emotion: 0,81 · 1,15 · 1,44 m/s über die Läufe), nicht: er steht
            return [
                ...probe(
                    a.kontakt >= 0 && a.vorKontakt >= 0.5,
                    `spieler-wagen: der Spieler erreicht den GT nicht im Lauf (vakuös, ${(a.vorKontakt || 0).toFixed(2)} m/s)`,
                    () =>
                        probe(
                            a.paare >= 1,
                            `spieler-wagen: der Spieler läuft gegen den GT (${a.vorKontakt.toFixed(2)} m/s) und kein Stoß fällt — kein Impuls`,
                            () => [
                                [
                                    a.prallNach <= 0,
                                    `spieler-wagen: nach dem Stoß läuft der Spieler noch mit ${(a.prallNach * 100).toFixed(0)} % seiner Fahrt in den Wagen — er prallt nicht ab`,
                                ],
                            ]
                        )
                ),
                [
                    a.wagenWeg <= STATION.wagenHaltM,
                    `spieler-wagen: der gebremste GT rutscht ${a.wagenWeg?.toFixed(3)} m vom Spieler (die Bremse hält nicht)`,
                ],
                [a.minAbstand >= -STATION.spielerTiefM, `spieler-wagen: der Spieler steckt ${(-a.minAbstand).toFixed(2)} m im Wagen`],
                [
                    b.spielerDv >= STATION.spielerDv,
                    `wagen-spieler: der rutschende GT stößt den Spieler nicht (${(b.spielerDv || 0).toFixed(3)} m/s)`,
                ],
                [b.minAbstand >= -STATION.spielerTiefM, `wagen-spieler: der GT schiebt sich ${(-b.minAbstand).toFixed(2)} m in den Spieler`],
            ];
        }),
        // L8 + Schwimmer: der gestoßene Fuchs im Wasser steht bei jeder Bildrate gleich (x, z und y)
        ...(sch && !sch.fehler
            ? probe(ls, "lockstep schwimmer: keine Probe", () => [
                  [
                      ls.abw <= STATION.lockstepM && ls.abwY <= STATION.lockstepM,
                      `lockstep schwimmer: 20 Sim-Schritte nach dem Stoß steht der Fuchs bei gemischten Frames ${ls.abw} m daneben und ${ls.abwY} m höher/tiefer als bei 60 fps`,
                  ],
              ])
            : []),
        // L10 DER GESTOSSENE SCHWIMMER
        ...probe(sch && !sch.fehler, `schwimmer keine Probe${sch?.fehler ? " (" + sch.fehler + ")" : ""}`, () =>
            probe(sch.gleitet >= 3, "schwimmer: der Stoß trägt ihn nicht (vakuös)", () => [
                [
                    sch.tiefste >= -STATION.schwimmTiefM,
                    `schwimmer: der gestoßene Fuchs sinkt ${(-sch.tiefste).toFixed(2)} m unter seine Schwimm-Linie (auf den Grund)`,
                ],
            ])
        ),
        // L9 DER REITER IM WAGEN
        ...probe(rw?.length, "reiter keine Probe", () =>
            rw.flatMap((q) => {
                if (q.fehler || q.sitz === null) return [[false, `reiter ${q.typ}: ${q.fehler || "kein Sitz-Anker"}`]];
                const [gl, au] = [q.glas, q.aussen];
                return [
                    [
                        q.dach === null || q.oben <= q.dach,
                        `reiter ${q.typ}: die Oberkante steht ${(q.oben - q.dach).toFixed(3)} m über der Dachlinie`,
                    ],
                    [
                        Math.abs(q.schenkel - q.sitz) <= STATION.sitzM,
                        `reiter ${q.typ}: die Oberschenkel liegen ${Math.abs(q.schenkel - q.sitz).toFixed(3)} m ${q.schenkel > q.sitz ? "über" : "unter"} der Sitzfläche`,
                    ],
                    [
                        Math.hypot(q.ankerL, q.ankerQ) <= STATION.ankerM,
                        `reiter ${q.typ}: das Hüftgelenk steht ${q.ankerL?.toFixed(2)} m längs / ${q.ankerQ?.toFixed(2)} m quer neben dem Sitz-Anker`,
                    ],
                    [
                        q.blickGrad <= STATION.blickGrad,
                        `reiter ${q.typ}: der Leib schaut ${q.blickGrad?.toFixed(0)}° neben die Fahrt (er folgt der Maus)`,
                    ],
                    [
                        !(gl && gl.n > 0 && gl.aussen / gl.n > STATION.hautAussen),
                        gl &&
                            `reiter ${q.typ}: ${((100 * gl.aussen) / gl.n).toFixed(1)} % der Haut seitlich durch die gezeichnete Haut des Wagens (${Object.entries(
                                gl.wer || {}
                            )
                                .sort((a, b) => b[1] - a[1])
                                .slice(0, 3)
                                .map(([w, k]) => `${w} ×${k}`)
                                .join(", ")})`,
                    ],
                    ...(au && au.n > 0 ? ["unten", "seite", "oben", "laengs"] : []).map((art) => [
                        !(au[art] / au.n > STATION.hautAussen),
                        `reiter ${q.typ}: ${((100 * au[art]) / au.n).toFixed(1)} % der Haut ${{ unten: "unter dem Bauch", seite: "seitlich aus der Kabine", oben: "über dem Dach", laengs: "vor dem Bug / hinter dem Heck" }[art]} (bis ${au.tief[art]} m, ${au.wer[art]})`,
                    ]),
                ];
            })
        ),
        // die Gier des Beckens setzt der Gang selbst
        [
            !s.reiterStand || s.reiterStand.abw <= 1e-6,
            `reiter: nach dem Absteigen steht der Wurzel-Knochen ${s.reiterStand?.abw?.toFixed(3)} m neben seinem Stand (Gier ${(s.reiterStand?.gier || 0).toFixed(3)})`,
        ],
        // L8 DER STOSS IM SIM-SCHRITT (der Leib vor der Mauer: gate:kollision-bild (V))
        ...probe(lk, "lockstep keine Probe", () =>
            probe(
                lk.ruhe === true,
                `lockstep start: der Wagen kommt vor der Probe nicht zur Ruhe (600 Bilder, der Fahr-Zustand nie drei Bilder lang ≤ 1 nm; zuletzt ${(lk.unruhe || []).join(" / ")})`,
                () =>
                    probe(
                        lk.gleicherStart === true,
                        `lockstep start: die Läufe beginnen an verschiedenen Ständen des ruhenden Wagens (${lk.startAbw} > 1e-7)`,
                        () =>
                            probe(
                                lk.gleicheHuelle === true,
                                `lockstep hülle: die Läufe fahren verschiedene Hüllen (60 fps ${lk.huelle?.[0]} · gemischt ${lk.huelle?.[1]} Richtungen — 64 die gezeichnete Gestalt, 16 die Stationen: ein Wagen fuhr als Karte, seine Mesh-Stufe lud noch)`,
                                () => [
                                    [
                                        lk.abw <= STATION.lockstepM && lk.baerAbw <= STATION.lockstepM,
                                        `lockstep: nach 200 Sim-Schritten steht der Wagen bei gemischten Frames ${lk.abw?.toFixed(3)} m anders als bei 60 fps (Bär ${lk.baerAbw?.toFixed(3)} m)${lk.erst ? ` — zuerst in Schritt ${lk.erst.schritt}: ${lk.erst.groesse} um ${lk.erst.d}` : ""}`,
                                    ],
                                ]
                            )
                    )
            )
        ),
        // L2 DIE SPALTKANTE: der Wagen fährt über die Kante und fällt.
        ...probe(sp, "spalt keine Probe", () =>
            probe(
                sp.rand - sp.grund >= STATION.randM,
                `spalt vakuös (Rand ${(sp.rand || 0).toFixed(1)} m, Grund ${(sp.grund || 0).toFixed(1)} m)`,
                () => [
                    [
                        sp.vor > 4.5 && sp.yMin < sp.rand - STATION.fallM,
                        `spalt-wand: der Wagen hält an der Kante (${sp.vor?.toFixed(2)} m über die Kante, tiefste Höhe ${sp.yMin?.toFixed(2)} m bei Rand ${sp.rand.toFixed(2)} m) — eine unsichtbare Wand`,
                    ],
                ]
            )
        ),
    ]);
}

// K1 (physik.K1, `probeKoerper`): die Messung der Meisterkarte und ρ ×2 in der EINEN Stoff-Zeile (jede Masse ×2).
const K1 = { m: 0.01, dv: 0.05, grund: 0.3, holz: 0.1, brust: 0.2 };
function koerperVerdict(k) {
    if (!k || k.err || !k.vor || !k.nach) return { s1: [`keine Probe (${k && k.err})`], s2: ["keine Probe"] };
    const [V, N, s1, s2] = [k.vor, k.nach, [], []];
    const nie = (b, out, t) => b || out.push(t);
    nie(k.mutiert > 0, s1, "keine Mutation");
    const traegt = (x) => (x.anteil >= 0 ? x.anteil < 1 : x.traegt);
    const koerper = (n, out, wasser, lab) => {
        const [a, b] = [V[n], N[n]];
        if (!(a && b && a.kg > 0)) return out.push(`${n}: keine Masse`);
        nie(Math.abs(b.kg / a.kg - 2) <= K1.m, out, `${n}: ρ ×2 → Masse ×${(b.kg / a.kg).toFixed(3)}`);
        nie(
            lab === undefined || Math.abs(a.kg / lab - 1) <= K1.m,
            out,
            `${n}: Welt ${a.kg.toFixed(2)} ≠ Labor ${lab} kg`
        );
        for (const x of wasser ? [a, b] : [])
            nie(
                traegt(x)
                    ? x.schwimmt && x.tief < x.grund - K1.grund
                    : !x.schwimmt && Math.abs(x.tief - x.grund) <= K1.grund,
                out,
                `${n} (${x === a ? "vorher" : "ρ ×2"}): ${traegt(x) ? "getragen" : "dichter als Wasser"}, ${x.tief} m tief`
            );
    };
    const [sp, wo, wa, h] = [V.spieler || {}, V.wolf || {}, V.wagen || {}, V.holz || {}];
    koerper("spieler", s1, true, k.labMensch);
    koerper("wolf", s1, true, k.refKg);
    koerper("wagen", s1, true, wa.kernKg);
    nie(sp.traegt && wo.traegt, s1, "vorher nicht getragen");
    nie(Math.abs(sp.tief - k.brustM) <= K1.brust, s1, `spieler ${sp.tief} m tief ≠ Brustkorb ${k.brustM}`);
    nie(sp.kg >= 60 && sp.kg <= 90, s1, `Mensch ${sp.kg} kg außer 60–90`);
    nie(wa.kg >= 1100 && wa.kg <= 1600, s1, `Wagen ${wa.kg} kg außer 1100–1600`);
    nie(wa.rho === k.rhoBlech, s1, `wagen: liegt nach ${wa.rho}, nicht nach ρ(blech)`);
    nie(N.wagen && Math.abs((2 * N.wagen.wasserK) / wa.wasserK - 1) <= K1.m, s1, "wagen: Wasser-Term");
    for (const M of [V, N]) {
        const q = M.stoss || {};
        nie(
            q.J > 0 && Math.abs((q.dvA / q.dvB) * (M.spieler.kg / M.wolf.kg) - 1) <= K1.dv,
            s1,
            "Stoß: Δv ≠ Massen-Verhältnis"
        );
    }
    koerper("holz", s2, true);
    koerper("stein", s2, true);
    nie(Math.abs(h.tief / h.H / (h.rho / k.rhoW) - 1) <= K1.holz, s2, `holz: Eintauchtiefe ${h.tief} von ${h.H} m`);
    nie(V.stein && !traegt(V.stein), s2, "stein: schwimmt");
    koerper("geschmiedet", s2, false, (V.geschmiedet || {}).labKg);
    koerper("lose", s2);
    for (const n of ["geschmiedet", "lose"])
        nie(V[n] && N[n] && N[n].dauer > V[n].dauer, s2, `${n}: der Schwung bleibt`);
    return { s1, s2 };
}
function koerperBericht(k) {
    const v = koerperVerdict(k);
    const [V, N] = [k?.vor || {}, k?.nach || {}];
    const z = (n) =>
        V[n] && N[n]
            ? `${n} ${(+V[n].kg).toFixed(1)} → ${(+N[n].kg).toFixed(1)} kg` +
              (V[n].tief >= 0 ? `, tief ${V[n].tief} → ${N[n].tief} m` : "")
            : n;
    const [h, w, q] = [V.holz || {}, V.wagen || {}, V.stoss || {}];
    const zahl = [
        ["spieler", "wolf", "wagen"].map(z).join(" · ") +
            ` · Labor Mensch ${(+k.labMensch).toFixed(1)}, Wolf ${k.refKg}, Wagen ${(+w.kernKg).toFixed(0)} kg · Brustkorb ${(+k.brustM).toFixed(2)} m · Δv ${(q.dvA / q.dvB).toFixed(3)}`,
        ["holz", "stein", "geschmiedet", "lose"].map(z).join(" · ") +
            ` · Holz ${(h.tief / h.H).toFixed(3)} der Höhe (ρ/ρw ${(h.rho / k.rhoW).toFixed(2)}) · Labor Keule ${(+(V.geschmiedet || {}).labKg).toFixed(3)} kg`,
    ];
    ["s1", "s2"].forEach((s, i) =>
        check(
            `K1#${i + 1} (physik.K1) ${i ? "DIE DINGE" : "DIE LEIBER"}: die Messung der Meisterkarte und ρ ×2`,
            !v[s].length,
            zahl[i] + (v[s].length ? " — " + v[s].join(" · ") : "")
        )
    );
    return v;
}

const server = statikServer();

const { probeLeben, probeKoerper, tempoVerdict, tempoSpion, kernTempo, ruckJeBild } = require("./lib/fahr-proben.cjs");

// W (feld.K1) DIE WETTER-KETTE: ein Glied zählt, wenn es mit dem Sturm ZIEHT und STEHT, solange sein Vorgänger gehalten wird
// (`kette` in lib/fahr-proben.cjs), und nur hinter einem zählenden Vorgänger; die Tiefe ist der längste Ast (Staffel 1 =
// Tiefe 2–3, 2 = ≥ 4): Regen-Feld → Nässe → Grip (zieht ab Bremsweg × `nass`) und Nässe → Brand (der Herd erlischt, wo die
// Welt nass ist) → Licht (sein Feuer im Licht der Welt). Ein zweiter Leser am selben Vorgänger verlängert keinen Ast.
const KETTE = { v0: 50 / 3.6, bremsMax: 400, sprungS: 1200, eps: 0.02, tiefe: 4 };
function ketteVerdict(m) {
    const f = ["trocken", "sturm", "festRegen", "festNaesse", "festBrand"].filter((l) => !(m && m[l] && m[l].s > 0));
    if (f.length) return { tiefe: 0, befunde: [`ohne Bremsung: ${f}`] };
    const { trocken: t, sturm: s, festRegen: fr, festNaesse: fn, festBrand: fb } = m;
    const gl = (a, b) => Math.abs(a - b) <= KETTE.eps * Math.max(1, Math.abs(b));
    const nasHalt = (k) => fn.regen > KETTE.eps && gl(fn.naesse, t.naesse) && gl(fn[k], t[k]);
    const glieder = [
        ["Regen-Feld", 0, s.regen > t.regen + KETTE.eps, true],
        [
            "Nässe",
            1,
            s.naesse > t.naesse + KETTE.eps && gl(s.stoff, s.naesse),
            !(fr.regen > t.regen) && gl(fr.naesse, t.naesse),
        ],
        ["Grip", 2, s.s / t.s >= REIFEN.nass, nasHalt("s")],
        ["Brand", 2, s.brand < t.brand - KETTE.eps, nasHalt("brand")],
        [
            "Licht",
            4,
            s.licht < t.licht - KETTE.eps,
            fb.naesse > t.naesse + KETTE.eps && gl(fb.brand, t.brand) && gl(fb.licht, t.licht),
        ],
    ];
    const [tief, befunde] = [[0], []]; // je Glied (Vorgänger: sein Index hier, 0 das Wort) seine Tiefe, −1 zählt nicht
    for (const [n, v, zieht, steht] of glieder) {
        tief.push(tief[v] >= 0 && zieht && steht ? tief[v] + 1 : -1);
        if (tief[v] >= 0 && !(zieht && steht)) befunde.push(`${n} ${zieht ? "steht nicht" : "zieht nicht"}`);
    }
    if (m.stern && gl(m.stern.s, t.s)) befunde.push("blind: der Wort-Leser steht");
    return { tiefe: Math.max(...tief), befunde };
}
// K8 IN DER WELT (fahrzeug.K1 Staffel 2) an den Bremsungen der W-Kette (je Lage der Weg `s` bis bremsV): Gras/Weg (`boden`), nass
// gegen trocken auf beiden Böden (`nass`), μ(gras) halb in der Stoff-Zeile (`zeile`), der Takt an jedem Schritt der Welt (`hz`),
// Labor = Welt (S1: `labor` = STATION.laborM / größte Abweichung). Rückgabe: die Täter beim Namen (die Bremswege trägt W).
function reifenWeltVerdict(k) {
    const [q, L] = [(a, b) => k[a].s / k[b].s, k.labor || {}];
    const m = {
        boden: q("trocken", "weg"),
        nass: Math.min(q("sturm", "trocken"), q("wegNass", "weg")),
        zeile: q("zeile", "trocken"),
        hz: L.hz,
        labor: STATION.laborM / L.maxM,
    };
    return Object.keys(m)
        .filter((n) => !(m[n] >= REIFEN[n]))
        .map((n) => n + " " + m[n]);
}
function ketteBericht(k, err) {
    const v = ketteVerdict(k);
    check(
        `W (feld.K1) DIE WETTER-KETTE: Sturm → Regen-Feld → Nässe → Grip | Brand → Licht, jedes Glied zieht und steht, wenn sein Vorgänger gehalten wird (Tiefe ≥ ${KETTE.tiefe})`,
        !err && v.tiefe >= KETTE.tiefe && !v.befunde.length,
        `Tiefe ${v.tiefe} ${JSON.stringify(k)} ${err || ""}${v.befunde.join(" · ")}`
    );
    const r8 = k ? reifenWeltVerdict(k) : ["keine Kette"];
    check(
        "K8 Reifen in der Welt (fahrzeug.K1): Bremsweg Gras/Weg, nass, μ(gras) halb, Takt, Labor = Welt",
        !err && !r8.length,
        String(r8)
    );
    return v;
}

// ════ WN — DIE FAHRT AUF DEM WEGENETZ (fahrzeug.K2 Staffel 1, `wegenetz` in probeLeben): die feste Route von der Mess-Wiese über die
// Orte der Zellen (je zwei Nachbarn im Wegenetz) — ≥ 2 km, auf Weg und Feldweg durch Wald und Dorf, 0 Steckenbleiber, ≥ 80 % der
// Sim-Schritte über 0,8 · Bezug (das Tempo, das der Weg trägt: min(vmax, Entwurfs-Tempo seiner Klasse, `WEGENETZ.entwurfKmh`)). ════
const WEGENETZ = { orte: ["-1,-5", "0,-5", "1,-6", "2,-7", "3,-6", "4,-7"] };
const wegenetzVerdict = (m) =>
    urteil([
        [m.lang >= 2000, `Route ${m.lang} m`],
        [m.wegAnteil >= 0.95, `querfeldein (Weg ${m.wegAnteil})`],
        [m.ende, `nicht angekommen (${m.weg} m)`],
        [!m.steck.length, `Steckenbleiber bei ${m.steck} m`],
        [
            m.anteil >= 0.8,
            `über 0,8 · Bezug ${m.anteil} — Täter ${JSON.stringify(m.grund)} · ${(m.taeter || [])
                .slice(0, 4)
                .map((t) => `${t.grund} bei ${t.s} m (${t.n})`)
                .join(", ")}`,
        ],
        [m.boden.wiese > 0 && m.boden.wald >= 0.1 && m.boden.dorf >= 0.05, `Boden ${JSON.stringify(m.boden)}`],
    ]);

// ════ VK — DER VERKEHR DER STADT (Leiter mensch.netz.verkehr, `verkehr` in probeLeben): das ganze Kriterium — die Metropole am Messort
// stadt-voll um 10 und 23 Uhr je `sek` Bilder-Sekunden (10 min Spielzeit), ≥ `wagen` Wagen, jeder mit einem Bewohner am Steuer,
// jeder erreicht sein Ziel (gezählte Ankünfte, keine Fahrt über `fristS`) — jedes Ende des Netzes trägt seine Wende, kein Boden
// der Spuren springt (`stufen`), keiner steckt, keiner berührt einen Bewohner oder einen anderen Wagen, keiner ist ohne
// Schlüssel im Ort (Kreuzung, Enge, fahrend in der Wende — der Täter beim Namen), keiner stößt an einen Bau, keiner verlässt seine Spur, der Takt bleibt billig, und die Gehenden
// teilen die Straße nach dem EINEN Gesetz: höchstens `fahrbahn` ihrer Schritte auf der Fahrbahn (die Querungen). ════
// DIE KOSTEN GEGEN DIE EICHUNG (w28-sim-takt-eich, `eichMs` in welt-boot): `k8` = 1000 Kräfte-Schritte des Reifens in Eichungen
// (`eichN` = 6000 Schritte) — das Gesetz fahrzeug.K1 `≤ 50 µs je Schritt` an EINER Eichung der Ruhe (`EICH_RUHE_MS`,
// Radeon-Laptop 11.11.: 0,58 ms) → 50 ÷ 0,58 = 86 Eichungen je 1000 Schritte; gemessen 1,95–2,81 (die Wanduhr 1,4 → 5,0 µs)
const EICH_RUHE_MS = 0.58;
const TAKT_EICH = { eichN: 6000, k8: Math.round((0.05 / EICH_RUHE_MS) * 1000) };
// DER SIM-TAKT DES VERKEHRS IST GEZÄHLTE ARBEIT (w28-verkehr-graph; `zahl.arbeit`, fahr-proben): die Eichung trug sich nicht auf den
// Linux-Läufer (z397/z399: 2,34–2,56 Eichungen je Schritt dort, unter 1,72 lokal) — die Wanduhr urteilt nur ein Band-Gerät
// (`--zeit`, ≤ 1 ms je Schritt). Das Gesetz der Arbeit (Gebot 7: Kosten an Schirm und Änderung, nie an der Größe der Stadt): ein
// Fahrer prüft je Blick nur die Wagen in den Zellen der Belegung um sein Fenster — höchstens ein Viertel der Stadt
// (`paare` × Soll der Wagen), eine Suche des Warte-Graphen im Mittel höchstens `kreis` Schritte (die Tiefe seines Gangs). Gemessen
// 600 s: 10 Uhr 4,17 Wagen je Blick, 3,03 Schritte je Suche, 23 Uhr 3,91 / 2,89; die Mutante 222,73 Wagen je Blick bei 0,755 ms (die Wanduhr sah sie nicht)
const ARBEIT = { paare: 0.25, kreis: 12 };
const VERKEHR = { stunden: [10, 23], sek: 600, wagen: 20, ohrM: 40, ohrK: 4, ohrMs: 0.35, ruckM: 0.15, fristS: 300, fahrbahn: 0.05, weg60M: 30, raumM: 0.2, leibS: 20, zwillingS: 20 };
// DIE STUNDE OHNE VORGESCHICHTE (mensch.K2, w28-verkehr-takt; `vorgeschichte` in fahr-proben): die erste Stunde zuerst als
// Zwilling (`zwillingS` Sekunden), dann ihr Lauf — jedes Bild bitgenau wie im Zwilling [Bilder beider Läufe, das erste Bild, das
// sich trennt]. Am 11.11. (main e6f0cf7e) trennte sich 10 Uhr nach 300 Bildern Vorlauf in Bild 307 (Gehende) und 2197 (Wagen),
// die Wand wackelte im Zug (fahrend je Minute 28 m)
const vorgeschichteVerdict = (vg) =>
    urteil([
        [!!vg && vg.bilder[0] === VERKEHR.zwillingS * 60 && vg.bilder[1] === vg.bilder[0], `die Stunde ohne Vorgeschichte ungezählt ${JSON.stringify(vg)}`], // prettier-ignore
        [!vg || vg.erst < 0, `die Stunde ${vg && vg.stunde} Uhr hängt an der Vorgeschichte der Seite: sie trennt sich in Bild ${vg && vg.erst} von ihrem Zwilling${vg && vg.wer && vg.wer.length ? ` (Zwilling ↔ Lauf: ${vg.wer.join(" · ")})` : ""}${vg && vg.zustand && vg.zustand.length ? ` — der Zustand trennt sich bis dahin (Feld@Bild): ${vg.zustand.join(" · ")}` : ""}`], // prettier-ignore
        // wer noch ankommt, steigt nicht ein (`_tickVerkehr`, der Fall des Sprungs vor dem ersten Lauf): ein Name = er stieg ein
        [!vg || vg.einAnkunft === false, `wer noch ankommt, steigt ein: ${vg && vg.einAnkunft === null ? "keine Probe" : vg && vg.einAnkunft} — mit der Lage von vor dem Sprung (\`_tickVerkehr\` ohne \`ankunft\`)`], // prettier-ignore
        // wer noch ankommt, trägt keinen Ort (`_tickBewohner`, stunde-funktion: Ziel, Weg und Stand fallen mit dem Sprung — am 30.11. an
        // 9551b2fb trug ihn jeder Ankommende durch die 170 Bilder der Ankunft, wer Platz machte, mied ihn: VK-V Bild 0, 7 von 7 Läufen)
        [!vg || vg.ankunftOrt === false, `wer noch ankommt, trägt einen Ort von vor dem Sprung: ${vg && vg.ankunftOrt == null ? "keine Probe" : vg && vg.ankunftOrt} (\`_tickBewohner\`: Ziel, Weg und Stand bis zur Ankunft)`], // prettier-ignore
    ]);
const verkehrVerdict = (m) =>
    urteil([
        // DER TAKT WARF NICHT (w27-ort-pose-voll, zuerst: jede Zahl darunter ist seine Folge): die Fehler-Grenze des Loops fing
        // in der Stunde keinen Wurf eines Bilds [Würfe, der erste] — ungezählt ist ROT. Am 11.11. warf jeder Sim-Schritt (ein
        // Name der Probe verdeckte den Prototyp), die Stadt stand, und der Richter las „0 Ankünfte“
        [
            !!m.wurf && !m.wurf[0],
            `der Takt warf ${m.wurf ? `${m.wurf[0]}× (die Fehler-Grenze des Loops fing ihn, die Stadt der Messung stand): ${m.wurf[1]}` : "ungezählt"}`,
        ],
        // DER RICHTER VON Leiter mensch.netz.verkehr (pflicht.C#1), gezählt am SOLL des Gesetzes: in jeder Probe fährt jeder Wagen des Solls
        // mit einem Bewohner am Steuer [die wenigsten, Probe, wer nicht: Nr. und Zustand], jede Probe eines Fahrenden auf der
        // Trasse der Wege-Karte [Proben, ab, Orte], in jeder vollen Minute fährt jeder ≥ `weg60M` m [der kürzeste Weg einer
        // Minute, sein Wagen, volle Minuten, die Minute, der Grund am Kopf seiner Reihe — `spieler`: die Stadt floss nicht um den
        // stehenden Spieler], jeder sichtbare Fahrer sitzt mit dem Sitz-Knochen in der Kabine [Proben, außer, Orte]
        [m.amSteuer[0] >= m.soll, `am Steuer ${JSON.stringify(m.amSteuer)} von ${m.soll}`],
        [!m.trasse[1], `abseits der Trasse ${JSON.stringify(m.trasse)}`],
        [m.weg60[2] > 0 && m.weg60[0] >= VERKEHR.weg60M, `fahrend je Minute ${JSON.stringify(m.weg60)}`],
        // DER WAGEN VOR EINEM LEIB (w27-verkehr-leib): die Querung hält ihn ihre Dauer, wer die Bahn nicht verlässt, gibt sie frei —
        // länger als `leibS` vor DEMSELBEN Bewohner [s, Wagen, Leib, Ort, Zustand] ist der Täter beim Namen
        [!(m.leibHalt[0] > VERKEHR.leibS), `Wagen vor EINEM Leib ${JSON.stringify(m.leibHalt)} (Soll ≤ ${VERKEHR.leibS} s)`],
        // DER WARTE-GRAPH (w28-verkehr-graph): je Sekunde, auf wen jeder stehende Wagen wartet (`W.wartet`: wem er weicht, Halter,
        // Kopf der Reihe, Platz hinter dem Ort; `W.wer`: der Wagen vor ihm) — ein Kreis, der länger als `leibS` steht, ist der Stau
        // beim Namen [Schlüssel, Sekunden, erste, letzte Probe, wer auf wen wo]. Ungezählt ist ROT
        [!!m.graph && !m.graph.kreise.some((k) => k[1] > VERKEHR.leibS), `Warte-Kreis ${m.graph ? JSON.stringify(m.graph.kreise.find((k) => k[1] > VERKEHR.leibS)) : "ungezählt"}`], // prettier-ignore
        [m.sitz[0] > 0 && !m.sitz[1], `Fahrer nicht im Sitz ${JSON.stringify(m.sitz)}`],
        // DAS BILD GLEITET (w28-verkehr-bild, `_verkehrGleit`): je Bild weicht der gezeichnete Weg eines fahrenden Wagens im Blick
        // höchstens `ruckM` von dem ab, den sein Tempo in der Zeit des Bilds trägt [m, Wagen, Probe, Stufe k, m/s, a, ms, …];
        // gemessen 10 Uhr 60 s: die Sim-Lage im Bild 0,478 m (8219 von 14171 Bildern über 5 cm), gleitend 0,107 m (2). DER VERKEHR
        // IM OHR (`_fahrtVerkehr`): rollt ein Wagen binnen `ohrM`, klingt eine Stimme der Fahrt, nie mehr als `ohrK` zugleich
        // [wenigste, meiste]; ohne Verkehr im Ohr 1800 von 1800 Bildern stumm. Die ms der Stimme urteilt nur das Band-Gerät — das p95,
        // wo die Seite isoliert misst; in der Seite der Linse rastert die Wanduhr 0,1 ms (`raster`), dort ist das p95 eine Stufe des
        // Rasters (GTX 1060, Probe 28fe4dcf: „p95 0,4 ms" bei 0,11 ms im Mittel) und das Mittel der Stunde urteilt
        [!!m.bildRuck && m.bildRuck.n > 0 && m.bildRuck.max[0] <= VERKEHR.ruckM, m.bildRuck ? `das Bild springt ${m.bildRuck.max[0]} m ${JSON.stringify(m.bildRuck)} (Soll ≤ ${VERKEHR.ruckM} m)` : "das Bild ungezählt"], // prettier-ignore
        [!!m.ohr && m.ohr.nah > 0 && !m.ohr.stumm && m.ohr.stimmen[1] <= VERKEHR.ohrK, m.ohr ? `der Verkehr im Ohr: stumm ${m.ohr.stumm} von ${m.ohr.nah} Bildern, Stimmen ${JSON.stringify(m.ohr.stimmen)} (Soll ≤ ${VERKEHR.ohrK})` : "das Ohr ungezählt"], // prettier-ignore
        // DER PLATZ OHNE STIMME (heil-verkehr-ohr): jeder Wagen, den das Ohr unter die ohrK nächsten wählt (`_fahrtVerkehr`), klingt
        // (`_fahrtKlangTick`) — ein Stummer auf dem Platz nimmt ihn dem Fahrenden dahinter [Bild, je Platz-Wagen Nr. und |vlong| m/s]
        [!m.ohr || m.ohr.leer === 0, m.ohr && m.ohr.leer == null ? "der Platz im Ohr ohne Stimme ungezählt" : `der Platz im Ohr ohne Stimme: ${m.ohr && m.ohr.leer} Bilder (zuerst Bild ${m.ohr && m.ohr.leerWer && m.ohr.leerWer[0]}: ${m.ohr && m.ohr.leerWer ? m.ohr.leerWer.slice(1).map(([w, v]) => `Wagen ${w} |vlong| ${v} m/s`).join(" · ") : "—"}) — der Gewählte schweigt, der Fahrende dahinter ist stumm`], // prettier-ignore
        [!(m.zeit ?? ZEIT) || (!!m.ohr && (m.ohr.raster ? m.ohr.msMittel : m.ohr.ms95) <= VERKEHR.ohrMs), `Fahrt-Stimme ${m.ohr && m.ohr.raster ? `im Mittel ${m.ohr.msMittel} ms (Raster 0,1 ms; p95 ${m.ohr.ms95})` : `p95 ${m.ohr && m.ohr.ms95} ms`} (Soll ≤ ${VERKEHR.ohrMs} ms, das Band-Gerät)`], // prettier-ignore
        [m.enden >= 1 && m.wenden === m.enden, `Wenden ${m.wenden} an ${m.enden} Enden`],
        [!m.stufen.length, `Stufen der Spuren ${JSON.stringify(m.stufen)}`],
        // DAS NETZ IN SEINER RICHTUNG (w4-verkehr-c2): kein Abbieger verboten durch den Plan (eine Sperre an der Sehne, die Stufe
        // des Bodens — wo nur der Wendekreis keinen Bogen trägt, ist es Gesetz), jede Strecke in beiden Richtungen im stark
        // zusammenhängenden Teil, kein Irrweg
        [
            !m.netz.verboten.some((v) => !/ (kein Bogen|spur)$/.test(v)),
            `verbotene Abbieger ${m.netz.verboten.filter((v) => !/ (kein Bogen|spur)$/.test(v)).join(", ")}`,
        ],
        [
            !m.netz.ausNetz && !m.netz.irrweg,
            `Strecken außer dem Netz in seiner Richtung ${m.netz.ausNetz}, Irrweg ${m.netz.irrweg}× (kein Abbieger trägt das Ziel)`,
        ],
        [
            m.soll >= VERKEHR.wagen && m.wagen === m.soll && !m.ohneNacht,
            `Wagen ${m.wagen} von ${m.soll} (Soll ≥ ${VERKEHR.wagen}; ohne Platz ${m.ohnePlatz}, ohne Fahrer ${m.ohneFahrer}, ohne Nachtfahrer ${m.ohneNacht})`,
        ],
        [!m.ziele.ohne.length, `ohne Ziel erreicht: Wagen ${m.ziele.ohne.join(", ")} (${m.ziele.erreicht} Ankünfte)`],
        // DAS FENSTER TRÄGT DIE FRIST (w28-verkehr-graph, GPU-Probe 23b87e81): „jeder erreicht sein Ziel“ gilt erst in einem Fenster,
        // in dem jede Fahrt ihre Frist fahren kann — gate:verkehr-takt urteilte 120 s und nannte Wagen 11, 12, 16 „ohne Ziel“ (27
        // Ankünfte, Fahrbahn 1900/21716), auf der GTX und headless bitgleich; dieselbe Stunde 300 s und 600 s hält jede Zeile
        [!(m.sek < VERKEHR.fristS), `Fenster ${m.sek} s < Frist ${VERKEHR.fristS} s: wer sein Ziel erreicht, bleibt ungezählt`],
        [
            m.ziele.laengsteS <= VERKEHR.fristS,
            `Fahrt ${m.ziele.laengsteS} s > ${VERKEHR.fristS} s (Wagen ${m.ziele.wer})`,
        ],
        [
            m.fahrbahn.anteil <= VERKEHR.fahrbahn,
            `Bewohner auf der Fahrbahn ${m.fahrbahn.auf}/${m.fahrbahn.geh} Schritte (Soll ≤ ${VERKEHR.fahrbahn})`,
        ],
        [!m.fest.length, `steckt: ${JSON.stringify(m.fest)}`],
        [!m.beruehrt.leib, `berührt Bewohner ${m.beruehrt.leib}× ${JSON.stringify(m.beruehrt.orte)}`],
        // DIE ANKUNFT SIEHT DIE HÜLLE (`ankunft` in fahr-proben, w4-verkehr-c3): ein Punkt in der Hülle eines fahrenden Wagens
        // ist für die Frage der Ankunft und des Platz-Machens besetzt (`_bewohnerNaechster` < zwei Kapseln)
        [
            m.ankunft && m.ankunft.d !== null && m.ankunft.d < m.ankunft.K,
            `die Ankunft sieht die Hülle des Wagens nicht ${JSON.stringify(m.ankunft)} (dort stellte sie einen Bewohner hin)`,
        ],
        // DER RAUM (w23-verkehr): zwischen zwei Karosserien, fahrend wie stehend, bleiben in jeder Probe `raumM` — wer einander
        // näher kommt, streift im Takt (je 8 Stunden: main 0,08–0,19 m an der Begegnung der Wende 908/289), tiefer als 1 cm stecken
        // sie ineinander (`beruehrt.wagen`); das knappste Paar beim Namen
        [m.knapp[0] >= VERKEHR.raumM, `Wagen an Wagen ${JSON.stringify(m.knapp)}, ineinander ${m.beruehrt.wagen}×`],
        // DAS MASS IST DAS DER GATTUNG (fahrzeug-gattungen 2): der Raum oben misst das Rechteck, mit dem der Verkehr rechnet — trägt
        // ein Wagen ein anderes als seine Gattung (vehicle-core `exportDrive.huelle`, `_verkehrMass`), misst die Linse einen
        // Zwilling; ungemessen ist ROT
        [
            Array.isArray(m.massZwilling) && !m.massZwilling.length,
            `Maß-Zwilling ${m.massZwilling ? JSON.stringify(m.massZwilling.slice(0, 4)) : "ungemessen"} [Wagen, Gattung, hl im Verkehr, hl der Gattung, hw, hw]`,
        ],
        // DAS BAND DER FOLGE TRÄGT DEN LEIB (fahrzeug-gattungen 2): keine Ecke eines fahrenden Wagens ragt weiter über halbe Breite
        // samt Ausscheren seiner Linie (`F.rund`, `_verkehrAusscheren`) als der Raum der Begegnung (`begegnungM`, aus dem Gesetz
        // der Seite) — sonst sieht die Folge „frei“, wo der Leib steht; ungemessen ist ROT
        [
            Array.isArray(m.ausscheren) && m.ausscheren[0] <= m.ausscherenRand,
            `Ausscheren über dem Band ${m.ausscheren ? JSON.stringify(m.ausscheren) : "ungemessen"} (Raum ${m.ausscherenRand} m) [m, Wagen, Gattung, Probe, x, z, rund, Gier gegen die Linie °, Umfahren, Durchlass, Weg der Linie, letzter Ort, Gier beim Bau gegen den Anfang der Linie °, Weg des Leibs seit dem Bau m, Bau, Stück am Fuß der Ecke, Stück des Leibs, rund dort beim Bau]`,
        ],
        [!m.ohneSchluessel, `ohne Schlüssel im Ort ${m.ohneSchluessel}× ${JSON.stringify(m.ohneOrte)}`],
        [
            !m.beruehrt.bau && !m.stoss.bau && !m.stoss.wagen && !m.stoss.leib,
            `Wagen im Bau ${m.beruehrt.bau}× ${JSON.stringify(m.beruehrt.bauOrte)} · Stoß ${JSON.stringify(m.stoss)}`,
        ],
        [
            m.querMax <= 1.5,
            `neben der Spur (außer im Ort, den er allein hält) ${m.querMax} m ${JSON.stringify(m.querOrt)}`,
        ],
        // DIE ARBEIT DES TAKTS (gezählt, deterministisch) [Blicke, geprüfte Wagen, Schritte des Warte-Graphen]; die Wanduhr nur unter `--zeit`
        [!!m.arbeit && m.arbeit.folge > 0 && m.arbeit.paare / m.arbeit.folge <= ARBEIT.paare * m.soll, `Arbeit ${m.arbeit ? (m.arbeit.paare / Math.max(1, m.arbeit.folge)).toFixed(2) : "ungezählt"} geprüfte Wagen je Blick (Soll ≤ ${ARBEIT.paare * m.soll}) ${JSON.stringify(m.arbeit)}`], // prettier-ignore
        [!m.arbeit || m.arbeit.kreis <= ARBEIT.kreis * m.arbeit.kreise, `Warte-Graph ${m.arbeit ? (m.arbeit.kreis / Math.max(1, m.arbeit.kreise)).toFixed(2) : "ungezählt"} Schritte je Suche (Soll ≤ ${ARBEIT.kreis}, die Tiefe des Gangs)`], // prettier-ignore
        [!(m.zeit ?? ZEIT) || m.msJeSchritt <= 1, `Sim-Takt ${m.msJeSchritt} ms (Soll ≤ 1 ms, das Band-Gerät)`],
        // DAS EINE STUFEN-GESETZ (Komposit erbt, Bewegte prüfen; die Probe `stufe` in fahr-proben)
        [m.stufe.nah >= 20, `kein Wagen im 3D-Raum (${m.stufe.nah})`],
        [
            !m.stufe.ohneBild && !m.stufe.ohneFahrer,
            `Wagen ohne Bild mit gezeichnetem Fahrer ${m.stufe.ohneBild}× ${JSON.stringify(m.stufe.ohneBildOrte)} · Wagen im Bild ohne gezeichneten Fahrer ${m.stufe.ohneFahrer}× ${JSON.stringify(m.stufe.ohneFahrerOrte)}`, // prettier-ignore
        ],
        [
            !m.stufe.veraltet,
            `bewegter Eintrag mit veralteter Stufe ${m.stufe.veraltet}× ${JSON.stringify(m.stufe.veraltetOrte)}`,
        ],
    ]);

// ════ F — DIE FAHR-BAHN, eigenes Boot: der Wagen, den die Welt hinstellt, steht auf fahrbarem Grund, kommt rückwärts
// und nach einem Stoß frei, zeigt sein Tempo und klingt — FK/FK2 am Kern (rückwärts aus dem Stand, die Drehzahl), F1 der
// Platz an jedem Tor, F2 die Vorschau, F3 die Natur-Wand, F4 Stoß und Befreiung, F5 Tacho, F7 Tasten (beide misst die Fahrt der Rückmeldung RM); SCHMUGGEL
// (Vorschau ohne Platz-Gesetz, Natur-Wand ohne Wagen) → ROT beim Namen. ════
const BAHN = {
    rueckM: 3, // FK, F1: rückwärts aus dem Stand in 2,5 s
    rueckFrames: 150,
    hangGrad: [0, 10, 15],
    vorM: 2, // F1: W 2 s
    vorFrames: 120,
    neigungGrad: 15, // F1: die Rad-Ebene
    settleFrames: 60, // F1: 1 s Welt nach dem Platz
    freiM: 1, // F4: so weit vom Stoß ist er frei
    freiFrames: 120, // F4: in 2 s
};

// ── DIE URTEILE DER BAHN (rein; Seiten-Probe UND Selbst-Test). Rückgabe: die Täter beim Namen. ──
function bahnKernVerdict(rows) {
    if (!Array.isArray(rows) || rows.length === 0) return ["kein Kern-Lauf"];
    return urteil(rows.map((z) => [z.weg >= BAHN.rueckM, `${z.rezept} ${z.art} ${z.grad}°: ${z.weg.toFixed(2)} m in 2,5 s`]));
}
function bahnPlatzVerdict(m) {
    if (!m || !m.da) return [m?.grund || "kein Wagen"];
    const ein = m.eingestiegen;
    return urteil([
        [
            m.neigung <= BAHN.neigungGrad,
            `Neigung ${m.neigung.toFixed(0)}° (steig ${m.steig?.toFixed(0)}°, wank ${m.wank?.toFixed(0)}°)`,
        ],
        [!(m.waende > 0), `${m.waende} Wände im Umriss`],
        [!(m.blocker > 0), `${m.blocker} Blocker im Band (${m.blockerNamen?.join(", ")})`],
        [ein !== false, `E steigt nicht ein${m.statt ? " (" + m.statt + ")" : ""}`],
        [!ein || m.vor == null || m.vor >= BAHN.vorM, `W 2 s ${m.vor?.toFixed(2)} m`],
        [!ein || m.zurueck == null || m.zurueck >= BAHN.rueckM, `S 2,5 s ${m.zurueck?.toFixed(2)} m`],
        [!ein || m.ausgestiegen, "E steigt nicht aus"],
    ]);
}
function bahnStossVerdict(m) {
    if (!m || !m.da) return [m?.grund || "keine Station"];
    return urteil([
        [m.stoss, `kein Stoß am ${m.ziel}${m.ohneStoss ? " " + JSON.stringify(m.ohneStoss) : ""}`],
        [m.versuche?.length > 0, `keine Befreiung am ${m.ziel}`],
        ...(m.versuche || []).map((v) => [
            v.freiFrame >= 0 && v.freiFrame <= BAHN.freiFrames,
            `${m.ziel} ${v.seite}: nach 2 s ${v.weg.toFixed(2)} m (${v.vMinKmh.toFixed(1)} km/h)`,
        ]),
    ]);
}
function bahnTachoVerdict(m) {
    if (!m) return ["keine Probe"];
    if (!m.element) return ["kein Tacho im Spiel (#fahr-tacho fehlt)"];
    return urteil([
        [m.proben > 0, "keine Probe im Sattel"],
        [!(m.unsichtbar > 0), `im Sattel unsichtbar in ${m.unsichtbar}/${m.proben} Proben`],
        [!(m.falsch > 0), `${m.falsch}/${m.proben} Proben ≠ |vlong| × FAHR.kmh (${m.beispiel})`],
        [m.maxKmh >= 20, `Fahrt zu langsam für die Probe (${m.maxKmh} km/h)`],
        [!m.nachAbsteigenSichtbar, "nach dem Absteigen noch sichtbar"],
    ]);
}
// ════ RM — DIE RÜCKMELDUNG (fahrzeug.K5): drei Kanäle, je als Paar an ihrem Ausgang gemessen (`rueck` in probeLeben), Glatt ↔
// Drift ↔ Hang; die Mutante (jede Kopplung gekappt) muss jeden Kanal ROT machen. Federweg je Ecke der Hülle in mm, Stoß ab
// stossMin m/s² Boden-Stoß, die Antwort binnen antwortBilder; das Summen im Bild eines Stoßes ab summStoss (die Hälfte von
// PAD_GESETZ.rumble.bodenVoll). ════
const RUECK = {
    bilder: 240,
    driftAb: 120,
    tachoKmh: 1,
    stoss: 10,
    antwortBilder: 10,
    antwortMm: 5,
    wankMm: 3,
    paar: 1.5,
    starkDrift: 0.5,
    starkGlatt: 0.1,
    summen: 0.4,
};
// je Fahrt (Zeile je Bild: Federweg je Ecke, Boden-Stoß, Rumble stark und schwach): Wank = mittlerer Quer-Ausschlag der Ecken im
// Drift-Teil, Antwort = mittlerer größter Ausschlag binnen antwortBilder nach jedem Stoß, stark = Rumble im Drift-Teil, summen =
// das schwache Rumble im Bild jedes Stoßes
function rueckMass(m) {
    if (!m) return null;
    const [B, R] = [m.bild, RUECK];
    const mittel = (a) => +(a.reduce(addiere, 0) / a.length).toFixed(3);
    const st = B.map((z, i) => i).filter((i) => B[i][1] >= R.stoss && i + R.antwortBilder < B.length);
    const ausschlag = (i) =>
        Math.max(
            ...B.slice(i + 1, i + 1 + R.antwortBilder).flatMap((z) => z[0].map((w, c) => Math.abs(w - B[i][0][c])))
        );
    const teil = B.slice(R.driftAb + 20);
    return {
        klingt: m.klingt,
        still: m.still,
        wankMm: mittel(teil.map(([h]) => 250 * Math.abs(h[0] - h[1] + h[2] - h[3]))),
        stoesse: st.length,
        antwortMm: mittel(st.map((i) => 1000 * ausschlag(i))),
        stark: mittel(teil.map((z) => z[2])),
        summen: mittel(st.map((i) => B[i][3])),
    };
}
// die Täter je Kanal ({ motor, feder, rumble }) an den Maßen der drei Fahrten (`m`, rueckMass)
function rueckVerdict(m) {
    const [t, R, alle] = [{ motor: [], feder: [], rumble: [] }, RUECK, Object.values(m)];
    const kein = ["kein Ritt"];
    if (!alle.every(Boolean)) return { motor: kein, feder: kein, rumble: kein };
    const nein = (k, ok, text) => ok || t[k].push(text);
    // auf Glatt und am Hang die Antwort auf den Boden-Stoß (im Drift trägt der Schlupf den Federweg)
    const [n, an, su] = [
        m.glatt.stoesse + m.hang.stoesse,
        ...["antwortMm", "summen"].map((k) => Math.min(m.glatt[k], m.hang[k])),
    ];
    nein(
        "motor",
        alle.every((x) => x.klingt && x.still),
        `Stimmen im Sattel ${alle.map((x) => x.klingt)}, danach still ${alle.map((x) => x.still)}`
    );
    nein("feder", n >= 3 && an >= R.antwortMm, `Boden-Stoß ohne Federweg (${n} Stöße, Antwort ${an} mm)`);
    nein(
        "feder",
        m.drift.wankMm >= Math.max(R.wankMm, R.paar * m.glatt.wankMm),
        `der Drift wankt ${m.drift.wankMm} mm (Glatt ${m.glatt.wankMm})`
    );
    nein(
        "rumble",
        m.drift.stark >= R.starkDrift && m.glatt.stark <= R.starkGlatt,
        `Schlupf ohne Rumble (Drift ${m.drift.stark}, Glatt ${m.glatt.stark})`
    );
    nein("rumble", su >= R.summen, `Boden-Stoß ohne Summen (${su} auf ${n} Stößen)`);
    return t;
}
function rueckBericht(o) {
    console.log("=== RM — DIE RÜCKMELDUNG (fahrzeug.K5) ===");
    const [e, mm] = [o.echt, o.mutiert].map((r) =>
        Object.fromEntries(["glatt", "drift", "hang"].map((n) => [n, rueckMass(r && r[n])]))
    );
    const [v, mu] = [rueckVerdict(e), rueckVerdict(mm)];
    // RM1 ohne Mutante: den stummen Motor schneidet gate:klang-zensus S13
    for (const [k, name] of [
        ["motor", "RM1 die Stimme der Fahrt klingt im Sattel, danach still (die Tonhöhe: gate:klang-zensus F)"],
        ["feder", "RM2 die Federung im Bild: Drift-Wank, Boden-Stoß"],
        ["rumble", "RM3 das Rumble: Schlupf, Boden-Stoß"],
    ])
        check(
            name,
            !v[k].length && (k === "motor" || mu[k].length > 0),
            `${o.err || v[k].join(" · ") || "gekoppelt"} · Mutante: ${mu[k].join(" · ") || "—"}`
        );
    console.log(`RUECKMELDUNG ${JSON.stringify({ echt: e, mutiert: mm })}`);
}
function bahnTastenVerdict(m) {
    if (!m || !Array.isArray(m.zeilen)) return ["keine Hilfe"];
    const t = m.zeilen.join("\n");
    return urteil([
        [/\bE\b[^·\n]*(einsteig|aussteig)/i.test(t), "E (einsteigen) fehlt in der Hilfe"],
        [/\bShift\b[^·\n]*Handbremse/i.test(t), "Shift (Handbremse) fehlt in der Hilfe"],
        [m.handbremseWirkt, `Shift kommt im Fahr-Schritt nicht als Handbremse an (${m.handbremseDetail || "?"})`],
    ]);
}
function bahnWandVerdict(m) {
    if (!m || !m.da) return [m?.grund || "keine Probe"];
    return urteil([
        [m.urteil === "wagen", `ein Wurf (${m.art}) ${m.l} m vor dem Ursprung steht im Wagen (Urteil ${m.urteil})`],
        [
            !m.grundriss,
            `der Wagen ist ein Grundriss (_imGrundriss → ${m.grundriss}): ein Haus räumt die Natur aus ihm und nennt sich`,
        ],
    ]);
}

// FK — DER KERN SELBST: rückwärts aus dem Stand je Rezept, eben und bergauf (Node).
function bahnKernRueck(VC) {
    const DT = 1 / 60;
    const rows = [];
    for (const rezept of Object.keys(VC.PRESETS)) {
        const A = artVon(VC, rezept);
        if (!A.motor || A.medium !== "land") continue; // der Rückwärtsgang gehört zum Getriebe des Motors; das Boot schwimmt
        const G = gesetzVon(VC, rezept);
        if (!G) {
            rows.push({ rezept, art: "kein Fahr-Satz", grad: 0, weg: 0 });
            continue;
        }
        for (const grad of BAHN.hangGrad) {
            const t = Math.tan((grad * Math.PI) / 180);
            const boden = (x) => -x * t; // rückwärts (−x) bergauf
            for (const [art, e] of [
                ["S", { brake: 1 }],
                ["S + Gegenlenkung links", { brake: 1, steer: 1 }],
                ["S + Gegenlenkung rechts", { brake: 1, steer: -1 }],
            ]) {
                const z = VC.fahrZustand(0, 0, 0);
                VC.fahrStand(z, G, boden, 0);
                for (let i = 0; i < BAHN.rueckFrames; i++) VC.fahrSchritt(z, e, G, boden, DT);
                rows.push({ rezept, art, grad, weg: Math.hypot(z.x, z.z) });
            }
        }
    }
    return rows;
}
// FK2 — DIE DREHZAHL AUS DEM FAHR-GESETZ (Node, klang `fahrtAntrieb`, omen-klang-4): je Rezept mit Motor der Motor seiner Form
// (`art.bauart`) und sein Fahr-Satz — im Stand der Leerlauf, unter Vollgas bei vmax die Nenn-Drehzahl im letzten Gang (das
// Getriebe des Gesetzes), in jedem Gang steigt die Drehzahl mit dem Tempo, der Motor-Ton ist die Zünd-Folge, rückwärts im Band,
// und 80 km/h mit dem Gas, das das Tempo hält, fahren in keinem kleineren Gang als Vollgas.
function bahnKernStimme(KC, VC) {
    if (!KC || !KC.FAHRT || typeof KC.fahrtMischung !== "function" || typeof KC.fahrtAntrieb !== "function")
        return ["klang-core ohne klang:FAHRT / fahrtMischung / fahrtAntrieb — die Fahrt hat keine Stimme"];
    const out = [];
    for (const rezept of Object.keys(VC.PRESETS)) {
        const art = artVon(VC, rezept);
        if (!art.motor) continue; // Zugtier und Ruderer: kein Motor, keine Drehzahl
        // der Wagen des Rezepts (exportDrive mit seiner Id): sein Motor (`art.bauart`) und sein Fahr-Satz
        const D = VC.exportDrive({ ...VC.DEFAULT_P, ...VC.presetPatch(rezept) }, rezept);
        const G = VC.fahrGesetz(D);
        if (!G) continue;
        const gattung = D.art && D.art.bauart && KC.fahrtMotorLernen ? KC.fahrtMotorLernen(D.art.bauart) : "";
        const M = KC.fahrtMotor(gattung);
        const vmax = G.vmax;
        const rueckVmax = vmax * VC.FAHR.schritt.rueckVmax;
        const lage = (v, gas = 1) => KC.fahrtMischung({ v, vmax, rueckVmax, gas, fahr: G, gattung, motor: true });
        const m0 = lage(0);
        const m1 = lage(vmax);
        if (m0.upm !== M.leerlaufUpm) out.push(`${rezept}: Stand ${m0.upm} U/min ≠ Leerlauf ${M.leerlaufUpm}`);
        if (!(Math.abs(m1.upm - M.nennUpm) <= 1e-6 * M.nennUpm))
            out.push(`${rezept}: vmax ${Math.round(m1.upm)} U/min ≠ Nenn ${M.nennUpm} im letzten Gang`);
        let fallend = 0;
        let vorher = m0;
        for (let i = 1; i <= 100; i++) {
            const m = lage((vmax * i) / 100);
            if (m.upm < vorher.upm - 1e-9 && m.gang === vorher.gang) fallend++;
            if (Math.abs(m.motorHz - (m.upm / 60) * (m.zylinder / 2)) > 1e-9) {
                out.push(`${rezept}: Motor-Ton ${m.motorHz} Hz ≠ Zünd-Folge bei ${m.upm} U/min`);
                break;
            }
            vorher = m;
        }
        if (fallend) out.push(`${rezept}: die Drehzahl fällt in ${fallend} Schritten innerhalb eines Gangs`);
        const r0 = lage(-rueckVmax);
        if (!(r0.upm >= M.leerlaufUpm && r0.upm <= M.begrenzerUpm))
            out.push(`${rezept}: rückwärts ${r0.upm} U/min außer Leerlauf … Begrenzer`);
        // 80 km/h (oder 0,8 vmax) mit dem Gas, das das Tempo hält (vehicle-core `fahrerLinie`: Widerstand + Schlepp durch
        // Antrieb + Schlepp)
        const v = Math.min(80 / 3.6, 0.8 * vmax);
        const halten = (G.reibung + G.dragK * v * v + G.schlepp) / (Math.min(G.aEngine, G.aLeist / v) + G.schlepp);
        const teil = lage(v, Math.min(1, halten));
        const voll = lage(v, 1);
        if (teil.gang < voll.gang) out.push(`${rezept}: ${Math.round(v * 3.6)} km/h Teillast im ${teil.gang}., Vollgas im ${voll.gang}. Gang`);
    }
    return out;
}

// ── DIE PROBE DER BAHN IN DER SEITE (Funktionsrumpf; ein eigenes Boot, alle F-Phasen). ──
async function probeBahn(B) {
    const out = {};
    await __weltDa();
    const VC = window.__vehicleCore;
    const f = r._ensureAssetFoundry();
    await __weltDa(() => f && f.ready && f.recipes && st.blueprints && st.blueprints.fahrzeug_gt);
    if (!st.blueprints?.fahrzeug_gt) return { err: "Buch ohne fahrzeug_gt" };
    // DER TAKT: echte Frames (`_gameLoopTick`), feste Schritte — die Zahl der Frames ist die Uhr.
    let tMs = performance.now();
    const frame = () => {
        tMs += 1000 / 60;
        r._gameLoopTick(tMs);
    };
    const takt = (n) => {
        for (let i = 0; i < n; i++) frame();
    };
    // DIE TASTEN: echte Tastatur-Ereignisse über den Hörer des Spiels.
    const gehalten = new Set();
    const ereignis = (art, k) =>
        window.dispatchEvent(new KeyboardEvent(art, { bubbles: true, key: k, code: "Key" + k.toUpperCase() }));
    const halte = (liste) => {
        const soll = new Set(liste);
        for (const k of Array.from(gehalten))
            if (!soll.has(k)) {
                ereignis("keyup", k);
                gehalten.delete(k);
            }
        for (const k of soll)
            if (!gehalten.has(k)) {
                ereignis("keydown", k);
                gehalten.add(k);
            }
    };
    const tippe = (k) => {
        ereignis("keydown", k);
        ereignis("keyup", k);
    };
    const boden = (a, b) => r.getTerrainHeightAt(a, b);
    const stelle = (x, z) => {
        st.playerMesh.position.set(x, boden(x, z) + 1.8, z);
        if (st.playerVel) st.playerVel.setValue(0, 0, 0);
        st._fieldVy = 0;
        takt(20);
    };
    // der Körper steht, bevor die Probe ihn braucht (das EINE Warten auf den Bau, welt-boot `__gebautNach`, im Takt der Bahn)
    const gebaut = async (e) => e && __gebautNach(e, { takt: frame });
    const fahrtGier = (e) => (Number.isFinite(e.rotationY) ? e.rotationY : 0) + Math.PI / 2; // Studio-Wagen: Bug +x
    const wagenWeg = (e) => {
        if (!e) return;
        if (st.player.mountedArch === e.id) r.dismountArchitecture();
        r.removeArchitecture(e);
    };
    const logs = [];
    const orgLog = r.log.bind(r);
    r.log = function (m, l) {
        if (/Fahr-Platz|Portal betreten/.test(String(m))) logs.push(String(m).slice(0, 200));
        return orgLog(m, l);
    };

    // ── DIE MESSUNG DES PLATZES (unabhängig vom Platz-Gesetz des Stamms): Ebene, Wände, Blocker. ──
    const platzMessung = (e) => {
        const prof = r._vehicleProfile(e);
        const G = r._fahrSatz(e, prof);
        const fzg = r._fahrzeugGesetzFor(e);
        const h = fzg && fzg.drive && fzg.drive.huelle;
        if (!G || !h) return { da: false, grund: "kein Fahr-Gesetz am Wagen" };
        const sc = Number.isFinite(e.scale) ? e.scale : 1;
        const bug = h.noseX * sc;
        const heck = h.tailX * sc;
        const hw = h.bw * sc;
        const dach = (Number.isFinite(h.yRoof) ? h.yRoof : 1.3) * sc;
        const stufe = VC.FAHR.schritt.stufeRad * G.radR;
        const ry = fahrtGier(e);
        const x = e.position.x;
        const z = e.position.z;
        const eb = VC.fahrEbene(G, boden, x, z, ry - Math.PI / 2);
        if (!eb) return { da: false, grund: "keine Ebene unter dem Wagen" };
        const fX = Math.sin(ry);
        const fZ = Math.cos(ry);
        const qX = Math.cos(ry);
        const qZ = -Math.sin(ry);
        const tS = Math.tan(eb.steig);
        const tW = Math.tan(eb.wank);
        const ebeneY = (l, q) => eb.y + tS * l + tW * q;
        // Wände: Feld über Ebene + Rad-Stufe mit einer Fläche steiler als die Ebenen-Klammer des Kerns, oder auf Brust-Höhe
        let waende = 0;
        const nrm = {};
        const steilY = Math.cos(VC.FAHR.schritt.ebeneMax);
        const brust = Math.min(dach, 1.2);
        for (let i = 0; i <= 4; i++) {
            const l = heck + ((bug - heck) * i) / 4;
            for (const q of [-hw, 0, hw]) {
                const px = x + l * fX + q * qX;
                const pz = z + l * fZ + q * qZ;
                const ctx = r._terrainColumnContext(px, pz);
                const yS = ebeneY(l, q) + stufe + 0.02;
                let wand = false;
                if (r._fieldSolid(px, yS, pz, ctx)) {
                    r._fieldGradient(px, yS, pz, nrm);
                    wand = !(nrm.mag > 1e-6) || nrm.y < steilY;
                }
                if (wand || r._fieldSolid(px, ebeneY(l, q) + brust, pz, ctx)) waende++;
            }
        }
        // Blocker: das Rechteck der Hülle gegen jede Box (gedreht: ihre obb) im Band Ebene + Stufe … Dach.
        const hl = (bug - heck) / 2;
        const cx = x + fX * ((bug + heck) / 2);
        const cz = z + fZ * ((bug + heck) / 2);
        const unten = eb.y + stufe;
        const oben = eb.y + dach;
        let blocker = 0;
        const namen = new Set();
        for (const a of st.architectures) {
            if (!a || a === e || !a.blockerAABBs || !a.position) continue;
            if (Math.abs(a.position.x - x) > 30 || Math.abs(a.position.z - z) > 30) continue;
            for (const b of a.blockerAABBs) {
                if (!(b.topY > unten && b.botY < oben)) continue;
                if (b.dick < stufe) continue; // ein Trieb dünner als die Rad-Stufe wird überrollt
                const ob = b.obb;
                const b1 = ob ? [ob.c, -ob.s] : [1, 0];
                const b2 = ob ? [ob.s, ob.c] : [0, 1];
                const ex = ob ? ob.hx : (b.maxX - b.minX) / 2;
                const ez = ob ? ob.hz : (b.maxZ - b.minZ) / 2;
                const dx = cx - (ob ? ob.cx : (b.minX + b.maxX) / 2);
                const dz = cz - (ob ? ob.cz : (b.minZ + b.maxZ) / 2);
                let getrennt = false;
                for (const u of [b1, b2, [fX, fZ], [qX, qZ]]) {
                    const rO = hl * Math.abs(fX * u[0] + fZ * u[1]) + hw * Math.abs(qX * u[0] + qZ * u[1]);
                    const rA = ex * Math.abs(b1[0] * u[0] + b1[1] * u[1]) + ez * Math.abs(b2[0] * u[0] + b2[1] * u[1]);
                    if (Math.abs(dx * u[0] + dz * u[1]) >= rO + rA) {
                        getrennt = true;
                        break;
                    }
                }
                if (!getrennt) {
                    blocker++;
                    namen.add(a.type);
                }
            }
        }
        return {
            da: true,
            x: +x.toFixed(2),
            z: +z.toFixed(2),
            neigung: (Math.atan(Math.hypot(tS, tW)) * 180) / Math.PI,
            steig: (eb.steig * 180) / Math.PI,
            wank: (eb.wank * 180) / Math.PI,
            waende,
            blocker,
            blockerNamen: Array.from(namen),
        };
    };
    // ── DIE PROBE-FAHRT: E (echte Taste, Reichweite des Spiels), W 2 s vom Platz, bremsen bis zum Stand, S 2,5 s rückwärts aus
    // dem Stand, E;
    // `nurEin`: nur E ein und aus (der Platz an jedem Tor). ──
    const probeFahrt = (e, m, nurEin) => {
        const pos = () => ({ x: e.position.x, z: e.position.z });
        const ry = fahrtGier(e);
        stelle(e.position.x + Math.cos(ry) * 1.5, e.position.z - Math.sin(ry) * 1.5); // 1,5 m neben der Flanke
        const vorLog = logs.length;
        tippe("e");
        frame();
        m.eingestiegen = st.player.mountedArch === e.id;
        if (!m.eingestiegen) {
            m.statt = logs.slice(vorLog).join(" · ") || "keine Meldung";
            if (r._portalOverlay) r.exitPortal(); // die Probe geht weiter in der Heimat
            return m;
        }
        takt(12);
        if (!nurEin) {
            const p0 = pos();
            halte(["w"]);
            takt(B.vorFrames);
            halte([]);
            const p1 = pos();
            m.vor = Math.hypot(p1.x - p0.x, p1.z - p0.z);
            // bremsen bis zum Stand (S über der Brems-Schwelle des Kerns ist die Bremse), dann rückwärts AUS DEM STAND
            halte(["s"]);
            for (let i = 0; i < 120 && e._fahr && e._fahr.vlong > VC.FAHR.schritt.bremsV; i++) frame();
            halte([]);
            for (let i = 0; i < 30 && e._fahr && Math.abs(e._fahr.vlong) > 0.1; i++) frame();
            const p2 = pos();
            halte(["s"]);
            takt(B.rueckFrames);
            halte([]);
            const p3 = pos();
            m.zurueck = Math.hypot(p3.x - p2.x, p3.z - p2.z);
            takt(30);
        }
        tippe("e");
        frame();
        m.ausgestiegen = st.player.mountedArch == null;
        return m;
    };
    const M = r._genesisMitte();
    // DER STAND VOR DEM GARAGE-TOR (das Gesetz der Vorschau, `_genesisVorschau`: sie steht erst, wenn der Spieler ≤ `nahM` vor
    // ihrem Tor steht): auf der Linie von der Mitte zum Tor, `nahM`/2 vor ihm. Bis hier stand die Linse in der Mitte des Orts —
    // das Tor des Plans steht 22 m draußen (fachwerk GENESIS_ORT.ring.torR), die Vorschau kam nie, und das Warten hing mit
    // „wald 221" (CI z150, 41375246207: der Ort-Takt allein treibt die Wald-Schlange nicht).
    const vorDemTor = () => {
        const { ort, tore } = r._genesisPlan;
        const t = tore.find((q) => q.welt === "garage");
        const k = 1 - t.vorschau.nahM / 2 / Math.hypot(t.x, t.z);
        stelle(ort.x + t.x * k, ort.z + t.z * k);
    };
    const vorschau = async () => {
        let e = null;
        vorDemTor();
        // der Ort-Takt des Spiels: je Takt das Glied des Genesis-Orts, Tore und Vorschau (die Platz-Suche läuft im Takt,
        // FAHR_PLATZ_JE_TAKT Orte; die Vorschau steht, wenn der Spieler vor ihrem Tor steht); das EINE
        // Warten (welt-boot `__gebautNach`) zählt Takte ohne Offenes, nie Sekunden
        await __gebautNach("die Vorschau der Garage", {
            fertig: () => !!(e = st.architectures.find((a) => a && a.id === "portal-preview-garage")),
            takt: async (t) => {
                r._genesisOrt(st.playerMesh.position);
                if (t % 20 === 19) await sleep(20); // das Buch und der Bau dürfen ankommen
            },
            max: 3000,
        });
        return e;
    };

    // ════ F2 — DIE VORSCHAU DES SPIELS am Garage-Tor (der Ort des Befunds; danach 1 s Welt) ════
    const ev = await vorschau();
    if (ev) {
        await gebaut(ev);
        takt(B.settleFrames);
        out.vorschau = platzMessung(ev);
        probeFahrt(ev, out.vorschau);
        wagenWeg(ev);
    } else out.vorschau = { da: false, grund: "keine Vorschau am Garage-Tor" };

    // ════ F1 — DER PLATZ AN JEDEM TOR MIT VORSCHAU (der Weg der Vorschau: autonomous, Blick vom Ring hinaus) ════
    // Das Soll zählt der Plan des Orts (fachwerk GENESIS_ORT.tafel: die Tore mit der Zeile `vorschau`) — ein Tor ohne sie hat keinen
    // Wunsch-Ort, dort stellt das Spiel nie einen Wagen (bis zum Plan trug jedes der zehn Tore des Rings eine Vorschau-Stelle).
    out.toreSoll = r._genesisPlan.tore.filter((q) => q.vorschau).length;
    const tore = st.architectures.filter((a) => {
        const bp = a && st.blueprints[a.type];
        return (
            bp &&
            bp.builtIn &&
            bp.role === "portal" &&
            bp.portalMeta &&
            bp.portalMeta.world &&
            Math.hypot(a.position.x - M.x, a.position.z - M.z) < 40
        );
    });
    out.tore = [];
    let n = 0;
    const gesetzt = [];
    stelle(M.x, M.z);
    for (const t of tore) {
        const ort = r._portalVorschauOrt(t);
        if (!ort) continue; // kein Tor mit Vorschau im Plan (fehlt einem Tor des Solls der Ort, fehlt es dem Soll beim Zählen)
        const e = r.spawnArchitecture(
            "fahrzeug_gt",
            { x: ort.x, y: ort.y, z: ort.z },
            {
                silent: true,
                autonomous: true,
                seed: 49178,
                rotationY: ort.blick - Math.PI / 2,
                id: "fahr-bahn-tor-" + n++,
            }
        );
        if (!e) {
            out.tore.push({ tor: t.type, da: false, grund: "kein GT gesetzt" });
            continue;
        }
        gesetzt.push({ e, t, ort });
    }
    takt(B.settleFrames); // EINE Sekunde Welt für alle: die Wald-Schlange setzt ihre Würfe
    for (const { e, t, ort } of gesetzt) {
        const m = platzMessung(e);
        m.tor = t.type;
        m.weiter = +Math.hypot(e.position.x - ort.x, e.position.z - ort.z).toFixed(1);
        probeFahrt(e, m, true);
        out.tore.push(m);
    }
    for (const { e } of gesetzt) wagenWeg(e);

    // ════ F3 — DIE NATUR-WAND KENNT DEN WAGEN: eine Tanne 1,5 m vor dem Ursprung eines stehenden GT ════
    const wandProbe = () => {
        // außerhalb der Lichtung des Genesis-Platzes samt der Krone einer Tanne (die Lichtung trägt den Ring der Tore, 15 m)
        const sx = M.x + 30;
        const sz = M.z + 30;
        const e = r.spawnArchitecture(
            "fahrzeug_gt",
            { x: sx, y: boden(sx, sz) + 0.5, z: sz },
            { silent: true, precise: true, rotationY: 0, id: "fahr-bahn-wand" }
        );
        if (!e) return { da: false, grund: "kein GT" };
        const ry = fahrtGier(e);
        const l = 1.5;
        const p = { x: sx + Math.sin(ry) * l, y: boden(sx, sz), z: sz + Math.cos(ry) * l };
        const urteil = r._naturWand("baum_tanne", p, { scale: 1 });
        const grundriss = r._imGrundriss(p.x, p.z, 0.8, 0);
        wagenWeg(e);
        return { da: true, art: "baum_tanne", l, urteil: urteil || false, grundriss: grundriss || false };
    };
    out.wand = wandProbe();

    // ════ SCHMUGGEL — die Vorschau ohne Platz-Gesetz, die Natur-Wand ohne die Wagen (an derselben Stelle): ROT ════
    {
        const P = Object.getPrototypeOf(r);
        const neuVorschau = () => {
            if (st.worldMeta) st.worldMeta.portalPreviewGarage = false;
            if (r._portalPreviewFertig) r._portalPreviewFertig.garage = false;
        };
        neuVorschau();
        const hatGesetz = typeof P._fahrPlatzSuche === "function";
        if (hatGesetz) {
            r._fahrPlatzSuche = () => true;
            r._fahrPlatzWege = function* () {
                return true;
            };
        }
        // DER ORT, AN DEM DAS GESETZ ZÄHLT: ein Kiefern-Stamm auf dem Wunsch-Ort der Vorschau (`_portalVorschauOrt`) —
        // ohne Platz-Gesetz steht der Wagen in ihm. Die Welt allein trägt dort nicht immer ein Hindernis: am Flussnetz-Gelände
        // ist der Wunsch-Ort am Garage-Tor frei (3°, keine Wand, kein Blocker), und der Schmuggel fiel vakuös grün.
        const torG = st.architectures.find((a) => a && a.type === "welt_garage" && a.position);
        const wo = torG && r._portalVorschauOrt(torG);
        const stamm = wo
            ? r.spawnArchitecture(
                  "baum_kiefer",
                  { x: wo.x, y: boden(wo.x, wo.z), z: wo.z },
                  { silent: true, precise: true, id: "fahr-bahn-schmuggel-stamm" }
              )
            : null;
        if (stamm) await gebaut(stamm);
        const e3 = await vorschau();
        out.schmuggelPlatz = e3 ? platzMessung(e3) : { da: false, grund: "keine Vorschau" };
        out.schmuggelPlatz.gesetzStub = hatGesetz;
        out.schmuggelPlatz.stamm = !!stamm;
        if (stamm) r.removeArchitecture(stamm);
        delete r._fahrPlatzSuche;
        delete r._fahrPlatzWege;
        wagenWeg(e3);
        neuVorschau();
        r._blockerMit = function (name) {
            return name === "moveable" ? [] : P._blockerMit.call(this, name);
        };
        out.schmuggelWand = wandProbe();
        delete r._blockerMit;
    }

    // ════ F4 — DER STOSS UND DIE BEFREIUNG (die Stelle der Schau, Kurs auf −765/−752) ════
    // DIE STELLE AUS DER WELT: die Schau stand auf ebenem Grund (−875/−732, Kurs auf −765/−752); am Flussnetz-Gelände liegt
    // sie am Hang, und der Wagen glitt quer am Ziel vorbei (kein Stoß). Die Station sucht in Ringen um die Stelle der Schau
    // den nächsten trockenen Anlauf (2 m zurück, 10 m voraus) mit Stufe ≤ 0,08 m je m und Quergefälle ≤ 0,05 m je m.
    const stossOrt = (() => {
        const fahrt = Math.atan2(-765 - -875, -752 - -732);
        const fX = Math.sin(fahrt);
        const fZ = Math.cos(fahrt);
        const nass = (x, z) => {
            const ws = r._atlasWaterLevelAt(x, z, boden(x, z));
            return Number.isFinite(ws) && ws > boden(x, z) - 0.3;
        };
        const eben = (x, z) => {
            for (let s = -2; s <= 10; s++) {
                const px = x + fX * s;
                const pz = z + fZ * s;
                const h = boden(px, pz);
                if (!Number.isFinite(h) || nass(px, pz)) return false;
                if (Math.abs(h - boden(px - fX, pz - fZ)) > 0.08) return false;
                if (Math.abs(boden(px + fZ * 2, pz - fX * 2) - boden(px - fZ * 2, pz + fX * 2)) / 4 > 0.05)
                    return false;
            }
            return true;
        };
        for (let ring = 0; ring <= 20; ring++)
            for (let k = 0; k < (ring ? 12 : 1); k++) {
                const x = -875 + Math.cos((k * Math.PI) / 6) * ring * 24;
                const z = -732 + Math.sin((k * Math.PI) / 6) * ring * 24;
                if (eben(x, z)) return { x, z, fahrt };
            }
        return null;
    })();
    out.stossOrt = stossOrt ? [Math.round(stossOrt.x), Math.round(stossOrt.z)] : null;
    const stossStation = async (zielTyp, zielAbstand) => {
        const m = { da: false, ziel: zielTyp, versuche: [] };
        if (!stossOrt) {
            m.grund = "kein ebener trockener Anlauf um die Stelle der Schau (480 m)";
            return m;
        }
        const sx = stossOrt.x;
        const sz = stossOrt.z;
        const fahrt = stossOrt.fahrt;
        const fX = Math.sin(fahrt);
        const fZ = Math.cos(fahrt);
        stelle(sx - Math.cos(fahrt) * 1.5, sz + Math.sin(fahrt) * 1.5);
        // das Ziel der Schau steht vor dem Bug: die Welt trägt den Glutbrunnen; fehlt er (oder für den Stamm), setzt die
        // Station ihn (Fixture)
        let ziel = st.architectures.find(
            (a) =>
                a &&
                a.type === zielTyp &&
                Math.abs((a.position.x - sx) * fZ - (a.position.z - sz) * fX) < 1.2 &&
                (a.position.x - sx) * fX + (a.position.z - sz) * fZ > 2 &&
                (a.position.x - sx) * fX + (a.position.z - sz) * fZ < 8
        );
        let fixture = null;
        if (!ziel) {
            const gx = sx + fX * zielAbstand;
            const gz = sz + fZ * zielAbstand;
            fixture = ziel = r.spawnArchitecture(
                zielTyp,
                { x: gx, y: boden(gx, gz) + 0.5, z: gz },
                { silent: true, precise: true, id: "fahr-bahn-ziel-" + zielTyp }
            );
            if (ziel) await gebaut(ziel);
        }
        if (!ziel) {
            m.grund = `kein ${zielTyp} vor dem Bug`;
            return m;
        }
        // JEDER VERSUCH VON DER STATION: der Wagen steht je Seite neu am Ort der Schau, Bug auf das Ziel.
        const wagenAnDerStation = async () => {
            const e = r.spawnArchitecture(
                "fahrzeug_gt",
                { x: sx, y: boden(sx, sz) + 0.5, z: sz },
                { silent: true, precise: true, rotationY: fahrt - Math.PI / 2, id: "fahr-bahn-stoss" }
            );
            if (!e) return { grund: "kein GT an der Stelle der Schau" };
            await gebaut(e);
            stelle(sx - Math.cos(fahrt) * 1.5, sz + Math.sin(fahrt) * 1.5);
            tippe("e");
            frame();
            if (st.player.mountedArch !== e.id) {
                if (r._portalOverlay) r.exitPortal();
                wagenWeg(e);
                return { grund: "E steigt an der Stelle der Schau nicht ein" };
            }
            takt(12);
            return { e };
        };
        for (const [seite, lenk] of [
            ["mit A", "a"],
            ["mit D", "d"],
        ]) {
            const ws = await wagenAnDerStation();
            if (!ws.e) {
                m.grund = ws.grund;
                if (fixture) r.removeArchitecture(fixture);
                return m;
            }
            const e = ws.e;
            // der Stoß: Gas gegen das Ziel, bis der Wagen steht (höchstens 3 s), dann 0,5 s drücken
            halte(["w"]);
            let stoss = false;
            const w0 = { x: e.position.x, z: e.position.z };
            let vMax = 0;
            for (let i = 0; i < 180; i++) {
                frame();
                if (e._fahr) vMax = Math.max(vMax, Math.abs(e._fahr.vlong));
                if (e._fahr && Math.abs(e._fahr.vlong) < 0.3 && i > 20) {
                    stoss = true;
                    break;
                }
            }
            // der Täter beim Namen: wie weit der Wagen fuhr, wo das Ziel dann lag (längs, quer), seine Boxen
            if (!stoss && !m.ohneStoss) {
                const dx = ziel.position.x - e.position.x;
                const dz = ziel.position.z - e.position.z;
                const bx = ziel.blockerAABBs || [];
                m.ohneStoss = {
                    seite,
                    weg: +Math.hypot(e.position.x - w0.x, e.position.z - w0.z).toFixed(2),
                    vMax: +vMax.toFixed(2),
                    zielLaengs: +(dx * fX + dz * fZ).toFixed(2),
                    zielQuer: +(dx * fZ - dz * fX).toFixed(2),
                    quelle: fixture ? "gesetzt" : "Welt",
                    blocker: bx.length,
                    unten: bx.length
                        ? +(Math.min(...bx.map((b) => b.botY)) - boden(ziel.position.x, ziel.position.z)).toFixed(2)
                        : null,
                    oben: bx.length
                        ? +(Math.max(...bx.map((b) => b.topY)) - boden(ziel.position.x, ziel.position.z)).toFixed(2)
                        : null,
                };
            }
            takt(15);
            halte([]);
            takt(10);
            m.stoss = m.stoss !== false && stoss;
            // die Befreiung: S + Gegenlenkung; frei, sobald der Wagen ≥ freiM vom Stoß ist
            const p0 = { x: e.position.x, z: e.position.z };
            let vMin = 0;
            let freiFrame = -1;
            let weg = 0;
            halte(["s", lenk]);
            for (let i = 1; i <= B.freiFrames; i++) {
                frame();
                if (e._fahr) vMin = Math.min(vMin, e._fahr.vlong);
                weg = Math.hypot(e.position.x - p0.x, e.position.z - p0.z);
                if (weg >= B.freiM) {
                    freiFrame = i;
                    break;
                }
            }
            halte([]);
            m.versuche.push({ seite, freiFrame, weg, vMinKmh: vMin * 3.6 });
            takt(30);
            wagenWeg(e);
        }
        m.da = true;
        if (fixture) r.removeArchitecture(fixture);
        return m;
    };
    out.stossGlut = await stossStation("glutbrunnen", 4.4);
    out.stossStamm = await stossStation("baum_kiefer", 5);

    return out;
}

hauptLauf(async () => {
    if (schalter("--selftest")) {
        console.log("=== SELBST-TEST: die Fahr-Linse nennt jeden Täter des Befunds ===");
        // je Bruch [Name, Täter, Soll] am gesunden Lauf `gut`: das Verdikt nennt zuerst `soll` (`allein`: nur ihn)
        const jeBruch = (wer, verdikt, gut, faelle, allein) => {
            for (const [name, bruch, soll] of faelle) {
                const v = verdikt({ ...gut, ...bruch });
                check(`Selbst-Test${wer}: ‚${name}' → die Linse nennt ${soll}`, v[0]?.startsWith(soll) && (!allein || v.length === 1), v.join(" · ")); // prettier-ignore
            }
        };
        const gesund = {
            gestartet: true,
            frames: 240,
            teleport: 0,
            schritte: 270,
            luft: 0,
            simWeg: 30.1,
            fahrWeg: 29.9,
            gierGrad: 0.0,
            versatz: 0,
            stufe: 0,
        };
        check("Selbst-Test 0: gesunder Ritt == 0 Täter", taktVerdict(gesund).length === 0);
        // T6: gesund treffen sich die drei Fahrten, die gepflanzten Täter liegen weit weg; jeder Bruch allein beim Namen
        const wz = (s, v, mitKarte = true, haft = 0.4) => ({ s, v, mitKarte, haft });
        const w6 = { n: 240, karte: wz(39.62, 17.85), ohneKarte: wz(39.62, 17.85), takt2: wz(39.62, 17.85), taeterBild: [wz(33.1, 14.2), wz(35.4, 15.3)], taeterKarte: wz(59.32, 23.62, true, 0.7) }; // prettier-ignore
        check("Selbst-Test T6: gesunde Welt-Zeit == 0 Täter", weltzeitVerdict(w6).length === 0, weltzeitVerdict(w6).join(" · "));
        jeBruch(
            " T6",
            weltzeitVerdict,
            w6,
            [
                ["ohne Karte auf Erde", { ohneKarte: wz(59.32, 23.62, true, 0.7) }, "die Fahrt hängt am Bau-Stand der Karte"],
                ["Bildtakt", { takt2: wz(41.0, 18.3) }, "die Fahrt hängt am Bildtakt"],
                ["Karte kam nicht", { karte: wz(39.62, 17.85, false) }, "die Karte kam nicht unter die Bahn"],
                ["Täter Bild blind", { taeterBild: [wz(39.62, 17.85), wz(39.62, 17.85)] }, "der Täter Dämpfung je Bild bleibt unsichtbar"],
                ["Täter Karte blind", { taeterKarte: wz(39.62, 17.85) }, "der Täter Tor der Karte bleibt unsichtbar"],
            ],
            true
        );
        // W: gesund Tiefe 4 (der Ast über Brand und Licht), jeder Täter beim Namen seines Glieds (je Lage der Bremsweg s, die
        // Glut des Herds, sein Licht); ein gebrochener Grip kürzt die Tiefe nicht. Dieselben Lagen trägt der K8-Selbsttest
        const lg = (regen, naesse, s, brand = 1 - naesse, licht = brand) => ({
            regen,
            naesse,
            stoff: naesse,
            s,
            brand,
            licht,
        });
        const kg = {
            trocken: lg(0, 0, 20),
            sturm: lg(1, 1, 35),
            festRegen: lg(0, 0, 20),
            festNaesse: lg(1, 0, 20),
            festBrand: lg(1, 1, 20, 1),
            stern: lg(1, 0, 35),
        };
        for (const [bruch, tiefe, soll] of [
            [{}, 4, /^$/],
            [{ sturm: lg(1, 1, 20) }, 4, /Grip zieht nicht/],
            [{ festNaesse: lg(1, 0, 35) }, 4, /Grip steht nicht/],
            [{ sturm: lg(1, 1, 35, 1) }, 3, /Brand zieht nicht/],
            [{ festNaesse: lg(1, 0, 20, 0) }, 3, /Brand steht nicht/],
            [{ festBrand: lg(1, 1, 20, 1, 0) }, 3, /Licht steht nicht/],
            [{ festRegen: lg(0, 1, 35) }, 1, /Nässe steht nicht/],
            [{ stern: lg(1, 0, 20) }, 4, /blind/],
        ]) {
            const v = ketteVerdict({ ...kg, ...bruch });
            check(
                `Selbst-Test W ${soll} → Tiefe ${tiefe}`,
                v.tiefe === tiefe && soll.test(v.befunde.join()),
                v.befunde.join()
            );
        }

        // K1: ein grüner Lauf, je Täter ROT beim Namen
        {
            const lauf = (k) => {
                const o = {};
                for (const [n, kg, t, anteil] of [
                    ["spieler", 89.06, 1.07],
                    ["wolf", 64.01, 0.6],
                    ["wagen", 1341.36, 3.43, 3],
                    ["holz", 1814.4, 0.432, 0.72],
                    ["stein", 6678, 3.43, 2.65],
                ])
                    o[n] = {
                        kg: kg * k,
                        tief: k > 1 ? 3.43 : t,
                        grund: 3.43,
                        schwimmt: k < 2 && t < 3,
                        traegt: k < 2,
                        anteil: anteil * k,
                        H: 0.6,
                    };
                Object.assign(o.wagen, { rho: 3000, kernKg: 1341.36, wasserK: 0.7 / k });
                o.holz.rho = 720 * k;
                o.stoss = { J: 1, dvA: 0.7187, dvB: 1 };
                o.geschmiedet = { kg: 2.1766 * k, labKg: 2.1766, dauer: k };
                o.lose = { kg: 2.5846 * k, dauer: k };
                return o;
            };
            const fall = (pfad, wert) => {
                const k = {
                    vor: lauf(1),
                    nach: lauf(2),
                    mutiert: 18,
                    refKg: 64,
                    rhoBlech: 3000,
                    rhoW: 1000,
                    brustM: 1.22,
                    labMensch: 89.06,
                };
                for (const M of [k.vor, k.nach]) (delete M.spieler.anteil, delete M.wolf.anteil);
                if (pfad) {
                    const t = pfad.split(".");
                    t.slice(0, -1).reduce((o, x) => o[x], k)[t[t.length - 1]] = wert;
                }
                return koerperVerdict(k);
            };
            const g = fall();
            check(
                "Selbst-Test K1: ein grüner Lauf bleibt grün",
                !g.s1.length && !g.s2.length,
                g.s1.concat(g.s2).join(" · ")
            );
            for (const [pfad, wert, s, soll] of [
                ["nach.wolf.kg", 64.01, "s1", /wolf: ρ ×2 → Masse/],
                ["nach.spieler.schwimmt", true, "s1", /spieler \(ρ ×2\): dichter als Wasser/],
                ["labMensch", 117.29, "s1", /spieler: Welt/],
                ["vor.spieler.kg", 117.29, "s1", /Mensch 117\.29 kg außer/],
                ["vor.stoss.dvB", 0.7187, "s1", /Stoß: Δv/],
                ["vor.holz.tief", 0.216, "s2", /holz: Eintauchtiefe 0\.216/],
                ["vor.stein.anteil", 0.9, "s2", /stein: schwimmt/],
                ["vor.geschmiedet.labKg", 2.5, "s2", /geschmiedet: Welt/],
            ]) {
                const v = fall(pfad, wert);
                check(
                    `Selbst-Test K1: ${pfad} = ${wert} → ROT`,
                    v[s].some((x) => soll.test(x)),
                    v[s].join(" · ")
                );
            }
        }

        jeBruch("", taktVerdict, gesund, [
            ["der gerittene Wagen auf der Karte (Distanz-Wand)", { stufe: 2 }, "stufe"],
            ["der Eintrag bleibt hinter dem Reiter (Pin gerissen)", { versatz: 3.2 }, "versatz"],
            ["114 von 114 Frames Teleport (F-D1)", { teleport: 114 }, "teleport"],
            ["25,95 m simuliert, 10,27 m gefahren (F-D1)", { simWeg: 25.95, fahrWeg: 10.27 }, "weg"],
            ["Reiter in der Luft 421/421 (F-D10)", { luft: 270 }, "luft"],
            ["82,4° Gier in Frames ohne Sim-Schritt (F-D2)", { gierGrad: 82.4 }, "gier"],
            ["keine Fahrt (0 m)", { simWeg: 0, fahrWeg: 0 }, "sim-weg"],
        ]);
        check("Selbst-Test: nicht gestartet → die Linse feuert", taktVerdict({ gestartet: false }).length === 1);
        const steht = { gestartet: true, frames: 180, teleport: 0, fahrWeg: 0.0, gierGesamt: 0, v: 0 };
        check("Selbst-Test H0: der haltende Wagen == 0 Täter", haltVerdict(steht).length === 0);
        const rollt = haltVerdict({ ...steht, fahrWeg: 9.7, v: 4.7, gierGesamt: 84 });
        check(
            "Selbst-Test H: ‚rollt 9,7 m mit 4,7 m/s zurück und dreht 84°' → rollt + gier",
            rollt.length === 2 && rollt[0].startsWith("rollt") && rollt[1].startsWith("gier"),
            rollt.join(" · ")
        );
        const wechsel = { gestartet: true, ort: [1, 2, 20], stufeM: 0.01, band: 90, ego: [76, 77], nach10: [4.1, 3.8] };
        Object.assign(wechsel, {
            ruckN: 165,
            ruckP95: 0.02,
            gleichN: 400,
            gleichP95: 0.04,
            hochN: 210,
            hochP05: 17.4,
            wiederauf: 0,
            abV: [9.1, 8.6],
            abSprung: [0.31, 0.2],
            abFov: [0.2, 0.4, 0],
            // die Reihe der Lagen: jede im Soll, in der zweiten glitt der Arm 40 Bilder zum verlassenen Wagen
            abReihe: WECHSEL.reihe.map((l, i) => ({ lage: `Lage ${i}`, v: 8.9, sprung: 0.2, zieht: i === 1 ? 40 : 0 })),
        });
        check(
            "Selbst-Test T4: der gesunde Wechsel == 0 Täter",
            wechselVerdict(wechsel).length === 0,
            wechselVerdict(wechsel).join(" · ")
        );
        jeBruch(" T4", wechselVerdict, wechsel, [
            ["der Band-Partner bleibt am Ort des Aufstiegs (F1)", { stufeM: 23.4, stufeWer: "L1 (Band)" }, "stufe"],
            ["kein Band im Ritt", { band: 0 }, "band"],
            ["die Gier drehte in Ego nur 20°", { ego: [20, 77] }, "ego"],
            ["Third beginnt aus der alten Richtung (18° / 20°)", { nach10: [18, 20] }, "kamera"],
            ["der Abstieg in Fahrt reißt die Kamera 4,1 m", { abSprung: [4.1, 0.2] }, "absteigen"],
            ["das Tempo-FOV springt beim Wechsel Ego → Third (4,7°)", { abFov: [4.7, 0.4, 0] }, "sichtfeld"],
            ["das Tempo-FOV fällt beim Abstieg in einem Bild (5,06°)", { abFov: [0.2, 5.06, 0] }, "sichtfeld"],
            ["Third ruckt quer (0,14 m)", { ruckP95: 0.14 }, "ruck"],
            ["das Bild läuft 0,9 neben der Physik", { gleichP95: 0.91 }, "gleichlauf"],
            ["bergab −3,3° über der Fahrbahn", { hochP05: -3.3 }, "hoch"],
            ["der Wiederaufstieg zeigt die alte Gier (57°)", { wiederauf: 57 }, "wiederaufstieg"],
            ["kein Bild ohne Sim-Schritt nach dem Aufstieg", { wiederauf: undefined }, "wiederaufstieg: kein"],
            ["kein Steilhang", { gestartet: false, ort: null }, "steilhang"],
        ], 1);
        // der Täter des Sprungs beim Namen (`abWerText`): das Bild, der Arm und wer den Wurf hielt — Bau oder Gelände
        const wagenT = { stufe: 2, mass: false, nick: -20.1, wank: 1.2, blocker: 5 };
        for (const [name, wer, soll] of [
            ["der Arm fällt an den verlassenen Wagen", { j: 4, arm: 0.015, t: 0.015, bau: 0.015, len: 9.6, rest: 8.2, wagen: wagenT }, "Third Bild 4: der Arm fällt auf 0.015 — der Wurf (9.6 m) hält bei 0.015 an einem Bau, Rest des Übergangs 8.2 m, der Wagen Stufe 2 OHNE Gestalt-Maß · Nick -20.1° · Wank 1.2° · 5 Boxen"],
            ["der Arm fällt an den Hang", { j: 5, arm: 0.3, t: 0.3, bau: 1, len: 9.6, rest: 7.9 }, "Third Bild 5: der Arm fällt auf 0.3 — der Wurf (9.6 m) hält bei 0.3 am Gelände (Bau 1), Rest des Übergangs 7.9 m"],
        ]) {
            const v = wechselVerdict({ ...wechsel, abSprung: [10.15, 0.23], abWer: [wer, null] });
            check(`Selbst-Test T4: ‚${name}' → die Linse nennt Bild, Arm und Halter`, v.length === 1 && v[0].includes(soll), v.join(" · ")); // prettier-ignore
        }
        const stumm = abWerText({ ...wechsel, abWer: [{ j: 4, arm: 0.9, t: 1, bau: 1, len: 9.6, rest: 8.2 }, null] });
        check("Selbst-Test T4: der gesunde Wechsel nennt keinen Halter (der Wurf im Soll bleibt stumm)", stumm === "", stumm);
        // DIE REIHE DER ABSTIEGE: die Lage beim Namen, ihr Halter (der verlassene Wagen: der Wurf ohne ihn fällt frei), der Tritt
        // des Leibs, der Deckel, die fehlende Lage und die Reihe, in der kein Arm mehr zum Wagen glitt (die Lage ist nicht gefahren)
        const reiheMit = (i, a) => ({ ...wechsel, abReihe: wechsel.abReihe.map((x, k) => (k === i ? { ...x, ...a } : x)) });
        for (const [name, m, soll] of [
            [
                "die Maus hält das Rig 0,6 rad seitlich, der Arm fällt 10,04 m an den verlassenen Wagen",
                reiheMit(1, { lage: "G0 Maus 0.6", sprung: 10.04, wer: { j: 10, arm: 0.017, t: 0.017, bau: 0.017, frei: 1, len: 9.99, rest: 3.53 } }),
                "die Reihe der Lagen (Third, Soll ≤ 0.5 m je Bild bei ≥ 7.5 m/s): G0 Maus 0.6 (8.9 m/s) 10.04 m Bild 10: der Arm fällt auf 0.017 — der Wurf (9.99 m) hält bei 0.017 am verlassenen Wagen",
            ],
            [
                "der Leib tritt 0,59 m in einem Bild auf die Hülle des verlassenen Wagens, die Kamera folgt starr 0,55 m",
                reiheMit(0, { lage: "G0", sprung: 0.57, wer: { j: 27, arm: 1, t: 1, bau: 1, frei: 1, len: 7.9, rest: 1.7, hoch: 0.55, deckel: 0.59, aufBau: true, leib: 0.59 } }), // prettier-ignore
                "G0 (8.9 m/s) 0.57 m Bild 27: der Arm steht frei (1, Wurf 7.9 m), der Leib tritt 0.59 m in EINEM Bild auf einen Bau — die Kamera geht 0.55 m in der Höhe mit",
            ],
            [
                "der Boden-Deckel springt 0,6 m, der Leib steht still",
                reiheMit(0, { lage: "G0", sprung: 0.61, wer: { j: 12, arm: 1, t: 1, bau: 1, frei: 1, len: 7.9, rest: 0.4, hoch: 0.6, deckel: 0.6, leib: 0.02 } }),
                "G0 (8.9 m/s) 0.61 m Bild 12: der Arm steht frei (1, Wurf 7.9 m), der Boden-Deckel springt 0.6 m",
            ],
            ["eine Lage fährt unter dem Tempo-Band (6,1 m/s)", reiheMit(4, { lage: "R10", v: 6.1 }), "R10 (6.1 m/s) 0.2 m"],
            ["die Reihe fuhr 3 von 5 Lagen", { ...wechsel, abReihe: wechsel.abReihe.slice(0, 3) }, "die Reihe: 3 von 5 Lagen gefahren (vakuös)"],
            ["in keiner Lage glitt der Arm zum verlassenen Wagen", reiheMit(1, { zieht: 0 }), "in keiner Lage stand der verlassene Wagen im Arm (vakuös"],
        ]) {
            const v = wechselVerdict(m);
            check(`Selbst-Test T4: ‚${name}' → die Reihe nennt Lage und Täter`, v.length === 1 && v[0].includes(soll), v.join(" · ")); // prettier-ignore
        }
        // der Ruck je Bild über ungleiche Bildzeiten (16,7 · 33,3 ms): gleichförmig 1,8 m/s quer ist keiner (je Bild roh 0,03), ein Zittern bleibt
        const [glatt, zittert] = [
            ruckJeBild([
                [0, 0],
                [0.03, 16.7],
                [0.09, 50],
            ]),
            ruckJeBild([
                [0, 0],
                [0.03, 16.7],
                [0, 33.4],
            ]),
        ];
        check(
            "Selbst-Test T4: der Ruck je Bild — gleichförmig quer 0, ein Zittern nennt ruck",
            glatt < 1e-3 && !(zittert <= WECHSEL.ruckM),
            `${glatt.toFixed(4)} · ${zittert.toFixed(3)} m`
        );
        // T5 das Tempo der Kamera: die Täter beim Namen
        const gut5 = {
            n: 9,
            quelle: true,
            fov: { 10: 5.4 },
            zeigt: 0,
            schreiber: ["_kamFov"],
            orbit: 69,
            rueck: 1.08,
            fovMax: 10,
            arm: 0.2,
            drift: 9,
            knick: 0.08,
        };
        check(
            "Selbst-Test T5: das gesunde Tempo == 0 Täter",
            tempoVerdict(gut5).length === 0,
            tempoVerdict(gut5).join(" · ")
        );
        const VCk = studioKern("vehicle-core.js", "__vehicleCore");
        for (const [bruch, soll] of [
            // die Mutation am echten Kern: der Wirt reicht den Fahrtvektor ohne Schlupf — die Kamera klebt am Kurs
            [
                kernTempo({
                    ...VCk,
                    chaseKamera: (c, g, s, dt, K, z) => VCk.chaseKamera(c, g, s, dt, K, z && { ...z, vlat: 0 }),
                }),
                "drift",
            ],
            [{ fovMax: 0 }, "fov"],
            [{ arm: 0 }, "arm"],
            [{ quelle: false }, "quelle"],
            [{ fov: { 10: 0 } }, "fov"],
            [{ zeigt: 0.4 }, "zeigt"],
            [{ schreiber: ["_tickBogenZug", "_bogenRelease", "setZoomActive"] }, "schreiber"],
            [{ orbit: 0 }, "orbit"],
            [{ rueck: 0.54 }, "rueck"],
            [{ knick: 0.98 }, "knick"],
            [{ kern: ["chaseGreif"] }, "kern"],
            [{ zoom: false }, "zoom"],
            [{ laut: false }, "laut"],
        ]) {
            const v = tempoVerdict({ ...gut5, ...bruch });
            check(
                `Selbst-Test T5: ${JSON.stringify(bruch)} → die Linse nennt ${soll}`,
                v.length === 1 && v[0].startsWith(soll),
                v.join(" · ")
            );
        }
        // K11 am echten Kern (fahrzeug-medium): der gesunde Kern 0 Täter; je gepflanzter Täter nennt die Linse ihn zuerst → ROT
        check("Selbst-Test K11: der gesunde Kern == 0 Täter", !bodenVerdict(bodenMessung(VCk)).length, bodenVerdict(bodenMessung(VCk)).join(" · "));
        for (const [name, VCm, soll] of [
            [
                "das alte exportDrive (die Hülle trägt kein Rad im Boden)",
                { ...VCk, exportDrive: (P, id) => ((d) => ({ ...d, huelle: { ...d.huelle, radB: 0, kufeL: 0 } }))(VCk.exportDrive(P, id)) },
                "fahrt",
            ],
            ["der Schritt liest e.boden nicht", { ...VCk, fahrKraefte: (z, e, G, dt) => VCk.fahrKraefte(z, e && { ...e, boden: null }, G, dt) }, "fahrt"],
            [
                "der Stand sinkt nicht ein",
                { ...VCk, fahrStand: (z, G, b, dt) => ((s) => (delete z.einsinken, VCk.fahrStand(z, G, b, dt), (z.einsinken = s), z))(z.einsinken) },
                "einsinken",
            ],
            ["die Rinne zählt keine Durchfahrt", { ...VCk, radImBoden: (r, b, w) => VCk.radImBoden(r, b, w, 0) }, "rinne"],
        ]) {
            const v = bodenVerdict(bodenMessung(VCm));
            check(`Selbst-Test K11: ‚${name}' → ROT, die Linse nennt ${soll}`, v[0]?.startsWith(soll), v.join(" · "));
        }
        // Die Stations-Linse.
        const gutS = {
            kern: true,
            labor: { schritte: 180, maxM: 0.0001, bei: 3 },
            klippe: { sprung: 0.2, luft: 40 },
            absteigen: { imFlug: true, hoehe: 2.1, ueberBoden: 0.0, sprung: 0.2 },
            quer: { drift: 1.2 },
            raeder: {
                leaves: 4,
                stehend: 4,
                stehRolle: 0,
                rolle: 12,
                lenk: 0.4,
                lenkHinten: 0,
                tauchBremse: 0.0,
                spaltP75: 0.01,
                spaltMax: 0.05,
            },
            huelleSchub: { weg: 0 },
            huelleHang: { schub: 0.8, eindringen: 0 },
            huelleLiegt: { kipp: 1.6, bild: [-3.15, 0.29], huelle: [-3.15, 0.29], fehl: 0 },
            pflicht: { satz: "bruch", ebene: "bruch", leser: true },
            huelleKonsum: { gleiten: true, kapsel: true, leibWagen: true, leibTier: true },
            hangfuss: { ziel: true, kontakte: 4, unterMax: 0.12, unterN: 2, schubMax: 0.17, weg: 21 },
            spalt: { rand: 32.4, grund: 15, vor: 8, yMin: 18 },
            stossFels: { kontakt: 40, vVor: 6.5, vNach: -1.3, vMinNach: -1.3, ereignisse: 1, ruck: 3, zielWeg: 0 },
            stossWagen: { kontakt: 40, vVor: 6.5, vNach: 2.3, vMinNach: 2.3, ereignisse: 1, ruck: 3, zielWeg: 2.1 },
            stossBaer: { kontakt: 40, vVor: 6.5, vNach: 5.0, vMinNach: 5.0, ereignisse: 1, ruck: 2, zielWeg: 3.2 },
            frei: {
                kisten: { ruheS: 0.8, zittern: 0, boden: 0, fugen: [0] },
                wachZittern: 0,
                flach: { ruheS: 1.1, wach: 0, boden: 0 },
                schwerelos: { boden: 0.1, fugen: [0.1] },
                fass: { kipp: 172 },
                fassOhneStoss: { kipp: 2 },
                fassFall: { boden: "gras", ruheS: 1.483, crr: 0.3, anstiegJ: 0.12 },
                fassFallOhneRoll: { boden: "gras", ruheS: null, crr: 0 },
                luft: { stein: { weite: 11.37, rechnung: 11.402, abwPct: 0.28 }, feder: { weite: 0.504, rechnung: 0.507, abwPct: 0.44 } },
                luftWind: { stein: { weite: 11.6, rechnung: 11.402, abwPct: 1.7 }, feder: { weite: 2.1, rechnung: 0.507, abwPct: 314 } },
                ohneLuft: { stein: { weite: 11.9, rechnung: 11.402, abwPct: 4.4 }, feder: { weite: 11.9, rechnung: 0.507, abwPct: 2247 } },
                windPreis: { lesen: 120, soll: 120, koerper: 20, schritte: 30 },
                windPreisOhneMerken: { lesen: 600, soll: 120, koerper: 20, schritte: 30 },
                ball: { kugel: true, ablenkung: 0.95, rechnung: 1.0, ablenkAbwPct: 5, prallH: 1.3, prallAbwPct: 5.3, zerfallPct: 5.6 },
                ballOhneMagnus: { kugel: true, ablenkung: 0, rechnung: 1.0, ablenkAbwPct: 100, prallH: 1.3, prallAbwPct: 5.3, zerfallPct: 0 },
                ballPrallEins: { kugel: true, ablenkung: 0.95, rechnung: 1.0, ablenkAbwPct: 5, prallH: 0.07, prallAbwPct: 77.9, zerfallPct: 5.6 },
                ballOhneZerfall: { kugel: true, ablenkung: 0.98, rechnung: 1.0, ablenkAbwPct: 2, prallH: 1.3, prallAbwPct: 5.3, zerfallPct: 0 },
                tauch: { saeule: 3.43, holz: { tiefe: 0.215, soll: 0.216, abwPct: 0.35, ueberGrund: 3.21 }, eis: { tiefe: 0.28, soll: 0.275, abwPct: 1.8, ueberGrund: 3.14 }, stein: { tiefe: 3.43, soll: 0.795, abwPct: 331, ueberGrund: 0 } },
                tauchOhneWasser: { saeule: 3.43, holz: { tiefe: 3.423, soll: 0.216, abwPct: 1484.9, ueberGrund: 0.007 }, eis: { tiefe: 3.431, soll: 0.275, abwPct: 1147, ueberGrund: 0 }, stein: { tiefe: 3.43, soll: 0.795, abwPct: 331, ueberGrund: 0 } },
                segel: { rumpf: true, segelA: 8.1, tiefe: 0.143, rudern: 2.11, polar: { 0: -0.22, 45: 1.32, 90: 2.17, 135: 1.49, 180: 1.29 }, sturm: { 45: 3.17, 90: 5.18, 180: 3.3 }, kraeng: { 45: -14.3, 315: 14.3 }, kippGrad: 28.2 },
                segelOhneRumpf: { rumpf: false, segelA: null, tiefe: 0.175, rudern: 0.01, polar: { 0: 0, 45: 0, 90: 0, 135: 0, 180: 0 } },
                strom: { rumpf: true, tiefe: 0.143, drift: [0.75, -0.83], strom: [0.75, -0.83], abwPct: 0.4 },
                stromOhne: { rumpf: true, tiefe: 0.143, drift: [0, 0], strom: [0.75, -0.83], abwPct: 100 },
            },
            spielerWagen: {
                a: {
                    minAbstand: 0,
                    wagenWeg: 0.002,
                    kontakt: 100,
                    vorKontakt: 4.2,
                    nachKontakt: -0.1,
                    paare: 3,
                    prallNach: -0.03,
                },
                b: { minAbstand: 0, spielerDv: 3.2, angestossen: true },
            },
            lockstep: { abw: 0, baerAbw: 0, ruhe: true, gleicherStart: true, gleicheHuelle: true, huelle: [64, 64] },
            reiter: [
                {
                    typ: "fahrzeug_gt",
                    oben: 1.15,
                    dach: 1.2,
                    schenkel: 0.475,
                    sitz: 0.475,
                    ankerL: 0,
                    ankerQ: 0,
                    blickGrad: 0,
                    lehneGrad: 25,
                },
                {
                    typ: "fahrzeug_wagen",
                    oben: 2,
                    dach: null,
                    schenkel: 1.02,
                    sitz: 1.025,
                    ankerL: 0,
                    ankerQ: 0,
                    blickGrad: 1,
                },
            ],
            reiterStand: { abw: 0 },
            schwimmer: { vorher: -0.1, tiefste: -0.15, gleitet: 20, tiefe: 2 },
            lockSchwimmer: { abw: 0, abwY: 0 },
        };
        check("Selbst-Test S0: gesunde Stationen == 0 Täter", stationVerdict(gutS).length === 0);
        jeBruch(" S", stationVerdict, gutS, [
            [
                "Hangfuß: 1,19 m unter den Rädern, 66 Schritte",
                { hangfuss: { ziel: true, kontakte: 1, unterMax: 1.19, unterN: 66, schubMax: 0.1, weg: 21 } },
                "hangfuss-unter",
            ],
            [
                "Hangfuß: die Feuerstelle versetzt den Wagen 1,33 m in EINEM Schritt",
                { hangfuss: { ziel: true, kontakte: 1, unterMax: 0.0, unterN: 0, schubMax: 1.33, weg: 21 } },
                "hangfuss-schub",
            ],
            [
                "Hangfuß: W bewegt ihn 0,00 m",
                { hangfuss: { ziel: true, kontakte: 1, unterMax: 0.0, unterN: 0, schubMax: 0.1, weg: 0 } },
                "hangfuss-steht",
            ],
            [
                "Hangfuß ohne Feuerstelle (vakuös)",
                { hangfuss: { ziel: false, kontakte: 0, unterMax: 0, unterN: 0, schubMax: 0, weg: 21 } },
                "hangfuss vakuös",
            ],
            [
                "Spaltkante: der Wagen steht bei x −904,09 (11,7 → 0,17 m/s, Leben-Schau: 11,44 → 0,19)",
                { spalt: { rand: 32.4, grund: 15, vor: -0.09, yMin: 32.42 } },
                "spalt-wand",
            ],
            ["Spalt ohne Spalt (vakuös)", { spalt: { rand: 32.4, grund: 31, vor: 8, yMin: 18 } }, "spalt vakuös"],
            [
                "Fels: 10,41 → 0,16 m/s in EINEM Frame, kein Rückprall",
                { stossFels: { ...gutS.stossFels, vVor: 10.41, vNach: 0.16, vMinNach: 0.16 } },
                "stoss-fels: kein Rückprall",
            ],
            [
                "geparkter GT: 11,28 → 0,00 m/s, er bewegt sich nicht",
                { stossWagen: { ...gutS.stossWagen, vVor: 11.28, vNach: 0, vMinNach: 0, zielWeg: 0 } },
                "stoss-wagen: der geparkte GT bewegt sich",
            ],
            [
                "Bär: 9,27 → 0,17 m/s, der Bär bewegt sich nicht",
                { stossBaer: { ...gutS.stossBaer, vVor: 9.27, vNach: 0.17, vMinNach: 0.17, zielWeg: 0 } },
                "stoss-baer: der Bär bewegt sich",
            ],
            [
                "Stoß ohne Ereignis (keine Kamera, kein Klang)",
                { stossFels: { ...gutS.stossFels, ereignisse: 0, ruck: 0 } },
                "stoss-fels: kein Stoß-Ereignis",
            ],
            [
                "der Bär gleitet fort und wird je Schritt neu gestoßen",
                {
                    stossBaer: {
                        kontakt: 40,
                        vVor: 7.92,
                        vNach: 3.7,
                        vMinNach: 1.71,
                        ereignisse: 5,
                        ruck: 4,
                        zielWeg: 5.6,
                        ohneAnnaeherung: 6,
                    },
                },
                "stoss-baer: Stoß ohne Annäherung",
            ],
            [
                "der Spieler läuft gegen den GT ohne Folge, der GT schiebt sich in den Spieler (0710-4)",
                {
                    spielerWagen: {
                        a: { minAbstand: 0, wagenWeg: 0, kontakt: 100, vorKontakt: 4.2, nachKontakt: 4.1, paare: 0 },
                        b: { minAbstand: -0.6, spielerDv: 0, angestossen: true },
                    },
                },
                "spieler-wagen",
            ],
            [
                "der Wagen steht je nach Bildrate anders",
                { lockstep: { ...gutS.lockstep, abw: 0.06 } },
                "lockstep:",
            ],
            [
                "der gemischte Lauf fährt den Wagen als Karte: die Hülle der Stationen statt der gezeichneten Gestalt (laub-kante: Wagen 0,08644 m · Bär 0,613841 m)",
                { lockstep: { ...gutS.lockstep, abw: 0.08644, baerAbw: 0.613841, gleicheHuelle: false, huelle: [64, 16] } },
                "lockstep hülle",
            ],
            [
                "der 60-fps-Lauf beginnt am frisch gesetzten Stand, der gemischte einen Schritt später (K70-N1: 1,2 mm nach 200 Schritten)",
                { lockstep: { abw: 0.001239, baerAbw: 0, ruhe: true, gleicherStart: false, startAbw: 0.163 } },
                "lockstep start",
            ],
            [
                "der Wagen kriecht vor der Probe (der Stand kommt nie zur Ruhe)",
                { lockstep: { abw: 0, baerAbw: 0, ruhe: false, gleicherStart: true, startAbw: 0 } },
                "lockstep start",
            ],
            [
                "der Reiter ragt aus dem GT, schwebt über dem Sitz und schaut mit der Maus",
                {
                    reiter: [
                        {
                            ...gutS.reiter[0],
                            oben: 2.175,
                            schenkel: 0.72,
                            ankerL: 0.3,
                            ankerQ: 0.4,
                            blickGrad: 90,
                            lehneGrad: 0,
                        },
                    ],
                },
                "reiter fahrzeug_gt",
            ],
            [
                "die Füße des Reiters hängen unter dem Wagen",
                {
                    reiter: [
                        {
                            ...gutS.reiter[0],
                            lehneGrad: 60,
                            aussen: {
                                unten: 4200,
                                seite: 0,
                                oben: 0,
                                laengs: 0,
                                n: 116000,
                                tief: { unten: 0.18 },
                                wer: { unten: "ankle1" },
                            },
                        },
                    ],
                },
                "reiter fahrzeug_gt",
            ],
            [
                "die Höhe des gestoßenen Schwimmers hängt an der Bildrate",
                { lockSchwimmer: { abw: 0, abwY: 0.31 } },
                "lockstep schwimmer",
            ],
            [
                "der gestoßene Schwimmer sinkt auf den Grund",
                { schwimmer: { vorher: -0.1, tiefste: -1.6, gleitet: 20, tiefe: 2 } },
                "schwimmer:",
            ],
            [
                "der Bär steht je nach Bildrate anders, der Wagen gleich",
                { lockstep: { ...gutS.lockstep, baerAbw: 1.39 } },
                "lockstep:",
            ],
            [
                "5 Kisten ruhen 2,4 s",
                { frei: { ...gutS.frei, kisten: { ...gutS.frei.kisten, ruheS: 2.4 } } },
                "frei-ruhe",
            ],
            ["die Kisten schlafen nie ein", { frei: { ...gutS.frei, kisten: { ...gutS.frei.kisten, ruheS: null } } }, "frei-ruhe"],
            // der Stand vor same.physik.reaktion#2 (GTX 1050, die Mess-Wiese): das liegende Brett 25 × 25 × 5 cm wippte auf EINEM
            // tiefen Punkt (Tempo 0,16 m/s, 18,6 mm im Boden), zwei Scheiben aufeinander schliefen nie
            ["das Brett wippt, die Scheiben schlafen nie (der Stand 2a18878b)", { frei: { ...gutS.frei, flach: { ruheS: null, wach: 3, boden: -0.0186 } } }, "frei-flach: 3 von 3"],
            ["das Brett liegt 18,6 mm im Boden", { frei: { ...gutS.frei, flach: { ruheS: 0.6, wach: 0, boden: -0.0186 } } }, "frei-flach: das Brett liegt -18.6 mm"],
            ["die Probe des flachen Körpers fehlt", { frei: { ...gutS.frei, flach: undefined } }, "frei-flach"],
            ["die Wagen-Kollision aus: das Fass steht", { frei: { ...gutS.frei, fass: { kipp: 2 } } }, "frei-fass"],
            // same.physik.koerper#1 an main 9f24b5b8: das Fass schaukelte auf dem Sechzehneck seines Rands, die Bremse des
            // Fahr-Gesetzes hielt es auf jedem Grund gleich — im Gras 3,1 s nach der Landung
            [
                "das Fass ruht im Gras 3,1 s (main)",
                { frei: { ...gutS.frei, fassFall: { boden: "gras", ruheS: 3.1, crr: null } } },
                "frei-fass-ruhe",
            ],
            // same.physik.flug#1 an main 9f24b5b8: der Löser kannte keine Luft — die Feder flog wie der Stein (Station 2 260 %)
            [
                "der Löser ohne Luft (main)",
                { frei: { ...gutS.frei, luft: gutS.frei.ohneLuft, luftWind: gutS.frei.ohneLuft } },
                "frei-luft",
            ],
            [
                "die Luft ohne Wind",
                { frei: { ...gutS.frei, luftWind: gutS.frei.luft } },
                "frei-luft-wind",
            ],
            // der Wind je Körper je Schritt (main 7e73426e): 200 fallende Kisten 1,84 ms je Schritt gegen 0,46 ohne Luft
            [
                "jeder Körper fragt den Wind je Schritt (main)",
                { frei: { ...gutS.frei, windPreis: gutS.frei.windPreisOhneMerken } },
                "frei-luft-preis",
            ],
            [
                "ohne das Merken fragt er nicht öfter",
                { frei: { ...gutS.frei, windPreisOhneMerken: gutS.frei.windPreis } },
                "frei-mutante: ohne das Merken",
            ],
            // same.physik.flug#2 an main 7e73426e: der Ball eine Kiste ohne Magnus-Kraft, EINE Stoßzahl 0,2 für jedes Paar
            [
                "der Ball ist eine Kiste ohne Magnus-Kraft (main)",
                { frei: { ...gutS.frei, ball: { ...gutS.frei.ballOhneMagnus, kugel: false } } },
                "frei-drall",
            ],
            [
                "EINE Stoßzahl 0,2 für jedes Paar (main)",
                { frei: { ...gutS.frei, ball: gutS.frei.ballPrallEins } },
                "frei-prall",
            ],
            [
                "ohne Magnus lenkt er nicht anders",
                { frei: { ...gutS.frei, ballOhneMagnus: gutS.frei.ball } },
                "frei-mutante: ohne Magnus",
            ],
            [
                "mit EINER Stoßzahl prallt er nicht anders",
                { frei: { ...gutS.frei, ballPrallEins: gutS.frei.ball } },
                "frei-mutante: mit EINER Stoßzahl",
            ],
            // der Drall ohne Zerfall (vor dem Schnitt): er dreht nach dem Scheitel wie beim Schuss
            [
                "der Drall zerfällt nicht",
                { frei: { ...gutS.frei, ball: gutS.frei.ballOhneZerfall } },
                "frei-drall-zerfall",
            ],
            [
                "ohne Zerfall fällt der Drall doch",
                { frei: { ...gutS.frei, ballOhneZerfall: gutS.frei.ball } },
                "frei-mutante: ohne Zerfall",
            ],
            // der Löser ohne Wasser (main b3740dd5): Holz und Eis sinken auf den Grund des Sees
            [
                "Holz und Eis sinken auf den Grund",
                { frei: { ...gutS.frei, tauch: gutS.frei.tauchOhneWasser } },
                "frei-tauchen",
            ],
            ["kein See in der Welt", { frei: { ...gutS.frei, tauch: { fehlt: "kein See in der Welt" } } }, "frei-tauchen"],
            [
                "der Stein schwimmt",
                { frei: { ...gutS.frei, tauch: { ...gutS.frei.tauch, stein: { ...gutS.frei.tauch.stein, ueberGrund: 3 } } } },
                "frei-sinken",
            ],
            [
                "ohne Wasser schwimmt das Holz doch",
                { frei: { ...gutS.frei, tauchOhneWasser: gutS.frei.tauch } },
                "frei-mutante: ohne Wasser",
            ],
            // der Rumpf auf Reifen (main b3740dd5): das Boot gleitet mit der Kufe, vmax 0,01 m/s — es rudert nicht, es segelt nicht
            ["das Boot gleitet auf Reifen", { frei: { ...gutS.frei, segel: gutS.frei.segelOhneRumpf } }, "segel-rudern"],
            ["das Boot fährt gegen den Wind", { frei: { ...gutS.frei, segel: { ...gutS.frei.segel, polar: { ...gutS.frei.segel.polar, 0: 1.0 } } } }, "segel-polar"],
            ["vor dem Wind am schnellsten", { frei: { ...gutS.frei, segel: { ...gutS.frei.segel, polar: { ...gutS.frei.segel.polar, 180: 2.5 } } } }, "segel-polar"],
            ["auf Reifen rudert das Boot doch", { frei: { ...gutS.frei, segelOhneRumpf: gutS.frei.segel } }, "segel-mutante: auf Reifen"],
            // main b3740dd5: die Wank-Feder liest die Querlast der Reifen — auf dem Wasser ohne Seitenkraft steht das Boot aufrecht
            // WIP 14: die Rumpfgeschwindigkeit als Deckel — im starken Wind fährt jeder Kurs 3,32 m/s
            ["der Deckel plättet die Polare", { frei: { ...gutS.frei, segel: { ...gutS.frei.segel, sturm: { 45: 3.32, 90: 3.32, 180: 3.32 } } } }, "segel-sturm"],
            ["das Boot krängt nicht", { frei: { ...gutS.frei, segel: { ...gutS.frei.segel, kraeng: { 45: 0, 315: 0 } } } }, "segel-kraengung"],
            ["das Boot krängt nach Luv auf beiden Bugen", { frei: { ...gutS.frei, segel: { ...gutS.frei.segel, kraeng: { 45: 14.3, 315: 14.3 } } } }, "segel-kraengung"],
            // main b3740dd5: der Fahr-Schritt des Wagens liest keine Strömung — das Boot liegt im Fluss fest
            ["das Boot liegt im Fluss fest", { frei: { ...gutS.frei, strom: gutS.frei.stromOhne } }, "strom-boot"],
            ["ohne Strömung treibt das Boot doch", { frei: { ...gutS.frei, stromOhne: gutS.frei.strom } }, "strom-mutante"],
            // der wandernde Fuss an 55a540d7~1: das stehende Fass im Gras gewann +18 J in 8 s und schlief nie
            [
                "das stehende Fass gewinnt Energie",
                { frei: { ...gutS.frei, fassFall: { ...gutS.frei.fassFall, anstiegJ: 18 } } },
                "frei-energie",
            ],
            [
                "ohne Rollwiderstand ruht das Fass so früh",
                { frei: { ...gutS.frei, fassFallOhneRoll: { ...gutS.frei.fassFall } } },
                "frei-mutante: ohne Roll",
            ],
            [
                "ohne Schwere ruhen die Kisten am Boden",
                { frei: { ...gutS.frei, schwerelos: gutS.frei.kisten } },
                "frei-mutante",
            ],
            [
                "Stoß aus dem Stand (vakuös)",
                { stossBaer: { kontakt: -1, vVor: 0, vNach: 0, vMinNach: 0, ereignisse: 0, ruck: 0, zielWeg: 0 } },
                "stoss-baer vakuös",
            ],
            ["kein Fahr-Schritt im Kern", { kern: false }, "kern"],
            ["Welt weicht 0,4 m vom Labor ab", { labor: { schritte: 180, maxM: 0.4, bei: 50 } }, "labor≠welt"],
            ["7,95 m Höhen-Sprung in einem Schritt (F-D6)", { klippe: { sprung: 7.95, luft: 40 } }, "klippe-sprung"],
            [
                "im Flug abgestiegen: der Wagen hängt 2,4 m in der Luft",
                { absteigen: { imFlug: true, hoehe: 2.4, ueberBoden: 2.4, sprung: 0 } },
                "absteigen-luft",
            ],
            [
                "im Flug abgestiegen: der Wagen springt 2,4 m auf den Boden (Teleport)",
                { absteigen: { imFlug: true, hoehe: 2.4, ueberBoden: 0, sprung: 2.4 } },
                "absteigen-sprung",
            ],
            [
                "am Boden abgestiegen (vakuös)",
                { absteigen: { imFlug: false, hoehe: 0.1, ueberBoden: 0, sprung: 0 } },
                "absteigen nicht im Flug",
            ],
            ["Querhang ohne Abtrieb: 0,00 m (F-D7)", { quer: { drift: 0.0 } }, "querhang"],
            [
                "die starre Instanz: kein Rad-Leaf (F-D8)",
                { raeder: { leaves: 0, rolle: 0, lenk: 0, lenkHinten: 0, tauchBremse: 0.0, spaltP75: 0.01 } },
                "raeder starr",
            ],
            [
                "Vorderräder 0,09 m im Boden beim Bremsen (F-D8)",
                { raeder: { ...gutS.raeder, tauchBremse: 0.09 } },
                "raeder tauchen",
            ],
            ["die Räder lenken nicht (F-D8)", { raeder: { ...gutS.raeder, lenk: 0 } }, "raeder lenken nicht"],
            [
                "der Bremssattel rollt mit dem Rad",
                { raeder: { ...gutS.raeder, stehRolle: 3.1 } },
                "raeder Sattel rollt",
            ],
            ["kein Sattel an der Nabe", { raeder: { ...gutS.raeder, stehend: 0 } }, "raeder ohne Sattel"],
            ["ein Bär schiebt den stehenden Wagen 0,5 m", { huelleSchub: { weg: 0.5 } }, "huelle-schub"],
            [
                "ein Kasten schiebt die Hülle 0,5 m in den Hang",
                { huelleHang: { schub: 0.8, eindringen: 0.5 } },
                "huelle-hang Schub",
            ],
            ["der Kasten schiebt nicht (vakuös)", { huelleHang: { schub: 0, eindringen: 0 } }, "huelle-hang vakuös"],
            [
                "der liegende Wagen trägt die Hülle des stehenden (form#2 vor dem Schnitt)",
                { huelleLiegt: { kipp: 1.6, bild: [-3.15, 0.29], huelle: [-0.63, 0.63], fehl: 2.52 } },
                "huelle-liegt: stamm/koerper-bewegung.js",
            ],
            ["der Wagen liegt nicht (vakuös)", { huelleLiegt: { kipp: 0, bild: [0, 0], huelle: [0, 0], fehl: 0 } }, "huelle-liegt vakuös"],
            [
                "ein alter Kern: fahrSatz und rittEbene still null",
                { pflicht: { satz: "null", ebene: "null" } },
                "pflicht still",
            ],
            [
                "der Fahr-Satz liest den Kern vorbei am Pflicht-Leser",
                { pflicht: { satz: "bruch", ebene: "bruch", leser: false } },
                "pflicht-leser",
            ],
            [
                "die Hülle gleitet in einer eigenen Schleife",
                { huelleKonsum: { kapsel: true, leibWagen: true, leibTier: true } },
                "huelle-konsum gleiten",
            ],
        ]);
        {
            // F — DIE FAHR-BAHN: jedes Urteil nennt seinen eingeschmuggelten Täter
            const gutP = {
                da: true,
                neigung: 8,
                steig: 5,
                wank: 6,
                waende: 0,
                blocker: 0,
                blockerNamen: [],
                eingestiegen: true,
                vor: 9,
                zurueck: 4,
                ausgestiegen: true,
            };
            const gutS = {
                da: true,
                ziel: "glutbrunnen",
                stoss: true,
                versuche: [{ seite: "mit A", freiFrame: 40, weg: 3, vMinKmh: -15 }],
            };
            const gutT = {
                element: true,
                proben: 10,
                unsichtbar: 0,
                falsch: 0,
                maxKmh: 40,
                nachAbsteigenSichtbar: false,
            };
            const gutH = {
                zeilen: ["Fahren: E einsteigen/aussteigen · W Gas · Shift Handbremse"],
                handbremseWirkt: true,
            };
            check(
                "Selbst-Test F0: gute Fahr-Bahn == 0 Täter",
                !bahnPlatzVerdict(gutP).length &&
                    !bahnStossVerdict(gutS).length &&
                    !bahnTachoVerdict(gutT).length &&
                    !bahnTastenVerdict(gutH).length &&
                    !bahnWandVerdict({ da: true, urteil: "wagen" }).length
            );
            for (const [name, taeter, re] of [
                [
                    "F1 Fels (Schau 2 #6: 38° steil, 40° gewankt)",
                    bahnPlatzVerdict({
                        ...gutP,
                        neigung: 41,
                        steig: 38,
                        wank: -17,
                        waende: 3,
                        vor: 0.08,
                        zurueck: 0.2,
                    }),
                    /Neigung 41°.*3 Wände.*W 2 s 0\.08.*S 2,5 s 0\.20/,
                ],
                [
                    "F1 16° (über der Platz-Grenze)",
                    bahnPlatzVerdict({ ...gutP, neigung: 16.4, steig: 13, wank: 11 }),
                    /Neigung 16°/,
                ],
                [
                    "F1 Tanne in der Hülle",
                    bahnPlatzVerdict({ ...gutP, blocker: 2, blockerNamen: ["baum_tanne"] }),
                    /Blocker im Band \(baum_tanne\)/,
                ],
                [
                    "F1 E betritt das Tor (P2 welt_portal)",
                    bahnPlatzVerdict({ ...gutP, eingestiegen: false, statt: "Portal betreten" }),
                    /E steigt nicht ein \(Portal betreten\)/,
                ],
                ["F1 rückwärts 0,1 m (Auge 06)", bahnPlatzVerdict({ ...gutP, zurueck: 0.1 }), /S 2,5 s 0\.10 m/],
                [
                    "F3 Natur-Wand ohne Wagen",
                    bahnWandVerdict({ da: true, art: "baum_tanne", l: 1.5, urteil: false }),
                    /steht im Wagen \(Urteil false\)/,
                ],
                [
                    "F3 der Wagen als Grundriss (Prüfung K12/1: ein Haus räumte die Natur aus nahen Wagen)",
                    bahnWandVerdict({ da: true, art: "baum_tanne", l: 1.5, urteil: "wagen", grundriss: "wagen" }),
                    /der Wagen ist ein Grundriss \(_imGrundriss → wagen\)/,
                ],
                [
                    "F4 Befreiung −0,9 km/h",
                    bahnStossVerdict({
                        ...gutS,
                        versuche: [{ seite: "mit A", freiFrame: -1, weg: 0.25, vMinKmh: -0.9 }],
                    }),
                    /glutbrunnen mit A: nach 2 s 0\.25 m/,
                ],
                ["F4 kein Stoß", bahnStossVerdict({ ...gutS, stoss: false }), /kein Stoß am glutbrunnen/],
                ["F5 kein Tacho", bahnTachoVerdict({ element: false }), /kein Tacho/],
                [
                    "F5 falsche Zahl",
                    bahnTachoVerdict({ ...gutT, falsch: 3, beispiel: "zeigt 12, Fahrt 40 km/h" }),
                    /3\/10 Proben ≠/,
                ],
                [
                    "F5 nach dem Absteigen",
                    bahnTachoVerdict({ ...gutT, nachAbsteigenSichtbar: true }),
                    /nach dem Absteigen/,
                ],
                [
                    "F7 ohne Fahr-Tasten",
                    bahnTastenVerdict({ zeilen: ["Tasten: WASD laufen · 1–9 Hotbar"], handbremseWirkt: true }),
                    /E \(einsteigen\) fehlt.*Shift \(Handbremse\) fehlt/,
                ],
                [
                    "F7 Shift wirkungslos",
                    bahnTastenVerdict({
                        ...gutH,
                        handbremseWirkt: false,
                        handbremseDetail: "Shift im Fahr-Schritt 0/30",
                    }),
                    /Shift kommt im Fahr-Schritt nicht/,
                ],
            ])
                check(
                    `Selbst-Test ${name} → beim Namen`,
                    taeter.length > 0 && re.test(taeter.join(" · ")),
                    taeter.join(" · ")
                );
            {
                // DER KERN mit dem alten Rückwärts-Antrieb (0,4 × aEngine) fällt in FK; die Stimme mit falschem Motor-Ton in FK2
                studioKern("vehicle-core.js", "__vehicleCore");
                require(path.join(root, "samen-core.js")); // der Samen-Baum vor jedem Kern (Welle SAMEN)
                require(path.join(root, "klang-core.js"));
                const VCs = globalThis.__vehicleCore;
                const KCs = globalThis.__klangCore;
                const alt = VCs.FAHR.schritt.rueckAntrieb;
                VCs.FAHR.schritt.rueckAntrieb = 0.4;
                const kAlt = bahnKernVerdict(bahnKernRueck(VCs));
                VCs.FAHR.schritt.rueckAntrieb = alt;
                check(
                    "Selbst-Test FK: der Kern mit dem alten Rückwärts-Antrieb (0,4) → beim Namen",
                    kAlt.some((t) => /^gt S/.test(t)),
                    kAlt.slice(0, 2).join(" · ")
                );
                const mischung = KCs.fahrtMischung;
                KCs.fahrtMischung = (l) => ({ ...mischung(l), upm: 800, motorHz: 53.3 });
                const sAlt = bahnKernStimme(KCs, VCs);
                KCs.fahrtMischung = mischung;
                check(
                    "Selbst-Test FK2: eine starre Drehzahl (Leerlauf bei vmax) → beim Namen",
                    sAlt.some((t) => /vmax 800 U\/min ≠ Nenn/.test(t)),
                    sAlt.slice(0, 2).join(" · ")
                );
                // K9 (wie bis dahin gate:vehicle-drive B-e): quer 90°, Aufdrehen 3,4 g·μ, Schwimmwinkel 70° — jeder beim Namen
                const v9 = [
                    { achse: 2.1, lenk: 1.45, schwimm: 6 },
                    { achse: 90, lenk: 3.4, schwimm: 70 },
                ].map(gefuehlVerdict);
                check(
                    "Selbst-Test K9: quer, Aufdrehen, Schwimmen → beim Namen",
                    v9.join("|") === "|achse 90,lenk 3.4,schwimm 70",
                    v9.join("|")
                );
                // K8: der Kern verstimmt; Kosten, keine Achse
                const R8 = VCs.FAHR.reifen;
                const alt8 = [R8.spitzeGrad, R8.C, R8.taktHz];
                Object.assign(R8, { spitzeGrad: 12, C: 1.1, taktHz: 60 });
                const k8 = alsSelbsttest(() => reifenVerdict(reifenMessung(VCs))).join(" · ");
                [R8.spitzeGrad, R8.C, R8.taktHz] = alt8;
                const p8 = [[], [{ spitze: 8, abfall: 1 }]].map((achsen) =>
                    alsSelbsttest(() => reifenVerdict({ achsen, hz: 240, kostenUs: 180, eichMs: 0.2, kostenEich: 900 }))
                );
                // in der Welt (die Lagen des W-Selbsttests): grün bleibt grün, ein konstantes μ (Gras = Weg, die Zeile wirkt nicht) ROT
                const w8 = {
                    ...kg,
                    zeile: kg.sturm,
                    weg: lg(0, 0, 12),
                    wegNass: lg(1, 1, 18),
                    labor: { maxM: 0, hz: 240 },
                };
                const W8 = [{}, { weg: kg.trocken, wegNass: kg.sturm, zeile: kg.trocken }].map((o) =>
                    reifenWeltVerdict({ ...w8, ...o })
                );
                check(
                    "Selbst-Test K8: Spitze 12°, C 1,1, Takt 60 Hz, 180 µs, keine Achse; in der Welt ein konstantes μ → beim Namen",
                    /^spitze gt vorn 12° · abfall gt vorn 0 %.* · takt 60 Hz$/.test(k8) &&
                        String(p8[0]) === "reifen ohne Achse" && /^kosten 900 Eichungen je 1000 Schritte .*180 µs/.test(String(p8[1])) && reifenVerdict({ achsen: [{ spitze: 8, abfall: 1 }], hz: 240 }).length === 1 &&
                        W8.join() === ",boden 1,zeile 1",
                    `${k8.slice(0, 40)} … ${k8.slice(-10)} · ${p8.join(" · ")} · ${W8}`
                );
            }
        }
        {
            // WN: ein guter Lauf ohne Täter, jeder Bruch beim Namen
            const g = {
                lang: 2380,
                wegAnteil: 1,
                ende: true,
                weg: 2380,
                steck: [],
                anteil: 0.85,
                boden: { wiese: 0.1, wald: 0.6, dorf: 0.3 },
            };
            const aus = [
                {},
                { steck: [704] },
                { anteil: 0.6 },
                { lang: 1850 },
                { wegAnteil: 0.3 },
                { ende: false },
                { boden: { wald: 1 } },
            ].map((an) => wegenetzVerdict({ ...g, ...an }));
            check(
                "Selbst-Test WN: die Fahrt auf dem Wegenetz nennt jeden Bruch",
                aus.map((v) => v.length).join("") === "0111111",
                aus.join(" | ")
            );
        }
        {
            // VK: ein gesunder Lauf ohne Täter, jeder Bruch beim Namen
            const g = {
                soll: 20,
                wagen: 20,
                ohnePlatz: 0,
                ohneFahrer: 0,
                ohneNacht: 0,
                wenden: 4,
                enden: 4,
                stufen: [],
                fest: [],
                beruehrt: { leib: 0, wagen: 0, bau: 0 },
                knapp: [0.6],
                massZwilling: [],
                ausscheren: [-0.12, 3, "kompakt_fwd", 900, 820, 440, 0.671, -12.5],
                ausscherenRand: 0.1,
                ohneSchluessel: 0,
                ohneOrte: [],
                ankunft: { d: 0.14, K: 0.71, wagen: 3 },
                stoss: { wagen: 0, bau: 0, leib: 0 },
                querMax: 0.35,
                msJeSchritt: 0.82,
                arbeit: { folge: 12000, paare: 30000, kreise: 400, kreis: 900 },
                sek: 600,
                amSteuer: [20, 0],
                trasse: [9e4, 0, []],
                weg60: [210, 4, 10],
                leibHalt: [4, 2, "7:55:3", 821, 466, "geht"],
                sitz: [4800, 0],
                ziele: { erreicht: 160, ohne: [], laengsteS: 120 },
                fahrbahn: { geh: 9e4, auf: 1500, anteil: 0.017 },
                stufe: { nah: 99 },
                netz: { verboten: ["k0 0>3 kein Bogen", "k0 2>1 kein Bogen"], ausNetz: 0, irrweg: 0 },
                wurf: [0, null],
                graph: { kreise: [] },
                bildRuck: { max: [0.107, 9, 658, 4, 7.6], n: 14172 },
                ohr: { stimmen: [2, 4], nah: 1800, stumm: 0, leer: 0, ms95: 0.3 },
            };
            const brueche = [
                // stadt-voll 10 Uhr ohne die Regel des Warte-Graphen: 8 hinter 17, 17 hinter 8, 235 s ab Bild 21900
                [{ graph: { kreise: [["8>17", 235, 21900, 35940, "8-wagen > 17-wagen"]] } }, /Warte-Kreis \["8>17",235/],
                // der Kreis ohne Lösung → ROT beim Ort (tages-gesetz 2, im Spiel `--mutante-kreis`: der Rang still): Bug an Bug im Bogen
                // der Sackgasse vor der Wende 746/573, je Wagen Mitte, Gier, Tempo, der vor ihm [Lücke, quer, Nr.], Orte, Weg der Linie
                [{ graph: { kreise: [["8>9", 570, 1800, 35940, "8-wagen(747/555) > 9-wagen(748/548)", [[8, 747.2, 555.3, 178, 0, [1.61, 1.89, 9], "enge@779/514", "37/177.8", "strecke"], [9, 748, 547.9, -38, 0, [2.36, 1.55, 8], "wende@746/573,enge@779/514,kreuzung@836/438", "0/351.1", "strecke"]]]] } }, /Warte-Kreis \["8>9",570,1800,35940,"8-wagen\(747\/555\) > 9-wagen\(748\/548\)",\[\[8,747.2,555.3,178/], // prettier-ignore
                [{ graph: undefined }, /Warte-Kreis ungezählt/],
                // der Zweig w27-ort-pose-voll am 11.11.: jeder Sim-Schritt warf im gewickelten `_verkehrSchritt`
                [{ wurf: [36000, "Cannot read properties of undefined (reading 'call')"] }, /der Takt warf 36000× .*reading 'call'/],
                [{ wurf: undefined }, /der Takt warf ungezählt/],
                [{ wenden: 3 }, /Wenden 3/],
                [{ stufen: [{ x: 1 }] }, /Stufen/],
                [{ wagen: 7, ohnePlatz: 13 }, /Wagen 7 von 20 \(Soll ≥ 20; ohne Platz 13/], // die Radeon 05.11.: die Stadt des Worts
                [{ soll: 18, wagen: 18 }, /Wagen 18 von 18 \(Soll ≥ 20/],
                [{ ohneNacht: 2 }, /ohne Nachtfahrer 2/],
                [{ amSteuer: [7, 8, [1, "steht"]] }, /am Steuer \[7,8,\[1,"steht"\]\] von 20/],
                [{ trasse: [9e4, 3, [[1, 905, 300]]] }, /Trasse \[90000,3,\[\[1,905/],
                [{ weg60: [0, 17, 1, 1, "spieler"] }, /je Minute \[0,17,1,1,"spieler"\]/], // die Radeon 06.11.: der Spieler in der Kreuzung
                [{ leibHalt: [61, 4, "7:55:3", 821, 466, "steht"] }, /vor EINEM Leib \[61,4,"7:55:3",821,466,"steht"\]/], // eine Minute hinter einem Stehenden
                [{ sitz: [0, 0] }, /nicht im Sitz \[0,0\]/],
                [{ sitz: [500, 120, [1, 4, 1.94, 1.44]] }, /nicht im Sitz \[500,120,\[1,4,1.94,1.44/], // auf dem Dach (23 Uhr)
                [{ ziele: { erreicht: 150, ohne: [], laengsteS: 410, wer: 4 } }, /Fahrt 410 s > 300 s \(Wagen 4/],
                [{ fest: [{ nr: 4 }] }, /steckt/],
                [{ beruehrt: { leib: 3, wagen: 0 } }, /Bewohner 3/],
                // die Radeon 10 Uhr: drei stehende Wagen 0,22 m ineinander; main an der Begegnung der Wende 908/289 0,08 m
                [{ knapp: [-0.22, "1|2", 0, 828, 441], beruehrt: { leib: 0, wagen: 40 } }, /\[-0.22,"1\|2",0,828,441\], ineinander 40/], // prettier-ignore
                [{ knapp: [0.08, "12|16"] }, /Wagen an Wagen \[0.08/],
                // fahrzeug-gattungen 2: der wartende Kompakt (Wagen 4) trug das Mittel der Stationen (1,92 m), sein Bug ragt 2,02 m vor
                [{ massZwilling: [[4, "kompakt_fwd", 1.92, 2.02, 0.905, 0.905]] }, /Maß-Zwilling \[\[4,"kompakt_fwd",1.92,2.02/],
                [{ massZwilling: undefined }, /Maß-Zwilling ungemessen/],
                // fahrzeug-gattungen 2: der Transporter im Umfahren um den Spieler, 14,5° schräg zu seiner Linie, das Band als Tangente
                [{ ausscheren: [0.176, 8, "transporter", 33356, 840, 438, 0.615, -14.5] }, /Ausscheren über dem Band \[0.176,8,"transporter"/],
                [{ ausscheren: null }, /Ausscheren über dem Band ungemessen/],
                [{ ankunft: { d: 1.1, K: 0.71, wagen: 3 } }, /Ankunft sieht die Hülle des Wagens nicht/],
                [{ ankunft: { d: null, K: 0.71 } }, /Ankunft sieht die Hülle des Wagens nicht/],
                [
                    { ohneSchluessel: 1, ohneOrte: [[14, 9, "enge", 735, 558]] },
                    /ohne Schlüssel im Ort 1× \[\[14,9,"enge"/,
                ],
                [{ stoss: { wagen: 0, bau: 5 } }, /Stoß/],
                [{ querMax: 2.3 }, /Spur/],
                // die Mutante der Arbeit (`--mutante-arbeit`): jede Zelle der Belegung trägt die Stadt, jeder prüft jeden je Zelle
                [{ arbeit: { folge: 12000, paare: 12000 * 180, kreise: 400, kreis: 900 } }, /Arbeit 180.00 geprüfte Wagen je Blick \(Soll ≤ 5\)/],
                [{ arbeit: { folge: 100, paare: 250, kreise: 10, kreis: 500 } }, /Warte-Graph 50.00 Schritte je Suche/],
                [{ arbeit: undefined }, /Arbeit ungezählt/],
                [{ msJeSchritt: 1.8, zeit: true }, /Sim-Takt 1.8 ms/], // nur das Band-Gerät urteilt die Wanduhr
                [{ stufe: { nah: 3 } }, /kein Wagen im 3D-Raum \(3/],
                [{ stufe: { nah: 99, ohneBild: 7 } }, /ohne Bild mit gezeichnetem Fahrer 7/],
                [{ stufe: { nah: 99, veraltet: 2 } }, /veralteter Stufe 2/],
                [{ stufe: { nah: 99, ohneFahrer: 5 } }, /Wagen im Bild ohne gezeichneten Fahrer 5/],
                [{ beruehrt: { leib: 0, wagen: 0, bau: 3 } }, /Wagen im Bau 3/],
                [{ stoss: { wagen: 0, bau: 0, leib: 1 } }, /Stoß/],
                [
                    { netz: { verboten: ["k0 0>1 laterne@842,435"], ausNetz: 0, irrweg: 0 } },
                    /verbotene Abbieger k0 0>1 laterne/,
                ],
                [{ netz: { verboten: [], ausNetz: 2, irrweg: 0 } }, /außer dem Netz in seiner Richtung 2/],
                [
                    { netz: { verboten: ["k0 0>3 kein Bogen", "k0 1>2 stufe@835,433"], ausNetz: 0, irrweg: 0 } },
                    /verbotene Abbieger k0 1>2 stufe@835,433$/,
                ],
                [{ netz: { verboten: [], ausNetz: 0, irrweg: 4 } }, /Irrweg 4/],
                // die Mutanten von w28-verkehr-bild (`--mutante-sprung --mutante-ohr`, 10 Uhr 60 s): das Bild zeigt die Sim-Lage, das Ohr hört den Verkehr nicht
                [{ bildRuck: { max: [0.478, 16, 2413, 4, 8.2], n: 14171 } }, /das Bild springt 0.478 m/],
                [{ bildRuck: undefined }, /das Bild ungezählt/],
                [{ ohr: { stimmen: [0, 0], nah: 1800, stumm: 1800, leer: 0, ms95: 0.1 } }, /im Ohr: stumm 1800 von 1800/],
                [{ ohr: { stimmen: [2, 7], nah: 1800, stumm: 0, leer: 0, ms95: 0.3 } }, /Stimmen \[2,7\]/],
                [{ ohr: undefined }, /das Ohr ungezählt/],
                // heil-verkehr-ohr: der Platz ohne Stimme (am main 0cff336f, 10 Uhr: Wagen 12 mit 8 m/s stumm, vier Plätze ohne Stimme)
                [{ ohr: { stimmen: [0, 4], nah: 17899, stumm: 0, leer: 37, leerWer: [7864, [5, 0.12], [9, 0.2]], ms95: 0.25 } }, /Platz im Ohr ohne Stimme: 37 Bilder \(zuerst Bild 7864: Wagen 5 \|vlong\| 0\.12 m\/s · Wagen 9/],
                [{ ohr: { stimmen: [2, 4], nah: 1800, stumm: 0, ms95: 0.3 } }, /Platz im Ohr ohne Stimme ungezählt/],
                [{ ohr: { stimmen: [2, 4], nah: 1800, stumm: 0, leer: 0, ms95: 0.9 }, zeit: true }, /Fahrt-Stimme p95 0.9 ms/],
                [{ ohr: { stimmen: [2, 4], nah: 1800, stumm: 0, leer: 0, ms95: 0.9, msMittel: 0.5, raster: true }, zeit: true }, /Fahrt-Stimme im Mittel 0.5 ms/],
            ].filter(([an, soll]) => !((v) => v.length === 1 && soll.test(v[0]))(verkehrVerdict({ ...g, ...an })));
            // ALT ROT, NEU GRÜN an EINEM Täter (w4-verkehr-c2 am Merge 826271b3, 10 Uhr, 10 min): an der einzigen Kreuzung der
            // Metropole standen zwei Laternen 6,6 und 6,8 m von der Mitte im Bogen jedes Abbiegers — das Gesetz verbot 7 von 12,
            // in die Strecke der Wende w10 führte keiner, 10 von 20 Wagen pendelten ohne Ziel zwischen zwei Wenden (12 Ankünfte,
            // Fahrt 752 s), Wagen in Wagen 15× vor der einen Wende — alle beim Namen; neu GRÜN
            const verbotenAlt = ["k0 0>1 laterne@842,435", "k0 0>3 laterne@842,435", "k0 1>2 laterne@831,442", "k0 1>3 laterne@842,435", "k0 2>1 laterne@831,442", "k0 2>3 laterne@831,442", "k0 3>0 laterne@842,435"]; // prettier-ignore
            const alt = verkehrVerdict({ ...g, netz: { verboten: verbotenAlt, ausNetz: 0, irrweg: 0 }, ziele: { erreicht: 12, ohne: [0, 1, 3, 5, 6, 7, 10, 12, 13, 14], laengsteS: 752, wer: 0 }, beruehrt: { leib: 0, wagen: 15, bau: 0 }, knapp: [-0.4] }); // prettier-ignore
            const altRot =
                alt.length === 4 &&
                /verbotene Abbieger k0 0>1 laterne/.test(alt[0]) &&
                /ohne Ziel erreicht: Wagen 0, 1, 3/.test(alt[1]) &&
                /Fahrt 752 s/.test(alt[2]) &&
                /ineinander 15/.test(alt[3]);
            check(
                "Selbst-Test VK: der Verkehr nennt jeden Bruch beim Namen (alt ROT an Laterne, Ziel, Fahrt und Wagen, neu GRÜN)",
                !verkehrVerdict(g).length && !brueche.length && altRot,
                JSON.stringify(brueche) + (altRot ? "" : " alt: " + alt.join(" · "))
            );
            // VK-V: gleich GRÜN; main (11.11., 10 Uhr nach 300 Bildern Vorlauf) trennt sich in Bild 307, ungezählt und zu kurz ROT
            const vg = { stunde: 10, bilder: [1200, 1200], erst: -1, einAnkunft: false, ankunftOrt: false };
            const vgBrueche = [
                [{ erst: 307 }, /10 Uhr hängt an der Vorgeschichte der Seite: sie trennt sich in Bild 307 von ihrem Zwilling/],
                [{ bilder: [600, 1200] }, /ungezählt/],
                // Bau-Rezept 20.11.: der Fahrer am Werk stieg vor seiner Ankunft ein (Wagen 20 in Bild 0 um 1,5 cm getrennt)
                [{ einAnkunft: "Fahrer #4263651351 in Wagen 0 (faehrt)" }, /wer noch ankommt, steigt ein: Fahrer #4263651351/],
                [{ einAnkunft: null }, /wer noch ankommt, steigt ein: keine Probe/],
                // 30.11. an 9551b2fb: der Ankommende trug Ziel und Weg von vor dem Sprung (patrizierhaus #3783414130, Bild 28 der Ankunft)
                [{ ankunftOrt: "1341 von 1349: patrizierhaus#3783414130 ziel 844.73/454.48" }, /trägt einen Ort von vor dem Sprung: 1341 von 1349: patrizierhaus#3783414130/], // prettier-ignore
                [{ ankunftOrt: null }, /trägt einen Ort von vor dem Sprung: keine Probe/],
            ].filter(([an, soll]) => !((v) => v.length === 1 && soll.test(v[0]))(vorgeschichteVerdict({ ...vg, ...an })));
            check(
                "Selbst-Test VK-V: die Stunde ohne Vorgeschichte nennt das erste Bild, das sich trennt (ungezählt ROT)",
                !vorgeschichteVerdict(vg).length && !vgBrueche.length && vorgeschichteVerdict(undefined).length === 1,
                JSON.stringify(vgBrueche)
            );
        }
        {
            // RM — DIE RÜCKMELDUNG: gute Maße == 0 Täter; je gekappte Kopplung genau ihr Kanal (Stimme · Feder · Rumble)
            const g = { klingt: 1, still: true, wankMm: 0.2, stoesse: 40, antwortMm: 9.6, stark: 0, summen: 0.54 };
            const v = (an) => {
                const t = rueckVerdict({
                    glatt: { ...g, ...an },
                    drift: { ...g, wankMm: 9, stark: 1, ...an },
                    hang: { ...g, ...an },
                });
                return [t.motor, t.feder, t.rumble].map((l) => +!!l.length).join("");
            };
            const faelle = [
                [{}, "000"],
                [{ still: false }, "100"],
                [{ antwortMm: 0.2 }, "010"],
                [{ wankMm: 2 }, "010"],
                [{ stark: 0 }, "001"],
                [{ summen: 0.01 }, "001"],
            ];
            const ist = faelle.map(([an]) => v(an));
            check(
                "Selbst-Test RM: je gekappte Kopplung genau ihr Kanal",
                faelle.every((f, i) => ist[i] === f[1]),
                ist.join(" · ")
            );
        }
        selbsttestEnde(
            errs,
            "die Fahr-Linse nennt Teleport, Weg, Luft, Gier, Halt, Tempo, Sprung und Querhang beim Namen."
        );
        process.exit(0);
    }

    console.log("=== K — DER EINE FAHR-SCHRITT (Q13 · F-D6 F-D7): der Kern selbst (Node) ===");
    studioKern("vehicle-core.js", "__vehicleCore");
    const kern = kernProbe(globalThis.__vehicleCore);
    for (const [name, ok, detail] of kern) check(name, ok, detail);
    console.log("REIFEN " + JSON.stringify(kern.reifen));
    if (schalter("--kern")) process.exit(errs.length ? 1 : 0); // Station K allein

    await server.lausche(PORT);
    // `--rueckmeldung` und `--wegenetz` zeichnen auf der Karte (die GPU-Stationen fahrzeug.K5 und fahrzeug.K2: die Welt kommt je
    // Bild, wie im Spiel; welt-boot nennt den Adapter, `[linse-gpu]`) — bis w4-proben-heil fuhr das Wegenetz den Null-Renderer, und die
    // Wand GPU der Punkte-Maschine wies jede Fahrt ab („keine Linse nennt eine Karte“, 98ef98bb bis 73bdf938 GTX)
    const rm = schalter("--rueckmeldung");
    const karte = rm || schalter("--wegenetz");
    const browser = await starteBrowser({
        art: karte ? "linse" : "null",
        frist: 1800000,
        zusatz: ["--autoplay-policy=no-user-gesture-required"],
    });
    const page = await browser.newPage();
    if (!karte) await nullRenderer(page);
    if (schalter("--wegenetz")) await page.evaluateOnNewDocument(() => (window.__anazhAutoSettlement = true)); // die Orte erwachen
    await server.zeige(page, 30000);
    // der Messort der Mess-Wiese (spec/profiband/haushalt.json `messorte`, S1 W1f) — derselbe Leser wie gate:vehicle-drive B-e
    const messort = require("./lib/band-urteil.cjs").ladeSpec("wiese").ort.spieler;
    // die Orte des Wassers aus der Welt (L10: der See, `__wasserOrte`)
    await page.evaluate(require("./lib/wasser-linse.cjs").WASSER_INSTALL);
    await page.evaluate(
        `window.__tempoSpion = ${tempoSpion}; window.__taktHz = ${taktHz}; window.__ruckJeBild = ${ruckJeBild};`
    );
    // ein Teil allein: die Rückmeldung (RM), das Körper-Gesetz (K1) oder die Wetter-Kette (W)
    const nur = [
        [rm, probeLeben, { nurRueck: true, rueck: RUECK }, (o) => rueckBericht(o.rueck || o)],
        [
            schalter("--koerper"),
            probeKoerper,
            {},
            (o) => {
                console.log("=== K1 — DAS EINE KÖRPER-GESETZ (physik.K1) ===");
                koerperBericht(o);
                console.log(`KOERPER ${JSON.stringify(o)}`);
            },
        ],
        [
            schalter("--wegenetz"),
            probeLeben,
            { wegenetz: { ...WEGENETZ, mutante: schalter("--mutante") } },
            (o) => {
                const v = o.wegenetz ? wegenetzVerdict(o.wegenetz) : [o.err];
                check(
                    "WN (fahrzeug.K2) die Fahrt auf dem Wegenetz" +
                        (schalter("--mutante") ? " — MUTANTE: die Weg-Erkennung aus" : ""),
                    !v.length,
                    v.join(" · ")
                );
                console.log(`WEGENETZ ${JSON.stringify(o.wegenetz)}`);
            },
        ],
        [
            schalter("--verkehr"),
            probeLeben,
            // `--taeter` (pflicht.C#1): um 10 Uhr 130 s (zwei volle Minuten), Wagen 0 ohne Fahrer, Wagen 1 neben der Trasse, Wagen 2
            // in Wagen 3, der erste gemessene Fahrer auf dem Dach, und keiner umfährt den stehenden Spieler in der Kreuzung — jeder
            // beim Namen (der letzte als Kopf der Reihe der kürzesten Minute, `spieler`)
            { verkehr: { ...VERKEHR, mutanteArbeit: schalter("--mutante-arbeit"), mutanteSprung: schalter("--mutante-sprung"), mutanteOhr: schalter("--mutante-ohr"), mutanteKreis: schalter("--mutante-kreis"), zustandWer: schalter("--zustand"), ...(STUNDE != null && { stunden: [STUNDE] }), ...(SEK != null && { sek: SEK }), ...(schalter("--platz") && { stand: "platz" }), ...(TAETER && { stunden: [10], sek: 130, taeter: 1, zwillingS: 0 }) } }, // prettier-ignore
            (o) => {
                const vg = o.verkehr && o.verkehr.vorgeschichte;
                if (!TAETER) check("VK-V (mensch.K2) die Stunde ohne Vorgeschichte: dieselbe Saat, dasselbe Bild", !vorgeschichteVerdict(vg).length, vorgeschichteVerdict(vg).join(" · ") || JSON.stringify(vg)); // prettier-ignore
                for (const m of Object.values(o.verkehr || {})) delete m.abdruck;
                for (const h of TAETER ? [10] : STUNDE != null ? [STUNDE] : VERKEHR.stunden) {
                    const m = o.verkehr && o.verkehr[h];
                    const v = (m ? verkehrVerdict(m) : [o.err]).join(" · ");
                    check(`VK (Leiter mensch.netz.verkehr) der Verkehr der Stadt um ${h} Uhr${TAETER ? " — TÄTER" : ""}`, TAETER ? [/am Steuer \[19,\d+,\[0,/, /Trasse \[\d+,[1-9]\d*,\[\[1,/, /Wagen an Wagen \[-[\d.]+,"2\|3"/, /nicht im Sitz \[\d+,1,\[/, /je Minute \[\d+,\d+,2,\d,"spieler"\]/].every((x) => x.test(v)) : !v, v); // prettier-ignore
                }
                console.log(`VERKEHR ${JSON.stringify(o.verkehr)}`);
            },
        ],
        [
            schalter("--wechsel"), // T4 allein (`--reihe n`: die Suche über n Lagen des Abstiegs)
            probeLeben,
            { wechsel: { reihe: wechselReihe(zahlNach("--reihe")) } },
            (o) => {
                if (o.err) check("Probe ohne Ausnahme", false, o.err.split("\n")[0]);
                wechselBericht(o.wechsel);
            },
        ],
        [
            schalter("--kette"),
            probeLeben,
            { nurKette: true, kette: KETTE },
            (o) => {
                const v = ketteBericht(o.kette, o.err);
                console.log(`KETTE ${JSON.stringify({ tiefe: v.tiefe, roh: o.kette })}`);
            },
        ],
    ].find(([an]) => an);
    if (nur) {
        const o = await page.evaluate(nur[1], { messort, ...nur[2] });
        await browser.close();
        server.close();
        nur[3](o);
        process.exit(errs.length ? 1 : 0);
    }

    // F — die Fahr-Bahn im eigenen Boot nach dem Leben
    const bahnLauf = async () => {
        const page2 = await browser.newPage();
        await nullRenderer(page2);
        await server.zeige(page2, 30000);
        return page2.evaluate(probeBahn, BAHN);
    };
    const out = await page.evaluate(probeLeben, {
        messort,
        dorf: require("./lib/welt-orte.cjs").messort("dorf"),
        randM: STATION.randM,
        flugM: STATION.flugM,
        kette: KETTE,
        rueck: RUECK,
        abReihe: WECHSEL.reihe,
    });
    await page.close();
    const bahn = await bahnLauf();
    await browser.close();
    server.close();

    console.log("=== T — DER RITT-TAKT (Q1 · F-D1 F-D2 F-D10), echter Frame (_gameLoopTick) ===");
    if (out.err) check("Probe ohne Ausnahme", false, out.err.split("\n")[0]);
    const zeile = (m) =>
        m?.gestartet
            ? `teleport ${m.teleport}/${m.frames} · sim ${m.simWeg.toFixed(2)} m · fahrt ${m.fahrWeg.toFixed(2)} m · luft ${m.luft}/${m.schritte} · gier ohne Schritt ${m.gierGrad.toFixed(1)}° (gesamt ${m.gierGesamt.toFixed(1)}°) · v ${m.v.toFixed(1)} m/s`
            : "nicht gestartet";
    const vGt = taktVerdict(out.gt);
    check(
        "T1 GT geradeaus (W, wechselnde Frame-Zeiten): kein Teleport, Sim-Weg = Fahr-Weg, Reiter sitzt, keine Gier ohne Sim-Schritt",
        vGt.length === 0,
        `${zeile(out.gt)}${taeter(vGt, ", ")}`
    );
    const lt = out.luftTaeter;
    check(
        "T0 die echte Vertikale sieht ihre Täter: Reiter 0,3 m über dem Sitz und geerdeter Wagen 0,3 m über dem Boden zählen als Luft",
        !!lt && lt.sitz > 0 && lt.wagen > 0,
        lt
            ? `Reiter über dem Sitz → luft ${lt.sitz} · Wagen über dem Boden → luft ${lt.wagen} (je 10 Frames)`
            : "keine Probe"
    );
    const vHang = haltVerdict(out.gtHang);
    check(
        "T2 GT am Hang ohne Taste: kein Teleport, er hält (Haltebremse bis zum Reibkreis), keine Gier",
        !!out.hang && vHang.length === 0,
        out.hang
            ? `Hang ${(out.hang.g * 100).toFixed(0)} % · ${zeile(out.gtHang)}${taeter(vHang, ", ")}`
            : "kein Hang gefunden"
    );
    // Das Pferd geht Schritt (≈ 1,3 m/s): 2 m Weg in 180 Frames sind Fahrt; seine Gier folgt der Fahrt (kein Maß).
    const vRoss = taktVerdict({ ...out.ross, gierGrad: undefined }, 2);
    check(
        "T3 Pferd (richtungs-folgender Ritt): kein Teleport, Sim-Weg = Fahr-Weg, Reiter sitzt",
        vRoss.length === 0,
        `${zeile(out.ross)}${taeter(vRoss, ", ")}`
    );
    wechselBericht(out.wechsel);
    const v6 = weltzeitVerdict(out.weltzeit);
    const w6 = out.weltzeit || {};
    check(
        "T6 die Fahrt ist eine Funktion der Welt-Zeit: nach N Sim-Schritten derselbe Weg und dasselbe Tempo über der Karte, vor der Karte und im doppelten Bildtakt — beide gepflanzten Täter sichtbar",
        v6.length === 0,
        `${w6.n} Schritte · Karte ${JSON.stringify(w6.karte)} · ohne ${JSON.stringify(w6.ohneKarte)} · Takt 2 ${JSON.stringify(w6.takt2)} · Täter Bild ${JSON.stringify(w6.taeterBild)} · Täter Karte ${JSON.stringify(w6.taeterKarte)}${taeter(v6)}`
    );
    const v5 = tempoVerdict(out.tempo && Object.assign(out.tempo, kernTempo(globalThis.__vehicleCore)));
    check(
        "T5 die Kamera atmet das Tempo (Kern und Ritt): FOV und Arm mit v, Azimut im Drift, camera.fov = Ruhe + Tempo, EIN Schreiber, Maus-Orbit zurück in 1–1,25 s",
        v5.length === 0,
        `${JSON.stringify(out.tempo)}${taeter(v5)}`
    );
    ketteBericht(out.kette);
    console.log("=== S — DIE STATIONEN IN DER WELT (Q13 · F-D6 F-D7), echter Sim-Schritt ===");
    const S = out.stationen || {};
    const vS = stationVerdict(S);
    const hat = (t) => vS.some((x) => x.startsWith(t));
    const frei = (...t) => !["kern", ...t].some(hat); // kein Täter dieser Zeilen und der Kern trägt
    check(
        "S1 Welt == Labor: der Welt-Ritt fährt die Spur des Labor-Aufrufs (VC.fahrSchritt), W und W + A",
        frei("labor"),
        S.labor
            ? `${S.labor.schritte} Schritte · ${S.labor.weg.toFixed(1)} m · größte Abweichung ${S.labor.maxM.toExponential(1)} m (Höhe ${S.labor.maxY.toExponential(1)} m) · Kontakt-Schritte ${S.labor.kontakte}`
            : vS.join(" · ")
    );
    check(
        "S2 Klippe: kein Höhen-Sprung > 0,5 m je Sim-Schritt, der Wagen fliegt",
        frei("klippe"),
        S.klippe
            ? `Bahn-Wache ${S.klippe.wache} · Fall ${S.klippe.fall.toFixed(1)} m bei (${S.klippeOrt.x}, ${S.klippeOrt.z}) · größter Sprung ${S.klippe.sprung.toFixed(2)} m · Luft ${S.klippe.luft}/${S.klippe.schritte} · danach ${S.klippe.ueberGrund.toFixed(2)} m über dem Grund`
            : vS.join(" · ")
    );
    check(
        "S4 Absteigen im Flug: der Wagen fällt ballistisch auf seinen Boden und steht dort (nie in der Luft, kein Sprung)",
        frei("absteigen"),
        S.absteigen
            ? `Bahn-Wache ${S.absteigen.wache} · abgestiegen ${S.absteigen.hoehe.toFixed(2)} m über dem Boden (im Flug ${S.absteigen.imFlug}) · nach 240 Frames ${S.absteigen.ueberBoden.toFixed(3)} m über der Ebene seiner Räder · größter Sprung ${S.absteigen.sprung.toFixed(2)} m · ${S.absteigen.diag || ""}`
            : vS.join(" · ")
    );
    check(
        "S3 Querhang: Fahrt längs der Höhenlinie ohne Lenkung driftet quer talwärts (der Quer-Hangabtrieb wirkt)",
        frei("querhang"),
        S.quer
            ? `${S.querOrt.grad.toFixed(1)}° bei (${S.querOrt.x.toFixed(0)}, ${S.querOrt.z.toFixed(0)}) · ${S.quer.weg.toFixed(1)} m gefahren · Quer-Abdrift talwärts ${S.quer.drift.toFixed(3)} m · Bahn-Wache ${S.quer.wache}`
            : vS.join(" · ")
    );
    console.log("=== R — DIE RÄDER IN DER INSTANZ (Q13 · F-D8), echter Sim-Schritt ===");
    const R = S.raeder;
    check(
        "R1 die Räder rollen und lenken: Rad-Leaves je Ecke, Rolle relativ zum Aufbau > 1 rad, vorn Einschlag > 0,1 rad, hinten 0; der Sattel hängt an der Nabe (rollt nie)",
        frei("raeder starr", "raeder rollen", "raeder lenken", "raeder keine", "raeder ohne Sattel", "raeder Sattel"),
        R
            ? `${R.leaves} drehende + ${R.stehend} stehende Rad-Leaves · Rolle ${R.rolle.toFixed(2)} rad · Einschlag vorn ${R.lenk.toFixed(3)} / hinten ${R.lenkHinten.toFixed(3)} rad · Sattel-Rolle ${R.stehRolle.toFixed(3)} rad`
            : "keine Probe"
    );
    check(
        "R2 die Räder stehen auf dem Boden: beim Bremsen taucht kein Vorderrad ein (≤ 0,03 m), Rad-Spalt p75 ≤ 0,03 m",
        frei("raeder tauchen", "raeder Spalt", "raeder keine"),
        R
            ? `Eintauchen beim Bremsen ${R.tauchBremse.toFixed(3)} m · Rad-Spalt p75 ${R.spaltP75.toFixed(3)} m (max ${R.spaltMax.toFixed(3)}; das Rad gegen den gezeichneten Boden misst gate:koerper-stand K8)`
            : "keine Probe"
    );
    check(
        "P4 ein alter Kern ohne fahrGesetz/fahrEbene bricht im Spiel laut (KERN-PFLICHT), nie still der richtungs-folgende Ritt",
        frei("pflicht"),
        S.pflicht ? `_fahrSatz → ${S.pflicht.satz} · _rittEbene → ${S.pflicht.ebene}` : "keine Probe"
    );
    console.log("=== H — DIE HÜLLE ALS KÖRPER (Q5 · F-D4 F-L5), echter Sim-Schritt ===");
    check(
        "H5/H6 Konsum: Kapsel und Hülle gleiten über `_wandGleiten`, Wagen und Tier lösen gegen `_kreaturLeib` (Zähl-Spion)",
        !hat("huelle-konsum"),
        JSON.stringify(S.huelleKonsum || null)
    );
    check(
        "H3 ein Bär steht 0,5 m im Bug des stehenden Wagens: der Wagen bleibt stehen (ein Wesen schiebt keinen Wagen)",
        frei("huelle-schub"),
        S.huelleSchub ? `Weg des Wagens in 60 Frames ${S.huelleSchub.weg.toFixed(3)} m` : "keine Probe"
    );
    check(
        "H4 ein Kasten schiebt die Hülle zur Gelände-Wand: sie dringt nie ins Gelände (die echte Methode, synthetische Welt)",
        frei("huelle-hang"),
        S.huelleHang
            ? `Schub des Kastens ${S.huelleHang.schub.toFixed(2)} m · Eindringen in die Wand ${S.huelleHang.eindringen.toFixed(3)} m`
            : "keine Probe"
    );
    check(
        "H4b der GT liegt auf der Flanke: die Quer-Weite seiner Hülle ist die seiner gezeichneten Ecken (Boden und Dach, form#2)",
        frei("huelle-liegt"),
        S.huelleLiegt
            ? `Kipp ${S.huelleLiegt.kipp.toFixed(2)} rad · Hülle quer ${S.huelleLiegt.huelle.map((v) => v.toFixed(2)).join("…")} m · gezeichnet ${S.huelleLiegt.bild.map((v) => v.toFixed(2)).join("…")} m · Abstand ${S.huelleLiegt.fehl.toFixed(3)} m (Soll ≤ ${STATION.liegtM})${taeter(vS.filter((x) => x.startsWith("huelle-liegt")))}`
            : vS.join(" · ")
    );
    console.log("=== L — DIE ORTE DER LEBEN-SCHAU (Auftrag 0710-2), echter Sim-Schritt ===");
    const L1 = S.hangfuss;
    check(
        "L1 Hangfuß (die Feuerstelle am Hangfuß des Dorf-Messorts, vom Hang mit 9,3 m/s, ihre Box): nach JEDER Kontakt-Antwort steht der Wagen auf dem Gesetz (≤ 0,2 m unter der Ebene seiner Räder, ≤ 3 Schritte), der Schub je Schritt ≤ 0,2 m über die eigene Fahrt, er fährt weiter",
        frei("hangfuss"),
        L1
            ? `unter dem Gesetz höchstens ${L1.unterMax.toFixed(3)} m (${L1.unterN} Schritte > 0,05 m, die Ebene um das Einsinken ${(L1.sinkMax || 0).toFixed(3)} m) · größter Schub ${L1.schubMax.toFixed(3)} m · ${L1.kontakte} Kontakt-Schritte · ${L1.weg.toFixed(1)} m gefahren`
            : "keine Probe"
    );
    const L2 = S.spalt;
    check(
        "L2 Spaltkante (die nächste Kante am Schicht-Ort des Gesetzes, 11,4 m/s über sie): der Wagen fährt über die Kante und FÄLLT (keine unsichtbare Wand)",
        frei("spalt"),
        L2
            ? `Kante ${L2.randX}/${L2.randZ} in (${L2.achse.join(", ")}) · Rand ${L2.rand.toFixed(1)} m, Grund ${L2.grund.toFixed(1)} m · ${L2.vor.toFixed(2)} m über die Kante · tiefste Höhe ${L2.yMin.toFixed(2)} m · größter Schub ${L2.schubMax.toFixed(3)} m · ${L2.weg.toFixed(1)} m gefahren`
            : "keine Probe"
    );
    const z2 = (v) => (Number.isFinite(v) ? v.toFixed(2) : "–");
    const sz = (m) =>
        m
            ? `Fahrt ${z2(m.vVor)} → ${z2(m.vNach)} m/s (kleinste danach ${z2(m.vMinNach)}) · Gegner ${z2(m.zielWeg)} m · ${m.ereignisse} Stoß-Ereignisse · Kamera-Ruck ${z2(m.ruck)} · ohne Annäherung ${m.ohneAnnaeherung}${
                  m.ohneAnnaeherung && m.ohneWer
                      ? ` (${Object.entries(m.ohneWer)
                            .map(([w, k]) => `${w} ×${k}`)
                            .join(", ")})`
                      : ""
              }${m.erster ? ` · erster Kontakt: ${m.erster.mit}, ${m.erster.winkel}° zur Richtung des Ziels, ${m.erster.abstand} m davor (${m.erster.quer} m quer), Quer-Fahrt ${m.erster.vQuer} m/s` : ""}${m.gasseTiere ? ` · Tiere in der Gasse: ${m.gasseTiere} (${m.gasseArten.join(", ")})` : ""}`
            : "keine Probe";
    check(
        "L3 Stoß am Fels (der Baum der Schau: 10,41 → 0,16 m/s): der Wagen prallt zurück (≤ −0,3 m/s), Kamera und Klang hören den Stoß",
        frei("stoss-fels"),
        sz(S.stossFels)
    );
    check(
        "L4 Stoß an den geparkten GT (Schau: 11,28 → 0,00): er bekommt seinen Impuls und rutscht (≥ 0,3 m), der stoßende behält Fahrt (≥ 20 %)",
        frei("stoss-wagen"),
        sz(S.stossWagen)
    );
    check(
        "L5 Stoß an den Bären (Schau: 9,27 → 0,17): der Bär bekommt seinen Impuls (≥ 0,5 m), der schwerere Wagen behält Fahrt (≥ 50 %)",
        frei("stoss-baer"),
        sz(S.stossBaer)
    );
    check(
        "K3#1 (physik.K3) DER FREIE KÖRPER: 5 Kisten fallen und ruhen (≤ 2 s, Zittern ≤ 1 cm), ein Wagen wirft ein Fass um (> 45°), der flache Körper schläft ein (≤ 2 s) und liegt auf dem Boden",
        frei("frei"),
        JSON.stringify(S.frei || null)
    );
    const swz = S.spielerWagen || {};
    check(
        "L6 Spieler und Wagen (0710-4): der laufende Spieler prallt am gebremsten GT ab (der Wagen hält), ein rutschender GT stößt den stehenden Spieler — Impuls nach Masse, keine Durchdringung",
        frei("spieler-wagen", "wagen-spieler"),
        (swz.a && swz.b
            ? `Spieler → GT: Fahrt in den Wagen ${swz.a.vorKontakt.toFixed(2)} → ${swz.a.nachKontakt.toFixed(2)} m/s, Wagen ${swz.a.wagenWeg.toFixed(3)} m gerutscht, tiefste Berührung ${swz.a.minAbstand.toFixed(3)} m, Schub des Wagens in ${swz.a.schub} Schritten, ${swz.a.paare} Stöße (Rest der Fahrt in den Wagen danach höchstens ${Number.isFinite(swz.a.prallNach) ? (swz.a.prallNach * 100).toFixed(0) : "–"} %), Fuß bis ${Number.isFinite(swz.a.aufstieg) ? swz.a.aufstieg.toFixed(2) : "–"} m über dem Boden · GT → Spieler: Spieler ${swz.b.spielerDv.toFixed(2)} m/s, tiefste Berührung ${swz.b.minAbstand.toFixed(3)} m`
            : "keine Probe") +
            (hat("spieler-wagen") || hat("wagen-spieler")
                ? ` — ${vS.filter((x) => x.startsWith("spieler-wagen") || x.startsWith("wagen-spieler")).join(" · ")}`
                : "")
    );
    check(
        "L8 Lockstep (0710-5): der Wagen steht nach 200 Sim-Schritten gegen einen Bären bei 60 fps und gemischten Frames an derselben Stelle, ein gestoßener Schwimmer nach 20 (auch in der Höhe)",
        frei("lockstep"),
        (S.lockSchwimmer ? `Schwimmer ${S.lockSchwimmer.abw} m / Höhe ${S.lockSchwimmer.abwY} m · ` : "") +
            (S.lockstep
                ? `Start ${S.lockstep.startAbw} nach ${S.lockstep.ruheBilder} Bildern${S.lockstep.ruhe ? "" : ` (unruhig: ${(S.lockstep.unruhe || []).join(" / ")})`} · Hülle ${(S.lockstep.huelle || []).join(" / ")} Richtungen · Abweichung Wagen ${S.lockstep.abw} m · Bär ${S.lockstep.baerAbw} m${S.lockstep.erst ? ` · zuerst Schritt ${S.lockstep.erst.schritt}: ${S.lockstep.erst.groesse} ${S.lockstep.erst.d}` : ""}`
                : "keine Probe")
    );
    const reiterZeile = (q) =>
        q.fehler || q.sitz === null
            ? `${q.typ} ${q.fehler || "ohne Sitz"}`
            : `${q.typ.replace("fahrzeug_", "")}: Kopf ${q.dach === null ? "offen" : (q.oben - q.dach).toFixed(2)} · Schenkel ${(q.schenkel - q.sitz).toFixed(2)} · Anker ${Math.hypot(q.ankerL, q.ankerQ).toFixed(2)} · Blick ${q.blickGrad.toFixed(0)}° · Lehne ${q.lehneGrad}°${q.glas?.n ? ` · durch die Tür ${((100 * q.glas.aussen) / q.glas.n).toFixed(1)} %` : ""}${
                  q.aussen?.n
                      ? ` · außen ${
                            ["unten", "seite", "oben", "laengs"]
                                .filter((k) => q.aussen[k])
                                .map(
                                    (k) =>
                                        `${k} ${((100 * q.aussen[k]) / q.aussen.n).toFixed(1)} % (${q.aussen.tief[k]} m ${q.aussen.wer[k]})`
                                )
                                .join(", ") || "0"
                        }`
                      : ""
              }`;
    check(
        "L9 der Reiter im Wagen (0710-4 Klasse 4): je Wagen-Art die Oberkante ≤ Dachlinie, die Oberschenkel auf dem Polster, das Hüftgelenk über dem Sitz-Anker, der Leib schaut längs der Fahrt (die Maus quer); abgestiegen steht er wie vorher",
        frei("reiter"),
        (S.reiter || []).map(reiterZeile).join(" · ") +
            (S.reiterStand ? ` · abgestiegen: Wurzel ${S.reiterStand.abw} m, Gier ${S.reiterStand.gier}` : "") +
            (hat("reiter") ? ` — ${vS.filter((x) => x.startsWith("reiter")).join(" · ")}` : "")
    );
    const swm = S.schwimmer || {};
    check(
        "L10 der gestoßene Schwimmer (0710-5): ein Fuchs in tiefem Wasser gleitet nach einem Stoß an seiner Schwimm-Linie, nicht auf dem Grund",
        frei("schwimmer"),
        swm.fehler
            ? swm.fehler
            : `Wasser ${swm.tiefe} m tief · vor dem Stoß ${swm.vorher} m, beim Gleiten tiefstens ${swm.tiefste} m gegen die Linie (${swm.gleitet} Frames gleitend)`
    );
    {
        // ════ F — DIE FAHR-BAHN ════
        console.log("=== F — DIE FAHR-BAHN (K12): Platz an jedem Tor, rückwärts, Befreiung, Tacho, Tasten ===");
        const fkRows = bahnKernRueck(globalThis.__vehicleCore);
        const fk = bahnKernVerdict(fkRows);
        const fkGt = fkRows.filter((z) => z.rezept === "gt");
        check(
            `FK rückwärts aus dem Stand: jedes Rezept fährt S (und S + Gegenlenkung) 2,5 s eben, 10° und 15° bergauf ≥ ${BAHN.rueckM} m (${fkRows.length} Läufe)`,
            fk.length === 0,
            `GT ${fkGt.map((z) => `${z.art} ${z.grad}° ${z.weg.toFixed(2)} m`).join(" · ")}${fk.length ? " — Täter: " + fk.slice(0, 6).join(" · ") : ""}`
        );
        require(path.join(root, "samen-core.js"));
        require(path.join(root, "klang-core.js"));
        const fk2 = bahnKernStimme(globalThis.__klangCore, globalThis.__vehicleCore);
        check(
            "FK2 die Drehzahl aus dem Fahr-Gesetz (klang fahrtAntrieb): Stand = Leerlauf, Vollgas bei vmax = Nenn im letzten Gang, steigt in jedem Gang, Motor-Ton = U/min/60 · Zylinder/2, Teillast nie im kleineren Gang",
            fk2.length === 0,
            fk2.length
                ? "Täter: " + fk2.slice(0, 6).join(" · ")
                : `${Object.keys(globalThis.__vehicleCore.PRESETS).length} Rezepte`
        );
        const bz = (m) =>
            !m || !m.da
                ? m?.grund || "—"
                : `${m.tor ? m.tor + " " : ""}bei (${m.x}, ${m.z})${m.weiter != null ? ` ${m.weiter} m vom Wunsch-Ort` : ""} · Neigung ${m.neigung.toFixed(1)}° · Wände ${m.waende} · Blocker ${m.blocker} · W 2 s ${m.vor != null ? m.vor.toFixed(2) : "—"} m · S 2,5 s ${m.zurueck != null ? m.zurueck.toFixed(2) : "—"} m`;
        const fv = bahnPlatzVerdict(bahn.vorschau);
        check(
            "F2 die Vorschau des Spiels am Garage-Tor steht auf fahrbarem Grund (≤ 15°, ohne Berührung) und fährt an (E · W 2 s · S 2,5 s ≥ 3 m · E)",
            fv.length === 0,
            bz(bahn.vorschau) + taeter(fv)
        );
        const torTaeter = [];
        for (const m of bahn.tore || []) for (const t of bahnPlatzVerdict(m)) torTaeter.push(`${m.tor || "?"}: ${t}`);
        const toreDa = (bahn.tore || []).filter((m) => m.da).length;
        const neigMax = Math.max(0, ...(bahn.tore || []).filter((m) => m.da).map((m) => m.neigung));
        check(
            `F1 an jedem Tor mit Vorschau (${bahn.toreSoll}) steht der GT der Welt nach 1 s Welt auf fahrbarem Grund (≤ 15°, ohne Berührung), E steigt ein und aus`,
            bahn.toreSoll > 0 && toreDa >= bahn.toreSoll && torTaeter.length === 0,
            `${toreDa}/${bahn.toreSoll} Tore · Neigung höchstens ${neigMax.toFixed(1)}° · weiter als der Wunsch-Ort höchstens ${Math.max(0, ...(bahn.tore || []).filter((m) => m.da).map((m) => m.weiter || 0)).toFixed(0)} m${torTaeter.length ? " — Täter: " + torTaeter.slice(0, 6).join(" · ") : ""}`
        );
        const wv = bahnWandVerdict(bahn.wand);
        check(
            "F3 die Natur-Wand kennt den Wagen: eine Tanne 1,5 m vor dem Ursprung eines stehenden GT fällt („wagen“), der Wagen ist kein Grundriss",
            wv.length === 0,
            bahn.wand?.da
                ? `Urteil ${bahn.wand.urteil} · Grundriss ${bahn.wand.grundriss}${wv.length ? " — " + wv.join(" · ") : ""}`
                : wv.join(" · ")
        );
        const sp = bahnPlatzVerdict(bahn.schmuggelPlatz);
        const sw = bahnWandVerdict(bahn.schmuggelWand);
        check(
            "F-SCHMUGGEL die Vorschau ohne Platz-Gesetz und die Natur-Wand ohne die Wagen → ROT beim Namen",
            !!bahn.schmuggelPlatz && bahn.schmuggelPlatz.gesetzStub && sp.length > 0 && sw.length > 0,
            `ohne Platz-Gesetz: ${bz(bahn.schmuggelPlatz)} — ${sp.join(" · ") || "GRÜN (vakuös)"} · ohne Wagen: ${sw.join(" · ") || "GRÜN (vakuös)"}`
        );
        const sz = (m) =>
            m?.da
                ? `Stoß ${m.stoss ? "ja" : "nein"} · ${m.versuche.map((v) => `${v.seite} frei nach ${v.freiFrame >= 0 ? (v.freiFrame / 60).toFixed(2) + " s" : "—"} (${v.weg.toFixed(2)} m in 2 s)`).join(" · ")}`
                : m?.grund || "—";
        for (const [name, m] of [
            ["am Glutbrunnen der Schau", bahn.stossGlut],
            ["am Kiefern-Stamm", bahn.stossStamm],
        ]) {
            const v = bahnStossVerdict(m);
            check(
                `F4 der Stoß ${name}: S + Gegenlenkung bringt den GT ≥ ${BAHN.freiM} m frei in ≤ 2 s`,
                v.length === 0,
                sz(m) + taeter(v)
            );
        }
        const [tacho, hilfe] = [(out.rueck || {}).tacho, (out.rueck || {}).hilfe || {}];
        const tv = bahnTachoVerdict(tacho);
        check(
            "F5 im Sattel zeigt #fahr-tacho |vlong| × vehicle:FAHR.kmh (die Zahl der Probefahrt), nach dem Absteigen ist er fort",
            tv.length === 0,
            `${tacho && tacho.proben} Proben · max ${tacho && tacho.maxKmh} km/h${taeter(tv)}`
        );
        const hv = bahnTastenVerdict(hilfe);
        const fz = (hilfe.zeilen || []).find((z) => /^Fahren/.test(z)) || "—";
        check(
            "F7 „hilfe“ nennt E (einsteigen) und Shift (Handbremse), Shift kommt in Fahrt als Handbremse im Fahr-Schritt an",
            hv.length === 0,
            `„${fz}“ · ${hilfe.handbremseDetail || ""}${taeter(hv)}`
        );
    }
    if (bahn.err) check("F Probe ohne Ausnahme", false, String(bahn.err).split("\n")[0]);
    rueckBericht(out.rueck || out);
    wandEnde(
        errs,
        "der Ritt fährt im Sim-Schritt den EINEN Fahr-Schritt des Kerns: kein Teleport, Welt == Labor, Reibkreis, Querhang und Vertikale wirken."
    );
});
