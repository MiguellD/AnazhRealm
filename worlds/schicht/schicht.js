// worlds/schicht — DIE PRÜFBÜHNE DES BUCHS DER SCHICHTEN (schicht-core.js, Karte 2 planet.zeit.archiv + leben.evolution.fossil).
// Die Bühne fragt den Planeten (planet-core) an Land-Orten je 10 Ma ab −540 Ma — die Antwort wie der Planet-Arbeiter sie gibt
// (voxel-worker.js planetOrtAuftrag: planetOrt + planetPunkt, Fuß 16 km) —, liest daraus die Schichtfolge (schicht-core
// schichtfolgeAus) und urteilt mit ihren Lehren; im Browser zeichnet sie die Säule der Heimat und die Wand der Bänke.
// Dieselbe Funktion `schichtBuehne` läuft in node (scripts/diag-schicht-buehne.cjs, der Richter mit Selbsttest) und im Bild.
(function (root) {
    const RAD = Math.PI / 180;
    // die Fibonacci-Kugel der Orte (dieselbe Folge wie die Station planet.zeit.archiv)
    const lagePunkt = (k) => [
        Math.round(((Math.asin(((k * 0.6180339887) % 1) * 2 - 1) * 180) / Math.PI) * 100) / 100,
        Math.round((((k * 137.508) % 360) - 180) * 100) / 100,
    ];
    function schichtBuehne(P, G, B, opt) {
        const o = Object.assign({ samen: "anazh-realm-seed", orte: 12, saeulen: 20, grabM: 3, schrittM: 0.05 }, opt || {});
        const plan = P.planetPlan(o.samen, P.PLANET_ERDE);
        const og = G.ortGesetz();
        const zeiten = B.schichtZeiten(0);
        const scheiben = new Map(zeiten.map((z) => [z, P.planetScheibe(plan, z)]));
        const meer = G.GRUND.basis - G.GRUND.meerUnterBasis;
        const antwort = (b, l, z) => {
            const S = scheiben.get(z);
            const ort = P.planetOrt(S, b * RAD, l * RAD, og, undefined, plan);
            const p = {};
            P.planetPunkt(S, b * RAD, l * RAD, 16, p);
            return {
                samen: o.samen,
                version: P.VERSION,
                breite: b,
                laenge: l,
                zeitMa: z,
                delta: ort.delta,
                land: p.hoeheM > 0,
                hoeheM: p.hoeheM,
                kuesteKm: p.kont,
                orogenAktiv: p.orogenAktiv,
                stauchung: ort.stauchung,
                krusteAlterMa: ort.krusteAlterMa,
            };
        };
        const saeule = (b, l) => B.schichtfolgeAus(zeiten.map((z) => antwort(b, l, z)), meer);
        const an = P.planetAnker(plan, 0, og);
        const heimat = { breite: an.breite / RAD, laenge: an.laenge / RAD };
        heimat.S = saeule(heimat.breite, heimat.laenge);
        // die flach lagernde Heimat und eine gefaltete Lage (das Feld der Geologie `faltung`): beide Wände liest dasselbe Gesetz
        // — beide tragen die Schichtfolge der Heimat im Erbgut (Basis `schicht.grundS` und Folge `schicht.folge`, wie die Welt: stamm `_schichtGrundSetzen`),
        // darunter ist der Fels das Grundgebirge, EIN Körper (gelaende-core `felsGeologie`)
        const basis = (T) => ({ grundS: B.schichtGrundS(T), folge: B.schichtFolgeS(T) });
        const lageFlach = { erbgut: { terme: [], wildnis: 1, schicht: basis(heimat.S) } };
        const lageFalte = { erbgut: { terme: [{ faltung: 0.8 }], wildnis: 1, schicht: basis(heimat.S) } };
        // DIE GRABUNGEN: je Land-Ort `saeulen` Säulen à `grabM` m; gezählt nur im Abgelagerten (das Grundgebirge trägt keine Episode)
        let grundBaenke = 0, grundGrabungen = 0, lagen = 0, episoden = 0, proben = 0, imBand = 0, luecken = 0, lueckenMitPhase = 0, steigt = 0, saeulenN = 0;
        const dauer = [], ausserhalb = {};
        const orte = [];
        const q = {}, f = {};
        // DIE FUNDE (karte2.leben.evolution.fossil#1–#2): je Ort Säulen bis ins Grundgebirge, je 0,5 m die Zelle der Grabung —
        // jeder Fund gegen den Baum der Formen des Samens, je Säule die Faunenfolge (die tiefere Lage trägt die ältere Form)
        const baum = B.formenBaum(o.samen);
        let funde = 0, imBaum = 0, ausgestorben = 0, auf = 0, paare = 0, folge = 0, paareAlle = 0, folgeAlle = 0;
        const kladen = new Set();
        // DIE ERHALTUNG JE BAUPLAN (fossil#5): je Fund die lebende Gemeinschaft an seiner Stelle (die Arten zum Alter in der Fazies,
        // je Art gleich) — erwartet je Bauplan ihr Anteil, gefunden der Fund; Erhaltungs-Anteil = gefunden ÷ erwartet
        const bpFund = { hart: 0, weich: 0, pflanze: 0 }, bpErw = { hart: 0, weich: 0, pflanze: 0 };
        const faehrten = [];
        for (let k = 0; orte.length < o.orte && k < 400; k++) {
            const p = lagePunkt(k);
            if (!antwort(p[0], p[1], 0).land) continue;
            const S = saeule(p[0], p[1]);
            // die Lage des Orts trägt SEINE Basis (jede Säule hat ihr Grundgebirge)
            const lageOrt = { erbgut: { terme: [], wildnis: 1, schicht: basis(S) } };
            orte.push({ breite: p[0], laenge: p[1], lagen: S.lagen.length });
            for (const l of S.lagen)
                if (l.lueckeUnten) {
                    luecken++;
                    if (l.lueckeUnten.phasen.length > 0) lueckenMitPhase++;
                }
            for (let c = 0; c < 3 * o.saeulen; c++) {
                const xf = ((c * 389) % 3000) - 1500, zf = ((c * 211) % 3000) - 1500;
                const F = [];
                for (let d = 0; d < S.grund.obenM + 1; d += 0.5) {
                    B.schichtfolgeBei(S, lageOrt, xf, S.datumY - d, zf, q);
                    const fu = B.fossilBei(baum, q, xf, S.datumY - d, zf);
                    if (!fu) continue;
                    F.push(fu);
                    funde++;
                    kladen.add(fu.art.klade);
                    const leben = baum.artenBei(fu.alterMa, fu.fazies);
                    for (const x of leben) bpErw[x.bauplan] += 1 / leben.length;
                    bpFund[fu.art.bauplan]++;
                    if (fu.faehrte) faehrten.push(Object.assign({ klade: fu.art.klade }, B.faehrteLesen(fu.faehrte, null)));
                    const a = baum.art(fu.art.id);
                    if (a && a.vonMa <= fu.alterMa + 1e-9 && fu.alterMa <= a.bisMa + 1e-9) imBaum++;
                    if (a && !a.lebt) ausgestorben++;
                }
                if (F.length >= 2 && new Set(F.map((x) => x.alterMa)).size >= 2) {
                    auf++;
                    for (let i = 0; i < F.length; i++)
                        for (let j = i + 1; j < F.length; j++) {
                            if (F[j].alterMa === F[i].alterMa) continue;
                            // die Folge bricht, wo die tiefere Form erst erscheint, nachdem die obere ausstarb (umgekehrte Reichweite,
                            // Shaw 1964); die strengere Folge des Erstauftretens je Klade steht als Auskunft daneben
                            paare++;
                            if (!(F[j].art.vonMa > F[i].art.bisMa)) folge++;
                            if (F[j].art.klade !== F[i].art.klade) continue;
                            paareAlle++;
                            if (F[j].art.vonMa <= F[i].art.vonMa) folgeAlle++;
                        }
                }
            }
            for (let c = 0; c < o.saeulen; c++) {
                const x = ((c * 977) % 4000) - 2000, z = ((c * 613) % 4000) - 2000;
                const y0 = S.datumY - 1 - c * 3;
                const e = new Set(), bk = new Set(), gb = new Set();
                let alt = Infinity, mono = true;
                for (let d = 0; d <= o.grabM + 1e-9; d += o.schrittM) {
                    B.schichtfolgeBei(S, lageOrt, x, y0 - d, z, q);
                    G.felsLage(x, y0 - d, z, 0, f, G.felsGeologie(lageOrt));
                    if (q.lage < 0) {
                        // das Grundgebirge ist EIN Körper (`FELS_GRUND_PAKET`), keine Bank — jede andere Bank hier ist eine ohne Episode
                        if (f.paket !== G.FELS_GRUND_PAKET) gb.add(f.paket + "/" + f.bank);
                        continue;
                    }
                    e.add(q.episode);
                    bk.add(f.paket + "/" + f.bank);
                    if (q.alterMa > alt + 1e-9) mono = false;
                    alt = q.alterMa;
                    proben++;
                    dauer.push(q.bankMa);
                    if (q.bankMa >= B.BANK_SEQUENZ.vonMa && q.bankMa <= B.BANK_SEQUENZ.bisMa) imBand++;
                    else ausserhalb[q.fazies] = (ausserhalb[q.fazies] || 0) + 1;
                }
                if (gb.size) {
                    grundGrabungen++;
                    grundBaenke += gb.size;
                }
                if (!e.size) continue;
                saeulenN++;
                if (mono) steigt++;
                lagen += bk.size;
                episoden += e.size;
            }
        }
        dauer.sort((a, b) => a - b);
        const r3 = (v) => Math.round(v * 1000) / 1000;
        const jeEp = episoden ? lagen / episoden : NaN;
        const erh = (b) => (bpErw[b] > 0 ? bpFund[b] / bpErw[b] : NaN);
        const hartZuWeich = erh("hart") / erh("weich");
        const abw = faehrten.map((f) => Math.max(f.schrittAbw, f.phaseAbw)).sort((a, b) => a - b);
        const abw95 = abw.length ? abw[Math.floor(0.95 * (abw.length - 1))] : NaN;
        const lehren = [
            {
                name: "Funde sind Arten des Baums der Formen des Samens (karte2.leben.evolution.fossil#1)",
                soll: "≥ 100 Funde, Anteil im Baum = 100 %",
                ist: imBaum + " von " + funde + " (" + kladen.size + " Kladen; ausgestorben " + ausgestorben + ", die übrigen leben heute)",
                gruen: funde >= 100 && imBaum === funde,
            },
            {
                name: "Die tiefere Lage trägt nie die jüngere Form — Faunenfolge ohne umgekehrte Reichweite (karte2.leben.evolution.fossil#2)",
                soll: "Superposition ≥ 99 % in ≥ 100 Aufschlüssen",
                ist: r3((100 * folge) / Math.max(1, paare)) + " % von " + paare + " Paaren in " + auf + " Aufschlüssen (Erstauftreten je Klade geordnet " + r3((100 * folgeAlle) / Math.max(1, paareAlle)) + " %)",
                gruen: auf >= 100 && folge / paare >= 0.99,
            },
            {
                name: "Hartteile bleiben, Weichkörper selten — Erhaltung je Bauplan (karte2.leben.evolution.fossil#5; Allison & Briggs 1991)",
                soll: "Erhaltungs-Anteil hart : weich ≥ 10 (die Station: > 1)",
                ist:
                    r3(hartZuWeich) +
                    " (hart " + bpFund.hart + " Funde auf " + r3(bpErw.hart) + " erwartet, weich " + bpFund.weich + " auf " + r3(bpErw.weich) +
                    ", Pflanze " + bpFund.pflanze + " auf " + r3(bpErw.pflanze) + ")",
                gruen: bpErw.weich > 0 && hartZuWeich >= 10,
            },
            {
                name: "Die Fährte geht wie das lebende Tier — Schritt und Fußfall gegen den Gang derselben Hüfte (karte2.leben.evolution.fossil#3; Alexander 1976)",
                soll: "95 % der Fährten ≤ 10 %",
                ist: faehrten.length
                    ? r3(abw95) + " % (" + faehrten.length + " Fährten: " + faehrten.filter((f) => f.klade === "saeuger").length + " Säuger, " + faehrten.filter((f) => f.klade === "dinosaurier").length + " Dinosaurier; Schritt im Mittel " + r3(faehrten.reduce((a, f) => a + f.schrittAbw, 0) / faehrten.length) + " %, Fußfall " + r3(faehrten.reduce((a, f) => a + f.phaseAbw, 0) / faehrten.length) + " %)"
                    : "keine Fährte",
                gruen: faehrten.length >= 20 && abw95 <= 10,
            },
            {
                name: "Lagen = Ablagerungs-Episoden im Abgelagerten (archiv#3; die Heimat-Stufe der Station liegt im Grundgebirge, letzte Lehre)",
                soll: "Bänke je Episode in 3 m = 1 ± 10 %",
                ist: r3(jeEp) + " (" + lagen + " Bänke, " + episoden + " Episoden in " + saeulenN + " Grabungen)",
                gruen: Math.abs(jeEp - 1) <= 0.1,
            },
            {
                name: "Die Bank dauert eine Sequenz 3.–5. Ordnung (Vail et al. 1991: 0,01–3 Ma)",
                soll: "≥ 90 % der Proben im Band",
                ist:
                    r3((100 * imBand) / Math.max(1, proben)) +
                    " % von " +
                    proben +
                    " (Median " +
                    r3(dauer[dauer.length >> 1]) +
                    " Ma; außerhalb " +
                    (Object.entries(ausserhalb)
                        .map((x) => x.join(" "))
                        .join(", ") || "keine") +
                    ")",
                gruen: proben > 0 && imBand / proben >= 0.9,
            },
            {
                name: "Jede Lücke trägt die Phasen ihres Abtrags (karte2.planet.zeit.archiv#4)",
                soll: "Lücken mit Phase = alle Lücken",
                ist: lueckenMitPhase + " von " + luecken,
                gruen: luecken > 0 && lueckenMitPhase === luecken,
            },
            {
                name: "Das Alter wächst mit der Tiefe (das Gesetz der Lagerung, Steno 1669)",
                soll: "jede Grabung monoton",
                ist: steigt + " von " + saeulenN,
                gruen: saeulenN > 0 && steigt === saeulenN,
            },
            {
                name: "Der Fels zeichnet Bänke nur im Abgelagerten — das Grundgebirge ist massig (Täter: gelaende-core.js felsLageO)",
                soll: "0 Bänke unter der Schichtfolge",
                ist: grundBaenke + " Bänke ohne Episode in " + grundGrabungen + " Grabungen",
                gruen: grundBaenke === 0,
            },
        ];
        return { heimat, orte, lehren, hartZuWeich, faehrten, lageFlach, lageFalte, gruen: lehren.every((l) => l.gruen) };
    }

    // DAS BILD: links die Säule der Heimat bis ins Grundgebirge (Lagen, Alter, Lücken mit Phasen), rechts zwei Wände (flach und
    // gefaltet, 200 m breit, 40 m tief) — jede Bank in der Farbe ihrer Fazies, ihre Episode als Streifen, die Lücke als rote Naht.
    const FARBE = {
        karbonat: [214, 206, 178],
        klastisch: [176, 140, 98],
        tiefsee: [96, 104, 120],
        evaporit: [232, 226, 236],
        kohle: [52, 46, 42],
        aeolisch: [222, 170, 104],
        grund: [118, 92, 104],
    };
    function zeichne(cv, P, G, B, R) {
        const g = cv.getContext("2d");
        const W = cv.width, H = cv.height;
        g.fillStyle = "#101216";
        g.fillRect(0, 0, W, H);
        g.font = "13px system-ui, sans-serif";
        const S = R.heimat.S;
        const tief = S.grund.obenM * 1.15 + 5;
        const unten = 44 * R.lehren.length + 30;
        const sx = 40, sw = 150, sy = 40, sh = H - unten - 60;
        const py = (m) => sy + (m / tief) * sh;
        for (const l of S.lagen) {
            const c = FARBE[l.fazies];
            g.fillStyle = "rgb(" + c.join(",") + ")";
            g.fillRect(sx, py(l.obenM), sw, Math.max(1, py(l.untenM) - py(l.obenM)));
            g.fillStyle = "#e8e8e8";
            g.fillText(l.gestein + " " + Math.round(-l.vonMa) + "–" + Math.round(-l.bisMa) + " Ma", sx + sw + 8, py(l.obenM) + 14);
            if (l.lueckeUnten) {
                g.strokeStyle = "#ff4d4d";
                g.lineWidth = 3;
                g.beginPath();
                g.moveTo(sx - 6, py(l.untenM));
                g.lineTo(sx + sw + 6, py(l.untenM));
                g.stroke();
                g.fillStyle = "#ff8080";
                const lu = l.lueckeUnten;
                g.fillText("Lücke " + Math.round(-lu.vonMa) + "–" + Math.round(-lu.bisMa) + " Ma, " + lu.phasen.length + " Phasen Abtrag", sx + sw + 8, py(l.untenM) - 5);
            }
        }
        g.fillStyle = "rgb(" + FARBE.grund.join(",") + ")";
        g.fillRect(sx, py(S.grund.obenM), sw, sy + sh - py(S.grund.obenM));
        g.fillStyle = "#e8e8e8";
        g.fillText("Grundgebirge " + Math.round(-S.grund.alterMa) + " Ma", sx + sw + 8, py(S.grund.obenM) + 14);
        g.fillText("Säule der Heimat " + R.heimat.breite.toFixed(2) + "° / " + R.heimat.laenge.toFixed(2) + "° — " + tief.toFixed(0) + " Spiel-m", sx, 24);
        // die Wände: je Pixel die Episode an der Bank-Fläche
        const wand = (x0, y0, ww, wh, L, titel) => {
            const img = g.createImageData(ww, wh), q = {};
            const mx = 200 / ww, my = 40 / wh;
            for (let j = 0; j < wh; j++)
                for (let i = 0; i < ww; i++) {
                    B.schichtfolgeBei(S, L, -100 + i * mx, S.datumY - 2 - j * my, 0, q);
                    const c = FARBE[q.fazies];
                    const hell = q.lage < 0 ? 1 : 0.78 + 0.22 * (((q.bank % 2) + 2) % 2) + 0.06 * (((q.paket % 2) + 2) % 2) - 0.06;
                    const k = 4 * (i + ww * j);
                    img.data[k] = Math.min(255, c[0] * hell);
                    img.data[k + 1] = Math.min(255, c[1] * hell);
                    img.data[k + 2] = Math.min(255, c[2] * hell);
                    img.data[k + 3] = 255;
                }
            g.putImageData(img, x0, y0);
            g.fillStyle = "#e8e8e8";
            g.fillText(titel, x0, y0 - 8);
        };
        const wx = 560, ww = W - wx - 30, wh = Math.floor((H - unten - 140) / 2);
        wand(wx, 60, ww, wh, R.lageFlach, "Wand 200 m × 40 m, flach lagernd — jede Bank eine Episode (Streifen)");
        wand(wx, 100 + wh, ww, wh, R.lageFalte, "dieselbe Säule, gefaltet (faltung 0,8) — die Falte hebt alte Episoden");
        // DIE FÄHRTE im Plan (fossil#3): je ein Säuger und ein Dinosaurier des Baums der Heimat, die Siegel aus `faehrteVon` (der Gang
        // der lebenden Tiere), der Schritt an den Siegeln gelesen (`faehrteLesen`) — vorn hell, hinten dunkel, links oben, rechts unten
        const baum = B.formenBaum("anazh-realm-seed");
        let sd = 7;
        const zz = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
        const tiere = [baum.artenBei(-35, "aeolisch").find((a) => a.klade === "saeuger"), baum.artenBei(-100, "aeolisch").find((a) => a.klade === "dinosaurier")];
        const fx = 220, fw = W - fx - (W - wx) - 30;
        let fy = py(S.grund.obenM) + 60;
        for (const a of tiere) {
            if (!a) continue;
            const f = B.faehrteVon(a, null, zz), L = B.faehrteLesen(f, null);
            const m = fw / (B.FOSSIL.faehrte.tritte + 0.5) / L.schritt;
            g.fillStyle = "#e8e8e8";
            g.fillText("Fährte " + a.name + " (" + (a.klade === "saeuger" ? "Säugetier" : "Dinosaurier") + ")", fx, fy);
            g.fillText("Hüfte " + f.huefteM.toFixed(2) + " m · Schritt " + L.schritt.toFixed(2) + " m · " + f.tritte.length + " Siegel", fx, fy + 17);
            const mitte = fy + 38 + f.huefteM * B.FOSSIL.faehrte.breite * m * 0.5;
            for (const [k, l, q] of f.tritte) {
                g.fillStyle = f.fuesse === 4 && k >= 2 ? "#9c6a3a" : "#e8a33d";
                g.beginPath();
                g.ellipse(fx + l * m, mitte + q * m, Math.max(2, 0.12 * f.huefteM * m), Math.max(1.5, 0.08 * f.huefteM * m), 0, 0, 2 * Math.PI);
                g.fill();
            }
            fy = mitte + f.huefteM * B.FOSSIL.faehrte.breite * m * 0.5 + 40;
        }
        let y = H - unten + 24;
        g.font = "14px system-ui, sans-serif";
        for (const l of R.lehren) {
            g.fillStyle = l.gruen ? "#5fd38d" : "#ff6b6b";
            g.fillText((l.gruen ? "GRÜN  " : "ROT  ") + l.name, 40, y);
            g.fillStyle = "#c8c8c8";
            g.fillText("Soll " + l.soll + " · Ist " + l.ist, 70, y + 18);
            y += 44;
        }
    }

    root.__schichtBuehne = { schichtBuehne, zeichne, lagePunkt };
    if (typeof document !== "undefined" && document.getElementById("buehne")) {
        const cv = document.getElementById("buehne");
        const P = root.__planetCore, G = root.__gelaendeCore, B = root.__schichtCore;
        const R = schichtBuehne(P, G, B);
        zeichne(cv, P, G, B, R);
        document.body.dataset.urteil = R.gruen ? "gruen" : "rot";
    }
})(typeof self !== "undefined" ? self : globalThis);
