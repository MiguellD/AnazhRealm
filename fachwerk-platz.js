// AnazhRealm — fachwerk-platz.js: der Platz (Saum, Zwickel, Gründung, Licht an der Wand, Brandwand, Markt) — eine Familie von fachwerk-core.js (dort der Namensraum und die Naht der
// Familien). Wörtlich umgezogen aus fachwerk-core.js (platzSaum … imPlatzStueck; scripts/kern-umzug.cjs --naht):
// kein Name ist geändert — was sie vom Buch und den anderen Familien liest, bindet die Naht. Lädt VOR fachwerk-core.js (Manifest `scripts`).
(function (root) {
    "use strict";
    // DIE NAHT DER FAMILIEN (fachwerk-core.js schließt sie): die Namen des Buchs und der anderen Familien, gebunden beim Laden und noch
    // einmal, wenn fachwerk-core.js als letzte Datei steht.
    const N = root.__fachwerkNaht || (root.__fachwerkNaht = { binde: [] });
    let STADT_DICHTE, distPunktOBB, fernOBB, wegKasten, fernKasten, VERKEHR_GESETZ, LICHT_GESETZ, leuchteGestalt, LICHT_KLASSE,
        lichtFlaecheM2, lichtAbfall, AUSSTATTUNG, imOrt, ORT_GESETZ, eingangVon, losVorn, losHof, vorplatzFlaeche, platzBelag,
        zoneVon;
    const binde = () => {
        ({
            STADT_DICHTE, distPunktOBB, fernOBB, wegKasten, fernKasten, VERKEHR_GESETZ, LICHT_GESETZ, leuchteGestalt, LICHT_KLASSE,
            lichtFlaecheM2, lichtAbfall, AUSSTATTUNG, imOrt, ORT_GESETZ, eingangVon, losVorn, losHof, vorplatzFlaeche, platzBelag,
            zoneVon,
        } = N);
    };
    binde();
    N.binde.push(binde);
    // DER PLATZ REICHT BIS ZUR BAUFLUCHT (w28-stadt-grammatik) — KONSUM BEIDSEITIG wie reihenSnap: buildDorf (Lab) und
    // exportSettlement rufen ihn NACH dem Snap (die Grundrisse stehen). Die Stadt der Grammatik hält um ihren Platz die Trassen
    // und ihre Gehwege frei, die Lose beginnen dahinter: zwischen dem Rand des Platzes und den Häusern, die ihn fassen, lag
    // Wiese („dorf 7 300“ am Tisch: 79 m von 313 m der Strecken Haus → Platz, das Rathaus 26 m vom Rand, 15 m davon Halme —
    // im Bild stadt-voll standen Halme zwischen den Leuten des Markts). Ein Haus FASST den Platz, wenn die Strecke von
    // seinem Grundriss zum nächsten Punkt des Platzes kein anderer Grundriss schneidet und nicht länger als
    // STADT_DICHTE.platzFassM ist. Der Saum ist Belag des Platzes (`platzBelag`; der Anger und der Park tragen keinen): je
    // Seite des Platzes eine Fläche bis an die nächste Bauflucht dieser Seite, je Haus dahinter oder über Eck eine bis an
    // seine Front (quer um STADT_DICHTE.platzFugeM über seine Flanken). Er steht als Zone `platzsaum` in `lay.zonen` — der
    // Leser ist der Boden des Wirts (`_stlWegeBuild` malt jede Fläche mit Belag) und das Labor. pl: lay.pl · lay: das Layout
    // (zonen wird ERGÄNZT) · plan: der Plan (Größe und Jahr des Belags). Rückgabe { fasser, flaechen }.
    function platzSaum(pl, lay, plan) {
        var pz = lay.platz,
            SD = STADT_DICHTE,
            aus = { fasser: 0, flaechen: 0 };
        if (!pz || !Array.isArray(lay.zonen)) return aus; // nur die Stadt der Grammatik trägt Flächen
        var belag = platzBelag(Object.assign({}, plan, { platz: pz }));
        if (!belag || belag === "gras") return aus;
        var phi = pz.phi || 0,
            c = Math.cos(phi),
            s = Math.sin(phi),
            obbs = [],
            i,
            j;
        for (i = 0; i < pl.length; i++) if (pl[i] && pl[i].obb && Math.abs(pl[i].obb.cx) < 5000 && Math.abs(pl[i].obb.cz) < 5000) obbs.push(pl[i].obb);
        // in den Rahmen des Platzes (lx, lz) und zurück
        var lok = function (x, z) {
            return [(x - pz.cx) * c - (z - pz.cz) * s, (x - pz.cx) * s + (z - pz.cz) * c];
        };
        var welt = function (lx, lz) {
            return [pz.cx + lx * c + lz * s, pz.cz - lx * s + lz * c];
        };
        var klemme = function (v, a, b) {
            return v < a ? a : v > b ? b : v;
        };
        // je Grundriss seine Hülle im Rahmen des Platzes, sein Abstand und die freie Sicht
        var fasser = [];
        for (i = 0; i < obbs.length; i++) {
            var o = obbs[i],
                oc = Math.cos(o.phi || 0),
                os = Math.sin(o.phi || 0),
                h = [Infinity, Infinity, -Infinity, -Infinity];
            for (j = 0; j < 4; j++) {
                var ux = (j & 1 ? 1 : -1) * o.ex,
                    uz = (j & 2 ? 1 : -1) * o.ez,
                    q = lok(o.cx + ux * oc + uz * os, o.cz - ux * os + uz * oc);
                h = [Math.min(h[0], q[0]), Math.min(h[1], q[1]), Math.max(h[2], q[0]), Math.max(h[3], q[1])];
            }
            var gx = Math.max(0, h[0] - pz.ex, -pz.ex - h[2]),
                gz = Math.max(0, h[1] - pz.ez, -pz.ez - h[3]),
                d = Math.hypot(gx, gz);
            if (!(d > 0.01) || d > SD.platzFassM) continue;
            // die Strecke vom nächsten Punkt des Grundrisses (b, am gedrehten Kasten selbst: ein Haus, das halb hinter einem
            // anderen steht, sieht den Platz an seiner freien Ecke) zum nächsten Punkt des Platzes (a), je 0,5 m: kein anderer Grundriss
            var mo = lok(o.cx, o.cz),
                mp = welt(klemme(mo[0], -pz.ex, pz.ex), klemme(mo[1], -pz.ez, pz.ez)),
                ddx = mp[0] - o.cx,
                ddz = mp[1] - o.cz,
                bx = klemme(ddx * oc - ddz * os, -o.ex, o.ex),
                bz = klemme(ddx * os + ddz * oc, -o.ez, o.ez),
                b = lok(o.cx + bx * oc + bz * os, o.cz - bx * os + bz * oc),
                a = [klemme(b[0], -pz.ex, pz.ex), klemme(b[1], -pz.ez, pz.ez)];
            var L = Math.hypot(b[0] - a[0], b[1] - a[1]),
                sicht = true;
            for (var u = 0.25; sicht && u < L; u += 0.5) {
                var w = welt(b[0] + ((a[0] - b[0]) * u) / L, b[1] + ((a[1] - b[1]) * u) / L); // vom Haus zum Platz, je 0,5 m — dieselben Proben wie der Richter (gate:settlement, platzWiese): an einer streifenden Ecke sah der Kern sonst einen anderen Nachbarn als der Richter
                for (j = 0; sicht && j < obbs.length; j++) if (j !== i && distPunktOBB(w[0], w[1], obbs[j]) < 1e-6) sicht = false;
            }
            if (sicht) fasser.push({ h: h, gx: gx, gz: gz, a: a, b: b });
        }
        aus.fasser = fasser.length;
        // die Fläche im Rahmen des Platzes [x0, z0, x1, z1] als Zone
        var flaeche = function (x0, z0, x1, z1) {
            if (!(x1 - x0 > 0.5) || !(z1 - z0 > 0.5)) return;
            var m = welt((x0 + x1) / 2, (z0 + z1) / 2);
            lay.zonen.push(zoneVon("platzsaum", "flaeche", "kasten", { cx: m[0], cz: m[1], phi: phi, ex: (x1 - x0) / 2, ez: (z1 - z0) / 2 }, belag));
            aus.flaechen++;
        };
        // je Seite der Saum bis an die nächste Bauflucht dieser Seite: Ost · West · Süd · Nord im Rahmen des Platzes
        var nah = [Infinity, Infinity, Infinity, Infinity];
        fasser.forEach(function (f) {
            if (f.gz === 0 && f.gx > 0) {
                var io = f.h[0] >= pz.ex ? 0 : 1;
                nah[io] = Math.min(nah[io], f.gx);
            } else if (f.gx === 0 && f.gz > 0) {
                var is = f.h[1] >= pz.ez ? 2 : 3;
                nah[is] = Math.min(nah[is], f.gz);
            }
        });
        for (i = 0; i < 4; i++) if (!isFinite(nah[i])) nah[i] = 0;
        var F = SD.platzFugeM; // der Saum greift um die Fuge über die Ecke des Platzes: die Front, die an der Ecke beginnt, steht nicht an seiner Kante
        flaeche(pz.ex, -pz.ez - F, pz.ex + nah[0], pz.ez + F);
        flaeche(-pz.ex - nah[1], -pz.ez - F, -pz.ex, pz.ez + F);
        flaeche(-pz.ex - F, pz.ez, pz.ex + F, pz.ez + nah[2]);
        flaeche(-pz.ex - F, -pz.ez - nah[3], pz.ex + F, -pz.ez);
        // je Haus dahinter (seine Seite trägt schon den Saum bis zur nächsten Front) oder über Eck: die Fläche um die Strecke
        // seiner Sicht (a am Platz → b am gedrehten Kasten), um die Fuge geweitet (auch unter ihn: die Hülle eines gedrehten
        // Hauses steht vor seiner Wand, ohne sie bliebe ein Keil Wiese an der Schwelle) — und, wo es dem Platz gegenübersteht,
        // quer über seine ganze Front, soweit sie am Platz liegt
        fasser.forEach(function (f) {
            var x0 = Math.min(f.a[0], f.b[0]) - F,
                x1 = Math.max(f.a[0], f.b[0]) + F,
                z0 = Math.min(f.a[1], f.b[1]) - F,
                z1 = Math.max(f.a[1], f.b[1]) + F;
            // gegenüber steht es, wenn seine Sicht den Platz an dessen Seite trifft (b im Bereich der Seite, um die Fuge): wer ihn
            // nur schräg an einem Nachbarn vorbei sieht, trägt nur den Streifen seiner Sicht
            if (f.gz === 0 && Math.abs(f.b[1]) <= pz.ez + F) (z0 = Math.min(z0, Math.max(-pz.ez - F, f.h[1] - F))), (z1 = Math.max(z1, Math.min(pz.ez + F, f.h[3] + F)));
            if (f.gx === 0 && Math.abs(f.b[0]) <= pz.ex + F) (x0 = Math.min(x0, Math.max(-pz.ex - F, f.h[0] - F))), (x1 = Math.max(x1, Math.min(pz.ex + F, f.h[2] + F)));
            flaeche(x0, z0, x1, z1);
        });
        return aus;
    }
    // DER MARKT LEUCHTET VON SEINER BAUFLUCHT (Koordinator 2.12.: „Laternen an Wegen und Kanten, nicht im Raster“): der Platz der
    // Stadt reicht mit seinem Saum bis an die Häuser (`platzSaum`) — sein Boden ist EINE Fläche, keine Gasse. Ein Mast im Innern des
    // Platzes (weiter als sein Fuß und 1 m vom Rand) und jeder Mast im Saum fällt; er wird eine Marke des Lichts (die halbe Weite der
    // Klasse des Platzes, `LICHT_KLASSE.platz`), und die Wandlaterne der Häuser, die den Platz fassen, deckt sie (`wandLaternen`).
    // Es bleiben die Masten am Rand des Platzes (`dorfLayout` „DER RAND DES PLATZES“) und an den Wegen davor. Bis hier trug jede
    // Gasse, die den gepflasterten Markt querte, ihre Masten mitten im Pflaster: Lusi (stadt-voll) 11 Masten im Platz, sein Saum
    // voller Masten wie ein Raster. Ohne Saum (das Dorf, der Anger) bleibt alles, wie dorfLayout es stellte.
    // lay: das Layout (laternen wird GEKÜRZT, marken ERGÄNZT). Rückgabe: die Zahl der gefallenen Masten.
    // DIE ZONE DES SAUMS (`platzSaum`): der Kasten des Belags zwischen Platz und Bauflucht — EINE Frage für jeden Leser des Saums
    // (das Licht des Platzes, `platzLicht`; das Planum des Erdbaus, `imPlatz`). Bis hier stand sie zweimal in der Quelle, und der
    // Täter der Böschungs-Linse („der Saum nur Belag“) fand seinen Anker zweimal (gate:gelaende-realismus, main d4f0d180).
    function platzSaumZone(q) {
        return q && q.name === "platzsaum" && q.form === "kasten" && isFinite(q.cx) && isFinite(q.cz) && isFinite(q.ex) && isFinite(q.ez);
    }
    function platzLicht(lay) {
        var pz = lay.platz,
            saum = (lay.zonen || []).filter(platzSaumZone);
        if (!pz || !saum.length || !Array.isArray(lay.laternen)) return 0;
        var fuss = AUSSTATTUNG.laterne.tritt.r,
            w = Math.min(pz.ex, pz.ez),
            r = lichtFlaecheM2(LICHT_GESETZ.laterne, LICHT_KLASSE.platz, fuss, fuss + w) / w / 2,
            drin = function (q, x, z, ein) {
                var c = Math.cos(q.phi || 0),
                    s = Math.sin(q.phi || 0),
                    dx = x - q.cx,
                    dz = z - q.cz;
                return Math.abs(dx * c - dz * s) < q.ex - ein && Math.abs(dx * s + dz * c) < q.ez - ein;
            },
            L = lay.laternen,
            k = 0;
        for (var i = 0; i < L.length; i++) {
            var l = L[i],
                faellt =
                    !l.wand &&
                    (drin(pz, l.x, l.z, fuss + 1) ||
                        (!drin(pz, l.x, l.z, -1e-6) &&
                            saum.some(function (q) {
                                return drin(q, l.x, l.z, 0);
                            })));
            if (!faellt) L[k++] = l;
            else if (Array.isArray(lay.marken)) lay.marken.push({ x: l.x, z: l.z, r: r, frei: lay.lichtFrei || 0 });
        }
        var n = L.length - k;
        L.length = k;
        return n;
    }
    // DER ZWICKEL GEHÖRT ZUM PLATZ (markt-planum 3, Leser `ortPlan`): zwischen zwei Gassen, die am Platz liegen (ihr Weg berührt
    // ihn samt Saum, `imPlatz`), ist jeder Punkt bis STADT_DICHTE.platzFassM vor dem Platz Boden des Platzes — EINE Fläche von
    // Gassen-Achse zu Gassen-Achse: der Punkt liegt zwischen seinen nächsten Punkten auf zwei Gassen (der Winkel an ihm stumpf,
    // die Quere frei von Grundriss samt Saum, dritter Gasse und dem Platz selbst) und trägt die Höhe der Gassen am Platz,
    // gewichtet nach der Nähe ihrer Strecken — an der Mündung die Höhe des Platzes, dahinter steigt und fällt sie mit ihnen (Pflaster
    // liegt als EIN Planum: ZTV Pflaster-StB 06, Mindestgefälle 2,5 %, Unebenheit ≤ 1 cm je 4 m — Hohlfeld 2011). Gelegt als Kacheln
    // längs des Gefälles: je Block von `block` × `block` Zellen (`schrittM`) EINE, wo das Gesetz dort eine Ebene ist (Rest ≤ `ebeneM`),
    // sonst vier halbe bis zur Zelle; die Zellen neben dem Zwickel tragen mit (seine Grenze liegt zwischen ihnen). Alle Kacheln tragen
    // die Weg-Zahl `weg`: unter ihnen trägt die nächste Mitte (gelaende-core `erdbauY`), Weg, Grundriss und Platz liegen danach.
    // Bis hier lag dort der rohe Hang: am main a14fef7d standen 1 003 von 1 105 Zellen der Städte stadt-voll, stadt und dorf 11 200
    // mehr als 0,1 m neben dem Gesetz (bis 3,53 m), in stadt-voll der Erdbuckel vor dem Markt zwischen den Gassen 3 und 54 bis 2,61 m,
    // die Laternen steckten in ihm. Der Richter ist gate:settlement ZW.
    // wege: [{pts, ys, hw}] (Plan-Rahmen, ys absolut) · P: { pz, saum, imPlatz, slots, saumM } oder null.
    // Rückgabe: [[x0, z0, y0, x1, z1, y1, w]] im Plan-Rahmen.
    var ZWICKEL = Object.freeze({ schrittM: 0.75, block: 4, ebeneM: 0.03, weg: 1000000 }); // weg: über jeder Weg-Zahl des Plans (2 · Weg + Rang)
    function zwickelQuere(wege, P) {
        var pz = P.pz;
        var tief = STADT_DICHTE.platzFassM;
        var weit = Math.max(pz.ex, pz.ez) + 2 * tief;
        var abstand = function (q, x, z) {
            var c = Math.cos(q.phi || 0);
            var s = Math.sin(q.phi || 0);
            var dx = x - q.cx;
            var dz = z - q.cz;
            return Math.hypot(Math.max(0, Math.abs(dx * c - dz * s) - q.ex), Math.max(0, Math.abs(dx * s + dz * c) - q.ez));
        };
        var LOT = { x: 0, z: 0, t: 0 }; // der Fußpunkt auf der Strecke a→b (ein Gefäß: die Frage läuft je Zelle und Strecke)
        var lot = function (a, b, x, z) {
            var dx = b.x - a.x;
            var dz = b.z - a.z;
            var l = dx * dx + dz * dz;
            var t = l > 0 ? Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / l)) : 0;
            LOT.x = a.x + dx * t;
            LOT.z = a.z + dz * t;
            LOT.t = t;
            return LOT;
        };
        var nah = [];
        var amPlatz = [];
        wege.forEach(function (w, wi) {
            if (!w.pts.some(function (q) { return Math.hypot(q.x - pz.cx, q.z - pz.cz) < weit; })) return; // prettier-ignore
            nah.push(wi);
            var hoch = w.ys.every(function (y) {
                return isFinite(y);
            });
            if (hoch && w.pts.some(function (q) { return P.imPlatz(q.x, q.z, w.hw); })) amPlatz.push(wi); // prettier-ignore
        });
        // der nächste Punkt jeder Gasse am Platz (je Gasse ein Gefäß {d, x, z, wi})
        var NA = [];
        amPlatz.forEach(function (wi) {
            NA.push({ d: 0, x: 0, z: 0, wi: wi });
        });
        var obbs = P.slots
            .map(function (sl) {
                return sl && sl.obb;
            })
            .filter(function (o) {
                return o && Math.hypot(o.cx - pz.cx, o.cz - pz.cz) < weit + o.ex + o.ez;
            });
        var naechst = function (r, x, z) {
            var w = wege[r.wi];
            var bd = Infinity;
            for (var k = 1; k < w.pts.length; k++) {
                var f = lot(w.pts[k - 1], w.pts[k], x, z);
                var d2 = (x - f.x) * (x - f.x) + (z - f.z) * (z - f.z);
                if (d2 < bd) {
                    bd = d2;
                    r.x = f.x;
                    r.z = f.z;
                }
            }
            r.d = Math.sqrt(bd);
        };
        var ganz = Math.hypot(pz.ex, pz.ez) + tief; // der Kasten jeder Quere: beide Enden liegen bis `tief` vor dem Platz
        var strecken = []; // die Strecken der nahen Wege samt Kasten (x0, x1, z0, z1 um die halbe Breite) für die Quere
        nah.forEach(function (wi) {
            var w = wege[wi];
            for (var k = 1; k < w.pts.length; k++) {
                var p = w.pts[k - 1];
                var q = w.pts[k];
                var t = { wi: wi, a: p, b: q, hw: w.hw, x0: Math.min(p.x, q.x) - w.hw, x1: Math.max(p.x, q.x) + w.hw, z0: Math.min(p.z, q.z) - w.hw, z1: Math.max(p.z, q.z) + w.hw }; // prettier-ignore
                if (t.x1 > pz.cx - ganz && t.x0 < pz.cx + ganz && t.z1 > pz.cz - ganz && t.z0 < pz.cz + ganz) strecken.push(t);
            }
        });
        // je Fach von `fachM` die Strecken, deren Kasten es berührt — die Quere fragt nur die Fächer ihres Kastens
        var fachM = 6;
        var faecher = new Map();
        var fach = function (v) {
            return Math.floor((v - pz.cx + ganz) / fachM);
        };
        var fachZ = function (v) {
            return Math.floor((v - pz.cz + ganz) / fachM);
        };
        strecken.forEach(function (t, ti) {
            for (var fi = fach(t.x0); fi <= fach(t.x1); fi++)
                for (var fj = fachZ(t.z0); fj <= fachZ(t.z1); fj++) {
                    var fk = fi * 4096 + fj;
                    var l = faecher.get(fk);
                    if (l) l.push(ti);
                    else faecher.set(fk, [ti]);
                }
        });
        var marke = new Int32Array(strecken.length);
        var runde = 0;
        var imPlatz0 = function (x, z) {
            if (abstand(pz, x, z) === 0) return true;
            for (var si = 0; si < P.saum.length; si++) if (abstand(P.saum[si], x, z) === 0) return true;
            return false;
        };
        var hoehe = function (x, z) {
            var sw = 0;
            var sy = 0;
            for (var i = 0; i < amPlatz.length; i++) {
                var w = wege[amPlatz[i]];
                for (var k = 1; k < w.pts.length; k++) {
                    var f = lot(w.pts[k - 1], w.pts[k], x, z);
                    var g = 1 / Math.max(0.25, (x - f.x) * (x - f.x) + (z - f.z) * (z - f.z));
                    sw += g;
                    sy += g * (w.ys[k - 1] + (w.ys[k] - w.ys[k - 1]) * f.t);
                }
            }
            return sy / sw;
        };
        // die Höhe am Punkt (x, z) oder null: die nächste Gasse am Platz, die nächste auf der anderen Seite, beide nah dem Platz
        var quere = function (x, z) {
            if (abstand(pz, x, z) > tief || imPlatz0(x, z)) return null; // auf Weg und Grundriss trägt deren Fläche (sie liegt danach)
            // a: die nächste Gasse, b: die nächste jenseits des Punkts (bei gleichem Abstand die frühere Gasse)
            var a = null;
            var b = null;
            var i;
            for (i = 0; i < NA.length; i++) {
                naechst(NA[i], x, z);
                if (!a || NA[i].d < a.d) a = NA[i];
            }
            for (i = 0; i < NA.length; i++)
                if (NA[i] !== a && (NA[i].x - x) * (a.x - x) + (NA[i].z - z) * (a.z - z) < 0 && (!b || NA[i].d < b.d)) b = NA[i];
            if (!a || !b || Math.hypot(a.x - b.x, a.z - b.z) > tief || abstand(pz, a.x, a.z) > tief || abstand(pz, b.x, b.z) > tief) return null;
            var L = Math.hypot(b.x - a.x, b.z - a.z);
            var kx0 = Math.min(a.x, b.x);
            var kx1 = Math.max(a.x, b.x);
            var kz0 = Math.min(a.z, b.z);
            var kz1 = Math.max(a.z, b.z);
            var dritte = [];
            runde++;
            for (var fi = fach(kx0); fi <= fach(kx1); fi++)
                for (var fj = fachZ(kz0); fj <= fachZ(kz1); fj++) {
                    var l = faecher.get(fi * 4096 + fj);
                    for (var li = 0; l && li < l.length; li++) {
                        var t0 = strecken[l[li]];
                        if (marke[l[li]] === runde || t0.wi === a.wi || t0.wi === b.wi) continue;
                        marke[l[li]] = runde;
                        if (t0.x1 > kx0 && t0.x0 < kx1 && t0.z1 > kz0 && t0.z0 < kz1) dritte.push(t0);
                    }
                }
            var haeuser = obbs.filter(function (o) {
                var r = o.ex + o.ez + P.saumM;
                return o.cx + r > kx0 && o.cx - r < kx1 && o.cz + r > kz0 && o.cz - r < kz1;
            });
            for (var u = 0.25; u < L; u += 0.5) {
                var px = a.x + ((b.x - a.x) * u) / L;
                var pz2 = a.z + ((b.z - a.z) * u) / L;
                if (abstand(pz, px, pz2) === 0) return null;
                for (var hi = 0; hi < haeuser.length; hi++) if (distPunktOBB(px, pz2, haeuser[hi]) < P.saumM) return null;
                for (var ti = 0; ti < dritte.length; ti++) {
                    var t = dritte[ti];
                    var f = lot(t.a, t.b, px, pz2);
                    if (Math.hypot(px - f.x, pz2 - f.z) < t.hw) return null;
                }
            }
            // die Höhe: das Mittel der Strecken der Gassen am Platz an ihren nächsten Punkten, gewichtet mit 1 / Abstand² — stetig
            // über jeden Wechsel der nächsten Gasse oder Strecke (eine Wahl je Punkt legte dort Stufen bis 0,3 m), nie über der
            // höchsten oder unter der tiefsten
            return hoehe(x, z);
        };
        quere.hoehe = hoehe;
        return quere;
    }
    function zwickelPlanum(wege, P) {
        var aus = [];
        aus.flaechen = []; // die Fläche des Zwickels: [cx, cz, ex, ez] je Rechteck aus Zellen des Gesetzes (der Stoff, `ortPlan`)
        if (!P || !P.pz) return aus;
        var quere = zwickelQuere(wege, P);
        var pz = P.pz;
        var R = Math.max(pz.ex, pz.ez) + STADT_DICHTE.platzFassM;
        var g = ZWICKEL.schrittM;
        var n = Math.floor((2 * R) / g) + 1;
        var x0 = pz.cx - R;
        var z0 = pz.cz - R;
        var Y = new Float64Array(n * n);
        for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) {
            var y = quere(x0 + i * g, z0 + j * g);
            Y[i * n + j] = y === null ? NaN : y;
        } // prettier-ignore
        // der Rand: jede Zelle neben dem Zwickel trägt das Gesetz mit (die Grenze des Zwickels liegt zwischen den Zellen, und
        // was hinter ihr liegt — Weg, Grundriss, Platz — trägt danach seine eigene Fläche)
        var innen = Y.slice();
        for (var i2 = 0; i2 < n; i2++)
            for (var j2 = 0; j2 < n; j2++) {
                if (innen[i2 * n + j2] === innen[i2 * n + j2]) continue;
                var nachbar = false;
                for (var di = -1; di <= 1 && !nachbar; di++)
                    for (var dj = -1; dj <= 1 && !nachbar; dj++) {
                        var k = (i2 + di) * n + j2 + dj;
                        if (i2 + di >= 0 && i2 + di < n && j2 + dj >= 0 && j2 + dj < n && innen[k] === innen[k]) nachbar = true;
                    }
                if (nachbar) Y[i2 * n + j2] = quere.hoehe(x0 + i2 * g, z0 + j2 * g);
            }
        // die Kachel: eine Trasse längs des Gefälles durch die Mitte, so lang und breit wie der Block in dieser Richtung — die
        // Kacheln tragen EINE Weg-Zahl, unter ihnen trägt die nächste Mitte (gelaende-core erdbauY), nie die spätere
        var kachel = function (cx, cz, y, gx, gz, s) {
            var gl = Math.hypot(gx, gz);
            var ux = gl > 1e-9 ? gx / gl : 1;
            var uz = gl > 1e-9 ? gz / gl : 0;
            var h = (s * (Math.abs(ux) + Math.abs(uz))) / 2;
            aus.push([cx - ux * h, cz - uz * h, y - gl * h, cx + ux * h, cz + uz * h, y + gl * h, 2 * h]);
        };
        // der Block von m × m Zellen ab (i, j): liegt er ganz im Zwickel und trägt das Gesetz dort als Ebene (Rest ≤ ebeneM), EINE
        // Kachel; sonst vier halbe — bis zur Zelle, deren Gefälle das Gesetz ± 0,5 m trägt
        var block = function (i, j, m) {
            if (m === 1) {
                if (i >= n || j >= n || Y[i * n + j] !== Y[i * n + j]) return;
                var cx = x0 + i * g;
                var cz = z0 + j * g;
                return kachel(cx, cz, Y[i * n + j], quere.hoehe(cx + 0.5, cz) - quere.hoehe(cx - 0.5, cz), quere.hoehe(cx, cz + 0.5) - quere.hoehe(cx, cz - 0.5), g);
            }
            var voll = i + m <= n && j + m <= n;
            var sy = 0;
            var sxy = 0;
            var szy = 0;
            var sxx = 0;
            var c = (m - 1) / 2;
            for (var a = 0; voll && a < m; a++)
                for (var b = 0; voll && b < m; b++) {
                    var v = Y[(i + a) * n + j + b];
                    if (v !== v) voll = false;
                    sy += v;
                    sxy += (a - c) * v;
                    szy += (b - c) * v;
                    sxx += (a - c) * (a - c);
                }
            if (voll) {
                var ym = sy / (m * m);
                var ga = sxy / (sxx * m); // je Zelle in i (sxx ist die Summe über eine Spalte)
                var gb = szy / (sxx * m);
                var rest = 0;
                for (var a2 = 0; a2 < m; a2++) for (var b2 = 0; b2 < m; b2++) rest = Math.max(rest, Math.abs(Y[(i + a2) * n + j + b2] - (ym + ga * (a2 - c) + gb * (b2 - c)))); // prettier-ignore
                if (rest <= ZWICKEL.ebeneM) return kachel(x0 + (i + c) * g, z0 + (j + c) * g, ym, ga / g, gb / g, m * g);
            }
            var h2 = m / 2;
            block(i, j, h2);
            block(i + h2, j, h2);
            block(i, j + h2, h2);
            block(i + h2, j + h2, h2);
        };
        for (var bi = 0; bi < n; bi += ZWICKEL.block) for (var bj = 0; bj < n; bj += ZWICKEL.block) block(bi, bj, ZWICKEL.block); // prettier-ignore
        // die Fläche: je Spalte die Läufe der Zellen im Zwickel (`innen`, ohne den Rand — was dahinter liegt, trägt seinen eigenen
        // Belag), ein Lauf, der in der nächsten Spalte gleich liegt, wächst mit ihr zu EINEM Rechteck
        var offen = new Map();
        var schliesse = function (r) {
            aus.flaechen.push([x0 + ((r[0] + r[1]) / 2) * g, z0 + ((r[2] + r[3]) / 2) * g, ((r[1] - r[0] + 1) * g) / 2, ((r[3] - r[2] + 1) * g) / 2]);
        };
        for (var fi = 0; fi <= n; fi++) {
            var jetzt = new Map();
            for (var fj = 0; fi < n && fj < n; fj++) {
                if (innen[fi * n + fj] !== innen[fi * n + fj]) continue;
                var fe = fj;
                while (fe + 1 < n && innen[fi * n + fe + 1] === innen[fi * n + fe + 1]) fe++;
                var lauf = fj * 4096 + fe;
                var r0 = offen.get(lauf);
                if (r0) {
                    r0[1] = fi;
                    offen.delete(lauf);
                } else r0 = [fi, fi, fj, fe];
                jetzt.set(lauf, r0);
                fj = fe;
            }
            offen.forEach(schliesse);
            offen = jetzt;
        }
        return aus;
    }
    // DIE WANDLATERNE IM DORF (K66-2) — KONSUM BEIDSEITIG wie reihenSnap: buildDorf (Lab) und exportSettlement rufen sie NACH
    // dem Snap (die Wand steht, wo das Haus steht). Zwei Stände der Gestalt wandlaterne (Kopf `armM` vor der Wand des Kerns
    // W × D, nie vor der Traufe der Hülle): (1) die Tür von Gasthaus und Schmiede trägt sie 1,1 m neben der Tür (bis K66-2 ein
    // Glas-Kopf des Hofs ohne Licht); (2) jede Marke des Dorf-Lichts (die Mitte jedes Felds ohne Mast, `lay.marken`), deren nächste Laterne weiter
    // als ihre Weite `r` liegt (die Hälfte des Felds s ihres Wegs aus `LICHT_KLASSE`, nacht-licht-klasse) — die dichte Gasse, in der kein Mast vor der Wand und neben dem Weg steht, und die Lücke zwischen
    // zwei Masten —, trägt sie an der Hauswand, die ihr am nächsten liegt (der Stand ≥ 0,6 m von der Ecke, der Kopf in keiner
    // fremden Hülle); die Marken laufen den Weg entlang, jede neue Laterne deckt die folgenden. Bis K66-2 setzte `laterneNah`
    // die Laterne einer dunklen Marke an irgendeinen freien Stand des Dorfs; bis N1 lag je 25 m eine Marke, zwischen ihnen blieb
    // die Wand der Gasse schwarz (nacht-wand 69 %); bis nacht-licht-klasse galt für jede Marke 10 m (`LICHT_MARKE_M`). Leser der Weite:
    // gate:settlement DORF-LICHT (das Soll je Meter, `licht` je Weg des Plans).
    // dorfB: [{p, dims}] · pl: lay.pl · lay: das Layout (laternen wird ERGÄNZT). Rückgabe: die Zahl der Wandlaternen.
    // DIE GRÜNDUNG IST FLACH (w28-gruendung-flach): der Kopf einer Wandlaterne fragt nur die Grundrisse seiner Zelle des Rasters
    // (`GRUENDUNG_RASTER.wandM`, je Zelle jeder Grundriss, dessen Umkreis ex + ez sie berührt — derselbe Kreis, an dem `fernOBB`
    // vorher jeden fernen verwarf), und ein Stand, der die Marke nicht näher erreichen kann als der beste bisher (seine Wand liegt
    // binnen hypot(hw + armM, hd + armM) um den Ursprung des Hauses), wird nicht gefragt. Dieselbe Laterne, dieselbe Folge: bis
    // hier fragte jeder Stand jeder dunklen Marke alle Grundrisse samt der geparkten — Marken × N² (N = 3000 verlangt: 52 s von
    // 84 s der Gründung, an 287 Laternen). Leser der Zähler `GRUENDUNG_OPS` (die Stände und ihre Grundriss-Proben je Gründung):
    // gate:settlement G (die Proben je Stand wachsen nicht mit N).
    var GRUENDUNG_RASTER = { wandM: 32 },
        GRUENDUNG_OPS = { staende: 0, grundriss: 0 };
    function wandLaternen(dorfB, pl, lay) {
        var a = LICHT_GESETZ.wandlaterne.armM,
            ecke = 0.6,
            n = 0,
            H = [];
        for (var i = 0; i < dorfB.length; i++) {
            var B = dorfB[i],
                q = pl[i];
            if (!B || !q || !B.dims || !(B.dims.W > 2 * ecke) || !(B.dims.D > 2 * ecke)) continue;
            H.push({ B: B, q: q, i: i, c: Math.cos(q.phi || 0), s: Math.sin(q.phi || 0), hw: B.dims.W / 2, hd: B.dims.D / 2 });
        }
        var welt = function (h, lx, lz) {
            return { x: h.q.x + lx * h.c + lz * h.s, z: h.q.z - lx * h.s + lz * h.c };
        };
        var zM = GRUENDUNG_RASTER.wandM,
            zelle = function (x, z) {
                return Math.floor(x / zM) + "," + Math.floor(z / zM);
            },
            R = new Map();
        for (var j0 = 0; j0 < pl.length; j0++) {
            var o0 = pl[j0] && pl[j0].obb;
            if (!o0) continue;
            var r0 = o0.ex + o0.ez + 1e-6;
            for (var gx = Math.floor((o0.cx - r0) / zM); gx <= Math.floor((o0.cx + r0) / zM); gx++)
                for (var gz = Math.floor((o0.cz - r0) / zM); gz <= Math.floor((o0.cz + r0) / zM); gz++) {
                    var kz = gx + "," + gz;
                    if (!R.has(kz)) R.set(kz, []);
                    R.get(kz).push(j0);
                }
        }
        var fremd = function (x, z, h) {
            var Z = R.get(zelle(x, z)) || [];
            GRUENDUNG_OPS.staende++;
            for (var jj = 0; jj < Z.length; jj++) {
                var j = Z[jj],
                    o = pl[j].obb;
                GRUENDUNG_OPS.grundriss++;
                if (pl[j] === h.q || fernOBB(x, z, o, 0)) continue;
                var c = Math.cos(o.phi || 0),
                    s = Math.sin(o.phi || 0);
                if (Math.abs((x - o.cx) * c - (z - o.cz) * s) < o.ex && Math.abs((x - o.cx) * s + (z - o.cz) * c) < o.ez) return true;
            }
            return false;
        };
        // der Stand an der Wand (lx, lz) mit der Normale (nx, nz) nach außen, lokal: der Kopf armM davor, +x der Gestalt zur Wand
        var stand = function (h, lx, lz, nx, nz) {
            var k = welt(h, lx + nx * a, lz + nz * a),
                w = welt(h, lx, lz);
            return fremd(k.x, k.z, h) ? null : { x: k.x, z: k.z, th: Math.atan2(w.z - k.z, w.x - k.x), gas: true, sorte: lay.leuchte.sorte, wand: true, haus: h.i };
        };
        // DIE LEUCHTE DER ZEIT (haus-technik-1, `leuchteDesPlans`): vor dem Gas hängt nur an der Tür der Schenke ein Licht (die
        // Schmiede trägt ihre Esse) — das Raster der Klasse (die Marken) trägt erst das Gas
        if (!lay.leuchte) throw new Error("fachwerk: das Layout trägt keine Leuchte der Zeit (wandLaternen)");
        var klasse = lay.leuchte.ort === "klasse";
        var setze = function (l) {
            if (!l) return false;
            lay.laternen.push(l);
            n++;
            return true;
        };
        var k, t;
        for (k = 0; k < H.length; k++) {
            var r = H[k].B.p && H[k].B.p.rolle;
            t = H[k].B.dims.tuer;
            if ((r === "gasthaus" || (klasse && r === "schmiede")) && t) {
                var sz = t.z > 0 ? 1 : -1;
                setze(stand(H[k], Math.max(-H[k].hw + ecke, Math.min(H[k].hw - ecke, t.x + 1.1)), sz * H[k].hd, 0, sz));
            }
        }
        // DIE MARKE FRAGT NUR IHRE NÄHE (grossstadt-ferne): die Laternen und die Häuser liegen in einem Gitter (`MG`, 16 m) — die
        // nächste Laterne sucht in Ringen um die Marke, bis kein Ring näher sein kann (das Minimum bleibt dasselbe), und ein Haus, das
        // weiter liegt als die nächste Laterne plus die größte Reichweite einer Wand (`reichMax`), konnte nie näher kommen (die Probe
        // „näher als der beste kommt er nicht“ ließ es aus); die übrigen gehen in der Reihe der Häuser. Bis dahin fragte jede dunkle
        // Marke jede Laterne und jedes Haus der Kachel (an „dorf 7 10000“ 404 Marken × 160 Häuser × 2 Wände, 41 ms je Kachel).
        var MG = 16,
            mg = function (v) {
                return Math.floor(v / MG);
            },
            gitterL = new Map(),
            gitterH = new Map(),
            reichMax = 0,
            insGitter = function (G, x, z, v) {
                if (!isFinite(x) || !isFinite(z)) return false;
                var gk = mg(x) + "," + mg(z),
                    gz = G.get(gk);
                if (gz) gz.push(v);
                else G.set(gk, [v]);
                return true;
            },
            nLat = 0;
        for (t = 0; t < lay.laternen.length; t++) if (insGitter(gitterL, lay.laternen[t].x, lay.laternen[t].z, lay.laternen[t])) nLat++;
        var ohneOrtH = false;
        for (k = 0; k < H.length; k++) {
            if (!insGitter(gitterH, H[k].q.x, H[k].q.z, k)) ohneOrtH = true;
            reichMax = Math.max(reichMax, Math.hypot(H[k].hw + a, H[k].hd + a));
        }
        var setzeAlt = setze;
        setze = function (l) {
            if (l && insGitter(gitterL, l.x, l.z, l)) nLat++;
            return setzeAlt(l);
        };
        var naechsteLaterne = function (m) {
            if (nLat !== lay.laternen.length || !isFinite(m.x) || !isFinite(m.z)) {
                // eine Laterne (oder Marke) ohne Ort liegt in keiner Zelle: die Frage geht an jede (wie bis hier)
                for (var d = Infinity, u = 0; u < lay.laternen.length; u++) d = Math.min(d, Math.hypot(lay.laternen[u].x - m.x, lay.laternen[u].z - m.z));
                return d;
            }
            var best = Infinity,
                cx0 = mg(m.x),
                cz0 = mg(m.z),
                gesehen = 0;
            for (var ring = 0; gesehen < nLat && (ring - 1) * MG < best; ring++)
                for (var cx = cx0 - ring; cx <= cx0 + ring; cx++)
                    for (var cz = cz0 - ring; cz <= cz0 + ring; cz++) {
                        if (Math.max(Math.abs(cx - cx0), Math.abs(cz - cz0)) !== ring) continue;
                        var Z = gitterL.get(cx + "," + cz);
                        if (Z)
                            for (var e = 0; e < Z.length; e++) {
                                gesehen++;
                                best = Math.min(best, Math.hypot(Z[e].x - m.x, Z[e].z - m.z));
                            }
                    }
            return best;
        };
        var hausNah = function (m, d0) {
            var Rn = d0 + reichMax + 1e-3,
                L = [];
            if (ohneOrtH || !isFinite(Rn) || Rn > 64 * MG) {
                for (var u = 0; u < H.length; u++) L.push(u);
                return L;
            }
            for (var cx = mg(m.x - Rn); cx <= mg(m.x + Rn); cx++)
                for (var cz = mg(m.z - Rn); cz <= mg(m.z + Rn); cz++) {
                    var Z = gitterH.get(cx + "," + cz);
                    if (Z) for (var e = 0; e < Z.length; e++) if (Math.hypot(m.x - H[Z[e]].q.x, m.z - H[Z[e]].q.z) < Rn) L.push(Z[e]);
                }
            return L.sort(function (x, y) {
                return x - y;
            });
        };
        // DER HELLE PUNKT AM WEG (erleben.bild.nacht S3, jeder Punkt der Straße ≤ 30 lx): die Wandlaterne der Marke hängt nicht, wo ein
        // Punkt 1 m vor ihrem Fuß (je 1 m längs der Wand, ± 2 m) oder zwischen ihr und der Marke (je 0,5 m bis zur Achse: dort liegt der Weg)
        // mit ihr und allen, die schon brennen, mehr trägt als `hellMaxLx`. Bis hier hingen an 11/60 zwei Wandlaternen 2,8 m nebeneinander
        // über einer Gasse von 2,2 m (31,7 lx am Weg)
        var hellMax = LICHT_KLASSE.hellMaxLx,
            lxVon = function (l, x, z) {
                var G = LICHT_GESETZ[leuchteGestalt(l.sorte, !!l.wand)],
                    d = Math.sqrt((x - l.x) * (x - l.x) + G.hoeheM * G.hoeheM + (z - l.z) * (z - l.z));
                return d < G.reichweiteM ? (G.cd * lichtAbfall(G, d) * G.hoeheM) / d : 0;
            },
            hellAm = function (l, px, pz) {
                for (var e = lxVon(l, px, pz), u = 0; u < lay.laternen.length && e <= hellMax; u++) e += lxVon(lay.laternen[u], px, pz);
                return e > hellMax;
            },
            zuHell = function (l, m) {
                var dx = m.x - l.x,
                    dz = m.z - l.z,
                    d = Math.hypot(dx, dz),
                    fx = -Math.cos(l.th),
                    fz = -Math.sin(l.th);
                for (var k = -2; k <= 2; k++) if (hellAm(l, l.x + fx - fz * k, l.z + fz + fx * k)) return true;
                for (var t = 1; t < d; t += 0.5) if (hellAm(l, l.x + (dx * t) / d, l.z + (dz * t) / d)) return true;
                return false;
            };
        var M = lay.marken || [];
        for (var mi = 0; mi < M.length; mi++) {
            var m = M[mi],
                d0 = naechsteLaterne(m);
            if (!(d0 > m.r)) continue;
            var kand = [],
                nah = hausNah(m, d0);
            for (var kn = 0; kn < nah.length; kn++) {
                var h = H[nah[kn]],
                    dx = m.x - h.q.x,
                    dz = m.z - h.q.z,
                    px = dx * h.c - dz * h.s,
                    pz = dx * h.s + dz * h.c;
                // die Wände, vor denen die Marke liegt: der Stand ihr gegenüber, auf der Wand gehalten
                if (Math.abs(px) > h.hw) kand.push([h, (px > 0 ? 1 : -1) * h.hw, Math.max(-h.hd + ecke, Math.min(h.hd - ecke, pz)), px > 0 ? 1 : -1, 0]);
                if (Math.abs(pz) > h.hd) kand.push([h, Math.max(-h.hw + ecke, Math.min(h.hw - ecke, px)), (pz > 0 ? 1 : -1) * h.hd, 0, pz > 0 ? 1 : -1]);
            }
            var best = null,
                bestD = d0;
            for (k = 0; k < kand.length; k++) {
                var hk = kand[k][0];
                if (Math.hypot(m.x - hk.q.x, m.z - hk.q.z) - Math.hypot(hk.hw + a, hk.hd + a) >= bestD) continue; // näher als der beste kommt er nicht
                var l = stand(kand[k][0], kand[k][1], kand[k][2], kand[k][3], kand[k][4]);
                // der Freiraum des Lichts (`lichtFreiM`, erleben.bild.nacht S3): keine Wandlaterne näher an einer anderen Leuchte
                if (l && m.frei > 0 && (naechsteLaterne(l) < m.frei || (!m.teilung && zuHell(l, m)))) l = null;
                var d = l ? Math.hypot(l.x - m.x, l.z - m.z) : Infinity;
                if (d < bestD) {
                    bestD = d;
                    best = l;
                }
            }
            setze(best);
        }
        return n;
    }
    // DIE LATERNE VOR DER WAND (K66), die EINE Zahl: ihr Licht trifft keine Wand mit mehr als dem Doppelten der Gasse unter ihr —
    // (h² + k²) / (d² + k²) ≤ 2, d ≥ 2,55 m. Leser: der Setzer (`dorfLayout` `laterneFrei`) und `mastWeicht`.
    function laterneWandM() {
        var L = LICHT_GESETZ.laterne;
        return Math.sqrt(Math.max(0, (L.hoeheM * L.hoeheM + L.kernM * L.kernM) / 2 - L.kernM * L.kernM));
    }
    // DER MAST WEICHT DER GERÜCKTEN WAND (w28-stadt-grammatik) — KONSUM BEIDSEITIG wie reihenSnap: buildDorf (Lab) und
    // exportSettlement rufen ihn NACH dem Snap, VOR Brunnen und Wandlaternen. Der Setzer stellt den Mast `laterneWandM` vor
    // jeden Grundriss, DANACH rückt der Snap die Häuser einer Reihe zusammen (je ~0,5 m): der Mast stand näher an der Wand, als
    // sein Gesetz erlaubt (gate:settlement DORF-LICHT je Meter, „dorf 7 18“: 2,38 m vor der Kapelle der Burg, Soll ≥ 2,54 m —
    // sichtbar, seit der Gehweg der Fahrstraße die Lose rückt). Der Mast, den ein Grundriss näher als das Gesetz hat, tritt von
    // dessen nächstem Punkt fort bis auf das Gesetz — wo ihn dort kein anderer Grundriss näher hat und der Stand des Setzers
    // gilt (`lay.laterneNeben`: neben jedem Weg, außer der Kreuzung der Trassen, trocken — DIESELBE Regel, kein Zwilling);
    // sonst fällt er (gezählt, nie still: die Wandlaterne danach deckt die dunkle Marke). pl: lay.pl · lay: das Layout
    // (laternen wird ERSETZT). Rückgabe { gerueckt, gestrichen }.
    function mastWeicht(pl, lay) {
        var W = laterneWandM(),
            aus = { gerueckt: 0, gestrichen: 0 },
            obbs = [],
            neben = lay.laterneNeben;
        for (var i = 0; i < pl.length; i++) if (pl[i] && pl[i].obb && Math.abs(pl[i].obb.cx) < 5000 && Math.abs(pl[i].obb.cz) < 5000) obbs.push(pl[i].obb);
        // der nächste Grundriss näher als das Gesetz: sein Abstand und sein nächster Punkt
        var naechster = function (x, z) {
            var b = null;
            for (var j = 0; j < obbs.length; j++) {
                var o = obbs[j];
                if (fernOBB(x, z, o, W)) continue;
                var c = Math.cos(o.phi), s = Math.sin(o.phi), dx = x - o.cx, dz = z - o.cz;
                var lx = Math.max(-o.ex, Math.min(o.ex, dx * c - dz * s)), lz = Math.max(-o.ez, Math.min(o.ez, dx * s + dz * c));
                var px = o.cx + lx * c + lz * s, pz = o.cz - lx * s + lz * c, d = Math.hypot(x - px, z - pz);
                if (d < W - 1e-9 && (!b || d < b.d)) b = { d: d, x: px, z: pz };
            }
            return b;
        };
        lay.laternen = (lay.laternen || []).filter(function (l) {
            if (!l || l.wand) return true;
            var n = naechster(l.x, l.z);
            if (!n) return true;
            if (n.d > 1e-6) {
                var x = n.x + ((l.x - n.x) / n.d) * (W + 0.01), z = n.z + ((l.z - n.z) / n.d) * (W + 0.01);
                if (!naechster(x, z) && neben(x, z)) {
                    l.x = x;
                    l.z = z;
                    aus.gerueckt++;
                    return true;
                }
            }
            // der gefallene Mast ist eine Marke des Lichts: die Wandlaterne danach deckt sie (in der Stadt legte der Setzer keine)
            if (Array.isArray(lay.marken)) lay.marken.push({ x: l.x, z: l.z });
            aus.gestrichen++;
            return false;
        });
        return aus;
    }
    // DER BRUNNEN WEICHT DEM HAUS (S4-N4) — KONSUM BEIDSEITIG wie reihenSnap: buildDorf (Lab) und exportSettlement rufen ihn NACH
    // dem Snap, VOR den Wandlaternen. Der Brunnen „je 8 Häuser" (`dorfLayout`) steht 0,6 m hinter dem Wegrand vor dem Haus, nach
    // dem er gezogen wurde — geprüft gegen kein Haus, das später kam, und gegen keinen Gang: am Start-Dorf stand er vor der Tür
    // des Alpenchalets (die Welt warf das Haus, 17/18, oder ihn, 0/1). Seine Trittfläche (`AUSSTATTUNG.brunnen.tritt.r`) liegt in
    // keinem Grundriss und auf keinem Gang eines Hauses (Türbreite samt Saum vom Eingang bis an den Weg, `vorplatzFlaeche`), neben
    // jedem Weg, fern jeder Laterne (2 m), jedes Hof-Baums (3,5 m), jedes Stands und jedes Ackers — die Regeln, nach denen das
    // Layout sie um ihn stellte. Trifft er eins, rückt er zum nächsten freien Stand am Rand eines Wegs (wie gezogen: 0,6 m hinter
    // dem Rand, je 0,5 m jedes Wegs, beide Seiten); findet er keinen, fällt er aus dem Plan (gezählt, nie still).
    // DER RAND IST DER DES LAYOUTS (`lay.wegRand`, w28-stadt-grammatik): an der Fahrstraße der Stadt liegt er hinter ihrem Gehweg (der
    // Raum des Wagens, der einen Stehenden umfährt) — und kein Brunnen steht auf einem Torplatz (`lay.zonen`: der Raum der Wende am
    // Ende der Trasse; an stadt-voll stand einer 3 m neben dem Ende 733/570, keine Wende trug: Wenden 3 an 4 Enden).
    // dorfB: [{p, dims}] · pl: lay.pl · lay: das Layout (brunnen wird ERSETZT). Rückgabe { gerueckt, gestrichen }.
    function brunnenWeicht(dorfB, pl, lay) {
        var O = ORT_GESETZ,
            r = AUSSTATTUNG.brunnen.tritt.r,
            st = AUSSTATTUNG.marktstand.tritt,
            flaechen = [],
            neu = [],
            aus = { gerueckt: 0, gestrichen: 0 },
            wege = (lay.roads || []).filter(function (rd) {
                return rd.pts && rd.pts.length > 1;
            }),
            rand = lay.wegRand,
            tore = (lay.zonen || []).filter(function (zo) {
                return zo.name === "torplatz" && zo.form === "kasten";
            }),
            a,
            i,
            k;
        // der Fußpunkt auf der Mitte eines Wegs: Abstand d, Bogenlänge s, Seite (+1 links der Laufrichtung)
        var fuss = function (rd, x, z) {
            var f = { d: Infinity, s: 0, seite: 1 },
                s = 0;
            for (var j = 0; j + 1 < rd.pts.length; j++) {
                var A = rd.pts[j],
                    dx = rd.pts[j + 1].x - A.x,
                    dz = rd.pts[j + 1].z - A.z,
                    L = Math.hypot(dx, dz);
                if (!(L > 1e-9)) continue;
                var t = Math.max(0, Math.min(1, ((x - A.x) * dx + (z - A.z) * dz) / (L * L))),
                    d = Math.hypot(x - A.x - dx * t, z - A.z - dz * t);
                if (d < f.d) f = { d: d, s: s + t * L, seite: dx * (z - A.z) - dz * (x - A.x) >= 0 ? 1 : -1 };
                s += L;
            }
            return f;
        };
        // der Punkt der Bogenlänge s, um d quer zur Laufrichtung (links positiv); null jenseits der Enden
        var quer = function (rd, s, d) {
            if (s < 0) return null;
            for (var j = 0; j + 1 < rd.pts.length; j++) {
                var A = rd.pts[j],
                    dx = rd.pts[j + 1].x - A.x,
                    dz = rd.pts[j + 1].z - A.z,
                    L = Math.hypot(dx, dz);
                if (L > 1e-9 && s <= L) return { x: A.x + ((dx * s) / L) - (dz / L) * d, z: A.z + ((dz * s) / L) + (dx / L) * d };
                s -= L;
            }
            return null;
        };
        var kw = wege.map(function (rd) {
            return wegKasten(rd.pts);
        });
        var aufWeg = function (x, z, saum) {
            for (var j = 0; j < wege.length; j++) if (!fernKasten(x, z, kw[j], rand(wege[j]) + saum) && fuss(wege[j], x, z).d < rand(wege[j]) + saum) return true;
            return false;
        };
        // die Flächen der Häuser: der Grundriss und der Gang vom Eingang bis an den Weg (mindestens ORT_GESETZ.vorplatzM)
        for (i = 0; i < pl.length; i++) {
            var q = pl[i],
                B = dorfB[i];
            if (!q || !q.obb || Math.abs(q.obb.cx) > 5000 || Math.abs(q.obb.cz) > 5000) continue;
            flaechen.push(q.obb);
            var tu = B && B.dims && B.dims.tuer;
            if (!tu || !isFinite(tu.x) || !isFinite(tu.z) || !isFinite(tu.w)) continue;
            var sl = { x: q.x, z: q.z, phi: q.phi || 0, kultur: B.p && B.p.kultur, ov: B.p || null };
            sl.tuer = { x: tu.x, z: tu.z, w: tu.w, y: tu.y, W: B.dims.W, D: B.dims.D };
            var ez = eingangVon(sl).z,
                c = Math.cos(sl.phi),
                s2 = Math.sin(sl.phi),
                tief = O.vorplatzM;
            for (var t = 0, tl = O.vorplatzM + O.gasseM + losHof({ losVorn: losVorn(q) }, ez); t <= tl; t += 0.25)
                if (aufWeg(q.x + tu.x * c + (ez - t) * s2, q.z - tu.x * s2 + (ez - t) * c, 0)) {
                    tief = Math.max(O.vorplatzM, t);
                    break;
                }
            flaechen.push(vorplatzFlaeche(sl, tief));
        }
        // DER MUND DES WEGS: jedes Ende eines Wegs ist eine Kreuzung oder ihr Zulauf (die Wege des Plans enden vor ihrem Knoten) — kein
        // Tritt, über den ein halber Wagen (`VERKEHR_GESETZ.halbM`) nicht an das Ende käme. Bis bau-rezept-tuer stand an der Stadt dorf 7 30
        // ein Brunnen 2,6 m vor dem Anfang einer Gasse: die Naht des Wege-Netzes (`wegeNetz`) fand keinen freien Schritt, 21 Knoten hingen
        // abseits, der Bewohner des Patrizierhauses #22772 ging 3 Wege am Tag (gate:kreatur-takt bewohner, `ausser`).
        var enden = [];
        for (a = 0; a < wege.length; a++) enden.push(wege[a].pts[0], wege[a].pts[wege[a].pts.length - 1]);
        var frei = function (x, z) {
            if (aufWeg(x, z, 0.35)) return false; // wie gezogen: die Mitte 0,6 m hinter dem Rand (der Kranz ragt 0,32 m hinein)
            for (var e = 0; e < enden.length; e++) if (Math.hypot(x - enden[e].x, z - enden[e].z) < r + VERKEHR_GESETZ.halbM) return false;
            for (var j = 0; j < flaechen.length; j++) if (!fernOBB(x, z, flaechen[j], r) && distPunktOBB(x, z, flaechen[j]) < r) return false;
            for (j = 0; j < (lay.felder || []).length; j++) if (!fernOBB(x, z, lay.felder[j], r) && distPunktOBB(x, z, lay.felder[j]) < r) return false;
            for (j = 0; j < tore.length; j++) if (distPunktOBB(x, z, tore[j]) < r) return false; // der Torplatz ist der Raum der Wende
            var nah = function (L, m) {
                for (var n = 0; n < (L || []).length; n++) if (Math.hypot(x - L[n].x, z - L[n].z) < m) return true;
                return false;
            };
            return !nah(lay.laternen, 2) && !nah(lay.trees, 3.5) && !nah(lay.staende, r + Math.hypot(st.ex, st.ez)) && !nah(neu, 2 * r);
        };
        // die Stände am Rand jedes Wegs (je 0,5 m, beide Seiten), der nächste zuerst
        var raender = [];
        for (a = 0; a < wege.length; a++)
            for (var u = 0, p = true; p; u += 0.5)
                for (var sk = -1; sk <= 1; sk += 2) if ((p = quer(wege[a], u, sk * (rand(wege[a]) + 0.6)))) raender.push(p);
        // DER NÄCHSTE RAND ZUERST, NUR UM DEN BRUNNEN (grossstadt-ferne): die Ränder liegen in einem Gitter (`RG`, 4 m); die Suche
        // geht in Bändern um den Brunnen und prüft je Band, was näher liegt als sein Radius, nach (Abstand, Reihe) — dieselbe Folge wie
        // die stabile Sortierung aller Ränder, ohne sie. Bis dahin sortierte jeder Brunnen jeden Rand der Kachel (an „dorf 7 10000“
        // 148 Brunnen × 11 583 Ränder = 1,7 Mio. Einträge, 142 ms je Kachel); jetzt kostet die Suche die Ränder bis zum Stand.
        var RG = 4,
            gitter = new Map(),
            nG = 0,
            gx = function (v) {
                return Math.floor(v / RG);
            };
        for (a = 0; a < raender.length; a++) {
            if (!isFinite(raender[a].x) || !isFinite(raender[a].z)) continue; // ein Rand ohne Ort liegt in keiner Zelle
            nG++;
            var gk = gx(raender[a].x) + "," + gx(raender[a].z),
                gz = gitter.get(gk);
            if (gz) gz.push(a);
            else gitter.set(gk, [a]);
        }
        var naechster = function (b) {
            var vorbei = new Uint8Array(raender.length),
                n = 0;
            for (var m = 1; n < nG; m++) {
                var R = m * RG,
                    band = [];
                for (var cx = gx(b.x - R); cx <= gx(b.x + R); cx++)
                    for (var cz = gx(b.z - R); cz <= gx(b.z + R); cz++) {
                        var zelle = gitter.get(cx + "," + cz);
                        if (zelle)
                            for (var e = 0; e < zelle.length; e++) {
                                var j = zelle[e];
                                if (vorbei[j]) continue;
                                var d = Math.hypot(raender[j].x - b.x, raender[j].z - b.z);
                                if (d < R) band.push([d, j]);
                            }
                    }
                band.sort(function (e1, e2) {
                    return e1[0] - e2[0] || e1[1] - e2[1];
                });
                for (e = 0; e < band.length; e++) {
                    vorbei[band[e][1]] = 1;
                    n++;
                    var p1 = raender[band[e][1]];
                    if (frei(p1.x, p1.z)) return p1;
                }
            }
            return null;
        };
        for (k = 0; k < (lay.brunnen || []).length; k++) {
            var b = lay.brunnen[k],
                stand = frei(b.x, b.z) ? b : raender.length ? naechster(b) : null;
            if (stand && stand !== b) aus.gerueckt++;
            if (stand) neu.push({ x: stand.x, z: stand.z });
            else aus.gestrichen++;
        }
        lay.brunnen = neu;
        return aus;
    }
    // BRANDWAND-GESETZ: verdichtetes Bauen wie in der Stadtgeschichte — die Seite eines Hauses, vor der ein fremder Körper steht, wird
    // fensterlose Brandmauer (der Same erfährt es via hp.brandwand: keine Öffnung, kein Flügel in den Nachbarn). Gemessen an der EINEN
    // Hülle (los-huelle-2): die obb des Loses (`q.obb`, die Körper-Hülle `koerperHuelle`) von A gegen die von B, B auf die Achsen von
    // A projiziert (jede Gier), die Seite von A, die zu B zeigt (die dominante Achse), seitlich überdeckt (irgendwo in der Summe — bis bau-rezept-tuer nur 0,6 davon: an
    // der Ecke zweier Körper ragten die Öffnungen des größeren Haushalts 2–10 cm in den Nachbarn, B1 3 Paare an 2/120 und 2/400), die Fuge der
    // Körper unter der Norm (gap + 0,15) oder unter der Reichweite der Öffnungen dieser Seite (`reich`, derselbe Gang der Hülle): keine
    // Öffnung reicht in einen fremden Körper. Bis los-huelle-2 maß sie „anliegend“ an dims.W/D (den Wänden) um die Mitten der Hülle,
    // nur parallel (≤ 0,26 rad) und nur vor dem Los-Gesetz — an der Stadt 7/4750 (3 × 3) ragte an 26 Paaren (25 Häusern) die Öffnung
    // einer Seite ohne Brandwand > 1 cm in den Körper des Nachbarn, am Wohnturm 712412 die offenen Flügel 0,265 m ins Patrizierhaus
    // 400335. Linse: gate:settlement Teil A `brandwandProben` (scripts/lib/los-proben.cjs). dorfB: [{q, p, reich}] — p wird MUTIERT
    // (p.brandwand.{x0,x1,z0,z1}=1) · gap: plan.norm.gap. Rückgabe: Zahl der Treffer (Paar × Seite).
    function brandwand(dorfB, gap){
      let bwN=0;
      const halb=(o,ux,uz)=>{ const c=Math.cos(o.phi), s=Math.sin(o.phi); return o.ex*Math.abs(ux*c-uz*s)+o.ez*Math.abs(ux*s+uz*c); };   // die halbe Ausdehnung der obb o längs (ux, uz)
      for(let i=0;i<dorfB.length;i++){ const A=dorfB[i]; if(!imOrt(A.q)) continue;
        const a=A.q.obb, ci=Math.cos(a.phi), si=Math.sin(a.phi), norm=(gap||0.06)+0.15;      // Schwelle an die NORM gekoppelt — gedockte Marktgassen (0.6) werden ebenso Brandwände wie Metropol-Fugen (0.06)
        for(let j=0;j<dorfB.length;j++){ if(j===i) continue; const Bj=dorfB[j]; if(!imOrt(Bj.q)) continue;
          const b=Bj.q.obb, dx=b.cx-a.cx, dz=b.cz-a.cz, lx=dx*ci-dz*si, lz=dx*si+dz*ci;          // ins Haus-Lokal von A (R(-phi))
          const ex=a.ex+halb(b,ci,-si), ez=a.ez+halb(b,si,ci);                                  // die Summe der Körper längs der Achsen von A
          const s=Math.abs(lx)/ex>=Math.abs(lz)/ez?(lx>0?'x1':'x0'):(lz>0?'z1':'z0'), aufX=s[0]==='x';
          if(Math.abs(aufX?lz:lx)<(aufX?ez:ex) && Math.abs(aufX?lx:lz)-(aufX?ex:ez)<Math.max(norm,A.reich[s])){
            A.p.brandwand=A.p.brandwand||{}; A.p.brandwand[s]=1; bwN++; } } }
      return bwN;
    }

    // ── DER MARKT ZIEHT AN (w28-stadt-grammatik; Leser: der Wirt `_bewohnerListe` marktStand UND `_ortPose`, die Bindung
    //    koerper-core `tagesOrte`, gate:kreatur-takt bewohner): die Menge eines Platzes steht, wo sein PLAN sie anzieht — an
    //    den Ständen (`plan.staende`, je Stand seine Front aus `th`, sonst zur Mitte des Platzes: dieselbe Regel wie
    //    ORT_AUSSTATTUNG.stand.gier, die Front ist −z des Gesetzbuch-Stands). Je Stand zwei Flächen, plan-lokal: HINTER der
    //    Theke der Händler (`art` "haendler") und VOR ihr die Gäste ("gast": ab `vorM` vor dem Tritt, `tiefM` tief, je Seite
    //    `seitM` über den Tritt hinaus) — jede ein gedrehtes Rechteck {x, z, qx, qz (quer), fx, fz (zur Front), halb:[quer,
    //    tief], zu: die Mitte des Stands, stand}. Die Gasse des Markts längs seiner langen Achse bleibt im Kern frei
    //    (`gangFreiM` beidseits: dort steht, wer den Platz ansieht — die Pose des Orts), und keiner steht in einem Stand oder
    //    Brunnen (`imPlatzStueck`). `dichte` = die Mitte der Gast-Fläche, um die binnen `dichteM` die meiste Stand-Fläche
    //    liegt (bei Gleichstand die der Platz-Mitte nächste): dort stellt dasselbe Gesetz die meisten Leute hin. Ein Platz
    //    ohne Stand trägt keine Punkte (der Wirt würfelt über sein Rechteck wie bisher). Bis hier würfelte der Wirt jeden
    //    Stand gleichverteilt über das Rechteck, und die Bindung gab dem Markt der Stadt keinen Händler: stadt-voll trug 12
    //    Mittagsgäste und EINEN mit Beruf markt auf 34 × 22 m (main: 83), die Bild-Probe las „kein bewohner im Bild". REIN.
    var MARKT_GESETZ = { vorM: 0.6, tiefM: 3.2, seitM: 1.15, hinterM: 0.55, hinterTiefM: 0.5, gangFreiM: 0.9, dichteM: 9, saumM: 0.35 };
    // WER DEN STAND TRÄGT (der Markt hat Händler, `marktTraeger`): der Rang eines Bewohners als Händler — wer sein Werk am Platz hat
    // (Beruf „markt“), dann wer im Wohnhaus wohnt (bis hier die EINZIGEN zwei: an einem Platz, an dem nur Kaufhaus, Patrizierhaus und
    // Werkstatt standen, trug kein Stand einen Händler — das Bruch-Buch „kein Händler (keiner trägt ihn)“), dann der Kaufmann
    // (Kaufhaus, Kontor, Zunfthaus) und zuletzt jeder andere, der in einem Haus des Lebens wohnt. Nie das Kind, nie wer schon
    // einen Stand trägt, nie wer in einem Haus des Kults, der Herrschaft, der Wehr, der Lehre oder des Lagers wohnt (`nie`).
    MARKT_GESETZ.traeger = {
        beruf: { markt: 4 },
        rolle: { wohnhaus: 3, kaufhaus: 2, kontor: 2, zunfthaus: 2 },
        sonst: 1,
        nie: ["kind", "haendler", "kirche", "kapelle", "kloster", "pfarrhaus", "burg", "bergfried", "palas", "torhaus", "rathaus", "wache", "zeughaus", "schule", "scheune", "speicher", "muehle", "turm", "halle"],
    };
    // DIE GASSE DES MARKTS: die lange Achse des Platzes, wenn jeder Stand seines Plans sie frei lässt (der Tritt jedes Stands
    // liegt jenseits `gangFreiM` — der Markt der Stadt hält sie mit `marktGangM`; die zwei, drei Stände eines Dorfplatzes
    // stehen an ihr, er trägt keine) → { x, z (die Mitte), ux, uz (längs), freiM, halbM } oder null. Nur ein Markt mit Gasse
    // trägt die `dichte` (die Pose des Orts steht in ihr), und nur ihr Kern bleibt frei von Ständen der Menge.
    function marktGang(plan) {
        var pz = plan && plan.platz, st = (plan && plan.staende) || [];
        if (!pz || !isFinite(pz.cx) || !isFinite(pz.cz) || !st.length) return null;
        var c = Math.cos(pz.phi || 0), s = Math.sin(pz.phi || 0), u = pz.ex >= pz.ez ? [c, -s] : [s, c];
        var T = AUSSTATTUNG.marktstand.tritt, r = Math.hypot(T.ex, T.ez);
        for (var i = 0; i < st.length; i++)
            if (Math.abs((st[i].x - pz.cx) * -u[1] + (st[i].z - pz.cz) * u[0]) < MARKT_GESETZ.gangFreiM + r) return null;
        return { x: pz.cx, z: pz.cz, ux: u[0], uz: u[1], freiM: MARKT_GESETZ.gangFreiM, halbM: Math.max(pz.ex, pz.ez) };
    }
    function platzAnziehung(plan) {
        var pz = plan && plan.platz, aus = { punkte: [], dichte: null, gang: null };
        if (!pz || !isFinite(pz.cx) || !isFinite(pz.cz)) return aus;
        aus.gang = marktGang(plan);
        var T = AUSSTATTUNG.marktstand.tritt, M = MARKT_GESETZ, st = plan.staende || [];
        for (var i = 0; i < st.length; i++) {
            var q = st[i];
            if (!q || !isFinite(q.x) || !isFinite(q.z)) continue;
            var th = isFinite(q.th) ? q.th : Math.atan2(-(pz.cx - q.x), -(pz.cz - q.z));
            var fx = -Math.sin(th), fz = -Math.cos(th), zu = { x: q.x, z: q.z };
            var vor = T.ez + M.vorM + M.tiefM / 2, hint = T.ez + M.hinterM + M.hinterTiefM / 2;
            aus.punkte.push({ art: "haendler", stand: i, x: q.x - fx * hint, z: q.z - fz * hint, qx: -fz, qz: fx, fx: fx, fz: fz, halb: [T.ex * 0.7, M.hinterTiefM / 2], zu: zu });
            aus.punkte.push({ art: "gast", stand: i, x: q.x + fx * vor, z: q.z + fz * vor, qx: -fz, qz: fx, fx: fx, fz: fz, halb: [T.ex + M.seitM, M.tiefM / 2], zu: zu });
        }
        var best = -1, bestF = -1, bestD = Infinity;
        for (var a = 0; a < aus.punkte.length; a++) {
            var A = aus.punkte[a];
            if (A.art !== "gast") continue;
            var F = 0;
            for (var b = 0; b < aus.punkte.length; b++) {
                var B = aus.punkte[b];
                if (Math.hypot(B.x - A.x, B.z - A.z) <= M.dichteM) F += 4 * B.halb[0] * B.halb[1];
            }
            var d = Math.hypot(A.x - pz.cx, A.z - pz.cz);
            if (F > bestF + 1e-9 || (Math.abs(F - bestF) <= 1e-9 && d < bestD - 1e-9)) { best = a; bestF = F; bestD = d; }
        }
        if (best >= 0 && aus.gang) aus.dichte = { x: aus.punkte[best].x, z: aus.punkte[best].z };
        return aus;
    }
    // DER MARKT HAT HÄNDLER: je Händler-Punkt des Plans (`platzAnziehung` „haendler“, in ihrer Reihe) der Bewohner, der ihn trägt —
    // `kandidaten` [{ rolle, beruf, x, z }] (x, z: seine Tür plan-lokal; wen das Gesetz des Tags nicht hergibt, reicht der Wirt
    // nicht herein). Je Punkt der höchste Rang (`MARKT_GESETZ.traeger`), bei Gleichstand die nächste Tür; jeder trägt höchstens
    // einen Stand. → [{ stand, wer }] (wer: der Index in `kandidaten`, -1: keiner trägt ihn). REIN.
    function marktTraeger(plan, kandidaten) {
        var T = MARKT_GESETZ.traeger, K = kandidaten || [], vergeben = {}, aus = [];
        var rang = function (b) {
            if (!b) return 0;
            if (T.beruf[b.beruf]) return T.beruf[b.beruf];
            if (T.nie.indexOf(b.rolle) >= 0) return 0;
            return T.rolle[b.rolle] || T.sonst;
        };
        var P = platzAnziehung(plan).punkte;
        for (var i = 0; i < P.length; i++) {
            if (P[i].art !== "haendler") continue;
            var wer = -1, dMin = Infinity, guete = 0;
            for (var j = 0; j < K.length; j++) {
                if (vergeben[j]) continue;
                var g = rang(K[j]), d = Math.hypot(K[j].x - P[i].x, K[j].z - P[i].z);
                if (g && (g > guete || (g === guete && d < dMin))) { wer = j; dMin = d; guete = g; }
            }
            if (wer >= 0) vergeben[wer] = 1;
            aus.push({ stand: P[i].stand, wer: wer });
        }
        return aus;
    }
    // Steht der Punkt (plan-lokal) IN einem Stück des Platzes — im Tritt eines Stands (sein gedrehter Kasten), im Kreis eines
    // Brunnens, je um `saum` gewachsen — oder im freien Kern der Markt-Gasse (nur mit Ständen: `gang`)? → der Name des Stücks
    // ("stand" · "brunnen" · "gang") oder null. EINE Frage für den Wurf des Wirts und die Zählung der Linse.
    function imPlatzStueck(plan, x, z, saum, gang) {
        var pz = plan && plan.platz, T = AUSSTATTUNG.marktstand.tritt, R = AUSSTATTUNG.brunnen.tritt.r, sm = saum > 0 ? saum : 0;
        var st = (plan && plan.staende) || [], br = (plan && plan.brunnen) || [];
        for (var i = 0; i < st.length; i++) {
            var q = st[i], th = isFinite(q.th) ? q.th : pz && isFinite(pz.cx) ? Math.atan2(-(pz.cx - q.x), -(pz.cz - q.z)) : 0;
            var co = Math.cos(th), si = Math.sin(th), dx = x - q.x, dz = z - q.z;
            if (Math.abs(dx * co - dz * si) < T.ex + sm && Math.abs(dx * si + dz * co) < T.ez + sm) return "stand";
        }
        for (var j = 0; j < br.length; j++) if (Math.hypot(x - br[j].x, z - br[j].z) < R + sm) return "brunnen";
        var G = gang ? marktGang(plan) : null;
        if (G) {
            var quer = Math.abs((x - G.x) * -G.uz + (z - G.z) * G.ux), laengs = Math.abs((x - G.x) * G.ux + (z - G.z) * G.uz);
            if (quer < G.freiM && laengs < G.halbM) return "gang";
        }
        return null;
    }

    Object.assign(N, {
        platzSaum, platzSaumZone, platzLicht, ZWICKEL, zwickelQuere, zwickelPlanum, GRUENDUNG_RASTER, GRUENDUNG_OPS,
        wandLaternen, laterneWandM, mastWeicht, brunnenWeicht, brandwand, MARKT_GESETZ, marktGang, platzAnziehung, marktTraeger,
        imPlatzStueck,
    });
})(typeof self !== "undefined" ? self : globalThis);
