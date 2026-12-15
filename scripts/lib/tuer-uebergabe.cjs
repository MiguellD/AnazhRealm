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
    // DIE REIHE GEHT VOR (OMEN :4851 15.12. 01:20, Übergabe 3b1e003cf9 → 6320c88798): die Übergabe wies jeden wartenden Akt ab („dein Akt
    // lief nicht; ruf erneut“), fünf Macher verloren nach 150–190 s Warten ihren Zug — sie stellt sich hinten an wie jeder Rufer: wartet
    // ein Akt hinter ihr, bleibt die alte Tür, das Kind geht, der nächste Rufer an leerer Reihe übergibt
    const wartend = Math.max(0, Number(tuer.wartend) || 0);
    if (wartend > 0) return { darf: false, wort: `${wartend} Akt${wartend === 1 ? "" : "e"} warte${wartend === 1 ? "t" : "n"} in der Reihe (${(tuer.wartendNr || []).slice(0, 4).join(", ") || "?"}) — die Übergabe stellt sich hinten an, die Tür bleibt bis zur leeren Reihe` }; // prettier-ignore
    return { darf: true, wort: null };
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
function tuerRissWahl({ code = null, laut = null, weg = "", laeuft = null }) {
    if (typeof laut === "string" && /^DIE TÜR ÜBERGIBT SICH/.test(laut)) return { art: "bruecke", grund: "die alte Tür wies den Akt ab, bevor er lief" }; // prettier-ignore
    if (!laeuft) return { art: "ende", grund: code ? `${weg} fiel an ${code}, und keine Übergabe hält ihre Sperre — die Tür starb ohne Nachfolger` : null }; // prettier-ignore
    if (code === "ECONNREFUSED") return { art: "bruecke", grund: "die neue Tür lauscht noch nicht" };
    if (code === "ECONNRESET" && LESE_WEGE.includes(weg)) return { art: "bruecke", grund: `${weg} liest nur und geht sicher zweimal` };
    return { art: "ende", grund: `${weg} riss (${code}), während die Tür sich an ${laeuft.kind || "?"} übergibt (Übergeber ${laeuft.pid}) — ein Akt geht nie zweimal, lies den Stand` }; // prettier-ignore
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
    // die Reihe am Fall :4851 01:20: vier Akte warteten, die Übergabe hätte sie abgewiesen — Soll: die Übergabe wartet, nie die Reihe
    const reihe = tuerAbgabeDarf({ ...tuer, pid: 2872, von: null, wartend: 4, wartendNr: [10056, 10057, 10062, 10063] }, { pid: 3001, von: 2872 });
    if (reihe.darf || !/stellt sich hinten an/.test(reihe.wort || "")) f.push(`Reihe: die Übergabe wies vier wartende Akte ab (${JSON.stringify(reihe)})`);
    if (!tuerAbgabeDarf({ ...tuer, pid: 2872, von: null, wartend: 0 }, { pid: 3001, von: 2872 }).darf) f.push("Reihe: an leerer Reihe übergab die Tür nicht");
    const mutReihe = (t, l) => ({ darf: !t.abgegeben && !(l && l.von != null && Number(l.von) !== t.pid) }); // die Regel vor dem 15.12.: die Reihe zählt nicht
    if (!mutReihe({ pid: 2872, wartend: 4 }, { pid: 3001, von: 2872 }).darf) f.push("die Mutante ohne Reihe wies den Fall ab — der Fall misst nichts");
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
    return f;
}

module.exports = { UEBERGABE, uebergabeDarf, tuerAbgabeDarf, sperreDatei, sperreNimm, uebergabeLaeuft, tuerRissWahl, codeKopf, uebergabeSelbsttest };
