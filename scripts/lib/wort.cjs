"use strict";
// DAS WORT REIST ALS ZUSTAND (fluss 31; Koordinator 6.12. 11:06: „Kommunikation ist Zustand, nicht Post — WUNDE, FUND, WORT“): ein
// Wort (`werkbank.cjs wort "…" [--an alle|<gerät>|<macher>|<buch>] [--gesetz]`), ein Fund an einer Datei (`werkbank.cjs fund <datei>
// "…"` — an den, der sie hält) und das Wort des Schöpfers aus dem Eingabefeld des Leitstands sind EIN Ding: ein Ereignis in EINEM
// Protokoll je Gerät (`anazh-werk-worte.log`, nur angehängt — Griff, Wunden-Kopf und Wächter schreiben nebeneinander, keiner
// überschreibt den anderen). Der Wächter trägt die Faltung als `werk-wort` durch den Raum der Werkstatt (jedes Gerät mischt sie in
// sein Protokoll, die Vereinigung ist gleich gleich, in welcher Ordnung sie kommt), der Wunden-Kopf legt das Wort vor die nächste
// Antwort des Empfängers und quittiert es im selben Zug (`gelesen`, reist zurück) — der Leitstand zeigt, wer las. Ein `--gesetz`-Wort
// bleibt angeheftet, bis `wort --los <id>` es löst, und steht im Brief unter „Das Gesetz“. Band: Yjs/CRDT (Shapiro et al. 2011,
// „Conflict-free Replicated Data Types“: eine Menge, die nur wächst, konvergiert ohne Koordination); IETF RFC 3798 (Message
// Disposition Notification: die Quittung „displayed“ entsteht beim Anzeigen, nie beim Zustellen)
const fs = require("fs");
const path = require("path");
const os = require("os");
const crypto = require("crypto");

// textMax 400 → 900 (werk 16): die Zwischenpräsentation trägt Ort, Forderungen, Pfad und Sieger in EINEM Wort (scripts/lib/schritt.cjs
// `praesentWort`, PRAESENT.textMax) — ein A3 in einer Zeile, nie ein Anhang
const WORT = Object.freeze({ lebenMs: 3 * 24 * 3600e3, max: 120, textMax: 900, gesetzMax: 24, logMax: 512 * 1024, sendeB: 56000 });
const WORT_LOG = path.join(os.tmpdir(), "anazh-werk-worte.log");
const geraetHier = () => os.hostname().replace(/[^\w.-]/g, "-").slice(0, 40);
// DER LESER IST DER RUFER (platz5, A38; RFC 7239 2014: `for=` trägt den Ursprung über jeden Hop, der Proxy setzt nie sich selbst): das
// Kind des Wächters (`dort`, wacheKindEnv) liest für den Rufer an SEINEM Gerät — `WERKBANK_BAUM` = `<baum>@<gerät>` des Rufers. Bis hier
// quittierte es als Koordinator des Wirts: 12 Stöße an koordinator@OMEN (11:01–11:28) standen „gehört“ (`geraetSitzt`), der Meister hörte 0
const leserGeraet = (env = process.env, hier = geraetHier()) => (/@([\w.-]{1,40})$/.exec(String(env.WERKBANK_BAUM || "")) || [])[1] || hier;
// DER NERV leser-geist (O(1), still bis zum Bruch): trägt eine Quittung ein anderes Gerät als das des Lesers → der Text des Bruchs, sonst null
function leserGeist(werK, env = process.env, hier = geraetHier()) {
    const soll = leserGeraet(env, hier);
    const ist = String(werK || "").split("@")[1] || "";
    if (ist.toLowerCase() === soll.toLowerCase()) return null;
    return `NERV leser-geist: die Quittung ${werK} trägt das Gerät ${ist || "?"}, der Leser ist ${soll} (WERKBANK_BAUM ${env.WERKBANK_BAUM || "—"}; Schwelle 0 Ersetzungen, RFC 7239 2014) — ein Geist hält ${ist || "?"} für besetzt, der Meister vertritt es nicht · Täter wort (scripts/lib/werkbank-wort-griff.cjs worteKopf)`; // prettier-ignore
}
const buchVon = (autor) => String(autor || "").replace(/\d+$/, "");
// (platz6, A21a; Koordinator 10.12.: „Die Hand verschluckt ,>' in Worten“) das Sieb streicht nur Steuerzeichen: es strich auch „<“ · „>“,
// „0 -> 1“ kam als „0 -  1“ an — kein Leser der Worte setzt sie in HTML (Konsole, brief-Markdown), die Mappe setzt jede Zelle durch `esc`
// eslint-disable-next-line no-control-regex
const T = (v, n) => (typeof v === "string" ? v.replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n) : "");

// DAS SIEB (rein): ein Wort aus dem Raum oder vom Rand des Protokolls — Kennung, Text, Zeit Pflicht; Adressen gedeckelt
function wortSieben(w) {
    if (!w || typeof w !== "object") return null;
    const id = typeof w.id === "string" && /^[0-9a-f]{10}$/.test(w.id) ? w.id : null;
    const text = T(w.text, WORT.textMax);
    const um = Number(w.um);
    if (!id || !text || !Number.isFinite(um)) return null;
    const von = T(w.von, 40) || "?";
    const fall = typeof w.fall === "string" && FALL.form.test(w.fall) ? w.fall : null;
    const roh = (Array.isArray(w.an) ? w.an : [w.an]).map((x) => T(x, 100)).filter(Boolean).slice(0, 8);
    // (platz8, A15) DAS OHR: die Adresse eines Koordinators trägt nur ein Wort seiner Klassen (`koordKlasse`); war er der einzige
    // Empfänger, wird das Wort nicht geboren — an jedem Gerät, für jeden Erzeuger, auch für ein Wort aus altem Code im Raum
    const an = koordKlasse({ id, von, text, um, fall }) ? roh : roh.filter((a) => !KOORD_ADRESSE.test(a));
    if (roh.length && !an.length) return null;
    const datei = T(w.datei, 160);
    return { id, von, geraet: T(w.geraet, 40) || "?", an: an.length ? an : ["alle"], text, um, ...(w.gesetz === true ? { gesetz: true } : {}), ...(w.stoss === true ? { stoss: true } : {}), ...(datei ? { datei } : {}), ...(fall ? { fall } : {}) }; // prettier-ignore
}
// ═══ DAS OHR DES KOORDINATORS (platz8 9.12., Schlange A15; DENKWEISE „Der Koordinator“ 2: „der Stoß ist der Push-Kanal, keine Schleife“ —
// am 9.12. 13:17 trug `wort --warte` 63 Worte, ≈ 55 davon STROM ohne Tausch und ohne Täter; das Protokoll der Radeon zählte 13:30 in der
// letzten Stunde 210 STROM-Worte an den Koordinator, das Fenster der Faltung (WORT.max = 120) reichte nur 25 min zurück, und der
// Koordinator hörte über eine Hand-Schleife mit eigener Liste gehörter Kennungen, zwischen zwei Starts 47 min taub) ═══ EINE Funktion sagt,
// welche Worte ein Koordinator hört: Tor 1 (die Zwischenpräsentation beim Eintritt ins Bauen nach E) · Tor 2 (Abschluss, VERWORFEN,
// ZERLEGEN) · das Wort eines Machers, eines Koordinators oder des Schöpfers · rot WELT und hängende Ankunft beider Türen (ROT WELT …,
// die Welt KREIST, ein fernes Gerät offline oder taub) · ein Platz frei (ein Gerät unter Deckel; RENTE fiel, ankunft2 unten). Alles
// andere — STROM, Grok, VERWAIST, SCHEIBE, ERDBAU, GEHEILT, die Präsentation einer zweiten Runde — geht an seinen Täter oder an niemanden.
// Der Schlüssel macht EINMAL: dieselbe Präsentation desselben Machers zur selben Zeit (drei Wächter-Generationen legten am 9.12. 10:49:34
// drei Worte „platz1 → R“) hört er einmal. Band: EEMUA 191 / ANSI/ISA-18.2-2016 / IEC 62682 (höchstens 12 Alarme je Stunde je Bediener,
// Ziel 1–2 je 10 min; Flut = mehr als 10 neue in 10 min); Beyer et al. 2016 (Google SRE Kap. 6: jeder Ruf verlangt eine Handlung)
// ═══ DER STOSS IST EINE ENTSCHEIDUNG, DIE POST IST EIN WORT (ankunft2 9.12., Schlange A15; Schöpfer 19:50: „alles proaktive, die übersicht,
// struktur, prioritäten, passive nerven … alles geht verloren“ — gemessen am Protokoll der Radeon 19:13–20:13: der Koordinator hörte 40
// Worte, 22 in den 10 min um 19:27, 9 davon RENTE von andon, die das Ende eines Agenten meldeten, das ihm sein Agent schon meldete, auch
// nach einer Landung und nach seinem eigenen Stopp; jeder Stoß endete den wartenden Ruf, er startete ihn ≈ 14 Mal in 47 min von Hand) ═══
// Jede Klasse trägt `stoss`: WECKEN darf nur, was eine Entscheidung von ihm verlangt — eine Welt oder Tür steht (`welt`), ein Tor wartet auf
// seine Korrektur (`tor1`), ein Platz ist frei und der Haushalt trägt einen Macher (`platz`: GERÄT … unter Deckel — die Kachel stößt erst,
// wenn der Haushalt nicht drosselt, scripts/lib/schritt.cjs `geraetKachel`), das Wort eines Menschen mit Stoß (der Schöpfer, `wort
// --stoss`, die Verkündung eines Gesetzes). Das Wort eines Machers ist POST: vorn in seiner nächsten Antwort, einmal, nie ein Wecken.
// (platz8, A15; Koordinator 10.12.: die ABSCHLUSSPRÄSENTATION von platz5 kam als Post 21 min nach ihrem Wort, gebündelt mit dem
// nächsten Tor 1) TOR 2 STÖSST: ein Ende (Abschluss · VERWORFEN · ZERLEG) ist die fällige Entscheidung „nachbesetzen“ — gebündelt
// KOORD.gruppeMs, ohne Intervall. RENTE fiel: das Ende eines Agenten ist das Ergebnis des Agenten. Band: EEMUA 191 (2013) / ANSI/ISA-18.2
// (2016) — acceptable 0–1, manageable 2–4 Alarme je 10 min je Bediener, jeder Alarm verlangt eine Handlung; Prometheus Alertmanager
// (group_wait 30 s: Anlässe derselben halben Minute sind EIN Ruf). DIE ZEILE: höchstens zeileMax Zeichen je Ereignis (der Rufer des
// Koordinators kappt bei ≈ 500), die Handlung (Griff, Mappe) in den ersten handlungMax — Band: Opsgenie Alert API (Atlassian 2024),
// message ≤ 130 Zeichen, der Rest steht in der Beschreibung
const KOORD = Object.freeze({ flutN: 10, flutMs: 10 * 60e3, gruppeMs: 30e3, intervallMs: Object.freeze({ tor1: 5 * 60e3, platz: 5 * 60e3 }), klassen: Object.freeze(["tor1", "welt", "platz", "wort", "tor2"]), stoss: Object.freeze(["tor1", "welt", "platz", "tor2"]), zeileMax: 400, handlungMax: 130 }); // prettier-ignore
const KOORD_ADRESSE = /^koordinator(@.*)?$/i;
// die Stimmen der Maschine (kein Mensch, kein Macher): sie sprechen nur mit einer Klasse ihres Texts zum Koordinator
const MASCHINE = new Set(["strom", "tuer", "andon", "grok", "schloss", "halter", "folge", "buch", "nachreicher", "studio", "unbenannt", "rauch", "verwaist", "treppe", "wache", "werkbank", "?"]); // prettier-ignore
// (rein) ein Wort ({ id, von, text, um, fall, stoss }) → { klasse, schluessel, stoss } | null
function koordKlasse(w) {
    const v = String((w && w.von) || "");
    const t = String((w && w.text) || "");
    const k = (klasse, schluessel, stoss = KOORD.stoss.includes(klasse)) => ({ klasse, schluessel, stoss });
    if (/\d$/.test(v) || v === "schoepfer" || (/^[a-z]+$/.test(v) && !MASCHINE.has(v))) return k("wort", w.id, v === "schoepfer" || w.stoss === true);
    if (v !== "andon" && v !== "tuer") return null;
    let m = /^ZWISCHENPRÄSENTATION (\S+) → (R|K|A\?) \(([A-Z?]*)\)/.exec(t);
    // Tor 1 ist der Eintritt ins Bauen unmittelbar nach E (der Verlauf endet „E“ oder „E“ + Buchstabe: IPER → R, IPEK → K); eine spätere
    // Runde oder ein Wieder-Eintritt nach A (IPERK → R, IPERKA → R, IPERKA → K) ist kein Tor — sein Tor hörte er schon
    if (m) return m[3].endsWith("E") || m[3].endsWith(`E${m[2]}`) ? k("tor1", `tor1·${m[1]}·${w.um}`) : null;
    if ((m = /^ABSCHLUSSPRÄSENTATION (\S+)/.exec(t))) return k("tor2", `tor2·${m[1]}·${w.um}`);
    if ((m = /^(VERWORFEN|ZERLEG\S*) (\S+)/.exec(t))) return k("tor2", `${m[1]}·${m[2]}·${w.um}`);
    if ((m = /^GERÄT (\S+) ROT — (offline|unter Deckel|taub)/.exec(t))) return k(m[2] === "unter Deckel" ? "platz" : "welt", w.fall || `geraet·${m[1]}·${m[2]}·${w.um}`); // prettier-ignore
    // (ankunft2; Koordinator 9.12. 20:1x: „Dein Stoß spricht beim Ende eines Machers genau sie — PLATZ FREI <name>: <Start-Zeile> — statt
    // RENTE; trägt der Haushalt keinen Macher, sagt er das mit der Zahl“) — die Start-Zeile rechnet scripts/lib/brief.cjs `startZeilen`
    // (platz8, A20a); trägt der Haushalt keinen Macher, ist es Post
    if ((m = /^PLATZ FREI (\S+)/.exec(t))) return k("platz", w.fall || `platz·${m[1]}·${w.um}`, !/der Haushalt trägt keinen Macher/.test(t));
    if (/^ROT WELT :\d+ — /.test(t) || /^WELT :\d+ — \S+(?: \S+)? KREIST/.test(t)) return k("welt", w.fall || w.id);
    return null;
}
// (rein) weckt das Wort den Koordinator? nur eine Klasse mit Stoß
const koordStoss = (w) => !!(koordKlasse(w) || {}).stoss;
// WANN WECKT DER STOSS (rein; ankunft2 — die Neubesetzung 9.12. 20:15–20:23 legte sechs Tore 1 in acht Minuten, jedes ein Wecken): je
// Klasse der ungelesenen Stöße `offen` die Zeit des Weckens — der erste Stoß einer Klasse wartet KOORD.gruppeMs auf seine Nachbarn, und
// eine Klasse, die ihn vor weniger als `KOORD.intervallMs[klasse]` weckte (`letzt` je Klasse, die Quittung seines letzten Lesens),
// wartet bis dahin; das früheste Wecken liest ALLE offenen. Eine stehende Welt wartet nie länger als die Gruppe. Band: Prometheus
// Alertmanager (group_wait 30 s, group_interval 5 m: neue Anlässe einer schon gemeldeten Gruppe gehen frühestens 5 min später, gebündelt)
// → ms | null
function stossFaellig(offen, letzt = {}, B = KOORD) {
    const erst = new Map();
    for (const w of offen) {
        const k = koordKlasse(w);
        if (k && k.stoss) erst.set(k.klasse, Math.min(erst.has(k.klasse) ? erst.get(k.klasse) : Infinity, w.um));
    }
    let wann = null;
    for (const [k, um] of erst) {
        const d = Math.max(um + B.gruppeMs, Number.isFinite(letzt[k]) ? letzt[k] + (B.intervallMs[k] || 0) : -Infinity);
        wann = wann == null ? d : Math.min(wann, d);
    }
    return wann;
}
// (rein) wann las `ich` zuletzt einen Stoß je Klasse (die Quittungen des Protokolls) → { klasse: ms }
function stossLetzt(F, ich) {
    const k = wer(ich.autor, ich.geraet);
    const aus = {};
    for (const [id, m] of F.gelesen) {
        const um = m.get(k);
        const w = um != null && F.worte.get(id);
        const kl = w && koordKlasse(w);
        if (kl && kl.stoss && !(aus[kl.klasse] >= um)) aus[kl.klasse] = um;
    }
    return aus;
}
// (rein) DER GRIFF DER ZEILE: was er tun soll — steht im Text schon ein Griff (`…`), trägt die Zeile ihn; sonst der Griff der Klasse
function koordGriff(w) {
    const kl = koordKlasse(w);
    if (!kl || /`[^`]+`/.test(String(w.text || ""))) return null;
    const tuer = (/:(\d{4})\b/.exec(String(w.text || "")) || [])[1];
    const macher = (/^(?:ZWISCHEN|ABSCHLUSS)PRÄSENTATION (\S+)/.exec(String(w.text || "")) || [])[1];
    if (kl.klasse === "tor1") return `\`schritt --an ${macher || "<macher>"} "<Korrektur>"\` — oder nichts, dann baut er weiter`;
    if (kl.klasse === "welt") return `\`schirm --port ${tuer || "<tür>"} --datei <bild>\` (das rote Banner zuerst)`;
    if (kl.klasse === "platz") return "einen Macher starten (Platz-Kreis, artifacts/meister-0812/platz-kreis.md) — oder den Deckel senken";
    if (kl.klasse === "tor2") return "nachbesetzen nach dem Platz-Kreis · die Mappe ansehen und das Falsche nennen";
    return `\`wort --an ${w.von} "…"\``;
}
// DIE STOSSZEILE (platz8, A15; rein): EIN Stoß in EINER Zeile ≤ `budget` — vorn, was er tut: Klasse · Macher und Tor · [Kennung] · GRIFF
// · Mappe (die Handlung in den ersten KOORD.handlungMax), dahinter der Rest des Texts nach „ · “, gekürzt mit „…“. Ein Tor trägt seinen
// Griff der Klasse (das „frag nach“ des Texts fällt — es ist ein Wort an den Macher, die Korrektur ist `schritt --an`); jede andere Klasse
// den Griff im Text, sonst den der Klasse. → string
function stossTeile(w) {
    const kl = koordKlasse(w) || { klasse: "wort" };
    const t = String(w.text || "").replace(/\s+—\s+frag nach:\s*`[^`]*`\s*$/, "");
    const teile = t.split(" · ");
    const tor = /^(?:ZWISCHEN|ABSCHLUSS)PRÄSENTATION /.test(teile[0]);
    const wer = tor ? teile[0].replace(/^(?:ZWISCHEN|ABSCHLUSS)PRÄSENTATION /, "") : kl.klasse === "wort" ? `${w.von}@${w.geraet}` : "";
    const imText = (/`[^`]+`/.exec(t) || [])[0];
    const griff = tor || !imText ? koordGriff({ ...w, text: t.replace(/`/g, "") }) : imText;
    const mappe = teile.find((x) => /^Mappe \S/.test(x));
    const rest = (tor ? teile.slice(1) : kl.klasse === "wort" ? [t] : teile).filter((x) => x !== mappe);
    // die Handlung endet mit dem Griff: so viele Zeichen liest er, bis er weiß, was er tut
    const handlung = [`${kl.stoss === false ? "POST" : "STOSS"} ${kl.klasse}${wer ? ` ${wer}` : ""} [${w.id}]`, griff && `GRIFF ${griff}`].filter(Boolean).join(" · "); // prettier-ignore
    return { handlung, mappe, rest };
}
function stossZeile(w, budget = KOORD.zeileMax) {
    const s = stossTeile(w);
    const z = [s.handlung, s.mappe, ...s.rest].filter(Boolean).join(" · ");
    return z.length <= budget ? z : `${z.slice(0, budget - 1)}…`;
}
// (rein) die Zeilen eines Weckens als EREIGNISSE: je Ereignis so viele Zeilen, wie in KOORD.zeileMax passen (getrennt durch „\n“) —
// keine Zeile wird geteilt, keine geht verloren → string[]
function stossEreignisse(zeilen, max = KOORD.zeileMax) {
    const aus = [];
    for (const z of zeilen) {
        const l = aus.length && `${aus[aus.length - 1]}\n${z}`;
        if (l && l.length <= max) aus[aus.length - 1] = l;
        else aus.push(z.slice(0, max));
    }
    return aus;
}
// DAS LEHEN DES OHRS (platz8, A15; Koordinator 10.12.: „der Monitor des Rufers endet nach 30 min — ein neu gestellter Stoß verliert
// nichts und trägt nichts doppelt“): je Hörer EIN Halter — wer `wort --warte` stellt, nimmt das Lehen (seine Prozess-Kennung); ein
// früherer Ruf, dessen Rufer ihn nicht mehr hört, sieht vor jedem Lesen das fremde Lehen und endet still, statt Stöße zu quittieren,
// die niemand liest. Die Datei liegt neben dem Protokoll, je Hörer `<wer>`
const ohrLehenDatei = (wer) => path.join(path.dirname(WORT_LOG), `anazh-ohr-${String(wer).replace(/[^\w@.-]/g, "_")}.lehen`);
function ohrLehenNimm(wer, pid = process.pid) {
    fs.writeFileSync(ohrLehenDatei(wer), String(pid));
}
function ohrLehenHaelt(wer, pid = process.pid) {
    try {
        return fs.readFileSync(ohrLehenDatei(wer), "utf8").trim() === String(pid);
    } catch {
        return true;
    }
}
// ═══ DER BRUCH IST EIN EREIGNIS MIT TÄTER, ZEIT UND KLASSE (bruch1 9.12.; Schlange A11: „Gemeldet wird einmal je Fall, nie alle paar Minuten
// neu“ — die Nacht 9.12. 01:33–01:54 sprach die Wache „VERWAIST WELT :4496 — 15 fremde Blobs“ fünfmal neu: der Fall stand nur als „(Fall …)“
// am ENDE des Texts, das Sieb kürzt auf WORT.textMax = 900 Zeichen, die 15 Blobs schoben ihn hinaus — das Protokoll sah keinen Fall, und
// jede Ablösung des Wächters begann mit leerem Gedächtnis) ═══ Der Fall ist ein FELD des Worts (`fall`), nie ein Anhang des Texts: die
// Klasse, die Tür, die Täter und die Blobs (sortiert, je einmal) und — wo ein Fall endet und wiederkehrt — sein Beginn in Minuten. Das
// Protokoll des Geräts ist das EINE Gedächtnis aller Wächter (`fallOffen`): derselbe Fall an denselben Empfänger spricht erst nach
// FALL.wiederMs wieder. Band: Prometheus Alertmanager (Konfiguration 2024: ein Alarm je Fingerabdruck der Labels, group_wait 30 s,
// repeat_interval 4 h); PagerDuty Events API v2 (dedup_key: ein Vorfall je Schlüssel, weitere Ereignisse hängen an ihm)
const FALL = Object.freeze({ wiederMs: 4 * 3600e3, form: /^[a-z]+·[\w-]+·[0-9a-f]{10}$/ });
// (rein) der Fall → seine Kennung `<klasse>·<tür>·<10 hex>`; Täter und Blobs ungeordnet und doppelt gleich, ein Blob zählt mit 8 Zeichen
function fallSchluessel({ klasse, tuer, taeter = [], blobs = [], seit = null }) {
    const k = String(klasse || "").toLowerCase().replace(/[^a-z]/g, "") || "bruch";
    const t = [...new Set((taeter || []).filter(Boolean).map(String))].sort();
    const b = [...new Set((blobs || []).filter(Boolean).map((x) => String(x).slice(0, 8)))].sort();
    const m = seit != null && Number.isFinite(Number(seit)) ? Math.floor(Number(seit) / 60e3) : "";
    return `${k}·${String(tuer || "").replace(/[^\w-]/g, "") || "x"}·${crypto.createHash("sha1").update(`${t.join(",")}\0${b.join(",")}\0${m}`).digest("hex").slice(0, 10)}`; // prettier-ignore
}
// (rein) die Empfänger von `x` ({ fall, an }), die das Protokoll `F` für diesen Fall binnen FALL.wiederMs noch nicht nennt — ohne Fall alle
function fallOffen(F, x, jetzt = Date.now(), wiederMs = FALL.wiederMs) {
    if (!x || !x.fall) return (x && x.an) || [];
    const schon = new Set();
    for (const w of F.worte.values()) if (w.fall === x.fall && jetzt - w.um < wiederMs) for (const a of w.an) schon.add(a);
    return x.an.filter((a) => !schon.has(a));
}
const wer = (autor, geraet) => `${T(autor, 40) || "?"}@${T(geraet, 40) || "?"}`;

// ═══ DER BRIEF REIST IM WORT-STROM (brief1 8.12.; Koordinator 22:40, Fund bf613b43b3: der Brief lag nur im tmpdir des Geräts, das ihn
// baute — die OMEN-Tür, an der baum1 arbeitete, meldete „ohne Brief gestartet“ und kannte Ort und Zeile 5 nicht; bis hier reiste er nur
// mit einem `schritt`, nie vor ihm, nie an ein drittes Gerät) ═══ Der Brief eines Machers ist EIN Ereignis `{ b }` in diesem Protokoll:
// die Faltung trägt je Macher den jüngsten (`um`), der Wächter trägt ihn mit den Worten durch den Raum (≤ WERK.erneuernMs = 15 s), und
// jedes Anhängen legt ihn in das Brief-Buch des Geräts (`BRIEFE_ORT`, das eine Register, das Kachel, Prozess-Wunde, Erbe und Last lesen) —
// ein älterer überschreibt nie einen jüngeren, der volle Eintrag des bauenden Geräts nie durch seine gesiebte Reise. Reisend je Fach
// höchstens `fachZ` Zeichen (die Kachel liest Ort und Werktisch, das Erbe das Wort „ERBE:“ vorn), die jüngsten `max` binnen `lebenMs`
const BRIEF_REISE = Object.freeze({ lebenMs: 6 * 3600e3, max: 8, fachZ: 600, faecher: Object.freeze(["gesetz", "werktisch", "referenz", "werkzeug", "ort", "sprosse"]) }); // prettier-ignore
const BRIEFE_ORT = path.join(os.tmpdir(), "anazh-werk-briefe.json");
// (rein) ein Brief aus dem Raum oder vom Rand des Protokolls → { macher, um, studio, heim?, fuenf?, ort? } | null
function briefSieben(b) {
    if (!b || typeof b !== "object" || typeof b.macher !== "string" || !/^[a-z][a-z-]{0,38}\d+$/.test(b.macher) || !Number.isFinite(Number(b.um))) return null; // prettier-ignore
    const fuenf = b.fuenf && typeof b.fuenf === "object" ? Object.fromEntries(BRIEF_REISE.faecher.filter((k) => typeof b.fuenf[k] === "string").map((k) => [k, T(b.fuenf[k], BRIEF_REISE.fachZ)])) : null; // prettier-ignore
    const heim = b.heim && typeof b.heim === "object" && typeof b.heim.geraet === "string" ? { geraet: T(b.heim.geraet, 40), port: Number(b.heim.port) || 0 } : null; // prettier-ignore
    // (werkzeug2 A87) das Feld „ohne Welt“ der Zeile reist mit — ohne es fordert die Tür (Karte, Vorher, Paar) wieder ein Bild der Welt
    return { macher: b.macher, um: Number(b.um), studio: typeof b.studio === "string" ? T(b.studio, 60) : null, ...(heim ? { heim } : {}), ...(fuenf && Object.keys(fuenf).length ? { fuenf, ort: T(b.ort, BRIEF_REISE.fachZ) } : {}), ...(typeof b.ohneWelt === "string" && b.ohneWelt.trim() ? { ohneWelt: T(b.ohneWelt, BRIEF_REISE.fachZ) } : {}) }; // prettier-ignore
}
// (rein) das Brief-Buch `alle` mit den Briefen `bs` → das neue Buch | null (nichts Jüngeres dabei)
function briefeLegen(alle, bs) {
    let neu = null;
    for (const b of bs) {
        const alt = (neu || alle)[b.macher];
        if (alt && (alt.um || 0) >= b.um) continue;
        const { macher, ...e } = b;
        (neu = neu || { ...alle })[macher] = e;
    }
    return neu;
}
// das Brief-Buch des Geräts mit den Briefen `bs` (umbenannt, nie halb gelesen) → Zahl der gelegten
function briefeProjizieren(bs, ort = BRIEFE_ORT) {
    if (!bs.length || !ort) return 0;
    let alle = {};
    try {
        alle = JSON.parse(fs.readFileSync(ort, "utf8")) || {};
    } catch {
        /* das erste Blatt */
    }
    const neu = briefeLegen(alle, bs);
    if (!neu) return 0;
    const tmp = `${ort}.${process.pid}.neu`;
    fs.writeFileSync(tmp, JSON.stringify(neu));
    fs.renameSync(tmp, ort);
    return bs.filter((b) => neu[b.macher] && neu[b.macher].um === b.um).length;
}

// EIN NEUES WORT (rein bis auf die Kennung): die Kennung trägt Gerät, Sender, Zeit und Text
// `stoss`: das Wort weckt den wartenden Lese-Ruf (`werkbank.cjs wort --warte`) — nur seltene, wahre Anlässe (die rote Kachel)
function wortNeu({ von, geraet, an, text, gesetz, datei, stoss, fall }, jetzt) {
    const id = crypto.createHash("sha1").update(`${geraet}\0${von}\0${jetzt}\0${text}`).digest("hex").slice(0, 10);
    return wortSieben({ id, von, geraet, an, text, um: jetzt, gesetz: gesetz === true, stoss: stoss === true, datei, fall });
}

// DIE FALTUNG (rein): Ereignis-Zeilen → { worte: Map id → Wort, gelesen: Map id → Map wer → um, los: Set }. Abgelaufen fällt ein
// Wort nach WORT.lebenMs (ein Gesetz nie), gelöst fällt es ganz; bleiben höchstens WORT.max Worte und WORT.gesetzMax Gesetze (die jüngsten)
function wortFalten(ereignisse, jetzt) {
    const F = { worte: new Map(), gelesen: new Map(), los: new Set(), briefe: new Map() };
    for (const e of ereignisse) wortEinlegen(F, e);
    for (const id of F.los) F.worte.delete(id);
    for (const [m, b] of F.briefe) if (!(jetzt - b.um < BRIEF_REISE.lebenMs)) F.briefe.delete(m); // ein Brief reist BRIEF_REISE.lebenMs, das Buch des Geräts hält ihn länger
    const bleibt = wortBleibt(F.worte, jetzt);
    for (const id of [...F.worte.keys()]) if (!bleibt.has(id)) F.worte.delete(id);
    for (const id of [...F.gelesen.keys()]) if (!F.worte.has(id)) F.gelesen.delete(id);
    return F;
}
// das Fenster der Faltung (rein): die Kennungen, die ein Gerät hält — die jüngsten WORT.gesetzMax Gesetze, die jüngsten WORT.max Worte
// binnen WORT.lebenMs; derselbe Rand gilt beim Mischen (`wortMischen`), sonst brächte der Raum zurück, was die Faltung hier fallen ließ
function wortBleibt(worte, jetzt) {
    const alle = [...worte.values()].sort((a, b) => b.um - a.um);
    return new Set([
        ...alle.filter((w) => w.gesetz).slice(0, WORT.gesetzMax),
        ...alle.filter((w) => !w.gesetz && jetzt - w.um < WORT.lebenMs).slice(0, WORT.max),
    ].map((w) => w.id)); // prettier-ignore
}
function wortEinlegen(F, e) {
    if (!e || typeof e !== "object") return false;
    if (e.w) {
        const w = wortSieben(e.w);
        if (!w || F.worte.has(w.id)) return false;
        F.worte.set(w.id, w);
        return true;
    }
    if (typeof e.g === "string" && /^[0-9a-f]{10}$/.test(e.g) && typeof e.wer === "string" && Number.isFinite(Number(e.um))) {
        const g = F.gelesen.get(e.g) || F.gelesen.set(e.g, new Map()).get(e.g);
        const k = T(e.wer, 82);
        if (!k || g.has(k)) return false;
        g.set(k, Number(e.um));
        return true;
    }
    if (typeof e.los === "string" && /^[0-9a-f]{10}$/.test(e.los) && !F.los.has(e.los)) return F.los.add(e.los), true;
    if (e.b) {
        const b = briefSieben(e.b);
        if (!b || !F.briefe || ((F.briefe.get(b.macher) || {}).um || 0) >= b.um) return false;
        F.briefe.set(b.macher, b);
        return true;
    }
    return false;
}

// das Protokoll des Geräts lesen (eine Datei, kein git) und falten
function wortLesen(jetzt = Date.now(), datei = WORT_LOG) {
    let t = "";
    try {
        t = fs.readFileSync(datei, "utf8");
    } catch {
        /* noch kein Wort an diesem Gerät */
    }
    const ev = [];
    for (const z of t.split("\n"))
        if (z)
            try {
                ev.push(JSON.parse(z));
            } catch {
                /* eine halb geschriebene Zeile zählt nicht */
            }
    return wortFalten(ev, jetzt);
}
// Ereignisse anhängen (nie ersetzen: jeder Schreiber hängt nur an)
// (brief1) ein Brief darunter legt sich im selben Zug in das Brief-Buch des Geräts (`briefeProjizieren`) — am Protokoll des Geräts das
// Buch des Geräts, an einem anderen Protokoll (Selbsttest) nur das genannte `briefeOrt`
function wortAnhaengen(ereignisse, datei = WORT_LOG, briefeOrt = datei === WORT_LOG ? BRIEFE_ORT : null) {
    if (!ereignisse.length) return 0;
    fs.appendFileSync(datei, ereignisse.map((e) => JSON.stringify(e)).join("\n") + "\n");
    const bs = ereignisse.map((e) => e && e.b && briefSieben(e.b)).filter(Boolean);
    if (bs.length && briefeOrt)
        try {
            briefeProjizieren(bs, briefeOrt);
        } catch {
            /* das Ereignis steht im Protokoll — das nächste Anhängen eines jüngeren Briefs legt das Buch */
        }
    return ereignisse.length;
}
// DER WÄCHTER VERDICHTET das Protokoll, wenn es WORT.logMax überschreitet: die Faltung als Ereignisse, umbenannt (nie halb gelesen)
function wortVerdichten(jetzt = Date.now(), datei = WORT_LOG) {
    let st = null;
    try {
        st = fs.statSync(datei);
    } catch {
        return false;
    }
    if (st.size <= WORT.logMax) return false;
    const ev = wortVerdichtet(wortLesen(jetzt, datei));
    fs.writeFileSync(datei + ".neu", ev.map((e) => JSON.stringify(e)).join("\n") + (ev.length ? "\n" : ""));
    fs.renameSync(datei + ".neu", datei);
    return true;
}
// DIE VERDICHTUNG TRÄGT DIE GANZE FALTUNG, nie den Stand zum Reisen (platz7, 10.12.; Koordinator 15:40: „mein Stoß bekommt im
// Minutentakt ALTE Stöße“ mit OMEN-Pfaden, 403865e646 · 0dd012d5aa · e62d7c49ce, > 10 seit 15:30): bis hier schrieb sie `wortStand` —
// gedeckelt auf WORT.sendeB (≈ 91 von 120 Worten); die ältesten Worte des Fensters fielen samt Quittung, der Stand der OMEN trug sie
// noch, `wortMischen` legte sie neu, und der Koordinator hörte sie ungelesen wieder. (rein) Faltung → Ereignisse
function wortVerdichtet(F) {
    const worte = [...F.worte.values()].sort((a, b) => a.um - b.um);
    const gelesen = [...F.gelesen].flatMap(([g, m]) => [...m].map(([wer, um]) => ({ g, wer, um })));
    return [...worte.map((w) => ({ w })), ...gelesen, ...[...F.los].slice(-400).map((id) => ({ los: id })), ...[...((F.briefe && F.briefe.values()) || [])].map((b) => ({ b }))]; // prettier-ignore
}

// DER STAND ZUM REISEN (rein): die Faltung als Daten, gedeckelt auf WORT.sendeB (die ältesten Worte ohne Gesetz fallen zuerst, dann die
// ältesten Briefe) — die jüngsten BRIEF_REISE.max Briefe reisen mit (brief1)
function wortStand(F) {
    const worte = [...F.worte.values()].sort((a, b) => (b.gesetz ? 1 : 0) - (a.gesetz ? 1 : 0) || b.um - a.um);
    const briefe = [...((F.briefe && F.briefe.values()) || [])].sort((a, b) => b.um - a.um).slice(0, BRIEF_REISE.max);
    const S = () => ({ worte, gelesen: Object.fromEntries(worte.filter((w) => F.gelesen.has(w.id)).map((w) => [w.id, Object.fromEntries(F.gelesen.get(w.id))])), los: [...F.los].slice(-200), briefe }); // prettier-ignore
    let s = S();
    while ((worte.length || briefe.length) && JSON.stringify(s).length > WORT.sendeB) ((worte.length ? worte : briefe).pop(), (s = S()));
    return s;
}
// EIN FREMDER STAND (rein): die Ereignisse, die dieses Gerät noch nicht trägt — der Rufer hängt sie an
// — nur, was im Fenster der Faltung hier bleibt (`wortBleibt`): ein Wort, das dieses Gerät schon fallen ließ, ist kein neues
function wortMischen(F, s, jetzt = Date.now()) {
    const neu = [];
    const probe = { worte: new Map(F.worte), gelesen: new Map([...F.gelesen].map(([k, m]) => [k, new Map(m)])), los: new Set(F.los), briefe: new Map(F.briefe || []) }; // prettier-ignore
    const lege = (e) => wortEinlegen(probe, e) && neu.push(e);
    if (!s || typeof s !== "object") return neu;
    for (const w of Array.isArray(s.worte) ? s.worte.slice(0, 2 * WORT.max) : []) lege({ w });
    for (const [g, m] of Object.entries(s.gelesen && typeof s.gelesen === "object" ? s.gelesen : {}).slice(0, 2 * WORT.max))
        for (const [k, um] of Object.entries(m && typeof m === "object" ? m : {}).slice(0, 64)) lege({ g, wer: k, um });
    for (const id of Array.isArray(s.los) ? s.los.slice(0, 400) : []) lege({ los: id });
    for (const b of Array.isArray(s.briefe) ? s.briefe.slice(0, 2 * BRIEF_REISE.max) : []) lege({ b });
    const bleibt = wortBleibt(probe.worte, jetzt);
    return neu.filter((e) => !e.w || (!probe.los.has(e.w.id) && bleibt.has(e.w.id)));
}

// AN WEN (rein): `ich` = { autor, geraet, namen: [Zweig, Baum], dateien: [offen und gelandet im eigenen Baum] } — ein Wort an „alle“,
// an das Gerät, an den Macher, an sein Buch (der Name ohne Ziffer) oder an einen seiner Namen; ein Fund zudem an jeden, dessen Baum
// die Datei offen hält oder zuletzt landete. Das eigene Wort kommt nie zum Sender zurück. `koordinator@<gerät>` (werk 14, die rote
// Kachel): der Koordinator DIESES Geräts — wer `wort --warte` hängt (`ich.koordinator`), oder ein Name aus EINEM Wort ohne Ziffer und
// Strich („koordinator“, „omen“, „gtx“, „meister“; ein Macher trägt eine Ziffer, die Studios des OMEN einen Strich), nie ein Werkzeug
const WERKZEUG_NAMEN = new Set(["folge", "buch", "nachreicher", "andon", "schoepfer", "studio", "unbenannt", "halter", "rauch"]);
const istKoordinator = (ich) => ich.koordinator === true || (/^[a-z]+$/.test(String(ich.autor)) && !WERKZEUG_NAMEN.has(ich.autor));
// DAS GERÄT OHNE SITZUNG (schloss1 8.12.; Schöpfer: „EIN Koordinator hier“ — die OMEN läuft ohne Koordinator-Sitzung, ihre Kachel am Meister
// stand „taub — 24 Stöße ungehört“; im Protokoll 20 Worte an koordinator@LAPTOP-4BN3RL0L, keines von einem Koordinator dort quittiert):
// ein Gerät, an dem binnen WORT_SITZT_MS kein Name ohne Ziffer (kein Werkzeug) ein Wort quittierte, hat keinen Koordinator — ein Wort an
// `koordinator@<gerät>` hört dann der Koordinator des Meisters, und das Gerät ist nie taub. Band: Erlang/OTP Supervisor (Design Principles,
// „Supervision Trees“: ein Kind ohne eigenen Aufseher meldet an den Eltern-Aufseher — 0 Meldungen ins Leere)
const WORT_SITZT_MS = 3 * 3600e3;
const istMeisterGeraet = (g) => ["miguelld", "radeon"].includes(String(g || "").toLowerCase());
const koordGeraet = (a) => (/^koordinator@(.+)$/i.exec(String(a)) || [])[1]?.toLowerCase() || null;
function geraetSitzt(F, geraet, jetzt = Date.now()) {
    const hier = `@${geraet}`.toLowerCase();
    for (const m of F.gelesen.values()) for (const [k, um] of m) if (k.toLowerCase().endsWith(hier) && jetzt - um < WORT_SITZT_MS && istKoordinator({ autor: k.split("@")[0] })) return true; // prettier-ignore
    return false;
}
// (werkzeug1, A39e) DER LESER SITZT AM GERÄT (rein): hört der Koordinator von `koordinator@<gerät>` an diesem Gerät — das Gerät ist der
// Meister oder hat eine Sitzung — oder vertritt ihn der Meister an einem anderen? Nur im ersten Fall öffnet sich ein Pfad dieses Geräts beim Leser
const leserAmGeraet = (F, geraet, jetzt = Date.now()) => istMeisterGeraet(geraet) || geraetSitzt(F, geraet, jetzt);
// die Geräte, deren Worte an den Koordinator der Meister hört (rein): jedes adressierte `koordinator@<gerät>` ohne Sitzung
function wortVertritt(F, jetzt = Date.now()) {
    const g = new Set();
    for (const w of F.worte.values()) for (const a of w.an) if (koordGeraet(a) && !istMeisterGeraet(koordGeraet(a))) g.add(koordGeraet(a));
    return new Set([...g].filter((x) => !geraetSitzt(F, x, jetzt)));
}
function wortAnMich(w, ich) {
    if (w.von === ich.autor && w.geraet === ich.geraet) return false;
    // (platz8, A15) ein Koordinator hört nur seine Klassen — auch, was an „alle“, an sein Gerät oder an seinen Namen ging
    if (istKoordinator(ich) && !koordKlasse(w)) return false;
    const vertritt = istMeisterGeraet(ich.geraet) && ich.vertritt ? ich.vertritt : new Set();
    const koord = istKoordinator(ich) && w.an.some((a) => koordGeraet(a) === String(ich.geraet).toLowerCase() || vertritt.has(koordGeraet(a))); // prettier-ignore
    if (koord) return true;
    const adr = new Set(["alle", ich.geraet, ich.autor, buchVon(ich.autor), ...(ich.namen || [])].filter(Boolean).map((x) => String(x).toLowerCase())); // prettier-ignore
    if (w.an.some((a) => adr.has(a.toLowerCase()))) return true;
    if (wortErbe(w, ich)) return true;
    return !!(w.datei && (ich.dateien || []).includes(w.datei));
}
// DER RÜCKWEG ERBT (tuer3; Koordinator 19:27: schnee8 schickte den FUND e52be0fc27 an licht1, dessen Agent mit vollem Kontext geendet hatte —
// niemand las ihn, licht2 hielt dasselbe Buch): ein Wort an einen Macher, dessen Platz tot ist (`ich.tot`, scripts/lib/brief.cjs `platzTot`),
// geht passiv an jeden lebenden Macher DESSELBEN Buchs (`buchVon`). Band: Erlang/OTP Supervisor („Supervision Trees“, Design Principles):
// stirbt ein Kind, übernimmt ein Geschwister unter demselben Aufseher seine Arbeit — keine Meldung fällt ins Leere. (rein) → der Name des
// Toten oder null
// DAS ERBE FOLGT DER ZEILE, NICHT DEM NAMEN (platz8, A20 zweiter Lauf; der Brief von platz8 9.12. 18:4x trug 13 Worte, 11 davon „ERBE von
// platz4 / platz6 / platz1“ — Rot ihrer Kerne, Forderungen an A21/A22 —, alle im selben Zug quittiert, ihr Nachfolger am Platz las sie nie):
// seit dem Kreis heißen alle Plätze `platz<n>`, `buchVon` ist für alle „platz“. Kennt der Leser die Zeilen der Briefe (`ich.zeilenVon`,
// scripts/lib/brief.cjs `zeileVon`), erbt nur, wer eine Zeile des Toten hält; ohne Zeilen auf beiden Seiten gilt das Buch wie bis hier.
// Band: Jeong, Kim & Zimmermann 2009 (ESEC/FSE, „bug tossing“: 37–44 % der Berichte gehen an den Falschen, der Graph zum Halter senkt das
// um bis 72 %). `mutante` „Erbe am Namen“ ist die Regel bis hier
function wortErbe(w, ich, mutante = null) {
    if (!ich.tot || !/\d$/.test(String(ich.autor || ""))) return null;
    const mein = buchVon(ich.autor).toLowerCase();
    const zeile = (a) => {
        if (!ich.zeilenVon || mutante === "Erbe am Namen") return true;
        const d = ich.zeilenVon(a) || [];
        const m = ich.zeilenVon(ich.autor) || [];
        return d.length || m.length ? d.some((z) => m.includes(z)) : true;
    };
    return w.an.find((a) => /\d$/.test(a) && a.toLowerCase() !== String(ich.autor).toLowerCase() && buchVon(a).toLowerCase() === mein && ich.tot(a) && zeile(a)) || null; // prettier-ignore
}
// EIN WORT ÜBER DER GRENZE WIRD VERWEIGERT, NIE STILL GEKAPPT (platz8, A20 Punkt 5; das Wort 242b8ce516 des Koordinators kam mit 900 von
// ≈ 1 500 Zeichen an, „STEHT oder IM ÜBE“ — das Sieb `T` kürzt auf WORT.textMax, der Auftrag (2)/(3) fehlte dem Macher). (rein) → Absage | null
const wortZuLang = (text) => {
    const n = String(text || "").replace(/[\u0000-\u001f]/g, " ").trim().length; // eslint-disable-line no-control-regex
    return n > WORT.textMax ? `das Wort trägt ${n} Zeichen — der Strom trägt höchstens ${WORT.textMax} (WORT.textMax, scripts/lib/wort.cjs); kürzen oder in zwei Worte teilen, nie still gekappt` : null; // prettier-ignore
};
// die ungelesenen Worte an mich, älteste zuerst
function wortFuer(F, ich, jetzt = Date.now()) {
    return wortFuerDoppel(F, ich, jetzt).neu;
}
// (platz8, A15) EINMAL je Hörer: ein Koordinator hört je Schlüssel (`koordKlasse`) das älteste Wort; ein späteres mit demselben Schlüssel,
// oder eines, dessen Schlüssel er schon quittierte, ist `doppel` — der Leser quittiert es still mit (sonst zählte es `wortTaub`)
// DAS WORT GEHÖRT DEM LEBEN, IN DAS ES GING (ankunft2, A15; Koordinator 9.12.: „ein frisch gestarteter platz4 bekam 68 geerbte STROM-Worte vor
// seinen Brief“ — seit dem Platz-Kreis trägt jedes neue Leben den Namen des alten, und jedes Wort an den Namen, das das alte Leben nicht
// mehr las, stand vorn im ersten Griff des neuen): `ich.lebenSeit` (die Geburt seines Agenten, `lebenSeit`) — ein Wort von davor ist
// `vorher` und wird still quittiert, nie gezeigt; es bleibt nur das Gesetz und der Fund an einer Datei, die sein Baum jetzt hält (ein Fund
// gilt der Datei, nie dem Leben). Das Erbe der Zeile trägt der Brief (`ERBE DER ZEILE`), nie der Strom. Band: Erlang/OTP (ein neu
// gestarteter Prozess beginnt mit leerer Mailbox — die Nachrichten an die tote Pid sind verloren, der Supervisor übergibt nur den Zustand)
function wortFuerDoppel(F, ich, jetzt = Date.now()) {
    const k = wer(ich.autor, ich.geraet);
    // der Koordinator des Meisters hört die Geräte ohne Sitzung mit (schloss1, `wortVertritt`)
    const mit = istMeisterGeraet(ich.geraet) && istKoordinator(ich) ? { ...ich, vertritt: wortVertritt(F, jetzt) } : ich;
    const gelesen = (w) => (F.gelesen.get(w.id) || new Map()).has(k);
    const alle = [...F.worte.values()].filter((w) => wortAnMich(w, mit) && !gelesen(w)).sort((a, b) => a.um - b.um);
    const seit = Number.isFinite(ich.lebenSeit) ? ich.lebenSeit : -Infinity;
    const vorher = new Set(alle.filter((w) => w.um < seit && !w.gesetz && !(w.datei && (ich.dateien || []).includes(w.datei))));
    if (!istKoordinator(ich)) return { neu: alle.filter((w) => !vorher.has(w)), doppel: [], vorher: [...vorher] };
    const schl = (w) => koordKlasse(w).schluessel;
    const gehoert = new Set([...F.worte.values()].filter((w) => gelesen(w) && wortAnMich(w, mit)).map(schl));
    const neu = [];
    const doppel = [];
    for (const w of alle.filter((x) => !vorher.has(x))) (gehoert.has(schl(w)) ? doppel : neu).push(w), gehoert.add(schl(w));
    return { neu, doppel, vorher: [...vorher] };
}
// DIE GEBURT EINES LEBENS (liest; ankunft2, A15): die erste Zeile des jüngsten Transkripts des Agenten, der `autor` heißt (sein Name aus der
// Beschreibung, scripts/lib/haushalt.cjs `haushaltName`) — gesucht zuerst im Ordner der Sitzung des Rufers (`CLAUDE_CODE_SESSION_ID`:
// ein Macher ist ein Unter-Agent dieser Sitzung, ≈ 160 Dateien, ≈ 10 ms), sonst über alle Projekte (scripts/lib/brief.cjs `platzVon`,
// ≈ 300 ms beim ersten Gang). → ms | null (kein Transkript: kein Leben bekannt, der Leser zeigt wie bis hier)
const LEBEN = Object.freeze({ fensterMs: 24 * 3600e3, kopfB: 64 * 1024 });
function lebenSeit(autor, sitzung = process.env.CLAUDE_CODE_SESSION_ID, wurzel = path.join(os.homedir(), ".claude", "projects"), jetzt = Date.now()) {
    if (!/^[a-z][a-z-]*\d+$/.test(String(autor || ""))) return null;
    // die EINE Suche (scripts/lib/haushalt.cjs `transkriptSuche`, platz6 A21): Sitzung zuerst, dann alle Projekte, je vom jüngsten her
    const best = require("./haushalt.cjs").transkriptSuche(autor, { sitzung, wurzel, fensterMs: LEBEN.fensterMs, jetzt });
    if (!best) return null;
    try {
        const fd = fs.openSync(best.f, "r");
        const b = Buffer.alloc(LEBEN.kopfB);
        const n = fs.readSync(fd, b, 0, LEBEN.kopfB, 0);
        fs.closeSync(fd);
        const z = b.subarray(0, n).toString("utf8").split("\n")[0];
        const t = Date.parse(JSON.parse(z).timestamp);
        if (Number.isFinite(t)) return t;
    } catch {}
    try {
        return fs.statSync(best.f).birthtimeMs || null;
    } catch {
        return null;
    }
}
// DIE ZEILE DES OHRS (platz8, A15; `werkbank.cjs wort` am Koordinator): dasselbe Protokoll, dieselbe Stunde, zwei Gesetze — was an seine
// Adresse ging (das Gesetz bis 9.12.: wer adressiert, weckt) ↔ was er hört (`koordKlasse`, je Schlüssel einmal), dazu das Fenster der
// Faltung (wie weit sie zurückreicht). (liest das Protokoll) → { adressiert, ausser, gehoert, doppelt, je, fensterMin }
function wortOhr(geraet, jetzt = Date.now(), datei = WORT_LOG, spanneMs = 3600e3) {
    let t = "";
    try {
        t = fs.readFileSync(datei, "utf8");
    } catch {}
    const roh = new Map();
    const ev = [];
    for (const z of t.split("\n"))
        try {
            const e = z && JSON.parse(z);
            if (!e) continue;
            ev.push(e);
            if (e.w && typeof e.w.id === "string" && !roh.has(e.w.id)) roh.set(e.w.id, e.w);
        } catch {}
    const F = wortFalten(ev, jetzt);
    const g = String(geraet).toLowerCase();
    const vertritt = istMeisterGeraet(geraet) ? wortVertritt(F, jetzt) : new Set();
    const anK = (w) => (Array.isArray(w.an) ? w.an : []).some((a) => /^koordinator$/i.test(a) || koordGeraet(a) === g || vertritt.has(koordGeraet(a))); // prettier-ignore
    const jung = (w) => Number(w.um) <= jetzt && jetzt - Number(w.um) < spanneMs;
    const alt = [...roh.values()].filter((w) => jung(w) && anK(w));
    const ich = { autor: "koordinator", geraet, namen: [], dateien: [], koordinator: true, vertritt };
    const neu = [...F.worte.values()].filter((w) => jung(w) && wortAnMich(w, ich));
    const schl = new Set(neu.map((w) => koordKlasse(w).schluessel));
    const je = {};
    for (const w of neu) je[koordKlasse(w).klasse] = (je[koordKlasse(w).klasse] || 0) + 1;
    // (ankunft2) die Stöße je Schlüssel einmal, und die WECKEN, die sie nach `stossFaellig` auslösten (je 10 s nachgefahren, gebündelt
    // und je Klasse im Intervall): das größte Bündel in KOORD.flutMs ist das Soll der Zeile A15 (≤ 3)
    const st = [...new Map(neu.filter(koordStoss).map((w) => [koordKlasse(w).schluessel, w])).values()];
    const wecken = [];
    const letzt = {};
    const gel = new Map();
    // (platz8, A15) je Wecken die EREIGNISSE, die der Stoß druckt (`stossEreignisse` über `stossZeile`): ihre Länge am Rufer
    const ereignisse = [];
    for (let u = jetzt - spanneMs; st.length && u <= jetzt; u += 10e3) {
        const offen = st.filter((w) => w.um <= u && !gel.has(w));
        const wann = stossFaellig(offen, letzt);
        if (wann == null || wann > u) continue;
        wecken.push(u);
        ereignisse.push(...stossEreignisse(offen.slice().sort((a, b) => a.um - b.um).map((w) => stossZeile(w))));
        for (const w of offen) (gel.set(w, u), (letzt[koordKlasse(w).klasse] = u));
    }
    // DAS ECHTE OHR (die Quittungen des Koordinators im Fenster): was er las, wie oft, wie spät — das Vorher jedes Gesetzes am Protokoll
    const K = `koordinator@${geraet}`.toLowerCase();
    const quitt = new Map();
    for (const e of ev) if (e.g && String(e.wer || "").toLowerCase() === K && Number(e.um) <= jetzt && jung({ um: e.um })) quitt.set(e.g, [...(quitt.get(e.g) || []), Number(e.um)]); // prettier-ignore
    const gelesen = [...quitt.keys()].map((id) => roh.get(id)).filter(Boolean);
    const tor2 = (w) => (koordKlasse(w) || {}).klasse === "tor2";
    const verzug = (xs) => (xs.length ? Math.round(Math.max(...xs) / 1000) : null);
    const handlung = st.map((w) => stossTeile(w).handlung.length);
    const rohZ = st.map((w) => wortZeile(w, jetzt).length);
    let stossMax = 0;
    for (let i = 0, j = 0; i < wecken.length; i++) {
        while (wecken[i] - wecken[j] >= KOORD.flutMs) j++;
        stossMax = Math.max(stossMax, i - j + 1);
    }
    const stoesse = st.length;
    const aeltest = Math.min(...[...F.worte.values()].filter((w) => !w.gesetz).map((w) => w.um));
    const k0 = (w) => koordKlasse({ ...w, von: String(w.von || ""), text: String(w.text || "") });
    const altK = alt.filter(k0);
    // das echte Ohr: gelesen, davon außerhalb seiner Klassen, mehr als einmal gelesen, STROM gelesen, Tor 2 bis zum Lesen (s, das späteste);
    // das Gesetz: Tor 2 bis zum Wecken (s), die Ereignisse des Stoßes (Zahl · über zeileMax · die längste), Zeichen bis zum Griff (die
    // meisten), der Rohtext eines Stoßes (die längste Zeile, über zeileMax)
    // prettier-ignore
    return {
        adressiert: alt.length, ausser: alt.length - altK.length, doppeltVorher: altK.length - new Set(altK.map((w) => k0(w).schluessel)).size, gehoert: schl.size, doppelt: neu.length - schl.size, je, stoesse, wecken: wecken.length, stossMax, fensterMin: Number.isFinite(aeltest) ? Math.round((jetzt - aeltest) / 60e3) : null,
        gelesen: gelesen.length, gelesenAusser: gelesen.filter((w) => !k0(w)).length, gelesenDoppelt: [...quitt.values()].filter((x) => x.length > 1).length, gelesenStrom: gelesen.filter((w) => w.von === "strom").length, tor2Gelesen: verzug(gelesen.filter((w) => tor2(w) && jung(w)).map((w) => Math.min(...quitt.get(w.id)) - w.um)),
        tor2Wecken: verzug(st.filter(tor2).filter((w) => gel.has(w)).map((w) => gel.get(w) - w.um)), ereignisse: ereignisse.length, ereignisUeber: ereignisse.filter((x) => x.length > KOORD.zeileMax).length, ereignisMax: Math.max(0, ...ereignisse.map((x) => x.length)), handlungMax: Math.max(0, ...handlung), rohMax: Math.max(0, ...rohZ), rohUeber: rohZ.filter((n) => n > KOORD.zeileMax).length,
    };
}
// DER NERV DES OHRS (platz8, A15): mehr als KOORD.flutN Worte seiner Klassen binnen KOORD.flutMs an den Koordinator dieses Geräts ist eine
// Flut (EEMUA 191) — eine Klasse spricht zu oft, ihr Erzeuger ist der Täter. (rein) → null | { n, klasse, von, je }
// (ankunft2) gezählt werden die STÖSSE (`koordStoss`), die Post weckt nie; `ohne` (Kennungen) — die Flut ohne diese Worte: der Leser nennt
// sie nur, wenn ERST seine eben gelesenen Worte die Schwelle reißen (einmal je Übertritt, nie in jeder Antwort)
function wortFlut(F, geraet, jetzt = Date.now(), B = KOORD, ohne = null) {
    const g = String(geraet).toLowerCase();
    const je = new Map();
    let n = 0;
    for (const w of F.worte.values()) {
        if (ohne && ohne.has(w.id)) continue;
        if (!(jetzt - w.um < B.flutMs) || !w.an.some((a) => KOORD_ADRESSE.test(a) && (!/@/.test(a) || koordGeraet(a) === g))) continue;
        const kl = koordKlasse(w);
        if (!kl || !kl.stoss) continue;
        n++;
        const x = `${kl.klasse} von ${w.von}`;
        je.set(x, (je.get(x) || 0) + 1);
    }
    if (n <= B.flutN) return null;
    const [top, m] = [...je].sort((a, b) => b[1] - a[1])[0];
    return { n, klasse: top.split(" ")[0], von: top.split(" von ")[1], je: m };
}
// die angehefteten Gesetze an mich (gelesen oder nicht) — der Brief druckt sie unter „Das Gesetz“
function wortGesetze(F, ich) {
    return [...F.worte.values()].filter((w) => w.gesetz && (w.von !== ich.autor || w.geraet !== ich.geraet ? wortAnMich(w, ich) : true)).sort((a, b) => a.um - b.um); // prettier-ignore
}
// TAUB MISST DEN STOSS, NIE DIE POST (werk 18; die Tafel der Nacht 7.12.: „GERÄT DESKTOP-23QVBVH ROT — taub — 1 Worte ungelesen“ für
// [0b29ace94b], ein Wort ohne Stoß — „einheit17 gelandet …“ —, das weder `wort` noch `wort --warte` je quittierte; das „Doppel“
// [58144d2234] ging an den OMEN, nicht an die GTX: 0 Doppel in 120 Worten des Protokolls): taub ist ein Koordinator, den der Stoß nicht
// erreicht — das älteste Wort MIT Stoß an `koordinator@<gerät>` der letzten 3 h, das dort kein Name ohne Ziffer quittierte. Ein Wort ohne
// Stoß ist Post, kein Alarm: es steht vorn in seiner nächsten Antwort. Es fiel die Regel, die taub an der Zahl ungelesener Kennungen
// jeder Art maß. Band: Beyer et al. 2016 (Google SRE, Kap. 6: jeder Ruf muss eine Handlung verlangen — sonst wird er gestrichen);
// Sendelbach & Funk 2013 (AACN Adv Crit Care 24(4):378–86, Alarm-Müdigkeit: wer falsch gerufen wird, hört nicht mehr hin; Drew et al.
// 2014: 89,5 % der Arrhythmie-Alarme einer Intensivstation falsch). → { n, um } des ältesten ungehörten Stoßes oder null
// (schloss1) ein Gerät ohne Sitzung ist nie taub — seine Stöße hört der Meister (`wortVertritt`); taub am Meister zählt sie mit
function wortTaub(F, geraet, jetzt) {
    if (!istMeisterGeraet(geraet) && !geraetSitzt(F, geraet, jetzt)) return null;
    const an = new Set([String(geraet).toLowerCase(), ...(istMeisterGeraet(geraet) ? wortVertritt(F, jetzt) : [])]);
    const hier = `@${geraet}`.toLowerCase();
    // (ankunft2) ein Stoß ist, was ihn WECKT (`koordStoss`) — Tor 2 und das Wort eines Machers trugen das Feld `stoss` und machten ihn taub,
    // obwohl der wartende Ruf sie nie hört
    const offen = [...F.worte.values()].filter((w) => koordStoss(w) && jetzt - w.um < 3 * 3600e3 && w.an.some((x) => an.has(koordGeraet(x))) && ![...(F.gelesen.get(w.id) || new Map()).keys()].some((k) => k.toLowerCase().endsWith(hier) && istKoordinator({ autor: k.split("@")[0] }))); // prettier-ignore
    return offen.length ? { n: offen.length, um: Math.min(...offen.map((w) => w.um)) } : null;
}
const vor = (um, jetzt) => {
    const s = Math.max(0, Math.round((jetzt - um) / 1000));
    return s < 60 ? "eben" : s < 3600 ? `vor ${Math.round(s / 60)} min` : `vor ${Math.round(s / 360) / 10} h`;
};
// EINE ZEILE vor der Antwort: Art · Sender · Alter · Text — die Kennung, damit `wort --los` ein Gesetz lösen kann
function wortZeile(w, jetzt) {
    const art = w.gesetz ? "GESETZ" : w.datei ? `FUND ${w.datei}` : "WORT";
    return `${art} von ${w.von}@${w.geraet} ${vor(w.um, jetzt)} [${w.id}]: ${w.text}`;
}
// FÜR DEN LEITSTAND (rein): die jüngsten Worte mit ihren Lesern — Gesetze zuerst
function wortLeitstand(F, n = 12) {
    const alle = [...F.worte.values()].sort((a, b) => (b.gesetz ? 1 : 0) - (a.gesetz ? 1 : 0) || b.um - a.um).slice(0, n);
    return alle.map((w) => ({ id: w.id, von: w.von, geraet: w.geraet, an: w.an, text: w.text, um: w.um, gesetz: !!w.gesetz, datei: w.datei || null, gelesen: [...(F.gelesen.get(w.id) || new Map()).keys()].slice(0, 12) })); // prettier-ignore
}

// EIN GESETZ GILT ERST VERKÜNDET (werk 16; Schöpfer 6.12. ≈ 22:10: „werden wir driften durch die änderung der champion.md oder robuster
// dadurch?“ — 15 Köpfe änderten champion.md in 14 Tagen, 124 → 167 Zeilen, kein Koordinator las eine Änderung, bevor sie galt): landet ein
// Kopf eine Änderung am Gesetz der Macher (`.claude/agents/champion.md`, CLAUDE.md), legt `lande` EIN Wort mit Stoß an die Koordinatoren
// aller gehörten Geräte — Datei, Zeilen +/−, die neuen Zeilen selbst. Band: Art. 82 GG (ein Gesetz tritt erst mit der Verkündung in
// Kraft — niemand ist an eine Regel gebunden, die keiner bekanntgab); Readback in der Luftfahrt (ICAO Doc 4444 §4.5.7.5: die Anweisung
// gilt erst, wenn sie zurückgelesen ist) — hier ist das Zurücklesen die Quittung `g` im Protokoll. `d` = [{ datei, plus, minus, neu: [Zeile],
// kopf }] — `kopf` ist der Kopf, der DIESE Datei zuletzt änderte (nie die Spitze der Linie: am 6.12. nannte das erste Wort de674e9aff, den
// Kopf der Quelltext-Wand, statt 6ac941d1 — wer dem Griff folgte, las das falsche Diff); `kopf` am Ruf ist nur der Ersatz
const GESETZ_DATEIEN = Object.freeze([".claude/agents/champion.md", "CLAUDE.md"]);
function verkuendung(autor, kopf, d, geraete) {
    if (!d.length) return null;
    const z = (s) => String(s).replace(/\s+/g, " ").trim();
    const k = (x) => String(x.kopf || kopf).slice(0, 10);
    const koepfe = [...new Set(d.map(k))];
    const teile = d.map((x) => `${x.datei} +${x.plus} −${x.minus}${x.neu.length ? `: ${x.neu.map((l) => `„${z(l).slice(0, 140)}“`).join(" ")}` : ""}`); // prettier-ignore
    const text = `GESETZ GEÄNDERT — ${autor} landete ${koepfe.join(" · ")}: ${teile.join(" · ")} — es gilt ab dem nächsten Brief; lies es, ehe ein Macher danach arbeitet (${koepfe.map((h) => `\`git show ${h} -- ${d.filter((x) => k(x) === h).map((x) => x.datei).join(" ")}\``).join(" · ")})`; // prettier-ignore
    return { an: [...new Set(geraete)].slice(0, 8).map((g) => `koordinator@${g}`), text: T(text, WORT.textMax), stoss: true };
}

// ═══ EINE WERKBANK ÜBER ALLE GERÄTE (netz1, 8.12.; Schöpfer: „die macher können die sitzung, die werkbank über p2p nutzen … wir brauchen ja
// eine stabile und geniale p2p sitzung“ · „konflikte bei parallelen arbeiter, noch nicht wie die profis sauber … mit auschecken“) ═══
// (a) DER RUF AN EINE FREMDE TÜR: `werkbank.cjs <griff> --geraet <name>` fährt den Ruf über den Raum der Werkstatt an den Wächter jenes
// Geräts (`an: <peerId>`, signaling-server.js), der Wächter ruft SEINE Tür und schickt die Antwort zurück — samt der Datei, die der Akt
// schrieb (das Bild), gepackt in Stücken; keine Claude-Sitzung am fremden Gerät. Band: Unreal Multi-User Editing (Concert: EINE Sitzung
// auf einem Server, jeder Client tritt bei, Transaktionen reisen über den Server); RFC 6455 trägt jede Länge, der Dienst deckelt
// `data` auf 65 536 Zeichen → ein Stück ≤ RAUM_RUF.stueckZ
// `evalNamen` (tuer1 8.12.): ein `/eval` reist nur unter einem dieser Namen und OHNE Code — der Wächter dort baut den Code selbst
// (`blick-spieler`: der Frame des Spielers, werkbank.cjs BLICK_SPIELER); ein fremder Code läuft nie an einer fremden Welt
// `werk-empfang` (platz6, Schlange B10a): ein geteiltes Werk reist als DATEN (`werkCode`, der Code des Teilens) — der Wächter dort baut den
// Empfang aus ihm (scripts/lib/teilen.cjs `teilenCodeB`, die Geste des Empfängers `empfangeWerk`), die Wände des Spiels prüfen ihn
// `/befehl` (tuer2 8.12.; Koordinator: „ein Ruf, der JEDEN Werkbank-Befehl an der OMEN ausführt“): DER WÄCHTER FÜHRT EINEN BEFEHL DER
// WERKBANK AN SEINEM GERÄT AUS — `{ argv }` geht nie an die Tür; der Wächter dort startet `werkbank.cjs <argv>` aus SEINEM Baum (der Code
// der Linie, außerhalb jeder Sitzung, unter dem Namen des Rufers, an seiner Tür) und antwortet mit Ausgang, Ausgabe und Fehlern
// (werkbank.cjs `wacheBefehl`). `dienste`: Befehle, die einen Dienst des Geräts starten, führt nur sein Wecker aus (`erwachen`), nie ein
// Ruf. Ein Wächter älteren Codes weist den Weg beim Namen ab, nie still
// `amGeraet` (tuer3 8.12.; Fund schnee6: `reise` aus einem Baum mit OMEN-Heim lief an die Meister-Welt :4496, Akt 2724): bis hier reiste
// nur, was die Liste `wege` nannte — jeder andere Griff der Welt (`/reise`, `/fahrt`, `/probe` und 26 weitere) fiel STILL an die Tür
// dieses Geräts. Jetzt umgekehrt: JEDER Weg der Welt reist, nur der Stand des Machers und die Dienste des Geräts bleiben (`amGeraet`) —
// ein vergessener Weg geht an die richtige Welt, nie still an die falsche. DER STAND DES MACHERS IST EIN SATZ (Koordinator 17:35: schnee7
// an der OMEN führte Schritte und Heim an der Radeon, patina5 stand an der OMEN „ohne Brief gestartet“): `/schritt` reist mit seinem
// Brief an die Heim-Tür — Brief, Schritte, Heim und Ende stehen an EINER Tür; nur die Zeichnung der Mappe bleibt am Gerät ihrer Blätter
const RAUM_RUF = Object.freeze({ stueckZ: 48000, quittungMs: 15000, wiederMs: 10000, gedaechtnisMs: 600000, dateiMax: 12 * 1024 * 1024, amGeraet: Object.freeze(["/mappe", "/wort", "/uebergabe", "/neustart", "/stop", "/reload", "/studio", "/sieh", "/welt"]), befehl: "/befehl", dienste: Object.freeze(["start", "folge", "buch", "nerv", "wache", "reload", "erwachen"]), evalNamen: Object.freeze(["blick-spieler", "werk-empfang"]) }); // prettier-ignore
// (rein) reist ein Weg ohne Flag an die Heim-Tür? jeder Weg der Welt außer dem Stand und den Diensten des Geräts
const wegReist = (weg) => /^\/[a-z][\w-]*$/.test(String(weg)) && !RAUM_RUF.amGeraet.includes(weg) && weg !== RAUM_RUF.befehl;
// (platz6, A22) die Zeichnung der Mappe reist, wenn die SEITE reist (`{ seite }`, die Bilder eingebettet): ein Macher mit fernem Heim
// zeichnet sie an seiner Heim-Tür, nie als Akt an der Welt dieses Geräts; ohne Flag bleibt `/mappe` am Gerät (die Seite als Pfad)
const rufReist = (weg, last) => (wegReist(weg) || weg === RAUM_RUF.befehl || (weg === "/mappe" && typeof (last && last.seite) === "string")) && (weg !== "/eval" || RAUM_RUF.evalNamen.includes(last && last.name)); // prettier-ignore
// DER TAUSCH REIST ALS ÄNDERUNG (tuer1 8.12.; Schöpfer: „das es für den macher so ist als obs auf der radeon wäre, nicht träger ist“):
// die Tür dort trägt die Blobs der Linie schon (ihre Folge zieht sie) — über den Raum geht je Datei nur die Kennung der Basis, die
// Kennung des Ergebnisses und die Hunks dazwischen; der Wächter dort setzt den Text aus seinem Blob zusammen und prüft die Kennung des
// Ergebnisses, ehe die Tür ihn sieht. Fehlt ihm die Basis, sagt er es beim Namen und der Rufer schickt den ganzen Text (Bazel Remote
// Execution: FindMissingBlobs, dann nur das Fehlende). Band: Tridgell & Mackerras 1996 (rsync, tech report Tab. 1): 24 MB tar
// 1.99.10 → 2.0.0, übertragen 2,26 MB (9,4 %) bei Blöcken von 500 B — hier: die Änderung ≤ 10 % des Texts
const blobKennung = (text) => { const b = Buffer.from(text, "utf8"); return crypto.createHash("sha1").update(`blob ${b.length}\0`).update(b).digest("hex"); }; // prettier-ignore
// (rein) Geduld-Diff (Bram Cohen, patience diff): gemeinsamer Anfang und Schluss, dann die Zeilen, die in beiden Mitten genau einmal
// stehen, als Anker in steigender Folge (längste steigende Teilfolge) — dazwischen rekursiv; ohne Anker ist die Mitte EIN Hunk.
// → Hunks [[ab, n, [zeilen]]]: ab der Zeile `ab` (0-basiert in der Basis) fallen `n` Zeilen, `zeilen` stehen an ihrer Stelle
function hunksAus(basis, neu) {
    const a = String(basis).split("\n");
    const b = String(neu).split("\n");
    const h = [];
    const geh = (a0, a1, b0, b1, tiefe) => {
        while (a0 < a1 && b0 < b1 && a[a0] === b[b0]) a0++, b0++;
        while (a0 < a1 && b0 < b1 && a[a1 - 1] === b[b1 - 1]) a1--, b1--;
        if (a0 === a1 && b0 === b1) return;
        if (a0 === a1 || b0 === b1 || tiefe > 64) return void h.push([a0, a1 - a0, b.slice(b0, b1)]);
        const zaehl = (x, v0, v1) => { const m = new Map(); for (let i = v0; i < v1; i++) { const e = m.get(x[i]); m.set(x[i], e ? [e[0] + 1, e[1]] : [1, i]); } return m; }; // prettier-ignore
        const ma = zaehl(a, a0, a1);
        const mb = zaehl(b, b0, b1);
        const paare = [];
        for (const [z, [n, i]] of ma) { const o = mb.get(z); if (n === 1 && o && o[0] === 1) paare.push([i, o[1]]); } // prettier-ignore
        if (!paare.length) return void h.push([a0, a1 - a0, b.slice(b0, b1)]);
        paare.sort((x, y) => x[1] - y[1]);
        // längste steigende Teilfolge in `ab` (Geduld-Sortierung mit Rückzeigern)
        const stapel = [];
        const zurueck = new Array(paare.length);
        for (let k = 0; k < paare.length; k++) {
            let lo = 0, hi = stapel.length; // prettier-ignore
            while (lo < hi) { const m = (lo + hi) >> 1; if (paare[stapel[m]][0] < paare[k][0]) lo = m + 1; else hi = m; } // prettier-ignore
            zurueck[k] = lo ? stapel[lo - 1] : -1;
            stapel[lo] = k;
        }
        const anker = [];
        for (let k = stapel[stapel.length - 1]; k >= 0; k = zurueck[k]) anker.unshift(paare[k]);
        let pa = a0, pb = b0; // prettier-ignore
        for (const [i, j] of anker) geh(pa, i, pb, j, tiefe + 1), (pa = i + 1), (pb = j + 1);
        geh(pa, a1, pb, b1, tiefe + 1);
    };
    geh(0, a.length, 0, b.length, 0);
    return h.sort((x, y) => x[0] - y[0]);
}
// (rein) die Hunks auf die Basis → der Text
function hunksAnwenden(basis, hunks) {
    const a = String(basis).split("\n");
    const aus = [];
    let p = 0;
    for (const [ab, n, z] of hunks) {
        if (!(Number.isInteger(ab) && Number.isInteger(n) && ab >= p && n >= 0 && ab + n <= a.length && Array.isArray(z))) throw new Error(`Hunk ${ab}+${n} passt nicht auf die Basis (${a.length} Zeilen, ab ${p})`); // prettier-ignore
        for (let i = p; i < ab; i++) aus.push(a[i]);
        for (const x of z) aus.push(String(x));
        p = ab + n;
    }
    for (let i = p; i < a.length; i++) aus.push(a[i]);
    return aus.join("\n");
}
// (rein bis auf `basenVon(namen)` — EINE Frage je Zug, A22c) die Texte eines Tauschs → { texte (nur, was ganz reisen muss), aenderung: { d: { basis, blob, hunks } } };
// `basenVon([d])` → { d: der Text, den die Linie trägt, oder null (neue Datei: sie reist ganz) } — EINE Frage je Zug, nie eine je Datei;
// die Änderung reist nur, wenn sie kleiner ist
function tauschAenderung(texte, basenVon) {
    const ganz = {};
    const aenderung = {};
    const namen = Object.keys(texte || {}).filter((d) => typeof texte[d] === "string"); // eine gelöschte Datei (null) reist als null
    const basen = (namen.length && basenVon(namen)) || {};
    for (const [d, t] of Object.entries(texte || {})) {
        const basis = typeof t === "string" && typeof basen[d] === "string" ? basen[d] : null;
        const hunks = typeof basis === "string" ? hunksAus(basis, t) : null;
        if (hunks && hunksAnwenden(basis, hunks) === t && JSON.stringify(hunks).length < t.length / 2) aenderung[d] = { basis: blobKennung(basis), blob: blobKennung(t), hunks }; // prettier-ignore
        else ganz[d] = t;
    }
    return { texte: ganz, aenderung };
}
// (rein bis auf `blobeLesen([kennung])` → { kennung: Text | null }, EINE Frage je Zug) am Wächter: die Änderungen → die ganzen Texte,
// jede Kennung geprüft; `fehlt` nennt die Basen, die er nicht trägt
function tauschZusammen(last, blobeLesen) {
    const texte = { ...(last.texte || {}) };
    const fehlt = [];
    const liste = Object.entries(last.aenderung || {});
    const blobe = (liste.length && blobeLesen(liste.map(([, x]) => String(x.basis)))) || {};
    for (const [d, x] of liste) {
        const basis = blobe[String(x.basis)];
        if (typeof basis !== "string" || blobKennung(basis) !== x.basis) {
            fehlt.push(d);
            continue;
        }
        const t = hunksAnwenden(basis, x.hunks);
        if (blobKennung(t) !== x.blob) throw new Error(`${d}: das Ergebnis trägt ${blobKennung(t).slice(0, 10)} statt ${String(x.blob).slice(0, 10)} — die Hunks passen nicht`); // prettier-ignore
        texte[d] = t;
    }
    const aus = { ...last, texte };
    delete aus.aenderung;
    return { last: aus, fehlt };
}
// DIE BASEN EINES ZUGS IN EINER FRAGE (platz9, A22c): bis hier fragte jede Datei eines Zugs git in einem eigenen Prozess (`git show`,
// `cat-file blob`) — 76 Dateien eines Studio-Rufs 14,3 s an der Radeon, die 11–14 s VOR dem Raum; `git cat-file --batch` liest alle
// über EINEN Prozess: 1,1 s. Band: Bazel 2019 „Builds without the Bytes“ / REAPI v2 `BatchReadBlobs` — Blobe reisen gebündelt, je Zug
// eine Frage. `fragen` = Objektnamen (`origin/welt:<pfad>` oder Kennung) → je Frage der Text oder null; ohne Holen (GIT_NO_LAZY_FETCH)
function gitBlobe(cwd, fragen, env = process.env) {
    if (!fragen.length) return [];
    const g = require("child_process").spawnSync("git", ["cat-file", "--batch"], { cwd, input: `${fragen.join("\n")}\n`, maxBuffer: 1 << 29, windowsHide: true, env: { ...env, GIT_NO_LAZY_FETCH: "1" } }); // prettier-ignore
    return g.status === 0 ? catFileTeilen(g.stdout, fragen.length) : fragen.map(() => null);
}
// (rein) die Ausgabe von `git cat-file --batch` → je Frage der Text oder null („<frage> missing“); die Größe zählt Bytes, nie Zeichen
function catFileTeilen(buf, n) {
    const aus = [];
    let i = 0;
    while (aus.length < n && i < buf.length) {
        const nl = buf.indexOf(10, i);
        if (nl < 0) break;
        const kopf = buf.toString("utf8", i, nl).split(" ");
        i = nl + 1;
        if (kopf.length !== 3 || !/^\d+$/.test(kopf[2])) {
            aus.push(null);
            continue;
        }
        const g = Number(kopf[2]);
        aus.push(kopf[1] === "blob" ? buf.toString("utf8", i, i + g) : null);
        i += g + 1;
    }
    while (aus.length < n) aus.push(null);
    return aus;
}
// die Namen der Geräte (dieselbe Tafel wie scripts/lib/brief.cjs GERAET_NAME): der Rufer nennt „omen“, „gtx“, „radeon“ oder den Rechnernamen
const GERAETE = Object.freeze({ MiguellD: "Radeon", "LAPTOP-4BN3RL0L": "OMEN", "DESKTOP-23QVBVH": "GTX" });
// (rein) `--geraet <name>` → der Rechnername, oder null für DIESES Gerät; ein unbekannter Name wirft beim Namen
function geraetAufloesen(name, hier = geraetHier()) {
    const n = String(name || "").trim().toLowerCase();
    if (!n) return null;
    const host = Object.keys(GERAETE).find((h) => h.toLowerCase() === n || GERAETE[h].toLowerCase() === n) || (/^[\w.-]{1,40}$/.test(String(name)) ? String(name) : null); // prettier-ignore
    if (!host) throw new Error(`--geraet „${name}“: kein Gerät (${Object.entries(GERAETE).map(([h, g]) => `${g.toLowerCase()} = ${h}`).join(", ")})`); // prettier-ignore
    return host.toLowerCase() === String(hier).toLowerCase() ? null : host;
}
// (A39) DAS HEIM TRÄGT ZWEI TÜREN — Schott statt Ausschluss (Nygard 2007, Bulkhead; Mitzenmacher 2001: zwei Wahlen → Höchstlast
// ln ln n / ln 2 statt ln n / ln ln n): die STAND-Tür (Brief, Schritte, Mappe, Studio) ist das gewählte Heim, die Meister-Radeon
// eingeschlossen; die TAUSCH-Tür (tausch, probe, bild, blick) ist an der Meister-Tür immer die Tausch-Welt — die Meister-Welt tauscht nie
const HEIM_TUEREN = Object.freeze({ meister: "Radeon", tausch: Object.freeze({ geraet: "OMEN", port: 4851 }) });
// (A135) die Absage eines Griffs an ein stummes Heim nennt die andere Tür aus dem Wunden-Gedächtnis dieses Geräts (brief.cjs tuerDaneben)
const tuerDanebenText = (host) => { const B = require("./brief.cjs"); return B.tuerDaneben(host, B.fremdGedaechtnis(), Date.now()).text; }; // prettier-ignore
// (rein) ist das Gerät (Anzeige- oder Rechnername) die Meister-Radeon?
const istMeister = (geraet) => [String(geraet || ""), GERAETE[geraet] || ""].some((g) => g.toLowerCase() === HEIM_TUEREN.meister.toLowerCase()); // prettier-ignore
// (rein) die Tausch-Tür eines Heims { geraet, port } → { geraet, port }: am Meister die Tausch-Welt, sonst das Heim selbst; ohne Heim null
const heimTausch = (heim) => (!heim || !heim.geraet ? null : istMeister(heim.geraet) ? { ...HEIM_TUEREN.tausch } : { geraet: heim.geraet, port: heim.port }); // prettier-ignore
// (A28) DAS ENDE ERREICHT JEDE TÜR DES PLATZES (Gray & Cheriton 1989, Leases: ein Halter, der schweigt, verliert sein Recht binnen der
// Frist, 10 s) — die Edits eines Machers liegen an der Tausch-Tür, sein Stand am Heim; das Ende ruft beide. (rein) Heim → [{ geraet, port, art }]
const platzEndeTueren = (heim) => {
    const t = heimTausch(heim);
    if (!t) return [];
    const h = { geraet: heim.geraet, port: heim.port, art: "heim" };
    return t.geraet === h.geraet && Number(t.port) === Number(h.port) ? [h] : [h, { ...t, art: "tausch" }];
};
// (rein, NERV) die gerufenen Türen gegen die Türen des Heims → "" oder der Bruch mit der Tür, die das Ende nicht erreichte
const platzEndeHaelt = (heim, gerufen) => {
    const fehlt = platzEndeTueren(heim).filter((t) => !(gerufen || []).some((g) => g.geraet === t.geraet && Number(g.port) === Number(t.port)));
    return fehlt.length ? `platzEnde: ${fehlt.map((t) => `${t.art} ${t.geraet} :${t.port}`).join(", ")} nicht gerufen — die Edits des Platzes bleiben dort stehen (Täter scripts/lib/werkbank-reflex-start.cjs platzEnde)` : ""; // prettier-ignore
};
function platzEndeSelbsttest() {
    const f = [];
    const r = platzEndeTueren({ geraet: "Radeon", port: 4496 });
    if (r.length !== 2 || r[1].geraet !== "OMEN" || r[1].port !== 4851) f.push(`platzEndeTueren Radeon :4496 → ${JSON.stringify(r)} (Soll Heim + OMEN :4851)`);
    const o = platzEndeTueren({ geraet: "OMEN", port: 4851 });
    if (o.length !== 1) f.push(`platzEndeTueren OMEN :4851 → ${o.length} Türen (Soll 1)`);
    if (platzEndeTueren(null).length) f.push("platzEndeTueren ohne Heim → Türen (Soll keine)");
    if (platzEndeHaelt({ geraet: "Radeon", port: 4496 }, r)) f.push("Nerv platzEndeHaelt feuert bei allen Türen gerufen");
    // die Mutante „nur das Heim“ (der Stand vor A28: platz5 ließ drei Edits an :4851 stehen) muss feuern
    if (!/tausch OMEN :4851/.test(platzEndeHaelt({ geraet: "Radeon", port: 4496 }, [r[0]]))) f.push("Mutante nur-Heim: der Nerv platzEndeHaelt schweigt");
    return f;
}
// (rein) geht ein reisender Weg an die Tausch-Tür? jeder Weg der Welt außer dem Stand des Machers (`/schritt` bleibt an der Stand-Tür)
const wegTauscht = (weg) => wegReist(weg) && weg !== "/schritt";
// (A39b) DIE MEISTER-TÜR LÄDT FÜR KEINEN MACHER (OWASP Top 10 2021 A01, 94 % der Apps geprüft, 3,81 % Inzidenz: „except for public
// resources, deny by default“, die Prüfung am Server): an der Meister-Tür (Radeon :4496) laden, starten neu und stoppen nur die FREIEN
// Autoren; jeder andere Rufer — ein Macher, „unbenannt“ — erhält eine Absage mit Grund und der Tausch-Tür (heimTausch). `/uebergabe` lädt nie
const TUER_LAEDT = Object.freeze({ port: 4496, wege: Object.freeze(["/reload", "/neustart", "/stop"]), frei: Object.freeze(["koordinator", "meister", "folge"]) }); // prettier-ignore
// (rein) { geraet, port, weg, autor } → null (der Weg darf) oder der Satz der Absage mit Grund und Griff
function tuerWegAbsage({ geraet, port, weg, autor } = {}) {
    if (!istMeister(geraet) || Number(port) !== TUER_LAEDT.port || !TUER_LAEDT.wege.includes(weg)) return null;
    const wer = String(autor || "unbenannt").trim().toLowerCase();
    if (TUER_LAEDT.frei.includes(wer)) return null;
    const t = heimTausch({ geraet, port });
    return `${weg} an der Meister-Tür ${HEIM_TUEREN.meister} :${TUER_LAEDT.port}: abgesagt für ${wer} — laden, neu starten und stoppen dürfen hier nur ${TUER_LAEDT.frei.join(", ")} (A39b, verweigern als Vorgabe); dein Werk lädt an der Tausch-Tür ${t.geraet} :${t.port} (\`tausch … --aus <baum>\`, \`reload --geraet ${t.geraet.toLowerCase()}\`), die Meister-Welt bringt die Folge`; // prettier-ignore
}
// (rein) der Wächter jenes Geräts unter den Teilnehmern des Raums (`wache-<Rechner 20>-<pid>`, buchWache): der jüngste (zuletzt beigetreten)
const wacheVon = (host, peers) => [...peers].reverse().find((p) => typeof p === "string" && p.startsWith(`wache-${String(host).slice(0, 20)}-`)) || null; // prettier-ignore
// (rein) PACKEN: ein Wert → Stücke { i, n, z } (deflateRaw · base64), jedes ≤ RAUM_RUF.stueckZ; SAMMELN: die Stücke einer Kennung → der Wert
function rufPacken(wert) {
    const z = require("zlib").deflateRawSync(Buffer.from(JSON.stringify(wert))).toString("base64");
    const n = Math.max(1, Math.ceil(z.length / RAUM_RUF.stueckZ));
    return Array.from({ length: n }, (_, i) => ({ i, n, z: z.slice(i * RAUM_RUF.stueckZ, (i + 1) * RAUM_RUF.stueckZ) }));
}
function rufSammeln(korb, s) {
    if (!s || !Number.isInteger(s.i) || !Number.isInteger(s.n) || s.n < 1 || s.n > 4096 || s.i < 0 || s.i >= s.n || typeof s.z !== "string") return undefined; // prettier-ignore
    const k = korb.n === s.n ? korb : Object.assign(korb, { n: s.n, teile: new Array(s.n), da: 0 });
    if (k.teile[s.i] == null) (k.teile[s.i] = s.z), k.da++;
    if (k.da < k.n) return undefined;
    return JSON.parse(require("zlib").inflateRawSync(Buffer.from(k.teile.join(""), "base64"), { maxOutputLength: 1 << 26 }).toString("utf8"));
}
// (rein) WO DIE DATEI EINES AKTS STEHT: `datei` oben, im Ergebnis (`eval`) oder im inneren Akt einer Schau (`innen`: ein fernes `bild`, das
// die Tür als Schau fuhr, legt sein Bild dort ab — mappe2 8.12.: es kam ohne Datei an) → das Objekt, das sie trägt, oder null; der Wächter
// liest dort, der Rufer schreibt dort den Pfad am eigenen Gerät zurück — EIN Ort für beide
const rufDateiTraeger = (o) => [o, o && o.ergebnis, o && o.innen].find((x) => x && typeof x === "object" && typeof x.datei === "string") || null; // prettier-ignore
// (rein) die Datei, die ein Akt schrieb — nur ein Bild oder JSON dieses Akts reist mit
// (platz8 A159, Fund platz7 867bceaaf3) DAS ROTE BILD REIST WIE DAS GRÜNE: ein Akt, der ABNAHME ROT warf, nennt sein Bild nur im Fehler
// („… · ROT-Bild <pfad>-rot.png“, werkbank-lande-abnahme.cjs `rotBildAus`) — bis hier blieb es an der Tür dort, `probe -- bild` brachte 0 Bilder heim
const ROT_BILD_IM_FEHLER = /ROT-Bild (\S+\.png)/;
const rufDatei = (o) => {
    const t = rufDateiTraeger(o);
    if (t && /\.(png|jpe?g|json)$/i.test(t.datei)) return t.datei;
    const rot = [o, o && o.innen].map((x) => x && typeof x === "object" && typeof x.fehler === "string" && ROT_BILD_IM_FEHLER.exec(x.fehler)).find(Boolean); // prettier-ignore
    return rot ? rot[1] : null;
};
// (rein) der Ort am Gerät des Rufers: das rote Bild eines Rufs mit `datei` landet als `<datei>-rot.png` (wie an der Tür hier), das grüne als `<datei>`
const zielDerDatei = (ziel, dort) => (/-rot\.png$/i.test(String(dort)) && !/-rot\.png$/i.test(ziel) ? ziel.replace(/(\.png)?$/i, "-rot.png") : ziel);
// (rein, werkzeug1 A43) DER BELEG EINES BILDS — `<bild>.abnahme.json` neben jedem png UND jpg; EINE Regel für beide Enden des Raums und
// die Hand. Gray & Reuter 1993 (Transaction Processing): ein Ergebnis ohne seinen Beleg ist nicht übergeben — 0 Bilder ohne Beleg
const bildBelegPfad = (p) => (typeof p === "string" && /\.(jpe?g|png)$/i.test(p) ? p.replace(/\.(jpe?g|png)$/i, "") + ".abnahme.json" : null);
// DAS BILD VON SEINER TÜR (reise1 9.12., FUND f79a9167fc: `reise --geraet omen` rechnete ΔBild aus Bildern, die am Gerät des RUFERS
// lagen — die Tür dort schrieb ihre an Pfade, die nur dort gelten, über den Raum reist je Antwort EINE Datei). Ein Bild gilt beim Rufer
// nur, wenn es von der Tür kam, an der sein Akt lief: an diesem Gerät (`kam` true) liegt die Datei der Tür hier; über den Raum nur die
// mitgereiste (`kamPfad`, der Pfad hier, den `raumRufEinmal` ihrem Träger schrieb). Jeder andere Pfad der Antwort gälte nur dort —
// er fällt (`datei` null, `dort` nennt ihn, `dateiFehlt` den Grund), so liest kein Griff mehr, was hier zufällig liegt. Jeder Träger nennt
// seine Tür (`tuer` „<Gerät> :<Port>“); stempelte die Tür sich selbst (die Wege der Tür, tuer-wege.cjs) und nennt eine andere als die
// gerufene, ist das DER NERV: das Bild fällt beim Namen beider Türen. Band: Dean & Ghemawat 2004 (OSDI, MapReduce §3.4) — das Rechnen
// geht zu den Daten (Blöcke zu 64 MB in 3 Kopien, die Eingabe lokal gelesen, das Netz ist knapp): das Maß rechnet die Tür, wo ihre
// Bilder liegen, über den Raum reisen die Zahl und EIN Bild. → die Zahl der gefallenen Pfade (rein bis auf die Träger der Antwort)
const BILD_VON = Object.freeze({ tiefe: 4, breite: 64 });
const tuerGleich = (a, b) => { const [x, y] = [a, b].map((t) => /^(\S+)(?: :(\d+))?/.exec(String(t || "")) || []); return !!x[1] && x[1].toLowerCase() === String(y[1] || "").toLowerCase() && (!x[2] || !y[2] || x[2] === y[2]); }; // prettier-ignore
// (werkzeug1, A39e) DER PFAD IM TEXT GILT NUR AM GERÄT SEINES LESERS (FUND 11793f170f: `satz`, `schirm`, `bild --geraet omen` nannten
// der Radeon D:/omen/wt/offen/artifacts/werkbank/…, `dort` druckte die Ausgabe der OMEN roh): jeder absolute Pfad in einem Text einer
// fernen Antwort wird der Pfad hier, wenn seine Datei mitreiste (`kamDort` → `kamPfad`), sonst sein Ort im Baum mit der Tür, an der er
// liegt — nie ein Pfad, der hier ins Leere zeigt. Band: Waldo, Wyant, Wollrath, Kendall 1994 (Sun TR-94-29) — Schwelle 0 fremde Pfade. (rein)
const PFAD_IM_TEXT = /(?<![\w/\\.])(?:[A-Za-z]:[\\/]|\/(?:home|Users|mnt)\/)[^\s"'`„“|,;()[\]<>]*[^\s"'`„“|,;()[\]<>.:…]/g;
// (platz1, A60) EIN PFAD, EINE SCHREIBWEISE: jeder Lauf von Trennern ist EIN „/“ — der Text einer fernen Antwort trägt JSON (`\\`), und bis
// hier blieb „artifacts//werkbank//bild-….png (an OMEN)“ am Leser stehen, obwohl genau diese Datei mitreiste (Akt 4968: die Zeile log 1 von 1)
const pfadEins = (p) => String(p || "").replace(/[\\/]+/g, "/");
const pfadGleich = (a, b) => !!a && !!b && pfadEins(a).toLowerCase() === pfadEins(b).toLowerCase();
// (rein) DER NERV DER REISE: ein Pfad, der auf die mitgereiste Datei endet, steht noch als Ort der Tür im Text — still, solange pfadGleich trägt
function reiseHaelt(q, { kamPfad, kamDort, tuer }) {
    const name = kamDort && pfadEins(kamDort).split("/").pop().toLowerCase();
    if (!name || !kamPfad || pfadGleich(q, kamDort) || pfadEins(q).split("/").pop().toLowerCase() !== name) return null;
    return `NERV reiseHaelt: die mitgereiste Datei ${name} stand im Text als Ort der Tür ${tuer} (${q} ≠ ${pfadEins(kamDort)}; Schwelle 0 fremde Pfade, Waldo 1994) — Täter scripts/lib/wort.cjs pfadEins`; // prettier-ignore
}
function pfadeAmLeser(s, { tuer, kamPfad = null, kamDort = null, nerven = null }) {
    return String(s).replace(PFAD_IM_TEXT, (p) => {
        const q = pfadEins(p);
        // nur der Pfad einer DATEI (Bild, Seite, Log, Stand) — ein Baum ohne Endung ist ein Name des Geräts (`baum`, Heim), kein Leseort
        if (!/\.[A-Za-z0-9]{2,5}$/.test(q) || pfadGleich(q, kamPfad)) return p;
        if (kamDort && kamPfad && pfadGleich(q, kamDort)) return pfadEins(kamPfad);
        const nerv = reiseHaelt(q, { kamPfad, kamDort, tuer });
        if (nerv && nerven) nerven.push(nerv);
        const r = /\/((?:artifacts|scripts|worlds|referenz|vision|docs|ablage)\/.*)$/.exec(q);
        return `${r ? r[1] : q.split("/").pop()} (an ${tuer})`;
    });
}
function bildVon(o, { tuer, kam = false, kamPfad = null, kamDort = null } = {}) {
    let fiel = 0;
    const nerven = [];
    const text = (v) => (!kam && typeof v === "string" && v.length < 200000 ? pfadeAmLeser(v, { tuer, kamPfad, kamDort, nerven }) : v);
    const geh = (x, t) => {
        if (!x || typeof x !== "object" || t > BILD_VON.tiefe) return;
        if (Array.isArray(x)) {
            for (let i = 0; i < Math.min(x.length, BILD_VON.breite); i++) if (typeof x[i] === "string") x[i] = text(x[i]);
            return void x.slice(0, BILD_VON.breite).forEach((y) => geh(y, t + 1));
        }
        if (typeof x.datei === "string" && /\.(png|jpe?g|json)$/i.test(x.datei)) {
            const selbst = typeof x.tuer === "string" ? x.tuer : null;
            const grund = !(kam || (kamPfad && x.datei === kamPfad)) ? `das Bild blieb an der Tür ${tuer} (${x.datei}) — hier liegt es nicht, gelesen wird es nie` : selbst && !tuerGleich(selbst, tuer) ? `NERV bildVon: das Bild nennt die Tür ${selbst}, gerufen war ${tuer}` : null; // prettier-ignore
            if (grund) {
                Object.assign(x, { dort: x.datei, datei: null, dateiFehlt: grund });
                fiel++;
            }
            if (x.tuer === undefined) x.tuer = tuer;
        }
        for (const [k, v] of Object.entries(x)) {
            if (k === "fern" || k === "fernDatei" || k === "dort" || k === "fracht") continue; // die Fracht trägt Pfade dort als SCHLÜSSEL, raum-halter bildet sie auf hier ab
            if (typeof v === "string") x[k] = text(v);
            else if (v && typeof v === "object") geh(v, t + 1);
        }
    };
    geh(o, 0);
    if (nerven.length && o && typeof o === "object") o.reiseNerv = nerven[0]; // der Rufer (raum-halter.cjs, Hand) trägt ihn in seine Zeile
    return fiel;
}
function bildVonSelbsttest() {
    const f = [];
    // lokal: die Datei der Tür liegt hier, jeder Träger nennt die Tür
    const l = { datei: "a.png", reise: { erst: { datei: "e.png" } } };
    if (bildVon(l, { tuer: "Radeon :4496", kam: true }) !== 0 || l.datei !== "a.png" || l.reise.erst.tuer !== "Radeon :4496") f.push(`lokal: ${JSON.stringify(l)}`); // prettier-ignore
    // über den Raum (der Fall des Funds): nur der mitgereiste Träger bleibt, der Pfad der Tür dort fällt — die Mutante (alles bleibt) feuert
    const r = { datei: "C:/hier/fern-omen-s.png", reise: { erst: { datei: "C:/dort/e.png" }, steht: { datei: "C:/dort/s.png" } } };
    if (bildVon(r, { tuer: "OMEN :4851", kamPfad: "C:/hier/fern-omen-s.png" }) !== 2 || r.datei !== "C:/hier/fern-omen-s.png" || r.reise.erst.datei !== null || r.reise.steht.dort !== "C:/dort/s.png" || !/blieb an der Tür OMEN :4851/.test(r.reise.erst.dateiFehlt)) f.push(`über den Raum: ${JSON.stringify(r)}`); // prettier-ignore
    // nichts kam (zu groß, fehlte dort): keine Datei bleibt lesbar
    const n = { innen: { datei: "C:/dort/b.png" } };
    if (bildVon(n, { tuer: "OMEN :4851" }) !== 1 || n.innen.datei !== null) f.push(`ohne mitgereiste Datei: ${JSON.stringify(n)}`);
    // DER NERV: die Tür stempelte sich als Radeon, gerufen war die OMEN → das Bild fällt; dieselbe Tür (der Port fehlt beim Rufer) → still
    const v = { datei: "x.png", tuer: "Radeon :4496" };
    if (bildVon(v, { tuer: "OMEN :4851", kam: true }) !== 1 || v.datei !== null || !/^NERV bildVon/.test(v.dateiFehlt)) f.push(`der Nerv feuert nicht: ${JSON.stringify(v)}`); // prettier-ignore
    const s = { datei: "x.png", tuer: "OMEN :4851" };
    if (bildVon(s, { tuer: "OMEN", kam: true }) !== 0 || s.datei !== "x.png") f.push(`der Nerv feuert ohne Bruch: ${JSON.stringify(s)}`);
    // (A39e) der Pfad im TEXT einer fernen Antwort: die mitgereiste Datei wird der Pfad hier, jeder andere nennt Ort im Baum und Tür,
    // ein Baum ohne Endung bleibt; lokal bleibt alles — die Mutante „der Pfad reist“ (der Text ungefiltert) feuert
    const tx = { aus: "BILD D:\\omen\\wt\\offen\\artifacts\\werkbank\\schirm-4851.jpg · Seite D:/omen/wt/offen/artifacts/meister/m.html.", zeilen: ["Mappe C:/Users/x/AnazhRealm-OMEN/AnazhRealm-mess/artifacts/a-mappe.html", "Baum D:/omen/wt/offen"], b: "D:/omen/wt/offen/artifacts/werkbank/s.png", fernDatei: { dort: "D:/omen/wt/offen/artifacts/werkbank/s.png", hier: "C:/hier/fern-omen-s.png" } }; // prettier-ignore
    bildVon(tx, { tuer: "OMEN :4851", kamPfad: "C:/hier/fern-omen-s.png", kamDort: "D:/omen/wt/offen/artifacts/werkbank/s.png" });
    const fremd = (v) => /[A-Za-z]:[\\/](?!hier\/)/.test(v.replace("Baum D:/omen/wt/offen", ""));
    if (fremd(tx.aus) || !tx.aus.includes("artifacts/werkbank/schirm-4851.jpg (an OMEN :4851)") || !/artifacts\/meister\/m\.html \(an OMEN :4851\)\.$/.test(tx.aus)) f.push(`pfad-reist: der Text der fernen Antwort nennt einen Pfad dort: ${tx.aus}`); // prettier-ignore
    if (fremd(tx.zeilen.join(" ")) || tx.zeilen[1] !== "Baum D:/omen/wt/offen" || tx.b !== "C:/hier/fern-omen-s.png" || tx.fernDatei.dort !== "D:/omen/wt/offen/artifacts/werkbank/s.png") f.push(`pfad-reist: Zeilen, Baum oder mitgereiste Datei: ${JSON.stringify(tx)}`); // prettier-ignore
    const lo = { aus: "BILD D:/omen/wt/offen/artifacts/werkbank/x.jpg" };
    if (bildVon(lo, { tuer: "Radeon :4496", kam: true }) !== 0 || lo.aus !== "BILD D:/omen/wt/offen/artifacts/werkbank/x.jpg") f.push(`pfad-reist: lokal wurde der Text umgeschrieben: ${lo.aus}`); // prettier-ignore
    if (!fremd("BILD D:/omen/wt/offen/artifacts/werkbank/x.jpg")) f.push("die Mutante „der Pfad reist“ blieb still");
    // (A60, Akt 4968) der Text ist JSON: „D:\\omen\\…\\s.png“ IST die mitgereiste Datei → der Pfad hier, kein „(an OMEN)“, der Nerv still;
    // die Mutante (der alte Spalter, nur EIN „\“ je Trenner) läge als „artifacts//werkbank//s.png (an OMEN :4851)“ → reiseHaelt feuert
    const js = { aus: '"datei": "D:\\\\omen\\\\wt\\\\offen\\\\artifacts\\\\werkbank\\\\s.png", "seite": "D:\\\\omen\\\\wt\\\\offen\\\\artifacts\\\\m.html"' }; // prettier-ignore
    bildVon(js, { tuer: "OMEN :4851", kamPfad: "C:/hier/fern-omen-s.png", kamDort: "D:\\omen\\wt\\offen\\artifacts\\werkbank\\s.png" });
    if (!js.aus.includes('"datei": "C:/hier/fern-omen-s.png"') || /s\.png \(an/.test(js.aus) || !js.aus.includes("artifacts/m.html (an OMEN :4851)") || js.reiseNerv) f.push(`json-pfad: die mitgereiste Datei blieb Ort der Tür: ${js.aus} ${js.reiseNerv || ""}`); // prettier-ignore
    if (!reiseHaelt("D:/omen/wt/gast-x/artifacts/werkbank/s.png", { kamPfad: "C:/hier/fern-omen-s.png", kamDort: "D:/omen/wt/offen/artifacts/werkbank/s.png", tuer: "OMEN :4851" })) f.push("reiseHaelt schweigt, obwohl die mitgereiste Datei als Ort der Tür steht"); // prettier-ignore
    if (reiseHaelt("D:/omen/wt/offen/artifacts/werkbank/s.png", { kamPfad: "C:/hier/x.png", kamDort: "D:\\omen\\wt\\offen\\artifacts\\werkbank\\s.png", tuer: "OMEN" }) || reiseHaelt("D:/omen/a/b.png", { kamPfad: "C:/hier/x.png", kamDort: "D:/omen/s.png", tuer: "OMEN" })) f.push("reiseHaelt feuert ohne Bruch"); // prettier-ignore
    return f;
}

// DER RUFER (`werkbankRuf` mit `--geraet`, scripts/lib/welt-boot.cjs): tritt dem Raum bei, findet den Wächter, schickt den Ruf, wartet auf
// die Quittung (RAUM_RUF.quittungMs — sonst lebt dort kein Wächter, beim Namen) und dann ohne Frist auf die Antwort; geht der Wächter
// fort, fällt der Ruf beim Namen. Die mitgereiste Datei liegt danach am Gerät des Rufers (`ablage`), `datei` nennt sie
// `basenVon(namen)` (tuer1): die Texte der Linie aller Dateien in EINER Frage — ein `/tausch` mit Texten reist dann als Änderung (`tauschAenderung`); sagt der
// Wächter, ihm fehle eine Basis (`basisFehlt`), geht derselbe Ruf EINMAL mit den ganzen Texten dieser Dateien
async function raumRuf(r) {
    const { host, weg, nutzlast, basenVon } = r;
    const ganz = nutzlast && nutzlast.texte && basenVon ? tauschAenderung(nutzlast.texte, basenVon) : null;
    if (!ganz || !Object.keys(ganz.aenderung).length) return raumRufEinmal(r);
    // die Änderung reist EINGEHÜLLT (`raum`): ein Wächter älteren Codes reicht die Hülle an seine Tür, die sie ohne Ziel abweist
    // (`ohneZiel`, nie ein halber Tausch) — dann reisen die Texte ganz, wie bei der fehlenden Basis
    // der Ort der Datei am Gerät des Rufers bleibt außen (`raumRufEinmal` liest ihn dort, tuer3: das Blatt eines fernen Studios)
    const o = await raumRufEinmal({ ...r, nutzlast: { raum: { ...nutzlast, texte: ganz.texte, aenderung: ganz.aenderung }, ...(typeof nutzlast.datei === "string" ? { datei: nutzlast.datei } : {}) } }); // prettier-ignore
    const fehlt = o && Array.isArray(o.basisFehlt) && o.basisFehlt.length ? `dem Wächter fehlt die Basis von ${o.basisFehlt.join(", ")} (seine Folge zog die Linie noch nicht)` : o && o.ohneZiel ? "der Wächter dort trägt die Änderung noch nicht (älterer Code)" : null; // prettier-ignore
    if (!fehlt) return Object.assign(o, { raum: { aenderung: Object.keys(ganz.aenderung).length, ganz: Object.keys(ganz.texte).length } }); // prettier-ignore
    console.error(`FERN · ${host}: ${fehlt} — die Texte reisen ganz`);
    return raumRufEinmal(r.id ? { ...r, id: `${r.id}b` } : r); // eine eigene Kennung: das Gedächtnis dort trägt die erste Antwort (basisFehlt)
}
// DIE GLIEDER DES RUNDWEGS (rein; platz3, A22b): aus den Uhren eines Rufs die vier Glieder in ms — Sockel (bis der Raum offen ist) ·
// Raum (bis sein Willkommen den Wächter nennt) · Quittung (bis der Wächter dort annimmt) · Antwort (bis sie ganz hier ist); ein Glied
// ohne Uhr fehlt (null) → { sockel, raum, quittung, antwort, ganz, text }
function rundwegGlieder({ t0, offen = null, raum = null, quittung = null, ende }) {
    const d = (a, b) => (a != null && b != null ? Math.max(0, b - a) : null);
    const g = { sockel: d(t0, offen), raum: d(offen, raum), quittung: d(raum, quittung), antwort: d(quittung != null ? quittung : raum, ende), ganz: d(t0, ende) }; // prettier-ignore
    return { ...g, text: `Sockel ${g.sockel ?? "–"} · Raum ${g.raum ?? "–"} · Quittung ${g.quittung ?? "–"} · Antwort ${g.antwort ?? "–"} ms` };
}

function raumRufEinmal({ broker, host, weg, nutzlast, autor, baum, ablage, port = null, id: idAussen = null }) {
    if (!rufReist(weg, nutzlast)) return Promise.reject(new Error(`--geraet ${host}: der Griff ${weg}${weg === "/eval" ? ` „${(nutzlast && nutzlast.name) || ""}“` : ""} reist nicht über den Raum (jeder Weg der Welt außer ${RAUM_RUF.amGeraet.join(" ")}, dazu ${RAUM_RUF.befehl}; /eval nur als ${RAUM_RUF.evalNamen.join(", ")})`)); // prettier-ignore
    // (platz2 A50) die Kennung kommt von außen, wenn der Rufer sie über seinen eigenen Tod hinweg trägt (die Hand: Journal-Kennung des Griffs)
    const id = typeof idAussen === "string" && /^[\w-]{6,48}$/.test(idAussen) ? idAussen : crypto.randomBytes(6).toString("hex");
    const ich = `ruf-${geraetHier().slice(0, 20)}-${process.pid}-${id.slice(0, 4)}`;
    // der Ort am Gerät des RUFERS — die fremde Tür wählt ihren; am `/tausch` ist `datei` das BUCH (tuer1: bis hier fiel es hier heraus,
    // die Tür dort sagte „der Tausch trägt weder kern noch datei“ — kein Tausch eines Buchs beim Namen reiste je über den Raum)
    // (platz8 A159) der innere Akt einer Probe trägt seinen Ort ebenso: er gilt hier, die Tür dort wählt ihren (bis hier schrieb sie an den
    // Pfad dieses Geräts und das Bild kam als `fern-<gerät>-…` an, nie am genannten Ort)
    const innenLast = weg === "/probe" && nutzlast && nutzlast.innen && nutzlast.innen.last && typeof nutzlast.innen.last.datei === "string" ? nutzlast.innen.last : null; // prettier-ignore
    const ziel = weg !== "/tausch" && nutzlast && typeof nutzlast.datei === "string" ? nutzlast.datei : innenLast ? innenLast.datei : null;
    // ein `/eval` reist ohne Code: der Wächter dort baut ihn unter dem Namen (RAUM_RUF.evalNamen)
    const last = { ...(nutzlast || {}), ...(ziel && !innenLast ? { datei: undefined } : {}), ...(innenLast ? { innen: { ...nutzlast.innen, last: { ...innenLast, datei: undefined } } } : {}), ...(weg === "/eval" ? { code: undefined } : {}) }; // prettier-ignore
    return new Promise((ja, nein) => {
        let ws = null, wache = null, quittiert = false, korb = {}, frist = null, hin = null, teile = null, fort = null, fertig = false, wieder = 0; // prettier-ignore
        const uhr = { t0: Date.now() }; // die Glieder des Rundwegs (`rundwegGlieder`): Sockel · Raum · Quittung · Antwort
        const ende = (fehler, wert) => {
            if (fertig) return;
            fertig = true;
            clearTimeout(frist);
            if (fort) clearTimeout(fort.frist);
            try {
                ws.close();
            } catch {}
            return fehler ? nein(fehler) : ja(wert);
        };
        const quittungFrist = () => (clearTimeout(frist), (frist = setTimeout(() => ende(new Error(`--geraet ${host}: ${wache ? `der Wächter ${wache} quittierte den Ruf ${weg} nicht in ${RAUM_RUF.quittungMs / 1000} s (sein Code trägt den Raum-Ruf noch nicht?)` : `kein Wächter von ${host} im Raum am ${broker} binnen ${RAUM_RUF.quittungMs / 1000} s`}`)), RAUM_RUF.quittungMs))); // prettier-ignore
        quittungFrist();
        const istWache = (p) => typeof p === "string" && p.startsWith(`wache-${String(host).slice(0, 20)}-`);
        // ALLE STÜCKE (tuer1): der Wächter sammelt sie (`rufSammeln`) — bis hier fiel jeder Ruf über ein Stück beim Namen, also jeder Tausch
        // eines Buchs über ≈ 150 kB (stamm/siedlung-bewohner.js 712 kB); die Antwort reiste schon in Stücken
        const senden = () => {
            for (const t of teile) ws.send(JSON.stringify({ type: "subworld-net", worldId: "werkstatt", an: wache, data: JSON.stringify({ type: "werk-ruf", pv: 1, id, von: geraetHier(), ...t }) })); // prettier-ignore
        };
        // DER RUF STIRBT NICHT MIT EINEM ABBRUCH (platz8, RAUM HÄLT; vorher fielen 4 Rufe „der Wächter … verließ den Raum mitten im Ruf“ genau
        // beim Wechsel seines Codes): geht der Wächter fort oder bricht der eigene Sockel, wartet der Rufer RAUM_RUF.wiederMs auf einen Wächter
        // desselben Geräts und schickt DENSELBEN Ruf (dieselbe Kennung, derselbe Name des Rufers) noch einmal — der Wächter fährt ihn nie
        // doppelt (`rufBedienen`: läuft er, quittiert er nur; ist er fertig, kommt die Antwort aus seinem Gedächtnis)
        const verloren = (grund) => {
            if (fertig) return;
            wache = null;
            if (!fort) fort = { grund, frist: setTimeout(() => ende(new Error(`--geraet ${host}: ${grund} — binnen ${RAUM_RUF.wiederMs / 1000} s kam kein Wächter wieder`)), RAUM_RUF.wiederMs) }; // prettier-ignore
        };
        const wiederDa = (w) => {
            wache = w;
            if (fort) clearTimeout(fort.frist), (fort = null), wieder++, quittiert || quittungFrist();
            senden();
        };
        const oeffne = () => {
            const sock = (ws = new WebSocket(broker));
            sock.addEventListener("open", () => (uhr.offen = uhr.offen || Date.now(), sock.send(JSON.stringify({ type: "join", room: "werkstatt", peerId: ich })))); // prettier-ignore
            sock.addEventListener("error", () => {});
            sock.addEventListener("close", () => {
                if (fertig || sock !== ws) return;
                if (!teile) return ende(new Error(`--geraet ${host}: der Raum am ${broker} antwortet nicht`));
                verloren(`der Raum am ${broker} schloss den Sockel mitten im Ruf ${weg}`);
                setTimeout(() => fertig || oeffne(), 500);
            });
            sock.addEventListener("message", (ev) => {
                if (sock !== ws) return;
                let m = null;
                try {
                    m = JSON.parse(String(ev.data));
                } catch {
                    return;
                }
                if (m.type === "welcome" && Array.isArray(m.peers)) {
                    const da = wacheVon(host, m.peers);
                    if (teile) return void (da && wiederDa(da)); // der eigene Sockel kam wieder: derselbe Ruf an den Wächter von jetzt
                    if (!da) return ende(new Error(`--geraet ${host}: kein Wächter dieses Geräts im Raum am ${broker} (Teilnehmer: ${m.peers.filter((p) => String(p).startsWith("wache-")).join(", ") || "keine Wächter"}) · ${tuerDanebenText(host)}`)); // prettier-ignore
                    teile = rufPacken({ weg, last, autor, baum });
                    hin = { stuecke: teile.length, zeichen: teile.reduce((n, t) => n + t.z.length, 0) }; // was über den Raum ging (die FERN-Zeile nennt es)
                    uhr.raum = Date.now();
                    wache = da;
                    return void senden();
                }
                if (m.type === "peer-leave" && m.peerId === wache) return void verloren(`der Wächter ${wache} verließ den Raum mitten im Ruf ${weg}`);
                if (m.type === "peer-join" && teile && !wache && istWache(m.peerId)) return void wiederDa(m.peerId);
                if (m.type !== "subworld-net" || !istWache(m.peerId) || typeof m.data !== "string") return;
            let s = null;
            try {
                s = JSON.parse(m.data);
            } catch {
                return;
            }
            if (!s || s.type !== "werk-antwort" || s.id !== id) return;
            if (s.quittung) return (quittiert = true), (uhr.quittung = uhr.quittung || Date.now()), clearTimeout(frist);
            // A35: der Halter sagt selbst ab — hinter seinem Sockel steht seit der Gnade kein Wächter (raum-halter.cjs `halterStumm`)
            if (s.stumm) return ende(new Error(`--geraet ${host}: HEIM STUMM seit ${new Date(s.stumm.seit || 0).toTimeString().slice(0, 5)} — hinter dem Sockel ${s.stumm.name || m.peerId} steht kein Wächter mehr; der Griff ${weg} ist abgesagt, nichts lief dort · ${tuerDanebenText(host)}`)); // prettier-ignore
            let w;
            try {
                w = rufSammeln(korb, s);
            } catch (e) {
                return ende(new Error(`--geraet ${host}: die Antwort ließ sich nicht entpacken — ${e.message}`));
            }
            if (w === undefined) return;
            if (w.fehler && !w.o) return ende(new Error(`--geraet ${host}: ${w.fehler}`));
            const o = w.o;
            if (w.datei && typeof w.datei.b64 === "string") {
                const aus = ziel ? path.resolve(zielDerDatei(ziel, w.datei.name)) : path.join(ablage, `fern-${String(host).toLowerCase()}-${path.basename(w.datei.name).replace(/[^\w.-]/g, "_")}`); // prettier-ignore
                fs.mkdirSync(path.dirname(aus), { recursive: true });
                fs.writeFileSync(aus, Buffer.from(w.datei.b64, "base64"));
                const traeger = rufDateiTraeger(o);
                if (traeger) traeger.datei = aus;
                // der Beleg des Bilds liegt neben ihm (`bildBelegPfad`, jpg wie png) — so trägt `lande` ein Bild der fernen Tür; kam keiner,
                // nennt `fernDatei.beleg` null und der Griff sagt es in derselben Antwort (raum-halter.cjs `handBelegZeile`)
                const belegHier = bildBelegPfad(aus);
                const belegKam = !!(belegHier && w.beleg && typeof w.beleg.b64 === "string");
                if (belegKam) fs.writeFileSync(belegHier, Buffer.from(w.beleg.b64, "base64"));
                o.fernDatei = { dort: w.datei.name, hier: aus, bytes: w.datei.bytes, ...(belegHier ? { beleg: belegKam ? belegHier : null } : {}) }; // prettier-ignore
            }
            o.fern = { geraet: host, wache: m.peerId, quittiert, ms: w.ms, hin, her: korb.n || 1, glieder: rundwegGlieder({ ...uhr, ende: Date.now() }), ...(wieder ? { wieder } : {}) }; // prettier-ignore
            // das Bild gilt hier nur, wenn es mitreiste (`bildVon`, FUND f79a9167fc): jeder andere Pfad der Antwort ist ein Pfad der Tür dort
            bildVon(o, { tuer: `${GERAETE[host] || host}${port ? ` :${port}` : ""}`, kamPfad: o.fernDatei ? o.fernDatei.hier : null, kamDort: o.fernDatei ? o.fernDatei.dort : null }); // prettier-ignore
            return ende(null, o);
            });
        };
        oeffne();
    });
}

// DER WÄCHTER ANTWORTET (rein bis auf das Lesen der Datei): die Antwort der eigenen Tür → die Stücke zurück; `fehler` ohne Antwort
function rufAntwort(o, fehler, ms) {
    const w = { o: o || null, ...(fehler ? { fehler: String(fehler).slice(0, 600) } : {}), ms };
    const d = rufDatei(o);
    if (d)
        try {
            const st = fs.statSync(d);
            if (st.size <= RAUM_RUF.dateiMax) w.datei = { name: d, bytes: st.size, b64: fs.readFileSync(d).toString("base64") };
            else w.o.fernDateiZuGross = `${d}: ${st.size} B über ${RAUM_RUF.dateiMax} B — sie bleibt am Gerät`;
            // (tuer1) der Beleg eines Bilds reist mit ihm: bis hier lag `<bild>.abnahme.json` nur am Gerät der Tür, `lande` sah kein fernes Bild
            const beleg = bildBelegPfad(d);
            if (w.datei && beleg && fs.existsSync(beleg)) w.beleg = { b64: fs.readFileSync(beleg).toString("base64") };
        } catch {
            /* der Akt nannte eine Datei, die nicht da ist: die Antwort reist ohne sie */
        }
    return rufPacken(w);
}

// DER WÄCHTER BEDIENT DEN RUF (`buchWache`, und der Selbsttest am echten Dienst): `koerbe` Map id → Korb, `s` das Stück, `von` der Rufer,
// `tuerRuf(weg, last, { autor, baum })` die eigene Tür, `zurueck(daten)` sendet an den Rufer → die Zeile fürs Log, oder null (Stück fehlt noch)
// `blobeLesen(kennungen)` → { kennung: Text } in EINER Frage (git cat-file --batch, A22c) — der Text des Blobs am Gerät des Wächters oder null: ein Tausch, der als Änderung reist, wird hier ganz
async function rufBedienen(koerbe, s, von, tuerRuf, zurueck, blobeLesen = () => ({})) {
    // DAS GEDÄCHTNIS DER KENNUNG (platz8, RAUM HÄLT): ein Ruf bleibt RAUM_RUF.gedaechtnisMs unter seiner Kennung — kommt er nach einem Abbruch
    // wieder (der Rufer wiederholt, `raumRufEinmal`), quittiert der Wächter nur, solange er läuft, und schickt dieselbe Antwort, wenn er
    // fertig ist: die Tür fährt jeden Ruf genau EINMAL
    for (const [id, x] of koerbe) if (Date.now() - (x.um || 0) > RAUM_RUF.gedaechtnisMs) koerbe.delete(id);
    const k = koerbe.get(s.id) || koerbe.set(s.id, { um: Date.now() }).get(s.id);
    if (k.laeuft || k.antwort) {
        if (s.i !== 0) return null;
        zurueck({ quittung: true });
        if (k.antwort) for (const t of k.antwort) zurueck(t);
        // (platz2 A50) läuft er noch, hört der neue Rufer mit: die Antwort geht an jeden, der unter dieser Kennung rief (die Hand nach
        // einer Übergabe ruft mit derselben Kennung, raum-halter.cjs raumKennung) — sonst wartete er auf eine Antwort, die nur der Tote bekam
        else (k.auch || (k.auch = new Map())).set(von, zurueck); // je Sockel EIN Hörer
        return `RUF von ${von}: ${s.id} wiederholt — ${k.antwort ? "die Antwort aus dem Gedächtnis" : "er läuft noch, quittiert"}`;
    }
    let r;
    try {
        r = rufSammeln(k, s);
    } catch (e) {
        koerbe.delete(s.id);
        for (const t of rufAntwort(null, `der Ruf ließ sich nicht entpacken: ${e.message}`, 0)) zurueck(t);
        return `RUF von ${von}: unlesbar`;
    }
    if (r === undefined) return null;
    Object.assign(k, { laeuft: true, teile: null, um: Date.now() });
    zurueck({ quittung: true });
    const t0 = Date.now();
    const autor = String(r.autor || "fern").replace(/[^\w.-]/g, "").slice(0, 40) || "fern";
    let o = null, fehler = null; // prettier-ignore
    if (!rufReist(r.weg, r.last)) fehler = `der Griff ${r.weg} reist nicht über den Raum`;
    else
        try {
            const z = r.last && r.last.raum && r.last.raum.aenderung ? tauschZusammen(r.last.raum, blobeLesen) : { last: r.last || {}, fehlt: [] }; // prettier-ignore
            o = z.fehlt.length ? { basisFehlt: z.fehlt } : await tuerRuf(r.weg, z.last, { autor, baum: `${String(r.baum || "?").slice(0, 30)}@${String(s.von || "?").slice(0, 20)}` }); // prettier-ignore
        } catch (e) {
            fehler = `die Tür an ${geraetHier()}: ${e.message}`;
        }
    const teile = rufAntwort(o, fehler, Date.now() - t0);
    Object.assign(k, { laeuft: false, antwort: teile, um: Date.now() });
    for (const z of [zurueck, ...[...(k.auch || [])].filter(([v]) => v !== von).map(([, h]) => h)]) for (const t of teile) z(t);
    k.auch = null;
    return `RUF von ${autor}@${String(s.von || "?").slice(0, 40)}: ${r.weg} · ${Date.now() - t0} ms · ${teile.length} Stück${teile.length === 1 ? "" : "e"}${fehler ? ` · FEHLER ${fehler.slice(0, 160)}` : ""}`; // prettier-ignore
}
// DER SELBSTTEST AM ECHTEN DIENST (async): signaling-server.js an einem freien Port in diesem Prozess, ein Wächter `wache-<Gerät>-…` mit einer
// Attrappe der Tür, die ein Bild von 1,3 MB schreibt — `raumRuf` holt Antwort und Bild ganz; ein Gerät ohne Wächter fällt beim Namen in der
// Frist; ein Griff außerhalb der Liste (`/eval`) reist nie
async function raumRufSelbsttest() {
    const f = [...bildVonSelbsttest().map((x) => `bildVon: ${x}`)];
    // die Hunks (rein): 200 zufällige Änderungen (Zeilen fallen, kommen, tauschen, Anfang und Ende) setzen sich genau wieder zusammen
    for (let k = 0; k < 200; k++) {
        const a = Array.from({ length: 5 + (k % 40) }, (_, i) => (i % 7 === 3 ? "}" : `z${(i * 7919 + k) % 97}`));
        const b = a.slice();
        for (let n = 0; n < 1 + (k % 5); n++) {
            const p = (k * 31 + n * 17) % (b.length + 1);
            if (n % 3 === 0) b.splice(p, 1);
            else if (n % 3 === 1) b.splice(p, 0, `neu${k}-${n}`, "}");
            else b[p % b.length] = `anders${n}`;
        }
        const [A, B] = [a.join("\n") + (k % 2 ? "\n" : ""), b.join("\n")];
        if (hunksAnwenden(A, hunksAus(A, B)) !== B) f.push(`Hunks ${k}: der Text setzt sich nicht wieder zusammen`);
    }
    const port = 45000 + (process.pid % 2000);
    process.env.ANAZH_SIGNALING_PORT = String(port);
    const S = require(path.join(__dirname, "..", "..", "signaling-server.js"));
    const broker = `ws://127.0.0.1:${port}`;
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "raum-ruf-"));
    const bild = path.join(tmp, "bild-1.png");
    const bytes = crypto.randomBytes(1300000);
    fs.writeFileSync(bild, bytes);
    fs.writeFileSync(path.join(tmp, "bild-1.abnahme.json"), '{"beleg":1}');
    const erstDort = path.join(tmp, "reise-4851-erst.png");
    fs.writeFileSync(erstDort, "ein Bild einer früheren Reise an diesem Gerät");
    const W = new WebSocket(broker);
    const koerbe = new Map();
    const gerufen = [];
    try {
        await new Promise((ja, nein) => (W.addEventListener("open", ja), W.addEventListener("error", () => nein(new Error(`kein Dienst an ${broker}`))))); // prettier-ignore
        W.send(JSON.stringify({ type: "join", room: "werkstatt", peerId: "wache-TESTGERAET-1" }));
        W.addEventListener("message", (ev) => {
            const m = JSON.parse(String(ev.data));
            if (m.type !== "subworld-net") return;
            const s = JSON.parse(m.data);
            if (s.type === "werk-ruf") rufBedienen(koerbe, s, m.peerId, async (weg, last, wer) => (gerufen.push([weg, last, wer]), weg === "/tausch" ? { ms: 3 } : weg === "/reise" ? { datei: bild, reise: { erst: { datei: erstDort } }, ms: 5 } : { datei: bild, ms: 7 }), (d) => W.send(JSON.stringify({ type: "subworld-net", worldId: "werkstatt", an: m.peerId, data: JSON.stringify({ type: "werk-antwort", pv: 1, id: s.id, ...d }) })), (ks) => Object.fromEntries(ks.map((k) => [k, blobs.get(k) || null]))); // prettier-ignore
        });
        // die Linie am Gerät des Wächters: ein Buch von ≈ 600 kB, dessen Blob er trägt (der Zufall macht es unpackbar klein)
        const zeilen = Array.from({ length: 9000 }, (_, i) => `const z${i} = "${crypto.randomBytes(24).toString("base64")}";`);
        const basis = zeilen.join("\n") + "\n";
        const blobs = new Map([[blobKennung(basis), basis]]);
        const neu = [...zeilen.slice(0, 40), "// neu", ...zeilen.slice(41, 8000), "const k = 1;", ...zeilen.slice(8000)].join("\n") + "\n";
        await new Promise((ja) => setTimeout(ja, 150));
        const o = await raumRuf({ broker, host: "TESTGERAET", weg: "/bild", nutzlast: { px: 1 }, autor: "netz1", baum: "AnazhRealm-diaet", ablage: tmp }); // prettier-ignore
        const hier = o.fernDatei && o.fernDatei.hier;
        if (!hier || !fs.readFileSync(hier).equals(bytes) || o.datei !== hier || o.ms !== 7 || !o.fern.quittiert) f.push(`das Bild kam nicht ganz über den Raum: ${JSON.stringify({ ...o, fern: o.fern })}`); // prettier-ignore
        const belegHier = hier ? hier.replace(/\.png$/i, "") + ".abnahme.json" : "";
        if (!belegHier || !fs.existsSync(belegHier) || fs.readFileSync(belegHier, "utf8") !== '{"beleg":1}') f.push("der Beleg des Bilds (`.abnahme.json`) blieb an der fernen Tür — `lande` sähe das Bild nicht"); // prettier-ignore
        if (!gerufen.length || gerufen[0][0] !== "/bild" || gerufen[0][1].px !== 1 || gerufen[0][2].autor !== "netz1" || !/^AnazhRealm-diaet@/.test(gerufen[0][2].baum)) f.push(`die Tür dort hörte den Rufer nicht beim Namen: ${JSON.stringify(gerufen)}`); // prettier-ignore
        const ohne = await raumRuf({ broker, host: "KEINGERAET", weg: "/akt", nutzlast: {}, autor: "netz1", baum: "x", ablage: tmp }).then(() => "kam an", (e) => e.message); // prettier-ignore
        if (!/kein Wächter dieses Geräts im Raum/.test(ohne)) f.push(`ein Gerät ohne Wächter: ${ohne}`);
        const ev = await raumRuf({ broker, host: "TESTGERAET", weg: "/eval", nutzlast: {}, autor: "netz1", baum: "x", ablage: tmp }).then(() => "kam an", (e) => e.message); // prettier-ignore
        if (!/reist nicht über den Raum/.test(ev) || gerufen.length !== 1) f.push(`ein /eval reiste: ${ev}`);
        // der Blick reist unter seinem Namen und OHNE Code — der Wächter baut ihn
        await raumRuf({ broker, host: "TESTGERAET", weg: "/eval", nutzlast: { name: "blick-spieler", code: "fremder Code", gier: 1 }, autor: "tuer1", baum: "x", ablage: tmp }); // prettier-ignore
        const bl = gerufen[gerufen.length - 1];
        if (!bl || bl[0] !== "/eval" || bl[1].code !== undefined || bl[1].gier !== 1) f.push(`der Blick reiste nicht ohne Code: ${JSON.stringify(bl && bl[1])}`);
        // der Tausch eines großen Buchs reist als Änderung in mehreren Stücken nie — in EINEM, die Tür dort sieht den ganzen Text
        const ganzStuecke = rufPacken({ texte: { "stamm/a.js": neu } }).length;
        const vor = gerufen.length;
        const ta = await raumRuf({ broker, host: "TESTGERAET", weg: "/tausch", nutzlast: { datei: "stamm/a.js", texte: { "stamm/a.js": neu } }, autor: "tuer1", baum: "x", ablage: tmp, basenVon: (n) => Object.fromEntries(n.map((d) => [d, basis])) }); // prettier-ignore
        const tt = gerufen[vor];
        if (!tt || !tt[1].texte || tt[1].texte["stamm/a.js"] !== neu || tt[1].aenderung || tt[1].raum || !ta.raum || ta.raum.aenderung !== 1) f.push(`der Tausch als Änderung kam nicht ganz an (${tt ? typeof tt[1].texte["stamm/a.js"] : "kein Ruf"})`); // prettier-ignore
        const ae = tauschAenderung({ "stamm/a.js": neu }, (n) => Object.fromEntries(n.map((d) => [d, basis])));
        // die Basen EINES Zugs in EINER Frage (A22c): `git cat-file --batch` → je Frage Text oder null, Größe in Bytes (Umlaut, fehlend)
        const cf = catFileTeilen(Buffer.from("aa blob 3\nä!\nx:y missing\nbb blob 0\n\n"), 3);
        if (cf[0] !== "ä!" || cf[1] !== null || cf[2] !== "") f.push(`catFileTeilen: ${JSON.stringify(cf)}`);
        const anteil = JSON.stringify(ae.aenderung).length / neu.length;
        if (ganzStuecke < 2 || anteil > 0.1) f.push(`die Änderung trägt ${(100 * anteil).toFixed(1)} % des Texts (Band ≤ 10 %, rsync 1996) bei ${ganzStuecke} Stücken ganz`); // prettier-ignore
        // fehlt dem Wächter die Basis, reist derselbe Tausch ganz (in Stücken) — die Tür sieht denselben Text
        const vor2 = gerufen.length;
        await raumRuf({ broker, host: "TESTGERAET", weg: "/tausch", nutzlast: { datei: "stamm/a.js", texte: { "stamm/a.js": neu } }, autor: "tuer1", baum: "x", ablage: tmp, basenVon: (n) => Object.fromEntries(n.map((d) => [d, basis + "anders"])) }); // prettier-ignore
        if (gerufen.length !== vor2 + 1 || gerufen[vor2][1].texte["stamm/a.js"] !== neu || gerufen[vor2][1].datei !== "stamm/a.js" || tt[1].datei !== "stamm/a.js") f.push("ohne Basis am Wächter kam der ganze Text nicht an, oder das Buch (`datei`) fiel unterwegs"); // prettier-ignore
        // Mutante: ein Hunk, der nicht passt, fällt beim Namen am Wächter, nie still
        const falsch = { aenderung: { "stamm/a.js": { ...ae.aenderung["stamm/a.js"], hunks: [[0, 0, ["x"]]] } } };
        let wurf = "";
        try {
            tauschZusammen(falsch, (ks) => Object.fromEntries(ks.map((k) => [k, blobs.get(k) || null])));
        } catch (e) {
            wurf = e.message;
        }
        if (!/passen nicht/.test(wurf)) f.push("Mutante (falscher Hunk) blieb still");
        // DIE FREMDE TÜR (reise1, FUND f79a9167fc): die Reise dort nennt ihr erstes Bild an einem Pfad, der HIER zufällig auch liegt (der Fall
        // des Funds: ein Bild einer früheren Reise am Gerät des Rufers) — er fällt, nur der mitgereiste Streifen bleibt, beide nennen die Tür
        const re = await raumRuf({ broker, host: "TESTGERAET", weg: "/reise", nutzlast: { x: 1, z: 2 }, autor: "reise1", baum: "x", ablage: tmp, port: 4851 }); // prettier-ignore
        if (re.reise.erst.datei !== null || re.reise.erst.dort !== erstDort || re.datei !== (re.fernDatei && re.fernDatei.hier) || re.tuer !== "TESTGERAET :4851" || re.reise.erst.tuer !== "TESTGERAET :4851") f.push(`die Reise an der fremden Tür liest ein Bild dieses Geräts: ${JSON.stringify({ datei: re.datei, tuer: re.tuer, erst: re.reise.erst })}`); // prettier-ignore
        // (platz6, A22) DIE MAPPE AM HEIM: die Seite reist, der Pfad dieses Geräts nie — das PNG der Tür dort liegt danach an `datei` des Rufers;
        // eine Mappe als Pfad reist nie (Mutante: sie käme an, und die Tür dort läse eine Datei, die nur hier liegt)
        const mz = path.join(tmp, "mappe", "platz6-mappe.png");
        const vm = gerufen.length;
        const ma = await raumRuf({ broker, host: "TESTGERAET", weg: "/mappe", nutzlast: { seite: "<p>Mappe</p>", datei: mz }, autor: "platz6", baum: "x", ablage: tmp }); // prettier-ignore
        if (gerufen.length !== vm + 1 || gerufen[vm][1].seite !== "<p>Mappe</p>" || gerufen[vm][1].datei !== undefined || ma.datei !== mz || !fs.existsSync(mz) || !fs.readFileSync(mz).equals(bytes)) f.push(`die Mappe zeichnete nicht am Heim: ${JSON.stringify({ datei: ma.datei, last: gerufen[vm] && gerufen[vm][1] })}`); // prettier-ignore
        const mp = await raumRuf({ broker, host: "TESTGERAET", weg: "/mappe", nutzlast: { html: "C:/hier/m.html", datei: mz }, autor: "platz6", baum: "x", ablage: tmp }).then(() => "kam an", (e) => e.message); // prettier-ignore
        if (!/reist nicht über den Raum/.test(mp)) f.push(`eine Mappe als Pfad reiste: ${mp}`);
    } catch (e) {
        f.push(`der Raum-Ruf am echten Dienst warf: ${e.message}`);
    } finally {
        try {
            W.close();
        } catch {}
        S.server.close();
        if (S.server.closeAllConnections) S.server.closeAllConnections();
        fs.rmSync(tmp, { recursive: true, force: true });
    }
    return f;
}

// (b) AUSGECHECKT FOLGT AUS TATSACHEN, NIE AUS EINEM SCHLOSS (schloss1, A7 der Schlange; die Nacht 9.12. 01:44–02:06: scheibe1 stand 35 min
// hinter spur2 · tuer9 · tuer10 · reise1 an scripts/werkbank.cjs — tuer9 und tuer10 waren gelandet, ihr Platz geschlossen; kein Hunk
// überlappte; jedes Umsetzen nach einer fremden Landung stellte scheibe1s „seit“ auf den Augenblick nach dem Rebase, der Letzte
// verhungerte; der Koordinator stellte Bäume von Hand frei und stashte). Der Halter einer Zeile ist eine FUNKTION von drei Tatsachen:
// (a) sein Platz lebt (tot nur mit Beleg: die Ende-Marke neben der Heim-Datei, scripts/lib/welt-boot.cjs `heimEndeLesen`), (b) seine Hunks gegen die
// Linie überlappen die des Rufers oder stoßen an (git xdiff: zwei Änderungen ohne trennende Zeile sind ein Konflikt — Jeff King 2015,
// git-Liste 20150429023509: „the content-level merge looks for overlapping diff hunks“; Abstand 0 Zeilen), (c) seine ERSTE Änderung
// dieser Datei liegt früher — das Autor-Datum seiner eigenen Köpfe, das ein Rebase, ein Cherry-Pick, ein --amend behält (Lamport 1978,
// CACM 21(7) 558: die Ordnung folgt dem ersten Ereignis, nie der Uhr des Beobachters); ohne Kopf der Augenblick des Wächters (`seit`)
// oder die Zeit der Datei. Die Hunks liest jeder Baum gegen SEINE Merge-Basis (luft1, FUND 99987fa485: eine Datei, die ein Baum nur
// HINTER der Linie trägt, hielt — ohne eigenen Hunk hält er nichts) und bildet sie auf die Basis des Rufers ab. Ein toter Halter mit
// überlappender Änderung fällt beim Namen: seine Änderung liegt als Patch neben den Blättern, sein Name und der Pfad stehen im Wort.
// Fremde Geräte tragen im Raum nur Bücher (keine Hunks) — dort gilt das Buch, mit lebendem Hören (`stillMs`)
const HALTER = Object.freeze({ abstand: 0, gitMs: 20e3, dateienMax: 40 });
// (rein) die Hunks eines `git diff -U0` → { [datei]: [{ b: [lo, hi], k }] } auf der ALTEN Seite: ersetzte Zeilen [s, s+n-1], ein Einfügen
// nach s als Punkt s + ½ (zwischen zwei Zeilen); `k` die Prüfsumme seines Inhalts (die Zeilen −/+, ohne Ort — sie überlebt Rebase,
// Stash und Pop); eine Binärdatei trägt die ganze Datei
// DIE SCHLÜSSEL-TAFEL (A64, scripts/lib/tabelle.cjs): ein Hunk einer Tafel mit Schlüssel trägt die Schlüssel seiner Zeilen (`schl`) —
// zwei solche Hunks berühren sich nur, wenn sie einen Schlüssel teilen (Shapiro 2011: die Menge je Schlüssel vereint ohne Konflikt; der
// Register-Treiber vereint sie im Merge ebenso); eine Zeile ohne ganzen Satz (der Kopf, ein Feld über den Umbruch) lässt die Spanne gelten
const TAFEL = require("./tabelle.cjs");
function hunksDerBasis(diff) {
    const aus = {};
    let d = null;
    let h = null;
    const zu = () => h && (h.k = crypto.createHash("sha1").update(h.text).digest("hex").slice(0, 16), TAFEL.tabelleVon(d) && (h.schl = TAFEL.schluesselDerZeilen(TAFEL.tabelleVon(d), h.text)), delete h.text, (h = null)); // prettier-ignore
    for (const z of String(diff || "").split("\n")) {
        const g = /^diff --git a\/.+ b\/(.+)$/.exec(z);
        if (g) (zu(), (d = g[1])), aus[d] || (aus[d] = []);
        else if (d && /^Binary files /.test(z)) aus[d].push({ b: [0, Infinity], k: "binaer" });
        const m = d && /^@@ -(\d+)(?:,(\d+))? \+\d+(?:,\d+)? @@/.exec(z);
        if (m) {
            zu();
            const s = +m[1];
            const n = m[2] == null ? 1 : +m[2];
            aus[d].push((h = { b: n > 0 ? [s, s + n - 1] : [s + 0.5, s + 0.5], text: "" }));
        } else if (h && /^[-+]/.test(z) && !/^(\+\+\+|---) /.test(z)) h.text += z + "\n";
    }
    zu();
    return aus;
}
// (rein) die Abbildung einer Zeile der Basis A auf die Basis B durch die Hunks von `git diff -U0 A B` ([[sAlt, nAlt, sNeu, nNeu]]): vor
// einem Hunk verschoben um die Summe davor, IN einem ersetzten Bereich der ganze neue Bereich (die Abbildung weitet, sie rät nie)
function bereichAbbilden([lo, hi], d) {
    const auf = (x) => {
        let delta = 0;
        for (const [so, no, sn, nn] of d) {
            if (no > 0 ? x < so : x <= so) break;
            if (no > 0 && x <= so + no - 1) return nn > 0 ? [sn, sn + nn - 1] : [sn + 0.5, sn + 0.5];
            delta += nn - no;
        }
        return [x + delta, x + delta];
    };
    return [auf(lo)[0], auf(hi)[1]];
}
// (rein) die Hunks von `git diff -U0 A B` für die Abbildung → { [datei]: [[sAlt, nAlt, sNeu, nNeu]] }
function hunksVoll(diff) {
    const aus = {};
    let d = null;
    for (const z of String(diff || "").split("\n")) {
        const m = /^--- a\/(.+)$/.exec(z) || /^\+\+\+ b\/(.+)$/.exec(z);
        if (m) (d = m[1]), aus[d] || (aus[d] = []);
        const h = d && /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/.exec(z);
        if (h) aus[d].push([+h[1], h[2] == null ? 1 : +h[2], +h[3], h[4] == null ? 1 : +h[4]]);
    }
    return aus;
}
// (rein) zwei Hunks konfligieren, wenn sie sich überlappen oder ohne trennende Zeile anstoßen (`abstand` 0, git xdiff); tragen beide die
// Schlüssel ihrer Tafel-Zeilen (Feld 3, A64), konfligieren sie genau dann, wenn sie einen Schlüssel teilen
const hunksStossen = (a, b, abstand = HALTER.abstand) => (Array.isArray(a[3]) && Array.isArray(b[3]) ? a[3].some((k) => b[3].includes(k)) : a[0] <= b[1] + 1 + abstand && b[0] <= a[1] + 1 + abstand); // prettier-ignore
// DAS GESETZ (rein): `ich` { dateien: { [d]: { hunks: [[lo, hi]], seit } } } — die Hunks auf der Basis des Rufers; `andere` [{ baum, wer, geraet,
// lebt, dateien: { [d]: { hunks, seit } } }] dieselben Tatsachen je anderem Baum, schon auf die Basis des Rufers abgebildet →
// { halter: [{ d, wer, geraet, baum, seit, meinSeit }], gefallen: [{ wer, baum, dateien: [d] }] }. Halter ist, wer LEBT, dessen Hunks die
// des Rufers berühren und dessen erste Änderung früher liegt; ein Toter mit berührendem Hunk fällt beim Namen; ein Baum ohne eigenen
// Hunk (nur hinter der Linie) hält nichts.
// DIE ORDNUNG IST DIE DER BÄUME, NIE DIE JE DATEI (platz6 10.12., Schlange A21; der Fall 10.12.: platz7 öffnete gelaende-core 20:00 und
// REIHE.csv 20:30, platz8 REIHE.csv 20:10 und gelaende-core 20:40 — je Datei hielt jeder die Datei des anderen früher, beide warteten,
// ein Kreis). Wait-die (Rosenkrantz, Stearns, Lewis 1978, ACM TODS 3(2) 178: eine Ordnung aller Teilnehmer nach dem Stempel ihres
// Beginns, ein Neustart behält ihn — 0 Kreise im Wartegraphen, keiner verhungert): der Rang eines Baums ist seine ERSTE Änderung über
// ALLE seine offenen Dateien (`start`, sonst das Minimum seiner Hunk-Stempel), Gleichstand nach Name; halten kann nur der Frühere
const baumStart = (X) => {
    if (X && Number.isFinite(X.start)) return X.start;
    const s = Object.values((X && X.dateien) || {}).flatMap((F) => (F.hunks || []).map((h) => (Number.isFinite(h[2]) ? h[2] : Number.isFinite(F.seit) ? F.seit : Infinity))); // prettier-ignore
    return s.length ? Math.min(...s) : Infinity;
};
// (rein) a kommt vor b: der frühere Start, bei Gleichstand der kleinere Name — eine strenge Ordnung, ein Kreis ist unmöglich
const baumVor = (a, b) => a.s < b.s || (a.s === b.s && String(a.wer || "") < String(b.wer || ""));
function halterGesetz(ich, andere, jetzt, mutante = null) {
    const halter = [];
    const gefallen = new Map();
    const mein = { s: Number.isFinite(baumStart(ich)) ? baumStart(ich) : jetzt, wer: ich && ich.wer };
    for (const [d, M] of Object.entries((ich && ich.dateien) || {})) {
        for (const A of andere || []) {
            const O = A.dateien && A.dateien[d];
            if (!O || !(O.hunks || []).length || !(M.hunks || []).length) continue;
            // derselbe Blob in beiden Bäumen: EIN Zug, wer zuerst landet, nimmt ihn dem anderen aus dem Diff (A103) — kein Halter
            // (`mutante` „gleicher-inhalt“: der Stand bis hier, die byte-gleiche Zeile hielt)
            if (mutante !== "gleicher-inhalt" && M.blob && M.blob === O.blob) continue;
            const oh = O.hunks.filter((h) => M.hunks.some((m) => hunksStossen(h, m)));
            if (!oh.length) continue;
            if (!A.lebt) {
                const g = gefallen.get(A.baum) || gefallen.set(A.baum, { wer: A.wer, baum: A.baum, dateien: [] }).get(A.baum);
                g.dateien.push(d);
                continue;
            }
            const s = baumStart(A);
            const meine = M.hunks.filter((m) => oh.some((h) => hunksStossen(h, m)));
            if (Number.isFinite(s) && baumVor({ s, wer: A.wer }, mein)) halter.push({ d, wer: A.wer, geraet: A.geraet, baum: A.baum, seit: s, meinSeit: Number.isFinite(baumStart(ich)) ? mein.s : null, ichWer: mein.wer, seine: oh, meine, basis: A.basis || (A.T && A.T.basis) || null, meinBasis: (ich && ich.basis) || null }); // prettier-ignore
        }
    }
    return { halter, gefallen: [...gefallen.values()] };
}
// DIE TATSACHEN EINES BAUMS (git, nur für Bäume, deren offene Dateien die der Tat treffen): Basis = Merge-Basis von HEAD mit origin/welt
// und der Linie im eigenen FETCH_HEAD (wie werkbank.cjs `werkBaum`), Hunks = `diff -U0 <basis>` (Arbeitsbaum, Index und eigene Köpfe).
// Die erste Änderung eines Hunks ist GESCHICHTE: das Buch `werkbank-erst.json` im git-Verzeichnis des Baums hält je Datei und Inhalt
// (`k`) den frühesten Augenblick, an dem eine Tat ihn sah — ein Rebase, ein Stash und Pop, ein neues Speichern ändern den Inhalt nicht
// und also nicht die Zeit; neu gesehen gilt das früheste Autor-Datum der eigenen Köpfe an der Datei, sonst `seit` des Wächters, sonst die
// Zeit der Datei. Ein Inhalt, der den Baum verließ, fällt aus dem Buch (es wächst nie über die offenen Hunks)
const ERST_DATEI = "werkbank-erst.json";
function baumTatsachen(pfad, dateien, seitBlatt = {}, jetzt = Date.now(), mutante = null) {
    const cp = require("child_process");
    const g = (...a) => {
        const r = cp.spawnSync("git", ["--no-optional-locks", "-c", "core.quotePath=false", "-C", pfad, ...a], { encoding: "utf8", maxBuffer: 1 << 26, windowsHide: true, timeout: HALTER.gitMs }); // prettier-ignore
        return r.status === 0 ? r.stdout : null;
    };
    const gd = require("./welt-boot.cjs").gitVerzeichnis(pfad);
    let fetch = null;
    try {
        fetch = (/^([0-9a-f]{40})\t[^\t\n]*\tbranch 'welt' of /m.exec(fs.readFileSync(path.join(gd, "FETCH_HEAD"), "utf8")) || [])[1] || null; // prettier-ignore — dieselbe Zeile wie werkbank.cjs `werkLinieAusFetch`
    } catch {
        /* der Baum holte nie: die Linie ist origin/welt */
    }
    const basis = (g("merge-base", "HEAD", "origin/welt", ...(fetch ? [fetch] : [])) || "").trim();
    if (!basis) return null;
    const ds = dateien.slice(0, HALTER.dateienMax);
    const hunks = hunksDerBasis(g("diff", "-U0", "--no-color", "--no-ext-diff", "--no-renames", basis, "--", ...ds) || "");
    // DIE LINIE TRÄGT SIE SCHON (platz3 13.12., A103): ein Baum, dessen Datei byte-gleich mit der Linie steht, hält an ihr nichts — seine
    // Hunks gegen die alte Basis sind gelandet (a103-probe hielt starte/tausch-aus nach der Landung cb83580e64 weiter, gleicher Blob)
    // `mutante` „linie-blind“: der Stand bis hier (die Hunks gegen die alte Basis halten)
    for (const l of mutante === "linie-blind" ? [] : [...new Set(["origin/welt", fetch].filter(Boolean))]) {
        const anders = g("diff", "--name-only", "--no-renames", l, "--", ...ds);
        if (anders != null) for (const d of ds) if (!anders.split("\n").includes(d)) delete hunks[d];
    }
    const autor = {};
    let um = null;
    for (const z of (g("log", "--format=%x01%at", "--name-only", `${basis}..HEAD`, "--", ...ds) || "").split("\n")) {
        if (z.startsWith("\x01")) um = +z.slice(1) * 1000;
        else if (z.trim() && Number.isFinite(um)) autor[z.trim()] = Math.min(autor[z.trim()] ?? um, um);
    }
    const ort = gd ? path.join(gd, ERST_DATEI) : null;
    let erst = {};
    try {
        erst = JSON.parse(fs.readFileSync(ort, "utf8")) || {};
    } catch {
        /* noch kein Buch: jeder Inhalt ist neu gesehen */
    }
    const neuErst = Object.fromEntries(Object.entries(erst).filter(([k]) => !ds.includes(k.split("\0")[0])));
    const out = {};
    // DERSELBE INHALT IST EINE ÄNDERUNG (platz8 15.12., A134): der Blob jeder offenen Datei (EIN `hash-object` je Tat) — zwei Bäume, die
    // eine Datei byte-gleich halten, tragen denselben Zug (das Heim hielt INDEX.txt mit den zwei Zeilen, die der Platz landen sollte: HALT)
    const daOffen = ds.filter((d) => (hunks[d] || []).length && fs.existsSync(path.join(pfad, d)));
    const blobs = daOffen.length ? (g("hash-object", "--", ...daOffen) || "").trim().split("\n") : [];
    const blobVon = new Map(blobs.length === daOffen.length ? daOffen.map((d, i) => [d, blobs[i].trim()]) : []);
    for (const d of ds) {
        if (!(hunks[d] || []).length) continue;
        let mt = null;
        try {
            mt = Math.round(fs.statSync(path.join(pfad, d)).mtimeMs);
        } catch {
            /* gelöscht: ohne Zeit der Datei */
        }
        const k = [autor[d], seitBlatt[d], autor[d] == null && seitBlatt[d] == null ? mt : null].filter(Number.isFinite);
        const neu = k.length ? Math.min(...k) : jetzt;
        out[d] = {
            hunks: hunks[d].map((h) => {
                const s = Math.min(erst[`${d}\0${h.k}`] ?? Infinity, neu);
                neuErst[`${d}\0${h.k}`] = s;
                return h.schl ? [h.b[0], h.b[1], s, h.schl] : [h.b[0], h.b[1], s];
            }),
            seit: neu,
            ...(blobVon.has(d) ? { blob: blobVon.get(d) } : {}),
        };
    }
    try {
        if (ort && JSON.stringify(neuErst) !== JSON.stringify(erst)) fs.writeFileSync(ort, JSON.stringify(neuErst));
    } catch {
        /* das Buch schreibt die nächste Tat */
    }
    return { basis, dateien: out, git: g };
}
// der Platz eines Baums ist tot NUR mit Beleg: die Ende-Marke neben der Heim-Datei (werkbank.cjs `platzEnde` — `lande`, `schritt A`, der
// Wächter beim toten Agenten; derselbe Macher, der weiterruft, öffnet ihn wieder, welt-boot `heimWieder`). Ein Baum ohne Heim-Datei lebt
// (9.12. 02:34: buchung1 gebrieft, sein Baum AnazhRealm-buendel ohne Heim — ein Tod aus fehlender Datei legte die Arbeit eines Lebenden ab)
// DIE FRIST (Gray & Cheriton 1989, SOSP „Leases“: wer seine Frist nicht erneuert, verliert sie ohne Rückfrage; ein Macher-Lauf misst Stunden,
// die Frist 7 Tage): ohne Tat des Baums — sein HEAD, sein Reflog, seine Heim-Datei, die gehaltenen Dateien selbst, nie der Index, den jedes
// `git status` eines Lesers auffrischt — ist auch ohne Ende-Marke kein Platz mehr da (platz8, A159, 16.12.: w19-fahrt-ziel-2, sechs Wochen
// unberührt, hielt scripts/werkbank.cjs gegen jede Landung); ohne lesbare Zeit lebt er weiter (rein bis auf stat)
const HALTER_FRIST_MS = 7 * 864e5;
function platzLebt(pfad, dateien = [], jetzt = Date.now()) {
    const wb = require("./welt-boot.cjs");
    if (wb.heimEndeLesen(pfad)) return false;
    const gd = wb.gitVerzeichnis(pfad);
    const orte = [...(gd ? ["HEAD", path.join("logs", "HEAD"), "werkbank-heim.json"].map((n) => path.join(gd, n)) : []), ...dateien.map((d) => path.join(pfad, d))]; // prettier-ignore
    let zuletzt = -Infinity;
    for (const f of orte) {
        try {
            zuletzt = Math.max(zuletzt, fs.statSync(f).mtimeMs);
        } catch {
            /* keine Zeit an diesem Ort */
        }
    }
    return !Number.isFinite(zuletzt) || jetzt - zuletzt < HALTER_FRIST_MS;
}
// DER TOTE FÄLLT BEIM NAMEN: seine berührende Änderung (`diff <basis>` der Dateien) liegt als Patch neben den Blättern des Hauptbaums
// (`artifacts/meister-<TTMM>/halb-<wer>-<prüfsumme>.patch`), das Wort geht an ihn (sein Erbe hört es, `wortErbe`) und den Koordinator
// des Geräts — einmal je Inhalt; der Baum selbst bleibt unberührt
function halbAblegen(G, T, jetzt, wortLog = WORT_LOG) {
    const patch = T.git("diff", "--no-color", "--no-ext-diff", T.basis, "--", ...G.dateien) || "";
    if (!patch.trim()) return null;
    const gd = require("./welt-boot.cjs").gitVerzeichnis(G.pfad);
    let haupt = null;
    try {
        haupt = path.dirname(path.resolve(gd, fs.readFileSync(path.join(gd, "commondir"), "utf8").trim()));
    } catch {
        haupt = path.dirname(gd);
    }
    const t = new Date(jetzt);
    const ordner = path.join(haupt, "artifacts", `meister-${String(t.getDate()).padStart(2, "0")}${String(t.getMonth() + 1).padStart(2, "0")}`);
    const datei = path.join(ordner, `halb-${String(G.wer).replace(/[^\w.-]/g, "_")}-${crypto.createHash("sha1").update(patch).digest("hex").slice(0, 10)}.patch`); // prettier-ignore
    if (fs.existsSync(datei)) return datei;
    fs.mkdirSync(ordner, { recursive: true });
    fs.writeFileSync(datei, patch);
    try {
        const text = `HALB GEFALLEN — ${G.wer} (Baum ${path.basename(G.pfad)}, Platz geschlossen) hielt ${G.dateien.join(", ")} ohne lebenden Besitzer: die Änderung liegt als Patch ${datei.replace(/\\/g, "/")} und fällt aus dem Schloss; erben: \`git apply ${datei.replace(/\\/g, "/")}\``; // prettier-ignore
        wortAnhaengen([{ w: wortNeu({ von: "schloss", geraet: geraetHier(), an: [G.wer, `koordinator@${geraetHier()}`], text, datei: G.dateien[0] }, jetzt) }], wortLog); // prettier-ignore
    } catch {
        /* das Wort reist mit dem nächsten Ruf — der Patch liegt */
    }
    return datei;
}
// (rein) DIE STREU DES RUFERS (platz8 15.12., A134; der Fall 15.12. 09:04:12: platz8s `[IO.File]::WriteAllText('scripts/lib/werkbank-starte.cjs')`
// nach `Set-Location <baum>` schrieb in den Heim-Baum — .NET löst relative Pfade an `[Environment]::CurrentDirectory`, das die PowerShell des
// Werkzeugs nie mitzieht, und die Datei verlor ihr BOM; dreimal an einem Morgen, jedes Mal hielt der Heim-Baum als „main“ die Bücher der
// Macher): `heimDiff` der ungebuchte Diff einer Datei im Heim-Baum gegen HEAD (-U0), `meinText` dieselbe Datei im Baum des Rufers → trägt
// der Rufer jede hinzugefügte Zeile schon selbst (das BOM zählt nicht), ist die Änderung seine Streu, nie Werk des Heims. Eine Zeile ≥ `mindest`
// Zeichen muss tragen: lauter `}` und Leerzeilen beweisen nichts (Microsoft Learn, Set-Location 5.1: jeder Runspace hat seinen eigenen Ort,
// 1 Prozess-Verzeichnis für alle — .NET-Aufrufe ohne vollen Pfad treffen es; PowerShell-Issue 3428)
function streuDesRufers(heimDiff, meinText, mindest = 20, mutante = null) {
    if (mutante === "streu-blind") return false;
    const ohne = (z) => z.replace(/^﻿/, "").trimEnd();
    const mein = new Set(String(meinText || "").split(/\r?\n/).map(ohne));
    const plus = String(heimDiff || "").split("\n").filter((z) => z.startsWith("+") && !/^\+\+\+ (b\/|\/dev\/null)/.test(z)).map((z) => ohne(z.slice(1))).filter((z) => z.trim()); // prettier-ignore
    return plus.length > 0 && plus.some((z) => z.trim().length >= mindest) && plus.every((z) => mein.has(z));
}
// DER NERV DER STREU (rein, auf dem Patch, den das Ablegen ohnehin rechnet): der Heim-Baum fällt nur zurück, wenn seine Änderung als Patch
// liegt — sonst wäre die Arbeit des Heims still verloren. Schwelle 0 Bytes (die GOLDENE DEFINITION: nie still streichen)
const streuNerv = (patch, datei, liegt = (p) => fs.existsSync(p)) => (!String(patch || "").trim() ? "NERV streu-ohne-patch: der Heim-Baum fiele zurück, sein Patch ist leer (Schwelle 0 Bytes) · Täter scripts/lib/wort.cjs streuZurueck" : !datei || !liegt(datei) ? `NERV streu-ohne-patch: der Heim-Baum fiele zurück, der Patch ${datei || "—"} liegt nicht (Schwelle 0 Bytes) · Täter scripts/lib/wort.cjs streuZurueck` : null); // prettier-ignore
// DIE STREU FÄLLT ZURÜCK (git): eine Tat-Datei des Heim-Baums, deren ungebuchte Änderung `streuDesRufers` ist, liegt als Patch neben den Halb-
// Patches (artifacts/meister-<TTMM>/streu-<rufer>-<sha>.patch) und steht wieder auf HEAD — sie hält kein Buch, kein „du hältst“ geht
function streuZurueck(heim, baum, dateien, wer, jetzt, wortLog = WORT_LOG) {
    const cp = require("child_process");
    const g = (...a) => {
        const r = cp.spawnSync("git", ["--no-optional-locks", "-c", "core.quotePath=false", "-C", heim, ...a], { encoding: "utf8", maxBuffer: 1 << 26, windowsHide: true, timeout: HALTER.gitMs }); // prettier-ignore
        return r.status === 0 ? r.stdout : null;
    };
    const zurueck = [];
    for (const d of dateien) {
        let mein = null;
        try {
            mein = fs.readFileSync(path.join(baum, d), "utf8");
        } catch {
            continue;
        }
        const diff = g("diff", "-U0", "--no-color", "--no-ext-diff", "--no-renames", "HEAD", "--", d);
        if (!diff || !streuDesRufers(diff, mein)) continue;
        const patch = g("diff", "--binary", "--no-color", "--no-ext-diff", "HEAD", "--", d) || "";
        const t = new Date(jetzt);
        const ordner = path.join(heim, "artifacts", `meister-${String(t.getDate()).padStart(2, "0")}${String(t.getMonth() + 1).padStart(2, "0")}`);
        const datei = path.join(ordner, `streu-${String(wer || "rufer").replace(/[^\w.-]/g, "_")}-${crypto.createHash("sha1").update(patch).digest("hex").slice(0, 10)}.patch`); // prettier-ignore
        if (patch.trim()) fs.mkdirSync(ordner, { recursive: true }), fs.writeFileSync(datei, patch);
        const nerv = streuNerv(patch, datei);
        if (nerv || g("checkout", "HEAD", "--", d) == null) {
            try {
                wortAnhaengen([{ w: wortNeu({ von: "schloss", geraet: geraetHier(), an: [`koordinator@${geraetHier()}`], text: nerv || `STREU HÄLT: ${d} im Heim-Baum trägt nur Zeilen von ${wer}, git checkout fiel — sie hält weiter`, datei: d, stoss: true }, jetzt) }], wortLog); // prettier-ignore
            } catch {
                /* das Wort reist mit dem nächsten Ruf */
            }
            continue;
        }
        zurueck.push({ d, patch: datei });
    }
    if (zurueck.length)
        try {
            const text = `STREU ZURÜCK — ${zurueck.map((z) => z.d).join(", ")} im Heim-Baum trug nur Zeilen aus dem Baum von ${wer} (ein Schreiber mit relativem Pfad am Heim: \`[IO.File]\` nach \`Set-Location\` — die Hand-Form trägt \`[Environment]::CurrentDirectory=$PWD.Path\`); steht wieder auf HEAD, der Patch liegt: ${zurueck.map((z) => z.patch.replace(/\\/g, "/")).join(", ")}`; // prettier-ignore
            wortAnhaengen([{ w: wortNeu({ von: "schloss", geraet: geraetHier(), an: [wer, `koordinator@${geraetHier()}`].filter(Boolean), text, datei: zurueck[0].d }, jetzt) }], wortLog); // prettier-ignore
        } catch {
            /* das Wort reist mit dem nächsten Ruf — der Patch liegt */
        }
    return zurueck.map((z) => z.d);
}
// der Haupt-Arbeitsbaum des Klons eines Arbeitsbaums (sein `commondir`) — null, wenn `baum` selbst das Heim ist oder git nichts sagt
function heimVon(baum) {
    const gd = require("./welt-boot.cjs").gitVerzeichnis(baum);
    try {
        return gd ? path.dirname(path.resolve(gd, fs.readFileSync(path.join(gd, "commondir"), "utf8").trim())) : null;
    } catch {
        return null;
    }
}
// DIE TATSACHEN DER TAT (git): der Rufer und jeder Baum des Geräts, der eine der Dateien offen hält — auf die Basis des Rufers abgebildet
// (platz8, A134, 15.12. 10:20: die Station GESETZT trug aus `gast-AnazhRealm-pm-platz8` und ihr eigener Baum AnazhRealm-pm-platz8 hielt den
// Zug „seit 10:18“ — zweimal an einem Vormittag) DER GAST-BAUM IST DER RUFER: `<eltern>/gast-<baum>` (werkbank-reflex-start.cjs
// studioGastBaum) trägt die Texte genau EINES Baums daneben — beide sind derselbe Halter, nie einer des anderen (rein)
const selbeHalter = (a, b) => { const n = (p) => String(p).replace(/\\/g, "/").replace(/\/+$/, "").toLowerCase(); const [x, y] = [n(a), n(b)]; const gast = (g, o) => path.posix.dirname(g) === path.posix.dirname(o) && path.posix.basename(g) === `gast-${path.posix.basename(o)}`; return x === y || gast(x, y) || gast(y, x); }; // prettier-ignore
function halterTatsachen(blatt, baum, dateien, auchIch = false, jetzt = Date.now()) {
    const norm = (p) => String(p).replace(/\\/g, "/").toLowerCase();
    const seitVon = (B) => Object.fromEntries((B.offen || []).filter((o) => Number.isFinite(o.seit)).map((o) => [o.d, o.seit]));
    const kand = Object.entries(blatt.baeume || {}).filter(([p, B]) => !selbeHalter(p, baum) && (B.offen || []).some((o) => dateien.includes(o.d))); // prettier-ignore
    if (!kand.length && !auchIch) return { ich: { dateien: {} }, andere: [] };
    const meinB = Object.entries(blatt.baeume || {}).find(([p]) => norm(p) === norm(baum));
    // unlesbare Tatsachen (git warf) halten die ganze Datei ab dem Augenblick des Blatts — nie still offen, nie still zu
    const ganz = (ds, seit) => ({ basis: null, git: null, dateien: Object.fromEntries(ds.map((d) => [d, { hunks: [[1, Infinity, seit[d] ?? jetzt]], seit: seit[d] ?? jetzt }])) }); // prettier-ignore
    // der Rang eines Baums liest ALLE seine offenen Dateien (die Tat-Dateien zuerst, `dateienMax` kappt nie eine Tat-Datei), der Konflikt nur
    // die der Tat — so steht jeder Baum an EINEM Platz der Ordnung, gleich welche Datei der Rufer berührt (platz6 10.12.)
    const alle = (B, vorn) => [...new Set([...vorn, ...(((B && B.offen) || []).map((o) => o.d))])];
    const I0 = baumTatsachen(baum, alle(meinB && meinB[1], dateien), meinB ? seitVon(meinB[1]) : {}, jetzt) || ganz(dateien, meinB ? seitVon(meinB[1]) : {}); // prettier-ignore
    const I = { ...I0, start: baumStart(I0), wer: meinB ? meinB[1].name : null, dateien: Object.fromEntries(Object.entries(I0.dateien).filter(([d]) => dateien.includes(d))) }; // prettier-ignore
    const andere = [];
    for (const [p, B] of kand) {
        // der Heim-Baum (der Haupt-Arbeitsbaum, „main@…“) hält nie die Streu eines Rufers: sie fällt zurück, bevor sie ein Buch hält
        if (heimVon(baum) && norm(p) === norm(heimVon(baum))) {
            const weg = new Set(streuZurueck(p, baum, [...new Set((B.offen || []).map((o) => o.d).filter((d) => dateien.includes(d)))], I.wer, jetzt));
            if (weg.size && !(B.offen || []).some((o) => dateien.includes(o.d) && !weg.has(o.d))) continue;
        }
        const ds = alle(B, (B.offen || []).map((o) => o.d).filter((d) => dateien.includes(d)));
        const T = baumTatsachen(p, ds, seitVon(B), jetzt) || ganz(ds, seitVon(B));
        if (T.basis && I.basis && T.basis !== I.basis && Object.keys(T.dateien).length) {
            const ab = hunksVoll(I.git("diff", "-U0", "--no-color", "--no-ext-diff", "--no-renames", T.basis, I.basis, "--", ...Object.keys(T.dateien)) || ""); // prettier-ignore
            for (const [d, D] of Object.entries(T.dateien)) if (ab[d]) D.hunks = D.hunks.map((h) => [...bereichAbbilden(h, ab[d]), h[2], ...h.slice(3)]);
        }
        andere.push({ baum: path.basename(p), pfad: p, wer: B.name, geraet: blatt.geraet, lebt: platzLebt(p, ds, jetzt), dateien: T.dateien, T });
    }
    return { ich: I, andere };
}
// WER AN DER TAT VORBEIGEHT (platz7 10.12., A24a): `--auf a,b` (der Rufer übernimmt sie beim Namen), jeder vererbte Macher (sein Erbe hält
// den Baum) und VON HAUS AUS die eigene Kennung des Rufers — über die Hand tut ein Macher seine Tat im Gast-Baum am Heim, sein eigener
// Baum am Gerät hält dieselben Bücher früher offen; vorher sperrte er sich selbst und musste sich mit `--auf <sich>` übernehmen
const halterAuf = (aufText, ich, vererbt = []) => new Set([...String(aufText || "").split(","), ...vererbt, ich || ""].map((x) => String(x).trim().toLowerCase()).filter(Boolean)); // prettier-ignore
// (rein bis auf `ich.git`) ein fremder Arbeiter aus dem Raum → ein Eintrag für `halterGesetz`: seine Hunks [[lo, hi]] (1e9 = bis ans Ende)
// der Tat-Dateien auf die Basis des Rufers abgebildet durch `git diff -U0 <seine Basis> <meine>`; kennt der Rufer seine Basis nicht (nicht
// geholt, git warf) oder fehlt eine Basis, hält jede seiner Tat-Dateien ganz — nie still offen
function fremdAbbilden(A, ich, dateien) {
    const roh = Object.fromEntries(dateien.filter((d) => Array.isArray(A.roh[d]) && A.roh[d].length).map((d) => [d, A.roh[d].map(([lo, hi]) => [lo, hi >= 1e9 ? Infinity : hi, A.start])])); // prettier-ignore
    const gleich = A.basis && ich.basis && A.basis === ich.basis;
    let ab = gleich ? {} : null;
    if (!gleich && A.basis && ich.basis && typeof ich.git === "function" && Object.keys(roh).length) {
        const diff = ich.git("diff", "-U0", "--no-color", "--no-ext-diff", "--no-renames", A.basis, ich.basis, "--", ...Object.keys(roh));
        if (diff != null) ab = hunksVoll(diff);
    }
    const D = {};
    for (const [d, hs] of Object.entries(roh)) D[d] = { seit: A.start, hunks: ab ? (ab[d] ? hs.map((h) => [...bereichAbbilden(h, ab[d]), h[2], ...h.slice(3)]) : hs) : [[1, Infinity, A.start]] }; // prettier-ignore
    return { baum: A.baum, wer: A.wer, geraet: A.geraet, lebt: A.lebt, basis: A.basis, start: A.start, dateien: D, ganz: !ab };
}
// (rein) DIE KAPPE DES STANDS (platz2 13.12., A57; der Sender, werkbank-werk-baum): `offen` die offenen Dateien eines Baums, `gezaehlt` die
// der Basis (.has) → die Dateien, deren Hunks der Stand trägt — die gezählten zuerst, die neuen danach, höchstens `kappe` — und `voll`:
// trägt jede gezählte offene Datei ihre Hunks? (Am 13.12. standen die gezählten zweier Bäume an Stelle 191–197 hinter 190 Bildern.)
function halterKappe(offen, gezaehlt, kappe = HALTER.dateienMax, mutante = null) {
    const alle = [...offen];
    const da = mutante === "kappung-still" ? alle : [...alle.filter((d) => gezaehlt.has(d)), ...alle.filter((d) => !gezaehlt.has(d))];
    return { offenDa: da.slice(0, kappe), voll: alle.filter((d) => gezaehlt.has(d)).length <= kappe };
}
// DER NERV DER KAPPE (rein, auf den Werten, die der Stand ohnehin rechnet): ein Stand, der `voll` sagt, trägt jede gezählte offene Datei mit
// Hunks — sonst fiele ihr fremder Halter still offen. Schwelle 0 (Jeff King 2015, git-Liste 20150429023509: git hält an der Berührung, Abstand 0)
function halterKappungNerv(offen, gezaehlt, dateien, voll) {
    if (!voll || !dateien) return null;
    const los = [...offen].filter((d) => gezaehlt.has(d) && !(Array.isArray(dateien[d]) && dateien[d].length));
    return los.length ? `NERV halter-kappung: ${los.length} gezählte offene Datei(en) ohne Hunks in einem Stand, der „voll“ sagt (${los.slice(0, 3).join(", ")}; Schwelle 0, Jeff King 2015: ohne Hunks fällt der fremde Halter still offen) · Täter scripts/lib/werkbank-werk-baum.cjs offenDa` : null; // prettier-ignore
}
// `blatt` das Wunden-Blatt, `baum` der Pfad des Rufers, `buecher` [{ d, buch }] die Dateien der Tat, `tatsachen` (blatt, baum, dateien, auchIch, jetzt) →
// { ich, andere } (der Selbsttest legt sie rein hinein) → [{ d, buch, wer, geraet, baum, seit, meinSeit }]; `.gefallen` nennt die Toten
// mit ihrem Patch
function halterVon(blatt, baum, buecher, jetzt, stillMs = 120e3, tatsachen = halterTatsachen, wortLog = WORT_LOG) {
    if (!blatt || !buecher.length) return [];
    const buchVon = new Map(buecher.map((x) => [x.d, x.buch]));
    // FREMDE GERÄTE HALTEN AN DER BERÜHRUNG, NIE AM BUCH (werkzeug2 11.12., Schlange A57; der Fall 11.12.: platz1 im Gast-Baum der OMEN an Basis
    // 283efa3e78 mit Hunks 6442 · 7098 · 7270 · 14017 in gelaende-core.js, platz5@MiguellD an Basis 1a0c7d572e mit 2522 · 2541 · 14138 —
    // kein Hunk näher als 100 Zeilen, git hätte sauber gemischt, das Buch verweigerte doch): der Raum trägt je Arbeiter seine Basis und seine
    // Hunks (werkbank-werk-baum `dateien`), sie gehen auf die Basis des Rufers abgebildet durch DASSELBE Gesetz wie ein Baum des eigenen
    // Geräts — es lebt, wer gehört wurde und nicht im Ende-Blatt steht. Ein alter Stand ohne Hunks hält noch am Buch, beim Namen „nach dem
    // Buch“; der Rang ist das früheste seiner Bücher (platz6 10.12.)
    const fremd = [];
    const fremdAndere = [];
    for (const [g, F] of Object.entries(blatt.fremd || {})) {
        if (!F || !(jetzt - F.gehoert < stillMs)) continue;
        const tot = new Set((F.beendet || []).map((b) => b && b.name));
        for (const a of F.arbeiter || []) {
            // eine Datei mit Hunks trifft auch, wenn ihr Buch hinter der Kappe 48 der Bücher fiel (platz2 13.12., A57)
            const mitHunks = (d) => !!(a.dateien && typeof a.dateien === "object" && Array.isArray(a.dateien[d]) && a.dateien[d].length);
            const amBuch = (buch) => (a.buecher || []).includes(buch) && Number.isFinite(a.seit && a.seit[buch]);
            const treffen = buecher.filter(({ d, buch }) => amBuch(buch) || mitHunks(d));
            if (!treffen.length) continue;
            const start = Math.min(...Object.values(a.seit || {}).filter(Number.isFinite));
            if (a.dateien && typeof a.dateien === "object") {
                fremdAndere.push({ baum: a.baum || null, wer: a.name, geraet: g, lebt: !tot.has(a.name), basis: a.basis || null, start, roh: a.dateien }); // prettier-ignore
                // DER GEKAPPTE STAND (platz2 13.12., A57): ein Stand trägt Hunks für höchstens 40 Dateien; sagt er nicht `voll` (ein alter Wächter
                // mit 40 Dateien, oder mehr als 40 gezählte offen), kann die Datei der Tat hinter der Kappe liegen — sie hält am Buch, beim Namen
                const gekappt = a.voll === false || (a.voll !== true && Object.keys(a.dateien).length >= HALTER.dateienMax);
                if (gekappt && !tot.has(a.name)) for (const { d, buch } of treffen) if (!mitHunks(d) && amBuch(buch)) fremd.push({ d, buch, wer: a.name, geraet: g, baum: a.baum || null, seit: a.seit[buch], nachBuch: true, gekappt: true }); // prettier-ignore
            } else for (const { d, buch } of treffen) fremd.push({ d, buch, wer: a.name, geraet: g, baum: a.baum || null, seit: a.seit[buch], nachBuch: true }); // prettier-ignore
        }
    }
    const { ich, andere } = tatsachen(blatt, baum, buecher.map((x) => x.d), fremd.length + fremdAndere.length > 0, jetzt);
    for (const A of fremdAndere) andere.push(fremdAbbilden(A, ich, buecher.map((x) => x.d)));
    const G = halterGesetz(ich, andere, jetzt);
    const aus = G.halter.map((h) => ({ ...h, buch: buchVon.get(h.d) }));
    const gefallen = G.gefallen.map((g) => {
        const A = andere.find((x) => x.baum === g.baum);
        try {
            return { ...g, patch: A && A.T && A.T.git ? halbAblegen({ ...g, pfad: A.pfad }, A.T, jetzt, wortLog) : null };
        } catch (e) {
            return { ...g, patch: null, fehler: `der Patch fiel nicht: ${e.message}` };
        }
    });
    // ein alter fremder Stand ohne Hunks: der Rang ist das früheste seiner Bücher, derselbe Platz in derselben Ordnung der Bäume
    const m = baumStart(ich);
    const mein = { s: Number.isFinite(m) ? m : jetzt, wer: ich.wer };
    for (const x of fremd) {
        const F = Object.values(blatt.fremd[x.geraet].arbeiter.find((a) => a.name === x.wer).seit).filter(Number.isFinite);
        const s = Math.min(x.seit, ...F);
        if (baumVor({ s, wer: x.wer }, mein)) aus.push({ ...x, seit: s, meinSeit: Number.isFinite(m) ? m : null, ichWer: mein.wer });
    }
    const nerv = halterKreisNerv(aus) || halterTafelNerv(aus);
    if (nerv) Object.defineProperty(aus, "nerv", { enumerable: false, value: nerv });
    Object.defineProperty(aus, "gefallen", { enumerable: false, value: gefallen });
    return aus;
}
// (rein) die Zeile der Verweigerung — Datei, Halter, seit wann, was frei macht
function halterZeile(tat, h) {
    const t = (um) => new Date(um).toTimeString().slice(0, 5);
    const je = new Map();
    for (const x of h) je.set(x.d, [...(je.get(x.d) || []), x]);
    const wer = [...new Set(h.map((x) => x.wer))];
    // die Berührung beim Namen: seine Zeilen und deine, je an ihrer Basis (der Täter liest, WO zwei Züge sich treffen, nie nur DASS)
    const zr = ([lo, hi, , k]) => (Array.isArray(k) ? `Schlüssel ${k.join(", ")}` : hi === Infinity ? `${Math.max(1, Math.floor(lo))}–Ende` : lo % 1 ? `nach ${Math.floor(lo)}` : lo === hi ? `${lo}` : `${lo}–${hi}`); // prettier-ignore
    const bs = (b) => (b ? String(b).slice(0, 10) : "?");
    const wo = h.filter((x) => x.seine && x.meine).map((x) => `${x.d}: seine ${x.seine.map(zr).join(", ")} (Basis ${bs(x.basis)}) an deinen ${x.meine.map(zr).join(", ")} (Basis ${bs(x.meinBasis)})`); // prettier-ignore
    const buch = [...new Set(h.filter((x) => x.nachBuch && !x.gekappt).map((x) => `${x.wer}@${x.geraet}`))];
    const kappe = [...new Set(h.filter((x) => x.gekappt).map((x) => `${x.wer}@${x.geraet} an ${x.d}`))];
    return `AUSGECHECKT — ${tat} verweigert: ${[...je].map(([d, l]) => `${d} hält ${[...new Set(l.map((x) => `${x.wer}@${x.geraet}${x.baum ? ` (Baum ${x.baum})` : ""} seit ${t(x.seit)}`))].join(" · ")}`).join(" · ")} — ${h.some((x) => Number.isFinite(x.meinSeit)) ? `dein Baum begann ${t(Math.min(...h.filter((x) => Number.isFinite(x.meinSeit)).map((x) => x.meinSeit)))}` : "dein Baum hält nichts offen"}; ${h.some((x) => !x.nachBuch) ? `seine Zeilen berühren die deines Zugs (git xdiff, Abstand 0${wo.length ? ` — ${wo.join(" · ")}` : ""}) und sein Platz lebt` : "sein Platz lebt"}${buch.length ? `; ${buch.join(" · ")} hält NACH DEM BUCH — sein Stand trägt keine Hunks (ein alter Wächter an seinem Gerät), die Berührung ist dort nicht lesbar` : ""}${kappe.length ? `; ${kappe.join(" · ")} hält NACH DEM BUCH — sein Stand ist GEKAPPT (Hunks für ${HALTER.dateienMax} Dateien, ohne „voll“), die Datei kann hinter der Kappe liegen` : ""}. REIHENFOLGE an der Datei (die Bäume nach ihrer ersten Änderung, wait-die): 1. ${wer.join(" · ")} landet · 2. du setzt danach vorwärts auf (\`git fetch origin; git rebase origin/welt\`) und rufst erneut — seine Landung nimmt seine Zeilen aus dem Spiel, die Linie sagt es, warte auf kein Wort; vorher frei nur, wenn er seine Änderung zurücknimmt (\`git checkout -- <datei>\` in seinem Baum)${h.nerv ? ` · ${h.nerv}` : ""}`; // prettier-ignore
}
// DER NERV DER ORDNUNG (platz6 10.12., Schlange A21; rein, O(1) je Halter, auf den Werten, die das Gesetz ohnehin rechnet): ein Halter,
// dessen Baum NICHT vor dem des Rufers steht, ist ein möglicher Kreis — Coffman, Elphick, Shoshani 1971 (Computing Surveys 3(2) 70):
// Kreis-Warten ist notwendig für jede gegenseitige Sperre; die Schwelle ist die Ordnung selbst (0 Verstöße)
function halterKreisNerv(h) {
    const t = (um) => (Number.isFinite(um) ? new Date(um).toTimeString().slice(0, 5) : "–");
    const x = (h || []).find((y) => !baumVor({ s: y.seit, wer: y.wer }, { s: Number.isFinite(y.meinSeit) ? y.meinSeit : Infinity, wer: y.ichWer }));
    return x ? `NERV halter-kreis: ${x.wer} hält ${x.d} ab ${t(x.seit)}, der Rufer ${x.ichWer || "?"} begann ${t(x.meinSeit)} — der Halter steht nicht vor ihm, die Ordnung der Bäume trägt einen Kreis · Täter wort (scripts/lib/wort.cjs halterGesetz · halterVon)` : null; // prettier-ignore
}
// DER NERV DER TAFEL (platz1 12.12., Schlange A64; rein, auf den Hunks, die das Gesetz ohnehin hält): ein Halter an einer Tafel, dessen
// Hunks beide Schlüssel tragen und keinen teilen, hält eine Zeile, die der Treiber merge=register konfliktfrei vereint — Shapiro 2011
// (G-Set: die Vereinigung ist kommutativ, 0 Konflikte); die Schwelle ist 0 solcher Halter
function halterTafelNerv(h) {
    const k = (x) => Array.isArray(x[3]);
    const x = (h || []).find((y) => (y.seine || []).some((s) => k(s) && (y.meine || []).length && y.meine.every((m) => k(m) && !s[3].some((q) => m[3].includes(q))))); // prettier-ignore
    return x ? `NERV halter-tafel: ${x.wer} hält ${x.d} an Schlüsseln, die der Rufer nicht berührt (1 → Schwelle 0, Shapiro 2011) · Täter wort (scripts/lib/wort.cjs hunksStossen)` : null; // prettier-ignore
}

// DER SELBSTTEST (rein, und ein Protokoll im Temp): zwei Geräte konvergieren, ein Fund findet den Halter, die Quittung reist, das
// Gesetz bleibt, das Gelöste fällt, das Eigene kommt nicht zurück, ein Bruchstück im Protokoll bricht nichts
function wortSelbsttest() {
    const f = [...platzEndeSelbsttest()];
    // die Selbst-Sperre (A24a): der Rufer platz8 hält im eigenen Baum, was er im Gast-Baum landet — er geht an sich vorbei, nie an platz6;
    // die Mutante „ohne-ich“ (die Kennung fehlt in `auf`, der Stand vor A24a) muss feuern
    const vorbei = (auf) => [{ wer: "platz8" }, { wer: "platz6" }, { wer: "tuer3" }, { wer: "schnee4" }].filter((x) => !auf.has(x.wer)).map((x) => x.wer).join(); // prettier-ignore
    const echt = vorbei(halterAuf(" Tuer3 ,", "Platz8", ["schnee4"]));
    if (echt !== "platz6") f.push(`halterAuf: vor der Tat stehen ${echt} (Soll nur platz6 — die eigene Kennung, --auf und das Erbe gehen vorbei)`);
    if (vorbei(halterAuf(" Tuer3 ,", null, ["schnee4"])) === "platz6") f.push("halterAuf: die Mutante ohne-ich feuert nicht — der Rufer ohne Kennung ginge an sich vorbei");
    // (A39b) die Meister-Tür lädt für keinen Macher: je Weg eine Absage mit Griff für platz5, frei für koordinator, meister, folge;
    // an der OMEN und für /uebergabe nie; die Mutante „jeder Autor darf“ (frei für alle) muss feuern
    const M = { geraet: "MiguellD", port: 4496 };
    const absagenVon = (fn) => TUER_LAEDT.wege.map((weg) => fn({ ...M, weg, autor: "platz5" })).filter((s) => s && /Tausch-Tür OMEN :4851/.test(s)).length; // prettier-ignore
    const absagen = absagenVon(tuerWegAbsage);
    if (absagen !== 3) f.push(`tuerWegAbsage: ${absagen} von 3 Wegen sagen platz5 mit Grund und Griff ab`);
    if (absagenVon(() => null) === 3) f.push("tuerWegAbsage: die Mutante „jeder Autor darf“ feuert nicht");
    if (tuerWegAbsage({ ...M, weg: "/reload" }) === null) f.push("tuerWegAbsage: ein Ruf ohne Autor lädt die Meister-Welt (Soll: verweigern als Vorgabe)");
    const freiN = TUER_LAEDT.wege.flatMap((weg) => ["koordinator", "Meister", "folge"].map((autor) => tuerWegAbsage({ geraet: "Radeon", port: 4496, weg, autor }))).filter((s) => s === null).length; // prettier-ignore
    if (freiN !== 9) f.push(`tuerWegAbsage: ${freiN} von 9 Rufen der Freien an /reload /neustart /stop gehen durch`);
    const daneben = [tuerWegAbsage({ ...M, weg: "/uebergabe", autor: "platz5" }), tuerWegAbsage({ geraet: "OMEN", port: 4851, weg: "/reload", autor: "platz5" }), tuerWegAbsage({ ...M, port: 4471, weg: "/stop", autor: "platz5" })].filter(Boolean); // prettier-ignore
    if (daneben.length) f.push(`tuerWegAbsage sagt ab, wo es frei ist (Übergabe, OMEN, Studio-Tür): ${daneben[0].slice(0, 80)}`);
    const t = 1.8e12;
    const a = wortNeu({ von: "koordinator", geraet: "RADEON", an: ["fluss"], text: "lies zuerst die Quelle" }, t);
    const g = wortNeu({ von: "schoepfer", geraet: "RADEON", an: ["alle"], text: "die Welt ist Abnahme, nie Werktisch", gesetz: true }, t + 1); // prettier-ignore
    const d = wortNeu({ von: "holz3", geraet: "GTX", an: ["leib4"], text: "die Kehle trägt kein Band", datei: "stamm/leib.js" }, t + 2); // prettier-ignore
    // zwei Geräte, jedes mit einem Teil — nach je einem Austausch tragen beide dasselbe (die Ordnung zählt nicht)
    const R = wortFalten([{ w: a }, { w: g }], t + 10);
    const G = wortFalten([{ w: d }], t + 10);
    const zuG = wortMischen(G, wortStand(R), t + 10);
    const zuR = wortMischen(R, wortStand(G), t + 10);
    const R2 = wortFalten([{ w: a }, { w: g }, ...zuR], t + 10);
    const G2 = wortFalten([{ w: d }, ...zuG], t + 10);
    if ([...R2.worte.keys()].sort().join() !== [...G2.worte.keys()].sort().join() || R2.worte.size !== 3) f.push(`zwei Geräte konvergieren nicht: ${[...R2.worte.keys()]} gegen ${[...G2.worte.keys()]}`); // prettier-ignore
    if (wortMischen(R2, wortStand(G2), t + 10).length) f.push("ein zweiter Austausch trägt noch Neues (die Vereinigung ist nicht fest)");
    // an wen: fluss31 hört „fluss“ (sein Buch) und das Gesetz an alle; leib4 hört den Fund über die Adresse UND über die Datei
    const fluss = { autor: "fluss31", geraet: "RADEON", namen: ["fluss31"], dateien: [] };
    const ids = (x) => x.map((w) => w.id).join();
    if (ids(wortFuer(R2, fluss)) !== [a.id, g.id].join()) f.push(`fluss31 hört ${ids(wortFuer(R2, fluss))} statt Wort und Gesetz`);
    if (!wortFuer(G2, { autor: "relief7", geraet: "OMEN", namen: [], dateien: ["stamm/leib.js"] }).some((w) => w.id === d.id)) f.push("der Fund findet den Baum, der die Datei offen hält, nicht"); // prettier-ignore
    if (wortFuer(G2, { autor: "holz3", geraet: "GTX", namen: [], dateien: ["stamm/leib.js"] }).some((w) => w.id === d.id)) f.push("der eigene Fund kam zum Sender zurück"); // prettier-ignore
    if (wortFuer(R2, { autor: "verkehr2", geraet: "OMEN", namen: [], dateien: [] }).some((w) => w.id === a.id)) f.push("ein Wort an „fluss“ erreichte verkehr2");
    // (tuer3, FUND e52be0fc27) der Rückweg erbt: ein Fund an licht1, dessen Platz tot ist, hört licht2 (dasselbe Buch); lebt licht1, nie;
    // patina7 (ein anderes Buch) nie; ohne `tot` (die Mutante, das alte Urteil) fällt er ins Leere
    {
        const fu = wortNeu({ von: "schnee8", geraet: "OMEN", an: ["licht1"], text: "belichtungDerStunde is not a function", datei: "welt-licht.js" }, t + 3); // prettier-ignore
        const F = wortFalten([{ w: fu }], t + 10);
        const hoert = (autor, tot) => wortFuer(F, { autor, geraet: "RADEON", namen: [autor], dateien: [], ...(tot ? { tot } : {}) }).some((w) => w.id === fu.id); // prettier-ignore
        if (!hoert("licht2", (n) => n === "licht1")) f.push("Rückweg: der Fund an den toten licht1 erreicht licht2 (dasselbe Buch) nicht");
        if (hoert("licht2", () => false) || hoert("patina7", (n) => n === "licht1") || hoert("licht2")) f.push("Rückweg: ein Fund erreicht einen Erben, obwohl licht1 lebt, das Buch fremd ist oder niemand urteilt"); // prettier-ignore
        if (wortErbe(fu, { autor: "licht2", tot: (n) => n === "licht1" }) !== "licht1") f.push("Rückweg: der Erbe nennt den Toten nicht");
        // (platz8, A20) das Erbe folgt der Zeile: platz4 (B3c) ruht — platz8 (A20) erbt nichts, platz9, der B3c übernahm, erbt; die Mutante „Erbe am Namen“ erbt falsch
        const zv = (n) => ({ platz4: ["B3c"], platz8: ["A20"], platz9: ["B3c"] })[n] || [];
        const ich8 = { autor: "platz8", tot: (n) => n === "platz4", zeilenVon: zv };
        const an4 = { an: ["platz4"] };
        if (wortErbe(an4, ich8) || wortErbe(an4, { ...ich8, autor: "platz9" }) !== "platz4" || wortErbe(an4, ich8, "Erbe am Namen") !== "platz4") f.push("Rückweg A20: das Erbe eines Platzes folgt nicht seiner Zeile (oder die Mutante „Erbe am Namen“ fällt nicht)"); // prettier-ignore
        if (wortZuLang("x".repeat(WORT.textMax)) || !/trägt 901 Zeichen — der Strom trägt höchstens 900/.test(wortZuLang("y".repeat(WORT.textMax + 1)) || "")) f.push("Wort A20: die Grenze verweigert nicht beim Namen"); // prettier-ignore
    }
    // die Quittung: gelesen an RADEON reist zu GTX, dort ist es für fluss31 gelesen, für einen anderen nicht
    const R3 = wortFalten([{ w: a }, { w: g }, ...zuR, { g: a.id, wer: "fluss31@RADEON", um: t + 20 }], t + 30);
    const G3 = wortFalten([{ w: d }, ...zuG, ...wortMischen(G2, wortStand(R3), t + 30)], t + 30);
    if (wortFuer(G3, fluss).some((w) => w.id === a.id)) f.push("die Quittung reiste nicht: fluss31 hört das gelesene Wort erneut");
    if (!wortLeitstand(G3).find((w) => w.id === a.id).gelesen.includes("fluss31@RADEON")) f.push("der Leitstand nennt den Leser nicht");
    // das Gesetz bleibt nach der Lebenszeit, das Wort fällt; gelöst fällt auch das Gesetz
    const spaet = wortFalten([{ w: a }, { w: g }], t + WORT.lebenMs + 1);
    if (spaet.worte.has(a.id) || !spaet.worte.has(g.id)) f.push("nach der Lebenszeit: das Wort blieb oder das Gesetz fiel");
    if (wortFalten([{ w: g }, { los: g.id }], t).worte.has(g.id)) f.push("ein gelöstes Gesetz steht noch");
    if (ids(wortGesetze(R2, fluss)) !== g.id) f.push("der Brief findet das angeheftete Gesetz nicht");
    if (wortMischen(wortFalten([{ los: d.id }], t), { worte: [d] }, t).length) f.push("ein gelöstes Wort kam über den Raum zurück");
    // (platz7) DAS ALTE WORT KOMMT NICHT ZURÜCK: 120 Worte à ≈ 800 Zeichen sprengen den Stand zum Reisen (WORT.sendeB) — die Verdichtung
    // hält dennoch das älteste samt Quittung (die Mutante `wortStand` ließ es fallen, der Koordinator hörte es neu); ein Wort älter als
    // das Fenster, das ein anderes Gerät noch trägt, mischt sich nicht ein
    {
        const viele = Array.from({ length: WORT.max }, (_, i) => wortNeu({ von: "platz5", geraet: "OMEN", an: ["koordinator@MiguellD"], text: `Mappe ${i} ${"x".repeat(780)}` }, t + 100 + i)); // prettier-ignore
        const K = { autor: "koordinator", geraet: "MiguellD", koordinator: true, namen: [], dateien: [] };
        const Fv = wortFalten([...viele.map((w) => ({ w })), ...viele.map((w) => ({ g: w.id, wer: wer(K.autor, K.geraet), um: t + 500 }))], t + 600); // prettier-ignore
        const nachher = wortFalten(wortVerdichtet(Fv), t + 600);
        const mutante = wortFalten([...wortStand(Fv).worte.map((w) => ({ w })), ...Object.entries(wortStand(Fv).gelesen).flatMap(([g, m]) => Object.entries(m).map(([k, um]) => ({ g, wer: k, um })))], t + 600); // prettier-ignore
        const zurueck = (F) => wortFuer(wortFalten([...wortVerdichtet(F), ...wortMischen(F, { worte: viele }, t + 600)], t + 600), K, t + 600).length; // prettier-ignore
        if (zurueck(nachher) !== 0) f.push(`Verdichtung: ${zurueck(nachher)} quittierte Worte kamen über den Raum ungelesen zurück (Soll 0)`);
        if (zurueck(mutante) === 0) f.push("Verdichtung: die Mutante (der gedeckelte Stand) lässt kein Wort zurückkommen — der Selbsttest misst nichts");
        const alt = wortNeu({ von: "platz5", geraet: "OMEN", an: ["koordinator@MiguellD"], text: "uralt" }, t + 50);
        if (wortMischen(nachher, { worte: [alt] }, t + 600).length) f.push("Mischen: ein Wort älter als das Fenster kam über den Raum herein");
    }
    // das Sieb: ohne Kennung, ohne Text; (platz6, A21a) der Pfeil „0 -> 1“ und „< 2“ kommen ganz an, ein Steuerzeichen nie
    if (wortSieben({ id: "zz", text: "x", um: 1 }) || wortSieben({ id: a.id, text: "", um: 1 })) f.push("das Sieb nahm ein Wort ohne Kennung oder Text");
    const pfeil = wortSieben({ ...a, text: "Referenz 0 -> 1, Soll < 2\u0007" }).text;
    if (pfeil !== "Referenz 0 -> 1, Soll < 2") f.push(`das Sieb verschluckt Winkel oder lässt Steuerzeichen durch: „${pfeil}“`);
    // das Protokoll: zwei Schreiber hängen an, ein Bruchstück am Ende zählt nicht
    const datei = path.join(os.tmpdir(), `anazh-wort-selbsttest-${process.pid}.log`);
    try {
        wortAnhaengen([{ w: a }], datei);
        wortAnhaengen([{ g: a.id, wer: "x@y", um: t }], datei);
        fs.appendFileSync(datei, '{"w":{"id":"');
        const P = wortLesen(t + 5, datei);
        if (P.worte.size !== 1 || !P.gelesen.get(a.id) || !P.gelesen.get(a.id).has("x@y")) f.push("das Protokoll faltet zwei Schreiber nicht");
    } finally {
        fs.rmSync(datei, { force: true });
    }
    // die rote Kachel: an den Koordinator DIESES Geräts (nicht den eines anderen, nicht einen Macher daneben) und an den Macher selbst
    const k = wortNeu({ von: "andon", geraet: "RADEON", an: ["koordinator@RADEON", "fluss40"], text: "ROT WELT :4496 — DAS BILD IST TOT seit 30 s", stoss: true }, t); // prettier-ignore
    const K = wortFalten([{ w: k }], t + 1);
    const hoert = (autor, geraet) => wortFuer(K, { autor, geraet, namen: [], dateien: [] }).length;
    const hoerer = [["koordinator", "RADEON"], ["omen", "RADEON"], ["omen", "OMEN"], ["takt14", "RADEON"], ["fluss40", "OMEN"], ["folge", "RADEON"], ["buch", "RADEON"], ["omen-fernost", "RADEON"]].map(([a, g]) => hoert(a, g)).join(); // prettier-ignore
    if (hoerer !== "1,1,0,0,1,0,0,0" || !K.worte.get(k.id).stoss) f.push(`das Wort der roten Kachel erreicht nicht genau den Koordinator des Geräts und den Macher, oder verliert den Stoß: ${hoerer}`); // prettier-ignore
    if (wortFuer(K, { autor: "omen-netz", geraet: "RADEON", namen: [], dateien: [], koordinator: true }).length !== 1) f.push("wer `wort --warte` hängt, hört das Wort an den Koordinator seines Geräts nicht"); // prettier-ignore
    if (!/^FUND stamm\/leib\.js von holz3@GTX eben \[[0-9a-f]{10}\]: /.test(wortZeile(d, t + 5))) f.push(`die Zeile des Funds: ${wortZeile(d, t + 5)}`); // prettier-ignore
    // die Verkündung: an den Koordinator jedes Geräts (nie an einen Macher), mit Datei, Zahl und neuer Zeile — der Koordinator der GTX hört sie
    const v = verkuendung("werk16", "abcdef12345", [{ datei: ".claude/agents/champion.md", plus: 2, minus: 1, neu: ["**E — ENTSCHEIDEN:** der Nutzwert"] }], ["RADEON", "GTX", "RADEON"]); // prettier-ignore
    const V = wortFalten([{ w: wortNeu({ von: "werk16", geraet: "RADEON", ...v }, t) }], t + 1);
    if (v.an.join() !== "koordinator@RADEON,koordinator@GTX" || !/^GESETZ GEÄNDERT — werk16 landete abcdef1234: \.claude\/agents\/champion\.md \+2 −1: „\*\*E — ENTSCHEIDEN:\*\* der Nutzwert“/.test(v.text) || wortFuer(V, { autor: "gtx", geraet: "GTX", namen: [], dateien: [] }).length !== 1 || wortFuer(V, { autor: "takt3", geraet: "GTX", namen: [], dateien: [] }).length || verkuendung("a", "b", [], ["X"]) !== null) f.push(`die Verkündung: ${JSON.stringify(v)}`); // prettier-ignore
    // TAUB (werk 18) — der Fall der GTX 7.12.: zwei Kennungen, gleicher Text, ohne Stoß, eines an den OMEN, eines an die GTX: Post, nie taub;
    // zwei gleiche Stöße an die GTX, EIN Lesen quittiert beide; der Gegenfall: ein ungehörter Stoß nach seiner Frist bleibt taub
    const txt = "einheit17 gelandet 19089461";
    const p1 = wortNeu({ von: "einheit17", geraet: "RADEON", an: ["koordinator@OMEN"], text: txt }, t);
    const p2 = wortNeu({ von: "einheit17", geraet: "RADEON", an: ["koordinator@GTX"], text: txt }, t + 1);
    const s1 = wortNeu({ von: "andon", geraet: "RADEON", an: ["koordinator@GTX"], text: "GERÄT GTX ROT — offline — x", stoss: true }, t + 2);
    const s2 = wortNeu({ von: "andon", geraet: "RADEON", an: ["koordinator@GTX"], text: "GERÄT GTX ROT — offline — x", stoss: true }, t + 3);
    const P2 = wortFalten([{ w: p1 }, { w: p2 }], t + 11 * 60e3);
    const gtx = { autor: "gtx", geraet: "GTX", namen: [], dateien: [] };
    const S2 = wortFalten([{ w: p1 }, { w: p2 }, { w: s1 }, { w: s2 }], t + 11 * 60e3);
    const gelesenS = wortFalten([{ w: s1 }, { w: s2 }, ...wortFuer(S2, gtx).map((w) => ({ g: w.id, wer: wer("gtx", "GTX"), um: t + 5 })) ], t + 11 * 60e3); // prettier-ignore
    // der Gegenfall braucht eine Sitzung an der GTX (schloss1): ihr Koordinator las die Post, die Stöße nicht
    const S2s = wortFalten([{ w: p1 }, { w: p2 }, { w: s1 }, { w: s2 }, { g: p2.id, wer: wer("gtx", "GTX"), um: t + 4 }], t + 11 * 60e3);
    const tb = [wortTaub(P2, "GTX", t + 11 * 60e3), wortTaub(gelesenS, "GTX", t + 11 * 60e3), wortTaub(S2s, "GTX", t + 11 * 60e3)];
    if (tb[0] || tb[1] || !tb[2] || tb[2].n !== 2 || tb[2].um !== t + 2 || wortFuer(S2, gtx).length !== 3) f.push(`taub: Post ${JSON.stringify(tb[0])} · nach EINEM Lesen ${JSON.stringify(tb[1])} · Gegenfall ${JSON.stringify(tb[2])}`); // prettier-ignore
    // DAS GERÄT OHNE SITZUNG (schloss1): kein Koordinator las an der GTX — sie ist nie taub, der Koordinator des Meisters hört ihre Worte
    // (und die an die OMEN), sein taub zählt ihre Stöße; sitzt die GTX, hört er nur die OMEN; ein Macher am Meister hört nichts davon
    const T11 = t + 11 * 60e3;
    const meisterK = { autor: "koordinator", geraet: "MiguellD", namen: [], dateien: [] };
    const ms = [wortTaub(S2, "GTX", T11), wortFuer(S2, meisterK, T11).length, wortFuer(S2s, meisterK, T11).length, wortTaub(S2, "MiguellD", T11), wortFuer(S2, { ...meisterK, autor: "patina2" }, T11).length]; // prettier-ignore
    if (ms[0] || ms[1] !== 4 || ms[2] !== 1 || !ms[3] || ms[3].n !== 2 || ms[4]) f.push(`ohne Sitzung: GTX taub ${JSON.stringify(ms[0])} · Meister hört ${ms[1]} (Soll 4) · mit Sitzung der GTX ${ms[2]} (Soll 1) · taub am Meister ${JSON.stringify(ms[3])} (Soll 2) · ein Macher hört ${ms[4]} (Soll 0)`); // prettier-ignore
    const v2 = verkuendung("werk16", "de674e9aff00", [{ datei: ".claude/agents/champion.md", plus: 3, minus: 0, neu: [], kopf: "6ac941d1157a" }], ["RADEON"]); // prettier-ignore
    if (!/landete 6ac941d115:/.test(v2.text) || !v2.text.includes("`git show 6ac941d115 -- .claude/agents/champion.md`") || v2.text.includes("de674e9aff")) f.push(`die Verkündung nennt den Kopf der Spitze statt den der Datei: ${v2.text}`); // prettier-ignore
    // (a) DER RUF AN EINE FREMDE TÜR: der Name findet das Gerät (Name der Tafel, Rechnername, dieses Gerät → null), der Wächter den jüngsten
    // Teilnehmer seines Rechners; ein Bild von 1,3 MB reist in Stücken ≤ RAUM_RUF.stueckZ und kommt in jeder Ordnung ganz an
    if (geraetAufloesen("omen", "MiguellD") !== "LAPTOP-4BN3RL0L" || geraetAufloesen("Radeon", "MiguellD") !== null || geraetAufloesen("DESKTOP-23QVBVH", "MiguellD") !== "DESKTOP-23QVBVH") f.push("geraetAufloesen nennt das Gerät nicht"); // prettier-ignore
    if (wacheVon("LAPTOP-4BN3RL0L", ["wache-MiguellD-1", "wache-LAPTOP-4BN3RL0L-7", "w-x", "wache-LAPTOP-4BN3RL0L-9"]) !== "wache-LAPTOP-4BN3RL0L-9" || wacheVon("DESKTOP-23QVBVH", ["wache-MiguellD-1"]) !== null) f.push("wacheVon findet den jüngsten Wächter des Geräts nicht"); // prettier-ignore
    const bildB = crypto.randomBytes(1300000).toString("base64");
    const st = rufPacken({ o: { datei: "C:/x/bild-1.png", ms: 4 }, datei: { name: "bild-1.png", b64: bildB } });
    const korb = {};
    let zurueck;
    for (const s of [...st].reverse()) zurueck = rufSammeln(korb, s) ?? zurueck;
    if (st.length < 2 || st.some((s) => s.z.length > RAUM_RUF.stueckZ) || !zurueck || zurueck.datei.b64 !== bildB || zurueck.o.ms !== 4) f.push(`die Stücke des Bilds kommen nicht ganz an (${st.length} Stücke)`); // prettier-ignore
    if (rufSammeln({}, { i: 5, n: 2, z: "x" }) !== undefined || rufDatei({ ergebnis: { datei: "a/b.png" } }) !== "a/b.png" || rufDatei({ datei: "a.exe" }) !== null) f.push("das Sieb der Stücke oder der Datei"); // prettier-ignore
    // (platz8 A159) das rote Bild reist: im Fehler oben und im inneren Akt der Probe; ohne ROT-Bild bleibt es still; heim als `<datei>-rot.png`
    if (rufDatei({ fehler: "ABNAHME ROT [x] · ROT-Bild C:/d/b-rot.png" }) !== "C:/d/b-rot.png" || rufDatei({ innen: { fehler: "ROT · ROT-Bild C:/d/c-rot.png" } }) !== "C:/d/c-rot.png" || rufDatei({ fehler: "kein Bild" }) !== null) f.push("das rote Bild reist nicht"); // prettier-ignore
    if (zielDerDatei("C:/h/p.png", "C:/d/bild-1-rot.png") !== "C:/h/p-rot.png" || zielDerDatei("C:/h/p.png", "C:/d/bild-1.png") !== "C:/h/p.png") f.push("das rote Bild landet nicht als <datei>-rot.png"); // prettier-ignore
    // (mappe2) ein fernes `bild`, das die Tür als Schau fuhr: die Datei steht im inneren Akt — sie reist, der Rufer schreibt dort zurück
    const schauO = { ziel: "10 20", innen: { abnahme: "x", datei: "C:/w/bild-schau.png" } };
    if (rufDatei(schauO) !== "C:/w/bild-schau.png" || rufDateiTraeger(schauO) !== schauO.innen) f.push(`die Datei der Schau (innen) reist nicht: ${rufDatei(schauO)}`); // prettier-ignore
    // (b) AUSGECHECKT FOLGT AUS TATSACHEN — die Nacht 9.12. als Fall (rein) und das Schloss an echten Bäumen (git), je mit Mutanten
    f.push(...halterSelbsttest());
    for (const m of HALTER_MUTANTEN) if (!halterSelbsttest(m).length) f.push(`Mutante „${m}“ blieb grün — das Schloss sieht ${m === "tote-halten" ? "den Tod" : "die Zeilen"} nicht`); // prettier-ignore
    f.push(...halterGitSelbsttest());
    // die Zeile der Verweigerung nennt Halter, Baum, Zeit und den eigenen Augenblick
    const T0 = Date.parse("2026-12-08T10:00:00");
    const zn = halterZeile("tausch", [{ d: "stamm/kreatur-leib.js", wer: "jung1", geraet: "MiguellD", baum: "jung", seit: T0, meinSeit: T0 + 3600e3 }]);
    if (!/^AUSGECHECKT — tausch verweigert: stamm\/kreatur-leib\.js hält jung1@MiguellD \(Baum jung\) seit 10:00 — dein Baum begann 11:00; seine Zeilen berühren.* REIHENFOLGE an der Datei .*1\. jung1 landet · 2\. du setzt danach vorwärts auf \(`git fetch origin; git rebase origin\/welt`\)/.test(zn)) f.push(`die Zeile der Verweigerung (mit der Reihenfolge an der Datei): ${zn}`); // prettier-ignore
    if (!/ — dein Baum hält nichts offen;/.test(halterZeile("tausch", [{ d: "a.js", wer: "x", geraet: "G", seit: T0, meinSeit: null }]))) f.push("wer die Datei nicht hält, liest keinen eigenen Augenblick"); // prettier-ignore
    f.push(...ohrSelbsttest());
    for (const m of OHR_MUTANTEN) if (!ohrSelbsttest(m).length) f.push(`Mutante „${m}“ blieb grün — der Selbsttest des Ohrs sieht ${m} nicht`);
    f.push(...briefReiseSelbsttest());
    if (!briefReiseSelbsttest("ohne-brief").length) f.push("Mutante „ohne-brief“ (der Stand trägt keine Briefe) blieb grün — der Selbsttest sieht die Reise nicht");
    return f;
}
// DAS OHR DES KOORDINATORS (platz8, A15) am Protokoll der Radeon 9.12. 13:30 (rein): je Klasse ein Wort, das er hört (an der Radeon und von
// der OMEN ohne Sitzung), und die Erzeuger, die er nie hört — STROM ohne Tausch aus altem Code (nur `koordinator@`: nicht geboren), STROM
// mit Tausch (nur der Tauschende), Grok, VERWAIST und SCHEIBE (nur der Täter), GEHEILT, die Präsentation einer zweiten Runde; drei Worte
// „platz1 → R“ derselben Zeit hört er EINMAL; 200 STROM verdrängen das Wort eines Machers nicht; 11 Klassen-Worte in 10 min sind FLUT,
// 10 nicht. Mutanten: „doppel-gehoert“ (der Leser zählt das Doppel mit) · „flut-blind“ (der Nerv ohne Schwelle)
// (ankunft2, A15) DER STOSS UND DAS LEBEN: von den gehörten weckt nur die Entscheidung (Tor 1 ×2 · ROT WELT · KREIST · GERÄT offline ·
// GERÄT unter Deckel · der Schöpfer), Tor 2, VERWORFEN und das Wort eines Machers ohne `--stoss` sind Post; RENTE wird nicht geboren; die
// Flut zählt nur Stöße und spricht beim Übertritt; ein frischer platz4 (geboren t+100) sieht vom Strom an seinen Namen nur, was nach seiner
// Geburt kam, dazu das Gesetz und den Fund an der Datei, die er hält. Mutanten: „post-weckt“ (jede Klasse weckt, der Stand bis hier) ·
// „erbe-blind“ (der Leser kennt kein Leben)
// (platz8, A15) TOR 2 STÖSST, DIE ZEILE TRÄGT DIE HANDLUNG VORN, DAS LEHEN HÄLT EINER: Abschluss und VERWORFEN eines Andon wecken; ein
// Tor 1 von 600 Zeichen steht in einer Zeile ≤ 400 mit dem Griff in den ersten 130 und der Mappe; drei Zeilen von 300 sind drei
// Ereignisse; der neu gestellte Ruf hält das Lehen, der frühere nicht mehr. Mutanten: „zeile-roh“ (der Stoß druckt den Rohtext, der
// Stand bis hier) · „lehen-blind“ (jeder Ruf hält)
const OHR_MUTANTEN = Object.freeze(["doppel-gehoert", "flut-blind", "post-weckt", "erbe-blind", "ohne-intervall", "zeile-roh", "lehen-blind", "wirt-geraet"]);
function ohrSelbsttest(mutante = null) {
    const f = [];
    const t = Date.parse("2026-12-09T13:30:00");
    const R = "MiguellD";
    const O = "LAPTOP-4BN3RL0L";
    const K = `koordinator@${R}`;
    const w = (von, geraet, an, text, dt, x = {}) => wortNeu({ von, geraet, an, text, stoss: von !== "platz3", ...x }, t + dt);
    const hoert = [
        w("andon", R, [K], "ZWISCHENPRÄSENTATION platz6 → R (IPER) · Ort „x“", 1),
        w("andon", O, [`koordinator@${O}`], "ZWISCHENPRÄSENTATION platz8 → K (IPEK) · Ort „x“", 2),
        w("andon", R, [K], "ABSCHLUSSPRÄSENTATION platz5 (IPERKA) · Urteil GRÜN: 5 von 5", 3),
        w("platz4", R, ["koordinator"], "VERWORFEN platz4 S-A14-d3c23a: verworfen: Kurve weil 0", 4, { stoss: false }),
        w("platz3", R, ["koordinator"], "platz3 an koordinator: Zwischenkopf landet", 5),
        w("schoepfer", R, ["alle"], "die Welt ist Abnahme", 6),
        w("tuer", O, ["platz7", `koordinator@${O}`], "ROT WELT :4851 — DIE TREPPE 1: ANKUNFT HÄNGT seit 260 s · wartet: das erste Weltbild", 7),
        w("tuer", R, [K], "WELT :4496 — STIMME KREIST: die Tür lief vor 40 s schon neu", 8),
        w("andon", R, [K], `GERÄT ${O} ROT — offline — sein Wächter schweigt seit 3 min`, 9),
        w("andon", R, [K], `GERÄT ${R} ROT — unter Deckel seit 11 min · Macher 2/4`, 10),
        w("andon", R, [K], "PLATZ FREI platz2 — NAME platz2 · BAUM C:/Users/micha/AnazhRealm-platz2", 22),
        w("andon", R, [K], "PLATZ FREI platz3 — der Haushalt trägt keinen Macher: Haushalt 91 % · Reset 22:40", 23),
    ];
    const nie = [
        w("strom", R, [K], "STROM :4496 welt · HAUPT-FADEN gehalten 992 ms · ohne Tausch (keiner in den letzten 15 s)", 11),
        w("strom", R, ["platz2", K], "STROM :4496 welt · rest ms je Bild 1,8 → 23,18 · nach dem Tausch von platz2", 12),
        w("grok", R, [K], "# WORT von grok — 09.12.2026 00:14 (Zürich) Punkt 17a", 13),
        w("andon", R, ["platz7", K], "VERWAIST WELT :4496 — 2 fremde Blobs von platz7", 14),
        w("andon", R, ["platz7"], "SCHEIBE WELT :4496 — koerper-fahrt reißt seine Scheibe", 15),
        w("andon", R, ["platz7", K], "GEHEILT WELT :4496 — das Bild lebt wieder nach 40 s", 16),
        w("andon", R, [K], "ZWISCHENPRÄSENTATION platz8 → K (IPERKA) · Ort „x“", 17),
        w("andon", R, [K], "ZWISCHENPRÄSENTATION platz3 → R (IPERKA) · Ort „x“", 19),
        w("andon", R, [K], `GERÄT ${R} ROT — still — kein Macher regt sich seit 22 min`, 18),
        // die neun RENTE der Stunde 19:13–20:13: das Ende eines Agenten ist das Ergebnis des Agenten, kein Wort
        w("andon", R, [K], "RENTE platz5 — der Agent endete vor 0 min in „?“ (?), ohne Abschluss (Baum AnazhRealm-teile); der Platz hat keinen Nachfolger", 21), // prettier-ignore
    ];
    const geboren = nie.filter(Boolean);
    if (geboren.length !== 4 || geboren.some((x) => x.an.some((a) => KOORD_ADRESSE.test(a)))) f.push(`das Sieb: ${geboren.length} von ${nie.length} geboren (Soll 4: STROM mit Tausch, VERWAIST, SCHEIBE, GEHEILT an ihre Täter), Adresse des Koordinators an ${geboren.filter((x) => x.an.some((a) => KOORD_ADRESSE.test(a))).map((x) => x.text.slice(0, 20)).join(", ") || "keinem"}`); // prettier-ignore
    // drei Wächter-Generationen legen dieselbe Präsentation (10:49:34) mit verschiedenem Ort-Text
    const drei = ["Ort „ERBE“", "Brief ohne fünf Zeilen", "Ort „ERBE + NACHBARN“"].map((o) => wortNeu({ von: "andon", geraet: R, an: [K], text: `ZWISCHENPRÄSENTATION platz1 → R (IPER) · ${o}`, stoss: true }, t + 20)); // prettier-ignore
    // 200 STROM ohne Tausch (alter Code, nur an den Koordinator) im Protokoll — sie fallen am Sieb, das Fenster bleibt den Worten
    const flut = Array.from({ length: 200 }, (_, i) => ({ w: { id: crypto.createHash("sha1").update(`s${i}`).digest("hex").slice(0, 10), von: "strom", geraet: R, an: [K], text: `STROM :4496 welt · Bild ${i} · ohne Tausch`, um: t + 30 + i, stoss: true } })); // prettier-ignore
    const F = wortFalten([...hoert.map((x) => ({ w: x })), ...geboren.map((x) => ({ w: x })), ...drei.map((x) => ({ w: x })), ...flut], t + 600); // prettier-ignore
    const ich = { autor: "koordinator", geraet: R, namen: [], dateien: [], koordinator: true };
    const r = wortFuerDoppel(F, ich, t + 600);
    const gehoert = mutante === "doppel-gehoert" ? [...r.neu, ...r.doppel] : r.neu;
    const ids = new Set(gehoert.map((x) => x.id));
    const fehlt = hoert.filter((x) => !ids.has(x.id)).map((x) => x.text.slice(0, 40));
    const fremd = gehoert.filter((x) => !hoert.some((h) => h.id === x.id) && !drei.some((d) => d.id === x.id)).map((x) => x.text.slice(0, 40));
    if (fehlt.length || fremd.length) f.push(`das Ohr: es fehlt ${fehlt.join(" · ") || "nichts"}; außerhalb der Klassen gehört ${fremd.join(" · ") || "nichts"}`);
    if (gehoert.filter((x) => drei.some((d) => d.id === x.id)).length !== 1 || r.doppel.length !== 2) f.push(`einmal: von drei gleichen Präsentationen gehört ${gehoert.filter((x) => drei.some((d) => d.id === x.id)).length} (Soll 1), still quittiert ${r.doppel.length} (Soll 2)`); // prettier-ignore
    const klassen = new Set(gehoert.map((x) => koordKlasse(x).klasse));
    if (KOORD.klassen.some((k) => !klassen.has(k))) f.push(`Klassen am Ohr: ${[...klassen].join(" · ")} (Soll ${KOORD.klassen.join(" · ")})`);
    // DER STOSS: es weckt genau die Entscheidung — Tor 1 ×2 (dazu das eine der drei), ROT WELT, KREIST, offline, unter Deckel, der Schöpfer
    const weckt = mutante === "post-weckt" ? (x) => !!koordKlasse(x) : koordStoss;
    const stoss = gehoert.filter(weckt).map((x) => x.text.slice(0, 24));
    const sollStoss = [0, 1, 2, 5, 6, 7, 8, 9, 10].map((i) => hoert[i].text.slice(0, 24)).concat(drei[0].text.slice(0, 24));
    if (stoss.slice().sort().join("|") !== sollStoss.slice().sort().join("|")) f.push(`der Stoß weckt ${stoss.length} (${stoss.join(" · ")}) — Soll ${sollStoss.length}: Tor 1, Tor 2, Welt, Platz (unter Deckel, PLATZ FREI mit Haushalt), Schöpfer; Wort eines Machers, PLATZ FREI ohne Haushalt sind Post`); // prettier-ignore
    // (platz8, A15) DIE ZEILE: ein Tor 1 von 600 Zeichen (die Form des Wächters, 10.12. 04:3x) → EINE Zeile ≤ 400, Griff in den ersten 130,
    // die Mappe darin; ein Tor 2 nennt das Nachbesetzen; drei Zeilen von 300 sind drei Ereignisse, drei von 100 eines
    const mappe = "Mappe C:/Users/micha/AnazhRealm-platz5/artifacts/werkbank/platz5-mappe.html";
    const t1 = wortNeu({ von: "andon", geraet: R, an: [K], text: `ZWISCHENPRÄSENTATION platz5 → R (IPER) · Ort „${"x".repeat(180)}“ · I 4 M · 1 W · P Pfad ${"y".repeat(160)} · E I Schritt im Takt 7.94 ↔ II Worker-Faden 6.95, Sieger I Schritt im Takt · ${mappe} — frag nach: \`wort --an platz5 "…"\``, stoss: true }, t + 40); // prettier-ignore
    const t2 = wortNeu({ von: "andon", geraet: R, an: [K], text: `ABSCHLUSSPRÄSENTATION platz5 (IPERKA) · ohne Zeile · K 6 von 8 im Soll · ${mappe} — frag nach: \`wort --an platz5 "…"\``, stoss: true }, t + 41); // prettier-ignore
    const zeile = mutante === "zeile-roh" ? (x) => wortZeile(x, t + 60) : (x) => stossZeile(x);
    const z1 = zeile(t1);
    const h1 = mutante === "zeile-roh" ? z1.indexOf("`") : stossTeile(t1).handlung.length;
    if (t1.text.length < 550 || z1.length > KOORD.zeileMax || !(h1 > 0 && h1 <= KOORD.handlungMax) || !z1.includes(mappe) || !/`schritt --an platz5 /.test(z1.slice(0, KOORD.handlungMax)) || !/^STOSS tor2 platz5 .*nachbesetzen/.test(zeile(t2))) f.push(`die Zeile: Tor 1 von ${t1.text.length} Zeichen → ${z1.length} (Soll ≤ ${KOORD.zeileMax}), der Griff endet bei ${h1} (Soll ≤ ${KOORD.handlungMax}), Mappe ${z1.includes(mappe) ? "da" : "fehlt"}; Tor 2 „${zeile(t2).slice(0, 60)}“ (Soll STOSS tor2 … nachbesetzen)`); // prettier-ignore
    const ev3 = [stossEreignisse(["a".repeat(300), "b".repeat(300), "c".repeat(300)]), stossEreignisse(["a".repeat(100), "b".repeat(100), "c".repeat(100)])];
    if (ev3[0].length !== 3 || ev3[1].length !== 1 || ev3.flat().some((x) => x.length > KOORD.zeileMax)) f.push(`die Ereignisse: 3 × 300 → ${ev3[0].length} (Soll 3), 3 × 100 → ${ev3[1].length} (Soll 1)`); // prettier-ignore
    // DAS LEHEN: der neu gestellte Ruf (pid 2) hält, der frühere (pid 1) nicht mehr
    const lw = `selbsttest-${process.pid}@ohr`;
    ohrLehenNimm(lw, 1);
    const l1 = ohrLehenHaelt(lw, 1);
    ohrLehenNimm(lw, 2);
    const l2 = [mutante === "lehen-blind" ? true : ohrLehenHaelt(lw, 1), ohrLehenHaelt(lw, 2)];
    try {
        fs.unlinkSync(ohrLehenDatei(lw));
    } catch {}
    if (!l1 || l2[0] || !l2[1]) f.push(`das Lehen: der erste hält ${l1} (Soll true), nach dem zweiten hält der erste ${l2[0]} (Soll false), der zweite ${l2[1]} (Soll true)`); // prettier-ignore
    if (!/^`schritt --an platz6 /.test(koordGriff(hoert[0]) || "") || !/^`schirm --port 4851 /.test(koordGriff(hoert[6]) || "") || !/Platz-Kreis/.test(koordGriff(hoert[9]) || "") || koordGriff(wortNeu({ von: "andon", geraet: R, an: [K], text: "ROT WELT :4496 — tot: `tausch a.js --zurueck`" }, t)) !== null) f.push("der Griff der Zeile: Tor 1 → `schritt --an`, Welt → `schirm --port`, Platz → Platz-Kreis, ein Griff im Text bleibt"); // prettier-ignore
    if (wortFuer(F, { autor: "platz2", geraet: R, namen: [], dateien: [] }, t + 600).filter((x) => x.von === "strom").length !== 1) f.push("STROM mit Tausch erreicht den Tauschenden nicht");
    if (F.worte.size !== hoert.length + geboren.length + drei.length) f.push(`das Fenster: ${F.worte.size} Worte gefaltet (Soll ${hoert.length + geboren.length + drei.length}) — STROM ohne Täter belegt es`); // prettier-ignore
    // nach dem Lesen (Quittung je Wort, auch der Doppel) hört er nichts mehr
    const F2 = wortFalten([...hoert.map((x) => ({ w: x })), ...drei.map((x) => ({ w: x })), ...[...r.neu, ...r.doppel].map((x) => ({ g: x.id, wer: wer("koordinator", R), um: t + 601 }))], t + 700); // prettier-ignore
    const r2 = wortFuerDoppel(F2, ich, t + 700);
    if (r2.neu.length || r2.doppel.length) f.push(`nach dem Lesen hört er noch ${r2.neu.length} (Soll 0)`);
    // TAUB zählt nur Stöße: drei Post-Worte mit dem Feld `stoss`, nie gelesen, machen ihn nicht taub; ein ungelesenes Tor 1 schon
    const post = [w("platz9", R, [K], "platz9: Abschluss gesendet", 30, { stoss: false }), w("platz9", R, [K], "platz9: gelandet", 31, { stoss: false }), w("platz4", R, [K], "VERWORFEN platz4 x: verworfen: y weil 0", 32, { stoss: false })]; // prettier-ignore
    if (mutante !== "post-weckt" && (wortTaub(wortFalten(post.map((x) => ({ w: x })), t + 60e3), R, t + 60e3) || !wortTaub(wortFalten([...post, hoert[0]].map((x) => ({ w: x })), t + 60e3), R, t + 60e3))) f.push("taub: Post macht taub oder ein ungelesenes Tor 1 nicht"); // prettier-ignore
    // DER NERV: 11 Stöße in 10 min feuern, 10 schweigen; 11 Post-Worte schweigen; der Übertritt spricht EINMAL (ohne das jüngste: still)
    const B = mutante === "flut-blind" ? { ...KOORD, flutN: Infinity } : KOORD;
    const tore = (n, text = (i) => `ZWISCHENPRÄSENTATION platz${i + 1} → R (IPER) · Ort`) => wortFalten(Array.from({ length: n }, (_, i) => ({ w: wortNeu({ von: "andon", geraet: R, an: [K], text: text(i), stoss: true }, t + i * 1000) })), t + 20e3); // prettier-ignore
    const elf = tore(11);
    const juengst = [...elf.worte.values()].sort((a, b) => b.um - a.um)[0];
    const fl = [wortFlut(elf, R, t + 20e3, B), wortFlut(tore(10), R, t + 20e3, B), wortFlut(wortFalten(Array.from({ length: 11 }, (_, i) => ({ w: wortNeu({ von: `platz${i + 1}`, geraet: R, an: [K], text: `platz${i + 1}: gelandet`, stoss: false }, t + i * 1000) })), t + 20e3), R, t + 20e3, B), wortFlut(elf, R, t + 20e3, B, new Set([juengst.id]))]; // prettier-ignore
    if (!fl[0] || fl[0].n !== 11 || fl[0].klasse !== "tor1" || fl[0].von !== "andon" || fl[1] || fl[2] || fl[3]) f.push(`der Nerv FLUT: provoziert ${JSON.stringify(fl[0])} (Soll 11 × tor1 von andon), still ${JSON.stringify(fl.slice(1))} (Soll null · null · null)`); // prettier-ignore
    // DAS LEBEN: platz4 geboren t+100 — vom Strom an ihn sieht er nur das Wort danach, das Gesetz und den Fund an seiner Datei
    const P = "platz4";
    const leben = [w("strom", R, [P], "STROM :4496 welt · rest ms je Bild 0,1 → 27,87 · nach dem Tausch von platz4", 50), w("koordinator", R, [P], "A20 berichtigt", 60), w("andon", R, [P], "VERWAIST WELT :4496 — 2 fremde Blobs von platz4", 70), w("koordinator", R, ["alle"], "das Gesetz", 80, { gesetz: true }), w("platz6", R, [P], "x reißt", 90, { datei: "stamm/koerper-leib.js" }), w("platz6", R, [P], "y reißt", 91, { datei: "stamm/alt.js" }), w("strom", R, [P], "STROM :4496 welt · nach dem Tausch von platz4", 150)]; // prettier-ignore
    const FL = wortFalten(leben.map((x) => ({ w: x })), t + 200);
    const ichP = { autor: P, geraet: R, namen: [P], dateien: ["stamm/koerper-leib.js"], ...(mutante === "erbe-blind" ? {} : { lebenSeit: t + 100 }) }; // prettier-ignore
    const rl = wortFuerDoppel(FL, ichP, t + 200);
    const sieht = rl.neu.map((x) => x.text.slice(0, 11)).join(" · ");
    if (sieht !== "das Gesetz · x reißt · STROM :4496" || (rl.vorher || []).length !== 4) f.push(`das Leben: der frische platz4 sieht „${sieht}“ (Soll „das Gesetz · x reißt · STROM :4496“), still ${(rl.vorher || []).length} (Soll 4)`); // prettier-ignore
    // DAS WECKEN BÜNDELT: die Neubesetzung 20:15–20:23 (sechs Tore 1 in acht Minuten) und eine stehende Welt bei 5 min — höchstens drei
    // Wecken in 10 min (Band EEMUA 191: manageable 2–4), jedes liest alle offenen; die stehende Welt wartet höchstens die Gruppe
    const BW = mutante === "ohne-intervall" ? { ...KOORD, intervallMs: {} } : KOORD;
    const neubes = [0, 2.5, 4, 4.3, 4.5, 7.5].map((m, i) => ({ id: `n${i}`, von: "andon", an: [K], um: t + m * 60e3, text: `ZWISCHENPRÄSENTATION platz${i + 1} → R (IPER)` })); // prettier-ignore
    neubes.push({ id: "nw", von: "andon", an: [K], um: t + 5 * 60e3, text: "WELT :4496 — STIMME KREIST" });
    const letzt = {};
    const gel = new Set();
    const wecken = [];
    for (let u = t; u <= t + 15 * 60e3; u += 10e3) {
        const offen = neubes.filter((x) => x.um <= u && !gel.has(x.id));
        const wann = stossFaellig(offen, letzt, BW);
        if (wann == null || wann > u) continue;
        wecken.push((u - t) / 60e3);
        for (const x of offen) (gel.add(x.id), (letzt[koordKlasse(x).klasse] = u));
    }
    const weltWartet = wecken.find((m) => m >= 5) - 5;
    if (Math.max(...wecken.map((m) => wecken.filter((n) => n >= m && n - m < 10).length)) > 3 || gel.size !== neubes.length || !(weltWartet <= KOORD.gruppeMs / 60e3 + 1 / 6)) f.push(`das Wecken: sechs Tore 1 und eine Welt in 10 min wecken bei ${wecken.map((m) => m.toFixed(1)).join(" · ")} min (Soll ≤ 3 in 10 min), gelesen ${gel.size} von ${neubes.length}, die Welt wartet ${Number.isFinite(weltWartet) ? weltWartet.toFixed(2) : "nie gelesen"} min (Soll ≤ 0,67)`); // prettier-ignore
    // (platz5, A38) DER LESER IST DER RUFER: der Meister ruft `dort --geraet omen wort`, das Kind des Wächters an der OMEN liest die Stöße an
    // koordinator@OMEN (11.12. 11:01–11:28: 12) — es quittiert als koordinator@<Meister>, die OMEN bleibt ohne Sitzung, der Meister vertritt sie
    const kind = { WERKBANK_BAUM: `AnazhRealm-teile@${R}`, WERKBANK_GESAGT: "1" };
    const lg = mutante === "wirt-geraet" ? () => O : leserGeraet;
    const st12 = Array.from({ length: 12 }, (_, i) => wortNeu({ von: "andon", geraet: O, an: [`koordinator@${O}`], text: `ZWISCHENPRÄSENTATION platz${i} → R (IPER) · Ort „x“`, stoss: true }, t + i * 60e3)); // prettier-ignore
    const qu = wer("koordinator", lg(kind, O));
    const FQ = wortFalten([...st12.map((x) => ({ w: x })), ...st12.map((x) => ({ g: x.id, wer: qu, um: t + 13 * 60e3 }))], t + 14 * 60e3);
    const geist = leserGeist(qu, kind, O);
    const provoziert = leserGeist(wer("koordinator", O), kind, O);
    const still = leserGeist(wer("koordinator", O), {}, O);
    if (!wortVertritt(FQ, t + 14 * 60e3).has(O.toLowerCase()) || geist || !provoziert || still) f.push(`der Leser: 12 Stöße an koordinator@${O}, gelesen vom Kind des Wächters für ${R} — quittiert als ${qu} (Soll koordinator@${R}), der Meister vertritt ${O} ${wortVertritt(FQ,t + 14 * 60e3).has(O.toLowerCase()) ? "ja" : "NEIN"}, der Nerv leser-geist ${geist ? "feuert am Gesunden" : provoziert ? (still ? "feuert am Leser ohne Rufer" : "still") : "schweigt am Geist"}`); // prettier-ignore
    return f;
}
// DIE NACHT 9.12. (rein; Worte 01:46–02:06, Köpfe f84fb3a6 · 63af7dd5 · fb420f61 · e46069d4 · 8c802ef7 · a02b8fd3): scheibe1 will
// scripts/werkbank.cjs landen — namenLeser (Zeilen 12177–12186) und tuer10s drei Zeilen an tuerUebergeben (15412–15415, gepickt), erste
// Änderung 01:48, der Wächter nannte nach dem Rebase 02:03. Es „hielten“: spur2 (lebt, STUDIO_RUHE 17020–17027, seit 01:44), reise1 (lebt,
// bildVon 5093–5096, seit 02:01), tuer9 (gelandet f84fb3a6, Platz zu, fremdVerwaist 20238–20304) und tuer10 (gelandet 63af7dd5, Platz zu,
// dieselben drei Zeilen 15412–15415 ungelandet, seit 01:35) → scheibe1 landet SOFORT, tuer10 fällt beim Namen, tuer9 (kein Zeilen-
// Kontakt) bleibt ungenannt. Die Mutanten: „tote-halten“ (der Platz zählt nicht), „je-datei“ (jede Zeile berührt jede), „rebase-uhr“ (die
// erste Änderung ist der Augenblick nach dem Rebase; dazu der Letzte, der verhungert: reise1 berührt scheibe1s Zeilen ab 01:50)
const HALTER_MUTANTEN = Object.freeze(["tote-halten", "je-datei", "rebase-uhr", "datei-ordnung", "buch-haelt", "tafel-ganz", "kappung-still", "gleicher-inhalt", "streu-blind"]);
function halterSelbsttest(mutante = null) {
    const f = [];
    // die Streu 15.12. 09:04:12: die Bindungs-Zeile mit aktRestMs aus platz8s Baum, das BOM der ersten Zeile fiel
    const neu = "    stoffBruchSeite, stoffBruchUrteil, aktRestMs, blobHaltUrteil, stromSeite,";
    const mein = `﻿"use strict";\nconst a = 1;\n${neu}\n}`;
    const streu = `diff --git a/x b/x\n--- a/x\n+++ b/x\n@@ -1 +1 @@\n-﻿"use strict";\n+"use strict";\n@@ -7 +7 @@\n-    stoffBruchSeite, stoffBruchUrteil, stromSeite,\n+${neu}\n`; // prettier-ignore
    const streuM = mutante === "streu-blind" ? "streu-blind" : null;
    if (!streuDesRufers(streu, mein, 20, streuM)) f.push("die Streu 15.12. 09:04: der Heim-Baum trägt nur Zeilen des Rufers und hielte doch das Buch");
    if (streuDesRufers(streu.replace(`+${neu}`, "+    eigenesWerkDesHeims(), stromSeite,"), mein, 20, streuM)) f.push("eine eigene Zeile des Heims fiele als Streu zurück");
    if (streuDesRufers("@@ -3 +3 @@\n+}\n+\n", mein, 20, streuM)) f.push("lauter Klammern fielen als Streu zurück");
    if (!streuNerv("", "x", () => true) || !streuNerv("p", "x", () => false) || streuNerv("p", "x", () => true)) f.push("der Nerv streu-ohne-patch feuert nicht am leeren oder fehlenden Patch, oder am liegenden");
    // (platz8, A134) der Gast-Baum des Rufers hält den Rufer nie, ein fremder Gast-Baum und ein Nachbar mit gleichem Namensende halten
    if (!selbeHalter("C:\\Users\\m\\AnazhRealm-pm-platz8", "C:/Users/m/gast-AnazhRealm-pm-platz8") || !selbeHalter("C:/Users/m/gast-A/", "c:/users/m/a")) f.push("der Gast-Baum des Rufers hielt den Rufer (selbeHalter)"); // prettier-ignore
    if (selbeHalter("C:/Users/m/gast-AnazhRealm-platz2", "C:/Users/m/AnazhRealm-pm-platz8") || selbeHalter("C:/Users/m/x-gast-B", "C:/Users/m/B") || selbeHalter("D:/gast-B", "C:/Users/m/B")) f.push("ein fremder Baum galt als derselbe Halter (selbeHalter)"); // prettier-ignore
    const N = (hm) => Date.parse(`2026-12-09T${hm}:00`);
    const WB = "scripts/werkbank.cjs";
    const J = N("02:04");
    const ganz = (hs) => (mutante === "je-datei" ? hs.map((h) => [1, Infinity, h[2]]) : hs);
    const erst = mutante === "rebase-uhr" ? N("02:03") : N("01:48");
    const ich = { dateien: { [WB]: { hunks: ganz([[12177, 12186, erst], [15412, 15415, erst]]), seit: erst } } };
    const A = (baum, wer, lebt, hunks) => ({ baum, wer, geraet: "MiguellD", lebt: mutante === "tote-halten" ? true : lebt, dateien: { [WB]: { hunks: ganz(hunks), seit: hunks[0][2] } } }); // prettier-ignore
    const nacht = [A("AnazhRealm-blitz", "spur2", true, [[17020, 17027, N("01:44")]]), A("AnazhRealm-buendel", "reise1", true, [[5093, 5096, N("02:01")]]), A("AnazhRealm-teile", "tuer9", false, [[20238, 20304, N("00:57")]]), A("AnazhRealm-falte", "tuer10", false, [[15412, 15415, N("01:35")]])]; // prettier-ignore
    const G = halterGesetz(ich, nacht, J);
    if (G.halter.length || G.gefallen.map((g) => `${g.wer}:${g.dateien}`).join() !== `tuer10:${WB}`) f.push(`die Nacht 9.12.: scheibe1 wartet hinter ${JSON.stringify(G.halter.map((h) => h.wer))} (Soll keiner), gefallen ${JSON.stringify(G.gefallen.map((g) => g.wer))} (Soll tuer10)`); // prettier-ignore
    // der Letzte verhungert nicht: reise1 berührt ab 01:50 scheibe1s Zeile 12187 — scheibe1 (01:48) landet, reise1 wartet auf ihn
    const spaet = [A("AnazhRealm-buendel", "reise1", true, [[12187, 12187, N("01:50")]])];
    const S = halterGesetz(ich, spaet, J);
    const R = halterGesetz(spaet[0], [{ ...A("AnazhRealm-gw", "scheibe1", true, [[12177, 12186, erst]]), dateien: ich.dateien }], J);
    if (S.halter.length || R.halter.map((h) => h.wer).join() !== "scheibe1") f.push(`der Letzte verhungert: scheibe1 wartet hinter ${JSON.stringify(S.halter.map((h) => h.wer))}, reise1 hinter ${JSON.stringify(R.halter.map((h) => h.wer))} (Soll keiner · scheibe1)`); // prettier-ignore
    // (platz8 15.12., A134) das Heim hält dieselben Zeilen byte-gleich (Blob b1) → kein Halter; ein anderer Blob an derselben Zeile hält
    const mitBlob = (x, b) => ({ ...x, dateien: { [WB]: { ...x.dateien[WB], blob: b } } });
    const heim = mitBlob(A("AnazhRealm-profiband", "main", true, [[12177, 12186, N("01:40")]]), "b1");
    const gleichB = halterGesetz(mitBlob(ich, "b1"), [heim], J, mutante).halter.length;
    const andersB = halterGesetz(mitBlob(ich, "b2"), [heim], J, mutante).halter.length;
    if (gleichB || !andersB) f.push(`derselbe Inhalt: byte-gleich hält ${gleichB} (Soll 0), anderer Inhalt hält ${andersB} (Soll 1)`);
    // DER FALL 10.12. (platz6, A21; Wort 437c013e16): platz7 öffnete gelaende-core 20:00 und REIHE.csv 20:30, platz8 REIHE.csv 20:10 und
    // gelaende-core 20:40, die Zeilen berühren sich in beiden — genau EINER geht durch (platz7, der frühere Baum), platz8 wartet auf ihn;
    // die Mutante „datei-ordnung“ (der Rang je Datei: der Baum trägt nur die Tat-Datei, der Stand vor A21) sperrt beide gegenseitig
    const Z = (hm) => Date.parse(`2026-12-10T${hm}:00`);
    const GK = "src/gelaende-core.js";
    const RE = "referenz/REIHE.csv";
    const baum = (wer, gk, re, tat) => ({ wer, baum: `AnazhRealm-${wer}`, geraet: "MiguellD", lebt: true, dateien: Object.fromEntries([[GK, { hunks: [[100, 120, Z(gk)]], seit: Z(gk) }], [RE, { hunks: [[7, 9, Z(re)]], seit: Z(re) }]].filter(([d]) => mutante !== "datei-ordnung" || !tat || d === tat)) }); // prettier-ignore
    const tatVon = (B, d) => ({ ...B, start: mutante === "datei-ordnung" ? undefined : baumStart(B), dateien: { [d]: B.dateien[d] } });
    const p7 = baum("platz7", "20:00", "20:30");
    const p8 = baum("platz8", "20:40", "20:10");
    const sperrt = (B, A, d) => halterGesetz(tatVon(B, d), [mutante === "datei-ordnung" ? baum(A.wer, ...(A.wer === "platz7" ? ["20:00", "20:30"] : ["20:40", "20:10"]), d) : A], Z("21:00")).halter.length > 0; // prettier-ignore
    const s7 = sperrt(p7, p8, RE) || sperrt(p7, p8, GK);
    const s8 = sperrt(p8, p7, GK) && sperrt(p8, p7, RE);
    if (s7 || !s8) f.push(`der Fall 10.12.: platz7 ${s7 ? "wartet" : "geht"}, platz8 ${s8 ? "wartet" : "geht"} (Soll platz7 geht, platz8 wartet — sonst sperren sich beide oder keiner)`); // prettier-ignore
    // der Nerv der Ordnung: provoziert (ein Halter nach dem Rufer) laut, an der echten Ordnung still
    const kreis = halterKreisNerv([{ d: GK, wer: "platz8", seit: Z("20:10"), meinSeit: Z("20:00"), ichWer: "platz7" }]);
    if (!/^NERV halter-kreis: platz8/.test(kreis || "") || halterKreisNerv([{ d: GK, wer: "platz7", seit: Z("20:00"), meinSeit: Z("20:10"), ichWer: "platz8" }]) !== null) f.push("der Nerv halter-kreis feuert nicht oder ohne Bruch"); // prettier-ignore
    // die reinen Glieder: anstoßen ist ein Konflikt, eine trennende Zeile nicht; die Abbildung verschiebt und weitet
    if (!hunksStossen([5, 5], [6, 6]) || hunksStossen([5, 5], [7, 7]) || !hunksStossen([5.5, 5.5], [5.5, 5.5]) || hunksStossen([5.5, 5.5], [7, 7])) f.push("hunksStossen: anstoßen (Abstand 0) ist ein Konflikt, eine trennende Zeile nicht"); // prettier-ignore
    const ab = [[0, 0, 1, 3], [20, 2, 23, 1]];
    if (bereichAbbilden([10, 12], ab).join() !== "13,15" || bereichAbbilden([21, 21], ab).join() !== "23,23" || bereichAbbilden([30, 30], ab).join() !== "32,32") f.push(`bereichAbbilden: ${[bereichAbbilden([10, 12], ab), bereichAbbilden([21, 21], ab), bereichAbbilden([30, 30], ab)].join(" · ")}`); // prettier-ignore
    // DER FALL 11.12. (werkzeug2, A57; Fund d42fe824be): platz1 im Gast-Baum der OMEN (Basis 283efa3e78, Hunks 6442 · 7098 · 7270 · 14017
    // in gelaende-core.js) tauscht, platz5@MiguellD (Basis 1a0c7d572e, Hunks 2522 · 2541 · 14138, früher) hält dasselbe Buch — zwischen
    // den Basen fügte die Linie 30 Zeilen nach 100 ein. Kein Hunk berührt → 0 Halter; ein Hunk an 13980–13988 (abgebildet 14010–14018) → hält,
    // die Absage nennt beide Zeilen und beide Basen; im Ende-Blatt → 0 Halter; die Basis unbekannt → die Datei hält ganz. Die Mutante
    // „buch-haelt“: der Stand trägt keine Hunks (der Raum vor A57) — dann hält das Buch, und der Fall 11.12. verweigert wieder
    const E = (hm) => Date.parse(`2026-12-11T${hm}:00`);
    const B1 = `1a0c7d572e${"0".repeat(30)}`;
    const B2 = `283efa3e78${"0".repeat(30)}`;
    const linie = `diff --git a/${GK} b/${GK}\n--- a/${GK}\n+++ b/${GK}\n@@ -100,0 +101,30 @@\n`;
    const elf = (extra, ende, gitAus = linie) => {
        const a = { name: "platz5", baum: "AnazhRealm-platz5", buecher: ["werkbank"], seit: { werkbank: E("18:00") }, basis: B1, dateien: { [GK]: [[2522, 2525], [2541, 2541], [14138, 14140], ...extra] } }; // prettier-ignore
        if (mutante === "buch-haelt") delete a.dateien;
        const blatt = { fremd: { MiguellD: { gehoert: E("19:30"), arbeiter: [a], beendet: ende ? [{ name: "platz5" }] : [] } } };
        const ich = { basis: B2, wer: "platz1", git: () => gitAus, dateien: { [GK]: { hunks: [[6442, 6450, E("19:00")], [7098, 7098, E("19:00")], [7270, 7275, E("19:00")], [14017, 14020, E("19:00")]], seit: E("19:00") } } }; // prettier-ignore
        return halterVon(blatt, "C:/gast", [{ d: GK, buch: "werkbank" }], E("19:31"), 120e3, () => ({ ich, andere: [] }));
    };
    const frei = elf([], false);
    const haelt = elf([[13980, 13988]], false);
    const ende = elf([[13980, 13988]], true);
    const blind = elf([], false, null);
    const zA = halterZeile("tausch", haelt);
    if (frei.length || haelt.length !== 1 || ende.length || ende.gefallen.length !== 1 || blind.length !== 1) f.push(`der Fall 11.12.: ohne Berührung ${frei.length} Halter (Soll 0), mit Berührung ${haelt.length} (Soll 1), im Ende-Blatt ${ende.length} (Soll 0, gefallen 1), unbekannte Basis ${blind.length} (Soll 1)`); // prettier-ignore
    else if (!/seine 14010–14018 \(Basis 1a0c7d572e\) an deinen 14017–14020 \(Basis 283efa3e78\)/.test(zA)) f.push(`der Fall 11.12.: die Absage nennt Zeilen und Basen nicht: ${zA}`); // prettier-ignore
    // DIE NACHT 12.12. (platz1, A64): werkzeug1 (B19, 02:35) und platz1 (A52, 05:58) fügen je eine Zeile in referenz/REIHE.csv nach 57 ein —
    // als Spanne stoßen beide (Abstand 0), als Schlüssel nicht: 0 Halter, der Treiber merge=register vereint beide. Derselbe Schlüssel in zwei
    // Bäumen hält (1), die Absage nennt Halter und Schlüssel; der Kopf ist kein Satz (die Spanne gilt). Mutante „tafel-ganz“: ohne Schlüssel
    const zeile = (p, wer, s) => `diff --git a/${RE} b/${RE}\n--- a/${RE}\n+++ b/${RE}\n@@ -57,0 +58 @@\n+5${p};${p};offen;;;Probe ${p};das Soll;${wer};${s};\n`; // prettier-ignore
    const T = (diff, um) => ({ hunks: hunksDerBasis(diff)[RE].map((h) => (h.schl && mutante !== "tafel-ganz" ? [h.b[0], h.b[1], um, h.schl] : [h.b[0], h.b[1], um])), seit: um }); // prettier-ignore
    const wz = { baum: "AnazhRealm-acker", wer: "werkzeug1", geraet: "MiguellD", lebt: true, dateien: { [RE]: T(zeile(86, "werkzeug1", "2026-12-12 02:35"), N("02:35")) } }; // prettier-ignore
    const mich = (p, wer, s) => ({ wer: "platz1", dateien: { [RE]: T(zeile(p, wer, s), N("05:58")) } });
    const nacht12 = halterGesetz(mich(87, "platz1", "2026-12-12 05:58"), [wz], N("06:00")).halter;
    const gleich = halterGesetz(mich(86, "werkzeug1", "2026-12-12 02:35"), [wz], N("06:00")).halter;
    const zT = halterZeile("lande", gleich.map((h) => ({ ...h, buch: "werkbank" })));
    if (nacht12.length || gleich.length !== 1) f.push(`die Nacht 12.12.: zwei Schlüssel an derselben Stelle ${nacht12.length} Halter (Soll 0), derselbe Schlüssel ${gleich.length} (Soll 1)`); // prettier-ignore
    else if (!/REIHE\.csv hält werkzeug1@MiguellD .*seine Schlüssel 86 · werkzeug1 · 2026-12-12 02:35/.test(zT)) f.push(`die Nacht 12.12.: die Absage nennt Halter und Schlüssel nicht: ${zT}`); // prettier-ignore
    if (TAFEL.schluesselDerZeilen(TAFEL.tabelleVon(RE), `+${TAFEL.REIHE_KOPF.join(";")}\n`) !== null) f.push("der Kopf der Tafel trägt einen Schlüssel (Soll: die Spanne gilt)"); // prettier-ignore
    const tn = halterTafelNerv([{ d: RE, wer: "werkzeug1", seine: [[57.5, 57.5, 0, ["a"]]], meine: [[57.5, 57.5, 0, ["b"]]] }]);
    if (!/^NERV halter-tafel: werkzeug1/.test(tn || "") || halterTafelNerv(gleich) !== null) f.push("der Nerv halter-tafel feuert nicht oder ohne Bruch");
    // DER MORGEN 13.12. (platz2, A57): ein Baum trägt 190 Bilder offen VOR sechs gezählten Dateien (Stelle 190–195, wie platz1 und platz2
    // an diesem Gerät) — die Kappe 40 nach der Ordnung der Map nahm die gezählten aus dem Stand, der fremde Halter fiel still offen. Soll: die
    // gezählten stehen im Stand, die Berührung hält (1), der Nerv schweigt; ein alter Stand mit 40 Dateien ohne die Datei der Tat hält NACH
    // DEM BUCH beim Namen (1), ein voller Stand ohne sie nicht (0), im Ende-Blatt nicht (0). Mutante „kappung-still“: die Ordnung der Map
    const RF = "scripts/lib/referenz.cjs";
    const gez = new Set([RF, "scripts/lib/schritt.cjs", "referenz/REIHE.csv", "scripts/lib/brief.cjs", "scripts/lib/mappe.cjs", GK]);
    const offen13 = [...Array.from({ length: 190 }, (_, i) => `platz2-b${i}.png`), ...gez];
    const K13 = halterKappe(offen13, gez, HALTER.dateienMax, mutante);
    const D13 = Object.fromEntries(K13.offenDa.map((d) => [d, gez.has(d) ? [[10, 12]] : [[0, 1e9]]]));
    const morgen = (dateien, voll, ende) => {
        const a = { name: "platz1", baum: "AnazhRealm-platz1", buecher: ["referenz"], seit: { referenz: E("18:00") }, basis: B1, dateien, ...(voll === undefined ? {} : { voll }) }; // prettier-ignore
        const blatt = { fremd: { MiguellD: { gehoert: E("19:30"), arbeiter: [a], beendet: ende ? [{ name: "platz1" }] : [] } } };
        const ich = { basis: B1, wer: "platz2", git: () => "", dateien: { [RF]: { hunks: [[11, 11, E("19:00")]], seit: E("19:00") } } };
        return halterVon(blatt, "C:/platz2", [{ d: RF, buch: "referenz" }], E("19:31"), 120e3, () => ({ ich, andere: [] }));
    };
    const alt40 = Object.fromEntries(offen13.slice(0, 40).map((d) => [d, [[0, 1e9]]]));
    const [mBer, mAlt, mVoll, mEnde] = [morgen(D13, K13.voll), morgen(alt40), morgen(alt40, true), morgen(alt40, undefined, true)];
    const nK = halterKappungNerv(offen13, gez, D13, K13.voll);
    if (mBer.length !== 1 || mBer[0].nachBuch || nK) f.push(`der Morgen 13.12.: gezählte hinter 190 Bildern — Berührung ${mBer.length} Halter (Soll 1, an den Zeilen), ${nK || "Nerv still"}`); // prettier-ignore
    else if (mAlt.length !== 1 || !/GEKAPPT/.test(halterZeile("tausch", mAlt)) || mVoll.length || mEnde.length) f.push(`der Morgen 13.12.: gekappter alter Stand ${mAlt.length} Halter (Soll 1, nach dem Buch beim Namen), voller ${mVoll.length} (Soll 0), im Ende-Blatt ${mEnde.length} (Soll 0)`); // prettier-ignore
    const nP = halterKappungNerv(offen13, gez, alt40, true);
    if (!/^NERV halter-kappung: 6 /.test(nP || "")) f.push(`der Nerv halter-kappung feuert am voll sagenden Stand ohne die gezählten nicht: ${nP}`);
    return f;
}
// DAS SCHLOSS AN ECHTEN BÄUMEN (git, ein Wegwerf-Klon mit fünf Bäumen): scheibe1 ändert Zeile 10 (eine Tat sieht es um T1), reise1 Zeile 11
// (T2), die Linie schiebt drei Zeilen oben ein, scheibe1 stasht, setzt um und poppt (der Wächter nennt T3) — spur2 ändert hinter der Linie
// Zeile 30, tuer10 (Platz zu) Zeile 10, licht6 steht nur hinter der Linie (luft1, FUND 99987fa485). Soll: scheibe1 frei, tuer10 fällt mit
// Patch und Wort, reise1 wartet auf scheibe1; ohne das Buch der ersten Änderung (Mutante) wartete scheibe1 hinter reise1
function halterGitSelbsttest() {
    const f = [];
    const cp = require("child_process");
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "schloss-"));
    const git = (cwd, ...a) => cp.execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", "-c", "core.autocrlf=false", "-C", cwd, ...a], { encoding: "utf8", windowsHide: true, stdio: ["ignore", "pipe", "pipe"] }); // prettier-ignore
    const zeilen = (n, an = {}) => Array.from({ length: n }, (_, i) => an[i + 1] ?? `z${i + 1}`).join("\n") + "\n";
    try {
        const O = path.join(tmp, "o.git");
        const K = path.join(tmp, "k");
        git(tmp, "init", "-q", "--bare", O);
        git(tmp, "clone", "-q", O, K);
        git(K, "config", "core.autocrlf", "false");
        git(K, "checkout", "-q", "-b", "welt");
        fs.writeFileSync(path.join(K, "f.txt"), zeilen(60));
        git(K, "add", ".");
        git(K, "commit", "-q", "-m", "c0");
        git(K, "push", "-q", "origin", "welt");
        git(K, "fetch", "-q", "origin");
        const B = {};
        for (const n of ["gw", "buendel", "blitz", "falte", "kopf"]) (B[n] = path.join(tmp, n)), git(K, "worktree", "add", "-q", "--detach", B[n], "origin/welt"); // prettier-ignore
        const W = require("./welt-boot.cjs");
        const heim = (p, macher, zu) => {
            const gd = W.gitVerzeichnis(p);
            fs.writeFileSync(path.join(gd, "werkbank-heim.json"), JSON.stringify({ geraet: "OMEN", port: 4851, macher }));
            if (zu) fs.writeFileSync(path.join(gd, "werkbank-heim-ende.json"), JSON.stringify({ geraet: "OMEN", port: 4851, macher, ende: { um: 1, grund: "lande" } })); // prettier-ignore
        };
        heim(B.gw, "scheibe1");
        // reise1 ohne Heim-Datei (der Fall buchung1 9.12. 02:34): er lebt — ohne Beleg fällt niemand
        heim(B.blitz, "spur2");
        heim(B.falte, "tuer10", true);
        heim(B.kopf, "licht6");
        const T1 = Date.parse("2026-12-09T01:48:00");
        const T2 = T1 + 120e3;
        const T3 = Date.parse("2026-12-09T02:03:00");
        fs.writeFileSync(path.join(B.gw, "f.txt"), zeilen(60, { 10: "scheibe1" }));
        baumTatsachen(B.gw, ["f.txt"], { "f.txt": T1 }, T1); // eine Tat um T1 sieht scheibe1s Zeile (das Buch der ersten Änderung)
        fs.writeFileSync(path.join(B.buendel, "f.txt"), zeilen(60, { 11: "reise1" }));
        fs.writeFileSync(path.join(B.blitz, "f.txt"), zeilen(60, { 30: "spur2" }));
        fs.writeFileSync(path.join(B.falte, "f.txt"), zeilen(60, { 10: "tuer10" }));
        // die Linie schiebt drei Zeilen oben ein und ändert Zeile 50 — scheibe1 stasht, setzt um, poppt
        fs.writeFileSync(path.join(K, "f.txt"), "neu1\nneu2\nneu3\n" + zeilen(60, { 50: "linie" }));
        git(K, "commit", "-q", "-am", "c1");
        git(K, "push", "-q", "origin", "welt");
        git(K, "fetch", "-q", "origin");
        git(B.gw, "stash", "-q");
        git(B.gw, "checkout", "-q", "--detach", "origin/welt");
        git(B.gw, "stash", "pop", "-q");
        const blatt = { geraet: "MiguellD", baeume: { [B.gw]: { name: "scheibe1", offen: [{ d: "f.txt", seit: T3 }] }, [B.buendel]: { name: "reise1", offen: [{ d: "f.txt", seit: T2 }] }, [B.blitz]: { name: "spur2", offen: [{ d: "f.txt", seit: T1 - 240e3 }] }, [B.falte]: { name: "tuer10", offen: [{ d: "f.txt", seit: T1 - 780e3 }] }, [B.kopf]: { name: "licht6", offen: [{ d: "f.txt", seit: T1 - 3600e3 }] } } }; // prettier-ignore
        const log = path.join(tmp, "worte.log");
        const J = T3 + 60e3;
        let gefasst = null;
        const fassen = (...a) => (gefasst = halterTatsachen(...a));
        const h = halterVon(blatt, B.gw, [{ d: "f.txt", buch: "f.txt" }], J, 120e3, fassen, log);
        const gef = h.gefallen || [];
        const patch = gef[0] && gef[0].patch;
        if (h.length || gef.map((g) => g.wer).join() !== "tuer10" || !patch || !/^\+tuer10$/m.test(fs.readFileSync(patch, "utf8")) || !fs.readFileSync(log, "utf8").includes("HALB GEFALLEN — tuer10 (Baum falte")) f.push(`an echten Bäumen: scheibe1 wartet hinter ${JSON.stringify(h.map((x) => x.wer))} (Soll keiner) · gefallen ${JSON.stringify(gef.map((g) => [g.wer, g.patch && path.basename(g.patch)]))} (Soll tuer10 mit Patch und Wort)`); // prettier-ignore
        const E = gefasst && gefasst.andere.find((a) => a.wer === "reise1");
        const L = gefasst && gefasst.andere.find((a) => a.wer === "licht6");
        if (!E || E.dateien["f.txt"].hunks.map((x) => x.slice(0, 2).join("-")).join() !== "14-14" || gefasst.ich.dateien["f.txt"].hunks.map((x) => `${x[0]}-${x[1]}@${x[2] === T1 ? "T1" : x[2]}`).join() !== "13-13@T1") f.push(`die Tatsachen: reise1 ${JSON.stringify(E && E.dateien["f.txt"])} (Soll 14-14, abgebildet von c0 auf c1) · scheibe1 ${JSON.stringify(gefasst && gefasst.ich.dateien["f.txt"])} (Soll 13-13 seit T1 trotz Stash, Rebase und Pop)`); // prettier-ignore
        if (!L || (L.dateien["f.txt"] && L.dateien["f.txt"].hunks.length)) f.push(`luft1: licht6 steht nur hinter der Linie und trägt doch Zeilen ${JSON.stringify(L && L.dateien)}`); // prettier-ignore
        const R = E ? halterGesetz({ dateien: E.dateien }, [{ baum: "gw", wer: "scheibe1", geraet: "MiguellD", lebt: true, dateien: gefasst.ich.dateien }], J) : { halter: [] }; // prettier-ignore
        if (R.halter.map((x) => x.wer).join() !== "scheibe1") f.push(`reise1 (T2) wartet nicht auf scheibe1 (T1): ${JSON.stringify(R.halter)}`);
        // DIE FRIST (A159): reise1 ohne Ende-Marke lebt heute und ist nach 8 Tagen ohne Tat tot — der Index, den ein Leser auffrischt, erneuert nichts
        const nun = Date.now();
        fs.utimesSync(path.join(W.gitVerzeichnis(B.buendel), "index"), new Date(nun + 8 * 864e5), new Date(nun + 8 * 864e5));
        if (!platzLebt(B.buendel, ["f.txt"], nun) || platzLebt(B.buendel, ["f.txt"], nun + 8 * 864e5)) f.push(`die Frist: reise1 lebt heute ${platzLebt(B.buendel, ["f.txt"], nun)} (Soll ja), nach 8 Tagen ohne Tat ${platzLebt(B.buendel, ["f.txt"], nun + 8 * 864e5)} (Soll nein)`); // prettier-ignore
        // Mutante „rebase-uhr“ an echten Bäumen: ohne das Buch der ersten Änderung nennt scheibe1 den Augenblick nach dem Pop — er stünde hinter reise1
        fs.rmSync(path.join(W.gitVerzeichnis(B.gw), ERST_DATEI), { force: true });
        const M = baumTatsachen(B.gw, ["f.txt"], { "f.txt": T3 }, J);
        if (!E || !halterGesetz({ dateien: M.dateien }, gefasst.andere, J).halter.some((x) => x.wer === "reise1")) f.push("Mutante „rebase-uhr“ an echten Bäumen blieb grün — das Buch der ersten Änderung trägt nichts");
        // (platz3, A103) licht6 steht auf c0 und trägt c1 byte-gleich (die Landung ist auf der Linie, sein Baum setzte nie um): er hält nichts
        fs.writeFileSync(path.join(B.kopf, "f.txt"), fs.readFileSync(path.join(K, "f.txt")));
        const G = (m) => ((baumTatsachen(B.kopf, ["f.txt"], {}, J, m) || {}).dateien || {})["f.txt"];
        if (G()) f.push(`licht6 trägt die Linie byte-gleich und hält doch ${JSON.stringify(G().hunks)}`);
        if (!G("linie-blind")) f.push("Mutante „linie-blind“ an echten Bäumen blieb grün — der Selbsttest sieht die gelandete Datei nicht");
        // DIE STREU AM ECHTEN HEIM (15.12. 09:04): licht6 schreibt seine Zeile auch ins Heim K (das BOM fällt) — sie fällt zurück, der Patch liegt;
        // eine eigene Zeile des Heims bleibt stehen
        const roh = '﻿"use strict";\nconst a = 1;\nconst b = 2;\n';
        const zl = "const c = streuZeileAusDemBaumVonLicht6();";
        fs.writeFileSync(path.join(K, "s.txt"), roh);
        git(K, "add", "s.txt");
        git(K, "commit", "-q", "-m", "s");
        if (path.resolve(heimVon(B.kopf) || "") !== path.resolve(K)) f.push(`das Heim des Arbeitsbaums kopf ist ${heimVon(B.kopf)} (Soll ${K})`);
        fs.writeFileSync(path.join(B.kopf, "s.txt"), roh + zl + "\n");
        fs.writeFileSync(path.join(K, "s.txt"), roh.slice(1) + zl + "\n");
        const wl = path.join(tmp, "wort.log");
        const z1 = streuZurueck(K, B.kopf, ["s.txt"], "licht6", T3, wl);
        const patchDa = fs.readdirSync(path.join(K, "artifacts"), { recursive: true }).some((n) => /streu-licht6-[0-9a-f]{10}\.patch$/.test(String(n)));
        if (z1.join() !== "s.txt" || fs.readFileSync(path.join(K, "s.txt"), "utf8") !== roh || !patchDa) f.push(`die Streu im Heim: zurück ${JSON.stringify(z1)} (Soll s.txt), Heim auf HEAD ${fs.readFileSync(path.join(K, "s.txt"), "utf8") === roh}, Patch ${patchDa}`); // prettier-ignore
        fs.writeFileSync(path.join(K, "s.txt"), roh + "const d = eigeneArbeitDesHeimsBleibtStehen();\n");
        const z2 = streuZurueck(K, B.kopf, ["s.txt"], "licht6", T3, wl);
        if (z2.length || !fs.readFileSync(path.join(K, "s.txt"), "utf8").includes("eigeneArbeitDesHeims")) f.push("eine eigene Zeile des Heims fiel als Streu zurück");
    } catch (e) {
        f.push(`das Schloss an echten Bäumen warf: ${String(e.message).slice(0, 300)}`);
    } finally {
        fs.rmSync(tmp, { recursive: true, force: true });
    }
    return f;
}
// (brief1) DER BRIEF REIST: baum1 gebrieft an der Radeon (Heim OMEN, Zeile 5) — nach EINEM Austausch trägt das Brief-Buch der OMEN ihn mit Ort
// und Heim, ohne dass ein Schritt ging; ein älterer Brief überschreibt nie den jüngeren, die gesiebte Reise nie den vollen Eintrag des
// bauenden Geräts; ein Brief älter als BRIEF_REISE.lebenMs reist nicht; `mutante` „ohne-brief“: der Stand trägt keine Briefe (der Stand bis hier)
function briefReiseSelbsttest(mutante = null) {
    const f = [];
    const t = 1.8e12;
    const ort = "stamm/vegetation-baum.js — Tauschen geht an der OMEN über den Raum";
    const lang = "x".repeat(2000);
    const b1 = { macher: "baum1", um: t, studio: "phyto", heim: { geraet: "OMEN", port: 4851 }, fuenf: { ort, werktisch: `Abnahme an EINEM Ort der Welt: OMEN :4851 ${lang}` }, ort }; // prettier-ignore
    const R = wortFalten([{ b: b1 }, { w: wortNeu({ von: "koordinator", geraet: "RADEON", an: ["baum1"], text: "los" }, t) }], t + 10);
    const G = wortFalten([], t + 10);
    const S = wortStand(R);
    if (mutante === "ohne-brief") delete S.briefe;
    const zuG = wortMischen(G, S);
    const d = fs.mkdtempSync(path.join(os.tmpdir(), "brief-reise-"));
    try {
        const log = path.join(d, "worte.log");
        const buch = path.join(d, "briefe.json");
        fs.writeFileSync(buch, JSON.stringify({ alt7: { um: t - 1, studio: null } }));
        wortAnhaengen(zuG, log, buch);
        const B = JSON.parse(fs.readFileSync(buch, "utf8"));
        const e = B.baum1;
        if (!e || e.ort !== ort || !e.heim || e.heim.geraet !== "OMEN" || !B.alt7) f.push(`Brief-Reise: das Buch der OMEN trägt baum1 nach einem Austausch nicht mit Ort und Heim (${JSON.stringify(e || null).slice(0, 120)})`); // prettier-ignore
        else if (e.fuenf.werktisch.length > BRIEF_REISE.fachZ) f.push(`Brief-Reise: ein Fach reist mit ${e.fuenf.werktisch.length} Zeichen (Deckel ${BRIEF_REISE.fachZ})`);
        // der ältere überschreibt nie, der gleich alte (die gesiebte Reise des vollen Eintrags) nie
        wortAnhaengen([{ b: { ...b1, um: t - 60e3, ort: "alt" } }], log, buch);
        fs.writeFileSync(buch, JSON.stringify({ baum1: { ...b1, macher: undefined, fuenf: { ...b1.fuenf } } }));
        wortAnhaengen([{ b: b1 }], log, buch);
        const voll = JSON.parse(fs.readFileSync(buch, "utf8")).baum1;
        if (voll.ort !== ort || voll.fuenf.werktisch.length < 2000) f.push("Brief-Reise: die gesiebte Reise überschrieb den vollen Eintrag des bauenden Geräts");
        if (wortMischen(wortFalten([...zuG], t + 10), wortStand(R)).length) f.push("Brief-Reise: ein zweiter Austausch trägt den Brief noch einmal");
        if (wortStand(wortFalten([{ b: b1 }], t + BRIEF_REISE.lebenMs + 1)).briefe.length) f.push("Brief-Reise: ein Brief älter als 6 h reist noch");
        // das Verdichten des Protokolls behält den Brief
        const F2 = wortFalten(wortStand(R).briefe.map((b) => ({ b })), t + 10);
        if (!F2.briefe.has("baum1")) f.push("Brief-Reise: das Verdichten verlor den Brief");
    } finally {
        fs.rmSync(d, { recursive: true, force: true });
    }
    return f;
}

module.exports = { RAUM_RUF, bildBelegPfad, wegReist, wegTauscht, HEIM_TUEREN, istMeister, heimTausch, platzEndeTueren, platzEndeHaelt, TUER_LAEDT, tuerWegAbsage, rufReist, blobKennung, hunksAus, hunksAnwenden, tauschAenderung, tauschZusammen, gitBlobe, catFileTeilen, GERAETE, geraetAufloesen, wacheVon, rufPacken, rufSammeln, rufDatei, bildVon, bildVonSelbsttest, raumRuf, rundwegGlieder, rufAntwort, rufBedienen, raumRufSelbsttest, halterVon, halterAuf, halterZeile, halterKappe, halterKappungNerv, halterGesetz, hunksDerBasis, bereichAbbilden, hunksStossen, HALTER, halterSelbsttest, halterGitSelbsttest, HALTER_MUTANTEN, GESETZ_DATEIEN, verkuendung, WORT, WORT_LOG, geraetHier, leserAmGeraet, leserGeraet, leserGeist, wortTaub, wortNeu, wortSieben, wortFalten, wortLesen, wortAnhaengen, wortVerdichten, wortStand, wortMischen, wortFuer, wortFuerDoppel, wortFlut, koordKlasse, koordStoss, koordGriff, stossZeile, stossTeile, stossEreignisse, ohrLehenNimm, ohrLehenHaelt, ohrLehenDatei, stossFaellig, stossLetzt, lebenSeit, LEBEN, KOORD, istKoordinator, wortOhr, wortErbe, wortZuLang, wortGesetze, wortZeile, wortLeitstand, wortSelbsttest, wer, FALL, fallSchluessel, fallOffen, BRIEF_REISE, BRIEFE_ORT, briefSieben, briefeLegen, briefeProjizieren }; // prettier-ignore
