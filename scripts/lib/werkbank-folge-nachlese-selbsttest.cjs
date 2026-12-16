"use strict";
// werkbank-folge-nachlese-selbsttest.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): folgeNachleseSelbsttest · karteAusMappe · folgeAnkunftSelbsttest · urteilBefehl · landeBuchungZeile · mappeAusDatei
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
let { Absage, URTEIL, WL, bruchFremd, endeMit, folgeWunde, fs, gitDa, gitKennung, gitRuf, gitText, hat, mappeLesen, nachleseUrteil, opt, path, root, rufe, sleep, urteilOrt, wundenAmTaeter } = WERKBANK_NAMEN; // prettier-ignore

// die Zeilen für den Autor (rein)
function urteilZeilen(u) {
    const z = (s) => (!s ? "—" : s.fehlt ? `kein Stand (${s.fehlt.slice(0, 80)})` : null);
    const offen = (s) => (s && s.offen ? Object.entries(s.offen).map(([k, v]) => `${k} ${v}`).join(", ") || "nichts" : "?");
    const v = u.vorher, n = u.nachher; // prettier-ignore
    const aus = [`URTEIL ${u.kopf.slice(0, 8)} — ${u.stand === "getauscht" ? `die Welt zog ihn im Schritt ${String(u.schritt).slice(0, 8)}${u.weltAlterS == null ? "" : `, die Welt ist ${u.weltAlterS} s alt`}` : `${u.stand === "sammelt" ? "die Folge sammelt" : "die Folge hält"}: ${u.grund}`} (${u.zeit})`]; // prettier-ignore
    if (u.stand !== "getauscht") return aus;
    aus.push(`  ${u.tat.join(" · ")}`);
    if (v || n) aus.push(z(v) || z(n) ? `  vorher ${z(v) || v.ms + " ms"} → nachher ${z(n) || n.ms + " ms"}` : `  Bildzeit ${v.ms} → ${n.ms} ms · ${v.dc} → ${n.dc} Aufrufe · ${v.dreiecke} → ${n.dreiecke} Dreiecke · offen ${offen(v)} → ${offen(n)}`); // prettier-ignore
    for (const r of u.rot) aus.push(`  ROT: ${r}`);
    for (const g of u.gesetz) aus.push(`  GESETZ ${g.id} ${g.urteil}${g.wort ? ": " + g.wort : ""}`);
    if (!u.gesetz.length) aus.push("  GESETZ: kein `_sprosse` in den berührten Büchern");
    return aus;
}
// `urteil [<kopf>] --port <n>`: EIN Lese-Ruf je Takt (die Ablage und `/akt`, frei an der Tür), bis die Folge den Kopf getauscht hat;
// Ausgang 1 bei ROT der Welt oder eines Gesetzes, 2 ohne Urteil
async function urteilBefehl(was) {
    const ohneUrteil = (z) => (console.log(z), process.exit(2));
    // erst die Linie holen (EIN fetch mit Verhandlung), dann fragen — die Frage selbst holt nie (`gitDa`)
    gitRuf("fetch", "-q", "origin", "welt");
    const kopf = gitKennung(`${was || "HEAD"}^{commit}`);
    if (!kopf) return ohneUrteil(`URTEIL ${String(was).slice(0, 10)}: diesem Klon unbekannt, auch nach dem Holen der Linie — die Folge zieht nur die Linie (schiebe ihn)`); // prettier-ignore
    const datei = path.join(urteilOrt(), kopf + ".json");
    if (!fs.existsSync(datei) && gitDa("merge-base", "--is-ancestor", kopf, "origin/welt").status !== 0)
        return ohneUrteil(`URTEIL ${kopf.slice(0, 8)}: der Kopf liegt nicht auf origin/welt — die Folge zieht nur die Linie (schiebe ihn)`); // prettier-ignore
    let gesagt = null;
    // gezählt wird in Takten des Lesens (URTEIL.taktMs), nie an der Wanduhr (die Warte-Wand)
    for (let takt = 0; ; takt++) {
        const u = fs.existsSync(datei) ? JSON.parse(fs.readFileSync(datei, "utf8")) : null;
        if (u && u.stand === "getauscht") {
            for (const z of urteilZeilen(u)) console.log(z);
            process.exitCode = u.rot.length || u.gesetz.some((g) => g.urteil === "ROT") ? 1 : 0;
            return;
        }
        if (u && gesagt !== u.stand + u.grund) (gesagt = u.stand + u.grund), console.log(urteilZeilen(u)[0]);
        if (!u) {
            const welt = (await rufe("/akt").catch(() => ({}))).welt;
            if (welt && gitDa("merge-base", "--is-ancestor", kopf, welt).status === 0) return ohneUrteil(`URTEIL ${kopf.slice(0, 8)}: die Welt trägt ihn (Kopf ${welt.slice(0, 8)}), aber die Folge legte kein Urteil ab — sie zog ihn vor ihrem Urteil-Code`); // prettier-ignore
            if (!gesagt) (gesagt = "wartet"), console.log(`URTEIL ${kopf.slice(0, 8)}: die Folge hat ihn noch nicht gezogen (Welt an ${String(welt || "?").slice(0, 8)}) — ich warte`); // prettier-ignore
        }
        if (takt * URTEIL.taktMs >= URTEIL.wartMs) {
            process.exitCode = 2;
            return console.log(`URTEIL ${kopf.slice(0, 8)}: kein Urteil binnen ${URTEIL.wartMs / 60000} min`);
        }
        await sleep(URTEIL.taktMs);
    }
}
// DER GRIFF (Koordinator 4.12. K2, Band: Unreal Multi-User Editing — ein Asset, das ein anderer in der Sitzung geändert und nicht
// gespeichert hat, trägt sein Zeichen im Content Browser, wer es dennoch ändert, sieht WER; das Schloss bleibt freiwillig): je Datei
// eines Tauschs die anderen Autoren, deren Tausch derselben Datei ungelandet (`gebucht` falsch) jünger als GRIFF_MS in der Welt
// steht, je Autor der jüngste — rein über `tauschBild`; kein Schloss, nur der Name
const GRIFF_MS = 1800000;
function griffZeilen(bild, dateien, autor) {
    const je = new Map();
    for (const t of bild || []) {
        if (!dateien.includes(t.datei) || t.autor === autor || t.autor === "laden" || t.gebucht || t.seitS * 1000 >= GRIFF_MS) continue;
        const k = t.datei + "|" + t.autor;
        if (!je.has(k) || je.get(k).seitS > t.seitS) je.set(k, t);
    }
    return [...je.values()].map((t) => `${t.datei} hält ${t.autor} seit ${Math.max(1, Math.round(t.seitS / 60))} min (Kopf ${String(t.kopf).slice(0, 8)}, ungelandet)`); // prettier-ignore
}
// trägt die Welt diese Fassung (rein): der letzte Tausch je Datei seit dem Laden (`/akt` tausch, mit Blob) gleich der Fassung am Ziel
function folgeTraegt(tausch, amZiel) {
    const letzt = new Map();
    for (const t of tausch || []) letzt.set(t.datei, t.blob || null);
    return (d) => !!letzt.get(d) && letzt.get(d) === amZiel(d);
}
// DER STAND DER WELT STATT EINER ZEILE JE AKTE (Koordinator 4.12. (d): von 583 roten Zeilen der Meister-Folge an 79 Schritten waren
// 421 „Preis FEHLT“ je Tafel-Akte — derselbe Grund an jeder Akte, kein Macher kann ihn heilen): ein Grund, den nur die Welt trägt,
// steht EINMAL als Stand-Zeile, wieder erst, wenn er wechselt (Ziffern und die Liste der Akte gleich)
const standGesagt = new Map();
const standSchluessel = (g) => String(g).replace(/\d+(\.\d+)?/g, "n").replace(/Akt n [^·]*· [^·]*?(?= · |\s*$)/g, "Akt").replace(/(Akt)( · Akt)+/g, "$1").trim(); // prettier-ignore
function standSag(uhr, klasse, grund, sag = console.log) {
    const k = standSchluessel(grund);
    if (standGesagt.get(klasse) === k) return false;
    standGesagt.set(klasse, k);
    sag(`FOLGE ${uhr()} STAND DER WELT: ${grund}`);
    return true;
}
// DIE BUCHUNG IST EINE FUNKTION DER MAPPE (buch8 8.12., Wort des Schöpfers ≈ 20:10: „Macht das nicht der Macher, sofern er bei der
// Auswertung die nötigen Punkte erreicht und seine Mappe es ermöglicht? Haben wir hier noch einen versteckten Messloop statt passiver
// Nerven und Macher, die autonom integrieren?“): bis hier las JEDE Folge nach jedem Takt den Stand der Gesetze per eval in der
// Meister-Welt, schob je Sprosse eine Tafel-Akte (18 670 Akten, 36–48 je 15 min) und ein Kind `karte --buche` rechnete mit
// `tafel-buch` über alle neu — 821–1 079 s je Lauf, ab 8.12. ≈ 16:30 jeder Lauf ETIMEDOUT, die Karte flatterte 206 ↔ 208. Das fiel
// beim Namen: `folgeTafel`, `blindPosten`, `karteBuchen`, `karte --buche`. Jetzt schreibt `lande` aus dem K der Mappe des Machers
// GENAU EINE Akte je Sprosse und bucht sie im dünnen Buch-Baum des Geräts (scripts/lib/tafel-akte.cjs `mappeAkten` · `bucheMappe`)
const KARTE_BUCHUNG = path.join(require("os").tmpdir(), "anazh-karte-buchung.json"); // die letzte Buchung dieses Geräts (`lande` schreibt)
const KARTE_STAND = path.join(require("os").tmpdir(), "anazh-karte-stand.json"); // der Stand am Zweig (die Folge schreibt, `/akt` liest)
// der dünne Buch-Baum, EINER je Gerät (im Hauptbaum des Klons): jede Landung dieses Geräts bucht dort, nacheinander (`bucheMappe` sperrt)
const KARTE_BAUM = () => path.join(path.dirname(path.resolve(root, gitText("rev-parse", "--git-common-dir") || ".git")), "artifacts", "werkbank", "buch-baum"); // prettier-ignore
// DER STAND DER KARTE AM ZWEIG (`/akt` → `karte.stand`, die Zeile von `lande`): die Folge holt punkte-maschine je Takt; trägt
// der Zweig einen neuen Kopf, schreibt sie „gebucht n von 1 718, zuletzt um“ in das Blatt des Geräts (ein Lesen, zwei git-Fragen)
WERKBANK_NAMEN.karteStandKopf = null;
function karteStandSchreiben(T) {
    T.holen(() => gitRuf("fetch", "-q", "origin", T.holRef(T.TAFEL.zweig)));
    const k = gitKennung(`origin/${T.TAFEL.zweig}`);
    if (!k || k === WERKBANK_NAMEN.karteStandKopf) return;
    const st = T.karteStandAm((args) => gitRuf(...args));
    if (!st) return;
    WERKBANK_NAMEN.karteStandKopf = k;
    try {
        fs.writeFileSync(KARTE_STAND + ".neu", JSON.stringify({ ...st, zweig: k, gelesen: Date.now() }));
        fs.renameSync(KARTE_STAND + ".neu", KARTE_STAND);
    } catch {
        /* das Blatt steht beim nächsten Kopf des Zweigs */
    }
}
const karteZeile = (b) =>
    b.fehler
        ? `KARTE 2 ROT: die Buchung fiel — ${b.fehler} (${Math.round((b.ms || 0) / 1000)} s${b.glieder ? " · " + require("./tafel-akte.cjs").gliederText(b.glieder) : ""})`
        : `KARTE 2: gebucht ${b.vorher ?? "?"} → ${b.nachher ?? "?"} von 1718${b.neu && b.neu.length ? ` · gehoben ${b.neu.join(", ")}` : ""} · ${(b.akten || []).length} Akte(n) der Mappe${b.commit ? ` → punkte-maschine ${b.commit.slice(0, 8)}` : b.trocken ? ` (trocken: ${(b.gestuft || []).length} gestuft, kein Schub)` : " (nichts neu)"} · ${Math.round((b.ms || 0) / 1000)} s${b.glieder ? " · " + require("./tafel-akte.cjs").gliederText(b.glieder) : ""}${b.landeUm ? ` · Landung → Buchung ${((b.um - b.landeUm) / 60e3).toFixed(1)} min` : ""}`; // prettier-ignore
// ZEILE 1 DER LANDUNG (buchung1 9.12.; die Nacht vom 9.12.: 14 Köpfe gelandet, die Karte stand bei 210, luft1 trug erleben.bild.ferne#1
// im Soll und erfuhr erst nach dem Schub, dass die Lesung ihr Wort „mehrdeutig“ fand): bevor der Zug etwas berührt, sagt `lande`, welche
// Sprosse das K trägt und ob sie bucht — dieselbe reine Lesung wie die Akte danach (scripts/lib/mappe.cjs `buchtAus`), die Liste und
// die Karte vom Zweig punkte-maschine, das Bild aus der Karte A oder dem Blatt-Ort. `B` die Blätter des Machers an der Tür
// `o.geholt`: `lande` holte die Spur schon in seinem EINEN Blick der Ferne (`linieHolen`, platz1 A134 — der zweite fetch kostete 5,5 s)
function landeBuchungZeile(autor, B, e = null, o = {}) {
    const M = require("./mappe.cjs");
    const T = require("./tafel-akte.cjs");
    if (!B || !B.K) return `BUCHUNG keine — ${autor} trägt kein K an der Tür (die Sprosse bucht mit \`schritt K --blatt "<leiter>#<n> <wort> | <Soll> | <vorher> | <nachher>"\`)`; // prettier-ignore
    if (!o.geholt) T.holen(() => gitRuf("fetch", "-q", "origin", T.holRef(T.TAFEL.zweig)));
    const lies = (d) => { const r = gitRuf("show", `origin/${T.TAFEL.zweig}:${d}`); try { return r.status === 0 ? JSON.parse(r.stdout) : null; } catch { return null; } }; // prettier-ignore
    const worte = lies(T.TAFEL.worte);
    if (!worte) return `BUCHUNG ROT — origin/${T.TAFEL.zweig} trägt ${T.TAFEL.worte} nicht, keine Sprosse lesbar`;
    const ordner = M.mappeOrdner(root);
    const bild = ((B.A && B.A.bilder) || []).length > 0 || (fs.existsSync(ordner) && fs.readdirSync(ordner).some((n) => n.startsWith(`${autor}-`) && M.MAPPE.endung.test(n) && !/-mappe\./.test(n))); // prettier-ignore
    const WB = M.wortInsBuch(B.K, worte, { pflicht: M.pflichtAus(e || { blaetter: B }), von: autor });
    return T.buchungMitWarten(M.buchtAus(B.K, WB.liste, { heute: T.heuteAus(lies(T.TAFEL.karte)), bild })); // prettier-ignore
}
// DIE BUCHUNG AUS DER MAPPE (rein bis auf git, den Buch-Baum und das Blatt des Geräts): o = { autor, kopf (40), s (der Stand des
// Machers an der Tür, `/akt` → schritte), m (`mappeSchreiben`), tuer, trocken, baum, landeUm } → [Zeile …]
function karteAusMappe(o) {
    const T = require("./tafel-akte.cjs");
    const z = [];
    const K = o.s && o.s.blaetter && o.s.blaetter.K;
    if (!K) return [`KARTE 2: ${o.autor} trägt kein K — keine Akte (die Sprosse bucht mit \`schritt K --blatt "<leiter>#<n> <wort> | <Soll> | <vorher> | <nachher>"\`)`]; // prettier-ignore
    if (!o.geholt) T.holen(() => gitRuf("fetch", "-q", "origin", T.holRef(T.TAFEL.zweig)));
    const lies = (d) => { const r = gitRuf("show", `origin/${T.TAFEL.zweig}:${d}`); return r.status === 0 ? JSON.parse(r.stdout) : null; }; // prettier-ignore
    const worte = lies(T.TAFEL.worte);
    if (!worte) return [`KARTE 2 ROT: origin/${T.TAFEL.zweig} trägt ${T.TAFEL.worte} nicht — die Wortliste fehlt, keine Akte`];
    const A = (o.s.blaetter.A && o.s.blaetter.A.bilder) || [];
    // die Pfade relativ zum Hauptbaum des Geräts (dort liegt der Blatt-Ort), das Gerät beim Namen (radeon · omen · gtx)
    const haupt = path.dirname(path.resolve(root, gitText("rev-parse", "--git-common-dir") || ".git"));
    const rel = (p) => (p ? path.relative(haupt, path.resolve(p)).split(path.sep).join("/") : null);
    const bild = rel(A[2] || A[0] || ((o.m && o.m.bildPfade) || [])[0] || null); // das Nachher der Karte, sonst das erste Bild der Mappe
    const geraet = String(WL().GERAETE[WL().geraetHier()] || WL().geraetHier()).toLowerCase();
    // (platz8, A24a) die Pflicht der Tür: eine Sprosse ohne Maß nimmt ihr Wort aus dem I des Machers, vor K gesetzt — INS Buch
    // (mappe.cjs `wortInsBuch`); gebucht wird nur aus dem Buch, bucheMappe schreibt das Wort im selben Commit nach plan/worte.json
    const M = require("./mappe.cjs");
    const WB = M.wortInsBuch(K, worte, { pflicht: M.pflichtAus(o.s, o.vor || null), kopf: o.kopf, von: o.autor });
    for (const x of WB.nicht) z.push(`KARTE 2 · ${x.id}: kein Wort ins Buch — ${x.grund}`);
    for (const x of WB.neu) z.push(`KARTE 2 · ${x.leiter}#${x.n}: das Wort ins Buch — ${x.wort.wort} ${x.wort.richtung} ${x.wort.soll} (${x.wort.quelle}, gesetzt ${x.wort.gesetzt.um})`); // prettier-ignore
    const R = T.mappeAkten({ K, worte: T.worteAus(WB.liste), heute: T.heuteAus(lies(T.TAFEL.karte)), kopf: o.kopf, autor: o.autor, geraet, tuer: o.tuer || null, mappe: o.m ? rel(o.m.html) : null, bild, datum: new Date().toISOString() }); // prettier-ignore
    for (const x of R.nicht) z.push(`KARTE 2 · ${x.id}: keine Akte — ${x.grund}`);
    for (const a of R.akten) z.push(`KARTE 2 · AKTE ${a.zeile}`);
    if (!R.akten.length) return z;
    const git = (args, cwd) => {
        const r = require("child_process").spawnSync("git", args, { cwd, encoding: "utf8", maxBuffer: 1 << 28, windowsHide: true });
        return { status: r.status, stdout: r.stdout || "", stderr: r.stderr || String(r.error || "") };
    };
    const lauf = (datei, args, cwd) => {
        const r = require("child_process").spawnSync(process.execPath, [datei, ...args], { cwd, encoding: "utf8", maxBuffer: 1 << 28, windowsHide: true }); // prettier-ignore
        return { status: r.status, stdout: r.stdout || "", stderr: r.stderr || String(r.error || "") };
    };
    const seit = Date.now();
    let e;
    try {
        e = T.bucheMappe({ repo: root, baum: o.baum || KARTE_BAUM(), git, lauf, akten: R.akten, woerter: WB.neu.filter((x) => R.akten.some((a) => a.akte.leiter === x.leiter && a.akte.sprosse === x.n)), wer: o.autor, trocken: !!o.trocken }); // prettier-ignore
    } catch (x) {
        e = { fehler: "die Buchung warf: " + String((x && x.message) || x).slice(0, 200), ms: Date.now() - seit };
    }
    const b = { um: Date.now(), seit, wer: o.autor, kopf: String(o.kopf).slice(0, 10), landeUm: o.landeUm || null, ...e };
    if (!o.trocken) {
        try {
            fs.writeFileSync(KARTE_BUCHUNG + ".neu", JSON.stringify(b));
            fs.renameSync(KARTE_BUCHUNG + ".neu", KARTE_BUCHUNG);
        } catch {}
        if (b.commit) karteStandSchreiben(T);
    }
    for (const x of [...(e.zeilen || []), ...(e.bewegt || []), ...(e.gestuft || []).map((y) => "gestuft " + y)]) z.push("  " + x);
    z.push(karteZeile(b));
    return z;
}
// `karte --mappe [<macher>] [--kopf <hash>] [--aus <mappe.html> --vor <fuenf.txt>] [--trocken --baum <pfad>]`: dieselbe Buchung wie `lande`, für einen Kopf, dessen Macher noch an
// der Tür steht (sein K liest die Tür) — der Kopf aus der Zeile seines Stands („gelandet: <hash>“), sonst `--kopf`
// (platz8, A24a) `--aus <mappe.html> --vor <fuenf.txt>`: ein Kopf, dessen Macher die Tür verließ — sein K und sein I liest die Mappe
// (`mappeK`, `mappeI`), die Zeit des Worts Zeile 3 seines Briefs (sie nennt das Soll und noch kein Nachher), die Zeit von K die Mappe
function mappeAusDatei(wer, html, vor) {
    const M = require("./mappe.cjs");
    const t = fs.readFileSync(html, "utf8");
    const K = M.mappeK(t);
    if (!K) throw new Absage(`karte --aus ${html}: die Mappe trägt keine K-Tafel`);
    const png = html.replace(/\.html$/, ".png");
    const zeile3 = vor ? String(fs.readFileSync(vor, "utf8")).split(/\r?\n/).filter((z) => z.trim())[2] || "" : "";
    const s = { zeile: "", blaetter: { K: { zeilen: K, um: fs.statSync(html).mtimeMs }, I: { zeilen: M.mappeI(t) || [] }, A: { bilder: fs.existsSync(png) ? [png] : [] } } }; // prettier-ignore
    return { s, m: { html, bildPfade: s.blaetter.A.bilder }, tuer: null, vor: vor ? { text: zeile3, um: fs.statSync(vor).mtimeMs } : null };
}
async function karteMappeBefehl(wer) {
    if (!wer) throw new Absage("karte --mappe <macher> — oder WERKBANK_AUTOR=<name>");
    const aus = String(opt("--aus", "") || "");
    const ma = aus ? mappeAusDatei(wer, path.resolve(aus), opt("--vor", "") ? path.resolve(String(opt("--vor", ""))) : null) : await mappeLesen(wer, null, ""); // prettier-ignore
    const h = String(opt("--kopf", "") || (/gelandet: ([0-9a-f]{7,40})\b/.exec(String(ma.s.zeile || "")) || [])[1] || "");
    const kopf = h && gitKennung(h);
    if (!kopf) throw new Absage(`karte --mappe ${wer}: welcher Kopf? (\`--kopf <hash>\` — die Zeile des Stands nennt keinen gelandeten)`);
    if (gitDa("merge-base", "--is-ancestor", kopf, "origin/welt").status !== 0) throw new Absage(`karte --mappe: ${kopf.slice(0, 10)} liegt nicht auf origin/welt — gebucht wird nur ein gelandeter Kopf`); // prettier-ignore
    const z = karteAusMappe({ autor: wer, kopf, s: ma.s, m: ma.m, tuer: ma.tuer, vor: ma.vor || null, trocken: hat("trocken"), baum: opt("--baum", "") ? path.resolve(String(opt("--baum", ""))) : null }); // prettier-ignore
    for (const x of z) console.log(x);
    return endeMit("", !z.some((x) => /^KARTE 2 ROT/.test(x)));
}
// `folge [--takt 60] [--einmal] [--lebt]`: die Schleife (still, solange der Baum main trägt; ein Halt steht je Stand einmal)
// GEHÖRT DER SATZ DER ANKUNFT (rein): die Namen des Satzes — Code-Namen (`_name`, CamelCase wie SkinnedMesh, MeshStandardNodeMaterial,
// ohne Zähler-Endung) und Bücher (`x.js`) —, keiner davon steht im Diff des Kopfs → true. Nie die Ankunft: der Wurf des Loops und
// der gefallene Tausch (sie entstehen am Code, nicht am Laden)
const ANKUNFT_NAME = /(?<![\w$])(_{1,2}[A-Za-z][\w$]{2,}|[a-z]+[A-Z][\w$]*|[A-Z][a-z]+[A-Z][\w$]*|[\w-]+\.(?:c?js|mjs|json|glsl|wgsl))/g;
function folgeAnkunft(z, diff) {
    const s = String(z).replace(/^Bruch-Buch: /, "");
    if (/^(der Loop wirft|KERN-TAUSCH|Tausch )/.test(s)) return false;
    return !bruchNamen(s).some((n) => nameImDiff(n, diff));
}
// DER NAME IM WURF (fluss 35; Markt Daetert 6.12.: „STOFF: der Plan: der Nachbar … im Netz — THREE is not defined“ stand 7–9× im
// Bruch-Buch, ANKUNFT_NAME fand darin keinen Namen — der Satz hieß „die Ankunft“, kein Kopf hörte ihn): der Gegenstand eines Wurfs der
// Sprache (`X is not defined`, `X is not a function|constructor|iterable`, `(reading 'X')`) ist ein Name wie ein Code-Name
const FEHLER_NAME = /(?<![\w$])([A-Za-z_$][\w$]*) is not (?:defined|a function|a constructor|iterable)|\(reading '([A-Za-z_$][\w$]*)'\)/g;
function bruchNamen(z, ohneLesen = false) {
    const s = String(z).replace(/^Bruch-Buch: /, "").replace(/ \[Akt \d+ · [^\]]*\]\s*(?:\(×\d+\))?$/, "");
    const n = [...s.matchAll(ANKUNFT_NAME)].map((m) => m[1].replace(/_\d+$/, ""));
    for (const m of s.matchAll(FEHLER_NAME)) if (m[1] || !ohneLesen) n.push(m[1] || m[2]);
    return [...new Set(n)];
}
const nameImDiff = (n, diff) => new RegExp(`(^|[^\\w$])${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^\\w$]|$)`, "m").test(diff);
// DER KOPF EINES SATZES (rein bis auf `diffVon`): unter den Köpfen (der jüngste zuerst) der erste, dessen Diff der Seite einen Namen des
// Satzes in einer geänderten Zeile trägt — sonst null (der Satz nennt keinen Kopf)
// DER RAHMEN DES WURFS (rein, werk24; 7.12.: „Cannot read properties of undefined (reading 'push') at AnazhRealm._szeneSkalaMessen“
// stand als Wunde an werk23s Kopf 72d9177e — sein Diff trug `.push(`, die Methode stand in diaet1s fremdem Tausch von dirigent-regler.js):
// die Methoden, in denen der Wurf fiel (`at AnazhRealm.X (`), der erste Rahmen zuerst. Trägt ein Satz einen Rahmen, zählen der Rahmen und
// die Code-Namen des Satzes, nie die Eigenschaft, die an `undefined` gelesen wurde (`push`, `length`, `size` stehen in jedem Diff).
// Band: Henderson et al., ICST 2023 („Flake-Aware Culprit Finding“, 13 600 Brüche bei Google): 97,5 % Treffer erst mit dem Vorwissen,
// welche Änderung den Ort des Bruchs berührt — die Bisektion allein 96,1 %
const RAHMEN_NAME = /\bat (?:new )?(?:[A-Za-z_$][\w$]*\.)*([A-Za-z_$][\w$]*) \(/g;
const bruchRahmen = (z) => [...new Set([...String(z).matchAll(RAHMEN_NAME)].map((m) => m[1]).filter((n) => n.length > 3 && !/^(?:Object|Array|Promise|Function|eval|anonymous)$/.test(n)))]; // prettier-ignore
// DER FREMDE TAUSCH ALS TÄTER (rein bis auf `textVon`): ein Rahmen des Satzes, den ein Buch definiert, das in der Welt als fremder Blob steht
// (`fremd` jeder Antwort der Tür, `fremdLebt`) — der Täter ist der Autor dieses Tauschs, nie eine Landung. → { h, zeile, autor } oder null
function bruchFremdTausch(z, fremd, textVon) {
    const rahmen = bruchRahmen(z);
    if (!rahmen.length) return null;
    for (const f of Array.isArray(fremd) ? fremd : []) {
        if (!f || !f.datei || !f.autor || !/^[0-9a-f]{7,40}$/.test(String(f.blob || ""))) continue;
        const t = String(textVon(f.datei) || "");
        const n = rahmen.find((x) => new RegExp(`^\\s+(?:static\\s+)?(?:async\\s+)?${x.replace(/\$/g, "\\$")}\\s*\\(`, "m").test(t));
        if (n) return { h: String(f.blob).slice(0, 8), autor: f.autor, zeile: `${String(f.blob).slice(0, 8)} ${f.autor}: tausch ${f.datei} steht fremd (Rahmen ${n})`.slice(0, 150) }; // prettier-ignore
    }
    return null;
}
// DER TÄTER NACH DER UHR (rein; A214, 15.12. 21:26:05 an :4496: „PIPELINE-ABSAGE … Vertex buffer count (9) exceeds the maximum number
// of vertex buffers (8)“ kam 70 s nach dem Tausch des Koordinators und stand „ohne Kopf“, weil eine Absage der Grafikkarte keinen Namen
// des Codes trägt): für einen Satz der GPU-Wache ohne Namens-Treffer ist der Täter der JÜNGSTE Tausch der Tür (`akt.tausch`), dessen Uhr
// VOR der ersten Uhr des Satzes liegt (`satzMs`) und höchstens `fensterMs` davor — ein Tausch nach dem Satz ist nie sein Täter.
// Band: W3C WebGPU §21.2 (queue.submit) — ein ungültiger Befehlspuffer verwirft den ganzen Submit, die Schwelle ist 0; Henderson et al.,
// ICST 2023: die Änderung, die dem Bruch zeitlich zuletzt vorausging, ist der Kandidat erster Ordnung. → { h, autor, zeile } oder null
function bruchTauschVor(z, tausch, satzMs, jetztMs, fensterMs = 30 * 60e3) {
    if (!/GPU-VALIDIERUNG/.test(String(z)) || !Number.isFinite(satzMs) || !Number.isFinite(jetztMs)) return null;
    let best = null;
    for (const t of Array.isArray(tausch) ? tausch : []) {
        if (!t || !t.datei || !t.autor || t.autor === "laden" || !Number.isFinite(t.seitS)) continue;
        const um = jetztMs - t.seitS * 1000;
        if (um > satzMs || satzMs - um > fensterMs || (best && best.um >= um)) continue;
        best = { t, um };
    }
    if (!best) return null;
    const { t, um } = best;
    const h = String(t.blob || t.kopf || t.nr || "?").slice(0, 8);
    return { h, autor: t.autor, zeile: `${h} ${t.autor}: tausch ${t.datei}${t.nr != null ? ` (Akt ${t.nr})` : ""} kam ${Math.round((satzMs - um) / 1000)} s vor dem Satz — Täter nach der Uhr`.slice(0, 150) }; // prettier-ignore
}
function bruchKopf(z, koepfe, diffVon) {
    const rahmen = bruchRahmen(z);
    const namen = rahmen.length ? [...new Set([...rahmen, ...bruchNamen(z, true)])] : bruchNamen(z);
    if (!namen.length) return null;
    for (const h of koepfe) {
        const d = String(diffVon(h) || "").split("\n").filter((l) => /^[-+](?![-+]{2} )/.test(l)).join("\n");
        if (d && namen.some((n) => nameImDiff(n, d))) return h;
    }
    return null;
}
// DIE ANKUNFT, DIE NICHT SCHLIESST (rein; Markt Daetert 6.12.: `/akt.ankunft` trug „bauten null nach 581 s, Dorf offen 1“, die letzte
// Stufe schloss bei 307 s — die Folge urteilte „GRÜN · Delta 0“): eine Stufe ohne Zeit, während die letzte geschlossene ANKUNFT_FRIST_S
// zurückliegt, ist ROT. Band (gemessen an der Meister-Welt 6.12. 16:34, frisch geladen am Markt): die Stufen schließen bei 62 · 204 ·
// 208 · 236 · 238 s, die weiteste Lücke 142 s — die Frist 240 s liegt 1,7× darüber; der Bruch fällt damit 547 s nach dem Laden
const ANKUNFT_FRIST_S = 240;
function ankunftOffen(a, frist = ANKUNFT_FRIST_S) {
    if (!a || a.steht != null || !a.stufen || !Number.isFinite(a.seitS)) return null;
    const S = Object.entries(a.stufen);
    const offen = S.filter(([, v]) => v == null).map(([k]) => k);
    const zu = S.map(([, v]) => v).filter(Number.isFinite);
    if (!offen.length || !zu.length) return null;
    const letzte = Math.max(...zu);
    if (!(a.seitS - letzte > frist)) return null;
    return { key: `${a.um}|${offen.join(",")}`, zeile: `DIE ANKUNFT SCHLIESST NICHT: am Ort ${(a.ort || []).join("/")} steht ${offen.join(", ")} ${Math.round(a.seitS)} s nach dem ${a.art === "laden" ? "Laden" : a.art || "Beginn"} offen, die letzte Stufe schloss bei ${Math.round(letzte)} s (die Welt: ${a.grund || "ohne Grund"})` }; // prettier-ignore
}
// DAS STEHENDE BAND BEIM START DER FOLGE (fluss 29): das Band der Säule überlebt jeden Neustart der Folge, ihr Urteil darüber nicht —
// die neue Folge liest es (`folge-banner`) und prüft seinen Satz gegen den Diff des genannten Kopfs (`folgeAnkunft`): gehört er der
// Ankunft, fällt das Band und mit ihm die Wunde dieses Satzes im Blatt (sie reiste sonst weiter zu jedem Gerät). Rein bis auf `lies`,
// `diffVon`, `band`, `blatt`: → die Zeile, die es sagt, oder null
async function folgeBandPruefen(lies, diffVon, band, blatt) {
    const text = await lies().catch(() => null);
    const m = /^FOLGE ROT · ([0-9a-f]{7,40})(?: [^·]*)? · (.+)$/.exec(String(text || "").trim());
    if (!m) return null;
    const diff = diffVon(m[1]);
    if (diff == null || !folgeAnkunft(m[2], diff)) return null;
    await band(null);
    const weg = blatt((w) => !(w.kopf.startsWith(m[1].slice(0, 7)) && w.zeile.startsWith(m[2].replace(/…$/, "").slice(0, 80))));
    return `das stehende Band nannte ${m[1].slice(0, 10)}, sein Satz gehört der Ankunft (der Kopf nennt keinen Namen daraus) — es fällt${weg ? `, ${weg} Wunde${weg > 1 ? "n" : ""} mit` : ""}`; // prettier-ignore
}
// DER MARKT DAETERT IM SELBSTTEST (fluss 35): der Satz des Ort-Fadens mit dem Akt eines Lesers, drei Köpfe der Seite (der jüngste ohne den
// Namen, der Täter, ein älterer mit ihm), die Ankunft gesund und mit der offenen Stufe `bauten` — der Satz und die Ankunft stehen ROT am
// Täter, je EINMAL; der schreibende Akt eines Machers und der Satz ohne Namen färben keinen Kopf. Mutante: der Wurf trägt keinen Namen
function folgeNachleseSelbsttest(mutante = null) {
    const f = [];
    const satz = "STOFF: der Plan: der Nachbar „Hof“ im Netz — THREE is not defined [Akt 47 · einheit6 · schau]";
    const namen = mutante === "ohne-wurf-name" ? [...satz.matchAll(ANKUNFT_NAME)].map((m) => m[1]) : bruchNamen(satz);
    if (!namen.includes("THREE")) f.push(`(1) der Gegenstand des Wurfs ist kein Name: ${JSON.stringify(namen)}`);
    const diffe = { a1: "+++ b/stamm/x.js\n+    const leitstand = 1;\n", b2: "-        const alt = 0;\n+        const tyre = new THREE.Mesh(g, m);\n", c3: "+    v = new THREE.Vector3();\n" }; // prettier-ignore
    const kopf = mutante === "ohne-wurf-name" ? (namen.length ? "?" : null) : bruchKopf(satz, ["a1", "b2", "c3"], (h) => diffe[h]);
    if (kopf !== "b2") f.push(`(2) der Täter des Satzes ist der jüngste Kopf, der THREE nennt (b2), nicht ${kopf}`);
    if (bruchKopf("BEWOHNER: das Wege-Netz zerfällt in 5 Teile", ["a1", "b2"], (h) => diffe[h]) !== null) f.push("(3) ein Satz ohne Namen nennt einen Kopf");
    // (3b) DER FALL VOM 7.12. (werk24): der Wurf fiel im Rahmen `_szeneSkalaMessen`, ein gelandeter Kopf trug nur `.push(` — der Rahmen
    // führt, die gelesene Eigenschaft nie; steht das Buch des Rahmens als fremder Tausch, ist sein Autor der Täter und die Wunde reist zu ihm
    const w7 = "Loop-Frame-Fehler abgefangen (die Welt läuft weiter): TypeError: Cannot read properties of undefined (reading 'push') at AnazhRealm._szeneSkalaMessen (blob:http://localhost:4396/5e7c:1:2)"; // prettier-ignore
    const d7 = { k72: "+        z.push(stunde);\n", k99: "+    _szeneSkalaMessen(st) {\n" };
    const k7 = mutante === "rahmen-blind" ? (bruchNamen(w7).includes("push") ? "k72" : null) : bruchKopf(w7, ["k72", "k99"], (h) => d7[h]);
    if (k7 !== "k99") f.push(`(3b) der Rahmen des Wurfs führt: _szeneSkalaMessen steht im Diff von k99, „push“ in k72 — Täter ${k7}, Soll k99`);
    const buch7 = "class R {\n    _szeneSkalaMessen(st) {\n        st.x.push(1);\n    }\n}\n";
    const ft7 = bruchFremdTausch(w7, [{ datei: "stamm/dirigent-regler.js", autor: "diaet1", blob: "3587692fab", seitS: 660 }], () => buch7);
    const wu7 = ft7 && folgeWunde({ rot: ["Bruch-Buch: " + w7], taeter: [ft7.zeile] }, 5, "RADEON", 4496);
    const am7 = wu7 ? wundenAmTaeter([wu7], { "/w23": { name: "werk23", gelandet: [{ h: "3587692fab" }] }, "/d1": { name: "diaet1", gelandet: [] } }, new Map(), 6) : []; // prettier-ignore
    if (!ft7 || ft7.autor !== "diaet1" || !wu7 || wu7.autor !== "diaet1" || am7.map((x) => x.baum).join() !== "/d1") f.push(`(3c) der fremde Tausch, dessen Buch den Rahmen definiert, ist der Täter und seine Wunde reist nur zum Baum seines Autors — ${JSON.stringify({ ft7, wu7, am7 }).slice(0, 300)}`); // prettier-ignore
    if (bruchFremdTausch(w7, [{ datei: "stamm/x.js", autor: "diaet1", blob: "3587692fab" }], () => "class R {\n    _anders() {}\n}\n")) f.push("(3d) ein fremder Tausch, dessen Buch den Rahmen nicht definiert, ist kein Täter"); // prettier-ignore
    // (3e) DER FALL VOM 15.12. 21:26:05 (A214): die Absage der Grafikkarte trägt keinen Namen — Täter ist der jüngste Tausch VOR ihrer Uhr
    // (der Koordinator, 70 s davor), nie der Tausch danach (platz4, 10 s nach dem Satz) und nie „ohne Kopf“
    const g214 = "GPU-VALIDIERUNG (stoff-instanz _gpuWacheMeldung, pipeline, #3): PIPELINE-ABSAGE renderPipeline_MeshStandardNodeMaterial_7577: Vertex buffer count (9) exceeds the maximum number of vertex buffers (8)."; // prettier-ignore
    const T214 = [{ nr: 150, autor: "platz3", datei: "stamm/x.js", blob: "aaaa1111bb", seitS: 900 }, { nr: 153, autor: "koordinator", datei: "artifacts/entwurf/fluss/index.html", blob: "7ccf8404aa", seitS: 90 }, { nr: 154, autor: "platz4", datei: "stamm/bild-himmel.js", blob: "bbbb2222cc", seitS: 10 }]; // prettier-ignore
    const J214 = 1e12;
    const tv = mutante === "uhr-blind" ? { autor: T214[T214.length - 1].autor } : bruchTauschVor(g214, T214, J214 - 20e3, J214);
    if (!tv || tv.autor !== "koordinator" || !/7ccf8404 koordinator: tausch artifacts\/entwurf\/fluss\/index\.html \(Akt 153\) kam 70 s vor dem Satz/.test(tv.zeile)) f.push(`(3e) die Absage der Grafikkarte steht am jüngsten Tausch vor ihrer Uhr (koordinator, 70 s): ${JSON.stringify(tv)}`); // prettier-ignore
    if (bruchTauschVor("VORLAUF SCHLEIFT: der Schirm wartet", T214, J214 - 20e3, J214) || bruchTauschVor(g214, T214, J214 - 2000e3, J214)) f.push("(3f) ein Satz ohne GPU-Wache oder ohne Tausch im Fenster vor ihm hat einen Täter nach der Uhr"); // prettier-ignore
    const gesund = { art: "laden", um: "u1", ort: [-54, -181], seitS: 290.6, stufen: { boden: 234.2, bauten: 237.7, wald: 208.2, leute: 236.1, wagen: 62.4 }, steht: 244 }; // prettier-ignore
    const lang = { ...gesund, seitS: 230, stufen: { ...gesund.stufen, leute: null, boden: 204.4, bauten: 206.5 }, steht: null };
    const wald = { art: "laden", um: "u2", ort: [-54, -181], seitS: 581, stufen: { boden: 306.9, bauten: null, wald: 305.3, leute: 73.2, wagen: 2.8 }, steht: null, grund: "Dorf offen 1" }; // prettier-ignore
    if (ankunftOffen(gesund) || ankunftOffen(lang)) f.push("(4) die gesunde Ankunft (alle Stufen bis 244 s, leute offen 22 s nach der letzten) ist ROT");
    const ao = ankunftOffen(wald);
    if (!ao || !/bauten 581 s nach dem Laden offen, die letzte Stufe schloss bei 307 s \(die Welt: Dorf offen 1\)/.test(ao.zeile)) f.push(`(5) die Ankunft ohne Dorf: ${ao && ao.zeile}`); // prettier-ignore
    const N = { gesehen: null, ankunft: new Set(), taeter: null };
    const T = { h: "b2", zeile: "b2 micha: verkehr: die Welt wiegt den Wagen aus seinen Teilen" };
    const J = { h: "a1", zeile: "a1 MiguellD: schau" };
    const von = (b) => (mutante === "ohne-wurf-name" ? null : bruchKopf(b, ["a1", "b2", "c3"], (h) => diffe[h]) === "b2" ? T : null);
    const s = (...b) => ({ bruch: ["HÖHE: getTerrainHeightAt liest ohne Hydrosphäre", ...b] });
    const u0 = nachleseUrteil(N, s(), gesund, von, 1, () => J);
    const u1 = nachleseUrteil(N, s(satz, "BEWOHNER: das Wege-Netz zerfällt in 5 Teile", "STOFF: x — _ortPlan is not a function [Akt 9 · bau3 · tausch]"), gesund, von, 2, () => J); // prettier-ignore
    const u2 = nachleseUrteil(N, s(satz), wald, von, 3, () => J);
    const u3 = nachleseUrteil(N, s(satz), wald, von, 4, () => J);
    if (u0 !== null) f.push(`(6) die erste Lese lernt still: ${JSON.stringify(u0)}`);
    if (!u1 || !u1.taeter || u1.taeter.h !== "b2" || u1.rot.length !== 1 || !/THREE is not defined/.test(u1.rot[0]) || u1.offen.length !== 1) f.push(`(7) der Satz des Fadens steht ROT am Täter, der Satz ohne Namen OFFEN, der Tausch eines Machers nirgends: ${JSON.stringify(u1)}`); // prettier-ignore
    if (!u2 || !u2.taeter || u2.taeter.h !== "b2" || u2.rot.length !== 1 || !/^DIE ANKUNFT SCHLIESST NICHT/.test(u2.rot[0])) f.push(`(8) die Ankunft ohne Dorf steht am Täter des Satzes: ${JSON.stringify(u2)}`); // prettier-ignore
    if (u3 !== null) f.push(`(9) dasselbe steht EINMAL: ${JSON.stringify(u3)}`);
    if (!mutante && !folgeNachleseSelbsttest("ohne-wurf-name").length) f.push("Mutante (der Wurf trägt keinen Namen) blieb grün — der Selbsttest sieht den Täter nicht");
    if (!mutante && !folgeNachleseSelbsttest("uhr-blind").length) f.push("Mutante (der Täter ohne Uhr: der jüngste Tausch überhaupt) blieb grün — der Fall vom 15.12. misst nichts"); // prettier-ignore
    if (!mutante && !folgeNachleseSelbsttest("rahmen-blind").length) f.push("Mutante (der Rahmen des Wurfs zählt nicht, „push“ führt) blieb grün — der Fall vom 7.12. misst nichts");
    return f;
}
async function folgeAnkunftSelbsttest(mutante = null) {
    const f = [];
    const an = mutante === "immer-kopf" ? () => false : folgeAnkunft;
    const satz = "Bruch-Buch: WELTBILD NICHT GANZ: das erste Weltbild steht, SkinnedMesh (MeshStandardNodeMaterial_391) nicht gezeichnet — 11 Programme kamen nicht (Deckel)"; // prettier-ignore
    if (!an(satz, "+    const leitstand = 1; // Bildflaeche in Ruhe\n")) f.push("(1) der Leitstand-Kopf ohne SkinnedMesh trägt den Satz");
    if (an(satz, "+  mesh = new THREE.SkinnedMesh(g, m);\n")) f.push("(2) ein Kopf, der SkinnedMesh schreibt, verliert den Satz an die Ankunft");
    if (an("der Loop wirft: TypeError: x is not a function", "")) f.push("(3) der Wurf des Loops gehört nie der Ankunft");
    if (an("Bruch-Buch: HÖHE: _hoeheAm liest ohne Kachel", "-function _hoeheAm(x) {\n")) f.push("(4) `_hoeheAm` im Diff → Kopf");
    // DER WURF IM FADEN NENNT SEINEN CODE (takt 9, Meister 6.12.: Daetert kehrte nach 5dbd9ffc nicht wieder, die Folge hieß es Ankunft):
    // ohne Namen gehört der Satz der Ankunft, mit dem Stapel des Fadens (`_bruchMelden` `wo`) dem Kopf, dessen Diff `teilKg` schreibt
    const ort = "Bruch-Buch: ORT: der Ort-Faden warf (ort-wahl) — THREE is not defined";
    const teil = "+            teile = P.masseKg > 0 ? null : teilKg(P),\n";
    if (!an(ort, teil) || an(`${ort} · im Code epocheStoff ← epocheTafel ← baueFahrzeug ← teilKg`, teil)) f.push("(9) der Wurf im Faden mit seinem Code gehört dem Kopf, der ihn schreibt"); // prettier-ignore
    // DIE HAND, DIE GRUB, und DER LESE-RUF (`bruchFremd`): die Edit-Stufen und das Zeichen eines Lese-Rufs gehören nie dem Kopf
    const fr = mutante === "immer-kopf" ? () => null : bruchFremd;
    if (!fr("Bruch-Buch: VERKEHR: Markt fährt keinen Wagen — keine fahrbare Wende (Wenden im Plan 2, Stufen k0 1>3@-51/-182 92.02→88.52 edit (Plan 92.02) k1 0>5@-139/-207 90.22→86.84 edit (Plan 90.25))")) f.push("(6) die Edit-Stufen färbten den Kopf"); // prettier-ignore
    if (fr("Bruch-Buch: VERKEHR: Markt fährt keinen Wagen — keine fahrbare Wende (Wenden im Plan 2, Stufen k0 1>3@-51/-182 92.02→88.52 edit (Plan 92.02) k1 0>5@-1/-2 90.22→86.84 grund (Plan 90.25))")) f.push("(7) eine Stufe im Grund gehört dem Kopf, auch neben einer Edit"); // prettier-ignore
    if (!fr("HÖHE: getTerrainHeightAt liest an der Kachel 1,0 ohne ihre Hydrosphäre [Akt 900003 · nexus4 · lesen]")) f.push("(8) der Lese-Ruf mit Zeichen färbte den Kopf"); // prettier-ignore
    let band = "FOLGE ROT · 1695e75e4a1 MiguellD · WELTBILD NICHT GANZ: das erste Weltbild steht, SkinnedMesh (MeshStandardNodeMaterial_391) nicht gezeichnet — 11 …"; // prettier-ignore
    let wunden = [{ kopf: "1695e75e4a1", zeile: "WELTBILD NICHT GANZ: das erste Weltbild steht, SkinnedMesh (MeshStandardNodeMaterial_391) nicht gezeichnet — 11 Programme kamen nicht (Deckel)" }, { kopf: "ed7fdddfd17", zeile: "HÖHE: x" }]; // prettier-ignore
    const blatt = (behalte) => { const n = wunden.length; wunden = wunden.filter(behalte); return n - wunden.length; }; // prettier-ignore
    const z = mutante ? null : await folgeBandPruefen(async () => band, () => "+ leitstand\n", async (t) => (band = t), blatt);
    if (!mutante && (band !== null || wunden.length !== 1 || !/fällt, 1 Wunde mit/.test(z || ""))) f.push(`(5) das stehende Band fällt mit seiner Wunde: Band ${band} · Wunden ${wunden.length} · ${z}`); // prettier-ignore
    if (!mutante && !(await folgeAnkunftSelbsttest("immer-kopf")).length) f.push("Mutante (jeder Satz gehört dem Kopf) blieb grün — der Selbsttest sieht die Ankunft nicht");
    return f;
}

// DER STAND DER WELT GEGEN DEN BAUM (werkzeug2, A85; Meister 13.12.: eine verweigerte Landung im Meister-Baum war 799a5a79f0, die Folge
// nannte ihn der Tür, das Rot legte ihn zurück — die Folge las „nicht Vorfahr“ als „am Baum“, schwieg, und die Tür stand an einem Kopf in
// keinem Zweig, LINIE VORAUS je Takt). Argo CD 2024 (operator-manual/high_availability): der Abgleich vergleicht lebend ↔ Soll per Diff, nie
// per Abstammung, Takt 180 s. Fälle: landet (die Landung DIESES Baums läuft — die Folge nennt nichts) · ohne · gleich · vorfahr ·
// neben (der Klon kennt den Kopf, er liegt neben der Linie — Diff Welt ↔ Baum, getauscht, der Kopf gesetzt) · unbekannt (beim Namen)
function weltStand(aktWelt, kopf, { kennt, vorn, landet = false }) {
    if (landet) return { fall: "landet", welt: null, zeile: "die Landung dieses Baums läuft — die Folge nennt der Tür keinen Kopf, bis sie schob oder zurücklegte" }; // prettier-ignore
    if (!aktWelt) return { fall: "ohne", welt: kopf, zeile: null };
    if (aktWelt === kopf) return { fall: "gleich", welt: kopf, zeile: null };
    if (!kennt(aktWelt)) return { fall: "unbekannt", welt: kopf, zeile: `die Welt nennt ${aktWelt.slice(0, 10)}, den dieser Klon nicht kennt — die Folge tauscht, was der Baum an ${kopf.slice(0, 8)} anders trägt als ihr letzter Tausch, und setzt den Kopf` }; // prettier-ignore
    if (vorn(aktWelt, kopf)) return { fall: "vorfahr", welt: aktWelt, zeile: null };
    return { fall: "neben", welt: aktWelt, zeile: `die Welt stand neben der Linie an ${aktWelt.slice(0, 8)} (in keinem Vorfahr des Baums ${kopf.slice(0, 8)}) — die Folge tauscht den Unterschied und setzt den Kopf` }; // prettier-ignore
}
// DER NERV (`weltNebenSchweigt`): schweigt ein Schritt, ist der Fall ohne · gleich · landet — oder ein Tausch fiel an diesem Kopf; jedes
// andere Schweigen ließ die Tür an einem fremden Kopf stehen (Schwelle 0: die Folge nennt den Kopf im selben Takt, Argo CD OutOfSync)
const weltNebenSchweigt = (stand, schweigt, fiel) => (schweigt && !fiel && !["ohne", "gleich", "landet"].includes(stand.fall) ? `die Folge schwieg an einer Welt ${stand.fall} (${String(stand.welt || "").slice(0, 10)}) — die Tür bleibt an einem Kopf, den der Baum nicht trägt` : null); // prettier-ignore
// DER GEFALLENE KOPF UND SEIN VORHER (A160, Koordinator 16.12.: nach einem Rückzug versuchte die Folge denselben Kopf nie wieder):
// die Kennung des Vorher ist, was die Welt trägt — ihr Kopf und der letzte Tausch je Liste (`/akt` welt · tausch, nach einem Rückzug
// steht die Liste wieder wie davor); fiel der Kopf an DIESEM Vorher, schweigt sie, ändert es sich, versucht sie ihn EINMAL erneut
// (Argo Rollouts: ein abgebrochener Rollout startet neu, sobald sich seine Eingabe ändert, nie im Takt). (rein)
const folgeVorherKennung = (akt) => {
    const t = (akt && akt.tausch) || [];
    const l = t[t.length - 1];
    return `${(akt && akt.welt) || ""}|${t.length}|${l ? `${l.datei}:${l.blob || ""}` : ""}`;
};
const folgeFielSchweigt = (fiel, kopf, kennung, mutante = null) => !!(fiel && fiel.kopf === kopf && (mutante === "nie wieder" || fiel.vorher === kennung)); // prettier-ignore
// DIE MARKE DER LANDUNG (`lande` legt sie zwischen dem eigenen Kopf und Schub oder Zurücklegen): sie gilt, solange ihr Prozess lebt
const landeMarkeLebt = (marke, lebt, jetzt, fristMs = 20 * 60e3) => !!(marke && Number.isFinite(marke.pid) && Number.isFinite(marke.seit) && jetzt - marke.seit < fristMs && lebt(marke.pid)); // prettier-ignore
function weltStandSelbsttest(mutante = null) {
    const f = [];
    const st = mutante === "nur-vorfahr" ? (a, k, o) => { const s = weltStand(a, k, o); return s.fall === "neben" ? { fall: "gleich", welt: k, zeile: null } : s; } : weltStand; // prettier-ignore
    const linie = ["a1", "b2", "c3"]; // a1 → b2 → c3, daneben n9 (bekannt, kein Vorfahr), x0 unbekannt
    const kennt = (h) => linie.includes(h) || h === "n9";
    const vorn = (a, b) => linie.includes(a) && linie.includes(b) && linie.indexOf(a) <= linie.indexOf(b);
    const g = st("c3", "c3", { kennt, vorn });
    if (g.fall !== "gleich" || weltNebenSchweigt(g, true, false)) f.push(`(1) Welt = Baum schweigt: ${JSON.stringify(g)}`);
    const v = st("a1", "c3", { kennt, vorn });
    if (v.fall !== "vorfahr" || v.welt !== "a1") f.push(`(2) die Welt als Vorfahr holt nach: ${JSON.stringify(v)}`);
    const n = st("n9", "c3", { kennt, vorn });
    if (n.fall !== "neben" || n.welt !== "n9" || !/neben der Linie an n9/.test(n.zeile || "") || !weltNebenSchweigt(n, true, false)) f.push(`(3) die Welt neben der Linie tauscht und nennt sich, ihr Schweigen reißt: ${JSON.stringify(n)}`); // prettier-ignore
    const u = st("x0abcdef12", "c3", { kennt, vorn });
    if (u.fall !== "unbekannt" || u.welt !== "c3" || !/x0abcdef12, den dieser Klon nicht kennt/.test(u.zeile || "")) f.push(`(4) der unbekannte Kopf steht beim Namen: ${JSON.stringify(u)}`); // prettier-ignore
    const l = st("n9", "c3", { kennt, vorn, landet: true });
    if (l.fall !== "landet" || l.welt !== null || weltNebenSchweigt(l, true, false)) f.push(`(5) die laufende Landung nennt keinen Kopf: ${JSON.stringify(l)}`); // prettier-ignore
    if (st(null, "c3", { kennt, vorn }).fall !== "ohne") f.push("(6) eine Welt ohne Kopf steht am Baum");
    if (weltNebenSchweigt(n, true, true)) f.push("(7) ein gefallener Tausch an diesem Kopf schweigt still");
    const J = 1e9;
    if (!landeMarkeLebt({ pid: 7, seit: J - 1e3 }, () => true, J) || landeMarkeLebt({ pid: 7, seit: J - 1e3 }, () => false, J) || landeMarkeLebt({ pid: 7, seit: J - 30 * 60e3 }, () => true, J) || landeMarkeLebt(null, () => true, J)) f.push("(8) die Marke gilt nur mit lebendem Prozess in der Frist"); // prettier-ignore
    // (9) der gefallene Kopf: am selben Vorher still, an einem neuen Vorher EINMAL erneut, an einem neuen Kopf frei
    const a0 = { welt: "c3", tausch: [{ datei: "stamm/a.js", blob: "b1" }] };
    const a1 = { welt: "c3", tausch: [...a0.tausch, { datei: "stamm/b.js", blob: "b2" }] };
    const fiel = { kopf: "c3", vorher: folgeVorherKennung(a0) };
    const FS = (k, a) => folgeFielSchweigt(fiel, k, folgeVorherKennung(a), mutante === "nie-wieder" ? "nie wieder" : null);
    if (!FS("c3", a0) || FS("c3", a1) || FS("d4", a0) || folgeVorherKennung(a0) === folgeVorherKennung(a1)) f.push("(9) der gefallene Kopf schweigt nur an seinem Vorher, ein neues Vorher versucht ihn erneut"); // prettier-ignore
    if (!mutante && !weltStandSelbsttest("nie-wieder").length) f.push("Mutante „nie wieder“ (die Folge vor A160) blieb grün — der Selbsttest sieht das neue Vorher nicht");
    if (!mutante && !weltStandSelbsttest("nur-vorfahr").length) f.push("Mutante (nur der Vorfahr zählt, wie bis 13.12.) blieb grün — der Selbsttest sieht die Welt neben der Linie nicht");
    return f;
}

Object.assign(WERKBANK_NAMEN, { weltStand, weltNebenSchweigt, folgeVorherKennung, folgeFielSchweigt, landeMarkeLebt, weltStandSelbsttest, urteilZeilen, urteilBefehl, GRIFF_MS, griffZeilen, folgeTraegt, standGesagt, standSchluessel, standSag, KARTE_BUCHUNG, KARTE_STAND, KARTE_BAUM, karteStandSchreiben, karteZeile, landeBuchungZeile, karteAusMappe, mappeAusDatei, karteMappeBefehl, ANKUNFT_NAME, folgeAnkunft, FEHLER_NAME, bruchNamen, nameImDiff, RAHMEN_NAME, bruchRahmen, bruchFremdTausch, bruchTauschVor,bruchKopf, ANKUNFT_FRIST_S, ankunftOffen, folgeBandPruefen, folgeNachleseSelbsttest, folgeAnkunftSelbsttest }); // prettier-ignore
module.exports = { binden: () => { ({ Absage, URTEIL, WL, bruchFremd, endeMit, folgeWunde, fs, gitDa, gitKennung, gitRuf, gitText, hat, mappeLesen, nachleseUrteil, opt, path, root, rufe, sleep, urteilOrt, wundenAmTaeter } = WERKBANK_NAMEN); } }; // prettier-ignore
