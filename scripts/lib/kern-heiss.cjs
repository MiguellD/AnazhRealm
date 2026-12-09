"use strict";
// DIE PROBE DER KERNE: HEISS TAUSCHBAR JA/NEIN MIT GRUND (giesserei1 9.12., Klasse „ein Kern reist nur kalt“; Wort des Koordinators:
// „Danach ist jeder Kern heiß tauschbar, und das bleibt so, weil die Probe im Haken jeden berührten Kern prüft“). Bis hier stand das
// Wissen nur in der Antwort eines Tauschs (`kaltVorab`, scripts/werkbank.cjs) und im Selbsttest der Tür (`kerneKalt`) — gelesen, wenn
// der Kopf schon an der Welt hing: phyto reiste als einziger Kern kalt (foundry-core.js 22 `const` am Kopf, zug1 b918ede2), jede
// Änderung an Pflanzen, Luft oder Gießerei lud die Welt kalt. Jetzt urteilt der Schub über jeden berührten Kern (scripts/hooks/pre-push.cjs,
// Glied `kern-heiss`), bevor er die Linie erreicht.
// Das Gesetz, je Zeile des Manifests (rein): ein Kern tauscht heiß, wenn (a) keine seiner Dateien eine lexikalische Bindung am Kopf trägt
// (`const` · `let` · `class` am Zeilenanfang — ECMA-262 2015 §15.1.8 GlobalDeclarationInstantiation: eine zweite Deklaration desselben
// lexikalischen Namens wirft SyntaxError, 0 erlaubt; `var` und `function` bindet ein zweites Laden neu) und (b) jede Datei einen
// Namensraum trägt, über den der Tausch die neue Fassung beweist (die Regel der Welt, stamm/studio-bruecke.js `_kernBuchArt`: die Zeile
// mit EINER Datei nennt ihn im Manifest, sonst `var __xCore =` · `root.__xCore =`; eine Familie ohne eigenen nimmt den der Datei nach
// ihr). Band: Erlang/OTP Compilation and Code Loading — je Modul höchstens 2 Fassungen, die neue gilt für jeden Ruf über den Namen
// des Moduls (erlang.org/doc/system/code_loading).
const fs = require("fs");
const path = require("path");

const KERN_NS = /(?:^var |\b(?:root|self|globalThis)\.)(__\w+Core)\s*=(?!=)/m;
const LEX = /^(?:const|let|class) /gm;
// die lexikalischen Bindungen am Kopf eines Texts (rein) → Zahl
const lexikalisch = (text) => (String(text || "").match(LEX) || []).length;

// DAS URTEIL EINER ZEILE (rein): `lies(datei)` → Text | null. → { id, heiss, gruende: [Satz] }
// Mutante „blind“: (a) zählt nicht — eine eingeschleuste Bindung bliebe heiß, der Selbsttest wird rot
function kernHeiss(zeile, lies, mutante = null) {
    const scripts = (zeile && zeile.scripts) || [];
    const texte = scripts.map((s) => lies(s));
    const gruende = [];
    scripts.forEach((s, i) => {
        if (texte[i] == null) return void gruende.push(`${s} fehlt im Baum`);
        const n = mutante === "blind" ? 0 : lexikalisch(texte[i]);
        if (n) gruende.push(`${s}: ${n} Top-Level-Bindungen (const · let · class) — ein zweites Laden bindet sie nicht neu`);
    });
    const ns = scripts.map((s, i) => (scripts.length === 1 ? zeile.ns || null : ((KERN_NS.exec(String(texte[i] || "")) || [])[1] || null)));
    for (let i = ns.length - 2; i >= 0; i--) if (!ns[i]) ns[i] = ns[i + 1];
    const ohne = scripts.filter((s, i) => !ns[i] && texte[i] != null);
    if (ohne.length) gruende.push(`kein Namensraum in ${ohne.join(", ")} (\`var __xCore =\` oder \`root.__xCore =\`) — der Tausch kann die neue Fassung nicht beweisen`); // prettier-ignore
    return { id: zeile && zeile.id, heiss: !gruende.length, gruende };
}
// DIE BERÜHRTEN KERNE (rein): je Zeile des Manifests, die eine der Dateien trägt (alle ohne `dateien`) → [{ id, heiss, gruende }]
function kerneUrteil(manifest, lies, dateien = null, mutante = null) {
    const M = Array.isArray(manifest) ? manifest : [];
    const nur = dateien ? new Set(dateien.map((d) => String(d).replace(/\\/g, "/"))) : null;
    return M.filter((c) => c && Array.isArray(c.scripts) && (!nur || c.scripts.some((s) => nur.has(s)))).map((c) => kernHeiss(c, lies, mutante)); // prettier-ignore
}
// DER LETZTE KALTE WEG (rein; Wort des Koordinators 9.12.: „Ein Kern, der von const zu var wechselt, darf genau einmal kalt reisen …
// Kein Flag, keine Ausnahme-Liste, die Bedingung ist der Befund der Probe“): die Probe nennt den Kern an der Linie KALT, weil eine seiner
// Dateien Bindungen am Kopf trägt, und am Kopf heiß — jede Welt, die ihn mit dem Text der Linie lud, hält diese Namen lexikalisch und
// nimmt den neuen Text nur kalt (stamm/studio-bruecke.js `kernTausch` → `neuLaden` beim Namen, huelle `seiteLexikalisch`); die Tür lädt
// sie EINMAL kalt aus der Linie, sobald der Kopf auf welt steht, danach tauscht er heiß. `lande` nimmt diesen Übergang als Annahme der
// Welt. → { id, dateien: [die Dateien der Zeile mit ihrer Brücke], grund } | null. Mutante „ohne-befund“: der Befund am Kopf zählt nicht
// (ein kalter Übergang zu einem weiter kalten Kopf ginge durch — `lande --selbsttest` fällt an ihr)
function kernUebergang(zeile, liesLinie, liesKopf, mutante = null) {
    if (!zeile || !Array.isArray(zeile.scripts)) return null;
    const lex = zeile.scripts.map((s) => [s, lexikalisch(liesLinie(s))]).filter(([, n]) => n);
    if (!lex.length || kernHeiss(zeile, liesLinie).heiss) return null;
    if (mutante !== "ohne-befund" && !kernHeiss(zeile, liesKopf).heiss) return null;
    const dateien = [...zeile.scripts, ...(zeile.bruecke ? [zeile.bruecke] : [])];
    return { id: zeile.id, dateien, grund: `${zeile.id}: an der Linie ${lex.map(([s, n]) => `${s} ${n}`).join(", ")} Bindungen am Kopf, am Kopf heiß (kern-heiss) — die Tür lädt jede Welt EINMAL kalt aus der Linie, danach heiß` }; // prettier-ignore
}
const zeileVon = (u) => `${u.id}: ${u.heiss ? "heiß" : "KALT — " + u.gruende.join(" · ")}`;

// DER SELBSTTEST: gebaute Fälle (eine Datei mit Namensraum, eine Familie, eine Familie ohne Kern, eine Bindung am Kopf) und der Baum
// selbst — jeder Kern des Manifests heiß, und je Kern die MUTANTE „eingeschleuste Bindung“ (eine `const` am Kopf seiner letzten Datei)
// wird rot. → [Fehler]
function selbsttest(wurzel, mutante = null) {
    const f = [];
    const T = { "a.js": "var __aCore = {};\nfunction a() {}\n", "f1.js": "(function (root) {\n    const x = 1;\n})(this);\n", "k.js": "(function (root) {\n    root.__kCore = {};\n})(this);\n", "g.js": "var __gCore = { a: 1 };\nvar W = {};\n", "lex.js": "var __lCore = {};\nconst W = {};\nclass K {}\n", "nackt.js": "function b() {}\n" }; // prettier-ignore
    const lies = (d) => (d in T ? T[d] : null);
    const u = (z) => kernHeiss(z, lies, mutante);
    if (!u({ id: "a", scripts: ["a.js"], ns: "__aCore" }).heiss) f.push("eine Datei mit Namensraum steht kalt");
    if (!u({ id: "p", scripts: ["f1.js", "k.js", "g.js"] }).heiss) f.push("eine Familie vor ihrem Kern (die Zeile von phyto) steht kalt");
    if (u({ id: "n", scripts: ["k.js", "nackt.js"] }).heiss) f.push("eine Datei ohne Namensraum am Ende der Zeile steht heiß");
    const L = u({ id: "l", scripts: ["lex.js"], ns: "__lCore" });
    if (L.heiss || !/2 Top-Level-Bindungen/.test(L.gruende.join())) f.push(`zwei Bindungen am Kopf (const, class): ${zeileVon(L)}, Soll KALT mit 2`); // prettier-ignore
    if (wurzel) {
        const M = JSON.parse(fs.readFileSync(path.join(wurzel, "cores.manifest.json"), "utf8"));
        const liesB = (d) => (fs.existsSync(path.join(wurzel, d)) ? fs.readFileSync(path.join(wurzel, d), "utf8") : null);
        for (const k of kerneUrteil(M, liesB, null, mutante)) if (!k.heiss) f.push(`der Baum: ${zeileVon(k)}`);
        for (const c of M) {
            const letzte = c.scripts[c.scripts.length - 1];
            const m = kernHeiss(c, (d) => (d === letzte ? "const __mutante = 1;\n" + liesB(d) : liesB(d)), mutante);
            if (m.heiss) f.push(`die Mutante „eingeschleuste Bindung“ in ${letzte} bleibt heiß — die Probe misst nichts`);
        }
    }
    return f;
}

if (require.main === module) {
    const wurzel = path.resolve(__dirname, "..", "..");
    if (process.argv.includes("--selbsttest")) {
        const f = selbsttest(wurzel);
        if (!selbsttest(wurzel, "blind").length) f.push("die Mutante „blind“ (die Bindungen zählen nicht) bleibt grün — der Selbsttest misst nichts");
        if (f.length) {
            console.error("SELBSTTEST ROT — " + f.join(" · "));
            process.exit(1);
        }
        console.log("SELBSTTEST GRÜN — jeder Kern des Manifests tauscht heiß (keine const · let · class am Kopf, je Datei ein Namensraum); eine eingeschleuste Bindung am Kopf jedes Kerns wird rot, die Mutante „blind“ fällt"); // prettier-ignore
        process.exit(0);
    }
    // `node scripts/lib/kern-heiss.cjs [datei …]` — die Kerne der Dateien (ohne Datei: alle), je Zeile heiß oder KALT mit Grund; ein kalter hält
    const M = JSON.parse(fs.readFileSync(path.join(wurzel, "cores.manifest.json"), "utf8"));
    const dateien = process.argv.slice(2).filter((x) => !x.startsWith("--"));
    const liesB = (d) => (fs.existsSync(path.join(wurzel, d)) ? fs.readFileSync(path.join(wurzel, d), "utf8") : null);
    const U = kerneUrteil(M, liesB, dateien.length ? dateien : null);
    const kalt = U.filter((u) => !u.heiss);
    console.log(`KERNE ${U.length ? U.map(zeileVon).join(" · ") : "keiner berührt"}`);
    if (kalt.length) {
        console.error(`HAKEN: ${kalt.map((u) => u.id).join(", ")} reist nur kalt — jede Änderung lädt die Welt; die Bindung fällt in den Namensraum oder wird \`var\` (foundry-core.js Kopf)`); // prettier-ignore
        process.exit(1);
    }
}
module.exports = { kernHeiss, kerneUrteil, kernUebergang, lexikalisch, KERN_NS, selbsttest };
