// diag-foundry-impostor.cjs — W6 DER EINE KARTEN-ATLAS + S2 DIE KARTE BACKT IN DER WELT: die Welt-Fernstufe liest EINEN
// Karten-Atlas (eine Array-Textur, eine Schicht je Karte, EIN Material, EINE Gruppe); die Karte backt der Welt-Renderer
// aus der Höhen-Stufe der Art (`_karteStufe`, `_karteWeltBacken`); Studio-Bäcker-Kanal, Welt-RTT-Nachbau, GL-Bake-iframe und Canvas-Atlas je Karte
// sind GESCHNITTEN. Zwei Teile:
//   A (Null-Renderer, HART): die MECHANIK — `_foundryEnsureImpostorRecord` legt eine Atlas-Zelle mit Rahmen an (aus
//     der Gestalt der Karte; headless bäckt nie jemand); Eiche + Fichte teilen Quad, Material und EINE Karten-Gruppe, die
//     Schicht und der Rahmen reisen je Instanz (aKarte) über beide Slot-Chokepoints; das Bake-iframe und die gefallenen
//     Methoden wacht gate:constitution (G3).
//   C (echter Renderer — CI: WebGL2 auf swiftshader, lokal WebGPU auf der Karte; HART): das LAYOUT — eine Probe-Gestalt (links oben eine Tafel) backt durch den ECHTEN Bake
//     (`_karteWeltBacken`: Bühne, MRT, Ablage BC bzw. rgba8) und steht links oben (nicht gedreht, nicht gespiegelt) — und
//     die Kamera-Kleber-Wand (ein befreiter Slot zeichnet nie: die Gruppe verdichtet, der Lebende zieht mit Matrix und Karte
//     in die Lücke). C5: der Atlas wächst in SEINEN Texturen über den EINEN Abschied (`_texturAbschied`), die Vorlage des
//     Programms bindet die lebende (Selbsttest: das alte Wachsen). C6 (lod.K3): die Karte einer flachen Krone, gedreht und
//     skaliert, aus jeder Blick-Hebung −20/0/40/80° gegen ihre Gestalt (Deckung, IoU; Selbsttest: jeder Ring waagrecht
//     gebacken). C7 (w4-laub-karte, heil-laub-tiefe): die Tiefe je Texel an den Ecken ihres Gitters — vor einer Tafel steht
//     die Karte in der Tiefe ihrer Gestalt (Selbsttest: ohne die Tiefe dahinter). C10 (w28-karte-stamm): die GPU-Ablage wählt je
//     Stufe und Ansicht die Texel, die der Kern wählt (Selbsttest: M zur geraden Zahl gerundet, der Stamm abgerundet).
//     Teil C beginnt erst, wenn die Welt steht (`weltRuht`, die EINE Ruhe); eine fremde Zelle im Probe-Atlas
//     ist ROT beim Namen.
//   node scripts/diag-foundry-impostor.cjs
const { statikServer, starteBrowser, hauptLauf, wandEnde, fehlerText } = require("./lib/welt-boot.cjs");

const server = statikServer();

async function bootPage(browser, nullRenderer) {
    const page = await browser.newPage();
    await page.evaluateOnNewDocument((nr) => {
        if (nr) window.__anazhHeadlessNullRenderer = true;
    }, nullRenderer);
    await server.zeige(page, 30000);
    await page.evaluate(() => __weltDa((r) => r.state));
    return { page };
}

// DIE PROBE-GESTALTEN (Teil C): Dreiecke in Ansichts-Koordinaten (u, v ∈ 0..1, v = 0 Unterkante) im Rahmen 4 × 8 der
// Probe, eine Tafel, eine Säule — und der ECHTE Bake: die Gestalt steht als Stufe der Karte (`_karteStufe`) im Foundry-Cache, `_karteWeltBacken`
// zeichnet sie auf dem Probe-Renderer in ihre Schicht. Zwei Anker setzen den Rahmen (impostorFrame: halfH = 0,51 · maxY,
// halfW = 1,04 · maxR). Eine bestehende Zelle statt des Schlüssels backt neu.
async function installiereBacke(page) {
    await page.evaluate(() => {
        const T = THREE;
        const R = 4 / 1.04,
            Y = 8 / 1.02;
        window.__fimpFlaeche = (dreiecke) => {
            const pos = [];
            for (const d of dreiecke)
                for (let i = 0; i < 6; i += 2) pos.push(Math.max(-R, Math.min(R, -4 + 8 * d[i])), Math.min(Y, 8 * d[i + 1]), 0);
            return new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute(pos, 3));
        };
        window.__fimpRechteck = (u0, v0, u1, v1) => [
            [u0, v0, u1, v0, u1, v1],
            [u0, v0, u1, v1, u0, v1],
        ];
        window.__fimpSaeule = () => new T.CylinderGeometry(R, R, Y, 32).translate(0, Y / 2, 0);
        // DIE PROBE: ein frischer Renderer (W × H) und ein frischer Atlas im Format `fmt` — null, wo die Welt auf ihm kein BC fährt:
        // das Schicht-Format, das DIE WELT auf dem Probe-Renderer wählt (`_impostorAtlasFormat`: BC nur mit WebGPU-Ablage) —
        // bis S2b fragte die Probe `hasFeature`, und WebGL2 (s3tc) erzwang eine BC-Stufe, die die Welt dort nie fährt
        window.__fimpProbe = async (W, H, fmt) => {
            const ren = new T.WebGPURenderer({ antialias: false }),
                vor = st.renderer;
            await ren.init();
            ren.setSize(W, H, false);
            st.renderer = ren;
            try {
                if (fmt === "bc" && r._impostorAtlasFormat() !== "bc") return null;
            } finally {
                st.renderer = vor;
            }
            r._kartenAtlas = undefined;
            const at = r._impostorAtlas();
            at.fmt = fmt;
            return { ren, at };
        };
        // der Karten-Stoff, frisch gebaut — ohne die Nah-Ausblendung des Crossfades, die jede Probe maskierte
        window.__fimpStoff = () => {
            const prevCf = st.foundryCrossfade;
            st.foundryCrossfade = false;
            if (st._foliageMatCache)
                for (const [k, m] of st._foliageMatCache) if (m.userData?.impostorBillboard) st._foliageMatCache.delete(k);
            if (r._kartenAtlas) r._kartenAtlas.mat = null;
            try {
                return r._impostorAtlasMaterial();
            } finally {
                st.foundryCrossfade = prevCf;
            }
        };
        // die Probe-Gestalt aus Teilen (je Teil ohne Index, EINE Positions-Liste)
        window.__fimpTeile = (...teile) =>
            new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute(teile.flatMap((g) => [...g.toNonIndexed().attributes.position.array]), 3));
        // EIN Bild der Probe: die Objekte unter Umgebungslicht in `rt`, zurückgelesen (RGBA, Zeile 0 unten)
        window.__fimpBild = async (ren, rt, cam, ...o) => {
            ren.setRenderTarget(rt);
            await ren.renderAsync(new T.Scene().add(...o, new T.AmbientLight(0xffffff, 3)), cam);
            return ren.readRenderTargetPixelsAsync(rt, 0, 0, rt.width, rt.height);
        };
        // die Karte einer Zelle als EINE Instanz in der Lage M (Skala s) über die echten Chokepoints (Belegen, Stempel)
        window.__fimpKarte = (z, mat, M, s) => {
            const lf = r._impostorLeaf(z, new T.Matrix4(), 8);
            const m = Object.assign(new T.InstancedMesh(r._lodInstanceFacade(lf.geom, 1), mat, 1), { frustumCulled: false });
            const sl = r._archGroupAlloc({ key: "gate:" + z.key, mesh: m, capacity: 1, liveCount: 0, slotRef: [], slotEntry: [] }, null).slot;
            return m.setMatrixAt(sl, M), r._lodSlotStamp({ mesh: m }, sl, s, false, lf), m;
        };
        // `krone` (C10): ein zweiter Teil der Probe, dessen Sippe Laub ist — die Bühne liest seinen tiefsten Punkt als Kronen-Fuß
        // (`_karteWeltBacken` laub), der Saum der Karte gilt über ihm, der Stamm darunter
        window.__fimpBacke = async (ren, at, key, variant, geo, krone) => {
            const vor = st.renderer;
            st.renderer = ren;
            try {
                let z = key;
                if (typeof key === "string") {
                    z = r._impostorZelleNeu(at, key, "eiche", variant, null);
                    if (!r._impostorAtlasTexturen(at, z.idx + 1)) throw new Error("der Atlas hat keine Texturen (das Buch fehlt)");
                    const mat = new T.MeshStandardNodeMaterial({ color: 0x3ca028, side: T.DoubleSide });
                    const anker = new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute([0, Y, 0, R, 0, 0, R, 0, 0], 3));
                    const g = new T.Group();
                    g.add(new T.Mesh(geo, mat), new T.Mesh(anker, mat));
                    if (krone) g.add(Object.assign(new T.Mesh(krone, mat), { userData: { __sippe: "foliage" } }));
                    // die Probe-Gestalt liegt unter der Stufe, aus der die Karte backt (`_karteStufe`)
                    r._foundryCacheSet(r._foundryKoerperKey(z.preset, z.variant, r._karteStufe(z.preset), z.ov), g);
                }
                const q = r._impostorBakeQueue || [];
                if (q.includes(z.key)) q.splice(q.indexOf(z.key), 1);
                z._weltNeu = true;
                for (const weiter = __deckel(`der Bake von ${z.key}`, 4800); weiter(); ) {
                    if (at.fmt !== "bc" || r._karteRechner()) {
                        const e = r._karteWeltBacken(at, z);
                        if (e === true) return z;
                        if (e === false) throw new Error(`der Bake von ${z.key} scheiterte`);
                    }
                    await sleep(50);
                }
            } finally {
                st.renderer = vor;
            }
        };
    });
}

// Wartet, bis der Foundry-Worker ready ist + zwei Atlas-Zellen stehen (Eiche, Fichte — der Rahmen kommt headless aus
// der Gestalt der Karte, die async lädt), baut ihre Karten-Flats und streut drei Instanzen in die Welt-Gruppen.
async function driveImpostor(page) {
    return await page.evaluate(async () => {
        const out = { ready: false, rec: null, err: null };
        try {
            const f = r._ensureAssetFoundry();
            await __weltDa(() => !(f && !f.ready));
            out.ready = !!f?.ready;
            if (!out.ready) {
                out.err = "Worker nicht ready";
                return out;
            }
            // Die Zellen treiben: erst lädt die Gestalt der Karte (null), dann steht die Zelle mit Rahmen.
            let rec, rec2, flat1, flat2;
            for (const weiter = __deckel("die Impostor-Rekorde", 1500); weiter(); ) {
                __handTakt();
                rec = r._foundryEnsureImpostorRecord("eiche", 1) || rec;
                rec2 = r._foundryEnsureImpostorRecord("fichte", 1) || rec2;
                flat1 = r._foundryBuildImpostorFlat({ seed: 7 }, "eiche") || flat1;
                flat2 = r._foundryBuildImpostorFlat({ seed: 7 }, "fichte") || flat2;
                if (rec && rec2 && flat1 && flat2) break;
                await sleep(30);
            }
            const at = r._impostorAtlas();
            if (rec) out.rec = {
                    imAtlas: !!(at && at.zellen.get(rec.key) === rec),
                    schicht: rec.idx,
                    hasFrame: !!(rec.frame && rec.frame.halfH > 0 && rec.frame.halfW > 0),
                    keineSaison: !/spring|summer|autumn|winter/.test(rec.key),
                };
            // DER EINE ATLAS: zwei Arten teilen Quad + Material + Gruppe, die Schicht und der Rahmen reisen je Instanz.
            if (flat1 && flat2) {
                const l1 = flat1.leaves[0],
                    l2 = flat2.leaves[0];
                out.atlas = {
                    quadGeteilt: l1.geom === l2.geom,
                    materialGeteilt: l1.mat === l2.mat,
                    billboard: !!l1.mat?.userData?.impostorBillboard,
                    schichtenVerschieden: l1.zelle !== l2.zelle,
                    texturen: !!(at.map && at.nmap && at.lmap && at.cap >= at.n && at.map.image.depth === at.cap),
                    fmt: at.fmt,
                };
                // drei Instanzen über BEIDE Slot-Chokepoints: Streu (zwei Arten, Region 3,4) + ein gesetzter Eintrag
                const vor = new Set(st.archInstanceGroups ? st.archInstanceGroups.keys() : []);
                const sE = r._scatterInstanceAdd("fscatter:eiche:1:2", 10, 0, 10, 0.3, 1.1, null, "3,4", flat1);
                const sF = r._scatterInstanceAdd("fscatter:fichte:1:2", 20, 0, 10, 0.7, 0.9, null, "3,4", flat2);
                // BÜHNE: Eintrag einer Einheits-Probe, kein gesetzter Ort
                const entry = { type: "baum_eiche", position: { x: 30, y: 0, z: 10 }, rotation: 0, scale: 1.2, seed: 7 };
                r._archInstanceAdd(entry, flat1);
                const neu = [...st.archInstanceGroups.keys()].filter((k) => !vor.has(k));
                // die Gruppen des Bilds, nie der Zwilling (der Wurf der Karte "#S", w14-lod-sprung)
                const karten = [...st.archInstanceGroups.keys()].filter((k) => /(^|#)fimp:[^#]*$/.test(k));
                const g = st.archInstanceGroups.get(AnazhRealm.IMPOSTOR_ATLAS_GRUPPE);
                const ak = g && g.mesh.geometry.attributes.aKarte; // (Schicht, Halbbreite, Höhe, ±Sichthöhe) je Slot
                const slot = (i) => (ak ? Array.from(ak.array.slice(i * 4, i * 4 + 4)) : [NaN, NaN, NaN, NaN]);
                const sl = [sE[0].slot, sF[0].slot, entry.instSlots[0].slot];
                // die WebGPU-Grenze: höchstens 8 Vertex-Puffer je Pipeline —
                // gezählt im schlimmsten Fall: ab 1024 Instanzen reist auch instanceMatrix als Vertex-Puffer (r184)
                const geo = g && g.mesh.geometry;
                const puffer = geo ? Object.keys(geo.attributes).length + (g.mesh.instanceColor ? 1 : 0) + 1 : 99;
                out.gruppen = {
                    neu,
                    karten,
                    // die Slots, die DIESE Probe belegt hat (die Welt kann die Gruppe schon füllen)
                    zellen: sl.map((i) => slot(i)[0]),
                    rahmen: sl.flatMap((i) => slot(i).slice(1, 3)),
                    slotGruppen: [sE[0].key, sF[0].key, entry.instSlots[0].key],
                    erwartet: [l1.zelle, l2.zelle, l1.zelle],
                    erwartetRahmen: [...l1.rahmen, ...l2.rahmen, ...l1.rahmen],
                    // die Sichthöhe je Slot = Höhe der Höhen-Stufe × Instanz-Skala (dieselbe Zahl wie der aH0-Stempel)
                    sicht: sl.map((i) => slot(i)[3]),
                    erwartetSicht: [l1.sicht * 1.1, l2.sicht * 0.9, l1.sicht * 1.2],
                    // VOLL je Slot (das Vorzeichen): die Streu-Slots frei, die frisch gesetzte Primär-Stufe hält, bis ihre
                    // Band-Pflege urteilt (K36, `_lodSlotVoll`)
                    voll: [false, false, r._lodSlotVoll(entry)],
                    instanziert: !!(ak?.isInstancedBufferAttribute && ak.itemSize === 4),
                    vertexPuffer: puffer,
                    attribute: geo ? Object.keys(geo.attributes) : [],
                };
            }
            // DIE STRICH-WAND am Graphen (Integration W6): steht die Peilung auf einer Ansichts-Grenze, springt
            // die Atlas-Koordinate; nimmt die Hardware die Ableitung daraus, zieht der Filter einen senkrechten Strich über die
            // Krone (swiftshader sieht ihn nie). Jede Atlas-Stichprobe des Karten-Stoffs trägt darum explizite Gradienten
            // (die Albedo je Ansicht A und B, die Normale der nächsten, S2b) oder liest auf der Stufe 0 (die kubische Zelle). Selbsttest: ein Stoff,
            // der den Atlas ohne beides liest, fällt beim Namen.
            const atS = r._impostorAtlas();
            const strich = (m) => {
                const p = new Set();
                // jeder Knoten EINMAL (der Graph teilt seine Zelle über die Ringe: `traverse` ginge jeden Pfad); die Tiefe je
                // Texel liest die ECKE (heil-laub-tiefe, `vertexNode`: BC aus ihrer Schicht, rgba8 aus der Normale, auf ihrer
                // Mip-Stufe), nie das Fragment — ein depthNode schreibt frag_depth, und der frühe Tiefentest fällt für jedes
                // Karten-Fragment (`frag`; z114, GTX, Mess-Wiese Ego steht: gpu-bank 15,41 → 20,52 ms)
                const geh = (n, s) => n && !s.has(n) && (s.add(n), n.isTextureNode && n.referenceNode && [atS.mapNode, atS.nmapNode, atS.tmapNode].includes(n.getBase()) && p.add(n), [...n.getChildren()].forEach((c) => geh(c, s)));
                // DAS RELIEF (w27-lod-baum, lod.K5): das Fragment liest jede Ansicht am Treffer ihres Tiefen-Reliefs (`_relief`) — die
                // Tiefe je Texel auf ihrer Stufe, gezählt im Graphen der Farbe, ehe die Ecke (vertexNode) dieselben Schichten liest
                geh(m.colorNode, new Set());
                const relief = [...p].filter((n) => n.levelNode && n.getBase() !== atS.mapNode).length;
                for (const w of [m.normalNode, m.receivedShadowPositionNode, m.vertexNode]) geh(w, new Set());
                const g = (b) => [...p].filter((n) => n.gradNode && n.getBase() === b).length;
                // springend: die Ableitung kommt aus der eigenen (springenden) Stichproben-Koordinate statt aus der stetigen
                const quelle = (d) => (d.isVarNode ? d.node : d).aNode; // dFdx reist in r184 als VarNode um den MathNode
                const springend = [...p].filter((n) => n.gradNode?.some((d) => quelle(d) && quelle(d).id === n.uvNode.id)).length;
                // NUR DIE DECKUNG WANDERT (A3, landmarken-9 Kopf 25): welche Atlas-Probe liest am Versatz des Laubs — ihre Koordinate
                // reist durch `uLaubVersatz` (`_laubVersatz`). Die Deckung je Ansicht (2) wandert, Farbe, Normale und Sonnen-Sicht
                // stehen am Ort; las die Farbe am Versatz, stand sie über die zeitliche Auflösung im Fußabdruck von drei Pixeln (die
                // Kronen ganz links am Waldrand verwaschen, Koordinator 06:03)
                const lv = r._ensureLodUniforms().uLaubVersatz;
                const traegt = (n, s = new Set()) => !!n && !s.has(n) && (s.add(n), n === lv || [...n.getChildren()].some((c) => traegt(c, s)));
                const versatz = (b) => [...p].filter((n) => n.gradNode && n.getBase() === b && traegt(n.uvNode)).length;
                return {
                    gradMap: g(atS.mapNode),
                    gradNmap: g(atS.nmapNode),
                    versatzMap: versatz(atS.mapNode),
                    versatzNmap: versatz(atS.nmapNode),
                    frag: !!m.depthNode,
                    ohne: [...p].filter((n) => !n.gradNode && !n.levelNode).length,
                    springend,
                    relief,
                };
            };
            out.strich = strich(r._impostorAtlasMaterial());
            // die Mutante des Reliefs: derselbe Stoff ohne Gänge (`KARTE_RELIEF.gaenge` 0, die Karte bis w27) liest keine Tiefe im Fragment
            const RL = AnazhRealm.KARTE_RELIEF,
                alt = atS.mat;
            AnazhRealm.KARTE_RELIEF = { ...RL, gaenge: 0 };
            out.reliefOhne = strich(__fimpStoff()).relief;
            AnazhRealm.KARTE_RELIEF = RL;
            atS.mat = alt;
            const uS = THREE.TSL.uv();
            out.strichSelbst = strich({ colorNode: atS.mapNode.sample(uS).depth(0).add(atS.mapNode.sample(uS).grad(uS.dFdx(), uS.dFdy())), depthNode: uS.x });
            // die Mutante des Versatzes: die Karte bis Kopf 24 — Farbe und Deckung aus EINER Probe am Versatz des Laubs
            const vS = r._laubVersatz(THREE.TSL, uS, uS.dFdx(), uS.dFdy());
            out.versatzSelbst = strich({ colorNode: atS.mapNode.sample(vS).grad(uS.dFdx(), uS.dFdy()) });
        } catch (e) {
            out.err = fehlerText(e);
        }
        return out;
    });
}

// DIE RUHE VOR TEIL C (S2b-n2): jede Probe in C nimmt den EINEN Karten-Atlas der Welt — und jede Lieferung, die
// Teil A bestellte, legt bei ihrer Ankunft ihre Zelle in ihm an (`_foundryZug` → `nach` → `_foundryEnsureImpostorRecord`). Ab
// der neunten wächst er, das rgba8-Ziel wächst leer und die Probe-Karten backen nie nach (der Null-Renderer der Welt backt
// nicht): die Wand sah 0 px, je nachdem, wie viele Lieferungen der Läufer noch trug (Zelle der Eiche in A: Schicht 0 rot,
// Schicht 10 grün). Jede Probe leiht der Welt den echten Renderer: was sie noch baut, landet im Probe-Atlas. Teil C
// beginnt, wenn die Welt steht (A9) — Selbsttest: eine wartende Karte hält die Ruhe.
async function weltRuht(page) {
    return await page.evaluate(async () => {
        const takte = await __weltStehtNach(null, 1800);
        const q = r._impostorBakeQueue || (r._impostorBakeQueue = []);
        const karte = q.push("fimp:gateRuhe|1") && r._weltSteht();
        q.pop();
        return { takte, karte };
    });
}

// ===== TEIL C — DIE KARTEN-WAND auf echtem Renderer (CI: WebGL2 auf swiftshader, lokal WebGPU; frischer in-page Renderer) =====
// (1) DAS LAYOUT: eine Probe-Gestalt (eine Tafel in der LINKEN OBEREN Viertel-Fläche) backt durch den ECHTEN Bake
//     (`_karteWeltBacken`, BC wenn der Adapter es kann, sonst rgba8) in den Atlas — das Bild MUSS links oben stehen (die
//     Karte steht richtig herum und ist nicht gespiegelt).
// (2) DIE KAMERA-KLEBER-WAND (Schöpfer: „Felsen/Kristalle/Autos/Feueresse hängen an der Kamera"): Wurzel war
//     der FREIE Slot — seine Null-3×3 mit lebender Translation machte den Normal-Probe des Impostor-positionNode
//     singulär, der tote Slot wurde ein welt-spannendes camera-facing Quad. Seit 05.10. gibt es keinen freien Slot mehr:
//     _archGroupFree verdichtet (die letzte Instanz zieht mit Matrix, Farbe und Karte in die Lücke, count sinkt), der
//     Shader-Riegel (_lebt.select) fiel mit ihm.
//     SELBSTTEST — ein Monster-Slot (Skala 1000) MUSS den Schirm fluten; derselbe Slot durch den ECHTEN Free-Chokepoint
//     befreit ⇒ ~0 Pixel in seiner Schirm-Hälfte; der Lebende zeichnet aus seinem neuen Slot weiter, mit SEINER Karte
//     (das Layout links oben zählt nach dem Umzug).
async function kleberProbe(page, fmtWunsch) {
    return await page.evaluate(async (fmtWunsch) => {
        const out = { err: null };
        try {
            const T = THREE;
            const W = 192,
                H = 128;
            // Ein frischer Atlas im Format des Probe-Renderers (die Seite fährt den Null-Renderer).
            // BEIDE Format-Stufen desselben Pfads: BC (Adapter-Feature) und rgba8/rg8 (DataArrayTexture, GPU-Mips)
            const pr = await __fimpProbe(W, H, fmtWunsch);
            if (!pr) return { fmt: "bc", ohneFeature: true };
            const { ren, at } = pr;
            // die Regeln der Welt an der Klasse (die Seite fährt den Null-Renderer, der sie nie anlegt): Abschied und Register
            r._texturAbschied(ren);
            r._renderObjektRegister(ren);
            out.fmt = fmtWunsch;
            const mat = __fimpStoff();
            out.billboard = !!mat?.userData?.impostorBillboard;
            if (!out.billboard) {
                out.err = "Impostor-TSL-Wiring: der Stoff trägt keinen Karten-Marker (impostorBillboard)";
                return out;
            }
            // (1) die Probe-Gestalten durch den ECHTEN Bake: links oben eine Tafel (in den Ansichten um die Peilung der
            // Kamera links), die Säule deckt jede Ansicht ganz (sie trägt den Monster-Slot)
            const H0 = 8; // die Sichthöhe der Probe-Karten (= ihr Rahmen 2 · halfH)
            const tafel = __fimpFlaeche(__fimpRechteck(0, 0.5, 0.5, 1));
            const z = await __fimpBacke(ren, at, "fimp:gateKarte|1", 91, tafel);
            const zV = await __fimpBacke(ren, at, "fimp:gateKarte|2", 92, __fimpSaeule());
            out.geschrieben = z.gebacken && zV.gebacken;
            const leaf = r._impostorLeaf(z, new T.Matrix4(), H0);
            const leafV = r._impostorLeaf(zV, new T.Matrix4(), H0);
            const geo = r._lodInstanceFacade(leaf.geom, 2);
            const mesh = new T.InstancedMesh(geo, mat, 2);
            mesh.frustumCulled = false;
            // Die Slots kommen aus dem ECHTEN Belege-Chokepoint (Marken, count, Sichtbarkeit).
            const gruppe = { key: "gate:kleber", mesh, capacity: 2, liveCount: 0, slotRef: [], slotEntry: [] };
            const refMonster = r._archGroupAlloc(gruppe, null);
            const refLebt = r._archGroupAlloc(gruppe, null);
            const M = new T.Matrix4();
            // Slot 0 (erst MONSTER, dann befreit): rechts im Bild. Slot 1 (LEBT): links im Bild — beim Befreien zieht er
            // in Slot 0 (Matrix UND Karte: das Layout der Nachher-Zählung liest seine umgezogene Schicht).
            // die Mitte des Monsters in Augenhöhe: die Karte kippt zum Auge (lod.K3) — so steht sie aufrecht und flutet
            M.compose(new T.Vector3(6, 4 - 4000, 0), new T.Quaternion(), new T.Vector3(1000, 1000, 1000));
            mesh.setMatrixAt(refMonster.slot, M);
            M.compose(new T.Vector3(-6, 0, 0), new T.Quaternion(), new T.Vector3(1, 1, 1));
            mesh.setMatrixAt(refLebt.slot, M);
            mesh.instanceMatrix.needsUpdate = true;
            r._lodSlotStamp({ mesh }, refMonster.slot, 1, false, leafV);
            r._lodSlotStamp({ mesh }, refLebt.slot, 1, false, leaf);
            const cam = new T.PerspectiveCamera(60, W / H, 0.5, 500);
            // BÜHNE: eigene Szene des Impostor-Vergleichs (`__fimpBild`: die Objekte unter Umgebungslicht)
            cam.position.set(0, 4, 26);
            cam.lookAt(0, 4, 0);
            cam.updateMatrixWorld(true);
            const rt = __messZiel(W, H);
            // Die Schirm-Box des lebenden Quads (Anker −6, Halbbreite 4, Höhe 8) — in Quadranten geteilt.
            const px = (x, y) => {
                const v = new T.Vector3(x, y, 0).project(cam);
                return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H];
            };
            const [x0, yUnten] = px(-10, 0),
                [x1, yOben] = px(-2, 8);
            // EICHUNG der Lese-Richtung: ein Marker über dem Quad (allein gezeichnet) — liest die Rückgabe Zeile 0 oben?
            const marker = new T.Mesh(new T.BoxGeometry(2, 2, 2), new T.MeshBasicMaterial({ color: 0xffffff }));
            marker.position.set(-6, 14, 0);
            const mb = await __fimpBild(ren, rt, cam, marker);
            let sy = 0,
                ny = 0;
            for (let y = 0; y < H; y++)
                for (let x = 0; x < W; x++)
                    if (mb[(y * W + x) * 4 + 3] > 0) {
                        sy += y;
                        ny++;
                    }
            const yMarker = px(-6, 14)[1];
            const obenZuerst = ny > 0 && Math.abs(sy / ny - yMarker) < Math.abs(H - 1 - sy / ny - yMarker);
            out.eichung = { markerPx: ny, obenZuerst };
            const zaehle = async () => {
                const buf = await __fimpBild(ren, rt, cam, mesh);
                const q = { lo: 0, ro: 0, lu: 0, ru: 0, links: 0, rechts: 0, zeilen: {} };
                const xm = (x0 + x1) / 2,
                    ym = (yOben + yUnten) / 2;
                for (let yr = 0; yr < H; yr++)
                    for (let x = 0; x < W; x++) {
                        if (!(buf[(yr * W + x) * 4 + 3] > 0)) continue;
                        const y = obenZuerst ? yr : H - 1 - yr; // Schirm-Zeile, 0 = oben
                        if (x < W / 2) q.links++;
                        else q.rechts++;
                        if (x >= x0 && x <= x1 && y >= yOben && y <= yUnten) {
                            q[y < ym ? (x < xm ? "lo" : "ro") : x < xm ? "lu" : "ru"]++;
                            q.zeilen[y] = (q.zeilen[y] || 0) + 1;
                        }
                    }
                return q;
            };
            const vorher = await zaehle();
            out.monsterPx = vorher.rechts;
            // (2) DIE WAND: den Monster-Slot durch den ECHTEN Free-Chokepoint befreien — die Gruppe verdichtet.
            r._archGroupFree(gruppe, refMonster);
            out.umzug = (() => {
                const chk = new T.Matrix4();
                mesh.getMatrixAt(0, chk);
                const e = chk.elements;
                return (
                    mesh.count === 1 &&
                    refLebt.slot === 0 &&
                    refMonster.slot === -1 &&
                    gruppe.slotRef[0] === refLebt &&
                    !gruppe.slotRef[1] &&
                    Math.abs(e[0] - 1) < 1e-6 &&
                    Math.abs(e[12] + 6) < 1e-6
                );
            })();
            const nachher = await zaehle();
            // der Probe-Atlas trägt nur die Probe-Karten: jede fremde Zelle ist eine Lieferung der Welt, die ihn nebenher füllte
            out.fremd = [...at.zellen.keys()].filter((k) => !k.startsWith("fimp:gateKarte|"));
            // das Layout zählt nach der Befreiung (der Monster-Slot deckt vorher auch die linke Box)
            out.layout = nachher;
            out.box = { x0, x1, yOben, yUnten };
            out.lebtPx = nachher.links;
            out.totPx = nachher.rechts;
            // (C6) AUS JEDER BLICK-HEBUNG (lod.K3, Linse ersetzt Linse: sie trägt C3 „die Karte sieht das Auge"): eine flache Krone
            // über einem Stamm durch den ECHTEN Bake, abseits des Ursprungs, gedreht und skaliert (r184 rechnet den positionNode VOR
            // der Instanz-Matrix — eine Karte, die mit ihrer Instanz dreht, stünde von vorn als Strich), aus jeder Hebung gegen
            // dieselbe Gestalt als Mesh (Deckung K/G, IoU; 180 m, 6°). Selbsttest: jeder Ring waagrecht gebacken (die Karte bis lod.K3).
            const gO = __fimpTeile(new T.CylinderGeometry(3.6, 3.6, 1.2, 48).translate(0, 6.6, 0), new T.CylinderGeometry(0.3, 0.3, 6, 12).translate(0, 3, 0));
            const echt = at.ringe;
            const zO = await __fimpBacke(ren, at, "fimp:gateKarte|3", 93, gO);
            at.ringe = Object.assign({}, echt, { ringe: echt.ringe.map((x) => Object.assign({}, x, { hebung: 0 })) });
            const zS = await __fimpBacke(ren, at, "fimp:gateKarte|4", 94, gO).finally(() => (at.ringe = echt));
            const lage = new T.Matrix4().compose(new T.Vector3(30, 0, -10), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), (-119 * Math.PI) / 180), new T.Vector3(1.5, 1.5, 1.5));
            // die Leinwand 256²: die Karte 149 px hoch, über KARTE_GITTER px[1] — ihre Ecken tragen die Tiefe (C7)
            const camO = new T.PerspectiveCamera(6, 1, 1, 600),
                rtO = __messZiel(256, 256);
            // gedeckt = gezeichnet und nicht rot (die Tafel der Tiefe)
            const deckt = async (phi, ...o) => {
                camO.position.set(30, 6 + 180 * Math.sin((phi * Math.PI) / 180), 180 * Math.cos((phi * Math.PI) / 180) - 10);
                camO.lookAt(30, 6, -10), camO.updateMatrixWorld(true);
                const q = await __fimpBild(ren, rtO, camO, ...o);
                return Array.from({ length: q.length / 4 }, (_, i) => +(q[i * 4 + 3] > 0 && !(q[i * 4] > 200 && q[i * 4 + 1] < 60)));
            };
            const iou = (k, g) => ((n) => (k.forEach((b, i) => ((n[0] += b), (n[1] += g[i]), (n[2] += b & g[i]))), { deckung: +(n[0] / Math.max(1, n[1])).toFixed(3), iou: +(n[2] / Math.max(1, n[0] + n[1] - n[2])).toFixed(3) }))([0, 0, 0]);
            if (st.windUniforms) st.windUniforms.uWindStrength.value = 0; // der Wind ruht (wie C2)
            const mG = Object.assign(new T.Mesh(gO, new T.MeshBasicMaterial({ side: T.DoubleSide })), { matrixAutoUpdate: false });
            mG.matrix.copy(lage);
            const [mO, mS] = [zO, zS].map((zz) => __fimpKarte(zz, mat, lage, 1.5));
            out.oben = { hebungen: echt.ringe.map((x) => x.hebung), schichtB: r._impostorCensus().schichtB, je: {} };
            for (const phi of [-20, 0, 40, 60, 80]) {
                const g = await deckt(phi, mG);
                out.oben.je[phi] = { karte: iou(await deckt(phi, mO), g), selbst: iou(await deckt(phi, mS), g) };
            }
            // (C7) DIE TIEFE JE TEXEL (w4-laub-karte, phyto-core `karteTiefe`): aus 0° vor einer Tafel 1,5 m vor der Achse steht die
            // Krone der Gestalt (5,4 m tief) davor, der Stamm dahinter — die Karte wie sie (die Tiefe an den Ecken ihres Gitters).
            // SELBSTTEST: ihr Stoff ohne die Tiefe (`karteTiefeVersatz` = 0) steht auf ihrer Ebene, hinter der Tafel.
            const wand = new T.Mesh(new T.PlaneGeometry(40, 40), new T.MeshBasicMaterial({ color: 0xff0000 }));
            wand.position.set(30, 6, -8.5);
            const davor = async (o) => (await deckt(0, o, wand)).reduce(addiere, 0);
            const pc = globalThis.__phytoCore,
                versatz = pc.karteTiefeVersatz;
            out.tiefe = { gestalt: await davor(mG), karte: await davor(mO) };
            try {
                pc.karteTiefeVersatz = (A) => A.k(0);
                out.tiefe.selbst = await davor(__fimpKarte(zO, __fimpStoff(), lage, 1.5));
            } finally {
                pc.karteTiefeVersatz = versatz;
                __fimpStoff();
            }
            // (C8) JENSEITS DER FERN-EBENE (material.K3#2): dieselbe Karte wie C6 aus 0° (dort ihr Bild, der Selbsttest) unter einer
            // Fern-Ebene von 150 m zeichnet nichts — die Spanne ihrer Ecken-Tiefe klemmt nur den Rück, nie die Lage
            (camO.far = 150), camO.updateProjectionMatrix();
            out.fern = (await deckt(0, mO)).reduce(addiere, 0);
            rtO.dispose();
            // (3) C5 DAS WACHSEN (`_texturAbschied`): je Name EINE GPU-Textur in neuer Form, die alte fällt (WebGPU und WebGL2), dasselbe
            // Bild, die VORLAGE des Programms bindet die lebende (`Bindings._init` lädt ihre Textur je neuem Render-Objekt)
            const vorlagen = () =>
                (mesh.__renderObjekte || [])
                    .flatMap((ro) => ro.getNodeBuilderState().bindings.flatMap((g) => g.bindings))
                    .filter((b) => b.isSampledTexture && b.textureNode && /^karte-.*:atlas$/.test(b.texture.name || ""))
                    .map((b) => (b.texture === b.textureNode.value ? "" : `Vorlage ${b.texture.name}#${b.texture.id}`));
            const weg = new WeakSet(),
                P = (self.GPUTexture || class {}).prototype,
                zerstoere = P.destroy;
            P.destroy = function () {
                return (weg.add(this), zerstoere.call(this));
            };
            const gpu = (t) => ren.backend.get(t).texture || ren.backend.get(t).textureGPU;
            try {
                const alt = r._karteTexturen(at).map(gpu);
                const vorR = st.renderer;
                st.renderer = ren;
                try {
                    r._impostorAtlasTexturen(at, at.cap + 1);
                } finally {
                    st.renderer = vorR;
                }
                // rgba8: das Ziel wächst neu, die Schichten backen nach (bc: die GPU kopiert sie)
                if (at.fmt === "rgba8") for (const zz of [z, zV]) await __fimpBacke(ren, at, zz);
                const q = await zaehle();
                await sleep(0); // die alte Form fällt nach dem Submit
                const sonne = r._karteBuehneSatz?.schatten.textures || [];
                const leben = [...ren.info.memoryMap.keys()].filter(
                    (t) => t.isTexture && /^karte-.*:atlas$/.test(t.name || "") && !sonne.includes(t)
                );
                const form = (t) => `${t.name}:${t.image.depth}/${gpu(t).depthOrArrayLayers || t.image.depth}`;
                const v = vorlagen();
                // je Format die Schicht-Texturen der Ablage (`_karteTexturen`): BC trägt die Tiefe je Texel als vierte
                const soll = r._karteTexturen(at).length;
                out.wachsen = [
                    leben.length === soll && leben.every((t) => form(t).endsWith(`:${at.cap}/${at.cap}`))
                        ? ""
                        : `bei der GPU ${leben.map(form).join(", ")} statt ${soll} Schicht-Texturen (_karteTexturen) in ${at.cap} Schichten`,
                    alt.every((g) => weg.has(g) || ren.backend.gl?.isTexture(g) === false) ? "" : "alte GPU-Form lebt",
                    ["lo", "ro", "lu", "ru"].every((k) => q[k] === nachher[k]) ? "" : "Bild anders nach dem Wachsen",
                    v.length >= 2 ? "" : "keine Vorlage gelesen — die Wand ist blind",
                    ...v,
                ].filter(Boolean);
                // DIE WACHE DER REIHEN (`_laubLichtStoff`, w27-karte-nadel): die Reihen stehen fest (KARTEN_ATLAS_SCHICHTEN, leib-nah-ganz) —
                // auch bei 99 Schichten trägt `_karteNadel` denselben Knoten, der Neubau liest je Name EINEN — sie schweigt; SELBSTTEST:
                // ein zweiter Knoten desselben Namens (das alte Wachsen: die Albedo hält den alten) nennt sie beim Namen
                const [U, b, n0] = [at.nadelU, [], at.n];
                const z0 = leihe(r, { _bruchMelden: (m) => b.push(m) });
                at.n = 99;
                (r._karteNadel(T.TSL), mat.setupLightingModel(), (at.n = n0));
                at.nadelU = Object.create(U);
                (mat.setupLightingModel(), z0(), (at.nadelU = U));
                if (b.length - 1 || !/2 Knoten „karteNadel/.test(b)) out.wachsen.push(`Wache der Reihen (${b.length} Meldungen, Soll 1): ${b}`);
                // SELBSTTEST: das Wachsen bis 16.10. (neue Texturen, der Knoten-Wert getauscht, die alten entsorgt) — an der
                // BC-Stufe (die rgba8-Schichten sind Ziel-Texturen eines Render-Ziels, ein Klon zeichnet dort nie)
                if (at.fmt !== "bc") return (out.wachsenSelbst = ["nur bc"]), ren.dispose(), out;
                const vor = [at.map, at.nmap];
                [at.map, at.nmap] = vor.map((t) => Object.assign(t.clone(), { needsUpdate: true }));
                [at.mapNode.value, at.nmapNode.value] = [at.map, at.nmap];
                for (const t of vor) t.dispose();
                await zaehle();
                out.wachsenSelbst = vorlagen().filter(Boolean);
                if (out.wachsenSelbst.length < 2) out.wachsen.push("SELBSTTEST: das alte Wachsen fällt nicht auf");
            } finally {
                P.destroy = zerstoere;
            }
            ren.dispose();
        } catch (e) {
            out.err = fehlerText(e);
        }
        return out;
    }, fmtWunsch);
}

// ===== TEIL C2 — DIE VERGRÖSSERTE KARTE =====
// Die Stufe 0 der Karte ist binär (Karten-Gesetz, BC1). Bilinear gelesen schnitt der alphaTest jede vergrößerte Krone in
// Texel-Treppen (Werkbank, Radeon, Bestand von innen: Texel bis 3,3 px, Blöcke mit rechteckigen Löchern). Die Probe zeichnet
// eine Karte mit einer DIAGONALEN Kante so nah, dass ein Texel ~4 px misst, und liest die Kontur je Zeile: die Treppe ist
// der Anteil der Zeilen, deren Kanten-Spalte gleich bleibt (eine glatte Diagonale rückt je Zeile, eine Texel-Treppe steht
// so viele Zeilen still, wie ein Texel hoch ist). SELBSTTEST: dieselbe Kante in 8-Texel-Stufen gemalt MUSS treppig stehen.
async function vergroessertProbe(page, fmtWunsch) {
    return await page.evaluate(async (fmtWunsch) => {
        const out = { err: null, fmt: fmtWunsch };
        try {
            const T = THREE;
            const W = 128,
                H = 128;
            const pr = await __fimpProbe(W, H, fmtWunsch);
            if (!pr) return { fmt: "bc", ohneFeature: true };
            const { ren, at } = pr;
            const mat = __fimpStoff();
            if (!mat?.userData?.impostorBillboard) return { err: "kein Billboard-Stoff" };
            // die Kante: deckend, wo u + v > 1 (Ansichts-Koordinaten) — im Welt-Quad (8 × 8 m) die Diagonale x + y = 4; `stufe`
            // malt sie in Stufen von stufe × 2·stufe Texeln (der Selbsttest)
            const kante = (stufe) => {
                if (!stufe) return __fimpFlaeche([[0.98, 0.02, 0.98, 0.98, 0.02, 0.98]]);
                const d = [];
                for (let x = 0; x < at.cw; x += stufe) {
                    let y = 0;
                    while (y < at.ch && !((x + stufe / 2) / at.cw + (y + stufe) / at.ch > 1)) y += 2 * stufe;
                    if (y < at.ch) d.push(...__fimpRechteck(x / at.cw, y / at.ch, (x + stufe) / at.cw, 1));
                }
                return __fimpFlaeche(d);
            };
            const cam = new T.PerspectiveCamera(60, W / H, 0.05, 50);
            const d = 0.866; // ein Pixel 7,8 mm: ein Texel der Höhe (8 m / ch) misst ~4 px
            cam.position.set(0, 4, d);
            cam.lookAt(0, 4, 0);
            cam.updateMatrixWorld(true);
            out.pxJeTexel = +(8 / at.ch / ((2 * d * Math.tan(Math.PI / 6)) / H)).toFixed(2);
            const treppe = async (stufe, name) => {
                const z = await __fimpBacke(ren, at, "fimp:gateKante|" + name, stufe ? 94 : 93, kante(stufe));
                const rt = __messZiel(W, H);
                // der Wind ruht: die Probe misst die Karte, nie den Ausschlag des Augenblicks (die Treppe streute 0,248-0,372)
                if (st.windUniforms) st.windUniforms.uWindStrength.value = 0;
                const buf = await __fimpBild(ren, rt, cam, __fimpKarte(z, mat, new T.Matrix4(), 1));
                let gleich = 0,
                    zeilen = 0,
                    vor = null;
                for (let y = 0; y < H; y++) {
                    // die Kanten-Spalte der Zeile: der erste gedeckte Pixel
                    let bx = 0;
                    while (bx < W && !(buf[(y * W + bx) * 4 + 3] > 0)) bx++;
                    if (bx > 2 && bx < W - 3) {
                        if (vor !== null) {
                            zeilen++;
                            if (bx === vor) gleich++;
                        }
                        vor = bx;
                    } else vor = null;
                }
                rt.dispose();
                return { treppe: zeilen ? +(gleich / zeilen).toFixed(3) : null, zeilen };
            };
            out.kante = await treppe(0, "glatt");
            out.selbst = await treppe(8, "stufen");
            ren.dispose();
        } catch (e) {
            out.err = fehlerText(e);
        }
        return out;
    }, fmtWunsch);
}

// ===== TEIL C10 — DIE ABLAGE WÄHLT, WAS DER KERN WÄHLT (w28-karte-stamm) =====
// EIN Gesetz, zwei Leser: welche Texel jede Stufe der Karte deckt, rechnet der Kern (phyto-core `impostorMips` mit dem Saum: das
// Band, der Stamm, die Zahl M) und die GPU-Ablage der Welt (`_karteAblage`, KARTE_RECHNER_WGSL saumK · stammK · grenzeK). Der
// Konsum-Leser ist die Ablage: ihre Bytes zeichnet jede Karte der Ferne. Die Probe ist ein Baum aus Rechtecken auf dem Raster
// der Ansicht — ein Stamm, drei Texel breit (auf Stufe 1 trägt seine Zeile 1,5 Texel), unter einer Krone aus Laub —, gebacken
// durch den ECHTEN Bake; die Alpha jeder BC1-Stufe 0–2 seiner Schicht steht gegen den Codec des Kerns über DENSELBEN Abzug der
// Bühne, Ansicht für Ansicht, in jedem Hebungs-Ring. Das Urteil: (ZAHL) jede Ansicht jeder Stufe wählt genau so viele Texel wie
// der Kern (M, die Rundung des Gesetzes); (TEXEL) höchstens GESETZ_TEXEL_MAX weichen ab — zwei Schlüssel des Bands, die sich
// erst in der letzten Stelle der 32 Bit trennen, tauschen zwischen der Ablage (f32) und dem Kern (f64) den Platz (Radeon, fünf
// Arten in jedem Ring: 4 von 3 010 560 Texeln, je zwei an der Tanne). SELBSTTEST, zwei Mutanten im Text des Rechners: (m1) M zur
// geraden Zahl gerundet — die Ablage bis w28-karte-stamm (Radeon, main 1e00bfdb: Buche und Fichte 10 von 1 204 224 Texeln, je
// betroffener Ansicht einer) — MUSS an der ZAHL fallen: die Probe deckt von vorn 5 330 Texel, Stufe 1 trägt 1 332,5;
// (m2) der Stamm rundet seine Zeile ab MUSS an den TEXELN fallen.
const GESETZ_TEXEL_MAX = 8;
async function gesetzProbe(page) {
    return await page.evaluate(async () => {
        const out = { err: null };
        try {
            const A = r.constructor,
                PC = globalThis.__phytoCore;
            const pr = await __fimpProbe(64, 64, "bc");
            if (!pr) return { ohneFeature: true };
            const { ren, at } = pr;
            if (!r._impostorAtlasTexturen(at, 1)) return { err: "der Atlas hat keine Texturen (das Buch fehlt)" };
            const [cw, ch] = [at.cw, at.ch];
            if (cw !== 128 || ch !== 256) return { err: `die Probe ist auf die Zelle 128 × 256 gerechnet, der Atlas trägt ${cw} × ${ch}` };
            // Rechtecke in Texeln der Ansicht (x von links, y von unten): der Stamm 3 × 96, die Krone 48 × 104 und ein Zahn 5 × 10
            const re = (x0, y0, x1, y1) => __fimpRechteck(x0 / cw, y0 / ch, x1 / cw, y1 / ch);
            const z = await __fimpBacke(ren, at, "fimp:gateGesetz|1", 95, __fimpFlaeche(re(62, 0, 65, 96)), __fimpFlaeche([...re(40, 96, 88, 200), ...re(60, 200, 65, 210)]));
            // EINE Messung: die Zelle backt neu, die Bühne liest ihren Abzug (`_karteAbzugLesen`), die Schicht ihre BC1-Stufen
            const messe = async (nurVorn) => {
                const zusage = new Promise((ja, nein) => (z._abzug = [{ ja, nein }]));
                await __fimpBacke(ren, at, z);
                const ab = await zusage;
                const vor = st.renderer;
                st.renderer = ren;
                let sa, stufen;
                try {
                    sa = r._karteSaumVon(at, z, ab.frame, r._karteBuehneSatz.laub);
                    const tex = r._karteGpuTexturen(at)[0],
                        dev = ren.backend.device;
                    stufen = [];
                    for (const k of [0, 1, 2]) {
                        const [w, h] = [at.masse.w >> k, at.masse.h >> k],
                            [bx, by] = [Math.ceil(w / 4), Math.ceil(h / 4)],
                            bpr = Math.ceil((bx * 8) / 256) * 256;
                        const buf = dev.createBuffer({ size: bpr * by, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ });
                        const enc = dev.createCommandEncoder();
                        enc.copyTextureToBuffer({ texture: tex, mipLevel: k, origin: { x: 0, y: 0, z: z.idx } }, { buffer: buf, bytesPerRow: bpr, rowsPerImage: by }, { width: bx * 4, height: by * 4, depthOrArrayLayers: 1 });
                        dev.queue.submit([enc.finish()]);
                        await buf.mapAsync(GPUMapMode.READ);
                        const u = new Uint8Array(buf.getMappedRange().slice(0));
                        buf.unmap();
                        buf.destroy();
                        // BC1, nur die Deckung: im 3-Farben-Modus (c0 ≤ c1) ist Index 3 leer
                        const a = new Uint8Array(w * h);
                        for (let j = 0; j < by; j++)
                            for (let i = 0; i < bx; i++) {
                                const o = j * bpr + i * 8,
                                    leer = (u[o] | (u[o + 1] << 8)) <= (u[o + 2] | (u[o + 3] << 8)),
                                    bits = u[o + 4] | (u[o + 5] << 8) | (u[o + 6] << 16) | (u[o + 7] << 24);
                                for (let q = 0; q < 16; q++) {
                                    const [x, y] = [i * 4 + (q & 3), j * 4 + (q >> 2)];
                                    if (x < w && y < h) a[y * w + x] = leer && ((bits >>> (2 * q)) & 3) === 3 ? 0 : 1;
                                }
                            }
                        stufen.push({ w, a });
                    }
                } finally {
                    st.renderer = vor;
                }
                const m = { n: 0, ab: 0, zahl: 0, ansichten: 0, gewaehlt: 0, wo: [], front: 0, saum: [...sa].slice(0, 9).map((x) => +x.toFixed(3)) };
                const thr = PC.KARTEN_GESETZ.schwelle * 255;
                ab.ringe.forEach((ring, ri) => {
                    if (nurVorn && ring.hebung !== 0) return;
                    const t = ring.teiler,
                        [w0, h0] = [cw / t, ch / t],
                        V = (ring.h / h0) * t;
                    const saum = { seite: sa[ri], fuss: sa[4 + ri], nadel: sa[8] > 0.5 };
                    for (let v = 0; v < V; v++) {
                        const [x0, y0] = [(v % t) * w0, ring.y + Math.floor(v / t) * h0];
                        const rgba = new Uint8Array(w0 * h0 * 4);
                        let n0 = 0;
                        for (let y = 0; y < h0; y++)
                            for (let x = 0; x < w0; x++) {
                                const d = ab.albedo[((y0 + y) * ab.w + x0 + x) * 4 + 3] >= thr;
                                if (d) (n0++, (rgba[(y * w0 + x) * 4 + 3] = 255));
                            }
                        if (ring.hebung === 0 && v === 0) m.front = n0;
                        const st0 = PC.impostorMips(rgba, w0, h0, 1, null, 6, { saum }).stufen;
                        for (const k of [0, 1, 2]) {
                            if (!st0[k]) continue;
                            const [w, h] = [w0 >> k, h0 >> k],
                                G = stufen[k];
                            let [g, c, d] = [0, 0, 0];
                            for (let y = 0; y < h; y++)
                                for (let x = 0; x < w; x++) {
                                    const a = G.a[((y0 >> k) + y) * G.w + (x0 >> k) + x],
                                        b = st0[k].data[(y * w + x) * 4 + 3] ? 1 : 0;
                                    g += a;
                                    c += b;
                                    d += a !== b ? 1 : 0;
                                }
                            m.n += w * h;
                            m.ab += d;
                            m.gewaehlt += c;
                            m.ansichten++;
                            if (g !== c) (m.zahl++, m.wo.length < 4 && m.wo.push(`Ring ${ring.hebung}° Ansicht ${v} Stufe ${k}: Ablage ${g}, Kern ${c}`));
                        }
                    }
                });
                return m;
            };
            // die Mutante: der Text des Rechners mit EINER getauschten Stelle, seine Programme und die Bindung der Bühne neu
            const W0 = A.KARTE_RECHNER_WGSL;
            const neu = () => ((r._karteRechnerSatz = undefined), r._karteBuehneSatz?.rechen && (r._karteBuehneSatz.rechen.gruppe = null));
            const mutante = async (von, nach) => {
                if (!W0.includes(von)) return { fehlt: von };
                A.KARTE_RECHNER_WGSL = W0.replace(von, nach);
                neu();
                try {
                    return await messe(true);
                } finally {
                    A.KARTE_RECHNER_WGSL = W0;
                    neu();
                }
            };
            out.gesetz = await messe(false);
            out.m1 = await mutante("u32(floor(deck0 * f32(nA) + 0.5))", "u32(round(deck0 * f32(nA)))");
            out.m2 = await mutante("vor < floor(sum + 0.5)", "vor < floor(sum)");
            ren.dispose();
        } catch (e) {
            out.err = fehlerText(e);
        }
        return out;
    });
}

// ===== TEIL C4 — DER WIND WEHT IN DER WELT =====
// Dieselbe r184-Reihenfolge trägt jeder Stoff einer InstancedMesh (`_instanzMesh`): der positionNode läuft VOR der
// Instanz-Matrix. Addiert der Wind dort einen Versatz in Welt-Metern und Welt-Richtung, drehte und skalierte ihn die
// Matrix danach mit jedem Baum — jeder Baum bog sich in die Richtung seiner eigenen Drehung. Die Probe stellt EINE
// Säule (Vorlage 10 m, der Rinden-Stoff `_baumWindStoff` mit Wind-Daten) im Sturm (Wind-Zeile 1, Richtung +x, feste
// Wind-Uhr) in drei Instanz-Drehungen und zwei Skalen an DENSELBEN Anker und misst von oben den Versatz des Säulen-Bilds
// gegen die Säule ohne Wind (Schwerpunkt in Welt-Metern). Urteil: jeder Versatz zeigt in die Wind-Richtung (± 10°) und
// ist je Skala über die Drehungen gleich lang (± 10 %). Täter beim Namen: `_baumWindStoff` und `_instanzMatrixNode`.
const WIND_FAELLE = [
    { phi: 0, s: 1 },
    { phi: 90, s: 1 },
    { phi: -119, s: 1 },
    { phi: 0, s: 2 },
    { phi: 90, s: 2 },
    // die Wiese (`_windSwayOffset`, die Halme der Gras-Instanzen) liest dieselbe Naht
    { phi: 0, s: 1, stoff: "gras" },
    { phi: 90, s: 1, stoff: "gras" },
    { phi: -119, s: 1, stoff: "gras" },
];
function windUrteil(mess) {
    const v = [];
    const laenge = {};
    for (const m of mess) {
        const stoff = m.stoff || "rinde";
        const L = Math.hypot(m.dx, m.dz);
        // die Rinde weht in uWindDir (+x); die Wiese wiegt längs und quer zu uWindDir in der Phase ihres Fußes (`_windSwayOffset`,
        // derselbe Anker in jeder Drehung) — sie misst gegen ihre Drehung 0
        const ref = m.stoff ? mess.find((q) => q.stoff === m.stoff && q.phi === 0 && q.s === m.s) : null;
        const w0 = ref ? (Math.atan2(ref.dz, ref.dx) * 180) / Math.PI : 0;
        const w = (((((Math.atan2(m.dz, m.dx) * 180) / Math.PI - w0 + 540) % 360) + 360) % 360) - 180;
        if (!(L > 0.05))
            v.push(`${stoff} Drehung ${m.phi}° Skala ${m.s}: kein Versatz (${L.toFixed(3)} m) — die Probe ist blind`);
        else if (Math.abs(w) > 10)
            v.push(
                `${stoff} Drehung ${m.phi}° Skala ${m.s}: der Wind weht ${w.toFixed(0)}° neben der Welt-Richtung — er dreht mit der Instanz`
            );
        (laenge[stoff + " " + m.s] = laenge[stoff + " " + m.s] || []).push(L);
    }
    for (const sk of Object.keys(laenge)) {
        const L = laenge[sk];
        const lo = Math.min(...L),
            hi = Math.max(...L);
        if (lo > 0 && hi / lo > 1.1)
            v.push(
                `Skala ${sk}: Versatz ${lo.toFixed(2)}–${hi.toFixed(2)} m über die Drehungen — er hängt an der Drehung`
            );
    }
    return v;
}
async function windProbe(page) {
    return await page.evaluate(async (faelle) => {
        const out = { err: null, mess: [] };
        try {
            const T = THREE;
            const W = 256;
            const { ren } = await __fimpProbe(W, W, "rgba8");
            r._windUniformsEnsure();
            const wu = r._ensureWindCoupling(T.TSL);
            const anker = new T.Vector3(30, 0, -10);
            const halb = 2; // Bild-Halbbreite in m (von oben): 1,6 cm je Pixel
            const cam = new T.OrthographicCamera(-halb, halb, halb, -halb, 0.1, 200);
            cam.position.set(anker.x, 60, anker.z);
            cam.up.set(0, 0, -1);
            cam.lookAt(anker.x, 0, anker.z);
            cam.updateMatrixWorld(true);
            const rt = __messZiel(W, W);
            // der Schwerpunkt des Säulen-Bilds, Pixel → Welt (Bild-x = Welt +x, Bild-y (unten → oben) = Welt −z)
            const schwerpunkt = async (mesh) => {
                const buf = await __fimpBild(ren, rt, cam, mesh);
                let [n, sx, sy] = [0, 0, 0];
                for (let p = 0; p < W * W; p++) if (buf[p * 4 + 3] > 0) n++, (sx += p % W), (sy += (p / W) | 0);
                const w = (v) => (v / n + 0.5) * ((2 * halb) / W) - halb;
                return n ? { x: w(sx), z: -w(sy) } : null;
            };
            const baue = (phi, s, wind, stoff) => {
                const g = new T.CylinderGeometry(0.3, 0.3, 10, 8, 20);
                g.translate(0, 5, 0);
                g.setAttribute("aH0", new T.InstancedBufferAttribute(new Float32Array([10 * s]), 1));
                const mat = new T.MeshBasicNodeMaterial({ color: 0xffffff });
                if (wind && stoff === "gras")
                    mat.positionNode = T.TSL.positionLocal.add(
                        r._windSwayOffset(T.TSL, { hoehe: T.TSL.positionGeometry.y })
                    );
                else if (wind) r._baumWindStoff(mat, "bark", { ht: 10, delta: 0.3, an: 1 });
                const mesh = new T.InstancedMesh(g, mat, 1);
                mesh.frustumCulled = false;
                const M = new T.Matrix4().compose(
                    anker,
                    new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), (phi * Math.PI) / 180),
                    new T.Vector3(s, s, s)
                );
                mesh.setMatrixAt(0, M);
                mesh.instanceMatrix.needsUpdate = true;
                return mesh;
            };
            wu.uWindDir.value.set(1, 0);
            wu.uWindStrength.value = AnazhRealm.WEATHER_WIND_AMP;
            wu.uWindTime.value = 3.0;
            for (const f of faelle) {
                const ruhe = await schwerpunkt(baue(f.phi, f.s, false, f.stoff));
                const sturm = await schwerpunkt(baue(f.phi, f.s, true, f.stoff));
                const d = (k) => (ruhe && sturm ? +(sturm[k] - ruhe[k]).toFixed(3) : 0);
                out.mess.push({ ...f, dx: d("x"), dz: d("z") });
            }
            ren.dispose();
        } catch (e) {
            out.err = fehlerText(e);
        }
        return out;
    }, WIND_FAELLE);
}

hauptLauf(async () => {
    const [J, log] = [JSON.stringify, console.log]; // die Kurzformen der Auswertung
    await server.lausche(0);
    const errs = [];
    const E = (...x) => errs.push(...x);

    // ===== TEIL A — MECHANIK (Null-Renderer, HART) =====
    const browserA = await starteBrowser({ art: "webgl", frist: 180000 });
    const { page: pageA } = await bootPage(browserA, true);
    await installiereBacke(pageA);
    const A = await driveImpostor(pageA);
    const ruhe = await weltRuht(pageA);
    const Cs =[await kleberProbe(pageA, "bc"), await kleberProbe(pageA, "rgba8")];
    const C2s = [await vergroessertProbe(pageA, "bc"), await vergroessertProbe(pageA, "rgba8")];
    const C10 = await gesetzProbe(pageA);
    const C4 = await windProbe(pageA);
    await browserA.close();

    log("=== P5/BÄCKER-VEREINIGUNG + W6 DER EINE KARTEN-ATLAS — TEIL A: MECHANIK (Null-Renderer) ===");
    log(`  Worker ready: ${A.ready}`);
    log(`  Atlas-Zelle: ${J(A.rec)}`);
    log(`  Atlas (Quad/Material geteilt, Schichten): ${J(A.atlas)}`);
    log(`  Gruppen (Streu ×2 Arten + gesetzt): ${J(A.gruppen)}`);
    if (A.err) log(`  Fehler: ${A.err}`);

    // je Befund der Mechanik: fehlt er, die erste Zeile, sonst jedes falsche Merkmal beim Namen
    const merkmale = (o, fehlt, je) =>
        E(...(o ? Object.keys(je).filter((k) => !o[k]) : [null]).map((k) => "A: " + (k ? je[k] : fehlt)));
    if (!A.ready) E("A: der Worker wurde nicht ready");
    merkmale(A.rec, "keine Atlas-Zelle entstanden (die Gestalt lud nicht?)", {
        imAtlas: "die Zelle steht nicht im EINEN Atlas (_impostorAtlas().zellen)",
        hasFrame: "die Zelle hat keinen Rahmen",
        keineSaison: "der Zell-Schlüssel trägt eine Saison",
    });
    merkmale(A.atlas, "keine Karten-Flats (Eiche + Fichte) entstanden", {
        quadGeteilt: "zwei Arten tragen verschiedene Quads (je Karte eine Geometrie)",
        materialGeteilt: "zwei Arten tragen verschiedene Materialien (je Karte ein Programm)",
        billboard: "das Atlas-TSL-Wiring kam nicht zustande (kein Billboard-Marker)",
        schichtenVerschieden: "zwei Arten teilen dieselbe Atlas-Schicht",
        texturen: "der Atlas trägt keine Array-Texturen für seine Zellen",
    });
    if (A.gruppen) {
        const G = A.gruppen;
        if (G.karten.length !== 1)
            E(`A: ${G.karten.length} Karten-Gruppen statt EINER (${G.karten.slice(0, 4).join(" · ")})`);
        if (!G.slotGruppen.every((k) => k === "impostor#fimp:atlas"))
            E(`A: die Probe-Slots liegen nicht in der Atlas-Gruppe (${G.slotGruppen.join(" · ")})`);
        if (!G.instanziert) E("A: aKarte ist kein Instanz-vec4 der Karten-Gruppe");
        if (!(G.vertexPuffer <= 8))
            E(
                `A: die Karten-Pipeline trägt ${G.vertexPuffer} Vertex-Puffer (WebGPU-Grenze 8): ${G.attribute.join(" · ")}`
            );
        else {
            if (J(G.zellen) !== J(G.erwartet))
                E(`A: aKarte.x je Slot ${J(G.zellen)} ≠ ${J(G.erwartet)}`);
            const rOk = G.rahmen.every((v, i) => Math.abs(v - G.erwartetRahmen[i]) < 1e-5);
            if (!rOk) E(`A: aKarte.yz je Slot ${J(G.rahmen)} ≠ ${J(G.erwartetRahmen)}`);
            // die Sichthöhe der Maske: die Höhe der Höhen-Stufe × Instanz-Skala (der aH0-Stempel der L1), frei = positiv,
            // VOLL (verdeckt, Brücke, die Stufe im Halt — K36) = negativ
            const sOk = G.sicht.every(
                (v, i) => v < 0 === G.voll[i] && Math.abs(Math.abs(v) - G.erwartetSicht[i]) < 1e-3 * Math.max(1, G.erwartetSicht[i])
            );
            if (!sOk) E(`A: aKarte.w je Slot ${J(G.sicht)} ≠ ±${J(G.erwartetSicht)} voll ${J(G.voll)} (Sichthöhe × Skala)`);
        }
    }
    if (A.strich) {
        const s = A.strich;
        log(`  Strich-Wand am Graphen: ${J(s)} · Selbsttest ${J(A.strichSelbst)}`);
        // die Albedo je Ansicht zweimal — die Farbe am Ort, die Deckung am Versatz (A3, Kopf 25) — und die Normale der nächsten (1)
        // mit Gradienten der stetigen Koordinate, die Tiefe an der Ecke auf ihrer Stufe (heil-laub-tiefe), nie im Fragment
        // (frag: depthNode → frag_depth)
        if (!(s.gradMap === 4 && s.gradNmap === 1 && !s.frag && s.ohne === 0 && s.springend === 0))
            E(`A: Strich-Wand — Albedo 4 (Farbe 2 · Deckung 2) · Normale 1 stetig abgeleitet, keine Probe ohne, keine Tiefe im Fragment (${J(s)})`);
        // DER TÄTER BEIM NAMEN: genau die Deckung je Ansicht wandert; Farbe und Normale am Versatz verwaschen die Karte
        if (!(s.versatzMap === 2 && s.gradMap - s.versatzMap === 2 && s.versatzNmap === 0))
            E(`A: Farbe am Versatz — die Karte liest ${s.versatzMap} von ${s.gradMap} Albedo-Proben und ${s.versatzNmap} Normalen am Versatz des Laubs (Soll 2 · 0: nur die Deckung wandert)`);
        log(`  Versatz-Selbsttest (Farbe am Versatz, Karte bis Kopf 24): ${J(A.versatzSelbst)}`);
        if (!(A.versatzSelbst?.versatzMap === 1 && A.versatzSelbst.gradMap === 1))
            E(`A: Versatz-Selbsttest blind — die Probe am Versatz zählt ${J(A.versatzSelbst)}`);
        // das Relief: das Fragment liest die Tiefe je Texel (≥ 2 — zwei Ansichten), seine Mutante ohne Gänge keine
        if (!(s.relief >= 2 && A.reliefOhne === 0)) E(`A: _relief liest ${s.relief}, ohne Gänge ${A.reliefOhne}`);
        if (!(A.strichSelbst?.ohne === 1 && A.strichSelbst.springend === 1 && A.strichSelbst.frag))
            E("A-SELBSTTEST: ein Atlas-Stoff ohne Gradienten oder mit springender Ableitung bleibt ungesehen");
    } else if (A.ready) E("A: die Strich-Proben liefen nicht");

    const OHNE_BC = "  (die Welt wählt auf dem Probe-Renderer rgba8 — WebGL2 bzw. ohne texture-compression-bc; die BC-Stufe misst die Werkbank)";
    log(`\n  RUHE VOR TEIL C: die Welt steht nach ${ruhe.takte} Takten · mit einer wartenden Karte: ${ruhe.karte}`);
    if (ruhe.karte) E("C: eine wartende Karte bricht die Ruhe nicht (`_weltSteht` true)");
    for (const C of Cs) {
        const F = `C[${C.fmt}]`;
        log(
            `\n=== TEIL C [${C.fmt}] — DIE KARTEN-WAND (Layout + befreite Slots zeichnen NICHTS, echter Renderer) ===`
        );
        if (C.ohneFeature) {
            log(OHNE_BC);
            continue;
        }
        log(`  geschrieben ${C.geschrieben} · Wiring ${C.billboard} · Eichung der Lese-Richtung ${J(C.eichung)}`);
        log(`  LAYOUT (Karte: links oben opak) — Quadranten px und Zeilen ${J(C.layout)} · Schirm-Box ${J(C.box)}`);
        log(`  Selbsttest Monster-Slot (Skala 1000, MUSS fluten) ${C.monsterPx} px · verdichtet (count 1, der Lebende in Slot 0) ${C.umzug} · nach _archGroupFree lebend ${C.lebtPx} px, befreit ${C.totPx} px`);
        if (C.err) {
            log(`  Fehler: ${C.err}`);
            E(`${F}: Karten-Probe brach ab — ${C.err}`);
            continue;
        }
        if (!C.billboard) E(`${F}: das Atlas-TSL-Wiring kam nicht zustande (kein Billboard-Marker)`);
        if (!C.geschrieben) E(`${F}: die kodierte Schicht wurde nicht in den Atlas geschrieben`);
        if (!(C.eichung && C.eichung.markerPx > 4)) E(`${F}: die Eichung sah den Marker nicht (Probe blind)`);
        const L = C.layout || {};
        const rest = (L.ro || 0) + (L.lu || 0) + (L.ru || 0);
        if (!(L.lo > 40 && L.lo > 6 * rest))
            E(
                `${F}: die Karte steht NICHT links oben (lo ${L.lo} · Rest ${rest}) — Layout gedreht oder gespiegelt`
            );
        if (!(C.monsterPx > 200))
            E(
                `${F}-SELBSTTEST: der Monster-Slot flutete den Schirm NICHT (${C.monsterPx} px) — die Linse ist blind`
            );
        if (C.fremd?.length)
            E(`${F}: die Welt lieferte in den Probe-Atlas (${C.fremd.join(", ")}) — Teil C begann vor der Ruhe`);
        if (!C.umzug) E(`${F}: _archGroupFree verdichtete nicht (count, Marke oder Matrix des Umzugs falsch)`);
        if (!(C.lebtPx > 40))
            E(`${F}: der LEBENDE Slot zeichnet zu wenig (${C.lebtPx} px ≤ 40) — die Probe ist blind`);
        if (!(C.totPx <= 8))
            E(`${F}: der befreite Slot zeichnet noch ${C.totPx} px (> 8) — die Gruppe ist NICHT dicht`);
        // C5 DAS WACHSEN (der EINE Abschied, `_texturAbschied`)
        log(`  C5 WACHSEN: ${(C.wachsen || []).join(" · ") || "GRÜN"} · Selbsttest: ${C.wachsenSelbst}`);
        for (const f of C.wachsen || ["keine Messung"]) E(`${F} C5: ${f}`);
        // C6 AUS JEDER BLICK-HEBUNG (lod.K3): je Soll-Hebung Deckung ≥ 0,75 und IoU ≥ 0,65; die waagrecht gebackene Karte fällt von oben
        const O = C.oben || { je: {} };
        const hb = (p, w) => `${p}° ${w.deckung}/${w.iou}`;
        log(`  C6 HEBUNG [${C.fmt}]: ${Object.entries(O.je).map(([p, w]) => hb(p, w.karte)).join(" · ")} | waagrecht ${O.je[80] ? hb(80, O.je[80].selbst) : "—"} · Ringe ${O.hebungen} · Schicht ${O.schichtB} B`);
        for (const p of [-20, 0, 40, 80])
            if (!(O.je[p]?.karte.deckung >= 0.75 && O.je[p].karte.iou >= 0.65)) E(`${F} C6: aus ${p}° ${J(O.je[p] && O.je[p].karte)} (Soll Deckung ≥ 0,75, IoU ≥ 0,65)`);
        if (!(O.je[80]?.selbst.iou < 0.65)) E(`${F} C6-SELBSTTEST: die waagrecht gebackene Karte besteht von oben — die Linse ist blind`);
        // C7 DIE TIEFE: vor der Tafel steht die Karte wie ihre Gestalt (≥ 0,6), ohne die Tiefe nicht (< 0,2)
        const Ti = C.tiefe || {},
            teil = (n) => +(n / Math.max(1, Ti.gestalt)).toFixed(3);
        log(`  C7 TIEFE [${C.fmt}]: vor der Tafel Gestalt ${Ti.gestalt} px (Soll ≥ 80) · Karte ${teil(Ti.karte)} (Soll ≥ 0,6) · ohne Tiefe ${teil(Ti.selbst)} (MUSS < 0,2)`);
        if (!(Ti.gestalt >= 80 && teil(Ti.selbst) < 0.2)) E(`${F} C7-SELBSTTEST: die Gestalt steht nicht vor der Tafel oder die Karte ohne Tiefe nicht dahinter — die Linse ist blind`);
        else if (!(teil(Ti.karte) >= 0.6)) E(`${F} C7: die Karte steht hinter der Tafel — ihre Ecken lesen ihre Tiefe nicht (vertexNode)`);
        // C8 JENSEITS DER FERN-EBENE zeichnet die Karte nichts (Selbsttest: C6 aus 0°, dieselbe Karte diesseits)
        if (C.fern) E(`${F} C8: jenseits der Fern-Ebene ${C.fern} px`);
    }
    {
        log("\n=== TEIL C4 — DER WIND WEHT IN DER WELT (eine Säule im Sturm, drei Drehungen, zwei Skalen) ===");
        if (C4.err) E(`C4: Wind-Probe brach ab — ${C4.err}`);
        else {
            for (const m of C4.mess)
                log(`  ${m.stoff || "rinde"} Drehung ${m.phi}° Skala ${m.s}: Versatz (${m.dx}, ${m.dz}) m`);
            if (C4.mess.length !== WIND_FAELLE.length) E("C4: nicht jeder Fall gemessen — die Probe ist blind");
            E(...windUrteil(C4.mess).map((x) => "C4: " + x));
        }
        // je Fall Skala s, der Versatz bei 0° (a, b) und bei 90° (c, d)
        const w = (s, a, b, c, d) => windUrteil([{ phi: 0, s, dx: a, dz: b }, { phi: 90, s, dx: c, dz: d }]).length;
        const [selbstRot, selbstLang, selbstGruen] = [w(1, 0.8, 0, 0, -0.8) === 1, w(2, 0.8, 0, 1.6, 0) === 1, !w(1, 0.8, 0.02, 0.79, -0.03)];
        log(
            `  Selbsttest: der gedrehte Wind feuert ${selbstRot} · der skalierte feuert ${selbstLang} · der Welt-Wind schweigt ${selbstGruen}`
        );
        if (!(selbstRot && selbstLang && selbstGruen))
            E("C4-SELBSTTEST: das Wind-Urteil unterscheidet Welt- und Instanz-Wind nicht");
    }
    for (const C2 of C2s) {
        const F = `C2[${C2.fmt}]`;
        log(
            `\n=== TEIL ${F} — DIE VERGRÖSSERTE KARTE (Treppe der Kanten-Kontur, ein Texel ~${C2.pxJeTexel} px) ===`
        );
        if (C2.ohneFeature) {
            log(OHNE_BC);
            continue;
        }
        if (C2.err) {
            E(`${F}: Kanten-Probe brach ab — ${C2.err}`);
            continue;
        }
        const k = C2.kante || {},
            s = C2.selbst || {};
        log(`  glatte Kante: Treppe ${k.treppe} über ${k.zeilen} Zeilen (Soll ≤ 0,35) · Selbsttest 8-Texel-Stufen: Treppe ${s.treppe} über ${s.zeilen} Zeilen (MUSS > 0,6)`);
        if (!(k.zeilen >= 40))
            E(`${F}: die Kante liegt nicht im Bild (${k.zeilen} Zeilen) — die Probe ist blind`);
        else if (!(k.treppe <= 0.35))
            E(
                `${F}: die vergrößerte Karte steht in Texel-Treppen (Treppe ${k.treppe} > 0,35) — _liesA liest sie nicht kubisch`
            );
        if (!(s.zeilen >= 40 && s.treppe > 0.6))
            E(`${F}-SELBSTTEST: die 8-Texel-Stufen stehen nicht treppig (${s.treppe}) — die Linse ist blind`);
    }
    {
        log("\n=== TEIL C10 — DIE ABLAGE WÄHLT, WAS DER KERN WÄHLT (die BC1-Stufen der Schicht gegen phyto-core impostorMips) ===");
        const z = (m) => (m.fehlt ? `der Text „${m.fehlt}“ fehlt im Rechner` : `${m.ab} von ${m.n} Texeln anders, ${m.zahl} von ${m.ansichten} Ansichten mit anderer Zahl`);
        if (C10.ohneFeature) log(OHNE_BC);
        else if (C10.err) E(`C10: die Gesetz-Probe brach ab — ${C10.err}`);
        else {
            const G = C10.gesetz;
            log(`  Ablage gegen Kern: ${z(G)} · gewählt ${G.gewaehlt} · von vorn deckt die Probe ${G.front} Texel · Saum ${J(G.saum)}`);
            log(`  Selbsttest (m1) M zur geraden Zahl gerundet (MUSS an der Zahl fallen): ${z(C10.m1)} · (m2) der Stamm rundet ab (MUSS > ${GESETZ_TEXEL_MAX} Texel): ${z(C10.m2)}`);
            // die Probe trägt, was sie prüft: Krone und Stamm (ein Kronen-Fuß im Ring 0°), die halbe Zahl der Stufe 1
            if (!(G.n > 500000 && G.gewaehlt > 10000 && G.saum[5] > 0 && G.front % 8 === 2))
                E(`C10: die Probe ist blind — ${G.n} Texel, ${G.gewaehlt} gewählt, Kronen-Fuß ${G.saum[5]}, von vorn ${G.front} Texel (Soll 4 n + 2 mit geradem n)`);
            if (G.zahl) E(`C10: ${G.zahl} Ansichten der Ablage wählen eine andere Zahl Texel als der Kern (M) — ${G.wo.join(" · ")}`);
            if (G.ab > GESETZ_TEXEL_MAX) E(`C10: die Ablage wählt ${G.ab} Texel anders als der Kern (höchstens ${GESETZ_TEXEL_MAX}) — zwei Gesetze`);
            if (!(C10.m1.zahl > 0)) E(`C10-SELBSTTEST (m1): M zur geraden Zahl gerundet bleibt ungesehen (${z(C10.m1)}) — die Linse ist blind`);
            if (!(C10.m2.ab > GESETZ_TEXEL_MAX)) E(`C10-SELBSTTEST (m2): der abgerundete Stamm bleibt ungesehen (${z(C10.m2)}) — die Linse ist blind`);
        }
    }
    server.close();
    wandEnde(errs, "die Welt-Fernstufe liest die im Welt-Renderer gebackene Karte über EINEN Karten-Atlas (eine Gruppe, ein Material, Schicht + Rahmen je Instanz), die Karte steht richtig herum und in der Tiefe ihrer Gestalt, befreite Slots zeichnen nichts (die Gruppe verdichtet), jede Atlas-Stichprobe trägt die Gradienten der stetigen Koordinate (kein Stamm-Strich).");
});
