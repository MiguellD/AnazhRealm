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
const cp = require("child_process");

const HAKEN = Object.freeze({ ref: "refs/heads/welt", gegen: "origin/welt", fristS: 45, leer: /^0+$/, welt: 4496 });

// DEIN URTEIL (rein; Koordinator 4.12. Kopf 9: der Nerv endet am Schneider, nicht beim Koordinator): je Kopf auf welt die EINE Zeile
// mit dem Befehl, der zurückgibt, was die Meister-Welt (HAKEN.welt) beim Tausch dieses Kopfs spürte (`werkbank.cjs urteil`)
function urteilZeilen(text) {
    const aus = [];
    for (const z of String(text || "").split(/\r?\n/)) {
        const [, lokal, fern] = z.trim().split(/\s+/);
        if (fern === HAKEN.ref && lokal && !HAKEN.leer.test(lokal)) aus.push(`dein Urteil: node scripts/werkbank.cjs urteil ${lokal.slice(0, 12)} --port ${HAKEN.welt}`);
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
function hakenUrteil(status, signal, aus) {
    const z = String(aus || "");
    if (signal || status === null) return { halten: false, zeile: `HAKEN: der Reflex riss die Frist ${HAKEN.fristS} s — der Schub geht, die Kette des Zugs urteilt` };
    if (status === 1 && /\n?\s*ROT /.test(z)) return { halten: true, zeile: "HAKEN: der Schub auf welt HÄLT — der Reflex nennt ROT (oben, mit der Zeile des Glieds); heile und schiebe neu" };
    if (status === 0) return { halten: false, zeile: /über der Frist/.test(z) ? "HAKEN: kein Rot, aber nicht jedes Glied geurteilt (oben beim Namen) — der Schub geht, die Kette des Zugs urteilt" : null };
    return { halten: false, zeile: `HAKEN: der Reflex fiel selbst (Ausgang ${status}) — der Schub geht, laut: ${z.trim().split("\n").pop().slice(0, 200)}` };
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
    soll(hakenUrteil(null, "SIGTERM", "").halten, false, "die gerissene Frist geht, laut");
    soll(hakenUrteil(2, null, "werkbank.cjs ABSTURZ: x").halten, false, "ein Absturz des Reflexes geht, laut");
    soll(/nicht jedes Glied/.test(hakenUrteil(0, null, "über der Frist 40.0 s nicht geurteilt").zeile), true, "ungeurteilte Glieder stehen beim Namen");
    soll(urteilZeilen("refs/heads/x aaaabbbbccccdddd refs/heads/welt 0000\nrefs/heads/k eeee refs/heads/koordination ffff\n"), [`dein Urteil: node scripts/werkbank.cjs urteil aaaabbbbcccc --port ${HAKEN.welt}`], "dein Urteil: nur der Kopf auf welt");
    soll(urteilZeilen("(delete) 0000 refs/heads/welt bbbb\n"), [], "ein Löschen von welt: kein Urteil");
    if (f.length) {
        console.error("❌ SELBSTTEST ROT — " + f.join(" · "));
        process.exit(1);
    }
    console.log("✅ SELBSTTEST GRÜN — der Haken prüft nur einen Schub auf welt (die Bücher seit der Gabel, ohne gelöschte, ein unbekannter ferner Stand gegen origin/welt), ROT hält, eine gerissene Frist und ein fallender Reflex gehen laut, jeder Schub auf welt nennt den Befehl seines Urteils");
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
            const urteil = () => urteilZeilen(ein).forEach((z) => console.error(z));
            if (!buecher.length) process.exit((urteil(), 0));
            const t0 = Date.now();
            const r = cp.spawnSync(process.execPath, ["scripts/werkbank.cjs", "reflex", ...buecher, "--schub"], { encoding: "utf8", windowsHide: true, timeout: HAKEN.fristS * 1000, killSignal: "SIGKILL", maxBuffer: 1 << 26 }); // prettier-ignore
            const aus = (r.stdout || "") + (r.stderr || "");
            process.stderr.write(aus);
            const u = hakenUrteil(r.error && r.error.code === "ETIMEDOUT" ? null : r.status, r.signal, aus);
            if (u.zeile) console.error(`${u.zeile} (${((Date.now() - t0) / 1000).toFixed(1)} s, ${buecher.length} Bücher)`);
            if (!u.halten) urteil();
            process.exit(u.halten ? 1 : 0);
        });
    }
}
module.exports = { schubBuecher, hakenUrteil, urteilZeilen, HAKEN };
