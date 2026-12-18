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
    ];
    fs.rmSync(t, { recursive: true, force: true });
    return r;
}

module.exports = { HEIM_WEG, BUEHNE_PORT, wurzelnDesWegs, heimZuerst, buehneDesEntwerfers, lausche, buehneSelbsttest };

if (require.main === module) {
    if (process.argv.includes("--selbsttest")) {
        const r = buehneSelbsttest();
        for (const [n, ok] of r) console.log(`${ok ? "OK  " : "ROT "} ${n}`);
        process.exitCode = r.every((x) => x[1]) ? 0 : 1;
    } else lausche(process.cwd());
}
