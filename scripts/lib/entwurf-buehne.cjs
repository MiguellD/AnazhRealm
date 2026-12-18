"use strict";
// DIE BÜHNE DES FREIEN ENTWERFERS (platz53, A246 S9): EINE Adresse, unter der der Ordner des Entwerfers (im Heim, wo `entwurf hebe`
// ihn findet) UND die Bühne der Linie (worlds/huelle/skelett.html im Baum der Welt, `git config werkbank.weltbaum`) am selben Ursprung
// stehen. Bis hier lud die Seite unter dem Heim-Server und sprang auf dessen Bühne — die des Heims, hunderte Köpfe hinter der Linie;
// die Bühne der Linie unter einem anderen Port liest die Seite nicht (ein Lesen über den Port hinaus scheitert im Browser der Werkbank:
// „Failed to fetch“, 4 von 4 Proben). Fetch-Standard (WHATWG, §3.2.5): ein Ursprung ist Schema + Host + PORT — gleicher Ursprung heißt
// 0 Abweichung im Port, darum EIN Server mit beiden Wurzeln statt zweier Server und eines Sprungs.
const fs = require("fs");
const path = require("path");

// der Teil des Wegs, der dem Entwerfer gehört: er liest aus dem Heim zuerst, dann aus dem Baum der Welt (dort liegen die gehobenen Seiten)
const HEIM_WEG = "/artifacts/entwurf/";
const BUEHNE_PORT = 7883;

// reine Funktion: die Dateien, aus denen ein Weg gelesen wird, in ihrer Folge — das Heim zuerst nur für den Weg des Entwerfers
function wurzelnDesWegs(weg, { heim, baum }) {
    const p = path.posix.normalize(String(weg || "/"));
    if (p.includes("..")) return [];
    const imBaum = path.join(baum, p);
    return p.startsWith(HEIM_WEG) ? [path.join(heim, p), imBaum] : [imBaum];
}

// DER NERV (`heimZuerst`): der Weg des Entwerfers liest das Heim vor dem Baum, jeder andere Weg nie das Heim — gerissen hieße, die
// Bühne zeigte die gehobene statt der eben geschriebenen Seite (oder eine Datei des Heims statt der Linie)
function heimZuerst(heim, baum) {
    const a = wurzelnDesWegs(HEIM_WEG + "x/index.html", { heim, baum });
    const b = wurzelnDesWegs("/worlds/huelle/skelett.js", { heim, baum });
    return a.length === 2 && a[0].startsWith(path.resolve(heim)) && b.length === 1 && b[0].startsWith(path.resolve(baum)) ? 1 : 0;
}

// der Server: die Köpfe des echten Servers (scripts/lib/welt-boot.cjs `statikServer` → save-server.js `statischerKopf`), der Baum
// der Welt als Wurzel, das Heim als erste Wurzel des Entwerfer-Wegs (`wandle` liest dort zuerst)
function buehneDesEntwerfers({ heim, baum, port = BUEHNE_PORT }) {
    if (!heimZuerst(heim, baum)) throw new Error(`entwurf buehne: der Nerv heimZuerst riss (Heim ${heim} · Baum ${baum})`);
    const { statikServer } = require("./welt-boot.cjs");
    const wandle = (weg, roh) => {
        if (!weg.startsWith(HEIM_WEG)) return roh;
        for (const f of wurzelnDesWegs(weg, { heim, baum }))
            try {
                return fs.readFileSync(f);
            } catch {}
        return null;
    };
    return statikServer({ root: path.resolve(baum), start: "/worlds/huelle/skelett.html", wandle }).lausche(port);
}

// der Griff (`werkbank.cjs entwurf buehne`): der Baum der Welt aus der config, sonst dieser Baum; das Heim wie `entwurf hebe`
async function lausche(root) {
    const WB = require("./welt-boot.cjs");
    const heim = path.dirname(WB.klonOrt(root) || root);
    const baum = WB.klonWert(root, "werkbank.weltbaum") || root;
    const s = await buehneDesEntwerfers({ heim, baum });
    const k = (d) => require("child_process").spawnSync("git", ["-C", d, "rev-parse", "--short", "HEAD"], { encoding: "utf8" }).stdout.trim(); // prettier-ignore
    console.log(`BÜHNE DES ENTWERFERS http://localhost:${s.address().port}/artifacts/entwurf/<g>/index.html · die Bühne aus ${baum} (${k(baum)}) · der Ordner aus ${heim}${HEIM_WEG} · NERV heimZuerst ${heimZuerst(heim, baum)} (Soll 1)`); // prettier-ignore
    return s;
}

// die leere Seite (`entwurf-buehne.cjs neu <g>`): der Ordner des Entwerfers beginnt als Kopie der Vorlage der LINIE, im Heim, wo `entwurf
// hebe` ihn findet — nie über einen Ordner, der schon steht (im Heim oder auf der Linie) → { ordner, adresse } | { fehler }
const VORLAGE = "worlds/huelle/vorlage-entwurf/index.html";
function neueSeite(g, { heim, baum, port = BUEHNE_PORT }) {
    if (!/^[a-z0-9][a-z0-9-]{1,47}$/.test(String(g || ""))) return { fehler: `der Name „${g}“ — klein, Ziffern, Bindestrich, 2–48 Zeichen` };
    const ordner = path.join(heim, HEIM_WEG, g);
    for (const w of [ordner, path.join(baum, HEIM_WEG, g)]) if (fs.existsSync(w)) return { fehler: `der Ordner steht schon: ${w}` };
    fs.mkdirSync(ordner, { recursive: true });
    fs.copyFileSync(path.join(baum, VORLAGE), path.join(ordner, "index.html"));
    return { ordner, adresse: `http://localhost:${port}${HEIM_WEG}${g}/index.html` };
}

// Selbsttest: das Heim trägt die Seite und eine falsche Bühne, der Baum die echte Bühne und eine gehobene Seite
function buehneSelbsttest() {
    const os = require("os");
    const t = fs.mkdtempSync(path.join(os.tmpdir(), "buehne-"));
    const heim = path.join(t, "heim"),
        baum = path.join(t, "baum");
    const leg = (w, d, x) => (fs.mkdirSync(path.dirname(path.join(w, d)), { recursive: true }), fs.writeFileSync(path.join(w, d), x));
    leg(heim, "artifacts/entwurf/neu/index.html", "heim-neu");
    leg(baum, "artifacts/entwurf/neu/index.html", "baum-alt");
    leg(heim, "worlds/huelle/skelett.js", "heim-buehne");
    leg(baum, "worlds/huelle/skelett.js", "linie-buehne");
    leg(baum, VORLAGE, "vorlage-der-linie");
    const leer = neueSeite("stumpf", { heim, baum });
    const lies = (w) => {
        for (const f of wurzelnDesWegs(w, { heim, baum }))
            try {
                return fs.readFileSync(f, "utf8");
            } catch {}
        return null;
    };
    const r = [
        ["die Seite des Entwerfers aus dem Heim", lies("/artifacts/entwurf/neu/index.html") === "heim-neu"],
        ["die Bühne aus dem Baum der Welt", lies("/worlds/huelle/skelett.js") === "linie-buehne"],
        ["kein Weg über die Wurzel hinaus", wurzelnDesWegs("/artifacts/entwurf/../../x", { heim, baum }).every((f) => f.startsWith(t))],
        ["der Nerv still am heilen Gesetz", heimZuerst(heim, baum) === 1],
        ["die leere Seite ist die Vorlage der Linie, unter der Adresse", lies("/artifacts/entwurf/stumpf/index.html") === "vorlage-der-linie" && /:7883\/artifacts\/entwurf\/stumpf\/index\.html$/.test(leer.adresse || "")], // prettier-ignore
        ["nie über einen stehenden Ordner", !!neueSeite("stumpf", { heim, baum }).fehler && !!neueSeite("neu", { heim, baum }).fehler && !!neueSeite("../x", { heim, baum }).fehler], // prettier-ignore
    ];
    fs.rmSync(t, { recursive: true, force: true });
    return r;
}

// der Griff der leeren Seite (`werkbank.cjs entwurf neu <g>`): Heim und Baum der Welt wie `lausche`
function seiteGriff(root, g) {
    const WB = require("./welt-boot.cjs");
    const heim = path.dirname(WB.klonOrt(root) || root);
    const r = neueSeite(g, { heim, baum: WB.klonWert(root, "werkbank.weltbaum") || root });
    console.log(r.fehler ? `KEINE SEITE: ${r.fehler}` : `DEINE SEITE ${r.ordner}${path.sep}index.html · sieh sie unter ${r.adresse} (neun Felder: ?felder=1)`); // prettier-ignore
    return r;
}

module.exports = { HEIM_WEG, BUEHNE_PORT, VORLAGE, wurzelnDesWegs, heimZuerst, neueSeite, seiteGriff, buehneDesEntwerfers, lausche, buehneSelbsttest }; // prettier-ignore

if (require.main === module) {
    if (process.argv.includes("--selbsttest")) {
        const r = buehneSelbsttest();
        for (const [n, ok] of r) console.log(`${ok ? "OK  " : "ROT "} ${n}`);
        process.exitCode = r.every((x) => x[1]) ? 0 : 1;
    } else if (process.argv[2] === "neu") process.exitCode = seiteGriff(process.cwd(), process.argv[3]).fehler ? 1 : 0;
    else lausche(process.cwd());
}
