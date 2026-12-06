"use strict";
// DER BAUM EINES EIGENEN KINDS ENDET, NIE EIN FREMDER (fluss 31; OMEN 6.12. 03:18: ein getötetes `lande` riss binnen Sekunden jeden
// Prozess des Nutzers um — Claude-App, Sitzung, Webview, GPU-Prozess, die Dienste je Nutzer —, 7 h Ausfall). Die Klasse: `taskkill /PID n
// /T /F` sammelt die Kinder nach ParentProcessId, und Windows löscht diese Zahl nie, wenn der Elter endet — trägt n die Nummer eines
// TOTEN Elters, fällt dessen ganzer fremder Baum mit (an der Radeon 6.12. 10:15: explorer.exe mit totem Elter, 56 von 365 Prozessen
// mit totem Elter); dazu ein Ziel, das schon endete und dessen Nummer ein anderer trägt (die cmd.exe eines Glieds nach `exit`, vor
// `close`), und nackte Zahlen aus Dateien (nerv.lauf, anazh-besitzer). Band: Microsoft „/T … any child processes which were started
// by it“ (learn.microsoft.com, taskkill) — gelesen wird die Zahl, nie die Herkunft; gitlab-runner #6520 („calls taskkill with a
// free/stale PID randomly killing build processes“, Fix: nur eine PID, die der Läufer gerade besitzt); GNU Emacs bug 2013-12 (ein
// Kind gilt nur, wenn es NACH seinem Elter startete). Hier darum: jede PID trägt ihre Startzeit (`seit`, ms) — gestempelt beim
// Start (`stempel`) oder die eigene (`selbst`); `baumEnde` liest EINEN Schnappschuss (pid · Elter · Startzeit), nimmt die Wurzel nur,
// wenn sie mit dieser Startzeit lebt, ein Kind nur, wenn es nach seinem Elter startete und keine jüngere Nummer dazwischen trat, und
// endet jeden einzeln (nie /T). Leer, 0, ≤ 4, NaN oder ohne Startzeit: harter Fehler statt Schuss.
const cp = require("child_process");

const FENSTER = Object.freeze({ vor: 2000, nach: 15000 }); // die Startzeit eines Kinds liegt nach dem Stempel (vor: die Körnung der Uhren)
const FT_EPOCH = 11644473600000; // FILETIME (100 ns seit 1601) → ms seit 1970

function pruefe(w) {
    if (!w || typeof w !== "object") throw new Error(`baumEnde: kein Prozess (${String(w)}) — eine nackte Zahl endet nie`);
    if (!Number.isInteger(w.pid) || w.pid <= 4) throw new Error(`baumEnde: PID ${String(w.pid)} ist leer, 0 oder ein Prozess des Systems — kein Schuss`); // prettier-ignore
    if (!Number.isFinite(w.seit) && !lebendesKind(w)) throw new Error(`baumEnde: PID ${w.pid} ohne Startzeit — ohne Herkunft endet nichts`);
}
// ein ChildProcess DIESES Prozesses, dessen Ausgang noch nicht kam: libuv hält sein Handle offen, und Windows vergibt eine Nummer nie neu,
// solange ein Handle auf den Prozess offen ist — seine PID ist bewiesen seine (die Startzeit liest dann der Schnappschuss)
const lebendesKind = (w) => typeof w.kill === "function" && w.exitCode === null && w.signalCode === null;
// die Startzeit an ein eben gestartetes Kind (vor dem spawn genommen: `t0`); → das Kind
function stempel(kind, t0) {
    if (kind && !Number.isFinite(kind.seit)) Object.defineProperty(kind, "seit", { value: t0, enumerable: false });
    return kind;
}
const selbst = () => ({ pid: process.pid, seit: Date.now() - process.uptime() * 1000 - FENSTER.vor, selbst: true });

// der Schnappschuss des Geräts: [{ pid, ppid, seit }] — Windows über CIM (Win32_Process: ProcessId, ParentProcessId, CreationDate),
// sonst `ps` (etimes, Körnung 1 s). null, wenn er nicht lesbar ist — dann endet nichts außer einem lebenden direkten Kind
function schnappschuss() {
    if (process.platform === "win32") {
        const ps = "Get-CimInstance Win32_Process -Property ProcessId,ParentProcessId,CreationDate | ForEach-Object { \"$($_.ProcessId) $($_.ParentProcessId) $(if ($_.CreationDate) { $_.CreationDate.ToFileTimeUtc() } else { 0 })\" }"; // prettier-ignore
        const r = cp.spawnSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", ps], { encoding: "utf8", windowsHide: true, maxBuffer: 1 << 24 }); // prettier-ignore
        if (r.status !== 0 || !r.stdout) return null;
        return r.stdout.split(/\r?\n/).map((z) => z.trim().split(/\s+/).map(Number)).filter((z) => z.length === 3 && z.every(Number.isFinite)).map(([pid, ppid, ft]) => ({ pid, ppid, seit: ft > 0 ? ft / 1e4 - FT_EPOCH : 0 })); // prettier-ignore
    }
    const r = cp.spawnSync("ps", ["-A", "-o", "pid=", "-o", "ppid=", "-o", "etimes="], { encoding: "utf8" });
    if (r.status !== 0 || !r.stdout) return null;
    const jetzt = Date.now();
    return r.stdout.split("\n").map((z) => z.trim().split(/\s+/).map(Number)).filter((z) => z.length === 3 && z.every(Number.isFinite)).map(([pid, ppid, e]) => ({ pid, ppid, seit: jetzt - e * 1000 - 1000 })); // prettier-ignore
}

// DIE NACHFAHREN (rein): die Wurzel `w` ({ pid, seit }) und ihre Kinder im Schnappschuss `liste`. Die Wurzel zählt nur, wenn sie mit
// ihrer Startzeit lebt (im Fenster nach dem Stempel); ein Prozess ist Kind eines Knotens, wenn seine Elter-Nummer dessen PID ist, er
// NACH dem Knoten startete und kein anderer Prozess mit dieser Nummer vor ihm (und nach dem Knoten) startete — die Nummer gehörte
// sonst schon einem Fremden. → { wurzel: Eintrag | null, kinder: [Eintrag] } (tiefste zuerst)
function nachfahren(liste, w) {
    pruefe(w);
    const lebend = liste.find((e) => e.pid === w.pid);
    const meine = lebend && lebend.seit >= w.seit - FENSTER.vor && lebend.seit <= w.seit + FENSTER.nach;
    const wurzel = meine ? lebend : null;
    // ein Fremder, der die Nummer jetzt trägt (die Wurzel endete, ihre Nummer kam neu): seine Kinder sind nie unsere
    const fremdeNummer = (k) => liste.find((e) => e.pid === k.pid && e !== k.ein && e.seit > k.seit);
    const kinder = [];
    const gesehen = new Set();
    const knoten = [{ pid: w.pid, seit: wurzel ? wurzel.seit : w.seit, ein: wurzel }];
    while (knoten.length) {
        const k = knoten.shift();
        const fremd = fremdeNummer(k);
        for (const e of liste) {
            if (e.ppid !== k.pid || e === k.ein || gesehen.has(e) || e.pid === process.pid) continue;
            if (e.seit < k.seit) continue; // startete vor dem Knoten: das Kind eines früheren Trägers dieser Nummer (explorer.exe)
            if (fremd && e.seit >= fremd.seit) continue; // startete nach dem Fremden, der die Nummer jetzt trägt
            gesehen.add(e);
            kinder.push(e);
            knoten.push({ pid: e.pid, seit: e.seit, ein: e });
        }
    }
    return { wurzel, kinder: kinder.reverse() };
}

// endet die Wurzel `w` (ein gestempeltes Kind, `selbst()` oder { pid, seit } aus einer Datei mit Startzeit) samt ihren Nachfahren —
// jeden einzeln, nie /T; `selbst` endet nur die Nachfahren (der Aufrufer endet sich mit process.exit). → { geendet: [pid], wurzel }
function baumEnde(w, { liste = null, ende = (pid) => process.kill(pid, "SIGKILL") } = {}) {
    pruefe(w);
    const L = liste || schnappschuss();
    if (L && !Number.isFinite(w.seit)) {
        const e = L.find((x) => x.pid === w.pid);
        if (!e) return { geendet: [], wurzel: false };
        w = { pid: w.pid, seit: e.seit, kill: w.kill, exitCode: w.exitCode, signalCode: w.signalCode };
    }
    // ohne Schnappschuss nur das lebende direkte Kind (ein ChildProcess, dessen Ausgang noch nicht kam: seine Nummer ist noch seine)
    if (!L) {
        const direkt = typeof w.kill === "function" && w.exitCode === null && w.signalCode === null;
        if (direkt) w.kill("SIGKILL");
        return { geendet: direkt ? [w.pid] : [], wurzel: direkt };
    }
    const n = nachfahren(L, w);
    const ziel = [...n.kinder.map((e) => e.pid), ...(n.wurzel && !w.selbst ? [w.pid] : [])];
    const geendet = [];
    for (const pid of ziel)
        try {
            ende(pid);
            geendet.push(pid);
        } catch (e) {
            /* schon fort */
        }
    return { geendet, wurzel: !!n.wurzel };
}

// DER ABGELÖSTE HELFER (die Frist eines Reflexes, der Takt im Schub: sie warten nie auf den Abbruch): die Kinder reisen als
// { pid, seit } an einen eigenen Prozess, der den Schnappschuss liest und dieselbe Regel fährt — ein Kind ohne Stempel reist nie
function baumEndeLos(kinder) {
    const w = kinder.filter((k) => k && Number.isInteger(k.pid) && k.pid > 4 && Number.isFinite(k.seit)).map((k) => ({ pid: k.pid, seit: k.seit }));
    if (!w.length) return 0;
    cp.spawn(process.execPath, [__filename, "--ende", JSON.stringify(w)], { detached: true, stdio: "ignore", windowsHide: true }).unref();
    return w.length;
}

// lebt die PID mit dieser Startzeit? (die Probe einer Datei-Zahl: nerv.lauf, anazh-besitzer) — liest den Schnappschuss
function lebtAls(w, liste = null) {
    try {
        pruefe(w);
    } catch (e) {
        return false;
    }
    const L = liste || schnappschuss();
    return !!(L && nachfahren(L, w).wurzel);
}

// DER SELBSTTEST (Attrappen: synthetische Schnappschüsse und harmlose Kinder `node -e setTimeout`); `mutante` pflanzt den Täter
function baumEndeSelbsttest(mutante = null, { lebend = true } = {}) {
    const f = [];
    const nf = mutante === "ohne-zeit" ? (L, w) => ({ wurzel: L.find((e) => e.pid === w.pid) || null, kinder: L.filter((e) => e.ppid === w.pid) }) : nachfahren; // prettier-ignore
    const T = 1_800_000_000_000;
    // (a) der OMEN-Fall: explorer.exe (pid 12040) trägt den toten Elter 11876; unser Kind bekam die Nummer 11876 — /T nähme explorer
    const L1 = [
        { pid: 12040, ppid: 11876, seit: T - 9e6 }, // explorer, gestartet beim Anmelden
        { pid: 30000, ppid: 12040, seit: T - 8e6 }, // die Claude-App unter explorer
        { pid: 11876, ppid: 500, seit: T + 100 }, // unser Kind (cmd.exe), Stempel T
        { pid: 11900, ppid: 11876, seit: T + 300 }, // sein Glied (node)
    ];
    const a = nf(L1, { pid: 11876, seit: T });
    if (!a.wurzel || a.kinder.map((e) => e.pid).join() !== "11900") f.push(`(a) explorer mit totem Elter fiel mit: ${a.kinder.map((e) => e.pid).join()}`);
    // (b) die Wurzel endete, ihre Nummer trägt ein Fremder: der Fremde und seine Kinder bleiben, unser verwaistes Glied fällt
    const L2 = [
        { pid: 11900, ppid: 11876, seit: T + 300 }, // unser Glied, sein Elter (unsere cmd.exe) ist fort
        { pid: 11876, ppid: 700, seit: T + 60000 }, // ein Fremder mit der Nummer
        { pid: 11950, ppid: 11876, seit: T + 61000 }, // dessen Kind
    ];
    const b = nf(L2, { pid: 11876, seit: T });
    if (b.wurzel || b.kinder.map((e) => e.pid).join() !== "11900") f.push(`(b) die wiederverwendete Nummer: Wurzel ${b.wurzel && b.wurzel.pid}, Kinder ${b.kinder.map((e) => e.pid).join()}`); // prettier-ignore
    // (c) leer, 0, ≤ 4, NaN, ohne Startzeit, eine nackte Zahl: harter Fehler
    const wirft = (x) => {
        try {
            mutante === "ohne-pruefung" ? null : pruefe(x);
            return false;
        } catch (e) {
            return true;
        }
    };
    const schuesse = [undefined, 0, 4, 11876, { pid: 0, seit: T }, { pid: 4, seit: T }, { pid: NaN, seit: T }, { pid: "", seit: T }, { pid: 12040 }];
    const blieb = schuesse.filter((x) => !wirft(x));
    if (blieb.length) f.push(`(c) ohne Fehler blieb: ${blieb.map((x) => JSON.stringify(x === undefined ? "undefined" : x)).join(" · ")}`);
    // (d) am Gerät: ein harmloses Kind (Shell → node) mit Enkel endet ganz, ein Geschwister ohne Stempel bleibt
    if (!mutante && lebend) {
        const zeit = Date.now();
        const kind = stempel(cp.spawn(`"${process.execPath}" -e "require('child_process').spawn(process.execPath,['-e','setTimeout(()=>{},60000)'],{stdio:'ignore'});setTimeout(()=>{},60000)"`, { shell: true, windowsHide: true, stdio: "ignore" }), zeit); // prettier-ignore
        const nachbar = cp.spawn(process.execPath, ["-e", "setTimeout(()=>{},60000)"], { windowsHide: true, stdio: "ignore" });
        for (let i = 0; i < 12; i++) cp.spawnSync(process.execPath, ["-e", "0"]); // das Kind legt seinen Enkel an (gezählte Blicke, ohne Wanduhr)
        const r = baumEnde(kind);
        const L = schnappschuss() || [];
        const lebt = (pid) => L.some((e) => e.pid === pid);
        if (!r.wurzel || r.geendet.length < 3) f.push(`(d) der Baum des Kinds endete nicht ganz: ${JSON.stringify(r)}`);
        if (r.geendet.some(lebt)) f.push(`(d) lebt noch: ${r.geendet.filter(lebt).join()}`);
        if (!lebt(nachbar.pid)) f.push("(d) das Geschwister ohne Stempel fiel mit");
        try {
            nachbar.kill();
        } catch (e) {}
        // (f) der abgelöste Helfer endet ein gestempeltes Kind, ein ungestempeltes reist nie
        const los = stempel(cp.spawn(process.execPath, ["-e", "setTimeout(()=>{},60000)"], { windowsHide: true, stdio: "ignore" }), Date.now());
        const ohne = cp.spawn(process.execPath, ["-e", "setTimeout(()=>{},60000)"], { windowsHide: true, stdio: "ignore" });
        if (baumEndeLos([los, ohne, { pid: 0, seit: 1 }]) !== 1) f.push("(f) der Helfer nahm ein Kind ohne Stempel oder PID 0");
        let tot = false;
        for (let i = 0; i < 400 && !tot; i++) {
            cp.spawnSync(process.execPath, ["-e", "0"]);
            if (i % 40 === 39) tot = !(schnappschuss() || []).some((e) => e.pid === los.pid);
        }
        if (!tot) f.push("(f) der abgelöste Helfer endete das gestempelte Kind nicht");
        try {
            ohne.kill();
        } catch (e) {}
        // (e) ein Kind, das schon endete: seine Nummer endet nie mehr (die Wurzel gilt nicht)
        const z2 = Date.now();
        const kurz = stempel(cp.spawn(process.execPath, ["-e", "0"], { windowsHide: true, stdio: "ignore" }), z2);
        for (let i = 0; i < 30 && kurz.exitCode === null; i++) cp.spawnSync(process.execPath, ["-e", "0"]);
        const e = baumEnde(kurz, { ende: () => f.push("(e) eine geendete Wurzel bekam einen Schuss") });
        if (e.wurzel && kurz.exitCode !== null && !lebt(kurz.pid)) f.push("(e) eine geendete Wurzel galt als lebend");
    }
    return f;
}
module.exports = { baumEnde, baumEndeLos, stempel, selbst, lebtAls, nachfahren, schnappschuss, baumEndeSelbsttest, FENSTER };
if (require.main === module && process.argv[2] === "--ende") {
    const liste = schnappschuss();
    for (const w of JSON.parse(process.argv[3] || "[]"))
        try {
            baumEnde(w, { liste });
        } catch (e) {
            /* ohne Herkunft: kein Schuss */
        }
} else if (require.main === module) {
    const f = baumEndeSelbsttest();
    for (const m of ["ohne-zeit", "ohne-pruefung"]) if (!baumEndeSelbsttest(m).length) f.push(`Mutante ${m} blieb grün`);
    console.log(f.length ? `❌ baum-ende: ${f.join(" · ")}` : "✅ baum-ende: explorer mit totem Elter bleibt, eine wiederverwendete Nummer bleibt, leer/0/≤ 4/ohne Startzeit wirft, ein Kind mit Enkel endet ganz, das Geschwister bleibt; die Mutanten ohne Startzeit und ohne Prüfung fallen"); // prettier-ignore
    process.exit(f.length ? 1 : 0);
}
