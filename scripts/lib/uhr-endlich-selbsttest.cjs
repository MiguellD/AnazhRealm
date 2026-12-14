#!/usr/bin/env node
"use strict";
// DIE UHR IST ENDLICH (A140) — der Selbsttest der drei Chokepoints an ihren Büchern, ohne Welt (node, ms): der Takt nimmt nur
// ein endliches delta (`_loopLeib`), die Uhr der Welt nur endliche Zeit (`_weltUhrNeu`), der Stand schreibt und liest nur
// endliche Lage (`_standTafel` playerPosition, `_loadStateRestorePlayerPosition`). Die Mutanten sind die Bücher von davor
// (`--mutant <ref>`: dieselben Proben an `git show <ref>:stamm/…`) — sie fallen rot. Band: ECMA-262 §21.3.2.24/25 (Math.max/min
// mit NaN ergibt NaN), JSON.stringify(NaN) === "null" (§25.5.2.2).
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { execFileSync } = require("child_process");

const WURZEL = path.join(__dirname, "..", "..");
const BUECHER = { takt: "stamm/dirigent-takt.js", welten: "stamm/speicher-welten.js", laden: "stamm/speicher-laden.js" };

function buch(datei, ref) {
    const text = ref
        ? execFileSync("git", ["show", `${ref}:${datei}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 64 << 20 })
        : fs.readFileSync(path.join(WURZEL, datei), "utf8");
    const name = /^class (\w+)/m.exec(text)[1];
    const ctx = vm.createContext({ AnazhRealm: class AnazhRealm {}, performance: { now: () => 1000 }, console });
    ctx.AnazhRealm.TAKT_DECKEL_S = 0.1;
    // nur die Klasse: das Ende eines Buchs liest Statics anderer Bücher
    vm.runInContext(text.slice(0, text.indexOf("\n}\n") + 3) + `\n;globalThis.__B = ${name};`, ctx, { filename: datei });
    return ctx.__B.prototype;
}

function proben(ref) {
    const rot = [];
    const P = { takt: buch(BUECHER.takt, ref), welten: buch(BUECHER.welten, ref), laden: buch(BUECHER.laden, ref) };
    // (1) der Takt nach einem Tausch mit undefinierter Uhr: delta endlich, die Uhr steht wieder, der Bruch beim Namen
    for (const uhr of [undefined, NaN]) {
        const brueche = [];
        let delta = "nie";
        const w = {
            _loopZeit: uhr,
            _taktNachT: undefined,
            _uhrKopf() {},
            _bruchMelden: (t) => brueche.push(t),
            _eingabeTakt: (d) => (delta = d),
            _perfSenseLap() {},
            _portalOverlay: true,
            _tickKarteAbzug() {},
            state: { spielZeit: 0 },
        };
        P.takt._loopLeib.call(w, 2000);
        if (!Number.isFinite(delta)) rot.push(`TAKT: Uhr ${uhr} → delta ${delta}`);
        if (!Number.isFinite(w._loopZeit)) rot.push(`TAKT: Uhr ${uhr} → _loopZeit danach ${w._loopZeit}`);
        if (!brueche.some((b) => /TAKT/.test(b))) rot.push(`TAKT: Uhr ${uhr} → kein Bruch beim Namen`);
    }
    // (1b) ein gesunder Takt bleibt still und trägt sein delta
    {
        const brueche = [];
        let delta = null;
        const w = { _loopZeit: 1950, _uhrKopf() {}, _bruchMelden: (t) => brueche.push(t), _eingabeTakt: (d) => (delta = d) };
        Object.assign(w, { _perfSenseLap() {}, _portalOverlay: true, _tickKarteAbzug() {}, state: { spielZeit: 0 } });
        P.takt._loopLeib.call(w, 2000);
        if (Math.abs(delta - 0.05) > 1e-12 || brueche.length) rot.push(`TAKT gesund: delta ${delta}, Brüche ${brueche.length}`);
    }
    // (2) die Uhr der Welt nimmt nur endliche Zeit
    {
        const brueche = [];
        const w = { state: { spielZeit: 5, _uhrSpielZeit: 5 }, _bruchMelden: (t) => brueche.push(t) };
        P.takt._weltUhrNeu.call(w, NaN);
        if (!Number.isFinite(w.state.spielZeit) || !Number.isFinite(w.state._uhrSpielZeit))
            rot.push(`WELT-UHR: _weltUhrNeu(NaN) → spielZeit ${w.state.spielZeit}`);
        P.takt._weltUhrNeu.call(w, 7);
        if (w.state.spielZeit !== 7) rot.push(`WELT-UHR: _weltUhrNeu(7) → ${w.state.spielZeit}`);
    }
    // (3) der Stand schreibt nur endliche Lage und Uhr — durch JSON, wie er reist
    {
        const brueche = [];
        const pos = { x: 10, y: 20, z: 30 };
        const w = {
            state: { playerMesh: { position: pos }, spielZeit: 12, timeOfDay: 0.25, player: {} },
            _bruchMelden: (t) => brueche.push(t),
        };
        const tafel = P.welten._standTafel.call(w);
        const feld = (k) => JSON.parse(JSON.stringify({ v: tafel.find((z) => z[0] === k)[1](false, {}) })).v;
        feld("playerPosition");
        Object.assign(pos, { x: NaN, y: NaN, z: 3 });
        Object.assign(w.state, { spielZeit: NaN, timeOfDay: NaN });
        const lage = feld("playerPosition");
        if (!(lage && lage.x === 10 && lage.y === 20 && lage.z === 30)) rot.push(`STAND schreibt: Lage ${JSON.stringify(lage)}`);
        if (feld("spielZeit") !== null) rot.push(`STAND schreibt: spielZeit ${feld("spielZeit")}`);
        if (feld("timeOfDay") !== 0.25 && feld("timeOfDay") !== 0.5) rot.push(`STAND schreibt: timeOfDay ${feld("timeOfDay")}`);
        if (!brueche.some((b) => /STAND/.test(b))) rot.push("STAND schreibt: kein Bruch beim Namen");
    }
    // (4) der Stand liest nur endliche Lage: NaN reiste als null — der Spieler steht nie an (0, 5, 0) aus nichts
    {
        const brueche = [];
        const mesh = { position: { x: 1, y: 2, z: 3, set(x, y, z) { Object.assign(this, { x, y, z }); } }, visible: false }; // prettier-ignore
        const w = { state: { playerMesh: mesh, terrainEverGenerated: false }, log() {}, _bruchMelden: (t) => brueche.push(t) };
        P.laden._loadStateRestorePlayerPosition.call(w, { playerPosition: { x: null, y: null, z: 7 } });
        if (w.state.terrainEverGenerated || mesh.position.x !== 1) rot.push(`STAND liest: Lage (${mesh.position.x}, ${mesh.position.y}, ${mesh.position.z})`); // prettier-ignore
        P.laden._loadStateRestorePlayerPosition.call(w, { playerPosition: { x: 4, y: 5, z: 6 } });
        if (mesh.position.z !== 6 || !w.state.terrainEverGenerated) rot.push("STAND liest: endliche Lage nicht genommen");
    }
    return rot;
}

const i = process.argv.indexOf("--mutant");
const ref = i > 0 ? process.argv[i + 1] : null;
const rot = proben(ref);
if (ref) {
    console.log(`MUTANT ${ref}: ${rot.length} rot${rot.length ? " — " + rot.join(" · ") : ""}`);
    process.exit(rot.length ? 0 : 1); // der Mutant MUSS fallen
}
console.log(rot.length ? `ROT ${rot.length}: ${rot.join(" · ")}` : "GRÜN: Takt, Welt-Uhr und Stand nehmen nur Endliches (4 Proben)");
process.exit(rot.length ? 1 : 0);
