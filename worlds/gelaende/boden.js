// worlds/gelaende/boden.js — DIE BÜHNE DES BODENS (wuchs7, 7.12.; Sprosse same.massstab.nahe#1: „Spektrum gegen Foto der Bodenklasse:
// Energie über 1/20 der Bildbreite ≥ 50 % der Referenz in ≥ 80 %“). Der Werktisch für jeden Schnitt am Boden-Stoff der Welt, in einer
// Seite statt 7,8 GB: die Bühne der Hülle zeichnet mit dem Renderer der Welt (jede Bühne), auf ihr liegt EIN Feld mit dem Stoff des
// Chunk-Bodens (`_getVoxelChunkMaterial` — derselbe Graph, dieselben Uniforms, derselbe Tausch), und die Wege-Karte der Welt
// (`_wegeKarteEnsure` · `_wegeKarteMale`) malt auf ihm die Klassen als Streifen quer zu z: Pflaster · Weg · Acker · Rasen. Die Ecken
// tragen, was der Chunk-Bau trägt (`BODEN_SATZ_ATTR`: Farbe mit Stufen-Code, Normale mit Mulde, Ziel-Normale mit Himmels-Sicht,
// Ziel-Farbe mit Schutt) — eben, offen, die Farbe der Erde der Palette (`BODEN_FARBE.dirt`). Die Halme der Nah-Wiese und die Streu
// stehen NICHT hier: der Rasen zeigt den Grund, den der Stoff ihm gibt.
// Die Sichten der Werkbank (`studio gelaende reihe --sichten`): je Streifen Augenhöhe 1,6 m, Blick 45° zum Boden —
//   pflaster=-12,1.6,6>-12,0,7.6 · weg=-4,1.6,6>-4,0,7.6 · acker=4,1.6,6>4,0,7.6 · rasen=12,1.6,6>12,0,7.6 · land=0,260,20>0,0,300
//   see=-45,2.1,19>-45,0.1,-16 (flach über dem See, aus seiner Hülle: `__boden.sicht("see")`, das Bild von `--mass @spiegel`)
// das Feld des Korns (`--feld`) misst je Zelle E20 (der Anteil der Leistung über 20 Zyklen je Feldbreite) gegen das Foto der Klasse.
"use strict";
(function () {
    const FELD = Object.freeze({ halb: 16, teilung: 128, streifen: [["pflaster", -12], ["weg", -4], ["acker", 4], ["rasen", 12]] }); // prettier-ignore
    const app = document.getElementById("app");
    const standEl = document.getElementById("stand");
    const stand = { klassen: [], fehler: null };
    // das Werk der Bühne: das erste Stück Ausstattung des Buchs der Welt — ein Maßstab am Rand des Felds (die Sichten schauen von ihm fort)
    const rezeptDer = (wirt, art) => {
        const R = wirt._foundry.recipes;
        return Object.keys(R).find((k) => R[k] && R[k].kind === art) || null;
    };
    // die Klassen in die Wege-Karte der Welt: je Streifen ein Kasten (8 m quer, das Feld lang) mit dem Belag seines Kanals
    const malen = (wirt) => {
        const A = wirt.constructor;
        const WK = A.WEGE_KARTE;
        const wk = wirt._wegeKarteEnsure();
        if (!wk) throw new Error("DER BODEN: die Wege-Karte der Welt entsteht nicht (THREE fehlt)");
        const belag = { pflaster: WK.belag.pflaster, weg: WK.belag.weg, acker: { kanal: 1, wert: 1 }, rasen: WK.belag.gras };
        for (const stufe of wk.stufen) {
            for (const [name, x] of FELD.streifen) {
                const b = belag[name];
                wirt._wegeKarteMale(stufe, { typ: "kasten", ax: x, az: 0, bx: x, bz: 0, ex: 4, ez: FELD.halb, phi: 0, halb: 0, rand: 0.3, kanal: b.kanal, wert: b.wert }); // prettier-ignore
            }
            wirt._wegeSchichtHoch(stufe.tex, stufe.schicht);
        }
        stand.klassen = FELD.streifen.map(([n]) => n);
    };
    // das Feld: eben, offen, die Ecken im Satz des Chunk-Bodens
    // `mitte`/`halb`/`teilung`: derselbe Satz als Fleck um einen Ort (die Lava als Werk der Reihe, `lavaFleck`)
    const feld = (wirt, mitte = [0, 0], halb = FELD.halb, teilung = FELD.teilung) => {
        const T = window.THREE;
        const A = wirt.constructor;
        const geo = new T.PlaneGeometry(2 * halb, 2 * halb, teilung, teilung);
        geo.rotateX(-Math.PI / 2);
        geo.translate(mitte[0], 0, mitte[1]);
        const n = geo.attributes.position.count;
        const erde = A.BODEN_FARBE.dirt;
        const vier = (f) => {
            const a = new Float32Array(n * 4);
            for (let i = 0; i < n; i++) a.set(f, 4 * i);
            return new T.BufferAttribute(a, 4);
        };
        geo.setAttribute("color", vier([erde[0], erde[1], erde[2], 0])); // Stufe 0, kein Geomorph
        geo.setAttribute("normal", vier([0, 1, 0, 0])); // die Mulde 0: die Decke liegt auf der Fläche des Gesetzes
        geo.setAttribute("aNormalZiel", vier([0, 1, 0, 1])); // die Himmels-Sicht offen
        geo.setAttribute("aFarbeZiel", vier([erde[0], erde[1], erde[2], 0])); // kein Schutt
        // die Zunge der Schneegrenze je Ecke (gelaende-core `schneeZunge`, schnee2): der Stoff legt den Schnee mit dem Band der Welt
        const L = wirt._gelaende();
        const zunge = new Float32Array(n);
        for (let i = 0; i < n; i++)
            zunge[i] = globalThis.__gelaendeCore.schneeZunge(L, geo.attributes.position.getX(i), geo.attributes.position.getZ(i));
        geo.setAttribute("aZunge", new T.BufferAttribute(zunge, 1));
        geo.setAttribute("aMoos", new T.BufferAttribute(new Float32Array(zunge.length), 1)); // ohne felsStoff: kein Moos (B15)
        const m = new T.Mesh(geo, wirt._getVoxelChunkMaterial());
        m.name = "boden-feld";
        m.position.y = 0.002;
        m.receiveShadow = true;
        return m;
    };
    // DER PLATZ IM SCHNEE (B13 platz3 9.12.; Auge des Koordinators: „flaches Weiß mit Moiré-Ringen“ am Markt): eine ebene Fläche über
    // der vollen Decke jeder Phase (`PLATZ.y` über dem Band des Winters), weit genug für NAH · MITTEL · FERN aus Augenhöhe (1,7 m) —
    // der Werktisch der Fläche des Schnees über den Abstand. Netz 1 m wie der Chunk, der Stoff des Chunk-Bodens, die Zunge je Ecke.
    // Die Sichten: nah=-260,61.7,96>-260,60,93 · mittel=-260,61.7,110>-260,60,80 · fern=-260,61.7,115>-260,61,-100
    const PLATZ = Object.freeze({ x: -260, z: 0, halb: 120, y: 60 });
    const schneePlatz = (wirt) => {
        const T = window.THREE;
        const A = wirt.constructor;
        const geo = new T.PlaneGeometry(2 * PLATZ.halb, 2 * PLATZ.halb, 2 * PLATZ.halb, 2 * PLATZ.halb);
        geo.rotateX(-Math.PI / 2);
        geo.translate(PLATZ.x, PLATZ.y, PLATZ.z);
        const n = geo.attributes.position.count;
        const erde = A.BODEN_FARBE.dirt;
        const vier = (f) => {
            const a = new Float32Array(n * 4);
            for (let i = 0; i < n; i++) a.set(f, 4 * i);
            return new T.BufferAttribute(a, 4);
        };
        geo.setAttribute("color", vier([erde[0], erde[1], erde[2], 0]));
        geo.setAttribute("normal", vier([0, 1, 0, 0]));
        geo.setAttribute("aNormalZiel", vier([0, 1, 0, 1]));
        geo.setAttribute("aFarbeZiel", vier([erde[0], erde[1], erde[2], 0]));
        const L = wirt._gelaende();
        const zunge = new Float32Array(n);
        const p = geo.attributes.position;
        for (let i = 0; i < n; i++) zunge[i] = globalThis.__gelaendeCore.schneeZunge(L, p.getX(i), p.getZ(i));
        geo.setAttribute("aZunge", new T.BufferAttribute(zunge, 1));
        geo.setAttribute("aMoos", new T.BufferAttribute(new Float32Array(zunge.length), 1)); // ohne felsStoff: kein Moos (B15)
        geo.setAttribute("aMorphTarget", new T.BufferAttribute(Float32Array.from(p.array), 3));
        geo.computeBoundingSphere();
        const m = new T.Mesh(geo, wirt._getVoxelChunkMaterial());
        m.name = "boden-platz";
        m.receiveShadow = true;
        return m;
    };
    // DER GESPÜLTE GRABEN (planet.relief.wandel#1, platz7 C56): zwei Gräben des Spatens nebeneinander am Bach-Gefälle S, je eine
    // Rinne aus Gruben (r 1,5) im Meter-Schritt über `lang` — links trocken (der Akt allein), rechts mit 0,5 m Wasser `minuten` gespült
    // (`grabenSpuelung`, Meyer-Peter & Müller 1948; Uhr `spuelStufen`, Sumer 1992): die Sohle tiefer je fälliger 5-cm-Stufe, und am
    // Auslauf hangab liegt, was sie verlor, als Schwemmfächer (`bilanzEdits`, Exner 1925; Kegel-Decke `EDIT_FORM.kegelS` = tan 1,93°, Blair & McPherson 1994; Steinritz 2024 Gebiet 3:
    // Ablage/Abtrag 0,92). Die Platte des Grabens läuft über `rampe` m auf die Bühne (y ≈ 0) aus, das Wasser ist der Umriss der Rinne.
    const GRABEN = Object.freeze({ x: 200, z: 0, halb: 32, teilung: 256, S: 0.01, h: 0.5, r: 1.5, lang: 12, abstand: 6, hoch: 2.5, rampe: 8, minuten: +(new URLSearchParams(globalThis.location ? location.search : "").get("minuten") || 10) }); // prettier-ignore
    const graben = (wirt) => {
        const T = window.THREE;
        const G = globalThis.__gelaendeCore;
        const P = G.SPUEL;
        const glatt = (a, b, v) => {
            const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
            return t * t * (3 - 2 * t);
        };
        const grund = (x, z) => {
            const rand = GRABEN.halb - Math.max(Math.abs(x - GRABEN.x), Math.abs(z - GRABEN.z));
            return -0.05 + (GRABEN.hoch - GRABEN.S * (x - GRABEN.x) + 0.05) * glatt(0, GRABEN.rampe, rand);
        };
        const [zT, zN] = [GRABEN.z - GRABEN.abstand, GRABEN.z + GRABEN.abstand];
        const rinne = (z, tiefer = 0) => {
            const out = [];
            for (let u = -GRABEN.lang / 2; u <= GRABEN.lang / 2; u++) {
                const x = GRABEN.x + u;
                out.push({ x, y: grund(x, z) - tiefer, z, r: GRABEN.r, mode: "carve" });
            }
            return out;
        };
        const sp = G.grabenSpuelung(GRABEN.h, GRABEN.S, P.kornMm, GRABEN.lang + 2 * GRABEN.r);
        const apex = { x: GRABEN.x + GRABEN.lang / 2 + GRABEN.r + 0.5, z: zN, dx: 1, dz: 0 }; // die Mündung: 0,5 m hinter dem Rand der Rinne
        // die Uhr des Grabens (C56, `spuelStufen`, Sumer 1992): je fällige Stufe die Sohle 5 cm tiefer und ihr Fächer mit eigener
        // Bilanz über der Fläche davor — wie die Feld-Akte „spuel“ des Stamms sie zur Welt-Uhr legen (`?minuten=` der Seite)
        const { tauS, stufen } = G.spuelStufen(sp);
        const faellig = stufen.filter((s) => s.dtS <= GRABEN.minuten * 60);
        let [liste, A, D, B, davor] = [rinne(zN), 0, 0, { edits: [], A: 0, D: 0, R: 0, m: 0 }, []];
        for (const s of faellig) {
            const flaeche = liste;
            davor = flaeche;
            B = G.bilanzEdits((x, z) => G.editHoehe(grund(x, z), x, z, flaeche), rinne(zN, s.d), apex);
            [liste, A, D] = [liste.concat(B.edits), A + B.A, D + B.D];
        }
        const sohle = faellig.length ? faellig[faellig.length - 1].d : 0;
        const vorEdits = rinne(zT).concat(rinne(zN));
        const edits = rinne(zT).concat(liste);
        // die Stufe des Fächers: der größte Sprung der Decke der LETZTEN Stufe über der Fläche davor längs der Achse zwischen
        // 0,25 m-Nachbarn (Soll ≤ 0,05 m) — so legt der Akt „spuel“ ihn in der Welt
        const ohne = davor.concat(B.edits.filter((e) => e.mode !== "kegel" && e.mode !== "fill"));
        const decke = (x) => G.editHoehe(grund(x, zN), x, zN, liste) - G.editHoehe(grund(x, zN), x, zN, ohne);
        const fStufe = G.kegelStufe(decke, apex.x - B.R, apex.x + B.R + 2);
        const geo = new T.PlaneGeometry(2 * GRABEN.halb, 2 * GRABEN.halb, GRABEN.teilung, GRABEN.teilung);
        geo.rotateX(-Math.PI / 2);
        geo.translate(GRABEN.x, 0, GRABEN.z);
        const p = geo.attributes.position;
        const farbe = new Float32Array(p.count * 3);
        const erde = wirt.constructor.BODEN_FARBE.dirt;
        for (let i = 0; i < p.count; i++) {
            const [x, z] = [p.getX(i), p.getZ(i)];
            const g = grund(x, z);
            const vor = G.editHoehe(g, x, z, vorEdits);
            const y = G.editHoehe(g, x, z, edits);
            p.setY(i, y);
            const d = y - vor; // < 0 gespült (nass, dunkel), > 0 abgelagert (Sand, hell)
            const f = d < -0.005 ? [0.55, 0.5, 0.45] : d > 0.005 ? [1.45, 1.35, 1.1] : [1, 1, 1];
            farbe.set([erde[0] * f[0], erde[1] * f[1], erde[2] * f[2]], 3 * i);
        }
        geo.setAttribute("color", new T.BufferAttribute(farbe, 3));
        geo.computeVertexNormals();
        const m = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }));
        m.name = "boden-graben";
        m.receiveShadow = true;
        m.userData.werk = { kind: "gelaende", preset: "graben", seed: 1 }; // das Werk der Reihe (`--nach`), der Guss der Bühne findet es
        // der Spiegel: h über der gespülten Sohle, im Umriss der Rinne (zwei Halbkreise, die Wände senkrecht unter der Kehle)
        const [a, rw] = [GRABEN.lang / 2, GRABEN.r - 0.02];
        const form = new T.Shape();
        form.moveTo(-a, -rw);
        form.lineTo(a, -rw);
        form.absarc(a, 0, rw, -Math.PI / 2, Math.PI / 2, false);
        form.lineTo(-a, rw);
        form.absarc(-a, 0, rw, Math.PI / 2, (3 * Math.PI) / 2, false);
        const wgeo = new T.ShapeGeometry(form, 16);
        wgeo.rotateX(-Math.PI / 2);
        wgeo.translate(GRABEN.x, 0, zN);
        const wp = wgeo.attributes.position;
        for (let i = 0; i < wp.count; i++) wp.setY(i, grund(wp.getX(i), zN) - GRABEN.r - sohle + GRABEN.h);
        wgeo.computeVertexNormals();
        const w = new T.Mesh(wgeo, new T.MeshStandardMaterial({ color: 0x3d6f8c, transparent: true, opacity: 0.55, roughness: 0.1 }));
        w.name = "boden-graben";
        const fills = liste.filter((e) => e.mode === "kegel");
        const fm = fills.length ? G.faecherMass(fills[fills.length - 1]) : { grad: 0, hinterM: 0 };
        stand.graben = { x: GRABEN.x, zTrocken: zT, zGespuelt: zN, S: GRABEN.S, tauStern: +sp.tauStern.toFixed(2), minuten: GRABEN.minuten, stufen: faellig.length, tauMin: +(tauS / 60).toFixed(1), sohleM: +sohle.toFixed(3), sohleGesetzM: +G.spuelTiefeBei(GRABEN.minuten * 60, tauS).toFixed(3), minuten5cm: stufen.length ? +(stufen[0].dtS / 60).toFixed(2) : null, A: +A.toFixed(2), D: +D.toFixed(2), DA: +(D / Math.max(1e-9, A)).toFixed(3), bilanzPct: +((100 * Math.abs(D - A)) / Math.max(1e-9, A)).toFixed(1), faecher: fills.length, faecherStufe: +fStufe.toFixed(3), faecherR: +B.R.toFixed(2), faecherWinkel: fm.grad, hinterM: fm.hinterM, faecherGrad: +((Math.atan2(B.m, B.R) * 180) / Math.PI).toFixed(2), kamera: [GRABEN.x - 16, GRABEN.hoch + 10, GRABEN.z + 14], ziel: [GRABEN.x + 6, GRABEN.hoch - 1, GRABEN.z] }; // prettier-ignore
        return [m, w];
    };
    // DER HANG DER JAHRESZEIT (schnee3): eine Rampe hinter dem Feld (x −60 … 60, z −40 … −380), die das Band der Schneegrenze über
    // jede Phase des Jahrs schneidet — vom Beginn des Bands zur tiefsten Phase (`HANG.phasen`, Kern `schneeVersatz`) bis über seine
    // volle Decke im Sommer. Er trägt den Stoff des Chunk-Bodens mit der Zunge je Ecke (`aZunge`); die Phase schreibt NUR das Band
    // (`phase(p)`: `seasonPhase` → `_eisSchneeBand` → Uniform `eisSchnee`), kein Netz baut neu — der Werktisch des Sprungs der Welt.
    const HANG = Object.freeze({ x: 60, z0: -40, z1: -380, nx: 60, nz: 170, rand: 30, phasen: { winter: 0.83, fruehling: 0.05, fruehsommer: 0.216, sommer: 0.329 } }); // prettier-ignore
    const hang = (wirt) => {
        const T = window.THREE;
        const A = wirt.constructor;
        const K = globalThis.__gelaendeCore;
        const L = wirt._gelaende();
        const baender = Object.values(HANG.phasen).map((p) => K.schneeBand(L, K.schneeVersatz(L, p, (y, tr) => wirt._temperaturFeld(y, tr)))); // prettier-ignore
        const [yLo, yHi] = [Math.min(...baender.map((b) => b[0])) - HANG.rand, Math.max(...baender.map((b) => b[1])) + HANG.rand]; // prettier-ignore
        const lang = HANG.z0 - HANG.z1;
        const geo = new T.PlaneGeometry(2 * HANG.x, lang, HANG.nx, HANG.nz);
        geo.rotateX(-Math.PI / 2); // in der Ebene x-z, z von +lang/2 (nah) … −lang/2 (fern)
        const p = geo.attributes.position;
        const n = p.count;
        const zunge = new Float32Array(n);
        for (let i = 0; i < n; i++) {
            const t = (lang / 2 - p.getZ(i)) / lang; // 0 nah … 1 fern
            p.setXYZ(i, p.getX(i), yLo + t * (yHi - yLo), HANG.z0 - t * lang);
            zunge[i] = K.schneeZunge(L, p.getX(i), p.getZ(i));
        }
        const steil = Math.atan2(yHi - yLo, lang);
        const nrm = [0, Math.cos(steil), Math.sin(steil)];
        const erde = A.BODEN_FARBE.dirt;
        const vier = (f) => {
            const a = new Float32Array(n * 4);
            for (let i = 0; i < n; i++) a.set(f, 4 * i);
            return new T.BufferAttribute(a, 4);
        };
        geo.setAttribute("color", vier([erde[0], erde[1], erde[2], 0]));
        geo.setAttribute("normal", vier([...nrm, 0]));
        geo.setAttribute("aNormalZiel", vier([...nrm, 1]));
        geo.setAttribute("aFarbeZiel", vier([erde[0], erde[1], erde[2], 0]));
        geo.setAttribute("aZunge", new T.BufferAttribute(zunge, 1));
        geo.setAttribute("aMoos", new T.BufferAttribute(new Float32Array(zunge.length), 1)); // ohne felsStoff: kein Moos (B15)
        // das Ziel der gröberen Stufe ist die Lage selbst: jenseits der Stufen-Grenze wandert der Geomorph sonst zum Ursprung
        geo.setAttribute("aMorphTarget", new T.BufferAttribute(Float32Array.from(p.array), 3));
        geo.computeBoundingSphere();
        const m = new T.Mesh(geo, wirt._getVoxelChunkMaterial());
        m.name = "boden-hang";
        m.receiveShadow = true;
        stand.hang = { yLo: +yLo.toFixed(1), yHi: +yHi.toFixed(1), steilGrad: +((steil * 180) / Math.PI).toFixed(1) };
        return m;
    };
    // DER HANG DER FERNE (schnee4): derselbe Hang daneben (x + `FERN_X`) im Stoff des Fern-Rings — die Farbe ohne Schnee je Ecke, der
    // Schnee als Wert (`aSchnee`: Zunge, frei), das Band der Welt legt ihn darüber (`_schneeAufFarbe`, Option `schneeVertex` der
    // EINEN Fabrik). Nah und fern lesen dasselbe Band: an jeder Phase steht die Grenze auf beiden Hängen an derselben Höhe.
    const FERN_X = 140;
    const fernStoff = (wirt) => {
        const TSL = window.THREE.TSL;
        return wirt._buildToonNodeMaterial({
            vertexColors: true,
            side: window.THREE.DoubleSide,
            schneeVertex: TSL.attribute("aSchnee", "vec2"),
        });
    };
    const fernHang = (wirt, nah) => {
        const T = window.THREE;
        const geo = new T.BufferGeometry();
        const pos = Float32Array.from(nah.geometry.attributes.position.array);
        const n = pos.length / 3;
        for (let i = 0; i < n; i++) pos[i * 3] += FERN_X;
        geo.setAttribute("position", new T.BufferAttribute(pos, 3));
        geo.setIndex(nah.geometry.index.clone());
        const erde = wirt.constructor.BODEN_FARBE.dirt;
        const farbe = new Float32Array(n * 3);
        const schnee = new Float32Array(n * 2);
        const K = globalThis.__gelaendeCore;
        const L = wirt._gelaende();
        for (let i = 0; i < n; i++) {
            farbe.set(erde, i * 3);
            // die Zunge am Ort des NAHEN Hangs: dieselbe Grenze, Punkt für Punkt (frei 1: kein Schutt)
            schnee[i * 2] = K.schneeZunge(L, pos[i * 3] - FERN_X, pos[i * 3 + 2]);
            schnee[i * 2 + 1] = 1;
        }
        geo.setAttribute("color", new T.BufferAttribute(farbe, 3));
        geo.setAttribute("aSchnee", new T.BufferAttribute(schnee, 2));
        geo.computeVertexNormals();
        geo.computeBoundingSphere();
        const m = new T.Mesh(geo, fernStoff(wirt));
        m.name = "boden-hang-fern";
        m.receiveShadow = true;
        return m;
    };
    // DER AUFSCHLUSS DER LAGERSTÄTTE (C26): fünf Wände nebeneinander (x `AUF.x` ± …, Ebene z 0, Blick von +z) im Fels-Stoff des
    // Kerns (`felsFarbe` mit der Basis der Welt), je eine Art des Lager-Felses (`felsLagerStoff`): 0 der Fels ohne Lagerstätte ·
    // 1 Eisenhut (magmatisch, Sulfid) · 2 Glimmerschiefer mit Quarz-Boudins (metamorph) · 3 gebänderte Eisen-Lage (sedimentär) · 4 Chromitit-Schliere (magmatisch). Der
    // Stand nennt je Wand L*, C*, h_ab (Median der Vertices) — das Band der Quelle (Munsell: Goethit 7.5YR 5/10–10YR 7/10, Hämatit
    // 7.5R 3/3–2.5YR 4/11; Chromitit L* ≤ 32 im Anorthosit L* ≥ 60) steht neben dem Bild. Sicht: aufschluss=400,5,40>400,5,0
    // B20 (13.12.): DER AUFSCHLUSS EINER ART — EINE Wand `breite` × `hoehe` frontal `abstand` m vor der Kamera (Sicht
    // aufschluss=400,3,4>400,3,0; der Feldgeologe nimmt den Aufschluss aus 3–5 m, Sawkins 1990). Ihr Fels ist der Fels des Kerns
    // an dem Ort (x + dx, y + dy, z), an dem das Fenster der Wand den Kontakt des Körpers schneidet (`kontakt`: der Erz-Anteil
    // des Rasters am nächsten an `anteil`) — die Wand steht auf der Bühne, ihr Stoff ist der Stoff jenes Orts. Bis hier standen
    // acht Wände 12 m breit in einer Reihe aus 40 m (≈ 1 % des Bilds), der Gang (Abstand 24 m) traf keine. Der Stand misst JEDE
    // Art: Erz-Pixel `lagerAusbiss` ≥ 0,25, ΔE00 Erz ↔ Nebengestein (Art 0 am selben Ort), Erz ↔ Foto der Art (`FOTO`), blind
    // das nächste Foto. Sun & Zhou 2022 (Minerals 12:1293): sieben Typen zu 91,2 % trennbar.
    const AUF = Object.freeze({ x: 400, breite: 8, hoehe: 6, nx: 96, ny: 72, relief: 0.12, arten: 7, abstand: 4, fov: 75, bild: 16 / 9, such: 40, anteil: 0.4 }); // prettier-ignore
    // das Foto je Art (referenz/anker/lagerstaette/INDEX.csv, Median L*a*b* der Pixel mit 5 < L* < 97, 128 px breit, sRGB → D65):
    // 1 Eisenhut 002 · 2 Quarzgang 003 · 3 BIF Soudan 005 · 4 Chromitit Bushveld 004 · 6 Kupferschiefer 007 · 7 Skarn 006 (5 ohne)
    const FOTO = Object.freeze({ 1: [48.1, 3.9, 7.2], 2: [48.0, 2.5, 8.6], 3: [53.0, 4.4, 5.2], 4: [63.3, -2.0, 4.6], 6: [31.9, 0.6, -0.4], 7: [47.5, -0.9, 8.7] }); // prettier-ignore
    // CIEDE2000 (Sharma, Wu & Dalal 2005, Color Res. Appl. 30:21), kL = kC = kH = 1 — [L, a, b] je Seite
    const de00 = (p, q) => {
        const R = Math.PI / 180,
            C1 = Math.hypot(p[1], p[2]),
            C2 = Math.hypot(q[1], q[2]),
            Cm = (C1 + C2) / 2,
            G = 0.5 * (1 - Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7))),
            a1 = p[1] * (1 + G),
            a2 = q[1] * (1 + G),
            c1 = Math.hypot(a1, p[2]),
            c2 = Math.hypot(a2, q[2]),
            h = (a, b) => (a === 0 && b === 0 ? 0 : ((Math.atan2(b, a) / R) % 360) + (Math.atan2(b, a) < 0 ? 360 : 0)),
            h1 = h(a1, p[2]),
            h2 = h(a2, q[2]),
            dL = q[0] - p[0],
            dC = c2 - c1;
        let dh = c1 * c2 === 0 ? 0 : h2 - h1;
        if (dh > 180) dh -= 360;
        else if (dh < -180) dh += 360;
        const dH = 2 * Math.sqrt(c1 * c2) * Math.sin((dh / 2) * R),
            Lm = (p[0] + q[0]) / 2,
            cm = (c1 + c2) / 2;
        let hm = h1 + h2;
        if (c1 * c2 !== 0) hm = Math.abs(h1 - h2) > 180 ? (h1 + h2 < 360 ? (h1 + h2 + 360) / 2 : (h1 + h2 - 360) / 2) : (h1 + h2) / 2;
        const T = 1 - 0.17 * Math.cos((hm - 30) * R) + 0.24 * Math.cos(2 * hm * R) + 0.32 * Math.cos((3 * hm + 6) * R) - 0.2 * Math.cos((4 * hm - 63) * R),
            SL = 1 + (0.015 * (Lm - 50) ** 2) / Math.sqrt(20 + (Lm - 50) ** 2),
            SC = 1 + 0.045 * cm,
            SH = 1 + 0.015 * cm * T,
            RT = -2 * Math.sqrt(cm ** 7 / (cm ** 7 + 25 ** 7)) * Math.sin(60 * Math.exp(-(((hm - 275) / 25) ** 2)) * R);
        return Math.sqrt((dL / SL) ** 2 + (dC / SC) ** 2 + (dH / SH) ** 2 + RT * (dC / SC) * (dH / SH));
    };
    const linLab = (r, g, b) => {
        const f = (u) => (u > 0.008856 ? Math.cbrt(u) : 7.787 * u + 16 / 116);
        const X = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047),
            Y = f(0.2126 * r + 0.7152 * g + 0.0722 * b),
            Z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
        const A = 500 * (X - Y),
            B = 200 * (Y - Z);
        return [116 * Y - 16, Math.hypot(A, B), ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360];
    };
    // das Fenster der Wand über dem Kontakt: (dx, dy) so, dass der Erz-Anteil auf einem 9 × 7-Raster der Wand `anteil` am
    // nächsten kommt — der steile Körper liegt quer zu x (dx in ± `such` m), der flache in der Bank (dy bis −`such`/2 m)
    const kontakt = (K, G) => {
        if (!G.lager) return [0, 0];
        const steil = K.lagerKoerperU(G).steil;
        let best = [0, 0],
            fehl = Infinity;
        for (let k = 0; k <= 4 * AUF.such; k++) {
            const d = steil ? (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.5 : -k * 0.125;
            const dx = steil ? d : 0,
                dy = steil ? 0 : d;
            let erz = 0;
            for (let i = 0; i < 9; i++)
                for (let j = 0; j < 7; j++) {
                    const x = AUF.x + dx + (i / 8 - 0.5) * AUF.breite,
                        y = dy + (j / 6) * AUF.hoehe;
                    if (K.lagerAusbiss(G, x, y, 0) >= 0.25) erz++;
                }
            const f = Math.abs(erz / 63 - AUF.anteil);
            if (f < fehl - 1e-9) (fehl = f), (best = [dx, dy]);
        }
        return best;
    };
    // die Wand einer Art am Ort (dx, dy): Farbe je Ecke aus `felsFarbe`, der Stand ihrer Pixel — mit `T` auch das Netz der Bühne
    const wand = (T, K, B, G, dx, dy, wirt) => {
        const geo = new T.PlaneGeometry(AUF.breite, AUF.hoehe, AUF.nx, AUF.ny);
        const p = geo.attributes.position;
        const n = p.count;
        // die mittlere Krümmung der Wand (1/m, > 0 konvex) aus ihrer Formel: −½ Δz — der Leser ist der Rost in der Nische
        const krumm = new Float32Array(n);
        for (let i = 0; i < n; i++) {
            const x = AUF.x + p.getX(i),
                y = AUF.hoehe / 2 + p.getY(i);
            const a = (x + dx) * 0.9 + (y + dy) * 0.4,
                b = (x + dx) * 2.3 - (y + dy) * 1.7;
            p.setXYZ(i, x, y, AUF.relief * (Math.sin(a) * 0.5 + Math.sin(b) * 0.25));
            krumm[i] = 0.5 * AUF.relief * (0.5 * 0.97 * Math.sin(a) + 0.25 * 8.18 * Math.sin(b));
        }
        geo.computeVertexNormals();
        const N = geo.attributes.normal;
        const farbe = new Float32Array(n * 3);
        // `aStoff` 1 auf dem Erz-Pixel: das Blindpaar (`--stoff`) misst das Erz der Wand gegen das Rechteck auf dem Erz im Foto
        const stoff = new Float32Array(n);
        const out = [0, 0, 0];
        const mLab = [0, 0, 0],
            oLab = [0, 0, 0, 0];
        const L = [],
            La = [],
            Lb = [];
        const ab = (lab) => [lab[0], lab[1] * Math.cos((lab[2] * Math.PI) / 180), lab[1] * Math.sin((lab[2] * Math.PI) / 180)];
        for (let i = 0; i < n; i++) {
            const x = p.getX(i) + dx,
                y = p.getY(i) + dy,
                z = p.getZ(i);
            K.felsFarbe(B, x, y, z, N.getX(i), N.getY(i), N.getZ(i), krumm[i], 1, 0.2, 0.25, out, 0, G);
            farbe.set(out, i * 3);
            const lab = ab(linLab(out[0], out[1], out[2]));
            L.push(lab[0]), La.push(lab[1]), Lb.push(lab[2]);
            for (let j = 0; j < 3; j++) mLab[j] += lab[j] / n;
            // der Ausbiss selbst (Kern-Gesetz ≥ halb frei) ist das Erz-Pixel, das Sun & Zhou vom Nebengestein trennen
            if (G.lager && K.lagerAusbiss(G, x, y, z) >= 0.25) {
                for (let j = 0; j < 3; j++) oLab[j] += lab[j];
                oLab[3]++;
                stoff[i] = 1;
            }
        }
        for (const q of [L, La, Lb]) q.sort((a, b) => a - b);
        // der Median der Wand wie der des Fotos (5 < L* < 97): das Bild des Aufschlusses gegen das Bild des Fotos
        const med = [L, La, Lb].map((q) => q[n >> 1]);
        const erz = oLab[3] ? [oLab[0] / oLab[3], oLab[1] / oLab[3], oLab[2] / oLab[3]] : null;
        const st = { n, erzN: oLab[3], erz, mittel: mLab, med, L01: L[Math.floor(n * 0.01)], L99: L[Math.floor(n * 0.99)] };
        if (!wirt) return st;
        // im Satz des Chunk-Bodens (Stufe 0, Mulde 0, Himmel offen, kein Schutt): die Vertex-Farbe IST der Fels (`felsImVertex`)
            const vier = (q, w) => {
                const a = new Float32Array(n * 4);
                for (let i = 0; i < n; i++) a.set([q[i * 3], q[i * 3 + 1], q[i * 3 + 2], w], 4 * i);
                return new T.BufferAttribute(a, 4);
            };
            geo.setAttribute("color", vier(farbe, 0));
            geo.setAttribute("aFarbeZiel", vier(farbe, 0));
            geo.setAttribute("aNormalZiel", vier(N.array, 1));
            geo.setAttribute("normal", vier(N.array, 0));
            geo.setAttribute("aZunge", new T.BufferAttribute(new Float32Array(n), 1));
            geo.setAttribute("aMoos", new T.BufferAttribute(new Float32Array(n), 1));
            geo.setAttribute("aMorphTarget", new T.BufferAttribute(Float32Array.from(p.array), 3));
            geo.setAttribute("aStoff", new T.BufferAttribute(stoff, 1));
            geo.computeBoundingSphere();
            const m = new T.Mesh(geo, wirt._getVoxelChunkMaterial());
            m.name = "boden-aufschluss";
            m.receiveShadow = true;
            st.netz = m;
            return st;
    };
    // der Aufschluss: JEDE Art gemessen an ihrem Kontakt, die Wand der gewählten `art` gelegt → { netz, stand }
    const aufschluss = (wirt, art) => {
        const T = window.THREE;
        const K = globalThis.__gelaendeCore;
        const BF = wirt.constructor.BODEN_FARBE;
        const B = K.felsBasis(BF.rock, null, null, BF.dirt);
        const r1 = (v) => (v == null ? null : Math.round(v * 10) / 10);
        const arten = [];
        let netz = null;
        for (let a = 1; a <= AUF.arten; a++) {
            const G = Object.freeze({ ...K.FELS_GEO_HEIMAT, lager: a });
            const [dx, dy] = kontakt(K, G);
            const st = wand(T, K, B, G, dx, dy, a === art ? wirt : null);
            // das Nebengestein am selben Ort: derselbe Fels ohne Lagerstätte
            const neben = wand(T, K, B, K.FELS_GEO_HEIMAT, dx, dy, null).mittel;
            if (st.netz) netz = st.netz;
            const foto = FOTO[a] || null;
            arten.push({
                art: a,
                ort: [AUF.x + dx, dy],
                erz: Math.round((100 * st.erzN) / st.n),
                de00: st.erz ? r1(de00(neben, st.erz)) : 0,
                foto: foto && st.erz ? r1(de00(foto, st.erz)) : null,
                wand: foto ? r1(de00(foto, st.med)) : null,
                // blind: das Foto mit dem kleinsten ΔE00 zum Erz der Wand — trifft es die eigene Art?
                blind: st.erz
                    ? +Object.keys(FOTO).reduce((m, k) => (de00(FOTO[k], st.erz) < de00(FOTO[m], st.erz) ? k : m))
                    : 0,
                Lab: st.erz ? st.erz.map(r1) : null,
                nerv: K.lagerFelsHaelt(G),
            });
        }
        const mitFoto = arten.filter((w) => FOTO[w.art]);
        const hb = 2 * AUF.abstand * Math.tan((AUF.fov * Math.PI) / 360);
        stand.aufschluss = {
            art,
            // der Anteil der Wand am Bild aus 4 m bei der Brennweite der Welt (fov 75°, 16 : 9)
            bild: Math.round(100 * Math.min(1, AUF.breite / (hb * AUF.bild)) * Math.min(1, AUF.hoehe / hb)),
            fotoArten: mitFoto.length,
            fotoNah: mitFoto.filter((w) => w.foto != null && w.foto <= 20).length,
            blind: Math.round((100 * mitFoto.filter((w) => w.blind === w.art).length) / mitFoto.length),
            zufall: Math.round(100 / mitFoto.length),
            arten,
        };
        return netz;
    };
    // DIE FELSWAND DER KOLLISIONSZONE (C14 platz1): EINE Wand quer zur Faltenachse, ihr Fels aus `felsGeoFalte(faltung)` — dem
    // Gesetz, das die Welt an jedem Ort mit `faltung` > 0 liest (Currie, Patnode & Trump 1962: λ ≈ 27 Bankdicken, Schenkel ≤ 60°).
    // Die harten Bänke stehen als Rippen vor (Ramsay & Huber 1987: Kompetenz-Kontrast), die Wand trägt `aStoff` 1 — das Blindpaar
    // misst sie gegen die Chevron-Falten im Foto. Sicht: falte=600,25,105>600,25,0 · `falte(0)` die Heimat ohne Falte (das Vorher)
    // Der Körper der Wand ist `felsWandZ` des Kerns (Rippe, Kehle, Scholle, Rinne) — die Wand liest ihn, sie rechnet keinen eigenen.
    const FALTE = Object.freeze({ x: 600, z: 0, breite: 120, hoehe: 50, nx: 400, ny: 170, neige: 0.45 });
    const falte = (wirt, faltung) => {
        const T = window.THREE;
        const K = globalThis.__gelaendeCore;
        const BF = wirt.constructor.BODEN_FARBE;
        const B = K.felsBasis(BF.rock, null, null, BF.dirt);
        const G = faltung > 0 ? K.felsGeoFalte(faltung, 0, 0) : K.FELS_GEO_HEIMAT;
        const geo = new T.PlaneGeometry(FALTE.breite, FALTE.hoehe, FALTE.nx, FALTE.ny);
        const p = geo.attributes.position;
        const n = p.count;
        const krumm = new Float32Array(n);
        const teil = { bank: 0, hart: 0 };
        let lo = Infinity,
            hi = -Infinity,
            hart = 0;
        for (let i = 0; i < n; i++) {
            const x = FALTE.x + p.getX(i),
                y = FALTE.hoehe / 2 + p.getY(i);
            // die Klippe lehnt zurück (Böschung ≈ 66°, `neige` = cot), wie die Küstenwand im Licht des Fotos
            const z0 = FALTE.z - FALTE.neige * y;
            const dz = K.felsWandZ(G, x, y, z0, teil);
            if (dz < lo) lo = dz;
            if (dz > hi) hi = dz;
            hart += teil.hart;
            p.setXYZ(i, x, y, z0 + dz);
            krumm[i] = 4 * teil.bank; // die Rippe ist konvex, die Kehle konkav — die Farbe liest die Krümmung
        }
        geo.computeVertexNormals();
        const N = geo.attributes.normal;
        const farbe = new Float32Array(n * 3);
        const out = [0, 0, 0];
        for (let i = 0; i < n; i++) {
            K.felsFarbe(B, p.getX(i), p.getY(i), p.getZ(i), N.getX(i), N.getY(i), N.getZ(i), krumm[i], 1, 0, 0.25, out, 0, G);
            farbe.set(out, i * 3);
        }
        const vier = (q, w) => {
            const a = new Float32Array(n * 4);
            for (let i = 0; i < n; i++) a.set([q[i * 3], q[i * 3 + 1], q[i * 3 + 2], w], 4 * i);
            return new T.BufferAttribute(a, 4);
        };
        geo.setAttribute("color", vier(farbe, 0));
        geo.setAttribute("aFarbeZiel", vier(farbe, 0));
        geo.setAttribute("aNormalZiel", vier(N.array, 1));
        geo.setAttribute("normal", vier(N.array, 0));
        geo.setAttribute("aZunge", new T.BufferAttribute(new Float32Array(n), 1));
        geo.setAttribute("aMoos", new T.BufferAttribute(new Float32Array(n), 1));
        geo.setAttribute("aMorphTarget", new T.BufferAttribute(Float32Array.from(p.array), 3));
        geo.setAttribute("aStoff", new T.BufferAttribute(new Float32Array(n).fill(1), 1));
        geo.computeBoundingSphere();
        const m = new T.Mesh(geo, wirt._getVoxelChunkMaterial());
        m.name = "boden-falte";
        m.receiveShadow = true;
        m.castShadow = true; // die Rippe und die Scholle werfen Schatten auf die Wand selbst
        m.userData.werk = { kind: "felswand", preset: faltung > 0 ? "falte" : "heimat", seed: Math.round(100 * (faltung || 0)) };
        stand.falte = { faltung: faltung || 0, lambda: G.k ? +((2 * Math.PI) / G.k).toFixed(1) : 0, amp: +G.amp.toFixed(1), relief: +(hi - lo).toFixed(2), sand: +(hart / n).toFixed(2), nerv: K.faltungHaelt(G) || K.felsWandHaelt(lo, hi) || K.felsSandHaelt(hart / n) }; // prettier-ignore
        return m;
    };
    // DER SPRUNG DER JAHRESZEIT: die Phase durch das Jahr der Bühne (`buehne.jahr`, derselbe Schreiber `_tickSeason` wie die Welt),
    // ihr Versatz und das Band in Welt-Höhe — EIN Schreiben des Uniforms (in der Welt schreibt es `_dayNightApplyWaterMaterials` je Bild)
    const phase = async (wirt, p) => {
        await STUDIO.buehne.jahr(p);
        wirt._ensureHydroSurfaceMaterial();
        const band = wirt._eisSchneeBand();
        wirt.state.hydroSurfaceUniforms.eisSchnee.value.fromArray(band);
        stand.phase = { p, versatz: wirt._schneeGilt(), band: band.map((v) => +v.toFixed(1)) };
        STUDIO.wecke();
        return stand.phase;
    };
    // DIE LAVA DER BÜHNE (C8 platz8, 10.12.): EIN Guss an `LAVA_ORT` mit dem Gesetz der Welt — die Tat deckt ihre 16-m-Zelle, der
    // Rand der Narbe (`_brandNarbeFn`), die Haut des Kerns je Dicke (`_lavaFlaeche` → gelaende-core `lava`, Hon 1994) in der
    // Kronen-Karte jeder Wege-Stufe; der Stoff des Chunk-Bodens zeichnet Schollen, Risse und Glut (`_lavaKruste`). `lava(s)` spult
    // die Uhr: das Alter des Gusses in s (0 Ausbruch · 30 · 109 Draper-Punkt der Haut · 600). Die Sicht: lava=8,1.6,-1>8,0,7
    // `ort` (B13a): der Guss anderswo und in anderer Luft — `{ x: -260, z: 96, luftC: -5 }` legt ihn auf den Platz im Schnee
    // (`PLATZ`, Sicht nah), mit `phase("winter")` der Werktisch des Grunds ohne Schnee über 0 °C (Edwards 2015)
    const LAVA_HEIM = Object.freeze({ x: 8, z: 8, luftC: 20 });
    let LAVA_ORT = LAVA_HEIM;
    const LAVA_ZEH_HALB = 0.505; // halbe Zehenlänge (m), Crown & Baloga 1999: 101 cm Mittel aus 445 Zehen
    const lava = (wirt, s, ort) => {
        if (ort) LAVA_ORT = Object.freeze({ ...LAVA_HEIM, ...ort });
        const wk = wirt._wegeKarteEnsure();
        const cs = wirt.constructor.LIFE_FIELD.cell;
        const [lx, lz] = [Math.floor(LAVA_ORT.x / cs), Math.floor(LAVA_ORT.z / cs)];
        const alter = Math.max(0, +s || 0);
        const zelle = (cx, cz) => (cx === lx && cz === lz ? { asche: alter, busch: LAVA_ORT.luftC, wald: 0 } : null);
        let aus = 0;
        for (const stufe of wk.stufen) {
            stufe.kronen.lava.fill(0);
            stufe.kronen.glut.fill(0);
            wirt._deckeStufeMalen(stufe, [LAVA_ORT], (st, x0, z0, x1, z1) => {
                aus = Math.max(aus, wirt._lavaFlaeche(st, x0, z0, x1, z1, zelle));
            });
            wirt._kronenHoch(stufe, Infinity);
        }
        const st = { stein: wirt._stoff("stein") };
        const G = globalThis.__gelaendeCore;
        const L = G.lava(alter, false, LAVA_ORT.luftC, st);
        const H = G.lavaGegenHon(st);
        stand.lava = { s: alter, ort: [LAVA_ORT.x, LAVA_ORT.z, LAVA_ORT.luftC], warm: +wirt._lavaWarmAt(LAVA_ORT.x, LAVA_ORT.z).toFixed(3), gemalt: aus, haut: +L.temperatur.toFixed(0), riss: +L.riss.toFixed(0), kruste: +L.kruste.toFixed(4), glut: +L.glut.toFixed(3), rissGlut: +L.rissGlut.toFixed(3), honAbwPct: +H.abwPct.toFixed(1), glutEndeS: +H.glutEndeS.toFixed(0) }; // prettier-ignore
        // DER FLECK DER LAVA ALS WERK DER REIHE (C8 platz7): EIN Zeh im Mass des Fotos, Chunk-Stoff um den Guss, 2 mm über dem Feld —
        // window.__g mit userData.werk, damit die eingepasste Reihe die Glut neben dem Foto im selben Massstab misst (ein 3-m-Fleck
        // rahmte 8,7 m Boden gegen ~1 m im Foto). Crown & Baloga 1999 (Bull Volcanol 61:288, 445 Zehen Mauna Ulu): 101 × 74 cm
        for (let o; (o = STUDIO.szene.getObjectByName("boden-lava")); ) {
            STUDIO.szene.remove(o);
            o.geometry.dispose();
        }
        const fleck = feld(wirt, [LAVA_ORT.x, LAVA_ORT.z], LAVA_ZEH_HALB, 30);
        fleck.name = "boden-lava";
        fleck.position.y = 0.004;
        // `aStoff` 1: der ganze Fleck ist Stoff der Lava — das Blindpaar (`--stoff`) misst ihn gegen das Rechteck im Foto
        const nF = fleck.geometry.attributes.position.count;
        fleck.geometry.setAttribute("aStoff", new window.THREE.BufferAttribute(new Float32Array(nF).fill(1), 1));
        fleck.userData.werk = { kind: "lava", preset: "pahoehoe", seed: Math.round(alter) };
        STUDIO.szene.add(fleck);
        window.__g = fleck;
        STUDIO.wecke();
        return stand.lava;
    };
    let gelegt = null;
    // DIE SICHT DES SEES (B16 platz7): 2 m über dem Pegel am nahen Ufer, flach über die Fläche zum fernen Ufer und zum Hang — aus der
    // Hülle des Sees gerechnet, die EINE Pose, die die Reihe zeigt (`--sichten see=…`) und `@spiegel` misst (`__boden.sicht`); bis
    // hier hielt das Maß eigene Zahlen, die Reihe sah aus 20,2,−22 keinen See (0 % Wasser im Bild, das Maß 40,5 %)
    const sichten = {};
    // die Bücher des Wirts: jede Funktion seiner Kette (ein heißer Tausch eines Buchs ersetzt seine) — der Stoff eines Werks gilt,
    // solange dieselben stehen
    const buecher = (wirt) => {
        const f = [];
        for (let p = Object.getPrototypeOf(wirt); p && p !== Object.prototype; p = Object.getPrototypeOf(p))
            for (const n of Object.getOwnPropertyNames(p)) {
                const d = Object.getOwnPropertyDescriptor(p, n);
                if (d && typeof d.value === "function") f.push(d.value);
            }
        return f;
    };
    const seeSicht = (bb) => {
        const r = (v) => +v.toFixed(2), cx = r((bb.min.x + bb.max.x) / 2); // prettier-ignore
        return { ort: [cx, r(bb.max.y + 2), r(bb.max.z - 1)], ziel: [cx, r(bb.max.y), r(bb.min.z + 4)] };
    };
    const legen = (g, S) => {
        if (gelegt) return;
        gelegt = S.buehne.engine().then((wirt) => {
            malen(wirt);
            // ein heißer Tausch dieser Datei legt neu: Feld und Hang des alten Laufs fallen (sonst stünden sie doppelt)
            for (const name of ["boden-feld", "boden-hang", "boden-hang-fern", "boden-platz", "boden-aufschluss", "boden-graben", "boden-see", "boden-bach"])
                for (let o; (o = S.szene.getObjectByName(name)); ) {
                    S.szene.remove(o);
                    o.geometry.dispose();
                }
            S.szene.add(feld(wirt));
            S.szene.add(schneePlatz(wirt));
            const h = hang(wirt);
            S.szene.add(h);
            S.szene.add(fernHang(wirt, h));
            S.szene.add(aufschluss(wirt, 2));
            for (const w of graben(wirt)) S.szene.add(w);
            standEl.textContent = `DER BODEN · Stoff des Chunk-Bodens der Welt\nGraben x ${GRABEN.x}: Sohle ${stand.graben.sohleM} m in ${stand.graben.minuten5cm} min bis 5 cm · Ablage/Abtrag ${stand.graben.DA}\nStreifen ${stand.klassen.join(" · ")} (je 8 m, x −16 … 16) · Hang der Jahreszeit (z −40 … −380)\nAufschluss Art ${stand.aufschluss.art} (Bild ${stand.aufschluss.bild} %, blind ${stand.aufschluss.blind} %): ${stand.aufschluss.arten.map((a) => `${a.art}: Erz ${a.erz} % ΔE00 ${a.de00} Foto ${a.foto}${a.nerv ? " NERV " + a.nerv : ""}`).join(" | ")}`;
            // DER SEE (C61 platz6 10.12.): Wasser im Stoff der Welt vor dem Hang, der Spiegel des Wirts zeichnet den Hang hinein
            const see = wirt._buehneWasser(20, -45, 0, 0.1, 3, 64, S.buehne.grund && S.buehne.grund());
            see.name = "boden-see";
            see.userData.werk = { kind: "wasser", preset: "see", seed: 1 }; // das Werk der Reihe (`--nach`), der Guss der Bühne findet es
            stand.seePegel = +see.geometry.attributes.position.getY(0).toFixed(2);
            see.geometry.computeBoundingBox();
            sichten.see = seeSicht(see.geometry.boundingBox);
            stand.seeSicht = `see=${sichten.see.ort.join(",")}>${sichten.see.ziel.join(",")}`;
            // die Bücher, aus denen der Stoff des Sees gebaut wurde (der Bauer in bild-sicht, der Blick in wasser-hydro, …): tauscht
            // `studio sieh` eines heiß, steht hier das alte — das Maß baut den Stoff neu oder sagt beim Namen ab
            see.userData.stoffBauer = buecher(wirt);
            S.szene.add(see);
            // DER BACH (werkzeug1 11.12., Schlange C76): Wasser mit Gefälle 0,3 % nach +x, −z — die Fläche fließt längs des Betts
            // (aFlow aus dem Gefälle, `_buehneWasser`), das Maß `@stroemung` liest den optischen Fluss zweier Bilder 0,5 s auseinander
            const bach = wirt._buehneWasser(15, -45, 60, 0.1, 1.5, 64, S.buehne.grund && S.buehne.grund(), [0.0024, -0.0018]);
            bach.name = "boden-bach";
            bach.userData.werk = { kind: "wasser", preset: "bach", seed: 1 }; // das Werk der Reihe C76 (`--nach 'return window.__boden.see(''boden-bach'')'`)
            // derselbe Stoff wie der See: ohne seine Bücher baute `stoff` ihn vor dem Maß neu, die Uhr des Wassers stand still (12 von 12 Posen 0 Blöcke)
            bach.userData.stoffBauer = see.userData.stoffBauer;
            S.szene.add(bach);
            // die Phase der Adresse (`?jahr=`) oder der Heimat, die die Bühne schon trägt — sonst der Sommer
            const j = S.buehne.jahrIst();
            return phase(wirt, Number.isFinite(j) ? j : HANG.phasen.sommer);
        });
        gelegt.catch((e) => {
            stand.fehler = String((e && e.message) || e);
            standEl.textContent = "DER BODEN · FEHLER " + stand.fehler;
        });
    };
    // DIE KARTEN DER BÜHNE (schnee8 8.12.: „hat gelaende keinen Atlas, ist das ein fehlendes Werkzeug“): ein Laubbaum des Buchs backt
    // im EINEN Karten-Atlas des Wirts (`_foundryEnsureImpostorRecord` → `_tickImpostorBake`, derselbe Bäcker, dieselben Schichten wie
    // die Welt) — der Werktisch jedes Schnitts an der Karte und ihrem Jahr: `__boden.karten()` backt die volle und die kahle Schicht,
    // ein Sprung der Phase (`__boden.phase`) schreibt nur die Präsenz der Art, `__boden.stand().karten` nennt Schichten, Präsenz und
    // Schlange. GEZEICHNET wird die Karte hier noch nicht: ihr Quad spannt der Stoff über die Instanz-Senke der Welt (`_senkenKnoten`,
    // die GPU-Wahl der Atlas-Gruppe), die die Bühne nicht fährt — das Bild der Karte prüft die Welt.
    let karten = null;
    const kartenStand = (wirt) => {
        const k = karten;
        if (!k || !k.z) return k && { fehler: k.fehler || null };
        const z = k.z;
        const at = wirt._kartenAtlas;
        const J = at && at.jahrU && at.jahrU.array[z.idx];
        return {
            preset: k.preset,
            idx: z.idx,
            zweitIdx: Number.isInteger(z.zweitIdx) ? z.zweitIdx : null,
            gebacken: !!z.gebacken,
            liegt: z._liegt ? Object.assign({}, z._liegt) : null,
            zweitOffen: !!z._zweitOffen,
            praesenz: J ? +J.w.toFixed(3) : null,
            vollReihe: at && at.vollU ? at.vollU.array[z.idx] : null,
            kahlReihe: at && at.kahlU ? at.kahlU.array[z.idx] : null,
            schlange: (wirt._impostorBakeQueue || []).length,
            ausloeser: at && at.jahrAusloeser ? Object.assign({}, at.jahrAusloeser) : null,
        };
    };
    const kartenTakt = (wirt) => {
        const k = karten;
        if (!k || k.fehler) return false;
        // die Bühne trägt keine Platte der Schale: jede Schicht backt (`_platte` null), die Frage an die Platte fällt
        const f = wirt._foundry;
        if (f.warte) f.warte = f.warte.filter((a) => a.praefix !== "krt");
        if (k.z._platte === false || k.z._platte === undefined) k.z._platte = null;
        wirt._tickImpostorBake();
        const L = k.z._liegt;
        return !(L && L.voll !== undefined && L.kahl !== undefined);
    };
    const kartenLegen = async (wirt, preset) => {
        const R = wirt._foundry.recipes;
        const pc = globalThis.__phytoCore;
        const laub = (id) => R[id] && R[id].kind === "tree" && R[id].s && !pc.artPhaenotyp(R[id].s, R[id]).conifer;
        const p = preset || Object.keys(R).find(laub);
        if (!p || !laub(p)) throw new Error(`DIE KARTEN DER BÜHNE: kein Laubbaum im Buch der Welt (${preset || "keine Art"})`);
        // DIE GESTALT DER KARTE: die Bühne trägt keinen Foundry-Faden der Welt (ihr `_foundry` ist das Buch ihres eigenen Fadens) —
        // die Höhen-Stufe, aus der die Karte backt (`_karteStufe`), baut DERSELBE Weg wie ein Werk der Bühne (`buehne.werk`: der
        // Faden, dann `_foundryBuildGroup` des Wirts) und liegt im Cache des Wirts unter dem Schlüssel, den der Bäcker liest
        const lod = wirt._karteStufe(p);
        const key = wirt._foundryKoerperKey(p, 0, lod, null);
        if (wirt._foundryCacheGet(key) === undefined) {
            const bau = wirt._foundryBuildGroup;
            let roh = null;
            wirt._foundryBuildGroup = function (...a) {
                const g = bau.apply(this, a);
                if (!roh) roh = g;
                return g;
            };
            try {
                await STUDIO.buehne.werk({ preset: p, seed: 0, lod });
            } finally {
                delete wirt._foundryBuildGroup;
            }
            if (!roh) throw new Error(`DIE KARTEN DER BÜHNE: der Faden der Bühne lieferte ${p} L${lod} nicht`);
            wirt._foundryCacheSet(key, roh);
        }
        const z = wirt._foundryEnsureImpostorRecord(p, 0, null);
        if (!z) throw new Error(`DIE KARTEN DER BÜHNE: die Karte ${p} hat keine Zelle (${z})`);
        karten = { preset: p, z, fehler: null };
        // der Loop der Bühne ruht, solange ihr Reiter nicht vorn steht (rAF) — die Bühne treibt den Bäcker der Welt selbst, Takt um
        // Takt (`_tickImpostorBake`, eine Scheibe je Takt), bis beide Schichten liegen
        for (const t0 = performance.now(); kartenTakt(wirt); ) {
            if (performance.now() - t0 > 90000) throw new Error(`DIE KARTEN DER BÜHNE: die Karte ${p} lag nach 90 s nicht ganz`);
            await new Promise((ok) => setTimeout(ok, 16));
        }
        STUDIO.wecke();
        return kartenStand(wirt);
    };
    // DAS LAND DER ZEILE (A21, 10.12.: „ein DEIN WEG ins Studio taugt erst, wenn das Studio den Ort der Zeile zeigt“): die Makro-Fläche
    // der Welt (`_terrainMacroSurfaceY`, dieselbe Funktion wie Fern-Ring und Chunk) und ihre Gewässer (`wasserSpiegel` des Kerns: Meer,
    // See, Fluss) als Tafel neben dem Feld — LAND.halb m um die Mitte, maßstabsgleich verkleinert (1 : LAND.mass, Höhe wie Breite), damit
    // jeder Schnitt an Relief und Flussnetz hier sein Bild hat statt in 7,8 GB. Der Maßstab einer Reliefkarte: Imhof 1965, Überhöhung 1.
    const LAND = Object.freeze({ halb: 3000, teilung: 160, mass: 15, z0: 300 });
    const land = (wirt) => {
        // die Gewässer stehen erst mit der Heimat der Hydrosphäre (sie entsteht im Faden, `_hydroBestellen`) — die Tafel wartet auf sie
        // OFFEN (FUND worlds/gelaende): die Bühne fährt keinen Voxel-Faden, die Heimat entsteht dort nie — ohne sie nennt der Stand es
        const H = wirt.state.hydrosphere && wirt.state.hydrosphere.ready ? wirt.state.hydrosphere : { fluesse: "ohne Hydrosphäre: 0", seen: 0 };
        const mx = H.dim ? H.originX + (H.dim * H.cell) / 2 : 0;
        const mz = H.dim ? H.originZ + (H.dim * H.cell) / 2 : 0;
        const T = window.THREE;
        const K = globalThis.__gelaendeCore;
        const L = wirt._gelaende();
        const n = LAND.teilung + 1;
        const schritt = (2 * LAND.halb) / LAND.teilung;
        const meer = typeof L.waterLevel === "number" ? L.waterLevel : 0;
        const pos = new Float32Array(n * n * 3);
        const farbe = new Float32Array(n * n * 3);
        const hoch = new Float32Array(n * n);
        const nass = new Uint8Array(n * n);
        for (let j = 0; j < n; j++)
            for (let i = 0; i < n; i++) {
                const x = mx - LAND.halb + i * schritt;
                const z = mz - LAND.halb + j * schritt;
                const y = wirt._terrainMacroSurfaceY(x, z, false);
                const w = H.dim ? K.wasserSpiegel(L, x, z) : -Infinity;
                const k = i + j * n;
                hoch[k] = Math.max(y, w);
                nass[k] = w > y + 0.05 ? 1 : 0;
                pos.set([(x - mx) / LAND.mass, (hoch[k] - meer) / LAND.mass, LAND.z0 + (z - mz) / LAND.mass], k * 3);
            }
        const idx = [];
        for (let j = 0; j < n; j++)
            for (let i = 0; i < n; i++) {
                const k = i + j * n;
                const dx = hoch[Math.min(i + 1, n - 1) + j * n] - hoch[Math.max(i - 1, 0) + j * n];
                const dz = hoch[i + Math.min(j + 1, n - 1) * n] - hoch[i + Math.max(j - 1, 0) * n];
                const hang = Math.min(1, Math.hypot(dx, dz) / (2 * schritt) / 0.6); // 0,6 = 31° — Fels statt Grün
                const h = (hoch[k] - meer) / 800;
                const c = nass[k] ? [0.12, 0.3, 0.46] : h < 0.25 ? [0.3, 0.42, 0.18] : h < 0.6 ? [0.42, 0.4, 0.26] : h < 1 ? [0.46, 0.44, 0.4] : [0.86, 0.88, 0.9]; // prettier-ignore
                const r = nass[k] ? 1 : 1 - 0.35 * hang;
                farbe.set([c[0] * r, c[1] * r, c[2] * r], k * 3);
                if (i < n - 1 && j < n - 1) idx.push(k, k + n, k + 1, k + 1, k + n, k + n + 1);
            }
        const geo = new T.BufferGeometry();
        geo.setAttribute("position", new T.BufferAttribute(pos, 3));
        geo.setAttribute("color", new T.BufferAttribute(farbe, 3));
        geo.setIndex(idx);
        geo.computeVertexNormals();
        geo.computeBoundingSphere();
        const m = new T.Mesh(geo, wirt._buildToonNodeMaterial({ vertexColors: true, side: T.DoubleSide }));
        m.name = "boden-land";
        m.receiveShadow = true;
        stand.land = { mitte: [Math.round(mx), Math.round(mz)], fluesse: H.fluesse, seen: H.seen, nass: nass.reduce((a, b) => a + b, 0) / nass.length, hoch: [Math.min(...hoch), Math.max(...hoch)].map((v) => Math.round(v)) }; // prettier-ignore
        return m;
    };
    // die Tafel legt sich hinter das Feld (`legen`), eigenständig: ein heißer Tausch dieser Datei nimmt die alte Tafel und legt neu
    let landGelegt = null;
    const landLegen = (g, S) => {
        legen(g, S);
        if (landGelegt) return;
        landGelegt = gelegt.then(() => S.buehne.engine()).then((wirt) => {
            for (let o; (o = S.szene.getObjectByName("boden-land")); ) {
                S.szene.remove(o);
                o.geometry.dispose();
            }
            S.szene.add(land(wirt));
            const d = stand.land;
            standEl.textContent += `\nLand 1:${LAND.mass} um ${d.mitte.join(" | ")} (z ${LAND.z0}): ${d.fluesse} Flüsse · ${d.seen} Seen · nass ${(100 * d.nass).toFixed(1)} % · Höhe ${d.hoch.join(" … ")} m`; // prettier-ignore
            STUDIO.wecke();
        });
        landGelegt.catch((e) => {
            stand.fehler = String((e && e.message) || e);
            standEl.textContent = "DER BODEN · FEHLER (Land) " + stand.fehler;
        });
    };
    const STUDIO = AnazhHuelle.studio({
        welt: "gelaende",
        ziel: app,
        fov: 75, // die Brennweite der ersten Person der Welt
        werk: (wirt) => ({ preset: rezeptDer(wirt, "ausstattung"), seed: 1 }),
        nachBau: landLegen,
        takt: () => karten !== null && !!STUDIO.buehne.wirt && kartenTakt(STUDIO.buehne.wirt),
    });
    window.__boden = {
        studio: STUDIO,
        // die Sichten aus den Werken des Buchs: `sicht("see")` → { ort, ziel } aus der Hülle des Sees (null vor dem Legen)
        sicht: (name) => sichten[name] || null,
        // DER STOFF NACH DEM TAUSCH (B16 platz7): steht der Stoff des Wassers nicht mehr auf den Büchern, mit denen er gelegt wurde
        // (`userData.stoffBauer`), baut ihn der eine Weg der Welt neu (`_tiefenKnotenTausch`, stamm/bild-sicht.js: Uniforms reisen
        // mit, jedes Netz des alten Stoffs hängt um) — vor dem Bild der Reihe und vor dem Maß; hängt das Werk danach nicht am neuen
        // Stoff, null (das Maß sagt beim Namen ab). Bis hier zeigte ein heiß getauschtes Wasser-Buch den Stoff von vorher.
        stoff: (werk) => {
            const W = STUDIO.buehne.wirt, alt = werk.userData.stoffBauer, neu = buecher(W); // prettier-ignore
            if (alt && alt.length === neu.length && alt.every((f, i) => f === neu[i])) return werk.userData.stoffWeg || "gelegt";
            const n = W._tiefenKnotenTausch();
            if (werk.material !== W.state.hydroSurfaceMaterial) return null;
            werk.userData.stoffBauer = neu;
            return (werk.userData.stoffWeg = `neu gebaut (${n} Netze umgehängt)`);
        },
        // ein Wasser als Werk der Reihe (`--nach 'return window.__boden.see()'`, der Bach: `see("boden-bach")`): gelegt, dann window.__g
        see: (name = "boden-see") => (gelegt || Promise.reject(new Error("der Boden ist nicht gelegt"))).then(() => {
                const see = STUDIO.szene.getObjectByName(name);
                window.__boden.stoff(see);
                return (window.__g = see);
            }),
        stand: () => Object.assign({}, stand, { karten: STUDIO.buehne.wirt ? kartenStand(STUDIO.buehne.wirt) : null }),
        // die Karten der Bühne (`kartenLegen`): ein Laubbaum des Buchs (ohne Namen der erste), volle und kahle Schicht
        karten: (preset) => STUDIO.buehne.engine().then((wirt) => kartenLegen(wirt, preset)),
        // der Aufschluss neu gelegt (nach dem heißen Tausch des Kerns, der die Seite stehen lässt) → der Stand der vier Wände
        // das Werk der Reihe B20 (`--nach 'return window.__boden.aufschluss(2)'`): die Wand der Art `art` (1–7, `LAGER_ART`)
        aufschluss: (art = 2) =>
            STUDIO.buehne.engine().then((wirt) => {
                for (let o; (o = STUDIO.szene.getObjectByName("boden-aufschluss")); ) {
                    STUDIO.szene.remove(o);
                    o.geometry.dispose();
                }
                const w = aufschluss(wirt, +art);
                STUDIO.szene.add(w);
                STUDIO.wecke();
                w.userData.werk = { kind: "fels", preset: "lagerstaette-" + art, seed: 1 };
                window.__g = w;
                return w.userData.werk;
            }),
        // die Felswand der Kollisionszone (`falte`): `faltung` 0..1 aus dem Feld der Geologie → window.__g für das Blindpaar
        falte: (faltung = 1) =>
            STUDIO.buehne.engine().then((wirt) => {
                for (let o; (o = STUDIO.szene.getObjectByName("boden-falte")); ) {
                    STUDIO.szene.remove(o);
                    o.geometry.dispose();
                }
                const w = falte(wirt, +faltung);
                STUDIO.szene.add(w);
                STUDIO.wecke();
                window.__g = w;
                return stand.falte;
            }),
        // die Phase des Jahrs: eine Zahl (0 die Gleiche des Frühlings) oder ein Name aus `HANG.phasen`
        phase: (p) => STUDIO.buehne.engine().then((wirt) => phase(wirt, typeof p === "string" ? HANG.phasen[p] : p)),
        // die Lava der Bühne (`lava`): ein Guss an `LAVA_ORT`, `s` Sekunden alt
        lava: (s, ort) =>
            (gelegt || STUDIO.buehne.engine()).then(() => STUDIO.buehne.engine()).then((wirt) => lava(wirt, s, ort)),
        // DIE ZUNGE AUF DER GPU (schnee7 8.12.): die WGSL-Texte des Schnees (`_schneeZungeTexte`, Leser Halm und Panorama) roh am Gerät
        // der Bühne über n × n Orten (±r m um den Ursprung) gegen den Kern `schneeZunge` an denselben f32-Orten — die Vorprobe jedes
        // Schnitts an der Zunge: größte und mittlere Abweichung in m (Soll ≤ 0,1 m, eine Ecke des Rauschens weit daneben zeigt Meter)
        zunge: (n = 64, r = 4000) =>
            STUDIO.buehne.engine().then(async (wirt) => {
                const dev = wirt._feldZeichnerDevice();
                const W = wirt._schneeZungeTexte();
                const L = wirt._gelaende();
                const K = globalThis.__gelaendeCore;
                const N = n * n;
                const orte = new Float32Array(N * 2);
                for (let j = 0; j < n; j++)
                    for (let i = 0; i < n; i++)
                        orte.set([-r + (2 * r * i) / (n - 1), -r + (2 * r * j) / (n - 1)], (j * n + i) * 2);
                const S = globalThis.GPUBufferUsage;
                const tafel = dev.createTexture({
                    size: [512, 1],
                    format: "r8unorm",
                    usage: globalThis.GPUTextureUsage.TEXTURE_BINDING | globalThis.GPUTextureUsage.COPY_DST,
                });
                dev.queue.writeTexture({ texture: tafel }, Uint8Array.from(L.noise.perm), { bytesPerRow: 512 }, [512, 1]);
                const ein = dev.createBuffer({ size: orte.byteLength, usage: S.STORAGE | S.COPY_DST });
                dev.queue.writeBuffer(ein, 0, orte);
                const aus = dev.createBuffer({ size: N * 4, usage: S.STORAGE | S.COPY_SRC });
                const lesen = dev.createBuffer({ size: N * 4, usage: S.MAP_READ | S.COPY_DST });
                try {
                    const code = `@group(0) @binding(0) var tafelT: texture_2d<f32>;
@group(0) @binding(1) var<storage, read> orte: array<vec2<f32>>;
@group(0) @binding(2) var<storage, read_write> aus: array<f32>;
${W.perm}
${W.rausch}
${W.zunge}
@compute @workgroup_size(64)
fn haupt(@builtin(global_invocation_id) g: vec3<u32>) {
    if (g.x >= arrayLength(&aus)) { return; }
    aus[g.x] = schneeZunge(tafelT, orte[g.x]);
}`;
                    const pipe = dev.createComputePipeline({
                        layout: "auto",
                        compute: { module: dev.createShaderModule({ code }), entryPoint: "haupt" },
                    });
                    const gruppe = dev.createBindGroup({
                        layout: pipe.getBindGroupLayout(0),
                        entries: [
                            { binding: 0, resource: tafel.createView() },
                            { binding: 1, resource: { buffer: ein } },
                            { binding: 2, resource: { buffer: aus } },
                        ],
                    });
                    const enc = dev.createCommandEncoder();
                    const pass = enc.beginComputePass();
                    pass.setPipeline(pipe);
                    pass.setBindGroup(0, gruppe);
                    pass.dispatchWorkgroups(Math.ceil(N / 64));
                    pass.end();
                    enc.copyBufferToBuffer(aus, 0, lesen, 0, N * 4);
                    dev.queue.submit([enc.finish()]);
                    await lesen.mapAsync(globalThis.GPUMapMode.READ);
                    const gpu = new Float32Array(lesen.getMappedRange().slice(0));
                    lesen.unmap();
                    let max = 0,
                        summe = 0,
                        spanne = 0;
                    for (let k = 0; k < N; k++) {
                        const kern = K.schneeZunge(L, orte[2 * k], orte[2 * k + 1]);
                        const d = Math.abs(gpu[k] - kern);
                        max = Math.max(max, d);
                        summe += d;
                        spanne = Math.max(spanne, Math.abs(kern));
                    }
                    stand.zunge = { orte: N, maxM: +max.toPrecision(3), mittelM: +(summe / N).toPrecision(3), spanneM: +spanne.toFixed(1) }; // prettier-ignore
                    return stand.zunge;
                } finally {
                    for (const b of [ein, aus, lesen]) b.destroy();
                    tafel.destroy();
                }
            }),
        // DER BAKE DES PANORAMAS (schnee6 8.12.): ein Lauf des Feld-Panoramas der Welt (`_feldPanoramaRechnen`, derselbe Rechen-Pass
        // am Gerät der Bühne) über einem leeren Feld — die Vorprobe vor jedem Zug an den Fern-Faden: nach einem heißen Tausch von
        // bild-sicht backt er nach dem Gesetz von jetzt (`neu` 1, wenn die Pipeline neu entstand), ein Bruch kommt laut zurück
        bake: () =>
            STUDIO.buehne.engine().then(async (wirt) => {
                const A = wirt.constructor;
                const P = A.FELD_PASS;
                const fp = {
                    anchorX: 0,
                    anchorZ: 0,
                    U: { rMin: { value: 40 }, hMax: { value: 400 } },
                    daten: new Float32Array(P.az * P.rad * 4),
                    datenSchnee: new Float32Array(P.az * P.rad),
                };
                // was liegen bleibt: die Puffer, die das Gerät im Lauf anlegte und die am Ende nicht zerstört sind (MB)
                const dev = wirt._feldZeichnerDevice();
                const leben = new Set();
                const anlegen = dev.createBuffer;
                const GB = globalThis.GPUBuffer;
                const zerstoeren = GB.prototype.destroy;
                dev.createBuffer = function (d) {
                    const b = anlegen.call(this, d);
                    leben.add(b);
                    return b;
                };
                GB.prototype.destroy = function () {
                    leben.delete(this);
                    return zerstoeren.call(this);
                };
                const vor = wirt._feldPanoGpu;
                const t0 = performance.now();
                let werte = null;
                let fehler = 0;
                try {
                    werte = await wirt._feldPanoramaRechnen(fp, 0, 2, 0);
                } catch (_e) {
                    fehler = 1; // der Bruch steht laut im Log der Welt (`_stoffBruch` des Malens)
                } finally {
                    dev.createBuffer = anlegen;
                    GB.prototype.destroy = zerstoeren;
                }
                const ms = performance.now() - t0;
                let liegen = 0;
                for (const b of leben) liegen += b.size;
                return {
                    ms,
                    texel: werte ? werte.length / 5 : 0,
                    neu: wirt._feldPanoGpu !== vor ? 1 : 0,
                    liegenMB: liegen / 1048576,
                    fehler,
                };
            }),
    };
    AnazhHuelle.bruecke({
        welt: "gelaende",
        label: "Der Boden",
        dsl: [],
        wort: () => {},
        // DER HEISSE TAUSCH (Schöpfer 7.12.: „echtzeitentwicklung mit hotswaps“): nach dem Tausch eines Kerns oder des Stamms baut der
        // Wirt den Stoff des Bodens neu (der alte Graph trägt das alte Gesetz) und das Feld nimmt ihn — die Seite lädt nicht neu
        tausch: () =>
            STUDIO.buehne.engine().then((wirt) => {
                const m = STUDIO.szene.getObjectByName("boden-feld");
                if (!m) return;
                const alt = m.material;
                wirt.state.voxelChunkMaterial = null;
                wirt._bodenStufenK = null;
                m.material = wirt._getVoxelChunkMaterial();
                for (const name of ["boden-hang", "boden-platz"]) {
                    const h = STUDIO.szene.getObjectByName(name);
                    if (h) h.material = m.material;
                }
                if (alt !== m.material) alt.dispose();
                const f = STUDIO.szene.getObjectByName("boden-hang-fern");
                if (f) {
                    f.material.dispose();
                    f.material = fernStoff(wirt);
                }
                if (window.__bodenMoos) window.__bodenMoos.legen(); // das Beet des Waldbodens trägt die Farbe des neuen Gesetzes
                return stand.phase ? phase(wirt, stand.phase.p) : STUDIO.wecke(); // der neue Stoff liest dasselbe Band
            }),
        panorama: () => ({ THREE: window.THREE, renderer: STUDIO.buehne.renderer, scene: STUDIO.szene, kamera: STUDIO.kamera }),
    });
})();
