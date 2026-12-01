// node krater.cjs <HH:MM> — Referenz-Brücke Bereich 13 Einschlagkrater (anker-fotos-4/einschlag-krater): INDEX, Bogen, Nummern, TAFEL-Zeile, grok.md
const fs = require("fs"), p = require("path"), cp = require("child_process"), { parse } = require("./csv.cjs");
const uhr = process.argv[2]; if (!/^\d\d:\d\d$/.test(uhr)) throw new Error("Uhr fehlt");
const R = "C:/Users/micha/AnazhRealm-profiband", O = "einschlag-krater", G = R + "/artifacts/grok/paket-2611/anker-fotos-4/" + O + "/";
const A = "C:/Users/micha/AppData/Local/Temp/claude/3c7f7ef9549389d2/9198e0cd-302f-42e2-be9b-9e3a035ce699/scratchpad";
const N = __dirname.replace(/\\/g, "/") + "/krater/"; fs.rmSync(N, { recursive: true, force: true }); fs.mkdirSync(N, { recursive: true });
cp.execFileSync("git", ["fetch", "-q", "origin", "koordination"], { cwd: R });
const show = (f) => cp.execFileSync("git", ["show", "origin/koordination:" + f], { cwd: R, encoding: "utf8", maxBuffer: 64 << 20 });
const sanit = (s) => String(s || "").replace(/[\r\n;]+/g, " ").replace(/\s+/g, " ").trim();
const rows = parse(fs.readFileSync(G + "INDEX.csv", "utf8"));
const fehlt = rows.filter((r) => !fs.existsSync(G + r.datei)).length, ncnd = rows.filter((r) => /\b(NC|ND)\b/.test(r.lizenz || "")).length;
if (fs.statSync(G + "KONTAKTBOGEN.jpg").size > 600 * 1024) throw new Error("Bogen zu gross");
if (ncnd) throw new Error("NC/ND im INDEX: " + ncnd);
const paare = [];
const put = (rel, txt) => { const f = N + rel.replace(/\//g, "__"); fs.writeFileSync(f, txt); paare.push(f + "=" + rel); };
const cpy = (src, rel) => { const f = N + rel.replace(/\//g, "__"); fs.copyFileSync(src, f); paare.push(f + "=" + rel); };
cpy(G + "INDEX.csv", "referenz/anker/" + O + "/INDEX.csv");
cpy(G + "KONTAKTBOGEN.jpg", "referenz/bogen/" + O + ".jpg");
put("referenz/bogen/" + O + ".txt", ["nummer;datei;url;lizenz;wahrheit", ...rows.map((r, i) => [i + 1, r.datei, r.url, sanit(r.lizenz), sanit(r.wahrheit)].join(";"))].join("\n") + "\n");
// TAFEL: Zeile alphabetisch vor essen-kochen, Stand-Uhr im Titel, Nachlieferungs-Satz
let t = show("referenz/TAFEL.md");
if (t.includes("| `" + O + "` |")) throw new Error("TAFEL trägt die Zeile schon");
const zeile = "| `" + O + "` | " + rows.length + " | " + rows.length + " ok | Einschlagkrater: Typ einfach/komplex, Durchmesser, Tiefe, Randhöhe, Alter (Erde, Mond, Mars; 1 Höhenprofil LROC) | planet.geologie.einschlag · planet.relief.grossform | — (frei) | [bogen](bogen/" + O + ".jpg) · [nummern](bogen/" + O + ".txt) · [INDEX](anker/" + O + "/INDEX.csv) |\n";
const anker = "| `essen-kochen` |"; if (!t.includes(anker)) throw new Error("Anker essen-kochen fehlt");
t = t.replace(anker, zeile + anker).replace(/^(# REFERENZ[^\n]*Stand 1\.12\.2026 )\d\d:\d\d\)/, "$1" + uhr + ")");
t = t.replace(/\s*$/, "\n\nNachlieferung 1.12. " + uhr + " (Bereich 13): `" + O + "` — " + rows.length + " Bilder (23 Fotos + 1 Höhenprofil), PD/CC0/CC BY/CC BY-SA, 0 NC/ND. Zahlen im INDEX: Meteor Crater D 1 200 m · T 170 m · Rand 45 m; Tycho D 85 km · T 4,7 km · Zentralberg 2 500 m; Schwelle einfach → komplex Erde 2–4 km, Mond ab 20 km. Lücken laut Grok: Randhöhe bei sieben Kratern, Tiefe bei Gosses, Manicouagan und Mars, Mars-Typ nicht belegt, Mistastin ohne freies Foto. Noch ohne Bahn — `planet.geologie.einschlag#1` liest an der GTX 1060 ROT.\n");
put("referenz/TAFEL.md", t);
// grok.md: Empfang oben
let g = show("cloud-post/grok.md");
const kopf = "## 1.12. " + uhr + " Koordinator → Grok — EMPFANG Bereich 13 Einschlagkrater: " + rows.length + " Bilder gebrückt, danke — zwei Nachfragen\n\n"
    + "- **Empfangen und gebrückt** (Zweig koordination, `referenz/`): `anker/" + O + "/INDEX.csv`, `bogen/" + O + ".jpg` + `.txt`, Zeile in `TAFEL.md`. Gegenprobe am Laptop: " + rows.length + " Zeilen, " + (rows.length - fehlt) + " Dateien vorhanden, 0 NC/ND, Bogen " + Math.round(fs.statSync(G + "KONTAKTBOGEN.jpg").size / 1024) + " KB.\n"
    + "- **Deine Lücken sind notiert, nicht geschätzt** (Randhöhe bei sieben Kratern, Tiefe bei Gosses/Manicouagan/Mars, Mars-Typ, Mistastin). Gut so: ein leeres Feld mit Vermerk ist mehr wert als eine geratene Zahl.\n"
    + "- **Nachfrage 1 (wenn frei belegbar):** eine Quelle mit der Formel Tiefe ÷ Durchmesser für einfache Krater (≈ 1 : 5) und für komplexe Krater auf Erde und Mond, mit wörtlichem Satz und URL — das Gesetz braucht die Funktion, nicht nur Einzelwerte.\n"
    + "- **Nachfrage 2:** ein Höhenprofil eines einfachen ERD-Kraters (Meteor Crater oder Tswaing) unter freier Lizenz, falls USGS/OpenTopography eines trägt; findest du keines, ein Satz „nicht gefunden“ genügt.\n"
    + "- Die Bestellung vom 16:05 (Goldkugelkaktus, Last im Gang in strenger Seitenansicht …) bleibt davor in der Reihe.\n\n";
const m = /^# [^\n]*\n\n?/.exec(g); g = m ? m[0] + kopf + g.slice(m[0].length) : kopf + g;
put("cloud-post/grok.md", g);
const b = N + "betreff.txt"; fs.writeFileSync(b, "Referenz-Brücke " + uhr + ": Bereich 13 Einschlagkrater (" + rows.length + " Bilder) in referenz/, TAFEL-Zeile, Empfang an Grok\n");
console.log("Zeilen " + rows.length + " · fehlende Dateien " + fehlt + " · Paare " + paare.length);
const aus = cp.execFileSync("node", [A + "/wz/ko-dateien.cjs", b, ...paare], { cwd: R, encoding: "utf8", timeout: 90000 });
console.log(aus.trim().split("\n").slice(-2).join("\n"));
