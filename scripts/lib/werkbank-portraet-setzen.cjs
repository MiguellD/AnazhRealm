"use strict";
// werkbank-portraet-setzen.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): portraetSetzen · nervBefehl · portraet · schauDruck · SCHAU_DING · SCHAU_NAH_M
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
let { Absage, GL, LEBEWESEN, PORT, WERKBANK, bildLast, fs, gitKennung, gitRuf, hat, jsonLesen, lebewesenPose, nebenRuf, nervBefehlszeile, nervDateien, nervEigen, nervGlied, nervWo, nervZeilen, opt, path, pngDatei, root, rufe, sleep, zeitAblage } = WERKBANK_NAMEN; // prettier-ignore

async function nervBefehl(wort) {
    const dir = path.join(root, "artifacts", "glieder-lauf");
    const schloss = path.join(dir, "nerv.lauf");
    fs.mkdirSync(dir, { recursive: true });
    const uhr = () => new Date().toTimeString().slice(0, 8);
    const offenVon = () => {
        try {
            const o = jsonLesen("artifacts/glieder-lauf/nerv-letzt.json");
            return (o.offen || []).map(nervGlied).join(", ") || "nichts";
        } catch (e) {
            return "kein Urteil";
        }
    };
    // EIN Nerv je Baum, und der JÜNGSTE gilt (Koordinator 4.12. 20:33: ein Nerv lief 30 min mit dem Code von vor dem Fenster-Schnitt,
    // ein zweiter stand 6 min): ein neuer Impuls löst den laufenden ab — dessen Baum endet, was er nicht las, steht im Log und feuert
    // im neuen Läufer vorn (`offen` in nerv-letzt.json)
    // (fluss 31, OMEN 03:18) das Schloss trägt PID UND Startzeit — eine nackte Zahl (das alte Schloss) endet nie; abgelöst wird nur,
    // wer mit dieser Startzeit lebt und die Befehlszeile dieses Nervs trägt (scripts/lib/baum-ende.cjs)
    let halter = null;
    try {
        const h = JSON.parse(fs.readFileSync(schloss, "utf8"));
        halter = h && Number.isInteger(h.pid) && Number.isFinite(h.seit) ? h : null;
    } catch (e) {}
    if (halter && halter.pid !== process.pid) {
        const zeile = nervBefehlszeile(halter.pid).toLowerCase().split("\\").join("/");
        if (zeile.includes(WERKBANK.toLowerCase().split("\\").join("/")) && / nerv\b/.test(zeile) && require("./baum-ende.cjs").baumEnde(halter).wurzel)
            console.log(`${uhr()} nerv ${process.pid}: löst Nerv ${halter.pid} ab — er las nicht mehr: ${offenVon()}`);
    }
    fs.writeFileSync(schloss, JSON.stringify(require("./baum-ende.cjs").selbst()));
    const meinSchloss = () => {
        try {
            return JSON.parse(fs.readFileSync(schloss, "utf8")).pid === process.pid;
        } catch (e) {
            return false;
        }
    };
    // DIE LEBENSGRENZE (der Impuls; ein Ruf mit Wort von Hand, `ganz` oder eine Liste, ist kein Reflex): der Läufer endet selbst an
    // seiner Grenze (glieder-lauf NERV_GRENZE_MS); hängt er darüber, endet dieser Nerv samt Läufer und nennt, was nicht gelesen wurde
    let kind = null;
    const grenzeMs = GL().NERV_GRENZE_MS + 7000;
    const grenze = wort
        ? null
        : setTimeout(async () => {
              if (kind) GL().baumEnde(kind);
              console.log(`${uhr()} nerv ${process.pid}: endet an seiner Lebensgrenze ${grenzeMs / 1000} s — nicht mehr gelesen: ${offenVon()}`);
              // was nicht mehr gelesen wurde, steht als Wunde (fluss 23): im Urteil (`grenze`, der Wunden-Kopf liest es) und in der Welt
              try {
                  const v = jsonLesen("artifacts/glieder-lauf/nerv-letzt.json");
                  if (!v.grenze || !v.grenze.length) Object.assign(v, { grenze: v.offen || [], ende: `Lebensgrenze des Nervs ${grenzeMs / 1000} s`, laeuft: 0 }); // prettier-ignore
                  fs.writeFileSync(letzt, JSON.stringify(v, null, 1));
                  u = v;
                  await Promise.race([sprich(true), sleep(3000)]);
              } catch (e) {
                  console.log(`${uhr()} nerv ${process.pid}: die Wunde der Grenze steht nicht — ${(e && e.message) || e}`);
              }
              if (meinSchloss()) fs.rmSync(schloss, { force: true });
              process.exit(2);
          }, grenzeMs);
    const letzt = path.join(dir, "nerv-letzt.json");
    let u;
    // der Schmerz in der offenen Welt, je Glied SOFORT (das Urteil des Läufers wächst in nerv-letzt.json): eine neue rote Zeile
    // geht einmal ins Bruch-Buch, der Streifen nennt das erste rote Glied und wie viele noch feuern; steht keine Werkbank am
    // Port, bleibt das Urteil in der Konsole und in nerv-letzt.json
    const gesagt = new Set();
    // WESSEN NERV (Koordinator 4.12.: „NERV ROT diag-start-rezept“ stand über der Meister-Welt ohne Namen und ohne Zeile — der Nerv
    // feuert im Baum des Rufers von `tausch`/`probe`/`reload`, samt seinem WIP, und malte den EINEN Streifen der Welt; das Grün
    // eines anderen Baums nahm ihn ab): jede Zeile und der Streifen tragen Autor und Baum (Kopf, +WIP), jeder Autor hat SEINEN
    // Streifen (`nerv-banner-<autor>`) — nur sein Grün nimmt ihn ab; die Folge spiegelt jeden Streifen ins Log (`streifenWechsel`)
    const wo = nervWo(process.env.WERKBANK_AUTOR, gitKennung("HEAD").slice(0, 8), !!gitRuf("status", "--porcelain", "--untracked-files=no").stdout.trim()); // prettier-ignore
    // was der Autor berührte: sein Baum seit der Linie und sein WIP; je fremder Datei ihr Besitzer (das Wort vor dem Doppelpunkt im
    // Betreff ihres letzten Kopfs)
    // gerufen von der Folge (`<bücher> --folge`): die Bücher des gelandeten Kopfs sind das Eigene — ihr Rot steht als Streifen über
    // der Welt, und die Folge spiegelt ihn ins Log (`streifenWechsel`) beim Namen von Kopf und Glied
    const eigen = hat("folge") ? wort.split(",").filter(Boolean) : [...gitRuf("diff", "--name-only", "origin/welt...HEAD").stdout.split("\n"), ...gitRuf("diff", "--name-only", "HEAD").stdout.split("\n")].filter(Boolean); // prettier-ignore
    const besitzer = (z) => [...new Set(nervDateien(z).map((d) => { const f = gitRuf("ls-files", "--", `*${d}.js`, `*${d}.cjs`, `*${d}.json`).stdout.split("\n")[0]; const b = f && gitRuf("log", "-1", "--no-merges", "--format=%s", "--", f).stdout; return (/^([\w-]+):/.exec(b || "") || [])[1]; }).filter(Boolean))].join("/") || "ohne Datei"; // prettier-ignore
    const sprich = async (ende) => {
        const roh = nervZeilen(u);
        const zeilen = roh.map((z) => (nervEigen(z, eigen) ? `${z} [${wo.text}]` : `${z} [Besitzer ${besitzer(z)} · gerufen von ${wo.text}]`));
        const seine = zeilen.filter((z, i) => nervEigen(roh[i], eigen));
        const neu = zeilen.filter((z) => !gesagt.has(z));
        if (!neu.length && !ende) return;
        for (const z of neu) gesagt.add(z), console.log(z);
        const rest = u.laeuft ? ` · noch ${u.laeuft} Glieder feuern` : "";
        // der Streifen trägt nur die Zeilen an Büchern des Autors; jede andere steht im Bruch-Buch (die Folge liest es) beim Besitzer
        const streifen = seine.length ? `NERV ROT · ${wo.text} (${seine.length} ${seine.length === 1 ? "Glied" : "Glieder"}${rest}) · ${seine[0].slice(5, 215)}` : null;
        // DAS UNGEURTEILTE IST KEIN BRUCH DER WELT (Hülle 17; 4851 7.12.: „NERV an der Lebensgrenze … ungeurteilt“ aus dem Rücktausch
        // 986 von huelle stand im Bruch-Buch, Netz' Probe 988 las es als neues Rot und fiel mit Exit 1): was der Nerv nicht urteilte,
        // steht im Log als WARN und im Urteil (`grenze`), nie im Bruch-Buch, das die Akte anderer als Schmerz der Welt lesen
        const ungeurteilt = (z) => /^NERV an der .* ungeurteilt \(/.test(z);
        const bruch = neu.filter((z) => !ungeurteilt(z)), hinweis = neu.filter(ungeurteilt); // prettier-ignore
        await nebenRuf(`for (const z of ${JSON.stringify(hinweis)}) r.log(z, "WARN"); for (const z of ${JSON.stringify(bruch)}) r._bruchMelden(z); r._kernBanner(${JSON.stringify(wo.id)}, ${JSON.stringify(streifen)}); return true;`).catch((e) => console.log(`nerv: keine offene Welt an Port ${PORT} (${String(e.message).slice(0, 80)}) — der Schmerz steht nur hier`));
    };
    try {
        const t0 = Date.now();
        kind = require("./baum-ende.cjs").stempel(require("child_process").spawn(process.execPath, ["scripts/glieder-lauf.cjs", "nerv:glieder", "--nerv", ...(wort ? [wort] : [])], { cwd: root, stdio: "inherit", windowsHide: true }), Date.now()); // prettier-ignore
        const aus = new Promise((ok) => kind.on("exit", ok));
        for (let fertig = false; !fertig; ) {
            fertig = await Promise.race([aus.then(() => true), sleep(1000).then(() => false)]);
            // erst das Urteil DIESES Laufs (der Läufer schreibt es beim Start neu), nie die Zeilen des vorigen
            if (!fs.existsSync(letzt) || fs.statSync(letzt).mtimeMs < t0) continue;
            u = jsonLesen("artifacts/glieder-lauf/nerv-letzt.json");
            await sprich(fertig);
        }
        if (!u) throw new Error("nerv: der Glieder-Läufer schrieb kein Urteil (artifacts/glieder-lauf/nerv-letzt.json)");
        // der Läufer endete mitten im Feuer: kein grüner Nerv, sondern ein Bruch des Nervs selbst — er steht im Streifen
        if (u.laeuft) {
            const text = `NERV ${wo.text}: der Glieder-Läufer endete mit ${u.laeuft} ausstehenden Gliedern (Ausgang ${kind.exitCode})`;
            await nebenRuf(`r._bruchMelden(${JSON.stringify(text)}); r._kernBanner(${JSON.stringify(wo.id)}, ${JSON.stringify(text)}); return true;`).catch(() => {});
            throw new Error(text);
        }
    } finally {
        if (grenze) clearTimeout(grenze);
        if (meinSchloss()) fs.rmSync(schloss, { force: true });
    }
    if (u.rot.length) process.exit(1);
}
// DAS PORTRÄT (`bild --portraet [bewohner|spieler] [--profil] [--nah m] [--wer <Vorname>]`, werk 5 5.12.): das Gesicht eines Menschen DER
// WELT von vorn (oder im Profil) auf Augenhöhe aus `--nah` m (0,9), im Licht der Welt, mit dem Leib, den die Welt reicht, weil die
// Kamera nah ist. Dreimal scheiterte es an `bild` mit der Pose vor dem Kopf (tag 20, tag 21, der Koordinator: Kamera 0,9 m vor dem
// Spieler → der Markt von oben, „Sicht 0.0 % · Blickziel im Bild frei 8.04 m“): die Blick-Wahl (ausgabe-aufnahme `blickWahl`, 42 Posen)
// verwarf die genannte Pose und stieg je Runde vier Meter, und ein Bewohner trug am Auge des Spielers (9 m) keinen Leib — die Nah-Wahl
// misst vom Auge der Stufen (`_lodAuge`, die gesetzte Kamera), aber nur im Takt (`_tickBewohner`), den der Schuss ohne Wahl nie gibt.
// Darum am Rufer (die Pipeline fließt, die Tür bleibt): (1) ein Akt setzt die Kamera vor den Kopf, lässt die Welt takten, bis die
// Nah-Wahl ihm den Leib gab, und hält die Bewohner (`__halten`, derselbe Halter wie der Schuss); (2) der Schuss an der Pose ohne Wahl;
// (3) der Halt fällt. Band (Porträt-Fotografie, 85 mm: Kopf und Schultern aus 1,2–1,5 m ≈ 16° Blickfeld): aus 0,9 m trägt Kopf und
// Schultern (≈ 0,5 m) ein Blickfeld von 2·atan(0,25/0,9) ≈ 31° — `--fov` 30 ist der Standard des Porträts.
// DAS TIER (`--portraet tier [--wer <Art|Gattung|Name>]`, werk 7 5.12.): dasselbe Porträt am nächsten Tier mit Leib (der EINE Finder `LEBEWESEN`: Leib, Satz, Feld, Gespann),
// das Auge auf Augenhöhe vor dem Kopf (`headGroup` + ¼ der Spanne Richtung Schnauze), vorn = Hals → Kopf (der Kopf wendet sich, der
// Leib nicht), Profil = seine linke Seite. Der Abstand ∝ dem Tier statt fest: die Kopf-Schulter-Spanne K (`headGroup` ↔ `legFL`, der
// Fuchs 0,22 m, der Bär 0,51 m) füllt wie am Menschen (Kopf-Gelenk ↔ Schulter ≈ 0,2 m in 0,5 m Bild) 1/2,5 der Bildhöhe:
// nah = 1,25·K / tan(fov/2). Band (Tier-Porträt, Kopf und Schultern formatfüllend, TechRadar/REI: 200–400 mm aus 5–10 m auf 24 mm
// Sensorhöhe ⇒ Bildhöhe 0,3–1,2 m): Fuchs 0,55 m, Bär 1,3 m. Der Halt `tiere` (x/z, derselbe Halter wie der Schuss) steht ab der
// Wahl; die Stufe wählt das Auge der gesetzten Kamera (`_leiberAmAuge`) ohne Takt.
async function portraetSetzen(r, T, o, finde) {
    const st = r.state,
        pm = st.playerMesh;
    const kopfVon = (g) => {
        let h = null;
        g.updateMatrixWorld(true);
        g.traverse((x) => !h && x.name === "head" && (h = x));
        return h;
    };
    let g = pm,
        b = null,
        tier = null,
        name = null,
        wer = "spieler";
    const knochen = (n) => {
        let h = null;
        g.traverse((x) => !h && x.name === n && (h = x));
        return h && h.getWorldPosition(new T.Vector3());
    };
    const hielt = !!window.__gehalten?.has(o.art === "tier" ? "tiere" : "bewohner");
    // DER EINE FINDER (`finde` = scripts/lib/lebewesen.cjs `LEBEWESEN`, werk 31): das Porträt nimmt aus ihm, was einen Leib mit Gerüst
    // trägt — ein Tier, das nur als Zahl im Bestand lebt, nennt seinen Ort (die Schau geht hin, `schau … --ziel "tier <art>"`)
    if (o.art === "tier") {
        const L = finde(r, { art: "tier", wer: o.wer }, pm.position);
        const best = L.find((k) => k.ding && k.ding.userData && k.ding.isObject3D);
        if (!best) {
            const z = L.find((k) => k.weg === "bestand" || k.weg === "gau");
            throw new Error(`--portraet tier: ${o.wer ? `kein Tier „${o.wer}“ (deutsch, Kern, Seele oder Name)` : "kein Tier"} trägt einen Leib (${(st.creatures || []).length} Wesen)${z ? ` — ${z.name} lebt als Zahl ${z.abstandM} m fern bei ${Math.round(z.x)} ${Math.round(z.z)}: \`schau ${Math.round(z.x)} ${Math.round(z.z)} --ziel "tier ${o.wer || z.namen[0]}"\`` : ""}`); // prettier-ignore
        }
        [tier, g] = [best.ding, best.ding];
        const u = tier.userData;
        wer = `${u.name || "?"} (${best.namen[2] || u.soul || u.gattung}, ${best.weg}, ${best.abstandM} m vom Spieler)`;
        name = u.name || o.wer;
        __halten(["tiere"]);
    }
    if (o.art === "bewohner") {
        // ohne Namen der stehende Erwachsene: der Sitzende an der Tafel wendet den Kopf dem Gegenüber zu (Koordinator 5.12.: sein Profil
        // zeigte Ohr und Hinterkopf, der Fehlertext versprach „steht still“)
        const L = finde(r, { art: "leib", wer: o.wer }, pm.position);
        const best = L.find(({ ding: x }) => x.leib && !x.drinnen && !x.amSteuer && (o.wer || !(x.weg || x.rolle === "kind" || r._bewohnerSitzen(x)))); // prettier-ignore
        if (!best) throw new Error(`--portraet bewohner: ${o.wer ? `„${o.wer}“ steht nicht draußen mit Leib` : "kein Erwachsener steht draußen still"} in einer lebenden Siedlung um den Spieler${L[0] ? ` — der nächste: ${L[0].name} (${L[0].weg}${L[0].drinnen ? ", drinnen" : ""}) ${L[0].abstandM} m fern` : ""}`); // prettier-ignore
        const x = best.ding;
        [b, g, wer] = [x, x.leib, `${x.vorname} (${x.rolle}, ${best.name}, ${best.abstandM} m vom Spieler)`];
        name = x.vorname;
    }
    // DAS GESICHT VORN (waagrecht): beim Tier Hals → Kopf, beim Menschen +z des Kopf-Gelenks; dazu vorn des Leibs (+z der Gruppe). Die
    // Seite liest es nach dem Schuss noch einmal (`__portraetVorn`): der Winkel Blickachse ↔ Gesicht ist das Gesetz des Bilds
    const vorn = () => {
        g.updateMatrixWorld(true);
        const [H, N] = tier ? ["headGroup", "neckRoot"].map(knochen) : [null, null];
        const h = tier ? null : kopfVon(g);
        const k = H && N ? H.clone().sub(N) : new T.Vector3(0, 0, 1).applyQuaternion((h || g).getWorldQuaternion(new T.Quaternion()));
        const l = new T.Vector3(0, 0, 1).applyQuaternion(g.getWorldQuaternion(new T.Quaternion()));
        return { kopf: [k.x, k.z], leib: [l.x, l.z] };
    };
    window.__portraetVorn = vorn;
    const pose = () => {
        if (tier) {
            tier.updateMatrixWorld(true);
            const [H, N, S] = ["headGroup", "neckRoot", "legFL"].map(knochen);
            if (!H || !N || !S) throw new Error(`--portraet tier: ${wer} trägt kein Gerüst (headGroup ${!!H}, neckRoot ${!!N}, legFL ${!!S})`); // prettier-ignore
            const K = H.distanceTo(S);
            const fw = H.clone().sub(N).setY(0);
            if (fw.lengthSq() < 1e-6) fw.set(0, 0, 1).applyQuaternion(tier.quaternion).setY(0);
            fw.normalize();
            const c = H.clone().addScaledVector(fw, 0.25 * K);
            const nah = o.nahM ?? (1.25 * K) / Math.tan(((o.fov || 30) * Math.PI) / 360);
            const e = c.clone().addScaledVector(o.profil ? new T.Vector3(fw.z, 0, -fw.x) : fw, nah);
            // der Grund am Auge: steigt der Hang zur Kamera, steht sie 15 cm über ihm statt in ihm
            const grund = r._koerperBodenUnter(e.x, e.y + 2, e.z);
            if (Number.isFinite(grund) && e.y < grund + 0.15) e.y = grund + 0.15;
            return { p: [...e.toArray(), ...c.toArray()].map((v) => +v.toFixed(3)), K: +K.toFixed(3), nah: +nah.toFixed(2) };
        }
        const h = kopfVon(g);
        // die Augenhöhe: 8 cm über dem Kopf-Gelenk (wie `--gesicht`); die Richtung: das Gesicht — vorn (+z des KOPFS: der Leib wendet
        // den Kopf dem Geschehen zu, bis kopfMaxRad über dem Rumpf) oder seine Seite (+x)
        const c = h ? h.getWorldPosition(new T.Vector3()).add(new T.Vector3(0, 0.08, 0)) : g.position.clone().add(new T.Vector3(0, 1.6 * (g.scale.y || 1), 0)); // prettier-ignore
        const fw = new T.Vector3(o.profil ? 1 : 0, 0, o.profil ? 0 : 1).applyQuaternion((h || g).getWorldQuaternion(new T.Quaternion()));
        fw.y = 0;
        const e = c.clone().addScaledVector(fw.normalize(), o.nahM);
        return { p: [...e.toArray(), ...c.toArray()].map((v) => +v.toFixed(3)), kopf: !!h };
    };
    if (!b && !tier) return { pose: pose().p, wer, name, hielt };
    // DER LEIB AM AUGE: die Kamera (die freie Sicht des Spiels) steht vor dem Kopf, die Welt taktet, die Nah-Wahl gibt ihm den Leib
    const modus = st.cameraMode;
    if (modus !== "frei") r.setCameraMode("frei");
    const setz = () => {
        const q = pose().p;
        st.camera.position.set(q[0], q[1], q[2]);
        st.camera.lookAt(q[3], q[4], q[5] + 1e-4);
        st.camera.updateMatrixWorld(true);
    };
    const t0 = performance.now();
    try {
        setz();
        __loop(true);
        const traegt = () => (tier ? (r._leiberAmAuge(), r._leibGezeichnet(g) && g.visible) : b.nah && g.visible && g.userData.rig && kopfVon(g)); // prettier-ignore
        for (let n = 0; n < 40 && !traegt(); n++) await new Promise((j) => setTimeout(j, 200)), setz(); // 40 Blicke à 200 ms (gate:altlasten Warte-Wand: gezählt, nie die Wanduhr)
    } finally {
        __loop(!!window.__weltLebt);
        if (modus !== "frei") r.setCameraMode(modus);
    }
    if (tier) {
        if (!g.visible) throw new Error(`--portraet tier: ${wer} zeichnete in ${Math.round(performance.now() - t0)} ms keinen nahen Leib am Auge (${tier.userData._satz ? "im Satz" : "im Feld"})`); // prettier-ignore
        const q = pose();
        return { pose: q.p, wer, name, hielt, leibMs: Math.round(performance.now() - t0), K: q.K, nah: q.nah, fell: tier.userData._tierBaum && tier.userData._tierBaum.straehnen && tier.userData._tierBaum.straehnen.length ? tier.userData._tierBaum._fellAn === true : null };
    }
    if (!(b.nah && g.userData.rig)) throw new Error(`--portraet: ${wer} bekam in ${Math.round(performance.now() - t0)} ms keinen Leib (nah ${!!b.nah}, rig ${!!g.userData.rig}, leibOffen der Welt) — den Leib mit Rig trägt nur, wen etwas außer seiner Uhr bewegt (stamm/siedlung-bewohner.js \`_bewohnerBeeinflusst\`: der Spieler auf begegnungM, bewohner20), die Kamera allein trägt ihn im Satz seiner Gestalt; die Schau tritt an seine Pose: \`schau ${Math.round(g.position.x)} ${Math.round(g.position.z)} --ziel "leib ${name}"\``); // prettier-ignore
    __halten(["bewohner"]);
    return { pose: pose().p, wer, name, hielt, leibMs: Math.round(performance.now() - t0) };
}
async function portraet(art) {
    if (!/^(bewohner|spieler|tier)$/.test(art || "")) throw new Absage(`--portraet erwartet bewohner, spieler oder tier, nicht „${art}“`);
    const fov = Number(opt("--fov") || 30);
    const arg = { art, profil: hat("profil"), nahM: opt("--nah") != null ? Number(opt("--nah")) : art === "tier" ? null : 0.9, wer: opt("--wer"), fov }; // prettier-ignore
    const datei = zeitAblage(opt("--datei"), "portraet", "png");
    const jpg = /\.jpe?g$/i.test(datei);
    const soll = hat("profil") ? 90 : 0;
    const grad = (a, b) => Math.round((Math.acos(Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b) || 1)))) * 180) / Math.PI); // prettier-ignore
    const halt = { bewohner: "bewohner", tier: "tiere" }[art];
    let vor, o, winkel, hielt;
    const versuche = [];
    try {
        // DAS GESETZ DES BILDS (Koordinator 5.12.): der Winkel zwischen der Achse Kopf → Kamera und dem Gesicht beim Schuss — frontal 0°,
        // im Profil 90° (die Nasenspitze am Rand des Kopfs), je ± 10°. Der Halt hält Ort und Takt, nie den Kopf: das Tier äst und
        // wendet ihn, solange der Schuss taktet (das Reh 5.12.: 11° nach 10 s) — darum zielt der Griff bis zu dreimal neu auf
        // denselben Leib (`name`), jeder Versuch steht im Ergebnis; danach ROT mit dem Winkel statt eines stillen falschen Bilds
        for (let k = 0; k < 3; k++) {
            const ant = await rufe("/eval", { code: `return await (${portraetSetzen})(r, T, ${JSON.stringify(k && vor.name ? { ...arg, wer: vor.name } : arg)}, ${LEBEWESEN});`, name: "portraet" }); // prettier-ignore
            vor = ant.ergebnis;
            if (!vor) throw new Error(`--portraet: die Seite setzte kein Porträt — ${String(ant.fehler || JSON.stringify(ant)).slice(0, 400)}`);
            hielt ??= vor.hielt;
            const last = { ...bildLast(vor.pose), datei: jpg ? datei.replace(/\.jpe?g$/i, ".png") : datei, wahl: 0, fov, spieler: art === "spieler", ziel: vor.wer, fuss: "false" }; // prettier-ignore
            for (const d of [last.datei, last.datei.replace(/\.png$/i, "-rot.png")]) fs.rmSync(d, { force: true }); // das Bild DIESES Schusses
            o = await rufe("/bild", last);
            const v = (await rufe("/eval", { code: "const v = window.__portraetVorn?.(); delete window.__portraetVorn; return v || null;", name: "portraet-vorn" })).ergebnis; // prettier-ignore
            if (!v) throw new Error("--portraet: die Seite las das Gesicht nach dem Schuss nicht — ohne Winkel kein Porträt");
            const [ex, , ez, cx, , cz] = vor.pose;
            winkel = { kopf: grad([ex - cx, ez - cz], v.kopf), leib: grad([ex - cx, ez - cz], v.leib), soll };
            versuche.push(winkel.kopf);
            if (Math.abs(winkel.kopf - soll) <= 10) break;
        }
    } finally {
        if (halt && hielt === false) await rufe("/eval", { code: `window.__gehalten?.delete("${halt}"); return 1;`, name: "portraet-frei" });
    }
    // die Ablage im Format des Namens: ein `.jpg` wandelt die Seite (die Leinwand der Welt kodiert, Node trägt keinen Kodierer)
    const pngDatei = jpg ? datei.replace(/\.jpe?g$/i, ".png") : datei;
    const png = [pngDatei, pngDatei.replace(/\.png$/i, "-rot.png")].find((d) => fs.existsSync(d));
    let ab = png;
    if (jpg && png) {
        const b64 = fs.readFileSync(png).toString("base64");
        const code = `const t = atob("${b64}"), u = new Uint8Array(t.length); for (let k = 0; k < t.length; k++) u[k] = t.charCodeAt(k); const i = await createImageBitmap(new Blob([u], { type: "image/png" })); const c = new OffscreenCanvas(i.width, i.height); c.getContext("2d").drawImage(i, 0, 0); const b = new Uint8Array(await (await c.convertToBlob({ type: "image/jpeg", quality: 0.92 })).arrayBuffer()); let s = ""; for (let k = 0; k < b.length; k += 32768) s += String.fromCharCode.apply(null, b.subarray(k, k + 32768)); return btoa(s);`; // prettier-ignore
        ab = png.endsWith("-rot.png") ? datei.replace(/(\.jpe?g)$/i, "-rot$1") : datei;
        const j = await rufe("/lesen", { code, name: "portraet-jpg" });
        if (typeof j.ergebnis !== "string") throw new Error(`--portraet: die Seite kodierte kein JPEG (${j.fehler || "ohne Ergebnis"}) — das Bild liegt als ${png}`);
        fs.writeFileSync(ab, Buffer.from(j.ergebnis, "base64"));
        fs.rmSync(png);
    }
    if (Math.abs(winkel.kopf - soll) > 10) throw new Error(`ROT --portraet: das Gesicht stand in ${versuche.length} Schüssen ${versuche.join("° · ")}° zur Achse Kopf → Kamera, das ${soll ? "Profil" : "Frontal-Bild"} verlangt ${soll}° ± 10 (Leib ${winkel.leib}°) — das Bild ${ab} zeigt nicht das Gesicht`); // prettier-ignore
    // `kameraKopfM` ist der Abstand des Bilds; der Abstand der Kamera zum SPIELER (`spielerAbstandM`, die Welt lädt um ihn) steht daneben
    return { portraet: { wer: vor.wer, art, profil: hat("profil"), kameraKopfM: vor.nah ?? arg.nahM, K: vor.K ?? null, winkel, versuche, pose: vor.pose, leibMs: vor.leibMs ?? null, fell: vor.fell ?? null, datei: ab }, zeile: o.abnahme && o.abnahme.zeile, spielerAbstandM: o.spieler?.kameraAbstandM ?? null, spielerVerschobenM: o.spieler?.verschobenM ?? null, ...(o.fehler && { fehler: o.fehler }) }; // prettier-ignore
}
// DER PLAN EINER FOLGE (rein): je geänderter Datei, was die offene Welt tut — `kerne` tauschen heiß, `laden` lädt die Seite neu
// DIE LAST EINES BILDS (`bild px py pz lx ly lz` und die Schalter; dieselbe für `bild` und den inneren Akt der `probe`)
// DAS DING DER SCHAU (takt 9, `/schau --ziel`; läuft in der Seite): der Name, den die Welt schon führt — `wagen <nr>` (`S.verkehr.wagen`,
// `W.nr`), `bau <nr|rolle>` (`S.plan.slots`), und jedes Lebewesen über den EINEN Finder (scripts/lib/lebewesen.cjs `LEBEWESEN`, werk 31):
// `tier <art|name|id>` in jedem Weg der Welt (Leib, Satz, Feld, Gespann, Instanz, Bestand — deutsch, Kern oder Seele), `leib
// <name|nr|beruf>` an seinem Leib oder, ohne ihn, an seinem Ort zur Stunde (`_bewohnerWo`); vorn optional `<Siedlung>:` (`S.plan.name`),
// sonst die lebende Siedlung nächst dem Spieler, die eins trägt. → { art, name, lage, steht, pose (px…lz: das Auge schräg vor dem Ding,
// gehoben), ding } oder { fehler }. Ein Lebewesen STEHT erst, wenn seine feine Stufe trägt (`nah`: der Leib mit Fell, der Bewohner mit
// Rig) — gezeichnet in einem gröberen Weg (Feld, Satz) heißt `gezeichnet`, und die Schau geht an die Pose, bis die Nähe ihn trägt.
// Bis werk 31 suchte sie Tiere über `t.mesh` (kein Leib trägt eins) und Bewohner an `b.x`/`b.z` (ungesetzt): 0 Tiere, 0 Bewohner im Bild.
// Läuft als Text in der Seite: `SCHAU_DING_TEXT` trägt den Finder und seine Pose mit
// so weit darf das Ding vom Spieler stehen, ehe das Auge zu ihm geht (die Gestalt der Nähe entsteht am Spieler)
const SCHAU_NAH_M = 30;
const SCHAU_DING = function (zielArg) {
    const [ziel, buehne] = zielArg && typeof zielArg === "object" ? [zielArg.ziel, zielArg.buehne] : [zielArg, null];
    // (A59) `lava` braucht kein Wort: die nächste Lava-Tat am Bezugspunkt
    const m = /^\s*(?:([^:]+):)?\s*(wagen|leib|bau|tier|werk|lava|leichnam|vulkan)(?:\s+(.+?))?\s*$/i.exec(String(ziel));
    if (!m || (!m[3] && !/^(lava|leichnam|vulkan)$/i.test(m[2]))) return { fehler: `kein Ziel „${ziel}“` };
    const [, sied, art, wer] = [m[0], m[1], m[2].toLowerCase(), String(m[3] || "").toLowerCase()];
    const p = st.playerMesh.position;
    // DER BEZUGSPUNKT (A59): mit `x z` des Rufs das Ding nächst dem Ort, sonst nächst dem Spieler — ein Griff vom Namen zum Bild
    // wie „Frame Selected“ (Blender Manual 2017), ohne dass der Macher die Lage vorher kennt
    const [bx, bz] = [Number(zielArg && zielArg.x), Number(zielArg && zielArg.z)];
    const ref = Number.isFinite(bx) && Number.isFinite(bz) ? { x: bx, z: bz } : { x: p.x, z: p.z };
    // DER VULKAN DES ORTS (A152, `vulkan`): die gelegte Form des Geländes (`_gelaende().erbgut.terme[0].form`, `_gelaendeFormRufen`:
    // grob 129² bis 2 R um den Schlot, Höhen über dem Fernfeld) ist das Ziel — das Auge steht vom Bezugspunkt her vor dem Kegel, so
    // fern, dass sein Fuß und sein Schlot mit Rand im Rahmen stehen, auf der Höhe, die das Gesetz dort trägt (`_terrainColumnContext
    // .surf`, `hoehe` mit Form), und schaut auf die halbe Höhe des Kegels. Lage ist der Stand des Auges: die Schau geht EINMAL dorthin.
    // Quelle: Blender view_selected / XNA 2007 — die Hüllkugel r im Abstand d = r / sin(fov/2), Rand 1,1–1,2 r (Giro3d 2023): 1,15
    if (art === "vulkan") {
        const L = typeof r._gelaende === "function" ? r._gelaende() : null;
        const F = L && L.erbgut && L.erbgut.terme && L.erbgut.terme[0] && L.erbgut.terme[0].form;
        if (!F || !F.gitter) return { fehler: `kein Vulkan an diesem Ort — das Gelände trägt keine Form (${r._gelaendeFormStand || "die Form lief nicht"})`, steht: false, keine: true }; // prettier-ignore
        // A154: das polare Gitter (w Winkel × n Reihen, Reihe j bei r = r0·(e^(j·k) − 1), Reihe 0 ist der Schlot)
        const G = F.gitter, w = G.w; // prettier-ignore
        const hoch = (x, z) => { const c = r._terrainColumnContext(x, z); return c && Number.isFinite(c.surf) ? c.surf : NaN; }; // prettier-ignore
        // der Kegel aus dem Gitter: die Höhe des Schlots über dem Fernfeld und der Fuß (der fernste Punkt über 10 % dieser Höhe)
        let H = 0;
        for (const v of G.h) if (v > H) H = v;
        let fuss = 0;
        for (let j = 0; j < G.n; j++) for (let i = 0; i < w; i++) if (G.h[j * w + i] > 0.1 * H) fuss = Math.max(fuss, G.r0 * (Math.exp(j * G.k) - 1)); // prettier-ignore
        fuss = Math.max(fuss, 4 * G.r0);
        const id = String(F.quelle || "").split(":")[2] || "?";
        const gS = hoch(F.x, F.z);
        const feld = gS - G.h[0]; // das Fernfeld unter dem Schlot: Gesetz minus Form
        const vy = (((Number(st.camera && st.camera.fov) || 60) * Math.PI) / 180) / 2; // prettier-ignore
        const hy = Math.atan(Math.tan(vy) * (16 / 9));
        // die Kugel um den Kegel (Fuß und halbe Höhe) im engeren Winkel: das Auge steht immer vor dem Fuß, nie auf der Flanke
        const d = (1.15 * Math.hypot(fuss, H / 2)) / Math.sin(Math.min(vy, hy));
        let [ux, uz] = [F.x - ref.x, F.z - ref.z];
        const ab = Math.hypot(ux, uz);
        [ux, uz] = ab > 1 ? [ux / ab, uz / ab] : [0, 1];
        const [ex, ez] = [F.x - ux * d, F.z - uz * d];
        const gE = hoch(ex, ez);
        const ly = feld + H / 2;
        // das Auge über dem Kronendach (Laubwald 30–40 m, Ellenberg 1996: krone 40 m) — 15.12. stand es 1,7 m über dem Grund im Wald,
        // das Bild zeigte Birken; liegt Grund samt Krone zwischen Auge und Kegel über der Sichtlinie, steigt es darüber
        const krone = 40;
        let ey = gE + krone;
        for (let k = 1; k < 24; k++) {
            const f = k / 24, sx = ex + (F.x - ex) * f * (1 - fuss / d), sz = ez + (F.z - ez) * f * (1 - fuss / d); // prettier-ignore
            const g = hoch(sx, sz) + krone, q = f * (1 - fuss / d); // prettier-ignore
            if (Number.isFinite(g) && g > ey + (ly - ey) * q) ey = (g - ly * q) / (1 - q);
        }
        const cfg = typeof r._voxelChunkConfig === "function" ? r._voxelChunkConfig(0) : null;
        const decke = cfg ? st.terrainBaseHeight - cfg.floorDrop + cfg.dimY * cfg.step : NaN;
        const gier = (((Math.atan2(ux, uz) * 180) / Math.PI) + 360) % 360; // prettier-ignore
        // der Blickpunkt auf derselben Sichtlinie vor dem ersten Grund samt Krone: auf der Achse läge er im Kegel, die Abnahme sähe die
        // Flanke als Verdecker (15.12.: „verdeckt von kamm-krone in 2691 m“) — die Richtung bleibt, nur der Punkt rückt vor die Flanke
        let q0 = 1;
        for (let k = 1; k <= 200; k++) {
            const q = k / 200, g = hoch(ex + (F.x - ex) * q, ez + (F.z - ez) * q); // prettier-ignore
            if (Number.isFinite(g) && g + krone > ey + (ly - ey) * q) { q0 = (k - 1) / 200; break; } // prettier-ignore
        }
        const pose = { px: ex, py: ey, pz: ez, lx: ex + (F.x - ex) * q0, ly: ey + (ly - ey) * q0, lz: ez + (F.z - ez) * q0 }; // prettier-ignore
        for (const k in pose) pose[k] = +pose[k].toFixed(2);
        const gb = typeof r._bodenSichtAt === "function" ? r._bodenSichtAt(ex, ez) : null;
        return {
            art,
            name: `Vulkan ${id} · Schlot ${Math.round(H)} m über dem Fernfeld · Fuß ${(fuss / 1000).toFixed(1)} km · ${(ab / 1000).toFixed(1)} km in Richtung ${Math.round(gier)}° (0° = +z, 90° = +x) vom Bezugspunkt`, // prettier-ignore
            lage: [Math.round(ex), Math.round(ez)],
            abstandM: Math.round(Math.hypot(ex - p.x, ez - p.z)),
            // der Kegel steht, sobald die Form liegt; das Auge fährt das Bild selbst hin (`fern`): 15.12. trat der Spieler 32 km an
            // den Stand und der Umzug hielt 180 s ohne Ankunft, das Bild an derselben Pose kam in 12 s an
            steht: true,
            fern: true,
            augeGeladen: gb != null,
            pose,
            stand: { x: pose.px, z: pose.pz },
            vulkan: { id, schlot: [Math.round(F.x), Math.round(F.z)], hoeheM: Math.round(H), fussM: Math.round(fuss), abstandM: Math.round(d), grundSchlotY: +gS.toFixed(1), grundAugeY: +gE.toFixed(1), augeUeberGrundM: +(ey - gE).toFixed(1), rahmenBreite: +(Math.asin(Math.min(1, fuss / d)) / hy).toFixed(3), ...(Number.isFinite(decke) && gS > decke && { traegtNicht: `der Grund im Bild trägt die Form nicht: der Schlot liegt im Gesetz bei y ${gS.toFixed(0)}, die Decke der Chunks bei y ${decke.toFixed(1)} (Band base − ${cfg.floorDrop} … + ${(cfg.dimY * cfg.step - cfg.floorDrop).toFixed(1)}, _voxelChunkConfig)` }) }, // prettier-ignore
            ding: { id, x: F.x, z: F.z, quelle: F.quelle },
        };
    }
    // DAS WERK (A76, `werk <wort>`): das zuletzt gesetzte Werk des Studios, das das Wort trifft (`spawn_studio` → `_studioStampFor`,
    // `_willeT` des Akts), das Auge an der Pose der Bühne seines Entwurfs (`werkBuehnePose`) — ohne Bühne schräg vor ihm wie ein Wagen
    if (art === "werk") {
        const t = typeof r._studioWortTreffer === "function" ? r._studioWortTreffer(wer) : null;
        const typ = t ? t.ziel : wer;
        // mit Ort (`x z` des Rufs) das Werk nächst dem Ort, ohne Ort das zuletzt gesetzte — der Ruf braucht keinen Ort (A76a)
        const [ox, oz] = [Number(zielArg && zielArg.x), Number(zielArg && zielArg.z)];
        const mitOrt = Number.isFinite(ox) && Number.isFinite(oz);
        const besser = (q, e0) => (mitOrt ? Math.hypot(q.position.x - ox, q.position.z - oz) < Math.hypot(e0.position.x - ox, e0.position.z - oz) : (q._willeT || 0) >= (e0._willeT || 0)); // prettier-ignore
        let e = null;
        for (const q of st.architectures || []) if (q && q.werk && q.type === typ && q.position && (!e || besser(q, e))) e = q;
        if (!e) return { fehler: `kein Werk „${wer}“ (${typ}) in der Welt — erst \`dsl '["spawn_studio","${wer}",["near_player",4],1,7]'\``, steht: false }; // prettier-ignore
        const E = { x: e.position.x, y: e.position.y, z: e.position.z, gier: e.rotationY || 0, scale: e.scale };
        const c = st.camera || {};
        // die Kiste des Werks: die Kiste dessen, was sein Netz zeichnet (`werkKiste`, unter 60 m, sonst die des Entwurfs) · die Bau-Kisten
        // der Siedlungen im Umkreis von 60 m (plan.slots[].obb, Ort relativ zum Ursprung der Siedlung), gegen die die Sicht frei sein muss
        if (e.mesh && typeof e.mesh.updateWorldMatrix === "function") e.mesh.updateWorldMatrix(true, true);
        const ecken = e.mesh && e.mesh.parent ? werkKiste(e.mesh) : null;
        const bauten = [];
        for (const s of r._bewohnerSiedlungen ? r._bewohnerSiedlungen.values() : [])
            for (const sl of (s && s.plan && s.plan.slots) || []) {
                const o = sl && sl.obb;
                if (!o || Math.hypot(s.ox + o.cx - E.x, s.oz + o.cz - E.z) > 60) continue;
                bauten.push({ cx: s.ox + o.cx, cz: s.oz + o.cz, phi: o.phi || 0, ex: o.ex, ez: o.ez });
            }
        // der Boden, wie das Auge ihn sieht (`_bodenSichtAt`, sonst die Fläche der Voxel) — die Pose hebt sich über die Böschung (A81)
        const bodenAt = typeof r._bodenSichtAt === "function" ? (x, z) => r._bodenSichtAt(x, z) : typeof r._voxelSurfaceY === "function" ? (x, z) => r._voxelSurfaceY(x, z) : null; // prettier-ignore
        const pose = werkBuehnePose(E, buehne, c.aspect, { ecken, bauten, boden: bodenAt }) || (() => { const a = 6, w = E.gier + 0.6; return { px: +(E.x + Math.sin(w) * a).toFixed(2), py: +(E.y + 1 + 0.35 * a).toFixed(2), pz: +(E.z + Math.cos(w) * a).toFixed(2), lx: +E.x.toFixed(2), ly: +(E.y + 0.7).toFixed(2), lz: +E.z.toFixed(2) }; })(); // prettier-ignore
        const steht = typeof r._archImBild === "function" ? r._archImBild(e) : !!(e.mesh && e.mesh.parent);
        return { art, name: `werk ${typ} (Same ${e.seed}, Gestalt ${(e.studioOv && e.studioOv.__gestalt) ?? "des Orts"})`, lage: [Math.round(E.x), Math.round(E.z)], abstandM: Math.round(Math.hypot(E.x - p.x, E.z - p.z)), steht, immerNah: true, buehne: !!(buehne && pose.fov), pose, stand: werkSpielerStand(pose, bauten), ding: e, kiste: pose.kiste, dreh: pose.dreh, heb: pose.heb, frei: pose.frei, ...(pose.boden && { boden: pose.boden }), bauten: bauten.length, skala: +E.scale > 0 ? +E.scale : 1, aspect: c.aspect }; // prettier-ignore
    }
    const S = [...(r._bewohnerSiedlungen ? r._bewohnerSiedlungen.values() : [])]
        .filter((s) => s && s.plan && (!sied || String(s.plan.name || "").toLowerCase() === sied.trim().toLowerCase()))
        .sort((a, b) => Math.hypot(a.ox - ref.x, a.oz - ref.z) - Math.hypot(b.ox - ref.x, b.oz - ref.z));
    // DER TOD VOR DEM AUGE (A96; Koordinator 13.12.: „ein Tier vor dem Auge kann sterben — als Ereignis mit Zeit, danach gilt die
    // Funktion“): `leichnam [<art>]` zeigt den nächsten Toten der Welt; `leichnam <art> vor <h>` nimmt den Toten, den dieser Griff
    // gab, sonst stirbt das nächste Tier der Art, dessen Leib gezeichnet ist (`_creatureNaturalDeath`, ohne Nahrung) — und sein Tod
    // liegt h Stunden zurück (`leichnamDatieren`): die Uhr springt für diesen Toten, die Welt-Uhr bleibt, das erste Bild rechnet
    // ZERFALL zu dieser Stunde. Ein neues h datiert denselben Toten neu (die Paare 34 h · 130 h am selben Leib)
    if (art === "leichnam") {
        const mv = /(?:^|\s)vor\s+(\d+(?:[.,]\d+)?)\s*h?$/.exec(wer);
        const vorH = mv ? Number(mv[1].replace(",", ".")) : null;
        const welche = (mv ? wer.slice(0, mv.index) : wer).trim();
        const frage = { art: "leichnam", wer: welche, sied: sied && sied.trim() };
        let L = LEBEWESEN(r, frage, ref);
        let [tod, leiber] = [null, null];
        if (vorH != null) {
            // DER TOTE LIEGT TROCKEN (C294, 13.12.: die Rotte an -1244 -675 trank im Bach, ihr Toter lag 0,5 m unter dem Spiegel): ZERFALL
            // rechnet den Leib an Luft (Payne 1965: Schwein im Sommer frisch Tag 1, Blähung Tag 2–3); im Wasser gilt ein anderes Gesetz
            // (Payne & King 1972, untergetaucht langsamer) — der Griff wählt den Toten und das Sterbende nur, wo `_nassAt` trocken nennt
            const trocken = (q) => typeof r._nassAt !== "function" || !r._nassAt(q.x, q.z);
            let k = L.find((q) => q.kadaver && q.kadaver.werk && trocken(q));
            if (!k) {
                const T = LEBEWESEN(r, { art: "tier", wer: welche, sied: frage.sied }, ref);
                const gez = T.filter((q) => q.weg === "leib" && q.ding && q.ding.userData && q.ding.userData._tierBaum && q.ding.userData._tierBaum.leibV > 0); // prettier-ignore
                const lebend = gez.find(trocken);
                const fern = T.find((q) => q.weg === "bestand" && trocken(q));
                if (!lebend) return { fehler: `kein Tier „${welche || "beliebig"}“ mit gezeichnetem Leib auf trockenem Boden nahe ${Math.round(ref.x)} ${Math.round(ref.z)} (${gez.length} gezeichnet, ${gez.length - gez.filter(trocken).length} davon im Wasser)${fern ? ` — trocken im Bestand bei ${Math.round(fern.x)} ${Math.round(fern.z)}: dort zeichnet die Welt es, wenn der Spieler nah steht` : ""}`, steht: false, leiber: gez.length, ...(fern && { bestand: { x: Math.round(fern.x), z: Math.round(fern.z) } }) }; // prettier-ignore
                leiber = gez.length;
                r._creatureNaturalDeath(lebend.ding, "werkbank", false);
                const kad = lebend.ding.userData.kadaver;
                if (!kad) return { fehler: `${lebend.name} starb ohne Kadaver — \`_kreaturFaellt\` setzte keinen (leibV ${lebend.ding.userData._tierBaum.leibV})`, steht: false }; // prettier-ignore
                kad.werk = true;
                tod = lebend.name;
                L = LEBEWESEN(r, frage, ref);
                k = L.find((q) => q.kadaver === kad);
            }
            if (k && k.kadaver.vor !== vorH) {
                leichnamDatieren(k.kadaver, r._weltStunde(), vorH);
                const riss = leichnamUhrHaelt(k.kadaver, r._weltStunde());
                if (riss && typeof r._bruchMelden === "function") r._bruchMelden(riss);
                L = LEBEWESEN(r, frage, ref);
            }
            L = L.filter((q) => q.kadaver && q.kadaver.werk).concat(L.filter((q) => !(q.kadaver && q.kadaver.werk)));
        }
        const k = L[0];
        if (!k) return { fehler: `kein Leichnam „${welche || "beliebig"}“ in der Welt (${(st.leichname || []).length} Tote im Buch) — \`leichnam <art> vor <h>\` lässt das nächste gezeichnete Tier sterben`, steht: false, keine: true }; // prettier-ignore
        // DAS AUGE AM TOTEN (A114): steht der Leib des Zerfalls (der Halter `kadaver.leib` mit der Sicht seiner Seite), schaut die Welt aus
        // der Richtung der Seite 3 m auf die Mitte seiner Gestalt (`leichnamPose`), die Bühne wählt nicht um, der Spieler steht hinter dem
        // Auge (`werkSpielerStand`); vor dem Leib wartet die Schau (steht: false) — ein Leib ohne Sicht bricht laut
        const KF = k.kadaver;
        const halter = KF && KF.leib;
        const base = { art, name: k.name, weg: k.weg, lage: [Math.round(k.x), Math.round(k.z)], abstandM: k.abstandM, gezeichnet: k.steht, ...(tod && { tod, leiber }), ...(KF && { stunde: +k.alterH.toFixed(1), add: +k.add.toFixed(1), T0: +KF.T0.toFixed(1) }), ...(KF && KF.welt && { welt: KF.welt }), weitere: L.length - 1, ding: k.ding }; // prettier-ignore
        if (!halter) return { ...base, steht: false, pose: lebewesenPose(k), leib: false };
        if (!KF.sicht) return { ...base, fehler: `der Leib des Zerfalls von ${k.name} trägt keine Sicht der Seite (kadaver.sicht) — Täter stamm/kreatur-leben.js _kadaverLeibSetzen · artifacts/entwurf/zerfall/index.html zeichne (SICHT)`, steht: false }; // prettier-ignore
        halter.updateWorldMatrix(true, true);
        const punkte = werkKiste(halter);
        if (!punkte) return { ...base, steht: false, pose: lebewesenPose(k), leib: "ohne Gestalt" };
        const mitte = [0, 1, 2].map((i) => (Math.min(...punkte.map((q) => q[i])) + Math.max(...punkte.map((q) => q[i]))) / 2);
        const pose = leichnamPose(mitte, halter.matrixWorld.elements, KF.sicht);
        const riss = leichnamPoseHaelt(pose, KF.sicht);
        if (riss && typeof r._bruchMelden === "function") r._bruchMelden(riss);
        // immerNah (A114, 13.12.: die Schau hielt den Spieler AUF dem Toten, 1 m nah, sein Leib deckte das Bild ganz): wie am Werk tritt
        // der Spieler immer an `stand`, hinter das Auge
        return { ...base, steht: k.nah, immerNah: true, buehne: true, pose, stand: werkSpielerStand(pose, []), mitte: mitte.map((v) => +v.toFixed(2)), ...(riss && { nerv: riss }) }; // prettier-ignore
    }
    if (art === "tier" || art === "leib") {
        const L = LEBEWESEN(r, { art, wer, sied: sied && sied.trim() }, p);
        const k = L[0];
        if (!k) return { fehler: `kein ${art} „${wer}“ ${art === "tier" ? "in einem Weg der Welt (Leib, Satz, Feld, Gespann, Instanz, Bestand)" : `in ${sied ? sied : `den ${S.length} lebenden Siedlungen`}`}`, steht: false }; // prettier-ignore
        return { art, name: k.name, weg: k.weg, lage: [Math.round(k.x), Math.round(k.z)], abstandM: k.abstandM, steht: k.nah, gezeichnet: k.steht, fell: k.fell, ...(k.drinnen && { drinnen: true }), ...(k.term && { term: k.term }), weitere: L.length - 1, pose: lebewesenPose(k), ding: k.ding }; // prettier-ignore
    }
    let d = null;
    // DIE LAVA (A59, stoffe.K3-2): sie ist nur eine Tat der Welt (`_tatIndex().lava`, in den Boden ihrer 16-m-Zelle gemalt, kein Netz) —
    // das Auge sieht die jüngste Tat nächst dem Bezugspunkt; ohne Tat sagt der Griff beim Namen, dass diese Saat keine Lava trägt
    if (art === "lava") {
        const L = (typeof r._tatIndex === "function" && r._tatIndex().lava) || [];
        let t = null;
        for (const q of L) if (q && Number.isFinite(q.x) && Number.isFinite(q.z) && (!t || Math.hypot(q.x - ref.x, q.z - ref.z) < Math.hypot(t.x - ref.x, t.z - ref.z))) t = q; // prettier-ignore
        if (!t) return { fehler: `keine Lava an dieser Saat — die Welt trägt Lava nur als Tat (\`dsl '["lava",x,y,z]'\`), ${L.length} Lava-Taten im Buch`, steht: false, keine: true }; // prettier-ignore
        const by = typeof r._bodenSichtAt === "function" ? r._bodenSichtAt(t.x, t.z) : NaN;
        const y = Number.isFinite(by) ? by : Number.isFinite(t.y) ? t.y : p.y;
        d = { name: `lava (${Math.round(t.x)} ${Math.round(t.z)}, Stunde ${t.h ?? "?"})`, x: t.x, y, z: t.z, gier: 0, gr: 16, hoch: 0.3, steht: !!(typeof r._lavaAt === "function" && r._lavaAt(t.x, t.z)), ding: t }; // prettier-ignore
    }
    for (const s of d ? [] : S) {
        if (art === "wagen" && s.verkehr) {
            // der Wagen steht, wie die Welt ihn zeichnet (`_archImBild`: Mesh, Instanz oder die Fernform seiner Stufe) — der Wagen der
            // Epoche (`fahrzeug_karren`) trägt diesseits der Mesh-Zone kein `mesh` (6.12. Daetert: 12 von 12 ohne, alle im Bild)
            const W = s.verkehr.wagen.find((w) => String(w.nr) === wer);
            const e = W && W.entry;
            if (e) d = { name: `${s.plan.name} wagen ${W.nr} (${W.typ})`, x: e.position.x, y: e.position.y, z: e.position.z, gier: e.rotationY || 0, gr: 2 * (W.hl || 2.4), hoch: 1.5, steht: typeof r._archImBild === "function" ? r._archImBild(e) : !!(e.mesh && e.mesh.parent), ding: W }; // prettier-ignore
        } else if (art === "bau" && s.plan.slots) {
            const i = /^\d+$/.test(wer) ? +wer : s.plan.slots.findIndex((q) => q && String(q.rolle || "").toLowerCase() === wer);
            const q = s.plan.slots[i];
            // (A59) das Auge sieht das HAUS, nie die Mitte des Slots: die Architektur der Hülle trägt die Saat des Slots
            // (`_bewohnerHuellenDa`, siedlung-bewohner.js) — ihr Ort ist der Blickpunkt, ihre id die Gestalt des Ziels (`ohne`), ihr
            // Bild (`_archImBild`) das „steht“; bis hier lag der Blickpunkt in der Slot-Mitte, > 1,5 m neben dem Haus: „keine Gestalt“
            const h = q && (st.architectures || []).find((e) => e && e.tuer && e.position && q.seed != null && e.seed >>> 0 === q.seed >>> 0); // prettier-ignore
            const hp = h ? h.position : { x: s.ox + q?.x, y: q?.y, z: s.oz + q?.z };
            if (q) d = { name: `${s.plan.name} bau ${i} (${q.rolle || ""})${h ? "" : " — ohne Hülle"}`, x: hp.x, y: Number.isFinite(hp.y) ? hp.y : Number.isFinite(q.y) ? q.y : p.y, z: hp.z, gier: q.phi || 0, gr: 2 * Math.max((q.obb && q.obb.ex) || 4, (q.obb && q.obb.ez) || 4), hoch: 3, steht: h ? (typeof r._archImBild === "function" ? r._archImBild(h) : !!(h.mesh && h.mesh.parent)) : false, ding: q, ...(h && { ohne: [h.id] }) }; // prettier-ignore
        }
        if (d) break;
    }
    if (!d) return { fehler: `kein ${art} „${wer}“ in ${sied ? sied : `den ${S.length} lebenden Siedlungen`}`, steht: false };
    // (A59) das Auge rückt höchstens 45 m schräg vom Ding (mit der Höhe 0,35·a ≈ 48 m < 58,6 m, Johnson 1958) — ein großes Haus zog es sonst darüber
    const a = Math.min(45, Math.max(6, 2.5 * d.gr));
    const w = d.gier + 0.6;
    const pose = { px: d.x + Math.sin(w) * a, py: d.y + d.hoch + 0.35 * a, pz: d.z + Math.cos(w) * a, lx: d.x, ly: d.y + d.hoch, lz: d.z }; // prettier-ignore
    for (const k in pose) pose[k] = +pose[k].toFixed(2);
    return { art, name: d.name, lage: [Math.round(d.x), Math.round(d.z)], abstandM: Math.round(Math.hypot(d.x - p.x, d.z - p.z)), steht: d.steht, pose, ding: d.ding, ...(d.ohne && { ohne: d.ohne }) }; // prettier-ignore
};
// DER NERV DES DINGS (A59, rein, O(1)): das Auge einer Ding-Pose steht höchstens zielNahM vom Ding (Johnson 1958: 58,6 m, dort trägt
// ein Bild seinen Gegenstand erkennbar), und ein Haus als Ziel trägt seine Gestalt (`ohne`) — sonst der Bruch mit Ort, Wert und Täter
const SCHAU_DING_NAH_M = 58.6;
function schauDingHaelt(D) {
    if (!D || D.fehler || !D.pose) return null;
    const P = D.pose;
    const a = Math.hypot(P.px - P.lx, P.py - P.ly, P.pz - P.lz);
    // A152 der Vulkan: sein Maß ist der Rahmen, nie die Nähe — der Fuß füllt 40–95 % der Breite (Rand 1,1–1,2 r, Giro3d 2023), das
    // Auge steht über dem Grund des Gesetzes
    if (D.art === "vulkan" && D.vulkan) {
        const V = D.vulkan;
        if (!(V.rahmenBreite >= 0.4 && V.rahmenBreite <= 0.95)) return `NERV schauDingHaelt · ${D.name}: der Fuß füllt ${V.rahmenBreite} der Breite (Soll 0,4–0,95, Giro3d 2023) · Täter: SCHAU_DING vulkan (scripts/lib/werkbank-portraet-setzen.cjs)`; // prettier-ignore
        if (!(V.augeUeberGrundM >= 1)) return `NERV schauDingHaelt · ${D.name}: das Auge steht ${V.augeUeberGrundM} m über dem Grund des Gesetzes (Soll ≥ 1 m) — das Bild zeigte die Welt von unten · Täter: SCHAU_DING vulkan (scripts/lib/werkbank-portraet-setzen.cjs)`; // prettier-ignore
        return null;
    }
    if (!(a <= SCHAU_DING_NAH_M)) return `NERV schauDingHaelt · ${D.name}: das Auge steht ${Number.isFinite(a) ? a.toFixed(1) : a} m vom Ding (Schwelle ${SCHAU_DING_NAH_M} m, Johnson 1958) · Täter: SCHAU_DING (scripts/lib/werkbank-portraet-setzen.cjs)`; // prettier-ignore
    if (D.art === "bau" && D.steht && !(Array.isArray(D.ohne) && D.ohne.length)) return `NERV schauDingHaelt · ${D.name}: das Haus steht im Bild ohne Gestalt (ohne 0 → Soll ≥ 1) · Täter: SCHAU_DING bau (scripts/lib/werkbank-portraet-setzen.cjs)`; // prettier-ignore
    return null;
}
function schauDingSelbsttest() {
    const f = [];
    const gut = { art: "bau", name: "b", steht: true, ohne: ["a1"], pose: { px: 20, py: 10, pz: 0, lx: 0, ly: 3, lz: 0 } };
    if (schauDingHaelt(gut) !== null) f.push("schauDingHaelt feuert am guten Haus");
    if (!/ohne Gestalt/.test(schauDingHaelt({ ...gut, ohne: undefined }) || "")) f.push("schauDingHaelt schweigt am Haus ohne Gestalt");
    if (!/vom Ding/.test(schauDingHaelt({ ...gut, pose: { ...gut.pose, px: 90 } }) || "")) f.push("schauDingHaelt schweigt am fernen Auge");
    if (schauDingHaelt({ fehler: "keine Lava" }) !== null) f.push("schauDingHaelt feuert an der benannten Absage");
    // A152 der Vulkan 9076350146 (15.12.): das Auge 9 km vor dem Kegel schweigt, das Auge unter dem Grund und der Kegel als Punkt feuern
    const vu = { art: "vulkan", name: "v", steht: true, pose: { px: 0, py: 40, pz: -9000, lx: 0, ly: 600, lz: 0 }, vulkan: { rahmenBreite: 0.87, augeUeberGrundM: 1.7 } }; // prettier-ignore
    if (schauDingHaelt(vu) !== null) f.push("schauDingHaelt feuert am Vulkan im Rahmen");
    if (!/von unten/.test(schauDingHaelt({ ...vu, vulkan: { rahmenBreite: 0.87, augeUeberGrundM: -1151 } }) || "")) f.push("schauDingHaelt schweigt am Auge unter dem Grund"); // prettier-ignore
    if (!/der Breite/.test(schauDingHaelt({ ...vu, vulkan: { rahmenBreite: 0.05, augeUeberGrundM: 1.7 } }) || "")) f.push("schauDingHaelt schweigt am Vulkan als Punkt"); // prettier-ignore
    // A114 der Leichnam (13.12., platz3-a114b-welt-vorher.png): das Auge 3 m über dem Toten, der Spieler stand auf ihm — der Nerv
    // des Stands feuert dort und schweigt am Stand hinter dem Auge, den der Leichnam-Zweig mit immerNah jetzt nimmt
    const tot = { px: -1113.7, py: 27.7, pz: -755.03, lx: -1112.7, ly: 25, lz: -755.9, fov: 27 };
    if (!werkSpielerHaelt(tot, [-1113, 24.8, -755.5])) f.push("werkSpielerHaelt schweigt am Spieler auf dem Leichnam");
    const hinter = werkSpielerStand(tot, []);
    if (werkSpielerHaelt(tot, [hinter.x, 24.8, hinter.z])) f.push("werkSpielerHaelt feuert am Stand hinter dem Auge über dem Leichnam");
    return f;
}
// DIE POSE DES ENTWURFS AM WERK (A76, rein): das Auge steht, wo die Bühne des Entwurfs es stellte (`artifacts/entwurf/<wort>/buehne.json`:
// kamera.ort/ziel im Raum des Werks, Boden y = 0, Front +x) — gedreht um die Gier des Werks, skaliert, an seinen Ort gelegt; der
// waagrechte Bildwinkel bleibt der des Entwurfs (fovV' = 2·atan(tan(fov/2)·aspect/aspect')). e = { x, y, z, gier, scale }.
// Quelle: Bike EXIF 2017 (Motorcycle Photography 101) — Dreiviertel von vorn, ≥ 50 mm KB = hfov ≤ 39,6°; der Entwurf nimmt 49,6°
// A76a GANZ UND FREI: das Auge zielt auf die Mitte der Kiste des Werks (`o.ecken`, die 8 Ecken der gemessenen Box3 in der Welt; ohne
// sie die Kiste des Entwurfs `buehne.groesse` um `kamera.ziel`), nie auf Ursprung + Bühnen-Ziel (das Vorderrad lag unter dem Rand) ·
// der Bildwinkel ENTHÄLT den Rahmen der Bühne (contain: tan v' = max(tan v, tan v · a0/a), an 16:9 bleiben 36° senkrecht statt 29°) ·
// der Abstand wächst, bis jede Ecke mit Rand im Rahmen steht (je Ecke exakt d ≥ w + |x|/(rand·tan h)) · das Auge dreht um die Kiste
// in 30°-Schritten, bis die Strecke Auge → Mitte keine Bau-Kiste (`o.bauten`, {cx, cz, phi, ex, ez} in der Welt, Saum 0,5 m) kreuzt.
// Quelle: Microsoft XNA Game Studio 2007 / Blender view_selected — d = r / sin(fov/2), Rand 1,1–1,2 r (Giro3d 2023): rand 0,9 ≈ 1,1 r
const WERK_RAHMEN = Object.freeze({ rand: 0.9, pruef: 0.95, saumM: 0.5, schrittGrad: 30, mitte: 50, mitteBand: 8 });
const werkBuehnePose = function (e, buehne, aspect, o = {}) {
    const k = buehne && buehne.kamera;
    if (!k || !Array.isArray(k.ort) || !Array.isArray(k.ziel)) return null;
    const R = { rand: 0.9, saumM: 0.5, schrittGrad: 30 }; // = WERK_RAHMEN (die Funktion reist als Text in die Seite)
    const s = Number.isFinite(+e.scale) && +e.scale > 0 ? +e.scale : 1;
    const [c, n] = [Math.cos(e.gier || 0), Math.sin(e.gier || 0)];
    const welt = (v) => [e.x + s * (v[0] * c + v[2] * n), e.y + s * v[1], e.z + s * (-v[0] * n + v[2] * c)];
    const [ow, zw] = [welt(k.ort), welt(k.ziel)];
    const a0 = Number(buehne.aspect) || 16 / 9, a = Number(aspect) || a0; // prettier-ignore
    const t0 = Math.tan(((Number(buehne.fov) || 36) * Math.PI) / 360);
    const tV = Math.max(t0, (t0 * a0) / a), tH = tV * a; // prettier-ignore
    let ecken = Array.isArray(o.ecken) && o.ecken.length >= 4 ? o.ecken : null; // die Stützen der Gestalt (`werkKiste`), sonst die Kiste des Entwurfs
    const kiste = ecken ? "gemessen" : "entwurf";
    if (!ecken) {
        // ohne Netz die Kiste des Entwurfs um ihre gemessene Mitte (`buehne.mitte`, A77), nie um das Bühnen-Ziel ab dem Fußpunkt
        const g = Array.isArray(buehne.groesse) ? buehne.groesse : [2, 1.5, 0.6];
        const m = Array.isArray(buehne.mitte) ? buehne.mitte : [k.ziel[0], g[1] / 2, k.ziel[2]];
        ecken = [];
        for (const i of [-0.5, 0.5]) for (const j of [-0.5, 0.5]) for (const l of [-0.5, 0.5]) ecken.push(welt([m[0] + i * g[0], m[1] + j * g[1], m[2] + l * g[2]]));
    }
    const lo = [0, 1, 2].map((i) => Math.min(...ecken.map((p) => p[i]))), hi = [0, 1, 2].map((i) => Math.max(...ecken.map((p) => p[i]))); // prettier-ignore
    const C = [0, 1, 2].map((i) => (lo[i] + hi[i]) / 2);
    const d0 = Math.hypot(ow[0] - zw[0], ow[1] - zw[1], ow[2] - zw[2]);
    const el0 = Math.asin((ow[1] - zw[1]) / d0), az0 = Math.atan2(ow[0] - zw[0], ow[2] - zw[2]); // prettier-ignore
    // A81 DER BODEN IN DER SICHT: `o.boden(x, z)` (die Höhe des Geländes) — das Auge steht ≥ augeM über Grund und die Strecke Auge → Mitte
    // ≥ saumBodenM über ihm, sonst dreht es weiter oder hebt sich in 10°-Schritten (am Hang 14 −2 stand es 1,4 m vor der Böschung,
    // Gelände 69,4 % des Bilds). Quelle: Unity Cinemachine ThirdPersonFollow 2023 — Camera Radius hält die Kamera frei vom Hindernis
    const B = { augeM: 1.5, saumBodenM: 0.3, hebGrad: [0, 10, 20, 30] };
    const bodenFrei = (P, C) => {
        if (typeof o.boden !== "function") return true;
        for (let i = 0; i <= 8; i++) {
            const t = i / 10, [x, y, z] = [0, 1, 2].map((j) => P[j] + t * (C[j] - P[j])); // prettier-ignore
            const g = Number(o.boden(x, z));
            if (Number.isFinite(g) && y - g < (i === 0 ? B.augeM : B.saumBodenM)) return false;
        }
        return true;
    };
    let el = el0;
    // je Drehung: Richtung zum Auge, Abstand aus den Ecken, Strecke gegen die Bau-Kisten (die Kiste um die Mitte selbst zählt nie)
    const stelle = (az) => {
        const D = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
        const r = [D[2], 0, -D[0]].map((v) => v / Math.hypot(D[0], D[2])); // rechts = Blick × oben, Blick = -D
        const u = [D[1] * r[2] - D[2] * r[1], D[2] * r[0] - D[0] * r[2], D[0] * r[1] - D[1] * r[0]].map((v) => -v);
        let d = d0;
        for (const p of ecken) {
            const q = [p[0] - C[0], p[1] - C[1], p[2] - C[2]];
            const w = q[0] * D[0] + q[1] * D[1] + q[2] * D[2];
            const x = Math.abs(q[0] * r[0] + q[2] * r[2]), y = Math.abs(q[0] * u[0] + q[1] * u[1] + q[2] * u[2]); // prettier-ignore
            d = Math.max(d, w + x / (R.rand * tH), w + y / (R.rand * tV));
        }
        const P = [C[0] + D[0] * d, C[1] + D[1] * d, C[2] + D[2] * d];
        const sperrt = (b) => {
            const [bc, bs] = [Math.cos(b.phi || 0), Math.sin(b.phi || 0)];
            const loc = (x, z) => [(x - b.cx) * bc - (z - b.cz) * bs, (x - b.cx) * bs + (z - b.cz) * bc];
            const [ex, ez] = [b.ex + R.saumM, b.ez + R.saumM];
            const [m, q] = [loc(C[0], C[2]), loc(P[0], P[2])];
            if (Math.abs(m[0]) < b.ex && Math.abs(m[1]) < b.ez) return false;
            let [t0s, t1s] = [0, 1];
            for (const [p0, dp, h] of [[q[0], m[0] - q[0], ex], [q[1], m[1] - q[1], ez]]) {
                if (Math.abs(dp) < 1e-9) { if (Math.abs(p0) > h) return false; continue; } // prettier-ignore
                const [ta, tb] = [(-h - p0) / dp, (h - p0) / dp].sort((x1, x2) => x1 - x2);
                [t0s, t1s] = [Math.max(t0s, ta), Math.min(t1s, tb)];
                if (t0s > t1s) return false;
            }
            return true;
        };
        const sperre = (o.bauten || []).find(sperrt) || (!bodenFrei(P, C) && { boden: true });
        return { P, d, sperre };
    };
    let [dreh, heb, st] = [0, 0, null];
    for (const h of B.hebGrad) {
        el = Math.min(el0 + (h * Math.PI) / 180, (80 * Math.PI) / 180);
        let [dr, s] = [0, stelle(az0)];
        for (let g = R.schrittGrad; s.sperre && g <= 180; g += R.schrittGrad) {
            const z = [g, -g].map((x) => [x, stelle(az0 + (x * Math.PI) / 180)]).find(([, v]) => !v.sperre);
            if (z) [dr, s] = z;
        }
        if (!st || (st.sperre && !s.sperre)) [dreh, heb, st] = [dr, h, s];
        if (!s.sperre) break;
    }
    // DIE MITTE, WIE DAS AUGE SIE SIEHT (A77): von oben geblickt rückt die perspektivische Kiste unter die Mitte des Rahmens (das
    // Motorrad bei 19,5°: 56 % der Höhe) — Auge und Ziel gleiten gemeinsam in der Bildebene (Abstand, Höhenwinkel und Drehung bleiben),
    // bis die Kiste senkrecht mittig steht. Quelle: Amazon Seller Central 2024 — das Produkt zentriert, 85 % des Rahmens
    const [P, L] = [st.P.slice(), C.slice()];
    const f = [0, 1, 2].map((i) => (C[i] - st.P[i]) / st.d);
    const rr = [-f[2], 0, f[0]].map((v) => v / Math.hypot(f[0], f[2]));
    const uu = [rr[1] * f[2] - rr[2] * f[1], rr[2] * f[0] - rr[0] * f[2], rr[0] * f[1] - rr[1] * f[0]];
    for (let i = 0; i < 3; i++) {
        let [ob, un] = [-Infinity, Infinity];
        for (const p of ecken) {
            const v = [p[0] - P[0], p[1] - P[1], p[2] - P[2]];
            const y = (v[0] * uu[0] + v[1] * uu[1] + v[2] * uu[2]) / ((v[0] * f[0] + v[1] * f[1] + v[2] * f[2]) * tV);
            [ob, un] = [Math.max(ob, y), Math.min(un, y)];
        }
        const sm = ((ob + un) / 2) * st.d * tV;
        for (let j = 0; j < 3; j++) [P[j], L[j]] = [P[j] + uu[j] * sm, L[j] + uu[j] * sm];
    }
    const pose = { px: P[0], py: P[1], pz: P[2], lx: L[0], ly: L[1], lz: L[2], fov: (2 * Math.atan(tV) * 180) / Math.PI };
    for (const q in pose) pose[q] = +pose[q].toFixed(2);
    return Object.assign(pose, { dreh, heb, weit: +(st.d / d0).toFixed(3), frei: !st.sperre, ...(st.sperre && st.sperre.boden && { boden: "verdeckt" }), kiste, punkte: ecken.map((p) => p.map((v) => +v.toFixed(2))) }); // prettier-ignore
};
// A81 DER SPIELER STEHT HINTER DER KAMERA (rein, O(Bauten)): bis hier trat er auf die xz-Lage des Auges, sein Leib stand im Bild
// (platz3 12.12.: 84,7 % und 100 % des Bilds) — jetzt `hinterM` hinter dem Auge auf der Achse Werk → Auge, außerhalb jeder Bau-Kiste
// (sonst 45° und 90° zur Seite). Quelle: Unity Cinemachine ThirdPersonFollow 2023 — Kamera 2 m hinter der Hand, das Ziel nie Verdecker;
// der Griff von Hand trug 2,7 m (koordinator-a76b-vorher-nah.png)
const WERK_SPIELER = Object.freeze({ hinterM: 2.7, saumM: 0.6 });
const werkSpielerStand = function (pose, bauten = []) {
    const S = { hinterM: 2.7, saumM: 0.6 }; // = WERK_SPIELER (die Funktion reist als Text in die Seite)
    const [hx, hz] = [pose.px - pose.lx, pose.pz - pose.lz];
    const n = Math.hypot(hx, hz) || 1;
    const drin = (x, z) =>
        bauten.some((b) => {
            const [c, s] = [Math.cos(b.phi || 0), Math.sin(b.phi || 0)];
            const [u, v] = [(x - b.cx) * c - (z - b.cz) * s, (x - b.cx) * s + (z - b.cz) * c];
            return Math.abs(u) < b.ex + S.saumM && Math.abs(v) < b.ez + S.saumM;
        });
    for (const g of [0, 45, -45, 90, -90]) {
        const w = Math.atan2(hx / n, hz / n) + (g * Math.PI) / 180;
        const [x, z] = [pose.px + Math.sin(w) * S.hinterM, pose.pz + Math.cos(w) * S.hinterM];
        if (!drin(x, z)) return { x: +x.toFixed(2), z: +z.toFixed(2), seitGrad: g };
    }
    return { x: +(pose.px + (hx / n) * S.hinterM).toFixed(2), z: +(pose.pz + (hz / n) * S.hinterM).toFixed(2), seitGrad: 0, imBau: true }; // prettier-ignore
};
// DER NERV DES STANDS (rein, O(1)): der Spieler (Kopf 1,7 m über seinem Fuß) steht nie vor dem Auge im Bildwinkel — sonst Wert
// vorher → jetzt beim Namen; `spieler` = [x, y, z] des Fußes, wie die Welt ihn trägt
const werkSpielerHaelt = function (pose, spieler, aspect = 16 / 9) {
    if (!pose || !Array.isArray(spieler)) return null;
    const f = [pose.lx - pose.px, pose.ly - pose.py, pose.lz - pose.pz];
    const fn = Math.hypot(...f) || 1;
    let vor = -Infinity, imBild = false; // prettier-ignore
    // das Auge über dem Leib (Kapsel 0,6 m um die Achse, Fuß bis 2,6 m: Kopf 1,8 m und die Nähe der Linse): der Leib füllt das
    // Bild (84,7 % und 100 % am 12.12., das Auge stand 2,1 m über dem Fuß)
    if (Math.hypot(spieler[0] - pose.px, spieler[2] - pose.pz) < 0.6 && pose.py > spieler[1] - 0.2 && pose.py < spieler[1] + 2.6) (imBild = true), (vor = 0); // prettier-ignore
    for (const h of [0.2, 1.0, 1.7]) {
        const v = [spieler[0] - pose.px, spieler[1] + h - pose.py, spieler[2] - pose.pz];
        const t = (v[0] * f[0] + v[1] * f[1] + v[2] * f[2]) / fn;
        vor = Math.max(vor, t);
        if (t <= 0.05) continue;
        const quer = Math.sqrt(Math.max(0, v[0] * v[0] + v[1] * v[1] + v[2] * v[2] - t * t));
        const tV = Math.tan(((pose.fov || 36) * Math.PI) / 360);
        if (quer / t < tV * Math.max(1, aspect) + 0.4 / t) imBild = true;
    }
    if (!imBild) return null;
    return { ort: "werkSpielerStand", vorher: `Spieler ${WERK_SPIELER.hinterM} m hinter dem Auge, nicht im Bildwinkel`, jetzt: `Spieler ${vor.toFixed(2)} m vor dem Auge im Bildwinkel (Fuß ${spieler.map((q) => q.toFixed(1)).join(" ")})`, schwelle: "0 % Leib im Bild (Cinemachine 2023: das Ziel nie Verdecker)", taeter: "werkbank-portraet-setzen.cjs werkSpielerStand · werkbank-starte.cjs /schau" }; // prettier-ignore
};
// A81 DIE FESTE POSE, DIE DIE WELT NICHT NIMMT (rein): verlangt der Rufer ein Auge und schießt das Bild ein anderes (die Blick-Wahl
// rückte es um), steht das Bild ROT mit verlangt ↔ genommen — bis hier ging das still (verlangt 17,6 87,7 −2,2 → 12,69 97,41 −0,67)
const POSE_TOL_M = 0.5;
const poseGenommen = function (verlangt, genommen, tolM = POSE_TOL_M) {
    if (!Array.isArray(verlangt) || !Array.isArray(genommen) || verlangt.length < 3 || genommen.length < 3) return null;
    if (![...verlangt, ...genommen].slice(0, 6).every((v) => Number.isFinite(+v))) return null;
    const dm = Math.hypot(genommen[0] - verlangt[0], genommen[1] - verlangt[1], genommen[2] - verlangt[2]);
    if (dm <= tolM) return null;
    const f = (p) => p.slice(0, 3).map((v) => (+v).toFixed(2)).join(" ");
    return { feld: "pose.genommen", schluessel: "pose.genommen", grund: `feste Pose nicht genommen: verlangt Auge ${f(verlangt)} → genommen ${f(genommen)} (${dm.toFixed(2)} m, Schwelle ${tolM} m; \`--wahl n\` lässt die Blick-Wahl umsetzen)` }; // prettier-ignore
};
// DIE GESTALT DESSEN, WAS DIE WELT ZEICHNET (A77, rein, O(Ecken · Richtungen), ohne THREE): jedes sichtbare Netz unter dem Werk (Mesh und
// Instanz, die Kette seiner Vorfahren sichtbar, sein Stoff sichtbar, nie Sprite, Linie, Punkt, Licht), seine ECKEN durch matrixWorld (je
// Instanz mal ihrer Matrix) — nie Box3.setFromObject: sie zählt Verborgenes mit (Passagiere, Fernform, Glanz). Zurück kommen die STÜTZPUNKTE
// der Gestalt: je Richtung einer Fibonacci-Kugel die äußerste gezeichnete Ecke (`WERK_GESTALT.richtungen`) — ihr Bild ist der Umriss, den
// das Bild trägt, nie die Kiste um ihn (A77: die Kiste des Motorrads rückte seine Gestalt auf 65 % der Höhe, die leeren Ecken über Sattel
// und Lenker standen oben im Rahmen). Quelle: Amazon Seller Central 2024 — das Produkt mittig auf beiden Achsen; die optische Mitte ist die
// der Gestalt, nie die der Kiste. Punkte in der Welt oder null (leer, < 4 Stützen, ≥ 60 m). Eine Geometrie ohne Ecken zählt ihre Kiste
// (die Zahlen stehen im Kopf der Funktion: sie reist als Text in die Seite und trägt sie mit)
const werkKiste = function (wurzel, grenzeM = 60, G = { richtungen: 128, eckenMax: 400000 }) {
    for (let q = wurzel; q; q = q.parent) if (q.visible === false) return null;
    const RI = [];
    for (let i = 0; i < G.richtungen; i++) {
        const y = 1 - (2 * i + 1) / G.richtungen, s = Math.sqrt(1 - y * y), a = i * 2.399963229728653; // prettier-ignore
        RI.push([Math.cos(a) * s, y, Math.sin(a) * s]);
    }
    const best = RI.map(() => -Infinity), wo = RI.map(() => null); // prettier-ignore
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; // prettier-ignore
    const mal = (a, b) => { const o = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) o[j * 4 + i] = a[i] * b[j * 4] + a[4 + i] * b[j * 4 + 1] + a[8 + i] * b[j * 4 + 2] + a[12 + i] * b[j * 4 + 3]; return o; }; // prettier-ignore
    const stuetze = (m, x, y, z) => {
        const p = [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]]; // prettier-ignore
        for (let i = 0; i < 3; i++) [lo[i], hi[i]] = [Math.min(lo[i], p[i]), Math.max(hi[i], p[i])];
        for (let k = 0; k < RI.length; k++) {
            const d = RI[k][0] * p[0] + RI[k][1] * p[1] + RI[k][2] * p[2];
            if (d > best[k]) [best[k], wo[k]] = [d, p];
        }
    };
    const unsichtbar = (mt) => !mt || mt.visible === false || (mt.transparent === true && mt.opacity === 0);
    const netze = [];
    const geh = (o) => {
        if (!o || o.visible === false) return;
        const g = o.isMesh && !o.isSprite ? o.geometry : null;
        const stoffDa = !o.material || !(Array.isArray(o.material) ? o.material.every(unsichtbar) : unsichtbar(o.material));
        if (g && o.matrixWorld && stoffDa) {
            const M = o.matrixWorld.elements;
            const Ms = o.isInstancedMesh && o.instanceMatrix ? Array.from({ length: Math.min(o.count, 4096) }, (_, i) => mal(M, Array.prototype.slice.call(o.instanceMatrix.array, i * 16, i * 16 + 16))) : [M]; // prettier-ignore
            netze.push({ g, Ms });
        }
        for (const k of o.children || []) geh(k);
    };
    geh(wurzel);
    const summe = netze.reduce((s, n) => s + ((n.g.attributes && n.g.attributes.position && n.g.attributes.position.count) || 8) * n.Ms.length, 0); // prettier-ignore
    const schritt = Math.max(1, Math.ceil(summe / G.eckenMax));
    for (const { g, Ms } of netze) {
        const pa = g.attributes && g.attributes.position;
        if (pa && pa.count > 0) {
            const lies = typeof pa.getX === "function" ? (i) => [pa.getX(i), pa.getY(i), pa.getZ(i)] : (i) => [pa.array[i * (pa.itemSize || 3)], pa.array[i * (pa.itemSize || 3) + 1], pa.array[i * (pa.itemSize || 3) + 2]]; // prettier-ignore
            for (const m of Ms) for (let i = 0; i < pa.count; i += schritt) stuetze(m, ...lies(i));
            continue;
        }
        if (!g.boundingBox && typeof g.computeBoundingBox === "function") g.computeBoundingBox();
        const bb = g.boundingBox;
        if (bb && Number.isFinite(bb.min.x) && Number.isFinite(bb.max.x)) for (const m of Ms) for (const x of [bb.min.x, bb.max.x]) for (const y of [bb.min.y, bb.max.y]) for (const z of [bb.min.z, bb.max.z]) stuetze(m, x, y, z); // prettier-ignore
    }
    if (!(hi[0] >= lo[0]) || Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) >= grenzeM) return null;
    const punkte = [...new Map(wo.filter(Boolean).map((p) => [p.map((v) => v.toFixed(3)).join(","), p])).values()];
    return punkte.length >= 4 ? punkte : null;
};
// DIE MITTE AM GENOMMENEN BILD (A77, rein, O(Punkte)): die Gestalt-Punkte der Pose der Schau durch die Kamera, die das Bild schoss
// (`abnahme.pose`: kamera, blick, fov senkrecht · die Leinwand W:H) — bis hier las der Nerv die verlangte Pose, an der das Bild 65 % trug
// und der Nerv schwieg; null, wenn die Mitte im Band steht, sonst der Riss mit Wert vorher → jetzt
const werkBildMitteHaelt = function (kamera, blick, fov, aspect, punkte) {
    if (!Array.isArray(kamera) || !Array.isArray(blick) || !Array.isArray(punkte) || punkte.length < 4) return null;
    const pose = { px: +kamera[0], py: +kamera[1], pz: +kamera[2], lx: +kamera[0] + +blick[0], ly: +kamera[1] + +blick[1], lz: +kamera[2] + +blick[2], fov: Number(fov) || 36, punkte }; // prettier-ignore
    const ra = werkImRahmen(pose, aspect);
    if (ra.mitte == null || (Math.abs(ra.mitte - WERK_RAHMEN.mitte) <= WERK_RAHMEN.mitteBand && ra.drin === ra.von)) return { rahmen: ra, riss: null };
    return { rahmen: ra, riss: { ort: "werkBildMitteHaelt", vorher: `Mitte ${WERK_RAHMEN.mitte} % · ${ra.von} von ${ra.von} Stützen`, jetzt: `Mitte ${ra.mitte} % · ${ra.drin} von ${ra.von} Stützen (|ndc| ${ra.max})`, schwelle: `Mitte ${WERK_RAHMEN.mitte} ± ${WERK_RAHMEN.mitteBand} % der Höhe am genommenen Bild (Amazon Seller Central 2024: zentriert, 85 % Füllung) · |ndc| ≤ ${WERK_RAHMEN.pruef}`, taeter: "werkbank-portraet-setzen.cjs werkKiste · werkBuehnePose" } }; // prettier-ignore
};
// WIE VIEL VOM WERK DER RAHMEN TRÄGT (rein, O(Punkte)): die Stützen der Gestalt (`pose.punkte`, werkKiste) durch die Pose projiziert — drin, wenn |ndc| ≤ 0,95 (das Maß
// der Abnahme, kamera-nah.cjs `drin`); max ist die größte |ndc|, ein Rand außerhalb > 1; mitte ist die Mitte der Kiste im Bild senkrecht in %
// der Höhe von oben (A77: 50 = die Mitte des Rahmens; die Bühne vom 12.12. ohne Ort trug 75 %, das untere Drittel)
const werkImRahmen = function (pose, aspect) {
    const P = (pose && pose.punkte) || [];
    const f0 = [pose.lx - pose.px, pose.ly - pose.py, pose.lz - pose.pz];
    const fl = Math.hypot(...f0), f = f0.map((v) => v / fl); // prettier-ignore
    const r = [-f[2], 0, f[0]].map((v) => v / Math.hypot(f[0], f[2]));
    const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
    const tV = Math.tan(((pose.fov || 36) * Math.PI) / 360), tH = tV * (Number(aspect) || 16 / 9); // prettier-ignore
    let [drin, max, oben, unten] = [0, 0, -Infinity, Infinity];
    for (const p of P) {
        const v = [p[0] - pose.px, p[1] - pose.py, p[2] - pose.pz];
        const z = v[0] * f[0] + v[1] * f[1] + v[2] * f[2];
        const y = z <= 0 ? NaN : (v[0] * u[0] + v[1] * u[1] + v[2] * u[2]) / (z * tV);
        const m = z <= 0 ? Infinity : Math.max(Math.abs(v[0] * r[0] + v[2] * r[2]) / (z * tH), Math.abs(y)); // prettier-ignore
        if (m <= WERK_RAHMEN.pruef) drin++;
        max = Math.max(max, m);
        if (Number.isFinite(y)) [oben, unten] = [Math.max(oben, y), Math.min(unten, y)];
    }
    const mitte = Number.isFinite(oben) ? +((1 - (oben + unten) / 2) * 50).toFixed(1) : null;
    return { drin, von: P.length, max: +max.toFixed(3), mitte };
};
// DER NERV DER POSE (rein, O(8)): der Höhenwinkel wie in der Bühne (± 0,5°), der Abstand wie in der Bühne mal dem Faktor, den der Rahmen
// verlangte (`weit`, ± 2 %), und jede Ecke der Kiste im Rahmen; bricht er, nennt er Wert vorher → jetzt, sonst null
const werkBuehneHaelt = function (pose, buehne, scale = 1, aspect = 16 / 9) {
    const k = buehne && buehne.kamera;
    if (!pose || !k) return null;
    const d0 = Math.hypot(k.ort[0] - k.ziel[0], k.ort[1] - k.ziel[1], k.ort[2] - k.ziel[2]) * scale * (pose.weit || 1);
    const d1 = Math.hypot(pose.px - pose.lx, pose.py - pose.ly, pose.pz - pose.lz);
    const el = (dy, d) => (Math.asin(dy / d) * 180) / Math.PI;
    const [e0, e1] = [Math.min(el((k.ort[1] - k.ziel[1]) * scale * (pose.weit || 1), d0) + (pose.heb || 0), 80), el(pose.py - pose.ly, d1)]; // die Hebung über den Boden (A81) zählt zum Soll
    const ra = pose.punkte ? werkImRahmen(pose, aspect) : { drin: 0, von: 0, max: 0, mitte: null };
    const mitteHaelt = ra.mitte == null || Math.abs(ra.mitte - WERK_RAHMEN.mitte) <= WERK_RAHMEN.mitteBand;
    if (Math.abs(d1 - d0) <= 0.02 * d0 && Math.abs(e1 - e0) <= 0.5 && ra.drin === ra.von && mitteHaelt) return null;
    return { ort: "werkBuehnePose", vorher: `${d0.toFixed(2)} m · ${e0.toFixed(1)}° · ${ra.von} von ${ra.von} Ecken · Mitte ${WERK_RAHMEN.mitte} %`, jetzt: `${d1.toFixed(2)} m · ${e1.toFixed(1)}° · ${ra.drin} von ${ra.von} Ecken (|ndc| ${ra.max}) · Mitte ${ra.mitte} %`, schwelle: `± 2 % · ± 0,5° (buehne.json) · |ndc| ≤ 0,95 (XNA 2007 Frame Selected) · Mitte ${WERK_RAHMEN.mitte} ± ${WERK_RAHMEN.mitteBand} % der Höhe (Amazon Seller Central 2024: zentriert, 85 % Füllung)`, taeter: "werkbank-portraet-setzen.cjs" }; // prettier-ignore
};
// das Ding der Schau als Text für die Seite: der Finder und seine Pose reisen als Bindungen mit (in Node dieselben Namen aus der lib)
const { leichnamDatieren, leichnamUhrHaelt, leichnamPose, leichnamPoseHaelt } = require("./lebewesen.cjs");
const SCHAU_DING_TEXT = `((LEBEWESEN, lebewesenPose, werkBuehnePose, werkKiste, werkSpielerStand, leichnamDatieren, leichnamUhrHaelt, leichnamPose, leichnamPoseHaelt) => ${SCHAU_DING})(${LEBEWESEN}, ${lebewesenPose}, ${werkBuehnePose}, ${werkKiste}, ${werkSpielerStand}, ${leichnamDatieren}, ${leichnamUhrHaelt}, ${leichnamPose}, ${leichnamPoseHaelt})`; // prettier-ignore
// DAS WARTEN DER SCHAU ENDET AM PLATEAU, NIE AM DECKEL (takt 13; Schöpfer 6.12.: „die stehen aktuell nur immer und schauen an die
// selbe wand“): die lebende Welt schließt „bauten“ an Daetert nie ganz (Hüllen 2, Leiber 8 stehen über Minuten), und jede Schau
// wartete hin wie zurück ihren Deckel von 90 s ab — 11 Schauen am 6.12.: 62–201 s, die Spitzen 183 · 192 · 201 s genau zwei Deckel
// plus Bild. Eine Stufe TRÄGT, sobald sie leer ist oder seit `ruheMs` kein neues Minimum ihres Offenen kam (die Welt baut, was das
// Auge sieht, und arbeitet danach im Hintergrund weiter; die Antwort nennt, was offen blieb). `mem` je Stufe { min, seit }, `zahlen`
// das Offene jetzt → die Stufen, auf die noch zu warten ist. Band: Epic, UE5 World Partition (Streaming Source: „IsStreamingCompleted“
// gibt das Ziel frei, sobald die Zellen im Ladekreis stehen — nicht, wenn die ganze Welt ruht); Cerny (Sony, Wired 2019) Schnellreise
// 15 s → 0,8 s. Läuft in der Seite (als Text, wie SCHAU_DING) und im Selbsttest
const SCHAU_RUHE_MS = 8000;
// DIE RUHE KOMMT AUS DEM DECKEL (platz3 A162, 16.12.): die Reise wartet mit Deckel 8 s (`WEGE_BAND.warteS`) — die Ruhe von 8 s war
// gleich dem Deckel, das Plateau trug an der Reise also nie, jede Restzahl (bauten 73) kostete den ganzen Deckel hin UND zurück, die
// Kette stand fest bei ≈ 21 s. Die Ruhe ist ein Viertel des Deckels, höchstens SCHAU_RUHE_MS (Nielsen 1993: 1 s hält den Fluss, 10 s
// die Aufmerksamkeit; Cerny 2019 Schnellreise 0,8 s) → an der Reise 2 s, an der Schau mit 90 s unverändert 8 s
const schauRuheMs = (deckelMs) => Math.max(500, Math.min(SCHAU_RUHE_MS, Math.round((Number(deckelMs) || 0) / 4)));
const SCHAU_RUHT =function (mem, zahlen, jetzt, ruheMs) {
    const offen = [];
    for (const k in zahlen) {
        const n = zahlen[k] | 0;
        const m = mem[k] || (mem[k] = { min: Infinity, max: -1, seit: jetzt });
        // WÄCHST das Offene über seine Spitze, entdeckt die Welt noch Arbeit — die Ruhe beginnt am neuen Gipfel, das Minimum zählt von
        // ihm (Akt 580, 6.12. 20:26 an Nami: der Boden stieg nach dem Sprung von wenigen auf 60 Offene, das Minimum blieb unten, und das
        // Plateau trug nach 9,5 s mit Boden 60 · Bauten 86 offen); öffnet eine leere Stufe wieder (der Wald plant erst nach dem Boden),
        // beginnt ihre Ruhe ebenso neu
        if (n > m.max || (n > 0 && m.min === 0)) [m.max, m.min, m.seit] = [n, n, jetzt];
        else if (n < m.min) [m.min, m.seit] = [n, jetzt];
        if (n > 0 && jetzt - m.seit < ruheMs) offen.push(k);
    }
    return offen;
};
// DER ORT DES BILDS (rein, takt 13; 6.12. 18:06 und 18:13 nahm `schau -54 -181 --ziel "wagen 11" -- schirm` zweimal das Bild bei
// −20,6 −3,0 mit dem Blick des Markts — der Wagen stand hinter dem Auge, der Kopf des Schirms nannte −54 −181): das Auge `auge`
// [x, y, z], sein Blick `vorn` (Einheit, oder null: das Auge steht am Ort), das Ziel `ziel` [x, y, z] — ein Auge weiter als `grenzeM`
// vom Ziel oder ein Ziel außerhalb des halben Bildwinkels `halbGrad` ist ein WURF, kein Bild
const schauOrt = ({ auge, vorn, ziel, grenzeM, halbGrad = 30 }) => {
    const [dx, dy, dz] = [ziel[0] - auge[0], (ziel[1] ?? auge[1]) - auge[1], ziel[2] - auge[2]];
    const abstandM = +Math.hypot(dx, dz).toFixed(1);
    const d = Math.hypot(dx, dy, dz);
    const blickGrad = vorn && d > 1 ? +((Math.acos(Math.max(-1, Math.min(1, (vorn[0] * dx + vorn[1] * dy + vorn[2] * dz) / d))) * 180) / Math.PI).toFixed(1) : null; // prettier-ignore
    const wurf = abstandM > grenzeM ? `das Auge steht ${abstandM} m vom Ziel (erlaubt ${grenzeM} m)` : blickGrad != null && blickGrad > halbGrad ? `das Ziel liegt ${blickGrad}° neben dem Blick (Bildwinkel ±${halbGrad}°)` : null; // prettier-ignore
    return { auge: auge.map((v) => +v.toFixed(1)), ziel: [ziel[0], ziel[2]].map((v) => +v.toFixed(1)), abstandM, blickGrad, ...(wurf && { wurf }) };
};
// DIE GLIEDER DER SCHAU (rein): die Sekunden je Glied in EINER Zeile — „hin 3,0 · warten 12,1 · am Ding … · bild 6,2 · zurück 2,3 ·
// warten 8,4 = 32,0 s“
const schauGlieder = (aus) => {
    const g = [["hin", aus.hin, "umstellenS"], ["warten", aus.hin, "wartS"], ["am Ding", aus.nah, "umstellenS"], ["warten", aus.nah, "wartS"], [aus.innenWeg || "innen", aus, "innenS"], ["zurück", aus.zurueck, "umstellenS"], ["warten", aus.zurueck, "wartS"]]; // prettier-ignore
    return g.filter(([, x, k]) => x && Number.isFinite(x[k])).map(([n, x, k]) => `${n} ${x[k]}`).join(" · ") + ` = ${aus.schauS} s`;
};
// WAS DIE ANKUNFT HIELT (rein; ankunft1): je Stufe der Term, der sie zuletzt offen hielt, mit Sekunde, Meistem und Halter
// (`_ankunftStufenBild` → `halter`, stamm/dirigent-takt.js `_ankunftHalter`) — eine Zeile je Stufe
const schauHalter = (x) =>
    Object.entries((x && x.ankunft && x.ankunft.halter) || {}).map(([k, h]) => `hielt ${k}: ${h.term} bis ${h.s} s (max ${h.max}) — ${h.halter}${h.beimMeisten ? ` · beim Meisten: ${h.beimMeisten}` : ""}`); // prettier-ignore
// DER VERLAUF DER GLIEDER (rein; ankunft3): je Term mit Glied (`pflanzung.plan` · `.gang` · `.saat` · `.gesetzt`, stamm/dirigent-takt.js
// `ANKUNFT_VERLAUF`) seine Zahl über die Sekunden in EINER Zeile, höchstens `n` Proben gleich verteilt, die letzte immer —
// „pflanzung.gesetzt 940 @4 · 600 @10 · 0 @22“: welches Glied die Stufe wie lange hielt
const schauVerlauf = (x, n = 10) =>
    Object.entries((x && x.ankunft && x.ankunft.verlauf) || {})
        .filter(([k, v]) => k.includes(".") && v.length)
        .map(([k, v]) => {
            const w = v.length <= n ? v : Array.from({ length: n }, (_, i) => v[Math.round((i * (v.length - 1)) / (n - 1))]);
            return `${k} ${w.map(([s, z]) => `${z} @${s}`).join(" · ")}`;
        });
// WAS DER GEHALTENE ORT HÄLT UND WAS DIE ANKÜNFTE DAVOR KOSTETEN (rein; ankunft2): `_ankunftStufenBild` → `gehalten`
// (stamm/gelaende-fern.js `_stromHaltBild`: je Buch, was nur um den Halt steht, in MB) und `letzte` (die früheren Ankünfte mit Art,
// steht oder abgelöst, und dem Term, der ihre Stufen hielt) — je eine Zeile; ohne Halt und ohne Gedächtnis keine
const ankunftGedaechtnis = (A) => {
    if (!A) return [];
    const z = [];
    const G = A.gehalten;
    if (G) z.push(`hält ${G.ort.join(" ")} (${G.art}, noch ${G.restS} s): ${Object.entries(G.je || {}).map(([b, v]) => `${b} ${Object.entries(v).map(([k, n]) => (k === "mb" ? `${n} MB` : `${n} ${k}`)).join(" ")}`).join(" · ")} = ${G.mb} MB`); // prettier-ignore
    for (const L of A.letzte || []) z.push(`davor ${L.art}${L.was ? ` ${L.was}` : ""} ${L.um.slice(11, 19)} an ${L.ort.join(" ")}: ${L.steht != null ? `steht ${L.steht} s` : L.abgeloest != null ? `abgelöst nach ${L.abgeloest} s` : "offen"}${Object.keys(L.hielt || {}).length ? ` · hielt ${Object.entries(L.hielt).map(([k, v]) => `${k} ${v}`).join(", ")}` : ""}`); // prettier-ignore
    return z;
};
// WAS DIE REISE DAS HEIM KOSTETE (rein; ankunft7): `_stromHeim` (stamm/gelaende-fern.js) nach der Rückkehr, vor dem Lassen des
// Halts — gleiche Objekte am Heim sind gehalten, neue neu gebaut — und der Speicher an den Ankünften (die höchste gehaltene Lesung
// mit ihrem Halter) in EINER Zeile: „Heim gehalten 128 von 128 Bauten · neu gebaut 0 · Leiber 25 → 25 (gehalten 25) · Speicher
// höchstens 1 720 MB (hin)“; ohne Heim-Bild die Zeile beim Namen
const schauHeim = (o) => {
    if (!o) return null;
    const H = o.heimHalt;
    const kopf = !H ? "Heim ungezählt (der Halt trug kein Heim-Bild — die Welt trägt `_stromHeim` nicht)" : H.fehlt ? `Heim ungezählt: ${H.fehlt}` : `Heim gehalten ${H.bauten.gehalten} von ${H.bauten.vorher} Bauten · neu gebaut ${H.bauten.neu} · Leiber ${H.leiber.vorher} → ${H.leiber.jetzt} (gehalten ${H.leiber.gehalten}) im Ring ${H.r} m`; // prettier-ignore
    const lesungen = [["hin", o.hin && o.hin.speicher], ["zurück", o.zurueck && o.zurueck.speicher]].flatMap(([w, s]) => (s ? [[w, s.vorMb], [w, s.nachMb]] : [])).filter(([, mb]) => Number.isFinite(mb)); // prettier-ignore
    const spitze = lesungen.reduce((a, b) => (b[1] > a[1] ? b : a), ["", -Infinity]);
    return kopf + (lesungen.length ? ` · Speicher höchstens ${spitze[1]} MB (${spitze[0]})` : "");
};
// DIE ANTWORT DER SCHAU AM RUFER (`schau`, und `umstellen` eines Machers wie ein fernes `bild`, die die Tür als Schau fährt) → true bei ROT
function schauDruck(o, innenName) {
    // je Stufe ihre Sekunde, dazu der Blick (`steht`) getrennt vom Ring (`rundum`, ankunft3)
    const stufen = (x) => [...Object.entries((x.ankunft && x.ankunft.stufen) || {}).map(([k, v]) => `${k} ${v == null ? "offen" : v + " s"}`), ...(x.ankunft && "rundum" in x.ankunft ? [`Blick steht ${x.ankunft.steht == null ? "offen" : x.ankunft.steht + " s"}`, `rundum ${x.ankunft.rundum == null ? "offen" : x.ankunft.rundum + " s"}`] : [])].join(" · "); // prettier-ignore
    const offen = (x) => (x.ankunft && x.ankunft.offen && Object.keys(x.ankunft.offen).length ? ` · trägt mit offen ${Object.entries(x.ankunft.offen).map(([k, n]) => `${k} ${n}`).join(", ")}${x.ankunft.deckel ? " (DECKEL)" : ""}` : ""); // prettier-ignore
    const zeile = (w, x) => x ? `${w}: umstellen ${x.umstellenS} s${Number.isFinite(x.wartS) ? ` · gewartet ${x.wartS} s${offen(x)}` : ""} · Uhr der Ankunft: ${x.ankunft ? stufen(x) || "keine" : "ohne Uhr"}${x.ankunft && x.ankunft.leben != null ? ` · Leben ${x.ankunft.leben}` : ""}${x.speicher ? ` · Speicher ${x.speicher.vorMb} → ${x.speicher.nachMb} MB${x.speicher.rueckkehr ? ` (Rest ${x.speicher.rueckkehr.restMb} MB${x.speicher.rueckkehr.halter ? ` — ${x.speicher.rueckkehr.halter.zeile}` : ""})` : ""}${x.speicher.knoten && x.speicher.knoten.length ? ` · Netz-Knoten ${x.speicher.knoten.map((k) => `${k.name} ${k.summe}${k.erneuert ? ` (${k.erneuert}× neu)` : ""}`).join(" · ")}` : ""}` : ""}` : `${w}: —`; // prettier-ignore
    console.log(`SCHAU ${o.autor || ""} ${o.heim} → ${o.ziel} → ${o.heim} in ${o.schauS} s — ${o.glieder || "ohne Glieder"}`);
    if (o.umstellen) console.log("  " + o.umstellen);
    console.log("  " + zeile("hin", o.hin));
    for (const h of [...schauHalter(o.hin), ...schauVerlauf(o.hin)]) console.log("    " + h);
    if (o.nah) console.log("  " + zeile("am Ding", o.nah));
    const D = (o.nah && o.nah.ankunft && o.nah.ankunft.ding) || (o.hin && o.hin.ankunft && o.hin.ankunft.ding);
    if (D) console.log(`  ziel: ${D.name || o.ding} · ${D.fehler ? D.fehler : `${D.steht ? `steht ${D.dingS} s nach der Ankunft` : D.gezeichnet ? "gezeichnet, ohne feine Stufe" : "steht nicht"}${D.term ? ` · Term ${D.term}` : ""} · ${D.abstandM} m vom Spieler · Lage ${D.lage.join(" ")}${D.weg ? ` · Weg ${D.weg}` : ""}${D.fell != null ? ` · Fell ${D.fell ? "an" : "aus"}` : ""}${D.weitere ? ` · ${D.weitere} weitere` : ""}`}`); // prettier-ignore
    if (o.ort) console.log(`  ort: Auge ${o.ort.auge.join(" ")} · Ziel ${o.ort.ziel.join(" ")} · ${o.ort.abstandM} m${o.ort.blickGrad != null ? ` · ${o.ort.blickGrad}° neben dem Blick` : ""}${o.ort.wurf ? " · WURF" : " · am Ort"}${o.innen && o.innen.datei ? ` · Bild ${o.innen.datei}` : ""}`); // prettier-ignore
    // (A81) DAS BILD DER SCHAU REIST ZUM RUFER: die Hand nimmt nur ein Bild, das eine Zeile `BILD <pfad>` nennt (werkbank-tuer-uebergeben.cjs
    // `bildZ`) — bis hier stand das Bild am Werk nur als „Bild … (an OMEN)“ in der Zeile ort, und der Macher sah sein Werk nie (12.12.: 0 von 1)
    if (o.innen && typeof o.innen.datei === "string" && /\.(?:png|jpe?g)$/i.test(o.innen.datei)) console.log(`BILD ${o.innen.datei}`);
    console.log("  " + zeile("zurück", o.zurueck));
    console.log("  " + schauHeim(o));
    for (const h of schauHalter(o.zurueck)) console.log("    " + h);
    for (const h of ankunftGedaechtnis(o.zurueck && o.zurueck.ankunft)) console.log("    " + h);
    if (o.innen) console.log("  " + (innenName || o.innenWeg || "innen") + ": " + JSON.stringify(o.innen.ergebnis !== undefined ? o.innen.ergebnis : o.innen).slice(0, 2000)); // prettier-ignore
    const rot = [o.fehler, o.zurueckRot, o.innen && o.innen.fehler].filter(Boolean);
    for (const f of rot) console.log("  ROT: " + f);
    return rot.length > 0;
}

Object.assign(WERKBANK_NAMEN, { nervBefehl, portraetSetzen, portraet, SCHAU_NAH_M, SCHAU_DING, SCHAU_DING_TEXT, schauDingHaelt, schauDingSelbsttest, SCHAU_DING_NAH_M, werkBuehnePose, werkBuehneHaelt, werkImRahmen, werkKiste, werkBildMitteHaelt, WERK_RAHMEN, werkSpielerStand, werkSpielerHaelt, WERK_SPIELER, poseGenommen, POSE_TOL_M, SCHAU_RUHE_MS, schauRuheMs, SCHAU_RUHT, schauOrt, schauGlieder, schauHalter, schauVerlauf, ankunftGedaechtnis, schauHeim, schauDruck }); // prettier-ignore
module.exports = { binden: () => { ({ Absage, GL, LEBEWESEN, PORT, WERKBANK, bildLast, fs, gitKennung, gitRuf, hat, jsonLesen, lebewesenPose, nebenRuf, nervBefehlszeile, nervDateien, nervEigen, nervGlied, nervWo, nervZeilen, opt, path, pngDatei, root, rufe, sleep, zeitAblage } = WERKBANK_NAMEN); } }; // prettier-ignore
