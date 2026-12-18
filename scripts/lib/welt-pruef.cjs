// DER PRÜFSTEIN DES ERGÄNZERS — für JEDE Seite mit Welt-Block, in node, ohne Browser (aus Vulkan B gewonnen, 15.12.).
//   node scripts/lib/welt-pruef.cjs <seite.html> [<sicherung.html>]
// (6) DAS PAAR (platz3 A196): GRÜN nur, wenn neben der Seite `paar/<sha>.jpg` liegt — sha wie das Skelett-Studio (entwurfKernHash des
// Kern-Blocks + "+" + des Welt-Blocks) —, gelegt vom Griff Paar (`studio huelle.skelett reihe --query 'g=<ordner>&paar=1'`) aus dem
// Vertrag EINSTELLUNG = { p, auge, ziel, fov, sonne } (samen-core entwurfEinstellung: Kern-Block, sonst WELT.EINSTELLUNG)
// Prüft, was der Koordinator an B von Hand prüfte: (1) EIN Kern je Seite (keine zweite Fassung im Welt-Block), Rest der Seite gleich · (2) der Vertrag
// (GROESSEN, ACHSEN alle zehn, bindung vollständig, VORKOMMEN, lehren) · (3) jede Größe ALLEIN durch die Bindung: was bewegt sie ·
// (4) die Lehren an der Vorgabe · (5) FEST: derselbe Satz gibt in jeder Ruf-Folge dasselbe, auch nach geleertem Gedächtnis.
// Endet mit Exit 1 und der Zeile ROT, wenn eines davon bricht. Die Sätze der WELT (alle Einträge des Buchs von VORKOMMEN) fährt
// der Nerv des Entwurfs selbst (Vorbild: artifacts/entwurf/vulkanausbruch-b/_ergaenzer/nerv.cjs).
const fs = require("fs"), crypto = require("crypto");
const [seite, sicherung] = process.argv.slice(2);
if (!seite) { console.log("Aufruf: node welt-pruef.cjs <seite.html> [<sicherung.html>]"); process.exit(2); }
const ACHSEN = ["Art", "Saat", "Ort", "Kultur", "Standort", "Epoche", "Alter", "Jahreszeit", "Tageszeit", "Nähe"];
const rot = [];
const S = fs.readFileSync(seite, "utf8");
const schnitt = (s, a, e) => { const i = s.indexOf(a), j = s.indexOf(e, i); return i < 0 || j < 0 ? null : s.slice(i, j + e.length); };
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex").slice(0, 16);
const kern = schnitt(S, "// KERN-ANFANG", "// KERN-ENDE"), welt = schnitt(S, "// WELT-ANFANG", "// WELT-ENDE");
if (!kern) { console.log("ROT: kein Kern-Block in der Seite"); process.exit(1); }
if (!welt) { console.log(`Kern-Block ${kern.length} Zeichen · sha ${sha(kern)} · KEIN Welt-Block — die Seite ist noch nicht ergänzt`); process.exit(sicherung ? 1 : 0); }
if (S.indexOf("// WELT-ANFANG") - (S.indexOf("// KERN-ENDE") + "// KERN-ENDE".length) > 4) rot.push("der Welt-Block steht nicht direkt nach // KERN-ENDE");
if (sicherung) {
    const A = fs.readFileSync(sicherung, "utf8"), kA = schnitt(A, "// KERN-ANFANG", "// KERN-ENDE");
    const ohne = S.replace(welt, ""), norm = (s) => s.replace(/\s+/g, " ");
    // die Sicherung eines zweiten Laufs trägt selbst schon einen Welt-Block: verglichen wird der Rest beider Seiten
    const weltA = schnitt(A, "// WELT-ANFANG", "// WELT-ENDE"), ohneA = weltA ? A.replace(weltA, "") : A;
    // EIN KERN JE SEITE (ergaenzer.md 16.12. 18:34): der Ergänzer heilt das Gesetz AN SEINER STELLE im Kern-Block — die Sicherung
    // nennt die geänderten Zeilen, rot ist nur eine Änderung außerhalb von Kern- und Welt-Block
    const zk = kern.split("\n"), zA = kA.split("\n"), anders = zk.filter((z, i) => z !== zA[i]).length + Math.max(0, zA.length - zk.length);
    console.log(`Kern-Block ${kA.length} -> ${kern.length} Zeichen · sha ${sha(kA)} -> ${sha(kern)} · ${kA === kern ? "BYTE-GLEICH" : anders + " Zeilen an ihrer Stelle geheilt"} · Rest der Seite ${norm(ohne.replace(kern, "")) === norm(ohneA.replace(kA, "")) ? "gleich" : "WEICHT AB"}`); // prettier-ignore
    if (norm(ohne.replace(kern, "")) !== norm(ohneA.replace(kA, ""))) rot.push("die Seite ist außerhalb von Kern- und Welt-Block geändert");
} else console.log(`Kern-Block ${kern.length} Zeichen · sha ${sha(kern)} (ohne Sicherung kein Vergleich)`);
const lade = () => new Function(kern + "\n" + welt + "\n; return { KERN, WELT, EINSTELLUNG: typeof EINSTELLUNG === 'undefined' ? undefined : EINSTELLUNG };")(); // prettier-ignore
let M; try { M = lade(); } catch (e) { console.log("ROT: der Block lädt in node nicht — " + String(e.message).slice(0, 160)); process.exit(1); }
const W = M.WELT, K = M.KERN; // EIN Kern je Seite: der Kern-Block, nie eine Fassung im Welt-Block
console.log(`Welt-Block ${welt.length} Zeichen, ${welt.split("\n").length} Zeilen · trägt ${Object.keys(W).join(", ")}${W.UEBERSCHRIEBEN ? " · überschrieben " + W.UEBERSCHRIEBEN.length : ""}`);
for (const k of ["GROESSEN", "ACHSEN", "bindung", "VORKOMMEN", "lehren"]) if (!(k in W)) rot.push("WELT." + k + " fehlt");
if (rot.length) { console.log("ROT: " + rot.join(" · ")); process.exit(1); }
// EIN KERN JE SEITE (ergaenzer.md 16.12. 18:34, ersetzt WELT.KERN + UEBERSCHRIEBEN): der Welt-Block trägt KEINE zweite Fassung von
// build · zeichne · derive · feld · bewege — am Moos gab sie eine steile grobe Kuppe statt des Polsters, vier Läufe lang nachgebessert
const GESETZ = ["build", "zeichne", "derive", "feld", "bewege"];
const zweite = [
    ...["KERN", "KERN_WELT", "UEBERSCHRIEBEN"].filter((k) => k in W).map((k) => "WELT." + k),
    ...GESETZ.filter((k) => typeof W[k] === "function").map((k) => "WELT." + k),
    ...[...welt.matchAll(new RegExp(`\\bfunction\\s+(${GESETZ.join("|")})\\s*\\(|\\b(KERN_WELT)\\b`, "g"))].map((m) => "Welt-Block definiert " + (m[1] || m[2])), // prettier-ignore
];
if (zweite.length) rot.push("zweite Fassung des Kerns im Welt-Block (EIN Kern je Seite, heilen an seiner Stelle im Kern-Block): " + [...new Set(zweite)].join(", ")); // prettier-ignore
const ART = ["gegenstand", "gelaendeform", "linie", "flaeche", "himmel", "ereignis"];
// VORKOMMEN ist EIN Vorkommen oder eine Liste (Vertrag ergaenzer.md: ein Vulkan ist Geländeform UND Ereignis)
const VK = [].concat(W.VORKOMMEN);
for (const v of VK) {
    if (!ART.includes(v.art)) rot.push("VORKOMMEN.art ist keine der sechs: " + v.art);
    if (!v.buch && !v.funktion) rot.push("VORKOMMEN ohne buch und ohne funktion: " + v.art);
}
const w0 = {}; for (const g of W.GROESSEN) w0[g.name] = g.wert;
const p0 = W.bindung(w0);
const fehlt = (M.KERN.PARAMETER || []).filter((q) => !(q.name in p0)).map((q) => q.name);
if (fehlt.length) rot.push("bindung lässt Ursachen des Kerns aus: " + fehlt.join(", "));
const zahlen = (o, pre = "", out = {}) => { for (const [k, v] of Object.entries(o || {})) { if (k.startsWith("_")) continue; if (typeof v === "number" && Number.isFinite(v)) out[pre + k] = v; } return out; };
const form = (p) => { const z = zahlen(K.derive(p)); if (typeof K.feld === "function") { const d = K.derive(p), L = +d.L || +d.R || 100, o = new Float32Array(8); let i = 0; for (const f of [0, 0.02, 0.1, 0.3, 0.6, 1]) { try { K.feld(p, f * L, 0.37 * f * L, o); for (let c = 0; c < 4; c++) z["feld" + i + "." + c] = +o[c]; } catch (e) { z["feld" + i + ".wirft"] = 1; } i++; } } return z; };
const stufen = (g) => (g.werte ? g.werte : [0, 0.25, 0.5, 0.75, 1].map((u) => g.min + u * (g.max - g.min)));
const f0 = form(p0), jeAchse = {};
for (const g of W.GROESSEN) {
    if (!ACHSEN.includes(g.achse)) rot.push("Größe " + g.name + " an keiner der zehn Achsen: " + g.achse);
    if (!g.buch && !g.fund) rot.push("Größe " + g.name + " ohne buch und ohne fund");
    if (!g.quelle) rot.push("Größe " + g.name + " ohne Quelle");
    const bewegt = new Set(); let wurf = null;
    for (const s of stufen(g)) { try { const f = form(W.bindung({ ...w0, [g.name]: s })); for (const k of Object.keys(f)) if (!(k in f0) || Math.abs(f[k] - f0[k]) > 1e-9 * Math.max(1, Math.abs(f0[k]))) bewegt.add(k); } catch (e) { wurf = String(e.message).slice(0, 90); } }
    if (wurf) rot.push("Größe " + g.name + " wirft über ihren Bereich: " + wurf);
    (jeAchse[g.achse] = jeAchse[g.achse] || []).push({ name: g.name, n: bewegt.size, fund: !g.buch });
    console.log(`  ${g.name.padEnd(16)} ${String(g.achse).padEnd(10)} ${(g.buch ? "Buch " + g.buch : "FUND " + g.fund).slice(0, 78).padEnd(80)} bewegt ${String(bewegt.size).padStart(3)} Größen von derive${typeof K.feld === "function" ? " + feld" : ""}`);
}
let traegt = 0, giltNicht = 0, offen = 0;
for (const a of ACHSEN) {
    const z = W.ACHSEN[a], g = jeAchse[a] || [], n = g.reduce((s, x) => s + x.n, 0);
    let stand;
    if (!z) { stand = "FEHLT"; rot.push("Achse " + a + " ohne Antwort"); }
    else if (!z.gilt) { stand = "gilt nicht — " + (z.grund || "OHNE GRUND"); giltNicht++; if (!z.grund) rot.push("Achse " + a + " gilt nicht ohne Grund"); }
    else if (n > 0) { stand = "TRÄGT  " + g.filter((x) => x.n).map((x) => x.name).join(", "); traegt++; }
    else { stand = "OFFEN  gilt, aber keine ihrer Größen bewegt derive/feld (bewegt sie nur build, zeigt das der Nerv des Entwurfs)"; offen++; }
    console.log(`  ${a.padEnd(11)} ${stand}`.slice(0, 230));
}
console.log(`Matrix: trägt ${traegt} · gilt nicht ${giltNicht} · offen ${offen} von 10 · Größen ${W.GROESSEN.length}, davon als Fund (Ersatz aus der Saat) ${W.GROESSEN.filter((g) => !g.buch).length}`);
const ok = (l) => ("wahr" in l ? l.wahr : l.ok);
const L = W.lehren(w0), LK = typeof K.lehren === "function" ? K.lehren(p0) : [];
const falsch = [...L.filter((l) => !ok(l)).map((l) => l.name), ...LK.filter((l) => !ok(l)).map((l) => "Kern: " + l.name)];
console.log(`Lehren an der Vorgabe: Bindung ${L.filter(ok).length} von ${L.length} wahr · Kern ${LK.filter(ok).length} von ${LK.length} wahr` + falsch.map((n) => " · FALSCH " + n).join(""));
if (falsch.length) rot.push(falsch.length + " Lehre(n) falsch an der Vorgabe");
// FEST: 120 Sätze über die Bereiche (deterministisch gestreut), vorwärts · rückwärts · dieselbe Instanz zweimal
const saetze = []; for (let i = 0; i < 120; i++) { const w = {}; W.GROESSEN.forEach((g, j) => { const u = ((i * 0.6180339887 + j * 0.3819660113) % 1 + 1) % 1; w[g.name] = g.werte ? g.werte[(i + j) % g.werte.length] : g.min + u * (g.max - g.min); }); saetze.push(w); }
const lauf = (X, folge) => { const KK = X.KERN, r = []; for (const i of folge) { let s; try { const p = X.WELT.bindung(saetze[i]), z = zahlen(KK.derive(p)); s = Object.keys(z).sort().map((k) => k + "=" + z[k]).join(","); } catch (e) { s = "WIRFT " + e.message; } r[i] = s; } return r; };
const vor = saetze.map((_, i) => i), rueck = vor.slice().reverse();
const A = lauf(lade(), vor), B = lauf(lade(), rueck), X = lade(), C1 = lauf(X, vor), C2 = lauf(X, rueck);
const un = (a, b) => a.filter((x, i) => x !== b[i]).length, wirft = A.filter((x) => String(x).startsWith("WIRFT")).length;
console.log(`FEST: 120 Sätze · vorwärts ↔ rückwärts ungleich ${un(A, B)} · dieselbe Instanz zweimal ungleich ${un(C1, C2)} · frisch ↔ gebraucht ungleich ${un(A, C2)} · wirft ${wirft}`);
if (un(A, B) + un(C1, C2) + un(A, C2)) rot.push("die Bindung ist nicht fest (Ergebnis hängt an der Ruf-Folge)");
if (wirft) rot.push(wirft + " von 120 Sätzen werfen");
const t = Date.now(); for (let i = 0; i < 120; i++) K.derive(W.bindung(saetze[i])); console.log(`Kosten: bindung + derive ${((Date.now() - t) / 120 * 1000).toFixed(0)} µs je Satz`);
// DAS BUDGET DER NÄHE-STUFEN (Vertrag in ergaenzer.md, 16.12.): erster brauchbarer Bau = build bei Nähe 400 m (die Welt fragt zuerst die
// Fern-Stufe, wo der Spieler auch steht) ≤ 1 s, fein = build bei 25 m ≤ 10 s, beide im Werker der Welt (samen-core entwurfWerkerQuelle
// aus dem eigenen Baum, BAUM=<baum> nimmt dessen samen-core) · Grenzen 1 s / 10 s: Miller 1968, Nielsen 1993 (Gedanke ungebrochen / Aufmerksamkeit)
// · Welt-Stufe ≤ 1,4 Mio Dreiecke. Über dem Budget ROT mit der teuersten Funktion der Seite (Abtastung des Profilers, Eigenzeit).
const BUDGET = { erster: { naehe: 400, ms: 1000 }, fein: { naehe: 25, ms: 10000 }, dreiecke: 1.4e6 };
async function budget() {
    const path = require("path"), inspector = require("inspector");
    const woher = path.resolve(process.env.BAUM || path.join(__dirname, "..", ".."));
    require(path.join(woher, "samen-core.js")); // der Samen-Kern DIESES Baums (BAUM=<baum> nimmt dessen)
    const SC = globalThis.__samenCore;
    if (!SC || typeof SC.entwurfWerkerQuelle !== "function") return rot.push("der Werker der Welt fehlt in samen-core von " + woher);
    // DAS PAAR: der Vertrag der Einstellung und das Bildpaar in der Pose des Entwurfs für GENAU diese Seite (sha wie das Skelett-Studio)
    if (typeof SC.entwurfEinstellung !== "function") rot.push("samen-core von " + woher + " trägt kein entwurfEinstellung — das Paar ist ungeprüft");
    else {
        const E = SC.entwurfEinstellung(M);
        const paarSha = (await SC.entwurfKernHash(SC.entwurfKernBlock(S))) + "+" + (await SC.entwurfKernHash(SC.entwurfWeltBlock(S)));
        const datei = path.join(path.dirname(path.resolve(seite)), "paar", paarSha + ".jpg"), g = path.basename(path.dirname(path.resolve(seite))); // prettier-ignore
        if (E.fehlt && E.fehlt.length) rot.push("kein Vertrag der Einstellung: " + E.fehlt.join(" · "));
        else if (!fs.existsSync(datei)) rot.push(`kein Bildpaar für sha ${paarSha} — legen: node scripts/werkbank.cjs studio huelle.skelett reihe --query 'g=${g}&paar=1', dann das Bild nach ${path.relative(process.cwd(), datei)}`); // prettier-ignore
        console.log(`Paar: Einstellung aus ${E.quelle || "—"}${E.abstand ? " · Abstand " + E.abstand.toFixed(3) + " m · fov " + E.e.fov + "°" : ""} · sha ${paarSha} · ${fs.existsSync(datei) ? "Bildpaar liegt" : "KEIN Bildpaar"}`); // prettier-ignore
    }
    // DAS BUDGET EINES BELAGS (samen-core belagBudgetRiss, derselbe Nerv wie der Rufer der Welt): ein Belag ohne budgetBei baut in der
    // Welt mit dem eigenen Budget der Seite statt dem Anteil am Schirm (moos-b 18.12.: 0,26 der Blätter) — die Aufnahme hält es HIER
    if (VK.some((v) => v.art === "flaeche") && typeof SC.flaecheForm === "function" && SC.flaecheForm(K, W, p0).art === "belag") {
        const riss = typeof SC.belagBudgetRiss === "function" ? SC.belagBudgetRiss(W) : "samen-core von " + woher + " trägt kein belagBudgetRiss"; // prettier-ignore
        if (riss) rot.push("Fläche ohne budgetBei: " + riss);
    }
    const block = SC.entwurfKernBlock(S) + "\n" + SC.entwurfWeltBlock(S);
    const quelle = SC.entwurfWerkerQuelle(block, SC.entwurfBlockNamen(block));
    let antwort = null;
    const self = { postMessage: (m) => (antwort = m) };
    // im eigenen Reich wie ein Werker des Browsers — NIE vm.runInNewContext: dessen Hülle der Globalen kostet hier das 20- bis 30-Fache
    // (Felswand 25 m: 3,9 s im Reich gegen 74–120 s in der Hülle, platz7 16.12.)
    new Function("self", quelle + "\n//# sourceURL=werker-der-seite.js")(self);
    const sitzung = new inspector.Session();
    sitzung.connect();
    const post = (m, p) => new Promise((ja, nein) => sitzung.post(m, p || {}, (e, r) => (e ? nein(e) : ja(r))));
    await post("Profiler.enable");
    await post("Profiler.setSamplingInterval", { interval: 500 });
    const masse = (bau) => {
        let tri = 0, teile = 0, inst = 0; // prettier-ignore
        // ein Gitter = ein Durchgang (index/idx/indices/indizes); `matrizen` (16 Floats je Stück) oder `inst…` daneben vervielfacht es
        const geh = (o, t, mal) => {
            if (!o || typeof o !== "object" || ArrayBuffer.isView(o) || t > 7) return;
            const mz = o.matrizen, iv = Object.keys(o).find((k) => /^inst/i.test(k) && ArrayBuffer.isView(o[k]));
            if (ArrayBuffer.isView(mz)) (mal = mz.length / 16), (inst += mal);
            else if (iv) (mal = o[iv].length), (inst += mal);
            const ix = o.index || o.idx || o.indices || o.indizes;
            if (ArrayBuffer.isView(ix) && ix.length && mal) (tri += (ix.length / 3) * mal), teile++;
            for (const k of Object.keys(o)) { const v = o[k]; if (v && typeof v === "object" && !ArrayBuffer.isView(v)) geh(v, t + 1, mal); } // prettier-ignore
        };
        geh(bau, 0, 1);
        const z = (bau && bau.zahl) || {}, sagt = +(bau && bau.dreiecke) || +z.dreiecke || 0;
        return { tri: Math.round(Math.max(tri, sagt)), sagt, teile, inst: Math.round(inst), instArt: "Instanzen" };
    };
    const teuerste = (profil) => {
        const je = new Map(), dt = new Map();
        profil.samples.forEach((id, i) => dt.set(id, (dt.get(id) || 0) + (profil.timeDeltas[i] || 0)));
        let summe = 0;
        for (const n of profil.nodes) {
            const f = n.callFrame, us = dt.get(n.id) || 0;
            if (f.url !== "werker-der-seite.js" || !us) continue;
            const name = f.functionName || "(anonym Z." + (f.lineNumber + 1) + ")";
            je.set(name, (je.get(name) || 0) + us), (summe += us);
        }
        const [name, us] = [...je].sort((a, b) => b[1] - a[1])[0] || ["—", 0];
        const m = name.match(/^[\w$]+$/) ? S.split("\n").findIndex((z) => new RegExp("function\\s+" + name.replace(/\$/g, "\\$") + "\\s*\\(|\\b" + name.replace(/\$/g, "\\$") + "\\s*[:=]\\s*(function|\\()").test(z)) : -1; // prettier-ignore
        return `${name}${m >= 0 ? " (Seite Z. " + (m + 1) + ")" : ""} ${summe ? Math.round((us / summe) * 100) : 0} % der Eigenzeit`;
    };
    const stufe = async (st, nurWerk = true) => {
        // das EINE Auge des Werkers (samen-core entwurfRuf, A238); die Nähe der Stufe geht als auge.naehe an die Altform
        const auge = { cx: 0, cy: 1.6, cz: st.naehe, dir: [0, 0, -1], fov: 75, px: 1080, aspekt: 16 / 9, frei: true, naehe: st.naehe };
        await post("Profiler.start");
        const t0 = performance.now();
        antwort = null;
        self.onmessage({ data: { id: 1, w: w0, auge, lage: null, nurWerk } });
        const ms = performance.now() - t0, { profile } = await post("Profiler.stop");
        if (!antwort || antwort.fehler) return { ms, fehler: String((antwort && antwort.fehler) || "keine Antwort").split("\n")[0].slice(0, 120) }; // prettier-ignore
        const grund = typeof SC.belagGrundDreiecke === "function" ? SC.belagGrundDreiecke(antwort.bau) : null;
        return { ms, ...masse(antwort.bau), grund, teuer: teuerste(profile) };
    };
    const zeile = (wort, st, r) => console.log(`  ${wort.padEnd(7)} Nähe ${String(st.naehe).padStart(3)} m · ${(r.ms / 1000).toFixed(2)} s (Budget ${st.ms / 1000} s) · ${r.fehler ? "WIRFT " + r.fehler : `${r.tri.toLocaleString("de")} Dreiecke${r.sagt && Math.abs(r.sagt - r.tri) > 1 ? " (Seite sagt " + r.sagt.toLocaleString("de") + ")" : ""} · ${r.teile} Durchgänge · ${r.instArt} ${r.inst.toLocaleString("de")}`} · teuerste ${r.teuer || "—"}`); // prettier-ignore
    console.log(`Budget der Nähe-Stufen (Werker aus ${woher}, Art ${VK.map((v) => v.art).join(" + ")}):`);
    const e = await stufe(BUDGET.erster);
    zeile("erster", BUDGET.erster, e);
    let f = null;
    if (e.fehler) rot.push("build wirft bei Nähe " + BUDGET.erster.naehe + " m: " + e.fehler);
    else if (e.ms > BUDGET.fein.ms) console.log(`  fein    nicht gefahren: schon der erste Bau braucht ${(e.ms / 1000).toFixed(1)} s > ${BUDGET.fein.ms / 1000} s`);
    else (f = await stufe(BUDGET.fein)), zeile("fein", BUDGET.fein, f);
    // NURWERK (S12, Vertrag freier-entwurf.md Z. 25 `build(p, auge, nurWerk, lage)`): die Welt ruft jede Seite mit nurWerk — dann zeichnet
    // sie nur ihr Werk, nie ihren eigenen Grund (der Grund ist die Welt). Gibt build mit nurWerk nicht weniger als ohne, liest die Seite
    // das EINE Mittel des Vertrags nicht, und die Welt erbte ihre Bühne als Platte (moos-b 18.12.: 37 023 Grund-Dreiecke bei Nähe 0,5)
    if (!e.fehler) {
        const o = await stufe(BUDGET.erster, false);
        console.log(`  nurWerk Nähe ${String(BUDGET.erster.naehe).padStart(3)} m · ${o.fehler ? "ohne nurWerk WIRFT " + o.fehler : `mit ${e.tri.toLocaleString("de")} · ohne ${o.tri.toLocaleString("de")} Dreiecke`}${e.grund != null ? " · Grund-Dreiecke bei nurWerk " + e.grund.toLocaleString("de") : ""}`); // prettier-ignore
        if (!o.fehler && o.tri > 0 && e.tri >= o.tri) rot.push(`nurWerk ungelesen: build gibt mit nurWerk ${e.tri.toLocaleString("de")} Dreiecke, ohne ${o.tri.toLocaleString("de")} — die Seite liest das Mittel des Vertrags nicht (freier-entwurf.md Z. 25)`); // prettier-ignore
        if (e.grund) rot.push(`die Seite zeichnet bei nurWerk Grund: ${e.grund.toLocaleString("de")} Dreiecke unter ihrem Grund`);
    }
    if (!e.fehler && e.ms > BUDGET.erster.ms) rot.push(`erster Bau ${(e.ms / 1000).toFixed(2)} s > ${BUDGET.erster.ms / 1000} s — teuerste ${e.teuer}`);
    if (f && f.fehler) rot.push("build wirft bei Nähe " + BUDGET.fein.naehe + " m: " + f.fehler);
    if (f && !f.fehler && f.ms > BUDGET.fein.ms) rot.push(`feiner Bau ${(f.ms / 1000).toFixed(1)} s > ${BUDGET.fein.ms / 1000} s — teuerste ${f.teuer}`);
    if (!f && !e.fehler && e.ms > BUDGET.fein.ms) rot.push(`feiner Bau ungemessen, schon der erste ${(e.ms / 1000).toFixed(1)} s > ${BUDGET.fein.ms / 1000} s`);
    const tMax = Math.max(e.tri || 0, (f && f.tri) || 0);
    if (tMax > BUDGET.dreiecke) rot.push(`Welt-Stufe ${tMax.toLocaleString("de")} Dreiecke > 1,4 Mio`);
    sitzung.disconnect();
}
budget().then(() => {
    console.log(rot.length ? "ROT (" + rot.length + "): " + rot.join(" · ") : "GRÜN: Vertrag, Kern-Block, Matrix an der Vorgabe, FEST, das Budget der Nähe-Stufen und das Bildpaar halten — die Sätze der Welt fährt der Nerv des Entwurfs");
    process.exit(rot.length ? 1 : 0);
}, (err) => { console.log("ROT: der Budget-Lauf bricht — " + String(err && err.stack || err).split("\n").slice(0, 2).join(" | ")); process.exit(1); }); // prettier-ignore
