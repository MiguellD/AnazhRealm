// DAS SKELETT-STUDIO (platz5, A147, Glied 2 der Kette: Entwurf → Skelett → Welt) — die Hülle OHNE Gesetzbündel. Es nimmt eine
// Entwurf-Seite unverändert am sha (Samen-Kern `entwurfKernBlock` · `entwurfKernHash` · `entwurfModulQuelle`, dasselbe Messer wie
// die Welt in stamm/studio-bruecke `_entwurfSeiteLaden`), legt ihre Ursachen auf die zehn Achsen der Welt (WELT_SPRACHE, Darwin
// Core) als Regler des EINEN Generators der Hülle (`regler`, `sitzung`), treibt sie über `heimat(m)` wie die Welt ihre Bühnen,
// rechnet die Matrix Ursache × Größe lebend (Morris 1991, Technometrics 33:161 — fünf Stufen je Ursache, eine nach der anderen,
// `morrisGang`), zeigt die Reihe einer Achse als Bildstreifen, die Lehren (Soll mit Quelle · Ist · wahr) und die Kosten gegen die
// Bildzeit der Welt (33 ms, das p95-Band von v1.0). Eine Achse ohne Ursache steht fest und nennt sich: das ist der Fund des Glieds.
(function () {
    "use strict";
    const S = globalThis.__samenCore;
    const H = globalThis.AnazhHuelle;
    const $ = (id) => document.getElementById(id);
    const frage = new URLSearchParams(location.search);
    const ORDNER = new URL("../../artifacts/entwurf/", location.href);
    const ACHSEN = S.WELT_SPRACHE.achsen;
    const BILD_MS = 33; // die Bildzeit der Welt am Standardgerät (CLAUDE.md ZIELLINIE: p95 ≤ 33 ms)
    const RASTER = [128, 80]; // Orte des Bilds (Breite × Tiefe); die Reihe nimmt ein Viertel je Achse
    const TAFEL = { bild: [768, 480], kachel: [240, 150] }; // die eine Leinwand 1280 × 680: Bild links oben, Text rechts, Reihe darunter
    const zust = { g: null, hash: null, K: null, p0: null, U: null, M: null, bindung: [], ext: 6000, werte: {}, sitz: null, R: null };
    const stand = (window.__skelett = { g: null, hash: null, achsenRegler: 0, achsenTraegt: 0, geruest: 0, matrixMs: null, wechselMs: null, fps: 0, fehler: [] }); // prettier-ignore
    const melde = (t, rot) => {
        $("stand").textContent = t;
        $("stand").className = "s-zeile" + (rot ? " nein" : "");
        if (!rot) return;
        stand.fehler.push(t);
        // das Rot steht auch IM Bild: ein Bild ohne Werk nennt seinen Grund, nie schwarz
        const g = $("bild").getContext("2d");
        g.fillStyle = "#2a0c0c";
        g.fillRect(0, 0, $("bild").width, $("bild").height);
        g.fillStyle = "#ff8a80";
        g.font = "14px monospace";
        String(t).match(/.{1,78}/g).forEach((z, i) => g.fillText(z, 12, 24 + 18 * i));
    };
    addEventListener("error", (e) => melde("Fehler der Seite: " + e.message + " @" + (e.filename || "").split("/").pop() + ":" + e.lineno, true));
    addEventListener("unhandledrejection", (e) => melde("Fehler der Seite: " + ((e.reason && (e.reason.stack || e.reason.message)) || e.reason), true));
    const zahlText = (v) => (typeof v !== "number" ? String(v) : v !== 0 && (Math.abs(v) >= 1e5 || Math.abs(v) < 1e-2) ? v.toExponential(2).replace(".", ",") : String(+v.toFixed(2)).replace(".", ",")); // prettier-ignore

    // ── die Seite am sha ──
    async function seiteLesen(g) {
        const r = await fetch(new URL(g + "/index.html", ORDNER), { cache: "no-store" });
        if (!r.ok) throw new Error("die Seite " + g + " antwortet " + r.status);
        const block = S.entwurfKernBlock(await r.text());
        if (block == null) throw new Error("die Seite " + g + " trägt keinen Kern-Block (// KERN-ANFANG … // KERN-ENDE)");
        return { block, hash: await S.entwurfKernHash(block) };
    }
    async function gesetzLaden(block) {
        const url = URL.createObjectURL(new Blob([S.entwurfModulQuelle(block, S.entwurfBlockNamen(block))], { type: "text/javascript" }));
        try {
            const law = await import(url);
            return law.KERN && typeof law.KERN === "object" ? law.KERN : law;
        } finally {
            URL.revokeObjectURL(url);
        }
    }

    // ── die Achsen der Welt → die Ursachen der Tafel ──
    function zeileDerTafel(K, name) {
        return (Array.isArray(K.PARAMETER) ? K.PARAMETER : []).find((q) => q && (q.name || q.id) === name) || {};
    }
    function bindungen(K, U) {
        return ACHSEN.map((a) => ({
            a,
            id: "achse_" + a.name,
            u: U.filter((x) => {
                const q = zeileDerTafel(K, x.name);
                return x.werte && S.achseNennt(a, x.name, q.haengt, q.titel || q.etikett);
            }),
        }));
    }
    function wertAm(x, u) {
        if (x.min != null) {
            const v = x.log ? Math.exp(Math.log(x.min) + u * (Math.log(x.max) - Math.log(x.min))) : x.min + u * (x.max - x.min);
            return Number.isInteger(x.min) && Number.isInteger(x.max) && x.max - x.min >= 8 ? Math.round(v) : v;
        }
        return x.werte[Math.round(u * (x.werte.length - 1))];
    }
    function uVon(x, v) {
        if (x.min != null) {
            const u = x.log ? (Math.log(v) - Math.log(x.min)) / (Math.log(x.max) - Math.log(x.min)) : (v - x.min) / (x.max - x.min);
            return Number.isFinite(u) ? Math.min(1, Math.max(0, Math.round(u * 100) / 100)) : 0.5;
        }
        const i = x.werte.indexOf(v);
        return i < 0 ? 0.5 : i / Math.max(1, x.werte.length - 1);
    }
    // die Heimat aus den Achsen (das enter der Welt): Saat, Ort, Jahr und Uhr an ihren Plätzen, jede Achse unter welt.achsen
    function heimatAus(w) {
        const u = (n) => w["achse_" + n];
        const achsen = {};
        for (const a of ACHSEN) achsen[a.achse] = u(a.name);
        return { himmel: { uhr: u("t") }, welt: { saat: Math.round(1 + u("saat") * 998), ort: u("ort"), jahr: u("jahr"), achsen } };
    }
    // p aus der Heimat: p0, jede gebundene Ursache an der Stelle ihrer Achse
    function pAus(m, ueber) {
        const p = Object.assign({}, zust.p0);
        for (const b of zust.bindung) {
            const u = ueber && ueber.achse === b.a.achse ? ueber.u : m.welt.achsen[b.a.achse];
            if (typeof u === "number") for (const x of b.u) p[x.name] = wertAm(x, u);
        }
        return p;
    }

    // ── die Matrix (Morris 1991 über den EINEN Gang des Samen-Kerns) ──
    function matrixRechnen(K, p0) {
        const t0 = performance.now();
        const rufer = K.feld ? S.feldRufer(K) : null;
        const rechne = (p, mitFeld) => {
            const roh = K.derive ? K.derive(p) : null;
            return { d: roh ? S.formFlach(roh) : null, f: mitFeld && rufer ? rufer(p, roh, S.MORRIS.orte, S.MORRIS.kanaele) : null };
        };
        const U = S.ursachenDerTafel(K.PARAMETER, p0);
        const M = S.morrisGang(U, p0, rechne, { feld: !!K.feld, um: () => performance.now() > t0 + 4500, fristGrund: "Frist 4500 ms des Studios verbraucht" }); // prettier-ignore
        M.ms = Math.round(performance.now() - t0);
        return { U, M };
    }
    function matrixZeigen() {
        const { M, bindung } = zust;
        const n = (s) => M.ursachen.filter((z) => z.stand === s).length;
        const traegt = bindung.filter((b) => b.u.some((x) => (M.ursachen.find((z) => z.name === x.name) || {}).stand === "formt"));
        stand.achsenTraegt = traegt.length;
        $("matrixKopf").textContent = `${M.ursachen.length} Ursachen · formt ${n("formt")} · tot ${n("tot")} · ${M.groessen} Größen · ${M.kanaele} Kanäle · Achsen trägt ${traegt.length} von ${ACHSEN.length} · ${M.ms} ms`; // prettier-ignore
        const achseVon = (name) => bindung.filter((b) => b.u.some((x) => x.name === name)).map((b) => b.a.achse).join(", ");
        const t = $("matrix");
        t.innerHTML = "<tr><th>Ursache</th><th>Stand</th><th>Größen</th><th>Kanäle</th><th>Achse</th></tr>";
        for (const z of M.ursachen) {
            const tr = t.insertRow();
            const zelle = (s, k) => {
                const c = tr.insertCell();
                c.textContent = s;
                if (k) c.className = k;
                return c;
            };
            zelle(z.name);
            zelle(z.stand, z.stand === "formt" ? "ja" : "nein").title = z.grund || z.groessen.slice(0, 12).join(", ");
            zelle(String(z.groessen.length));
            zelle(z.kanaele.join(" ") || "–", "matt");
            zelle(achseVon(z.name) || "–", "matt");
        }
    }

    // ── das Bild: Relief aus dem Kanal 0 des Felds, die Kanäle 1–3 darüber (Schlacke · Lava · Bewuchs in Vulkan B) ──
    const TINTE = [
        [70, 66, 72],
        [255, 116, 28],
        [74, 142, 62],
    ];
    function feldRaster(K, p, nx, nz, ext) {
        const d = K.derive ? K.derive(p) : null;
        const orte = [];
        for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) orte.push([((i + 0.5) / nx - 0.5) * 2 * ext, ((j + 0.5) / nz - 0.5) * 2 * ext * (nz / nx)]); // prettier-ignore
        return S.feldRufer(K)(p, d, orte, 4);
    }
    function ausdehnung(K, p) {
        const r = [0];
        for (let x = 250; x <= 30000; x *= 1.35) r.push(x);
        const h = S.feldRufer(K)(p, K.derive ? K.derive(p) : null, r.map((x) => [x, 0]), 1).map((w) => w[0]);
        const fern = h[h.length - 1];
        const spanne = Math.abs(h[0] - fern) || 1;
        const i = h.findIndex((y, k) => k > 0 && Math.abs(y - fern) < 0.05 * spanne);
        return Math.min(30000, Math.max(500, (i > 0 ? r[i] : 6000) * 1.3));
    }
    function malen(cv, K, p, nx, nz, ext) {
        const f = feldRaster(K, p, nx, nz, ext);
        const g = cv.getContext("2d");
        const img = g.createImageData(nx, nz);
        let lo = Infinity,
            hi = -Infinity;
        const max = [0, 0, 0];
        for (const w of f) {
            lo = Math.min(lo, w[0]);
            hi = Math.max(hi, w[0]);
            for (let c = 1; c < 4; c++) max[c - 1] = Math.max(max[c - 1], Math.abs(w[c] || 0));
        }
        const zelle = (2 * ext) / nx;
        for (let j = 0; j < nz; j++)
            for (let i = 0; i < nx; i++) {
                const k = j * nx + i;
                const h = (a, b) => f[Math.min(nz - 1, Math.max(0, b)) * nx + Math.min(nx - 1, Math.max(0, a))][0];
                const gx = (h(i + 1, j) - h(i - 1, j)) / (2 * zelle),
                    gz = (h(i, j + 1) - h(i, j - 1)) / (2 * zelle);
                const licht = Math.max(0.12, (-gx * 0.6 - gz * 0.6 + 0.53) / Math.sqrt(gx * gx + gz * gz + 1)); // Sonne aus Nordwest, 45°
                const t = hi > lo ? (f[k][0] - lo) / (hi - lo) : 0.5;
                let rgb = [72 + 110 * t, 86 + 70 * t, 58 + 80 * t];
                for (let c = 0; c < 3; c++) {
                    const a = max[c] > 0 ? Math.min(1, Math.abs(f[k][c + 1] || 0) / max[c]) * 0.8 : 0;
                    rgb = rgb.map((v, q) => v * (1 - a) + TINTE[c][q] * a);
                }
                const glut = max[1] > 0 ? Math.min(1, Math.abs(f[k][2] || 0) / max[1]) : 0; // Lava leuchtet selbst
                for (let q = 0; q < 3; q++) img.data[4 * k + q] = Math.min(255, rgb[q] * (licht * (1 - glut) + glut));
                img.data[4 * k + 3] = 255;
            }
        const zw = document.createElement("canvas");
        zw.width = nx;
        zw.height = nz;
        zw.getContext("2d").putImageData(img, 0, 0);
        g.imageSmoothingEnabled = true;
        g.drawImage(zw, 0, 0, cv.width, cv.height);
        return { orte: nx * nz, hoch: hi - lo };
    }

    // ── die Lehren und die Kosten ──
    function lehrenZeigen(K, p) {
        const t = $("lehren");
        t.innerHTML = "<tr><th>Lehre</th><th>Soll · Quelle</th><th>Ist</th><th>wahr</th></tr>";
        let L = [];
        try {
            L = typeof K.lehren === "function" ? K.lehren(p) || [] : [];
        } catch (e) {
            melde("lehren(p) wirft — " + (e && e.message), true);
        }
        for (const l of L) {
            const tr = t.insertRow();
            tr.insertCell().textContent = l.name || l.lehre || "";
            tr.insertCell().textContent = [l.soll, l.quelle].filter((x) => x != null && x !== "").join(" · ");
            tr.insertCell().textContent = typeof l.ist === "number" ? zahlText(l.ist) : String(l.ist == null ? "" : l.ist);
            const w = tr.insertCell();
            w.textContent = l.ok ? "wahr" : "falsch";
            w.className = l.ok ? "ja" : "nein";
        }
        return L;
    }
    function kostenZeigen(k) {
        $("kosten").innerHTML = "";
        const anteil = Math.round((100 * k.bild) / BILD_MS);
        H.kosten($("kosten"), { titel: "KOSTEN GEGEN DIE BILDZEIT DER WELT", meshfrei: `derive ${k.derive.toFixed(2).replace(".", ",")} ms · feld ${k.feldUs.toFixed(1).replace(".", ",")} µs je Ort · Bild ${k.bild.toFixed(1).replace(".", ",")} ms für ${k.orte} Orte = ${anteil} % von ${BILD_MS} ms Bildzeit der Welt · Matrix ${zust.M.ms} ms einmal je sha` }); // prettier-ignore
    }

    // ── das Zeichnen nach jedem Zug: die Heimat, das Bild, die Reihe, die Lehren, die Kosten ──
    async function zeichnen() {
        const { K } = zust;
        if (!K) return;
        const m = heimatAus(zust.werte);
        await H.heimat(m);
        const p = pAus(m);
        const t0 = performance.now();
        if (K.derive) K.derive(p);
        const t1 = performance.now();
        // DIE TAFEL ist EINE Leinwand (der Abzug des Studios liest die größte): oben das Bild, rechts die Matrix und die Lehren,
        // unten die Reihe entlang der gewählten Achse über die Stufen der Matrix (MORRIS.stufen) — dieselben Pixel wie im Fenster
        const tafel = $("bild"),
            g = tafel.getContext("2d");
        g.fillStyle = "#101418";
        g.fillRect(0, 0, tafel.width, tafel.height);
        const haupt = leinwand(TAFEL.bild[0], TAFEL.bild[1]);
        const b = malen(haupt, K, p, RASTER[0], RASTER[1], zust.ext);
        const t2 = performance.now();
        g.drawImage(haupt, 0, 0);
        const achse = $("reiheAchse").value;
        const bi = zust.bindung.find((x) => x.a.achse === achse);
        const [kw, kh] = TAFEL.kachel,
            y0 = TAFEL.bild[1] + 8;
        g.font = "13px monospace";
        g.fillStyle = "#cfd8dc";
        g.fillText(`REIHE entlang ${achse} — ` + (bi && bi.u.length ? bi.u.map((x) => x.name).join(" · ") : "trägt keine Ursache (fehlt)"), 6, y0 + 12); // prettier-ignore
        S.MORRIS.stufen.forEach((u, i) => {
            const x = 6 + i * (kw + 6);
            if (bi && bi.u.length) {
                const cv = leinwand(kw, kh);
                malen(cv, K, pAus(m, { achse, u }), RASTER[0] >> 1, RASTER[1] >> 1, zust.ext);
                g.drawImage(cv, x, y0 + 20);
            } else {
                g.strokeStyle = "#455a64";
                g.strokeRect(x, y0 + 20, kw, kh);
            }
            g.fillStyle = "#cfd8dc";
            g.fillText(bi && bi.u.length ? bi.u.map((q) => zahlText(wertAm(q, u))).join(" · ") : achse + " " + u, x + 2, y0 + 36 + kh); // prettier-ignore
        });
        $("reiheStand").textContent = bi && bi.u.length ? `${bi.u.length} Ursache(n) · ${S.MORRIS.stufen.length} Stufen` : "trägt keine Ursache — fehlt";
        const L = lehrenZeigen(K, p);
        const k = { derive: t1 - t0, bild: t2 - t1, orte: b.orte, feldUs: (1000 * (t2 - t1)) / b.orte };
        kostenZeigen(k);
        tafelText(g, L, k, achse);
    }
    function leinwand(w, h) {
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        return c;
    }
    // rechts neben dem Bild: der Kopf der Matrix, die Achsen mit ihren Ursachen, die Lehren, die Kosten — Text der Tafel
    function tafelText(g, L, k, achse) {
        const x = TAFEL.bild[0] + 12;
        let y = 16;
        const zeile = (t, farbe) => {
            g.fillStyle = farbe || "#cfd8dc";
            g.fillText(String(t).slice(0, 78), x, y);
            y += 15;
        };
        g.font = "12px monospace";
        zeile(`${zust.g} · sha ${zust.hash} · ${stand.achsenRegler} Achsen als Regler`, "#ffffff");
        zeile($("matrixKopf").textContent);
        y += 4;
        for (const bi of zust.bindung) zeile(`${bi.a.achse === achse ? "▶" : " "} ${bi.a.achse.padEnd(8)} ${bi.u.length ? bi.u.map((u) => u.name).join(" · ") : "— fehlt"}`, bi.u.length ? "#a5d6a7" : "#ef9a9a"); // prettier-ignore
        y += 4;
        zeile(`LEHREN ${L.filter((l) => l.ok).length} von ${L.length} wahr`, "#ffffff");
        for (const l of L) zeile(`${l.ok ? "wahr  " : "falsch"} ${l.name || l.lehre || ""} · ist ${typeof l.ist === "number" ? zahlText(l.ist) : l.ist}`, l.ok ? "#a5d6a7" : "#ef9a9a"); // prettier-ignore
        y += 4;
        zeile(`KOSTEN derive ${k.derive.toFixed(2)} ms · Bild ${k.bild.toFixed(1)} ms / ${k.orte} Orte = ${Math.round((100 * k.bild) / BILD_MS)} % von ${BILD_MS} ms`, "#ffffff"); // prettier-ignore
        zeile(`Matrix ${zust.M.ms} ms · Seitenwechsel ${stand.wechselMs == null ? "—" : stand.wechselMs + " ms"} · ${stand.fps} fps · Gerüst ${stand.geruest}`, "#ffffff"); // prettier-ignore
    }

    // ── laden: die Seite → das Gesetz → die Matrix → die Regler (ein neuer sha baut alles neu, ohne Neu-Laden der Seite) ──
    async function laden(g, warum) {
        const t0 = performance.now();
        try {
            const s = await seiteLesen(g);
            if (s.hash === zust.hash && g === zust.g) return;
            const K = await gesetzLaden(s.block);
            const p0 = S.parameterP(K.PARAMETER, K);
            const { U, M } = matrixRechnen(K, p0);
            Object.assign(zust, { g, hash: s.hash, K, p0, U, M, bindung: bindungen(K, U) });
            zust.ext = K.feld ? ausdehnung(K, p0) : 6000;
            Object.assign(stand, { g, hash: s.hash, matrixMs: M.ms });
            $("name").textContent = g;
            $("sha").textContent = "sha " + s.hash;
            reglerBauen();
            matrixZeigen();
            await zeichnen();
            const ms = Math.round(performance.now() - t0);
            if (warum) stand.wechselMs = ms;
            stand.ladenMs = ms;
            const g2 = $("bild").getContext("2d");
            g2.font = "12px monospace";
            g2.fillStyle = "#ffffff";
            g2.fillText(`${warum || "geladen"}: Seite → Gesetz → Matrix → Regler → Bild ${ms} ms (ohne Neu-Laden; der Puls sieht einen neuen sha binnen 2 s)`, TAFEL.bild[0] + 12, TAFEL.bild[1] - 8); // prettier-ignore
            melde(`${warum || "geladen"}: Kern-Block ${s.hash} · Matrix ${M.ms} ms · bis zum Bild ${ms} ms${M.fehler.length ? " · " + M.fehler.join(" · ") : ""}`, M.fehler.length > 0); // prettier-ignore
        } catch (e) {
            melde(g + ": " + ((e && e.message) || e), true);
        }
    }
    function reglerBauen() {
        const { bindung, p0 } = zust;
        const zeilen = bindung.map((b) => ({
            id: b.id,
            lab: b.a.achse,
            min: 0,
            max: 1,
            step: 0.01,
            def: b.u.length ? uVon(b.u[0], p0[b.u[0].name]) : 0.5,
            grp: "DIE ACHSEN DER WELT",
            law: b.u.length ? `${b.a.dwc} → ${b.u.map((x) => x.name).join(", ")}` : `${b.a.dwc} — trägt keine Ursache dieses Entwurfs, fehlt`,
            fest: !b.u.length,
            festText: "trägt keine Ursache dieses Entwurfs — fehlt (der Fund des Glieds)",
        }));
        // die Achsen sind die zehn der Welt für jeden Entwurf: EINE Sitzung der Seite (start), ein Wechsel leert nur ihre Werte
        for (const k of Object.keys(zust.werte)) delete zust.werte[k];
        zust.R = H.regler($("regler"), zeilen, { werte: zust.werte, sitzung: zust.sitz, ruheMs: 120, format: (z, v) => formatAchse(z, v), nachRuhe: () => void zeichnen() }); // prettier-ignore
        stand.achsenRegler = zeilen.length;
        stand.geruest = zeilen.filter((z) => !ACHSEN.some((a) => "achse_" + a.name === z.id)).length;
        const w = $("reiheAchse");
        const vor = w.value || frage.get("reihe") || "Alter";
        w.innerHTML = "";
        for (const b of bindung) w.add(new Option(b.a.achse + (b.u.length ? "" : " (fehlt)"), b.a.achse));
        w.value = vor;
    }
    function formatAchse(z, v) {
        const b = zust.bindung.find((x) => x.id === z.id);
        return b && b.u.length ? zahlText(wertAm(b.u[0], v)) : "fehlt";
    }

    // ── der Puls: ein neuer sha der Seite rechnet neu (alle 2 s, ein Abruf), die Bildrate der leeren Seite ──
    function puls() {
        setInterval(async () => {
            const g = zust.g || $("wahl").value.trim();
            if (!g) return;
            try {
                const s = await seiteLesen(g);
                if (s.hash !== zust.hash) laden(g, zust.g ? "Seite gewechselt" : "Seite erschienen");
            } catch (e) {
                melde(g + ": " + ((e && e.message) || e), true);
            }
        }, 2000);
        let n = 0,
            t = performance.now();
        const takt = (jetzt) => {
            n++;
            if (jetzt - t >= 1000) {
                stand.fps = Math.round((1000 * n) / (jetzt - t));
                n = 0;
                t = jetzt;
            }
            requestAnimationFrame(takt);
        };
        requestAnimationFrame(takt);
    }

    function start() {
        if (!S || !H || !S.morrisGang || !H.regler) return melde("der Samen-Kern oder die Hülle fehlt", true);
        const g = (frage.get("g") || "").trim(); // ohne ?g= die leere Seite: der Takt der Hülle allein (Soll ≥ 60 fps)
        $("wahl").value = g;
        $("wahl").addEventListener("change", () => laden($("wahl").value.trim(), "Entwurf gewechselt"));
        $("reiheAchse").addEventListener("change", () => zeichnen());
        H.bruecke({ welt: "huelle-skelett", label: "Skelett-Studio" + (g ? " · " + g : ""), werkOrt: $("bild") });
        // der Zustand der Sitzung nennt den Entwurf (vom ersten Bild an den gewollten) und seinen Kern-Block: die Werkbank liest daraus, was die Seite zeigt
        zust.sitz = H.sitzung({ werte: zust.werte, anwenden: () => zeichnen(), zustand: () => ({ entwurf: zust.g || $("wahl").value.trim(), kern: zust.hash || "" }) }); // prettier-ignore
        zust.sitz.leiste($("sitzung"), { seed: false });
        puls();
        if (g) laden(g);
        else leer();
    }

    // die leere Seite: die zehn Achsen der Welt ohne Entwurf — das Gerüst, in das jede Seite fällt
    function leer() {
        melde("leere Seite: kein Entwurf (?g=<gegenstand> oder das Feld oben)");
        const g = $("bild").getContext("2d");
        g.fillStyle = "#101418";
        g.fillRect(0, 0, $("bild").width, $("bild").height);
        g.font = "14px monospace";
        g.fillStyle = "#ffffff";
        g.fillText("Skelett-Studio · leere Seite — kein Entwurf (?g=<gegenstand>)", 16, 24);
        ACHSEN.forEach((a, i) => {
            g.fillStyle = "#cfd8dc";
            g.fillText(`${a.name.padEnd(10)} ${a.dwc || ""}`, 16, 56 + 18 * i);
        });
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
    else start();
})();
