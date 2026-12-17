"use strict";
// werkbank-lande-befehl.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): landeBefehl · landeMain · studioHalterDesBaums
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
let { ABNAHME_BUCH, ABNAHME_WEG, EXISTENZ_DATEIEN, FOLGE_OHNE_WELT, LANDE_RENNEN, LANDE_SCHLOSS, LANDE_TAKT_BRAUCHT, LINIE_REF, NAMEN_BUCH, PORT, REITER_SEITE, STUDIO_PFLICHT, WERKBANK, WERK_HL, WL, abnahmeBuchLesen, abnahmeBuchen, abnahmePatch, argv, autorName, eigeneZeilen, existenzOhneSperre, fetchZweig, frageJeProzess, fs, gitDa, gitKennung, gitRuf, gitText, gitZeile, halterNein, hat, karteAusMappe, kernVon, klonWert, ladeTafel, landeAblegen, landeAbnahme, landungFehlt, landungFehltZeile, landeBasis, landeBetreff, landeBuchungZeile, landeEigen, landeFremd, landeHaupt, landeJsonZurueck, landeRennen, landeRotZuerst, landeSchloss, landeSchlossZeile, landeVoraussetzungen, landeZeilenZurueck, mappeLesen, namenFehlen, namenLeser, nervDrucken, nervLesen, opt, ortRufer, path, platzEnde, selbstBeleg, root, rufGlied, studioAbloesen, studioAkt, urteilVon, werkJson, werkbankRuf, zeugenBuchen } = WERKBANK_NAMEN; // prettier-ignore
// (platz8 A134) DER LAUF GEHT WEITER statt RENTE (schritt.cjs RENTE, lauf1): nach jeder Landung, jedem VERWORFEN und jedem A verlangte die
// Werkbank `wort --an koordinator` und das Ende des Machers — ein Verfahrens-Ruf je Landung (Lauf 8abf4826d2: wort 4 von 7) und ein frischer
// Macher je Stufe; seit platz-kreis 14.12. 00:54 setzt der Koordinator DENSELBEN fort, das Ende des Agenten IST sein Bericht (wort.cjs:1907)
// und VERWORFEN schreibt sein Wort selbst (Z. 166) — Cooper 1990: das Tor ist ein Punkt, kein Gang
// (rein) die Zeile der Mappe ohne ihre Blatt-Lücken: „MAPPE <png> · Soll aus dem Brief ↔ Ist n von m (…) · k Bilder“ → „MAPPE <png> · k Bilder“
const ohneBlattLuecken = (z) => String(z).replace(/ · Soll aus dem Brief ↔ Ist .*? · (\d+ Bilder)$/, " · $1");
const WEITER ="LAUF GEHT WEITER: kein Wort, kein Blatt — dein Kopf steht in deiner Kachel; bau am selben Bild weiter und lande die nächste Stufe; dein Schluss sind drei Sätze (Geschnitten · Gemessen · Offen) mit dem Pfad deines Bild-Paars in deiner Antwort, erst wenn das Bild neben der Referenz steht"; // prettier-ignore

async function landeBefehl() {
    const t0 = Date.now();
    const BETRIEB = require("../diag-betriebsgesetz.cjs");
    const g = (...a) => gitRuf(...a);
    // (platz8 A134, Koordinator 15.12.) DIE LETZTE ZEILE IST DAS URTEIL DER LINIE: jedes Ende von `lande` — Rot, Halt, --trocken, Wurf, der
    // Lauf mit dem Code der Linie — schließt mit GENAU einer Zeile `GELANDET <kopf> auf origin/welt` (eigene Lesung `git branch -r
    // --contains`) oder `NICHT GELANDET: <Grund>`, auch ohne Wächter; bis hier las der Macher sein Ende aus verstreuten Zeilen
    let schlussGrund = "";
    if (!process.env.WERKBANK_LANDE_NEU)
        process.on("exit", (code) => {
            let kopf = "", enthalten = false; // prettier-ignore
            try {
                kopf = g("rev-parse", "HEAD").stdout.trim();
                enthalten = /^\s*origin\/welt\s*$/m.test(g("branch", "-r", "--contains", "HEAD").stdout);
            } catch {}
            console.log(WERKBANK_NAMEN.landeSchlussZeile(code, kopf, enthalten, schlussGrund));
        });
    // ein Griff, der den Index schreibt, wartet ein fremdes Schloss ab (`landeSchloss`): höchstens LANDE_SCHLOSS.versuche Rufe
    const gs = (...a) => {
        for (let i = 1; ; i++) {
            const r = g(...a);
            if (r.status === 0 || !landeSchloss(r.stderr) || i >= LANDE_SCHLOSS.versuche) return r;
            Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, LANDE_SCHLOSS.pauseMs);
        }
    };
    // DAS ROTE lande RÄUMT SELBST (werk27; diaet5 7.12.: nach einem Rot hinter dem Commit wollte der zweite Versuch den Index — „-m ohne
    // Index“ —, der Macher brauchte `git reset --soft HEAD~1` von Hand): den Kopf, den DIESER Lauf aus dem Index machte, legt jedes Rot vor
    // dem Schub zurück in den Index (auch nach dem Umsetzen auf die Linie und im Lauf mit dem Code der Linie) — derselbe Ruf `lande -m`
    // trägt ihn wieder. `gemacht`: der Betreff des eigenen Kopfs, solange er HEAD ist
    let gemacht = null;
    const zuruecklegen = () => {
        if (!gemacht || g("log", "-1", "--format=%s").stdout.trim() !== gemacht) return "";
        const r = gs("reset", "-q", "--soft", "HEAD~1");
        gemacht = null;
        return r.status === 0 ? " · dein Kopf liegt wieder im Index, derselbe Ruf `lande -m …` trägt ihn" : ` · dein Kopf blieb (reset: ${gitZeile(r)})`;
    };
    // die Liste zuerst, die Grund-Zeile (absage.cjs GRUND_ZEILE) zuletzt: sie nennt den Rot-Grund und die Regeln der Halte oben
    const rot = (z) => ((schlussGrund = String(z || "").split("\n").pop()), console.error(`${halte.length ? `${halteZeile()}\n` : ""}❌ LANDE ROT · ${z === halteZeile() ? `${halte.length} Halt${halte.length === 1 ? "" : "e"} oben (${[...new Set(halte.map((h) => h.regel.replace(/ \(.*$/, "")))].map((r) => `${r} ×${halte.filter((h) => h.regel.startsWith(r)).length}`).join(", ")})` : `${z}${halte.length ? ` · dazu ${halte.length} Halt${halte.length === 1 ? "" : "e"} oben` : ""}`} — nichts gelandet (${((Date.now() - t0) / 1000).toFixed(1)} s)${zuruecklegen()}`), process.exit(1)); // prettier-ignore
    // ALLE HALTE EINES KOPFS IN EINEM RUF (platz5 A134; Schöpfer 14.12. „ein Werkzeug statt fünf Flicken“ — sukzession, mikroben, bewohner
    // und gebirge liefen je bis zu fünfmal `lande`, jeder Lauf nannte den NÄCHSTEN Halt): jede Regel über dem Inhalt des Kopfs (Urteil,
    // Halter, Rückbau, Betreff, Existenz, Prozess, Namen, Wand des Bilds) schreibt ihren Halt in die Liste und der Lauf geht weiter; rot
    // endet er sofort nur, wo er nicht weiter KANN (kein Name, kein Index, keine Linie, ein Konflikt). Vor dem Schub — und in `--trocken` —
    // steht die volle Liste: je Halt Regel mit Datei:Zeile, was fehlt, der Griff. Band: Shingo 1986 (Poka-Yoke, jeder Fehler an seiner
    // Quelle), Nielsen 1994 H9 (die Meldung nennt das Problem und den Weg). Läufe bis zur vollen Liste eines Kopfs 5 → 1
    const halte = [];
    // (platz7 A150) derselbe Grund steht einmal: die Vorab-Wand (≤ 3 s) und die Wand am Kopf nennen dieselbe Lücke nie zweimal
    const halt = (regel, was, ort = ortRufer(1)) => (halte.some((h) => h.was.endsWith(String(was)) || String(was).endsWith(h.was)) ? 0 : halte.push({ regel, ort, was: String(was) })); // prettier-ignore
    const halteZeile = (H = halte) => `${H.length} HALT${H.length === 1 ? "" : "E"} zwischen Kopf und Linie:\n${H.map((h, i) => `  (${i + 1}) ${h.regel} [${h.ort || "?"}] — ${h.was}`).join("\n")}`; // prettier-ignore
    const autor = autorName();
    if (!autor) rot("der Macher trägt keinen Namen — WERKBANK_AUTOR=<name>");
    let eBlatt = null; // (tuer5) das Nutzwert-Blatt des Machers, wie die Tür es zur Landung nennt — es wird die Zeile NUTZWERT im Rumpf
    let vierQuelle = null; // (platz5, A42) Blätter der Tür und fünf Zeilen des Briefs — LEHRE · GLIED · QUELLE · GRIFF im Rumpf
    let buchungZ = null; // (platz1, A1) die Zeile BUCHUNG mit der Sprosse der Plan-Zeile — sie geht in den Rumpf, nicht nur auf die Konsole
    let rotZuerstT = null; // (platz3) der Täter des Rot-Kopfs: sein eigener Weg durch das Urteil (`urteilDerTuer` o.rotZuerst)
    let fern = null; // (platz1 A134) die Spitzen der Ferne aus EINEM Blick (`linieHolen`) — Linie, main, Tafel
    let weltK = ""; // (platz8 A159) die kranke Welt (`weltKrank`): Heim oder Meister-Welt :4496 tot oder heilend — das Bild ist dann geschuldet, kein Halt
    // DER NERV VOR DER LANDUNG (werkbank1): die Zeile der Welt und die Prozesse neben der Tür, bevor der Zug sie berührt
    {
        const tuer = Number(klonWert("werkbank.welt")) || PORT;
        // die Landung beginnt (werk 14, `kachelStufe`): bis „A“ wartet die Kachel auf sie — Rebase, Haken und Schub sind kein Stillstand
        // (werk 7) DIE LANDUNG BEGINNT NUR MIT ALLEN BLÄTTERN VOR „A“ (bis platz5 A134 `sprungFehlt`, gefallen: kein Blatt ist Pflicht): fehlt eines, weigert sich die
        // Tür beim Namen, und `lande` endet ROT, bevor es etwas berührt — der Hinweis „METHODE: … ohne …“, der nie sperrte, fiel
        // DER ROT-KOPF IST LANDBAR (tuer4; Koordinator 8.12.: ferne1 heilte die stehende Leinwand an 4496, 1ed903c4, K 4 von 4 im Soll —
        // `schritt A` und `lande` verlangten die Blätter seines Studio-Briefs, die Heilung lebte nur als fremder Tausch, und die Treppe 0
        // hätte sie beim nächsten Wurf zurückgetauscht): nennt der Kopf „Rot zuerst: <Täter>“ (Betreff oder Rumpf), landet er mit dem
        // K-Blatt allein — der Täter steht im Rumpf, die Heilung im Soll-Ist; die Wand des Studio-Bilds gilt für ihn nicht
        // (platz7, FUND fec75633e1) nur der Text DIESES Kopfs: `-m`/`-F`, sonst der gebaute Kopf, solange er nicht schon auf der Linie steht
        const fRot = opt("-F", "");
        const rotT = require("./schritt.cjs").rotText({ m: opt("-m", "") || "", f: fRot && fs.existsSync(fRot) ? fs.readFileSync(fRot, "utf8") : "", kopf: gitDa("log", "-1", "--format=%B").stdout || "", kopfGelandet: gitDa("merge-base", "--is-ancestor", "HEAD", "origin/welt").status === 0 }); // prettier-ignore
        const rotZuerst = (rotZuerstT = landeRotZuerst(rotT));
        const st = await werkbankRuf(tuer, "/schritt", { landet: true, ...(rotZuerst ? { rot: rotZuerst } : {}) }, AbortSignal.timeout(2000)).catch(() => null);
        // (platz1 A134) die Weigerung einer ÄLTEREN Tür um ein Blatt hält nicht mehr: das Urteil rechnet der Baum (`urteilVon`) aus Bild und Zahl
        if (st && st.fehler) (/Blatt|Blätter|schritt [EKA]\b|vor „A“/.test(st.fehler) ? console.log(`LANDE · die Tür nennt ${String(st.fehler).slice(0, 160)} — kein Blatt ist Pflicht, das Urteil rechnet der Baum`) : rot(st.fehler)); // prettier-ignore
        eBlatt = (st && st.schritt && st.schritt.blaetter && st.schritt.blaetter.E) || null;
        rufGlied("Tür");
        // DIE VIER BLÄTTER HALTEN VOR DEM SCHUB (platz5, A42; Shingo 1986 Poka-Yoke — 4 Halte NACH dem Schub, weil LEHRE · GLIED · QUELLE ·
        // GRIFF nur im Schritt standen): der Rumpf erbt sie aus den Blättern der Tür und dem Brief; fehlt eins, hält `lande` hier beim Namen
        if (/\d$/.test(autor) && !rotZuerst && st && st.schritt) {
            vierQuelle = { blaetter: st.schritt.blaetter || {}, fuenf: require("./brief.cjs").briefFuenf(autor) };
            // (platz1 A134) die vier Zeilen stehen im Rumpf, soweit es sie gibt — ein fehlendes Blatt hält die Landung nicht mehr; (platz8 A134)
            // und es ruft keinen `schritt` mehr nach: die Zeile „der Rumpf trägt ohne …“ (rumpfVier hier) fiel, der Rumpf erbt sie unten
        }
        // die Spitzen der Linie, des main und die Spur der Tafel in EINEM Blick der Ferne (`linieHolen`: geholt wird nur, was fehlt —
        // vorher zahlten welt, Tafel, main und die Karte je einen fetch, ≈ 5–7 s jeder)
        fern = linieHolen(g, ["welt", "main"], gitKennung, [TAFEL_SPUR()]);
        if (fern.fehler) rot(`die Linie kommt nicht: ${fern.fehler}`);
        rufGlied("Holen", fern.geholt.length ? `geholt ${fern.geholt.join("+")}` : "nichts geholt");
        // ZEILE 1 DER LANDUNG (buchung1 9.12.): welche Sprosse dieser Kopf trägt und ob sie bucht, mit dem Wort — vor allem anderen
        let bz;
        try {
            bz = landeBuchungZeile(autor, st && st.schritt && st.schritt.blaetter, st && st.schritt, { geholt: true });
        } catch (e) {
            bz = `BUCHUNG ROT — die Lesung des K warf: ${String((e && e.message) || e).slice(0, 160)}`;
        }
        // die Sprosse der Plan-Zeile aus dem Brief (`fuenf.sprosse`, brief.cjs `zeileSprosse`) — trägt das K sie nicht, steht es hier beim Namen
        const plan = (() => { try { return require("./brief.cjs").briefFuenf(autor).sprosse || null; } catch { return null; } })(); // prettier-ignore
        buchungZ = require("./mappe.cjs").buchungRumpfZeile(bz, plan);
        console.log(`LANDE · ${buchungZ}`);
        if (plan && !require("./mappe.cjs").buchungTag([`SCHLANGE x\n${buchungZ}`]).planImK) console.log(`LANDE · NERV PLAN-SPROSSE: deine Plan-Zeile nennt ${plan}, dein K trägt sie nicht — die Landung bucht sie nicht (schritt K --blatt "${plan} <wort> | <Soll> | <vorher> | <nachher>")`); // prettier-ignore
        rufGlied("Buchung");
        console.log("NERV vor der Landung:");
        const nl = await nervLesen(tuer);
        nervDrucken(nl);
        const meister = tuer === 4496 ? null : await werkbankRuf(4496, "/akt", undefined, AbortSignal.timeout(2000)).catch(() => null);
        weltK = WERKBANK_NAMEN.weltKrank([nl && nl.welt, tuer === 4496 ? "" : WERKBANK_NAMEN.weltZeile(meister).replace(/^WELT/, "WELT :4496")]); // prettier-ignore
        if (weltK) console.log(`LANDE · DIE WELT IST KRANK: ${weltK.slice(0, 200)} — die Wand des Bilds hält nicht, jedes fehlende Bild steht als GESCHULDET mit seinem Nachholer`); // prettier-ignore
    }
    // (platz1 A134) DIE GLIEDER DER LANDUNG IN DER UHR DES GRIFFS (`rufGlied`): bis hier stand alles nach dem Laden als EIN Glied „Ende“ (82,8 s)
    rufGlied("Nerv");
    // DAS GEMEINSAME git-VERZEICHNIS OHNE git-RUF (werk 5; Fund 357c8b1603 der OMEN, git 2.30.1: den Schalter path-format von `rev-parse`
    // gibt es erst ab git 2.31 — das alte git druckte den Schalter wörtlich, der Hauptbaum hieß wie der Schalter): aus `.git`
    // und `commondir` des Baums (`gemeinVon`, scripts/lib/git-frage.cjs), an jedem git gleich
    const vor = landeVoraussetzungen({
        dateien: new Set(["scripts/hooks/pre-push", ...LANDE_TAKT_BRAUCHT.map(([d]) => d)].filter((d) => fs.existsSync(path.join(root, d)))), // prettier-ignore
        hooksPath: g("config", "--get", "core.hooksPath").stdout.trim(),
        haupt: landeHaupt(require("./git-frage.cjs").gemeinVon(root), root), // der Hauptbaum selbst: `npm ci`
    });
    if (vor.length) rot(vor.join(" | "));
    const zweig = g("symbolic-ref", "--short", "-q", "HEAD").stdout.trim();
    if (!zweig) rot("der Baum steht auf keinem Zweig (losgelöster Kopf)");
    const iM = argv.indexOf("-m");
    // `-m <Betreff>` oder `-F <Datei>` (Betreff und Rumpf, wie git commit -F)
    const iF = argv.indexOf("-F");
    // mit -F prüft jede Wand den TEXT (die erste Zeile der Datei), nie ihren Pfad; der Kopf entsteht aus der Datei
    const datF = iM < 0 && iF >= 0 ? String(argv[iF + 1] || "") : "";
    if (datF && !fs.existsSync(datF)) rot(`-F ${datF}: die Datei fehlt`);
    // (platz6, A21a) der Text der Datei ohne Byte-Order-Mark: PowerShell 5.1 `Out-File -Encoding utf8` schreibt EF BB BF vorn, git commit -F trug
    // es in den Betreff (ac57a4f0e9 auf welt) — der Kopf entsteht aus dem gereinigten Text, nie aus den Bytes der Datei
    const textF = datF ? fs.readFileSync(datF, "utf8").replace(/^\uFEFF/, "") : "";
    // (platz8 A134, Koordinator 15.12.: „`lande` nimmt mehrfaches `-m` als Rumpf“) das erste -m ist der Betreff, jedes weitere eine Zeile des
    // Rumpfs — wie git commit -m … -m …; bis hier fiel jedes zweite -m still weg, und eine NERV-Zeile im Rumpf erreichte die Wand nie
    const rumpfM = argv.flatMap((x, i) => (iM >= 0 && i > iM + 1 && argv[i - 1] === "-m" ? [String(x || "")] : []));
    const betreff = iM >= 0 ? String(argv[iM + 1] || "") : datF ? textF.split(/\r?\n/)[0].trim() : "";
    const nimmt = argv.flatMap((x, i) => (argv[i - 1] === "--nimmt" ? [x] : []));
    // (a) der Index wird der Kopf — mit dem Bild dessen, was er trägt (bis hier die Zeile `git diff --cached --stat` im Brief)
    // (platz7 A150) MIT BETREFF NIMMT `lande` DIE BERÜHRTEN GETRACKTEN DATEIEN SELBST IN DEN KOPF (`git add -u`, wie `git commit -a`) — bis hier
    // hielt „-m ohne Index“ und „Ungesichertes außerhalb des Index“ je einen eigenen Ruf; neue Dateien nimmt nur `git add` des Machers
    const offen0 = g("diff", "--name-only").stdout.trim();
    if (betreff && offen0) {
        const a = gs("add", "-u");
        if (a.status !== 0) rot(landeSchlossZeile(a) || `die berührten Dateien kamen nicht in den Index: ${gitZeile(a)}`);
        const n = offen0.split("\n");
        console.log(`LANDE · nimmt ${n.length} berührte Datei(en) in den Kopf: ${n.slice(0, 8).join(", ")}${n.length > 8 ? " …" : ""}`);
    }
    const index = g("diff", "--cached", "--stat").stdout.trim();
    if (betreff && !index) rot("-m ohne Index — dein Baum ändert keine getrackte Datei; neue Dateien nimmt `git add`");
    if (index && !betreff) rot("der Index trägt einen Zug ohne Betreff — `-m \"<Betreff mit Zahl>\"`");
    const offenB = g("diff", "--name-only").stdout.trim();
    if (offenB) rot(`dein Baum trägt Ungesichertes außerhalb des Index (${offenB.split("\n").slice(0, 4).join(", ")}) — nimm es in den Zug (\`git add\`) oder lege es ab, die Linie stellt nur einen sauberen Baum um`); // prettier-ignore
    // DAS AUSCHECKEN IM MOMENT DER TAT (netz1): hält ein anderer lebender Macher eine Datei dieses Zugs früher offen, endet `lande` hier —
    // vor dem Kopf, vor dem Rebase; bis hier zeigte sich derselbe Fall erst als Konflikt im Rebase
    let zugDateien = []; // (platz1) die Dateien des Kopfs — das Urteil nennt sie im Rückweg `tausch … --zurueck`
    {
        const basisW = g("merge-base", "HEAD", "origin/welt").stdout.trim();
        const zug = (zugDateien = [...new Set([...g("diff", "--cached", "--name-only").stdout.split("\n"), ...(basisW ? g("diff", "--name-only", basisW, "HEAD").stdout.split("\n") : [])].map((d) => d.trim()).filter(Boolean))]); // prettier-ignore
        const nein = halterNein("lande", zug);
        if (nein) halt("HALTER", nein);
    }
    // DAS URTEIL DES LAUFS (lauf1, scripts/lib/schritt.cjs `landeUrteil`; bis hier die Richtung, tuer7, mit der Halb-Wand, platz1 f62482d7:
    // ein Kopf mit allen Zeilen GLEICH außer Soll landete halb, ein BESSERER ohne fremden Blocker gar nicht) — aus der K-Tafel vorher ↔
    // nachher: GRÜN landet und schließt die Zeile der Schlange · STUFE landet, die Zeile bleibt oben offen, ihr Vorher ist das Nachher dieses
    // Kopfs (die Zeile URTEIL im Rumpf trägt Pfad und K) · VERWORFEN verweigert: der Zug geht mit `tausch … --zurueck`, der Pfad geht als
    // Wort „VERWORFEN <macher> <schlüssel>: verworfen: <Pfad> weil <Zahl>“ ins Erbe der Zeile. Kein fremder Blocker ist ein Passierschein:
    // ein fremder Bruch ist ein Wort an seinen Halter (`fund`), er hält den Lauf nicht
    let urteil = null;
    // (platz8, A134) OHNE -m URTEILT DER BETREFF DES BEREITEN KOPFS: `lande --trocken -m` legt den Kopf schon (0ad6237d4c), das zweite `lande`
    // trug den Betreff leer ins Urteil und hielt an „dein Betreff nennt keine Zahl“, obwohl der Kopf „214 -> 173 ms“ nennt — es liest den
    // jüngsten eigenen Kopf über origin/welt, der die SCHLANGE nennt
    const betreffU = betreff || (() => { const b = g("merge-base", "HEAD", "origin/welt").stdout.trim(); const s = b ? g("log", "--format=%s", `${b}..HEAD`).stdout.split("\n").map((x) => x.trim()).filter(Boolean) : []; return s.find((x) => /SCHLANGE/.test(x)) || s[0] || ""; })(); // prettier-ignore
    // (platz8 A134, E-27a) DER NERV DES KOPFS (`nervAbnahme`): aus -m, -F und dem eigenen Kopf über der Linie, die Texte am Index — er hebt
    // das Urteil und öffnet die Wand des Bilds
    const nervK = (() => { const text = `${betreffU}\n${rumpfM.join("\n")}\n${textF}\n${index ? "" : g("log", "--format=%B", "origin/welt..HEAD").stdout}`; const dat = g("diff", "--cached", "--name-only", "origin/welt").stdout.split("\n").filter(Boolean); return WERKBANK_NAMEN.nervAbnahme(text, (d) => g("show", `:${d}`).stdout, dat); })(); // prettier-ignore
    // (platz8 A134) eine `NERV `-Zeile, die das Muster verfehlt, hält LAUT mit dem Glied, das fehlt — nie stilles Übergehen zur Wand des Bilds
    if (nervK && nervK.form) rot(`NERV-ZEILE VERFEHLT DAS MUSTER — ${nervK.grund}; Format \`${WERKBANK_NAMEN.NERV_FORMAT}\``);
    // (platz8, A134) DER BETREFF UND DAS HEIM NENNEN DIESELBE ZEILE (`betreffHeimFremd`): sonst urteilt der Lauf mit dem Soll einer fremden
    // Zeile und schriebe sein VERWORFEN in ihr Erbe — `lande` endet hier, vor dem Urteil und vor jedem Wort
    if (/\d$/.test(String(autor)) && betreffU) {
        const BR = require("./brief.cjs");
        const L = BR.landeSchluessel(root, autor);
        // (platz49, Paket 7) die Zeilen desselben `### PAKET` wie das Heim darf der Betreff mit nennen (`paketJe`, ein git show)
        const fremdH = BR.betreffHeimFremd(betreffU, L.schluessel.map((s) => s.split("-")[1]), L.schluessel, null, BR.paketJe(g("show", "origin/koordination:PLAN.md").stdout)); // prettier-ignore
        if (fremdH) rot(fremdH);
    }
    // (platz7 A150) DIE SCHNELLEN WÄNDE VOR JEDEM LANGEN SCHRITT (≤ 3 s; bis hier kamen die Zahl des Betreffs und die Wand des Bilds erst nach
    // dem Urteil ≈ 20 s, dem Kopf und dem Umsetzen — der Macher rief `lande` bis zu sechsmal): dieselben reinen Rechnungen am Baum des Index
    // gegen die Linie — `betreffTafel` mit dem Soll der Zeile, `landeJe`/`landungFehlt` über `write-tree` —, ihr Halt steht sofort in der
    // Antwort und in der EINEN Liste. Band: Shingo 1986 (Poka-Yoke: der Fehler hält an seiner Quelle, nicht am Ende der Linie)
    let ohneZahl = false;
    {
        const tV = Date.now();
        const vorab = halte.length;
        if (/\d$/.test(String(autor)) && betreffU) {
            let soll = [];
            try {
                soll = require("./brief.cjs").landeSoll(root, autor) || [];
            } catch {} // ohne Soll der Zeile urteilt die Form „<Größe> <vorher> -> <nachher>“ allein
            if (!require("./schritt.cjs").betreffTafel(betreffU, soll).length) {
                ohneZahl = true;
                const gr = soll.filter((p) => p && p.name).map((p) => `„${p.name} <vorher> -> <nachher>“`).slice(0, 3).join(" oder "); // prettier-ignore
                halt("BETREFF OHNE ZAHL", `dein Betreff nennt keine Zahl ${gr || "„<Größe> <vorher> -> <nachher>“"} — die EINE Zahl im Betreff ist das Urteil; nenne sie, dann lande`); // prettier-ignore
                console.log(`LANDE · VORAB (${((Date.now() - t0) / 1000).toFixed(1)} s seit dem Ruf) ${halteZeile(halte.slice(vorab))}`); // prettier-ignore
            }
        }
        const vorabW = halte.length;
        const Lv = (fern && fern.spitze && fern.spitze.welt) || "";
        const baumV = index && Lv ? g("write-tree").stdout.trim() : "";
        if (baumV)
            try {
                const { je } = landeJe(Lv, baumV);
                const buchV = abnahmeBuchLesen(autor, Date.now(), null, je);
                const WV = landungFehlt(je, buchV, `${betreffU}\n${rumpfM.join("\n")}\n${textF}`, Date.now(), null, je.some((x) => /^worlds\//.test(x.d)) ? require("./mappe.cjs").baumBuecher(root) : null, nervK, weltK); // prettier-ignore
                if (WV.fehlt.length && !selbstBeleg(je, buchV)) for (const [i, w] of WV.fehlt.entries()) halt(`DIE WAND DES BILDS (${i + 1} von ${WV.fehlt.length}, vorab am Index)`, i ? w : `${WERKBANK_NAMEN.nervWegZeile(nervK)} | ${w}`, (WV.fehlt.orte && WV.fehlt.orte[i]) || ortRufer(0)); // prettier-ignore
            } catch (e) {
                console.log(`LANDE · VORAB: die Wand des Bilds am Index rechnet nicht (${String(e.message).split("\n")[0].slice(0, 120)}) — die Wand am Kopf nennt ihren Grund`); // prettier-ignore
            }
        if (halte.length > vorabW) console.log(`LANDE · VORAB WAND DES BILDS (${((Date.now() - tV) / 1000).toFixed(1)} s) ${halteZeile(halte.slice(vorabW))}`); // prettier-ignore
    }
    if (/\d$/.test(String(autor)) && ohneZahl) console.log("LANDE · das Urteil der Tür fällt aus: ohne Zahl im Betreff hält es ohnehin — die Liste unten ist ganz");
    if (/\d$/.test(String(autor)) && !ohneZahl) {
        const u = WERKBANK_NAMEN.nervHebt(await urteilVon(autor, Number(klonWert("werkbank.welt")) || PORT, rotZuerstT, null, betreffU || (process.env.WERKBANK_LANDE_NEU && process.env.WERKBANK_LANDE_BETREFF) || ""), nervK); // prettier-ignore
        if (!u && rotZuerstT) console.log(`LANDE · ROT ZUERST: ${rotZuerstT} — die Tür nennt kein Urteil (stumm oder ohne Stand), der Täter steht im Rumpf`); // prettier-ignore
        if (u && u.urteil === "VERWORFEN") {
            const W = require("./wort.cjs");
            let schl = [];
            try {
                schl = require("./brief.cjs").landeSchluessel(root, autor).schluessel;
            } catch {}
            const text = `VERWORFEN ${autor}${schl.length ? ` ${schl.join(" · ")}` : ""}: ${u.verworfen}`.slice(0, W.WORT.textMax);
            try {
                // ein Fall, ein Wort: derselbe Satz desselben Machers steht schon im Strom → kein zweites
                if (![...W.wortLesen().worte.values()].some((w) => w.von === autor && w.text === text)) W.wortAnhaengen([{ w: W.wortNeu({ von: autor, geraet: W.geraetHier(), an: ["koordinator"], text }, Date.now()) }]); // prettier-ignore
            } catch {}
            halt("URTEIL VERWORFEN", `NICHT BESSER: ${u.grund}. Nimm deinen Zug zurück (\`tausch ${zugDateien.join(" ") || "<datei>"} --zurueck\`); im Erbe der Zeile steht „${u.verworfen.slice(0, 240)}“, das Wort VERWORFEN ging schon an den Koordinator · ${WEITER}`); // prettier-ignore
        }
        // (platz3) HALT: der Lauf würde landen, aber eine Forderung ist ungemessen, ein Blatt der Mappe fehlt oder die Tür schweigt — die EINE
        // Zeile mit den Griffen, nichts ins Erbe; derselbe Ruf `lande -m …` trägt ihn, sobald sie steht
        if (u && u.urteil === "HALT") halt("URTEIL HALT", `${require("./schritt.cjs").schlussZeile(u)}${require("./schritt.cjs").ungezaehltText(u)}`); // prettier-ignore
        const nervL = require("./schritt.cjs").urteilHaelt(u); // der Nerv der Zelle: ein landendes Urteil trägt nie eine Lücke
        if (nervL) halt("NERV URTEIL", nervL);
        if (u && u.zeile) (urteil = u), console.log(`LANDE · ${u.zeile}`);
        // (platz1, A98) eine STUFE bucht nie: die Zeile BUCHUNG im Rumpf nennt den Grund, die Plan-Sprosse bleibt beim Namen
        const keine = require("./schritt.cjs").stufeBuchtNicht(u);
        if (keine && buchungZ) (buchungZ = require("./mappe.cjs").buchungRumpfZeile(keine, (/ · PLAN-SPROSSE (\S+)$/.exec(buchungZ) || [])[1])), console.log(`LANDE · ${buchungZ}`); // prettier-ignore
        if (u && u.urteil === "STUFE") console.log(`LANDE · ${require("./schritt.cjs").schlussZeile(u)} — dein Nachher ist das Vorher des nächsten Laufs${require("./schritt.cjs").ungezaehltText(u)}`); // prettier-ignore
    }
    rufGlied("Urteil");
    if (index) {
        console.log(index);
        // (platz9, A44) DAS WORT IM BETREFF RECHNET DAS URTEIL (scripts/lib/brief.cjs `betreffAmUrteil`): „SCHLANGE <id> zu“ nur bei GRÜN,
        // sonst „stufe“, jede gehaltene Zeile genannt — der Macher wählt es nicht
        let ids = [];
        try {
            if (/\d$/.test(String(autor))) ids = require("./brief.cjs").landeSchluessel(root, autor).schluessel.map((s) => s.split("-")[1]);
        } catch {}
        const amU = (t) => (/\d$/.test(String(autor)) ? require("./brief.cjs").betreffAmUrteil(t, urteil && urteil.urteil, ids) : t);
        const zF = datF ? textF.split(/\r?\n/) : [];
        const c = datF ? gs("commit", "-q", "-m", [amU(zF[0]), ...zF.slice(1)].join("\n")) : gs("commit", "-q", "-m", amU(betreff), ...rumpfM.flatMap((r) => ["-m", r]));
        if (c.status !== 0) rot(landeSchlossZeile(c) || `der Kopf entsteht nicht: ${gitZeile(c)}`);
        gemacht = g("log", "-1", "--format=%s").stdout.trim();
        // DIE MARKE DER LANDUNG (A85): zwischen dem eigenen Kopf und Schub oder Zurücklegen nennt die Folge dieses Baums der Tür keinen
        // Kopf (`weltStand` landet) — eine verweigerte Landung hieß sonst der Tür ihren Commit, der danach in keinem Zweig lag
        const marke = path.resolve(root, gitText("rev-parse", "--git-dir"), "werkbank-lande.json");
        fs.writeFileSync(marke, JSON.stringify({ pid: process.pid, seit: Date.now(), kopf: gitText("rev-parse", "HEAD") }));
        process.on("exit", () => { try { fs.unlinkSync(marke); } catch {} }); // prettier-ignore
    }
    // DAS E-BLATT ÜBERLEBT DIE LANDUNG (tuer5; bis hier fiel es mit „A“, scripts/lib/schritt.cjs „nach der Landung fallen die Blätter“): der
    // eigene Kopf über der Linie trägt die Zeile `NUTZWERT <macher>: <Kriterium> G <g> · … → I … ↔ II …, Sieger …` im Rumpf — der Brief des
    // nächsten Machers desselben Buchs legt ihre Kriterien mit Median-Gewicht als Startzeilen seines E vor (`eStartzeilen`)
    {
        const S = require("./schritt.cjs");
        const zeile = S.nutzwertZeile(autor, eBlatt);
        const rumpf = g("log", "-1", "--format=%B").stdout.replace(/\s+$/, "");
        // (lauf1) mit ihr die Zeile URTEIL (`landeUrteil`): GRÜN oder STUFE, der Pfad und die K-Tafel vorher → nachher — EIN amend für alle
        // (brief2) und die Zeile SCHLANGE: die Schlüssel der Zeilen, die der Brief dieses Platzes nannte (Heim-Datei `schluessel`) — der
        // Kopf auf welt schließt sie (scripts/lib/brief.cjs `schliesseZeile`), mit URTEIL STUFE bleibt sie oben offen; PLAN.md führt niemand von Hand
        const BR = require("./brief.cjs");
        // DER NERV DER ZELLE (brief2): nennt der Brief eine Zeile, die die Schlange nicht offen trägt (schon zu, neuer Titel, nie geschrieben),
        // steht sie hier beim Namen — der Kopf schließt sie nicht (`briefZeilen` → fremd, derselbe Wert, den die Rechnung ohnehin liefert)
        const schlZ = (() => { try { const L = BR.landeSchluessel(root, autor); if (L.fremd.length) console.log(`LANDE · NERV SCHLANGE: dein Brief nennt ${L.fremd.join(", ")} — die Schlange trägt sie nicht offen (zu, neuer Titel oder nie geschrieben), dein Kopf schließt sie nicht`); return BR.schlangeRumpfZeile(autor, L.schluessel, L.leben); } catch (e) { console.log(`LANDE · SCHLANGE: die Zeile rechnet nicht (${String((e && e.message) || e).slice(0, 120)}) — der Rumpf trägt keine`); return null; } })(); // prettier-ignore
        if (schlZ) console.log(`LANDE · ${schlZ}${urteil && urteil.urteil === "STUFE" ? " (STUFE — die Zeile bleibt oben offen, dein Nachher ist ihr Vorher)" : " — der Kopf schließt sie"}`);
        // (platz6, Schlange A22b Lauf 3) und die Zeile PROZESSE: die Werkbank-Prozesse dieses Laufs an diesem Gerät, wenn das Heim des Baums
        // an einem anderen liegt — gerechnet aus dem Journal, das der Eingang schreibt (raum-halter.cjs `prozesseLande`), nie von Hand gezählt;
        // die Marke des Laufs fällt erst, wenn die Zeile im Rumpf steht (ein zweites `lande` desselben Kopfs zählt nicht neu)
        const RH = require("./raum-halter.cjs");
        const proz = RH.PROZESSE_RUMPF.test(rumpf) ? null : (() => { try { return RH.prozesseLande(root, autor); } catch (e) { console.log(`LANDE · PROZESSE: die Zahl rechnet nicht (${String((e && e.message) || e).slice(0, 120)}) — der Rumpf trägt keine`); return null; } })(); // prettier-ignore
        if (proz) console.log(`LANDE · ${proz.zeile}${proz.nerv ? `\nLANDE · ${proz.nerv}` : ""}`);
        // (platz5, A42) und die vier Blätter LEHRE · GLIED · QUELLE · GRIFF, die -m nicht schon trägt — dasselbe amend
        const vier = vierQuelle ? S.rumpfVier(autor, vierQuelle.blaetter, vierQuelle.fuenf, rumpf).zeilen : [];
        if (vier.length) console.log(`LANDE · der Rumpf erbt ${vier.map((z) => z.split(" ")[0]).join(" · ")} aus Schritt und Brief`);
        const M = require("./mappe.cjs");
        const neu = S.rumpfMit(S.rumpfMitVier(S.rumpfMit(BR.rumpfMitSchlange(S.rumpfMit(S.rumpfMitNutzwert(rumpf, zeile), urteil && urteil.zeile, S.URTEIL_ZEILE), schlZ), proz && proz.zeile, RH.PROZESSE_RUMPF), vier), buchungZ, M.BUCHUNG_RUMPF); // prettier-ignore
        // (platz1, A1) der Tag aus git, nie von Hand: die Köpfe der Linie seit Mitternacht und dieser — n von m tragen ihr Urteil im Rumpf
        {
            const mn = new Date();
            mn.setHours(0, 0, 0, 0);
            const tag = (g("log", `--since=${mn.toISOString()}`, "--first-parent", "--format=%B%x00", "origin/welt").stdout || "").split("\0").filter((x) => x.trim()); // prettier-ignore
            console.log(`LANDE · ${M.buchungTag([...tag, neu]).zeile}`);
        }
        if (neu !== rumpf && gitDa("merge-base", "--is-ancestor", "HEAD", "origin/welt").status !== 0) {
            const tmp = path.join(require("os").tmpdir(), `lande-nutzwert-${autor}.txt`);
            fs.writeFileSync(tmp, neu + "\n");
            const c = gs("commit", "-q", "--amend", "-F", tmp);
            fs.rmSync(tmp, { force: true });
            if (c.status !== 0) rot(landeSchlossZeile(c) || `die Zeilen NUTZWERT · URTEIL · SCHLANGE · LEHRE · GLIED · QUELLE · GRIFF kamen nicht in den Rumpf: ${gitZeile(c)}`);
            if (zeile && !/^NUTZWERT /m.test(rumpf)) console.log(`LANDE · ${zeile.slice(0, 200)}`);
            if (proz) RH.prozesseLande(root, autor, { marke: true });
        }
        if (!zeile && !/\d$/.test(String(autor))) console.log("LANDE · NUTZWERT: die Tür nennt kein E-Blatt dieses Machers — der Rumpf trägt keine Zeile, der nächste Brief des Buchs keine Startzeile"); // prettier-ignore
    }
    rufGlied("Kopf und Rumpf");
    const L = fern.spitze.welt || rot("die Ferne nennt die Linie welt nicht");
    const reflog = g("reflog", "show", "--format=%H%x09%ct%x09%gs", zweig).stdout.split("\n").filter(Boolean).map((z) => { const [sha, s, ...m] = z.split("\t"); return { sha, ms: +s * 1000, msg: m.join("\t") }; }); // prettier-ignore
    const roh = landeBasis(reflog, Date.now()) || gitKennung("HEAD");
    const basis = g("merge-base", roh, L).stdout.trim();
    const vorH = gitKennung("HEAD");
    if (gitDa("merge-base", "--is-ancestor", L, "HEAD").status !== 0) {
        const r = gs("-c", "core.editor=true", "rebase", "-q", L);
        if (r.status !== 0) {
            // DAS FREMDE SCHLOSS IST KEIN KONFLIKT (Fund 117240273b, werk1 7.12. 02:31: „die Linie und dein Kopf ändern dieselben Zeilen
            // in error: Unable to create …/worktrees/himmel7/index.lock: File exists“ — ein paralleles git hielt den Index, keine Zeile)
            if (landeSchloss(r.stderr)) rot(landeSchlossZeile(r));
            const k = g("diff", "--name-only", "--diff-filter=U").stdout.split("\n").filter(Boolean);
            g("rebase", "--abort");
            rot(`die Linie (${L.slice(0, 8)}) und dein Kopf ändern dieselben Zeilen in ${k.join(", ") || gitZeile(r)} — mische von Hand`);
        }
    }
    const H = gitKennung("HEAD");
    rufGlied("Linie");
    // DIE WAND IST DIE DER LINIE (werk 5; Fund 75397ade6d: takt30 fiel an den Zeilen 4468 und 10760 von werk4, schon an der Linie — sein
    // Prozess las sie mit der Linse seiner alten Basis): brachte das Umsetzen fremde Zeilen in die Werkbank oder ihre Bibliothek,
    // urteilt EIN neuer Prozess mit dem Code von H (der Index ist schon der Kopf; WERKBANK_LANDE_NEU hält es bei einem Neustart)
    if (vorH !== H && !process.env.WERKBANK_LANDE_NEU && g("diff", "--name-only", vorH, H, "--", "scripts/werkbank.cjs", "scripts/lib").stdout.trim()) {
        console.log(`LANDE · das Umsetzen auf ${L.slice(0, 8)} brachte neue Wände der Linie — die Landung urteilt neu mit ihrem Code`);
        const neu = argv.filter((x, i) => !["-m", "-F"].includes(x) && !["-m", "-F"].includes(argv[i - 1]));
        // (platz5 A134, KOPF 5; VORRANG 3 „LANDE rot ohne Grund-Zeile, der zweite Ruf landet“) der neue Prozess bekam den Betreff nicht
        // (das Urteil las die Zahl des Betreffs leer → HALT) und schrieb seinen Grund an den Bildschirm des Wächters statt in die Antwort
        // des Rufers: er erbt den Betreff (`WERKBANK_LANDE_BETREFF`), seine Zeilen gehen durch diesen Faden
        const r = require("child_process").spawnSync(process.execPath, [WERKBANK, ...neu], { cwd: root, encoding: "utf8", maxBuffer: 64 << 20, env: { ...process.env, WERKBANK_LANDE_NEU: "1", WERKBANK_LANDE_BETREFF: betreff } }); // prettier-ignore
        const zeilenK = `${r.stdout || ""}${r.stderr || ""}`.split(/\r?\n/).filter((z) => z.trim());
        for (const z of zeilenK) console.log(z);
        if (r.status !== 0) {
            schlussGrund = (zeilenK.filter((z) => /LANDE ROT · /.test(z)).pop() || "").replace(/^.*?LANDE ROT · /, "") || `der Lauf mit dem Code der Linie endete mit Ausgang ${r.status}`; // prettier-ignore
            const z = zuruecklegen();
            if (z) console.error(`LANDE ROT im Lauf mit dem Code der Linie${z}`);
        }
        process.exit(r.status ?? 1);
    }
    // die Linie unter dem Kopf gehört dem Baum (`abnahmeBasis`): der nächste `blick` misst die Änderung gegen sie, nie gegen einen Ref,
    // den ein Ruf daneben neu schrieb
    g("update-ref", LINIE_REF, L);
    const koepfe = g("rev-list", `${L}..${H}`).stdout.split("\n").filter(Boolean);
    if (!koepfe.length) rot(`dein Kopf trägt nichts über der Linie (${L.slice(0, 8)})`);
    // (b) fremde Zeilen: was der Unterschied Linie → Kopf wegnimmt, je Zeile ihr Kopf an der Linie
    const eigen = landeEigen(reflog);
    const fremd = new Map();
    for (const z of g("log", "--format=%H%x09%an%x09%s", `${basis}..${L}`).stdout.split("\n").filter(Boolean)) {
        const [sha, an, s] = z.split("\t");
        if (!eigen.has(s)) fremd.set(sha, { autor: (/^([\w-]+):/.exec(s) || [])[1] || an, betreff: s });
    }
    // nur Dateien, die eine fremde Landung berührte UND dein Kopf ändert (die Kosten am Schnitt, nie an der Größe der Datei)
    const [beruehrt, zeilen] = [new Set(), []];
    let jetzt = null;
    for (const z of g("log", "--format=>%H", "--name-only", `${basis}..${L}`).stdout.split("\n").filter(Boolean))
        z.startsWith(">") ? (jetzt = z.slice(1)) : fremd.has(jetzt) && beruehrt.add(z);
    const beideAlle = g("diff", "--name-only", L, H).stdout.split("\n").filter((d) => d && beruehrt.has(d));
    // ein JSON-Buch urteilt je Schlüssel (`landeJsonZurueck`), jedes andere je Zeile (blame); ein JSON, das sich nicht liest, je Zeile
    const fassung = (ref, d) => { const s = g("show", `${ref}:${d}`); return s.status === 0 ? s.stdout : null; }; // prettier-ignore
    const beide = [];
    for (const d of beideAlle) {
        if (!/\.json$/i.test(d)) {
            beide.push(d);
            continue;
        }
        try {
            const koepfeDerDatei = g("log", "--reverse", "--format=%H", `${basis}..${L}`, "--", d).stdout.split("\n").filter(Boolean);
            zeilen.push(...landeJsonZurueck(d, [{ kopf: null, text: fassung(basis, d) }, ...koepfeDerDatei.map((k) => ({ kopf: k, text: fassung(k, d) }))], fassung(H, d) ?? "null")); // prettier-ignore
        } catch {
            beide.push(d);
        }
    }
    zeilen.push(...(await landeZeilenZurueck(root, L, H, beide, fremd)));
    const zurueck = landeFremd(zeilen, fremd, nimmt);
    rufGlied("Rückbau-Wand");
    if (zurueck.length) halt("RÜCKBAU-WAND", `dein Stand nähme eine fremde Landung seit deiner Basis ${basis.slice(0, 8)} zurück: ${zurueck.join(" | ")} — hole die Datei von der Linie und setze nur deine Zeilen (bewusst: --nimmt <kopf>)`); // prettier-ignore
    // (d) die Betreffe
    const offen = (() => {
        try {
            const st = JSON.parse(g("show", BETRIEB.KARTE_STAND).stdout);
            return st.sprossen === BETRIEB.KARTE_SPROSSEN && Number.isInteger(st.heute) ? BETRIEB.KARTE_SPROSSEN - st.heute : null;
        } catch {
            return null; // unlesbar zählt als offen (die Wand wird nie still grün)
        }
    })();
    const bf = landeBetreff(g("log", "--format=%s", `${L}..${H}`).stdout.split("\n").filter(Boolean), (s) => BETRIEB.siegelBefund(s, offen)); // prettier-ignore
    for (const b of bf) halt("BETREFF", b);
    // DIE EXISTENZ-FRAGE HOLT NIE (werk 1, `existenzOhneSperre`): je berührter Datei der Werkbank und ihrer Bibliothek am Kopf
    // FREMDE ZEILEN ZÄHLEN NIE (werk 5, Fund 75397ade6d): beide Linsen lesen am Kopf nur die Zeilen, die der Kopf über der Linie setzt
    const eigenL = new Map(g("diff", "--name-only", L, H).stdout.split("\n").filter((d) => EXISTENZ_DATEIEN.test(d)).map((d) => [d, { text: g("show", `${H}:${d}`).stdout, nur: eigeneZeilen(g("diff", "-U0", "--no-renames", "--no-ext-diff", L, H, "--", d).stdout) }])); // prettier-ignore
    const eo = [...eigenL].flatMap(([d, x]) => existenzOhneSperre(x.text, d, x.nur));
    if (eo.length) halt("EXISTENZ-FRAGE", `dein Kopf fragt git nach einem Commit, und die Frage holt still aus dem Netz (im Teil-Klon die ganze Geschichte): ${eo.slice(0, 3).join(" | ")} — über \`gitDa\` (GIT_NO_LAZY_FETCH)`); // prettier-ignore
    // EINE FRAGE, EIN PROZESS (werk 4, `frageJeProzess`): je berührter Datei der Werkbank und ihrer Bibliothek am Kopf
    const fj = [...eigenL].flatMap(([d, x]) => frageJeProzess(x.text, d, x.nur));
    if (fj.length) halt("FRAGE JE PROZESS", `dein Kopf fragt git je Name in einem eigenen Prozess (≈ 1,2 s an der GTX, das Glied ≈ 17 ms): ${fj.slice(0, 3).join(" | ")} — über \`gitKennung\` (scripts/lib/git-frage.cjs)`); // prettier-ignore
    // DER GERUFENE NAME FÄLLT NIE STILL (werk 3, `namenFehlen`): je Buch des Kopfs die Glieder an der Linie gegen die am Kopf und ihre Leser
    {
        const buecher = g("diff", "--name-only", L, H).stdout.split("\n").filter((d) => NAMEN_BUCH.test(d));
        const nf = buecher.length ? namenFehlen(new Map(buecher.map((d) => [d, g("show", `${L}:${d}`).stdout || ""])), new Map(buecher.map((d) => [d, g("show", `${H}:${d}`).stdout || ""])), (n, art) => namenLeser(n, null, gitDa, art)) : []; // prettier-ignore
        if (nf.length) halt("NAMEN", `dein Kopf nimmt einem Buch Glieder, die gerufen werden (${nf.length}): ${nf.join(" | ")} — stelle sie zurück oder nimm die Leser im selben Kopf mit`); // prettier-ignore
    }
    rufGlied("Betreff und Namen");
    // DIE WAND DES TAUSCHS UND DES BILDS (werk 2; Wort des Schöpfers: „der Umweg ist nicht verboten, sondern unmöglich“). Bis hier
    // SAGTE die Tafel der Ladung (takt 15) nur an, dass ein Kopf jede Welt neu lädt, und ließ ihn durch — sie fällt in diese Wand: je
    // Datei des Kopfs EIN Urteil derselben Tafel (`ladeTafel`; heiß nur gegen die Linie, tuer3) und EIN Beleg aus dem Abnahme-Buch des Baums
    // (`landeAbnahme`): heiß → derselbe Autor tauschte DIESEN Blob in die Welt seiner Tür und ein Bild steht danach; kalt → die
    // fehlende Fähigkeit beim Namen, kein Schalter; ohne Seitenbezug → ein Bild aus diesem Baum, dessen Code den Blob trug.
    // Band: Rossi, Facebook 2017 („Rapid release at massive scale“) — jede Änderung läuft zuerst bei den Mitarbeitern, dann bei 2 %
    // der Produktion; gemessen 7.12.: 403 Köpfe an der Linie in 24 h, keiner trug einen Beleg von Tausch und Bild
    let heissD = []; // (A117) die heißen Dateien des Kopfs — nach dem Schub zieht die Heim-Tür sie auf den Blob der Linie nach
    let J = null;
    {
        try {
            J = landeJe(L, H);
        } catch (e) {
            halt("TAFEL DER LADUNG", `liest sich nicht (${String(e.message).split("\n")[0]}) — ohne ihr Urteil je Datei nimmt die Wand des Bilds keinen Kopf`); // prettier-ignore
        }
    }
    if (J) {
        const { T, je, ueber } = J;
        heissD = je.filter((x) => x.art === "heiss").map((x) => x.d);
        if (T.plan.dienste.length) console.log(`LANDE · dein Kopf ändert einen Dienst, den keine Seite lädt: ${T.plan.dienste.join(", ")} — er trägt den neuen Code erst nach seinem Neustart`); // prettier-ignore
        if (ueber.size) console.log(`LANDE · DER LETZTE KALTE WEG: ${[...new Set(ueber.values())].join(" · ")}`);
        const kopfText = `${betreff}\n${g("log", "-1", "--format=%B", H).stdout || ""}`;
        // (platz3 9.12.) der Lauf mit dem Code der Linie trägt kein -m/-F: sein Betreff ist der des Kopfs H — bis hier fiel „ohne Studio“
        // in jedem Neu-Lauf nach einem Umsetzen, und die Wand des Bilds stand rot trotz der Ausnahme im Betreff. Die Wand ist EINE
        // Rechnung (`landungFehlt`, A68): dieselbe druckt der Fuß jeder Antwort ab E vorn — hier hält sie
        let buchA = abnahmeBuchLesen(autor, Date.now(), null, je); // A117: der Beleg hängt am Blob — jedes Buch dieses Geräts, gleich wer rief
        const fremdBeleg = buchA.filter((z) => z.autor !== autor);
        if (fremdBeleg.length) console.log(`LANDE · Belege fremder Hand für die Blobs dieses Kopfs: ${[...new Set(fremdBeleg.map((z) => `${z.autor} ${z.art}${z.tuer ? ` :${z.tuer}` : ""}`))].slice(0, 6).join(" · ")}`); // prettier-ignore
        const buecherW = je.some((x) => /^worlds\//.test(x.d)) ? require("./mappe.cjs").baumBuecher(root) : null;
        let W = landungFehlt(je, buchA, kopfText, Date.now(), null, buecherW, nervK, weltK);
        if (W.nervBeleg.length) {
            abnahmeBuchen({ art: "nerv", nerv: nervK.name, wert: nervK.wert, soll: nervK.soll, mutante: nervK.mutante, datei: nervK.datei, dateien: W.nervBeleg.map((x) => x.d), blobs: W.nervBeleg.map((x) => x.blob) }); // prettier-ignore
            console.log(`LANDE · ABNAHME DURCH NERV ${nervK.name} ${nervK.wert} (Soll ${nervK.soll}, Mutante „${nervK.mutante}“) — ${W.nervBeleg.length} Buch/Bücher der Welt ohne Tausch und Bild, das Bild sieht die Meister-Welt nach der Landung (E-27a)`); // prettier-ignore
        } else if (nervK && !nervK.ok) console.log(`LANDE · NERV ohne Beleg: ${nervK.grund}`);
        // DER BELEG GILT DEM WERK (platz5 A134, `selbstBeleg`): hält die Wand und trug ein lebendes Bild dieses Kopfs das Werk, fährt
        // `lande` die Probe der heißen Dateien selbst — EIN Zug von der Linie an seiner Pose, derselbe Griff `probe` — und liest das Buch neu
        // (platz7 A150) hält schon ein anderer Grund, fährt die Probe (bis 240 s) nicht — die Liste nennt die Wand, der nächste Ruf fährt sie
        const sbFern = [];
        const sb = W.fehlt.length && !halte.length ? selbstBeleg(je, buchA, undefined, undefined, undefined, sbFern) : null;
        // (platz7 A164, FUND 4a0001de84) trug ein Bild das Werk, dessen Probe ein anderes Gerät braucht, nennt `lande` Gerät und Griff
        if (!sb && sbFern.length) {
            const f = sbFern[0], G = require("./wort.cjs").GERAETE; // prettier-ignore
            const name = f.geraet ? G[f.geraet] || f.geraet : null;
            console.log(`LANDE · DER BELEG BRAUCHT ${f.meister ? `die Meister-Welt :${f.tuer} — \`lande\` fährt dort nie (A39)` : name ? `das Gerät ${name} (Tür :${f.tuer})` : `ein Gerät, das der Eintrag nicht nennt (Tür :${f.tuer})`}: \`probe ${je.filter((x) => x.art === "heiss").map((x) => x.d).join(" ")}${name && !f.meister ? ` --geraet ${name.toLowerCase()}` : " --geraet omen"} -- bild ${f.pose.join(" ")}\``); // prettier-ignore
        }
        // `--trocken` rührt die Welt nicht an: es nennt den Zug, den `lande` führe
        if (sb && hat("trocken")) console.log(`LANDE TROCKEN · DER BELEG GILT DEM WERK: das Bild ${path.basename(String(sb.von.abnahme))} (${sb.von.autor} ${sb.von.art} :${sb.tuer}) trug dein Werk — \`lande\` führe die Probe ${sb.dateien.join(", ")} als EINEN Zug an seiner Pose (${sb.pose.join(" ")})`); // prettier-ignore
        else if (sb) {
            const pr = require("child_process").spawnSync(process.execPath, [path.join(root, "scripts", "werkbank.cjs"), "probe", ...sb.dateien, "--port", String(sb.tuer), "--", "bild", ...sb.pose], { cwd: root, encoding: "utf8", env: { ...process.env, WERKBANK_AUTOR: autor }, timeout: 240000, maxBuffer: 1 << 26 }); // prettier-ignore
            const zeilen = `${pr.stdout || ""}\n${pr.stderr || ""}`.split("\n").filter((z) => /^(PROBE|\s+(ABNAHME-BUCH|ROT|ANKUNFT|Bildzeit))|❌|ABSAGE/.test(z)); // prettier-ignore
            console.log(`LANDE · DER BELEG GILT DEM WERK: das Bild ${path.basename(String(sb.von.abnahme))} (${sb.von.autor} ${sb.von.art} :${sb.tuer}, vor ${Math.round((Date.now() - sb.von.um) / 60000)} min) trug dein Werk — \`lande\` fährt die Probe ${sb.dateien.length} heißer Datei(en) als EINEN Zug von der Linie an seiner Pose (${sb.pose.join(" ")}): ${pr.status === 0 ? "GRÜN" : `ROT (Ausgang ${pr.status}${pr.error ? `, ${pr.error.message}` : ""})`}${zeilen.length ? `\n  ${zeilen.slice(0, 6).map((z) => z.trim().slice(0, 300)).join("\n  ")}` : ""}`); // prettier-ignore
            buchA = abnahmeBuchLesen(autor, Date.now(), null, je);
            W = landungFehlt(je, buchA, kopfText, Date.now(), null, buecherW, nervK, weltK);
        }
        if (W.geschuldet.length) {
            abnahmeBuchen({ art: "geschuldet", grund: W.krank, dateien: W.jeWelt.map((x) => x.d), blobs: W.jeWelt.map((x) => x.blob) });
            for (const [i, z] of W.geschuldet.entries()) console.log(`LANDE · BILD GESCHULDET (${i + 1} von ${W.geschuldet.length}): ${z}`);
        }
        const { ohneStudio, ohneWelt, jeWelt } = W;
        if (ohneStudio && je.some((x) => STUDIO_PFLICHT.test(x.d))) {
            abnahmeBuchen({ art: "ohne-studio", grund: ohneStudio.trim(), dateien: je.filter((x) => STUDIO_PFLICHT.test(x.d)).map((x) => x.d) });
            console.log(`LANDE · ohne Studio: ${ohneStudio.trim()} — die ${buchA.filter((z) => z.art === "ohne-studio").length + 1}. Ausnahme dieses Autors in 24 h (Abnahme-Buch)`); // prettier-ignore
        }
        const ohneW = ohneWelt ? je.filter((x) => x.art === "werk" && !jeWelt.includes(x) && !W.skript.includes(x) && !W.ohneSeite.includes(x)) : []; // prettier-ignore
        if (ohneW.length) {
            abnahmeBuchen({ art: "ohne-welt", grund: ohneWelt, dateien: ohneW.map((x) => x.d) });
            console.log(`LANDE · ohne Welt: ${ohneWelt} — ${ohneW.map((x) => x.d).join(", ")} ohne Bild, die ${buchA.filter((z) => z.art === "ohne-welt").length + 1}. Ausnahme dieses Autors in 24 h (Abnahme-Buch)`); // prettier-ignore
        }
        if (W.ohneBild.length) console.log(`LANDE · ohne Bild geschuldet: ${W.ohneBild.map((x) => x.d).join(", ")} — keine geänderte Zeile nennt ein Glied der Bild-Kette, der Beleg ist die Zahl im Betreff und der Selbsttest im Haken`); // prettier-ignore
        const wand = W.fehlt;
        // je Lücke ein Halt mit der Zeile ihrer Regel (`fehlt.orte`, landeAbnahme) — die Wand nennt alle Dateien, nie nur die erste
        // (platz8 A134) die Halt-Zeile nennt ZUERST den Nerv-Weg mit dem Format wörtlich (`nervWegZeile`) — bis hier hielt die Wand ohne Wort zum Nerv
        for (const [i, w] of wand.entries()) halt(`DIE WAND DES BILDS (${i + 1} von ${wand.length}, Buch ${path.relative(root, ABNAHME_BUCH())})`, i ? w : `${WERKBANK_NAMEN.nervWegZeile(nervK)} | ${w}`, (wand.orte && wand.orte[i]) || ortRufer(0)); // prettier-ignore
        console.log(`LANDE · ${jeWelt.length ? `Tausch und Bild belegt: ${jeWelt.map((x) => `${x.d} ${x.blob.slice(0, 8)} (${x.art === "heiss" ? "getauscht, Bild danach" : "Bild aus diesem Baum"})`).join(" · ")}` : "kein Buch der Welt"}${W.skript.length ? ` · Skripte ohne Bild (${W.skript.length}), ihr Beleg ist der Rauch der Tür im Schub` : ""}${W.ohneSeite.length ? ` · Blätter ohne Seite (${W.ohneSeite.length}), kein Bild verlangt` : ""}`); // prettier-ignore
    }
    rufGlied("Wand des Bilds");
    if (halte.length) rot(halteZeile());
    if (hat("trocken")) schlussGrund = "--trocken, kein Schub";
    if (hat("trocken")) return console.log(`LANDE TROCKEN · ${koepfe.length} Kopf/Köpfe auf ${L.slice(0, 8)} stünden bereit, fremde Zeilen 0 — kein Schub (${((Date.now() - t0) / 1000).toFixed(1)} s)`); // prettier-ignore
    // DIE BATTERIE FÄLLT VOM KOPF (fluss 31; Schöpfer 6.12. 12:27: „wir sollten keine ci mehr fahren … sind das nicht alte wände, die es
    // zu durchbrechen gilt?“ — CLAUDE.md „Der Takt“: Prettier, Lint und Atlas über das Berührte ≈ 5 s, die volle Batterie richtet EINMAL
    // am main): `lande` = Linie holen, Rückbau-Wand, Betreff, Schub; den Takt über das Berührte fährt der Haken im Schub
    // (scripts/hooks/pre-push.cjs). Gefallen: das Urteil der Glieder je Kopf (`landeGlieder`), der Gegenlauf an der Linie
    // (`landeGegenlauf`, `landeEigenesRot`), die Reihe (`reiheMarke`, Voraus- und Neu-Urteil) — `/akt landungen` n 31, Mittel 1 205 s,
    // Spitze 3 075 s; der Kitz-Kopf der GTX fiel nach 721,8 s an einer Frist (diag-ci-deckung --selftest > 600 s), nicht an einem
    // Befund. Ein Rot am main nennen Folge und Nachwache dem Täter vorn in seiner nächsten Antwort (`wundenAmTaeter`), der Nerv beim
    // Speichern bleibt. Ein verlorenes Rennen holt die Linie, rebased und schiebt neu, höchstens LANDE_RENNEN Runden
    if (hat("trotz")) console.log("LANDE · --trotz fiel (fluss 26) — vor dem Schub hält nur noch die Rückbau-Wand, nie ein Glied");
    let kopfNun = gitKennung("HEAD");
    let Lnun = L;
    let verloren = 0;
    for (let runde = 1; ; runde++) {
        if (runde > 1) {
            const neu = linieHolen(g, ["welt"]);
            if (neu.fehler) rot(`die Linie kommt nicht: ${neu.fehler}`);
            const L2 = neu.spitze.welt || rot("die Ferne nennt die Linie welt nicht");
            if (gitDa("merge-base", "--is-ancestor", L2, "HEAD").status !== 0) {
                const rb = gs("-c", "core.editor=true", "rebase", "-q", L2);
                if (rb.status !== 0) {
                    if (landeSchloss(rb.stderr)) rot(landeSchlossZeile(rb));
                    g("rebase", "--abort");
                    rot(`die Linie ging weiter (${L2.slice(0, 8)}) und ändert dieselben Zeilen — mische von Hand`);
                }
                console.log(`LANDE · die Linie ging weiter ${Lnun.slice(0, 8)} → ${L2.slice(0, 8)} — dein Kopf steht neu über ihr`);
            }
            Lnun = L2;
        }
        const s = require("child_process").spawnSync("git", ["push", "-q", "origin", "HEAD:welt"], { cwd: root, encoding: "utf8", stdio: ["ignore", "inherit", "pipe"] }); // prettier-ignore
        if (s.stderr) process.stderr.write(s.stderr);
        if (s.status === 0) break;
        if (!landeRennen(s.stderr) || runde >= LANDE_RENNEN) rot(`der Schub fiel${runde > 1 ? ` in Runde ${runde}` : ""} (oben die Zeile des Takts oder der Linie)`); // prettier-ignore
        verloren++;
        console.error(`LANDE · Runde ${runde}: das Rennen um welt verloren (${String(s.stderr).trim().split("\n").pop().slice(0, 120)}) — die nächste Runde holt die Linie`); // prettier-ignore
    }
    kopfNun = gitKennung("HEAD");
    rufGlied("Schub");
    g("update-ref", LINIE_REF, kopfNun);
    console.log(landeMain(g, kopfNun, gitDa, LANDE_MAIN_PAUSE_MS, fern.spitze.main));
    rufGlied("main");
    const landS = (Date.now() - t0) / 1000;
    console.log(`LANDE · ${koepfe.length} Kopf/Köpfe auf welt, Kopf ${kopfNun.slice(0, 10)} über ${Lnun.slice(0, 8)}${Lnun !== L ? ` (die Linie ging ${L.slice(0, 8)} → ${Lnun.slice(0, 8)} weiter)` : ""} · ${autor} · ${landS.toFixed(1)} s`); // prettier-ignore
    console.log(`LANDE · BILANZ ${landS.toFixed(1)} s: Rückbau-Wand · Betreff · Takt im Schub · Rennen ${verloren}`);
    // (platz8 A159) WER WARTET, LÄUFT WEITER: jede Entwurf-Zeile der Kette, deren Glied an einer Datei dieser Landung wartet, läuft mit dem
    // EINEN Griff `entwurf integriere <g>` losgelöst weiter (scripts/lib/entwurf-kette.cjs `weiter`, Schlüssel sha Seite + Datei des Glieds)
    try {
        const geaendert = g("diff", "--name-only", Lnun, kopfNun).stdout.split("\n").map((z) => z.trim()).filter(Boolean);
        const w = require("./entwurf-kette.cjs").weiter(geaendert);
        if (w.length) console.log(`LANDE · KETTE · Wartende weiter: ${w.join(", ")} (artifacts/werkbank/kette-weiter-<g>.txt)`);
    } catch (e) {
        console.log(`LANDE · KETTE ROT: weiter warf — ${String(e.message).slice(0, 160)}`);
    }
    // DIE MAPPE ZUM KOPF (scripts/lib/mappe.cjs): der Stand des Machers an der Tür → EINE Seite mit dem Kopf im Blatt-Ort — sein Schlussbericht
    // ist ihr Pfad und drei Sätze (champion.md A); ohne Tür steht der Grund laut, die Landung bleibt
    const landeUm = Date.now();
    const ma = await mappeLesen(autor, null, kopfNun.slice(0, 10)).catch((e) => ({ fehler: String(e.message || e).slice(0, 200) }));
    // (platz8 A134) dem Macher nennt die Mappe Pfad und Bilder — ihre Blatt-Lücken (K Soll-Ist, A-Karte, LEHRE · GLIED · QUELLE · GRIFF,
    // STÜTZE, REF) sind keine Pflicht mehr und riefen `schritt` nach (Verfahren); die Seite selbst trägt sie weiter
    console.log(`LANDE · ${ma.fehler ? `MAPPE fehlt: ${ma.fehler}` : /\d$/.test(String(autor)) ? ohneBlattLuecken(ma.zeile) : ma.zeile}`);
    rufGlied("Mappe");
    // DIE KARTE BUCHT AUS DER MAPPE (buch8): nennt das K die Sprosse und ihr Wort im Soll, mit Bild in der Mappe, schreibt die Landung EINE
    // Akte und bucht sie jetzt — kein Takt, keine Folge, kein Messen in der Welt (`karteAusMappe`); ohne K steht der Grund, die Landung bleibt
    try {
        if (ma.fehler) console.log("LANDE · KARTE 2: ohne Mappe keine Akte");
        else if (require("./schritt.cjs").stufeBuchtNicht(urteil)) console.log(`LANDE · KARTE 2: keine Akte — ${require("./schritt.cjs").stufeBuchtNicht(urteil)}`); // prettier-ignore
        else for (const z of karteAusMappe({ autor, kopf: kopfNun, s: ma.s, m: ma.m, tuer: ma.tuer, landeUm, geholt: true })) console.log(`LANDE · ${z}`);
    } catch (e) {
        console.log(`LANDE · KARTE 2 ROT: die Buchung aus der Mappe warf — ${String(e.message).slice(0, 160)}`);
    }
    landeAblegen({ um: Date.now(), autor, kopf: kopfNun.slice(0, 10), s: +landS.toFixed(1), neu: 0, inhalt: 0, raum: 0, rennen: verloren }); // prettier-ignore
    // EIN GESETZ GILT ERST VERKÜNDET (werk 16, scripts/lib/wort.cjs `verkuendung`): trug die Landung champion.md oder CLAUDE.md, geht EIN
    // Wort mit Stoß an die Koordinatoren aller gehörten Geräte (das Blatt des Haushalts nennt sie) — Datei, Zahl, die neuen Zeilen
    try {
        const W = WL();
        const d = W.GESETZ_DATEIEN.map((datei) => {
            const zahl = g("diff", "--numstat", Lnun, kopfNun, "--", datei).stdout.trim().split(/\s+/);
            if (!zahl[0]) return null;
            const neu = g("diff", "-U0", Lnun, kopfNun, "--", datei).stdout.split("\n").filter((z) => /^\+[^+]/.test(z) && z.trim().length > 3).map((z) => z.slice(1)).slice(0, 3); // prettier-ignore
            const kopf = g("log", "-1", "--format=%H", `${Lnun}..${kopfNun}`, "--", datei).stdout.trim() || kopfNun; // der Kopf, der DIESE Datei änderte
            return { datei, plus: +zahl[0] || 0, minus: +zahl[1] || 0, neu, kopf };
        }).filter(Boolean); // prettier-ignore
        const geraete = [W.geraetHier(), ...Object.keys((werkJson(WERK_HL().HAUSHALT_BLATT) || {}).geraete || {})];
        const v = W.verkuendung(autor, kopfNun, d, geraete);
        if (v) {
            W.wortAnhaengen([{ w: W.wortNeu({ von: autor, geraet: W.geraetHier(), ...v }, Date.now()) }]);
            console.log(`LANDE · GESETZ VERKÜNDET an ${v.an.join(" · ")}: ${d.map((x) => `${x.datei} +${x.plus} −${x.minus}`).join(" · ")}`);
        }
    } catch (e) {
        console.log(`LANDE · die Verkündung des Gesetzes fiel: ${String(e.message).slice(0, 160)} — sag es den Koordinatoren mit \`wort --an koordinator@<gerät>\``); // prettier-ignore
    }
    rufGlied("Karte und Verkündung");
    // die Landung ist A im IPERKA-Stand des Machers (scripts/lib/schritt.cjs) — an der stehenden Welt des Geräts, ohne Warten
    const weltTuer = Number(klonWert("werkbank.welt")) || 0;
    if (weltTuer) await werkbankRuf(weltTuer, "/schritt", { lande: `${kopfNun.slice(0, 10)} · ${g("log", "-1", "--format=%s", kopfNun).stdout.trim()}` }, AbortSignal.timeout(2000)).catch(() => {}); // prettier-ignore
    // DIE HEIM-TÜR TRÄGT DIE LINIE (platz1, A117, `heimNachzug`): trug der letzte Tausch des Autors an seiner Tür eine gelandete Datei mit
    // anderem Blob als der Kopf (der formatierte Kopf, ein Vorstand), zieht die Landung genau sie aus diesem Baum nach — über die Hand,
    // denselben Weg wie der Tausch des Machers (scripts/hand.ps1 → raum-halter.cjs handTuer: das Heim hier oder fern im Gast-Baum)
    {
        const HN = WERKBANK_NAMEN.heimNachzug(abnahmeBuchLesen(autor), Object.fromEntries(heissD.map((d) => [d, gitKennung(`${kopfNun}:${d}`)])));
        const griffe = HN.dateien.filter((d) => d !== "cores.manifest.json");
        if (griffe.length) {
            const wo = `${HN.dateien.map((d) => `${d} ${String(HN.traegt[d]).slice(0, 8)} → ${String(gitKennung(`${kopfNun}:${d}`)).slice(0, 8)}`).join(" · ")} an :${HN.tuer}`; // prettier-ignore
            const argv = ["tausch", ...griffe, "--aus", "."];
            const t1 = Date.now();
            const o = await fetch(`http://127.0.0.1:${Number(process.env.WERKBANK_HAND) || 4312}/hand`, { method: "POST", headers: { "content-type": "application/json; charset=utf-8" }, body: JSON.stringify({ argv, autor, baum: root, env: {}, id: require("crypto").randomUUID().replace(/-/g, "") }), signal: AbortSignal.timeout(120e3) }).then((r) => r.json()).catch((e) => ({ fehler: String(e.message || e) })); // prettier-ignore
            const zeile = String((o && o.aus) || "").split("\n").find((z) => /^TAUSCH|ROT|ABSAGE/.test(z)) || "";
            if (o && !o.fehler && o.code === 0) console.log(`LANDE · DIE HEIM-TÜR TRÄGT DIE LINIE: ${wo} nachgezogen in ${((Date.now() - t1) / 1000).toFixed(1)} s${zeile ? ` · ${zeile.slice(0, 200)}` : ""}`); // prettier-ignore
            else console.log(`LANDE · DIE HEIM-TÜR TRÄGT FREMD: ${wo} — der Nachzug fiel (${String((o && (o.fehler || o.err || zeile)) || "keine Antwort").trim().slice(0, 240)}); dein Griff: \`& scripts/hand.ps1 ${argv.join(" ")}\` oder \`tausch ${griffe.join(" ")} --zurueck\``); // prettier-ignore
        }
    }
    rufGlied("A und Nachzug");
    // DIE LANDUNG SCHLIESST DEN PLATZ (tuer3; schnee6 8.12.: gelandet, A an der Runde verweigert — der Platz zählte eine Stunde weiter)
    const platz = await platzEnde(root, `gelandet ${kopfNun.slice(0, 10)}`, autor).catch((e) => `blieb: ${e.message}`);
    if (platz) console.log(`LANDE · PLATZ ${platz}`);
    if (/[0-9]$/.test(String(autor))) console.log(`LANDE · ${WEITER}`); // (platz8 A134) der Lauf geht weiter, die RENTE fiel
    // die stehenden Brüche (A54, `zeugenBuchen`): einmal je Tag als offener Bruch an den Halter seiner Datei, sonst still
    for (const z of zeugenBuchen([], "lande", true)) console.log("LANDE · " + z);
    // DER MACHER NIMMT SEIN STUDIO MIT (fluss 24; Fund des Schöpfers 5.12.: Kacheln und Reiter beendeter Macher standen weiter): der
    // Halter DIESES Baums (`studio-<tür>.ziel.json` in seiner Ablage, `/akt` nennt den Baum) schließt seinen Reiter — arbeitet der Macher
    // weiter, öffnet sein nächster `studio`-Ruf ihn neu
    for (const t of studioHalterDesBaums()) {
        const s = await studioAkt(t);
        if (!s || s.baum !== path.basename(root)) continue;
        const x = await studioAbloesen(t, "die Landung").catch((e) => ({ wie: `blieb: ${e.message}` })); // mit Frist: ein toter Halter hält die Landung nie auf
        console.log(`LANDE · der Studio-Reiter ${s.studio || "?"} (Halter ${s.pid}, Tür :${t}) schließt mit der Landung${x && x.wie !== "schloss auf ende" ? ` — ${x.wie}` : ""}`); // prettier-ignore
    }
}
// MAIN IST EIN ZEIGER, DER DER LINIE FOLGT (fluss 32; gemessen 6.12. 12:54: origin/main stand seit 05.12. 14:23 auf e98d17e5, die
// Linie 337 Köpfe davor, der jüngste Stempel w28-welt-k242 vom 04.12. 18:03 — Stempel-Schleife, Zug und Batterie am main richteten
// 22,5 h nichts, und der Buch-Dienst bucht am main). Das Urteil steht VOR dem Schub (die Strömung beim Tausch, der Takt im Haken), nie
// danach (Band: Ananthanarayanan et al., EuroSys 2019 — der Stamm mit Urteil nach dem Einlass stand 52 % der Zeit grün): nach dem
// Schub auf welt schiebt `lande` denselben Kopf als main vor — nur vorwärts (main ist sein Vorfahr), nie mit Gewalt. Bleibt main
// stehen (ein fremder Stand am main, ein Rennen), sagt die Zeile es beim Namen; die nächste Landung holt alle Köpfe nach
const LANDE_MAIN_VERSUCHE = 3;
const LANDE_MAIN_PAUSE_MS = 1500;
// DIE DATEIEN DES KOPFS MIT IHRER ART (A68, aus `landeBefehl` gehoben): Linie L, Stand H (ein Kopf oder ein Baum aus `git write-tree`) →
// { T, je, ueber } — dieselbe Tafel liest `lande` und der Fuß jeder Antwort (`landungFehltJetzt`); wirft, wenn die Tafel nicht liest
// (platz7 A150) GEDÄCHTNIS einer Funktion: die Tafel liest nur Objekte von L und vom Baum unter H — der Schlüssel trägt beide, die Wand am
// Kopf liest die Rechnung der Vorab-Wand am Index (≈ 6 s) wieder, solange das Umsetzen den Baum nicht änderte
const LANDE_JE_GED = new Map();
function landeJe(L, H) {
    const k = `${gitKennung(L)} ${gitKennung(`${H}^{tree}`)}`;
    if (!LANDE_JE_GED.has(k)) LANDE_JE_GED.set(k, landeJeRechnen(L, H));
    return LANDE_JE_GED.get(k);
}
function landeJeRechnen(L, H) {
    const g = (...a) => gitRuf(...a);
    const dateienH = g("diff", "--name-only", L, H).stdout.split("\n").filter(Boolean);
    const T = ladeTafel(dateienH, H, L);
    // ES FÄLLT DIE REGEL „DAS ABBILD DER SEITE AM HAKEN“ (tuer3, Koordinator 19:18): `stammKopfUrteil` urteilte im vm nur die Bücher
    // des Stamms, nie die Exporte eines Kerns — 658ae726 (welt-licht.js) ging an ihm vorbei. Es urteilt die Seite selbst: der Tausch
    // des Macher trägt `von` (den Blob, den die Welt vor ihm hatte), `landeAbnahme` nimmt eine heiße Datei nur heiß gegen die Linie
    const kalt = new Map();
    if (T.grund) for (const d of T.plan.laden) kalt.set(d, T.grund);
    const lsBlob = (ref) => new Map(g("ls-tree", ref, "--", ...dateienH).stdout.split("\n").filter(Boolean).map((z) => [z.split("\t")[1], z.split(/\s+/)[2]])); // prettier-ignore
    const blob = lsBlob(H);
    const linie = lsBlob(L);
    const art = (d) => (kalt.has(d) ? "kalt" : T.plan.stamm.includes(d) || kernVon(d, T.manifestZiel) ? "heiss" : "werk");
    const pa = abnahmePatch(L, dateienH.filter((d) => art(d) !== "kalt"), H);
    // DER LETZTE KALTE WEG (giesserei1 9.12., Wort des Koordinators: „Ein Kern, der von const zu var wechselt, darf genau einmal kalt
    // reisen“): die Probe der Kerne (scripts/lib/kern-heiss.cjs `kernUebergang`) nennt den berührten Kern an der Linie kalt aus Bindungen
    // am Kopf und am Kopf heiß — seine Dateien tragen den Übergang; die Wand nimmt ihn als Annahme der Welt (die Tür lädt EINMAL kalt aus
    // der Linie). Kein Flag, keine Liste: die Bedingung ist der Befund der Probe
    const ueber = new Map();
    {
        const KH = require("./kern-heiss.cjs");
        const lies = (ref) => (d) => { try { return gitText("show", `${ref}:${d}`); } catch { return null; } }; // prettier-ignore
        for (const c of T.manifestZiel.filter((z) => z && Array.isArray(z.scripts) && dateienH.some((d) => z.scripts.includes(d) || z.bruecke === d))) {
            const u = KH.kernUebergang(c, lies(L), lies(H));
            if (u) for (const d of u.dateien) ueber.set(d, u.grund);
        }
        // … UND EINE DATEI, DIE NUR MIT DER SEITE LÄDT (platz4 9.12., Wort des Koordinators: „derselbe Übergang, nie als Zwilling“):
        // `plan.laden` ohne die Naht des Tauschs — kein heißer Weg, und an keiner Tür mit `--echt` reist die kalte Fracht
        // (`kaltTauschen`: „die Seite liest den save-server des Baums“); speicher-faden.js hielt so jeden Kopf an der Wand
        for (const d of T.plan.laden) if (!T.kalt.includes(d)) ueber.set(d, `${d} lädt nur mit der Seite`);
        // … und ein Buch des Stamms, das an der Linie Gesetze ohne configurable trug und sie am Kopf als `static get` seiner Zone
        // trägt (platz7 9.12., `buchUebergang`): die Naht lädt jede Welt, die die Linie trägt, EINMAL (`neuLaden` beim Namen)
        const stammB = dateienH.filter((d) => /^stamm\/[\w-]+\.js$/.test(d));
        if (stammB.length) {
            const umfeld = { seite: KH.seiteVon(lies(H)("index.html")), naht: KH.naht(lies(H)("stamm/studio-bruecke.js")) };
            for (const d of stammB) {
                const u = KH.buchUebergang(d, lies(L)(d), lies(H)(d), umfeld);
                if (u) ueber.set(d, u.grund);
            }
        }
    }
    // (platz5 A134) je Buch der Welt, ob seine Änderung ein Glied der Bild-Kette nennt (`aenderungZeichnet`) — nur dort ist ein Bild geschuldet
    // (platz51 A239) EIN git-Ruf für alle Bücher, je Datei ihr Abschnitt: ein Ruf je Datei hielt das Heben von bodenhaut (207 Dateien) 217 s
    // in 207 spawnSync — derselbe Text je Datei (ohne Umbenennung, wie `diff -- <d>` sie sieht), Band: git-diff(1) „diff --git a/<p> b/<p>“
    const buchD = new Map();
    if (dateienH.some((d) => /^(stamm|worlds|artifacts\/entwurf)\//.test(d)))
        for (const s of String(g("-c", "core.quotePath=false", "diff", "--no-renames", "-U0", L, H, "--", "stamm", "worlds", "artifacts/entwurf").stdout || "").split(/^(?=diff --git )/m)) {
            const r = /^diff --git (?:"a\/(.*)" "b\/|a\/(.*) b\/)/.exec(s);
            const kopfZ = r ? s.slice(0, s.indexOf("\n") >>> 0) : "";
            const p = r ? (r[1] != null ? r[1] : kopfZ.slice("diff --git a/".length, "diff --git a/".length + (kopfZ.length - "diff --git a/".length - 3) / 2)) : null; // prettier-ignore
            if (p) buchD.set(p, s);
        }
    const zeichnet = (d) => (/^(stamm|worlds|artifacts\/entwurf)\//.test(d) ? WERKBANK_NAMEN.aenderungZeichnet(buchD.get(d) || "") : true); // prettier-ignore
    const je = dateienH.map((d) => ({ d, blob: blob.get(d) || ABNAHME_WEG, art: art(d), grund: kalt.get(d), patch: pa[d], linie: linie.get(d) || null, zeichnet: zeichnet(d), ...(ueber.has(d) ? { uebergang: ueber.get(d) } : {}) })); // prettier-ignore
    return { T, je, ueber };
}
// DER FUSS JEDER ANTWORT AB E (A68): was `lande` aus DIESEM Baum jetzt verlangte — der Stand des Baums (Kopf und ungeschriebene Änderung
// in einem EIGENEN Index, nie im Index des Machers) gegen die Linie, dieselbe Tafel (`landeJe`), dasselbe Buch, dieselbe Rechnung
// (`landungFehlt`). GEDÄCHTNIS einer Funktion: der Schlüssel trägt jede Eingabe (Baum, Linie, Kopf, Größe und Zeit des Abnahme-Buchs)
function landungFehltJetzt(autor, jetzt = Date.now()) {
    const cp = require("child_process");
    const os = require("os");
    const git = (args, env) => cp.execFileSync("git", args, { cwd: root, encoding: "utf8", env: env ? { ...process.env, ...env } : process.env, stdio: ["ignore", "pipe", "ignore"] }).trim(); // prettier-ignore
    const kopf = git(["rev-parse", "HEAD"]);
    const L = git(["merge-base", kopf, "origin/welt"]);
    const idx = path.join(os.tmpdir(), `landung-fehlt-${process.pid}-${jetzt}.index`);
    let baum;
    try {
        fs.copyFileSync(path.resolve(root, git(["rev-parse", "--git-path", "index"])), idx);
        git(["add", "-u"], { GIT_INDEX_FILE: idx });
        const neu = git(["ls-files", "-o", "--exclude-standard", "--", "stamm", "worlds", "scripts/lib", "src"]).split("\n").filter(Boolean);
        if (neu.length) git(["add", "--", ...neu], { GIT_INDEX_FILE: idx });
        baum = git(["write-tree"], { GIT_INDEX_FILE: idx });
    } finally {
        fs.rmSync(idx, { force: true });
    }
    const buchD = ABNAHME_BUCH();
    const st = fs.existsSync(buchD) ? fs.statSync(buchD) : { size: 0, mtimeMs: 0 };
    const schluessel = `${baum} ${L} ${kopf} ${st.size} ${st.mtimeMs}`;
    const ged = path.join(os.tmpdir(), `landung-fehlt-${String(autor).replace(/[^\w-]/g, "_")}.json`);
    try {
        const g0 = JSON.parse(fs.readFileSync(ged, "utf8"));
        if (g0.schluessel === schluessel) return g0.zeile;
    } catch {}
    const kopfText = kopf === L ? "" : git(["log", "-1", "--format=%B", kopf]);
    const { je } = landeJe(L, baum);
    const nerv = WERKBANK_NAMEN.nervAbnahme(kopfText, (d) => git(["show", `${baum}:${d}`]), je.map((x) => x.d)); // (platz8 A134, E-27a) der Fuß rechnet dieselbe Wand
    const r = landungFehlt(je, abnahmeBuchLesen(autor), kopfText, jetzt, null, je.some((x) => /^worlds\//.test(x.d)) ? require("./mappe.cjs").baumBuecher(root) : null, nerv); // prettier-ignore
    const zeile = je.length ? landungFehltZeile(r) || `zur Landung fehlt kein Beleg (${je.length} Datei(en): ${r.jeWelt.length} der Welt belegt, ${r.skript.length + r.ohneSeite.length} ohne Seite)` : ""; // prettier-ignore
    fs.writeFileSync(ged, JSON.stringify({ schluessel, zeile }));
    return zeile;
}
// (platz1 A134) DIE LINIE AUS DER FERNE NUR, WO SIE FEHLT: `fetch` stand in der Uhr des Griffs 7,2 s, auch wenn nichts neu kam
// (GIT_TRACE2_PERF: die Ferne 0,7 s, die Verbundenheits-Probe `rev-list --not --all` gegen 6 281 lokale Refs 3,8 s, consume_refs
// 1,8 s), und main zahlte ihn nach dem Schub ein zweites Mal; `ls-remote` nennt beide Spitzen in 0,7 s (git-fetch(1): die Probe
// läuft je Fetch über alle Refs), geholt wird nur, was der Baum nicht schon trägt — in den eigenen FETCH_HEAD, kein geteiltes Ref
// `spuren`: Zweige, deren Leser `origin/<z>` lesen (die Tafel) — sie folgen ihrer Spur (tafel-akte `holRef`), wenn die Spitze weiterging
function linieHolen(g, zweige, kennung = gitKennung, spuren = []) {
    const T = require("./tafel-akte.cjs");
    const ls = g("ls-remote", "origin", ...[...zweige, ...spuren].map((z) => `refs/heads/${z}`));
    if (ls.status !== 0) return { fehler: gitZeile(ls) };
    const spitze = {};
    for (const z of String(ls.stdout || "").split("\n")) {
        const m = /^([0-9a-f]{40})\trefs\/heads\/(\S+)$/.exec(z.trim());
        if (m) spitze[m[2]] = m[1];
    }
    const geholt = [...zweige.filter((z) => !spitze[z] || kennung(spitze[z]) !== spitze[z]), ...spuren.filter((z) => !spitze[z] || kennung(`refs/remotes/origin/${z}`) !== spitze[z])]; // prettier-ignore
    if (geholt.length) {
        const hol = T.holen(() => g("fetch", "-q", "--refmap=", "origin", ...geholt.map((z) => (spuren.includes(z) ? T.holRef(z) : `+refs/heads/${z}`))));
        if (hol.status !== 0) return { fehler: gitZeile(hol) };
        for (const z of geholt) spitze[z] = fetchZweig(g, z);
    }
    return { spitze, geholt };
}
const TAFEL_SPUR = () => require("./tafel-akte.cjs").TAFEL.zweig;
function landeMain(g, kopf, gitDaHier = gitDa, pauseMs = LANDE_MAIN_PAUSE_MS, M0) {
    const fern = M0 ? { spitze: { main: M0 } } : linieHolen(g, ["main"]);
    if (fern.fehler) return `LANDE · main bleibt — die Ferne gab main nicht (${fern.fehler}); die nächste Landung schiebt ihn nach`; // prettier-ignore
    const M = fern.spitze.main;
    if (!M) return "LANDE · main bleibt — die Ferne nennt main nicht; die nächste Landung schiebt ihn nach";
    if (M === kopf) return `LANDE · main steht schon auf ${kopf.slice(0, 10)}`;
    if (gitDaHier("merge-base", "--is-ancestor", M, kopf).status !== 0) return `LANDE · main ${M.slice(0, 10)} trägt, was die Linie nicht trägt — main bleibt (nur vorwärts, nie mit Gewalt); der Koordinator führt ihn in die Linie`; // prettier-ignore
    const n = g("rev-list", "--count", "--no-merges", `${M}..${kopf}`).stdout.trim();
    // (platz9, A21a; buch-wache.log: „der Schub fiel (… Empty reply from server)“ — main blieb bis zur nächsten Landung hinter welt) ein
    // vorübergehend gefallener Schub geht noch einmal, höchstens LANDE_MAIN_VERSUCHE (Google SRE Book 2016, Kap. 21: je Anfrage höchstens
    // 3 Versuche); ein abgewiesener (main ging weiter) nie — nur vorwärts
    let s = null, v = 0; // prettier-ignore
    while (v < LANDE_MAIN_VERSUCHE) {
        if (v++) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, pauseMs);
        s = g("push", "-q", "origin", `${kopf}:refs/heads/main`);
        if (s.status === 0 || /rejected|non-fast-forward|fetch first/i.test(String(s.stderr || ""))) break;
    }
    const mal = v > 1 ? ` im ${v}. Versuch` : "";
    return s.status === 0 ? `LANDE · main folgt der Linie: ${M.slice(0, 10)} → ${kopf.slice(0, 10)} (${n} Köpfe)${mal}` : `LANDE · main bleibt bei ${M.slice(0, 10)} — der Schub fiel ${v}-mal (${gitZeile(s)}); die nächste Landung schiebt ihn nach`; // prettier-ignore
}
// die Türen der Studio-Halter, die DIESER Baum hält (ihr Ziel-Blatt in seiner Ablage)
function studioHalterDesBaums() {
    try {
        return fs.readdirSync(path.join(root, "artifacts", "werkbank")).map((f) => /^studio-(\d+)\.ziel\.json$/.exec(f)).filter(Boolean).map((m) => +m[1]); // prettier-ignore
    } catch {
        return [];
    }
}

Object.assign(WERKBANK_NAMEN, { landeBefehl, landeMain, linieHolen, studioHalterDesBaums, landeJe, landungFehltJetzt }); // prettier-ignore
module.exports = { WEITER, ohneBlattLuecken, binden:() => { ({ ABNAHME_BUCH, ABNAHME_WEG, EXISTENZ_DATEIEN, FOLGE_OHNE_WELT, LANDE_RENNEN, LANDE_SCHLOSS, LANDE_TAKT_BRAUCHT, LINIE_REF, NAMEN_BUCH, PORT, REITER_SEITE, STUDIO_PFLICHT, WERKBANK, WERK_HL, WL, abnahmeBuchLesen, abnahmeBuchen, abnahmePatch, argv, autorName, eigeneZeilen, existenzOhneSperre, fetchZweig, frageJeProzess, fs, gitDa, gitKennung, gitRuf, gitText, gitZeile, halterNein, hat, karteAusMappe, kernVon, klonWert, ladeTafel, landeAblegen, landeAbnahme, landungFehlt, landungFehltZeile, landeBasis, landeBetreff, landeBuchungZeile, landeEigen, landeFremd, landeHaupt, landeJsonZurueck, landeRennen, landeRotZuerst, landeSchloss, landeSchlossZeile, landeVoraussetzungen, landeZeilenZurueck, mappeLesen, namenFehlen, namenLeser, nervDrucken, nervLesen, opt, ortRufer, path, platzEnde, selbstBeleg, root, rufGlied, studioAbloesen, studioAkt, urteilVon, werkJson, werkbankRuf, zeugenBuchen } = WERKBANK_NAMEN); } }; // prettier-ignore
