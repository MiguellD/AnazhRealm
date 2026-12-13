// urteil-zeile.cjs — DIE GEDRUCKTE ROTE ZEILE IST URTEIL (Lehre 6; w28-probe-urteil, Klasse A der Augen-Karte 11.11.: 14 von 70
// Paketen meldeten GRÜN über ihren eigenen ROT-/❌-Zeilen — gate:laub-kante „lod.K1#1 ROT“, gate:pop „lod.K2#1 ROT“, ein
// haar-strich-Vehikel mit vier ❌ und `process.exit(0)`, gpu-probe.yml urteilte am Exit allein). EINE Quelle für drei Leser:
//   istRotZeile(z)   die Zeile trägt ein ROTES Urteil: ❌ · ⛔ · ROT an Kopf oder Feld (werk 11, `rotUrteil`) — nie eine Selbsttest-Zeile mit ✅ (die Mutante ist
//                    ROT, die Linse GRÜN), nie eine Zeile mit dem Etikett „[Selbsttest]“ vorn und nie eine Zählung „0 ❌“/„0 ROT“.
//                    Ein Vermerk heißt nie ROT/❌.
//   wache()          (welt-boot und jede Linse ohne welt-boot) am Prozess-Ende: eine gedruckte ROTE Zeile bei Exit 0 wird Exit 1,
//                    beim Namen — der Exit trägt, was die Zeile sagt (sonst stünde die Zeile als Vermerk ohne ROT/❌).
//   probeUrteil(...) (bis 3.12. der Kopf der GPU-Probe) Log UND Exit: GRÜN nur ohne ROTE Zeile und mit Exit 0; jede ROTE
//                    Zeile reißt, und der Kopf nennt die erste; BEKANNT heißt nur die Ratsche des Messorts (ORT_BEKANNT unten).
// Gate: gate:apparat Klinge 9 (Selbsttest mit Mutanten). Der CLI-Leser (`--log <datei> --rc <exit>`) fiel mit gpu-probe.yml (3.12.).
"use strict";

// das Wort ROT bis werk 11 — nur noch die Mutante „rolle-blind“ (jedes ROT der Zeile ist Urteil, auch im Zitat und in der Prosa)
const ROT_RE = /❌|⛔|(?<![A-Za-zÄÖÜäöüß])ROT(?![A-Za-zÄÖÜäöüß])/;
// DIE ROLLE, NIE DAS WORT (werk 11; Gebot 10, Schöpfer 6.12. „System statt Hand“): ROT ist Urteil nur an der Stelle, an der die
// Schreiber es setzen — am KOPF der Zeile (vor ihm kein Kleinbuchstabe außer in [Etiketten]: „❌ ROT — 3 Verletzung(en)“, „  ROT  (b) Tür“,
// „[tür] ROT GPU · …“, „LANDE ROT · …“) oder als FELD (dahinter „:“, „ —“, „[“, „·“, „|“, eine Zahl, „(3)“, „, Exit“, Spalten-Lücke oder
// das Zeilenende; davor „·“, „|“, „(“, „[“, „—“, „=“, „:“ oder eine Spalten-Lücke: „WELT :4490 ROT · Kopf …“, „… · ROT: DAS BILD IST TOT“,
// „lod.K2#1 ROT 0.0673 %“, „gate:source-probes ROT (3)“, „(ROT 71 %)“). Nie Urteil: ROT im Zitat „…“/«…», ROT im Wortverbund
// (ROT-Urteil, ROT_FEST) und ROT mitten in der Prosa eines Satzes. Gemessen 7.12. am Brief werk10 (Zeile 4 „die Mutante … macht ihn ROT“)
// und werk11 (drei Fach-Zeilen) — Exit 1, der Koordinator schrieb von Hand um; über 1,5 Mio Zeilen der Logs und Werkzeug-Ausgaben dieses
// Geräts fielen 89 Prosa-/Code-Zeilen aus dem Urteil, keine Maschinen-Zeile, keine kam hinzu
const ZITAT_RE = /„[^“\n]*“|«[^»\n]*»/g;
const ROT_WORT = /(?<![\wÄÖÜäöüß-])ROT(?![\wÄÖÜäöüß-])/g;
const ROT_FELD_NACH = /^(?:\s*$|\s*[:—–[·|]|\s*\(\s*\d|,\s*Exit\b|\s{2,}|\s+\d)/;
const ROT_FELD_VOR = /(?:[·|([—–=:]|\s{2,})\s*$/;
function rotUrteil(s, mutante) {
    if (mutante === "rolle-blind") return ROT_RE.test(s);
    const z = s.replace(ZITAT_RE, "«»");
    if (/❌|⛔/.test(z)) return true;
    for (const m of z.matchAll(ROT_WORT)) {
        const vor = z.slice(0, m.index);
        if (!/[a-zäöüß]/.test(vor.replace(/\[[^\]]*\]/g, ""))) return true; // der Kopf
        if (mutante !== "feld-blind" && (ROT_FELD_NACH.test(z.slice(m.index + 3)) || ROT_FELD_VOR.test(vor))) return true; // das Feld
    }
    return false;
}
// keine Urteile: die Zählung „0 ❌“/„0 ROT“, und ROT als Beschreibung des erwarteten Ausgangs („→ ROT“, „ist ROT“, „wird ROT“ —
// die Sätze der Selbsttests: die Mutante IST ROT, die Linse urteilt GRÜN) und die Zählung vorher → nachher im Betreff eines Kopfs
// („Mutante nur-vorfahr ROT 0 -> 1“: die Landung a37d77df36 vom 13.12. 02:20 stand an der Linie und endete mit Exit 1, weil `lande`,
// `brief` und die Folge den Betreff drucken — die Zahl mit Pfeil ist ein Maß, das Urteil trüge ein Feld ohne Pfeil: „ROT 0.0673 %“)
const ZAEHLUNG_RE =
    /(?<![\d.,])0\s*(?:❌|ROT(?![A-Za-zÄÖÜäöüß]))|(?:→|=>|\b(?:ist|wird|werden|sind|als|bleibt|macht|heißt|nennt|wäre|fällt|das))\s+ROT(?![A-Za-zÄÖÜäöüß])|(?<![A-Za-zÄÖÜäöüß])ROT\s+\d+\s*(?:->|→)\s*\d+/g;
// DIE RATSCHE DES MESSORTS (w28-linse-wahr): `werkbank bild --ort` urteilt jedes ROT gegen `bekannt` seines Orts
// (spec/profiband/haushalt.json) und schreibt „ABNAHME BEKANNT · ROT wie an main (bekannt): <ort>.<schlüssel> <grund> · …“, wenn JEDES
// ROT dort steht — die Schlüssel sind die ersten Wörter der Glieder (`stadt.leib`, `wiese.band.nahWiese`); ein neues ROT schreibt
// „ABNAHME ROT [...]“ und reißt wie jede Zeile. Die Zeile ist kein ROT (`istRotZeile`: sonst machte die Wache der Werkbank aus dem
// BEKANNT einen Exit 1, GPU-Probe 00d6624d), der Kopf der Probe sammelt ihre Schlüssel aus jeder Zeile
const ORT_BEKANNT = /ABNAHME BEKANNT · ROT wie an main \(bekannt\): /;
const ortSchluessel = (z) =>
    z
        .split(ORT_BEKANNT)[1]
        .split(" · ")
        .map((g) => g.split(" ")[0])
        .filter((w) => /^[a-z][a-z0-9-]*\.[A-Za-z][\w.:-]*$/.test(w));

// `mutante` (nur der Selbsttest, scripts/lib/brief.cjs `briefSelbsttest`): „rolle-blind“ (das Wort allein, der Stand bis werk 11) ·
// „feld-blind“ (nur der Kopf urteilt)
function istRotZeile(z, mutante = null) {
    // die Ratsche des Orts ist kein ROT der Zeile (sie hat geurteilt: jedes ROT steht in `bekannt`) — ein ROT daneben bleibt eines
    const s = String(z).replace(ZAEHLUNG_RE, "").replace(ORT_BEKANNT, "ABNAHME BEKANNT · ");
    // die Zeile urteilt an ihrem Kopf: „ok“/„OK“ vorn ist ein bestandener Fall, auch wenn er seine Mutante ROT nennt
    // (gate:mp-sync „OK   (d) Selbsttest: die alte Kappe je Frame macht (d) ROT am Gesetz“, z399)
    // eine Zeile mit dem Etikett „[Selbsttest]“ vorn zeigt die Mutante, ihr ❌ ist das Soll (diag-tier-gang.cjs `log`, GPU-Probe a071dc5e:
    // 69 Etikett-Zeilen machten den Kopf ROT über „✅ SELBST-TEST GRÜN“ und Exit 0) — das Urteil des Selbsttests steht ohne Etikett
    // („❌ SELBST-TEST ROT — … ist vakuös“) und reißt wie jede Zeile
    // eine Meldung des Maßes am Lande-Tor (`mass`, unten) ist kein Urteil: ihr Richter steht am Ende der Klasse
    return (
        rotUrteil(s, mutante) && !s.includes("✅") && !/^\s*ok\s/i.test(s) && !/^\s*\[Selbsttest\]/.test(s) && !MELDET.test(s)
    );
}

// die ROTEN Zeilen eines Texts, je mit der Folgezeile, wenn sie ein Spiegelstrich ist (rotListe: „❌ ROT — n Verletzung(en):“, „   • …“)
function rotZeilen(text) {
    const z = String(text).split(/\r?\n/);
    const aus = [];
    for (let i = 0; i < z.length; i++)
        if (istRotZeile(z[i])) {
            const folge = z[i + 1] && /^\s+(?:•|-)\s/.test(z[i + 1]) ? " " + z[i + 1].trim() : "";
            aus.push((z[i].trim() + folge).slice(0, 300));
        }
    return aus;
}

function probeUrteil({ text, rc }) {
    const rot = rotZeilen(text);
    const zeilen = String(text)
        .split(/\r?\n/)
        .map((z) => z.trim())
        .filter(Boolean);
    const bekannt = new Map();
    for (const z of zeilen.filter((x) => ORT_BEKANNT.test(x))) {
        const ids = ortSchluessel(z);
        if (!ids.length) return { u: "ROT", grund: `${z.slice(0, 220)} — die Ratsche des Orts nennt keinen Schlüssel` };
        for (const id of ids) bekannt.set(id, `${id} (Messort, haushalt.json bekannt)`);
    }
    const ende = () => ({ u: "BEKANNT", grund: `ROT wie an main (bekannt): ${[...bekannt.values()].join(" · ")}` });
    if (!rot.length) return Number(rc) !== 0 ? { u: "ROT", grund: `Exit ${rc} ohne ROTE Zeile: ${(zeilen.at(-1) || "kein Log").slice(0, 200)}` } : bekannt.size ? ende() : { u: "GRÜN", grund: "" }; // prettier-ignore
    // jede ROTE Zeile reißt (der gebuchte Stand der alten Karte fiel am 19.11. als Quelle des BEKANNT): der Kopf nennt die erste
    return { u: "ROT", grund: rot[0].slice(0, 220) };
}

// DIE URTEILS-WACHE am Prozess-Ende (einmal je Prozess): jede gedruckte Zeile (console.log/error/warn/info) läuft durch
// `istRotZeile`; endet der Prozess mit 0 nach einer ROTEN Zeile, steht der Grund auf stderr und der Exit wird 1
// Ein Selbsttest (`--selftest`/`--selbsttest`) zeigt seine Mutanten ROT und urteilt am eigenen Ende (selbsttestEnde, urteilEnde):
// dort wacht sie nicht. DAVOR DER ABFLUSS (`abfluss`, auch im Selbsttest): was der Prozess druckt, steht im Log
// DER ABFLUSS VOR DEM ENDE (absicht-zug-4; CI-Job 139566371821 „Die Kreatur-Linse Teil 1“ an 40c7113c): an einer Pipe schreibt
// Node unter Linux, ohne zu warten — was die Pipe (65 536 Byte) nicht fasst, wartet im Prozess, und `process.exit()` (urteilEnde,
// selbsttestEnde, hauptLauf, jede Linse) verwirft es. Der Selbsttest der Bewohner-Probe druckte 22 Täter-Zeilen zu je ~127 KB: das
// Log brach in der ersten bei 65 536 Byte ab, die rote Summe (stderr) stand davor, die 5 Täter, die der Selbsttest blind nannte,
// standen nirgends beim Namen; gate:settlement (voll 14/18) verlor so alles hinter C-K5b. Das Urteil rechnet die Linse vorher, nie
// aus der Konsole — verloren gingen die Namen. Jetzt schreibt jeder Prozess, der die Wache lädt (welt-boot lädt sie), an der Pipe
// blockierend (Windows schreibt eine Pipe ohnehin synchron). Probe: gate:apparat Klinge 9, die Mutante ohne Abfluss reißt unter POSIX
function abfluss() {
    for (const s of [process.stdout, process.stderr])
        if (s && s._handle && typeof s._handle.setBlocking === "function") s._handle.setBlocking(true);
}
function wache() {
    abfluss();
    if (process.__urteilWache || process.argv.some((x) => /^--sel(f|bs)t?test$/.test(x))) return;
    process.__urteilWache = { erste: null, n: 0, letzte: "", ort: "", grund: false };
    const w = process.__urteilWache;
    for (const k of ["log", "error", "warn", "info"]) {
        const alt = console[k].bind(console);
        console[k] = (...a) => {
            for (const z of a
                .map((x) => (typeof x === "string" ? x : ""))
                .join(" ")
                .split("\n")) {
                if (istRotZeile(z)) (w.n++, (w.erste ||= z.trim().slice(0, 300)));
                if (z.trim()) w.letzte = z.trim();
            }
            return alt(...a);
        };
    }
    // (platz3, A33) DER AUSGANG TRÄGT SEINEN GRUND: jeder Ausgang ≠ 0 eines Prozesses, der die Wache lädt, endet mit einer Grund-Zeile
    // (scripts/lib/absage.cjs `ausgangZeile`) — der Ort des process.exit steht dabei, ein stummes Ende ist unmöglich
    const exitAlt = process.exit.bind(process);
    process.exit = (c) => {
        if (c && !w.ort) w.ort = require("./absage.cjs").ausgangOrt(new Error().stack);
        return exitAlt(c);
    };
    process.on("exit", (code) => {
        if (code !== 0 && !w.grund) {
            const z = require("./absage.cjs").ausgangZeile(code, w.letzte, w.ort, process.argv.slice(1));
            if (z) process.stderr.write(z + "\n");
        }
        if (code !== 0 || !w.n || w.selbst) return;
        process.stderr.write(
            `❌ URTEILS-WACHE: ${w.n} ROTE Zeile(n) bei Exit 0 — die erste: ${w.erste} (Exit wird 1; ein Vermerk heißt nie ROT/❌)\n`
        );
        process.exitCode = 1;
    });
}

// DER BEFEHL URTEILT SELBST (werk25; Fund des Koordinators 7.12. ≈ 19:00: ein gelungener `tausch` endete mit Exit 1 — die Wache las das
// Wort ROT in einer Zeile seines Berichts, die nur ein Zeuge war: der Reflex der Statik an einer fremden, schon roten Datei, ein fremder
// Akt im Bruch-Buch): ein Befehl, dessen Exit sein Urteil ist (er rechnet es aus der Welt und endet selbst mit 1), sagt es hier — dann
// liest die Wache seinen Text nicht als Urteil. Ein Zeuge ist kein Richter (champion.md); der Text bleibt, das Urteil ist der Exit
function urteiltSelbst() {
    if (process.__urteilWache) process.__urteilWache.selbst = true;
}

// DAS MASS AM LANDE-TOR (w28-tor-bruch, das Wort des Schöpfers 13.11.: „als würde der ingenieur ein teil anpassen und der tüv die
// ganze zeit bämengelt, bevor die anpassung vollständig“): am Lande-Tor (check.yml, env TOR_KLASSE=bruch an voll und echt) sperrt
// nur BRUCH. Eine Linse, die Invarianten UND eine Schwelle auf ein Maß trägt (ZEIT: Wanduhr/ms auf dem geteilten Läufer; AUSSEHEN:
// ein Bild-Maß), ruft für die Schwelle `mass(art, ok, befund)`: hält sie (ok) → true; reißt sie am Lande-Tor → die Zeile „MELDET
// Maß <art> — <befund>“ und true (die Linse sperrt daran nicht); sonst (lokal, GPU-Probe, Band-Gerät — ihr Richter) und in jedem
// Selbsttest (`alsSelbsttest`, die Mutante MUSS reißen) → false wie jede Schwelle. Die Tafel spec/ci/tor-klassen.json nennt jede
// Stelle mit ihrem Richter, gate:ci-deckung (B) hält sie. Die letzte Zeile der Linse trennt: „MELDET Maß n — …“ steht nach allem.
const MELDET = /^\s*MELDET Maß /;
let selbst = 0;
const alsSelbsttest = (f) => {
    selbst++;
    try {
        return f();
    } finally {
        selbst--;
    }
};
function mass(art, ok, befund) {
    if (ok || process.env.TOR_KLASSE !== "bruch" || selbst) return !!ok;
    const m = (process.__massMeldung ||= []);
    if (!m.length) process.on("exit", () => console.log(`MELDET Maß ${m.length} am Lande-Tor — ${m.join(" · ")}`));
    m.push(`${art} ${befund}`);
    return true;
}

module.exports = { istRotZeile, rotZeilen, probeUrteil, wache, abfluss, mass, alsSelbsttest, urteiltSelbst };
