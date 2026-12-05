// DER REFLEX SITZT IM SCHUB (Koordinator 4.12. Kopf 12: der Zug fiel dreimal hintereinander an der Vorab-Statik — z1085 k198 und
// z1086 k200 „(W) WANDUHR dirigent-regler _flightRecorderTick: 4 Leser, die Tafel trägt 3“, z1087 k204 „stadt-core.js §9: dorfRaster
// steht nicht in der Erklärung“ —, je Fahrt 274–337 s, der main stand ab 15:28; jedes Rot zeigte der Reflex in Sekunden, aber der
// Nerv der Meister-Welt sprach es NACH dem Schub, an einem Gerät, an dem der Täter nicht sitzt).
// git ruft den Haken vor jedem Schub (core.hooksPath = scripts/hooks, `werkbank.cjs start|folge|reflex` setzen ihn) und reicht je Ref
// eine Zeile `<lokale ref> <lokaler sha> <ferne ref> <ferner sha>`. Nur ein Schub auf refs/heads/welt fährt den Reflex
// (`werkbank.cjs reflex --schub`: die Glieder der Vorab-Statik, deren Feld die Bücher trägt, wie am Tausch, binnen REFLEX.schubMs, die langen fängt die Kette des Zugs)
// über die Bücher des Schubs (gegen die Gabel mit dem fernen Stand, ohne gelöschte). ROT hält den Schub mit der Zeile des Glieds;
// reißt die Frist oder fällt der Reflex selbst, lässt der Haken durch und sagt es laut (die Kette des Zugs fängt es) — er hält nie
// länger als HAKEN.fristS. Andere Zweige (koordination, punkte-maschine) berührt er nicht.
"use strict";
require("../lib/kein-fenster.cjs"); // KEIN FENSTER: kein Kind dieses Werkzeugs öffnet eine Konsole (Schöpfer 4.12.: „du basht 100 fenster“)
const cp = require("child_process");

const HAKEN = Object.freeze({ ref: "refs/heads/welt", gegen: "origin/welt", fristS: 270, liveS: 90, leer: /^0+$/ });
// DIE WELT DES GERÄTS (Meister 23:38: `welt: 4496` stand hier fest — an OMEN (Welt 4851) und GTX lief der Live-Teil ins Leere und
// winkte durch, omen-b 85655ec1 kam mit einem Wurf im Ort-Faden auf die Linie): der Port steht dort, wo die Folge ihn beim Start
// schreibt (`git config werkbank.welt`, `werkbank.cjs folge`) → Zahl | null
function weltPort(git) {
    const n = Number(String(git(["config", "--get", "werkbank.welt"]).stdout || "").trim());
    return Number.isInteger(n) && n > 0 ? n : null;
}

// DIE LINIE BLEIBT GERADE (Koordinator 4.12. K1 (a): 156 von 651 Commits der Linie hießen „Merge remote-tracking branch“; ein Macher
// schob gegen einen alten Stand, am Meister kollidierte es): je Schub auf welt (rein bis auf `git`) → null, oder { R, L, grund }
// — „weiter“: der ferne Stand liegt nicht im Kopf (die Linie ging weiter), „merge“: der Schub trägt n Merge-Commits
function linienUrteil(text, git) {
    for (const z of String(text || "").split(/\r?\n/)) {
        const [, L, fern, R] = z.trim().split(/\s+/);
        if (fern !== HAKEN.ref || !L || HAKEN.leer.test(L) || !R || HAKEN.leer.test(R)) continue;
        if (git(["merge-base", "--is-ancestor", R, L]).status !== 0) return { R, L, grund: "weiter" };
        const n = git(["rev-list", "--merges", `${R}..${L}`]).stdout.split("\n").filter(Boolean).length;
        if (n) return { R, L, grund: "merge", n };
    }
    return null;
}
// … und stellt um, wo git es ohne Text-Konflikt kann: der Kopf des Baums IST der Schub und der Baum ist sauber → `git rebase <R>`
// (die eigenen Commits auf den Kopf der Linie, Merges fallen weg); ein Konflikt bricht ab und nennt die Dateien. Der Schub selbst fällt
// immer (git schiebt die alte Fassung) — derselbe Befehl schiebt den umgestellten Kopf
function umstellen(u, git) {
    const kopf = git(["rev-parse", "HEAD"]).stdout.trim();
    if (kopf !== u.L || git(["status", "--porcelain", "--untracked-files=no"]).stdout.trim()) return `HAKEN: ${u.grund === "merge" ? `dein Schub trägt ${u.n} Merge-Commit(s)` : "die Linie ging weiter"} — \`git pull --rebase origin welt\` und schiebe neu (kein Merge auf der Linie)`; // prettier-ignore
    if (git(["cat-file", "-e", u.R + "^{commit}"]).status !== 0) git(["fetch", "-q", "origin", "welt"]);
    const r = git(["rebase", "-q", u.R]);
    if (r.status === 0) return `HAKEN: umgestellt auf die Linie (${u.R.slice(0, 8)}) — dein Kopf ist jetzt ${git(["rev-parse", "--short=8", "HEAD"]).stdout.trim()} ohne Merge; schiebe neu (derselbe Befehl)`; // prettier-ignore
    const konflikt = git(["diff", "--name-only", "--diff-filter=U"]).stdout.split("\n").filter(Boolean);
    git(["rebase", "--abort"]);
    return `HAKEN: die Linie (${u.R.slice(0, 8)}) und dein Kopf ändern dieselben Zeilen in ${konflikt.join(", ") || "(git nennt keine Datei)"} — mische von Hand (git pull --rebase origin welt), dann schiebe neu`; // prettier-ignore
}

// DEIN URTEIL (rein; Koordinator 4.12. Kopf 9: der Nerv endet am Schneider, nicht beim Koordinator): je Kopf auf welt die EINE Zeile
// mit dem Befehl, der zurückgibt, was die Welt des Geräts (`weltPort`) beim Tausch dieses Kopfs spürte (`werkbank.cjs urteil`)
function urteilZeilen(text, port) {
    const aus = [];
    for (const z of String(text || "").split(/\r?\n/)) {
        const [, lokal, fern] = z.trim().split(/\s+/);
        if (fern === HAKEN.ref && lokal && !HAKEN.leer.test(lokal)) aus.push(`dein Urteil: node scripts/werkbank.cjs urteil ${lokal.slice(0, 12)} --port ${port}`);
    }
    return aus;
}

// DIE BÜCHER DES SCHUBS (rein bis auf `git`): je Zeile auf welt die Dateien zwischen der Gabel mit dem fernen Stand und dem lokalen
// (ACMR: ein gelöschtes Buch hat nichts zu prüfen); ohne fernen Stand im Klon gilt HAKEN.gegen
function schubBuecher(text, git) {
    const aus = new Set();
    for (const z of String(text || "").split(/\r?\n/)) {
        const [, lokal, fern, fernSha] = z.trim().split(/\s+/);
        if (fern !== HAKEN.ref || !lokal || HAKEN.leer.test(lokal)) continue;
        const basis = fernSha && !HAKEN.leer.test(fernSha) && git(["cat-file", "-e", fernSha + "^{commit}"]).status === 0 ? fernSha : HAKEN.gegen;
        const d = git(["diff", "--name-only", "--diff-filter=ACMR", `${basis}...${lokal}`]);
        if (d.status !== 0) throw new Error(`git diff ${basis}...${lokal.slice(0, 10)}: ${String(d.stderr).trim().slice(0, 160)}`);
        for (const x of d.stdout.split("\n")) if (x.trim()) aus.add(x.trim());
    }
    return [...aus];
}
// DAS URTEIL DES HAKENS (rein): der Ausgang des Reflexes → { halten, zeile }
// DAS FREMDE ROT (rein; 4.12. 18:55: der Schub von fluss hielt dreimal an diag-studio-vertrag — „laufAbfluss“ in gelaende-core.js,
// „ERDE_HYPS“ in planet-core.js, „PREIS_RUHE_S || 65“ in stamm/dirigent-regler.js —, alles Rot der Linie, kein Buch des Schubs): nennen
// die Rot-Zeilen Dateien und keine davon ist ein Buch des Schubs, ist es nicht seins — er geht, laut mit den Tätern; nennen sie
// keine Datei, hält er (nie geraten)
// JE ROTEM GLIED (fluss 5.12.: die Wetter-Wache nennt ihre Täter ohne Endung — „siedlung-satz:367 performance.now“ —, die Liste las nur
// Namen mit Endung; stand daneben ein fremdes Rot mit Dateinamen, ging ein eigenes Rot der Wache als fremd durch): jedes rote Glied muss
// selbst eine Datei nennen, und keine davon darf ein Buch des Schubs sein — auch beim Stamm ohne Endung (`name:zeile`)
function fremdesRot(aus, buecher) {
    const alle = new Set();
    const stamm = (b) => b.replace(/^.*\//, "").replace(/\.\w+$/, "");
    const eigenB = (d) => (buecher || []).some((b) => b === d || b.endsWith("/" + d) || d.endsWith("/" + b) || stamm(b) === d);
    for (const block of ("\n" + String(aus || "")).split(/\n\s*ROT /).slice(1)) {
        const genannt = new Set();
        for (const z of block.split("\n"))
            if (/❌/.test(z)) {
                for (const m of z.matchAll(/\b((?:[\w-]+\/)*[\w.-]+\.(?:c?js|mjs|json|md|html))\b/g)) genannt.add(m[1]);
                for (const m of z.matchAll(/(?<![\w./-])([\w-]+):\d+\b/g)) genannt.add(m[1]);
            }
        if (!genannt.size || [...genannt].some(eigenB)) return null;
        for (const d of genannt) alle.add(d);
    }
    return alle.size ? [...alle] : null;
}
function hakenUrteil(status, signal, aus, buecher = null) {
    const z = String(aus || "");
    // KEIN UNGEURTEILTES GLIED GEHT (Koordinator 5.12.: f78328fb und 195f521f kamen mit roter diag-wetter-wache --quelle durch, „nicht jedes
    // Glied geurteilt — der Schub geht“): was der Reflex am Buch nicht urteilte — über seiner Frist, an der Frist des Hakens gerissen, oder
    // weil er selbst fiel —, hält den Schub wie ein Rot; der Grund steht beim Namen (die Glieder des Reflexes sind die am Buch des Schubs)
    if (signal || status === null) return { halten: true, zeile: `HAKEN: der Schub auf welt HÄLT — der Reflex riss die Frist ${HAKEN.fristS} s, kein Glied ist sicher geurteilt; schiebe neu, wenn die Last sinkt` }; // prettier-ignore
    if (/über der Frist/.test(z)) return { halten: true, zeile: "HAKEN: der Schub auf welt HÄLT — nicht jedes Glied am Buch geurteilt (oben beim Namen); schiebe neu, wenn die Last sinkt" }; // prettier-ignore
    const fremd = status === 1 && buecher ? fremdesRot(z, buecher) : null;
    if (fremd) return { halten: false, zeile: `HAKEN: das Rot nennt nur fremde Bücher (${fremd.slice(0, 4).join(", ")}) — kein Buch deines Schubs; er geht, die Täter heilen vorwärts` }; // prettier-ignore
    if (status === 1 && /\n?\s*ROT /.test(z)) return { halten: true, zeile: "HAKEN: der Schub auf welt HÄLT — der Reflex nennt ROT (oben, mit der Zeile des Glieds); heile und schiebe neu" };
    if (status === 0) return { halten: false, zeile: null };
    return { halten: true, zeile: `HAKEN: der Schub auf welt HÄLT — der Reflex fiel selbst (Ausgang ${status}): ${z.trim().split("\n").pop().slice(0, 200)}` }; // prettier-ignore
}

function selbsttest() {
    const f = [];
    const git = (a) => {
        if (a[0] === "cat-file") return { status: a[2].startsWith("bbbb") ? 0 : 1 };
        return { status: 0, stdout: a[3] === "bbbb...aaaa" ? "stamm/a.js\nscripts/b.cjs\n" : a[3] === "origin/welt...cccc" ? "stadt-core.js\n" : "" };
    };
    const soll = (ist, s, was) => JSON.stringify(ist) !== JSON.stringify(s) && f.push(`${was}: ${JSON.stringify(ist)}, Soll ${JSON.stringify(s)}`);
    soll(schubBuecher("refs/heads/x aaaa refs/heads/welt bbbb\n", git), ["stamm/a.js", "scripts/b.cjs"], "ein Schub auf welt: die Bücher seit dem fernen Stand");
    soll(schubBuecher("refs/heads/x cccc refs/heads/welt 0000\n", git), ["stadt-core.js"], "ein neuer Zweig welt: gegen origin/welt");
    soll(schubBuecher("refs/heads/x cccc refs/heads/welt dddd\n", git), ["stadt-core.js"], "ein ferner Stand, den der Klon nicht trägt: gegen origin/welt");
    soll(schubBuecher("refs/heads/k aaaa refs/heads/koordination bbbb\nrefs/heads/p aaaa refs/heads/punkte-maschine bbbb\n", git), [], "koordination und punkte-maschine: nichts");
    soll(schubBuecher("(delete) 0000 refs/heads/welt bbbb\n", git), [], "ein Löschen von welt: nichts zu prüfen");
    soll(hakenUrteil(1, null, "REFLEX …\n  ROT diag-wetter-wache --quelle (4.1 s)\n").halten, true, "ROT hält");
    soll(hakenUrteil(0, null, "REFLEX … kein Rot").halten, false, "kein Rot geht");
    soll(hakenUrteil(null, "SIGTERM", "").halten, true, "die gerissene Frist hält");
    soll(hakenUrteil(2, null, "werkbank.cjs ABSTURZ: x").halten, true, "ein Absturz des Reflexes hält");
    soll(hakenUrteil(0, null, "REFLEX im Schub · über der Frist 120.0 s nicht geurteilt (der Nerv feuert sie): diag-wetter-wache --quelle").halten, true, "ein ungeurteiltes Glied hält"); // prettier-ignore
    soll(/nicht jedes Glied/.test(hakenUrteil(0, null, "über der Frist 40.0 s nicht geurteilt").zeile), true, "ungeurteilte Glieder stehen beim Namen");
    const vertrag = "  ROT diag-studio-vertrag (6.1 s)\n  ❌ planet-core.js: §9: ERDE_HYPS steht nicht in der Erklärung\n  ❌ 1 Täter: stamm/dirigent-regler.js:1524 ersatz\n";
    soll(hakenUrteil(1, null, vertrag, ["stamm/studio-bruecke.js", "scripts/werkbank.cjs"]).halten, false, "ein Rot, das nur fremde Bücher nennt, geht");
    soll(hakenUrteil(1, null, vertrag, ["stamm/dirigent-regler.js"]).halten, true, "ein Rot an einem Buch des Schubs hält");
    soll(hakenUrteil(1, null, "  ROT x (1 s)\n  ❌ das Gesetz bricht\n", ["stamm/a.js"]).halten, true, "ein Rot ohne Datei hält");
    const wache = "  ROT diag-wetter-wache --quelle (6 s)\n    ❌ ROT — (W) WANDUHR _willeBis liest die Gerätezeit ohne Grund — siedlung-satz:367 performance.now\n";
    soll(hakenUrteil(1, null, vertrag + wache, ["stamm/siedlung-satz.js"]).halten, true, "ein eigenes Rot ohne Endung neben fremdem Rot hält"); // prettier-ignore
    soll(hakenUrteil(1, null, vertrag + wache, ["stamm/studio-bruecke.js"]).halten, false, "ein fremdes Rot ohne Endung geht"); // prettier-ignore
    soll(urteilZeilen("refs/heads/x aaaabbbbccccdddd refs/heads/welt 0000\nrefs/heads/k eeee refs/heads/koordination ffff\n", 4851), [`dein Urteil: node scripts/werkbank.cjs urteil aaaabbbbcccc --port 4851`], "dein Urteil: nur der Kopf auf welt");
    soll(urteilZeilen("(delete) 0000 refs/heads/welt bbbb\n", 4851), [], "ein Löschen von welt: kein Urteil");
    const lg = (vorn, merges) => (a) => (a[0] === "merge-base" ? { status: vorn ? 0 : 1 } : { status: 0, stdout: merges });
    soll(linienUrteil("refs/heads/x aaaa refs/heads/welt bbbb\n", lg(true, "")), null, "ein gerader Schub auf welt geht");
    soll(linienUrteil("refs/heads/x aaaa refs/heads/welt bbbb\n", lg(false, "")), { R: "bbbb", L: "aaaa", grund: "weiter" }, "die Linie ging weiter: umstellen");
    soll(linienUrteil("refs/heads/x aaaa refs/heads/welt bbbb\n", lg(true, "m1\nm2\n")), { R: "bbbb", L: "aaaa", grund: "merge", n: 2 }, "Merge-Commits im Schub: umstellen");
    soll(linienUrteil("refs/heads/x aaaa refs/heads/welt 0000\nrefs/heads/k aaaa refs/heads/koordination bbbb\n", lg(false, "m\n")), null, "ein neuer Zweig welt und andere Zweige: nichts");
    soll(weltPort(() => ({ status: 0, stdout: "4851\n" })), 4851, "der Port der Welt kommt aus git config werkbank.welt");
    soll(weltPort(() => ({ status: 1, stdout: "" })), null, "ohne Eintrag keine Welt (nie ein fester Port)");
    if (f.length) {
        console.error("❌ SELBSTTEST ROT — " + f.join(" · "));
        process.exit(1);
    }
    console.log("✅ SELBSTTEST GRÜN — der Haken prüft nur einen Schub auf welt (die Bücher seit der Gabel, ohne gelöschte, ein unbekannter ferner Stand gegen origin/welt), ROT hält, ein ungeurteiltes Glied, eine gerissene Frist und ein fallender Reflex halten, jeder Schub auf welt nennt den Befehl seines Urteils; die Linie bleibt gerade (ein Schub gegen einen alten Stand oder mit Merge-Commits fällt und wird umgestellt)");
}

if (require.main === module) {
    if (process.argv.includes("--selbsttest") || process.argv.includes("--selftest")) selbsttest();
    else {
        const git = (a) => cp.spawnSync("git", a, { encoding: "utf8", windowsHide: true });
        let ein = "";
        process.stdin.on("data", (d) => (ein += d));
        process.stdin.on("end", () => {
            let buecher;
            try {
                buecher = schubBuecher(ein, git);
            } catch (e) {
                console.error(`HAKEN: die Bücher des Schubs fehlen (${e.message}) — der Schub geht, laut`);
                process.exit(0);
            }
            const port = weltPort(git);
            const urteil = () => port && urteilZeilen(ein, port).forEach((z) => console.error(z));
            const lu = linienUrteil(ein, git);
            if (lu) {
                console.error(umstellen(lu, git));
                process.exit(1);
            }
            if (!buecher.length) process.exit((urteil(), 0));
            const t0 = Date.now();
            const r = cp.spawnSync(process.execPath, ["scripts/werkbank.cjs", "reflex", ...buecher, "--schub"], { encoding: "utf8", windowsHide: true, timeout: HAKEN.fristS * 1000, killSignal: "SIGKILL", maxBuffer: 1 << 26 }); // prettier-ignore
            const aus = (r.stdout || "") + (r.stderr || "");
            process.stderr.write(aus);
            const u = hakenUrteil(r.error && r.error.code === "ETIMEDOUT" ? null : r.status, r.signal, aus, buecher);
            if (u.zeile) console.error(`${u.zeile} (${((Date.now() - t0) / 1000).toFixed(1)} s, ${buecher.length} Bücher)`);
            if (u.halten) process.exit(1);
            // DER SCHUB IST DER TAUSCH (K1 (b)–(d), `werkbank.cjs schub`): die Bücher des Kopfs in die lebende Welt (`weltPort`), ihr
            // Urteil hier auf der Konsole — ROT hält den Schub (die Welt tauschte zurück), GRÜN bleibt in der Welt und git bucht;
            // kann die Welt nicht heiß urteilen (kalt, nicht da, Frist), geht der Schub laut und die Folge urteilt (`urteil`)
            const zeile = ein.split(/\r?\n/).map((z) => z.trim().split(/\s+/)).find((z) => z[2] === HAKEN.ref && z[1] && !HAKEN.leer.test(z[1]));
            if (!port) process.exit((console.error("HAKEN: kein Live-Urteil: keine Welt am Gerät — `git config werkbank.welt` fehlt (die Folge schreibt den Port ihrer Welt beim Start) — der Schub geht, laut"), 0)); // prettier-ignore
            const autor = process.env.WERKBANK_AUTOR || require("path").basename(process.cwd());
            const t1 = Date.now();
            const w = cp.spawnSync(process.execPath, ["scripts/werkbank.cjs", "schub", zeile[1], "--gegen", zeile[3] || "", "--port", String(port), "--autor", autor], { encoding: "utf8", windowsHide: true, timeout: HAKEN.liveS * 1000, killSignal: "SIGKILL", maxBuffer: 1 << 26 }); // prettier-ignore
            process.stderr.write((w.stdout || "") + (w.stderr || ""));
            const s = (Date.now() - t1) / 1000;
            if (w.status === 1) process.exit((console.error(`HAKEN: der Schub auf welt HÄLT — die lebende Welt urteilte ROT (oben) nach ${s.toFixed(1)} s`), 1)); // prettier-ignore
            if (w.status !== 0) console.error(`HAKEN: die Welt urteilte nicht heiß (${w.status === null ? `Frist ${HAKEN.liveS} s` : `Ausgang ${w.status}`}, ${s.toFixed(1)} s) — der Schub geht, die Folge urteilt`), urteil(); // prettier-ignore
            process.exit(0);
        });
    }
}
module.exports = { schubBuecher, hakenUrteil, urteilZeilen, linienUrteil, weltPort, HAKEN };
