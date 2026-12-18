// abnahme-urteil.cjs — DIE ABNAHME-ZEILE (K32, Entscheidung 1110 §2.10 / D3): das EINE Ergebnis-Format, mit dem jedes Beweisbild
// sich selbst prüft — eine Kamera in Laub und Zweigen speichert kein Beweisbild still.
//
// Die Messung (`m`) trägt die Aufnahme selbst (scripts/lib/ausgabe-aufnahme.cjs, `__abnahmeMessen` + `__bildMasse`):
//   stand  { version, sha }            der Stand aus dem LAUFENDEN Spiel (AnazhRealm.VERSION), die SHA setzt der Node-Aufrufer
//   buehne { saison, wetter, uhr, tiereGehalten }
//   geraet { backend, adapter, leinwand }
//   bild   { w, h, mittel, sigma, schwarz, weiss }   Luma der sRGB-Ausgabe (0–255), Anteile
//   sicht  { radius, deckung, taeter }  der Anteil des Schirms, den Laub · Rinde · Fels näher als `radius` am Auge decken
//                                      (scripts/lib/kamera-nah.cjs, dieselbe Formel wie gate:kamera-laub), Täter beim Namen; ein Leib
//                                      nur ohne Ziel — mit Ziel steht er im Vordergrund (`vordergrund.leib`, w28-ziel-plan)
//   ziel   { name, imBild, ndc, frei, vor, abstand } | null     das benannte Ziel: im Bild und ohne Verdecker davor
//   pose   { kamera, blick, fov }        wahl { versucht, posen }    seitenfehler (Zahl)
//   gpuTausch { nr, autor, was, um, n, meldungen: [{ quelle, kopf, n }] } | null   die Meldungen der GPU-Wache (`_gpuWache`) SEIT
//                                      dem jüngsten Tausch der Tür (`window.__tauschGpu`); jede ist ROT am Tausch (A214)
// Das Urteil liest die SCHWELLEN als Datum `{ feld, op, wert }`. Ein null-Wert ist ROT (ungemessen ist nie grün); ein Feld
// mit `wenn` gilt nur, wenn die Messung den Teil trägt (das Ziel ist benannt). Der Satz „messung" (ein Mess-Frame, kein
// Beweisbild: 32×18 Takt-Bilder, Luma-Proben der Post-Kette) prüft nur Stand, Bühne und Gerät — er steht in der Zeile.
"use strict";
const { ausDatei, jsonLesen, jsonKlon, kernFamilien } = require("./welt-boot.cjs");

const zlib = require("zlib");

// DIE SCHWELLEN je Satz (das Datum der Abnahme). Sicht: dieselbe Grenze wie die Nah-Deckung der Spieler-Kamera
// (diag-kamera-laub NAH_DECKUNG_MAX 2 %, Radius 3rd 2,0 m). Belichtung: Mittel 6–245, σ ≥ 4 (kein Flachbild), höchstens 60 %
// abgesoffen (Luma < 4) und 25 % ausgebrannt (Luma > 251).
const SCHWELLEN = Object.freeze({
    beweis: [
        { feld: "stand.version", op: "da" },
        { feld: "buehne.saison", op: "da" },
        { feld: "buehne.wetter", op: "da" },
        { feld: "buehne.uhr", op: "da" },
        { feld: "geraet.backend", op: "da" },
        { feld: "bild.mittel", op: ">=", wert: 6 },
        { feld: "bild.mittel", op: "<=", wert: 245 },
        { feld: "bild.sigma", op: ">=", wert: 4 },
        { feld: "bild.schwarz", op: "<=", wert: 0.6 },
        { feld: "bild.weiss", op: "<=", wert: 0.25 },
        { feld: "sicht.deckung", op: "<=", wert: 0.02 },
        // DIE LINSE IM BAU (auge-taeter): kein Bau näher als 0,15 m an der Linse — die Kamera der Profis hält eine Probe-Kugel von
        // 12 cm frei (Unreal SpringArm `ProbeSize` 12, Nah-Ebene 10 cm). Darunter steht die Linse im Relief der Fassade, und ein
        // Splitter davor liest als schwebender Körper: die Stadt an 0cff336f, Kamera 619,6/66,05/388,88, 0,35 m vor der Front von
        // haus_provenzalisch #70 in 3,5 m Höhe — 13 cm eines offenen Fensterflügels in 0,12 m standen als „Stein-Stele am Himmel“
        // (Sicht 1,0 %, unter der Schwelle 2 % GRÜN)
        { feld: "sicht.bauNah.d", op: ">=", wert: 0.15, wenn: "sicht.bauNah" },
        { feld: "sicht.vordergrund.deckung", op: "<=", wert: 0.25, wenn: "ziel" },
        { feld: "ziel.imBild", op: "==", wert: true, wenn: "ziel" },
        { feld: "ziel.frei", op: "==", wert: true, wenn: "ziel" },
        { feld: "ziel.gezeichnet", op: "==", wert: true, wenn: "ziel" },
        // DER LEIB GANZ (leib-nah-ganz, ausgabe-aufnahme `leiberMessen`): jeder Leib im Blick näher als 6 m zeichnet jedes seiner Teile
        { feld: "leiber.ganz", op: "==", wert: true, wenn: "leiber" },
    ],
    messung: [
        { feld: "stand.version", op: "da" },
        { feld: "buehne.wetter", op: "da" },
        { feld: "geraet.backend", op: "da" },
    ],
});

// DAS AUGE UNTER DEM BODEN (A112, A134; rein, in der Seite als `augeUnterBoden`): EINE Regel für das Urteil nach dem Bild und die Tür
// VOR dem Bild (`/bild` verweigert die feste Pose, platz3 22:58–23:05: vier Bilder an Auge y 45 bei Boden y 91 verfielen) — der Grund
// oder null. Ein Auge unter der obersten Fläche im Fest (keine Höhle: `imFels` false ist Luft am Auge) sieht die Welt von unten
function augeUnterBoden(a, augeY) {
    if (!a || !Number.isFinite(a.augeUeberBoden) || a.augeUeberBoden >= 0 || a.imFels === false) return null;
    return `Auge ${(-a.augeUeberBoden).toFixed(1)} m unter dem Boden (Auge y ${Number.isFinite(augeY) ? augeY.toFixed(1) : "?"}, Boden bei y ${a.boden} ${a.bodenQuelle || ""})`; // prettier-ignore
}

// DAS URTEIL (rein; in der Seite als `__abnahmeUrteil` mit den Schwellen gebunden): { ok, rot: [{ feld, grund }], zeile }.
function abnahmeUrteil(m, S) {
    // (rein; im Leib, weil die Seite die Funktion als Text erhält) das Ziel ist der ungenannte Blickpunkt der Pose (kamera-nah: Z.name
    // „Blickziel“, ohne Werk), und sein erster Verdecker ist das Gelände selbst (kamera-nah `sieht`: keine Hülle, kein Satz davor)
    // (platz51, Koordinator 18.12. 11:50: „Blickziel verdeckt von wasser in 1158 m“ an allen drei Satellit-Feldern — „das Ziel eines Flusses
    // IST Wasser“) die Fläche des Wassers ist Oberfläche wie das Gelände: trifft der Strahl des ungenannten Blickziels zuerst sie, ist sie die Szene
    const zielSzene = (z) => !!z && z.frei === false && /^Blickziel( |$)/.test(String(z.name || "")) && z.benannt !== true && /^(an Punkt \d+ )?(Gelände|wasser)$/i.test(String(z.vor || "")); // prettier-ignore
    const szeneArt = (z) => (/wasser$/i.test(String((z && z.vor) || "")) ? "Wasser" : "Gelände");
    const satz = m?.satz || "beweis";
    const regeln = (S && S[satz]) || null;
    const rot = [];
    const lies = (feld) => {
        let v = m;
        for (const k of feld.split(".")) v = v == null ? undefined : v[k];
        return v;
    };
    const pct = (x) => (x == null ? "?" : `${(x * 100).toFixed(1)} %`);
    const namen = (t) =>
        t && typeof t === "object"
            ? Object.entries(t)
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 3)
                  .map(([k, v]) => `${k} ${pct(v)}`)
                  .join(", ")
            : "";
    if (!m || typeof m !== "object") rot.push({ feld: "messung", grund: "keine Messung (vakuös)" });
    else if (!regeln) rot.push({ feld: "satz", grund: `unbekannter Satz „${satz}"` });
    else
        for (const s of regeln) {
            if (s.wenn && lies(s.wenn) == null) continue;
            // DER BLICKPUNKT OHNE WERK IST RICHTUNG, KEIN GEGENSTAND (platz8 A134, Koordinator 15.12.: an der Felswand C14 nahmen 12 von
            // 12 Bildern ROT ab, „Ziel Blickziel verdeckt von Gelände“ 2,3–127 m vor dem Punkt — der Punkt boden+10 der Pose lag hinter
            // der Kante des Reliefs, das das Bild zeigen sollte): trifft der Strahl eines ungenannten Blickziels zuerst das Gelände, ist
            // das Gelände die Szene — GRÜN, gemeldet. Die Kuppe vor dem Auge urteilt weiter der Vordergrund (≤ 25 % näher als der halbe
            // Abstand), der Fels an der Linse die Sicht (≤ 2 %); ein genanntes Werk hinter dem Gelände bleibt ROT beim Namen
            if (s.feld === "ziel.frei" && zielSzene(m.ziel)) continue;
            const v = lies(s.feld);
            if (v == null || (typeof v === "number" && !Number.isFinite(v))) {
                rot.push({ feld: s.feld, grund: `${s.feld} ungemessen` });
                continue;
            }
            const ok =
                s.op === "da"
                    ? v !== ""
                    : s.op === "=="
                      ? v === s.wert
                      : s.op === "<="
                        ? v <= s.wert
                        : s.op === ">="
                          ? v >= s.wert
                          : false;
            if (ok) continue;
            let grund = `${s.feld} ${typeof v === "number" ? +v.toFixed(4) : JSON.stringify(v)} ${s.op === "==" ? "≠" : s.op === "<=" ? ">" : "<"} ${s.wert}`;
            if (s.feld === "sicht.deckung")
                grund = `Sicht verdeckt ${pct(v)} (Laub · Rinde · Fels · Böschung näher als ${m.sicht.radius} m, Bau als ${m.sicht.radius / 2} m): ${namen(m.sicht.taeter) || "ohne Namen"}`;
            if (s.feld === "sicht.bauNah.d")
                grund = `Linse im Bau: ${m.sicht.bauNah.name} in ${v} m vor der Linse (${pct(m.sicht.bauNah.deckung)} des Schirms, Soll ≥ ${s.wert} m) — ein Splitter, der als schwebender Körper liest`;
            if (s.feld === "ziel.frei")
                grund = `Ziel ${m.ziel.name} verdeckt von ${m.ziel.vor || "?"} in ${m.ziel.vorAbstand} m`;
            if (s.feld === "sicht.vordergrund.deckung")
                grund = `Vordergrund ${pct(v)} näher als ${m.sicht.vordergrund.radius} m (der halbe Ziel-Abstand): ${namen(m.sicht.vordergrund.taeter) || "ohne Namen"}`;
            if (s.feld === "ziel.gezeichnet")
                grund = `Ziel ${m.ziel.name} nicht gezeichnet: ${(m.ziel.gestalt || []).filter((q) => / UNGEZEICHNET| fehlt/.test(q)).join(", ") || "?"}`;
            if (s.feld === "leiber.ganz")
                grund = `Leib halb: ${m.leiber.halb} von ${m.leiber.n} Leibern näher als ${m.leiber.nahM} m ohne ein Teil im Bild — ${m.leiber.fehlt.slice(0, 6).join(", ")}${m.leiber.fehlt.length > 6 ? ` und ${m.leiber.fehlt.length - 6} weitere Teile` : ""}`;
            if (s.feld === "ziel.imBild")
                grund = `Ziel ${m.ziel.name} nicht im Bild (ndc ${JSON.stringify(m.ziel.ndc)})`;
            rot.push({ feld: s.feld, grund });
        }
    // DAS AUGE ÜBER DEM BODEN (A112, ausgabe-aufnahme `augeBoden`): ein Auge unter der obersten Fläche, das im Fest steht (keine
    // Höhle), oder unter dem gezeichneten Wasser zeigt die Welt von unten — ROT mit der Zahl, in jedem Satz. Schwelle 0 m: das Auge
    // eines Stehenden liegt 1,43–1,74 m über dem Boden (DIN 33402-2, Augenhöhe stehend P5 Frau 1 430 mm … P95 Mann 1 735 mm); bis A112 nahmen zwei
    // Bilder 88 m unter dem Gelände GRÜN ab
    const a = m && m.pose;
    const unter = augeUnterBoden(a, a && a.kamera ? +a.kamera[1] : NaN);
    if (unter) rot.push({ feld: "pose.augeUeberBoden", grund: `${unter} — das Bild zeigt die Welt von unten` });
    if (a && Number.isFinite(a.unterWasser) && a.unterWasser > 0)
        rot.push({ feld: "pose.unterWasser", grund: `Auge ${a.unterWasser.toFixed(1)} m unter dem Wasser (Auge y ${a.kamera ? (+a.kamera[1]).toFixed(1) : "?"}) — das Bild zeigt den Grund durch den Spiegel` }); // prettier-ignore
    // DIE ANKUNFT IM BLICK (A118, ausgabe-aufnahme `weltStehtWarten` → `buehne.ankunft`): was das Auge zeigt — Boden mit den Äckern der
    // Wege-Karte, Bauten, Wald, Auge — und beim Schuss noch ankommt, nimmt ROT ab mit Stufe, Sekunden und Täter; was außer Blick offen
    // ist (Leute, Zellen hinter dem Rücken, `ank.fern`), bleibt Meldung. Grenze 10 s: Nielsen 1993, die Aufmerksamkeit hält 10 s
    const an = m && m.buehne && m.buehne.ankunft;
    // die Werke der freien Entwürfe im Blick (A204: Ereignis · Linie · Fläche, Täter mit dem Namen des Entwurfs) wie Boden und Bauten.
    // DER WALD IST IM BLICK (platz51, Koordinator 18.12. 12:34): `_ankunftOffen().wald` zählt die Pflanzungen im Kegel des Auges
    // (`_weltbildLuecken`), nicht hinter dem Rücken — abstieg17 satellit schoss „am Schuss offen wald 196“ GRÜN, kniend ohne Galeriewald
    const IM_BLICK = ["boden", "bauten", "auge", "wald", "werke"];
    if (an && an.offen) {
        const offen = IM_BLICK.filter((k) => (an.offen[k] | 0) > 0);
        if (offen.length)
            rot.push({ feld: "buehne.ankunft", grund: `Ankunft im Blick offen: ${offen.map((k) => `${k} ${an.offen[k]} seit ${(+(an.s?.[k] || 0)).toFixed(1)} s${an.taeter?.[k] ? ` (Täter ${an.taeter[k]})` : ""}`).join(" · ")} — ${an.grund === "grenze" ? `an der Grenze ${((an.grenzeMs || 0) / 1000).toFixed(0)} s` : "die Ruhe-Frist schnitt"}` }); // prettier-ignore
    }
    const t = [];
    if (an && an.s) t.push(`Ankunft ${Object.keys(an.s).filter((k) => an.s[k] > 0).map((k) => `${k} ${(+an.s[k]).toFixed(1)} s`).join(" · ") || "stand"} (${an.takte | 0} Takte${an.grund ? `, ${an.grund}` : ""})`); // prettier-ignore
    if (an && an.werke && an.werke.length) t.push(`Entwürfe im Blick: ${an.werke.join(" · ")}`);
    if (a && "augeUeberBoden" in a) t.push(a.augeUeberBoden == null ? "Auge über dem Boden ungemessen" : `Auge ${a.augeUeberBoden} m über dem Boden${a.augeUeberBoden < 0 && a.imFels === false ? " (Höhle: Luft am Auge)" : ""}`); // prettier-ignore
    if (m?.sicht)
        t.push(
            `Sicht ${pct(m.sicht.deckung)}${m.sicht.taeter && Object.keys(m.sicht.taeter).length ? ` (${namen(m.sicht.taeter)})` : ""}`
        );
    if (m?.sicht?.bauNah) t.push(`Bau nah ${m.sicht.bauNah.d} m (${m.sicht.bauNah.name})`);
    // DER LEIB IM VORDERGRUND (w28-ziel-plan): ein Bewohner am Platz ist Szene, nie Deckung der Sicht — gemeldet mit Anteil und Namen,
    // geurteilt nur im Vordergrund (≤ 25 %) und am Ziel (`ziel.frei`)
    if (m?.sicht?.vordergrund?.leib?.deckung > 0)
        t.push(`Leib im Vordergrund ${pct(m.sicht.vordergrund.leib.deckung)} (${namen(m.sicht.vordergrund.leib.taeter)})`);
    if (m?.leiber?.n) t.push(`Leiber näher als ${m.leiber.nahM} m: ${m.leiber.n - m.leiber.halb} von ${m.leiber.n} ganz (${m.leiber.teile} Teile)`);
    if (m?.ziel)
        t.push(
            `Ziel ${m.ziel.name} ${m.ziel.imBild ? "im Bild" : "NICHT im Bild"} ${m.ziel.frei ? "frei" : zielSzene(m.ziel) ? `hinter ${szeneArt(m.ziel)} in ${m.ziel.vorAbstand} m (Blickpunkt ohne Werk: das ${szeneArt(m.ziel)} ist die Szene)` : "VERDECKT"} ${m.ziel.abstand} m` +
                // der Leib ist nie Fläche der Linse (kamera-nah `sieht`, w27-ort-pose-voll): gezählt und gemeldet, nie geurteilt
                (m.ziel.leiber
                    ? `, verdeckt nur von Leibern: ${m.ziel.leiber.n} Punkt${m.ziel.leiber.n > 1 ? "e" : ""}, nächster ${m.ziel.leiber.naechster} m (${m.ziel.leiber.name})`
                    : "")
        );
    else if (m && satz === "beweis") t.push("Ziel ungenannt");
    if (m?.bild)
        t.push(`Luma ${m.bild.mittel} σ ${m.bild.sigma} schwarz ${pct(m.bild.schwarz)} weiß ${pct(m.bild.weiss)}`);
    if (m?.stand) t.push(`Stand ${m.stand.version || "?"}${m.stand.sha ? " " + String(m.stand.sha).slice(0, 8) : ""}`);
    if (m?.buehne)
        t.push(
            `Bühne ${m.buehne.saison || "?"} ${m.buehne.wetter || "?"} ${m.buehne.uhr != null ? (+m.buehne.uhr).toFixed(2) : "?"}${m.buehne.tiereGehalten ? " Tiere gehalten" : ""}`
        );
    if (m?.geraet) t.push(`Gerät ${m.geraet.backend || "?"}${m.geraet.adapter ? " " + m.geraet.adapter : ""}`);
    if (m?.wahl) t.push(`Blick-Wahl ${m.wahl.versucht} Posen`);
    if (m?.seitenfehler) t.push(`Seitenfehler ${m.seitenfehler}`);
    // DIE ABSAGE DER GRAFIKKARTE SEIT DEM TAUSCH (A214; W3C WebGPU §21.2: ein ungültiger Befehlspuffer verwirft den ganzen Submit —
    // die Schwelle ist 0): jede Meldung der GPU-Wache nach dem jüngsten Tausch steht ROT mit dem Satz des Nervs und dem Tausch als Täter
    const gt = m?.gpuTausch;
    if (gt?.meldungen?.length) {
        const um = Number.isFinite(gt.um) ? ` um ${new Date(gt.um).toTimeString().slice(0, 8)}` : "";
        const koepfe = gt.meldungen.map((x) => `${x.quelle} #${x.n}: ${String(x.kopf).slice(0, 160)}`).join(" | ");
        rot.push({ feld: "gpu.seitTausch", grund: `GPU-Absage seit dem Tausch ${gt.was || "?"} (Akt ${gt.nr ?? "?"} · ${gt.autor || "?"}${um}): ${koepfe}` }); // prettier-ignore
    }
    const kopf = rot.length ? `ABNAHME ROT [${rot.map((r) => r.grund).join(" · ")}]` : "ABNAHME GRÜN";
    return { ok: rot.length === 0, rot, zeile: `${kopf} · ${satz} · ${t.join(" · ")}` };
}

// DIE BILD-MASSE (rein; in der Seite als `__bildMasse`): Luma je Pixel der sRGB-Ausgabe (Rec. 709 auf den 0–255-Werten, wie
// `werkbank bild`), Mittel, σ, Anteil abgesoffen (< 4) und ausgebrannt (> 251).
function bildMasse(u8, W, H) {
    const n = W * H;
    if (!u8 || !n || u8.length < n * 4) return null;
    let s = 0,
        s2 = 0,
        sw = 0,
        ws = 0;
    for (let i = 0; i < n * 4; i += 4) {
        const l = luma709(u8, i);
        s += l;
        s2 += l * l;
        if (l < 4) sw++;
        if (l > 251) ws++;
    }
    const mittel = s / n;
    return {
        w: W,
        h: H,
        mittel: +mittel.toFixed(1),
        sigma: +Math.sqrt(Math.max(0, s2 / n - mittel * mittel)).toFixed(1),
        schwarz: +(sw / n).toFixed(4),
        weiss: +(ws / n).toFixed(4),
    };
}

// DER HIMMEL IM BILD (fernost1 7.12.; Meister: „das ist ein Werkzeug-Fund für `bild`: Luma des oberen Drittels“): die gelandete
// Front 4ed99136c1 zeichnete an der 4851 den Himmel schwarz bei lichtem Boden — Luma des ganzen Bilds 31,5 (sunny) und 26 (rainy),
// σ 48 und 34, abgesoffen unter 60 % — und die Abnahme sagte GRÜN; auch die Naht sah es nicht, ihre Zeichen-Rufe liefen (Fund
// 48cec2143f). Das Bild urteilt darum das obere Drittel eigens: bei Tag (`tag`, die Uhr der Bühne) und einem Blick, der den Himmel
// im oberen Drittel trägt (`blickY`: nicht steil nach unten), ist es nie dunkler als `oben`; gegen das Bild vor dem Tausch (`--vorher`,
// gleiche Pose) fällt es nie unter `anteil`. Die Drittel liest Node aus dem gespeicherten PNG (die Seite rechnet nichts Neues)
const HIMMEL_SCHWARZ = Object.freeze({ tag: [0.25, 0.75], oben: 15, anteil: 0.5, blickY: -0.2 });
// Luma je Drittel (oben · Mitte · unten, Zeilen von oben) einer sRGB-Ausgabe, wie `bildMasse` (Rec. 709)
function drittelLuma(u8, W, H) {
    if (!u8 || !W || !H || u8.length < W * H * 4) return null;
    const s = [0, 0, 0];
    const n = [0, 0, 0];
    for (let y = 0; y < H; y++) {
        const d = Math.min(2, Math.floor((3 * y) / H));
        for (let x = 0; x < W; x++) {
            const i = (y * W + x) * 4;
            s[d] += 0.2126 * u8[i] + 0.7152 * u8[i + 1] + 0.0722 * u8[i + 2];
            n[d]++;
        }
    }
    return s.map((v, d) => +(v / Math.max(1, n[d])).toFixed(1));
}
// DIE NAHT AM HORIZONT (ferne1 8.12., `bild --naht x0,x1,y0,y1`, Anteile des Bilds): je Zeile des Fensters die Luma (Rec. 709) im
// Mittel der Spalten x0…x1, davon der größte Sprung über `k` Zeilen (1 % der Bildhöhe) in % des Mittels des Fensters — ein Himmel aus EINER Luft steigt
// glatt (Koschmieder: der Restkontrast fällt stetig mit dem Weg), ein Balken oder eine Kante springt. → { sprung, zeile, mittel, profil }
function nahtLuma(u8, W, H, [x0, x1, y0, y1], k = Math.max(3, Math.round(H / 100))) {
    if (!u8 || !W || !H || u8.length < W * H * 4) return null;
    const [a, b] = [Math.floor(x0 * W), Math.max(Math.floor(x0 * W) + 1, Math.ceil(x1 * W))];
    const [c, d] = [Math.floor(y0 * H), Math.max(Math.floor(y0 * H) + k + 1, Math.ceil(y1 * H))];
    const L = [];
    for (let y = c; y < Math.min(d, H); y++) {
        let s = 0;
        for (let x = a; x < Math.min(b, W); x++) {
            const i = (y * W + x) * 4;
            s += 0.2126 * u8[i] + 0.7152 * u8[i + 1] + 0.0722 * u8[i + 2];
        }
        L.push(s / (Math.min(b, W) - a));
    }
    const mittel = L.reduce((p, q) => p + q, 0) / Math.max(1, L.length);
    let [sprung, zeile] = [0, c];
    for (let i = k; i < L.length; i++) {
        const j = Math.abs(L[i] - L[i - k]);
        if (j > sprung) [sprung, zeile] = [j, c + i];
    }
    // DER KNICK (B14a 11.12.): der Gang der Luma über k Zeilen gegen den Gang der k Zeilen davor — ein Verlauf aus EINER Luft ändert
    // seinen Gang stetig (der steile Fall unter der Kimm ist Gang, kein Knick), eine Naht kehrt ihn um oder bricht ihn
    let [knick, knickZeile] = [0, c];
    for (let i = 2 * k; i < L.length; i++) {
        const j = Math.abs(L[i] - 2 * L[i - k] + L[i - 2 * k]);
        if (j > knick) [knick, knickZeile] = [j, c + i - k];
    }
    const profil = L.filter((_, i) => i % Math.max(1, Math.round(L.length / 12)) === 0).map((v) => Math.round(v));
    const pz = (v) => +((100 * v) / Math.max(1e-6, mittel)).toFixed(1);
    return { sprung: pz(sprung), zeile, knick: pz(knick), knickZeile, mittel: +mittel.toFixed(1), profil };
}
// DER FARBTON EINES FLECKS (licht4 8.12., `bild … --fleck "name=x,y,r;…"`, Anteile des Bilds, r in Anteilen der Höhe): das Mittel der
// linearen Farbe im Kreis → Oklab (Ottosson 2020) — L, die Buntheit C (die eben merkliche Differenz 0,02, W3C CSS Color 4), der Farbton
// h in Grad (Rot ≈ 29, Orange ≈ 55, Blau ≈ 265, Violett–Rosa 280 … 20) und das sRGB des Mittels
function fleckOklab(u8, W, H, [x, y, r]) {
    if (!u8 || !W || !H || u8.length < W * H * 4) return null;
    const [cx, cy, R] = [x * W, y * H, Math.max(1, r * H)];
    const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    const s = [0, 0, 0];
    let n = 0;
    for (let j = Math.max(0, Math.floor(cy - R)); j <= Math.min(H - 1, Math.ceil(cy + R)); j++)
        for (let i = Math.max(0, Math.floor(cx - R)); i <= Math.min(W - 1, Math.ceil(cx + R)); i++) {
            if ((i - cx) ** 2 + (j - cy) ** 2 > R * R) continue;
            const k = (j * W + i) * 4;
            for (let c = 0; c < 3; c++) s[c] += lin(u8[k + c]);
            n++;
        }
    if (!n) return null;
    const [cr, cg, cb] = s.map((v) => v / n);
    const l = Math.cbrt(0.4122214708 * cr + 0.5363325363 * cg + 0.0514459929 * cb);
    const m = Math.cbrt(0.2119034982 * cr + 0.6806995451 * cg + 0.1073969566 * cb);
    const q = Math.cbrt(0.0883024619 * cr + 0.2817188376 * cg + 0.6299787005 * cb);
    const [L, a, b] = [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * q, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * q, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * q]; // prettier-ignore
    const srgb = [cr, cg, cb].map((v) => Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)));
    return { L: +L.toFixed(3), C: +Math.hypot(a, b).toFixed(4), h: Math.round(((Math.atan2(b, a) * 180) / Math.PI + 360) % 360), srgb, n }; // prettier-ignore
}
// DIE BÄNDER IM MITTLEREN DRITTEL (fernost6 7.12., der Ort der Vorhänge: „Kontrast Band ↔ Lücke ≥ 15 % Luma im mittleren
// Drittel“): die Luma je SPALTE des mittleren Drittels (Rec. 709), geglättet über ein Achtzigstel der Breite, davon das helle und
// das dunkle Zehntel (p90 · p10) und ihr Kontrast (p90 − p10) ÷ p90 — senkrechte Bänder (Regenvorhänge vor ihren Lücken) heben
// ihn, waagrechte Schichten (Decke, Horizont, Dunst) nie. Aus dem gespeicherten PNG wie die Drittel
function baenderLuma(u8, W, H) {
    if (!u8 || !W || !H || u8.length < W * H * 4) return null;
    const y0 = Math.floor(H / 3),
        y1 = Math.floor((2 * H) / 3);
    const sp = new Float64Array(W);
    for (let y = y0; y < y1; y++)
        for (let x = 0; x < W; x++) {
            const i = (y * W + x) * 4;
            sp[x] += (0.2126 * u8[i] + 0.7152 * u8[i + 1] + 0.0722 * u8[i + 2]) / (y1 - y0);
        }
    const r = Math.max(0, Math.round(W / 160));
    const glatt = Array.from(sp, (_, x) => {
        let s = 0,
            n = 0;
        for (let k = Math.max(0, x - r); k <= Math.min(W - 1, x + r); k++) (s += sp[k]), n++;
        return s / n;
    }).sort((a, b) => a - b);
    const hell = glatt[Math.floor(0.9 * (W - 1))],
        dunkel = glatt[Math.floor(0.1 * (W - 1))];
    return { hell: +hell.toFixed(1), dunkel: +dunkel.toFixed(1), kontrast: +((hell - dunkel) / Math.max(1, hell)).toFixed(3) };
}
// DER SELBSTTEST (rein): der Fall (drei dunkle senkrechte Bänder, Luma 60, vor Lücken 110 im mittleren Drittel) trägt ≥ 15 %, ein
// gleichförmiges Bild und waagrechte Schichten bleiben unter 2 %; die MUTANTE (die Luma je ZEILE statt je Spalte) sieht die
// Schichten als Bänder und verpasst die Vorhänge
function baenderSelbsttest() {
    const v = [];
    const W = 160,
        H = 90;
    const bild = (f) => {
        const u8 = new Uint8Array(W * H * 4);
        for (let y = 0; y < H; y++)
            for (let x = 0; x < W; x++) {
                const i = (y * W + x) * 4;
                u8[i] = u8[i + 1] = u8[i + 2] = f(x, y);
                u8[i + 3] = 255;
            }
        return u8;
    };
    const vorhang = bild((x) => (Math.floor(x / 20) % 2 ? 110 : 60));
    const schichten = bild((x, y) => 60 + 5 * (y % 10));
    const k = (u8) => baenderLuma(u8, W, H).kontrast;
    if (!(k(vorhang) >= 0.15)) v.push(`Fall Vorhänge: Kontrast ${k(vorhang)} < 0,15`);
    if (!(k(bild(() => 90)) < 0.02)) v.push(`gleichförmig: Kontrast ${k(bild(() => 90))} ≥ 0,02`);
    if (!(k(schichten) < 0.02)) v.push(`waagrechte Schichten: Kontrast ${k(schichten)} ≥ 0,02`);
    if (baenderLuma(null, W, H) !== null) v.push("ohne Bild: nicht null");
    // die MUTANTE: dieselbe Rechnung über die Zeilen (das Bild gedreht gelesen)
    const zeilen = (u8) => {
        const t = new Uint8Array(W * H * 4);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) t.set(u8.subarray((y * W + x) * 4, (y * W + x) * 4 + 4), (x * H + y) * 4); // prettier-ignore
        return baenderLuma(t, H, W).kontrast;
    };
    if (zeilen(vorhang) >= 0.15 && zeilen(schichten) < 0.02) v.push("MUTANTE (je Zeile) urteilt wie je Spalte — der Fall prüft die Richtung nicht");
    return v;
}
// das Urteil (rein): m die Messung der Abnahme mit `bild.drittel`, `buehne.uhr` und `pose.blick`; `vorherOben` das obere Drittel
// des Bilds vor dem Tausch (oder null) → die roten Zeilen { schluessel, grund }
function himmelUrteil(m, vorherOben = null, S = HIMMEL_SCHWARZ) {
    const d = m && m.bild && m.bild.drittel;
    if (!Array.isArray(d) || !Number.isFinite(d[0])) return [{ schluessel: "himmel.schwarz", grund: "Himmel ungemessen (das Bild trägt keine Drittel)" }]; // prettier-ignore
    const rot = [];
    const uhr = m.buehne ? m.buehne.uhr : null;
    const blick = m.pose && m.pose.blick;
    const tag = uhr != null && uhr >= S.tag[0] && uhr <= S.tag[1];
    if (tag && !(blick && blick[1] < S.blickY) && d[0] < S.oben)
        rot.push({ schluessel: "himmel.schwarz", grund: `Himmel schwarz: Luma des oberen Drittels ${d[0]} < ${S.oben} bei Tag (Uhr ${(+uhr).toFixed(2)}, Bild ${d.join(" · ")})` }); // prettier-ignore
    if (vorherOben != null && Number.isFinite(vorherOben) && d[0] < S.anteil * vorherOben)
        rot.push({ schluessel: "himmel.schwarz", grund: `Himmel schwarz: Luma des oberen Drittels ${d[0]} < ${S.anteil} × ${vorherOben} des Bilds vor dem Tausch` }); // prettier-ignore
    return rot;
}
// DER SELBSTTEST (rein, Millisekunden): der Fall der 4851 (ein schwarzes oberes Drittel über lichtem Boden, das ganze Bild bei
// Luma ≈ 32 — die alte Abnahme GRÜN) fällt ROT, Nacht, der Blick zum Boden und ein heller Himmel bleiben GRÜN, das Vorher-Bild
// urteilt den Fall gegen sich; die MUTANTE (das Mittel des ganzen Bilds statt des oberen Drittels) ist blind für den Fall
function himmelSchwarzSelbsttest() {
    const v = [];
    const W = 48,
        H = 27;
    const bild = (oben, unten) => {
        const u8 = new Uint8Array(W * H * 4);
        for (let y = 0; y < H; y++)
            for (let x = 0; x < W; x++) {
                const i = (y * W + x) * 4;
                const l = y < H / 3 ? oben : unten + ((x * 7 + y * 3) % 40);
                u8[i] = u8[i + 1] = u8[i + 2] = l;
                u8[i + 3] = 255;
            }
        return u8;
    };
    const mess = (u8, uhr = 0.5, blick = [0, 0.56, 0.83]) => ({ bild: { ...bildMasse(u8, W, H), drittel: drittelLuma(u8, W, H) }, buehne: { uhr }, pose: { blick } }); // prettier-ignore
    const fall = bild(2, 30);
    const m = mess(fall);
    if (!(m.bild.mittel > 15 && m.bild.schwarz <= 0.6)) v.push(`Fall: das ganze Bild soll die alte Abnahme halten (Luma ${m.bild.mittel}, schwarz ${m.bild.schwarz})`); // prettier-ignore
    if (!himmelUrteil(m).length) v.push(`Fall 4851 (oberes Drittel ${m.bild.drittel[0]} bei Mittag): fälschlich GRÜN`);
    if (himmelUrteil(mess(bild(150, 90))).length) v.push("heller Himmel: fälschlich ROT");
    if (himmelUrteil(mess(fall, 0.02)).length) v.push("Nacht (Uhr 0,02): fälschlich ROT");
    if (himmelUrteil(mess(fall, 0.5, [0, -0.7, 0.71])).length) v.push("Blick zum Boden (−0,7): fälschlich ROT");
    const halb = mess(bild(40, 90));
    if (himmelUrteil(halb).length) v.push("oberes Drittel 40 ohne Vorher: fälschlich ROT");
    if (!himmelUrteil(halb, 120).length) v.push("oberes Drittel 40 gegen Vorher 120: fälschlich GRÜN");
    if (himmelUrteil(halb, 70).length) v.push("oberes Drittel 40 gegen Vorher 70: fälschlich ROT");
    if (!himmelUrteil({ bild: {}, buehne: { uhr: 0.5 } }).length) v.push("ohne Drittel: fälschlich GRÜN (ungemessen ist nie grün)");
    // die MUTANTE: das Mittel des ganzen Bilds an der Stelle des oberen Drittels — sie muss den Fall verpassen
    const mut = { ...m, bild: { ...m.bild, drittel: [m.bild.mittel, m.bild.mittel, m.bild.mittel] } };
    if (himmelUrteil(mut).length) v.push("MUTANTE (Mittel des ganzen Bilds) sieht den Fall — der Fall prüft das Drittel nicht");
    return v;
}

// DER SELBSTTEST DER ANKUNFT IM BLICK (A118, rein): der Fall der 4496 (Bauten im Blick offen an der Frist, die Abnahme GRÜN) fällt
// ROT mit Stufe, Sekunden und Täter; offene Zellen außer Blick (Wald, Leute) bleiben GRÜN; die MUTANTE (die Bühne ohne Ankunft —
// das Urteil vor A118) verpasst den Fall
function ankunftImBlickSelbsttest() {
    const v = [];
    const S = { beweis: [] };
    const an = (offen, s, grund = "still") => ({ buehne: { uhr: 0.5, ankunft: { offen, s, taeter: { bauten: "siedlung" }, takte: 40, grund, grenzeMs: 10000 } } }); // prettier-ignore
    const rotAn = (m) => abnahmeUrteil(m, S).rot.filter((r) => r.feld === "buehne.ankunft");
    const fall = an({ boden: 0, bauten: 3, auge: 0, wald: 12 }, { bauten: 4.1, wald: 4.1 });
    const r = rotAn(fall);
    if (!r.length) v.push("Fall 4496 (Bauten 3 im Blick offen an der Frist): fälschlich GRÜN");
    else if (!/bauten 3 seit 4\.1 s \(Täter siedlung\)/.test(r[0].grund)) v.push(`Fall 4496: der Grund nennt Stufe, Sekunden, Täter nicht („${r[0].grund}“)`); // prettier-ignore
    if (!rotAn(an({ boden: 2, bauten: 0, auge: 0 }, { boden: 10 }, "grenze")).length) v.push("Boden 2 an der Grenze: fälschlich GRÜN"); // prettier-ignore
    if (!rotAn(an({ auge: 1 }, { auge: 1 })).length) v.push("Auge 1 offen: fälschlich GRÜN");
    if (rotAn(an({ boden: 0, bauten: 0, auge: 0, leute: 5 }, { leute: 6 })).length) v.push("nur außer Blick offen (Leute 5): fälschlich ROT"); // prettier-ignore
    // platz51 18.12., der Fall abstieg17 satellit: „am Schuss offen wald 196“ schoss GRÜN — der Wald im Kegel ist ROT mit seinem Halter
    const wald = an({ boden: 0, bauten: 0, auge: 0, wald: 196 }, { wald: 6.2 });
    wald.buehne.ankunft.taeter = { wald: "pflanzung.plan Galeriewald 3 Zellen" };
    const rw = rotAn(wald);
    if (!rw.length || !/wald 196 seit 6\.2 s \(Täter pflanzung\.plan Galeriewald/.test(rw[0].grund)) v.push(`Fall abstieg17 (Wald 196 im Blick offen am Schuss): fälschlich GRÜN oder ohne Halter („${rw[0] ? rw[0].grund : "grün"}“)`); // prettier-ignore
    if (rotAn(an({ boden: 0, bauten: 0, auge: 0 }, { bauten: 2.2 })).length) v.push("angekommen nach 2,2 s: fälschlich ROT");
    if (!/Ankunft bauten 2\.2 s/.test(abnahmeUrteil(an({ bauten: 0 }, { bauten: 2.2 }), S).zeile)) v.push("die Zeile nennt die Sekunden der Stufe nicht"); // prettier-ignore
    // A204, der Fall OMEN 16.12.: das Flusswerk baut im Werker an der Frist — ROT mit dem Namen des Entwurfs; die Zeile nennt die Teile
    const fluss = an({ werke: 1 }, { werke: 1.2 });
    fluss.buehne.ankunft.taeter = { werke: "fluss baut im Werker seit 1.2 s" };
    fluss.buehne.ankunft.werke = ["fluss linie Teile 0 von ? offen"];
    const rf = rotAn(fluss);
    if (!rf.length || !/werke 1 .*fluss/.test(rf[0].grund)) v.push("Fall OMEN (Flusswerk offen an der Frist): fälschlich GRÜN oder ohne den Namen „fluss“"); // prettier-ignore
    if (!/Entwürfe im Blick: fluss linie Teile 0 von \?/.test(abnahmeUrteil(fluss, S).zeile)) v.push("die Zeile nennt die Teile der Entwürfe im Blick nicht"); // prettier-ignore
    const mut = { buehne: { uhr: 0.5 } };
    if (rotAn(mut).length) v.push("MUTANTE (Bühne ohne Ankunft) sieht den Fall — der Fall prüft die Ankunft nicht");
    return v;
}

// PNG lesen (Node, nur zlib) — die Fixture-Bilder der Linse: 8 Bit, RGB oder RGBA, ohne Interlace.
function pngLesen(buf) {
    if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error("kein PNG");
    let p = 8,
        W = 0,
        H = 0,
        typ = 0;
    const idat = [];
    while (p < buf.length) {
        const len = buf.readUInt32BE(p);
        const art = buf.toString("ascii", p + 4, p + 8);
        const d = buf.subarray(p + 8, p + 8 + len);
        if (art === "IHDR") {
            W = d.readUInt32BE(0);
            H = d.readUInt32BE(4);
            if (d[8] !== 8 || d[12] !== 0) throw new Error("PNG: nur 8 Bit ohne Interlace");
            typ = d[9];
        } else if (art === "IDAT") idat.push(d);
        else if (art === "IEND") break;
        p += 12 + len;
    }
    const bpp = typ === 6 ? 4 : typ === 2 ? 3 : 0;
    if (!bpp) throw new Error(`PNG: Farbtyp ${typ} nicht gelesen`);
    const roh = zlib.inflateSync(Buffer.concat(idat));
    const zeile = W * bpp;
    const out = new Uint8Array(W * H * 4);
    let vor = new Uint8Array(zeile);
    for (let y = 0; y < H; y++) {
        const f = roh[y * (zeile + 1)];
        const z = roh.subarray(y * (zeile + 1) + 1, (y + 1) * (zeile + 1));
        const cur = new Uint8Array(zeile);
        for (let i = 0; i < zeile; i++) {
            const a = i >= bpp ? cur[i - bpp] : 0;
            const b = vor[i];
            const c = i >= bpp ? vor[i - bpp] : 0;
            let v = z[i];
            if (f === 1) v += a;
            else if (f === 2) v += b;
            else if (f === 3) v += (a + b) >> 1;
            else if (f === 4) {
                const pa = Math.abs(b - c),
                    pb = Math.abs(a - c),
                    pc = Math.abs(a + b - 2 * c);
                v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
            }
            cur[i] = v & 255;
        }
        for (let x = 0; x < W; x++) {
            out[(y * W + x) * 4] = cur[x * bpp];
            out[(y * W + x) * 4 + 1] = cur[x * bpp + 1];
            out[(y * W + x) * 4 + 2] = cur[x * bpp + 2];
            out[(y * W + x) * 4 + 3] = bpp === 4 ? cur[x * bpp + 3] : 255;
        }
        vor = cur;
    }
    return { W, H, u8: out };
}

// DIE FIXTURES (spec/abnahme/faelle.json): die Beweisbilder vom 13.10. ohne freie Sicht — je Fall das verkleinerte Bild
// (Luma aus dem Bild), was die Sonde damals vermerkte, und die Sicht, gemessen an der Pose in der echten Welt (Rohdatei).
function fixtureMessung(f, dir) {
    const path = require("path");
    const fs = require("fs");
    const b = pngLesen(fs.readFileSync(path.join(dir, f.bild)));
    return Object.assign({ satz: "beweis" }, f.messung, { bild: bildMasse(b.u8, b.W, b.H) });
}

// DER SELBSTTEST (rein bis auf das Lesen der Fixtures): jeder eingeschmuggelte Fall fällt ROT und steht beim Namen, der gesunde
// Fall bleibt GRÜN; jede Fixture fällt ROT mit ihrem erwarteten Grund. Rückgabe: Liste der Brüche (leer = grün).
function abnahmeSelbsttest(fixtureDir) {
    const v = [];
    const W = 64,
        H = 36;
    const bunt = new Uint8Array(W * H * 4);
    for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
            const i = (y * W + x) * 4;
            bunt[i] = 40 + ((x * 3) % 160);
            bunt[i + 1] = 60 + ((y * 5) % 150);
            bunt[i + 2] = 90 + (((x + y) * 2) % 120);
            bunt[i + 3] = 255;
        }
    const gesund = () => ({
        satz: "beweis",
        stand: { version: "18.543.0", sha: "c5a4d0f8d96f5cbcd8cc8f7cd51925537b24aa16" },
        buehne: { saison: "sommer", wetter: "sunny", uhr: 0.5, tiereGehalten: true },
        geraet: { backend: "WebGPU", adapter: "amd rdna-3.5", leinwand: [1920, 1080] },
        bild: bildMasse(bunt, W, H),
        sicht: {
            radius: 2,
            deckung: 0.004,
            taeter: { "Laub baum_eiche": 0.004 },
            vordergrund: { radius: 3.1, deckung: 0.08, taeter: { "Laub baum_eiche": 0.08 } },
        },
        ziel: {
            name: "Wolf",
            imBild: true,
            ndc: [0.02, -0.1],
            frei: true,
            vor: null,
            vorAbstand: null,
            abstand: 6.2,
            gestalt: ["wolf 7"],
            gezeichnet: true,
        },
        pose: { kamera: [10, 2, 10], blick: [1, 0, 0] },
        seitenfehler: 0,
    });
    const g = abnahmeUrteil(gesund(), SCHWELLEN);
    if (!g.ok) v.push(`gesund: fälschlich ROT — ${g.zeile}`);
    // A214, der Fall vom 15.12. 21:26:05 an :4496: die Pipeline-Absage nach dem Tausch des Koordinators stand in fünf Abnahmen GRÜN —
    // seit dem Tausch ist sie ROT mit dem Satz des Nervs und dem Tausch als Täter; ohne Meldung seit dem Tausch bleibt das Bild GRÜN
    {
        const m = gesund();
        const kopf = "PIPELINE-ABSAGE renderPipeline_MeshStandardNodeMaterial_7577: Vertex buffer count (9) exceeds the maximum number of vertex buffers (8).";
        m.gpuTausch = { nr: 153, autor: "koordinator", was: "artifacts/entwurf/fluss/index.html", n: 2, meldungen: [{ quelle: "pipeline", kopf, n: 3 }] };
        const u = abnahmeUrteil(m, SCHWELLEN);
        if (u.ok || !/GPU-Absage seit dem Tausch artifacts\/entwurf\/fluss\/index\.html \(Akt 153 · koordinator\): pipeline #3: PIPELINE-ABSAGE .*Vertex buffer count \(9\)/.test(u.zeile)) v.push(`Pipeline-Absage seit dem Tausch des Koordinators: nicht ROT am Täter — ${u.zeile}`); // prettier-ignore
        m.gpuTausch.meldungen = [];
        if (!abnahmeUrteil(m, SCHWELLEN).ok) v.push("Tausch ohne Meldung der GPU-Wache seit ihm: fälschlich ROT");
    }
    // die Gasse: eine Wand 0,6 m neben der Linse ist Bild, kein Splitter — GRÜN, gemeldet
    {
        const m = gesund();
        m.sicht.bauNah = { d: 0.6, name: "haus_provenzalisch", deckung: 0.004 };
        const u = abnahmeUrteil(m, SCHWELLEN);
        if (!u.ok) v.push(`Wand 0,6 m neben der Linse: fälschlich ROT — ${u.zeile}`);
        else if (!u.zeile.includes("Bau nah 0.6 m (haus_provenzalisch)")) v.push(`Wand 0,6 m: GRÜN ohne Meldung — ${u.zeile}`);
    }
    // der Blickpunkt ohne Werk hinter der Kante des Reliefs (Felswand C14, Pose 1560 73,56 300 → Punkt 49,12 m, Gelände in 39,94 m):
    // GRÜN, gemeldet; dasselbe an einem genannten Werk (Wolf) und hinter einem Satz bleibt ROT
    for (const [name, z, soll] of [
        ["Blickziel hinter Gelände", { name: "Blickziel", frei: false, vor: "Gelände", vorAbstand: 39.94, abstand: 49.12 }, true],
        ["Blickziel am Punkt hinter Gelände", { name: "Blickziel am Punkt 1", frei: false, vor: "an Punkt 1 Gelände", vorAbstand: 37.81 }, true], // prettier-ignore
        ["Wolf hinter Gelände", { frei: false, vor: "Gelände", vorAbstand: 3.1 }, false],
        ["Blickziel hinter Satz", { name: "Blickziel", frei: false, vor: "Satz oder Gelände", vorAbstand: 24.2 }, false],
        ["Blickziel hinter Fels", { name: "Blickziel", frei: false, vor: "Natur stein_block", vorAbstand: 3.1 }, false],
        // (platz51) der Satellit über dem Fluss: „Blickziel verdeckt von wasser in 1158 m“ — das Wasser ist die Szene; ein Werk hinter Wasser bleibt ROT
        ["Blickziel hinter Wasser", { name: "Blickziel", frei: false, vor: "wasser", vorAbstand: 1158, abstand: 1160 }, true],
        ["Wolf hinter Wasser", { frei: false, vor: "wasser", vorAbstand: 3.1 }, false],
    ]) {
        const m = gesund();
        Object.assign(m.ziel, z);
        const u = abnahmeUrteil(m, SCHWELLEN);
        if (u.ok !== soll) v.push(`${name}: ${u.ok ? "GRÜN" : "ROT"}, Soll ${soll ? "GRÜN" : "ROT"} — ${u.zeile}`);
        else if (soll && !u.zeile.includes(`das ${/Wasser/.test(name) ? "Wasser" : "Gelände"} ist die Szene`)) v.push(`${name}: GRÜN ohne Meldung — ${u.zeile}`);
    }
    // DAS AUGE ÜBER DEM BODEN (A112): 1,7 m über dem Gelände (DIN 33402-2) und die Höhle (Luft am Auge) sind GRÜN, gemeldet
    for (const [name, a, wort] of [
        ["Auge 1,7 m über dem Boden", { augeUeberBoden: 1.7, boden: 0.3, bodenQuelle: "gezeichnet", imFels: false, unterWasser: 0 }, "Auge 1.7 m über dem Boden"], // prettier-ignore
        ["Auge in der Höhle", { augeUeberBoden: -5, boden: 7, bodenQuelle: "gesetz", imFels: false, unterWasser: 0 }, "(Höhle: Luft am Auge)"], // prettier-ignore
    ]) {
        const m = gesund();
        Object.assign(m.pose, a);
        const u = abnahmeUrteil(m, SCHWELLEN);
        if (!u.ok) v.push(`${name}: fälschlich ROT — ${u.zeile}`);
        else if (!u.zeile.includes(wort)) v.push(`${name}: GRÜN ohne Meldung „${wort}“ — ${u.zeile}`);
    }
    const schwarz = new Uint8Array(W * H * 4);
    const weiss = new Uint8Array(W * H * 4).fill(255);
    const flach = new Uint8Array(W * H * 4).fill(128);
    const faelle = [
        [
            "Kamera im Laub",
            (m) =>
                (m.sicht = { radius: 2, deckung: 0.61, taeter: { "Laub baum_tanne": 0.58, "Rinde baum_tanne": 0.03 } }),
            "sicht.deckung",
            "Laub baum_tanne",
        ],
        [
            "Ziel hinter Fels",
            (m) => Object.assign(m.ziel, { frei: false, vor: "Natur stein_block", vorAbstand: 3.1 }),
            "ziel.frei",
            "Natur stein_block",
        ],
        // DER LEIB UND DAS LAUB (w27-ort-pose-voll): Laub vor dem Fuß des Ziels bleibt ROT beim Namen — auch wenn daneben ein Leib
        // stand (die Punkte nur hinter Leibern sind frei, der Verdecker ist der andere)
        [
            "Ziel hinter Laub, ein Leib daneben",
            (m) =>
                Object.assign(m.ziel, {
                    frei: false,
                    vor: "an Punkt 1 Laub baum_kiefer",
                    vorAbstand: 3.73,
                    leiber: { n: 1, naechster: 3.2, name: "Leib bewohner" },
                }),
            "ziel.frei",
            "verdeckt von an Punkt 1 Laub baum_kiefer in 3.73 m",
        ],
        [
            "Kuppe im Vordergrund",
            (m) =>
                (m.sicht.vordergrund = {
                    radius: 3.1,
                    deckung: 0.36,
                    taeter: { Gelände: 0.33, "Laub baum_eiche": 0.03 },
                }),
            "sicht.vordergrund.deckung",
            "Vordergrund 36.0 % näher als 3.1 m (der halbe Ziel-Abstand): Gelände 33.0 %",
        ],
        // ohne die Tiefe des Schusses (kamera-nah `o.ziel.tiefe`) ist `frei` ungemessen: kein Bild, kein Urteil über das Ziel
        ["Ziel ohne Bild", (m) => (m.ziel.frei = null), "ziel.frei", "ziel.frei ungemessen"],
        [
            "Ziel außerhalb",
            (m) => Object.assign(m.ziel, { imBild: false, ndc: [1.4, 0.2] }),
            "ziel.imBild",
            "nicht im Bild",
        ],
        [
            "Ziel ungezeichnet (der Baum ist nicht gebaut)",
            (m) => Object.assign(m.ziel, { gestalt: ["baum_birke 12 UNGEZEICHNET"], gezeichnet: false }),
            "ziel.gezeichnet",
            "nicht gezeichnet: baum_birke 12 UNGEZEICHNET",
        ],
        ["Schwarzbild", (m) => (m.bild = bildMasse(schwarz, W, H)), "bild.mittel", "bild.mittel"],
        ["Weißbild", (m) => (m.bild = bildMasse(weiss, W, H)), "bild.weiss", "bild.weiss"],
        ["Flachbild", (m) => (m.bild = bildMasse(flach, W, H)), "bild.sigma", "bild.sigma"],
        [
            "fremder Stand (keine Version)",
            (m) => (m.stand = { version: null, sha: null }),
            "stand.version",
            "stand.version ungemessen",
        ],
        ["Bühne ungemessen", (m) => delete m.buehne, "buehne.wetter", "buehne.wetter ungemessen"],
        ["Sicht ungemessen (null)", (m) => (m.sicht = null), "sicht.deckung", "sicht.deckung ungemessen"],
        // DIE LINSE IM BAU (auge-taeter): der Fensterflügel von haus_provenzalisch #70 in 0,12 m (1,0 % des Schirms) ist ROT beim Namen
        [
            "Linse im Bau (der Schweber der Stadt)",
            (m) => (m.sicht.bauNah = { d: 0.12, name: "haus_provenzalisch", deckung: 0.01 }),
            "sicht.bauNah.d",
            "Linse im Bau: haus_provenzalisch in 0.12 m",
        ],
        ["Gerät ungemessen", (m) => (m.geraet = {}), "geraet.backend", "geraet.backend ungemessen"],
        // DAS AUGE UNTER DEM BODEN (A112): die Pose 13 45 0 von ee2d65376e — Auge y 45, gezeichneter Boden bei y 133, im Fels
        [
            "Auge unter dem Boden (Pose 13 45 0)",
            (m) => Object.assign(m.pose, { kamera: [13, 45, 0], augeUeberBoden: -88, boden: 133, bodenQuelle: "gezeichnet", imFels: true, unterWasser: 0 }), // prettier-ignore
            "pose.augeUeberBoden",
            "Auge 88.0 m unter dem Boden (Auge y 45.0, Boden bei y 133",
        ],
        [
            "Auge unter dem Wasser",
            (m) => Object.assign(m.pose, { augeUeberBoden: 1.2, boden: 0.8, bodenQuelle: "gezeichnet", imFels: false, unterWasser: 2.5 }), // prettier-ignore
            "pose.unterWasser",
            "Auge 2.5 m unter dem Wasser",
        ],
    ];
    // DIE TÜR VOR DEM BILD (A134, platz3 23:04 an :4851): dieselbe Regel verweigert Auge y 45 bei Boden y 91,05 — die Höhle und
    // 1,7 m darüber gehen durch
    for (const [name, a, y, soll] of [
        ["Tür: Auge y 45 im Fels", { augeUeberBoden: -46.05, boden: 91.05, bodenQuelle: "gesetz", imFels: true }, 45, "Auge 46.0 m unter dem Boden (Auge y 45.0, Boden bei y 91.05 gesetz)"], // prettier-ignore
        ["Tür: Höhle", { augeUeberBoden: -5, boden: 7, bodenQuelle: "gesetz", imFels: false }, 2, null],
        ["Tür: 1,7 m darüber", { augeUeberBoden: 1.7, boden: 0.3, bodenQuelle: "gezeichnet", imFels: true }, 2, null],
        ["Tür: Boden ungemessen", { augeUeberBoden: null }, 2, null],
    ]) {
        const g = augeUnterBoden(a, y);
        if (g !== soll) v.push(`${name}: ${JSON.stringify(g)} statt ${JSON.stringify(soll)}`);
    }
    for (const [name, fn, feld, wort] of faelle) {
        const m = gesund();
        fn(m);
        const u = abnahmeUrteil(m, SCHWELLEN);
        const r = u.rot.find((x) => x.feld === feld);
        if (u.ok || !r) v.push(`${name}: nicht ROT an ${feld} — ${u.zeile}`);
        else if (!u.zeile.includes(wort)) v.push(`${name}: ROT ohne Namen „${wort}" — ${u.zeile}`);
    }
    // DER BEWOHNER AM PLATZ (w28-ziel-plan): 3,3 % Leib 2,6 m vor der Linse (das Dorf am Mittag, GTX 1050) neben dem freien
    // Blickziel ist Szene — GRÜN, gemeldet; derselbe Leib vor der Linse über den Vordergrund (30 %) ist ROT beim Namen
    const amPlatz = (d) => ({ radius: 2.6, deckung: d + 0.02, taeter: { "Leib bewohner": d, "Laub baum_eiche": 0.02 }, leib: { deckung: d, taeter: { "Leib bewohner": d } } }); // prettier-ignore
    {
        const m = gesund();
        m.sicht.vordergrund = amPlatz(0.033);
        const u = abnahmeUrteil(m, SCHWELLEN);
        const wort = "Leib im Vordergrund 3.3 % (Leib bewohner 3.3 %)";
        if (!u.ok) v.push(`Bewohner neben dem Blickziel: fälschlich ROT — ${u.zeile}`);
        else if (!u.zeile.includes(wort)) v.push(`Bewohner neben dem Blickziel: GRÜN ohne Meldung „${wort}" — ${u.zeile}`);
    }
    {
        const m = gesund();
        m.sicht.vordergrund = amPlatz(0.3);
        const u = abnahmeUrteil(m, SCHWELLEN);
        const r = u.rot.find((x) => x.feld === "sicht.vordergrund.deckung");
        if (u.ok || !r || u.rot.length !== 1) v.push(`Bewohner vor der Linse: nicht ROT allein am Vordergrund — ${u.zeile}`);
        else if (!r.grund.includes("Leib bewohner 30.0 %")) v.push(`Bewohner vor der Linse: ROT ohne Namen — ${u.zeile}`);
    }
    // DER LEIB GANZ (leib-nah-ganz, ausgabe-aufnahme `leiberMessen`): vier Bewohner näher als 6 m mit jedem Teil im Bild sind GRÜN,
    // gemeldet; fehlt einem der Stoff im Bild, ROT beim Namen — Bewohner, Teil, Stoff (stadt-voll an main 6699a813: 4 von 4)
    {
        const m = gesund();
        m.leiber = { nahM: 6, n: 4, halb: 0, teile: 28, ganz: true, fehlt: [] };
        const u = abnahmeUrteil(m, SCHWELLEN);
        const wort = "Leiber näher als 6 m: 4 von 4 ganz (28 Teile)";
        if (!u.ok) v.push(`Leiber ganz: fälschlich ROT — ${u.zeile}`);
        else if (!u.zeile.includes(wort)) v.push(`Leiber ganz: GRÜN ohne Meldung „${wort}" — ${u.zeile}`);
    }
    {
        const m = gesund();
        const teil = "bewohner 57 in 5.57 m: bewohner:leib/stoff (MeshStandardNodeMaterial_724) 0 von 31 Ecken im Bild";
        m.leiber = { nahM: 6, n: 4, halb: 1, teile: 28, ganz: false, fehlt: [teil] };
        const u = abnahmeUrteil(m, SCHWELLEN);
        const r = u.rot.find((x) => x.feld === "leiber.ganz");
        if (u.ok || !r || u.rot.length !== 1) v.push(`Leib halb: nicht ROT allein an leiber.ganz — ${u.zeile}`);
        else if (!r.grund.includes(`Leib halb: 1 von 4 Leibern näher als 6 m ohne ein Teil im Bild — ${teil}`)) v.push(`Leib halb: ROT ohne Namen — ${u.zeile}`); // prettier-ignore
    }
    // ein Leib ALLEIN vor dem Ziel ist GRÜN, beim Namen gemeldet (w27-ort-pose-voll)
    {
        const m = gesund();
        m.ziel.leiber = { n: 1, naechster: 3.76, name: "Leib bewohner" };
        const u = abnahmeUrteil(m, SCHWELLEN);
        const wort = "frei 6.2 m, verdeckt nur von Leibern: 1 Punkt, nächster 3.76 m (Leib bewohner)";
        if (!u.ok) v.push(`Leib allein vor dem Ziel: fälschlich ROT — ${u.zeile}`);
        else if (!u.zeile.includes(wort)) v.push(`Leib allein vor dem Ziel: GRÜN ohne Meldung „${wort}" — ${u.zeile}`);
    }
    // der vakuöse Fall: keine Messung, ein leeres Objekt, ein unbekannter Satz
    if (abnahmeUrteil(null, SCHWELLEN).ok) v.push("vakuös: null ist grün");
    if (abnahmeUrteil({}, SCHWELLEN).ok) v.push("vakuös: {} ist grün");
    if (abnahmeUrteil({ satz: "frei" }, SCHWELLEN).ok) v.push("unbekannter Satz ist grün");
    // der Satz „messung" prüft Stand, Bühne, Gerät — ein Schwarzbild ist dort kein Bruch, ein fehlender Stand schon
    const ms = gesund();
    ms.satz = "messung";
    ms.bild = bildMasse(schwarz, W, H);
    if (!abnahmeUrteil(ms, SCHWELLEN).ok) v.push("messung: Schwarzbild fälschlich ROT");
    ms.stand = null;
    if (abnahmeUrteil(ms, SCHWELLEN).ok) v.push("messung: fehlender Stand ist grün");
    // DIE FIXTURES: die Beweisbilder vom 13.10. — jede fällt ROT mit ihrem erwarteten Grund
    if (fixtureDir) {
        const path = require("path");
        const F = jsonLesen(path.join(fixtureDir, "faelle.json"));
        if (!F.faelle || F.faelle.length < 4) v.push(`Fixtures: ${F.faelle ? F.faelle.length : 0} statt 4 Bilder`);
        for (const f of F.faelle || []) {
            const u = abnahmeUrteil(fixtureMessung(f, fixtureDir), SCHWELLEN);
            if (u.ok) v.push(`Fixture ${f.name}: GRÜN — ${u.zeile}`);
            else
                for (const w of f.erwartet)
                    if (!u.zeile.includes(w)) v.push(`Fixture ${f.name}: ROT ohne „${w}" — ${u.zeile}`);
        }
    }
    return v;
}

// ═══ DIE SOLL-TAFEL (K63, AAAA Schritt 0, Lehre 18 „erst das Soll-Bild, dann die Welle"; spec/abnahme/soll-tafel.json) ═══
//
// DIE sRGB-KURVE (IEC 61966-2-1), EINE für jede Linse (rein, in der Seite global über ABNAHME_INSTALL): `srgbLin` ein Byte
// 0–255 → linear, `linSrgb` linear → 0–1.
const srgbLin = (u) => (u <= 10.31475 ? u / 3294.6 : ((u / 255 + 0.055) / 1.055) ** 2.4);
const linSrgb = (x) => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);
// DIE LUMA (Rec. 709) der drei Kanäle ab Index i (ein Byte-Bild oder ein Tripel), EINE für jede Linse (in der Seite global)
const luma709 = (u, i = 0) => 0.2126 * u[i] + 0.7152 * u[i + 1] + 0.0722 * u[i + 2];
// CIELAB (D65) eines linearen Tripels → [L*, a*, b*], EINE für jede Linse (in der Seite global)
const cielab = (c) => {
    const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : ((24389 / 27) * t + 16) / 116);
    const [x, y, z] = [
        [0.4124, 0.3576, 0.1805, 0.95047],
        [0.2126, 0.7152, 0.0722, 1],
        [0.0193, 0.1192, 0.9505, 1.08883],
    ].map((w) => f((w[0] * c[0] + w[1] * c[1] + w[2] * c[2]) / w[3]));
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
};
// DIE KENNUNG DER KLASSE (w28-kante-mass, lod.K1): welche Klasse ein Pixel des Ausgabe-Bilds zeichnet, ist die KENNUNG der
// vordersten Fläche, nie eine Bild-Differenz. Bis hier teilte die Werkbank nach der Farbe (G gegen O_k, Schwelle 18): Laub vor
// Laub gleicher Farbe fiel aus seiner Klasse (das Fehlen änderte das Pixel nicht), die „Kante" der Tafel-Pose war die
// Kontrast-Grenze im Kronendach und die Maske ein Flickwerk mit Löchern (Radeon, Stamm-nur 430027ee). Jetzt aus der TIEFE des
// Szenen-Passes (`__spiegelDaten`) unter derselben Uhr, derselben TRAA-Folge und Dither-Phase: G die Szene, O_k dieselbe ohne
// die Klasse k, je `n` Bilder ab dem Neubeginn der Folge (die Blende und der Ring der Karte dithern je Bild: die Deckung samt
// Alpha ist ihr zeitliches Mittel, wie das Bild sie zeigt). Ein Tiefe-Pixel gehört in einem Bild der Klasse k, wenn ihr Fehlen
// die Tiefe dort FERNER macht (O_k > G: k ist die vorderste Fläche) — das gilt in jedem Bild für höchstens EINE Klasse, eine
// Farbe dahinter zählt nicht, ein Schatten nicht, eine Wurzel unter dem Boden nicht. `kennZaehl` zählt je Tiefe-Pixel die Bilder
// der Klasse; `kennTeilung` legt jedes Pixel des Ausgabe-Bilds (W × H) auf das Tiefe-Pixel darunter (tw × th, die Skala der
// Szene) und gibt es der Klasse, die dort in mindestens der Hälfte der Bilder vorn steht. `gemischt` nennt je Pixel, ob mehr als
// eine Klasse dort in einem Bild vorn stand (die Farbe des Pixels ist keine Farbe EINER Fläche), `misch` zählt sie.
function kennZaehl(DG, DO) {
    const z = new Uint8Array(DG[0].length);
    for (let f = 0; f < DG.length; f++) {
        const a = DG[f],
            b = DO[f];
        for (let s = 0; s < a.length; s++) if (b[s] > a[s]) z[s]++;
    }
    return z;
}
// DIE VERBORGENE KLASSE BLEIBT VERBORGEN (w28-blueten-bild; rein, in der Seite als `__verborgenHalten`): die Kennung verbirgt eine
// Klasse (`visible` false) und liest die Tiefe über `n` Bilder — der Takt jedes Bilds stempelt aber die Zahl der Senken über den
// EINEN Schreiber `_instanzZahl` (visible = n > 0; die Nah-Streu `_nahStreuBestand` je Takt), und die verborgene Klasse zeichnete
// wieder: ihr Fehlen änderte keine Tiefe, die Maske war blind (luftwasser.K4#1, Radeon 105c9bd3: 96 Blumen gezeichnet, Blüten-Pixel
// 0 an jedem Ort). Solange die Kennung misst, hält der Schreiber jede Senke in `verborgen` unsichtbar; die Rückgabe stellt ihn zurück.
function verborgenHalten(A, verborgen) {
    let K = A;
    while (K && !Object.prototype.hasOwnProperty.call(K, "_instanzZahl")) K = Object.getPrototypeOf(K);
    if (!K) throw new Error("die verborgene Klasse: kein Schreiber `_instanzZahl` am Stamm — die Kennung hielte sie nicht verborgen");
    const alt = K._instanzZahl;
    K._instanzZahl = function (mesh, n) {
        const e = alt.call(this, mesh, n);
        if (verborgen.has(mesh)) mesh.visible = false;
        return e;
    };
    return () => {
        K._instanzZahl = alt;
    };
}
function kennTeilung(Z, n, tw, th, W, H) {
    const teil = new Uint8Array(W * H);
    const gemischt = new Uint8Array(W * H);
    const sx = Int32Array.from({ length: W }, (_, x) => Math.min(tw - 1, Math.floor(((x + 0.5) * tw) / W)));
    let misch = 0;
    for (let y = 0; y < H; y++) {
        const zs = Math.min(th - 1, Math.floor(((y + 0.5) * th) / H)) * tw;
        for (let x = 0; x < W; x++) {
            const s = zs + sx[x],
                p = y * W + x;
            let best = 0,
                bz = 0,
                c = 0;
            for (let k = 0; k < Z.length; k++) {
                const z = Z[k][s];
                if (z > 0) {
                    c++;
                    if (z > bz) [bz, best] = [z, k + 1];
                }
            }
            if (2 * bz >= n) teil[p] = best;
            if (c > 1) (misch++, (gemischt[p] = 1));
        }
    }
    return { teil, misch, gemischt };
}
// DIE WIRKUNGS-TEILUNG (rein, in der Seite als `__wirkungTeilung`): wo das FEHLEN einer Gruppe das Bild ändert (Summe der
// Kanal-Beträge 0–765 über der Schwelle, bei der stärksten) — Wirkung samt Schatten, nie die Kennung einer Klasse: die Sichtung der
// Tiere (zerlege-linse, der Schatten am Boden zählt mit) und das Beweisbild des Stoßes (diag-kollision-bild). Die Abnahme teilt
// nach der Kennung (`kennTeilung`). Das Rauschen zweier gleicher Schüsse (`bildRauschen`), die Tafel bricht über RAUSCHEN_MAX.
const RAUSCHEN_MAX = 0.002;
function wirkungTeilung(G, Os, W, H, t) {
    const teil = new Uint8Array(W * H);
    const gemischt = new Uint8Array(W * H);
    let misch = 0;
    for (let p = 0; p < W * H; p++) {
        const i = p * 4;
        let best = 0,
            bestD = t,
            n = 0;
        for (let k = 0; k < Os.length; k++) {
            const O = Os[k];
            const d = Math.abs(G[i] - O[i]) + Math.abs(G[i + 1] - O[i + 1]) + Math.abs(G[i + 2] - O[i + 2]);
            if (d > t) {
                n++;
                if (d > bestD) {
                    bestD = d;
                    best = k + 1;
                }
            }
        }
        teil[p] = best;
        if (n > 1) (misch++, (gemischt[p] = 1));
    }
    return { teil, misch, gemischt };
}
// Das Rauschen zweier gleicher Schüsse (rein, in der Seite als `__bildRauschen`): Anteil der Pixel über der Schwelle, größter
// Unterschied.
function bildRauschen(A, B, W, H, t) {
    let n = 0,
        max = 0;
    for (let p = 0; p < W * H; p++) {
        const i = p * 4;
        const d = Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]);
        if (d > t) n++;
        if (d > max) max = d;
    }
    return { anteil: +(n / (W * H)).toFixed(6), pixel: n, max };
}
// DIE RINDE DER KARTE IST KEIN LAUB (rein, in der Seite als `__rindeAus`; w28-karte-stamm): die Karte zeichnet ihren Stamm im
// selben Quad wie ihre Krone — die Teilung führte ihn in der Klasse `fimp:<art>:L2`, sein gerader Rand las als Laub-Kante,
// während jede Netz-Stufe ihr Holz als eigenes Mesh führt (Außen). `Z` zählt je Tiefe-Pixel die Bilder, in denen die Karte OHNE
// ihre Texel unter dem Kronen-Fuß ferner liegt als die ganze aus demselben Bake-Gang (`kennZaehl(voll, ohne)`, `werkbank bild
// --klasse`: `karteRinde`) — dort steht die Rinde vorn, nach der Kennung wie die Teilung (w28-kante-mass; bis hier die Farbe
// über der Schwelle). Ein Pixel einer Karten-Klasse (`karte[k]`), dessen Tiefe-Pixel das in mindestens der Hälfte der `n` Bilder
// trägt, ZEIGT Rinde: es verlässt die Klasse (`teil` 0) und ist Außen wie das Holz der Netze. Rückgabe: Rinden-Pixel je Klasse.
function rindeAus(teil, Z, n, tw, th, W, H, karte) {
    const zahl = karte.map(() => 0);
    for (let p = 0; p < W * H; p++) {
        const k = teil[p];
        if (!k || !karte[k - 1]) continue;
        const x = p % W,
            y = (p - x) / W;
        const s = Math.min(th - 1, Math.floor(((y + 0.5) * th) / H)) * tw + Math.min(tw - 1, Math.floor(((x + 0.5) * tw) / W));
        if (2 * Z[s] >= n) {
            teil[p] = 0;
            zahl[k - 1]++;
        }
    }
    return zahl;
}

// Die Spiegel-Treue aus den Summen `sp` = [n, 0, 0, ΣW, ΣW, ΣW·r] der Block-Zeilen (`klassenMasse`; in der Seite global): das mit
// W gewogene Mittel der Zeilen-r, null unter 8 Blöcken oder ohne Gewicht.
function spiegelPearson(sp) {
    return sp[0] >= 8 && sp[3] > 1e-9 ? sp[5] / sp[3] : null;
}

// DIE ACHSE DES SPIEGELS (A13, rein, in der Seite global): je Wasser-Pixel (Maske m) das Pixel, das ein idealer Spiegel dort zeigt,
// aus Tiefe (`s.tiefe` NDC-z, `tw` × `th`, ≥ 0,99999 Himmel) und Kamera (`vp`, `ivp`, `auge`) der Aufnahme: jedes andere Pixel über
// y_w (Median der Wasser-Höhe; der Himmel 10⁷ m fern) gespiegelt und projiziert, das nächste Spiegel-Bild gewinnt — die Achse liegt
// am Fuß jeder Gestalt, nie an der Wasser-Kante der Spalte (bis A13 maß dort selbst ein idealer Spiegel 0,16).
// DIE EBENE (material.K4): trägt `s.normale` (Einheits-Vektor, zum Auge), spiegelt die Achse an der Ebene n · P = Median über
// die Maske — die Scheibe eines Fensters wie die Fläche des Sees (ohne sie n = oben, y_w wie bisher).
function spiegelPartner(m, W, H, s) {
    const { tiefe, tw, th, vp: M, ivp: I, auge: C } = s;
    const n = s.normale || [0, 1, 0];
    const P = new Float32Array(W * H * 3),
        ys = [];
    const hoch = (p) => n[0] * P[p * 3] + n[1] * P[p * 3 + 1] + n[2] * P[p * 3 + 2];
    for (let p = 0; p < W * H; p++) {
        const x = p % W,
            y = (p - x) / W;
        const v = [
            ((x + 0.5) / W) * 2 - 1,
            1 - ((y + 0.5) / H) * 2,
            tiefe[((((y + 0.5) * th) / H) | 0) * tw + ((((x + 0.5) * tw) / W) | 0)],
        ];
        const w = I[3] * v[0] + I[7] * v[1] + I[11] * v[2] + I[15];
        for (let k = 0; k < 3; k++) P[p * 3 + k] = (I[k] * v[0] + I[k + 4] * v[1] + I[k + 8] * v[2] + I[k + 12]) / w;
        if (v[2] >= 0.99999) for (let k = 0; k < 3; k++) P[p * 3 + k] = C[k] + (P[p * 3 + k] - C[k]) * 1e4;
        if (m[p] === 1) ys.push(hoch(p));
    }
    const yw = rang(ys.sort(aufsteigend));
    const partner = new Int32Array(W * H).fill(-1),
        nah = new Float32Array(W * H).fill(Infinity);
    for (let p = 0; p < W * H; p++) {
        const h = hoch(p),
            q = [0, 1, 2].map((k) => P[p * 3 + k] - 2 * (h - yw) * n[k]),
            w = M[3] * q[0] + M[7] * q[1] + M[11] * q[2] + M[15];
        if (m[p] === 1 || !(h > yw) || !(w > 0)) continue;
        const x = ((((M[0] * q[0] + M[4] * q[1] + M[8] * q[2] + M[12]) / w + 1) / 2) * W) | 0,
            y = (((1 - (M[1] * q[0] + M[5] * q[1] + M[9] * q[2] + M[13]) / w) / 2) * H) | 0,
            z = y * W + x;
        if (x >= 0 && y >= 0 && x < W && y < H && m[z] === 1 && w <= nah[z]) ((nah[z] = w), (partner[z] = p));
    }
    return { partner, yw, P };
}

// DIE TIEFE DER AUFNAHME (A13, `__spiegelDaten` gleich nach dem Schuss): die Szenen-Tiefe samt Wasser (depth24plus kopiert WebGPU
// nie: ein Compute-Gang liest sie in einen Puffer, der danach geht, `_gpuAbschied`) und die Kamera des Schusses; `punkt(i)` ist der
// Welt-Punkt des Tiefe-Pixels i (null: der Himmel) — die EINE Rückrechnung für den Arm, die Böe und das Ziel der Abnahme.
function spiegelDaten() {
    return (async () => {
        const S = window.THREE.TSL,
            cam = r.state.camera;
        const q = r.state.scenePass.getTextureNode("depth").value,
            [tw, th] = [q.image.width, q.image.height],
            a = S.instancedArray(tw * th, "float"),
            i = S.instanceIndex;
        r.state.renderer.compute(
            S.Fn(() => a.element(i).assign(S.texture(q).load(S.ivec2(S.int(i.mod(tw)), S.int(i.div(tw)))).r))().compute(
                tw * th
            )
        );
        const tiefe = new Float32Array(await window.__pufferLesen(a.value, "spiegelDaten Tiefe"));
        r._gpuAbschied(a.value);
        cam.updateMatrixWorld(true);
        const T = window.THREE,
            vp = new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse),
            ivp = vp.clone().invert();
        const punkt = (j) => (tiefe[j] < 0.99999 ? new T.Vector3((2 * (j % tw) + 1) / tw - 1, 1 - (2 * Math.floor(j / tw) + 1) / th, tiefe[j]).applyMatrix4(ivp) : null); // prettier-ignore
        return {
            tiefe,
            tw,
            th,
            vp: vp.elements,
            ivp: ivp.elements,
            auge: new T.Vector3().setFromMatrixPosition(cam.matrixWorld).toArray(),
            punkt,
        };
    })();
}

// DAS URTEIL DER ARMLÄNGE (material.K2 Staffel 1, `werkbank bild --arm` → `klasse.urteil`): POSE — die Klasse steht im Ausgabe-Bild und
// die Tiefe der Bildmitte trägt die Armlänge (≤ 1,5 × Soll + 0,1 m); MIKRO — je Teil-Klasse ein Korn, das der Pixel TRÄGT: glatte
// Blöcke ≤ 10 % (beim Namen mit dem Anteil im Dunkel, `glattDunkel`) und KEIN PIXEL-RAUSCHEN — die Schachbrett-Energie höchstens
// `MIKRO.rausch` der Gradient-Energie (ein lesbarer Stein von 4–12 Pixeln 0,02–0,08, Korn mit 4,5 Pixeln Periode 0,10; je Pixel ein
// eigener Ton — weißes Rauschen 0,33, Korn mit 1,5–2 Pixeln Periode 0,17–0,22, ein Stein von 2,5 Pixeln 0,19, das Raster 1). Bis
// w28-stadt-grund verlangte es nyquist ≥ 0,15: die Linse belohnte das Rauschen, das sie verbieten sollte (Augen-Karte 11.11. §1F —
// das Schachbrett hieß im Selbsttest grün). Rückgabe: die Befunde beim Namen, leer = grün.
const MIKRO = Object.freeze({ rausch: 0.12, glatt: 0.1 });
const armUrteil = ({ ausdruck: x, arm: a, klassen: k }) =>
    (Object.keys(k).length && a.ist > 0 && a.ist <= 1.5 * a.soll + 0.1
        ? []
        : [`POSE ${x}: ${Object.keys(k).length} im Bild, Mitte ${a.ist} m`]
    ).concat(
        Object.entries(k)
            .filter(([, m]) => !(m.nyquist <= MIKRO.rausch && m.glatt <= MIKRO.glatt))
            .map(
                ([n, m]) =>
                    `MIKRO ${n}: ${m.nyquist > MIKRO.rausch ? "Pixel-Rauschen" : "kein Korn"} — nyquist ${m.nyquist} glatt ${m.glatt} dunkel ${m.glattDunkel}`
            )
    );

// DIE KLASSEN-MASSE (rein, in der Seite als `__klassenMasse`): was das Bild F auf den Pixeln der Maske m zeigt (Luma = Rec. 709
// auf den sRGB-Werten 0–255, wie `bildMasse`):
//   luma          Mittel der Luma auf der Klasse (deckung, kontrast, nyquist, silhouette, deckungUnten fielen mit A13: kein Leser)
//   glatt/nyquist/beta  das Mikro-Detail je 8×8-Block (s. DAS MIKRO-DETAIL unten)
//   weiss/wt      Anteil und Zahl der Pixel, die als Weiß lesen statt als Farbe (s. MILCHWEISS unten)
//   kante/kr      die Geradheit des Umrisses gegen das Außen (s. DIE KANTE DER SILHOUETTE unten) und die Zahl seiner Pixel
//   inseln/frei   die Flecken der Klasse, die ohne Leib vor dem Himmel schweben (s. DIE FREIE INSEL unten), und ihr Pixel-Anteil
function klassenMasse(F, m, W, H, aussen, ohne, spiegel) {
    const L = new Float32Array(W * H);
    for (let p = 0; p < W * H; p++) L[p] = luma709(F, p * 4);
    let n = 0,
        s = 0;
    for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
            const p = y * W + x;
            if (m[p] !== 1) continue;
            n++;
            s += L[p];
        }
    // ZWEITON (K63-n2, das Dither-Raster): je Fenster 8×8 (Schritt 4), in dem die Klasse ≥ ¼ der Pixel trägt, das BILD (nicht
    // die Maske — ein Raster über dem Himmel zeigt die Klasse nur auf jedem zweiten Pixel): Kontrast p90 − p10 ≥ 40, höchstens
    // 20 % Zwischentöne (|L − Mitte| < ¼ Kontrast) und Wechsel über die Mitte in BEIDEN Achsen an ≥ 30 % der Nachbar-Paare →
    // die Klassen-Pixel des Fensters sind Raster. Eine Kante wechselt einmal je Zeile, ein Halm nur quer, eine aufgelöste
    // Alpha-Kante trägt Zwischentöne; ein Muster aus zwei Tönen im Pixel-Takt ist das sichtbare Dither (Prüfer K63 R2).
    // DER WECHSEL AN DER KLASSE (laub-kante-5): ein Wechsel zählt nur, wo eines der zwei Nachbar-Pixel der Klasse gehört — das
    // Raster über dem Himmel wechselt an jedem Paar mit ihr, das Raster eines FREMDEN Teils neben ihr (die Halm-Spitzen der
    // Wiese unter dem Kronen-Fuß des Waldmantels, Tafel-Pose: fimp:fichte · tanne · strauch zweiton 0,0007 · 0,0005 · 0,0059 in
    // Fenstern, deren Klassen-Pixel EINEN Ton tragen) ist nicht ihres
    const zmark = new Uint8Array(W * H);
    const zw = new Float32Array(64),
        zk = new Uint8Array(64);
    for (let y0 = 0; y0 + 8 <= H; y0 += 4)
        for (let x0 = 0; x0 + 8 <= W; x0 += 4) {
            let c = 0;
            for (let j = 0; j < 8; j++)
                for (let i = 0; i < 8; i++) {
                    const p = (y0 + j) * W + x0 + i;
                    if (m[p] === 1) c++;
                    zw[j * 8 + i] = L[p];
                    zk[j * 8 + i] = m[p] === 1 ? 1 : 0;
                }
            if (c < 16) continue;
            const so = zw.slice().sort();
            const lo = so[6],
                hi = so[57],
                kz = hi - lo;
            if (kz < 40) continue;
            const mid = (lo + hi) / 2;
            let zz = 0,
                tx = 0,
                ty = 0;
            for (let j = 0; j < 8; j++)
                for (let i = 0; i < 8; i++) {
                    const w0 = zw[j * 8 + i];
                    if (Math.abs(w0 - mid) < 0.25 * kz) zz++;
                    const q = j * 8 + i;
                    if (i < 7 && (zk[q] | zk[q + 1]) && w0 > mid !== zw[q + 1] > mid) tx++;
                    if (j < 7 && (zk[q] | zk[q + 8]) && w0 > mid !== zw[q + 8] > mid) ty++;
                }
            if (tx / 56 >= 0.3 && ty / 56 >= 0.3 && zz / 64 <= 0.2)
                for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) zmark[(y0 + j) * W + x0 + i] = 1;
        }
    let zt = 0;
    for (let p = 0; p < W * H; p++) if (m[p] === 1 && zmark[p]) zt++;
    // MILCHWEISS (K63-n4, die weiße Tafel): ein Pixel, das als Weiß liest statt als Farbe — ausgebrannt (Y > 240) oder unbunt
    // und hell (CIELAB D65 aus den linearisierten sRGB-Werten: C*ab < 5, zwei eben merkliche Unterschiede ΔE*ab 2,3 vom Grau,
    // Mahy et al. 1994; L* ≥ 50, heller als die 18-%-Karte)
    // DIE BUNTHEIT (D8, `oeffnungBunt`): je Pixel der Klasse C*ab im selben CIELAB — ihr Mittel `bunt` (ein Ziel in der Öffnung
    // trägt Farbe, Milch, Nebel und Grau lesen ≈ 0)
    // DIE MILCH DES FILMS (D8): trägt der Aufruf das Bild derselben Pose OHNE den Film (`ohne`, die Membran zeigt nur ihr Ziel —
    // `__membranOhneFilm`), zählt ein Pixel nur, wenn es weiß liest UND sein Ziel nicht: Milch ist, was der Film dem Ziel
    // hinzufügt; ein blasses Ziel (der helle Grund des Fachwerk-Studios) ist das Ziel, nicht Milch (`wtZiel` zählt es). Dieselbe
    // Regel liest beide Bilder.
    let wt = 0,
        wtZiel = 0,
        cs = 0;
    let cab = 0;
    const weissIn = (U, p) => {
        const [L, a, b] = cielab([0, 1, 2].map((k) => srgbLin(U[p * 4 + k])));
        cab = Math.hypot(a, b);
        if (luma709(U, p * 4) > 240) return true;
        return L >= 50 && cab < 5;
    };
    for (let p = 0; p < W * H; p++) {
        if (m[p] !== 1) continue;
        const w = weissIn(F, p);
        cs += cab;
        if (!w) continue;
        if (ohne && weissIn(ohne, p)) wtZiel++;
        else wt++;
    }
    // DIE KANTE DER SILHOUETTE: je Rand-Pixel der Klasse,
    // das ans Außen grenzt (`aussen`: kein gemessener Teil — Himmel, Boden, Holz; ohne `aussen` jedes Pixel außerhalb der
    // Klasse), die Kohärenz des Struktur-Tensors der geglätteten Maske (Gauß σ 2 px, Fenster 17 × 17 px):
    // ((Jxx − Jyy)² + 4 Jxy²) / (Jxx + Jyy)² — die gerade Kante einer Karte → 1, ein Umriss aus Blättern, Zweigen und Lücken
    // → klein. `kante` ist das Mittel über den Rand, `kr` die Zahl seiner Pixel (die Tafel fasst Teil-Klassen über sie).
    // DER STRICH IM INNEREN (haar.K1/K2, Fell und Haar): derselbe Tensor auf der LUMA des Bilds, je Pixel, dessen Fenster ganz
    // in der Klasse liegt — Σ √((Jxx − Jyy)² + 4 Jxy²) / Σ (Jxx + Jyy), die Kohärenz nach der Energie gewogen: Strähnen und
    // Fell-Strich, die gleich laufen → groß, eine glatte Schale oder Rauschen → klein (die Fläche trägt keine Energie).
    // `strich` dieses Mittel, `si` die Zahl der inneren Pixel.
    const sa = spiegel ? spiegelPartner(m, W, H, spiegel) : null;
    let kr = 0,
        ks = 0,
        si = 0,
        sz = 0,
        sn = 0;
    {
        const sig = 2,
            R = 6,
            r = 8,
            pad = R + r + 2;
        let bx0 = W,
            by0 = H,
            bx1 = -1,
            by1 = -1;
        for (let y = 0; y < H; y++)
            for (let x = 0; x < W; x++)
                if (m[y * W + x] === 1) {
                    if (x < bx0) bx0 = x;
                    if (x > bx1) bx1 = x;
                    if (y < by0) by0 = y;
                    if (y > by1) by1 = y;
                }
        if (bx1 >= 0) {
            const x0 = Math.max(0, bx0 - pad),
                y0 = Math.max(0, by0 - pad),
                w = Math.min(W - 1, bx1 + pad) - x0 + 1,
                h = Math.min(H - 1, by1 + pad) - y0 + 1;
            const gk = [];
            let gs = 0;
            for (let i = -R; i <= R; i++) {
                gk.push(Math.exp((-i * i) / (2 * sig * sig)));
                gs += gk[i + R];
            }
            for (let i = 0; i < gk.length; i++) gk[i] /= gs;
            const t = new Float32Array(w * h),
                sm = new Float32Array(w * h),
                lu = new Float32Array(w * h),
                w1 = w + 1;
            for (let y = 0; y < h; y++)
                for (let x = 0; x < w; x++) {
                    let a = 0;
                    for (let i = -R; i <= R; i++) {
                        const xx = Math.min(w - 1, Math.max(0, x + i));
                        a += gk[i + R] * (m[(y0 + y) * W + x0 + xx] === 1 ? 1 : 0);
                    }
                    t[y * w + x] = a;
                    lu[y * w + x] = L[(y0 + y) * W + x0 + x];
                }
            for (let y = 0; y < h; y++)
                for (let x = 0; x < w; x++) {
                    let a = 0;
                    for (let i = -R; i <= R; i++) a += gk[i + R] * t[Math.min(h - 1, Math.max(0, y + i)) * w + x];
                    sm[y * w + x] = a;
                }
            // DER TENSOR eines Felds f (w × h): die Summen-Tafeln seiner Teile gx², gy², gx·gy und der Maske (das Fenster in O(1));
            // `J(x, y)` → [Jxx, Jyy, Jxy, Pixel der Klasse] im Fenster 17 × 17 um das Pixel
            const tensor = (f) => {
                const S = [0, 1, 2, 3].map(() => new Float64Array(w1 * (h + 1))),
                    J = new Float64Array(4);
                for (let y = 0; y < h; y++)
                    for (let x = 0; x < w; x++) {
                        const p = y * w + x,
                            q = (y + 1) * w1 + x + 1;
                        J[0] = x > 0 && x < w - 1 ? (f[p + 1] - f[p - 1]) / 2 : 0;
                        J[1] = y > 0 && y < h - 1 ? (f[p + w] - f[p - w]) / 2 : 0;
                        [J[2], J[3]] = [J[0] * J[1], m[(y0 + y) * W + x0 + x] === 1 ? 1 : 0];
                        [J[0], J[1]] = [J[0] * J[0], J[1] * J[1]];
                        for (let k = 0; k < 4; k++) S[k][q] = J[k] + S[k][q - 1] + S[k][q - w1] - S[k][q - w1 - 1];
                    }
                return (x, y) => {
                    const a0 = Math.max(0, x - r),
                        a1 = Math.min(w - 1, x + r),
                        b0 = Math.max(0, y - r),
                        b1 = Math.min(h - 1, y + r);
                    for (let k = 0; k < 4; k++)
                        J[k] =
                            S[k][(b1 + 1) * w1 + a1 + 1] -
                            S[k][b0 * w1 + a1 + 1] -
                            S[k][(b1 + 1) * w1 + a0] +
                            S[k][b0 * w1 + a0];
                    return J;
                };
            };
            const Jm = tensor(sm),
                Jl = tensor(lu);
            // DAS AUSSEN HINTER DER KLASSE (w24-strauch-saum): trägt der Aufruf die Tiefe der Aufnahme (`spiegel`), zählt ein Außen nur,
            // wenn es nicht klar VOR der Klasse liegt (≥ 0,9 ihrer Ferne; der Himmel ∞) — wo Gras, Weg oder Stamm sie von vorn
            // verdecken, ist der Rand deren Umriss, nie ihre Silhouette (die REF misst gegen den Himmel, der stets dahinter liegt;
            // Tafel-Pose, GTX 8505ae41: 43 % des Strauch-Rands grenzten unten an die Halme der Nah-Wiese vor ihm). Die Ferne liest
            // das Außen einen Pixel weiter draußen, die Klasse einen weiter drinnen (`weite` aus den Welt-Punkten der EINEN Rückrechnung
            // `spiegelPartner`, der Himmel 10⁴-fach fern; jenseits des Bilds zählt der Rand)
            const weite = (x, y) => Math.hypot(...spiegel.auge.map((c, k) => sa.P[(y * W + x) * 3 + k] - c));
            const aus = (x, y, dx, dy) =>
                x >= 0 && y >= 0 && x < W && y < H && m[y * W + x] !== 1 && (!aussen || aussen[y * W + x] === 1) &&
                !(sa && weite(x + dx, y + dy) < 0.9 * weite(x - 2 * dx, y - 2 * dy)); // prettier-ignore
            for (let y = Math.max(1, by0); y <= Math.min(H - 2, by1); y++)
                for (let x = Math.max(1, bx0); x <= Math.min(W - 2, bx1); x++) {
                    if (m[y * W + x] !== 1) continue;
                    const [lx, ly] = [x - x0, y - y0];
                    const [lxx, lyy, lxy, n2] = Jl(lx, ly);
                    if (n2 === (2 * r + 1) ** 2 && lxx + lyy > 1e-12)
                        [si, sz, sn] = [si + 1, sz + Math.sqrt((lxx - lyy) ** 2 + 4 * lxy * lxy), sn + lxx + lyy];
                    if (!(aus(x - 1, y, -1, 0) || aus(x + 1, y, 1, 0) || aus(x, y - 1, 0, -1) || aus(x, y + 1, 0, 1)))
                        continue;
                    const [jxx, jyy, jxy] = Jm(lx, ly);
                    const tr = jxx + jyy;
                    if (!(tr > 1e-12)) continue;
                    kr++;
                    ks += ((jxx - jyy) * (jxx - jyy) + 4 * jxy * jxy) / (tr * tr);
                }
        }
    }
    // DIE FREIE INSEL (w28-laub-deckung, lod.K1): die Kante allein belohnt Zerfall — Flecken, die ohne Krone vor dem Himmel
    // schweben, tragen runde, kurze Ränder und senken ihr Mittel (Radeon, main b1531071: der Saum der Karte streute Scheiben bis
    // 24 Texel um jede Krone, laub-kante GRÜN). Ein ZUSAMMENHANG ist, was im gemessenen Teil des Bilds (`aussen` 0, ohne `aussen`
    // die Klasse) über höchstens einen Pixel Lücke aneinander hängt (Fenster 5 × 5: die Schwelle der Teilung reißt keinen Zweig
    // ab). Er ist GETRAGEN, wenn drei Pixel jenseits seines Rands der Bildrand liegt oder ein Außen in seiner eigenen Ferne
    // (die Tiefe der Aufnahme `spiegel`: Boden, Stamm, Bau höchstens doppelt so fern wie sein nächster Pixel — der Himmel und
    // der Hang dahinter tragen nichts, und ein Fleck, dessen eigene Tiefe der Himmel ist, hängt an nichts: die Scheiben des
    // Saums schreiben keine; ohne Tiefe trägt nur der Bildrand), und der größte Zusammenhang der Klasse trägt immer
    // (ihr Leib). Jeder andere ist eine freie Insel: `inseln` ihre Zahl, `frei` der Anteil der Klassen-Pixel in ihnen.
    let fi = 0,
        fp = 0;
    {
        const U = (p) => (aussen ? aussen[p] !== 1 : m[p] === 1);
        const fern = (p, x = p % W, y = (p - x) / W) =>
            spiegel.tiefe[((((y + 0.5) * spiegel.th) / H) | 0) * spiegel.tw + ((((x + 0.5) * spiegel.tw) / W) | 0)] >=
            0.99999
                ? Infinity
                : Math.hypot(
                      sa.P[p * 3] - spiegel.auge[0],
                      sa.P[p * 3 + 1] - spiegel.auge[1],
                      sa.P[p * 3 + 2] - spiegel.auge[2]
                  );
        const marke = new Uint8Array(W * H),
            stapel = new Int32Array(W * H),
            teile = [];
        for (let p0 = 0; p0 < W * H; p0++) {
            if (m[p0] !== 1 || marke[p0]) continue;
            // Pixel, Pixel der Klasse, am Bildrand, die eigene Nähe, die Nähe des Außen am Fühler
            let [nu, nk, rand, nah, halt, oben] = [0, 0, false, Infinity, Infinity, 0];
            marke[p0] = 1;
            stapel[oben++] = p0;
            while (oben) {
                const p = stapel[--oben],
                    x = p % W,
                    y = (p - x) / W;
                nu++;
                if (m[p] === 1) nk++;
                if (sa) nah = Math.min(nah, fern(p));
                for (let dy = -2; dy <= 2; dy++)
                    for (let dx = -2; dx <= 2; dx++) {
                        const [xx, yy] = [x + dx, y + dy],
                            q = yy * W + xx;
                        if (xx < 0 || yy < 0 || xx >= W || yy >= H || marke[q] || !U(q)) continue;
                        marke[q] = 1;
                        stapel[oben++] = q;
                    }
                // der Fühler: drei Pixel weiter in den acht Richtungen, und was dort trägt, steht auch nach sechs (ein Stamm, der
                // Boden — nie der Hof der eigenen Tiefe um den Fleck: die Tiefe der Aufnahme ist gröber als ihr Bild)
                for (let d = 0; d < 9 && !rand; d++) {
                    if (d === 4) continue;
                    const [ex, ey] = [(d % 3) - 1, ((d / 3) | 0) - 1],
                        [xx, yy, x2, y2] = [x + 3 * ex, y + 3 * ey, x + 6 * ex, y + 6 * ey];
                    if (xx < 0 || yy < 0 || xx >= W || yy >= H) rand = true;
                    else if (
                        sa &&
                        !U(yy * W + xx) &&
                        (x2 < 0 || y2 < 0 || x2 >= W || y2 >= H || fern(y2 * W + x2) < Infinity)
                    )
                        halt = Math.min(halt, fern(yy * W + xx));
                }
            }
            teile.push([nu, nk, rand || (sa !== null && halt < Infinity && halt <= 2 * nah)]);
        }
        const leib = teile.reduce((a, t) => Math.max(a, t[0]), 0);
        for (const [nu, nk, traegt] of teile) if (!traegt && nu < leib) (fi++, (fp += nk));
    }
    // DIE SPIEGEL-TREUE (D10, Nordstern §4.1): je 8×8-Block ganz im Wasser das Luma-Mittel gegen das seiner Partner (`spiegelPartner`
    // aus der Tiefe der Aufnahme `spiegel`; ein Block zählt mit der Hälfte seiner Pixel), Pearson r JE BLOCK-ZEILE mit dem Gewicht
    // Σb² (`sp`): Fresnel und Himmels-Verlauf hängen an der Zeile, der Spiegel steht längs ihr. Ohne Tiefe null; `spiegelEbene` = y_w.
    const pa = sa?.partner;
    const sp = [0, 0, 0, 0, 0, 0];
    for (let y0 = 0; pa && y0 + 8 <= H; y0 += 8) {
        const z = [0, 0, 0, 0, 0, 0]; // die Block-Mittel der Zeile: n, Σa, Σb, Σa², Σb², Σab
        bloecke: for (let x0 = 0; x0 + 8 <= W; x0 += 8) {
            let [a, b, k] = [0, 0, 0];
            for (let j = 0; j < 8; j++)
                for (let i = 0, p = (y0 + j) * W + x0; i < 8; i++, p++) {
                    if (m[p] !== 1) continue bloecke;
                    if (pa[p] >= 0) [a, b, k] = [a + L[p], b + L[pa[p]], k + 1];
                }
            if (k >= 32)
                [1, a / k, b / k, (a / k) ** 2, (b / k) ** 2, (a * b) / (k * k)].forEach((v, i) => (z[i] += v));
        }
        // die Zeile zählt mit dem, was ihre Partner zu spiegeln haben (Σb²): ein glatter Himmel als Partner wiegt nichts,
        // ein Wald voll; ihr r ist frei von der Stärke des Spiegels (Fresnel), ein Wasser ohne Struktur vor Struktur 0
        const [xx, yy, xy] = [z[3] - (z[1] * z[1]) / z[0], z[4] - (z[2] * z[2]) / z[0], z[5] - (z[1] * z[2]) / z[0]];
        if (!(z[0] >= 2 && yy > 1e-6)) continue;
        [sp[0], sp[3], sp[4]] = [sp[0] + z[0], sp[3] + yy, sp[4] + yy];
        if (xx > 1e-6) sp[5] += yy * (xy / Math.sqrt(xx * yy));
    }
    // DAS MIKRO-DETAIL (material.K2, `werkbank bild --arm`) je 8×8-Block ganz in der Klasse: `glatt` der Anteil ohne Korn ÜBER seiner
    // Neigung im Maß seines Lichts — die Ebene des Blocks fällt heraus (ein Verlauf ist glatt), die Schwelle σ 4 gilt ab Luma 128 und
    // fällt mit dem Mittel bis σ 1 (Weber: dasselbe Korn ist im Schatten dunkler, nie weniger Korn); bis w28-stadt-grund galt σ < 4
    // absolut, ein Boden im Schatten mit 30 % Korn (Luma 20, σ 3) hieß glatt;
    // `nyquist` der Anteil der Schachbrett-Energie an der Gradient-Energie seiner 2×2-Zellen (k = (a−b−c+d)/4 gegen gx, gy: ein
    // Pixel-Raster 1, weißes Rauschen 1/3, eine glatte Fläche 0); `beta` die Steigung des Leistungsspektrums P ∝ f^−β aus der
    // Mittel-Pyramide (Band-Energie je Oktave ∝ f^(2−β): β = 2 + halbe Steigung von log2 E über die Stufen 0 … 2, Rauschen 0).
    // `glattDunkel` der Anteil der glatten Blöcke mit Luma-Mittel < 32: der Täter beim Namen — glatt im Dunkel ist ein Boden, dessen
    // Korn im Schatten unter 4 Stufen fällt (w26-boden-nah, Mess-Wiese 0,5 m: 84 % der glatten unter Luma 16), glatt im Hellen ein
    // Stoff ohne Korn.
    const mk = Array(8).fill(0); // Blöcke, glatte, Σk², Σ(gx² + gy²), E je Stufe 0 … 2, glatte im Dunkel
    for (let y0 = 0; y0 + 8 <= H; y0 += 8)
        for (let x0 = 0; x0 + 8 <= W; x0 += 8) {
            let voll = true;
            const B = new Float32Array(64);
            for (let i = 0; i < 64 && voll; i++) {
                const p = (y0 + (i >> 3)) * W + x0 + (i & 7);
                voll = m[p] === 1;
                B[i] = L[p];
            }
            if (!voll) continue;
            const mb = B.reduce(addiere, 0) / 64;
            mk[0]++;
            // der Rest über der Ebene: Σ(b − μ)² − (Σ(b − μ)·u)²/Σu² je Achse (Σu² = 8 · 42 über das 8×8-Feld um seine Mitte)
            let [qs, qx, qy] = [0, 0, 0];
            for (let i = 0; i < 64; i++)
                ((qs += (B[i] - mb) ** 2),
                    (qx += (B[i] - mb) * ((i & 7) - 3.5)),
                    (qy += (B[i] - mb) * ((i >> 3) - 3.5)));
            const w = Math.min(1, Math.max(0.25, mb / 128));
            if (qs - (qx * qx + qy * qy) / 336 < 1024 * w * w) (mk[1]++, (mk[7] += mb < 32)); // σ < 4 · w: Rest < 16 · 64 · w²
            for (let st = 0, q = 8, P = B; st < 3; st++, q >>= 1) {
                const Q = new Float32Array((q * q) / 4);
                for (let i = 0; i < Q.length; i++) {
                    const o = 2 * (i % (q / 2)) + 2 * q * Math.floor(i / (q / 2));
                    const [a, b, c, d] = [P[o], P[o + 1], P[o + q], P[o + q + 1]];
                    const [kk, eg] = [
                        ((a - b - c + d) / 4) ** 2,
                        ((a - b + c - d) / 4) ** 2 + ((a + b - c - d) / 4) ** 2,
                    ];
                    if (st === 0) ((mk[2] += kk), (mk[3] += eg));
                    mk[4 + st] += (kk + eg) / Q.length;
                    Q[i] = (a + b + c + d) / 4;
                }
                P = Q;
            }
        }
    // die Rundung trägt den Fall ohne Nenner (0/0, x/0, log 0: nie endlich → null)
    const r4 = (x) => (Number.isFinite(x) ? +x.toFixed(4) : null);
    return {
        spiegelTreue: r4(spiegelPearson(sp)),
        spiegelEbene: sa?.yw != null ? +sa.yw.toFixed(3) : null,
        sp: sp.map((v, i) => (i ? +v.toFixed(2) : v)),
        zweiton: r4(zt / n),
        weiss: r4(wt / n),
        wt,
        wtZiel: ohne ? wtZiel : null,
        bunt: n ? +(cs / n).toFixed(2) : null,
        pixel: n,
        luma: n ? +(s / n).toFixed(2) : null,
        kante: r4(ks / kr),
        kr,
        inseln: fi,
        frei: r4(fp / n),
        strich: r4(sz / sn),
        si,
        bloecke: mk[0],
        glatt: r4(mk[1] / mk[0]),
        glattDunkel: r4(mk[7] / mk[1]),
        nyquist: r4(mk[2] / (mk[2] + mk[3])),
        beta: r4(2 + Math.log2(mk[6] / mk[4]) / 2),
    };
}

// DIE FARBTON-STREUUNG DER WIESE (W1; Spike 789af722): die Probe ist der 2 × 2-Block ab Byte i der Ausgabe (Breite W), sein
// Flächen-Mittel in linearem Licht nach CIELAB D65; die Kachel k = [Proben, Σcos h, Σsin h, bunte Proben] zählt den Farbton
// h = atan2(b*, a*) der Proben mit Buntheit C* > 5. Rein (läuft auch in der Seite, ABNAHME_INSTALL).
function farbtonProbe(k, u8, i, W) {
    const [r, g, b] = [0, 1, 2].map((c) =>
        [0, 4, 4 * W, 4 * W + 4].reduce((a, d) => a + srgbLin(u8[i + d + c]) / 4, 0)
    );
    const [, A, B] = cielab([r, g, b]),
        C = Math.hypot(A, B);
    k[0]++;
    if (C > 5) [k[1], k[2], k[3]] = [k[1] + A / C, k[2] + B / C, k[3] + 1];
    return k;
}
// σh einer Kachel in Grad: die zirkuläre Standard-Abweichung sqrt(−2 ln R)
const farbtonSigma = (k) =>
    (Math.sqrt(-2 * Math.log(Math.max(1e-9, Math.min(1, k[3] ? Math.hypot(k[1], k[2]) / k[3] : 1)))) * 180) / Math.PI;
// DIE RECHNUNGEN der Soll-Bänder (rein): ein Band, das die Tafel „[gerechnet]" nennt, rechnet DIESE Funktion — die Tafel trägt
// dann nur die Rechnung, nie ihr Ergebnis (Prüfer K63 R1: das Laub-Band [0,11; 0,16] stand ohne Skript im Baum, nachgerechnet
// 0,16–0,22).
//   klarerTag  { mittag, diffus }  das Licht des klaren Himmels je Sonne der Eigenschaft (am Mittag [1/b, 1/a]: E gesamt / E Himmel
//                                  aus dem Diffus-Anteil); mondNacht, kelvinTon und zweiton1f, ref stehen je an ihrer Rechnung
// Ein Bild mit Leistungsspektrum 1/f^β (β = 0: weißes Rauschen), n² Pixel (n Zweierpotenz), RGBA grau.
function rauschBild(n, beta, saat) {
    let z = saat >>> 0 || 1;
    const zufall = () => {
        z ^= z << 13;
        z >>>= 0;
        z ^= z >>> 17;
        z ^= z << 5;
        z >>>= 0;
        return z / 4294967296;
    };
    const re = new Float64Array(n * n),
        im = new Float64Array(n * n);
    for (let v = 0; v < n; v++)
        for (let u = 0; u < n; u++) {
            const fu = u <= n / 2 ? u : u - n,
                fv = v <= n / 2 ? v : v - n;
            const f = Math.hypot(fu, fv) / n;
            const phi = 2 * Math.PI * zufall();
            const a = f > 0 ? f ** (-beta / 2) : 0;
            re[v * n + u] = a * Math.cos(phi);
            im[v * n + u] = a * Math.sin(phi);
        }
    // die 2-D-Rücktransformation als Zeilen- und Spalten-FFT (Radix 2, an Ort)
    const fft = (R, I, o, s) => {
        for (let i = 1, j = 0; i < n; i++) {
            let b = n >> 1;
            for (; j & b; b >>= 1) j ^= b;
            j ^= b;
            if (i < j) {
                const a = o + i * s,
                    c = o + j * s;
                [R[a], R[c]] = [R[c], R[a]];
                [I[a], I[c]] = [I[c], I[a]];
            }
        }
        for (let len = 2; len <= n; len <<= 1) {
            const w = (2 * Math.PI) / len;
            for (let i = 0; i < n; i += len)
                for (let k = 0; k < len / 2; k++) {
                    const cr = Math.cos(w * k),
                        ci = Math.sin(w * k);
                    const a = o + (i + k) * s,
                        b = o + (i + k + len / 2) * s;
                    const tr = R[b] * cr - I[b] * ci,
                        ti = R[b] * ci + I[b] * cr;
                    R[b] = R[a] - tr;
                    I[b] = I[a] - ti;
                    R[a] += tr;
                    I[a] += ti;
                }
        }
    };
    for (let v = 0; v < n; v++) fft(re, im, v * n, 1);
    for (let u = 0; u < n; u++) fft(re, im, u, n);
    let s = 0,
        s2 = 0;
    for (let p = 0; p < n * n; p++) {
        s += re[p];
        s2 += re[p] * re[p];
    }
    const mu = s / (n * n),
        sd = Math.sqrt(Math.max(1e-12, s2 / (n * n) - mu * mu));
    const u8 = new Uint8Array(n * n * 4);
    for (let p = 0; p < n * n; p++) {
        const c = Math.max(0, Math.min(255, Math.round(128 + (32 * (re[p] - mu)) / sd)));
        u8.set([c, c, c, 255], p * 4);
    }
    return u8;
}
// DER KLARE TAG je Sonnenhöhe h (Grad; w4-himmel-uhr): die Luftmasse m nach Kasten & Young 1989 (Appl. Opt. 28(22):4735) und der
// Durchlass der Sonne bei der Linke-Trübung T_L exp(−0,8662 · T_L · m · δ_R(m)), die Rayleigh-Dicke δ_R nach Kasten 1996 (Solar
// Energy 56(3):239; das ESRA-Modell, Rigollier et al. 2000, Solar Energy 68(1):33; ihr Polynom gilt bis m 20, die Sonne über 3°)
const klarDurchlass = (TL, h, m = 1 / (Math.sin((h * Math.PI) / 180) + 0.50572 * (h + 6.07995) ** -1.6364)) =>
    Math.exp((-0.8662 * TL * m) / (6.6296 + 1.7513 * m - 0.1202 * m * m + 0.0065 * m ** 3 - 0.00013 * m ** 4));
// `e` die Eigenschaft der Rechnung (ihre Sonne `e.sonne`), `q` die Quelle des Urteils (`kelvinTon` liest die Lichtfarbe im Kern);
// ein Paar steigt ([a, b], 0 < a ≤ b)
function sollRechnung(r, e, q) {
    if (!r || typeof r !== "object") return { fehler: "keine Rechnung" };
    const paar = (x) =>
        Array.isArray(x) && x.length === 2 && x.every((v) => typeof v === "number" && v > 0) && x[0] <= x[1];
    const band = (v) => ({ band: [+Math.min(...v).toFixed(4), +Math.max(...v).toFixed(4)] });
    // klarerTag { mittag, diffus } (w4-himmel-uhr): E(Sonne + Himmel) / E(Himmel) an der Waagrechten bei der Sonne der Eigenschaft
    // unter dem klaren Himmel des Mittags — je Rand seines Diffus-Anteils kd (bei der Sonne `mittag`) die Linke-Trübung aus dem
    // Himmel des klaren Tags (Liu & Jordan 1960, Solar Energy 4(3):1: τ_d = 0,271 − 0,294 · τ_b, nach τ_b aufgelöst), mit ihr der
    // Durchlass bei `e.sonne` und sein Himmel: 1 + τ_b / τ_d. Am Mittag selbst ist es der Kehrwert des Diffus-Anteils [1/b, 1/a] (bis
    // w4-himmel-uhr die eigene Rechnung einsDurch, der Mittag allein).
    if (r.art === "klarerTag") {
        const h = e?.sonne;
        if (!(paar(r.diffus) && r.diffus[1] < 1 && h >= 3 && r.mittag >= 3))
            return { fehler: "klarerTag ohne diffus, mittag, Sonne ab 3°" };
        return band(
            r.diffus.map((kd) => {
                const tb = klarDurchlass(
                    Math.log((0.271 * (1 - kd)) / (0.294 + 0.706 * kd)) / Math.log(klarDurchlass(1, r.mittag)),
                    h
                );
                return 1 + tb / (0.271 - 0.294 * tb);
            })
        );
    }
    // mondNacht { diffus, himmelLx, mondLx } (w4-himmel-uhr): die mondhelle Nacht — der Himmel des Monds ist der Himmel des Tags in
    // der Höhe des Monds (dieselbe Rayleigh- und Mie-Streuung, linear in der Quelle: Diffus-Anteil `diffus`), dazu leuchtet der
    // Nachthimmel selbst (`himmelLx`: Sterne, Airglow, Zodiakallicht) gegen den Vollmond (`mondLx`): mit n = E_Nacht / E_Mond ist
    // E(Mond + Himmel) / E(Himmel) = (1 + n) / (kd + n), das Band über die Ecken. Die mondlose Nacht (kein Körper, nur der Himmel
    // selbst: Verhältnis ≈ 1) ist kein Zustand der Welt — ihr Mond steht der Sonne stets voll gegenüber (`_dayNightSunDirection(angle
    // + π)`, MOONLIGHT ohne Phase).
    if (r.art === "mondNacht") {
        if (![r.diffus, r.himmelLx, r.mondLx].every(paar)) return { fehler: "mondNacht ohne diffus, himmelLx, mondLx" };
        return band(
            [0, 1].map((i) => {
                const n = r.himmelLx[i] / r.mondLx[1 - i];
                return (1 + n) / (r.diffus[i] + n);
            })
        );
    }
    // kelvinTon { kelvin, datei, symbol } (w4-himmel-uhr): das Band B/R (linear) zwischen zwei Farbtemperaturen über die EINE
    // Lichtfarbe der Kette (fachwerk-core `lichtFarbe`, der Planck-Ort nach Kim et al. 2002), GELESEN im Kern, nie abgeschrieben
    if (r.art === "kelvinTon") {
        const lf = q?.kern && q.kern(r.datei, r.symbol);
        if (!(typeof lf === "function" && paar(r.kelvin))) return { fehler: `kelvinTon ohne kelvin oder ${r.symbol}` };
        return band(r.kelvin.map((k) => lf(k)[2] / lf(k)[0]));
    }
    // zweiton1f { beta: [b0, b1] } (b0 ≥ 0, weißes Rauschen eingeschlossen): die obere Grenze [−∞, max] des Zweiton-Anteils in
    // Bildern ohne Muster, je β in Schritten von 0,4. Unschärfe der Kamera fügt nur Zwischentöne hinzu, Rauschen reicht bis β 0
    // — das Band gilt darum für JEDE Kamera (Prüfer K63 R2: das nyquist-Band aus Bildern ohne Unschärfe ließ das Raster grün).
    if (r.art === "zweiton1f") {
        const b = r.beta;
        if (!(Array.isArray(b) && b.length === 2 && b[0] >= 0 && b[1] >= b[0]))
            return { fehler: "zweiton1f ohne beta [b0 ≥ 0, b1 ≥ b0]" };
        let max = 0;
        for (let x = b[0]; x <= b[1] + 1e-9; x += 0.4) max = Math.max(max, zweitonNatur(+x.toFixed(2)));
        return { band: [null, max] };
    }
    // ref { bild, mass, rand } (haar.K1/K2): das Maß der REF (ein Foto unter spec/, Herkunft in der Quelle), mit derselben
    // Funktion über das ganze Bild gemessen — das Band ist [REF × (1 − rand), REF × (1 + rand)]; die Tafel trägt nie die Zahl
    if (r.art === "ref") {
        const fs = require("fs"),
            pfad = require("path").join(__dirname, "..", "..", String(r.bild));
        const b = /^spec\/[\w\-/]+\.png$/.test(r.bild) && fs.existsSync(pfad) ? pngLesen(fs.readFileSync(pfad)) : null,
            x = b ? klassenMasse(b.u8, new Uint8Array(b.W * b.H).fill(1), b.W, b.H)[r.mass] : null;
        if (!(x > 0 && r.rand > 0 && r.rand < 1))
            return { fehler: `ref: ${r.bild} liest ${r.mass} ${x} (rand ${r.rand})` };
        return { band: [1 - r.rand, 1 + r.rand].map((v) => +(x * v).toFixed(4)) };
    }
    return { fehler: `Rechnung „${r.art}" unbekannt (klarerTag, mondNacht, kelvinTon, zweiton1f, ref)` };
}
const ZWEITON_NATUR = new Map();
function zweitonNatur(beta) {
    if (ZWEITON_NATUR.has(beta)) return ZWEITON_NATUR.get(beta);
    const n = 128,
        voll = new Uint8Array(n * n).fill(1);
    let s = 0;
    for (let saat = 1; saat <= 4; saat++) s += klassenMasse(rauschBild(n, beta, 7919 * saat), voll, n, n).zweiton;
    ZWEITON_NATUR.set(beta, +(s / 4).toFixed(4));
    return ZWEITON_NATUR.get(beta);
}

// DIE SCHÜSSE DER APERTUR (K63-n4; D8: geteilt von milchweiss · oeffnungBunt · zielTreue): je Stufe ein Schuss (`messung.L<n>`, die
// Tore des Schusses in ihrer Stufe beim Namen, `rechnung.tor`), die Stufen liest die Linse im Kern (`rechnung.stufen`: porta-core
// PORTAL_RENDER_CONFIG lod.kindStages.gate ab der Stufe `ab`) — eine Stufe ohne Schuss lässt das Maß offen (ROT), ein Schuss, der
// seine Tore in einer anderen Stufe zeigt, ist ein Bruch. Rückgabe { schuesse: [{ s, m, ap: [[name, klasse]…] }], anteil,
// bloecke, offen } oder { fehler }; der Bildanteil ist der Schuss mit der größten Apertur.
function aperturSchuesse(ma, q) {
    const me = ma.messung || {},
        rc = ma.rechnung || {};
    if (!(rc.apertur && rc.tor && rc.stufen)) return { fehler: `${ma.name} ohne rechnung { apertur, tor, stufen }` };
    const apRe = new RegExp(rc.apertur),
        tor = new RegExp(rc.tor);
    const sv = rc.stufen;
    const K0 = q?.kern ? q.kern(sv.datei, sv.symbol) : undefined;
    const pfad = (p) => {
        let v = K0;
        for (const f of String(p || "")
            .split(".")
            .filter(Boolean))
            v = v == null ? v : v[f];
        return v;
    };
    const S = pfad(sv.feld);
    if (!Array.isArray(S) || !S.length)
        return { fehler: `die Stufen ${sv.datei} ${sv.symbol}.${sv.feld} sind dort nicht definiert` };
    // DIE NUR-WURF-STUFE (Studio-Vertrag B2c `lod.budget[kind][s].nurWurf`, der Wirt `_foundryDeclaredStage`): sie wird nie als
    // Mesh gezeigt — ihr Bild ist die Fernform jenseits der Mesh-Zone (der Spieler jenseits des Cull-Radius, die Membran wach).
    // Ihr Schuss zeigt darum KEIN Tor in einer Mesh-Stufe, aber die Apertur; das Budget liest die Linse im selben Kern.
    const B = sv.budget ? pfad(sv.budget) : null;
    if (sv.budget && (!B || typeof B !== "object"))
        return { fehler: `das Budget ${sv.datei} ${sv.symbol}.${sv.budget} ist dort nicht definiert` };
    const nurWurf = (s) => !!(B && B[s] && B[s].nurWurf === true);
    // DIE ZELLE AM SPAWN (`mass.zelle`, Pflicht A: Sicht × Abstand × Uhr an `_genesisMitte`, die Station zug/a-spawn.sh im Zweig
    // koordination) urteilt über die Stufe, die ihr Schuss zeigt — die ganze Stufen-Kette trägt die Zeile
    const soll = ma.zelle ? [] : S.filter((s) => s >= (sv.ab || 0));
    const namen = Object.keys(me).filter((k) => /^L\d$/.test(k));
    if (!namen.length) return { fehler: `${ma.name} ohne Schuss je Stufe (messung.L<n>)` };
    let anteil = 0;
    const schuesse = [];
    for (const s of namen.sort()) {
        const m = me[s];
        const f = bildMessungFehler(m);
        if (f) return { fehler: `${s}: ${f}` };
        const je = {};
        for (const [n, k] of Object.entries(m.klassen)) {
            const t = tor.exec(n);
            if (t && k.pixel >= 50) je[t[t.length - 1]] = (je[t[t.length - 1]] || 0) + k.pixel;
        }
        const st = Object.entries(je).sort((a, b) => b[1] - a[1])[0];
        if (nurWurf(+s.slice(1))) {
            if (st)
                return {
                    fehler: `${s}: der Schuss zeigt die Tore in Stufe L${st[0]} — die Stufe ${s} (nurWurf) zeigt nur die Fernform`,
                };
        } else {
            if (!st) return { fehler: `${s}: der Schuss zeigt kein Tor mit Stufe im Namen (${rc.tor})` };
            if (`L${st[0]}` !== s) return { fehler: `${s}: der Schuss zeigt die Tore in Stufe L${st[0]}` };
        }
        const ap = Object.entries(m.klassen).filter(([n]) => apRe.test(n));
        const pa = ap.reduce((a, [, k]) => a + k.pixel, 0);
        if (pa < 50)
            return {
                fehler: `${s}: der Schuss zeigt keine Apertur (${pa} Pixel — die Membran schläft jenseits ihrer Sicht?)`,
            };
        anteil = Math.max(anteil, pa / flaeche(m));
        schuesse.push({ s, m, ap });
    }
    const fehlt = soll.filter((s) => !namen.includes(`L${s}`));
    return {
        schuesse,
        anteil,
        bloecke: schuesse.map((x) => x.m),
        offen: fehlt.length
            ? `Stufe ${fehlt.map((s) => "L" + s).join(", ")} ohne Schuss (${sv.datei} ${sv.feld} = [${S.join(", ")}])`
            : null,
    };
}

// DIE MASSE der Tafel (rein): je Maß-Name die Rechnung, die das Ist aus seiner Rohdatei LIEST — der Messung, die das Werkzeug in
// die Tafel schreibt (`mass.messung`, `werkbank bild --klasse … --ist <id>` bzw. `werkbank licht --ist <id>`), oder der Zeile
// einer anderen Tafel (`mass.rohdatei`: die Albedo-Tafel). Ein Ist von Hand gibt es nicht. Rückgabe { ist, taeter, anteil,
// teile, fehler }.
// DIE AUFLÖSUNG je Maß (ihre Schlüssel sind die Maße der Tafel): der kleinste Unterschied, den es trägt — der Abstand zum Band ist |ln((Ist + e)/(Rand + e))|,
// endlich auch an einem Rand 0 (ein Raster-Anteil Soll 0, ein Ist 0; Prüfer K63 R2: Ist 0 gab die Wirkung „Infinity").
const MASS_AUFLOESUNG = Object.freeze({
    laiWirk: 0.05,
    farbtonStreuung: 0.1,
    zweiton: 0.01,
    kante: 0.01,
    strich: 0.01,
    milchweiss: 0.01,
    oeffnungBunt: 0.5,
    zielTreue: 0.02,
    lichtVerhaeltnis: 0.05,
    mondTon: 0.01,
    umgebungAzimut: 0.02,
    albedoVerhaeltnis: 0.01,
    albedo: 0.005,
    gesicht: 0.05,
    // die Spiegel-Treue ist ein r in [−1, 1]: der Versatz 1 trägt den Abstand auch für ein negatives r (ln über (0, 2])
    spiegelTreue: 1,
});
// DER ORT EINES BILDS der Tafel: relativ zur
// Wurzel des Baums unter `artifacts/` (gitignored, lokal, beim Namen — der Schreiber legt es nach `artifacts/soll-tafel/`), nie
// absolut, nie mit `..`, nie mit Backslash.
function bildPfadFehler(p) {
    if (typeof p !== "string" || !/^artifacts\/[\w\-./]+\.png$/.test(p) || /(^|\/)\.\.?\//.test(p))
        return `das Bild „${p}" liegt nicht unter artifacts/ (relativ zur Wurzel, ohne ..)`;
    return null;
}
// Die Messung eines Bilds: vom Werkzeug geschrieben, Stand · Gerät · Leinwand, ihr Rauschen unter der Wand.
function bildMessungFehler(me) {
    if (!me || typeof me !== "object") return "keine Messung";
    if (me.werkzeug !== "bild") return `die Messung stammt nicht aus \`werkbank bild\` (${me.werkzeug})`;
    for (const f of ["datum", "stand", "geraet", "leinwand", "klassen", "rauschen", "schwelle"])
        if (me[f] == null) return `die Messung ohne ${f}`;
    if (me.bild != null && bildPfadFehler(me.bild)) return bildPfadFehler(me.bild);
    if (!(me.rauschen.anteil <= RAUSCHEN_MAX))
        return `die Teilung hält ihr Rauschen nicht: ${me.rauschen.anteil} der Pixel zweier gleicher Schüsse über der Schwelle ${me.schwelle} (Wand ${RAUSCHEN_MAX})`;
    if (!Object.keys(me.klassen).length) return "die Messung zeigt keine Klasse";
    return null;
}
const pixelSumme = (me, re) =>
    Object.entries(me.klassen).reduce((a, [n, k]) => a + (!re || re.test(n) ? k.pixel || 0 : 0), 0);
const flaeche = (me) => me.leinwand[0] * me.leinwand[1];
// DAS MITTEL ÜBER DIE APERTUR (D8: milchweiss · oeffnungBunt · zielTreue): je Schuss × Klasse der Stufen-Schüsse
// (`aperturSchuesse`) `je(k, s, n)` → { fehler } oder [Zähler, Gewicht, Teil, Rang, Täter]; das Ist Σ Zähler / Σ Gewicht auf
// `stellen` Stellen, der Täter Schuss × Klasse mit dem größten Rang.
function aperturMittel(ma, q, stellen, je) {
    const A = aperturSchuesse(ma, q);
    if (A.fehler) return A;
    let z = 0,
        g = 0,
        arg = null;
    const teile = [];
    for (const { s, ap } of A.schuesse)
        for (const [n, k] of ap) {
            const x = je(k, s, n);
            if (x.fehler) return x;
            [z, g] = [z + x[0], g + x[1]];
            teile.push(`${s} ${n} ${x[2]}`);
            if (!arg || x[3] > arg[0]) arg = [x[3], `${n} in ${s} (${x[4]})`];
        }
    return {
        ist: +(z / g).toFixed(stellen),
        taeter: arg[1],
        anteil: A.anteil,
        teile: teile.join(" · "),
        bloecke: A.bloecke,
        offen: A.offen,
    };
}
// DAS MITTEL EINER GRÖSSE der Teil-Klassen (`klassenMasse`), gewogen mit ihrer Zahl `n`; der Täter die Teil-Klasse (≥ 5 % der
// Pixel), die auf der Seite `dreh` am weitesten liegt (1 die größte, −1 die kleinste).
function teilMittel(ma, g, n, dreh, was) {
    const me = ma.messung;
    const f = bildMessungFehler(me);
    if (f) return { fehler: f };
    let s = 0,
        nr = 0,
        arg = null;
    const px = pixelSumme(me);
    for (const [k, z] of Object.entries(me.klassen)) {
        if (z[g] === undefined) return { fehler: `die Messung ohne ${g} (${k}) — vor dem Maß gemessen` };
        if (z[g] === null) continue;
        s += z[g] * z[n];
        nr += z[n];
        if (z.pixel >= 0.05 * px && (!arg || dreh * z[g] > dreh * arg[1])) arg = [k, z[g], z[n]];
    }
    if (!nr) return { fehler: `die Klasse zeigt keine ${was}` };
    return {
        ist: +(s / nr).toFixed(4),
        taeter: arg ? `${arg[0]} (${g} ${arg[1]} über ${arg[2]} ${was})` : null,
        anteil: px / flaeche(me),
    };
}
const MASS_RECHNER = {
    // DIE DECKUNG DER WIESE als wirksamer Blatt-Flächen-Index (Nilson 1971: Lücke P(θ) = exp(−G·LAI/cos θ)): je Abstands-Band
    // (`werkbank bild --abstand`: der Strahl des Pixels bis zum gezeichneten Boden, `_bodenSichtAt`) die Lücke P = Grund /
    // (Halm + Grund) und cos θ des Blicks, LAI = −ln P · cos θ / G; das Ist ist das Pixel-Mittel über die Bänder im Ring der
    // Nah-Wiese (`abstand.ring`, ihr Radius in der gemessenen Welt). Der Täter ist das Band, das am meisten freien Grund
    // zeigt, den das Soll nicht zeigen dürfte (Pixel × (LAI-Soll − LAI)), und die Halm-Klasse, die dort zeichnet.
    laiWirk(ma, q, band) {
        const me = ma.messung,
            rc = ma.rechnung || {};
        const f = bildMessungFehler(me);
        if (f) return { fehler: f };
        const ab = me.abstand;
        if (!ab || !Array.isArray(ab.baender) || !ab.klassen || !Array.isArray(ab.cos))
            return { fehler: "die Messung ohne Abstands-Bänder (werkbank bild --abstand)" };
        if (!(rc.G > 0 && rc.halm && rc.grund)) return { fehler: "laiWirk ohne rechnung { G, halm, grund }" };
        const ring = ab.ring;
        if (!(ring > 0)) return { fehler: "die Messung ohne den Ring der Nah-Wiese (abstand.ring)" };
        const halm = new RegExp(rc.halm),
            grund = new RegExp(rc.grund);
        const baender = [];
        let sw = 0,
            sl = 0;
        for (let b = 0; b < ab.baender.length - 1; b++) {
            let h = 0,
                g = 0;
            const wer = {};
            for (const [n, z] of Object.entries(ab.klassen)) {
                if (halm.test(n)) {
                    h += z[b] || 0;
                    wer[n] = z[b] || 0;
                } else if (grund.test(n)) g += z[b] || 0;
            }
            const nb = h + g,
                c = ab.cos[b];
            const P = nb ? Math.max(g, 0.5) / nb : null;
            const lai = nb && c > 0 ? (-Math.log(P) * c) / rc.G : null;
            const imRing = ab.baender[b + 1] <= ring;
            baender.push({
                von: ab.baender[b],
                bis: ab.baender[b + 1],
                halm: h,
                grund: g,
                P,
                cos: c,
                lai,
                imRing,
                wer,
            });
            if (imRing && lai != null) {
                sw += nb;
                sl += lai * nb;
            }
        }
        if (!sw) return { fehler: `kein Boden-Pixel im Ring ≤ ${ring} m` };
        const imRingB = baender.filter((b) => b.imRing && b.lai != null);
        const soll = band && band[0] != null ? band[0] : 0;
        const fehlt = (b) => (b.halm + b.grund) * Math.max(0, soll - b.lai);
        const arg = imRingB.reduce((a, b) => (fehlt(b) > fehlt(a) ? b : a));
        const zeichner = Object.entries(arg.wer).sort((a, b) => b[1] - a[1])[0];
        const r2 = (x) => +x.toFixed(2);
        const taeter =
            `${arg.von}–${arg.bis} m vor dem Auge: Lücke ${r2(arg.P)} (${arg.grund} von ${arg.halm + arg.grund} Pixeln Grund) → LAI ${r2(arg.lai)}` +
            (zeichner && zeichner[1]
                ? `, dort zeichnet ${zeichner[0]} (${Math.round((100 * zeichner[1]) / Math.max(1, arg.halm))} % der Halme)`
                : ", dort zeichnet kein Halm");
        return {
            ist: +(sl / sw).toFixed(3),
            taeter,
            anteil: +(pixelSumme(me, halm) + pixelSumme(me, grund)) / flaeche(me),
            teile: baender
                .map((b) => `${b.von}–${b.bis} m ${b.lai == null ? "—" : r2(b.lai)}${b.imRing ? "" : " (jenseits)"}`)
                .join(" · "),
        };
    },
    // DIE FARBTON-STREUUNG der Wiese (`farbtonProbe`): das Ist ist das Mittel von σh über die Boden-Kacheln (`rechnung.kachel`
    // m) im Abstand `rechnung.band` mit ≥ `rechnung.minProben` Proben, gewichtet nach Proben — dieselbe Belichtung wie das
    // Soll-Bild gilt nur, was die Messung trägt (`farbton.belichtung`). Der Täter ist die einfarbigste Kachel.
    farbtonStreuung(ma) {
        const me = ma.messung,
            rc = ma.rechnung || {};
        const f = bildMessungFehler(me);
        if (f) return { fehler: f };
        const ft = me.abstand?.farbton;
        if (!ft || !Array.isArray(ft.kacheln))
            return { fehler: "die Messung ohne Farbton-Kacheln (werkbank bild --abstand)" };
        if (JSON.stringify([ft.kachel, ft.band, me.leinwand]) !== JSON.stringify([rc.kachel, rc.band, rc.leinwand]))
            return {
                fehler: `die Messung zählt ${ft.kachel}-m-Kacheln in ${ft.band} m auf ${me.leinwand}, die Rechnung ${rc.kachel} m in ${rc.band} m auf ${rc.leinwand}`,
            };
        const ks = ft.kacheln.filter((k) => k[1] >= (rc.minProben || 1));
        if (!ks.length) return { fehler: `keine Kachel mit ≥ ${rc.minProben} Proben in ${ft.band} m` };
        const n = ks.reduce((a, k) => a + k[1], 0);
        const ist = ks.reduce((a, k) => a + farbtonSigma(k.slice(1)) * k[1], 0) / n;
        const arg = ks.reduce((a, k) => (farbtonSigma(k.slice(1)) < farbtonSigma(a.slice(1)) ? k : a));
        return {
            ist: +ist.toFixed(2),
            taeter: `die Kachel ${arg[0]} (${arg[1]} Proben): σh ${farbtonSigma(arg.slice(1)).toFixed(2)}° um h ${((Math.atan2(arg[3], arg[2]) * 180) / Math.PI).toFixed(1)}°`,
            anteil: n / (flaeche(me) / 4),
            teile: `${ks.length} Kacheln ${rc.kachel} m in ${rc.band.join("–")} m · Belichtung ${ft.belichtung}`,
        };
    },
    // DIE SPIEGEL-TREUE der Klasse (D10, `klassenMasse` spiegelTreue über die Summen `sp` ihrer Teil-Klassen): Pearson r der
    // Block-Luma gegen ihr Bild an der Wasser-Ebene (`spiegelPartner`); der Täter die Teil-Klasse mit den meisten Blöcken.
    spiegelTreue(ma) {
        const me = ma.messung;
        const f = bildMessungFehler(me);
        if (f) return { fehler: f };
        const sp = [0, 0, 0, 0, 0, 0];
        let arg = null;
        for (const [k, z] of Object.entries(me.klassen)) {
            if (z.spiegelEbene === undefined)
                return { fehler: `die Messung ohne Spiegel-Ebene (${k}) — vor A13 (die Ufer-Achse)` };
            z.sp.forEach((v, i) => (sp[i] += v));
            if (!arg || z.sp[0] > arg[1]) arg = [k, z.sp[0], z.spiegelTreue];
        }
        const r = spiegelPearson(sp);
        if (r == null)
            return { fehler: `${sp[0]} Blöcke mit Spiegel-Partner — kein Spiegel zu messen (die Messung ohne Tiefe?)` };
        return {
            ist: +r.toFixed(3),
            taeter: `${arg[0]} (r ${arg[2]} über ${arg[1]} Blöcke)`,
            anteil: pixelSumme(me) / flaeche(me),
        };
    },
    // DER ZWEITON-ANTEIL der Klasse (`klassenMasse` zweiton über die Pixel ihrer Teil-Klassen): der Anteil ihrer Pixel im
    // sichtbaren Dither-Raster; der Täter die Teil-Klasse (≥ 5 % der Pixel) mit dem höchsten Anteil.
    zweiton: (ma) => teilMittel(ma, "zweiton", "pixel", 1, "Pixel"),
    // DIE KANTE DER SILHOUETTE (K68-n2; `klassenMasse` kante über die Rand-Pixel ihrer Teil-Klassen gemittelt): wie gerade der
    // Umriss der Krone gegen das Außen läuft; der Täter die Teil-Klasse (≥ 5 % der Pixel) mit der geradesten Kante.
    kante: (ma) => teilMittel(ma, "kante", "kr", 1, "Rand-Pixel"),
    // DIE FREIE INSEL (w28-laub-deckung; `klassenMasse` frei über die Pixel ihrer Teil-Klassen): der Anteil des Laubs, der ohne
    // Krone vor dem Himmel schwebt — die Neben-Größe der Kante, die ihren Zerfall nicht belohnt; der Täter Art und Stufe.
    frei: (ma) => teilMittel(ma, "frei", "pixel", 1, "Pixel"),
    // DER STRICH IM INNEREN (haar.K1/K2; `klassenMasse` strich über die inneren Pixel ihrer Teil-Klassen gemittelt): wie gleich
    // Fell-Strich und Strähnen laufen, gegen die REF; der Täter die Teil-Klasse mit dem stumpfsten Strich. Die Albedo daneben (das
    // Haar: `rohdatei`, seine Zeile der Albedo-Tafel) urteilt die Tafel als Neben-Größe.
    strich: (ma) => (ma.messung == null ? { ungemessen: true } : teilMittel(ma, "strich", "si", -1, "inneren Pixel")),
    // MILCHWEISS (K63-n4; Prüfer K63 R3: die weiße Tafel der Tore hieß „geheilt", weil die Kamera den Spieler mitnahm — der
    // Portal-Nebel wacht am SPIELER, nicht am Auge): der Anteil der Apertur-Pixel (`rechnung.apertur`: Membran und Nebel), die
    // als Weiß lesen statt als Farbe (`klassenMasse` wt), über die Schüsse JE STUFE (`messung.L<n>`, die Tore des Schusses in
    // ihrer Stufe beim Namen, `rechnung.tor`). Die Stufen liest die Linse im Kern (`rechnung.stufen`: porta-core
    // PORTAL_RENDER_CONFIG lod.kindStages.gate ab der Stufe `ab`) — eine Stufe ohne Schuss lässt das Maß offen (ROT), ein
    // Schuss, der seine Tore in einer anderen Stufe zeigt, ist ein Bruch. Der Täter ist Schuss × Klasse mit den meisten weißen
    // Pixeln, der Bildanteil der Schuss mit der größten Apertur.
    milchweiss: (ma, q) =>
        aperturMittel(ma, q, 4, (k, s, n) =>
            k.wt == null
                ? { fehler: `${s}: die Messung ohne Milchweiß (${n}) — vor K63-n4 gemessen` }
                : k.wtZiel == null
                  ? {
                        fehler: `${s}: die Messung ohne das Bild ohne Film (${n}) — vor D8 gemessen, ein blasses Ziel läse als Milch`,
                    }
                  : [
                        k.wt,
                        k.pixel,
                        `${(k.wt / Math.max(1, k.pixel)).toFixed(2)} (${k.pixel} px, Ziel weiß ${(k.wtZiel / Math.max(1, k.pixel)).toFixed(2)})`,
                        k.wt,
                        `${k.wt} von ${k.pixel} Pixeln weiß`,
                    ]
        ),
    // DIE BUNTE ÖFFNUNG (D8, Soll-Tafel tor-bunt; Nordstern §4.8 „die Membran zeigt das Ziel wie ein Seifenfilm"): das Mittel der
    // Buntheit C*ab (`klassenMasse` bunt) über alle Apertur-Pixel der Stufen-Schüsse — dieselben Schüsse wie milchweiss
    // (`aperturSchuesse`). Eine Öffnung, die ihr Ziel zeigt, trägt seine Farbe; Milch, Nebel und unbuntes Grau lesen ≈ 0. Der
    // Täter ist Schuss × Klasse mit der kleinsten Buntheit.
    oeffnungBunt: (ma, q) =>
        aperturMittel(ma, q, 2, (k, s, n) =>
            k.bunt == null
                ? { fehler: `${s}: die Messung ohne Buntheit (${n}) — vor D8 gemessen` }
                : [
                      k.bunt * k.pixel,
                      k.pixel,
                      `C*ab ${k.bunt} (${k.pixel} px)`,
                      -k.bunt,
                      `C*ab ${k.bunt} über ${k.pixel} Pixel`,
                  ]
        ),
    // DIE TREUE ZUM ZIEL (D8, Soll-Tafel tor-ziel): je Apertur-Klasse die Rang-Korrelation (Spearman) zwischen dem Bild der Öffnung
    // und dem Ziel-Panorama, das der Parallaxen-Strahl desselben Pixels trifft (`werkbank bild`: `ziel` { r, pixel, grund } je
    // Klasse) — rang-treu, damit Belichtung, Tonkurve und sRGB (monoton) das Maß nicht tragen. Hält die Welt kein Ziel-Panorama (die
    // Membran liest keinen Studio-Export), liest die Klasse r 0 und ist der Täter beim Namen; ein Schuss ohne `ziel` stammt von
    // vor D8.
    zielTreue: (ma, q) =>
        aperturMittel(ma, q, 3, (k, s, n) => {
            const zahl = Number.isFinite;
            const z = k.ziel;
            if (z === undefined) return { fehler: `${s}: die Messung ohne Ziel (${n}) — vor D8 gemessen` };
            if (!z || typeof z !== "object") return { fehler: `${s}: das Ziel von ${n} ist keine Messung` };
            const r = zahl(z.r) ? z.r : 0;
            const p = zahl(z.pixel) && z.pixel > 0 ? z.pixel : k.pixel;
            return [
                r * p,
                p,
                `r ${zahl(z.r) ? z.r : "—"}${z.grund ? " (" + z.grund + ")" : ""} (${p} px)`,
                -r,
                `r ${r} über ${p} Pixel${z.grund ? " — " + z.grund : ""}`,
            ];
        }),
    // DAS GESICHT IM BILD (K63-n2, `werkbank bild --gesicht`): die Züge des Kopfs, wie die Ausgabe sie zeigt (`gesichtMasse`:
    // Iris frei, Lippe und Höhle gegen die Wange in CIELAB, das Haar über der Haarlinie), je Zug gegen sein Band in KOPF_SOLL —
    // GELESEN (`verweis.felder`), nie kopiert. Das Ist = Anteil der Züge im Band; der Täter der Zug am weitesten draußen (in
    // Band-Breiten). Der Bildanteil kommt aus dem Bild der Wirkung (der Spieler im Third-Blick), nie aus der Nahaufnahme.
    gesicht(ma, q, band, sb) {
        const me = ma.messung;
        const f = bildMessungFehler(me);
        if (f) return { fehler: f };
        const g = me.gesicht;
        if (!g || typeof g !== "object") return { fehler: "die Messung ohne Gesicht (werkbank bild --gesicht)" };
        const felder = sb?.felder;
        if (!felder) return { fehler: "gesicht ohne die Bänder der Züge (verweis felder)" };
        let drin = 0,
            n = 0,
            arg = null;
        const teile = [];
        for (const [z, b] of Object.entries(felder)) {
            const x = g[z];
            n++;
            if (typeof x !== "number" || !Number.isFinite(x)) {
                // der Grund beim Namen, wo der Kern ihn trägt (w27-mensch-k4: `augeFreiGrund` — das Auge unter 2 × 2 reinen Pixeln)
                const grund = g[`${z}Grund`] ? ` (${g[`${z}Grund`]})` : "";
                teile.push(`${z} —${grund}`);
                if (!arg || arg[1] < 1e9) arg = [`${z} ungemessen${grund}`, 1e9];
                continue;
            }
            const br = Math.max(1e-6, b[1] - b[0]);
            const d = x < b[0] ? (b[0] - x) / br : x > b[1] ? (x - b[1]) / br : 0;
            if (d === 0) drin++;
            teile.push(`${z} ${+x.toFixed(3)} [${b[0]}, ${b[1]}]`);
            if (d > 0 && (!arg || d > arg[1])) arg = [`${z} ${+x.toFixed(3)} außerhalb [${b[0]}, ${b[1]}]`, d];
        }
        return { ist: +(drin / n).toFixed(3), taeter: arg ? arg[0] : null, teile: teile.join(" · ") };
    },
    // DAS LICHT-VERHÄLTNIS: E(Sonne + Himmel) / E(Himmel) an der waagrechten 18-%-Karte (`werkbank licht`, die Licht-Bilanz) — nachts
    // trägt der Mond das Richtlicht; ihre Größen daneben (D3: `umgebungAzimut`; die Nacht: `mondTon`) urteilt die Tafel als
    // Neben-Größen (`sollTafelUrteil`), je Uhr der Messung. Der Täter nennt je Licht-Art ihren Anteil über dem Himmel (die Variante
    // jeder Art trägt die Umgebung): das Richtlicht (Ambient und Hemi fielen in licht-eine-skala). Der Schatten-Anteil
    // E(Himmel) / E(alle) fiel (w4-himmel-uhr) als Zwilling: er ist der Kehrwert dieses Maßes im selben Band derselben Quelle.
    lichtVerhaeltnis(ma) {
        const me = ma.messung;
        if (!me || me.werkzeug !== "licht") return { fehler: "keine Messung aus `werkbank licht`" };
        for (const f of ["datum", "stand", "E_alle", "E_umgebung"])
            if (me[f] == null) return { fehler: `die Messung ohne ${f}` };
        if (!(me.E_umgebung > 0 && me.E_alle > me.E_umgebung))
            return { fehler: `E alle ${me.E_alle}, E Himmel ${me.E_umgebung} — die Bilanz misst die Sonne nicht` };
        const ist = +(me.E_alle / me.E_umgebung).toFixed(3),
            ue = (x) => +(x - me.E_umgebung).toFixed(3);
        return {
            ist,
            taeter:
                `E Himmel ${me.E_umgebung} gegen E ${messSonne(me) < 0 ? "Mond" : "Sonne"} ` +
                ue(me.E_richt == null ? me.E_alle : me.E_richt),
            teile: `lichtVerhaeltnis ${ist}`,
        };
    },
    // DER TON DES MONDS (w4-himmel-uhr, die Purkinje-Verschiebung, wo die Kette sie trägt: der Mond-Ton `ATMO_GESETZ.nacht.mond`
    // färbt das Richtlicht unter dem Horizont): B/R (linear) des Richtlichts an der waagrechten Karte — seine Variante trägt die
    // Umgebung, ihr Unterschied zur Umgebung allein ist das Richtlicht selbst.
    mondTon(ma) {
        const me = ma.messung || {},
            [a, u] = [me.L_richt, me.L_umgebung].map((s) => String(s).split("/")),
            d = a.map((x, i) => +(x - u[i]).toFixed(5));
        return d[0] > 0
            ? { ist: +(d[2] / d[0]).toFixed(3), taeter: `Richtlicht ${d.join("/")}` }
            : { fehler: `die Messung ohne Rot im Richtlicht (${d})` };
    },
    // DIE UMGEBUNG HAT EINE RICHTUNG (D3): die senkrechte Karte zur Sonne gegen die von ihr weg, im Himmel allein — der klare
    // Himmel ist zur Sonne heller (Mie-Hof, Rayleigh-Phase; Hillaire mit dem Welt-Gesetz 1,33–1,67). Bis D3 malte die CPU eine
    // azimut-konstante Umgebung: 1,0.
    umgebungAzimut(ma) {
        const me = ma.messung;
        if (!me || me.werkzeug !== "licht") return { fehler: "keine Messung aus `werkbank licht`" };
        const z = me.E_umgebung_zurSonne,
            v = me.E_umgebung_vonSonne;
        if (z == null || v == null)
            return { fehler: "die Messung ohne E_umgebung_zurSonne/vonSonne (vor D3 gemessen)" };
        if (!(v > 0)) return { fehler: `E von der Sonne ${v} — die Bilanz sieht keinen Himmel` };
        return { ist: +(z / v).toFixed(3), taeter: `zur Sonne ${z} gegen von ihr ${v}` };
    },
};
// Die Zeile einer Albedo-Tafel (`mass.rohdatei` { datei, zeile }): gelesen, nie abgeschrieben.
function albedoZeile(ma, q) {
    const ro = ma.rohdatei || {};
    const text = ro.datei ? q.lesen(ro.datei) : null;
    if (text == null) return { fehler: `Rohdatei ${ro.datei} fehlt` };
    let t = null;
    try {
        t = JSON.parse(text);
    } catch {
        return { fehler: `Rohdatei ${ro.datei} ist kein JSON` };
    }
    const z = (t.zeilen || []).find((x) => x.id === ro.zeile);
    if (!z || !z.ist) return { fehler: `Rohdatei ${ro.datei}: Zeile „${ro.zeile}" ohne Ist` };
    // der Stand der Zeile (`zeile.gemessen`, allein nachgezogen — albedo-tafel `tafelNachziehen` mit `nur`), sonst der der Tafel
    const g = z.gemessen || t.gemessen || {};
    const w = g.welt || {},
        l = g.labor || {};
    // beide Seiten tragen ihren Stand (`kernStand`, geschrieben von werkbank `albedo --tafel` und `--labor --datei`)
    return {
        t,
        z,
        stand: `${String(w.datum || "?").slice(0, 10)} ${w.geraet || "?"}`,
        bloecke: [w, l],
        quellen: z.quellen || [],
    };
}
// DER STAND einer Messung: ein Ist gilt für den CODE der Quellen seiner Klasse (`klasse.quellen`: das Gesetzbuch und der Ofen; `messung.quellen`
// die Code-Abdrücke, die das Werkzeug beim Schreiben nimmt, `codeAbdruck`) — nicht für die Version des Stamms (K63-n8: jede
// Integration hebt VERSION und machte jede Zeile veraltet, ohne dass ihr Code sich rührte; Version und Commit stehen als Beleg).
// Ein Block ohne Version, Commit oder Abdruck ist ungeprüft, einer mit fremdem Abdruck „veraltet seit <Commit der Messung>" —
// beides ROT, nie GRÜN. Dieselbe Regel liest die Albedo-Wand je Zeile (albedo-tafel `tafelStand`).
function messStand(bloecke, quellen, q) {
    for (const b of bloecke) {
        const st = b?.stand || {};
        if (!(st.version || b?.version)) return "Stand ungeprüft: die Messung trägt keine Version";
        const sha = st.sha || b?.sha;
        if (!sha) return "Stand ungeprüft: die Messung trägt keinen Commit (stand.sha)";
        for (const d of quellen) {
            const h = b.quellen && b.quellen[d];
            if (!h) return `Stand ungeprüft: die Messung ohne Abdruck von ${d}`;
            if (!ABDRUCK.test(h))
                return `Stand ungeprüft: ${d} trägt eine Prüfsumme alter Form (${h}), keinen Code-Abdruck`;
            const jetzt = q.pruefsumme ? q.pruefsumme(d) : null;
            if (h !== jetzt) return `${veraltetSeit(sha)}: ${d} geändert (${h} → ${jetzt})`;
        }
    }
    return null;
}
// „veraltet seit <Commit>": der Commit, an dem die Messung stand (8 Zeichen; „+geändert", wenn der Baum dort nicht sauber war)
const veraltetSeit = (sha) => `veraltet seit ${String(sha).slice(0, 8)}${/\+geaendert$/.test(sha) ? "+geändert" : ""}`;
MASS_RECHNER.albedoVerhaeltnis = (ma, q) => {
    const a = albedoZeile(ma, q);
    if (a.fehler) return a;
    const v = a.z.ist.verhaeltnis;
    return {
        ist: v,
        taeter: `Labor ${a.z.ist.labor.Y} gegen Welt ${a.z.ist.welt.Y} (${ma.rohdatei.zeile})`,
        stand: a.stand,
        bloecke: a.bloecke,
        quellen: a.quellen,
    };
};
MASS_RECHNER.albedo = (ma, q) => {
    const a = albedoZeile(ma, q);
    if (a.fehler) return a;
    return {
        ist: a.z.ist.welt.Y,
        taeter: `Welt-Albedo ${a.z.ist.welt.Y} (${ma.rohdatei.zeile})`,
        stand: a.stand,
        bloecke: a.bloecke,
        quellen: a.quellen,
    };
};

// Das Band einer Soll-Eigenschaft: eigen (`band` mit Quelle), gerechnet (`rechnung`, nie ein abgeschriebenes Ergebnis) oder
// GELESEN (`verweis` { datei, symbol, feld } in einem Kern — KOPF_SOLL — bzw. { datei, feld, art: "toleranz" } in einer
// Tafel: das Band [1 − t, 1 + t]). Ein Verweis, den nichts liest, ist ein Bruch.
function eigenschaftBand(e, q, wo) {
    const n = [e.band != null, e.rechnung != null, e.verweis != null].filter(Boolean).length;
    if (n !== 1)
        return {
            fehler: `${wo}: Soll ${e.groesse} trägt ${n} statt EINER Quelle des Bands (band · rechnung · verweis)`,
        };
    if (/\[gerechnet\]/.test(e.quelle || "") && !e.rechnung)
        return {
            fehler: `${wo}: Soll ${e.groesse} heißt „[gerechnet]" ohne Rechnung — die Linse rechnet jedes gerechnete Band`,
        };
    if (e.band != null)
        return Array.isArray(e.band) && e.band.length === 2 && (e.band[0] != null || e.band[1] != null)
            ? { band: e.band }
            : { fehler: `${wo}: Soll ${e.groesse} ohne Band [min, max]` };
    if (e.rechnung != null) {
        const r = sollRechnung(e.rechnung, e, q);
        return r.fehler ? { fehler: `${wo}: Soll ${e.groesse}: ${r.fehler}` } : { band: r.band, gerechnet: true };
    }
    const v = e.verweis;
    if (v.symbol) {
        const wert = q.kern ? q.kern(v.datei, v.symbol) : undefined;
        if (wert === undefined)
            return { fehler: `${wo}: Verweis ${v.datei} ${v.symbol} — das Symbol ist dort nicht definiert` };
        // mehrere Züge (`felder`, das Gesicht): je Feld ein Band, gelesen; das Soll des Maßes ist „jeder Zug in seinem Band“ [1, 1]
        if (Array.isArray(v.felder)) {
            if (!v.felder.length) return { fehler: `${wo}: Verweis ${v.datei} ${v.symbol} ohne Felder` };
            const felder = {};
            for (const fe of v.felder) {
                const bf = wert && wert[fe];
                if (!(Array.isArray(bf) && bf.length === 2))
                    return { fehler: `${wo}: Verweis ${v.datei} ${v.symbol}.${fe} trägt kein Band [min, max]` };
                felder[fe] = bf.slice();
            }
            return { band: [1, 1], felder, gelesen: `${v.symbol}.{${v.felder.join(", ")}}` };
        }
        const b = v.feld != null ? wert && wert[v.feld] : wert;
        if (!(Array.isArray(b) && b.length === 2))
            return { fehler: `${wo}: Verweis ${v.datei} ${v.symbol}.${v.feld} trägt kein Band [min, max]` };
        return { band: b.slice(), gelesen: `${v.symbol}.${v.feld}` };
    }
    const text = q.lesen(v.datei);
    if (text == null) return { fehler: `${wo}: Verweis auf ${v.datei} — die Datei fehlt` };
    let t = null;
    try {
        t = JSON.parse(text);
    } catch {
        return { fehler: `${wo}: Verweis auf ${v.datei} — kein JSON` };
    }
    const wert = v.feld ? t[v.feld] : undefined;
    if (v.art === "toleranz" && typeof wert === "number")
        return { band: [+(1 - wert).toFixed(4), +(1 + wert).toFixed(4)], gelesen: `${v.datei} ${v.feld}` };
    return { fehler: `${wo}: Verweis ${v.datei} ${v.feld} — kein lesbares Band (art toleranz)` };
}

// DER CODE-ABDRUCK (K63-n8; eine Kommentarzeile macht keine Zeile veraltet): die Prüfsumme einer Quelle läuft über ihren CODE — die Token-Folge (acorn), ohne
// Kommentare und Leerraum zwischen den Token; JSON kanonisch (geparst, neu geschrieben). Eine andere Dateiart trägt keinen
// Stand (laut, nie still die Bytes); ein Token-Fehler bricht laut. Form `c:` + 16 Hex — eine Prüfsumme anderer Form (die
// Bytes bis K63-n7) ist ungeprüft, nie gleich.
const ABDRUCK = /^c:[0-9a-f]{16}$/;
function codeAbdruck(text, datei) {
    const h = require("crypto").createHash("sha256");
    if (/\.(c|m)?js$/.test(datei)) {
        const acorn = require("acorn");
        const opt = {
            ecmaVersion: "latest",
            sourceType: /\.mjs$/.test(datei) ? "module" : "script",
            allowHashBang: true,
        };
        text = text.replace(/\.VERSION = "[^"]*"/, ".VERSION");
        for (const tok of acorn.tokenizer(text, opt)) h.update(text.slice(tok.start, tok.end) + "\u0000");
    } else if (/\.json$/.test(datei)) h.update(JSON.stringify(JSON.parse(text)));
    else throw new Error(`Code-Abdruck: ${datei} ist keine Code-Datei (js, cjs, mjs, json)`);
    return "c:" + h.digest("hex").slice(0, 16);
}

// DER STAND-LESER: die EINE Stelle, an der Werkzeug (werkbank `--ist`, `albedo --tafel`, diag-albedo-tafel `--labor`)
// und Linse (K5, gate:albedo-tafel) Version, Commit und Abdrücke lesen — AnazhRealm.VERSION aus der Naht des Stamms, der
// Code-Abdruck einer Datei des Baums (`codeAbdruck`); das Urteil ist CI-fest (keine git-Geschichte), nur der Schreiber nimmt
// den Commit, an dem er misst (`gitStand`: SHA, „+geaendert" bei Änderungen an versionierten Dateien außer den Tafeln).
function standLeser(root) {
    const fs = require("fs"),
        path = require("path");
    const gitStand = () => {
        try {
            const { execFileSync } = require("child_process");
            const sha = execFileSync("git", ["-C", root, "rev-parse", "HEAD"]).toString().trim();
            // die Tafeln zählen nicht: in sie schreiben die Werkzeuge selbst ihre Messungen (`--ist`, `--nachziehen`)
            const neu = execFileSync("git", [
                "-C",
                root,
                "status",
                "--porcelain",
                "--untracked-files=no",
                "--",
                ".",
                ":(exclude)spec/abnahme/soll-tafel.json",
                ":(exclude)spec/farbe/albedo-tafel.json",
            ])
                .toString()
                .trim();
            return sha + (neu ? "+geaendert" : "");
        } catch {
            return null;
        }
    };
    // die Version des Stamms (AnazhRealm.VERSION in seiner Versions-Datei): EIN Leser für Werkzeug, Kern-Stand und Urteil,
    // gelesen über den EINEN Datei-Leser (welt-boot `ausDatei`)
    const stammVersion = () =>
        (/AnazhRealm\.VERSION = "([^"]+)"/.exec(
            ausDatei(path.join(root, require("./stamm.cjs").versionsDatei(root)))
        ) || [])[1] || null;
    return {
        gitStand,
        stammVersion,
        pruefsumme,
        // der Stand einer Messung, die viele Klassen trägt (die Albedo-Tafel, K63-n3): die Version und die Prüfsumme JEDES Kerns
        // (cores.manifest.json) und JEDER Stamm-Zone (K63-n4, der Stand über den Inhalt: die Liste der Stamm-Tags,
        // scripts/lib/stamm.cjs `dateien`) — jede Klasse und jede Zeile prüft daraus die Quellen, die sie trägt
        kernStand: () => {
            const m = jsonLesen(path.join(root, "cores.manifest.json"));
            const quellen = {};
            for (const c of m) for (const d of c.scripts) quellen[d] = pruefsumme(d);
            for (const d of require("./stamm.cjs").dateien(root)) quellen[d] = pruefsumme(d);
            return { version: stammVersion(), sha: gitStand(), quellen };
        },
        // DIE QUELLE DES URTEILS (K63-n7, `sollTafelUrteil(tafel, q)`): Haushalt, Datei-Leser, Prüfsumme und die Symbole der Kerne
        // GELESEN — jeder Kern läuft in einer eigenen vm (wie diag-mensch-anatomie), sein Namensraum trägt das Symbol. EINE
        // Quelle für die Linse (K5) und den Schreiber der Tafel (`werkbank … --ist`): beide urteilen mit denselben Zahlen.
        sollQuelle: () => {
            const kerne = {};
            const vm = require("vm");
            return {
                version: stammVersion(),
                pruefsumme,
                haushalt: jsonLesen(path.join(root, "spec", "profiband", "haushalt.json")),
                lesen: (d) => (fs.existsSync(path.join(root, d)) ? ausDatei(path.join(root, d)) : null),
                kern: (d, sym) => {
                    if (!(d in kerne)) {
                        const sb = require("./asset-worker-harness.cjs").kernKontext({ console, Math });
                        sb.window = sb;
                        try {
                            // der Kern in seiner Reihe: die Familien vor ihm (welt-boot `kernFamilien`)
                            for (const f of [...kernFamilien(d), d])
                                vm.runInContext(ausDatei(path.join(root, f)), sb, { filename: f });
                        } catch {}
                        kerne[d] = sb;
                    }
                    for (const v of Object.values(kerne[d]))
                        if (v && typeof v === "object" && v !== kerne[d] && Object.hasOwn(v, sym)) return v[sym];
                    return undefined;
                },
            };
        },
    };
    // ein Kern in Familien (gtx-phyto-familien) trägt ihre Bytes mit: sein Abdruck läuft über die Abdrücke der Reihe, der Kern
    // ohne Familien behält seinen eigenen; `text` steht für den Text von d (der Selbsttest: eine Kommentarzeile, ein Token mehr)
    function pruefsumme(d, text) {
        const p = path.join(root, d);
        if (text == null && !fs.existsSync(p)) return null;
        const lies = (f) => (f === d && text != null ? text : ausDatei(path.join(root, f)));
        const fam = kernFamilien(d);
        if (!fam.length) return codeAbdruck(lies(d), d);
        const reihe = [...fam, d].map((f) => codeAbdruck(lies(f), f)).join("|");
        return "c:" + require("crypto").createHash("sha256").update(reihe).digest("hex").slice(0, 16);
    }
}

// DER EINE SCHUSS (W1-n1; Prüfer W1 R1: drei Tor-Zeilen trugen denselben Schuss dreimal, 988 Zeilen Kopie): misst ein Schuss
// mehrere Ziele (`werkbank bild --ist a,b:L1`), trägt ihn das erste, jedes weitere NENNT es („<id>[:L<n>|:wirkung]") — gelesen
// nur hier, für jedes Maß; ein Name ins Leere oder auf einen Namen ist ein Bruch.
function schussVon(kl, m, bruch) {
    const st = m && typeof m === "object" ? Object.keys(m) : [];
    if (st.length && st.every((L) => /^L\d$/.test(L)))
        return Object.fromEntries(st.map((L) => [L, schussVon(kl, m[L], bruch)]));
    if (typeof m !== "string") return m;
    const [id, teil] = m.split(":"),
        k = kl.find((x) => x.id === id) || {};
    const s =
        teil === "wirkung"
            ? (k.wirkung || {}).messung
            : ((k.mass || {}).messung || {})[teil] || (!teil && (k.mass || {}).messung);
    return s && typeof s === "object" ? s : bruch(`der Schuss „${m}" fehlt in der Tafel`);
}

// DIE UHR EINER MESSUNG (w4-himmel-uhr): die Licht-Bilanz nennt sie (`uhr`, die Uhr ihrer Bühne); ein Block der Bilanz ohne Uhr
// stammt von der Bühne des Mittags (bis w4-himmel-uhr hielt die Bühne nur ihn), jeder andere Block ohne Uhr nennt keine.
// DIE SONNE EINER MESSUNG (Grad, nachts negativ): ihre Richtung `sonnenRichtung` — vor w4-himmel-uhr trug die Bilanz dort das
// Richtlicht, am Mittag die Sonne. Die Messung steht unter der Sonne ihres Solls, wenn beide höchstens 0,5° trennen: die Stufe der
// Sonne (`SONNEN_STUFE_SCHATTIERUNG` 1/255 rad = 0,22°) und drei Stellen der Richtung (≤ 0,06°) liegen darunter.
const messUhr = (me) => (me?.uhr != null ? me.uhr : me?.werkzeug === "licht" ? 0.5 : null);
function messSonne(me, s = me?.sonnenRichtung) {
    return Array.isArray(s) ? (Math.asin(s[1] / Math.hypot(...s)) * 180) / Math.PI : null;
}

// DAS URTEIL DER TAFEL (rein): je Klasse das Soll (eigen, gerechnet oder gelesen), das Budget je LOD-Stufe aus dem Haushalt des
// Profi-Bands (`budget.haushalt`: die Klassen-Zeile ist L0, L1 ≤ 35 %, L2 ≤ 10 % — Nordstern M4; der VRAM-Anteil der Welt nach dem
// Dreiecks-Anteil der Zeile) und das Ist, das DIESE Funktion aus der Rohdatei rechnet. ROT/GRÜN aus Ist und Band, ungemessen ist
// ROT. Die WIRKUNG (die Reihenfolge der AAAA-Karten) = Bildanteil der Klasse am Messort × Abstand zum Band |ln(Ist/Rand)|, beides
// gerechnet; GRÜN wirkt 0. `fehler` sind Brüche der Tafel (Schema, ein Ist von Hand, ein Verweis ohne Ziel oder ohne Leser, ein
// gerechnetes Band ohne Rechnung, eine Messung über ihrem Rauschen) — sie machen die Wand ROT; ein ROTES Maß ist der Auftrag der
// nächsten AAAA-Karte. q = { haushalt, lesen(datei) → Text | null, kern(datei, symbol) → Wert | undefined }.
function sollTafelUrteil(tafel, q) {
    const fehler = [];
    const zeilen = [];
    const haushalt = q?.haushalt || null;
    q = Object.assign({ lesen: () => null }, q);
    const kl = tafel?.klassen || [];
    if (!kl.length) fehler.push("die Tafel trägt keine Klasse (vakuös)");
    const welt = haushalt ? haushalt.band.vramMB - (haushalt.renderZiele?.mb || 0) : null;
    const summeTris = haushalt ? haushalt.klassen.reduce((a, k) => a + (k.dreiecke || 0), 0) : 0;
    const zahl = Number.isFinite;
    const ids = new Set();
    for (const k of kl) {
        const wo = `Klasse ${k.id || "?"}`;
        if (!k.id || ids.has(k.id)) fehler.push(`${wo}: id fehlt oder doppelt`);
        ids.add(k.id);
        if (!(k.referenz || []).some((r) => r.titel && r.technik))
            fehler.push(`${wo}: keine benannte AAA-Referenz (Titel + Technik)`);
        // DIE VORLAGE: ein Soll, das schon im System steht (K57 KOPF_SOLL, K58 BLATT_ATLAS_WEDEL), wird REFERENZIERT —
        // die Linse liest das Symbol im Kern; eine Vorlage ins Leere ist ein Bruch (Prüfer K63 R2: der K58-Verweis fiel still).
        for (const vl of k.vorlage || []) {
            const w = vl?.symbol && q.kern ? q.kern(vl.datei, vl.symbol) : undefined;
            if (w === undefined)
                fehler.push(
                    `${wo}: Vorlage ${vl?.karte || "?"} ${vl?.datei} ${vl?.symbol} — das Symbol ist dort nicht definiert`
                );
        }
        if (!Array.isArray(k.quellen))
            fehler.push(`${wo}: ohne quellen (die Dateien, deren Bytes das Ist trägt) — sein Stand ist unprüfbar`);
        const bruch = (f) => void fehler.push(`${wo}: ${f}`);
        const ma = Object.assign({}, k.mass, { messung: schussVon(kl, k.mass?.messung, bruch) });
        // DAS SOLL JE UHR (w4-himmel-uhr): eine Eigenschaft mit `uhr` gilt der Messung dieser Uhr (`messUhr`), eine ohne jeder;
        // `sonne` (Grad) nennt die Höhe der Sonne, für die sie gilt (`messSonne`). Jede Zeile jeder Uhr steht unter derselben Wand
        // (Quelle, Band, Rechnung); dieselbe Größe zweimal zur selben Uhr ist ein Bruch.
        const uhrM = messUhr(ma.messung);
        const so = k.soll || {};
        const baender = {};
        const uhren = {};
        if (!so.eigenschaften?.length) fehler.push(`${wo}: kein Soll`);
        for (const e of so.eigenschaften || []) {
            if (!e.groesse || !e.quelle) {
                fehler.push(`${wo}: Soll-Eigenschaft ${e.groesse || "?"} ohne Größe oder Quelle`);
                continue;
            }
            const b = eigenschaftBand(e, q, wo),
                u = (uhren[e.groesse] = uhren[e.groesse] || []);
            if (u.includes(e.uhr)) fehler.push(`${wo}: Soll ${e.groesse} zur Uhr ${e.uhr} doppelt`);
            u.push(e.uhr);
            if (b.fehler) fehler.push(b.fehler);
            else if (e.uhr == null || e.uhr === uhrM)
                baender[e.groesse] = Object.assign(b, { uhr: e.uhr, sonne: e.sonne });
        }
        const b = k.budget || {};
        const hz = haushalt ? haushalt.klassen.find((x) => x.id === b.haushalt) : null;
        if (!hz)
            fehler.push(`${wo}: Budget ohne Haushalt-Klasse („${b.haushalt}" fehlt in spec/profiband/haushalt.json)`);
        const stufen = hz
            ? {
                  L0: { dreiecke: hz.dreiecke, befehle: hz.befehle },
                  L1: { dreiecke: Math.round(hz.dreiecke * 0.35), befehle: Math.ceil(hz.befehle * 0.35) },
                  L2: { dreiecke: Math.round(hz.dreiecke * 0.1), befehle: Math.ceil(hz.befehle * 0.1) },
                  vramMB: summeTris ? +((welt * hz.dreiecke) / summeTris).toFixed(1) : null,
              }
            : null;
        if (!MASS_AUFLOESUNG[ma.name])
            fehler.push(`${wo}: Maß „${ma.name}" unbekannt (${Object.keys(MASS_AUFLOESUNG).join(", ")})`);
        for (const f of ["ist", "teile", "taeter"])
            if (ma[f] !== undefined)
                fehler.push(`${wo}: das Maß trägt „${f}" von Hand — Ist und Täter rechnet die Linse aus der Rohdatei`);
        const sb = baender[ma.soll || ma.name];
        // DIE UHR OHNE SOLL (w4-himmel-uhr): trägt das Maß Zeilen je Uhr, aber keine zur Uhr der Messung, ist die Zeile ROT beim
        // Namen der Uhr — kein Bruch der Tafel; ebenso eine Messung, die nicht unter der Sonne ihres Solls steht (die Bühne stellte
        // die Zelle nicht auf ihre Uhr: bis w4-himmel-uhr maß die Bilanz um 0,3 und 0 den Mittag)
        const jeUhr = (uhren[ma.soll || ma.name] || []).filter((x) => x != null),
            sM = messSonne(ma.messung);
        const sF = Object.values(baender).find((x) => x.sonne != null && !(Math.abs(sM - x.sonne) <= 0.5));
        const uhrLos =
            jeUhr.length && !sb
                ? `kein Soll zur Uhr ${uhrM} (nur ${jeUhr.join(", ")})`
                : sF && `Sonne ${sM && +sM.toFixed(2)}° statt ${sF.sonne}° der Uhr ${sF.uhr}`;
        if (!sb && !jeUhr.length)
            fehler.push(`${wo}: das Maß ${ma.name} hat kein Soll-Band (soll „${ma.soll || ma.name}")`);
        for (const e of so.eigenschaften || [])
            if (e.verweis && (ma.soll || ma.name) !== e.groesse)
                fehler.push(`${wo}: Verweis ${e.verweis.datei} (${e.groesse}) — kein Maß liest ihn`);
        const band = sb ? sb.band : null;
        const rechner = MASS_RECHNER[ma.name];
        const r = !rechner
            ? { fehler: "kein Rechner" }
            : ma.messung == null && !ma.rohdatei
              ? { ungemessen: true }
              : rechner(ma, q, sb ? sb.band : null, sb, baender);
        // DIE NEBEN-GRÖSSEN: trägt die Klasse neben dem Maß weitere Größen mit Rechner (die Licht-Bilanz D3: umgebungAzimut, die
        // Nacht: mondTon — je Uhr der Messung; das Haar: die Albedo seiner Zeile), urteilt das Maß über alle — eine Größe außerhalb ihres Bands,
        // ungemessen oder veraltet hält es offen: ROT mit ihrem Namen, nie GRÜN
        for (const [g, b] of Object.entries(baender))
            if (g !== (ma.soll || ma.name) && MASS_RECHNER[g] && !r.fehler && !r.ungemessen) {
                const x = MASS_RECHNER[g](ma, q),
                    [u, o] = b.band;
                const aus = x.fehler || (x.bloecke && messStand(x.bloecke, x.quellen, q));
                r.teile = `${r.teile ? r.teile + " · " : ""}${g} ${aus ? "—" : x.ist} [${u == null ? "–" : u}; ${o == null ? "–" : o}]`;
                const raus = aus
                    ? `${g}: ${aus}`
                    : (u != null && x.ist < u) || (o != null && x.ist > o)
                      ? `${g} ${x.ist} außerhalb (${x.taeter})`
                      : null;
                if (raus) r.offen = r.offen ? `${r.offen} · ${raus}` : raus;
            }
        if (r.fehler) fehler.push(`${wo}: ${r.fehler}`);
        const ist = zahl(r.ist) ? r.ist : null;
        // der Stand der Messung: veraltet oder ungeprüft ist ROT ohne Wirkung (die Zahl bleibt sichtbar)
        const bloecke = r.bloecke || (ma.messung ? [ma.messung] : []);
        // die Quellen der Klasse und die der gelesenen Zeile (die Albedo-Tafel trägt je Zeile ihre Kerne und Stamm-Zonen)
        const stand =
            ist != null && Array.isArray(k.quellen)
                ? messStand(bloecke, [...new Set([...k.quellen, ...(r.quellen || [])])], q)
                : null;
        const e = MASS_AUFLOESUNG[ma.name] || 0.01;
        const weit = (rand) => Math.abs(Math.log((ist + e) / (rand + e)));
        let urteil = "ROT",
            grund = null,
            abstand = null;
        if (ist == null) grund = `${ma.name} ungemessen`;
        else if (stand) grund = `${ma.name} ${ist} — ${stand}`;
        else if (uhrLos) grund = `${ma.name} ${ist} — ${uhrLos}`;
        else if (band && band[0] != null && ist < band[0]) {
            grund = `${ma.name} ${ist} < ${band[0]}`;
            abstand = weit(band[0]);
        } else if (band && band[1] != null && ist > band[1]) {
            grund = `${ma.name} ${ist} > ${band[1]}`;
            abstand = weit(band[1]);
        } else if (band) {
            urteil = "GRÜN";
            abstand = 0;
        }
        // ein Maß, das nicht jede Stufe sah (milchweiss: eine Stufe des Kerns ohne Schuss), ist offen — ROT, nie GRÜN
        if (ist != null && !stand && !uhrLos && r.offen) {
            if (urteil === "GRÜN") abstand = null;
            urteil = "ROT";
            grund = grund ? `${grund} · ${r.offen}` : `${ma.name} ${ist} — ${r.offen}`;
        }
        // DER BENANNTE MANGEL: trägt die Klasse einen Mangel mit Quelle (Augen-Befund, Plan), muss ihr Maß ihn sehen. DER GEHEILTE MANGEL trägt
        // Befund, Quelle, Bild-Paar und Warum in Zahlen. Widerspricht ein GEMESSENES Maß dem Stand der Klasse (GRÜN neben dem
        // Mangel: blind oder geheilt ohne Bild-Paar; ROT neben geheilt: der Mangel ist zurück), urteilt die ZEILE ROT beim Namen —
        // nie ein Bruch der Tafel (ein abgewiesenes ehrliches ROT wäre fail-soft); veraltet steht ohnehin ROT bis zur Neumessung
        const mg = k.wirkung?.mangel;
        if (mg != null && !(mg.befund && mg.quelle)) fehler.push(`${wo}: der Mangel ohne Befund oder Quelle`);
        const gh = k.wirkung?.geheilt;
        if (
            gh != null &&
            !(gh.befund && gh.quelle && gh.warum && Array.isArray(gh.bildPaar) && gh.bildPaar.length === 2)
        )
            fehler.push(`${wo}: der geheilte Mangel ohne Befund, Quelle, Warum oder Bild-Paar`);
        else if (gh != null)
            for (const p of gh.bildPaar)
                if (bildPfadFehler(p)) fehler.push(`${wo}: das Bild-Paar: ${bildPfadFehler(p)}`);
        if (gh != null && mg) fehler.push(`${wo}: der Mangel steht und heißt zugleich geheilt`);
        const widerspruch =
            ist == null || stand || uhrLos
                ? null
                : mg && urteil === "GRÜN"
                  ? `der benannte Mangel „${mg.befund}" (${mg.quelle}) steht, das Maß ${ma.name} ist GRÜN — es sieht ihn nicht`
                  : gh && urteil !== "GRÜN"
                    ? `der Mangel „${gh.befund}" heißt geheilt, das Maß ${ma.name} ist ${urteil} — er ist zurück`
                    : null;
        if (widerspruch) {
            if (urteil === "GRÜN") abstand = null;
            urteil = "ROT";
            grund = `${grund || `${ma.name} ${ist}`} · ${widerspruch}`;
        }
        // der Bildanteil: aus der Messung des Maßes, sonst aus dem Bild der Wirkung (`--ist <id>:wirkung`), von Hand nur ohne Bild
        // und mit Quelle (das Licht: jedes Pixel)
        let anteil = zahl(r.anteil) ? r.anteil : null;
        const wi = Object.assign({}, k.wirkung, { messung: schussVon(kl, k.wirkung?.messung, bruch) });
        if (anteil == null && wi.messung) {
            const fw = bildMessungFehler(wi.messung);
            if (fw) fehler.push(`${wo}: das Bild der Wirkung: ${fw}`);
            else anteil = pixelSumme(wi.messung) / flaeche(wi.messung);
        }
        if (zahl(wi.anteil)) {
            if (zahl(r.anteil) || wi.messung)
                fehler.push(`${wo}: der Bildanteil steht von Hand neben einer Messung — er kommt aus ihr`);
            else if (!wi.quelle) fehler.push(`${wo}: der Bildanteil von Hand ohne Quelle`);
            else anteil = wi.anteil;
        }
        const me = (r.bloecke && r.bloecke[0]) || ma.messung;
        zeilen.push({
            id: k.id,
            titel: k.titel,
            mass: ma.name,
            ist,
            band,
            bandArt: sb ? (sb.gerechnet ? "gerechnet" : sb.gelesen ? `gelesen ${sb.gelesen}` : "eigen") : null,
            urteil,
            grund,
            taeter: urteil === "ROT" ? r.taeter || null : null,
            teile: r.teile || null,
            anteil: anteil == null ? null : +anteil.toFixed(3),
            wirkung: anteil == null || abstand == null ? null : +(anteil * abstand).toFixed(3),
            veraltet: !!stand,
            stand:
                r.stand ||
                (me?.datum
                    ? `${String(me.datum).slice(0, 10)} ${String(me.stand.sha || "").slice(0, 8)} ${me.geraet.adapter || ""}`.trim()
                    : null),
            stufen,
        });
    }
    // DIE REIHENFOLGE nach Wirkung: ROT gemessen (Wirkung absteigend), ROT ungemessen, GRÜN
    const rangVon = (z) => (z.urteil === "GRÜN" ? 2 : z.ist == null || z.veraltet ? 1 : 0);
    zeilen.sort((a, b) => rangVon(a) - rangVon(b) || (b.wirkung || 0) - (a.wirkung || 0));
    zeilen.forEach((z, i) => (z.rang = i + 1));
    return { ok: fehler.length === 0, fehler, zeilen, rot: zeilen.filter((z) => z.urteil === "ROT").length };
}
function sollTafelZeile(z) {
    const b = z.band ? `[${z.band[0] == null ? "−∞" : z.band[0]}, ${z.band[1] == null ? "∞" : z.band[1]}]` : "?";
    const s = z.stufen;
    const bud = s
        ? `L0 ${s.L0.dreiecke}/${s.L0.befehle} · L1 ${s.L1.dreiecke}/${s.L1.befehle} · L2 ${s.L2.dreiecke}/${s.L2.befehle} · ${s.vramMB} MB`
        : "kein Budget";
    const w =
        z.wirkung != null
            ? ` · Wirkung ${z.wirkung} (Anteil ${z.anteil})`
            : z.urteil === "ROT" && z.ist != null && !z.veraltet
              ? " · Wirkung ungemessen (der Bildanteil fehlt)"
              : "";
    return (
        `${z.rang}. ${z.urteil === "ROT" ? "ROT " : "GRÜN"} ${z.id}: ${z.mass} ${z.ist == null ? "—" : z.ist} Soll ${b} (${z.bandArt || "?"})${w}` +
        `${z.urteil === "ROT" ? ` — ${z.grund}${z.taeter ? ` · Täter ${z.taeter}` : ""}` : ""}` +
        `${z.teile ? ` · ${z.teile}` : ""} · Budget ${bud}${z.stand ? ` · gemessen ${z.stand}` : ""}`
    );
}

// DER SELBSTTEST der Soll-Tafel (rein): die Teilung zeigt die Klasse ohne ihren Schatten und ohne ihre Wurzel, ein Misch-Pixel
// zählt einmal, das Rauschen zweier gleicher Schüsse ist 0; die Maße treffen ihre Eichpunkte (Detail flach 0, der ideale Spiegel
// ≥ 0,95, 1/f^β fällt mit β, die Lücke einer Wiese mit LAI 2 liest LAI 2); jeder eingeschmuggelte Bruch der Tafel fällt
// beim Namen; das Ist kommt aus der Rohdatei (eine geänderte Albedo-Tafel ändert das Urteil, ein Ist von Hand ist ein Bruch);
// ein Ist außerhalb ist ROT, ein ungemessenes nie GRÜN. Rückgabe: Liste der Brüche (leer = grün).
function sollTafelSelbsttest(tafel, q) {
    const v = [];
    const W = 16,
        H = 12;
    const bild = (f) => {
        const u = new Uint8Array(W * H * 4);
        for (let y = 0; y < H; y++)
            for (let x = 0; x < W; x++) {
                const c = f(x, y);
                u.set([c, c, c, 255], (y * W + x) * 4);
            }
        return u;
    };
    // die Klasse A ein Quadrat x 4–9, y 2–7, ihre Wurzel unter dem Boden x 7–8, y 9–10 (in keinem Schuss sichtbar: der Boden
    // deckt sie), ein Verdecker davor x 4–5; die Klasse B (der Boden) y ≥ 8; ein Misch-Pixel (3, 8): A über dem Boden, beide
    // ändern es, A stärker. G ohne Schattenwurf der Klassen — ihr Schatten (in F) zählt nicht.
    const inA = (x, y) => x >= 4 && x <= 9 && y >= 2 && y <= 7;
    const vor = (x) => x === 4 || x === 5;
    const misch = (x, y) => x === 3 && y === 8;
    const G = bild((x, y) => (inA(x, y) ? (vor(x) ? 30 : 200) : misch(x, y) ? 170 : y > 7 ? 120 : 220));
    const OA = bild((x, y) => (inA(x, y) && vor(x) ? 30 : misch(x, y) ? 120 : y > 7 ? 120 : 220));
    const OB = bild((x, y) => (inA(x, y) ? (vor(x) ? 30 : 200) : misch(x, y) ? 210 : 220));
    const { teil, misch: nm } = wirkungTeilung(G, [OA, OB], W, H, 18);
    let falsch = 0;
    for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
            const e = (inA(x, y) && !vor(x)) || misch(x, y) ? 1 : y > 7 ? 2 : 0;
            if (teil[y * W + x] !== e) falsch++;
        }
    if (falsch) v.push(`Wirkung: ${falsch} Pixel falsch (Wurzel, Verdecker oder Misch-Pixel in der falschen Klasse)`);
    if (nm !== 1) v.push(`Wirkung: ${nm} Misch-Pixel statt 1`);
    // DIE KENNUNG (w28-kante-mass, `kennTeilung`): A das Quadrat (Tiefe 0,5) vor dem Grund B (y ≥ 6, Tiefe 0,7), der Verdecker
    // x 4–5 davor (0,2, keine Klasse), der Himmel 1; die Blende der Karte: (9, 2) zeichnet A in 3 von 4 Bildern (gehört A),
    // (9, 3) in 1 (Himmel), (9, 7) in 1 vor B (gehört B, gemischt). Dazu dieselbe Szene auf doppelter Leinwand (die Tiefe in der
    // Skala der Szene) und die zwei Mutanten der alten Teilung beim Namen.
    {
        const N = 4;
        const fl = (w, h, f) => Float32Array.from({ length: w * h }, (_, p) => f(p % w, (p / w) | 0));
        const vorK = (x, y) => (x === 4 || x === 5) && y >= 2 && y <= 7;
        const blende = (x, y, f) => (x === 9 && (y === 3 || y === 7) ? f === 0 : x === 9 && y === 2 ? f < 3 : true);
        const tiefe = (ohneA, ohneB) =>
            Array.from({ length: N }, (_, f) =>
                fl(W, H, (x, y) => (vorK(x, y) ? 0.2 : !ohneA && inA(x, y) && blende(x, y, f) ? 0.5 : !ohneB && y >= 6 ? 0.7 : 1))
            );
        const DG = tiefe(false, false);
        const Z = [kennZaehl(DG, tiefe(true, false)), kennZaehl(DG, tiefe(false, true))];
        const k1 = kennTeilung(Z, N, W, H, W, H),
            k2 = kennTeilung(Z, N, W, H, 2 * W, 2 * H);
        const sollK = (x, y) => (vorK(x, y) ? 0 : inA(x, y) && !(x === 9 && (y === 3 || y === 7)) ? 1 : y >= 6 ? 2 : 0);
        let fk = 0,
            fk2 = 0;
        for (let y = 0; y < H; y++)
            for (let x = 0; x < W; x++) {
                if (k1.teil[y * W + x] !== sollK(x, y)) fk++;
                for (let j = 0; j < 4; j++) if (k2.teil[(2 * y + (j >> 1)) * 2 * W + 2 * x + (j & 1)] !== sollK(x, y)) fk2++;
            }
        if (fk) v.push(`Kennung: ${fk} Pixel falsch (Verdecker, Blende der Karte oder Grund in der falschen Klasse)`);
        if (fk2) v.push(`Kennung: ${fk2} Pixel der doppelten Leinwand falsch (das Pixel liegt nicht auf seinem Tiefe-Pixel)`);
        if (k1.misch !== 1) v.push(`Kennung: ${k1.misch} Misch-Pixel statt 1`);
        // MUTANTE „Laub vor gleichfarbigem Laub": A und B tragen dieselbe Farbe — ohne A zeigt das Pixel B wie mit A, die
        // Wirkungs-Teilung verliert jedes A-Pixel vor B; die Kennung hält sie
        const farbe = (ohneA, ohneB) =>
            bild((x, y) => (vorK(x, y) ? 30 : !ohneA && inA(x, y) ? 100 : !ohneB && y >= 6 ? 100 : 220));
        const alt = wirkungTeilung(farbe(false, false), [farbe(true, false), farbe(false, true)], W, H, 18).teil;
        let verloren = 0,
            vorB = 0;
        for (let p = 0; p < W * H; p++)
            if (k1.teil[p] === 1 && p / W >= 6) (vorB++, (verloren += alt[p] !== 1));
        if (!(vorB === 7 && verloren === vorB))
            v.push(`Mutante „Laub vor gleichfarbigem Laub" bleibt ungenannt: die Farbe verliert ${verloren} von ${vorB} A-Pixeln vor B (MUSS alle 7)`);
        // MUTANTE „gleiche Pixel, zwei frei-Werte": eine Krone (Tiefe 0,5) vor Laub derselben Farbe (Zeilen 12–20, 0,7), G Pixel für
        // Pixel dasselbe, nur das Rauschen von O unter / über der Schwelle — die Farbe reißt die Krone einmal in zwei Hälften
        // (die kleine schwebt frei) und einmal nicht; die Kennung liest an beiden dieselbe Maske, frei 0
        const n2 = 32;
        const krone = (x, y) => Math.hypot(x - 16, y - 17) < 10,
            laub = (x, y) => y >= 12 && y <= 20 && krone(x, y); // das Laub dahinter, ganz von der Krone gedeckt
        const B2 = (f) => {
            const u = new Uint8Array(n2 * n2 * 4);
            for (let p = 0; p < n2 * n2; p++) u.set([f(p % n2, (p / n2) | 0), 90, 60, 255], p * 4);
            return u;
        };
        const G2 = B2((x, y) => (krone(x, y) ? 100 : 220));
        const frei = (teil) =>
            klassenMasse(G2, Uint8Array.from(teil, (q) => +(q === 1)), n2, n2, Uint8Array.from(teil, (q) => +(q === 0)), null, null).frei; // prettier-ignore
        const [f1, f2] = [104, 120].map((r) => frei(wirkungTeilung(G2, [B2((x, y) => (laub(x, y) ? r : 220)), G2], n2, n2, 18).teil));
        const tf = (ohneA, ohneB) => [fl(n2, n2, (x, y) => (!ohneA && krone(x, y) ? 0.5 : !ohneB && laub(x, y) ? 0.7 : 1))];
        const DK = tf(false, false);
        const kf = frei(kennTeilung([kennZaehl(DK, tf(true, false)), kennZaehl(DK, tf(false, true))], 1, n2, n2, n2, n2).teil);
        if (!(f1 > 0.05 && f2 === 0))
            v.push(`Mutante „gleiche Pixel, zwei frei-Werte" bleibt ungenannt: die Farbe liest frei ${f1} und ${f2} (MUSS > 0,05 und 0)`);
        if (kf !== 0) v.push(`Kennung: die ganze Krone liest frei ${kf} (Soll 0)`);
    }
    // DIE VERBORGENE KLASSE (w28-blueten-bild, `verborgenHalten`): ein Takt stempelt je Bild die Zahl jeder Senke über den Schreiber
    // der Basis (der Aufruf über die Welt-Klasse, wie `AnazhRealm._instanzZahl`) — ohne Wache zeigt er die verborgene Blume wieder
    // (der alte Täter, MUSS hier sichtbar werden), mit Wache bleibt sie verborgen, das Gras daneben zeichnet, danach schreibt der
    // Stamm wie vorher
    {
        class Stamm {
            static _instanzZahl(m, n) {
                m.count = n;
                m.visible = n > 0;
            }
        }
        class Welt extends Stamm {}
        const [blume, gras] = [{ count: 50, visible: true }, { count: 9, visible: true }];
        const takt = () => (Welt._instanzZahl(blume, 50), Welt._instanzZahl(gras, 9));
        blume.visible = false;
        takt();
        if (blume.visible !== true) v.push("Mutante „der Takt stempelt die Zahl“ bleibt ungenannt: die verborgene Blume blieb ohne Wache verborgen");
        blume.visible = false;
        const lass = verborgenHalten(Welt, new Set([blume]));
        takt();
        if (blume.visible !== false) v.push("Verborgen: der Takt zeigt die verborgene Klasse streuNah:blume wieder (`_instanzZahl` an der Wache vorbei)");
        if (gras.visible !== true) v.push("Verborgen: die Wache verbirgt eine Senke außerhalb der Klasse");
        if (Object.prototype.hasOwnProperty.call(Welt, "_instanzZahl")) v.push("Verborgen: die Wache legt einen Zwilling des Schreibers an die Welt-Klasse");
        lass();
        takt();
        if (blume.visible !== true) v.push("Verborgen: nach der Messung schreibt der Stamm die Zahl nicht wie vorher");
    }
    if (bildRauschen(G, G, W, H, 18).anteil !== 0) v.push("Rauschen: zwei gleiche Schüsse rauschen");
    if (bildRauschen(G, OA, W, H, 18).pixel !== 25) v.push("Rauschen: 25 geänderte Pixel nicht gezählt");
    // das Mikro-Detail (material.K2): ein Schachbrett nyquist 1, ein Verlauf 0 und glatt, das Spektrum 1/f^β trifft sein β
    {
        const n = 64,
            v1 = new Uint8Array(n * n).fill(1),
            grau = (f) =>
                Uint8Array.from({ length: n * n * 4 }, (_, i) =>
                    i % 4 === 3 ? 255 : f((i >> 2) % n, ((i >> 2) / n) | 0)
                );
        const sb = klassenMasse(
            grau((x, y) => ((x + y) & 1 ? 60 : 180)),
            v1,
            n,
            n
        );
        const vl = klassenMasse(
            grau((x) => 40 + x),
            v1,
            n,
            n
        );
        // das Korn im Schatten (Luma 6–8): glatt und beim Namen dunkel, der helle Verlauf glatt und nie dunkel
        const kd = klassenMasse(
            grau((x, y) => 6 + ((x + 2 * y) % 3)),
            v1,
            n,
            n
        ).glattDunkel;
        if (!(
            sb.nyquist > 0.99 &&
            vl.nyquist < 0.01 &&
            vl.glatt === 1 &&
            sb.glatt === 0 &&
            vl.glattDunkel === 0 &&
            kd === 1
        ))
            v.push(
                `Maß Mikro: Schachbrett ${sb.nyquist}/${sb.glatt}, Verlauf ${vl.nyquist}/${vl.glatt}/${vl.glattDunkel}, Schatten ${kd} statt 1/0, 0/1/0, 1`
            );
        for (const b of [0, 1, 2]) {
            const ist = klassenMasse(rauschBild(n, b, 7919), v1, n, n).beta;
            if (!(Math.abs(ist - b) < 0.35)) v.push(`Maß Mikro: β ${b} gemessen als ${ist}`);
        }
        // DAS URTEIL DER ARMLÄNGE (w28-stadt-grund): ein lesbarer Kopfstein (8 Pixel im Läufer-Verband, die Fuge dunkel, Bruchton ±12 %,
        // der Kopf zur Fuge dunkler) ist grün, derselbe im Schatten (Luma ~20) und das Korn im Schatten ohne Fuge (Luma 20, zwei
        // schräge Wellen von 8–9 Pixeln: σ 3,5 — das Maß davor nannte es glatt) ebenso; das Raster und das weiße Rauschen ROT als
        // Pixel-Rauschen, der Verlauf ROT ohne Korn, die Pose ohne Fels ROT. DIE MUTANTE ist das Maß davor (nyquist ≥ 0,15): sie
        // nennt das Raster grün und den Stein rot — derselbe Test muss sie fallen sehen.
        const stein = (h) =>
            grau((x, y) => {
                const [xs, r] = [x + ((y >> 3) & 1) * 4, y >> 3];
                const d = Math.min(y & 7, 7 - (y & 7), xs & 7, 7 - (xs & 7));
                return d
                    ? h * (0.88 + (((xs >> 3) * 73 + r * 151) % 23) / 92) * (1 - 0.25 * (1 - Math.min(1, d / 4)) ** 2)
                    : 0.45 * h;
            });
        const korn = grau((x, y) => 20 + 4 * Math.sin(x * 0.7 + y * 0.3) + 3 * Math.sin(y * 0.8 - x * 0.2 + 1));
        const faelle = [stein(130), stein(22), korn, rauschBild(n, 0, 7919)]
            .map((b) => klassenMasse(b, v1, n, n))
            .concat(sb, vl);
        const soll = ["", "", "", "Pixel-Rauschen", "Pixel-Rauschen", "kein Korn"];
        const arm = (u, k) => u({ ausdruck: "fels", arm: { soll: 1, ist: 1 }, klassen: k }).join();
        faelle.forEach(
            (m, i) =>
                (soll[i] ? !arm(armUrteil, { boden: m }).includes(soll[i]) : arm(armUrteil, { boden: m })) &&
                v.push(`Urteil Arm ${i}: ${arm(armUrteil, { boden: m })}`)
        );
        if (faelle.every((m, i) => !soll[i] === (m.nyquist >= 0.15 && m.glatt <= 0.1)))
            v.push("Urteil Arm: die Mutante nyquist ≥ 0,15 fiel nicht");
        if (arm(armUrteil, {}) !== "POSE fels: 0 im Bild, Mitte 1 m") v.push(`Urteil Arm Pose: ${arm(armUrteil, {})}`);
    }
    // DIE SPIEGEL-TREUE (D10, A13) geeicht an einer gebauten Welt, je Pixel per Strahl (Kamera 2 m über dem See, waagrecht, 60°;
    // rechts ein Sandstreifen 0,4 m hoch, Bäume dahinter, fern ein Ufer mit Wald, Wolken-Bänder): der ideale Spiegel (F = 1) → ≥ 0,95
    // (die Ufer-Achse bis A13: 0,37), unter dem Fresnel-Verlauf je Zeile (2 % → 100 %) > 0,9; ohne Himmel im Wasser und 12 px
    // versetzt → unter dem Soll 0,6; ein Wasser ohne Bild (Verlauf) → 0; das Foto Llyn Padarn (480 × 265) vor einer Kulisse (das Ufer
    // eine Wand, deren Fuß die Zeile 141,5 trifft) → 0,922 im Soll [0,6, ∞]
    {
        const kamera = (Wk, Hk) => {
            const [f, a, h, A, B] = [1.732, Wk / Hk, 2, 1000 / (0.1 - 1000), 100 / (0.1 - 1000)];
            const vp = [f / a, 0, 0, 0, 0, f, 0, 0, 0, 0, A, -1, 0, -f * h, B, 0],
                ivp = [a / f, 0, 0, 0, 0, 1 / f, 0, 0, 0, h / B, 0, 1 / B, 0, (h * A) / B, -1, A / B];
            const strahl = (x, y) =>
                [((((x + 0.5) / Wk) * 2 - 1) * a) / f, (1 - ((y + 0.5) / Hk) * 2) / f, -1].map(
                    (c, _i, s) => c / Math.hypot(...s)
                );
            return {
                f,
                h,
                vp,
                ivp,
                strahl,
                auge: [0, h, 0],
                tw: Wk,
                th: Hk,
                tiefe: new Float32Array(Wk * Hk),
                ndc: (t) => (A * -t + B) / t,
            };
        };
        const [Ws, Hs, K] = [384, 216, kamera(384, 216)];
        const kisten = [
            [5, -5, -400, 400, 0.4, 10, (x, y, z) => 150 + 25 * ((Math.floor(x) + Math.floor(z)) & 1)],
            [-400, -5, -600, 400, 1, -150, () => 110],
        ];
        for (let i = 0; i < 12; i++)
            kisten.push([
                9 + (i % 3) * 4,
                0,
                -10 - i * 7,
                10.5 + (i % 3) * 4,
                5 + ((i * 7) % 9),
                -8.5 - i * 7,
                (x, y) => (y > 3 ? 75 + 25 * (Math.floor(y * 2) & 1) : 35),
            ]);
        for (let i = 0; i < 30; i++)
            kisten.push([
                -160 + i * 11,
                0,
                -156,
                -154 + i * 11,
                10 + ((i * 5) % 17),
                -150,
                (x, y) => 50 + 3 * ((y * 3) % 7),
            ]);
        const spur = (o, d) => {
            let [t, ton] = [Infinity, null];
            for (const k of kisten) {
                const [u, w] = [0, 1, 2]
                    .map((i) => [(k[i] - o[i]) / d[i], (k[i + 3] - o[i]) / d[i]])
                    .reduce(
                        ([a, b], [c, e]) => [Math.max(a, Math.min(c, e)), Math.min(b, Math.max(c, e))],
                        [1e-4, Infinity]
                    );
                if (u < w && u < t) [t, ton] = [u, k[6]];
            }
            if (d[1] < 0 && -o[1] / d[1] < t) return { t: -o[1] / d[1], wasser: true };
            if (ton) return { t, L: ton(o[0] + t * d[0], o[1] + t * d[1], o[2] + t * d[2]) };
            return {
                himmel: true,
                L: 120 + 80 * d[1] + 40 * (Math.sin(Math.atan2(d[0], -d[2]) * 11 + d[1] * 30) > 0.4),
            };
        };
        // das Bild des Spiegels zum Strahl durch (x, y): der an der Ebene gespiegelte Strahl aus seinem Treffer
        const bild = (x, y, d = K.strahl(x, y)) =>
            d[1] < 0 ? spur([(-K.h / d[1]) * d[0], 0, (-K.h / d[1]) * d[2]], [d[0], -d[1], d[2]]) : { L: 25 };
        const namen = ["ideal", "fresnel", "ohneHimmel", "verschoben", "verlauf"],
            B5 = namen.map(() => new Uint8Array(Ws * Hs * 4)),
            mw = new Uint8Array(Ws * Hs);
        for (let p = 0; p < Ws * Hs; p++) {
            const [x, y] = [p % Ws, Math.floor(p / Ws)],
                s = spur(K.auge, K.strahl(x, y)),
                r = s.wasser && bild(x, y),
                F = 0.02 + 0.98 * (1 - (1 - ((y + 0.5) / Hs) * 2) / -K.f) ** 5;
            K.tiefe[p] = s.himmel ? 1 : K.ndc(-s.t * K.strahl(x, y)[2]);
            mw[p] = s.wasser ? 1 : 0;
            const w = s.wasser
                ? [r.L, F * r.L + (1 - F) * 25, r.himmel ? 25 : r.L, bild(x, y - 12).L, 60 + y / 4]
                : namen.map(() => s.L);
            B5.forEach((b, i) => b.set([w[i], w[i], w[i], 255], p * 4));
        }
        const soll = [(r) => r >= 0.95, (r) => r > 0.9, (r) => r < 0.6, (r) => r < 0.6, (r) => Math.abs(r) < 0.3];
        B5.forEach((b, i) => {
            const r = klassenMasse(b, mw, Ws, Hs, null, null, K).spiegelTreue;
            if (!soll[i](r))
                v.push(`Maß spiegelTreue: der Spiegel „${namen[i]}" ${r} (Soll ${soll[i].toString().slice(7)})`);
        });
        // DIE EBENE (material.K4): dieselbe Welt um z gedreht (x, y, z) → (−y, x, z) — der See wird eine senkrechte Scheibe mit
        // der Normale (−1, 0, 0), der ideale Spiegel bleibt ≥ 0,95. Die Matrizen spaltenweise wie three: vp' = vp · R⁻¹ (die
        // Spalten x' = −y, y' = x), ivp' = R · ivp (je Spalte (a, b, c, d) → (−b, a, c, d))
        const vp = [...K.vp.slice(4, 8).map((x) => -x), ...K.vp.slice(0, 4), ...K.vp.slice(8)],
            ivp = K.ivp.map((x, i) => [-K.ivp[i + 1], K.ivp[i - 1], x, x][i % 4]);
        const Kd = { ...K, vp, ivp, auge: [-K.h, 0, 0], normale: [-1, 0, 0] };
        const rd = klassenMasse(B5[0], mw, Ws, Hs, null, null, Kd).spiegelTreue;
        if (!(rd >= 0.95)) v.push(`Maß spiegelTreue: die senkrechte Scheibe ${rd} (Soll ≥ 0,95)`);
        const fs = require("fs"),
            foto = require("path").join(__dirname, "..", "..", "spec", "abnahme", "llyn-padarn.png");
        const b = fs.existsSync(foto) ? pngLesen(fs.readFileSync(foto)) : null;
        if (!b) v.push("Maß spiegelTreue: das Foto spec/abnahme/llyn-padarn.png fehlt");
        else {
            const [Kf, mf] = [kamera(b.W, b.H), new Uint8Array(b.W * b.H)];
            for (let p = 0, wand = (Kf.h * Kf.f * b.H) / 2 / (141.5 - b.H / 2); p < b.W * b.H; p++) {
                const y = Math.floor(p / b.W);
                mf[p] = y >= 141 ? 1 : 0;
                Kf.tiefe[p] = Kf.ndc(mf[p] ? (Kf.h * Kf.f) / -(1 - ((y + 0.5) / b.H) * 2) : wand);
            }
            const rf = klassenMasse(b.u8, mf, b.W, b.H, null, null, Kf).spiegelTreue;
            if (!(Math.abs(rf - 0.922) < 0.005)) v.push(`Maß spiegelTreue: Llyn Padarn ${rf} statt 0,922`);
        }
    }
    const mA = new Uint8Array(W * H);
    for (let p = 0; p < W * H; p++) mA[p] = teil[p] === 1 ? 1 : 0;
    // die Klasse A zeigt 200, das Misch-Pixel 170: Mittel (24·200 + 170)/25
    if (!(Math.abs(klassenMasse(G, mA, W, H).luma - (24 * 200 + 170) / 25) < 1e-6))
        v.push("Maß luma: die Klasse liest falsch");
    // die Rechnung klarerTag kehrt am Mittag das Band um (der Eichpunkt im Licht je Uhr, unten)
    // der Blatt-Flächen-Index: eine Wiese mit LAI 2, Lücke je Band exp(−G·LAI/cos θ), liest LAI 2
    const cos = [0.6, 0.3, 0.15, 0.1, 0.05];
    const baender = [0, 2, 5, 10, 14, 30];
    const halmZ = [],
        grundZ = [];
    for (const c of cos) {
        const P = Math.exp((-0.5 * 2) / c);
        grundZ.push(Math.round(1e6 * P));
        halmZ.push(1e6 - Math.round(1e6 * P));
    }
    const laiMe = {
        werkzeug: "bild",
        datum: "x",
        stand: { sha: "x" },
        geraet: { adapter: "x" },
        leinwand: [1000, 1000],
        schwelle: 18,
        rauschen: { anteil: 0 },
        klassen: { "halm:L0": { pixel: 1 }, grund: { pixel: 1 } },
        abstand: { baender, ring: 14, cos, klassen: { "halm:L0": halmZ, grund: grundZ } },
    };
    const lai = MASS_RECHNER.laiWirk({ messung: laiMe, rechnung: { G: 0.5, halm: "^halm:", grund: "^grund$" } });
    if (!(Math.abs(lai.ist - 2) < 0.02))
        v.push(`Maß laiWirk: eine Wiese mit LAI 2 liest ${lai.ist}${lai.fehler ? " — " + lai.fehler : ""}`);
    // die Farbton-Streuung: ein grauer Block zählt nicht (C* ≤ 5), ein grüner ja; eine Kachel aus zwei Tönen ±10° liest
    // sqrt(−2 ln cos 10°) = 10,03°, eine einfarbige 0° — das Ist ist das Proben-Mittel, der Täter die einfarbige Kachel
    const block = (rgb) => new Uint8Array(16).map((_, j) => (j % 4 < 3 ? rgb[j % 4] : 255));
    const grau = farbtonProbe(farbtonProbe([0, 0, 0, 0], block([128, 128, 128]), 0, 2), block([60, 140, 30]), 0, 2);
    const zwei = [2, 2 * Math.cos((10 * Math.PI) / 180), 0, 2];
    const ftMe = Object.assign({}, laiMe, {
        abstand: {
            farbton: {
                kachel: 2,
                band: [2, 5],
                belichtung: 1,
                kacheln: [
                    ["0,0", ...zwei],
                    ["1,0", 2, 2, 0, 2],
                ],
            },
        },
    });
    const ft = MASS_RECHNER.farbtonStreuung({
        messung: ftMe,
        rechnung: { kachel: 2, band: [2, 5], leinwand: [1000, 1000], minProben: 1 },
    });
    if (!(
        grau[0] === 2 &&
        grau[3] === 1 &&
        Math.abs(farbtonSigma(zwei) - 10.03) < 0.01 &&
        ft.ist === 5.01 &&
        /1,0/.test(ft.taeter)
    ))
        v.push(
            `Maß farbtonStreuung: Grau ${grau}, ±10° ${farbtonSigma(zwei)}, Ist ${ft.ist} (Soll 5,01), Täter ${ft.taeter || ft.fehler}`
        );
    // die Tafel: die echte ohne Bruch, jeder eingeschmuggelte Bruch beim Namen
    const echt = sollTafelUrteil(tafel, q);
    for (const f of echt.fehler) v.push(`Tafel: ${f}`);
    const klon = () => jsonKlon(tafel);
    const finde = (t, f) => (t.klassen || []).find(f);
    const mitMessung = (t) => finde(t, (k) => k.mass?.messung?.werkzeug === "bild");
    const mitVerweis = (t) => finde(t, (k) => (k.soll?.eigenschaften || []).some((e) => e.verweis?.symbol));
    const mitAlbedo = (t) => finde(t, (k) => k.mass?.rohdatei);
    // eine Messung auf den Stand DIESES Baums setzen (Version + Prüfsummen der Klassen-Quellen)
    const frisch = (k, me) => {
        me.stand = Object.assign({ sha: "0123456789abcdef0123456789abcdef01234567" }, me.stand, { version: q.version });
        me.quellen = Object.fromEntries((k.quellen || []).map((d) => [d, q.pruefsumme ? q.pruefsumme(d) : null]));
    };
    const mitMangel = (
        t,
        k = finde(t, (x) => (x.wirkung?.mangel || x.wirkung?.geheilt) && x.mass?.name === "zweiton" && x.mass.messung)
    ) =>
        k?.wirkung.geheilt
            ? Object.assign(k, {
                  wirkung: {
                      ...k.wirkung,
                      mangel: { befund: k.wirkung.geheilt.befund, quelle: k.wirkung.geheilt.quelle },
                      geheilt: undefined,
                  },
              })
            : k;
    // die Zeile des Mangels (Zweiton mit Messung; ein geheilter öffnet für den Fall wieder, A3) als geheilt erklären — das Maß bleibt
    const heile = (t, bildPaar) => {
        const k = mitMangel(t);
        k.wirkung.geheilt = { befund: k.wirkung.mangel.befund, quelle: k.wirkung.mangel.quelle, warum: "x", bildPaar };
        delete k.wirkung.mangel;
    };
    // DIE MASSE DES MANGELS: das Raster aus zwei Tönen ist Zweiton 1, ein Verlauf 0, Bilder ohne Muster 0; die
    // Stufen-Treue ohne Stufen-Wechsel ist ein Bruch, mit Wechsel ein Verhältnis; das Gesicht nennt den Zug außerhalb
    const zw = klassenMasse(
        bild((x, y) => ((x + y) & 1 ? 40 : 200)),
        new Uint8Array(W * H).fill(1),
        W,
        H
    );
    if (!(zw.zweiton > 0.99)) v.push(`Maß zweiton: das Schachbrett zweier Töne ${zw.zweiton} statt 1`);
    if (
        klassenMasse(
            bild((x) => 40 + x * 8),
            new Uint8Array(W * H).fill(1),
            W,
            H
        ).zweiton !== 0
    )
        v.push("Maß zweiton: ein Verlauf trägt Raster");
    // der Wechsel an der Klasse: das Raster der Klasse über dem Himmel (sie deckt jedes zweite Pixel) bleibt Raster, das Raster
    // eines fremden Teils unter ihr (die Halm-Spitzen unter dem Kronen-Fuß), dessen Fenster sie mit EINEM Ton trägt, ist nicht ihres
    {
        const halb = (x, y) => ((x + y) & 1 ? 1 : 0);
        const mH = new Uint8Array(W * H);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) mH[y * W + x] = halb(x, y);
        const zH = klassenMasse(bild((x, y) => (halb(x, y) ? 200 : 40)), mH, W, H).zweiton;
        if (!(zH > 0.99)) v.push(`Maß zweiton: die Klasse auf jedem zweiten Pixel vor dem Himmel ${zH} statt 1`);
        const mO = new Uint8Array(W * H);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) mO[y * W + x] = y % 8 < 4 ? 1 : 0;
        const zO = klassenMasse(bild((x, y) => (y % 8 < 4 ? 60 : (x + y) & 1 ? 200 : 40)), mO, W, H).zweiton;
        if (zO !== 0) v.push(`Maß zweiton: das Raster eines fremden Teils unter der einfarbigen Klasse zählt als ihres (${zO})`);
    }
    const zb = sollRechnung({ art: "zweiton1f", beta: [0, 2.4] });
    if (!(zb.band && zb.band[1] === 0))
        v.push(`Rechnung zweiton1f: Bilder ohne Muster tragen Raster (${JSON.stringify(zb)})`);
    // DIE KANTE DER SILHOUETTE: die Karte (ein Quadrat, gerade und gedreht gleich) liest gerade, der Umriss einer
    // Höhenlinie natürlichen Rauschens (1/f^β, β 1–3: Mischwald 0,160 ≈ β 2,4, Rudka 0,218 ≈ β 3) zerfranst und im Band der
    // Laub-Silhouette; nur der Rand gegen das Außen zählt
    {
        const n = 128,
            F0 = new Uint8Array(n * n * 4),
            q0 = new Uint8Array(n * n),
            q1 = new Uint8Array(n * n),
            halb = new Uint8Array(n * n);
        for (let y = 0; y < n; y++)
            for (let x = 0; x < n; x++) {
                if (x >= 24 && x < 104 && y >= 24 && y < 104) q0[y * n + x] = 1;
                const u = (x - 64) * 0.8 + (y - 64) * 0.6,
                    w = -(x - 64) * 0.6 + (y - 64) * 0.8;
                if (Math.abs(u) < 40 && Math.abs(w) < 40) q1[y * n + x] = 1;
                halb[y * n + x] = x < 64 ? 1 : 0;
            }
        const kq = klassenMasse(F0, q0, n, n),
            kd = klassenMasse(F0, q1, n, n);
        if (!(kq.kante > 0.75 && Math.abs(kq.kante - kd.kante) < 0.05))
            v.push(`Maß kante: die Karte liest ${kq.kante}, gedreht ${kd.kante} (Soll > 0,75, gleich)`);
        const ka = klassenMasse(F0, q0, n, n, halb);
        if (!(ka.kr > 0 && ka.kr < 0.6 * kq.kr))
            v.push(`Maß kante: der Rand zählt ${ka.kr} von ${kq.kr} Pixeln, nur das Außen zählt`);
        // rechts der Karte ein Außen VOR ihr (Tiefe 0,3 gegen 0,6), links eins in ihrer Ferne: nur ihr rechter Rand fällt aus
        const E = Array.from({ length: 16 }, (_, i) => +!(i % 5));
        const kv = klassenMasse(F0, q0, n, n, null, null, { tiefe: Float32Array.from(q0, (q, p) => (q || halb[p] ? 0.6 : 0.3)), tw: n, th: n, vp: E, ivp: E, auge: [0, 0, -1] }); // prettier-ignore
        if (!(kv.kr < kq.kr - 60))
            v.push(`Maß kante: ein Außen vor der Klasse zählt als ihr Rand (${kv.kr} von ${kq.kr} Pixeln)`);
        // DIE RINDE DER KARTE (`rindeAus`, w28-karte-stamm): eine gelappte Krone über einem geraden Stamm in EINER Klasse — der
        // Schuss ohne Rinde nimmt den Stamm aus der Klasse, die Krone allein hält das Soll der Laub-Kante (≤ 0,22); die Mutante
        // „der Stamm zählt wieder mit" (die Teilung ohne `rindeAus`) reißt es. Eine GERADE Krone (das Quadrat) bleibt ohne ihren
        // Stamm rot, und eine Klasse, die keine Karte ist, verliert kein Pixel
        {
            const karte = (krone) => {
                const teil = new Uint8Array(n * n),
                    Z = new Uint8Array(n * n); // je Tiefe-Pixel die Bilder, in denen die Karte ohne Rinde ferner liegt
                let stamm = 0;
                for (let y = 0; y < n; y++)
                    for (let x = 0; x < n; x++) {
                        const p = y * n + x,
                            k = krone(x, y);
                        if (!k && !(x >= 61 && x < 67 && y >= 40 && y < 100)) continue;
                        teil[p] = 1;
                        if (!k) ((Z[p] = 8), stamm++);
                    }
                return { teil, Z, stamm };
            };
            const kante = (teil) =>
                klassenMasse(
                    F0,
                    Uint8Array.from(teil, (q) => +(q === 1)),
                    n,
                    n,
                    Uint8Array.from(teil, (q) => +(q !== 1))
                ).kante;
            const lappen = (x, y) => {
                const t = Math.atan2(y - 44, x - 64);
                return (
                    Math.hypot(x - 64, y - 44) <
                    26 + 6 * Math.sin(5 * t) + 4 * Math.sin(11 * t + 1) + 3 * Math.sin(23 * t + 2)
                );
            };
            const L = karte(lappen),
                mitStamm = kante(L.teil),
                fremd = rindeAus(L.teil.slice(), L.Z, 8, n, n, n, n, [false]),
                raus = rindeAus(L.teil, L.Z, 8, n, n, n, n, [true]),
                ohne = kante(L.teil);
            if (!(L.stamm > 100 && raus[0] === L.stamm && fremd[0] === 0))
                v.push(
                    `Maß kante, die Rinde der Karte: ${raus[0]} von ${L.stamm} Stamm-Pixeln verlassen die Karte, ${fremd[0]} eine fremde Klasse (Soll alle, 0)`
                );
            if (!(ohne <= 0.22 && mitStamm > 0.22))
                v.push(
                    `Maß kante, die Rinde der Karte: die Krone allein ${ohne} (Soll ≤ 0,22), der Stamm zählt mit ${mitStamm} (die Mutante MUSS > 0,22)`
                );
            const Q = karte((x, y) => x >= 34 && x < 94 && y >= 14 && y < 74);
            rindeAus(Q.teil, Q.Z, 8, n, n, n, n, [true]);
            if (!(kante(Q.teil) > 0.5))
                v.push(
                    `Maß kante, die Rinde der Karte: die gerade Krone liest ohne Stamm ${kante(Q.teil)} (MUSS rot bleiben, > 0,5)`
                );
        }
        // DIE FREIE INSEL: vier Scheiben (r 3) `ab` Pixel neben der Karte — frei im Himmel zählen sie alle (die Kante allein
        // läse sie RUNDER als die Karte: das Konfetti, das sie belohnte), einen Pixel neben ihr hängen sie an; mit der Tiefe
        // trägt sie ein Außen in ihrer Ferne (`halt` 0,6), der Himmel dahinter (1) nie; im Rechner fällt der Täter beim Namen
        const streu = (ab, halt) => {
            const mi = Uint8Array.from(q0);
            for (const [cx, cy] of [[20 - ab, 64], [107 + ab, 64], [64, 20 - ab], [64, 107 + ab]])
                for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) if (x * x + y * y <= 9) mi[(cy + y) * n + cx + x] = 1; // prettier-ignore
            const sp = halt && {
                tiefe: Float32Array.from(mi, (q) => (q ? 0.6 : halt)),
                tw: n,
                th: n,
                vp: E,
                ivp: E,
                auge: [0, 0, -1],
            };
            return klassenMasse(F0, mi, n, n, null, null, sp || undefined);
        };
        const [fk, fa, ft, fh] = [streu(8), streu(0), streu(8, 0.6), streu(8, 1)];
        const fr = MASS_RECHNER.frei({ messung: { werkzeug: "bild", datum: "x", stand: { sha: "x" }, geraet: { adapter: "x" }, leinwand: [n, n], schwelle: 18, rauschen: { anteil: 0 }, klassen: { "f:eiche:L1": fk, "f:tanne:L1": kq } } }); // prettier-ignore
        if (!(
            kq.inseln === 0 &&
            kq.frei === 0 &&
            fk.inseln === 4 &&
            fk.frei > 0.01 &&
            fk.kante < kq.kante &&
            fa.inseln === 0 &&
            ft.inseln === 0 &&
            fh.inseln === 4 &&
            fr.ist > 0.005 &&
            /f:eiche:L1 \(frei/.test(fr.taeter || "")
        ))
            // prettier-ignore
            v.push(`Maß frei: Karte ${kq.inseln}, Konfetti ${fk.inseln} (${fk.frei}, Kante ${fk.kante} gegen ${kq.kante}), angehängt ${fa.inseln}, getragen ${ft.inseln}, vor dem Himmel ${fh.inseln}, Rechner ${fr.ist} ${fr.taeter}`);
        // DER STRICH (haar.K1/K2): Streifen in der Karte (vor Schwarz — der Rand trägt nichts) → ≥ 0,9 und gedreht gleich,
        // weißes Rauschen → ≤ 0,2, die glatte Karte trägt keinen
        const streif = (a) =>
            klassenMasse(
                Uint8Array.from({ length: n * n * 4 }, (_, i) =>
                    i % 4 > 2
                        ? 255
                        : q0[i >> 2]
                          ? 128 + 80 * Math.sin(0.9 * (((i >> 2) % n) * Math.cos(a) + ((i >> 2) / n) * Math.sin(a)))
                          : 0
                ),
                q0,
                n,
                n
            ).strich;
        const sk = [streif(0), streif(0.6), klassenMasse(rauschBild(n, 0, 7919), q0, n, n).strich, kq.strich];
        if (!(sk[0] >= 0.9 && Math.abs(sk[0] - sk[1]) < 0.05 && sk[2] <= 0.2 && sk[3] === null))
            v.push(`Maß strich: Streifen ${sk[0]}, gedreht ${sk[1]}, Rauschen ${sk[2]}, glatt ${sk[3]}`);
        const linie = (beta) => {
            let s = 0;
            for (let saat = 1; saat <= 4; saat++) {
                const R = rauschBild(n, beta, 7919 * saat);
                const v0 = [];
                for (let p = 0; p < n * n; p++) v0.push(R[p * 4]);
                const med = v0.sort(aufsteigend)[(n * n) >> 1];
                const m = new Uint8Array(n * n);
                for (let p = 0; p < n * n; p++) m[p] = R[p * 4] > med ? 1 : 0;
                s += klassenMasse(R, m, n, n).kante;
            }
            return s / 4;
        };
        const l1 = linie(1),
            l24 = linie(2.4),
            l3 = linie(3);
        const lb = (tafel?.klassen || []).find((k) => k.id === "laub-kante");
        const grenze = lb ? ((lb.soll.eigenschaften || []).find((e) => e.groesse === "kante") || {}).band : null;
        if (!(l1 < l24 && l24 < l3 && l3 < kq.kante))
            v.push(`Maß kante: β 1 ${l1} · 2,4 ${l24} · 3 ${l3} steigt nicht bis zur Karte`);
        if (grenze && !(l24 <= grenze[1]))
            v.push(`Maß kante: die Höhenlinie β 2,4 (${l24}) liegt über dem Band der Laub-Silhouette`);
    }
    const stufeMe = (namen) => ({
        werkzeug: "bild",
        datum: "x",
        stand: { sha: "x" },
        geraet: { adapter: "x" },
        leinwand: [100, 100],
        schwelle: 18,
        rauschen: { anteil: 0 },
        klassen: Object.fromEntries(namen.map(([n, l]) => [n, { pixel: 400, luma: l }])),
    });
    // MILCHWEISS: ein unbunt-heller Fleck liest 1 (auch ohne Ausbrand), ein bunter 0, Mittelgrau unter der 18-%-Karte 0; die
    // Stufen des Kerns: eine Stufe ohne Schuss lässt das Maß offen, ein Schuss mit den Toren in fremder Stufe ist ein Bruch
    // `zielTon`: das Bild ohne Film (D8) — die Membran zeigt nur ihr Ziel; ein weißer Fleck über einem weißen Ziel ist keine Milch
    const fleck = (ton, zielTon) => {
        const bild = (t) => {
            const F = new Uint8Array(W * H * 4);
            for (let p = 0; p < W * H; p++) F.set([t[0], t[1], t[2], 255], p * 4);
            return F;
        };
        return klassenMasse(bild(ton), new Uint8Array(W * H).fill(1), W, H, null, zielTon ? bild(zielTon) : null);
    };
    if (!(fleck([200, 200, 202]).weiss === 1 && fleck([99, 99, 99]).weiss === 0 && fleck([60, 140, 200]).weiss === 0))
        v.push(
            `Maß milchweiss: Weiß ${fleck([200, 200, 202]).weiss} statt 1, Grau 99 ${fleck([99, 99, 99]).weiss} und Blau ${fleck([60, 140, 200]).weiss} statt 0`
        );
    // das Ziel der Apertur-Schüsse ist bunt (Himmelblau), solange der Fall kein anderes nennt
    const BLAU = [60, 140, 200];
    const apMe = (stufe, ton, zielTon = BLAU) =>
        Object.assign(stufeMe([]), {
            klassen: { [`f:tor:L${stufe}`]: { pixel: 400, luma: 100 }, "portal-membran": fleck(ton, zielTon) },
        });
    // die Stufe 3 ist (wie im Kern der Tore) eine NUR-WURF-Stufe: ihr Schuss zeigt die Fernform — die Apertur ohne Tor-Mesh
    const fernMe = (ton, zielTon = BLAU) =>
        Object.assign(stufeMe([]), { klassen: { "portal-membran": fleck(ton, zielTon) } });
    const rcW = {
        apertur: "^portal-membran$",
        tor: "^(?:f|fimp):tor:L(\\d)$",
        stufen: { datei: "x.js", symbol: "CFG", feld: "lod.stufen", budget: "lod.budget", ab: 1 },
    };
    const qW = {
        kern: (d, s) =>
            d === "x.js" && s === "CFG"
                ? { lod: { stufen: [0, 1, 3], budget: { 1: {}, 3: { nurWurf: true } } } }
                : undefined,
    };
    const mw = (messung, zelle) => MASS_RECHNER.milchweiss({ messung, rechnung: rcW, zelle }, qW);
    const mwVoll = mw({ L1: apMe(1, [235, 235, 236]), L3: fernMe([200, 200, 200]) });
    if (!(mwVoll.ist === 1 && !mwVoll.offen && /portal-membran/.test(mwVoll.taeter || "")))
        v.push(`Maß milchweiss: zwei weiße Stufen lesen ${mwVoll.ist}${mwVoll.fehler ? " — " + mwVoll.fehler : ""}`);
    if (mw({ L1: apMe(1, [120, 60, 150]), L3: fernMe([60, 140, 200]) }).ist !== 0)
        v.push("Maß milchweiss: bunte Membranen lesen nicht 0");
    const mwMesh3 = mw({ L1: apMe(1, [235, 235, 236]), L3: apMe(3, [200, 200, 200]) });
    if (!(mwMesh3.fehler && /nurWurf/.test(mwMesh3.fehler)))
        v.push("Maß milchweiss: ein Tor-Mesh in der NUR-WURF-Stufe L3 nicht beim Namen");
    const mwBlind = mw({ L1: apMe(1, [235, 235, 236]), L3: stufeMe([["himmel", 180]]) });
    if (!(mwBlind.fehler && /L3: der Schuss zeigt keine Apertur/.test(mwBlind.fehler)))
        v.push("Maß milchweiss: ein Fern-Schuss ohne Apertur nicht beim Namen");
    const halb = { L1: apMe(1, [235, 235, 236]) },
        mwHalb = mw(halb);
    if (!(mwHalb.offen && /L3 ohne Schuss/.test(mwHalb.offen)))
        v.push(`Maß milchweiss: die Stufe L3 ohne Schuss nicht beim Namen (${mwHalb.offen || mwHalb.fehler})`);
    // DIE ZELLE AM SPAWN (`mass.zelle`) urteilt den Schuss ihrer Stufe allein
    if (mw(halb, true).offen !== null) v.push("Maß milchweiss: die Zelle verlangt fremde Stufen");
    const mwFremd = mw({ L3: apMe(1, [235, 235, 236]) });
    if (!(mwFremd.fehler && /in Stufe L1/.test(mwFremd.fehler)))
        v.push("Maß milchweiss: ein Schuss L3 mit Toren in L1 nicht beim Namen");
    // DIE MILCH DES FILMS (D8): eine weiße Öffnung über einem weißen Ziel ist das Ziel, keine Milch; über einem bunten Ziel Milch;
    // ein Schuss ohne das Bild ohne Film ist vor D8 gemessen (ein blasses Ziel läse als Milch)
    const mwBlass = mw({ L1: apMe(1, [235, 235, 236], [236, 236, 236]), L3: fernMe([200, 200, 200], [201, 201, 201]) });
    if (mwBlass.ist !== 0)
        v.push(
            `Maß milchweiss: ein weißes Ziel liest als Milch (${mwBlass.ist}${mwBlass.fehler ? " — " + mwBlass.fehler : ""})`
        );
    const mwOhne = mw({ L1: apMe(1, [235, 235, 236], null), L3: fernMe([200, 200, 200], null) });
    if (!(mwOhne.fehler && /ohne Film/.test(mwOhne.fehler)))
        v.push("Maß milchweiss: ein Schuss ohne das Bild ohne Film nicht beim Namen");
    // OEFFNUNG-BUNT (D8): die milchige Öffnung liest unter 5, die bunte (Rotviolett) über 20, der Täter ist die unbunteste Klasse
    if (!(fleck([200, 200, 202]).bunt < 5 && fleck([120, 60, 150]).bunt > 20))
        v.push(`Maß oeffnungBunt: Weiß C*ab ${fleck([200, 200, 202]).bunt}, Violett ${fleck([120, 60, 150]).bunt}`);
    const ob = (messung) => MASS_RECHNER.oeffnungBunt({ name: "oeffnungBunt", messung, rechnung: rcW }, qW);
    const obMilch = ob({ L1: apMe(1, [235, 235, 236]), L3: fernMe([200, 200, 200]) });
    const obBunt = ob({ L1: apMe(1, [120, 60, 150]), L3: fernMe([60, 140, 200]) });
    if (!(obMilch.ist < 5 && obBunt.ist > 20 && /portal-membran/.test(obMilch.taeter || "")))
        v.push(
            `Maß oeffnungBunt: Milch ${obMilch.ist}${obMilch.fehler ? " — " + obMilch.fehler : ""}, bunt ${obBunt.ist}`
        );
    // ZIEL-TREUE (D8): r je Klasse gewichtet mit ihren Pixeln; ohne Ziel-Panorama r 0 und der Grund beim Namen; ohne `ziel` vor D8
    const zt = (messung) => MASS_RECHNER.zielTreue({ name: "zielTreue", messung, rechnung: rcW }, qW);
    const mitZiel = (me, ziel) => {
        me.klassen["portal-membran"] = Object.assign({}, me.klassen["portal-membran"], { ziel });
        return me;
    };
    const ztTreu = zt({
        L1: mitZiel(apMe(1, [120, 60, 150]), { r: 0.8, pixel: 300 }),
        L3: mitZiel(fernMe([60, 140, 200]), { r: 0.6, pixel: 100 }),
    });
    const ztLeer = zt({
        L1: mitZiel(apMe(1, [120, 60, 150]), { r: null, pixel: 400, grund: "kein Ziel-Panorama" }),
        L3: mitZiel(fernMe([60, 140, 200]), { r: 0.9, pixel: 400 }),
    });
    const ztAlt = zt({ L1: apMe(1, [120, 60, 150]), L3: fernMe([60, 140, 200]) });
    if (!(ztTreu.ist === 0.75 && ztLeer.ist === 0.45 && /kein Ziel-Panorama/.test(ztLeer.taeter || "")))
        v.push(`Maß zielTreue: treu ${ztTreu.ist} statt 0,75, leer ${ztLeer.ist} statt 0,45 (${ztLeer.taeter})`);
    if (!(ztAlt.fehler && /vor D8/.test(ztAlt.fehler))) v.push("Maß zielTreue: ein Schuss ohne Ziel nicht beim Namen");
    const ge = MASS_RECHNER.gesicht(
        { messung: Object.assign(stufeMe([["spieler:kopf/haut", 100]]), { gesicht: { augeFrei: 0.45, lippeA: 6 } }) },
        q,
        [1, 1],
        { felder: { augeFrei: [0.9, 1], lippeA: [4, 14] } }
    );
    if (!(ge.ist === 0.5 && /augeFrei 0\.45/.test(ge.taeter || "")))
        v.push(`Maß gesicht: halb im Band liest ${ge.ist}, Täter ${ge.taeter}`);
    // das Auge unaufgelöst (w27-mensch-k4): augeFrei ungemessen ist nie GRÜN, der Täter trägt den Grund des Kerns beim Namen
    const geU = MASS_RECHNER.gesicht(
        {
            messung: Object.assign(stufeMe([["spieler:kopf/haut", 100]]), {
                gesicht: { augeFrei: null, augeFreiGrund: "irisR 4 px, 0 rein < 2×2", lippeA: 6 },
            }),
        },
        q,
        [1, 1],
        { felder: { augeFrei: [0.9, 1], lippeA: [4, 14] } }
    );
    if (!(geU.ist === 0.5 && /augeFrei ungemessen \(irisR 4 px, 0 rein < 2×2\)/.test(geU.taeter || "")))
        v.push(`Maß gesicht: ein unaufgelöstes Auge liest ${geU.ist}, Täter ${geU.taeter}`);
    if (!Number.isFinite(Math.log((0 + MASS_AUFLOESUNG.zweiton) / (0 + MASS_AUFLOESUNG.zweiton))))
        v.push("Auflösung: ein Rand 0 ist unendlich");
    const faelle = [
        ["Haushalt-Klasse fehlt", (t) => (t.klassen[0].budget.haushalt = "phantom"), '„phantom" fehlt'],
        [
            "Verweis ins Leere",
            (t) => (mitVerweis(t).soll.eigenschaften.find((e) => e.verweis).verweis.symbol = "PHANTOM_SOLL"),
            "PHANTOM_SOLL",
        ],
        [
            "Verweis ohne Leser",
            (t) =>
                mitVerweis(t).soll.eigenschaften.push({
                    groesse: "zier",
                    verweis: { datei: "koerper-core.js", symbol: "KOPF_SOLL", feld: "augenLinie" },
                    quelle: "x",
                }),
            "kein Maß liest ihn",
        ],
        ["Maß unbekannt", (t) => (t.klassen[0].mass.name = "schoenheit"), '„schoenheit" unbekannt'],
        ["Referenz ohne Technik", (t) => (t.klassen[0].referenz = [{ titel: "X" }]), "keine benannte AAA-Referenz"],
        ["Ist von Hand", (t) => (t.klassen[0].mass.ist = 1), "von Hand"],
        [
            "gerechnet ohne Rechnung",
            (t) => t.klassen[0].soll.eigenschaften.push({ groesse: "x", band: [0, 1], quelle: "Natur [gerechnet]" }),
            "ohne Rechnung",
        ],
        [
            "Band und Rechnung zugleich",
            (t) => t.klassen[0].soll.eigenschaften.push({ groesse: "y", band: [5, 12], rechnung: {}, quelle: "x" }),
            "statt EINER Quelle",
        ],
        [
            "Rauschen über der Wand",
            (t) => (mitMessung(t).mass.messung.rauschen.anteil = 0.05),
            "hält ihr Rauschen nicht",
        ],
        ["Albedo-Zeile fehlt", (t) => (mitAlbedo(t).mass.rohdatei.zeile = "phantom"), '„phantom" ohne Ist'],
        [
            "Vorlage ins Leere",
            (t) => (finde(t, (k) => (k.vorlage || []).length).vorlage[0].symbol = "PHANTOM_ATLAS"),
            "Vorlage",
        ],
        ["Klasse ohne Quellen", (t) => delete t.klassen[0].quellen, "ohne quellen"],
        ["Mangel ohne Quelle", (t) => (mitMangel(t).wirkung.mangel.quelle = ""), "ohne Befund oder Quelle"],
        [
            "das Maß sieht den benannten Mangel nicht",
            (t) => {
                const k = mitMangel(t);
                for (const z of Object.values(k.mass.messung.klassen)) z.zweiton = 0;
                frisch(k, k.mass.messung);
            },
            "es sieht ihn nicht",
            "zeile",
        ],
        ["geheilt ohne Bild-Paar", (t) => heile(t, []), "ohne Befund, Quelle, Warum oder Bild-Paar"],
        // Prüfer K63 R3: die weiße Tafel der Tore hieß geheilt, das heutige Bild zeigte sie — geheilt neben einem ROTEN Maß; A10
        //: boden-nah-farbe hieß geheilt, die Neumessung 9,27 < 10,7 — die Zeile ROT „er ist zurück", der Schreiber schreibt
        [
            // das Maß FRISCH gestempelt (am heutigen Code), sonst stünde es veraltet und der Widerspruch ruhte bis zur Neumessung
            "geheilt neben einem roten Maß",
            (t) => {
                const k = mitMangel(t);
                for (const z of Object.values(k.mass.messung.klassen)) z.zweiton = 1; // jedes Pixel im Raster: ROT, was die Tafel auch misst
                frisch(k, k.mass.messung);
                heile(t, ["artifacts/soll-tafel/a.png", "artifacts/soll-tafel/b.png"]);
            },
            "heißt geheilt, das Maß zweiton ist ROT — er ist zurück",
            "zeile",
        ],
        // K63-n8: das Bild der Messung im Scratch (AppData) — ein Verweis aus dem Baum hinaus
        [
            "Bild im Scratch",
            (t) => (mitMessung(t).mass.messung.bild = "../../../../AppData/Local/Temp/claude/x/boden.png"),
            "liegt nicht unter artifacts/",
        ],
        [
            "Bild-Paar außerhalb",
            (t) => heile(t, ["C:/Users/x/a.png", "artifacts/soll-tafel/b.png"]),
            "liegt nicht unter artifacts/",
        ],
        ["Schuss ins Leere", (t) => (mitMessung(t).mass.messung = "phantom:L1"), 'Schuss „phantom:L1" fehlt'],
    ];
    // ein Fall „zeile" (Maß gegen den Stand der Klasse) urteilt die ZEILE ROT beim Namen, und der Schreiber `--ist` schreibt ihn
    for (const [name, fn, wort, zeile] of faelle) {
        if (!tafel || !tafel.klassen?.length) break;
        const t = klon();
        try {
            fn(t);
        } catch (e) {
            v.push(`Tafel-Bruch „${name}": die Tafel trägt keinen Fall dafür (${e.message})`);
            continue;
        }
        const u = sollTafelUrteil(t, q);
        const ab = zeile ? sollIstAbweisung(klon(), t, q) : [];
        const beimNamen = zeile
            ? !ab.length && u.zeilen.some((z) => z.urteil === "ROT" && (z.grund || "").includes(wort))
            : !u.ok && u.fehler.some((f) => f.includes(wort));
        if (!beimNamen)
            v.push(`Tafel-Bruch „${name}": nicht beim Namen (${[...u.fehler, ...ab].join(" · ") || "grün"})`);
    }
    // DER EINE SCHUSS (W1-n1): die Zeile, die den Schuss einer anderen NENNT, liest dasselbe Ist wie sein Träger
    const tn = klon(),
        kn = mitMessung(tn) || {};
    (tn.klassen || []).push(
        Object.assign(jsonKlon(kn), { id: "x-name", mass: Object.assign({}, kn.mass, { messung: kn.id }) })
    );
    const istN = sollTafelUrteil(tn, q)
        .zeilen.filter((z) => z.id === kn.id || z.id === "x-name")
        .map((z) => z.ist);
    if (!(istN.length === 2 && istN[0] != null && istN[0] === istN[1]))
        v.push(`der Name eines Schusses liest nicht dessen Ist (${istN})`);
    // das Ist kommt aus der Rohdatei: dieselbe Albedo-Zeile, ihr Verhältnis auf 1 — das Urteil folgt (Prüfer K63 R1: die Kopie
    // in der Tafel blieb grün, als die Albedo-Tafel sich änderte)
    const ka = tafel && mitAlbedo(klon());
    if (ka) {
        const ro = ka.mass.rohdatei;
        const q2 = Object.assign({}, q, {
            lesen: (d) => {
                const t = q.lesen(d);
                if (d !== ro.datei || t == null) return t;
                const j = JSON.parse(t);
                const z = j.zeilen.find((x) => x.id === ro.zeile);
                z.ist.verhaeltnis = 1;
                z.ist.welt.Y = 0.2;
                return JSON.stringify(j);
            },
        });
        const z0 = echt.zeilen.find((z) => z.id === ka.id);
        const z1 = sollTafelUrteil(tafel, q2).zeilen.find((z) => z.id === ka.id);
        if (!z0 || !z1 || z1.ist === z0.ist)
            v.push(`${ka.id}: das Ist liest nicht aus ${ro.datei} (geändert bleibt ${z1?.ist})`);
    }
    if (tafel && tafel.klassen?.length) {
        const t = klon();
        delete t.klassen[0].mass.messung;
        delete t.klassen[0].mass.rohdatei;
        const z = sollTafelUrteil(t, q).zeilen.find((x) => x.id === t.klassen[0].id);
        if (!z || z.urteil !== "ROT") v.push("ein ungemessenes Ist ist GRÜN");
        const t3 = klon();
        const k3 = finde(t3, (k) => k.mass?.name === "laiWirk" && k.mass.messung);
        if (k3) frisch(k3, k3.mass.messung);
        if (k3?.mass.name === "laiWirk") {
            const ab = k3.mass.messung.abstand.klassen;
            for (const n of Object.keys(ab)) if (new RegExp(k3.mass.rechnung.grund).test(n)) ab[n] = ab[n].map(() => 0);
            const z3 = sollTafelUrteil(t3, q).zeilen.find((x) => x.id === k3.id);
            if (!z3 || z3.urteil !== "GRÜN") v.push(`${k3.id}: eine Wiese ohne Lücke ist nicht GRÜN (${z3?.ist})`);
        }
    }
    // DER STRICH IN DER TAFEL (haar.K1/K2): fell frisch gemessen im Band der REF GRÜN, darunter ROT; haar trägt daneben die
    // Albedo seiner Zeile — fehlt sie in der Albedo-Tafel, ist es ROT mit ihrem Namen, nie GRÜN
    if (tafel && finde(klon(), (k) => k.id === "haar")) {
        const t5 = klon(),
            z5 = (id, s) => {
                const k = finde(t5, (x) => x.id === id);
                k.mass.messung = {
                    werkzeug: "bild",
                    datum: 1,
                    geraet: {},
                    leinwand: [9, 9],
                    schwelle: 1,
                    rauschen: { anteil: 0 },
                    klassen: { w: { pixel: 9, strich: s, si: 9 } },
                };
                frisch(k, k.mass.messung);
                return sollTafelUrteil(t5, q).zeilen.find((x) => x.id === id);
            };
        // die Zeile fehlt beim Namen (seit haar.K2 trägt die Albedo-Tafel die Zeile haar — der Fall baut sein Fehlen selbst)
        finde(t5, (x) => x.id === "haar").mass.rohdatei.zeile = "phantom";
        const [fg, fr, hr] = [z5("fell", 0.54), z5("fell", 0.2), z5("haar", 0.44)];
        if (!(fg.urteil === "GRÜN" && fr.urteil === "ROT" && hr.urteil === "ROT" && /albedo: /.test(hr.grund)))
            v.push(
                `Maß strich: fell 0,54 ${fg.urteil} (${fg.grund}), 0,2 ${fr.urteil}, haar ohne Albedo-Zeile ${hr.urteil} (${hr.grund})`
            );
    }
    if (tafel && mitMangel(klon())) {
        const t4 = klon();
        const k4 = mitMangel(t4);
        for (const z of Object.values(k4.mass.messung.klassen)) z.zweiton = 0;
        frisch(k4, k4.mass.messung);
        k4.wirkung.mangel = undefined;
        const gruen = sollTafelUrteil(t4, q).zeilen.find((x) => x.id === k4.id);
        const zeile = (qq) => sollTafelUrteil(t4, qq).zeilen.find((x) => x.id === k4.id);
        // DER CODE-ABDRUCK: die erste Quelle der Klasse mit einer Kommentarzeile und neuem Leerraum → derselbe Stand
        // (GRÜN bleibt GRÜN); mit einem Token mehr → ROT „veraltet seit <Commit der Messung>" beim Namen der Datei
        const d0 = (k4.quellen || [])[0];
        const text0 = d0 && q.lesen ? q.lesen(d0) : null;
        const mitText = (neu) =>
            Object.assign({}, q, { pruefsumme: (d) => (d === d0 ? q.pruefsumme(d, neu) : q.pruefsumme(d)) });
        const kommentar =
            text0 && zeile(mitText(text0.replace("\n", "\n// eine Kommentarzeile\n\n   \n") + "\n/* Block */\n"));
        const code = text0 && zeile(mitText(text0 + "\n;0;\n"));
        // die Version des Stamms ist Beleg, kein Stand: eine Messung an V17.0.0 mit heutigem Abdruck bleibt GRÜN
        k4.mass.messung.stand.version = "17.0.0";
        const version = zeile(q);
        frisch(k4, k4.mass.messung);
        if (d0) k4.mass.messung.quellen[d0] = "0000000000000000";
        const altForm = zeile(q);
        frisch(k4, k4.mass.messung);
        delete k4.mass.messung.stand.sha;
        const ohneSha = zeile(q);
        if (!gruen || gruen.urteil !== "GRÜN")
            v.push(`Stand: die frische Messung ohne Raster ist nicht GRÜN (${gruen?.grund})`);
        if (!text0) v.push(`Stand: die Quelle ${d0} der Klasse ${k4.id} ist nicht zu lesen`);
        else {
            if (!kommentar || kommentar.urteil !== "GRÜN")
                v.push(`Stand: eine Kommentarzeile in ${d0} veraltet die Messung (${kommentar?.grund})`);
            const sha8 = String(k4.mass.messung.stand.sha || gruen.stand || "").slice(0, 8);
            if (
                !code ||
                code.urteil !== "ROT" ||
                !/veraltet seit [0-9a-f]{8}/.test(code.grund || "") ||
                !code.grund.includes(d0)
            )
                v.push(
                    `Stand: ein Token mehr in ${d0} bleibt GRÜN oder nennt Commit und Datei nicht (${code?.grund}; ${sha8})`
                );
        }
        if (!version || version.urteil !== "GRÜN")
            v.push(`Stand: eine Messung an V17.0.0 mit heutigem Code ist ROT (${version?.grund})`);
        if (d0 && (!altForm || altForm.urteil !== "ROT" || !/alter Form/.test(altForm.grund || "")))
            v.push(`Stand: eine Prüfsumme alter Form für ${d0} bleibt GRÜN`);
        if (!ohneSha || ohneSha.urteil !== "ROT" || !/keinen Commit/.test(ohneSha.grund || ""))
            v.push("Stand: eine Messung ohne Commit bleibt GRÜN");
    }
    // eine Stufe des Kerns ohne Schuss: das Maß bleibt offen — ROT mit der Stufe beim Namen, auch wenn sein Ist im Band läge
    const t5 = klon();
    const k5 = finde(t5, (k) => k.mass?.name === "milchweiss" && k.mass.messung);
    if (k5) {
        // die letzte Stufe fällt, solange eine bleibt (trägt die Tafel nur eine, fehlt die nächste des Kerns schon)
        const st5 = Object.keys(k5.mass.messung).filter((s) => /^L\d$/.test(s));
        if (st5.length > 1) delete k5.mass.messung[st5.pop()];
        for (const s of st5) {
            frisch(k5, k5.mass.messung[s]);
            for (const z of Object.values(k5.mass.messung[s].klassen)) if (z.wt != null) z.wt = 0;
        }
        delete k5.wirkung.mangel;
        delete k5.wirkung.geheilt;
        const z5 = sollTafelUrteil(t5, q).zeilen.find((x) => x.id === k5.id);
        if (!z5 || z5.urteil !== "ROT" || !/ohne Schuss/.test(z5.grund || ""))
            v.push(`${k5.id}: eine Stufe ohne Schuss ist nicht ROT beim Namen (${z5?.urteil} ${z5?.grund})`);
    } else v.push("die Tafel trägt kein Maß milchweiss mit Messung (der Fall der Stufen fehlt)");
    // DAS LICHT JE UHR (D3, w4-himmel-uhr): die Zelle urteilt mit dem Soll ihrer Uhr (Mittag 0,5 · tiefe Sonne 0,3 · Nacht 0) — je
    // Uhr ein Himmel im Band GRÜN, eine Mutante mit zu hellem Himmel (das Verhältnis unter dem Band) und eine mit zu dunklem ROT am
    // Rand; die Bilanz unter der Mittags-Sonne in der Zelle 0,3 (der Bruch bis w4-himmel-uhr: `__lichtBilanz` rief `__buehne()`) ROT
    // beim Namen der Sonne; ein Mond im Ton der Laterne (1 900 K) ROT beim Namen mondTon; eine Uhr ohne Soll ROT beim Namen der Uhr,
    // nie ein Bruch der Tafel. Ein Block der Bilanz ohne Uhr gilt dem Mittag (D3): eine azimut-konstante Umgebung (zur Sonne = von ihr
    // weg, die CPU-gemalte vor D3) ROT beim Namen umgebungAzimut, auch im Band des Verhältnisses. klarerTag ist am Mittag
    // der Kehrwert des Diffus-Anteils [5; 12,5] und trägt bei der tiefen Sonne das Modell des klaren Himmels IES RP-21 (J. IES 1984).
    const t8 = klon(),
        k8 = finde(t8, (k) => k.mass?.name === "lichtVerhaeltnis" && k.mass.messung),
        sonne = Object.fromEntries((k8?.soll.eigenschaften || []).map((e) => [e.uhr, e.sonne])),
        lf = q.kern && q.kern("fachwerk-core.js", "lichtFarbe");
    if (k8 && [0.5, 0.3, 0].every((u) => sonne[u] != null) && lf) {
        const [m, s3, n] = [sonne[0.5], sonne[0.3], sonne[0]],
            um = [0.05, 0.08, 0.12],
            me = k8.mass.messung;
        frisch(k8, me);
        for (const [name, uhr, s, E_alle, E_umgebung, re, zur = 1.4, von = 1, L = [0.624, 0.722, 0.863]] of [
            ["Mittag", 0.5, m, 8, 1.2, /^GRÜN/],
            ["Mittag hell", 0.5, m, 4, 1.2, /3\.333 < 5$/],
            ["Mittag dunkel", 0.5, m, 20, 1.2, /16\.667 > 12\.5$/],
            ["tief", 0.3, s3, 3, 1, /^GRÜN/],
            ["tief hell", 0.3, s3, 1.5, 1, /1\.5 < 2\.70/],
            ["tief dunkel", 0.3, s3, 8, 1, /8 > 6\.308/],
            ["0,3 mittags", 0.3, m, 7.9, 1.4, /Sonne 55\.82° statt 23\.93° der Uhr 0\.3/],
            ["Nacht", 0, n, 8, 1, /^GRÜN/],
            ["Nacht hell", 0, n, 2.2, 1, /2\.2 < 4\.63/],
            ["Nacht dunkel", 0, n, 20, 1, /20 > 12\.2/],
            ["Laternen-Mond", 0, n, 8, 1, /mondTon 0 außerhalb/, 1.4, 1, lf(1900)],
            ["Uhr ohne Soll", 0.27, 10.79, 3, 1, /kein Soll zur Uhr 0\.27 \(nur 0\.5, 0\.3, 0\)/],
            ["Umgebung flach", undefined, m, 7.8, 1.5, /^ROT.*umgebungAzimut 1 außerhalb/, 1, 1],
        ]) {
            const h = (s * Math.PI) / 180;
            Object.assign(me, {
                uhr,
                sonnenRichtung: [Math.cos(h), Math.sin(h), 0],
                E_alle,
                E_umgebung,
                E_umgebung_zurSonne: zur,
                E_umgebung_vonSonne: von,
                L_umgebung: um.join("/"),
                L_richt: L.map((x, i) => x + um[i]).join("/"),
            });
            const u = sollTafelUrteil(t8, q),
                z = u.zeilen.find((x) => x.id === k8.id);
            if (!re.test(`${z.urteil} ${z.grund}`) || u.fehler.length > echt.fehler.length)
                v.push(`${k8.id} ${name}: ${z.urteil} ${z.grund} statt ${re}`);
        }
        const tag = (h) => sollRechnung({ art: "klarerTag", mittag: m, diffus: [0.08, 0.2] }, { sonne: h }).band,
            sn = Math.sin((s3 * Math.PI) / 180),
            ies = 1 + (127.5 * Math.exp(-0.21 / sn) * sn) / (0.8 + 15.5 * Math.sqrt(sn));
        if (`${tag(m)}` !== "5,12.5" || !(ies > tag(s3)[0] && ies < tag(s3)[1]))
            v.push(`klarerTag: Mittag [${tag(m)}], ${s3}° [${tag(s3)}] ohne IES ${ies}`);
    } else v.push("himmel-licht ohne Soll je Uhr 0,5 · 0,3 · 0 oder ohne lichtFarbe");
    // DER SCHREIBER PRÜFT (K63-n7, `sollIstAbweisung`): eine Messung, die nur Membran und Nebel zeigt — dieselbe Messung ohne die Tore der Stufe wird abgewiesen beim Namen; dieselbe Messung unverändert nicht
    const t6 = klon();
    const k6 = finde(t6, (k) => k.mass?.name === "milchweiss" && k.mass.messung);
    const s6 = k6 && Object.keys(k6.mass.messung).find((s) => /^L\d$/.test(s) && !/^L3$/.test(s));
    if (k6 && s6) {
        const torRe = new RegExp(k6.mass.rechnung.tor);
        for (const n of Object.keys(k6.mass.messung[s6].klassen))
            if (torRe.test(n)) delete k6.mass.messung[s6].klassen[n];
        const ab = sollIstAbweisung(klon(), t6, q);
        if (!ab.some((g) => g.includes(`${s6}: der Schuss zeigt kein Tor`)))
            v.push(
                `Schreiber: ein Schuss ${s6} ohne Tor der Stufe fiele in die Tafel (${ab.join(" · ") || "keine Abweisung"})`
            );
        const gleich = sollIstAbweisung(klon(), klon(), q);
        if (gleich.length) v.push(`Schreiber: die unveränderte Messung wird abgewiesen (${gleich.join(" · ")})`);
    } else v.push("die Tafel trägt kein Maß milchweiss mit Mesh-Stufe (der Fall des Schreibers fehlt)");
    if (sollTafelUrteil({ klassen: [] }, q).ok) v.push("die leere Tafel ist grün");
    return v;
}

// DER SCHREIBER PRÜFT (K63-n7; Prüfer K63-2 Rot B: ein L1-Schuss 14 s nach dem Umstellen zeigte nur Membran und Nebel, das
// Werkzeug schrieb ihn, die Linse las ihn nicht — tor-fern blieb auf dem Ist von 5a912d6e stehen): eine Messung fällt in die
// Tafel nur, wenn die Linse sie liest — sie bringt der Klasse keinen neuen Bruch, und wo vorher ein Ist stand, steht wieder eines.
// `alt` und `neu` sind die Tafel vor und nach dem Schreiben; zurück die Gründe der Abweisung (leer = schreiben). Geprüft wird
// JEDE Zeile (W1-n1, `schussVon`): wer den Schuss eines Ziels nennt, liest den neuen mit.
function sollIstAbweisung(alt, neu, q) {
    const a = sollTafelUrteil(alt, q),
        n = sollTafelUrteil(neu, q);
    const altF = new Set(a.fehler);
    const gruende = n.fehler.filter((f) => !altF.has(f));
    for (const za of a.zeilen)
        if (za.ist != null && !n.zeilen.some((x) => x.id === za.id && x.ist != null))
            gruende.push(`Klasse ${za.id}: die Messung ergibt kein Ist (vorher ${za.ist})`);
    return gruende;
}


module.exports = {
    SCHWELLEN,
    augeUnterBoden,
    HIMMEL_SCHWARZ,
    drittelLuma,
    himmelUrteil,
    himmelSchwarzSelbsttest,
    baenderLuma,
    nahtLuma,
    fleckOklab,
    baenderSelbsttest,
    armUrteil,
    klassenMasse,
    sollTafelUrteil,
    standLeser,
    codeAbdruck,
    ABDRUCK,
    messStand,
    sollTafelZeile,
    sollTafelSelbsttest,
    sollIstAbweisung,
    pngLesen,
    bildMasse,
    bildRauschen,
    rindeAus,
    abnahmeSelbsttest,
    ankunftImBlickSelbsttest,
    srgbLin,
    linSrgb,
    luma709,
    cielab,
    ABNAHME_INSTALL:
        `window.augeUnterBoden = ${augeUnterBoden};` +
        `window.__abnahmeUrteil = (m) => (${abnahmeUrteil.toString()})(m, ${JSON.stringify(SCHWELLEN)});` +
        `window.srgbLin = ${srgbLin};` +
        `window.linSrgb = ${linSrgb};` +
        `window.luma709 = ${luma709};` +
        `window.cielab = ${cielab};` +
        `window.__bildMasse = ${bildMasse.toString()};` +
        `window.__kennZaehl = ${kennZaehl.toString()};` +
        `window.__kennTeilung = ${kennTeilung.toString()};` +
        `window.__verborgenHalten = ${verborgenHalten.toString()};` +
        `window.__wirkungTeilung = ${wirkungTeilung.toString()};` +
        `window.__bildRauschen = ${bildRauschen.toString()};` +
        `window.__rindeAus = ${rindeAus.toString()};` +
        `window.spiegelPearson = ${spiegelPearson.toString()};` +
        `window.spiegelPartner = ${spiegelPartner.toString()};` +
        `window.__spiegelDaten = ${spiegelDaten.toString()};` +
        `window.__klassenMasse = ${klassenMasse.toString()};` +
        `window.__farbtonProbe = ${farbtonProbe.toString()};`,
};
