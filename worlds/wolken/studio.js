// AnazhRealm — worlds/wolken/studio.js: DIE WOLKEN-BÜHNE AUF DER WELT-ENGINE (himmel-buch-1, planet.wetter.wolken).
//
// `index.html?studio=wolken` — die Welt läuft wie immer, die Bühne legt ein schmales Panel über sie (die Norm des Gelände-
// Studios: halbtransparent, einklappbar). Sie erzeugt nichts selbst:
//   · die REGLER sind die Eingänge des EINEN Gesetzes (`__wolkenCore.WOLKEN_REGLER`: Feuchte, Temperatur, Erwärmung, Gradient
//     γθ, Hebung der Front, Absinken, Schicht-Decke, Breite, Stunde), das Panel baut jede Zeile aus ihnen; ihre Namen und Gruppen
//     sind Bedienung (studio-vertrag §9) und fallen laut, wenn sie einen Regler nicht kennen;
//   · der TAG und die Wolke zur Stunde rechnet `buehnenTag` (dasselbe `wolkeAm`, das der Himmel der Welt liest): Gattung,
//     Stockwerk, Basis, Gipfel, Deckung, Taupunkt-Abstand, Grenzschicht — und ihr Lauf über 24 Stunden im Bild;
//   · der Regler „Stunde" stellt die Uhr der Welt (`_uhrSetzen`) — der Himmel darüber zeigt die Wolke der WELT an ihrem Ort
//     (`_wolkenAmOrt`, die Zeile „Himmel der Welt"), nie eine zweite Kuppel.
(function () {
    "use strict";
    let such;
    try {
        such = new URLSearchParams(location.search);
    } catch (_e) {
        return;
    }
    // DER VERTRAG DES TAUSCHS (fluss 23, stamm/studio-bruecke.js `_seitenTeilTausch`): fährt die Seite die Bühne nicht, ist der neue
    // Text getragen und nichts fällt; ist die Seite die Bühne selbst, lädt sie laut neu — Panel und Uhr entstehen mit ihr
    if (such.get("studio") !== "wolken") return;
    if (window.__seitenTausch) {
        window.__seitenTausch.nein = "die Seite ist die Wolken-Bühne selbst (?studio=wolken) — Panel und Uhr laden mit ihr";
        return;
    }
    const SKRIPT = document.currentScript && document.currentScript.src;
    const V = (() => {
        try {
            return new URL(SKRIPT).searchParams.get("v") || "";
        } catch (_e) {
            return "";
        }
    })();
    // DIE BEDIENUNG (kein Gesetz): die Namen der Regler und ihre Gruppen
    const BEDIENUNG = Object.freeze({
        namen: {
            feuchte: "Feuchte",
            tMin: "Morgen-Temperatur",
            amp: "Erwärmung des Tags",
            gradient: "Gradient (Stabilität)",
            front: "Hebung (Front)",
            block: "Absinken (Hoch)",
            schicht: "Schicht-Decke",
            breite: "Breite",
            stunde: "Stunde",
        },
        gruppen: { luft: "FEUCHTE", stabil: "STABILITÄT", hebung: "HEBUNG", ort: "ORT UND UHR" },
    });

    const CSS = `
#wolken-buehne{--panel:rgba(9,14,20,.72);--ink:#cdd8e2;--mut:#7f8f9c;--hair:rgba(90,140,170,.18);--steel:#4f8fa6;
  --hell:#6fd0e8;--mono:ui-monospace,"SF Mono","JetBrains Mono",Menlo,Consolas,monospace;
  --sans:system-ui,-apple-system,"Segoe UI",sans-serif;position:fixed;top:14px;right:14px;width:296px;max-height:calc(100vh - 28px);
  overflow-y:auto;z-index:2147483100;background:var(--panel);border:1px solid var(--hair);border-radius:12px;padding:10px 11px 11px;
  backdrop-filter:blur(9px);-webkit-backdrop-filter:blur(9px);font-family:var(--sans);color:var(--ink);font-size:11px;
  box-shadow:0 10px 30px rgba(0,0,0,.28);scrollbar-width:thin;scrollbar-color:rgba(80,130,160,.3) transparent}
#wolken-buehne *{box-sizing:border-box}
#wolken-buehne .kopf{display:flex;align-items:baseline;justify-content:space-between;gap:8px}
#wolken-buehne .eb{font-family:var(--mono);font-size:9.5px;letter-spacing:.3em;color:var(--steel)}
#wolken-buehne .zu-knopf{background:none;border:1px solid var(--hair);color:var(--mut);border-radius:6px;width:22px;height:20px;cursor:pointer;font-size:12px;line-height:1}
#wolken-buehne.zu{width:auto;padding:8px 10px}
#wolken-buehne.zu .leib{display:none}
#wolken-buehne .tag{margin:9px 0 6px;border-radius:8px;overflow:hidden;border:1px solid var(--hair);background:#0b1218}
#wolken-buehne .tag canvas{display:block;width:100%;height:auto}
#wolken-buehne .leiste{display:grid;grid-template-columns:1fr 1fr;gap:4px;margin:6px 0 2px}
#wolken-buehne .zahl{border:1px solid var(--hair);border-radius:7px;padding:4px 6px;background:rgba(10,16,22,.35)}
#wolken-buehne .zahl .n{font-size:9px;color:var(--mut);letter-spacing:.04em}
#wolken-buehne .zahl .w{font-family:var(--mono);font-size:11px;margin-top:1px}
#wolken-buehne .zahl.breit{grid-column:1/3}
#wolken-buehne .sec{font-family:var(--mono);font-size:9px;letter-spacing:.24em;color:var(--steel);margin:10px 2px 3px}
#wolken-buehne{--h-akzent:var(--hell);--h-tinte:var(--ink);--h-matt:var(--mut);--h-haar:var(--hair);--h-feld:var(--panel);--h-mono:var(--mono)}
#wolken-buehne .h-gruppe{color:var(--steel);opacity:1;margin:10px 2px 3px}
#wolken-buehne .hinweis{font-size:9.5px;color:var(--mut);margin-top:6px;line-height:1.45}
body.wolken-buehne-an #fadenkreuz,body.wolken-buehne-an #stats-hud,body.wolken-buehne-an #hotbar,
body.wolken-buehne-an #dialogue-box,body.wolken-buehne-an #console,body.wolken-buehne-an #topbar,
body.wolken-buehne-an #statusbar,body.wolken-buehne-an #fps{display:none!important}
`;

    const st = { realm: null, C: null, W: {}, regler: null, sitz: null, erg: null };
    const $ = (s) => document.querySelector("#wolken-buehne " + s);
    const kz = (x, n = 0) => (Number.isFinite(x) ? x.toFixed(n).replace(".", ",") : "—");

    function bruch(r, e) {
        const grund = String((e && e.message) || e);
        console.error(`[Wolken-Bühne] öffnet nicht: ${grund}`);
        if (r && typeof r.log === "function") r.log(`Wolken-Bühne öffnet nicht — ${grund}`, "ERROR");
    }
    // die Bedienung gegen den Kern: jeder Regler trägt einen Namen und eine Gruppe — sonst wirft sie mit dem Grund
    function bedienungPruefen(C) {
        for (const R of C.WOLKEN_REGLER) {
            if (typeof BEDIENUNG.namen[R.id] !== "string")
                throw new Error(`die Bedienung (worlds/wolken/studio.js) nennt den Regler „${R.id}" nicht`);
            if (!BEDIENUNG.gruppen[R.gruppe])
                throw new Error(`die Bedienung (worlds/wolken/studio.js) kennt die Gruppe „${R.gruppe}" nicht`);
        }
    }
    // eine Zeile des Kerns in der Form der Hülle
    function hZeile(R) {
        return {
            id: R.id,
            lab: BEDIENUNG.namen[R.id] + (R.einheit ? ` (${R.einheit})` : ""),
            min: R.min,
            max: R.max,
            step: R.step,
            def: R.def,
            law: R.law,
            grp: BEDIENUNG.gruppen[R.gruppe],
        };
    }

    // ── DAS RECHNEN: der Tag aus dem Gesetz, die Uhr der Welt aus der Stunde ──
    function rechne() {
        st.erg = st.C.buehnenTag(st.W);
        const r = st.realm;
        if (typeof r._uhrSetzen === "function") r._uhrSetzen((st.erg.werte.stunde % 24) / 24, "regler");
        zeichne();
        zahlen();
    }
    function zahlen() {
        const j = st.erg.jetzt;
        const setze = (k, t) => {
            const el = $(`[data-zahl="${k}"] .w`);
            if (el) el.textContent = t;
        };
        setze("gattung", `${j.name} (${j.gattung}) · ${j.stockwerk}`);
        setze("basis", `${kz(j.basisM)} m`);
        setze("gipfel", `${kz(j.topM)} m`);
        setze("deckung", `${kz(100 * j.deckung)} % (Haufen ${kz(100 * j.cu)} %)`);
        setze("abstand", `${kz(j.abstandK, 1)} K → LCL ${kz(j.lclM)} m`);
        setze("misch", `${kz(j.mischM)} m`);
        setze("haufen", st.erg.gipfel === null ? "kein Haufen am Tag" : `${kz(st.erg.gipfel, 2)} h`);
        weltZeile();
    }
    // der Himmel der Welt an ihrem Ort (die Kuppel liest ihn) — die Bühne zeigt, was der Himmel darüber trägt
    function weltZeile() {
        const r = st.realm;
        const el = $('[data-zahl="welt"] .w');
        if (!el) return;
        const blick = r.state.playerMesh || r.state.camera;
        if (!blick || typeof r._wolkenAmOrt !== "function") {
            el.textContent = "—";
            return;
        }
        const w = r._wolkenAmOrt(blick.position.x, blick.position.z);
        el.textContent = `${w.name} · Deckung ${kz(100 * w.deckung)} % · ${kz(w.stunde, 1)} h`;
    }
    // DER TAG IM BILD: Haufen (Fläche), Deckung (Linie), Basis und Gipfel (km, rechte Achse), die Stunde (Strich), die Gattung
    // je zwei Stunden (Kürzel oben)
    function zeichne() {
        const cv = $(".tag canvas");
        if (!cv || !st.erg) return;
        const g = cv.getContext("2d");
        const B = cv.width,
            H = cv.height,
            o = 18,
            u = H - 14;
        g.clearRect(0, 0, B, H);
        const x = (h) => (h / 24) * B;
        const yA = (a) => u - a * (u - o); // Anteil 0 … 1
        const kmMax = 10;
        const yK = (m) => u - Math.min(1, m / 1000 / kmMax) * (u - o);
        g.strokeStyle = "rgba(90,140,170,.18)";
        g.lineWidth = 1;
        for (let h = 0; h <= 24; h += 3) {
            g.beginPath();
            g.moveTo(x(h), o);
            g.lineTo(x(h), u);
            g.stroke();
        }
        const T = st.erg.tag;
        g.fillStyle = "rgba(232,238,244,.55)";
        g.beginPath();
        g.moveTo(x(0), u);
        for (const p of T) g.lineTo(x(p.stunde), yA(p.cu));
        g.lineTo(x(24), u);
        g.closePath();
        g.fill();
        const linie = (farbe, y) => {
            g.strokeStyle = farbe;
            g.lineWidth = 1.5;
            g.beginPath();
            T.forEach((p, i) => (i ? g.lineTo(x(p.stunde), y(p)) : g.moveTo(x(p.stunde), y(p))));
            g.stroke();
        };
        linie("#6fd0e8", (p) => yA(p.deckung));
        linie("rgba(240,190,110,.85)", (p) => yK(p.basisM));
        linie("rgba(240,130,90,.85)", (p) => yK(p.topM));
        g.fillStyle = "#7f8f9c";
        g.font = "9px ui-monospace,Menlo,monospace";
        g.textAlign = "center";
        for (let h = 1; h < 24; h += 2) {
            const p = T.reduce((a, q) => (Math.abs(q.stunde - h) < Math.abs(a.stunde - h) ? q : a));
            g.fillText(p.gattung, x(h), 11);
        }
        for (let h = 0; h <= 24; h += 6) g.fillText(String(h), Math.min(B - 6, Math.max(6, x(h))), H - 3);
        const s = st.erg.werte.stunde % 24;
        g.strokeStyle = "#e9f3f8";
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(x(s), o);
        g.lineTo(x(s), u);
        g.stroke();
    }

    function baue() {
        const huelleCss = document.createElement("link");
        huelleCss.rel = "stylesheet";
        huelleCss.href = new URL("../huelle/huelle.css" + (V ? "?v=" + V : ""), SKRIPT).href;
        document.head.appendChild(huelleCss);
        const style = document.createElement("style");
        style.textContent = CSS;
        document.head.appendChild(style);
        document.body.classList.add("wolken-buehne-an");
        const p = document.createElement("section");
        p.id = "wolken-buehne";
        p.setAttribute("aria-label", "Wolken-Bühne");
        const zahl = (k, n, breit) => `<div class="zahl${breit ? " breit" : ""}" data-zahl="${k}"><div class="n">${n}</div><div class="w">—</div></div>`;
        p.innerHTML = `<div class="kopf"><span class="eb">WOLKEN-BÜHNE</span><button type="button" class="zu-knopf" title="einklappen">–</button></div>
<div class="leib"><div class="tag"><canvas width="548" height="200"></canvas></div>
<div class="leiste">${zahl("gattung", "Gattung jetzt", true)}${zahl("basis", "Basis")}${zahl("gipfel", "Gipfel")}${zahl("deckung", "Deckung", true)}${zahl("abstand", "Taupunkt-Abstand", true)}${zahl("misch", "Grenzschicht")}${zahl("haufen", "Gipfel der Haufen")}${zahl("welt", "Himmel der Welt (am Spieler)", true)}</div>
<div class="sitzung"></div><div class="uhr"></div><div class="regler"></div>
<div class="hinweis">Weiß: Haufen-Deckung · blau: Deckung · gelb/rot: Basis/Gipfel (0–10 km) · Kürzel: die Gattung je zwei Stunden. Die Stunde stellt die Uhr der Welt; der Himmel darüber ist die Wolke der Welt an ihrem Ort.</div></div>`;
        document.body.appendChild(p);
        p.querySelector(".zu-knopf").addEventListener("click", () => {
            p.classList.toggle("zu");
            p.querySelector(".zu-knopf").textContent = p.classList.contains("zu") ? "+" : "–";
        });
        for (const R of st.C.WOLKEN_REGLER) st.W[R.id] = R.def;
        st.sitz = AnazhHuelle.sitzung({ werte: st.W, zustand: () => ({}), zustandSetzen: () => {}, anwenden: rechne });
        st.sitz.leiste($(".sitzung"), { seed: false, ab: false });
        // DIE ERKLÄRUNG (huelle3 7.12., Schöpfer: „heben wir alle aufs selbe niveau“): die Wolken-Bühne erklärt sich mit studio() über
        // der Welt selbst (`buehne: { welt }` — sie zeichnet nichts, der Himmel darüber ist die Wolke der Welt); die Eingänge des
        // Gesetzes sind die Regler des Kastens, die Stunde fällt ins Fach UHR der Hülle (dieselbe Zeile wie terrain)
        const S = AnazhHuelle.studio({
            welt: "wolken",
            buehne: { welt: st.realm },
            // die Zeile der Bühne (huelle10): Uhr, Wetter und Jahr stellt die Welt selbst mit ihren Schreibern (`zeileFach`)
            zeile: { liest: ["uhr", "wetter", "jahr"] },
            kern: st.C,
            parameter: st.C.WOLKEN_REGLER.map(hZeile),
            regler: {
                ort: $(".regler"),
                werte: st.W,
                sitzung: st.sitz,
                ruheMs: 0,
                zuruecksetzen: false,
                gesetze: false,
                format: (z, v) => {
                    const R = st.C.WOLKEN_REGLER.find((q) => q.id === z.id);
                    const n = R.step < 0.1 ? 2 : R.step < 1 ? 1 : 0;
                    return kz(v, n) + (R.einheit ? " " + R.einheit : "");
                },
                bei: rechne,
                zusatz: (z, zeile) => {
                    zeile.querySelector("input").dataset.regler = z.id; // die Probe greift jeden Regler beim Namen
                    zeile.title = z.law;
                },
            },
            uhr: {
                ort: $(".uhr"),
                achse: "stunde",
                werte: st.W,
                sitzung: st.sitz,
                step: st.C.WOLKEN_REGLER.find((q) => q.id === "stunde").step,
                law: st.C.WOLKEN_REGLER.find((q) => q.id === "stunde").law,
                bei: rechne,
            },
        });
        st.regler = S.regler;
        st.uhr = S.uhr;
        rechne();
        setInterval(weltZeile, 1000);
    }

    function start() {
        const r = window.anazhRealm;
        const C = window.__wolkenCore;
        const da = r && C && r.state && r.state.worldMeta && r.state.scene && window.AnazhHuelle;
        if (!da) {
            setTimeout(start, 120);
            return;
        }
        try {
            st.realm = r;
            st.C = C;
            bedienungPruefen(C);
            baue();
        } catch (e) {
            bruch(r, e);
            return;
        }
        // DIE PROBE liest die Bühne hier: die Werte, der Tag und die Wolke zur Stunde
        window.__wolkenBuehne = Object.freeze({
            setzen(werte) {
                const { stunde, ...rest } = werte;
                if (stunde != null) st.uhr.setzen(stunde);
                st.regler.setzen(rest, true);
                rechne();
            },
            zustand: () => ({ werte: Object.assign({}, st.erg.werte), jetzt: st.erg.jetzt, gipfel: st.erg.gipfel, tag: st.erg.tag }),
        });
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
    else start();
})();
