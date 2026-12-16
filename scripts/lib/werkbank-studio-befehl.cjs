"use strict";
// werkbank-studio-befehl.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): studioBefehl · kopfBefehl · studioFern · studioAenderung · praegeBefehl · studioAbloesen
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
let { AU, Absage, FAHRT_LIB, KOPF_NACH, PORT, RB_LIB, STUDIO_GLIED_MS, STUDIO_REITER, STUDIO_STUMM_MS, STUDIO_TUER, STUDIO_TUEREN, WERKBANK, WL, ablage, argv, ausDatei, autorName, bildPoseLesen, fernHost, horizontKanteKm, fleckZeile, fs, gitRuf, gitText, hat, jsonLesen, jsonSchreiben, opt, ordnerFuer, path, raumZugBuchen, raumZugNerv, root, rufe, rufGlied, sleep, stammLib, studioBildArt, studioCode, studioDrei, studioFelder, studioMeister, studioPoseZeile, studioSeite, studioSichten, studioWeltAkt, wacheBefehl, werkbankRuf, worteKopf, wundenKopf, zeitAblage } = WERKBANK_NAMEN; // prettier-ignore

// DER WEG EINES ZUGS (rein): „getauscht in n ms“ mit den Namensräumen, oder „lud die Seite in n ms“ mit JEDER kalten Datei und ihrem
// Grund (huelle `tausch`) — die fehlende Fähigkeit steht beim Namen in der Zeile, nie ein stilles Laden
function studioWegZeile(o) {
    const d = (o.getauscht || []).join(", ") || "nichts";
    if (o.weg === "steht") return "die Seite stand (kein Buch geändert) — neu geschossen, nicht geladen";
    if (o.weg === "brach") return `der Tausch brach (${d}) — die Seite steht mit dem alten Buch, nicht geladen`;
    if (o.weg === "stoff") return `getauscht in ${o.tauschMs} ms: ${d} — aber ein Stoff warf im Bild (FEHLER STOFF): die Bühne hält das letzte gute Bild, der nächste Zug baut jeden Stoff neu`; // prettier-ignore
    if (o.weg === "tausch") return `getauscht in ${o.tauschMs} ms${o.gewollt ? ` (${(o.getauscht || []).length} von ${o.gewollt})` : ""}: ${d}${o.tauschNs && o.tauschNs.length ? ` (${o.tauschNs.join(", ")} neu, die Seite stand)` : ""}${o.stehtMs != null ? ` · die Bühne zeichnete nach ${o.stehtMs} ms` : ""}`; // prettier-ignore
    const k = (o.kalt || []).map((x) => (x.datei === "-" ? x.grund : `${x.datei}: ${x.grund}`)).join(" · ");
    return `lud die Seite${o.ladeMs != null ? ` in ${o.ladeMs} ms` : ""}${o.getauscht && o.getauscht.length ? ` (geändert ${d})` : ""} — KALT ${k || "ohne Grund"}`; // prettier-ignore
}
// (platz7 A129) DAS MOTIV AM EIGENEN GERÄT: bis hier legte nur `studioFern` die Wahl des Halters neben das Bild (A133) — ein Halter am
// Gerät des Rufers ließ die Mappe ohne Motiv, `lande` hielt an „kein Streifen mit Wahl“, obwohl die Fußzeile die Wahl trug
function studioMotivAblegen(zug, text) {
    if (!(zug && zug.bild && fs.existsSync(zug.bild))) return;
    // (platz7 A150) neben dem benannten Bild UND neben dem Zeiger `studio-<tür>.jpg` (die Mappe liest den Zeiger, mappe.cjs motivDesLaufs)
    const zeiger = path.join(path.dirname(zug.bild), path.basename(zug.bild).replace(/^(studio-\d+)-.+-\d+\.jpg$/i, "$1.jpg"));
    for (const b of new Set([zug.bild, zeiger])) fs.writeFileSync(b.replace(/\.jpg$/i, ".motiv.json"), JSON.stringify(require("./mappe.cjs").motivDesStreifens(text))); // prettier-ignore
}
// (platz7 A150) das nächste Wort einer Liste zu einem verschriebenen (Damerau 1964: 80 % der Tippfehler sind EIN Einfügen,
// Löschen, Tauschen oder Vertauschen zweier Nachbarn — der Abstand zählt jedes als 1; rein, O(n·m) je Wort)
function studioNaechstes(wort, liste) {
    const ab = (a, b) => {
        const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i ? (j ? 0 : i) : j)));
        for (let i = 1; i <= a.length; i++)
            for (let j = 1; j <= b.length; j++) {
                d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
                if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
            }
        return d[a.length][b.length];
    };
    return liste.reduce((best, k) => (ab(wort, k) < ab(wort, best) ? k : best), liste[0]);
}
// (platz7 A150) der Wert von `--nach` als JSON in einer Zeile, ≤ 2 000 Zeichen (rein) — undefined heißt so, nie leer
function studioNachText(v) {
    const t = v === undefined ? "undefined (der Ausdruck gab nichts zurück — `return …` vergessen?)" : JSON.stringify(v);
    return t.length > 2000 ? t.slice(0, 2000) + ` … (${t.length} Zeichen)` : t;
}
// DIE ZEILEN EINES ZUGS (rein, `sieh` · `reihe` · `tausch`): Kopf · LAST · MASS · NACH · BEFUND · Welt · BILD (die letzte Zeile)
function studioZugZeilen(o) {
    if (!o) return ["STUDIO: noch kein Zug — erst `studio <name> reihe …`"];
    return [
        `STUDIO ${o.studio} · Zug ${o.nr} (${o.grund}${o.vorherZug ? `, Vorher = Zug ${o.vorherZug}` : ""}) · Speichern → Bild ${o.speichernBisBildS} s${o.schritte ? ` (${Object.entries(o.schritte).map(([k, v]) => `${k} ${(v / 1000).toFixed(1)}`).join(" · ")})` : ""} · ${studioWegZeile(o)} · Baum ${o.baum}${o.schmutzig && o.schmutzig.length ? " + " + o.schmutzig.join(", ") : ""}`, // prettier-ignore
        ...(o.gleich && o.gleich.zeile ? ["  " + o.gleich.zeile] : []),
        ...(o.weltWarten ? [`  WELT LUD: der Zug wartete ${o.weltWarten.s} s, bis die Welt stand${o.weltWarten.grund ? ` — ${o.weltWarten.grund}` : ""}`] : []), // prettier-ignore
        ...(o.lastZeile ? ["  " + o.lastZeile] : []),
        ...(o.massZeile ? ["  " + o.massZeile] : []),
        ...(o.entwurf ? ["  " + o.entwurf] : []),
        ...(o.gestalt && o.gestalt.zeile ? ["  " + o.gestalt.zeile + (o.gestalt.same != null ? ` · Same ${o.gestalt.vorher} → ${o.gestalt.same}` : "")] : []), // prettier-ignore
        ...(o.referenz || []).map((r) => `  ${RB_LIB().zeile(r)} · ${r.ms} ms · Werk: ${r.werkVon}`),
        ...(o.fremdImRahmen ? [`  NUR DAS WERK in der Sicht des Entwurfs (C8): Fremd-Gestalten im Rahmen ${o.fremdImRahmen.vorher} → ${o.fremdImRahmen.nachher} (${o.fremdImRahmen.aus} außer Werk und Grund aus${o.fremdImRahmen.werk ? "" : ", KEIN Werk gefunden"})`] : []), // prettier-ignore
        ...(o.korn || []).map((k) => `  KORN ${k.reihe} · ${k.zelle} · ${k.feld}: ${k.dE00 == null ? "" : `ΔE00 zur Ref ${k.dE00} (L* ${k.ton[0].toFixed(1)}) · `}${k.e20 == null ? "" : `E20 ${k.e20} %${k.zuRef == null ? "" : ` = ${k.zuRef} % der Referenz`} · `}${k.anteil} % ${k.hell ? "hell" : "dunkel"} · ΔE ${k.dE} · ΔL* ${k.dL} · σC* ${k.sdC} · Streckung ${k.streckung} · rund ${k.rund} · n ${k.n}`),
        ...(o.strom || []).slice(0, 4).map((z) => `  STROM ${z}`),
        ...(o.fahrt ? [`  ${o.fahrt.zeile}`, ...Object.entries(o.fahrt.dZahl || {}).map(([k, d]) => `    Δ${k} je Übergang ${d.map((x) => (x == null ? "—" : x)).join(" · ")}`), `    STREIFEN ${o.fahrt.bild || "keiner"}`] : []), // prettier-ignore
        ...(o.halb && o.halb.length ? [`  NERV zug-halb: ${o.getauscht.length} von ${o.gewollt} Büchern getauscht — fehlt ${o.halb.map((h) => h.datei).join(", ")} (das Bild zeigt das alte Buch)`] : []), // prettier-ignore
        // (platz7 A150) der Wert des Ausdrucks von `--nach` steht ganz in der Antwort (JSON, ≤ 2 000 Zeichen) — kein Griff, ihn zu erraten
        ...(o.nachLeer || "nach" in o ? [`  NACH ${studioNachText(o.nachLeer ? undefined : o.nach)}`] : []),
        ...(o.fehler && o.fehler.length ? [`  BEFUND ${o.fehler.slice(0, 3).join(" | ")}`] : []),
        ...(o.welt ? o.welt.zeilen.map((z) => "  " + z.text) : []),
        `  BILD ${o.bild || "KEINS (der Bogen brach)"}`,
    ];
}
// DER KOPF EINES KERNS (`kopf <kern>`, Schöpfer 5.12.: versteckte Prüfschleifen benennen und abbauen): ein Kopf an einem Kern mit
// Goldens brauchte drei Griffe von Hand (Vertrag rot → MINT_FORCE → Umschlag rot → MINT_NUR_DATEN → beide noch einmal, ≈ 2 min am
// vehicle-core). Ein Rot, das immer nur neu geprägt wird, ist ein Ritual: der Griff prägt beides in EINEM Lauf und nennt, WELCHE
// Fälle gegen HEAD anders sind — der Macher liest, ob genau die Fälle seines Kopfs darin stehen. Für jeden Kern: trägt er einen
// eigenen Vertrag mit Goldens (`scripts/diag-<kern>-contract.cjs`), prägt der ihn; der Umschlag (Rezepte · Welt-Parameter ·
// Render-Konfig aller Kerne) folgt immer
function kopfAnders(alt, neu) {
    if (alt === neu) return null;
    let A, N;
    try {
        A = alt ? JSON.parse(alt) : {};
        N = JSON.parse(neu);
    } catch {
        return { von: null, namen: [] };
    }
    const feld = (j) => (j && j.cases && typeof j.cases === "object" ? j.cases : j && j.files && typeof j.files === "object" ? j.files : j || {});
    const a = feld(A), n = feld(N); // prettier-ignore
    return { von: Object.keys(n).length, namen: [...new Set([...Object.keys(a), ...Object.keys(n)])].filter((k) => JSON.stringify(a[k]) !== JSON.stringify(n[k])) };
}
// DAS PRÄGEN DER GENANNTEN FÄLLE (`praege <fall|muster> … --port <tür>`, fluss 27): die Seite des Workers aus DIESEM Baum, gebaut im
// offenen Browser der stehenden Tür (`/praege`), geprägt mit derselben Lib wie mint-asset-goldens (`fingerprintMeshes`, der Winter auf
// seinem Sommer, `stammLib.sha` ins Manifest) — byte-gleich zum eigenen Browser, ohne ihn. Ein Fall heißt wie seine Datei
// (`birke-s7-L0-summer`), `*` trägt jedes Stück (`birke-*-L1-*`) über die Fälle des Manifests; ein Winter prägt seinen Sommer mit
const PRAEGE_DIR = () => path.join(root, "spec", "asset-contract", "v1", "golden");
function praegeFaelle(muster, vorhanden) {
    const aus = new Set();
    for (const m of muster) {
        if (m.includes("*")) {
            const re = new RegExp("^" + m.split("*").map((s) => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*") + "$");
            for (const v of vorhanden) if (re.test(v)) aus.add(v);
        } else if (/^[a-z]+-s\d+-L\d-(summer|winter)$/.test(m)) aus.add(m);
        else throw new Absage(`praege: „${m}“ ist kein Fall (<art>-s<saat>-L<stufe>-<summer|winter>, \`*\` als Muster)`);
    }
    for (const f of [...aus]) if (f.endsWith("-winter")) aus.add(f.replace(/-winter$/, "-summer")); // der Winter trägt seinen Sommer als Index
    const fall = (f) => { const [, presetId, seed, lod, season] = /^([a-z]+)-s(\d+)-L(\d)-(summer|winter)$/.exec(f); return { presetId, seed: +seed, lod: +lod, season }; }; // prettier-ignore
    return [...aus].sort((x, y) => (x.endsWith("-summer") ? 0 : 1) - (y.endsWith("-summer") ? 0 : 1) || x.localeCompare(y)).map((f) => ({ f, c: fall(f) }));
}
async function praegeBefehl(a) {
    const dir = PRAEGE_DIR();
    const manifest = jsonLesen(path.join(dir, "manifest.json"));
    const liste = praegeFaelle(a.filter((x) => !x.startsWith("--") && !/^\d+$/.test(x)), Object.keys(manifest.files).filter((f) => /-(summer|winter)\.json$/.test(f)).map((f) => f.slice(0, -5))); // prettier-ignore
    if (!liste.length) throw new Absage("praege: kein Fall genannt — `praege birke-s7-L0-summer … --port <tür>`");
    const H = require("./asset-worker-harness.cjs");
    const t0 = Date.now();
    const seite = await H.awSeite(4541 + (process.pid % 400));
    let r;
    try {
        r = await rufe("/praege", { url: seite.url, faelle: liste.map((x) => x.c) });
    } finally {
        seite.close();
    }
    // die Tür nennt ihren Grund (GTX 6.12.: der erste Ruf nach dem Neustart der Tür brach mit „reading '0'“ ab — sie heilte noch)
    if (!r || !Array.isArray(r.faelle) || r.faelle.length !== liste.length) throw new Error(`praege: die Tür :${PORT} prägte nicht — ${(r && r.fehler) || `${r && Array.isArray(r.faelle) ? r.faelle.length : "keine"} von ${liste.length} Fällen in der Antwort`}`); // prettier-ignore
    const sommerVon = {};
    const zeilen = [];
    liste.forEach(({ f, c }, i) => {
        const a2 = r.faelle[i];
        if (!a2 || !a2.meshes || !a2.meshes.length) throw new Error(`praege: 0 Meshes für ${f}`);
        const voll = { cv: 1, presetId: a2.presetId, seed: a2.seed, lod: a2.lod, meshes: H.fingerprintMeshes(a2.meshes) };
        const sommer = c.season === "winter" ? sommerVon[f.replace(/-winter$/, "-summer")] : null;
        if (c.season === "summer") sommerVon[f] = voll;
        const json = JSON.stringify(sommer ? H.winterAufSommer(voll, sommer) : voll);
        const datei = path.join(dir, f + ".json");
        const alt = fs.existsSync(datei) ? ausDatei(datei) : null;
        fs.writeFileSync(datei, json + "\n");
        manifest.files[f + ".json"] = stammLib.sha(json);
        zeilen.push(`  ${alt === json + "\n" ? "=" : alt == null ? "+ neu" : "✔ anders"} ${f}.json (${voll.meshes.length} Meshes)`);
    });
    jsonSchreiben(path.join(dir, "manifest.json"), manifest, 2, "\n");
    console.log(`PRÄGE ${liste.length} Fälle im Browser der Tür :${PORT} · Bau ${((r.ms || 0) / 1000).toFixed(1)} s · gesamt ${((Date.now() - t0) / 1000).toFixed(1)} s · ${zeilen.filter((z) => !/^ {2}=/.test(z)).length} anders`); // prettier-ignore
    console.log(zeilen.join("\n"));
}
function kopfBefehl(a) {
    const kern = String(a[0] || "").replace(/-core(\.js)?$/, "");
    const kerne = fs.readdirSync(root).filter((d) => /-core\.js$/.test(d)).map((d) => d.replace(/-core\.js$/, "")); // prettier-ignore
    if (!kerne.includes(kern)) throw new Absage(`kopf: „${a[0] || ""}“ ist kein Kern dieses Baums — ${kerne.join(" · ")}`);
    const t0 = Date.now();
    const lauf = (datei, env) => {
        const t = Date.now();
        const r = require("child_process").spawnSync(process.execPath, [path.join("scripts", datei)], { cwd: root, env: { ...process.env, ...env }, encoding: "utf8", maxBuffer: 1 << 26, windowsHide: true }); // prettier-ignore
        const alle = ((r.stdout || "") + (r.stderr || "")).trim().split("\n");
        return { datei, exit: r.status, s: ((Date.now() - t) / 1000).toFixed(1), ende: alle.slice(-4), alle };
    };
    const vertrag = `diag-${kern}-contract.cjs`;
    const eigen = fs.existsSync(path.join(root, "scripts", vertrag)) && /MINT_FORCE|goldenWand/.test(ausDatei(path.join(root, "scripts", vertrag)));
    const laeufe = [];
    if (eigen) laeufe.push(lauf(vertrag, { MINT_FORCE: "1" }));
    // DIE MESH-GOLDENS FOLGEN DEM SCHNITT (phyto1, Fund 0880d69b1e): der Umschlag UND die Goldens des Asset-Vertrags der Arten, deren
    // Wuchs der Kopf gegen die Linie erreicht (mint-asset-goldens `mintFolgt`; der Mint baut im Kanal der Brücke im Node-vm, kein
    // Browser neben der offenen Welt). Bis hier prägte `kopf phyto` nur den Umschlag — der laubMantel-Kopf ließ die Mesh-Goldens der
    // Birke alt, die Wand des Vertrags fiel erst in der CI.
    const linie = gitRuf("merge-base", "HEAD", "origin/welt").stdout.trim();
    const mint = lauf("mint-asset-goldens.cjs", { MINT_FORCE: "1", MINT_FOLGT: "1", MINT_BASIS: linie || "HEAD" });
    laeufe.push(mint);
    const folgt = (mint.alle.find((z) => /^MINT FOLGT:/.test(z)) || "").replace(/^MINT FOLGT: /, "");
    const anders = gitText("status", "--porcelain", "--untracked-files=all", "--", "spec")
        .split("\n")
        .map((z) => z.trim().replace(/^\S+\s+/, ""))
        .filter((d) => /golden\/.*\.json$/.test(d))
        .map((d) => ({ d, x: kopfAnders(gitRuf("show", `HEAD:${d}`).stdout || "", ausDatei(path.join(root, d))) }))
        .filter((e) => e.x);
    // die Mesh-Goldens je Art in EINER Zeile (`<art>-s<same>-L<stufe>-<jahreszeit>.json`)
    const meshJe = new Map();
    for (const { d } of anders) {
        const m = /^([a-z]+)-s\d+-L\d-(summer|winter)\.json$/.exec(path.basename(d));
        if (m) meshJe.set(m[1], (meshJe.get(m[1]) || 0) + 1);
    }
    const teile = anders
        .filter(({ d }) => !/^[a-z]+-s\d+-L\d-(summer|winter)\.json$/.test(path.basename(d)))
        .map(({ d, x }) => {
            const n = x.namen;
            return `${path.basename(d)} ${n.length}${x.von != null ? " von " + x.von : ""} (${n.slice(0, 8).join(", ")}${n.length > 8 ? ", … +" + (n.length - 8) : ""})`;
        });
    if (meshJe.size) teile.push(`Mesh-Goldens ${[...meshJe].map(([art, n]) => `${art} ${n}`).join(", ")}`);
    const rot = laeufe.filter((l) => l.exit !== 0);
    console.log(`KOPF ${kern} · ${teile.length ? "anders gegen HEAD: " + teile.join(" · ") : "kein Fall anders gegen HEAD — der Kopf ändert keinen Vertrag"} · ${laeufe.map((l) => `${l.datei.replace(/\.cjs$/, "")} ${l.exit === 0 ? "GRÜN" : "ROT"} ${l.s} s`).join(" · ")} · geprägt: ${folgt || "?"}${eigen ? "" : " · kein eigener Vertrag des Kerns"} · ${((Date.now() - t0) / 1000).toFixed(1)} s`); // prettier-ignore
    for (const l of rot) console.log(`  ROT ${l.datei} (Exit ${l.exit}):\n    ${l.ende.join("\n    ")}`);
    process.exitCode = rot.length ? 1 : 0;
}
// das Lebenszeichen eines Halters (`/akt`, frei an seiner Tür) — mit Frist: eine stumme Tür ist `null`, nie ein Hänger
// die Tür eines Halters steht an DIESEM Gerät — ihr Ruf reist nie an die Heim-Tür des Baums (tuer3; patina3: `studioAkt` aus einem OMEN-Heim fragte die Welt der OMEN)
const STUDIO_HIER = Object.freeze({ hier: true });
const studioAkt = (tuer, ms = 3000) => werkbankRuf(tuer, "/akt", {}, AbortSignal.timeout(ms), null, STUDIO_HIER).catch(() => null);
// die letzte Zeile des Halters in seinem Protokoll (`[studio] <zeit> …`) — der Grund, mit dem er schloss oder riss
function studioLetzteZeile(baum, tuer, muster = /\[studio\] /) {
    try {
        const d = path.join(path.dirname(root), baum, "artifacts", "werkbank", `studio-${tuer}.log`);
        const z = fs.readFileSync(d, "utf8").split(/\r?\n/).filter((x) => muster.test(x));
        return z.length ? z[z.length - 1].replace(/^\[studio\] /, "") : null;
    } catch {
        return null;
    }
}
// DER ZUSTAND EINES SLAVES (rein, die Zeile von `studio` und der Rufer): aus seinem `/akt` und der letzten Zeile seines Protokolls →
// { tot, text } — TOT ist der Halter, dessen Protokoll „schließt“ sagt, während seine Tür antwortet (die Leiche vor dem 6.12.: sein
// `schluss` hing an einer Frage an die tote Verbindung), und der, dessen Glied länger als STUDIO_GLIED_MS läuft; SUCHT der, dessen
// Verbindung riss (er sucht sie STUDIO_WIEDER_MS lang); ALT der ohne Lebenszeichen der Verbindung (Code vor dem 6.12.)
function studioZustand(s, letzte) {
    if (s.zu) return { tot: true, text: "SCHLIESST" };
    if (letzte && /schließt: /.test(letzte)) return { tot: true, text: `TOT seit ${letzte.split(" ")[0]} (${letzte.replace(/^\S+ schließt: /, "")}) — die Tür antwortet noch, der Halter arbeitet nie mehr` }; // prettier-ignore
    if (s.glied && s.glied.seitS * 1000 > STUDIO_GLIED_MS) return { tot: true, text: `HÄNGT: das Glied „${s.glied.was}“ läuft seit ${s.glied.seitS} s (Grenze ${STUDIO_GLIED_MS / 1000} s)` }; // prettier-ignore
    if (s.verbindung && !s.verbindung.steht) return { tot: false, text: `SUCHT die Welt-Seite seit ${s.verbindung.seitS} s (${s.verbindung.grund})` };
    if (!s.verbindung) return { tot: false, text: "ALT (Code ohne Lebenszeichen der Verbindung — sein nächster Ruf löst ihn ab)" };
    return { tot: false, text: s.glied ? `arbeitet: ${s.glied.was} seit ${s.glied.seitS} s` : "" };
}
// DAS ABLÖSEN EINES SLAVES (studio1 6.12.: `ende` stand hinter dem hängenden Zug in der Kette, der Rufer wartete mit — der Halter
// :4472 lebte als Leiche weiter, sein Rufer hing seit 10:05): `ende` mit Frist; antwortet die Tür nach STUDIO_STUMM_MS noch mit
// DEMSELBEN Halter, beendet die Werkbank seinen Prozess (er hält keinen Browser — nur seine Tür und seinen Statik-Server; die Welt
// und ihr Browser gehören der Hauptwerkbank) und schließt seinen Reiter in der Welt per Akt. → { war, wie, ms } oder null (nichts offen)
async function studioAbloesen(tuer, grund) {
    const s = await studioAkt(tuer);
    if (!s) return null;
    const t0 = Date.now();
    await werkbankRuf(tuer, "/studio", { verb: "ende", grund }, AbortSignal.timeout(3000), null, STUDIO_HIER).catch(() => {});
    // gezählte Blicke à 250 ms (gate:altlasten Warte-Wand): STUDIO_STUMM_MS auf das Verschwinden der Tür
    for (let n = 0; n * 250 < STUDIO_STUMM_MS; n++) {
        if (!(await studioAkt(tuer, 1000))) return { war: s, wie: "schloss auf ende", ms: Date.now() - t0 };
        await sleep(250);
    }
    const noch = await studioAkt(tuer, 1000);
    if (!noch) return { war: s, wie: "schloss auf ende", ms: Date.now() - t0 };
    if (noch.pid !== s.pid) throw new Error(`studio: an der Tür :${tuer} steht inzwischen der Halter ${noch.pid} (statt ${s.pid}) — die Werkbank beendet keinen fremden`); // prettier-ignore
    if (!Number.isInteger(s.pid)) throw new Error(`studio: der Halter an der Tür :${tuer} nennt keinen Prozess dieses Geräts (über den Raum) — \`studio ${s.studio || "<name>"} ende --tuer ${tuer}\` an seinem Gerät löst ihn ab`); // prettier-ignore
    try {
        process.kill(s.pid);
    } catch (e) {
        if (e.code !== "ESRCH") throw new Error(`studio: der Halter ${s.pid} an der Tür :${tuer} ließ sich nicht beenden — ${e.message}`);
    }
    for (let n = 0; n < 20 && (await studioAkt(tuer, 1000)); n++) await sleep(250);
    if (await studioAkt(tuer, 1000)) throw new Error(`studio: der Halter ${s.pid} an der Tür :${tuer} lebt nach dem Beenden weiter`);
    if (s.meister) await werkbankRuf(s.meister, "/eval", { code: `return typeof r._werkstattSchliesse === "function" ? (r._werkstattSchliesse(${JSON.stringify(STUDIO_REITER(tuer))}), true) : false;`, name: "studio-abloesen" }, AbortSignal.timeout(20000), null, STUDIO_HIER).catch(() => {}); // prettier-ignore
    return { war: s, wie: `antwortete ${STUDIO_STUMM_MS / 1000} s nicht auf ende — die Werkbank beendete den Prozess`, ms: Date.now() - t0 };
}
// LEBT DER HALTER? (rein am Prozess-Tisch dieses Geräts): true lebt · false tot · null ohne Prozess-Nummer (fremdes Gerät, nie gesehen)
function halterLebt(pid) {
    if (!Number.isInteger(pid) || pid <= 0) return null;
    try {
        return process.kill(pid, 0), true;
    } catch (e) {
        return e.code === "EPERM";
    }
}
// DER RUF AN DEN HALTER MIT LEBENSZEICHEN (studio1 6.12.: `studio terrain reihe` hing 47 min an einem Halter, dessen Verbindung tot
// war): neben der Antwort liest der Rufer alle 2 s `/akt` — schweigt die Tür STUDIO_STUMM_MS, steht sie TOT oder HÄNGT ihr Glied, fällt
// der Ruf laut mit dem Grund aus dem Protokoll des Halters; sucht der Halter die Welt-Seite, sagt der Rufer es auf stderr
function studioRuf(tuer, weg, b) {
    const ab = new AbortController();
    let grund = null;
    let gesagt = "";
    let stumm = 0;
    let pid = null;
    const wache = setInterval(async () => {
        const s = await studioAkt(tuer, 1500);
        if (!s) {
            stumm += 2000;
            // LEBEN IST NICHT ANTWORTEN (platz9 A21a; Kubernetes 2024: Liveness getrennt von Readiness, 10 s x 3 = 30 s Frist): der
            // Halter am selben Gerät, der rechnet (Sicht, Bogen), schweigt — er fällt erst nach STUDIO_GLIED_MS, ein toter sofort
            const lebt = halterLebt(pid);
            if (lebt === false) stumm = Math.max(stumm, STUDIO_STUMM_MS);
            if (stumm >= (lebt ? STUDIO_GLIED_MS : STUDIO_STUMM_MS)) (grund = `der Halter an der Tür :${tuer} antwortet seit ${stumm / 1000} s nicht${(() => { const l = studioLetzteZeile(path.basename(root), tuer); return l ? ` — seine letzte Zeile: ${l}` : ""; })()}`), ab.abort(); // prettier-ignore
            return;
        }
        stumm = 0;
        pid = s.pid;
        const zs = studioZustand(s, studioLetzteZeile(s.baum || path.basename(root), tuer));
        if (zs.tot) return void ((grund = `der Halter ${s.pid} an der Tür :${tuer}: ${zs.text} — \`studio ${s.studio || "<name>"} ende --tuer ${tuer}\` löst ihn ab`), ab.abort()); // prettier-ignore
        if (/^SUCHT/.test(zs.text) && zs.text.replace(/\d+ s/, "") !== gesagt) (console.error(`[studio :${tuer}] ${zs.text}`), (gesagt = zs.text.replace(/\d+ s/, ""))); // prettier-ignore
    }, 2000);
    // jeder Ruf trägt den Namen seines Rufers: der Halter spricht danach unter IHM an der Tür (ein Macher mit neuem Namen erbt den Halter)
    return werkbankRuf(tuer, weg, { ...b, ...(autorName() ? { autor: autorName() } : {}) }, ab.signal, null, STUDIO_HIER)
        .catch((e) => {
            throw grund ? new Error(`studio: ${grund}`) : /ECONNRESET|ECONNREFUSED|schloss ohne Antwort/.test(e.message) ? new Error(`studio: der Halter an der Tür :${tuer} endete während des Rufs — ${studioLetzteZeile(path.basename(root), tuer) || e.message}`) : e; // prettier-ignore
        })
        .finally(() => clearInterval(wache));
}
// DAS STUDIO AN DER GPU, DIE FREI IST (tuer3 8.12.; Schöpfer ≈ 16:00: „ein macher von hier aus, die studios und welt über die omen verteilen
// kann“): bis hier öffnete jede Studio-Seite im Browser DIESES Geräts — aus einem Baum mit OMEN-Heim fragte `studioAkt` die Studio-Tür
// über den Raum (die Antwort kam von der Welt der OMEN, der Rufer hielt sie für einen Halter und stürzte, Fund patina3), der Umweg hieß
// `WERKBANK_PORT=4496`, und die Radeon trug Meister-Welt UND Studios (p95 50,5 ms), während die OMEN 0 Studios trug. Jetzt fährt `studio`
// aus einem Baum, der an einem anderen Gerät arbeitet, als EIN Befehl an dessen Wächter (`/befehl`, wie `dort`): mit ihm reist die
// Änderung des Baums gegen die Linie (`studioAenderung`, als Hunks wie der Tausch, `tauschAenderung`), der Wächter legt sie in den
// Gast-Baum des Machers an SEINEM Gerät (`studioGastBaum`, ein Arbeitsbaum am Stand der Linie des Rufers), der Halter dort lädt die
// Seite in den Browser SEINER Welt, und das Blatt des Zugs kommt als Datei zurück an dieselbe Stelle wie hier
// (`artifacts/werkbank/studio-<tür>.jpg`). Speichern → `studio <name> sieh` trägt jede Änderung mit — der Halter dort sieht die
// geschriebenen Dateien und fährt EINEN Zug. Band: VS Code Remote-SSH (die Oberfläche hier, der Server und die Werkzeuge dort, über die
// Leitung nur, was sich änderte); rsync (Tridgell & Mackerras 1996): nur die Differenz reist, 24 MB → 2,26 MB
const STUDIO_GAST = Object.freeze({ dateiMax: 4 << 20, nie: /^(artifacts|node_modules)\//, manifest: "gast-texte.json" });
// (bis aufs Lesen) die Änderung des Baums gegen die Linie: { stand, texte: { datei: text | null (gelöscht) }, ohne: [binär oder zu groß] }
// `auch`: ein Präfix unter STUDIO_GAST.nie, das dennoch reist (A78b: der Ordner eines Entwurfs, `artifacts/entwurf/<g>/`)
async function studioAenderung(auch = "") {
    // drei Fragen an git zugleich (nacheinander 2,9 s an der Radeon, der größte Teil des Wegs Speichern → Bild vor dem Zug)
    const frage = (...x) => new Promise((ja, nein) => require("child_process").execFile("git", x, { cwd: root, windowsHide: true, maxBuffer: 1 << 26 }, (e, o) => (e ? nein(new Error(`git ${x.join(" ")}: ${e.message}`)) : ja(String(o).trim())))); // prettier-ignore
    // der Stand ist die Gabel des Baums mit der Linie (`merge-base`), nie ihr Kopf: zog die Linie weiter, trüge sonst jeder Ruf die Köpfe
    // der anderen als Änderung mit, und der Gast-Baum spränge (gemessen 8.12.: 10 statt 5 Dateien, `checkout -f` 9,8 s im Weg Speichern → Bild)
    // (Runde 3) EIN Gang über die Platte statt zwei: `status` nennt Geändertes und Neues gegen HEAD zugleich mit der Gabel, der Rest ist
    // Baum gegen Baum ohne Platte (gemessen an der belasteten Radeon: merge-base 1,5 s, danach diff 2,0 s ‖ ls-files 0,8 s = 3,5 s)
    // (`status -z` ungeschnitten: „ M <pfad>“ — die erste Spalte ist ein Leerzeichen, `frage` schnitte es)
    const platteRoh = () => new Promise((ja, nein) => require("child_process").execFile("git", ["status", "--porcelain", "-z", "-uall", "--no-renames"], { cwd: root, windowsHide: true, maxBuffer: 1 << 26 }, (e, o) => (e ? nein(new Error(`git status: ${e.message}`)) : ja(String(o))))); // prettier-ignore
    // (platz1, A22c) die gebuchten Dateien seit der Gabel fragt `A...B` (git rechnet die Gabel selbst) zugleich mit ihr: EIN Gang statt zwei
    const [stand, platte, gebucht] = await Promise.all([frage("merge-base", "HEAD", "origin/welt"), platteRoh(), frage("diff", "--name-only", "origin/welt...HEAD")]); // prettier-ignore
    const zeilen = platte.split("\0").filter((z) => z.length > 3);
    // DIE KLADDE DER WURZEL BLEIBT HIER (platz1, A22c): ein UNVERFOLGTER Pfad ohne Ordner (die Antwort-Dateien eines Machers neben dem
    // Baum, `platz1-a31b-bild1.txt`) ist kein Buch der Welt — 247 von 251 Dateien eines Rufs, 3,2 MB: vor dem Raum 1,1 s, der Weg 6,6 s.
    // Eine verfolgte Datei der Wurzel (`package.json`) reist weiter (Band: Bazel REAPI v2 2019 — nur die Eingaben der Aktion reisen)
    const kladde = zeilen.filter((z) => z.startsWith("?? ") && !z.slice(3).includes("/")).length;
    const [geaendert, neu] = [gebucht, zeilen.filter((z) => !(z.startsWith("?? ") && !z.slice(3).includes("/"))).map((z) => z.slice(3)).join("\n")]; // prettier-ignore
    const namen = [...geaendert.split("\n"), ...neu.split("\n")].map((d) => d.trim()).filter((d) => d && (!STUDIO_GAST.nie.test(d) || (auch && d.startsWith(auch))));
    const texte = {};
    const binaer = {};
    const ohne = kladde ? [`${kladde} unverfolgte Datei${kladde === 1 ? "" : "en"} der Wurzel`] : [];
    for (const d of new Set(namen)) {
        const p = path.join(root, d);
        if (!fs.existsSync(p)) {
            texte[d] = null;
            continue;
        }
        const st = fs.statSync(p);
        if (!st.isFile()) continue;
        const b = st.size <= STUDIO_GAST.dateiMax ? fs.readFileSync(p) : null;
        // ein Text ist, was als UTF-8 verlustfrei hin und zurück geht (werkbank.cjs selbst trägt ein NUL im Text)
        const t = b && b.toString("utf8");
        // EIN ZUG IST GANZ (platz6 A21a, Fund 6: referenz/anker/…/001_pahoehoe-toe.jpg fehlte im Gast der OMEN, das Bild neben der
        // Referenz entstand nicht): ein Binärer bis dateiMax reist als base64 im eigenen Feld `binaer` — ein Wächter älteren Codes übergeht es
        if (!b) ohne.push(`${d} (${st.size} B)`);
        else if (!Buffer.from(t, "utf8").equals(b)) binaer[d] = b.toString("base64");
        else texte[d] = t;
    }
    return { stand, texte, binaer, ohne };
}
// DER RUFER AM ANDEREN GERÄT: `studio <name> <verb> …` → `/befehl` an den Wächter von `host` (oder `--gast-hier`: derselbe Weg an DIESEM
// Gerät, ohne Raum — der Vorversuch des Wegs an der eigenen Welt), Ausgabe und Ausgang wie hier, das Bild an seiner Stelle
// (rein) die Tür, die der Wächter dort dem Gast gab: das letzte `--tuer <n>` der Antwort-argv, sonst null
const gastTuerAusArgv = (argv) => {
    const i = Array.isArray(argv) ? argv.lastIndexOf("--tuer") : -1;
    return i >= 0 && /^\d+$/.test(String(argv[i + 1])) ? Number(argv[i + 1]) : null;
};
// (Datei-Probe) trägt `studio <n> eval|lesen <x>` statt Code den Pfad einer .js-Datei? → bool
const studioCodeDatei = (x) => typeof x === "string" && x.length < 400 && /\.(c?js|mjs)$/i.test(x.trim()) && !/[\n;{}()]/.test(x) && fs.existsSync(path.resolve(x)); // prettier-ignore
// `w` (A78b, der Rufer im Kern statt auf der Kommandozeile): argv · auch (ein Ordner unter artifacts/ reist mit) · bild (wohin das Bild
// kommt) · still (die Antwort kommt als { text, code, … } zurück, statt hier zu stehen)
// (rein) der Ordner der Referenz `--neben` unter artifacts/ (relativ zu `wurzel`, mit „/“ am Ende), sonst "" — er reist mit wie `auch`
// (A78b: `studio garage reihe --neben artifacts/entwurf/motorrad/bild.jpg` maß am Gerät des Studios ohne das neue bild-welt.png, ΔE00 56,3)
const nebenOrdner = (argv, wurzel) => {
    const i = Array.isArray(argv) ? argv.indexOf("--neben") : -1;
    const p = i >= 0 && argv[i + 1] ? path.relative(wurzel, path.resolve(wurzel, String(argv[i + 1]))).replace(/\\/g, "/") : "";
    // (platz6 C14) EIN ENTWURF REIST GANZ: liegt die Referenz in einem Unterordner des Entwurfs (`--neben artifacts/entwurf/felswand/reihe/
    // reihe.jpg`), reist der Ordner des Entwurfs, nicht nur `reihe/` — sonst blieben maske.png und buehne.json hier, der Halter las den
    // Umriss aus GrabCut statt aus der Maske (Halt „der Umriss der Referenz kam aus GrabCut“, Umriss 48 %)
    const ent = /^artifacts\/entwurf\/[\w-]+\//.exec(p);
    if (ent) return ent[0];
    if (/^artifacts\/.+\//.test(p)) return p.slice(0, p.lastIndexOf("/") + 1);
    // (platz5 A102) `studio <name> entwurf <g>` trägt den Ordner SEINES Entwurfs wie `entwurf bild` (entwurfFern `auch`): ohne ihn zeichnete
    // der Gast an der Radeon die Seite am Stand der Linie (90eeec26, ohne userData.werk) statt der des Baums (ae60ea74) — Deckung 0 %
    // (Koordinator 16.12.) `studio huelle.skelett … --query g=<g>` zeichnet die Seite DIESES Entwurfs: auch sein Ordner reist — bis hier
    // stand im Gast die Seite der Linie, und ein Ergänzer konnte sein ungelandetes Paar nie aufnehmen (moos-b: „der Seite fehlt EINSTELLUNG“)
    const q = Array.isArray(argv) ? argv.indexOf("--query") : -1;
    const g = q >= 0 && /(?:^|[?&])g=([\w-]+)(?:&|$)/.exec(String(argv[q + 1] || ""));
    if (g) return `artifacts/entwurf/${g[1]}/`;
    const e = Array.isArray(argv) ? argv.indexOf("entwurf") : -1;
    return e >= 2 && argv[e - 2] === "studio" && /^[\w-]+$/.test(String(argv[e + 1] || "")) ? `artifacts/entwurf/${argv[e + 1]}/` : "";
};
async function studioFern(host, a, w = {}) {
    const t0 = Date.now();
    const [name, verb = "oeffne"] = a;
    const { stand, texte, binaer, ohne } = await studioAenderung(w.auch || nebenOrdner(w.argv || process.argv.slice(2), root));
    rufGlied("Vor dem Raum");
    let bild = w.bild || (verb === "bild" ? zeitAblage(opt("--datei", ""), `studio-${name}`, "png") : ablage(`studio-${STUDIO_TUER}.jpg`));
    const weg = (x, i, l) => !["--geraet", "--port", "--datei"].includes(x) && !["--geraet", "--port", "--datei"].includes(l[i - 1]) && x !== "--gast-hier";
    // ohne Namen (`studio`: die Slaves jenes Geräts) reist nur der Befehl, kein Gast-Baum
    const argv = [...(w.argv || process.argv.slice(2).filter(weg)), ...(name ? ["--gast", path.basename(root), "--stand", stand] : [])];
    if (!name) [texte, binaer].forEach((x) => Object.keys(x).forEach((d) => delete x[d]));
    const ort = host ? `${WL().GERAETE[host] || host} über den Raum` : "dieses Gerät (--gast-hier)";
    const zahl = Object.keys(texte).length;
    console.error(`STUDIO ${name} ${verb} → ${ort} (der Ruf stand ${process.uptime().toFixed(1)} s nach dem Start des Prozesses): ${zahl} Datei${zahl === 1 ? "" : "en"} des Baums gegen die Linie ${stand.slice(0, 10)}${ohne.length ? ` · bleiben hier: ${ohne.join(", ")}` : ""}`); // prettier-ignore
    const o = host
        ? await werkbankRuf(PORT, WL().RAUM_RUF.befehl, { argv, texte, binaer, datei: bild }, undefined, null, { host })
        : await wacheBefehl({ last: { argv, texte, binaer }, wer: { autor: autorName() || "studio", baum: `${path.basename(root)}@hier` }, port: studioMeister(), sag: (z) => console.error(z) }); // prettier-ignore
    rufGlied(host ? "Raum" : "Gast hier", o && o.befehl ? `davon dort ${(o.befehl.ms / 1000).toFixed(1)} s` : "");
    if (!o || !o.befehl) throw new Absage(`studio ${name} ${verb} an ${ort}: keine Ausführung — ${String((o && (o.fehler || JSON.stringify(o))) || "keine Antwort").slice(0, 300)}`, { hilfe: "" }); // prettier-ignore
    const b = o.befehl;
    // (platz5, C51) DAS BLATT TRÄGT DIE TÜR DES GASTS: der Wächter dort wählt sie (`tuerDesGasts`) und hängt sie als letztes `--tuer` an
    // b.argv — bis hier hieß das Blatt hier nach der Vorgabe dieses Baums (4470), `studio-<tür>.jpg` der eigenen Tür blieb alt
    const tuerDort = verb === "bild" || w.bild ? null : gastTuerAusArgv(b.argv);
    if (tuerDort && tuerDort !== STUDIO_TUER) {
        const neu = ablage(`studio-${tuerDort}.jpg`);
        if (host && fs.existsSync(bild) && fs.statSync(bild).mtimeMs >= t0 - 1000) fs.renameSync(bild, neu);
        bild = neu;
    }
    // die Antwort von eval|lesen ist neu je Ruf — sie steht ganz, am Gedächtnis des Gesagten vorbei (`gesagtAnlegen` hüllt nur stdout.write)
    if (b.aus && !w.still) ["eval", "lesen"].includes(verb) ? fs.writeSync(1, b.aus) : process.stdout.write(b.aus);
    if (b.err) process.stderr.write(b.err);
    if (w.still) {
        if (!host && o.datei && fs.existsSync(o.datei) && path.resolve(o.datei) !== path.resolve(bild)) (fs.mkdirSync(path.dirname(bild), { recursive: true }), fs.copyFileSync(o.datei, bild)); // prettier-ignore
        const da = fs.existsSync(bild) && fs.statSync(bild).mtimeMs >= t0 - 1000;
        return { text: b.aus || "", err: b.err || "", code: b.code, s: (Date.now() - t0) / 1000, dortS: b.ms / 1000, gast: b.gast, ort, da, bild, tuer: gastTuerAusArgv(b.argv), zahl }; // prettier-ignore
    }
    // DER ZUG DORT BUCHT HIER (platz8, FUND 7a1561faa9): die Zeile des Zugs im Gast-Baum geht ins EINE Buch dieses Baums, das `lande` liest
    const gebucht = raumZugBuchen(b.abnahme, host ? WL().GERAETE[host] || host : WL().geraetHier());
    if (gebucht) console.log(gebucht);
    // der Nerv (O(1), still bis zum Bruch): trug der Rufer Bücher unter stamm/ oder worlds/ in den Gast-Baum und kam keine Zeile zurück,
    // bliebe der Zug in keinem Buch — laut, mit dem Täter (ein Wächter älteren Codes dort, `wacheBefehl`)
    const ungebucht = ["sieh", "reihe"].includes(verb) ? raumZugNerv(b, Object.keys(texte)) : "";
    if (ungebucht) console.log(ungebucht), (process.exitCode = 1);
    // das Bild: über den Raum schrieb `raumRuf` es an `bild`; am selben Gerät liegt es im Gast-Baum
    if (!host && o.datei && fs.existsSync(o.datei)) (fs.mkdirSync(path.dirname(bild), { recursive: true }), fs.copyFileSync(o.datei, bild));
    const da = fs.existsSync(bild) && fs.statSync(bild).mtimeMs >= t0 - 1000;
    // (platz7 A150) das Bild hier trägt den Namen von dort (`studio-<tür>-<werk>-<zug>.jpg`), der Zeiger `studio-<tür>.jpg` bleibt
    const dortName = da && /BILD \S*?(studio-\d+-[\w.-]+-\d+\.jpg)/.exec(b.aus || "");
    if (dortName) fs.copyFileSync(bild, ablage(dortName[1]));
    const hierBild = dortName ? ablage(dortName[1]) : bild;
    // DAS MOTIV DES STREIFENS (A133): die Wahl, die der Halter zeigte, liegt neben dem Bild — die Mappe misst ihre erste Zeile daran
    if (da && ["sieh", "reihe"].includes(verb)) for (const d of new Set([bild, hierBild])) fs.writeFileSync(d.replace(/\.jpg$/i, ".motiv.json"), JSON.stringify(require("./mappe.cjs").motivDesStreifens(b.aus || ""))); // prettier-ignore
    console.log(`STUDIO AN ${ort.toUpperCase()} · ${b.gast || "ohne Gast-Baum"} · Ausgang ${b.code} · ${((Date.now() - t0) / 1000).toFixed(1)} s, davon dort ${(b.ms / 1000).toFixed(1)} s${da ? "" : " · kein neues Bild"}`); // prettier-ignore
    // (platz7 A150) liegt ein Bild, endet die Runde mit Exit 0 — ein Befund im Bild ist Text, kein Fehler
    process.exitCode = da && ["sieh", "reihe", "tausch", "welt"].includes(verb) ? 0 : b.code;
    // der Kopf des Rufers kommt NACH dem Bild (`KOPF_NACH`): Wunden und Worte stehen in derselben Antwort, die letzte Zeile ist das Bild
    if (KOPF_NACH.an) (wundenKopf(), worteKopf());
    if (da) console.log(`BILD ${hierBild}`);
}
// (A78b) DORT, im Gast-Baum am Gerät des Studios: entwurfBild an der Tür, die der Wächter gab — das zweite Foto reist als BILD (die erste
// Zeile, die der Wächter liest), Foto, Maske und Bühne als BEILAGE (Base64 in der Ausgabe, ≤ 380 KB: der Wächter kappt bei 512 KB)
const ENTWURF_BEILAGE = /^BEILAGE (artifacts\/entwurf\/[\w-]+\/[\w.-]+) ([A-Za-z0-9+/=]+)$/;
// (platz8 A134) die Maske reist als ZWEITON: ein Bit je Pixel statt 24 (W3C PNG 2003 §6.1: Graustufe Tiefe 1 trägt Zweiton) — die RGB-
// Maske eines Fotos 3200×1800 lag über 380 KB, blieb dort, und die Kette fiel an WELT „trägt kein maske.png“; nur Schwarz/Weiß reist so
const ENTWURF_MASKE = /^BEILAGE1 (artifacts\/entwurf\/[\w-]+\/maske\.png) (\d+) (\d+) (\d+) ([A-Za-z0-9+/=]+)$/;
function maskeFracht(buf) {
    const px = require("./abnahme-urteil.cjs").pngLesen(buf);
    const n = px.W * px.H, bits = Buffer.alloc((n + 7) >> 3); // prettier-ignore
    let weiss = 0;
    for (let i = 0; i < n; i++) {
        const r = px.u8[4 * i];
        if ((r !== 0 && r !== 255) || px.u8[4 * i + 1] !== r || px.u8[4 * i + 2] !== r) return null; // kein Zweiton: der Weg der Bytes
        if (r) (bits[i >> 3] |= 128 >> (i & 7)), weiss++;
    }
    return { W: px.W, H: px.H, weiss, b64: require("zlib").deflateSync(bits, { level: 9 }).toString("base64") };
}
function maskeAusFracht(W, H, b64) {
    const bits = require("zlib").inflateSync(Buffer.from(b64, "base64"));
    const rgb = new Uint8Array(W * H * 3);
    let weiss = 0;
    for (let i = 0; i < W * H; i++) if (bits[i >> 3] & (128 >> (i & 7))) (rgb.fill(255, 3 * i, 3 * i + 3), weiss++);
    return { png: require("./fahrt.cjs").pngRgb(rgb, W, H), weiss };
}
// NERV maske_fracht_weiss: die weißen Pixel vor der Reise = nach dem Wiederaufbau (Soll Differenz 0) — reißt er, schreibt der Rufer keine Maske
function maskeFrachtNerv(soll, ist, ort) {
    return soll === ist ? null : `NERV maske_fracht_weiss: ${ort} trug ${soll} weiße Pixel, der Wiederaufbau ${ist} (Soll Differenz 0) — werkbank-studio-befehl.cjs maskeAusFracht`; // prettier-ignore
}
function maskeFrachtSelbsttest() {
    const f = [], W = 37, H = 11, rgb = new Uint8Array(W * H * 3); // prettier-ignore
    for (let i = 0; i < W * H; i++) if ((i * 7) % 5 < 2) rgb.fill(255, 3 * i, 3 * i + 3);
    const png = require("./fahrt.cjs").pngRgb(rgb, W, H);
    const fr = maskeFracht(png);
    const zur = fr && maskeAusFracht(fr.W, fr.H, fr.b64);
    if (!zur || !zur.png.equals(png)) f.push("maskeFracht: die Maske kam nicht Byte für Byte zurück");
    if (zur && maskeFrachtNerv(fr.weiss, zur.weiss, "probe")) f.push("maskeFrachtNerv: feuert ohne Bruch");
    if (!maskeFrachtNerv(fr ? fr.weiss : 0, (fr ? fr.weiss : 0) - 1, "probe")) f.push("maskeFrachtNerv: Mutante „ein Pixel verloren“ blieb still");
    rgb[0] = 128;
    if (maskeFracht(require("./fahrt.cjs").pngRgb(rgb, W, H)) !== null) f.push("maskeFracht: ein Grauton reiste als Zweiton");
    return f;
}
async function studioEntwurfHier(g) {
    const ord = path.join(root, "artifacts", "entwurf", String(g));
    // (platz8 A159) nur das Foto (`entwurf integriere`, die linke Hälfte des Paars): es reist als BILD (verlustfrei, ohne die Grenze der Beilagen)
    if (hat("nur-foto")) {
        const foto = path.join(ord, "_nur-foto.png");
        const t = await WERKBANK_NAMEN.entwurfBild(g, { port: STUDIO_TUER, breit: opt("--breit", 0), hoch: opt("--hoch", 0), adresse: opt("--adresse", ""), nurFoto: true, datei: foto }); // prettier-ignore
        fs.writeSync(1, `BILD ${foto.replace(/\\/g, "/")}\n${t}\n`);
        return;
    }
    const text = await WERKBANK_NAMEN.entwurfBild(g, { port: STUDIO_TUER, sicht: opt("--sicht", ""), breit: opt("--breit", 0), hoch: opt("--hoch", 0), ohneBoden: hat("ohne-boden"), kamera: opt("--kamera", "") }); // prettier-ignore
    // was dieser Zug legte, steht im Ordner (ein Foto, das Byte für Byte stand, behält seine Zeit — es zählt, was da ist, nicht wann)
    const frisch = (f) => fs.existsSync(path.join(ord, f));
    const welt = path.join(ord, "bild-welt.png");
    // die Antwort ist Fracht für den Rufer, neu je Ruf: sie geht am Gedächtnis des Gesagten vorbei (`gesagtAnlegen` hüllt nur
    // stdout.write — ab dem zweiten Ruf fielen dort BÜHNE und „IM LICHT DER WELT“, die BILD-Zeile kam 0 von 1 zurück)
    const sag = (s) => fs.writeSync(1, s + "\n");
    if (/IM LICHT DER WELT artifacts\/entwurf\/[\w-]+\/bild-welt\.png/.test(text) && frisch("bild-welt.png")) sag(`BILD ${welt.replace(/\\/g, "/")}`); // prettier-ignore
    sag(text);
    let rest = 380 * 1024;
    const blieb = [];
    for (const f of ["buehne.json", "maske.png", "bild.jpg"].filter(frisch)) {
        const roh = fs.readFileSync(path.join(ord, f));
        const zw = f === "maske.png" ? maskeFracht(roh) : null;
        if (zw && zw.b64.length <= rest) {
            (rest -= zw.b64.length), sag(`BEILAGE1 artifacts/entwurf/${g}/${f} ${zw.W} ${zw.H} ${zw.weiss} ${zw.b64}`);
            continue;
        }
        const b64 = roh.toString("base64");
        if (b64.length > rest) blieb.push(f);
        else (rest -= b64.length), sag(`BEILAGE artifacts/entwurf/${g}/${f} ${b64}`);
    }
    if (blieb.length) sag(`BEILAGE BLIEB DORT: ${blieb.join(", ")} (über 380 KB)`);
}
// (A78b) HIER, der Rufer ohne Werktisch: `entwurf bild <g>` geht denselben Weg wie `studio <name> reihe` (studioFern) — der Ordner des
// Entwurfs reist mit, das zweite Foto kommt als Bild zurück, Foto, Maske und Bühne als Beilagen; fehlt dort der Halter, öffnet EIN Ruf ihn
// das Wegwerf-Studio des Entwurfs: es lebt für EIN Foto, der Ruf, der es trägt, schließt es (der Zweig `entwurf` im Rufer)
const ENTWURF_STUDIO = "bild";
async function entwurfFern(host, g, wahl = {}, absage = null) {
    const T = STUDIO_TUEREN;
    // das Heim-Gerät zeichnet (fernHost — die Last-Wahl `studioGeraetWaehlen` kostete den Vorversuch 34 s vor dem Ruf, Nielsen 1993: 10 s)
    if (!host) host = fernHost();
    if (!host) throw absage || new Absage("entwurf bild: kein Werktisch hier und kein fernes Gerät im Raum");
    const ord = path.join(root, "artifacts", "entwurf");
    if (!g) {
        const namen = fs.readdirSync(ord).filter((n) => fs.existsSync(path.join(ord, n, "index.html")));
        const z = [];
        for (const [i, n] of namen.entries()) {
            const t0 = Date.now();
            // die Reihe hält das Wegwerf-Studio bis zum letzten Entwurf offen, der letzte schließt es
            const k = await entwurfFern(host, n, { ...wahl, datei: "", halten: i < namen.length - 1 }).then((s) => ({ s }), (e) => ({ fehler: String(e.message || e).split("\n")[0] })); // prettier-ignore
            const welt = /ZWEITES FOTO hier/.test(k.s || "");
            const grund = k.fehler ? k.fehler.slice(0, 160) : welt ? "" : ((k.s.match(/IM LICHT DER WELT GERECHNET \(([^)]*)\)/) || k.s.match(/BÜHNE FEHLT[^—\n]*/) || [k.s.split("\n")[0]])[1] || "").slice(0, 120); // prettier-ignore
            z.push({ welt, zeile: `${n.padEnd(22)} ${welt ? "ZWEITES FOTO" : "ohne       "} ${String(Date.now() - t0).padStart(6)} ms${grund ? " · " + grund : ""}` });
        }
        return `ENTWURF BILD --alle · zweites Foto ${z.filter((x) => x.welt).length} von ${z.length} · am Gerät des Studios (${WL().GERAETE[host] || host}), nie an der Tür der Welt\n${z.map((x) => x.zeile).join("\n")}`; // prettier-ignore
    }
    const name = wahl.studio || ENTWURF_STUDIO;
    const pass = [["--sicht", wahl.sicht], ["--breit", wahl.breit], ["--hoch", wahl.hoch], ["--kamera", wahl.kamera], ["--adresse", wahl.adresse]].filter(([, v]) => v).flat().map(String); // prettier-ignore
    const argv = ["studio", name, "entwurf", g, ...pass, ...(wahl.ohneBoden ? ["--ohne-boden"] : []), ...(wahl.halten ? ["--halten"] : []), ...(wahl.nurFoto ? ["--nur-foto"] : [])]; // prettier-ignore
    const tmp = ablage(`entwurf-fern-${g}.png`);
    const zug = () => studioFern(host, [name, "entwurf"], { argv, auch: `artifacts/entwurf/${g}/`, bild: tmp, still: true });
    let r = await zug().catch((e) => e);
    if (r instanceof Error && /kein Halter/.test(r.message)) {
        await studioFern(host, [name, "oeffne"], { argv: ["studio", name, "oeffne"], still: true });
        r = await zug();
    } else if (r instanceof Error) throw r;
    // der Grund ist die ABSAGE dort, nie der Schwanz der Hilfe dahinter (`--alle` nannte 13 von 14 Mal „mit Datei:Zeile, Bedienung“)
    const dortGrund = (s) => ((String(s).match(/^ABSAGE: (?:entwurf bild [\w-]+: )?(.+)$/m) || [])[1] || String(s).trim().split("\n").slice(-3).join(" · ")).slice(0, 400); // prettier-ignore
    if (r.code) throw new Absage(`entwurf bild ${g} am Gerät des Studios (${r.ort}): Ausgang ${r.code} — ${dortGrund(`${r.err || ""}\n${r.text || ""}`)}`); // prettier-ignore
    // (platz8 A159) nur das Foto: es kam als BILD des Rufs (tmp) und liegt dann an --datei — ohne Bild ist es eine Absage beim Grund
    if (wahl.nurFoto) {
        if (!r.da || !fs.existsSync(tmp)) throw new Absage(`entwurf bild ${g} --nur-foto am Gerät des Studios (${r.ort}): kein Foto zurück — ${dortGrund(`${r.err || ""}\n${r.text || ""}`)}`); // prettier-ignore
        const ziel = path.resolve(wahl.datei || path.join(ord, g, "_nur-foto.png"));
        fs.mkdirSync(path.dirname(ziel), { recursive: true }), fs.renameSync(tmp, ziel);
        return `${String(r.text).split("\n").filter((z) => !/^BILD /.test(z)).join("\n").trim()} · am Gerät ${r.ort} ${Number(r.s || 0).toFixed(1)} s`;
    }
    // die Beilagen an ihren Ort: ohne --datei in den Ordner des Entwurfs, mit --datei neben sie (das Foto heißt wie die Datei)
    const datei = wahl.datei ? path.resolve(wahl.datei) : null;
    const zielVon = (rel) => (datei ? (/\/bild\.jpg$/.test(rel) ? datei : path.join(path.dirname(datei), path.basename(rel))) : path.join(root, rel)); // prettier-ignore
    let n = 0;
    const text = [];
    for (const z of r.text.split("\n")) {
        const m = z.match(ENTWURF_BEILAGE);
        const mz = !m && z.match(ENTWURF_MASKE);
        if (mz) {
            const zur = maskeAusFracht(+mz[2], +mz[3], mz[5]);
            const nerv = maskeFrachtNerv(+mz[4], zur.weiss, mz[1]);
            if (nerv) throw new Absage(nerv);
            fs.mkdirSync(path.dirname(zielVon(mz[1])), { recursive: true }), fs.writeFileSync(zielVon(mz[1]), zur.png), n++;
        } else if (m) (fs.mkdirSync(path.dirname(zielVon(m[1])), { recursive: true }), fs.writeFileSync(zielVon(m[1]), Buffer.from(m[2], "base64")), n++); // prettier-ignore
        else if (!/^BILD \S+\.(png|jpe?g)$/.test(z)) text.push(z);
    }
    const weltDort = WERKBANK_NAMEN.entwurfWeltDort(r.text);
    const welt = datei ? datei.replace(/\.(jpe?g|png)$/i, "-welt.png") : path.join(ord, g, "bild-welt.png");
    const da = weltDort && r.da;
    if (da) fs.mkdirSync(path.dirname(welt), { recursive: true }), fs.renameSync(tmp, welt);
    else fs.rmSync(tmp, { force: true });
    const nerv = WERKBANK_NAMEN.entwurfFernHaelt({ tuer: r.tuer, weltDort, da, s: r.s }, T);
    if (nerv) process.exitCode = 1;
    return `${text.join("\n").trim()}\nENTWURF FERN · ${r.ort} · ${r.s.toFixed(1)} s, davon dort ${r.dortS.toFixed(1)} s · Tür dort :${r.tuer || "?"} · ${da ? `ZWEITES FOTO hier ${path.relative(root, welt).replace(/\\/g, "/")}` : "kein zweites Foto zurück"} · Beilagen ${n}${nerv ? "\n" + nerv : ""}`; // prettier-ignore
}
// DER RUFER (`studio <name> [verb] …`): weckt den Halter, wenn die Tür nicht antwortet, und spricht EINEN Akt; `studio` ohne Namen nennt
// je Slave des Geräts eine Zeile
// WAS DAS STUDIO KANN (platz6, A21; Koordinator 10.12.: 14 Läufe, 0 Rufe `studio`, die Werkzeuge erklären ihren Weg nicht): rein aus
// den Dateien von worlds/<name> — seine Kerne, seine Oberfläche (`window.__x` mit Datei:Zeile), seine Bedienung, die Verben, die Maße
// des Bogens und WO man baut, was fehlt; ohne Tür, ohne Seite (Hick 1952: der fertige Weg statt der Wahl unter allen Befehlen)
// die Funktion der Hülle selbst (wie der Selbsttest H16 sie liest), nie ein zweiter Regex: fehlt sie, steht das ROT je Buch beim Namen
function namensraumDerHuelle(welten) {
    const h = /    function namensraumVon\(text\) \{[\s\S]*?\n    \}\n/.exec(fs.readFileSync(path.join(welten, "huelle", "huelle.js"), "utf8"));
    return h ? require("vm").runInNewContext(`${h[0]}; namensraumVon`, {}) : "ROT die Hülle trägt namensraumVon nicht (worlds/huelle/huelle.js)";
}
function studioHilfe(name, wurzel = root) {
    const welten = path.join(wurzel, "worlds");
    const alle = fs.existsSync(welten) ? fs.readdirSync(welten).filter((d) => fs.statSync(path.join(welten, d)).isDirectory()) : [];
    if (!name || !alle.includes(name)) return `studio hilfe: „${name || ""}“ ist kein Studio — die Studios: ${alle.join(" · ")} (\`studio <name> hilfe\`)`;
    const dir = path.join(welten, name);
    const dateien = fs.readdirSync(dir).filter((d) => /\.(js|html|json|cjs|mjs)$/.test(d)).sort();
    const kerne = new Set(), sichten = new Map(); // prettier-ignore
    const flaeche = [];
    // DER NAMENSRAUM DES TAUSCHS (platz1 A52, EINE Quelle: huelle `namensraumVon`, Vite HMR 2024: die Grenze eines Moduls ist seine
    // oberste Ebene): die Oberfläche nennt je Buch, welchen Namen der heiße Tausch nimmt — ein verschachteltes `window.__g =` (boden.js
    // 499 vor `__boden` 732) hieß hier bis A52 gleichrangig zuerst, die Hilfe las den ersten Treffer wie der alte Tausch
    const nsVon = namensraumDerHuelle(welten);
    const nsJe = new Map();
    for (const d of dateien) {
        const text = fs.readFileSync(path.join(dir, d), "utf8");
        const zeilen = text.split("\n");
        if (/\.(js|mjs|cjs)$/.test(d)) {
            let ns;
            try {
                ns = typeof nsVon === "function" ? nsVon(text) : null;
            } catch (e) {
                ns = `ROT ${String(e.message).slice(0, 120)}`;
            }
            nsJe.set(d, typeof nsVon === "function" ? ns : nsVon);
        }
        zeilen.forEach((z, i) => {
            for (const m of z.matchAll(/([\w-]+-core\.js)/g)) kerne.add(m[1]);
            // DIE SICHTEN (B16 platz5): ein Kommentar `name=x,y,z>x,y,z` ist ein Blick des Studios (`--sichten`, `__studioSicht`)
            if (/^\s*(\/\/|\*)/.test(z)) for (const m of z.matchAll(/(\w+)=(-?[\d.]+(?:,-?[\d.]+){2}>-?[\d.]+(?:,-?[\d.]+){2})/g)) if (!sichten.has(m[1])) sichten.set(m[1], `${m[1]}=${m[2]}`); // prettier-ignore
            const w = /^\s*(?:globalThis|self|window)\.(__?\w+)\s*=\s*(.*)$/.exec(z);
            if (!w || flaeche.length >= 12) return;
            // ein Objekt über mehrere Zeilen: seine Schlüssel sind die Zeilen eine Stufe tiefer als die Zuweisung
            const tief = /\{\s*$/.test(w[2]) ? z.search(/\S/) + 4 : -1;
            const keys = [];
            for (let j = i + 1; tief > 0 && j < Math.min(zeilen.length, i + 80); j++) {
                const k = zeilen[j].search(/\S/);
                if (k >= 0 && k < tief) break;
                const m = k === tief && /^\s*(?:async\s+|get\s+)?(\w+)\s*(?:[,:(]|$)/.exec(zeilen[j]);
                if (m) keys.push(m[1]);
            }
            const rolle = nsJe.get(d) === w[1] ? "NAMENSRAUM des Tauschs · " : w[1] === "__g" ? "das Werk der Reihe · " : "";
            flaeche.push(`  ${w[1]} — ${rolle}worlds/${name}/${d}:${i + 1} ${keys.length ? `{ ${keys.join(", ")} }` : w[2].replace(/\s+/g, " ")}`.slice(0, 200)); // prettier-ignore
        });
    }
    // ein Buch ohne Namensraum tauscht nie heiß: es lädt die Studio-Seite kalt (huelle `tauschZug`), ein Gleichstand ist rot beim Namen
    const tauschZeile = [...nsJe].map(([d, ns]) => `${d} ${ns === null ? "kalt (kein Namensraum)" : ns}`).join(" · ");
    const json = (d) => { try { return JSON.parse(fs.readFileSync(path.join(dir, d), "utf8")); } catch { return null; } }; // prettier-ignore
    const bed = json("bedienung.json") || json("manifest.json");
    const bedZ = bed ? Object.entries(bed).map(([k, v]) => `${k}${v && typeof v === "object" ? ` (${(Array.isArray(v) ? v.map((x) => (x && (x.name || x.titel || x.id)) || "").filter(Boolean) : Object.keys(v)).slice(0, 8).join(", ")})` : ""}`).join(" · ") : null; // prettier-ignore
    const masse = Object.entries(require("./referenz-bogen.cjs").MASSE || {}).map(([k, v]) => `@${k} ${String((v && v.wozu) || "").slice(0, 70)}`);
    const kern = [...kerne].find((k) => k.startsWith(name)) || [...kerne][0];
    const haupt = ["studio.js", "index.html"].find((d) => dateien.includes(d)) || dateien.find((d) => !/-core\.js$/.test(d)) || dateien[0] || "-";
    const st = (r) => `node scripts/werkbank.cjs studio ${name} ${r}`;
    return [
        `STUDIO ${name} — worlds/${name}: ${dateien.length} Dateien (${dateien.slice(0, 12).join(", ")}${dateien.length > 12 ? ", …" : ""})`,
        `KERNE (die Gesetze, die es lädt): ${[...kerne].join(" · ") || "keiner"}`,
        `OBERFLÄCHE (was \`studio ${name} lesen\`/\`eval\` ruft):`,
        ...(flaeche.length ? flaeche : ["  keine `window.__x` — das Studio zeigt nur sein Bild"]),
        `TAUSCH (der Namensraum je Buch, wie ihn die Hülle beim Speichern nimmt): ${tauschZeile || "-"}`,
        ...(bedZ ? [`BEDIENUNG (${json("bedienung.json") ? "bedienung.json" : "manifest.json"}): ${bedZ.slice(0, 300)}`] : []),
        `VERBEN: \`${st("oeffne --tuer 447x")}\` EINMAL · \`${st('reihe --tuer 447x --neben <ordner>/<datei> --mass "@kasten"')}\` (die Sicht der Referenz sucht sich, --fahrt <achse>=a>b:n legt den Streifen) · \`${st("sieh")}\` nach jedem Speichern, das Bild artifacts/werkbank/studio-<tür>.jpg (Vorher · Nachher · Referenz, UMRISS · MASSE · FARBE ΔE00) · lesen · eval · bild · welt · tausch · ende`, // prettier-ignore
        `SICHTEN (--sichten "name=ort>ziel", die Reihe und das Maß lesen sie beim Namen): ${[...sichten.values()].join(" · ") || "keine — ein Kommentar name=x,y,z>x,y,z im Studio legt eine"}`, // prettier-ignore
        `MASSE des Bogens (--mass "@name"): ${masse.join(" · ") || "-"}`,
        `WO DU BAUST, WAS FEHLT: das Gesetz als reine Funktion in seinem Kern (${kern || `ein neuer ${name}-core.js`}), die Fähigkeit des Studios als Funktion an seiner Oberfläche in worlds/${name}/${haupt}, ein Maß, das dich besser machte, in scripts/lib/referenz-bogen.cjs MASSE — dann \`${st("sieh")}\``, // prettier-ignore
    ].join("\n");
}
// die Worte, die `studio <name> reihe` liest (die Reihe hier, Tür und Gerät der Werkbank) — jedes andere verweigert beim Namen
const REIHE_WORTE = new Set(["tuer", "geraet", "gast-hier", "query", "wort", "werk", "fov", "nach", "mass", "rahmen", "stoff", "kopf", "sicht-neu", "uhr", "jahr", "welt", "sichten", "neben", "feld", "fahrt", "stelle", "port", "datei", "gast", "stand", "meister"]); // prettier-ignore
// DAS STUDIO AM FREIEN GERÄT (werkzeug1, Schöpfer 11.12.: „immer noch alle Macher auf der OMEN … die Last über die beiden Geräte
// verteilt“): bis hier fuhr jedes Studio blind an die Heim-Tür (fernHost), die Radeon trug 0 Halter, die OMEN 108 s je sieh, p95 1 575 ms.
// Die Wahl ist eine reine Funktion der Last beider Geräte: Studio-Halter + Bildzeit/33 ms; gleich → das Gerät des Rufers.
// Band: Azar, Broder, Karlin & Upfal 1999 / Mitzenmacher 2001 — der leichtere Behälter: Maximallast log n/log log n → log log n/log 2 + O(1)
const STUDIO_ORT = Object.freeze({ bildMs: 33, oeffnen: Object.freeze(["oeffne", "reihe"]), merkMs: 3 * 3600e3, hier: "@hier" });
const studioLastZahl = (l) => (l ? (l.studios || 0) + (Number.isFinite(l.p95) ? l.p95 / STUDIO_ORT.bildMs : 0) : Infinity);
// (rein) erzwungen: Rechner (--geraet) | null (--gast-hier) | undefined · heim: Rechner der Heim-Tür | null · verb · eigenHier: ein Halter
// dieses Baums steht hier · heimHatte: das Studio wurde an der Heim-Tür geöffnet (Geschichte) · last {hier, heim} → { fern, grund }
// fern: undefined = der Weg ohne Heim (die Tür dieses Geräts) · null = Gast-Baum an diesem Gerät · Rechner = über den Raum dorthin
// (A138 platz6) heimFolgtNicht: der Grund, warum die Heim-Tür der Linie nicht folgt (brief.cjs tuerFolgtNicht) | null — dann rechnet das
// Studio an diesem Gerät, auch wenn sein Halter dort geöffnet wurde (Koordinator 14.12.: Zug und Probe an der GTX, 46 Köpfe hinter welt)
function studioGeraetWahl({ erzwungen, heim, verb, eigenHier, heimHatte, last, heimFolgtNicht = null }) {
    if (erzwungen !== undefined) return { fern: erzwungen, grund: erzwungen ? `--geraet ${erzwungen}` : "--gast-hier" };
    if (!heim) return { fern: undefined, grund: "die Heim-Tür steht an diesem Gerät" };
    if (heimFolgtNicht) return { fern: null, grund: `${heimFolgtNicht} — fällt aus der Wahl, das Studio rechnet an diesem Gerät` };
    if (eigenHier) return { fern: null, grund: "der Halter des Baums steht hier — seine Tür bleibt" };
    if (heimHatte) return { fern: heim, grund: `der Halter wurde an ${heim} geöffnet — seine Tür bleibt` };
    const h = studioLastZahl(last && last.hier), f = studioLastZahl(last && last.heim); // prettier-ignore
    const zahl = `Last hier ${Number.isFinite(h) ? h.toFixed(1) : "?"} · ${heim} ${Number.isFinite(f) ? f.toFixed(1) : "?"}`;
    if (!STUDIO_ORT.oeffnen.includes(verb)) return { fern: null, grund: `kein Halter an ${heim} gemerkt, ${verb} sucht ihn hier · ${zahl}` }; // prettier-ignore
    return f < h ? { fern: heim, grund: `${heim} ist freier · ${zahl}` } : { fern: null, grund: `dieses Gerät ist frei${f === h ? " (gleich → das Gerät des Rufers)" : ""} · ${zahl}` }; // prettier-ignore
}
// (rein) DAS WERK DER ZEILE AM GRIFF (A136 platz1; Hartley & Zisserman 2004: ein Abgleich gilt nur zwischen Bildern DESSELBEN Objekts —
// A129 zeigte 1 von 1 Streifen den Wolf neben dem Frischling, 43 % gedeckt): g · verb reihe|sieh · worte/werk der Wahl · reihe = die
// gemerkte Reihe der Tür → { absage } — die Wahl des Machers (grund, feuchte, krume …) reist in `--query` daneben, nie darüber
function werkDerZeileWahl(g, { verb, name = "<name>", worte = null, werk = null, reihe = null } = {}) {
    if (!g) return { absage: null };
    const ES = require("./entwurf-saug.cjs");
    const ruf = `\`studio ${name} reihe --nach "…"\` ohne --wort/--werk (der Halter stellt entwurf_${g}), deine Wahl daneben mit \`--query grund=…&feuchte=…&krume=…\``; // prettier-ignore
    if (verb === "reihe") {
        const fremdWort = worte && worte.length && !worte.some((w) => ES.gegenstandPasst(g, w)) ? worte.join(",") : null;
        const werkWort = werk ? [werk.kind, werk.preset, werk.art].filter(Boolean).join(" ") : "";
        const fremdWerk = werk && !ES.gegenstandPasst(g, werkWort) ? werkWort || JSON.stringify(werk) : null;
        if (fremdWort || fremdWerk) return { absage: `studio ${name} reihe: die Zeile trägt Werk ${g}, die Wahl stellt „${fremdWort || fremdWerk}“ — ein anderes Ding ist an dieser Zeile kein Bild: ${ruf}` }; // prettier-ignore
    }
    if (verb === "sieh" && reihe && reihe.werkDerZeile !== g) {
        const w = reihe.bedingung && reihe.bedingung.wahl ? reihe.bedingung.wahl.werk : null;
        return { absage: `studio ${name} sieh: die Reihe der Tür steht ohne das Werk der Zeile (${reihe.werkDerZeile ? "Werk " + reihe.werkDerZeile : "kein Werk"}${w ? ", zeigt „" + w + "“" : ""}) — ihr Streifen wäre ein fremdes Motiv neben Werk ${g}: erst ${ruf}` }; // prettier-ignore
    }
    return { absage: null };
}
function werkDerZeileSelbsttest() {
    const f = [], W = werkDerZeileWahl, wolf = { werkDerZeile: null, bedingung: { wahl: { werk: "kreatur wolf Same 0" } } }; // prettier-ignore
    if (!/wolf/.test(W("zerfall", { verb: "reihe", worte: ["wolf"] }).absage || "")) f.push("werkDerZeileWahl: --wort wolf an Werk zerfall ist keine Absage");
    if (!/wolf/.test(W("zerfall", { verb: "reihe", werk: { kind: "kreatur", preset: "wolf" } }).absage || "")) f.push("werkDerZeileWahl: --werk wolf an Werk zerfall ist keine Absage"); // prettier-ignore
    if (!/kreatur wolf/.test(W("zerfall", { verb: "sieh", reihe: wolf }).absage || "")) f.push("werkDerZeileWahl: sieh an der Wolf-Reihe (A129) ist keine Absage");
    if (W("zerfall", { verb: "reihe", worte: ["entwurf_zerfall"] }).absage || W("zerfall", { verb: "reihe" }).absage) f.push("werkDerZeileWahl: die Wahl des Werks ist eine Absage"); // prettier-ignore
    if (W("zerfall", { verb: "sieh", reihe: { werkDerZeile: "zerfall" } }).absage || W(null, { verb: "reihe", worte: ["wolf"] }).absage) f.push("werkDerZeileWahl: eine Reihe des Werks oder eine Zeile ohne Werk ist eine Absage"); // prettier-ignore
    return f;
}
function studioGeraetWahlSelbsttest() {
    const f = [], W = (x) => studioGeraetWahl({ heim: "OMEN", verb: "reihe", eigenHier: false, heimHatte: false, ...x });
    const frei = { studios: 0, p95: 20 }, voll = { studios: 3, p95: 60 };
    if (W({ last: { hier: frei, heim: voll } }).fern !== null) f.push("studioGeraetWahl: Radeon frei, OMEN voll → nicht Radeon");
    if (W({ last: { hier: voll, heim: frei } }).fern !== "OMEN") f.push("studioGeraetWahl: Radeon voll, OMEN frei → nicht OMEN");
    if (W({ erzwungen: "OMEN", last: { hier: frei, heim: voll } }).fern !== "OMEN" || W({ erzwungen: null, last: { hier: voll, heim: frei } }).fern !== null) f.push("studioGeraetWahl: --geraet/--gast-hier zwingt nicht"); // prettier-ignore
    if (W({ last: { hier: frei, heim: frei } }).fern !== null) f.push("studioGeraetWahl: gleich → nicht das Gerät des Rufers");
    if (W({ last: { hier: frei, heim: null } }).fern !== null) f.push("studioGeraetWahl: Heim-Last unbekannt → nicht hier");
    if (W({ heimHatte: true, last: { hier: frei, heim: voll } }).fern !== "OMEN" || W({ eigenHier: true, last: { hier: voll, heim: frei } }).fern !== null) f.push("studioGeraetWahl: die Tür eines Halters wandert"); // prettier-ignore
    if (W({ heim: null, last: {} }).fern !== undefined) f.push("studioGeraetWahl: ohne fremde Heim-Tür nicht der Weg dieses Geräts");
    // (A138) die Heim-Tür hinter der Linie trägt kein Studio — auch nicht ihr eigener Halter, auch nicht bei freier Last; Mutante „tote Tür gewählt“
    const tot = "GTX :4490 folgt der Linie nicht: ihre Welt lebt nicht (Kopf f2f4af7f6d)";
    const wt = W({ heim: "GTX", heimHatte: true, heimFolgtNicht: tot, last: { hier: voll, heim: frei } });
    if (wt.fern !== null || !/folgt der Linie nicht.*fällt aus der Wahl/.test(wt.grund) || W({ heim: "GTX", heimHatte: true, last: { hier: voll, heim: frei } }).fern !== "GTX") f.push(`studioGeraetWahl: die tote Heim-Tür GTX wurde gewählt → ${wt.fern} (${wt.grund})`); // prettier-ignore
    const B = require("./brief.cjs"), gt = (welt, lebt) => B.tuerAusGedaechtnis(B.tuerGedaechtnis({ studios: [], leistung: { p95: 20 }, welt, lebt }, 1e6 - 5000), 1e6, "GTX").akt; // prettier-ignore
    const L = (akt, linie) => studioLastAusBlatt({ welt: { akt: B.tuerGedaechtnis({ studios: [], welt: "b862efc7ab", lebt: true }, 1e6 - 5000) }, fremd: { GTX: { akt } } }, "GTX", "gast-x", 1e6, [], linie); // prettier-ignore
    if (!/lebt nicht/.test(L(gt("f2f4af7f6d", false), null).folgtNicht || "") || L(gt("b862efc7ab", true), { linie: "b862efc7ab", zeiten: [] }).folgtNicht) f.push("studioLastAusBlatt: das Gedächtnis der Heim-Tür urteilt das Folgen falsch"); // prettier-ignore
    // (A25) die Last hier kommt aus dem Gedächtnis der eigenen Tür: frisch → p95 und die Halter, alt → unbekannt (Last ∞) und der Fehler beim Namen
    const G = require("./brief.cjs").tuerGedaechtnis, jetzt = 1e6; // prettier-ignore
    const blatt = (um, dort = { studios: ["gast-a", "gast-b"] }, hier = { studios: ["gast-z"] }) => ({ welt: { akt: G({ leistung: { p95: 66 }, ...hier }, um) }, fremd: { OMEN: { akt: G({ leistung: { p95: 33 }, fremd: [{ baum: "gast-a" }, { baum: "gast-b" }], ...dort }, jetzt) } } }); // prettier-ignore
    const frisch = studioLastAusBlatt(blatt(jetzt - 5000), "OMEN", "gast-b", jetzt), alt = studioLastAusBlatt(blatt(jetzt - 4 * 60e3), "OMEN", "gast-b", jetzt); // prettier-ignore
    if (frisch.hier.p95 !== 66 || frisch.hier.alterS !== 5 || frisch.hier.studios !== 1 || frisch.heim.p95 !== 33 || frisch.heim.studios !== 1 || frisch.fehler || frisch.nerv || frisch.eigenHier) f.push("studioLastAusBlatt: das frische Gedächtnis trägt die Last nicht"); // prettier-ignore
    if (alt.hier !== null || !/alt/.test(alt.fehler || "")) f.push("studioLastAusBlatt: ein altes Gedächtnis zählt als Last hier");
    // (A22c platz1) der eigene Halter hier steht im Gedächtnis (kein Ruf an 20 Türen): sein Gast-Baum → eigenHier
    if (!studioLastAusBlatt(blatt(jetzt, undefined, { studios: ["gast-b"] }), "OMEN", "gast-b", jetzt).eigenHier) f.push("studioLastAusBlatt: der Halter des Baums im Gedächtnis hier zählt nicht als eigener"); // prettier-ignore
    // (A25 platz1) die Tausch-Gäste dort sind keine Studio-Halter: `fremd` mit zwei Gast-Bäumen, `studios` leer → 0
    if (studioLastAusBlatt(blatt(jetzt, { studios: [] }), "OMEN", "gast-x", jetzt).heim.studios !== 0) f.push("studioLastAusBlatt: ein Tausch-Gast zählt als Studio-Halter"); // prettier-ignore
    // der Nerv studio-herde: ein Gedächtnis ohne Zählung feuert und zählt als unbekannt (dort wie hier), mit Zählung schweigt er
    const blind = studioLastAusBlatt(blatt(jetzt, { studios: undefined }, { studios: undefined }), "OMEN", "gast-x", jetzt);
    if (!/studio-herde/.test(blind.nerv || "") || blind.heim !== null || blind.hier !== null) f.push("studioHerdeNerv: ein Gedächtnis ohne Zählung zählt 0 Halter"); // prettier-ignore
    // Dahlin: die Öffnungen dorthin (und hier) NACH dem Stand des Gedächtnisses zählen, die davor stecken schon in seiner Zahl
    const oe = [{ host: "OMEN", um: jetzt + 1, baum: "p" }, { host: "OMEN", um: jetzt - 1, baum: "q" }, { host: "andere", um: jetzt + 1, baum: "r" }, { host: STUDIO_ORT.hier, um: jetzt + 1, baum: "s" }]; // prettier-ignore
    const gedeutet = studioLastAusBlatt(blatt(jetzt, { studios: [] }, { studios: [] }), "OMEN", "gast-x", jetzt, oe);
    if (gedeutet.heim.studios !== 1 || gedeutet.hier.studios !== 1) f.push("studioLastAusBlatt: die Öffnungen seit dem Stand zählen nicht (oder doppelt)"); // prettier-ignore
    // drei Macher nacheinander zwischen zwei Ständen, p95 hier 64 · dort 48 (gemessen 12.12.): mit Deutung Differenz ≤ 1, ohne sie die Herde 3
    const macher = (deuten) => {
        const dort = G({ leistung: { p95: 48 }, studios: [] }, jetzt - 10e3), oe = []; // prettier-ignore
        for (let i = 0; i < 3; i++) {
            const b = { welt: { akt: G({ leistung: { p95: 64 }, studios: [] }, jetzt - 5000) }, fremd: { OMEN: { akt: dort } } };
            const w = studioGeraetWahl({ heim: "OMEN", verb: "reihe", last: studioLastAusBlatt(b, "OMEN", `gast-m${i}`, jetzt, deuten ? oe : []) }); // prettier-ignore
            oe.push({ host: w.fern === "OMEN" ? "OMEN" : STUDIO_ORT.hier, um: jetzt - 1000 + i, baum: `m${i}` });
        }
        const hin = oe.filter((o) => o.host === "OMEN").length;
        return Math.abs(hin - (oe.length - hin));
    };
    if (macher(true) > 1 || macher(false) !== 3) f.push(`studioLastAusBlatt: drei Macher — Differenz ${macher(true)} (Soll ≤ 1), ohne Deutung ${macher(false)} (die Herde, Soll 3)`); // prettier-ignore
    return f;
}
// die Geschichte der Wahl: ein Öffnen an der Heim-Tür ist ein Ereignis mit Zeit, danach fahren sieh/tausch/ende seines Baums dorthin
const studioOrtDatei = () => path.join(require("os").tmpdir(), `werkbank-studio-ort-${path.basename(root)}.json`);
// (A25) DIE WAHL RUFT KEINE WELT (kube-scheduler 2024: filtern und werten aus dem Cache des Informers, kein API-Ruf je Pod): die Last
// beider Geräte steht im Wunden-Blatt — hier `welt.akt` (das Gedächtnis der eigenen Tür, buch-wache `schreibeWunden`), dort `fremd[heim].akt`;
// DIE WAHL RUFT AUCH KEINE STUDIO-TÜR (platz1, A22c): die Halter hier zählt derselbe Wächter in jedem Abgleich (`studios` im Gedächtnis,
// buch-wache studioPoll) — bis hier rief jeder Studio-Zug die 20 Türen 4470–4489 selbst (Frist 800 ms; eine geschlossene Tür antwortet
// unter Windows erst nach ≈ 2 s SYN-Wiederholung, Stenberg 2024: 505 ms je Wiederholung) — die Wahl kostete 0,2–0,8 s je Zug
// (rein) das Wunden-Blatt + die lebenden Halter hier → die Last beider Geräte; fehlt das Gedächtnis hier oder ist es alt, zählt seine
// Bildzeit nicht (p95 null) und `fehler` nennt es beim Namen (`tuerAusGedaechtnis`, Schwelle 3 Abgleiche)
// DIE HALTER DORT SIND STUDIO-HALTER (platz1, A25): bis hier zählte die Wahl die Gast-Bäume der TAUSCH-Halter (`fremd` = lebendeHalter der
// Welt) — ein Studio dort stand fast nie darin, die Wahl sah dort 0 und schickte bei p95 64 ↔ 48 ms jeden Macher an die Heim-Tür (3 von 3).
// Jetzt zählt der Wächter dort seine Studio-Türen (`studios` im Gedächtnis), und die Wahl deutet die alte Zahl: + die Öffnungen dieses
// Geräts dorthin seit ihrem Stand (die Ort-Blätter). Band: Mitzenmacher 2000 (IEEE TPDS 11:6–20) — alte Last ohne Deutung treibt die
// Herde zum scheinbar leichtesten Ort bis zum nächsten Stand; Dahlin 1998 (UT TR98-20) — alte Last + die eigenen Zuweisungen seither.
// Nerv studio-herde (rein): ein Gedächtnis dort ohne Zählung → Zeile beim Namen (die Wahl sähe dort 0), mit Zählung → null
const studioHerdeNerv = (heim, dort) => (dort && !Array.isArray(dort.studios) ? `NERV studio-herde: das Gedächtnis der Tür ${heim} trägt keine Zahl ihrer Studio-Halter (Schwelle: eine Zählung je Abgleich, A25) — die Wahl sähe dort 0 Halter und schickte jeden Macher hin (Herde, Mitzenmacher 2000); ${heim} zählt als unbekannt · Täter scripts/lib/werkbank-buch-wache.cjs abgleich (der Wächter dort trägt alten Code)` : null); // prettier-ignore
// (rein) oeffnungen: [{host, um, baum}] aus den Ort-Blättern dieses Geräts (studioOrtDatei je Baum; host STUDIO_ORT.hier = hier geöffnet)
// → { hier, heim, eigenHier, fehler, nerv } — hier/heim null = unbekannt (die Wahl zählt sie wie eine schweigende Tür: Last ∞)
// (A138) `linie` { linie, zeiten } für den Weltkopf der Heim-Tür (welt-boot.cjs linieDesRufers; undefined = der Rufer fragt git selbst)
// → `folgtNicht`: der Grund, warum die Heim-Tür der Linie nicht folgt | null
function studioLastAusBlatt(blatt, heim, meinGast, jetzt, oeffnungen = [], linie) {
    const B = require("./brief.cjs"), b = blatt || {}; // prettier-ignore
    const hierG = B.tuerAusGedaechtnis(b.welt && b.welt.akt, jetzt, "dieses Gerät");
    const dort = b.fremd && b.fremd[heim] ? B.tuerAusGedaechtnis(b.fremd[heim].akt, jetzt, heim).akt : null;
    const ich = new Set([meinGast, String(meinGast).replace(/^gast-/, "")]);
    const p95 = (a) => (a && a.leistung && Number.isFinite(a.leistung.p95) ? a.leistung.p95 : null);
    const last = (g, host) => {
        if (!g || !Array.isArray(g.studios)) return null;
        const gezaehlt = new Set(g.studios.filter((s) => s && !ich.has(s))).size;
        const seither = oeffnungen.filter((o) => o && o.host === host && o.um > g.um && !ich.has(o.baum)).length;
        return { studios: gezaehlt + seither, gezaehlt, seither, p95: p95(g), alterS: Number.isFinite(g.alterS) ? g.alterS : null };
    };
    const nerv = [studioHerdeNerv(heim, dort), studioHerdeNerv("dieses Gerät", hierG.akt)].filter(Boolean).join(" · ") || null;
    const eigenHier = !!(hierG.akt && Array.isArray(hierG.akt.studios) && hierG.akt.studios.some((s) => ich.has(s)));
    const L = linie !== undefined ? linie : dort && typeof dort.welt === "string" ? require("./welt-boot.cjs").linieDesRufers(dort.welt) : null; // prettier-ignore
    const folgtNicht = dort ? B.tuerFolgtNicht(dort, heim, L) : null;
    return { hier: last(hierG.akt, STUDIO_ORT.hier), heim: last(dort, heim), eigenHier, fehler: hierG.fehler || null, nerv, folgtNicht };
}
// die Ort-Blätter aller Bäume dieses Geräts (jüngstes Öffnen je Baum, STUDIO_ORT.merkMs) → [{host, um, baum}]
function studioOeffnungenLesen(jetzt) {
    const dir = require("os").tmpdir(), aus = [];
    for (const n of fs.readdirSync(dir).filter((x) => /^werkbank-studio-ort-.+\.json$/.test(x))) {
        try {
            const o = JSON.parse(fs.readFileSync(path.join(dir, n), "utf8"));
            if (o && o.host && jetzt - o.um < STUDIO_ORT.merkMs) aus.push({ host: o.host, um: o.um, baum: n.slice(20, -5) });
        } catch {} // prettier-ignore
    }
    return aus;
}
function studioLastLesen(heim) {
    const meinGast = `gast-${path.basename(root)}`; // der Gast-Baum, den studioGastBaum (werkbank-reflex-start.cjs) für diesen Baum anlegt
    let blatt = null;
    try { blatt = JSON.parse(fs.readFileSync(path.join(require("os").tmpdir(), require("./brief.cjs").TUER_GED.blatt), "utf8")); } catch {} // prettier-ignore
    const jetzt = Date.now();
    const { hier, heim: dort, eigenHier, fehler, nerv, folgtNicht } = studioLastAusBlatt(blatt, heim, meinGast, jetzt, studioOeffnungenLesen(jetzt)); // prettier-ignore
    const zahl = (l) => (l ? `${l.gezaehlt} gezählt + ${l.seither} seither geöffnet` : "unbekannt");
    const zeile = `Rufe 0 Türen · Halter hier ${zahl(hier)}${dort !== undefined ? ` · ${heim} ${zahl(dort)}` : ""} · Last hier ${hier ? `aus dem Gedächtnis (${hier.alterS} s)` : `unbekannt: ${fehler || "das Gedächtnis zählt keine Halter"}`}`; // prettier-ignore
    return { eigenHier, last: { hier, heim: dort }, folgtNicht, zeile: [nerv, zeile].filter(Boolean).join(" · ") };
}
async function studioGeraetWaehlen(verb) {
    const erzwungen = hat("gast-hier") ? null : argv.includes("--geraet") ? fernHost() || undefined : undefined;
    const heim = erzwungen === undefined ? fernHost() : null;
    if (erzwungen !== undefined || !heim) return studioGeraetWahl({ erzwungen, heim });
    let gemerkt = null;
    try { gemerkt = JSON.parse(fs.readFileSync(studioOrtDatei(), "utf8")); } catch {} // prettier-ignore
    const heimHatte = !!(gemerkt && gemerkt.host === heim && Date.now() - gemerkt.um < STUDIO_ORT.merkMs) && !STUDIO_ORT.oeffnen.includes(verb);
    const { eigenHier, last, zeile, folgtNicht } = studioLastLesen(heim);
    // ein Öffnen hier ist Geschichte wie eines dort (Ort-Blatt `@hier`): es trägt den eigenen Halter, bis der Wächter ihn zählt (≤ 1 Abgleich)
    const hierGeoeffnet = !!(gemerkt && gemerkt.host === STUDIO_ORT.hier && Date.now() - gemerkt.um < STUDIO_ORT.merkMs);
    const w = studioGeraetWahl({ heim, verb, eigenHier: eigenHier || (hierGeoeffnet && !STUDIO_ORT.oeffnen.includes(verb)), heimHatte, last, heimFolgtNicht: folgtNicht }); // prettier-ignore
    w.grund += ` · ${zeile}`;
    if (STUDIO_ORT.oeffnen.includes(verb)) fs.writeFileSync(studioOrtDatei(), JSON.stringify({ host: w.fern || STUDIO_ORT.hier, um: Date.now() }));
    else if (verb === "ende") fs.rmSync(studioOrtDatei(), { force: true });
    return w;
}
async function studioBefehl(a) {
    // (A21) `studio <name> hilfe` ist Text aus den Dateien, an jedem Gerät, vor jeder Tür
    if (a[1] === "hilfe") return console.log(studioHilfe(a[0]));
    // KEIN PARAMETER FÄLLT STILL (platz9, A21a): ein Wort, das die Reihe nicht kennt, verweigert beim Namen, hier vor jeder Tür — sonst
    // stünde die Reihe bei der Vorgabe der Bühne und Vorher gleich Nachher sähe aus wie ein Werk
    const fremd = a[1] !== "reihe" ? [] : argv.filter((s) => /^--[a-z]/.test(s)).map((s) => s.slice(2).split("=")[0]).filter((k) => !REIHE_WORTE.has(k)); // prettier-ignore
    // (platz7 A150) ein verschriebenes Wort antwortet mit der EINEN richtigen Zeile, nie mit der ganzen Liste
    if (fremd.length) throw new Absage(`studio reihe: --${fremd.join(", --")} kennt die Reihe nicht — gemeint: ${fremd.map((k) => "--" + studioNaechstes(k, [...REIHE_WORTE])).join(" · ")} (\`studio ${a[0]} hilfe\` nennt alle)`, { hilfe: "" }); // prettier-ignore
    // DAS STUDIO WANDERT MIT DER WELT (tuer3): arbeitet der Baum an einem anderen Gerät (Heim-Tür oder `--geraet`), öffnet es dort
    // DER CODE AUS DER DATEI (platz6, C61; FUND 4fd46908dc · 7cec16d480 · e29a92eeb3): Windows PowerShell 5.1 streicht jedes " in einem
    // Argument an ein natives Programm — `studio <n> eval 'x = "a"'` kam als SyntaxError an, jeder schreibende Code mit Text fiel;
    // `eval|lesen <datei.js>` liest ihn hier, bevor er an Tür oder Raum reist
    if ((a[1] === "eval" || a[1] === "lesen") && studioCodeDatei(a[2])) {
        const i = process.argv.indexOf(a[2]);
        a[2] = fs.readFileSync(path.resolve(a[2]), "utf8");
        if (i >= 0) process.argv[i] = a[2];
    }
    // DAS WERK DER ZEILE (A133): trägt die belegte Zeile das Feld „Werk <g>“ und nennt die Reihe keine Referenz, steht sie neben
    // artifacts/entwurf/<g>/bild.jpg — der Halter stellt dann entwurf_<g> selbst auf die Bühne (A129 zeigte ≈ 20 Streifen den Wolf)
    // (A136 platz1) das Werk reist als `werkDerZeile` zum Halter: er stellt entwurf_<g> in JEDEM Zug, auch neben einem eigenen Foto und
    // mit `--nach`; eine fremde Wahl (`--wort wolf`, `--werk {kind:"wolf"}`) und ein `sieh` an einer Reihe ohne das Werk sind eine Absage
    // (platz5 A134) aus der Zeile des Laufs (brief.cjs werkDerZeile), nie aus dem Feld des Briefs und nie still null: fehlt die Zeile, Absage
    const werkDerZeile = (a[1] === "reihe" || a[1] === "sieh") && autorName() ? require("./brief.cjs").werkDerZeile(root, autorName()) : null; // prettier-ignore
    if (werkDerZeile) {
        const ref = `artifacts/entwurf/${werkDerZeile}/bild.jpg`;
        if (!fs.existsSync(path.join(root, ref))) throw new Absage(`studio reihe: die Zeile nennt Werk ${werkDerZeile}, ${ref} fehlt`);
        const reiheDa = a[1] === "sieh" ? (() => { try { return JSON.parse(fs.readFileSync(ablage(`studio-${STUDIO_TUER}.reihe.json`), "utf8")); } catch { return null; } })() : null; // prettier-ignore
        const W = werkDerZeileWahl(werkDerZeile, { verb: a[1], name: a[0], worte: opt("--wort") != null ? String(opt("--wort")).split(",").filter(Boolean) : null, werk: opt("--werk") != null ? JSON.parse(opt("--werk")) : null, reihe: reiheDa }); // prettier-ignore
        if (W.absage) throw new Absage(W.absage);
        if (a[1] === "reihe" && !argv.includes("--neben")) {
            for (const L of new Set([argv, process.argv])) L.push("--neben", ref);
            console.error(`WERK DER ZEILE ${werkDerZeile} · --neben ${ref}`);
        } else if (a[1] === "reihe") console.error(`WERK DER ZEILE ${werkDerZeile} · der Halter stellt entwurf_${werkDerZeile}, dein --neben bleibt daneben`); // prettier-ignore
    }
    if (a[0] && a[1] !== "hilfe") {
        const w = await studioGeraetWaehlen(a[1] || "oeffne");
        rufGlied("Wahl");
        if (w.fern !== undefined) console.error(`STUDIO-ORT ${w.fern || "dieses Gerät"} · ${w.grund}`);
        if (w.fern !== undefined) return studioFern(w.fern, a);
    } else if (fernHost() || hat("gast-hier")) return studioFern(fernHost(), a); // die Liste der Halter bleibt an der Heim-Tür
    const [name, verb = "oeffne"] = a;
    const lebtAn = (t) => studioAkt(t);
    // der Zug am Werktisch ist Kontakt des Machers (fluss 31, `prozessWunden` „baut an der Welt statt am Werktisch“): EIN freier Ruf an die
    // Hauptwerkbank (`/schritt` steht in TUER_FREI, nie in der Reihe), ohne zu warten
    // (platz5 A134) `sieh` ruft erst NACH seinem Bild, mit Datei und Urteil — ein Ruf, und die Kachel trägt das Bild
    if (name && ["reihe", "tausch"].includes(verb) && autorName())
        try {
            werkbankRuf(studioMeister(), "/schritt", { studio: name }, AbortSignal.timeout(2000)).catch(() => {});
        } catch (e) {
            /* ohne Hauptwerkbank: der Werktisch arbeitet trotzdem */
        }
    if (!name) {
        const z = [];
        for (let t = STUDIO_TUEREN.von; t <= STUDIO_TUEREN.bis; t++) {
            const s = await lebtAn(t);
            if (!s) continue;
            const zs = studioZustand(s, studioLetzteZeile(s.baum || "", t));
            z.push(`STUDIO :${t} ${s.studio || "-"} · Baum ${s.baum || "?"} · Zug ${s.zug}${s.alterS != null ? ` vor ${s.alterS} s` : ""}${s.fehler ? ` · ${s.fehler} FEHLER: ${s.ersterFehler}` : ""}${zs.text ? ` · ${zs.text}` : ""} · Halter ${s.pid} · Slave der Werkbank :${s.meister}${zs.tot ? ` — \`studio ${s.studio || "<name>"} ende --tuer ${t}\` löst ihn ab` : ""}`); // prettier-ignore
        }
        // DIESELBE Liste aus der Seite (die Leiste der Werkstatt): jeder Reiter, auch der des Spielers — neben der Reihe der Tür (`/lesen`)
        let meister = null;
        try {
            meister = studioMeister();
        } catch {}
        const l = meister ? await werkbankRuf(meister, "/lesen", { code: "return typeof r._werkstattListe === 'function' ? r._werkstattListe() : null" }, undefined, null, STUDIO_HIER).catch((e) => ({ fehler: e.message })) : null; // prettier-ignore
        if (l && Array.isArray(l.ergebnis)) for (const x of l.ergebnis) z.push(`REITER :${meister} ${x.name} · ${x.baum ? (x.macher ? x.macher + " · " : "") + x.baum : "Welt"} · Zug ${x.zug ?? "-"} · ${x.urteil || "ohne Urteil"}${x.sek != null ? " " + x.sek + " s" : ""}${x.vorn ? " · VORN" : ""}${x.lebt ? "" : " · ruht (Rahmen frei)"}`); // prettier-ignore
        else if (meister) z.push(`REITER :${meister} — die Liste der Werkstatt kam nicht (${(l && (l.fehler || JSON.stringify(l.ergebnis))) || "?"})`);
        return console.log(z.length ? z.join("\n") : `STUDIO: kein Slave an den Türen ${STUDIO_TUEREN.von}–${STUDIO_TUEREN.bis}`);
    }
    const ruf = (b) => studioRuf(STUDIO_TUER, "/studio", b);
    const lebt = () => lebtAn(STUDIO_TUER);
    if (verb === "ende") {
        // den Slave eines ANDEREN Baums löst nur ab, wer ihn tot findet (TOT · HÄNGT) — ein lebender gehört seinem Macher
        const s = await lebt();
        const zs = s ? studioZustand(s, studioLetzteZeile(s.baum || "", STUDIO_TUER)) : null;
        if (s && s.baum && s.baum !== path.basename(root) && !zs.tot) throw new Absage(`studio ${name} ende: die Tür :${STUDIO_TUER} hält das lebende Studio ${s.studio || "-"} des Baums ${s.baum} (Halter ${s.pid}${zs.text ? ", " + zs.text : ""}) — es gehört seinem Macher`); // prettier-ignore
        const x = await studioAbloesen(STUDIO_TUER, `ende vom Rufer ${process.pid}${zs && zs.tot ? " — " + zs.text : ""}`);
        if (!x) return console.log(`STUDIO: an der Tür :${STUDIO_TUER} hält kein Halter — nichts offen`);
        return console.log(`STUDIO ${x.war.studio || "-"} geschlossen (Halter ${x.war.pid} ${x.wie}, ${(x.ms / 1000).toFixed(1)} s; sein Reiter in der Werkstatt der Welt schließt; die Welt bleibt)`); // prettier-ignore
    }
    if (!["oeffne", "reihe", "sieh", "eval", "lesen", "bild", "tausch", "welt", "entwurf"].includes(verb)) throw new Absage(`studio: das Verb „${verb}“ kennt der Griff nicht — gemeint: \`studio ${name} ${studioNaechstes(verb, ["hilfe", "oeffne", "reihe", "sieh", "welt", "eval", "lesen", "bild", "tausch", "entwurf", "ende"])}\``, { hilfe: "" }); // prettier-ignore
    studioSeite(name);
    const t0 = Date.now();
    // `sieh [--ohne-welt]`: der Zug und das Urteil der Welt · `welt`: der Impuls von Hand (auch ein Kern des Bodens, nie ein kaltes Buch)
    if (verb === "sieh" || verb === "welt") {
        const s = await lebt();
        if (!s) throw new Absage(`studio ${name} ${verb}: an der Tür :${STUDIO_TUER} hält kein Halter — erst \`studio ${name} reihe …\``);
        // (platz6, A21a) der Zug an der Tür eines ANDEREN Baums ist nicht meiner — `sieh` · `welt` fragten nie, wem der Halter gehört
        if (s.baum && s.baum !== path.basename(root)) throw new Absage(`studio ${name} ${verb}: an der Tür :${STUDIO_TUER} hält der Baum ${s.baum} sein Studio ${s.studio || "-"} (Halter ${s.pid}) — deine Tür mit \`--tuer 447x\`, \`studio\` nennt die besetzten`); // prettier-ignore
        const o = verb === "welt" ? await studioRuf(STUDIO_TUER, "/welt", {}) : await studioRuf(STUDIO_TUER, "/sieh", { ...(opt("--seit") != null ? { seit: Number(opt("--seit")) } : {}), ...(opt("--nach") != null ? { nach: String(opt("--nach")) } : {}), ohneWelt: hat("ohne-welt") }); // prettier-ignore
        if (o.fehler && typeof o.fehler === "string") throw new Error(`studio ${name} ${verb}: ${o.fehler}`);
        const zz = studioZugZeilen(o.zug);
        const noch = [...(o.offen ? [`  NOCH OFFEN nach ${Math.round(o.gewartetMs / 1000)} s: ein Zug fährt oder eine Änderung steht an — erneut \`sieh\``] : []), ...(o.weltOffen ? ["  DIE WELT URTEILT NOCH — erneut `sieh`"] : [])]; // prettier-ignore
        console.log([...zz.slice(0, -1), ...noch, zz[zz.length - 1]].join("\n")); // die letzte Zeile ist das Bild
        if (verb === "sieh") studioMotivAblegen(o.zug, zz.join("\n"));
        if (verb === "sieh" && autorName()) {
            const zeile = [zz[0], ...zz.filter((x) => /^\s*(MASS|BEFUND)/.test(x))].join(" · ");
            await Promise.resolve()
                .then(() => werkbankRuf(studioMeister(), "/schritt", { studio: name, sieh: true, bild: (o.zug && o.zug.bild) || null, zeile }, AbortSignal.timeout(2000))) // prettier-ignore
                .catch(() => {}); // ohne Hauptwerkbank: das Bild steht trotzdem in der Ausgabe
        }
        // (platz7 A150) liegt ein Bild, endet die Runde mit Exit 0: Befund, offene Welt und Rot sind Text in der Antwort
        if (!o.zug || !o.zug.bild) process.exitCode = 1;
        return;
    }
    const vorher = await lebt();
    // die Tür eines ANDEREN Baums ist nicht meine: sie gehört dem Macher, der dort arbeitet (sein Slave, sein Zug) — eine freie Tür nehmen
    if (vorher && vorher.baum && vorher.baum !== path.basename(root)) throw new Absage(`studio: an der Tür :${STUDIO_TUER} hält der Baum ${vorher.baum} sein Studio ${vorher.studio || "-"} (Halter ${vorher.pid}) — nimm eine freie Tür (\`--tuer ${STUDIO_TUEREN.von}…${STUDIO_TUEREN.bis}\`, \`studio\` nennt die besetzten)`); // prettier-ignore
    const zs = vorher ? studioZustand(vorher, studioLetzteZeile(path.basename(root), STUDIO_TUER)) : null;
    if (vorher && (vorher.code !== studioCode() || zs.tot)) {
        console.log(`STUDIO: der Halter ${vorher.pid} ${zs.tot ? zs.text : `fährt einen älteren Code als der Baum (${vorher.code || "ohne Stand"} ↔ ${studioCode()})`} — er wird abgelöst, ein neuer wacht`); // prettier-ignore
        const x = await studioAbloesen(STUDIO_TUER, zs.tot ? zs.text : "älterer Code");
        if (x) console.log(`STUDIO: Halter ${x.war.pid} ${x.wie} (${(x.ms / 1000).toFixed(1)} s)`);
    }
    if (!(await lebt())) {
        // der Slave braucht die Hauptwerkbank: steht sie nicht, EIN Satz mit der Start-Zeile — kein eigener Browser, kein Rückfall
        const meister = studioMeister();
        // (A39d) das Profil ist ein Pfad DIESES Geräts: gefragt wird seine Tür (`geraetStatus`), ein fremder Pfad ist sofort eine Absage
        const s = await require("./welt-boot.cjs").geraetStatus(meister).catch(() => null);
        const fremd = s && s.boot && s.boot.profil ? require("./welt-boot.cjs").profilHier(s.boot.profil, fs.existsSync, meister) : null;
        if (fremd) throw new Absage(`studio: ${fremd} — der Halter fände dort keinen Browser`);
        // eine Tür, die antwortet, ist eine Tür — auch wenn ihre Welt lädt (`statusSeite`); „keine Hauptwerkbank“ nur, wo keine antwortet
        if (s && !(s.boot && s.boot.profil)) throw new Error(`studio: die Tür :${meister} antwortet, nennt aber kein Profil ihres Browsers — ${JSON.stringify(s).slice(0, 200)}`); // prettier-ignore
        if (!s) throw new Absage(`studio: an der Tür :${meister} steht keine Hauptwerkbank — das Studio öffnet nur als Fenster in ihrem Browser; sie steht mit \`node scripts/werkbank.cjs start --echt --port ${meister}\``); // prettier-ignore
        const log = ablage(`studio-${STUDIO_TUER}.log`);
        ordnerFuer(log);
        const fd = fs.openSync(log, "a");
        // der Halter trägt den Namen des Rufers (`werkbankAutor`): sein Impuls steht an der Tür des Meisters als dessen Akt — ohne Namen
        // startet er nicht (studio3 6.12.: der Rückfall „studio“ stand an der GTX 3,0 h als Geist auf „K“)
        const halterAutor = autorName();
        if (!halterAutor) throw new Absage("studio: der Rufer trägt keinen Namen (weder `--autor` noch WERKBANK_AUTOR noch ein Zweig außerhalb der Linie) — der Halter spräche an der Tür als Geist; `WERKBANK_AUTOR=<dein name> node scripts/werkbank.cjs studio …`"); // prettier-ignore
        const kind = require("child_process").spawn(process.execPath, [WERKBANK, "studio", "--halter", "--tuer", String(STUDIO_TUER), "--meister", String(meister)], { cwd: root, detached: true, stdio: ["ignore", fd, fd], windowsHide: true, env: { ...process.env, WERKBANK_AUTOR: halterAutor } }); // prettier-ignore
        kind.unref();
        let tot = null;
        kind.once("exit", (c) => (tot = c));
        for (let n = 0; !(await lebt()); n++) {
            if (tot !== null || n > 360) throw new Error(`studio: der Halter stand nicht an der Tür :${STUDIO_TUER} (${tot !== null ? "endete mit " + tot : "90 s"}) — ${log}`); // prettier-ignore
            await sleep(250);
        }
    }
    // (A78b) `studio <name> entwurf <g>|--alle`: der Halter dieses Baums zeichnet Foto, Maske und zweites Foto (entwurfBild an SEINER Tür);
    // ohne offenes Studio öffnet er erst <name> — sein Reiter trägt das Fenster des Entwurfs
    if (verb === "entwurf") {
        const s = await lebt();
        if (!s || !s.studio) await ruf({ name, verb: "oeffne" });
        // WER WECKT, LÖST AB (platz5 A134; OMEN 14.12.: das Studio „bild“ eines Gast-Baums hielt :4471 nach `entwurf bild` 546 s mit
        // „Runtime.evaluate — der Browser antwortete nicht“, die Tür blieb für jeden anderen Baum zu): weckte dieser Ruf den Halter, öffnete er
        // das Studio, oder trägt der Halter das Wegwerf-Studio des Entwurfs („bild“, entwurfFern), schließt der Ruf ihn nach dem Foto
        const wegwerf = (!vorher || !s || !s.studio || s.studio === ENTWURF_STUDIO) && !hat("halten");
        try {
            return await studioEntwurfHier(a[2]);
        } finally {
            if (wegwerf) {
                const x = await studioAbloesen(STUDIO_TUER, `entwurf ${a[2] || "--alle"} fertig — wer weckt, löst ab`).catch((e) => ({ fehler: e.message }));
                console.error(x && x.fehler ? `STUDIO ${name} blieb an :${STUDIO_TUER} offen: ${x.fehler}` : `STUDIO ${name} an :${STUDIO_TUER} nach dem Entwurf geschlossen${x ? ` (Halter ${x.war.pid} ${x.wie}, ${(x.ms / 1000).toFixed(1)} s)` : ""}`); // prettier-ignore
            }
        }
    }
    // nur genannte Parameter reisen (`--query`, `--wort a,b`, `--werk '{"kind","preset","seed","ov"}'`); `--werk null` nimmt das Werk zurück
    const b = { name, verb };
    if (opt("--query") != null) b.query = String(opt("--query"));
    if (opt("--wort") != null) b.worte = String(opt("--wort")).split(",").filter(Boolean);
    if (opt("--werk") != null) b.werk = JSON.parse(opt("--werk"));
    if (verb === "eval" || verb === "lesen") b.code = a[2] || "";
    // DIE TAT DER WELT AUF DER BÜHNE (B13a): `--op '["lava",8,0,8]'` führt eine Feld-DSL-Op über den Leser des Spiels aus
    // (`dslRun`, stamm/feld-dsl.js) — die Klasse lava · berg · höhle wirkt im Studio als dieselbe Tat wie in der Welt, nie als
    // Zwilling des Werktischs; `--alter s` springt die Uhr der Bühne danach um s (die Tat altert wie nach einem Sprung der Welt)
    if (opt("--op") != null) b.op = JSON.parse(opt("--op"));
    if (opt("--alter") != null) b.alter = Number(opt("--alter"));
    const fov = () => {
        if (opt("--fov") == null) return undefined;
        const f = Number(opt("--fov"));
        if (!(f > 1 && f < 170)) throw new Absage(`studio: --fov in Grad (1–170) — „${opt("--fov")}“`);
        return f;
    };
    // DIE REFERENZ BEIM NAMEN (fluss 34, scripts/lib/referenz.cjs): `--neben <ordner>/<datei>` aus einem INDEX holt der Griff (Speicher
    // mit geprüftem sha256, sonst GET der freien Datei) — der Macher fasst keinen Pfad an
    const bildDatei = async (d) => {
        if (require("./referenz.cjs").istName(d)) return (await require("./referenz.cjs").hole(root, d)).pfad;
        const p = path.resolve(d);
        if (!studioBildArt(p)) throw new Absage(`studio: ${d} ist kein Bild (png, jpg, webp)`);
        if (!fs.existsSync(p)) throw new Absage(`studio: die Referenz ${p} fehlt`);
        return p;
    };
    if (verb === "reihe") {
        // DIE REIHE steht einmal: --nach (nach JEDEM Laden in der Seite) · --sichten · --fov · --neben (eine Referenz je Sicht oder eine
        // für alle) · --mass (Kennwerte { name: zahl | { wert, band } })
        if (opt("--nach") != null) b.nach = String(opt("--nach"));
        if (werkDerZeile) b.werkDerZeile = werkDerZeile;
        // das Maß trägt einen Namen (`massPlan` prüft hier, bevor der Halter es liest): `@name` aus der Bibliothek oder `name=<code>`
        if (opt("--mass") != null) require("./referenz-bogen.cjs").massPlan((b.mass = String(opt("--mass"))));
        b.rahmen = require("./referenz-bogen.cjs").rahmen(opt("--rahmen"));
        // `--stoff x0,y0,x1,y1`: das Rechteck auf dem Stoff im Foto (ein Teppich, kein Umriss) — die Farbe misst es gegen die Pixel des Werks mit `aStoff` ≥ 0,9
        b.stoff = require("./referenz-bogen.cjs").rahmen(opt("--stoff"));
        b.kopf = require("./referenz-bogen.cjs").kopf(opt("--kopf"));
        if (hat("sicht-neu")) b.sichtNeu = true; // die Sicht der Referenz neu suchen und im Gedächtnis überschreiben (werk30)
        // DIE STUNDE DES RUFERS (platz9, A21a): `--uhr` als Bruchteil des Tags (0–1, wie `werkbank bild --uhr`) oder in Stunden (> 1 bis
        // 24) — die Reihe steht zu IHR, nie zur Stunde, die die Bühne zufällig trug (platz5 10.12.: --uhr 12 fiel still, Stunde 0,839)
        if (opt("--uhr") != null) {
            const u = Number(opt("--uhr"));
            if (!(u >= 0 && u <= 24)) throw new Absage(`studio reihe --uhr: Bruchteil des Tags 0–1 oder Stunden bis 24 — „${opt("--uhr")}“`);
            b.uhr = +(u > 1 ? u / 24 : u).toFixed(4);
        }
        // DAS JAHR DES RUFERS (platz5, C51; `jahrDerReihe` im Halter prüft es): 0–1 ab Frühlingsanfang oder fruehling|sommer|herbst|winter
        if (opt("--jahr") != null) b.jahr = String(opt("--jahr"));
        // DER IMPULS ZUM MEISTER (`studioWeltAkt`): nach jedem Zug der innere Akt in der Hauptwerkbank — die Form steht vor der Tür
        if (opt("--welt") != null) studioWeltAkt((b.welt = String(opt("--welt"))), "x.png");
        b.sichten = studioSichten(opt("--sichten", ""));
        b.fov = fov();
        b.neben = opt("--neben") ? await Promise.all(String(opt("--neben")).split(",").map(bildDatei)) : [];
        b.feld = studioFelder(opt("--feld", ""));
        // DIE FAHRT (fahrt1): `--fahrt "<achse>=<von>><bis>:<n>"` — die Achse prüft der Rufer, bevor der Halter sie fährt
        if (opt("--fahrt") != null) {
            const fa = (() => { try { return FAHRT_LIB().achse((b.fahrt = String(opt("--fahrt")))); } catch (e) { throw new Absage(`studio reihe --fahrt: ${e.message}`); } })(); // prettier-ignore
            if (opt("--stelle") != null) b.stelle = String(opt("--stelle"));
            if (fa.art === "stelle" && !b.stelle) throw new Absage(`studio reihe --fahrt ${fa.name}: die Achse ist kein Regler, kein Takt, kein Abstand — \`--stelle "<code mit x>"\` stellt sie (gibt er den alten Wert zurück, steht er danach wieder)`); // prettier-ignore
        }
    }
    if (verb === "bild") {
        // DAS OP VOR DEM BILD (platz6 11.12., C3): `bild` trug `--nach` nie zur Seite — drei Lesungen der Kimm „bei 1 · 10 · 100 km“ lasen
        // alle dieselbe Höhe 10 km (0,009°), der stille Fallback IST der Bruch: laut, mit dem Weg (erst `eval "<op>"`, dann `bild`)
        if (opt("--nach") != null) throw new Absage(`studio ${name} bild --nach: das Bild fährt kein Op — erst \`studio ${name} eval "<op>"\` (es hält über jeden Neubau), dann \`studio ${name} bild\``); // prettier-ignore
        b.datei = zeitAblage(opt("--datei", ""), `studio-${name}`, "png");
        if (opt("--neben")) b.neben = await bildDatei(opt("--neben"));
        // DIE POSE (`--kamera x,y,z --ziel x,y,z [--fov f]`, beide oder keins) und die SICHT der Seite (`--sicht <Knopf>`)
        if (opt("--sicht") != null) b.sicht = String(opt("--sicht"));
        if ((opt("--kamera") != null) !== (opt("--ziel") != null)) throw new Absage("studio bild: --kamera und --ziel nur zusammen (Ort und Blickpunkt in Metern)");
        if (opt("--kamera") != null) Object.assign(b, { kamera: studioDrei(opt("--kamera"), "--kamera"), ziel: studioDrei(opt("--ziel"), "--ziel") });
        b.fov = fov();
    }
    const o = await ruf(b);
    if (verb === "reihe" || verb === "tausch") {
        if (o.fehler && typeof o.fehler === "string") throw new Error(`studio ${name} ${verb}: ${o.fehler}`);
        const zz = studioZugZeilen(o.zug);
        console.log([...zz.slice(0, -1), `  (${Date.now() - t0} ms) — ab jetzt: Edit → \`studio ${name} sieh\``, zz[zz.length - 1]].join("\n")); // die letzte Zeile ist das Bild
        if (verb === "reihe") studioMotivAblegen(o.zug, zz.join("\n"));
        // (platz7 A150) liegt ein Bild, endet die Runde mit Exit 0 — ein Befund ist Text
        if (!o.zug || !o.zug.bild) process.exitCode = 1;
        return;
    }
    const werkZeile = o.werk && !o.werk.fehler ? `${o.werk.kind} ${o.werk.preset} Same ${o.werk.seed}` : "ohne Werk";
    const massZeile = o.mass && o.mass.buehne ? ` · Maß Bühne ${o.mass.buehne.join("×")} m ↔ Welt ${o.mass.welt.join("×")} m ${o.urteil && o.urteil.length ? "ROT" : "GRÜN"}` : "";
    const saat = o.gereicht && !o.reise ? ` · SAAT NICHT GELESEN: die Brücke des Studios trägt kein reise() — das gereichte Werk (Same ${o.gereicht.seed}) fällt still` : ""; // prettier-ignore
    const kopf = `STUDIO ${name} ${verb}${o.zug ? ` · Zug ${o.zug.nr} (${o.zug.grund}) in ${o.zug.zugMs} ms${o.zug.getauscht.length ? " (Tausch: " + o.zug.getauscht.join(", ") + ")" : ""}` : o.seitLadenS != null ? ` · Seite steht seit ${o.seitLadenS} s` : ` · die Seite steht NICHT — der Akt brach, bevor sie ihr Stehen nannte${o.fehler ? ": " + String(o.fehler).slice(0, 160) : ""}`} · ${werkZeile}${massZeile}${o.pose && o.pose.ort ? ` · ${studioPoseZeile(o.pose)}` : ""} · ${Date.now() - t0} ms${saat}`; // prettier-ignore
    console.log(kopf);
    if (o.zug && o.zug.lastZeile) console.log("  " + o.zug.lastZeile);
    if (o.bild) console.log(`  BILD ${o.bild}${o.schwarz ? " — ROT: " + o.schwarz : ""}${o.unruhig ? " — UNRUHIG: " + o.unruhig : ` · steht nach ${o.gleichNach} Bildern`} · Abnahme ${o.bild.replace(/\.png$/i, "")}.abnahme.json`); // prettier-ignore
    if (o.bild && typeof o.bild === "string") fleckZeile(o.bild), WERKBANK_NAMEN.nahtZeile(o.bild); // `--naht x0,x1,y0,y1` wie `bild` an der Welt (B14a)
    if (o.bild && typeof o.bild === "string" && argv.includes("--horizont")) studioHorizontZeile(o.bild);
    if (o.sichten && o.sichten.length) console.log(`  SICHTEN der Seite (--sicht): ${o.sichten.join(" · ")}`);
    if ("ergebnis" in o) console.log(JSON.stringify(o.ergebnis, null, 1));
    if (o.fehler && o.fehler.length) console.log(`  FEHLER der Seite: ${[].concat(o.fehler).join(" | ")}${/SyntaxError/.test(String(o.fehler)) && (verb === "eval" || verb === "lesen") ? ` — PowerShell 5.1 streicht " in Argumenten: den Code in eine Datei, \`studio ${name} ${verb} <datei.js>\`` : ""}`); // prettier-ignore
    if (o.urteil && o.urteil.length) console.log(`  MASS ROT: ${o.urteil.join(" | ")}`);
    if (typeof o.fehler === "string" || o.schwarz) process.exitCode = 1;
}

// DIE KIMM AM BILD DES STUDIOS (platz7 11.12., C3): derselbe Leser des Kerns wie `bild --horizont` an der Welt (planet-core
// `horizontImBild`), die Augenhöhe ist die Kamera über dem Teller (Ort y in m, die Kugel des Studios liegt bei y = 0 auf), R der Erde
// (PLANET_ERDE, 6371 km), das Gesetz acos(R/(R+h)) (Bowditch 2002: 10 km → 3,209°)
function studioHorizontZeile(datei) {
    const pose = bildPoseLesen(datei); // die Pose steht neben dem Bild (abnahme.json), eine Quelle mit `bild --horizont` und `horizont`
    if (!pose.ort || !pose.blick) throw new Absage("studio bild --horizont: die abnahme.json nennt keine Pose (ort · blick) — die Kimm braucht Höhe und Achse"); // prettier-ignore
    const P = require("../../planet-core.js");
    const R = P.PLANET_ERDE.radiusKm;
    const hKm = Number(pose.ort[1]) / 1000;
    const b = pose.blick.map(Number);
    const nick = (Math.asin(b[1] / Math.hypot(b[0], b[1], b[2])) * 180) / Math.PI;
    const px = AU.pngLesen(fs.readFileSync(datei));
    const Y = new Float32Array(px.W * px.H);
    for (let i = 0; i < Y.length; i++) Y[i] = 0.2126 * px.u8[4 * i] + 0.7152 * px.u8[4 * i + 1] + 0.0722 * px.u8[4 * i + 2];
    const L = P.horizontImBild(Y, px.W, px.H, pose.fov, nick);
    const soll = (-P.horizontSenkung(R, hKm) * 180) / Math.PI;
    const g = (x, n = 3) => (x == null ? "—" : x.toFixed(n).replace(".", ","));
    console.log(`  HORIZONT bei Auge ${g(hKm, 3)} km über der Kugel (R ${R} km, Sichtfeld ${pose.fov}°, Achse ${g(nick, 2)}°): im Bild ${L ? g(L.grad) : "—"}° (Zeile ${L ? g(L.zeile, 1) : "—"}, Streuung ${L ? g(L.streuungGrad, 3) : "—"}° über ${L ? L.baender : 0} Bänder) · Gesetz acos(R/(R+h)) ${g(soll)}° · horizont_senkung_bild_abw_grad ${L ? g(Math.abs(L.grad - soll)) : "—"} (Soll ≤ 0,1)`); // prettier-ignore
    const kd = L ? horizontKanteKm(R, hKm, -L.grad) : null; // dieselbe Kante wie die Welt (tausch-aus), ein Gesetz für Studio und Welt
    if (kd) console.log(`  HORIZONT-KANTE: der Strahl der Kante im Bild trifft die Kugel in ${g(kd.kanteKm, 0)} km, die Kimm des Gesetzes liegt ${g(kd.kimmKm, 0)} km fern — horizont_kante_vor_kimm_km ${g(kd.kimmKm - kd.kanteKm, 0)}`); // prettier-ignore
}

Object.assign(WERKBANK_NAMEN, { studioWegZeile, studioZugZeilen, kopfAnders, PRAEGE_DIR, praegeFaelle, praegeBefehl, kopfBefehl, STUDIO_HIER, studioAkt, studioLetzteZeile, studioZustand, studioAbloesen, studioRuf, STUDIO_GAST, studioAenderung, studioCodeDatei, studioFern, studioEntwurfHier, entwurfFern, maskeFracht, maskeAusFracht, maskeFrachtSelbsttest, studioBefehl, studioHilfe, studioGeraetWahl, studioGeraetWahlSelbsttest, werkDerZeileWahl, werkDerZeileSelbsttest, studioLastAusBlatt, studioHerdeNerv, studioNaechstes }); // prettier-ignore
module.exports = { binden: () => { ({ AU, Absage, FAHRT_LIB, KOPF_NACH, PORT, RB_LIB, STUDIO_GLIED_MS, STUDIO_REITER, STUDIO_STUMM_MS, STUDIO_TUER, STUDIO_TUEREN, WERKBANK, WL, ablage, argv, ausDatei, autorName, bildPoseLesen, fernHost, horizontKanteKm, fleckZeile, fs, gitRuf, gitText, hat, jsonLesen, jsonSchreiben, opt, ordnerFuer, path, raumZugBuchen, raumZugNerv, root, rufe, rufGlied, sleep, stammLib, studioBildArt, studioCode, studioDrei, studioFelder, studioMeister, studioPoseZeile, studioSeite, studioSichten, studioWeltAkt, wacheBefehl, werkbankRuf, worteKopf, wundenKopf, zeitAblage } = WERKBANK_NAMEN); } }; // prettier-ignore
