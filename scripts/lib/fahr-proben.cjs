"use strict";
// scripts/lib/fahr-proben.cjs — die Seiten-Probe der Leben-Prüfung „Fahren“ (gate:fahr-leben), am Domänen-Tag Fahrt geteilt
// (Datei-Decke 4 000, gate:betriebsgesetz 6b): eine Seiten-Funktion, die scripts/diag-fahr-leben.cjs per page.evaluate fährt.

// ── DIE PROBE IN DER SEITE (Funktionsrumpf; r = die Welt). Fährt den echten Frame. ──
async function probeLeben(expected) {
    const res = {};
    await __weltDa();
    const VC = window.__vehicleCore;
    const f = r._ensureAssetFoundry();
    await __weltDa(() => f?.ready && f.recipes?.gt && st.blueprints?.fahrzeug_gt);
    const P = Object.getPrototypeOf(r);
    const A = P.constructor; // die Klasse der Welt (Gesetze und Konstanten)
    const DT = 1 / 60;
    // KONSUM am Zähl-Spion: der Versorger o[k] zählt, während lauf() den Leser einmal ruft (ein Wurf danach entwertet ihn nicht)
    // (der Tausch über die EINE Leihe `leihe`, welt-boot — bis w12-fahrzeug-decke ein eigenes hasOwnProperty-Merken)
    const ruft = (lauf, o, k, n = 0, f0 = o[k]) => {
        const zurueck = leihe(o, {
            [k]: function (...a) {
                n++;
                return f0.apply(this, a);
            },
        });
        try {
            lauf();
        } catch {
            /* der Ruf zählt */
        }
        zurueck();
        return n > 0;
    };
    // Frame-Zeiten (ms): Frames ohne (8,3), mit einem (16,7 · 20 · 11,1) und mit zwei Sim-Schritten (25 · 33,3).
    const MUSTER = __MUSTER;
    let tMs = performance.now();
    // DIE BAHN-WACHE (Fixture der Fahr-Stationen S2 · S3 · S4): solange eine Station fährt, fällt nach jedem Bild, was in
    // ihrer Bahn mit einer Hülle steht oder hineinwächst (Promotion um den Spieler) — gemessen wird die Fahr-Physik, nie der Wald.
    let bahnWache = null;
    const frame = (i) => {
        tMs += MUSTER[i % MUSTER.length];
        r._gameLoopTick(tMs);
        raeumen();
    };
    const bilder = (n, weiter = () => true) => {
        for (let i = 0; i < n && weiter(); i++) frame(i);
    };
    const raeumen = () => {
        const w = bahnWache;
        if (!w) return;
        for (const e of st.architectures.slice()) {
            if (!e || !e.blockerAABBs || !e.position || /^fahrzeug_/.test(e.type || "")) continue;
            const dx = e.position.x - w.sx;
            const dz = e.position.z - w.sz;
            const l = dx * w.ux + dz * w.uz;
            if (l > -6 && l < w.len && Math.abs(dx * w.uz - dz * w.ux) < w.quer) {
                r.removeArchitecture(e);
                w.n++;
                (w.typen || (w.typen = [])).push(e.type + "@" + l.toFixed(1));
            }
        }
    };
    // DIE ZÄHLER am echten Takt: der Teleport-Zweig des Akkumulators (exakt seine Bedingung), der Weg je Sim-Schritt,
    // und die Spur je Sim-Schritt (Eingabe + Fahr-Zustand) für den Labor-Vergleich.
    const z = { teleport: 0, schritte: 0, luft: 0, simWeg: 0, an: false, spur: null, ent: null };
    // DIE ECHTE VERTIKALE (`isInAir` ist im Sattel bedingungslos geerdet). Nach jedem Sim-Schritt: (a) der Reiter sitzt auf
    // dem Sitz seines Werks (Basis − 0,5 + Sitz-Höhe + Hub der Feder, ±0,05 m), (b) ein Gesetz-Wagen, den der Kern geerdet
    // nennt, steht auf mindestens einem seiner vier Aufstandspunkte (≤ 0,05 m darüber), (c) steht das Werk, gilt der Reiter
    // nicht als in der Luft.
    const inDerLuft = () => {
        const pl = st.player;
        const me = pl && pl.mountedArch != null ? r._mountedEntry : null;
        if (!me || !me.position) return !!st.isInAir;
        const fz = me._fahr;
        if (st.isInAir && !fz?.luft) return true;
        const sitz = Number.isFinite(me._sitzHeight) ? me._sitzHeight : 0;
        const hub = fz && Number.isFinite(fz.fHub) ? fz.fHub : Number.isFinite(me._rideHeave) ? me._rideHeave : 0;
        if (Math.abs(st.playerMesh.position.y - (me.position.y - 0.5 + sitz + hub)) > 0.05) return true;
        if (!fz || fz.luft || !Number.isFinite(fz.y)) return false;
        const a = r._rittAufstand(me);
        const boden = r._fahrBoden(me);
        const yk = gierUnwrap(me) - Math.PI / 2; // der Rahmen des Kerns
        const fx = Math.cos(yk);
        const fzz = -Math.sin(yk);
        const lx = -Math.sin(yk);
        const lz = -Math.cos(yk);
        let minSpalt = Infinity;
        for (const l of [a.vorn, a.hinten])
            for (const q of [a.quer, -a.quer]) {
                const px = me.position.x + fx * l + lx * q;
                const pz = me.position.z + fzz * l + lz * q;
                const y = fz.y + Math.tan(fz.steig || 0) * l + Math.tan(fz.wank || 0) * q;
                minSpalt = Math.min(minSpalt, y - boden(px, pz));
            }
        return minSpalt > 0.05;
    };
    r._loopFixedStep = function (realDt, ct) {
        const m = st.playerMesh;
        if (z.an && st._fixedSimPos && !(st._fixedRenderPos && m.position.equals(st._fixedRenderPos))) z.teleport++;
        return P._loopFixedStep.call(this, realDt, ct);
    };
    // die Eingabe, die der Welt-Schritt dem Kern gab (Verb-Tafel, Tiefe, Haft, Wind am Ort): die Labor-Spur fährt genau sie
    const kraefte = VC.fahrKraefte;
    VC.fahrKraefte = function (q, e, G, dt) {
        z.eLetzt = e;
        if (z.spur && z.ent && q === z.ent._fahr) z.e = e;
        return kraefte.call(this, q, e, G, dt);
    };
    // der Spion am Sim-Schritt: nach (und vor) jedem Schritt der Welt; der Rückgabewert stellt den vorigen wieder her
    const nachSchritt = (nach, vor) => {
        const echt = r._stepFixedSim;
        r._stepFixedSim = function (simTime, dt) {
            if (vor) vor(dt);
            echt.call(this, simTime, dt);
            nach(dt);
        };
        return () => (r._stepFixedSim = echt);
    };
    r._stepFixedSim = function (simTime, dt) {
        const m = st.playerMesh.position;
        const x0 = m.x;
        const z0 = m.z;
        z.e = null;
        P._stepFixedSim.call(this, simTime, dt);
        const e = z.e;
        if (z.an) {
            z.simWeg += Math.hypot(m.x - x0, m.z - z0);
            z.schritte++;
            if (inDerLuft()) z.luft++;
        }
        if (z.spur && z.ent?._fahr) {
            const q = z.ent._fahr;
            z.spur.push({ e, dt, x: q.x, z: q.z, yaw: q.yaw, y: q.y, luft: q.luft, v: q.vlong, kontakt: z.kontakt });
        }
    };
    // Der EINE Kontakt-Löser: was er in diesem Sim-Schritt der Fahrt nahm (Lage oder Geschwindigkeit ≠ v·dt), ist kein
    // Fahr-Schritt — die Labor-Spur übernimmt dort die Lage der Welt (gezählt als Kontakt-Schritt).
    r._stepCharacter = function (delta, ct) {
        const m = st.playerMesh.position;
        const v = st.playerVel;
        const x0 = m.x;
        const z0 = m.z;
        const vx = v.x();
        const vz = v.z();
        P._stepCharacter.call(this, delta, ct);
        const dtc = Math.min(0.1, Math.max(0.0001, delta));
        const anders =
            Math.abs(m.x - (x0 + vx * dtc)) > 1e-9 ||
            Math.abs(m.z - (z0 + vz * dtc)) > 1e-9 ||
            Math.abs(v.x() - vx) > 1e-9 ||
            Math.abs(v.z() - vz) > 1e-9;
        z.kontakt = anders ? { x: m.x, z: m.z, vx: v.x(), vz: v.z() } : null;
    };
    // DIE WINDSTILLE (Fixture der ganzen Probe): der Wind am Wagen (wetter.K5, `_fahrWind`) ist eine Funktion der Sim-Uhr, und
    // die trägt die Wanduhr des Boots und jedes Wartens auf Bau und Welt — gleicher Ort, gleiche Saat: 0,35 gegen 1,75 m/s je
    // Lauf. Seit er am 24.10. in den Wagen kam, streuten S3 (Quer-Abdrift 0,333–0,361 m am selben Ort) und L8 (3,5 cm
    // zwischen 60 fps und gemischten Bildern, die zu verschiedenen Sim-Zeiten fahren). Die Linse misst das Fahr-Gesetz; den
    // Wind am Wagen misst sein eigenes Gesetz (wetter.K5). Fehlt das Glied, ruft die Probe den Täter beim Namen.
    if (!r._fahrWind) throw new Error("Windstille: _fahrWind fehlt");
    r._fahrWind = () => ({ x: 0, z: 0 });
    // DIE TROCKENHEIT (Fixture der ganzen Probe, wie die Windstille): der erste Takt der Seite zieht das Wort der Front am Ort
    // zur Welt-Uhr (feld.K2#2) — an der Mess-Wiese zur Uhr 0 Regen; die Nässe senkt die Haftung am Rad (`_fahrHaft`) und geht
    // mit der Welt-Uhr, nie im Sim-Schritt: S4 hob nicht ab (0,08 m über dem Grund), L8 ging ab Schritt 1 auseinander (0,10 m).
    // Das Wort des Spielers hält Sonne und Trockenheit über den EINEN Schreiber; die Nässe am Rad misst die Kette W (feld.K1).
    const wetter = (wort, s) => {
        r._setWeather(wort, "human");
        window.__uebergangFaellt(r); // der Übergang fällt im Bild und auf dem Weg des Regens: das Wort steht ab diesem Takt
        r._naesseTakt(s);
    };
    wetter("sunny", 1e6);
    // DER BESTAND RUHT (Fixture der ganzen Probe, dieselbe wie gate:kollision-bild): die Bilanz des Bestands
    // (`tickFaunaLifecycle`, Ökologie K1/K2) geht auf der Welt-Uhr, und die trägt jedes Warten auf Bau und Welt — unter Last
    // fiel ihr Takt in einen der zwei Läufe von L8, ihr Hungertod nahm den ältesten Bären der Welt: den der Probe. Der Leichnam
    // kippt, der Wagen fährt durch (Wagen 3,205 m · Bär 7,891 m, CI 40844494928, „zuerst Schritt 97: Bär y“), im Stoß hält
    // der Bär (Wagen 0,22 m · Bär 3,21 m) — 6 von 38 Läufen unter 6–8 parallelen Linsen rot, mit der Ruhe 0 von 32 (der Takt
    // fiele 19-mal in den gemischten Lauf). Gemessen wird der Stoß; den Bestand misst sein eigenes Gesetz (gate:kreatur-leben).
    r.tickFaunaLifecycle = () => {};
    // … und mit ihm die Folge des Felds: kein Takt des Bestands steht aus, ein Akt (das Entfachen der Brand-Probe) ist am Eingang
    // an der Reihe (`_feldFolgeSteht`, w28-mp-boden — im Spiel tritt er hinter die Takte, die die nahen Regionen noch nachholen)
    r._feldFolgeSteht = () => true;
    const aufraeumen = () => {
        delete r._loopFixedStep;
        delete r._stepFixedSim;
        delete r._stepCharacter;
        delete r._fahrWind;
        delete r.tickFaunaLifecycle;
        delete r._feldFolgeSteht;
    };
    const tasten = (w, a) => {
        for (const k of ["vor", "links", "zurueck", "rechts", "sprint", "jump"]) halt[k] = false;
        halt.vor = !!w;
        halt.links = !!a;
    };
    const hh = (a, b) => r.getTerrainHeightAt(a, b);
    // der ebene Abstand zweier Lagen (x, z) und das Tempo des Spielers in der Ebene
    const flach = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
    const spielerTempo = () => Math.hypot(st.playerVel.x(), st.playerVel.z());
    const nass = (a, b) => {
        const ws = r._atlasWaterLevelAt(a, b, hh(a, b)); // der Spiegel des Gesetzes (wie gate:vehicle-drive)
        return Number.isFinite(ws) && ws > hh(a, b) - 0.3;
    };
    // Die Strecke: trocken, eben, Fahrt in +x — der nächste Ring um die Mess-Wiese (32 m, bis 512 m) mit Stufe ≤ 0,16 m je 2 m
    // und Quergefälle ≤ 0,05 m je m, darin die kleinste Stufe (welt-orte `strecke`).
    const mo = expected.messort;
    const start = window.__strecke(mo, 16, 0.16, 0.05, true);
    res.start = start;
    if (!start) {
        aufraeumen();
        return res;
    }
    // DER SPIELER STEHT bei (x, z), `h` m über dem Gesetz, ohne Fahrt.
    const stelle = (x, zz, h) => {
        st.playerMesh.position.set(x, hh(x, zz) + h, zz);
        st.playerVel.setValue(0, 0, 0);
        st._fieldVy = 0;
    };
    // DIE TIERE STEHEN (Fixture): ein Steuer-Gesetz, dessen Schritt das Tempo nullt — nur ein Stoß bewegt sie; zurück → das alte.
    const tiereStehen = () => {
        const roh = A._steuerGesetz;
        const steht = Object.create(roh.call(A));
        steht.steuerSchritt = (sw) => (sw.v = 0);
        A._steuerGesetz = () => steht;
        return () => (A._steuerGesetz = roh);
    };
    // EIN TIER der Probe (ruhig, am genauen Ort; die Kappe der Welt lässt es zu)
    const tier = (x, y, zz, art, bodySize) => {
        st.maxCreatures = Math.max(st.maxCreatures, st.creatures.length + 1);
        return r.spawnCreatureAt(x, y, zz, "calm", art, { precise: true, bodySize });
    };
    // DIE STRASSE der Proben: 6 m breit von (x, z) längs `fahrt` über `L` m, über den Hebel der Dörfer (`_stlWegeBuild`: Boden,
    // Natur-Wand, Wiese) — der Weg der W-Kette (K8) und der Anlauf zur Klippe (S2, S4).
    const strasse = (x, zz, fahrt, L) =>
        r._stlWegeBuild(
            {
                roads: [
                    {
                        pts: [
                            { x: 0, z: 0 },
                            { x: L * Math.sin(fahrt), z: L * Math.cos(fahrt) },
                        ],
                        w: 6,
                    },
                ],
            },
            { x, z: zz },
            "probe:" + x
        );
    // DIE ANKUNFT: eine Station an einem neuen Ort misst erst, wenn die Welt um den Spieler steht (welt-boot `__weltStehtNach`).
    const ankommen = async (x, zz) => {
        stelle(x, zz, 2);
        await __weltStehtNach(frame);
    };
    // DER WAGEN TRÄGT SEINE GEZEICHNETE GESTALT, BEVOR EINE STATION IHN MISST (die EINE Naht jedes Werks, das die Proben setzen:
    // `setzen`, der Stoß-Wagen, die Wagen der L6): Hülle und Boxen eines Studio-Wagens lesen das Maß der Stufe, die er zeichnet
    // (`_wagenMassSetzen` → `_fahrUmriss`: 64 Richtungen) — die Karte trägt keins, an ihr stehen die Stationen des Gesetzes (das
    // Rechteck, 16 Richtungen). `__gebautNach` allein fragt „gezeichnet“: lädt die Mesh-Stufe noch, steht der Wagen als Karte,
    // und ein Ritt ohne Warten (`frame`) bekommt sie nie. Befund (laub-kante, L8 Lockstep, 8 von 12 Läufen ROT, main 0 von 5):
    // beim zweiten Setzen lag die L0 des GT nicht mehr im Foundry-Cache (`_foundryStufeBereit` false — der erste war abgebaut,
    // sein Körper ohne Halter, `_foundryOhneLeser`), der gemischte Lauf fuhr die Karte: Stufe 2 statt 0, Hülle 16 statt 64
    // Richtungen, der Bär einen Sim-Schritt später berührt — Wagen 0,08644 m · Bär 0,613841 m, in jedem roten Lauf dieselbe Zahl.
    // Gewartet wird nur, wo der Abstand eine Mesh-Stufe wählt (`_foundryLodForEntry` < 2) und das Maß fehlt: wählt er die
    // Karte, stehen die Stationen zu Recht; steht das Maß, kostet die Naht keinen Takt und keine Bestellung.
    const werkGebaut = async (e) => {
        await __gebautNach(e);
        const pr = r._foundryPresetForEntry(e);
        const offen = () => !e._gestaltMass && r._foundryLodForEntry(e) < 2;
        if (!pr || !r._fahrzeugGesetzFor(e) || !offen()) return;
        await __gebautNach(e, {
            fertig: () => !offen(),
            bau: () => r._foundryFlattenFor(e, pr, r._foundryLodForEntry(e)),
        });
    };
    // DIE SPUR FÄLLT MIT DEM WAGEN (fahrzeug-medium): seit das Rad in das EINE Feld der Tritte schreibt (`_fahrRad` → `_tritt`, die
    // Rinne der nächsten Durchfahrt), läse jede Probe auf derselben Bahn die Spur der vorigen — die W-Kette bremste trocken 23,65 m
    // und mit gehaltenem Regen 25,18 m (die Rinne der Vorfahrt widersteht weniger), T6 fuhr über und vor der Karte 31,41 ↔ 31,61 m.
    // Jede Probe setzt an DERSELBEN Welt an: was ihr Wagen trat (`worldMeta.tritt`, `_trittSchwach`), fällt mit ihm (`weg`). Die
    // Karte malt eine Zelle erst ab der Stufe des Pfads (27,7 Tritte, `_trittStufe`) — eine Probe fährt eine Zelle höchstens einmal,
    // Vorder- und Hinterrad treten je `TRITT.rad` (4,5): 9 Tritte, die Stufe 2/8 unter dem Pfad 6/8, keine malt. Die Rinne selbst
    // misst K11 (Kern), die Spur nach zehn Durchfahrten B-k (diag-vehicle-drive) und die Station mensch.fahrzeug.medium#2.
    let spurVor = null;
    // Ein Werk setzen, aufsitzen, einschwingen. `fahrt` = Fahrt-Richtung (sin, cos); ein Studio-Fahrzeug liegt längs x.
    const setzen = async (typ, x, zz, fahrt, vorAufsitzen) => {
        if (!spurVor) spurVor = [{ ...(st.worldMeta.tritt || {}) }, new Map(r._trittSchwach || [])];
        stelle(x, zz, 1.2);
        const rotY = typ.startsWith("fahrzeug_") ? fahrt - Math.PI / 2 : fahrt;
        const e = r.spawnArchitecture(
            typ,
            { x, y: hh(x, zz) + 0.5, z: zz },
            { silent: true, precise: true, rotationY: rotY }
        );
        if (!e) return null;
        // der Bau wartet im Takt der Probe (`frame`: Muster-Zeiten, die Bahn-Wache je Bild), nie im Takt der Seite — dessen
        // Wanduhr-Takt (`performance.now()`) trug je Lauf andere Schritte in die Welt, ehe der Wagen fuhr (Lehre 13)
        await werkGebaut(e);
        if (vorAufsitzen) vorAufsitzen(e);
        const mr = r.mountArchitecture(e);
        if (!mr || !mr.ok) return null;
        tasten(false);
        bilder(12); // einschwingen (Sitz, Ebene, Interpolation)
        return e;
    };
    // DER GT AM START, Fahrt +x: die Strecke der Proben (W-Kette, S1, Ritt-Takt, Tempo, Räder und mehr)
    const gtAmStart = () => setzen("fahrzeug_gt", start.x, start.z, Math.PI / 2);
    const weg = (e) => {
        r.dismountArchitecture();
        r.removeArchitecture(e);
        if (spurVor) [st.worldMeta.tritt, r._trittSchwach, spurVor] = [...spurVor, null];
    };
    // DIE ANFAHRT: der gesetzte Wagen fährt mit v m/s in seine Fahrt-Richtung (sin, cos) — der Kern und der Kontakt-Löser, aus
    // dessen Fahrt der Ritt je Sim-Schritt liest. Leser: die Bremsung der W-Kette (50 km/h), die Ankunft an der Klippe (S2, S4) und
    // an den Orten der Leben-Schau (L1, L2).
    const anfahren = (e, v, fahrt) => {
        e._fahr.vlong = v;
        st.playerVel.setValue(v * Math.sin(fahrt), st.playerVel.y(), v * Math.cos(fahrt));
        return e._fahr.x;
    };
    const gierUnwrap = (e) => (Number.isFinite(e._rideYaw) ? e._rideYaw : 0);
    // Eine Fahrt: n Frames mit/ohne W; zählt Teleport · Sim-Weg · Fahr-Weg · Luft · Gier (gesamt und in Frames ohne
    // Sim-Schritt — dort darf nichts den Wagen drehen).
    const fahrt = (e, n, w) => {
        tasten(w);
        z.teleport = 0;
        z.schritte = 0;
        z.luft = 0;
        z.simWeg = 0;
        z.an = true;
        let fahrWeg = 0;
        let px = e.position.x;
        let pz = e.position.z;
        let g0 = gierUnwrap(e);
        let gier = 0;
        let gierFrame = 0;
        let versatz = 0;
        let stufe = 0;
        for (let i = 0; i < n; i++) {
            const s0 = z.schritte;
            frame(i);
            // die Geritten-Wand: der Eintrag steht auf dem Reiter, seine Stufe ist 0
            const pm = st.playerMesh.position;
            versatz = Math.max(versatz, flach(e.position, pm));
            stufe = Math.max(stufe, r._foundryLodForEntry(e));
            fahrWeg += Math.hypot(e.position.x - px, e.position.z - pz);
            px = e.position.x;
            pz = e.position.z;
            const g = gierUnwrap(e);
            let d = g - g0;
            while (d > Math.PI) d -= 2 * Math.PI;
            while (d < -Math.PI) d += 2 * Math.PI;
            gier += Math.abs(d);
            if (z.schritte === s0) gierFrame += Math.abs(d);
            g0 = g;
        }
        z.an = false;
        tasten(false);
        return {
            gestartet: true,
            frames: n,
            teleport: z.teleport,
            schritte: z.schritte,
            luft: z.luft,
            simWeg: z.simWeg,
            fahrWeg,
            gierGrad: (gierFrame * 180) / Math.PI,
            gierGesamt: (gier * 180) / Math.PI,
            v: spielerTempo(),
            versatz,
            stufe,
        };
    };
    // S1 WELT == LABOR: dieselbe Gerade, W, dann W + A; die Spur je Sim-Schritt gegen den Labor-Aufruf, dazu der Takt des Kerns
    // an jedem Schritt der Welt (`__taktHz` am Aufruf, den die Welt dem Kern gab). Leser: die Station S1 und die W-Kette (K8).
    const weltLabor = async () => {
        const g1 = await gtAmStart();
        let labor = null;
        if (g1?._fahr) {
            const z0 = { ...g1._fahr };
            z.ent = g1;
            z.spur = [];
            tasten(true, false);
            bilder(90);
            tasten(true, true);
            bilder(90);
            tasten(false);
            const spur = z.spur;
            z.spur = null;
            z.ent = null;
            const G = g1._fahrSatz;
            const boden = r._fahrBoden(g1);
            // Die Labor-Spur: derselbe Kern (Stand an der Lage, dann Kräfte — die Folge der Probefahrt, um einen Stand
            // versetzt), dieselben Eingaben, derselbe Boden. Wo der Kontakt-Löser griff, übernimmt sie die Lage der Welt.
            const q = { ...z0 };
            // der Boden UNTER dem Werk liest die Lage seines Fahr-Zustands (`_werkBoden`, Leben-Schau 2) — die Spur fährt als er
            const fahrRoh = g1._fahr;
            g1._fahr = q;
            let maxM = 0;
            let bei = -1;
            let maxY = 0;
            let kontakte = 0;
            let hz = Infinity;
            for (let n = 0; n < spur.length; n++) {
                // der Kontakt des VORIGEN Schritts: der Fahr-Schritt liest die Lage, die der Löser am Ende des vorigen setzte
                // (`_fahrPlan`); bis w27-wagen-spalt fuhr die Spur ihn einen Schritt zu früh (eine Kiefer am Ende der Strecke: 0,19 m)
                const k = n > 0 && spur[n - 1].kontakt;
                if (k) {
                    kontakte++;
                    const cy = Math.cos(q.yaw);
                    const sy = Math.sin(q.yaw);
                    q.x = k.x;
                    q.z = k.z;
                    q.vlong = k.vx * cy - k.vz * sy;
                    q.vlat = -k.vx * sy - k.vz * cy;
                }
                VC.fahrStand(q, G, boden, spur[n].dt);
                maxY = Math.max(maxY, Math.abs(q.y - spur[n].y));
                if (!spur[n].e) {
                    [maxM, bei] = [Infinity, n]; // der Welt-Schritt rief den Kern nicht: kein Labor-Ritt
                    break;
                }
                hz = Math.min(hz, window.__taktHz(VC, q, spur[n].e, G, spur[n].dt)); // der Takt an diesem Schritt der Welt
                VC.fahrKraefte(q, spur[n].e, G, spur[n].dt);
                const d = Math.max(Math.hypot(q.x - spur[n].x, q.z - spur[n].z), Math.abs(q.yaw - spur[n].yaw));
                if (d > maxM) {
                    maxM = d;
                    bei = n;
                }
            }
            g1._fahr = fahrRoh;
            labor = { schritte: spur.length, maxM, bei, maxY, kontakte, weg: flach(q, z0), hz };
        }
        if (g1) weg(g1);
        return labor;
    };
    // W (feld.K1) DIE WETTER-KETTE: das Wort Sturm, 20 min per Sprung des Nässe-Schreibers; je Lage Regen-Feld, Nässe (= Uniform
    // des Stoffs), Grip (der Bremsweg `s` der Vollbremsung ab 50 km/h bis bremsV in Sim-Schritten), Brand und Licht: ein Herd
    // am Start fängt trocken (`_brandEntfachen`), glüht `aufS` Spielzeit lang auf, dann fällt das Wort und der Brand tut EINEN
    // Schritt auf seinem Takt (`_tickBrand`) — gemessen die Glut des Herds und die Stärke seines Feuers im Licht der Welt
    // (`_leuchtQuellen`, zur festen Bild-Uhr 0); Brand und Taten fallen vor der Bremsung. Gehalten wird der VORGÄNGER
    // (`festBrand`: der Takt des Brands); `stern` liest das Wort. K8 (fahrzeug.K1) auf demselben Gras: μ(gras) halb in der
    // Stoff-Zeile, dann derselbe Streifen als Weg über den Hebel der Dörfer (`_stlWegeBuild`) trocken und im Sturm, darauf S1
    // (Labor = Welt, Takt).
    const kette = async (K) => {
        const [P0, bV, out] = [Object.getPrototypeOf(r), VC.FAHR.schritt.bremsV, {}];
        await ankommen(start.x, start.z);
        const bremse = async () => {
            const e = await gtAmStart();
            if (!e || !e._fahr) return {};
            const x0 = anfahren(e, K.v0, Math.PI / 2);
            let s = 0;
            [z.spur, z.ent, halt.zurueck] = [[], e, true];
            bahnWache = { sx: start.x, sz: start.z, ux: 1, uz: 0, len: 40, quer: 4, n: 0 }; // die Bahn frei (Kiefer bei 20 m)
            bilder(K.bremsMax, () => e._fahr.vlong > bV);
            bahnWache = null;
            for (const q of z.spur) {
                if (!q.e?.brake || !(q.v > bV)) break;
                s = q.x - x0;
            }
            [z.spur, z.ent, halt.zurueck] = [null, null, false];
            weg(e);
            return { s };
        };
        const lage = async (name, wort, halt) => {
            wetter("sunny", 1e6);
            const [n0, herd] = [(st.worldMeta.taten ||= []).length, r._brandEntfachen(start.x, start.z)];
            r._weltUhrNimm(st.spielZeit + A.BRAND.aufS);
            r._tickBrand();
            const los = halt && halt();
            wetter(wort, K.sprungS);
            r._weltUhrNimm(st.spielZeit + A.BRAND.schrittS);
            r._tickBrand();
            const q = r._leuchtQuellen(start.x, 0, start.z, 1e3).find((l) => l.id === herd);
            const m = {
                regen: r._weatherFieldFor(st.weather).rain,
                naesse: st.naesse,
                stoff: r._ensureAtmoUniforms().naesse.value,
            };
            Object.assign(m, {
                brand: [...st.brandFeld.values()].includes(herd) ? herd.glut : 0,
                licht: q ? r._leuchtStaerke(q, 0) : 0,
            });
            st.brandFeld.clear();
            st.worldMeta.taten.length = n0;
            out[name] = Object.assign(m, await bremse());
            if (los) los();
        };
        const halte = (k, fn) => () => ((r[k] = fn), () => delete r[k]);
        const fest = halte("_naesseTakt", () => st.naesse);
        await lage("trocken", "sunny");
        await lage("sturm", "stormy");
        await lage(
            "festRegen",
            "stormy",
            halte("_weatherFieldFor", () => P0._weatherFieldFor.call(r, "sunny"))
        );
        await lage("festNaesse", "stormy", fest);
        await lage(
            "festBrand",
            "stormy",
            halte("_tickBrand", () => {})
        );
        await lage("stern", "stormy", () => {
            const los = fest();
            r._fahrHaft = () => (r._weatherIsWet() ? 0.2 : 1);
            return () => los() && delete r._fahrHaft;
        });
        const gras = st.materials.gras;
        await lage("zeile", "sunny", () => ((gras.muRad /= 2), () => (gras.muRad *= 2)));
        strasse(start.x, start.z, Math.PI / 2, 72);
        await lage("weg", "sunny");
        await lage("wegNass", "stormy");
        wetter("sunny", 1e6);
        out.labor = await weltLabor();
        return out;
    };
    // DER HANG (T2 und die Rückmeldung RM) aus der Welt (welt-orte `hang`): das Gefälle über ±3 m
    // 0,2–0,45 (11,3–24,2°), gleichmäßig — 6 m talwärts noch ≥ 0,15 (8,5°) —, trocken.
    const grad = (t) => (Math.atan(t) * 180) / Math.PI;
    const hangOrt = window.__weltOrt("hang", {
        min: grad(0.2),
        max: grad(0.45),
        basis: 3,
        bergab: [6, grad(0.15)],
        rMax: 800,
    });
    const hang = hangOrt
        ? { x: hangOrt.x, z: hangOrt.z, g: Math.tan((hangOrt.neigung * Math.PI) / 180), fahrt: hangOrt.gier }
        : null;
    res.hang = hang;
    // RM — DIE RÜCKMELDUNG (fahrzeug.K5): der GT fährt Glatt (auf dem Weg der Strecke, Vollgas), Drift (12 m daneben auf der
    // Wiese: Vollgas, dann Handbremse und volle Lenkung) und Hang (bergauf, Vollgas); je Bild die Kanäle an ihrem Ausgang — die
    // Federung im gezeichneten Bild (die Instanz-Matrix eines Aufbau-Blatts gegen den Rahmen der Räder, je Ecke der Hülle) mit dem
    // Boden-Stoß, das Rumble an einem Pad mit Stub-vibrationActuator mit dem Schlupf, die Stimme der Fahrt im Sattel und still
    // danach (ihre Tonhöhe je Drehzahl misst gate:klang-zensus F am Master-Bus). `mutiert`: dieselben Fahrten mit gekappter
    // Kopplung (hubBoden 0, das Rumble ohne Schlupf und Boden).
    const rueck = async (B) => {
        await r._weltbildKommt(); // unter dem Ladeschirm gehört der Welt kein Pad
        const el = document.getElementById("fahr-tacho");
        const sichtbar = () => el && !el.hidden && getComputedStyle(el).display !== "none";
        const tacho = { element: !!el, proben: 0, unsichtbar: 0, falsch: 0, maxKmh: 0 };
        const out = { hilfe: { zeilen: r._hilfeZeilen().map((z) => r._t(z[0], z[1])) }, tacho };
        r.initSymphony();
        const [stimmen, fx, hand] = [() => (st.symphony.fahrt || {}).size, [{}], [0, 0, 0, 0]];
        const akt = {
            effects: ["dual-rumble"],
            playEffect: (t, f) => (fx.push(f), Promise.resolve()),
            reset: () => fx.push({}),
        };
        navigator.getGamepads = () => [{ connected: true, axes: [0, 0, 0, 0], buttons: [], vibrationActuator: akt }];
        strasse(start.x, start.z, Math.PI / 2, 72);
        const orte = {
            glatt: [start.x, start.z, Math.PI / 2],
            drift: [start.x, start.z + 12, Math.PI / 2],
            hang: hang && [hang.x, hang.z, hang.fahrt],
        };
        const [M, L, Bu, V] = [new THREE.Matrix4(), new THREE.Matrix4(), new THREE.Matrix4(), new THREE.Vector3()];
        const lauf = async (n) => {
            const e = orte[n] && (await setzen("fahrzeug_gt", ...orte[n]));
            if (!e) return null;
            const [m, [x, zz, kurs]] = [{ bild: [] }, orte[n]];
            bahnWache = { sx: x, sz: zz, ux: Math.sin(kurs), uz: Math.cos(kurs), len: 90, quer: 8, n: 0 };
            // die Ecken der Hülle (Rahmen des Studio-Wagens, Bug +x) und ein Aufbau-Blatt, das er zeichnet
            const hu = r._fahrzeugGesetzFor(e).drive.huelle;
            const ecken = [hu.fAx, hu.rAx].flatMap((ax) => [-1, 1].map((q) => [ax, 0, (q * hu.spur) / 2]));
            const f = r._foundryFlattenFor(e, r._foundryPresetForEntry(e), e._servedLod ?? e._lodLevel);
            const k = f.leaves.findIndex(
                (lf, i) => !lf.rad && e.instSlots[i] && st.archInstanceGroups.get(e.instSlots[i].key)
            );
            L.copy(f.leaves[k].localMatrix).invert();
            for (let i = 0; i < B.bilder; i++) {
                const d = n === "drift" && i >= B.driftAb;
                tasten(true);
                [halt.rechts, halt.sprint, z.eLetzt] = [d, d && i < B.driftAb + 80, null];
                frame(i);
                const fz = e._fahr;
                if (z.eLetzt) hand[2 * halt.sprint + !!z.eLetzt.hand]++;
                if (i % 10 === 0 && el && ++tacho.proben) {
                    const [zahl, kmh] = [parseInt(el.textContent), Math.round(Math.abs(fz.vlong) * VC.FAHR.kmh)];
                    [tacho.unsichtbar, tacho.maxKmh] = [tacho.unsichtbar + !sichtbar(), Math.max(tacho.maxKmh, kmh)];
                    if (!(Math.abs(zahl - kmh) <= B.tachoKmh) && ++tacho.falsch === 1)
                        tacho.beispiel = `zeigt ${zahl}, Fahrt ${kmh} km/h`;
                }
                // das Bild: der Aufbau, wie er gezeichnet ist (Instanz-Matrix × Blatt⁻¹), je Ecke über dem Rahmen der Räder; der
                // Boden-Stoß des Schritts; das letzte Rumble am Pad (stark, schwach)
                st.archInstanceGroups.get(e.instSlots[k].key).mesh.getMatrixAt(e.instSlots[k].slot, M);
                M.multiply(L);
                r._archEntryWorldMatrix(e, Bu, true);
                const { strongMagnitude: stark = 0, weakMagnitude: schwach = 0 } = fx[fx.length - 1];
                m.bild.push([
                    ecken.map((p) => V.set(...p).applyMatrix4(M).y - V.set(...p).applyMatrix4(Bu).y),
                    Math.abs(fz.bodenStoss || 0),
                    stark,
                    schwach,
                ]);
            }
            [bahnWache, m.klingt] = [null, stimmen()];
            weg(e);
            bilder(10);
            m.still = !stimmen();
            tacho.nachAbsteigenSichtbar = !!(tacho.nachAbsteigenSichtbar || sichtbar());
            return m;
        };
        const runde = async () => {
            const o = {};
            for (const n in orte) o[n] = await lauf(n);
            return o;
        };
        out.echt = await runde();
        out.hilfe.handbremseWirkt = hand[3] > 9 * hand[2] && !hand[1];
        out.hilfe.handbremseDetail = `Shift im Fahr-Schritt ${hand[3]}/${hand[2] + hand[3]} (ohne ${hand[1]}/${hand[0] + hand[1]}) Bilder`;
        // DIE MUTANTE: je Kanal die Kopplung gekappt (den stummen Motor schneidet gate:klang-zensus S13)
        const [pg, hb] = [A.PAD_GESETZ, VC.FAHR.schritt.hubBoden];
        A.PAD_GESETZ = { ...pg, rumble: { ...pg.rumble, schlupfVoll: Infinity, bodenVoll: Infinity } };
        VC.FAHR.schritt.hubBoden = 0;
        try {
            out.mutiert = await runde();
        } finally {
            [A.PAD_GESETZ, VC.FAHR.schritt.hubBoden] = [pg, hb];
        }
        return out;
    };
    // ── DIE FAHRT AUF DEM WEGENETZ (fahrzeug.K2, `expected.wegenetz` {orte, mutante}): die Orte (Zellen, je zwei Nachbarn
    // im Wegenetz) erwachen am Spieler wie im Spiel (der Dorf-Zug, `__anazhAutoSettlement`), ihre Feldwege legt das Gesetz; die
    // Route ist die kürzeste über das Netz (`_wegenetzRoute`) von der Mess-Wiese zum letzten Ort, der GT fährt sie mit dem
    // Fahrer am Steuer (`fahrerSetzen` → Verb-Tafel → der EINE Fahr-Schritt) in den Bildern der Probe; die Zählung des Sim-Takts
    // trägt der Fahrer (`F.takte`, `F.tempo`, `F.fest`). Je 10 m der Route der Boden am Wagen: dorf (ein
    // Haus in 25 m), wald (≥ 3 Bäume der Natur in 15 m), sonst wiese. `mutante` (die Weg-Erkennung aus): die Luftlinie.
    // DIE BILDER DER PROBE am Takt-Deckel des Spiels (`TAKT_DECKEL_S`, 0,1 s: so viel Wanduhr trägt ein Bild höchstens in den
    // Akkumulator, 6 Sim-Schritte): Orte, Fahrer, Kern und Zählung schreiten im festen Sim-Takt wie bei jeder Bildrate, die Welt
    // kommt je Bild. Bis w19-fahrt-ziel im Muster der Bilder (8,3–33,3 ms, ~1,5 Schritte je Bild) und als Zweitmessung bei 60 fps
    // (`gleich`, von keiner Station gefahren): 8 300 gezeichnete Bilder für 2 440 m, headless 145 s Fahrt, 180 s samt Orten — der
    // Deckel der Station (45 s, versuchsweise 80 s) riss jede Fahrt der Radeon, ehe eine Zeile kam („Ort im Deckel 1618 m“ ist der
    // Ort 4,−7 + 30 m von der Mess-Wiese, an dem die Probe die Orte weckt). Jetzt 2 025 Bilder, dasselbe Urteil (89,3 %).
    // DIE WAHRHEIT VOR DEM URTEIL: jeder Ort der Route und seine Nachbarschaft stehen nach dem Gesetz (`_wegenetzNachbarn`, offen,
    // solange eine Stelle auf ihr Wasser wartet — die Frage bestellt es), ehe der erste erwacht. Bis w19-fahrt-ziel-2 fragte die
    // Probe einmal vor den Orten (der offene Ort seit tiere.K1#2 undefined): an f69173b0 warf `ort.x` (Radeon, in der Sitzung nach
    // 29,8 s), und das Wegenetz merkte jeden offenen Ort ohne Nachbarn. Am Gate (Radeon, frische Welt) sind alle sechs Orte offen,
    // ihr Wasser steht nach 2,1 s.
    // DIE NAHT DER TEILE (Punkte-Maschine fahrzeug.K2#1, w19-fahrt-ziel-2-pm): die Station fährt DIESEN Lauf Byte für Byte in
    // Teil-Proben je ≤ 45 s (das Gesetz einer Probe; in der Sitzung ~127 s auf der GTX) und hält ihn zwischen zwei Teilen an
    // `window.sleep` — nach jedem Takt der Orte (`__gebautNach`) und in der Fahrt nach jedem zweiten Bild; die Uhr `tMs` ist die
    // der Probe, die Welt steht im Halt. Ein Warten, das hier fällt oder eigene Wege geht, nimmt der Station den Halt: sie reißt
    // dann ihren Deckel und steht UNGEMESSEN beim Namen.
    const wegenetz = async (o) => {
        await __weltDa(() => A._siedlungGesetz() && o.orte.every((k) => r._wegenetzNachbarn(k)));
        let i = 0;
        const bild = () => (i++, r._gameLoopTick((tMs += 1000 * A.TAKT_DECKEL_S)));
        const orte = o.orte.map((k) => r._zellOrt(k));
        for (const ort of orte) {
            stelle(ort.x + 30, ort.z + 30, 2);
            await __gebautNach("der Ort " + ort.key, {
                takt: bild,
                fertig: () => r._bewohnerSiedlungen?.has(ort.key),
            });
        }
        await Promise.all([...r._wegenetzKanten.values()].map((k) => k.fertig));
        const [W, Z] = [{ x: mo[0], z: mo[1] }, orte.at(-1)];
        const route = o.mutante ? [W, Z] : r._wegenetzRoute([W, Z]);
        if (!route) throw new Error("das Wegenetz trägt keine Route von der Wiese zum Ort " + Z.key);
        const [a, c] = route;
        await setzen("fahrzeug_gt", a.x, a.z, Math.atan2(c.x - a.x, c.z - a.z));
        const F = r.fahrerSetzen(route);
        const b = { wiese: 0, wald: 0, dorf: 0, weg: 0, n: 0 };
        const p = st.playerMesh.position;
        const nah = (x, m) => x?.position && flach(x.position, p) < m;
        // DAS ENDE OHNE ZIEL beim Namen: steht der Wagen 5 · `festS` ohne Fortschritt (der Fahrer zählte ihn nach `festS` als
        // Steckenbleiber), endet die Probe mit der Zeile — `lage` ist, wo er steht; nach 6 000 Bildern (600 s Sim-Zeit) endet sie
        // ohne Ziel. Bis hier fuhr der stehende Wagen stumm bis zum 30 000. Bild, und der Deckel schnitt die Zeile ab
        for (let bis = 0; i < 6000 && !F.ende && F.steht * A.FIXED_DT < 5 * A.FAHRER.festS;) {
            bild();
            if (i % 2) await window.sleep();
            if (F.s < bis) continue;
            bis = F.s + 10; // je 10 m der Route: steht der Wagen auf Weg und Feldweg, welcher Boden trägt ihn
            const baeume = st.architectures.filter((x) => nah(x, 15) && r._istNatur(x) && /^baum_/.test(x.type)).length;
            b[st.architectures.some((x) => x?.tuer && nah(x, 25)) ? "dorf" : baeume >= 3 ? "wald" : "wiese"]++;
            [b.weg, b.n] = [b.weg + r._aufWeg(p.x, p.z, 0), b.n + 1];
        }
        r.fahrerSetzen(null);
        const t = F.tempo;
        // die Täter der langsamen Takte (der Fahrer zählt sie je `ortM` der Route): die schwersten Orte mit Takten, Täter, v min, Radius
        const D = A.FAHRER;
        const taeter = Object.entries(F.orte)
            .sort((a, c) => c[1].n - a[1].n)
            .slice(0, 12)
            .map(([o, q]) => ({
                s: +o * D.ortM,
                n: q.n,
                grund: Object.entries(q.grund).sort((a, c) => c[1] - a[1])[0][0],
                v: +q.vMin.toFixed(1),
                r: Number.isFinite(q.rMin) ? +q.rMin.toFixed(1) : null,
            }));
        return {
            lang: Math.round(F.lang),
            weg: Math.round(F.s),
            ende: F.ende,
            schritte: F.takte,
            tempo: t,
            steck: F.fest,
            anteil: (t[8] + t[9] + t[10]) / F.takte,
            // der Bezug der Takte (fahrzeug.K2): die Tafel des Wegenetzes, vmax des Wagens und der mittlere Bezug
            bezug: { kmh: A.WEGENETZ.entwurfKmh, vmax: F.vmax, mittel: F.bezug / F.takte },
            wegAnteil: b.weg / b.n,
            boden: { wiese: b.wiese / b.n, wald: b.wald / b.n, dorf: b.dorf / b.n },
            lage: [p.x, p.z],
            grund: F.grund,
            taeter,
        };
    };
    // ── VK — DER VERKEHR DER STADT (Leiter mensch.netz.verkehr): die Metropole des Messorts `stadt-voll` („dorf 7 300" an ihrem Anker), der
    // Spieler an ihrem Markt neben der Trasse; je Stunde (`stunden`: Tag und Nacht) bis jeder Bewohner seinen Leib trägt und jeder
    // Fahrer am Steuer sitzt, dann `sek` Sekunden im Takt des Spiels. Gezählt: die Wagen (Gesetz, gestellt, fahrend), ihr Weg, wer
    // steckt, jeder Stoß der Hülle, jede Berührung eines Wagens mit einem Bewohner (die Kapsel tiefer als 0,1 m im Rechteck der
    // Hülle) und zweier Wagen (ihre Rechtecke), wer ohne Schlüssel in der Kreuzung ist, die Ablage von der Spur (außer im Ort, den
    // er allein hält) und die Kosten des Sim-Takts; wer weniger als 30 m fuhr oder am Ende steht, beim Namen.
    const verkehr = async (o) => {
        const ort = (await (await fetch("spec/profiband/haushalt.json")).json()).messorte.find(
            (m) => m.id === "stadt-voll"
        );
        const [seed, [ax, az]] = [Number(ort.gruendung.wort.split(" ")[1]), ort.gruendung.anker];
        await __weltDa(() => A._siedlungGesetz());
        let i = 0;
        const S0 = () =>
            [...(r._bewohnerSiedlungen || new Map()).values()].find(
                (q) => q.plan.seed === seed && Math.hypot(q.ox - ax, q.oz - az) < 200
            );
        // DIE STADT DES WORTS: die Spec trägt den Ort, an dem „dorf 7 300“ sie gründet (werkbank `umstellen --ort`, auf 1 mm; der
        // Anker folgt dem Bildwinkel des Sprechers, `_siedlungsAnker` — die Null-Seite sähe einen anderen), und dort steht sie hier.
        // Bis w12-verkehr stand sie 0,28 m daneben: 295 statt 300 Häuser, vier statt einer Wende, 20/20 statt der 7/20 der Radeon
        if (!S0()) await r.spawnSettlement({ seed, nH: 300, position: { x: ax, y: 0, z: az } });
        const S = S0();
        if (!S) throw new Error("keine Stadt am Messort stadt-voll");
        const R = A.PLAYER_WALL_RADIUS;
        const P = Object.getPrototypeOf(r);
        // im Ort, den er allein hält (er ist eingefahren, sein Schlüssel hält ihn): dort begegnet ihm keiner — weder „neben der
        // Spur“ noch das Ausscheren über dem Band zählen ihn (der Transporter parkt mit dem Wendekreis seiner Lenkung aus, 6,0 m
        // am Schwerpunkt gegen den Bogen des Stadt-Gesetzes 5,5 m: 0,5–0,8 m neben der Linie, allein in der Wende)
        const haeltAllein = (W) => W.zonen.some((z) => !z.weg && z.Z.halter.includes(W) && z.ein <= W.F.s + W.hl);
        const lage = (W) => {
            const f = W.entry._rideYaw || 0;
            return {
                x: W.entry.position.x,
                z: W.entry.position.z,
                fx: Math.sin(f),
                fz: Math.cos(f),
                hl: W.hl,
                hw: W.hw,
            };
        };
        // die Kapsel (x, z) im Rechteck des Wagens, tiefer als 0,1 m — ihr Abstand zum Rechteck unter R − 0,1, an seiner Ecke rund
        // (bis w4-verkehr-c2 eckig: der Gehende, der die Ecke des stehenden Wagens streifte, 0,343 m von ihr bei R 0,35, hieß
        // „berührt“ 0,105 m tief); zwei Karosserien (`_fahrUmriss`): ihr Abstand über die vier Achsen beider (negativ: so tief
        // stecken sie ineinander)
        const drin = (L, x, z) => {
            const a = Math.abs((x - L.x) * L.fx + (z - L.z) * L.fz) - L.hl;
            const q = Math.abs((x - L.x) * L.fz - (z - L.z) * L.fx) - L.hw;
            return Math.hypot(Math.max(0, a), Math.max(0, q)) < R - 0.1;
        };
        const abstand = (a, b) =>
            Math.max(
                ...[a, a, b, b].map((Q, k) => {
                    const [ux, uz] = k & 1 ? [Q.fz, -Q.fx] : [Q.fx, Q.fz];
                    const p = (L) => Math.abs(L.fx * ux + L.fz * uz) * L.hl + Math.abs(L.fz * ux - L.fx * uz) * L.hw;
                    return Math.abs((b.x - a.x) * ux + (b.z - a.z) * uz) - p(a) - p(b);
                })
            );
        const aus = {};
        // DER STAND DES RICHTERS (w27-ort-pose-voll): der ANFANG DER BAHN des Messorts (`bahn[0]`, die Hauptgasse am Markt) — die
        // EINE Zahl, die die Spec dem Ort lässt, hier gelesen, nie ein Literal. Bis hier las die Probe `spieler` (an main per
        // Gesetz dieselbe Zahl, band-urteil: die Bahn beginnt am Spieler); z380, 11.11.: der Zweig nahm dem Ort das Feld, die
        // Probe las es weiter und fiel als TypeError „undefined is not iterable“. Er ist NICHT der Stand des Bildes: das Bild
        // will freie Sicht außer der Spur (`_ortPose`), der Richter den harten Fall, den das Spiel stellt — der Spieler IN der
        // Kreuzung, die Stadt fließt um ihn (`_verkehrUmfahren`). Liegt er außer der Bahn der Wagen, bricht die Stunde beim
        // Namen (unten, sobald der Verkehr der Stadt steht), nie misst sie still den leichten Fall. Der fünfte Täter
        // (`o.taeter`) steht am SELBEN Ort und nimmt der Stadt nur das Umfahren: dieselbe Minute nennt `spieler`. DIE WAND
        // SICHERT DEN RÜCKFALL AN DIESEM EINEN PUNKT: 0,28 m daneben, am Ursprung des Plans (`S.ox`/`S.oz`), staut der Tag (63
        // statt 144 Ankünfte), auf der Mitte des Platzes (7,2 m in +z) Tag und Nacht — ein Fehler des Spiels (Pflicht C), kein
        // Stand des Richters; der Fund steht im Register
        const bahn0 = Array.isArray(ort.bahn) ? ort.bahn[0] : null;
        if (!Array.isArray(bahn0) || bahn0.length !== 2 || !bahn0.every(Number.isFinite))
            throw new Error(`Messort stadt-voll trägt keinen Anfang der Bahn (bahn[0] = ${JSON.stringify(bahn0)}): dort steht der Richter`);
        const [sx, sz] = o.stand === "platz" ? [S.ox + S.plan.platz.cx, S.oz + S.plan.platz.cz] : o.stand || bahn0;
        // DER TAKT WIRFT NIE STILL: die Fehler-Grenze des Loops fängt jeden Wurf eines Bilds (`_loopErrorBoundary`, die Welt läuft
        // weiter) — die Stunde zählt die Würfe und nennt den ersten. Am 11.11. hieß die Pose in der Schleife der Stunden wie der
        // Prototyp (`P`), der gewickelte `_verkehrSchritt` unten rief `P._verkehrSchritt` an ihr: jeder Sim-Schritt warf, die
        // Stadt stand (fahrend je Minute 0 m, 0 Ankünfte, Sim-Takt 0 ms), und der Richter nannte die Folgen statt des Wurfs
        const wurf = [0, null];
        const wurfAus = leihe(r, {
            _loopErrorBoundary(e) {
                if (!wurf[0]++) wurf[1] = String((e && e.message) || e).slice(0, 200);
                return P._loopErrorBoundary.call(this, e);
            },
        });
        // DER BAU, AN DEN EIN WAGEN STÖSST, BEIM NAMEN (w28-stadt-grammatik): die Zahl `stoss.bau` nannte nur, dass — je Bau (Art, Same,
        // Ort) die Stöße der Stunde (`stossBau`, die vier häufigsten), dazu jedes Ende ohne Wende (`endeOhne`)
        const stossWer = new Map();
        const stossAus = leihe(r, {
            _wagenSchritt(e, ...a) {
                const g = P._wagenSchritt.call(this, e, ...a);
                if (g)
                    for (const o of g)
                        if (o && !o._verkehrWagen && !o.isObject3D && o.position) {
                            const k = `${o.type} #${o.seed >>> 0} ${Math.round(o.position.x)}/${Math.round(o.position.z)}`;
                            stossWer.set(k, (stossWer.get(k) || 0) + 1);
                        }
                return g;
            },
        });
        // DIE STUNDE OHNE VORGESCHICHTE (w28-verkehr-takt, mensch.K2: der Tag nach dem Sprung ist f(Same, t)): vor allen Stunden
        // springt die Uhr einmal in die erste (`zwillingS` Sekunden, der Zwilling: nur der Abdruck) — ihr Lauf danach trägt
        // seine Vorgeschichte, das Gesetz nicht: der Abdruck jedes Bilds (die Lage jedes Leibs und jedes Wagens, bitgenau) gleicht
        // dem des Zwillings, sonst nennt die Linse das erste Bild, das sich trennt. Bis hier hing die Stunde an dem, was vor ihrem
        // Sprung geschah — wie lange die Stadt zum Stehen brauchte (1 965 · 2 021 · 2 133 · 4 725 Bilder, je Läufer und Lauf):
        // dieselbe Saat, fünf Läufe an main, fahrend je Minute 39 · 39 · 48 · 52 · 67 m, im Zug 28 (ROT)
        const laeufe = o.stunden.map((h, nr) => [h, o.sek, nr]);
        if (o.zwillingS) laeufe.unshift([o.stunden[0], o.zwillingS, o.stunden.length]);
        const abdruckJetzt = (VK) => {
            const [dv, h] = [new DataView(new ArrayBuffer(8)), [0]];
            const mische = (v) => (dv.setFloat64(0, v), (h[0] = (Math.imul(h[0], 31) + dv.getUint32(0) + 7 * dv.getUint32(4)) | 0)); // prettier-ignore
            for (const b of S.liste) if (b.leib) mische(b.leib.position.x), mische(b.leib.position.z);
            for (const W of VK.wagen) if (W.entry) mische(W.entry.position.x), mische(W.entry.position.z);
            return h[0];
        };
        // (WER sich trennt, in JEDEM Bild — sein Same, seine Rolle, seine Tat und beide Lagen: der Zwilling trägt je Bild die Lagen
        // als Zahlen (`orteJetzt`), der Lauf nennt im ersten Bild, das sich trennt, die Namen dazu. Bis mittag-heiler trug die Linse
        // die Namen nur der ersten 30 Bilder: buendel-mittag trennte sich in Bild 614, und der Täter blieb ohne Namen)
        const orteJetzt = (VK) => {
            const a = [];
            for (const b of S.liste) if (b.leib) a.push(b.leib.position.x, b.leib.position.z);
            for (const W of VK.wagen) if (W.entry) a.push(W.entry.position.x, W.entry.position.z);
            return Float64Array.from(a);
        };
        const lagenJetzt = (VK) => [
            ...S.liste.filter((b) => b.leib).map((b) => [`${b.rolle}#${b.same >>> 0} ${b.akt}${b.ankunft ? " ankunft" : ""}${b.weg ? " geht" : ""}${b.amSteuer ? " steuer" : ""}${b.ziel ? ` ziel ${b.ziel.x.toFixed(2)}/${b.ziel.z.toFixed(2)}` : ""}${b.ziel && b.ziel.ur ? ` ur ${b.ziel.ur.x.toFixed(2)}/${b.ziel.ur.z.toFixed(2)}` : ""}`, b.leib.position.x, b.leib.position.z]), // prettier-ignore
            ...VK.wagen.filter((W) => W.entry).map((W) => [`wagen ${W.nr} ${W.zustand}`, W.entry.position.x, W.entry.position.z]),
        ];
        // DER ZUSTAND HINTER DER LAGE (mittag-heiler): die Lage trennt sich Bilder NACH dem Feld, das sie trennt — das Tempo, der
        // Weg, das Ziel, die Uhr des Kopfs, der Takt der Siedlung. Je Bild der Abdruck jedes Felds über alle Köpfe (ein Hash je
        // Feld, `zustandJetzt`): der Lauf nennt je Feld das erste Bild, in dem es von seinem Zwilling abweicht, bis zu dem Bild, in
        // dem die Lage sich trennt. `--zustand` (die Diagnose am Bruch) trägt im Zwilling dazu je Bild den Wert jedes Felds je Kopf
        // und nennt den ersten Kopf, der es trägt, mit beiden Werten — und zu jedem Kopf, dessen Feld sich im Bild der Trennung
        // zum ersten Mal trennt, jedes seiner Felder, das im Bild DAVOR schon anders stand (was ihn dorthin trug). Bis hier nannte die Linse nur die Lage: an buendel-mittag
        // stand ein Kind 4,5 cm neben seinem Zwilling, und was es dorthin trug, stand in keinem Bild
        const zahl = (v) =>
            typeof v === "number" ? v : v == null ? NaN : typeof v === "boolean" ? +v : typeof v === "string" ? [...v].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7) : 1; // prettier-ignore
        const ZUSTAND = {
            tempo: (b) => b.tempo,
            gangTempo: (b) => b.gangTempo,
            gangBand: (b) => b.gangBand,
            krank: (b) => !!b.krank,
            akt: (b) => b.akt,
            zielX: (b) => b.ziel && b.ziel.x,
            zielZ: (b) => b.ziel && b.ziel.z,
            zielTempo: (b) => b.ziel && b.ziel.tempo,
            weg: (b) => b.weg && b.weg.length,
            wi: (b) => b.wi,
            wegRest: (b) => b.wegRest,
            da: (b) => !!b.da,
            drehen: (b) => b.drehen,
            ruht: (b) => !!b.ruht,
            uhr: (b) => b.uhr,
            uhrAb: (b) => b.uhrAb,
            takt: (b) => b.takt,
            drinnen: (b) => !!b.drinnen,
            ankunft: (b) => !!b.ankunft,
            amSteuer: (b) => !!b.amSteuer,
            weichen: (b) => !!b.weichen,
            platz: (b) => !!b.platz,
            begegnet: (b) => !!b.begegnet,
            nah: (b) => !!b.nah,
            d2: (b) => b.d2,
            blick: (b) => b.leib && b.leib.rotation.y,
            hoehe: (b) => b.leib && b.leib.position.y,
            kopfY: (b) => b.kopfY,
            reizUhr: (b) => b.reizUhr,
            standUhr: (b) => b.standUhr,
            standZeile: (b) => b.standZeile,
            animDt: (b) => b.animDt,
            stand: (b) => !!b.stand,
            hinaus: (b) => !!b.hinaus,
            gegangen: (b) => b.gegangen,
            gehTakt: (b) => b.gehTakt,
            tempoJetzt: (b) => b.tempoJetzt,
            rueck: (b) => b.rueck,
            vx: (b) => b.vx,
            vz: (b) => b.vz,
            gaitW: (b) => b._gaitW,
            brand: (b) => !!b.brand,
        };
        const ZUSTAND_S = {
            "S.planI": () => S.planI,
            "S.taktUhr": () => S.taktUhr,
            "S.aktiv": () => S.aktiv && S.aktiv.length,
            "S.ruhend": () => S.ruhend && S.ruhend.length,
            spielZeit: () => st.spielZeit,
            simZeit: () => st._simZeit,
            tag: () => st.timeOfDay,
        };
        const ZNAMEN = [...Object.keys(ZUSTAND), ...Object.keys(ZUSTAND_S)];
        const zustandJetzt = (voll) => {
            const [dv, L, NK] = [new DataView(new ArrayBuffer(8)), S.liste, Object.keys(ZUSTAND).length];
            const felder = new Int32Array(ZNAMEN.length);
            const werte = voll ? new Float32Array(NK * L.length) : null;
            const mische = (h, v) => (dv.setFloat64(0, v), (Math.imul(h, 31) + dv.getUint32(0) + 7 * dv.getUint32(4)) | 0);
            ZNAMEN.forEach((n, f) => {
                if (f >= NK) return void (felder[f] = mische(0, zahl(ZUSTAND_S[n]())));
                let h = 0;
                for (let j = 0; j < L.length; j++) {
                    const v = zahl(ZUSTAND[n](L[j]));
                    h = mische(h, v);
                    if (werte) werte[f * L.length + j] = v;
                }
                felder[f] = h;
            });
            return { felder, werte };
        };
        const Z = { zst: {} };
        for (const [lauf, [stunde, sek, nr]] of laeufe.entries()) {
            const zwilling = nr === o.stunden.length;
            // DER SPIELER STEHT, WO DAS SPIEL DEN HARTEN FALL STELLT: in der Kreuzung am Markt im Gedränge (oben, der Anfang der
            // Bahn des Messorts — das Profi-Band und die Radeon stellten ihn dorthin), vom Sprung
            // der Uhr an, und die Stadt fließt um ihn. Bis w13-verkehr-heil trat er an den
            // ersten freien Punkt 4 m neben jeder Trasse (seit w4-verkehr-c3: auf der Kreuzung hielt der Wagen vor ihm die Stadt) —
            // die Probe mied den Fall, den das Spiel stellt: an der Radeon stand er 0,5 m neben der Mitte der Kreuzung am Markt,
            // ihre Halter warteten auf ihn, und von 20 Wagen fuhren 15–55 s nach dem Sprung nur 9 (10 Uhr) und 8 (23 Uhr) 30 m
            [wurf[0], wurf[1]] = [0, null];
            stossWer.clear();
            stelle(sx, sz, 0.2);
            r._uhrSetzen(stunde / 24, "regler");
            // DER SPRUNG GEHT IM TAKT (`_tickBewohner`): erst ein Bild, dann die Frage — und keiner kommt mehr an. Bis pflicht.C#1 hieß
            // die Stadt vor dem ersten Bild nach dem Sprung bereit (jeder Fahrer der Stunde davor saß noch am Steuer): um 23 Uhr stand
            // Wagen 19 in Probe 132, bis sein Nachtfahrer ankam
            frame(i++);
            const bereit = () =>
                S.liste && S.liste.every((b) => b.leib && !b.ankunft) && S.verkehr && S.verkehr.wagen.every((W) => W.b.amSteuer); // prettier-ignore
            // (steht die Stadt nie bereit, nennt der Deckel, wer fehlt: der Wagen ohne Fahrer am Steuer samt Rolle, Ziel und Krankheit
            // seiner Fahrer, der Leib, der noch ankommt — bis bewohner-satz sagte er nur „die Welt hat nichts mehr offen")
            const fehlt = () =>
                [
                    ...(S.verkehr ? S.verkehr.wagen : []).filter((W) => !W.b.amSteuer).map((W) => `Wagen ${W.nr} (${W.zustand}): ${W.fahrer.map((f) => `${f === W.b ? "*" : ""}${f.rolle}#${f.same >>> 0}${f.krank ? " krank" : ""} ziel ${f.ziel === f.orte.werk ? "werk" : f.ziel === f.orte.heim ? "heim" : f.drinnen ? "drinnen" : "anderes"}`).join(" / ")}`), // prettier-ignore
                    ...(S.liste || []).filter((b) => !b.leib || b.ankunft).slice(0, 3).map((b) => `${b.rolle}#${b.same >>> 0} ${b.leib ? "kommt an" : "ohne Leib"}`), // prettier-ignore
                ].slice(0, 6).join(" · ") || "keiner";
            const bis = async (was, ok) => {
                try {
                    for (const weiter = __deckel(was, 8000); weiter() && !ok(); i++) {
                        frame(i);
                        if (i % 8 === 7) await window.sleep();
                    }
                } catch (f) {
                    throw new Error(`${f.message} — es fehlt: ${fehlt()}`); // (der Stapel trägt die Meldung seiner Geburt)
                }
            };
            // DER ANFANG AUS DEM GESETZ (gleiche Saat, gleiches Urteil): erst steht die Stadt samt jeder Hülle ihrer Häuser und jedem
            // Erdbau im Boden (Foundry und Chunks ruhen — eine Stufe, die im Takt ankommt, wechselt die Wände der Wege, ein Edit den
            // Boden der Spur), dann springt die Uhr noch einmal (6 h hin, zurück): jeder Bewohner und jeder Wagen steht, wo sein Tag
            // ihn sieht (f(Same, t), `_verkehrSprung`), der Takt beginnt am Rand eines Bilds mit dem ersten des Musters und die Uhr der
            // Sim am Rand ihres Tags (Tag `stunde`: die Böe des Winds am Wagen ist f(t), `_fahrWind` — sie stand sonst, wo die Wanduhr
            // beim Start der Seite stand). Bis w13-verkehr-heil maß die Linse ab dem ersten Sprung, und wie viele Bilder die Geburt der
            // Leiber und die Stufen der Häuser nach der Wanduhr brauchten, ging in die Stadt ein: drei Läufe desselben Stands urteilten
            // dreimal anders (10 Uhr 21 m, 74 m, Stau ab Minute 3), zwei Läufe 180 s gingen 47 954 und 193 035 Schritte
            await bis("verkehr: die Stadt steht", () => bereit() && !(r._weltOffen().foundry + r._weltOffen().chunks));
            // DER HARTE FALL IST DER FALL (die Spur trägt erst der Verkehr der Stadt, `_verkehrAufSpur`): der Stand liegt in der
            // Bahn eines Wagens (ohne Rand: seine Kapsel in der gefahrenen Breite) — sonst bricht die Stunde beim Namen
            if (!r._verkehrAufSpur(S, sx, sz, 0))
                throw new Error(
                    `verkehr: der Stand ${sx.toFixed(1)} ${sz.toFixed(1)} (bahn[0] des Messorts) liegt außer der Bahn der Wagen — der Richter prüft den Spieler in ihr`
                );
            // WER NOCH ANKOMMT, STEIGT NICHT EIN (w28-bau-rezept-tuer, `_tickVerkehr`): der Fall des Sprungs, einmal vor dem ersten —
            // der erste Wagen parkt, sein Fahrer steigt aus (`_verkehrAussteigen` sofort, wie im Sprung: am Werk, sein Ziel das Werk),
            // seine Ankunft steht aus; ein Takt des Verkehrs darf ihn nicht ans Steuer setzen. Bis hier stieg er ein und verbrauchte
            // die erste Fahrt seines Wagens mit der Lage von vor dem Sprung (VK-V 3 von 3 Läufen im Dorf des Bau-Rezepts, Bild 0).
            // Der Sprung danach stellt jeden Wagen und jeden Leib neu (f(Same, t)).
            if (!lauf) {
                const W = S.verkehr.wagen[0];
                const b = W.b;
                if (b.amSteuer) r._verkehrAussteigen(S, b, true);
                const vor = [b.ziel, b.da, b.ankunft];
                [b.ziel, b.da, b.ankunft] = [b.orte.werk, true, true];
                r._tickVerkehr();
                Z.einAnkunft = b.amSteuer ? `Fahrer #${b.same >>> 0} in Wagen ${W.nr} (${W.zustand})` : false;
                if (b.amSteuer) r._verkehrAussteigen(S, b, true);
                [b.ziel, b.da, b.ankunft] = vor;
            }
            [st._fixedAccumulator, st._fixedSimTime, i] = [0, 86400 * stunde, i + 8 - (i % 8)];
            // DIE UHREN DER STUNDE BEGINNEN BEI FESTEN ZAHLEN: die Welt-Uhr (`spielZeit`, der Wetter-Zug) am Rand ihres Tags, die
            // Bild-Uhr der Probe (`tMs`) je Lauf weiter vorn in EINER Binade (2^23–2^24 ms: jede Summe des Musters rundet gleich, in
            // jedem Lauf) und weit genug vor jedem Bild davor (der Takt deckelt den Sprung, `TAKT_DECKEL_S`). Bis hier zählte `tMs`
            // ab `performance.now()` beim Start der Seite: die Wanduhr der Probe ging ins letzte Bit jedes Takts (der Gang der
            // Bewohner, `_tickBewohner(delta)`; die Uhr des Tags) und von dort ins Gedränge der Wagen
            tMs = 1e7 + 1e6 * lauf;
            r._weltUhrNeu(86400 * stunde); // die Welt-Uhr der Stunde neu, bestellt bei der Welt (nie in den Zustand)
            for (const h of [stunde + 6, stunde]) {
                r._uhrSetzen((h % 24) / 24, "regler");
                frame(i++);
            }
            // WER NOCH ANKOMMT, TRÄGT KEINEN ORT (stunde-funktion, `_tickBewohner`): nach dem Sprung hat der Kopf vor seiner Ankunft weder
            // Ziel noch Weg noch Stand — sonst liest ihn, wer Platz macht (`_bewohnerPlatz`), als Stand von VOR dem Sprung. Bis hier
            // trug er sie durch die 170 Bilder der Ankunft (stadt-voll 10 Uhr: patrizierhaus #3783414130 trat in Bild 28 der Ankunft
            // anders beiseite als sein Zwilling, VK-V Bild 0 in 7 von 7 Läufen). Ein Name = er trug einen Ort; ungezählt (null) ist ROT
            const ortAlt = S.liste.filter((b) => b.ankunft && (b.ziel || b.weg || b.stand));
            if (ortAlt.length) Z.ankunftOrt ||= `${ortAlt.length} von ${S.liste.filter((b) => b.ankunft).length}: ${ortAlt.slice(0, 3).map((b) => `${b.rolle}#${b.same >>> 0}${b.ziel ? ` ziel ${b.ziel.x.toFixed(2)}/${b.ziel.z.toFixed(2)}` : ""}${b.weg ? ` weg ${b.weg.length}` : ""}${b.stand ? " stand" : ""}`).join(" · ")}`; // prettier-ignore
            else if (S.liste.some((b) => b.ankunft)) Z.ankunftOrt ??= false;
            // DIE SPUR DES ANFANGS (fahrzeug-medium): das Rad sinkt in die Rinne, die Räder und Füße vor ihm traten (`_fahrRad` liest
            // `_trittZahl`) — der Boden trägt die Vorgeschichte (das Gesetz: ein gegangener Weg bleibt über den Sprung der Uhr), die
            // Lage nicht. Jeder Lauf beginnt darum auf dem Feld der Tritte des ersten (der Stand `worldMeta.tritt` und das flüchtige
            // Gedächtnis `_trittSchwach`, wie L8), gelegt NACH den Bildern des Sprungs: deren Sim-Schritte laufen vor dem Sprung
            // (`_loopFixedStep` vor `_tickBewohner`), jeder Wagen fährt dort noch an seiner Lage von davor — im Zwilling die stehende
            // Stadt, im Lauf das Ende des Zwillings. Bis hier lag das Feld vor ihnen: im Zwilling trat Wagen 12 im ersten Bild des
            // Sprungs die Zelle (1966, 738), im Lauf nicht, und in Bild 131 sank Wagen 20 nur im Zwilling dort ein (VK-V). Nach dem
            // Sprung trägt jeder Wagen einen neuen Fahr-Zustand (kein Rad merkt eine Zelle), und kein Leib trägt die Zelle seines
            // letzten Schritts in die Stunde (`_trittMemo`): dieselbe Saat, derselbe Boden, dasselbe Bild.
            Z.spur ??= structuredClone([st.worldMeta.tritt || {}, r._trittSchwach || new Map()]);
            [st.worldMeta.tritt, r._trittSchwach] = structuredClone(Z.spur);
            r._trittMemo = new WeakMap();
            await bis("verkehr: der Anfang", bereit);
            const VK = S.verkehr;
            if (!VK) throw new Error("die Stadt trägt keinen Verkehr");
            // die Stadt ohne Wagen beim Namen (bis hier ein TypeError der Minuten-Probe: der kürzeste Weg von keinem Wagen)
            if (!VK.wagen.length)
                throw new Error(
                    `die Stadt stellt keinen Wagen (Soll ${VK.zahl.soll}, ohne Platz ${VK.zahl.ohnePlatz}, ` +
                        `Wenden ${VK.wenden.size} an ${VK.kp.filter((K) => K.ende).length} Enden, Netz ${Math.round(VK.zahl.laengeM)} m)`
                );
            const m = {
                leib: 0,
                leibOrte: [],
                wagen: 0,
                knapp: [Infinity],
                aussch: [-Infinity],
                ohne: 0,
                ohneOrte: [],
                quer: 0,
                querOrt: null,
                takte: 0,
                ms: 0,
                ...{ fahrt: 0, fahrtWer: null, geh: 0, fahrbahn: 0, bau: 0, bauOrte: [] },
            };
            // DAS NETZ IN SEINER RICHTUNG (`VK.folge`): jeder verbotene Abbieger einer Kreuzung samt dem Täter — die Sperre des Plans
            // (fachwerk `planSperren`), die der Sehne von Spur zu Spur am nächsten liegt, oder die Stufe des Bodens (`zahl.stufen`)
            // —, und jede Strecke, die das Netz in seiner Richtung nicht trägt (außer dem stark zusammenhängenden Teil)
            const FC = globalThis.__fachwerkCore;
            const sperren = FC.planSperren(S.plan, S.ox, S.oz, 0);
            const sperrArt = [].concat(
                (S.plan.slots || []).filter((sl) => sl.obb).map(() => "haus"),
                (S.plan.staende || []).map(() => "stand"),
                (S.plan.brunnen || []).map(() => "brunnen"),
                (S.plan.laternen || []).filter((l) => !l.wand).map(() => "laterne"),
                (S.plan.trees || []).map(() => "baum")
            );
            // das Netz des Gesetzes ohne jede Sperre (dieselben Kreuzungen, nur die Wege): was dort schon verboten ist, trägt der
            // Wendekreis nicht („kein Bogen“); was erst die Sperren verbieten, nennt die Sperre am Weg ohne Sperre
            const N0 = FC.verkehrsNetz({ roads: S.plan.roads, feldwege: S.plan.feldwege }, S.ox, S.oz);
            const verboten = [];
            VK.kp.forEach((K, ki) =>
                (K.verboten || []).forEach((wort) => {
                    const [a, b] = wort.split(">").map((x) => VK.strecken[+x]);
                    if (!a.fahrbar || !b.fahrbar) return;
                    const [p, q] = [
                        (a.b === ki ? a.spur[0] : a.spur[1]).slice(-1)[0],
                        (b.a === ki ? b.spur[0] : b.spur[1])[0],
                    ];
                    // eine Sperre ist der Täter nur, wo sie der Sehne näher liegt als ein halber Wagen samt Abbiege-Rand und Meter;
                    // sonst trägt der Wendekreis keinen Bogen durch die Kreuzung (das Gesetz, kein Bruch des Plans)
                    const sf = VK.zahl.stufen.find((x) => x.wo === `k${ki} ${wort}`);
                    const W0 = N0.kreuzungen[ki] && (N0.kreuzungen[ki].wege || {})[wort];
                    let wer = sf
                        ? `stufe@${Math.round(sf.x)},${Math.round(sf.z)}`
                        : !p || !q
                          ? "spur"
                          : W0
                            ? "?"
                            : "kein Bogen";
                    const weg = W0 && p && q ? [p, ...W0, q] : [];
                    for (let i = 1, best = Infinity; !sf && i < weg.length; i++)
                        for (let t = 0; t <= 1; t += 0.1)
                            sperren.forEach((o, j) => {
                                const [x, z] = [weg[i - 1].x + (weg[i].x - weg[i - 1].x) * t, weg[i - 1].z + (weg[i].z - weg[i - 1].z) * t]; // prettier-ignore
                                const [c, s, dx, dz] = [Math.cos(o.phi), Math.sin(o.phi), x - o.cx, z - o.cz];
                                const d = Math.hypot(Math.max(0, Math.abs(dx * c - dz * s) - o.ex), Math.max(0, Math.abs(dx * s + dz * c) - o.ez)); // prettier-ignore
                                if (d < best)
                                    [best, wer] = [d, `${sperrArt[j]}@${Math.round(o.cx)},${Math.round(o.cz)}`];
                            });
                    verboten.push(`k${ki} ${wort} ${wer}`);
                })
            );
            const ausNetz = VK.strecken.filter(
                (s, si) => s.fahrbar && !(VK.folge[2 * si].length && VK.folge[2 * si + 1].length)
            );
            // DER SIM-TAKT ALS GEZÄHLTE ARBEIT (w28-verkehr-graph; Schöpfer 16.10.: Linsen urteilen Verhalten und Gesetz, nie die
            // Wanduhr des Läufers): `VK.zahl.arbeit` zählt je Blick eines Fahrers die Wagen, die er prüft, und die Schritte des
            // Warte-Graphen — deterministisch wie die Stunde. Die Millisekunden zählt die Probe weiter, geurteilt nur unter `zeit`
            // (ein Band-Gerät). Die Mutante (`mutanteArbeit`): im Blick des Fahrers trägt jede Zelle der Belegung die ganze Stadt —
            // jeder prüft jeden
            const arbeit0 = { ...VK.zahl.arbeit };
            if (o.mutanteArbeit)
                r._verkehrFolge = function (...a) {
                    VK.belegung.get = () => VK.wagen;
                    try {
                        return P._verkehrFolge.apply(this, a);
                    } finally {
                        delete VK.belegung.get;
                    }
                };
            // DER KREIS ZWEIER WAGEN (tages-gesetz 2, `mutanteKreis`): der Rang im Kreis aus Wagen-Kanten steht still
            // (`_verkehrKreisDurch` → null) — im Bogen der Sackgasse vor der Wende 746/573 stehen zwei Entgegenkommende Bug an Bug
            // (stadt-voll 10 Uhr, Kopf 99b234d7: Warte-Kreis „8>9“ ab Sekunde 30)
            if (o.mutanteKreis) r._verkehrKreisDurch = () => null;
            // die Lage des Leibs beim Bau seiner Linie (tages-gesetz 2, der Beweis des Ausscherens): Gier, Ort und ob sie eine Fahrt
            // beginnt (`anfang`) — gelesen in der Zeile „Ausscheren über dem Band“
            r._verkehrLinie = function (S2, W, zuege, anfang) {
                const F0 = W.F;
                const v = P._verkehrLinie.call(this, S2, W, zuege, anfang);
                const F = W.F;
                if (!F || F === F0 || !W.entry) return v;
                const e = W.entry;
                const g0 = e._rideYaw;
                F._bau = [g0 || 0, e.position.x, e.position.z, !!anfang];
                F._rund0 = F.rund.slice();
                return v;
            };
            r._verkehrSchritt = function (dt) {
                const t0 = performance.now();
                P._verkehrSchritt.call(this, dt);
                [m.ms, m.takte] = [m.ms + performance.now() - t0, m.takte + 1];
            };
            // DAS BILD GLEITET (w28-verkehr-bild): je Bild die gezeichnete Lage jedes fahrenden Wagens im Blick (`_verkehrBild`, die
            // gleitende Lage `_verkehrGleit`) gegen den Weg, den sein Tempo in der Zeit dieses Bilds trägt — der größte Ruck [m, Wagen,
            // Probe, Stufe k, m/s] und die gezählten Paare. Ohne Gleiten stand der ferne Wagen k − 1 Bilder und sprang im k-ten; der
            // nahe sprang, wo ein Bild zwei Schritte trug oder keinen (die Bilder des Musters). Die Mutante (`mutanteSprung`): das
            // Bild zeichnet die Sim-Lage (vor dem Schnitt)
            const RK = { max: [0], n: 0, bild: new Map(), vor: new Map() };
            r._verkehrBild = function (e, q) {
                P._verkehrBild.call(this, e, o.mutanteSprung ? undefined : q);
                const L = (!o.mutanteSprung && q) || e.position;
                RK.bild.set(e, [L.x, L.z]);
            };
            const bildRuck = (dt, k) => {
                for (const W of VK.wagen) {
                    const [e, nah] = [W.entry, A.VERKEHR.blickNahM];
                    const L = e && RK.bild.get(e);
                    const vor = RK.vor.get(W);
                    const sicht = W.zustand === "faehrt" && e && e._fahr && (W.d2 < nah * nah || W.imBlick) && e._fahr.speed > 2; // prettier-ignore
                    RK.vor.set(W, sicht && L ? L : null);
                    if (!sicht || !vor || !L) continue;
                    const ruck = Math.abs(Math.hypot(L[0] - vor[0], L[1] - vor[1]) - e._fahr.speed * dt);
                    [RK.n, RK.ueber] = [RK.n + 1, (RK.ueber || 0) + (ruck > 0.05)];
                    if (ruck > RK.max[0]) RK.max = [+ruck.toFixed(3), W.nr, k, W.k, +e._fahr.speed.toFixed(1), W.gleitJetzt ? +W.gleitJetzt.a.toFixed(2) : null, +(dt * 1000).toFixed(1), W.dtAcc > 0 ? +(W.dtAcc * 60).toFixed(1) : 0, W.spur && W.spur.length > 1 ? +((W.spur[W.spur.length - 1].t - W.spur[W.spur.length - 2].t) * 60).toFixed(1) : null]; // prettier-ignore
                }
            };
            // DER VERKEHR IM OHR (w28-verkehr-bild): je Bild die Stimme der Fahrt (`_fahrtKlangTick`) an einem stillen Ausgang
            // (OfflineAudioContext, der Klang des Spiels bleibt aus) — die Stimmen [wenigste, meiste], die Bilder, in denen ein
            // Wagen binnen `ohrM` fährt und keine Stimme klingt (stumm), und die ms je Aufruf (p95; geurteilt nur unter `zeit`). Die
            // Mutante (`mutanteOhr`): das Ohr hört den Verkehr nicht (vor dem Schnitt)
            if (o.mutanteOhr) r._fahrtVerkehr = () => [];
            const sy = st.symphony;
            const KL = { n: [Infinity, 0], stumm: 0, nah: 0, leer: 0, leerWer: null, ms: [], vor: { ctx: sy.ctx, masterGain: sy.masterGain, fahrt: sy.fahrt } };
            const ohrCtx = new OfflineAudioContext(1, 48000, 48000);
            Object.assign(sy, { ctx: ohrCtx, masterGain: ohrCtx.destination, fahrt: null });
            const ohr = (k) => {
                if (k % 2) return; // jedes zweite Bild: die Zahl, nicht jede Stimme
                const t0 = performance.now();
                r._fahrtKlangTick();
                KL.ms.push(performance.now() - t0);
                const n = sy.fahrt ? sy.fahrt.size : 0;
                [KL.n[0], KL.n[1]] = [Math.min(KL.n[0], n), Math.max(KL.n[1], n)];
                const p = st.playerMesh.position;
                const nah = VK.wagen.some((W) => W.zustand === "faehrt" && W.entry && W.entry._fahr && W.entry._fahr.speed > 2 && Math.hypot(W.entry.position.x - p.x, W.entry.position.z - p.z) < o.ohrM); // prettier-ignore
                [KL.nah, KL.stumm] = [KL.nah + nah, KL.stumm + (nah && !n)];
                // DER PLATZ OHNE STIMME (heil-verkehr-ohr): jeder Wagen, den das Ohr unter die `ohrK` nächsten wählt
                // (`_fahrtVerkehr`), klingt — sonst nimmt ein Stummer (der Kriechende an der Haltelinie, |vlong| unter der
                // Schwelle des Abrollens) dem Fahrenden dahinter den Platz: am main 0cff336f fuhr Wagen 12 mit 8 m/s 38–40 m vom
                // Ohr stumm, vier Plätze trugen Wagen ohne Stimme [Bild, Wagen, |vlong| m/s, Platz-Wagen ohne Stimme]
                const wahl = r._fahrtVerkehr(st.playerMesh);
                const ohne = wahl.filter((e) => !(sy.fahrt && sy.fahrt.has(e)));
                if (ohne.length) {
                    KL.leer++;
                    if (!KL.leerWer) KL.leerWer = [k, ...ohne.slice(0, 2).map((e) => [e._verkehrWagen ? e._verkehrWagen.nr : e.id, +Math.abs(e._fahr.vlong).toFixed(3)])]; // prettier-ignore
                }
            };
            const ziele0 = new Map(VK.wagen.map((W) => [W, W.ziele]));
            const stoss0 = { ...VK.zahl.stoss };
            const ort2 = (L) => [Math.round(L.x), Math.round(L.z)];
            // DAS EINE STUFEN-GESETZ (Komposit erbt, Bewegte prüfen) je fahrendem Wagen am Auge der Stufen (`_lodAuge`): zeigt sich
            // sein Fahrer, trägt ihn eine 3D-Stufe (gezeichnet, nie Stufe 2) — „Wagen ohne Bild mit gezeichnetem Fahrer"; gröber,
            // als das Gesetz ihm dort zuweist (`_chooseLODForDistance` mit seiner Hysterese, ohne Bild im Radius des Culls gröber
            // als jede Stufe: 9), obwohl die Stufe des Gesetzes gedockt bereitliegt (kein Laden, ein altes Urteil) — „bewegter
            // Eintrag mit veralteter Stufe" [Nr., Probe, m, Stufe, Soll, Ort x, z, s seit der ersten Probe, die sie veraltet sah —
            // tages-gesetz 2: der Beweis beim Namen]; der Bewegte urteilt im Takt seines Schritts, jede Probe
            // gilt. `nah`: Proben diesseits der Karten-Grenze (thresh12 − Hysterese); ohne sie misst die Probe nichts.
            const [LD, SK] = [A.LOD_DISTANCES, { nah: 0, ohneBild: 0, ohneBildOrte: [], ohneFahrer: 0, ohneFahrerOrte: [], veraltet: 0, veraltetOrte: [] }]; // prettier-ignore
            const veraltetSeit = new Map(); // je Wagen die erste Probe seiner veralteten Stufe (ihr Alter)
            // DER RICHTER VON Leiter mensch.netz.verkehr (pflicht.C#1): DER BEWOHNER AM STEUER — die wenigsten fahrenden Wagen mit einem
            // Bewohner am Steuer in einer Probe [Zahl, Probe, wer nicht fuhr]; DIE WEGE-KARTE — je fahrendem Wagen, ob seine Mitte auf
            // dem Boden liegt, den die Stadt als Weg malt (Straße samt Gehweg, Abbieger, Wende, Platz: der EINE Leser ihrer Formen,
            // `_aufWeg`, den die Natur-Wand liest) [Proben, ab, Orte]; DIE BEWEGUNG — je Wagen der Weg in jeder vollen Minute der Uhr
            // der Bilder der kürzeste [Weg, sein Wagen, volle Minuten, die Minute, der Grund am Kopf seiner Reihe — der Täter beim
            // Namen: `spieler`, ein Bewohner (`leib`), ein Ort, die Ankunft] (die Maße des Richters pflicht.C#1; bis w13-verkehr-heil
            // trug die Linse [die wenigsten, Minute, Weg, Wagen], und der Richter las die Zahl der Wagen als Meter) — der Richter misst
            // beide am SOLL des Gesetzes, nie an den gestellten (an der Stadt des Worts stellte sie 7 von 20, und „7 von 7“ hieß GRÜN);
            // DER FAHRER IM SITZ [Proben, außer der Kabine, je Wagen Probe, Höhe des Sitz-Knochens, Dach]. Die Täter (`o.taeter`):
            // Wagen 0 fährt ohne Fahrer, Wagen 1 steht für die Linse 20 m neben seiner Lage, Wagen 2 1 m hinter Wagen 3, der
            // Sitz-Knochen des ersten gemessenen Fahrers 1,3 m höher (auf dem Dach, wie um 23 Uhr an der Radeon)
            const T = { tr: [0, 0, []], st: [Infinity], weg: new Map(VK.wagen.map((W) => [W, W.weg])), t0: tMs, min: 0, w60: [Infinity], lh: new Map(), lhMax: [0] }; // prettier-ignore
            const [SZ, V1, V2] = [[0, 0], new THREE.Vector3(), new THREE.Vector3()];
            if (o.taeter) VK.wagen[0].b.amSteuer = false;
            // der fünfte Täter: die Stadt fließt nicht um den stehenden Spieler (kein Wagen umfährt ihn) — die Minute nennt ihn
            if (o.taeter) r._verkehrUmfahren = () => false;
            const [abdruck, lagen, zustand] = [[], [], []];
            for (let k = 0; k < sek * 60; k++, i++) {
                const tv = tMs;
                frame(i);
                if (!zwilling) bildRuck((tMs - tv) / 1000, k), ohr(k);
                if (i % 8 === 7) await window.sleep();
                if (k < (o.zwillingS | 0) * 60) {
                    abdruck.push(abdruckJetzt(VK));
                    const zs = zustandJetzt(!!o.zustandWer && (zwilling || !nr));
                    if (zwilling) zustand.push(zs);
                    else if (Z.zustand && !nr && !Z.zstZu) {
                        const zz = Z.zustand[k];
                        const L = S.liste;
                        const neu = new Set();
                        ZNAMEN.forEach((n, f) => {
                            if (n in Z.zst || zs.felder[f] === zz.felder[f]) return;
                            const lies = ZUSTAND[n];
                            const j = zz.werte && lies ? L.findIndex((b, q) => !Object.is(Math.fround(zahl(lies(b))), zz.werte[f * L.length + q])) : -1; // prettier-ignore
                            const wer = j < 0 ? "" : ` ${L[j].rolle}#${L[j].same >>> 0} ${L[j].akt}: ${zz.werte[f * L.length + j]} ↔ ${zahl(lies(L[j]))}`;
                            Z.zst[n] = `${n}@${k}${wer}`;
                            if (j >= 0) neu.add(j);
                        });
                        Z.zstZu = abdruck[k] !== Z.abdruck[k];
                        if (Z.zstZu && k > 0 && zz.werte && Z.zsVor && Z.zsVor.werte)
                            for (const j of [...neu].slice(0, 2)) {
                                const [a, c] = [Z.zustand[k - 1].werte, Z.zsVor.werte];
                                const d = Object.keys(ZUSTAND)
                                    .map((n, f) => [n, a[f * L.length + j], c[f * L.length + j]])
                                    .filter(([, x, y]) => !Object.is(x, y))
                                    .map(([n, x, y]) => `${n} ${x} ↔ ${y}`);
                                Z.zst["vor:" + j] = `${L[j].rolle}#${L[j].same >>> 0} im Bild ${k - 1} davor: ${d.join(", ") || "jedes Feld gleich"}`;
                            }
                        Z.zsVor = zs;
                    }
                    if (zwilling) lagen.push(orteJetzt(VK));
                    else if (Z.abdruck && !nr && !Z.wer && abdruck[k] !== Z.abdruck[k]) {
                        const [A, B] = [lagenJetzt(VK), Z.lagen[k]];
                        const fmt = (v) => (Number.isFinite(v) ? v.toFixed(3) : "-");
                        Z.wer = A.map((a, j) => [a, B[2 * j], B[2 * j + 1]])
                            .filter(([a, x, z]) => a[1] !== x || a[2] !== z)
                            .slice(0, 4)
                            .map(([a, x, z]) => `${a[0]}: ${fmt(x)}/${fmt(z)} ↔ ${fmt(a[1])}/${fmt(a[2])}`);
                        if (A.length * 2 !== B.length) Z.wer.unshift(`${B.length / 2} ↔ ${A.length} Leiber und Wagen`);
                    }
                }
                if (zwilling) continue;
                if (tMs - T.t0 >= 60000 * (T.min + 1) && ++T.min) {
                    const [w, W] = VK.wagen.map((W) => [W.weg - T.weg.get(W), W, T.weg.set(W, W.weg)]).sort((a, b) => a[0] - b[0])[0]; // prettier-ignore
                    // der Täter am Kopf seiner Reihe: wer vor ihm steht (der Wagen, der Halter des Orts, auf den er wartet), bis einer aus
                    // anderem Grund hält (ein Leib — der Spieler oder ein Bewohner —, die Ankunft, ein Ort ohne Halter)
                    let K = W;
                    for (let n = 0; n < 20 && K.grund !== "leib"; n++)
                        K = (K.grund === "wagen" ? K.vorne.O : [...K.reihe].flatMap((z) => z.halter).find((h) => h !== K)) || K; // prettier-ignore
                    if (w < T.w60[0]) T.w60 = [Math.round(w), W.nr, 0, T.min, K.grund === "leib" && !K.wer ? "spieler" : K.grund]; // prettier-ignore
                    T.w60[2] = T.min;
                }
                if (k % 60 === 0) {
                    // DER WARTE-GRAPH (w28-verkehr-graph): je Sekunde, auf wen jeder stehende Wagen wartet (`W.wartet` aus `_verkehrZonen`, `W.wer`), die Kreise beim Namen (`verkehrVerdict`)
                    const G = (T.graph = T.graph || { kreise: new Map(), grund: {}, steht: 0, proben: 0, leiber: {} });
                    G.proben++;
                    const kanten = new Map();
                    // DIE LAGE IM KREIS (tages-gesetz 2): je Wagen bei der ersten Probe seines Kreises Mitte, Gier, Tempo, der vor
                    // ihm [Lücke, quer, Nr.], seine offenen Orte (* hält) und sein Weg auf der Linie — der Kreis zweier Wagen
                    // Bug an Bug hieß bis hier nur „8-wagen > 9-wagen“, ohne Ort
                    const lageImKreis = (nr) => {
                        const W = VK.wagen.find((X) => X.nr === nr);
                        const e = W && W.entry;
                        if (!e) return [nr];
                        const z1 = (v) => +v.toFixed(1);
                        return [nr, z1(e.position.x), z1(e.position.z), Math.round(((e._rideYaw || 0) * 180) / Math.PI), e._fahr ? +e._fahr.vlong.toFixed(2) : null, W.vorne ? [+W.vorne.gap.toFixed(2), +W.vorne.quer.toFixed(2), W.vorne.O.nr] : null, W.zonen.filter((q) => !q.weg).slice(0, 3).map((q) => `${q.Z.art}${q.hat ? "*" : ""}@${Math.round(q.Z.x)}/${Math.round(q.Z.z)}`).join(","), W.F ? `${z1(W.F.s)}/${z1(W.F.lang)}` : null, W.letzter ? W.letzter.art : null]; // prettier-ignore
                    };
                    for (const W of VK.wagen) {
                        if (W.zustand !== "faehrt" || !W.entry || !W.entry._fahr || !(W.entry._fahr.vlong < 0.5)) continue;
                        G.steht++;
                        let a = [];
                        let art = W.grund || "ohne";
                        if (W.grund === "wagen" && W.wer) a = [[W.wer, "wagen", `${Math.round(W.entry.position.x)}/${Math.round(W.entry.position.z)}`]]; // prettier-ignore
                        else if (W.grund === "ort" && W.wartet) {
                            a = W.wartet.auf;
                            art = "ort:" + ([...new Set(a.map((x) => x[1]))].join("+") || "leer");
                        } else if (W.grund === "leib") {
                            const wer = W.wer ? W.wer.seed : "spieler";
                            G.leiber[wer] = (G.leiber[wer] || 0) + 1;
                        }
                        G.grund[art] = (G.grund[art] || 0) + 1;
                        kanten.set(W, a);
                    }
                    const gesehen = new Set();
                    for (const s of kanten.keys()) {
                        const gang = (W, pfad) => {
                            for (const [O, was, wo] of kanten.get(W) || []) {
                                if (O === s) {
                                    const p = pfad.concat([[W.nr, was, wo]]);
                                    const m0 = Math.min(...p.map((x) => x[0]));
                                    const j = p.findIndex((x) => x[0] === m0);
                                    const rot = p.slice(j).concat(p.slice(0, j));
                                    const key = rot.map((x) => x[0]).join(">");
                                    if (!gesehen.has(key)) {
                                        gesehen.add(key);
                                        const K = G.kreise.get(key) || { k0: k, n: 0, wie: rot.map((x) => `${x[0]}-${x[1]}${x[2] ? "(" + x[2] + ")" : ""}`).join(" > "), lage: rot.map((x) => lageImKreis(x[0])) }; // prettier-ignore
                                        K.n++;
                                        K.kL = k;
                                        G.kreise.set(key, K);
                                    }
                                } else if (!pfad.some((x) => x[0] === O.nr) && O.nr !== W.nr && pfad.length < 12)
                                    gang(O, pfad.concat([[W.nr, was, wo]]));
                            }
                        };
                        gang(s, []);
                    }
                }
                if (k % 4) continue;
                const fahrend = VK.wagen.filter((W) => W.zustand === "faehrt" && W.entry);
                const L = fahrend.map(lage);
                const nicht = VK.wagen.filter((W) => !fahrend.includes(W) || !W.b.amSteuer || !W.b.leib);
                if (VK.wagen.length - nicht.length < T.st[0]) T.st = [VK.wagen.length - nicht.length, k, ...nicht.map((W) => [W.nr, W.zustand])]; // prettier-ignore
                // DER BEWOHNER AM STEUER je fahrendem Wagen; die längste Fahrt zu einem Ziel (die Uhr des Wagens seit dem Anfang der
                // Fahrt, `_verkehrAngekommen`); DIE FAHRBAHN: je Gehenden, ob seine Mitte in der Bahn eines Wagens liegt (das EINE
                // Gesetz der Straße, `_verkehrAufSpur` mit dem halben Wagen)
                for (const W of fahrend)
                    if (W.uhr - W.fahrtAb > m.fahrt) [m.fahrt, m.fahrtWer] = [W.uhr - W.fahrtAb, W];
                // DER WAGEN VOR EINEM LEIB (w27-verkehr-leib): je Wagen, wie lange er vor DEMSELBEN Bewohner steht (seine Uhr, Grund
                // `leib`), der längste [s, Wagen, Leib, Ort, Zustand] — die Querung hält ihn ihre Dauer, wer die Bahn nicht verlässt,
                // gibt sie frei (die Mutante: eine Minute hinter einem Stehenden, Selbst-Test VK)
                for (const W of fahrend) {
                    const [b, h] = [W.grund === "leib" && W.entry._fahr.vlong < 0.5 && W.wer, T.lh.get(W)];
                    if (!b || !h || h[0] !== b) T.lh.set(W, b && [b, W.uhr]);
                    else if (W.uhr - h[1] > T.lhMax[0]) T.lhMax = [Math.round(W.uhr - h[1]), W.nr, b.seed, ...ort2(b.leib.position), Math.hypot(b.vx || 0, b.vz || 0) < 0.3 ? "steht" : "geht"]; // prettier-ignore
                }
                for (const b of S.liste)
                    if (b.leib && b.weg && !b.drinnen && !b.amSteuer)
                        [m.geh, m.fahrbahn] = [m.geh + 1, m.fahrbahn + r._verkehrAufSpur(S, b.leib.position.x, b.leib.position.z, -R)]; // prettier-ignore
                const [a, sp] = [r._lodAuge(), st.playerMesh.position];
                for (const [n, W] of fahrend.entries()) {
                    const [e, d] = [W.entry, Math.hypot(L[n].x - a.x, L[n].z - a.z)];
                    const x = L[n].x + (o.taeter && W.nr === 1 ? 20 : 0);
                    if (T.tr[0]++ >= 0 && !r._aufWeg(x, L[n].z, 0)) T.tr[1]++ < 6 && T.tr[2].push([W.nr, ...ort2({ x, z: L[n].z }), k]); // prettier-ignore
                    const sv = r._archIsRendered(e) ? e._servedLod : 9;
                    SK.nah += d < LD.thresh12 - LD.hysteresis;
                    if (W.b.amSteuer && W.b.leib.visible && !(sv < 2))
                        SK.ohneBild++ < 4 && SK.ohneBildOrte.push([W.nr, k, d | 0, sv]);
                    // „Wagen im Bild ohne gezeichneten Fahrer": eine 3D-Stufe trägt den Wagen, sein Leib am Steuer zeigt sich nicht
                    if (W.b.amSteuer && sv < 2 && !W.b.leib.visible)
                        SK.ohneFahrer++ < 4 && SK.ohneFahrerOrte.push([W.nr, k, d | 0, sv]);
                    const soll = r._chooseLODForDistance(
                        d,
                        sv < 9 ? e._lodLevel : undefined,
                        r._lodTreeVisHeight(e) || 0
                    );
                    const im = sv < 9 || Math.hypot(L[n].x - sp.x, L[n].z - sp.z) <= st.architectureCullingRadius;
                    if (im && soll < sv && r._foundryStufeBereit(e, r._foundryPresetForEntry(e), soll)) {
                        if (!veraltetSeit.has(W)) veraltetSeit.set(W, k);
                        SK.veraltet++ < 4 && SK.veraltetOrte.push([W.nr, k, d | 0, sv, soll, ...ort2(L[n]), +((k - veraltetSeit.get(W)) / 60).toFixed(2)]); // prettier-ignore
                    } else veraltetSeit.delete(W);
                    // OHNE SCHLÜSSEL IM ORT: in Kreuzung und Enge keiner, in der Wende keiner, der fährt (wer im Platz auf den
                    // Schlüssel wartet, steht zu Recht in ihr) — bis w4-verkehr-c2 fragte die Probe nur die Kreuzung, und der Wagen,
                    // der ohne Schlüssel in die Enge vor der Wende fuhr, stand dort Bug an Bug mit ihrem Halter
                    // UND KEIN SCHLÜSSEL OHNE DURCHFAHRT: wer unter den Haltern eines Orts steht, hat eine Durchfahrt vor sich, die ihn
                    // hält (`hat`, nicht `weg`) — bis w13-verkehr-heil nahm die Kette den Schlüssel einer gefahrenen Durchfahrt noch
                    // einmal und gab ihn nie ab (stadt-voll 23 Uhr: 2163 Proben, Wagen 7 und 18 an der Enge 980,8/366, Wagen 15
                    // wartete vor ihr bis zum Ende), als „halter" beim Namen
                    for (const Z of VK.zonen) {
                        const halter = Z.halter.includes(W);
                        if (
                            halter
                                ? !W.zonen.some((y) => y.Z === Z && y.hat && !y.weg)
                                : Math.hypot(L[n].x - Z.x, L[n].z - Z.z) < Z.r - 1 &&
                                  (Z.art !== "wende" || e._fahr.speed > 0.3)
                        )
                            m.ohne++ < 6 && m.ohneOrte.push([W.nr, k, halter ? "halter" : Z.art, ...ort2(L[n])]);
                    }
                    if (!haeltAllein(W) && W.F.quer > m.quer) [m.quer, m.querOrt] = [W.F.quer, [W.nr, k, ...ort2(L[n])]];
                    for (const b of S.liste)
                        if (b.leib && !b.drinnen && !b.amSteuer && drin(L[n], b.leib.position.x, b.leib.position.z))
                            m.leib++ < 6 && m.leibOrte.push([b.seed + "|" + W.nr, k, ...ort2(L[n]), W.grund, b.weg ? "geht" : "steht"]); // prettier-ignore
                    // der Spieler zu Fuß ist ein Leib wie jeder Bewohner
                    if (st.player.mountedArch == null && drin(L[n], sp.x, sp.z))
                        m.leib++ < 6 && m.leibOrte.push(["spieler|" + W.nr, k, ...ort2(L[n]), W.grund, "spieler"]);
                    // DER BAU (jeder Wagen, nah wie fern — die Hülle des Fahr-Schritts fährt nur bis `huelleM` vom Spieler): das
                    // Vieleck seiner Hülle an seiner Lage (gestellt vom EINEN Schreiber `_fahrHuelleStellen`) gegen die Boxen im EINEN Struktur-Löser
                    // (`_stepCharacterStructures`, dieselbe Probe wie der Fahr-Schritt, an einer Kopie der Lage); tiefer als 0,05 m
                    // ist eine Berührung — Haus, Laterne, Stand, Brunnen, der Wagen am Platz
                    const hk = e._fahr && Number.isFinite(e._fahr.y) ? r._fahrHuelle(e) : null;
                    if (hk) {
                        const [ry, f] = [e._rideYaw || 0, e._fahr];
                        r._fahrHuelleStellen(hk, Math.sin(ry), Math.cos(ry), -f.steig - f.fNick, f.wank + f.fWank, f.y + hk.stufe, f.y + hk.dach); // prettier-ignore
                        r._stepCharacterStructures({ x: e.position.x, z: e.position.z }, 0, 0, 0, hk);
                        hk.schubQuelle.forEach((q, j) => {
                            // der fahrende Wagen trägt sein Rechteck (oben, `schnitt`): seine Boxen ziehen erst nach (`boxFernM`)
                            if (q?._verkehrWagen && q._verkehrWagen.zustand === "faehrt") return;
                            if (!(Math.hypot(hk.schub[2 * j], hk.schub[2 * j + 1]) > 0.05)) return;
                            m.bau++ < 6 && m.bauOrte.push([W.nr, k, ...ort2(L[n]), q?.type || "insel"]);
                        });
                        hk.schub.length = hk.schubQuelle.length = 0;
                    }
                    // DER FAHRER IM SITZ (sein Leib zeigt sich am Steuer): der Sitz-Knochen (die Mitte beider Hüftgelenke) liegt in der
                    // Kabine — über dem Bauch, unter dem Dach (`_sitzOrt`, exportDrive.huelle), in der Karosserie, wie das Bild sie zeigt
                    // (die gleitende Lage dieses Bilds, `_verkehrGleit`; ohne sie die Sim-Lage)
                    const rig = W.b.amSteuer && W.b.leib.visible && W.b.leib.userData.rig;
                    const so = rig && r._sitzOrt(e);
                    if (so) {
                        const G = W.gleitJetzt;
                        const B = G ? { x: G.x, y: G.y, z: G.z, fx: Math.sin(G.g), fz: Math.cos(G.g) } : { ...L[n], y: e.position.y }; // prettier-ignore
                        const h = V1.addVectors(rig.legL.hip.getWorldPosition(V1), rig.legR.hip.getWorldPosition(V2));
                        const [x, y, z] = [h.x / 2 - B.x, h.y / 2 - B.y + 0.5 + (o.taeter && !SZ[0] ? 1.3 : 0), h.z / 2 - B.z]; // prettier-ignore
                        const innen = y > so.bauch && y < so.dach && Math.abs(x * B.fx + z * B.fz) < W.hl && Math.abs(x * B.fz - z * B.fx) < W.hw; // prettier-ignore
                        if (++SZ[0] && !innen && ++SZ[1] <= 6) SZ.push([W.nr, k, +y.toFixed(2), +so.dach.toFixed(2)]);
                    }
                }
                // DER RAUM ZWISCHEN ZWEI WAGEN (fahrend wie stehend, jede Karosserie gegen jede): das knappste Paar der Stunde
                // [Abstand — negativ: so tief stecken sie ineinander —, Wagen, Probe, Ort, Gründe] und die Proben zweier, die tiefer
                // als 1 cm ineinander stecken. Bis pflicht.C#1 nur die Fahrenden, 5 cm Rand: Wagen 1, 2 und 5 steckten an der Radeon
                // um 10 Uhr bei 828/441 0,1–0,22 m ineinander, Tempo 0; bis w23-verkehr begegneten sich an der Wende 908/289
                // Hineinfahrende und Herausfahrende auf 0,08 m, in jeder Stunde, und der Zug sah „Wagen in Wagen"
                const LA = VK.wagen.filter((W) => W.entry).map((W) => [W, lage(W)]);
                if (o.taeter && LA.length > 3) Object.assign(LA[2][1], { x: LA[3][1].x + LA[3][1].fx, z: LA[3][1].z + LA[3][1].fz }); // prettier-ignore
                for (let a = 0; a < LA.length; a++)
                    for (let b = a + 1, t; b < LA.length; b++) {
                        m.wagen += (t = abstand(LA[a][1], LA[b][1])) < -0.01;
                        if (t < m.knapp[0])
                            m.knapp = [+t.toFixed(2), LA[a][0].nr + "|" + LA[b][0].nr, k, ...ort2(LA[a][1]), LA[a][0].grund, LA[b][0].grund, ...[LA[a], LA[b]].map(([W, L]) => `${W.typ}:${W.zustand}:${(W.entry._fahr ? W.entry._fahr.speed : 0).toFixed(1)}:${(((W.entry._rideYaw || 0) * 180) / Math.PI).toFixed(0)}°:${L.hl.toFixed(2)}×${L.hw.toFixed(2)}@${L.x.toFixed(1)},${L.z.toFixed(1)}`)]; // prettier-ignore
                    }
                // DAS AUSSCHEREN ÜBER DEM BAND (fahrzeug-gattungen 2): die Folge sieht einen anderen in ihrer Bahn, wenn er der Linie
                // näher steht als die halbe Breite samt Ausscheren (`F.rund`) und Raum — so weit ragt der fahrende Leib im Bogen, glaubt
                // sie, aus der Linie. Je fahrendem Wagen (außer im Ort, den er allein hält: `haeltAllein`) jede Ecke seines Rechtecks
                // gegen das Stück seiner Linie um ihn: ragt sie weiter
                // als hw + rund, frisst sie den Raum der Begegnung (`begegnungM`) — das weiteste beim Namen [über dem Band m, Wagen,
                // Gattung, Probe, Ort, rund, Gier gegen die Linie °]. Bis hier galt der Leib als Tangente der Linie (l²·κ/2): der
                // Transporter stand im Umfahren 14,5° schräg zu ihr, seine Ecke ragte über das Band, 0,07 m Wagen an Wagen (23 Uhr).
                // Dazu sein Beweis (tages-gesetz 2): ob er umfährt, wem er im Kreis aus Wagen-Kanten vorbeifährt, sein Weg auf der Linie
                for (const [W, L] of LA) {
                    const F = W.F;
                    if (!F || !F.rund || !(W.entry._fahr && W.entry._fahr.speed > 0.5) || haeltAllein(W)) continue;
                    let [i0, i1] = [F.i, F.i];
                    while (i0 > 0 && F.bogen[i0] > F.s - W.hl - 2) i0--;
                    while (i1 < F.pts.length - 1 && F.bogen[i1] < F.s + W.hl + 2) i1++;
                    for (const [u, w] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
                        const [x, z] = [L.x + L.fx * W.hl * u + L.fz * W.hw * w, L.z + L.fz * W.hl * u - L.fx * W.hw * w];
                        let [bq, bi, bt, rand] = [Infinity, -1, 0, false];
                        for (let i = i0; i < i1; i++) {
                            const [p, q] = [F.pts[i], F.pts[i + 1]];
                            const [dx, dz] = [q.x - p.x, q.z - p.z];
                            const t0 = ((x - p.x) * dx + (z - p.z) * dz) / (dx * dx + dz * dz || 1);
                            const t = Math.max(0, Math.min(1, t0));
                            const d = Math.hypot(x - p.x - dx * t, z - p.z - dz * t);
                            if (d < bq) [bq, bi, bt, rand] = [d, i, Math.atan2(dx, dz), (i === i0 && t0 < 0) || (i === i1 - 1 && t0 > 1)];
                        }
                        // eine Ecke vor dem Anfang der Linie oder hinter ihrem Ende hat keinen Fuß auf ihr (die neue Linie beginnt am
                        // Wagen, `_verkehrLinie`: sein Heck liegt hinter ihrem ersten Punkt) — der Abstand zum Endpunkt wäre seine Länge
                        const ueber = bi < 0 || rand ? -Infinity : bq - W.hw - F.rund[bi];
                        if (ueber > m.aussch[0])
                            m.aussch = [+ueber.toFixed(3), W.nr, W.typ, k, ...ort2(L), +F.rund[bi].toFixed(3), +((((Math.atan2(L.fx, L.fz) - bt) * 180) / Math.PI + 540) % 360 - 180).toFixed(1), W.umfahr ? "umfahr" : "", W.durch ? "durch " + W.durch.O.nr : "", `${F.s.toFixed(1)}/${F.lang.toFixed(1)}`, (W.letzter && W.letzter.art) || "", ...(F._bau ? [+((((F._bau[0] - Math.atan2(F.pts[1].x - F.pts[0].x, F.pts[1].z - F.pts[0].z)) * 180) / Math.PI + 540) % 360 - 180).toFixed(1), +Math.hypot(L.x - F._bau[1], L.z - F._bau[2]).toFixed(2), F._bau[3] ? "anfang" : "weiter", bi, F.i, +F._rund0[bi].toFixed(3)] : [])]; // prettier-ignore
                    }
                }
            }
            for (const n of ["_verkehrSchritt", "_verkehrUmfahren", "_verkehrFolge", "_verkehrBild", "_fahrtVerkehr", "_verkehrKreisDurch", "_verkehrLinie"]) delete r[n];
            if (sy.fahrt) for (const s of sy.fahrt.values()) s.stop(0);
            Object.assign(sy, KL.vor);
            if (zwilling) {
                [Z.abdruck, Z.lagen, Z.zustand] = [abdruck, lagen, zustand];
                continue;
            }
            if (Z.abdruck && !nr) {
                const erst = Z.abdruck.findIndex((x, j) => x !== abdruck[j]);
                aus.vorgeschichte = { stunde, bilder: [Z.abdruck.length, abdruck.length], erst, einAnkunft: Z.einAnkunft ?? null, ankunftOrt: Z.ankunftOrt ?? null, wer: Z.wer || [], zustand: Object.values(Z.zst) };
            }
            // DIE ANKUNFT SIEHT DIE HÜLLE DES WAGENS (`_bewohnerNaechster`: die Frage der Ankunft nach dem Sprung der Uhr und des
            // Platz-Machens, ob ein Leib den Punkt hält): ein Punkt in der Hülle eines fahrenden Wagens, zwischen den Mitten seiner
            // Leiber im Gedränge (`_verkehrImRaster`, Mitte und Bug) und eine Handbreit innen an seiner Flanke, liegt näher als zwei
            // Kapseln. Bis w4-verkehr-c3 maß sie Mitte zu Mitte (dort 1,1 m): die Ankunft stellte den Bewohner in die Hülle des
            // Wagens, der für sie hielt (23 Uhr: 26 Proben „berührt Bewohner“ an EINEM Wagen, in jedem fünften Lauf)
            const KA = 2 * R + 0.01;
            const WA = VK.wagen.find((W) => W.zustand === "faehrt" && W.leiber && W.leiber.every((o) => !o.drinnen));
            let ankunft = { d: null, K: KA };
            if (WA) {
                const [c, b] = [WA.leiber[1].leib.position, WA.leiber[2].leib.position];
                const f = WA.entry._rideYaw || 0;
                const q = WA.hw - 0.05;
                const [x, z] = [(c.x + b.x) / 2 + Math.cos(f) * q, (c.z + b.z) / 2 - Math.sin(f) * q];
                ankunft = { d: +r._bewohnerNaechster(S, null, x, z).toFixed(2), K: KA, wagen: WA.nr };
            }
            // DER MASS-ZWILLING (fahrzeug-gattungen 2): das Maß, mit dem der Verkehr rechnet (`W.hl` · `W.hw`), ist das der Gattung
            // (vehicle-core `exportDrive.huelle` × Größe, hl = max(Bug, −Heck), `_verkehrMass`), je Wagen am Ende der Stunde; wer ein
            // anderes trägt, beim Namen [Wagen, Gattung, hl im Verkehr, hl der Gattung, hw, hw]. Bis hier fror das Stellen das Mittel
            // (Bug − Heck)/2 ein: das Rechteck trug den Bug nicht (4|8 um 23 Uhr: 0,17 m im Rechteck, ein Stoß am Leib)
            const massZwilling = VK.wagen
                .filter((X) => X.entry)
                .map((X) => {
                    const h = r._fahrzeugGesetzFor(X.entry).drive.huelle;
                    const sc = Number.isFinite(X.entry.scale) ? X.entry.scale : 1;
                    const soll = [Math.max(h.noseX, -h.tailX) * sc, h.bw * sc];
                    return [X.nr, X.typ, +X.hl.toFixed(3), +soll[0].toFixed(3), +X.hw.toFixed(3), +soll[1].toFixed(3)];
                })
                .filter(([, , hl, soll, hw, sollW]) => Math.abs(hl - soll) > 0.001 || Math.abs(hw - sollW) > 0.001);
            // DER LEIB IM GEDRÄNGE DECKT DAS RECHTECK (rm2-vk10, `_verkehrImRaster`): jeder Punkt, an dem diese Linse eine Berührung
            // zählt (`drin`: R − 0,1 vom Rechteck des Verkehrs), liegt im Radius `kR` eines Leibs des Wagens im Gedränge — dorthin tritt
            // kein Gehender (die Wache seines Ausweichens). Je fahrendem Wagen am Ende der Stunde, die Leiber vom EINEN Schreiber frisch
            // gelegt: die weiteste Lücke [m (> 0: ungedeckt), Wagen, Gattung, längs, quer]. Bis hier standen die Leiber zwischen Bug
            // und Heck der Gattung, das Rechteck reicht hl = max(Bug, −Heck): an der Ecke vor dem Transporter 0,037 m Lücke — der
            // Gehende wartete dort, der Wagen vor ihm (10 Uhr, 32 Proben „berührt Bewohner“)
            r._verkehrImRaster(S);
            let deckung = null;
            for (const X of VK.wagen) {
                if (X.zustand !== "faehrt" || !X.entry || !X.leiber || X.leiber.some((q) => q.drinnen)) continue;
                const [LX, rr, pkt] = [lage(X), R - 0.1, []];
                for (let a = 0; a <= 90; a += 5)
                    for (const [u, w] of [[1, 1], [1, -1], [-1, 1], [-1, -1]])
                        pkt.push([u * (LX.hl + rr * Math.cos((a * Math.PI) / 180)), w * (LX.hw + rr * Math.sin((a * Math.PI) / 180))]); // prettier-ignore
                for (let x = -LX.hl; x <= LX.hl; x += 0.1) pkt.push([x, LX.hw + rr], [x, -LX.hw - rr]);
                for (let y = -LX.hw; y <= LX.hw; y += 0.1) pkt.push([LX.hl + rr, y], [-LX.hl - rr, y]);
                for (const [x, y] of pkt) {
                    const [px, pz] = [LX.x + LX.fx * x + LX.fz * y, LX.z + LX.fz * x - LX.fx * y];
                    const l = Math.min(...X.leiber.map((q) => Math.hypot(q.leib.position.x - px, q.leib.position.z - pz) - q.kR)); // prettier-ignore
                    if (!deckung || l > deckung[0]) deckung = [+l.toFixed(3), X.nr, X.typ, +x.toFixed(2), +y.toFixed(2)];
                }
            }
            // der Täter der längsten Fahrt beim Namen: sein Grund, sein Ort, wer vor ihm steht (Wagen oder Leib)
            const W = m.fahrtWer;
            const wer = W && [W.nr, W.grund, ...ort2(lage(W)), W.vorne ? W.vorne.O.nr : W.wer && W.wer.seed];
            aus[stunde] = {
                soll: VK.zahl.soll,
                wagen: VK.wagen.length,
                ohnePlatz: VK.zahl.ohnePlatz,
                ohneFahrer: VK.zahl.ohneFahrer,
                ohneNacht: VK.zahl.ohneNacht,
                wenden: VK.wenden.size,
                enden: VK.kp.filter((K) => K.ende).length,
                stufen: VK.zahl.stufen.slice(0, 6),
                fest: VK.wagen.filter((W) => W.festOrt).map((W) => ({ ...W.festOrt, nr: W.nr })),
                stoss: Object.fromEntries(Object.entries(VK.zahl.stoss).map(([k, v]) => [k, v - stoss0[k]])),
                stossBau: [...stossWer].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, n]) => `${k}: ${n}`),
                endeOhne: VK.kp.filter((K) => K.ende && !K.wende).map((K) => [Math.round(K.x), Math.round(K.z)]),
                beruehrt: { leib: m.leib, wagen: m.wagen, bau: m.bau, orte: m.leibOrte, bauOrte: m.bauOrte },
                knapp: m.knapp,
                ausscheren: Number.isFinite(m.aussch[0]) ? m.aussch : null,
                ausscherenRand: A.VERKEHR.begegnungM,
                massZwilling,
                deckung,
                ankunft,
                netz: { verboten, ausNetz: ausNetz.length, irrweg: VK.zahl.irrweg },
                ohneSchluessel: m.ohne,
                ohneOrte: m.ohneOrte,
                querMax: +m.quer.toFixed(2),
                querOrt: m.querOrt,
                msJeSchritt: +(m.ms / Math.max(1, m.takte)).toFixed(3),
                arbeit: Object.fromEntries(["folge", "paare", "kreise", "kreis"].map((k) => [k, VK.zahl.arbeit[k] - arbeit0[k]])),
                stufe: SK,
                bildRuck: { max: RK.max, n: RK.n, ueber: RK.ueber || 0, aufgeschoben: VK.zahl.aufgeschoben || 0 },
                // die Wanduhr der Seite rastert 0,1 ms (nicht isoliert): das p95 ist eine Stufe des Rasters, das Mittel über die Stunde nicht
                ohr: { stimmen: KL.n, nah: KL.nah, stumm: KL.stumm, leer: KL.leer, leerWer: KL.leerWer, ms95: +(KL.ms.sort((a, b) => a - b)[Math.floor(0.95 * (KL.ms.length - 1))] || 0).toFixed(3), msMittel: +(KL.ms.reduce((s, x) => s + x, 0) / Math.max(1, KL.ms.length)).toFixed(4), raster: !self.crossOriginIsolated }, // prettier-ignore
                sek: o.sek,
                ziele: {
                    erreicht: VK.wagen.reduce((s, W) => s + W.ziele - ziele0.get(W), 0),
                    ohne: VK.wagen.filter((W) => W.ziele === ziele0.get(W)).map((W) => W.nr),
                    laengsteS: Math.round(m.fahrt),
                    wer,
                },
                fahrbahn: { geh: m.geh, auf: m.fahrbahn, anteil: +(m.fahrbahn / Math.max(1, m.geh)).toFixed(4) },
                amSteuer: T.st,
                trasse: T.tr,
                weg60: T.w60,
                leibHalt: T.lhMax,
                sitz: SZ,
                wurf: wurf.slice(),
                graph: T.graph && {
                    proben: T.graph.proben,
                    steht: T.graph.steht,
                    grund: T.graph.grund,
                    leiber: Object.entries(T.graph.leiber).sort((a, b) => b[1] - a[1]).slice(0, 6),
                    kreise: [...T.graph.kreise.entries()].sort((a, b) => b[1].n - a[1].n).slice(0, 12).map(([key, K]) => [key, K.n, K.k0, K.kL, K.wie, K.lage]), // prettier-ignore
                    nKreise: T.graph.kreise.size,
                    ende: VK.wagen.map((W) => [W.nr, W.zustand, W.grund, W.entry && W.entry._fahr ? +W.entry._fahr.vlong.toFixed(1) : null, W.ziele, W.wartet ? W.wartet.auf.map((x) => x[0].nr + x[1][0]).join(",") : W.wer ? (W.wer.nr != null ? "w" + W.wer.nr : "L") : ""]), // prettier-ignore
                },
                stand: [+sx.toFixed(2), +sz.toFixed(2)],
            };
        }
        wurfAus();
        stossAus();
        return aus;
    };
    // (2b) T4 DER WECHSEL AM STEILHANG (F1, Kopf von diag-fahr-leben): bergab 8–11 m/s Third → Ego (W + A, Gier ≥ 75°) →
    // Third → Ego (W + D) → Third; je Bild jede zeichnende Stufe (`instSlots`, `instSlotsBand`, starres Blatt) gegen
    // `_archEntryWorldMatrix` × Blatt, der Gleichlauf des Wagens, in Third Azimut · Quer-Ruck · Höhe über seiner Ebene ·
    // `chaseKamera`; dann das erste Bild ohne Sim-Schritt nach dem Wiederaufstieg (der Wagen steht 1 rad gedreht).
    const wechsel = async (reihe) => {
        const steil = window.__weltOrt("hang", { min: 17, max: 32, basis: 3, bergab: [30, 12], rMax: 800 });
        const w = (res.wechsel = {
            gestartet: false,
            ort: steil && [Math.round(steil.x), Math.round(steil.z), steil.neigung],
        });
        if (steil) {
            const ab = steil.gier + Math.PI;
            const sicht0 = st.cameraMode;
            r.setCameraMode("third");
            let e = await setzen("fahrzeug_gt", steil.x, steil.z, ab);
            Object.assign(w, {
                gestartet: !!e,
                stufeM: 0,
                band: 0,
                ego: [],
                nach10: [],
                abV: [],
                abSprung: [],
                abWer: [],
                abFov: [],
            });
            const [M, B, V, U] = [new THREE.Matrix4(), new THREE.Matrix4(), new THREE.Vector3(), new THREE.Vector3()];
            const [gleich, ruck, hoch, spur] = [[], [], [], []];
            const kurs = () => e.rotationY + Math.PI / 2; // Studio-Wagen: Bug +x
            const wink = (a) => Math.round((Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) * 1800) / Math.PI) / 10;
            const pr = e && r._foundryPresetForEntry(e);
            // DER GERITTENE WAGEN TRÄGT SEINE STUFE, BEVOR DER RITT BEGINNT (das EINE Warten, welt-boot `__gebautNach`): die Welt
            // urteilt die Stufe des Gerittenen beim Aufstieg (`mountArchitecture` → `_archBewegt`) und serviert seine L0, sobald
            // sie gebacken ist (`_servedLod`), dazu liegt ihr Band-Partner L1 bereit (`_foundryStufeBereit`). Der Ritt ist ein
            // Takt ohne Warten (`frame`): was zu seinem Beginn nicht gebacken ist, kommt in ihm nie an. Bis hier wartete die Probe
            // nur auf die L1 — sie stand schon, der Wagen trug die Stufe seines Setzens (L1, das Auge der Third-Sicht) und die L0
            // war erst als Band-Partner bestellt; im CI (ein Werk-Faden, Genesis-Ort) kam sie vor dem Ritt nicht: band 0, Stufe L1
            if (e)
                await __gebautNach(e, {
                    fertig: () => e._servedLod === 0 && r._foundryStufeBereit(e, pr, 1),
                    bau: () => r._foundryFlattenFor(e, pr, 1),
                });
            let [i, n, q, ausEgo, fv, wf] = [0, 0, [], false, 0, 0];
            const bild = () => {
                const v = spielerTempo();
                [halt.vor, halt.zurueck] = [v < 8, v > 11];
                frame(i++);
                r._archEntryWorldMatrix(e, M);
                const lod = Number.isFinite(e._servedLod) ? e._servedLod : e._lodLevel;
                const f0 = r._foundryFlattenFor(e, pr, lod);
                const reihe = [[e.instSlots, f0, `L${lod}`]];
                if (e.instSlotsBand && f0 && ++w.band)
                    reihe.push([
                        e.instSlotsBand,
                        r._bandOhneZwilling(r._foundryFlattenFor(e, pr, e._lodBandLevel), f0),
                        `L${e._lodBandLevel} (Band)`,
                    ]);
                for (const [liste, f, wer] of reihe)
                    for (let k = 0; liste && f?.leaves && k < Math.min(liste.length, f.leaves.length); k++) {
                        const g = !f.leaves[k].rad && st.archInstanceGroups.get(liste[k].key);
                        if (!g) continue;
                        V.setFromMatrixPosition(B.fromArray(g.mesh.instanceMatrix.array, liste[k].slot * 16));
                        const d = V.distanceTo(U.setFromMatrixPosition(B.multiplyMatrices(M, f.leaves[k].localMatrix)));
                        if (d > w.stufeM) [w.stufeM, w.stufeWer] = [+d.toFixed(2), wer];
                    }
                const tempo = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]) / ((b[2] - a[2]) / 1000);
                if (spur.push([e.position.x, e.position.z, tMs]) > 11) spur.shift();
                if (spur.length === 11 && tempo(spur[0], spur[10]) > 1)
                    gleich.push(Math.abs(tempo(spur[4], spur[5]) / tempo(spur[0], spur[10]) - 1));
                if (st.cameraMode !== "third") return;
                if (ausEgo) [wf, fv] = [Math.max(wf, Math.abs(st.camera.fov - fv)), st.camera.fov];
                const [c, f] = [st.camera.position, kurs()];
                const [dx, dy, dz] = [c.x - e.position.x, c.y - e.position.y, c.z - e.position.z];
                // gegen das Ziel des Rigs (H3: Gier + driftFolge · Drift) — rutscht der GT quer am Hang, blickt es auf die Fahrt
                if (++n === 10 && ausEgo)
                    w.nach10.push(wink(Math.atan2(-dx, -dz) - f - VC.FAHR.kamera.driftFolge * st._kamChase.dF));
                q.push([dx * Math.cos(f) - dz * Math.sin(f), tMs]);
                if (n > 15) ruck.push(window.__ruckJeBild(q.slice(-3)));
                const o = V.setFromMatrixColumn(M, 1).normalize();
                hoch.push((Math.asin((dx * o.x + dy * o.y + dz * o.z) / Math.hypot(dx, dy, dz)) * 180) / Math.PI);
            };
            const sicht = (s, a, d, k) => {
                [n, q, ausEgo, fv] = [0, [], st.cameraMode === "first", st.camera.fov];
                r.setCameraMode(s);
                [halt.links, halt.rechts] = [a, d];
                if (s === "third") for (let j = 0; j < k; j++) bild();
                else {
                    let [um, g0] = [0, kurs()];
                    for (let j = 0; j < 300 && um < (75 * Math.PI) / 180; j++, g0 = kurs()) {
                        bild();
                        um += Math.abs(Math.atan2(Math.sin(kurs() - g0), Math.cos(kurs() - g0)));
                    }
                    w.ego.push(Math.round((um * 180) / Math.PI));
                }
            };
            try {
                if (e) {
                    const [ux, uz] = [Math.sin(ab), Math.cos(ab)];
                    bahnWache = { sx: steil.x - ux * 30, sz: steil.z - uz * 30, ux, uz, len: 90, quer: 45, n: 0 };
                    sicht("third", false, false, 70);
                    sicht("first", true, false);
                    sicht("third", true, false, 70);
                    sicht("first", false, true);
                    sicht("third", false, true, 70);
                    w.abFov.push(+wf.toFixed(2)); // der Sicht-Wechsel Ego → Third: das Tempo-FOV gleitet wie beim Abstieg
                    // ABSTEIGEN IN VOLLER FAHRT (F1 b), in Third und (aufgesessen, Ego, neu auf ≥ 8,5 m/s) in Ego: der größte Weg der
                    // Kamera und der größte Schritt ihres Sichtfelds (H3: das Tempo-FOV fällt nie in einem Bild) je Bild, 3 Bilder
                    // vor bis 30 nach dem Abstieg
                    // EIN ABSTIEG (`lage` null: aus der Fahrt, wie sie steht; sonst neu am Start-Ort, auf ≥ 8,5 m/s, dann `bilder`
                    // Bilder gelenkt — `lenk` −1 links · +1 rechts — im Tempo-Band des Wechsels)
                    const absteigen = async (s, lage) => {
                        if (lage) {
                            // neu am Start-Ort bergab: der verlassene Wagen rutscht am Gras-Hang weiter, jenseits der Talsohle
                            // stand er hangauf (Gras μ 0,4 klettert keine 20°, fahrzeug.K1)
                            if (e) weg(e);
                            // Third steht VOR dem Aufstieg: ein Aufstieg in Ego merkt die Vor-Sicht (`_mountVorKamera`), und der
                            // Abstieg kehrt zu ihr zurück — ein Sicht-Wechsel, der Schnitt des Orts ist dann Gesetz, kein Sprung
                            r.setCameraMode("third");
                            e = await setzen("fahrzeug_gt", steil.x, steil.z, ab);
                            if (!e) return null;
                            r.setCameraMode(s);
                            tasten(true);
                            for (let j = 0; j < 300 && spielerTempo() < 8.5; j++) frame(i++);
                            // … dann zieht die Maus das Rig in 12 Bildern um `maus` rad um den Wagen (H3, `chaseGreif`) und hält:
                            // der Abstieg fällt in den Griff — die Kamera steht seitlich, der Wagen zwischen ihr und der Flanke
                            for (let j = 0, n = (lage.bilder || 0) + (lage.maus ? 12 : 0); j < n; j++) {
                                const v = spielerTempo();
                                [halt.vor, halt.zurueck, halt.links, halt.rechts] = [v < 8, v > 11, lage.lenk < 0, lage.lenk > 0];
                                if (j >= (lage.bilder || 0)) st.yaw += lage.maus / 12;
                                frame(i++);
                            }
                        }
                        const [c, p] = [st.camera.position, st.camera.position.clone()];
                        let [m, mf, f] = [0, 0, st.camera.fov];
                        // DER TÄTER DES SPRUNGS BEIM NAMEN (front-brand, T4 fiel in der Cloud 3 von 3 mit 8,12 · 10,15 · 10,15 m und
                        // nannte nur die Zahl): der Wurf des Arms je Bild (die Kugel vom Blickziel zur Wunsch-Stelle) wird mitgelesen —
                        // im Bild des größten Wegs stehen sein Halt `t`, der Halt an den Bauten allein `bau` (nur gefragt, wenn der
                        // Wurf hält: der freie Pfad bleibt byte-alt), der Arm danach und der Rest des Übergangs; dazu der Wagen, wie
                        // er im Bild des Abstiegs steht (Stufe, Richtungen seiner Hülle, Nick und Wank in Grad)
                        const [wurfRoh, werk] = [r._fieldRaycast, e];
                        let [wurf, wer, wagen, v] = [null, null, null, 0];
                        r._fieldRaycast = function (sx, sy, sz, ex, ey, ez, o) {
                            const out = wurfRoh.call(this, sx, sy, sz, ex, ey, ez, o);
                            if (o && o.radius > 0 && o.gelaende !== false) {
                                const len = Math.hypot(ex - sx, ey - sy, ez - sz);
                                let [bau, frei] = [1, 1];
                                if (out.t < 1) {
                                    bau = wurfRoh.call(this, sx, sy, sz, ex, ey, ez, { ...o, gelaende: false }).t;
                                    // … und derselbe Wurf OHNE den verlassenen Wagen (`frei` 1 bei `t` < 1: ER hält den Arm)
                                    const b = werk.blockerAABBs;
                                    werk.blockerAABBs = null;
                                    frei = wurfRoh.call(this, sx, sy, sz, ex, ey, ez, o).t;
                                    werk.blockerAABBs = b;
                                }
                                wurf = { t: +out.t.toFixed(3), bau: +bau.toFixed(3), frei: +frei.toFixed(3), len: +len.toFixed(2) };
                            }
                            return out;
                        };
                        // DER GANZE ÜBERGANG: gemessen wird, bis er ruht (der Versatz des Wunschs fort, das verlassene Werk dem Wurf
                        // zurückgegeben, `_kamAb`) — mindestens 3 Bilder vor bis 30 nach dem Abstieg, höchstens 150. `zieht` zählt die
                        // Bilder, in denen der Arm zum verlassenen Werk glitt (er steht unter dem Wurf, der es nicht fragt): die Lage
                        // „der Wagen zwischen Kamera und Flanke" ist damit bewiesen gefahren, nie nur behauptet
                        let [bilder, zieht, armMin] = [0, 0, 1];
                        try {
                            for (let j = 0; j < 33 || (j < 150 && (st._kamVersatz || r._kamAb)); j++, p.copy(c)) {
                                bilder = j + 1;
                                if (j === 3) {
                                    v = +spielerTempo().toFixed(1);
                                    const grad = (x) => (Number.isFinite(x) ? +((x * 180) / Math.PI).toFixed(1) : null);
                                    wagen = {
                                        stufe: r._foundryLodForEntry ? r._foundryLodForEntry(e) : null,
                                        mass: !!e._gestaltMass, // das Maß der gezeichneten Gestalt (ohne es: die Stationen)
                                        nick: grad(e._rideTerrainPitch),
                                        wank: grad(e._rideRoll),
                                        blocker: e.blockerAABBs ? e.blockerAABBs.length : 0,
                                    };
                                    r.dismountArchitecture();
                                }
                                wurf = null;
                                const [s0, y0, d0] = [st._kamSchulter, st._kamSteig, st._kamBodenY];
                                const l0 = st.playerMesh.position.y;
                                frame(i++);
                                if (Number.isFinite(st._kamArm)) {
                                    armMin = Math.min(armMin, st._kamArm);
                                    if (r._kamAb && wurf && st._kamArm < wurf.t - 1e-6) zieht++;
                                }
                                const d = c.distanceTo(p);
                                if (d > m) {
                                    m = d;
                                    const g = st._kamVersatz;
                                    const mm = (a, b) => (Number.isFinite(a) && Number.isFinite(b) ? +(b - a).toFixed(2) : null);
                                    wer = {
                                        j,
                                        arm: Number.isFinite(st._kamArm) ? +st._kamArm.toFixed(3) : null,
                                        ...(wurf || { t: null }),
                                        rest: g ? +g.o.length().toFixed(2) : 0,
                                        // der Drehpunkt im selben Bild: die Schulter (rückt vor einem Bau ein) und sein Aufstieg
                                        schulter: mm(s0, st._kamSchulter),
                                        steig: mm(y0, st._kamSteig),
                                        // der Weg der Kamera in der Höhe, ihr Boden-Deckel im selben Bild, der Leib auf einem Bau
                                        hoch: +(c.y - p.y).toFixed(2),
                                        deckel: mm(d0, st._kamBodenY),
                                        aufBau: st._kapselStruktur === true,
                                        // der Leib selbst im selben Bild (ein Tritt auf eine Stufe hebt ihn in EINEM Sim-Schritt)
                                        leib: mm(l0, st.playerMesh.position.y),
                                    };
                                }
                                mf = Math.max(mf, Math.abs(st.camera.fov - f));
                                f = st.camera.fov;
                            }
                        } finally {
                            r._fieldRaycast = wurfRoh;
                        }
                        // der Wagen steht in jeder Zeile: grün und rot lassen sich vergleichen
                        return {
                            v,
                            sprung: +m.toFixed(2),
                            fov: +mf.toFixed(2),
                            bilder,
                            zieht,
                            armMin: +armMin.toFixed(3),
                            wer: wer && { ...wer, wagen },
                        };
                    };
                    for (const [s, lage] of [
                        ["third", null],
                        ["first", {}],
                    ]) {
                        const a = await absteigen(s, lage);
                        if (!a) throw new Error("T4: der GT des Abstiegs steht nicht");
                        w.abV.push(a.v);
                        w.abWer.push(a.wer);
                        w.abSprung.push(a.sprung);
                        w.abFov.push(a.fov);
                    }
                    bahnWache = null;
                    tasten(false);
                    // das ERSTE Bild nach dem Aufstieg (1 ms, ohne Sim-Schritt; trug es doch einen, steigt er neu auf)
                    for (let j = 0, s0; j < 3 && w.wiederauf == null; j++) {
                        r.dismountArchitecture();
                        e.rotationY += 1;
                        r.mountArchitecture(e);
                        [s0, tMs] = [st._fixedSimTime, tMs + 1];
                        r._gameLoopTick(tMs);
                        if (st._fixedSimTime === s0) w.wiederauf = wink(e.rotationY - r._rittGier(e, e._rideYaw));
                    }
                    weg(e);
                    e = null;
                    // DIE REIHE DER ABSTIEGE (front-brand): der EINE Abstieg oben trifft, was die Kurven-Fahrt davor an Lage
                    // hinterlässt — über fünf Cloud-Läufe drei feste Zustände (0,39 · 8,12 · 10,15 m bei gleichem Tempo), je nach
                    // dem Rest des Sim-Takts, den die Probe erbt. Die Reihe fährt die Klasse: je Lage ein frischer GT vom Start-Ort,
                    // geradeaus oder `bilder` Bilder gelenkt, dann der Abstieg in Third — jede Lage steht mit Tempo, Sprung und Täter
                    w.abReihe = [];
                    if (reihe && reihe.length) {
                        bahnWache = { sx: steil.x - ux * 30, sz: steil.z - uz * 30, ux, uz, len: 90, quer: 45, n: 0 };
                        for (const lage of reihe) {
                            const a = await absteigen("third", lage);
                            if (!a) throw new Error("T4: der GT der Reihe steht nicht");
                            const name = `${lage.lenk < 0 ? "L" : lage.lenk > 0 ? "R" : "G"}${lage.bilder || 0}`;
                            w.abReihe.push({ lage: lage.maus ? `${name} Maus ${lage.maus}` : name, ...a });
                        }
                        if (e) weg(e);
                        tasten(false);
                    }
                }
            } finally {
                bahnWache = null;
                r.setCameraMode(sicht0);
            }
            const pq = (a, p) => (a.sort(aufsteigend), a.length ? +rang(a, p).toFixed(3) : null);
            Object.assign(w, {
                ruckN: ruck.length,
                ruckP95: pq(ruck, 0.95),
                gleichN: gleich.length,
                gleichP95: pq(gleich, 0.95),
            });
            Object.assign(w, { hochN: hoch.length, hochP05: pq(hoch, 0.05) });
        }
    };
    if (expected.nurKette || expected.nurRueck || expected.wegenetz || expected.verkehr || expected.wechsel) {
        try {
            if (expected.wechsel) await wechsel(expected.wechsel.reihe);
            else if (expected.nurRueck) res.rueck = await rueck(expected.rueck);
            else if (expected.verkehr) res.verkehr = await verkehr(expected.verkehr);
            else if (expected.wegenetz) res.wegenetz = await wegenetz(expected.wegenetz);
            else res.kette = await kette(expected.kette);
        } catch (e) {
            res.err = String(e?.stack || e);
        }
        aufraeumen();
        return res;
    }
    try {
        // (1) Der GT geradeaus, W gehalten (Fahrt +x).
        const gt = await gtAmStart();
        res.gt = gt ? fahrt(gt, 240, true) : { gestartet: false };
        // DIE VERTIKALE SIEHT IHRE TÄTER (am lebenden Ritt): (a) der Reiter 0,3 m über dem Sitz, (b) der geerdete Wagen
        // 0,3 m über seinem Boden (im Stand, der Kern nennt ihn geerdet) — je 10 Frames mit einem Eingriff nach dem
        // Ritt-Schritt; die Zählung muss feuern.
        if (gt) {
            const eingriff = (fn, w) => {
                r._rittSchritt = function (dt) {
                    P._rittSchritt.call(this, dt);
                    fn();
                };
                const m = fahrt(gt, 10, w);
                delete r._rittSchritt;
                return m.luft;
            };
            res.luftTaeter = {
                sitz: eingriff(() => {
                    st.playerMesh.position.y += 0.3;
                }, true),
                wagen: (() => {
                    // erst steht er (die Fahrt fällt, 30 Frames ohne Taste: Halt am Stand)
                    if (gt._fahr) {
                        gt._fahr.vlong = 0;
                        gt._fahr.vlat = 0;
                        gt._fahr.yawRate = 0;
                        gt._fahr.vy = 0; // auch die Steig-Rate des Hangs (sonst hüpft er aus dem Stand)
                    }
                    st.playerVel.setValue(0, 0, 0);
                    fahrt(gt, 30, false);
                    return eingriff(() => {
                        if (gt._fahr && !gt._fahr.luft) {
                            gt._fahr.y += 0.3;
                            gt.position.y += 0.3;
                            st.playerMesh.position.y += 0.3;
                        }
                    }, false);
                })(),
            };
        }
        if (gt) weg(gt);
        // (1a) T6 DIE FAHRT DER WELT-ZEIT (fahrt-weltzeit 22.11.): derselbe GT von derselben Linie, W gehalten, genau N Sim-Schritte —
        // (a) über der Karte des Bodens (gewartet, bis sie unter der Bahn steht), (b) als stünde sie noch nicht (`_bodenSichtAt` null:
        // die Welt vor dem Faden des Chunks), (c) im doppelten Bildtakt (33,3 ms: je Bild zwei Sim-Schritte). Strecke und Tempo sind
        // Funktionen der Welt-Zeit, an jedem Gerät dieselben. Bis hier hing die Haftung an der Karte: am main ad4dede4 fuhr der GT an
        // der GTX ohne Karte auf Erde 59,32 m / 23,6 m/s, mit Karte auf Gras 39,62 m / 17,85 m/s. Dazu zwei gepflanzte Täter, die die
        // Linse sehen muss: die Dämpfung je Bild (das Tempo fällt je Bild 1 %, nicht je Sim-Schritt — (a) und (c) gehen auseinander)
        // und das Tor der Karte (ohne Karte Grün 0, der Leser bis 22.11. — (b) geht von (a) weg).
        {
            const N6 = 240;
            const bahn = [0, 15, 30, 45, 60].map((d) => [start.x + d, start.z]);
            const weltFahrt = async ({ ms, ohneKarte, taeterBild, taeterKarte }) => {
                const g = await gtAmStart();
                if (!g) return null;
                // die Karte unter der Bahn: der Wagen steht, die Welt tickt höchstens 600 Bilder, dann urteilt die Linse vakuös
                for (let t = 0; t < 600 && !bahn.every(([x, zz]) => r._bodenSichtAt(x, zz) !== null); t++) {
                    frame(t);
                    await sleep(20);
                }
                const mitKarte = bahn.every(([x, zz]) => r._bodenSichtAt(x, zz) !== null);
                const tausch = {};
                if (ohneKarte) tausch._bodenSichtAt = () => null;
                if (taeterKarte)
                    tausch._bodenGruenUnter = function (x, zz) {
                        const a = {};
                        return this._bodenSichtAt(x, zz, a) === null ? 0 : a.gruen;
                    };
                const tick = r._gameLoopTick; // der Takt des Bilds ist ein Feld der Welt, nicht des Prototyps
                if (taeterBild)
                    tausch._gameLoopTick = function (t) {
                        tick.call(this, t);
                        const v = st.playerVel;
                        v.setValue(v.x() * 0.99, v.y(), v.z() * 0.99);
                    };
                const zurueck = leihe(r, tausch);
                let m = null;
                const ab = nachSchritt(() => {
                    if (z.an && z.schritte === N6) m = { s: +z.simWeg.toFixed(3), v: +spielerTempo().toFixed(3) };
                });
                tasten(true);
                Object.assign(z, { teleport: 0, schritte: 0, luft: 0, simWeg: 0, an: true });
                for (let i = 0; !m && i < 4 * N6; i++) {
                    tMs += ms || MUSTER[i % MUSTER.length];
                    r._gameLoopTick(tMs);
                    raeumen();
                }
                z.an = false;
                tasten(false);
                ab();
                zurueck();
                const haft = g._fahr && g._fahr._haft ? +g._fahr._haft.trocken.toFixed(3) : null;
                weg(g);
                return m && { ...m, mitKarte, haft };
            };
            res.weltzeit = {
                n: N6,
                karte: await weltFahrt({}),
                ohneKarte: await weltFahrt({ ohneKarte: true }),
                takt2: await weltFahrt({ ms: 100 / 3 }),
                taeterBild: [await weltFahrt({ taeterBild: true }), await weltFahrt({ ms: 100 / 3, taeterBild: true })],
                taeterKarte: await weltFahrt({ ohneKarte: true, taeterKarte: true }),
            };
        }
        // (1b) T5 DAS TEMPO DER KAMERA (H3): ein GT aus dem Stand mit W in Third bis 12 m/s, dann zieht die Maus 10 Bilder
        // (state.yaw/pitch wie das mousemove) und lässt los; dazu die FOV-Schreiber über den Absenz-Helfer (__fehlt).
        const sicht5 = st.cameraMode;
        r.setCameraMode("third");
        const g5 = await gtAmStart();
        bilder(120, () => st._kamFovVersatz); // der Übergang des Sichtfelds klingt aus (`_kamFov`)
        if (g5) {
            const m5 = (res.tempo = window.__tempoSpion(VC, st.camera, (z5) => z5 === g5._fahr));
            m5.schreiber = [];
            bahnWache = { sx: start.x, sz: start.z, ux: 1, uz: 0, len: 90, quer: 8, n: 0 };
            tasten(true);
            bilder(400, () => !(g5._fahr.speed >= 12));
            for (let j = 0; j < 110; j++) {
                if (j < 10) [st.yaw, st.pitch] = [st.yaw + 0.12, st.pitch - 0.02];
                frame(j);
            }
            bahnWache = null;
            m5.ende();
            weg(g5);
            for (const o of [P, AnazhRealm])
                for (const k of Object.getOwnPropertyNames(o)) {
                    const f = Object.getOwnPropertyDescriptor(o, k).value;
                    if (typeof f === "function" && !__fehlt(f, /\.fov\s*=(?!=)/)) m5.schreiber.push(k);
                }
            // R2: Z wiederholt ohne Ziel im Blick, ein Rezept-Satz ohne Tempo-Felder
            const [fo, mel, ziel] = [r._foundry, [], [true, false]];
            Object.assign(r, {
                _hasMagnifyingInSight: () => ziel.shift(),
                _bruchMelden: (t) => mel.push(t),
                _foundryPresetFor: () => "k",
            });
            m5.zoom = r.setZoomActive(true) && r.setZoomActive(true);
            r.setZoomActive(false);
            r._foundry = { recipes: { k: { fx: { fahrprofil: { kamera: { dist: 1 } } } } } };
            r._vehicleProfile({ type: "k" });
            m5.laut = mel.some((t) => /fahrprofil\.kamera/.test(t));
            for (const k of ["_hasMagnifyingInSight", "_bruchMelden", "_foundryPresetFor"]) delete r[k];
            r._foundry = fo;
        }
        r.setCameraMode(sicht5);
        // (2) Am Hang ohne Taste: der GT steht bergauf (der Hang der Welt, oben vor der Rückmeldung gesucht).
        if (hang) {
            const gh = await setzen("fahrzeug_gt", hang.x, hang.z, hang.fahrt);
            res.gtHang = gh ? fahrt(gh, 180, false) : { gestartet: false };
            if (gh) weg(gh);
        }
        await wechsel(expected.abReihe); // (2b) T4 der Wechsel am Steilhang
        // (3) Das Pferd: der richtungs-folgende Ritt ohne Lenk-Gesetz (W in Blick-Richtung +x).
        st.yaw = Math.PI / 2;
        const ross = await setzen("reittier_holzross", start.x, start.z, Math.PI / 2);
        res.ross = ross ? fahrt(ross, 180, true) : { gestartet: false };
        if (ross) weg(ross);

        // ═══ S — DIE STATIONEN (Q13) ═══
        const S = (res.stationen = { kern: !!(VC && typeof VC.fahrSchritt === "function") });
        // R — DIE RÄDER IN DER INSTANZ: dieselbe Gerade; W (1,5 s), dann S (Vollbremsung, 1 s), dann W + A. Je
        // Sim-Schritt die Rad-Leaves (`lf.rad`) RELATIV zum Aufbau (dreht, lenkt das Rad?) und der Aufstand (Naben-Mitte − radR
        // gegen den Boden); ohne Rad-Leaves die Rad-Punkte der Aufbau-Matrix (fAx/rAx × ±Spur/2).
        const gR = await gtAmStart();
        if (gR) {
            const preset = r._foundryPresetForEntry(gR);
            const flat = r._foundryFlattenFor(
                gR,
                preset,
                Number.isFinite(gR._servedLod) ? gR._servedLod : gR._lodLevel
            );
            const hu = r._fahrzeugGesetzFor(gR).drive.huelle;
            const radR = hu.radR * (Number.isFinite(gR.scale) ? gR.scale : 1);
            const rad = [];
            // die STEHENDEN Rad-Leaves (R:s — der Bremssattel hängt an der Nabe: er lenkt mit, rollt aber nie)
            const steh = [];
            if (flat && Array.isArray(flat.leaves) && gR.instSlots)
                for (let i = 0; i < flat.leaves.length && i < gR.instSlots.length; i++)
                    if (flat.leaves[i].rad) (flat.leaves[i].rad.dreht ? rad : steh).push({ i, rd: flat.leaves[i].rad });
            let stehRolle = 0;
            const Bu = new THREE.Matrix4();
            const M = new THREE.Matrix4();
            const B = new THREE.Matrix4();
            const Rel = new THREE.Matrix4();
            const v3 = new THREE.Vector3();
            const relStart = new Map();
            let rolle = 0;
            let lenk = 0;
            let lenkHinten = 0;
            let tauchBremse = 0;
            const spalte = [];
            let phase = "w";
            const ab5 = nachSchritt((dt) => {
                r._tickMountedMovement(dt);
                r._archEntryWorldMatrix(gR, B);
                const Binv = B.clone().invert();
                // der Sattel im UNGEFEDERTEN Rahmen der Räder: seine Hoch-Achse bleibt oben (nur der Lenk-Einschlag dreht
                // um sie) — rollt er mit dem Rad, kippt sie um den Rad-Winkel
                r._archEntryWorldMatrix(gR, Bu, true);
                const BuInv = Bu.clone().invert();
                for (const { i } of steh) {
                    const s = gR.instSlots[i];
                    const g = st.archInstanceGroups.get(s.key);
                    if (!g) continue;
                    g.mesh.getMatrixAt(s.slot, M);
                    const e = Rel.multiplyMatrices(BuInv, M).elements;
                    const c = e[5] / Math.max(1e-9, Math.hypot(e[4], e[5], e[6]));
                    stehRolle = Math.max(stehRolle, Math.acos(Math.max(-1, Math.min(1, c))));
                }
                // die Rad-Punkte: Naben-Mitte je Ecke (Rad-Leaf) oder der Rad-Punkt der Aufbau-Matrix (starr)
                const punkte = [];
                if (rad.length) {
                    for (const { i, rd } of rad) {
                        const s = gR.instSlots[i];
                        const g = st.archInstanceGroups.get(s.key);
                        if (!g) continue;
                        g.mesh.getMatrixAt(s.slot, M);
                        v3.setFromMatrixPosition(M);
                        punkte.push({ front: rd.front, x: v3.x, y: v3.y - radR, z: v3.z });
                        // relativ zum Aufbau: die Achse z (Rolle um sie) und die Gier der Nabe (Lenkung)
                        Rel.multiplyMatrices(Binv, M);
                        const key = rd.ecke;
                        const e = Rel.elements;
                        const yAchse = [e[4], e[5], e[6]];
                        if (!relStart.has(key)) relStart.set(key, yAchse);
                        const y0 = relStart.get(key);
                        const c =
                            (y0[0] * yAchse[0] + y0[1] * yAchse[1] + y0[2] * yAchse[2]) /
                            (Math.hypot(...y0) * Math.hypot(...yAchse));
                        rolle = Math.max(rolle, Math.acos(Math.max(-1, Math.min(1, c))));
                        if (phase === "a") {
                            // Gier der Nabe im Aufbau: die Achse z des Rades (die Drehachse) gegen die Quer-Achse z des Aufbaus
                            const zA = [e[8], e[9], e[10]];
                            const gier = Math.abs(Math.atan2(zA[0], Math.abs(zA[2])));
                            if (rd.front) lenk = Math.max(lenk, gier);
                            else lenkHinten = Math.max(lenkHinten, gier);
                        }
                    }
                } else {
                    for (const ax of [hu.fAx, hu.rAx])
                        for (const sz of [-1, 1]) {
                            v3.set(ax, 0, (sz * hu.spur) / 2).applyMatrix4(B);
                            punkte.push({ front: ax === hu.fAx, x: v3.x, y: v3.y, z: v3.z });
                        }
                }
                let spalt = 0;
                for (const p of punkte) {
                    const d = p.y - hh(p.x, p.z);
                    spalt = Math.max(spalt, Math.abs(d));
                    if (phase === "s" && p.front) tauchBremse = Math.max(tauchBremse, -d);
                }
                spalte.push(spalt);
            });
            tasten(true, false);
            bilder(90);
            phase = "s";
            for (const k of ["vor", "links", "zurueck", "rechts"]) halt[k] = false;
            halt.zurueck = true;
            bilder(40);
            halt.zurueck = false;
            phase = "a";
            tasten(true, true);
            bilder(60);
            tasten(false);
            ab5();
            spalte.sort(aufsteigend);
            S.raeder = {
                leaves: rad.length,
                stehend: steh.length,
                stehRolle,
                rolle,
                lenk,
                lenkHinten,
                tauchBremse,
                spaltP75: spalte.length ? rang(spalte, 0.75) : Infinity,
                spaltMax: spalte.length ? spalte[spalte.length - 1] : Infinity,
            };
            weg(gR);
        }
        // P — DIE KERN-PFLICHT IM SPIEL: ein alter Kern ohne fahrGesetz/fahrEbene muss LAUT brechen
        // (`_kernPflichtBruch`), nie still null liefern (dann ritt der Gesetz-Wagen richtungs-folgend). Die Probe tauscht das
        // Kern-Objekt gegen eine Kopie ohne die beiden Funktionen (wie ein Boot mit altem Kern) und ruft die zwei Leser.
        const gP = await gtAmStart();
        if (gP) {
            const echt = window.__vehicleCore;
            const alt = { ...echt };
            delete alt.fahrGesetz;
            delete alt.fahrEbene;
            const fang = (fn) => {
                try {
                    const v = fn();
                    return v == null ? "null" : "wert";
                } catch (e) {
                    const msg = fehlerText(e);
                    return /KERN-PFLICHT/.test(msg) ? "bruch" : "fehler " + msg.slice(0, 80);
                }
            };
            // KONSUM (P2): beide Leser lesen den echten Kern durch den EINEN Pflicht-Leser
            gP._fahrSatz = null;
            gP._fahrSatzKey = null;
            const leser =
                ruft(() => r._fahrSatz(gP, r._vehicleProfile(gP)), A, "_fahrSchrittGesetz") &&
                ruft(() => r._rittEbene(gP, gP.position.x, gP.position.z, gP._rideYaw), A, "_fahrSchrittGesetz");
            window.__vehicleCore = alt;
            try {
                gP._fahrSatz = null;
                gP._fahrSatzKey = null;
                S.pflicht = {
                    leser,
                    satz: fang(() => r._fahrSatz(gP, r._vehicleProfile(gP))),
                    ebene: fang(() => r._rittEbene(gP, gP.position.x, gP.position.z, gP._rideYaw)),
                };
            } finally {
                window.__vehicleCore = echt;
                // der Wagen steigt mit dem Satz des echten Kerns ab (`_fahr` lebt nur mit dem Satz, siedlung-instanz `_archRadMatrix`):
                // seit das Rad im weichen Boden einsinkt (fahrzeug-medium), federt der stehende Wagen, und der Abstieg zieht seine Räder
                gP._fahrSatz = null;
                gP._fahrSatzKey = null;
                r._fahrSatz(gP, r._vehicleProfile(gP));
            }
            weg(gP);
        }
        // S2 KLIPPE: Anlauf 24 m trocken und eben (≤ 0,3 m je 2 m), dann an einer KANTE binnen 3 m mehr als 3 m und binnen
        // 6 m 6–14 m Fall. Das Kliff kommt aus der Welt (welt-orte `kante`): die nächste Stelle um die Mitte der Welt, dort
        // die schärfste der 8 Richtungen.
        const kOrt = window.__weltOrt("kante", { kanteMin: 3, fall: [6, 14], schritt: 4, rMax: 1600 });
        const kl = kOrt
            ? { x: kOrt.x, z: kOrt.z, fall: kOrt.fall, kante: kOrt.kante, fahrt: kOrt.gier, sx: kOrt.sx, sz: kOrt.sz }
            : null;
        S.klippeOrt = kl;
        // DIE BAHN IST FREI (Fixture der Klippen-Stationen): der gesetzte Wagen stößt einen Remesh seines Chunks an, die Welt
        // streut dort neu ein; vor dem Aufsitzen läuft sie 60 Frames, die Bahn-Wache räumt, was auf dem Anlauf blockt. Der Wagen
        // kommt mit 12 m/s auf einem Weg an (`anfahren`, `strasse`): die Bahn liegt quer 16–45° geneigt, Gras hält quer bis 21,8°
        // (μ 0,4), der Weg bis 35° (fahrzeug.K1) — aus dem Stand rutschte er trotz des Fahrers der Linie 9 m talwärts an der Kante
        // vorbei, auf Gras flog er an einer Welle 80 m weiter mit 0,50 m. Klippen dieser Welt sind Hang-Kanten: im Umkreis 1,6 km
        // liegt keine Bahn flacher als 27,8°.
        const bahnFrei = () => {
            bilder(60);
        };
        if (kl) strasse(kl.sx, kl.sz, kl.fahrt, 24);
        const klippenBahn = (k) => ({
            sx: k.sx,
            sz: k.sz,
            ux: Math.sin(k.fahrt),
            uz: Math.cos(k.fahrt),
            len: 32,
            quer: 6,
            n: 0,
        });
        // DER FAHRER DER LINIE: W und die Lenkung eines Spielers, der auf die Kante zuhält — die Gier zielt auf die Linie
        // (Ziel-Gier = Fahrt − 0,35 · Quer-Abstand, höchstens ±0,6 rad), A dreht die Gier auf, D zurück.
        let gierVor = null;
        const halteLinie = (g, k) => {
            tasten(true);
            const gier = Number.isFinite(g._rideYaw) ? g._rideYaw : k.fahrt;
            const q = (g.position.x - k.sx) * Math.cos(k.fahrt) - (g.position.z - k.sz) * Math.sin(k.fahrt);
            const ziel = k.fahrt - Math.max(-0.6, Math.min(0.6, 0.35 * q));
            const dreh = gierVor === null ? 0 : gier - gierVor;
            gierVor = gier;
            let e = ziel - gier - 3 * dreh;
            e = Math.atan2(Math.sin(e), Math.cos(e));
            if (e > 0.02) halt.links = true;
            else if (e < -0.02) halt.rechts = true;
        };
        if (kl) {
            bahnWache = klippenBahn(kl);
            const g2 = await setzen("fahrzeug_gt", kl.sx, kl.sz, kl.fahrt, bahnFrei);
            if (g2) {
                anfahren(g2, 12, kl.fahrt);
                tasten(true, false);
                gierVor = null;
                let yv = g2.position.y;
                let sprung = 0;
                let luft = 0;
                let schritte = 0;
                const ab2 = nachSchritt(() => {
                    sprung = Math.max(sprung, Math.abs(g2.position.y - yv));
                    yv = g2.position.y;
                    schritte++;
                    if (g2._fahr?.luft) luft++;
                });
                for (let i = 0; i < 420; i++) {
                    halteLinie(g2, kl);
                    frame(i);
                }
                tasten(false);
                bilder(60);
                ab2();
                const unterGrund = g2.position.y - 0.5 - hh(g2.position.x, g2.position.z);
                S.klippe = {
                    sprung,
                    luft,
                    schritte,
                    ueberGrund: unterGrund,
                    fall: kl.fall,
                    wache: bahnWache.n,
                };
                weg(g2);
            }
            bahnWache = klippenBahn(kl);
            // S4 ABSTEIGEN IM FLUG: dieselbe Klippe, W bis der Wagen `STATION.flugM` über dem Boden fliegt, dann absteigen; 240
            // Frames später steht er auf der Ebene seiner Räder (≤ 0,05 m), gefallen ohne Höhen-Sprung > 0,5 m je Sim-Schritt.
            const g4 = await setzen("fahrzeug_gt", kl.sx, kl.sz, kl.fahrt, bahnFrei);
            if (g4) {
                anfahren(g4, 12, kl.fahrt);
                tasten(true, false);
                let hoehe = 0;
                let hoeheMax = -Infinity;
                let luftN = 0;
                let gefahren = 0;
                gierVor = null;
                for (let i = 0; i < 420; i++) {
                    halteLinie(g4, kl);
                    frame(i);
                    gefahren++;
                    hoehe = g4.position.y - 0.5 - hh(g4.position.x, g4.position.z);
                    if (g4._fahr?.luft) {
                        luftN++;
                        hoeheMax = Math.max(hoeheMax, hoehe);
                    }
                    if (g4._fahr?.luft && hoehe >= expected.flugM) break;
                }
                const weg4 =
                    (g4.position.x - kl.sx) * Math.sin(kl.fahrt) + (g4.position.z - kl.sz) * Math.cos(kl.fahrt);
                const diag4 =
                    `Flug ${luftN} Takte, höchstens ${hoeheMax.toFixed(2)} m über dem Grund, Kante ${kl.kante.toFixed(2)} m auf 3 m` +
                    ` · ${weg4.toFixed(1)} m längs der Bahn, ` +
                    `${((g4.position.x - kl.sx) * Math.cos(kl.fahrt) - (g4.position.z - kl.sz) * Math.sin(kl.fahrt)).toFixed(2)} m quer, in ${gefahren} Frames (Kante bei ` +
                    `${Math.hypot(kl.x - kl.sx, kl.z - kl.sz).toFixed(1)} m)` +
                    (bahnWache.typen ? ` · die Wache räumte ${bahnWache.typen.join(", ")}` : "");
                tasten(false);
                const imFlug = !!g4._fahr?.luft;
                r.dismountArchitecture();
                let yv = g4.position.y;
                let sprungAb = 0;
                const ab7 = nachSchritt(() => {
                    sprungAb = Math.max(sprungAb, Math.abs(g4.position.y - yv));
                    yv = g4.position.y;
                });
                bilder(240);
                ab7();
                const eb = r._rittEbene(g4, g4.position.x, g4.position.z, g4._rideYaw);
                const bodenY = eb ? eb.y : hh(g4.position.x, g4.position.z);
                S.absteigen = {
                    diag: diag4,
                    imFlug,
                    hoehe,
                    ueberBoden: g4.position.y - 0.5 - bodenY,
                    sprung: sprungAb,
                    wache: bahnWache.n,
                };
                r.removeArchitecture(g4);
                // das Fenster der Station bleibt 420 Fahr-Frames lang, auch wenn der Wagen früh abhebt: die Welt der folgenden
                // Stationen läuft gleich weit (L8 las nach dem frühen Abstieg 0,3 mm je Bildrate — die Lockstep-Probe fährt,
                // während die Welt noch streamt; benannt offen)
                for (let i = gefahren; i < 420; i++) frame(i);
            }
            bahnWache = null;
        }
        // S3 QUERHANG: 25–40° quer, die Höhenlinie 16 m gerade (Richtung ±20°), trocken; Fahrt längs der Linie, W. Der Querhang
        // aus dem GESETZ (welt-orte `querhang`: Höhe, Land, Nässe — nie die gestreamten Bauten, die je Lauf anders geladen
        // waren: drei Orte, 0,27–0,35 m), angekommen an der stehenden Welt (der Fixpunkt), die Tiere stehen, die Bahn-Wache
        // räumt die Fahrt-Linie von Bauten und Stämmen (wie die Gasse von H) — dieselbe Saat fährt dieselbe Abdrift.
        const qOrt = window.__weltOrt("querhang", { schritt: 4, rMax: 1600 });
        const qh = qOrt ? { x: qOrt.sx, z: qOrt.sz, grad: qOrt.neigung, fahrt: qOrt.gier } : null;
        S.querOrt = qh;
        if (qh) {
            await ankommen(qh.x, qh.z);
            const los3 = tiereStehen();
            bahnWache = { sx: qh.x, sz: qh.z, ux: Math.sin(qh.fahrt), uz: Math.cos(qh.fahrt), len: 24, quer: 4, n: 0 };
            raeumen(); // die Bahn ist frei, ehe der Wagen steht (eine Birke bei −0,5 m stieß ihn je Lauf oder nicht)
            const g3 = await setzen("fahrzeug_gt", qh.x, qh.z, qh.fahrt);
            if (g3) {
                // Die QUER-ABDRIFT talwärts: je Sim-Schritt die Geschwindigkeit quer zum Bug, auf die tiefe Seite gezählt
                // (ohne Quer-Hangabtrieb tötet der Reifen jede Quer-Fahrt: 0) — über genau 110 Sim-Schritte (die
                // Uhr des Gesetzes; 100 Muster-Bilder trugen je nach Rest des Akkumulators 110 oder 111), in der Windstille
                // der Probe — gemessen wird der Quer-Hangabtrieb, nie das Wetter.
                let drift = 0;
                let rest3 = 110;
                const ab3 = nachSchritt((dt) => {
                    if (rest3-- <= 0) return;
                    const ry = gierUnwrap(g3);
                    const lx = Math.cos(ry);
                    const lz = -Math.sin(ry);
                    const x = g3.position.x;
                    const zz = g3.position.z;
                    const steigLinks = (hh(x + lx, zz + lz) - hh(x - lx, zz - lz)) / 2;
                    const v = st.playerVel;
                    drift += (v.x() * lx + v.z() * lz) * -Math.sign(steigLinks) * dt;
                });
                tasten(true, false);
                bilder(200, () => rest3 > 0);
                tasten(false);
                ab3();
                S.quer = { drift, weg: flach(g3.position, qh), wache: bahnWache.n };
                weg(g3);
            }
            los3();
            bahnWache = null;
        }

        // ═══ H — DIE HÜLLE ALS KÖRPER ═══ Auf einer freien, trockenen, flachen Gasse (kein fremder Blocker in
        // ±2,5 m auf 16 m) steht 9 m vor dem Wagen ein Hindernis; der GT fährt mit W hinein. Gemessen: das EINDRINGEN der
        // Wagen-Hülle (exportDrive.huelle, 0,1-m-Raster) in die Blocker-Boxen eines Felsblocks (`stein_block`) und den Leib
        // eines Bären, und der kleinste Abstand am Ende (sonst wäre 0 Eindringen vakuös).
        const gasse = (() => {
            const frei = (x, zz, ux, uz) => {
                for (let s = 0; s <= 16; s += 1) {
                    const px = x + ux * s;
                    const pz = zz + uz * s;
                    const h0 = hh(px, pz);
                    if (!Number.isFinite(h0) || nass(px, pz)) return false;
                    if (s > 0 && Math.abs(h0 - hh(px - ux, pz - uz)) > 0.08) return false;
                    if (Math.abs(hh(px + uz * 2, pz - ux * 2) - hh(px - uz * 2, pz + ux * 2)) / 4 > 0.05) return false;
                }
                for (const e of st.architectures) {
                    if (!e || !e.position || !e.blockerAABBs) continue;
                    if (Math.hypot(e.position.x - x, e.position.z - zz) > 40) continue;
                    for (const b of e.blockerAABBs) {
                        const cx = (b.minX + b.maxX) / 2 - x;
                        const cz = (b.minZ + b.maxZ) / 2 - zz;
                        const l = cx * ux + cz * uz;
                        const q = Math.abs(cx * uz - cz * ux);
                        if (l > -4 && l < 18 && q < 2.5 + Math.max(b.maxX - b.minX, b.maxZ - b.minZ) / 2) return false;
                    }
                }
                return true;
            };
            for (let ring = 0; ring <= 20; ring++)
                for (let k = 0; k < (ring ? 12 : 1); k++) {
                    const x = mo[0] + Math.cos((k * Math.PI) / 6) * ring * 24;
                    const zz = mo[1] + Math.sin((k * Math.PI) / 6) * ring * 24;
                    for (let d = 0; d < 8; d++) {
                        const a = (d * Math.PI) / 4;
                        if (frei(x, zz, Math.sin(a), Math.cos(a)))
                            return { x, z: zz, fahrt: a, ux: Math.sin(a), uz: Math.cos(a) };
                    }
                }
            return null;
        })();
        S.gasse = gasse;
        // H1/H2/H7/H8 (der Wagen gegen Fels, Bär, gedrehte Wände) misst gate:kollision-bild (V) — der Bär quer zur Fahrt für H3
        const quer = Number.isFinite(gasse && gasse.fahrt) ? gasse.fahrt + Math.PI / 2 : 0;
        // H3 — EIN WESEN SCHIEBT KEINEN WAGEN: der GT steht (keine Taste), ein Bär steht 0,5 m tief in seinem Bug (er lief
        // hinein); 60 Frames später darf der Wagen sich nicht bewegt haben (das Ausweichen ist Sache des Wesens).
        if (gasse) {
            const gS = await setzen("fahrzeug_gt", gasse.x, gasse.z, gasse.fahrt);
            if (gS) {
                const h = r._fahrzeugGesetzFor(gS).drive.huelle;
                const { ux, uz } = gasse;
                const x0 = gS.position.x;
                const z0 = gS.position.z;
                const ab = h.noseX;
                const c = tier(x0 + ux * ab, hh(x0 + ux * ab, z0 + uz * ab) + 0.5, z0 + uz * ab, "baer");
                if (c) {
                    // quer zur Fahrt, seine Flanke 0,5 m tief im Bug — gemessen an SEINEM Leib (`_kreaturLeib`, D2)
                    c.rotation.y = quer;
                    const lb = r._kreaturLeib(c, 0, {});
                    const d = h.noseX + lb.radius - 0.5;
                    const cx = x0 + ux * d;
                    const cz = z0 + uz * d;
                    const cy = hh(cx, cz);
                    const halt = () => {
                        c.position.set(cx, cy, cz);
                        c.rotation.y = quer;
                    };
                    const ab6 = nachSchritt(halt, halt);
                    tasten(false);
                    bilder(60);
                    ab6();
                    S.huelleSchub = { weg: Math.hypot(gS.position.x - x0, gS.position.z - z0) };
                    // KONSUM (H5/H6): die Hülle gleitet über die EINE Schleife, Wagen und Tier lösen gegen den EINEN Leib
                    const k = [gS, r._fahrHuelle(gS), gS.position.x, gS.position.z, 0, 0, DT];
                    c.userData._huellenNah = null;
                    S.huelleKonsum = {
                        gleiten: ruft(() => r._fahrHuelleKontakt(...k), r, "_wandGleiten"),
                        leibWagen: ruft(() => r._fahrHuelleKontakt(...k), r, "_kreaturLeib"),
                        leibTier: ruft(
                            () => r._kreaturHuellenKontakt(c, 0, c.position.x, c.position.z),
                            r,
                            "_kreaturLeib"
                        ),
                    };
                    r.removeCreature(c);
                }
                weg(gS);
                // die Kapsel zu Fuß (Schritt 5b) gleitet über dieselbe Schleife
                if (S.huelleKonsum) {
                    st.playerVel.setValue(2, 0, 0);
                    S.huelleKonsum.kapsel = ruft(() => r._stepCharacter(DT, performance.now()), r, "_wandGleiten");
                    st.playerVel.setValue(0, 0, 0);
                }
            }
        }
        // H4 — KEIN SCHUB INS GELÄNDE: die ECHTE Methode `_fahrHuelleKontakt` mit der echten Hülle des GT auf einer
        // synthetischen Welt (ein Objekt mit der Welt als Prototyp): eine senkrechte Gelände-Wand 0,3 m neben der rechten
        // Flanke, ein Kasten überlappt die linke Flanke 0,8 m und schiebt zur Wand hin. Die Hülle darf nicht in die Wand.
        {
            const gT = await gtAmStart();
            if (gT) {
                tasten(false);
                bilder(4);
                const kEcht = r._fahrHuelle(gT);
                if (kEcht) {
                    const k = { ...kEcht, schub: [] };
                    const WX = k.hw + 0.3;
                    const w = Object.create(r);
                    w.state = {
                        architectures: [
                            {
                                id: -7,
                                position: { x: -k.hw - 0.1, y: 0, z: 0 },
                                blockerAABBs: [
                                    {
                                        minX: -k.hw - 1.0,
                                        maxX: -k.hw + 0.8,
                                        minZ: -1,
                                        maxZ: 1,
                                        botY: -1,
                                        topY: 3,
                                        dick: 5,
                                    },
                                ],
                            },
                        ],
                        creatures: [],
                        player: { mountedArch: -1 },
                    };
                    w._terrainColumnContext = () => null;
                    w._fieldSolid = (px) => px > WX;
                    w._fieldGradient = (px, py, pz, o) => {
                        const out = o || {};
                        out.x = -1;
                        out.y = 0;
                        out.z = 0;
                        out.mag = 1;
                        return out;
                    };
                    const ent = { _fahr: { y: 0, steig: 0, wank: 0 }, _rideYaw: 0 };
                    // zehn Schritte nacheinander (der Schub je Schritt ist auf eine Rad-Stufe begrenzt): der Kasten
                    // drückt die Hülle Schritt um Schritt an die Wand, und keiner schiebt sie hinein
                    let x = 0;
                    let schub = 0;
                    let eindringen = 0;
                    for (let i = 0; i < 10; i++) {
                        const o = w._fahrHuelleKontakt(ent, k, x, 0, 0, 0, 1 / 60);
                        if (i === 0)
                            for (let j = 0; j < k.schub.length; j += 2) schub += Math.hypot(k.schub[j], k.schub[j + 1]);
                        x = o.x;
                        eindringen = Math.max(eindringen, o.x + k.hw - WX);
                    }
                    S.huelleHang = { schub, eindringen: Math.max(0, eindringen), x, anWand: WX - (x + k.hw) };
                }
                // H4b — DIE HÜLLE LIEGT MIT DEM BILD (form#2): der GT liegt auf der Flanke (Kipp π/2 · 1,02, die Lage
                // schreibt der EINE Schreiber `_wagenLage`); die Quer-Weite der Hülle (k.pq) gegen die gezeichneten Ecken
                // — Boden UND Dach jeder Ecke in Ruhe durch die Matrix des Bilds (`_archEntryWorldMatrix`), quer projiziert
                const fz = gT._fahr;
                const kL = kEcht && fz && gT._fahrSatz && gT._fahrSatz.kipp ? kEcht : null;
                if (kL) {
                    const vor = [fz.kipp, fz.umgekippt];
                    fz.kipp = (Math.PI / 2) * 1.02;
                    fz.umgekippt = true;
                    r._wagenLage(gT, fz);
                    r._fahrHuelleKontakt(gT, kL, fz.x, fz.z, 0, 0, DT);
                    const M = new THREE.Matrix4();
                    const V = new THREE.Vector3();
                    r._archEntryWorldMatrix(gT, M);
                    const m0 = kL.m0 || kL.m;
                    const spanne = (f, n) => {
                        let [lo, hi] = [Infinity, -Infinity];
                        for (let i = 0; i < n; i++) [lo, hi] = [Math.min(lo, f(i)), Math.max(hi, f(i))];
                        return [lo, hi];
                    };
                    const bild = spanne((i) => {
                        const [j, y] = i < m0 ? [i, kL.ry[i]] : [i - m0, kL.dach];
                        V.set(kL.rl[j], y, -kL.rq[j]).applyMatrix4(M);
                        return (V.x - gT.position.x) * kL.qX + (V.z - gT.position.z) * kL.qZ;
                    }, 2 * m0);
                    const huelle = spanne((i) => kL.pq[i], kL.m);
                    S.huelleLiegt = {
                        kipp: fz.kipp,
                        bild,
                        huelle,
                        fehl: Math.max(Math.abs(bild[0] - huelle[0]), Math.abs(bild[1] - huelle[1])),
                    };
                    [fz.kipp, fz.umgekippt] = vor;
                    r._wagenLage(gT, fz);
                }
                weg(gT);
            }
        }

        // ═══ L — DIE ORTE DER LEBEN-SCHAU ═══
        // An GENAU den Orten der Leben-Schau, mit ihrem Tempo und ihrer Gier, durch den echten Sim-Schritt. Je Sim-Schritt:
        // `unter` — die Ebene der Räder (der Kern selbst: fahrEbene an der Lage und Gier des Stands, um das Einsinken im weichen
        // Boden, `zf.einsinken` — dieselbe Ebene, auf die fahrStand den Wagen legt; ohne sie zählte die Rinne der Spur als
        // „unter dem Gesetz“: Dorf-Hangfuß 0,060 m, 45 Schritte, genau das Einsinken) über der Höhe des Wagens, solange er nicht
        // fliegt; `schub` — was der Kontakt-Löser die Lage über die eigene Fahrt hinaus versetzte.
        const VCl = window.__vehicleCore;
        const lebenFahrt = async (L, n) => {
            // die Welt um den Ort steht (die Chunks und ihre Streu — der Glutbrunnen ist Welt-Genese)
            st.playerMesh.position.set(L.ort[0], hh(L.ort[0], L.ort[1]) + 2, L.ort[1]);
            bilder(240);
            const ziel = L.ziel ? L.ziel() : true;
            const gL = await setzen("fahrzeug_gt", L.start[0], L.start[1], L.gier);
            if (!gL) return null;
            for (const cr of (st.creatures || []).slice())
                if (cr?.position && Math.hypot(cr.position.x - L.ort[0], cr.position.z - L.ort[1]) < 30)
                    r.removeCreature(cr);
            const m = {
                ziel: !!ziel,
                unterMax: 0,
                unterN: 0,
                sinkMax: 0,
                schubMax: 0,
                kontakte: 0,
                vor: -Infinity,
                yMin: Infinity,
            };
            m.y0 = gL._fahr ? gL._fahr.y : NaN;
            const zug = {};
            const PC = r._stepCharacter;
            r._stepCharacter = function (delta, ct) {
                const p = st.playerMesh.position;
                zug.x0 = p.x;
                zug.z0 = p.z;
                zug.vx = st.playerVel.x();
                zug.vz = st.playerVel.z();
                zug.dt = Math.min(0.1, Math.max(0.0001, delta));
                PC.call(this, delta, ct);
                const s = Math.hypot(p.x - (zug.x0 + zug.vx * zug.dt), p.z - (zug.z0 + zug.vz * zug.dt));
                // nur eine VERSETZUNG zählt (eine Wand nimmt die eigene Fahrt zurück: die Lage bleibt hinter x0 + v·dt)
                const zurueck = Math.hypot(p.x - zug.x0, p.z - zug.z0) <= Math.hypot(zug.vx, zug.vz) * zug.dt + 1e-6;
                zug.schub = zurueck ? 0 : s;
            };
            // die Höhe unter dem Gesetz am STAND selbst (Lage und Gier, an denen der Kern die Ebene stellt — die Kräfte
            // danach rücken die Lage um v·dt vor)
            const standRoh = VCl.fahrStand;
            VCl.fahrStand = function (zf, G, boden, dt) {
                const sx = zf.x;
                const sz = zf.z;
                const syaw = zf.yaw;
                const aus = standRoh.call(this, zf, G, boden, dt);
                if (zf === gL._fahr && dt > 0 && !zf.luft && Number.isFinite(zf.y)) {
                    const eb = VCl.fahrEbene(G, boden, sx, sz, syaw, zf.einsinken);
                    if (eb) {
                        const u = eb.y - zf.y;
                        m.sinkMax = Math.max(m.sinkMax, zf.einsinken > 0 ? zf.einsinken : 0);
                        m.unterMax = Math.max(m.unterMax, u);
                        if (u > 0.05) m.unterN++;
                    }
                }
                return aus;
            };
            const abF = nachSchritt(
                () => {
                    const fz = gL._fahr;
                    if (!fz || !Number.isFinite(fz.y)) return;
                    m.schubMax = Math.max(m.schubMax, zug.schub);
                    if (zug.schub > 1e-3) m.kontakte++;
                    // wie weit der Wagen längs seiner Fahrt über den Ort hinaus kam
                    m.vor = Math.max(
                        m.vor,
                        (gL.position.x - L.ort[0]) * Math.sin(L.gier) + (gL.position.z - L.ort[1]) * Math.cos(L.gier)
                    );
                    m.yMin = Math.min(m.yMin, fz.y);
                },
                () => {
                    zug.schub = 0;
                }
            );
            anfahren(gL, L.v0, L.gier);
            const x0 = gL.position.x;
            const z0 = gL.position.z;
            tasten(true, false);
            bilder(n);
            tasten(false);
            r._stepCharacter = PC;
            abF();
            VCl.fahrStand = standRoh;
            m.weg = Math.hypot(gL.position.x - x0, gL.position.z - z0);
            weg(gL);
            return m;
        };
        // L1 DER HANGFUSS: 9,3 m/s vom Hang über den Fuß an eine Feuerstelle (`glutbrunnen`) — Soll: ihre flache Box schiebt
        // den Wagen nie auf höheren Grund, die Höhe friert nie ein. Die Feuerstelle setzt der Mensch, nie das Feld
        // (landmarken-geologie: bis hier fuhr die Probe mit Gier 92,3° an den nächsten Glutbrunnen, den das Glut-Feld am
        // Dorf-Messort warf, 101 je 0,2 km²) — die Probe setzt sie als Werk an den Hangfuß der Welt am Dorf-Messort (welt-orte
        // `hangfuss`, spec/profiband/haushalt.json `dorf`, `expected.dorf`); der Wagen kommt vom Hang (Start 5,6 m, Spieler 3,1 m
        // vor ihr längs der Fahrt). Kein Hangfuß → vakuös, laut.
        const D = expected.dorf;
        await ankommen(D.x, D.z);
        const fuss = window.__weltOrt("hangfuss", { mitte: [D.x, D.z], rMax: 200, schritt: 3 });
        let G = null;
        if (fuss) {
            const y = hh(fuss.x, fuss.z) + 0.5;
            const o = { silent: true, precise: true, id: "fahr-hangfuss-feuerstelle" };
            G = r.spawnArchitecture("glutbrunnen", { x: fuss.x, y, z: fuss.z }, o);
            if (G) await werkGebaut(G);
        }
        const gierL1 = fuss ? fuss.gier + Math.PI : 0; // die Fahrt vom Hang zum Fuß (`gier` der Suche zeigt auf den Hang)
        const vor = (d) => [G.position.x - Math.sin(gierL1) * d, G.position.z - Math.cos(gierL1) * d];
        S.hangfuss = G
            ? await lebenFahrt(
                  {
                      ort: vor(3.1),
                      start: vor(5.6),
                      gier: gierL1,
                      v0: 9.3,
                      ziel: () => (st.architectures.includes(G) ? G : null),
                  },
                  150
              )
            : { ziel: false, kontakte: 0, fehlt: fuss ? "die Feuerstelle steht nicht am Hangfuß" : "kein Hangfuß am Dorf-Messort" };
        if (G && st.architectures.includes(G)) r.removeArchitecture(G);
        // L3–L5 DER STOSS: der GT fährt mit W aus 9 m Anlauf in der freien Gasse auf ein Hindernis, das NICHT gehalten wird.
        // Kontakt = der erste Schritt, in dem der Kontakt-Löser Lage oder Fahrt nahm (`z.kontakt`); gemessen: die Fahrt davor
        // und danach (die kleinste in den 8 Schritten danach: Rückprall), der Weg des Getroffenen längs der Fahrt, die
        // Stoß-Ereignisse (`_stossEreignis`) und der Kamera-Ruck.
        const stossProbe = async (h) => {
            if (!gasse) return null;
            const gS = await setzen("fahrzeug_gt", gasse.x, gasse.z, gasse.fahrt);
            if (!gS) return null;
            const { ux, uz } = gasse;
            for (const cr of (st.creatures || []).slice())
                if (
                    cr?.position &&
                    Math.hypot(cr.position.x - (gasse.x + ux * 8), cr.position.z - (gasse.z + uz * 8)) < 30
                )
                    r.removeCreature(cr);
            const ziel = await h.setzen(gS.position.x + ux * 9, gS.position.z + uz * 9);
            if (!ziel) {
                weg(gS);
                return null;
            }
            const p0 = h.lage(ziel);
            const m = {
                kontakt: -1,
                vVor: 0,
                vNach: 0,
                vMinNach: Infinity,
                schritte: 0,
                ereignisse: 0,
                ruck: 0,
                ohneAnnaeherung: 0,
                ohneWer: {}, // der Partner je Stoß ohne Annäherung
                erster: null, // der erste Kontakt: wer, unter welchem Winkel, wie weit vor dem Ziel
                gasseTiere: 0, // die meisten Tiere zugleich in der Gasse (3 m quer, −3…12 m längs)
                gasseArten: [],
            };
            let schrittEv = []; // die Stoß-Partner dieses Sim-Schritts
            const nenne = (w) => schrittEv.push(w);
            // DIE ANNÄHERUNG je Stoß des eigenen Wagens: die Fahrt in die Berührung (vor dem Löser) gegen die Geschwindigkeit
            // des Gegners längs derselben Normalen (Leib: Steuer-Schritt + getragener Stoß; Wagen: sein Fahr-Zustand).
            let vEin = null;
            const HKroh = r._fahrHuelleKontakt;
            r._fahrHuelleKontakt = function (entry, k, x0, z0, vx, vz, ...rest) {
                const alt = vEin;
                vEin = entry === gS ? { x: vx, z: vz } : null;
                try {
                    return HKroh.call(this, entry, k, x0, z0, vx, vz, ...rest);
                } finally {
                    vEin = alt;
                }
            };
            const annaeherung = (gx, gz, nx, nz, wer) => {
                if (vEin && !(vEin.x * nx + vEin.z * nz > gx * nx + gz * nz + 1e-6)) {
                    m.ohneAnnaeherung++;
                    m.ohneWer[wer] = (m.ohneWer[wer] || 0) + 1;
                }
            };
            const KSroh = r._kreaturStoss;
            r._kreaturStoss = function (c, nx, nz, dv) {
                const ud = c.userData;
                const sw = ud._steuer;
                const sv = ud._stossV;
                const v = sw && Number.isFinite(sw.v) ? sw.v : 0;
                const wer = "Tier " + (ud.soul || c.name || "?");
                if (vEin) nenne(wer);
                annaeherung(
                    (v ? Math.sin(sw.gier) * v : 0) + (sv ? sv.x : 0),
                    (v ? Math.cos(sw.gier) * v : 0) + (sv ? sv.z : 0),
                    nx,
                    nz,
                    wer
                );
                return KSroh.call(this, c, nx, nz, dv);
            };
            const WSroh = r._fahrWagenStoss;
            r._fahrWagenStoss = function (e, G, dvx, dvz) {
                const d = Math.hypot(dvx, dvz);
                const f = e._fahr;
                const fahrt = f && Number.isFinite(f.vlong) && Number.isFinite(f.yaw);
                const wer = "Wagen " + (e.type || "?") + (e === gS ? " (der eigene)" : "");
                if (vEin) nenne(wer);
                if (d > 0)
                    annaeherung(
                        fahrt ? f.vlong * Math.cos(f.yaw) - f.vlat * Math.sin(f.yaw) : 0,
                        fahrt ? -f.vlong * Math.sin(f.yaw) - f.vlat * Math.cos(f.yaw) : 0,
                        dvx / d,
                        dvz / d,
                        wer
                    );
                return WSroh.call(this, e, G, dvx, dvz);
            };
            const evRoh = r._stossEreignis;
            if (typeof evRoh === "function")
                r._stossEreignis = function (...a) {
                    m.ereignisse++;
                    nenne(`Ereignis Δv ${Number.isFinite(a[1]) ? a[1].toFixed(2) : "?"}`);
                    return evRoh.apply(this, a);
                };
            st._landImpactPending = 0;
            let vPrev = 0;
            const abF = nachSchritt(
                () => {
                    const v = st.playerVel.x() * ux + st.playerVel.z() * uz;
                    m.ruck = Math.max(m.ruck, st._landImpactPending || 0);
                    if (m.kontakt < 0 && vPrev > 2 && z.kontakt) {
                        m.kontakt = m.schritte;
                        m.vVor = vPrev;
                        m.vNach = v;
                        m.vMinNach = v;
                        // wer, unter welchem Winkel (Fahrt gegen die Richtung zum Ziel), wie weit vor dem Ziel (längs der Gasse)
                        const pz = h.lage(ziel);
                        const wx = pz.x - gS.position.x;
                        const wz = pz.z - gS.position.z;
                        const vx2 = st.playerVel.x();
                        const vz2 = st.playerVel.z();
                        const cw = (vPrev * (wx * ux + wz * uz)) / Math.max(1e-9, Math.hypot(wx, wz) * Math.abs(vPrev));
                        m.erster = {
                            mit: schrittEv.length ? schrittEv.join(" + ") : "der Löser ohne Stoß",
                            winkel: +((Math.acos(Math.max(-1, Math.min(1, cw))) * 180) / Math.PI).toFixed(1),
                            abstand: +(wx * ux + wz * uz).toFixed(2),
                            quer: +Math.abs(wx * uz - wz * ux).toFixed(2),
                            vQuer: +Math.abs(vx2 * uz - vz2 * ux).toFixed(2),
                        };
                    } else if (m.kontakt >= 0 && m.schritte - m.kontakt <= 8) m.vMinNach = Math.min(m.vMinNach, v);
                    // die Gasse: Tiere, die während der Probe hineinkommen
                    let n = 0;
                    for (const cr of st.creatures || []) {
                        if (!cr || !cr.position) continue;
                        const dx = cr.position.x - gasse.x;
                        const dz = cr.position.z - gasse.z;
                        const l = dx * ux + dz * uz;
                        if (l < -3 || l > 12 || Math.abs(dx * uz - dz * ux) > 3) continue;
                        n++;
                        const art = cr.userData?.soul || "?";
                        if (!m.gasseArten.includes(art)) m.gasseArten.push(art);
                    }
                    m.gasseTiere = Math.max(m.gasseTiere, n);
                    if (h.je) h.je(ziel);
                    vPrev = v;
                    m.schritte++;
                },
                () => {
                    schrittEv = [];
                }
            );
            tasten(true, false);
            bilder(150);
            tasten(false);
            abF();
            if (typeof evRoh === "function") delete r._stossEreignis;
            delete r._fahrHuelleKontakt;
            delete r._kreaturStoss;
            delete r._fahrWagenStoss;
            if (!Number.isFinite(m.vMinNach)) m.vMinNach = m.vNach;
            const p1 = h.lage(ziel);
            m.zielWeg = (p1.x - p0.x) * ux + (p1.z - p0.z) * uz;
            weg(gS);
            h.weg(ziel);
            return m;
        };
        S.stossFels = await stossProbe({
            setzen: (x, zz) => {
                const b = r.spawnArchitecture(
                    "stein_block",
                    { x, y: hh(x, zz) + 0.5, z: zz },
                    { silent: true, precise: true }
                );
                return b?.blockerAABBs?.length ? b : null;
            },
            lage: (b) => ({ x: b.position.x, z: b.position.z }),
            weg: (b) => r.removeArchitecture(b),
        });
        S.stossWagen = await stossProbe({
            setzen: async (x, zz) => {
                const e = r.spawnArchitecture(
                    "fahrzeug_gt",
                    { x, y: hh(x, zz) + 0.5, z: zz },
                    { silent: true, precise: true, rotationY: gasse.fahrt - Math.PI / 2 }
                );
                if (!e) return null;
                await werkGebaut(e);
                return e.blockerAABBs?.length ? e : null;
            },
            lage: (e) => ({ x: e.position.x, z: e.position.z }),
            weg: (e) => r.removeArchitecture(e),
        });
        S.stossBaer = await stossProbe({
            setzen: (x, zz) => {
                // Größe 1 (die Gestalt-Masse wächst mit der Größe hoch drei: ein Bär der Größe 2 wiegt 2,7 t, mehr als der GT)
                const c = tier(x, hh(x, zz) + 0.5, zz, "baer", 1);
                if (!c) return null;
                c.position.set(x, hh(x, zz), zz);
                c.rotation.y = gasse.fahrt + Math.PI / 2; // quer zur Fahrt, die Flanke zum Bug
                r.assignCreatureTask(c, "wait");
                // Der Bär steht still: nur der Stoß bewegt ihn.
                if (!A.__steuerLos) A.__steuerLos = tiereStehen();
                return c;
            },
            lage: (c) => ({ x: c.position.x, z: c.position.z }),
            weg: (c) => {
                if (A.__steuerLos) (A.__steuerLos(), delete A.__steuerLos);
                r.removeCreature(c);
            },
        });
        // K3 (physik.K3) DER FREIE KÖRPER (`_freiSchritt`), gemessen am Zustand des Lösers: (1) 5 Kisten fallen gestapelt in der
        // Gasse (10 cm Spalt, Gier und Versatz fest): bis alle schlafen, ihr Weg 3 s danach; wach (ohne Schlaf) ihr Weg von 2 bis
        // 4 s; die untere am Boden, jede auf der darunter (Höhen-Abstand der Schwerpunkte weniger beider halber Höhe). (2) das Fass
        // ist ein Hindernis der Stoß-Probe: der größte Winkel seiner Achse zur Lotrechten. Mutanten: Schwere 0, ohne Stoß.
        if (gasse) {
            const stapel = (wach) => {
                const [x, zz] = [gasse.x + gasse.ux * 12, gasse.z + gasse.uz * 12];
                const K = [0, 1, 2, 3, 4].map(
                    (k) =>
                        r.spawnArchitecture(
                            "kiste",
                            { x: x + 0.03 * Math.sin(k), y: hh(x, zz) + 0.6 + 0.7 * k, z: zz },
                            { silent: true, precise: true, rotationY: k * 1.3 }
                        )._frei
                );
                const lage = () => K.map((k) => k.p.slice());
                const o = { m: K[0].m, ruheS: null, zittern: 0 };
                let [a, t0] = [null, tMs];
                bilder(
                    wach ? 120 : 240,
                    () => (
                        o.ruheS === null && K.every((k) => k.schlaf) && ([o.ruheS, a] = [(tMs - t0) / 1000, lage()]),
                        true
                    )
                );
                bilder(
                    a || wach ? 180 : 0,
                    () => (
                        (a = a || lage()),
                        (o.zittern = Math.max(
                            o.zittern,
                            ...K.map((k, j) => Math.hypot(...k.p.map((v, d) => v - a[j][d])))
                        )),
                        true
                    )
                );
                o.boden = K[0].p[1] - K[0].hy - r._koerperBodenUnter(K[0].p[0], K[0].p[1], K[0].p[2]);
                o.fugen = K.slice(1).map((k, j) => k.p[1] - K[j].p[1] - k.hy - K[j].hy);
                for (const k of K) r.removeArchitecture(k.e, { still: true });
                return o;
            };
            const [FREI, schwere] = [A.FREI, st.gravity];
            S.frei = { kisten: stapel(false) };
            A.FREI = Object.freeze({ ...FREI, ruheS: Infinity });
            S.frei.wachZittern = stapel(true).zittern;
            A.FREI = FREI;
            r.dslEffects.gravity([0]); // die Schwere über das Wort der Welt (DSL `gravity`), nie in den Zustand
            S.frei.schwerelos = stapel(false);
            r.dslEffects.gravity([schwere]);
            // (3) DAS FASS FÄLLT (same.physik.koerper#1): aus 4,5 m auf weichem Grund neben der Gasse (der erste Punkt der Ringe 4–63 m, dessen
            // Grund `_kontaktStoffAt` Gras oder Erde nennt; die Welt der Linse trägt kein Gras), gedreht 0,3 — die Zeit von der Landung bis zum Schlaf, im Löser
            // (`_freiSchritt`, FIXED_DT). Die Mutante: ohne Rollwiderstand der Stoffe (`_rollWiderstand` 0).
            const fassFall = () => {
                let ort = null;
                const [nah, gesehen] = [[], {}];
                for (let k = 0; k < 480 && !ort; k++) {
                    const [d, a] = [4 + (k >> 3), (k * Math.PI) / 4 + (k >> 3) * 0.37];
                    const [x, zz] = [gasse.x + d * Math.sin(a), gasse.z + d * Math.cos(a)];
                    const g = hh(x, zz);
                    const stoff = Number.isFinite(g) && !nass(x, zz) ? r._kontaktStoffAt(x, zz, g) : "nass";
                    gesehen[stoff] = (gesehen[stoff] || 0) + 1;
                    if (stoff !== "gras" && stoff !== "erde") continue; // weicher Grund (E 5·10⁷ der Stoff-Tafel)
                    nah.length = 0;
                    r._blockerNahe(x, zz, 3, -Infinity, nah); // offener Grund: kein Bau binnen 3 m
                    if (!nah.some((e) => (e.blockerAABBs || []).some((b) => r._boxAbstand2(b, x, zz) <= 9))) ort = { x, zz, g };
                    else gesehen.verbaut = (gesehen.verbaut || 0) + 1;
                }
                if (!ort) return { boden: null, ruheS: null, crr: null, gesehen };
                const e = r.spawnArchitecture(
                    "fass",
                    { x: ort.x, y: ort.g + 4.5, z: ort.zz },
                    { silent: true, precise: true, rotationY: 0.3 }
                );
                const K = e._frei;
                const o = { boden: r._kontaktStoffAt(ort.x, ort.zz, ort.g), ruheS: null, crr: null, anstiegJ: 0 };
                // die Energie des Körpers (Bewegung, Drehung im Rahmen, Lage): nach der Landung wächst sie nie — ein Anstieg über ihr
                // Tief ist ein Löser, der Arbeit erfindet (der wandernde Fuss am stehenden Fass: +18 J in 8 s)
                const energie = () => {
                    const [R, w] = [K.R, K.w];
                    let e = 0.5 * K.m * (K.v[0] ** 2 + K.v[1] ** 2 + K.v[2] ** 2) + K.m * Math.abs(schwere) * K.p[1];
                    for (let j = 0; j < 3; j++) e += (0.5 * (R[j] * w[0] + R[3 + j] * w[1] + R[6 + j] * w[2]) ** 2) / K.invI[j];
                    return e;
                };
                let [t, tLand, tief] = [0, null, Infinity];
                for (let i = 0; i < 600 && o.ruheS === null; i++) {
                    r._freiSchritt(A.FIXED_DT);
                    t += A.FIXED_DT;
                    let mn = Infinity;
                    for (let j = 1; j < K.pw.length; j += 3) mn = Math.min(mn, K.pw[j]);
                    if (tLand === null && mn - r._koerperBodenUnter(K.p[0], mn + 0.5, K.p[2]) <= A.FREI.spalt) tLand = t;
                    if (tLand !== null && t - tLand >= 0.5) {
                        const e = energie();
                        tief = Math.min(tief, e);
                        o.anstiegJ = Math.max(o.anstiegJ, Math.round((e - tief) * 100) / 100);
                    }
                    if (tLand !== null && K.schlaf) o.ruheS = Math.round((t - tLand) * 1000) / 1000;
                }
                o.crr = K.grund ? K.grund.roll : null;
                r.removeArchitecture(e, { still: true });
                return o;
            };
            S.frei.fassFall = fassFall();
            r._rollWiderstand = () => 0;
            S.frei.fassFallOhneRoll = fassFall();
            delete r._rollWiderstand;
            // (4) DIE LUFT (same.physik.flug#1): ein Steinwürfel 0,1 m und eine Federn-Platte 0,25 × 0,003 × 0,05 m aus 1,5 m mit
            // 10 m/s unter 45° längs der Gasse, in stiller Luft (der Wind am Ort 0) — die Weite bis zum Grund gegen die Rechnung
            // m dv/dt = −m g − ½ ρ c_w A |v| v (ρ der EINEN Luft vehicle:FAHR.luft, c_w Würfel 1,05, Platte quer 1,17); dazu die
            // Feder im Wind 2 m/s längs der Bahn (sie fliegt weiter). Die Mutante: ohne Luft (`_freiLuftPacken` leer).
            const wurf = (wind) => {
                const windAt = r._windAt;
                r._windAt = (x, zz, t, aus) =>
                    Object.assign(aus || {}, { x: gasse.ux, z: gasse.uz, ms: wind, staerke: 0, boe: 1, form: 1 });
                const [g, h0, v0, c45, rho] = [-st.gravity, 1.5, 10, Math.SQRT1_2, A._fahrSchrittGesetz().vc.FAHR.luft.rho];
                const g0 = hh(gasse.x, gasse.z);
                const plan = (name, stoff, sx, sy, sz) => ({
                    name, label: name, frei: true, builtIn: false,
                    parts: [{ shape: "box", material: stoff, size: { x: sx, y: sy, z: sz }, position: { x: 0, y: sy / 2, z: 0 } }],
                });
                const werfe = (bp, cw, fl) => {
                    st.blueprints[bp.name] = bp;
                    const e = r.spawnArchitecture(bp.name, { x: gasse.x, y: g0 + 3, z: gasse.z }, { precise: true, silent: true });
                    const K = e._frei;
                    K.p.set([gasse.x, g0 + h0, gasse.z]);
                    K.v.set([v0 * c45 * gasse.ux, v0 * c45, v0 * c45 * gasse.uz]);
                    K.w.fill(0);
                    r._freiWecken(K);
                    K.grund = null;
                    r._freiLage(K);
                    let [t, weite] = [0, null];
                    for (let i = 0; i < 480 && weite === null; i++) {
                        r._freiSchritt(A.FIXED_DT);
                        t += A.FIXED_DT;
                        let [mn, mx, mz] = [Infinity, 0, 0];
                        for (let j = 1; j < K.pw.length; j += 3) if (K.pw[j] < mn) [mn, mx, mz] = [K.pw[j], K.pw[j - 1], K.pw[j + 1]];
                        if (t > 0.1 && K.v[1] <= 0 && mn - r._koerperBodenUnter(mx, mn + 0.5, mz) <= A.FREI.spalt)
                            weite = (K.p[0] - gasse.x) * gasse.ux + (K.p[2] - gasse.z) * gasse.uz;
                    }
                    // die Rechnung (1 ms), bis die Unterkante den Grund der Gasse erreicht
                    let [x, y, vx, vy] = [0, h0 + g0, v0 * c45, v0 * c45];
                    for (let i = 0; i < 20000; i++) {
                        const k = (0.5 * rho * cw * fl * Math.hypot(vx, vy)) / K.m;
                        [vx, vy] = [vx - k * vx * 0.001, vy - (g + k * vy) * 0.001];
                        [x, y] = [x + vx * 0.001, y + vy * 0.001];
                        if (vy < 0 && y - K.hy <= hh(gasse.x + x * gasse.ux, gasse.z + x * gasse.uz)) break;
                    }
                    r.removeArchitecture(e, { still: true });
                    delete st.blueprints[bp.name];
                    const R3 = (v) => (Number.isFinite(v) ? Math.round(v * 1000) / 1000 : null);
                    return { weite: R3(weite), rechnung: R3(x), abwPct: weite === null ? null : R3((100 * Math.abs(weite - x)) / x) };
                };
                try {
                    return {
                        stein: werfe(plan("k3_wurf_stein", "stein", 0.1, 0.1, 0.1), 1.05, 0.01),
                        feder: werfe(plan("k3_wurf_feder", "federn", 0.25, 0.003, 0.05), 1.17, 0.0125),
                    };
                } finally {
                    r._windAt = windAt;
                }
            };
            S.frei.luft = wurf(0);
            S.frei.luftWind = wurf(2);
            r._freiLuftPacken = (K, X, x) => (X[x + 38] = X[x + 41] = X[x + 42] = 0);
            S.frei.ohneLuft = wurf(0);
            delete r._freiLuftPacken;
            // (4b) DER PREIS DES WINDS (same.physik.flug#1): 20 Steinwürfel fallen 30 Sim-Schritte (die Uhr `_simZeit` läuft) — der
            // Löser fragt `_windAt` nur, wenn ein Körper FREI.luft.windM quer weiter steht oder die Uhr FREI.luft.windS weiter ist:
            // höchstens 20 · (⌈30 dt / windS⌉ + 1) Fragen. Die Mutante: ohne das Merken (`K.wind` je Schritt leer) fragt jeder je
            // Schritt (vorher, main 7e73426e: 200 fallende Kisten 1,84 ms je Schritt, 0,46 ohne Luft).
            const windPreis = (merken) => {
                const [windAt, t0, F, dt] = [r._windAt, st._simZeit, A.FREI.luft, A.FIXED_DT];
                const bp = { name: "k3_wind_preis", label: "k3_wind_preis", frei: true, builtIn: false, parts: [{ shape: "box", material: "stein", size: { x: 0.1, y: 0.1, z: 0.1 }, position: { x: 0, y: 0.05, z: 0 } }] }; // prettier-ignore
                st.blueprints[bp.name] = bp;
                const E = [];
                let lesen = 0;
                try {
                    for (let i = 0; i < 20; i++) {
                        const [x, zz] = [gasse.x + gasse.ux * (4 + (i % 5) * 0.5), gasse.z + gasse.uz * (4 + (i % 5) * 0.5) + Math.floor(i / 5) * 0.5];
                        E.push(r.spawnArchitecture(bp.name, { x, y: hh(x, zz) + 30, z: zz }, { precise: true, silent: true }));
                    }
                    r._windAt = function (...a) {
                        lesen++;
                        return windAt.apply(this, a);
                    };
                    for (let k = 0; k < 30; k++) {
                        st._simZeit = (Number.isFinite(st._simZeit) ? st._simZeit : 0) + dt;
                        if (!merken) for (const e of E) e._frei.wind = null;
                        r._freiSchritt(dt);
                    }
                } finally {
                    r._windAt = windAt;
                    st._simZeit = t0;
                    for (const e of E) r.removeArchitecture(e, { still: true });
                    delete st.blueprints[bp.name];
                }
                return { lesen, soll: 20 * (Math.ceil((30 * dt) / F.windS - 1e-9) + 1), koerper: E.length, schritte: 30 };
            };
            S.frei.windPreis = windPreis(true);
            S.frei.windPreisOhneMerken = windPreis(false);
            // (4c) DER BALL (same.physik.flug#2): ein Fußball Gr. 5 (Kugel ⌀ 0,22 m, Leder, Wand 3,5 mm, Innendruck 0,8 bar) fliegt
            // in stiller Luft 0,5 s mit 25 m/s längs der Gasse, mit Seiten-Drall 8 U/s und ohne — die Querlage gegen die Rechnung
            // mit den Messwerten des Fußballs (Goff & Carré 2009: C_D 0,25, C_L 0,25 bei S 0,2–0,3); dann fällt er aus 2 m auf eine
            // Stein-Platte (Bau 2 × 0,3 × 2 m): seine Stoßzahl √(h / 2 m) gegen die Mitte des FIFA-Bands der harten Fläche (1,35–1,55 m).
            // Der Drall zerfällt bis kurz nach dem Scheitel (0,41 s) um 4–8 % (das Band der Messungen, FREI.luft.drallZerfall).
            // Die Mutanten: ohne Magnus (`_freiLuftPacken` 39 leer), die Stoßzahl EINE Zahl 0,2 (wie main, `_freiPrallZahl`),
            // der Drall ohne Zerfall (43 leer).
            const ball = () => {
                const windAt = r._windAt;
                r._windAt = (x, zz, t, aus) => Object.assign(aus || {}, { x: 1, z: 0, ms: 0, staerke: 0, boe: 1, form: 1 });
                const [g, R, T, v0, W] = [-st.gravity, 0.11, 0.5, 25, 2 * Math.PI * 8];
                const [cx, cz] = [gasse.uz, -gasse.ux];
                const bp = { name: "k3_ball", label: "k3_ball", frei: true, builtIn: false, parts: [{ shape: "sphere", material: "leder", wand: 0.0035, druck: 80000, size: { x: 2 * R, y: 2 * R, z: 2 * R }, position: { x: 0, y: R, z: 0 } }] }; // prettier-ignore
                st.blueprints[bp.name] = bp;
                const los = (x, y, zz, v, w) => {
                    const e = r.spawnArchitecture(bp.name, { x, y: y + 3, z: zz }, { precise: true, silent: true });
                    const K = e._frei;
                    [K.p[0], K.p[1], K.p[2]] = [x, y, zz];
                    K.v.set(v);
                    K.w.set([0, w, 0]);
                    r._freiWecken(K);
                    K.grund = null;
                    r._freiLage(K);
                    return e;
                };
                const R3 = (v) => (Number.isFinite(v) ? Math.round(v * 1000) / 1000 : null);
                try {
                    const g0 = hh(gasse.x, gasse.z) + 3;
                    const quer = (w) => {
                        const e = los(gasse.x, g0, gasse.z, [v0 * gasse.ux, 4, v0 * gasse.uz], w);
                        for (let i = 0; i < Math.round(T / A.FIXED_DT); i++) r._freiSchritt(A.FIXED_DT);
                        const [q, m, kugel] = [(e._frei.p[0] - gasse.x) * cx + (e._frei.p[2] - gasse.z) * cz, e._frei.m, !!e._frei.ball];
                        const wEnde = Math.hypot(e._frei.w[0], e._frei.w[1], e._frei.w[2]);
                        r.removeArchitecture(e, { still: true });
                        return { q, m, kugel, wEnde };
                    };
                    const [mit, ohne] = [quer(W), quer(0)];
                    // die Rechnung (1 ms): längs x, quer q, hoch y; ω = W ŷ, ŷ × u = −u_q x̂ + u_x ĉ
                    const rho = A._fahrSchrittGesetz().vc.FAHR.luft.rho;
                    let [vx, vq, vy, q] = [v0, 0, 4, 0];
                    for (let i = 0; i < Math.round(T / 0.001); i++) {
                        const k = (0.5 * rho * Math.PI * R * R * Math.hypot(vx, vq, vy)) / mit.m;
                        [vx, vq, vy] = [vx + k * (-0.25 * vx - 0.25 * vq) * 0.001, vq + k * (-0.25 * vq + 0.25 * vx) * 0.001, vy + (-g - 0.25 * k * vy) * 0.001];
                        q += vq * 0.001;
                    }
                    // der Abprall auf der Stein-Platte
                    const pb = { name: "k3_platte", label: "k3_platte", builtIn: false, parts: [{ shape: "box", material: "stein", size: { x: 2, y: 0.3, z: 2 }, position: { x: 0, y: 0.15, z: 0 } }] }; // prettier-ignore
                    st.blueprints[pb.name] = pb;
                    const [px, pz] = [gasse.x - 4 * gasse.ux, gasse.z - 4 * gasse.uz];
                    const pe = r.spawnArchitecture(pb.name, { x: px, y: hh(px, pz) + 0.5, z: pz }, { precise: true, silent: true });
                    let top = -Infinity;
                    try {
                        const oben = Math.max(...pe.blockerAABBs.map((b) => b.topY));
                        const e = los(px, oben + 2 + R, pz, [0, 0, 0], 0);
                        let auf = false;
                        for (let i = 0; i < 300; i++) {
                            r._freiSchritt(A.FIXED_DT);
                            if (!auf) auf = e._frei.v[1] > 0;
                            else if (e._frei.v[1] < 0) break;
                            else top = Math.max(top, e._frei.p[1] - R - oben);
                        }
                        r.removeArchitecture(e, { still: true });
                    } finally {
                        r.removeArchitecture(pe, { still: true });
                        delete st.blueprints[pb.name];
                    }
                    const [eW, eB] = [Math.sqrt(Math.max(0, top) / 2), Math.sqrt(1.45 / 2)];
                    return {
                        kugel: mit.kugel,
                        ablenkung: R3(mit.q - ohne.q),
                        rechnung: R3(q),
                        ablenkAbwPct: R3((100 * Math.abs(mit.q - ohne.q - q)) / q),
                        prallH: R3(top),
                        prallAbwPct: R3((100 * Math.abs(eW - eB)) / eB),
                        zerfallPct: R3(100 * (1 - mit.wEnde / W)),
                    };
                } finally {
                    r._windAt = windAt;
                    delete st.blueprints[bp.name];
                }
            };
            S.frei.ball = ball();
            const luftPacken = r._freiLuftPacken;
            r._freiLuftPacken = function (K, X, x, rho) {
                luftPacken.call(this, K, X, x, rho);
                X[x + 39] = 0;
            };
            S.frei.ballOhneMagnus = ball();
            delete r._freiLuftPacken;
            r._freiPrallZahl = (A_, B, zb, aus) => ((aus[0] = 0.2), (aus[1] = Infinity), aus);
            S.frei.ballPrallEins = ball();
            delete r._freiPrallZahl;
            r._freiLuftPacken = function (K, X, x, rho) {
                luftPacken.call(this, K, X, x, rho);
                X[x + 43] = 0;
            };
            S.frei.ballOhneZerfall = ball();
            delete r._freiLuftPacken;
            // (4d) DAS TAUCHEN (same.physik.flug#3): Würfel 0,3 m aus Holz (ρ 720), Eis (917) und Stein (2650) fallen aufrecht aus
            // 0,2 m in stilles Wasser mit ≥ 1,5 m Säule am See der Welt (`__wasserOrte`, gesucht um seine Mitte), 10 s Sim-Schritt:
            // ihre Tauchtiefe (Spiegel der EINEN Wasser-Wahrheit − Unterkante, gemittelt über die letzten 4 s) gegen ρ / ρ_Wasser ·
            // Kante (die Stoff-Tafel); der Stein liegt auf dem Grund. Die Mutante: der Löser ohne Wasser (`_freiWasserPacken`: 44
            // leer) — der Holz-Würfel sinkt wie main b3740dd5 auf den Grund.
            const tauch = async () => {
                const see = (await window.__wasserOrte({ mess: mo })).see;
                let ort = null;
                for (let ring = 0; see && ring <= 60 && !ort; ring++)
                    for (let k = 0; k < Math.max(1, ring * 6) && !ort; k++) {
                        const w = (k / Math.max(1, ring * 6)) * Math.PI * 2;
                        const [x, zz] = [see.x + Math.cos(w) * ring * 3, see.z + Math.sin(w) * ring * 3];
                        const tief = (d) => r._koerperWasser(x + d, zz + d, hh(x + d, zz + d)) - hh(x + d, zz + d);
                        if ([-1, 0, 1].every((d) => tief(d) >= 1.5 && !r._waterFlowAt(x + d, zz + d))) ort = { x, z: zz, g: hh(x, zz), sp: r._koerperWasser(x, zz, hh(x, zz)) };
                    }
                if (!ort) return { fehlt: see ? `kein stilles Wasser mit ≥ 1,5 m Säule um den See ${Math.round(see.x)}/${Math.round(see.z)}` : "kein See in der Welt (`__wasserOrte`)" };
                const [kante, dt, rhoW] = [0.3, A.FIXED_DT, r._stoff("wasser").rho];
                const R3 = (v) => (Number.isFinite(v) ? Math.round(v * 1000) / 1000 : null);
                const wurf = (stoff) => {
                    const name = "k3_tauch_" + stoff;
                    st.blueprints[name] = { name, label: name, frei: true, builtIn: false, parts: [{ shape: "box", material: stoff, size: { x: kante, y: kante, z: kante }, position: { x: 0, y: kante / 2, z: 0 } }] }; // prettier-ignore
                    const e = r.spawnArchitecture(name, { x: ort.x, y: ort.sp + 0.2, z: ort.z }, { precise: true, silent: true });
                    try {
                        const K = e._frei;
                        [K.p[0], K.p[1], K.p[2]] = [ort.x, ort.sp + 0.2 + kante / 2, ort.z];
                        K.v.fill(0);
                        K.w.fill(0);
                        r._freiWecken(K);
                        K.grund = null;
                        r._freiLage(K);
                        let [summe, n] = [0, 0];
                        for (let i = 0; i < Math.round(10 / dt); i++) {
                            r._freiSchritt(dt);
                            if (i >= Math.round(6 / dt)) [summe, n] = [summe + r._koerperWasser(K.p[0], K.p[2], ort.g) - (K.p[1] - kante / 2), n + 1];
                        }
                        const [tiefe, soll] = [summe / n, (r._stoff(stoff).rho / rhoW) * kante];
                        return { tiefe: R3(tiefe), soll: R3(soll), abwPct: R3((100 * Math.abs(tiefe - soll)) / soll), ueberGrund: R3(K.p[1] - kante / 2 - ort.g) };
                    } finally {
                        r.removeArchitecture(e, { still: true });
                        delete st.blueprints[name];
                    }
                };
                return { saeule: R3(ort.sp - ort.g), holz: wurf("holz"), eis: wurf("eis"), stein: wurf("stein") };
            };
            S.frei.tauch = await tauch();
            r._freiWasserPacken = (K, X, x) => (X[x + 44] = -Infinity);
            S.frei.tauchOhneWasser = await tauch();
            delete r._freiWasserPacken;
            // (4e) DAS SEGEL (same.physik.flug#3 „Segelboot fährt am Wind, nicht gegen ihn (Polar-Form)“): das Boot des Anlegers mit
            // Segel (`ANLEGER.boot`, Stempel welle 0,1 · last · segel 1) liegt am Ort des Tauchens im Wasser, wie der Wirt es legt
            // (`_fahrBoden`: die Wasserlinie seines Rumpfs) und fährt den EINEN Fahr-Schritt des Wagens (`_wagenSchritt`: Tiefe,
            // Haftung und Wind des Wirts; der Wind ist für die Probe fest 3 m/s aus +x — `_fahrWind` geliehen); die Lage bleibt
            // (das Laufband: der Ort trägt dasselbe Wasser), die Fahrt läuft. Gerudert ohne Wind 40 s, gesegelt je Kurs zum Wind
            // 0 · 45 · 90 · 135 · 180° 60 s aus dem Stand, der Steuermann hält den Kurs (Ruder −3 × Abweichung): das Tempo gemittelt
            // über die letzten 15 s. Die Mutante: der Fahr-Satz ohne Rumpf (`_fahrSatz` von main) — das Boot gleitet auf Reifen.
            const segel = async (ohneRumpf) => {
                const see = (await window.__wasserOrte({ mess: mo })).see;
                const t = S.frei.tauch;
                if (!t || t.fehlt || !see) return { fehlt: "kein Ort des Tauchens" };
                const A2 = A.ANLEGER,
                    { vc } = A._fahrSchrittGesetz();
                let ort = null;
                for (let ring = 0; ring <= 60 && !ort; ring++)
                    for (let k = 0; k < Math.max(1, ring * 6) && !ort; k++) {
                        const w = (k / Math.max(1, ring * 6)) * Math.PI * 2;
                        const [x, zz] = [see.x + Math.cos(w) * ring * 3, see.z + Math.sin(w) * ring * 3];
                        if (r._koerperWasser(x, zz, hh(x, zz)) - hh(x, zz) >= 1.5 && !r._waterFlowAt(x, zz)) ort = { x, z: zz };
                    }
                if (!ort) return { fehlt: "kein Wasser mit 1,5 m Säule" };
                const e = r.spawnArchitecture(A2.boot, { x: ort.x, y: hh(ort.x, ort.z) + 0.5, z: ort.z }, { precise: true, silent: true, studioOv: { welle: 0.1, last: A2.last, segel: 1 } }); // prettier-ignore
                try {
                    const prof = r._vehicleProfile(e);
                    if (ohneRumpf) prof.rumpf = null;
                    e._fahrSatz = null;
                    const G = r._fahrSatz(e, prof);
                    const boden = r._fahrBoden(e);
                    let U = 0;
                    r._fahrWind = () => ({ x: -U, z: 0 });
                    const fahrt = (yaw0, wind, gas) => {
                        U = wind;
                        const fz = (e._fahr = vc.fahrZustand(ort.x, ort.z, yaw0));
                        let [summe, n] = [0, 0];
                        for (let i = 0; i < Math.round(60 / A.FIXED_DT); i++) {
                            [fz.x, fz.z] = [ort.x, ort.z];
                            vc.fahrStand(fz, G, boden, A.FIXED_DT);
                            const ab = Math.atan2(Math.sin(fz.yaw - yaw0), Math.cos(fz.yaw - yaw0));
                            r._wagenSchritt(e, { throttle: gas, brake: 0, steer: Math.max(-1, Math.min(1, -3 * ab)), hand: false }, A.FIXED_DT, false, false);
                            if (i >= Math.round(45 / A.FIXED_DT)) [summe, n] = [summe + fz.vlong, n + 1];
                        }
                        return Math.round((1000 * summe) / n) / 1000;
                    };
                    const polar = {};
                    for (const kurs of [0, 45, 90, 135, 180]) polar[kurs] = fahrt((kurs * Math.PI) / 180, 3, 0);
                    // die Polare im starken Wind (8 m/s): der Wellen-Widerstand bremst den Rumpf, kein Deckel plättet die Kurse
                    const sturm = {};
                    for (const kurs of [45, 90, 180]) sturm[kurs] = fahrt((kurs * Math.PI) / 180, 8, 0);
                    // die Krängung am Wind bei 6 m/s (`fahrRumpf` z.krang → die Wank-Feder `fWank`, die das Bild liest), je Bug
                    const kraeng = {};
                    for (const kurs of [45, 315]) {
                        fahrt((kurs * Math.PI) / 180, 6, 0);
                        kraeng[kurs] = Math.round(e._fahr.fWank * 572.958) / 10;
                    }
                    const fz = e._fahr;
                    return { rumpf: !!(G && G.rumpf), segelA: G && G.rumpf && G.rumpf.segel ? Math.round(G.rumpf.segel.A * 10) / 10 : null, tiefe: Math.round(r._fahrTiefe(fz) * 1000) / 1000, rudern: fahrt(0, 0, 1), polar, sturm, kraeng, kippGrad: G && G.rumpf ? Math.round(G.rumpf.kraeng.kipp * 572.958) / 10 : null }; // prettier-ignore
                } finally {
                    delete r._fahrWind;
                    r.removeArchitecture(e, { still: true });
                }
            };
            S.frei.segel = await segel(false);
            S.frei.segelOhneRumpf = await segel(true);
            // (4f) DIE STRÖMUNG AM RUMPF (same.physik.flug#3 „Auftrieb und Widerstand in Wasser“): das Ruderboot des Anlegers liegt
            // im Fluss der Welt (`__wasserOrte`.fluss, gesucht um ihn: Strömung ≥ 0,3 m/s, Säule ≥ 0,5 m) und treibt 15 s ohne
            // Ruder und ohne Wind (`_fahrWind` geliehen) den EINEN Fahr-Schritt (`_wagenSchritt`, ohne Hülle): seine Drift über Grund (Weg ÷ Zeit) gegen die Strömung,
            // gemittelt längs seines Wegs (`_waterFlowAt`, dieselbe Quelle, die Spieler und Tier trägt). Die Mutante: die Welt ohne
            // Strömung (`_waterFlowAt` null) — das Boot liegt still wie main b3740dd5.
            const strom = async (ohne) => {
                const fl = (await window.__wasserOrte({ mess: mo })).fluss;
                if (!fl) return { fehlt: "kein Fluss in der Welt (`__wasserOrte`)" };
                await __weltDa(() => !r._ensureHydroTilesAround(fl.x, fl.z, 0));
                let ort = null;
                for (let ring = 0; ring <= 40 && !ort; ring++)
                    for (let k = 0; k < Math.max(1, ring * 6) && !ort; k++) {
                        const w = (k / Math.max(1, ring * 6)) * Math.PI * 2;
                        const [x, zz] = [fl.x + Math.cos(w) * ring * 2, fl.z + Math.sin(w) * ring * 2];
                        const f = r._waterFlowAt(x, zz);
                        if (f && Math.hypot(f.x, f.z) >= 0.3 && r._koerperWasser(x, zz, hh(x, zz)) - hh(x, zz) >= 0.5) ort = { x, z: zz };
                    }
                if (!ort) return { fehlt: `kein Fluss mit 0,3 m/s und 0,5 m Säule um ${Math.round(fl.x)}/${Math.round(fl.z)}` };
                const A2 = A.ANLEGER,
                    { vc } = A._fahrSchrittGesetz();
                const e = r.spawnArchitecture(A2.boot, { x: ort.x, y: hh(ort.x, ort.z) + 0.5, z: ort.z }, { precise: true, silent: true, studioOv: { welle: 0.1, last: A2.last } }); // prettier-ignore
                try {
                    e._fahrSatz = null;
                    const G = r._fahrSatz(e, r._vehicleProfile(e));
                    const boden = r._fahrBoden(e);
                    const fz = (e._fahr = vc.fahrZustand(ort.x, ort.z, 0));
                    let [sx, sz, n, tief] = [0, 0, 0, 0];
                    const N = Math.round(15 / A.FIXED_DT);
                    const echt = r._waterFlowAt;
                    if (ohne) r._waterFlowAt = () => null;
                    r._fahrWind = () => ({ x: 0, z: 0 }); // die Drift misst das Wasser, nicht den Wind auf der Flanke
                    for (let i = 0; i < N; i++) {
                        const f = echt.call(r, fz.x, fz.z) || { x: 0, z: 0 };
                        [sx, sz, n] = [sx + f.x, sz + f.z, n + 1];
                        vc.fahrStand(fz, G, boden, A.FIXED_DT);
                        r._wagenSchritt(e, { throttle: 0, brake: 0, steer: 0, hand: false }, A.FIXED_DT, false, false);
                        tief = Math.max(tief, r._fahrTiefe(fz));
                    }
                    const R3 = (v) => Math.round(v * 1000) / 1000;
                    const t = N * A.FIXED_DT;
                    const [dx, dz, mx, mz] = [(fz.x - ort.x) / t, (fz.z - ort.z) / t, sx / n, sz / n];
                    return { rumpf: !!(G && G.rumpf), tiefe: R3(tief), drift: [R3(dx), R3(dz)], strom: [R3(mx), R3(mz)], abwPct: R3((100 * Math.hypot(dx - mx, dz - mz)) / Math.max(1e-6, Math.hypot(mx, mz))) }; // prettier-ignore
                } finally {
                    delete r._waterFlowAt;
                    delete r._fahrWind;
                    r.removeArchitecture(e, { still: true });
                }
            };
            S.frei.strom = await strom(false);
            S.frei.stromOhne = await strom(true);
            // (5) DER FLACHE KÖRPER (same.physik.reaktion#2: der Trümmer, die Scherbe — dünner als der Spalt des Lösers, Ober- und
            // Unterseite sind zugleich Kontakt): ein Brett 25 × 5 × 25 cm fällt 20 cm und liegt, zwei Scheiben 25 × 0,4 × 25 cm
            // fallen halb übereinander. Bis alle drei schlafen (null: nach 4 s wach, `wach` ihre Zahl) und wie das Brett liegt
            // (seine Unterseite gegen den Boden unter seiner Mitte: < 0 liegt es im Boden).
            const flach = () => {
                const [x, zz] = [gasse.x + gasse.ux * 12, gasse.z + gasse.uz * 12];
                const plan = (stoff, dick) => ({
                    frei: true,
                    parts: [{ shape: "box", material: stoff, size: { x: 0.25, y: dick, z: 0.25 }, position: { x: 0, y: 0, z: 0 } }],
                });
                Object.assign(st.blueprints, { _k3_brett: plan("holz", 0.05), _k3_scheibe: plan("quarz", 0.004) });
                const setz = (typ, dx, hoch) =>
                    r.spawnArchitecture(typ, { x: x + dx, y: hh(x + dx, zz) + 0.5 + hoch, z: zz }, { silent: true, precise: true })._frei;
                const K = [setz("_k3_brett", 0, 0.2), setz("_k3_scheibe", 1, 0.1), setz("_k3_scheibe", 1.12, 0.25)];
                const o = { ruheS: null };
                const t0 = tMs;
                bilder(240, () => (K.every((k) => k.schlaf) && (o.ruheS = (tMs - t0) / 1000), o.ruheS === null));
                o.wach = K.filter((k) => !k.schlaf).length;
                o.boden = K[0].p[1] - K[0].hy - r._koerperBodenUnter(K[0].p[0], K[0].p[1], K[0].p[2]);
                for (const k of K) r.removeArchitecture(k.e, { still: true });
                for (const n of ["_k3_brett", "_k3_scheibe"]) delete st.blueprints[n];
                return o;
            };
            S.frei.flach = flach();
            const fass = async () => {
                let kipp = 0;
                const m = await stossProbe({
                    setzen: (x, zz) =>
                        r.spawnArchitecture("fass", { x, y: hh(x, zz) + 0.5, z: zz }, { silent: true, precise: true }),
                    lage: (e) => ({ x: e.position.x, z: e.position.z }),
                    weg: (e) => r.removeArchitecture(e),
                    je: (e) => (kipp = Math.max(kipp, (Math.acos(Math.min(1, e._frei.R[4])) * 180) / Math.PI)),
                });
                return m && { kipp, vVor: m.vVor, vNach: m.vNach, weg: m.zielWeg };
            };
            S.frei.fass = await fass();
            r._freiStoss = () => {}; // die Mutante: der Wagen stößt den freien Körper nicht
            S.frei.fassOhneStoss = await fass();
            delete r._freiStoss;
        }
        // L6 SPIELER UND WAGEN: (a) der Spieler läuft (W) gegen die Flanke eines geparkten GT — der Stoß nimmt ihm
        // die Fahrt in den Wagen (er prallt ab, statt in die Box zu drücken), die Handbremse hält den Wagen (sie nimmt den
        // Stoß eines Menschen auf), der Spieler steckt nicht in ihm; (b) ein GT, angestoßen mit 5 m/s, rutscht auf den
        // stehenden Spieler zu — der Spieler bekommt seinen Impuls, der Wagen schiebt ihn nicht durch.
        if (gasse) {
            r.dismountArchitecture();
            await ankommen(gasse.x, gasse.z);
            const { ux, uz } = gasse;
            const gt = async (x, zz, rotY) => {
                const e = r.spawnArchitecture(
                    "fahrzeug_gt",
                    { x, y: hh(x, zz) + 0.5, z: zz },
                    { silent: true, precise: true, rotationY: rotY }
                );
                if (e) await werkGebaut(e);
                return e?.blockerAABBs?.length ? e : null;
            };
            // der Abstand der Spieler-Kapsel (r 0,35) zur Hülle des Wagens (< 0: sie steckt in ihm), längs der Gasse im Rahmen
            // der gedrehten Box (`obb` { cx, cz, c, s, hx, hz }, lokal = (Δx·c − Δz·s, Δx·s + Δz·c)), die Welt-AABB nur Vorfilter.
            // Gezählt wird nur eine WAND des Lösers (`_resolveCapsuleVsAABB`): Oberkante über der Stufe des Fußes (Fuß +
            // PLAYER_STEP_UP), Unterkante unter dem Kopf — eine Box, die der Fuß als Stufe nimmt, trägt ihn (Parkour).
            const kapselAbstand = (e) => {
                const pmP = st.playerMesh.position;
                const fuss = pmP.y - A.PLAYER_FOOT_OFFSET;
                const kopf = pmP.y + A.PLAYER_FOOT_OFFSET;
                let d = Infinity;
                for (const b of e.blockerAABBs) {
                    if (!(b.topY > fuss + A.PLAYER_STEP_UP && b.botY < kopf)) continue;
                    const ob = b.obb;
                    const dx = pmP.x - (ob ? ob.cx : (b.minX + b.maxX) / 2);
                    const dz = pmP.z - (ob ? ob.cz : (b.minZ + b.maxZ) / 2);
                    const lx = ob ? dx * ob.c - dz * ob.s : dx;
                    const lz = ob ? dx * ob.s + dz * ob.c : dz;
                    const hx = ob ? ob.hx : (b.maxX - b.minX) / 2;
                    const hz = ob ? ob.hz : (b.maxZ - b.minZ) / 2;
                    const ix = Math.max(Math.abs(lx) - hx, 0);
                    const iz = Math.max(Math.abs(lz) - hz, 0);
                    const aussen = Math.hypot(ix, iz);
                    const innen = aussen > 0 ? 0 : Math.min(hx - Math.abs(lx), hz - Math.abs(lz));
                    d = Math.min(d, aussen > 0 ? aussen : -innen);
                }
                return d - A.PLAYER_WALL_RADIUS;
            };
            const sw = { a: null, b: null };
            // (a) der GT quer zur Gasse 8 m voraus, der Spieler 3,5 m vor der Gasse, Blick und W längs der Gasse
            {
                const e = await gt(gasse.x + ux * 8, gasse.z + uz * 8, gasse.fahrt);
                if (e) {
                    const sx = gasse.x + ux * 3.5;
                    const sz = gasse.z + uz * 3.5;
                    stelle(sx, sz, 1.2);
                    st.yaw = gasse.fahrt;
                    const p0 = { x: e.position.x, z: e.position.z };
                    const m = {
                        minAbstand: Infinity,
                        wagenWeg: 0,
                        kontakt: -1,
                        vorKontakt: 0,
                        nachKontakt: Infinity,
                        aufstieg: 0, // wie hoch der Fuß nach dem Kontakt über dem Boden stand (der Spieler stieg auf den Wagen)
                        schub: 0, // in wie vielen Schritten der Wagen den Spieler aus seiner Hülle schob
                        paare: 0, // Stöße Wagen → Spieler mit Fahrt in den Wagen
                        prallNach: -Infinity, // der größte Rest-Anteil der Fahrt in den Wagen (relativ) NACH dem Stoß (≤ 0: er prallt ab)
                    };
                    const SProh = r._stossPaar;
                    r._stossPaar = function (qa, qb, nx, nz) {
                        if (qb !== st.playerMesh) return SProh.call(this, qa, qb, nx, nz);
                        // die Fahrt des Spielers in den Wagen RELATIV zum Wagen (n zeigt vom Wagen zum Spieler; der Wagen mit
                        // seiner echten Geschwindigkeit vor und nach dem Stoß — die Handbremse hält ihn)
                        const rel = () => {
                            const w = r._fahrWagenGeschw(qa);
                            return -((st.playerVel.x() - (w ? w.x : 0)) * nx + (st.playerVel.z() - (w ? w.z : 0)) * nz);
                        };
                        const vor = rel();
                        const J = SProh.call(this, qa, qb, nx, nz);
                        const nach = rel();
                        if (vor > 0.05) {
                            m.paare++;
                            m.prallNach = Math.max(m.prallNach, nach / vor);
                        }
                        return J;
                    };
                    const SQroh = r._stepCharacterStructures;
                    r._stepCharacterStructures = function (pos, feetY, headY, radius, huelle, quellen) {
                        const n0 = quellen ? quellen.length : 0;
                        const t = SQroh.call(this, pos, feetY, headY, radius, huelle, quellen);
                        if (!huelle && quellen && quellen.length > n0 && m.kontakt >= 0) m.schub++;
                        return t;
                    };
                    tasten(true);
                    // DER ANLAUF: die langsamste Fahrt in den Wagen auf den letzten 30 cm vor der Hülle (Kapsel-Abstand
                    // 0,05–0,3 m). Nicht die Fahrt EINES Frames davor: die Kapsel klemmt ihren Schritt auf den Rest-Spalt
                    // (Spalt ÷ Takt), und je nach Lage der Gasse fällt dieser Klemm-Frame vor die 0,02-m-Schwelle (K16:
                    // 1,19 m/s über den ganzen Anlauf, der Frame davor 0,22 m/s — die Linse rief „vakuös").
                    let vorher = 0;
                    let anlauf = Infinity;
                    for (let i = 0; i < 240; i++) {
                        frame(i);
                        const ab = kapselAbstand(e);
                        if (m.kontakt >= 0 && i - m.kontakt <= 30) {
                            const pmA = st.playerMesh.position;
                            m.aufstieg = Math.max(m.aufstieg, pmA.y - 0.5 - hh(pmA.x, pmA.z)); // Fuß = Ursprung − 0,5
                        }
                        m.minAbstand = Math.min(m.minAbstand, ab);
                        const vU = st.playerVel.x() * ux + st.playerVel.z() * uz; // die Fahrt des Spielers in den Wagen
                        if (m.kontakt < 0 && ab > 0.05 && ab <= 0.3) anlauf = Math.min(anlauf, vU);
                        if (m.kontakt < 0 && ab <= 0.02) {
                            m.kontakt = i;
                            m.vorKontakt = Number.isFinite(anlauf) ? anlauf : vorher;
                        }
                        if (m.kontakt >= 0 && i - m.kontakt <= 10) m.nachKontakt = Math.min(m.nachKontakt, vU);
                        vorher = vU;
                    }
                    tasten(false);
                    delete r._stepCharacterStructures;
                    delete r._stossPaar;
                    for (let i = 0; i < 60; i++) frame(240 + i);
                    m.wagenWeg = flach(e.position, p0);
                    r.removeArchitecture(e);
                    sw.a = m;
                }
            }
            // (b) der GT längs der Gasse, sein Bug 0,8 m vor dem stehenden Spieler; ein Stoß von 5 m/s gegen den Spieler
            {
                const sx = gasse.x + ux * 1.5;
                const sz = gasse.z + uz * 1.5;
                const e = await gt(gasse.x + ux * 5.2, gasse.z + uz * 5.2, gasse.fahrt - Math.PI / 2);
                if (e) {
                    stelle(sx, sz, 1.2);
                    tasten(false);
                    bilder(20); // der Spieler steht
                    const G = r._fahrStossSatz(e);
                    const m = { minAbstand: Infinity, spielerDv: 0, angestossen: !!G };
                    if (G) r._fahrWagenStoss(e, G, -ux * 5, -uz * 5);
                    for (let i = 0; i < 180; i++) {
                        frame(20 + i);
                        m.minAbstand = Math.min(m.minAbstand, kapselAbstand(e));
                        m.spielerDv = Math.max(m.spielerDv, spielerTempo());
                    }
                    r.removeArchitecture(e);
                    sw.b = m;
                }
            }
            S.spielerWagen = sw;
        }
        // L8 LOCKSTEP: ein GT (W) gegen einen stehenden Bären — die Lage nach 200 Sim-Schritten bei 60 fps = gemischt.
        if (start && gasse) {
            r.dismountArchitecture();
            await ankommen(start.x, start.z);
            const KADENZ = { 60: [1000 / 60], gemischt: [8, 33, 16, 25, 12, 30, 20, 9, 33, 14] };
            const lauf = (muster, n, nachJedem) => {
                for (let i = 0; i < n; i++) {
                    tMs += muster[i % muster.length];
                    r._gameLoopTick(tMs);
                    if (nachJedem && nachJedem(i) === false) break;
                }
            };
            const los = tiereStehen();
            try {
                const { ux, uz } = gasse;
                let simUhr;
                // DER GLEICHE PFAD: der Gang der Leiber tritt im Sim-Schritt den Pfad (`_trittDerLeiber`, stoffe.K4), und der
                // Reifen greift auf ihm wie auf Erde (`_fahrHaft` über `_pfadFeldAt`) — eine Welt mit Gedächtnis. Der zweite Lauf
                // begann auf dem Pfad, den der Bär im ersten trat (eine Zelle unter ihrer ersten Stufe reist im flüchtigen
                // Gedächtnis, ihr nächster Tritt malt sie): ab Schritt 155 griff der Reifen mit μ 0,424 statt 0,4, Wagen 0,065 m
                // daneben — kein Bruch der Bildrate, ein anderer Start. Beide Läufe beginnen am Pfad vor dem ersten: die Zellen des
                // Stands, das flüchtige Gedächtnis und die Nah-Stufe, neu gemalt aus ihnen (`_wegeStufeMalen` → `_trittMalen`).
                const pfadVor = structuredClone([st.worldMeta.tritt, r._trittSchwach]);
                // DER GLEICHE TAG (fahrzeug-medium): das Rad sinkt in die Rinne der Durchfahrten vor ihm, und die erholt sich mit
                // dem Tag der Welt (`_trittZahl`: n · e^(−Δt/erholTage)) — der zweite Lauf begann einen Lauf später am Tag, der
                // ruhende GT stand 5,5e-9 m anders und lag nach 200 Schritten 6e-6 m daneben. Beide Läufe beginnen an derselben
                // Welt-Uhr (`_weltUhrNeu`: die Messung kehrt zu ihrem Anfang zurück).
                let weltUhr;
                const lockProbe = async (muster) => {
                    r._weltUhrNeu((weltUhr ??= st.spielZeit));
                    [st.worldMeta.tritt, r._trittSchwach] = structuredClone(pfadVor);
                    r._wegeStufeMalen(st.wegeKarte.stufen[0]);
                    const gS = await setzen("fahrzeug_gt", gasse.x, gasse.z, gasse.fahrt);
                    if (!gS) return null;
                    const bx = gasse.x + ux * 9;
                    const bz = gasse.z + uz * 9;
                    // die Welt der anderen Tiere ruht: der Umkreis 60 m geräumt, keine Geburt während der Probe (die Kappe
                    // steht auf dem Bestand + dem Bären), kein Tod (der Bestand ruht, oben) — der Lockstep prüft den Stoß, nicht
                    // den Takt des Spawners
                    for (const cr of (st.creatures || []).slice())
                        if (cr?.position && Math.hypot(cr.position.x - bx, cr.position.z - bz) < 60)
                            r.removeCreature(cr);
                    // DER GLEICHE START: beide Läufe beginnen am RUHENDEN Wagen — gewartet wird auf das Ereignis (der
                    // Fahr-Zustand ändert sich drei Bilder lang um höchstens 1 nm), nie auf die Wanduhr; der Stand reist mit.
                    let ruhe = 0;
                    let stand = null;
                    let bilder = 0;
                    let unruhe = null; // die Größe, die zuletzt um mehr als 1 nm ging (die Linse nennt sie)
                    const namen = ["x", "z", "y", "vy", "speed", "yaw", "steig", "wank"];
                    for (; bilder < 600 && ruhe < 3; bilder++) {
                        tMs += 1000 / 60;
                        r._gameLoopTick(tMs);
                        const fz = gS._fahr;
                        const jetzt = fz ? [fz.x, fz.z, fz.y, fz.vy, fz.speed, fz.yaw, fz.steig, fz.wank] : null;
                        const d = jetzt && stand ? Math.max(...jetzt.map((v, k) => Math.abs(v - stand[k]))) : Infinity;
                        ruhe = d <= 1e-9 ? ruhe + 1 : 0;
                        if (!ruhe && d < Infinity) {
                            const k = jetzt.findIndex((v, j) => Math.abs(v - stand[j]) === d);
                            unruhe = namen[k] + " " + d.toExponential(2);
                        }
                        stand = jetzt;
                    }
                    const kappeL = st.maxCreatures;
                    st.maxCreatures = st.creatures.length; // die Kappe lässt genau ihn zu: die Welt streut im Lockstep keins ein
                    const b = tier(bx, hh(bx, bz) + 0.5, bz, "baer", 1);
                    if (!b) {
                        weg(gS);
                        return null;
                    }
                    b.position.set(bx, hh(bx, bz), bz);
                    b.rotation.y = gasse.fahrt + Math.PI / 2;
                    b.userData._steuer = { gier: b.rotation.y, v: 0 };
                    b.userData._stossV = null;
                    st._fixedAccumulator = 0;
                    st._fixedSimTime = simUhr ??= st._fixedSimTime;
                    let schritte = 0;
                    let lage = null;
                    const spur = [];
                    const abF = nachSchritt(() => {
                        schritte++;
                        const sv = b.userData._stossV;
                        // die Sim-Lage des Reiters (im Schritt die Wahrheit; die Lage des Werks folgt ihr je Frame)
                        const pm = st.playerMesh.position;
                        // zuerst: lebt der Bär? Fällt er in einem der Läufe (der Bestand, ein Treffer), kippt der Leichnam
                        // (Bär y) und der Wagen fährt durch — die Linse nennt den Fall, nie erst seine Folge
                        spur.push([
                            st.leichname.includes(b),
                            pm.x,
                            pm.z,
                            b.position.x,
                            b.position.z,
                            b.position.y,
                            sv ? Math.hypot(sv.x, sv.z) : 0,
                        ]);
                        if (schritte === 200) lage = { x: pm.x, z: pm.z, bx: b.position.x, bz: b.position.z };
                    });
                    tasten(true);
                    try {
                        lauf(muster, 2000, () => lage === null);
                    } finally {
                        abF();
                        tasten(false);
                        st.maxCreatures = kappeL;
                    }
                    const huelle = gS._fahrHuelleKette ? gS._fahrHuelleKette.n : null; // die Richtungen der Hülle, die er fuhr
                    weg(gS);
                    r.removeCreature(b);
                    return lage && Object.assign(lage, { spur, start: stand, ruhe: ruhe >= 3, bilder, unruhe, huelle });
                };
                const l60 = await lockProbe(KADENZ[60]);
                const lMix = await lockProbe(KADENZ.gemischt);
                // der erste Schritt, in dem die Läufe auseinandergehen, und die Größe, die zuerst abweicht (die Linse nennt sie)
                let erst = null;
                const startAbw =
                    l60 && lMix && l60.start && lMix.start
                        ? Math.max(...l60.start.map((v, k) => Math.abs(v - lMix.start[k])))
                        : null;
                if (l60 && lMix) {
                    const namen = ["Bär gefallen", "Wagen x", "Wagen z", "Bär x", "Bär z", "Bär y", "Bär Stoß"];
                    for (let i = 0; i < Math.min(l60.spur.length, lMix.spur.length) && !erst; i++)
                        for (let k = 0; k < namen.length; k++)
                            if (l60.spur[i][k] !== lMix.spur[i][k]) {
                                erst = {
                                    schritt: i + 1,
                                    groesse: namen[k],
                                    d: +(lMix.spur[i][k] - l60.spur[i][k]).toFixed(5),
                                };
                                break;
                            }
                }
                S.lockstep =
                    l60 && lMix
                        ? {
                              abw: +flach(l60, lMix).toFixed(6),
                              baerAbw: +Math.hypot(l60.bx - lMix.bx, l60.bz - lMix.bz).toFixed(6),
                              ruhe: l60.ruhe && lMix.ruhe,
                              ruheBilder: [l60.bilder, lMix.bilder],
                              unruhe: [l60.unruhe, lMix.unruhe],
                              startAbw,
                              gleicherStart: startAbw !== null && startAbw <= 1e-7,
                              // DIE GLEICHE HÜLLE: beide Läufe fahren die Hülle der gezeichneten Gestalt (`werkGebaut`)
                              huelle: [l60.huelle, lMix.huelle],
                              gleicheHuelle: l60.huelle !== null && l60.huelle === lMix.huelle,
                              erst,
                          }
                        : null;
            } finally {
                los();
            }
        }
        // L10 DER GESTOSSENE SCHWIMMER: ein Fuchs (Größe 1, sein Steuer-Schritt steht) schwimmt in mehr als 1 m stillem Wasser
        // (`_waterFlowAt` null auf der Bahn — die Probe prüft den Stoß, nicht die Drift), dann ein Stoß von 4 m/s; gemessen je
        // Frame, wie tief er unter seiner Schwimm-Linie liegt (`_kreaturSchwimmt`, `_kreaturSchwimmLinie`). Der Ort: der See
        // aus der Welt (`__wasserOrte`), gesucht um seine tiefste Stelle.
        {
            let ort = null;
            const seeO = (await window.__wasserOrte({ mess: mo })).see;
            const mitte = seeO ? [seeO.x, seeO.z] : null;
            for (let ring = 0; mitte && ring <= 120 && !ort; ring++)
                for (let k = 0; k < Math.max(1, ring * 6) && !ort; k++) {
                    const w = (k / Math.max(1, ring * 6)) * Math.PI * 2;
                    const x = mitte[0] + Math.cos(w) * ring * 4;
                    const zz = mitte[1] + Math.sin(w) * ring * 4;
                    const tief = (d) => r._koerperWasser(x + d, zz, hh(x + d, zz)) - hh(x + d, zz); // `hh` ist endlich (der Sockel)
                    // über 1,2 m am Ort, und 4 m Fahrt in +x bleiben im tiefen (> 1 m), stillen Wasser; der Spiegel ist der JETZT
                    // (der Pegel lebt, wetter.K3), nie der des Funds
                    if (tief(0) > 1.2 && [0, 1, 2, 3, 4].every((d) => tief(d) > 1 && !r._waterFlowAt(x + d, zz)))
                        ort = {
                            x,
                            z: zz,
                            get spiegel() {
                                return r._koerperWasser(x, zz, hh(x, zz));
                            },
                        };
                }
            if (ort) {
                r.dismountArchitecture();
                st.playerMesh.position.set(ort.x - 4, Math.max(hh(ort.x - 4, ort.z), ort.spiegel) + 1.2, ort.z);
                st.playerVel.setValue(0, 0, 0);
                tasten(false);
                const los = tiereStehen();
                const kappeS = st.maxCreatures;
                st.maxCreatures = st.creatures.length; // die Kappe lässt genau ihn zu (und je Lauf seinen Zwilling, `tier`)
                try {
                    const f = tier(ort.x, ort.spiegel, ort.z, "fuchs", 1);
                    if (f) {
                        f.userData._steuer = { gier: 0, v: 0 };
                        f.userData._stossV = null;
                        bilder(30); // er schwimmt an
                        // die Schwimm-Linie des Spiels über dem Grund des Gesetzes (schwimmt er nicht, NaN: die Probe ist rot)
                        const linie = () => {
                            const sp2 = r._kreaturSchwimmt(f, hh(f.position.x, f.position.z));
                            return sp2 === null ? NaN : r._kreaturSchwimmLinie(f, sp2);
                        };
                        const m = { vorher: +(f.position.y - linie()).toFixed(3), tiefste: Infinity, gleitet: 0 };
                        f.userData._stossV = { x: 4, z: 0 };
                        for (let i = 0; i < 40; i++) {
                            frame(i);
                            if (f.userData._stossV) m.gleitet++;
                            m.tiefste = Math.min(m.tiefste, f.position.y - linie());
                        }
                        m.tiefste = +m.tiefste.toFixed(3);
                        m.tiefe = +(ort.spiegel - hh(ort.x, ort.z)).toFixed(2);
                        S.schwimmer = m;
                        r.removeCreature(f);
                        // DER SCHWIMMER IM LOCKSTEP (L8): derselbe Stoß bei 60 fps und bei gemischten Frames,
                        // die Lage 20 Sim-Schritte danach — x, z UND y (im Wasser setzte der Frame-Takt die Höhe, mit seinen Wellen)
                        const schwimmLauf = (muster) => {
                            const g = tier(ort.x, ort.spiegel, ort.z, "fuchs", 1);
                            if (!g) return null;
                            g.userData._steuer = { gier: 0, v: 0 };
                            g.userData._stossV = null;
                            let k = 0;
                            for (let i = 0; i < 30; i++) {
                                tMs += muster[i % muster.length];
                                r._gameLoopTick(tMs);
                            }
                            g.position.x = ort.x; // dieselbe Start-Lage in beiden Läufen
                            g.position.z = ort.z;
                            st._fixedAccumulator = 0;
                            g.userData._stossV = { x: 4, z: 0 };
                            let lage = null;
                            const abFs = nachSchritt(() => {
                                k++;
                                if (k === 20) lage = { x: g.position.x, z: g.position.z, y: g.position.y };
                            });
                            try {
                                for (let i = 0; i < 400 && lage === null; i++) {
                                    tMs += muster[i % muster.length];
                                    r._gameLoopTick(tMs);
                                }
                            } finally {
                                abFs();
                            }
                            r.removeCreature(g);
                            return lage;
                        };
                        const s60 = schwimmLauf([1000 / 60]);
                        const sMix = schwimmLauf([8, 33, 16, 25, 12, 30, 20, 9, 33, 14]);
                        S.lockSchwimmer =
                            s60 && sMix
                                ? {
                                      abw: +flach(s60, sMix).toFixed(6),
                                      abwY: +Math.abs(s60.y - sMix.y).toFixed(6),
                                  }
                                : null;
                    } else S.schwimmer = { fehler: "kein Fuchs" };
                } finally {
                    los();
                    st.maxCreatures = kappeS;
                }
            } else
                S.schwimmer = {
                    fehler: mitte
                        ? `kein tiefes, stilles Wasser im Umkreis 480 m um den See ${mitte.join("/")}`
                        : "kein See in der Welt (`__wasserOrte`)",
                };
        }
        // L9 DER REITER IM WAGEN: je Wagen-Art und am Karren (Teile-Werk) aufsitzen, der Spieler schaut
        // quer zur Fahrt (die Maus ist nicht der Wagen), einschwingen — dann die HAUT des Reiters: jede Ecke jedes sichtbaren
        // Meshes der Nah-Gestalt über ihre Knochen. Gemessen über der Rad-Ebene (Ursprung − 0,5): die Oberkante gegen die
        // Dachlinie des Kerns (huelle.yRoof), die Unterseite der Oberschenkel gegen die Sitzfläche (der Sitz-Anker), das
        // Hüftgelenk (Mitte beider) gegen den Anker längs/quer im Rahmen des Wagens, der Blick des Leibs gegen die Fahrt;
        // nach dem Absteigen steht die Hüfte, wo sie vorher stand.
        if (start) {
            const T = window.THREE;
            const V = new T.Vector3();
            const H1 = new T.Vector3();
            const H2 = new T.Vector3();
            const pm = st.playerMesh;
            const rigR = () => pm.userData && pm.userData.rig;
            const huefteRel = () => {
                const rg = rigR();
                pm.updateMatrixWorld(true);
                rg.legL.hip.getWorldPosition(H1);
                rg.legR.hip.getWorldPosition(H2);
                return { x: (H1.x + H2.x) / 2, y: (H1.y + H2.y) / 2, z: (H1.z + H2.z) / 2 };
            };
            r.dismountArchitecture();
            bilder(6);
            const wurzel0 = rigR().hips.position.clone(); // der Wurzel-Knochen vor dem ersten Aufsitzen
            const reiter = [];
            const typen = Object.keys(st.blueprints)
                .filter((n) => /^fahrzeug_/.test(n))
                .sort();
            for (const typ of typen) {
                const e = await setzen(typ, start.x, start.z, Math.PI / 2);
                if (!e) {
                    reiter.push({ typ, fehler: "kein Aufsitzen" });
                    continue;
                }
                st.yaw = gierUnwrap(e) + Math.PI / 2; // der Spieler schaut quer zur Fahrt
                bilder(6);
                const rg = rigR();
                const nah = pm.userData._gelenk ? pm.userData._gelenk.nah : pm;
                const schenkel = new Set([rg.legL.hip, rg.legR.hip]);
                let oben = -Infinity;
                let unten = Infinity;
                // die Hülle des Kerns im Rahmen des Wagens (vor dem Durchlauf: Rahmen und Stationen)
                const fzgH = r._fahrzeugGesetzFor(e);
                const hu = fzgH?.drive?.huelle ? fzgH.drive.huelle : null;
                // die offene Gattung (vehicle-core `gattungArt`: Boot, Leiterwagen) trägt kein Dach und keine Kabine — der Leib über
                // dem Bord (huelle.yBelt) steht in der freien Luft; gemessen wird er dort nur längs (vor dem Bug, hinter dem Heck)
                const offen = !!fzgH?.drive?.art?.offen;
                const wandY = Number.isFinite(fzgH?.drive?.art?.wandY) ? fzgH.drive.art.wandY : hu?.yBelt;
                const scH = Number.isFinite(e.scale) ? e.scale : 1;
                const thH = Number.isFinite(e.rotationY) ? e.rotationY : 0;
                const basisH = e.position.y - 0.5;
                const aussen = { unten: 0, oben: 0, seite: 0, laengs: 0, n: 0, tief: {}, wer: {} };
                const strahlProben = []; // jede 40. Ecke: Welt-Lage, Seite (±1 quer), Knochen
                const raus = (art, um, kn) => {
                    aussen[art]++;
                    if (!(aussen.tief[art] >= um)) {
                        aussen.tief[art] = +um.toFixed(3);
                        aussen.wer[art] = kn;
                    }
                };
                pm.updateMatrixWorld(true);
                nah.traverse((o) => {
                    if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return;
                    for (let n = o; n && n !== pm; n = n.parent) if (!n.visible) return; // die Fern-Gestalt ist verborgen
                    const pos = o.geometry.attributes.position;
                    const sw = o.isSkinnedMesh ? o.geometry.attributes.skinWeight : null;
                    const si = o.isSkinnedMesh ? o.geometry.attributes.skinIndex : null;
                    for (let i = 0; i < pos.count; i++) {
                        o.getVertexPosition(i, V);
                        V.applyMatrix4(o.matrixWorld);
                        if (V.y > oben) oben = V.y;
                        let kn = null;
                        if (sw) {
                            let bw = -1;
                            for (let k = 0; k < 4; k++) {
                                const w = sw.getComponent(i, k);
                                if (w > bw) {
                                    bw = w;
                                    kn = o.skeleton.bones[si.getComponent(i, k)];
                                }
                            }
                            if (schenkel.has(kn) && V.y < unten) unten = V.y;
                        }
                        if (!hu) continue;
                        aussen.n++;
                        const frei = offen && (V.y - basisH) / scH > wandY; // über der geschlossenen Seite der offenen Gattung
                        if (!frei && aussen.n % 40 === 0) {
                            const lzS = (V.x - e.position.x) * Math.sin(thH) + (V.z - e.position.z) * Math.cos(thH);
                            strahlProben.push(V.x, V.y, V.z, lzS >= 0 ? 1 : -1, kn?.name || o.name || "?");
                        }
                        const dxH = V.x - e.position.x;
                        const dzH = V.z - e.position.z;
                        const lx = (dxH * Math.cos(thH) - dzH * Math.sin(thH)) / scH;
                        const lz = (dxH * Math.sin(thH) + dzH * Math.cos(thH)) / scH;
                        const ly = (V.y - basisH) / scH;
                        const name = kn?.name || o.name || "?";
                        const T = 0.02;
                        if (ly < hu.ySill - T) raus("unten", hu.ySill - ly, name);
                        else if (!offen && ly > hu.yRoof + T) raus("oben", ly - hu.yRoof, name);
                        else {
                            const breit = hu.cw; // der Reiter sitzt in der Kabine (ihre halbe Breite, jede Höhe)
                            if (!frei && Math.abs(lz) > breit + T) raus("seite", Math.abs(lz) - breit, name);
                            else if (lx > hu.noseX + T || lx < hu.tailX - T)
                                raus("laengs", Math.max(lx - hu.noseX, hu.tailX - lx), name);
                        }
                    }
                });
                // die Strahlen gegen die gezeichnete Haut (die Instanz-Gruppen dieses Wagens, je Leaf ein Slot)
                let glas = null;
                if (strahlProben.length) {
                    const G = st.archInstanceGroups;
                    const refs = [...(e.instSlots || []), ...(e.instSlotsBand || [])];
                    const ziele = new Map();
                    for (const ref of refs) {
                        const g = G && G.get(ref.key);
                        if (!g || !g.mesh) continue;
                        g.mesh.updateMatrixWorld(true);
                        if (!ziele.has(g.mesh)) ziele.set(g.mesh, new Set());
                        ziele.get(g.mesh).add(ref.slot);
                    }
                    const rc = new T.Raycaster();
                    rc.far = 2.5;
                    const O = new T.Vector3();
                    const Dq = new T.Vector3();
                    glas = { n: 0, aussen: 0, wer: {} };
                    for (let i = 0; i < strahlProben.length; i += 5) {
                        O.set(strahlProben[i], strahlProben[i + 1], strahlProben[i + 2]);
                        const sd = strahlProben[i + 3];
                        Dq.set(Math.sin(thH) * sd, 0, Math.cos(thH) * sd); // quer nach außen (R_y(θ)·(0,0,±1))
                        rc.set(O, Dq);
                        let trifft = false;
                        for (const [mesh, slots] of ziele) {
                            const hits = rc.intersectObject(mesh, false);
                            if (hits.some((h) => h.instanceId === undefined || slots.has(h.instanceId))) {
                                trifft = true;
                                break;
                            }
                        }
                        glas.n++;
                        if (!trifft) {
                            glas.aussen++;
                            const w = strahlProben[i + 4];
                            glas.wer[w] = (glas.wer[w] || 0) + 1;
                        }
                    }
                }
                const sc = Number.isFinite(e.scale) ? e.scale : 1;
                const fzg = r._fahrzeugGesetzFor(e);
                const d = fzg && fzg.drive;
                let sitz = d?.sitz ? d.sitz : null;
                if (!sitz) {
                    const bp = st.blueprints[e.type];
                    sitz = bp ? r._attachPointFor(bp, "sitz").point : null;
                }
                const basis = e.position.y - 0.5;
                const th = Number.isFinite(e.rotationY) ? e.rotationY : 0;
                const h = huefteRel();
                const dx = h.x - e.position.x;
                const dz = h.z - e.position.z;
                const lx = dx * Math.cos(th) - dz * Math.sin(th); // der Rahmen des Wagens (R_y(−θ))
                const lz = dx * Math.sin(th) + dz * Math.cos(th);
                rg.hips.getWorldDirection(V); // das Modell schaut längs +z
                const fx = e._fahrAchseX ? Math.cos(th) : Math.sin(th);
                const fz = e._fahrAchseX ? -Math.sin(th) : Math.cos(th);
                const cosB = (V.x * fx + V.z * fz) / Math.max(1e-9, Math.hypot(V.x, V.z));
                reiter.push({
                    typ,
                    oben: +(oben - basis).toFixed(3),
                    dach:
                        !d?.art?.offen && d?.huelle && Number.isFinite(d.huelle.yRoof)
                            ? +(d.huelle.yRoof * sc).toFixed(3)
                            : null,
                    schenkel: +(unten - basis).toFixed(3),
                    sitz: sitz ? +(sitz.y * sc).toFixed(3) : null,
                    ankerL: sitz ? +(lx - sitz.x * sc).toFixed(3) : null,
                    ankerQ: sitz ? +(lz - sitz.z * sc).toFixed(3) : null,
                    blickGrad: +((Math.acos(Math.max(-1, Math.min(1, cosB))) * 180) / Math.PI).toFixed(1),
                    lehneGrad: rg.spine ? +((-rg.spine.rotation.x * 180) / Math.PI).toFixed(1) : null,
                    aussen: hu ? aussen : null,
                    glas,
                });
                weg(e);
            }
            bilder(6);
            S.reiter = reiter;
            const w1 = rigR().hips;
            S.reiterStand = {
                abw: +flach(w1.position, wurzel0).toFixed(4),
                gier: +Math.abs(w1.rotation.y).toFixed(4),
            };
        }
        // L2 DIE SPALTKANTE: 11,4 m/s über eine Kante — Soll: er fährt über die Kante und FÄLLT. Der Ort kommt aus dem
        // Schicht-Gesetz (`schichtOrt`, die Treppe am stärksten Tafelland-Tal im 16-km-Feld um die Wiese): in 4-m-Ringen bis
        // 400 m die nächste Kante, hinter der der Boden 6–7 m weiter mindestens STATION.randM + 1 tiefer liegt, davor 8 m
        // trockener, stetiger Anlauf (≤ 0,5 m je m), kein Blocker in ±2,5 m von 10 m davor bis 8 m dahinter (nach 240 Frames).
        // L2 läuft ZULETZT: die Suche trägt den Spieler Kilometer fort, danach streamt die Welt um die Wiese neu.
        const kante = await (async () => {
            const GK = globalThis.__gelaendeCore;
            const so = GK.schichtOrt(r._gelaende(), mo[0] - 8000, mo[1] - 8000, mo[0] + 8000, mo[1] + 8000);
            if (!so) return null;
            const frei = (kx, kz, ux, uz) => {
                for (const e of st.architectures) {
                    if (!e || !e.position || !e.blockerAABBs || Math.hypot(e.position.x - kx, e.position.z - kz) > 40)
                        continue;
                    for (const b of e.blockerAABBs) {
                        const cx = (b.minX + b.maxX) / 2 - kx;
                        const cz = (b.minZ + b.maxZ) / 2 - kz;
                        const l = cx * ux + cz * uz;
                        const q = Math.abs(cx * uz - cz * ux);
                        const h = Math.max(b.maxX - b.minX, b.maxZ - b.minZ) / 2;
                        if (l > -10 - h && l < 8 + h && q < 2.5 + h) return false;
                    }
                }
                return true;
            };
            const ACHSEN = [
                [1, 0],
                [-1, 0],
                [0, 1],
                [0, -1],
            ];
            let geladen = 0;
            for (let ring = 0; ring <= 100; ring++)
                for (let k = 0; k < (ring ? 8 * ring : 1); k++) {
                    const a = ring ? (k / (8 * ring)) * Math.PI * 2 : 0;
                    const kx = Math.round(so.x + Math.cos(a) * ring * 4);
                    const kz = Math.round(so.z + Math.sin(a) * ring * 4);
                    const rand = hh(kx, kz);
                    if (!Number.isFinite(rand)) continue;
                    for (const [ux, uz] of ACHSEN) {
                        const grund = Math.min(hh(kx + ux * 6, kz + uz * 6), hh(kx + ux * 7, kz + uz * 7));
                        if (!(rand - grund >= expected.randM + 1)) continue;
                        let ok = !nass(kx, kz);
                        for (let s0 = 1; s0 <= 8 && ok; s0++)
                            ok =
                                !nass(kx - ux * s0, kz - uz * s0) &&
                                Math.abs(hh(kx - ux * s0, kz - uz * s0) - hh(kx - ux * (s0 - 1), kz - uz * (s0 - 1))) <=
                                    0.5;
                        if (!ok || geladen >= 6) continue;
                        // die Welt an der Kante steht (Chunks und Streu), dann erst urteilt die Blocker-Wache
                        st.playerMesh.position.set(kx, rand + 2, kz);
                        bilder(240);
                        geladen++;
                        if (frei(kx, kz, ux, uz)) return { x: kx, z: kz, ux, uz, grund, so };
                    }
                }
            return null;
        })();
        S.spalt = kante
            ? await lebenFahrt(
                  {
                      ort: [kante.x, kante.z],
                      start: [kante.x - kante.ux * 8, kante.z - kante.uz * 8],
                      gier: Math.atan2(kante.ux, kante.uz),
                      v0: 11.4,
                  },
                  150
              )
            : null;
        if (S.spalt) {
            S.spalt.randX = kante.x;
            S.spalt.randZ = kante.z;
            S.spalt.achse = [kante.ux, kante.uz];
            S.spalt.schichtOrt = [kante.so.x, kante.so.z];
            S.spalt.rand = hh(kante.x, kante.z);
            S.spalt.grund = kante.grund;
        }
        res.kette = await kette(expected.kette); // W (feld.K1) zuletzt, darin S1 (Labor = Welt)
        S.labor = res.kette.labor;
        res.rueck = await rueck(expected.rueck); // RM (fahrzeug.K5) auf dem Weg der Kette
    } catch (e) {
        res.err = e?.stack || String(e);
    }
    aufraeumen();
    return res;
}

// ── T5 · K8 · G7 (H3) DAS TEMPO DER KAMERA (Meisterkarte Fahrzeug K3): bei vmax FOV ≥ +8° und Arm ≥ +15 %, im Drift der
// Azimut ≤ 15° am Fahrtvektor, nach dem Maus-Orbit zurück in 1–1,25 s; im Ritt bei 10 m/s ≥ 3,2° (10/16 der Kurve mit dem
// Nachlauf), camera.fov = Ruhe + Tempo, der Wirt reicht (z, vmax) SEINES Gesetzes, EIN FOV-Schreiber; die Drehrate knickt
// nach dem Loslassen in der Kurve je Bild um ≤ 0,25 der Kurve. ──
function tempoVerdict(m) {
    if (!m || !(m.n > 0)) return ["tempo: kein Aufruf der Chase-Cam (vakuös)"];
    const soll = [
        ["fovMax", m.fovMax >= 8, `fov +${m.fovMax}° bei tempoV (Soll ≥ 8°)`],
        ["arm", m.arm >= 0.15, `arm +${m.arm} bei tempoV (Soll ≥ 0,15)`],
        ["drift", m.drift <= 15, `drift: der Azimut ${m.drift}° neben dem Fahrtvektor`],
        ["quelle", m.quelle, "quelle: der Wirt reicht nicht den Fahr-Zustand seines Wagens"],
        ["fov", m.fov && m.fov[10] >= 3.2, `fov +${m.fov && m.fov[10]}° bei 10 m/s (Soll ≥ 3,2°)`],
        ["zeigt", m.zeigt <= 0.01, `zeigt: camera.fov ${m.zeigt}° neben Ruhe + Tempo`],
        ["schreiber", String(m.schreiber) === "_kamFov", `schreiber ${m.schreiber} (Soll EINER, _kamFov)`],
        ["orbit", m.orbit >= 20, `orbit ${m.orbit}°: die Maus dreht das Rig nicht`],
        [
            "rueck",
            !(m.orbit >= 20) || (m.rueck >= 1 && m.rueck <= 1.25),
            `rueck ${m.rueck} s nach dem Loslassen (Soll 1–1,25 s)`,
        ],
        [
            "knick",
            m.knick <= 0.25,
            `knick: die Drehrate springt nach dem Loslassen um ${m.knick} der Kurve je Bild (Soll ≤ 0,25)`,
        ],
        ["kern", !String(m.kern), `kern: dem Fahr-Kern fehlt ${m.kern}`],
        ["zoom", m.zoom, "zoom: das Auto-Repeat von Z kippt das Fernglas"],
        ["laut", m.laut, "laut: _kamSatz bricht still"],
    ];
    return soll.filter(([k, ok]) => k in m && !ok).map((s) => s[2]);
}
// DER RUCK JE BILD (T4, fzk3-drift): die zweite Differenz des Quer-Versatzes [[q, tMs] × 3] ZEITRICHTIG über die ungleichen
// Bildzeiten, auf ein 60-Hz-Bild gerechnet (gleiche Bildzeiten: q2 − 2q1 + q0). Je Bild roh zählte jede gleichförmige
// Querbewegung als Ruck — die Überblendung des Rigs (1,8 m/s) und das Mitgehen in den Schlupf am Hang trugen 0,035 m, zeitrichtig 0,0022.
function ruckJeBild([[a, ta], [b, tb], [c, tc]]) {
    return Math.abs((c - b) / (tc - tb) - (b - a) / (tb - ta)) * (2 / (tc - ta)) * (1000 / 60) ** 2;
}
// DER TEMPO-SPION (Seite: Welt UND Garage) umhüllt VC.chaseKamera: zeigt = |camera.fov − Ruhe − fovPlus des Vor-Bilds|; ein
// Schatten-Zustand ohne Maus misst Orbit und Rückkehr ab dem Loslassen in der Zeit des Rigs (dt je Aufruf).
function tempoSpion(VC, cam, quelle) {
    const [ck, sch, ruhe] = [VC.chaseKamera, {}, cam.fov];
    const m = Object.defineProperty({ n: 0, zeigt: 0, quelle: true, orbit: 0, rueck: null, fov: {} }, "ende", {
        value: () => (VC.chaseKamera = ck),
    });
    let [letzt, g0, los] = [0, 0, null];
    VC.chaseKamera = (c, g, s, dt, K, z) => {
        m.zeigt = Math.max(m.zeigt, +Math.abs(cam.fov - ruhe - letzt).toFixed(3));
        m.quelle = m.quelle && quelle(z);
        const v = ck(c, g, s, dt, K, z);
        letzt = v.fovPlus || 0;
        if (z && z.speed >= 10 && !(10 in m.fov)) m.fov[10] = +letzt.toFixed(2);
        g0 = Number.isFinite(g) ? g : g0;
        ck(sch, g0, s, dt, K, z);
        const ab = (Math.abs(Math.atan2(Math.sin(c.az - sch.az), Math.cos(c.az - sch.az))) * 180) / Math.PI;
        m.orbit = Math.max(m.orbit, Math.round(ab));
        if (!Number.isFinite(g)) [los, m.rueck] = [0, null];
        else if (los !== null && m.rueck === null) {
            los += dt;
            if (ab <= Math.max(1, 0.03 * m.orbit)) m.rueck = +los.toFixed(2);
        }
        m.n++;
        return v;
    };
    return m;
}
// DER KERN (Node): je 5 s Stand und das Tempo des vollen Atems (FAHR.kamera.tempoV), Drift 45° (vlong = vlat = 8 m/s); was ihm fehlt, nennt `kern` (nie ein Wurf).
function kernTempo(VC) {
    const kern = ["chaseKamera", "chaseGreif"].filter((n) => !VC[n]);
    if (kern[0] === "chaseKamera") return { kern };
    const K = VC.FAHR.kamera,
        dt = 1 / 60,
        vmax = K.tempoV;
    const lauf = (c, n, g, sp, q = 0) => {
        let v;
        for (let i = 0; i < n; i++)
            v = VC.chaseKamera(c, g, 0, dt, K, { vlong: sp, vlat: q, speed: Math.hypot(sp, q) });
        return v;
    };
    const arm = (v) => Math.hypot(v.x, v.y - K.blickHoehe, v.z);
    const [c0, cd] = [{}, {}];
    const [v0, v1] = [lauf(c0, 300, 0, 0), lauf(c0, 300, 0, vmax)];
    lauf(cd, 300, 0, 8, 8);
    const drift = +((Math.abs(cd.az - Math.PI / 4) * 180) / Math.PI).toFixed(1);
    // die Rückkehr in der Kurve (0,5 rad/s): die Maus hält 0,5 s und dreht das Rig 0,5 rad, dann frei — der größte
    // Sprung der Drehrate je Bild ab dem Loslassen, relativ zur Kurve
    const ck = {};
    let [az, rate, knick] = [0, 0, 0];
    for (let i = 0; i < (kern.length ? 0 : 300); i++) {
        if (i === 120) VC.chaseGreif(ck, 0.5, 0, K);
        lauf(ck, 1, i >= 120 && i < 150 ? NaN : i * dt * 0.5, 8);
        const r = (ck.az - az) / dt;
        if (i >= 150) knick = Math.max(knick, Math.abs(r - rate) / 0.5);
        [az, rate] = [ck.az, r];
    }
    const m = { kern, fovMax: +(v1.fovPlus || 0).toFixed(2), arm: +(arm(v1) / arm(v0) - 1).toFixed(3), drift };
    return kern.length ? m : Object.assign(m, { knick: +knick.toFixed(2) });
}

// ── K1 (physik K1, `--koerper`): Masse und Eintauchtiefe am Spieler-Weg (Takt, `_fahrBoden`), dann jede Zeile ρ ×2.
async function probeKoerper(opt) {
    await __weltDa();
    const A = Object.getPrototypeOf(r).constructor;
    const f = r._ensureAssetFoundry();
    await __weltDa(() => f?.ready && f.recipes?.gt && st.blueprints?.fahrzeug_gt);
    const res = { err: null };
    const hh = (a, b) => r.getTerrainHeightAt(a, b);
    let tMs = performance.now();
    try {
        const see = (await window.__wasserOrte({ mess: opt.messort })).see;
        const tief = (x, z) => r._koerperWasser(x, z, hh(x, z)) - hh(x, z);
        let ort = null;
        for (let ring = 0; see && ring <= 160 && !ort; ring++)
            for (let k = 0; k < Math.max(1, ring * 6) && !ort; k++) {
                const w = (k / Math.max(1, ring * 6)) * Math.PI * 2;
                const [x, z] = [see.x + Math.cos(w) * ring * 3, see.z + Math.sin(w) * ring * 3];
                if ([0, 2, 4, 6].every((d) => tief(x + d, z) > 2 && !r._waterFlowAt(x + d, z)))
                    // der Spiegel am Ort JETZT über die EINE Wasser-Wahrheit, nie der Fund-Moment: der Pegel ist eine Funktion des
                    // Wetter-Felds (wetter.K3), die 300 Takte der Messung heben ihn im Regen bis zur Krone (+0,2 m)
                    ort = {
                        x,
                        z,
                        get spiegel() {
                            return r._koerperWasser(x, z, hh(x, z));
                        },
                    };
            }
        if (!(res.ort = ort)) throw new Error("kein See");
        const steuerRoh = A._steuerGesetz;
        const steht = Object.create(steuerRoh.call(A));
        steht.steuerSchritt = (sw) => (sw.v = 0);
        const mats = st.materials;
        const alt = {};
        for (const n of Object.keys(mats)) if (mats[n].builtIn && n !== "wasser") alt[n] = mats[n].rho; // die Leiber und Dinge, nie das Medium
        const box = (m, sz, y) => ({ shape: "box", material: m, size: sz, position: { x: 0, y, z: 0 } });
        for (const m of ["holz", "stein"])
            st.blueprints["_k1_" + m] = { parts: [box(m, { x: 3, y: 0.6, z: 1.4 }, 0.3)] };
        const eigen = {
            parts: [box("holz", { x: 0.15, y: 1.5, z: 0.15 }, 0), box("holz", { x: 0.6, y: 0.6, z: 0.6 }, 1.5)],
        };
        const keule = st.blueprints.klinge_keule;
        const messe = () => {
            const pm = st.playerMesh;
            pm.position.set(ort.x, ort.spiegel - 0.4 + A.PLAYER_FOOT_OFFSET, ort.z);
            st.playerVel.setValue(0, 0, 0);
            A._steuerGesetz = () => steht;
            st.maxCreatures = st.creatures.length + 1;
            const wolf = r.spawnCreatureAt(ort.x + 3, ort.spiegel, ort.z, "calm", "wolf", {
                precise: true,
                bodySize: 1,
            });
            wolf.userData._steuer = { gier: 0, v: 0 };
            for (let i = 0; i < 300; i++) r._gameLoopTick((tMs += 16.7));
            A._steuerGesetz = steuerRoh;
            const leib = (q, fuss, schwimmt, mensch) => {
                const g = hh(q.position.x, q.position.z);
                const sp = r._koerperWasser(q.position.x, q.position.z, g);
                const [kg, traegt] = [r._stossKoerper(q, {}).m, r._leibGetragen(mensch)];
                return { kg, tief: +(sp - fuss).toFixed(3), grund: +(sp - g).toFixed(3), schwimmt, traegt };
            };
            const o = { spieler: leib(pm, pm.position.y - A.PLAYER_FOOT_OFFSET, !!st.playerUnderwater, true) };
            o.wolf = leib(
                wolf,
                wolf.position.y,
                r._kreaturSchwimmt(wolf, hh(wolf.position.x, wolf.position.z)) !== null
            );
            st.playerVel.setValue(3, 0, 0);
            wolf.userData._stossV = { x: 0, z: 0 };
            o.stoss = { J: r._stossPaar(pm, wolf, 1, 0), dvA: 3 - st.playerVel.x(), dvB: wolf.userData._stossV.x };
            st.playerVel.setValue(0, 0, 0);
            r.removeCreature(wolf);
            const werk = (typ) => {
                const e = r.spawnArchitecture(
                    typ,
                    { x: ort.x, y: hh(ort.x, ort.z), z: ort.z },
                    { silent: true, precise: true }
                );
                try {
                    const prof = r._vehicleProfile(e);
                    const K = r._stossKoerper(e, {});
                    const bp = st.blueprints[e.type];
                    const hu = r._teileHuelle(bp);
                    return {
                        kg: K ? K.m : bp.parts.reduce((m, p) => m + r._teilMasse(p), 0),
                        rho: prof.dichte,
                        anteil: r._eintauchAnteil(prof.dichte),
                        schwimmt: prof.floats,
                        tief: +(ort.spiegel - r._fahrBoden(e)(ort.x, ort.z)).toFixed(3),
                        grund: +(ort.spiegel - hh(ort.x, ort.z)).toFixed(3),
                        kernKg: K && K.G.m * window.__vehicleCore.FAHR.masseDichte,
                        wasserK: K && K.G.wasser.kStirn,
                        H: hu.y1 - hu.y0,
                    };
                } finally {
                    r.removeArchitecture(e);
                }
            };
            [o.wagen, o.holz, o.stein] = ["fahrzeug_gt", "_k1_holz", "_k1_stein"].map(werk);
            const lab = window.__schmiedeCore.kampfMasze("keule").masseKg;
            o.geschmiedet = {
                kg: r._schmiedeKampfMasze(keule).masseKg,
                labKg: lab,
                dauer: r._swingDauerFuerBlueprint(keule),
            };
            o.lose = { kg: r._geraetMasze(eigen).masseKg, dauer: r._swingDauerFuerBlueprint(eigen) };
            return o;
        };
        res.vor = messe();
        try {
            for (const n of Object.keys(alt)) mats[n].rho = alt[n] * 2;
            res.mutiert = Object.keys(alt).length;
            res.nach = messe();
        } finally {
            for (const n of Object.keys(alt)) mats[n].rho = alt[n];
            for (const m of ["holz", "stein"]) delete st.blueprints["_k1_" + m];
        }
        Object.assign(res, {
            refKg: window.__tetrapodaCore.KAMPF.refKg,
            rhoBlech: mats.blech.rho,
            brustM: A._schwimmBrustM(),
            rhoW: A._fahrGesetz().wasserRho,
        });
        // das Labor: der Guss des Körperstudios (Saat 0, Start-Dials), sein Leib in Metern (6 E = 8 Kopf-Einheiten) × ρ(leib)
        const sk = BAKERS_BY_KIND.koerper(window.__koerperCore, "mensch", 0, 0, undefined).userData.__skelett;
        const w = sk.joints.find((j) => j.name === sk.root).scale;
        res.labMensch = sk.leibV * w[0] * w[1] * w[2] * ((8 * A.PLAYER_KH) / 6) ** 3 * mats.leib.rho;
    } catch (e) {
        res.err = String(e?.stack || e);
    }
    return res;
}

module.exports = { probeLeben, probeKoerper, tempoVerdict, tempoSpion, kernTempo, ruckJeBild };
