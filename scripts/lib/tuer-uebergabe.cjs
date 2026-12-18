"use strict";
// DIE ÜBERGABE IST EIN ATOMARER WECHSEL (tuer10 9.12., Schlange A4; Fall tuer-4496.log 8.12. 23:52:41Z: zwei Übergeber sahen dieselbe Tür
// mit fremdem Code, beide starteten ein Kind — das erste nahm die Tür vom Prozess 315872 · 309928, das zweite 33 s später die Tür vom
// ERSTEN Nachfolger; 9.12. 00:13Z rief wache1 `uebergabe` in die Lücke eines anderen Übergebers und fiel an ECONNREFUSED als „die Tür
// nennt keinen Aufruf“). Zwei Glieder, eine Wahrheit:
//   1. DIE SPERRE JE TÜR (`sperreNimm`): wer ein Kind startet, legt vorher atomar (O_EXCL) eine Sperre mit Besitzer an EINEM Ort des
//      Geräts (os.tmpdir(), allen Bäumen gemein — die Folge in AnazhRealm-mp, der Wächter, ein Macher-Baum sehen dieselbe Datei); ein
//      zweiter Übergeber erhält ein Wort statt eines Kinds (`uebergabeDarf`: frei · besetzt · verwaist · eigen).
//   2. DIE EPOCHE AM VORGÄNGER (`tuerAbgabeDarf`): das Kind nennt der Tür die Nummer des Prozesses, den sein Übergeber sah (`von`); die
//      Tür gibt nur ab, wenn sie dieser Prozess IST — ein Kind, das in einen schon gewechselten Port ruft, wird abgewiesen, die Tür bleibt.
// Und die Lücke (das Schließen des alten Ports bis zum Lauschen des neuen) kostet keinen Ruf mehr: solange die Sperre lebt, wartet
// `werkbankRuf` (welt-boot.cjs) auf ECONNREFUSED, statt zu fallen (`uebergabeLaeuft`).
// Quelle: Envoy Hot Restart (envoyproxy.io, CLI „--restart-epoch“: jeder heiße Neustart trägt die Epoche des Vorgängers + 1, Eltern-Ende
// „--parent-shutdown-time-s“ 900 s) — der Nachfolger nennt seinen Vorgänger, nie zwei Kinder einer Epoche; systemd socket activation —
// der Port verliert in der Ablösung keine Verbindung.
const fs = require("fs");
const os = require("os");
const path = require("path");

// die Frist der Sperre: das Kind hat 720 Blicke à 250 ms (180 s, `tuerUebergeben`) bis „ÜBERNAHM“, dazu 20 s für Schein und Lauschen
const UEBERGABE = Object.freeze({ fristMs: 200000, brueckeBlickMs: 100 });
const lebtStd = (pid) => require("./erwachen.cjs").lebt(pid);

// DIE ENTSCHEIDUNG (rein): darf `wer` { pid } die Tür übergeben, solange `sperre` { pid, kind, wer, port, um } liegt? → { darf, art, wort }
function uebergabeDarf(sperre, jetzt, wer, lebt = lebtStd) {
    if (!sperre || !(sperre.pid > 0)) return { darf: true, art: "frei", wort: null };
    if (wer && sperre.pid === wer.pid) return { darf: true, art: "eigen", wort: null };
    const alt = jetzt - (Number(sperre.um) || 0);
    const haelt = lebt(sperre.pid) || (sperre.kind > 0 && lebt(sperre.kind));
    if (!haelt || alt > UEBERGABE.fristMs || alt < -UEBERGABE.fristMs) return { darf: true, art: "verwaist", wort: `die Sperre der Tür :${sperre.port} von ${sperre.wer || "?"} (Prozess ${sperre.pid}) ${haelt ? `ist ${Math.round(alt / 1000)} s alt (Frist ${UEBERGABE.fristMs / 1000} s)` : "hat keinen lebenden Halter mehr"} — sie fällt` }; // prettier-ignore
    return { darf: false, art: "besetzt", wort: `die Tür :${sperre.port} übergibt sich schon — ${sperre.wer || "?"} (Prozess ${sperre.pid}${sperre.kind ? `, Nachfolger ${sperre.kind}` : ""}) seit ${Math.round(alt / 1000)} s; diese Übergabe entfällt, die Tür trägt gleich dessen Code` }; // prettier-ignore
}

// DIE EPOCHE (rein): gibt die Tür `tuer` { pid, abgegeben, von } an das Kind `last` { pid, von } ab? `von` fehlt nur einem Kind älteren
// Codes — dann gilt, was vor tuer10 galt (die Tür gibt ab, solange sie nicht schon abgab)
function tuerAbgabeDarf(tuer, last) {
    if (tuer.abgegeben) return { darf: false, wort: `die Tür (Prozess ${tuer.pid}) gab schon an den Prozess ${tuer.abgegeben} ab` };
    if (last && last.von != null && Number(last.von) !== tuer.pid) return { darf: false, wort: `das Kind ${last.pid} kam für die Tür im Prozess ${last.von}, sie ist aber Prozess ${tuer.pid}${tuer.von ? ` (übernommen vom Prozess ${tuer.von})` : ""} — eine zweite Übergabe derselben Epoche; die Tür bleibt` }; // prettier-ignore
    // DIE REIHE REIST MIT (platz8 15.12., Schlange A134; OMEN :4851 06:45: die Tür trug Kopf 75284931bf, 8 Werkzeug-Dateien hinter der
    // Linie, weil „die Reihe geht vor“ (01:20) jede Übergabe abwies, solange einer wartete — bei vier Machern wartet immer einer, kein
    // Werkzeug-Schnitt kam je an): die wartenden Akte fallen nicht, sie gehen an den Nachfolger — die alte Tür antwortet jedem mit der
    // Zeile der Brücke (`abgabeLaut`, `tuerRissWahl` → bruecke), `werkbankRuf` ruft am selben Port erneut. Wie Envoy hot restart (2024):
    // der neue Prozess nimmt den Port, der Rufer verliert nichts
    const wartend = Math.max(0, Number(tuer.wartend) || 0);
    return { darf: true, wort: wartend > 0 ? `${wartend} Akt${wartend === 1 ? "" : "e"} in der Reihe (${(tuer.wartendNr || []).slice(0, 4).join(", ") || "?"}) reis${wartend === 1 ? "t" : "en"} an den Nachfolger` : null, traegt: wartend }; // prettier-ignore
}
// DIE VORMERKUNG (rein; platz8 15.12., A134): der Übergeber hält die Tür an, statt auf eine leere Reihe zu warten, die bei vier Machern
// nie kommt — jeder Blick auf `/akt` mit `vormerken` verlängert die Pacht um `ms` (höchstens VORMERK_MS); solange sie gilt, beginnt
// hinter dem laufenden Halter nur der Akt der Übergabe, die Reihe wartet und reist dann (`abgabeLaut`). Stirbt der Übergeber, endet die
// Pacht mit seinem letzten Blick (≤ 3 s), nie mit einer Frist von Minuten. Wie Envoy hot restart (2024): der alte Prozess nimmt nichts Neues an
const VORMERK_MS = 3000;
const vormerkNimm = (v, jetzt) => (v && typeof v === "object" ? { bis: jetzt + Math.min(Math.max(0, v.ms == null ? VORMERK_MS : Number(v.ms) || 0), VORMERK_MS), wer: String(v.wer || "?").slice(0, 60) } : null); // prettier-ignore
// → { i, weckMs }: i ≥ 0 der Akt der Übergabe, i = -1 die Reihe wartet bis `weckMs`; null = keine Pacht, die Tür wählt wie immer
function vormerkWahl(reihe, vorgemerkt, jetzt) {
    if (!vorgemerkt || !(vorgemerkt.bis > jetzt)) return null;
    return { i: (reihe || []).findIndex((a) => a && a.autor === "uebergabe"), weckMs: vorgemerkt.bis - jetzt + 50 };
}
// DER ERSTE ÜBERGANG AUS EINER TÜR ÄLTEREN CODES (rein; A134 15.12. 07:14, OMEN :4851 an 65e27780e0: „wartet ihre Reihe ab — Akt 10520:
// platz7 · tausch“, Ausgang 2 nach 288 s): sie kennt keine Vormerkung (`/akt` ohne den Schlüssel `vorgemerkt`) und gibt nur ab, wenn
// hinter dem Akt der Übergabe niemand wartet — vier Macher ließen das nie zu, solange das Kind erst nach der leeren Reihe Chrome band
// (Sekunden, in denen der nächste kam). Jetzt wartet das KIND verbunden und ruft `/uebergabe` im Blick, der die Reihe leer sieht (ein
// laufender Halter darf stehen: die Übergabe ist der nächste Akt); eine Abweisung „warte(t|n) in der Reihe“ ist der nächste Versuch,
// nie das Ende, bis UEBERGABE_ALT_MS. Band: Envoy hot restart (2024) — der neue Prozess bindet zuerst, der alte gibt im ersten freien Augenblick ab
const UEBERGABE_ALT_MS = 240000;
const tuerAltCode = (a) => !!a && typeof a === "object" && !("vorgemerkt" in a);
// → "rufe" | "warte" | "neu" (die Tür kennt die Vormerkung: ein Ruf wie bisher)
const abgabeAltWahl = (a) => (!a ? "warte" : !tuerAltCode(a) ? "neu" : (a.reihe || []).length ? "warte" : "rufe");
const abgabeAltNochmal = (u) => !!u && !u.uebergabe && /warte[tn]? in der Reihe/.test(String(u.fehler || "")); // prettier-ignore
// DIE ZEILE DER BRÜCKE (rein): was die alte Tür einem wartenden Akt antwortet — `tuerRissWahl` erkennt sie als Brücke, der Rufer geht nach
const abgabeLaut = (nach, uebergabeNr, nr) => `DIE TÜR ÜBERGIBT SICH an den Prozess ${nach} (Akt ${uebergabeNr}) — dein Akt ${nr} lief nicht und geht an den Nachfolger am selben Port`; // prettier-ignore
// DIE ABGABE OHNE ABNEHMER (rein; platz8 15.12., A134; :4496 08:19: die Tür 26744 gab an ein Kind, dessen Leitung schloss, bevor die
// Antwort ging — `finish` kam nie, die Tür blieb 60 min in „übergibt sich“, jede neue Übergabe prallte als Brücke ab, ihr Kopf f1df33136b
// stand 9 Werkzeug-Landungen hinter der Linie): die Abgabe gilt erst, wenn der Stand das LEBENDE Kind erreicht; lebt sein Prozess nicht
// oder schloss seine Leitung vorher, nimmt die Tür sich zurück und nennt es. Band: Envoy hot restart (2024) — der alte Prozess dient,
// bis der neue den Stand hat; stirbt der neue, bleibt der alte. → null (die Abgabe gilt) | Zeile, die den toten Abnehmer nennt
const abgabeOhneAbnehmer = ({ pid, fertig = false, leitung = true }, lebt = lebtStd) => (fertig ? null : !lebt(Number(pid)) ? `das Kind ${pid} lebt nicht mehr` : !leitung ? `die Leitung des Kindes ${pid} schloss, bevor der Stand ging` : null); // prettier-ignore
// DER NERV DER ÜBERGABE (rein, O(n) über die Abgewiesenen, die die Tür ohnehin hält): jeder wartende Akt, den die alte Tür abgab, trägt
// eine Zeile, die brückt — sonst verlöre sein Rufer den Zug (01:20: fünf Macher). → null | { ort, vorher, jetzt, schwelle }
function abgabeTraegtHaelt(texte) {
    const fallen = (texte || []).filter((t) => tuerRissWahl({ laut: t, weg: "/tausch" }).art !== "bruecke");
    return fallen.length ? { ort: "die Übergabe der Tür", vorher: `${texte.length} wartende Akte`, jetzt: `${fallen.length} ohne Brücke: „${String(fallen[0]).slice(0, 80)}“`, schwelle: "0 Akte ohne Brücke" } : null; // prettier-ignore
}

const sperreDatei = (port, dir = os.tmpdir()) => path.join(dir, `anazh-tuer-${port}-uebergabe.json`);
const sperreLesen = (datei) => {
    try {
        return JSON.parse(fs.readFileSync(datei, "utf8"));
    } catch {
        return null;
    }
};

// DIE SPERRE NEHMEN: `wer` { pid, wer } → { darf, art, wort, datei, setze(kindPid), frei() } — O_EXCL legt sie atomar; eine verwaiste wird
// beiseite benannt (nur, wenn sie noch dieselbe ist), dann neu gelegt; ein zweiter Nehmer derselben Lage verliert am O_EXCL
function sperreNimm(port, wer, { dir, jetzt = Date.now(), lebt = lebtStd } = {}) {
    const datei = sperreDatei(port, dir);
    const eigen = (s) => !!s && s.pid === wer.pid && s.um === eintrag.um;
    const eintrag = { pid: wer.pid, wer: wer.wer || null, port: Number(port), um: jetzt, kind: null };
    const griff = (art, wort) => ({
        darf: true,
        art,
        wort,
        datei,
        setze(kind) {
            if (eigen(sperreLesen(datei))) fs.writeFileSync(datei, JSON.stringify({ ...eintrag, kind }));
        },
        frei() {
            if (eigen(sperreLesen(datei))) fs.rmSync(datei, { force: true });
        },
    });
    let fiel = null;
    for (let versuch = 0; versuch < 3; versuch++) {
        try {
            fs.writeFileSync(datei, JSON.stringify(eintrag), { flag: "wx" });
            return griff(fiel ? "verwaist" : "frei", fiel);
        } catch (e) {
            if (e.code !== "EEXIST") throw e;
        }
        const s = sperreLesen(datei);
        const d = uebergabeDarf(s, jetzt, wer, lebt);
        if (!d.darf) return { ...d, datei, sperre: s };
        // verwaist (oder unlesbar): beiseite benennen, nur wenn es noch DIESELBE ist — sonst zurück, ein anderer nahm sie eben neu
        const weg = `${datei}.${wer.pid}.alt`;
        try {
            fs.renameSync(datei, weg);
            const w = sperreLesen(weg);
            if (s && w && (w.pid !== s.pid || w.um !== s.um)) {
                try {
                    fs.linkSync(weg, datei);
                } catch {}
            }
            fs.rmSync(weg, { force: true });
        } catch {}
        fiel = d.wort || "die Sperre war unlesbar — sie fällt";
    }
    const s = sperreLesen(datei);
    return { darf: false, art: "besetzt", wort: `die Sperre der Tür :${port} kam dreimal wieder (${s ? `${s.wer} · Prozess ${s.pid}` : "unlesbar"})`, datei, sperre: s }; // prettier-ignore
}

// LÄUFT EINE ÜBERGABE? (für den Rufer in der Lücke) → die lebende Sperre oder null; nie die eigene: der Übergeber und sein Kind warten nie
// auf sich selbst (sonst hinge ein Kind, dessen alte Tür starb, bis zur Frist an seiner eigenen Sperre)
function uebergabeLaeuft(port, { dir, jetzt = Date.now(), lebt = lebtStd, ich = process.pid } = {}) {
    const s = sperreLesen(sperreDatei(port, dir));
    if (!s || s.pid === ich || s.kind === ich) return null;
    return !uebergabeDarf(s, jetzt, null, lebt).darf ? s : null;
}

// DER RISS AN DER TÜR (werkzeug1 11.12., Schlange A50; 11.12. riss `/lesen` 76 ms in die Übergabe mit „socket hang up“, wartende Akte
// bekamen „DIE TÜR ÜBERGIBT SICH … lief nicht“): welcher Ruf über die Übergabe brückt — der abgewiesene, der nie ankam, und der Lese-Weg;
// ein gerissener Akt nie (er lief vielleicht ganz). Wie Envoy hot restart (2024: der alte Prozess leert 600 s, der Port verliert nichts)
const LESE_WEGE = ["/akt", "/status", "/lesen", "/weltkopf"];
// DER ABGEWIESENE, DER IM SCHLIESSEN RISS (platz51 18.12., A239; integriere fluss 09:27–09:33: die alte Tür wies `/fahrt` laut ab, der
// Rufer kam 5 Blicke später an DERSELBEN alten Tür an, deren `finish` eben `closeAllConnections` rief — ECONNRESET nach 44 ms, drei
// Felder des Satelliten ROT): wer die Zeile der Brücke schon trug (`abgewiesen`), rief eine Tür, die abgegeben hat und keinen Akt mehr
// beginnt; reißt sein nächster Ruf, solange die Übergabe ihre lebende Sperre hält, lief er nirgends und geht an den Nachfolger.
// Band: RFC 9110 §9.2.2 (2022) — ein nicht-idempotenter Ruf geht nur dann selbst erneut, wenn der Rufer weiß, dass er nie angewandt wurde
function tuerRissWahl({ code = null, laut = null, weg = "", laeuft = null, abgewiesen = false }) {
    if (typeof laut === "string" && /^DIE TÜR ÜBERGIBT SICH/.test(laut)) return { art: "bruecke", grund: "die alte Tür wies den Akt ab, bevor er lief" }; // prettier-ignore
    if (!laeuft) return { art: "ende", grund: code ? `${weg} fiel an ${code}, und keine Übergabe hält ihre Sperre — die Tür starb ohne Nachfolger` : null }; // prettier-ignore
    if (code === "ECONNREFUSED") return { art: "bruecke", grund: "die neue Tür lauscht noch nicht" };
    if (code === "ECONNRESET" && LESE_WEGE.includes(weg)) return { art: "bruecke", grund: `${weg} liest nur und geht sicher zweimal` };
    if (code === "ECONNRESET" && abgewiesen) return { art: "bruecke", grund: `${weg} trug schon die Zeile der Brücke — die alte Tür beginnt nach der Abgabe keinen Akt, er lief nirgends` }; // prettier-ignore
    return { art: "ende", grund: `${weg} riss (${code}), während die Tür sich an ${laeuft.kind || "?"} übergibt (Übergeber ${laeuft.pid}) — ein Akt geht nie zweimal, lies den Stand` }; // prettier-ignore
}
// DER NERV DES RISSES (rein, O(1) auf der Wahl, die der Rufer ohnehin trifft): ein Ruf, den die alte Tür schon abwies, endet unter einer
// lebenden Übergabe nie an einem Riss — sonst verlöre eine Landung den Bogen eines Griffs. → null | { ort, vorher, jetzt, schwelle }
function rissAbgewiesenHaelt({ code = null, abgewiesen = false, laeuft = null, weg = "" }, wahl) {
    if (!abgewiesen || !laeuft || (code !== "ECONNRESET" && code !== "ECONNREFUSED") || (wahl && wahl.art === "bruecke")) return null;
    return { ort: "tuer-uebergabe tuerRissWahl", vorher: `${weg} trug die Zeile der Brücke`, jetzt: `${weg} endet an ${code} unter der Übergabe an ${laeuft.kind || "?"}`, schwelle: "0 abgewiesene Rufe, die an der alten Tür reißen" }; // prettier-ignore
}

// DER NACHFOLGER OHNE BROWSER GEBIERT KALT (platz5; :4496 15.12. 09:49 → 10:58 tot: die alte Tür hielt die Abgabe, ihr Renderer stürzte
// (0x517a7ed), `todesWache` schloss den Browser, das Scratch-Profil fiel — jeder Nachfolger warf „kein Browser zum Übernehmen“, die Folge
// fuhr ihn erneut, die alte Tür lauschte als Hülle): trägt das Profil der alten Tür keinen DevTools-Port oder antwortet er nicht, gibt es
// nichts zu übernehmen — der Nachfolger löst die alte Tür ab und gebiert kalt am Ort ihres Scheins. Band: systemd `Restart=on-failure`
// (Vorgabe RestartSec 100 ms) — ein Dienst ohne seinen Kern startet neu, nie hängt er als Hülle. → { kalt, grund }
function uebergabeKaltWahl({ portDatei = false, antwortet = false, profil = "?" } = {}) {
    if (portDatei && antwortet) return { kalt: false, grund: null };
    return { kalt: true, grund: portDatei ? `der DevTools-Port im Profil ${profil} antwortet nicht (der Browser ist fort)` : `das Profil ${profil} trägt keinen DevTools-Port (der Browser ist fort, sein Profil mit ihm)` }; // prettier-ignore
}
// der Nerv: ein Nachfolger, dessen Wahl ohne Browser übernehmen will, würfe „kein Browser zum Übernehmen“ → null | Bruch
function uebergabeKaltHaelt(lage, wahl) {
    if (lage.portDatei && lage.antwortet) return null;
    if (wahl && wahl.kalt) return null;
    return { ort: "tuer-uebergabe uebergabeKaltWahl", vorher: "ohne Browser: kalt gebären", jetzt: "ohne Browser: übernehmen (der Nachfolger wirft)", schwelle: "ohne DevTools-Port gebiert der Nachfolger kalt" }; // prettier-ignore
}
// DER TOD IN DER ABGABE (platz5; :4496 15.12. 09:49:38Z: „Browser abgegeben an den Prozess 29484 … der Browser lebt“ — er war tot, die
// Tür las den Absturz als Abgabe und heilte nie): gelöst ist der Browser nur, wenn die Tür ihn selbst abgab (`browserAbgeben` nach dem
// Stand); reißt er, während die Abgabe nur gesetzt ist, nimmt sich die Tür zurück und heilt mit neuem Browser → "abgegeben" | "zurueck" | "tod"
function abgabeTodWahl({ abgegeben = null, geloest = false } = {}) {
    if (geloest) return "abgegeben";
    return abgegeben ? "zurueck" : "tod";
}
// DIE WACHE DER ABGABE (rein, O(1); platz7 15.12., A151; :4496 20:17–21:00: die Tür 29532 setzte heil.abgegeben = 31552, dann warf die
// Reise der Wartenden „a.laut is not a function“ — ein eigener Akt der Werkbank (Heilung, Werkzeuge) hat keine Leitung —, der Stand ging
// nie, das Kind starb, die Tür wies 40 min jeden Akt als Brücke ab, zwei Landungen erreichten die Meister-Welt nicht): die Tür, die abgab
// und nicht gelöst ist, fragt je Sekunde und an jedem Akt, den sie als Brücke abwiese, ob ihr Nachfolger lebt; lebt er nicht, nimmt sie
// sich zurück. Band: Envoy hot restart (2024) — der alte Prozess dient, bis der neue den Stand hat; stirbt der neue, dient der alte weiter.
const ABGABE_WACHE = { pruefMs: 1000, haengtMs: 3000 };
// → null (die Abgabe gilt oder läuft am lebenden Kind) | { grund, haengtMs }
function abgabeWacheWahl({ abgegeben = null, geloest = false, seit = null } = {}, jetzt = Date.now(), lebt = lebtStd) {
    if (!abgegeben || geloest) return null;
    const grund = abgabeOhneAbnehmer({ pid: abgegeben }, lebt);
    return grund ? { grund, haengtMs: seit ? Math.max(0, jetzt - seit) : null } : null;
}
// DER NERV DER WACHE (rein, O(1) am Wert, den die Rücknahme ohnehin rechnet): hing die Tür länger als ABGABE_WACHE.haengtMs ohne lebenden
// Nachfolger, schlief die Wache → null | { ort, vorher, jetzt, schwelle }
const abgabeWacheHaelt = (w) => (w && w.haengtMs > ABGABE_WACHE.haengtMs ? { ort: "tuer-uebergabe abgabeWacheWahl", vorher: `≤ ${ABGABE_WACHE.haengtMs} ms in „übergibt sich“ ohne Nachfolger`, jetzt: `${w.haengtMs} ms (${w.grund})`, schwelle: `${ABGABE_WACHE.haengtMs} ms` } : null); // prettier-ignore
// DIE REISE DER WARTENDEN: jeder wartende Akt erhält die Brücke über SEINE Leitung, wenn er eine hat; der eigene Akt der Tür (Heilung,
// Werkzeuge) hat keine und fällt nur aus der Reihe (`los(false)`) — nie wirft die Reise zwischen Abgabe und Stand → Zahl der Leitungslosen
function abgabeReisen(akte, laute) {
    let ohne = 0;
    akte.forEach((a, i) => {
        if (typeof a.laut === "function") a.laut(laute[i]);
        else ohne++;
        if (typeof a.los === "function") a.los(false);
    });
    return ohne;
}

// der Kopf des Codes, den ein Prozess trägt: der Kopf seines Baums beim Start (10 Zeichen) oder null
function codeKopf(dir) {
    const g = require("child_process").spawnSync("git", ["rev-parse", "HEAD"], { cwd: dir, encoding: "utf8", windowsHide: true, timeout: 10000 }); // prettier-ignore
    return g.status === 0 ? String(g.stdout).trim().slice(0, 10) : null;
}

// DER SELBSTTEST (`werkbank.cjs uebergabe --selbsttest`, ohne Welt, ohne Tür): die Entscheidung in allen vier Lagen, die Epoche am
// Fall 23:52 (das zweite Kind kam für 315872 an die Tür 309928 — abgewiesen; die Mutante ohne Epoche nimmt es), die Sperre an der Platte
// mit zwei Nehmern und einer verwaisten → [Fehler]
function uebergabeSelbsttest() {
    const f = [];
    const T = 1796773961000; // 8.12. 23:52:41Z
    const lebt = (p) => p === 111 || p === 222;
    const s = { pid: 111, kind: 309928, wer: "folge (AnazhRealm-mp)", port: 4496, um: T };
    const d = (sp, j, w, l = lebt) => uebergabeDarf(sp, j, w, l);
    if (d(null, T, { pid: 222 }).art !== "frei") f.push("frei: ohne Sperre darf jeder");
    if (d(s, T + 5000, { pid: 222 }).darf || d(s, T + 5000, { pid: 222 }).art !== "besetzt") f.push("besetzt: ein zweiter Übergeber durfte");
    if (!/übergibt sich schon — folge/.test(d(s, T + 5000, { pid: 222 }).wort || "")) f.push("besetzt: das Wort nennt den Halter nicht");
    if (d(s, T + 5000, { pid: 111 }).art !== "eigen") f.push("eigen: der Halter selbst wurde abgewiesen");
    if (d({ ...s, pid: 333, kind: 444 }, T + 5000, { pid: 222 }).art !== "verwaist") f.push("verwaist: ein toter Halter sperrt weiter");
    if (d({ ...s, pid: 333, kind: 111 }, T + 5000, { pid: 222 }).art !== "besetzt") f.push("das lebende Kind eines toten Übergebers hält die Sperre nicht");
    if (d(s, T + UEBERGABE.fristMs + 1, { pid: 222 }).art !== "verwaist") f.push("verwaist: eine Sperre über der Frist sperrt weiter");
    // die Epoche am Fall 23:52: die Tür ist 309928 (übernommen von 315872), das zweite Kind kam für 315872
    const tuer = { pid: 309928, abgegeben: null, von: 315872 };
    const zweit = tuerAbgabeDarf(tuer, { pid: 315872, von: 315872 });
    if (zweit.darf || !/zweite Übergabe derselben Epoche/.test(zweit.wort || "")) f.push(`Epoche: das zweite Kind wurde nicht abgewiesen (${JSON.stringify(zweit)})`);
    if (!tuerAbgabeDarf(tuer, { pid: 1, von: 309928 }).darf) f.push("Epoche: das Kind für die richtige Tür wurde abgewiesen");
    if (!tuerAbgabeDarf(tuer, { pid: 1 }).darf) f.push("Epoche: ein Kind älteren Codes (ohne von) wurde abgewiesen");
    if (tuerAbgabeDarf({ ...tuer, abgegeben: 5 }, { pid: 1, von: 309928 }).darf) f.push("Epoche: eine Tür gab zweimal ab");
    const mutante = (t, l) => ({ darf: !t.abgegeben || !l }); // die Regel vor tuer10: nur „schon abgegeben?“
    if (!mutante(tuer, { pid: 315872, von: 315872 }).darf) f.push("die Mutante ohne Epoche wies den Fall ab — der Fall misst nichts");
    // die Reihe am Fall :4851 06:45 (vier Macher, immer einer wartend): die Übergabe geht, die vier Akte reisen an den Nachfolger
    const reihe = tuerAbgabeDarf({ ...tuer, pid: 2872, von: null, wartend: 4, wartendNr: [10056, 10057, 10062, 10063] }, { pid: 3001, von: 2872 });
    if (!reihe.darf || reihe.traegt !== 4 || !/reisen an den Nachfolger/.test(reihe.wort || "")) f.push(`Reihe: die Übergabe fiel an vier wartenden Akten (${JSON.stringify(reihe)}) — bei vier Machern käme kein Werkzeug je an`); // prettier-ignore
    if (!tuerAbgabeDarf({ ...tuer, pid: 2872, von: null, wartend: 0 }, { pid: 3001, von: 2872 }).darf) f.push("Reihe: an leerer Reihe übergab die Tür nicht");
    const mutReihe = (t) => ({ darf: !(Number(t.wartend) > 0) }); // die Regel 01:20–06:45: „die Reihe geht vor“ — sie verhungert
    if (mutReihe({ pid: 2872, wartend: 4 }).darf) f.push("die Mutante „die Reihe geht vor“ übergab — der Fall misst nichts");
    // der Nerv: jede Zeile der abgegebenen Akte brückt; die Mutante „ruf erneut“ (die Zeile vor A50 ohne Brücken-Wort) feuert
    const laute = [10056, 10057].map((nr) => abgabeLaut(3001, 10055, nr));
    if (abgabeTraegtHaelt(laute)) f.push(`Nerv: die Zeile der Brücke heißt ohne Brücke (${JSON.stringify(abgabeTraegtHaelt(laute))})`);
    if (!abgabeTraegtHaelt([...laute, "die Tür geht zu — dein Akt 10063 lief nicht; ruf erneut"])) f.push("Nerv: die Mutante „ruf erneut“ blieb still");
    // die Abgabe ohne Abnehmer am Fall :4496 08:19 (Kind 27764 starb vor der Antwort): die Tür nimmt sich zurück und nennt das Kind
    const tot = abgabeOhneAbnehmer({ pid: 444 }, lebt);
    if (!/Kind 444 lebt nicht mehr/.test(tot || "")) f.push(`Abnehmer: ein totes Kind hielt die Tür (${tot})`);
    if (!/Leitung des Kindes 111 schloss/.test(abgabeOhneAbnehmer({ pid: 111, leitung: false }, lebt) || "")) f.push("Abnehmer: eine geschlossene Leitung hielt die Tür");
    if (abgabeOhneAbnehmer({ pid: 111 }, lebt) !== null || abgabeOhneAbnehmer({ pid: 444, fertig: true }, lebt) !== null) f.push("Abnehmer: eine gelungene Abgabe nahm die Tür zurück"); // prettier-ignore
    const mutAbnehmer = () => null; // die Regel bis 15.12.: die Abgabe gilt mit dem Setzen von heil.abgegeben — die Tür hängt ewig
    if (mutAbnehmer({ pid: 444 }) === tot) f.push("die Mutante „Abgabe ohne Abnehmer“ nahm zurück — der Fall misst nichts");
    // der Nachfolger ohne Browser am Fall :4496 10:49 (Profil fort): er gebiert kalt; mit lebendem Port übernimmt er; die Mutante wirft
    const fort = { portDatei: false, antwortet: false, profil: "anazh-20276-profil-rI6WzZ" };
    if (!uebergabeKaltWahl(fort).kalt || !/keinen DevTools-Port/.test(uebergabeKaltWahl(fort).grund || "")) f.push("Kalt: ohne Profil gebar der Nachfolger nicht");
    if (!uebergabeKaltWahl({ portDatei: true, antwortet: false }).kalt) f.push("Kalt: ein stummer Port hieß übernehmbar");
    if (uebergabeKaltWahl({ portDatei: true, antwortet: true }).kalt) f.push("Kalt: ein lebender Browser wurde kalt verworfen");
    if (uebergabeKaltHaelt(fort, uebergabeKaltWahl(fort))) f.push("Nerv Kalt: die Wahl ohne Browser feuerte");
    const mutKalt = () => ({ kalt: false }); // die Regel bis 15.12.: der Nachfolger übernimmt immer (und wirft ohne Browser)
    if (!uebergabeKaltHaelt(fort, mutKalt(fort))) f.push("Nerv Kalt: die Mutante „Nachfolger ohne Browser übernimmt“ blieb still");
    // der Tod in der Abgabe am Fall 09:49:38Z: gesetzt, nicht gelöst → zurück; gelöst → abgegeben; ohne Abgabe → Tod
    if (abgabeTodWahl({ abgegeben: 29484 }) !== "zurueck") f.push("Tod: der Absturz während der Abgabe hieß abgegeben — die Tür heilte nie");
    if (abgabeTodWahl({ abgegeben: 29484, geloest: true }) !== "abgegeben" || abgabeTodWahl({}) !== "tod") f.push("Tod: die gewollte Abgabe oder der freie Tod");
    const mutTod = (t) => (t.abgegeben ? "abgegeben" : "tod"); // werkbank-starte.cjs:286 bis 15.12.: heil.abgegeben hieß gelöst
    if (mutTod({ abgegeben: 29484 }) === abgabeTodWahl({ abgegeben: 29484 })) f.push("Tod: die Mutante „gesetzt heißt gelöst“ traf die Wahl — der Fall misst nichts");
    // die Wache am Fall :4496 20:17 (Kind 31552 tot, nicht gelöst): die Tür nimmt sich binnen 3 s zurück; ein lebendes Kind, eine gelöste
    // Abgabe und eine Tür ohne Abgabe bleiben still; der Nerv feuert erst über der Schwelle
    const S = T + 1000;
    const w = abgabeWacheWahl({ abgegeben: 31552, seit: S }, S + ABGABE_WACHE.pruefMs, lebt);
    if (!w || !/Kind 31552 lebt nicht mehr/.test(w.grund) || w.haengtMs > ABGABE_WACHE.haengtMs) f.push(`Wache: das tote Kind nach dem Stand hielt die Tür (${JSON.stringify(w)})`); // prettier-ignore
    if (abgabeWacheWahl({ abgegeben: 111, seit: S }, S + 60000, lebt) || abgabeWacheWahl({ abgegeben: 31552, geloest: true }, S, lebt) || abgabeWacheWahl({}, S, lebt)) f.push("Wache: ein lebendes Kind, eine gelöste Abgabe oder keine Abgabe nahm die Tür zurück"); // prettier-ignore
    if (abgabeWacheHaelt(w)) f.push("Nerv Wache: die Rücknahme binnen einer Sekunde feuerte");
    // die Regel bis A151 (nur `close` der Leitung nahm zurück): ein Wurf vor dem Stand hielt die Tür 40 min — dort feuert der Nerv
    if (!abgabeWacheHaelt({ ...w, haengtMs: 40 * 60000 })) f.push("Nerv Wache: die Mutante „nur die Leitung nimmt zurück“ blieb still");
    // die Reise am Fall 20:17: die Heilung (ohne Leitung) wartete hinter der Übergabe — die Reise wirft nicht, jeder fällt aus der Reihe
    const los = [];
    const akte = [{ nr: 1, los: (x) => los.push(x) }, { nr: 2, laut: () => los.push("laut"), los: (x) => los.push(x) }];
    let ohne = -1;
    try {
        ohne = abgabeReisen(akte, ["a", "b"]);
    } catch (e) {
        f.push(`Reise: ${e.message}`);
    }
    if (ohne !== 1 || los.join() !== "false,laut,false") f.push(`Reise: ${ohne} ohne Leitung, Folge ${los.join()}`);
    let mutWarf = false;
    try {
        akte.forEach((a, i) => (a.laut(["a", "b"][i]), a.los(false))); // werkbank-starte.cjs:6853 bis A151
    } catch (e) {
        mutWarf = true;
    }
    if (!mutWarf) f.push("Reise: die Mutante „jeder Akt hat eine Leitung“ warf nicht — der Fall misst nichts");
    // die Vormerkung: hinter der Pacht beginnt nur die Übergabe, ohne sie wartet die Reihe; sie endet 3 s nach dem letzten Blick
    const q = [{ autor: "platz4" }, { autor: "uebergabe" }];
    const v = vormerkNimm({ ms: 99999, wer: "folge" }, T);
    if (!v || v.bis !== T + VORMERK_MS) f.push(`Vormerkung: die Pacht hielt ${v && v.bis - T} ms, Soll höchstens ${VORMERK_MS}`);
    if ((vormerkWahl(q, v, T + 1000) || {}).i !== 1) f.push("Vormerkung: ein Macher trat vor die Übergabe");
    if ((vormerkWahl([q[0]], v, T + 1000) || {}).i !== -1) f.push("Vormerkung: ohne Übergabe in der Reihe trat ein Macher ein");
    if (vormerkWahl(q, v, T + VORMERK_MS + 1) !== null) f.push("Vormerkung: die Pacht eines toten Übergebers hielt die Tür");
    if (vormerkNimm(undefined, T) !== null) f.push("Vormerkung: ein Blick ohne vormerken pachtete");
    if (vormerkWahl(q, vormerkNimm({ ms: 0 }, T), T) !== null) f.push("Vormerkung: die Freigabe (ms 0) hielt die Tür");
    // die Tür älteren Codes: das Kind ruft im Blick der leeren Reihe (auch hinter einem Halter), die Abweisung der Reihe ist der nächste Versuch
    const alt = (reihe, halter = null) => ({ halter, reihe, glied: null });
    if (abgabeAltWahl(alt([], { nr: 10520 })) !== "rufe" || abgabeAltWahl(alt([{ nr: 1 }])) !== "warte" || abgabeAltWahl({ ...alt([{}]), vorgemerkt: null }) !== "neu" || abgabeAltWahl(null) !== "warte") f.push("abgabeAltWahl: die Tür älteren Codes"); // prettier-ignore
    if (!abgabeAltNochmal({ fehler: "/uebergabe: 1 Akt wartet in der Reihe (10521: platz6 · tausch) — die Übergabe stellt sich hinten an" }) || abgabeAltNochmal({ fehler: "/uebergabe: die Tür (Prozess 1) gab schon an den Prozess 2 ab" }) || abgabeAltNochmal({ uebergabe: true })) f.push("abgabeAltNochmal: die Abweisung der Reihe"); // prettier-ignore
    // die Sperre an der Platte: zwei Nehmer, Freigabe, eine verwaiste, die Brücke
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "anazh-uebergabe-test-"));
    try {
        const a = sperreNimm(4999, { pid: 111, wer: "a" }, { dir, jetzt: T, lebt });
        const b = sperreNimm(4999, { pid: 222, wer: "b" }, { dir, jetzt: T + 1000, lebt });
        if (!a.darf || a.art !== "frei") f.push(`Platte: der erste Nehmer bekam ${a.art}`);
        if (b.darf || b.art !== "besetzt") f.push(`Platte: der zweite Nehmer bekam ${b.art} — zwei Übergeber zugleich`);
        if (!uebergabeLaeuft(4999, { dir, jetzt: T + 1000, lebt, ich: 5 })) f.push("Brücke: die lebende Sperre hieß nicht laufend");
        if (uebergabeLaeuft(4999, { dir, jetzt: T + 1000, lebt, ich: 111 })) f.push("Brücke: der Übergeber wartete auf seine eigene Sperre");
        a.setze(309928);
        if (uebergabeLaeuft(4999, { dir, jetzt: T + 1000, lebt, ich: 309928 })) f.push("Brücke: das Kind wartete auf die Sperre seines Übergebers");
        if ((sperreLesen(a.datei) || {}).kind !== 309928) f.push("Platte: das Kind steht nicht in der Sperre");
        b.frei && b.frei();
        if (!fs.existsSync(a.datei)) f.push("Platte: der Abgewiesene löschte die fremde Sperre");
        a.frei();
        if (fs.existsSync(a.datei) || uebergabeLaeuft(4999, { dir, jetzt: T, lebt })) f.push("Platte: die Freigabe ließ die Sperre liegen");
        const c = sperreNimm(4999, { pid: 333, wer: "tot" }, { dir, jetzt: T, lebt });
        const e = sperreNimm(4999, { pid: 222, wer: "e" }, { dir, jetzt: T + 1000, lebt });
        if (!c.darf || !e.darf || e.art !== "verwaist" || !/keinen lebenden Halter/.test(e.wort || "")) f.push(`Platte: die verwaiste Sperre fiel nicht (${e.art})`);
        if ((sperreLesen(e.datei) || {}).pid !== 222) f.push("Platte: nach der verwaisten hält nicht der neue Nehmer");
        if (uebergabeLaeuft(4999, { dir, jetzt: T + 1000, lebt: () => false })) f.push("Brücke: eine tote Sperre hieß laufend — der Rufer wartete ewig");
        e.frei();
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
    // DER BOGEN UNTER DER ÜBERGABE (platz51, A239): drei Felder des Satelliten rufen `/fahrt`, die alte Tür weist jeden laut ab, der
    // nächste Blick fällt in ihr `closeAllConnections` — gerissene Rufe je Übergabe 3 → 0; ohne die Zeile der Brücke bleibt der Riss das Ende
    const L = { pid: 190332, kind: 191616, wer: "folge" };
    const gerissen = ["augenblick", "jahre", "jahrhunderte"].filter(() => {
        const a = tuerRissWahl({ laut: abgabeLaut(191616, 7, 9), weg: "/fahrt" });
        const b = tuerRissWahl({ code: "ECONNRESET", weg: "/fahrt", laeuft: L, abgewiesen: a.art === "bruecke" });
        return b.art !== "bruecke";
    }).length;
    if (gerissen !== 0) f.push(`Bogen: ${gerissen} von 3 abgewiesenen Rufen rissen an der schließenden alten Tür`);
    if (tuerRissWahl({ code: "ECONNRESET", weg: "/fahrt", laeuft: L }).art !== "ende") f.push("Bogen: ein Akt, den keine Brücke abwies, ging nach seinem Riss zweimal");
    if (tuerRissWahl({ code: "ECONNRESET", weg: "/fahrt", laeuft: null, abgewiesen: true }).art !== "ende") f.push("Bogen: ohne lebende Sperre brückte der Riss ins Leere"); // prettier-ignore
    const nervLage = { code: "ECONNRESET", weg: "/fahrt", laeuft: L, abgewiesen: true };
    if (!rissAbgewiesenHaelt(nervLage, { art: "ende" })) f.push("Nerv: der abgewiesene Riss als Ende blieb still (Mutante „ein abgewiesener Ruf endet an der schließenden alten Tür“)"); // prettier-ignore
    if (rissAbgewiesenHaelt(nervLage, tuerRissWahl(nervLage))) f.push("Nerv: feuerte, obwohl der Ruf brückte");
    return f;
}

module.exports = { UEBERGABE, UEBERGABE_ALT_MS, tuerAltCode, abgabeAltWahl, abgabeAltNochmal, VORMERK_MS,vormerkNimm, vormerkWahl, uebergabeDarf, tuerAbgabeDarf, abgabeLaut, abgabeOhneAbnehmer, abgabeTraegtHaelt, sperreDatei, sperreNimm, uebergabeLaeuft, tuerRissWahl, rissAbgewiesenHaelt, uebergabeKaltWahl, uebergabeKaltHaelt, abgabeTodWahl, ABGABE_WACHE, abgabeWacheWahl, abgabeWacheHaelt, abgabeReisen, codeKopf, uebergabeSelbsttest };
