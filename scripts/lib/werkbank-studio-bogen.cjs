"use strict";
// werkbank-studio-bogen.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): STUDIO_BOGEN · studioWeltZeilen · STUDIO_WELT_WARTE_MS · studioWeltPlan · STUDIO_REITER · studioWeltAkt
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
let { Absage, RB_LIB, STAMM_BUCH, klonWert, opt, path, sprossenWechsel, stimmeNeu, stromDerTuer, studioCode } = WERKBANK_NAMEN; // prettier-ignore

const STUDIO_CODE = studioCode();
// die Pose aus dem Ruf: „x,y,z“ → [x, y, z] (drei endliche Zahlen) oder ein Fehler beim Namen
function studioDrei(wort, was) {
    const v = String(wort).split(",").map(Number);
    if (v.length !== 3 || !v.every(Number.isFinite)) throw new Absage(`studio: ${was} erwartet x,y,z in Metern — „${wort}“`);
    return v;
}
// DIE HAUPTWERKBANK DES GERÄTS (die Tür, an deren Browser der Slave hängt): `--meister <tür>`, sonst `git config werkbank.welt` (die Folge
// schreibt sie, alle Bäume des Klons lesen sie) — keine Vorgabe, kein Rückfall auf einen eigenen Browser
function studioMeister() {
    const t = String(opt("--meister", "") || klonWert("werkbank.welt"));
    if (!/^\d+$/.test(t)) throw new Absage("studio: dieses Gerät nennt keine Hauptwerkbank (`git config werkbank.welt` leer, kein `--meister <tür>`) — sie steht mit `node scripts/werkbank.cjs start --echt --port 4496`"); // prettier-ignore
    return Number(t);
}
// DER IMPULS ZUM MEISTER (Schöpfer 3.12.: „sie pushen ihre änderung zum master, er erkennt ob es mutanten gibt, ungewollte verletzung
// bei der neuen bindung, ein impuls durch die geänderten verlinkungen“ · 5.12.: „wieso nicht echtzeit“): nach jedem Zug des Slaves gehen
// die geänderten Bücher der Welt über die EINE Naht `/probe` der Hauptwerkbank — Texte aus diesem Baum → heißer Tausch → der innere
// Akt der Reihe (`--welt`) → der Stand des Kopfs zurück im `finally` —, die Antwort steht im Blatt des Zugs. Profis: Vite HMR
// (vite.dev/guide/api-hmr) tauscht, was eine Grenze annimmt, und lädt laut ganz neu, was `decline()` sagt — hier: ein Kern, ein Buch des
// Stamms oder der Wurzel tauschen heiß — ob ein Kern dabei am Ort ankäme, urteilt die Probe über DIESE Änderung (`kernUrteil`, fluss 19;
// sie sagt laut ab, VOR jedem Griff), nie eine Liste der Zeilen (fluss 20: `kernAmOrt` las das Feld `amOrt`, das keine Zeile mehr
// trägt, und fiel still leer); ein kaltes Buch (`kaltBuecher`, ein Skript, das nur mit der Seite lädt) geht nur auf Zuruf; was die Welt
// nicht liest, geht nie. Band: Speichern → Urteil der Welt ≤ 10 s (Nielsen 1993, die Grenze, an der der Autor bei seiner Aufgabe
// bleibt; BILD_FRIST_MS)
const STUDIO_WELT_WARTE_MS = 20000; // so lange wartet ein Impuls auf eine Tür, die ein anderer Akt hält — dann laut ausgelassen
// WELCHE BÜCHER GEHEN (rein): K = { manifest, wurzel (Bücher der Wurzel + Faden), kalt (`kaltBuecher`), seite (jedes Skript von
// index.html) } → { geht, zuruf: [{ d, grund, kalt }], ohne } — `kalt` geht auch von Hand nie (der Tausch spräche einen Bruch)
function studioWeltPlan(dateien, K) {
    const o = { geht: [], zuruf: [], ohne: [] };
    for (const d of dateien) {
        const z = K.manifest.find((c) => c.scripts.includes(d));
        if (d === "cores.manifest.json") o.geht.push(d);
        else if (z) o.geht.push(d);
        else if (K.kalt.includes(d)) o.zuruf.push({ d, grund: "tauscht nur kalt (die Naht des Tauschs)", kalt: true });
        else if (STAMM_BUCH.test(d) || K.wurzel.includes(d)) o.geht.push(d);
        // ein Teil der Seite, der heiß tauscht (`seitenTeile`, fluss 23): die Studio-Seite, die die Welt lädt, der Prozessor des Klangs
        else if ((K.teil || []).some((re) => re.test(d)) && (K.seite.includes(d) || !/^worlds\//.test(d))) o.geht.push(d);
        else if (d === "index.html" || K.seite.includes(d)) o.zuruf.push({ d, grund: "lädt nur mit der Seite (kein Buch des heißen Tauschs)", kalt: true }); // prettier-ignore
        else o.ohne.push(d);
    }
    return o;
}
// DER INNERE AKT DER REIHE (rein): `--welt "eval <code>"` · `"bild px py pz lx ly lz"` (das Bild der Welt → Spalte WELT, `datei`) ·
// `"stimme"` (nur Bruch-Buch, Wurf, Sprossen, Bildzeit) → der `innen` der Naht `/probe`
function studioWeltAkt(text, datei) {
    const t = String(text || "").trim();
    const art = t.split(/\s+/)[0];
    const rest = t.slice(art.length).trim();
    if (art === "stimme" && !rest) return null;
    if (art === "eval" && rest) return { weg: "/eval", last: { code: rest, name: "studio-welt" } };
    if (art === "bild") {
        const v = rest.split(/[\s,]+/).filter(Boolean).map(Number);
        if (v.length !== 6 || !v.every(Number.isFinite)) throw new Absage(`studio reihe --welt bild: sechs Zahlen px py pz lx ly lz — „${rest}“`);
        return { weg: "/bild", last: { px: v[0], py: v[1], pz: v[2], lx: v[3], ly: v[4], lz: v[5], datei, w: 640, h: 360 } };
    }
    throw new Absage(`studio reihe --welt: „${t}“ — eval <code> · bild px py pz lx ly lz · stimme`);
}
// DIE ZEILEN DER WELT (rein, wie der Rufer `probe`): Kopf, Tausch, Bildzeit, jede gekippte Sprosse, jede NEUE Bruch-Zeile ROT, der Akt
function studioWeltZeilen(a, art, meister, kann = null) {
    const v = a.vorher || {}, n = a.nachher || null; // prettier-ignore
    const strom = n ? stromDerTuer(v, n, kann) : null;
    const neu = n ? [...stimmeNeu({ bruch: [], ...v }, { bruch: [], ...n }), ...strom.rot] : [];
    const imAkt = a.innen && a.innen.fehler;
    const rot = !!(a.fehler || a.rueckRot || neu.length || imAkt);
    const z = [{ text: `WELT :${meister} ${rot ? "ROT" : "GRÜN"} · Kopf ${a.kopf || "?"} · getauscht ${(a.tausch || []).join(" · ") || "nichts"} · zurück ${(a.zurueck || []).join(" · ") || "nichts"} · ${a.probeMs} ms im Akt${n ? ` · Bildzeit ${v.ms} → ${n.ms} ms` : ""}`, rot }]; // prettier-ignore
    for (const s of strom ? strom.zeilen : []) z.push({ text: "  " + s, rot: false });
    for (const s of n ? sprossenWechsel(v.sprossen || [], n.sprossen || []) : []) z.push({ text: "  " + s, rot: /→ ROT/.test(s) });
    for (const b of neu) z.push({ text: "  ROT " + String(b).split("\n")[0].slice(0, 300), rot: true });
    if (a.innen && !imAkt) z.push({ text: `  ${art}: ${JSON.stringify(a.innen.ergebnis !== undefined ? a.innen.ergebnis : a.innen.datei || "").slice(0, 300)}`, rot: false }); // prettier-ignore
    if (imAkt) z.push({ text: "  ROT im Akt: " + String(imAkt).slice(0, 300), rot: true });
    if (a.fehler) z.push({ text: "  ROT " + String(a.fehler).slice(0, 300), rot: true });
    if (a.rueckRot) z.push({ text: "  ROT " + String(a.rueckRot).slice(0, 300), rot: true });
    if (a.amOrt) z.push({ text: "  am Ort neu angekommen: " + a.amOrt.join(" · "), rot: false });
    return { zeilen: z, rot };
}
// DER BOGEN (eine Funktion der Seite des Slaves, kein Bild-Werkzeug, kein zweiter Browser): je Reihe die Zellen (Vorher · Nachher ·
// Referenz oder Studio · Referenz) in gleicher Höhe, jede mit ihrem Titel, darunter die Zeilen; ROT steht rot. Eine Zelle ist eine
// Sicht dieses Zugs (`sicht`: die Leinwand, die STUDIO_POSE mit `merke` in der Seite ließ) oder ein Bild als base64 (über
// `createImageBitmap(Blob)` gelesen — die CSP der Studios lässt `fetch(data:)` nicht zu); `merke: <name>` gibt die Zelle in ihrer
// Bogen-Größe als JPEG zurück (Vorher und Referenz reisen so ab dem zweiten Zug klein). → { bild (base64), gemerkt: { name: base64 } }
async function STUDIO_BOGEN({ reihen, zeilen, hoehe, art = "image/png", breite = 640 }, K) {
    const b64 = async (blob) => {
        const u = new Uint8Array(await blob.arrayBuffer());
        let s = "";
        for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
        return btoa(s);
    };
    const lies = (z) => {
        if (z && z.sicht) return (window.__studioSicht || {})[z.sicht] || null;
        if (!z || !z.b64) return null;
        const s = atob(z.b64), u = new Uint8Array(s.length); // prettier-ignore
        for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
        return createImageBitmap(new Blob([u], { type: z.art || "image/png" }));
    };
    const bm = [];
    for (const r of reihen) bm.push(await Promise.all(r.zellen.map(lies)));
    // DAS KORN IM FELD (relief8, Werk und Foto mit EINEM Maß, Schöpfer: Boden gegen ein Foto statt gegen ein Gefühl): das Rechteck
    // f (Bruchteile des Bilds) in der Größe seiner Zelle im Bogen (Vorher, Nachher und Referenz gleich, ob Leinwand oder gemerkt) nach CIELAB (D65); L* vom Gefälle des Lichts befreit (minus
    // sein Mittel über ein Drittel der Feldhöhe), dann Otsu (1979) in zwei Klassen. Das KORN ist die kleinere Klasse: ihr Anteil
    // (Delesse 1847: Fläche = Volumen), ΔE76 und ΔL* ihres Mittels gegen das der Matrix (10 L* ≈ eine Munsell-Stufe Value), und je
    // Korn ≥ 20 px (4-Nachbarn) die Streckung √(λ1/λ2) der zweiten Momente und die Rundheit 4πA/P² (P = Kanten × π/4, Kreis 1,
    // Quadrat 0,79) als Median; dazu die Streuung σ der Buntheit C* im ganzen Feld. → { anteil, hell, dE, dL, sdC, streckung, rund, n }
    const kornMass = (b, f, bw, bh) => {
        const sx = f[0] * b.width, sy = f[1] * b.height, sw = (f[2] - f[0]) * b.width, sh = (f[3] - f[1]) * b.height; // prettier-ignore
        const w = Math.max(8, Math.round((f[2] - f[0]) * bw)), h = Math.max(8, Math.round((f[3] - f[1]) * bh)); // prettier-ignore
        const k = new OffscreenCanvas(w, h), kg = k.getContext("2d"); // prettier-ignore
        kg.imageSmoothingQuality = "high"; // dieselbe Filterung, ob das Bild groß (Leinwand, Foto) oder gemerkt kommt
        kg.drawImage(b, sx, sy, sw, sh, 0, 0, w, h);
        const d = kg.getImageData(0, 0, w, h).data, n = w * h; // prettier-ignore
        const lin = (c) => ((c /= 255) <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
        const fl = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
        const L = new Float32Array(n), A = new Float32Array(n), B = new Float32Array(n); // prettier-ignore
        for (let i = 0; i < n; i++) {
            const r = lin(d[4 * i]), g = lin(d[4 * i + 1]), bl = lin(d[4 * i + 2]); // prettier-ignore
            const X = fl((0.4124 * r + 0.3576 * g + 0.1805 * bl) / 0.95047), Y = fl(0.2126 * r + 0.7152 * g + 0.0722 * bl), Z = fl((0.0193 * r + 0.1192 * g + 0.9505 * bl) / 1.08883); // prettier-ignore
            (L[i] = 116 * Y - 16), (A[i] = 500 * (X - Y)), (B[i] = 200 * (Y - Z));
        }
        // das Gefälle: L* minus sein Kasten-Mittel (Integralbild), Radius ein Drittel der Feldhöhe
        const I = new Float64Array((w + 1) * (h + 1));
        for (let y = 0; y < h; y++) for (let x = 0, z = 0; x < w; x++) (z += L[y * w + x]), (I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + z); // prettier-ignore
        const R = Math.max(4, Math.round(h / 3));
        let mu = 0;
        for (let i = 0; i < n; i++) mu += L[i] / n;
        const Q = new Float32Array(n);
        let [lo, hi] = [Infinity, -Infinity];
        for (let y = 0; y < h; y++)
            for (let x = 0; x < w; x++) {
                const x0 = Math.max(0, x - R), x1 = Math.min(w, x + R + 1), y0 = Math.max(0, y - R), y1 = Math.min(h, y + R + 1); // prettier-ignore
                const m = (I[y1 * (w + 1) + x1] - I[y0 * (w + 1) + x1] - I[y1 * (w + 1) + x0] + I[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0)); // prettier-ignore
                const q = (Q[y * w + x] = L[y * w + x] - m + mu);
                (lo = Math.min(lo, q)), (hi = Math.max(hi, q));
            }
        // Otsu über 256 Fächer
        const hist = new Float64Array(256), fach = (q) => Math.min(255, Math.floor(((q - lo) / Math.max(hi - lo, 1e-6)) * 256)); // prettier-ignore
        for (let i = 0; i < n; i++) hist[fach(Q[i])]++;
        let [sum, sumB, wB, best, cut] = [0, 0, 0, -1, 128];
        for (let i = 0; i < 256; i++) sum += i * hist[i];
        for (let t = 0; t < 256; t++) {
            wB += hist[t];
            if (!wB || wB === n) continue;
            sumB += t * hist[t];
            const mB = sumB / wB, mF = (sum - sumB) / (n - wB), v = wB * (n - wB) * (mB - mF) ** 2; // prettier-ignore
            if (v > best) (best = v), (cut = t);
        }
        const oben = new Uint8Array(n);
        let nO = 0;
        for (let i = 0; i < n; i++) nO += oben[i] = fach(Q[i]) > cut ? 1 : 0;
        const hell = nO <= n - nO, korn = hell ? 1 : 0; // prettier-ignore
        const m = [[0, 0, 0, 0], [0, 0, 0, 0]]; // prettier-ignore
        for (let i = 0; i < n; i++) {
            const c = m[oben[i] === korn ? 1 : 0];
            (c[0] += L[i]), (c[1] += A[i]), (c[2] += B[i]), c[3]++;
        }
        const [mk, mm] = [m[1].map((v, j) => (j < 3 ? v / Math.max(m[1][3], 1) : v)), m[0].map((v, j) => (j < 3 ? v / Math.max(m[0][3], 1) : v))]; // prettier-ignore
        // die Körner: Flutfüllung je Komponente, Momente und Kanten
        const lab = new Int32Array(n).fill(-1), stapel = new Int32Array(n), str = [], rund = []; // prettier-ignore
        for (let i0 = 0; i0 < n; i0++) {
            if (oben[i0] !== korn || lab[i0] >= 0) continue;
            let [top, a, sxx, syy, sxy, mx, my, kant] = [0, 0, 0, 0, 0, 0, 0, 0];
            (stapel[top++] = i0), (lab[i0] = i0);
            while (top) {
                const i = stapel[--top], x = i % w, y = (i - x) / w; // prettier-ignore
                a++, (mx += x), (my += y), (sxx += x * x), (syy += y * y), (sxy += x * y);
                for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { // prettier-ignore
                    const X = x + dx, Y = y + dy, j = Y * w + X; // prettier-ignore
                    if (X < 0 || Y < 0 || X >= w || Y >= h || oben[j] !== korn) kant++;
                    else if (lab[j] < 0) (lab[j] = i0), (stapel[top++] = j);
                }
            }
            if (a < 20) continue;
            (mx /= a), (my /= a);
            const cxx = sxx / a - mx * mx, cyy = syy / a - my * my, cxy = sxy / a - mx * my; // prettier-ignore
            const tr = (cxx + cyy) / 2, dt = Math.sqrt(((cxx - cyy) / 2) ** 2 + cxy * cxy); // prettier-ignore
            str.push(Math.sqrt((tr + dt) / Math.max(tr - dt, 1e-3)));
            rund.push(Math.min(1, (4 * Math.PI * a) / (kant * Math.PI / 4) ** 2)); // prettier-ignore
        }
        const med = (v) => (v.length ? v.sort((p, q) => p - q)[v.length >> 1] : null);
        const r2 = (v) => (v == null ? null : +v.toFixed(2));
        // die Streuung der Buntheit C* im Feld: grauer Stein in ockerfarbener Matrix streut weit, verwitterter Stein in seiner Erde eng
        let [c1, c2] = [0, 0];
        for (let i = 0; i < n; i++) (c1 += Math.hypot(A[i], B[i]) / n), (c2 += (A[i] * A[i] + B[i] * B[i]) / n);
        return {
            anteil: +((100 * m[1][3]) / n).toFixed(1),
            sdC: +Math.sqrt(Math.max(0, c2 - c1 * c1)).toFixed(1),
            hell,
            dE: +Math.hypot(mk[0] - mm[0], mk[1] - mm[1], mk[2] - mm[2]).toFixed(1),
            dL: +(mk[0] - mm[0]).toFixed(1),
            streckung: r2(med(str)),
            rund: r2(med(rund)),
            n: str.length,
            // das Wort same.massstab.nahe#1: der Anteil der Leistung von L* über 20 Zyklen je Feldbreite (`spektrumUeber`, Kern des Bogens)
            e20: K && K.spektrumUeber ? +(100 * K.spektrumUeber(L, w, h, 20)).toFixed(1) : null,
            // DER TON DES FELDS (platz1 B9): das Mittel L*a*b* aller Pixel — die Zelle des Werks nennt ihn gegen das Feld der Referenz in
            // CIEDE2000 (`dE00`, Sharma u. a. 2005; Hardeberg 2001: unter 3 kaum, 3–6 annehmbar, darüber ein anderer Ton)
            ton: [0, 1, 2].map((j) => { const X = [L, A, B][j]; let s = 0; for (let i = 0; i < n; i++) s += X[i]; return s / Math.max(n, 1); }), // prettier-ignore
        };
    };
    // je Reihe und Feld das Maß der Referenz zuerst (ihr E20 ist der Nenner des Worts in jeder Zelle des Werks), gemerkt je Zelle
    const kornMerk = new Map();
    const kornAn = (i, j, q, b, f, w) => {
        const k = `${i},${j},${q}`;
        if (!kornMerk.has(k)) kornMerk.set(k, kornMass(b, f, w, hoehe));
        return kornMerk.get(k);
    };
    const refE20 = reihen.map((r, i) => (r.feld || []).map((fd, q) => {
        const j = r.zellen.findIndex((z) => z && z.rolle === "ref"), b = j >= 0 ? bm[i][j] : null; // prettier-ignore
        try {
            return b ? kornAn(i, j, q, b, fd.ref, Math.round((b.width * hoehe) / b.height)).e20 : null;
        } catch {
            return null;
        }
    })); // prettier-ignore
    // der Ton jedes Felds der Referenz (`ton`, gemerkt wie ihr E20): der Nenner von ΔE00 in jeder Zelle des Werks
    const refTon = reihen.map((r, i) => (r.feld || []).map((fd, q) => {
        const j = r.zellen.findIndex((z) => z && z.rolle === "ref"), b = j >= 0 ? bm[i][j] : null; // prettier-ignore
        try {
            return b ? kornAn(i, j, q, b, fd.ref, Math.round((b.width * hoehe) / b.height)).ton : null;
        } catch {
            return null;
        }
    })); // prettier-ignore
    const kornText = (k) => `${k.dE00 == null ? "" : `ΔE00 zur Ref ${k.dE00} (L* ${k.ton[0].toFixed(1)}) · `}${k.e20 == null ? "" : `E20 ${k.e20} %${k.zuRef == null ? "" : ` = ${k.zuRef} % der Ref`} · `}${k.anteil} % ${k.hell ? "hell" : "dunkel"} · ΔE ${k.dE} · ΔL* ${k.dL > 0 ? "+" : ""}${k.dL} · σC* ${k.sdC} · Streckung ${k.streckung} · rund ${k.rund} · n ${k.n}`; // prettier-ignore
    const korn = [];
    const H = hoehe, KOPF = 18, RAND = 8, ZH = 16; // prettier-ignore
    const breit = (b, h = H) => (b ? Math.round((b.width * h) / b.height) : Math.round(h * 0.6));
    // DIE FREIE REIHE (fahrt1 8.12., das Kachelfenster: „parallel mehrere perspektiven, positionen, details, änderungen … auf einen
    // blick“): eine Reihe mit `frei` legt ihre Kacheln selbst nebeneinander, in der Breite des Bogens — sie teilt keine Spalte mit den
    // anderen und macht den Bogen nie breiter; eine Kachel mit `rot` (der Sprung einer Fahrt) steht rot umrandet
    const spalten = [];
    reihen.forEach((r, i) => !r.frei && r.zellen.forEach((_, j) => (spalten[j] = Math.max(spalten[j] || 0, breit(bm[i][j])))));
    const W = Math.max(breite, spalten.reduce((a, b) => a + b + RAND, RAND));
    const hoch = reihen.map((r, i) => (r.frei ? Math.max(40, Math.min(H, Math.floor((W - RAND * (r.zellen.length + 1)) / Math.max(0.1, bm[i].reduce((s, b) => s + (b ? b.width / b.height : 0.6), 0))))) : H)); // prettier-ignore
    const oben = hoch.map((_, i) => RAND + hoch.slice(0, i).reduce((s, h) => s + KOPF + h + RAND, 0));
    const proZeile = Math.max(40, Math.floor((W - 2 * RAND) / 7.3));
    const umbruch = [];
    for (const z of zeilen) for (let i = 0, t = String(z.text); i < t.length || i === 0; i += proZeile) umbruch.push({ text: t.slice(i, i + proZeile), rot: z.rot });
    const fuss = RAND + hoch.reduce((s, h) => s + KOPF + h + RAND, 0);
    const Ht = fuss + umbruch.length * ZH + RAND;
    const c = new OffscreenCanvas(W, Ht);
    const g = c.getContext("2d");
    g.fillStyle = "#111";
    g.fillRect(0, 0, W, Ht);
    g.font = "12px monospace";
    g.textBaseline = "top";
    const gemerkt = {};
    for (let i = 0; i < reihen.length; i++) {
        let x = RAND;
        const y = oben[i], H = hoch[i], frei = !!reihen[i].frei; // prettier-ignore
        for (let j = 0; j < reihen[i].zellen.length; j++) {
            const z = reihen[i].zellen[j], b = bm[i][j], w = breit(b, H); // prettier-ignore
            g.fillStyle = z.fehlt || !b || z.rot ? "#f55" : "#ccc";
            g.fillText(`${frei ? "" : reihen[i].name + " · "}${z.titel}${z.fehlt ? " — " + z.fehlt : b ? "" : " — kein Bild"}`.slice(0, Math.floor((frei ? w : spalten[j]) / 7.3)), x, y + 2); // prettier-ignore
            if (b) g.drawImage(b, x, y + KOPF, w, H);
            else ((g.strokeStyle = "#f55"), g.strokeRect(x + 0.5, y + KOPF + 0.5, w - 1, H - 1));
            if (b && z.rot) ((g.lineWidth = 4), (g.strokeStyle = "#f33"), g.strokeRect(x + 2, y + KOPF + 2, w - 4, H - 4), (g.lineWidth = 1));
            // die Felder des Korns: der Rahmen im Bild, die Zahl am Fuß der Zelle (gemerkt wird das Bild ohne sie)
            const felder = b && z.rolle ? reihen[i].feld || [] : [];
            felder.forEach((fd, q) => {
                const f = fd[z.rolle];
                let t;
                try {
                    const km = { ...kornAn(i, j, q, b, f, w) };
                    const r0 = refE20[i] && refE20[i][q];
                    if (z.rolle === "werk" && km.e20 != null && r0 > 0) km.zuRef = Math.round((100 * km.e20) / r0);
                    const t0 = refTon[i] && refTon[i][q];
                    if (z.rolle === "werk" && t0 && km.ton && K && K.de00) km.dE00 = +K.de00(km.ton, t0).toFixed(1);
                    korn.push({ reihe: reihen[i].name, zelle: z.titel, feld: fd.name, ...km });
                    t = `${fd.name}: ${kornText(km)}`;
                } catch (e) {
                    t = `${fd.name}: Maß brach — ${String((e && e.message) || e).slice(0, 60)}`;
                }
                g.strokeStyle = "#fd3";
                g.strokeRect(x + f[0] * w + 0.5, y + KOPF + f[1] * H + 0.5, (f[2] - f[0]) * w - 1, (f[3] - f[1]) * H - 1);
                g.fillStyle = "#fd3";
                g.fillText(fd.name, x + f[0] * w + 3, y + KOPF + f[1] * H + 2);
                const yt = y + KOPF + H - (felder.length - q) * 15 - 2;
                g.fillStyle = "rgba(0,0,0,0.72)";
                g.fillRect(x, yt - 1, w, 15);
                g.fillStyle = "#fd3";
                g.fillText(t.slice(0, Math.floor(w / 7.3)), x + 3, yt + 1);
            });
            if (b && z.merke) {
                const k = new OffscreenCanvas(w, H), kg = k.getContext("2d"); // prettier-ignore
                kg.imageSmoothingQuality = "high";
                kg.drawImage(b, 0, 0, w, H);
                gemerkt[z.merke] = await b64(await k.convertToBlob({ type: "image/jpeg", quality: 0.92 }));
            }
            x += (frei ? w : spalten[j]) + RAND;
        }
    }
    umbruch.forEach((z, k) => {
        g.fillStyle = z.rot ? "#f55" : "#eee";
        g.fillText(z.text, RAND, fuss + k * ZH);
    });
    return { bild: await b64(await c.convertToBlob(art === "image/png" ? { type: art } : { type: art, quality: 0.92 })), gemerkt, korn };
}
// der Bogen reist mit dem Kern des Referenz-Bogens (`spektrumUeber`: das Wort same.massstab.nahe#1 im Feld des Korns)
const STUDIO_BOGEN_CODE = () => `(async (a) => (${STUDIO_BOGEN})(a, (${RB_LIB().KERN})()))`;
const STUDIO_BOGEN_HOEHE = 420;
const STUDIO_REIHE_AM_ORT = "Reihe am Ort"; // werk20: die Reihe an der stehenden Seite desselben Studios — ein Zug am Ort, kein Laden
const studioBildArt = (d) => ({ ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp" })[path.extname(d).toLowerCase()];
// DER HALTER (`studio --halter`, gestartet vom ersten Ruf, abgekoppelt): Statik-Server dieses Baums (welt-boot `statikServer`, ohne Cache,
// jede gelesene Datei mit ihrem Stand), EIN Reiter in der Werkstatt der Welt-Seite der Hauptwerkbank (`browserAnschluss`, rohes CDP,
// flach an der Welt-Seite, nur am eigenen Rahmen), die Tür, der Takt der Echtzeit.
// DER BAUM UNTER DEM URSPRUNG DER WELT (Schöpfer 5.12. 15:33: „sofern etwas ändert das durch die pipeline fliesst … müsste es auch ohne
// neustart gehen“): der Rahmen lädt `<Ursprung der Welt>/__baum/<baum>/worlds/<name>/index.html` — CDP `Fetch` an der Welt-Seite
// fängt genau diesen Pfad und erfüllt ihn aus dem Statik-Server DIESES Baums (Köpfe des echten Servers, COEP der Welt erfüllt);
// derselbe Ursprung (CSP `frame-src 'self'`), kein Neustart des Seiten-Dienstes, keine Datei in fremdem Baum. Profis: Chrome DevTools
// „Local Overrides“ und Playwright `page.route` erfüllen Anfragen genauso am Netz-Rand der Seite (Fetch.requestPaused → fulfillRequest)
const STUDIO_REITER = (tuer) => `tuer-${tuer}`;

Object.assign(WERKBANK_NAMEN, { STUDIO_CODE, studioDrei, studioMeister, STUDIO_WELT_WARTE_MS, studioWeltPlan, studioWeltAkt, studioWeltZeilen, STUDIO_BOGEN, STUDIO_BOGEN_CODE, STUDIO_BOGEN_HOEHE, STUDIO_REIHE_AM_ORT, studioBildArt, STUDIO_REITER }); // prettier-ignore
module.exports = { binden: () => { ({ Absage, RB_LIB, STAMM_BUCH, klonWert, opt, path, sprossenWechsel, stimmeNeu, stromDerTuer, studioCode } = WERKBANK_NAMEN); } }; // prettier-ignore
