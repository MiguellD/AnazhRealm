"use strict";
// werkbank-reflex-start.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): reflexStart · wacheBefehlSelbsttest · studioGastBaum · REFLEX · reflexPlan · reflexEnde
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
let { Absage, FOLGE_OHNE_WELT, GIT_OHNE_HOLEN, HALTER_LIB, PORT, STUDIO_GAST, WERKBANK, WL, argv, fs, gitKennung, gitRuf, gitText, jsonAb, jsonLesen, mappeSeiteFern, nebenRuf, path, root, rufNeben, rufe, stammLib, studioAbloesen, studioAkt, tuerUebergeben, wacheBefehlArgv, wacheKindEnv, studioCodeDatei, werkbankRuf, zeugenBuchen } = WERKBANK_NAMEN; // prettier-ignore

// DAS ENDE EINES PLATZES (tuer3, scripts/lib/brief.cjs PLATZ — `lande`, `schritt A`, der Wächter beim toten Agenten): die Heim-Datei des
// Baums fällt ZUERST (kein zweiter Takt endet ihn noch einmal); liegt die Heim-Tür an einem anderen Gerät, trägt sie A für ihren Gast
// (`/schritt { lande }` über den Raum unter dem Namen des Machers — bis hier stand er dort eine Stunde nach seinem Ende in Kachel und
// Last). → die Zeile oder null (der Baum hält keinen Platz)
async function platzEnde(baum, grund, autor) {
    const WB = require("./welt-boot.cjs");
    const h = WB.heimLesen(baum);
    if (!h || WB.heimEndeLesen(baum)) return null; // ein geschlossener Platz endet nie zweimal (das Heim bleibt, tuer3 19:35)
    const wer = autor || h.macher || "?";
    WB.heimSchliessen(baum, grund); // das Ende bleibt lesbar: derselbe Macher, der weiterruft, öffnet den Platz an derselben Tür (`heimWieder`)
    const halter = await studioHalterFallen(new Set([path.basename(baum), `gast-${path.basename(baum)}`]), `der Platz von ${wer} endet (${grund})`).catch(() => []); // prettier-ignore
    const zu = halter.length ? ` · Studio-Halter ${halter.join(", ")} geschlossen` : "";
    // (A28) jede Tür des Platzes trägt A: das Heim den Stand, die Tausch-Tür nimmt die Edits des Platzes zurück (platz5 ließ drei an :4851
    // stehen, weil das Ende nur das Heim rief); das Heim an diesem Gerät trägt A sein Rufer selbst
    const kopf = { autor: wer, baum: path.basename(baum) };
    const gerufen = [];
    const teile = [];
    for (const t of WL().platzEndeTueren(h)) {
        const host = WL().geraetAufloesen(t.geraet);
        if (!host && t.art === "heim") {
            gerufen.push(t);
            continue;
        }
        const o = await (host ? WB.rufAls(host, "/schritt", { lande: grund }, kopf) : werkbankRuf(t.port, "/schritt", { lande: grund }, AbortSignal.timeout(10000), kopf)).catch((e) => ({ fehler: e.message })); // prettier-ignore
        if (!(o && o.fehler)) gerufen.push(t);
        teile.push(o && o.fehler ? `die ${t.art === "heim" ? "Heim" : "Tausch"}-Tür ${t.geraet} :${t.port} nahm A nicht: ${String(o.fehler).slice(0, 160)}` : `A an der ${t.art === "heim" ? "Heim" : "Tausch"}-Tür ${t.geraet} :${t.port}`); // prettier-ignore
    }
    const nerv = WL().platzEndeHaelt(h, gerufen); // der Nerv steht in der Zeile des Endes, die `lande` und der Wächter dem Rufer nennen
    if (nerv) teile.push(`NERV ${nerv}`);
    return [`${wer} an ${h.geraet} :${h.port} endet (${grund})${zu}`, ...teile].join(" · ");
}
// DER PULS DES PLATZES (tuer3; Koordinator 18:25: die OMEN zeigte keine Kachel, obwohl schnee8 und patina7 dort tauschten — ein Gast
// zählt nur, solange er binnen WERK.stillMs spricht, und wer liest, sucht, plant, spricht keine 10 min mit der Tür): sein Agent lebt an
// DIESEM Gerät, das Transkript ist das Lebenszeichen (`platzLebt`) — der Wächter nennt es seiner Heim-Tür je PLATZ_PULS_MS als `/schritt
// { puls }` (der Kontakt rückt, sonst nichts). Band: Kubernetes Node Lease (kubernetes.io): Erneuerung alle 10 s bei 40 s Frist = ein
// Viertel; hier 120 s bei 600 s Frist (WERK.stillMs) = ein Fünftel
const PLATZ_PULS_MS = 120e3;
const PLATZ_PULS = new Map(); // Macher → ms des letzten Pulses
function platzPuls(host, wer, pfad) {
    if (!wer || Date.now() - (PLATZ_PULS.get(wer) || 0) < PLATZ_PULS_MS) return;
    PLATZ_PULS.set(wer, Date.now());
    require("./welt-boot.cjs").rufAls(host, "/schritt", { puls: true }, { autor: wer, baum: path.basename(pfad) }).catch((e) => console.log(`[wache] PULS · ${wer}: ${String(e.message || e).slice(0, 160)}`)); // prettier-ignore
}
// DER HALTER FÄLLT MIT SEINEM MACHER (tuer3; Koordinator 8.12.: an der Radeon standen die Halter von pose2, gelandet und beendet, an
// :4480 und :4482 — außerhalb der Liste 4470–4479, die `studio` las): jede Studio-Tür STUDIO_TUEREN, deren Halter einen der Bäume hält,
// schließt (`studioAbloesen`); der Platz (`platzEnde`) und der Wächter (ein beendeter Baum, `werkGeraetStand`) rufen sie → [":<tür> <studio>"]
const STUDIO_TUEREN = Object.freeze({ von: 4470, bis: 4489 });
async function studioHalterFallen(baeume, grund) {
    const zu = [];
    for (let t = STUDIO_TUEREN.von; t <= STUDIO_TUEREN.bis; t++) {
        const s = await studioAkt(t, 800);
        if (!s || !baeume.has(s.baum)) continue;
        const x = await studioAbloesen(t, grund).catch(() => null);
        if (x) zu.push(`:${t} ${s.studio || "?"}`);
    }
    return zu;
}
const HALTER_FALLEN = new Map(); // Baum → ms des letzten Blicks des Wächters (je Baum höchstens alle WERK.arbeitMs)
// (rein) `studio … --gast <baum> --stand <kennung>` → { baum, stand, tuer, argv ohne beide } | null (kein Gast) | { fehler }
function wacheGastArgv(argv) {
    const i = argv.indexOf("--gast");
    if (i < 0) return null;
    const j = argv.indexOf("--stand");
    const baum = argv[i + 1], stand = j >= 0 ? argv[j + 1] : ""; // prettier-ignore
    if (argv[0] !== "studio" && !HALTER_LIB().HAND.griffe.includes(argv[0])) return { fehler: `/befehl: --gast gilt nur für \`studio\` und die Griffe der Hand (${HALTER_LIB().HAND.griffe.join(" · ")}), nicht für \`${argv[0]}\`` }; // prettier-ignore
    if (!/^[\w-]{1,60}$/.test(String(baum || ""))) return { fehler: `/befehl: der Gast-Baum „${String(baum).slice(0, 60)}“ taugt nicht als Name` };
    if (!/^[0-9a-f]{40}$/.test(String(stand || ""))) return { fehler: "/befehl: --stand <kennung der Linie, 40 Zeichen> fehlt" };
    const t = argv.indexOf("--tuer");
    // ohne --tuer nennt die Tür der Wächter beim Halter des Gast-Baums (`tuerDesGasts`), nie eine Vorgabe — 4470 traf das Werk eines fremden Baums
    const tuer = t >= 0 && /^\d+$/.test(String(argv[t + 1])) ? Number(argv[t + 1]) : null;
    return { baum, stand, tuer, argv: argv.filter((x, k) => k !== i && k !== i + 1 && k !== j && k !== j + 1) };
}
// (rein, platz9 A21a) DIE TÜR GEHÖRT DEM BAUM, DESSEN HALTER SIE HÄLT: halter = [{ tuer, baum | null }] aller Studio-Türen dieses Geräts →
// { tuer } die Tür, deren Halter `gastBaum` nennt · reihe/oeffne ohne eigenen Halter die erste freie · sonst { fehler } beim Namen, nie
// eine fremde Tür (Kubernetes 2024, Service sessionAffinity ClientIP: derselbe Rufer an dasselbe Ziel, 10800 s)
function tuerDesGasts(halter, gastBaum, verb) {
    const eigen = halter.find((h) => h.baum === gastBaum);
    if (eigen) return { tuer: eigen.tuer };
    if (!verb || verb === "hilfe") return { tuer: null };
    const frei = halter.find((h) => !h.baum);
    if (verb === "reihe" || verb === "oeffne") return frei ? { tuer: frei.tuer } : { fehler: `/befehl: alle ${halter.length} Studio-Türen halten fremde Bäume — keine frei für ${gastBaum}` }; // prettier-ignore
    return { fehler: `/befehl: kein Halter hält ${gastBaum} an :${STUDIO_TUEREN.von}–${STUDIO_TUEREN.bis} — erst \`studio <name> reihe\`; \`${verb}\` nimmt nie das Werk einer fremden Tür` }; // prettier-ignore
}
// NERV tuerFremd (O(1), still bis zum Bruch): die Tür, an die der Wächter einen Gast schickt, hält keinen fremden Baum
const tuerFremd = (halter, tuer, gastBaum) => { const h = halter.find((x) => x.tuer === tuer); return h && h.baum && h.baum !== gastBaum ? `NERV tuerFremd: :${tuer} hält ${h.baum}, der Gast ist ${gastBaum} (Täter scripts/lib/werkbank-reflex-start.cjs tuerDesGasts)` : null; }; // prettier-ignore
// DER GAST-BAUM AM GERÄT (bis auf git und Dateien): `<eltern dieses Baums>/gast-<baum>` — ein Arbeitsbaum am Stand der Linie des Rufers
// (fehlt der Kopf, holt der Wächter die Linie), node_modules als Verbindung zu diesem Baum, darauf die Texte des Rufers. Geschrieben wird
// nur, was sich änderte (der Halter fährt genau dann EINEN Zug); was der Rufer nicht mehr trägt, kehrt zum Stand zurück. → { pfad, zeile }
function studioGastBaum({ baum, stand }, texte, binaer = {}) {
    const cp = require("child_process");
    const pfad = path.join(path.dirname(root), `gast-${baum}`);
    const git = (cwd, ...x) => cp.spawnSync("git", x, { cwd, encoding: "utf8", windowsHide: true, maxBuffer: 1 << 26, env: { ...process.env, ...GIT_OHNE_HOLEN } }); // nie still aus dem Netz (gitDa); der Stand holt nur ausdrücklich
    // DAS AUSCHECKEN HOLT (platz6 A138, 14.12.: an der GTX fiel jeder neue Gast-Baum mit „could not fetch b98cadc6 from promisor“ — im
    // Teil-Klon blob:none liegt ein Blob erst nach dem Auschecken, und GIT_NO_LAZY_FETCH verbot genau das): worktree add und checkout des
    // Stands schreiben Dateien, sie holen die fehlenden Blobs in EINEM Stoß (unpack-trees prefetch, git ≥ 2.25) — Fragen holen nie
    const gitHolt = (cwd, ...x) => cp.spawnSync("git", x, { cwd, encoding: "utf8", windowsHide: true, maxBuffer: 1 << 26 }); // prettier-ignore
    const fiel = (r, was) => { if (r.status !== 0) throw new Error(`der Gast-Baum ${pfad}: ${was} fiel — ${String(r.stderr || r.stdout).trim().split("\n").pop()}`); return r; }; // prettier-ignore
    // der Kopf des Gast-Baums aus seiner Datei (jeder git-Ruf kostet ≈ 0,5–1,2 s auf dem heißen Weg Speichern → Bild)
    const kopfLesen = () => { try { const d = require("./welt-boot.cjs").gitVerzeichnis(pfad); return d ? fs.readFileSync(path.join(d, "HEAD"), "utf8").trim() : ""; } catch { return ""; } }; // prettier-ignore
    if (kopfLesen() !== stand && !gitKennung(`${stand}^{commit}`)) fiel(git(root, "fetch", "-q", "origin", "welt"), "git fetch der Linie"); // prettier-ignore
    let neu = false;
    if (!fs.existsSync(path.join(pfad, ".git"))) {
        // ein Rest ohne git (der Baum wurde entfernt, die Verbindung blieb): die Verbindung fällt als Verbindung, nie ihr Ziel
        const rest = path.join(pfad, "node_modules");
        if (fs.existsSync(pfad) && fs.lstatSync(rest, { throwIfNoEntry: false })?.isSymbolicLink()) fs.unlinkSync(rest);
        if (fs.existsSync(pfad) && !fs.readdirSync(pfad).length) fs.rmdirSync(pfad);
        git(root, "worktree", "prune");
        fiel(gitHolt(root, "worktree", "add", "-q", "--detach", pfad, stand), "git worktree add");
        neu = true;
    }
    const nm = path.join(pfad, "node_modules");
    if (!fs.existsSync(nm)) fs.symlinkSync(fs.realpathSync(path.join(root, "node_modules")), nm, "junction");
    const mf = path.join(pfad, "artifacts", "werkbank", STUDIO_GAST.manifest);
    let vorher = [];
    try {
        vorher = JSON.parse(fs.readFileSync(mf, "utf8"));
    } catch {}
    const kopf = kopfLesen();
    const imStand = (d) => !!gitKennung(`${stand}:${d}`, pfad);
    if (kopf !== stand) {
        for (const d of vorher) if (!imStand(d)) fs.rmSync(path.join(pfad, d), { force: true });
        fiel(gitHolt(pfad, "checkout", "-q", "-f", "--detach", stand), `git checkout ${stand.slice(0, 10)}`);
        vorher = [];
    }
    let geschrieben = 0, zurueck = 0; // prettier-ignore
    for (const d of vorher.filter((d) => !(d in texte) && !(d in binaer))) {
        if (imStand(d)) fiel(gitHolt(pfad, "checkout", "-q", stand, "--", d), `git checkout -- ${d}`);
        else fs.rmSync(path.join(pfad, d), { force: true });
        zurueck++;
    }
    for (const [d, t] of Object.entries(texte)) {
        if (path.isAbsolute(d) || d.split(/[\\/]/).includes("..")) throw new Error(`der Gast-Baum: „${d}“ liegt außerhalb des Baums`);
        const p = path.join(pfad, d);
        const ist = fs.existsSync(p) ? fs.readFileSync(p, "utf8") : null;
        if (ist === t) continue;
        if (t === null) fs.rmSync(p, { force: true });
        else (fs.mkdirSync(path.dirname(p), { recursive: true }), fs.writeFileSync(p, t));
        geschrieben++;
    }
    // die Binären des Zugs (platz6 A21a, Fund 6): base64 aus `binaer`, geschrieben nur, wenn die Bytes sich änderten
    for (const [d, b64] of Object.entries(binaer)) {
        if (path.isAbsolute(d) || d.split(/[\\/]/).includes("..")) throw new Error(`der Gast-Baum: „${d}“ liegt außerhalb des Baums`);
        const p = path.join(pfad, d), b = Buffer.from(String(b64), "base64"); // prettier-ignore
        if (fs.existsSync(p) && fs.readFileSync(p).equals(b)) continue;
        (fs.mkdirSync(path.dirname(p), { recursive: true }), fs.writeFileSync(p, b), geschrieben++);
    }
    fs.mkdirSync(path.dirname(mf), { recursive: true });
    fs.writeFileSync(mf, JSON.stringify([...Object.keys(texte), ...Object.keys(binaer)]));
    return { pfad, zeile: `Gast-Baum ${path.basename(pfad)}${neu ? " (neu)" : ""} am Stand ${stand.slice(0, 10)}: ${geschrieben} Datei${geschrieben === 1 ? "" : "en"} geschrieben, ${zurueck} zurück, ${Object.keys(texte).length} getragen` }; // prettier-ignore
}
// (platz8) die Abnahme-Zeile des jüngsten Zugs im Gast-Baum `pfad` an der Tür `tuer` (sein `studio-<tür>.zug.json`, `o.abnahme`) oder null
function gastZugAbnahme(pfad, tuer) {
    try {
        return JSON.parse(fs.readFileSync(path.join(pfad, "artifacts", "werkbank", `studio-${tuer}.zug.json`), "utf8")).abnahme || null;
    } catch {
        return null;
    }
}
// der Rufer (`dort`, `uebergabe` an einer fernen Tür): `/befehl` über den Raum → { argv, code, ms, aus, err } oder die Absage beim Namen
async function dortBefehl(argv, ruf = (weg, last) => werkbankRuf(PORT, weg, last)) {
    const o = await ruf("/befehl", { argv });
    if (!o || !o.befehl) throw new Absage(`/befehl ${argv.join(" ").slice(0, 80)}: keine Ausführung — ${String((o && (o.fehler || JSON.stringify(o))) || "keine Antwort").slice(0, 300)}`, { hilfe: "" }); // prettier-ignore
    return o.befehl;
}
function wacheBefehlSelbsttest() {
    const f = [];
    const j = (a) => JSON.stringify(wacheBefehlArgv(a, 4851));
    if (j(["akt", "--geraet", "omen"]) !== JSON.stringify({ argv: ["akt", "--port", "4851"] })) f.push(`ohne --geraet, mit der Tür: ${j(["akt", "--geraet", "omen"])}`); // prettier-ignore
    if (j(["uebergabe", "--port", "4496"]) !== JSON.stringify({ argv: ["uebergabe", "--port", "4496"] })) f.push(`die genannte Tür bleibt: ${j(["uebergabe", "--port", "4496"])}`); // prettier-ignore
    for (const a of [["start", "--echt"], ["folge"], ["-e", "x"], [], "akt", [1]]) if (!wacheBefehlArgv(a, 4851).fehler) f.push(`/befehl nahm ${JSON.stringify(a)}`); // prettier-ignore
    // (platz6, C61) das Kind des Wächters streicht nie „schon gesagt“ (es trägt WERKBANK_GESAGT), und der Code reist aus einer Datei
    const ke = wacheKindEnv({ WERKBANK_GANZ: "", PATH: "p" }, { autor: "platz6", baum: "b@x" });
    if (ke.WERKBANK_GESAGT !== "1" || ke.WERKBANK_AUTOR !== "platz6" || ke.PATH !== "p" || ke.WERKBANK_PORT !== "") f.push(`das Kind des Wächters trägt das Gedächtnis des Gesagten: ${JSON.stringify(ke)}`); // prettier-ignore
    {
        const d = fs.mkdtempSync(path.join(require("os").tmpdir(), "anazh-studio-code-"));
        try {
            const js = path.join(d, "probe.js");
            fs.writeFileSync(js, 'return "x";');
            if (!studioCodeDatei(js) || studioCodeDatei('return "a.js";') || studioCodeDatei(path.join(d, "fehlt.js")) || studioCodeDatei(undefined)) f.push("studioCodeDatei erkennt die Code-Datei nicht oder hält Code für eine Datei"); // prettier-ignore
        } finally {
            fs.rmSync(d, { recursive: true, force: true });
        }
    }
    const W = require("./wort.cjs");
    if (W.wegReist("/befehl")) f.push("/befehl ist zugleich ein Weg der Tür");
    // (tuer3) jeder Weg der Welt reist an die Heim-Tür, der Schritt mit ihm; nur die Zeichnung der Mappe und die Dienste des Geräts bleiben
    for (const w of ["/reise", "/fahrt", "/probe", "/akt", "/tausch", "/bild", "/lesen", "/schritt"]) if (!W.wegReist(w)) f.push(`${w} reist nicht an die Heim-Tür`);
    for (const w of ["/mappe", "/uebergabe", "/stop", "/reload", "/studio", "/sieh", "../x", ""]) if (W.wegReist(w)) f.push(`${w || "(leer)"} reist an die Heim-Tür`); // prettier-ignore
    if (!W.rufReist("/schritt", { lande: "gelandet" }) || !W.rufReist("/schritt", { buchstabe: "I" }) || W.rufReist("/eval", { name: "x" })) f.push("/schritt reist nicht an die Heim-Tür, oder ein fremdes /eval reist"); // prettier-ignore
    // (platz6, A22) die Mappe reist nur als Seite (die Bilder in ihr) — ein Pfad dieses Geräts reist nie; der Wächter legt die Seite an
    // seinem Gerät ab und reicht seiner Tür den Pfad (`mappeSeiteFern`)
    if (!W.rufReist("/mappe", { seite: "<html></html>" }) || W.rufReist("/mappe", { html: "C:/x/m.html", datei: "C:/x/m.png" })) f.push("die Mappe reist nicht als Seite, oder ein Pfad dieses Geräts reist"); // prettier-ignore
    {
        const d = fs.mkdtempSync(path.join(require("os").tmpdir(), "anazh-mappe-fern-"));
        try {
            const L = mappeSeiteFern("/mappe", { seite: "<p>x</p>", datei: "C:/rufer/m.png" }, { autor: "platz6" }, d);
            if (!L || !fs.existsSync(L.html) || fs.readFileSync(L.html, "utf8") !== "<p>x</p>" || L.datei !== L.html.replace(/\.html$/, ".png") || L.seite !== undefined || path.dirname(L.html) !== d) f.push(`die Seite der fernen Mappe: ${JSON.stringify(L)}`); // prettier-ignore
            if (mappeSeiteFern("/akt", { seite: "x" }, { autor: "p" }, d) !== null) f.push("die ferne Mappe griff einen anderen Weg");
        } finally {
            fs.rmSync(d, { recursive: true, force: true });
        }
    }
    // der Gast-Baum: nur `studio`, ein Name, eine Kennung der Linie; beide Paare fallen aus dem Befehl, die Tür des Studios bleibt
    const G = wacheGastArgv(["studio", "garage", "sieh", "--tuer", "4473", "--gast", "AnazhRealm-teile", "--stand", "a".repeat(40), "--port", "4851"]); // prettier-ignore
    if (!G || G.fehler || G.baum !== "AnazhRealm-teile" || G.tuer !== 4473 || JSON.stringify(G.argv) !== JSON.stringify(["studio", "garage", "sieh", "--tuer", "4473", "--port", "4851"])) f.push(`Gast: ${JSON.stringify(G)}`); // prettier-ignore
    for (const a of [["lande", "--gast", "x", "--stand", "a".repeat(40)], ["studio", "g", "--gast", "../x", "--stand", "a".repeat(40)], ["studio", "g", "--gast", "x"]]) if (!(wacheGastArgv(a) || {}).fehler) f.push(`Gast nahm ${JSON.stringify(a)}`); // prettier-ignore
    // (platz6, A22) der Griff der Hand rechnet im Gast-Baum: der Tausch trägt ihn, die Tür bleibt
    const H = wacheGastArgv(["tausch", "stamm/x.js", "--port", "4851", "--gast", "AnazhRealm-teile", "--stand", "b".repeat(40)]);
    if (!H || H.fehler || H.baum !== "AnazhRealm-teile" || JSON.stringify(H.argv) !== JSON.stringify(["tausch", "stamm/x.js", "--port", "4851"])) f.push(`Gast der Hand: ${JSON.stringify(H)}`); // prettier-ignore
    if (wacheGastArgv(["studio", "g", "oeffne"]) !== null) f.push("ein Studio ohne --gast wurde ein Gast");
    // (platz9 A21a) ohne --tuer: die eigene Tür, nie 4470 eines fremden Baums; ohne Halter sieh beim Namen, reihe frei; der Nerv feuert nur am Bruch
    const O = wacheGastArgv(["studio", "gelaende", "sieh", "--gast", "AnazhRealm-giesserei2", "--stand", "c".repeat(40)]);
    if (!O || O.tuer !== null) f.push(`Gast ohne --tuer nahm eine Vorgabe: ${JSON.stringify(O)}`);
    const HT = [{ tuer: 4470, baum: "gast-AnazhRealm-brand" }, { tuer: 4471, baum: null }, { tuer: 4479, baum: "gast-AnazhRealm-giesserei2" }];
    const ist = (v, b) => JSON.stringify(tuerDesGasts(HT, b, v));
    if (ist("sieh", "gast-AnazhRealm-giesserei2") !== '{"tuer":4479}') f.push(`tuerDesGasts sieh eigen: ${ist("sieh", "gast-AnazhRealm-giesserei2")}`);
    if (ist("reihe", "gast-AnazhRealm-x") !== '{"tuer":4471}') f.push(`tuerDesGasts reihe frei: ${ist("reihe", "gast-AnazhRealm-x")}`);
    if (!JSON.parse(ist("sieh", "gast-AnazhRealm-x")).fehler) f.push("tuerDesGasts sieh ohne Halter nahm eine Tür");
    if (!tuerFremd(HT, 4470, "gast-AnazhRealm-giesserei2") || tuerFremd(HT, 4479, "gast-AnazhRealm-giesserei2") || tuerFremd(HT, 4471, "gast-AnazhRealm-x")) f.push("NERV tuerFremd feuert falsch"); // prettier-ignore
    return f;
}
// DIE ÜBERGABE IM NÄCHSTEN TAKT (fluss 23): trägt die Tür einen anderen Code als die Folge (`werkzeugStempel`, `/status` boot.code; eine
// Tür ohne Stempel ist älter), übergibt sie sich, sobald sie frei ist — fällt es, sagt die Folge es und versucht es nach 60 s wieder.
// Eine Tür aus einem anderen Baum oder ohne Aufruf übergibt die Folge nie. → der neue Zustand { offen, ab }
async function folgeUebergabeTakt(z, mein, tuerBild, sag) {
    if (!z.offen || Date.now() < z.ab || !tuerBild || tuerBild.halter || (tuerBild.reihe || []).length) return z;
    const s = await rufe("/status").catch(() => null);
    const auf = s && s.boot && s.boot.aufruf;
    if (!s) return { offen: true, ab: Date.now() + 60000 };
    if (!auf || !s.boot.abgeloest || path.resolve(path.dirname(auf.datei), "..") !== path.resolve(root) || s.boot.code === mein) return { offen: false, ab: 0 }; // prettier-ignore
    return tuerUebergeben(sag).then(
        (w) => (sag(`die Tür trug anderen Code (${s.boot.code || "ohne Stempel"} ≠ ${mein}) — sie lebt mit dem der Folge: ${w}`), { offen: false, ab: 0 }), // prettier-ignore
        (e) => (sag(`die Tür übergab sich NICHT — ${e.message} · nächster Versuch in 60 s`), { offen: true, ab: Date.now() + 60000 })
    );
}
// DER HÜTER DER FOLGE (Koordinator 4.12. 17:03: die Folge endete nach < 60 s ohne Fehlerzeile mit Ausgang 127, während sie 16 Köpfe
// nachzog, darunter scripts/werkbank.cjs — und bis hier lief jede Folge nach einer Landung ihres eigenen Werkzeugs mit dem alten
// Code im Speicher und dem neuen auf der Platte, gemischt, sobald sie ein Buch erst später lud): die Schleife lebt im Kind, der Hüter
// ist nur diese Funktion. Zieht das Kind sein Werkzeug nach, endet es mit `FOLGE_NEU` und einer Zeile, der Hüter startet es sofort
// neu; stirbt es anders, nennt er Ausgang, Signal und Dauer in EINER Zeile und startet sofort neu — dreimal binnen 10 min, dann
// bleibt er liegen (Exit 1), nie eine Schleife des Absturzes. Das Kind lebt nur, solange sein Hüter lebt (`folgeHueterLebt`)
// DER WACHHUND DES HÜTERS (SCHLANGE A65, 12.12.: die Folge der OMEN hing seit 06:13 — sie lebte, zog drei Köpfe der Linie nicht, und
// der Hüter sah nur Tode): das Kind schlägt je Runde seiner Schleife (`process.send({ herz, was })`); schweigt es länger als
// `folgeHerzFrist`, nennt der Hüter es HING beim Namen (Alter, Frist, der Schritt, in dem es zuletzt schlug), beendet seinen Baum
// und startet es sofort neu — ein Hang zählt nie als Tod. Vor dem ersten Schlag bleibt der Hund still: ein Kind alter Fassung
// schlägt nie und wird nie beendet. Frist = max(300 s, 10 Takte): der längste gesunde Schritt (Neu-Laden ≈ 102 s, Tausch-Frist 65 s,
// Holen 45 s) passt zweimal hinein. Poettering, systemd sd_watchdog_enabled(3) 2024: Schlag je 0,5 WatchdogSec, sonst endet der Dienst
const FOLGE_NEU = 75;
const folgeHerzFrist = (taktMs) => Math.max(300000, 10 * (Number(taktMs) || 0));
const folgeHerzUrteil = ({ herz, jetzt, frist }) => {
    const fristS = Math.round(frist / 1000);
    if (!herz) return { lebt: true, alterS: null, fristS };
    return { lebt: jetzt - herz <= frist, alterS: Math.round((jetzt - herz) / 1000), fristS };
};
const folgeBaumEnde = (kind) => {
    // die Enkel (git, der fetch ohne Frist) endet der abgelöste Helfer einzeln nach Startzeit (baum-ende.cjs, nie /T: ein Fremder mit
    // totem Elter derselben Nummer fiele mit), das Kind selbst sofort (TerminateProcess) — nie auf den Helfer warten
    require("./baum-ende.cjs").baumEndeLos([kind]);
    kind.kill("SIGKILL");
};
// EINE FOLGE JE TÜR (15.12., an :4496 liefen zwei Hüter samt Kind = vier Prozesse: jede Geburt hob eine dazu, keine sah die alte):
// rein — die Nummer des ÄLTEREN lebenden Hüters derselben Tür (eine Folge, deren Elter keine Folge ist; nie ich, nie mein Ahne), sonst
// null; der Ältere gewinnt (Startzeit, dann Nummer), so startet von zwei gleichzeitigen genau einer
const folgeAndere = (liste, ich, port, dienst = require("./erwachen.cjs").dienstVon) => {
    const by = new Map(liste.map((p) => [p.pid, p]));
    const folge = new Set(liste.filter((p) => dienst(p.cmd, port) === "folge").map((p) => p.pid));
    const ahnen = new Set();
    for (let p = by.get(ich); p && !ahnen.has(p.pid); p = by.get(p.ppid)) ahnen.add(p.pid);
    const t = (p) => Date.parse(p && p.seit) || Infinity;
    const mein = by.get(ich);
    const alt = (p) => !mein || t(p) < t(mein) || (t(p) === t(mein) && p.pid < ich);
    const w = liste.find((p) => folge.has(p.pid) && !folge.has(p.ppid) && !ahnen.has(p.pid) && alt(p));
    return w ? w.pid : null;
};
async function folgeHueter(uhr, { argv = [WERKBANK, ...process.argv.slice(2)], frist = folgeHerzFrist(0), max = Infinity, sag = console.log, liste = null } = {}) { // prettier-ignore
    const port = (/--port\s+(\d+)/.exec(argv.join(" ")) || [])[1];
    if (port) {
        let andere = null;
        try {
            andere = folgeAndere(liste || require("./erwachen.cjs").prozesse(), process.pid, port);
        } catch (e) {
            sag(`FOLGE ${uhr()} ROT: die Prozesse der Tür :${port} sind nicht lesbar (${String(e.message || e).slice(0, 160)}) — der Hüter startet`); // prettier-ignore
        }
        if (andere) return sag(`FOLGE ${uhr()}: EINE FOLGE JE TÜR — der Hüter ${andere} folgt der Tür :${port} schon, dieser (Prozess ${process.pid}) startet nicht`), process.exit(0); // prettier-ignore
    }
    const tode = [];
    for (let lauf = 0; lauf < max; lauf++) {
        const t0 = Date.now();
        const kind = require("./baum-ende.cjs").stempel(require("child_process").spawn(process.execPath, argv, { cwd: root, stdio: ["inherit", "inherit", "inherit", "ipc"], windowsHide: true, env: { ...process.env, WERKBANK_FOLGE_HUETER: String(process.pid) } }), t0); // prettier-ignore
        let herz = 0, was = "—", hing = null; // prettier-ignore
        kind.on("message", (m) => m && m.herz && ((herz = Date.now()), (was = String(m.was || "—"))));
        const hund = setInterval(() => {
            const u = folgeHerzUrteil({ herz, jetzt: Date.now(), frist });
            if (u.lebt || hing) return;
            hing = u;
            sag(`FOLGE ${uhr()} HING: kein Herzschlag seit ${u.alterS} s (Schwelle ${u.fristS} s, systemd WatchdogSec 2024) · zuletzt in „${was}“ · Pid ${kind.pid} — der Hüter beendet ihren Baum und startet sie sofort neu`); // prettier-ignore
            folgeBaumEnde(kind);
        }, Math.max(250, Math.min(15000, frist / 4)));
        const [code, signal] = await new Promise((ja) => kind.on("exit", (c, s) => ja([c, s])).on("error", (e) => ja([null, e.message])));
        clearInterval(hund);
        if (code === FOLGE_NEU || hing) continue;
        tode.push(Date.now());
        const n = tode.filter((t) => Date.now() - t < 600000).length;
        sag(`FOLGE ${uhr()} STARB: Ausgang ${code == null ? "—" : code}${signal ? ` (${signal})` : ""} nach ${Math.round((Date.now() - t0) / 1000)} s — ${n >= 3 ? `${n}-mal binnen 10 min, der Hüter bleibt liegen` : "der Hüter startet sie sofort neu (drei Tode binnen 10 min halten ihn)"}`); // prettier-ignore
        if (n >= 3) process.exit(1);
    }
}
// der Schlag des Kinds an seinen Hüter (ohne Hüter, `--einmal`, schweigt er)
const folgeHerz = (was) => process.send && process.connected && process.send({ herz: Date.now(), was });
const folgeHueterLebt = (pid) => {
    try {
        return process.kill(pid, 0), true;
    } catch (e) {
        return e.code === "EPERM";
    }
};
// DER EIGENE CODE DER FOLGE (`eigenerCode()` → Prüfer): je Buch des Werkzeugs, das der Prozess geladen hat (`require.cache` unter
// scripts/), seine Zeit auf der Platte beim ersten Blick; der Prüfer nennt jedes, dessen Platte sich danach änderte
function eigenerCode(cache = () => Object.keys(require.cache), zeit = (f) => fs.statSync(f).mtimeMs) {
    const unter = path.join(root, "scripts") + path.sep;
    const stand = new Map();
    const blick = () => {
        const neu = [];
        for (const f of [...new Set([WERKBANK, ...cache()])].filter((f) => f.startsWith(unter))) {
            let t;
            try {
                t = zeit(f);
            } catch {
                continue;
            }
            if (!stand.has(f)) stand.set(f, t);
            else if (stand.get(f) !== t) neu.push(path.relative(root, f).replace(/\\/g, "/"));
        }
        return neu;
    };
    blick();
    return blick;
}

// DIE MACHER DER LINIE (Wort des Schöpfers 3.12.: „das system die verbundenen macher selbst erkennt, die geräte ziehen die offenen
// sprossen aus dem systemheraus, passend zu ihrem spezialisierten bereich“): ERKANNT, nie eingetragen — der Präfix eines Schubs auf
// der Linie ist der Name des Machers (`wege: …`), die Dateien seiner Schübe sind seine Bücher, die Leitern seiner Betreffe sein
// Feld. Macher ist, wer binnen `aktivH` Stunden schob; Bücher und Leitern zählen über `bereichH`; `stillMin` ohne Schub und Akt: still
const MACHER_LINIE = Object.freeze({ von: "origin/welt", aktivH: 12, bereichH: 72, stillMin: 20 });
const LEITER_WORT = /\b([a-z]+(?:\.[a-z]+){2,})(?:\s*(?:S|#)(\d+))?/g;
function macherDerLinie() {
    const L = MACHER_LINIE;
    const roh = gitText("log", L.von, "--no-merges", `--since=${L.bereichH} hours ago`, "--format=%x01%ct%x09%s", "--name-only");
    const jetzt = Date.now() / 1000;
    const je = new Map();
    for (const block of roh.split("\x01").filter(Boolean)) {
        const [kopf, ...dateien] = block.split("\n").filter(Boolean);
        const tab = kopf.indexOf("\t");
        const [t, betreff] = [Number(kopf.slice(0, tab)), kopf.slice(tab + 1)];
        const m = /^([a-z][a-z0-9-]*):\s/.exec(betreff);
        if (!m) continue;
        const k = je.get(m[1]) || je.set(m[1], { name: m[1], t: 0, betreff: "", ziel: null, schuebe: 0, buecher: new Map(), leitern: new Map() }).get(m[1]); // prettier-ignore
        k.schuebe++;
        if (t > k.t) {
            [k.t, k.betreff] = [t, betreff];
            const z = [...betreff.matchAll(LEITER_WORT)][0];
            k.ziel = z ? { l: z[1], n: z[2] ? Number(z[2]) : null } : null;
        }
        for (const d of dateien) if (!/^package(-lock)?\.json$/.test(d)) k.buecher.set(d, (k.buecher.get(d) || 0) + 1);
        for (const x of betreff.matchAll(LEITER_WORT)) k.leitern.set(x[1], (k.leitern.get(x[1]) || 0) + 1);
    }
    return [...je.values()].filter((k) => jetzt - k.t <= L.aktivH * 3600).map((k) => ({ ...k, vorMin: Math.round((jetzt - k.t) / 60) })); // prettier-ignore
}
// DER BEREICH EINER FRONT (plan/fronten.json, Zweig koordination): der Macher, der ihre Leiter in seinen Betreffen am häufigsten
// nennt; sonst der BESITZER eines Buchs ihres Worts (der Täter beim Namen: `stamm/x.js`, `planet-core.js:264`) — wer es in ≥ 2
// Schüben trug und öfter als jeder andere (ein Buch, das viele gleich oft berühren, gehört keinem)
function frontBereich(f, macher) {
    const best = (zahl) => macher.map((k) => [k, zahl(k)]).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1] || a[0].vorMin - b[0].vorMin)[0]; // prettier-ignore
    const L = best((k) => k.leitern.get(f.l) || 0);
    if (L) return { macher: L[0].name, warum: `die Leiter steht in ${L[1]} seiner Betreffe`, buecher: [] };
    const buecher = [...new Set([...String(f.wert || "").matchAll(/(?:[\w-]+\/)*[\w-]+\.(?:js|cjs)\b/g)].map((m) => (m[0].includes("/") || fs.existsSync(path.join(root, m[0])) || !fs.existsSync(path.join(root, "stamm", m[0])) ? m[0] : "stamm/" + m[0])))]; // prettier-ignore
    // ein Buch der Welt (Werkzeug, Soll, Blätter tragen kein Gesetz: `FOLGE_OHNE_WELT`)
    for (const d of buecher.filter((x) => !FOLGE_OHNE_WELT.test(x))) {
        const [a, b] = macher.map((k) => [k, k.buecher.get(d) || 0]).sort((x, y) => y[1] - x[1]);
        if (a && a[1] >= 2 && !(b && b[1] === a[1])) return { macher: a[0].name, warum: `${a[1]} seiner Schübe tragen ${d}`, buecher };
    }
    return { macher: null, buecher };
}
const frontenLesen = () => {
    gitRuf("fetch", "-q", "origin", "koordination");
    return JSON.parse(gitText("show", "origin/koordination:plan/fronten.json"));
};

// DER REFLEX AM TAUSCH (fluss 1; Wort des Schöpfers 4.12.: „direkt im system den einfluss, schnittstellen erkennen, fehler direkt
// ausmerzen“): `tausch <buch>` antwortet dem Autor binnen REFLEX.fristMs zusätzlich mit dem Urteil der Glieder der Vorab-Statik
// (package.json `check:vorab`, die Kette, die der Zug vor jeder Landung fährt), deren erklärtes Feld (`reflexe`) das Buch berührt und
// deren bekannte Zeit ≤ REFLEX.kurzMs ist, mit Lint und Format des Buchs allein, mit den gekippten Sprossen der Welt und dem EINFLUSS
// (die geänderten Funktionen, ihre Leser mit Datei:Zeile, die Leitern der Karte 2 am Buch). Die langen Glieder stehen beim Namen mit
// ihrer Zeit — sie fährt der Haken des Schubs. Ein Rot ist eine Zeile `NERV <glied>: …` im Bruch-Buch beim Autor, nie ein Tor: der
// Tausch läuft durch, sein Ausgang bleibt der der Welt. Bis hier erfuhr der Macher ein Rot der Vorab-Statik erst am Zug (≈ 4 min) oder
// gar nicht — die Linie stand am 4.12. dreimal (P-Ferne · WANDUHR · Schwere als Literal) und trug 7 rote Goldens.
// Band: Mokhov, Mitchell, Peyton Jones 2018 (Build Systems à la Carte, Minimalität) — nur, was transitiv vom Buch abhängt;
// Nielsen 1993 (Usability Engineering, 10 s: die Grenze, an der der Autor bei seiner Aufgabe bleibt).
// `form`: die schnelle Form eines langen Glieds — am Tausch fährt sie, das volle Glied feuert der Nerv (diag-profiband: das Gelände der
// Orte trägt 9 der 10 s, die Wände der Wiese 1 s). `faeden`: so viele zugleich, das kürzeste zuerst (an der Meister-Welt teilt der
// Reflex die Kerne mit der Welt, den Nerven und den anderen Machern — 15 zugleich trugen am 4.12. jedes Glied über das Fünffache)
// Im Schub fährt der Reflex nicht mehr (Koordinator 5.12.: der Haken hielt 51–244 s an den Gliedern der Vorab-Statik): dort laufen nur
// die Glieder des Takts (scripts/hooks/pre-push.cjs); die Glieder am Buch fährt der Haken des Schubs
// DIE LAST AM TAUSCH ≤ 1 s (werk20; Wort des Schöpfers 7.12. 13:3x: „keine züge, ci's oder messkarten … fehler werden sofort ohne
// last erkannt“): am Tausch fährt nur, was in seinem besten Lauf ≤ kurzMs blieb, binnen fristMs — Lint, Format und jedes längere Glied
// fährt der Haken des Schubs (scripts/hooks/pre-push.cjs, ≈ 5 s); `reflex` von Hand behält handMs
const REFLEX = Object.freeze({ fristMs: 1000, kurzMs: 1000, handMs: 10000, faeden: 8, leser: 6, zeiten: "artifacts/glieder-lauf/reflex.json", form: { "node scripts/diag-profiband.cjs": "node scripts/diag-profiband.cjs --nur-wiese" } }); // prettier-ignore
const GL = () => require("../glieder-lauf.cjs");
// die bekannten Zeiten je Glied (ms): die KÜRZESTE, die eine Kette des Geräts je maß (glieder-lauf schreibt je Skript eine Datei, der
// Reflex die seine) — die Mitlast bläht jede Zeit (am 4.12. unter 74 % Last das Fünffache); lang ist, was auch im besten Lauf lang war
function reflexZeiten() {
    const dir = path.join(root, "artifacts", "glieder-lauf");
    const z = {};
    for (const d of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
        if (!/^[\w-]+\.json$/.test(d) || d === "nerv-letzt.json") continue;
        try {
            for (const [c, ms] of Object.entries(jsonLesen(path.join(dir, d)))) if (typeof ms === "number" && ms > 0) z[c] = Math.min(z[c] || Infinity, ms);
        } catch {}
    }
    return z;
}
// DER PLAN DES REFLEXES (rein): `dateien` die getauschten Bücher → { kurz, lang, ohne } aus der Kette, den Feldern und den Zeiten. Ein
// Glied ohne erklärtes Feld fragt git und feuert immer (wie im Nerv); ein Glied ohne bekannte Zeit feuert und lernt sie
function reflexPlan(dateien, skripte, reflexe, zeiten, kurzMs = REFLEX.kurzMs) {
    const { glieder, reflexFelder, feuert, feuertGlied } = GL();
    const felder = reflexFelder(reflexe);
    const beruehrt = glieder("check:vorab", skripte).filter((c) => !felder.has(c) || feuertGlied(c, felder.get(c), dateien));
    const form = (c) => REFLEX.form[c] || c;
    const lang = beruehrt.filter((c) => !REFLEX.form[c] && zeiten[c] > kurzMs);
    const voll = beruehrt.filter((c) => REFLEX.form[c]);
    // das Buch allein durch Lint und Format: eslint nur über die Bücher, die das Lint-Glied der Kette (`lint`) SELBST lintet — seine
    // Pfade sind die EINE Liste (OMEN A 4.12.: der Reflex lintete jedes bewegte Buch, sobald eines im Feld lag, und rief zwei falsche
    // Rote, die `lint` nie sieht: scripts/lib/verkehrsnetz-proben.cjs `__dirname`, stadt-core.js `self` — Node- und Worker-Bücher
    // außerhalb seiner Liste); dieselbe eslint.config.mjs, kein zweites Profil
    const lint = glieder("lint", skripte).find((c) => c.startsWith("eslint "));
    const buecher = dateien.filter((d) => /\.(c?js|mjs)$/.test(d));
    const lintPfade = lint ? lint.split(/\s+/).slice(1).filter((x) => !x.startsWith("-")).map((x) => x.replace(/\/+$/, "")) : [];
    const gelintet = buecher.filter((d) => lintPfade.some((p) => d === p || d.startsWith(p + "/")));
    const eigen = [
        ...(gelintet.length ? [`eslint ${gelintet.join(" ")}`] : []),
        ...(buecher.length ? [`prettier --check ${buecher.join(" ")}`] : []),
    ];
    const kurz = beruehrt.filter((c) => !lang.includes(c)).map(form);
    return { kurz: [...eigen, ...kurz.sort((x, y) => (zeiten[x] || 0) - (zeiten[y] || 0))], lang, voll, n: beruehrt.length };
}
// DER LAUF DES REFLEXES: REFLEX.faeden Glieder zugleich, das kürzeste zuerst; an der Frist bricht er die Übrigen ab (nur eigene
// PIDs) und nennt sie beim Namen — ihre Zeit lernt er als lang, das nächste Mal feuert sie der Nerv. `bericht` spricht zum Autor,
// SOBALD das Urteil steht oder die Frist fällt — nie erst nach dem Tausch (der Akt wartet an der Tür und schwingt ein: 42 s am 4.12.)
// DER PROZESS DIREKT, NIE ÜBER EINE SHELL (platz1 9.12., Schlange A21; Radeon: ein Griff aus der Git-Bash 13,8 s, nativ 1,4 s): ein Befehl
// aus Worten (`node …`, `eslint …`, `prettier …`, ein Merge-Treiber) wird [Programm, Argumente] — node ist process.execPath, eslint und
// prettier ihr JS-Einstieg unter node_modules (unter Windows sind ihre Shims .cmd und starten nur mit einer Shell); `wort` ersetzt je
// Wort (Platzhalter des Treibers). Rein bis auf die Frage, ob der Einstieg liegt → [prog, args] | null (Zeichen einer Shell, fremdes Programm)
const BEFEHL_JS = Object.freeze({ eslint: "node_modules/eslint/bin/eslint.js", prettier: "node_modules/prettier/bin/prettier.cjs" });
function befehlArgv(cmd, wort = (w) => w, wurzel = root) {
    const t = String(cmd || "").trim();
    if (!t || /[&|<>;^`$()"'\r\n]/.test(t)) return null;
    const [p, ...rest] = t.split(/\s+/);
    if (p !== "node" && !BEFEHL_JS[p]) return null;
    if (BEFEHL_JS[p] && !fs.existsSync(path.join(wurzel, BEFEHL_JS[p]))) return null;
    return [process.execPath, [...(BEFEHL_JS[p] ? [path.join(wurzel, BEFEHL_JS[p])] : []), ...rest.map(wort)]];
}
function reflexStart(dateien, { fristMs = REFLEX.fristMs } = {}) {
    const cp = require("child_process");
    const t0 = Date.now();
    const pkg = jsonLesen("package.json");
    const zeiten = reflexZeiten();
    dateien = dateien.map((d) => String(d).replace(/\\/g, "/"));
    const plan = reflexPlan(dateien, pkg.scripts, pkg.reflexe, zeiten);
    const env = GL().umgebung();
    const laeuft = new Map();
    const fertig = [];
    const reihe = plan.kurz.slice();
    let aus = false;
    const faden = async () => {
        while (reihe.length && !aus) {
            const cmd = reihe.shift();
            await new Promise((ok) => {
                const t = Date.now();
                const a = befehlArgv(cmd); // (A21) node, eslint, prettier direkt — eine Kette mit Shell-Zeichen bleibt bei der Shell des Systems
                const p = require("./baum-ende.cjs").stempel(a ? cp.spawn(a[0], a[1], { cwd: root, env, windowsHide: true }) : cp.spawn(cmd, { cwd: root, env, shell: true, windowsHide: true }), t); // prettier-ignore
                laeuft.set(cmd, p);
                const teile = [];
                p.stdout.on("data", (d) => teile.push(d));
                p.stderr.on("data", (d) => teile.push(d));
                p.on("error", (e) => teile.push(Buffer.from(`Start-Fehler: ${e.message}`)));
                p.on("close", (code) => {
                    if (laeuft.delete(cmd)) fertig.push({ cmd, code: code === null ? 1 : code, ms: Date.now() - t, aus: Buffer.concat(teile).toString("utf8") });
                    ok();
                });
            });
        }
    };
    const alle = Promise.all(Array.from({ length: Math.min(REFLEX.faeden, reihe.length) }, faden));
    const urteil = (async () => {
        // die Frist als eigene Uhr, nach dem Urteil gelöscht: ein offener `sleep(fristMs)` hielt den Prozess bis zur Frist am Leben
        // (der Haken im Schub wartete 41 s auf ein Urteil von 7,8 s)
        let fristUhr;
        await Promise.race([alle, new Promise((ok) => (fristUhr = setTimeout(ok, fristMs)))]);
        clearTimeout(fristUhr);
        rufNeben("Reflex-Urteil", Date.now() - t0, `Frist ${(fristMs / 1000).toFixed(1)} s`);
        aus = true;
        const ab = [...laeuft.keys(), ...reihe];
        require("./baum-ende.cjs").baumEndeLos([...laeuft.values()]); // die Bäume der Glieder, ohne auf den Abbruch zu warten (nie /T)
        laeuft.clear();
        // gelernt wird nur eine ganze Zeit (ein abgebrochenes Glied behält seine beste und fällt an der Frist wieder beim Namen)
        try {
            const alt = fs.existsSync(path.join(root, REFLEX.zeiten)) ? jsonLesen(REFLEX.zeiten) : {};
            for (const x of fertig) if (!/^(eslint|prettier) /.test(x.cmd) && !Object.values(REFLEX.form).includes(x.cmd)) alt[x.cmd] = Math.min(alt[x.cmd] || Infinity, x.ms); // prettier-ignore
            jsonAb(path.join(root, REFLEX.zeiten), alt);
        } catch {}
        return { ms: Date.now() - t0, fristMs, plan, zeiten, rot: fertig.filter((x) => x.code !== 0), gruen: fertig.filter((x) => x.code === 0), ab };
    })();
    // der Bericht an den Autor: zuerst der Einfluss, dann das Urteil — der Einfluss (git und der Baum der Bücher, synchron) rechnet erst,
    // wenn einer den Bericht liest (`reflexEnde` nach der Tür, der Fehler, `reflex` von Hand): bis werk27 rechnete er 50 ms nach dem
    // Start und hielt den Faden des Rufers vor der Tür (gemessen 7.12. 23:00 an 4496: 1,9 s im Glied „Stimme vorher“, die Frist des
    // Urteils von 1 s fiel erst nach 3,7 s)
    let bericht = null;
    const berichten = async (was) => {
        const te = Date.now();
        for (const z of einflussZeilen(dateien)) console.log(z);
        rufNeben("Einfluss", Date.now() - te, "nach der Tür");
        const r = await urteil;
        const s = (ms) => (ms / 1000).toFixed(1) + " s";
        console.log(`REFLEX ${was()} · ${s(r.ms)}: ${r.plan.n} Glieder der Vorab-Statik am Buch, ${r.rot.length ? r.rot.length + " ROT" : "kein Rot"} · ${r.gruen.length} grün${r.ab.length ? ` · über der Frist ${s(r.fristMs)} nicht geurteilt (der Haken des Schubs fährt sie): ${r.ab.map(gliedName).join(", ")}` : ""}`); // prettier-ignore
        for (const x of r.rot) console.log(`  ROT ${gliedName(x.cmd)} (${s(x.ms)})\n    ${GL().nervWorte(x.aus).join("\n    ")}`);
        if (r.gruen.length) console.log(`  GRÜN: ${r.gruen.map((x) => `${gliedName(x.cmd)} ${s(x.ms)}`).join(" · ")}`);
        const lang = [...r.plan.lang.map((c) => `${gliedName(c)} ${s(r.zeiten[c])}`), ...r.plan.voll.map((c) => `${gliedName(c)} voll (am Tausch: ${gliedName(REFLEX.form[c])})`)]; // prettier-ignore
        if (lang.length) console.log(`  lang, nicht am Tausch (der Haken des Schubs fährt sie): ${lang.join(" · ")}`);
        return r;
    };
    const reflex = { dateien, was: "", get bericht() { return (bericht = bericht || berichten(() => reflex.was)); } }; // prettier-ignore
    return reflex;
}
// DAS ENDE DES REFLEXES nach dem Tausch: die gekippten Sprossen der Welt (vorher → nachher), jedes Rot als Zeile `NERV <glied>: …`
// (die Form des Nervs, `nervZeilen`) im Bruch-Buch der Welt — im Akt des Autors; danach erst der Impuls des Nervs (er teilt die Kerne
// nicht mit dem Reflex) für die langen und die übrigen Glieder
async function reflexEnde(was, reflex, vor, nach) {
    const r = await reflex.bericht;
    for (const z of vor && nach ? sprossenWechsel(vor.sprossen, nach.sprossen) : []) console.log("  " + z);
    const zeilen = r.rot.map((x) => {
        const w = GL().nervWorte(x.aus);
        return `NERV ${gliedName(x.cmd)}: ${(w[w.length - 1] || "Ausgang " + x.code).slice(0, 300)}`;
    });
    if (zeilen.length) await nebenRuf(`for (const z of ${JSON.stringify(zeilen)}) r._bruchMelden(z); return true;`).catch((e) => console.log(`REFLEX: das Bruch-Buch der Welt an Port ${PORT} nahm die Zeilen nicht — ${String(e.message).slice(0, 120)}`)); // prettier-ignore
    // DAS ROT, DAS SCHON VORHER STAND (werk26): ein Glied, dessen NERV-Zeile das Bruch-Buch schon vor dem Tausch trug, feuert nicht über
    // diesen Tausch — ein offener Bruch seines Buchs (`zeugenBuchen`, A54), an den Halter seiner Datei, nie still
    const nervVor = new Set(((vor && vor.bruch) || []).map((b) => (/^NERV ([\w./-]+)[: ]/.exec(String(b)) || [])[1]).filter(Boolean));
    const vorher = zeilen.filter((z) => nervVor.has((/^NERV ([\w./-]+)/.exec(z) || [])[1])).map((z) => `${z.slice(0, 200)} — stand schon vorher (im Bruch-Buch vor dem Tausch)`); // prettier-ignore
    if (vorher.length) zeugenBuchen(vorher, "reflex");
    // KEIN PROZESS JE TAUSCH (werk20): der Impuls des Nervs (ein Glieder-Lauf von 23–50 s in node) fiel — die Seite stößt ihre
    // Strömung selbst (scripts/lib/strom-wache.cjs), die langen Glieder fährt der Haken des Schubs; `nerv ganz` bleibt der Griff von Hand
    return r;
}
const gliedName = (c) => c.replace(/^node scripts[/]/, "").replace(/[.]cjs\b/, "");
// DIE LEITERN AM BUCH (EINE Quelle für den Reflex und `karte --buch`): die Gesetz-Zeilen `_sprosse("<leiter>", n, …)` des Buchs mit
// ihrer Zeile und die Fronten der Karte 2, deren Wort (`wert`) das Buch nennt — gelesen am Stand von origin/punkte-maschine ohne Netz
function leiternAmBuch(datei, fronten) {
    let text = "";
    try {
        text = fs.readFileSync(path.join(root, datei), "utf8");
    } catch {}
    const zeile = (i) => text.slice(0, i).split("\n").length;
    const gesetz = [...text.matchAll(/_sprosse\(\s*"([a-z]+(?:\.[a-z]+)+)",\s*(\d+)/g)].map((m) => ({ l: m[1], n: Number(m[2]), zeile: zeile(m.index) }));
    const name = path.basename(datei);
    const front = (fronten || []).filter((f) => new RegExp(`(^|[^\\w-])${name.replace(/[.-]/g, "\\$&")}\\b`).test(String(f.wert || "")));
    return { gesetz, front };
}
// DER STAND DER KARTE ohne Netz: die Fronten und die Karte 2 am origin/punkte-maschine, wie der letzte fetch ihn sah, mit seinem Alter
function karteStand() {
    const ref = "origin/punkte-maschine";
    const t = Number(gitRuf("log", "-1", "--format=%ct", ref).stdout.trim()) || 0;
    const lies = (d) => {
        const g = gitRuf("show", `${ref}:${d}`);
        return g.status === 0 ? JSON.parse(g.stdout) : null;
    };
    return { ref, alterMin: t ? Math.round((Date.now() / 1000 - t) / 60) : null, fronten: lies("plan/fronten.json") || [], karte: lies("vision/meisterkarte-2.json"), lies };
}
// DER EINFLUSS EINES SCHNITTS (am AST, stammLib `glieder` · `gliedAn` · `rufe` — EINE Zuordnung für jede Linse): die Glieder (Methoden
// des Stamms) oder benannten Funktionen (die Kerne), deren Rumpf der Schnitt berührt — gegen HEAD, sonst gegen origin/welt — und ihre
// Leser im Stamm und in den Kernen mit Datei:Zeile und dem Glied, in dem sie rufen
const EINFLUSS_BUECHER = () => [...fs.readdirSync(path.join(root, "stamm")).filter((f) => f.endsWith(".js")).map((f) => "stamm/" + f), ...fs.readdirSync(root).filter((f) => /-core\.js$/.test(f))]; // prettier-ignore
function funktionenImSchnitt(datei) {
    let d = gitRuf("diff", "-U0", "HEAD", "--", datei).stdout;
    if (!d.trim()) d = gitRuf("diff", "-U0", "origin/welt", "--", datei).stdout;
    if (!d.trim()) return { namen: [], grund: "kein Schnitt gegen HEAD und origin/welt" };
    let t;
    try {
        t = fs.readFileSync(path.join(root, datei), "utf8");
        stammLib.ast(t);
    } catch (e) {
        return { namen: [], grund: `das Buch parst nicht: ${String(e.message).slice(0, 120)}` };
    }
    const ab = [0];
    for (let i = t.indexOf("\n"); i !== -1; i = t.indexOf("\n", i + 1)) ab.push(i + 1);
    const gl = stammLib.glieder(t);
    const namen = new Set();
    for (const m of d.matchAll(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/gm)) {
        const i = ab[Math.min(Math.max(0, Number(m[1]) - 1), ab.length - 1)];
        const g = stammLib.gliedAn(gl, i);
        if (g) {
            namen.add(g.name);
            continue;
        }
        // ein Kern ohne Klasse: die innerste benannte Funktion um die Stelle
        let innen = null;
        stammLib.wandere(stammLib.ast(t), (n) => {
            if (n.start > i || n.end <= i) return false;
            const name = n.type === "FunctionDeclaration" && n.id ? n.id.name : n.type === "VariableDeclarator" && n.id && n.id.type === "Identifier" && n.init && /Function/.test(n.init.type) ? n.id.name : null; // prettier-ignore
            if (name) innen = name;
            return true;
        });
        if (innen) namen.add(innen);
    }
    return { namen: [...namen], grund: namen.size ? "" : "der Schnitt liegt außerhalb benannter Funktionen" };
}
function leserVon(namen) {
    const je = new Map(namen.map((n) => [n, []]));
    for (const d of EINFLUSS_BUECHER()) {
        let t;
        try {
            t = fs.readFileSync(path.join(root, d), "utf8");
            // nur ein Buch, das einen der Namen trägt, geht durch den Baum (werk27: der Reflex parste je Tausch alle 94 Bücher, 21 MB,
            // und hielt den Faden des Rufers 3,9 s — der Ruf trägt seinen Namen im Text, die Antwort bleibt dieselbe)
            if (!namen.some((n) => t.includes(n))) continue;
            for (const r of stammLib.rufe(t)) if (je.has(r.name)) je.get(r.name).push(`${d}:${stammLib.zeileVon(t, r.start)}${r.glied ? " " + r.glied : ""}`);
        } catch {}
    }
    return je;
}
function einflussZeilen(dateien) {
    const aus = [];
    const K = karteStand();
    for (const d of dateien) {
        const fn = funktionenImSchnitt(d);
        const je = leserVon(fn.namen);
        const leser = fn.namen.map((n) => {
            const L = je.get(n);
            return `${n} ← ${L.length ? L.slice(0, REFLEX.leser).join(", ") + (L.length > REFLEX.leser ? ` (+${L.length - REFLEX.leser})` : "") : "kein Leser im Stamm und in den Kernen"}`;
        });
        const { gesetz, front } = leiternAmBuch(d, K.fronten);
        const leitern = [...gesetz.map((x) => `${x.l} S${x.n} (Gesetz-Zeile :${x.zeile})`), ...front.map((f) => `${f.l} S${f.front} (Wort der Front)`)];
        aus.push(`EINFLUSS ${d}: ${fn.namen.length ? `${fn.namen.length} Funktionen im Schnitt` : fn.grund}${leser.length ? "\n    " + leser.join("\n    ") : ""}`);
        aus.push(`  Leitern am Buch (Stand ${K.ref} vor ${K.alterMin ?? "?"} min): ${leitern.length ? [...new Set(leitern)].join(" · ") : "keine"}`);
    }
    return aus;
}
// DIE GEKIPPTEN SPROSSEN (rein): je Sprosse, deren Urteil zwischen zwei Ständen der Welt wechselte (`_sprossenStand`), EINE Zeile
function sprossenWechsel(vor, nach) {
    const v = new Map(vor || []);
    const aus = [];
    for (const [id, rot] of nach || []) {
        const alt = v.has(id) ? v.get(id) : undefined;
        if (alt === rot) continue;
        const w = (r) => (r === undefined ? "ohne Zeile" : /^STILL: /.test(r || "") ? r : r ? `ROT (${r})` : "GRÜN");
        aus.push(`SPROSSE ${id}: ${w(alt)} → ${w(rot)}`);
    }
    return aus;
}
// DIE MASSE DER SPROSSEN VORHER → NACHHER (rein, fluss 39): je Sprosse die Wörter, deren Wert sich bewegte (oder neu kam), EINE Zeile
// je Sprosse, höchstens MASSE_WECHSEL.sprossen Zeilen und je Zeile MASSE_WECHSEL.worte Wörter — der Zähler des Buchs in der Antwort
// des Tauschs, nie eine zweite Frage an die Tür. `leitern` (die Leitern, die die getauschten Dateien mit `_sprosse` nennen): nur ihre
// Sprossen; nennen sie keine (ein Kern rechnet, sein Buch misst), stehen alle bewegten
const MASSE_WECHSEL = Object.freeze({ sprossen: 8, worte: 4 });
function masseWechsel(vor, nach, leitern = null) {
    const nur = leitern && leitern.size ? (id) => leitern.has(String(id).replace(/ S\d+$/, "")) : () => true;
    const v = new Map((vor || []).map(([id, l]) => [id, new Map((l || []).map((m) => [m[0], m[1]]))]));
    const zahl = (x) => (typeof x === "number" ? Number(x.toPrecision(4)).toLocaleString("de-DE") : x == null ? "–" : String(x).slice(0, 24));
    const aus = [];
    for (const [id, l] of (nach || []).filter(([id]) => nur(id))) {
        const alt = v.get(id) || new Map();
        const je = (l || []).filter((m) => !alt.has(m[0]) || JSON.stringify(alt.get(m[0])) !== JSON.stringify(m[1]));
        if (!je.length) continue;
        aus.push(`MASS ${id}: ${je.slice(0, MASSE_WECHSEL.worte).map((m) => `${m[0]} ${alt.has(m[0]) ? zahl(alt.get(m[0])) : "neu"} → ${zahl(m[1])}${m[2] ? " " + m[2] : ""}`).join(" · ")}${je.length > MASSE_WECHSEL.worte ? ` (+${je.length - MASSE_WECHSEL.worte})` : ""}`); // prettier-ignore
    }
    return aus.length > MASSE_WECHSEL.sprossen ? [...aus.slice(0, MASSE_WECHSEL.sprossen), `MASS +${aus.length - MASSE_WECHSEL.sprossen} Sprossen mehr bewegt`] : aus; // prettier-ignore
}
// DAS ROT DES SCHUBS (rein; `/probe` mit `bleibt` UND der Rufer `schub` — EIN Urteil an beiden Enden): aus zwei Stimmen der Welt
// (vor ↔ nach dem Tausch, `seitenStimme`) das Rot, das MIT dem Kopf neu kam (`eigen`, hält) und das, was schon stand (`fremd`, beim
// Namen, hält nie). Ein neuer Bruch ohne Sprosse und ein neuer Wurf sind eigen. Eine Sprosse — ihr Kipp GRÜN → ROT oder ihre neue Zeile
// „SPROSSE … ROT:“ im Bruch-Buch — ist eigen, wenn der Diff des Kopfs ihre Leiter nennt (`leitern`), sonst nur, wenn sie MIT ihm neu
// rot wurde oder schlechter: stand sie vor dem Tausch schon ROT mit denselben Wörtern und keinem schlechteren Wert (`sprossenJe`:
// je Wort der schlechteste Wert ihrer Orte), ist sie fremd; reißt sie nur an Orten, die die Welt vor dem Tausch nicht kannte (der Ort
// des Spielers, nicht der Kopf), ist sie fremd; trug die Welt sie binnen FREMD_FENSTER_MS vor `seit` ROT (`rotGesehen`), ist sie
// fremd. Bis fluss 4 ging jede neue Bruch-Zeile ungeprüft ins Rot: „auge“ hielt sechsmal an mensch.nahrung.erdbau S3, das an 7 von 8
// Orten seit dem Akt 79 der Folge ROT stand (21:46, Meister-Welt)
const FREMD_FENSTER_MS = 600000; // so lange gilt ein Rot der lebenden Welt als stehend (die Folge liest sie je 15 s)
// DIE FASSUNG, DIE DIE WELT TRÄGT (rein bis auf `show`): der zuletzt getauschte Text der Datei, sonst ihr Text am Kopf des Ladens — der
// Stand, auf den eine Probe zurücktauscht (nie der Kopf, den die Folge zuletzt meldete: er trägt einen GRÜNEN Schub erst nach der Landung)
// (platz3, A128) `nie` — das VORHER einer Datei, die die Welt nie trug: wer es reicht (die Tür `/tausch` für den Stand vor dem Zug), bekommt
// es statt des Wurfs. Bis hier warf der Stand davor an jeder neuen Bühne eines Entwurfs, vor dem Urteil des kalten Wegs und auch mit
// `--kalt` (OMEN Akt 8375, 14.12.: „eine neue Datei lädt kalt“ — und kalt lud sie nicht). Quelle: Armstrong 2003, Erlang/OTP code loading — ein
// Modul ohne Fassung lädt als current, 0 alte Fassungen, kein Neustart des Knotens
function weltFassung(traegt, d, ladeKopf, show, ...nie) {
    if (traegt.has(d)) return traegt.get(d);
    const g = show(`${ladeKopf}:${d}`);
    if (g.status !== 0 && nie.length) return nie[0];
    if (g.status !== 0) throw new Error(`probe: ${d} trägt die Welt nicht (nicht am Kopf ihres Ladens ${String(ladeKopf).slice(0, 8)}) — eine neue Datei lädt kalt`); // prettier-ignore
    return g.stdout;
}

Object.assign(WERKBANK_NAMEN, { platzEnde, PLATZ_PULS_MS, PLATZ_PULS, platzPuls, STUDIO_TUEREN, studioHalterFallen, HALTER_FALLEN, wacheGastArgv, tuerDesGasts, tuerFremd, studioGastBaum, gastZugAbnahme, dortBefehl, wacheBefehlSelbsttest, folgeUebergabeTakt, FOLGE_NEU, folgeAndere, folgeHueter, folgeHueterLebt, folgeHerzFrist, folgeHerzUrteil, folgeHerz, eigenerCode, MACHER_LINIE, LEITER_WORT, macherDerLinie, frontBereich, frontenLesen, REFLEX, GL, reflexZeiten, reflexPlan, BEFEHL_JS, befehlArgv, reflexStart, reflexEnde, gliedName, leiternAmBuch, karteStand, EINFLUSS_BUECHER, funktionenImSchnitt, leserVon, einflussZeilen, sprossenWechsel, MASSE_WECHSEL, masseWechsel, FREMD_FENSTER_MS, weltFassung }); // prettier-ignore
module.exports = { binden: () => { ({ Absage, FOLGE_OHNE_WELT, GIT_OHNE_HOLEN, HALTER_LIB, PORT, STUDIO_GAST, WERKBANK, WL, argv, fs, gitKennung, gitRuf, gitText, jsonAb, jsonLesen, mappeSeiteFern, nebenRuf, path, root, rufNeben, rufe, stammLib, studioAbloesen, studioAkt, tuerUebergeben, wacheBefehlArgv, wacheKindEnv, studioCodeDatei, werkbankRuf, zeugenBuchen } = WERKBANK_NAMEN); } }; // prettier-ignore
