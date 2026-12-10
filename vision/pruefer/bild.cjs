// bild.cjs — DAS EINE BILD-WERKZEUG des Blind-Prüfers (R11, 26.11.): Zuschnitt und Normierung auf EIN Pixelmaß, die GESTUFTE STÖRUNG
// (Detail-Verlust · Unschärfe · Tontrennung in 4 Stufen) und der Kontaktbogen — alles auf EINEM 2D-Canvas in der STEHENDEN SEITE EINER
// TÜR (10.12.: kein eigener Browser, kein headless — die Wand verbietet ihn; derselbe Canvas der Seite, die der Meister des Geräts hält,
// je Bild EIN lesender Ruf `/lesen` an der Tür, frei neben jedem Akt, die Welt bleibt unberührt). `oeffne({ port })` → die Griffe.
//
// WARUM: ein Paar aus zwei Quellen verrät seine Herkunft an der Form (Pixelmaß, Kodierer, Rand, Signatur, Schärfe des Skalierers),
// bevor ein Prüfer die Sache ansieht. Jedes Bild eines Blatts läuft darum durch DENSELBEN Weg: `schnitt` je Kante weg (Rand,
// Signatur, Bildunterschrift), Mitte im Seitenmaß des Ziels, optional über EINE gemeinsame Zwischenbreite `vor` (gleiche Schärfe,
// wenn eine Quelle nur klein vorliegt), dann die Stufe der Störung, dann JPEG 0,9 aus demselben Kodierer.
// Die Stufen (bei 480 px Breite): 0 unberührt · 1 leicht · 2 mittel · 3 stark · 4 sehr stark — je Stufe Detail-Verlust (herunter- und
// wieder heraufskaliert um `detail`), Unschärfe (`blur` px) und Tontrennung (`ton` Stufen je Kanal). Die Ordnung ist das Gesetz:
// eine höhere Stufe ist in jedem der drei Maße stärker gestört.
"use strict";
const http = require("http");
const STUFEN = [null, { detail: 1.4, blur: 0.8, ton: 64 }, { detail: 2, blur: 1.6, ton: 32 }, { detail: 3, blur: 2.8, ton: 16 }, { detail: 5, blur: 4.5, ton: 8 }];
const RAND = 20; // Arbeitsrand in px: die Unschärfe blutet an der Kante aus — er fällt bei JEDEM Bild weg, auch bei Stufe 0 (gleiche Geometrie)
const url = (b) => "data:image/" + (b[0] === 0x89 ? "png" : "jpeg") + ";base64," + b.toString("base64");
const puffer = (u) => Buffer.from(u.slice(u.indexOf(",") + 1), "base64");

// ───── die drei Rechnungen IN der Seite (jede eine reine Funktion ihrer Argumente; die Tür ruft sie als Rumpf von `/lesen`) ─────
// ein Bild → JPEG im Maß w×h; o: { w, h, stufe 0–4, schnitt 0…0.2 (Anteil je Kante), vor (Zwischenbreite in px oder 0) }
async function normSeite(u, o, S, P) {
    const img = new Image(); img.src = u; await img.decode();
    const W = o.w + 2 * P, H = o.h + 2 * P, r = W / H;
    let sx = img.naturalWidth * o.schnitt, sy = img.naturalHeight * o.schnitt, sw = img.naturalWidth - 2 * sx, sh = img.naturalHeight - 2 * sy;
    if (sw / sh > r) { const n = sh * r; sx += (sw - n) / 2; sw = n; } else { const n = sw / r; sy += (sh - n) / 2; sh = n; }
    const c = (w, h) => { const k = document.createElement("canvas"); k.width = Math.max(1, Math.round(w)); k.height = Math.max(1, Math.round(h)); const x = k.getContext("2d", { willReadFrequently: true }); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high"; return [k, x]; };
    let [a, x] = c(W, H);
    if (o.vor) { const [v, vx] = c(o.vor, o.vor / r); vx.drawImage(img, sx, sy, sw, sh, 0, 0, v.width, v.height); x.drawImage(v, 0, 0, v.width, v.height, 0, 0, W, H); }
    else x.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
    if (S) {
        if (S.detail > 1) { const [k, kx] = c(W / S.detail, H / S.detail); kx.drawImage(a, 0, 0, k.width, k.height); x.drawImage(k, 0, 0, k.width, k.height, 0, 0, W, H); }
        if (S.blur) { const [k, kx] = c(W, H); kx.filter = "blur(" + S.blur + "px)"; kx.drawImage(a, 0, 0); kx.filter = "none"; a = k; x = kx; }
        if (S.ton < 256) { const d = x.getImageData(0, 0, W, H), q = 255 / (S.ton - 1); for (let i = 0; i < d.data.length; i += 4) for (let j = 0; j < 3; j++) d.data[i + j] = Math.round(Math.round(d.data[i + j] / q) * q); x.putImageData(d, 0, 0); }
    }
    const [z, zx] = c(o.w, o.h);
    zx.drawImage(a, P, P, o.w, o.h, 0, 0, o.w, o.h);
    return z.toDataURL("image/jpeg", 0.9);
}
// der Kontaktbogen: Z [{ u, text }] in `spalten` Spalten, jede Zelle tw×th, die Nummer steht im Bild
async function kontaktSeite(Z, o) {
    const k = document.createElement("canvas"), zeilen = Math.ceil(Z.length / o.spalten);
    k.width = o.spalten * o.tw; k.height = zeilen * o.th;
    const x = k.getContext("2d"); x.fillStyle = "#222"; x.fillRect(0, 0, k.width, k.height); x.imageSmoothingQuality = "high"; x.font = "bold 13px sans-serif";
    for (let i = 0; i < Z.length; i++) {
        const img = new Image(); img.src = Z[i].u; await img.decode();
        const px = (i % o.spalten) * o.tw, py = Math.floor(i / o.spalten) * o.th;
        x.drawImage(img, px + 1, py + 1, o.tw - 2, o.th - 2);
        x.fillStyle = "rgba(0,0,0,0.65)"; x.fillRect(px + 1, py + 1, x.measureText(Z[i].text).width + 8, 17); x.fillStyle = "#fff"; x.fillText(Z[i].text, px + 5, py + 14);
    }
    return k.toDataURL("image/jpeg", 0.8);
}
// die Buntheit eines Bilds (mittlerer Abstand der Kanäle, 0 = schwarz-weiß): ein Schwarz-Weiß-Foto verrät seine Klasse an der Form
async function buntSeite(u) {
    const img = new Image(); img.src = u; await img.decode();
    const k = document.createElement("canvas"); k.width = k.height = 32;
    const x = k.getContext("2d", { willReadFrequently: true }); x.drawImage(img, 0, 0, 32, 32);
    const d = x.getImageData(0, 0, 32, 32).data; let s = 0;
    for (let i = 0; i < d.length; i += 4) s += Math.abs(d[i] - d[i + 1]) + Math.abs(d[i + 1] - d[i + 2]);
    return s / (d.length / 4);
}
// der Rumpf eines lesenden Rufs: die Funktion als Text, ihre Argumente als JSON — die Seite rechnet, die Welt bleibt unberührt
const rumpf = (fn, args) => "return (" + fn.toString() + ")(..." + JSON.stringify(args) + ");";

// EIN lesender Ruf an der Tür (POST /lesen, scripts/lib/werkbank-starte.cjs: frei neben jedem Akt); ein Fehler der Seite endet beim Namen
function lies(port, rufer, code) {
    return new Promise((res, rej) => {
        const req = http.request({ host: "127.0.0.1", port, path: "/lesen", method: "POST", agent: false, headers: { "Content-Type": "application/json", "x-rufer": rufer } }, (r) => {
            let d = "";
            r.on("data", (c) => (d += c));
            r.on("end", () => {
                let j;
                try { j = JSON.parse(d); } catch { return rej(new Error("Tür " + port + " /lesen: keine JSON-Antwort (" + d.slice(0, 120) + ")")); }
                if (!j || j.fehler || !("ergebnis" in j)) return rej(new Error("Tür " + port + " /lesen: " + ((j && j.fehler) || "ohne Ergebnis")));
                res(j.ergebnis);
            });
        });
        req.setTimeout(60000, () => req.destroy(new Error("Tür " + port + " /lesen: keine Antwort in 60 s")));
        req.on("error", (e) => rej(new Error("Tür " + port + " /lesen: " + e.message + " — steht die Seite der Tür (`werkbank.cjs akt --port " + port + "`)?")));
        req.end(JSON.stringify({ code, name: "pruefer-bild" }));
    });
}

// die Griffe am Canvas der Tür `port`; ohne Tür kein Bild — beim Namen, nie ein eigener Browser daneben
async function oeffne(o) {
    const port = +((o && o.port) || 0);
    if (!port) throw new Error("bild.cjs: --port <Tür> fehlt — der Canvas läuft in der stehenden Seite einer Tür (`werkbank.cjs akt`), kein eigener Browser");
    const rufer = (o && o.rufer) || process.env.WERKBANK_AUTOR || "pruefer";
    const ok = await lies(port, rufer, "return typeof document.createElement('canvas').getContext('2d').drawImage === 'function';");
    if (ok !== true) throw new Error("Tür " + port + ": die Seite trägt keinen 2D-Canvas");
    return {
        port,
        norm: async (b, oo) => puffer(await lies(port, rufer, rumpf(normSeite, [url(b), { schnitt: 0.06, vor: 0, stufe: 0, ...oo }, STUFEN[oo.stufe || 0], RAND]))),
        kontakt: async (zellen, oo) => puffer(await lies(port, rufer, rumpf(kontaktSeite, [zellen.map((z) => ({ u: url(z.b), text: z.text })), oo]))),
        bunt: (b) => lies(port, rufer, rumpf(buntSeite, [url(b)])),
        zu: async () => {}, // nichts zu schließen: die Seite gehört dem Meister des Geräts
    };
}
module.exports = { oeffne, STUFEN, rumpf };
