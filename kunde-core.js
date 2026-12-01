// AnazhRealm — kunde-core.js: DAS GESETZ DER KUNDE — wie die Tat eines Spielers zur Akte eines Orts, zur Erzählung seiner
// Bewohner, zum Ruf des Täters und zur Legende späterer Ankommender wird (Gesetzbuch der Leiter erleben.kopplung.geteilter-sinn,
// Bahn gegenstelle, Wort des Schöpfers 1.12.: EIN Teilsystem ganz, EIN Anschluss).
//
// DIE KETTE (jedes Glied eine reine Funktion, der Zustand gehört dem Wirt):
//   Tat → AKTE: wer sah, bewahrt sie im Gedächtnis seines Orts — Wer (der Name, den jeder Mitspieler am Leib des Täters liest),
//         Was (die Art der Tat, zugleich `type` für jeden alten Leser der Akten), Wo (der Punkt der Tat), Wann (die Uhr der Welt).
//         Das Gedächtnis des Orts reist im Stand der Welt (`settlementCells`) — derselbe Weg zu jedem Mitspieler, kein zweiter Kanal.
//   Akte → ERZÄHLUNG: ein Zeuge erzählt sie ganz; jede Weitergabe ebnet die Einzelheiten ein (Allport & Postman 1947: ≈ 70 % der
//         Einzelheiten fallen in den ersten 5–6 Weitergaben), der KERN bleibt geschärft (Wer · Was · an welchem Ort; „sharpening“,
//         dieselbe Quelle, Bartlett 1932) — der Punkt der Tat wird schon bei der ersten Weitergabe zum Ort.
//   Erzählung → VERBREITUNG: die Kunde läuft im Ort als Gerücht nach Daley & Kendall 1964 (Wissende, Erzählende, Verstummte): im
//         geschlossenen Ort hört ein fester Anteil θ = e^(−2(1−θ)) ≈ 20,3 % sie nie; ein Gespräch trägt sie mit dem Anteil der
//         Gesprächszeit, die Menschen über Menschen sprechen (Dunbar, Marriott & Duncan 1997: ≈ 65 %).
//   Akten → RUF: das Bild eines Täters im Ort nach Nowak & Sigmund 1998 (image scoring: −1 je Gewalt, +1 je Gabe, im Band [−5, 5]);
//         wer unter der Schwelle k = 0 steht, den meidet der Bewohner (der Diskriminator mit k = 0, dieselbe Quelle).
//   Kunde → LEGENDE: was der gesättigte Ort weiß (≥ 1 − θ gehört) und die Art einer Legende trägt, überdauert den Täter; das
//         kommunikative Gedächtnis eines Orts reicht 80–100 Jahre, 3–4 Generationen (J. Assmann 1992) — darüber lebt nur, was
//         Legende wurde.
//
// REIN: kein Zustand, keine Wanduhr, kein Zufall, kein THREE. Falsche Eingaben brechen LAUT (throw). Geladen vom Stamm (Script-Zeile
// vor dem Stamm) und von jedem Node-Leser (module.exports); der Anschluss im Stamm ist EINE Stelle: der Zeuge des Orts
// (stamm/siedlung-bewohner.js `_bewohnerZeuge`) legt die Akte über `akteAn`.
//
// ── DIE SIGNATUREN ─────────────────────────────────────────────────────────────────────────────────────────────────────────
//   gesetz()                         → KUNDE_GESETZ (die Bänder mit Quelle)
//   akte(t, o, spieler, etikett, was)→ { t, type, wer, x, z }   die Akte einer Tat; wer = der Name des Spielers, ohne Namen das
//                                      Etikett [schlüssel] der Tafel — dieselbe Form, in der sein Name zu jedem Mitspieler reist
//                                      (die `soul`-Nachricht, `nameEtikett`): jeder Leser nennt ihn mit dem Wort seines Leibs
//   akteAn(akten, lage, o, etikett, was) → neue Liste mit der Akte hinten; lage = { spielZeit, player } des Wirts (die Länge
//                                      kappt der Wirt, sein `aktenMax`)
//   gleicherWer(a, b)                → ob zwei Wer denselben Täter nennen (Name oder Etikett)
//   detailTreue(n)                   → Anteil der Einzelheiten nach n Weitergaben: (1 − verlust)^(n / weitergaben)
//   erzaehlt(akte, n, ort)           → { wer, was, wo, n, detail }  die Kunde nach n Weitergaben; wo = { x, z } für den Zeugen
//                                      (n = 0), sonst { ort } — der Kern bleibt, die Einzelheit fällt
//   nenntRichtig(kunde, tat)         → { wer, was, wo, kern }  ob die Kunde den Kern der Tat trifft (Wo: Punkt ≤ woM, sonst der Ort)
//   ungehoert()                      → θ: der Anteil, der das Gerücht im geschlossenen Ort nie hört (Daley & Kendall 1964)
//   verbreitung(kontakte)            → { gehoert, erzaehlend }  nach `kontakte` Gesprächen je Bewohner (Mittelfeld, Euler je 1/64)
//   ruf(akten, wer, alterJahre)      → das Bild des Täters im Ort, ganzzahlig in [−5, 5]; Akten jenseits des Gedächtnisses zählen nicht
//   meidet(bild)                     → true, wenn der Bewohner den Täter meidet (Bild < k)
//   lebt(alterJahre, legende)        → ob die Kunde noch erzählt wird (kommunikatives Gedächtnis; die Legende überdauert)
//   legende(gehoert, was)            → ob die Kunde Legende wird (gesättigt und von der Art einer Legende)
//   LEHREN                           → die Toleranzbänder des Buchs; selbsttest() urteilt sie
(function (root) {
    "use strict";

    // DAS BUCH IN ZAHLEN — jede Zahl ein Band mit Quelle
    var KUNDE_GESETZ = Object.freeze({
        // Allport & Postman 1947 (The Psychology of Rumor): ≈ 70 % der Einzelheiten fallen in den ersten 5–6 Weitergaben
        einebnung: Object.freeze({ verlust: 0.7, weitergaben: 5.5 }),
        // Wo der Zeuge: der Punkt der Tat ist richtig genannt, wenn er ≤ woM vom wahren Punkt liegt (die Hörweite eines Rufs)
        woM: 30,
        // Daley & Kendall 1964 (Nature 204): der Anteil, der das Gerücht im geschlossenen Ort nie hört, θ = e^(−2(1−θ))
        ungehoertBand: Object.freeze([0.2, 0.21]),
        // Dunbar, Marriott & Duncan 1997 (Human Nature 8): ≈ 65 % der Gesprächszeit gilt Menschen und ihren Taten
        gespraechSozial: 0.65,
        // Nowak & Sigmund 1998 (Nature 393): das Bild im Band [−5, 5], −1 je schlechte Tat, +1 je Gabe; der Diskriminator k = 0
        ruf: Object.freeze({ min: -5, max: 5, schwelle: 0, je: Object.freeze({ gewalt: -1, gabe: 1 }) }),
        // J. Assmann 1992 (Das kulturelle Gedächtnis): das kommunikative Gedächtnis reicht 80–100 Jahre (3–4 Generationen)
        gedaechtnisJahre: 80,
        // die Arten einer Tat, die Legende werden können (Gewalt und Gabe — die Kunde erzählt, was den Ort traf)
        legendenArten: Object.freeze(["gewalt", "gabe", "werk"]),
    });

    function zahl(v, was) {
        if (typeof v !== "number" || !isFinite(v)) throw new Error("kunde-core: " + was + " ist keine endliche Zahl (" + v + ")");
        return v;
    }
    function name(spieler, etikett) {
        var n = spieler && typeof spieler.name === "string" ? spieler.name.trim().slice(0, 48) : "";
        return n || (typeof etikett === "string" && etikett ? [etikett] : null);
    }
    function gleicherWer(a, b) {
        return JSON.stringify(a == null ? null : a) === JSON.stringify(b == null ? null : b);
    }

    function gesetz() {
        return KUNDE_GESETZ;
    }

    function akte(t, o, spieler, etikett, was) {
        if (!o) throw new Error("kunde-core: die Tat trägt keinen Ort");
        return { t: zahl(t, "die Uhr der Tat"), type: was || "gewalt", wer: name(spieler, etikett), x: zahl(o.x, "x der Tat"), z: zahl(o.z, "z der Tat") };
    }

    function akteAn(akten, lage, o, etikett, was) {
        if (akten != null && !Array.isArray(akten)) throw new Error("kunde-core: die Akten des Orts sind keine Liste");
        if (!lage) throw new Error("kunde-core: die Akte braucht die Lage des Wirts (spielZeit, player)");
        return (akten || []).concat([akte(lage.spielZeit, o, lage.player, etikett, was)]);
    }

    function detailTreue(n) {
        var E = KUNDE_GESETZ.einebnung;
        return Math.pow(1 - E.verlust, Math.max(0, zahl(n, "Weitergaben")) / E.weitergaben);
    }

    function erzaehlt(a, n, ort) {
        if (!a || typeof a.t !== "number") throw new Error("kunde-core: keine Akte zum Erzählen");
        var k = Math.max(0, Math.floor(zahl(n, "Weitergaben")));
        return {
            wer: a.wer == null ? null : a.wer,
            was: a.type,
            wo: k === 0 ? { x: a.x, z: a.z } : { ort: ort == null ? null : String(ort) },
            n: k,
            detail: detailTreue(k),
        };
    }

    function nenntRichtig(kunde, tat) {
        var w = kunde.wo || {};
        var wo =
            w.ort != null
                ? tat.ort != null && String(w.ort) === String(tat.ort)
                : Math.hypot(w.x - tat.x, w.z - tat.z) <= KUNDE_GESETZ.woM;
        var r = { wer: gleicherWer(kunde.wer, tat.wer), was: kunde.was === tat.was, wo: !!wo };
        r.kern = r.wer && r.was && r.wo;
        return r;
    }

    // θ aus θ = e^(−2(1−θ)) — die Fixpunkt-Iteration konvergiert vom unteren Rand (θ = 1 ist der triviale Fixpunkt)
    function ungehoert() {
        var th = 0;
        for (var i = 0; i < 200; i++) th = Math.exp(-2 * (1 - th));
        return th;
    }

    // Mittelfeld nach Daley & Kendall: x Unwissende, y Erzählende, z Verstummte; je Gespräch trifft ein Erzählender einen
    // Zufälligen — ein Unwissender wird Erzählender, ein Wissender lässt beide (Paar Erzählender) bzw. den Erzählenden verstummen
    function verbreitung(kontakte) {
        var K = Math.max(0, zahl(kontakte, "Gespräche je Bewohner")) * KUNDE_GESETZ.gespraechSozial;
        var x = 1 - 1e-3, y = 1e-3, z = 0, h = 1 / 64;
        for (var s = 0; s < K; s += h) {
            var dx = -x * y, dy = x * y - y * (y + z), dz = y * (y + z);
            x += h * dx;
            y += h * dy;
            z += h * dz;
        }
        return { gehoert: 1 - x, erzaehlend: y };
    }

    function ruf(akten, wer, alterJahre) {
        var R = KUNDE_GESETZ.ruf, b = 0;
        var alt = typeof alterJahre === "function" ? alterJahre : function () { return 0; };
        for (var i = 0; i < (akten || []).length; i++) {
            var a = akten[i];
            if (!a || !gleicherWer(a.wer, wer) || !lebt(alt(a), false)) continue;
            var d = R.je[a.type];
            if (typeof d === "number") b += d;
        }
        return Math.max(R.min, Math.min(R.max, b));
    }

    function meidet(bild) {
        return zahl(bild, "das Bild") < KUNDE_GESETZ.ruf.schwelle;
    }

    function lebt(alterJahre, istLegende) {
        return !!istLegende || zahl(alterJahre, "das Alter der Kunde") < KUNDE_GESETZ.gedaechtnisJahre;
    }

    function legende(gehoert, was) {
        return zahl(gehoert, "der gehörte Anteil") >= 1 - ungehoert() - 1e-9 && KUNDE_GESETZ.legendenArten.indexOf(was) >= 0;
    }

    // DIE LEHREN — Toleranzbänder, die das Buch an sich selbst urteilt (Studio und Wand lesen dieselben)
    var LEHREN = Object.freeze([
        { id: "einebnung", band: [0.29, 0.31], quelle: "Allport & Postman 1947", mess: function () { return detailTreue(5.5); } },
        { id: "ungehoert", band: KUNDE_GESETZ.ungehoertBand, quelle: "Daley & Kendall 1964", mess: ungehoert },
        {
            id: "verbreitung-saettigt",
            band: [1 - 0.21, 1 - 0.2],
            quelle: "Daley & Kendall 1964 (das Mittelfeld läuft in θ)",
            mess: function () { return verbreitung(200).gehoert; },
        },
        { id: "zeuge-kern", band: [1, 1], quelle: "Allport & Postman 1947 (sharpening)", mess: function () { var a = akte(0, { x: 3, z: 4 }, { name: "A" }, null, "gewalt"); return nenntRichtig(erzaehlt(a, 0, "k"), { wer: "A", was: "gewalt", x: 3, z: 4, ort: "k" }).kern ? 1 : 0; } },
        { id: "weitergabe-kern", band: [1, 1], quelle: "Allport & Postman 1947 (sharpening)", mess: function () { var a = akte(0, { x: 3, z: 4 }, { name: "A" }, null, "gewalt"); return nenntRichtig(erzaehlt(a, 6, "k"), { wer: "A", was: "gewalt", x: 3, z: 4, ort: "k" }).kern ? 1 : 0; } },
        { id: "ruf-band", band: [-5, -5], quelle: "Nowak & Sigmund 1998", mess: function () { var L = []; for (var i = 0; i < 9; i++) L.push(akte(i, { x: 0, z: 0 }, { name: "A" }, null, "gewalt")); return ruf(L, "A"); } },
        { id: "gedaechtnis", band: [80, 80], quelle: "J. Assmann 1992", mess: function () { return KUNDE_GESETZ.gedaechtnisJahre; } },
    ]);

    function selbsttest() {
        var rot = [];
        for (var i = 0; i < LEHREN.length; i++) {
            var L = LEHREN[i], v = L.mess();
            if (!(v >= L.band[0] - 1e-9 && v <= L.band[1] + 1e-9)) rot.push(L.id + " " + v + " ∉ [" + L.band.join(", ") + "] (" + L.quelle + ")");
        }
        if (!meidet(-1) || meidet(0)) rot.push("meidet: der Diskriminator k = 0 trägt nicht");
        if (lebt(81, false) || !lebt(81, true)) rot.push("lebt: das Gedächtnis von 80 Jahren trägt nicht");
        if (!legende(0.8, "gewalt") || legende(0.5, "gewalt") || legende(0.9, "gang")) rot.push("legende: Sättigung oder Art trägt nicht");
        if (name({ name: "  " }) !== null || !gleicherWer(name({}, "e"), ["e"])) rot.push("akte: ohne Namen trägt die Akte das Etikett");
        return { ok: rot.length === 0, rot: rot, lehren: LEHREN.length };
    }

    var api = Object.freeze({
        STUDIO_VERTRAG: 1, // G4.3 — EINE Versions-Semantik
        FUNKTION: 1, // studio-vertrag §9 — ein Gesetz-Kern: reine Funktionen, keine Rezepte, keine Gestalt
        VERSION: "kunde-1",
        KUNDE_GESETZ: KUNDE_GESETZ,
        LEHREN: LEHREN,
        gesetz: gesetz,
        akte: akte,
        akteAn: akteAn,
        gleicherWer: gleicherWer,
        detailTreue: detailTreue,
        erzaehlt: erzaehlt,
        nenntRichtig: nenntRichtig,
        ungehoert: ungehoert,
        verbreitung: verbreitung,
        ruf: ruf,
        meidet: meidet,
        lebt: lebt,
        legende: legende,
        selbsttest: selbsttest,
    });
    root.__kundeCore = api;
    if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof self !== "undefined" ? self : globalThis);
