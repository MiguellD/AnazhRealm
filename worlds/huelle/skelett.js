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
    // der Ordner der Seiten: der Baum (artifacts/entwurf/), oder `?ordner=<Pfad im Baum>` für die Seite eines Gast-Baums, die die Linie
    // noch nicht trägt — das Studio liest sie unverändert am sha wie jede andere
    const ORDNER = new URL("../../" + (frage.get("ordner") || "artifacts/entwurf").replace(/^\/+|\/+$/g, "") + "/", location.href);
    const ACHSEN = S.WELT_SPRACHE.achsen;
    const BILD_MS = 33; // die Bildzeit der Welt am Standardgerät (CLAUDE.md ZIELLINIE: p95 ≤ 33 ms)
    const TAFEL = { bild: [768, 480], kachel: [240, 150] }; // die eine Leinwand 1280 × 680: Bild links oben, Text rechts, Reihe darunter
    const zust = { g: null, hash: null, K: null, law: null, kern: null, p0: null, U: null, M: null, bindung: [], ext: 6000, werte: {}, sitz: null, R: null };
    const stand = (window.__skelett = { g: null, hash: null, uhrSprung: 0, achsenRegler: 0, achsenTraegt: 0, geruest: 0, matrixMs: null, wechselMs: null, fps: 0, fehler: [] }); // prettier-ignore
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
        const html = await r.text();
        const block = S.entwurfKernBlock(html);
        if (block == null) throw new Error("die Seite " + g + " trägt keinen Kern-Block (// KERN-ANFANG … // KERN-ENDE)");
        const welt = S.entwurfWeltBlock(html);
        // der sha des Studios ist der des Kerns (= der der Welt); der Welt-Block trägt seinen eigenen, der Schlüssel des Gedächtnisses beide
        const hash = await S.entwurfKernHash(block);
        return { html, block: welt == null ? block : block + "\n" + welt, hash: welt == null ? hash : hash + "+" + (await S.entwurfKernHash(welt)), kernHash: hash, welt: welt != null }; // prettier-ignore
    }
    // (rein) DIE LICHT-EINHEITEN EINER SEITE (Regel 13 der leeren Seite): eigener Renderer · Tonkurve · Belichtung · Sonne/Lampe neben
    // der EINEN Einheit der Bühne des Wirts (Sonne 100 000 lx, Belichtung EV100 13–14: Unity HDRP Physical Light Units) — Soll 1
    const LICHT_DER_SEITE = [
        ["Renderer", /new\s+[\w.]*Renderer\s*\(/],
        ["Tonkurve", /toneMapping\s*=/],
        ["Belichtung", /toneMappingExposure|\bexposure\s*[:=]/i],
        ["Sonne", /new\s+[\w.]*(Directional|Spot|Point|Hemisphere|Ambient|RectArea)Light\s*\(|\bsonne\s*:\s*\[/],
    ];
    // NERV licht-der-seite: trägt eine Seite eigenes Licht, meldet laden() „LICHT …“ mit der Seite als Täter (still bei 1)
    function lichtDerSeite(html) {
        const namen = LICHT_DER_SEITE.filter(([, re]) => re.test(String(html || ""))).map(([n]) => n);
        return { namen, eigen: namen.length, einheiten: 1 + namen.length };
    }
    // Selbsttest: die Sonne der früheren Vorlage feuert, die Sonne, die die Welt reicht (welt.sonne), schweigt
    if (lichtDerSeite("EINSTELLUNG = { fov: 40, sonne: [0.5, 0.7, 0.3] }").einheiten !== 2 || lichtDerSeite("if (welt.sonne) E.set(welt.sonne)").einheiten !== 1 || lichtDerSeite("new THREE.WebGPURenderer(); r.toneMapping = 4; r.toneMappingExposure = 1; new THREE.DirectionalLight()").einheiten !== 5) // prettier-ignore
        throw new Error("skelett.js: Selbsttest der Licht-Einheiten (lichtDerSeite)");
    async function gesetzLaden(block) {
        const url = URL.createObjectURL(new Blob([S.entwurfModulQuelle(block, S.entwurfBlockNamen(block))], { type: "text/javascript" }));
        try {
            const law = await import(url);
            // K liest die Matrix — der EINE Kern: WELT.KERN, wo der Welt-Block ihn trägt, sonst KERN (samen-core entwurfEinKern); der Bau
            // der Form nimmt das ganze Modul (T, zeichne, Vorgaben) mit diesem Kern darüber
            const E = S.entwurfEinKern(law);
            const K = E.K;
            return { K, law, kern: Object.assign({}, law, K), W: E.W, kernQuelle: E.quelle, ueberschrieben: E.ueberschrieben };
        } finally {
            URL.revokeObjectURL(url);
        }
    }

    // ── die Achsen der Welt → die Ursachen der Tafel ──
    function zeileDerTafel(K, name) {
        return (Array.isArray(K.PARAMETER) ? K.PARAMETER : []).find((q) => q && (q.name || q.id) === name) || {};
    }
    // trägt die Seite einen Welt-Block, binden SEINE Größen die Achsen (WELT.GROESSEN je achse, WELT.ACHSEN gilt/grund)
    function bindungen(K, U, W) {
        if (W && Array.isArray(W.GROESSEN)) {
            const A = W.ACHSEN || {};
            return ACHSEN.map((a) => ({ a, id: "achse_" + a.name, welt: true, gilt: A[a.achse] ? A[a.achse].gilt !== false : null, grund: A[a.achse] && A[a.achse].grund, u: W.GROESSEN.filter((x) => x && x.achse === a.achse && (x.werte || x.min != null)) })); // prettier-ignore
        }
        return ACHSEN.map((a) => ({
            a,
            id: "achse_" + a.name,
            u: U.filter((x) => {
                const q = zeileDerTafel(K, x.name);
                return x.werte && S.achseNennt(a, x.name, q.haengt, q.titel || q.etikett);
            }),
        }));
    }
    // der Wert einer Größe an der Stelle u ∈ [0,1] — EINE Quelle im Kern (samen-core entwurfGroesseAm), der Spiegel zieht dieselbe
    const wertAm = (x, u) => S.entwurfGroesseAm(x, u);
    // DIE NÄHE IST DAS AUGE (kette.md Glied 3: kniend, mittel, am Horizont — für jeden Entwurf): trägt die Seite keine Ursache an ihr,
    // stellt die Achse den Abstand des Auges in Vielfachen des ganzen Bilds — 0 kniend am Fuß (×0,15), 0,5 das ganze Werk, 1 am Horizont (×3)
    const naeheMal = (u) => (u < 0.5 ? Math.pow(0.15, 1 - 2 * u) : Math.pow(3, 2 * u - 1));
    const istAuge = (b) => b.a.achse === "Nähe" && !b.u.length;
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
    // die Stelle des Reglers, an der die Achse ihre Ruhewerte zeigt (die der ersten Ursache); die Tageszeit ruht am Mittag
    function ruheStelle(b) {
        if (!b.u.length) return 0.5;
        if (b.a.achse === "Tageszeit" && zust.W) return 0.5;
        return uVon(b.u[0], zust.W ? weltW0(zust.W)[b.u[0].name] : zust.p0[b.u[0].name]);
    }
    // p aus der Heimat: p0, jede gebundene Ursache an der Stelle ihrer Achse
    function pAus(m, ueber) {
        const p = Object.assign({}, zust.p0), w = zust.W && Array.isArray(zust.W.GROESSEN) ? weltW0(zust.W) : null; // prettier-ignore
        // DIE LINIE AM LAUF (A198): wie die Welt (wasser-hydro `_linieWerkTakt`) reicht das Studio die Größen des Laufs im Fenster —
        // Einzugsgebiet, das Gefälle seines Betts, Korn, Aue (gelaende-core LINIE_BUECHER `lauf`); ein gezogener Regler gilt danach
        const Li = w && linieLage();
        if (Li && Li.lage) {
            const GK = globalThis.__gelaendeCore, buch = Object.keys(GK.LINIE_BUECHER).find((n) => new RegExp("\\b" + n + "\\b").test(String(vorkommen("linie").buch))); // prettier-ignore
            if (buch) for (const [k, v] of Object.entries(GK.LINIE_BUECHER[buch].lauf(Li.L, Li.lage.lauf.A, Li.lage))) if (k in w) w[k] = v; // prettier-ignore
        }
        // DIE WAND AN IHREM ORT: ihre Größen liest die Seite wie in der Welt (gelaende-core wandWerkGroessen)
        const Wa = w && wandLage();
        if (Wa && Wa.b) Object.assign(w, globalThis.__gelaendeCore.wandWerkGroessen(zust.kern, zust.Wb, Wa.reise.L, Wa.reise.teil, Wa.b)); // prettier-ignore
        // DIE FLÄCHE AN IHREM ORT (?reise=B,L&ort=x,z): Klima, Höhe und Gestein, wie die Welt sie am Fuß liest (gelaende-core
        // flaecheGroessen); nur Größen, die die Seite nennt
        const Fl = w && flaecheLage();
        if (Fl) for (const [k, v] of Object.entries(Fl.groessen)) if (k in w && v !== undefined) w[k] = v;
        for (const b of zust.bindung) {
            const u = ueber && ueber.achse === b.a.achse ? ueber.u : m.welt.achsen[b.a.achse];
            // EIN UNBERÜHRTER REGLER IST DER RUHEWERT: eine Achse trägt mehrere Ursachen, ihre Stellung kommt von der ersten — auf alle
            // gelegt, verstellte sie die übrigen, ohne dass jemand zog (Epoche 0,98 = Jahr 1998 machte die Dauer zu 3 577 Tagen)
            if (typeof u === "number" && Math.abs(u - ruheStelle(b)) > 1e-9) for (const x of b.u) if (!(w && x.name === "weltTag")) (w || p)[x.name] = wertAm(x, u);
        }
        // DER SPRUNG DER UHR (Knopf „Sprung +1 h“): die Welt-Uhr der Seite (Größe weltTag) springt, das Werk entsteht aus ihr neu
        // DER TYP DER SEITE (Griff „Typ“): ihr benannter Satz Ursachen liegt über den Reglern, die Welt-Größen bleiben
        const typ = zust.typ && zust.K && zust.K.TYPEN && zust.K.TYPEN[zust.typ];
        // DIE HAND DER ADRESSE (?<ursache>=<wert>): ein Wert, den keine Achse genau trifft, liegt zuletzt — über Typ und Reglern
        const hand = zust.hand || {};
        if (!w) return Object.assign(p, typ || {}, hand);
        for (const [k, v] of Object.entries(hand)) if (k in w) w[k] = v;
        // die Tageszeit ist die STUNDE, nie der Tag: auf weltTag gelegt (0–3 650 d) sprang die Dämmerung in ein anderes Fenster
        // DIE UHR STEHT IM EREIGNIS (kette.md Glied 3): der Höhepunkt des Werks zur Stunde der Achse Tageszeit, EIN Gesetz im Kern
        w.weltTag = S.entwurfHoehepunkt(zust.W.bindung, w, ueber && ueber.achse === "Tageszeit" ? ueber.u : m.himmel.uhr);
        if (typeof w.weltTag === "number") w.weltTag += stand.uhrSprung || 0;
        // das rohe w behält der Himmel: sein Werker bindet selbst (samen-core entwurfWerkerQuelle), wie in der Welt
        zust.wZuletzt = w;
        // die Hand gilt am Ende für jede Ursache der Seite (auch wo eine Welt-Größe denselben Namen trägt), die reine Welt-Größe nur in w
        return Object.assign(p, zust.W.bindung(w), typ || {}, Object.fromEntries(Object.entries(hand).filter(([k]) => !(k in w) || istParameter(k)))); // prettier-ignore
    }
    function istParameter(k) {
        const P = (zust.K && zust.K.PARAMETER) || {};
        return Array.isArray(P) ? P.some((x) => x.name === k) : Object.prototype.hasOwnProperty.call(P, k);
    }
    // die Größen der Welt an ihrem Ruhewert (wert, sonst Mitte ihres Bereichs)
    const weltW0 = (W) => S.entwurfGroessenRuhe(W.GROESSEN);

    // ── die Matrix (Morris 1991 über den EINEN Gang des Samen-Kerns) ──
    function matrixRechnen(K, p0, g) {
        const t0 = performance.now();
        const rufer = K.feld ? S.feldRufer(K) : null;
        const rechne = (p, mitFeld) => {
            const roh = K.derive ? K.derive(p) : null;
            return { d: roh ? S.formFlach(roh) : null, f: mitFeld && rufer ? rufer(p, roh, S.MORRIS.orte, S.MORRIS.kanaele) : null };
        };
        const U = S.ursachenDerTafel(K.PARAMETER, p0);
        const M = S.morrisGang(U, p0, rechne, { feld: !!K.feld, um: () => performance.now() > t0 + 4500, fristGrund: "Frist 4500 ms des Studios verbraucht" }); // prettier-ignore
        // der Nerv der Höhe (A219, samen-core feldRufer): ein Objekt ohne hoehe/h/y hat keinen Kanal 0, der Höhe heißt
        if (rufer && rufer.ohneHoehe) M.fehler.push(`${g}: feld gibt ein Objekt ohne hoehe/h/y (${rufer.ohneHoehe.join(", ")}) — Kanal 0 ist keine Höhe`); // prettier-ignore
        M.ms = Math.round(performance.now() - t0);
        return { U, M };
    }
    function matrixZeigen() {
        const { M, bindung } = zust;
        const n = (s) => M.ursachen.filter((z) => z.stand === s).length;
        const formt = (name) => (M.ursachen.find((z) => z.name === name) || {}).stand === "formt";
        // Welt-Block: eine Achse trägt, wenn bindung(w) ihrer Größen vom einen zum anderen Rand eine Ursache rückt, die die Form misst
        const weltTraegt = (b) => {
            const W = zust.W, a = weltW0(W), z = weltW0(W); // prettier-ignore
            for (const x of b.u) (a[x.name] = wertAm(x, 0)), (z[x.name] = wertAm(x, 1));
            const pa = W.bindung(a), pz = W.bindung(z); // prettier-ignore
            return Object.keys(Object.assign({}, pa, pz)).some((k) => pa[k] !== pz[k] && formt(k));
        };
        for (const b of bindung) b.traegt = zust.W ? b.u.length > 0 && weltTraegt(b) : b.u.some((x) => formt(x.name));
        const traegt = bindung.filter((b) => b.traegt);
        stand.achsenTraegt = traegt.length;
        stand.achsenGiltNicht = bindung.filter((b) => b.gilt === false).length;
        $("matrixKopf").textContent = `${M.ursachen.length} Ursachen · formt ${n("formt")} · tot ${n("tot")} · ${M.groessen} Größen · ${M.kanaele} Kanäle · Achsen trägt ${traegt.length} von ${ACHSEN.length}${zust.W ? ` · gilt nicht ${stand.achsenGiltNicht} · offen ${ACHSEN.length - traegt.length - stand.achsenGiltNicht}` : ""} · ${M.ms} ms`; // prettier-ignore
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

    // ── das Bild: Relief aus dem Kanal 0 des Felds; die Kanäle 1–3 (Schlacke · Lava · Bewuchs) färbt der Boden der Welt (`gelaende`) ──
    // DIE MASCHEN DES BODENS (A219): Losasso & Hoppe 2004 (Geometry Clipmaps) — die Maschenweite wächst mit dem Abstand vom Brennpunkt
    // (Auge, Werk), je Ring verdoppelt bei 255 Maschen ≈ 0,8 % des Abstands; hier je Achse s(d) = max(S0, RHO · d) über den nächsten
    // Brennpunkt, ein Gitter ohne Fugen (Spalten × Zeilen). Vorher 93 m Masche überall — der Boden stand vor der Felswand
    const MASCHE = { s0: 0.5, rho: 0.2 };
    function brueche(ext, fs) {
        const soll = (x) => Math.max(MASCHE.s0, MASCHE.rho * Math.min(...fs.map((f) => Math.abs(x - f))));
        const roh = [-ext, ext];
        for (const f of fs)
            for (let t = 0; t < 2 * ext; t += Math.max(MASCHE.s0, MASCHE.rho * t)) {
                if (Math.abs(f + t) <= ext) roh.push(f + t);
                if (t > 0 && Math.abs(f - t) <= ext) roh.push(f - t);
            }
        roh.sort((a, b) => a - b);
        const b = [roh[0]];
        for (const x of roh) if (x - b[b.length - 1] >= 0.7 * soll(x) || x === ext) b.push(x);
        if (b[b.length - 1] !== ext) b.push(ext);
        return b.filter((x, i) => i === 0 || x > b[i - 1]);
    }
    function feldRaster(K, p, xs, zs) {
        const d = K.derive ? K.derive(p) : null;
        const orte = [];
        for (const z of zs) for (const x of xs) orte.push([x, z]);
        const ruf = S.feldRufer(K);
        const f = ruf(p, d, orte, 4);
        if (ruf.ohneHoehe && !stand.fehler.some((t) => / ohne hoehe\/h\/y /.test(t))) melde(`${zust.g}: feld gibt ein Objekt ohne hoehe/h/y (${ruf.ohneHoehe.join(", ")}) — Kanal 0 ist keine Höhe`, true); // prettier-ignore
        return f;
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
    // DIE LAGE MIT DEM STOFF DER FORM (A246): die Lage des Wirts, deren Wildnis-Term die Form der Seite am Ursprung trägt — gebaut wie
    // die Welt sie baut (stamm/gelaende-boden.js `_gelaendeFormRufen`: `formGitter` des Wirts, der Stoff in Hundertsteln unter
    // `formPolar`, normalisiert von gelaende-core `erbgutNormal`); der Boden der Welt liest ihren Stoff
    // (`formStoffMisch`: Asche · Lava · Schlacke · Bewuchs mit der Albedo nach Essack, Seager & Pajusalu 2020, 0,02–0,11). Eine Seite,
    // deren derive keinen Radius R trägt, baut in der Welt keine polare Form: dort steht der Boden der Welt ohne Stoff
    function lageMitForm(wirt, K, p) {
        const GK = globalThis.__gelaendeCore,
            A = wirt.constructor,
            L0 = wirt._gelaende(),
            d = K.derive ? K.derive(p) : null;
        if (!(d && d.R > 0)) return { L: L0, form: null };
        const a = A.formGitter(K, p, d),
            { WA, N, r0, rMax } = a;
        const form = {
            quelle: `${zust.g}:studio`.slice(0, 160),
            x: 0,
            z: 0,
            // das Relief trägt die Bühne selbst (Kanal 0 des Felds in den Ecken); die Gestalt der Lage bleibt flach, sonst höbe die Form am
            // Ursprung der Heimat deren Flüsse, wo die Welt sie nie hinlegt (nerv sohle, gelaende-core knotenSohle: 6,01 m unter 43,52 m)
            gitter: { w: WA, n: N, r0, rMax, h: new Array(WA * N).fill(0) },
            stoff: { w: WA / 2, n: (N + 1) / 2, r0, rMax, frisch: Array.from(a.frisch), lava: Array.from(a.lava), bewuchs: Array.from(a.bewuchs) }, // prettier-ignore
        };
        const F = GK.erbgutNormal({ terme: [{ art: "wildnis", formPolar: form }] })[0].form,
            E0 = L0.erbgut,
            L = Object.create(L0);
        Object.defineProperty(L, "erbgut", { value: Object.assign({}, E0, { terme: [Object.assign({}, E0.terme[0], { form: F })].concat(E0.terme.slice(1)), hash: E0.hash + ":" + form.quelle }) }); // prettier-ignore
        return { L, form };
    }
    // DER NERV DES FELDS (A246): trägt die Seite eine Form, deckt ihr Stoff den Boden der Welt am Schlot ganz (`formStoffMisch` → 1);
    // 0 heißt, die Lage des Bodens trägt die Form nicht (der Getter der Lage gewann) — das Feld stünde in der Erde der Heimat
    function feldStoffHaelt(L, form) {
        if (!form) return null;
        const deck = globalThis.__gelaendeCore.formStoffMisch(L, form.x, form.z, [0, 0, 0]);
        return deck >= 0.999 ? null : `der Boden des Felds trägt den Stoff der Form nicht: Deckung am Schlot ${deck.toFixed(3)} (Soll 1) · Täter worlds/huelle/skelett.js lageMitForm`; // prettier-ignore
    }
    // DAS FELD ALS GELÄNDE UNTER DEM AUGE (nicht die Karte von oben): Kanal 0 ist die Höhe in Metern; die Krume färbt der Boden der Welt
    // an der Lage mit dem Stoff der Form (`wirtBoden`, `lageMitForm`) — bis A246 tönte eine Palette des Spiegels Relief und Stoff, ein
    // Nachbau des Bodens; fs: die Brennpunkte [[x, z], …] (Auge, Werk), um die die Maschen fein stehen
    function gelaende(K, p, ext, fs, wirt) {
        const T = buehne.T;
        const xs = brueche(ext, fs.map((q) => q[0])),
            zs = brueche(ext, fs.map((q) => q[1])); // prettier-ignore
        const n = xs.length,
            m = zs.length;
        const f = feldRaster(K, p, xs, zs);
        const pos = new Float32Array(n * m * 3),
            idx = new Uint32Array((n - 1) * (m - 1) * 6);
        let lo = Infinity,
            hi = -Infinity;
        for (const w of f) {
            lo = Math.min(lo, w[0]);
            hi = Math.max(hi, w[0]);
        }
        for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) pos.set([xs[i], f[j * n + i][0], zs[j]], 3 * (j * n + i));
        let q = 0;
        for (let j = 0; j + 1 < m; j++)
            for (let i = 0; i + 1 < n; i++) {
                const a = j * n + i;
                idx.set([a, a + n, a + 1, a + 1, a + n, a + n + 1], q);
                q += 6;
            }
        const geo = new T.BufferGeometry();
        geo.setAttribute("position", new T.BufferAttribute(pos, 3));
        geo.setIndex(new T.BufferAttribute(idx, 1));
        const t1 = performance.now(),
            lf = lageMitForm(wirt, K, p);
        // der Selbsttest des Nervs: die Lage der Heimat ohne die Form feuert, die Lage mit ihr schweigt
        if (lf.form && !feldStoffHaelt(wirt._gelaende(), lf.form)) throw new Error("feldStoffHaelt: der Selbsttest des Nervs feuert nicht");
        const bruch = feldStoffHaelt(lf.L, lf.form);
        if (bruch) melde(zust.g + ": " + bruch, true);
        const me = wirtBoden(wirt, geo, "feld", { L: lf.L, x: 0, y: 0, z: 0 });
        stand.feldStoff = { form: !!lf.form, ms: Math.round(performance.now() - t1) };
        const weit = (b) => b.reduce((w, x, i) => (i ? Math.max(w, x - b[i - 1]) : w), 0);
        const nah = (b, c) => b.reduce((w, x, i) => (i && x >= c && b[i - 1] <= c ? x - b[i - 1] : w), 0);
        return { me, orte: n * m, hoch: hi - lo, masche: { nah: Math.max(nah(xs, fs[0][0]), nah(zs, fs[0][1])), weit: Math.max(weit(xs), weit(zs)) } }; // prettier-ignore
    }

    // ── DIE GEBAUTE FORM (A147): was der Entwurf BAUT, als Körper auf der Bühne der Hülle (Auge, Sonne, Boden der Heimat), in der
    // Reihenfolge der Welt (stamm/feld-dsl.js `_entwurfBauen`): `zeichne(build(p, naehe, true), T)` der Seite · sonst der Bauer ihres
    // Einbaus (`entwurf-<g>.js` im Heim-Studio des Buchs, `bauer({ kern, p, naehe, nurWerk })` mit dem Kern-Block AM SHA als Kern) ·
    // sonst die Netze ihres Baus (Samen-Kern `formSchichten`); ein Feld liegt als Gelände darunter. Die Kosten sind die Bildzeit der
    // Form: Bank-Runde der Hülle (`bankRunde`, n Bilder ohne VSync, dann auf die GPU warten) mit und ohne Form bei 1920 × 1080.
    const BUEHNE_PX = [1920, 1080];
    // DER SCHALTER DER SZENEN-SKALA (A182, `?skala=0.5`, ohne 1): die Welt zeichnet ihre Szene in Ausgabe × Skala (an der Radeon
    // und der OMEN meist 0,5) — die Bühne zeichnet in demselben Maß (samen-core `entwurfPixel`) und zieht es auf die Ausgabe, und
    // die Seite liest dasselbe `pix`, `breite`, `hoehe` wie in der Welt: der Ergänzer sieht, was die Welt zeigt
    const SKALA = +(frage.get("skala") || 1);
    const ZEICHNET = (fov) => S.entwurfPixel(BUEHNE_PX[0], BUEHNE_PX[1], fov, SKALA);
    // DAS FOTO DER SEITE (A246, S9): `?foto=bild|maske` zeichnet die Seite durch DIESELBE Bühne, dasselbe Auge, Licht, Himmel und
    // Grund wie das Paar — ganzes Fenster, ohne Tafel; die Maske weiß auf schwarz mit dem Streifen der Werkbank (ENTWURF_MASKE)
    const FOTO = /^(bild|maske)$/.test(frage.get("foto") || "") ? frage.get("foto") : null;
    const buehne = { T: null, B: null, R: null, teller: null, kam: null, zug: null };
    function buehneAuf() {
        return (buehne.zug = buehne.zug || (async () => {
            const T = await H.weltThree();
            // DER NAMENSRAUM DES ENTWURFS wie in der Welt (studio-bruecke _entwurfFlaecheRufen): die Seite zeichnet gegen `three/webgpu`
            // derselben Import-Karte, der Bootstrap reicht nur eine Auswahl (MeshSSSNodeMaterial fehlte)
            buehne.D = await import("three/webgpu");
            const szene = new T.Scene();
            const B = H.buehne({ szene, uhr: frage.get("uhr") || "frueh" });
            const R = B.renderer;
            R.domElement.style.cssText = "position:fixed;left:0;top:0;width:8px;height:8px;visibility:hidden;pointer-events:none";
            await B.steht;
            R.setPixelRatio(1);
            R.setSize(ZEICHNET(60).breite, ZEICHNET(60).hoehe, false);
            const teller = new T.Group();
            szene.add(teller);
            return Object.assign(buehne, { T, B, R, szene, teller, kam: new T.PerspectiveCamera(36, 1.6, 0.1, 1000) });
        })()); // prettier-ignore
    }
    // der Einbau der Seite: das Buch nennt ihr Heim-Studio, dort liegt `entwurf-<g>.js` (werkbank `entwurf einbau`) oder nichts
    const einbauZug = new Map();
    function einbauVon(g) {
        if (!einbauZug.has(g))
            einbauZug.set(g, (async () => {
                const r = await fetch(new URL("../../scripts/lib/entwurf-buch/" + g + ".json", location.href), { cache: "no-store" });
                const heim = (r.ok && (await r.json()).heim) || {};
                if (!heim.studio) return null;
                const url = new URL("../../" + heim.studio + "/entwurf-" + g + ".js", location.href);
                return (await fetch(url, { method: "HEAD", cache: "no-store" })).ok ? import(url.href) : null;
            })()); // prettier-ignore
        return einbauZug.get(g);
    }
    // p in den Kern des Bauers: jede Vorgabe des Kerns (ein Objekt, das ≥ 3 Namen von p trägt, aufzug `P`) nimmt die Werte von p
    function kernMitP(kern, p) {
        const k = Object.assign({}, kern),
            namen = Object.keys(p);
        for (const n of Object.keys(k)) {
            const v = k[n];
            if (!v || typeof v !== "object" || Array.isArray(v) || ArrayBuffer.isView(v)) continue;
            const teil = namen.filter((x) => x in v && typeof v[x] === typeof p[x]);
            if (teil.length >= Math.min(3, namen.length)) k[n] = Object.assign({}, v, Object.fromEntries(teil.map((x) => [x, p[x]])));
        }
        return k;
    }
    function netzeDerSchichten(L) {
        const T = buehne.T,
            g = new T.Group();
        L.forEach((s, i) => {
            const geo = new T.BufferGeometry();
            geo.setAttribute("position", new T.BufferAttribute(s.pos instanceof Float32Array ? s.pos : Float32Array.from(s.pos), 3));
            if (s.idx) geo.setIndex(new T.BufferAttribute(s.idx instanceof Uint32Array || (s.idx instanceof Uint16Array && s.idx.length % 2 === 0) ? s.idx : Uint32Array.from(s.idx), 1)); // prettier-ignore
            if (s.nor) geo.setAttribute("normal", new T.BufferAttribute(s.nor instanceof Float32Array ? s.nor : Float32Array.from(s.nor), 3));
            else geo.computeVertexNormals();
            const mat = new T.MeshStandardNodeMaterial({ color: new T.Color().setHSL((0.08 + i * 0.137) % 1, 0.22, 0.5), roughness: 0.85, metalness: 0, side: T.DoubleSide }); // prettier-ignore
            let me;
            if (s.inst) {
                me = new T.InstancedMesh(geo, mat, s.inst.length / 16);
                me.instanceMatrix.array.set(s.inst);
                me.instanceMatrix.needsUpdate = true;
            } else me = new T.Mesh(geo, mat);
            me.name = s.name;
            g.add(me);
        });
        return g;
    }
    // Licht, Schild und Linie der Seite sind ihr Werkzeug, nie Werk — Licht und Auge trägt die Bühne
    function nurKoerper(o) {
        const fort = [];
        o.traverse((x) => (x.isLight || x.isSprite || x.isLine || x.isCamera) && x !== o && fort.push(x));
        fort.forEach((x) => x.removeFromParent());
        return o;
    }
    // DER FÜTTERER DES STUDIOS (A159): der Einbau ist samen-core entwurfWerkBauen/Setzen, DERSELBE wie in der Welt (Auge, Lage im
    // Raum des Werks, UMWELT des Blocks, ZEICHNET, Einheit des Lichts) — das Studio reicht nur seine Felder: der Teller als Ort, die
    // Kamera der Bühne als Auge, ihre Sonne, die heutige Sonne als Licht, eine Tiefe ohne Boden (der Teller trägt keinen)
    // die Nähe, die Lage der Linie und das Bett vor dem Boden reicht der Lauf (samen-core entwurfLauf) aus der Stelle, wie in der Welt
    // DIE SONNE DER BÜHNE (samen-core `entwurfSonneDerBuehne`): die Sonne ihres Himmels um seine Gier gedreht, auch unter dem Horizont
    function sonneDerBuehne() {
        const W = buehne.B.welt,
            d = W.himmelUniformen.sunDir.value;
        return S.entwurfSonneDerBuehne([d.x, d.y, d.z], +(W.himmel && W.himmel.gier) || 0);
    }
    function quelle(kam) {
        // DIE SONNE SELBST, wie die Welt sie reicht (`_sonnenRichtung`), nie das Führungslicht der Bühne (`richtung`): das ist in
        // Dämmerung und Nacht der Mond, und das Werk nahm ihn für die volle Sonne — die Fahne stand abends flächig weiß
        const tsl = zust.law.T || {}, [sx, sy, sz] = sonneDerBuehne(), s = { x: sx, y: sy, z: sz }; // prettier-ignore
        const P = ZEICHNET(kam.fov);
        // das Himmelslicht der Bühne (welt-licht `bestrahlung`, dieselbe Rechnung wie die Welt), Anteil der Sonne vor der Luft
        const E = buehne.B.welt.bestrahlung, himmel = E ? E[0].map((x) => x / globalThis.__weltLicht.e0(1)) : null; // prettier-ignore
        // der Namensraum der Seite (buehne.D, `three/webgpu` ganz), nie der Auszug des Bootstraps: eine Haut zeichnet MeshSSSNodeMaterial
        const F = { THREE: buehne.D, tsl, himmel, ort: { x: 0, y: 0, z: 0 }, auge: kam, pix: P.pix, breite: P.breite, hoehe: P.hoehe, skala: P.skala, sonne: [s.x, s.y, s.z], licht: 1, e0: globalThis.__weltLicht.e0(1), tiefe: tsl.float(1), tiefeBei: () => tsl.float(1) }; // prettier-ignore
        if (stand.schnitt) F.schnitt = stand.schnitt; // die Schnittansicht des Entwurfs (Knopf „Schnitt“)
        return F;
    }
    // DIE LAGE DER LINIE (A166): eine Art „linie“ (W.VORKOMMEN.art) liegt in der Welt längs der Bahn eines Laufs — das Studio rechnet
    // DIESELBE Lage (samen-core entwurfLinieLage über gelaende-core aus der Saat, das Gesetz der Hydrosphäre HYDRO_GESETZ, ihre
    // Kachel um das Fenster); das Fenster ist ?ort=x,z (ohne: der Bach an der Ankunft), die Saat ?saat= (ohne: die der Heimat).
    // Der Ort des Werks ist die Mitte des Fensters (die Welt: {fx, 0, fz}), die Höhen sind die der Welt
    const LINIE_HALB = 64;
    // DER ORT EINER REISE (?reise=B,L), für jede Art derselbe: die Lage der Welt nach `satz "reise B L"` (gelaende-core reiseLage)
    // Gedächtnis je Ort (Schlüssel Breite, Länge; die Saat der Welt ist fest): der Ort aus den Ursachen wiegt mehrere Reisen
    const reiseWelten = new Map();
    function reiseLage(br, la) {
        const schl = br + "," + la;
        if (reiseWelten.has(schl)) return reiseWelten.get(schl);
        const P = planetMitLager(br, la);
        const R = Object.assign(globalThis.__gelaendeCore.reiseLage(P, S.EINGANG, br, la, globalThis.SimplexNoise), { schl }); // prettier-ignore
        reiseWelten.set(schl, R);
        // der Selbsttest des Nervs: die Mutante „Treffer 0“ feuert, ein Treffer schweigt
        if (!lagerHaelt({ wert: {}, treffer: 0 }) || lagerHaelt({ wert: {}, treffer: 1 })) throw new Error("lagerHaelt: der Selbsttest des Nervs feuert nicht"); // prettier-ignore
        const bruch = lagerHaelt(P.lagerVorher);
        if (bruch) melde(zust.g + ": " + bruch, true);
        return R;
    }
    // DER NERV DER LAGERSTÄTTE (A246): lag der Wert des Werkers vor, traf ihn der Ruf von gelaende-core reiseTeil genau einmal — sonst
    // zahlte der Faden die Geschichte der Platten selbst (der Schlüssel des Kerns wich: Zeit, Grad statt Bogenmaß, ein zweiter Ruf)
    function lagerHaelt(V) {
        return !V || !V.wert || V.treffer === 1 ? null : `die Lagerstätte des Werkers traf den Ruf der Reise nicht: Treffer ${V.treffer} (Soll 1) — der Faden rechnete sie selbst · Täter worlds/huelle/skelett.js lagerVorher`; // prettier-ignore
    }
    // DER NERV DES GEDÄCHTNISSES: der Bogen wog den Ort mit DERSELBEN Funktion (samen-core entwurfOrtAusUrsachen) — trägt das Paar dort
    // einen anderen Wert, ist bindung.json alt (ein Kern danach), und der Bogen wiegt neu; still, solange beide gleich rechnen
    const bogenGedaechtnis = (paar, b) => !b || Math.abs(paar - b.wert) <= 0.002;
    // DIE LAGERSTÄTTE DER REISE NEBEN DEM FADEN (A246, Bühne kalt 54 s): gelaende-core reiseLage zahlte am Faden die Geschichte der
    // Platten (planet-core planetLagerstaette: 13 Halte, je Halt eine Scheibe mit gelöstem Meer — 5,2 von 7,4 s der Reise). DIESELBE
    // Funktion rechnet ein Werker ab dem Laden der Seite, während der Faden Seite, Gesetz und Matrix liest; ihr Gedächtnis trägt jede
    // Eingabe (Saat, Breite, Länge, Zeit 0 — der Ruf von gelaende-core reiseTeil), ein anderer Schlüssel rechnet am Faden wie vorher.
    // Amdahl 1967: die Bühne wartet nur noch auf den seriellen Rest (node: reiseLage 2454 → 636 ms, Lage byte-gleich)
    const lagerWerk = new Map();
    function lagerVorher(br, la) {
        const b = (br * Math.PI) / 180,
            l = (la * Math.PI) / 180,
            schl = [S.EINGANG, b, l].join("|");
        if (lagerWerk.has(schl)) return lagerWerk.get(schl);
        const quelle = (n) => JSON.stringify(document.querySelector(`script[src*="${n}"]`).src); // dieselbe URL wie die Seite: der Cache trägt sie
        const code = `importScripts(${quelle("samen-core.js")}, ${quelle("planet-core.js")}); const P = self.__planetCore; onmessage = (e) => { const [s, b, l] = e.data; postMessage(P.planetLagerstaette(P.planetPlan(s, P.PLANET_ERDE), b, l, 0)); };`; // prettier-ignore
        const w = new Worker(URL.createObjectURL(new Blob([code], { type: "text/javascript" }))),
            V = { b, l, wert: null };
        V.fertig = new Promise((ok, nein) => {
            w.onmessage = (e) => (w.terminate(), ok((V.wert = e.data)));
            w.onerror = (e) => (w.terminate(), nein(new Error("der Werker der Lagerstätte riss: " + ((e && e.message) || e))));
        });
        w.postMessage([S.EINGANG, b, l]);
        lagerWerk.set(schl, V);
        return V;
    }
    function planetMitLager(br, la) {
        const P0 = globalThis.__planetCore,
            V = lagerWerk.get([S.EINGANG, (br * Math.PI) / 180, (la * Math.PI) / 180].join("|"));
        if (!V || !V.wert) return P0;
        V.treffer = 0;
        const lager = (plan, b, l, z, aus) => (b === V.b && l === V.l && z === 0 ? (V.treffer++, Object.assign(aus || {}, V.wert)) : P0.planetLagerstaette(plan, b, l, z, aus)); // prettier-ignore
        return Object.create(P0, { planetLagerstaette: { value: lager }, lagerVorher: { value: V } });
    }
    // DAS VORKOMMEN EINER ART (A246): der Vertrag nennt VORKOMMEN als Objekt ODER Liste, und die Welt liest beides durch samen-core
    // `entwurfVorkommen` (stamm/studio-bruecke.js) — jeder Leser des Studios fragt hier, nie `.art` am Block: eine Liste trug dort
    // keine Art, und die Haut des Grunds fiel still aus, während das Studio ein Gelände zeichnete, das die Welt nicht baut
    function vorkommen(art) {
        return S.entwurfVorkommen(zust.Wb).find((v) => v.art === art) || null;
    }
    // DIE LAGE EINER FLÄCHE: mit ?reise=B,L der Fuß ?ort=x,z (ohne: 0,0) auf dem Grund der Welt und ihre Größen dort
    function flaecheLage() {
        const V = S.entwurfVorkommen(zust.Wb),
            q = new URLSearchParams(location.search);
        if (!V.length || !q.get("reise") || !V.every((v) => v.art === "flaeche")) return null;
        const [x, z] = (q.get("ort") || "0,0").split(",").map(Number),
            R = reiseLage(...q.get("reise").split(",").map(Number)),
            schl = [R.schl, x, z].join();
        if (zust.flaeche && zust.flaeche.schl === schl) return zust.flaeche;
        const GK = globalThis.__gelaendeCore,
            y = GK.hoehe(R.L, x, z, true);
        zust.flaeche = { schl, x, y, z, reise: R, groessen: GK.flaecheGroessen(zust.Wb, R.L, y) };
        return zust.flaeche;
    }
    // DIE WELT EINER SAAT: die Heimat (?saat=) oder die einer Reise (reiseLage) — EINE je Saat, ihre Landung die Mitte des Fensters
    const saatWelten = new Map();
    function saatWelt(saat, br, la) {
        if (saatWelten.has(saat)) return saatWelten.get(saat);
        const GK = globalThis.__gelaendeCore,
            g = GK.GRUND,
            R = br == null ? null : reiseLage(br, la);
        const L = R ? R.L : GK.lageAus({ seed: saat, baseHeight: g.basis, waterLevel: g.basis - g.meerUnterBasis, ort: null, erbgut: { terme: GK.erbgutNormal(undefined), wildnis: 1 }, regionSize: g.kachel }, globalThis.SimplexNoise); // prettier-ignore
        L.hydroGesetz = GK.HYDRO_GESETZ;
        const W = { saat, R, L, landung: R ? R.landung : { x: 0, z: 0 } };
        saatWelten.set(saat, W);
        return W;
    }
    // DER ORT DER SEITE (A246/A250, Koordinator 18.12.: „der Spiegel ruft entwurfOrtAusUrsachen für Paar und Foto, kein fester
    // Ort, ohne Ort laut“): DIESELBE Funktion wie der Welt-Bogen (samen-core entwurfOrtAusUrsachen — die Ursachen der Seite aus
    // ihrem Bild, das EINE Fenster ± LAUF_DER_SEITE.halb um die Landung, laufWahl, Breite im Band nach Leopold & Maddock 1953,
    // Faktor 2) über die Orte des Planeten, die der Bogen aus dem Klima wog (bindung.json `ort.orte`, entwurf-saug ursachenOrt).
    // Die Hand: ?reise=B,L wiegt nur diesen Ort, ?saat= nur die Heimat dieser Saat. Ohne Ort reißt das Paar, nie ein fester
    // Ersatz. Der Abschnitt freier Bahn (das Fenster LINIE_HALB am Glied, wo seine Bahn am meisten Lauf trägt) multipliziert den Wert.
    // Kosten an Schirm: das Paar zeigt EINEN Ort — es wiegt den ersten des Bogens neu (Lagerstätte im Werker ab dem Laden der
    // Seite, Fenster, Wahl), die Reihung der Orte ist das Gedächtnis des Bogens (drei Orte am Faden: Laden 30,7 s, die Frist 30 s)
    const bogenWerk = new Map();
    function bogenOrte(g) {
        if (!bogenWerk.has(g))
            bogenWerk.set(
                g,
                fetch(new URL(g + "/bindung.json", ORDNER), { cache: "no-store" }).then(async (a) => {
                    const j = a.ok ? await a.json() : null,
                        orte = (j && j.ort && j.ort.orte) || [];
                    if (!orte.length) throw new Error(`kein Ort aus den Ursachen für ${g}: bindung.json nennt keine Orte des Planeten (HTTP ${a.status}; entwurf-saug --matrix ${g} wiegt sie) — ?reise=B,L nennt ihn von Hand`); // prettier-ignore
                    lagerVorher(orte[0].breite, orte[0].laenge);
                    return orte;
                })
            );
        return bogenWerk.get(g);
    }
    async function ortDerSeite() {
        const q = new URLSearchParams(location.search),
            reise = q.get("reise"),
            saat = q.get("saat"),
            schl = [zust.g, zust.hash, reise, saat].join("|");
        if (zust.ortSeite && zust.ortSeite.schl === schl) return zust.ortSeite;
        const E = S.entwurfEinstellung(zust.law);
        if (!E.e) throw new Error("die Linie steht an keinem Lauf — der Seite fehlt " + E.fehlt.join(" · "));
        const lauf = S.einstellungLauf(zust.kern, E.e);
        if (lauf.fehlt) throw new Error("die Linie steht an keinem Lauf — " + lauf.fehlt);
        if (!(lauf.ufer[0] > 0 && lauf.ufer[1] > 0)) throw new Error(`das Gesetz der Seite nennt am Scheitel kein Ufer (${lauf.ufer.join(" / ")})`);
        let orte = null,
            bogen = null;
        if (reise) orte = [reise.split(",").map(Number)];
        else if (!saat) {
            bogen = (await bogenOrte(zust.g))[0];
            orte = [[bogen.breite, bogen.laenge]];
        }
        if (orte) await Promise.all(orte.map(([b, l]) => lagerVorher(b, l).fertig));
        stand.vorUhr.lager = Math.round(performance.now()); // die Lagerstätte des Werkers steht (ms seit dem Laden der Seite)
        const GK = globalThis.__gelaendeCore,
            LDS = S.LAUF_DER_SEITE,
            t0 = performance.now();
        const kand = orte ? orte.map(([b, l]) => ({ b, l, welt: () => saatWelt("reise " + b + "," + l, b, l) })) : [{ b: null, l: null, welt: () => saatWelt(saat) }]; // prettier-ignore
        const abschnitt = (W) => ({ frei: (x, z) => (kachelHydro(W, x, z), !S.entwurfLinieStelle(GK, W.L, x, z).nein), halb: LINIE_HALB }); // prettier-ignore
        const OU = S.entwurfOrtAusUrsachen(GK, E.e, lauf, kand, { abschnitt });
        if (!OU.ort) throw new Error(`kein Ort aus den Ursachen für ${zust.g}: an ${kand.length} Orten trägt im Fenster ± ${LDS.halb} m kein Glied eines Laufs Wasser über dem Meer (${OU.je.map((j) => j.b + "/" + j.l + " " + j.wahl.glieder + " Glieder").join(" · ")})`); // prettier-ignore
        const wahl = OU.wahl;
        // der Selbsttest des Nervs: die Mutante „bindung.json alt (Bogen 1,2 statt 1,612)“ feuert, derselbe Wert schweigt
        if (bogenGedaechtnis(1.612, { wert: 1.2 }) || !bogenGedaechtnis(1.612, { wert: 1.612 })) throw new Error("bogenGedaechtnis: der Selbsttest des Nervs feuert nicht"); // prettier-ignore
        // ein Zeuge, kein Richter: er nennt den Bruch in der Tafel und der Konsole, das Bild des Paars bleibt stehen
        stand.nerv = null;
        if (!bogenGedaechtnis(OU.je[0].wert, bogen)) (stand.nerv = `NERV bogenGedaechtnis: ${zust.g}: bindung.json ist alt — der Bogen wog ${bogen.breite}/${bogen.laenge} ${bogen.wert == null ? "ohne Gewicht der Ursachen (nur Klima-Abstand " + bogen.abstand + ")" : "mit " + bogen.wert}, das Paar dort mit ${OU.je[0].wert} (entwurf-saug --matrix ${zust.g} wiegt neu)`), console.warn(stand.nerv); // prettier-ignore
        if (wahl.beste.guete < LDS.mind) melde(`${zust.g}: der Lauf der Welt trägt ${wahl.beste.breite} m, die Seite ${wahl.soll} m — Güte ${wahl.beste.guete} unter ${LDS.mind} (Leopold & Maddock 1953)`, true); // prettier-ignore
        zust.ortSeite = { schl, lauf, W: OU.W, wahl, fenster: OU.fenster, ort: OU.ort, je: OU.je.map(({ b, l, wert }) => ({ b, l, wert })), bogen: bogen ? "Bogen " + (await bogenOrte(zust.g)).map((o) => o.breite + "/" + o.laenge + " " + (o.wert == null ? "Abstand " + o.abstand : o.wert)).join(" > ") + (stand.nerv ? " · " + stand.nerv : "") : null, ms: Math.round(performance.now() - t0) }; // prettier-ignore
        stand.ortSeite = { ort: OU.ort, je: zust.ortSeite.je, ms: zust.ortSeite.ms };
        return zust.ortSeite;
    }
    // DIE WELT DER LINIE: die des Orts der Seite (ortDerSeite, beim Laden der Seite gewogen)
    function linieWelt() {
        if (!zust.ortSeite) throw new Error("der Ort der Seite steht nicht — laden wiegt ihn (ortDerSeite) vor dem ersten Bild");
        return zust.ortSeite.W;
    }
    // die Hydrosphäre der Kachel um (x, z) in W.L — wie die Welt dort kalt lüde; Gedächtnis je Kachel (Schlüssel Saat und Kachel,
    // wegwerfbar): zwei Läufe einer Kachel rechnen sie einmal; → ms der Rechnung (0 aus dem Gedächtnis)
    function kachelHydro(W, x, z) {
        const GK = globalThis.__gelaendeCore,
            g = GK.GRUND,
            L = W.L,
            half = g.kachel / 2,
            kx = Math.floor((x + half) / g.kachel),
            kz = Math.floor((z + half) / g.kachel),
            kk = kx + "," + kz,
            hydro = zust.linieHydro && zust.linieHydro.saat === W.saat ? zust.linieHydro : (zust.linieHydro = { saat: W.saat, je: new Map() }); // prettier-ignore
        let ms = 0;
        if (!hydro.je.has(kk)) {
            const t = performance.now();
            L.hydroComputing = true;
            hydro.je.set(kk, GK.hydrosphaere(L, L.hydroGesetz, (x, z) => GK.hoehe(L, x, z, true), kx || kz ? { x: kx * g.kachel - half, z: kz * g.kachel - half } : null)); // prettier-ignore
            L.hydroComputing = false;
            ms = performance.now() - t;
        }
        L.hydrosphere = hydro.je.get(kk);
        return ms;
    }
    // DIE LAGE DER LINIE: am Lauf der Seite am Ort aus den Ursachen (ortDerSeite, gerastert auf 32 m wie der Einbau); ohne Paar
    // nennt ?ort=x,z die Stelle in dieser Welt von Hand
    function linieLage() {
        if (!vorkommen("linie")) return null;
        const q = new URLSearchParams(location.search),
            W = linieWelt(),
            LS = zust.ortSeite,
            saat = W.saat,
            raster = (e) => [Math.round(e.x / 32) * 32, Math.round(e.z / 32) * 32],
            kandidaten = !stand.paarAn && q.get("ort") ? [q.get("ort").split(",").map(Number)] : LS.wahl.liste.map(raster),
            schl = saat + "@" + kandidaten.map((o) => o.join(",")).join(";");
        if (zust.linie && zust.linie.schl === schl) return zust.linie;
        const GK = globalThis.__gelaendeCore,
            L = W.L,
            t0 = performance.now();
        // die Lage am Ort o: die Hydrosphäre seiner Kachel, dann samen-core entwurfLinieLage — wie die Welt dort kalt lüde
        const uhr = { hydro: 0, lage: 0, kacheln: 0 };
        const lageAm = (o) => {
            const hm = kachelHydro(W, o[0], o[1]);
            if (hm) uhr.kacheln++;
            uhr.hydro += hm;
            const t = performance.now();
            const warum = {};
            const lage = S.entwurfLinieLage(GK, L, { x: o[0], z: o[1], halb: LINIE_HALB, m: 2, fein: 0.5, schritt: 8, warum, hoehe: (x, z) => GK.hoehe(L, x, z, true) }); // prettier-ignore
            uhr.lage += performance.now() - t;
            return { o, lage, warum };
        };
        // der Lauf der Seite ist das beste Glied der Wahl, das eine Bahn trägt: ein Glied, das ganz im Becken eines Sees liegt
        // (entwurfLinieLage warum.see), ist dort kein Lauf — das nächste der Liste steht
        const verworfen = [];
        let A = null;
        for (const o of kandidaten) {
            A = lageAm(o);
            if (A.lage && A.lage.bahn && A.lage.bahn.n > 2) break;
            verworfen.push(o.join("/") + " " + JSON.stringify(A.warum));
        }
        zust.linie = { schl, saat, x: A.o[0], z: A.o[1], L, lage: A.lage && A.lage.bahn && A.lage.bahn.n > 2 ? A.lage : null, warum: A.warum, verworfen, rang: kandidaten.indexOf(A.o), seite: LS, ms: Math.round(performance.now() - t0), uhr: { hydro: Math.round(uhr.hydro), lage: Math.round(uhr.lage), kacheln: uhr.kacheln } }; // prettier-ignore // prettier-ignore
        return zust.linie;
    }
    // DIE LAGE DER WAND (Koordinator 17.12.; Schöpfer: „beim vulkan doch ein spiegelstudio, wieso nichtmehr?“): ein Wandkörper steht in
    // der Welt an EINER gefundenen Stufe, gebogen und so lang, wie sie trägt — das Studio liest DENSELBEN Ort (gelaende-core reiseLage,
    // wandOrtFinde, wandWerkGroessen, wandWerkStand): ?reise=B,L (ohne: 36,126) und ?ort=x,z im Raster der Suche (ohne: −357,280, eine
    // Wand von 98 m auf gewachsenem Grund). Der Nullpunkt der Bühne ist ihr Fuß
    const WAND_LAGE = Object.freeze({ reise: "36,126", ort: "-357,280", raster: 200, rand: 60, m: 2 });
    function wandLage() {
        if (!S.entwurfVorkommen(zust.Wb).some((v) => /\bwandKoerper\b/.test(String(v.buch)))) return null;
        const q = new URLSearchParams(location.search),
            [br, la] = (q.get("reise") || WAND_LAGE.reise).split(",").map(Number),
            o = (q.get("ort") || WAND_LAGE.ort).split(",").map((v) => Math.round(+v / WAND_LAGE.raster) * WAND_LAGE.raster),
            schl = [br, la, ...o].join(",");
        if (zust.wand && zust.wand.schl === schl) return zust.wand;
        const GK = globalThis.__gelaendeCore,
            t0 = performance.now();
        const R = reiseLage(br, la);
        const h = (x, z) => GK.hoeheHerkunft(R.L, x, z, null).erdbau,
            b = GK.wandOrtFinde(h, o[0], o[1]);
        zust.wand = { schl, reise: R, b, h, ms: Math.round(performance.now() - t0) };
        return zust.wand;
    }
    // der Boden um die Wand, wie ihn die Welt zeichnet (Grund samt Erdbau), gegen ihren Fuß
    function wandBoden(Wa, wirt) {
        const { b, h } = Wa,
            V = b.verlauf,
            halb = Math.max(-V.x0, V.x0 + (V.n - 1) * V.dx, b.hoehe) + WAND_LAGE.rand,
            n = Math.ceil((2 * halb) / WAND_LAGE.m) + 1,
            hh = new Float32Array(n * n);
        for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) hh[i + j * n] = h(b.xF - halb + i * WAND_LAGE.m, b.zF - halb + j * WAND_LAGE.m) - b.yF; // prettier-ignore
        const me = linieBoden({ x0: -halb, z0: -halb, m: WAND_LAGE.m, nx: n, nz: n, h: hh }, wirt, { L: Wa.reise.L, x: b.xF, y: b.yF, z: b.zF }),
            P = me.geometry.attributes.position.array,
            sn = Math.sin(b.richtung),
            cs = Math.cos(b.richtung);
        // der Boden weicht dem Werk (gelaende-core wandBodenWeicht), wie der Boden-Stoff der Welt es je Ecke tut
        for (let i = 0; i < P.length; i += 3) {
            const d = globalThis.__gelaendeCore.wandBodenWeicht(b, P[i] * cs - P[i + 2] * sn, P[i + 1], P[i] * sn + P[i + 2] * cs);
            (P[i] += d * sn), (P[i + 2] += d * cs);
        }
        me.geometry.attributes.aMorphTarget.array.set(P); // das Ziel des Geomorphs ist die gewichene Lage
        return me;
    }
    // der Grund des Fensters (lage.grund) als Boden der Bühne: dieselbe Fläche, auf die die Welt das Werk legt; `ort` = { L, x, y, z }
    // die Lage der Welt und der Ursprung des Fensters in ihr (Welt = Fenster + Ursprung)
    // A246: wo der Grund der Lage keine Höhe trägt (NaN), steht die Höhe der Welt am selben Ort (gelaende-core `hoehe` mit der
    // Rinne, dieselbe Frage wie das Auge `unter`) statt eines Lochs; die Ecken trägt der Boden der Welt am Ort (`wirtBoden`)
    // DER BODEN IM KEGEL DES AUGES (A246, die Frist der Bühne): mit `kegel` = { x, z, dx, dz, cos, r0 } (aus `blickKegel`) trägt
    // der Boden nur die Maschen, deren Mitte das Auge sieht — die Welt färbt je Ecke (`_bodenFarbeAt`, `felsStoff`, ≈ 0,1 ms), der
    // ganze Grund (257² Ecken) kostete die kalte Bühne 7,3 von 30 s, die Hälfte davon hinter dem Auge; im Bild steht dieselbe Ecke
    // mit derselben Farbe (Assarsson & Möller 2000: was außerhalb des Kegels liegt, trägt 0 Pixel). Ohne Kegel der ganze Grund
    // der waagrechte Kegel des Auges: die Richtung zum Ziel, der halbe Winkel aus fov und dem breitesten Bild (≥ 16:9) mit 15° Rand,
    // dazu der Kreis unter dem Auge (3 × Höhe über dem Grund, ≥ 4 m: was steiler als 18° unter dem Horizont liegt); blickt das
    // Auge steiler als 80° (der Satellit), sieht es rundum — kein Kegel
    function blickKegel(auge, ziel, fov, aspekt, ueberGrund) {
        const [dx, dy, dz] = [ziel[0] - auge[0], ziel[1] - auge[1], ziel[2] - auge[2]],
            n = Math.hypot(dx, dz),
            rad = Math.PI / 180;
        if (!(n > 0) || Math.abs(Math.atan2(dy, n)) + (fov / 2) * rad > 80 * rad) return null;
        const halb = Math.atan(Math.tan((fov / 2) * rad) * Math.max(aspekt || 0, 16 / 9)) + 15 * rad;
        return { x: auge[0], z: auge[2], dx: dx / n, dz: dz / n, cos: Math.cos(Math.min(halb, Math.PI)), r0: Math.max(4, 3 * (ueberGrund > 0 ? ueberGrund : 0)) }; // prettier-ignore
    }
    function imKegel(K, x, z) {
        const [dx, dz] = [x - K.x, z - K.z],
            r = Math.hypot(dx, dz);
        return r < K.r0 || dx * K.dx + dz * K.dz >= r * K.cos;
    }
    function linieBoden(gr, wirt, ort, kegel) {
        const T = buehne.T,
            GK = globalThis.__gelaendeCore,
            pos = new Float32Array(gr.nx * gr.nz * 3),
            neu = new Int32Array(gr.nx * gr.nz).fill(-1),
            idx = [];
        let loch = 0,
            ecken = 0;
        const ecke = (k) => {
            if (neu[k] >= 0) return neu[k];
            const x = gr.x0 + (k % gr.nx) * gr.m,
                z = gr.z0 + Math.floor(k / gr.nx) * gr.m,
                h0 = gr.h[k],
                h = Number.isNaN(h0) && ort ? (loch++, GK.hoehe(ort.L, x + ort.x, z + ort.z, true) - (ort.y || 0)) : h0;
            pos.set([x, h || 0, z], ecken * 3);
            return (neu[k] = ecken++);
        };
        for (let j = 0; j < gr.nz - 1; j++)
            for (let i = 0; i < gr.nx - 1; i++) {
                const k = i + j * gr.nx;
                if ([k, k + 1, k + gr.nx, k + gr.nx + 1].some((r) => Number.isNaN(gr.h[r]) && !ort)) continue;
                if (kegel && !imKegel(kegel, gr.x0 + (i + 0.5) * gr.m, gr.z0 + (j + 0.5) * gr.m)) continue;
                const [a, b, c, d] = [ecke(k), ecke(k + 1), ecke(k + gr.nx), ecke(k + gr.nx + 1)];
                idx.push(a, c, b, b, c, d);
            }
        zust.bodenLoch = { loch, ecken, grund: gr.nx * gr.nz };
        const geo = new T.BufferGeometry();
        geo.setAttribute("position", new T.BufferAttribute(pos.slice(0, ecken * 3), 3));
        geo.setIndex(new T.BufferAttribute(Uint32Array.from(idx), 1));
        geo.computeVertexNormals();
        return wirtBoden(wirt, geo, "boden der welt", ort);
    }
    // DIE WELT DES WIRTS AM ORT DER LAGE (A246): derselbe Wirt, dessen Gelände die Lage `L` ist (die Saat und die Genese der Welt
    // aus ihr) — jede Methode der Welt, die `_gelaende()` liest (Ufer, Sohle, Korn, Bank, Feuchte, Feld), antwortet dort, wie die
    // Welt an diesem Ort kalt lüde; das Gedächtnis trägt die Lage
    function wirtAm(wirt, L) {
        if (zust.wirtAm && zust.wirtAm.L === L && zust.wirtAm.wirt === wirt) return zust.wirtAm.welt;
        const welt = Object.create(wirt);
        welt._gelaende = () => L;
        welt.state = Object.assign(Object.create(wirt.state), { worldMeta: { seed: String(L.seed), genVersion: 2 }, worldField: null }); // prettier-ignore
        zust.wirtAm = { L, wirt, welt };
        return welt;
    }
    // DER BODEN DES WIRTS (A243): jeder Boden des Studios ist der Stoff der Welt (`_getVoxelChunkMaterial`) mit den Attributen,
    // die er liest (worlds/gelaende/boden.js 62–76: Erde aus BODEN_FARBE.dirt, die Normale mit der Mulde 0, die Himmels-Sicht offen,
    // die Zunge der Schneegrenze je Ecke aus gelaende-core `schneeZunge`, kein Moos, das Ziel des Geomorphs die Lage selbst) — die
    // Hand-Farben 0x5b6a3c und 0x4a3b2a fielen. DER BODEN AM ORT (A246, Koordinator 18.12.: „der Spiegel färbt nichts selbst“): mit
    // `ort` = { L, x, y, z } trägt jede Ecke, was das Boden-Gesetz der Welt am selben Ort gibt — die Welt selbst färbt sie
    // (`_attachVoxelFieldColors` des Wirts an der Lage: `_bodenFarbeAt` mit Sohle, Ufer, Korn, Nässe, dazu `_felsStoff` mit dem Moos
    // und dem Schutt, die Zunge der Schneegrenze), an den Ecken in Welt-Koordinaten; bis A246 malte der Spiegel jede Ecke trocken in
    // BODEN_FARBE.dirt, ein Nachbau des Bodens. Ohne `ort` (die Fläche ohne Lage) die Erde der Palette
    function wirtBoden(wirt, geo, name, ort) {
        const T = buehne.T,
            A = wirt && wirt.constructor;
        if (!wirt || typeof wirt._getVoxelChunkMaterial !== "function" || !A.BODEN_FARBE) throw new Error("die Bühne trägt keinen Wirt mit dem Boden-Stoff (huelle.js B.engine · stamm _getVoxelChunkMaterial)"); // prettier-ignore
        if (!geo.attributes.normal) geo.computeVertexNormals();
        const n = geo.attributes.position.count,
            P = geo.attributes.position,
            N = geo.attributes.normal,
            erde = A.BODEN_FARBE.dirt;
        const vier = (f) => {
            const a = new Float32Array(n * 4);
            for (let i = 0; i < n; i++) a.set(f(i), 4 * i);
            return new T.BufferAttribute(a, 4);
        };
        const nv = (i, w) => [N.getX(i), N.getY(i), N.getZ(i), w];
        if (ort) {
            const schieb = (s) => { for (let i = 0; i < P.array.length; i += 3) (P.array[i] += s * ort.x), (P.array[i + 1] += s * (ort.y || 0)), (P.array[i + 2] += s * ort.z); }; // prettier-ignore
            schieb(1);
            wirtAm(wirt, ort.L)._attachVoxelFieldColors(geo);
            schieb(-1);
            if (!geo.attributes.color || geo.attributes.color.itemSize !== 3 || !geo.attributes.aMoos) throw new Error("der Wirt färbte den Boden am Ort nicht (stamm/gelaende-boden.js _attachVoxelFieldColors)"); // prettier-ignore
            const C = geo.attributes.color;
            const farbe = (i) => [C.getX(i), C.getY(i), C.getZ(i), 0];
            geo.setAttribute("color", vier(farbe)); // Stufe 0, kein Geomorph
            geo.setAttribute("aFarbeZiel", vier(farbe));
        } else {
            geo.setAttribute("color", vier(() => [erde[0], erde[1], erde[2], 0])); // Stufe 0, kein Geomorph
            geo.setAttribute("aFarbeZiel", vier(() => [erde[0], erde[1], erde[2], 0])); // kein Schutt
            const Lz = wirt._gelaende(),
                zunge = new Float32Array(n);
            for (let i = 0; i < n; i++) zunge[i] = globalThis.__gelaendeCore.schneeZunge(Lz, P.getX(i), P.getZ(i));
            geo.setAttribute("aZunge", new T.BufferAttribute(zunge, 1));
            geo.setAttribute("aMoos", new T.BufferAttribute(new Float32Array(n), 1)); // ohne felsStoff: kein Moos (B15)
        }
        geo.setAttribute("normal", vier((i) => nv(i, 0))); // die Mulde 0
        geo.setAttribute("aNormalZiel", vier((i) => nv(i, 1))); // die Himmels-Sicht offen
        geo.setAttribute("aMorphTarget", new T.BufferAttribute(Float32Array.from(P.array), 3));
        const me = new T.Mesh(geo, wirt._getVoxelChunkMaterial());
        me.name = name;
        me.receiveShadow = true;
        return me;
    }
    // DIE BÜCHER, DIE DER SPIEGEL RECHTS ZEICHNET (A243): je Teil des SPIEGELS der Seite mit dem Urteil „lesen“ der Zeichner des
    // Wirts, der dieselbe Sache malt — rechts im Paar steht das Werk des Buchs, wo die Seite es dem Buch lässt. Was der Spiegel
    // keinem Zeichner zuweist, steht als Zeile des Ergänzers; ein Zeichner, der an Kacheln der Welt hängt, steht UNGESEHEN mit Datei:Zeile
    const ZEICHNER_DES_WIRTS = [
        { name: "Bewuchs", fang: /phyto-wald|FOREST_PACK|Galerie-Wald/, zeichner: "phyto-wald planForestCell · forestStehende · B.werk je Art (das Klima des Orts ?reise)" }, // prettier-ignore
        { name: "Boden", fang: /^Grund unter dem Werk/, zeichner: "wirt._getVoxelChunkMaterial (worlds/gelaende/boden.js 62–76)" },
        // A245: das Wasser des Laufs wohnt im Kern — die Welt schreibt jede Ecke ihrer Haut mit gelaende-core `wasserEcke`, der
        // Spiegel baut die Haut über der Bahn mit `laufWasserNetz` (dieselbe Ecke) und malt sie mit dem Stoff des Wirts
        { name: "Wasser des Laufs", fang: /^Spiegel und Sohle längs der Bahn/, zeichner: "gelaende-core laufWasserNetz · wasserEcke · wirt._ensureHydroSurfaceMaterial (stamm/bild-sicht.js 1470)" }, // prettier-ignore
    ];
    const UNGESEHEN = [];
    // DER NERV DER BÜCHER RECHTS (A243): jedes Buch, das der Spiegel rechts dem Wirt lässt und das sein Zeichner im Studio sieht, zeichnet
    // dort mehr als nichts — der Wald des Orts ist nie leer, wo der Kern ihn an diesem Klima pflanzt (Wert: Bücher, die rechts zeichnen;
    // Mutante `?mutante=wald-leer` reißt ihn). Rein, O(Bücher), auf Werten, die das Paar ohnehin rechnet
    function spiegelBuecherHaelt(b) {
        if (!b || b.zeige === "entwurf") return { zeichnen: 0, bruch: "" };
        const genannt = [...new Set(b.zeichnet.map((z) => z.buch))],
            // leer heißt: das Klima des Orts trägt Wald (wuchs.wald > 0, gelaende-core ortWuchs) und der Spiegel zeichnet 0 — trägt es
            // keinen (48/84: Niederschlag 208 mm, wald 0), sind 0 Bäume das Gesetz des Orts, kein Bruch des Spiegels
            leer = genannt.filter((n) => n === "Bewuchs" && b.wald && b.wald.wuchs && b.wald.wuchs.wald > 0 && !(b.wald.baeume > 0)), // prettier-ignore
            s = b.wald && b.wald.saum,
            // A227: am Rand des Laufs ist der Boden nass — die Feuchte, die der Spiegel dem Wald reicht, trägt dort die Ufer-Nische
            // (FOREST_PACK.ufer, phyto-wald 711; Mutante `?mutante=ufer-trocken` nimmt dem Spiegel den Lauf)
            trocken = s && Number.isFinite(s.rand) && s.schwelle > 0 && s.rand < s.schwelle;
        const bruch = [
            leer.length ? `spiegelBuecherHaelt: das Buch ${leer.join(" · ")} steht rechts im Spiegel und zeichnet 0 (Bäume ${b.wald.baeume} in ${b.wald.zellen} Zellen) — Täter worlds/huelle/skelett.js waldDesBuchs` : "", // prettier-ignore
            trocken ? `spiegelBuecherHaelt: die Feuchte am Rand des Laufs ${s.rand.toFixed(2)} < FOREST_PACK.ufer ${s.schwelle} — der Spiegel reicht dem Wald den Lauf nicht (Saum ${s.m} m: Ufer ${s.ufer} von ${s.baeume}) — Täter worlds/huelle/skelett.js waldDesBuchs feuchte` : "", // prettier-ignore
        ].filter(Boolean);
        return { zeichnen: genannt.length - leer.length, bruch: bruch.join(" · ") };
    }
    {
        // der Selbsttest des Nervs: Mutante „Wald des Klimas 0,8, 0 Bäume“ feuert; 0 Bäume bei Wald 0 und 5 Bäume bei 0,8 schweigen
        const b = (wald, baeume) => ({ zeichnet: [{ buch: "Bewuchs" }], wald: { baeume, zellen: 100, wuchs: { wald } } });
        if (!spiegelBuecherHaelt(b(0.8, 0)).bruch || spiegelBuecherHaelt(b(0, 0)).bruch || spiegelBuecherHaelt(b(0.8, 5)).bruch) throw new Error("spiegelBuecherHaelt: der Selbsttest des Nervs feuert nicht"); // prettier-ignore
    }
    function spiegelRechts(W) {
        const S0 = Array.isArray(W && W.SPIEGEL) ? W.SPIEGEL : [],
            zeichnet = [],
            ergaenzer = [];
        for (const z of S0) {
            if (!z || z.urteil !== "lesen") continue;
            const text = `${z.gesetz} ${z.buch || ""} ${z.grund || ""}`,
                Z = ZEICHNER_DES_WIRTS.find((q) => q.fang.test(q.name === "Bewuchs" ? text : z.gesetz));
            if (Z) zeichnet.push({ gesetz: z.gesetz, buch: Z.name, zeichner: Z.zeichner });
            else ergaenzer.push(`${z.gesetz} (${z.buch || "kein Buch"}) — der Spiegel trägt keinen Zeichner des Wirts`);
        }
        return { zeichnet, ergaenzer, ungesehen: UNGESEHEN.map((u) => `${u.name}: ${u.wo}`), zeichnetSeite: (W && W.ZEICHNET) || null };
    }
    // DAS WASSER DES LAUFS (A245): die Haut über der Bahn der Lage (samen-core entwurfLinieLage: x, z, Spiegel, Breite je Zeile) baut
    // der Kern (`laufWasserNetz`, jede Ecke `wasserEcke` — dieselbe Funktion, mit der die Welt ihre Wasser-Haut schreibt), die Tiefe
    // aus dem gezeichneten Grund des Fensters; gemalt mit dem Stoff des Wirts (`_ensureHydroSurfaceMaterial`, stamm/bild-sicht.js
    // 1470). Der Nerv `laufWasserHaelt` prüft auf den Ecken, die das Bild ohnehin baut (Mutante `?mutante=wasser-steigt` reißt ihn)
    function wasserDesLaufs(wirt, Li, mutante = "") {
        const T = buehne.T,
            GK = globalThis.__gelaendeCore,
            [lage, ox, oz] = [Li.lage, Li.x, Li.z];
        if (!wirt || typeof wirt._ensureHydroSurfaceMaterial !== "function") throw new Error("die Bühne trägt keinen Wirt mit dem Stoff des Wassers (stamm/bild-sicht.js _ensureHydroSurfaceMaterial)"); // prettier-ignore
        // die Ecke trägt die Art des Laufs wie in der Welt (A250 aFluss, gelaende-core `laufFlussAn` fragt `flussAm` am Ort der
        // WELT): die Bahn der Lage steht im Fenster um (ox, oz) verschoben, das Netz rechnet in der Welt und kehrt ins Fenster
        const bW = Object.assign({}, lage.bahn, { x: lage.bahn.x.map((v) => v + ox), z: lage.bahn.z.map((v) => v + oz) });
        const N = GK.laufWasserNetz(bW, { L: Li.L, boden: (x, z) => linieGrundBei(lage.grund, x - ox, z - oz) });
        for (let i = 0; i < N.positions.length; i += 3) [N.positions[i], N.positions[i + 2]] = [N.positions[i] - ox, N.positions[i + 2] - oz]; // prettier-ignore
        if (mutante === "wasser-steigt") N.positions[4] += 1; // die erste nasse Ecke steigt 1 m über den Spiegel
        const bruch = GK.laufWasserHaelt(lage.bahn, N),
            geo = new T.BufferGeometry();
        geo.setAttribute("position", new T.BufferAttribute(new Float32Array(N.positions), 3));
        GK.wasserEckeLegen(geo, T.BufferAttribute, N.positions.length / 3, N, true, "worlds/huelle/skelett.js wasserDesLaufs"); // die Ecken aus der EINEN Liste (gelaende-core WASSER_ECKE)
        geo.setIndex(new T.BufferAttribute(Uint32Array.from(N.indices), 1));
        const mat = wirt._ensureHydroSurfaceMaterial();
        if (!mat) throw new Error("der Wirt gibt keinen Stoff des Wassers (stamm/bild-sicht.js _ensureHydroSurfaceMaterial → null)");
        const me = new T.Mesh(geo, mat);
        me.name = "wasser des laufs";
        me.userData = { isHydrosphere: true, hydroKind: "lauf-wasser-netz" };
        const G = new T.Group();
        G.name = "wasser des buchs";
        G.add(me);
        return { G, ecken: N.positions.length / 3, nass: N.nass, fluss: N.aFluss.filter((a) => a === 1).length, bruch };
    }
    // DER WALD DES BUCHS (A243): die Arten wählt der Kern am Ort (phyto-wald planForestCell + forestStehende, wie der Wirt
    // `_forestCellDarts` stamm/vegetation-wiese.js 4163–4183) mit dem Klima der Reise (?reise=B,L: wuchs, Schnee, Waldstufe der
    // gelaende-core) über dem Grund des Paars; jede Art gießt die Bühne aus dem Buch der Welt (`B.werk`). Der Grund ist der der
    // Welt am Lauf (samen-core entwurfLinieLage: Höhen absolut, x/z um `mitte`): der Kern plant in Metern der Welt, die Bühne
    // zeichnet um die Mitte; das Bett trägt kein Holz (der Spiegel der Bahn ist dort das Wasser)
    async function waldDesBuchs(wirt, lage, L, mutante = "", auge = null) {
        const T = buehne.T,
            A = wirt.constructor,
            GK = globalThis.__gelaendeCore,
            PC = globalThis.__phytoCore;
        if (!PC || typeof PC.planForestCell !== "function" || typeof PC.forestStehende !== "function") throw new Error("die Bühne lädt phyto-core ohne planForestCell/forestStehende"); // prettier-ignore
        if (!A.FOREST || !A.PLACEMENT_DENSITY) throw new Error("der Wirt trägt kein AnazhRealm.FOREST / PLACEMENT_DENSITY (stamm/vegetation-wiese.js 4869)");
        if (!lage.mitte) throw new Error("die Lage der Linie nennt keine Mitte in der Welt (samen-core entwurfLinieLage)");
        const gr = lage.grund,
            bahn = lage.bahn,
            [mx, mz] = lage.mitte,
            F = A.FOREST;
        // x/z der Welt → die Masche des Grunds um die Mitte
        const h = (x, z) => {
            const i = Math.min(gr.nx - 1, Math.max(0, Math.round((x - mx - gr.x0) / gr.m))),
                j = Math.min(gr.nz - 1, Math.max(0, Math.round((z - mz - gr.z0) / gr.m)));
            return gr.h[i + j * gr.nx];
        };
        // die nächste Zeile der Bahn (x/z der Welt) → { d: Abstand zur Mitte, k }
        const naechste = (x, z) => {
            let best = Infinity,
                k = -1;
            for (let q = 0; q < bahn.n; q++) {
                const d = (bahn.x[q] + mx - x) ** 2 + (bahn.z[q] + mz - z) ** 2;
                if (d < best) [best, k] = [d, q];
            }
            return { d: Math.sqrt(best), k };
        };
        // der Spiegel der Bahn an der nächsten Zeile, im Bett (|quer| < halbe Breite) das Wasser des Laufs
        const lauf = (x, z) => {
            const r = naechste(x, z);
            return r.k >= 0 && r.d < bahn.breite[r.k] / 2 ? bahn.spiegel[r.k] : -Infinity;
        };
        // DIE FEUCHTE DES ORTS SAMT FLUSS (A227): DASSELBE Gesetz wie der Wirt (`_feuchteAt` stamm/gelaende-boden.js 3231, die
        // Konstanten AnazhRealm.FEUCHTE) über dem Lauf des Paars — die Nähe: smoothstep vom Rand (Halbbreite ≥ 1 m) bis
        // flussReichweite darüber hinaus; die Niederung: über dem Spiegel von See und Lauf hoeheNah → hoeheFern, × hoeheGewicht;
        // das Maximum. Bis hier reichte das Studio 0,55 − (y − Meer)/400 (nie ≥ FOREST_PACK.ufer 0,6): kein Galerie-Wald am Ufer.
        // Band: der Ufer-Saum reicht 10–30 m vom Rand (Lee, Smyth & Boutin 2004, J. Environ. Manage. 70: 165; Wenger 1999: 30 m)
        const FE = A.FEUCHTE;
        if (!FE || !(FE.flussReichweite > 0) || !(FE.hoeheFern > FE.hoeheNah)) throw new Error("der Wirt trägt kein AnazhRealm.FEUCHTE (stamm/gelaende-boden.js 5532)"); // prettier-ignore
        const glatt = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
        const ueberBand = (ueber) => glatt((FE.hoeheFern - ueber) / (FE.hoeheFern - FE.hoeheNah)) * FE.hoeheGewicht;
        const trocken = mutante === "ufer-trocken";
        const feuchte = (x, z, sy) => {
            const r = naechste(x, z);
            let fluss = 0,
                nieder = ueberBand(sy - GK.landSpiegel(L, x, z, sy));
            if (r.k >= 0 && !trocken) {
                const innen = Math.max(1, bahn.breite[r.k] / 2),
                    aussen = innen + FE.flussReichweite;
                fluss = glatt((aussen - r.d) / (aussen - innen));
                if (r.d < aussen) nieder = Math.max(nieder, ueberBand(sy - bahn.spiegel[r.k]));
            }
            return Math.max(0, Math.min(1, Math.max(fluss, nieder)));
        };
        const n = new globalThis.SimplexNoise(L.seed + ":forest");
        const ctx = {
            F, baseH: L.baseHeight || 0, extras: wirt._forestExtraSpecies(), wuchs: L.ort && L.ort.wuchs, ortFrei: () => true, orte: [], // prettier-ignore
            fbm: (px, pz) => (n.noise2D(px, pz) + 1) * 0.5 * 0.65 + (n.noise2D(px * 2.7 + 11.3, pz * 2.7 - 5.9) + 1) * 0.5 * 0.35,
            stand: (x, z) => n.noise2D(x * A.PLACEMENT_DENSITY.forestFreq, z * A.PLACEMENT_DENSITY.forestFreq),
            schnee: (x, z, y) => GK.schnee(L, y, x, z, 0),
            stufe: (x, z, y) => GK.waldStufe(L, y, x, z),
            ort: (x, z) => PC.forestOrtAbstand([], x, z),
            surfaceYAt: h,
            waterYAt: (x, z) => Math.max(GK.landSpiegel(L, x, z, h(x, z)), lauf(x, z)),
            slopeAt: (x, z) => Math.hypot((h(x + 2, z) - h(x - 2, z)) / 4, (h(x, z + 2) - h(x, z - 2)) / 4),
            feuchteAt: feuchte,
        };
        const seedInt = (globalThis.__samenCore || S).samenHash(L.seed),
            geborenK = new Map(),
            geboren = (gx, gz) => {
                const k = gx + "," + gz;
                if (!geborenK.has(k)) geborenK.set(k, PC.planForestCell(gx, gz, seedInt, ctx));
                return geborenK.get(k);
            };
        const C = F.cell,
            [c0, c1] = [Math.ceil((gr.x0 + mx) / C), Math.floor((gr.x0 + mx + (gr.nx - 1) * gr.m) / C) - 1],
            [d0, d1] = [Math.ceil((gr.z0 + mz) / C), Math.floor((gr.z0 + mz + (gr.nz - 1) * gr.m) / C) - 1],
            stehen = [],
            t0 = performance.now();
        for (let cz = d0; cz <= d1; cz++) for (let cx = c0; cx <= c1; cx++) for (const d of PC.forestStehende(cx, cz, geboren, F.pack)) if (!d.gelichtet) stehen.push(d); // prettier-ignore
        const msPlan = Math.round(performance.now() - t0);
        if (mutante === "wald-leer") stehen.length = 0;
        // DER SAUM DES LAUFS (A227): die Stehenden binnen 30 m vom Rand (das Band oben) und davon die Ufer-Art (baum_erle, die
        // Nische der Weide/Erle, phyto-wald 711); die Feuchte am Rand der mittleren Zeile ist der Wert des Nervs
        const saum = { m: 30, baeume: 0, ufer: 0, rand: NaN };
        for (const d of stehen) {
            const r = naechste(d.x, d.z);
            if (r.k >= 0 && r.d - bahn.breite[r.k] / 2 <= saum.m) [saum.baeume, saum.ufer] = [saum.baeume + 1, saum.ufer + (d.sp === "baum_erle")]; // prettier-ignore
            if (r.k >= 0) (saum.band = saum.band || [0, 0, 0, 0, 0, 0])[Math.max(0, Math.min(5, Math.floor((r.d - bahn.breite[r.k] / 2) / 10)))]++; // prettier-ignore
        }
        if (bahn.n > 1) {
            const q = bahn.n >> 1,
                e = Math.min(bahn.n - 1, q + 1),
                s = q === e ? q - 1 : q,
                [ex, ez] = [bahn.x[e] - bahn.x[s], bahn.z[e] - bahn.z[s]],
                l = Math.hypot(ex, ez) || 1,
                w = Math.max(1, bahn.breite[q] / 2);
            saum.rand = feuchte(bahn.x[q] + mx - (ez / l) * w, bahn.z[q] + mz + (ex / l) * w, bahn.spiegel[q] + FE.hoeheFern);
        }
        saum.schwelle = PC.FOREST_PACK && PC.FOREST_PACK.ufer;
        // DER AUWALD JE UFER (A246): Stämme des Saums je 100 m Ufer — das Ufer ist die Länge des Laufs im Fenster, zweimal (links
        // und rechts); der Nerv des Kerns (forestAuwaldHaelt) meldet seinen ersten Bruch aus den Zellen
        let lauf100 = 0;
        for (let k = 1; k < bahn.n; k++) {
            const [ax, az] = [(bahn.x[k] + bahn.x[k - 1]) / 2 + mx, (bahn.z[k] + bahn.z[k - 1]) / 2 + mz];
            if (ax >= c0 * C && ax < (c1 + 1) * C && az >= d0 * C && az < (d1 + 1) * C) lauf100 += Math.hypot(bahn.x[k] - bahn.x[k - 1], bahn.z[k] - bahn.z[k - 1]) / 100; // prettier-ignore
        }
        saum.jeHundert = lauf100 > 0 ? saum.baeume / (2 * lauf100) : NaN;
        saum.ufer100 = lauf100 * 2;
        for (const v of geborenK.values()) if (v && v.bruch) [saum.bruch] = [v.bruch];
        const G = new T.Group(),
            arten = {};
        G.name = "buch: phyto-wald (planForestCell · forestStehende · B.werk)";
        // je Art EIN Guss aus dem Buch, je Teil des Gusses EINE Instanz-Schar über alle Stämme der Art (wie die Welt den Wald zeichnet)
        const jeArt = new Map();
        for (const d of stehen) (jeArt.get(d.sp) || jeArt.set(d.sp, []).get(d.sp)).push(d);
        const M = new T.Matrix4(),
            Mt = new T.Matrix4(),
            qd = new T.Quaternion(),
            yAchse = new T.Vector3(0, 1, 0);
        // die Art des Walds heißt im Buch der Welt wie ihre Studio-Art (`_foundryPresetFor`, AnazhRealm.STREU_NAMEN); alle Arten
        // gießt die Bühne zugleich (die Seite steht sonst nach der Summe der Güsse, über der Frist der Brücke)
        const guss = (preset, lod) => buehne.B.werk({ preset, seed: 1, lod });
        const gegossen = new Map(
            await Promise.all(
                [...jeArt.keys()].map(async (sp) => {
                    const preset = wirt._foundryPresetFor(sp);
                    if (!preset) throw new Error(`der Wirt löst die Art „${sp}“ des Walds in kein Rezept (studio-bruecke _foundryPresetFor)`);
                    return [sp, { preset, w: await guss(preset, 0) }];
                }),
            ),
        );
        // DIE STUFE JE STAMM AM AUGE DES PAARS (der Ruf der Welt, vegetation-streu `_chooseLODForDistance`: die Bänder des Baums
        // am Schirm, foundry-core `baumBaenderAmAuge`, im Abstand der Wahrnehmung aus der Sichthöhe der L0 × Größe) — Karis 2021
        // (Nanite: der Wechsel unter 1 px Fehler); die L0 kostet am Schirm 1080 bis 384 912 Dreiecke (LOD_AUGE.haushalt), jeder
        // Stamm in L0 trug bei 2 400 Stämmen ≈ 9·10⁸ Dreiecke samt Wurf in EIN Bild
        const ort = auge ? auge.position : null,
            stufen = [0, 0, 0],
            TK = globalThis.__terrainCore,
            KS = TK && TK.LOD_AUGE,
            D = A.LOD_DISTANCES;
        if (ort && !(KS && typeof TK.baumBaenderAmAuge === "function" && D && A.LOD_SCHIRM)) throw new Error("der Wald des Spiegels: die Stufe am Auge fehlt (foundry-core LOD_AUGE · baumBaenderAmAuge, Wirt LOD_DISTANCES · LOD_SCHIRM)"); // prettier-ignore
        // die Bänder am Schirm des Paars (Zeilen der Leinwand, Sichtfeld des Auges) wie die Welt `_stufenSchirm`; der Abstand der
        // Wahrnehmung wie `_lodPerceptionDistance` (Abstand × min(ref ÷ Sichthöhe, 1)) in der stehenden Welt (Ferne der Ankunft 1)
        const Z = ort ? TK.baumBaenderAmAuge(A.LOD_SCHIRM, D.buch, D.lodRef, KS.brennweite(A.LOD_SCHIRM, buehne.R.domElement.height, auge.fov), KS.brennweite(A.LOD_SCHIRM, A.LOD_SCHIRM.zeilen, auge.fov)) : null, // prettier-ignore
            grenzen = Z ? { erste: 0, h: Z.hyst / Z.d0, grenzen: [Z.d0, Z.d1].map((ab, i) => ({ stufe: i + 1, ab, h: Z.hyst / ab })) } : null;
        const stufeAmAuge = (d, sichtH) => (Z ? KS.stufe(Math.hypot(d.x - mx - ort.x, d.z - mz - ort.z) * Math.min(D.lodRef / Math.max(sichtH, 1e-4), 1), undefined, grenzen, 1) : 0); // prettier-ignore
        const jeStufe = new Map();
        for (const [sp, ds] of jeArt) {
            const { preset, w } = gegossen.get(sp);
            w.updateMatrixWorld(true);
            const bx = new T.Box3().setFromObject(w),
                hoch = bx.max.y - bx.min.y,
                weit = Math.max(bx.max.x - bx.min.x, bx.max.z - bx.min.z);
            for (const d of ds) {
                const st = stufeAmAuge(d, hoch * d.s);
                stufen[st]++;
                const k = sp + "|" + st;
                (jeStufe.get(k) || jeStufe.set(k, { sp, preset, st, ds: [] }).get(k)).ds.push(d);
            }
            arten[sp] = ds.map((d) => ({ h: hoch * d.s, k: weit * d.s }));
            arten[sp].preset = preset;
        }
        const stufig = await Promise.all([...jeStufe.values()].map(async (e) => Object.assign(e, { w: e.st === 0 ? gegossen.get(e.sp).w : await guss(e.preset, e.st) }))); // prettier-ignore
        for (const { preset, st, ds, w } of stufig) {
            w.updateMatrixWorld(true);
            const inv = new T.Matrix4().copy(w.matrixWorld).invert();
            w.traverse((m) => {
                if (!m.isMesh || !m.geometry) return;
                const teil = new T.Matrix4().multiplyMatrices(inv, m.matrixWorld),
                    I = new T.InstancedMesh(m.geometry, m.material, ds.length);
                I.name = preset + " · L" + st + " · " + (m.name || "teil");
                // die Farbe des Teils (die Slot-Farbe der Welt, B.werk schreibt sie als Instanz 0) trägt jeder Stamm der Schar
                const farbe = m.isInstancedMesh && m.instanceColor ? new T.Color().fromArray(m.instanceColor.array, 0) : null;
                ds.forEach((d, i) => {
                    Mt.compose(new T.Vector3(d.x - mx, d.surfaceY, d.z - mz), qd.setFromAxisAngle(yAchse, d.rotY || 0), new T.Vector3(d.s, d.s, d.s));
                    I.setMatrixAt(i, M.multiplyMatrices(Mt, teil));
                    if (farbe) I.setColorAt(i, farbe);
                });
                // der Wurf je Teil wie die Welt (`lf.teilWirft`, vegetation-baum: der Schatten-Zwilling ist der EINZIGE Kronen-Werfer,
                // die Karten werfen nicht) — jedes werfende Teil baut seinen Knoten ein zweites Mal für den Schatten
                I.castShadow = m.castShadow;
                I.receiveShadow = true;
                I.frustumCulled = false;
                G.add(I);
            });
        }
        const band = (a) => {
            const m = a.reduce((s, v) => s + v, 0) / a.length,
                sd = Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / a.length);
            return { mittel: +m.toFixed(2), streuung: +((100 * sd) / m).toFixed(1) };
        };
        const tafel = {};
        for (const [sp, a] of Object.entries(arten)) tafel[sp] = { rezept: a.preset, n: a.length, hoehe: band(a.map((v) => v.h)), krone: band(a.map((v) => v.k)) };
        return { G, tafel, msPlan, saum, stufen, baeume: stehen.length, zellen: (c1 - c0 + 1) * (d1 - d0 + 1), mitte: [mx, mz], wuchs: L.ort && L.ort.wuchs }; // prettier-ignore
    }
    // DER SAUM DER SEITE (A246): dieselbe Zahl wie der Saum des Buchs aus dem Feld der Seite (`kern.feld` → wald, tiefe) — je Spalte
    // längs des Tals die Land-Zellen binnen `m` vom nassen Rand, Stämme = Σ wald · Fläche / 42,25 m² (das 6,5-m-Raster der Seite
    // trägt je Stelle einen Baum mit der Wahrscheinlichkeit wald); das Ufer ist die Zahl der Wechsel nass ↔ trocken × Schritt
    function saumDerSeite(kern, p, m) {
        if (!kern || typeof kern.feld !== "function") return null;
        const st = 2,
            R = 100,
            [fx, fz] = [+p.fx || 0, +p.fz || 0],
            n = (2 * R) / st + 1;
        let staemme = 0,
            ufer = 0;
        const bandS = [0, 0, 0, 0, 0, 0],
            // der Nadel-Anteil der Seite (ihr Gesetz der Arten, St · Breite · Talbreite), der Rest ist Laub der Galerie
            ss = (a, b, v) => ((v = Math.min(1, Math.max(0, (v - a) / (b - a)))), v * v * (3 - 2 * v)),
            nadel = Math.min(1, Math.max(0, kern.derive(p).St * 1.4 + ss(52, 66, Math.abs(+p.breite)) + ss(4, 1.5, +p.btal) * 0.35)); // prettier-ignore
        const nass = new Uint8Array(n),
            wald = new Float64Array(n);
        for (let i = 0; i < n; i++) {
            const x = fx - R + i * st;
            for (let j = 0; j < n; j++) {
                const f = kern.feld(p, x, fz - R + j * st);
                [nass[j], wald[j]] = [f.tiefe > 0 ? 1 : 0, f.wald > 0 ? f.wald : 0];
                if (j && nass[j] !== nass[j - 1]) ufer += st;
            }
            for (let j = 0; j < n; j++) {
                if (nass[j]) continue;
                let nah = 0;
                for (let k = 1; k * st <= 60 && !nah; k++) nah = (j - k >= 0 && nass[j - k]) || (j + k < n && nass[j + k]) ? k * st : 0;
                if (nah) bandS[Math.min(5, Math.floor((nah - 1) / 10))] += (wald[j] * st * st) / 42.25;
                if (nah && nah <= m) staemme += (wald[j] * st * st) / 42.25;
            }
        }
        return { staemme, ufer100: ufer / 100, jeHundert: ufer > 0 ? staemme / (ufer / 100) : NaN, band: bandS.map((v) => Math.round(v)).join("/"), laub: 1 - nadel }; // prettier-ignore
    }
    function linieGrundBei(gr, x, z) {
        const i = Math.round((x - gr.x0) / gr.m),
            j = Math.round((z - gr.z0) / gr.m);
        return i >= 0 && j >= 0 && i < gr.nx && j < gr.nz ? gr.h[i + j * gr.nx] : NaN;
    }
    // DER BELAG WIE IN DER WELT (A189): eine Art „flaeche“ (W.VORKOMMEN.art) liegt in der Welt als Belag — Zellen im Raster zweier
    // Werk-Breiten, je Zelle das Maß aus derive (samen-core belagMass), die Güsse je Klasse und Sprosse (belagNaehe · belagBudget),
    // gelegt nach Abstand zum Auge (belagLegen) und je Guss EIN Zeichnen (belagZeichne) — dieselben Funktionen wie studio-bruecke
    // _entwurfBelag*; das Studio hält nur WO (ein ebener Boden von 10 × 10 m, jede Zelle trägt) und WANN (der Bau sofort, je Legen
    // höchstens 24 neue Güsse, wie die Welt sie in Bildern nachreicht — bis dahin trägt die nächste fertige Sprosse)
    const BELAG_SEITE = 10;
    // nur ein BELAG legt Zellen; eine Haut des Grunds (samen-core flaecheForm: kein Werk mit Länge, build legt den Grund um das Auge)
    // geht durch den Lauf der Welt wie jedes Werk mit build · zeichne · bewege, ihr Grund ist ihr Feld; eine Fläche ohne Form reißt laut
    function flaecheArt() {
        if (!vorkommen("flaeche")) return null;
        const f = S.flaecheForm(zust.kern, zust.Wb, Object.assign({}, zust.p0));
        if (!f.art) throw new Error("die Fläche trägt keine Form — " + f.fehlt.join(" · "));
        return f;
    }
    const istFlaeche = () => {
        const f = flaecheArt();
        return !!f && f.art === "belag";
    };
    const istHaut = () => {
        const f = flaecheArt();
        return !!f && f.art === "haut";
    };
    // das Auge an die Sicht {ort, ziel, fov} eines Werks (der Vertrag des Bogens, werkbank-studio-halter)
    function sichtStellen(kam, s) {
        [kam.near, kam.far, kam.fov] = [0.01, 60000, s.fov];
        kam.position.set(s.ort[0], s.ort[1], s.ort[2]);
        kam.lookAt(s.ziel[0], s.ziel[1], s.ziel[2]);
        kam.updateProjectionMatrix();
        kam.updateMatrixWorld(true);
    }
    // (rein) DIE ZELLE AM ZIEL (A246, Senke FLÄCHE): die Zelle der Welt im Ursprung — oder, hat die Dichte sie gelichtet, ihr Maß —
    // steht fest auf (0, 0) mit dreh 0, keine Nachbarin näher als 2 R; der Spiegel urteilt so am Werk, das die Seite zeichnet
    function zellenAmZiel(zellen, Z0, m) {
        const Z = Object.assign({ y: 0, gw: 1, licht: 1, gx: 0, gz: 0, krumm: 0, w: m.w, H: m.H, R: m.R, kl: m.kl, karte: 0 }, Z0 || {}, { x: 0, z: 0, dreh: 0 }); // prettier-ignore
        return [{ k: "ziel", Z }, ...zellen.filter((c) => Math.hypot(c.Z.x, c.Z.z) >= 2 * m.R)];
    }
    // NERV zelle-am-ziel: genau eine Zelle liegt näher als 2 R am Ziel, und sie steht dort mit dreh 0 — sonst urteilt das Paar an
    // einer gedrehten, versetzten oder fehlenden Zelle (Moos am Baum, Koordinator 18.12.); still bei true
    function zielZelleHaelt(zellen, R) {
        const nah = zellen.filter((c) => Math.hypot(c.Z.x, c.Z.z) < 2 * R);
        return nah.length === 1 && nah[0].Z.x === 0 && nah[0].Z.z === 0 && nah[0].Z.dreh === 0;
    }
    // Selbsttest: die Mutante „Zelle der Welt am Ziel gedreht“ (dreh 1,2, versetzt 0,1 R) feuert, die Zelle am Ziel schweigt
    {
        const w = [{ k: "0:0", Z: { x: 0.01, z: 0, dreh: 1.2 } }, { k: "1:0", Z: { x: 0.2, z: 0, dreh: 0.4 } }];
        if (zielZelleHaelt(w, 0.1) || !zielZelleHaelt(zellenAmZiel(w, w[0].Z, { R: 0.1 }), 0.1) || !zielZelleHaelt(zellenAmZiel(w, null, { R: 0.1 }), 0.1)) throw new Error("skelett.js: Selbsttest des Nervs zielZelleHaelt"); // prettier-ignore
    }
    // (rein) DAS FREIE AUGE DER BÜHNE: auf der Kugel um das Ziel (Azimut, Höhe, Abstand), nie unter dem Grund — die Luft über ihm
    // wächst mit dem Abstand, 2 % von r, mindestens 2 mm (Cesium ScreenSpaceCameraController 2024: minimumZoomDistance 1,0 m über
    // dem Grund bei enableCollisionDetection; bei r 50 m sind 2 % genau dieser 1 m); die nahe Ebene rechnet die Bühne nicht selbst:
    // sie ist die der Welt aus der Höhe des Auges über dem Grund (samen-core kameraNah, Reed 2015: Δz ≈ z²·2⁻²⁴/near)
    const FREI = { rMin: 0.005, rMax: 5e4, elMax: (89 * Math.PI) / 180, luft: 0.02, luftMin: 0.002 };
    function freiAuge(f, boden) {
        const r = Math.min(FREI.rMax, Math.max(FREI.rMin, f.r)),
            el = Math.min(FREI.elMax, Math.max(-FREI.elMax, f.el)),
            z = f.ziel,
            auge = [z[0] + r * Math.cos(el) * Math.sin(f.az), z[1] + r * Math.sin(el), z[2] + r * Math.cos(el) * Math.cos(f.az)]; // prettier-ignore
        const luft = Math.max(FREI.luftMin, FREI.luft * r),
            b = boden(auge[0], auge[2], Math.max(auge[1], z[1]) + luft),
            gehoben = Number.isFinite(b) && auge[1] < b + luft;
        if (gehoben) auge[1] = b + luft;
        return { auge, ziel: z.slice(), r, el, az: f.az, luft, boden: b, gehoben, near: S.kameraNah(Number.isFinite(b) ? auge[1] - b : NaN) };
    }
    function freiAus(auge, ziel) {
        const d = [auge[0] - ziel[0], auge[1] - ziel[1], auge[2] - ziel[2]],
            r = Math.hypot(d[0], d[1], d[2]) || 1;
        return { ziel: ziel.slice(), r, az: Math.atan2(d[0], d[2]), el: Math.asin(Math.max(-1, Math.min(1, d[1] / r))) };
    }
    // NERV frei-über-grund: das freie Auge steht mindestens seine Luft über dem Grund unter ihm (auf den Werten, die freiAuge ohnehin
    // rechnet) — sonst sieht die Bühne die Unterseite des Bodens; still bei true
    const freiAugeHaelt = (a) => !Number.isFinite(a.boden) || a.auge[1] - a.boden >= a.luft - 1e-9;
    // Selbsttest: die Mutante „Auge ohne Klemme unter den Grund“ feuert; Auge unter dem Hang gehoben schweigt; Rundweg az/el/r
    {
        const flach = () => 0,
            unten = freiAuge({ ziel: [0, 0, 0], r: 2, az: 0.4, el: -0.5 }, flach),
            rund = freiAus(freiAuge({ ziel: [1, 2, 3], r: 4, az: 1.1, el: 0.3 }, () => -1e9).auge, [1, 2, 3]);
        const f = [];
        if (freiAugeHaelt(Object.assign({}, unten, { auge: [0, -0.96, 1.75] })) || !freiAugeHaelt(unten) || !unten.gehoben) f.push("Klemme");
        if (Math.abs(rund.r - 4) > 1e-9 || Math.abs(rund.az - 1.1) > 1e-9 || Math.abs(rund.el - 0.3) > 1e-9) f.push("Rundweg");
        if (f.length) throw new Error("skelett.js: Selbsttest des Nervs freiAugeHaelt: " + f.join(" · "));
    }
    // DIE AUFNAHME (freier-entwurf: der Griff „Aufnahme“ rechnet die volle Güte der Einstellung in SCHEIBEN): das Bild `mal`-fach in
    // Kacheln, jede Kachel `durch` Durchgänge mit Halton(2,3)-Versatz unter einem Bildpunkt gemittelt (Karis 2014, High Quality
    // Temporal Supersampling: 8 Halton-Proben) — eine Scheibe ist EIN Bild der Bühne. Windows setzt den Treiber nach 2 s an EINEM
    // Auftrag zurück (Microsoft Learn, TDR registry keys: TdrDelay 2 s) und das Gerät teilt die Bühne mit einer laufenden Welt: ≤ 0,3 s
    // · der Film ist ehrlicher Zeitraffer: `filmStunden` der Uhr der Bühne in `filmS` Sekunden, ab der Stunde der Einstellung
    const AUFNAHME = { mal: 2, durch: 8, scheibeMs: 300, filmS: 10, filmFps: 30, filmBilder: 12, filmStunden: 2, jpg: 0.92, ablage: { "bild.jpg": "bild.jpg", "film.webm": "film/film.webm", "film.jpg": "film/film.jpg", "flug.jpg": "film/flug.jpg", "felder.jpg": "reihe/felder.jpg" } }; // prettier-ignore
    const halton = (i, b) => { let f = 1, r = 0; for (let n = i; n > 0; n = Math.floor(n / b)) ((f /= b), (r += f * (n % b))); return r; }; // prettier-ignore
    function aufnahmePlan(w, h, mal, durch) {
        const s = [];
        for (let k = 0; k < durch; k++) {
            const [jx, jy] = [halton(k + 1, 2) - 0.5, halton(k + 1, 3) - 0.5];
            for (let ty = 0; ty < mal; ty++) for (let tx = 0; tx < mal; tx++) s.push({ k, x: tx * w, y: ty * h, w, h, jx, jy });
        }
        return { breit: w * mal, hoch: h * mal, scheiben: s };
    }
    // NERV scheibe-unter-dem-treiber: keine Scheibe hält die Grafikkarte länger als AUFNAHME.scheibeMs (auf der Zeit, die die Aufnahme
    // je Scheibe ohnehin misst); still bei true
    const aufnahmeScheibeHaelt = (ms) => !(ms > AUFNAHME.scheibeMs);
    // Selbsttest: der Plan deckt das Bild je Durchgang genau einmal, der Versatz mittelt um die Mitte des Bildpunkts; die Mutante
    // „eine Scheibe 350 ms“ feuert, 120 ms schweigt
    {
        const P = aufnahmePlan(4, 3, 2, 8),
            f = [],
            mitte = (k) => P.scheiben.reduce((a, s) => a + s[k], 0) / P.scheiben.length;
        if (P.scheiben.reduce((a, s) => a + s.w * s.h, 0) !== P.breit * P.hoch * 8 || new Set(P.scheiben.map((s) => `${s.k}:${s.x}:${s.y}`)).size !== 32) f.push("Deckung"); // prettier-ignore
        if (Math.abs(mitte("jx")) > 0.06 || Math.abs(mitte("jy")) > 0.06) f.push("Versatz");
        if (aufnahmeScheibeHaelt(350) || !aufnahmeScheibeHaelt(120)) f.push("Nerv");
        if (f.length) throw new Error("skelett.js: Selbsttest des Nervs aufnahmeScheibeHaelt: " + f.join(" · "));
    }
    // DIE KISTE EINER SCHAR (A246): eine Seite zeichnet Scharen als InstancedBufferGeometry, ihre Lagen stehen in den Spalten im0…im3
    // (moos-b: Blätter, Kapseln, Tropfen) — three kennt nur die Vorlage (−1 … 1 m), jede Kiste (Box3.setFromObject: Rahmen des Paars,
    // Umriss, Anker der Kamera) sah einen Würfel von 2 m statt eines Polsters von Zentimetern; die Kiste ist die der Vorlage unter jeder Lage
    function kisteDerScharen(T, g) {
        const M = new T.Matrix4(),
            b = new T.Box3(),
            e = new Array(16);
        let n = 0;
        g.traverse((o) => {
            const geo = o.geometry,
                s = geo && geo.isInstancedBufferGeometry && [0, 1, 2, 3].map((k) => geo.getAttribute("im" + k));
            // ein Netz, dessen Index nur einen Teil seiner Ecken zeichnet (moos-b: das Polster, 17 556 Indizes auf einem Raster von
            // 25 281 Ecken über 92 cm), trägt die Kiste seiner GEZEICHNETEN Ecken — three nimmt alle
            if (geo && !s && geo.index && geo.getAttribute("position")) {
                const P = geo.getAttribute("position"),
                    I = geo.index,
                    v = new T.Vector3(),
                    k = new T.Box3();
                for (let i = 0; i < I.count; i++) k.expandByPoint(v.fromBufferAttribute(P, I.getX(i)));
                if (!k.isEmpty()) ((geo.boundingBox = k), (geo.boundingSphere = k.getBoundingSphere(new T.Sphere())), n++);
                return;
            }
            if (!s || !s.every(Boolean)) return;
            if (!geo.boundingBox) geo.computeBoundingBox();
            const v = geo.boundingBox.clone(),
                k = new T.Box3();
            for (let i = 0; i < geo.instanceCount; i++) {
                for (let c = 0; c < 4; c++) [e[4 * c], e[4 * c + 1], e[4 * c + 2], e[4 * c + 3]] = [s[c].getX(i), s[c].getY(i), s[c].getZ(i), s[c].getW(i)]; // prettier-ignore
                k.union(b.copy(v).applyMatrix4(M.fromArray(e)));
            }
            if (!k.isEmpty()) ((geo.boundingBox = k), (geo.boundingSphere = k.getBoundingSphere(new T.Sphere())), n++);
        });
        return n;
    }
    function belagBauen(kern, p, wirt) {
        const T = buehne.T,
            G = new T.Group(),
            m = S.belagMass(kern, zust.Wb, p, null);
        if (!m) throw new Error("derive gibt kein Maß des Werks (Hwerk, Rwerk) — der Belag trägt keine Länge");
        const boden = wirtBoden(wirt, new T.PlaneGeometry(BELAG_SEITE, BELAG_SEITE, 10, 10).rotateX(-Math.PI / 2), "boden"); // bleibt, wenn lege1 die Lagen tauscht
        boden.userData.grund = true; // der Boden der Bühne ist nicht das Werk: er fällt aus dem Umriss des Paars (referenz-bogen)
        G.add(boden);
        // A246: die Zellen RUFT der Spiegel bei der Welt (stamm/studio-bruecke.js `_entwurfBelagZelle`: Hash, Licht am Boden ≥ 0,24 nach
        // van der Wal 2005, Dichte der Moos-Decke, Maß, Hang, die Nerven Licht und Oberkante) — der Wirt sieht nur die Fläche des
        // Studios: der Boden eben auf 0, kein Wasser, keine Wiese (Deckung 0), das Gewicht 1, die Bindung der Regler (p), Saat 0
        const b = 2 * m.R,
            n = Math.floor(BELAG_SEITE / 2 / b),
            zellen = [],
            GK = globalThis.__gelaendeCore,
            W1 = () => 1,
            wb = Object.assign(Object.create(wirt), { _bodenSichtAt: () => 0, _koerperWasser: null, _wieseDeckungAt: () => 0, _entwurfFlaecheW: () => null, _belagKarte: () => 0 }), // prettier-ignore
            R = { g: "spiegel", saat: 0, breite: m.R, K: kern, W: Object.assign(Object.create(zust.Wb || null), { bindung: () => p }) };
        if (typeof wb._entwurfBelagZelle !== "function") throw new Error("der Wirt trägt keine Zelle des Belags (stamm/studio-bruecke.js _entwurfBelagZelle)"); // prettier-ignore
        if (n > 400) throw new Error(`das Raster ${b.toFixed(3)} m trägt ${(2 * n + 1) ** 2} Zellen auf ${BELAG_SEITE} m`);
        for (let i = -n; i <= n; i++)
            for (let j = -n; j <= n; j++) {
                const Z = wb._entwurfBelagZelle(R, W1, GK, i, j);
                if (R.tot) throw new Error("derive gibt an einer Zelle kein Maß des Werks (Hwerk, Rwerk)");
                if (!Z || Math.abs(Z.x) > BELAG_SEITE / 2 || Math.abs(Z.z) > BELAG_SEITE / 2) continue;
                zellen.push({ k: i + ":" + j, Z });
            }
        // DAS ZIEL DER EINSTELLUNG TRÄGT DAS WERK: die Seite sieht auf ihr Werk im Ursprung, gerichtet wie gezeichnet (dreh 0, die Sonne
        // der Seite fällt so auf es wie auf bild.jpg) — die Welt jittert, dreht und lichtet ihre Zellen, der Spiegel stellt die eine
        // Zelle am Ziel fest und räumt ihr den Platz (keine Nachbarin näher als 2 R)
        zellen.splice(0, zellen.length, ...zellenAmZiel(zellen, wb._entwurfBelagZelle(R, W1, GK, 0, 0), m));
        if (!zielZelleHaelt(zellen, m.R)) console.warn(`NERV zielZelleHaelt: ${zust.g}: am Ziel der Einstellung steht nicht genau eine Zelle mit dreh 0 · Täter skelett.js belagBauen`); // prettier-ignore
        const guss = new Map(),
            stand2 = { zellen: zellen.length, H: +m.H.toFixed(4), R: +m.R.toFixed(4) };
        const bel = { G, zellen, guss, stand: stand2, sig: null };
        bel.lege1 = (kam) => {
            const P = ZEICHNET(kam.fov),
                A = S.belagAuge(kam.fov, P.breite, P.hoehe),
                e = [kam.position.x, kam.position.y, kam.position.z],
                v = kam.getWorldDirection(new T.Vector3()),
                t0 = performance.now();
            // DER BLICK DES NAHEN GUSSES ist der des Auges im Rahmen der Zelle (gedreht wie belagNahAuge, auf ein Achtel): die Seite legt
            // ihr Budget zuerst in den Kegel des Blicks (build `imK`) — ein Guss mit dem Blick nach unten legt es unter das Auge, und das
            // Polster, auf das die kniende Einstellung 24 cm voraus sieht, steht als glatter Körper (Koordinator 18.12.: „kein Kissen“)
            // — vom Rasterpunkt des Gusses (pos, Höhe ≥ eine Sprosse) auf den Punkt, den das Auge am Grund der Zelle trifft
            const blick = (Z, k, pos) => {
                const L = Math.min(v.y < -1e-3 ? (e[1] - (Z.y || 0)) / -v.y : 1e9, 0.5 * 2 ** k), w = [e[0] + v.x * L - Z.x, e[1] + v.y * L - (Z.y || 0), e[2] + v.z * L - Z.z]; // prettier-ignore
                const c = Math.cos(Z.dreh || 0), s = Math.sin(Z.dreh || 0), q = (x) => Math.round(x * 8) / 8; // prettier-ignore
                const d = [c * w[0] - s * w[2] - pos[0], w[1] - pos[1], s * w[0] + c * w[2] - pos[2]], l0 = Math.hypot(...d) || 1; // prettier-ignore
                const dq = d.map((x) => q(x / l0)), l = Math.hypot(...dq);
                return l > 0.1 ? dq.map((x) => x / l) : [0, -1, 0];
            };
            let neu = 0,
                fehlt = false;
            const bestelle = (key, Z, k, pos, dir = [0, -1, 0]) => {
                const da = guss.get(key);
                if (da) return da;
                // EIN Guss je Lage im Hauptfaden (die Welt gießt im Werker): ein Guss trägt bis 3 s, die nächste Lage folgt im
                // nächsten Takt, bis dahin trägt die nächste fertige Sprosse — die Seite antwortet zwischen zwei Güssen
                if (neu >= 1) return ((fehlt = true), null);
                neu++;
                const D = 0.25 * 2 ** k,
                    naehe = S.belagNaehe(D, Z.H),
                    budget = S.belagBudget(zust.Wb, naehe, D, Z.R, A.pxProRad, A.schirmPx);
                const Gs = { key, kl: Z.kl, H: Z.H, R: Z.R, k, D, naehe, budget, bau: kern.build(p, naehe, true, { pos, dir, fov: A.fov, px: A.px, frei: true, budget }) }; // prettier-ignore
                guss.set(key, Gs);
                return Gs;
            };
            const liste = zellen
                .map((c) => [Math.hypot(c.Z.x - e[0], c.Z.z - e[2]), c])
                .sort((a, c) => a[0] - c[0])
                .map((a) => a[1]);
            const gelegt = S.belagLegen(liste, e, {
                nah: (c, k, [lx, ly, lz], b = blick(c.Z, k, [lx, ly, lz])) => bestelle(`${c.k}|${k}|${lx.toFixed(3)},${ly.toFixed(3)},${lz.toFixed(3)}|${b.map((x) => x.toFixed(2))}`, c.Z, k, [lx, ly, lz + 0.0001], b), // prettier-ignore
                klasse: (Z, k) => {
                    for (let i = 0; i < 5; i++)
                        for (const j of [k + i, k - i]) {
                            const Gs = j >= 3 && j <= 7 ? bestelle(Z.kl + "@" + j, Z, j, [0, 0.25 * 2 ** j, 0.0001]) : null;
                            if (Gs) return Gs;
                        }
                    return null;
                },
                fertig: (Z, j) => guss.get(Z.kl + "@" + j),
            });
            const msBau = performance.now() - t0;
            for (const c of [...G.children]) if (c !== boden) (G.remove(c), wegwerfen(c));
            const umwelt = { licht: 1, sonne: quelle(kam).sonne };
            let tri = 0,
                werke = 0;
            const je = {};
            stand2.gusse = [...gelegt.lagen].map(([Gs, pl]) => ({ k: Gs.k, D: Gs.D, naehe: +Gs.naehe.toFixed(3), budget: Gs.budget || null, blaetter: Gs.bau.blaetter, dreiecke: Gs.bau.dreiecke, n: pl.length, pos: pl[0] && [pl[0].x, pl[0].z], px: A.px, fov: A.fov })); // prettier-ignore
            for (const [Gs, plaetze] of gelegt.lagen) {
                G.add(S.belagZeichne(kern, Gs, plaetze, 0, 0, 0, buehne.D, buehne.D.TSL, umwelt, null));
                tri += (Gs.bau.dreiecke || 0) * plaetze.length;
                stand2.jeWerkMax = Math.max(stand2.jeWerkMax || 0, Gs.bau.dreiecke || 0); // das Budget der Welt je Werk (belagBudget)
                werke += plaetze.length;
                je[Gs.k] = (je[Gs.k] || 0) + plaetze.length;
            }
            Object.assign(stand2, { auge: +kam.position.length().toFixed(2), werke, guesse: gelegt.lagen.size, neu, dreiecke: tri, je, msBau: Math.round(msBau), msLege: Math.round(performance.now() - t0) }); // prettier-ignore
            stand2.offen = fehlt;
            stand.belag = stand2;
            return fehlt;
        };
        // die ERSTE Lage trägt das erste Bild (fehlt ein Guss, trägt die nächste fertige Sprosse wie in der Welt); die weiteren Lagen
        // folgen im Takt und zeichnen dasselbe Auge nach (`zeichne`), bis jede Zelle ihre Sprosse trägt — ein neues Auge (zug) beendet
        // die alte Folge, `belag.offen` sagt, ob noch ein Guss fehlt
        bel.legen = (kam, zeichne) => {
            const t0 = performance.now(),
                zug = (bel.zug = (bel.zug || 0) + 1);
            let lagen = 1,
                offen = bel.lege1(kam);
            Object.assign(stand2, { lagen, msErste: Math.round(performance.now() - t0), msGanz: offen ? null : Math.round(performance.now() - t0) }); // prettier-ignore
            if (offen && zeichne)
                (async () => {
                    while (offen) {
                        await H.abgeben(); // keine Uhr: der verdeckte Reiter weckt setTimeout je Sekunde (huelle.js abgeben)
                        if (bel.zug !== zug) return;
                        offen = bel.lege1(kam);
                        Object.assign(stand2, { lagen: ++lagen, msGanz: offen ? null : Math.round(performance.now() - t0) });
                        if (!(await zeichne())) return;
                    }
                })();
            return offen;
        };
        return bel;
    }
    // je Bild der Bühne EINMAL je Auge setzen (bewege · UMWELT · Einheit), wie der Takt der Welt je Bild
    function werkBinden(werk, lauf) {
        const C = werk.G.userData.C;
        // nicht aufzählbar: der Einbau trägt G selbst, ein aufzählbarer Zeiger machte userData zirkulär (der Abzug der Referenz wirft
        // „Converting circular structure to JSON“, Zug 79)
        Object.defineProperty(werk.G.userData, "einbau", { value: werk, enumerable: false, configurable: true });
        werk.G.traverse((o) => {
            if (!(o.isMesh || o.isPoints)) return;
            // DAS WERK WIRFT (Koordinator 18.12.: „in keinem der neun Felder wirft der Stein einen Schatten, er schwebt“): jedes Teil
            // wirft und empfängt; was nach dem Wurf-Recht nie wirft (Fell-Schale, Glut, durchsichtiger Stoff), nimmt ihm die Bühne in
            // jedem Bild (welt-licht.js stoffRecht · teilWirft, EIN Gesetz für Welt und Bühne) — bis hier warf kein Teil eines Entwurfs
            if (o.isMesh) o.castShadow = o.receiveShadow = true;
            // DER HAKEN DER SEITE LÄUFT WEITER: sie setzt dort die Größe ihres eigenen Ziels (der Strahl in halber Auflösung) — ersetzt
            // blieb es 2 × 2, und die Säule war im Studio leer
            const derSeite = o.onBeforeRender;
            o.onBeforeRender = function (r, sz, zeichnet, ...rest) {
                derSeite.call(this, r, sz, zeichnet, ...rest);
                    // DAS AUGE DES BILDS, nie die Kamera, die gerade zeichnet (die Schattenkamera ist orthographisch, ohne fov:
                    // „entwurfPixel: fov undefined“, 16.12.) — wie die Welt, die Setzen einmal je Bild am Auge des Takts ruft
                    const kam = buehne.auge;
                    const f = r.info && r.info.render ? r.info.render.frame : -1;
                    if (werk.zuletzt === f && werk.kamZ === kam) return;
                    [werk.zuletzt, werk.kamZ] = [f, kam];
                    lauf.takt(kam); // der Lauf setzt (entwurfWerkSetzen) und meldet seinen Riss selbst, je Riss einmal
                    const P = ZEICHNET(kam.fov);
                    if (C && C.uRes) (C.uRes.value.set(P.breite, P.hoehe), (C.uPx.value = P.pix)); // prettier-ignore
                };
        });
    }
    // DER HIMMEL (A225): eine Seite der Art himmel baut das Studio mit DEMSELBEN Rufer wie die Welt (samen-core entwurfHimmelRufer,
    // bild-himmel `_entwurfHimmelNeu`): build im Werker aus dem rohen w (die Bindung läuft im Werker), zeichne EINMAL je sha, bewege je
    // neuem Bau; die Umwelt reicht die Bühne (Auge, Uhr 0 seit dem Bau, das Himmelslicht ihrer Bestrahlung, die Deckung des Baus)
    const istHimmel = () => !!vorkommen("himmel");
    async function himmelBauen(kam) {
        const D = buehne.D,
            tsl = D.TSL,
            e0 = globalThis.__weltLicht.e0(1);
        let H = zust.himmel;
        if (!H || H.sha !== zust.hash) {
            if (H) (H.werker.terminate(), URL.revokeObjectURL(H.url));
            const um = { auge: tsl.uniform(new D.Vector3(0, 2, 0)), dt: tsl.uniform(0), amb: tsl.uniform(new D.Vector3()) };
            const s = { sha: zust.hash, g: zust.g, K: zust.K, W: zust.Wb, block: zust.block, namen: S.entwurfBlockNamen(zust.block) }; // prettier-ignore
            H = S.entwurfHimmelRufer(s, D, { auge: um.auge, tWelt: um.dt, deckung: () => tsl.float(-1), himmel: () => um.amb });
            H.um = um;
            H.url = URL.createObjectURL(new Blob([H.quelle], { type: "text/javascript" }));
            H.werker = new Worker(H.url, { type: "module" });
            H.antwort = new Map();
            H.werker.onmessage = (ev) => {
                const f = H.antwort.get(ev.data && ev.data.id);
                if (f) (H.antwort.delete(ev.data.id), f(ev.data));
            };
            H.werker.onerror = (ev) => {
                for (const f of H.antwort.values()) f({ fehler: "der Werker bricht — " + ((ev && ev.message) || ev) });
                H.antwort.clear();
            };
            zust.himmel = H;
        }
        // das rohe w der Regler und die Sonne der Bühne (die Welt reicht ihre `_sonnenRichtung` als w.sonne)
        const w = Object.assign({}, zust.wZuletzt || weltW0(zust.W));
        w.sonne = sonneDerBuehne();
        const augeY = Math.max(2, kam.position.y);
        const id = ++H.id,
            t0 = performance.now();
        const m = await new Promise((r) => (H.antwort.set(id, r), H.werker.postMessage({ id, w, auge: { cx: kam.position.x, cy: augeY, cz: kam.position.z, naehe: [kam.position.x, augeY, kam.position.z] } }))); // prettier-ignore — der EINE Ruf (samen-core entwurfRuf, A238)
        if (m.fehler) throw new Error("build bricht im Werker — " + m.fehler);
        const msBau = Math.round(performance.now() - t0);
        // das Himmelslicht der Bühne (welt-licht `bestrahlung`) als Leuchtdichte in Sonnen-Einheiten (E/π), wie die Welt es reicht
        const E = buehne.B.welt.bestrahlung;
        if (E) H.um.amb.value.set(...E[0].map((x) => x / e0 / Math.PI));
        H.um.auge.value.set(kam.position.x, augeY, kam.position.z);
        if (S.entwurfHimmelNimm(H, m.bau) > 1) throw new Error(`${H.graphen} Graphen für sha ${H.sha} (Soll 1 je sha: zeichne einmal, dann bewege)`); // prettier-ignore
        return { G: himmelKuppel(H, e0), H, msBau };
    }
    // die Kuppel der Seite über der Bühne: `kuppel(dir)` (vormultipliziert, Licht in Sonnen-Einheiten) × e0, gedeckelt wie in der Welt
    // (HIMMEL_ENTWURF.deckelLicht 6e4), unter dem Horizont ausgeblendet mit dem Band der Welt (foundry-core HIMMEL_GESETZ.hor); die
    // Schale folgt dem Auge (0,9 · far), ihre Kiste (Halbkugel 100 m) gibt der Bühne Boden und Horizont
    function himmelKuppel(H, e0) {
        const D = buehne.D,
            tsl = D.TSL,
            HG = globalThis.__terrainCore.HIMMEL_GESETZ;
        const geo = new D.SphereGeometry(100, 96, 48, 0, 2 * Math.PI, 0, Math.PI / 2 + 0.05);
        const mat = new D.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: D.BackSide });
        const dir = tsl.normalize(tsl.positionGeometry),
            c = H.Z.kuppel(dir),
            hor = tsl.smoothstep(HG.hor[0], HG.hor[1], dir.y);
        mat.positionNode = dir.mul(tsl.cameraFar.mul(0.9)).add(tsl.cameraPosition);
        mat.colorNode = tsl.min(c.rgb.mul(e0), tsl.vec3(6e4)).mul(hor);
        mat.opacityNode = c.a.mul(hor);
        Object.assign(mat, { blending: D.CustomBlending, blendSrc: D.OneFactor, blendDst: D.OneMinusSrcAlphaFactor, blendEquation: D.AddEquation }); // prettier-ignore
        const me = new D.Mesh(geo, mat);
        me.name = "kuppel";
        me.frustumCulled = false;
        me.renderOrder = 10;
        return me;
    }
    // paar: { kam, Li } — das Paar reicht sein Auge (die Pose des Einbaus) und die Lage am Lauf der Welt, sonst Bühne und Welt-Lage
    async function formBauen(p, naehe, paar) {
        const T = buehne.T,
            kern = zust.kern,
            g = new T.Group();
        g.userData.werk = { kind: "entwurf", preset: zust.g };
        // DIE SICHT DER SEITE (A227): jedes Werk steht zuerst im Auge seiner EINSTELLUNG (samen-core entwurfEinstellung, derselbe
        // Vertrag wie das Paar) — auch wenn sein Bau reißt; wer eine eigene Sicht rechnet (Himmel, Linie), setzt sie danach
        const E = S.entwurfEinstellung(zust.law);
        if (E.e) g.userData.sicht = { ort: E.e.auge.slice(), ziel: E.e.ziel.slice(), fov: E.e.fov };
        let weg = null,
            grund = null,
            wahl = null,
            teile = null;
        const t0 = performance.now();
        let belag = null;
        try {
            const wirt = await buehne.B.engine();
            if (istFlaeche()) {
                belag = belagBauen(kern, p, wirt);
                g.add(belag.G);
                weg = `der Belag der Welt (samen-core belagMass · belagLegen · belagGuss · belagZeichne) auf ${BELAG_SEITE} × ${BELAG_SEITE} m · ${belag.zellen.length} Zellen`; // prettier-ignore
            } else if (istHimmel()) {
                const k = await himmelBauen(paar ? paar.kam : buehne.kam);
                g.add(k.G);
                // die Sicht des Werks (A102): das Auge unter dem Himmel, 1,7 m über dem Grund, 10° hoch zur Seite der Sonne (wie augeStellen)
                const s = buehne.B.welt.richtung,
                    az = Math.atan2(s.x, s.z) + (65 * Math.PI) / 180,
                    h = (10 * Math.PI) / 180;
                g.userData.sicht = { ort: [0, 1.7, 0], ziel: [Math.sin(az) * Math.cos(h) * 100, 1.7 + Math.sin(h) * 100, Math.cos(az) * Math.cos(h) * 100], fov: buehne.kam.fov }; // prettier-ignore
                weg = `der Einbau der Welt (samen-core entwurfHimmelRufer · entwurfHimmelNimm): build im Werker ${k.msBau} ms · ${k.H.graphen} Graph je sha, ${k.H.bewegt} bewegt · die Kuppel über der Bühne`; // prettier-ignore
            } else if (typeof kern.zeichne === "function" && typeof kern.build === "function" && typeof kern.bewege === "function") {
                const Li = paar ? paar.Li : linieLage();
                if (Li && !Li.lage) throw new Error(`die Linie trägt am Fenster ${Li.x} ${Li.z} keine Lage (${JSON.stringify(Li.warum)})`);
                const kam = paar ? paar.kam : buehne.kam;
                const Wa = paar ? null : wandLage();
                if (Wa && !Wa.b) throw new Error(`an der Reise ${Wa.reise.schl} steht um ${Wa.schl} keine Wand ab WAND_ORT.werkMin`);
                // DER SPIEGEL LIEST DEN LAUF DER WELT (A240, samen-core entwurfLauf): Werker, Lebenslauf, Nähe und Einbau stehen dort
                // EINMAL — das Studio reicht nur seine Quellen und EINE Stelle (der Teller als Ort, das Fenster der Linie, die Wand der Reise)
                const GK = globalThis.__gelaendeCore;
                // eine Haut des Grunds baut um das Auge (Blatt-Form): sie wächst um das Auge ihrer EINSTELLUNG, nie um ein altes Auge
                if (!paar && istHaut()) sichtStellen(kam, g.userData.sicht);
                const stelle = { id: 0, ort: { x: 0, y: 0, z: 0 }, w: Object.assign({}, zust.wZuletzt || weltW0(zust.W)) };
                if (paar) stelle.p = p; // das Paar baut rechts aus DENSELBEN Ursachen wie links: der Einstellung der Seite (A240)
                if (Li) Object.assign(stelle, { lage: { bahn: Li.lage.bahn, grund: Li.lage.grund }, fenster: Li.lage.fenster || { x: 0, z: 0, halb: LINIE_HALB }, vorBoden: ["bett"] }); // prettier-ignore
                if (Wa) Object.assign(stelle, { lage: Wa.b.verlauf, naehe: Math.max(8, Math.min(400, kam.position.length())), legen: (bau) => { const O = GK.wandWerkStand(kern, bau, Wa.b); return { ort: { x: O.x - Wa.b.xF, y: O.y - Wa.b.yF, z: O.z - Wa.b.zF }, dreh: O.dreh }; } }); // prettier-ignore
                let werk = null;
                const lauf = S.entwurfLauf({
                    THREE: buehne.D,
                    tsl: zust.law.T || {},
                    szene: g,
                    quelle: (a) => quelle(a),
                    stellen: () => [stelle],
                    uhr: () => ({}),
                    werker: (q) => new Worker(URL.createObjectURL(new Blob([q], { type: "text/javascript" })), { type: "module" }),
                    melde: (t) => melde(zust.g + ": " + t, true),
                    gebaut: (wk) => {
                        if (Wa) GK.wandWerkPutzen(wk.G);
                        nurKoerper(wk.G);
                        werkBinden((werk = wk), lauf);
                    },
                });
                Object.defineProperty(g.userData, "lauf", { value: lauf, enumerable: false, configurable: true });
                lauf.stoss([{ g: zust.g, sha: zust.hash, K: kern, W: zust.Wb, block: zust.block }]);
                lauf.takt(kam);
                // DER WALD DES BUCHS GIESST NEBEN DEM WERKER (A246): seine Güsse laufen im Faden der Bühne, der Werker der Seite in
                // seinem eigenen, der Boden auf dem Haupt-Faden — nacheinander standen Werker 1,1 + Boden 2,1 + Wald 2,3 s vor der
                // Frist der Brücke (30 s); seine Eingaben (Wirt, Lage, Auge, Spiegel) stehen vor dem Werker, sein Bild nach ihm
                const qP = new URLSearchParams(location.search),
                    zeigeP = qP.get("zeige") || "beide",
                    rechtsP = paar && Li ? spiegelRechts(zust.Wb) : null,
                    t1Wald = performance.now(),
                    waldKommt = rechtsP && zeigeP !== "entwurf" && rechtsP.zeichnet.some((z) => z.buch === "Bewuchs") && linieWelt().R ? waldDesBuchs(wirt, Li.lage, Li.L, qP.get("mutante") || "", kam) : null; // prettier-ignore
                if (waldKommt) waldKommt.catch(() => {}); // bricht der Werker zuerst, trägt sein Fehler; der des Walds reißt beim Warten
                await lauf.warte();
                // die Uhr des Paars teilt den Bau: Werker · Boden · Wald · Nass (die Stufe, die die Frist der Bühne frisst)
                const teil = (k) => (paar && paar.marke ? paar.marke(k) : null);
                await teil("werker");
                const st = lauf.stand()[0] || {};
                if (!werk) throw new Error(st.fehler ? "build bricht im Werker — " + st.fehler : `der Lauf baut kein Werk (Tat ${st.tat})`);
                lauf.takt(kam);
                if (Wa) g.add(wandBoden(Wa, wirt));
                if (Li) g.add(linieBoden(Li.lage.grund, wirt, { L: Li.L, x: Li.x, y: 0, z: Li.z }, paar && paar.kegel));
                await teil("boden");
                g.userData.grund = !!(Wa || Li); // das Werk trägt seinen Grund: die Platte der Bühne liegt darunter (huelle.js B.stelle)
                // DIE BÜCHER RECHTS (A243): im Paar zeichnet der Wirt, was der SPIEGEL der Seite dem Buch lässt — `?zeige=entwurf`
                // nur das Teil der Seite, `?zeige=buch` nur das Werk des Buchs, sonst beide im Einbau (dieselben Ursachen, Auge, Sonne)
                if (paar && Li) {
                    const q = qP,
                        zeige = zeigeP,
                        rechts = rechtsP;
                    stand.buecher = Object.assign({ zeige }, rechts);
                    if (rechts.zeichnet.some((z) => z.buch === "Bewuchs") && zeige !== "entwurf") {
                        if (!waldKommt) rechts.ergaenzer.push("Bewuchs: die Heimat einer ?saat= trägt kein Klima eines Orts (gelaende-core reiseLage) — der Wald des Buchs steht am Ort aus den Ursachen");
                        else {
                            const wald = await waldKommt;
                            g.add(wald.G);
                            stand.buecher.wald = { baeume: wald.baeume, zellen: wald.zellen, arten: wald.tafel, saum: wald.saum, mitte: wald.mitte, wuchs: wald.wuchs, stufen: wald.stufen, msPlan: wald.msPlan, ms: Math.round(performance.now() - t1Wald) }; // prettier-ignore
                            stand.buecher.wald.seite = saumDerSeite(kern, p, wald.saum.m);
                            if (wald.saum.bruch) melde(wald.saum.bruch, true);
                            await teil("wald");
                        }
                    }
                    if (rechts.zeichnet.some((z) => z.buch === "Wasser des Laufs") && zeige !== "entwurf") {
                        const t1 = performance.now(),
                            w = wasserDesLaufs(wirt, Li, q.get("mutante") || "");
                        g.add(w.G);
                        stand.buecher.wasser = { ecken: w.ecken, nass: w.nass, fluss: w.fluss, zeilen: Li.lage.bahn.n, ms: Math.round(performance.now() - t1) };
                        if (w.bruch) melde(w.bruch, true);
                        await teil("nass");
                    }
                    if (zeige === "buch") werk.G.visible = false;
                    stand.buecher.zahl = new Set(rechts.zeichnet.map((z) => z.buch)).size;
                    const wa = stand.buecher.wald,
                        nerv = spiegelBuecherHaelt(stand.buecher);
                    stand.buecher.zeichnen = nerv.zeichnen;
                    if (nerv.bruch) melde(nerv.bruch, true);
                    stand.buecher.text = [
                        `Bücher ${stand.buecher.zahl}: ${[...new Set(rechts.zeichnet.map((z) => z.buch))].join("·")} · ${zeige}${wa ? ` · ${wa.baeume} Bäume (L0/L1/L2 ${wa.stufen.join("/")}) in ${wa.zellen} Zellen, Wald des Klimas ${wa.wuchs ? wa.wuchs.wald.toFixed(2) : "?"} ·${wa.ms} ms (Plan ${wa.msPlan} ms) · Saum ${wa.saum.m} m: Ufer ${wa.saum.ufer} von ${wa.saum.baeume}, Feuchte am Rand ${wa.saum.rand.toFixed(2)}` : ""} · ungesehen ${rechts.ungesehen.length}`, // prettier-ignore
                        ...(wa ? [`Auwald: Stämme je 100 m Ufer Welt ${wa.saum.jeHundert.toFixed(1)} (${wa.saum.baeume} an ${Math.round(wa.saum.ufer100 * 100)} m) · Seite ${wa.seite ? `${wa.seite.jeHundert.toFixed(1)} (${Math.round(wa.seite.staemme)} an ${Math.round(wa.seite.ufer100 * 100)} m) · Welt ÷ Seite ${(wa.saum.jeHundert / wa.seite.jeHundert).toFixed(2)}` : "ohne Feld"}`, `Auwald je 10 m vom Rand bis 60 m: Welt ${(wa.saum.band || []).join("/")} · Seite ${wa.seite ? wa.seite.band : "—"}`, `Ufer-Art in ${wa.saum.m} m Welt ${Math.round((100 * wa.saum.ufer) / Math.max(1, wa.saum.baeume))} % · Seite Laub ${wa.seite ? Math.round(100 * wa.seite.laub) : "—"} %`] : []), // prettier-ignore
                        ...(wa ? Object.entries(wa.arten).map(([sp, a]) => `${a.rezept} ${a.n}× H ${a.hoehe.mittel}m±${a.hoehe.streuung}% K ${a.krone.mittel}m±${a.krone.streuung}%`) : []), // prettier-ignore
                    ];
                }
                // die Sicht der Bühne ist die des Welt-Bilds (Auge boden+7 bei 4,-10 vom Fenster, Ziel boden+0.5 bei 30,-4, fov 60):
                // das Studio-Bild und das Bild der Welt zeigen den Fluss aus demselben Auge
                if (Li) {
                    const gr = Li.lage.grund;
                    g.userData.sicht = { ort: [4, linieGrundBei(gr, 4, -10) + 7, -10], ziel: [30, linieGrundBei(gr, 30, -4) + 0.5, -4], fov: 60 }; // prettier-ignore
                }
                const U = zust.Wb && typeof zust.Wb.UMWELT === "function";
                // die Teile, die der Einbau verbirgt, beim Namen (das Paar nennt sie rot mit Grund)
                teile = Object.assign({}, werk.teile, { aus: werk.G.children.filter((k) => !k.visible).map((k) => k.name) }); // prettier-ignore
                const la = Wa ? ` · Wand der Welt reise ${Wa.reise.schl}: ${Wa.b.hoehe.toFixed(0)} m hoch, ${(Wa.b.verlauf.n - 1) * Wa.b.verlauf.dx} m lang (${Wa.ms} ms)` : Li ? ` · Lage der Welt ${Li.saat} ${Li.x} ${Li.z}: Lauf ${Li.lage.lauf.k}, ${Li.lage.bahn.n} Zeilen (${Li.ms} ms)` : ""; // prettier-ignore
                weg = `der Einbau der Welt (samen-core entwurfWerkBauen) · ${werk.teile.n} von ${werk.teile.m} Teilen im Bild${U ? "" : " · der Block trägt kein UMWELT"}${la}`; // prettier-ignore
            }
            // die Haut des Grunds (A227) steht um das Auge ihrer EINSTELLUNG; der Nerv prüft, dass ihr Ziel auf ihr liegt
            const f = flaecheArt();
            if (f && f.art === "haut") {
                if (!E.e) throw new Error("die Haut des Grunds trägt keine Sicht — der Seite fehlt " + E.fehlt.join(" · "));
                const bruch = S.flaecheHautHaelt(f.L, E.e.auge, E.e.ziel);
                if (bruch) melde(zust.g + ": " + bruch, true);
                weg = (weg ? weg + " · " : "") + `die Haut des Grunds (samen-core flaecheForm) bis ${(f.L / 2).toFixed(0)} m um das Auge der EINSTELLUNG`; // prettier-ignore
            }
            const m = weg ? null : await einbauVon(zust.g);
            if (m && typeof m.bauer === "function") {
                const f = await m.bauer({ kern: kernMitP(kern, p), p, suche: "", naehe, nurWerk: true, breite: ZEICHNET(60).breite, hoehe: ZEICHNET(60).hoehe }); // prettier-ignore
                const e = f.gruppe.userData.einheit;
                if (e > 0 && e !== 1) f.gruppe.scale.setScalar(e);
                g.add(nurKoerper(f.gruppe));
                weg = "Bauer des Einbaus " + (m.KERN ? m.KERN.datei + " " + m.KERN.ns : "");
                wahl = m.WAHL || null;
            }
            if (!weg && typeof kern.build === "function") {
                const L = S.formSchichten(kern.build(p, naehe, true));
                if (L.length) (g.add(netzeDerSchichten(L)), (weg = "Netze des Baus · " + L.length + " Schichten"));
                else grund = "build trägt kein Netz (formSchichten leer)";
            }
            if (!weg && !grund) grund = "die Seite trägt weder zeichne noch build noch einen Einbau";
        } catch (e) {
            // EIN RISS IST ROT (A219): er steht mit Seite und Grund in der Tafel, nie still ersetzt durch „Feld als Gelände“
            grund = (weg || "der Bau") + " riss — " + ((e && e.message) || e);
            weg = null;
            for (const c of [...g.children]) g.remove(c);
            stand.riss = zust.g + ": " + grund;
            stand.rissStapel = String((e && e.stack) || "").split("\n").slice(0, 4).join(" | "); // der Täter des Risses mit Datei und Zeile
            melde(stand.riss, true);
        }
        let feld = null;
        const linie = !!vorkommen("linie");
        // eine Haut legt ihren Grund selbst um das Auge (samen-core flaecheForm), und die Welt ruft das feld einer Fläche nie
        // (stamm/studio-bruecke.js `_entwurfFlaecheRufen`): der Spiegel zeigt kein Gelände, das die Welt dort nicht baut (A246)
        if (typeof kern.feld === "function" && !belag && !linie && !istHaut() && !istHimmel() && !(zust.wand && !paar) && !(stand.schnitt && weg) && !(grund && / riss — /.test(grund))) { // prettier-ignore
            const auge = (paar && paar.kam) || buehne.kam;
            feld = gelaende(zust.K, p, zust.ext, [auge ? [auge.position.x, auge.position.z] : [0, 0], [0, 0]], await buehne.B.engine());
            g.add(feld.me);
            weg = (weg ? weg + " · " : "") + `Feld als Gelände ${feld.orte} Orte · Masche ${feld.masche.nah.toFixed(1)} m am Auge, ${Math.round(feld.masche.weit)} m am Rand · Boden der Welt ${stand.feldStoff.form ? "mit dem Stoff der Form" : "ohne Form"} (${stand.feldStoff.ms} ms)`; // prettier-ignore
        }
        return { g, weg, grund, wahl, feld, teile, belag, ms: performance.now() - t0 };
    }
    function zaehleForm(o) {
        let tris = 0,
            aufrufe = 0;
        o.traverse((m) => {
            const gm = m.isMesh && m.visible && m.geometry;
            if (!gm) return;
            const n = gm.index ? gm.index.count : gm.attributes.position ? gm.attributes.position.count : 0;
            tris += Math.floor(Math.min(n, gm.drawRange.count) / 3) * (m.isInstancedMesh ? m.count : 1);
            aufrufe += Array.isArray(m.material) ? m.material.length : 1;
        });
        return { tris, aufrufe };
    }
    function wegwerfen(o) {
        if (o.userData.lauf) o.userData.lauf.weg(); // der Werker der Form endet mit ihr
        o.traverse((m) => {
            if (m.userData.einbau) m.userData.einbau.texE.dispose();
            if (m.geometry) m.geometry.dispose();
            for (const s of [].concat(m.material || [])) s.dispose();
        });
    }
    // das feste Auge: aus der Kiste der Hauptform, 65° neben der Sonne, 14° über dem Grund — die Reihe sieht mit DEMSELBEN Auge
    // DAS AUGE AN EINEM TEIL (16.12.): die Achse Nähe sieht immer auf die Mitte des ganzen Werks — der Lavastrom des Vulkans stand
    // seit dem ersten Tag im Bau und niemand hat ihn je von nahe gesehen. `stand.teil(name, stelle, abstand)` und die Wahl „Auge an“
    // stellen einen Menschen (1,7 m über dem Feld) `abstand` m neben die Ecke an der Stelle 0–1 des Teils
    function augeAnTeil(kam, form, p) {
        // ein Teil ist ein Netz oder eine Gruppe (die Teile des Flusses: Gruppen mit Netzen), ein Netz mit Kopien zeigt die Kopie an der Stelle
        const T = buehne.T,
            t = stand.teilAuge;
        let m = t && form.g.getObjectByName(t.name);
        if (m && !m.geometry) m = m.getObjectByProperty("isMesh", true);
        const pos = m && m.geometry && m.geometry.attributes.position;
        if (!pos || !pos.count) return false;
        m.updateWorldMatrix(true, false);
        const ziel = new T.Vector3();
        if (m.isInstancedMesh && m.count > 0) {
            const M = new T.Matrix4();
            m.getMatrixAt(Math.min(m.count - 1, Math.floor(m.count * t.stelle)), M);
            ziel.setFromMatrixPosition(M).applyMatrix4(m.matrixWorld);
        } else ziel.fromBufferAttribute(pos, Math.min(pos.count - 1, Math.floor(pos.count * t.stelle))).applyMatrix4(m.matrixWorld); // prettier-ignore
        // quer zum Hang, ein wenig bergab: der Strom läuft durchs Bild, nie auf das Auge zu
        // aus der Nähe steht das Auge VOR dem Teil, nie auf dem Fels darüber (A219): von acht Richtungen die erste, deren Boden am
        // wenigsten über dem Ziel liegt — an einer Wand ist das die offene Seite, auf flachem Feld bleibt es die erste
        const Li = zust.linie && linieLage();
        const az0 = Math.atan2(ziel.x, ziel.z) + 1.1,
            orte = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => [ziel.x + Math.sin(az0 + (k * Math.PI) / 4) * t.abstand, ziel.z + Math.cos(az0 + (k * Math.PI) / 4) * t.abstand]); // prettier-ignore
        const boeden = zust.K.feld && !Li ? S.feldRufer(zust.K)(p, zust.K.derive ? zust.K.derive(p) : null, orte, 1).map((r) => r[0]) : null; // prettier-ignore
        const k = boeden ? boeden.reduce((b, h, i) => (Math.max(0, h - ziel.y) < Math.max(0, boeden[b] - ziel.y) - 0.5 ? i : b), 0) : 0; // prettier-ignore
        kam.position.set(orte[k][0], 0, orte[k][1]);
        const fL = Li && Li.lage ? linieGrundBei(Li.lage.grund, kam.position.x, kam.position.z) : NaN;
        const f = boeden ? boeden[k] : !Li ? 0 : Number.isFinite(fL) ? fL : ziel.y;
        kam.position.y = Math.max(f + 1.7, ziel.y + 1.7 * Math.min(1, 10 / t.abstand));
        [kam.near, kam.far] = [0.1, 60000];
        stand.auge = { teil: t.name, stelle: t.stelle, abstandM: t.abstand, hoeheM: Math.round(kam.position.y * 10) / 10 };
        kam.lookAt(ziel);
        kam.updateProjectionMatrix();
        kam.updateMatrixWorld(true);
        return true;
    }
    function augeStellen(kam, st, p) {
        const s = buehne.B.welt.richtung,
            az = stand.schnitt ? (stand.schnitt * Math.PI) / 2 : Math.atan2(s.x, s.z) + (65 * Math.PI) / 180,
            hoch = stand.schnitt ? 0.12 : 0.25;
        const bn = zust.bindung.find(istAuge),
            u = bn && typeof zust.werte[bn.id] === "number" ? zust.werte[bn.id] : 0.5,
            mal = naeheMal(u);
        // DAS AUGE AM LAUF: auf der Mitte der Bahn im Fenster, ein Sechstel ihrer Breite über dem Spiegel (mindestens ein Mensch),
        // ein bis zwei Breiten stromauf der Fenster-Mitte und stromab schauend · Nähe — nie das ganze Fenster als Fleck im Feld
        const Li = zust.linie && linieLage();
        if (Li && Li.lage) {
            const B = Li.lage.bahn,
                q = B.n >> 1,
                mitte = [B.x[q], B.z[q]],
                r = B.n > 1 ? [B.x[Math.min(B.n - 1, q + 1)] - B.x[q - 1], B.z[Math.min(B.n - 1, q + 1)] - B.z[q - 1]] : [1, 0],
                l = Math.hypot(r[0], r[1]) || 1,
                d = Math.min(LINIE_HALB, Math.max(8, 0.6 * B.breite[q])) * mal,
                y = B.spiegel[q];
            [kam.near, kam.far] = [0.05, 20000];
            kam.position.set(mitte[0] - (r[0] / l) * d, y + Math.max(1.7, d / 6), mitte[1] - (r[1] / l) * d);
            kam.lookAt(mitte[0] + (r[0] / l) * 0.3 * d, y, mitte[1] + (r[1] / l) * 0.3 * d);
            stand.auge = { linie: true, abstandM: Math.round(d), hoeheM: Math.round((kam.position.y - y) * 10) / 10 };
            kam.updateProjectionMatrix();
            kam.updateMatrixWorld(true);
            return;
        }
        // DAS AUGE VOR DER WAND: auf ihrer offenen Seite, 1,3 Wandhöhen · Nähe vor dem Fuß, nie im Boden, der Blick auf ihre halbe Höhe
        const Wa = zust.wand && wandLage();
        if (Wa && Wa.b) {
            const { b, h } = Wa,
                d = 1.3 * b.hoehe * mal,
                [x, z] = [-Math.sin(b.richtung) * d, -Math.cos(b.richtung) * d];
            [kam.near, kam.far] = [Math.max(0.05, d / 2000), 60000];
            // die Sichtlinie auf die halbe Wand ist frei: in einer Schlucht steht das Auge über dem Gegenhang, nie dahinter
            let y = 0.4 * b.hoehe * Math.min(1, mal);
            for (let k = 2; k <= 20; k++) y = Math.max(y, 0.5 * b.hoehe + (h(b.xF + (x * k) / 20, b.zF + (z * k) / 20) - b.yF + 2 - 0.5 * b.hoehe) / (k / 20)); // prettier-ignore
            kam.position.set(x, y, z);
            kam.lookAt(0, 0.5 * b.hoehe, 0);
            stand.auge = { wand: true, abstandM: Math.round(d), hoeheM: Math.round(kam.position.y) };
            kam.updateProjectionMatrix();
            kam.updateMatrixWorld(true);
            return;
        }
        // DAS AUGE AUF DER HAUT DES GRUNDS (A227): sie reicht bis zum Horizont und hat keine Mitte zum Umkreisen — das Auge steht in
        // ihrer EINSTELLUNG, wo sie gebaut ist
        if (istHaut() && form.g.userData.sicht) {
            sichtStellen(kam, form.g.userData.sicht);
            stand.auge = { haut: true, hoeheM: Math.round(kam.position.y * 100) / 100 };
            return;
        }
        // DAS AUGE UNTER DEM HIMMEL (A225): ein Mensch, 1,7 m über dem Grund, sieht 10° hoch zur Seite der Sonne — der Horizont
        // liegt im unteren Drittel, Boden und Kuppel zugleich im Bild
        if (istHimmel()) {
            const h = (10 * Math.PI) / 180;
            [kam.near, kam.far] = [0.5, 60000];
            kam.position.set(0, (st.null || 0) + 1.7, 0);
            kam.lookAt(Math.sin(az) * Math.cos(h) * 100, kam.position.y + Math.sin(h) * 100, Math.cos(az) * Math.cos(h) * 100);
            if (zust.himmel) zust.himmel.um.auge.value.set(0, 2, 0);
            stand.auge = { himmel: true, hoeheM: 1.7, blickGrad: 10 };
            kam.updateProjectionMatrix();
            kam.updateMatrixWorld(true);
            return;
        }
        // DAS AUGE ÜBER DEM BELAG (A189): die Achse Nähe stellt den Abstand zur Mitte des Bodens, 1 m · 30^u (u 0 · ⅓ · ⅔ · 1 →
        // 1 · 3 · 10 · 30 m), 30° über dem Boden aus der Seite der Sonne — die Sprossen der Welt fallen dort, wo ihr Auge steht
        if (istFlaeche()) {
            const d = Math.pow(30, u),
                h = (30 * Math.PI) / 180;
            [kam.near, kam.far] = [0.01, 200];
            kam.position.set(Math.sin(az) * Math.cos(h), Math.sin(h), Math.cos(az) * Math.cos(h)).multiplyScalar(d);
            stand.auge = { naehe: u, abstandM: Math.round(d * 100) / 100, hoeheM: Math.round(kam.position.y * 100) / 100 };
            kam.lookAt(0, 0, 0);
            kam.updateProjectionMatrix();
            kam.updateMatrixWorld(true);
            return;
        }
        [kam.near, kam.far] = [Math.max(0.02, (st.rad * Math.min(1, mal)) / 40), 80 * st.rad * Math.max(1, mal) + 400];
        kam.position.set(Math.sin(az) * Math.cos(hoch), Math.sin(hoch), Math.cos(az) * Math.cos(hoch)).multiplyScalar((mal * st.rad * 1.05) / Math.sin((kam.fov * Math.PI) / 360) / Math.min(1, kam.aspect)).add(st.mitte); // prettier-ignore
        // abseits der Mitte sinkt das Auge auf den Boden: ein Mensch (1,7 m, vor einem kleinen Werk ein Drittel seiner Größe) auf dem Feld
        const unten = Math.abs(2 * u - 1);
        const f = zust.K.feld ? S.feldRufer(zust.K)(p, zust.K.derive ? zust.K.derive(p) : null, [[kam.position.x, kam.position.z]], 1)[0][0] : 0; // prettier-ignore
        if (unten > 0) kam.position.y += unten * (Math.max(0, f) + Math.min(1.7, st.rad / 3) - kam.position.y);
        // das Auge steht nie im Boden (A219): mindestens ein Mensch über dem Feld an seinem Ort
        kam.position.y = Math.max(kam.position.y, f + Math.min(1.7, st.rad / 3));
        stand.auge = { naehe: u, abstandM: Math.round(kam.position.distanceTo(st.mitte) * 10) / 10, hoeheM: Math.round(kam.position.y * 10) / 10 }; // prettier-ignore
        // am Boden bleibt der Horizont im Bild (4° über dem unteren Rand): der Fuß und das Werk zugleich, nie nur der Himmel darüber
        const blick = st.mitte.clone(),
            weit = Math.hypot(st.mitte.x - kam.position.x, st.mitte.z - kam.position.z),
            hoechst = kam.position.y + weit * Math.tan(((kam.fov / 2 - 4) * Math.PI) / 180);
        if (unten > 0 && blick.y > hoechst) blick.y += unten * (hoechst - blick.y);
        kam.lookAt(blick);
        kam.updateProjectionMatrix();
        kam.updateMatrixWorld(true);
    }
    // die Form auf den Teller, ein Bild der Kette der Welt (`B.bild`), im selben Zug auf die Tafel
    // DIE BLENDE DES HELLSTEN MOTIVS: dasselbe Gesetz wie in der Welt (studio-bruecke `_entwurfEreignisMotiv`, welt-licht
    // `motivAdaption`) — ohne es brannten Glut, Strom und die Fahne in ihrem Schein nachts weiß aus, das Auge war nicht das der Welt
    function motivSetzen(form, kam) {
        const { B } = buehne,
            werk = form.g.children.find((c) => c.userData.einbau),
            gesetz = B.wirt && B.wirt._entwurfEreignisMotiv;
        if (!B.welt || !B.welt.motivSetzen) return false;
        stand.motiv = werk && gesetz ? gesetz.call({ _ereignisLage: { an: true, G: werk, x: 0, y0: 0, z: 0 } }, kam) : null;
        return B.welt.motivSetzen(stand.motiv);
    }
    // DER GRUND UNTER DEM FREIEN AUGE: der Boden der Bühne im Rahmen des Werks (B.stelle `null`) und der höchste Treffer eines
    // Strahls lotrecht nach unten auf die Netze des Werks (Vorderseite, keine Kopien — Halme und Blätter tragen kein Auge)
    function bodenDer(form, st) {
        const T = buehne.T;
        if (!form.bodenNetze) {
            const n = [];
            form.g.traverse((o) => o.isMesh && !o.isInstancedMesh && o.visible && o.material && o.material.side === T.FrontSide && n.push(o)); // prettier-ignore
            form.bodenNetze = n;
        }
        const strahl = new T.Raycaster(),
            von = new T.Vector3(),
            lot = new T.Vector3(0, -1, 0),
            null0 = st && Number.isFinite(st.null) ? st.null : -Infinity;
        return (x, z, y) => {
            strahl.set(von.set(x, y, z), lot);
            const t = form.bodenNetze.length ? strahl.intersectObjects(form.bodenNetze, false)[0] : null;
            return Math.max(null0, t ? t.point.y : -Infinity);
        };
    }
    function freiStellen(kam, form, st) {
        const f = stand.frei;
        if (f.imWerk) {
            // eine Ansicht der Seite nennt Auge und Ziel in Metern des Werks: einmal in die Bühne gelegt, danach frei
            form.g.updateWorldMatrix(true, false);
            const T = buehne.T, w = (v) => form.g.localToWorld(new T.Vector3(...v)).toArray(); // prettier-ignore
            Object.assign(f, freiAus(w(f.imWerk.auge), w(f.imWerk.ziel)), { imWerk: null });
        }
        const a = freiAuge(f, bodenDer(form, st));
        if (a.gehoben) Object.assign(f, freiAus(a.auge, a.ziel)); // der Zug geht vom gehobenen Auge weiter, ohne tote Strecke
        [kam.near, kam.far] = [a.near, Math.max(60000, 100 * a.r)];
        if (f.fov) kam.fov = f.fov;
        kam.position.set(a.auge[0], a.auge[1], a.auge[2]);
        kam.lookAt(a.ziel[0], a.ziel[1], a.ziel[2]);
        kam.updateProjectionMatrix();
        kam.updateMatrixWorld(true);
        const ueber = Number.isFinite(a.boden) ? a.auge[1] - a.boden : null;
        stand.auge = { frei: true, abstandM: +a.r.toPrecision(3), ueberGrundM: ueber === null ? null : +ueber.toPrecision(3), luftM: +a.luft.toPrecision(3), gehoben: a.gehoben }; // prettier-ignore
        if (!freiAugeHaelt(a)) console.warn(`NERV freiAugeHaelt: ${zust.g}: das freie Auge ${ueber} m über dem Grund (Soll ≥ ${a.luft}) · Täter skelett.js freiStellen`); // prettier-ignore
    }
    // DER ZUG DER HAND: Ziehen dreht um das Ziel, Umschalt oder rechts schwenkt das Ziel, das Rad zoomt (r · e^(0,0015 Δ)), der
    // Doppelklick setzt das Ziel auf den Treffer — jedes Bild nur die Bühne neu (B.bild), der Bau des Werks erst nach 300 ms Ruhe
    let freiTakt = 0,
        freiRuhe = 0;
    function freiZiehen() {
        if (!freiTakt)
            freiTakt = requestAnimationFrame(() => {
                freiTakt = 0;
                const z = zust.zeig,
                    { B, R, kam, teller } = buehne;
                if (!z || zeichnetZug || z.form.g.parent !== teller) return;
                freiStellen(kam, z.form, z.st);
                if (B.bild(kam)) $("bild").getContext("2d").drawImage(R.domElement, 0, 0, TAFEL.bild[0], TAFEL.bild[1]);
            });
        clearTimeout(freiRuhe);
        freiRuhe = setTimeout(() => zeichnen(), 300);
    }
    function freiVomAuge() {
        const { kam } = buehne,
            st = zust.zeig && zust.zeig.st,
            m = st && st.mitte ? (st.mitte.isVector3 ? st.mitte : new buehne.T.Vector3(...st.mitte)) : null,
            d = m ? Math.max(FREI.rMin, kam.position.distanceTo(m)) : 10;
        const ziel = kam.position.clone().add(kam.getWorldDirection(new buehne.T.Vector3()).multiplyScalar(d));
        return freiAus(kam.position.toArray(), ziel.toArray());
    }
    async function formZeigen(form, kam, g2, x, y, w, h, auge) {
        const { B, R, teller } = buehne;
        buehne.auge = kam; // das Auge des Bilds: Pixelmaß und Futter des Werks (werkBinden) gehören ihm
        for (const c of [...teller.children]) (teller.remove(c), wegwerfen(c));
        teller.add(form.g);
        if (B.welt) B.grundSetzen(undefined, null, null); // der Grund des Paars (die Erde seiner EINSTELLUNG) gilt nur im Paar
        // ebenso sein Wetter — außer im Hauptbild an der Einstellung: dort gilt ihre Sonne (einstellungOeffnen)
        if (stand.paarWetter && B.wetter && !(stand.ansicht === "Einstellung" && !stand.felderAn)) ((stand.paarWetter = false), (stand.einLicht = null), await B.wetter(null)); // prettier-ignore
        B.wahl(form.wahl);
        let st = B.stelle(form.g);
        // im Schnitt rahmt das Auge die offene Fläche (Teil „schnitt“ der Seite), nie den Boden, der bis zum Horizont reicht
        const offen = stand.schnitt && form.g.getObjectByName("schnitt");
        if (offen) {
            const k = new buehne.T.Box3().setFromObject(offen), m = k.getSize(new buehne.T.Vector3()); // prettier-ignore
            st = Object.assign({}, st, { mitte: k.getCenter(new buehne.T.Vector3()), rad: Math.max(m.y, m.z / kam.aspect) / 2 });
            stand.schnittKiste = [k.min.toArray(), k.max.toArray()];
        }
        if (auge && stand.frei && !stand.paarAn && !stand.felderAn) freiStellen(kam, form, st);
        else if (auge && !augeAnTeil(kam, form, auge)) augeStellen(kam, st, auge);
        // steht das Werk am Ort (die neun Felder), spannt B.stelle den Schatten über den ganzen Ort: das Fenster liegt über der SICHT
        // des Felds wie im Paar (samen-core schattenFensterSicht, nah 25 m = 2,4 cm je Texel)
        if (form.sicht) {
            form.schatten = S.schattenFensterSicht(form.sicht.auge, form.sicht.ziel, st.rad);
            B.schattenFenster(form.schatten.mitte, form.schatten.halb);
        }
        // der Belag legt sich am Auge DIESES Bilds (Sprosse, Preis, nahe Güsse): die erste Lage trägt das Bild, die weiteren zeichnen
        // dasselbe Auge nach, solange es das Bild der Bühne ist
        if (form.belag)
            form.belag.legen(kam, async () => {
                while (stand.nimmtAuf) await stand.nimmtAuf; // die Aufnahme hält das Auge versetzt (Scheiben): die Lage zeichnet danach
                if (buehne.auge !== kam || form.g.parent !== teller) return false;
                await B.werkSteht(kam);
                if (buehne.auge !== kam || form.g.parent !== teller) return false;
                if (B.bild(kam)) g2.drawImage(R.domElement, x, y, w, h);
                return true;
            });
        await B.werkSteht(kam);
        for (let i = 0; i < 40; i++) {
            // das erste Bild setzt die Lichter der Seite (bewege), aus ihnen folgt die Blende — geändert, zeichnet dasselbe Auge neu
            if (B.bild(kam) && !motivSetzen(form, kam)) return (g2.drawImage(R.domElement, x, y, w, h), st);
            // ein Vorbau, der NACH `werkSteht` begann (der Belag legt Lagen, die Seite tauscht einen Stoff), ist kein Bild weniger: auf
            // ihn wird gewartet, nie ein Bild-Takt gezählt — 40 Takte neben einem Vorbau von 4,7 s rissen „bauWenn (der Vorbau baut noch)“
            await B.werkSteht(kam);
            await new Promise((ok) => requestAnimationFrame(ok));
        }
        throw new Error("die Bühne zeichnet kein Bild (" + (B.haelt || "das Licht liegt nicht") + ")");
    }
    async function bildzeit(kam) {
        const { B, R, teller } = buehne;
        buehne.auge = kam;
        const runde = () => H.bankRunde(R, 8, () => B.bild(kam));
        const mit = await runde();
        teller.visible = false;
        const ohne = await runde();
        teller.visible = true;
        return { mit: mit.jeFrame, ohne: ohne.jeFrame, form: Math.max(0, mit.jeFrame - ohne.jeFrame), cpu: mit.cpuJeFrame };
    }

    // ── die Lehren und die Kosten ──
    function lehrenZeigen(K, p) {
        const t = $("lehren");
        t.innerHTML = "<tr><th>Lehre</th><th>Soll · Quelle</th><th>Ist</th><th>wahr</th></tr>";
        let L = [];
        try {
            L = typeof K.lehren === "function" ? K.lehren(p) || [] : [];
            if (zust.W && typeof zust.W.lehren === "function") L = L.concat(zust.W.lehren(Object.assign(weltW0(zust.W), p)) || []); // prettier-ignore
        } catch (e) {
            melde("lehren(p) wirft — " + (e && e.message), true);
        }
        // der Kern nennt sein Urteil `ok`, der Welt-Block `wahr` (Vertrag ergaenzer.md) — ein Wort für die Tafel
        L = L.map((l) => (l.ok === undefined && l.wahr !== undefined ? Object.assign({}, l, { ok: l.wahr }) : l));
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
    // ── DER SPIEGEL (A170): je genanntes Puzzleteil Entwurf gegen Buch über DIESELBEN 64 Sätze wie `saug --matrix` (samen-core
    // entwurfSpiegel, Median und 5–95 % nach Hyndman & Fan 1996), dazu beide Kurven entlang der zuletzt gezogenen Achse ──
    const bandText = (b) => (b ? `${zahlText(b.med)} (${zahlText(b.q05)}–${zahlText(b.q95)})` : "—");
    function spiegelKurve(r) {
        const c = document.createElement("canvas");
        (c.width = 120), (c.height = 26);
        const g = c.getContext("2d");
        const alle = r.entwurf.concat(r.buch).filter((v) => v != null);
        if (!alle.length) return c;
        const lo = Math.min(...alle), hi = Math.max(...alle), sp = hi - lo || 1; // prettier-ignore
        for (const [a, farbe] of [[r.buch, "#80cbc4"], [r.entwurf, "#ffe082"]]) { // prettier-ignore
            g.strokeStyle = farbe;
            g.beginPath();
            a.forEach((v, i) => v != null && g[i ? "lineTo" : "moveTo"]((i / Math.max(1, a.length - 1)) * 116 + 2, 23 - ((v - lo) / sp) * 20)); // prettier-ignore
            g.stroke();
        }
        return c;
    }
    function spiegelZeigen(achse) {
        const W = zust.Wb || {};
        const E = { K: zust.K, W, ueberschrieben: zust.ueber || [] };
        const B = S.entwurfBuecher(globalThis);
        const sp = S.entwurfSpiegel(E, B, S.entwurfSpiegelSaetze(W.GROESSEN, { n: 64 }));
        const kurven = achse ? S.entwurfSpiegel(E, B, S.entwurfSpiegelSaetze(W.GROESSEN, { achse, stufen: S.MORRIS.stufen }), { reihe: true }).teile : []; // prettier-ignore
        const nerv = S.entwurfSpiegelHaelt(sp);
        if (nerv) melde(nerv, true);
        const kopf = sp.genannt
            ? `${sp.gemessen} von ${sp.genannt} Teilen mit gemessenem Verhältnis über ${sp.saetze} Sätze · Kurven entlang ${achse || "—"} (gelb Entwurf, türkis Buch)`
            : `0 Teile genannt · offen ${sp.offen.length}: ${sp.offen.map((o) => o.gesetz).join(" · ") || "—"}`;
        $("spiegelKopf").textContent = kopf;
        const t = $("spiegel");
        t.innerHTML = sp.genannt ? "<tr><th>Teil · Buch</th><th>Entwurf</th><th>Buch</th><th>×</th><th>Kurve</th></tr>" : "<tr><th>offen</th><th>was der Entwurf überschreibt</th><th>Grund</th></tr>"; // prettier-ignore
        for (const z of sp.teile) {
            const tr = t.insertRow();
            tr.insertCell().textContent = `${z.gesetz} · ${z.buch || "—"}${z.urteil ? " · " + z.urteil : ""}`;
            if (z.stand !== "gemessen") {
                const c = tr.insertCell();
                c.colSpan = 4;
                c.textContent = z.stand + " — " + (z.fehler || "");
                c.className = "nein";
                continue;
            }
            tr.insertCell().textContent = bandText(z.entwurf) + (z.einheit ? " " + z.einheit : "");
            tr.insertCell().textContent = bandText(z.welt);
            const v = tr.insertCell();
            v.textContent = z.verhaeltnis ? "×" + bandText(z.verhaeltnis) : "Buch 0";
            v.className = z.verhaeltnis && Math.abs(z.verhaeltnis.med - 1) <= 0.05 ? "ja" : "nein";
            const k = kurven.find((x) => x.gesetz === z.gesetz);
            tr.insertCell().appendChild(spiegelKurve((k && k.reihe) || { entwurf: [], buch: [] }));
        }
        for (const o of sp.offen) {
            const tr = t.insertRow();
            tr.insertCell().textContent = o.gesetz;
            tr.insertCell().textContent = o.was;
            const c = tr.insertCell();
            c.textContent = o.grund;
            c.className = "matt";
        }
        stand.spiegel = { genannt: sp.genannt, gemessen: sp.gemessen, saetze: sp.saetze, offen: sp.offen.length, achse, nerv };
        return { sp, kopf };
    }
    // die zuletzt gezogene Achse: der Regler, dessen Wert sich seit dem letzten Bild bewegte, sonst die gewählte Achse der Reihe
    function gezogeneAchse(ersatz) {
        const vor = zust.werteVor || {};
        for (const b of zust.bindung) if (vor[b.id] !== undefined && vor[b.id] !== zust.werte[b.id]) zust.gezogen = b.a.achse;
        zust.werteVor = Object.assign({}, zust.werte);
        return zust.gezogen || ersatz;
    }
    const ms2 = (v) => (v == null ? "—" : v.toFixed(2).replace(".", ","));
    function kostenText(k) {
        if (!k.form) return `keine gebaute Form — ${k.grund} · derive ${ms2(k.derive)} ms · Matrix ${zust.M ? zust.M.ms + " ms" : "nach dem Paar"} je sha`; // prettier-ignore
        const z = k.zeit;
        return `Form ${k.tris.toLocaleString("de-DE")} Dreiecke · ${k.aufrufe} Zeichen-Aufrufe · GPU ${ms2(z.form)} ms je Bild (Bühne mit Form ${ms2(z.mit)} · ohne ${ms2(z.ohne)}) bei ${ZEICHNET(60).breite} × ${ZEICHNET(60).hoehe} =${Math.round((100 * z.form) / BILD_MS)} % von ${BILD_MS} ms · CPU ${ms2(z.cpu)} ms · Bau ${Math.round(k.bauMs)} ms · derive ${ms2(k.derive)} ms`; // prettier-ignore
    }
    function kostenZeigen(k) {
        const el = $("kosten");
        el.innerHTML = "";
        const kopf = document.createElement("div");
        kopf.className = "h-gruppe";
        kopf.textContent = "KOSTEN DER FORM GEGEN DIE BILDZEIT DER WELT";
        const t = document.createElement("div");
        t.className = "h-kosten-quelle";
        t.textContent = kostenText(k) + " · Weg: " + (k.weg || "—");
        el.append(kopf, t);
    }

    // ── das Zeichnen nach jedem Zug: die Heimat, das Bild, die Reihe, die Lehren, die Kosten ──
    // ein Zug zur Zeit: die Bühne ist EINE, ein Regler-Zug während des Bilds rechnet danach einmal neu
    // WETTER UND UHR DER BÜHNE STELLEN SICH, WÄHREND DER FADEN DIE LAGERSTÄTTE RECHNET (A246): sie lesen nur die Sonne der
    // Einstellung (E.e), nie den Ort — seriell lagen Bühne und Uhr hinter Lager und Ort (kalt an einer Linie: der Faden 4,0–6,2 s, die Hand
    // leer, danach Bühne 0,8 s und Uhr 1,0–1,8 s); das Laden der Seite stellt sie jetzt neben dem Faden (uhrVorher)
    function uhrStellen(sonne) {
        return buehneAuf().then(async () => {
            const { T, B } = buehne;
            // DAS WETTER DER EINSTELLUNG: ihre Sonne steht über dem Horizont und wirft Schatten — der Himmel ist klar (das Wort `sunny`,
            // wie das Licht der Referenz der Werkbank), nie das Wetter der Heimat, das je Laden wechselte (Schatten-Licht 1,4 · 2,6 · 3
            // bei derselben Seite, das Werk L* 54 · 69 · 13 unter dem Licht der Bühne). Immer als HAND (`B.wetter` hält gegen die
            // Heimat): trug der Wirt beim Bau zufällig schon `sunny`, setzte der nächste Stoß der Welt ihr Wetter über das Paar (Zug 51:
            // Wolkendecke, Graukarte L* 44,2, ΔE00 24,1 — Zug 46 unter derselben Seite mit Hand 2,9)
            if (B.wetter) (await B.wetter("sunny"), (stand.paarWetter = true));
            // DIE SONNE DES ENTWURFS: die Richtung der Bühne (B.welt.richtung) und ihr Ziel über dem Blickpunkt
            const sn = new T.Vector3(sonne[0], sonne[1], sonne[2]).normalize();
            // HIMMEL UND BLENDE AUS DERSELBEN STUNDE: die Uhr der Bühne geht auf die Stunde, in der ihre Sonne so hoch steht wie die
            // des Entwurfs (B.stunden, tagStunden der Welt) — von früh und spät die, deren Richtung näher liegt; nie die eigene Uhr 0,5.
            // Uhr und Gier stehen VOR dem Bau: das Werk liest die Sonne der Bühne beim Bau (`quelle` → F.sonne), sonst trug es die
            // Sonne der Stunde davor (Vulkan in der Dämmerung: der Kegel taghell orange unter einem Himmel 2,7° unter dem Horizont)
            const hoeheGrad = (Math.asin(Math.max(-1, Math.min(1, sn.y))) * 180) / Math.PI;
            let uhrWahl = "0,5 (die Sonne des Entwurfs steht höher, als die Bühne sie je trägt)";
            if (B.stunden && B.uhr) {
                const st = B.stunden(hoeheGrad),
                    kandidat = [st.frueh, st.spaet].filter((u) => Number.isFinite(u));
                let best = null;
                for (const u of kandidat) {
                    await B.uhr(u);
                    const w = S.entwurfSonneHaelt([sn.x, sn.y, sn.z], sonneDerBuehne()).winkel;
                    if (!best || w < best.w) best = { u, w };
                }
                if (best && B.uhrIst() !== best.u) await B.uhr(best.u);
                if (!best) await B.uhr(0.5);
                else uhrWahl = `${best.u.toFixed(4)} (Sonne ${hoeheGrad.toFixed(1)}° hoch, Richtung der Bühne ${best.w.toFixed(1)}° daneben)`; // prettier-ignore
            }
            return { sn, uhrWahl };
        });
    }
    // DAS AZIMUT AUS DER GIER DES HIMMELS (A246, samen-core `entwurfSonneGier`): die Uhr gab die Höhe, die Gier dreht Sonne, Himmel,
    // Grund und Schatten zusammen auf die Sonne der Einstellung — eine kopierte Richtung hielt nur bis zum nächsten Himmel
    // — gedreht wird die Sonne des Himmels, nie das Richtlicht (`B.welt.richtung`): unter dem Horizont ist es der Mond
    async function gierStellen(sn) {
        const { B } = buehne;
        if (!B.himmel) return;
        const h = B.welt.wort.himmel || B.welt.himmel || {};
        await B.himmel({ ...h, gier: S.entwurfSonneGier([sn.x, sn.y, sn.z], sonneDerBuehne(), +(B.welt.himmel && B.welt.himmel.gier) || 0) }, true); // prettier-ignore
    }
    function uhrVorher() {
        const E = stand.paarAn && zust.law ? S.entwurfEinstellung(zust.law) : null;
        if (!E || !E.e) return;
        stand.uhrVor = { hash: zust.hash, zug: uhrStellen(E.e.sonne) };
        stand.uhrVor.zug.catch(() => {}); // ihr Fehler reißt im Paar, das auf sie wartet
    }
    // DAS PAAR (A196, `?paar=1` oder der Knopf „Paar“): links das Bild des Entwurfs (`bild.jpg`), rechts EIN Werk aus DENSELBEN
    // Ursachen im Einbau der Welt, aus DEMSELBEN Auge, mit derselben Brennweite und Sonne — der Vertrag EINSTELLUNG = { p, auge,
    // ziel, fov, sonne } im Kern-Block, sonst WELT.EINSTELLUNG (samen-core entwurfEinstellung). Das Auge nimmt jeden Abstand ab
    // 0,05 m und jedes fov, an der Achse Nähe vorbei; Nähe, Budget und Pixelmaß lesen DIESES Auge (belagNaehe · belagAuge ·
    // belagBudget), das Werk steht im Nullpunkt seines Raums, kein Belag. Die Tafel nennt das Budget, das die Welt ihm gab
    async function paarZeichnen() {
        if (!zust.law) return; // vor dem Laden der Seite trägt die Tafel nichts — kein „null: kein Paar“
        const tafel = $("bild"),
            g2 = tafel.getContext("2d");
        g2.fillStyle = "#101418";
        if (tafel.width < BUEHNE_PX[0]) [tafel.width, tafel.height] = [BUEHNE_PX[0], BUEHNE_PX[1] + 120];
        // der alte Bau steht, bis der neue steht (samen-core entwurfLauf): das Bild des Einbaus derselben Seite bleibt auf der Tafel,
        // bis das neue es überzeichnet — nach „Sprung +1 h“ war die rechte Hälfte sonst Sekunden schwarz (Koordinator 17.12.)
        const feld = stand.paarFeld && stand.paar && stand.paar.sha === zust.hash ? stand.paarFeld : null,
            altBild = feld ? g2.getImageData(...feld) : null;
        g2.fillRect(0, 0, tafel.width, tafel.height);
        if (altBild) g2.putImageData(altBild, feld[0], feld[1]);
        g2.font = "18px monospace";
        const E = S.entwurfEinstellung(zust.law);
        if (!E.e) {
            stand.paar = { fehlt: E.fehlt };
            const satz = `${zust.g}: kein Paar — der Seite fehlt ${E.fehlt.join(" · ")}`;
            g2.fillStyle = "#ff6b6b";
            g2.fillText(satz, 16, 28);
            return melde(satz, true);
        }
        let { p: pE, auge, ziel, fov, sonne } = E.e;
        // die Uhr des Paars: ms seit seinem Beginn je Schritt (der Abzug liest sie auf der Tafel, die Seite hielt den Browser > 25 s)
        const tP = performance.now(),
            uhrP = (stand.paarUhr = { lauf: (stand.paarUhr ? stand.paarUhr.lauf : 0) + 1, ...stand.vorUhr, ab: Math.round(tP) }), // start … ab: ms seit dem Laden der Seite
            marke = (k) => {
                uhrP[k] = Math.round(performance.now() - tP);
                // die Uhr steht schon WÄHREND des Paars auf der Tafel, und jeder Schritt gibt den Browser frei (die Brücke antwortet)
                const z = "Uhr des Paars " + Object.entries(uhrP).map(([a, b]) => a + " " + b).join(" · ");
                [g2.fillStyle, g2.font] = ["#101418", "14px monospace"];
                g2.fillRect(0, tafel.height - 40, tafel.width, 40);
                [g2.fillStyle] = ["#9ad"];
                // zwei Zeilen: die ganze Uhr bleibt lesbar (eine Zeile schnitt sie am Rand der Tafel ab)
                const n = Math.floor((tafel.width - 16) / g2.measureText("0").width);
                g2.fillText(z.slice(0, n), 8, tafel.height - 24);
                g2.fillText(z.slice(n), 8, tafel.height - 6);
                g2.font = "18px monospace";
                return H.abgeben(); // je Marke eine Aufgabe, nie eine Uhr (verdeckt: eine Sekunde je Marke)
            };
        // die Bühne und das Bild der Seite kommen, während der Faden die Lage rechnet (beide warten auf GPU und Netz, nicht auf ihn)
        const buehneKommt = buehneAuf(),
            img = new Image();
        if (!FOTO) img.src = ORDNER + zust.g + "/bild.jpg";
        const bildKommt = FOTO ? Promise.resolve(null) : img.decode().then(
            () => null,
            () => new Error("das Paar trägt kein bild.jpg der Seite (" + img.src + ")")
        );
        // die Uhr, die das Laden der Seite schon stellte (uhrVorher), gilt einmal für dieses Paar derselben Seite
        const uhrV = stand.uhrVor && stand.uhrVor.hash === zust.hash ? stand.uhrVor.zug : null;
        stand.uhrVor = null;
        const uhrKommt = uhrV || uhrStellen(sonne);
        uhrKommt.catch(() => {}); // bricht die Lage zuerst, trägt ihr Fehler; der der Uhr reißt beim Warten
        // DIE LINIE STEHT AN EINEM LAUF DER WELT (A246): ihre Lage ist die der Welt am Lauf der Seite (linieLage → samen-core
        // entwurfLinieLage), ihr Auge DIESELBE Pose wie der Einbau (werkbank `entwurf integriere`): der Ort die mittlere Zeile der
        // Bahn (Spiegel, Tangente stromab, Breite), samen-core einstellungArtPose zweimal — erst ohne, dann mit dem Grund unter dem
        // Auge (Fläche der Welt oder ihr Spiegel). Auge und Ziel liegen um die Mitte des Fensters wie Bahn und Grund
        let Li = null,
            pose = null;
        if (vorkommen("linie")) {
            // die Uhr trennt die Welt der Reise, den Lauf der Seite und die Lage (jeder Griff hat sein Gedächtnis)
            await marke("ort", await ortDerSeite()); // die Lagerstätten, die Welten der Orte und ihr Lauf (samen-core entwurfOrtAusUrsachen)
            Li = linieLage();
            if (!Li.lage) throw new Error(`kein Lauf der Wahl trägt eine Bahn (${JSON.stringify(Li.uhr)}, laufWahl ${Li.seite.ms} ms): ${Li.verworfen.join(" · ")}`); // prettier-ignore
            // der Ort ist der Scheitel des Bogens in der mittleren Hälfte der Bahn, dessen Innenseite das Auge trägt (samen-core
            // bahnKruemmung, stromab gerechnet) — bis hier die mittlere Zeile, die auf einer Geraden stand
            const Bh = Li.lage.bahn,
                n = Bh.n,
                ab = Bh.spiegel[n - 1] <= Bh.spiegel[0] ? 1 : -1,
                kap = S.bahnKruemmung(Bh.x, Bh.z, Bh.breite[n >> 1]),
                sg = ab * Math.sign(Li.seite.lauf.auge[1]);
            let i = n >> 1;
            for (let q = n >> 2; sg && q <= (3 * n) >> 2; q++) if (sg * kap[q] > sg * kap[i]) i = q;
            const j = Math.min(n - 1, i + 1),
                k = Math.max(0, i - 1);
            Li.bogen = sg * kap[i] > 0 ? Math.round(10 / (sg * kap[i]) / Bh.breite[i]) / 10 : null;
            Li.dreh = Math.round((Math.atan2(Bh.z[n - 1] - Bh.z[n - 2], Bh.x[n - 1] - Bh.x[n - 2]) - Math.atan2(Bh.z[1] - Bh.z[0], Bh.x[1] - Bh.x[0])) * 57.3); // prettier-ignore
            Li.zeile = `${i} von ${n}, ${kap.filter((v) => Math.abs(v) * Bh.breite[i] < 1 / 6).length} ohne Bogen (r > 6 w)`;
            if (n < 3) throw new Error(`die Bahn am Lauf der Welt ${Li.x} ${Li.z} trägt ${n} Zeilen`);
            const ort = { x: Bh.x[i], z: Bh.z[i], y: Bh.spiegel[i], tx: ab * (Bh.x[j] - Bh.x[k]), tz: ab * (Bh.z[j] - Bh.z[k]), breite: Bh.breite[i] }; // prettier-ignore
            const GK = globalThis.__gelaendeCore,
                [mx, mz] = Li.lage.mitte,
                unter = (P) => {
                    const x = P.welt.px + mx,
                        z = P.welt.pz + mz,
                        h = GK.hoehe(Li.L, x, z, true);
                    return Math.max(h, GK.landSpiegel(Li.L, x, z, h));
                };
            pose = S.einstellungArtPose(E.e, ort, unter(S.einstellungArtPose(E.e, ort, undefined, Li.seite.lauf)), Li.seite.lauf);
            auge = [pose.welt.px, pose.welt.py, pose.welt.pz];
            ziel = [pose.welt.lx, pose.welt.ly, pose.welt.lz];
        }
        await marke("lage");
        await buehneKommt;
        await marke("buehne");
        const { T, B, R, teller } = buehne,
            bildFehlt = await bildKommt;
        if (bildFehlt) throw bildFehlt;
        // das Foto trägt das Seitenverhältnis des Fensters, das Paar das des Bilds der Seite
        const bildA = FOTO ? innerWidth / innerHeight : img.naturalWidth / img.naturalHeight,
            w = tafel.width / 2 - 12,
            h = Math.round(w / bildA),
            y = 34;
        if (!FOTO) g2.drawImage(img, 8, y, w, h);
        // rechts: dasselbe Seitenverhältnis wie das Bild (entwurfPaarRahmen schneidet aus dem Bild der Bühne, das fov bleibt senkrecht)
        const P0 = ZEICHNET(fov),
            F = S.entwurfPaarRahmen(fov, bildA, P0.breite / P0.hoehe);
        const kam = new T.PerspectiveCamera(F.fov, P0.breite / P0.hoehe, Math.max(0.0005, E.abstand / 1000), 1000);
        kam.position.set(auge[0], auge[1], auge[2]);
        kam.lookAt(ziel[0], ziel[1], ziel[2]);
        kam.updateMatrixWorld();
        const { sn, uhrWahl } = await uhrKommt;
        await marke("uhr");
        await gierStellen(sn);
        const p = Object.assign({}, pE),
            kern = zust.kern,
            P = ZEICHNET(kam.fov),
            A = S.belagAuge(kam.fov, P.breite, P.hoehe),
            D = Math.max(0.05, E.abstand),
            t0 = performance.now();
        let G, naehe, budget, bau, weg, teile;
        buehne.auge = stand.paarKam = kam; // Pixelmaß, Futter des Werks und die Brücke (panorama) gehören dem Auge des Paars
        if (istFlaeche()) {
            const m = S.belagMass(kern, zust.Wb, p, null);
            if (!m) throw new Error("derive gibt kein Maß des Werks (Hwerk, Rwerk) — das Paar trägt keine Länge");
            naehe = S.belagNaehe(D, m.H);
            budget = S.belagBudget(zust.Wb, naehe, D, m.R, A.pxProRad, A.schirmPx);
            const d = ziel.map((z, i) => z - auge[i]),
                n = Math.hypot(...d);
            bau = kern.build(p, naehe, true, { pos: auge.slice(), dir: d.map((x) => x / n), fov: A.fov, px: A.px, frei: true, budget }); // prettier-ignore
            G = new T.Group();
            const boden = wirtBoden(await B.engine(), new T.PlaneGeometry(BELAG_SEITE, BELAG_SEITE, 10, 10).rotateX(-Math.PI / 2), "boden");
            boden.userData.grund = true; // der Boden ist nicht das Werk: der Rahmen des Paars misst das Polster (84 % der Bildhöhe in bild.jpg)
            G.add(boden);
            const Gs = { key: "paar", kl: m.kl, H: m.H, R: m.R, k: 0, bau };
            G.add(S.belagZeichne(kern, Gs, [{ x: 0, y: 0, z: 0, H: m.H, R: m.R, dreh: 0 }], 0, 0, 0, buehne.D, buehne.D.TSL, { licht: 1, sonne }, null)); // prettier-ignore
            weg = `EIN Werk der Fläche (build mit dem Auge des Paars · belagZeichne), H ${m.H.toFixed(4)} m R ${m.R.toFixed(4)} m`;
        } else {
            naehe = P.hoehe;
            const kegel = Li && Li.lage ? blickKegel(auge, ziel, kam.fov, kam.aspect, auge[1] - linieGrundBei(Li.lage.grund, auge[0], auge[2])) : null; // prettier-ignore
            const form = await formBauen(p, naehe, { kam, Li, marke, kegel });
            if (!form.weg) throw new Error("das Paar baut kein Werk — " + form.grund);
            G = form.g;
            weg = form.weg;
            teile = form.teile;
        }
        const msBau = performance.now() - t0;
        await marke("bau");
        G.userData.werk = { kind: "entwurf", preset: zust.g };
        for (const c of [...teller.children]) (teller.remove(c), wegwerfen(c));
        teller.add(G);
        // DER GRUND DES PAARS ist die Erde der Welt im Klima der EINSTELLUNG (Wärme `tJahrC`, Regen `niederschlagMm` der Größen der
        // Welt; huelle.js B.erdeDerWelt), nie der Boden der Atmosphäre (ATMO_BODEN, oliv-grün zwischen den Teilen einer Haut).
        // Band: Albedo nackter Boden 0,17 · Gras 0,25 · Wüstensand 0,40 (Wikipedia „Albedo“, Sample albedos; referenz/anker/bodenhaut)
        const w0 = zust.Wb && Array.isArray(zust.Wb.GROESSEN) ? weltW0(zust.Wb) : {},
            klima = { waerme: +w0.tJahrC, regen: +w0.niederschlagMm };
        stand.paarGrund = Number.isFinite(klima.waerme) && Number.isFinite(klima.regen) ? `Erde bei ${klima.waerme} °C · ${klima.regen} mm` : "Erde der Heimat (die Größen nennen kein tJahrC · niederschlagMm)"; // prettier-ignore
        B.grundSetzen(undefined, null, { art: "erde", farbe: B.erdeDerWelt(klima) });
        await marke("grund");
        B.wahl(null);
        B.stelle(G);
        // NAH UND FERN AUS DEM WERK: das Auge des Vulkans steht 2 615 m vor dem Ziel — ein festes fern (1000 m) schnitt das ganze Werk
        // ab; fern reicht über die Kugel des Werks hinaus, nah bleibt ≤ ein Tausendstel des Abstands und ≥ fern/10⁴ (Tiefenpuffer)
        const kug = new T.Box3().setFromObject(G).getBoundingSphere(new T.Sphere());
        const fern = Number.isFinite(kug.radius) && kug.radius > 0 ? 1.5 * (kam.position.distanceTo(kug.center) + kug.radius) : 1000; // prettier-ignore
        [kam.far, kam.near] = [Math.max(fern, 10 * D), Math.max(0.0005, Math.min(E.abstand / 1000, fern / 1e4))];
        kam.updateProjectionMatrix();
        // DIE SICHT DER REFERENZ IST DAS AUGE DES PAARS (samen-core `entwurfSichtLicht`): der Bogen der Werkbank liest sie am Werk
        // (`userData.sicht`, im Raum des Werks) statt einer Kamera aus dem Quelltext; das Licht relativ zum Auge geht mit
        {
            const SL = S.entwurfSichtLicht(Object.assign({}, E.e, { auge, ziel }));
            G.updateMatrixWorld(true);
            const lokal = (a) => G.worldToLocal(new T.Vector3(a[0], a[1], a[2])).toArray();
            G.userData.sicht = { ...SL, ort: lokal(SL.ort), ziel: lokal(SL.ziel) };
        }
        await marke("himmel");
        // DER SCHATTEN ÜBER DER SICHT (samen-core schattenFensterSicht): von Auge bis Ziel statt ±2,2 Radien des Werks; der Nerv liest
        // nach dem Stehen, ob ein Griff es wieder über das Werk spannte
        const schatten = S.schattenFensterSicht(auge, ziel, kug.radius > 0 ? kug.radius : D);
        B.schattenFenster(schatten.mitte, schatten.halb);
        await B.werkSteht(kam);
        {
            const sc = B.sonne.shadow.camera,
                bruch = S.schattenFensterHaelt(sc.left, sc.right, B.sonne.shadow.mapSize.x, schatten);
            stand.paarSchatten = `Schatten ±${schatten.halb.toFixed(0)} m um die Sicht · ${(schatten.texel * 100).toFixed(1)} cm je Texel`;
            if (bruch) melde(zust.g + ": " + bruch, true);
        }
        // der Vorbau in der Uhr: je Vorbau seit dem Laden ms Faden/GPU · Pipelines · Objekte · Runden · Knoten-Bauten — wer „steht“ hält,
        // Bühne (ein Vorbau, lang) oder Seite (viele Vorbauten: ihr Werk wechselt Stoff oder Gestalt, solange es steht)
        uhrP.vorbau = ((B.kalt && B.kalt.vorbauReihe) || []).map((v) => `${v[1]}/${v[2]}ms ${v[3]}p ${v[4]}o ${v[5]}r ${v[6]}k ${v[10]}a`).join(" ; "); // prettier-ignore
        // der Nerv der Runden (huelle.js vorbauRundenHaelt): sein Selbsttest auf der Tafel des Paars — feuert die Mutante nicht, ist er taub
        uhrP.runden = H.vorbauRundenSelbsttest() ? "Nerv hört" : "NERV TAUB";
        await marke("steht");
        // das Werk des Paars für den Abzug des Studios erst, wenn Grund, Wetter, Uhr, Gier und Sicht stehen — früher gelegt, nahm der
        // Abzug ein halbes Paar (Zug 44: Wolkenhimmel, Graukarte ungelesen, Drittel oben ΔE00 28 statt 14)
        stand.scharKiste = kisteDerScharen(T, G);
        window.__g = G;
        if (FOTO) return fotoZeichnen(kam, F, G, fov, weg);
        // im selben Schritt wie `B.bild` kopiert: ohne preserveDrawingBuffer ist der Puffer nach dem Zusammensetzen leer (Khronos WebGL 1.0 §2.2)
        const Rw = R.domElement.width,
            Rh = R.domElement.height;
        // das Paar zeichnet SELBST durch das EINE Tor (`B.bild`; false = Vorbau, Licht oder Leine — 50 ms später neu), nie im Takt des
        // Reiters: der verdeckte Reiter der Werkstatt gibt rAF mit ≈ 1 Hz (huelle.js Lehre steht1, 1 Bild in 1,4 s) — drei rAF hier
        // kosteten das Paar ≈ 4 s und hoben es über die Frist der Bühne (30 s, werkbank STUDIO_STEHT)
        const naechstes = () => new Promise((ok) => setTimeout(ok, 50));
        let bilder = 0;
        for (let i = 0; i < 40 && bilder < 2; i++) {
            if (B.bild(kam)) (bilder++, g2.drawImage(R.domElement, F.sx * Rw, F.sy * Rh, F.sw * Rw, F.sh * Rh, tafel.width / 2 + 4, y, w, h)); // prettier-ignore
            else (await B.werkSteht(kam), await naechstes()); // ein neuer Vorbau wird abgewartet, nie als Takt gezählt
        }
        if (!bilder) throw new Error("die Bühne zeichnet kein Bild (" + (B.haelt || "das Licht liegt nicht") + ")");
        stand.paarFeld = [Math.round(tafel.width / 2 + 4), y, Math.round(w), Math.round(h)];
        await marke("bild");
        // DIE GRAUKARTE IM LICHT DES PAARS (A246, das Glied Fläche → Auge): eine waagrechte matte Karte 18 % unter demselben Auge, das
        // Werk verborgen — ISO 2720 (Lagarde 2014, K 12,5): unter der Blende der Karte steht sie bei sRGB 118, L* 49,5; was das Werk
        // darüber trägt, ist Strahldichte der Fläche, nicht Blende
        {
            const karte = new T.Mesh(new T.PlaneGeometry(4000, 4000), new T.MeshStandardMaterial({ color: new T.Color().setRGB(0.18, 0.18, 0.18, T.LinearSRGBColorSpace), roughness: 1, metalness: 0 })); // prettier-ignore
            karte.rotation.x = -Math.PI / 2;
            karte.position.set(kam.position.x, kam.position.y - 0.1, kam.position.z);
            const ort = teller.parent || teller;
            G.visible = false;
            ort.add(karte);
            const c = document.createElement("canvas");
            c.width = c.height = 16;
            const g3 = c.getContext("2d", { willReadFrequently: true });
            let gelesen = false;
            stand.karteL = null;
            for (let i = 0; i < 20 && !gelesen; i++) {
                if (B.bild(kam)) (g3.drawImage(R.domElement, 0.4 * Rw, 0.85 * Rh, 0.2 * Rw, 0.1 * Rh, 0, 0, 16, 16), (gelesen = true));
                else (await B.werkSteht(kam), await naechstes());
            }
            ort.remove(karte);
            karte.geometry.dispose();
            karte.material.dispose();
            G.visible = true;
            if (gelesen) {
                const d = g3.getImageData(0, 0, 16, 16).data,
                    lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
                let Y = 0;
                for (let i = 0; i < d.length; i += 4) Y += 0.2126 * lin(d[i]) + 0.7152 * lin(d[i + 1]) + 0.0722 * lin(d[i + 2]);
                Y /= d.length / 4;
                stand.karteL = +(Y > 0.008856 ? 116 * Math.cbrt(Y) - 16 : 903.3 * Y).toFixed(1);
            }
        }
        // DAS WASSER IM AUSSCHNITT (A245): ein Gitter von 32 × 18 Strahlen durch den Ausschnitt des Paars (F) gegen die Haut des Laufs
        // ALLEIN (die ganze Bühne trägt ~10^8 Dreiecke, ein Strahl durch sie hielt die Seite über 30 s); ist das Buch gezeichnet und
        // trifft kein Strahl, liegt das Wasser nicht im Ausschnitt (Bruch, laut)
        await marke("karte");
        const wa = stand.buecher && stand.buecher.wasser ? G.getObjectByName("wasser des laufs") : null;
        if (wa) {
            const rc = new T.Raycaster(),
                v = new T.Vector2(),
                t2 = performance.now();
            let nass = 0;
            for (let i = 0; i < 32; i++)
                for (let j = 0; j < 18; j++) {
                    v.set(2 * (F.sx + (F.sw * (i + 0.5)) / 32) - 1, 1 - 2 * (F.sy + (F.sh * (j + 0.5)) / 18));
                    rc.setFromCamera(v, kam);
                    if (rc.intersectObject(wa, false).length) nass++;
                }
            Object.assign(stand.buecher.wasser, { imBild: +((100 * nass) / 576).toFixed(1), msBild: Math.round(performance.now() - t2) });
            if (stand.buecher.text) stand.buecher.text.splice(1, 0, `Fluss ${stand.buecher.wasser.fluss}/${stand.buecher.wasser.nass} nass · Wasser im Ausschnitt ${stand.buecher.wasser.imBild} % (${nass}/576)${zust.bodenLoch ? ` · Boden aus der Welt ${zust.bodenLoch.loch}/${zust.bodenLoch.ecken}` : ""}`); // prettier-ignore
            if (!nass) melde(`${zust.g}: das Wasser des Laufs ist gezeichnet (${stand.buecher.wasser.nass} nasse Ecken), aber kein Strahl des Paars trifft es`, true); // prettier-ignore
        }
        // die Bücher rechts stehen IM rechten Bild, OBEN im Himmel (lesbar in der verkleinerten Tafel; unten deckten sie Bank und Wasser,
        // die die Referenz dort zeigt): Buch · Wasser im Bild · Art → Rezept · Höhe und Krone mit Streuung
        const bt = (stand.buecher && stand.buecher.text) || [];
        if (bt.length) {
            g2.save();
            g2.font = "bold 22px monospace";
            g2.fillStyle = "rgba(0,0,0,0.62)";
            g2.fillRect(tafel.width / 2 + 4, y, w, 26 * bt.length + 12);
            g2.fillStyle = "#9ff0ff";
            bt.forEach((s, i) => g2.fillText(s, tafel.width / 2 + 10, y + 26 * (i + 1)));
            g2.restore();
        }
        // DER NERV DES PAARS (samen-core `entwurfSonneHaelt`): steht die Sonne im Bild mehr als 14° neben der der Einstellung, laut
        const nervSonne = S.entwurfSonneHaelt([sn.x, sn.y, sn.z], sonneDerBuehne());
        const sonneHielt = nervSonne.winkel;
        if (nervSonne.grund) melde(`PAAR ${zust.g}: ${nervSonne.grund}`, true);
        await marke("wasser");
        const z = zaehleForm(G);
        // DAS WERK UND DIE BÜCHER GETRENNT (A246 S2): das Werk ist, was der Lauf der Seite baute (`werkBinden`: userData.einbau) —
        // sonst das Feld `dreiecke` ihres Baus; die Bücher sind der Rest der Gruppe (Grund der Linie, Wald, Wasser, Platte). Gezählt
        // als Gruppe minus benannte Bücher nannte der Kopf den Grund der Linie Werk (fluss 372 410 statt 282 532 an reise=60,120)
        let werkT = 0;
        G.traverse((o) => (o.userData && o.userData.einbau ? (werkT += zaehleForm(o).tris) : 0));
        const werkDr = werkT || (bau && bau.dreiecke) || z.tris,
            buch = z.tris - werkDr;
        // DIE SCHAREN AM AUGE (A246, Koordinator 18.12.: „wird die Kiesel-Schar am Auge des Paars gebaut, ja oder nein“): je Schar
        // die Zahl, die nächste Instanz zum Auge und wie viele binnen 10 m stehen — in Welt-Metern über matrixWorld
        G.updateMatrixWorld(true);
        stand.paarScharen = [];
        G.traverse((o) => {
            if (!o.isInstancedMesh || !(o.count > 0)) return;
            const a = o.instanceMatrix.array,
                e = o.matrixWorld.elements;
            let min = Infinity,
                nah = 0;
            for (let i = 0; i < o.count; i++) {
                const px = a[16 * i + 12], py = a[16 * i + 13], pz = a[16 * i + 14]; // prettier-ignore
                const d = Math.hypot(e[0] * px + e[4] * py + e[8] * pz + e[12] - auge[0], e[1] * px + e[5] * py + e[9] * pz + e[13] - auge[1], e[2] * px + e[6] * py + e[10] * pz + e[14] - auge[2]); // prettier-ignore
                if (d < min) min = d;
                if (d < 10) nah++;
            }
            stand.paarScharen.push({ name: o.name || (o.material && o.material.name) || "?", n: o.count, min: +min.toFixed(2), nah });
        });
        stand.paarScharen.sort((p, q) => q.n - p.n);
        stand.paar = { sha: zust.hash, quelle: E.quelle, abstand: +E.abstand.toFixed(4), fov, fovBuehne: +kam.fov.toFixed(3), naehe: +naehe.toFixed(4), budget: budget || null, dreiecke: werkDr, dreieckeBuecher: buch, pxProRad: +A.pxProRad.toFixed(1), msBau: Math.round(msBau), sonneAbweichung: +sonneHielt.toFixed(2), weg }; // prettier-ignore
        g2.fillStyle = "#ffffff";
        g2.fillText(`DAS PAAR · ${zust.g} · sha ${zust.hash} · Einstellung aus ${E.quelle} · Werk ${stand.paar.dreiecke} Dreiecke · Bücher ${buch}`, 8, 20); // prettier-ignore
        g2.fillText("links: bild.jpg des Entwurfs", 8, y + h + 18);
        g2.fillText("rechts: der Einbau der Welt, dieselben Ursachen, dasselbe Auge", tafel.width / 2 + 4, y + h + 18);
        const zeilen = [
            `${Li ? `Bogen am Auge r/w ${Li.bogen == null ? "gerade" : Li.bogen} (Glied ${Li.seite.wahl.liste[Li.rang].bogen == null ? "gerade" : Li.seite.wahl.liste[Li.rang].bogen}; Band 2–3, Leopold & Wolman 1960) · Bahn dreht ${Li.dreh}° · Fenster ${Li.x}/${Li.z} · Zeile ${Li.zeile} · ` : ""}Auge ${auge.map((v) => v.toFixed(3)).join(" ")} → Ziel ${ziel.map((v) => v.toFixed(3)).join(" ")} · Abstand ${E.abstand.toFixed(3)} m · fov ${fov}° (Bühne ${kam.fov.toFixed(2)}°) · ${P.breite} × ${P.hoehe} px · ${A.pxProRad.toFixed(0)} px/rad`, // prettier-ignore
            `Nähe ${naehe.toFixed(4)} (belagNaehe am Abstand ${D.toFixed(3)} m) · Budget der Welt (belagBudget): ${budget ? JSON.stringify(budget) : "keines (der Block trägt kein budgetBei)"}`, // prettier-ignore
            `gebaut: Werk ${stand.paar.dreiecke} Dreiecke · Bücher ${buch} · ${z.tris} im Bild · ${Math.round(msBau)} ms · Vorkommen ${S.entwurfVorkommen(zust.Wb).map((v) => v.art).join(" + ") || "keines"}${(flaecheArt() || {}).art ? " als " + flaecheArt().art : ""} · Grund ${stand.paarGrund} · ${stand.paarSchatten} · ${weg}`, // prettier-ignore
            `Sonne des Entwurfs ${sonne.map((v) => (+v).toFixed(3)).join(" ")} · im Bild ${sonneHielt.toFixed(2)}° daneben · Himmel und Blende auf der Uhr ${uhrWahl} · Graukarte 18 % L* ${stand.karteL != null ? stand.karteL : "ungelesen"} (49,5 am Messer der Karte, die hellste Luft im Ring senkt sie) · Blende k ${(+B.welt.belichtung).toFixed(4)}`, // prettier-ignore
            `nah ${kam.near.toPrecision(3)} m · fern ${kam.far.toFixed(0)} m (aus der Kugel des Werks)${Li ? ` · am Lauf der Welt ${Li.saat} ${Li.x}/${Li.z} (Ort aus den Ursachen ${Li.seite.je.map((j) => j.b + "/" + j.l + " " + j.wert).join(" > ")}${Li.seite.bogen ? " von " + Li.seite.bogen : ""}, ${Li.seite.ms} ms, Lage ${Li.ms} ms = Hydrosphäre ${Li.uhr.hydro} ms in ${Li.uhr.kacheln} Kacheln + entwurfLinieLage ${Li.uhr.lage} ms, Rang ${Li.rang + 1}${Li.verworfen.length ? `, im See ${Li.verworfen.length}` : ""}): Breite ${Li.seite.wahl.liste[Li.rang].breite} m zur Seite ${Li.seite.wahl.soll} m · Güte ${Li.seite.wahl.liste[Li.rang].guete} · A ${Li.seite.wahl.liste[Li.rang].Akm2} km² · Auge ${pose.ueberSpiegel} m über dem Spiegel${pose.gegenLauf ? " gegen den Lauf" : ""}` : ""}`, // prettier-ignore
            `Scharen am Auge: ${stand.paarScharen.length ? stand.paarScharen.slice(0, 4).map((s) => `${s.name} ${s.n} (nächste ${s.min} m, ${s.nah} binnen 10 m)`).join(" · ") : "keine Schar im Werk"}`, // prettier-ignore
            `Uhr des Paars (ms seit Beginn, Lauf ${uhrP.lauf}): ${Object.entries(uhrP).filter(([k]) => k !== "lauf").map(([k, v]) => k + " " + v).join(" · ")}`, // prettier-ignore
        ];
        zeilen.forEach((s, i) => g2.fillText(s, 8, y + h + 42 + 18 * i));
        // DIE TEILE, DIE DER EINBAU VERBIRGT, stehen rot mit Grund — nie still „2 von 3 Teilen“
        const verborgen = teile ? [...(teile.aus || []).map((n) => `${n} (WELT.ZEICHNET der Seite nennt es nicht — die Welt zeichnet es auch nicht)`), ...(teile.ohne || []).map((n) => `${n} (WELT.ZEICHNET nennt es, der Bau trägt kein Teil des Namens)`)] : []; // prettier-ignore
        stand.paar.verborgen = verborgen;
        if (verborgen.length) {
            g2.fillStyle = "#ff6b6b";
            g2.fillText(`nicht im Bild: ${verborgen.join(" · ")}`, 8, y + h + 42 + 18 * zeilen.length);
        }
        melde(`Paar ${zust.g} · Werk ${stand.paar.dreiecke} Dreiecke · Bücher ${buch} · Nähe ${naehe.toFixed(4)} · Sonne ${sonneHielt.toFixed(2)}° daneben`, false); // prettier-ignore
    }
    // DAS FOTO (A246, S9): das Bild der Bühne im Rahmen der Seite (entwurfPaarRahmen) auf einer Tafel über dem ganzen Fenster, die der
    // Rahmen der Werkbank als einzige nimmt (`data-az`) und die über die Aufgabe hinaus hält (2D) — die Maske zeichnet nur das Werk
    // weiß auf schwarz, ohne Tonkurve, Nebel, Schatten und Grund, und trägt oben links den Streifen der Bühne im Format von
    // ENTWURF_MASKE (werkbank-werk-baum: 65 90 · Länge · JSON · Summe, 3-px-Blöcke): Ort, Blick, fov der Seite, Kiste, Sonne
    async function fotoZeichnen(kam, F, G, fov, weg) {
        const { T, B, R } = buehne,
            sc = buehne.szene,
            W = innerWidth,
            Hh = innerHeight,
            c = stand.fotoTafel || document.createElement("canvas");
        if (!stand.fotoTafel) {
            c.style.cssText = "position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:2147483646;pointer-events:none;background:#000";
            c.dataset.az = 1;
            document.body.appendChild((stand.fotoTafel = c));
        }
        [c.width, c.height] = [W, Hh];
        const g = c.getContext("2d", { willReadFrequently: true }),
            Rw = R.domElement.width,
            Rh = R.domElement.height,
            zieh = () => g.drawImage(R.domElement, F.sx * Rw, F.sy * Rh, F.sw * Rw, F.sh * Rh, 0, 0, W, Hh),
            naechstes = () => new Promise((ok) => setTimeout(ok, 50));
        let bilder = 0;
        if (FOTO === "bild") {
            for (let i = 0; i < 40 && bilder < 2; i++) {
                if (B.bild(kam)) (bilder++, zieh());
                else (await B.werkSteht(kam), await naechstes());
            }
            if (!bilder) throw new Error("die Bühne zeichnet kein Foto (" + (B.haelt || "das Licht liegt nicht") + ")");
        } else {
            // die Maske: alles außer dem Werk verborgen (Grund, Himmel, Wirt)
            const imWerk = new Set();
            G.traverse((o) => imWerk.add(o));
            const verborgen = [],
                stoffe = new Map();
            sc.traverse((o) => {
                const zeigt = o.isMesh || o.isPoints || o.isLine || o.isSprite;
                if (zeigt && o.visible && !imWerk.has(o)) (verborgen.push(o), (o.visible = false));
                else if (zeigt && o.visible) stoffe.set(o.material && o.material.type, (stoffe.get(o.material && o.material.type) || 0) + 1);
            });
            stand.fotoStoffe = [...stoffe].map(([a, n]) => a + " " + n).join(" · ");
            // weiß wird der AUSGANG jedes Stoffs (NodeMaterial `outputNode`), nie ein Ersatz-Stoff: Lage (positionNode, Instanzen des Walds)
            // und Schnitt (alphaTest der Blätter) bleiben die des Werks — ein `overrideMaterial` legte jede Instanz auf den Nullpunkt
            const weiss = buehne.D.TSL.vec4(1, 1, 1, 1),
                ersatz = new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide }),
                stoffAlt = new Map(),
                fremd = [];
            G.traverse((o) => {
                if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite) || !o.material) return;
                // ein eigener `fragmentNode` (Bett, Wasser, Grund) übergeht `outputNode` — dort wird er selbst weiß
                for (const m of [].concat(o.material)) if (m.isNodeMaterial && !stoffAlt.has(m)) (stoffAlt.set(m, [m.outputNode, m.fragmentNode]), m.fragmentNode ? (m.fragmentNode = weiss) : (m.outputNode = weiss), (m.needsUpdate = true)); // prettier-ignore
                if (![].concat(o.material).every((m) => m.isNodeMaterial)) (fremd.push([o, o.material]), (o.material = ersatz));
            });
            const alt = { bg: sc.background, bgN: sc.backgroundNode, fog: sc.fog, fogN: sc.fogNode, tm: R.toneMapping, sm: R.shadowMap && R.shadowMap.enabled }; // prettier-ignore
            [sc.background, sc.backgroundNode, sc.fog, sc.fogNode, R.toneMapping] = [new T.Color(0, 0, 0), null, null, null, T.NoToneMapping]; // prettier-ignore
            if (R.shadowMap) R.shadowMap.enabled = false;
            let hell = 0;
            try {
                // die weißen Stoffe bauen ihre Pipelines nebenläufig: ein Ding ohne fertige Pipeline fehlt im Bild still — erst alle bauen,
                // dann zeichnen, bis zwei Bilder gleich viel Weiß tragen
                await R.compileAsync(sc, kam);
                for (let i = 0, vorher = -1; i < 20 && (hell === 0 || hell !== vorher); i++) {
                    if (i) await naechstes();
                    R.render(sc, kam);
                    zieh(); // im selben Schritt wie render: der Puffer der Bühne hält nur bis zum Ende der Aufgabe
                    const px = g.getImageData(0, 0, W, Hh).data;
                    [vorher, hell] = [hell, 0];
                    for (let k = 0; k < px.length; k += 16) if (px[k] > 127) hell++;
                }
            } finally {
                [sc.background, sc.backgroundNode, sc.fog, sc.fogNode, R.toneMapping] = [alt.bg, alt.bgN, alt.fog, alt.fogN, alt.tm]; // prettier-ignore
                if (R.shadowMap) R.shadowMap.enabled = alt.sm;
                for (const o of verborgen) o.visible = true;
                for (const [m, [a, f]] of stoffAlt) ((m.outputNode = a), (m.fragmentNode = f), (m.needsUpdate = true));
                for (const [o, m] of fremd) o.material = m;
                ersatz.dispose();
            }
            if (!hell) throw new Error("die Maske trägt kein Werk im Bild (Auge " + kam.position.toArray().map((v) => v.toFixed(2)).join(" ") + ")");
            // der Streifen: derselbe Kanal wie ENTWURF_MASKE, das fov ist das der Seite (der Rahmen schnitt es senkrecht ungedehnt)
            const r4 = (x) => Math.round(x * 1e4) / 1e4,
                kb = new T.Box3().setFromObject(G),
                u = kam.getWorldDirection(new T.Vector3());
            let st = -1,
                schau = Number.isFinite(G.userData.schau) ? G.userData.schau : null;
            sc.traverse((o) => {
                if (o.isDirectionalLight && o.intensity > st) st = o.intensity;
                if (schau == null && o.userData && Number.isFinite(o.userData.schau)) schau = o.userData.schau;
            });
            const sn = sonneDerBuehne();
            const d = JSON.stringify({ v: 1, ort: kam.position.toArray().map(r4), blick: [r4(u.x), r4(u.y), r4(u.z)], fov: r4(fov), aspect: r4(W / Hh), box: kb.isEmpty() ? null : [kb.min.toArray().map(r4), kb.max.toArray().map(r4)], sonne: [r4(sn[0]), r4(sn[1]), r4(sn[2]), r4(Math.max(0, st))], schau, werk: true, weg: verborgen.length, rahmen: 0, breit: W, hoch: Hh }); // prettier-ignore
            const b = [...new TextEncoder().encode(d)],
                n = b.length,
                k = [65, 90, n >> 8, n & 255, ...b, b.reduce((a, x) => (a + x) & 255, 0)],
                je = Math.floor(W / 3);
            for (let i = 0; i < k.length; i++) ((g.fillStyle = `rgb(${k[i]},${k[i]},${k[i]})`), g.fillRect((i % je) * 3, Math.floor(i / je) * 3, 3, 3)); // prettier-ignore
            bilder = hell;
        }
        stand.foto = { art: FOTO, g: zust.g, sha: zust.hash, breit: W, hoch: Hh, weg, licht: +(+B.welt.belichtung).toFixed(4) };
        melde(`Foto ${FOTO} ${zust.g} · ${W} × ${Hh} · ${weg}${FOTO === "maske" ? ` · Werk ${stand.fotoStoffe} · weiß ${bilder} von ${(W * Hh) >> 2}` : ""}`, false); // prettier-ignore
    }
    let zeichnetZug = null,
        nochmal = false,
        paarStehtAuf = () => {},
        felderStehtAuf = () => {};
    stand.paarSteht = new Promise((ok) => (paarStehtAuf = ok));
    function zeichnen() {
        // vor der Seite kein Bild: die Sitzung (H.sitzung anwenden) ruft vor laden — ihr Riss schluckte sonst das erste Bild von laden
        if (!zust.K) return Promise.resolve();
        if (zeichnetZug) return ((nochmal = true), zeichnetZug);
        zeichnetZug = (async () => {
            try {
                do {
                    nochmal = false;
                    // die Matrix, die das Paar ausließ, rechnet das erste Bild ohne Paar (sie hielte sonst den Faden, während die Brücke wartet)
                    if (!stand.paarAn && !zust.M) (Object.assign(zust, matrixRechnen(zust.K, zust.p0, zust.g)), (stand.matrixMs = zust.M.ms), matrixZeigen()); // prettier-ignore
                    await (stand.paarAn ? paarZeichnen() : stand.felderAn ? felderZeichnen() : zeichnenEinmal());
                } while (nochmal);
            } catch (e) {
                stand.riss = "zeichnen riss — " + ((e && e.message) || e);
                stand.rissStapel = String((e && e.stack) || "").split("\n").slice(0, 4).join(" | ");
                melde(zust.g + ": " + ((e && e.message) || e), true);
                if (FOTO) stand.fotoRiss(new Error(zust.g + ": " + stand.riss)); // der Rahmen der Werkbank hört den Riss, nie die Frist
                // im Paar steht der Riss auf der Tafel, die der Abzug speichert
                if (stand.paarAn || stand.felderAn) {
                    const g2 = $("bild").getContext("2d");
                    [g2.fillStyle, g2.font] = ["#ff6b6b", "18px monospace"];
                    g2.fillText(zust.g + ": " + stand.riss, 8, $("bild").height - 12);
                }
            } finally {
                zeichnetZug = null;
                // das Paar steht: die Seite ist geladen und ihr Bild gezeichnet (der Abzug wartet darauf, nie auf die leere Bühne)
                if (stand.paarAn && zust.law && !nochmal) paarStehtAuf();
                if (stand.felderAn && zust.law && !nochmal) felderStehtAuf(); // gezeichnet oder gerissen: der Riss steht auf der Tafel
                if (FOTO && stand.foto && !nochmal) stand.fotoSteht(stand.foto);
            }
        })();
        return zeichnetZug;
    }
    // die Wahl „Auge an“: die Teile des stehenden Werks, dazu das ganze Werk (die Achse Nähe)
    function teileWahl(form) {
        const el = $("augeTeil"),
            da = (form.teile && form.teile.da) || [],
            soll = ["", ...da].join("|");
        if (el.dataset.teile !== soll) {
            el.dataset.teile = soll;
            el.replaceChildren(...["", ...da].map((n) => new Option(n || "dem ganzen Werk (Nähe)", n)));
        }
        el.value = stand.teilAuge && da.includes(stand.teilAuge.name) ? stand.teilAuge.name : "";
    }
    // DIE GRIFFE DER SEITE: ihre ANSICHTEN und die EINSTELLUNG springen das freie Auge dorthin (Metern des Werks, ihr fov), „Werk“
    // gibt das Auge dem Studio zurück; ihre TYPEN legen den benannten Satz Ursachen über p (pAus)
    function griffeWahl() {
        const ans = (zust.ansichten = ansichtenDerSeite()),
            typen = Object.keys((zust.K && zust.K.TYPEN) || {});
        for (const [id, namen, leer, wert] of [["griffAnsicht", Object.keys(ans), "Auge des Werks", stand.ansicht || ""], ["griffTyp", typen, "Typ der Regler", zust.typ || ""]]) { // prettier-ignore
            const el = $(id),
                soll = ["", ...namen].join("|");
            if (el.dataset.namen !== soll) ((el.dataset.namen = soll), el.replaceChildren(...["", ...namen].map((n) => new Option(n || leer, n)))); // prettier-ignore
            el.value = namen.includes(wert) ? wert : "";
        }
    }
    // ein Griff: Ansicht (Name) → das freie Auge in ihr · "" → das Auge des Werks; Typ (Name) → p trägt ihn · "" → die Regler
    const freiIn = (a) => ({ imWerk: { auge: a.auge, ziel: a.ziel }, fov: a.fov || null, ziel: a.ziel, r: 1, az: 0, el: 0 });
    function ansichtenDerSeite() {
        const E = zust.law && S.entwurfEinstellung(zust.law).e;
        return Object.assign(E && E.auge && E.ziel ? { Einstellung: E } : {}, (zust.K && zust.K.ANSICHTEN) || {});
    }
    function ansichtSetzen(n) {
        const a = n && (zust.ansichten = ansichtenDerSeite())[n];
        stand.ansicht = a ? n : "";
        stand.frei = a ? freiIn(a) : null;
        if (!a) buehne.kam && (buehne.kam.fov = 36);
    }
    stand.ansichtWahl = (n) => (ansichtSetzen(n), zeichnen());
    // DAS STUDIO ÖFFNET IN DER EINEN EINSTELLUNG (freier-entwurf: „das Studio öffnet in EINER Einstellung“): beim ersten Bild einer
    // Seite steht das freie Auge an ihrem Auge, Ziel und fov, Sonne und Stunde der Bühne an ihrer Sonne (uhrStellen · gierStellen, wie
    // im Paar) — der Regler der Tageszeit trägt die Stunde, die das Licht gab. Das Licht gilt, solange die Einstellung gewählt ist
    async function einstellungOeffnen(m) {
        const E = !FOTO && zust.law && S.entwurfEinstellung(zust.law).e;
        if (!E || !E.auge || !E.ziel) return m;
        if (stand.offenFuer !== zust.g) ((stand.offenFuer = zust.g), (stand.ansicht = "Einstellung"), (stand.frei = freiIn(E)));
        if (stand.ansicht !== "Einstellung" || !E.sonne || (stand.einLicht && stand.einLicht.g === zust.g)) return m;
        const { sn, uhrWahl } = await uhrStellen(E.sonne);
        await gierStellen(sn);
        stand.einLicht = { g: zust.g, uhr: buehne.B.uhrIst(), wahl: uhrWahl };
        zust.R.setzen({ achse_t: stand.einLicht.uhr }, true);
        return heimatAus(zust.werte);
    }
    stand.typWahl = (n) => ((zust.typ = n && zust.K && zust.K.TYPEN && zust.K.TYPEN[n] ? n : ""), (zust.hand = {}), zeichnen());
    // DIE ADRESSE IST DER STAND (WHATWG URL Standard URLSearchParams; HTML history.replaceState ersetzt den Eintrag, kein Schritt
    // zurück): typ · jede Ursache · ansicht stehen in `?…`, derselbe Bau öffnet sie wieder. Beim ersten Bild jeder neuen Regler-Sitzung
    // LIEST die Bühne: eine Achse, deren Ursachen alle genannt sind und an EINER Reglerstelle stehen, setzt ihren Regler; jede andere
    // genannte Ursache liegt als Hand über p (pAus). Danach SCHREIBT jedes Bild den Stand zurück: Ursachen der verstellten Achsen
    // (Wert, 7 Stellen), die Hand, typ, ansicht („werk“ = das Auge des Werks); eine gezogene Achse löst die Hand ihrer Ursachen.
    const ADRESSE_FREMD = ["ordner", "skala", "foto", "uhr", "reihe", "g", "paar", "felder", "reise", "mutante", "ort", "lauf", "typ", "ansicht"]; // prettier-ignore
    function ursacheDef(k) {
        if (ADRESSE_FREMD.includes(k)) return null;
        const P = (zust.K && zust.K.PARAMETER) || {};
        return (zust.W && zust.W.GROESSEN.find((x) => x.name === k)) || (Array.isArray(P) ? P.find((x) => x.name === k) : Object.prototype.hasOwnProperty.call(P, k) ? P[k] : null) || null; // prettier-ignore
    }
    const ursacheLesen = (d, s) => (Array.isArray(d.werte) ? d.werte.find((w) => String(w) === s) : s.trim() !== "" && Number.isFinite(+s) ? +s : undefined); // prettier-ignore
    const ursacheSchreiben = (v) => (typeof v === "number" ? String(+v.toPrecision(7)) : String(v));
    // NERV adresseHaelt: der geschriebene Wert einer Ursache liest sich als derselbe Wert wieder (rel ≤ 1e-6 — die Regler-Stelle trifft
    // mit 1e-6, WHATWG URLSearchParams trägt den Text verlustfrei) — sonst öffnet die Adresse einen anderen Zustand als den gezeigten;
    // der Selbsttest feuert an der Mutante „Wert mit 3 Stellen geschrieben“ und schweigt am Schreiber mit 7 Stellen
    function adresseHaelt(d, v, schreib = ursacheSchreiben) {
        const w = ursacheLesen(d, schreib(v));
        return typeof v === "number" ? (typeof w === "number" ? Math.abs(w - v) / Math.max(1e-12, Math.abs(v)) : 1) : w === v ? 0 : 1;
    }
    if (adresseHaelt({}, 6.69781234) > 1e-6 || adresseHaelt({}, 6.69781234, (v) => String(+v.toPrecision(3))) <= 1e-6) throw new Error("adresseHaelt: der Selbsttest des Nervs feuert nicht"); // prettier-ignore
    // die Ursachen einer Achse, die die Adresse trägt (die Welt-Uhr weltTag nie: sie folgt der Stunde, pAus; ein Name der Adresse
    // selbst nie — die Ursache g des Orts überschrieb die Seite g) — trägt sie keine, die Stelle
    const schreibbar = (b) => b.u.filter((x) => !(zust.W && x.name === "weltTag") && !ADRESSE_FREMD.includes(x.name));
    // die Reglerstelle (Schritt 0,01), an der die erste Ursache ihren Wert zeigt (auch log ab 0, wo uVon die Mitte gäbe)
    const fehlerAm = (x, u, v) => { const w = wertAm(x, u); return typeof v === "number" ? Math.abs(w - v) / Math.max(1e-12, Math.abs(v)) : w === v ? 0 : 1; }; // prettier-ignore
    function stelleVon(x, v) {
        let best = 0;
        for (let i = 1; i <= 100; i++) if (fehlerAm(x, i / 100, v) < fehlerAm(x, best, v)) best = i / 100;
        return best;
    }
    function adresseFolgen(m) {
        const q = new URLSearchParams(location.search);
        if (zust.adresseR !== zust.R) {
            ((zust.adresseR = zust.R), (zust.hand = {}));
            if (!q.get("g") || q.get("g") === zust.g) {
                const typ = q.get("typ"), an = q.get("ansicht"), gelesen = {}; // prettier-ignore
                if (typ != null) zust.typ = zust.K.TYPEN && zust.K.TYPEN[typ] ? typ : "";
                if (an != null) ansichtSetzen(an === "werk" ? "" : an);
                for (const [k, s] of q) {
                    const d = ursacheDef(k), v = d && ursacheLesen(d, s); // prettier-ignore
                    if (v !== undefined && d) gelesen[k] = v;
                }
                const regler = {}, hand = Object.assign({}, gelesen); // prettier-ignore
                for (const b of zust.bindung) {
                    const xs = schreibbar(b);
                    if (!xs.length) {
                        if (q.has(b.id) && Number.isFinite(+q.get(b.id))) regler[b.id] = Math.min(1, Math.max(0, +q.get(b.id)));
                        continue;
                    }
                    if (!xs.every((x) => x.name in gelesen)) continue;
                    const u = stelleVon(xs[0], gelesen[xs[0].name]);
                    if (xs.every((x) => fehlerAm(x, u, gelesen[x.name]) <= 1e-6)) ((regler[b.id] = u), xs.forEach((x) => delete hand[x.name])); // prettier-ignore
                }
                if (Object.keys(regler).length) zust.R.setzen(regler, true);
                zust.hand = hand;
                stand.adresseGelesen = { typ: zust.typ || null, ansicht: stand.ansicht || null, regler: Object.keys(regler).length, hand: Object.keys(hand) }; // prettier-ignore
                m = heimatAus(zust.werte);
            }
        } else if (zust.adresseWerte && zust.hand)
            for (const b of zust.bindung) if (zust.werte[b.id] !== zust.adresseWerte[b.id]) b.u.forEach((x) => delete zust.hand[x.name]); // prettier-ignore
        zust.adresseWerte = Object.assign({}, zust.werte);
        if (FOTO) return m;
        // schreiben: die Schlüssel der Seite (Ursachen, Achsen ohne Ursache, typ, ansicht) fallen, der Stand legt sie neu
        for (const k of [...q.keys()]) if (k === "typ" || k === "ansicht" || /^achse_/.test(k) || ursacheDef(k)) q.delete(k);
        q.set("g", zust.g);
        if (zust.typ) q.set("typ", zust.typ);
        q.set("ansicht", stand.ansicht || "werk");
        const hand = zust.hand || {};
        for (const b of zust.bindung) {
            const u = zust.werte[b.id];
            if (typeof u !== "number" || Math.abs(u - ruheStelle(b)) <= 1e-9) continue;
            const xs = schreibbar(b);
            if (!xs.length) q.set(b.id, String(u));
            for (const x of xs) if (!(x.name in hand)) q.set(x.name, ursacheSchreiben(wertAm(x, u)));
        }
        for (const [k, v] of Object.entries(hand)) q.set(k, ursacheSchreiben(v));
        const neu = "?" + q.toString();
        if (neu !== location.search) {
            let schlimm = null;
            for (const b of zust.bindung)
                for (const x of schreibbar(b)) {
                    const v = x.name in hand ? hand[x.name] : wertAm(x, zust.werte[b.id]), f = typeof zust.werte[b.id] === "number" ? adresseHaelt(x, v) : 0; // prettier-ignore
                    if (f > 1e-6 && (!schlimm || f > schlimm.f)) schlimm = { x: x.name, v, f };
                }
            stand.adresseNerv = schlimm ? `NERV adresseHaelt: ${zust.g}: ${schlimm.x} ${schlimm.v} liest sich mit Fehler ${schlimm.f.toExponential(2)} wieder (Soll ≤ 1e-6) — Täter worlds/huelle/skelett.js ursacheSchreiben/ursacheLesen` : null; // prettier-ignore
            if (schlimm) console.warn(stand.adresseNerv);
        }
        if (neu !== location.search) history.replaceState(history.state, "", neu + location.hash);
        stand.adresse = neu;
        return m;
    }
    async function zeichnenEinmal() {
        const { K } = zust;
        if (!K) return;
        await buehneAuf();
        const m = adresseFolgen(await einstellungOeffnen(heimatAus(zust.werte)));
        await H.heimat(m);
        const p = pAus(m);
        stand.pBild = p;
        const t0 = performance.now();
        if (K.derive) K.derive(p);
        const t1 = performance.now();
        // DIE TAFEL ist EINE Leinwand (der Abzug des Studios liest die größte): oben die gebaute Form auf der Bühne, rechts die
        // Matrix und die Lehren, unten die Reihe entlang der gewählten Achse über die Stufen der Matrix (MORRIS.stufen) aus
        // DEMSELBEN Auge der Hauptform — dieselben Pixel wie im Fenster
        const tafel = $("bild"),
            g = tafel.getContext("2d");
        g.fillStyle = "#101418";
        g.fillRect(0, 0, tafel.width, tafel.height);
        const kam = buehne.kam;
        kam.aspect = TAFEL.bild[0] / TAFEL.bild[1];
        let form = await formBauen(p, TAFEL.bild[0]);
        const k = { derive: t1 - t0, weg: form.weg, grund: form.grund, bauMs: form.ms, form: !!form.weg, tris: 0, aufrufe: 0, zeit: null };
        if (form.weg) {
            window.__g = form.g; // das Werk der Seite für den Abzug des Studios (userData.werk)
            const vor = kam.position.clone();
            zust.zeig = { form, st: await formZeigen(form, kam, g, 0, 0, TAFEL.bild[0], TAFEL.bild[1], p) }; // das stehende Werk für den Zug der Hand
            // DER BAU GILT FÜR SEIN AUGE: er entstand vor dem Schritt des Auges — ist es gegangen, baut dasselbe Werk neu, wo es jetzt steht
            // (der Boden auch: seine Maschen stehen fein um das Auge, A219)
            if ((form.teile || form.feld) && vor.distanceTo(kam.position) > 0.5) {
                form = await formBauen(p, TAFEL.bild[0]);
                window.__g = form.g;
                zust.zeig = { form, st: await formZeigen(form, kam, g, 0, 0, TAFEL.bild[0], TAFEL.bild[1], p) };
            }
            teileWahl(form);
            griffeWahl();
            Object.assign(k, zaehleForm(form.g), { zeit: await bildzeit(kam) });
        } else {
            g.fillStyle = "#ef9a9a";
            g.font = "14px monospace";
            g.fillText("keine gebaute Form: " + String(form.grund).slice(0, 80), 16, 32);
        }
        g.font = "12px monospace";
        g.fillStyle = "#ffffff";
        g.fillText(String(form.weg || "—").slice(0, 100), 8, TAFEL.bild[1] - 8);
        if (form.teile) {
            g.font = "14px monospace";
            g.fillStyle = form.teile.ohne.length ? "#ffe082" : "#a5d6a7";
            g.fillText(`Teile ${form.teile.da.join(" · ")}${form.teile.ohne.length ? " · nicht gebaut: " + form.teile.ohne.join(" · ") : ""} · Uhr ${stand.uhrSprung ? "+" + Math.round(stand.uhrSprung * 24) + " h" : "kalt"} · t ${Math.round(+p.t || 0)} s${stand.einLicht && stand.ansicht === "Einstellung" ? " · Licht der Einstellung, Uhr " + stand.einLicht.wahl : ""}`, 8, TAFEL.bild[1] - 28); // prettier-ignore
        }
        stand.form = { weg: form.weg, grund: form.grund, teile: form.teile, uhrSprung: stand.uhrSprung || 0, t: +p.t || 0, tris: k.tris, aufrufe: k.aufrufe, gpu: k.zeit, bauMs: Math.round(form.ms), px: [ZEICHNET(60).breite, ZEICHNET(60).hoehe], skala: SKALA }; // prettier-ignore
        const achse = $("reiheAchse").value;
        const bi = zust.bindung.find((x) => x.a.achse === achse);
        const [kw, kh] = TAFEL.kachel,
            y0 = TAFEL.bild[1] + 8;
        g.font = "13px monospace";
        g.fillStyle = "#cfd8dc";
        g.fillText(`REIHE entlang ${achse} — ` + (bi && bi.u.length ? bi.u.map((x) => x.name).join(" · ") : "trägt keine Ursache (fehlt)"), 6, y0 + 12); // prettier-ignore
        let reiheTris = [];
        for (const [i, u] of S.MORRIS.stufen.entries()) {
            const x = 6 + i * (kw + 6);
            if (bi && bi.u.length && form.weg && !stand.ohneReihe) {
                const f = await formBauen(pAus(m, { achse, u }), kh);
                if (f.weg) {
                    await formZeigen(f, kam, g, x, y0 + 20, kw, kh, null);
                    reiheTris.push(zaehleForm(f.g).tris);
                } else {
                    g.fillStyle = "#ef9a9a";
                    g.fillText(String(f.grund).slice(0, 28), x + 2, y0 + 40);
                    reiheTris.push(null);
                }
            } else {
                g.strokeStyle = "#455a64";
                g.strokeRect(x, y0 + 20, kw, kh);
            }
            g.fillStyle = "#cfd8dc";
            g.fillText(bi && bi.u.length ? bi.u.map((q) => zahlText(wertAm(q, u))).join(" · ") : achse + " " + u, x + 2, y0 + 36 + kh); // prettier-ignore
        }
        stand.reihe = { achse, tris: reiheTris };
        $("reiheStand").textContent = bi && bi.u.length ? `${bi.u.length} Ursache(n) · ${S.MORRIS.stufen.length} Stufen aus einem Auge` : "trägt keine Ursache — fehlt"; // prettier-ignore
        const L = lehrenZeigen(K, p);
        const sp = spiegelZeigen(gezogeneAchse(achse));
        kostenZeigen(k);
        tafelText(g, L, k, achse, sp);
    }
    // DIE NEUN FELDER (?felder=1, kritiker.md · scripts/lib/fahrt.cjs FELDER — dieselbe Definition): Raum kniend · ganz · Satellit ×
    // Zeit Augenblick · Jahre (+2 a, Leopold 1964) · Jahrhunderte (+300 a). Kniend ist das Auge der Seite (ANSICHTEN.kniend, sonst
    // die EINSTELLUNG); ganz und Satellit rechnet die Bühne für jede Seite gleich aus der Größe L des Werks (seine größte Länge ohne
    // den Grund): ganz 1,5 L im Bild schräg aus 35°, Satellit 3 L senkrecht von oben. Die Zeit ist ein SPRUNG der Welt-Uhr (weltTag,
    // derselbe wie „Sprung +1 h“): das Werk entsteht aus seinen Ursachen am Ort neu, über der Bühne
    const FELDER = { raum: ["kniend", "ganz", "satellit"], zeit: [["Augenblick", 0], ["Jahre", 2], ["Jahrhunderte", 300]], ganzL: 1.5, satellitL: 3, ganzGrad: 35, fov: 40 }; // prettier-ignore
    // (rein) das Auge eines Felds: a das Auge der Seite (kniend), kiste { min, max } des Werks in m → { auge, ziel, fov }; kniend
    // ohne Auge der Seite → null (das Feld nennt es, statt an einer fehlenden Kiste zu reißen: moos-b 0 von 9, platz51 18.12.)
    function feldAuge(a, raum, kiste) {
        if (raum === "kniend") return a && a.auge ? { auge: a.auge, ziel: a.ziel || [0, 0, 0], fov: a.fov || FELDER.fov } : null;
        const [lo, hi] = [kiste.min, kiste.max], m = [0, 1, 2].map((i) => (lo[i] + hi[i]) / 2); // prettier-ignore
        const L = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]), tan = Math.tan(((FELDER.fov / 2) * Math.PI) / 180); // prettier-ignore
        if (raum === "satellit") return { auge: [m[0], m[1] + (FELDER.satellitL * L) / 2 / tan, m[2] + 0.001 * L], ziel: m, fov: FELDER.fov }; // prettier-ignore
        const d = (FELDER.ganzL * L) / 2 / tan, h = (FELDER.ganzGrad * Math.PI) / 180; // prettier-ignore
        return { auge: [m[0] + d * Math.cos(h) * Math.SQRT1_2, m[1] + d * Math.sin(h), m[2] + d * Math.cos(h) * Math.SQRT1_2], ziel: m, fov: FELDER.fov }; // prettier-ignore
    }
    // (rein) DAS AUGE AUS DEN URSACHEN (A246, Koordinator 18.12.: „kniend nur unscharfes Grün, kein Kissen“): die EINSTELLUNG
    // rahmt das Polster ihres p (Hornzahnmoos); am Ort wächst das Werk aus den Ursachen DES ORTS und der Uhr, seine Gründer stehen
    // anderswo — trägt der Kern `einstellung(p)` (die Eröffnung als Funktion der Ursachen: welches Polster, von wo), sieht das Feld
    // dorthin, sonst auf die EINSTELLUNG. Moos am Ort −1313 −617: H 3,2 cm, R 0,60 m statt 6,5 cm, 0,79 m — das feste Auge sah Grund
    const v3 = (a) => Array.isArray(a) && a.length === 3 && a.every((x) => Number.isFinite(+x));
    function augeDerUrsachen(K, p, e) {
        const a = K && typeof K.einstellung === "function" ? K.einstellung(p) : null;
        return a && v3(a.auge) && v3(a.ziel) && a.fov > 0 ? { auge: a.auge, ziel: a.ziel, fov: a.fov } : e;
    }
    if (augeDerUrsachen({ einstellung: () => ({ auge: [1, 0, 0], ziel: [0, 0, 0], fov: 15 }) }, {}, null).auge[0] !== 1 || augeDerUrsachen({}, {}, "e") !== "e") throw new Error("skelett.js: Selbsttest augeDerUrsachen"); // prettier-ignore
    // Selbsttest: ein Würfel von 1 m — Satellit steht 1,5 / tan 20° = 4,12 m über der Mitte, ganz 2,06 m von ihr unter 35°
    {
        const k = { min: [-0.5, 0, -0.5], max: [0.5, 1, 0.5] }, s = feldAuge(null, "satellit", k), q = feldAuge(null, "ganz", k); // prettier-ignore
        if (Math.abs(s.auge[1] - 0.5 - 4.121) > 0.01 || Math.abs(Math.hypot(q.auge[0], q.auge[1] - 0.5, q.auge[2]) - 2.06) > 0.01) throw new Error("skelett.js: Selbsttest der Felder (feldAuge)"); // prettier-ignore
        if (feldAuge(null, "kniend") !== null || feldAuge({ auge: [1, 2, 3] }, "kniend").fov !== FELDER.fov) throw new Error("skelett.js: Selbsttest der Felder (feldAuge kniend)"); // prettier-ignore
    }
    // die Kiste des Werks ohne seinen Grund (die Schicht „grund“ und alles darunter, der Ort der Felder, reicht über den Rand des Bilds)
    const unterGrund = (o) => { for (let a = o; a; a = a.parent) if (a.name === "grund") return true; return false; }; // prettier-ignore
    function werkKiste(T, g) {
        const k = new T.Box3();
        g.updateMatrixWorld(true);
        g.traverse((o) => o.isMesh && !unterGrund(o) && k.expandByObject(o, true));
        return k.isEmpty() ? null : { min: k.min.toArray(), max: k.max.toArray() };
    }
    // DIE LEERE SEITE STEHT AM ORT (A246, Koordinator 18.12.: „der Findling liegt auf einer glatten grünen Ebene ohne Ort — genau die
    // Leere, in die jeder Entwerfer bisher eigenen Boden, eigenen Wald, eigenes Wasser baute“): unter dem Werk der neun Felder
    // zeichnet die Bühne, was die BÜCHER der Welt dort schon tragen — den Boden des Wirts am Ort (`linieBoden` → `wirtBoden`), den
    // Bewuchs des Klimas (`waldDesBuchs`, phyto-wald) und das Wasser des Spiegels (gelaende-core landSpiegel je Ecke); ?reise=B,L,
    // ohne sie der benannte Ort der leeren Seite. Das Werk steht auf der Landung der Reise, ihr Grund ist seine Null
    const ORT_DER_LEEREN_SEITE = Object.freeze({ reise: "48,84", halb: 48, m: 1 });
    async function ortDerFelder(wirt) {
        const q = new URLSearchParams(location.search),
            [br, la] = (q.get("reise") || ORT_DER_LEEREN_SEITE.reise).split(",").map(Number),
            R = reiseLage(br, la),
            GK = globalThis.__gelaendeCore,
            { halb, m } = ORT_DER_LEEREN_SEITE,
            n = Math.round((2 * halb) / m) + 1,
            [lx, lz] = [R.landung.x, R.landung.z],
            y0 = GK.hoehe(R.L, lx, lz, true),
            h = new Float32Array(n * n),
            t0 = performance.now();
        let nass = 0;
        for (let j = 0; j < n; j++)
            for (let i = 0; i < n; i++) {
                const [x, z] = [lx - halb + i * m, lz - halb + j * m],
                    y = (h[i + j * n] = GK.hoehe(R.L, x, z, true));
                if (GK.landSpiegel(R.L, x, z, y) > y) nass++;
            }
        const gr = { x0: -halb, z0: -halb, m, nx: n, nz: n, h },
            G = new buehne.T.Group();
        G.name = "grund";
        G.position.y = -y0;
        const boden = linieBoden(gr, wirt, { L: R.L, x: lx, y: 0, z: lz });
        G.add(boden);
        const wald = await waldDesBuchs(wirt, { grund: gr, bahn: { n: 0, x: [], z: [], breite: [], spiegel: [] }, mitte: [lx, lz] }, R.L, q.get("mutante") || "", null); // prettier-ignore
        G.add(wald.G);
        if (nass) melde(`${zust.g}: der Ort ${R.schl} trägt ${nass} nasse Ecken — die Haut des stehenden Wassers zeichnet die Bühne nicht (worlds/huelle/skelett.js ortDerFelder)`, true); // prettier-ignore
        return { G, reise: R.schl, ecken: boden.geometry.attributes.position.count, nass, baeume: wald.baeume, wald: wald.wuchs ? +(+wald.wuchs.wald || 0).toFixed(2) : null, y0: +y0.toFixed(2), ms: Math.round(performance.now() - t0) }; // prettier-ignore
    }
    // die Teile des Werks, die werfen (über dem Ort, nach dem Wurf-Recht der Bühne)
    const werfer = (g) => { let w = 0; g.traverse((o) => o.isMesh && o.castShadow && !unterGrund(o) && w++); return w; }; // prettier-ignore
    // NERV feld-am-ort: ein Feld mit Werk steht am Ort, wenn der Boden der Bücher unter ihm Ecken trägt, sein Werk wirft und das
    // Fenster des Schattens über seiner Sicht liegt (samen-core schattenFensterHaelt) — rein, O(1), auf Werten, die das Feld ohnehin
    // zählt; Mutante `?mutante=werk-schwebt` (0 Werfer) reißt ihn
    function feldAmOrtHaelt(f) {
        if (!f || !f.weg) return null;
        if (!(f.ecken > 0)) return `feldAmOrtHaelt: ${f.raum} · ${f.zeit} steht ohne Boden der Bücher (0 Ecken) — Täter worlds/huelle/skelett.js ortDerFelder`; // prettier-ignore
        if (!(f.werfer > 0)) return `feldAmOrtHaelt: ${f.raum} · ${f.zeit}: das Werk wirft keinen Schatten, es schwebt (0 Werfer) — Täter worlds/huelle/skelett.js werkBinden`; // prettier-ignore
        return f.fenster || null;
    }
    if (!feldAmOrtHaelt({ weg: "w", ecken: 9, werfer: 0 }) || !feldAmOrtHaelt({ weg: "w", ecken: 0, werfer: 3 }) || feldAmOrtHaelt({ weg: "w", ecken: 9, werfer: 3 }) || feldAmOrtHaelt({ weg: null })) // prettier-ignore
        throw new Error("skelett.js: Selbsttest des Nervs feldAmOrtHaelt");
    // (rein) EIN FELD TRÄGT EIN BILD, wenn seine Pixel nicht eine Fläche sind (Luma-Streuung ≥ 4 von 255) — der Zähler der neun Felder
    function feldTraegtBild(px) {
        let s = 0, q = 0, n = 0; // prettier-ignore
        for (let i = 0; i < px.length; i += 16) {
            const y = 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2];
            (s += y), (q += y * y), n++;
        }
        return n > 0 && Math.sqrt(Math.max(0, q / n - (s / n) ** 2)) >= 4;
    }
    if (feldTraegtBild(new Uint8ClampedArray(64).fill(90)) || !feldTraegtBild(Uint8ClampedArray.from({ length: 64 }, (_, i) => (i % 32 < 16 ? 20 : 200)))) // prettier-ignore
        throw new Error("skelett.js: Selbsttest der Felder (feldTraegtBild)");
    // DAS WERK IM RAHMEN (Koordinator 18.12.: „kniende Felder mit Polster 0 → 3 von 3“): der Anteil von neun Strahlen des Auges
    // (±0,6 des Rahmens), deren ERSTER Treffer das Werk der Seite ist, nicht Grund und Wald des Orts (`userData.grund` unter g)
    function werkImRahmen(T, kam, g) {
        const rc = new T.Raycaster();
        let n = 0;
        for (const px of [-0.6, 0, 0.6])
            for (const py of [-0.6, 0, 0.6]) {
                rc.setFromCamera(new T.Vector2(px, py), kam);
                let o = (rc.intersectObject(g, true)[0] || {}).object;
                const werk = !!o;
                while (o && o !== g && !o.userData.grund) o = o.parent;
                if (werk && o === g) n++;
            }
        return +(n / 9).toFixed(2);
    }
    async function felderZeichnen() {
        const { K } = zust;
        if (!K) return;
        const m = heimatAus(zust.werte);
        await H.heimat(m);
        await buehneAuf();
        const tafel = $("bild"),
            g = tafel.getContext("2d"),
            kam = buehne.kam,
            T = buehne.T;
        const [fw, fh, rand] = [Math.floor((tafel.width - 8) / 3) - 4, Math.floor((tafel.height - 40) / 3) - 4, 4];
        g.fillStyle = "#101418";
        g.fillRect(0, 0, tafel.width, tafel.height);
        kam.aspect = fw / fh;
        const sprung0 = stand.uhrSprung || 0,
            je = [],
            mutante = new URLSearchParams(location.search).get("mutante") || "",
            ort = ((stand.felderSchritt = "ort"), await ortDerFelder(await buehne.B.engine()));
        const auge = (a) => {
            const vor = kam.position.clone();
            [kam.fov, kam.near] = [a.fov, 0.05];
            kam.position.set(a.auge[0], a.auge[1], a.auge[2]);
            kam.lookAt(a.ziel[0], a.ziel[1], a.ziel[2]);
            kam.updateProjectionMatrix();
            return vor.distanceTo(kam.position);
        };
        try {
            for (const [r, raum] of FELDER.raum.entries())
                for (const [z, [zeit, jahre]] of FELDER.zeit.entries()) {
                    const x = rand + z * (fw + 4), y = rand + r * (fh + 4), t0 = performance.now(); // prettier-ignore
                    stand.uhrSprung = sprung0 + jahre * 365.25;
                    stand.felderSchritt = raum + "/" + zeit; // das Feld, an dem die Reihe steht (die Aufnahme nennt es, wenn sie hält)
                    const p = pAus(m);
                    if (K.derive) K.derive(p);
                    // kniend steht im Auge der Seite: ANSICHTEN.kniend, sonst ihre Einstellung aus den Ursachen DIESES Orts und dieser
                    // Uhr (`einstellung(p)`), sonst der Vertrag EINSTELLUNG (samen-core entwurfEinstellung, derselbe Leser wie das Paar)
                    const aK = raum === "kniend" && feldAuge((K.ANSICHTEN && K.ANSICHTEN.kniend) || augeDerUrsachen(K, p, S.entwurfEinstellung(zust.law).e), raum); // prettier-ignore
                    if (aK) auge(aK);
                    let form = raum === "kniend" && !aK ? { weg: null, grund: "der Seite fehlt ihr Auge (ANSICHTEN.kniend · EINSTELLUNG)" } : await formBauen(p, fw); // prettier-ignore
                    // ganz und Satellit: das Auge folgt der Kiste des gebauten Werks; DER BAU GILT FÜR SEIN AUGE — ging es, baut er neu
                    const kiste = raum !== "kniend" && form.weg && werkKiste(T, form.g);
                    if (kiste && auge(feldAuge(null, raum, kiste)) > 0.05) form = await formBauen(p, fw);
                    let bild = false,
                        wirft = 0,
                        fenster = null;
                    if (form.weg) {
                        window.__g = form.g;
                        // der Ort zieht von Feld zu Feld mit (formZeigen wirft die alte Form weg, nie den Ort)
                        ort.G.removeFromParent();
                        ort.G.userData.grund = true; // Boden und Bäume des Orts sind nicht das Werk der Seite: sie fallen aus seinem Umriss
                        form.g.add(ort.G);
                        form.g.userData.grund = true; // die Platte der Bühne liegt unter dem Ort (huelle.js B.stelle)
                        const ziel = new T.Vector3(0, 0, -1).applyQuaternion(kam.quaternion).add(kam.position);
                        form.sicht = { auge: kam.position.toArray(), ziel: ziel.toArray() };
                        await formZeigen(form, kam, g, x, y, fw, fh, null);
                        bild = feldTraegtBild(g.getImageData(x, y, fw, fh).data);
                        wirft = mutante === "werk-schwebt" ? 0 : werfer(form.g);
                        const sc = buehne.B.sonne.shadow.camera;
                        fenster = S.schattenFensterHaelt(sc.left, sc.right, buehne.B.sonne.shadow.mapSize.x, form.schatten);
                    } else {
                        g.fillStyle = "#ef9a9a";
                        g.font = "13px monospace";
                        g.fillText(String(form.grund).slice(0, 48), x + 6, y + 40);
                    }
                    const f = { raum, zeit, bild, t: Math.round(+p.t || 0), weg: form.weg || null, ecken: ort.ecken, werfer: wirft, fenster, werkImRahmen: form.weg ? werkImRahmen(T, kam, form.g) : 0 }; // prettier-ignore
                    f.ms = Math.round(performance.now() - t0);
                    if (raum === "kniend") Object.assign(f, { gusse: stand.belag && stand.belag.gusse, auge: { pos: kam.position.toArray(), dir: kam.getWorldDirection(new T.Vector3()).toArray(), fov: kam.fov } }); // prettier-ignore
                    f.bruch = feldAmOrtHaelt(f);
                    f.amOrt = bild && !f.bruch;
                    if (f.bruch) melde(zust.g + ": " + f.bruch, true);
                    je.push(f);
                    g.font = "14px monospace";
                    g.fillStyle = "rgba(0,0,0,0.55)";
                    g.fillRect(x, y, 360, 20);
                    g.fillStyle = f.amOrt ? "#a5d6a7" : "#ef9a9a";
                    g.fillText(`${raum} · ${zeit}${jahre ? " +" + jahre + " a" : ""} · ${bild ? "Bild" : "kein Bild"} · ${f.amOrt ? "am Ort, wirft" : "schwebt"}`, x + 6, y + 15); // prettier-ignore
                }
        } finally {
            stand.uhrSprung = sprung0;
        }
        const n = je.filter((f) => f.bild).length,
            amOrt = je.filter((f) => f.amOrt).length;
        stand.felder = { n, von: 9, amOrt, je, licht: stand.licht, ort: Object.assign({}, ort, { G: undefined }) };
        g.font = "13px monospace";
        g.fillStyle = n === 9 && amOrt === 9 ? "#a5d6a7" : "#ffe082";
        g.fillText(`${zust.g} · Felder mit Bild ${n} von 9 · am echten Ort mit Buch-Grund und Schatten ${amOrt} von 9 · kniend mit Werk im Rahmen ${je.filter((f) => f.raum === "kniend" && f.werkImRahmen >= 0.33).length} von 3 (${je.filter((f) => f.raum === "kniend").map((f) => Math.round(100 * f.werkImRahmen) + " %").join(" · ")}) · Licht-Stellen im Text der Seite ${stand.licht ? stand.licht.einheiten : "?"} (Zähler des Studios: die Bühne${stand.licht && stand.licht.eigen ? " + " + stand.licht.namen.join(" · ") : ""}) · Uhr +0 · +2 a · +300 a`, 8, tafel.height - 21); // prettier-ignore
        g.fillText(`der Ort ${ort.reise}${new URLSearchParams(location.search).get("reise") ? "" : " (der Ort der leeren Seite)"}: Boden des Wirts ${ort.ecken} Ecken · Bewuchs ${ort.baeume} Bäume (Wald des Klimas ${ort.wald}) · Wasser ${ort.nass} nasse Ecken · ${ort.ms} ms`, 8, tafel.height - 5); // prettier-ignore
    }
    // DER GRIFF „AUFNAHME“ (freier-entwurf: bild.jpg · film/ · felder.jpg aus dem Studio): das stehende Auge des Hauptbilds in voller
    // Güte — bild.jpg in Scheiben (aufnahmePlan, Nerv aufnahmeScheibeHaelt), der Film in echter Geschwindigkeit (die Bühne zeichnet
    // je Takt, MediaRecorder) mit zwölf Augenblicken, der Flug vom Ganzen (feldAuge „ganz“) ans Auge ohne Schnitt, die neun Felder
    const zuJpg = (c) => new Promise((ok) => c.toBlob(ok, "image/jpeg", AUFNAHME.jpg));
    const leinwand = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });
    const takt = () => new Promise((ok) => requestAnimationFrame(ok));
    // ein Schlag ohne den Takt des Schirms: im Reiter hinter der Werkbank gibt requestAnimationFrame nur 1 Bild/s (der Film stand bei 1,1)
    const schlag = () => new Promise((ok) => { const m = new MessageChannel(); m.port1.onmessage = () => ok(); m.port2.postMessage(0); }); // prettier-ignore
    // wie formZeigen: liegt das Licht noch nicht, wartet das Bild auf das Werk und den nächsten Takt; gezählt wird nur das Bild selbst
    async function bildGewiss(kam, wort) {
        const B = buehne.B;
        for (let i = 0; ; i++) {
            const t0 = performance.now();
            if (B.bild(kam)) return performance.now() - t0;
            if (i >= 40) throw new Error(`die Bühne zeichnet ${wort} nicht (${B.haelt || "das Licht liegt nicht"})`);
            (await B.werkSteht(kam), await takt());
        }
    }
    // das Auge der Aufnahme: bild.jpg ist die EINSTELLUNG der Seite (freier-entwurf) — ihr Auge und Ziel in Metern des Werks, in die
    // Bühne gelegt wie freiStellen (über dem Grund gehoben); eine eigene Kamera, das Auge der Hand bleibt, wo es steht
    function aufnahmeAuge() {
        const { T } = buehne,
            K = buehne.kam.clone(),
            form = zust.zeig.form,
            E = !FOTO && zust.law && S.entwurfEinstellung(zust.law).e;
        if (!E || !v3(E.auge) || !v3(E.ziel)) return { K, wo: "das Auge der Hand" };
        form.g.updateWorldMatrix(true, false);
        const w = (v) => form.g.localToWorld(new T.Vector3(...v)).toArray(),
            a = freiAuge(freiAus(w(E.auge), w(E.ziel)), bodenDer(form, null));
        [K.near, K.far, K.fov] = [a.near, Math.max(60000, 100 * a.r), E.fov > 0 ? E.fov : K.fov];
        K.position.set(...a.auge);
        K.lookAt(...a.ziel);
        (K.updateProjectionMatrix(), K.updateMatrixWorld(true));
        return { K, wo: "die Einstellung" };
    }
    async function aufnahmeBild(kam) {
        const { R } = buehne,
            [w, h] = [R.domElement.width, R.domElement.height],
            P = aufnahmePlan(w, h, AUFNAHME.mal, AUFNAHME.durch),
            c = leinwand(P.breit, P.hoch),
            g = c.getContext("2d"),
            dev = R.backend && R.backend.device,
            ms = [];
        const asp = kam.aspect;
        kam.aspect = w / h;
        try {
            for (const s of P.scheiben) {
                kam.setViewOffset(P.breit, P.hoch, s.x + s.jx, s.y + s.jy, s.w, s.h);
                const zeichnen = await bildGewiss(kam, `Scheibe ${ms.length + 1}`),
                    t0 = performance.now();
                g.globalAlpha = 1 / (s.k + 1); // das gleitende Mittel der Durchgänge: alt · k/(k+1) + neu · 1/(k+1)
                g.drawImage(R.domElement, s.x, s.y, s.w, s.h);
                if (dev) await dev.queue.onSubmittedWorkDone();
                const d = zeichnen + performance.now() - t0;
                ms.push(d);
                if (!aufnahmeScheibeHaelt(d)) console.warn(`NERV scheibe-unter-dem-treiber: Scheibe ${ms.length} von ${P.scheiben.length} hielt die Grafikkarte ${Math.round(d)} ms (Schwelle ${AUFNAHME.scheibeMs} ms; Windows TdrDelay 2 s) · Täter skelett.js aufnahmeBild`); // prettier-ignore
                await H.abgeben(); // zwischen zwei Scheiben gehört die Karte der Welt daneben
            }
        } finally {
            kam.clearViewOffset();
            kam.aspect = asp;
            kam.updateProjectionMatrix();
        }
        const z = { breit: P.breit, hoch: P.hoch, scheiben: ms.length, durch: AUFNAHME.durch, maxMs: Math.round(Math.max(...ms)), mittelMs: Math.round(ms.reduce((a, b) => a + b, 0) / ms.length) }; // prettier-ignore
        return { c, z };
    }
    async function aufnahmeFilm(kam) {
        const { B, R, T } = buehne,
            [w, h] = [R.domElement.width, R.domElement.height],
            c = leinwand(w, h),
            g = c.getContext("2d"),
            [bw, bh, kopf] = [480, Math.round((480 * h) / w), 22],
            bogen = leinwand(4 * bw, 3 * (bh + kopf)),
            gb = bogen.getContext("2d"),
            dauer = AUFNAHME.filmS * 1000;
        gb.fillStyle = "#101418";
        gb.fillRect(0, 0, bogen.width, bogen.height);
        const art = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"].find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m)); // prettier-ignore
        // die Spur nimmt jedes Bild auf Zuruf (captureStream(0) + requestFrame): der Film hängt nicht am Takt des Schirms
        const spur = art ? c.captureStream(0).getVideoTracks()[0] : null,
            dev = R.backend && R.backend.device,
            rec = spur ? new MediaRecorder(new MediaStream([spur]), { mimeType: art, videoBitsPerSecond: 12e6 }) : null,
            teile = [],
            halt = rec && new Promise((ok) => (rec.onstop = ok));
        if (rec) ((rec.ondataavailable = (e) => e.data.size && teile.push(e.data)), rec.start(1000));
        const augenblick = (cv, ctx, i, wort) => {
            const [x, y] = [(i % 4) * bw, Math.floor(i / 4) * (bh + kopf)];
            ctx.drawImage(cv, x, y, bw, bh);
            [ctx.fillStyle, ctx.font] = ["#e0e0e0", "15px monospace"];
            ctx.fillText(wort, x + 6, y + bh + 16);
        };
        const t0 = performance.now();
        let bilder = 0,
            i = 0,
            maxMs = 0,
            uhrMs = 0;
        // der Zeitraffer an der Wand-Uhr: Bild n steht zur Zeit n / fps und trägt die Stunde u0 + Spanne · t / Dauer; die Aufnahme ist
        // ein Werkzeug und nimmt jede Stunde ganz in ihrem Zug (`B.uhr` ohne `laufend` → `lichtJetzt`), sonst wartete jedes Bild auf
        // den Takt des verdeckten Reiters (≈ 1 s); dazwischen gibt die Schleife den Faden ab (schlag) — danach steht die Stunde wieder
        const u0 = B.uhrIst(),
            uhrzeit = (u) => { const m = Math.round(u * 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; }; // prettier-ignore
        try {
            for (let n = 0, t = 0; t <= dauer; n++) {
                while (performance.now() - t0 < (n * 1000) / AUFNAHME.filmFps) await schlag();
                t = performance.now() - t0;
                const u = (u0 + (AUFNAHME.filmStunden / 24) * Math.min(1, t / dauer)) % 1,
                    au = performance.now();
                await B.uhr(u);
                const a = performance.now();
                uhrMs = Math.max(uhrMs, a - au);
                if (B.bild(kam)) (g.drawImage(R.domElement, 0, 0, w, h), spur && spur.requestFrame && spur.requestFrame(), bilder++); // prettier-ignore
                if (dev) await dev.queue.onSubmittedWorkDone();
                maxMs = Math.max(maxMs, performance.now() - a);
                if (i < AUFNAHME.filmBilder && t >= (i * dauer) / (AUFNAHME.filmBilder - 1) - 1e-6) (augenblick(c, gb, i, `t ${(t / 1000).toFixed(1)} s · ${uhrzeit(u)}`), i++); // prettier-ignore
            }
        } finally {
            await B.uhr(u0);
        }
        if (rec) (rec.stop(), await halt);
        // die Bewegung im Film: mittlere Abweichung des ersten vom letzten Augenblick (0–255 je Kanal) — 0 hieße ein Standbild
        const d0 = gb.getImageData(0, 0, bw, bh).data,
            d1 = gb.getImageData(3 * bw, 2 * (bh + kopf), bw, bh).data;
        let bewegung = 0;
        for (let k = 0; k < d0.length; k += 4) bewegung += Math.abs(d0[k] - d1[k]) + Math.abs(d0[k + 1] - d1[k + 1]) + Math.abs(d0[k + 2] - d1[k + 2]); // prettier-ignore
        bewegung = Math.round((100 * bewegung) / ((3 * d0.length) / 4)) / 100;
        // der Flug: zwölf Augenblicke EINES Wegs vom Ganzen (das Auge der Felder „satellit“ über der Kiste des Werks) ins Kleinste
        // (das Auge der Aufnahme) — der Abstand fällt geometrisch (ein Zoom, kein Sturz), Richtung und Brennweite gleiten weich
        const flug = leinwand(bogen.width, bogen.height),
            gf = flug.getContext("2d"),
            kiste = werkKiste(T, zust.zeig.form.g);
        gf.fillStyle = "#101418";
        gf.fillRect(0, 0, flug.width, flug.height);
        if (kiste) {
            const F = kam.clone(),
                mitte = new T.Vector3(...kiste.min).add(new T.Vector3(...kiste.max)).multiplyScalar(0.5),
                zielEnd = kam.getWorldDirection(new T.Vector3()).multiplyScalar(kam.position.distanceTo(mitte)).add(kam.position),
                G = feldAuge(null, "satellit", kiste),
                [vonA, vonZ] = [new T.Vector3(...G.auge), new T.Vector3(...G.ziel)],
                [rA, rE] = [vonA.distanceTo(vonZ), Math.max(1e-3, kam.position.distanceTo(zielEnd))],
                [dA, dE] = [vonA.clone().sub(vonZ).normalize(), kam.position.clone().sub(zielEnd).normalize()],
                grund = bodenDer(zust.zeig.form, null);
            for (let k = 0; k < AUFNAHME.filmBilder; k++) {
                const s = k / (AUFNAHME.filmBilder - 1),
                    e = s * s * (3 - 2 * s), // weich an beiden Enden, ohne Schnitt
                    ziel = new T.Vector3().lerpVectors(vonZ, zielEnd, e),
                    r = rA * Math.pow(rE / rA, s);
                F.position.copy(new T.Vector3().lerpVectors(dA, dE, e).normalize().multiplyScalar(r).add(ziel));
                F.fov = G.fov + (kam.fov - G.fov) * e;
                const b = grund(F.position.x, F.position.z, F.position.y + r); // die nahe Ebene der Welt aus der Höhe über dem Grund (kameraNah)
                [F.near, F.far] = [S.kameraNah(Number.isFinite(b) ? F.position.y - b : NaN), Math.max(60000, 100 * r)];
                F.lookAt(ziel);
                (F.updateProjectionMatrix(), F.updateMatrixWorld(true), (buehne.auge = F));
                await bildGewiss(F, `Flug ${k + 1}`);
                g.drawImage(R.domElement, 0, 0, w, h);
                augenblick(c, gf, k, `Flug ${k + 1}/${AUFNAHME.filmBilder} · ${r < 10 ? r.toFixed(2) : Math.round(r)} m`);
                await H.abgeben();
            }
        }
        const film = rec && teile.length ? new Blob(teile, { type: art }) : null;
        return { film, bogen, flug, z: { s: AUFNAHME.filmS, bilder, fps: Math.round((10 * bilder) / AUFNAHME.filmS) / 10, art: art || "kein MediaRecorder", bytes: film ? film.size : 0, maxMs: Math.round(maxMs), uhrMs: Math.round(uhrMs), stunden: AUFNAHME.filmStunden, bewegung, flug: !!kiste } }; // prettier-ignore
    }
    // die ganze Aufnahme in EINEM Zug der Bühne (kein Regler zeichnet dazwischen); laden → jede Datei an ihren Platz im ORDNER
    stand.aufnahme = async (laden = false) => {
        while (zeichnetZug) await zeichnetZug;
        if (stand.paarAn || !zust.zeig || !zust.zeig.form.weg) throw new Error("die Aufnahme nimmt das stehende Hauptbild (nicht im Paar, mit gebautem Werk)");
        let fertig;
        stand.nimmtAuf = new Promise((ok) => (fertig = ok));
        zeichnetZug = (async () => {
            const { K: kam, wo } = aufnahmeAuge(),
                t0 = performance.now(),
                dateien = {};
            buehne.auge = kam; // Pixelmaß und Futter des Werks gehören dem Auge der Aufnahme (zeichnen gibt es danach der Hand zurück)
            await buehne.B.werkSteht(kam);
            const B1 = await aufnahmeBild(kam);
            B1.z.auge = wo;
            dateien["bild.jpg"] = await zuJpg(B1.c);
            const F = await aufnahmeFilm(kam);
            if (F.film) dateien["film.webm"] = F.film;
            [dateien["film.jpg"], dateien["flug.jpg"]] = [await zuJpg(F.bogen), await zuJpg(F.flug)];
            stand.felderAn = true;
            try {
                await felderZeichnen();
                dateien["felder.jpg"] = await zuJpg($("bild"));
            } finally {
                stand.felderAn = false;
            }
            stand.aufnahmeDateien = dateien;
            stand.aufnahmeStand = { bild: B1.z, film: F.z, felder: stand.felder && { n: stand.felder.n, amOrt: stand.felder.amOrt }, ms: Math.round(performance.now() - t0), bytes: Object.fromEntries(Object.entries(dateien).map(([n, b]) => [n, b.size])) }; // prettier-ignore
            // DIE ABLAGE (RFC 9110 §9.3.4 PUT, 201 Created): jede Datei geht über den Dienst des Entwerfers (entwurf-buehne.cjs) an ihren
            // Platz im ORDNER des Entwurfs — bild.jpg · film/ · reihe/felder.jpg; eine Absage ist rot, kein Download daneben
            if (laden) {
                const abgelegt = [];
                for (const [n, b] of Object.entries(dateien)) {
                    const weg = AUFNAHME.ablage[n], r = await fetch(new URL(zust.g + "/" + weg, ORDNER), { method: "PUT", body: b }); // prettier-ignore
                    if (r.status !== 201) throw new Error(`${weg} nicht abgelegt — ${r.status} ${(await r.text()).slice(0, 160)} (der Dienst des Entwerfers entwurf-buehne.cjs legt ab; ein Studio ohne ihn nimmt nicht auf)`); // prettier-ignore
                    abgelegt.push(weg);
                }
                stand.aufnahmeStand.abgelegt = abgelegt;
            }
            const A = stand.aufnahmeStand;
            melde(`AUFNAHME ${zust.g} am Auge ${A.bild.auge}: bild.jpg ${A.bild.breit} × ${A.bild.hoch} aus ${A.bild.scheiben} Scheiben (${A.bild.durch} Durchgänge), längste ${A.bild.maxMs} ms (Soll ≤ ${AUFNAHME.scheibeMs}) · Film ${A.film.s} s ${A.film.fps} Bilder/s ${Math.round(A.film.bytes / 1024)} kB, Bewegung ${A.film.bewegung} · Felder ${A.felder ? A.felder.n : "?"} von 9 · ${Math.round(A.ms / 1000)} s`, A.bild.maxMs > AUFNAHME.scheibeMs); // prettier-ignore
        })();
        try {
            await zeichnetZug;
        } finally {
            ((zeichnetZug = null), (stand.nimmtAuf = null), fertig());
            await zeichnen(); // das Hauptbild steht wieder am Auge der Hand (Aufnahme und Felder zogen Auge und Tafel)
        }
        return stand.aufnahmeStand;
    };
    // rechts neben dem Bild: der Kopf der Matrix, die Achsen mit ihren Ursachen, die Lehren, die Kosten — Text der Tafel
    function tafelText(g, L, k, achse, sp) {
        const x = TAFEL.bild[0] + 12;
        let y = 16;
        const zeile = (t, farbe) => {
            g.fillStyle = farbe || "#cfd8dc";
            g.fillText(String(t).slice(0, 78), x, y);
            y += 15;
        };
        g.font = "12px monospace";
        zeile(`${zust.g} · sha ${zust.hash} · ${stand.achsenRegler} Achsen als Regler`, "#ffffff");
        zeile(`Kern: ${stand.kernQuelle || "?"}${zust.W ? ` · Welt-Block: ${stand.weltAchsen} Achsen gebunden · ${stand.ueberschrieben} überschrieben` : " · ohne Welt-Block"}`, zust.W ? "#ffe082" : "#90a4ae"); // prettier-ignore
        zeile($("matrixKopf").textContent);
        y += 4;
        for (const bi of zust.bindung) zeile(`${bi.a.achse === achse ? "▶" : " "} ${bi.a.achse.padEnd(8)} ${bi.u.length ? bi.u.map((u) => u.name).join(" · ") : "— fehlt"}`, bi.u.length ? "#a5d6a7" : "#ef9a9a"); // prettier-ignore
        y += 4;
        zeile(`LEHREN ${L.filter((l) => l.ok).length} von ${L.length} wahr`, "#ffffff");
        for (const l of L) zeile(`${l.ok ? "wahr  " : "falsch"} ${l.name || l.lehre || ""} · ist ${typeof l.ist === "number" ? zahlText(l.ist) : l.ist}`, l.ok ? "#a5d6a7" : "#ef9a9a"); // prettier-ignore
        y += 4;
        zeile("SPIEGEL " + sp.kopf, "#ffffff");
        for (const z of sp.sp.teile) zeile(`${z.stand === "gemessen" ? "×" + (z.verhaeltnis ? zahlText(z.verhaeltnis.med) : "—") : z.stand} ${z.gesetz} · ${z.buch}`, z.verhaeltnis && Math.abs(z.verhaeltnis.med - 1) <= 0.05 ? "#a5d6a7" : "#ef9a9a"); // prettier-ignore
        for (const o of sp.sp.offen) zeile(`offen ${o.gesetz} · ${o.was}`, "#90a4ae");
        y += 4;
        const kt = "KOSTEN " + kostenText(k);
        for (let i = 0; i < kt.length; i += 78) zeile(kt.slice(i, i + 78), k.form && k.zeit.form <= BILD_MS ? "#ffffff" : "#ef9a9a");
        zeile(`Matrix ${zust.M ? zust.M.ms + " ms" : "nach dem Paar"} · Seitenwechsel ${stand.wechselMs == null ? "—" : stand.wechselMs + " ms"} · ${stand.fps} fps · Gerüst ${stand.geruest}`, "#ffffff"); // prettier-ignore
    }

    // ── laden: die Seite → das Gesetz → die Matrix → die Regler (ein neuer sha baut alles neu, ohne Neu-Laden der Seite) ──
    async function laden(g, warum) {
        const t0 = performance.now(),
            vor = (k) => (stand.vorUhr[k] = Math.round(performance.now()));
        try {
            const s = await seiteLesen(g);
            vor("seite");
            if (s.hash === zust.hash && g === zust.g) return;
            const { K, law, kern, W, kernQuelle, ueberschrieben } = await gesetzLaden(s.block);
            vor("gesetz");
            // die Orte des Bogens (bindung.json) trägt nur eine Linie: ihr Ruf läuft neben der Matrix, ein Gegenstand ruft nie (der Riss
            // einer Linie steht laut in ortDerSeite, die denselben Ruf liest)
            const fr = new URLSearchParams(location.search);
            if (S.entwurfVorkommen(W || null).some((v) => v.art === "linie") && !fr.get("reise") && !fr.get("saat")) bogenOrte(g).catch(() => {}); // prettier-ignore
            stand.licht = lichtDerSeite(s.html);
            if (stand.licht.eigen) melde(`LICHT ${g}: die Seite bringt ${stand.licht.namen.join(" · ")} — Licht, Sonne, Belichtung und Tonkurve trägt die Bühne des Wirts (huelle.js buehne) · Täter die Seite`, true); // prettier-ignore
            const Wg = W && Array.isArray(W.GROESSEN) && typeof W.bindung === "function" ? W : null;
            const p0 = Object.assign(S.parameterP(K.PARAMETER, K), Wg ? Wg.bindung(weltW0(Wg)) : {});
            // DIE MATRIX NUR OHNE PAAR (A246, Bühne kalt 7,2 s vor dem Paar): die Tafel des Paars zeigt die Matrix nicht — im Paar rechnet
            // Morris erst das erste Bild ohne Paar (zeichnen; Kosten an Schirm); die Achsen der Welt (W) brauchen sie nicht, ohne W ihre Ursachen U
            const nachPaar = stand.paarAn && !!Wg;
            const { U, M } = nachPaar ? { U: [], M: null } : matrixRechnen(K, p0, g);
            vor("matrix");
            Object.assign(zust, { g, hash: s.hash, block: s.block, K, law, kern, W: Wg, Wb: W || null, ueber: ueberschrieben, gezogen: null, werteVor: null, p0, U, M, bindung: bindungen(K, U, Wg) }); // prettier-ignore
            Object.assign(stand, { kernQuelle, ueberschrieben: ueberschrieben.length, weltAchsen: Wg ? zust.bindung.filter((b) => b.u.length).length : null }); // prettier-ignore
            zust.ext = K.feld ? ausdehnung(K, p0) : 6000;
            Object.assign(stand, { g, hash: s.hash, matrixMs: M ? M.ms : null });
            $("name").textContent = g;
            $("sha").textContent = "sha " + s.hash;
            reglerBauen();
            if (M) matrixZeigen();
            vor("regler");
            uhrVorher(); // Bühne, Wetter und Uhr des Paars stellen sich, während ortDerSeite auf die Lagerstätte des Fadens wartet
            if (vorkommen("linie")) (await ortDerSeite(), vor("ort"));
            await zeichnen();
            const ms = Math.round(performance.now() - t0);
            if (warum) stand.wechselMs = ms;
            stand.ladenMs = ms;
            const g2 = $("bild").getContext("2d");
            if (stand.paarAn) return;
            g2.font = "12px monospace";
            g2.fillStyle = "#ffffff";
            g2.fillText(`${warum || "geladen"}: Seite → Gesetz → Matrix → Regler → Bild ${ms} ms (ohne Neu-Laden; der Puls sieht einen neuen sha binnen 2 s)`, TAFEL.bild[0] + 12, TAFEL.bild[1] - 8); // prettier-ignore
            melde(`${warum || "geladen"}: Kern-Block ${s.hash} · Matrix ${M.ms} ms · bis zum Bild ${ms} ms${M.fehler.length ? " · " + M.fehler.join(" · ") : ""}`, M.fehler.length > 0); // prettier-ignore
        } catch (e) {
            stand.riss = "laden riss — " + ((e && e.message) || e);
            melde(g + ": " + ((e && e.message) || e), true);
        }
    }
    function reglerBauen() {
        const { bindung } = zust;
        const zeilen = bindung.map((b) => ({
            id: b.id,
            lab: b.a.achse,
            min: 0,
            max: 1,
            step: 0.01,
            def: ruheStelle(b),
            grp: "DIE ACHSEN DER WELT",
            law: istAuge(b) ? "der Abstand des Auges: 0 kniend am Fuß · 0,5 das ganze Werk · 1 am Horizont" : b.u.length ? `${b.a.dwc} → ${b.u.map((x) => x.name).join(", ")}${b.welt ? (b.traegt ? " · trägt" : " · offen") : ""}` : b.gilt === false ? `${b.a.dwc} — gilt nicht: ${b.grund || "ohne Grund"}` : `${b.a.dwc} — trägt keine Ursache dieses Entwurfs, fehlt`, // prettier-ignore
            fest: !b.u.length && !istAuge(b),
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
        return b && istAuge(b) ? "×" + zahlText(naeheMal(v)) : b && b.u.length ? zahlText(wertAm(b.u[0], v)) : "fehlt";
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

    // der Griff des Werktischs (`studio huelle.skelett reihe --nach "window.__skelett.zeige('<g>', '<Achse>')"`): die Seite, die Reihe
    // entlang der Achse, zurück das gebaute Werk (userData.werk) — dieselben Züge wie Feld und Wahl der Seite
    // DIE TAFEL DER ENTWÜRFE: je Entwurf die Spalte „Form im Skelett“ (Weg der gebauten Form oder ihr Grund, Dreiecke, GPU-ms der Form)
    // die Tafel „Form im Skelett“ über viele Entwürfe: sie hält ihr Gedächtnis je Seite (Schlüssel = Name), ein Ruf baut bis `frist` ms
    // und kehrt mit dem Rest zurück — der nächste Ruf setzt fort; ein Entwurf, der länger als 30 s baut, steht „riss“ mit Grund
    stand.tafel = async (liste, frist = 90000) => {
        const z = (stand.tafel25 = stand.tafel25 || JSON.parse(localStorage.getItem("skelett-tafel-3") || "{}"));
        const t0 = performance.now();
        stand.ohneReihe = true;
        for (const g of liste) {
            if (z[g]) continue;
            if (performance.now() - t0 > frist) break;
            stand.form = null;
            // vor dem Bau steht der Riss im Gedächtnis: reißt die Seite selbst (Speicher, Gerät verloren), liest der nächste Ruf ihn als Grund
            localStorage.setItem("skelett-tafel-3", JSON.stringify({ ...z, [g]: { form: false, grund: "die Seite riss beim Bau (Speicher oder Gerät)" } }));
            try {
                await Promise.race([stand.zeige(g), new Promise((_, nein) => setTimeout(() => nein(new Error("baut länger als 30 s")), 30000))]);
                const f = stand.form || {};
                z[g] = { form: !!f.weg, weg: f.weg || null, grund: f.grund || stand.riss || (stand.form ? null : "kein Bild entstand"), tris: f.tris || 0, aufrufe: f.aufrufe || 0, gpu: f.gpu || null }; // prettier-ignore
            } catch (e) {
                z[g] = { form: false, grund: "riss — " + ((e && e.message) || e) };
            }
            localStorage.setItem("skelett-tafel-3", JSON.stringify(z));
        }
        stand.ohneReihe = false;
        // die Tafel liegt sichtbar über der Bühne (die Abnahme liest sie im Bild): je Entwurf Form ja/nein, Weg oder Grund, Dreiecke, GPU ms
        const el = $("tafelForm") || document.body.appendChild(Object.assign(document.createElement("pre"), { id: "tafelForm" }));
        el.style.cssText = "position:fixed;left:8px;top:8px;z-index:9;margin:0;padding:6px 8px;background:#000c;color:#eee;font:12px/1.35 monospace;max-height:96vh;overflow:hidden"; // prettier-ignore
        const gpuT = (x) => (x && x.gpu ? String(x.gpu.mit).replace(".", ",") + " ms" : "—");
        el.textContent = "FORM IM SKELETT · " + liste.filter((g) => z[g] && z[g].form).length + " von " + liste.length + "\n" + liste.map((g) => { const x = z[g]; return (g + " ".repeat(22)).slice(0, 22) + (!x ? "offen" : x.form ? "JA   " + String(x.tris).padStart(9) + " tris " + String(x.aufrufe).padStart(4) + " dc  " + gpuT(x).padStart(9) + "  " + (x.weg || "").slice(0, 48) : "nein " + (x.grund || "").slice(0, 90)); }).join("\n"); // prettier-ignore
        return { gemessen: liste.filter((g) => z[g]).length, offen: liste.filter((g) => !z[g]), mitForm: liste.filter((g) => z[g] && z[g].form).length, z };
    };
    stand.zeige = async (g, achse) => {
        window.__g = null;
        stand.riss = null;
        $("wahl").value = g;
        await laden(g, "Werktisch");
        if (zeichnetZug) await zeichnetZug;
        // derselbe sha lädt nicht neu — das Bild aber entsteht in jedem Ruf neu (der Abzug und die Tafel lesen das Werk DIESES Rufs)
        if (achse && $("reiheAchse").value !== achse) $("reiheAchse").value = achse;
        if (zust.g === g && !window.__g && !stand.riss) await zeichnen();
        if (zeichnetZug) await zeichnetZug;
        return window.__g || { kind: "entwurf", preset: g, seed: 0 };
    };
    function start() {
        if (!S || !H || !S.morrisGang || !H.regler) return melde("der Samen-Kern oder die Hülle fehlt", true);
        stand.vorUhr = { start: Math.round(performance.now()) }; // die Uhr vor dem Paar (ms seit dem Laden der Seite): start · seite · gesetz · matrix · regler
        const g = (frage.get("g") || "").trim(); // ohne ?g= die leere Seite: der Takt der Hülle allein (Soll ≥ 60 fps)
        $("wahl").value = g;
        $("wahl").addEventListener("change", () => laden($("wahl").value.trim(), "Entwurf gewechselt"));
        $("reiheAchse").addEventListener("change", () => zeichnen());
        // DIE KNÖPFE DES EREIGNISSES: Tausch (der Kern-Block der Seite neu aus ihrem sha, ohne Neu-Laden) · Sprung (die Welt-Uhr
        // springt eine Stunde) · kalt (zurück auf die Uhr der Achse) — `stand.tausch()` / `stand.sprung(h)` für die Werkbank
        stand.tausch = () => ((zust.hash = null), laden(zust.g || $("wahl").value.trim(), "Tausch"));
        stand.teil = (name, stelle = 0.35, abstand = 30) => ((stand.teilAuge = name ? { name, stelle, abstand } : null), zeichnen());
        $("augeTeil").addEventListener("change", (ev) => stand.teil(ev.target.value));
        // DIE GRIFFE DER SEITE (griffeWahl füllt sie): Ansicht · Typ, neben der Wahl des Teils
        for (const [id, f] of [["griffTyp", (v) => stand.typWahl(v)], ["griffAnsicht", (v) => stand.ansichtWahl(v)]]) { const s = document.createElement("select"); s.id = id; s.addEventListener("change", (ev) => f(ev.target.value)); $("augeTeil").after(s); } // prettier-ignore
        // DAS FREIE AUGE an der Hand (freiZiehen): nur im Hauptbild, nie im Paar und nie in den Feldern
        const tafel = $("bild"),
            hand = () => !stand.paarAn && !stand.felderAn && !stand.nimmtAuf && zust.zeig;
        let zug = null;
        tafel.addEventListener("pointerdown", (ev) => {
            if (!hand()) return;
            if (!stand.frei) stand.frei = freiVomAuge();
            zug = { x: ev.clientX, y: ev.clientY, schwenk: ev.shiftKey || ev.button === 2 };
            tafel.setPointerCapture(ev.pointerId);
        });
        tafel.addEventListener("pointermove", (ev) => {
            if (!zug || !stand.frei) return;
            const f = stand.frei,
                [dx, dy] = [ev.clientX - zug.x, ev.clientY - zug.y];
            [zug.x, zug.y] = [ev.clientX, ev.clientY];
            if (zug.schwenk) {
                const s = f.r * 0.0015, rechts = [Math.cos(f.az), 0, -Math.sin(f.az)]; // prettier-ignore
                f.ziel = [f.ziel[0] - rechts[0] * dx * s, f.ziel[1] + dy * s, f.ziel[2] - rechts[2] * dx * s];
            } else [f.az, f.el] = [f.az - dx * 0.008, f.el + dy * 0.008];
            freiZiehen();
        });
        for (const t of ["pointerup", "pointercancel"]) tafel.addEventListener(t, () => (zug = null));
        tafel.addEventListener("contextmenu", (ev) => hand() && ev.preventDefault());
        tafel.addEventListener("wheel", (ev) => { if (!hand()) return; ev.preventDefault(); if (!stand.frei) stand.frei = freiVomAuge(); stand.frei.r *= Math.exp(ev.deltaY * 0.0015); freiZiehen(); }, { passive: false }); // prettier-ignore
        tafel.addEventListener("dblclick", (ev) => {
            if (!hand()) return;
            const T = buehne.T, r = tafel.getBoundingClientRect(), strahl = new T.Raycaster(); // prettier-ignore
            const [bx, by] = [((ev.clientX - r.left) * tafel.width) / r.width, ((ev.clientY - r.top) * tafel.height) / r.height]; // Pixel der Tafel, das Bild liegt bei 0,0 in TAFEL.bild
            strahl.setFromCamera(new T.Vector2((bx / TAFEL.bild[0]) * 2 - 1, 1 - (by / TAFEL.bild[1]) * 2), buehne.kam);
            const t = strahl.intersectObject(zust.zeig.form.g, true)[0];
            if (!t) return;
            stand.frei = freiAus(buehne.kam.position.toArray(), t.point.toArray());
            freiZiehen();
        });
        // DER SCHNITT: das Werk längs x offen, das Auge steht davor (`augeStellen`)
        stand.schneide = (an = !stand.schnitt) => ((stand.schnitt = an ? 1 : 0), zeichnen());
        stand.sprung = (h) => ((stand.uhrSprung = h ? (stand.uhrSprung || 0) + h / 24 : 0), zeichnen());
        stand.paarAn = frage.get("paar") === "1" || !!FOTO;
        stand.felderAn = frage.get("felder") === "1"; // die neun Felder (felderZeichnen) statt Bild, Reihe und Tafel
        stand.felderSteht = new Promise((ok) => (felderStehtAuf = ok)); // der Abzug wartet auf die gezeichneten Felder, nie auf die leere Bühne
        // das Foto meldet sich dem Rahmen der Werkbank: `__azBuehne` steht, wenn die Tafel das Bild trägt, und reißt mit dem Grund
        if (FOTO) (window.__azBuehne = new Promise((ok, nein) => ((stand.fotoSteht = ok), (stand.fotoRiss = nein)))).catch(() => {});
        stand.zeigePaar = (an = !stand.paarAn) => ((stand.paarAn = !!an), zeichnen());
        for (const [wort, f] of [["Paar", () => stand.zeigePaar()], ["Schnitt", () => stand.schneide()], ["Tausch", () => stand.tausch()], ["Sprung +1 h", () => stand.sprung(1)], ["Uhr kalt", () => stand.sprung(0)], ["Aufnahme", () => stand.aufnahme(true).catch((e) => melde("AUFNAHME " + zust.g + ": " + e.message, true))]]) { const b = document.createElement("button"); b.textContent = wort; b.onclick = f; $("sha").after(b); } // prettier-ignore
        H.bruecke({ welt: "huelle-skelett", label: "Skelett-Studio" + (g ? " · " + g : ""), werkOrt: $("bild"), panorama: async () => (await buehneAuf(), stand.paarAn && (await stand.paarSteht), stand.felderAn && (await stand.felderSteht), (stand.paarAn || stand.felderAn) && zeichnetZug && (await zeichnetZug), { THREE: buehne.T, kamera: stand.paarAn ? stand.paarKam || null : buehne.kam, renderer: buehne.R, scene: buehne.szene, tafel: stand.paarAn ? stand.fotoTafel || $("bild") : stand.felderAn ? $("bild") : null }) }); // prettier-ignore
        // im Paar ist die Tafel das Bild (panorama reicht sie als `tafel`, der Abzug speichert sie, nie die Bühne): breiter als die
        // Bühne, links Entwurf, rechts Einbau
        if (stand.paarAn) [$("bild").width, $("bild").height] = [BUEHNE_PX[0], BUEHNE_PX[1] + 120];
        // der Zustand der Sitzung nennt den Entwurf (vom ersten Bild an den gewollten) und seinen Kern-Block: die Werkbank liest daraus, was die Seite zeigt
        zust.sitz = H.sitzung({ werte: zust.werte, anwenden: () => zeichnen(), zustand: () => ({ entwurf: zust.g || $("wahl").value.trim(), kern: zust.hash || "" }) }); // prettier-ignore
        zust.sitz.leiste($("sitzung"), { seed: false });
        puls();
        // die Lagerstätte der Reise rechnet ab hier neben dem Faden (lagerVorher), die Seite lädt derweil
        if (frage.get("reise")) lagerVorher(...frage.get("reise").split(",").map(Number));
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
        // die Bildrate der leeren Seite am Takt des Fensters (Soll ≥ 60 fps), mit der Fläche, an der sie gilt
        const y = 56 + 18 * ACHSEN.length + 18;
        const takt = setInterval(() => {
            if (zust.g) return clearInterval(takt);
            const d = window.devicePixelRatio || 1;
            stand.leer = { fps: stand.fps, px: [Math.round(innerWidth * d), Math.round(innerHeight * d)] };
            g.fillStyle = "#101418";
            g.fillRect(0, y - 14, $("bild").width, 20);
            g.fillStyle = stand.fps >= 60 ? "#a5d6a7" : "#ef9a9a";
            g.fillText(`leere Seite ${stand.fps} fps (Soll ≥ 60) bei ${stand.leer.px.join(" × ")} Pixeln`, 16, y);
        }, 1000);
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
    else start();
})();
