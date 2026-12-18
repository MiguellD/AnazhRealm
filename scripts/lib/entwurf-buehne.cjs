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

// DIE ABLAGE DER AUFNAHME (RFC 9110 §9.3.4: PUT legt die Darstellung an der Adresse ab, 201 Created für eine neue): reine Funktion —
// der Weg einer Datei der Aufnahme → ihr Platz im Ordner des Entwerfers im Heim, nur die fünf Dateien der Bühne (skelett.js
// AUFNAHME.ablage), nur in einen Ordner, der schon steht (`neu` legt ihn an) → Pfad | null
const ABLAGE = /^\/artifacts\/entwurf\/([a-z0-9][a-z0-9-]{1,47})\/(bild\.jpg|film\/film\.webm|film\/film\.jpg|film\/flug\.jpg|reihe\/felder\.jpg)$/; // prettier-ignore
function ablageOrt(weg, heim) {
    const m = ABLAGE.exec(String(weg || ""));
    if (!m) return null;
    const ordner = path.join(heim, HEIM_WEG, m[1]);
    return fs.existsSync(path.join(ordner, "index.html")) ? path.join(ordner, m[2]) : null;
}
const ABLAGE_MAX = 64 * 1024 * 1024; // ein Film von 10 s liegt bei ≈ 1–5 MB; mehr ist kein Bild der Bühne
function ablegen(req, res, heim) {
    const antwort = (code, o) => (res.writeHead(code, { "Content-Type": "application/json; charset=utf-8" }), res.end(JSON.stringify(o)));
    const weg = decodeURIComponent(new URL(req.url, "http://x").pathname);
    const ziel = ablageOrt(weg, heim);
    if (!ziel) return antwort(403, { fehler: `keine Datei der Aufnahme in einem stehenden Ordner: ${weg}` });
    const teile = [];
    let n = 0;
    req.on("data", (d) => ((n += d.length), n <= ABLAGE_MAX && teile.push(d)));
    req.on("end", () => {
        if (n > ABLAGE_MAX) return antwort(413, { fehler: `${n} Bytes > ${ABLAGE_MAX}` });
        fs.mkdirSync(path.dirname(ziel), { recursive: true });
        fs.writeFileSync(ziel, Buffer.concat(teile));
        antwort(201, { datei: ziel, bytes: n });
    });
}

// der Server: die Köpfe des echten Servers (scripts/lib/welt-boot.cjs `statikServer` → save-server.js `statischerKopf`), der Baum
// der Welt als Wurzel, das Heim als erste Wurzel des Entwerfer-Wegs (`wandle` liest dort zuerst); PUT legt die Aufnahme ab
async function buehneDesEntwerfers({ heim, baum, port = BUEHNE_PORT }) {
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
    const s = await statikServer({ root: path.resolve(baum), start: "/worlds/huelle/skelett.html", wandle }).lausche(port);
    const statisch = s.listeners("request")[0];
    s.removeAllListeners("request");
    s.on("request", (req, res) => (req.method === "PUT" ? ablegen(req, res, heim) : statisch(req, res)));
    return s;
}

// der Griff (`werkbank.cjs entwurf buehne`): der Baum der Welt aus der config, sonst dieser Baum; das Heim wie `entwurf hebe`;
// `--port <n>` und `--baum <pfad>` stellen eine zweite Bühne neben die laufende (der Beweis eines Machers an seinem Baum)
async function lausche(root, { port = BUEHNE_PORT, baum: baumArg } = {}) {
    const WB = require("./welt-boot.cjs");
    const heim = path.dirname(WB.klonOrt(root) || root);
    const baum = baumArg || WB.klonWert(root, "werkbank.weltbaum") || root;
    const s = await buehneDesEntwerfers({ heim, baum, port });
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
async function buehneSelbsttest() {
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
    // die Ablage am echten Server (Port 0): EIN PUT je Datei der Aufnahme → 201 und die Datei an ihrem Platz im Ordner; ein fremder
    // Name, ein Ordner, der nicht steht, und ein Weg hinaus → Absage, nichts geschrieben
    const s = await buehneDesEntwerfers({ heim, baum, port: 0 });
    const url = (w) => `http://127.0.0.1:${s.address().port}${w}`;
    const wege = ["bild.jpg", "film/film.webm", "film/film.jpg", "film/flug.jpg", "reihe/felder.jpg"];
    const codes = [];
    for (const w of wege) codes.push((await fetch(url("/artifacts/entwurf/stumpf/" + w), { method: "PUT", body: "aufnahme:" + w })).status); // prettier-ignore
    const liegt = wege.filter((w) => fs.existsSync(path.join(heim, HEIM_WEG, "stumpf", w)) && fs.readFileSync(path.join(heim, HEIM_WEG, "stumpf", w), "utf8") === "aufnahme:" + w).length; // prettier-ignore
    const ab = [];
    for (const w of ["/artifacts/entwurf/stumpf/index.html", "/artifacts/entwurf/fehlt/bild.jpg", "/artifacts/entwurf/stumpf/%2e%2e%2f%2e%2e/bild.jpg", "/worlds/huelle/bild.jpg"]) ab.push((await fetch(url(w), { method: "PUT", body: "x" })).status); // prettier-ignore
    const get = await (await fetch(url("/artifacts/entwurf/stumpf/bild.jpg"))).text();
    await new Promise((ok) => s.close(ok));
    r.push(["fünf Dateien der Aufnahme, je ein PUT → 201 an ihrem Platz im Ordner", codes.every((c) => c === 201) && liegt === 5, `${liegt} von 5 · ${codes.join(" ")}`]); // prettier-ignore
    r.push(["Absage für fremden Namen, fehlenden Ordner, Weg hinaus", ab.every((c) => c === 403) && fs.readFileSync(path.join(heim, HEIM_WEG, "stumpf", "index.html"), "utf8") === "vorlage-der-linie" && !fs.existsSync(path.join(heim, HEIM_WEG, "fehlt")), ab.join(" ")]); // prettier-ignore
    r.push(["die abgelegte Datei liest dieselbe Adresse wieder", get === "aufnahme:bild.jpg"]);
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

module.exports = { HEIM_WEG, BUEHNE_PORT, VORLAGE, wurzelnDesWegs, heimZuerst, ablageOrt, neueSeite, seiteGriff, buehneDesEntwerfers, lausche, buehneSelbsttest }; // prettier-ignore

if (require.main === module) {
    const arg = (n) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : undefined);
    if (process.argv.includes("--selbsttest"))
        buehneSelbsttest().then((r) => {
            for (const [n, ok, z] of r) console.log(`${ok ? "OK  " : "ROT "} ${n}${z ? " · " + z : ""}`);
            process.exitCode = r.every((x) => x[1]) ? 0 : 1;
        });
    else if (process.argv[2] === "neu") process.exitCode = seiteGriff(process.cwd(), process.argv[3]).fehler ? 1 : 0;
    else lausche(process.cwd(), { port: arg("--port") ? +arg("--port") : BUEHNE_PORT, baum: arg("--baum") });
}
