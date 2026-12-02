// licht-linsen.cjs — DIE LICHT-LINSEN der Werkbank (Gebot 10): je Linse ein Seiten-Teil (`LINSEN_INSTALL`) und ihr reines Urteil.
// __albedoSicht (`albedo`: die diffuse Albedo unter weißem Umgebungslicht π − 0, Karte 0,180) · __lichtBilanz (`licht`) ·
// __nahFernSicht (`albedo --nah-fern`) · __laubGegenlicht (`licht --laub`) · __tagKurve (`licht --tag`): unten je ihr Gesetz.
// Die Albedo-Linsen rendern in ein EIGENES Ziel (linear, ungetont — r184 tont nur die Ausgabe). Drei Fallen:
// - `readRenderTargetPixelsAsync` richtet jede Zeile auf 256 Byte aus (bytesPerRow);
// - bei ruhendem Loop schaltet niemand den NODE-FRAME weiter (vor jedem Render `nodeFrame.update()`), und Meshes einer
//   `BundleGroup` folgen `visible` erst nach `needsUpdate`;
// - ein 8-Bit-Ziel quantisiert die lineare Albedo in 0,0039 — die Albedo-Schüsse lesen rgba16float.
// Die Luma (Rec. 709) liest jede Linse aus abnahme-urteil (`luma709`; in der Seite global über ABNAHME_INSTALL).
const { luma709, cielab, linSrgb } = require("./abnahme-urteil.cjs");

// DIE AUSWERTUNG beider Albedo-Linsen (Welt r184 und Labor r128 lesen DIESE Funktion): `hell`/`dunkel` sind lineare
// RGBA-Werte (Float32, je Pixel 4), `deckung` die Alpha-Schwelle eines gezählten Pixels. Albedo = hell − dunkel (die
// Emission und jedes Licht außer dem Umgebungslicht fallen heraus), dazu das Bild (sRGB-kodiert, Rest magenta).
// DIE PIXEL IN EINER LISTE (w4-stationen-schnell-a, 31.10.): je Pixel der Deckung a0 a1 a2 Emission flach hintereinander, die
// Luma je Pixel einmal (`luma709` am Versatz), jede Gruppe eine Wahl über den Index — bis dahin je Pixel ein eigenes Feld, je
// Gruppe ein Filter und zwei Sortierungen mit Vergleicher (Node, 4 Blicke 640 × 400, 265 k Pixel: 491 → 214 ms); Summen in
// derselben Reihe, dieselben Quantile, jede Zahl bit-gleich (Deckung 0 bis 100 % geprüft)
function albedoAuswerten(hell, dunkel, W, H, deckung, name) {
    const pix = [];
    for (let i = 0; i < W * H; i++) {
        if (!(hell[i * 4 + 3] > deckung)) continue;
        for (let c = 0; c < 3; c++) pix.push(Math.max(0, hell[i * 4 + c] - dunkel[i * 4 + c]));
        pix.push((dunkel[i * 4] + dunkel[i * 4 + 1] + dunkel[i * 4 + 2]) / 3);
    }
    const n = pix.length / 4;
    const ya = Float64Array.from({ length: n }, (_x, k) => luma709(pix, k * 4));
    // das Mittel der Pixel k, für die `wahl(k)` gilt
    const mittel = (wahl) => {
        let [m, z] = [[0, 0, 0, 0], 0];
        for (let k = 0; k < n; k++) if (wahl(k) && ++z) for (let c = 0; c < 4; c++) m[c] += pix[k * 4 + c];
        m = m.map((v) => v / z);
        return z
            ? {
                  anteil: +(z / Math.max(1, n)).toFixed(2),
                  rgb: m
                      .slice(0, 3)
                      .map((v) => +v.toFixed(4))
                      .join("/"),
                  Y: +luma709(m).toFixed(4),
                  emission: +m[3].toFixed(3),
              }
            : null;
    };
    const istGruen = (k) => pix[k * 4 + 1] > pix[k * 4] * 1.08 && pix[k * 4 + 1] > pix[k * 4 + 2] * 1.08;
    const ys = ya.filter((_y, k) => !istGruen(k)).sort();
    const med = ys.length ? rang(ys) : 0;
    const yAll = ya.slice().sort();
    const q = (f) => (yAll.length ? +rang(yAll, f).toFixed(3) : null);
    const img = { data: new Uint8ClampedArray(W * H * 4) };
    for (let i = 0; i < W * H; i++) {
        const o = i * 4;
        // Die Zeilen des Ziels laufen von unten nach oben (WebGL) bzw. oben nach unten (WebGPU) — das Bild ist nur
        // Augenschein, die Zahlen hängen nicht an der Zeilen-Ordnung.
        // das Alpha setzt `__png` deckend (welt-boot)
        if (!(hell[o + 3] > deckung)) {
            img.data[o] = img.data[o + 2] = 255; // Magenta (Grün bleibt 0)
            continue;
        }
        for (let c = 0; c < 3; c++)
            img.data[o + c] = Math.round(255 * linSrgb(Math.min(1, Math.max(0, hell[o + c] - dunkel[o + c]))));
    }
    return {
        name,
        pixel: n,
        gesamt: mittel(() => true),
        gruen: mittel(istGruen),
        hell: mittel((k) => !istGruen(k) && ya[k] >= med),
        dunkel: mittel((k) => !istGruen(k) && ya[k] < med),
        Yq: [q(0.05), q(0.25), q(0.5), q(0.75), q(0.95)].join("/"),
        png: __png(img.data, W, H),
    };
}

// DER STOFF EINES WIRTS-MATERIALS (Welt und Labor lesen DIESE Funktion): sein Schlüssel im Material-Cache (`_foundryMats`,
// `budgetStoff`): Art|Rauheit|Metall|flach|Umgebung … |cc:<k>@<r> … |v:<Seh-Klasse> → { kind, r, mt, cc, seh, schluessel }
function wirtStoff(k) {
    const t = k.split("|");
    const zahl = (i) => (t.length > i && /^-?\d/.test(t[i]) ? Number(t[i]) : null);
    const cc = /\|cc:([\d.]+)@/.exec(k);
    const v = /\|v:([a-z]+)/.exec(k);
    return { kind: t[0], r: zahl(1), mt: zahl(2), cc: cc ? Number(cc[1]) : 0, seh: v ? v[1] : null, schluessel: k };
}

// DER STOFF-WÄHLER einer Tafel-Zeile (Welt und Labor lesen DIESE Funktion): `s` = { kind, r, mt, cc, seh } des
// gezeichneten Materials, `sel` = { kind (Regex), seh, r/mt/cc: [min, max] } — jedes genannte Feld muss passen.
function stoffPasst(sel, s) {
    if (!sel) return true;
    if (!s) return false;
    if (sel.kind && !new RegExp(sel.kind).test(s.kind || "")) return false;
    if (sel.seh && s.seh !== sel.seh) return false;
    for (const f of ["r", "mt", "cc"])
        if (sel[f]) {
            const v = s[f];
            if (!(typeof v === "number" && v >= sel[f][0] && v <= sel[f][1])) return false;
        }
    return true;
}

// DIE TAFEL-BLICKE beider Albedo-Seiten (Welt und Labor lesen DIESE Liste): vier Dreiviertel-Seiten von schräg oben und der
// Blick von oben, je auf die Hülle des Exemplars (Abstand 2,6 × Halbmesser, Öffnung 35°).
const TAFEL_BLICKE = [
    [1, 0.45, 1.2],
    [-1.2, 0.45, 1],
    [-1, 0.45, -1.2],
    [1.2, 0.45, -1],
    [0.05, 1, 0.05],
];

function albedoSicht(opts) {
    return (async () => {
        const T = window.THREE;
        const sc = st.scene,
            rend = st.renderer;
        rend.setAnimationLoop(null);
        const W = opts.w,
            H = opts.h;
        // Die Klasse ist die Täter-Klasse des Stamms (`_taeterKlasse` — dieselbe wie Draw-Zähler, Puffer-Zensus und
        // Flugschreiber). Keinen Schuss bekommen das Wasser (es spiegelt), der Himmel und der Mensch (Spieler, Peers).
        const klasse = (o) => {
            for (let p = o; p && p !== sc; p = p.parent) if (p.userData?.isHydrosphere) return "wasser";
            return r._taeterKlasse(o);
        };
        const pp = st.playerMesh.position;
        // DIE TAFEL setzt fehlende Exemplare VOR der Inventur (sie sollen in der Mesh-Liste stehen); was sie setzt, bleibt
        // in der Welt — nach einer Tafel misst kein Band mehr in derselben Welt.
        const exemplare = [];
        // DER TAKT DER TAFEL ist der Takt der Werkbank und sein Bild (`__werkTakt`; die Tafel misst nur in ihr): bis 31.10. schlief
        // ein eigener Zwilling je Takt 50 ms — an Genesis trugen die rund 680 Takte einer Tafel (die gesetzten Exemplare, das Auge
        // der Stufen je Zeile und Uhr) 34 s Schlaf, nie das Werk; Bedingung und Zahl der Takte bleiben.
        // DER SATZ STEHT (ein Bau-Ereignis, nie eine Zahl von Takten): ein Bau-Bereich über BAU_SATZ_STUECK tritt in Raten
        // in seinen Satz (`_bauSatzRateNeu`) und zeichnet erst nach der letzten — offen steht er im EINEN Wort der Welt
        // (`_weltOffen().bau`). Mit dem Takt der Werkbank (w4-stationen-schnell-a2, 007ec392) legt nur jeder zweite bis dritte Takt
        // der Tafel den Satz (der Takt rendert nicht jedes Mal): die 20 gezählten Takte nach der Stufe trugen vom Haus L0 (drei
        // Bereiche, 185k Ecken) nur den ersten — Dach und Gebälk fehlten im Schuss (Radeon, Genesis: Haus 0,2677 statt 0,1592,
        // L1/L0 0,569; an 6dcad1b0 0,1592, an 91cf1ea3 kein Pixel). Jedes Warten der Tafel endet erst, wenn der Satz steht; steht
        // er nach 600 Takten nicht, bricht die Tafel beim Namen (`__deckel`), nie mit einem halben Haus
        const ticke = async (n, fertig) => {
            for (let i = 0; i < n && !fertig(); i++) await window.__werkTakt();
            for (const weiter = window.__deckel("Bau-Satz", 600, false); r._weltOffen().bau && weiter(); )
                await window.__werkTakt();
        };
        for (const z of opts.zeilen) {
            const ex = z.welt?.exemplar || {};
            let pos = null,
                gesetzt = false,
                verweigert = null,
                eintrag = null,
                kreatur = null;
            if (ex.typ === "architektur") {
                let best = null;
                for (const e of st.architectures || [])
                    if (e && e.type === ex.name && e.position) {
                        const d = Math.hypot(e.position.x - pp.x, e.position.z - pp.z);
                        // `nah`: nur ein Exemplar so nah am Spieler, dass es in seiner Mesh-Stufe zeichnet — ein fernes
                        // trägt die Karte des Atlas (fimp), deren Stoff keine Zeile trennt; sonst setzt die Linse es
                        // `nah: 0`: nie ein fremdes — die Zeile setzt ihr Exemplar mit ihrer Saat (der Lack des GT
                        // folgt dem LACK_GESETZ der Saat)
                        if (d <= (ex.nah != null ? ex.nah : 80) && (!best || d < best.d)) best = { e, d };
                    }
                let e = best && best.e;
                if (!e) {
                    // Der Platz des gesetzten Exemplars: fest neben dem Spieler (Versatz der Zeile), auf dem Boden.
                    const off = ex.versatz || [8, 8];
                    const x = pp.x + off[0],
                        zz = pp.z + off[1];
                    e = r.spawnArchitecture(
                        ex.name,
                        { x, y: r._voxelSurfaceY(x, zz) + 0.5, z: zz },
                        { seed: ex.seed || 7 }
                    );
                    gesetzt = true;
                    // ein verweigerter Platz (der Genesis-Platz ist Grundriss gegen Natur, die Eiche bei 8/8 fiel) ist
                    // ein Befund der Zeile beim Namen — nie der Spieler als stilles Ersatz-Exemplar
                    if (!e) verweigert = `das Exemplar ${ex.name} ließ sich bei ${x.toFixed(1)}/${zz.toFixed(1)} nicht setzen`;
                }
                if (e) {
                    await ticke(600, () => r._archIsRendered(e));
                    // Ein frisch gesetztes Exemplar zieht seine Instanz-Gruppe erst im nächsten Takt nach.
                    await ticke(gesetzt ? 20 : 0, () => false);
                    pos = new T.Vector3(e.position.x, e.position.y, e.position.z);
                    eintrag = e;
                }
            } else if (ex.typ === "tier") {
                const tierOf = (c) => {
                    let top = c;
                    while (top?.parent && top.parent !== sc) top = top.parent;
                    return top?.userData?._tierBaum ? top.userData.soul : null;
                };
                let best = null;
                for (const c of st.creatures || [])
                    if (c?.position && tierOf(c) === ex.name) {
                        const d = Math.hypot(c.position.x - pp.x, c.position.z - pp.z);
                        if (d <= 30 && (!best || d < best.d)) best = { c, d };
                    }
                let c = best && best.c;
                if (!c) {
                    const off = ex.versatz || [-8, 4];
                    const x = pp.x + off[0],
                        zz = pp.z + off[1];
                    c = r.spawnCreatureAt(x, r._voxelSurfaceY(x, zz) + 0.5, zz, "happy", ex.name, {
                        precise: true,
                    });
                    gesetzt = true;
                }
                if (c) {
                    await ticke(gesetzt ? 120 : 0, () => false);
                    window.__halten?.();
                    // sein Fell bestellt die Tafel an der Inventur (DIE BESTELLUNG DES LEIBS, unten)
                    pos = c.position.clone();
                    kreatur = c;
                }
            } else if (ex.typ === "mensch") {
                // derselbe Bau wie Spieler und Bewohner, mit der Wahl des Labors (material.K1)
                const [x, zz] = [pp.x + 4, pp.z - 4];
                const g = r._buildHumanGroup(Object.assign({}, window.__koerperCore.START_PARAMS, ex.wahl));
                g.name = "mensch";
                g.position.set(x, r._voxelSurfaceY(x, zz) + AnazhRealm.PLAYER_FOOT_OFFSET, zz);
                sc.add(g);
                gesetzt = true;
                await ticke(20, () => false);
                pos = g.position.clone();
                kreatur = g; // der Leib der Zeile (der Schuss zeichnet nur ihn, s. u.)
            }
            else if (ex.typ === "boden" && ex.wald) {
                // DER WALD-BODEN AN SEINER STELLE (A5, Radeon): der Boden ist ein Feld, die Ratsche misst ihn an
                // EINER festen Stelle (`stelle`, Welt-x/z), nie an einer Suche um den Spieler. Dort steht das Wald-Gesetz (der Bestand
                // `_forestCellDarts` → `_wildnisTraegt`): ≥ `baeume` stehende Bäume binnen `r` m, keiner näher als `frei` m.
                const W0 = ex.wald,
                    C = AnazhRealm.FOREST.cell,
                    seedInt = r._forestSeedInt(),
                    [x, zz] = ex.stelle;
                let b = 0,
                    nah = Infinity;
                for (let gz = Math.floor((zz - W0.r) / C); gz <= Math.floor((zz + W0.r) / C); gz++)
                    for (let gx = Math.floor((x - W0.r) / C); gx <= Math.floor((x + W0.r) / C); gx++)
                        for (const d of r._forestCellDarts(gx, gz, seedInt)) {
                            const dd = Math.hypot(d.x - x, d.z - zz);
                            if (dd < W0.r && r._wildnisTraegt(d.x, d.z)) {
                                b++;
                                nah = Math.min(nah, dd);
                            }
                        }
                if (b >= W0.baeume && nah > W0.frei && r._landAt(x, zz) && !r._nassAt(x, zz))
                    pos = new T.Vector3(x, r._voxelSurfaceY(x, zz), zz);
                else verweigert = `die Stelle ${x}/${zz} trägt keinen Wald-Boden (${b} Bäume, der nächste ${nah.toFixed(1)} m)`;
            }
            exemplare.push({ zeile: z, pos, gesetzt, verweigert, eintrag, kreatur });
        }
        // DAS AUGE DER STUFE AM EXEMPLAR (`exemplar.stufe`): die Welt wählt die Stufe n ihres Exemplars von einem Auge
        // in ihrem Abstand (`_lodAuge`, das EINE Auge der Stufen), bis sie steht. Die Schüsse danach ticken nicht — die Wahl
        // bleibt bis zur Inventur; EIN solches Exemplar je Messung.
        const nahe = exemplare.filter((x) => x.eintrag && Number.isInteger((x.zeile.welt.exemplar || {}).stufe));
        if (nahe.length > 1) throw new Error(`stufe: ${nahe.length} Exemplare — das Auge der Stufen steht an EINEM`);
        for (const x of nahe) {
            const e = x.eintrag,
                n = x.zeile.welt.exemplar.stufe,
                D = AnazhRealm.LOD_DISTANCES;
            const zeigt = () => {
                for (const g of st.archInstanceGroups.values())
                    if (g?.slotEntry && g.mesh && (r._taeterKlasse(g.mesh) || "").endsWith(":L" + n))
                        for (let i = 0; i < (g.liveCount || 0); i++) if (g.slotEntry[i] === e) return true;
                return false;
            };
            // der Abstand in der EINEN Wahrnehmungs-Distanz der Wahl (`_lodPerceptionDistance`, linear im Abstand): ein hoher
            // Baum schaltet später — die Fichte (26,7 m) stand aus 19 m noch in L0
            const vh = r._lodTreeVisHeight(e),
                f = vh > 0 ? r._lodPerceptionDistance(1, vh) : 1;
            const ab = [4.2, (D.thresh01 + D.thresh12) / 2, D.thresh12 * 1.6][n] / f / Math.SQRT2;
            const auge = new T.Vector3(e.position.x + ab, e.position.y + 1.7, e.position.z + ab);
            r._lodAuge = () => auge;
            try {
                await ticke(600, zeigt);
                await ticke(20, () => false);
            } finally {
                delete r._lodAuge;
            }
            if (!zeigt()) x.verweigert = `das Exemplar zeigt seine Stufe ${n} nicht (30 s)`;
        }
        // DIE UHREN DER TAFEL (`uhren` 0..1, material.K3 Staffel 2): nach den Takten steht die Bühne zu jeder (ihr Wort `uhr`, wie
        // `__laubGegenlicht`; bis w4-himmel-uhr sprang der Uhr-Schreiber hinter der Bühne des Mittags) — eine Stufe, deren Ton an
        // einer Hand-Konstante hinge, bräche an der zweiten Uhr; Emission fällt in hell − dunkel heraus. Die Schüsse ticken nicht mehr.
        // DIE GESTELLTE STUFE TRÄGT JEDE UHR (w13-gtx-proben): Exemplar und Stufe stehen EINMAL, je Uhr nur Bühne, Inventur und
        // Schüsse (bis dahin stellte die Werkbank jede Uhr in einem eigenen Gang: zehn Stufen-Zeilen × zwei Uhren = 20 Gänge mit
        // je ihrem Warten auf die Stufe; jetzt 10, dieselben Schüsse, dieselbe Bühne vor jedem Schuss).
        const ergebnisse = [];
        for (const uhr of opts.uhren) {
            window.__buehne({ uhr });
            // DIE BESTELLUNG DES LEIBS AN DER INVENTUR (material.K1, w24-rueckfall-fell): das Fell im Blick der Tafel — die Schalen
            // sind eine Stufe der Gestalt am Schirm (`_fellBildschirmGesetz`), gesetzt in DEM Frame, in dem der Leib in den Blick
            // kommt (`_leibSicht`, die EINE Stelle), am Auge der Tafel 3,5 m schräg über ihm, wie ihre Blicke; der Schuss tickt nicht
            // (der Wolf außer Blick des Spielers trug seine Schalen aus: Fell 0,1846 ohne, 0,1659 mit, das Labor 0,1620). Bestellt
            // wird HIER, nach dem letzten Takt: bis dahin bestellte die Zeile des Tiers, und die Takte der folgenden Zeilen (der
            // Mensch 20, ein Werk bis 600) wählten das Fell im Kreatur-Takt neu, am Auge der Stufen — nach ferne.K1 stand die Kamera
            // 92 m über Genesis und nahm dem Wolf die Schalen vor der Inventur (Radeon, dieselbe Sitzung: 0,1844 ohne, 0,1641 mit)
            for (const { kreatur: k } of exemplare) if (k?.userData._tierBaum) r._leibSicht(k, true, k.position.clone().addScalar(2));
            const karte = new T.Mesh(
                new T.PlaneGeometry(2, 2),
                new T.MeshStandardNodeMaterial({
                    color: new T.Color(0.18, 0.18, 0.18),
                    roughness: 1,
                    metalness: 0,
                    side: T.DoubleSide,
                })
            );
            karte.name = "graukarte";
            karte.position.set(pp.x + 40, pp.y + 30, pp.z + 40);
            sc.add(karte);
            karte.updateMatrixWorld(true);
            const meshes = [];
            sc.traverse((o) => {
                if (o.isMesh || o.isSprite || o.isPoints || o.isLine) meshes.push(o);
            });
            const visAlt = new Map(meshes.map((m) => [m, m.visible]));
            const kl = new Map(meshes.map((m) => [m, klasse(m)]));
            // Der STOFF eines Wirts-Materials: sein Schlüssel im Material-Cache, gelesen von `wirtStoff` (`__wirtStoff`). Ein
            // Material außerhalb des Caches hat keinen.
            const stoffInv = new Map();
            for (const [k, m] of Object.entries(r._foundryMats || {})) stoffInv.set(m, k);
            const stoffOf = (mat) => (stoffInv.has(mat) ? window.__wirtStoff(stoffInv.get(mat)) : null);
            const matsOf = (m) => (Array.isArray(m.material) ? m.material : [m.material]).filter(Boolean);
            const lichtAlt = [];
            sc.traverse((o) => {
                if (o.isLight) lichtAlt.push([o, o.intensity, o.color.clone()]);
            });
            // die LAMPE DER ALBEDO-SICHT: ein Umgebungslicht, das nur die Linse hält (die Welt hat seit licht-eine-skala keins) —
            // E = π trägt jede Fläche auf ihre Albedo; gesetzt vor dem `try`, fort im `finally`
            const A = new T.AmbientLight(0xffffff, 0);
            const envAlt = sc.environment;
            const kamAlt = {
                p: st.camera.position.clone(),
                q: st.camera.quaternion.clone(),
                nf: [st.camera.near, st.camera.far],
                fov: st.camera.fov,
                aspect: st.camera.aspect,
            };
            // der Schuss sieht die Schichten des Auges, nie den Wurf-Zwilling (material.K1: Grobstufe L1 über der feinen L0)
            const { rt, lies, bundles, ruhe, ohneLuft } = window.__linsenZiel(W, H);
            const luftZurueck = ohneLuft();
            sc.environment = null;
            const cam = st.camera;
            // DIE STUFEN-MASKE (die Dither-Blende der Foundry-Stufen misst vom Auge des Spielers, `uLodAuge`): welche Gruppe ein
            // Exemplar trägt, entschied die CPU vom Spieler aus; die Maske kann es von dort trotzdem ganz verwerfen — der Wagen
            // gt am Genesis-Ring (19,3 m, nur L0, Stempel aLodLevel 1) zeichnete 0 Pixel, ohne Maske 6 236.
            // Die Albedo eines Exemplars hängt nicht an seiner Blende: je Schuss ruht die Maske, danach steht sie wie vorher.
            const lu = st.lodUniforms;
            const maskeAlt = lu?.uLodMaskOn ? lu.uLodMaskOn.value : null;
            const schuss = async (sicht) => {
                const pass = async (e) => {
                    // was nach der Inventur ankommt, zeichnet nie mit (material.K1)
                    sc.traverse((o) => {
                        if ((o.isMesh || o.isSprite || o.isPoints || o.isLine) && !visAlt.has(o))
                            meshes.push(o) && visAlt.set(o, o.visible) && kl.set(o, klasse(o));
                    });
                    // DIE ARENA ZEICHNET IHRE GLIEDER (material.K3#2, wie `linsenZiel`): sie zieht nur sichtbare Glieder — die Wahl
                    // trägt das Glied, nie die Arena. Verborgen fiel jede Senke, die gerade eine Arena zeichnet: die Birken-Karte
                    // stand nur im ersten Schuss (der Zeichner, bis die Arena folgte), drei von vier Schüssen leer, die Zeile las
                    // die Nachbar-Karten (swiftshader 12 797 · 0 · 0 · 0 Pixel)
                    for (const m of meshes) m.visible = visAlt.get(m) && (sicht(m) || m.isGeometrieArena);
                    bundles();
                    for (const [l] of lichtAlt) l.intensity = 0;
                    A.color.setRGB(1, 1, 1);
                    A.intensity = e;
                    if (maskeAlt != null) lu.uLodMaskOn.value = 0;
                    await ruhe(cam, "die Albedo-Sicht");
                };
                // der Vor-Pass zeichnet und ruht, gelesen wird er nie (bis w13-gtx-proben las er 640 × 400 Halb-Floats für den Papierkorb)
                await pass(Math.PI);
                await pass(Math.PI);
                const hell = await lies();
                await pass(0);
                return { hell, dunkel: await lies() };
            };
            // Ziel je Klasse: das nächste Exemplar. Die Kugel kommt aus den Positionen (die gespeicherte kann
            // veraltet sein — die Linse schreibt nie die Engine-Kugel).
            // `e` (der Eintrag des Exemplars): in seiner Gruppe nur SEIN Platz — die nächste Instanz war, solange seine Stufe reiste,
            // ein Nachbar (die frische Birke maß als Karte 0,17 mit 73k Pixeln eines anderen Baums)
            const ziel = (m, um, e) => {
                const bb = new T.Box3().setFromBufferAttribute(m.geometry.attributes.position);
                const bs = { center: bb.getCenter(new T.Vector3()), radius: bb.getSize(new T.Vector3()).length() / 2 };
                const M = new T.Matrix4(),
                    mw = m.matrixWorld;
                let best = null;
                const n = m.isInstancedMesh ? m.count : 1;
                const g = e && [...st.archInstanceGroups.values()].find((q) => q && q.mesh === m && q.slotEntry);
                for (let i = 0; i < n; i++) {
                    if (g && g.slotEntry[i] !== e) continue;
                    if (m.isInstancedMesh) {
                        m.getMatrixAt(i, M);
                        M.premultiply(mw);
                    } else M.copy(mw);
                    const s = Math.max(
                        new T.Vector3().setFromMatrixColumn(M, 0).length(),
                        new T.Vector3().setFromMatrixColumn(M, 1).length()
                    );
                    // DIE KARTE: ihr Quad ist die Einheits-Strecke (0,0,0)–(0,1,0), ihr Rahmen reist je Instanz (`aKarte` y, z: Halbbreite
                    // und Höhe, × Skala) — aus der Strecke stand die Birke als Kugel von 1,6 m statt ihrer 15 m im Schuss
                    const ka = m.geometry.attributes.aKarte;
                    const hb = (ka ? ka.getY(i) : Math.max(bb.max.x, bb.max.z, -bb.min.x, -bb.min.z)) * s,
                        hh = ka ? (ka.getZ(i) * s) / 2 : 0;
                    const c = ka ? new T.Vector3().setFromMatrixPosition(M).setY(M.elements[13] + hh) : bs.center.clone().applyMatrix4(M);
                    const d = Math.hypot(c.x - um.x, c.z - um.z);
                    if (!best || d < best.d) best = { c, rad: ka ? Math.hypot(hb, hh) : bs.radius * s, d, hb };
                }
                return best;
            };
            // Ein Satz (das Haus im Bau-Satz seines Stoffs, der Fels im Formationen-Satz) ist EIN Mesh über viele Exemplare:
            // sein Ziel ist die Hülle seiner Ecken in der KUGEL R um das Exemplar (der Formationen-Satz legt seine freien Plätze
            // auf den Ursprung — eine Säule über dem Exemplar nahm sie mit, die Hülle reichte 70 m hoch).
            const zielSatz = (m, um, R) => {
                const p = m.geometry.attributes.position;
                const v = new T.Vector3();
                const bb = new T.Box3();
                // Eine geskinnte Haut (Tier, Spieler) liegt erst nach ihren Knochen an ihrem Ort (`getVertexPosition`).
                for (let i = 0; i < p.count; i++) {
                    if (m.isSkinnedMesh && m.getVertexPosition) m.getVertexPosition(i, v);
                    else v.fromBufferAttribute(p, i);
                    v.applyMatrix4(m.matrixWorld);
                    if (v.distanceTo(um) <= R) bb.expandByPoint(v);
                }
                if (bb.isEmpty()) return null;
                const c = bb.getCenter(new T.Vector3());
                return { c, rad: bb.getSize(new T.Vector3()).length() / 2, d: Math.hypot(c.x - um.x, c.z - um.z) };
            };
            // DER SATZ DES EXEMPLARS: ein Stoff-Satz trägt viele Exemplare in EINEM Mesh (`_bauSatzBlock`: je lebende Instanz ihre
            // n Ecken ab dem Bereichs-Anfang, `slotEntry[i]` ihr Eintrag) — sonst zeichnete der Schuss die Nachbarn mit. Ein Ausschnitt zeichnet
            // nur die Dreiecke der Instanzen des Exemplars (Ecken kompakt, derselbe Stoff); ein Satz ohne sie fällt aus der Wahl (null), ein
            // Mesh, das kein Satz ist, bleibt. DIE BASIS IM SATZ: der Satz-Stoff liest sein Metall je Ecke (`aRegler.y`) — `metalness = 0`
            // am Stoff erreicht ihn nie; mit `basis` trägt der Ausschnitt Metall 0 in jeder Ecke.
            const ausschnitte = [];
            const satzAusschnitt = (m, eintrag, basis) => {
                let s = null;
                for (const q of st.chunkSaetze.values()) if (q.mesh === m) s = q;
                if (!s || !st.archInstanceGroups) return m;
                const tri = [];
                const stufen = new Set(); // die Stufen der Gruppen des Exemplars (die Täter-Klasse der Gruppe `f:<art>:L<n>`)
                let bau = false; // ein Satz ohne Instanz-Gruppen (Boden, Streu, Formationen) ist kein Bau-Satz: er bleibt
                for (const [key, g] of st.archInstanceGroups) {
                    if (!g || g.satz !== s.art || !g.slotEntry) continue;
                    bau = true;
                    const b = s.bloecke.get(key);
                    const n = b?.idx && g.geom?.attributes.position ? g.geom.attributes.position.count : 0;
                    for (let i = 0; n && i < Math.floor(b.vAnzahl / n); i++) {
                        if (g.slotEntry[i] !== eintrag) continue;
                        const sk = /:L(\d+)$/.exec(r._taeterKlasse(g.mesh) || "");
                        if (sk) stufen.add(+sk[1]);
                        const v0 = b.vStart + i * n,
                            v1 = v0 + n;
                        for (let t = 0; t + 2 < b.idx.length; t += 3)
                            if (b.idx[t] >= v0 && b.idx[t] < v1) tri.push(b.idx[t], b.idx[t + 1], b.idx[t + 2]);
                    }
                }
                if (!bau) return m;
                if (!tri.length) return null;
                const neu = new Map(),
                    alt = [];
                const ix = new Uint32Array(tri.length);
                for (let k = 0; k < tri.length; k++) {
                    let j = neu.get(tri[k]);
                    if (j === undefined) {
                        j = alt.length;
                        neu.set(tri[k], j);
                        alt.push(tri[k]);
                    }
                    ix[k] = j;
                }
                const g2 = new T.BufferGeometry();
                for (const [name, a] of Object.entries(m.geometry.attributes)) {
                    if (!a.array) throw new Error(`satzAusschnitt(${s.art}): das Attribut ${name} trägt kein eigenes Feld`);
                    const w = a.itemSize;
                    const out = new a.array.constructor(alt.length * w);
                    for (let j = 0; j < alt.length; j++) for (let c = 0; c < w; c++) out[j * w + c] = a.array[alt[j] * w + c];
                    if (basis && name === "aRegler") for (let j = 0; j < alt.length; j++) out[j * w + 1] = 0;
                    g2.setAttribute(name, new T.BufferAttribute(out, w, a.normalized));
                }
                g2.setIndex(new T.BufferAttribute(ix, 1));
                const t = new T.Mesh(g2, m.material);
                t.name = m.name;
                t.userData = Object.assign({}, m.userData, { satzAusschnitt: s.art, satzStufen: [...stufen] });
                t.matrixAutoUpdate = false;
                t.matrix.copy(m.matrixWorld);
                t.matrixWorld.copy(m.matrixWorld);
                t.frustumCulled = false;
                t.layers.mask = m.layers.mask;
                t.renderOrder = m.renderOrder;
                sc.add(t);
                ausschnitte.push(t);
                return t;
            };
            const ausschnitteFort = () => {
                for (const t of ausschnitte.splice(0)) {
                    sc.remove(t);
                    t.geometry.dispose();
                }
            };
            const metallAlt = new Map();
            sc.add(A);
            try {
                for (const ex of exemplare) {
                    ausschnitteFort(); // der Ausschnitt der vorigen Zeile zeichnet nie in dieser
                    const z = ex.zeile;
                    const w = z.welt || {};
                    const kre = new RegExp(w.klasse || "^$");
                    const passt = (m) =>
                        kre.test(kl.get(m)) &&
                        matsOf(m).some((mt) => window.__stoffPasst(w.stoff || null, stoffOf(mt)));
                    // DIE POSE DES LABORS (Karte WL, Radeon, EINE Welt): das Tier steht im Schuss in der Kern-STAND_POSE
                    // mit Gier 0 (`_tierBaumNeutralStance`; das Labor steht idle, stride 0) — mitten im Schritt eingefroren las das
                    // Fell je Phase 0,1746 bis 0,1862, im Stand 0,1849 bis 0,1853
                    if (ex.kreatur) {
                        ex.kreatur.rotation.y = 0;
                        r._tierBaumNeutralStance(ex.kreatur);
                        ex.kreatur.updateMatrixWorld(true);
                    }
                    let sel = meshes.filter((m) => visAlt.get(m) && passt(m));
                    // DER LEIB DER ZEILE ALLEIN (Mensch, Tier): nur die Züge SEINES Leibs — Haut und Haar setzen je einen Menschen an
                    // dieselbe Stelle (Spieler + (4, −4)), und die Haut-Zeile zog den Karamell-Menschen der Haar-Zeile mit: der Mahagoni-
                    // Mensch trug nur Mahagoni (t:0.144,0.054,0.030), die Kette koerper-fahrt → koerper-leib → foundry reicht den Ton
                    // richtig (Radeon, Genesis: Haut 0,2386 statt 0,0609, W/L 4,03)
                    if (ex.kreatur) sel = sel.filter((m) => ex.kreatur.getObjectById(m.id));
                    if (ex.eintrag)
                        sel = sel
                            .map((m) => (m.isInstancedMesh ? m : satzAusschnitt(m, ex.eintrag, z.basis !== false)))
                            .filter(Boolean);
                    const e = {
                        // jede Uhr nach der ersten (der Bühne, Mittag) steht als `<id>@<uhr>`
                        id: uhr === 0.5 ? z.id : z.id + "@" + uhr,
                        name: z.id,
                        klasse: w.klasse,
                        exemplar: w.exemplar || null,
                        gesetzt: ex.gesetzt,
                    };
                    if (ex.verweigert) {
                        ergebnisse.push(Object.assign(e, { pixel: 0, fehler: ex.verweigert }));
                        continue;
                    }
                    const um = ex.pos || pp;
                    // DAS EXEMPLAR, nicht die Klasse: eine Instanz-Gruppe zählt, wenn ihre nächste Instanz im Umkreis des
                    // Exemplars steht (L0 und L1 einer Art tragen sonst je ein anderes Exemplar ins Bild), ein Satz mit
                    // seinen Ecken in diesem Umkreis (`radius` der Zeile, sonst 6 m) — nur sie zeichnen im Schuss.
                    const R = w.exemplar?.radius || 6;
                    const ziele = new Map();
                    if (w.blick !== "oben")
                        for (const m of sel) {
                            const zz = m.isInstancedMesh ? ziel(m, um, ex.eintrag) : zielSatz(m, um, R);
                            if (zz?.d <= R) ziele.set(m, zz);
                        }
                    if (w.blick !== "oben") sel = sel.filter((m) => ziele.has(m));
                    if (!sel.length) {
                        ergebnisse.push(
                            Object.assign(e, {
                                pixel: 0,
                                fehler: "kein Zug der Klasse mit passendem Stoff am Exemplar",
                            })
                        );
                        continue;
                    }
                    // Der Tafel-Blick ist der des Labors (Öffnung 35°, Seiten wie das Ziel) — die Spiel-Kamera öffnet 75°.
                    cam.fov = 35;
                    cam.aspect = W / H;
                    cam.updateProjectionMatrix();
                    // DIE TAFEL-BLICKE (`TAFEL_BLICKE`, dieselben im Labor): vier Dreiviertel-Seiten und oben, die übrige Welt aus;
                    // die Albedo ist das Mittel über alle Blicke — ein einziger Blick las den Wolf je nach seiner Wendung 0,17
                    // oder 0,24 (Rücken gegen Bauch).
                    const stellungen = [];
                    if (w.blick === "oben") {
                        const y = r._voxelSurfaceY(um.x, um.z);
                        stellungen.push([new T.Vector3(um.x, y + 14, um.z + 0.01), new T.Vector3(um.x, y, um.z)]);
                    } else {
                        const bb = new T.Box3();
                        for (const zz of ziele.values())
                            bb.expandByPoint(zz.c.clone().addScalar(zz.rad)).expandByPoint(
                                zz.c.clone().addScalar(-zz.rad)
                            );
                        const c = bb.getCenter(new T.Vector3());
                        const rad = Math.max(0.4, bb.getSize(new T.Vector3()).length() / 2);
                        // DAS EXEMPLAR ALLEIN (die Tiefen-Scheibe wie Karte gegen Gestalt, S2b): eine Instanz-Gruppe zeichnet jede Instanz
                        // ihrer Stufe — gezählt werden nur die Tiefe und die Spalten des Exemplars: schräg seine Kugel, waagrecht (jede Stufe
                        // einer Zeile `blick: "waagrecht"`, der Baum) seine Halbbreite `hb` (die Fichte L1 zählte mit ihrem Wald 119k Pixel
                        // gegen 36k der L0). DIE KARTE sieht das Auge waagrecht: ihr Quad steht lotrecht zur Peilung (`_ang`), jedes ihrer
                        // Pixel liegt in EINER Tiefe (±1 m im EINEN Atlas über jede Art, 582 Karten an Genesis; die Birke maß mit ihren
                        // Nachbarn 0,50 ihrer L0); von oben ist sie eine Strecke.
                        const karte = [...ziele.keys()].some((m) => m.geometry.attributes.aKarte),
                            waag = karte || w.blick === "waagrecht",
                            inst = [...ziele.keys()].some((m) => m.isInstancedMesh),
                            hb = waag ? Math.max(...[...ziele.values()].map((z) => z.hb || 0)) : rad;
                        for (const d of window.__tafelBlicke)
                            if (!(waag && d[1] > 0.9))
                                stellungen.push([
                                    c.clone().addScaledVector(new T.Vector3(d[0], waag ? 0 : d[1], d[2]).normalize(), rad * 2.6),
                                    c,
                                    inst && [rad * 2.6 - (karte || hb), rad * 2.6 + (karte || hb), (hb * 1.05 * H) / (rad * 2.6 * 0.6306)],
                                ]);
                    }
                    const stoffe = new Set();
                    for (const m of sel)
                        for (const mt of matsOf(m)) {
                            const s = stoffOf(mt);
                            if (s) stoffe.add(s.schluessel);
                            if (z.basis !== false && typeof mt.metalness === "number" && !metallAlt.has(mt)) {
                                metallAlt.set(mt, mt.metalness);
                                mt.metalness = 0;
                            }
                        }
                    const set = new Set(sel);
                    const hell = new Float32Array(W * H * 4 * stellungen.length);
                    const dunkel = new Float32Array(W * H * 4 * stellungen.length);
                    for (let i = 0; i < stellungen.length; i++) {
                        cam.position.copy(stellungen[i][0]);
                        cam.lookAt(stellungen[i][1]);
                        const nf = stellungen[i][2];
                        [cam.near, cam.far] = nf || kamAlt.nf;
                        cam.updateProjectionMatrix();
                        cam.updateMatrixWorld(true);
                        // kein Neu-Schuss (material.K3#2): der leere Schuss einer frischen Karte war die verborgene Arena (der Pass oben) —
                        // mit ihr zeichnete jeder der 96 Schüsse der acht Arten im ersten Bild
                        const t = await schuss((m) => set.has(m));
                        if (nf) for (let p = 0; p < W * H; p++) if (Math.abs((p % W) + 0.5 - W / 2) > nf[2]) t.hell[p * 4 + 3] = 0;
                        hell.set(t.hell, i * W * H * 4);
                        dunkel.set(t.dunkel, i * W * H * 4);
                    }
                    const s = { hell, dunkel };
                    for (const [mt, v] of metallAlt) mt.metalness = v;
                    metallAlt.clear();
                    const a = window.__albedoAuswerten(s.hell, s.dunkel, W, H * stellungen.length, 0, z.id);
                    // DIE STUFEN DES SCHUSSES: je Zug seine Foundry-Stufe (`:L<n>` der Täter-Klasse, im Satz die Gruppen des Exemplars)
                    const stufen = new Set();
                    for (const m of sel) {
                        const sk = /:L(\d+)$/.exec(kl.get(m) || "");
                        if (sk) stufen.add(+sk[1]);
                        for (const x of (m.userData?.satzStufen) || []) stufen.add(x);
                    }
                    ergebnisse.push(
                        Object.assign(a, e, { zuege: sel.length, stoffe: [...stoffe], stufen: [...stufen].sort() })
                    );
                }
                ausschnitteFort();
                // Die Selbst-Eichung der Tafel: die 18-%-Karte liest 0,180 (sonst ist kein Wert der Tafel eine Albedo) — im Gang, der
                // sie liest (`opts.eichen`, die Werkbank: der Gang der übrigen Zeilen); bis 31.10. schoss jeder Gang der Tafel sie, 20
                // von 21 Karten las keiner
                if (opts.eichen) {
                    cam.position.copy(karte.position).add(new T.Vector3(0, 0, 2.2));
                    cam.lookAt(karte.position);
                    [cam.near, cam.far] = kamAlt.nf;
                    cam.updateProjectionMatrix();
                    cam.updateMatrixWorld(true);
                    const sk = await schuss((m) => m === karte);
                    ergebnisse.push(window.__albedoAuswerten(sk.hell, sk.dunkel, W, H, 0, "graukarte"));
                }
            } finally {
                ausschnitteFort();
                if (maskeAlt != null) lu.uLodMaskOn.value = maskeAlt;
                for (const [mt, v] of metallAlt) mt.metalness = v;
                for (const m of meshes) m.visible = visAlt.get(m);
                bundles();
                for (const [l, i, c] of lichtAlt) {
                    l.intensity = i;
                    l.color.copy(c);
                }
                luftZurueck();
                sc.environment = envAlt;
                sc.remove(A);
                sc.remove(karte);
                cam.position.copy(kamAlt.p);
                cam.quaternion.copy(kamAlt.q);
                cam.fov = kamAlt.fov;
                [cam.near, cam.far] = kamAlt.nf;
                cam.aspect = kamAlt.aspect;
                cam.updateProjectionMatrix();
                cam.updateMatrixWorld(true);
                rt.dispose();
                r._applyDayNightToScene();
            }
        }
        return ergebnisse;
    })();
}

// DAS ZIEL DER FAMILIE (Halb-Float W × H; Albedo-Sicht, Licht-Bilanz, Nah-Fern und Laub lesen es): `zeichne(cam)` die Szene
// hinein, `lies()` dicht als Float32 (die Zeilen liegen auf 256 Byte, 8 Byte je Pixel), `bundles()` frischt jede Bündel-Gruppe
// (`window.__bundlesNeu`, welt-boot) und hält die WAHL der Linse fest (jede Linse ruft es nach ihrer Wahl): was sichtbar ist.
// DIE WAHL HÄLT IM RENDER (heil-nahfern): der Haken jedes Passes (`scene.onBeforeRender` → `_passSicht`) legt seine Sätze für das
// Auge DIESES Passes — der Sicht-Satz der Nah-Wiese schreibt je Senke `_instanzZahl` (visible = n > 0) und legt wachsend neue
// Senken an. So zeichneten die Büschel der Wiesen-Ferne im Schuss jeder Linse mit eigenem Auge: seit w4-gras-l2 deckt die
// gestreckte Ferne aus 420 m den Grund, Boden-Satz und Fern-Ring lasen dieselbe Wiese (Y −11 … −19 % gegen das Gesetz, z116), und
// das Urteil nannte den Boden-Satz. Nach dem Haken fällt darum jedes Mesh ohne die Wahl, auch in den Kaskaden desselben Renders;
// was der Pass verbirgt, zeigt der Halter nie. Eine Geometrie-Arena fällt nie an der Wahl (w8-linsen-blick): sie zieht beim Zeichnen nur
// ihre sichtbaren Glieder (`_arenaZug` → `_sichtbar`), die Wahl ihrer Glieder trägt sie — mit ihr fiel jede Krone (licht.K3: Karte und
// Gestalt 0 Pixel seit dd2ec8f6, ohne den Filter 35 955); nur die Arena der GPU-Wahl legt ihren Zug im Haken und fällt mit der Wahl.
function linsenZiel(W, H) {
    const T = window.THREE,
        { renderer: rend, scene: sc } = st,
        rt = __messZiel(W, H, { depthBuffer: true, samples: 0, type: T.HalfFloatType });
    let wahl;
    const zeichne = (cam) => {
        if (rend._nodes?.nodeFrame) rend._nodes.nodeFrame.update();
        rend.setRenderTarget(rt);
        rend.setClearColor(0x000000, 0);
        rend.clear();
        const haken = sc.onBeforeRender;
        sc.onBeforeRender = (...a) => (haken.apply(sc, a), wahl && sc.traverse((o) => o.isMesh && !wahl.has(o) && !(o.isGeometrieArena && !o._wahl) && (o.visible = false)));
        try {
            rend.render(sc, cam);
        } finally {
            sc.onBeforeRender = haken;
        }
        rend.setRenderTarget(null);
    };
    return {
        rt,
        zeichne,
        // DIE LESUNG in einer Schleife (w4-stationen-schnell-a, 31.10.; dieselbe Wandlung je Element, dieselben Zahlen): bis dahin
        // füllte `Float32Array.from` mit Rückruf je Element (Node, 640 × 400: 46 → 6 ms je Pass, die Albedo-Tafel ~385 Pässe)
        lies: async () => {
            const px = await rend.readRenderTargetPixelsAsync(rt, 0, 0, W, H),
                s = px.length > W * 4 * H ? Math.ceil(W / 32) * 128 : W * 4;
            const aus = new Float32Array(W * 4 * H);
            for (let i = 0; i < aus.length; i++)
                aus[i] = T.DataUtils.fromHalfFloat(px[((i / (W * 4)) | 0) * s + (i % (W * 4))]);
            return aus;
        },
        bundles: () => (window.__bundlesNeu(), (wahl = new Set()), sc.traverse((o) => o.visible && wahl.add(o))),
        // DIE RUHE DER LINSE: ihre Karten, Kugeln und Licht-Varianten sind neue Stoffe und Programme — der erste Render baut die
        // Pipeline asynchron und zeichnet nichts, und Renders am Stück lassen kein Versprechen reifen. Die Linse schaltet ihren
        // Frame, bis nichts mehr baut — dieselbe Ruhe wie die Aufnahme (`__erstRuhe`, scripts/lib/ausgabe-aufnahme.cjs). Die
        // Kaskaden zeichnen für DIESES Auge und diese Sonne neu (Lehre 17): ihre Karte vom letzten Frame des Spiels lag sonst über
        // der Linse (A7, Radeon: die Sonne auf derselben Birke 0 bis 0,06 je Lauf, Karte gegen Gestalt 0,93–1,32 je Lauf).
        ruhe: (cam, wer) => window.__erstRuhe(() => (r._schattenAlleNeu(), zeichne(cam)), {}, wer),
        // die Linse misst ohne Luft (die Extinktion der Szene ruht während der Schüsse); zurück gibt der Rückgabe-Ruf
        kamera: (cam, p = cam.position.clone(), q = cam.quaternion.clone()) => () => (cam.position.copy(p), cam.quaternion.copy(q)),
        ohneLuft: (U = ((st.luft || {}).U || {}).beta, alt = U && U.value) => (U && (U.value = 0), () => U && (U.value = alt)),
    };
}

// DIE LICHT-BILANZ (`werkbank licht [--uhr u]`, die Zellen am Spawn): die 18-%-Karte 45 m über dem Boden am Spieler, waagrecht und
// senkrecht zum Richtlicht hin und von ihm weg, je Variante (alle Lichter, nur die Umgebung, je Licht-Art mit der Umgebung) E =
// π · Y(L) / 0,18. Die Bühne hält Wetter und Saison, die UHR kommt von der Zelle (`o.uhr`, ohne Wort Mittag — bis w4-himmel-uhr
// stellte die Bilanz jede Zelle auf Mittag und maß um 0,3 und 0 die Mittags-Sonne); die Welt steht nie auf einer anderen Uhr. Das
// Ergebnis nennt die Uhr und die Richtung der Sonne (nachts unter dem Horizont: dann trägt der Mond das Richtlicht, und die
// senkrechten Karten blicken zu IHM).
function lichtBilanz(o) {
    return (async () => {
        o = o || {};
        const T = window.THREE;
        const sc = st.scene,
            rend = st.renderer;
        rend.setAnimationLoop(null);
        window.__buehne({ uhr: o.uhr });
        const pp = st.playerMesh.position;
        const gy = r._voxelSurfaceY(pp.x, pp.z);
        const dl = st.directionalLight;
        const sd = dl.position.clone().sub(dl.target.position).normalize();
        const hz = new T.Vector3(sd.x, 0, sd.z).normalize();
        const W = 64,
            H = 64;
        const karte = new T.Mesh(
            new T.PlaneGeometry(1.2, 1.2),
            new T.MeshStandardNodeMaterial({ color: new T.Color(0.18, 0.18, 0.18), roughness: 1, metalness: 0 })
        );
        const basis = new T.Vector3(pp.x + 6, gy + 45, pp.z + 6);
        sc.add(karte);
        // DIE ATMOSPHÄRE AM AUGE DER KARTE (D3): Sonne, Himmel und Umgebung rechnet die Welt für die Höhe des Auges
        // (`_atmoSonne`, `_atmoTakt`; Hillaire) — die Linse misst das Licht an der Karte, also mit dem Auge dort (45 m über dem
        // Boden), die Umgebung frisch gezeichnet; danach gilt das Auge des Spielers.
        st.camera.position.copy(basis.clone().add(new T.Vector3(0, 1.5, 0)));
        st.camera.updateMatrixWorld(true);
        r._applyDayNightToScene();
        r._ensureSkyEnvironment(true);
        const meshes = [];
        sc.traverse((o) => {
            if ((o.isMesh || o.isSprite || o.isPoints) && o !== karte) meshes.push(o);
        });
        const visAlt = new Map(meshes.map((m) => [m, m.visible]));
        const lichtAlt = [];
        sc.traverse((o) => {
            if (o.isLight) lichtAlt.push([o, o.intensity]);
        });
        const envAlt = sc.environment;
        const cam = st.camera;
        const { rt, zeichne, lies, bundles, ruhe, ohneLuft, kamera } = window.__linsenZiel(W, H);
        const kamZurueck = kamera(cam);
        let luftZurueck;
        const lagen = { oben: new T.Vector3(0, 1, 0), zurSonne: hz.clone(), vonSonne: hz.clone().negate() };
        const mess = async (n) => {
            karte.position.copy(basis);
            karte.lookAt(basis.clone().add(n));
            karte.updateMatrixWorld(true);
            cam.position.copy(basis.clone().add(n.clone().multiplyScalar(1.5)));
            cam.lookAt(basis);
            cam.updateMatrixWorld(true);
            // die Karte ist je Aufruf ein neuer Stoff, jede Licht-Variante ein neues Programm (`ruhe` des Ziels)
            await ruhe(cam, "die Licht-Bilanz");
            const lauf = async () => {
                zeichne(cam);
                const px = await lies();
                const s = [0, 0, 0];
                let n2 = 0;
                for (let y = H / 2 - 4; y < H / 2 + 4; y++)
                    for (let x = W / 2 - 4; x < W / 2 + 4; x++) {
                        for (let c = 0; c < 3; c++) s[c] += px[(y * W + x) * 4 + c];
                        n2++;
                    }
                return s.map((v) => v / n2);
            };
            await lauf();
            return lauf();
        };
        const so = r._sonnenRichtung();
        const out = { uhr: st.timeOfDay, sonnenRichtung: [so.x, so.y, so.z].map((v) => +v.toFixed(3)), lichter: {} };
        for (const [l, i] of lichtAlt)
            out.lichter[l.type] = {
                intensitaet: +i.toFixed(3),
                farbe: l.color
                    .toArray()
                    .map((v) => +v.toFixed(3))
                    .join("/"),
            };
        try {
            for (const m of meshes) m.visible = false;
            bundles();
            luftZurueck = ohneLuft();
            const varianten = { alle: null, umgebung: "env" };
            for (const [l] of lichtAlt) varianten[l.type] = l.type;
            for (const [vn, typ] of Object.entries(varianten)) {
                for (const [l, i] of lichtAlt) l.intensity = typ == null || l.type === typ ? i : 0;
                sc.environment = typ == null || typ === "env" ? envAlt : null;
                out[vn] = {};
                // vier gültige Stellen (w4-himmel-uhr): nachts liegt E bei 0,3, L bei 0,01 — feste Stellen trugen dort ±2 % (E) und
                // ±10 % (L) und den Anteil jeder Licht-Art nur auf eine Stelle
                for (const [ln, n] of Object.entries(lagen)) {
                    const L = await mess(n);
                    out[vn][ln] = {
                        L: L.map((v) => +v.toPrecision(4)).join("/"),
                        E: +((Math.PI * luma709(L)) / 0.18).toPrecision(4),
                    };
                }
            }
        } finally {
            for (const m of meshes) m.visible = visAlt.get(m);
            bundles();
            for (const [l, i] of lichtAlt) l.intensity = i;
            sc.environment = envAlt;
            if (luftZurueck) luftZurueck();
            sc.remove(karte);
            kamZurueck();
            cam.updateMatrixWorld(true);
            rt.dispose();
            r._applyDayNightToScene();
        }
        return out;
    })();
}

// DIE TAFELN DER ATMOSPHÄRE SIND GEZEICHNET (w28-tafel-ganz, `werkbank licht --tafeln`): eine Einmal-Zeichnung gilt erst als ganz, wenn
// sie gezeichnet hat. Bis hier meldete `_einmalRender` außerhalb des Vorbaus (ruhender Loop, ein Takt vor dem Weltbild) jeden Ruf als
// ganz, auch wenn der Draw an einer Pipeline im Bau vorbeiging (`zeichne` → false, ungelesen) — die Tafel Ψ_ms blieb die ganze Sitzung
// 0 (`tafelnFrisch` stand, der Schlüssel der klaren Luft wechselt nie): der Himmel ohne Mehrfachstreuung, Himmel ÷ Karte 0,368
// statt 0,614, die Umgebung −25 % (Radeon, Genesis Mittag, main 7f778d44). Die Linse in der Seite:
// (1) IST — je Tafel (Durchlass, Ψ_ms, Himmels-Sicht, Umgebung, Bestrahlung) ihr größter Kanal, sobald `tafelnFrisch` steht;
// (2) DIE VERZÖGERTE PIPELINE — Ψ_ms und die Himmels-Sicht geleert, die Kette offen, die Pipeline von Ψ_ms meldet sich `verzoegert`
//     Takte lang nicht bereit (`_pipelines.isReady`, der Zeuge, den `zeichne` liest); dann takten, bis die Kette frisch ist: steht
//     `tafelnFrisch` über einer leeren Tafel, ist sie „ganz, nie gezeichnet";
// (3) DIE MUTANTE — dasselbe mit dem alten `_einmalRender` (außerhalb des Vorbaus `fn(); return true`): sie MUSS ROT sein, sonst sieht
//     die Linse den Täter nicht. → { ist, probe, mutante } je { tafeln: {name: max}, frisch, takte }.
function tafelGanz(o) {
    return (async () => {
        o = o || {};
        const T = window.THREE;
        const rend = st.renderer,
            A = st.atmoLut,
            P = rend._pipelines;
        rend.setAnimationLoop(null);
        const groesster = async (rt) => {
            const px = await rend.readRenderTargetPixelsAsync(rt, 0, 0, rt.width, rt.height);
            const s = px.length > rt.width * 4 * rt.height ? Math.ceil(rt.width / 32) * 128 : rt.width * 4;
            let m = 0;
            for (let y = 0; y < rt.height; y++)
                for (let x = 0; x < rt.width; x++)
                    for (let c = 0; c < 3; c++) {
                        const i = y * s + x * 4 + c;
                        const v = px instanceof Float32Array ? px[i] : T.DataUtils.fromHalfFloat(px[i]);
                        if (v > m) m = v;
                    }
            return +m.toPrecision(4);
        };
        const tafeln = async () => ({
            "atmo-durchlass": await groesster(A.rtT),
            "atmo-mehrfach": await groesster(A.rtMS),
            "atmo-himmel": await groesster(A.rtSV),
            "himmel-umgebung": await groesster(A.rtEq),
            "atmo-bestrahlung": await groesster(A.rtBS),
        });
        const leere = (rt) => {
            const vor = rend.getRenderTarget();
            rend.setRenderTarget(rt);
            rend.clear(true, false, false);
            rend.setRenderTarget(vor);
        };
        // die Kette offen, Ψ_ms und die Himmels-Sicht leer, Ψ_ms `n` Takte ohne bereite Pipeline — dann takten (höchstens 12)
        const probe = async (n) => {
            leere(A.rtMS);
            leere(A.rtSV);
            A.tafelnFrisch = false;
            A.himmelSchluessel = null;
            A.tafelSchluessel = null;
            const bereit = P.isReady;
            let rest = n;
            const zeuge = new Set();
            P.isReady = function (ro) {
                if (ro && ro.object === A.qMS && rest > 0) return (zeuge.add(P.get(ro).pipeline), false);
                return bereit.call(this, ro);
            };
            let takte = 0,
                falsch = null;
            try {
                for (; takte < 12; takte++) {
                    r._applyDayNightToScene();
                    rest--;
                    await sleep(30);
                    if (A.tafelnFrisch && falsch === null && (await groesster(A.rtMS)) === 0) falsch = takte;
                    if (A.tafelnFrisch && A.himmelSchluessel && A.tafelSchluessel && rest < 0) break;
                }
            } finally {
                P.isReady = bereit;
                // der Zeuge hielt eine Pipeline, die längst stand: ihr Warten löst sich hier (kein Setter feuert mehr)
                const E = r._erstZeichnung;
                if (E) for (const p of zeuge) if (p) E.offen.delete(p);
            }
            return { tafeln: await tafeln(), frisch: A.tafelnFrisch, takte, frischLeer: falsch };
        };
        // (4) DIE WOLKE VON UNTEN (w28-wolke-licht): über die Kuppel (Azimut 0–360°, Höhe 10–79°) je Pixel die Menge und die
        // Leuchtdichte der Himmels-Sicht, die Leuchtdichte der vollen Wolke C = (L − (1 − m) · Blau) / m gegen die 18-%-Karte der Uhr:
        // der Kern (m > 0,8) im Mittel, der dünne Rand (0,1 < m < 0,35, mehr als 30° von der Sonne) im Median, und der Anteil
        // der Kern-Pixel, die k · L über die Schulter der Tonkurve (0,76) trägt
        const wolke = async () => {
            const TSL = T.TSL;
            const lb = await window.__lichtBilanz({ uhr: st.timeOfDay });
            const Lk = (0.18 / Math.PI) * lb.alle.oben.E;
            const HG = AnazhRealm.Gesetz("terrain:HIMMEL_GESETZ", null),
                H = r._himmelUniformen();
            const W = 256,
                Hh = 96;
            const q = TSL.uv();
            const a = q.x.mul(2 * Math.PI),
                e = q.y.mul(1.2).add(0.17);
            const dir = TSL.vec3(e.cos().mul(a.cos()), e.sin(), e.cos().mul(a.sin())).normalize();
            const male = async (node) => {
                const rt = __messZiel(W, Hh, { type: T.HalfFloatType, depthBuffer: false });
                const s2 = new T.Scene(),
                    c2 = new T.OrthographicCamera(0, 1, 1, 0, -1, 1);
                const m = new T.MeshBasicNodeMaterial();
                m.colorNode = node;
                m.fog = false;
                m.toneMapped = false;
                const me = new T.Mesh(new T.PlaneGeometry(1, 1), m);
                me.position.set(0.5, 0.5, 0);
                s2.add(me);
                // zweimal gezeichnet: der erste Render baut das Programm (wie jede Linse, `ruhe`), der zweite zählt
                const vor = rend.getRenderTarget();
                for (let k = 0; k < 2; k++, await sleep(20)) {
                    rend.setRenderTarget(rt);
                    rend.render(s2, c2);
                    rend.setRenderTarget(vor);
                }
                const px = await rend.readRenderTargetPixelsAsync(rt, 0, 0, W, Hh);
                const f = new Float32Array(W * Hh * 4);
                for (let i = 0; i < f.length; i++) f[i] = px instanceof Float32Array ? px[i] : T.DataUtils.fromHalfFloat(px[i]);
                me.geometry.dispose();
                m.dispose();
                rt.dispose();
                return f;
            };
            const L = await male(r._himmelSicht(dir)),
                M = await male(TSL.vec3(__weltLicht.wolkenMenge(HG, H, dir))),
                B = await male(A.himmelFarbe(dir));
            const k = rend.toneMappingExposure,
                so = r._sonnenRichtung();
            const Y = (f, i) => 0.2126 * f[i] + 0.7152 * f[i + 1] + 0.0722 * f[i + 2];
            let kn = 0,
                ks = 0,
                kSch = 0;
            const rand = [];
            for (let y = 0; y < Hh; y++)
                for (let x = 0; x < W; x++) {
                    const i = (y * W + x) * 4,
                        m = M[i];
                    if (m <= 0.1) continue;
                    const l = Y(L, i),
                        C = (l - (1 - m) * Y(B, i)) / m;
                    const az = (x / W) * 2 * Math.PI,
                        el = (y / Hh) * 1.2 + 0.17;
                    const zu = Math.cos(el) * Math.cos(az) * so.x + Math.sin(el) * so.y + Math.cos(el) * Math.sin(az) * so.z;
                    if (m > 0.8) (kn++, (ks += C), k * l > 0.76 && kSch++);
                    else if (m < 0.35 && zu < Math.cos(Math.PI / 6)) rand.push(C);
                }
            rand.sort((u, v) => u - v);
            const r3 = (v) => +v.toFixed(3);
            return {
                kernN: kn,
                kern: kn ? r3(ks / kn / Lk) : null,
                rand: rand.length ? r3(rang(rand, 0.5) / Lk) : null,
                kernSchulter: kn ? r3(kSch / kn) : null,
            };
        };
        const ist = { tafeln: await tafeln(), frisch: A.tafelnFrisch };
        const out = { ist, probe: await probe(o.verzoegert || 3) };
        out.wolke = await wolke();
        // (5) DAS DUNKLE ENDE DER SKALA (licht-eine-skala): zur Mitternacht der Bühne die Bestrahlung des waagrechten Bodens am
        // Kern-Leser (welt-licht `bestrahlung`, die Tafel und die Uniforms der Welt) unter den STERNEN ALLEIN — der Beitrag des
        // Mondes 0 als Eingabe der Probe, nie im Zustand der Welt (der Mond steht der Sonne gegenüber: eine mondlose Nacht gibt
        // es im Spiel nicht) — in lx; das Soll trägt die Skala (`STERNENLICHT`: 0,0005 lx). DIE MUTANTE: dieselbe Lesung MIT
        // dem Mond — sie muss über dem Band liegen, sonst wöge die Zeile den Mond nicht.
        const uhrVor = st.timeOfDay;
        await window.__buehne({ uhr: 0 });
        try {
            const WL = window.__weltLicht,
                Yv = (v) => 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
            const ohneMond = { ...A.U, mondE: { value: { x: 0, y: 0, z: 0 } } };
            out.dunkel = {
                mondY: +A.U.mond.value.y.toFixed(3),
                sterneLx: Yv(WL.bestrahlung(A.tafel, ohneMond, [0, 0, 0])) * WL.EINHEIT_LX,
                mitMondLx: Yv(WL.bestrahlung(A.tafel, A.U, [0, 0, 0])) * WL.EINHEIT_LX,
                sollLx: WL.STERNENLICHT.leuchtdichte * Math.PI * WL.EINHEIT_LX,
            };
        } finally {
            await window.__buehne({ uhr: uhrVor });
        }
        // DIE MUTANTE: das alte `_einmalRender` (außerhalb des Vorbaus fn(); return true) — die Linse muss sie ROT nennen
        const echt = r._einmalRender;
        r._einmalRender = function (schluessel, fn) {
            if (!this._einmalVorbau()) return (fn(), true);
            return echt.call(this, schluessel, fn);
        };
        try {
            out.mutante = await probe(o.verzoegert || 3);
        } finally {
            r._einmalRender = echt;
        }
        // die Welt bleibt, wie sie war: die Kette einmal ganz gezeichnet
        await probe(0);
        return out;
    })();
}
// DAS URTEIL DER TAFELN (rein): ROT „TAFEL <name> gilt als ganz, wurde nie gezeichnet", wenn `tafelnFrisch` über einer Tafel mit dem
// größten Kanal 0 steht — im Ist und in der Probe der verzögerten Pipeline; ROT „MUTANTE", wenn das alte `_einmalRender` in der Probe
// NICHT als leer-frisch erkannt wird (die Linse sähe den Täter nicht). → { urteil, befunde }
const DUNKEL_BAND = [0.7, 1.2]; // gemessen GTX 1050, Wiese, licht-eine-skala: 0,000441 lx = 0,88 × Soll; mit Mond 0,0458 lx
function tafelGanzUrteil(m) {
    const befunde = [];
    const leer = (z, wo) => {
        if (!z || !z.tafeln) return befunde.push(`${wo}: keine Messung`);
        if (z.frisch) for (const [n, v] of Object.entries(z.tafeln)) if (!(v > 0)) befunde.push(`TAFEL ${n} gilt als ganz, wurde nie gezeichnet (${wo})`);
        if (z.frischLeer != null) befunde.push(`TAFEL atmo-mehrfach gilt als ganz, wurde nie gezeichnet (${wo}, Takt ${z.frischLeer})`);
    };
    leer(m && m.ist, "Ist");
    leer(m && m.probe, "verzögerte Pipeline");
    // DIE WOLKE VON UNTEN (w28-wolke-licht): der dicke Kern ist nie heller als der dünne Rand, und kein Kern steht in der Schulter
    const wo = m && m.wolke;
    if (wo && wo.kernN > 0) {
        if (!(wo.kern > 0)) befunde.push("WOLKE von unten: die Probe der Kuppel blieb leer (Kern ohne Licht) — die Linse sähe nichts");
        if (wo.rand != null && wo.kern > wo.rand) befunde.push(`WOLKE von unten: der Kern ${wo.kern}× Karte über dem Rand ${wo.rand}× — Licht der Oberseite (Lambert)`);
        if (wo.kernSchulter > 0) befunde.push(`WOLKE von unten: ${Math.round(wo.kernSchulter * 100)} % des Kerns in der Schulter der Tonkurve — flacher weißer Kern`);
    }
    // DAS DUNKLE ENDE (licht-eine-skala): der Boden unter den Sternen allein steht im Band um das Soll der Skala; die Lesung mit
    // dem Mond liegt darüber (die Mutante). Boden-Leuchtdichte = E × ρ ÷ π (die 18-%-Karte: 2,9e-5 cd/m² bei 0,0005 lx).
    const du = m && m.dunkel;
    if (!du || !(du.sollLx > 0)) befunde.push("DUNKLES ENDE: keine Messung (Boden unter Sternen allein)");
    else {
        const v = du.sterneLx / du.sollLx;
        const lx = (x) => Number(x).toPrecision(3);
        if (!(du.mondY > 0)) befunde.push(`DUNKLES ENDE: der Mond steht zur Mitternacht nicht am Himmel (y ${du.mondY}) — die Probe mäße keine Nacht`);
        if (!(v >= DUNKEL_BAND[0] && v <= DUNKEL_BAND[1]))
            befunde.push(`DUNKLES ENDE: der Boden unter Sternen allein trägt ${lx(du.sterneLx)} lx = ${v.toFixed(2)} × Soll ${lx(du.sollLx)} lx (Band ${DUNKEL_BAND.join("–")}) — welt-licht STERNENLICHT / nachtHimmel`);
        if (!(du.mitMondLx / du.sollLx > DUNKEL_BAND[1]))
            befunde.push(`DUNKLES ENDE, MUTANTE: die Lesung mit dem Mond (${lx(du.mitMondLx)} lx) liegt im Band der Sterne — die Zeile wöge den Mond nicht`);
    }
    if (m && m.probe && !m.probe.frisch) befunde.push(`die Kette wurde nach der verzögerten Pipeline in ${m.probe.takte} Takten nie frisch`);
    const mu = m && m.mutante;
    if (!mu || mu.frischLeer == null) befunde.push("MUTANTE: das alte _einmalRender (fn(); return true) gilt nicht als leer-frisch — die Linse sähe den Täter nicht");
    return { urteil: befunde.length ? "ROT" : "GRUEN", befunde };
}
function tafelGanzSelbsttest() {
    const voll = { "atmo-durchlass": 1, "atmo-mehrfach": 0.06, "atmo-himmel": 0.24, "himmel-umgebung": 0.24, "atmo-bestrahlung": 1 };
    const dunkel = { mondY: 0.962, sterneLx: 0.000441, mitMondLx: 0.0458, sollLx: 0.0005 };
    const gut = { ist: { tafeln: voll, frisch: true }, probe: { tafeln: voll, frisch: true, takte: 4, frischLeer: null }, mutante: { tafeln: { ...voll, "atmo-mehrfach": 0 }, frisch: true, takte: 1, frischLeer: 0 }, dunkel };
    const fehl = [];
    const fall = (name, m, soll, muster) => {
        const u = tafelGanzUrteil(m);
        if (u.urteil !== soll || (muster && !u.befunde.some((b) => muster.test(b)))) fehl.push(`${name}: ${u.urteil} ${u.befunde.join(" | ")}`);
    };
    fall("die ganze Kette", gut, "GRUEN");
    fall("main 7f778d44: Ψ_ms 0 im Ist", { ...gut, ist: { tafeln: { ...voll, "atmo-mehrfach": 0 }, frisch: true } }, "ROT", /TAFEL atmo-mehrfach gilt als ganz, wurde nie gezeichnet \(Ist\)/);
    fall("die verzögerte Pipeline frisch über leer", { ...gut, probe: { ...gut.probe, frischLeer: 0 } }, "ROT", /verzögerte Pipeline, Takt 0/);
    fall("die Kette nie frisch", { ...gut, probe: { ...gut.probe, frisch: false } }, "ROT", /nie frisch/);
    fall("die Mutante unerkannt", { ...gut, mutante: { ...gut.mutante, frischLeer: null } }, "ROT", /MUTANTE/);
    // das alte Lambert-Licht der Oberseite (Radeon, Genesis Mittag, 691c8d68): Kern 5,795 · Rand 5,761 · Kern ganz in der Schulter
    fall("die Wolke im Licht ihrer Oberseite", { ...gut, wolke: { kernN: 88, kern: 5.795, rand: 5.761, kernSchulter: 1 } }, "ROT", /WOLKE von unten: der Kern 5.795/);
    fall("die Probe der Kuppel leer", { ...gut, wolke: { kernN: 88, kern: -0.6, rand: -0.4, kernSchulter: 0 } }, "ROT", /blieb leer/);
    // main vor licht-eine-skala: das Sternen-Licht als Füllung des Mondes (E 0,30 neben dem Mond 0,43 — das 510-Fache)
    fall("das Sternen-Licht als Füllung", { ...gut, dunkel: { ...dunkel, sterneLx: 0.255 } }, "ROT", /DUNKLES ENDE: der Boden unter Sternen allein trägt 0.255 lx/);
    fall("der Mond in der Probe", { ...gut, dunkel: { ...dunkel, sterneLx: 0.0458 } }, "ROT", /DUNKLES ENDE: der Boden/);
    fall("die Mutante im Band", { ...gut, dunkel: { ...dunkel, mitMondLx: 0.00045 } }, "ROT", /DUNKLES ENDE, MUTANTE/);
    fall("das dunkle Ende ohne Messung", { ...gut, dunkel: undefined }, "ROT", /DUNKLES ENDE: keine Messung/);
    fall("die Wolke von unten", { ...gut, wolke: { kernN: 88, kern: 1.334, rand: 2.627, kernSchulter: 0 } }, "GRUEN");
    return fehl;
}

// DAS PHOTOMETER DES AUSGABE-PFADS (leser-rest-1, die EINE Umkehr der Tonkurve — jede Linse, die ein Pixel in Licht zurückliest,
// liest sie): ein Pixel der Ausgabe (sRGB linear, je Kanal) → die Farbe der Szene vor der Kurve (× k) → ÷ k × `EINHEIT_LX` =
// cd/m². `tonKurve` (welt-licht.js) Schritt für Schritt zurück, an ihren Zahlen (`BELICHTUNG.schulter`, `.weiss`, die Stufen n
// hinter dem Fuß): der Weg zu Weiß (der größte Kanal bleibt, sein Gewicht w liest sich aus ihm), die Schulter am größten Kanal,
// der Fuß am kleinsten. Ein Kanal auf Bild-Weiß (Byte 255) trägt kein Maß: NaN, nie geklemmt. Bis hier stand die Umkehr zweimal
// (die Tag-Achse am Grau der Luma, ohne Stufen und Weg zu Weiß; der Kontakt-Schatten auf 0,9995 geklemmt) und kein Leser trug
// je ein Pixel in cd/m² (0 von 8 Aufnahmen der Licht-Linsen).
function photometer(WL, k, n = 0) {
    const B = WL.BELICHTUNG;
    const S = B.schulter;
    const d = 1 - S;
    const [mal, teil] = [2 ** n, 2 ** -n];
    const decke = ((254.5 / 255 + 0.055) / 1.055) ** 2.4;
    const zurueck = (r, g, b) => {
        const hi = Math.max(r, g, b);
        if (!(hi < decke)) return null;
        const p = hi >= S ? S - d + (d * d) / (1 - hi) : hi;
        if (p > 1) {
            const s = Math.log2(p) / B.weiss.stufen;
            const w = B.weiss.kappe * (1 - 2 ** -(s * s));
            [r, g, b] = [(r - w * hi) / (1 - w), (g - w * hi) / (1 - w), (b - w * hi) / (1 - w)];
        }
        const f = hi > 0 ? p / hi : 1;
        const y = Math.max(0, Math.min(r, g, b) * f * teil);
        const x = y < 0.04 ? Math.sqrt(y / 6.25) : y + 0.04;
        const ab = (x < 0.08 ? x - 6.25 * x * x : 0.04) * mal;
        return [r * f + ab, g * f + ab, b * f + ab];
    };
    // die Luma der Szene im Maß k · L (die Stufen der Tag-Achse), die Leuchtdichte in cd/m²
    const szene = (r, g, b) => {
        const c = zurueck(r, g, b);
        return c ? 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] : NaN;
    };
    return { zurueck, szene, cd: (r, g, b) => (szene(r, g, b) / k) * WL.EINHEIT_LX };
}
// DER TAGESLICHT-QUOTIENT IM BILD (erleben.bild.flaeche#3, leser-rest-1): je Raum des Gesetzbuchs im Dach-Pool (eine Haus-Hülle;
// der Boden ist die erste Fläche nach oben unter der Decke — der Strahl in die gebaute Welt, nie der Fuß der Hülle: am Dorf lag er
// 5 m unter dem Boden des Raums —, die Decke höchstens 4,5 m darüber) die 18-%-Karte waagrecht in der Mitte auf der Arbeitsebene
// (0,85 m über dem Boden), das Auge 0,75 m darüber senkrecht nach unten — OHNE Takt der Seite (er stellt die Kamera auf das Auge
// des Spielers zurück: am Dorf las die Linse sonst 3 Räume als denselben Blick, 5 376 lx) — unter dem bedeckten Gesetz: OHNE die
// Sonne (das Richtlicht 0, der Rückstrahl der Sonne im Raum 0 über den EINEN Schreiber `_raumSonneTakt(0, …)`), die Blende beim
// Licht des Raums bestellt (k draußen × 0,25 ÷ Raum-Licht: die Karte in der Mitte der Kurve, das Photometer teilt k). Gelesen der
// Median der 5 × 5 Pixel der Mitte durch das Photometer: E innen = π · L ÷ 0,18 — gegen E außen, den Himmel auf der waagrechten
// Karte aus der EINEN Quelle der Beleuchtungsstärke (`_waagrechtIrradianz` bei Richtlicht 0; die Eichung der Tag-Achse liest dieselbe). Dazu je Raum die Zahl des
// Gesetzbuchs (fachwerk `raumLicht`, D) und der Boden vor dem Haus (`raumBoden`, g). Danach das Licht der Stunde wieder ganz.
function tageslichtQuotient(o = {}) {
    return (async () => {
        const [r, T] = [window.anazhRealm, window.THREE];
        const st = r.state;
        const { renderer: rend, camera: cam, scene: sc, directionalLight: dl } = st;
        const WL = window.__weltLicht;
        const lin = Array.from({ length: 256 }, (_, i) => srgbLin(i));
        rend.setAnimationLoop(null);
        window.__buehne({ uhr: o.uhr ?? 0.5 });
        r._dachTakt();
        const strahl = new T.Raycaster();
        const boden = (d) => {
            strahl.set(new T.Vector3(d.x, d.y - 0.3, d.z), new T.Vector3(0, -1, 0));
            strahl.far = 6;
            const h = strahl.intersectObjects(sc.children, true).find((t) => t.face && t.face.normal.y > 0.5);
            return h ? h.point.y : NaN;
        };
        const P = (r._dachWahl && r._dachWahl.platz) || [];
        const fuss = {};
        for (const d of P) if (d.sonne) fuss[d.name] = boden(d);
        const raeume = P.filter((d) => d.sonne && d.y - fuss[d.name] <= 4.5).slice(0, o.raeume || 4);
        if (!raeume.length) return { fehler: `kein Raum des Gesetzbuchs im Dach-Pool (${P.length} Plätze)` };
        const PU = st.postProcessingUniforms;
        const [I0, bloom0, kam0] = [dl.intensity, PU ? PU.bloomStrength.value : null, cam.matrix.clone()];
        const W = 480,
            H = 270;
        const karte = new T.Mesh(new T.PlaneGeometry(0.6, 0.6), new T.MeshStandardNodeMaterial({ color: new T.Color(0.18, 0.18, 0.18), roughness: 1 }));
        karte.rotation.x = -Math.PI / 2;
        sc.add(karte);
        const aus = { uhr: o.uhr ?? 0.5, himmelRaum: globalThis.__fachwerkCore.RAUM_LICHT.himmel, raeume: [] };
        try {
            if (PU) PU.bloomStrength.value = 0;
            for (const d of raeume) {
                const y0 = fuss[d.name];
                karte.position.set(d.x, y0 + 0.85, d.z);
                cam.position.set(d.x, y0 + 1.6, d.z);
                cam.quaternion.setFromEuler(new T.Euler(-Math.PI / 2, 0, 0));
                cam.updateMatrixWorld(true);
                dl.intensity = 0;
                r._raumSonneTakt(0, null, st.raumBoden || 0);
                // die Blende des Auges im Raum bestellt bei der Welt (die EINE Tür `_blendeBestellen`, nie ein Schreiber hier)
                const kFest = (rend.toneMappingExposure * 0.25) / Math.max(0.005, d.licht);
                r._blendeBestellen({ k: kFest });
                let u8;
                try {
                    u8 = (await window.__ausgabeAufnahme(W, H, 1, { satz: "messung" })).u8;
                } finally {
                    r._blendeBestellen(null);
                }
                const Ph = window.__photometer(WL, kFest, WL.tonStufen().n);
                const L = [];
                for (let y = H / 2 - 2; y <= H / 2 + 2; y++)
                    for (let x = W / 2 - 2, i; x <= W / 2 + 2; x++) L.push(Ph.cd(lin[u8[(i = (y * W + x) * 4)]], lin[u8[i + 1]], lin[u8[i + 2]]));
                L.sort((a, b) => (a === a ? (b === b ? a - b : -1) : 1));
                const innen = (Math.PI * L[12]) / 0.18;
                // E außen aus der EINEN Quelle (`_waagrechtIrradianz`, Richtlicht hier 0 → der Himmel waagrecht), kein Griff in den Cache
                const Ea = r._waagrechtIrradianz([0, 0, 0]);
                const aussen = Ea ? luma709(Ea) * WL.EINHEIT_LX : NaN;
                aus.raeume.push({ name: d.name, D: d.raum, boden: +(st.raumBoden || 0).toFixed(3), hoehe: +(d.y - fuss[d.name]).toFixed(2), innenLx: Math.round(innen), aussenLx: Math.round(aussen), tlq: +(innen / aussen).toFixed(5) });
                dl.intensity = I0;
            }
        } finally {
            sc.remove(karte);
            karte.geometry.dispose();
            karte.material.dispose();
            dl.intensity = I0;
            if (PU) PU.bloomStrength.value = bloom0;
            kam0.decompose(cam.position, cam.quaternion, cam.scale);
            cam.updateMatrixWorld(true);
            r._raumBlendeTakt();
            r._himmelSprung = true;
            r._applyDayNightToScene();
        }
        return aus;
    })();
}
// DAS URTEIL DES TAGESLICHT-QUOTIENTEN (rein, flaeche#3): je Raum der Quotient im Bild gegen den mittleren Tageslicht-Quotienten
// gleicher Öffnung, wie ihn die Praxis misst und rechnet — Littlefair 1988 (BRE IP 15/88; BR 209): ADF = Σ T · A_Öffnung · θ ÷
// (A_Oberfläche · (1 − R²)) %, θ der Himmels-Winkel in Grad, frei 90° → 0,9 je m² Öffnung. Hier aus der Zahl des Gesetzbuchs
// (fachwerk `raumLicht`: dieselben Öffnungen, Durchlass, Oberfläche und R, nur θ als `RAUM_LICHT.himmel`): D ÷ himmel × 0,9.
// ROT über `TLQ_SOLL.abw` (±30 %), ohne Raum blind.
const TLQ_SOLL = { abw: 0.3, theta: 0.9 };
function tlqUrteil(m) {
    if (!m || m.fehler || !m.raeume?.length) return { urteil: "ROT", befunde: [`TLQ blind: ${(m && m.fehler) || "kein Raum gemessen"}`], abwPct: NaN };
    const befunde = [];
    let abw = 0;
    for (const z of m.raeume) {
        const soll = (z.D / m.himmelRaum) * TLQ_SOLL.theta;
        const a = z.tlq / soll - 1;
        if (!(Math.abs(a) <= Math.abs(abw))) abw = a;
        if (!(Math.abs(a) <= TLQ_SOLL.abw))
            befunde.push(`TLQ ${z.name}: im Bild ${(z.tlq * 100).toFixed(2)} % gegen gemessen ${(soll * 100).toFixed(2)} % (${a >= 0 ? "+" : ""}${(a * 100).toFixed(0)} %; Gesetz D ${(z.D * 100).toFixed(2)} %, Boden ${z.boden})`);
    }
    return { urteil: befunde.length ? "ROT" : "GRUEN", befunde, abwPct: +(Math.abs(abw) * 100).toFixed(1) };
}
// der Selbsttest: das Bild auf dem Band GRÜN; das Gesetz ohne den Boden vor dem Haus (D allein, θ 0,5 statt 0,9: −44 %) ROT beim
// Namen; der Leser ohne Raum (der Stand vor leser-rest-1) blind; ein Pixel auf Bild-Weiß (NaN) ROT
function tlqSelbsttest() {
    const raum = (tlq) => ({ himmelRaum: 0.5, raeume: [{ name: "haus@0,0#0", D: 0.02, boden: 0.6, innenLx: 1, aussenLx: 1, tlq }] });
    return [
        [tlqUrteil(raum(0.0365)).urteil, "GRUEN"],
        [tlqUrteil(raum(0.02)).befunde.join(), "TLQ haus@0,0#0: im Bild 2.00 % gegen gemessen 3.60 % (-44 %; Gesetz D 2.00 %, Boden 0.6)"],
        [tlqUrteil({ fehler: "kein Raum des Gesetzbuchs im Dach-Pool (0 Plätze)" }).befunde.join(), /^TLQ blind: kein Raum/],
        [tlqUrteil(undefined).urteil, "ROT"],
        [tlqUrteil(raum(NaN)).urteil, "ROT"],
        [String(tlqUrteil(raum(0.0365)).abwPct), "1.4"],
    ];
}
// DAS FALLGESETZ IM BILD (planet.kosmos.eigengesetz#1, leser-rest-1): ein Versuch des Spielers unter der Schwere der Welt (gesetzt
// über das Wort `gravity`, `dslEffects`) — `art` "fall": die freie Kiste (bau-vorlagen `kiste`, der EINE Löser `_freiSchritt`) fällt
// aus 18 m Höhe, mit `vz` geworfen quer zum Blick; `art` "pendel": das Pendel der Arena (`arena_pendelball`, das Gesetz des Geräts
// im Schmiede-Kern über den Takt der Werk-Gesetze `_tickWerkGesetz`) hängt 5 m über dem Spieler und nimmt den EINEN Stoß der Welt
// (`_geraetStoss`) quer zum Blick. Die Kamera steht waagrecht daneben (fov 40°, die Bild-Ebene durch den Ort des Versuchs, Meter je
// Bild-Einheit aus der Projektion des Schusses). Je Bild der Ort aus dem BILD, nie aus dem Zustand: der Unterschied zum leeren Bild
// (ohne den Körper), seine zusammenhängenden Teile, das der Spur nächste (der Schatten ist ein eigenes Teil) — dessen Schwerpunkt in
// Metern. Die Kiste: der Ausgleich y = a + b t + c t² gibt g = 2 c, z = a + v t das Tempo des Wurfs. Das Pendel: der Winkel um das
// Gelenk aus dem Bild, das Gesetz (m, d, I, τ aus `geraetZustand`) urteilt `pendelAusgleich`. `yZ`, `zZ`, `aZ` (der Ort des
// Lösers) reisen nur zur Auskunft mit. Danach die Schwere und die Kamera wie vorher, der Körper fort.
// BLIND (`o.g` fehlt, planet.kosmos.eigengesetz#2): die Linse kennt die Schwere nicht — sie lässt die der Welt (ihr Gesetz) und
// legt die Bilder aus dem BILD: der Abstand zweier Bilder beginnt bei 2 Schritten und verdoppelt sich, solange die Kiste seit dem
// ersten Bild weniger als 0,5 m fiel; sie endet 2 m über dem Grund (höchstens `bilder` 12).
function fallAusBild(o = {}) {
    return (async () => {
        const r = window.anazhRealm;
        const st = r.state;
        const { renderer: rend, camera: cam } = st;
        const blind = o.g == null;
        const G = blind ? null : o.g;
        const VZ = o.vz || 0;
        const pendel = o.art === "pendel";
        if (blind && pendel) return { art: "pendel", fehler: "das Pendel misst nur unter einer genannten Schwere (sein Stoß wächst mit ihr)" };
        const [N, fov, dt] = [o.n || 256, 40, 1 / 60];
        const bilder = o.bilder || (pendel || blind ? 12 : 8);
        // die Kiste: 18 m hoch, die Kamera 30 m daneben; das Pendel: das Gelenk 5 m über dem Spieler, die Kamera 6 m daneben
        const [h0, hc, d] = pendel ? [5, 4.2, 6] : [18, 9, 30];
        const tn = Math.tan((fov * Math.PI) / 360);
        // die Bilder auf 90 % der Fallzeit bis 1 m über dem Grund verteilt; am Pendel auf 3 s nach dem Stoß; blind ab 2 Schritten
        const je = blind ? 2 : Math.max(2, Math.round((pendel ? 3 : 0.9 * Math.sqrt((2 * (h0 - 1)) / Math.abs(G))) / (bilder - 1) / dt));
        rend.setAnimationLoop(null);
        const pl = st.playerMesh ? st.playerMesh.position : cam.position; // der Ort des Spielers (in seiner Nähe baut die Welt das Bild des Werks)
        const [px, py, pz] = [pl.x, pl.y, pl.z];
        const [p0, q0, f0, a0, g0] = [cam.position.clone(), cam.quaternion.clone(), cam.fov, cam.aspect, st.gravity];
        const gl = !!(rend.backend && rend.backend.isWebGLBackend);
        const punkte = [];
        const aus = { art: pendel ? "pendel" : "fall", g: G, vz: VZ, blind, punkte };
        let entry = null;
        // der Ort des Körpers im Bild: der Unterschied zum leeren Bild, das der Spur nächste zusammenhängende Teil (Meter); `fenster`
        // [min, max] Pixel nimmt nur Teile in der Größe des Körpers (ein Ding, das die Welt nach dem leeren Bild ins Bild streamt, ist
        // keiner: die Erde las am 2.12. ab Bild 8 einen Fleck von 1 238 px statt der Kiste mit 33 … 47 px und hielt ihn für sie)
        const ortImBild = (u8, leer, spur, fenster) => {
            const w = new Float32Array(N * N);
            for (let y = 0; y < N; y++)
                for (let x = 0; x < N; x++) {
                    const j = (y * N + x) * 4;
                    const dd = Math.abs(u8[j] - leer[j]) + Math.abs(u8[j + 1] - leer[j + 1]) + Math.abs(u8[j + 2] - leer[j + 2]);
                    // die GL-Lesung liefert die Zeilen von unten
                    if (dd >= 24) w[(gl ? N - 1 - y : y) * N + x] = dd;
                }
            const gesehen = new Uint8Array(N * N);
            let best = null;
            let teile = 0;
            for (let i = 0; i < N * N; i++)
                if (w[i] && !gesehen[i]) {
                    const q = [i];
                    gesehen[i] = 1;
                    let [sw, sx, sy, n] = [0, 0, 0, 0];
                    while (q.length) {
                        const c = q.pop();
                        const [cx, cy] = [c % N, (c / N) | 0];
                        sw += w[c];
                        sx += w[c] * (cx + 0.5);
                        sy += w[c] * (cy + 0.5);
                        n++;
                        for (let oy = -1; oy <= 1; oy++)
                            for (let ox = -1; ox <= 1; ox++) {
                                const [nx, ny] = [cx + ox, cy + oy];
                                const k = ny * N + nx;
                                if (nx >= 0 && ny >= 0 && nx < N && ny < N && w[k] && !gesehen[k]) {
                                    gesehen[k] = 1;
                                    q.push(k);
                                }
                            }
                    }
                    teile++;
                    const t = { n, x: (sx / sw / N) * 2 - 1, y: 1 - (sy / sw / N) * 2 };
                    t.ab = Math.hypot(t.x - spur[0], t.y - spur[1]);
                    if (n >= 4 && (!fenster || (n >= fenster[0] && n <= fenster[1])) && (!best || t.ab < best.ab)) best = t;
                }
            // Bild → Meter über die Projektion, mit der der Schuss zeichnete: die Aufnahme stellt das Seitenverhältnis auf den
            // Zeichen-Puffer (640 × 360) und lässt es stehen — quer las der Leser mit tan 20° sonst 56 % des Wurfs
            const Pm = cam.projectionMatrix.elements;
            return {
                best,
                teile,
                y: best ? py + hc + (best.y * d) / Pm[5] : NaN,
                z: best ? pz + (best.x * d) / Pm[0] : NaN, // die Kamera blickt +x, oben +y: Bild-x nach rechts ist +z
            };
        };
        const schuss = async () => (await window.__ausgabeAufnahme(N, N, 1, { satz: "messung" })).u8;
        try {
            for (const e of [...(r._freiImTakt || [])]) r.removeArchitecture(e, { still: true });
            cam.position.set(px - d, py + hc, pz);
            [cam.fov, cam.aspect] = [fov, 1];
            cam.updateProjectionMatrix();
            cam.lookAt(px, py + hc, pz);
            cam.updateMatrixWorld(true);
            let spur = [0, (h0 - hc) / (tn * d)]; // der Ort der Hand (des Gelenks) im Bild
            let schritt;
            if (pendel) {
                await schuss();
                const leer = (await schuss()).slice();
                r.dslEffects.gravity([G]); // das Wort des Spielers, der EINE Schreiber der Schwere (Ein-Schreiber-Wand)
                entry = r.spawnArchitecture("arena_pendelball", { x: px, y: py + h0, z: pz }, {});
                // DAS ERSTE PENDEL DER SITZUNG STEHT KALT: sein Exemplar backt die Foundry im Werker, platziert wird es im Takt
                // (`_foundryRewarmColdTrees`, `FOUNDRY_PLACE_PER_TICK`) — die Linse ruht den Loop, und ohne `menge` platziert der
                // Ruf bei ruhendem Loop nichts (studio-gestalt.js, lod.K5). Befund GTX 1050 de7aec75 (Kopf 3): `pendel g -1.62`
                // 40 Bilder ohne Pendel, jedes folgende ab Bild 1 (sein Exemplar lag gebacken); Cloud-GL nach einem Fall: der
                // Eintrag 0 Instanz-Plätze, und der Ruf mit `menge` platzierte in 600 Runden nichts: die Terrain-zuerst-Regel
                // (`_dekoWartet`) las `_frameChunksBuilt` des letzten Bilds vor der Ruhe — bei ruhendem Loop für immer gesetzt, die
                // Foundry wartete auf ein Terrain, das niemand baut. Die Linse fragt nach DIESEM Eintrag (`menge` [entry]), das Tor
                // der Regel offen (in der Ruhe baut kein Chunk; wie scripts/diag-foundry-deadlock.cjs), Runde um Runde mit der
                // Nachrichten-Runde des Werkers, bis er steht — im EINEN Warten (`__gebautNach`, der Deckel 2 000 Runden zählt
                // jede Runde und wirft beim Namen, die Frist in Runden, nie an der Wanduhr)
                aus.kaltRunden = !entry
                    ? 0
                    : await window.__gebautNach(entry, {
                          bau: () => ((st._frameChunksBuilt = false), r._foundryRewarmColdTrees([entry])),
                          fertig: () => !!(entry.instanced || entry.mesh),
                          takt: async () => {}, // der Loop ruht; die Runde ist der Schlaf des EINEN Wartens (die Antwort des Werkers)
                          max: 2000,
                          offen: false,
                          warum: () => "das erste Pendel der Sitzung steht kalt: die Foundry platzierte kein Exemplar",
                      }); // 0: das Exemplar lag gebacken
                const gz = entry && r._geraetGesetz(entry);
                if (!gz || gz.geraet.art !== "pendel") return Object.assign(aus, { fehler: "kein Pendel der Arena (`arena_pendelball` ohne Gelenk `pendel`)" });
                Object.assign(entry.position, { x: px, y: py + h0, z: pz });
                r._werkPoseZeigen(entry);
                const z = gz.geraet;
                // das Gesetz des Geräts aus dem Kern, frisch (nicht der laufende Zustand): Masse, Abstand des Schwerpunkts, Trägheit um die Achse x
                const K = globalThis.__schmiedeCore.geraetZustand("pendelball", entry.studioOv || null, entry.seed || 1);
                const M = r._archEntryWorldMatrix(entry, new THREE.Matrix4());
                const gelenk = new THREE.Vector3(0, 0, 0).applyMatrix4(M);
                const ball = new THREE.Vector3(0, -z.d, 0).applyMatrix4(M);
                spur = [0, (ball.y - py - hc) / (tn * d)];
                // Der Satz der Bauten legt eine neue Gruppe ohne Deckel in Raten, je Bild (`_loopRender` → `_tickBauSatz`) ein Stück:
                // vor jedem Schuss legt die Linse ihn auf die Wahrheit seiner Gruppen (`deckel` Infinity, siedlung-satz.js
                // `_tickBauSatz`); sie wartet, bis es im Bild steht (höchstens 40 Bilder — die Frist in Bildern, nie an der Wanduhr),
                // und nimmt dieses Bild als das der Ruhe
                let ruhe = { best: null };
                let n = 0;
                for (; n < 40 && !(ruhe.best && ruhe.best.n >= 4); n++) {
                    r._tickBauSatz(Infinity);
                    ruhe = ortImBild(await schuss(), leer, spur);
                }
                aus.bisBild = n; // die Bilder bis zum ersten mit dem Pendel (1: es stand im ersten)
                // blind: die Linse nennt je Gruppe des Pendels ihren Stand in der Arena (Zahl, Glied oder gemeldet oder draußen)
                const A = r.constructor;
                const arenaStand = () =>
                    (entry.instSlots || [])
                        .map(({ key }) => {
                            const m = (st.archInstanceGroups.get(key) || {}).mesh;
                            const wo = !m ? "ohne Gruppe" : m.__arena ? "Glied der Arena" : A.__arenaKommt && A.__arenaKommt.has(m) ? "gemeldet" : "ohne Arena";
                            return `${String(key).split("|")[0]} n ${m ? m.count : 0} ${wo}`;
                        })
                        .join(" · ") + (entry.instanced || entry.mesh ? "" : `kalt nach ${aus.kaltRunden} Runden der Foundry (kein Exemplar)`) + (A.__arenaBruch ? " · Arena-Bruch" : A.__arenaOhne ? " · ohne Arena (`__arenaOhne`)" : "");
                if (!ruhe.best) return Object.assign(aus, { fehler: `das Pendel erscheint nicht im Bild (${n} Bilder nach dem Setzen; ${arenaStand()})` });
                spur = [ruhe.best.x, ruhe.best.y];
                Object.assign(aus, { gesetz: { m: K.m, d: K.d, I: K.I[0], tau: K.tau }, gelenk: { y: gelenk.y, z: gelenk.z }, ruhe: { y: ruhe.y, z: ruhe.z } });
                // der Stoß quer zum Blick (+z) — so stark, dass der Ausschlag um 0,6 rad bleibt (unter dem Anschlag des Gesetzes 1,3 rad)
                aus.J = r._geraetStoss(entry, { x: ball.x, y: ball.y, z: ball.z }, { x: 0, y: 0, z: 1 }, { p: 22 * Math.sqrt(Math.abs(G) / 9.81), m: 5 });
                schritt = () => r._tickWerkGesetz(dt);
                for (let b = 0; b < bilder; b++) {
                    const o2 = ortImBild(await schuss(), leer, spur);
                    if (o2.best) spur = [o2.best.x, o2.best.y];
                    punkte.push({ t: b * je * dt, px: o2.best ? o2.best.n : 0, teile: o2.teile, y: o2.y, z: o2.z, aZ: z.a[0] });
                    for (let k = 0; k < je; k++) schritt();
                }
                return aus;
            }
            entry = r.spawnArchitecture("kiste", { x: px, y: py + h0, z: pz }, {});
            const K = entry && entry._frei;
            if (!K) return Object.assign(aus, { fehler: "keine freie Kiste (bau-vorlagen `kiste` ohne `_frei`)" });
            K.p[1] = py - 60;
            K.v.fill(0);
            r._freiLage(K);
            r._freiZeigen(K);
            await schuss();
            const leer = (await schuss()).slice();
            if (!blind) r.dslEffects.gravity([G]); // das Wort des Spielers, der EINE Schreiber der Schwere (Ein-Schreiber-Wand)
            K.p[1] = py + h0;
            K.v.fill(0);
            K.v[2] = VZ;
            K.w.fill(0);
            K.schlaf = false;
            r._freiLage(K);
            r._freiZeigen(K);
            for (let b = 0, t = 0, n = je; b < bilder; b++) {
                const erst = punkte.find((p) => p.px > 0);
                const o2 = ortImBild(await schuss(), leer, spur, erst ? [erst.px / 4, erst.px * 4] : null);
                if (o2.best) spur = [o2.best.x, o2.best.y];
                punkte.push({ t, px: o2.best ? o2.best.n : 0, teile: o2.teile, y: o2.y, z: o2.z, yZ: K.p[1], zZ: K.p[2] });
                if (blind && o2.y === o2.y) {
                    if (o2.y < py + 3) break; // vor dem Boden: der Körper am Grund fällt nicht frei (Io las den Aufschlag mit, 2.12.)
                    if (!(punkte[0].y - o2.y >= 0.5)) n *= 2;
                }
                for (let k = 0; k < n; k++) r._freiSchritt(dt);
                t += n * dt;
            }
        } finally {
            if (!blind) r.dslEffects.gravity([g0]);
            if (entry) r.removeArchitecture(entry, { still: true });
            cam.position.copy(p0);
            cam.quaternion.copy(q0);
            [cam.fov, cam.aspect] = [f0, a0];
            cam.updateProjectionMatrix();
            cam.updateMatrixWorld(true);
        }
        return aus;
    })();
}
// DIE SONNE DER WELT IM BILD (planet.kosmos.eigengesetz#2, leser-rest-1): zwei Konstanten des Gesetzes, die der Spieler sieht, aus
// dem BILD, nie aus dem Zustand. Die Bühne der Uhr `o.uhr` (Sonne, Sommer), dann (1) DIE STÄRKE: die 18-%-Karte waagrecht 3 m zur
// Sonne hin (ohne Schatten des Spielers), das Auge 0,75 m senkrecht darüber; die Blende bestellt wie ein Belichtungs-Messer (der
// erste Schuss mit der Blende der Welt, dann k so, dass die Karte bei 0,25 der Kurve steht, bis sie zwischen 0,05 und 1 liegt); der
// Median der 5 × 5 Pixel der Mitte durch das Photometer: E = π L ÷ 0,18 (lx), sobald zwei Schüsse auf ±2 % gleich lesen. (2) DER GANG: das Auge steht fest auf der Sonne des
// ersten Bilds (fov 50°), der hellste Fleck (die Pixel über 98 % des hellsten) ist die Scheibe; die Welt-Uhr läuft (`spielZeit` + Δ
// und der Gang der Uhr `tickDayNight`, der die Länge des Tags des Gesetzes liest — `_kalender`), Δ verdoppelt sich ab 5 s, bis der
// Fleck ≥ 18 px wanderte. Gemessen der Winkel zwischen den beiden Richtungen je Sekunde der Welt-Uhr (`gradJeS`). Die Länge des
// Tags des Spielers (die Wahl, der Tag der Erde) setzt die Linse auf den Standard (die Bühne hielt ihn an). Am selben Ort, zur
// selben Uhr ist die Bahn der Sonne jeder Welt dieselbe (Breite, Körper und Saison sind nicht ihr Gesetz) — so nennt das Bild der
// Erde den Bezug: sonne = E ÷ E_Erde, tagStunden = 24 · gradJeS_Erde ÷ gradJeS (`gesetzUrteil`). Danach Uhr, Tag und Kamera zurück.
function sonneAusBild(o = {}) {
    return (async () => {
        const [r, T] = [window.anazhRealm, window.THREE];
        const st = r.state;
        const { renderer: rend, camera: cam, scene: sc, directionalLight: dl } = st;
        const WL = window.__weltLicht;
        const lin = Array.from({ length: 256 }, (_, i) => srgbLin(i));
        rend.setAnimationLoop(null);
        const uhr = o.uhr ?? 0.4;
        window.__buehne({ uhr });
        const N = o.n || 256;
        const PU = st.postProcessingUniforms;
        const [bloom0, kam0, fov0, asp0, tag0, z0] = [PU ? PU.bloomStrength.value : null, cam.matrix.clone(), cam.fov, cam.aspect, st.dayLengthMinutes, st.spielZeit];
        const gl = !!(rend.backend && rend.backend.isWebGLBackend);
        const karte = new T.Mesh(new T.PlaneGeometry(0.6, 0.6), new T.MeshStandardNodeMaterial({ color: new T.Color(0.18, 0.18, 0.18), roughness: 1 }));
        karte.rotation.x = -Math.PI / 2;
        const aus = { uhr };
        const schuss = async (W, H, k) => {
            r._blendeBestellen(k == null ? null : { k });
            try {
                return (await window.__ausgabeAufnahme(W, H, 1, { satz: "messung" })).u8;
            } finally {
                r._blendeBestellen(null);
            }
        };
        try {
            if (PU) PU.bloomStrength.value = 0;
            const zs = new T.Vector3().subVectors(dl.position, dl.target.position).normalize();
            if (!(zs.y > 0.1)) return Object.assign(aus, { fehler: `die Sonne steht zur Uhr ${uhr} nicht über 6° (y ${zs.y.toFixed(3)})` });
            // (1) DIE KARTE
            const pm = st.playerMesh.position;
            const h = new T.Vector3(zs.x, 0, zs.z).normalize().multiplyScalar(3);
            const [kx, kz] = [pm.x + h.x, pm.z + h.z];
            karte.position.set(kx, r.getTerrainHeightAt(kx, kz) + 0.6, kz);
            sc.add(karte);
            cam.position.set(kx, karte.position.y + 0.75, kz);
            cam.quaternion.setFromEuler(new T.Euler(-Math.PI / 2, 0, 0));
            [cam.fov, cam.aspect] = [40, 16 / 9];
            cam.updateProjectionMatrix();
            cam.updateMatrixWorld(true);
            const [W, H] = [480, 270];
            let k = rend.toneMappingExposure;
            const versuche = [];
            for (let i = 0; i < 10; i++) {
                const u8 = await schuss(W, H, k);
                const P = window.__photometer(WL, k, WL.tonStufen().n);
                const L = [];
                const S = [];
                for (let y = H / 2 - 2; y <= H / 2 + 2; y++)
                    for (let x = W / 2 - 2, j; x <= W / 2 + 2; x++) {
                        const c = [lin[u8[(j = (y * W + x) * 4)]], lin[u8[j + 1]], lin[u8[j + 2]]];
                        L.push(P.cd(...c));
                        S.push(P.szene(...c));
                    }
                const mitte = (A) => A.slice().sort((a, b) => (a === a ? (b === b ? a - b : -1) : 1))[12];
                const s = mitte(S);
                const lx = (Math.PI * mitte(L)) / 0.18;
                versuche.push({ k: +k.toPrecision(4), szene: +(+s).toFixed(4), lx: Math.round(lx) });
                // das Maß steht, wenn zwei Schüsse derselben Blende auf ±2 % gleich lesen (der erste Schuss nach dem Boot las +11 %:
                // Erde 100 340 lx, danach 90 376 · 90 725)
                if (s >= 0.05 && s <= 1) {
                    const v = versuche[versuche.length - 2];
                    if (v && v.k === +k.toPrecision(4) && Math.abs(lx / v.lx - 1) <= 0.02) {
                        aus.karteLx = +lx.toPrecision(5);
                        break;
                    }
                    continue;
                }
                k = s !== s ? k / 16 : s > 0 ? (k * 0.25) / s : k * 64; // Weiß: zu; schwarz: auf
            }
            aus.blende = versuche;
            sc.remove(karte);
            if (!(aus.karteLx > 0)) return Object.assign(aus, { fehler: `die Karte trägt kein Maß nach ${versuche.length} Blenden (${JSON.stringify(versuche)})` });
            if (o.gang === false) return aus; // der Gegenlauf der Sonne liest allein die Karte
            // (2) DER GANG — das Auge am Spieler, fest auf der Sonne des ersten Bilds
            cam.position.set(pm.x, pm.y + 1.6, pm.z);
            cam.up.set(0, 1, 0);
            cam.lookAt(pm.x + zs.x, pm.y + 1.6 + zs.y, pm.z + zs.z);
            [cam.fov, cam.aspect] = [50, 1];
            cam.updateProjectionMatrix();
            cam.updateMatrixWorld(true);
            const kS = k * 0.25; // die Blende des Himmels: die Scheibe über allem, der Himmel unter Weiß
            const fleck = (u8) => {
                let hi = 0;
                for (let j = 0; j < N * N; j++) hi = Math.max(hi, u8[4 * j] + u8[4 * j + 1] + u8[4 * j + 2]);
                let [sx, sy, n] = [0, 0, 0];
                for (let y = 0; y < N; y++)
                    for (let x = 0; x < N; x++) {
                        const j = 4 * (y * N + x);
                        if (u8[j] + u8[j + 1] + u8[j + 2] >= 0.98 * hi) (sx += x + 0.5), (sy += (gl ? N - 1 - y : y) + 0.5), n++;
                    }
                if (!n || hi < 600) return null;
                const v = new T.Vector3(((sx / n) / N) * 2 - 1, 1 - ((sy / n) / N) * 2, 0.5).unproject(cam).sub(cam.position).normalize();
                return { x: sx / n, y: sy / n, n, hell: hi, v };
            };
            st.dayLengthMinutes = r.constructor.DAY_LENGTH_DEFAULT_MINUTES;
            r.tickDayNight(0); // der Anker des Gangs (`_uhrSpielZeit`) auf der Spiel-Zeit jetzt
            const f0 = fleck(await schuss(N, N, kS));
            if (!f0) return Object.assign(aus, { fehler: "keine Sonnenscheibe im ersten Bild (kein Fleck über 600 der Summe)" });
            let [dz, z, f1] = [5, 0, null];
            // der Schritt der Welt-Uhr vervierfacht sich, bis die Scheibe ≥ 18 px wandert (Erde 5 · 20 · 80 s; Merkur bis 10⁵ s in neun
            // Schüssen); der letzte Schritt trägt höchstens das Vierfache, ≤ 72 px — die Scheibe bleibt im Bild
            // die Welt-Uhr geht über ihre EINE Regel vor (`_weltUhrNimm`, ein Sprung wie der Stand oder ein Mitspieler), zurück über die
            // Geburt der Messung (`_weltUhrNeu`, unten)
            for (let i = 0; i < 12; i++, dz *= 4) {
                r._weltUhrNimm(st.spielZeit + dz);
                z += dz;
                r.tickDayNight(z);
                f1 = fleck(await schuss(N, N, kS));
                if (!f1) return Object.assign(aus, { fehler: `die Sonnenscheibe verließ das Bild nach ${z} s der Welt-Uhr` });
                if (Math.hypot(f1.x - f0.x, f1.y - f0.y) >= 18) break;
            }
            const grad = (Math.acos(Math.min(1, f0.v.dot(f1.v))) * 180) / Math.PI;
            Object.assign(aus, {
                weltS: z,
                px: +Math.hypot(f1.x - f0.x, f1.y - f0.y).toFixed(2),
                scheibePx: f0.n,
                grad: +grad.toFixed(4),
                gradJeS: +(grad / z).toPrecision(5),
                tagS: +r._kalender().tagS.toPrecision(6), // zur Auskunft (der Zustand), nie im Urteil
            });
        } finally {
            sc.remove(karte);
            karte.geometry.dispose();
            karte.material.dispose();
            if (PU) PU.bloomStrength.value = bloom0;
            st.dayLengthMinutes = tag0;
            r._weltUhrNeu(z0);
            r._uhrSetzen(uhr, "regler");
            kam0.decompose(cam.position, cam.quaternion, cam.scale);
            [cam.fov, cam.aspect] = [fov0, asp0];
            cam.updateProjectionMatrix();
            cam.updateMatrixWorld(true);
            r._himmelSprung = true;
            r._applyDayNightToScene();
        }
        return aus;
    })();
}
// DAS GESETZ EINER WELT IM BILD (planet.kosmos.eigengesetz#2): die Welt nimmt das Gesetz `o.welt` des Ultiversums (`ULTIVERSUM`,
// über die EINE Wand `_weltGesetz` — wie das Welt-Tor es in ihren Speicher legt), `o.zurueck` setzt EINE Konstante auf die der Erde
// zurück (der Gegenlauf, durch `_weltGesetzSetzen`); dann misst die Linse blind: der Fall der Kiste (`__fallAusBild` ohne g) und die
// Sonne (`__sonneAusBild`). Danach trägt die Welt ihr Gesetz von vorher.
function gesetzAusBild(o = {}) {
    return (async () => {
        const r = window.anazhRealm;
        const A = r.constructor;
        const wm = r.state.worldMeta;
        const vor = A._weltGesetz(wm);
        const roh = A.ULTIVERSUM[o.welt];
        if (!roh) return { welt: o.welt, fehler: `kein Gesetz „${o.welt}" im Ultiversum` };
        const aus = { welt: o.welt, zurueck: o.zurueck || null };
        try {
            wm.gesetz = JSON.parse(JSON.stringify(roh));
            A._weltGesetz(wm);
            const E = A.WELT_GESETZ_ERDE;
            if (o.zurueck === "schwere") A._weltGesetzSetzen(wm, "schwere", E.schwere);
            else if (o.zurueck === "sonne") A._weltGesetzSetzen(wm, "sonne", E.sonne);
            else if (o.zurueck === "tagStunden") A._weltGesetzSetzen(wm, "kalender", { tagStunden: E.kalender.tagStunden });
            else if (o.zurueck) return Object.assign(aus, { fehler: `keine Konstante „${o.zurueck}"` });
            const g = A._weltGesetz(wm);
            aus.gesetz = { schwere: g.schwere, sonne: g.sonne, tagStunden: g.kalender.tagStunden };
            if (o.fall !== false) aus.fall = await window.__fallAusBild({});
            if (o.sonne !== false) aus.sonne = await window.__sonneAusBild({ uhr: o.uhr, gang: o.gang });
        } finally {
            wm.gesetz = vor;
            A._weltGesetz(wm);
            r._himmelSprung = true;
            r._applyDayNightToScene();
        }
        return aus;
    })();
}
// der Ausgleich nach kleinsten Quadraten y = a + b t + c t² (rein; Cramer über die Normalgleichungen)
function fallAusgleich(P, key) {
    const S = [0, 0, 0, 0, 0];
    const Y = [0, 0, 0];
    for (const p of P) {
        const [t, v] = [p.t, p[key]];
        for (let i = 0; i < 5; i++) S[i] += t ** i;
        for (let i = 0; i < 3; i++) Y[i] += t ** i * v;
    }
    const A = [0, 1, 2].map((i) => [S[i], S[i + 1], S[i + 2]]);
    const det = (M) =>
        M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) -
        M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) +
        M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
    const D = det(A);
    return [0, 1, 2].map((c) => det(A.map((z, i) => z.map((u, j) => (j === c ? Y[i] : u)))) / D);
}
// DAS PENDEL IM BILD gegen das Gesetz (rein): der Winkel um das Gelenk je Bild (a = atan2(z − z Ruhe, y Gelenk − y), der Schwerpunkt
// von Kugel und Seil liegt auf der Linie zum Gelenk), das Gesetz des Geräts a'' = −(m d g ÷ I) sin a − (2 ÷ τ) a' (schmiede-core
// `geraetSchritt`, die Konstanten aus `geraetZustand`) mit RK4 aus dem Winkel des ersten Bilds; frei sind g und das Tempo des Stoßes
// w0 — die Schwere, die das Bild trägt, ist die, deren Bahn ihm am nächsten liegt (Raster 0,2 … 80 m/s², dann der goldene Schnitt).
function pendelBahn(L, g, a0, w0, T) {
    const K = (L.m * L.d * g) / L.I;
    const c = 2 / L.tau;
    const f = (a, w) => -K * Math.sin(a) - c * w;
    const h = 1 / 240;
    let [a, w, t] = [a0, w0, 0];
    return T.map((tz) => {
        while (t < tz - 1e-9) {
            const s = Math.min(h, tz - t);
            const [k1a, k1w] = [w, f(a, w)];
            const [k2a, k2w] = [w + (s / 2) * k1w, f(a + (s / 2) * k1a, w + (s / 2) * k1w)];
            const [k3a, k3w] = [w + (s / 2) * k2w, f(a + (s / 2) * k2a, w + (s / 2) * k2w)];
            const [k4a, k4w] = [w + s * k3w, f(a + s * k3a, w + s * k3w)];
            a += (s / 6) * (k1a + 2 * k2a + 2 * k3a + k4a);
            w += (s / 6) * (k1w + 2 * k2w + 2 * k3w + k4w);
            t += s;
        }
        return a;
    });
}
function pendelAusgleich(v) {
    const L = v.gesetz;
    const P = (v.punkte || []).filter((p) => p.px > 0 && p.y === p.y && p.z === p.z);
    if (!L || !v.gelenk || !v.ruhe || P.length < 2) return { g: NaN, rms: NaN };
    const T = P.map((p) => p.t);
    const A = P.map((p) => Math.atan2(p.z - v.ruhe.z, v.gelenk.y - p.y));
    const fehler = (g, w0) => pendelBahn(L, g, A[0], w0, T).reduce((s, a, i) => s + (a - A[i]) ** 2, 0);
    // je g das beste w0 (Gauss-Newton, die Bahn ist in w0 fast linear)
    const bestW = (g) => {
        let w = (A.reduce((m, a) => (Math.abs(a) > Math.abs(m) ? a : m), 0) * Math.sqrt((L.m * L.d * g) / L.I)) || 1;
        for (let it = 0; it < 6; it++) {
            const b = pendelBahn(L, g, A[0], w, T);
            const b2 = pendelBahn(L, g, A[0], w + 1e-4, T);
            let [num, den] = [0, 0];
            for (let i = 0; i < T.length; i++) {
                const j = (b2[i] - b[i]) / 1e-4;
                num += j * (A[i] - b[i]);
                den += j * j;
            }
            if (!(den > 0)) break;
            w += num / den;
        }
        return w;
    };
    const F = (lg) => fehler(Math.exp(lg), bestW(Math.exp(lg)));
    const [lo, hi, n] = [Math.log(0.2), Math.log(80), 96];
    let k = 0;
    let fk = Infinity;
    for (let i = 0; i <= n; i++) {
        const fi = F(lo + ((hi - lo) * i) / n);
        if (fi < fk) [k, fk] = [i, fi];
    }
    let [x0, x1] = [lo + ((hi - lo) * Math.max(0, k - 1)) / n, lo + ((hi - lo) * Math.min(n, k + 1)) / n];
    const q = (Math.sqrt(5) - 1) / 2;
    for (let it = 0; it < 40; it++) {
        const [u, w] = [x1 - q * (x1 - x0), x0 + q * (x1 - x0)];
        if (F(u) < F(w)) x1 = w;
        else x0 = u;
    }
    const g = Math.exp((x0 + x1) / 2);
    return { g, w0: bestW(g), rms: Math.sqrt(fehler(g, bestW(g)) / T.length), bilder: P.length, ausschlag: Math.max(...A.map(Math.abs)) };
}
// Band (Brief leser-rest-1, Richter eigengesetz#1): die Messung folgt dem Gesetz der Welt ±5 % und weicht vom Erd-Gesetz ab (mehr als
// das Band); das Erd-Gesetz 9,81 m/s² (WELT_GESETZ_ERDE.schwere). Wenigstens 5 Bilder mit der Kiste, 8 mit dem Pendel im Bild je Versuch.
const FALL_SOLL = { abw: 0.05, erde: 9.81, bilder: 5, pendelBilder: 8 };
function fallUrteil(versuche) {
    if (!Array.isArray(versuche) || !versuche.length) return { urteil: "ROT", befunde: ["FALL blind: kein Versuch gemessen"], abwPct: NaN, zeilen: [] };
    const befunde = [];
    const zeilen = [];
    let abw = 0;
    for (const v of versuche) {
        const P = (v.punkte || []).filter((p) => p.px > 0 && p.y === p.y);
        const pendel = v.art === "pendel";
        const name = pendel ? `pendel g ${v.g}` : `g ${v.g} vz ${v.vz || 0}`;
        const soll0 = pendel ? FALL_SOLL.pendelBilder : FALL_SOLL.bilder;
        if (v.fehler || P.length < soll0 || (pendel && !v.gesetz)) {
            const was = pendel ? (v.gesetz ? "dem Pendel" : "dem Pendel, ohne das Gesetz des Geräts") : "der Kiste";
            befunde.push(`FALL blind ${name}: ${v.fehler || `${P.length} Bilder mit ${was} (Soll ≥ ${soll0})`}`);
            abw = NaN;
            continue;
        }
        const pa = pendel ? pendelAusgleich(v) : null;
        const gBild = pendel ? pa.g : -2 * fallAusgleich(P, "y")[2];
        const soll = Math.abs(v.g);
        const a = gBild / soll - 1;
        const erde = gBild / FALL_SOLL.erde - 1;
        if (!(Math.abs(a) <= Math.abs(abw))) abw = a;
        // der Wurf: das Tempo quer zum Blick aus dem Bild (z = a + v t), zur Auskunft
        const wurf = pendel
            ? `, Ausschlag ${pa.ausschlag.toFixed(2)} rad, Rest ${pa.rms.toFixed(4)} rad, im Bild ab Bild ${v.bisBild}`
            : v.vz
              ? `, Wurf ${fallAusgleich(P, "z")[1].toFixed(2)} m/s im Bild`
              : "";
        zeilen.push(`${name}: im Bild ${gBild.toFixed(3)} m/s² gegen das Gesetz ${soll} (${a >= 0 ? "+" : ""}${(a * 100).toFixed(2)} %; Erde ${(erde * 100).toFixed(1)} %${wurf})`);
        if (!(Math.abs(a) <= FALL_SOLL.abw)) befunde.push(`FALL ${zeilen[zeilen.length - 1]} — außerhalb ±${FALL_SOLL.abw * 100} %`);
        else if (!(Math.abs(erde) > FALL_SOLL.abw)) befunde.push(`FALL ${name}: das Bild folgt der Erde (${gBild.toFixed(3)} m/s²) — kein eigenes Gesetz`);
    }
    return { urteil: befunde.length ? "ROT" : "GRUEN", befunde, abwPct: +(Math.abs(abw) * 100).toFixed(2), zeilen };
}
// der Selbsttest: ein Fall nach ½ g t² auf dem Gesetz GRÜN; das Bild, das der Erde folgt, während die Welt Mars-Schwere trägt (der
// Leser, der das Gesetz nicht sieht) ROT beim Namen; die Welt mit Erd-Schwere ROT (kein eigenes Gesetz); ohne Kiste im Bild blind
function fallSelbsttest() {
    const L = { m: 14.34, d: 1.238, I: 22.66, tau: 1 };
    const pendelVersuch = (gWelt, gBild, px = 60) => {
        const T = Array.from({ length: 12 }, (_, i) => i * (16 / 60));
        const A = pendelBahn(L, gBild, 0, -2.0 * Math.sqrt(gBild / 9.81), T);
        return {
            art: "pendel",
            g: gWelt,
            gesetz: L,
            gelenk: { y: 45, z: 3 },
            ruhe: { y: 43.9, z: 3 },
            punkte: T.map((t, i) => ({ t, px, y: 45 - 1.1 * Math.cos(A[i]), z: 3 + 1.1 * Math.sin(A[i]) })),
        };
    };
    const versuch = (gWelt, gBild, vz = 0, px = 40) => ({
        g: gWelt,
        vz,
        punkte: Array.from({ length: 8 }, (_, i) => ({ t: i * 0.25, px, y: 110 - 0.5 * gBild * (i * 0.25) ** 2, z: vz * i * 0.25 })),
    });
    return [
        [fallUrteil([versuch(-3.71, 3.71), versuch(-1.62, 1.62, 2)]).urteil, "GRUEN"],
        [String(fallUrteil([versuch(-3.71, 3.75)]).abwPct), "1.08"],
        [fallUrteil([versuch(-3.71, 9.81)]).befunde.join(), /^FALL g -3\.71 vz 0: im Bild 9\.810 m\/s² gegen das Gesetz 3\.71 \(\+164\.42 %/],
        [fallUrteil([versuch(-9.81, 9.81)]).befunde.join(), /das Bild folgt der Erde \(9\.810 m\/s²\) — kein eigenes Gesetz/],
        [fallUrteil([versuch(-3.71, 3.71, 0, 0)]).befunde.join(), /^FALL blind g -3\.71 vz 0: 0 Bilder mit der Kiste/],
        [fallUrteil([]).urteil, "ROT"],
        [fallUrteil([{ g: -3.71, fehler: "keine freie Kiste" }]).urteil, "ROT"],
        // das Pendel: die Bahn des Gesetzes (die Konstanten des Arena-Pendels) auf dem Band GRÜN; das Bild, das unter Mars-Schwere
        // wie auf der Erde schwingt, ROT beim Namen; ohne Pendel im Bild und ohne das Gesetz des Geräts blind
        [fallUrteil([pendelVersuch(-3.71, 3.71), pendelVersuch(-24.79, 24.79)]).urteil, "GRUEN"],
        [Number(fallUrteil([pendelVersuch(-3.71, 3.71)]).abwPct) < 0.5, true],
        [fallUrteil([pendelVersuch(-3.71, 9.81)]).befunde.join(), /^FALL pendel g -3\.71: im Bild 9\.8\d\d m\/s² gegen das Gesetz 3\.71 \(\+16\d\.\d\d %/],
        [fallUrteil([pendelVersuch(-3.71, 3.71, 0)]).befunde.join(), /^FALL blind pendel g -3\.71: 0 Bilder mit dem Pendel/],
        [fallUrteil([Object.assign(pendelVersuch(-3.71, 3.71), { gesetz: null })]).befunde.join(), /ohne das Gesetz des Geräts/],
    ];
}
// DAS EIGENE GESETZ DER WELT AUS DEM BILD (planet.kosmos.eigengesetz#2, rein): je Welt drei Leser, keiner kennt das Gesetz — die
// Schwere aus dem BLINDEN Fall (`fallAusBild` ohne g: y = a + b t + c t², g = 2 c), die Sonne aus dem Licht auf der 18-%-Karte
// (`sonneAusBild`, E = π L ÷ 0,18, gegen die Lesung der Erde), der Tag aus dem Gang der Sonnenscheibe (°/s; Tag = 24 h × Gang der
// Erde ÷ Gang der Welt). `ursache_rang` ist der kleinste Spearman-Rang zwischen Vorhersage aus dem Bild und Gesetz über die Welten
// (die Erde dabei), je Konstante; der Gegenlauf stellt je Welt EINE Konstante auf die Erde zurück — das Merkmal ist weg, wenn die
// Lesung der Erde näher liegt als der Lesung der Welt (|ln m′ ÷ m Erde| < |ln m′ ÷ m Welt|); `umfang` zählt die Welten mit drei
// gelesenen Konstanten, die ihr Gesetz anders setzt als die Erde. Die Abweichung je Konstante steht als Auskunft in der Zeile.
const GESETZ_SOLL = { umfang: 10, rang: 0.7, gegenlaufPct: 80 };
const GESETZ_TEILE = ["schwere", "sonne", "tagStunden"];
// der freie Fall aus dem Bild: ein Endpunkt ÜBER der Parabel (Rest > 0,4 m und > 10 × der Rest der übrigen) ist die Kiste am
// Grund — sie fällt nicht frei und fällt aus dem Ausgleich. Gemessen 2.12. (Cloud-GL): der Aufschlag 1,90 m (Erde) und 0,96 m (Io,
// −12,0 % statt −3,8 %), die Luft des Lösers am letzten Punkt 0,04 … 0,13 m bei einem Rest 0,01 … 0,03 m — sie bleibt im Ausgleich
function freierFall(P) {
    const Q = P.slice();
    while (Q.length > FALL_SOLL.bilder) {
        const [a, b, c] = fallAusgleich(Q.slice(0, -1), "y");
        const rest = (p) => p.y - (a + b * p.t + c * p.t * p.t);
        const rms = Math.sqrt(Q.slice(0, -1).reduce((s, p) => s + rest(p) ** 2, 0) / (Q.length - 1));
        const z = rest(Q[Q.length - 1]);
        if (!(z > 0.4 && z > 10 * rms)) break;
        Q.pop();
    }
    return Q;
}
function gesetzMerkmale(m) {
    const P = freierFall(((m.fall && m.fall.punkte) || []).filter((p) => p.px > 0 && p.y === p.y));
    const s = m.sonne || {};
    return {
        schwere: P.length >= FALL_SOLL.bilder ? 2 * fallAusgleich(P, "y")[2] : NaN,
        sonne: s.karteLx > 0 ? s.karteLx : NaN,
        tagStunden: s.gradJeS > 0 ? s.gradJeS : NaN,
    };
}
function spearman(a, b) {
    const rang = (v) => {
        const o = v.map((x, i) => [x, i]).sort((p, q) => p[0] - q[0]);
        const r = new Array(v.length);
        for (let i = 0; i < o.length; ) {
            let j = i;
            while (j + 1 < o.length && o[j + 1][0] === o[i][0]) j++;
            for (let k = i; k <= j; k++) r[o[k][1]] = (i + j) / 2;
            i = j + 1;
        }
        return r;
    };
    const [x, y] = [rang(a), rang(b)];
    const mx = x.reduce((s, v) => s + v, 0) / x.length;
    const my = y.reduce((s, v) => s + v, 0) / y.length;
    let [sxy, sxx, syy] = [0, 0, 0];
    for (let i = 0; i < x.length; i++) [sxy, sxx, syy] = [sxy + (x[i] - mx) * (y[i] - my), sxx + (x[i] - mx) ** 2, syy + (y[i] - my) ** 2];
    return sxy / Math.sqrt(sxx * syy);
}
function gesetzUrteil(messungen) {
    const befunde = [];
    const zeilen = [];
    const alle = (Array.isArray(messungen) ? messungen : []).map((m) => ({ m, f: gesetzMerkmale(m) }));
    const erden = alle.filter((e) => e.m.welt === "erde" && !e.m.zurueck);
    const leer = { urteil: "ROT", befunde, zeilen, ursache_rang: NaN, gegenlauf_pct: NaN, umfang: 0 };
    if (!erden.length) return (befunde.push("GESETZ blind: keine Lesung der Erde — ohne Bezug sagt das Bild keine Konstante voraus"), leer);
    const E = {};
    for (const t of GESETZ_TEILE) E[t] = erden.reduce((s, e) => s + e.f[t], 0) / erden.length;
    const EG = erden[0].m.gesetz;
    for (const t of GESETZ_TEILE) if (!(E[t] === E[t])) befunde.push(`GESETZ blind: die Erde liest ${t} nicht (der Bezug fehlt)`);
    if (befunde.length) return leer;
    const vorher = (t, f) => (t === "schwere" ? f.schwere : t === "sonne" ? (EG.sonne * f.sonne) / E.sonne : (EG.tagStunden * E.tagStunden) / f.tagStunden);
    const welten = alle.filter((e) => !e.m.zurueck && e.m.welt !== "erde");
    const reihe = [erden[0], ...welten];
    let umfang = 0;
    let abwMax = 0;
    for (const e of welten) {
        const g = e.m.gesetz;
        const teile = GESETZ_TEILE.map((t) => {
            const p = vorher(t, e.f);
            const a = p / g[t] - 1;
            if (Math.abs(a) > abwMax || a !== a) abwMax = a !== a ? NaN : Math.abs(a);
            return `${t} ${p === p ? +p.toPrecision(4) : "blind"} gegen ${g[t]}${a === a ? ` (${a >= 0 ? "+" : ""}${(a * 100).toFixed(1)} %)` : ""}`;
        });
        if (GESETZ_TEILE.every((t) => e.f[t] === e.f[t] && g[t] !== EG[t])) umfang++;
        zeilen.push(`${e.m.welt}: ${teile.join(" · ")}`);
    }
    const raenge = {};
    for (const t of GESETZ_TEILE) {
        const z = reihe.filter((e) => e.f[t] === e.f[t]);
        raenge[t] = z.length >= 3 ? spearman(z.map((e) => vorher(t, e.f)), z.map((e) => e.m.gesetz[t])) : NaN;
    }
    const rang = Math.min(...GESETZ_TEILE.map((t) => raenge[t]));
    const rangZeile = GESETZ_TEILE.map((t) => `${t} ${raenge[t] === raenge[t] ? raenge[t].toFixed(3) : "blind"}`).join(" · ");
    zeilen.push(`Rang je Konstante (Spearman, ${reihe.length} Welten): ${rangZeile}`);
    // der Gegenlauf: dieselbe Welt, EINE Konstante auf der Erde
    let [weg, gezaehlt] = [0, 0];
    const bleibt = [];
    for (const e of alle.filter((x) => x.m.zurueck)) {
        const t = e.m.zurueck;
        const w = welten.find((x) => x.m.welt === e.m.welt);
        if (!w || !(w.f[t] === w.f[t]) || !(e.f[t] === e.f[t])) {
            befunde.push(`GESETZ blind Gegenlauf ${e.m.welt} ${t}: ${w ? "keine Lesung" : "die Welt ohne Lesung vorher"}`);
            continue;
        }
        if (w.m.gesetz[t] === EG[t]) continue; // die Welt setzt diese Konstante wie die Erde — kein Merkmal zum Zurückstellen
        gezaehlt++;
        const [zuErde, zuWelt] = [Math.abs(Math.log(e.f[t] / E[t])), Math.abs(Math.log(e.f[t] / w.f[t]))];
        if (zuErde < zuWelt) weg++;
        else bleibt.push(`${e.m.welt} ${t}`);
        zeilen.push(`Gegenlauf ${e.m.welt} ${t} → Erde: ${zuErde < zuWelt ? "weg" : "BLEIBT"} (ln zur Erde ${zuErde.toFixed(3)}, zur Welt ${zuWelt.toFixed(3)})`);
    }
    const gegenlauf = gezaehlt ? (100 * weg) / gezaehlt : NaN;
    if (!(umfang >= GESETZ_SOLL.umfang)) befunde.push(`GESETZ umfang ${umfang} Welten mit drei gelesenen Konstanten (Soll ≥ ${GESETZ_SOLL.umfang})`);
    for (const t of GESETZ_TEILE)
        if (!(raenge[t] >= GESETZ_SOLL.rang))
            befunde.push(`GESETZ ursache_rang ${t} ${raenge[t] === raenge[t] ? raenge[t].toFixed(3) : "blind"} (Soll ≥ ${GESETZ_SOLL.rang}) — das Bild sagt ${t} nicht voraus`);
    if (!gezaehlt) befunde.push("GESETZ blind: kein Gegenlauf gemessen");
    else if (!(gegenlauf >= GESETZ_SOLL.gegenlaufPct))
        befunde.push(`GESETZ gegenlauf ${gegenlauf.toFixed(0)} % (Soll ≥ ${GESETZ_SOLL.gegenlaufPct}) — das Merkmal bleibt: ${bleibt.join(", ")}`);
    return {
        urteil: befunde.length ? "ROT" : "GRUEN",
        befunde,
        zeilen,
        ursache_rang: +rang.toFixed(3),
        gegenlauf_pct: +(+gegenlauf).toFixed(1),
        umfang,
        abwMaxPct: +(abwMax * 100).toFixed(1),
    };
}
// der Selbsttest: zehn Welten, deren Bild dem Gesetz folgt, GRÜN; die Mutanten beim Namen — das Bild folgt der Erde (der Leser, der
// das Gesetz nicht sieht) ROT; der Gegenlauf, bei dem das Merkmal bleibt (die Lesung hängt nicht an der Konstante) ROT; ohne die
// Erde blind ROT; neun Welten ROT am Umfang; der Fall vertauscht (das Bild ordnet die Schwere falsch) ROT am Rang
function gesetzSelbsttest() {
    const ERDE = { schwere: -9.81, sonne: 1, tagStunden: 24 };
    const lies = (welt, g, zurueck, quelle = g) => ({
        welt,
        zurueck,
        gesetz: g,
        fall: { punkte: Array.from({ length: 10 }, (_, i) => ({ t: i * 0.2, px: 30, y: 110 + 0.5 * quelle.schwere * (i * 0.2) ** 2 })) },
        sonne: { karteLx: 90500 * quelle.sonne, gradJeS: (0.0959 * 24) / quelle.tagStunden },
    });
    const W = Array.from({ length: 10 }, (_, i) => [`w${i}`, { schwere: -(0.6 + 0.9 * i), sonne: 0.001 * 3 ** i, tagStunden: 30 + 50 * i }]);
    const zurueck = (g, t) => Object.assign({}, g, { [t]: ERDE[t] });
    const reihe = (o = {}) => [
        ...(o.ohneErde ? [] : [lies("erde", ERDE)]),
        ...W.slice(0, o.n || 10).map(([w, g], i) => lies(w, g, undefined, o.erdBild ? ERDE : o.tausch && i < 2 ? W[1 - i][1] : g)),
        ...W.slice(0, o.n || 10).map(([w, g], i) => {
            const t = GESETZ_TEILE[i % 3];
            return lies(w, zurueck(g, t), t, o.bleibt ? g : zurueck(g, t));
        }),
    ];
    const schwereVertauscht = (o) => {
        const r = reihe(o);
        // drei Welten lesen eine Schwere in falscher Ordnung (die schwächste am stärksten)
        r[1].fall = lies("x", { schwere: -12, sonne: 1, tagStunden: 24 }).fall;
        r[2].fall = lies("x", { schwere: -20, sonne: 1, tagStunden: 24 }).fall;
        r[3].fall = lies("x", { schwere: -15, sonne: 1, tagStunden: 24 }).fall;
        return r;
    };
    const gruen = gesetzUrteil(reihe());
    return [
        [gruen.urteil, "GRUEN"],
        [`${gruen.ursache_rang} ${gruen.gegenlauf_pct} ${gruen.umfang} ${gruen.abwMaxPct}`, "1 100 10 0"],
        // Mutant „das Bild folgt der Erde“: jede Welt liest wie die Erde
        [gesetzUrteil(reihe({ erdBild: true })).befunde.join(), /GESETZ ursache_rang schwere blind .*das Bild sagt schwere nicht voraus/],
        // Mutant „der Gegenlauf bleibt“: die Konstante zurück, das Bild liest weiter die Welt
        [gesetzUrteil(reihe({ bleibt: true })).befunde.join(), /^GESETZ gegenlauf 0 % \(Soll ≥ 80\) — das Merkmal bleibt: w0 schwere, w1 sonne, w2 tagStunden/],
        // Mutant „ohne Bezug“: keine Lesung der Erde
        [gesetzUrteil(reihe({ ohneErde: true })).befunde.join(), /^GESETZ blind: keine Lesung der Erde/],
        // Mutant „neun Welten“: der Umfang fällt
        [gesetzUrteil(reihe({ n: 9 })).befunde.join(), /^GESETZ umfang 9 Welten mit drei gelesenen Konstanten \(Soll ≥ 10\)$/],
        // Mutant „die Schwere vertauscht“: drei Welten in falscher Ordnung
        [gesetzUrteil(schwereVertauscht()).befunde.join(), /^GESETZ ursache_rang schwere -?0\.\d+ \(Soll ≥ 0\.7\)/],
        [gesetzUrteil([]).urteil, "ROT"],
        // der Aufschlag am Ende (die Kiste ruht am Grund): er fällt aus dem Ausgleich, die Schwere bleibt auf dem Gesetz
        [
            String(
                +gesetzMerkmale({
                    fall: { punkte: [0, 0.5, 1, 1.5, 2, 2.5, 3].map((t, i) => ({ t, px: 40, y: i < 6 ? 110 - 0.5 * 1.796 * t * t : 104 })) },
                }).schwere.toFixed(3)
            ),
            "-1.796",
        ],
    ];
}
// DER SELBSTTEST DES PHOTOMETERS (rein): die Tonkurve vorwärts Zahl für Zahl (welt-licht.js `tonKurve`, hier das Prüf-Gerät) über
// Farben des Tags und der Nacht (Stufen −2,17), das Photometer zurück — die Luma der Szene auf 0,1 %, die Leuchtdichte in cd/m²,
// Bild-Weiß ohne Maß. Die zwei Umkehr-Zwillinge, die in ihm starben, beim Namen: die Tag-Achse am Grau der Luma (das Gras im Fuß
// und jede Farbe unter den Stufen der Nacht) und der Kontakt-Schatten ohne den Weg zu Weiß (geklemmt auf 0,9995).
function photometerSelbsttest() {
    const root = __dirname + "/../..";
    const K = raumWirt && raumWirt.root === root ? raumWirt : (raumWirt = Object.assign(require("./stamm.cjs").ladeKlasse(root), { root }));
    const WL = K.WL || (K.WL = require("vm").runInContext("__weltLicht", K.ctx));
    const B = WL.BELICHTUNG;
    const [S, d] = [B.schulter, 1 - B.schulter];
    const Y = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    const vorwaerts = (c, n) => {
        const x = Math.min(...c) * 2 ** -n;
        const ab = (x < 0.08 ? x - 6.25 * x * x : 0.04) * 2 ** n;
        const f = c.map((v) => v - ab);
        const p = Math.max(...f);
        const a = f.map((v) => v * (p >= S ? (1 - (d * d) / (p + d - S)) / p : 1));
        const s = Math.log2(Math.max(p, 1)) / B.weiss.stufen;
        const w = B.weiss.kappe * (1 - 2 ** -(s * s));
        return a.map((v) => v + (Math.max(...a) - v) * w);
    };
    const farben = { grau: [0.3, 0.3, 0.3], himmel: [0.15, 0.25, 0.45], gras: [0.05, 0.09, 0.01], schulter: [0.9, 0.6, 0.3], weiss: [2, 1, 0.5] };
    const fehler = (lesen, n = 0) =>
        Object.entries(farben)
            .map(([name, c]) => [name, lesen(vorwaerts(c, n), n) / Y(c) - 1])
            .filter(([, e]) => !(Math.abs(e) <= 0.001))
            .map(([name, e]) => `${name} ${e >= 0 ? "+" : ""}${(e * 100).toFixed(1)} %`)
            .join(" · ");
    const P = (o, n) => photometer(WL, 1, n).szene(...o);
    const grau = (o) => ((l) => (l < 0.04 ? Math.sqrt(l / 6.25) : l <= 0.76 ? l + 0.04 : 0.52 + 0.0576 / Math.max(1 - l, 1e-3)))(Y(o));
    const klemme = (o) => {
        const hi = Math.min(Math.max(...o), 0.9995);
        const k = hi >= 0.76 ? (0.0576 / (1 - hi) + 0.52) / hi : 1;
        const m = Math.min(...o) * k;
        const x = Math.sqrt(m / 6.25);
        return Y(o.map((v) => v * k + (m < 0.04 ? x - 6.25 * x * x : 0.04)));
    };
    // die Leuchtdichte: die graue Fläche 0,3 Welt-Einheiten unter k = 0,5 liest 0,3 × EINHEIT_LX cd/m²
    const cd = photometer(WL, 0.5, 0).cd(...vorwaerts([0.15, 0.15, 0.15], 0));
    return [
        [fehler(P), ""],
        [fehler(P, -2.17), ""],
        [`${Math.round(cd)} cd/m²`, `${Math.round(0.3 * WL.EINHEIT_LX)} cd/m²`],
        [String(photometer(WL, 1, 0).szene(1, 1, 1)), "NaN"],
        [fehler(grau), "gras +40.4 % · schulter -3.2 % · weiss -48.6 %"],
        [fehler(grau, -2.17), /gras/],
        [fehler(klemme), /^weiss [-+][\d.]+ %$/],
    ];
}
// DER GEMESSENE KLARHIMMEL (himmel#1) — der CIE-Normklarhimmel (CIE S 011/E:2003, Typ 12 „low luminance turbidity“) mit seiner
// Leuchtdichte im Zenit nach Darula & Kittler 2002 (eSim, „CIE General Sky Standard defining luminance distributions“, Gl. 13 und
// Tafel 2, angepasst an die Messungen des IDMP Bratislava): Lz = A sin γs + 0,7 (Tv + 1) sinᶜ γs ÷ cosᴰ γs + 0,04 Tv kcd/m²,
// A = A1 Tv + A2, gültig mit Sonne (Tv ≤ 12). Bis hier stand Preetham, Shirley, Smits 1999 (Karayel u. a. 1984) als Band — Zotti,
// Wilkie, Purgathofer 2007 (WSCG, „A Critical Review of the Preetham Skylight Model“, Leuchtdichte-Messer Minolta LS-110 an
// klaren Himmeln und die CIE-Himmel) messen ihn ZU HELL: bei T 2,9 über 1,25 × der CIE-Leuchtdichte (15° < θs < 70°). Rein, ohne
// Umgebung (die Seite ruft `window.__klarHimmel()`):
//   zenitCd(Tv, h)          Lz [cd/m²] bei dem Trübungsfaktor Tv und der Sonnenhöhe h [°]
//   relativ(dir, sonne)     L ÷ Lz in Richtung dir (Einheitsvektoren, y oben): Gradation φ(Z) × Indikatrix f(χ) ÷ (φ(0) f(Zs))
//   trueb(tau, h)           Tv aus dem Durchlass der Sonne τv = Pv ÷ Ev (Gl. 14–17: −ln τv ÷ (av m), m Kasten & Young 1989,
//                           av = 1 ÷ (9,9 + 0,043 m))
//   zenitAusFeld(proben, sonne)  der Zenit aus dem Feld: je Probe [dir, L] (L in cd/m², NaN = Bild-Weiß) im Kegel um den Zenit
//                           durch `relativ` auf den Zenit gebracht, der dichteste Haufen (±0,07 EV, sein Mittel im Logarithmus) —
//                           der klare Himmel ist EINE Leuchtdichte, die Wolke streut; der Median trug Schleier und Rand der Wolke mit
//                           (GL, Sonne 56°: Median 5 988, Haufen 5 194, die Himmels-Tafel 5 168 cd/m²); `wolke` der Anteil über ±0,3 EV
function klarHimmel() {
    const K = { A1: 1.036, A2: 0.71, C: 4.43, D: 0.74, a: -1, b: -0.32, c: 10, d: -3, e: 0.45 };
    const rad = Math.PI / 180;
    const zenitCd = (Tv, h) => {
        const [s, c] = [Math.sin(h * rad), Math.cos(h * rad)];
        return ((K.A1 * Tv + K.A2) * s + (0.7 * (Tv + 1) * s ** K.C) / c ** K.D + 0.04 * Tv) * 1000;
    };
    const phi = (Z) => 1 + K.a * Math.exp(K.b / Math.max(Math.cos(Z), 1e-3));
    const f = (x) => 1 + K.c * (Math.exp(K.d * x) - Math.exp((K.d * Math.PI) / 2)) + K.e * Math.cos(x) ** 2;
    const winkel = (u, v) => Math.acos(Math.max(-1, Math.min(1, u.x * v.x + u.y * v.y + u.z * v.z)));
    const relativ = (dir, sonne) => {
        const Zs = Math.acos(Math.max(-1, Math.min(1, sonne.y)));
        return (phi(Math.acos(Math.max(-1, Math.min(1, dir.y)))) * f(winkel(dir, sonne))) / (phi(0) * f(Zs));
    };
    const trueb = (tau, h) => {
        const m = 1 / (Math.sin(h * rad) + 0.50572 * (h + 6.07995) ** -1.6364);
        return -Math.log(tau) / (m / (9.9 + 0.043 * m));
    };
    const zenitAusFeld = (proben, sonne) => {
        const z = proben.filter((p) => p[1] === p[1] && p[1] > 0).map((p) => Math.log2(p[1] / relativ(p[0], sonne)));
        if (!z.length) return { cd: NaN, wolke: NaN, n: 0, weiss: proben.length };
        // der dichteste Haufen (±0,07 EV): der klare Himmel ist EINE Leuchtdichte, die Wolke streut über viele
        let best = [0, 0];
        for (const a of z) {
            const n = z.filter((b) => Math.abs(b - a) < 0.07).length;
            if (n > best[0]) best = [n, a];
        }
        const haufen = z.filter((b) => Math.abs(b - best[1]) < 0.07);
        const cd = 2 ** (haufen.reduce((s, x) => s + x, 0) / haufen.length);
        return { cd, wolke: z.filter((x) => Math.abs(x - Math.log2(cd)) > 0.3).length / z.length, haufen: haufen.length / z.length, n: z.length, weiss: proben.length - z.length };
    };
    return { zenitCd, relativ, trueb, zenitAusFeld };
}
const KLAR = klarHimmel();
const klarZenitCd = KLAR.zenitCd;
// der Selbsttest des Klarhimmels (rein): das Band an seiner Quelle (Darula & Kittler 2002 Tafel 3: Typ 12 bei Tv 2,5 trägt A 3,30),
// der Zenit aus dem Feld eines Klarhimmels genau, unter einer Wolke über der Mitte (30 % des Kegels × 3) GRÜN, unter Schleier und Wolke
// (40 % Schleier × 1,2 … 1,5, 20 % Wolke × 3) GRÜN im Haufen — die Mutanten „die Mitte allein“ (+1,58 EV) und „der Median“ (+0,3x EV,
// der Leser vor dem Haufen) → ROT; Tv hin und zurück; ein Feld aus Bild-Weiß ist blind
function klarHimmelSelbsttest() {
    const K = klarHimmel();
    const rad = Math.PI / 180;
    const sonne = { x: Math.cos(30 * rad), y: Math.sin(30 * rad), z: 0 };
    const kegel = [];
    for (let a = 0; a <= 20; a += 2.5)
        for (let p = 0; p < 360; p += a ? 30 : 360) kegel.push({ x: Math.sin(a * rad) * Math.cos(p * rad), y: Math.cos(a * rad), z: Math.sin(a * rad) * Math.sin(p * rad) });
    const n = kegel.length;
    const wolke = (i) => (i < n * 0.3 ? 3 : 1);
    const schleier = (i) => (i < n * 0.4 ? 1.2 + (0.3 * i) / (n * 0.4) : i < n * 0.6 ? 3 : 1);
    const feld = (Lz, mal) => kegel.map((d, i) => [d, Lz * K.relativ(d, sonne) * mal(i)]);
    const ev = (x, soll) => (Math.abs(Math.log2(x / soll)) <= 0.3 ? "GRÜN" : "ROT") + " " + (Math.round(Math.log2(x / soll) * 100) / 100 + 0).toFixed(2) + " EV";
    const median = (f) => {
        const z = f.map((p) => p[1] / K.relativ(p[0], sonne)).sort((a, b) => a - b);
        return rang(z);
    };
    return [
        [(1.036 * 2.5 + 0.71).toFixed(2), "3.30"],
        [`${Math.round(K.zenitCd(2.5, 30.73))} cd/m²`, "1926 cd/m²"],
        [ev(K.zenitAusFeld(feld(2000, () => 1), sonne).cd, 2000), "GRÜN 0.00 EV"],
        [ev(K.zenitAusFeld(feld(2000, wolke), sonne).cd, 2000), "GRÜN 0.00 EV"],
        [ev(feld(2000, wolke)[0][1], 2000), "ROT 1.58 EV"],
        [ev(K.zenitAusFeld(feld(2000, schleier), sonne).cd, 2000), "GRÜN 0.00 EV"],
        [ev(median(feld(2000, schleier)), 2000), /^ROT 0\.3\d EV$/],
        [(K.zenitAusFeld(feld(2000, wolke), sonne).wolke >= 0.25).toString(), "true"],
        [K.trueb(Math.exp((-2.8 * (1 / (Math.sin(30 * rad) + 0.50572 * 36.07995 ** -1.6364))) / (9.9 + 0.043 / (Math.sin(30 * rad) + 0.50572 * 36.07995 ** -1.6364))), 30).toFixed(3), "2.800"],
        [String(K.zenitAusFeld(kegel.map((d) => [d, NaN]), sonne).cd), "NaN"],
    ];
}

// DIE TAG-ACHSE IM BILD (licht.K1, `werkbank licht --tag`): am Messort in Ego je Uhr (über den Pfad des Spielers) der Schuss aus dem
// Ausgabe-Pfad: Sonnenhöhe, Belichtung vor jedem Bild (`sofort`), am ersten Bild nach der Lesung des Messers (`nach`, nach
// `lesung` Bildern) und des stehenden Himmels (`frisch`), an den Uhren der Wand mit Sonne die Sicht des Messers neben dem
// Flächen-Mittel des Bild-Schattens (`sicht`, `flaeche`), aus der unteren
// Bildhälfte Luma, Leuchtdichte Y (linear, ausgegeben), die Stufen der Szene X (je Pixel durch die Tonkurve zurück) und R/B;
// mittags dazu die 18-%-Karte waagrecht 2,5 m vor dem Auge (ihre Luma, der Anker). Ein Spion zählt die Schreiber der
// Belichtung. Die Uhr läuft die GANZE Bahn in 0,01, um den Horizont in 0,002 nach (`tagFeinUhren`).
const TAG_UHREN = Array.from({ length: 100 }, (_, i) => i / 100);
// `--kurz` (gate:tag-achse:echt): Mitternacht, Mittag, der Buckel 0,33, die Sonne 10° beider Seiten und der Horizont — dazu
// (licht-stetig) die Wachen der Dämmerung beider Seiten: die bürgerliche (−6°, 0,232/0,234 · 0,766/0,768; die Nachtastung füllt
// von dort bis zum Horizont) und die astronomische (−18°, 0,2/0,202 · 0,798/0,8). Bis licht-stetig war die Wand dort blind: das
// Bild sprang bei −18° bis 1,89 EV (das zweite Dämmerlicht, GTX 1feab29c) und brach bei −6° um 0,45 EV ein, die Wand blieb grün
const TAG_UHREN_KURZ = [0, 0.2, 0.202, 0.232, 0.234, 0.25, 0.27, 0.28, 0.33, 0.5, 0.72, 0.73, 0.75, 0.766, 0.768, 0.798, 0.8];
function tagKurve(o) {
    return (async () => {
        const T = window.THREE;
        const rend = st.renderer;
        rend.setAnimationLoop(null);
        window.__buehne();
        const schreiber = {};
        let k = rend.toneMappingExposure;
        Object.defineProperty(rend, "toneMappingExposure", {
            configurable: true,
            enumerable: true,
            get: () => k,
            set: (v) => {
                if (haltK) return; // der Schuss ohne Richtlicht der Probe SICHT hält die Kamera seines Schusses mit Licht (`flaeche`)
                const s = window.__spielStapel().split(" ← ")[0];
                if (v !== k) schreiber[s] = (schreiber[s] || 0) + 1;
                k = v;
            },
        });
        let haltK = false;
        const lin = Array.from({ length: 256 }, (_, i) => srgbLin(i));
        // die Tonkurve zurück: das EINE Photometer (`__photometer`) im Maß k · L, an den Stufen der Uhr (je Schuss gelesen)
        const WL = window.__weltLicht;
        const roh = () => window.__photometer(WL, 1, WL.tonStufen().n).szene;
        const W = 480,
            H = 270;
        const zeilen = [];
        let karte = null;
        let eichung = null;
        let mutant = null;
        let geschichte = null;
        const bild = () => new Promise((ok) => requestAnimationFrame(ok));
        // DIE LESUNG DER NEUEN UHR (ASYNC, laub-messer): der Messer liest die Sicht des Bildes (`_bildSonnenSicht`) — die Schatten
        // der neuen Stunde zeichnet erst das nächste Bild, seine Lesung kommt danach. Gezählt die BILDER des Spiels vom Uhr-Wort,
        // bis die Sicht des neuen Lichts steht (`_bildSichtSteht`): die gezeichneten Bilder (`_shadowFrame`, EINS je `_loopRender` —
        // ein Takt, den die GPU-Leine aussetzt, zeichnet keins: an der Radeon 2 Bilder in 3–9 Takten), dann der ERSTE Takt nach der
        // Lesung: seine Belichtung ist der Tast-Punkt (`nach`). Jeder Takt ist `__seitenTakt` (ein Bild der Seite, dann der Takt von
        // Hand): ein Takt ohne Bild der Seite davor zeichnet nur das Post-Quad (der Node-Frame steht, die Szene und ihre Schatten
        // sind die des Bilds davor) — seine Lesung gälte als die des neuen Lichts (Diagnose: Mittag → Uhr 0,27 Sicht 0,969 statt 0,300)
        const lesen = async () => {
            const b0 = r._shadowFrame | 0;
            for (let n = 0; n < 240 && !r._bildSichtSteht(); n++) await window.__seitenTakt();
            // steht sie nach 240 Takten nicht, trägt die Zeile 99 Bilder (ROT an der Schranke)
            const bilder = r._bildSichtSteht() ? (r._shadowFrame | 0) - b0 : 99;
            // das erste BILD nach der Lesung: ein Takt ohne Bild (die Leine gespannt) trägt das Licht des Tags nicht
            for (let n = 0, b1 = r._shadowFrame | 0; n < 240 && (r._shadowFrame | 0) === b1; n++) await window.__seitenTakt();
            return bilder;
        };
        // DIE WELT DER LINSE STEHT, BEVOR DIE ERSTE UHR SPRINGT: nach dem Umstellen hat der Messer noch keine Lesung, die steht —
        // das Einschwingen der Werkbank springt den Himmel je Takt (Genesis: 4 070 Sprünge in 89 Bildern, jede Lesung im Flug
        // verfällt), die Sicht ist die Vorgabe 1. Die erste Zeile mäße sonst den Anlauf des Werkzeugs statt eines Uhr-Worts
        // (Genesis, Uhr 0: −0,09 EV in vier Läufen)
        await lesen();
        // DAS FLÄCHEN-MITTEL DES BILD-SCHATTENS (SICHT, unabhängig vom Messer): drei Schüsse derselben Szene unter derselben Kamera
        // und demselben Boden — `an` (der Schuss der Zeile), `frei` (die Sonne OHNE jeden Schatten: die Stärke der Kaskaden 0,
        // Horizont- und Wolken-Karte aus), `aus` (ohne das Richtlicht). Je Pixel der unteren Bildhälfte, das die Sonne erreicht
        // (frei − aus über 5 % von aus), der Schatten des Bildes V = (an − aus) / (frei − aus) in 0 … 1 (Szenen-Luma, Tonkurve
        // zurück); das Mittel über diese Pixel ist das Flächen-Mittel. Danach das Licht der Stunde wieder ganz.
        // DIESELBE KAMERA, DERSELBE BODEN: ohne Richtlicht oder ohne Schatten mäße der Messer eine andere Belichtung und der
        // Rückstrahl einen anderen Boden — `frei` und `aus` halten die Belichtung des Schusses `an` (`haltK`) und den Rückstrahl,
        // der steht (`rueckstrahl: "halten"`). Ungehalten zählte die Probe den Unterschied der Kamera und des Boden-Lichts als
        // Sonne (Radeon, Mess-Wiese, Uhr 0,27: gezählt über r ≥ 0,1 · 0,2 · 0,4 r_ref → 0,80 · 0,43 · 0,30).
        // DAS MITTEL, NIE DIE ZAHL ÜBER EINER SCHWELLE: die Zähl-Probe der Vor-Probe (r = (an − aus) / aus ≥ 0,2 · r_ref, r_ref =
        // Sonne ÷ Himmel auf der unbeschatteten waagrechten Karte) zählt jeden Halbschatten als Licht — am Platz von Genesis,
        // Sonne 10°, liegt ein weicher Lichtfleck der Bäume (die Kacheln des Passes 0,2–0,55): gezählt 0,158, Band 0,08–0,20, der
        // Messer 0,050; und r ÷ r_ref als Mittel liest mittags 0,62–0,67 unter voller Sonne (der Bezug der waagrechten Karte gilt
        // keinem Halm). Die Zahlen der Schwellen 0,4 · 0,2 · 0,1 stehen als Band in der Messung (`flaecheBand`).
        const SICHT_UHREN = [0.27, 0.28, 0.33, 0.5, 0.72, 0.73];
        const szene = (u8) => {
            const a = new Float32Array((W * H) / 2);
            const vor = roh();
            for (let i = (H / 2) * W * 4, j = 0; i < W * H * 4; i += 4) a[j++] = vor(lin[u8[i]], lin[u8[i + 1]], lin[u8[i + 2]]);
            return a;
        };
        // der Schuss unter der gehaltenen Kamera und dem stehenden Rückstrahl (Szenen-Luma je Pixel der unteren Hälfte) und der
        // Schalter jedes Schattens (Kaskaden, Horizont- und Wolken-Karte): `frei` und die Beiträge des Täter-Passes teilen beide
        const schuss = async () => szene((await window.__ausgabeAufnahme(W, H, 1, { satz: "messung", rueckstrahl: "halten" })).u8);
        const schattenSchalter = (csm) => {
            const staerke = csm.lights.map((l) => l.shadow.intensity);
            const karten = [st.horizontKarte, st.wolkenKarte].filter(Boolean);
            const aktiv = karten.map((K) => K.U.aktiv.value);
            const takte = ["_horizontKarteTakt", "_wolkenKarteTakt"].map((m) => [m, Object.hasOwn(r, m), r[m]]);
            return (an) => {
                csm.lights.forEach((l, i) => (l.shadow.intensity = an ? staerke[i] : 0));
                karten.forEach((K, i) => (K.U.aktiv.value = an ? aktiv[i] : 0));
                for (const [m, eigen, f] of takte)
                    if (!an) r[m] = () => (m === "_horizontKarteTakt" ? st.horizontKarte || null : undefined);
                    else if (eigen) r[m] = f;
                    else delete r[m];
            };
        };
        const flaeche = async (u8, kAn) => {
            const dl = st.directionalLight;
            const csm = st.csmNode;
            const L = dl.position.clone().sub(dl.target.position).normalize();
            const rref = (luma709([dl.color.r, dl.color.g, dl.color.b]) * dl.intensity * Math.max(0, L.y)) / Math.max(luma709(r._himmelE || [0, 0, 0]), 1e-9);
            if (!(rref > 0) || !csm || !csm.lights?.length) return null;
            const an = szene(u8);
            const i0 = dl.intensity;
            const schatten = schattenSchalter(csm);
            let aus, frei;
            k = kAn;
            haltK = true;
            try {
                schatten(false);
                frei = await schuss();
                schatten(true);
                dl.intensity = 0;
                aus = await schuss();
            } finally {
                schatten(true);
                haltK = false;
                dl.intensity = i0;
                r._himmelSprung = true;
                r._applyDayNightToScene();
            }
            const n = [0, 0, 0];
            const S = [0.4, 0.2, 0.1];
            let [summe, zahl] = [0, 0];
            for (let i = 0; i < an.length; i++) {
                const q = aus[i] > 0 ? (an[i] - aus[i]) / aus[i] : 0;
                for (let j = 0; j < 3; j++) if (q >= S[j] * rref) n[j]++;
                const d = frei[i] - aus[i];
                if (!(aus[i] > 0 && d > 0.05 * aus[i])) continue;
                summe += Math.min(1, Math.max(0, (an[i] - aus[i]) / d));
                zahl++;
            }
            // unter 2 % der Fläche erreicht die Sonne kein Bild, das einen Schatten trüge: ohne Urteil
            if (zahl < 0.02 * an.length) return null;
            return [+(summe / zahl).toFixed(4), n.map((x) => +(x / an.length).toFixed(4)), +(zahl / an.length).toFixed(3)];
        };
        // DER TÄTER-PASS (licht-stetig, `o.taeter`): je Zeile die Beiträge zum Bild unter derselben Kamera und demselben Boden —
        // das Mittel der Szenen-Luma der unteren Hälfte (Tonkurve zurück, im Maß k · L) mit allem (`an`), ohne jeden Schatten
        // (`frei`), ohne das Richtlicht (`aus`: Sonne oder Mond), ohne die Lampen (die Plätze des Pools und die Glut), ohne die Sterne
        // (das Feld und das Sternen-Licht der Tafeln, `U.nachtE`), dazu ohne den Himmel (die Einheit der Tafeln 0: Kuppel, Umgebung,
        // Luft). Sonne = frei − aus, Wurf = an − frei, Lampen und Sterne je an − ohne, Himmel ohne die Sterne; der Rest ist, was keiner
        // trägt (der stehende Rückstrahl, Glut ohne Pool). Das Urteil zerlegt damit jede reißende Stufe (`tagTaeter`).
        const teile = async (kAn) => {
            const mittel = (a) => {
                let [s, z] = [0, 0];
                for (const v of a) if (v === v) (s += v), z++;
                return s / z;
            };
            const dl = st.directionalLight;
            const csm = st.csmNode;
            const A = st.atmoLut;
            const atmo = st.atmoUniforms;
            const su = st.starFieldUniforms;
            const i0 = dl.intensity;
            const schatten = csm && csm.lights?.length ? schattenSchalter(csm) : null;
            // die Lampen schreibt `_leuchtTakt` je Bild neu (`_loopRender`): der Schalter läuft hinter ihm und legt jeden Platz in
            // seinen leeren Stand (Farbe 0, kein Himmels-Ersatz, kein Kern) und jede Glut auf 0
            const leuchtEigen = [Object.hasOwn(r, "_leuchtTakt"), r._leuchtTakt];
            const lampen = (an) => {
                if (an) return leuchtEigen[0] ? (r._leuchtTakt = leuchtEigen[1]) : delete r._leuchtTakt;
                r._leuchtTakt = function () {
                    leuchtEigen[1].call(this);
                    if (!atmo) return;
                    atmo.lichtFarbe.forEach((u, i) => (u.value.set(0, 0, 0, 0), (atmo.lichtErsatz[i].value = 0), (atmo.lichtKern[i].value = 0)));
                    for (const g of Object.values(atmo.lichtGlut)) g.value.setRGB(0, 0, 0);
                };
            };
            const nachtVor = A ? A.U.nachtE.value.clone() : null;
            const lichtVor = A ? A.U.licht.value : null;
            const sternVor = su && su.opacity ? su.opacity.value : null;
            const m = {};
            k = kAn;
            haltK = true;
            try {
                m.an = mittel(await schuss());
                if (schatten) schatten(false);
                m.frei = mittel(await schuss());
                if (schatten) schatten(true);
                dl.intensity = 0;
                m.aus = mittel(await schuss());
                dl.intensity = i0;
                lampen(false);
                m.lampen = mittel(await schuss());
                lampen(true);
                if (A) A.U.nachtE.value.set(0, 0, 0);
                if (sternVor != null) su.opacity.value = 0;
                m.sterne = mittel(await schuss());
                if (A) A.U.licht.value = 0;
                m.himmel = mittel(await schuss());
            } finally {
                if (schatten) schatten(true);
                dl.intensity = i0;
                lampen(true);
                r._leuchtTakt();
                if (A) A.U.nachtE.value.copy(nachtVor), (A.U.licht.value = lichtVor);
                if (sternVor != null) su.opacity.value = sternVor;
                haltK = false;
                r._himmelSprung = true;
                r._applyDayNightToScene();
            }
            const T = { k: kAn, an: m.an, sonne: m.frei - m.aus, wurf: m.an - m.frei, lampen: m.an - m.lampen, sterne: m.an - m.sterne, himmel: m.sterne - m.himmel };
            T.rest = T.an - T.sonne - T.wurf - T.lampen - T.sterne - T.himmel;
            return Object.fromEntries(Object.entries(T).map(([n, v]) => [n, +v.toPrecision(5)]));
        };
        // DER HIMMEL IM ZENIT (himmel#1, leser-rest-1): unter der Kamera und dem Rückstrahl des Schusses der Zeile (`haltK`) der
        // Blick senkrecht nach oben, ohne Bloom (der Schein der Sonne ist kein Himmel); je 6. Pixel im Kegel 20° um den Zenit durch
        // das Photometer in cd/m², jede Probe durch den CIE-Klarhimmel auf den Zenit gebracht, der Median (`zenitAusFeld`: eine Wolke
        // im Kegel trägt das Maß nicht — bis hier der Median der 5 × 5 Pixel der Mitte, unter einer Wolke im Zenit die Wolke: GL,
        // Mittag, 20 536 gegen den klaren Himmel des Mediums 13 172 cd/m², +0,64 EV) — dazu der Trübungsfaktor der Leuchtdichte Tv
        // aus dem Durchlass der Sonne des Spiels (`_atmoSonne`, Rec.-709-Y), gegen die das Urteil den gemessenen Klarhimmel legt
        // (`klarZenitCd`). Die Sonne steht dabei 30° und mehr neben der Mitte.
        const zenit = async (kAn) => {
            const cam = st.camera;
            const PU = st.postProcessingUniforms;
            const [q0, b0] = [cam.quaternion.clone(), PU ? PU.bloomStrength.value : null];
            k = kAn;
            haltK = true;
            try {
                cam.quaternion.setFromEuler(new T.Euler(Math.PI / 2, 0, 0));
                cam.updateMatrixWorld(true);
                if (PU) PU.bloomStrength.value = 0;
                const u8 = (await window.__ausgabeAufnahme(W, H, 1, { satz: "messung", rueckstrahl: "halten" })).u8;
                const P = window.__photometer(WL, kAn, WL.tonStufen().n);
                const KH = window.__klarHimmel();
                const gl = !!(rend.backend && rend.backend.isWebGLBackend); // WebGL liest die Zeilen von unten
                const proben = [];
                for (let y = 3; y < H; y += 6)
                    for (let x = 3; x < W; x += 6) {
                        const d = new T.Vector3(((x + 0.5) / W) * 2 - 1, 1 - ((y + 0.5) / H) * 2, 0.5).unproject(cam).sub(cam.position).normalize();
                        if (d.y < Math.cos((20 * Math.PI) / 180)) continue;
                        const i = ((gl ? H - 1 - y : y) * W + x) * 4;
                        proben.push([{ x: d.x, y: d.y, z: d.z }, P.cd(lin[u8[i]], lin[u8[i + 1]], lin[u8[i + 2]])]);
                    }
                const so = r._sonnenRichtung().clone().normalize();
                const Z = KH.zenitAusFeld(proben, { x: so.x, y: so.y, z: so.z });
                const h = (Math.asin(so.y) * 180) / Math.PI;
                const a = r._atmoSonne(so.y);
                const tau = (0.2126 * a.col.r + 0.7152 * a.col.g + 0.0722 * a.col.b) * a.lum;
                return { cd: +Z.cd.toPrecision(4), trueb: +KH.trueb(tau, h).toFixed(3), wolke: +Z.wolke.toFixed(3), n: Z.n };
            } finally {
                cam.quaternion.copy(q0);
                cam.updateMatrixWorld(true);
                if (PU) PU.bloomStrength.value = b0;
                haltK = false;
            }
        };
        try {
            for (const u of o.uhren) {
                if (r.setTimeOfDay(u, "human") !== true) throw new Error(`die Uhr nimmt den Spieler nicht (${u})`);
                const sofort = k;
                const lesung = await lesen();
                const nach = k;
                // die Leuchtquellen der Stunde blenden ein (`_leuchtTakt`), bis jeder Platz des Pools steht
                for (let i = 0, p; i < 20 && r._leuchtTakt; i++, await sleep(50)) {
                    r._leuchtTakt();
                    if ((p = r._leuchtPool) && p.blende.every((b, j) => b === +!!p.halter[j])) break;
                }
                await window.__weltStehtWarten();
                const u8 = (await window.__ausgabeAufnahme(W, H, 1, { satz: "messung" })).u8;
                const [kAn, sichtAn] = [k, r._bildSonnenSicht()]; // die Kamera und die Sicht DIESES Schusses (vor der Karte des Ankers)
                const s = [0, 0, 0, 0, 0];
                let [n, weiss] = [0, 0];
                const vor = roh();
                for (let i = (H / 2) * W * 4; i < W * H * 4; i += 4, n++) {
                    s[0] += luma709(u8, i);
                    for (let c = 0; c < 3; c++) s[c + 1] += lin[u8[i + c]];
                    // ein Pixel auf Bild-Weiß trägt kein Maß der Szene: es fällt aus dem Mittel der Stufen und steht gezählt (`weiss`)
                    const x = vor(lin[u8[i]], lin[u8[i + 1]], lin[u8[i + 2]]);
                    if (x === x) s[4] += x;
                    else weiss++;
                }
                const z = {
                    uhr: u,
                    sonne: +((Math.asin(r._sonnenRichtung().y) * 180) / Math.PI).toFixed(2),
                    sofort: +sofort.toFixed(4),
                    lesung,
                    nach: +nach.toFixed(4),
                    frisch: +k.toFixed(4),
                    hell: +(s[0] / n).toFixed(1),
                    Y: +(luma709(s.slice(1)) / n).toPrecision(4),
                    X: +(s[4] / Math.max(1, n - weiss)).toPrecision(4),
                    weiss: +(weiss / n).toFixed(4),
                    warm: +(s[1] / Math.max(s[3], 1e-9)).toFixed(3),
                };
                if (o.png) z.png = __png(u8, W, H);
                zeilen.push(z);
                if (o.taeter) z.teile = await teile(kAn);
                if (z.sonne >= 10 && z.sonne <= 60) z.himmel = await zenit(kAn);
                if (u === 0.5) {
                    // DER ANKER: die 18-%-Karte waagrecht, 2,5 m vor dem Auge, 0,6 m unter ihm, ohne Schatten — das Licht der Welt
                    // durch die Belichtung und die Tonkurve, gezählt 3 Pixel in ihrer Mitte
                    const cam = st.camera;
                    const km = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshStandardNodeMaterial({ color: new T.Color(0.18, 0.18, 0.18), roughness: 1 }));
                    km.position.copy(cam.position).addScaledVector(cam.getWorldDirection(new T.Vector3()).setY(0).normalize(), 2.5).y -= 0.6;
                    km.rotation.x = -Math.PI / 2;
                    st.scene.add(km);
                    const kq = k;
                    const q = (await window.__ausgabeAufnahme(W, H, 1, { satz: "messung" })).u8;
                    st.scene.remove(km);
                    const m = km.position.project(cam);
                    const i0 = (Math.round(((1 - m.y) / 2) * H) * W + Math.round(((m.x + 1) / 2) * W)) * 4;
                    karte = +((luma709(q, i0 - 4) + luma709(q, i0) + luma709(q, i0 + 4)) / 3).toFixed(1);
                    // DIE EICHUNG DES PHOTOMETERS (EICHUNG): die Karte VON VORN (wie ein Belichtungsmesser die Graukarte liest) —
                    // 3 m zur Sonne hin (aus dem Schatten des Spielers), das Auge 0,75 m über ihr senkrecht nach unten, der Median
                    // 5 × 5 der Mitte in cd/m², E = π · L ÷ 0,18 (Lambert) gegen das Gesetz des Messers für eine Karte ohne Schatten
                    // (`_waagrechtIrradianz`: die Sonne × Sinus ihrer Höhe × die Sicht des Bilds und der Himmel `_himmelE`) — bricht die
                    // Kette (k, die Kurve zurück, `EINHEIT_LX`), liest der Himmel falsch. Bis hier las sie die Karte des ANKERS im
                    // Streifblick (14° über ihrer Ebene): der Fresnel-Glanz des Himmels lag darin, GTX 1060 113 259 gegen 101 081 lx
                    // (+0,16 EV); von vorn trägt er F0 0,04 (GL, dieselbe Uhr: 112 890 → 106 406 lx gegen 101 087, +0,16 → +0,07 EV).
                    const dl = st.directionalLight;
                    const zs = dl.position.clone().sub(dl.target.position).normalize();
                    const [q0, p0] = [cam.quaternion.clone(), cam.position.clone()];
                    km.position.copy(cam.position).addScaledVector(new T.Vector3(zs.x, 0, zs.z).normalize(), 3).y -= 0.6;
                    st.scene.add(km);
                    k = kq;
                    haltK = true;
                    let qv;
                    try {
                        cam.position.copy(km.position).y += 0.75;
                        cam.quaternion.setFromEuler(new T.Euler(-Math.PI / 2, 0, 0));
                        cam.updateMatrixWorld(true);
                        qv = (await window.__ausgabeAufnahme(W, H, 1, { satz: "messung" })).u8;
                    } finally {
                        st.scene.remove(km);
                        cam.position.copy(p0);
                        cam.quaternion.copy(q0);
                        cam.updateMatrixWorld(true);
                        haltK = false;
                    }
                    const P = window.__photometer(WL, kq, WL.tonStufen().n);
                    const L = [];
                    for (let y = H / 2 - 2; y <= H / 2 + 2; y++)
                        for (let x = W / 2 - 2, j; x <= W / 2 + 2; x++) L.push(P.cd(lin[qv[(j = (y * W + x) * 4)]], lin[qv[j + 1]], lin[qv[j + 2]]));
                    L.sort((a, b) => (a === a ? (b === b ? a - b : -1) : 1));
                    // der Messer ist die EINE Quelle der Welt (`_waagrechtIrradianz`, die Belichtung liest dieselbe) — kein Nachbau hier
                    const E = r._waagrechtIrradianz([0, 0, 0]);
                    eichung = {
                        karteLx: Math.round((Math.PI * L[12]) / 0.18),
                        messerLx: E ? Math.round(luma709(E) * WL.EINHEIT_LX) : null,
                        sicht: +r._bildSonnenSicht().toFixed(3),
                    };
                    km.geometry.dispose();
                    km.material.dispose();
                }
                // SICHT: der Messer dieses Schusses (die Lesung seines Bilds) neben dem Flächen-Mittel des Bild-Schattens
                if (SICHT_UHREN.includes(u) && r._bildSichtMisst() && r._sonnenRichtung().y > 0) {
                    const f = await flaeche(u8, kAn);
                    if (f) [z.sicht, z.flaeche, z.flaecheBand, z.flaecheAnteil] = [+sichtAn.toFixed(4), f[0], f[1], f[2]];
                }
            }
            // DER MUTANT DER LESUNG (live, einmal je Ort — der Lauf mit dem Mittag): die Rück-Lesung des Passes kommt 8 Bilder
            // später; die Zählung muss es sehen (das Urteil: der Mutant über der Schranke, sonst ist ASYNC blind)
            if (o.uhren.includes(0.5) && r._bildSichtMisst()) {
                const ur = rend.readRenderTargetPixelsAsync;
                const ziel = st.rueckstrahlLeser.rt;
                rend.readRenderTargetPixelsAsync = function (...a) {
                    const p = ur.apply(this, a);
                    if (a[0] !== ziel) return p;
                    return p.then(async (px) => {
                        for (let i = 0; i < 8; i++) await bild();
                        return px;
                    });
                };
                try {
                    const u0 = st.timeOfDay;
                    const u1 = u0 === 0.3 ? 0.31 : 0.3;
                    if (st.rueckstrahlLeser.lesung) await st.rueckstrahlLeser.lesung;
                    if (r.setTimeOfDay(u1, "human") !== true) throw new Error(`die Uhr nimmt den Spieler nicht (${u1})`);
                    mutant = { lesung: await lesen() };
                    if (st.rueckstrahlLeser.lesung) await st.rueckstrahlLeser.lesung;
                    r.setTimeOfDay(u0, "human");
                } finally {
                    rend.readRenderTargetPixelsAsync = ur;
                }
            }
            // DIE GESCHICHTE NACH DEM WORT DER UHR (GESCHICHTE, belichtung-daemmerung; live, einmal je Ort — der Lauf mit dem Mittag):
            // unter der Nacht läuft die zeitliche Auflösung im Takt des Spiels an (`_anlauf`: Bilder seit ihrem Beginn), dann springt
            // die Uhr auf den Mittag — gelesen der kleinste Anlauf bis zum ersten gezeichneten Bild danach (`nach`): 0, sie beginnt
            // mit dem neuen Licht neu (`_traaReprojektion`: `_lichtSprung`). Ein Holz ohne zeitliche Auflösung trägt keine
            // Geschichte (`geschichte` null, die Zeile des Orts nennt es).
            // DER MUTANT (live): derselbe Lauf, das Wort des Lichts erreicht die Geschichte nicht (`_lichtSprung` taub — der Täter
            // a7b7a4b1): sie zählt über das Wort der Uhr weiter (`mutant`), sonst ist GESCHICHTE blind
            const tn = st.traaNode;
            if (o.uhren.includes(0.5) && tn) {
                const u0 = st.timeOfDay;
                const sprungLauf = async () => {
                    r.setTimeOfDay(0, "human");
                    await lesen();
                    // 12 Bilder Anlauf vor dem Wort (das Urteil verlangt `TAG_GESCHICHTE_VOR`, 8)
                    for (let n = 0; n < 240 && tn._anlauf.value < 12; n++) await window.__seitenTakt();
                    const vor = tn._anlauf.value;
                    if (r.setTimeOfDay(0.5, "human") !== true) throw new Error("die Uhr nimmt den Spieler nicht (0.5)");
                    let nach = Infinity;
                    for (let n = 0, b0 = r._shadowFrame | 0; n < 240 && (r._shadowFrame | 0) === b0; n++) {
                        await window.__seitenTakt();
                        nach = Math.min(nach, tn._anlauf.value);
                    }
                    await lesen();
                    return { vor, nach: Number.isFinite(nach) ? nach : 99 };
                };
                geschichte = await sprungLauf();
                Object.defineProperty(r, "_lichtSprung", { configurable: true, get: () => false, set: () => {} });
                try {
                    geschichte.mutant = (await sprungLauf()).nach;
                } finally {
                    delete r._lichtSprung;
                }
                r.setTimeOfDay(u0, "human");
            }
        } finally {
            // der Spion fällt, die Belichtung schreibt wieder der EINE Schreiber (die Kamera frei, an der Uhr der Seite)
            delete rend.toneMappingExposure;
            r._blendeBestellen(null);
        }
        return { zeilen, schreiber, karte, eichung, mutant, geschichte, bahn: o.uhren.length === 100 };
    })();
}

// DAS URTEIL DER TAG-ACHSE (rein) gegen das Soll der Karte licht.K1 — die Kamera folgt dem Licht des Orts, nie dem Bild. ROT:
//   ANKER die 18-%-Karte mittags außerhalb Luma 110–130 · SPRUNG ein Schritt der Messung (0,01, um den Horizont 0,002) über
//   0,1 EV · BUCKEL eine Stunde über Mittag + 0,15 EV · GOLD die Sonne 10° (je Seite zwischen ihren Zeilen gelesen) außerhalb
//   −1 … −0,5 EV · WARM dort R/B unter 1,3 × Mittag · NACHT Mitternacht außerhalb −5 … −3 EV oder unter Luma 22 · REF die Stufen der Szene
//   (X) über 0,3 neben der REF-Kurve (spec/farbe/tag-ref.json, je Knoten, dazwischen linear) · ASYNC der erste Frame neben dem
//   stehenden Himmel · SCHREIBER nicht EINER · BLIND ohne Mittag und Mitternacht. Das EV ist das des Ausgabe-Bilds (Y). Trägt die
//   Messung nicht die ganze Bahn (`bahn`: die 100 Uhren; `--kurz` ist die Wand gate:tag-achse:echt), urteilt sie die Mechanik der
//   Kamera (`TAG_WAND`: Anker, Stetigkeit, EIN Schreiber); was die Szene antwortet, urteilt die Station über die ganze Bahn.
//   ASYNC SEIT laub-messer (Entscheid 19.11.): der Messer liest die Sicht des BILDES, er kann dem Bild nicht vorausgehen — der
//   Tast-Punkt ist das erste Bild NACH der Lesung der neuen Uhr (`nach`) gegen den stehenden Himmel (`frisch`), Schwelle
//   unverrückt; dazu die Schranke `lesung`: höchstens 3 Bilder vom Uhr-Wort bis zur Lesung. Der wörtliche Wert vor jedem Bild
//   (`sofort`) steht als Zahl in der Zeile des Orts, ungeurteilt. Der Mutant (live, je Ort): die Lesung 8 Bilder später muss die
//   Schranke reißen, sonst ist ASYNC blind. SICHT der Messer liest die Sicht des Bildes: |Sicht des Messers − Flächen-Mittel des
//   Bild-Schattens| über 0,10 (an den Uhren mit Sonne der Wand).
//   GESCHICHTE (belichtung-daemmerung): nach dem Wort der Uhr beginnt die zeitliche Auflösung neu — das erste Bild nach dem Wort
//   Mittag (aus der Nacht) mittelt über kein Bild davor (`geschichte.nach` 0); lief sie vor dem Wort nicht an (unter
//   `TAG_GESCHICHTE_VOR` Bildern), ist die Probe blind. Bis hier trug sie die Nacht in den Tag (genesis, Radeon, a7b7a4b1, Holz
//   voll: 54 von 60 Bildern nach dem Wort über 0,5 Stufen zu dunkel, das Bild stieg 1,1 % je Bild).
const TAG_SOLL = { karte: [110, 130], sprung: 0.1, buckel: 0.15, gold: [-1, -0.5], warm: 1.3, nacht: [-5, -3], nachtLuma: 22, ref: 0.3, async: 0.05, lesung: 3, sicht: 0.1, eichung: 0.15, himmel: 0.3 };
const TAG_WAND = /^(ANKER|EICHUNG|SPRUNG|ASYNC|SICHT|SCHREIBER|BLIND|GESCHICHTE) /;
// DER HIMMEL IM ZENIT gegen den gemessenen Klarhimmel (`klarZenitCd`, die Zeilen mit `himmel`): die größte Abweichung
// [EV, Uhr, cd/m² im Bild, cd/m² gemessen] — ohne Zeile [NaN, null]
function tagHimmel(alle) {
    const z = alle.filter((x) => x.himmel);
    if (!z.length) return [NaN, null, null, null];
    return z.reduce(
        (m, x) => {
            const soll = klarZenitCd(x.himmel.trueb, x.sonne);
            const e = Math.log2(x.himmel.cd / soll);
            return !(Math.abs(e) <= Math.abs(m[0])) ? [e, x.uhr, Math.round(x.himmel.cd), Math.round(soll)] : m;
        },
        [0, null, null, null]
    );
}
const TAG_GESCHICHTE_VOR = 8; // so viele Bilder trägt die Geschichte mindestens, ehe die Uhr springt
// DER MESSER DES KOPFS 6113b27e (vor laub-messer: Ellipsen der Karten, Ebene unter dem Auge, 32-m-Gitter) neben dem Flächen-Mittel
// des Bild-Schattens — GEMESSEN (Radeon 890M, Mess-Wiese Ego, 1920 × 1080, Uhr 0,27, Gier 0): der Mutant „Ellipse zurück“ des Selbsttests.
// Die Fläche steht am UNTEREN Rand ihres Bands (gezählt an den Schwellen 0,4 · 0,2 · 0,1: 0,249 · 0,319 · 0,386) — ROT auch dort
const TAG_SICHT_KOPF = { sicht: 0.0115, flaeche: 0.249 };
// die Nachtastung im Feinschritt 0,002: jede Lücke einer Seite, deren Sonne im Fenster um den Horizont steht (−18 … 15°) — und
// JEDER REISSENDE SCHRITT 0,01 der Bahn (laub-messer: über `sprung` EV zwischen zwei Zeilen): das Urteil fällt dort im Feinschritt
// (eine Rampe über 0,01 ist kein Sprung, ein Sprung bleibt einer — die Schwelle steht)
function tagFeinUhren(zeilen) {
    const ev = (a, b) => Math.log2(Math.max(a, 1e-9) / Math.max(b, 1e-9));
    return zeilen.flatMap((a, i) => {
        const b = zeilen[i + 1];
        if (!b || !(b.uhr - a.uhr < 0.021) || !(b.uhr - a.uhr > 0.0021)) return [];
        const horizont = a.uhr % 0.5 && [a, b].some((x) => x.sonne >= -18 && x.sonne <= 15);
        const reisst = b.uhr - a.uhr < 0.0105 && Math.abs(ev(b.Y, a.Y)) > TAG_SOLL.sprung;
        return horizont || reisst ? Array.from({ length: Math.round((b.uhr - a.uhr) / 0.002) - 1 }, (_, j) => +(a.uhr + 0.002 * (j + 1)).toFixed(3)) : [];
    });
}
// DER TÄTER EINER STUFE (licht-stetig, rein): die Stufe des Bilds zwischen zwei Zeilen des Täter-Passes (`teile`) in ihre Beiträge
// — die Belichtung log2(k_b ÷ k_a), jeder Beitrag des Lichts sein Zuwachs im Licht L = Beitrag ÷ k gegen das mittlere Licht beider
// Zeilen (in EV; ihre Summe ist die Stufe des Lichts, mit der Belichtung die des Bilds). Der Träger ist der größte Beitrag in der
// Richtung der Stufe. Bis licht-stetig nannte die Wand nur Uhr und EV: wer die Stufe trug (die Klippe des Dämmerlichts bei −18°,
// der Einbruch bei −6°), las der Arbeiter aus Rohdaten der Station.
const TAG_BEITRAEGE = { belichtung: "Belichtung", sonne: "Sonne", wurf: "Wurf", himmel: "Himmel", sterne: "Sterne", lampen: "Lampen", rest: "Rest" };
function tagTaeter(a, b) {
    const [A, B] = [a.teile, b.teile];
    const L = (A.an / A.k + B.an / B.k) / 2;
    const ev = { belichtung: Math.log2(B.k / A.k) };
    for (const n of Object.keys(TAG_BEITRAEGE).slice(1)) ev[n] = (B[n] / B.k - A[n] / A.k) / (Math.LN2 * L);
    const stufe = Math.log2(B.an / A.an);
    const [traeger] = Object.keys(ev)
        .filter((n) => Math.sign(ev[n]) === Math.sign(stufe))
        .sort((x, y) => Math.abs(ev[y]) - Math.abs(ev[x]));
    return { stufe, ev, traeger: traeger || "rest" };
}
// die Uhren des Täter-Passes: beide Zeilen jedes Schritts, der nach dem Urteil reißt (unter 0,0105 der Uhr über `sprung` EV)
function tagTaeterUhren(zeilen) {
    const z = [...zeilen].sort((a, b) => a.uhr - b.uhr);
    const u = new Set();
    z.forEach((x, i) => {
        const a = z[i - 1];
        if (a && x.uhr - a.uhr < 0.0105 && Math.abs(Math.log2(Math.max(x.Y, 1e-9) / Math.max(a.Y, 1e-9))) > TAG_SOLL.sprung) u.add(a.uhr).add(x.uhr);
    });
    return [...u].sort((a, b) => a - b);
}
function tagKurveUrteil(welt) {
    const S = TAG_SOLL;
    const R = require("../../spec/farbe/tag-ref.json").zeilen;
    const stufen = (h) => {
        const i = R.findIndex((x) => x[0] <= h);
        return i < 1 ? R[Math.max(i, 0)][2] : R[i][2] + ((R[i - 1][2] - R[i][2]) * (h - R[i][0])) / (R[i - 1][0] - R[i][0]);
    };
    const befunde = [],
        kurven = {},
        zahlen = {};
    const ev = (a, b) => Math.log2(Math.max(a, 1e-9) / Math.max(b, 1e-9));
    const r2 = (v) => v.toFixed(2);
    for (const [ort, m] of Object.entries(welt)) {
        const alle = (m?.zeilen || []).concat(m?.fein || []).sort((a, b) => a.uhr - b.uhr);
        const rot = (name, text) => (m?.bahn || TAG_WAND.test(name + " ")) && befunde.push(`${name} ${ort}: ${text}`);
        const [mittag, nacht] = [0.5, 0].map((u) => alle.find((x) => x.uhr === u));
        if (!mittag || !nacht) {
            rot("BLIND", `ohne Mittag und Mitternacht (${(m?.fehler) || "leer"})`);
            continue;
        }
        const e = (x) => ev(x.Y, mittag.Y);
        const ref = (x) => ev(x.X, mittag.X) - stufen(x.sonne) + stufen(mittag.sonne);
        kurven[ort] = `Karte ${m.karte} · ` + alle.map((x) => `${x.uhr}:${r2(e(x))}/${r2(ref(x))}`).join(" ");
        if (!(m.karte >= S.karte[0] && m.karte <= S.karte[1])) rot("ANKER", `die 18-%-Karte mittags Luma ${m.karte}`);
        // das Photometer liest die Karte, wie der Messer sie beleuchtet (die Kette k · Kurve zurück · EINHEIT_LX)
        const eich = m.eichung ? ev(m.eichung.karteLx, m.eichung.messerLx) : NaN;
        if (!(Math.abs(eich) <= S.eichung))
            rot("EICHUNG", m.eichung ? `das Photometer liest die Karte ${m.eichung.karteLx} lx — der Messer ${m.eichung.messerLx} lx (${r2(eich)} EV${m.eichung.sicht != null ? ` · Sicht ${m.eichung.sicht}` : ""})` : "ohne Messung der Karte");
        // der Himmel im Zenit (himmel#1, die ganze Bahn): die Uhren mit Sonne 10–60° gegen den gemessenen Klarhimmel
        const himmel = tagHimmel(alle);
        const mitHimmel = alle.some((x) => x.sonne >= 10 && x.sonne <= 60);
        if (mitHimmel && !(Math.abs(himmel[0]) <= S.himmel))
            rot("HIMMEL", himmel[1] == null ? "blind: keine Uhr mit Sonne 10–60° trägt den Zenit" : `Uhr ${himmel[1]} der Zenit ${himmel[2]} cd/m² gegen den Klarhimmel ${himmel[3]} cd/m² (${r2(himmel[0])} EV)`);
        // der Schritt zur Zeile davor (0 über eine Lücke) und die Spitze eines Maßes [Wert, Uhr]: der größte Betrag
        const schritt = (x, a) => (a && x.uhr - a.uhr < 0.0105 ? e(x) - e(a) : 0);
        const spitze = (f) => alle.reduce((m, x, i) => (Math.abs(f(x, alle[i - 1])) > Math.abs(m[0]) ? [f(x, alle[i - 1]), x.uhr] : m), [0, 0]);
        // der Täter jeder reißenden Stufe (licht-stetig): ihre Zeilen im Täter-Pass (`m.taeter`), zerlegt in die Beiträge
        const taeter = (a, b) => {
            if (!m.taeter) return "";
            const [ta, tb] = [a, b].map((x) => m.taeter.find((t) => t.uhr === x.uhr && t.teile));
            if (!ta || !tb) return " — ohne Täter-Pass";
            const t = tagTaeter(ta, tb);
            const s = (v) => (v >= 0 ? "+" : "") + r2(v);
            const liste = Object.entries(TAG_BEITRAEGE).map(([n, w]) => `${w} ${s(t.ev[n])}`).join(" · ");
            return ` — trägt ${TAG_BEITRAEGE[t.traeger]} ${s(t.ev[t.traeger])} (Täter-Pass ${s(t.stufe)} EV: ${liste})`;
        };
        alle.forEach((x, i) => {
            const d = schritt(x, alle[i - 1]);
            if (Math.abs(d) > S.sprung) rot("SPRUNG", `Uhr ${alle[i - 1].uhr} → ${x.uhr} ${r2(d)} EV${taeter(alle[i - 1], x)}`);
            if (e(x) > S.buckel) rot("BUCKEL", `Uhr ${x.uhr} (Sonne ${x.sonne}°) ${r2(e(x))} EV über dem Mittag`);
            if (Math.abs(ref(x)) > S.ref) rot("REF", `Uhr ${x.uhr} (Sonne ${x.sonne}°) ${r2(ref(x))} Stufen neben der REF`);
            if (!(x.lesung <= S.lesung)) rot("ASYNC", `Uhr ${x.uhr} die Lesung nach ${x.lesung} Bildern (Schranke ${S.lesung})`);
            if (!(Math.abs(ev(x.nach, x.frisch)) <= S.async)) rot("ASYNC", `Uhr ${x.uhr} ${r2(ev(x.nach, x.frisch))} EV`);
            if (x.sicht != null && !(Math.abs(x.sicht - x.flaeche) <= S.sicht)) rot("SICHT", `Uhr ${x.uhr} der Messer ${r2(x.sicht)} neben dem Bild ${x.flaeche == null ? "ohne Maß" : r2(x.flaeche)}`);
        });
        // der Mutant der Lesung (live): 8 Bilder später reißt die Schranke — sonst zählte die Linse die Bilder nicht
        if (m.mutant && !(m.mutant.lesung > S.lesung)) rot("ASYNC", `blind: die Lesung des Mutanten (+8 Bilder) nach ${m.mutant.lesung} Bildern`);
        // die Geschichte nach dem Wort der Uhr (live): sie beginnt mit dem neuen Licht neu — sonst trägt sie die Nacht in den Tag
        const G = m.geschichte;
        if (G && !(G.vor >= TAG_GESCHICHTE_VOR)) rot("GESCHICHTE", `blind: vor dem Wort der Uhr trug die Geschichte ${G.vor} Bilder (Soll ≥ ${TAG_GESCHICHTE_VOR})`);
        else if (G && G.nach !== 0)
            rot(
                "GESCHICHTE",
                `das erste Bild nach dem Wort Mittag (aus der Nacht) mittelt über ${G.nach} Bilder davor (vor dem Wort ${G.vor}; Soll 0) — ` +
                    "die zeitliche Auflösung trägt das alte Licht in das neue (`_traaReprojektion`: `_lichtSprung`, gesetzt in `_applyDayNightToScene`)"
            );
        // der Mutant (live, das Wort des Lichts taub): seine Geschichte zählt über das Wort weiter — sonst unterscheidet die Probe nicht
        else if (G && G.mutant != null && !(G.mutant >= TAG_GESCHICHTE_VOR)) rot("GESCHICHTE", `blind: der Mutant (das Wort des Lichts taub) mittelt nach dem Wort über ${G.mutant} Bilder`);
        const gold = [];
        for (const s of [alle.filter((x) => x.uhr < 0.5), alle.filter((x) => x.uhr > 0.5)]) {
            const i = s.findIndex((x, j) => j && (s[j - 1].sonne - 10) * (x.sonne - 10) <= 0);
            const t = i > 0 && (10 - s[i - 1].sonne) / (s[i].sonne - s[i - 1].sonne || 1);
            const [g, w] = i > 0 ? [e, (x) => x.warm].map((f) => f(s[i - 1]) + (f(s[i]) - f(s[i - 1])) * t) : [NaN, NaN];
            gold.push(`${r2(g)} EV R/B ×${r2(w / mittag.warm)}`);
            if (!(g >= S.gold[0] && g <= S.gold[1])) rot("GOLD", `Sonne 10° ${r2(g)} EV`);
            if (!(w >= S.warm * mittag.warm)) rot("WARM", `Sonne 10° R/B ${r2(w)} gegen ${mittag.warm} mittags`);
        }
        if (!(e(nacht) >= S.nacht[0] && e(nacht) <= S.nacht[1] && nacht.hell >= S.nachtLuma)) rot("NACHT", `${r2(e(nacht))} EV, Luma ${nacht.hell}`);
        const n = Object.keys(m.schreiber || {});
        if (n.length !== 1) rot("SCHREIBER", n.join(", ") || "keiner");
        // DIE SECHS ZAHLEN DES ORTS (das Soll der Karte licht.K1 in EINER Zeile, wie die Station sie nennt — der Probe-Post trägt sie)
        const mit = ([v, uhr]) => `${r2(v)} (Uhr ${uhr})`;
        // … dazu der Messer (laub-messer): die größte Lücke Sicht des Messers − Bild, ASYNC am neuen Tast-Punkt, die Bilder bis zur
        // Lesung (Spitze, und die des Mutanten), der wörtliche Wert vor jedem Bild (ungeurteilt)
        const mitSicht = alle.some((x) => x.sicht != null);
        // der Messer misst (sein Mutant lief), und keine Zeile trägt seine Sicht neben dem Bild: die Probe wäre blind
        if (m.mutant && !mitSicht) rot("SICHT", "blind: der Messer misst, keine Zeile trägt seine Sicht neben dem Bild");
        const lesung = Math.max(...alle.map((x) => x.lesung));
        zahlen[ort] =
            `Karte ${m.karte} · Eichung ${m.eichung ? `${m.eichung.karteLx}/${m.eichung.messerLx} lx ${r2(eich)} EV` : "ohne Messung"} · ` +
            `Himmel ${himmel[1] == null ? "ohne Zenit" : `${r2(himmel[0])} EV (Uhr ${himmel[1]}, ${himmel[2]} gegen ${himmel[3]} cd/m²)`} · Sprung ${mit(spitze(schritt))} · Buckel ${mit(spitze((x) => Math.max(e(x), 0)))} · Sonne 10° ${gold.join(" | ")} · ` +
            `Nacht ${r2(e(nacht))} EV Luma ${nacht.hell} · REF ${mit(spitze(ref))} · ` +
            `Sicht ${mitSicht ? mit(spitze((x) => (x.sicht != null && x.flaeche != null ? x.sicht - x.flaeche : 0))) : "ohne Messung"} · ` +
            `ASYNC ${mit(spitze((x) => ev(x.nach, x.frisch)))} nach ${lesung} Bildern${m.mutant ? ` (Mutant ${m.mutant.lesung})` : ""} · ` +
            `sofort ${mit(spitze((x) => ev(x.sofort, x.frisch)))} EV · Geschichte ${G ? `${G.vor} → ${G.nach} Bilder (Mutant ${G.mutant})` : "ohne (kein Lauf mit dem Mittag oder ein Holz ohne zeitliche Auflösung)"}` +
            `${m.bahn ? "" : " · nur die Wand (--kurz)"}`;
    }
    return { urteil: befunde.length ? "ROT" : "GRUEN", befunde, kurven, zahlen };
}

// DER SELBSTTEST DES TAG-URTEILS an GEMESSENEN Kurven (spec/farbe/tag-kurve.json): am Kopf (Mess-Wiese, main ab2f2eed) steht die
// Wand und die Staffel nennt genau ihre offenen Posten (GOLD beider Seiten, WARM abends), jeder der sechs Soll-Punkte, in den
// Kopf gespielt, fällt beim Namen (der Buckel des Vorhers: S7, Radeon, Uhr 0,33 +0,94 EV über dem Mittag; WARM morgens; die
// Nacht nach Luma und nach EV — der Spawn von main: 1,66 EV unter dem Mittag). DIE KURVE AUS DEM GESETZ (headless): die Stufen der Welt-Kamera (`_belichtungStufen`
// aus dem Stamm, `ladeKlasse`) unter dem gemessenen Licht der REF gegen ihre Stufen je Knoten — die volle Adaption (Steigung 1,
// Stufen 0) ist ROT beim Namen.
function tagKurveSelbsttest() {
    const T = require("../../spec/farbe/tag-kurve.json");
    const kurve = (q, fall) => {
        // die Kurve des Kopfs trägt `sofort` und `frisch` (11.11.); der Tast-Punkt nach der Lesung steht dort wie der stehende
        // Himmel, die Lesung nach 2 Bildern — jeder Mutant unten spielt seinen Fall hinein
        const alle = q.zeilen.map((r) => Object.fromEntries(T.spalten.map((s, i) => [s, r[i]]))).map((x) => Object.assign(x, { nach: x.frisch, lesung: 2 }));
        const z = (u) => alle.find((x) => x.uhr === u);
        // DER FEINSCHRITT (laub-messer): ein Schritt 0,01 am Vormittag (Sonne 29°, außerhalb des Fensters um den Horizont) reißt mit
        // 0,3 EV — die Nachtastung nennt seine vier Uhren; als Rampe (je 0,06 EV) fällt er GRÜN, als Sprung im letzten Feinschritt
        // bleibt er ROT beim Namen
        if (/^FEIN/.test(fall)) {
            const [a, b] = [0.4, 0.41].map((uhr, i) => Object.assign({}, z(0.33), { uhr, Y: z(0.33).Y * 2 ** (0.3 * i) }));
            alle.push(a, b);
            alle.sort((x, y) => x.uhr - y.uhr);
            const uhren = tagFeinUhren(alle).filter((u) => u > 0.4 && u < 0.41);
            if (fall === "FEIN-UHREN") return uhren.join();
            for (const [i, uhr] of uhren.entries())
                if (fall !== "FEIN-OHNE") alle.push(Object.assign({}, a, { uhr, Y: fall === "FEIN-RAMPE" ? a.Y * 2 ** (0.06 * (i + 1)) : a.Y }));
        }
        if (fall === "BUCKEL") z(0.33).Y = z(0.5).Y * 1.2;
        if (fall === "SPRUNG") z(0.276).Y *= 1.2;
        if (fall === "GOLD") z(0.276).Y = z(0.278).Y = z(0.5).Y;
        if (fall === "WARM") z(0.276).warm = z(0.278).warm = z(0.5).warm;
        if (fall === "REF") z(0.33).X *= 1.5;
        if (fall === "NACHT") z(0).hell = 10;
        if (fall === "HELL") z(0).Y *= 4;
        // ASYNC am neuen Tast-Punkt: das erste Bild nach der Lesung neben dem stehenden Himmel · LESUNG: die Lesung 8 Bilder später
        // (2 + 8) reißt die Schranke · HIMMEL: der Himmel des Messers eine Uhr hinterher — das Bild nach der Lesung trägt die
        // Belichtung der Uhr davor (0,72 unter 0,722: −0,12 EV) · SOFORT: der wörtliche Wert vor jedem Bild urteilt nicht mehr
        if (fall === "ASYNC") z(0.722).nach *= 2;
        if (fall === "LESUNG") z(0.722).lesung += 8;
        if (fall === "HIMMEL") z(0.722).nach = z(0.72).frisch;
        if (fall === "SOFORT") z(0.722).sofort *= 2;
        // SICHT (laub-messer, gemessen am Kopf 6113b27e, Radeon, Mess-Wiese Ego 1920 × 1080, Uhr 0,27): der Messer des Kopfs
        // (Ellipsen der Karten, Ebene unter dem Auge, 32-m-Gitter) neben dem Flächen-Mittel des Bild-Schattens — „Ellipse zurück“
        // ist ROT beim Namen; der Messer, der die Sicht des Bildes liest, steht daneben GRÜN (gemessen am Schnitt, dieselbe Pose
        // in der Welt des Tors: 0,303 gegen 0,346)
        if (fall === "SICHT") Object.assign(z(0.27), TAG_SICHT_KOPF);
        if (fall === "SICHT-BILD") Object.assign(z(0.27), { sicht: 0.303, flaeche: 0.346 });
        const m = { zeilen: alle, schreiber: { _dayNightApplyBelichtung: 1 }, karte: fall === "ANKER" ? 170 : q.karte, bahn: fall !== "WAND" };
        // DAS PHOTOMETER (leser-rest-1): die Kurve des Kopfs trägt die Karte im Maß des Messers und den Zenit jeder Uhr mit Sonne
        // 10–60° auf dem gemessenen Klarhimmel (T = 3). Der Leser ohne ÷ k (die Karte × 1 ÷ k mittags) ist EICHUNG beim Namen, auch
        // an der Wand; der Vorher-Stand c14ec95b (kein Leser trägt den Zenit) ist HIMMEL blind; der Himmel 1 EV zu hell ROT,
        // 0,2 EV daneben GRÜN
        m.eichung = fall === "EICHUNG-OHNE" ? undefined : { karteLx: 98000, messerLx: 98000 };
        if (/^EICHUNG-OHNE-K/.test(fall)) m.eichung.karteLx = Math.round(98000 / z(0.5).frisch);
        if (fall === "EICHUNG-OHNE-K-WAND") m.bahn = false;
        const himmelMal = { "HIMMEL-HELL": 2, "HIMMEL-NAH": 2 ** 0.2 }[fall] || 1;
        if (fall !== "HIMMEL-OHNE") for (const x of alle) if (x.sonne >= 10 && x.sonne <= 60) x.himmel = { cd: klarZenitCd(3, x.sonne) * himmelMal, trueb: 3 };
        // der Mutant der Lesung (live): gesehen (10 Bilder) ist kein Befund, übersehen (2 Bilder) ist ASYNC blind
        if (fall === "MUTANT") m.mutant = { lesung: 10 };
        if (fall === "MUTANT-BLIND") m.mutant = { lesung: 2 };
        if (fall === "SCHREIBER") m.schreiber._tickPortalMembranes = 1;
        // GESCHICHTE (belichtung-daemmerung): der Täter a7b7a4b1 (der Anlauf zählt über das Wort der Uhr weiter: 8 → 9) ROT beim
        // Namen, auch an der Wand; der Neubeginn (8 → 0) grün; ohne Anlauf vor dem Wort (2 → 0) blind
        if (fall === "GESCHICHTE" || fall === "GESCHICHTE-WAND") Object.assign(m, { geschichte: { vor: 8, nach: 9 }, bahn: fall === "GESCHICHTE" });
        if (fall === "GESCHICHTE-NEU") m.geschichte = { vor: 8, nach: 0, mutant: 13 };
        if (fall === "GESCHICHTE-MUTANT-BLIND") m.geschichte = { vor: 8, nach: 0, mutant: 0 };
        if (fall === "GESCHICHTE-BLIND") m.geschichte = { vor: 2, nach: 0 };
        if (fall === "BLIND") m.zeilen = [];
        // DER TÄTER (licht-stetig): der Sprung Uhr 0,276 (+0,26 EV) im Täter-Pass — ein Beitrag mit Schalter trägt ihn (die
        // Belichtung ×1,2 über allem Licht, jeder andere +0,2 des Lichts); die Wand nennt ihn beim Namen. Ohne Zeilen des Passes:
        // „ohne Täter-Pass“
        if (/^TAETER/.test(fall)) {
            const n = fall.split("-")[1];
            z(0.276).Y *= 1.2;
            const teile = { k: 1, an: 1, sonne: 0.4, wurf: -0.1, himmel: 0.5, sterne: 0.05, lampen: 0.1, rest: 0.05 };
            const schalter = (t) => {
                if (n === "belichtung") return Object.fromEntries(Object.entries(t).map(([s, v]) => [s, v * 1.2]));
                return { ...t, [n]: t[n] + 0.2, an: t.an + 0.2 };
            };
            m.taeter = n ? [0.274, 0.276, 0.278].map((uhr) => ({ uhr, teile: uhr === 0.276 ? schalter(teile) : teile })) : [];
        }
        return tagKurveUrteil({ wiese: m }).befunde.join();
    };
    const gesetz = (mutante) => {
        const A = require("./stamm.cjs").ladeKlasse(__dirname + "/../..").AnazhRealm;
        const R = require("../../spec/farbe/tag-ref.json").zeilen;
        A.BELICHTUNG = Object.assign({}, A.BELICHTUNG, mutante);
        return R.filter((x) => !(Math.abs(A._belichtungStufen(x[0], x[1] / R[0][1]) - x[2]) <= 0.005)).map((x) => `GESETZ Sonne ${x[0]}°`).join();
    };
    // nur die Befunde eines Namens (die Kurve des Kopfs trägt daneben ihre offenen Posten der Staffel)
    const nur = (text, re) => text.split(",").filter((b) => re.test(b)).join();
    return [
        [kurve(T.kopf, "WAND"), ""],
        [kurve(T.kopf).replace(/ wiese:[^,]*/g, ""), "GOLD,GOLD,WARM"],
        [kurve(T.kopf, "REF"), /REF wiese: Uhr 0\.33 /],
        [kurve(T.kopf, "GOLD"), /GOLD wiese: Sonne 10° -?0\.00 EV/],
        [kurve(T.kopf, "WARM"), /WARM wiese: Sonne 10° R\/B 7\.55 gegen 7\.55 mittags/],
        [kurve(T.kopf, "HELL"), /NACHT wiese: -1\.36 EV/],
        ...["ANKER", "SPRUNG", "BUCKEL", "NACHT", "ASYNC", "SCHREIBER", "BLIND"].map((f) => [kurve(T.kopf, f), new RegExp(`(^|,)${f} wiese`)]),
        // ASYNC seit laub-messer: die Schranke der Lesung, der Himmel eine Uhr hinterher, der übersehene Mutant — ROT beim Namen;
        // der wörtliche Wert vor jedem Bild und der gesehene Mutant sind kein Befund
        [kurve(T.kopf, "LESUNG"), /(^|,)ASYNC wiese: Uhr 0\.722 die Lesung nach 10 Bildern/],
        [kurve(T.kopf, "HIMMEL"), /(^|,)ASYNC wiese: Uhr 0\.722 -0\.12 EV/],
        [kurve(T.kopf, "MUTANT-BLIND"), /(^|,)ASYNC wiese: blind: die Lesung des Mutanten \(\+8 Bilder\) nach 2 Bildern/],
        [nur(kurve(T.kopf, "SOFORT"), /ASYNC/), ""],
        [nur(kurve(T.kopf, "MUTANT"), /ASYNC/), ""],
        // GESCHICHTE: der Anlauf über das Wort der Uhr hinweg ROT beim Namen (Bahn und Wand), der Neubeginn GRÜN, ohne Anlauf blind
        [nur(kurve(T.kopf, "GESCHICHTE"), /GESCHICHTE/), /^GESCHICHTE wiese: das erste Bild nach dem Wort Mittag \(aus der Nacht\) mittelt über 9 Bilder davor .*`_lichtSprung`/],
        [kurve(T.kopf, "GESCHICHTE-WAND"), /^GESCHICHTE wiese: das erste Bild nach dem Wort Mittag/],
        [nur(kurve(T.kopf, "GESCHICHTE-NEU"), /GESCHICHTE/), ""],
        [nur(kurve(T.kopf, "GESCHICHTE-MUTANT-BLIND"), /GESCHICHTE/), /^GESCHICHTE wiese: blind: der Mutant \(das Wort des Lichts taub\) mittelt nach dem Wort über 0 Bilder/],
        [nur(kurve(T.kopf, "GESCHICHTE-BLIND"), /GESCHICHTE/), /^GESCHICHTE wiese: blind: vor dem Wort der Uhr trug die Geschichte 2 Bilder/],
        // SICHT: der Messer des Kopfs 6113b27e neben dem Bild-Schatten ROT, der Messer der Sicht des Bildes GRÜN
        [kurve(T.kopf, "SICHT"), /(^|,)SICHT wiese: Uhr 0\.27 der Messer /],
        [nur(kurve(T.kopf, "SICHT-BILD"), /SICHT/), ""],
        [nur(kurve(T.kopf, "MUTANT"), /SICHT/), /^SICHT wiese: blind: der Messer misst/],
        // DER FEINSCHRITT: die Nachtastung nennt die vier Uhren des reißenden Schritts; ohne sie und als Sprung im Feinschritt ROT
        // beim Namen, als Rampe GRÜN
        [kurve(T.kopf, "FEIN-UHREN"), "0.402,0.404,0.406,0.408"],
        [nur(kurve(T.kopf, "FEIN-OHNE"), /SPRUNG/), "SPRUNG wiese: Uhr 0.4 → 0.41 0.30 EV"],
        [nur(kurve(T.kopf, "FEIN-SPRUNG"), /SPRUNG/), "SPRUNG wiese: Uhr 0.408 → 0.41 0.30 EV"],
        [nur(kurve(T.kopf, "FEIN-RAMPE"), /SPRUNG/), ""],
        // DER TÄTER (licht-stetig): jeder Beitrag mit Schalter trägt die Stufe beim Namen, die Wand ohne Täter-Pass sagt es
        ...Object.entries(TAG_BEITRAEGE).map(([n, w]) => [nur(kurve(T.kopf, `TAETER-${n}`), /SPRUNG/), new RegExp(`^SPRUNG wiese: Uhr 0\\.274 → 0\\.276 0\\.\\d\\d EV — trägt ${w} \\+0\\.\\d\\d \\(Täter-Pass \\+0\\.26 EV: `)]),
        [nur(kurve(T.kopf, "TAETER"), /SPRUNG/), /^SPRUNG wiese: Uhr 0\.274 → 0\.276 0\.\d\d EV — ohne Täter-Pass,/],
        // DAS PHOTOMETER: die Kette k · Kurve zurück · EINHEIT_LX an der Karte (EICHUNG, Wand und Bahn), der Zenit (HIMMEL, Bahn)
        [nur(kurve(T.kopf, "EICHUNG-OHNE-K"), /EICHUNG/), /^EICHUNG wiese: das Photometer liest die Karte 190810 lx — der Messer 98000 lx \(0\.96 EV\)$/],
        [kurve(T.kopf, "EICHUNG-OHNE-K-WAND"), /^EICHUNG wiese: das Photometer liest die Karte 190810 lx/],
        [kurve(T.kopf, "EICHUNG-OHNE"), /(^|,)EICHUNG wiese: ohne Messung der Karte/],
        [nur(kurve(T.kopf, "HIMMEL-OHNE"), /HIMMEL/), /^HIMMEL wiese: blind: keine Uhr mit Sonne 10–60° trägt den Zenit$/],
        [nur(kurve(T.kopf, "HIMMEL-HELL"), /HIMMEL/), /^HIMMEL wiese: Uhr [\d.]+ der Zenit \d+ cd\/m² gegen den Klarhimmel \d+ cd\/m² \(1\.00 EV\)$/],
        [nur(kurve(T.kopf, "HIMMEL-NAH"), /HIMMEL/), ""],
        [nur(kurve(T.kopf, "WAND"), /HIMMEL/), ""],
        ...photometerSelbsttest(),
        ...klarHimmelSelbsttest(),
        [gesetz(), ""],
        [gesetz({ steigung: 1, stufen: [[10, 0], [-20, 0]] }), /GESETZ Sonne 10°/],
        ...raumBlendeSelbsttest(),
    ];
}

// DIE BELICHTUNG IM RAUM (w28-haus-innen-lesbar, headless, EIN Lader; Familie der Tag-Kurve: `licht --laub --selbsttest`).
// (1) DAS GESETZ (welt-licht `belichtungRaum`) am Band seiner Quelle: die Karte im Raum gegen die Karte im Schatten vor der Tür
// (Himmel 21 400 lx) steht bei 300 lx −0,61, bei 100 lx −0,98, bei 10 lx −2,41 Stufen (Krawczyk, Myszkowski, Seidel 2005: der
// Schlüssel α(L) = 1,03 − 2 ÷ (2 + log10(L + 1))); an der Schwelle stetig, ohne Licht am Boden des Messers, nachts keine Öffnung,
// das Feld der Öffnungen schließt unter einer halben Stufe. (2) DER LESER im Stamm an einem Wirt ohne Bild, über den EINEN
// Schreiber (`_dayNightApplyBelichtung` → `_belichtungAusLicht`, `_raumBlendeTakt`): draußen bitgleich das Gesetz des Orts, im
// Raum die Karte im Band — mit und ohne Sonne im Bild dieselbe —, über die Schwelle mit τ `RAUM.blendeS` hinein und
// `RAUM.blendeHellS` hinaus, danach wieder bitgleich. DIE TÄTER BEIM NAMEN, in den Leser gespielt: ALT (w28-innenlicht, main
// b1f0de0e: die Steigung des Tags über die fehlenden Stufen — 300 lx standen −1,54 Stufen), VOLL (die volle Adaption: jeder Raum
// liest wie draußen), BODENLOS (kein Boden des Messers), NACHT (der Boden schließt die Nacht).
const RAUM_BAND = [[300, -0.61, 0.3], [100, -0.98, 0.35], [10, -2.41, 0.5]];
let raumWirt = null;
function raumBlendeUrteil(fall, root = __dirname + "/../..") {
    const vm = require("vm");
    const K = raumWirt && raumWirt.root === root ? raumWirt : (raumWirt = Object.assign(require("./stamm.cjs").ladeKlasse(root), { root }));
    const { AnazhRealm: A, ctx } = K;
    const WL0 = K.WL || (K.WL = vm.runInContext("__weltLicht", ctx));
    const B = WL0.BELICHTUNG, LX = WL0.EINHEIT_LX, KN = B.nachtKnotenE;
    const E = 21400 / LX;
    const key = (x) => 1.03 - 2 / (2 + Math.log10((0.18 / Math.PI) * x * LX + 1));
    const taeter = {
        ALT: (k, e, er, f = 0) => (er < e ? k * Math.max(2 ** (B.stufen[B.stufen.length - 1][1] / (1 - B.steigung)), er / e + f) ** -B.steigung : k),
        VOLL: (k, e, er) => (er < e ? (k * e) / Math.max(er, 1e-12) : k),
        BODENLOS: (k, e, er, f = 0, b = B) => WL0.belichtungRaum(k, e, er, f, Object.assign({}, b, { nachtKnotenE: 0 })),
        NACHT: (k, e, er, f = 0) => {
            if (!(er < e)) return k;
            const r = Math.max(e ** f * Math.max(er, 1e-12) ** (1 - f), KN);
            return (k * (e / r) * key(r)) / key(e);
        },
    };
    const WL = fall ? Object.assign({}, WL0, { belichtungRaum: taeter[fall] }) : WL0;
    const bef = [];
    const band = (wer, s) => RAUM_BAND.filter(([lx]) => s(lx) != null).forEach(([lx, soll, tol]) => Math.abs(s(lx) - soll) <= tol || bef.push(`${wer} ${lx} lx: die Karte ${s(lx).toFixed(2)} Stufen gegen die Karte davor (Band ${soll} ± ${tol})`));
    if (typeof WL.belichtungRaum !== "function") bef.push("RAUM GESETZ: welt-licht trägt kein belichtungRaum");
    else {
        const mal = (er, f, e = E) => WL.belichtungRaum(1, e, er, f || 0, B);
        band("RAUM", (lx) => Math.log2((lx / LX / E) * mal(lx / LX)));
        if (!(Math.abs(Math.log2(mal(E * 0.999))) < 0.01) || mal(E) !== 1) bef.push(`RAUM SCHWELLE: an der Schwelle öffnet die Kamera ${Math.log2(mal(E * 0.999)).toFixed(2)} Stufen`);
        const [b0, b1] = [mal(0), mal(KN)];
        if (!Number.isFinite(b0) || b0 !== b1) bef.push(`RAUM BODEN: ohne Licht öffnet die Kamera ${b0.toExponential(2)}-fach, am Boden des Messers ${b1.toExponential(2)}-fach`);
        const n = mal(KN * 0.01, 0, KN * 0.5);
        if (n !== 1) bef.push(`RAUM NACHT: unter dem Boden des Messers stellt der Raum die Blende ${Math.log2(n).toFixed(2)} Stufen`);
        const f = Math.log2(mal(300 / LX, 0.05) / mal(300 / LX));
        if (!(f < 0 && f > -0.5)) bef.push(`RAUM FELD: 5 % Öffnungen im Feld stellen die Blende ${f.toFixed(2)} Stufen (Band −0,5 … 0)`);
    }
    // DER LESER: ein Wirt mit dem Messer des Mittags (Himmel 21 400 lx, die Sonne 6 Einheiten im Bild), der Raum mit `lx` am Auge
    const r = Object.create(A.prototype);
    const lage = { D: null, feld: 0, sicht: 1 };
    const [SONNE, EA, e] = [6, 7.75, Math.sin((74 * Math.PI) / 180)];
    let uhr = 0;
    const [uhrVor, wlVor] = [ctx.performance, ctx.__weltLicht];
    Object.assign(ctx, { performance: { now: () => uhr }, __weltLicht: WL });
    try {
        Object.assign(r, {
            state: { renderer: {}, directionalLight: { color: { r: 1, g: 1, b: 1 }, intensity: SONNE }, camera: { position: vm.runInContext("new THREE.Vector3()", ctx) } },
            _waagrechtIrradianz(out) {
                const so = this._belichtungSonne || (this._belichtungSonne = [0, 0, 0]);
                for (let i = 0; i < 3; i++) out[i] = E + (so[i] = SONNE * lage.sicht);
                return out;
            },
            _belichtungAnker: () => EA,
            _poolAmBild: (w, aus) => Object.assign(aus, w),
            _sonnenAnkerFragen() {},
            _mondDurchlass: () => 1,
            _bildSichtSteht: () => true,
            _dachTakt() {},
            _raumSonneTakt() {},
            _raumAmAuge() {
                this._raumFeldAmAuge = lage.feld;
                return lage.D;
            },
        });
        // `takte` Takte des EINEN Schreibers, je `dt` s, das Auge je Takt `gang` m weiter → die Belichtung am Renderer
        const takt = (takte, dt, gang) => {
            for (let i = 0; i < takte; i++) {
                uhr += dt * 1000;
                r.state.camera.position.x += gang;
                r._dayNightApplyBelichtung({ e });
            }
            return r.state.renderer.toneMappingExposure;
        };
        const ort = (x) => WL0.belichtung([x, x, x], EA, e, (h, q) => A._belichtungStufen(h, q), A.BELICHTUNG, 0);
        const [kOrt, kSchatten] = [ort(E + SONNE), ort(E)];
        const draussen = takt(2, 0.1, 0);
        if (draussen !== kOrt) bef.push(`RAUM LESER: draußen ${draussen} statt des Gesetzes des Orts ${kOrt}`);
        const raum = {};
        for (const [lx] of RAUM_BAND) {
            Object.assign(lage, { D: lx / 21400, sicht: 1 });
            raum[lx] = takt(2, 0.1, 10);
            lage.sicht = 0;
            const ohne = takt(2, 0.1, 0);
            if (!(Math.abs(ohne / raum[lx] - 1) < 1e-9)) bef.push(`RAUM LESER ${lx} lx: die Sonne im Bild stellt die Blende im Raum (${raum[lx].toFixed(3)} gegen ${ohne.toFixed(3)})`);
        }
        band("RAUM LESER", (lx) => Math.log2((lx / 21400) * (raum[lx] / kSchatten)));
        // die Schwelle: aus dem Raum (10 lx) ins Freie nach `blendeHellS`, aus dem Freien in den Raum nach `blendeS` je 1 − 1/e des Wegs
        const weg = (k, von, nach) => Math.log2(k / von) / Math.log2(nach / von);
        const R = A.RAUM;
        Object.assign(lage, { D: null, sicht: 1 });
        const hinaus = weg(takt(Math.round(R.blendeHellS / 0.05) + 1, 0.05, 0.1), raum[10], kOrt);
        const frei = takt(80, 0.1, 0.1);
        if (frei !== kOrt) bef.push(`RAUM LESER: nach dem Raum ${frei} statt des Gesetzes des Orts ${kOrt}`);
        lage.D = 10 / 21400;
        const hinein = weg(takt(Math.round(R.blendeS / 0.05) + 1, 0.05, 0.1), kOrt, raum[10]);
        for (const [wer, w, tau] of [["hinaus", hinaus, R.blendeHellS], ["hinein", hinein, R.blendeS]])
            if (!(Math.abs(w - (1 - 1 / Math.E)) <= 0.03)) bef.push(`RAUM LESER SCHWELLE ${wer}: nach ${tau} s ${(w * 100).toFixed(0)} % des Wegs in Stufen (Soll 63 ± 3)`);
        // die offene Halle (Raum-Licht 1: der Kasten ohne Haus-Hülle — Marktstand, Brunnen, Tor; `_dachTakt`): der Messer liest
        // ohne Richtlicht, die Blende öffnet nicht
        Object.assign(lage, { D: 1, sicht: 1 });
        const halle = takt(2, 0.1, 10);
        if (!(Math.abs(halle / kSchatten - 1) < 1e-9)) bef.push(`RAUM LESER HALLE: unter der offenen Halle ${halle.toFixed(3)} statt des Gesetzes ohne Richtlicht ${kSchatten.toFixed(3)}`);
    } catch (x) {
        bef.push(`RAUM LESER: ${String(x && x.message).slice(0, 160)}`);
    } finally {
        Object.assign(ctx, { performance: uhrVor, __weltLicht: wlVor });
    }
    return bef.join();
}
function raumBlendeSelbsttest(root) {
    const u = (f) => raumBlendeUrteil(f, root);
    return [
        [u(), ""],
        [u("ALT"), /(^|,)RAUM 300 lx: die Karte -1\.54 Stufen.*,RAUM LESER 300 lx: die Karte -1\.54 Stufen/],
        [u("VOLL"), /(^|,)RAUM 300 lx: die Karte -?0\.00 Stufen.*,RAUM BODEN: .*,RAUM LESER 10 lx: die Karte -?0\.00 Stufen/],
        [u("BODENLOS"), /(^|,)RAUM BODEN: ohne Licht öffnet die Kamera /],
        [u("NACHT"), /(^|,)RAUM NACHT: unter dem Boden des Messers stellt der Raum die Blende -/],
    ];
}

// DIE ALBEDO NAH GEGEN FERN AN DERSELBEN STELLE („die weiße Masse“): Boden-Satz (nah) und Fern-Ring (fern, er liegt
// darunter) zeichnen dieselbe Stelle. Aus 420 m Höhe (über der Karten-Sicht des Baums, 384 m) orthogonal über 2 × `halb` (132 m) je
// Ort zwei Schüsse unter weißem Umgebungslicht π (hell − dunkel = die Albedo, wie `__albedoSicht`): nur der Satz, nur der Ring. Das
// Quadrat trägt mehrere Zellen des Rings (Schale 0 schnappt auf 24 m: auf 132 m −12 … +7 % neben dem Gesetz, auf 44 m −22 … +20 %).
// Die Orte: Blöcke des Boden-Satzes (der Fußabdruck ganz gedeckt) nach der Deckung des Rings in der Mitte (`_fernFarbeTeile`),
// je Klasse bis zu vier, 30 m auseinander, auf Land.
function nahFernSicht(opts) {
    return (async () => {
        opts = opts || {};
        const T = window.THREE;
        const sc = st.scene,
            rend = st.renderer;
        rend.setAnimationLoop(null);
        const H = opts.hoehe || 420,
            halb = opts.halb || 66,
            W = 64,
            HH = 64;
        const pp = st.playerMesh.position;
        const wl = Number.isFinite(st.waterLevel) ? st.waterLevel : 0;
        const satz = st.chunkSaetze && st.chunkSaetze.get("boden");
        if (!satz || !satz.bloecke || satz.bloecke.size === 0)
            throw new Error("__nahFernSicht: kein Boden-Satz (chunkSaetze.boden) — nichts Nahes zu messen");
        // Ein Ort zählt nur, wo der Boden-Satz den GANZEN Fußabdruck des Schusses trägt (der Ring der Chunks endet nach
        // `_builtRingRadius`, der Fern-Ring nie): Mitte und vier Ecken liegen in der Box eines Blocks.
        const boxen = [...satz.bloecke.values()].map((b) => b.geom.boundingBox || (b.geom.computeBoundingBox(), b.geom.boundingBox));
        const drin = (x, z) => boxen.some((bb) => x >= bb.min.x && x <= bb.max.x && z >= bb.min.z && z <= bb.max.z);
        const fuss = halb + 1;
        const gedeckt = (x, z) => drin(x, z) && [fuss, -fuss].every((a) => drin(x + a, z + fuss) && drin(x + a, z - fuss));
        // die Deckung an der Stelle aus dem Fern-Faden (B2: die Fern-Farbe rechnet nur er) — EIN Auftrag für alle Kandidaten
        const kand = [];
        for (let dx = -220; dx <= 220; dx += 11)
            for (let dz = -220; dz <= 220; dz += 11) {
                const x = Math.round(pp.x + dx),
                    z = Math.round(pp.z + dz);
                if (!gedeckt(x, z)) continue;
                const y = r._voxelSurfaceY(x, z);
                if (!(y > wl + 1)) continue;
                kand.push({ x, z, y, deckung: NaN });
            }
        if (kand.length) {
            const a = await r._fernAuftrag("teile", {
                punkte: new Float64Array(kand.flatMap((k) => [k.x, k.z])),
                y: new Float64Array(kand.map((k) => k.y)),
            });
            kand.forEach((k, i) => (k.deckung = a.teile[i * 8 + 6]));
        }
        const waehle = (liste) => {
            const aus = [];
            for (const k of liste) if (aus.every((a) => Math.hypot(a.x - k.x, a.z - k.z) >= 30)) aus.push(k);
            return aus.slice(0, opts.jeKlasse || 4);
        };
        // DIE KLASSEN AUS DER WELT (kein Orts-Literal): Wald sind die Orte der dichtesten Krone im Quadrat, Wiese die der
        // offensten — je Klasse 30 m auseinander, keine Stelle in beiden; die Deckung ist der gepflanzte Bestand (phyto-core
        // `forestKronenDeckung`).
        const dichte = kand.slice().sort((a, b) => b.deckung - a.deckung || a.x - b.x || a.z - b.z);
        const wald = waehle(dichte);
        const orte = wald.concat(waehle(dichte.filter((k) => !wald.includes(k)).reverse()));
        orte.forEach((k) => (k.klasse = wald.includes(k) ? "wald" : "wiese"));
        const { rt, lies, bundles, zeichne, ruhe, ohneLuft } = window.__linsenZiel(W, HH);
        const meshes = [],
            lichter = [];
        sc.traverse((o) => (o.isLight ? lichter.push([o, o.intensity]) : (o.isMesh || o.isSprite || o.isPoints || o.isLine) && meshes.push(o)));
        const visAlt = new Map(meshes.map((m) => [m, m.visible]));
        const A = new T.AmbientLight(0xffffff, Math.PI);
        sc.add(A);
        const envAlt = sc.environment,
            fogAlt = sc.fog;
        sc.environment = null;
        sc.fog = null;
        // DIE LUFT AUS: die EINE Luft lebt im `scene.fogNode` (`_luftEnsure`), nie in `scene.fog` — über 420 m Weg ließ
        // sie beiden Schüssen nur 0,94 ihrer Albedo (eine 18-%-Karte im Boden-Stoff las 0,167, ohne Luft 0,180) und hielt so
        // ein Fünftel des Wiesen-Grunds unter dem Band. Ihre Dichte (`beta`) ruht für die Schüsse; kein Programm wechselt.
        if (sc.fogNode && !(st.luft?.U?.beta)) throw new Error("__nahFernSicht: die Luft (fogNode) ohne ihre Dichte (luft.U.beta)");
        const luftZurueck = ohneLuft();
        // Die Kamera blickt ORTHOGONAL hinab: beide Schüsse sehen denselben Fußabdruck (2 × `fuss`), auch wo der Fern-Ring
        // unter dem Quadrat tiefer liegt — perspektivisch sah er dort einen größeren (60 m tiefer: ein Drittel mehr Fläche).
        const cam = new T.OrthographicCamera(-halb, halb, halb, -halb, 1, H + 1000);
        // DAS GESETZ AN DER STELLE (die dritte Zahl, der Richter des Täters): beide Leser lesen `_fernRingTeile` — der
        // Fern-Ring an seinen Schnapp-Punkten (Schale 0: 24 m), die Karte des Boden-Stoffs im Raster N — hier das Mittel
        // derselben Formel (Boden unter dem Kronendach × Saison zur Deckung) fein über den Fußabdruck (32 × 32 Punkte).
        const saison = r._fernSaison(),
            sm = [saison.r, saison.g, saison.b];
        const gesetz = async (x0, z0) => {
            const c = [0, 0, 0];
            let d = 0;
            // die Teile am Gesetz aus dem Fern-Faden (B2), unter dem Meeresspiegel das Wasser des Rings — der Punkt k = 32 i + j
            // (x aus i, z aus j) liegt bei 2 k und 2 k + 1
            const punkte = Float64Array.from({ length: 2048 }, (_, q) => Math.round((q & 1 ? z0 : x0) - halb + ((((q & 1 ? q >> 1 : q >> 6) & 31) + 0.5) * 2 * halb) / 32));
            const a = await r._fernAuftrag("teile", { punkte });
            for (let k = 0; k < 1024; k++) {
                const nass = a.law[k] < wl;
                const t = nass ? r._fernRingWasserTeile() : a.teile.subarray(k * 8, k * 8 + 8);
                const j = nass ? AnazhRealm.FERN_JAHR_LEER : a.jahr.subarray(k * 8, k * 8 + 8);
                // die Krone im Jahr (w21-laub-jahr-fern): dieselbe Formel wie der Ring-Stoff (phyto-core `kroneImJahr`)
                for (let q = 0; q < 3; q++) {
                    const J = __phytoCore.kroneImJahr(__phytoCore.WIND_ZAHLEN, r._fernPraesenz(), sm[q], t[3 + q], j[q], j[3], j[4 + q]);
                    c[q] += t[q] + (J.farbe - t[q] * J.deckung) * t[6];
                }
                d += t[6];
            }
            const rgb = c.map((v) => v / 1024);
            return { rgb: rgb.map((v) => +v.toFixed(4)), Y: +luma709(rgb).toFixed(4), deckung: +(d / 1024).toFixed(2) };
        };
        const lu = st.lodUniforms;
        const maskeAlt = lu?.uLodMaskOn ? lu.uLodMaskOn.value : null;
        const istNah = (m) => m.name === "bodenSatz";
        const istFern = (m) => m.userData && m.userData.inventar === "fern-ring";
        // DER RING WEICHT DEM GEBAUTEN: unter einem gezeichneten Chunk trägt die Schale 0 kein Dreieck (`_fernRingTeilung`
        // Klasse 2). Für die Schüsse der Linse zeichnet der
        // freie Teil der Schale 0 ihr volles Index-Muster (der Träger `geos[0]`, dieselbe Länge, der Zeichen-Bereich ganz), der
        // Naht-Teil ruht; danach steht die Teilung wieder, wie sie war.
        const fr = st.fernRing;
        const freiIx = fr?.teilung?.frei?.index;
        const freiAlt = freiIx ? freiIx.array.slice() : null;
        const nahtMesh = fr?.meshes ? fr.meshes.find((m) => fr.teilung && m.geometry === fr.teilung.naht) : null;
        const nahtSicht = nahtMesh ? visAlt.get(nahtMesh) : null;
        if (freiIx && fr.geos[0].index.array.length === freiIx.array.length) {
            freiIx.array.set(fr.geos[0].index.array);
            freiIx.needsUpdate = true;
            fr.teilung.frei.drawRange.count = Infinity;
            if (nahtMesh) visAlt.set(nahtMesh, false);
        }
        const schuss = async (sicht, e) => {
            for (const m of meshes) m.visible = visAlt.get(m) && sicht(m);
            bundles();
            for (const [l] of lichter) l.intensity = 0;
            A.intensity = e;
            if (maskeAlt != null) lu.uLodMaskOn.value = 0;
            // Das Licht der Linse ist ein neuer Lichter-Satz, ihr Ziel ein neuer Pass: jeder Stoff wartet auf seine Pipeline
            // (`_erstWartet`, asynchron; ein erster Schuss zeigte den Boden-Satz bei voller Deckung mit Y 0,694 statt 0,053). Der Schuss
            // steht erst, wenn zwei Läufe dieselben Bildpunkte UND dieselbe Helligkeit zeigen (höchstens 20 s); die Spur reist mit,
            // steht er nach der Frist nicht still, urteilt die Linse laut (`still`).
            let px = null,
                n = -1,
                yAlt = NaN,
                still = false,
                laeufe = 0;
            const spur = [];
            await ruhe(cam, "die Nah-Fern-Sicht");
            for (let lauf = 0, weiter = __deckel("die Ruhe der Nah-Fern-Sicht", 400); weiter(); lauf++) {
                zeichne(cam);
                px = await lies();
                laeufe = lauf + 1;
                let m = 0,
                    s = 0;
                for (let i = 3; i < px.length; i += 4)
                    if (px[i] > 0.5) {
                        m++;
                        s += luma709(px, i - 3);
                    }
                const y = m ? s / m : 0;
                if (spur.length < 12) spur.push([m, +y.toFixed(4)]);
                if (m === n && m > 0 && Math.abs(y - yAlt) <= 1e-4 + 1e-3 * yAlt) {
                    still = true;
                    break;
                }
                n = m;
                yAlt = y;
                // im Software-Holz übersetzt ein Programm über viele Läufe 
                if (m === 0 || lauf >= 4) await sleep(100);
            }
            return { px, still, laeufe, spur };
        };
        const mittel = (sh, sd) => {
            const hell = sh.px,
                dunkel = sd.px;
            const still = sh.still && sd.still;
            // die Spur reist nur mit, wenn ein Schuss mehr als die zwei Mindest-Läufe brauchte oder nicht stillstand
            const spur = !still || sh.laeufe > 2 || sd.laeufe > 2 ? { hell: sh.spur, dunkel: sd.spur } : undefined;
            let n = 0;
            const s = [0, 0, 0];
            for (let i = 0; i < W * HH * 4; i += 4)
                if (hell[i + 3] > 0.5) {
                    n++;
                    for (let c = 0; c < 3; c++) s[c] += hell[i + c] - dunkel[i + c];
                }
            if (!n) return { n: 0, still, spur };
            const rgb = s.map((v) => v / n);
            return { n, rgb: rgb.map((v) => +v.toFixed(4)), Y: +luma709(rgb).toFixed(4), still, spur };
        };
        const aus = [];
        try {
            for (const o of orte) {
                cam.position.set(o.x, o.y + H, o.z + 0.01);
                cam.lookAt(o.x, o.y, o.z);
                cam.updateMatrixWorld(true);
                // DIE WIEDERHOLUNG: ein Paar (nah, fern) zählt erst, wenn die nächste Runde an derselben Stelle dieselben
                // Bildpunkte und dieselbe Albedo (1 %) zeigt — höchstens vier Runden, sonst urteilt die Linse laut
                // (`wiederholt` false): die Stille eines Schusses allein hält ein falsches Bild nie für fertig.
                const paar = async () => ({
                    nah: mittel(await schuss(istNah, Math.PI), await schuss(istNah, 0)),
                    fern: mittel(await schuss(istFern, Math.PI), await schuss(istFern, 0)),
                });
                const gleich = (a, b) =>
                    a.n > 0 && a.n === b.n && Math.abs(a.Y - b.Y) <= 0.01 * Math.max(a.Y, b.Y) + 1e-4;
                let vor = await paar(),
                    jetzt = null,
                    runden = 1;
                const verworfen = [];
                for (;;) {
                    jetzt = await paar();
                    runden++;
                    if (gleich(vor.nah, jetzt.nah) && gleich(vor.fern, jetzt.fern)) break;
                    verworfen.push([vor.nah.Y, vor.fern.Y]);
                    if (runden >= 4) {
                        jetzt.nah.wiederholt = gleich(vor.nah, jetzt.nah);
                        jetzt.fern.wiederholt = gleich(vor.fern, jetzt.fern);
                        break;
                    }
                    vor = jetzt;
                }
                aus.push({
                    ort: [o.x, o.z],
                    d: Math.round(Math.hypot(o.x - pp.x, o.z - pp.z)),
                    klasse: o.klasse,
                    deckung: +o.deckung.toFixed(2),
                    nah: jetzt.nah,
                    fern: jetzt.fern,
                    runden,
                    verworfen: verworfen.length ? verworfen : undefined,
                    gesetz: await gesetz(o.x, o.z),
                });
            }
        } finally {
            // die Teilung des Rings steht wieder, wie sie war
            if (freiAlt) {
                freiIx.array.set(freiAlt);
                freiIx.needsUpdate = true;
                fr.teilung.frei.drawRange.count = fr.teilung.n[0] * 3;
                if (nahtMesh) visAlt.set(nahtMesh, nahtSicht);
            }
            for (const m of meshes) m.visible = visAlt.get(m);
            for (const [l, i] of lichter) l.intensity = i;
            sc.remove(A);
            sc.environment = envAlt;
            sc.fog = fogAlt;
            luftZurueck();
            if (maskeAlt != null) lu.uLodMaskOn.value = maskeAlt;
            rt.dispose();
            bundles();
        }
        // Die Karte der Fern-Krone im Boden-Stoff: steht sie nicht (bereit 0, oder ein Füll-Job offen — dann
        // liegt ihre Mitte noch am alten Anker), mischt der Boden hier nichts — das Urteil nennt es.
        const nk = st.fernKroneNah;
        return {
            hoehe: H,
            halb,
            orte: aus,
            // die Kandidaten des Quadrats: wie viele und die stärkste Deckung (ein Urteil ohne Wald-Orte nennt sie)
            kandidaten: {
                n: kand.length,
                deckungMax: kand.length ? +Math.max(...kand.map((k) => k.deckung)).toFixed(2) : null,
                deckungMin: kand.length ? +Math.min(...kand.map((k) => k.deckung)).toFixed(2) : null,
            },
            nahKarte: nk ? (nk.U.bereit.value === 1 && !nk.job ? 1 : 0) : null,
        };
    })();
}

// DAS URTEIL NAH GEGEN FERN (rein): beide Leser lesen EIN Gesetz an der Stelle (`gesetz`), jeder liegt in SEINEM Band — der
// Boden-Satz eng (`nah`: Karte 8 Bit im Raster N), der Fern-Ring nach seiner Abtastung (`fern`: Schale 0, 24 m; über 132 m
// −12 … +18 %), dazu der Grün-Anteil g / (r + g + b). ROT beim Namen (Klasse, Ort, der TÄTER: der Leser außerhalb seines Bands),
// wenn einer Klasse Orte fehlen (je drei Wald- und Wiesen-Orte), ein Schuss leer blieb oder nicht stillstand, das Gesetz fehlt, die
// Karte der Fern-Krone nicht steht, die Welt nicht stand (`welt`: 5 × 5 Chunks im Boden-Satz) oder ein Daten-Bild des Boden-Stoffs
// die GPU des Hauptbilds nicht erreicht (`upload`: Version gehoben, drei Takte Ruhe, die GPU hält sie).
function nahFernUrteil(messung, band) {
    band = Object.assign({ nah: 0.1, fern: 0.25, gruenNah: 0.03, gruenFern: 0.05, jeKlasse: 3 }, band || {});
    const befunde = [];
    const zeilen = [];
    const w = messung && messung.welt;
    if (w && w.gestanden !== true)
        befunde.push(
            `NAH-FERN Welt: das Quadrat der Linse stand nach ${(w.ms / 1000).toFixed(0)} s nicht (Chunk ${w.chunk}, fehlt ` +
                `${(w.fehlt || []).length}: ${(w.fehlt || []).slice(0, 6).join(" ")}; gebaut ${w.gebaut}, Ring ${w.ring}, im Bau ` +
                `${w.imBau}, Karte ${w.karte})`
        );
    const up = messung && messung.upload;
    if (up && up.ruhig !== true)
        befunde.push(
            `NAH-FERN Upload: der Boden-Satz ruhte in ${up.versuche} Versuchen nie drei Takte — die Probe ist blind`
        );
    if (up && !(up.bilder >= 3))
        befunde.push(
            `NAH-FERN Upload: ${up.bilder} von 3 Bildern gezeichnet (die GPU-Leine hielt) — die Probe ist blind`
        );
    if (up && !(up.texe?.length))
        befunde.push("NAH-FERN Upload: kein Daten-Bild des Boden-Stoffs gefunden — die Probe ist blind");
    for (const u of (up?.texe) || [])
        if (!(u.gpu >= u.soll))
            befunde.push(
                `NAH-FERN Upload: ${u.name} — die GPU hält Version ${u.gpu}, der Schreiber hob sie auf ${u.soll}; der Boden ` +
                    "zeichnet im Hauptbild ein altes Bild"
            );
    if (messung?.nahKarte === 0)
        befunde.push(
            "NAH-FERN Karte: die Fern-Krone des nahen Bodens steht nicht für diesen Ort (bereit 0 oder Füll-Job offen) — der Boden mischt nichts"
        );
    for (const k of ["wald", "wiese"]) {
        const n = (messung?.orte || []).filter((o) => o.klasse === k).length;
        if (n < band.jeKlasse)
            befunde.push(
                `NAH-FERN ${k}: ${n} Orte — das Urteil braucht mindestens ${band.jeKlasse}` +
                    (messung?.kandidaten
                        ? ` (${messung.kandidaten.n} Kandidaten im Quadrat, stärkste Deckung ${messung.kandidaten.deckungMax})`
                        : "")
            );
    }
    const gr = (c) => c[1] / Math.max(1e-6, c[0] + c[1] + c[2]);
    const pz = (v) => `${v >= 0 ? "+" : ""}${(v * 100).toFixed(0)} %`;
    for (const o of (messung?.orte) || []) {
        if (!o.nah || !o.fern || !o.nah.n || !o.fern.n) {
            befunde.push(
                `NAH-FERN ${o.klasse} ${o.ort.join("/")}: leerer Schuss (nah ${o.nah ? o.nah.n : 0} px, fern ${o.fern ? o.fern.n : 0} px)`
            );
            continue;
        }
        const unstet = ["nah", "fern"].filter((k) => o[k].still === false || o[k].wiederholt === false);
        if (unstet.length) {
            befunde.push(
                `NAH-FERN ${o.klasse} ${o.ort.join("/")}: der Schuss ${unstet.join(" und ")} stand nicht still oder wiederholte ` +
                    `sich nicht (Runden ${o.runden || 1}, verworfen ${JSON.stringify(o.verworfen || [])}, Spur ` +
                    `${JSON.stringify((o[unstet[0]].spur || {}).hell || [])})`
            );
            continue;
        }
        const gY = o.gesetz?.Y > 0 ? o.gesetz.Y : null;
        if (!gY) {
            befunde.push(`NAH-FERN ${o.klasse} ${o.ort.join("/")}: ohne das Gesetz an der Stelle kein Urteil`);
            continue;
        }
        const dY = o.nah.Y / o.fern.Y - 1;
        const dN = o.nah.Y / gY - 1;
        const dF = o.fern.Y / gY - 1;
        const gG = o.gesetz.rgb ? gr(o.gesetz.rgb) : null;
        const gN = gG == null ? 0 : gr(o.nah.rgb) - gG;
        const gF = gG == null ? 0 : gr(o.fern.rgb) - gG;
        zeilen.push({
            klasse: o.klasse,
            ort: o.ort,
            deckung: o.deckung,
            nahY: o.nah.Y,
            fernY: o.fern.Y,
            gesetzY: gY,
            dY: +dY.toFixed(3),
            nahGesetz: +dN.toFixed(3),
            fernGesetz: +dF.toFixed(3),
            gruenNah: +gN.toFixed(3),
            gruenFern: +gF.toFixed(3),
            runden: o.runden || 1,
        });
        const taeter = [];
        if (Math.abs(dN) > band.nah || Math.abs(gN) > band.gruenNah)
            taeter.push(`Boden-Satz ${pz(dN)} (Grün ${gN >= 0 ? "+" : ""}${gN.toFixed(3)})`);
        if (Math.abs(dF) > band.fern || Math.abs(gF) > band.gruenFern)
            taeter.push(`Fern-Ring ${pz(dF)} (Grün ${gF >= 0 ? "+" : ""}${gF.toFixed(3)})`);
        if (taeter.length)
            befunde.push(
                `NAH-FERN ${o.klasse} ${o.ort.join("/")} (Deckung ${o.deckung}): Boden-Satz Y ${o.nah.Y} gegen Fern-Ring Y ${o.fern.Y} ` +
                    `(${pz(dY)}) — zwei Farben derselben Stelle; Täter ${taeter.join(" und ")} gegen das Gesetz Y ${gY}`
            );
    }
    return { befunde, zeilen };
}

// __laubGegenlicht({ art, abstand, sonne }) — DAS LAUB IM GEGENLICHT (phyto-core `laubDurchlass`): der nächste Baum der Art
// (Täter-Klasse f:<art>:L<stufe>, ein Exemplar aus der Instanz-Liste seiner Laub-Senke) aus `abstand` Metern (Augenhöhe 1,7 m,
// Blick auf die Kronen-Mitte), die Sonne in `sonne` Grad Höhe einmal HINTER der Krone (Gegenlicht), einmal hinter dem Auge
// (Auflicht) — dieselbe Höhe, gespiegeltes Azimut, dieselbe Licht-Kette (Sonne mit Schatten, Himmel, Hemi). Sichtbar nur die
// Laub-Züge der Art (Rinde, Boden, alles andere ruht); gezählt jedes geschriebene Pixel (Alpha > 0), das Mittel der linearen
// Luma (eigenes Halb-Float-Ziel, ungetont — ein Verhältnis braucht keine Tonung). Dazu je Lage das Bild (sRGB, Rest magenta).
function laubGegenlicht(opts) {
    return (async () => {
        opts = opts || {};
        const T = window.THREE;
        const sc = st.scene,
            rend = st.renderer;
        rend.setAnimationLoop(null);
        // DIE STUNDE (F6, `uhr` 0..1, 0,5 Mittag): die Bühne zu dieser Stunde (ihr Wort `uhr`)
        window.__buehne({ uhr: opts.uhr });
        const art = new RegExp("^f:" + (opts.art || "buche") + ":L");
        let abstand = opts.abstand || 8;
        let verdeckt = null;
        // Die Sonne steht HINTER der Krone: ihre Höhe ist die Peilung vom Auge zur Kronen-Mitte (mindestens 5°) — eine feste
        // Höhe (`sonne` in Grad) stand für den hohen Baum unter der Krone (aus 8 m blickt das Auge 40° hinauf).
        let elev = opts.sonne > 0 ? (opts.sonne * Math.PI) / 180 : null;
        const W = opts.w || 320,
            H = opts.h || 240;
        const pp = st.playerMesh.position;
        const laub = [];
        const alle = [];
        sc.traverse((o) => {
            if (!(o.isMesh || o.isSprite || o.isPoints)) return;
            alle.push(o);
            const k = o.material?.userData?.foundryKind;
            // DAS HAUS und DER BODEN (F6): der Bau-Satz zeichnet jede Gruppe der gesetzten Studio-Architektur, der Boden-Satz den Boden
            if (opts.haus || opts.boden ? o.name === (opts.haus ? "bauSatz" : "bodenSatz") : (k === "foliage" || k === "foliageTex") && art.test(r._taeterKlasse(o))) laub.push(o);
        });
        // der Schuss der Karte (`karte: 2`) sucht kein Exemplar: alle Kronen stehen auf der Karte, das Ziel ist das der Gestalt
        const vorher = opts.karte === 2 ? window.__karteGestalt : null;
        let freiAlt = null;
        if (!laub.length && !vorher) return { fehler: "keine Laub-Senke der Art " + art };
        // Das Exemplar: die nächste Instanz zum Spieler (ab 6 m, sonst stünde das Auge im Stamm).
        const m4 = new T.Matrix4(),
            p = new T.Vector3(),
            q = new T.Quaternion(),
            s = new T.Vector3();
        let ziel = null;
        const gef = (x, z) => [r._voxelSurfaceY(x + 2, z) - r._voxelSurfaceY(x - 2, z), r._voxelSurfaceY(x, z + 2) - r._voxelSurfaceY(x, z - 2)].map((v) => v / 4);
        for (const o of opts.haus || opts.boden ? [] : laub) {
            const n = o.isInstancedMesh ? o.count : 1;
            if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
            for (let i = 0; i < n; i++) {
                if (o.isInstancedMesh) o.getMatrixAt(i, m4);
                else m4.identity();
                m4.premultiply(o.matrixWorld);
                m4.decompose(p, q, s);
                // Mit `ziel` (x, z) das Exemplar dort; sonst das nächste zum `anker` (der Messort — dasselbe Exemplar in
                // jedem Lauf, gleich wo der vorige den Spieler ließ) bzw. zum Spieler ab 6 m (sonst stünde das Auge im Stamm).
                const von = opts.anker || [pp.x, pp.z]; // der Blick kommt aus der Richtung des Ankers
                const d = opts.ziel
                    ? Math.hypot(p.x - opts.ziel[0], p.z - opts.ziel[1])
                    : Math.hypot(p.x - von[0], p.z - von[1]);
                // `hang` (S2b): nur ein Exemplar an einem Hang mindestens so steil (Gefälle am Fuß), das Auge steht talwärts
                if ((opts.ziel || opts.anker || d > 6) && (!ziel || d < ziel.d) && (!opts.hang || opts.ziel || Math.hypot(...gef(p.x, p.z)) >= opts.hang)) {
                    const box = o.geometry.boundingBox.clone().applyMatrix4(m4);
                    ziel = { d, o, i, box, fuss: p.clone() };
                }
            }
        }
        // DAS HAUS (F6): der Eintrag `haus` nächst dem Anker (oder an `ziel`), Box aus den Slots seiner Gruppen, Stufe `_lodLevel`
        if (opts.haus) {
            const von = opts.ziel || opts.anker || [pp.x, pp.z];
            for (const e of st.architectures || []) {
                const pr = e?.instFoundry === true && Array.isArray(e.instSlots) ? r._foundryPresetForEntry(e) : null;
                const d = pr && r._foundry.recipes[pr]?.kind === "haus" ? Math.hypot(e.position.x - von[0], e.position.z - von[1]) : Infinity;
                if (!(d < (ziel ? ziel.d : Infinity))) continue;
                const box = e.instSlots.map((sl) => st.archInstanceGroups.get(sl.key) && [st.archInstanceGroups.get(sl.key), sl.slot]).filter((gs) => gs && gs[0].mesh && !gs[0].shadowTwin)
                    .reduce((b, [g, i]) => (g.mesh.getMatrixAt(i, m4), b.union((g.mesh.geometry.boundingBox || (g.mesh.geometry.computeBoundingBox(), g.mesh.geometry.boundingBox)).clone().applyMatrix4(m4.premultiply(g.mesh.matrixWorld)))), new T.Box3());
                if (!box.isEmpty()) ziel = { d, e, preset: pr, box, fuss: new T.Vector3(e.position.x, e.position.y, e.position.z) };
            }
        }
        // DER BODEN (F6): die Stelle S (± 6 m, 12–90 m vom Anker) im Boden-Satz, eben (am Hang trägt die grobe Normale des Rings die
        // Sonne anders: Form, nicht Licht), wo Satz und Gesetz des Rings auf 0,5 m gleich hoch liegen (das Dorf ebnet seinen Grund)
        if (opts.boden) {
            const bb = [...st.chunkSaetze.get("boden").bloecke.values()].map((q) => (q.geom.boundingBox || q.geom.computeBoundingBox(), q.geom.boundingBox)), drin = (x, z) => bb.some((q) => x >= q.min.x && x <= q.max.x && z >= q.min.z && z <= q.max.z);
            const von = opts.ziel || opts.anker || [pp.x, pp.z], kand = [];
            for (let rad = opts.ziel ? 0 : 12; rad <= (opts.ziel ? 0 : 90); rad += 6)
                for (let k = 0; k < (opts.ziel ? 1 : 24); k++) {
                    const [x, z] = [von[0] + rad * Math.cos((k * Math.PI) / 12), von[1] + rad * Math.sin((k * Math.PI) / 12)], pkt = [[0, 0], [6, 0], [-6, 0], [0, 6], [0, -6]].map(([u, v]) => [x + u, z + v]), h = pkt.map(([u, v]) => (drin(u, v) ? r._voxelSurfaceY(u, v) : NaN));
                    if (h.every((y) => y > (st.waterLevel || 0) + 1) && Math.hypot(h[1] - h[2], h[3] - h[4]) <= 1.44 && Math.abs(h[1] + h[2] - 2 * h[0]) + Math.abs(h[3] + h[4] - 2 * h[0]) <= 0.4) kand.push({ x, z, h, pkt });
                }
            const g = kand.length && !opts.ziel ? await r._fernAuftrag("teile", { punkte: new Float64Array(kand.flatMap((c) => c.pkt.flat())) }) : null;
            const c = kand.find((c, i) => !g || c.h.every((y, j) => Math.abs(g.law[i * 5 + j] - y) <= 0.5));
            if (c) ziel = { d: 0, box: new T.Box3(new T.Vector3(c.x - 6, Math.min(...c.h) - 0.5, c.z - 6), new T.Vector3(c.x + 6, Math.max(...c.h) + 0.5, c.z + 6)), fuss: new T.Vector3(c.x, c.h[0], c.z) };
        }
        if (vorher) ziel = vorher.ziel;
        if (!ziel) return { fehler: opts.haus ? "kein Haus" : opts.boden ? "keine Stelle im Boden-Satz" : "kein Exemplar der Art" };
        if (opts.haus && Number.isFinite(opts.stufe) && ziel.e._lodLevel !== opts.stufe)
            return { fehler: `das Haus steht in Stufe ${ziel.e._lodLevel}, nicht ${opts.stufe}` };
        // der Schuss der Gestalt nur am Exemplar des Plans in seiner Gestalt (sonst stünde ein fremder Baum im Vergleich)
        if (opts.karte === 1 && opts.ziel && ziel.d > 1.5) return (window.__karteGestalt = null), { fehler: "das Exemplar zeigt keine Gestalt", d: +ziel.d.toFixed(1) };
        const mitte = ziel.box.getCenter(new T.Vector3());
        const hoehe = ziel.box.max.y - ziel.fuss.y;
        const blickVon = opts.anker && !opts.ziel ? opts.anker : [pp.x, pp.z];
        const tal = opts.hang && !opts.ziel ? gef(ziel.fuss.x, ziel.fuss.z) : null;
        let dh = (tal ? new T.Vector3(-tal[0], 0, -tal[1]) : new T.Vector3(blickVon[0] - ziel.fuss.x, 0, blickVon[1] - ziel.fuss.z)).normalize();
        // DAS SPIEL-AUGE (S2b): `wechsel` stellt das Auge in den Abstand, ab dem das Spiel die Karte zeigt — die Stufen-Wahl
        // (`_chooseLODForDistance`) aus der Karte heraus für die Höhe des Exemplars, die nächste Distanz mit Karte —, mal `wechsel`;
        // `augeH` ist die Augenhöhe über dem Boden (Ego 1,6, Third 3,5).
        if (opts.wechsel > 0 && !opts.boden) {
            let d = 4;
            while (d < 600 && r._chooseLODForDistance(d, 2, hoehe) !== 2) d += 0.25;
            abstand = d * opts.wechsel;
            // FREIE SICHT: im Spiel-Abstand stünde das Exemplar im Wald hinter anderen Kronen, und der Vergleich zählte ihre Stufen
            // mit — das Auge nimmt die Peilung (24 Richtungen, am Hang höchstens 60° neben talwärts), deren Gang zum Exemplar keine
            // andere Krone (jede Laub- und Karten-Senke, Kronen-Radius 3,5 m) kreuzt, sonst die mit den wenigsten
            const baeume = [];
            for (const o of opts.plan ? alle : []) {
                if (!o.isInstancedMesh || !/^(f|fimp):/.test(r._taeterKlasse(o))) continue;
                for (let i = 0; i < o.count; i++) {
                    o.getMatrixAt(i, m4);
                    m4.premultiply(o.matrixWorld);
                    p.setFromMatrixPosition(m4);
                    if (Math.hypot(p.x - ziel.fuss.x, p.z - ziel.fuss.z) > 0.5) baeume.push(p.x, p.z);
                }
            }
            let best = null;
            for (let k = 0; k < 24; k++) {
                const a = (k / 24) * Math.PI * 2;
                const ux = Math.cos(a), uz = Math.sin(a);
                if (tal && ux * dh.x + uz * dh.z < 0.5) continue;
                let n = 0;
                for (let j = 0; j < baeume.length; j += 2) {
                    const qx = baeume[j] - ziel.fuss.x, qz = baeume[j + 1] - ziel.fuss.z;
                    const t = qx * ux + qz * uz;
                    if (t > 2 && t < abstand && Math.abs(qx * uz - qz * ux) < 3.5) n++;
                }
                if (!best || n < best.n) best = { n, ux, uz };
            }
            if (best && opts.plan) {
                dh = new T.Vector3(best.ux, 0, best.uz);
                verdeckt = best.n;
            }
        }
        // Die Stufe folgt dem Spieler: `plan` nennt den Augen-Ort (der Aufrufer stellt den Spieler dorthin und lässt die Stufen
        // einschwingen); mit `ziel` steht das Auge am Spieler.
        // mit `auge` (x, z) steht das Auge genau am Plan-Ort (der Spieler darf beim Einschwingen rutschen)
        const auge = opts.ziel
            ? new T.Vector3(opts.auge ? opts.auge[0] : pp.x, 0, opts.auge ? opts.auge[1] : pp.z)
            : ziel.fuss.clone().add(dh.clone().multiplyScalar(abstand));
        auge.y = r._voxelSurfaceY(auge.x, auge.z) + (opts.augeH || 1.7);
        // `l1`: die Schwelle der Karte, unter der das Exemplar im Auge seine L1 VOLL zeigt (der Schuss der Gestalt) — jenseits
        // der Hysterese UND der Blende (sonst stünde die L1 halb in der Karten-Blende, die die CPU nicht zeichnet)
        const D = AnazhRealm.LOD_DISTANCES;
        const l1 = +(Math.max(r._lodPerceptionDistance(abstand, hoehe), opts.haus ? abstand : 0) + Math.max(D.hysteresis, D.fade || 0) + 1).toFixed(1);
        // DAS FERNE AUGE (der Boden): 400 m vor S, der flachste Blick von oben (≥ 1°) — dort zeichnet der Fern-Ring S (Schuss 2)
        let fern = null;
        for (let j = 0; opts.plan && opts.boden && j < 24; j++) {
            const [fx, fz] = [ziel.fuss.x + 400 * Math.cos((j * Math.PI) / 12), ziel.fuss.z + 400 * Math.sin((j * Math.PI) / 12)], neig = Math.atan2(r._voxelSurfaceY(fx, fz) + (opts.augeH || 1.7) - ziel.fuss.y, 400);
            if (neig >= Math.PI / 180 && r._voxelSurfaceY(fx, fz) > (st.waterLevel || 0) && (!fern || neig < fern[2])) fern = [fx, fz, neig];
        }
        if (opts.plan) return opts.boden && !fern ? { fehler: "kein fernes Auge über der Stelle" } : { fern, ziel: [ziel.fuss.x, ziel.fuss.z], auge: [auge.x, auge.z], hoehe: +hoehe.toFixed(1), abstand: +abstand.toFixed(1), l1, verdeckt, gefaelle: +(ziel.fuss.y - auge.y + (opts.augeH || 1.7)).toFixed(1) };
        const cam = st.camera;
        const dl = st.directionalLight;
        const dlAlt = { p: dl.position.clone(), t: dl.target.position.clone() };
        const visAlt = new Map(alle.map((m) => [m, m.visible]));
        const zl = window.__linsenZiel(W, H),
            { rt, bundles } = zl,
            kamZurueck = zl.kamera(cam);
        let luftZurueck;
        if (elev == null)
            elev = Math.max(
                (5 * Math.PI) / 180,
                Math.atan2(mitte.y - auge.y, Math.hypot(mitte.x - auge.x, mitte.z - auge.z))
            );
        const out = {
            art: opts.haus ? ziel.preset : opts.boden ? "boden" : opts.art || "buche",
            abstand: +Math.hypot(auge.x - ziel.fuss.x, auge.z - ziel.fuss.z).toFixed(1),
            gefaelle: +(ziel.fuss.y - auge.y + (opts.augeH || 1.7)).toFixed(1),
            sonneGrad: +((elev * 180) / Math.PI).toFixed(1),
            hoehe: +hoehe.toFixed(1),
            d: +ziel.d.toFixed(1),
        };
        const schuss = async (gegen, nurSonne) => {
            // Die Sonne: Höhe `elev`, Azimut hinter der Krone (gegen) oder hinter dem Auge (auf).
            const sd = dh
                .clone()
                .multiplyScalar((gegen ? -1 : 1) * Math.cos(elev))
                .add(new T.Vector3(0, Math.sin(elev), 0))
                .normalize();
            dl.target.position.copy(mitte);
            dl.position.copy(mitte.clone().add(sd.multiplyScalar(200)));
            dl.target.updateMatrixWorld(true);
            dl.updateMatrixWorld(true);
            if (dl.shadow) dl.shadow.needsUpdate = true;
            cam.position.copy(auge);
            cam.lookAt(mitte);
            cam.updateMatrixWorld(true);
            // `nurSonne`: Himmel (die EINE Umgebung) und Schatten schweigen — der Vergleich mit dem Labor misst den Stoff unter EINEM Licht.
            const envAlt = sc.environmentIntensity;
            const schattenAlt = dl.castShadow;
            if (nurSonne) {
                sc.environmentIntensity = 0;
                dl.castShadow = false; // der Stoff allein: kein Schatten, kein Himmel
            }
            const bild = await lies("das Laub im Gegenlicht");
            sc.environmentIntensity = envAlt;
            dl.castShadow = schattenAlt;
            return bild;
        };
        // Ein Bild der sichtbaren Züge aus `cam` in das Halb-Float-Ziel: je Pixel die lineare Luma (−1 ungeschrieben) und das Bild.
        const lies = async (wer) => {
            await zl.ruhe(cam, wer);
            for (let k = 0; k < 3; k++) zl.zeichne(cam);
            const px = await zl.lies();
            const img = { data: new Uint8ClampedArray(W * H * 4) };
            const enc = (v) => Math.round(255 * Math.min(1, linSrgb(v)));
            const Yp = new Float32Array(W * H).fill(-1),
                Cp = new Float32Array(W * H * 3);
            for (let y = 0; y < H; y++)
                for (let x = 0; x < W; x++) {
                    const i = (y * W + x) * 4;
                    const o = ((H - 1 - y) * W + x) * 4;
                    if (px[i + 3] > 0) {
                        const c = [px[i], px[i + 1], px[i + 2]];
                        Yp[y * W + x] = luma709(c);
                        Cp.set(c, (y * W + x) * 3);
                        img.data[o] = enc(c[0]);
                        img.data[o + 1] = enc(c[1]);
                        img.data[o + 2] = enc(c[2]);
                    } else {
                        img.data[o] = 255;
                        img.data[o + 1] = 0;
                        img.data[o + 2] = 255;
                    }
                }
            // das Alpha setzt `__png` deckend (welt-boot)
            return { Yp, Cp, png: __png(img.data, W, H) };
        };
        try {
            for (const m of alle) m.visible = laub.includes(m);
            bundles();
            luftZurueck = zl.ohneLuft();
            if (opts.karte) {
                // DIE KARTE GEGEN IHRE GESTALT (A7, Lehre 19/21: Labor = Welt, die Karte ist dieselbe Krone in einer anderen Stufe):
                // dasselbe Auge auf die Kugel des Exemplars, die Licht-Kette der Bühne (Sonne mit Schatten, Himmel), derselbe Baum-Satz
                // (Laub, Rinde, Karten jeder Art) — Schuss 1 in den Stufen der Gestalt, Schuss 2 (der Aufrufer stellt die Stufen auf
                // die Karte) jede Krone als Karte. Gezählt jedes Pixel im Rechteck der Box, das beide zeichnen; Mittel linear, L*, C*ab.
                const fr = opts.karte === 2 && opts.boden ? st.fernRing : null;
                const frei = fr?.teilung?.frei ? fr.teilung.frei.index : null;
                const naht = fr ? fr.meshes.find((m) => m.geometry === fr.teilung.naht) : null;
                if (frei && fr.geos[0].index.array.length === frei.array.length)
                    (freiAlt = [frei, frei.array.slice(), fr.teilung]), frei.array.set(fr.geos[0].index.array), (frei.needsUpdate = true), (fr.teilung.frei.drawRange.count = Infinity);
                for (const m of alle)
                    m.visible = opts.boden ? (fr ? m !== naht && m.userData.inventar === "fern-ring" : laub.includes(m)) : opts.haus ? laub.includes(m) || m.name === "bauWurf" : /^fimp:/.test(r._taeterKlasse(m)) || (/^f:/.test(r._taeterKlasse(m)) && /^(bark|foliage|foliageTex|schatten)$/.test(m.material?.userData?.foundryKind));
                bundles();
                const fovAlt = cam.fov,
                    rad = ziel.box.min.distanceTo(ziel.box.max) / 2;
                cam.position.copy(auge);
                cam.lookAt(mitte);
                cam.fov = Math.min(fovAlt, (360 / Math.PI) * Math.atan((1.1 * rad) / auge.distanceTo(mitte)));
                // DIE TIEFEN-SCHEIBE (S2b): im Spiel-Abstand stehen Kronen vor und hinter dem Exemplar im Rechteck (Wald, Gebüsch,
                // die Kronen hinter ihm in fremder Stufe) — die Kamera zeichnet nur den Zylinder des Exemplars (near/far um seine
                // Mitte, so tief wie die Krone breit: die Kugel der Box trug beim hohen Baum die halbe Höhe als Tiefe)
                const nfAlt = [cam.near, cam.far],
                    rxz = Math.max(ziel.box.max.x - ziel.box.min.x, ziel.box.max.z - ziel.box.min.z) / 2;
                cam.near = Math.max(0.1, auge.distanceTo(mitte) - rxz);
                cam.far = auge.distanceTo(mitte) + rxz;
                cam.updateProjectionMatrix();
                cam.updateMatrixWorld(true);
                const rand = [0, 0]; // die Box im Bild, um die Mitte (die Zeilen-Richtung des Rücklesens zählt nicht)
                for (let k = 0; k < 8; k++) {
                    const e = new T.Vector3(k & 1 ? ziel.box.max.x : ziel.box.min.x, k & 2 ? ziel.box.max.y : ziel.box.min.y, k & 4 ? ziel.box.max.z : ziel.box.min.z).project(cam);
                    rand[0] = Math.max(rand[0], Math.abs(e.x));
                    rand[1] = Math.max(rand[1], Math.abs(e.y));
                }
                const wurf = dl.castShadow;
                dl.castShadow = wurf && !opts.boden; // der Boden ohne Schatten: die Kaskaden folgen dem Auge, die ferne Stelle läge außerhalb
                const b = await lies("die Karte gegen die Gestalt");
                dl.castShadow = wurf;
                // DIE STELLE IM BILD (der Boden): gezählt wird je Schuss, was waagrecht in 6 m um S liegt (Orts-Stoff: die Welt-Lage je Pixel)
                if (opts.boden) {
                    const os = new T.MeshBasicNodeMaterial({ side: T.DoubleSide }), sicht = alle.filter((m) => m.visible), stoffe = sicht.map((m) => m.material);
                    os.colorNode = T.TSL.vec4(T.TSL.positionWorld.sub(T.TSL.uniform(ziel.fuss.clone())), 1);
                    sicht.forEach((m) => (m.material = os));
                    const o = await lies("der Ort der Stelle");
                    sicht.forEach((m, i) => (m.material = stoffe[i]));
                    os.dispose();
                    b.maske = Uint8Array.from(o.Yp, (y, i) => +(y !== -1 && b.Yp[i] >= 0 && Math.hypot(o.Cp[i * 3], o.Cp[i * 3 + 2]) <= 6));
                }
                [cam.near, cam.far] = nfAlt;
                cam.fov = fovAlt;
                cam.updateProjectionMatrix();
                const stufeJetzt = opts.boden ? (opts.karte === 1 ? "bodenSatz" : "fern-ring") : opts.haus ? "f:" + ziel.preset + ":L" + ziel.e._lodLevel : r._taeterKlasse(ziel.o);
                if (opts.karte === 1) return (window.__karteGestalt = Object.assign(out, b, { stufe: stufeJetzt, ziel })), { stufe: out.stufe };
                const g = window.__karteGestalt;
                const lab = window.__lab;
                // die Karte gegen ihre Gestalt: Leuchtdichte im Verhältnis, Helligkeit und Buntheit als Abstand, die zwei Bilder
                const vergleich = (lg, lk) => ({ gestalt: lg, karte: lk, verhaeltnis: +(lk.Y / lg.Y).toFixed(3), dL: +(lk.L - lg.L).toFixed(2), dC: +(lk.C - lg.C).toFixed(2), png: [g.png, b.png] }); // prettier-ignore
                if (opts.boden) {
                    const mittel = (x, m = x.maske.reduce(addiere, 0)) => m ? Object.assign(lab([0, 1, 2].map((q) => x.Cp.reduce((s, v, i) => (i % 3 === q && x.maske[(i / 3) | 0] ? s + v : s), 0) / m)), { pixel: m }) : null;
                    const [lg, lk] = [mittel(g), mittel(b)];
                    if (!lg || !lk) return { fehler: "die Stelle zeichnet kein Pixel" };
                    return Object.assign(out, { stufe: g.stufe + " → " + stufeJetzt, paar: "fern/nah", karte: vergleich(lg, lk) });
                }
                const sg = [0, 0, 0], sk = [0, 0, 0];
                let n = 0;
                // DAS EXEMPLAR ALLEIN (S2b): gezählt wird die Insel um die Mitte der Krone, die beide Schüsse zeichnen (Lücken
                // bis 3 px gehören zur Krone) — Nachbarn in derselben Tiefe stehen als eigene Inseln daneben
                const im = (i) => g && g.Yp[i] >= 0 && b.Yp[i] >= 0 && Math.abs(((i % W) + 0.5) / W * 2 - 1) <= rand[0] && Math.abs((((i / W) | 0) + 0.5) / H * 2 - 1) <= rand[1];
                const insel = new Uint8Array(W * H), stapel = [];
                for (let i = 0, best = Infinity; i < W * H; i++) {
                    const dd = ((i % W) - W / 2) ** 2 + (((i / W) | 0) - H / 2) ** 2;
                    if (im(i) && dd < best) (best = dd), (stapel[0] = i);
                }
                if (stapel.length) insel[stapel[0]] = 1;
                while (stapel.length) {
                    const i = stapel.pop(), x = i % W, y = (i / W) | 0;
                    for (let v = Math.max(0, y - 3); v <= Math.min(H - 1, y + 3); v++)
                        for (let u = Math.max(0, x - 3); u <= Math.min(W - 1, x + 3); u++) if (!insel[v * W + u] && im(v * W + u)) (insel[v * W + u] = 1), stapel.push(v * W + u);
                }
                for (let i = 0; g && i < W * H; i++)
                    if (insel[i]) {
                        for (let c = 0; c < 3; c++) (sg[c] += g.Cp[i * 3 + c]), (sk[c] += b.Cp[i * 3 + c]);
                        n++;
                    }
                if (!n) return { fehler: g ? "Karte und Gestalt teilen kein Pixel" : "kein Schuss der Gestalt (karte: 1)" };
                const lg = lab(sg.map((v) => v / n)), lk = lab(sk.map((v) => v / n));
                return Object.assign(out, { stufe: opts.haus || opts.boden ? g.stufe + " → " + stufeJetzt : g.stufe, paar: opts.haus || opts.boden ? "fern/nah" : undefined, pixel: n, karte: vergleich(lg, lk) });
            }
            if (opts.oben) {
                // DIE KRONE VON OBEN (Nordstern §4.5 „Bestandes-Albedo … von oben im Ausgabe-Pfad“): das Auge lotrecht
                // über dem Exemplar, die Licht-Kette der Bühne unberührt (Mittag, Sommer, Sonne mit Schatten, Himmel). Drei Bilder
                // aus demselben Auge: die Krone im Licht (L), dieselbe Krone unter weißem Umgebungslicht π und 0 (A = hell − dunkel,
                // die Blatt-Albedo derselben Pixel) und allein eine waagrechte 18-%-Karte über der Spitze (Lk, unbeschattet).
                // Die Reflexion der Krone R = 0,18 · L / Lk (= π·L/E); das Soll rechnet `kronenObenUrteil` aus A.
                const kopf = ziel.box.max.y;
                const breit = Math.max(ziel.box.max.x - ziel.box.min.x, ziel.box.max.z - ziel.box.min.z, 2);
                const fov = (cam.fov * Math.PI) / 180;
                cam.position.set(mitte.x, kopf + (0.75 * breit) / Math.tan(fov / 2), mitte.z);
                cam.quaternion.setFromEuler(new T.Euler(-Math.PI / 2, 0, 0));
                cam.updateMatrixWorld(true);
                const krone = await lies("die Krone von oben");
                const lichter = [];
                sc.traverse((o) => {
                    if (o.isLight) lichter.push([o, o.intensity]);
                });
                // die Albedo wie `__albedoSicht`: die Lampe der Linse (ein weißes Umgebungslicht, das nur sie hält — die Welt hat
                // seit licht-eine-skala keins), die übrigen Lichter und der Himmel still
                const envA = sc.environment;
                const amb = new T.AmbientLight(0xffffff, 0);
                sc.add(amb);
                let hell, dunkel;
                try {
                    for (const [l] of lichter) l.intensity = 0;
                    sc.environment = null;
                    amb.color.setRGB(1, 1, 1);
                    amb.intensity = Math.PI;
                    await lies("die Albedo der Krone");
                    hell = await lies("die Albedo der Krone");
                    amb.intensity = 0;
                    dunkel = await lies("die Albedo der Krone");
                } finally {
                    sc.remove(amb);
                    for (const [l, i] of lichter) l.intensity = i;
                    sc.environment = envA;
                }
                const karte = new T.Mesh(
                    new T.PlaneGeometry(breit * 2, breit * 2),
                    new T.MeshStandardNodeMaterial({ color: new T.Color(0.18, 0.18, 0.18), roughness: 1, metalness: 0 })
                );
                karte.rotation.x = -Math.PI / 2;
                karte.position.set(mitte.x, kopf + 0.05, mitte.z);
                karte.updateMatrixWorld(true);
                let kb;
                try {
                    sc.add(karte);
                    for (const m of laub) m.visible = false;
                    bundles();
                    kb = await lies("die 18-%-Karte über der Krone");
                } finally {
                    sc.remove(karte);
                    karte.geometry.dispose();
                    karte.material.dispose();
                    for (const m of laub) m.visible = true;
                    bundles();
                }
                let sl = 0,
                    sa = 0,
                    n = 0,
                    sk = 0,
                    nk = 0;
                for (let i = 0; i < W * H; i++) {
                    if (kb.Yp[i] >= 0) {
                        sk += kb.Yp[i];
                        nk++;
                    }
                    if (krone.Yp[i] >= 0 && hell.Yp[i] >= 0 && dunkel.Yp[i] >= 0) {
                        sl += krone.Yp[i];
                        sa += hell.Yp[i] - dunkel.Yp[i];
                        n++;
                    }
                }
                const LL = window.__phytoCore && window.__phytoCore.LAUB_LICHT;
                const sd = dl.position.clone().sub(dl.target.position).normalize();
                out.oben = {
                    pixel: n,
                    L: n ? +(sl / n).toFixed(5) : null,
                    Lk: nk ? +(sk / nk).toFixed(5) : null,
                    A: n ? +(sa / n).toFixed(4) : null,
                    R: n && nk && sk > 0 ? +((0.18 * (sl / n)) / (sk / nk)).toFixed(4) : null,
                    tau: LL ? [LL.tauNadel, LL.tauLaub] : null,
                    sonneGrad: +((Math.asin(Math.max(-1, Math.min(1, sd.y))) * 180) / Math.PI).toFixed(1),
                    // die Stufe des Exemplars (die Täter-Klasse seiner Laub-Senke) — der Täter beim Namen
                    stufe: r._taeterKlasse(ziel.o),
                    png: krone.png,
                };
                out.stoffe = laub.map((m) => m.material.userData.laubLicht || "ohne").join(",");
                return out;
            }
            // Gezählt wird jedes Pixel, das BEIDE Lagen zeichnen (die Stufen-Blende der Nachbarn wechselt ihr Dither je Bild).
            const paar = (g, a) => {
                let sg = 0,
                    sa = 0,
                    n = 0;
                for (let i = 0; i < W * H; i++)
                    if (g.Yp[i] >= 0 && a.Yp[i] >= 0) {
                        sg += g.Yp[i];
                        sa += a.Yp[i];
                        n++;
                    }
                return {
                    pixel: n,
                    gegen: { Y: n ? +(sg / n).toFixed(4) : null, png: g.png },
                    auf: { Y: n ? +(sa / n).toFixed(4) : null, png: a.png },
                    verhaeltnis: n && sa > 0 ? +(sg / sa).toFixed(3) : null,
                };
            };
            Object.assign(out, paar(await schuss(true), await schuss(false)));
            // Dasselbe nur unter der Sonne (Himmel still) — die Seite, die das Labor gegenmisst (`laborLaubGegenlicht`).
            const s = paar(await schuss(true, true), await schuss(false, true));
            out.sonne = { pixel: s.pixel, gegen: { Y: s.gegen.Y }, auf: { Y: s.auf.Y }, verhaeltnis: s.verhaeltnis };
            out.stoffe = laub.map((m) => m.material.userData.laubLicht || "ohne").join(",");
        } finally {
            if (freiAlt) freiAlt[0].array.set(freiAlt[1]), (freiAlt[0].needsUpdate = true), (freiAlt[2].frei.drawRange.count = freiAlt[2].n[0] * 3);
            for (const m of alle) m.visible = visAlt.get(m);
            bundles();
            if (luftZurueck) luftZurueck();
            dl.position.copy(dlAlt.p);
            dl.target.position.copy(dlAlt.t);
            dl.target.updateMatrixWorld(true);
            dl.updateMatrixWorld(true);
            kamZurueck();
            cam.updateMatrixWorld(true);
            rt.dispose();
            r._applyDayNightToScene();
        }
        return out;
    })();
}

// Linear-RGB → Luma Y, L*, C*ab (D65): die Farb-Zahl jeder Karten- und Weg-Zeile
function lab(rgb) {
    const [L, a, b] = cielab(rgb);
    return { Y: +luma709(rgb).toFixed(5), L: +L.toFixed(2), C: +Math.hypot(a, b).toFixed(2) };
}

// DER LICHTWEG (Licht K3): dieselbe graue Fläche (18 %) im Licht der Welt-Stoffe (eine MeshStandard-Karte gleicher Normale aus
// demselben Auge) und im Licht eines Wegs, der den Baustein `_weltLicht` ruft — `panorama` (seine Textur grau), `feld` (ein grauer
// Kasten im Welt-March), `spiegel` (die Spiegelung einer grauen Wand über Wasser), `wasser` (der Körper: das Bild mit minus ohne sein
// Licht, ÷ R∞) — je Stunde, ohne Luft und Schatten. Eine Zahl am Namen (`feld0`, `spiegel180`) stellt die Fläche senkrecht, ihre
// Normale so viele Grad neben dem Azimut der Sonne (0 zur Sonne); `feld` liegt waagrecht. Das Urteil ist absolut (`weg`): 0,9–1,1.
function lichtWeg(opts) {
    return (async () => {
        const T = window.THREE, sc = st.scene, rend = st.renderer, cam = st.camera, fp = st.feldPass;
        const [, art, grad] = /^([a-z]+)(\d*)$/.exec(opts.weg), senkrecht = grad !== "" || art === "spiegel";
        rend.setAnimationLoop(null);
        window.__buehne({ uhr: opts.uhr });
        await r._himmelFrisch();
        if (!fp) return { fehler: "kein Feld-Pass" };
        const pp = st.playerMesh.position, o = new T.Vector3(pp.x, r._voxelSurfaceY(pp.x, pp.z) + 45, pp.z), unten = new T.Vector3(0.001, -1, 0);
        const W = 32, zl = window.__linsenZiel(W, W), rt = zl.rt, alle = [], dl = st.directionalLight, wurf = dl.castShadow;
        // die Normale der senkrechten Fläche: waagrecht, `grad` Grad neben dem Azimut der Sonne — das Auge blickt gegen sie
        const nh = dl.position.clone().sub(dl.target.position).setY(0).normalize().applyAxisAngle(new T.Vector3(0, 1, 0), ((+grad || 0) * Math.PI) / 180);
        sc.traverse((m) => (m.isMesh || m.isSprite || m.isPoints) && alle.push([m, m.visible]));
        let luftZurueck;
        const kamZurueck = zl.kamera(cam);
        const flaeche = (mat, kipp) => Object.assign(new T.Mesh(new T.PlaneGeometry(40, 40).rotateX(kipp), mat), { frustumCulled: false });
        const karte = flaeche(new T.MeshStandardNodeMaterial({ color: new T.Color(0.18, 0.18, 0.18), roughness: 1, metalness: 0 }), -Math.PI / 2);
        const see = flaeche(r._ensureHydroSurfaceMaterial(), Math.PI / 2), n = see.geometry.attributes.position.count;
        [["aFlow", 2, 0], ["aWave", 1, 0], ["aDepth", 1, 20], ["aSlope", 1, 0]].forEach(([a, k, v]) => see.geometry.setAttribute(a, new T.Float32BufferAttribute(new Float32Array(n * k).fill(v), k)));
        // DER KÖRPER IM FLÜSSIGEN WASSER (stoffe.K3, wie die Bühne von diag-post-kette): `wasser` und `spiegel` stehen mit Auge,
        // Karte und Fläche 10 m unter der tiefsten Linie, über der Eis beginnt (`_eisLinien`), höchstens am Auge des Orts — 43 m
        // über dem Dorf (127,8 m) lag die Fläche seit stoffe.K3-2 im Eis des Sommers (die Linie 102,3 m an ihrer Säule), und Eis
        // ÷ R∞ des Wassers ist kein Lichtweg (Luma 126,9). Das Licht der Welt hängt nicht an der Höhe (`_weltLicht`).
        if (art === "wasser" || art === "spiegel") o.y =Math.min(o.y, Math.min(...r._eisLinien().null) - 8);
        karte.position.copy(o).y -= 2;
        see.position.copy(karte.position);
        sc.add(karte, see);
        const lies = async (ding, blick, wand) => {
            cam.position.copy(o);
            cam.lookAt(o.clone().add(blick));
            cam.updateMatrixWorld(true);
            // der Takt des Feld-Passes für DIESES Auge (Strahl, Stellvertreter), ohne neues Panorama
            [fp.panoFlug, fp.mesh.visible] = [true, true];
            r._tickFeldPass(st.fernRing);
            for (const [m] of alle) m.visible = m === ding;
            [karte, see].forEach((m) => (m.visible = m === ding));
            if (wand) karte.position.copy(o).add(blick), karte.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), blick.clone().normalize().negate()), karte.updateMatrixWorld(true);
            zl.bundles();
            await zl.ruhe(cam, "der Lichtweg");
            const px = await zl.lies(), s = [0, 0, 0];
            for (let y = W / 2 - 4; y < W / 2 + 4; y++) for (let x = W / 2 - 4; x < W / 2 + 4; x++) for (let c = 0; c < 3; c++) s[c] += px[(y * W + x) * 4 + c] / 64;
            return s;
        };
        const panoAlt = fp.panoDaten.slice(), WL = Object.values(r._weltLicht().U), wlAlt = WL.map((u) => (u.value.clone ? u.value.clone() : u.value));
        try {
            dl.castShadow = false;
            // das Licht dieser Uhr, ohne Wurf: die Sonnen-Sicht von Feld und Panorama ruht wie die Kaskaden der Karte (`_sonnenSicht`)
            r._weltLichtTakt();
            luftZurueck = zl.ohneLuft();
            let welt = await lies(karte, senkrecht ? nh.clone().multiplyScalar(-3) : unten, senkrecht);
            let weg;
            if (art === "panorama") {
                for (let i = 0; i < fp.panoDaten.length; i += 4) fp.panoDaten.set([0.18, 0.18, 0.18, 3000], i);
                fp.panoTex.needsUpdate = true;
                weg = await lies(fp.mesh, new T.Vector3(1, -0.1, 0));
            } else if (art === "spiegel") {
                // DER SPIEGEL: über einer Wasser-Fläche (Feld-Zellen Art 1) 30 m voraus eine graue Wand (18 %, ihre Fläche 45° neben
                // der Sonne: Sonne und Himmel, kein Glanz der Karte im Rücken des Auges), das Auge 2 m darüber blickt 25° hinab (Öffnung 20°) — jeder gespiegelte Strahl verlässt den Schirm, das
                // Feld des Spiegel-Passes trägt ihn. Die Welt: dieselbe Karte senkrecht, mit derselben Normale, aus demselben Auge.
                const S = r._spiegelFeld(), L = r._spiegelLeser(), K = AnazhRealm.SPIEGEL, n = S.n, alt = [S.daten.slice(), S.stoff.slice(), S.hoechste.slice(), S.mitte, S.hMax];
                const H = see.position.y - S.bezug, fov = cam.fov;
                const I0 = Math.floor(o.x / K.texel) - n / 2, J0 = Math.floor(o.z / K.texel) - n / 2, w = (k, k0, a) => (k0 + ((((k - k0) % n) + n) % n) + 0.5) * K.texel - a;
                S.hoechste.fill(-30000);
                for (let j = 0; j < n; j++)
                    for (let i = 0; i < n; i++) {
                        const istWand = -(w(i, I0, o.x) * nh.x + w(j, J0, o.z) * nh.z) > 30, h = istWand ? H + 60 : H - 0.6, b = Math.floor(j / K.block) * S.nb + Math.floor(i / K.block);
                        S.daten.set([T.DataUtils.toHalfFloat(h), S.leer, S.leer, 0], (j * n + i) * 4);
                        S.stoff.set(istWand ? [108, 108, 108, 0] : [0, 0, 0, 1], (j * n + i) * 4);
                        S.hoechste[b] = Math.max(S.hoechste[b], h);
                    }
                [S.tex, S.stoffTex, S.hTex].forEach((t) => (t.needsUpdate = true));
                [S.mitte, S.hMax, cam.fov] = [[o.x, o.z], H + 60, 20];
                cam.updateProjectionMatrix();
                try {
                    cam.lookAt(o.clone().add(nh.clone().negate().setY(-Math.tan((25 * Math.PI) / 180))));
                    cam.updateProjectionMatrix();
                    cam.updateMatrixWorld(true);
                    [karte.visible, see.visible] = [false, true];
                    // das Feld lädt seine Texturen erst im Bild hoch: die Erst-Ruhe, dann drei Läufe
                    const lauf = () => (st.postProcessing.render(), r._spiegelPassRechne(L));
                    await window.__erstRuhe(lauf, {}, "der Spiegel");
                    for (let k = 0; k < 3; k++) lauf(), await sleep(200);
                    const [Wr, Hr] = [L.rt.width, L.rt.height], px = await rend.readRenderTargetPixelsAsync(L.rt, 0, 0, Wr, Hr), sch = __weltLicht.zeilenSchritt(px, Wr, Hr);
                    weg = [0, 1, 2].map((c) => { let a = 0; for (let y = (Hr >> 1) - 4; y < (Hr >> 1) + 4; y++) for (let x = (Wr >> 1) - 4; x < (Wr >> 1) + 4; x++) a += T.DataUtils.fromHalfFloat(px[y * sch + x * 4 + c]); return a / 64; });
                } finally {
                    [S.daten, S.stoff, S.hoechste].forEach((d, k) => d.set(alt[k]));
                    [S.tex, S.stoffTex, S.hTex].forEach((t) => (t.needsUpdate = true));
                    [S.mitte, S.hMax, cam.fov] = [alt[3], alt[4], fov];
                    S.stand++;
                    cam.updateProjectionMatrix();
                }
            } else if (art === "feld") {
                // der graue Kasten: waagrecht 2,5 m unter dem Auge, senkrecht 12 m voraus mit der dünnen Achse auf `nh`
                const m = senkrecht ? new T.Matrix4().makeRotationY(Math.atan2(-nh.z, nh.x)).setPosition(o.clone().addScaledVector(nh, -12)) : new T.Matrix4().makeTranslation(o.x, o.y - 2.5, o.z);
                const h = r._weltKapselSpawn("lichtweg:" + opts.weg, m, () => [{ box: true, c: new T.Vector3(), h: senkrecht ? new T.Vector3(0.5, 20, 20) : new T.Vector3(20, 0.5, 20), farbe: { r: 0.18, g: 0.18, b: 0.18 } }]);
                weg = await lies(fp.march, senkrecht ? nh.clone().negate() : unten).finally(() => r._weltFeldFrei(h));
            } else {
                const mit = await lies(see, unten), R = AnazhRealm._wasserKoerper(AnazhRealm.Gesetz("terrain:WASSER_GESETZ"), r._wasserOptik().n);
                WL.forEach((u) => (u.value = u.value.clone ? u.value.setScalar(0) : 0));
                const ohne = await lies(see, unten);
                weg = mit.map((v, c) => ((v - ohne[c]) / R[c]) * 0.18);
            }
            const [lw, lk] = [window.__lab(welt), window.__lab(weg)];
            return { art: opts.weg, stufe: "welt-stoff → " + opts.weg, weg: true, karte: { gestalt: lw, karte: lk, verhaeltnis: +(lk.Y / lw.Y).toFixed(3), dL: +(lk.L - lw.L).toFixed(2), dC: +(lk.C - lw.C).toFixed(2) } };
        } finally {
            fp.panoDaten.set(panoAlt);
            fp.panoFlug = false;
            fp.panoTex.needsUpdate = true;
            WL.forEach((u, i) => (u.value = u.value.copy ? u.value.copy(wlAlt[i]) : wlAlt[i]));
            for (const [m, v] of alle) m.visible = v;
            sc.remove(karte, see);
            karte.geometry.dispose();
            karte.material.dispose();
            see.geometry.dispose();
            dl.castShadow = wurf;
            if (luftZurueck) luftZurueck();
            kamZurueck();
            cam.updateMatrixWorld(true);
            rt.dispose();
        }
    })();
}

function laubLichtUrteil(messung, band) {
    band = Object.assign({ glanz: 1.3, labor: 0.1, karte: 0.1, ton: 3 }, band || {});
    const befunde = [];
    const zeilen = [];
    for (const [art, w] of Object.entries((messung?.welt) || {})) {
        if (w?.karte) {
            // DIE KARTE GEGEN IHRE GESTALT (A7): Luma im Band ±`karte`, der Ton (C*ab) höchstens `ton` daneben
            // DIE FERNE JE STUNDE (F6, `paar` fern/nah: Haus L2/L0, Fern-Ring/Boden-Satz) antwortet der Uhr wie die Nähe — gegen ihre Zeile
            // zu Mittag (`<art>@0.5`; der Ton-Abstand skaliert mit der Buntheit der Nähe), der Mittag selbst reist als `mittag` (Lehre 19)
            const mittag = w.paar && /@/.test(art) && !/@0\.5$/.test(art) ? messung.welt[art.replace(/@.*$/, "@0.5")] : null;
            const kC = mittag?.karte?.gestalt && w.karte.gestalt ? w.karte.gestalt.C / mittag.karte.gestalt.C : 1;
            const k = mittag?.karte ? { verhaeltnis: +(w.karte.verhaeltnis / mittag.karte.verhaeltnis).toFixed(3), dL: +(w.karte.dL - mittag.karte.dL).toFixed(2), dC: +(w.karte.dC - mittag.karte.dC * kC).toFixed(2) } : w.karte;
            if (w.paar && !mittag && !/@0\.5$/.test(art)) befunde.push(`FERN ${art}: ohne die Zeile zu Mittag (\`--uhr 0.5,…\`) kein Urteil der Stunde`);
            if (w.paar && /@0\.5$/.test(art)) {
                zeilen.push({ art, stufe: w.stufe, mittag: w.karte.verhaeltnis, dL: w.karte.dL, dC: w.karte.dC });
                continue;
            }
            zeilen.push({ art, stufe: w.stufe, karte: k.verhaeltnis, dL: k.dL, dC: k.dC, mittag: mittag ? mittag.karte.verhaeltnis : undefined });
            if (Math.abs(Math.log(k.verhaeltnis)) > Math.log(1 + band.karte) || Math.abs(k.dC) > band.ton)
                befunde.push(`${w.paar ? "FERN" : w.weg ? "WEG" : "KARTE"} ${art}: ${w.paar ? w.paar + " gegen Mittag" : w.weg ? "Weg/Welt" : "Karte/Gestalt"} (${w.stufe}) Luma ${k.verhaeltnis} (ΔL* ${k.dL}, ΔC* ${k.dC}) — außerhalb ±${band.karte * 100} % / ΔC* ${band.ton}`);
            continue;
        }
        if (!w || w.fehler || !(w.verhaeltnis > 0)) {
            befunde.push(`LAUB-LICHT ${art}: keine Messung (${(w?.fehler) || "kein Laub-Pixel"})`);
            continue;
        }
        const lab = messung.labor && messung.labor[art];
        const lv = lab?.verhaeltnis > 0 ? lab.verhaeltnis : null;
        // Das Labor misst unter EINEM Licht (Key allein): gegen die Welt-Seite nur unter der Sonne, wo gemessen.
        const ws = w.sonne?.verhaeltnis > 0 ? w.sonne.verhaeltnis : w.verhaeltnis;
        zeilen.push({ art, welt: w.verhaeltnis, weltSonne: ws, labor: lv, gegen: w.gegen.Y, auf: w.auf.Y });
        if (w.verhaeltnis < band.glanz)
            befunde.push(
                `LAUB-LICHT ${art}: Gegenlicht/Auflicht ${w.verhaeltnis} < ${band.glanz} (Luma ${w.gegen.Y} / ${w.auf.Y}, Stoffe ${w.stoffe}) — das Laub leuchtet nicht`
            );
        if (lv != null && Math.abs(ws / lv - 1) > band.labor)
            befunde.push(
                `LAUB-LICHT ${art}: Welt ${ws} gegen Labor ${lv} (nur Sonne) — mehr als ±${band.labor * 100} %`
            );
    }
    if (!zeilen.length && !befunde.length) befunde.push("LAUB-LICHT: keine Art gemessen");
    return { urteil: befunde.length ? "ROT" : "GRUEN", befunde, zeilen };
}

// DIE KRONE VON OBEN: die Reflexion einer dichten Krone folgt aus dem Blatt, nie aus der Karte. Ein Blatt mit der
// Albedo A und dem Durchlass tau (phyto-core LAUB_LICHT: T = tau · R) streut ω = A · (1 + tau); eine dichte, isotrop streuende
// Blattschicht wirft davon R∞ = (1 − √(1−ω)) / (1 + √(1−ω)) zurück (Zwei-Strom / Kubelka–Munk: Meador & Weaver 1980, J. Atmos.
// Sci. 37:630; Sellers 1985, Int. J. Remote Sens. 6:1335 — die Natur: Nadelwald sichtbar 0,03–0,05, Laubwald 0,04–0,06, wo
// das Blatt R(550) ≈ 0,13 trägt). Das Band reicht vom Nadel- bis zum Laub-Durchlass (`tau` [Nadel, Laub]) über der GEMESSENEN
// Albedo derselben Pixel — eine Krone als EINE besonnte Schale läge bei A · cos θ, um das Zwei- bis Dreifache darüber.
function kronenReflexionSoll(A, tau) {
    const km = (w) => {
        const s = Math.sqrt(Math.max(0, 1 - Math.min(1, w)));
        return (1 - s) / (1 + s);
    };
    return [+km(A * (1 + tau[0])).toFixed(4), +km(A * (1 + tau[1])).toFixed(4)];
}
function kronenObenUrteil(messung) {
    const befunde = [];
    const zeilen = [];
    for (const [art, w] of Object.entries(messung?.welt || {})) {
        const o = w && w.oben;
        if (!o || !(o.R > 0) || !(o.A > 0) || !Array.isArray(o.tau)) {
            befunde.push(
                `KRONE-OBEN ${art}: keine Messung (${(w?.fehler) || "kein Kronen-Pixel, keine Karte oder kein tau"})`
            );
            continue;
        }
        const band = kronenReflexionSoll(o.A, o.tau);
        zeilen.push({ art, R: o.R, A: o.A, band, pixel: o.pixel, sonneGrad: o.sonneGrad });
        if (o.R > band[1] || o.R < band[0])
            befunde.push(
                `KRONE-OBEN ${art}: Reflexion ${o.R} außerhalb [${band.join(", ")}] (Blatt-Albedo ${o.A}, ${o.pixel} px, Stoffe ${w.stoffe}) — ${o.R > band[1] ? "die Krone lichtet als besonnte Schale" : "die Krone schluckt mehr als ihr Blatt"}`
            );
    }
    if (!zeilen.length && !befunde.length) befunde.push("KRONE-OBEN: keine Art gemessen");
    return { urteil: befunde.length ? "ROT" : "GRUEN", befunde, zeilen };
}

// DIE KANTE ALS LINIE (Ferne K2-2): je Rand-Spalte (`kante[x]`: die erste gezeichnete Zeile, über ihr läuft das Gesetz weiter)
// die Stufe |Δ ln Y| zur Zeile darüber und der Struktur-Tensor von ln Y (9 × 4) um sie; `linie` die längste Folge mit Stufe ≥
// `schwelle`, Kohärenz ≥ 0,5, Kante ≤ 10° aus der Waagrechten, Sprung ≤ 2 px. Der Kamm eines Grats davor ist keine Kante.
function kantenLinie(Y, W, H, kante, schwelle, schritt) {
    const ln = (x, y) => Math.log(Y[Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x))] + 1e-4);
    let [lauf, linie, stufe, vor] = [0, 0, 0, {}];
    for (const x of Object.keys(kante).map(Number).sort(aufsteigend)) {
        const [y0, j] = [kante[x], [0, 0, 0, 0]];
        for (let v = y0 - 2; v <= y0 + 1; v++)
            for (let u = x - 4; u <= x + 4; u++) {
                const [gx, gy] = [ln(u + 1, v) - ln(u - 1, v), ln(u, v + 1) - ln(u, v - 1)];
                [j[0], j[1], j[2]] = [j[0] + gx * gx, j[1] + gy * gy, j[2] + gx * gy];
            }
        j[3] = Math.abs(ln(x, y0) - ln(x, y0 - 1));
        const ist = j[3] >= schwelle && (j[0] - j[1]) ** 2 + 4 * j[2] ** 2 >= 0.5 * (j[0] + j[1]) ** 2 && Math.abs(Math.atan2(2 * j[2], j[1] - j[0])) <= Math.PI / 9;
        lauf = !ist ? 0 : vor.ist && x - vor.x === schritt && Math.abs(y0 - vor.y) <= 2 ? lauf + schritt : schritt;
        [linie, stufe, vor] = [Math.max(linie, lauf), Math.max(stufe, j[3]), { x, y: y0, ist }];
    }
    return { linie, stufe: +stufe.toFixed(4) };
}

// DIE AUFLÖSUNG DES BILDS (w25-ferne-licht): ein Durchlass je Kanal (l − S)/(l0 − S) ist so genau, wie die 8-bit-Stufen zwischen
// L0 und S ihn tragen — die Wache zählt Stufen der Kanäle `kanaele` am Pixel `i` (≥ 12), nie lineare Einheiten. Bis dahin forderte
// das Paar Rot/Blau 0,05 · Blende linear: am Morgen (Sonne 7°, In-Streuung 0,03–0,06) verwarf es Paare mit 18–34 Stufen und jede
// Sicht abseits der Sonne stand ungemessen (0 Paare, T/T_soll je Kanal 0,92–1,03), im Hellen nahm es 9 Stufen (Radeon 77265b04).
function luftAufgeloest(L0, S, i, kanaele) {
    return kanaele.every((c) => Math.abs(L0[i + c] - S[i + c]) >= 12);
}

// DER TON DES BANDS (w25-ferne-licht-6, K1-2 FARBTON): der Abstand der Farbtöne zwischen dem Mittel der Pixel mit Luft und dem
// Mittel der In-Streuung über das Band (`paare` je Pixel [L, S], linear), nie der Median der Töne je Pixel. Die In-Streuung trägt
// bei 8 km 4–13 Stufen Buntheit (8 bit): eine Stufe dreht den Ton eines Pixels um 5–15°, der Median der Beträge sitzt darum über
// der Wahrheit (Selbsttest: Wahrheit 7,14°, je Pixel 20°, das Band 6,07°); das Mittel über das Band löst unter der Stufe auf.
// Genesis 8 km, Uhr 0,5, swiftshader: je Pixel 6 · 10,23 · 2,7 · 7,5° → Band 5,71 · 8,94 · 2,78 · 6,76°, zwei Läufe gleich.
function farbTon([r, g, b]) {
    const [hi, d] = [Math.max(r, g, b), Math.max(r, g, b) - Math.min(r, g, b)];
    return d > 0 ? 60 * (hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4) : 0;
}
function tonDesBands(paare) {
    const [l, s] = [0, 1].map((k) => farbTon([0, 1, 2].map((i) => paare.reduce((a, p) => a + p[k][i], 0))));
    return paare.length ? +Math.min(Math.abs(l - s), 360 - Math.abs(l - s)).toFixed(2) : null;
}

// DIE LUFT IM BILD (ferne-luft, Meisterkarte Ferne K1 + K2): vom Hügel je Uhr vier Azimute ab der Sonne, je drei
// Schüsse aus dem Ausgabe-Pfad — Luft (L), β 0 (L0), β 1 (S) —, linear; je Pixel T = (L − S)/(L0 − S) je Kanal gegen die externe
// Referenz längs des Strahls zum Gelände-Gesetz (Bänder nur, wo die Szenen-Tiefe ihn bestätigt); der Rand je Spalte das fernste
// Pixel, die Kante `kantenLinie`. Misst eine Sicht kein Band (zur tiefen Sonne liegt die In-Streuung in der Kompression), schießt
// sie mit Blende 1/4 nach; der Bloom ruht, seine Schwelle bricht die Linearität (zur Sonne 7° hob er T bei 8 km um 70 %).
// DIE SICHT IM WETTER (Ferne K5): `o.wetter` ist das Wort des Spielers für die Bühne; je Sicht die Sichtweite am Bezugsniveau
// −ln(kontrast)/β je Pixel der Szene mit T_grün in 0,05…0,95 (β = −ln T / (g·d·Spektrum grün)), der Median. Der Sturm ist dunkel
// (Mittag: In-Streuung sRGB ≈ 20): seine Sicht schießt mit Blende 16 (linear, T ist ein Verhältnis), blickt 8° hinab (die Bänder
// 0,4–1,5 km) und verlangt ≥ 12 Stufen zwischen L0 und S im grünen Kanal.
function luftTiefe(o) {
    return (async () => {
        const T = window.THREE;
        const cam = st.camera;
        const U = st.luft.U;
        const R = o.ref;
        const W = 480;
        const H = 270;
        const fov0 = cam.fov;
        if (st.renderer.toneMapping !== T.CustomToneMapping) throw new Error("__luftTiefe: die Rückrechnung kennt nur die Tonkurve der Welt (welt-licht tonKurve)");
        st.renderer.setAnimationLoop(null);
        window.__buehne(o.wetter && { wetter: o.wetter });
        const PU = st.postProcessingUniforms;
        const bloom0 = PU.bloomStrength.value;
        PU.bloomStrength.value = 0;
        const gesetz = (x, z) => r._terrainMacroSurfaceY(x, z, false);
        const gx = st.playerMesh.position.x;
        const gz = st.playerMesh.position.z;
        const gy = gesetz(gx, gz) + o.augeM;
        const Hs = R.skalenHoeheM;
        const roh = (u8, i) => {
            const c = [srgbLin(u8[i]), srgbLin(u8[i + 1]), srgbLin(u8[i + 2])];
            const m = Math.min(...c);
            const mi = m >= 0.04 ? m + 0.04 : Math.sqrt(m / 6.25);
            return Math.max(...c) > 0.75 ? null : c.map((x) => x + (mi >= 0.08 ? 0.04 : mi - 6.25 * mi * mi));
        };
        const med = (a) => (a.length ? +rang(a.slice().sort(aufsteigend)).toPrecision(4) : null);
        // β des Schusses über dem Anwenden des Himmels; der Feld-Pass wie in der Spiel-Schleife
        let dichte = null;
        const anwenden = r._dayNightApplyLuft;
        r._dayNightApplyLuft = function (...a) {
            anwenden.apply(this, a);
            if (dichte != null) U.beta.value = dichte;
        };
        // DIE BLENDE k ÜBER DER MESSUNG (laub-kante-3): die Kamera des Spiels folgt der Lesung dieses Schusses, k ist ihre Korrektur
        // (`_blendeBestellen({ mal: k })`, die EINE Tür der Welt zum EINEN Schreiber — auch durch die Lesung der Aufnahme). Bis hier
        // umhüllte die Linse den Schreiber (`toneMappingExposure *= blende`) und setzte die Belichtung neben ihm. GEMESSEN (Radeon,
        // Genesis): die feste Hand bei k × der Lesung VOR dem Schuss riss K1-1 (T/T_soll 0,50–0,79) und K2-1 (0,041 > 0,02), die
        // Korrektur über der Lesung DES Schusses steht wie die Hülle (K1-1, K2-1 GRÜN)
        const schuss = async (b, k) => {
            const alt = U.beta.value;
            r._blendeBestellen({ mal: k });
            if (b != null) U.beta.value = dichte = b;
            if (st.fernRing) r._tickFeldPass(st.fernRing);
            try {
                return (await window.__ausgabeAufnahme(W, H, 1, { satz: "messung" })).u8;
            } finally {
                dichte = null;
                U.beta.value = alt;
                r._blendeBestellen(null);
            }
        };
        const blick = (az) => {
            cam.fov = 16;
            cam.updateProjectionMatrix();
            cam.position.set(gx, gy, gz);
            cam.lookAt(gx + Math.sin(az) * 1e3, gy - (o.wetter ? 140 : 44), gz - Math.cos(az) * 1e3);
            cam.updateMatrixWorld(true);
        };
        const s = new T.Vector3();
        const q = new T.Vector3();
        const unter = (t) => gy + s.y * t < gesetz(gx + s.x * t, gz + s.z * t);
        // JE STRAHL EIN MARSCH (w4-stationen-schnell-a, 31.10.): der Weg zum Gelände-Gesetz hängt nur an der Richtung des Strahls
        // (`maersche`, bitgenau), nie am Schuss — bis dahin marschierte die Nachsicht mit Blende 1/4 denselben Blick ein zweites Mal
        // (bis 2,6 Mio. Rufe des Gesetzes je Sicht, lokal 1,50 Mio. davon für die Strahlen in den Himmel); Schritte und Halbierung dieselben
        const maersche = new Map();
        // JE SPALTE VON UNTEN (w22-ferne-heil): die Strahlen einer Spalte liegen in EINER lotrechten Ebene (die Neigung des Blicks
        // dreht sie über die Spalte um höchstens 0,1°, zwischen zwei gemessenen Zeilen 0,7 m auf 60 km) — der höhere liegt bei jedem
        // Schritt über dem tieferen: er taucht frühestens am Schritt ins Gesetz, an dem der tiefere tauchte (`vor`, [a, t] vor der
        // Halbierung), und verfehlt es, wo der tiefere es verfehlte. Schritte, Halbierung und Weg dieselben; bis dahin lief jeder
        // Strahl ab 30 m und jeder in den Himmel 530 Schritte (Station ferne riss den Deckel 90 s, Radeon 5584e669).
        const treffer = (xx, yy, D, vor) => {
            const nx = ((xx + 0.5) / W) * 2 - 1;
            const ny = 1 - ((yy + 0.5) / H) * 2;
            s.set(nx, ny, 1).applyMatrix4(cam.projectionMatrixInverse).applyMatrix4(cam.matrixWorld).sub(cam.position).normalize();
            const schl = s.toArray().join();
            if (!maersche.has(schl)) {
                let [a, t] = vor || [0, 30];
                while (t < 6e4 && !unter(t)) {
                    a = t;
                    t += Math.max(8, t * 0.01);
                }
                const schritt = [a, t];
                for (let k = 0; k < 12 && t < 6e4; k++) {
                    if (unter((a + t) / 2)) t = (a + t) / 2;
                    else a = (a + t) / 2;
                }
                maersche.set(schl, [t, schritt]);
            }
            const [d, schritt] = maersche.get(schl);
            if (d >= 6e4) return null;
            const k = (s.y * d) / Hs;
            const z = D.tiefe[Math.floor(((yy + 0.5) / H) * D.th) * D.tw + Math.floor(((xx + 0.5) / W) * D.tw)];
            const szene = z < 1 && Math.abs(q.set(nx, ny, z).applyMatrix4(D.iv).distanceTo(cam.position) / d - 1) <= 0.15;
            return { d, szene, schritt, g: Math.exp(-(gy - (st.waterLevel || 0)) / Hs) * (Math.abs(k) < 1e-3 ? 1 - k / 2 : (1 - Math.exp(-k)) / k) };
        };
        const bRef = luftBetaRef(R);
        const uhr = (u) => {
            if (r.setTimeOfDay(u, "human") !== true) throw new Error(`__luftTiefe: die Uhr nimmt den Spieler nicht (${u})`);
            const sd = r._sonnenRichtung();
            return { sonne: +((Math.asin(sd.y) * 180) / Math.PI).toFixed(2), az: Math.atan2(sd.x, -sd.z) };
        };
        // die Schwellen L0 − S gehen mit der Blende k
        const sicht = async (az, k) => {
            blick(az);
            const L = await schuss(null, k);
            const D = await window.__spiegelDaten();
            const L0 = await schuss(0, k);
            const S = await schuss(1, k);
            D.iv = new T.Matrix4().fromArray(D.ivp);
            const bd = R.baenderM.map((d) => ({ d, q: [[], [], []], dk: [], dh: [] }));
            const gez = [];
            const fern = {};
            const gesetzOben = {};
            const inS = [[], [], []];
            const sb = [];
            const tr = {};
            for (let xx = 4; xx < W; xx += 8) for (let yy = H - 2, t; yy >= 0 && (t = tr[yy * W + xx] = treffer(xx, yy, D, t?.schritt)); yy -= 2);
            for (let yy = 0; yy < H; yy += 2)
                for (let xx = 4; xx < W; xx += 8) {
                    const t = tr[yy * W + xx];
                    const i = (yy * W + xx) * 4;
                    const l = roh(L, i);
                    const l0 = roh(L0, i);
                    const sa = roh(S, i);
                    if (t && !(xx in gesetzOben)) gesetzOben[xx] = yy;
                    if (!t || !l || !l0 || !sa || Math.abs(luma709(l0) - luma709(sa)) < 0.02 * luma709(sa)) continue;
                    gez.push({ x: xx, d: t.d, C: Math.abs(luma709(l) - luma709(sa)) / luma709(sa) });
                    sa.forEach((x, c) => inS[c].push(x));
                    fern[xx] = Math.max(fern[xx] || 0, t.d);
                    const tc = [0, 1, 2].map((c) => (Math.abs(l0[c] - sa[c]) < 0.02 * k ? null : (l[c] - sa[c]) / (l0[c] - sa[c])));
                    const tg = luftAufgeloest(L0, S, i, [1]) && (l[1] - sa[1]) / (l0[1] - sa[1]);
                    if (t.szene && tg > 0.05 && tg < 0.95) sb.push((-Math.log(R.kontrast) * t.g * t.d * U.spektrum.value.y) / -Math.log(tg));
                    const b = t.szene && bd.find((x) => Math.abs(t.d - x.d) < 0.12 * x.d);
                    if (!b) continue;
                    tc.forEach((x, c) => x != null && b.q[c].push(x / Math.exp(-bRef[c] * t.g * t.d)));
                    if (tc[0] > 0.01 && tc[2] > 0.01 && luftAufgeloest(L0, S, i, [0, 2])) b.dk.push(Math.log(tc[0] / tc[2]) / (t.g * t.d));
                    b.dh.push([l, sa]);
                }
            const rand = med(Object.values(fern));
            const Yd = Float32Array.from({ length: W * H }, (_, p) => luma709([srgbLin(L[p * 4]), srgbLin(L[p * 4 + 1]), srgbLin(L[p * 4 + 2])]));
            // je Spalte die erste Zeile, die die Luft ändert (8 Bit, auch über der Kompression): das Ende der gezeichneten Welt
            const oben = {};
            for (const x in gesetzOben)
                for (let y = 0, i = +x * 4; y < H && !(x in oben); y++, i += W * 4) if (Math.abs(L0[i] - S[i]) + Math.abs(L0[i + 1] - S[i + 1]) + Math.abs(L0[i + 2] - S[i + 2]) > 4) oben[x] = y;
            const kante = Object.fromEntries(Object.keys(oben).filter((x) => gesetzOben[x] < oben[x] - 1).map((x) => [x, oben[x]]));
            const kl = kantenLinie(Yd, W, H, kante, R.kontrast, 8);
            const hfov = (2 * Math.atan(Math.tan((cam.fov * Math.PI) / 360) * cam.aspect) * 180) / Math.PI;
            return {
                kante: { spalten: Object.keys(oben).length, rand: Object.keys(kante).length, linie: +((kl.linie / W) * hfov).toFixed(2), stufe: kl.stufe },
                blende: k,
                baender: bd.map((b) => ({ d: b.d, n: b.dh.length, q: b.q.map(med), dk: med(b.dk), nk: b.dk.length, dh: tonDesBands(b.dh) })),
                himmel: inS[0].length >= R.mindest.n ? inS.map(med) : null,
                rand: { km: +(rand / 1000).toFixed(1), C: med(gez.filter((x) => x.d >= 0.9 * fern[x.x]).map((x) => x.C)) },
                sicht: { m: med(sb), n: sb.length },
            };
        };
        const zeilen = [];
        let weiss = null;
        try {
            for (const u of R.uhren) {
                const so = uhr(u);
                for (let k = 0; k < 4; k++) {
                    const az = so.az + (k * Math.PI) / 2;
                    let z = await sicht(az, o.wetter ? 16 : 1);
                    if (z.baender.every((b) => b.n < R.mindest.n)) z = await sicht(az, 0.25);
                    zeilen.push(Object.assign({ uhr: u, sonne: so.sonne, az: k * 90 }, z));
                }
            }
            // FERNES WEISS bei Sonne 5° (die Uhr in Halbierungen): eine weiße Lambert-Tafel `weiss.m` vor dem Auge, die Sonne im Rücken
            let [a, b] = [0.2, 0.3];
            for (let k = 0; k < 14; k++) [a, b] = uhr((a + b) / 2).sonne < 5 ? [(a + b) / 2, b] : [a, (a + b) / 2];
            const so = uhr(b);
            const az = so.az + Math.PI;
            const [wx, wz] = [gx + Math.sin(az) * R.weiss.m, gz - Math.cos(az) * R.weiss.m];
            const tafel = new T.Mesh(new T.PlaneGeometry(R.weiss.seite, R.weiss.seite), new T.MeshStandardMaterial());
            tafel.position.set(wx, gesetz(wx, wz) + R.weiss.seite, wz);
            st.scene.add(tafel);
            try {
                blick(az);
                tafel.lookAt(cam.position);
                const p = tafel.position.clone().project(cam);
                for (const k of [1, 0.25]) {
                    const c = !weiss && roh(await schuss(null, k), (Math.round(((1 - p.y) / 2) * H) * W + Math.round(((p.x + 1) / 2) * W)) * 4);
                    if (c) weiss = { sonne: so.sonne, blende: k, RB: +(c[0] / c[2]).toFixed(3) };
                }
            } finally {
                st.scene.remove(tafel);
                tafel.geometry.dispose();
                tafel.material.dispose();
            }
        } finally {
            delete r._dayNightApplyLuft;
            r._blendeBestellen(null);
            PU.bloomStrength.value = bloom0;
            cam.fov = fov0;
            cam.updateProjectionMatrix();
            window.__buehne();
        }
        return { gy: Math.round(gy), zeilen, weiss };
    })();
}

// DIE EXTINKTION DER REFERENZ je Kanal (1/m): Rayleigh (Bucholtz) und das Aerosol der klaren Sicht (Koschmieder bei 550 nm)
// nach Ångström (`aerosol`, AERONET) — die Messung (in der Seite), das Urteil und der Selbsttest lesen sie hier.
function luftBetaRef(R) {
    const a = -Math.log(R.kontrast) / R.sichtKlarM - R.rayleigh[1];
    return R.rayleigh.map((x, c) => x + a * (R.aerosol.wellenNm[c] / 550) ** -R.aerosol.angstroem);
}

// DER ABSTAND ZUR TAGESLICHT-ORTSKURVE (w4-ferne-blau): Duv einer linearen sRGB-Farbe (D65) gegen die CIE-Kurve des
// gemessenen Tageslichts (Judd, MacAdam, Wyszecki 1964: y = 2,87x − 3x² − 0,275 in xy) in uv (1960), grüner als die Kurve
// positiv — der Ton (HSV) eines fast weißen Horizonts springt mit jedem Promille, Duv nicht. Der Abstand ist das Lot auf die
// Tangente der Kurve am x der Farbe (gegen die Suche des nächsten Kurvenpunkts gleich auf 4 Stellen); die Zeilen X und
// X+Y+Z der sRGB-Matrix (IEC 61966-2-1), Y ist `luma709`.
function duvTageslicht(c) {
    const uv = (x, y = x * (2.87 - 3 * x) - 0.275) => [4 * x, 6 * y].map((w) => w / (12 * y - 2 * x + 3));
    const S = 0.6443 * c[0] + 1.192 * c[1] + 1.2032 * c[2];
    const x = (0.4124 * c[0] + 0.3576 * c[1] + 0.1805 * c[2]) / S;
    const [u, v] = uv(x, luma709(c) / S), [a, b] = uv(x), [e, f] = uv(x + 1e-3);
    return +(((v - b) * (e - a) - (u - a) * (f - b)) / Math.hypot(e - a, f - b)).toFixed(4);
}

// DAS URTEIL DER LUFT (die Bänder in spec/farbe/luft-referenz.json): K1-1 KOSCHMIEDER, K1-2 JE KANAL (Δβ blau−rot gegen die
// Referenz, grau = 0) · FARBTON, K2-1 KANTE; was die Referenz `offen` nennt, steht OFFEN und hält die Wand nicht. Jede Sicht
// (Uhr × Azimut) misst `mindest`, sonst ROT beim Namen: eine leere Messung ist nie grün.
function luftTiefeUrteil(m, R) {
    const B = R.band;
    const M = R.mindest;
    const liste = [];
    const bR = luftBetaRef(R);
    const dRef = bR[2] - bR[0];
    const gemessen = R.baenderM.map(() => 0);
    for (const u of R.uhren)
        for (const az of [0, 90, 180, 270]) {
            const z = m.zeilen.find((x) => x.uhr === u && x.az === az) || { sonne: "–", baender: [], rand: { km: 0, C: null } };
            const wo = `Uhr ${u} (Sonne ${z.sonne}°) Azimut ${az}°`;
            for (const b of z.baender.filter((x) => x.n >= M.n)) {
                const q = b.q.map((x, c) => (x == null || Math.abs(x - 1) > B.T ? "RGB"[c] + " " + x : "")).filter(Boolean);
                if (u === 0.5) gemessen[R.baenderM.indexOf(b.d)]++;
                // T < 0 kann keine Luft: der Schuss β 1 ist dann nicht die In-Streuung, auf die sie zuläuft — ihre Farbe hängt an β
                // (w22-ferne-heil: der Luftschatten `luftSicht` fiel bei β 1 unter seine Klemme, T/T_soll bis −7,98)
                if (u === 0.5 && q.length)
                    liste.push(`K1-1 KOSCHMIEDER ${wo} ${b.d / 1000} km: T/T_soll ${q.join(", ")} außerhalb ±${B.T * 100} %${Math.min(...b.q) < 0 ? " · T < 0: luftSicht hängt an β" : ""}`);
                if (b.d === 8000 && !(b.dh <= B.dh)) liste.push(`K1-2 FARBTON ${wo} 8 km: ${b.dh}° von der In-Streuung > ${B.dh}°`);
            }
            const fern = z.baender.filter((b) => b.d >= 2000 && b.nk > 0);
            const nk = fern.reduce((a, b) => a + b.nk, 0);
            // inverse Varianz: der Fehler von dk fällt mit d, die Band-Mediane wiegen nk·d²
            const w = fern.reduce((a, b) => a + b.nk * b.d * b.d, 0);
            const v = +(fern.reduce((a, b) => a + b.dk * b.nk * b.d * b.d, 0) / w / dRef).toFixed(2);
            if (nk < M.nk) liste.push(`K1-2 JE KANAL ${wo} ab 2 km: ungemessen (${nk} Paare < ${M.nk})`);
            else if (!(v >= B.kanal[0] && v <= B.kanal[1])) liste.push(`K1-2 JE KANAL ${wo} ab 2 km: Δβ blau−rot ${v} × Referenz (grau = 0, ${nk} Paare)`);
            if (u === 0.5 && !(z.rand.C != null && z.rand.C <= B.rand))
                liste.push(`K2-1 KANTE ${wo}: Restkontrast ${z.rand.C == null ? "ungemessen" : z.rand.C} am Rand ${z.rand.km} km > ${B.rand}`);
        }
    gemessen.forEach((n, i) => {
        if (n < M.azimute) liste.push(`K1-1 KOSCHMIEDER Uhr 0.5 ${R.baenderM[i] / 1000} km: in ${n} von 4 Azimuten gemessen (< ${M.azimute})`);
    });
    // der Himmel am Horizont (die In-Streuung, linear) zu Mittag gegen den Ton der Referenz; die Sonnenseite: Y der In-Streuung
    // zur Sonne / gegen sie je Uhr; das ferne Weiß bei Sonne 5°
    const Y = (c) => c && luma709(c);
    for (const z of m.zeilen.filter((x) => x.uhr === 0.5)) {
        const [r, g, b] = z.himmel || [0, 0, 0];
        const h = b > Math.min(r, g) && b >= Math.max(r, g) ? +farbTon([r, g, b]).toFixed(1) : null;
        if (!(Math.abs(h - R.himmel.ton) <= B.himmelTon))
            liste.push(`K1-2 HIMMEL Azimut ${z.az}°: Ton der In-Streuung ${h == null ? "nicht blau " + z.himmel : h + "°"} statt ${R.himmel.ton}° ±${B.himmelTon} (Duv ${duvTageslicht([r, g, b])})`);
    }
    for (const u of R.uhren) {
        const h = [0, 180].map((az) => Y((m.zeilen.find((x) => x.uhr === u && x.az === az) || {}).himmel));
        const s = h[1] > 0 ? +(h[0] / h[1]).toFixed(3) : null;
        if (!(s >= B.seite)) liste.push(`K1-2 SONNENSEITE Uhr ${u}: Y der In-Streuung zur Sonne / gegen sie ${s} < ${B.seite}`);
    }
    if (!(m.weiss?.RB >= B.weissRB)) liste.push(`K1-2 FERNES WEISS bei Sonne 5°: R/B ${JSON.stringify(m.weiss)} < ${B.weissRB}`);
    // K2-2 am Hügel und am Gipfel zu Mittag: keine waagrechte Linie über `band.linie` Grad
    for (const [ort, zs] of [["Hügel", m.zeilen], ["Gipfel", m.gipfel && m.gipfel.zeilen]])
        for (const az of [0, 90, 180, 270]) {
            const k = ((zs || []).find((x) => x.uhr === 0.5 && x.az === az) || {}).kante || { spalten: 0 };
            if (!(k.spalten >= M.spalten && k.linie < B.linie)) liste.push(`K2-2 KANTENLINIE ${ort} Azimut ${az}°: Linie ${k.linie}° Stufe ${k.stufe} (${k.rand}/${k.spalten} Spalten)`);
        }
    const offen = (b) => Object.keys(R.offen || {}).some((k) => b.includes(k));
    const staffel = {};
    for (const k of ["K1-1", "K1-2", "K2-1", "K2-2"]) staffel[k] = liste.some((b) => b.startsWith(k)) ? "ROT" : "GRUEN";
    const befunde = liste.filter((b) => !offen(b));
    return { urteil: befunde.length ? "ROT" : "GRUEN", staffel, befunde, offen: liste.filter(offen) };
}

// DER WETTER-ZUG IM BILD (Licht K5): klar → `o.wort` → klar als Wort des Spielers, je Wort `o.sek` Sekunden der Welt-Uhr im
// echten Takt (`_gameLoopTick`, Schritt TAKT_DECKEL_S) über die Transition des Spiels, bis das Wort steht (ihre Dauer moduliert
// das Gemüt, `_emotionModulate`: Regen → klar 62 s; Deckel 150 s), die Uhr steht. Je Sekunde die Summe der
// Leuchtdichte des Ausgabe-Bilds (linear, Rec. 709), das Wort und der Stand des Übergangs.
function wetterZug(o) {
    return (async () => {
        const dt = AnazhRealm.TAKT_DECKEL_S;
        const [T0, tag, reihe] = [performance.now(), st.dayLengthMinutes, []];
        let k = 0;
        st.renderer.setAnimationLoop(null);
        window.__buehne();
        st.dayLengthMinutes = 1e9;
        try {
            for (const [wort, sek] of [["sunny", 5], [o.wort, o.sek], ["sunny", o.sek]]) {
                if (window.__wetterSetzen(wort, true) !== wort) throw new Error(`__wetterZug: das Wort gilt nicht (${wort})`);
                for (let s = 0; s < 150 && (s < sek || st.weatherTransition); s++) {
                    for (let i = 0; i < 1 / dt; i++) r._gameLoopTick(T0 + ++k * dt * 1000);
                    const u8 = (await window.__ausgabeAufnahme(160, 90, 1, { satz: "messung" })).u8;
                    const wt = st.weatherTransition;
                    const Y = u8.reduce((a, v, i) => a + (i % 4 < 3 && [0.2126, 0.7152, 0.0722][i % 4] * srgbLin(v)), 0);
                    reihe.push({ t: st.spielZeit, wetter: st.weather, zug: wt ? wt.progress : 1, Y });
                }
            }
        } finally {
            st.dayLengthMinutes = tag;
            window.__buehne();
        }
        return { reihe };
    })();
}

// DIE URTEILE DES WETTERS (spec/farbe/luft-referenz.json `wetter`): die Sicht — der Median der Sichten mit `mindest.n` Pixeln
// über ≥ `mindest.azimute` Azimute gegen `sichtSturmM` ± `band`; der Zug — der größte Sprung |log2 Y_k/Y_k−1| je Sekunde der
// Welt-Uhr ≤ `zugEvS`, und jedes Wort stand am Ende seiner Phase (sonst misst die Reihe keinen Übergang).
function wetterLuftUrteil(m, R) {
    const s = (m.zeilen || []).filter((z) => z.sicht.n >= R.mindest.n).map((z) => z.sicht.m).sort(aufsteigend);
    const ist = s.length >= R.mindest.azimute ? rang(s) : null;
    const x = m.reihe || [];
    const d = x.slice(1).map((y, i) => ({ ...y, d: Math.abs(Math.log2(y.Y / x[i].Y)) / (y.t - x[i].t) }));
    const sprung = d.reduce((a, b) => (b.d <= a.d ? a : b), d[0]);
    const gezogen = x.some((y) => y.wetter === m.wort && y.zug === 1) && x.length > 2 && x.at(-1).wetter === "sunny" && x.at(-1).zug === 1;
    return {
        sicht: { gruen: Math.abs(ist / R.wetter.sichtSturmM - 1) <= R.wetter.band, ist, n: s.length },
        zug: { gruen: gezogen && sprung.d <= R.wetter.zugEvS, sprung, gezogen },
    };
}

function luftTiefeSelbsttest(R) {
    const ref = luftBetaRef(R);
    const sichten = (dk, C, n = 50, linie = 0, seite = 1.3, himmel = [0.7, 0.79, 1], q = [1, 1, 1]) =>
        R.uhren.flatMap((uhr) =>
            [0, 90, 180, 270].map((az) => ({
                uhr,
                sonne: 60,
                az,
                rand: { km: 20, C },
                kante: { spalten: n, rand: n, linie, stufe: 0.01 },
                himmel: n ? himmel.map((x) => (az ? x : seite * x)) : null,
                baender: R.baenderM.map((d) => ({ d, n, q, dk, nk: n, dh: 5 })),
            }))
        );
    const urteil = (zeilen, gipfel = zeilen, weiss = { RB: 1.5 }) => luftTiefeUrteil({ zeilen, gipfel: { zeilen: gipfel }, weiss }, Object.assign({}, R, { offen: {} }));
    const leer = urteil(sichten(null, null, 0)).staffel;
    const k = ref[2] - ref[0];
    // das Bild einer Welt-Kante: Himmel 0,5 über einer Stufe `c` ab Zeile 100 (`zacke`: je zweite Spalte 8 px tiefer)
    const bild = (c, zacke) => {
        const kante = {};
        for (let x = 4; x < 480; x += 8) kante[x] = 100 + (zacke ? (x >> 3) % 2 : 0) * 8;
        return kantenLinie(Float32Array.from({ length: 129600 }, (_, p) => (p / 480 >= kante[(p % 480 & ~7) + 4] ? 0.5 - c / 2 : 0.5)), 480, 270, kante, R.kontrast, 8).linie;
    };
    return [
        urteil(sichten(k, 0.005)).urteil === "GRUEN" || "die Referenz selbst ist ROT",
        urteil(sichten(0, 0.005)).befunde.join().includes("JE KANAL") || "ein grauer β ist nicht ROT",
        urteil(sichten(k, 0.21)).staffel["K2-1"] === "ROT" || "die Kante 21 % ist nicht ROT",
        urteil(sichten(k, 0.005, 50, R.band.linie)).staffel["K2-2"] === "ROT" || "eine Linie an der Schwelle ist nicht ROT",
        urteil(sichten(k, 0.005), []).staffel["K2-2"] === "ROT" || "ein fehlender Gipfel ist nicht ROT",
        urteil(sichten(k, 0.005, 50, 0, 1.15)).befunde.join().includes("SONNENSEITE") || "die Sonnenseite 1,15 ist nicht ROT",
        urteil(sichten(k, 0.005, 50, 0, 1.3, [0.39, 0.45, 0.39])).befunde.some((b) => /HIMMEL.*\(Duv 0\.008\)/.test(b)) || "ein grüner Horizont ist nicht ROT",
        urteil(sichten(k, 0.005), undefined, null).befunde.join().includes("FERNES WEISS") || "ein ungemessenes fernes Weiß ist nicht ROT",
        (bild(0.05) >= 400 && bild(0.01) === 0 && bild(0.05, true) <= 8) || `Linie bei Stufe 5 % ${bild(0.05)} px, 1 % ${bild(0.01)}, Zacken ${bild(0.05, true)}`,
        (leer["K1-1"] === "ROT" && leer["K1-2"] === "ROT" && leer["K2-1"] === "ROT" && leer["K2-2"] === "ROT") || "eine leere Messung ist nicht ROT",
        urteil([]).urteil === "ROT" || "eine Messung ohne Sicht ist nicht ROT",
        // DER TON DES BANDS ist deterministisch: 200 Pixel einer fast grauen In-Streuung (6 Stufen Buntheit, wie bei 8 km zur Sonne)
        // mit einem Hauch Gelb, je Pixel ±1 Stufe Rauschen auf 8 bit gerundet — das Mittel trifft den Ton der Wahrheit (7,1°) auf 2°,
        // der Median der Töne je Pixel (die Mutante der alten Linse, `tonDesBands` je Paar) liegt 13° darüber: er verzerrte nach OBEN
        ((s = 11, L = [1524, 1532, 1545], S = [1500, 1530, 1560]) => {
            const px = Array.from({ length: 200 }, () => [L, S].map((c) => c.map((v) => Math.round(v / 10 + (s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 31 - 1))));
            const [band, je] = [tonDesBands(px), px.map((p) => tonDesBands([p])).sort(aufsteigend)[100]];
            return (Math.abs(band - tonDesBands([[L, S]])) <= 2 && je > 17) || `Ton des Bands ${band}° (Wahrheit 7,14°), je Pixel ${je}°`;
        })(),
        // die Auflösung je Pixel in Stufen (L0 gegen S, 8 bit): das Paar am Morgen (Rot 24, Blau 19 Stufen; linear 0,029/0,021 unter
        // der alten Wache 0,05) trägt, das Rauschen (4 Stufen) und das helle Paar (9 Stufen, linear 0,057 über ihr) nie
        ...[[[38, 32, 21], [62, 54, 40], 1], [[120, 121, 119], [124, 123, 126]], [[191, 191, 191], [200, 200, 200]]].map(
            ([a, b, g]) => luftAufgeloest(a, b, 0, [0, 2]) === !!g || `Stufen ${a} gegen ${b}`
        ),
        ...[[1500, 4, true], [1800, 4, false], [1500, 2, false]].map(([m, n, g]) =>
            wetterLuftUrteil({ zeilen: Array(n).fill({ sicht: { m, n: 50 } }) }, R).sicht.gruen === g || `Sicht ${m} m × ${n} nicht ${g}`),
        ...[[0.05, "rainy", true], [0.5, "rainy", false], [0.05, "sunny", false]].map(([e, w, g]) =>
            wetterLuftUrteil({ wort: "rainy", reihe: [0, 1, 2, 3].map((t) => ({ t, Y: 2 ** (-e * t), wetter: t === 2 ? w : "sunny", zug: 1 })) }, R).zug.gruen === g || `Zug ${e} EV/s ${w} nicht ${g}`),
    ].filter((x) => x !== true);
}

// DIE EICHUNG DER TONKURVE (Lehre 21, F1): die Kurven von three (r184 TSL, r128 GLSL gleich) auf einem GRAUEN Eingang
// (Belichtung × Leuchtdichte; die Farb-Matrizen von ACES halten Grau). `kartenEichung(kurve, ev)` ist das k·L, das die 18-%-Karte
// auf Mittelgrau + ev EV legt: kurve(k·L / 2^ev) = 0,18 — die Labore auf + 1 EV (die Albedo-Tafel), die Welt auf den Anker
// des Mittags (ev 0, licht.K1). Eine Kurve ohne Zeile hat keine Eichung (null) — die Linse nennt sie.
const TONKURVE_GRAU = {
    ACESFilmicToneMapping: (v) => {
        const x = v / 0.6;
        return Math.min(1, (x * (x + 0.0245786) - 0.000090537) / (x * (0.983729 * x + 0.432951) + 0.238081));
    },
    NeutralToneMapping: (v) => {
        const c = v - (v < 0.08 ? v - 6.25 * v * v : 0.04);
        return c < 0.76 ? c : 1 - (0.24 * 0.24) / (c + 0.24 - 0.76);
    },
};
// die Tonkurve der Welt (welt-licht `tonKurve`, der Platz CustomToneMapping): am Grau Khronos Neutral — ihre Grenze der
// Entsättigung wirkt nur an der Farbe
TONKURVE_GRAU.CustomToneMapping = TONKURVE_GRAU.NeutralToneMapping;
function kartenEichung(kurve, ev = 1) {
    const f = TONKURVE_GRAU[kurve];
    if (!f) return null;
    let lo = 0;
    let hi = 4;
    for (let i = 0; i < 60; i++) {
        const m = (lo + hi) / 2;
        if (f(m) < 0.18) lo = m;
        else hi = m;
    }
    return lo * 2 ** ev;
}

// DIE NÄSSE IM BILD (wetter.K2): eine Pose unter der Bühne klar · Regen frisch · Regen 10 min (`naesse: 600`); je Rasterpunkt
// nass/frisch trennt die Nässe vom Licht, nass gegen nass ohne Regen-Sprite zählt die Schlieren je Klasse. Im Dorf trifft der
// Strahl Hülle, Tür-Flügel, jeden anderen Bau mit Decke (`bauTreffer`) oder Boden: „innen" ist, was am Treffer unter dem Dach-Pool des Wirts liegt (`unterDach`, dieselbe
// Regel wie `_offenerHimmel` im Stoff), auf dem Boden mit stehendem Wasser „pfuetze" (`pfuetzeBei`), sonst „aussen"; die Dach-Bauten ohne Hülle (`NAESSE.dachArten`) im Umkreis 24 m prüfen
// den Pool an ihrer Mitte. `haus`: nur die Schwelle, an die der Spieler tritt (die Tür öffnet). DIE DECKE DES WIRTS, NIE EINE
// SCHÄTZUNG (w20-innen-regen): bis hier rechnete die Probe „innen" gegen ihre eigene Decke (die höchste Box mit der halben
// Fläche der größten) — denselben Zwilling, den der Dach-Pool bis w18-innen-licht trug. DAS REGENBILD gilt dem Bild unter offenem
// Himmel („aussen", ohne Treffer der Himmel; ohne Flügel): dort trägt die Sonne das Licht, und die Kamera gleicht nur
// 1 − `BELICHTUNG.steigung` aus — der Regen ist dort dunkler als die Sonne. Unter der Decke hebt dieselbe Kamera im Regen den
// Schatten (`innen.bild`, gemeldet, nie geurteilt); dort urteilt die Nässe je Punkt (`innen.nass`). Bis hier mittelte das
// Regenbild das ganze Bild an der Schwelle, zu 90 % Raum und Flügel: main 5fb21e29 hielt 0,951 nur, weil die Platten-Decke
// des haus_griechisch (±3,92 × ±3,42 m) 8 cm vor der Außenwand endete und die Gefache innen im Regen nass wurden (swiftshader,
// EINE Welt: 41 % des Bilds, 5 716 von 13 141 Innen-Punkten, der Median blieb 1); mit den Decken des Gesetzbuchs (±4 × ±3,5)
// stand der Raum trocken (0 von 13 289) und das Bild bei 1,025 (GTX vp-0711b).
function naesseSicht(o) {
    return (async () => {
        const T = window.THREE;
        const cam = st.camera;
        const p = st.playerMesh.position;
        const U = r._ensureAtmoUniforms();
        const unterDach = (x, y, z) => (U.dachLage || []).some((L, i) => {
            const [l, m] = [L.value, U.dachMass[i].value];
            return Math.abs((x - l.x) * l.z - (z - l.y) * l.w) < m.x && Math.abs((x - l.x) * l.w + (z - l.y) * l.z) < m.y && y < m.z;
        });
        const ab = (a) => Math.hypot(a.position.x - p.x, a.position.z - p.z);
        // DIE DACH-BAUTEN OHNE HÜLLE (`NAESSE.dachArten`): `dach: "ziel"` nennt den nächsten, `dach: "pruefen"` prüft jeden im
        // Umkreis 24 m am Dach-Pool an seiner Mitte (am Boden)
        if (o.dach) {
            const arten = (AnazhRealm.NAESSE || {}).dachArten || [];
            const bauten = st.architectures.filter((a) => {
                const pr = !a._hausHuelle && a.position && r._foundryPresetForEntry(a);
                const rec = pr && r._foundry.recipes[pr];
                return rec && (arten.includes(pr) || arten.includes(rec.kind));
            }).sort((a, b) => ab(a) - ab(b));
            if (o.dach === "ziel") return { ziel: bauten.length ? [bauten[0].position.x, bauten[0].position.z] : null };
            const nah = bauten.filter((a) => ab(a) < 24);
            const trocken = nah.filter((a) => unterDach(a.position.x, r._terrainMacroSurfaceY(a.position.x, a.position.z, false) + 0.2, a.position.z));
            return { n: nah.length, trocken: trocken.length, arten: [...new Set(nah.map((a) => a.type))] };
        }
        const e = o.ort === "dorf" ? st.architectures.filter((a) => a._hausHuelle && a.tuer).sort((a, b) => ab(a) - ab(b))[0] : null;
        if (o.ort === "dorf" && !e) throw new Error("NÄSSE: kein Haus mit Hülle und Tür am Ort");
        const k = e ? e._hausHuelleSkala || 1 : 1;
        const [co, si] = e ? [Math.cos(e.rotationY || 0), Math.sin(e.rotationY || 0)] : [1, 0];
        // DER RAHMEN DER HÜLLE: haus-lokal über Lage − 0,5 m, wie die Kollision (`HausBox`) und die Decken des Pools (`_dachTakt`)
        // — bis hier rechnete die Probe über der Lage: ihre Strahlen trafen jede Box der Hülle 0,5 m zu hoch (an der Schwelle des
        // haus_griechisch die Diele bei −3,3 m, gezeichnet die Stufe vor der Wand im Regen: 246 nasse „Innen"-Punkte)
        const welt = (x, y, z) => new T.Vector3(e.position.x + (x * co + z * si) * k, e.position.y - 0.5 + y * k, e.position.z + (z * co - x * si) * k);
        const lokal = (v) => [((v.x - e.position.x) * co - (v.z - e.position.z) * si) / k, (v.y - e.position.y + 0.5) / k, ((v.x - e.position.x) * si + (v.z - e.position.z) * co) / k];
        const festBoxen = (h) => (r.constructor._huelleVon(h, "fest", "naesse") || []).filter((b) => b.art === "box" && b.rolle === "fest");
        const boxen = e ? festBoxen(e._hausHuelle) : [];
        const t = e && e.tuer;
        if (o.haus) return { schwelle: welt(t.x + 1.3, 0, t.z - 0.8).toArray() };
        for (const f of (e?.instSlots || []).map((s) => s.tuer || (st.archInstanceGroups.get(s.key) || {}).tuer).filter((f) => f && Math.abs(f.zf - t.z) < 0.5)) {
            const L = Math.abs(t.x - f.hx);
            const [bx, bz] = [L * Math.cos(f.offen) * Math.sign(t.x - f.hx), Math.abs(L * Math.sin(f.offen))];
            for (const sz of [1, -1]) boxen.push({ tuer: true, c: [f.hx + bx / 2, t.y + t.h / 2, f.zf + (sz * bz) / 2], h: [Math.abs(bx) / 2 + 0.04, t.h / 2, bz / 2 + 0.04] });
        }
        st.renderer.setAnimationLoop(null);
        if (e) {
            // die Pose der Probe seit naesse (im Rahmen der Hülle: das Auge 2 m über der Schwelle, 1 m im Raum)
            cam.position.copy(welt(t.x, t.y + 2, t.z + 1));
            cam.lookAt(welt(t.x, t.y - 0.3, t.z - 2.5));
            cam.updateMatrixWorld(true);
        }
        // das Raster der Zeichenfläche (die Werkbank, `page.setViewport` 640 × 360), ungefiltert: im halben Raster mittelte der
        // Box-Filter vier Pixel, und eine Schliere hob kaum einen Punkt über die Schwelle (Dorf-Haus, Radeon: draußen 8 von 57 600)
        const W = 640;
        const H = 360;
        const schuss = async (wetter, naesse) => {
            window.__buehne({ wetter, naesse });
            return (await window.__ausgabeAufnahme(W, H, 1, { satz: "messung" })).u8;
        };
        const klar = await schuss("sunny", 1e6);
        await schuss("rainy", 0); // der Regen-Himmel schwingt ein (sein erster Schuss 19–33 % dunkler)
        const frisch = await schuss("rainy", 0);
        const nass = await schuss("rainy", 600);
        const sprite = r._rainSystem && r._rainSystem.mesh;
        if (sprite) sprite.layers.disable(0);
        // ohne Sprite in DERSELBEN Nässe: `naesse` sind Sekunden Regen ab dem Stand (`_naesseTakt`) — mit 600 trug der Vergleich
        // 20 statt 10 min (0,992 gegen 0,909), und die helle nasse Schwelle des Dorf-Hauses zählte 15 Punkte als Regen innen
        const ohne = await schuss("rainy", 0);
        if (sprite) sprite.layers.enable(0);
        const strahl = new T.Vector3();
        // DER STRAHL TRIFFT JEDEN BAU MIT DECKE (w27-ort-pose): neben dem gemessenen Haus jede Hülle und jeden Dach-Kasten
        // (`_dachKasten`), die der Pool kennt, je in ihrem Rahmen (Lage, Gier, Skala; die Hülle über Lage − 0,5 m, der Kasten über
        // Lage + dy wie `_dachTakt`) — die Entfernung des nächsten Treffers bis `best`. Am Haus am Markt sah die Probe durch die
        // offene Tür die Wand des Nachbarn; ihr Strahl ging durch sie hindurch in seinen Grundriss, unter seine Decke („innen"),
        // und die nasse Außenwand zählte als Nässe unter dem Dach (GTX 1050, 9374df33: 296 Punkte am Fuß der Wand gegenüber,
        // Anteil 0,022, 7 Schlieren „innen"; ohne die 3 153 Leiber der Bewohner dieselben Zahlen). Je Bau eine Kugel um seine
        // Kästen: ein Strahl, der sie verfehlt, prüft ihre Kästen nicht
        const bauten = !e ? [] : st.architectures.flatMap((q) => {
            if (q === e || !q.position || Math.hypot(q.position.x - cam.position.x, q.position.z - cam.position.z) > 80) return [];
            const fest = q._hausHuelle && festBoxen(q._hausHuelle);
            const K = !q._hausHuelle && q._dachKasten;
            const [kq, oy, kaesten] = fest && fest.length ? [q._hausHuelleSkala || 1, q.position.y - 0.5, fest] : K ? [K.k, q.position.y + K.dy, [K]] : [];
            if (!kaesten) return [];
            const [c, s] = [Math.cos(q.rotationY || 0), Math.sin(q.rotationY || 0)];
            const lok = (v) => [((v.x - q.position.x) * c - (v.z - q.position.z) * s) / kq, (v.y - oy) / kq, ((v.x - q.position.x) * s + (v.z - q.position.z) * c) / kq];
            const R = kq * Math.max(...kaesten.map((b) => Math.hypot(Math.abs(b.c[0]) + b.h[0], Math.abs(b.c[1]) + b.h[1], Math.abs(b.c[2]) + b.h[2])));
            return [{ mitte: new T.Vector3(q.position.x, oy, q.position.z), R, lok, kaesten }];
        });
        const bauTreffer = (best) => {
            for (const B of bauten) {
                const m = B.mitte.clone().sub(cam.position);
                const tc = m.dot(strahl);
                if (tc < -B.R || tc > best + B.R || m.lengthSq() - tc * tc > B.R * B.R) continue;
                const a = B.lok(cam.position);
                const d = B.lok(cam.position.clone().add(strahl)).map((v, i) => v - a[i]);
                for (const b of B.kaesten) {
                    let t0 = 0;
                    let t1 = best;
                    for (let i = 0; i < 3 && t0 <= t1; i++) {
                        const u = (b.c[i] - b.h[i] - a[i]) / d[i];
                        const v = (b.c[i] + b.h[i] - a[i]) / d[i];
                        t0 = Math.max(t0, Math.min(u, v));
                        t1 = Math.min(t1, Math.max(u, v));
                    }
                    if (t0 <= t1 && t0 > 0.05) best = t0;
                }
            }
            return best;
        };
        // DIE PFÜTZE AM TREFFER (w27-ort-pose): auf dem Boden steht der Regen in den Mulden des Gesetzes als Pfütze (gelaende-core
        // `muldeEcken` am Treffer wie der Boden-Stoff, `_pfuetzeGesetz` in Zahlen mit dem Film der Welt; nah 1, der Strahl endet vor
        // `PFUETZE.fernM`) — ihre Deckung 0 … 1. Ein Punkt mit Pfütze ist keine Nässe poröser Fläche: unter der Pfütze ist der Boden
        // ganz getränkt, ihr Spiegel ist Wasser. Am Haus am Markt lagen 2 029 der 3 837 Boden-Punkte vor der Tür in einer Pfütze
        // (Median nass/frisch 0,351), der benetzte Boden ohne sie bei 0,507 — gemischt hieß das Urteil „porös draußen 0,498"
        const mulden = new Map();
        const zahl = { k: (n) => n, mul: (a, b) => a * b, sub: (a, b) => a - b, max: Math.max, klemm: (v) => Math.min(1, Math.max(0, v)), ecke: (v) => v };
        const pfuetzeBei = (h) => AnazhRealm._pfuetzeGesetz(zahl, globalThis.__gelaendeCore.muldeEcken(r._gelaende(), [h.x, h.y, h.z], 1, 0, mulden)[0], st.naesse, 1).deckung;
        // je Rasterpunkt „innen" · „aussen" · „pfuetze" · „fluegel" (der Tür-Flügel und sein Schwenk) · „himmel" (kein Treffer in 40 m; auf
        // der Wiese die obere Bildhälfte)
        const klasse = (x, y) => {
            if (!e) return y > H * 0.55 ? "aussen" : "himmel";
            strahl.set(((x + 0.5) / W) * 2 - 1, 1 - ((y + 0.5) / H) * 2, 1).unproject(cam).sub(cam.position).normalize();
            const a = lokal(cam.position);
            const d = lokal(cam.position.clone().add(strahl)).map((v, i) => v - a[i]);
            let best = 40;
            let flue = false;
            for (const b of boxen) {
                let t0 = 0;
                let t1 = best;
                for (let i = 0; i < 3 && t0 <= t1; i++) {
                    const u = (b.c[i] - b.h[i] - a[i]) / d[i];
                    const v = (b.c[i] + b.h[i] - a[i]) / d[i];
                    t0 = Math.max(t0, Math.min(u, v));
                    t1 = Math.min(t1, Math.max(u, v));
                }
                if (t0 <= t1 && t0 > 0.05) [best, flue] = [t0, !!b.tuer];
            }
            const bau = bauTreffer(best);
            if (bau < best) [best, flue] = [bau, false];
            let boden = false;
            for (let s = 0.3; s < best; s += 0.1 + s * 0.02) {
                const q = cam.position.clone().addScaledVector(strahl, s);
                if (q.y < r._terrainMacroSurfaceY(q.x, q.z, false)) [best, flue, boden] = [s, false, true];
            }
            if (flue) return "fluegel";
            if (best >= 40) return "himmel";
            const h = cam.position.clone().addScaledVector(strahl, best);
            if (unterDach(h.x, h.y, h.z)) return "innen";
            return boden && pfuetzeBei(h) > 0 ? "pfuetze" : "aussen";
        };
        const je = { innen: [], aussen: [], pfuetze: [] };
        const regen = { innen: 0, aussen: 0, pfuetze: 0 };
        // je Klasse die Luma klar · nass ihrer Rasterpunkte: unter offenem Himmel („aussen" und „himmel") das Regenbild, unter der
        // Decke `innen.bild` (auf der Wiese trägt das Raster das ganze Bild: 0,7043 gegen 0,7067 je Pixel, swiftshader)
        const summe = { innen: [0, 0], aussen: [0, 0] };
        for (let y = 1; y < H; y += 2)
            for (let x = 1; x < W; x += 2) {
                const i = (y * W + x) * 4;
                const c = klasse(x, y);
                const s = summe[c === "himmel" || c === "pfuetze" ? "aussen" : c];
                if (!s) continue;
                s[0] += luma709(klar, i);
                s[1] += luma709(nass, i);
                if (!je[c]) continue;
                if (luma709(frisch, i) > 8) je[c].push(luma709(nass, i) / luma709(frisch, i));
                if (Math.abs(luma709(nass, i) - luma709(ohne, i)) > 3) regen[c]++;
            }
        const bild = (s) => +(s[1] / s[0]).toFixed(3);
        const med = (l) => (l.length ? +rang(l.sort(aufsteigend)).toFixed(3) : null);
        const A = { k: (n) => n, mul: (x, y) => x * y, sub: (x, y) => x - y, mix: (x, y, w) => x + (y - x) * w };
        const dicht = AnazhRealm._naesseGesetz(A, 0.4, 0.3, 1, 1);
        // der Glanz: die GGX-Spitze 1/α² (α = Rauheit²) des porösen Bodens (Rauheit 0,8) nass gegen trocken
        const poroes = AnazhRealm._naesseGesetz(A, 0.4, 0.8, 0, 1);
        return {
            ort: o.ort,
            haus: e && e.type,
            naesse: Number.isFinite(st.naesse) ? +st.naesse.toFixed(3) : null,
            // je Innen-Punkt die Nässe: der Anteil der Punkte, die dunkler sind als das Band des Urteils (nass/frisch < 0,95) — der
            // Median allein sah 43 % nasse Gefache nicht
            innen: { n: je.innen.length, verhaeltnis: med(je.innen), nass: +(je.innen.filter((v) => v < 0.95).length / je.innen.length).toFixed(3), bild: bild(summe.innen) },
            aussen: { n: je.aussen.length, verhaeltnis: med(je.aussen) },
            // gemeldet, nie geurteilt: das Wasser der Pfütze (`pfuetzeBei`)
            pfuetze: { n: je.pfuetze.length, verhaeltnis: med(je.pfuetze) },
            dicht: dicht ? +dicht.faktor.toFixed(3) : null,
            glanz: poroes ? +((0.8 / poroes.rauh) ** 4).toFixed(2) : null,
            regen,
            regenbild: bild(summe.aussen),
            png: o.png ? [klar, frisch, nass].map((u8) => __png(u8, W, H)) : undefined,
        };
    })();
}

// DAS URTEIL: draußen 0,5–0,8, innen ±5 % und höchstens 1 % nasse Punkte unter dem Dach (die Kanten des Bilds), 0 Schlieren
// (draußen ≥ 1: die Zählung sieht den Regen), Metall (`_naesseGesetz`) ±5 %, Glanz ≥ 2×, Regenbild unter offenem Himmel ≤ Sonne,
// je Klasse ≥ 100 Punkte; im Dorf jeder Dach-Bau im Umkreis trocken (≥ 1).
function naesseUrteil(welt) {
    const befunde = [];
    const band = (n, wert, lo, hi) => (wert == null || wert < lo || wert > hi) && befunde.push(`${n} ${wert} außerhalb [${lo}, ${hi}]`);
    if (!Object.keys(welt).length) befunde.push("keine Messung");
    for (const [ort, m] of Object.entries(welt)) {
        if (m.fehler) {
            befunde.push(`${ort}: ${m.fehler}`);
            continue;
        }
        for (const c of ort === "dorf" ? ["aussen", "innen"] : ["aussen"])
            if (!(m[c].n >= 100)) befunde.push(`${ort} ${c}: ${m[c].n} Rasterpunkte < 100`);
        band(`${ort} Nässe porös draußen`, m.aussen.verhaeltnis, 0.5, 0.8);
        if (ort === "dorf") band(`${ort} innen unter dem Dach`, m.innen.verhaeltnis, 0.95, 1.05), band(`${ort} nasser Anteil unter dem Dach`, m.innen.nass, 0, 0.01);
        band(`${ort} dicht (Metall)`, m.dicht, 0.95, 1.05);
        band(`${ort} Glanz nass/trocken`, m.glanz, 2, Infinity);
        if (!(m.regen?.aussen >= 1)) befunde.push(`${ort}: keine Schliere draußen — die Regen-Zählung ist blind`);
        if (ort === "dorf" && !(m.regen?.innen === 0)) befunde.push(`${ort}: ${m.regen && m.regen.innen} Regen-Punkte innen`);
        const d = m.dachBauten;
        if (ort === "dorf" && !(d?.n >= 1 && d.trocken === d.n)) befunde.push(`${ort}: Dach-Bauten trocken ${d && d.trocken}/${d && d.n}`);
        if (!(m.regenbild <= 1)) befunde.push(`${ort} Regenbild ${m.regenbild} × so hell wie die Sonne (unter offenem Himmel)`);
    }
    return { urteil: befunde.length ? "ROT" : "GRUEN", befunde };
}

// DAS GESETZ NASSER OBERFLÄCHEN ALS ZAHL (planet.kopplung.wetter-welt#3, ohne Welt): `_naesseGesetz` und `NAESSE` aus dem Stamm
// (`naesseGesetzAusStamm`, die EINE Formel des Stoffs) unter der Zahlen-Algebra — voll nass (w 1, poröser Stoff, kein Metall)
// liegt der Faktor je Albedo im Band von Lekner & Dorf 1988 (die Reihe der Rückwürfe im Film: (1 − r_e)(1 − r_i)/(1 − r_i · a),
// Wasser n 1,333, r_e 0,066 → 0,49 … 0,93 über a 0 … 1, ±3 %), und die Luma porös nass/trocken des Bodens (Albedo 0,094, sRGB)
// liegt in 0,5–0,8. Ein Faktor außerhalb ist ROT beim Namen des Täters (`_naesseGesetz`) mit der Albedo und beiden Zahlen — die
// Albedo zum Quadrat (bis main 9502aa0e) fiel am Boden auf 0,094 statt 0,51.
function naesseGesetzBefunde(gesetz, naesse) {
    const A = { k: (n) => n, mul: (x, y) => x * y, sub: (x, y) => x - y, mix: (x, y, w) => x + (y - x) * w };
    const ri = 1 - (1 - 0.066) / (1.333 * 1.333);
    const ld = (a) => ((1 - 0.066) * (1 - ri)) / (1 - ri * a);
    const enc = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);
    const befunde = [];
    for (const a of [0.02, 0.094, 0.18, 0.3, 0.5, 0.8, 1]) {
        const f = gesetz(A, a, 0.8, 0, 1, null).faktor;
        if (!(Math.abs(f / ld(a) - 1) <= 0.03)) befunde.push(`_naesseGesetz: Albedo ${a} nass × ${+f.toFixed(3)}, Lekner–Dorf ${+ld(a).toFixed(3)}`);
    }
    const boden = gesetz(A, 0.094, 0.8, 0, 1, null).faktor;
    const luma = enc(0.094 * boden) / enc(0.094);
    if (!(luma >= 0.5 && luma <= 0.8)) befunde.push(`_naesseGesetz: Luma porös nass/trocken ${+luma.toFixed(3)} außerhalb [0.5, 0.8]`);
    if (gesetz(A, 0.4, 0.3, 1, 1, null).faktor !== 1) befunde.push("_naesseGesetz: Metall dunkelt nass");
    if (!(naesse && naesse.rueckwuerfe >= 4)) befunde.push("NAESSE.rueckwuerfe fehlt oder < 4");
    return befunde;
}
// `_naesseGesetz` und `NAESSE` aus dem Text des Stamms (scripts/lib/stamm.cjs: das Glied am AST, die Außen-Zeile bis zu ihrem
// Schluss in Spalte 0) → { gesetz(A, …), naesse }
function naesseGesetzAusStamm(root) {
    const stammLib = require("./stamm.cjs");
    const t = stammLib.text(root);
    const g = stammLib.glieder(t).find((x) => x.name === "_naesseGesetz" && x.statisch);
    if (!g) throw new Error("naesseGesetzAusStamm: das Glied _naesseGesetz fehlt im Stamm");
    const a = t.indexOf("AnazhRealm.NAESSE = Object.freeze(");
    const e = t.indexOf("\n});", a);
    if (a < 0 || e < 0) throw new Error("naesseGesetzAusStamm: AnazhRealm.NAESSE fehlt im Stamm");
    const AnazhRealm = {};
    new Function("AnazhRealm", t.slice(a, e + 4))(AnazhRealm);
    const methode = t.slice(g.start, g.ende).replace(/^static\s+/, "");
    const gesetz = new Function("AnazhRealm", `return ({ ${methode} })._naesseGesetz;`)(AnazhRealm);
    return { gesetz, naesse: AnazhRealm.NAESSE };
}

// DER KONTAKT-SCHATTEN (Seiten-Code): ein Pfosten 0,5 × 0,5 × 3 m (das EINE Stoff-Programm) auf der Platte `o.platte` der
// Prüfbühne (spec/pruefbuehne/welt.json saat-s7-platte, 1,4 m dick, Oberkante über jedem Halm: der Boden-Stoff ohne Relief, nie
// die Linse); je Pose (ego 2 m quer, Auge 1,6 m · third 4,5 m, 2,6 m) und Ziel drei Schüsse aus dem Ausgabe-Pfad ohne Bloom: A die
// Welt, B ohne Pfosten, C ohne Sonne. Die Sonnen-Sicht f = (A − C)/(B − C), linear, quer zum Schatten s Meter hinter dem Pfosten,
// je Punkt das Mittel längs der Kante (±2 cm: das Rauschen der gedrehten Vogel-Punkte fällt, die Breite ist die des Bilds nach der
// zeitlichen Auflösung); je Linie zwei Kanten beidseits des Kerns, je Kante die Breite 10–90 % von f oder ihr Grund (`fleck` ·
// `kern` · `rand`). `fuss` (s 0,05–0,3) trägt den Median, `zuwachs` (16 Linien bis 0,4 m vor die Spitze, die Kamera je 2 m) die
// Gerade cm über L = Weg Werfer → Empfänger längs des Lichts (kleinste Quadrate), die Scheibe k / 0,688 (der 10–90-%-Halbschatten
// der Sonnen-Scheibe ist 0,688 ihrer Breite: das Kreis-Segment).
function kontaktSicht(o) {
    return (async () => {
        const [r, T] = [window.anazhRealm, window.THREE];
        const st = r.state;
        const { renderer: rend, camera: cam, scene: sc, directionalLight: dl } = st;
        rend.setAnimationLoop(null);
        window.__buehne({ uhr: o.uhr });
        const PU = st.postProcessingUniforms;
        const [bloom0, I0, fov0, kam0] = [PU.bloomStrength.value, dl.intensity, cam.fov, cam.matrix.clone()];
        // die Krone der Platte: ihre Blocker-Box (das Netz, auf dem der Spieler steht), nie die Spec
        const platte = st.architectures.find((a) => a.id === o.platte);
        if (!platte?.blockerAABBs) return { fehler: `keine Platte „${o.platte}" auf der Bühne` };
        const F = new T.Vector3(platte.position.x, platte.blockerAABBs[0].topY, platte.position.z);
        const S = dl.position.clone().sub(dl.target.position).normalize();
        const d = new T.Vector3(-S.x, 0, -S.z).normalize();
        const b = new T.Vector3(-d.z, 0, d.x);
        const laenge = 3 / Math.tan(Math.asin(Math.max(0.05, S.y)));
        const pf = new T.Mesh(new T.BoxGeometry(0.5, 3.3, 0.5), r._buildToonNodeMaterial({ color: new T.Color(0.4, 0.4, 0.4) }));
        pf.position.set(F.x, F.y + 1.35, F.z);
        pf.rotation.y = Math.atan2(d.x, d.z);
        pf.castShadow = pf.receiveShadow = true;
        pf.frustumCulled = false;
        sc.add(pf);
        st.playerMesh.visible = false;
        PU.bloomStrength.value = 0;
        const { x: W, y: H } = rend.getDrawingBufferSize(new T.Vector2());
        // die Tonkurve zurück: das EINE Photometer (`__photometer`), an den Stufen der Uhr; ein Pixel auf Bild-Weiß trägt kein Maß
        const WL = window.__weltLicht;
        // EINE Aufnahme je Schuss, die Treue einmal je Uhr: der Schuss nach dem ersten Bild ohne Sonne (Kamera, Sonne und
        // Pfosten gewechselt) ein zweites Mal — die zwei Bilder sind Byte für Byte gleich, oder die Linse bricht beim Namen (bis
        // w12-kontakt-zuwachs zwei Aufnahmen je Schuss: 84 Aufnahmen 42,5 s an der Radeon); L nur an den abgetasteten Pixeln
        const aufnahme = async () => (o.u8 = (await window.__ausgabeAufnahme(W, H, 1, { satz: "messung" })).u8);
        let zahl = 0;
        const schuss = async () => {
            const u8 = await aufnahme();
            if (++zahl === 4 && (aus.treueBytes = (await aufnahme()).reduce((n, x, i) => n + (x !== u8[i]), 0))) throw new Error(`die Treue: ${aus.treueBytes} Bytes`);
            const P = window.__photometer(WL, 1, WL.tonStufen().n);
            return (i) => P.szene(srgbLin(u8[4 * i]), srgbLin(u8[4 * i + 1]), srgbLin(u8[4 * i + 2])) / rend.toneMappingExposure;
        };
        const v = new T.Vector3();
        const probe = (L) => {
            const [x, y] = [((v.x + 1) / 2) * W - 0.5, ((1 - v.y) / 2) * H - 0.5];
            const [x0, y0, fx, fy] = [Math.floor(x), Math.floor(y), x % 1, y % 1];
            const g = (i, j) => L((y0 + j) * W + x0 + i);
            return (g(0, 0) * (1 - fx) + g(1, 0) * fx) * (1 - fy) + (g(0, 1) * (1 - fx) + g(1, 1) * fx) * fy;
        };
        const aus = { uhr: o.uhr, sonneGrad: +((Math.asin(S.y) * 180) / Math.PI).toFixed(1), schattenM: +laenge.toFixed(2), posen: {} };
        const ziele = {};
        for (let i = 0; i < 22; i++) {
            const s = i < 6 ? 0.05 * (i + 1) : 0.3 + ((laenge - 0.7) * (i - 5)) / 16;
            if (i < 6 || s > 0.3) (ziele[s < 1 ? 0.25 : Math.floor(s / 2) * 2 + 1.25] ||= []).push(s);
        }
        // je Linie zwei Kanten beidseits des Kerns (h[0] Kern … Rand): gültig mit Kern ≤ 10 %, Rand ≥ 90 %, ohne Fleck; dunkle Flecken
        // (< 1/5 des Sonnen-Anteils) tragen kein f, Lücken bis 3 cm überbrückt die Gerade
        const kanten = (abc) => {
            const sonne = rang(abc.map(([, bb, c]) => bb - c).sort(aufsteigend));
            const f = abc.map(([a, bb, c]) => (bb - c > 0.2 * sonne ? (a - c) / (bb - c) : NaN));
            for (let i = 1, j; i < f.length; i = j + 1) {
                for (j = i; j < f.length && f[j] !== f[j]; j++);
                for (let k = i; k < j && j < f.length && j - i <= 10; k++) f[k] = f[i - 1] + ((f[j] - f[i - 1]) * (k - i + 1)) / (j - i + 1);
            }
            const m3 = f.map((x, i) => [f[i - 1] ?? x, x, f[i + 1] ?? x].sort(aufsteigend)[1]);
            const k = m3.reduce((m, x, i) => (x === x && !(m3[m] <= x) ? i : m), -1);
            return [m3.slice(0, k + 1).reverse(), m3.slice(k)].map((h) =>
                k < 0 || h.some((x) => x !== x) ? "fleck" : !(h[0] <= 0.1) ? "kern" : !(h[h.length - 1] >= 0.9) ? "rand" : (h.filter((x) => x > 0.1 && x < 0.9).length * 3) / 10
            );
        };
        try {
            for (const [pose, ab, hoch] of [
                ["ego", 2, 1.6],
                ["third", 4.5, 2.6],
            ]) {
                const linien = [];
                for (const [z, liste] of Object.entries(ziele)) {
                    const ziel = F.clone().addScaledVector(d, 0.25 + +z);
                    cam.fov = 60;
                    cam.updateProjectionMatrix();
                    cam.position.copy(ziel).addScaledVector(b, ab).setY(F.y + hoch);
                    cam.lookAt(ziel);
                    cam.updateMatrixWorld(true);
                    const A = await schuss();
                    if (o.png && z === "0.25") aus.posen[pose] = { png: __png(o.u8.slice(), W, H) };
                    pf.visible = false;
                    const B = await schuss();
                    pf.visible = true;
                    dl.intensity = 0;
                    const C = await schuss();
                    dl.intensity = I0;
                    for (const s of liste) {
                        const abc = [];
                        for (let u = -0.7; u <= 0.7; u += 0.003)
                            abc.push([A, B, C].map((L) => [-2, -1, 0, 1, 2].reduce((m, e) => (v.copy(F).addScaledVector(d, 0.25 + s + e / 100).addScaledVector(b, u).project(cam), m + probe(L) / 5), 0)));
                        linien.push([s, +((0.25 + s) / Math.hypot(S.x, S.z)).toFixed(2), ...kanten(abc)]);
                    }
                }
                // der Fuß: der Median der gültigen Kanten; der Zuwachs: die Gerade w = a + k · L über alle
                const P = linien.flatMap(([s, L, ...k]) => k.filter((w) => w >= 0).map((w) => [L, w, s]));
                const fu = P.filter((q) => q[2] <= 0.3).map((q) => q[1]).sort(aufsteigend);
                const mi = (i) => P.reduce((s, q) => s + q[i], 0) / P.length;
                const k = P.reduce((s, [L, w]) => s + (L - mi(0)) * (w - mi(1)), 0) / P.reduce((s, [L]) => s + (L - mi(0)) ** 2, 0);
                const Ls = P.map((q) => q[0]);
                Object.assign((aus.posen[pose] ||= {}), {
                    linien,
                    fuss: { halbschattenCm: rang(fu), kanten: fu.length, von: 12 },
                    zuwachs: { scheibeCmJeM: +(k / 0.688).toFixed(3), kanten: P.length, von: 2 * linien.length, wegM: Math.max(...Ls) - Math.min(...Ls) },
                });
            }
        } finally {
            [dl.intensity, PU.bloomStrength.value, cam.fov, st.playerMesh.visible] = [I0, bloom0, fov0, true];
            sc.remove(pf);
            pf.geometry.dispose();
            pf.material.dispose();
            kam0.decompose(cam.position, cam.quaternion, cam.scale);
            cam.updateProjectionMatrix();
            cam.updateMatrixWorld(true);
        }
        return aus;
    })();
}

// DAS URTEIL: am Fuß der Median-Halbschatten ≤ 3 cm in Ego UND Third aus ≥ 6 gültigen Kanten je Pose (Staffel 1); mit
// `zuwachs` (Staffel 2) dazu je Pose der Zuwachs der Scheibe 0,9 ± 0,25 cm je m (tan 0,53°) aus ≥ 75 % gültigen Kanten über
// ≥ 1 m Weg — ein fester Filter-Kern (alle Kanten gleich breit) trägt 0, die Gründe der übrigen stehen je Linie in `linien`.
function kontaktUrteil(m, zuwachs) {
    const befunde = m && !m.fehler ? [] : [m?.fehler || "keine Messung"];
    for (const pose of befunde.length ? [] : ["ego", "third"]) {
        const { fuss: f = { kanten: 0, von: 0 }, zuwachs: z = {} } = m.posen[pose] || {};
        for (const [rot, b] of [
            [!(f.kanten >= 6), `${f.kanten} von ${f.von} Kanten gültig`],
            [!(f.halbschattenCm != null && f.halbschattenCm <= 3), `Halbschatten am Fuß ${f.halbschattenCm} cm`],
            [zuwachs && !(z.kanten >= 0.75 * z.von && z.wegM >= 1), `Zuwachs aus ${z.kanten} von ${z.von} Kanten über ${z.wegM} m`],
            [zuwachs && !(Math.abs(z.scheibeCmJeM - 0.9) <= 0.25), `Zuwachs ${z.scheibeCmJeM} cm je m (Soll 0,9 ± 0,25)`],
        ])
            if (rot) befunde.push(`${pose}: ${b}`);
    }
    return { urteil: befunde.length ? "ROT" : "GRUEN", befunde };
}

function kontaktSelbsttest() {
    const p = (cm, kanten = 12, zu = 0.93, zk = 32) => ({ fuss: { halbschattenCm: cm, kanten, von: 12 }, zuwachs: { scheibeCmJeM: zu, kanten: zk, von: 32, wegM: 8.5 } });
    const U = (posen, z) => kontaktUrteil({ posen }, z).befunde.join();
    return [
        [U({ ego: p(2.1), third: p(2.8) }, true), /^$/],
        [U({ ego: p(17.5), third: p(2.8) }), /^ego: Halbschatten am Fuß 17\.5 cm$/],
        [U({ ego: p(null, 0) }), /^ego: 0 von 12 Kanten gültig,ego: Halbschatten am Fuß null cm,third: 0 von 0/],
        [U({ ego: p(2.1, 12, 0.05, 5), third: p(2.8) }, true), /^ego: Zuwachs aus 5 von 32 Kanten über 8\.5 m,ego: Zuwachs 0\.05 cm je m/],
    ]
        .filter(([ist, soll]) => !soll.test(ist))
        .map(([ist, soll]) => `${soll} ≠ ${ist}`);
}

// DIE NACHT-LICHTER IM BILD (erleben.bild.nacht S1 · S2, nacht-lichter-2; `werkbank licht --nacht`): an der Pose des Spiels (Kamera
// des Orts, Mitternacht der Bühne) je brennende Quelle des Orts in `nahM` um den Spieler (`_leuchtQuellen` ohne Sichtkegel, ohne das
// Licht des Auges, den Himmels-Ersatz und den Stahl der Hand) ihr BODENFLECK: je Ring um ihren Fuß (`ringeM` × 8 Richtungen, auf dem
// gezeichneten Boden `_bodenSichtAt`) die Luma der linearen Szene (`__linsenZiel`) MIT den Lichtern des Orts gegen OHNE sie (die
// Umgebung: Mond, Himmel, Sterne) — der Fleck in EV ist log2 der Mediane über die Ring-Punkte, die das Auge sieht (ein grünes
// Plättchen je Punkt in einem eigenen Schuss: Wand, Dach und Mast verdecken). Sichtbar ist eine Quelle mit ≥ `sichtAb` gesehenen
// Punkten. Dieselbe Pose dreimal mehr: OHNE KARTE (`_lichtKarteTakt` schreibt nicht, das Gitter leer — der Pool der vier Plätze allein,
// der Stand von main) und je Quelle die KELVIN-FARBE ihres Lichts an einer 18-%-Karte (Stoff der Welt `_buildToonNodeMaterial`) auf
// ihrem innersten Ring, mit minus ohne (die Umgebung fällt heraus), xy → CCT am Planck-Ort (Kang 2002, CIE-1960-uv: unabhängig vom
// Gesetz, das die Farbe macht). Dazu die Kosten der Karte: ihre Schriften und die Zeit einer Schrift an dieser Pose. → { quellen,
// sichtbar, gut, anteil, ohneKarte {gut, anteil}, kelvin [{art, soll, ist, abw}], karte {schriften, ms, zellen}, plaetze, png? }
function nachtSicht(o) {
    return (async () => {
        o = Object.assign({ uhr: 0, wurfUhr: 0.95, nahM: 50, ringeM: [0.8, 1.4, 2], sichtAb: 3, W: 1920, H: 1080 }, o || {});
        const [r, T] = [window.anazhRealm, window.THREE];
        const st = r.state;
        const { renderer: rend, camera: cam, scene: sc } = st;
        rend.setAnimationLoop(null);
        window.__buehne({ uhr: o.uhr });
        const { W, H } = o;
        const pp = st.playerMesh.position.clone();
        const proto = Object.getPrototypeOf(r);
        // die Quellen der Welt um den Spieler: dieselbe Wahl wie der Pool, ohne Kegel (jede brennende, auch hinter dem Auge); das wache
        // Glas (`normale`, nacht-fenster-glas) hat keinen Fuß, um den ein Ring läge — sein Licht trägt die Karte vor der Wand
        const alle = r._leuchtQuellen(pp.x, pp.y, pp.z, o.nahM, null).filter((q) => !q.normale && q.quelle !== "auge" && q.quelle !== "stahl" && !(q.L && q.L.ersatz) && Math.hypot(q.x - pp.x, q.z - pp.z) <= o.nahM);
        const aus = { uhr: o.uhr, ort: [Math.round(pp.x), Math.round(pp.z)], quellen: alle.length, plaetze: window.anazhRealm.constructor.LICHT_POOL.plaetze, je: [] };
        const pkt = [];
        for (const [i, q] of alle.entries())
            for (const R of o.ringeM)
                for (let k = 0; k < 8; k++) {
                    const [x, z] = [q.x + R * Math.cos((k * Math.PI) / 4), q.z + R * Math.sin((k * Math.PI) / 4)];
                    const y = r._bodenSichtAt(x, z);
                    if (y !== null) pkt.push({ i, R, p: new T.Vector3(x, y + 0.02, z) });
                }
        const zeichen = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: 0x00ff00, side: T.DoubleSide }));
        // das Zeichen STEHT (12 × 8 cm, quer zum Blick, sein Fuß auf dem Punkt): flach sähe das Auge aus 2,6 m Höhe in 30 m keine 0,5 cm
        // davon (die erste Fahrt: 5 von 42 Quellen der Stadt gesehen); geprüft wird seine Mitte, gemessen der Boden am Punkt
        const lage = [];
        const quer = new T.Vector3();
        for (const s of pkt) {
            const p = s.p;
            quer.set(p.z - cam.position.z, 0, cam.position.x - p.x).normalize().multiplyScalar(0.06);
            s.m = p.clone().setY(p.y + 0.04);
            const [a, b, c, d] = [[-1, 0], [1, 0], [1, 0.08], [-1, 0.08]].map(([u, h]) => [p.x + quer.x * u, p.y + h, p.z + quer.z * u]);
            lage.push(...a, ...b, ...c, ...a, ...c, ...d);
        }
        zeichen.geometry.setAttribute("position", new T.Float32BufferAttribute(lage, 3));
        zeichen.frustumCulled = false;
        zeichen.castShadow = zeichen.receiveShadow = false;
        // die 18-%-Karten der Farbe: je Quelle 0,3 m waagrecht auf ihrem innersten Ring zum Auge hin, im Stoff der Welt (Pool und Karte)
        const karten = new T.Group();
        for (const q of alle) {
            const zu = new T.Vector3(cam.position.x - q.x, 0, cam.position.z - q.z).normalize().multiplyScalar(o.ringeM[0]);
            const y = r._bodenSichtAt(q.x + zu.x, q.z + zu.z);
            const m = new T.Mesh(new T.PlaneGeometry(0.3, 0.3), r._buildToonNodeMaterial({ color: new T.Color(0.18, 0.18, 0.18) }));
            m.rotation.x = -Math.PI / 2;
            m.position.set(q.x + zu.x, (y === null ? q.y - 2 : y) + 0.03, q.z + zu.z);
            m.frustumCulled = false;
            m.castShadow = false;
            m.receiveShadow = true;
            karten.add(m);
        }
        sc.add(zeichen, karten);
        const { zeichne, lies, bundles, ruhe, ohneLuft, kamera } = window.__linsenZiel(W, H);
        const kamZurueck = kamera(cam);
        const luftZurueck = ohneLuft();
        const v = new T.Vector3();
        const px = (p) => (v.copy(p).project(cam), v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1 ? Math.round(((1 - v.y) / 2) * H - 0.5) * W + Math.round(((v.x + 1) / 2) * W - 0.5) : -1);
        // DER POOL NEU: ohne Pool füllt der erste Takt jeden Platz in voller Blende (der Schritt ab −∞), die Karte schreibt danach neu
        // — und die Karte baut im Hintergrund des Takts (`bauMs` je Bild): takten, bis sie steht
        const takt = async () => {
            r._leuchtPool = null;
            r._leuchtTakt();
            for (let k = 0; k < 400 && r._lichtKarteZ && (r._lichtKarteZ.bau || !r._lichtKarteZ.g || r._lichtKarteZ.offen > 0); k++) r._leuchtTakt();
            await ruhe(cam, "die Nacht-Lichter");
            r._leuchtTakt();
        };
        const schuss = async () => (zeichne(cam), lies());
        const Y = (b, i) => luma709([b[4 * i], b[4 * i + 1], b[4 * i + 2]]);
        try {
            // Plättchen und Karten sichtbar in der Wahl (der Haken des Passes verbirgt nur, was die Wahl nicht hält)
            bundles();
            await takt();
            karten.visible = false;
            const mark = await schuss();
            zeichen.visible = false;
            const mit = await schuss();
            // DIE KARTE IM BLICK (GTX 1050, Dorf third: ±232 K gegen ±43 K an der Radeon): bis hier las die Farbe jedes Pixel der Kartenmitte
            // im Bildausschnitt, auch wo ein Bewohner, ein Halm oder eine Wand davor stand — dann las sie die Farbe des Verdeckers. Jetzt
            // trägt jede Karte ihr Zeichen (unbeleuchtet grün) vor dem ersten und nach dem letzten Farb-Schuss; gelesen wird nur, wo beide
            // es zeigen
            const kartenStoff = karten.children.map((m) => m.material);
            const kartenGruen = new T.MeshBasicMaterial({ color: 0x00ff00 });
            const kMarke = async () => {
                karten.children.forEach((m) => (m.material = kartenGruen));
                karten.visible = true;
                try {
                    return await schuss();
                } finally {
                    karten.children.forEach((m, i) => (m.material = kartenStoff[i]));
                    karten.visible = false;
                }
            };
            const kMark0 = await kMarke();
            karten.visible = true;
            const kMit = await schuss();
            // OHNE KARTE: der Schreiber ruht, das Gitter leer (der Stand des Pools allein)
            const LK = st.atmoUniforms.lichtKarte;
            const schreiber = r._lichtKarteTakt;
            const Z0 = r._lichtKarteZ;
            // DIE KOSTEN DER KARTE an dieser Pose: der teuerste Takt (Bau im Hintergrund und Unterschiede), der Bau der Mitte ganz, und
            // EIN Unterschied — die Quelle mit Platz blendet eine Stufe (ihr Fleck allein)
            let einer = null;
            if (Z0 && Z0.g) {
                const k = r._leuchtPool.halter.findIndex((h) => h && h.quelle !== "auge");
                if (k >= 0) {
                    const b0 = r._leuchtPool.blende[k];
                    r._leuchtPool.blende[k] = 0.5;
                    const t0 = performance.now();
                    r._lichtKarteTakt(r._leuchtPool, cam);
                    einer = +(performance.now() - t0).toFixed(2);
                    r._leuchtPool.blende[k] = b0;
                    r._lichtKarteTakt(r._leuchtPool, cam);
                }
            }
            aus.karte = LK && Z0 ? { schriften: Z0.schriften, baue: Z0.baue, flecken: Z0.flecken, taktMaxMs: +Z0.msMax.toFixed(2), bauMs: +Z0.bauMs.toFixed(2), einerMs: einer, ms: einer, zellen: window.anazhRealm.constructor.LICHT_KARTE.texel ** 2 } : null;
            karten.visible = false;
            let ohneK;
            try {
                r._lichtKarteTakt = () => {};
                if (LK) (LK.gitter.image.data.fill(0), (LK.gitter.needsUpdate = true));
                await takt();
                ohneK = await schuss();
            } finally {
                r._lichtKarteTakt = schreiber;
                if (r._lichtKarteTakt === proto._lichtKarteTakt) delete r._lichtKarteTakt;
                r._lichtKarteZ = null;
            }
            // OHNE DIE LICHTER DES ORTS: die Wahl hält nur das Licht des Auges (die Umgebung des Bilds bleibt, wie sie ist)
            let ohne, kOhne, kMark1;
            const wahl = r._leuchtQuellen;
            try {
                r._leuchtQuellen = function (...a) {
                    return proto._leuchtQuellen.apply(this, a).filter((q) => q.quelle === "auge");
                };
                await takt();
                ohne = await schuss();
                karten.visible = true;
                kOhne = await schuss();
                karten.visible = false;
                kMark1 = await kMarke();
            } finally {
                r._leuchtQuellen = wahl;
                if (r._leuchtQuellen === proto._leuchtQuellen) delete r._leuchtQuellen;
            }
            // DER WURF AM FREIEN BODEN (nacht#1, nacht-boden-licht): der Faktor des Würfel-Schattens (`_lichtWurf`) nimmt dem Boden um
            // seine Quelle nur, was ein Werfer verdeckt — der Ring um ihren Fuß ist frei, sein Median mit Wurf gleich dem ohne. Gemessen
            // zur Uhr `wurfUhr`, wenn der aktive Himmelskörper unter dem Horizont steht (`uSunDir`.y < 0): dort löschte ein Haken des
            // Himmels auf dem Würfel den Boden (r184 `ShadowNode.setup` legte die Zuwendung des Bodens, `receivedShadowNode`, auf JEDEN
            // Schatten-Knoten — GTX 26.11., Dorf 0,95: Boden im Ring 2 m Luma 5 neben Gras 123); um Mitternacht stand der Mond, und der
            // Haken trug 1. Derselbe Ring, dieselbe Pose, die Wahl des Spiels
            const WK = r._lichtWurf();
            const wurfTakt = r._lichtWurfTakt;
            let wMit = null,
                wOhne = null,
                wQ = -1,
                sonneY = NaN;
            try {
                window.__buehne({ uhr: o.wurfUhr });
                await takt();
                sonneY = st.windUniforms.uSunDir.value.y;
                const h = WK.platz.value >= 0 ? r._leuchtPool.halter[WK.platz.value] : null;
                wQ = h ? alle.findIndex((q) => q.id === h.id) : -1;
                wMit = await schuss();
                r._lichtWurfTakt = function () {
                    this._lichtWurf().platz.value = -1;
                };
                WK.platz.value = -1;
                await takt();
                wOhne = await schuss();
            } finally {
                r._lichtWurfTakt = wurfTakt;
                if (r._lichtWurfTakt === proto._lichtWurfTakt) delete r._lichtWurfTakt;
                window.__buehne({ uhr: o.uhr });
            }
            const gruenIn =(b, i) => i >= 0 && b[4 * i + 1] > 0.5 && b[4 * i + 1] - Math.max(b[4 * i], b[4 * i + 2]) > 0.4;
            const gesehen = (i) => gruenIn(mark, i);
            const med = (a) => (a.length ? rang(a.slice().sort(aufsteigend)) : null);
            const ev = (a, b) => (b > 0 ? Math.log2(Math.max(a, 1e-12) / b) : a > 0 ? 99 : 0);
            // die Kelvin-Farbe aus linearem Rec.-709-RGB: XYZ → xy → uv (CIE 1960), der nächste Punkt des Planck-Orts 1 667–25 000 K
            const planck = (K) => {
                const [t, t2, t3] = [K, K * K, K * K * K];
                const x = K <= 4000 ? -0.2661239e9 / t3 - 0.2343589e6 / t2 + 0.8776956e3 / t + 0.17991 : -3.0258469e9 / t3 + 2.1070379e6 / t2 + 0.2226347e3 / t + 0.24039;
                const y = K <= 2222 ? -1.1063814 * x ** 3 - 1.3481102 * x ** 2 + 2.18555832 * x - 0.20219683 : K <= 4000 ? -0.9549476 * x ** 3 - 1.37418593 * x ** 2 + 2.09137015 * x - 0.16748867 : 3.081758 * x ** 3 - 5.8733867 * x ** 2 + 3.75112997 * x - 0.37001483;
                return [x, y];
            };
            const uv = ([x, y]) => [(4 * x) / (-2 * x + 12 * y + 3), (6 * y) / (-2 * x + 12 * y + 3)];
            const cct = ([R, G, B]) => {
                const X = 0.4124 * R + 0.3576 * G + 0.1805 * B, Yy = 0.2126 * R + 0.7152 * G + 0.0722 * B, Z = 0.0193 * R + 0.1192 * G + 0.9505 * B;
                if (!(X + Yy + Z > 0)) return null;
                const [u, w] = uv([X / (X + Yy + Z), Yy / (X + Yy + Z)]);
                let best = [Infinity, null];
                for (let K = 1667; K <= 25000; K += K < 4000 ? 5 : 50) {
                    const [pu, pw] = uv(planck(K));
                    const d = Math.hypot(u - pu, w - pw);
                    if (d < best[0]) best = [d, K];
                }
                return { K: best[1], duv: +best[0].toFixed(4) };
            };
            let [sichtbar, gut, gutOhneK, kartenVerdeckt] = [0, 0, 0, 0];
            const kelvin = [];
            for (const [i, q] of alle.entries()) {
                const meine = pkt.filter((s) => s.i === i && gesehen(px(s.m))).map((s) => px(s.p)).filter((j) => j >= 0);
                const e = { art: q.quelle, x: +q.x.toFixed(1), z: +q.z.toFixed(1), d: +Math.hypot(q.x - pp.x, q.z - pp.z).toFixed(1), punkte: meine.length };
                if (meine.length >= o.sichtAb) {
                    sichtbar++;
                    const [a, b, c] = [mit, ohne, ohneK].map((bild) => med(meine.map((j) => Y(bild, j))));
                    e.ev = +ev(a, b).toFixed(2);
                    e.evOhneKarte = +ev(c, b).toFixed(2);
                    // DER ANTEIL DER KARTE am Fleck (nacht-gasse-licht): ohne Karte steht ein Fleck nur, wenn er ohne sie um weniger als
                    // 1 EV fällt — fällt er weiter, trug ihn die Karte. Seit die Laterne ihren Lichtstrom trägt (70 m Reichweite), hebt das
                    // Licht der vier Plätze JEDEN Fleck über die Umgebung: „≥ 1 EV über dunkel“ allein sah die Karte nicht mehr (dorf
                    // ego und third ohne Karte 5/5 = 1, die Linse blind) — und eine Karte, die nichts schreibt, stand grün.
                    e.evKarte = +ev(a, c).toFixed(2);
                    if (e.ev >= 1) gut++;
                    if (e.evOhneKarte >= 1 && e.evKarte < 1) gutOhneK++;
                }
                // die Karte der Quelle: ihre Mitte im Bild, gesehen (nicht verdeckt: die Karte steht in beiden Schüssen, die Differenz trägt
                // nur, wo sie liegt) — die Farbe ihres Lichts, mit minus ohne die Lichter des Orts
                const km = karten.children[i];
                const j = px(km.position);
                if (j >= 0 && q.L && q.L.kelvin > 0 && !(gruenIn(kMark0, j) && gruenIn(kMark1, j))) kartenVerdeckt++;
                else if (j >= 0 && q.L && q.L.kelvin > 0) {
                    const d3 = [0, 1, 2].map((c) => Math.max(0, kMit[4 * j + c] - kOhne[4 * j + c]));
                    const f = luma709(d3) > 0 ? cct(d3) : null;
                    if (f) kelvin.push({ art: q.quelle, soll: q.L.kelvin, ist: f.K, duv: f.duv, abw: Math.abs(f.K - q.L.kelvin) });
                }
                aus.je.push(e);
            }
            Object.assign(aus, { sichtbar, gut, anteil: sichtbar ? +(gut / sichtbar).toFixed(3) : null, ohneKarte: { gut: gutOhneK, anteil: sichtbar ? +(gutOhneK / sichtbar).toFixed(3) : null }, kelvin, kartenVerdeckt });
            aus.wurf = { uhr: o.wurfUhr, sonneY: +sonneY.toFixed(3) };
            if (!(sonneY < 0)) aus.wurf.ungemessen = `der Himmelskörper steht zur Uhr ${o.wurfUhr} über dem Horizont`;
            else if (!(wQ >= 0)) aus.wurf.ungemessen = "kein Platz wirft (`_lichtWurfTakt`)";
            else {
                const q = alle[wQ];
                const meine = pkt.filter((s) => s.i === wQ && gesehen(px(s.m))).map((s) => px(s.p)).filter((j) => j >= 0);
                const [a, b] = [wMit, wOhne].map((bild) => med(meine.map((j) => Y(bild, j))));
                Object.assign(aus.wurf, { art: q.quelle, d: +Math.hypot(q.x - pp.x, q.z - pp.z).toFixed(1), punkte: meine.length });
                if (meine.length >= o.sichtAb) aus.wurf.ev = +ev(a, b).toFixed(2);
                else aus.wurf.ungemessen = `${meine.length} gesehene Punkte um ${q.quelle} (Soll ≥ ${o.sichtAb})`;
            }
            kartenGruen.dispose();
            if (o.png) {
                karten.visible = zeichen.visible = false;
                await takt();
                const { x: BW, y: BH } = rend.getDrawingBufferSize(new T.Vector2());
                aus.png = window.__png((await window.__ausgabeAufnahme(BW, BH, 1, { satz: "messung" })).u8.slice(), BW, BH);
                aus.schirm = [BW, BH];
            }
        } finally {
            sc.remove(zeichen, karten);
            zeichen.geometry.dispose();
            zeichen.material.dispose();
            for (const m of karten.children) (m.geometry.dispose(), m.material.dispose());
            bundles();
            luftZurueck();
            kamZurueck();
            cam.updateMatrixWorld(true);
            r._leuchtPool = null;
            r._leuchtTakt();
        }
        return aus;
    })();
}

// DAS URTEIL DER NACHT (erleben.bild.nacht S2 und S1-Kelvin) je Ort: der Anteil sichtbarer Quellen in 50 m mit Bodenfleck ≥ 1 EV
// ≥ 0,9; die Kelvin-Farbe je Quelle (Median der Abweichung) ≤ 200 K; DIE LINSE SIEHT DEN TÄTER: wo mehr Quellen sichtbar sind als der
// Pool Plätze hat, MUSS die Pose ohne Karte unter dem Soll liegen (sonst misst die Linse den Pool, nie die Karte — ROT beim Namen);
// ohne Karte zählt ein Fleck, der ohne sie ≥ 1 EV über der Umgebung steht UND um weniger als 1 EV fällt (`evKarte`).
// Ein Ort ohne sichtbare Quelle urteilt nichts (die Wildnis: nur die Kosten).
// `wurfEv`: der Wurf am freien Boden um seine Quelle (`nachtSicht` → `wurf`), der Median mit gegen ohne Wurf — ein Werfer im Ring
// nimmt einzelne Punkte, nie den Median
const NACHT_SOLL = { anteil: 0.9, ev: 1, kelvin: 200, wurfEv: -0.5 };
// die Kelvin-Farbe DER GASSE (S1 „Gasse in der Kelvin-Farbe“): die Leuchten an Weg und Wand, der Median ihrer Abweichung; das Feuer
// steht als Zahl daneben. EINE Regel für das Gate und die Station der Punkte-Maschine (karte2.erleben.bild.nacht#1)
function nachtKelvin(m) {
    const kel = ((m && m.kelvin) || []).filter((k) => /laterne/.test(k.art)).map((k) => k.abw).sort(aufsteigend);
    return { kMed: kel.length ? rang(kel) : null, kel };
}
function nachtUrteil(welt) {
    const befunde = [];
    const zahlen = {};
    if (!welt || !Object.keys(welt).length) return { urteil: "ROT", befunde: ["keine Messung"], zahlen };
    let wurfGemessen = 0;
    const wurfOffen = [];
    for (const [ort, m] of Object.entries(welt)) {
        if (!m || m.fehler) {
            befunde.push(`${ort}: ${(m && m.fehler) || "keine Messung"}`);
            continue;
        }
        const { kMed, kel } = nachtKelvin(m);
        zahlen[ort] = `Bodenfleck ${m.gut}/${m.sichtbar} sichtbar (${m.quellen} in 50 m) = ${m.anteil} · ohne Karte ${m.ohneKarte.gut}/${m.sichtbar} = ${m.ohneKarte.anteil} · Kelvin ±${kMed} K (${kel.length})${m.karte ? ` · Karte: ein Fleck ${m.karte.einerMs} ms, Takt höchstens ${m.karte.taktMaxMs} ms, Bau der Mitte ${m.karte.bauMs} ms` : ""}`;
        if (m.wurf) zahlen[ort] += ` · Wurf am freien Boden ${m.wurf.ev != null ? `${m.wurf.ev} EV (${m.wurf.art} ${m.wurf.d} m, Uhr ${m.wurf.uhr})` : `ungemessen (${m.wurf.ungemessen})`}`;
        if (!m.sichtbar) continue;
        if (!(m.anteil >= NACHT_SOLL.anteil)) {
            const dunkel = (m.je || []).filter((e) => e.ev != null && e.ev < NACHT_SOLL.ev).slice(0, 3).map((e) => `${e.art} ${e.d} m ${e.ev} EV`);
            const taeter = m.karte && m.karte.schriften > 0 ? "die Stärke der Karte (`_lichtKarteTerm`)" : "die Karte schreibt nicht (`_lichtKarteTakt`)";
            befunde.push(`${ort}: Bodenfleck ≥ ${NACHT_SOLL.ev} EV an ${m.gut} von ${m.sichtbar} sichtbaren Quellen (${m.anteil}, Soll ≥ ${NACHT_SOLL.anteil}; ${dunkel.join(", ")}) — Täter ${taeter}`);
        }
        if (m.sichtbar > m.plaetze && !(m.ohneKarte.anteil < NACHT_SOLL.anteil))
            befunde.push(`${ort}: ohne Karte ${m.ohneKarte.anteil} — die Linse sieht den Täter nicht (${m.sichtbar} sichtbare Quellen, ${m.plaetze} Plätze)`);
        if (kel.length && !(kMed <= NACHT_SOLL.kelvin)) befunde.push(`${ort}: Kelvin-Farbe ±${kMed} K (Soll ±${NACHT_SOLL.kelvin})`);
        // DER WURF AM FREIEN BODEN (nacht-boden-licht): der Faktor des Würfels löscht den Boden um seine Quelle nie — ROT beim Täter
        const w = m.wurf;
        if (w && w.ev != null && !(w.ev >= NACHT_SOLL.wurfEv))
            befunde.push(`${ort}: der Wurf löscht den Boden um ${w.art} ${w.d} m (${w.ev} EV gegen den Pool ohne Wurf, Uhr ${w.uhr}, Himmelskörper y ${w.sonneY}; Soll ≥ ${NACHT_SOLL.wurfEv}) — Täter der Faktor des Wurfs (\`_lichtWurf\`: ein Haken des Stoffs auf dem Würfel, r184 \`ShadowNode.setup\` → \`receivedShadowNode\`)`);
        if (w && w.ev != null) wurfGemessen++;
        else wurfOffen.push(`${ort}: ${w ? w.ungemessen : "die Linse trägt ihn nicht (`nachtSicht` → `wurf`)"}`);
    }
    // die Sonde ohne Messung ist ROT (Lehre 6) — je LAUF: an einer Pose kann die Quelle, die das Spiel wirft, ihren Ring hinter dem
    // Auge tragen (Dorf third, GTX 26.11.: 0 Punkte gesehen), ein anderer Ort misst ihn
    if (wurfOffen.length && !wurfGemessen) befunde.push(`der Wurf am freien Boden an keinem Ort gemessen — ${wurfOffen.join("; ")}`);
    return { urteil: befunde.length ? "ROT" : "GRUEN", befunde, zahlen };
}

// DER SELBSTTEST: die Gasse mit Karte grün, DIE MUTANTE „Pool allein“ (4 Plätze, die Karte schreibt nie — der Stand von main) ROT beim
// Täter `_lichtKarteTakt`, eine Karte ohne Wirkung ROT bei `_lichtKarteTerm`, eine Linse, die den Pool misst, ROT, die Kelvin-Farbe des
// falschen Lichts ROT, die Wildnis ohne Quelle urteilt nichts.
function nachtSelbsttest() {
    const je = (n, ev) => Array.from({ length: n }, (_, i) => ({ art: "laterne", d: 10 + i, ev: i < ev ? 2 : 0.2 }));
    const m = (sichtbar, gut, ohneGut, schriften = 3, kelvin = [{ art: "laterne_dorf", abw: 60 }]) => ({ quellen: sichtbar + 2, sichtbar, gut, anteil: +(gut / sichtbar).toFixed(3), ohneKarte: { gut: ohneGut, anteil: +(ohneGut / sichtbar).toFixed(3) }, plaetze: 4, je: je(sichtbar, gut), kelvin, karte: { schriften, ms: 4 }, wurf: { uhr: 0.95, sonneY: -0.253, art: "laterne_dorf", d: 5.7, punkte: 16, ev: -0.04 } });
    const mitWurf = (wurf) => Object.assign(m(4, 4, 4, 1), { wurf });
    const U = (w) => nachtUrteil(w).befunde.join(" | ");
    return [
        [U({ gasse: m(40, 38, 4) }), /^$/],
        [U({ gasse: m(40, 4, 4, 0) }), /^gasse: Bodenfleck ≥ 1 EV an 4 von 40 .*Täter die Karte schreibt nicht \(`_lichtKarteTakt`\)/],
        [U({ gasse: m(40, 5, 4, 7) }), /Täter die Stärke der Karte \(`_lichtKarteTerm`\)/],
        [U({ gasse: m(40, 38, 38) }), /die Linse sieht den Täter nicht/],
        [U({ dorf: m(4, 4, 4, 1, [{ art: "laterne_dorf", abw: 700 }, { art: "wandlaterne_dorf", abw: 650 }, { art: "glutbrunnen", abw: 20 }]) }), /^dorf: Kelvin-Farbe ±700 K/],
        [U({ wildnis: { quellen: 0, sichtbar: 0, gut: 0, anteil: null, ohneKarte: { gut: 0, anteil: null }, plaetze: 4, kelvin: [] } }), /^$/],
        [nachtUrteil({}).urteil, /^ROT$/],
        // DIE MUTANTE „der Haken des Himmels auf dem Würfel“ (main 45bad33f, GTX 26.11. Dorf 0,95: Boden im Ring 5 → 72 Luma mit dem Schnitt)
        [U({ dorf: mitWurf({ uhr: 0.95, sonneY: -0.253, art: "laterne_dorf", d: 5.7, punkte: 16, ev: -3.8 }) }), /^dorf: der Wurf löscht den Boden um laterne_dorf 5\.7 m \(-3\.8 EV .*Täter der Faktor des Wurfs \(`_lichtWurf`/],
        [U({ dorf: mitWurf({ uhr: 0.95, sonneY: 0.21, ungemessen: "der Himmelskörper steht zur Uhr 0.95 über dem Horizont" }) }), /^der Wurf am freien Boden an keinem Ort gemessen — dorf: der Himmelskörper steht/],
        // ein Ort, dessen Wurf-Quelle ihren Ring hinter dem Auge trägt, färbt nichts, solange ein anderer misst
        [U({ dorf: mitWurf({ uhr: 0.95, sonneY: -0.286, art: "laterne_dorf", d: 2.5, punkte: 0, ungemessen: "0 gesehene Punkte um laterne_dorf (Soll ≥ 3)" }), gasse: m(40, 38, 4) }), /^$/],
    ]
        .filter(([ist, soll]) => !soll.test(ist))
        .map(([ist, soll]) => `${soll} ≠ ${ist}`);
}

module.exports = {
    pendelAusgleich,
    nachtSicht,
    nachtUrteil,
    nachtKelvin,
    nachtSelbsttest,
    NACHT_SOLL,
    kontaktSicht,
    kontaktUrteil,
    kontaktSelbsttest,
    naesseSicht,
    naesseUrteil,
    naesseGesetzBefunde,
    naesseGesetzAusStamm,
    kantenLinie,
    luftBetaRef,
    luftAufgeloest,
    farbTon,
    tonDesBands,
    luftTiefe,
    luftTiefeUrteil,
    luftTiefeSelbsttest,
    wetterZug,
    wetterLuftUrteil,
    kartenEichung,
    laubLichtUrteil,
    tagKurveUrteil,
    tagKurveSelbsttest,
    photometer,
    klarZenitCd,
    tagHimmel,
    TAG_SOLL,
    tageslichtQuotient,
    tlqUrteil,
    tlqSelbsttest,
    TLQ_SOLL,
    fallAusBild,
    fallUrteil,
    fallSelbsttest,
    FALL_SOLL,
    gesetzUrteil,
    gesetzSelbsttest,
    GESETZ_SOLL,
    GESETZ_TEILE,
    tagFeinUhren,
    tagTaeter,
    tagTaeterUhren,
    TAG_BEITRAEGE,
    TAG_UHREN,
    TAG_UHREN_KURZ,
    kronenObenUrteil,
    kronenReflexionSoll,
    LINSEN_INSTALL:
        `window.__linsenZiel = ${linsenZiel.toString()};` +
        `window.__laubGegenlicht = ${laubGegenlicht.toString()};` +
        `window.__albedoAuswerten = ${albedoAuswerten.toString()};` +
        `window.__stoffPasst = ${stoffPasst.toString()};` +
        `window.__wirtStoff = ${wirtStoff.toString()};` +
        `window.__tafelBlicke = ${JSON.stringify(TAFEL_BLICKE)};` +
        `window.__albedoSicht = ${albedoSicht.toString()};` +
        `window.__nahFernSicht = ${nahFernSicht.toString()};` +
        `window.__lichtBilanz = ${lichtBilanz.toString()};` +
        `window.__photometer = ${photometer.toString()};` +
        `window.__klarHimmel = ${klarHimmel.toString()};` +
        `window.__tageslichtQuotient = ${tageslichtQuotient.toString()};` +
        `window.__fallAusBild = ${fallAusBild.toString()};` +
        `window.__sonneAusBild = ${sonneAusBild.toString()};` +
        `window.__gesetzAusBild = ${gesetzAusBild.toString()};` +
        `window.__tagKurve = ${tagKurve.toString()};` +
        `window.__tafelGanz = ${tafelGanz.toString()};` +
        `window.__lichtWeg = ${lichtWeg.toString()};` +
        `window.__lab = ${lab.toString()};`,
    tafelGanzUrteil,
    tafelGanzSelbsttest,
    albedoAuswerten,
    stoffPasst,
    wirtStoff,
    nahFernUrteil,
    TAFEL_BLICKE,
};
