"use strict";
// DIE FAHRT (fahrt1 8.12.; Wort des Schöpfers: „teleportieren über raum und zeit, ferne objekte wie bäume, fahrzeuge und personen, und
// deren bewegungen (und fliessende übergänge beim bewegen, zoomen etc.) fotoserien … sowie prozedurale änderung und verschieben der regler
// zeigen wie gesetze in den übergängen fehlende metaregeln“): EINE Serie über EINE Achse — Achse → Schritte → je Schritt ein Bild und
// die gelesenen Zahlen → je Übergang das Maß der Änderung (ΔBild, ΔZahl) → der SPRUNG beim Namen: ein Übergang, der viel mehr ändert
// als seine Nachbarn, ist die fehlende Meta-Regel des Übergangs. Rein (node, Millisekunden); gelesen vom Studio-Griff (`reihe --fahrt`,
// die Kacheln des Bogens) und vom Welt-Griff (`fahrt`, `reise`). Profis: Houdini Wedge (ein Parameter über n Werte, die Bilder als
// Raster), Unity LOD Group Cross-Fade (Übergang über eine Breite statt Sprung, „popping“ als Fehler), Muybridge 1878 (die Bewegung als
// Serie, 12 Kameras). Der Sprung: Iglewicz & Hoaglin 1993 (NIST e-Handbook 1.3.5.17) — M_i = 0,6745 (x_i − Median) / MAD, |M_i| > 3,5
// ist ein Ausreißer; ein Median, der vom Ausreißer nicht wandert, trägt auch fünf Übergänge.
const zlib = require("zlib");

const FAHRT = Object.freeze({
    grenze: 3.5, // Iglewicz & Hoaglin 1993: |M_i| > 3,5
    k: 0.6745, // das 0,75-Quantil der Normalverteilung: M vergleichbar einem z
    fach: 2, // ein Sprung ändert mindestens das Doppelte dessen, was der Gang seiner Nachbarn an dieser Stelle ändert
    bodenBild: 2, // ΔBild unter 2 Luma (von 255, Mittel über 64 × 36) ist Rauschen der Leinwand, nie ein Sprung
    nMin: 3, // weniger als drei Übergänge tragen kein Urteil
    nMax: 12, // mehr Kacheln als zwölf zeigt kein Bogen lesbar (Muybridge: 12 Kameras)
    weltMax: 8, // in der geteilten Welt höchstens acht Schritte je Fahrt (der Koordinator 8.12.: „höchstens 8 Schritte, zusammen ≤ 30 s Tür“)
    tuerS: 30, // der Deckel der Tür je Fahrt in Sekunden: der nächste Akt geht nur, wenn er im Mittel der gefahrenen noch darunter bleibt
    daumen: [64, 36], // das Maß des Bilds: dasselbe wie „das Bild zeigt nichts“ (STUDIO_RUHE)
    kachelH: 180, // die Höhe einer Kachel im Streifen
});

// DIE ACHSE (rein): „<name>=<von>><bis>:<n>“ — `abstand` (die Kamera auf der Linie Ort → Ziel, n Schritte gleich im Logarithmus),
// `takt` (die Takt-Uhr des Studios in Sekunden: die Bewegung), `regler:<id>` (ein Regler der Hülle über seinen echten Weg), jeder andere
// Name verlangt `--stelle "<code mit x>"`. → { name, art, ziel, von, bis, n, log }
function achse(text) {
    // zwischen von und bis auch „..“, „→“ oder ein Leerzeichen (schnee3 8.12.: `jahr=0 1:8` — ein „>“ ohne Anführung leitet die Shell um)
    const m = /^\s*([\w:.-]+)\s*=\s*(-?\d+(?:\.\d+)?)\s*(?:>|\.\.|→|\s)\s*(-?\d+(?:\.\d+)?)\s*(?::\s*(\d+))?\s*$/.exec(String(text || "").replace(/,(?=\d)/g, "."));
    if (!m) throw new Error(`fahrt: „${text}“ — erwartet <achse>=<von>><bis>:<n>, statt „>“ auch „..“ oder ein Leerzeichen — ein „>“ ohne Anführung leitet die Shell um (abstand=300>2:6 · takt=0>1:6 · regler:alter=0>1:6 · <name>=a>b:n mit --stelle)`); // prettier-ignore
    const [name, von, bis, n] = [m[1], Number(m[2]), Number(m[3]), m[4] == null ? 6 : Number(m[4])];
    if (!(n >= 2 && n <= FAHRT.nMax)) throw new Error(`fahrt ${name}: ${n} Schritte — 2 bis ${FAHRT.nMax}`);
    if (von === bis) throw new Error(`fahrt ${name}: von = bis (${von}) — eine Achse ohne Weg`);
    const art = name === "abstand" ? "abstand" : name === "takt" ? "takt" : /^regler:[\w-]+$/.test(name) ? "regler" : "stelle";
    if (art === "abstand" && !(von > 0 && bis > 0)) throw new Error(`fahrt abstand: ${von} → ${bis} m — beide größer 0`);
    return { name, art, ziel: art === "regler" ? name.slice(7) : null, von, bis, n, log: art === "abstand" };
}

// DIE SCHRITTE (rein): n Werte von → bis, gleich im Logarithmus beim Abstand (300 → 2 m: 300 · 110 · 41 · 15 · 5,5 · 2 — jede
// Verdopplung des Abstands halbiert das Bild, wie die Stufen der Nähe sie schalten), sonst linear
function schritte(a) {
    return Array.from({ length: a.n }, (_, i) => {
        const t = i / (a.n - 1);
        const v = a.log ? Math.exp(Math.log(a.von) + t * (Math.log(a.bis) - Math.log(a.von))) : a.von + t * (a.bis - a.von);
        return a.log ? +v.toFixed(v >= 10 ? 1 : 2) : +v.toFixed(4);
    });
}

// der Ort der Kamera im Abstand d auf der Linie Ziel → Ort (rein): die Richtung der Sicht bleibt, nur die Strecke wandert
function ortImAbstand(ort, ziel, d) {
    const v = [0, 1, 2].map((i) => ort[i] - ziel[i]);
    const l = Math.hypot(...v) || 1;
    return v.map((x, i) => +(ziel[i] + (x / l) * d).toFixed(3));
}

// DAS MASS DES BILDS (rein): ein Bild (RGBA, W × H) → die Luma auf 64 × 36 (Kasten-Mittel), dasselbe Maß wie in der Seite
function daumen(u8, W, H, [w, h] = FAHRT.daumen) {
    const L = new Float32Array(w * h);
    for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
            const [x0, x1, y0, y1] = [Math.floor((x * W) / w), Math.max(Math.floor((x * W) / w) + 1, Math.floor(((x + 1) * W) / w)), Math.floor((y * H) / h), Math.max(Math.floor((y * H) / h) + 1, Math.floor(((y + 1) * H) / h))]; // prettier-ignore
            let s = 0;
            for (let yy = y0; yy < y1; yy++)
                for (let xx = x0; xx < x1; xx++) {
                    const i = 4 * (yy * W + xx);
                    s += 0.2126 * u8[i] + 0.7152 * u8[i + 1] + 0.0722 * u8[i + 2];
                }
            L[y * w + x] = s / ((x1 - x0) * (y1 - y0));
        }
    return L;
}
// ΔBILD (rein): das Mittel von |ΔLuma| zweier Daumen (0 … 255)
function bildDelta(a, b) {
    if (!a || !b || a.length !== b.length || !a.length) return null;
    let s = 0;
    for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]);
    return +(s / a.length).toFixed(2);
}

const median = (v) => {
    const s = [...v].sort((p, q) => p - q);
    return s.length % 2 ? s[s.length >> 1] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};
// DER SPRUNG (rein): ein Übergang springt, wenn er gegen den GANG seiner Nachbarn heraussticht — nie gegen ihr Mittel: ein Wachstum
// (Kitz → Hirsch, gemessen 8.12. Δlänge 0,632 · 0,269 · 0,11 · 0,064 · 0,027 je 0,2 Jahre) ändert anfangs viel und dann immer weniger,
// fließend. Darum im Logarithmus der Änderung (ε = boden, ein Tausendstel des größten) der Gang als Gerade nach Theil-Sen (der Median der
// paarweisen Steigungen, robust gegen den Ausreißer), je Übergang der Rest e_i; M_i = 0,6745 (e_i − Median e) / MAD (Iglewicz & Hoaglin
// 1993), ein Sprung ist M_i > 3,5 UND mindestens das FACHE (2×) seines Gangs UND über dem Gang um ≥ boden. Ist die MAD 0 (die Reihe
// steht und springt einmal), ist M = ∞. → { median, mad, m: [M_i], spruenge: [i], urteil }
function sprung(d, boden = 0) {
    const ok = d.map((x) => typeof x === "number" && Number.isFinite(x) && x >= 0);
    const v = d.filter((_, i) => ok[i]);
    if (v.length < FAHRT.nMin) return { median: null, mad: null, m: d.map(() => null), spruenge: [], urteil: `${v.length} Übergänge — unter ${FAHRT.nMin} kein Urteil` }; // prettier-ignore
    const eps = Math.max(boden, 1e-3 * Math.max(...v), 1e-9);
    const y = d.map((x, i) => (ok[i] ? Math.log(x + eps) : null));
    const idx = y.map((_, i) => i).filter((i) => ok[i]);
    const steig = [];
    for (let p = 0; p < idx.length; p++) for (let q = p + 1; q < idx.length; q++) steig.push((y[idx[q]] - y[idx[p]]) / (idx[q] - idx[p]));
    const b = median(steig), a = median(idx.map((i) => y[i] - b * i)); // prettier-ignore
    const e = y.map((x, i) => (ok[i] ? x - (a + b * i) : null));
    const me = median(idx.map((i) => e[i]));
    const mad = median(idx.map((i) => Math.abs(e[i] - me)));
    const m = e.map((x) => (x == null ? null : mad > 1e-9 ? +((FAHRT.k * (x - me)) / mad).toFixed(2) : x - me > 1e-9 ? Infinity : 0));
    const gang = (i) => Math.exp(a + b * i) - eps;
    const spruenge = m.map((x, i) => (x != null && x > FAHRT.grenze && e[i] - me >= Math.log(FAHRT.fach) && d[i] - gang(i) >= boden ? i : -1)).filter((i) => i >= 0); // prettier-ignore
    return { median: +median(v).toFixed(3), mad: +mad.toFixed(3), m, spruenge, urteil: spruenge.length ? `${spruenge.length} Sprung` : "fließend" };
}

// DIE FAHRT (rein): Achse, Werte, je Schritt ein Daumen (oder null) und die gelesenen Zahlen { name: zahl } → je Übergang ΔBild und
// ΔZahl, die Sprünge je Maß, die Zeile. → { achse, werte, dBild, sBild, dZahl: { k: [..] }, sZahl: { k: sprung }, spruenge, zeile }
function fahrtMass(a, werte, daumen = [], zahlen = []) {
    const dBild = werte.slice(1).map((_, i) => bildDelta(daumen[i], daumen[i + 1]));
    const sBild = sprung(dBild, FAHRT.bodenBild);
    const namen = [...new Set(zahlen.flatMap((z) => Object.keys(z || {}).filter((k) => typeof (z || {})[k] === "number")))];
    const dZahl = Object.fromEntries(namen.map((k) => [k, werte.slice(1).map((_, i) => { const p = (zahlen[i] || {})[k], q = (zahlen[i + 1] || {})[k]; return typeof p === "number" && typeof q === "number" ? +Math.abs(q - p).toFixed(4) : null; })])); // prettier-ignore
    const sZahl = Object.fromEntries(namen.map((k) => [k, sprung(dZahl[k])]));
    const wo = (i) => `${a.name} ${werte[i]} → ${werte[i + 1]}`;
    const spruenge = [
        ...sBild.spruenge.map((i) => ({ i, mass: "ΔBild", d: dBild[i], m: sBild.m[i], wo: wo(i) })),
        ...namen.flatMap((k) => sZahl[k].spruenge.map((i) => ({ i, mass: `Δ${k}`, d: dZahl[k][i], m: sZahl[k].m[i], wo: wo(i) }))),
    ];
    const mz = (x) => (x === Infinity ? "∞" : x);
    // STUMM: die Achse ging, das Bild nicht — jeder Übergang unter dem Boden des Bilds; das Urteil „fließend“ wäre dort falsch (fahrt1 R2:
    // Tempo v̂ 0 → 3 am Wolf des Studios bei stehendem Takt, ΔBild 0,09–0,18; mit gangTempo(1) im --nach fährt takt 0 → 1,2 ΔBild 4,11 … 0,63)
    const gemessen = dBild.filter((x) => x != null);
    const stumm = gemessen.length > 0 && gemessen.every((x) => x < FAHRT.bodenBild) && !spruenge.length;
    const urteil = spruenge.length ? `${spruenge.length} SPRUNG: ${spruenge.map((s) => `${s.mass} ${s.d} bei ${s.wo} (M ${mz(s.m)} > ${FAHRT.grenze})`).join(" · ")} — die fehlende Meta-Regel des Übergangs` : stumm ? `STUMM: die Achse erreicht das Bild nicht (jedes ΔBild < ${FAHRT.bodenBild})${a.art === "regler" ? " — wirkt der Regler erst in der Bewegung (Gang, Wind), stelle ihn im --nach und fahre takt" : ""}` : sBild.median == null ? sBild.urteil : "fließend, kein Sprung"; // prettier-ignore
    const zeile = `FAHRT ${a.name} ${a.von} → ${a.bis} · ${werte.length} Schritte${a.log ? " (log)" : ""} · ΔBild ${dBild.map((x) => (x == null ? "—" : x)).join(" · ")} (Median ${sBild.median ?? "—"}) · ${urteil}`; // prettier-ignore
    return { achse: a, werte, dBild, sBild, dZahl, sZahl, spruenge, stumm, zeile };
}

// DER STREIFEN (rein, für die Welt ohne Seite): Bilder (RGBA) nebeneinander in gleicher Höhe, ein Sprung rot umrandet (die Kachel NACH
// dem Übergang) → PNG. Die Zahlen stehen in der Zeile und im Blatt daneben (`.json`), nie als Schrift im Bild
function streifen(bilder, rot = new Set(), h = FAHRT.kachelH) {
    const RAND = 6;
    const ws = bilder.map((b) => (b ? Math.max(1, Math.round((b.W * h) / b.H)) : Math.round(h * 1.78)));
    const W = ws.reduce((s, w) => s + w + RAND, RAND), H = h + 2 * RAND; // prettier-ignore
    const u8 = new Uint8Array(W * H * 3).fill(17);
    let x0 = RAND;
    bilder.forEach((b, j) => {
        const w = ws[j];
        for (let y = 0; y < h; y++)
            for (let x = 0; x < w; x++) {
                const o = 3 * ((y + RAND) * W + x0 + x);
                const rand = rot.has(j) && (x < 4 || y < 4 || x >= w - 4 || y >= h - 4);
                if (rand) (u8[o] = 240), (u8[o + 1] = 60), (u8[o + 2] = 60);
                else if (b) {
                    const i = 4 * (Math.min(b.H - 1, Math.floor((y * b.H) / h)) * b.W + Math.min(b.W - 1, Math.floor((x * b.W) / w)));
                    (u8[o] = b.u8[i]), (u8[o + 1] = b.u8[i + 1]), (u8[o + 2] = b.u8[i + 2]);
                } else (u8[o] = 90), (u8[o + 1] = 30), (u8[o + 2] = 30);
            }
        x0 += w + RAND;
    });
    return pngRgb(u8, W, H);
}
// PNG schreiben (rein, nur zlib): RGB 8 Bit, Filter 0
const CRC = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
        let c = n;
        for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
        t[n] = c >>> 0;
    }
    return t;
})();
function pngRgb(u8, W, H) {
    const crc = (b) => {
        let c = 0xffffffff;
        for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8);
        return (c ^ 0xffffffff) >>> 0;
    };
    const stueck = (art, d) => {
        const l = Buffer.alloc(4), k = Buffer.from(art, "ascii"), c = Buffer.alloc(4); // prettier-ignore
        l.writeUInt32BE(d.length);
        c.writeUInt32BE(crc(Buffer.concat([k, d])));
        return Buffer.concat([l, k, d, c]);
    };
    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(W, 0);
    ihdr.writeUInt32BE(H, 4);
    ihdr[8] = 8;
    ihdr[9] = 2;
    const roh = Buffer.alloc(H * (3 * W + 1));
    for (let y = 0; y < H; y++) Buffer.from(u8.buffer, u8.byteOffset + y * 3 * W, 3 * W).copy(roh, y * (3 * W + 1) + 1);
    return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), stueck("IHDR", ihdr), stueck("IDAT", zlib.deflateSync(roh)), stueck("IEND", Buffer.alloc(0))]); // prettier-ignore
}

function fahrtSelbsttest() {
    const f = [];
    const a = achse("abstand=300>2:6");
    const w = schritte(a);
    if (w[0] !== 300 || w[5] !== 2 || !(w[2] > 35 && w[2] < 45)) f.push(`schritte abstand log: ${w}`);
    if (schritte(achse("regler:alter=0>1:5")).join() !== "0,0.25,0.5,0.75,1") f.push("schritte linear");
    if (achse("regler:alter=0>1:5").ziel !== "alter" || achse("takt=0>2:4").art !== "takt" || achse("jahr=0>1").art !== "stelle") f.push("achse: Art falsch");
    for (const t of ["jahr=0 1:8", "jahr=0..1:8", "jahr=0→1:8", "jahr=0,5>1:8"]) if (achse(t).n !== 8 || achse(t).bis !== 1) f.push(`achse: „${t}“ liest sich nicht (der Trenner ohne Shell-Falle)`);
    for (const t of ["abstand=0>2:4", "x=1>1:4", "x=0>1:30", "x"]) {
        try {
            achse(t);
            f.push(`achse „${t}“ nimmt an`);
        } catch {}
    }
    const o = ortImAbstand([0, 0, 10], [0, 0, 0], 2);
    if (o.join() !== "0,0,2") f.push(`ortImAbstand: ${o}`);
    // die Serie, die fließt, und die, die einmal springt (Kitz → Hirsch: der Leib wechselt die Stufe zwischen 0,4 und 0,6)
    if (sprung([1, 1.2, 0.9, 1.1, 1]).spruenge.length) f.push("sprung: die fließende Reihe springt");
    const s = sprung([1, 1.2, 14, 1.1, 0.9], FAHRT.bodenBild);
    if (s.spruenge.join() !== "2" || !(s.m[2] > 3.5)) f.push(`sprung: ${JSON.stringify(s)}`);
    if (sprung([0, 0, 0, 5, 0]).spruenge.join() !== "3") f.push("sprung bei MAD 0 verpasst");
    if (sprung([0.5, 0.5, 1.6, 0.5], FAHRT.bodenBild).spruenge.length) f.push("sprung unter dem Boden des Bilds");
    if (sprung([1, 2]).spruenge.length || sprung([1, 2]).median !== null) f.push("zwei Übergänge urteilen");
    // das Wachstum fließt (gemessen 8.12., Kitz → Hirsch je 0,2 Jahre): viel, dann immer weniger — kein Sprung
    const wuchs = [0.632, 0.269, 0.11, 0.064, 0.027];
    if (sprung(wuchs).spruenge.length) f.push(`sprung: das Wachstum springt (${JSON.stringify(sprung(wuchs).m)})`);
    if (sprung([2, 4, 8, 40, 32]).spruenge.join() !== "3") f.push(`sprung im Gang verpasst: ${JSON.stringify(sprung([2, 4, 8, 40, 32]))}`);
    // die MUTANTEN: das Mittel statt des Medians (der Ausreißer zieht das Maß, der Sprung verschwindet) und der Median ohne Gang (das
    // Wachstum springt) — der Test sieht beide
    const mut = (d) => { const mu = d.reduce((p, q) => p + q, 0) / d.length, sd = Math.sqrt(d.reduce((p, q) => p + (q - mu) ** 2, 0) / d.length); return d.map((x) => (x - mu) / sd).filter((z) => z > 3.5).length; }; // prettier-ignore
    if (mut([1, 1.2, 14, 1.1, 0.9]) !== 0) f.push("MUTANTE (Mittel und σ) sieht den Sprung — der Test prüft den Median nicht");
    const ohneGang = (d) => { const md = median(d), mad = median(d.map((x) => Math.abs(x - md))); return d.filter((x) => (FAHRT.k * (x - md)) / mad > FAHRT.grenze).length; }; // prettier-ignore
    if (!ohneGang(wuchs)) f.push("MUTANTE (Median ohne Gang) lässt das Wachstum fließen — der Fall prüft den Gang nicht");
    const L1 = daumen(new Uint8Array(4 * 8 * 8).fill(100), 8, 8, [4, 2]);
    const L2 = daumen(new Uint8Array(4 * 8 * 8).fill(110), 8, 8, [4, 2]);
    if (bildDelta(L1, L2) !== 10) f.push(`bildDelta: ${bildDelta(L1, L2)}`);
    const fm = fahrtMass(achse("regler:alter=0>1:6"), [0, 0.2, 0.4, 0.6, 0.8, 1], [L1, L1, L1, L2, L2, L2], [{ dreiecke: 10 }, { dreiecke: 10 }, { dreiecke: 10 }, { dreiecke: 900 }, { dreiecke: 900 }, { dreiecke: 900 }]); // prettier-ignore
    if (fm.spruenge.length !== 2 || !/SPRUNG/.test(fm.zeile) || !/0\.4 → 0\.6/.test(fm.zeile)) f.push(`fahrtMass: ${fm.zeile}`);
    // die stumme Achse (das Tempo am stehenden Wolf): jedes ΔBild unter dem Boden heißt STUMM, nie „fließend“
    const L3 = daumen(new Uint8Array(4 * 8 * 8).fill(101), 8, 8, [4, 2]);
    const st = fahrtMass(achse("regler:tempo=0>3:4"), [0, 1, 2, 3], [L1, L3, L1, L3]);
    if (!st.stumm || !/STUMM/.test(st.zeile) || /fließend/.test(st.zeile) || fm.stumm) f.push(`die stumme Achse: ${st.zeile}`);
    const p = streifen([{ W: 2, H: 2, u8: new Uint8Array(16).fill(200) }, null], new Set([0]), 10);
    const b = require("./abnahme-urteil.cjs").pngLesen(p);
    if (!(b.W > 20 && b.H === 22) || b.u8[4 * (6 * b.W + 6)] !== 240) f.push(`streifen: ${b.W}×${b.H}, Rand ${b.u8[4 * (6 * b.W + 6)]}`);
    return f;
}

module.exports = { FAHRT, achse, schritte, ortImAbstand, daumen, bildDelta, sprung, fahrtMass, streifen, pngRgb, fahrtSelbsttest };
