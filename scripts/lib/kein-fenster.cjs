"use strict";
// KEIN FENSTER (Schöpfer 4.12. 20:12: „du basht 100 fenster“): ein Werkzeug, das ohne Konsole läuft (der Nerv startet `detached`,
// stdio ignore — Windows gibt ihm KEINE Konsole), öffnet für jedes Konsolen-Kind ohne `windowsHide` ein sichtbares Fenster. Gezählt
// am 4.12. 20:13 an der Radeon: 81 neue Konsolen in 20 s, Täter `werkbank.cjs nerv` → `gitRuf("log" | "ls-files")` je roter Zeile
// und Datei (a0f9fb86). Die Klasse fällt an EINER Stelle: wer dieses Buch lädt, dessen Kinder tragen `windowsHide: true`, solange
// der Rufer nichts anderes sagt — ein neuer Ruf ohne das Wort kann kein Fenster mehr öffnen. Quelle: Node.js child_process,
// `options.windowsHide` („Hide the subprocess console window that would normally be created on Windows systems“).
const cp = require("child_process");
const MARKE = Symbol.for("anazh.kein-fenster");
// EIN FENSTER BLEIBT: die Welt der Werkbank ist ein Browser mit echtem Fenster (puppeteer startet ihn über spawn) — `windowsHide`
// (SW_HIDE) würde ihr Fenster verstecken und das Bild drosseln; ein Browser-Kind bekommt das Wort darum NIE
const FENSTER_KIND = /(?:chrome|chromium|msedge|firefox)(?:\.exe)?["']?$/i;
const istOpt = (x) => x !== null && typeof x === "object" && !Array.isArray(x);
// die Stelle des Options-Worts je Ruf: nach (Befehl, Argumente?) bzw. nach (Befehl)
const mitWort = (args, abStelle) => {
    const a = [...args];
    if (typeof a[0] === "string" && FENSTER_KIND.test(a[0].trim())) return a;
    let i = abStelle;
    if (Array.isArray(a[i])) i++; // (Befehl, [Argumente], Optionen?)
    if (istOpt(a[i])) {
        if (a[i].windowsHide === undefined) a[i] = { ...a[i], windowsHide: true };
    } else a.splice(i, 0, { windowsHide: true }); // vor einem Rückruf oder am Ende
    return a;
};
if (!cp[MARKE]) {
    for (const f of ["spawn", "spawnSync", "execFile", "execFileSync", "exec", "execSync", "fork"]) {
        const alt = cp[f];
        cp[f] = function (...args) {
            return alt.apply(this, mitWort(args, 1));
        };
    }
    cp[MARKE] = true;
}
module.exports = { mitWort, FENSTER_KIND };
