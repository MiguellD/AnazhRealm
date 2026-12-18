"use strict";
// werkbank-werk-baum.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): werkBaum · werkOffenSelbsttest · werkBaumStand · andonWorte · bildLebt · bildNervSelbsttest
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
let { Absage, PORT, WERK, WERK_EIGEN_TAT, WL, buchVon, fernHost, fs, klonWert, opt, path, root, werkBlob, werkLinieAusFetch, werkRegung, werkbankRuf } = WERKBANK_NAMEN; // prettier-ignore

// `seitVorher` (netz1, das Auschecken): Datei → der Augenblick, seit dem sie in diesem Baum offen ist — aus dem Wunden-Blatt des vorigen
// Wächters; ein neu offenes Speichern trägt seine Zeit, eine Datei, die zur Linie zurückkehrt, fällt aus der Karte (die Geschichte endet)
function werkBaum(pfad, manifest, admin = null, seitVorher = null) {
    const g = (...a) => new Promise((ja) => require("child_process").execFile("git", ["--no-optional-locks", "-C", pfad, ...a], { encoding: "utf8", maxBuffer: 1 << 26, windowsHide: true }, (e, out) => ja(e ? "" : out))); // prettier-ignore
    const seit = new Map(seitVorher || []);
    const seitFolgen = (B) => {
        for (const [d, um] of B.offen) if (!seit.has(d)) seit.set(d, Math.min(Date.now(), um || Date.now()));
        for (const d of [...seit.keys()]) if (!B.offen.has(d)) seit.delete(d);
        B.seit = seit;
    };
    // offen: Datei → mtime; kenn: Datei → {mt, blob}; alt: Datei → { h: die jüngste Landung an ihr, blobs: ihre Stände VOR den Landungen };
    // zurueck: Datei → die Landung, die ihr Stand zurückdrehen würde (DIE GEGENPROBE)
    // vor: Datei → { h, wer } die jüngste FREMDE Landung der Linie seit der Basis an einer offenen Datei; gelandet: die eigenen Köpfe
    // des Baums (sein Ref-Log: commit · rebase-pick, ≤ WERK.eigenMs alt) mit ihren Dateien — beides nur für den Wunden-Kopf am Gerät
    const B = { zweig: null, basis: null, blobs: new Map(), offen: new Map(), kenn: new Map(), alt: new Map(), zurueck: new Map(), vor: new Map(), gelandet: [] }; // prettier-ignore
    const datei = async (d, neuSehen = true) => {
        const voll = path.join(pfad, d);
        let st = null;
        try {
            st = fs.statSync(voll);
        } catch {
            /* gelöscht */
        }
        if (st && !st.isFile()) return;
        const basisBlob = B.blobs.get(d);
        if (!st) return basisBlob ? B.offen.set(d, null) : B.offen.delete(d); // gelöscht: offen, wenn die Basis sie trug
        if (!basisBlob) {
            // neu gegen die Basis: offen, wenn git sie sieht (nicht ignoriert) — EIN Ruf nur für eine unbekannte Datei
            if (!B.kenn.has(d) && neuSehen && (await g("check-ignore", "--", d)).trim()) return;
            B.kenn.set(d, { mt: st.mtimeMs, gleich: false });
            return B.offen.set(d, Math.round(st.mtimeMs));
        }
        const k = B.kenn.get(d);
        const blob = k && k.mt === st.mtimeMs && k.blob ? k.blob : werkBlob(fs.readFileSync(voll));
        B.kenn.set(d, { mt: st.mtimeMs, blob });
        const a = blob !== basisBlob && B.alt.get(d);
        if (a && a.blobs.has(blob)) B.zurueck.set(d, a.h);
        else B.zurueck.delete(d);
        if (blob === basisBlob) B.offen.delete(d);
        else B.offen.set(d, Math.round(st.mtimeMs));
    };
    const voll = async () => {
        // DIE BASIS IST DIE JÜNGSTE LINIE, DIE DER BAUM KENNT (brief2 6.12.; Falsch-Rot 01:40: zehn Konflikt-Zeilen „doppelt offen“):
        // `lande` und die Folge holen die Linie in den EIGENEN FETCH_HEAD (`--refmap=`, kein Schloss am geteilten Ref) — origin/welt
        // des Klons bleibt alt, und gegen ihn stand jede seither gelandete fremde Datei im rebasten Baum „offen“. Die Basis ist der
        // gemeinsame Vorfahr von HEAD mit origin/welt UND der Linie im FETCH_HEAD des Baums (git merge-base A B C: A gegen B ∪ C)
        let fetch = null;
        try {
            fetch = werkLinieAusFetch(fs.readFileSync(path.join(admin || path.join(pfad, ".git"), "FETCH_HEAD"), "utf8"));
        } catch {
            /* der Baum holte nie */
        }
        // Zweig und Kopf ohne eigenen Prozess (werk 4): HEAD des Baums nennt den Zweig („ref: refs/heads/<zweig>“) oder losgelöst die Kennung
        // selbst; den Kopf des Zweigs nennt das Glied des KLONS (`gitFrage` im gemeinsamen git-Verzeichnis — die Zweige teilen alle Bäume,
        // und kein Prozess steht in einem Baum, den sein Macher entfernt) — der volle Blick startet zwei git-Prozesse weniger
        const [zweig, kopfFrage] = (() => {
            let h = "";
            try {
                h = fs.readFileSync(path.join(admin || path.join(pfad, ".git"), "HEAD"), "utf8").trim();
            } catch {
                return ["", Promise.resolve("")];
            }
            const ref = /^ref: (refs\/heads\/(.+))$/.exec(h);
            if (!ref) return ["HEAD", Promise.resolve(/^[0-9a-f]{40}$/.test(h) ? h : "")];
            const GF = require("./git-frage.cjs");
            return [ref[2], GF.gitFrage(GF.gemeinVon(pfad) || pfad).kennung(ref[1]).then((k) => k || "", () => "")];
        })();
        const [basis, kopf] = await Promise.all([g("merge-base", "HEAD", "origin/welt", ...(fetch ? [fetch] : [])), kopfFrage]);
        if (!basis.trim()) return false;
        B.zweig = zweig.trim() === "HEAD" ? null : zweig.trim();
        B.kopf = kopf.trim();
        if (B.basis !== basis.trim()) {
            B.basis = basis.trim();
            B.blobs = new Map();
            B.kenn.clear();
            // -z: Pfade roh, ohne die Anführung, die git Umlauten gibt
            for (const z of (await g("ls-tree", "-r", "-z", "--full-tree", B.basis)).split("\0")) {
                const m = /^100\d+ blob ([0-9a-f]{40})\t(.+)$/s.exec(z);
                if (m) B.blobs.set(m[2], m[1]);
            }
            // ein gescheiterter Ruf ist keine leere Basis (sonst stünde jede Datei offen): der nächste Blick fragt neu
            if (!B.blobs.size) return (B.basis = null), false;
        }
        // der volle Blick fragt git (es kennt die unveränderten Dateien aus dem Index, ohne sie zu lesen); die Blobs der Basis tragen
        // danach jedes einzelne Speichern
        // dazu der INDEX (werk10): ein gestufter Stand, dessen Arbeitsbaum der Basis gleicht (relief 1: der Index fremder Dateien stand vor
        // deren Landung), sieht `diff <basis>` nicht — `diff --cached` sieht ihn, die Gegenprobe unten prüft ihn
        const [geaendert, neu, gestuft] = await Promise.all([g("diff", "--name-only", "-z", B.basis), g("ls-files", "-z", "-o", "--exclude-standard"), g("diff", "--cached", "--name-only", "-z", B.basis)]); // prettier-ignore
        B.offen.clear();
        for (const d of [...new Set([...geaendert.split("\0"), ...neu.split("\0"), ...gestuft.split("\0")])].filter(Boolean)) {
            let um = null;
            try {
                um = Math.round(fs.statSync(path.join(pfad, d)).mtimeMs);
            } catch {
                /* gelöscht: offen ohne Zeit */
            }
            B.offen.set(d, um);
            if (!B.blobs.has(d)) B.kenn.set(d, { mt: um, gleich: false });
        }
        // DIE GEGENPROBE (OMEN 5.12.: zweimal stand der Index eines Baums für FREMDE Dateien auf dem Stand vor deren Landung — sein
        // Commit hätte sie zurückgedreht): trägt eine offene Datei (Arbeitsbaum oder Index) einen Stand, den sie VOR einer Landung der
        // Linie hatte, steht beim Buch die jüngste Landung an ihr — „würde <hash> zurückdrehen“. Zwei git-Rufe je vollem Blick
        B.alt = new Map();
        B.zurueck.clear();
        const kand = [...B.offen.keys()].filter((d) => B.blobs.has(d)).slice(0, 40);
        if (kand.length) {
            const [gesch, index] = await Promise.all([g("log", "-n", "300", "--format=%x01%h", "--raw", "--no-abbrev", B.basis, "--", ...kand), g("diff", "--cached", "--raw", "--no-abbrev", B.basis, "--", ...kand)]); // prettier-ignore
            let h = null;
            for (const z of gesch.split("\n")) {
                if (z.startsWith("\x01")) h = z.slice(1).trim();
                const m = h && /^:\d+ \d+ ([0-9a-f]{40}) [0-9a-f]{40} \w+\t(.+)$/.exec(z);
                if (m) (B.alt.get(m[2]) || B.alt.set(m[2], { h, blobs: new Set() }).get(m[2])).blobs.add(m[1]);
            }
            const imIndex = new Map();
            for (const z of index.split("\n")) {
                const m = /^:\d+ \d+ [0-9a-f]{40} ([0-9a-f]{40}) \w+\t(.+)$/.exec(z);
                if (m) imIndex.set(m[2], m[1]);
            }
            for (const d of kand) {
                const a = B.alt.get(d);
                if (!a) continue;
                let wb = null;
                try {
                    wb = werkBlob(fs.readFileSync(path.join(pfad, d)));
                } catch {
                    /* gelöscht */
                }
                if (wb) B.kenn.set(d, { mt: fs.statSync(path.join(pfad, d)).mtimeMs, blob: wb });
                if (a.blobs.has(wb) || a.blobs.has(imIndex.get(d))) B.zurueck.set(d, a.h);
            }
        }
        // DIE WUNDEN DER HAND (werk10): fremde Landungen seit der Basis an den offenen Dateien (der Rückbau, BEVOR er entsteht) und die
        // eigenen Köpfe mit ihren Dateien (das Rot der Folge an ihnen) — zwei git-Rufe je vollem Blick, gelesen vom Wunden-Kopf
        // die geänderten Dateien der Basis zuerst, die neuen danach (platz2 13.12., A57: in der Ordnung der Map standen die gezählten Dateien
        // zweier Bäume an Stelle 191–197 hinter 190 Bildern — die Kappe 40 nahm sie aus dem Stand, der fremde Halter fiel still offen);
        // `voll` sagt dem Empfänger, ob jede geänderte Datei ihre Hunks trägt
        const W = require("./wort.cjs");
        const { offenDa, voll: hunksVoll } = W.halterKappe(B.offen.keys(), B.blobs);
        // DIE HUNKS (werkzeug2 11.12., A57): `diff -U0 <basis>` der offenen Dateien — der Raum trägt sie, ein fremdes Gerät hält am Tausch
        // an der Berührung (git xdiff, Abstand 0), nie am Buch; git warf → kein Feld, der fremde Halter liest dann das Buch beim Namen
        const [linie, reflog, hunkDiff] = await Promise.all([offenDa.length ? g("log", "--format=%x01%h%x09%s", "--name-only", `${B.basis}..origin/welt`, "--", ...offenDa) : "", g("log", "-g", "-n", "30", "--format=%x01%h%x09%ct%x09%gs", "--name-only", "HEAD"), offenDa.length ? (async () => g("diff", "-U0", "--no-color", "--no-ext-diff", "--no-renames", B.basis, "--", ...offenDa))().catch(() => null) : ""]); // prettier-ignore
        B.hunks = hunkDiff == null ? null : werkHunks(hunkDiff, offenDa);
        B.hunksVoll = hunksVoll;
        const nerv = B.hunks && W.halterKappungNerv(B.offen.keys(), B.blobs, B.hunks, hunksVoll);
        if (nerv && nerv !== B.nervKappe) process.stderr.write(`${nerv} · Baum ${pfad}\n`);
        B.nervKappe = nerv;
        B.vor = new Map();
        for (const k of linie.split("\x01").slice(1)) {
            const [kopf, ...dat] = k.split("\n");
            const [h, betreff] = kopf.split("\t");
            for (const d of dat.filter(Boolean)) if (!B.vor.has(d)) B.vor.set(d, { h, wer: (/^([\w-]+):/.exec(betreff || "") || [])[1] || "?" }); // prettier-ignore
        }
        B.gelandet = [];
        let zuletztEigen = null; // die jüngste Regung des Ref-Logs (ohne Start und Ende eines Rebase): eine eigene Tat?
        for (const k of reflog.split("\x01").slice(1)) {
            const [kopf, ...dat] = k.split("\n");
            const [h, ct, gs] = kopf.split("\t");
            if (zuletztEigen === null && !/^(rebase|pull)\b[^:]*\((start|finish)\)/.test(gs || "")) zuletztEigen = WERK_EIGEN_TAT.test(gs || ""); // prettier-ignore
            if (Date.now() - Number(ct) * 1000 > WERK.eigenMs || !WERK_EIGEN_TAT.test(gs || "")) continue;
            if (!B.gelandet.some((x) => x.h === h)) B.gelandet.push({ h, um: Number(ct) * 1000, dateien: dat.filter(Boolean) });
        }
        B.ende = werkBaumEnde({ offen: B.offen.size, zuletztEigen, kopf: B.kopf, basis: B.basis, um: B.gelandet[0] && B.gelandet[0].um }); // prettier-ignore
        return true;
    };
    return { voll, datei, stand: () => (B.basis ? (seitFolgen(B), werkBaumStand(pfad, manifest, B)) : null) };
}
// (rein) die Hunks eines `diff -U0 <basis>` auf der Seite der Basis → { [datei]: [[lo, hi]] } (ein Einfügen nach s ist s + ½, eine
// Binärdatei und eine neue, ungezählte Datei halten ganz [0, 1e9]); über 24 Hunks je Datei trägt der Rest seine Hülle (weiter, nie enger)
function werkHunks(diff, offen) {
    const aus = {};
    let d = null;
    for (const z of String(diff).split("\n")) {
        const k = /^diff --git a\/.+ b\/(.+)$/.exec(z);
        if (k) (d = k[1]), (aus[d] = aus[d] || []);
        else if (d && /^Binary files /.test(z)) aus[d].push([0, 1e9]);
        const m = d && /^@@ -(\d+)(?:,(\d+))? \+\d+(?:,\d+)? @@/.exec(z);
        if (m) aus[d].push(m[2] === "0" ? [+m[1] + 0.5, +m[1] + 0.5] : [+m[1], +m[1] + (m[2] == null ? 1 : +m[2]) - 1]);
    }
    for (const o of offen) if (!aus[o]) aus[o] = [[0, 1e9]];
    for (const [x, hs] of Object.entries(aus)) if (hs.length > 24) aus[x] = [...hs.slice(0, 23), [hs[23][0], Math.max(...hs.slice(23).map((h) => h[1]))]]; // prettier-ignore
    return aus;
}
function werkBaumStand(pfad, manifest, B) {
    const je = new Map();
    const seitJe = new Map(); // Buch → der früheste Augenblick, seit dem eine seiner Dateien offen ist (das Auschecken, netz1)
    for (const [d, um] of B.offen) {
        const b = buchVon(d, manifest);
        je.set(b, Math.max(je.get(b) || 0, um || 0) || null);
        const s = B.seit && B.seit.get(d);
        if (Number.isFinite(s)) seitJe.set(b, Math.min(seitJe.get(b) ?? s, s));
    }
    const zweig = B.zweig || "HEAD";
    const zj = new Map();
    for (const [d, h] of B.zurueck) if (!zj.has(buchVon(d, manifest))) zj.set(buchVon(d, manifest), h);
    // der letzte Zug des Studios dieses Baums (der Halter schreibt `artifacts/werkbank/studio-<tür>.zug.json`): Zug · Urteil · Sekunden
    let reiter = null;
    const ab = path.join(pfad, "artifacts", "werkbank");
    try {
        const z = fs.readdirSync(ab).filter((f) => /^studio-\d+\.zug\.json$/.test(f)).map((f) => ({ f, um: fs.statSync(path.join(ab, f)).mtimeMs })).sort((a, b) => b.um - a.um)[0]; // prettier-ignore
        if (z && Date.now() - z.um < WERK.arbeitMs) {
            const o = JSON.parse(fs.readFileSync(path.join(ab, z.f), "utf8"));
            const rot = o.urteil === "ROT" || (Array.isArray(o.fehler) && o.fehler.length) || o.massRot || /ROT/.test(o.lastZeile || "");
            reiter = { studio: o.studio || null, tuer: +/\d+/.exec(z.f)[0], zug: o.nr ?? null, urteil: o.urteil || (rot ? "ROT" : "GRÜN"), s: o.speichernBisBildS ?? null, blatt: o.bild ? path.basename(o.bild) : null, um: Math.round(z.um) }; // prettier-ignore
        }
    } catch {
        /* kein Studio an diesem Baum */
    }
    // DAS BILD DES ARBEITERS (die Kachel der Werkstatt): das Blatt seines Zugs, sonst sein letztes Bild der Welt in seinem Baum
    // (das letzte Blatt eines Studios, `schirm`/`bild`/`blick` unter artifacts/werkbank — jedes Alter: ein Arbeiter, der sich regt, zeigt
    // sein letztes Bild) — der Wächter reist es verkleinert (`werk-blatt`)
    // (platz6 A124) das JÜNGSTE Bild der Ablage gewinnt, das Blatt des Zugs ist ein Kandidat unter ihnen — bis hier stand es allein, und
    // fehlte seine Datei, warf `statSync` und die Kachel trug gar kein Bild (R ohne Bild, während studio-<tür>.jpg im Baum lag)
    let bild = null;
    let kand = [];
    try {
        // (platz1 A134) ein Bild einer fernen Tür heißt `fern-<host>-bild-…` (raum-halter.cjs, wort.cjs) — bis hier fiel es aus der Kachel,
        // und sie zeigte das ältere Studio-Blatt; eine Referenz (`bild-referenz-…`) ist kein Bild des Arbeiters
        kand = fs.readdirSync(ab).filter((f) => /^(fern-[\w.-]+?-)?(studio-\d+\.jpg|(schirm|bild|blick)\b.*\.(png|jpe?g))$/i.test(f) && !/\.maske\.|referenz/i.test(f)); // prettier-ignore
    } catch {
        /* ohne Ablage kein Bild */
    }
    if (reiter && reiter.blatt && !kand.includes(reiter.blatt)) kand.push(reiter.blatt);
    for (const f of kand) {
        let st = null;
        try {
            st = fs.statSync(path.join(ab, f));
        } catch {
            continue; // ein genanntes Blatt ohne Datei ist kein Bild — die anderen bleiben
        }
        if (!bild || st.mtimeMs > bild.um) bild = { pfad: path.join(ab, f), um: Math.round(st.mtimeMs), groesse: st.size }; // prettier-ignore
    }
    const S = { zweig: zweig === "HEAD" ? null : zweig, buecher: [...je].map(([buch, um]) => ({ buch, um, ...(seitJe.has(buch) ? { seit: seitJe.get(buch) } : {}), ...(zj.has(buch) ? { zurueck: zj.get(buch) } : {}) })).sort((a, b) => (b.um || 0) - (a.um || 0)), reiter, bild, ...(B.hunks ? { basis: B.basis, dateien: B.hunks, voll: B.hunksVoll === true } : {}) }; // prettier-ignore
    // was am Gerät bleibt (nie im Raum): die Dateien des Baums mit Rückbau und fremder Landung, seine eigenen Köpfe — der Wunden-Kopf
    Object.defineProperty(S, "ende", { enumerable: false, value: B.ende || null }); // `werkBaumEnde`: gelandet und ruhig
    Object.defineProperty(S, "lokal", { enumerable: false, value: { offen: [...B.offen.keys()].slice(0, 200).map((d) => ({ d, buch: buchVon(d, manifest), ...(B.seit && Number.isFinite(B.seit.get(d)) ? { seit: B.seit.get(d) } : {}), ...(B.zurueck.has(d) ? { zurueck: B.zurueck.get(d) } : {}), ...(B.vor.has(d) ? { vor: B.vor.get(d) } : {}) })), gelandet: B.gelandet.slice(0, 12) } }); // prettier-ignore
    return S;
}
// die gespürten Dateien eines Baums `b` ({ regung, admin, baum }): regte sich git, urteilt der volle Blick, sonst jede Datei (`gespuert`)
async function werkSpuer(b, dateien) {
    const r = b.admin ? werkRegung(b.admin) : b.regung;
    if (r !== b.regung) (b.regung = r), await b.baum.voll();
    else for (const d of dateien) await b.baum.datei(d);
    return b.baum.stand();
}
// OFFEN IST NUR DIE UNGELANDETE EIGENE ÄNDERUNG (Selbsttest, brief2 6.12.) an einem Wegwerf-Klon: (a) ein Baum, rebast auf die Linie im
// eigenen FETCH_HEAD bei altem origin/welt, hält nur seine Datei offen — nie die fremde Landung dazwischen; (b) ein checkout über eine
// fremde Landung hält nichts offen; (c) zwei Bäume mit derselben ungelandeten Datei halten sie BEIDE offen (der echte Doppel-Schnitt)
async function werkOffenSelbsttest() {
    const f = [];
    const tmp = fs.mkdtempSync(path.join(require("os").tmpdir(), "werk-offen-"));
    const git = (cwd, ...a) => require("child_process").execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", "-c", "core.autocrlf=false", "-C", cwd, ...a], { encoding: "utf8", windowsHide: true, stdio: ["ignore", "pipe", "pipe"] }); // prettier-ignore
    const schreib = (cwd, d, t) => fs.writeFileSync(path.join(cwd, d), t);
    try {
        const O = path.join(tmp, "o.git");
        const K = path.join(tmp, "k");
        const X = path.join(tmp, "x");
        git(tmp, "init", "-q", "--bare", O);
        git(tmp, "clone", "-q", O, K);
        git(K, "checkout", "-q", "-b", "welt");
        for (const d of ["a.txt", "b.txt", "c.txt"]) schreib(K, d, d + "\n");
        git(K, "add", ".");
        git(K, "commit", "-q", "-m", "c0");
        git(K, "push", "-q", "origin", "welt");
        git(K, "fetch", "-q", "origin", "welt");
        const c0 = git(K, "rev-parse", "HEAD").trim();
        // die fremde Landung c1 (c.txt) aus einem anderen Klon — origin/welt in K bleibt c0
        git(tmp, "clone", "-q", "-b", "welt", O, X);
        schreib(X, "c.txt", "fremd\n");
        git(X, "commit", "-q", "-am", "c1");
        git(X, "push", "-q", "origin", "welt");
        const baum = (name, rev) => {
            const p = path.join(tmp, name);
            git(K, "worktree", "add", "-q", "--detach", p, rev);
            return { p, admin: path.resolve(K, git(p, "rev-parse", "--git-dir").trim()) };
        };
        const offen = async (T) => {
            const W = werkBaum(T.p, [], T.admin);
            if (!(await W.voll())) return null;
            return W.stand().buecher.map((x) => x.buch).sort();
        };
        // (a) T1 holt die Linie wie `lande` (`--refmap=` → nur FETCH_HEAD), schneidet a.txt und rebast auf sie
        const T1 = baum("t1", c0);
        schreib(T1.p, "a.txt", "eigen1\n");
        git(T1.p, "commit", "-q", "-am", "eigen1");
        git(T1.p, "fetch", "-q", "--refmap=", "origin", "+refs/heads/welt");
        git(T1.p, "rebase", "-q", "FETCH_HEAD");
        if (git(K, "rev-parse", "origin/welt").trim() !== c0) f.push("der Wegwerf-Klon rückte origin/welt — der Fall (a) prüft nichts");
        const a = await offen(T1);
        if (JSON.stringify(a) !== JSON.stringify(["a.txt"])) f.push(`(a) rebast auf FETCH_HEAD bei altem origin/welt: offen ${JSON.stringify(a)} statt ["a.txt"] (die fremde Landung c.txt zählt mit)`); // prettier-ignore
        // (b) T2 auf c0, ein checkout über die fremde Landung (FETCH_HEAD) — gespürt wie im Wächter
        const T2 = baum("t2", c0);
        const W2 = { regung: werkRegung(T2.admin), admin: T2.admin, baum: werkBaum(T2.p, [], T2.admin) };
        await W2.baum.voll();
        git(T2.p, "fetch", "-q", "--refmap=", "origin", "+refs/heads/welt");
        git(T2.p, "checkout", "-q", "--detach", "FETCH_HEAD");
        const b = (await werkSpuer(W2, ["c.txt"])).buecher.map((x) => x.buch);
        if (b.length) f.push(`(b) ein checkout über eine fremde Landung hält ${JSON.stringify(b)} offen`);
        // (c) T2 schneidet a.txt ungelandet wie T1: beide halten a.txt
        schreib(T2.p, "a.txt", "eigen2\n");
        const c = (await werkSpuer(W2, ["a.txt"])).buecher.map((x) => x.buch);
        if (!c.includes("a.txt") || !(a || []).includes("a.txt")) f.push(`(c) der echte Doppel-Schnitt an a.txt steht nicht in beiden Bäumen (T1 ${JSON.stringify(a)}, T2 ${JSON.stringify(c)})`); // prettier-ignore
    } catch (e) {
        f.push(`der Wegwerf-Klon fiel: ${String(e.message).split("\n")[0]}`);
    } finally {
        await require("./git-frage.cjs").gitFrageAus(path.join(tmp, "k", ".git")); // das Glied des Wegwerf-Klons tritt ab, bevor er fällt
        try {
            fs.rmSync(tmp, { recursive: true, force: true });
        } catch {
            /* Windows hält eine Datei: das Temp räumt sie */
        }
    }
    return f;
}
// DAS ENDE EINES MACHERS (rein; fluss 24, Fund des Schöpfers 5.12.: „omen hat noch geöffnete Kacheln, aber kein Arbeiter mehr“ — drei
// Einträge 10 · 13 · 18 min alt standen als Arbeiter mit Kachel): GELANDET heißt kein offenes Buch, die jüngste Regung des Ref-Logs ist
// eine eigene Tat (kein Checkout, kein Reset) und der Kopf liegt auf der Linie (merge-base = HEAD) — der Baum eines frisch begonnenen
// Machers (Checkout, noch keine Tat) ist nie „beendet“
function werkBaumEnde({ offen, zuletztEigen, kopf, basis, um }) {
    return !offen && zuletztEigen === true && kopf && kopf === basis ? { kopf: kopf.slice(0, 10), um: um || null } : null;
}
// LEBT DER ARBEITER? Sein Herzschlag ist die jüngste seiner Regungen (Ref-Log und Index des Baums, ein gespeichertes Buch, ein Akt an
// der Tür, ein Zug seines Studios); schweigt er WERK.stillMs, lebt er nicht. Band: Slack setzt „away“ nach 10 min ohne Regung im
// Client (Slack Developer Docs, user presence) — ein Macher der Linie `welt` tauscht im 10-s-Takt; 10 min = 40 Erneuerungen à 15 s
// ohne einen Laut. Was nicht lebt, reist als EINE Zeile („beendet · Kopf …“ / „still seit …“), nie als Arbeiter, nie als Kachel
function werkArbeiterEnde(aktivUm, ende, jetzt = Date.now()) {
    // nach der Landung: was in WERK.landeMs folgt, ist die Landung selbst (Rebase, Haken, Schub, das Bild danach); ein späterer Laut
    // (ein Akt, ein Zug) heißt, er arbeitet weiter
    if (ende && (!ende.um || aktivUm <= ende.um + WERK.landeMs)) return { grund: "beendet", kopf: ende.kopf };
    if (jetzt - aktivUm > WERK.stillMs) return { grund: "still", kopf: ende ? ende.kopf : null };
    return null;
}
// DIE ROTE KACHEL SPRICHT (werk 14; Schöpfer 6.12. ≈ 20:52: „10 min in einem schritt rot und der zuständige koordinator des lokalen
// gerät wird benachrichtigt, erinnert ihn an den brief und das arbeitsvorgehen“): je Abgleich des Wächters EIN Wort je rotem Macher
// dieses Geräts (scripts/lib/schritt.cjs `kachelWort`) an ihn selbst (lauf1, DIE ZWEI TORE: nie mehr an `koordinator@<gerät>`, der sieht die Kachel) — die Kennung folgt aus dem Stillstand,
// ein zweiter Abgleich legt nichts nach; `wort --warte` am Koordinator wacht davon auf. → die Zahl der neuen Worte
// (werk 16) der Stoß spricht erst im BAUEN (`kachelWort` → null in I · P · E); dazu DIE ZWISCHENPRÄSENTATION (`praesentWort`: EIN Wort je
// Aufgabe, sobald der Macher R, K oder „A?“ betritt — Ort, Forderungen, Pfad, Sieger, oder das fehlende Blatt beim Namen) und am Meister
// DAS ROTE GERÄT (`geraete`: die Kacheln, die `buchWache` je gehörtem Gerät rechnet — EIN Wort je rotem Anlass an den Koordinator hier)
// DIE MAPPE EINES MACHERS (scripts/lib/mappe.cjs): der Stand der Tür (`/akt` → schritte) → die Seite im Blatt-Ort, das PNG zeichnet die
// Tür in einem Reiter neben der Welt (`/mappe`); ohne Tür steht die Seite allein, laut → die Zeile MAPPE (`mappeLesen` dazu den Stand
// des Machers und die Seite: aus ihnen bucht `lande` die Karte, `karteAusMappe`)
const mappeGriff = (wer, port = null, kopf = "") => mappeLesen(wer, port, kopf).then((x) => x.zeile);
// (platz6, A22) DIE MAPPE ZEICHNET AM HEIM (Koordinator 9.12.: „lande zeichnet die Mappe eines Machers mit fernem Heim an SEINEM Heim …
// nie als Akt /mappe an :4496“ — bis hier hielt jede Landung eines OMEN-Platzes die Meister-Welt 2,7 s für einen Reiter, Akt 4642): der
// Wächter am Heim nimmt die reisende Seite (`{ seite }`, die Bilder eingebettet, mappe.cjs `seite()`), legt sie in SEINEM Ablage-Ordner ab
// und reicht seiner Tür den Pfad — die Tür zeichnet wie am Ort, das PNG reist mit der Antwort zurück (wort.cjs `rufAntwort`) → die Last
// für die Tür, oder null (kein Weg der Mappe als Seite)
function mappeSeiteFern(weg, last, wer, ordner) {
    if (weg !== "/mappe" || !last || typeof last.seite !== "string") return null;
    fs.mkdirSync(ordner, { recursive: true });
    const html = path.join(ordner, `${String((wer && wer.autor) || "fern").replace(/[^\w.-]/g, "") || "fern"}-mappe.html`);
    fs.writeFileSync(html, last.seite);
    // (platz3, A67) das Standbild eines Entwurfs reist als JPG in seiner Fenstergröße (`entwurfBild`) — die Endung und das Fenster des Rufers gelten
    const jpg = /\.jpe?g$/i.test(String(last.datei || ""));
    const fenster = Number(last.breit) > 0 && Number(last.hoch) > 0 ? { breit: Number(last.breit), hoch: Number(last.hoch) } : {};
    return { html, datei: html.replace(/\.html$/, jpg ? ".jpg" : ".png"), ...fenster };
}
// (platz3, A67) DAS STANDBILD EINES ENTWURFS (Schöpfer 12.12.: „die effiziente integration der entwürfe, in die studio, in die gesamtwelt“):
// die Seite artifacts/entwurf/<gegenstand>/index.html in einer genannten Sicht — Pose, Brennweite, Schalter der Seite als ihr eigener
// Code — gezeichnet im Reiter einer lebenden Tür (`/mappe`, nie headless), nach zwei gezeichneten Bildern (MDN 2024 requestAnimationFrame:
// zwei Rückrufe = ein Bild steht, 16,7 ms je Bild bei 60 Hz; Playwright 2021 toHaveScreenshot: geschossen wird ein stehendes Bild, Frist 5 s)
// (rein) die Seite mit ihrer Sicht: der Code läuft nach dem Laden im Namensraum der Seite (ihre obersten const wie cam, oc, scene); ein
// Fehler der Sicht steht in `window.__sichtFehler`, die Tür antwortet ihn als Fehler — kein Bild in falscher Sicht
// DIE LEINWAND ALLEIN (A71; W3C CSS Transitions 2018: ein Übergang von visibility bleibt für 0 < p < 1 „visible“ — die Knöpfe der Seite
// mit `transition:.13s` standen so weiß in maske.png): jedes Foto und jede Maske zeigt nur die Zeichenfläche, in der Ansicht des
// fertigen Werks (der Knopf „ergebnis“ der Seite, wo sie ihn trägt), ohne Übergang — kein Text der Bedienung kann im Bild stehen;
// die Leinwand ist die des Renderers (der Fang markiert sie beim Bau, auch nach dem Laden), sonst die größte beim Laden
const ENTWURF_LEINWAND = "{const eb=document.getElementById('ergebnis');if(eb&&!eb.classList.contains('on'))eb.click();window.__azLeinwand=()=>{if(document.getElementById('az-leinwand'))return;const st=document.createElement('style');st.id='az-leinwand';st.textContent='*,*::before,*::after{transition:none!important;animation:none!important}body *{visibility:hidden!important}[data-az]{visibility:visible!important}';document.head.appendChild(st)};let best=null,bf=0;for(const c of document.querySelectorAll('canvas')){const f=c.clientWidth*c.clientHeight;if(f>bf){bf=f;best=c}}if(!document.querySelector('canvas[data-az]')&&best)best.dataset.az=1;if(document.querySelector('canvas[data-az]'))window.__azLeinwand()}"; // prettier-ignore
// (rein) DER RAHMEN (A71; Hartley & Zisserman 2004: ein Punkt liegt im Bild bei |ndc| ≤ 1, hier mit Rand 0,9): die Ecken der Werk-Kiste im
// Raum der Kamera (Blick = −z) → wie weit die Kamera auf ihrer Blickachse zurück muss, bis jede Ecke im Rahmen und vor `near` liegt (0 = sie
// liegt schon); dieselbe Funktion rechnet in der Seite (ENTWURF_RAHMEN trägt ihren Text) und im Selbsttest
function rahmenAbstand(ecken, fov, aspect, rand, near) {
    const tV = Math.tan((fov * Math.PI) / 360) * rand, tH = tV * aspect; // prettier-ignore
    let s = 0;
    for (const [x, y, z] of ecken) s = Math.max(s, Math.abs(x) / tH + z, Math.abs(y) / tV + z, (near || 1e-3) * 1.01 + z);
    return s;
}
// (rein, A86) DER RAHMEN ZIEHT NUR, WAS DAS BILD DER SEITE HÄLT: ein Rückzug s schrumpft das Werk im Bild auf d/(d+s) (d = Tiefe der
// Kisten-Mitte); unter 85 % (das Band der Zeile: Anteil der Bildhöhe ± 15 %) ist die Sicht der Seite ein Ausschnitt, den sie so zeigt —
// der Rahmen bleibt 0, Foto, Maske und Bühne nehmen IHRE Kamera (moos: s 867 cm bei d 109 cm, der Umriss deckte 18 % statt ≥ 50 %;
// Everingham 2010, PASCAL VOC: IoU > 0,5); aufzug (4,4 m bei 36 m) und motorrad (0,02 m) ziehen wie zuvor
// (rein, in jeder Seite) DIE KISTE DES WERKS — EIN Rechner (platz8 A134, Koordinator 15.12. `werkKiste(wurzel, benannt)`; vorher rechneten
// der Rahmen, die Maske und die Sicht des Studios je ihre eigene): ein benanntes Werk (`userData.werk`, `__g`) gibt seine eigene Kiste,
// sonst die Netze unter der Wurzel ohne die Kulisse (`boden`) und ohne das Ausgeschlossene (`aus`: Gitter, Platten, Innenseiten)
function werkKiste(T, wurzel, benannt, aus, boden) {
    const k = new T.Box3();
    const b = new T.Box3();
    const w = benannt || wurzel;
    if (!w) return k;
    w.updateMatrixWorld(true);
    // AUCH DAS BENANNTE WERK TRÄGT KEINE KULISSE (platz51 A239 Griff: das Tal ohne Rand des Flusses legt zwei gröbere Ringe ±2L in sein
    // erklärtes Werk, Losasso & Hoppe 2004 — die Kiste maß 15 097 m statt der Strecke von 3 774 m, „das Werk füllt 419 % der Bildhöhe“):
    // die Lücke > 3 (Jenks) schneidet auch dort; der Grund-Satz bleibt draußen, das Erklärte steht auf seinem eigenen Sockel
    const B = !boden ? null : boden(wurzel || w, benannt);
    w.traverseVisible((o) => {
        if (o.isMesh && !(B && B.has(o)) && !(aus && aus(o, benannt))) k.union(b.setFromObject(o));
    });
    return k;
}
// (rein) DIE KISTE SPRINGT NICHT (platz8 A134): eine neue Bühne desselben Fotos, deren Werk-Kiste (m) mehr als das Doppelte vom Gedächtnis
// abweicht, ist ein anderes Werk unter demselben Namen (Hartley & Zisserman 2004: Bildgröße ∝ Größe / Abstand, Band Faktor 2 wie
// buehneMassHaelt) — die Kette schreibt dann nichts und nennt beide Zahlen
function kisteSpringt(altM, neuM) {
    if (!(altM > 0) || !(neuM > 0)) return "";
    const q = Math.max(altM / neuM, neuM / altM);
    return q > 2 ? `die Werk-Kiste spränge von ${Math.round(altM * 1e4) / 1e4} m auf ${Math.round(neuM * 1e4) / 1e4} m (Faktor ${Math.round(q * 10) / 10} jenseits 2)` : ""; // prettier-ignore
}
function rahmenNah(s, ecken) {
    let d = 0;
    for (const p of ecken) d -= p[2] / ecken.length;
    return d > 0 && d / (d + s) < 0.85 ? 0 : s;
}
// DER GEMEINSAME RENDER-HAKEN von Foto und Maske (A71): die Schilder (Sprites) treten zurück, das Werk (`__azWerkAus`, derselbe Filter wie
// die Maske) bestimmt die Kiste, und die Kamera rückt auf ihrer Achse um `rahmenAbstand` zurück — so nehmen Foto und Maske dieselbe Kamera.
// Der BODEN (`__azBoden`, beide Haken): flach (Höhe < 1/10 der Weite) und mehr als dreimal so weit wie das übrige Werk — das Gelände
// des Mooses (1 800 cm unter einem Polster von 50 cm) ist Bühne, die Decken des Aufzugs (4,8 m unter einem Turm von 4,8 m) sind Werk
// (rein, A86) DER SCHNITT AN DER GRÖSSTEN LÜCKE (Jenks 1967, natürliche Brüche): die flachen Kandidaten aufsteigend nach Weite, je mit der
// Weite des Werks VOR ihm (der Rest samt jedem kleineren Kandidaten) — Boden ist, was über der größten Lücke liegt, und nur über einer
// Lücke > 3; so bleibt das Polster (50 cm über Sporophyten von 13 cm, Lücke 3,9) Werk und das Gelände (1 800 cm, Lücke 36) Boden
// DIE KULISSE IST, WAS DAS GANZE WERK UM DAS DREIFACHE ÜBERRAGT (platz8 A134, Koordinator 15.12. `werkKiste`): jedes Netz ist Kandidat,
// flach oder nicht — die Ferne des Lebenslaufs (1 375 × 762 cm hinter einem Keimling von 44 cm) stand als Werk, seit die Seite cm spricht
// und `__azWerkAus` erst über 40 m schneidet (Kiste 13,75 m statt 0,44 m, Maske 99,8 %); unten bleibt mindestens die Hälfte der Netze
// (ein Haus mit einem Knauf ist kein Knauf auf einer Kulisse) — Mutante „Kiste = ganzer Grund“
function bodenAb(stufen) {
    let luecke = 3;
    let ab = stufen.length;
    for (let i = 1; i < stufen.length; i++) {
        const q = stufen[i][1] > 0 ? stufen[i][0] / stufen[i][1] : Infinity;
        if (q > luecke && (stufen[i][2] ? 2 * i >= stufen.length : 2 * i > stufen.length)) (luecke = q), (ab = i);
    }
    return ab;
}
// (rein) DER GRUND TRÄGT (Gibson 1979, ground surface: die Fläche, auf der alles steht): das größte Netz unter der Lücke ist Grund, wenn
// seine Grundfläche die aller kleineren umfasst und es um mehr als ein Viertel seiner Höhe unter sie reicht — die Erdbank des Lebenslaufs
// (84 × 84 cm bis −69 cm unter Teilen ab −20 cm) stand als Werk, die Mitte der Kiste fiel 2 501 px neben die Maske; ein Haus trägt
// seinen Knauf nicht (der Knauf hängt in seiner Höhe)
function grundTraegt(g, r) {
    const e = 0.01 * Math.max(g.max.x - g.min.x, g.max.z - g.min.z);
    const um = r.min.x >= g.min.x - e && r.max.x <= g.max.x + e && r.min.z >= g.min.z - e && r.max.z <= g.max.z + e;
    return um && r.min.y - g.min.y > 0.25 * (g.max.y - g.min.y);
}
const ENTWURF_HAKEN_DA = `if(!window.THREE||!THREE.WebGLRenderer||!window.__azHaken)throw new Error("die Seite traegt kein globales THREE - --kamera/--ohne-boden/die Maske greifen nur dort");`; // prettier-ignore
// DAS WERK DER SEITE (`__azWerkAus`, `__azBoden`): Rahmen UND Maske lesen es — die Maske jeder Art trägt es, auch WebGPU ohne Rahmen
// (platz5 A102: ohne es warf der Haken der Maske an der WebGPU-Seite „__azBoden is not defined“, Kopf des Streifens 0,0 statt 65,90).
// Was die Seite als Werk ERKLÄRT (`userData.werk`), ist Werk: Größe, Dünne und Innenseite urteilen nur ohne Erklärung (platz2 A138: die
// Schachtwand des Aufzugs, 0,14 × 21 m, fiel als „Platte“ aus seinem erklärten Werk)
const ENTWURF_WERK = `const wb=new THREE.Box3(),wv=new THREE.Vector3(),bx=new THREE.Box3(),bodenAb=${bodenAb.toString()},grundTraegt=${grundTraegt.toString()},werkKiste=${werkKiste.toString()};window.__azWerkKiste=(sc,werk)=>werkKiste({Box3:THREE.Box3},sc,werk,__azWerkAus,__azBoden);window.__azWerkAus=function(o,werk){if(o.isGridHelper||o.isSprite||o.isLine||o.isPoints)return true;if(!o.isMesh)return false;if(werk){let p=o;while(p&&p!==werk)p=p.parent;return!p}wb.setFromObject(o);wb.getSize(wv);const g=Math.max(wv.x,wv.y,wv.z);return g>40/__azE||(Math.min(wv.x,wv.y,wv.z)<0.02*g&&g>2/__azE)||!!(o.material&&o.material.side===THREE.BackSide)};window.__azBoden=function(sc,werk){const kand=[],rest=new THREE.Box3(),B=new Set();sc.traverseVisible(o=>{if(!o.isMesh||__azWerkAus(o,werk))return;bx.setFromObject(o);bx.getSize(wv);const h=Math.max(wv.x,wv.z);kand.push([o,h,bx.clone(),wv.y<0.1*h])});kand.sort((a,b)=>a[1]-b[1]);const st=kand.map(k=>{rest.getSize(wv);const r=rest.isEmpty()?0:Math.max(wv.x,wv.z);rest.union(k[2]);return[k[1],r,k[3]]});const ab=bodenAb(st);for(let i=ab;i<kand.length;i++)B.add(kand[i][0]);if(!werk&&ab>=2){const r=new THREE.Box3();for(let i=0;i<ab-1;i++)r.union(kand[i][2]);if(grundTraegt(kand[ab-1][2],r))B.add(kand[ab-1][0])}return B};`; // prettier-ignore
const ENTWURF_RAHMEN = `${ENTWURF_HAKEN_DA}{${ENTWURF_WERK}const v=new THREE.Vector3(),d=new THREE.Vector3(),R=${rahmenAbstand.toString()},N=${rahmenNah.toString()};window.__azHaken.push(function(weiter,sc,c){if(this.domElement&&this.domElement.dataset)this.domElement.dataset.az=1;if(!sc||!sc.isScene||!c||!c.isPerspectiveCamera)return weiter(sc,c);const sp=[];sc.traverseVisible(o=>{if(o.isSprite)sp.push(o)});for(const o of sp)o.visible=false;try{let werk=null;sc.traverse(o=>{if(!werk&&o.userData&&o.userData.werk)werk=o});sc.updateMatrixWorld(true);const kb=__azWerkKiste(sc,werk);if(!kb.isEmpty()){c.updateMatrixWorld(true);const e=[];for(let i=0;i<8;i++){v.set(i&1?kb.max.x:kb.min.x,i&2?kb.max.y:kb.min.y,i&4?kb.max.z:kb.min.z).applyMatrix4(c.matrixWorldInverse);e.push([v.x,v.y,v.z])}const s=N(R(e,c.fov,c.aspect,0.9,c.near),e);if(s>1e-6){c.getWorldDirection(d);c.position.addScaledVector(d,-s);let z0=0;for(const p of e)z0=Math.min(z0,p[2]);if(c.far<(s-z0)*1.05)c.far=(s-z0)*1.05;c.updateProjectionMatrix();c.updateMatrixWorld(true);window.__azRahmen=s}}return weiter(sc,c)}finally{for(const o of sp)o.visible=true}})}`; // prettier-ignore
// `kamera` „x,y,z>tx,ty,tz[,fov]“ und `ohneBoden`: jedes Bild der Seite geht durch THREE.WebGLRenderer.render — dort stellt der Griff
// die Kamera (Lage, Ziel, Öffnung) und blendet jedes GridHelper-Raster aus; ohne globales THREE meldet die Seite den Fehler, kein stilles Bild
function entwurfKamera(k) {
    const m = String(k || "").trim().match(/^([^>]+)>(.+)$/);
    const a = m ? m[1].split(",").map(Number) : [], b = m ? m[2].split(",").map(Number) : []; // prettier-ignore
    if (!m || a.length !== 3 || (b.length !== 3 && b.length !== 4) || [...a, ...b].some((v) => !Number.isFinite(v))) throw new Absage(`entwurf bild --kamera „x,y,z>tx,ty,tz[,fov]“ (Meter, fov Grad), nicht „${k}“`); // prettier-ignore
    if (b.length === 4 && !(b[3] >= 5 && b[3] <= 120)) throw new Absage(`entwurf bild --kamera: fov ${b[3]} liegt außerhalb 5 … 120 Grad`);
    return { pos: a, ziel: b.slice(0, 3), fov: b.length === 4 ? b[3] : 0 };
}
function entwurfRender(ohneBoden, kamera) {
    if (!ohneBoden && !kamera) return "";
    const K = kamera ? entwurfKamera(kamera) : null;
    const k = K ? `if(c&&c.isPerspectiveCamera){c.position.set(${K.pos});c.lookAt(${K.ziel});${K.fov ? `if(c.fov!==${K.fov}){c.fov=${K.fov};c.updateProjectionMatrix()}` : ""}}` : ""; // prettier-ignore
    return `${ENTWURF_HAKEN_DA}window.__azHaken.push(function(weiter,sc,c){${ohneBoden ? "if(sc&&sc.traverse)sc.traverse(o=>{if(o.isGridHelper)o.visible=false});" : ""}${k}return weiter(sc,c)});`; // prettier-ignore
}
// DER HAKEN AM RENDERER (A71): three r128 legt `render` je Renderer an (nicht am Prototyp) — der Haken am Prototyp griff dort nie, die
// Maske des Aufzugs blieb das Bild der Seite (Kopf des Streifens 7,7 statt 65,90). Vor dem ersten Skript der Seite fängt `ENTWURF_FANG`
// den Bau von THREE.WebGLRenderer (auch den UMD-Bau `THREE = {}`, dann `THREE.WebGLRenderer = …`) und hüllt `render` JEDES Renderers in
// die Kette `window.__azHaken` (je Glied `function(weiter, szene, kamera)`), die die Sicht beim Laden füllt. Nur das ÄUSSERE Bild einer
// Szene geht durch die Kette: WebGPU zeichnet die Schatten eines Spots IN ihrem Bild durch `render(szene, schatten.camera)` — eine
// perspektivische Kamera, die sonst als „letztes Bild“ die Maske aus dem Licht zeichnete (platz5 A102: Deckung 38,5 % statt > 50 %)
// Trägt das Studio die Seite (`parent.__azFang`, werkbank-studio-halter.cjs), hängt es seinen Haken HIER ein, vor dem Modul der Seite:
// ihr erstes Bild geht schon durch die Schere (platz8 A159: hing er erst nach `load`, zeichnete vulkanausbruch-b ein Bild ganz)
// DAS GEFÜLLTE BILD (`__azGefuellt`, platz51 A239): erst ein Zug auf die Leinwand (ohne Ziel) NACH einer Szene mit Himmel oder
// sichtbarem Netz (`__azVoll`, auch in ein Ziel: vulkanausbruch-b zeichnet die Szene in rtScene und die Leinwand mit einem Film-Quad),
// beides mit gebautem Renderer (WebGPU `_initialized`), gibt das Foto frei — bei laufender Welt war es sonst der weiße Grund (Luma 255, σ 0)
const ENTWURF_FANG = `<script>(()=>{const H=window.__azHaken=[];try{if(parent!==window&&typeof parent.__azFang==="function")parent.__azFang(window)}catch(e){if(e&&e.name!=="SecurityError")throw e}const F=window.__azFehler=[],fw=(e)=>{const m=String((e&&(e.reason||e.error||e).message)||(e&&e.reason)||e);if(F.length<3)F.push(m.slice(0,200))};addEventListener("error",fw);addEventListener("unhandledrejection",fw);const wickle=(C)=>{if(typeof C!=="function"||C.__az)return C;const W=function(...a){const r=new C(...a),r0=r.render,de=r.domElement;if(de&&de.dataset){for(const x of document.querySelectorAll("canvas[data-az]"))delete x.dataset.az;de.dataset.az=1;if(window.__azLeinwand)window.__azLeinwand()}let tief=0;r.render=function(sc,c){window.__azBilder=(window.__azBilder||0)+1;const sz=!!(sc&&sc.isScene);if(!window.__azGefuellt&&this._initialized!==false){if(sz&&!window.__azVoll){let v=!!sc.background;if(!v)sc.traverseVisible((o)=>{if(o.isMesh||o.isPoints||o.isLine||o.isSprite)v=true});if(v)window.__azVoll=window.__azBilder}if(window.__azVoll&&!(this.getRenderTarget&&this.getRenderTarget()))window.__azGefuellt=window.__azBilder}if(sz&&tief)return r0.call(this,sc,c);if(sz&&c&&c.isPerspectiveCamera)window.__azLetzt=()=>r.render(sc,c);let i=0,j=0;const weiter=(s,k)=>{while(i<H.length){const h=H[i++];if(!h.__azInnen)return h.call(this,weiter,s,k)}while(j<H.length){const h=H[j++];if(h.__azInnen)return h.call(this,weiter,s,k)}return r0.call(this,s,k)};if(sz)tief++;try{return weiter(sc,c)}finally{if(sz)tief--}};return r};W.prototype=C.prototype;Object.setPrototypeOf(W,C);W.__az=1;return W};const fange=(T)=>{if(!T||typeof T!=="object")return;let C=T.WebGLRenderer;if(C){try{T.WebGLRenderer=wickle(C)}catch(e){}return}Object.defineProperty(T,"WebGLRenderer",{configurable:true,enumerable:true,get(){return C},set(v){C=wickle(v)}})};if(window.THREE)return fange(window.THREE);let T0;Object.defineProperty(window,"THREE",{configurable:true,enumerable:true,get(){return T0},set(v){T0=v;fange(v)}})})();</script>`; // prettier-ignore
// DIE BÜHNE AUS DER LEBENDEN SEITE (A71; Hartley & Zisserman 2004: P = K[R|t], 11 Freiheitsgrade — verglichen wird nur mit der Kamera,
// die das Bild nahm; Friedman & Jones 2015 Cryptomatte: die Maske kommt vom Renderer, nie aus der Schwelle des Fotos): `maske` zeichnet
// jedes Bild der Seite weiß auf schwarz — nur das Werk (`userData.werk`, sonst jedes Netz ohne Boden, Himmel, Raster, Schild) — und legt
// die Kamera NACH dem Bild (fitCam, --kamera), die stärkste Sonne, die Schauseite und die Kiste des Werks als Streifen von Byte-Blöcken
// (3 px, Kopf „AZ“ + Länge, Prüfsumme) oben links in die Seite; `entwurfStreifen` liest ihn aus dem PNG zurück — seine Lage steht
// !important wie die des Uniform-Streifens: eine Regel der Seite `canvas { transform: translateY(-50%) }` hob ihn um 1,5 px aus dem Bild
// die Maske ist ein Umriss ohne Licht — sie zeichnet ohne Schatten (platz51 A239, bodenhaut 17.12.: die Schattenkarte 4096² zeichnet
// ungeschnitten von der Schere, der erste Auftrag nach dem Bau hielt 950 ms über AUFTRAG_HALT 250, ein Achtel von TdrDelay 2 s)
const ENTWURF_MASKE = `${ENTWURF_HAKEN_DA}{const weiss=new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide}),schwarz=new THREE.Color(0),bx=new THREE.Box3(),v=new THREE.Vector3(),u=new THREE.Vector3(),r4=(x)=>Math.round(x*1e4)/1e4;let streifen=null;window.__azHaken.push(function(weiter,sc,c){if(!sc||!sc.isScene||!c||!c.isPerspectiveCamera)return weiter(sc,c);let werk=null;sc.traverse(o=>{if(!werk&&o.userData&&o.userData.werk)werk=o});if(werk){window.__azWerk=(window.__azWerk||0)+1;window.__azWerkLetzt=window.__azLetzt}else if(window.__azWerkSoll){if(window.__azWerkLetzt)window.__azLetzt=window.__azWerkLetzt;return weiter(sc,c)}sc.updateMatrixWorld(true);const weg=[],B=__azBoden(sc,werk);sc.traverse(o=>{if(o.visible&&(B.has(o)||__azWerkAus(o,werk))){weg.push(o);o.visible=false}});const alt={bg:sc.background,fog:sc.fog,ov:sc.overrideMaterial,tm:this.toneMapping,sm:this.shadowMap&&this.shadowMap.enabled};sc.background=schwarz;sc.fog=null;sc.overrideMaterial=weiss;this.toneMapping=THREE.NoToneMapping;if(this.shadowMap)this.shadowMap.enabled=false;let r;try{r=weiter(sc,c)}finally{const kb=__azWerkKiste(sc,werk);sc.background=alt.bg;sc.fog=alt.fog;sc.overrideMaterial=alt.ov;this.toneMapping=alt.tm;if(this.shadowMap)this.shadowMap.enabled=alt.sm;for(const o of weg)o.visible=true;let sonne=null,st=-1;sc.traverse(o=>{if(o.isDirectionalLight&&o.intensity>st){st=o.intensity;o.getWorldPosition(v);(o.target?o.target.getWorldPosition(u):u.set(0,0,0));v.sub(u).normalize();sonne=[r4(v.x),r4(v.y),r4(v.z),r4(o.intensity)]}});let schau=werk&&Number.isFinite(werk.userData.schau)?werk.userData.schau:null;if(schau==null)sc.traverse(o=>{if(schau==null&&o.userData&&Number.isFinite(o.userData.schau))schau=o.userData.schau});c.updateMatrixWorld(true);c.getWorldPosition(v);c.getWorldDirection(u);const d=JSON.stringify({v:1,ort:[r4(v.x),r4(v.y),r4(v.z)],blick:[r4(u.x),r4(u.y),r4(u.z)],fov:r4(c.fov),aspect:r4(c.aspect),box:kb.isEmpty()?null:[kb.min.toArray().map(r4),kb.max.toArray().map(r4)],sonne,schau,werk:!!werk,weg:weg.length,rahmen:r4(window.__azRahmen||0),breit:innerWidth,hoch:innerHeight});const b=[...new TextEncoder().encode(d)];const n=b.length,k=[65,90,n>>8,n&255,...b,b.reduce((a,x)=>(a+x)&255,0)];if(!streifen){streifen=document.createElement("canvas");streifen.style.cssText="position:fixed!important;left:0!important;top:0!important;margin:0!important;transform:none!important;z-index:2147483647!important;image-rendering:pixelated;pointer-events:none";document.body.appendChild(streifen);streifen.dataset.az=1}const je=Math.floor(innerWidth/3),zl=Math.ceil(k.length/je);streifen.width=je*3;streifen.height=zl*3;streifen.style.width=je*3+"px";streifen.style.height=zl*3+"px";const g=streifen.getContext("2d");for(let i=0;i<k.length;i++){g.fillStyle="rgb("+k[i]+","+k[i]+","+k[i]+")";g.fillRect((i%je)*3,Math.floor(i/je)*3,3,3)}}return r});if(window.__azLetzt)window.__azLetzt()}`; // prettier-ignore
// DAS FOTO IM LICHT DER WELT (A78): die Welt trägt EIN Licht (welt-licht.js, die Sonne) und die Tonkurve Khronos PBR Neutral; die Seite
// zeichnet ihr Werk hier unter demselben — nur ihr Führungslicht (das stärkste DirectionalLight) bleibt, jedes andere Licht und
// scene.environment fallen, die Tonkurve wird Neutral (three r128 kennt sie nicht: ihr GLSL ersetzt CustomToneMapping im Chunk)
// Khronos 2024, PBR Neutral: startCompression 0,8 − 0,04 = 0,76, desaturation 0,15, Fuß x < 0,08 ? x − 6,25 x² : 0,04
const ENTWURF_WELT = `${ENTWURF_HAKEN_DA}{if(!THREE.NeutralToneMapping){const S=THREE.ShaderChunk,t=S&&S.tonemapping_pars_fragment,a=t?t.indexOf("vec3 CustomToneMapping("):-1;if(a<0)throw new Error("die Tonkurve der Welt: tonemapping_pars_fragment traegt kein CustomToneMapping");const e=t.indexOf("}",a)+1;S.tonemapping_pars_fragment=t.slice(0,a)+"vec3 CustomToneMapping( vec3 color ){color*=toneMappingExposure;float x=min(color.r,min(color.g,color.b));float o=x<0.08?x-6.25*x*x:0.04;color-=o;float p=max(color.r,max(color.g,color.b));if(p<0.76)return color;float n=1.0-0.0576/(p-0.52);color*=n/p;float g=1.0-1.0/(0.15*(p-n)+1.0);return mix(color,vec3(n),g);}"+t.slice(e)}const K=THREE.NeutralToneMapping||THREE.CustomToneMapping;let f=null;window.__azHaken.push(function(weiter,sc,c){if(!sc||!sc.isScene)return weiter(sc,c);if(!f){let st=-1;sc.traverse(o=>{if(o.isDirectionalLight&&o.intensity>st){st=o.intensity;f=o}})}sc.traverse(o=>{if(o.isLight&&o!==f&&o.visible)o.visible=false});sc.environment=null;this.toneMapping=K;return weiter(sc,c)})}`; // prettier-ignore
// (rein) der Streifen aus den Pixeln {W, H, u8 RGBA} eines Bilds, das die Seite in `breit` CSS-Pixeln zeigte → { daten, zeilen } — eine
// falsche Prüfsumme oder ein fehlender Kopf hält laut an (der Kanal lügt nie still)
function entwurfStreifen(px, breit) {
    const s = px.W / (Number(breit) || px.W);
    const je = Math.floor((Number(breit) || px.W) / 3);
    const byte = (i) => px.u8[(Math.floor((Math.floor(i / je) * 3 + 1.5) * s) * px.W + Math.floor(((i % je) * 3 + 1.5) * s)) * 4];
    if (byte(0) !== 65 || byte(1) !== 90) throw new Absage(`entwurf bild: der Streifen der Bühne fehlt im Bild der Maske (Kopf ${byte(0)},${byte(1)} statt 65,90) — die Seite zeichnete nicht durch render ihres Renderers (WebGL oder WebGPU, ENTWURF_FANG)`); // prettier-ignore
    const n = byte(2) * 256 + byte(3), b = Buffer.alloc(n); // prettier-ignore
    let summe = 0;
    for (let i = 0; i < n; i++) summe = (summe + (b[i] = byte(4 + i))) & 255;
    if (summe !== byte(4 + n)) throw new Absage(`entwurf bild: die Prüfsumme des Streifens bricht (${summe} statt ${byte(4 + n)}) — der Kanal trug nicht verlustfrei`);
    return { daten: JSON.parse(b.toString("utf8")), zeilen: Math.ceil((n + 5) / je) * 3 * s };
}
// (rein) die Bühne in Metern aus dem Streifen: Kamera, Ziel und Sonne im Rahmen der Schauseite des Werks (+z = vorn, wie EINPASSEN
// `vornAz` sie liest), das Ziel über dem Fuß des Werks — so steht die Kamera 1 m = 1 m an jedem Werk, das seine Schauseite nennt
function entwurfBuehneAusStreifen(d) {
    if (!d || !d.box || !Array.isArray(d.ort) || !Array.isArray(d.blick)) return null;
    const [lo, hi] = d.box;
    const m = [0, 1, 2].map((i) => (lo[i] + hi[i]) / 2), fuss = [m[0], lo[1], m[2]]; // prettier-ignore
    const t = (m[0] - d.ort[0]) * d.blick[0] + (m[1] - d.ort[1]) * d.blick[1] + (m[2] - d.ort[2]) * d.blick[2];
    const ziel = d.ort.map((o, i) => o + d.blick[i] * t);
    const s = Number(d.schau) || 0, cs = Math.cos(s), sn = Math.sin(s); // prettier-ignore
    const dreh = (x) => [x[0] * cs - x[2] * sn, x[1], x[0] * sn + x[2] * cs];
    const r = (x, k = 100) => Math.round(x * k) / k;
    const grad = (w) => r((w * 180) / Math.PI, 10);
    const c = dreh(d.ort.map((o, i) => o - ziel[i])), lc = Math.hypot(...c) || 1; // prettier-ignore
    const az = grad(Math.atan2(c[0], c[2])), el = grad(Math.asin(c[1] / lc)); // prettier-ignore
    const z = dreh(ziel.map((v, i) => v - fuss[i]));
    const so = d.sonne ? dreh(d.sonne) : null;
    const sonne = so ? { az: grad(Math.atan2(so[0], so[2])), hoehe: grad(Math.asin(Math.max(-1, Math.min(1, so[1])))), staerke: d.sonne[3] } : null; // prettier-ignore
    return { quelle: "seite", fov: d.fov, aspect: d.aspect, az, el, abstand: r(lc), ziel: z.map((v) => r(v)), schau: grad(s), werk: d.werk, groesse: [0, 1, 2].map((i) => r(hi[i] - lo[i])), mitte: m.map((v) => r(v, 1000)), kamera: { ort: d.ort.map((v) => r(v)), ziel: ziel.map((v) => r(v)) }, sonne, licht: sonne ? { az: r((((sonne.az - az + 540) % 360) - 180), 10), el: sonne.hoehe } : null, weg: d.weg, breit: d.breit, hoch: d.hoch }; // prettier-ignore
}
// (rein) DIE ART DER SEITE (platz2 A71): wie ihr Bild entsteht — `global` (klassisches <script src=…three…>), `modul` (Import-Map „three“),
// `webgpu` (Import-Map „three/webgpu“), `webgl2` (eigene Shader, die Kamera in Uniforms) oder `ohne`
function entwurfArt(html) {
    const h = String(html || "");
    if (/<script[^>]*src=[^>]*three[^>]*\.js/i.test(h)) return "global";
    const m = h.match(/<script\s+type=["']importmap["']\s*>([\s\S]*?)<\/script>/i);
    let im = null;
    try { im = m ? JSON.parse(m[1]).imports || null : null; } catch { im = null; } // prettier-ignore
    if (im && im["three/webgpu"]) return "webgpu";
    if (im && im.three) return "modul";
    return /getContext\(\s*['"]webgl2?['"]/.test(h) ? "webgl2" : "ohne";
}
// (rein) DER HAKEN IM MODUL (platz2 A71; die Seite des Entwurfs bleibt byte-gleich, nur die Kopie trägt ihn): die Import-Map der Kopie
// leitet „three“ (oder „three/webgpu“) auf ein Modul aus einer data:-URL, das den echten Bau unter „az-echt/<schlüssel>“ lädt, alles
// weiterreicht, den Renderer durch `window.THREE` setzt (dort hüllt ENTWURF_FANG `render` in `window.__azHaken`) und den gehüllten
// Renderer selbst ausführt — der Leser ist ENTWURF_MASKE wie bei globalem THREE
function entwurfModulHaken(html) {
    const h = String(html || "");
    const m = h.match(/(<script\s+type=["']importmap["']\s*>)([\s\S]*?)(<\/script>)/i);
    if (!m) return null;
    const map = JSON.parse(m[2]);
    const im = map.imports || {};
    const k = im["three/webgpu"] ? "three/webgpu" : im.three ? "three" : null;
    if (!k) return null;
    const gpu = k === "three/webgpu", R = gpu ? "WebGPURenderer" : "WebGLRenderer"; // prettier-ignore
    const echt = `az-echt/${k}`;
    const code = `import * as T from ${JSON.stringify(echt)};export * from ${JSON.stringify(echt)};const N={...T};${gpu ? "N.WebGLRenderer=T.WebGPURenderer;" : ""}window.THREE=N;export const ${R}=window.THREE.WebGLRenderer;`; // prettier-ignore
    const neu = { ...map, imports: { ...im, [echt]: im[k], [k]: "data:text/javascript," + encodeURIComponent(code) } };
    return { html: h.slice(0, m.index) + m[1] + JSON.stringify(neu) + m[3] + h.slice(m.index + m[0].length), schluessel: k, renderer: R };
}
// DER HAKEN AN DEN UNIFORMS (platz2 A71; Hartley & Zisserman 2004: die Kamera ist Lage, Blick und Öffnung): eine Seite mit eigenen
// Shadern trägt ihre Kamera nur in Uniforms — vor ihrem ersten Skript hüllt die Kopie `getUniformLocation` und `uniform*` beider
// WebGL-Prototypen, merkt jeden Wert, dessen Name nach Kamera, Blick, Öffnung oder Sonne klingt, und legt sie in jedem Bild als
// Streifen (Kopf „AZ“, Länge, Prüfsumme — derselbe Kanal wie ENTWURF_MASKE) oben links in die Seite
const ENTWURF_UNIFORM = `<script>(()=>{const N=new WeakMap(),U={},F=/^u?(cam|campos|camtgt|camdir|camh|tgt|target|eye|ro|fw|fwd|forward|ri|up|fov|tanv|tanh|pitch|yaw|rot|vp|view|sun|sundir)$/i,r4=(x)=>Math.round(x*1e4)/1e4;for(const P of [window.WebGL2RenderingContext,window.WebGLRenderingContext].filter(Boolean).map((c)=>c.prototype)){const g0=P.getUniformLocation;P.getUniformLocation=function(p,n){const l=g0.call(this,p,n);if(l&&F.test(n))N.set(l,n);return l};for(const k of Object.getOwnPropertyNames(P).filter((k)=>/^uniform(1f|2f|3f|4f|1fv|2fv|3fv|4fv|Matrix3fv|Matrix4fv)$/.test(k))){const f=P[k];P[k]=function(l,...a){const n=l&&N.get(l);if(n){const d=/v$/.test(k)?a.find((x)=>x&&typeof x.length==="number"):a;if(d)U[n]=Array.from(d).map(r4)}return f.call(this,l,...a)}}}let s=null;const tick=()=>{if(document.body){if(!s){s=document.createElement("canvas");s.dataset.az=1;s.style.cssText="position:fixed!important;left:0!important;top:0!important;margin:0!important;transform:none!important;z-index:2147483647!important;image-rendering:pixelated;pointer-events:none";document.documentElement.appendChild(s);const st=document.createElement("style");st.textContent="body *{visibility:hidden!important}[data-az]{visibility:visible!important}";document.head.appendChild(st)}const b=[...new TextEncoder().encode(JSON.stringify({v:1,quelle:"uniform",u:U,breit:innerWidth,hoch:innerHeight}))],n=b.length,k=[65,90,n>>8,n&255,...b,b.reduce((a,x)=>(a+x)&255,0)],je=Math.floor(innerWidth/3),zl=Math.ceil(k.length/je);s.width=je*3;s.height=zl*3;s.style.setProperty("width",je*3+"px","important");s.style.setProperty("height",zl*3+"px","important");const g=s.getContext("2d");g.fillStyle="#000";g.fillRect(0,0,s.width,s.height);for(let i=0;i<k.length;i++){g.fillStyle="rgb("+k[i]+","+k[i]+","+k[i]+")";g.fillRect((i%je)*3,Math.floor(i/je)*3,3,3)}}requestAnimationFrame(tick)};requestAnimationFrame(tick)})();</script>`; // prettier-ignore
// (rein) die Bühne aus den Uniforms: Lage (uCam · uCamPos · uRo · uCamH), Blick (Ziel − Lage · uFw · uPitch · −3. Spalte von uRot · 4. Zeile
// von uVP), Öffnung (uFov · 2·atan uTanV · 2·atan(uTanH/Seitenverhältnis) · 2·atan(1/|2. Zeile von uVP|)), Sonne (uSun · uSunDir) — was
// fehlt, steht als Lücke beim Namen; der Rahmen der Schauseite eines Werks ist hier unbekannt (kein Szenengraph), az/el gelten im Rahmen der Seite
function entwurfBuehneAusUniform(d) {
    if (!d || d.quelle !== "uniform" || !d.u) return null;
    const U = d.u, namen = Object.keys(U); // prettier-ignore
    const hol = (re, n) => { const k = namen.find((x) => re.test(x) && U[x].length === n); return k ? U[k] : null; }; // prettier-ignore
    const len = (v) => Math.hypot(...v) || 1;
    const norm = (v) => v.map((x) => x / len(v));
    const r = (x, k = 100) => Math.round(x * k) / k;
    const grad = (w) => r((w * 180) / Math.PI, 10);
    const luecken = [];
    const vp = hol(/^u?(vp|viewproj)$/i, 16);
    const camH = hol(/^u?camh$/i, 1);
    const ort = hol(/^u?(cam|campos|eye|ro)$/i, 3) || (camH ? [0, camH[0], 0] : null);
    const ziel = hol(/^u?(camtgt|tgt|target|ziel)$/i, 3);
    const fw = hol(/^u?(fw|fwd|forward|camdir)$/i, 3);
    const pitch = hol(/^u?pitch$/i, 1), rot = hol(/^u?rot$/i, 9); // prettier-ignore
    let blick = null, von = null; // prettier-ignore
    if (ort && ziel) (blick = norm(ziel.map((z, i) => z - ort[i]))), (von = "Ziel − Lage");
    else if (fw) (blick = norm(fw)), (von = "uFw");
    else if (pitch) (blick = [0, -Math.sin(pitch[0]), Math.cos(pitch[0])]), (von = "uPitch (f = 0, −sin, cos)");
    else if (rot) (blick = norm([-rot[6], -rot[7], -rot[8]])), (von = "−3. Spalte von uRot");
    else if (vp) (blick = norm([vp[3], vp[7], vp[11]])), (von = "4. Zeile von uVP");
    const asp = d.breit > 0 && d.hoch > 0 ? d.breit / d.hoch : 1;
    const fovU = hol(/^u?fov$/i, 1), tv = hol(/^u?tanv$/i, 1), th = hol(/^u?tanh$/i, 1); // prettier-ignore
    const fov = fovU ? r(fovU[0] < 3.2 ? (fovU[0] * 180) / Math.PI : fovU[0], 10) : tv ? grad(2 * Math.atan(tv[0])) : th ? grad(2 * Math.atan(th[0] / asp)) : vp ? grad(2 * Math.atan(1 / len([vp[1], vp[5], vp[9]]))) : null; // prettier-ignore
    if (!ort) luecken.push("keine Lage der Kamera in den Uniforms");
    if (!blick) luecken.push("kein Blick in den Uniforms");
    if (fov == null) luecken.push("keine Öffnung in den Uniforms");
    luecken.push("kein Szenengraph: keine Maske, keine Kiste, der Rahmen der Schauseite unbekannt");
    const so = hol(/^u?sun(dir)?$/i, 3) || hol(/^u?sun(dir)?$/i, 4);
    const s3 = so ? norm(so.slice(0, 3)) : null;
    return {
        quelle: "uniform",
        fov,
        aspect: r(asp, 1e4),
        kamera: ort || blick ? { ort: ort ? ort.map((v) => r(v)) : null, blick: blick ? blick.map((v) => r(v, 1e4)) : null, von } : null,
        seite: blick ? { az: grad(Math.atan2(-blick[0], -blick[2])), el: grad(Math.asin(-blick[1])) } : null,
        sonne: s3 ? { az: grad(Math.atan2(s3[0], s3[2])), hoehe: grad(Math.asin(Math.max(-1, Math.min(1, s3[1])))) } : null,
        uniforms: namen,
        luecken,
        breit: d.breit,
        hoch: d.hoch,
    };
}
// `einheit` (Meter je Einheit der Seite, entwurf-saug `einheitDerSeite`): die Schwellen der Maske (Boden > 40 m, Platte > 2 m) gelten
// in Metern — eine Seite in cm trüge ihr Moospolster (30 cm = 30 Einheiten, flach) sonst als Boden aus der Maske
// Jede Seite trägt die LEINWAND; nach --kamera/--ohne-boden trägt jede three-Seite den RAHMEN (Foto und Maske dieselbe Kamera), dann die Maske
function entwurfSeite(html, sicht = "", ohneBoden = false, kamera = "", maske = false, einheit = 1, welt = false, adresse = "") {
    const art = entwurfArt(html);
    // (platz8 A159) DIE ADRESSE der Seite (`typ=…&<PARAMETER>=…&ansicht=…&cam=…`): ein Modul liest `location.search` beim Laden, die Sicht
    // käme danach — ein klassisches Skript VOR dem ersten Skript schreibt sie in die Adresse, die Seite steht in Zustand und Pose der Welt
    if (!/^[\w=&.,%+-]*$/.test(String(adresse || ""))) throw new Absage(`entwurf bild --adresse: nur Name=Zahl, mit & getrennt — nicht ${String(adresse).slice(0, 80)}`); // prettier-ignore
    if (adresse) {
        const vor = `<script>history.replaceState(null,"",location.pathname+"?${adresse}"+(location.search?"&"+location.search.slice(1):""))</script>`;
        const a0 = String(html).search(/<script/i);
        html = a0 < 0 ? `${vor}${html}` : `${String(html).slice(0, a0)}${vor}${String(html).slice(a0)}`;
    }
    // der Rahmen greift, wo die Seite ihr THREE beim Laden trägt (global, Modul); WebGPU (erde) zeichnet ohne ihn — sein Renderer hängt
    // am Modul-Haken erst nach dem Laden, der Fehler der Sicht nähme ihm das Foto
    const drei = art === "global" || art === "modul";
    if (/<\/script/i.test(String(sicht || ""))) throw new Absage("entwurf bild --sicht: der Code der Sicht trägt kein </script>");
    // die Maske einer WebGPU-Seite trägt das Werk ohne den Rahmen (dieselbe Kamera wie ihr Foto, das ohne Rahmen entstand) und zeichnet
    // das letzte Bild der Seite durch den Haken neu (`__azLetzt`): ihre Seite zeichnet nach `await renderer.init()` oft nur einmal
    const e = `var __azE=${Number(einheit) > 0 ? Number(einheit) : 1};`;
    const s = `${ENTWURF_LEINWAND}${entwurfRender(ohneBoden, kamera)}${drei ? `${e}${ENTWURF_RAHMEN}` : maske && art === "webgpu" ? `${e}${ENTWURF_HAKEN_DA}{${ENTWURF_WERK}}` : ""}${maske ? ENTWURF_MASKE : ""}${welt ? ENTWURF_WELT : ""}${String(sicht || "").trim()}`; // prettier-ignore
    const kern = `<script>window.addEventListener("load",()=>{try{${s}\n}catch(e){window.__sichtFehler=String((e&&e.message)||e)}});</script>`;
    // DAS FOTO WARTET AUF DAS ERSTE BILD (platz8 A134, Fund d313d7094b): auch das Foto einer WebGPU-Seite trägt den Fang — der Halter
    // zählt ihre Bilder (`__azBilder`) und nimmt das Foto erst nach ihrem ersten render, im selben Task neu gezeichnet (`__azLetzt`;
    // W3C WebGPU: die Leinwand trägt ihr Bild nur bis zum Ende des Tasks); vorher kam es nach zwei Bildern, vor `await renderer.init()`
    if (drei || ohneBoden || kamera || maske || welt || art === "webgpu") {
        // ein Modul-Entwurf (three aus der Import-Map) trägt den Haken in der Kopie seiner Import-Map — der Fang davor ist derselbe
        if (art === "modul" || art === "webgpu") html = entwurfModulHaken(html).html;
        const a = String(html).search(/<script/i);
        html = a < 0 ? `${ENTWURF_FANG}${html}` : `${String(html).slice(0, a)}${ENTWURF_FANG}${String(html).slice(a)}`;
    }
    const i = String(html).toLowerCase().lastIndexOf("</body>");
    return i < 0 ? `${html}${kern}` : `${String(html).slice(0, i)}${kern}${String(html).slice(i)}`;
}
// (rein) was der Maske einer Seite fehlt, damit ihr Haken zeichnet: das Werk vor der Maske, das Gedächtnis des letzten Bilds im Fang,
// das Neuzeichnen hinter dem Haken — [] heißt, die Maske kann zeichnen
function entwurfMaskeFehlt(seite) {
    const s = String(seite || ""), m = s.indexOf("const weiss=new THREE.MeshBasicMaterial"), w = s.indexOf("window.__azBoden=function"); // prettier-ignore
    const fehlt = [];
    if (m < 0) fehlt.push("kein Haken der Maske");
    if (w < 0 || w > m) fehlt.push("kein Werk (__azBoden, __azWerkAus) vor dem Haken der Maske");
    if (!/window\.__azLetzt=\(\)=>r\.render\(sc,c\)/.test(s)) fehlt.push("der Fang merkt das letzte Bild nicht");
    if (!/if\(window\.__azLetzt\)window\.__azLetzt\(\)/.test(s.slice(m))) fehlt.push("die Maske zeichnet das letzte Bild nicht neu");
    if (!/if\(sz&&tief\)return r0\.call\(this,sc,c\)/.test(s)) fehlt.push("ein Bild IN einem Bild (der Schatten eines Spots) geht durch die Kette");
    if (!/else if\(window\.__azWerkSoll\)\{if\(window\.__azWerkLetzt\)window\.__azLetzt=window\.__azWerkLetzt;return weiter\(sc,c\)\}/.test(s.slice(m))) fehlt.push("ein Bild ohne das erklärte Werk wird weiß (die Maske über das ganze Bild)"); // prettier-ignore
    return fehlt;
}
function entwurfSelbsttest() {
    const f = [];
    // DIE MASKE JEDER ART (platz5 A102): eine WebGPU-Seite trägt das Werk ohne Rahmen; die Mutante „nur WebGL“ (das Werk nur im Rahmen)
    // ist die Seite von vorher — dort muss der Leser rot sagen; r184 leitet renderAsync durch this.render (der Fang greift beide)
    const gpuH = `<script type="importmap">${JSON.stringify({ imports: { "three/webgpu": "../v/three.webgpu.js" } })}</script><script type="module">import * as THREE from "three/webgpu";</script>`; // prettier-ignore
    const gpuM = entwurfSeite(gpuH, "", false, "", true);
    const gpuMut = gpuM.replace(`${ENTWURF_HAKEN_DA}{${ENTWURF_WERK}}`, "");
    if (entwurfMaskeFehlt(gpuM).length) f.push(`die Maske der WebGPU-Seite: ${entwurfMaskeFehlt(gpuM).join(" · ")}`);
    // das Foto der WebGPU-Seite zählt ihre Bilder (der Halter wartet auf das erste render) — die Mutante ohne Fang ist die Seite von vorher
    const gpuF = entwurfSeite(gpuH);
    if (!(gpuF.indexOf("window.__azHaken=[]") >= 0 && gpuF.indexOf("window.__azHaken=[]") < gpuF.indexOf('type="module"') && /az-echt\/three\/webgpu/.test(gpuF))) f.push("das Foto der WebGPU-Seite trägt keinen Fang vor ihrem Modul — der Halter nähme es vor dem ersten render");
    // (platz8 A159) der Halter hängt seinen Haken VOR dem ersten Bild (parent.__azFang): die Mutante ohne Ruf ist die Seite, deren erstes
    // Bild ungeschnitten die Karte der OMEN riss (16.12.)
    const fangRuf = gpuF.indexOf("parent.__azFang(window)");
    if (!(fangRuf > gpuF.indexOf("window.__azHaken=[]") && fangRuf < gpuF.indexOf('type="module"'))) f.push("das Foto ruft den Haken des Halters nicht vor dem Modul der Seite (parent.__azFang) — ihr erstes Bild liefe ungeschnitten"); // prettier-ignore
    if (/__azHaken=\[\]/.test(entwurfSeite(gpuH.replace("three/webgpu", "x").replace("three/webgpu", "x")))) f.push("eine Seite ohne three trägt den Fang im Foto");
    if (gpuMut === gpuM || !entwurfMaskeFehlt(gpuMut).some((x) => /kein Werk/.test(x))) f.push("die Mutante „nur WebGL“ (Maske ohne Werk an WebGPU) blieb still");
    // die Mutante „weiß ohne Erklärung“ (platz5 A102, Radeon: Fläche 0,997, werk false) muss rot sagen
    const gpuOhne = gpuM.replace("else if(window.__azWerkSoll){if(window.__azWerkLetzt)window.__azLetzt=window.__azWerkLetzt;return weiter(sc,c)}", ""); // prettier-ignore
    if (gpuOhne === gpuM || !entwurfMaskeFehlt(gpuOhne).some((x) => /erklärte Werk/.test(x))) f.push("die Mutante „Maske ohne Erklärung“ blieb still");
    if (/function rahmenAbstand/.test(gpuM)) f.push("die Maske der WebGPU-Seite trägt den Rahmen — ihre Kamera wäre nicht die des Fotos");
    const gpuV = path.join(root, "vendor", "three.webgpu.min.js");
    if (fs.existsSync(gpuV) && !/async renderAsync\(e,t\)\{[^}]*await this\.init\(\),this\.render\(e,t\)\}/.test(fs.readFileSync(gpuV, "utf8"))) f.push("vendor/three.webgpu.min.js: renderAsync geht nicht mehr durch this.render — der Fang griffe es nicht"); // prettier-ignore
    const h = "<html><body><canvas></canvas><script>const cam={z:1};</script></body></html>";
    const h0 = entwurfSeite(h, "");
    if (!h0.includes(ENTWURF_LEINWAND) || /__azHaken|function rahmenAbstand/.test(h0)) f.push("die Seite ohne three trug die Leinwand nicht oder einen Render-Haken");
    const g3 = entwurfSeite(`<script src="../../vendor/three.min.js"></script>`, "");
    if (!/__azWerkAus/.test(g3) || !/__azWerkKiste\(sc,werk\)/.test(g3) ||!/function rahmenAbstand/.test(g3) || g3.indexOf("__azHaken=[]") > g3.indexOf("three.min.js")) f.push("die three-Seite trug Fang und Rahmen nicht vor ihrem ersten Skript"); // prettier-ignore
    // DER RAHMEN (rein): drin → 0 · seitlich → die Ecke liegt danach genau auf dem Rand 0,9 · hinter der Kamera → vor near
    const tH = Math.tan(Math.PI / 6) * 0.9, sS = rahmenAbstand([[10, 0, -1]], 60, 1, 0.9, 0.1), sH = rahmenAbstand([[0, 0, 5]], 60, 1, 0.9, 0.1); // prettier-ignore
    if (rahmenAbstand([[0, 0, -10], [1, 1, -10]], 60, 1, 0.9, 0.1) !== 0 || Math.abs(10 / (1 + sS) - tH) > 1e-9 || !(sH > 5 && 5 - sH < -0.1)) f.push(`rahmenAbstand: drin/seitlich/hinten ${sS} ${sH}`); // prettier-ignore
    // A86 der Ausschnitt der Seite steht (moos 867 bei 109 → 0), ein Rückzug im Band zieht (aufzug 4,4 bei 36), hinter der Kamera zieht er immer
    const kiste = (z) => [[-1, -1, -z], [1, 1, -z]];
    if (rahmenNah(867, kiste(109)) !== 0 || rahmenNah(4.41, kiste(36)) !== 4.41 || rahmenNah(6, kiste(-5)) !== 6 || rahmenNah(0, kiste(10)) !== 0) f.push(`rahmenNah: Ausschnitt/Band/hinten ${rahmenNah(867, kiste(109))} ${rahmenNah(4.41, kiste(36))}`); // prettier-ignore
    // DER BODEN (rein, A86): Polster über Sporophyten (Lücke 3,9) bleibt Werk, das Gelände (Lücke 36) ist Boden · Decken gleich weit wie
    // der Turm → kein Boden · ein einzelner Kandidat 10x → Boden · kein Kandidat → keiner
    // (Stufe = [Ausdehnung, Ausdehnung aller kleineren Netze, flach]; jedes Netz ist Kandidat, das kleinste steht immer)
    const bMoos = bodenAb([[12.7, 0, 0], [50, 12.7, 1], [1800, 50, 1]]), bAufzug = bodenAb([[4.8, 0, 0], [4.8, 4.8, 1], [4.8, 4.8, 1]]), bEin = bodenAb([[2, 0, 0], [100, 2, 1]]), bLeer = bodenAb([]); // prettier-ignore
    if (bMoos !== 2 || bAufzug !== 3 || bEin !== 1 || bLeer !== 0) f.push(`bodenAb: moos ${bMoos} (soll 2) aufzug ${bAufzug} (soll 3) einer ${bEin} (soll 1) leer ${bLeer} (soll 0)`); // prettier-ignore
    const s = entwurfSeite(h, "cam.z=9");
    const i = s.indexOf("cam.z=9"), j = s.lastIndexOf("</body>"), k = s.indexOf("const cam"); // prettier-ignore
    if (!(i > k && i < j) || !/addEventListener\("load"/.test(s) || !/__sichtFehler/.test(s)) f.push(`die Sicht steht nicht nach der Seite vor </body> im load: ${s}`); // prettier-ignore
    if (!entwurfSeite("<p>x</p>", "a=1").startsWith("<p>x</p><script>")) f.push("eine Seite ohne </body> trug die Sicht nicht am Ende");
    let warf = false;
    try { entwurfSeite(h, "x='</script>'"); } catch { warf = true; } // prettier-ignore
    if (!warf) f.push("ein </script> in der Sicht hielt nicht an");
    const r = entwurfSeite(h, "", true, "5,1,0>0,0.6,0,30");
    if (!/isGridHelper/.test(r) || !/position\.set\(5,1,0\)/.test(r) || !/lookAt\(0,0\.6,0\)/.test(r) || !/c\.fov=30/.test(r) || !/kein globales THREE/.test(r)) f.push(`Kamera und Boden stehen nicht im Render-Haken: ${r}`); // prettier-ignore
    let schief = 0;
    for (const k of ["5,1>0,0,0", "a,b,c>0,0,0", "1,1,1>0,0,0,200"]) try { entwurfKamera(k); } catch { schief++; } // prettier-ignore
    if (schief !== 3) f.push(`eine schiefe --kamera hielt nicht an (${schief} von 3)`);
    // DIE ARTEN UND IHRE HAKEN (platz2 A71)
    const im = (o) => `<script type="importmap">${JSON.stringify({ imports: o })}</script><script type="module">import * as THREE from "three";</script>`;
    const arten = [[`<script src="../../vendor/three.min.js"></script>`, "global"], [im({ three: "https://x/three.module.js" }), "modul"], [im({ "three/webgpu": "../v/three.webgpu.js", "three/tsl": "../v/tsl.js" }), "webgpu"], [`<canvas></canvas><script>const gl=c.getContext('webgl2');</script>`, "webgl2"], ["<p>x</p>", "ohne"]]; // prettier-ignore
    for (const [hh, soll] of arten) if (entwurfArt(hh) !== soll) f.push(`entwurfArt: ${soll} erkannt als ${entwurfArt(hh)}`);
    const mh = entwurfModulHaken(im({ three: "https://x/three.module.js", "three/addons/": "https://x/jsm/" }));
    const mm = mh && JSON.parse(mh.html.match(/importmap">([\s\S]*?)<\/script>/)[1]).imports;
    const mc = mm && decodeURIComponent(String(mm.three).replace(/^data:text\/javascript,/, ""));
    if (!mm || mm["az-echt/three"] !== "https://x/three.module.js" || mm["three/addons/"] !== "https://x/jsm/" || !/export \* from "az-echt\/three"/.test(mc) || !/window\.THREE=N/.test(mc) || !/export const WebGLRenderer=window\.THREE\.WebGLRenderer/.test(mc)) f.push(`entwurfModulHaken: die Import-Map trägt den Haken nicht: ${mc}`); // prettier-ignore
    const gh = entwurfModulHaken(im({ "three/webgpu": "../v/three.webgpu.js" }));
    if (!gh || gh.renderer !== "WebGPURenderer" || !/N\.WebGLRenderer=T\.WebGPURenderer/.test(decodeURIComponent(gh.html))) f.push("entwurfModulHaken: WebGPU fängt den WebGPURenderer nicht");
    const w3 = entwurfSeite(`<script src="../../vendor/three.min.js"></script>`, "", false, "", false, 1, true);
    if (!/CustomToneMapping\( vec3 color \)\{color\*=toneMappingExposure/.test(w3) || !/sc\.environment=null/.test(w3) || !/o\.isLight&&o!==f/.test(w3) || w3.indexOf("__azHaken=[]") > w3.indexOf("three.min.js")) f.push("entwurfSeite welt: der Haken der Welt (Neutral, ein Licht, keine Umgebung) steht nicht hinter dem Fang"); // prettier-ignore
    if (!/__azHaken|getUniformLocation/.test(entwurfSeite(im({ three: "x" }), "", false, "", true)) || !/az-echt\/three/.test(entwurfSeite(im({ three: "x" }), "", false, "", true))) f.push("entwurfSeite: die Maske eines Modul-Entwurfs trägt Fang und Haken nicht"); // prettier-ignore
    const fw = entwurfBuehneAusUniform({ quelle: "uniform", u: { uCamPos: [0, 2, 10], uCamTgt: [0, 2, 0], uFov: [42], uSunDir: [0, 1, 0] }, breit: 1280, hoch: 900 }); // prettier-ignore
    if (!fw || fw.fov !== 42 || !fw.seite || fw.seite.az !== 0 || fw.seite.el !== 0 || !fw.sonne || fw.sonne.hoehe !== 90) f.push(`entwurfBuehneAusUniform (Lage + Ziel + fov in Grad): ${JSON.stringify(fw)}`); // prettier-ignore
    const ei = entwurfBuehneAusUniform({ quelle: "uniform", u: { uCamH: [3], uPitch: [Math.PI / 6], uTanV: [Math.tan(Math.PI / 6)] }, breit: 1280, hoch: 900 }); // prettier-ignore
    if (!ei || ei.fov !== 60 || ei.kamera.ort[1] !== 3 || ei.seite.el !== 30) f.push(`entwurfBuehneAusUniform (uCamH + uPitch + uTanV): ${JSON.stringify(ei)}`); // prettier-ignore
    const ga = entwurfBuehneAusUniform({ quelle: "uniform", u: { uTime: [1] }, breit: 800, hoch: 600 });
    if (!ga || ga.kamera !== null || ga.fov !== null || ga.luecken.length < 3) f.push(`entwurfBuehneAusUniform ohne Kamera nennt die Lücken nicht: ${JSON.stringify(ga)}`); // prettier-ignore
    if (entwurfBuehneAusUniform({ v: 1, ort: [0, 0, 0] }) !== null) f.push("entwurfBuehneAusUniform las einen Streifen der Maske");
    // Mutante „Kiste = ganzer Grund“: Lebenslauf (Teile ≤ 44 cm, Boden flach und Ferne hoch je 1 375 cm) → beide Kulisse; Haus + Knauf → Werk
    const ll = [[8, 0, 0], [20, 8, 0], [30, 20, 0], [42, 30, 0], [44, 42, 1], [44, 44, 0], [1375, 44, 1], [1375, 1375, 0]];
    if (bodenAb(ll) !== 6) f.push(`bodenAb: die Ferne des Lebenslaufs blieb Werk (Schnitt ${bodenAb(ll)} statt 6) — Kiste = ganzer Grund`);
    const bx6 = (a, b, c, d, e, g) => ({ min: { x: a, y: b, z: c }, max: { x: d, y: e, z: g } });
    if (!grundTraegt(bx6(-42, -69, -16, 42, 15, 58), bx6(-20, -20, 0, 20, 44, 40)) || grundTraegt(bx6(-5, 0, -5, 5, 6, 5), bx6(-5, 1, 4.9, -4, 2, 5))) f.push("grundTraegt: die Erdbank unter dem Keimling blieb Werk oder ein Haus trug seinen Knauf als Grund"); // prettier-ignore
    if (bodenAb([[0.05, 0, 0], [10, 0.05, 0]]) !== 2 || bodenAb([[0.5, 0, 0], [18, 0.5, 1]]) !== 1) f.push("bodenAb: ein Haus mit Knauf fiel als Kulisse oder der Boden unter einem Werk blieb Werk"); // prettier-ignore
    // werkKiste: Keimling (0,44) + Grund (13,75) unbenannt → 0,44 ohne Grund; benannt der Keimling → seine eigene; Mutante „Kiste = ganzer Grund“
    class B3 { constructor() { this.a = Infinity; this.b = -Infinity; } union(o) { this.a = Math.min(this.a, o.a); this.b = Math.max(this.b, o.b); return this; } setFromObject(o) { [this.a, this.b] = o.k; return this; } } // prettier-ignore
    const netz = (k, kinder = []) => ({ isMesh: !!k, k, kinder, updateMatrixWorld() {}, traverseVisible(fn) { fn(this); for (const c of this.kinder) c.traverseVisible(fn); } }); // prettier-ignore
    const keim = netz([0, 0.44]), grund = netz([-6.9, 6.85]), sz = netz(null, [keim, grund]), wk = (w, n) => { const k = werkKiste({ Box3: B3 }, w, n, null, () => new Set([grund])); return Math.round((k.b - k.a) * 100) / 100; }; // prettier-ignore
    if (wk(sz, null) !== 0.44 || wk(sz, keim) !== 0.44 || wk(null, null) !== -Infinity) f.push(`werkKiste: unbenannt ${wk(sz, null)} benannt ${wk(sz, keim)} (soll 0,44) — Kiste = ganzer Grund`); // prettier-ignore
    // das benannte Werk ohne Rand (Fluss: Tal 15 097 m um eine Strecke von 3 774 m) → 3 774; der Aufzug (Decke 4,8 unter Turm 4) bleibt 4,8 — Mutante „Ringe im Werk“
    const X3 = function () { this.min = { x: Infinity, y: Infinity, z: Infinity }; this.max = { x: -Infinity, y: -Infinity, z: -Infinity }; }; // prettier-ignore
    X3.prototype = { setFromObject(o) { const k = o.k; this.min = { x: k[0], y: k[1], z: k[2] }; this.max = { x: k[3], y: k[4], z: k[5] }; return this; }, isEmpty() { return this.max.x < this.min.x; }, getSize(v) { v.x = this.max.x - this.min.x; v.y = this.max.y - this.min.y; v.z = this.max.z - this.min.z; return v; }, union(b) { for (const a of "xyz") { this.min[a] = Math.min(this.min[a], b.min[a]); this.max[a] = Math.max(this.max[a], b.max[a]); } return this; }, clone() { const b = new X3(); b.union(this); return b; } }; // prettier-ignore
    const seiteW = new Function("THREE", "window", "__azE", `var __azWerkAus, __azBoden; ${ENTWURF_WERK} __azWerkAus = window.__azWerkAus; __azBoden = window.__azBoden; return window;`)({ Box3: X3, Vector3: function () {}, BackSide: 1 }, {}, 1); // prettier-ignore
    const werkG = (...ks) => { const W = { kinder: [], updateMatrixWorld() {}, traverseVisible(fn) { fn(this); for (const c of this.kinder) fn(c); } }; for (const k of ks) W.kinder.push({ isMesh: true, k, material: {}, parent: W }); const b = seiteW.__azWerkKiste(W, W); return Math.round(b.max.x - b.min.x); }; // prettier-ignore
    const tal = werkG([-7548, -2, -3774, 7549, 2, 3774], [-1887, 0, -1052, 1887, 1, 1052], [0, 0, 0, 10, 20, 10]), aufzug = werkG([-2.4, 0, -2.4, 2.4, 0.2, 2.4], [-2, 0, -2, 2, 4.8, 2]); // prettier-ignore
    if (tal !== 3774 || aufzug !== 5) f.push(`das benannte Werk trug seine Kulisse: Tal ${tal} m (soll 3 774), Aufzug ${aufzug} m (soll 4,8)`); // prettier-ignore
    if (!kisteSpringt(0.4404, 13.75) || kisteSpringt(0.4404, 0.5) || kisteSpringt(0, 13.75)) f.push("kisteSpringt: der Sprung 0,44 → 13,75 m hielt nicht oder ein Sprung ≤ 2 hielt");
    const d =fs.mkdtempSync(path.join(require("os").tmpdir(), "anazh-entwurf-"));
    try {
        const L = mappeSeiteFern("/mappe", { seite: "<p>x</p>", datei: "C:/rufer/bild.jpg", breit: 1600, hoch: 1000 }, { autor: "platz3" }, d);
        if (!L || !/\.jpg$/.test(L.datei) || L.breit !== 1600 || L.hoch !== 1000) f.push(`die ferne Seite trug JPG und Fenster nicht: ${JSON.stringify(L)}`); // prettier-ignore
        const P = mappeSeiteFern("/mappe", { seite: "<p>x</p>", datei: "C:/rufer/m.png" }, { autor: "platz3" }, d);
        if (!P || !/\.png$/.test(P.datei) || "breit" in P) f.push(`die ferne Mappe blieb nicht PNG ohne Fenster: ${JSON.stringify(P)}`); // prettier-ignore
    } finally {
        fs.rmSync(d, { recursive: true, force: true });
    }
    // DER NERV DES WERKTISCHS: die Tür der Welt (4496) und ein Halter eines fremden Baums feuern, der eigene Halter schweigt
    const T = WERKBANK_NAMEN.STUDIO_TUEREN || { von: 4470, bis: 4489 };
    if (!/NERV WERKTISCH/.test(entwurfTuerHaelt(4496, { studio: "x", baum: "acker" }, "acker", T))) f.push("Nerv WERKTISCH feuert nicht an der Tür der Welt 4496");
    if (!/NERV WERKTISCH/.test(entwurfTuerHaelt(4471, { studio: "x", baum: "anderer" }, "acker", T))) f.push("Nerv WERKTISCH feuert nicht am Halter eines fremden Baums");
    if (entwurfTuerHaelt(4471, { studio: "x", baum: "acker" }, "acker", T) !== "" || entwurfTuerHaelt(4472, { studio: "x", baum: "gast-acker" }, "acker", T) !== "") f.push("Nerv WERKTISCH feuert ohne Bruch");
    if (!/NERV ENTWURF FERN/.test(entwurfFernHaelt({ tuer: 4496, weltDort: false, da: false, s: 5 }, T))) f.push("Nerv ENTWURF FERN feuert nicht an der Tür der Welt");
    if (!/NERV ENTWURF FERN/.test(entwurfFernHaelt({ tuer: 4471, weltDort: true, da: false, s: 5 }, T))) f.push("Nerv ENTWURF FERN feuert nicht, wenn das zweite Foto dort blieb");
    if (entwurfFernHaelt({ tuer: 4471, weltDort: true, da: true, s: 12 }, T) !== "") f.push("Nerv ENTWURF FERN feuert ohne Bruch");
    const lichtZ = "ENTWURF aufzug · IM LICHT DER WELT artifacts/entwurf/aufzug/bild-welt.png · L* in der Maske 31.4";
    if (!entwurfWeltDort(`BILD C:/b/artifacts/werkbank/entwurf-fern-aufzug.png\n${lichtZ}`)) f.push("das umgeschriebene zweite Foto gilt nicht als da");
    if (entwurfWeltDort(`BILD C:/b/artifacts/werkbank/entwurf-fern-aufzug.png\nENTWURF aufzug · IM LICHT DER WELT GERECHNET (webgpu)`)) f.push("ein gerechnetes L* gilt als zweites Foto");
    const p = entwurfMitPuffer("<html><head><title>x</title></head><body><script>1</script></body></html>");
    if (!(p.indexOf("preserveDrawingBuffer") > 0 && p.indexOf("preserveDrawingBuffer") < p.indexOf("<script>1"))) f.push("entwurfMitPuffer: der Puffer steht nicht vor dem ersten Skript der Seite");
    return f;
}
// DER PUFFER BLEIBT (A78): der Werktisch setzt das Bild nach dem Zeichnen der Seite aus ihren Leinwänden zusammen — eine WebGL-Leinwand
// ohne preserveDrawingBuffer ist nach dem Zeigen leer (Khronos WebGL 1.0 §2.2: der Puffer ist danach undefiniert), darum hält jede
// webgl/webgl2-Leinwand ihn; das erste Skript des Kopfs
const ENTWURF_PUFFER = `<script>(()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,o){return g.call(this,t,/^(webgl2?|experimental-webgl)$/.test(t)?Object.assign({},o,{preserveDrawingBuffer:true}):o)}})();</script>`; // prettier-ignore
function entwurfMitPuffer(s) {
    const h = String(s || "");
    return /<head[^>]*>/i.test(h) ? h.replace(/<head[^>]*>/i, (m) => m + ENTWURF_PUFFER) : ENTWURF_PUFFER + h;
}
// (rein, O(1)) DER NERV DER ZELLE — WERKTISCH: das Bild eines Entwurfs zeichnet ein Studio-Halter DIESES Baums (Tür in STUDIO_TUEREN, sein
// /akt trägt ein Studio und den Baum oder `gast-<baum>`) — eine andere Tür ist die Tür der Welt oder ein fremder Werktisch: der Bruch,
// den A78 schloss (ein Reiter an :4496 hielt die Meister-Welt 6,6 s; Nielsen 1993: 1 s hält den Fluss)
function entwurfTuerHaelt(tuer, akt, baum, T) {
    const ok = tuer >= T.von && tuer <= T.bis && akt && akt.studio && (akt.baum === baum || akt.baum === `gast-${baum}`);
    return ok ? "" : `NERV WERKTISCH: das Bild eines Entwurfs ginge an :${tuer} (${akt ? `Studio ${akt.studio || "—"}, Baum ${akt.baum || "?"}` : "kein Halter"}) — Soll: ein Halter von ${baum} an :${T.von}–${T.bis}, nie die Tür der Welt (sie hielt 6,6 s, Nielsen 1993: 1 s) · Täter scripts/lib/werkbank-werk-baum.cjs entwurfTuer`; // prettier-ignore
}
// DER NERV DES FERNEN ENTWURFS (werkzeug1, A78b): zeichnet das Gerät des Studios, hält es eine Studio-Tür (nie die Welt), und hat es
// ein zweites Foto gezeichnet, kam es zurück — sonst trägt der Rufer ein Foto weniger, als dort lag (Nielsen 1993: 10 s hält die Aufmerksamkeit)
// (rein) LAG DORT EIN ZWEITES FOTO: dort wurde im Licht der Welt gerechnet und eine BILD-Zeile kam — der Wächter schreibt sie auf den
// Pfad HIER um (entwurf-fern-<g>.png), sie endet also nicht mehr auf -welt.png (A78b: daran blieb das Foto 0 von 1)
function entwurfWeltDort(text) {
    return /^BILD \S+\.(png|jpe?g)$/m.test(text) && /IM LICHT DER WELT artifacts\/entwurf\/[\w-]+\/bild-welt\.png/.test(text);
}
function entwurfFernHaelt({ tuer, weltDort, da, s }, T) {
    const f = [];
    if (tuer && !(tuer >= T.von && tuer <= T.bis)) f.push(`dort zeichnete :${tuer}, Soll :${T.von}–${T.bis}, nie die Tür der Welt`);
    if (weltDort && !da) f.push("dort lag ein zweites Foto, zurück kam keins");
    if (s > 30) f.push(`${Math.round(s)} s bis zum Foto, Soll ≤ 30 s (die Frist des Zugs)`);
    return f.length ? `NERV ENTWURF FERN: ${f.join(" · ")} · Täter scripts/lib/werkbank-studio-befehl.cjs entwurfFern` : "";
}
// die Tür des Werktischs: `--port`, sonst der erste Halter dieses Baums an STUDIO_TUEREN; ohne ihn sagt die Absage, wie er aufgeht
async function entwurfTuer(port) {
    const T = WERKBANK_NAMEN.STUDIO_TUEREN, baum = path.basename(root); // prettier-ignore
    const tueren = port ? [Number(port)] : Array.from({ length: T.bis - T.von + 1 }, (_, k) => T.von + k);
    const frei = async () => { const akte = await Promise.all(tueren.map((t) => WERKBANK_NAMEN.studioAkt(t, 800))); const i = akte.findIndex((a, k) => entwurfTuerHaelt(tueren[k], a, baum, T) === ""); return { akte, i }; }; // prettier-ignore
    let { akte, i } = await frei();
    if (i >= 0) return tueren[i];
    // (platz51 A239) DER GRIFF ÖFFNET DEN WERKTISCH SELBST: ohne Halter dieses Baums ruft er `studio huelle oeffne` (gemessen 33,6 s am
    // 17.12.) und nimmt dessen Tür — bis hier hielt jedes `entwurf bild`/`entwurf integriere` mit „kein Werktisch“, und eine Hand öffnete ihn
    if (!port) {
        const t = Date.now(), o = require("child_process").spawnSync(process.execPath, [path.join(root, "scripts", "werkbank.cjs"), "studio", "huelle", "oeffne"], { cwd: root, env: process.env, encoding: "utf8", timeout: 90000 }); // prettier-ignore
        ({ akte, i } = await frei());
        if (i >= 0) return (entwurfTuer.geoeffnet = { tuer: tueren[i], s: Math.round((Date.now() - t) / 100) / 10 }), console.error(`WERKTISCH · der Griff öffnete :${tueren[i]} selbst (studio huelle oeffne, ${entwurfTuer.geoeffnet.s} s)`), tueren[i]; // prettier-ignore
        // der Grund ist die erste Zeile mit Absage oder Absturz, nie die letzte Zeile des Stapels („at processTicksAndRejections“, 17.12.)
        const zz = `${o.stderr || ""}\n${o.stdout || ""}`.split("\n").map((z) => z.trim()).filter((z) => z && !/^at /.test(z)), grund = zz.find((z) => /ABSAGE|ABSTURZ|fehler|HEILT/i.test(z)) || zz[0] || "kein Wort"; // prettier-ignore
        console.error(`WERKTISCH · \`studio huelle oeffne\` öffnete keinen (Ausgang ${o.status}: ${grund.slice(0, 400)}) — der Entwurf geht an das Gerät des Studios`); // prettier-ignore
    }
    throw new Absage(port ? entwurfTuerHaelt(Number(port), akte[0], baum, T) : `entwurf bild: kein Werktisch von ${baum} an :${T.von}–${T.bis} — erst \`node scripts/werkbank.cjs studio <name> reihe --tuer ${T.von + 1} …\`, das Bild eines Entwurfs zeichnet nie die Tür der Welt`); // prettier-ignore
}
async function entwurfBild(g, wahl = {}) {
    const form = 'entwurf bild <gegenstand> [--sicht "<js der Seite>"] [--ohne-boden] [--kamera "x,y,z>tx,ty,tz[,fov]"] [--breit 1280 --hoch 900] [--datei <bild.jpg|png>] [--adresse "typ=…&ansicht=…&cam=…" --nur-foto] [--port <tür>] — die Ordner: artifacts/entwurf/INDEX.txt'; // prettier-ignore
    if (!g || !/^[\w-]+$/.test(String(g))) throw new Absage(form);
    const ordner = path.join(root, "artifacts", "entwurf", String(g));
    const quelle = path.join(ordner, "index.html");
    if (!fs.existsSync(quelle)) throw new Absage(`entwurf bild: ${path.relative(root, quelle).replace(/\\/g, "/")} fehlt in diesem Baum — ${form}`);
    const datei = path.resolve(wahl.datei || path.join(ordner, "bild.jpg"));
    if (!/\.(jpe?g|png)$/i.test(datei)) throw new Absage(`entwurf bild --datei: ein Bild (.jpg oder .png), nicht ${datei}`);
    // EINE KAMERA (A71; Hartley & Zisserman 2004, P = K[R|t] je Bild): Foto, Maske und Bühne entstehen in DIESEM Zug im selben Fenster
    // — ohne --breit/--hoch das Fenster des Fotos, das schon dort liegt (sein Seitenverhältnis ist das des Entwurfs), sonst 1280x900
    const ES = require("./entwurf-saug.cjs");
    const vorFoto = !wahl.breit && !wahl.hoch && fs.existsSync(datei) ? ES.bildKopfMass(fs.readFileSync(datei)) : null;
    const breit = Math.round(Number(wahl.breit) || (vorFoto && vorFoto.W) || 1280), hoch = Math.round(Number(wahl.hoch) || (vorFoto && vorFoto.H) || 900); // prettier-ignore
    if (!(breit >= 320 && breit <= 3840 && hoch >= 240 && hoch <= 2160)) throw new Absage(`entwurf bild: das Fenster ${breit}x${hoch} liegt außerhalb 320x240 … 3840x2160`); // prettier-ignore
    const html0 = fs.readFileSync(quelle, "utf8");
    const art = entwurfArt(html0);
    // DIE MASKE ZEICHNET DIE BÜHNE DES PAARS, DAS FOTO BLEIBT DIE SEITE (platz51 A239 nach der Naht von platz53, A246 S9; Koordinator
    // 18.12.): eine Seite mit three zeichnet ihre Maske durch `skelett.html?g=<g>&foto=maske` — dasselbe Auge wie das Paar, die Kiste
    // ist das Werk, nie die Landschaft der Kopie (fluss 3774 m → 131 m); bild.jpg ist das Bild des Entwerfers und die Referenz, es wird
    // nie aus der Bühne gezeichnet (sonst Kreis: das Foto der Bühne verlor Bäume, Bank und Steine). Eine Seite ohne three geht als Kopie
    const durchBuehne = art !== "webgl2" && art !== "ohne";
    const buehneWeg = (foto) => `worlds/huelle/skelett.html?g=${g}&foto=${foto}`;
    if (durchBuehne && (wahl.sicht || wahl.kamera || wahl.ohneBoden || wahl.adresse)) throw new Absage(`entwurf bild ${g}: --sicht, --kamera, --ohne-boden und --adresse fielen für Seiten mit three (${art}) — die Maske zeichnet die Bühne des Paars mit dem Auge der Seite (EINSTELLUNG), ein Foto aus anderer Sicht träfe sie nicht`); // prettier-ignore
    const seite = entwurfSeite(html0, wahl.sicht, !!wahl.ohneBoden, wahl.kamera || "", false, ES.einheitDerSeite(html0), false, wahl.adresse || ""); // prettier-ignore
    // DER WERKTISCH ZEICHNET (werkzeug1, A78): Foto, Maske und zweites Foto zeichnet der Studio-Halter DIESES Baums in seinem Reiter
    // (`entwurfZeichnen`, werkbank-studio-halter.cjs) — nie die Tür der Welt (ihr `/mappe`-Reiter hielt die Meister-Welt 6,6 s)
    // DAS GERÄT DES STUDIOS ZEICHNET (A78b): ohne Werktisch hier und mit einem fernen Gerät geht der Entwurf denselben Weg wie `studio reihe`
    let absage = null;
    const tuer = await entwurfTuer(wahl.port).catch((e) => { if (wahl.port) throw e; return (absage = e), null; }); // prettier-ignore
    if (tuer === null) return WERKBANK_NAMEN.entwurfFern(null, String(g), wahl, absage);
    const t0 = Date.now();
    // DIE FRIST (A71): ein Bild, das länger als 30 s zeichnet, hält an und nennt, woran — er hält die Welt nicht fest. Sie gilt JE BILD
    // (platz5 A111): das zweite Foto nach einer Maske von 25 s bekam vom Rest der Zug-Frist 5 s und brach (mikroben, vulkan)
    // (platz5 A134: der Rahmen steht im eigenen Prozess unter der Wache des Halters — 60 s, damit eine Seite mit synchronem Bau wie
    // vulkan ihre Szene MIT Werk zeichnet; die Seite selbst hat 55 s)
    const FRIST = 60000;
    const frist = (p, was) => Promise.race([p, new Promise((_, nein) => setTimeout(() => nein(new Error(`${was}: binnen ${FRIST / 1000} s kam kein Bild von der Tür — abgebrochen, der Zug hält die Welt nicht`)), FRIST).unref())]); // prettier-ignore
    // ein Reiter-Ruf: die Seite liegt im Ordner des Entwurfs (relative Pfade der Seite gelten), ihr WebGL behält den Puffer
    // (ENTWURF_PUFFER), der Halter setzt ihr Bild zusammen und schreibt es; die Kopie fällt nach dem Bild
    const reiterBild = async (s, ziel, was) => {
        // die Bühne des Paars ist eine Adresse, keine Kopie: nichts wird geschrieben
        const ab = s.startsWith("worlds/huelle/skelett.html?");
        const h = path.join(ordner, `_az-${was === "das Foto" ? "sicht" : "maske"}.html`);
        // der Halter liest die Seite aus SEINEM Baum — unter --gast-hier ist das gast-<baum> neben diesem (werkbank-reflex-start
        // studioGastBaum): die Kopie liegt am selben relativen Weg in beiden (platz5 A102: „zeichnete die Maske nicht … nicht _az-maske.html“)
        const gast = path.join(path.dirname(root), `gast-${path.basename(root)}`, path.relative(root, h));
        const kopien = ab ? [] : [h, ...(fs.existsSync(path.dirname(gast)) ? [gast] : [])];
        for (const k of kopien) fs.writeFileSync(k, entwurfMitPuffer(s));
        try {
            const r = await frist(werkbankRuf(tuer, "/", { verb: "entwurf", weg: ab ? s : path.relative(root, h).replace(/\\/g, "/"), datei: ziel, breit, hoch }, undefined, null, WERKBANK_NAMEN.STUDIO_HIER), was).catch((e) => ({ fehler: e.message })); // prettier-ignore
            if (!r || !r.datei || !fs.existsSync(r.datei)) throw new Absage(`entwurf bild ${g}: der Werktisch :${tuer} zeichnete ${was} nicht — ${(r && r.fehler) || "keine Datei"}`); // prettier-ignore
            return r;
        } finally {
            for (const k of kopien) fs.rmSync(k, { force: true });
        }
    };
    // DAS FOTO STEHT (A78): liegt es schon und nennt der Ruf keine neue Sicht, Kamera oder kein neues Fenster, bleibt es Byte für Byte —
    // Maske und zweites Foto entstehen in SEINEM Fenster; sonst zeichnet der Werktisch es neu
    const fotoNeu = !fs.existsSync(datei) || !!(wahl.sicht || wahl.kamera || wahl.ohneBoden || wahl.breit || wahl.hoch || wahl.adresse || wahl.nurFoto); // prettier-ignore
    const fotoR = fotoNeu ? await reiterBild(seite, datei, "das Foto") : null;
    // (platz8 A159) NUR DAS FOTO: die linke Hälfte des Paars von `entwurf integriere` — Maske, Bühne und zweites Foto gehören dem Werk der Seite;
    // der Zustand des Halters (Kacheln g×g, das längste Bild in ms, die Schere) steht in derselben Zeile
    if (wahl.nurFoto) return `ENTWURF FOTO ${path.relative(root, datei).replace(/\\/g, "/")} · ${breit}x${hoch} · ${Math.round(fs.statSync(datei).size / 1024)} kB · ${((Date.now() - t0) / 1000).toFixed(1)} s${fotoR && fotoR.zustand ? ` · ${fotoR.zustand}` : ""}`; // prettier-ignore
    const kb = Math.round(fs.statSync(datei).size / 1024);
    // der Fingerabdruck des Fotos dieses Zugs: die Bühne trägt ihn, `entwurfEineKamera` vergleicht ihn mit dem Foto, das dort liegt
    const fotoB = fs.readFileSync(datei);
    const foto = { datei: path.basename(datei), ...ES.bildKopfMass(fotoB), sha1: require("crypto").createHash("sha1").update(fotoB).digest("hex") }; // prettier-ignore
    // DIE MASKE UND DIE BÜHNE derselben Seite in derselben Sicht, als PNG (verlustfrei, der Streifen trägt Bytes): neben bild.jpg liegen
    // maske.png (das Werk weiß auf schwarz) und buehne.json (die Kamera, die das Bild nahm) — ihre Leser: entwurf-saug `entwurfBuehne`
    // Den Haken trägt die Kopie jeder Art (entwurfArt): globales THREE und Modul (Import-Map, auch WebGPU) zeichnen die Maske,
    // eine Seite mit eigenen Shadern legt ihre Uniforms als Bühne ohne Maske (ENTWURF_UNIFORM); die Kopie liegt im Ordner des Entwurfs,
    // damit relative Pfade ihrer Import-Map und Skripte gelten, und fällt nach dem Bild
    // DIE BÜHNE IST EIN GEDÄCHTNIS DES FOTOS (Satz 8 der DENKWEISE, platz5 A111): ihr Schlüssel ist der sha1 des Fotos, das sie trägt —
    // steht das Foto Byte für Byte und trägt die Bühne dort denselben sha1 (mit ihrer Maske und ihrem Welt-Bild), schreibt der Griff
    // nichts neu; eine neue Sicht, Kamera oder ein neues Fenster zeichnet das Foto neu und damit die Bühne. Der Schlüssel trägt JEDE
    // Eingabe der Maske (Satz 8): die Seite (ihre Werk-Erklärung `userData.werk`) und die Regel des Werks — platz2 A138: der Aufzug
    // erklärte gRoot zum Werk, das Foto blieb Byte für Byte, die Maske blieb das Gerippe ohne Platten (Umriss 38 %)
    // — und für die Bühne des Paars ihr Gesetz der Maske (skelett.js `fotoZeichnen`): eine Bühne aus der Kopie der Seite zeichnet neu
    // das Gesetz, das Foto und Maske zeichnet, ist eine Eingabe des Gedächtnisses: der git-Blob der Bühne (worlds/huelle/skelett.js
    // fotoZeichnen) — nie ihr Quelltext im Leser (QUELLTEXT-WAND); jede Änderung der Bühne zeichnet die Maske neu
    const fotoGesetz = durchBuehne ? require("child_process").execFileSync("git", ["-C", root, "hash-object", path.join(root, "worlds", "huelle", "skelett.js")], { encoding: "utf8", windowsHide: true }).trim() : ""; // prettier-ignore
    const werkSchluessel = require("crypto").createHash("sha1").update(html0).update(ENTWURF_WERK).update(ENTWURF_MASKE).update(fotoGesetz).digest("hex").slice(0, 12); // prettier-ignore
    const bueAlt = (() => {
        const d = path.dirname(datei), b = path.join(d, "buehne.json"); // prettier-ignore
        if (fotoNeu || !fs.existsSync(b)) return null;
        let j = null;
        try { j = JSON.parse(fs.readFileSync(b, "utf8")); } catch (e) { return null; } // prettier-ignore
        if (!j || !j.foto || j.foto.sha1 !== foto.sha1 || j.werkSchluessel !== werkSchluessel) return null;
        // die Einheit der Seite ist eine Eingabe der Bühne (platz8 A134: lebenslauf „Einheit: Zentimeter“ stand als Gedächtnis in cm,
        // abstand 106,91 statt 1,07 m — die freie Kamera der Welt stand 100-fach zu weit): eine Bühne ohne die Einheit der Seite zeichnet neu
        if ((Number(j.einheit) || 1) !== ES.einheitDerSeite(html0)) return null;
        if (art !== "webgl2" && !fs.existsSync(path.join(d, "maske.png"))) return null;
        if (j.welt && j.welt.datei && !fs.existsSync(path.join(d, j.welt.datei))) return null;
        return j;
    })();
    const mRoh = path.join(root, "artifacts", "werkbank", `entwurf-${g}-maske-roh.png`);
    const zeichne = async (mSeite, zielPng = mRoh, was = "die Maske") => {
        fs.mkdirSync(path.dirname(zielPng), { recursive: true });
        const bm = await reiterBild(mSeite, zielPng, `${was} (${art})`);
        seiteWarf = [...(bm.seite || []).map((x) => `warf ${x}`), bm.zustand].filter(Boolean).join(" | ");
        return require("./abnahme-urteil.cjs").pngLesen(fs.readFileSync(bm.datei));
    };
    // was die Seite unter dem Haken warf (ENTWURF_FANG `__azFehler`): ohne Streifen ist es der Grund beim Namen (platz5 A102)
    let seiteWarf = "";
    const streifen = (px) => {
        try {
            return entwurfStreifen(px, breit);
        } catch (e) {
            if (seiteWarf && e instanceof Absage) throw new Absage(`${e.message} — die Seite: ${seiteWarf}`);
            throw e;
        }
    };
    const kopfB = bueAlt ? `ENTWURF ${g} · BÜHNE STAND (${art}): buehne.json${art === "webgl2" ? "" : " und maske.png"} tragen das Foto sha1 ${foto.sha1.slice(0, 8)} — Gedächtnis des Fotos, nichts neu geschrieben (eine neue Sicht, Kamera oder ein Fenster zeichnet neu)` : art === "ohne" ? `ENTWURF ${g} · BÜHNE FEHLT: die Seite trägt weder three noch WebGL — keine buehne.json, keine maske.png` : art === "webgl2" ? await (async () => { // prettier-ignore
    const roh = entwurfSeite(html0, wahl.sicht);
    const a = roh.search(/<script/i);
    const px = await zeichne(a < 0 ? ENTWURF_UNIFORM + roh : roh.slice(0, a) + ENTWURF_UNIFORM + roh.slice(a));
    const st = entwurfStreifen(px, breit);
    const bue = entwurfBuehneAusUniform(st.daten);
    if (!bue) throw new Absage(`entwurf bild ${g}: der Streifen trägt keine Uniforms — ${JSON.stringify(st.daten).slice(0, 200)}`);
    // eine Bühne ohne Kamera ist keine: keine buehne.json, der Kopf nennt die Lücke (galaxien rechnet ihre Kamera im Shader; eine Seite,
    // die bis zum Bild nichts zeichnete, setzte keine Uniform)
    if (!bue.kamera) return `ENTWURF ${g} · BÜHNE FEHLT (webgl2): ${bue.uniforms.length ? `Uniforms ${bue.uniforms.join(" ")} ohne Kamera` : "die Seite setzte bis zum Bild keine Uniform der Kamera"} — LÜCKE ${bue.luecken.join(" · ")}`; // prettier-ignore
    bue.foto = foto;
    bue.werkSchluessel = werkSchluessel;
    fs.writeFileSync(path.join(path.dirname(datei), "buehne.json"), JSON.stringify(bue, null, 1));
    fs.rmSync(path.join(path.dirname(datei), "maske.png"), { force: true });
    return `ENTWURF ${g} · BÜHNE aus den Uniforms (${bue.uniforms.join(" ")}) · Kamera ${bue.kamera ? `${bue.kamera.ort || "?"} Blick ${bue.kamera.blick || "?"} (${bue.kamera.von || "kein Blick"})` : "keine"} · fov ${bue.fov == null ? "?" : bue.fov + "°"}${bue.sonne ? ` · Sonne az ${bue.sonne.az}° h ${bue.sonne.hoehe}°` : ""} · LÜCKE ${bue.luecken.join(" · ")}\nENTWURF ${g} · IM LICHT DER WELT GERECHNET (webgl2: eigene Shader, kein Licht der Seite zum Abschalten) — der Bogen rechnet L* aus den Gliedern`; // prettier-ignore
    })() : await (async () => { // prettier-ignore
    const em = ES.einheitDerSeite(html0);
    // DIE ERKLÄRUNG DER SEITE (platz5 A102): nennt sie ihr Werk (`userData.werk =`), wartet der Halter auf ein Bild MIT ihm (`__azWerk`),
    // nie auf das erste Bild; ein Bild ohne das erklärte Werk zeichnet der Haken nicht weiß — eine Maske über das ganze Bild fällt
    const soll = /\.userData\.werk\s*=(?!=)/.test(html0);
    // die Maske zeichnet die Bühne des Paars (skelett `?foto=maske`): das Werk weiß auf schwarz, der Streifen im Format ENTWURF_MASKE
    const px = await zeichne(buehneWeg("maske"));
    const st = streifen(px);
    if (soll && !st.daten.werk) throw new Absage(`entwurf bild ${g}: die Seite erklärt ihr Werk (userData.werk), der Streifen trägt es nicht — das gezeichnete Bild war eine andere Seite oder lag vor der Erklärung: ${JSON.stringify(st.daten).slice(0, 160)}`); // prettier-ignore
    const bue = entwurfBuehneAusStreifen(st.daten);
    if (!bue) throw new Absage(`entwurf bild ${g}: der Streifen trägt kein Werk (keine Kiste) — die Maske blieb schwarz: ${JSON.stringify(st.daten).slice(0, 200)}`); // prettier-ignore
    // DIE BÜHNE SPRICHT METER (BIPM 2019): eine Seite in cm („Einheit: 1 = 1 cm“) legt Abstand, Ziel, Kiste und Kamera × 0,01 ab
    if (em !== 1) {
        const m = (v) => Math.round(v * em * 1e4) / 1e4;
        Object.assign(bue, { abstand: m(bue.abstand), ziel: bue.ziel.map(m), groesse: bue.groesse.map(m), mitte: bue.mitte.map(m), kamera: { ort: bue.kamera.ort.map(m), ziel: bue.kamera.ziel.map(m) }, einheit: em }); // prettier-ignore
    }
    bue.foto = foto;
    bue.werkSchluessel = werkSchluessel;
    const rgb = Buffer.alloc(px.W * px.H * 3);
    let weiss = 0, x0 = px.W, y0 = px.H, x1 = -1, y1 = -1; // prettier-ignore
    for (let y = Math.ceil(st.zeilen); y < px.H; y++)
        for (let x = 0; x < px.W; x++) {
            const i = y * px.W + x;
            if (px.u8[i * 4] <= 127) continue;
            rgb[i * 3] = rgb[i * 3 + 1] = rgb[i * 3 + 2] = 255;
            weiss++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); // prettier-ignore
        }
    const ziel = path.dirname(datei);
    const r3 = (v) => Math.round(v * 1000) / 1000;
    const umriss = x1 < 0 ? null : [r3(x0 / px.W), r3(y0 / px.H), r3((x1 + 1) / px.W), r3((y1 + 1) / px.H)];
    // A86 EINE KAMERA HEISST: DER UMRISS DECKT DAS MOTIV (PASCAL VOC, IoU > 0,5). Stand das Foto aus einem früheren Zug und deckt der
    // Umriss sein Motiv nicht, zeichnet derselbe Zug es in SEINER Sicht neu; deckt er auch das nicht, schreibt der Griff nichts
    // RAHMEN = MOTIV (entwurf-saug rahmenMotiv): deckt das Werk ≥ 95 % des Rahmens, hat die IoU keinen Grund — die Fläche ist der Beleg
    const flaeche = r3(weiss / (px.W * px.H));
    const rahmen = ES.rahmenMotiv({ maske: { flaeche } });
    let deck = rahmen ? null : ES.entwurfDeckungFoto(fotoB, rgb, px.W, px.H);
    // eine LEERE Maske deckt kein Foto, auch kein neu gezeichnetes (platz51 A239, vulkanausbruch-b 17.12.: der Neubau des Fotos hielt
    // 42 s und brach ab, die Maske blieb Fläche 0) — der Nerv nennt sofort die Seite
    if (!rahmen && deck < ES.ENTWURF_DECKUNG_MIN && !fotoNeu && weiss > 0) {
        const neu = datei.replace(/(\.\w+)$/, "-zug$1");
        await reiterBild(seite, neu, "das Foto (in der Sicht der Maske)");
        const nB = fs.readFileSync(neu), d2 = ES.entwurfDeckungFoto(nB, rgb, px.W, px.H); // prettier-ignore
        if (d2 >= ES.ENTWURF_DECKUNG_MIN) fs.renameSync(neu, datei), Object.assign(foto, ES.bildKopfMass(nB), { sha1: require("crypto").createHash("sha1").update(nB).digest("hex") }), (deck = d2); // prettier-ignore
        else fs.rmSync(neu, { force: true });
    }
    const nerv = ES.deckungHaelt(deck, g, flaeche);
    if (nerv) {
        fs.writeFileSync(path.join(ziel, "_az-maske-abgelehnt.png"), require("./fahrt.cjs").pngRgb(rgb, px.W, px.H));
        throw new Absage(`ENTWURF ${g} · ZWEI KAMERAS: ${nerv} — keine maske.png, keine buehne.json geschrieben · die Maske (_az-maske-abgelehnt.png): Fläche ${r3(weiss / (px.W * px.H))} Umriss ${JSON.stringify(umriss)} · Kamera ${JSON.stringify(bue.kamera)} fov ${bue.fov} · Streifen weg ${st.daten.weg} werk ${st.daten.werk} box ${JSON.stringify(st.daten.box)}`); // prettier-ignore
    }
    // NIE OHNE KOPIE, NIE EIN SPRUNG (platz8 A134, Koordinator 15.12.): die alte Bühne desselben Fotos liegt als `buehne.vorher.json`
    // und `maske.vorher.png` daneben; springt die Werk-Kiste um mehr als das Doppelte, schreibt der Griff nichts und nennt beide Zahlen
    const bAlt = path.join(ziel, "buehne.json"), mAlt = path.join(ziel, "maske.png"); // prettier-ignore
    const alt = fs.existsSync(bAlt) ? (() => { try { return JSON.parse(fs.readFileSync(bAlt, "utf8")); } catch { return null; } })() : null; // prettier-ignore
    const kM = (b) => (b && Array.isArray(b.groesse) ? Math.max(...b.groesse) : 0);
    const sprung = alt && alt.foto && alt.foto.sha1 === foto.sha1 ? kisteSpringt(kM(alt), kM(bue)) : "";
    if (sprung && !wahl.neuKiste) throw new Absage(`ENTWURF ${g} · DIE KISTE SPRINGT: ${sprung} — keine maske.png, keine buehne.json geschrieben · Streifen weg ${st.daten.weg} werk ${st.daten.werk} box ${JSON.stringify(st.daten.box)} · Maske ${Math.round(flaeche * 1000) / 10} % · ist das neue Werk gewollt: --neu-kiste`); // prettier-ignore
    if (alt) fs.copyFileSync(bAlt, path.join(ziel, "buehne.vorher.json"));
    if (alt && fs.existsSync(mAlt)) fs.copyFileSync(mAlt, path.join(ziel, "maske.vorher.png"));
    fs.writeFileSync(path.join(ziel, "maske.png"), require("./fahrt.cjs").pngRgb(rgb, px.W, px.H));
    bue.maske = { datei: "maske.png", W: px.W, H: px.H, flaeche, deckung: deck == null ? null : r3(deck), rahmen: !!rahmen, umriss, ganz: x1 >= 0 && x0 > 0 && y0 > st.zeilen && x1 < px.W - 1 && y1 < px.H - 1 }; // prettier-ignore
    bue.art = art;
    // DIE ECKEN DER WERK-KISTE IM RAHMEN (A71): gezählt wie `werkImRahmen` (|ndc| ≤ 0,95) an der Kamera, die das Bild nahm; `rahmen` sagt,
    // wie weit der Haken sie dafür zurückzog (Einheiten der Seite)
    const D = st.daten, [lo, hi] = D.box; // prettier-ignore
    const ecken = Array.from({ length: 8 }, (_, i) => [0, 1, 2].map((a) => ((i >> a) & 1 ? hi[a] : lo[a])));
    const wr = WERKBANK_NAMEN.werkImRahmen({ px: D.ort[0], py: D.ort[1], pz: D.ort[2], lx: D.ort[0] + D.blick[0], ly: D.ort[1] + D.blick[1], lz: D.ort[2] + D.blick[2], fov: D.fov, punkte: ecken }, D.aspect); // prettier-ignore
    bue.ecken = { drin: wr.drin, von: wr.von, max: wr.max, rahmen: Number(D.rahmen) || 0 };
    // DAS FOTO IM LICHT DER WELT (A78): dieselbe Seite, dieselbe Kamera, als PNG neben dem Foto (`<foto>-welt.png`) — nur das Führungslicht,
    // die Tonkurve Neutral (ENTWURF_WELT); WebGPU zeichnet seine Tonkurve im Knoten-Graph, dort RECHNET der Bogen das L* (entwurfLichtAnteile)
    const weltDatei = path.join(ziel, `${path.basename(datei).replace(/\.(jpe?g|png)$/i, "")}-welt.png`);
    fs.rmSync(weltDatei, { force: true });
    if (art === "global" || art === "modul") {
        const wpx = await zeichne(entwurfSeite(html0, wahl.sicht, !!wahl.ohneBoden, wahl.kamera || "", false, em, true), weltDatei, "das Foto im Licht der Welt"); // prettier-ignore
        const wa = ES.weltLichtAus(html0);
        bue.welt = { datei: path.basename(weltDatei), W: wpx.W, H: wpx.H, foto: foto.sha1, L: ES.lMittelMaske(wpx, rgb, st.zeilen), fuehrung: wa.fuehrung, aus: wa.aus, kurve: "Führungslicht der Seite + Tonkurve der Welt (Khronos PBR Neutral 2024)" }; // prettier-ignore
    }
    fs.writeFileSync(path.join(ziel, "buehne.json"), JSON.stringify(bue, null, 1));
    const kopfW = bue.welt ? `\nENTWURF ${g} · IM LICHT DER WELT ${path.relative(root, weltDatei).replace(/\\/g, "/")} · L* in der Maske ${bue.welt.L} · Führung ${bue.welt.fuehrung || "?"} · aus: ${bue.welt.aus.join(" · ") || "kein Licht der Seite"} · Führungslicht der Seite + Tonkurve der Welt` : `\nENTWURF ${g} · IM LICHT DER WELT GERECHNET (${art}: die Tonkurve liegt im Knoten-Graph, kein ShaderChunk) — der Bogen rechnet L* aus den Gliedern`; // prettier-ignore
    const kopfM = `ENTWURF ${g} · BÜHNE (${art}) az ${bue.az}° el ${bue.el}° fov ${bue.fov}° Abstand ${bue.abstand} m Ziel ${bue.ziel} (über dem Fuß, Rahmen der Schauseite ${bue.schau}°) · Kamera ${bue.kamera.ort} > ${bue.kamera.ziel} · Werk ${bue.groesse} m${bue.werk ? " (userData.werk)" : ""}, ${bue.weg} Gestalten ausgeblendet · MASKE ${Math.round(bue.maske.flaeche * 1000) / 10} % des Bilds, ${bue.maske.ganz ? "ganz im Bild" : "AM RAND ABGESCHNITTEN"}, ${rahmen ? "RAHMEN = MOTIV (das Werk deckt ≥ 95 % des Rahmens, die IoU hat keinen Grund — das Urteil tragen Farbe und Stoff)" : `deckt das Motiv im Foto zu ${Math.round(deck * 1000) / 10} % (IoU, Soll ≥ 50 %)`} · ECKEN ${bue.ecken.drin}/${bue.ecken.von} im Rahmen (|ndc| max ${bue.ecken.max}, Kamera ${bue.ecken.rahmen > 0 ? `${Math.round(bue.ecken.rahmen * 100) / 100} zurück` : "stand schon"})${kopfW}`; // prettier-ignore
    return kopfM;
    })();
    // der Zeuge des Zugs: liegen Foto, Maske und Bühne jetzt aus EINER Kamera? (ohne Bühne gibt es nichts zu vergleichen)
    const ek = fs.existsSync(path.join(path.dirname(datei), "buehne.json")) ? ES.entwurfBlaetter(path.dirname(datei), path.basename(datei)) : null; // prettier-ignore
    const kopfK = !ek ? "" : ek.eine ? `\nENTWURF ${g} · EINE KAMERA: Foto ${foto.W}x${foto.H} sha1 ${foto.sha1.slice(0, 8)} = Bühne${art === "webgl2" ? "" : " = Maske"}` : `\nENTWURF ${g} · ZWEI KAMERAS: ${ek.gruende.join(" · ")}`; // prettier-ignore
    return `${kopfB}${kopfK}\nENTWURF ${g} · BILD ${path.relative(root, datei).replace(/\\/g, "/")} · ${breit}x${hoch} · ${kb} KB · ${Date.now() - t0} ms am Werktisch :${tuer} (Foto ${fotoNeu ? "neu gezeichnet" : "stand, Byte für Byte"}) · Sicht ${wahl.sicht ? `„${String(wahl.sicht).slice(0, 80)}“` : "der Start der Seite"}${wahl.ohneBoden ? " · ohne Boden" : ""}${wahl.kamera ? ` · Kamera ${wahl.kamera}` : ""}`; // prettier-ignore
}
async function mappeLesen(wer, port = null, kopf = "") {
    if (!wer) throw new Absage("mappe <macher> — oder WERKBANK_AUTOR=<name>");
    const tuer = port || Number(klonWert("werkbank.welt")) || PORT;
    const M = require("./mappe.cjs");
    // DIE MAPPE LIEST DORT, WO DER MACHER SCHRIEB (tuer3; Fund d895457108 patina6: `lande` fand „MAPPE fehlt“ — die Schritte standen an
    // der Heim-Tür OMEN, die Landung hatte die Heim-Datei schon geschlossen und fragte :4496): die Heim-Tür, dann dieses Gerät, dann
    // jedes andere Gerät des Raums — der erste Stand unter seinem Namen; die Blätter liegen am Gerät
    const W = WL();
    const lesen = (wahl) => werkbankRuf(tuer, "/akt", undefined, undefined, null, wahl).then((o) => ((o && o.schritte) || {})[wer], () => null);
    // (A22) wo der Stand stand, ist das Heim: der Weg ohne Flag (die Heim-Tür, solange sie offen ist), sonst das Gerät, an dem er gefunden wurde
    let s = await lesen({ stand: true }), heim = s ? fernHost() : null; // prettier-ignore (A39c: die Stand-Tür, nie die Tausch-Tür)
    if (!s) s = await lesen({ hier: true });
    for (const host of Object.keys(W.GERAETE).filter((h) => W.geraetAufloesen(h))) if (!s && (s = await lesen({ host }))) heim = String(W.geraetAufloesen(host)).toLowerCase() === String(W.geraetHier()).toLowerCase() ? null : host; // prettier-ignore
    if (!s) throw new Absage(`mappe: ${wer} nannte der Tür :${tuer} keinen Schritt (\`werkbank.cjs schritte\`)`);
    // (A18) das Foto der INDEX-Zeile des I liegt im Speicher des Geräts, bevor die Mappe es neben das Nachher legt (`referenz hole`, sha256)
    const RF = require("./referenz.cjs");
    const zR = s.blaetter && s.blaetter.I && s.blaetter.I.referenz ? RF.refZeile(root, s.blaetter.I.referenz) : null;
    if (zR) await RF.hole(root, zR.name).catch((e) => console.log(`REFERENZ ${zR.name}: der Griff holt das Foto nicht — ${String((e && e.message) || e).slice(0, 160)}`)); // prettier-ignore
    const m = M.mappeSchreiben(root, wer, s, { kopf });
    const zeichne = Number(opt("--zeichne", 0));
    const b = await (heim && !zeichne ? werkbankRuf(tuer, "/mappe", { seite: m.seite(), datei: m.png }, undefined, null, { host: heim }) : werkbankRuf(zeichne || tuer, "/mappe", { html: m.html, datei: m.png })).catch((e) => ({ fehler: e.message })); // prettier-ignore
    const zeile = b && b.datei ? M.mappeZeile(m) : `${M.mappeZeile(m).replace(/^MAPPE \S+/, `MAPPE ${m.html.replace(/\\/g, "/")}`)} · das PNG fehlt (${(b && b.fehler) || "die Tür zeichnete nicht"})`; // prettier-ignore
    return { zeile, s, m, tuer };
}
function andonWorte(schritte, jetzt, geraete = []) {
    const W = WL();
    const S = require("./schritt.cjs");
    const geraet = W.geraetHier();
    const F = W.wortLesen(jetzt);
    const neu = [];
    // derselbe Anlass = dieselbe Zeit des Worts mit demselben Merkmal im Text (der Text wächst mit den Minuten, die Zeit nicht)
    // die Präsentation (werk 18): EINE je Aufgabe — gleich ist jedes Wort mit ihrem Merkmal seit dem Beginn der Aufgabe (`aufgabeUm`), die
    // Zeit des Worts ist der Eintritt ins Bauen
    // (werkzeug1, A39e) EIN ANLASS, EIN WORT IM GANZEN RAUM: gleich ist das Wort jedes Wächters, nicht nur das dieses Geräts (am 11.12.
    // meldete das zweite Gerät das Tor von platz5 12:25 um 12:37 noch einmal, die Landung c0f00d24c3 um 12:47). Band: EEMUA 191 / ISA-18.2
    // (ein Alarm ohne neue Handlung ist ein Störalarm — Soll 0 Wiederholungen)
    const schon = (um, merk, ab = null) => [...F.worte.values()].some((x) => x.von === "andon" && (ab != null ? x.um >= ab : x.um === um) && merk(x)); // prettier-ignore
    // der Leser von koordinator@<dieses Gerät> sitzt hier oder am Meister — nur hier öffnet sich der Pfad der Mappe (mappeFuerLeser)
    const leserHier = W.leserAmGeraet(F, geraet, jetzt);
    const lege = (k, merk) => {
        if (!k || schon(k.um, merk, Number.isFinite(k.aufgabeUm) ? k.aufgabeUm : null)) return;
        const nerv = S.pfadReist(k.text, leserHier || !k.an.some((a) => /^koordinator@/i.test(a)), geraet);
        if (nerv) console.log(`[wache] ${nerv}`);
        const w = W.wortNeu({ von: "andon", geraet, an: k.an, text: k.text, stoss: k.stoss }, k.um);
        if (w) neu.push({ w });
        return !!w;
    };
    const M = require("./mappe.cjs");
    for (const [autor, s] of Object.entries(schritte || {})) {
        if (!/\d$/.test(autor) || !s) continue;
        // die Präsentation trägt den Pfad der Mappe (statt des abgeschnittenen Texts): die Seite entsteht im Augenblick des Worts
        // (der Blatt-Ort kostet zwei git-Rufe: nur, wenn das Wort neu ist)
        const merk = (x) => x.text.includes(`PRÄSENTATION ${autor} → `);
        const k0 = S.praesentWort(autor, s, geraet);
        let mappe = null;
        if (k0 && !schon(k0.um, merk, Number.isFinite(k0.aufgabeUm) ? k0.aufgabeUm : null)) {
            try {
                mappe = path.join(M.mappeOrdner(root, jetzt), `${autor}-mappe.html`);
            } catch {}
        }
        if (lege(S.praesentWort(autor, s, geraet, mappe, leserHier), merk) && mappe) {
            try {
                M.mappeSchreiben(root, autor, s, { jetzt });
            } catch (e) {
                console.log(`[wache] MAPPE ${autor} fiel: ${e.message}`);
            }
        }
        // (lauf1) DAS ZWEITE TOR: die Abschlusspräsentation bei A, EINE je Aufgabe, mit dem Pfad der Mappe (sie entsteht im Augenblick des Worts)
        const merkA = (x) => x.text.startsWith(`ABSCHLUSSPRÄSENTATION ${autor} `);
        const a0 = S.abschlussWort(autor, s, geraet);
        if (a0 && !schon(a0.um, merkA, a0.aufgabeUm)) {
            let mp = null;
            try {
                mp = M.mappeSchreiben(root, autor, s, { jetzt }).html;
            } catch (e) {
                console.log(`[wache] MAPPE ${autor} fiel: ${e.message}`);
            }
            lege(S.abschlussWort(autor, s, geraet, mp, leserHier), merkA);
        }
        if (s.kachel && s.kachel.stufe === "rot") lege(S.kachelWort(autor, s, geraet), (x) => x.an.includes(autor) && /^ROT /.test(x.text)); // prettier-ignore
    }
    for (const g of geraete) for (const k of S.geraetWort(g, geraet)) lege(k, (x) => x.text.startsWith(`GERÄT ${g.name} ROT — ${k.text.split(" — ")[1].split(" ")[0]}`)); // prettier-ignore
    // (ankunft2, A15) RENTE FIEL: das Ende eines Agenten meldet sein Ergebnis dem Koordinator, der ihn startete (9 von 9 RENTE der Stunde
    // 19:13–20:13 waren dieses Doppel, auch nach `lande` und nach seinem Stopp); der freie Platz, den der Haushalt trägt, ist „GERÄT … unter
    // Deckel“ oben (die Kachel drosselt mit dem Haushalt, scripts/lib/schritt.cjs `geraetKachel`)
    W.wortAnhaengen(neu);
    return neu.length;
}
// ═══ DER BRUCH MELDET SICH SELBST (wache1; Schöpfer 9.12. ≈ 00:3x: „evt. automatisch 1x alle 30min … oder hilft das nicht und weckt dich nur
// unnötig?“ — Radeon 8.12. 23:26:40 stand „DAS BILD IST TOT … Täter-Kandidat 2: der letzte Tausch, Akt 3211 (licht6)“ nur im Log und in
// den Antworten der Akte, die Welt blieb schwarz, bis der schirm des Koordinators sie fand) ═══ Kein Takt, der den Koordinator weckt: ein
// Ereignis-Nerv in der Wache, die die Tür ohnehin im eigenen Takt liest (WERK.erneuernMs = 15 s, `/akt`). Tot ist das Bild, das der Herzschlag
// der Tür tot nennt (`bild.tot`, `tot`: steht, 0 Zeichen-Rufe, verlorenes Gerät, drei Heilungen) oder dessen Mitte schwarz ist bei
// Zeichen-Rufen (`schwarz`, `schwarzBuchen`: zwei Bilder ≥ 95 % Luma 0); ein Wort mit Stoß geht erst, wenn ZWEI Lesungen mit je neuem Beleg
// in Folge tot sind (Prometheus Alerting Rules `for:` — ein Ausschlag ist Rauschen), dann EINMAL je Täter und Fall an den Autor des Akts,
// der es zuerst sah, an den Autor des letzten Tauschs (mit dem Griff zurück) und an `koordinator@<Gerät>`; das Ende des Falls sagt
// GEHEILT ohne Stoß. Band: Prometheus Alertmanager (group_wait 30 s: vom ersten Signal bis zur Benachrichtigung ≤ 30 s); Google SRE Book
// 2016 Kap. 6 (Beyer et al., „Monitoring Distributed Systems“: der Alarm am SYMPTOM, nie ein Mensch, der periodisch schaut)
const BILD_NERV = Object.freeze({ folge: 2 });
const nervMacher = (n) => typeof n === "string" && /^[a-z][\w-]*\d$/i.test(n);
// (rein) `/akt` der Tür → die Lesung { tot, beleg, fall, grund, akt, tausch } | { ruht } | null (die Tür schwieg — keine Lesung)
function bildLesung(t, jetzt) {
    if (!t || typeof t !== "object") return null;
    if (t.heilt) return { ruht: "die Welt heilt" };
    const b = t.bild || null;
    const sw = t.schwarz && t.schwarz.tot ? t.schwarz : null;
    const herz = t.tot || (b && b.tot) || null;
    const liste = Array.isArray(t.tausch) ? t.tausch : [];
    const n = Math.max(0, ...liste.map((x) => x.nr || 0));
    const letzt = n ? { nr: n, autor: liste.find((x) => x.nr === n).autor, dateien: liste.filter((x) => x.nr === n).map((x) => x.datei) } : null; // prettier-ignore
    // (wache1) jeder Autor eines fremden Blobs, der an der Welt lebt (nicht gelandet): auch er ist Täter-Kandidat des toten Bilds (Radeon 9.12. 00:53:
    // die Tür nannte den letzten Tausch, leistung4 — licht6 tauschte davor drei Dateien, die seit 20 min fremd lebten)
    const fremd = [...new Set(liste.filter((x) => x.gebucht === false).map((x) => x.autor))].filter(nervMacher);
    if (!herz && !sw) return { tot: null, beleg: jetzt };
    if (sw) return { tot: sw.tot, art: "schwarz", beleg: sw.um, fall: sw.seit || sw.um, akt: sw.akt || null, tausch: sw.tausch || letzt, luma: sw.luma, schwarz: sw.schwarz, fremd }; // prettier-ignore
    return { tot: String(herz), art: "bild", beleg: jetzt, fall: Math.round((jetzt - 1000 * ((b && b.seitS) || 0)) / 60000) * 60000, akt: null, tausch: letzt, fremd }; // prettier-ignore
}
// (rein) der Nerv: `v` der Zustand der letzten Lesungen, `l` die neue Lesung, `o` = { tuer, geraet } → { zustand, worte: [{ an, text, stoss }] }
function bildLebt(v, l, o, B = BILD_NERV) {
    const z0 = v || { folge: 0, beleg: null, fall: null, gemeldet: [], seit: null };
    if (!l || l.ruht) return { zustand: z0, worte: [] };
    const koord = `koordinator@${o.geraet}`;
    if (!l.tot) {
        const geheilt = z0.gemeldet.length ? [{ an: z0.gemeldet, fall: WL().fallSchluessel({ klasse: "geheilt", tuer: o.tuer, seit: z0.seit }), text: `GEHEILT WELT :${o.tuer} — das Bild lebt wieder nach ${Math.round((l.beleg - z0.seit) / 1000)} s (Fall ${o.tuer}·${z0.fall}); die Wache meldete ${z0.gemeldet.join(", ")}`, stoss: false }] : []; // prettier-ignore
        return { zustand: { folge: 0, beleg: null, fall: null, gemeldet: [], seit: null }, worte: geheilt };
    }
    if (l.beleg === z0.beleg) return { zustand: z0, worte: [] }; // derselbe Beleg ist keine zweite Lesung
    const z = { ...z0, folge: Math.max(z0.folge + 1, l.folge || 0), beleg: l.beleg, fall: l.fall, art: l.art, seit: z0.seit || l.fall || l.beleg }; // prettier-ignore
    if (z.folge < B.folge) return { zustand: z, worte: [] };
    const taeter = [...new Set([l.akt && l.akt.autor, l.tausch && l.tausch.autor, ...(l.fremd || [])].filter(nervMacher))];
    const an = [...taeter, koord].filter((x) => !z0.gemeldet.includes(x));
    if (!an.length) return { zustand: z, worte: [] };
    z.gemeldet = [...z0.gemeldet, ...an];
    const sah = l.akt ? ` · zuerst gesehen am Ende von Akt ${l.akt.nr} (${l.akt.autor} · ${String(l.akt.was).slice(0, 60)})` : "";
    const zurueck = !l.tausch ? " · kein Tausch seit dem Laden der Seite" : ` · der letzte Tausch: Akt ${l.tausch.nr} (${l.tausch.autor}) ${l.tausch.dateien.join(", ")} — zurück: \`tausch ${l.tausch.dateien.join(" ")} --zurueck\` (${l.tausch.autor})`; // prettier-ignore
    const fremdZ = (l.fremd || []).filter((x) => !l.tausch || x !== l.tausch.autor).length ? ` · fremd lebend von ${l.fremd.filter((x) => !l.tausch || x !== l.tausch.autor).join(", ")}` : ""; // prettier-ignore
    const text = `ROT WELT :${o.tuer} — DAS BILD IST TOT seit ${Math.round((l.beleg - z.seit) / 1000)} s, ${z.folge} Lesungen der Wache in Folge: ${String(l.tot).slice(0, 200)}${sah}${zurueck}${fremdZ} (Fall ${o.tuer}·${z.fall}, einmal je Täter)`; // prettier-ignore
    // DER FALL (bruch1, scripts/lib/wort.cjs `fallSchluessel`): Klasse · Tür · Beginn — jede Ablösung des Wächters, die ihn noch einmal sieht, findet ihn im Protokoll
    return { zustand: z, worte: [{ an, text, stoss: true, fall: WL().fallSchluessel({ klasse: "bild", tuer: o.tuer, seit: z.seit }) }] }; // prettier-ignore
}
// der Selbsttest am Fall der Radeon 8.12. 23:26:40 (Akt 3214 sah es, Akt 3211 licht6 tauschte): eine Lesung schweigt, die zweite mit neuem
// Beleg feuert genau EIN Wort an licht6 und den Koordinator, dieselbe Lesung noch einmal nichts, die nächste nichts (einmal je Täter),
// die lebende Welt sagt GEHEILT; reines Rauschen (lebt · ein schwarzes Bild · lebt) und eine heilende Welt feuern nie
function bildNervSelbsttest(mutante = null) {
    const f = [];
    const o = { tuer: 4496, geraet: "MiguellD" };
    const B = mutante === "eine" ? { folge: 1 } : BILD_NERV;
    const tausch = [{ nr: 3211, autor: "licht6", datei: "welt-licht.js" }, { nr: 3211, autor: "licht6", datei: "stamm/dirigent-kern.js" }];
    const akt = (um, tot) => ({ bild: { bilder: 9, rufe: 1880229, seitS: 0, tot: null }, tausch, schwarz: { tot: tot ? "das Bild ist schwarz bei 1880229 Zeichen-Rufen (Luma 0 auf 99 % der Mitte, 2 Bilder in Folge)" : null, luma: tot ? 0 : 41, schwarz: tot ? 99 : 3, um, akt: { nr: 3214, autor: "licht6", was: "bild" }, seit: tot ? 1000 : null } }); // prettier-ignore
    const lauf = (reihe) => {
        let z = null;
        return reihe.map((t, i) => {
            const r = bildLebt(z, bildLesung(t, 1000 + i * 15000), o, B);
            z = r.zustand;
            return r.worte;
        });
    };
    const echt = lauf([akt(1000, true), akt(11000, true), akt(11000, true), akt(21000, true), akt(31000, false)]);
    const n = echt.map((w) => w.length).join(" ");
    if (n !== "0 1 0 0 1") f.push(`der Fall 3211: Worte je Lesung ${n}, Soll 0 1 0 0 1`);
    const rot = echt[1][0];
    if (rot && (!rot.stoss || rot.an.join(",") !== "licht6,koordinator@MiguellD" || !/tausch welt-licht\.js stamm\/dirigent-kern\.js --zurueck/.test(rot.text) || !/Akt 3214/.test(rot.text))) f.push(`das Wort trägt Täter, Griff und Akt nicht: ${JSON.stringify(rot)}`); // prettier-ignore
    if (echt[4][0] && (echt[4][0].stoss || !/^GEHEILT/.test(echt[4][0].text))) f.push(`das Ende des Falls: ${JSON.stringify(echt[4][0])}`);
    const rauschen = lauf([akt(1000, false), akt(11000, true), akt(21000, false), { heilt: { grund: "x", seitS: 3 } }, { heilt: { grund: "x", seitS: 18 } }, null, null]); // prettier-ignore
    if (rauschen.some((w) => w.length)) f.push(`Rauschen feuerte: ${JSON.stringify(rauschen.flat())}`);
    const herz = lauf([{ tot: null, bild: { tot: "kein neues Bild seit 21 s bei bereiter Welt", seitS: 21 }, tausch }, { bild: { tot: "kein neues Bild seit 36 s bei bereiter Welt", seitS: 36 }, tausch }]); // prettier-ignore
    if (herz.map((w) => w.length).join(" ") !== "0 1") f.push(`der stehende Herzschlag: ${herz.map((w) => w.length).join(" ")}, Soll 0 1`);
    return f;
}
// DIE ÜBRIGEN NERVEN DER WACHE (wache1), derselbe Takt, dasselbe `/akt`, je EINE reine Funktion (v, t, o) → { zustand, worte }; `o` = { tuer,
// geraet, jetzt, lebend: Set der lebenden Macher, halter(buch) → [Macher] }. Jedes Wort einmal je Täter und Fall (`Fall …` im Text, die Wache
// prüft das Protokoll vor dem Anhängen).
// DER BODEN (`erdbauLebt`; Schöpfer 9.12. 00:3x: „ein macher hat bei der omen evt. ausversehen abgebaut, ein loch in der aktuellen position
// gemacht“ — die Grube am OMEN-Markt, Urheber unbekannt): jeder Akt eines Machers, der die Geschichte des Bodens änderte (`/akt` → `erdbau`,
// die Tür bucht die Edits je Akt), wird ein Wort an ihn und an den Koordinator, mit Ort, Menge und dem Griff zurück; ein Akt, der kein
// `erdbau` ist, stößt (das Versehen), der gewollte Erdbau spricht ohne Stoß. Der Spieler des Schöpfers gräbt nie in einem Akt.
const NERV_WACHE = Object.freeze({ verwaistMs: 10 * 60e3, frischMs: 60e3, scheibeFolge: 2 });
function erdbauLebt(v, t, o) {
    const liste = t && Array.isArray(t.erdbau) ? t.erdbau : null;
    if (!liste) return { zustand: v, worte: [] };
    const bis = v ? v.bis : 0;
    const neu = liste.filter((e) => e && e.nr > bis && (v || o.jetzt - e.um < NERV_WACHE.frischMs) && nervMacher(e.autor)).reverse();
    const zustand = { bis: Math.max(bis, ...liste.map((e) => (e && e.nr) || 0)) };
    const worte = neu.map((e) => {
        const n = Math.abs(e.nach - e.vor);
        const k = (e.neu || [])[0] || null;
        const arten = [...new Set((e.neu || []).map((x) => ({ carve: "graben", fill: "füllen", ebne: "ebnen" })[x.mode] || x.mode))].join(", ");
        // der Rückweg ist die Rücknahme des Ereignisses (vorlauf2), nie ein Gegen-Ereignis (Aufschütten ist ein drittes und lässt eine
        // Schüttung über dem Gesetz); ohne Kennung (eine Seite vor vorlauf2) nennt `erdbau zeige` sie am Ort
        const L = e.neu || [];
        const zurueck = k ? ` — zurück: ${L.every((x) => x.kennung) ? L.map((x) => `\`erdbau zurueck ${x.kennung}\``).join(" · ") : `\`erdbau zeige ${k.x} ${k.z}\` nennt die Kennungen, dann \`erdbau zurueck <kennung>\``} (das Ereignis fällt aus der Geschichte)` : ""; // prettier-ignore
        const ohne = L.filter((x) => x.kennung && !x.autor).length;
        const gewollt = /^erdbau\b/.test(e.was);
        return { an: [e.autor, `koordinator@${o.geraet}`], fall: WL().fallSchluessel({ klasse: "erdbau", tuer: o.tuer, taeter: [e.autor], blobs: [String(e.nr)] }), stoss: !gewollt, text: `${gewollt ? "ERDBAU" : "ROT ERDBAU"} WELT :${o.tuer} — Akt ${e.nr} (${e.autor} · ${e.was}) änderte den Boden bleibend: ${n} Edit${n === 1 ? "" : "s"} (${arten || "?"})${k ? ` bei ${k.x} ${k.z}, r ${k.r}` : ""}${gewollt ? "" : " — kein Erdbau-Akt, ein Versehen?"}${ohne ? ` — ${ohne} ohne Autor` : ""}${zurueck} (Fall Erdbau ${o.tuer}·${e.nr})` }; // prettier-ignore
    });
    return { zustand, worte };
}
// (werkzeug1, A78 → A78b) `entwurf bild --alle`: EIN Ruf legt Maske, Bühne und zweites Foto jedes Entwurfs — am Werktisch dieses Baums,
// ohne ihn am Gerät des Studios (ein Zug für alle Ordner); je Ordner eine Zeile, ein zweites Foto zählt nur, wenn es in DIESEM Ruf entstand
async function entwurfAlle(wahl = {}) {
    let absage = null;
    const tuer = await entwurfTuer(wahl.port).catch((e) => { if (wahl.port) throw e; return (absage = e), null; }); // prettier-ignore
    if (tuer === null) return WERKBANK_NAMEN.entwurfFern(null, null, wahl, absage);
    const ord = path.join(root, "artifacts", "entwurf");
    const namen = fs.readdirSync(ord).filter((n) => fs.existsSync(path.join(ord, n, "index.html")));
    const z = [];
    for (const g of namen) {
        const t0 = Date.now();
        const k = await entwurfBild(g, { ...wahl, port: tuer, datei: "" }).then((s) => ({ s }), (e) => ({ fehler: String(e.message || e).split("\n")[0] })); // prettier-ignore
        const w = path.join(ord, g, "bild-welt.png");
        const welt = fs.existsSync(w);
        // je Entwurf EIN Wort (A111): BILD = das Foto liegt und der Zug warf nicht · die Bühne STAND (Gedächtnis), NEU, FEHLT oder FEHLER
        const bild = !k.fehler && fs.existsSync(path.join(ord, g, "bild.jpg"));
        const buehne = k.fehler ? "FEHLER" : /BÜHNE STAND/.test(k.s) ? "STAND " : /BÜHNE FEHLT/.test(k.s) ? "FEHLT " : "NEU   ";
        const grund = k.fehler ? k.fehler.slice(0, 160) : buehne === "FEHLT " ? ((k.s.match(/BÜHNE FEHLT[^—\n]*/) || [""])[0]).slice(0, 120) : ""; // prettier-ignore
        z.push({ bild, buehne, welt, zeile: `${g.padEnd(22)} ${bild ? "BILD" : "ohne"} · Bühne ${buehne} · ${welt ? "zweites Foto" : "ohne zweites"} ${String(Date.now() - t0).padStart(6)} ms${grund ? " · " + grund : ""}` }); // prettier-ignore
    }
    return `ENTWURF BILD --alle · Bild ${z.filter((x) => x.bild).length} von ${z.length} · Bühne stand ${z.filter((x) => x.buehne === "STAND ").length}, neu ${z.filter((x) => x.buehne === "NEU   ").length} · zweites Foto ${z.filter((x) => x.welt).length} · am Werktisch :${tuer}, nie an der Tür der Welt\n${z.map((x) => x.zeile).join("\n")}`; // prettier-ignore
}

Object.assign(WERKBANK_NAMEN, { werkKiste, werkBaum, werkBaumStand, werkSpuer, werkOffenSelbsttest, werkBaumEnde, werkArbeiterEnde, mappeGriff, mappeSeiteFern, entwurfSeite, entwurfArt, entwurfModulHaken, entwurfBuehneAusUniform, entwurfSelbsttest, entwurfBild, entwurfTuer, entwurfAlle, entwurfFernHaelt, entwurfWeltDort, mappeLesen, andonWorte, BILD_NERV, nervMacher, bildLesung, bildLebt, bildNervSelbsttest, NERV_WACHE, erdbauLebt }); // prettier-ignore
module.exports = { binden: () => { ({ Absage, PORT, WERK, WERK_EIGEN_TAT, WL, buchVon, fernHost, fs, klonWert, opt, path, root, werkBlob, werkLinieAusFetch, werkRegung, werkbankRuf } = WERKBANK_NAMEN); } }; // prettier-ignore
