// glieder-lauf.cjs — DIE KETTE IN GLIEDERN: ein npm-Skript, das eine &&-Kette ist (`check:statik:glieder`), läuft Glied für Glied
// auf n Fäden statt eines nach dem anderen. Die Kette in package.json bleibt die EINE Quelle ihrer Glieder (`npm run -s X` darin
// löst dieser Läufer bis auf die Befehle auf, wie gate:ci-deckung `aufloesen`); hier steht nur, WIE sie läuft.
//
// DAS URTEIL IST DAS DER SERIELLEN KETTE: Ausgang 1, sobald ein Glied rot ist, und genannt wird ZUERST das rote Glied, an dem
// `&&` gehalten hätte (das erste in Ketten-Ordnung — nie das, das zuerst fertig war), danach jedes weitere rote. Ein grünes Urteil
// heißt: jedes Glied lief und endete mit 0 — dasselbe wie die serielle Kette.
//
// Gemessen (GTX 1050, i7-950 4 Kerne/8 Fäden, main a5bc5088): seriell `npm run check:statik:glieder` gegen diesen Läufer am
// selben Baum — die Zahl steht im Commit. Die Reihenfolge des Starts: das längste Glied zuerst (die Zeiten des letzten Laufs in
// artifacts/glieder-lauf/<skript>.json), ohne Zeiten die Ketten-Ordnung. Ein Glied, das läuft und schweigt, nennt die
// Herzschlag-Zeile alle 60 s beim Namen (ein hängendes Glied hielt die serielle Kette ebenso — hier steht es mit Name da).
//
//   node scripts/glieder-lauf.cjs <npm-skript> [--faeden n]   (n: GLIEDER_FAEDEN, sonst die Hälfte der logischen Kerne, ≥ 2)
//   node scripts/glieder-lauf.cjs --selbsttest                 (in check:statik: das Urteil der Ketten-Ordnung, die Auflösung)
"use strict";
const { spawn } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
// DER EINE SCHLAF und DER EINE ABSTURZ-FÄNGER der Boot-Lib (die Stall-Akte, voll 17/18 an 1063e686: „Träger glieder-lauf.cjs“)
const { sleep, hauptLauf } = require("./lib/welt-boot.cjs");

const ROOT = path.resolve(__dirname, "..");
const NPM_RUN = /^npm run (?:(?:-s|--silent) )?([\w:.@/-]+)$/;

// Die Glieder einer &&-Kette: geteilt nur an `&&` außerhalb von Anführungszeichen (`node -e "a && b"` bleibt EIN Glied).
// Andere Operatoren (`||`, `|`, `;`) trägt die Kette nicht — ein Glied mit ihnen bliebe ganz, die Linse nennt es.
function kette(text) {
    const out = [];
    let cur = "",
        q = null;
    for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (q) {
            if (c === q) q = null;
            cur += c;
        } else if (c === '"' || c === "'") {
            q = c;
            cur += c;
        } else if (c === "&" && text[i + 1] === "&") {
            out.push(cur.trim());
            cur = "";
            i++;
        } else cur += c;
    }
    if (q) throw new Error(`glieder-lauf: offenes Anführungszeichen ${q} in „${text.slice(0, 80)}…"`);
    out.push(cur.trim());
    return out.filter(Boolean);
}
// Löst `npm run X` bis auf die Befehle auf (Ketten-Ordnung bleibt) — ein Skript, das keines ist, bricht laut.
function glieder(name, skripte, tiefe = 0) {
    if (typeof skripte[name] !== "string") throw new Error(`glieder-lauf: package.json kennt das Skript „${name}" nicht`);
    if (tiefe > 16) throw new Error(`glieder-lauf: „${name}" ruft sich zu tief (Kreis?)`);
    const out = [];
    for (const g of kette(skripte[name])) {
        const m = NPM_RUN.exec(g);
        if (m) out.push(...glieder(m[1], skripte, tiefe + 1));
        else out.push(g);
    }
    return out;
}
// npm legt node_modules/.bin vor den PATH und fährt das Skript in seiner Shell (Windows: cmd.exe) — dasselbe hier je Glied.
function umgebung() {
    const env = Object.assign({}, process.env);
    const k = Object.keys(env).find((x) => x.toUpperCase() === "PATH") || "PATH";
    env[k] = path.join(ROOT, "node_modules", ".bin") + path.delimiter + (env[k] || "");
    return env;
}
function fahre(cmd, env) {
    return new Promise((res) => {
        const t0 = Date.now();
        const p = spawn(cmd, { cwd: ROOT, env, shell: true, windowsHide: true });
        const teile = [];
        p.stdout.on("data", (d) => teile.push(d));
        p.stderr.on("data", (d) => teile.push(d));
        p.on("error", (e) => teile.push(Buffer.from(`\n[glieder-lauf] Start-Fehler: ${e.message}\n`)));
        p.on("close", (code, sig) => res({ code: code === null ? 1 : code, sig, ms: Date.now() - t0, aus: Buffer.concat(teile).toString("utf8") }));
    });
}
// DIE VORFAHRT DES SCHLOSSES (Koordinator 2.12.: Versuch 1 der Probe heiss-tausch K6 riss am Deckel, 1 068 s statt 362–524 s,
// während dieser Läufer auf vier Kernen neben ihr fuhr): hält ein anderer das GPU-Schloss (eine Probe des Läufers, ein Zeit- oder
// Bild-Lauf), fahren höchstens LEISE Glieder zugleich — vor JEDEM Start gelesen, auch wenn die Probe mitten im Lauf kommt. Der Ort ist
// der der kanonischen Bibliothek (koordination meisterkarte-quelle/punkte/werkzeug/gpu-schloss.sh: GPU_SCHLOSS, sonst
// <tmp>/claude/gpu-schloss); wer selbst hält, nennt sich in GLIEDER_SCHLOSS_ICH (die Zeile 1 von besitzer.txt).
const LEISE = 2;
function schlossHalter() {
    const ort = process.env.GPU_SCHLOSS || path.join(os.tmpdir(), "claude", "gpu-schloss");
    if (!fs.existsSync(ort)) return null;
    let wer = "?";
    try {
        wer = fs.readFileSync(path.join(ort, "besitzer.txt"), "utf8").split(/\r?\n/)[0].trim() || "?";
    } catch (e) {}
    return wer === process.env.GLIEDER_SCHLOSS_ICH ? null : wer;
}
// Der Lauf: höchstens n Glieder zugleich, das längste zuerst. `still` unterdrückt die Ausgabe (Selbsttest).
async function lauf(liste, { faeden, zeiten = {}, still = false, env = umgebung(), schloss = schlossHalter }) {
    const ord = liste.map((cmd, i) => ({ i, cmd }));
    const reihe = ord.slice().sort((a, b) => (zeiten[b.cmd] || 0) - (zeiten[a.cmd] || 0) || a.i - b.i);
    const erg = new Array(liste.length);
    const laeuft = new Map();
    const t0 = Date.now();
    const herz = still
        ? null
        : setInterval(() => {
              const s = [...laeuft].map(([i, t]) => `#${i + 1} ${Math.round((Date.now() - t) / 1000)} s ${liste[i].slice(0, 70)}`);
              console.log(`[glieder-lauf] ${Math.round((Date.now() - t0) / 1000)} s · ${erg.filter(Boolean).length} von ${liste.length} fertig · läuft: ${s.join(" | ")}`);
          }, 60000);
    let k = 0,
        maxZugleich = 0,
        gedrosselt = null;
    const arbeiter = async (_, w) => {
        while (k < reihe.length) {
            // Arbeiter ab LEISE wartet, solange ein anderer das Schloss hält (je 5 s gelesen)
            for (let wer; w >= LEISE && k < reihe.length && (wer = schloss()); ) {
                if (!still && gedrosselt !== wer) console.log(`[glieder-lauf] das GPU-Schloss hält „${wer}“ → höchstens ${LEISE} Glieder zugleich`);
                gedrosselt = wer;
                await sleep(still ? 50 : 5000);
            }
            if (w >= LEISE && gedrosselt) {
                if (!still) console.log(`[glieder-lauf] das GPU-Schloss ist frei → ${faeden} Fäden`);
                gedrosselt = null;
            }
            if (k >= reihe.length) return;
            const g = reihe[k++];
            laeuft.set(g.i, Date.now());
            maxZugleich = Math.max(maxZugleich, laeuft.size);
            const r = await fahre(g.cmd, env);
            laeuft.delete(g.i);
            erg[g.i] = Object.assign({ cmd: g.cmd, i: g.i }, r);
            if (!still) {
                process.stdout.write(`\n── [#${g.i + 1}/${liste.length}] ${r.code === 0 ? "GRÜN" : "ROT " + r.code} ${(r.ms / 1000).toFixed(1)} s · ${g.cmd}\n`);
                process.stdout.write(r.aus.endsWith("\n") || !r.aus ? r.aus : r.aus + "\n");
            }
        }
    };
    await Promise.all(Array.from({ length: Math.max(1, Math.min(faeden, liste.length)) }, arbeiter));
    if (herz) clearInterval(herz);
    const rot = erg.filter((r) => r.code !== 0); // Ketten-Ordnung: erg steht nach i
    return { erg, rot, maxZugleich, wandMs: Date.now() - t0, summeMs: erg.reduce((s, r) => s + r.ms, 0) };
}
function urteilZeile(name, n, faeden, r) {
    const zahl = `Wand ${(r.wandMs / 1000).toFixed(0)} s · Summe der Glieder ${(r.summeMs / 1000).toFixed(0)} s · ${faeden} Fäden`;
    if (!r.rot.length) return `GLIEDER ${name} GRÜN: ${n} von ${n} Gliedern grün · ${zahl}`;
    const [erst, ...rest] = r.rot;
    return (
        `GLIEDER ${name} ROT: ${r.rot.length} von ${n} rot · ${zahl}\n` +
        `  das Glied, an dem die Kette hielte: #${erst.i + 1} (Ausgang ${erst.code}) ${erst.cmd}` +
        (rest.length ? "\n" + rest.map((x) => `  dazu rot: #${x.i + 1} (Ausgang ${x.code}) ${x.cmd}`).join("\n") : "")
    );
}
// DER SELBSTTEST (ohne Welt, Sekunden): (a) `&&` in Anführungszeichen teilt nicht, `npm run -s` löst auf, Ordnung bleibt;
// (b) das Urteil nennt das rote Glied der KETTEN-Ordnung, auch wenn ein späteres rotes zuerst fertig ist (die Mutante
// „das zuerst fertige Rot" fiele hier); (c) grün nur, wenn jedes Glied lief.
async function selbsttest() {
    const f = [];
    const n = (s) => `node -e "${s}"`;
    const skripte = {
        k: `${n("process.exit(0)")} && npm run -s u && ${n("process.exit(3)")}`,
        u: `${n("setTimeout(()=>process.exit(1),700)")} && ${n("let a=1&&2")}`,
        g: `${n("0")} && ${n("1")}`,
    };
    const l = glieder("k", skripte);
    if (l.length !== 4) f.push(`(a) 4 Glieder erwartet, ${l.length}: ${JSON.stringify(l)}`);
    if (l[2] !== n("let a=1&&2")) f.push(`(a) das Glied mit && in Anführungszeichen zerfiel: ${JSON.stringify(l[2])}`);
    if (l[1] !== n("setTimeout(()=>process.exit(1),700)")) f.push("(a) die Ordnung der aufgelösten Kette verschob sich");
    try {
        glieder("x", skripte);
        f.push("(a) ein unbekanntes Skript brach nicht");
    } catch (e) {}
    const r = await lauf(l, { faeden: 4, still: true, schloss: () => null });
    if (r.rot.length !== 2) f.push(`(b) 2 rote Glieder erwartet, ${r.rot.length}`);
    else {
        if (r.rot[0].i !== 1) f.push(`(b) das erste Rot ist #${r.rot[0].i + 1}, Soll #2 (Ketten-Ordnung)`);
        const fertigZuerst = r.rot.slice().sort((a, b) => a.ms - b.ms)[0];
        if (fertigZuerst.i === r.rot[0].i) f.push("(b) die Probe trennt Ketten-Ordnung und Fertig-Ordnung nicht (das späte Rot war nicht zuerst fertig)");
    }
    const g = await lauf(glieder("g", skripte), { faeden: 2, still: true, schloss: () => null });
    if (g.rot.length || g.erg.length !== 2 || g.erg.some((x) => !x)) f.push("(c) die grüne Kette lief nicht ganz grün");
    // (d) die Vorfahrt: vier Glieder auf vier Fäden — hält ein anderer das Schloss, laufen höchstens LEISE zugleich; frei alle vier
    // (die Mutante „das Schloss nie lesen“ liefe mit 4 zugleich; ein Wartender endet, wenn die Reihe leer ist — sonst hinge der Lauf); ein Schloss, das mitten im Lauf frei wird, gibt die Fäden frei
    const vier = Array.from({ length: 4 }, () => n("setTimeout(()=>0,400)"));
    const frei = await lauf(vier, { faeden: 4, still: true, schloss: () => null });
    const fremd = await lauf(vier, { faeden: 4, still: true, schloss: () => "ci-runner 1/1 probe" });
    const tGeht = Date.now() + 600;
    const geht = await lauf(vier.concat(vier), { faeden: 4, still: true, schloss: () => (Date.now() < tGeht ? "ci-runner 1/1 probe" : null) });
    if (frei.maxZugleich !== 4) f.push(`(d) ohne Schloss liefen ${frei.maxZugleich} zugleich, Soll 4 (die Probe wäre vakuös)`);
    if (fremd.maxZugleich > LEISE || fremd.rot.length) f.push(`(d) unter fremdem Schloss liefen ${fremd.maxZugleich} zugleich, Soll ≤ ${LEISE}`);
    if (geht.maxZugleich <= LEISE || geht.rot.length) f.push(`(d) das frei gewordene Schloss gab die Fäden nicht frei (${geht.maxZugleich} zugleich)`);
    if (f.length) {
        console.log("GLIEDER-LAUF SELBSTTEST ROT:\n  " + f.join("\n  "));
        process.exit(1);
    }
    console.log("GLIEDER-LAUF SELBSTTEST GRÜN: && in Anführungszeichen bleibt ein Glied, npm run löst auf, das Urteil nennt das Rot der Ketten-Ordnung (#2 vor dem früher fertigen #4), grün nur ganz, unter fremdem GPU-Schloss höchstens 2 Glieder zugleich");
}
async function main() {
    // die Urteils-Wache (gate:apparat Klinge 9): die eigene ROT-Zeile trägt den Exit; die Ausgabe der Glieder reist roh
    // (process.stdout.write), ihr Urteil ist ihr eigener Ausgang — die Wache liest sie nicht
    require("./lib/urteil-zeile.cjs").wache();
    const a = process.argv.slice(2);
    if (a.includes("--selbsttest")) return selbsttest();
    const name = a.find((x) => !x.startsWith("--"));
    if (!name) throw new Error("glieder-lauf: welches npm-Skript? (node scripts/glieder-lauf.cjs <skript>)");
    const fi = a.indexOf("--faeden");
    // ohne Wort die Hälfte der logischen Kerne (i7-950: 4 Kerne mit je 2 Fäden), nie unter 2 — der GitHub-Läufer zeigt 2 vCPU
    const n = os.cpus().length;
    const faeden = Math.max(1, Number(fi >= 0 ? a[fi + 1] : process.env.GLIEDER_FAEDEN) || Math.min(n, Math.max(2, Math.floor(n / 2))));
    const skripte = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8")).scripts;
    const liste = glieder(name, skripte);
    const zdatei = path.join(ROOT, "artifacts", "glieder-lauf", name.replace(/[^\w.-]/g, "_") + ".json");
    let zeiten = {};
    try {
        zeiten = JSON.parse(fs.readFileSync(zdatei, "utf8"));
    } catch (e) {}
    // DIE NIEDRIGE PRIORITÄT (Koordinator 2.12.: die fremde Last an der Quelle): der Läufer und jedes Glied laufen unter
    // „below normal“ — Windows vererbt die Klasse BELOW_NORMAL an jedes Kind, POSIX den nice-Wert; eine Probe am selben Gerät
    // behält die Kerne, die sie braucht
    try {
        os.setPriority(process.pid, os.constants.priority.PRIORITY_BELOW_NORMAL);
    } catch (e) {
        console.log(`[glieder-lauf] Priorität nicht gesenkt: ${e.message}`);
    }
    const halter = schlossHalter();
    console.log(`[glieder-lauf] ${name}: ${liste.length} Glieder auf ${faeden} Fäden${Object.keys(zeiten).length ? " (das längste zuerst)" : ""}${halter ? ` — das GPU-Schloss hält „${halter}“: höchstens ${LEISE} zugleich, bis es frei ist` : ""}`);
    const r = await lauf(liste, { faeden, zeiten });
    try {
        fs.mkdirSync(path.dirname(zdatei), { recursive: true });
        fs.writeFileSync(zdatei, JSON.stringify(Object.fromEntries(r.erg.map((x) => [x.cmd, x.ms])), null, 1));
    } catch (e) {}
    const top = r.erg.slice().sort((x, y) => y.ms - x.ms).slice(0, 5);
    console.log(`\n[glieder-lauf] die längsten: ${top.map((x) => `#${x.i + 1} ${(x.ms / 1000).toFixed(0)} s ${x.cmd.slice(0, 60)}`).join(" · ")}`);
    console.log(urteilZeile(name, liste.length, faeden, r));
    process.exit(r.rot.length ? 1 : 0);
}
hauptLauf(main);
