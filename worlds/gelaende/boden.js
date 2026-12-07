// worlds/gelaende/boden.js — DIE BÜHNE DES BODENS (wuchs7, 7.12.; Sprosse same.massstab.nahe#1: „Spektrum gegen Foto der Bodenklasse:
// Energie über 1/20 der Bildbreite ≥ 50 % der Referenz in ≥ 80 %“). Der Werktisch für jeden Schnitt am Boden-Stoff der Welt, in einer
// Seite statt 7,8 GB: die Bühne der Hülle zeichnet mit dem Renderer der Welt (`stamm: true`), auf ihr liegt EIN Feld mit dem Stoff des
// Chunk-Bodens (`_getVoxelChunkMaterial` — derselbe Graph, dieselben Uniforms, derselbe Tausch), und die Wege-Karte der Welt
// (`_wegeKarteEnsure` · `_wegeKarteMale`) malt auf ihm die Klassen als Streifen quer zu z: Pflaster · Weg · Acker · Rasen. Die Ecken
// tragen, was der Chunk-Bau trägt (`BODEN_SATZ_ATTR`: Farbe mit Stufen-Code, Normale mit Mulde, Ziel-Normale mit Himmels-Sicht,
// Ziel-Farbe mit Schutt) — eben, offen, die Farbe der Erde der Palette (`BODEN_FARBE.dirt`). Die Halme der Nah-Wiese und die Streu
// stehen NICHT hier: der Rasen zeigt den Grund, den der Stoff ihm gibt.
// Die Sichten der Werkbank (`studio gelaende reihe --sichten`): je Streifen Augenhöhe 1,6 m, Blick 45° zum Boden —
//   pflaster=-12,1.6,6>-12,0,7.6 · weg=-4,1.6,6>-4,0,7.6 · acker=4,1.6,6>4,0,7.6 · rasen=12,1.6,6>12,0,7.6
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
    const feld = (wirt) => {
        const T = window.THREE;
        const A = wirt.constructor;
        const geo = new T.PlaneGeometry(2 * FELD.halb, 2 * FELD.halb, FELD.teilung, FELD.teilung);
        geo.rotateX(-Math.PI / 2);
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
        const m = new T.Mesh(geo, wirt._getVoxelChunkMaterial());
        m.name = "boden-feld";
        m.position.y = 0.002;
        m.receiveShadow = true;
        return m;
    };
    let gelegt = null;
    const legen = (g, S) => {
        if (gelegt) return;
        gelegt = S.buehne.engine().then((wirt) => {
            malen(wirt);
            S.szene.add(feld(wirt));
            S.wecke();
            standEl.textContent = `DER BODEN · Stoff des Chunk-Bodens der Welt\nStreifen ${stand.klassen.join(" · ")} (je 8 m, x −16 … 16)`;
        });
        gelegt.catch((e) => {
            stand.fehler = String((e && e.message) || e);
            standEl.textContent = "DER BODEN · FEHLER " + stand.fehler;
        });
    };
    const STUDIO = AnazhHuelle.studio({
        welt: "gelaende",
        stamm: true,
        ziel: app,
        fov: 75, // die Brennweite der ersten Person der Welt
        werk: (wirt) => ({ preset: rezeptDer(wirt, "ausstattung"), seed: 1 }),
        nachBau: legen,
    });
    window.__boden = { studio: STUDIO, stand: () => Object.assign({}, stand) };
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
                if (alt !== m.material) alt.dispose();
                STUDIO.wecke();
            }),
        panorama: () => ({ THREE: window.THREE, renderer: STUDIO.buehne.renderer, scene: STUDIO.szene, kamera: STUDIO.kamera }),
    });
})();
