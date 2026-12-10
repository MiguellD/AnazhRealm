// speicher-proben.cjs — DIE PROBEN DES SPEICHERS der Werkbank (Domäne Speicher; aus scripts/werkbank.cjs, Decke 4 000 Zeilen).
//
// DER WEG DES SPEICHERS (`werkbank weg`; Preis des Orts, Schnitt 2; Heilung Gegner Gesetz F2, 15.11.): die laufende Sitzung
// (`start --echt --ort wiese`) fährt die Posen der Ratsche (spec/profiband/weg-wiese-radeon.json) und kehrt zur ersten zurück; je
// Pose eingeschwungen, 30 s der Preis-Lauf (`/lauf`), dann zwei GC (`/puffer`) — Heap, VRAM, die Typed-Halter. Die Fahrt geht als
// weg.json nach `datei` und durch H8 (`wegUrteil`: Preis je Pose, Ratsche je Pose, Zuwachs bis zur Rückkehr je Minute, ROT beim
// Pfad des Halters). Bis hier lebte der Erzeuger als ignorierte Datei unter artifacts/, und H8 las nur, was ein Mensch ihm reichte
// (`diag-profiband --weg`). → { text, gruen }
"use strict";
const { fs, path, sleep, jsonLesen, argOpt: opt } = require("./welt-boot.cjs");
const DZ = require("./draw-zaehler.cjs");

// die Schalter des Befehls liest die Probe selbst (`--ratsche` unter spec/profiband/, `--datei` das Ziel): die Werkbank reicht nur
// ihre zwei Rufe — so wächst sie um keinen Befehls-Kopf (Decke 4 000 Zeilen; main + w28-iris-frei + dieser Zweig lagen bei 4 002)
async function wegFahrt({ umstellen, rufe }) {
    const ratsche = jsonLesen(path.join(__dirname, "..", "..", "spec", "profiband", opt("--ratsche") || "weg-wiese-radeon.json"));
    const datei = path.resolve(opt("--datei") || path.join("artifacts", "profiband", "weg.json"));
    const weg = [];
    // der Ort jeder Pose steht in der Ratsche (x, z), nie im Code
    for (const { pose, x, z } of ratsche.posen) {
        if (!Number.isFinite(x) || !Number.isFinite(z))
            return { text: `weg: die Pose ${pose} der Ratsche trägt keinen Ort (x, z)`, gruen: false };
        const t = Date.now();
        await umstellen({ x, z });
        for (let i = 0; i < 90; i++) {
            const e = await rufe("/eval", { code: "return typeof __einschwingOffen === 'function' ? __einschwingOffen(r) : null;" }); // prettier-ignore
            if (!e || !e.ergebnis || !Object.keys(e.ergebnis).length) break;
            await sleep(2000);
        }
        await rufe("/lauf", { sek: 30, ein: 30 });
        const puf = await rufe("/puffer", { top: 12 });
        const h = await rufe("/eval", { code: "return __heapHalter(r, 3).filter(([, b]) => b >= 131072).map(([k, b]) => [k, +(b / 1048576).toFixed(2)]);" }); // prettier-ignore
        weg.push({ pose, x, z, sek: Math.round((Date.now() - t) / 1000), heap_mb: puf.heapMB, vram_mb: puf.vram && puf.vram.mb, halter: h.ergebnis || [] }); // prettier-ignore
        console.log(`${pose}: nach GC Heap ${puf.heapMB} MB · VRAM ${puf.vram && puf.vram.mb} MB`);
    }
    fs.mkdirSync(path.dirname(datei), { recursive: true });
    fs.writeFileSync(datei, JSON.stringify(weg, null, 1));
    const posen = weg.map((p) => ({ pose: p.pose, heapMB: p.heap_mb, halter: p.halter, min: p.sek / 60 }));
    const f = DZ.wegUrteil(posen, ratsche);
    const kopf = `H8 der Weg: ${posen.map((p) => p.pose + " " + p.heapMB + " MB").join(" · ")} — ${datei}`;
    return { text: kopf + f.map((z) => "\n  ❌ H8 " + z).join(""), gruen: !f.length };
}

// DIE RUNDE DES SPEICHERS (`werkbank runde`; Schnitt 2, Auftrag 16.11.): dieselbe Runde zweimal, nach jeder an der START-Pose
// zwei GC (`/puffer`): Heap, `renderer.info.memory.geometries`, der Behälter-Zensus (`__behaelterZensus`) und die Geburt der
// Geometrien (`__geburtLinse`, eingesetzt vor der Start-Lesung). (a) Wiese · Wiese-Ost · Dorf · West · Wiese (die Posen der
// Ratsche des Wegs); (b) Platz → jedes Haus des Start-Dorfs bis zu seiner Stufe 0 → Platz (Genesis, Ego); (reise) Wiese → zwei
// ferne Orte → Wiese, (stadt) dasselbe ab stadt-voll (nur mit `--nur stadt`), die Würfe der Fluss-Probe gelaende.K4#2 (±6 km, je ≥ 1,5 km auseinander, ihre Saat): Runde 1 die ersten
// zwei, Runde 2 die nächsten zwei — was mit dem WEG wächst (die Hydro-Kachel je Ort), wächst von Runde zu Runde. Der Bild-Strom
// zählt je rAF bei laufendem Loop, nie im Umstellen und nie im GC, daneben die längste Aufgabe der Seite (longtask; `langeAufgabeUmstellen` samt dem Umstellen, dem Wieder-Bestellen der Kacheln). Ein Bildpaar
// Start ↔ Rückkehr an derselben Kamera. → { text, gruen }
const BILD_STROM = `window.__rb = { max: 0, n: 0, ueber: 0, lang: 0, langAlle: 0 }; window.__rbZaehlt = false;
try { new PerformanceObserver((l) => { for (const e of l.getEntries()) { const B = window.__rb; if (e.duration > B.langAlle) B.langAlle = e.duration; if (window.__rbZaehlt && e.duration > B.lang) B.lang = e.duration; } }).observe({ type: "longtask" }); } catch (_e) {}
if (!window.__rbAn) { window.__rbAn = 1; let last = 0; const f = (t) => { if (window.__rbZaehlt && last) { const d = t - last, B = window.__rb; B.n++; if (d > B.max) B.max = d; if (d > 100) B.ueber++; } last = window.__rbZaehlt ? t : 0; requestAnimationFrame(f); }; requestAnimationFrame(f); }`;
const EINSCHWINGEN = `__loop(true); window.__rbZaehlt = true; const t0 = performance.now(); const raf = () => new Promise((f) => requestAnimationFrame(f));
for (let k = 0; k < 120 && performance.now() - t0 < 90000; ) { await raf(); const o = typeof __einschwingOffen === "function" ? __einschwingOffen(r) : null; k = o && Object.keys(o).length ? 0 : k + 1; }
for (const t1 = performance.now(); performance.now() - t1 < 5000; ) await raf();
return +((performance.now() - t0) / 1000).toFixed(1);`;
// die Würfe der Fluss-Probe (gelaende.K4#2, `treibtSitzungProbe`): dieselbe Saat, dieselbe Spanne, derselbe Abstand
const REISE = `const z = window.__phytoCore.mulberry32(0x51ed270b), o = [];
for (let v = 0; v < 400 && o.length < 4; v++) { const [x, y] = [z() * 12000 - 6000, z() * 12000 - 6000]; if (!o.some(([a, b]) => Math.hypot(a - x, b - y) < 1500)) o.push([+x.toFixed(1), +y.toFixed(1)]); }
return o;`;
const HALT = `window.__rbZaehlt = false; __loop(false); return window.__rb;`;
const HAEUSER = `const st = r.state, pm = st.playerMesh, raf = () => new Promise((f) => requestAnimationFrame(f));
const stell = (x, y, z) => { pm.position.set(x, y, z); st._fieldVy = 0; if (st.playerVel && st.playerVel.setValue) st.playerVel.setValue(0, 0, 0); if (st._fixedSimPos) st._fixedSimPos.copy(pm.position); };
const zelle = () => ((st.worldMeta && st.worldMeta.settlementCells) || {}).start, takt = window.__anazhAutoSettlement;
__loop(true); window.__rbZaehlt = true; window.__anazhAutoSettlement = true;
for (const t1 = performance.now(); !(zelle() && !r._autoSettlementQueue && !r._stlWegePending) && performance.now() - t1 < 120000; ) await raf();
window.__anazhAutoSettlement = takt;
const c = zelle(), plan = c && r._ortPlaene && r._ortPlaene.get(c.ort);
const slots = ((plan && plan.slots) || []).filter((sl) => /^haus_/.test(r._slotBauplan(sl, r._foundry) || ""));
const H = slots.map((sl) => st.architectures.find((a) => a.tuer && Math.hypot(a.position.x - c.x - sl.x, a.position.z - c.z - sl.z) < 0.05)).filter(Boolean);
const start = pm.position.toArray(); __loop(true); window.__rbZaehlt = true; let stufe0 = 0;
for (const e of H) { stell(e.position.x, e.position.y + 3, e.position.z);
  const l0 = () => e._servedLod === 0 && !!e._hausHuelle && e._hausHuelle.stufe === 0;
  await window.__gebautNach(e, { fertig: l0, bau: () => {}, takt: raf, max: 600 }).catch(() => null); if (l0()) stufe0++; for (let i = 0; i < 30; i++) await raf(); }
stell(start[0], start[1], start[2]); return { slots: slots.length, haeuser: H.length, stufe0 };`;




const FADEN_NAME = new WeakMap();
async function fadenHeap(page, gc = false) {
    const frist = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(() => r(null), ms))]);
    const mb = (u) => (u ? +((u.usedSize + u.backingStorageSize) / 1048576).toFixed(1) : null);
    return Promise.all(
        page.workers().map(async (w) => {
            if (!FADEN_NAME.has(w)) FADEN_NAME.set(w, await frist(w.evaluate(() => self.name).catch(() => null), 1500));
            const u = await frist(w.client.send("Runtime.getHeapUsage").catch(() => null), 1500);
            const o = { name: FADEN_NAME.get(w) || "?", mb: mb(u) };
            if (gc && (await frist(w.client.send("HeapProfiler.collectGarbage").then(() => 1, () => null), 5000)))
                o.gehalten = mb(await frist(w.client.send("Runtime.getHeapUsage").catch(() => null), 1500));
            return o;
        })
    );
}

module.exports = { wegFahrt, fadenHeap };
