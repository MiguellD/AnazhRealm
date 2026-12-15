"use strict";
// werkbank-hilfe-befehl.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): hilfeBefehl · frageProbe · FRAGE_NIE · frageBefehle · FRAGE
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
let { Absage, SELBST, SKRIPTE, STAPEL_ZEILE, WERKBANK, ausDatei, endeMit, fangAntwort, fangSelbsttest, hilfeZu, hilfeBloecke, hilfeRegister, hilfeSuche, hilfeRegisterHaelt, HILFE, http, path, root, selbsttestEnde } = WERKBANK_NAMEN; // prettier-ignore

// DIE PROBE DER FRAGEN (werk 8; Schöpfer 7.12. 04:10 „werkzeuge geschärft und gut untereinander geteilt, einheitlich“): jeder Befehl
// dieser Datei (`cmd === "<name>"`) einmal OHNE Argument an einer toten Tür (ein Port, an dem eben noch die Probe selbst lauschte),
// ohne Namen (WERKBANK_AUTOR=unbenannt: kein Wort quittiert) und als CI (kein Wächter geweckt) — gezählt die Antworten mit Stapel.
// Nie gerufen, beim Grund: wer ohne Argument schreibt, eine Welt, einen Browser oder einen Dienst hebt, oder auf ein Urteil wartet
const FRAGE_NIE = Object.freeze({
    start: "hebt die Welt",
    folge: "folgt der Linie und schreibt",
    lande: "landet",
    reload: "lädt die Welt neu",
    eval: "ein Akt, der schreibt",
    tausch: "tauscht",
    uebergabe: "übergibt die Tür",
    nerv: "feuert die Glieder",
    erwachen: "hebt die Dienste des Geräts",
    abdruck: "fährt einen Browser",
    reflex: "feuert die Glieder der geänderten Bücher",
    urteil: "wartet auf das Urteil des HEAD",
    studio: "fragt die Türen 4470–4489 (STUDIO_TUEREN)",
    stop: "hält eine Tür an",
    "gpu-tod": "liest das System-Log des Geräts (Windows)",
});
const FRAGE = Object.freeze({ fristMs: 20e3, zugleich: 2, stapel: STAPEL_ZEILE });
const frageBefehle = () => [...new Set([...ausDatei(WERKBANK).matchAll(/cmd === "([a-z][a-z-]*)"/g)].map((m) => m[1]))].filter((c) => c !== "hilfe" && !FRAGE_NIE[c]).sort(); // prettier-ignore
async function frageProbe(befehle = frageBefehle()) {
    const tot = await new Promise((ja) => {
        const s = http.createServer();
        s.listen(0, "127.0.0.1", () => {
            const p = s.address().port;
            s.close(() => ja(p));
        });
    });
    const env = { ...process.env, CI: "1", WERKBANK_AUTOR: "unbenannt" };
    const eins = (c) =>
        new Promise((ja) => {
            const t0 = Date.now();
            const k = require("child_process").spawn(process.execPath, [WERKBANK, c, "--port", String(tot)], { cwd: root, env, windowsHide: true });
            let aus = "";
            k.stdout.setEncoding("utf8").on("data", (d) => (aus += d));
            k.stderr.setEncoding("utf8").on("data", (d) => (aus += d));
            const frist = setTimeout(() => k.kill(), FRAGE.fristMs);
            k.on("close", (code) => (clearTimeout(frist), ja({ c, code, aus, ms: Date.now() - t0, stapel: FRAGE.stapel.test(aus), frist: code === null }))); // prettier-ignore
        });
    const reihe = [...befehle];
    const aus = [];
    await Promise.all(Array.from({ length: FRAGE.zugleich }, async () => { while (reihe.length) aus.push(await eins(reihe.shift())); })); // prettier-ignore
    return { tot, aus: aus.sort((x, y) => (x.c < y.c ? -1 : 1)) };
}
async function hilfeBefehl(a) {
    if (!SELBST) {
        // ohne Wort das Register, ein Befehl sein Block, sonst die Wortsuche; die Hilfe ist Text, kein Urteil: sie geht an stdout vorbei
        // an der Urteils-Wache (ihr „(Wurf = ROT)“ beschreibt ein Urteil, es fällt keins)
        // das Wort darf ein Schalter sein (`hilfe --serie`): es steht dann nicht unter den Argumenten, nur hinter `hilfe` im Aufruf
        const w = a[0] || process.argv.slice(process.argv.indexOf("hilfe") + 1).find((x) => x.startsWith("--"));
        const bl = hilfeBloecke();
        const alle = w === "--alle";
        const reg = (!w || alle) && hilfeRegister(bl, alle);
        const h = reg ? [reg, !alle && hilfeRegisterHaelt(reg, bl)].filter(Boolean).join("\n") : (bl.some((b) => b.namen.includes(w)) ? hilfeZu(w) : hilfeSuche(w, bl)); // prettier-ignore
        if (!h) return endeMit(`hilfe: „${w}“ steht in keinem Block im Kopf von scripts/werkbank.cjs — \`hilfe\` nennt alle Befehle`, false); // prettier-ignore
        return new Promise(() => process.stdout.write(h + "\n", () => process.exit(0)));
    }
    const t0 = Date.now();
    // 0 das Register und die Wortsuche (A24a): eine Zeile je Befehl unter HILFE.registerMax, die Form eines Schalters in einem Griff;
    // die Mutante (das Register als ganzer Kopf) weckt den Nerv
    const f0 = [];
    const bl = hilfeBloecke();
    const reg = hilfeRegister(bl);
    if (hilfeRegisterHaelt(reg, bl)) f0.push(hilfeRegisterHaelt(reg, bl));
    if (!hilfeRegisterHaelt(hilfeZu(), bl)) f0.push("Mutante (das Register ist der ganze Kopf) weckt den Nerv hilfeRegister nicht");
    // (platz8) `hilfe --alle` trägt jeden Block in genau einer Zeile, die kurze Form nur die Griffe und eine Zeile für den Rest
    const zeilenVon = (r) => r.split("\n").filter((z) => z.startsWith("  ")).length;
    if (zeilenVon(hilfeRegister(bl, true)) !== bl.length) f0.push(`hilfe --alle: ${zeilenVon(hilfeRegister(bl, true))} Zeilen für ${bl.length} Befehle`); // prettier-ignore
    if (!/hilfe --alle/.test(reg)) f0.push("hilfe ohne Wort nennt den Griff `hilfe --alle` nicht");
    // (A21) die acht Griffe vorn: brief zuerst, studio und lande über dem Kopf der Linsen, keine Linse darüber
    const [vorn = "", hinten = ""] = reg.split("\nDIE LINSEN");
    if (!/^ {2}I +brief/.test(vorn.split("\n")[2] || "") || !/studio/.test(vorn) || !/lande/.test(vorn) || /^ {2}(stand|puls|kette) /m.test(vorn) || !hinten) f0.push(`hilfe: die acht Griffe stehen nicht vorn — ${vorn.split("\n").slice(1, 3).join(" | ")}`); // prettier-ignore
    if (!/blick/.test(hilfeSuche("--serie", bl).split("\n")[0])) f0.push("hilfe --serie nennt den Block blick nicht");
    if (hilfeSuche("zzq-kein-wort", bl)) f0.push("hilfe eines fremden Worts antwortet mit einem Block");
    console.log(`REGISTER ${reg.length} Zeichen · ${zeilenVon(reg)} Zeilen (Soll ≤ ${HILFE.registerZeilen}, --alle ${zeilenVon(hilfeRegister(bl, true))}) · ${bl.length} Befehle (Soll ≤ ${HILFE.registerMax}) · Kopf ${hilfeZu().length} Zeichen`);
    // 1 der Fang (rein) und seine Mutanten: ein Fang, der jede Absage als ABSTURZ druckt, und einer, der jeden Fehler als Absage druckt
    const f = [...fangSelbsttest(), ...f0];
    if (!fangSelbsttest((e, s) => ({ text: `${s} ABSTURZ: ${e.stack}`, exit: 2 })).length) f.push("Mutante (jede Absage ein ABSTURZ mit Stapel) blieb grün");
    if (!fangSelbsttest((e) => ({ text: e.message, exit: 1 })).length) f.push("Mutante (jeder Fehler eine Absage ohne Stapel) blieb grün");
    if (!fangSelbsttest((e, s, h) => (e instanceof Absage ? { text: e.message + "\n" + (e.hilfe != null ? e.hilfe : h(e)), exit: 1 } : { text: `${s} ABSTURZ: ${e.stack}`, exit: 2 })).length) f.push("Mutante (A33: der Grund nur vorn, die ganze Hilfe darunter) blieb grün"); // prettier-ignore
    if (fangAntwort(new Absage("x", { hilfe: "" }), "w").exit !== 1) f.push("fangAntwort: die Absage endet nicht mit Exit 1");
    // 1' (platz8, A134) die Absage vor dem Kopf (welt-boot.cjs `kopfHalten`): spricht der Griff, steht der Kopf vor ihm; sagt er ab, steht
    // die Absage vorn — Mutante „Kopf sofort“ (der Stand bis hier) stellt den Kopf vor die Absage
    const { kopfHalten } = require("./welt-boot.cjs");
    const kopfFolge = (absage, sofort) => {
        const was = [], A = { write: (c) => (was.push(c), true) }, E = { write: (c) => (was.push(c), true) }; // prettier-ignore
        const k = () => A.write("WUNDEN x\n");
        if (sofort) k();
        else kopfHalten(k, A, E);
        if (!absage) A.write("TAUSCH\n");
        else { const nach = process.__kopfGehalten ? process.__kopfGehalten.ab() : null; E.write("tausch: abgewiesen\n"); if (nach) nach(); } // prettier-ignore
        return was.join("").trim().split("\n").join("|");
    };
    if (kopfFolge(true) !== "tausch: abgewiesen|WUNDEN x" || kopfFolge(false) !== "WUNDEN x|TAUSCH") f.push(`kopfHalten: Absage ${kopfFolge(true)} · Griff ${kopfFolge(false)}`); // prettier-ignore
    if (kopfFolge(true, true) === "tausch: abgewiesen|WUNDEN x") f.push("Mutante (Kopf sofort) stellt die Absage dennoch vorn");
    console.log(`KOPF HINTER DER ABSAGE: Zeilen vor der Absage ${kopfFolge(true).split("|").indexOf("tausch: abgewiesen")} (Soll 0, Kopf sofort ${kopfFolge(true, true).split("|").indexOf("tausch: abgewiesen")})`); // prettier-ignore
    // 2 der oberste Fang im eigenen Prozess (welt-boot.cjs `hauptLauf`): die Absage eine Zeile + Hilfe und Exit 1, der echte Fehler ABSTURZ mit
    // Stapel und Exit 2
    const fang = (wurf) => require("child_process").spawnSync(process.execPath, ["-e", `const W = require(${JSON.stringify(path.join(SKRIPTE, "lib", "welt-boot.cjs"))}); W.hauptLauf(async () => { throw ${wurf}; }, undefined, () => "  node scripts/werkbank.cjs schritt <I|P|E|R|K|A> …")`], { cwd: root, env: { ...process.env, CI: "1" }, encoding: "utf8", windowsHide: true, timeout: FRAGE.fristMs }); // prettier-ignore
    const fa = fang('new W.Absage("schritt: der Buchstabe fehlt")');
    if (fa.status !== 1 || STAPEL_ZEILE.test(fa.stderr) || !/^schritt: der Buchstabe fehlt\r?\n {2}node scripts\/werkbank\.cjs schritt/.test(fa.stderr)) f.push(`hauptLauf: die Absage antwortet Exit ${fa.status}: ${JSON.stringify(String(fa.stderr).slice(0, 160))}`); // prettier-ignore
    const fe = fang('new TypeError("echt")');
    if (fe.status !== 2 || !STAPEL_ZEILE.test(fe.stderr) || !/ABSTURZ: TypeError: echt/.test(fe.stderr)) f.push(`hauptLauf: der echte Fehler antwortet Exit ${fe.status} ohne ABSTURZ mit Stapel: ${JSON.stringify(String(fe.stderr).slice(0, 160))}`); // prettier-ignore
    // 3 die Probe der Fragen: jeder Befehl ohne Argument an der toten Tür, dazu `schritt` beim Namen (Fund Radeon 7.12. 08:06)
    const p = await frageProbe();
    const mit = p.aus.filter((r) => r.stapel || r.frist);
    for (const r of p.aus) console.log(`${r.stapel ? "STAPEL" : r.frist ? "FRIST " : "eine  "} ${r.c.padEnd(11)} Exit ${r.code} · ${r.ms} ms · ${(r.aus.trim().split("\n").find((z) => z.trim() && !/^(WUNDEN|\s)/.test(z)) || "").slice(0, 150)}`); // prettier-ignore
    console.log(`FRAGEN ohne Argument an der toten Tür :${p.tot}: ${p.aus.length} Befehle, ${mit.length} Antworten mit Stapel oder Frist · ${Date.now() - t0} ms (nie gerufen: ${Object.keys(FRAGE_NIE).join(", ")})`); // prettier-ignore
    f.push(...mit.map((r) => `${r.c} ohne Argument: ${r.frist ? "Frist" : "Stapel"}`));
    // jeder Befehl trägt seine Hilfe im Kopf dieser Datei — die Absage nennt sie (ein Befehl ohne Zeile sagte nur, was fehlt)
    f.push(...[...frageBefehle(), ...Object.keys(FRAGE_NIE), "hilfe"].filter((c) => !hilfeZu(c)).map((c) => `${c}: keine Zeile im Kopf von scripts/werkbank.cjs (\`hilfe ${c}\` leer)`)); // prettier-ignore
    const s = require("child_process").spawnSync(process.execPath, [WERKBANK, "schritt", "--port", String(p.tot)], { cwd: root, env: { ...process.env, CI: "1", WERKBANK_AUTOR: "hilfe-probe" }, encoding: "utf8", windowsHide: true, timeout: FRAGE.fristMs }); // prettier-ignore
    const sz = String(s.stdout + s.stderr).split("\n").filter((z) => z.trim() && !/^(WUNDEN|WORTE|\s)/.test(z));
    if (s.status !== 1 || STAPEL_ZEILE.test(s.stderr) || !/^schritt: der Buchstabe fehlt/.test(sz[0] || "")) f.push(`schritt ohne Argument beim Namen: Exit ${s.status}, „${(sz[0] || "").slice(0, 120)}“${STAPEL_ZEILE.test(s.stderr) ? " MIT Stapel" : ""}`); // prettier-ignore
    else console.log(`schritt ohne Argument beim Namen: Exit 1 · ${sz[0]}`);
    return selbsttestEnde(f, `eine Frage ohne Argument bekommt nie einen Stapel (${p.aus.length} Befehle an der toten Tür, schritt beim Namen eine Zeile und Exit 1), der echte Fehler bleibt ABSTURZ mit Stapel und Exit 2; die Mutanten des Fangs fallen; das Register trägt jeden Befehl in einer Zeile unter ${HILFE.registerMax} Zeichen, die Wortsuche findet die Form eines Schalters, der Nerv hilfeRegister weckt sich am ganzen Kopf`); // prettier-ignore
}

Object.assign(WERKBANK_NAMEN, { FRAGE_NIE, FRAGE, frageBefehle, frageProbe, hilfeBefehl }); // prettier-ignore
module.exports = { binden: () => { ({ Absage, SELBST, SKRIPTE, STAPEL_ZEILE, WERKBANK, ausDatei, endeMit, fangAntwort, fangSelbsttest, hilfeZu, hilfeBloecke, hilfeRegister, hilfeSuche, hilfeRegisterHaelt, HILFE, http, path, root, selbsttestEnde } = WERKBANK_NAMEN); } }; // prettier-ignore
