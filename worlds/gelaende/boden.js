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
    // `lage` (x, z) → [x, z]: die Ecken umgelegt, bevor ihre Attribute stehen (der Hang der Lava: fein unter der Zunge, weit zum Rand)
    const feld = (wirt, mitte = [0, 0], halb = FELD.halb, teilung = FELD.teilung, halbZ = halb, teilungZ = teilung, lage = null) => {
        const T = window.THREE;
        const A = wirt.constructor;
        const geo = new T.PlaneGeometry(2 * halb, 2 * halbZ, teilung, teilungZ);
        geo.rotateX(-Math.PI / 2);
        geo.translate(mitte[0], 0, mitte[1]);
        if (lage)
            for (let i = 0, P = geo.attributes.position; i < P.count; i++) {
                const [x, z] = lage(P.getX(i), P.getZ(i));
                P.setX(i, x);
                P.setZ(i, z);
            }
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
        // das Ziel des Geomorphs ist die Lage selbst: ohne `aMorphTarget` zog der Stoff jede Ecke jenseits der Stufen-Grenze nach (0,0,0)
        // (`_bodenStufenKnoten` f > 0 ab `stufeBis` um das Auge der Stufen) — ein Fleck fern der Mitte fiel zu einem Keil zusammen
        geo.setAttribute("aMorphTarget", new T.BufferAttribute(Float32Array.from(geo.attributes.position.array), 3));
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
    const AUF = Object.freeze({ x: 400, breite: 14, hoehe: 10, abstand: 16, nx: 84, ny: 60, relief: 0.7 });
    // der Bach der Bühne (C76): halber Lauf längs des Gefälles (m), Einzugsgebiet (km², die Breite liest `flussBreite`), Gefälle 0,3 %,
    // in der Mitte die Schnelle (`schnelle`, _buehneWasser): ±10 m bricht das Wasser an der Steilheit 1,2 (der Bruch des Schaums, WASSER_TRACER)
    const BACH = Object.freeze({ halbLaengs: 30, einzugKm2: 4, gefaelle: [0.0024, -0.0018], schnelle: Object.freeze({ steil: 1.2, halbLaengs: 10 }) }); // prettier-ignore
    const linLab = (r, g, b) => {
        const f = (u) => (u > 0.008856 ? Math.cbrt(u) : 7.787 * u + 16 / 116);
        const X = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047),
            Y = f(0.2126 * r + 0.7152 * g + 0.0722 * b),
            Z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
        const A = 500 * (X - Y),
            B = 200 * (Y - Z);
        return [116 * Y - 16, Math.hypot(A, B), ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360];
    };
    const aufschluss = (wirt) => {
        const T = window.THREE;
        const K = globalThis.__gelaendeCore;
        const BF = wirt.constructor.BODEN_FARBE;
        const B = K.felsBasis(BF.rock, null, null, BF.dirt);
        const waende = [];
        stand.aufschluss = [];
        for (let art = 0; art <= 4; art++) {
            const G = Object.freeze({ ...K.FELS_GEO_HEIMAT, lager: art });
            const cx = AUF.x + (art - 2) * AUF.abstand;
            const geo = new T.PlaneGeometry(AUF.breite, AUF.hoehe, AUF.nx, AUF.ny);
            const p = geo.attributes.position;
            const n = p.count;
            // die mittlere Krümmung der Wand (1/m, > 0 konvex) aus ihrer Formel: −½ Δz — der Leser ist der Rost in der Nische
            const krumm = new Float32Array(n);
            for (let i = 0; i < n; i++) {
                const x = cx + p.getX(i),
                    y = AUF.hoehe / 2 + p.getY(i);
                const a = x * 0.9 + y * 0.4,
                    b = x * 2.3 - y * 1.7;
                p.setXYZ(i, x, y, AUF.relief * (Math.sin(a) * 0.5 + Math.sin(b) * 0.25));
                krumm[i] = 0.5 * AUF.relief * (0.5 * 0.97 * Math.sin(a) + 0.25 * 8.18 * Math.sin(b));
            }
            geo.computeVertexNormals();
            const N = geo.attributes.normal;
            const farbe = new Float32Array(n * 3);
            const out = [0, 0, 0];
            const L = [],
                C = [],
                H = [];
            // der Rost (Goethit-Ocker: C* ≥ 35, h_ab 40–80°) je Fläche, in der Mulde und auf der Kuppe
            const rost = { alle: 0, mulde: 0, nm: 0, kuppe: 0, nk: 0 };
            for (let i = 0; i < n; i++) {
                const k = krumm[i];
                K.felsFarbe(B, p.getX(i), p.getY(i), p.getZ(i), N.getX(i), N.getY(i), N.getZ(i), k, 1, 0.2, 0.25, out, 0, G);
                farbe.set(out, i * 3);
                const lab = linLab(out[0], out[1], out[2]);
                L.push(lab[0]);
                C.push(lab[1]);
                H.push(lab[2]);
                const ist = lab[1] >= 35 && lab[2] >= 40 && lab[2] <= 80 ? 1 : 0;
                rost.alle += ist;
                if (k < -0.06) (rost.mulde += ist), rost.nm++;
                else if (k > 0.08) (rost.kuppe += ist), rost.nk++;
            }
            const med = (v) => +v.sort((a, b) => a - b)[v.length >> 1].toFixed(0);
            const spanne = (v) => +(v[Math.floor(v.length * 0.95)] - v[Math.floor(v.length * 0.05)]).toFixed(0);
            const pct = (a, b) => (b ? Math.round((100 * a) / b) : 0);
            stand.aufschluss.push({
                art,
                L: med(L),
                C: med(C),
                h: med(H),
                dL90: spanne(L),
                L99: +L[Math.floor(n * 0.99)].toFixed(0),
                L01: +L[Math.floor(n * 0.01)].toFixed(0),
                rost: pct(rost.alle, n),
                rostMulde: pct(rost.mulde, rost.nm),
                rostKuppe: pct(rost.kuppe, rost.nk),
                nerv: K.lagerFelsHaelt(G),
            });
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
            geo.computeBoundingSphere();
            const m = new T.Mesh(geo, wirt._getVoxelChunkMaterial());
            m.name = "boden-aufschluss";
            m.receiveShadow = true;
            waende.push(m);
        }
        return waende;
    };
    // DIE FELSWAND DER KOLLISIONSZONE (C14 platz1): EINE Wand quer zur Faltenachse, ihr Fels aus `felsGeoFalte(faltung)` — dem
    // Gesetz, das die Welt an jedem Ort mit `faltung` > 0 liest (Currie, Patnode & Trump 1962: λ ≈ 27 Bankdicken, Schenkel ≤ 60°).
    // Die harten Bänke stehen als Rippen vor (Ramsay & Huber 1987: Kompetenz-Kontrast), die Wand trägt `aStoff` 1 — das Blindpaar
    // misst sie gegen die Chevron-Falten im Foto. Sicht: falte=600,25,105>600,25,0 · `falte("heimat")` die Kalk-Plattform (das Vorher)
    // Der Körper der Wand ist `felsWandZ` des Kerns (Rippe, Kehle, Scholle, Rinne) — die Wand liest ihn, sie rechnet keinen eigenen.
    // die Höhe der Küstenwand des Entwurfs (felswand: 29,9 E bei 1 E = 1 m), die Zeilen tragen dieselbe Kante wie die Spalten (0,3 m)
    // Das Netz läuft vom Grund vor der Wand (`grund` m, flach) über die Wand (`hoehe` − Rücken) in den Rücken (Radius `ruecken`):
    // der Kopf der Wand biegt nach hinten in die Fläche, keine Kante (die Küstenwand des Entwurfs endet oben als runder Rücken)
    const FALTE = Object.freeze({ nx: 320, ny: 320 });
    // der Kasten des Entwurfs (felswand `buehne.json`: Werk 79,4 × 29,9 × 63,3 um −2,2 14,4 −4,85) und seine Drehung in die Bühne:
    // x_Bühne = xw − x_Entwurf, z_Bühne = zw − z_Entwurf, y + yw (die Kamera des Entwurfs fällt auf die der Bühne), Profil-Schritt dz
    const FALTE_ENTWURF = Object.freeze({ x0: -41.9, x1: 37.5, z0: -36.5, z1: 26.8, xw: 597.7, zw: -7.38, yw: -0.12, dz: 0.1 }); // prettier-ignore
    // DER ORT DER WAND (C14): die Wand des Studios ist die Wand eines ECHTEN Orts des Planeten der Welt — `art` „orogen“ (die
    // Turbidit-Folge des aktiven Orogens, gefaltet) oder „kraton“ (der Tafel-Sandstein, flach). Der Kern sucht ihn (`ortGestein` auf
    // `planetPunkt`, 2°-Raster, der nächste Land-Ort zum Anker der Heimat), die Frage des Orts (dieselben Griffe wie der Faden der Reise,
    // `planetOrtAuftrag`) trägt sein Gestein, und die Geologie ist `felsGeologie` auf dem Erbgut, das die Reise dort gebiert
    // (`ortErbgut`, stamm `_reiseSaat`) — keine Hand-Zahl. Der Schnitt der Bühne steht quer zur Faltenachse (Fall 0), wie das Kliff
    // von Millook Haven die Chevrons schneidet. → { G, ort }
    const ORT_ZIEL = Object.freeze({ orogen: 1, kraton: 6 });
    const _ortJe = new Map();
    const ortWand = (wirt, art) => {
        const K = globalThis.__gelaendeCore;
        const P = globalThis.__planetCore;
        const ziel = ORT_ZIEL[art];
        if (!ziel) throw new Error(`falte: der Ort „${art}“ ist keine Zone (orogen | kraton)`);
        const samen = wirt._planetSamen();
        const schl = samen + "|" + art;
        if (_ortJe.has(schl)) return _ortJe.get(schl);
        const RAD = Math.PI / 180;
        const w = Promise.resolve()
            .then(() => {
                const plan = P.planetPlan(samen, P.PLANET_ERDE);
                const S = P.planetScheibe(plan, 0);
                const a = P.planetAnker(plan, 0, K.ortGesetz()); // der Anker der Heimat (der Faden `planet-anker` rechnet dasselbe)
                const p = {};
                let best = null;
                for (let b = -70; b <= 70; b += 2)
                    for (let l = -180; l < 180; l += 2) {
                        P.planetPunkt(S, b * RAD, l * RAD, 16, p);
                        if (!(p.hoeheM > 0) || K.ortGestein(p, plan.schollen[8 * p.scholle + 4]) !== ziel) continue;
                        const c = Math.sin(a.breite) * Math.sin(b * RAD) + Math.cos(a.breite) * Math.cos(b * RAD) * Math.cos(l * RAD - a.laenge); // prettier-ignore
                        const d = Math.acos(Math.max(-1, Math.min(1, c)));
                        if (!best || d < best.d) best = { d, breite: b, laenge: l };
                    }
                if (!best) throw new Error(`falte: der Planet ${samen} trägt keinen Land-Ort der Zone ${art}`);
                // die Frage des Orts mit denselben Griffen wie der Faden der Reise (voxel-worker `planetOrtAuftrag`): planetOrt, die
                // Probe des Punkts, das Gestein und das Groß-Feld — der Planet-Faden steht in der Bühne nicht (er brach dort beim Wecken)
                const bR = best.breite * RAD, lR = best.laenge * RAD;
                const og = P.planetOrt(S, bR, lR, K.ortGesetz(), undefined, plan);
                P.planetPunkt(S, bR, lR, 16, p);
                const lager = P.planetLagerstaette(plan, bR, lR, 0);
                const o = { land: p.hoeheM > 0, orogenAktiv: p.orogenAktiv, orogenStaerke: p.orogenStaerke, krusteAlterMa: og.krusteAlterMa, gross: P.planetGrossFeld(S, bR, lR, og.stauchung), delta: { wildnis: Object.assign({}, og.delta.wildnis, { lager: lager.fels, gestein: K.ortGestein(p, og.krusteAlterMa) }) } }; // prettier-ignore
                o.zonen = K.wandZonen(samen, 4); // die Zahl der Zeile C14 an derselben Saat (gelaende-core `wandZonen`, Nerv `wandZonenHaelt`)
                return [best, o];
            })
            .then(([best, o]) => {
                if (o.delta.wildnis.gestein !== ziel)
                    throw new Error(`falte: der Ort ${best.breite} ${best.laenge} trägt Gestein ${o.delta.wildnis.gestein}, nicht ${ziel}`); // prettier-ignore
                const erbgut = K.erbgutNormal(K.ortErbgut(K.erbgutNormal(wirt._gelaende().erbgut), o.delta.wildnis, o.gross)); // prettier-ignore
                const G = Object.freeze(Object.assign({}, K.felsGeologie({ erbgut: { terme: erbgut } }), { cs: 1, sn: 0 })); // prettier-ignore
                if (G.gestein !== ziel) throw new Error(`falte: das Erbgut des Orts trägt Gestein ${G.gestein}, nicht ${ziel} (felsGeologie)`); // prettier-ignore
                const ort = { art, breite: best.breite, laenge: best.laenge, km: Math.round((best.d * 6371)), land: o.land, orogenAktiv: o.orogenAktiv, orogenStaerke: +o.orogenStaerke.toFixed(2), krusteAlterMa: Math.round(o.krusteAlterMa), faltung: +(o.delta.wildnis.faltung || 0).toFixed(3), gestein: o.delta.wildnis.gestein, zonen: `Kollision ${o.zonen.kollision.pct} %/${o.zonen.kollision.n} Kraton ${o.zonen.kraton.pct} %/${o.zonen.kraton.n} Naht ${o.zonen.naht.pct} %/${o.zonen.naht.n} Nerv ${K.wandZonenHaelt(o.zonen) || "still"}` }; // prettier-ignore
                return { G, ort };
            });
        _ortJe.set(schl, w);
        w.catch(() => _ortJe.get(schl) === w && _ortJe.delete(schl));
        return w;
    };
    // DIE HALDE AM FUSS (C14): die Blöcke vor der Wand sind die Kluft-Körper der Wand selbst — das Netz der Klüfte von `wandKoerper`
    // (Stufe T aus der Bank, Abstand J = T / kluftIndex, Narr & Suppe 1991) legt die Zellen, je Zelle ein kantiger Block (Kante
    // 0,35 … 0,75 J, Höhe 0,5 … 0,9 seiner Kante, gedreht) mit der Deckung, die bis zum Schatten der Wand fällt (Evans & Hungr 1993:
    // Schattenwinkel 27,5°, `SCHUTT_FAECHER.schatten` — der Schutt reicht H / tan 27,5° vor den Fuß). Zwischen den Blöcken liegt
    // das Korn des Gerölls (`schuttKorn`, FELS.geroell). Die DECKUNG `w` je Zelle ist das Gesetz des Entwurfs (`blockDeckung`).
    // → die Höhe des Blocks über dem Grund (m), 0 auf dem Grund
    // DAS BLOCKFELD (C14; Gesetz des Entwurfs felswand, Schicht Schutt/Geröll): auf der Halde liegt je Zelle mit 0,85 ein Block, vor
    // dem Fuß fällt die Deckung mit dem Abstand ze < 0 (m) über die Reichweite 5 + 0,25 H der Wand (Kirkby & Statham 1975: der grobe
    // Block rollt am weitesten), höchstens 0,5, hinter dem Fuß keiner; an der Küste 1,4-fach. → Wahrscheinlichkeit je Zelle
    const blockDeckung = (halde, ze, H, meer) =>
        halde ? 0.85 : ze > 1 ? 0 : Math.min(0.5, (0.004 + 0.14 * Math.exp(ze / (5 + 0.25 * H))) * (meer ? 1.4 : 1)); // prettier-ignore
    // DER BLOCK DES BLOCKFELDS (Gesetz des Entwurfs `zellMass`): je Zelle (Kante 1,25 Bank-Median, nie feiner als das Netz) die Dicke
    // t der Bank (lognormal um `bankMedian`, Streuung `bankStreuung`), die Breite t / `kluftIndex` · e^(0,35 g), die Länge b · (1,2 … 2,2),
    // vergröbert mit der Fall-Sortierung (Halde 0,8 + 0,9 u über 2 … 8 + Haldenhöhe m, Vorland 1 + 2,2 u³; Kirkby & Statham 1975);
    // ein Block, den das Netz nicht auflöst (Länge < 2 Kanten, Nyquist), bleibt Korn. → die Höhe über dem Grund (m), 0 auf dem Grund
    const haldeBlock = (K, pE, dE, xd, ze, halde, fuss) => {
        const g = Math.max(1.25 * pE.bankMedian, fuss),
            ix0 = Math.floor(xd / g),
            iz0 = Math.floor(ze / g);
        const Z = (i, j, k) => K.ZAHL.zufall(K.FELS_SAAT, i, j, 97 + k);
        const gauss = (i, j, k) => Math.sqrt(-2 * Math.log(Math.max(1e-9, Z(i, j, k)))) * Math.cos(6.2832 * Z(i, j, k + 1));
        let hoch = 0;
        for (let i = ix0 - 3; i <= ix0 + 3; i++)
            for (let j = iz0 - 3; j <= iz0 + 3; j++) {
                const zc = (j + Z(i, j, 1)) * g;
                if (!(Z(i, j, 0) < blockDeckung(halde, zc, dE.hoehe, dE.meer))) continue;
                const t = pE.bankMedian * Math.exp(pE.bankStreuung * gauss(i, j, 2));
                const s0 = Math.min(1, Math.max(0, (zc - 2) / (-8 - dE.schuttHoehe - 2)));
                const gross = halde ? 0.8 + 0.9 * s0 * s0 * (3 - 2 * s0) * Z(i, j, 4) : 1 + 2.2 * Z(i, j, 4) ** 3;
                const b = (t / pE.kluftIndex) * Math.exp(0.35 * gauss(i, j, 5)) * gross,
                    a = b * (1.2 + Z(i, j, 7)),
                    c = halde ? t * gross : Math.max(t * gross, 0.45 * b);
                if (a < 3 * fuss || b < 2 * fuss) continue; // eine Kante mit Dach braucht drei Netz-Kanten, sonst steht ein Kegel
                const r = Z(i, j, 8) * Math.PI,
                    u0 = xd - (i + Z(i, j, 9)) * g,
                    v0 = ze - zc;
                const u = (u0 * Math.cos(r) + v0 * Math.sin(r)) / (0.5 * a),
                    v = (v0 * Math.cos(r) - u0 * Math.sin(r)) / (0.5 * b);
                const q = u ** 6 + v ** 6;
                // der Block ruht eingesunken: sein Kern liegt 0,28 c über dem Grund (Entwurf `ruhe`), das Dach also 0,78 c
                if (q < 1) hoch = Math.max(hoch, 0.78 * c * Math.pow(1 - q, 1 / 6) * (1 + 0.15 * (u * (Z(i, j, 10) - 0.5) + v * (Z(i, j, 11) - 0.5)))); // prettier-ignore
            }
        return hoch;
    };
    const falte = (wirt, G, preset, ort) => {
        const T = window.THREE;
        const K = globalThis.__gelaendeCore;
        const BF = wirt.constructor.BODEN_FARBE;
        const faltung = ort ? ort.faltung : 0;
        const B = K.felsBasisGestein(G, K.felsBasis(BF.rock, null, null, BF.dirt)); // der Grundton des Gesteins (Rinde, frische Bank, weiche Lage)
        // DIE GROSSFORM IST DAS GESETZ DES ENTWURFS (C14): Vorland, Wand (Böschung aus `wandNeigung` und Abtrag), Schulter 40°,
        // Hochfläche, der Kamm mit dem Kap, die Rinnen und die Halde (Schuttwinkel 36°, Höhe aus Abtrag, Frost und Alter) rechnet
        // `FELSWAND.gelaende` des Kerns aus der Zeile des Gesteins (`szene` → `derive`) — keine Form nach Auge. Der Entwurf blickt
        // nach +z, die Bühne nach −z: x und z drehen um 180° (`ENTWURF.x0`, `z0`), der Ausschnitt ist der Kasten des Entwurfs.
        const FW = K.FELSWAND;
        const pE = FW.szene({ gestein: Math.max(0, (G.gestein || 1) - 1) }),
            dE = FW.derive(pE),
            GE = FW.gelaende(pE, dE);
        const E = FALTE_ENTWURF;
        const geo = new T.PlaneGeometry(E.x1 - E.x0, E.z1 - E.z0, FALTE.nx, FALTE.ny);
        const p = geo.attributes.position;
        const n = p.count;
        const krumm = new Float32Array(n);
        const block = new Uint8Array(n);
        const decke = new Uint8Array(n); // 1 Halde, 2 Kies, 3 Boden
        const teil = { bank: 0, hart: 0 };
        // die Kante des Netzes (m): Körper und Farbe tragen nur, was sie auflöst (C14, Nyquist)
        const fuss = (E.x1 - E.x0) / FALTE.nx;
        let lo = Infinity,
            hi = -Infinity,
            hart = 0,
            bloecke = 0;
        // je Spalte das Profil des Entwurfs fein (E.dz), die Zeilen des Netzes gleichabständig auf seiner Bogenlänge: die steile
        // Wand trägt so viele Ecken wie das flache Vorland
        const mz = Math.ceil((E.z1 - E.z0) / E.dz) + 1;
        const zs = new Float32Array(mz),
            ys = new Float32Array(mz),
            fl = new Uint8Array(mz),
            bo = new Float64Array(mz);
        for (let c = 0; c <= FALTE.nx; c++) {
            const xd = E.x1 - (c * (E.x1 - E.x0)) / FALTE.nx;
            const sp = GE.spalte(xd);
            for (let k = 0; k < mz; k++) {
                const zd = E.z0 + k * E.dz;
                zs[k] = zd;
                ys[k] = sp.decke(zd, sp.fels(zd));
                fl[k] = GE.schutt ? 1 : GE.kies ? 2 : GE.boden > 0.5 ? 3 : 0;
                bo[k] = k ? bo[k - 1] + Math.hypot(E.dz, ys[k] - ys[k - 1]) : 0;
            }
            const L = bo[mz - 1];
            let k = 0;
            for (let r = FALTE.ny; r >= 0; r--) {
                const t = (L * (FALTE.ny - r)) / FALTE.ny;
                while (k < mz - 2 && bo[k + 1] < t) k++;
                const f = Math.min(1, Math.max(0, (t - bo[k]) / (bo[k + 1] - bo[k] || 1)));
                const zd = zs[k] + f * (zs[k + 1] - zs[k]),
                    yd = ys[k] + f * (ys[k + 1] - ys[k]);
                const i = r * (FALTE.nx + 1) + c;
                const x = E.xw - xd,
                    z = E.zw - zd;
                let y = yd + E.yw,
                    zv = z;
                decke[i] = fl[f < 0.5 ? k : k + 1];
                if (decke[i]) {
                    // die Halde und das Vorland des Entwurfs tragen die Blöcke der Kluft-Körper der Wand (das Blockfeld)
                    const hb = haldeBlock(K, pE, dE, xd, (zd - sp.k) / sp.q, decke[i] === 1, fuss);
                    if (hb > 0) (block[i] = 1), bloecke++, (y += hb);
                } else if (!decke[i]) {
                    // DIE BANK IST DIE FALTE (C14): die harte Bank steht vor, die weiche ist ausgeräumt, das Paket tritt als Ganzes
                    // vor oder zurück — das Gesetz der Anwitterung des Entwurfs (`FELSWAND.derive` vorHart, zurueckWeich, paketVor;
                    // Sunamura 1992: die kompetente Lage steht > 0,05 m vor der weichen) auf der Härte der Bank-Folge, gefaltet in der
                    // Lage des Kerns (`bankYO`). Wo das Netz die Bank nicht trägt, steht ihr Erwartungswert (die Ziehung des Entwurfs
                    // 0,35 + 0,65 u → 0,675, 0,6 + 0,4 u → 0,8) und das Paket. Der Versatz steht senkrecht zur Großform an den Ecken,
                    // die das Netz ohnehin setzt: der Chevron ist Relief, nicht Farbe, 0 neue Dreiecke.
                    const dz = K.felsWandZ(G, x, y, z, teil, fuss);
                    if (dz < lo) lo = dz;
                    if (dz > hi) hi = dz;
                    hart += teil.hart;
                    const h = teil.hart;
                    const dl = h * dE.vorHart * 0.675 - (1 - h) * dE.zurueckWeich * 0.8 + dE.paketVor * Math.max(-1, Math.min(1, 2 * h - 1)); // prettier-ignore
                    const s = (ys[k + 1] - ys[k]) / E.dz,
                        nq = 1 / Math.hypot(1, s);
                    y += dl * nq;
                    zv = z + dl * s * nq;
                    krumm[i] = 4 * teil.bank; // die Rippe ist konvex, die Kehle konkav — die Farbe liest die Krümmung
                }
                p.setXYZ(i, x, y, zv);
            }
        }
        geo.computeVertexNormals();
        const N = geo.attributes.normal;
        const farbe = new Float32Array(n * 3);
        const out = [0, 0, 0];
        for (let i = 0; i < n; i++) {
            K.felsFarbe(B, p.getX(i), p.getY(i), p.getZ(i), N.getX(i), N.getY(i), N.getZ(i), krumm[i], 1, 0, fuss, out, 0, G);
            // zwischen den Blöcken und auf dem Kies das Korn des Gerölls (die Helligkeit des Schutts der Welt, `schuttKorn`)
            if ((decke[i] === 1 && !block[i]) || decke[i] === 2) {
                const k = K.schuttKorn(K.ZAHL, p.getX(i), p.getZ(i));
                out[0] *= k;
                out[1] *= k;
                out[2] *= k;
            }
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
        // die Wahl nennt Ort und Geologie im Bogen der Reihe (Gestein, λ, Amplitude) — das Bild trägt, woraus es gerechnet ist
        const wahl = `${preset} ${ort ? ort.breite + "°/" + ort.laenge + "° " : ""}g${G.gestein || 0} λ${G.k ? ((2 * Math.PI) / G.k).toFixed(1) : 0} a${G.amp.toFixed(1)}${ort ? " · " + ort.zonen : ""}`; // prettier-ignore
        m.userData.werk = { kind: "felswand", preset: wahl, seed: ort ? Math.round(ort.breite * 1000 + ort.laenge) : 0 };
        m.userData.sicht = { ort: [E.xw - -9.66, 2.66 + E.yw, E.zw - -32.12], ziel: [E.xw - 2.22, 8.65 + E.yw, E.zw - -5.54], fov: 40 }; // die Kamera des Entwurfs (buehne.json), gedreht
        const rE = FW.GESTEIN[pE.gestein];
        stand.falte = { ort, faltung, lambda: G.k ? +((2 * Math.PI) / G.k).toFixed(1) : 0, amp: +G.amp.toFixed(1), relief: +(hi - lo).toFixed(2), sand: +(hart / n).toFixed(2), gestein: G.gestein || 0, bloecke: +(bloecke / n).toFixed(3), hoehe: +dE.hoehe.toFixed(1), halde: +dE.schuttHoehe.toFixed(1), rinde: +K.felsAnwitterung(rE, pE.alter).deckung.toFixed(2), nerv: K.faltungHaelt(G) || K.felsWandHaelt(lo, hi) || K.anwitterungHaelt(rE, K.felsAnwitterung(rE, pE.alter)) || (G.gestein ? null : K.felsSandHaelt(hart / n)) }; // prettier-ignore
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
    const LAVA_ZEH_HALB = 0.6; // halbe Zehenlänge (m), Crown & Baloga 1999: 101 cm Mittel aus 445 Zehen, der Zeh im Foto 1,2 m
    const lava = (wirt, s, ort) => {
        if (ort) LAVA_ORT = Object.freeze({ ...LAVA_HEIM, ...ort });
        const wk = wirt._wegeKarteEnsure();
        const cs = wirt.constructor.LIFE_FIELD.cell;
        const [lx, lz] = [Math.floor(LAVA_ORT.x / cs), Math.floor(LAVA_ORT.z / cs)];
        const alter = Math.max(0, +s || 0);
        // (C8 platz5) der Guss mit Rate und Dauer (`ort.rate` m³/s, `ort.dauer` s, `ort.hang`): sein Strom trägt den
        // Inflationsriss der Welt (`_lavaFlaeche` → die Riss-Schicht → `_lavaKruste`) und hebt den Zeh um die Hebung (Hon 1994)
        const strom = LAVA_ORT.rate > 0 ? { Q: +LAVA_ORT.rate, tau: +LAVA_ORT.dauer || 7200, hang: +LAVA_ORT.hang || 0 } : null;
        // DIE ZUNGE (C8 platz5, gelaende-core `lavaZunge`): der Guss mit Rate läuft hangab (`ort.richtung`, im Studio die Ebene
        // ohne Gefälle) so breit wie seine Rinne mit Levées und so lang wie L(t) — seine Zellen tragen den Weg der Front
        const Gk = globalThis.__gelaendeCore;
        const sz = strom && Gk.lavaStrom(strom, alter);
        // (C8 platz5) der Werktisch der Zunge ist ein HANG mit Mulden (Gefälle `ort.hang` längs `richtung`, 2 m Wellen über
        // 40 × 60 m): auf der Ebene wäre die Zunge ein Lineal, am Hang biegt der steilste Abstieg (O'Callaghan & Mark 1984)
        const [rx, rz] = LAVA_ORT.richtung || [0, 1];
        const hangH = (x, z) => -(strom ? strom.hang : 0) * (rx * x + rz * z) + 2 * Math.sin(x / 40) * Math.sin(z / 60);
        const zg = sz && Gk.lavaZunge(Gk.lavaZungeBahn(hangH, LAVA_ORT.x, LAVA_ORT.z, sz, [rx, rz]), sz, cs);
        const zelle = (cx, cz) => {
            const weg = zg ? zg.zellen.get(cx + "," + cz) : cx === lx && cz === lz ? 0 : undefined;
            if (weg === undefined) return null;
            const asche = Math.max(0, alter - (zg ? Gk.lavaStromAnkunft(sz, weg) : 0));
            const rinne = zg ? { s: sz, t: alter, ort: zg.ort } : null;
            // `umriss` wie die Zelle der Welt (`_lavaJeZelle`): der Rand der Zunge ist ihre Front, nie die Kante der Zelle — ohne ihn
            // mischte `_brandNarbeFn` die fehlende Nachbarzelle als 0, die Glut der jungen Zunge stand als Rechteck am Schlot
            return { asche, busch: LAVA_ORT.luftC, wald: 0, strom, front: zg ? zg.front : undefined, umriss: !!zg, rinne };
        };
        let aus = 0;
        for (const stufe of wk.stufen) {
            stufe.kronen.lava.fill(0);
            stufe.kronen.glut.fill(0);
            stufe.kronen.riss.fill(0);
            // jeder Ort der Bahn trägt die Reichweite seines Saums wie in der Welt (`_lavaZungen`: halb + Saum + saumM)
            const r = zg ? zg.halb + zg.saum + Gk.LAVA_ZUNGE.saumM : 0;
            const orte = zg ? zg.orte.map((o) => ({ x: o.x, z: o.z, r })) : [];
            wirt._deckeStufeMalen(stufe, [LAVA_ORT, ...orte], (st, x0, z0, x1, z1) => {
                aus = Math.max(aus, wirt._lavaFlaeche(st, x0, z0, x1, z1, zelle));
            });
            wirt._kronenHoch(stufe, Infinity);
        }
        const st = { stein: wirt._stoff("stein") };
        const G = globalThis.__gelaendeCore;
        const L = G.lava(alter, false, LAVA_ORT.luftC, st, G.LAVA.dicke, strom);
        const H = G.lavaGegenHon(st);
        const S = G.lavaStrom(strom, alter);
        stand.lava = { s: alter, ort: [LAVA_ORT.x, LAVA_ORT.z, LAVA_ORT.luftC], warm: +wirt._lavaWarmAt(LAVA_ORT.x, LAVA_ORT.z).toFixed(3), gemalt: aus, haut: +L.temperatur.toFixed(0), riss: +L.riss.toFixed(0), kruste: +L.kruste.toFixed(4), glut: +L.glut.toFixed(3), rissGlut: +L.rissGlut.toFixed(3), honAbwPct: +H.abwPct.toFixed(1), glutEndeS: +H.glutEndeS.toFixed(0), strom: S && { W: +S.W.toFixed(2), d: +S.d.toFixed(2), L: +S.L.toFixed(0), hebung: +S.dh.toFixed(3), rissCm: +(S.w * 100).toFixed(1), gespeist: S.gespeist } }; // prettier-ignore
        // DER FLECK DER LAVA ALS WERK DER REIHE (C8 platz7): EIN Zeh im Mass des Fotos, Chunk-Stoff um den Guss, 2 mm über dem Feld —
        // window.__g mit userData.werk, damit die eingepasste Reihe die Glut neben dem Foto im selben Massstab misst (ein 3-m-Fleck
        // rahmte 8,7 m Boden gegen ~1 m im Foto). Crown & Baloga 1999 (Bull Volcanol 61:288, 445 Zehen Mauna Ulu): 101 × 74 cm
        for (let o; (o = STUDIO.szene.getObjectByName("boden-lava")); ) {
            STUDIO.szene.remove(o);
            o.geometry.dispose();
            if (o.material.userData.zehTex) {
                o.material.userData.zehTex.dispose();
                o.material.dispose();
            }
        }
        const ZEH = [LAVA_ORT.x, LAVA_ORT.z];
        const fleck = feld(wirt, ZEH, LAVA_ZEH_HALB, 72);
        fleck.name = "boden-lava";
        fleck.position.y = 0.004;
        // (C8) der Körper des Zehs: Höhe und Normale je Ecke aus dem Lobus der Fließgrenze im Kern (Hulme 1974), 0,505 m lang in der
        // Fließrichtung (z) × 0,37 m. Die Ecken liegen auf Ringen um den Zeh (Shirley & Chiu 1997, die konzentrische Abbildung des
        // Quadrats auf die Scheibe): Ring 32 von 36 ist der Rand des Lobus — der Saum folgt der Ellipse statt der Treppe des Gitters.
        // Der Nerv lavaLobusHaelt hält jede gesetzte Höhe, ein Bruch meldet sich mit Ort und Wert.
        const K = globalThis.__gelaendeCore, P = fleck.geometry.attributes.position, N = fleck.geometry.attributes.normal;
        const NZ = fleck.geometry.attributes.aNormalZiel, LB = 0.37, RING = 36 / 32;
        for (let i = 0; i < P.count; i++) {
            const [a, b] = [(P.getX(i) - ZEH[0]) / LAVA_ZEH_HALB, (P.getZ(i) - ZEH[1]) / LAVA_ZEH_HALB];
            const [r, f] = Math.abs(a) > Math.abs(b) ? [a, (Math.PI / 4) * (b / a)] : [b, b ? Math.PI / 2 - (Math.PI / 4) * (a / b) : 0]; // prettier-ignore
            const [u, v] = [r * Math.cos(f) * RING * LB, r * Math.sin(f) * RING * LAVA_ZEH_HALB];
            const l = K.lavaLobus(v, u, LAVA_ZEH_HALB, LB);
            const riss = K.lavaLobusHaelt(l.h, LB);
            if (riss && typeof wirt._bruchMelden === "function") wirt._bruchMelden("gelaende/boden lava " + i, riss);
            P.setXYZ(i, ZEH[0] + u, P.getY(i) + l.h + (S ? S.dh : 0), ZEH[1] + v);
            N.setXYZ(i, l.nz, l.ny, l.nx);
            if (NZ) NZ.setXYZ(i, l.nz, l.ny, l.nx);
        }
        P.needsUpdate = N.needsUpdate = true;
        if (NZ) NZ.needsUpdate = true;
        fleck.geometry.computeBoundingSphere();
        // `aStoff` 1: der ganze Fleck ist Stoff der Lava — das Blindpaar (`--stoff`) misst ihn gegen das Rechteck im Foto
        const nF = fleck.geometry.attributes.position.count;
        fleck.geometry.setAttribute("aStoff", new window.THREE.BufferAttribute(new Float32Array(nF).fill(1), 1));
        fleck.userData.werk = { kind: "lava", preset: "pahoehoe", seed: Math.round(alter) };
        // am Hang trägt die Zunge ihre Zehen selbst (der Leib des Hangs): kein Fleck als Scheibe am Schlot
        if (!(zg && strom.hang > 0)) {
            // DIE HAUT DES ZEHS (C8 platz5): je 1,3 mm das Alter der Haut nach dem Gesetz des Entwurfs (gelaende-core `lavaHaut`:
            // Platten `VULKAN.voronoi2`, Nachreißen `VULKAN.bruchGroesse`, Fuge aMitte), 0 m an der Stirn (+z) bis 0,64 m dahinter,
            // daraus die Temperatur der Oberfläche (`VULKAN.oberflaechenTemp`, die Tafel `VULKAN.glutTabelle`) als `kalt` =
            // 1/t0 − 1/T — die Glut zeichnet derselbe Schirm wie die Welt (`_lavaGlutNode`: Planck × CIE 1931 je Kanal), das Glas
            // der frischen Haut ist das des Entwurfs (Sideromelan 0,034). Bis hier trug der Zeh den Stoff des Bodens, 1,4 m je Zelle.
            const TH = window.THREE, TSL = TH.TSL, VK = K.VULKAN;
            if (!TH.MeshStandardNodeMaterial || typeof wirt._lavaGlutNode !== "function")
                throw new Error("boden lava: der Stoff des Zehs fehlt (MeshStandardNodeMaterial, _lavaGlutNode)");
            const [HX, HZ, NX, NZ2] = [LB * RING, LAVA_ZEH_HALB * RING, 640, 1024];
            const tafel = VK.glutTabelle(VK.werte()), t0K = K.LAVA.ausbruch, lgS = (VK.LUT_N - 1) / (VK.LUT_LG1 - VK.LUT_LG0);
            const tK = (lg) => {
                const u = Math.min(VK.LUT_N - 1.001, Math.max(0, (lg - VK.LUT_LG0) * lgS)), i = Math.floor(u);
                return tafel[i * 4 + 3] + (tafel[i * 4 + 7] - tafel[i * 4 + 3]) * (u - i) + 273.15;
            };
            const kd = new Uint16Array(NX * NZ2 * 4), hf = TH.DataUtils.toHalfFloat;
            for (let j = 0; j < NZ2; j++)
                for (let i = 0; i < NX; i++) {
                    const [x, z] = [(((i + 0.5) / NX) * 2 - 1) * HX, (((j + 0.5) / NZ2) * 2 - 1) * HZ];
                    const h = K.lavaHaut(x, z, alter, Math.max(0, LAVA_ZEH_HALB - z));
                    const k = (j * NX + i) * 4;
                    [kd[k], kd[k + 1], kd[k + 3]] = [hf((1 / t0K - 1 / tK(Math.log10(h.alter))) * 1e4), hf(h.fuge), hf(1)];
                }
            const kTex = new TH.DataTexture(kd, NX, NZ2, TH.RGBAFormat, TH.HalfFloatType);
            kTex.magFilter = kTex.minFilter = TH.LinearFilter;
            kTex.needsUpdate = true;
            const uvZ = TSL.positionWorld.xz.sub(TSL.vec2(ZEH[0] - HX, ZEH[1] - HZ)).div(TSL.vec2(2 * HX, 2 * HZ));
            const zm = new TH.MeshStandardNodeMaterial({ roughness: 0.3, metalness: 0 });
            zm.colorNode = TSL.vec3(0.034, 0.033, 0.036);
            zm.emissiveNode = wirt._lavaGlutNode(TSL, TSL.texture(kTex, uvZ).x.mul(1e-4));
            zm.userData.zehTex = kTex;
            fleck.material = zm;
            STUDIO.szene.add(fleck);
            window.__g = fleck;
        } else fleck.geometry.dispose();
        // (C8 platz5) DIE GEHOBENE DECKE: über dem gespeisten Guss steigt die Decke in der Monokline am Rand um die Hebung (Hon et
        // al. 1994, GSA Bull. 106:351: steile Monoklinen, die Kruste klafft dort) — EIN Feld über der Zelle, je Ecke h = Δh ·
        // smoothstep(0,1, 0,9, m) des Rands der Narbe, dieselbe Höhenlinie, auf der `_lavaKruste` die Kluft zeichnet
        for (let o; (o = STUDIO.szene.getObjectByName("boden-lava-decke")); ) {
            STUDIO.szene.remove(o);
            o.geometry.dispose();
        }
        // am Hang trägt der Hang selbst die Hebung (sein Leib): kein Feld der Decke über der Schlot-Zelle
        if (S && S.dh > 0 && !(zg && strom.hang > 0)) {
            const rand = wirt._brandNarbeFn(zelle);
            // außerhalb der Decke sinkt das Feld 5 cm unter den Grund (es deckt nur die Lava)
            const sm = (t) => ((t = Math.min(1, Math.max(0, (t - 0.1) / 0.8))), t * t * (3 - 2 * t));
            const hAt = (x, z) => ((x = rand(x, z)), x && x.m > 0 ? S.dh * sm(x.m) : -0.05);
            const dk = feld(wirt, [(lx + 0.5) * cs, (lz + 0.5) * cs], cs, 128);
            dk.name = "boden-lava-decke";
            dk.position.y = 0.003;
            const [DP, DN, DZ] = ["position", "normal", "aNormalZiel"].map((k) => dk.geometry.attributes[k]);
            for (let i = 0; i < DP.count; i++) {
                const [x, z] = [DP.getX(i), DP.getZ(i)];
                const [gx, gz] = [(hAt(x + 0.1, z) - hAt(x - 0.1, z)) / 0.2, (hAt(x, z + 0.1) - hAt(x, z - 0.1)) / 0.2];
                const l = Math.hypot(gx, 1, gz);
                DP.setY(i, hAt(x, z));
                DN.setXYZ(i, -gx / l, 1 / l, -gz / l);
                if (DZ) DZ.setXYZ(i, -gx / l, 1 / l, -gz / l);
            }
            DP.needsUpdate = DN.needsUpdate = true;
            if (DZ) DZ.needsUpdate = true;
            dk.geometry.computeBoundingSphere();
            STUDIO.szene.add(dk);
            stand.lava.decke = { hMax: +S.dh.toFixed(3), ecken: DP.count };
        }
        // (C8 platz5) DER HANG UNTER DER ZUNGE: das Gefälle `hangH` als Körper (Chunk-Stoff, Netz 0,5 × 1 m) von 15 m über dem Schlot
        // bis 25 m unter der Front, ±30 m quer, sein tiefster Punkt 0,2 m über dem Feld der Bühne — die Zunge liegt sichtbar AM Hang,
        // die Kamera sieht sie schräg von unten entlang der Rinne (Koordinator 15.12.: „auf der Ebene ist die Zunge ein Lineal“)
        for (let o; (o = STUDIO.szene.getObjectByName("boden-lava-hang")); ) {
            STUDIO.szene.remove(o);
            o.geometry.dispose();
        }
        // der Hang ersetzt den Grund der Bühne ganz: Feld, Platz und Hang der Bühne ruhen, solange er steht — bis hier lag der
        // Platz (y ≈ 3 m) über dem Fuß des Hangs und deckte die Stirn der Zunge mit einer grauen Fläche samt Weg (Zeh-Sicht)
        for (const name of ["boden-feld", "boden-platz", "boden-hang", "boden-hang-fern", "boden-bach", "boden-see", "boden-graben", "boden-aufschluss"]) // prettier-ignore
            for (const o of STUDIO.szene.children) if (o.name === name) o.visible = !(zg && strom.hang > 0);
        if (zg && strom.hang > 0) {
            const b = zg.b;
            const iF = Math.min(b.length / 2 - 1, Math.round(zg.L / Math.hypot(b[2] - b[0], b[3] - b[1])));
            const F = [b[2 * iF], b[2 * iF + 1]];
            // der Hang IST der Boden der Bühne (Koordinator 15.12.: „keine Platte darüber“): sein Kern trägt die GANZE Zunge — von 15 m
            // über dem Schlot bis 25 m unter der Front, quer ±30 m um ihre Mitte, 0,5 × 1 m —, sein Rand wächst je Seite in 40 Schritten
            // quadratisch bis 800 m hinaus, wo die Luft der Welt ihn trägt; keine Kante steht im Bild
            let [z0, xs] = [F[1], 0];
            for (let i = 0; i <= iF; i++) ((z0 = Math.min(z0, b[2 * i + 1])), (xs += b[2 * i]));
            const [mx, z1] = [xs / (iF + 1), F[1] + 25];
            z0 -= 15;
            const RAND = [40, 800];
            const strecke = (lo, hi, nK) => (t) => {
                const [j, d, [nR, W]] = [Math.round(((t + 1) / 2) * (nK + 2 * RAND[0])), (hi - lo) / nK, RAND];
                const aus = (k) => k * d + (W - nR * d) * (k / nR) ** 2;
                return j < nR ? lo - aus(nR - j) : j > nR + nK ? hi + aus(j - nR - nK) : lo + (j - nR) * d;
            };
            const nZ = Math.ceil(z1 - z0);
            const [qx, qz] = [strecke(mx - 30, mx + 30, 120), strecke(z0, z1, nZ)];
            const hg = feld(wirt, [0, 0], 1, 120 + 2 * RAND[0], 1, nZ + 2 * RAND[0], (x, z) => [qx(x), qz(z)]);
            hg.name = "boden-lava-hang";
            hg.position.y = 0;
            const [HP, HN, HZ] = ["position", "normal", "aNormalZiel"].map((k) => hg.geometry.attributes[k]);
            let lo = Infinity;
            for (let i = 0; i < HP.count; i++) {
                const [x, z] = [HP.getX(i), HP.getZ(i)];
                if (Math.abs(x - mx) <= 30 && z >= z0 && z <= z1) lo = Math.min(lo, hangH(x, z)); // die Lage des Kerns wie vor dem Rand
            }
            const off = 0.2 - lo;
            // DER LEIB (C8 platz5, gelaende-core `lavaRelief`, das Glied der Kette RELIEF): der Grund hebt sich um den Leib der Zunge —
            // vom Saum im Profil der Fließgrenze (Hulme 1974), je Lobus ein geblähtes Kissen H·1,2–2,1 (Hon 1994), derselbe Leib der Welt
            Gk.lavaLeibZungen([{ zg, s: sz }]);
            const leibH = (x, z) => hangH(x, z) + Gk.lavaRelief(null, null, x, z);
            let leibMax = 0;
            for (let i = 0; i < HP.count; i++) {
                const [x, z] = [HP.getX(i), HP.getZ(i)];
                const [gx, gz] = [(leibH(x + 0.1, z) - leibH(x - 0.1, z)) / 0.2, (leibH(x, z + 0.1) - leibH(x, z - 0.1)) / 0.2];
                const l = Math.hypot(gx, 1, gz);
                const dh = Gk.lavaRelief(null, null, x, z);
                const riss = dh > 0 && Gk.lavaLeibHaelt(dh, sz, zg.rand(x, z));
                if (riss && typeof wirt._bruchMelden === "function") wirt._bruchMelden("gelaende/boden lava-leib " + i, riss);
                leibMax = Math.max(leibMax, dh);
                HP.setY(i, hangH(x, z) + dh + off);
                HN.setXYZ(i, -gx / l, 1 / l, -gz / l);
                if (HZ) HZ.setXYZ(i, -gx / l, 1 / l, -gz / l);
            }
            HP.needsUpdate = HN.needsUpdate = true;
            if (HZ) HZ.needsUpdate = true;
            hg.geometry.attributes.aMorphTarget.array.set(HP.array); // das Ziel des Geomorphs folgt der gehobenen Lage
            hg.geometry.attributes.aMorphTarget.needsUpdate = true;
            hg.geometry.computeBoundingSphere();
            // der Hang ist das Werk der Reihe, solange er steht: der Grund der Bühne legt sich an seinen Fuß, Sonne und Schatten um ihn
            hg.userData.werk = { kind: "lava", preset: "zunge", seed: Math.round(alter) };
            STUDIO.szene.add(hg);
            window.__g = hg;
            stand.lava.hang ={ front: F.map((v) => +v.toFixed(1)), off: +off.toFixed(2), yFront: +(hangH(F[0], F[1]) + off).toFixed(2), leibH: +Gk.lavaLeibH(sz).toFixed(2), leibMax: +leibMax.toFixed(2), halb: +zg.halb.toFixed(1), L: +zg.L.toFixed(1) }; // prettier-ignore
            // die Sicht der Zehe (Koordinator 15.12.): 5 m vor der Front hangab, 1 m über dem Grund, der Blick hangauf auf die Stirn
            // — die Stirn ist, wo der Leib 10 cm trägt (Hon 1994: die Zehe bricht 0,2–0,3 m dick aus; der dünne Saum der Fließgrenze läuft
            // Meter weiter und trägt keine Zehe — dort stand die Kamera des Fotos auf blankem Grund): hangab, solange der Leib trägt, dann
            // hangauf, bis er wieder trägt; die Höhe aus dem Leib
            const traegt = (k) => Gk.lavaRelief(null, null, F[0] + rx * k * 0.25, F[1] + rz * k * 0.25) > 0.1;
            let k = 0;
            while (k < 320 && traegt(k)) k++;
            while (k > -320 && !traegt(k)) k--;
            const r2 = (v) => +v.toFixed(2), [tx, tz] = [F[0] + rx * k * 0.25, F[1] + rz * k * 0.25], [ax, az] = [tx + 5 * rx, tz + 5 * rz]; // prettier-ignore
            stand.lava.hang.zeh = `zeh=${r2(ax)},${r2(leibH(ax, az) + off + 1)},${r2(az)}>${r2(tx - 2 * rx)},${r2(leibH(tx - 2 * rx, tz - 2 * rz) + off)},${r2(tz - 2 * rz)}`; // prettier-ignore
            // DER RAHMEN DER ZEHE (Hartley & Zisserman 2004: P = K[R|t], die Kamera steht relativ zum Motiv): das Werk der Reihe ist der
            // Hang im Rahmen seiner Stirn — Ursprung am Grund der Stirn, +z hangab —, so steht die Kamera des Fotos (`buehne.json`
            // `kamera`, Meter) vor DIESER Zehe wie im Entwurf vor seiner; bis hier lag der Rahmen im Ursprung der Welt, die Sicht wurde geraten
            const rahmen = new window.THREE.Group();
            rahmen.position.set(tx, hangH(tx, tz) + off, tz);
            rahmen.rotation.y = Math.atan2(rx, rz);
            rahmen.updateMatrixWorld(true);
            // die Hülle des Werks ist die ZEHE, nicht der Hang: dieselben Puffer, aber die Schachtel der Bühne (`buehne.json` mitte ·
            // groesse, Meter im Rahmen) — mit der Schachtel des ganzen Hangs (Saum 800 m) stand die nahe Ebene der Reihe bei 6 m, die
            // Kamera des Fotos 1,8 m vor der Stirn sah durch das Werk hindurch (Umriss 0 %, ΔE00 —)
            const TH = window.THREE, gz = new TH.BufferGeometry();
            for (const n in hg.geometry.attributes) gz.setAttribute(n, hg.geometry.attributes[n]);
            gz.setIndex(hg.geometry.index);
            for (const gr of hg.geometry.groups) gz.addGroup(gr.start, gr.count, gr.materialIndex);
            const zehe = new TH.Mesh(gz, hg.material);
            zehe.matrixAutoUpdate = false;
            hg.updateMatrixWorld(true);
            zehe.matrix.copy(rahmen.matrixWorld).invert().multiply(hg.matrixWorld);
            gz.boundingBox = new TH.Box3(new TH.Vector3(-0.54, -0.3, -0.8), new TH.Vector3(0.46, 0, 0.4)).applyMatrix4(zehe.matrix.clone().invert()); // prettier-ignore
            gz.boundingSphere = gz.boundingBox.getBoundingSphere(new TH.Sphere());
            rahmen.add(zehe);
            rahmen.updateMatrixWorld(true);
            window.__g = rahmen;
        }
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
            for (const w of aufschluss(wirt)) S.szene.add(w);
            for (const w of graben(wirt)) S.szene.add(w);
            standEl.textContent = `DER BODEN · Stoff des Chunk-Bodens der Welt\nGraben x ${GRABEN.x}: Sohle ${stand.graben.sohleM} m in ${stand.graben.minuten5cm} min bis 5 cm · Ablage/Abtrag ${stand.graben.DA}\nStreifen ${stand.klassen.join(" · ")} (je 8 m, x −16 … 16) · Hang der Jahreszeit (z −40 … −380)\nAufschluss x ${AUF.x} (0 · Eisenhut · Schiefer · Bänder · Schliere): ${stand.aufschluss.map((a) => `${a.art}: L* ${a.L} C* ${a.C} h ${a.h}° ΔL* ${a.dL90} L*1/99 ${a.L01}/${a.L99} Rost ${a.rost} % (Mulde ${a.rostMulde} · Kuppe ${a.rostKuppe})${a.nerv ? " NERV " + a.nerv : ""}`).join(" | ")}`;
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
            // DAS BETT (platz5 14.12.): ein Gerinne von 60 m Lauf, die Breite aus dem EINEN Gesetz der Breite (gelaende-core
            // `flussForm`, Parker et al. 2007, A183: aus dem bordvollen Abfluss eines Einzugsgebiets von 4 km² bei der Spende des
            // Orts und dem Gefälle des Betts — 5,9 m); bis hier ein Quadrat von 30 × 30 m
            const G = globalThis.__gelaendeCore;
            if (!G || typeof G.flussForm !== "function") throw new Error("DER BACH DER BÜHNE: ohne gelaende-core `flussForm` keine Breite des Betts");
            const qBach = G.flussAbflussVoll(G.ortGesetz(null).klimaHeute.spendeMm, BACH.einzugKm2 * 1e6);
            stand.bachBreite = +G.flussForm(qBach, Math.hypot(BACH.gefaelle[0], BACH.gefaelle[1])).w.toFixed(2);
            const bach = wirt._buehneWasser(BACH.halbLaengs, -45, 60, 0.1, 1.5, 64, S.buehne.grund && S.buehne.grund(), BACH.gefaelle, stand.bachBreite, BACH.schnelle); // prettier-ignore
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
        aufschluss: () =>
            STUDIO.buehne.engine().then((wirt) => {
                for (let o; (o = STUDIO.szene.getObjectByName("boden-aufschluss")); ) {
                    STUDIO.szene.remove(o);
                    o.geometry.dispose();
                }
                for (const w of aufschluss(wirt)) STUDIO.szene.add(w);
                STUDIO.wecke();
                return stand.aufschluss;
            }),
        // die Felswand eines Orts des Planeten (`falte`): „orogen“ (Kollision, gefaltet) · „kraton“ (alte Kruste, flach) · „heimat“
        // (die Kalk-Plattform der Heimat, `felsGeologie` der Welt) → window.__g für das Blindpaar
        falte: (art = "orogen") =>
            STUDIO.buehne
                .engine()
                .then((wirt) =>
                    art === "heimat"
                        ? [wirt, { G: globalThis.__gelaendeCore.felsGeologie(wirt._gelaende()), ort: null }]
                        : ortWand(wirt, art).then((w) => [wirt, w])
                )
                .then(([wirt, { G, ort }]) => {
                for (let o; (o = STUDIO.szene.getObjectByName("boden-falte")); ) {
                    STUDIO.szene.remove(o);
                    o.geometry.dispose();
                }
                const w = falte(wirt, G, art, ort);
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
                // dieselbe Tafel wie die Welt (Kern `zungeTafel`: Perm, Kopf, die Zunge der Form)
                const Z = K.ZUNGE_TAFEL;
                const hoch = Z.kopf + Z.reihen;
                const tafel = dev.createTexture({
                    size: [Z.breite, hoch],
                    format: "r32float",
                    usage: globalThis.GPUTextureUsage.TEXTURE_BINDING | globalThis.GPUTextureUsage.COPY_DST,
                });
                dev.queue.writeTexture({ texture: tafel }, K.zungeTafel(L), { bytesPerRow: Z.breite * 4 }, [Z.breite, hoch]); // prettier-ignore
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
${W.form}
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
                for (const name of ["boden-hang", "boden-platz", "boden-lava-hang", "boden-lava"]) {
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
