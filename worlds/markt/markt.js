/* ── DIE PRÜFBÜHNE DES MARKTS (markt-buch-1, Meisterkarte 2 mensch.wirtschaft.markt#2 · stoffstrom#2).
   Das Buch markt-core.js rechnet, die Seite zeigt: die Regler der Hülle (der EINE Generator, AnazhHuelle.regler) stellen die
   Siedlung (Esser, Stände) und den Eingang (der Faktor der Ernte ab einem Tag über den Horizont des Buchs); die Tafel nennt je
   Ware ihren Stand, ihren Bestand, ihren Tagesbedarf, ihre Versorgung v und ihren Preis zum gewählten Tag (`marktOrt` →
   `marktErnte` → `marktFassen` → `marktPreis`), die Kurve den Brotpreis über vierzig Tage, die Lehren das Urteil des Buchs
   (`selbsttest`: die Bänder mit Quelle, die Erhaltung je Rezept, die Missernte). Die drei physischen Waren (Kraut, Eisen,
   Fleisch) stehen wie im Spiel: ein voller Stand ist ein Tag Bedarf (`marktPhysisch`). DIE EINE BÜHNE zeichnet den Marktstand
   der Welt (fachwerk AUSSTATTUNG.marktstand) — derselbe Faden, Stoff und Licht wie in der Welt; die Seite trägt keinen Renderer. ── */
var MC = window.__marktCore;
var W = {};
var ZEILEN = [
    { id: "faktor", lab: "Ernte-Faktor", min: 0.3, max: 1.2, step: 0.05, def: 0.7, grp: "Eingang", law: "King/Davenant 1699: 0,9 → Preis 1,3 · 0,7 → 2,6" },
    { id: "ab", lab: "Missernte ab Tag", min: 0, max: 20, step: 1, def: 2, grp: "Eingang", law: "über den Horizont des Buchs (PREIS.horizontTage)" },
    { id: "tag", lab: "Tag der Tafel", min: 0, max: 40, step: 1, def: 5, grp: "Eingang" },
    { id: "esser", lab: "Esser", min: 20, max: 2000, step: 10, def: 120, grp: "Siedlung" },
    { id: "staende", lab: "Stände", min: 1, max: 20, step: 1, def: 6, grp: "Siedlung" },
];
var BERUFE = { feld: 0.25, schmiede: 0.02, jaeger: 0.02, markt: 0.05 };

// DER MARKT DER REGLER: die Siedlung, ihre Ernte, Tag für Tag bis `bis` — liefert je Tag den Preis aller Waren und den Markt
function rechne(bis) {
    var esser = W.esser | 0;
    var berufe = {};
    Object.keys(BERUFE).forEach(function (b) {
        berufe[b] = Math.round(BERUFE[b] * esser);
    });
    var M = MC.marktOrt({ esser: esser, berufe: berufe, staende: W.staende | 0 }, 0);
    MC.NAMEN.forEach(function (w) {
        if (MC.WAREN[w].physisch) MC.marktPhysisch(M, w, M.bedarf[w] || 1, M.bedarf[w] || 1);
    });
    MC.marktErnte(M, W.faktor, W.ab | 0, MC.PREIS.horizontTage);
    var reihe = [];
    var P = null;
    for (var d = 0; d <= bis; d++) {
        MC.marktFassen(M, d * 24);
        var p = MC.marktPreis(M);
        reihe.push(p.brot.preis);
        if (d === (W.tag | 0)) P = { preis: p, bestand: Object.assign({}, M.bestand), tag: d };
    }
    return { M: M, P: P, reihe: reihe };
}

function zeigeTafel(R) {
    var M = R.M;
    var P = R.P;
    var standVon = {};
    M.staende.forEach(function (S, i) {
        S.waren.forEach(function (w) {
            standVon[w] = (standVon[w] ? standVon[w] + "," : "") + (i + 1);
        });
    });
    var z = ["<table><tr><th>Ware</th><th>Stand</th><th>Bestand kg</th><th>Bedarf/Tag</th><th>v</th><th>Preis</th></tr>"];
    MC.FOLGE.forEach(function (w) {
        var x = P.preis[w];
        var phys = MC.WAREN[w].physisch;
        var bestand = phys ? M.physisch[w].bestand : P.bestand[w];
        var bedarf = phys ? M.physisch[w].bedarf : M.bedarf[w];
        var klasse = x.v < 0.9 ? "knapp" : x.v > 1.05 ? "voll" : "";
        z.push(
            '<tr class="' + klasse + '"><td>' + w + (phys ? " (Kiste)" : "") + "</td><td>" + (phys ? "Halter" : standVon[w] || "—") + "</td><td>" +
                bestand.toFixed(1) + "</td><td>" + bedarf.toFixed(1) + "</td><td>" + x.v.toFixed(2) + "</td><td>" + x.preis.toFixed(2) + "</td></tr>"
        );
    });
    z.push("</table>");
    document.getElementById("tafel").innerHTML = z.join("");
}

// DIE KURVE DES BROTS: vierzig Tage, der Tag der Tafel markiert, das Fenster der Missernte schattiert
function zeigeKurve(R) {
    var r = R.reihe;
    var max = Math.max.apply(null, r) * 1.1;
    var min = Math.min.apply(null, r) * 0.9;
    var x = function (i) {
        return (i / (r.length - 1)) * 300;
    };
    var y = function (v) {
        return 86 - ((v - min) / (max - min || 1)) * 80;
    };
    var pts = r
        .map(function (v, i) {
            return x(i).toFixed(1) + "," + y(v).toFixed(1);
        })
        .join(" ");
    var a = x(W.ab | 0);
    var b = x(Math.min(r.length - 1, (W.ab | 0) + MC.PREIS.horizontTage));
    document.getElementById("kurve").innerHTML =
        '<svg viewBox="0 0 300 90" preserveAspectRatio="none"><rect x="' + a + '" y="0" width="' + (b - a) + '" height="90" fill="rgba(255,140,80,0.12)"/>' +
        '<polyline fill="none" stroke="#f0d9a0" stroke-width="1.5" points="' + pts + '"/>' +
        '<line x1="' + x(W.tag | 0) + '" x2="' + x(W.tag | 0) + '" y1="0" y2="90" stroke="#7a6a4a" stroke-dasharray="2,2"/></svg>' +
        "Brot " + r[0].toFixed(2) + " → höchstens " + Math.max.apply(null, r).toFixed(2) + " → am Tag 40 " + r[r.length - 1].toFixed(2);
}

// DIE LEHREN: jedes Band mit Quelle, die Probe der Missernte des Richters (Faktor 0,7) und das Urteil des Selbsttests
function zeigeLehren() {
    var bruch = MC.selbsttest();
    var pr = MC.probeMissernte({ esser: 120, berufe: { feld: 30, hof: 60, haendler: 3, schmiede: 2, jaeger: 2 }, staende: 3 }, 0.7);
    var z = MC.LEHREN.map(function (L) {
        var rot = bruch.some(function (t) {
            return t.indexOf(L.lehre + ":") === 0;
        });
        return (rot ? "✗ " : "✓ ") + L.lehre + " [" + L.min + ", " + L.max + "] — " + L.quelle;
    });
    z.push("Missernte 0,7 (Richter markt#2): Brot +" + (100 * pr.brotPlus).toFixed(1) + " % in 3 Tagen (Soll ≥ 30 %), nach der Ernte " + (100 * pr.nachErnte).toFixed(1) + " % (Soll < 0)");
    z.push("Erhaltung über 30 Tage: Rest " + pr.rest.toExponential(1) + " kg · " + pr.waren + " Waren am Markt");
    z.push(bruch.length ? "ROT: " + bruch.join(" · ") : "Das Buch steht in seinen Bändern (selbsttest leer).");
    document.getElementById("lehren").textContent = z.join("\n");
}

function alles() {
    var R = rechne(40);
    zeigeTafel(R);
    zeigeKurve(R);
}

function init() {
    // DIE EINE BÜHNE: der Marktstand der Welt (die Gestalt des Gesetzes der Ausstattung), gezeichnet wie die Welt ihn zeichnet
    AnazhHuelle.studio({
        welt: "markt",
        werk: function () {
            return { kind: "ausstattung", preset: "marktstand", seed: 1, ov: {} };
        },
        fov: 40,
    });
    var sitz = AnazhHuelle.sitzung({ werte: W, sperren: true, anwenden: alles });
    sitz.leiste(document.getElementById("sitzung"));
    AnazhHuelle.regler(document.getElementById("sliders"), ZEILEN, { werte: W, sitzung: sitz, ruheMs: 60, nachRuhe: alles });
    zeigeLehren();
    alles();
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
