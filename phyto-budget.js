// AnazhRealm — phyto-budget.js: DAS BUDGET des Pflanzen-Kerns — eine Familie von phyto-core.js (dort der Namensraum
// `__phytoCore` und die Naht der Familien). Das Budget-Gesetz der Stufen: Stoff-Identität, Seh-Klasse, Sippen und
// Verschmelzung, Wurf, Budget-Zeile, Zweit-Kern-Merge und der Ausgang `budgetErzwingen`.
(function (root) {
    // DIE NAHT DER FAMILIEN (phyto-core.js schließt sie): die Namen der anderen Familien, gebunden beim Laden und
    // noch einmal, wenn phyto-core.js als letzte Familie steht.
    const N = root.__phytoNaht || (root.__phytoNaht = { binde: [] });
    let HALM_GESETZ;
    const binde = () => {
        ({ HALM_GESETZ } = N);
    };
    binde();
    N.binde.push(binde);

    // ═══ DAS BUDGET-GESETZ (Studio-Vertrag B2c, W8): der EINE Ausgang jeder Studio-Gestalt ═══
    // Eine gelieferte Stufe kostet höchstens ihre Budget-Zeile `PORTAL_RENDER_CONFIG.lod.budget[kind][stufe]`
    // ({tris, draws, schatten}) — die Zeile ist DATEN des Kerns, dieses Gesetz ihr Konsument. Es arbeitet auf den
    // engine-neutralen Teilen der Brücke ({kind, mat, joint?, tuer?, position, normal, color, uv, skin…, index}) —
    // dieselbe Form trägt die Antwort von `build-asset` (Worker), der Sync-Guss des Wirts-Ofens (Haupt-Thread) und
    // jede Wand (Node, gate:asset-contract). Es zählt mit der Regel des Wirts:
    //   STOFF  = das Material, das der Wirt baut (`_foundryTreeMaterial` liest `budgetStoff` als Schlüssel): Art ·
    //            Rauheit · Metall · flach · Umgebung · Seite · Gewebe · Glut · Fell-/Haut-Ton. Die Farbe ist KEIN
    //            Stoff — sie reist als Vertex-Farbe.
    //   DRAW   = je (Stoff × Attribut-Form) EIN Draw: der Flatten verschmilzt Teile eines Stoffs (bis
    //            `verschmelzVerts` zusammen), der Ofen bindet starre Teile eines Stoffs über alle Gelenke (`_ofen-
    //            StarrBinden`); jedes Flügel-Teil (eigenes Scharnier) und jede Haut (eigenes SkinnedMesh) ist ein Draw.
    // FALTEN, wenn die Stufe über `draws` liegt: die Teile gehen in Bindungs-Klassen (starr · Haut · je Tür-Flügel ·
    // Schalen-Fell) — über eine Klasse hinweg faltet nichts (sonst bricht das Gelenk, die Haut oder das Scharnier) —
    // und jeder Stoff trägt seine SEH-KLASSE aus dem Gesetzbuch (`mat.seh`, `BUDGET_GESETZ.seh`: stoff · haut · haar ·
    // auge · glas · metall · glut): was dem Auge eine andere Funktion ist, faltet nie ineinander (das Auge nie in die
    // Haut, das Glas nie in den Putz, das Chrom nie in den Gummi, das Haar nie in den Stoff), auch wenn es dieselbe
    // Bindung trägt. Die Glut-Klasse (Lichtquelle) faltet nie; ein Stoff, der sichtbar leuchtet (lum(emissive)·Intensität
    // ≥ `glut`), faltet nur in seinesgleichen, als letzter (Abstand + Glut-Farbe). Innerhalb von Bindung × Seh-Klasse fällt je Schritt das Stoff-Paar mit dem kleinsten
    // Seh-Fehler = sichtbare Fläche × Seh-Abstand (Rauheit · 2×Metall · Art · flach · Umgebung · Gewebe · Seite ·
    // Rest-Glimmen) — die kleinere Fläche in die größere, deterministisch, ohne Zufall. Die Seh-Klasse gehört zur
    // Identität des Stoffs (`budgetStoff`); ein Stoff ohne Seh-Klasse ist ein BRUCH. Die Farbe des gefalteten Teils wird Vertex-Farbe (wie der
    // Wirt sie füllt, `budgetFuellFarbe`); ein beidseitiges Teil in einem einseitigen Stoff bekommt seine Rückseite
    // als Dreiecke (gleiches Bild). Danach wird je Klasse × Stoff × Gelenk EIN Teil (bis `teilVertsMax`).
    // Innerhalb der Zeile ist das Gesetz ein No-op (die Teile reisen byte-gleich). Dreiecke faltet es nicht: liegt
    // die Stufe über `tris` oder bleibt sie über `draws`, steht ein BRUCH im Bericht — der Aufrufer schreit, die
    // Wand (gate:asset-contract) wird rot. Nie still.
    var BUDGET_GESETZ = Object.freeze({
        glut: 0.05, // lum(emissive) × Intensität, ab der ein Stoff leuchtet (Tor-Rahmen 0,09–0,48 · Fenster 1,1)
        // höchstens so viele Vertices je gefaltetem Teil — unter der Wand des Wirts (`_foundryBuildMesh` verwirft ein
        // Teil über 200 000 Vertices = 600 000 Floats als Transfer-Glitch)
        teilVertsMax: 196608,
        // der Flatten verschmilzt Teile EINES Stoffs nur bis zu dieser Summe (sonst je Teil) — die EINE Zahl, der Wirt
        // liest sie (`_foundryFlatVerschmelzen`)
        verschmelzVerts: 65536,
        formAttr: ["uv", "aWurzel", "aSchale", "skinIndex", "aVerband", "aLage"], // die Attribute, die der Wirt nur trägt, wo sie reisen
        // DIE SEH-KLASSEN (Integration W8, 05.10.): was ein Stoff dem AUGE ist. Jedes Gesetzbuch stempelt sie an seinen
        // Stoff (`material.userData.__seh`), der Extraktor reicht sie als `mat.seh`; gefaltet wird nur innerhalb EINER.
        //   stoff  Holz · Putz · Stein · Textil · Gummi · Kunststoff — das Matte, Dielektrische
        //   haut   Haut, Lippe, Ballen, Zahnfleisch, Nase — der lebende Leib
        //   haar   Haar · Fell · Strähne
        //   auge   Augapfel · Iris · Pupille · Hornhaut
        //   glas   Glas und alles Durchscheinende
        //   metall Metall · Chrom · Metall-Lack (Metallizität ≥ 0,5)
        //   glut   Lichtquelle (Lampe, Feuer, ungelitte Leucht-Linie) — faltet nie
        seh: Object.freeze(["stoff", "haut", "haar", "auge", "glas", "metall", "glut"]),
    });
    // DIE LOOK-KLASSEN (Kreatur-/Mensch-Stoffe, deren Lab-Shader-Gesetz FELL_LOOK/HAUT_LOOK/HAAR_LOOK der Wirt webt):
    // die EINE Liste — der Bäcker stempelt sie (`material.userData.__klasse`), beide Extraktoren (Brücke + Ofen) und
    // der Wirts-Material-Bau lesen sie hier.
    var LOOK_KLASSEN = Object.freeze([
        "fell",
        "fellSchale",
        "straehne",
        "straehneD",
        "straehneL",
        "skin",
        "haut",
        "hair",
    ]);
    function budgetLook(kind) {
        return LOOK_KLASSEN.indexOf(kind) >= 0;
    }
    function _budgetDoppelt(kind) {
        return kind === "foliage" || kind === "foliageTex" || kind === "grass";
    }
    // DIE REGLER EINES STOFFS — die EINE Quelle der Material-Zahlen: der Schlüssel (`budgetStoff`) und der Wirt, der
    // das Material baut (`_foundryTreeMaterial`), lesen dieselben Defaults (ohne `mp` die Baum-Defaults: Rinde 0,93 ·
    // Laub 0,62 · Gras 0,7 · Gras-Umgebung 0,18). Laub und Gras sind immer beidseitig.
    function budgetRegler(kind, mp) {
        const k = kind || "bark";
        const rinde = k === "bark" || k === "stem";
        const em = mp && Array.isArray(mp.emissive) && mp.emissive.length === 3 ? mp.emissive : null;
        return {
            k: k,
            rinde: rinde,
            // der Halm: die Cuticula des HALM_GESETZ; den Himmel trägt er ganz, die Narbe verdeckt ihn in der Tiefe
            r:
                mp && typeof mp.roughness === "number"
                    ? mp.roughness
                    : rinde
                      ? 0.93
                      : k === "grass"
                        ? HALM_GESETZ.rauheit
                        : 0.62,
            mt: mp && typeof mp.metalness === "number" ? mp.metalness : 0,
            fl: mp ? !!mp.flatShading : false,
            env: mp && typeof mp.envMapIntensity === "number" ? mp.envMapIntensity : 1,
            doppelt: _budgetDoppelt(k) || !!(mp && mp.side === 2),
            em: em,
            emI: em && typeof mp.emissiveIntensity === "number" ? mp.emissiveIntensity : em ? 1 : 0,
            look: budgetLook(k),
            // W5 Gegenstände: der Klarlack (Lack, Klingen-Stahl) und die Durchsicht (Scheibe) eines Zweit-Kern-Stoffs —
            // 0 bzw. 1, wo das Gesetzbuch sie nicht trägt (jeder Pflanzen-, Fels- und Kreatur-Stoff bleibt byte-alt).
            cc: mp && typeof mp.clearcoat === "number" && mp.clearcoat > 0 ? mp.clearcoat : 0,
            ccr: mp && typeof mp.clearcoatRoughness === "number" ? mp.clearcoatRoughness : 0,
            op: mp && typeof mp.opacity === "number" && mp.opacity < 1 ? mp.opacity : 1,
            // w4-genesis-tore: ein Stoff ohne Licht-Antwort im Labor (MeshBasic) — er leuchtet nur (`leucht`), die Albedo ist
            // schwarz (die Brücke stempelt ihn, `unbeleuchtet`); jeder andere Stoff bleibt byte-alt
            ub: !!(mp && mp.unbeleuchtet === true),
        };
    }
    // Der Stoff-Schlüssel — DIE EINE Material-Identität (der Wirt keyt seinen Material-Cache damit).
    function budgetStoff(kind, mp) {
        const R = budgetRegler(kind, mp);
        const k = R.k;
        return (
            (mp
                ? k + "|" + R.r.toFixed(2) + "|" + R.mt.toFixed(2) + "|" + (R.fl ? 1 : 0) + "|" + R.env.toFixed(2)
                : k) +
            (!_budgetDoppelt(k) && mp && mp.side === 2 ? "|s2" : "") +
            (mp && mp.webe ? "|w:" + mp.webe : "") +
            (R.em ? "|e:" + R.em.map((v) => v.toFixed(2)).join(",") + "@" + R.emI.toFixed(2) : "") +
            (mp && typeof mp.leucht === "number" ? "|l:" + mp.leucht.toFixed(2) : "") +
            // der Zeitplan des Leuchtquellen-Gesetzes (K11): ein waches Fenster ist ein anderer Stoff als ein Glas ohne Licht
            (mp && typeof mp.licht === "string" ? "|li:" + mp.licht : "") +
            (R.look && mp && Array.isArray(mp.color) && mp.color.length === 3
                ? "|t:" + mp.color.map((v) => (+v).toFixed(3)).join(",")
                : "") +
            // Klarlack und Durchsicht sind Teil der Identität (nur wo das Gesetzbuch sie trägt — sonst byte-alt)
            (R.cc > 0 ? "|cc:" + R.cc.toFixed(2) + "@" + R.ccr.toFixed(2) : "") +
            (R.op < 1 ? "|op:" + R.op.toFixed(2) : "") +
            // w4-genesis-tore: das Unbeleuchtete und das Stein-Gesetz (Fuge, Kante, Ton aus dem uv) sind Teil der Identität (nur wo
            // das Gesetzbuch sie trägt — sonst byte-alt)
            (R.ub ? "|ub" : "") +
            (mp && typeof mp.stein === "string" ? "|st:" + mp.stein : "") +
            // w28-haus-stoff: der Verband (fachwerk VERBAND_GESETZ, die Nummer seiner Zeile) ist Teil der Identität — der Stoff
            // webt Stein, Fuge und Ton seiner Zeile (nur wo das Gesetzbuch ihn trägt — sonst byte-alt)
            (mp && mp.verband > 0 ? "|vb:" + (mp.verband | 0) : "") +
            // patina5: der Verschleiß (schmiede-core `verschleissWerte`) ist Teil der Identität — der Stoff liest seine Werte als
            // Verweis, zwei Flecken sind zwei Stoffe EINES Programms (nur wo das Gesetzbuch ihn trägt — sonst byte-alt)
            (mp && mp.verschleiss && typeof mp.verschleiss.schluessel === "string"
                ? "|vs:" + mp.verschleiss.schluessel
                : "") +
            // die Seh-Klasse gehört zur Identität: zwei Stoffe gleicher Regler und verschiedener Funktion (Klaue und
            // Pupille, beide 0,2 matt-schwarz) sind zwei Materialien — sonst trüge die Pupille die Klaue in den Stoff
            (budgetSeh(mp) ? "|v:" + mp.seh : "")
        );
    }
    // Der Verband eines Stoffs (`mat.verband` aus dem Gesetzbuch, fachwerk VERBAND_GESETZ): die Nummer seiner Zeile — 0 ohne.
    function budgetVerband(mp) {
        return mp && mp.verband > 0 ? mp.verband | 0 : 0;
    }
    // Die Seh-Klasse eines Stoffs (`mat.seh` aus dem Gesetzbuch) — null, wenn er keine gültige trägt (ein Bruch).
    function budgetSeh(mp) {
        return mp && typeof mp.seh === "string" && BUDGET_GESETZ.seh.indexOf(mp.seh) >= 0 ? mp.seh : null;
    }
    // Die Füll-Farbe eines Teils ohne Vertex-Farbe — EINE Regel für den Wirt (`_foundryBuildMesh`) und die Faltung:
    // Rinde braun, ein Zweit-Kern-/Look-Stoff seine Material-Farbe (linear), sonst Laub-Grün.
    function budgetFuellFarbe(kind, mp) {
        if (kind === "bark" || kind === "stem") return [0.32, 0.22, 0.13];
        if ((kind === "unknown" || budgetLook(kind)) && mp && Array.isArray(mp.color) && mp.color.length === 3)
            return mp.color;
        return [0.2, 0.34, 0.13];
    }
    function budgetSeite(kind, mp) {
        return _budgetDoppelt(kind) || (mp && mp.side === 2) ? 2 : 0;
    }
    function budgetGlut(mp) {
        const em = mp && Array.isArray(mp.emissive) && mp.emissive.length === 3 ? mp.emissive : null;
        if (!em) return 0;
        const emI = typeof mp.emissiveIntensity === "number" ? mp.emissiveIntensity : 1;
        return (0.2126 * em[0] + 0.7152 * em[1] + 0.0722 * em[2]) * emI;
    }
    function _budgetTeil(m) {
        return !!(m && m.position && m.position.array);
    }
    function _budgetTris(m) {
        return m.index ? m.index.length / 3 : m.position.array.length / 9;
    }
    function _budgetForm(m) {
        let f = m.index ? "i" : "x";
        for (const a of BUDGET_GESETZ.formAttr) if (m[a] && m[a].array) f += "," + a;
        return f;
    }
    // DIE SIPPE eines Teils — die EINE Verschmelz-Regel: Teile derselben Sippe (Stoff × Attribut-Form) zeichnet der
    // Wirt als EIN Leaf; er liest sie hier (`_foundryBuildMesh` stempelt sie ans Mesh, der Flatten
    // `_foundryFlatVerschmelzen` und die Starr-Bindung des Ofens `_ofenStarrBinden` gruppieren danach), das Gesetz
    // zählt mit ihr (`budgetSippen`). Ein Flügel-Teil (eigenes Scharnier) und eine Haut (eigenes SkinnedMesh) sind keine
    // Sippe (null): je Teil ein Draw. gate:sippen-wirt misst Gesetz gegen Leaves an jeder Art und Stufe.
    // Ein RAD-Teil (Welle L, Q13 F-D8: `m.rad`, die Gestalt der Ecke 0, je Ecke eine Instanz) ist seine eigene Sippe je
    // Dreh-Klasse (drehend · stehend): es verschmilzt mit seinesgleichen, nie mit dem Aufbau.
    // Ein TEIL DER MASCHINE (brunnen-haspel: `m.welle`, kurbel · seil · eimer der Haspel, je Teil EINE Matrix des Wirts) ist seine
    // eigene Sippe je Teil: es verschmilzt mit seinesgleichen, nie mit dem Aufbau und nie mit einem anderen Teil.
    function budgetSippe(m) {
        if (!_budgetTeil(m) || m.tuer || (m.skinIndex && m.skinIndex.array)) return null;
        return (
            (m.rad ? (m.rad.dreht ? "R:d|" : "R:s|") : "") +
            (m.welle ? "W:" + m.welle.teil + "|" : "") +
            budgetStoff(m.kind, m.mat) +
            "#" +
            _budgetForm(m)
        );
    }
    // DIE ZAHL DER BEWEGTEN TEILE (brunnen-haspel): je benanntem Teil einer Maschine (`m.welle.teil`) EIN Befehl, den die Zeile
    // ausdrücklich trägt (`bewegt`) — er zählt nie gegen die Draws des Aufbaus, die Faltung kann ihn nicht falten.
    function _budgetBewegt(meshes) {
        const t = new Set();
        for (const m of meshes || []) if (_budgetTeil(m) && m.welle) t.add(m.welle.teil);
        return t.size;
    }
    // Wie oft ein Teil gezeichnet wird: ein Rad je Ecke (`m.rad.raeder`), jedes andere Teil einmal.
    function _budgetMal(m) {
        return m.rad && Array.isArray(m.rad.raeder) && m.rad.raeder.length ? m.rad.raeder.length : 1;
    }
    // DIE FLÜGEL-GESTALT (1310-4): ist b dieselbe Gestalt wie a, nur verschoben? Derselbe Index, jede Spur gleich (1e-6),
    // die Lage um EINEN Vektor versetzt (1e-5). a, b = { pos, idx, spuren: [Array | null, …] } (die Spuren in derselben
    // Reihenfolge). Gibt den Versatz [dx, dy, dz] oder null. Vorder- und Hinterflügel einer Seite (porta `makeLeaf(seite,
    // ±zFace)`) sind so gebaut: der Wirt zeichnet den zweiten als Instanz des ersten (`_foundryFluegelInstanz`), das Gesetz
    // zählt ihn mit ihm (`budgetSippen`) — EINE Regel für beide.
    function budgetGestaltVersatz(a, b) {
        const A = a.pos,
            B = b.pos;
        if (!A || !B || A === B || A.length !== B.length || A.length < 3) return null;
        if (!!a.idx !== !!b.idx || (a.idx && a.idx.length !== b.idx.length)) return null;
        if (a.idx) for (let i = 0; i < a.idx.length; i++) if (a.idx[i] !== b.idx[i]) return null;
        if (a.spuren.length !== b.spuren.length) return null;
        for (let s = 0; s < a.spuren.length; s++) {
            const x = a.spuren[s],
                y = b.spuren[s];
            if (!x !== !y) return null;
            if (!x) continue;
            if (x.length !== y.length) return null;
            for (let i = 0; i < x.length; i++) if (Math.abs(x[i] - y[i]) > 1e-6) return null;
        }
        const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
        for (let i = 0; i < A.length; i++) if (Math.abs(B[i] - A[i] - d[i % 3]) > 1e-5) return null;
        return d;
    }
    function _budgetGestalt(m) {
        const spuren = [m.normal && m.normal.array ? m.normal.array : null];
        for (const a of BUDGET_GESETZ.formAttr) spuren.push(m[a] && m[a].array ? m[a].array : null);
        return { pos: m.position.array, idx: m.index || null, spuren: spuren };
    }
    // Die Kosten einer gelieferten Stufe nach der Regel des Wirts (Beipack ohne Puffer zählt nicht). Der Schatten-Teil
    // (S3, `teil: "schatten"`) zeichnet nur in den Kaskaden — er zählt nicht zur Stufe, sondern zu ihrem Wurf (`budgetWurf`).
    function budgetSippen(meshes) {
        let tris = 0,
            verts = 0,
            draws = 0;
        const gr = new Map();
        const fluegel = [];
        for (const m of meshes || []) {
            if (!_budgetTeil(m) || m.teil === "schatten") continue;
            const nv = m.position.array.length / 3;
            tris += _budgetTris(m) * _budgetMal(m);
            verts += nv;
            const k = budgetSippe(m);
            if (k === null) {
                // DIE FLÜGEL-GESTALT: wiederholt ein Flügel-Teil ein früheres desselben Stoffs und derselben Form nur
                // verschoben, zeichnet der Wirt es als dessen Instanz — kein eigener Draw
                if (m.tuer && !m.rad) {
                    const art = budgetStoff(m.kind, m.mat) + "#" + _budgetForm(m);
                    const g = _budgetGestalt(m);
                    if (fluegel.some((v) => v.art === art && budgetGestaltVersatz(v.g, g))) continue;
                    fluegel.push({ art: art, g: g });
                }
                draws++;
                continue;
            }
            let g = gr.get(k);
            if (!g) gr.set(k, (g = { n: 0, v: 0, gelenk: false, welle: !!m.welle }));
            g.n++;
            g.v += nv;
            if (m.joint) g.gelenk = true;
        }
        // `bewegt`: die Draws der Teile einer Maschine (in `draws` enthalten) — die Zeile hält sie gegen ihr `bewegt`
        let bewegt = 0;
        for (const g of gr.values()) {
            const n = g.gelenk || g.n < 2 || g.v <= BUDGET_GESETZ.verschmelzVerts ? 1 : g.n;
            draws += n;
            if (g.welle) bewegt += n;
        }
        return { tris: tris, verts: verts, draws: draws, bewegt: bewegt };
    }
    // Der Wurf einer gelieferten Stufe (S3, das EINE Wurf-Gesetz): die Teile `teil: "schatten"` — Dreiecke und Teile (je
    // Teil ein Befehl je Kaskade, der Wirt zeichnet es mit EINEM Schatten-Stoff).
    function budgetWurf(meshes) {
        let tris = 0,
            teile = 0;
        for (const m of meshes || [])
            if (_budgetTeil(m) && m.teil === "schatten") {
                tris += _budgetTris(m);
                teile++;
            }
        return { tris: tris, teile: teile };
    }
    // Die Zeile einer Bau-Anfrage: die GRÖSSTE deklarierte Stufe ≤ dem Wunsch (sonst die kleinste) — dieselbe Klammer,
    // mit der Kern und Wirt die Stufe wählen — und ihre Budget-Zeile (null, wenn der Kern keine trägt).
    function budgetZeile(cfg, kind, wunsch) {
        const lod = cfg && cfg.lod;
        const st = lod && lod.kindStages && lod.kindStages[kind];
        if (!Array.isArray(st) || !st.length) return null;
        let stufe = st[0];
        for (const s of st) if (s <= wunsch && s > stufe) stufe = s;
        const z = lod.budget && lod.budget[kind] ? lod.budget[kind][stufe] : null;
        return { stufe: stufe, zeile: z && typeof z === "object" ? z : null };
    }
    // DER MERGE DER ZWEIT-KERNE (N7.5 + W8): die Brücke reicht je Kern seine Stufen (`lod.zusatzKindStages[<id>]`)
    // und sein Budget (`lod.zusatzBudget[<id>]` — die Zeilen je Art UND seine Gestalten je Rezept `gestalten`)
    // getrennt — hier fallen sie in die EINEN Karten `lod.kindStages` / `lod.budget` (je Art) und
    // `lod.budget.gestalten` (je Rezept), disjunkt, first-wins (foundry-core führt), unbekannte Felder must-ignore.
    // Der Wirt ruft es NUR in `_foundryIngestRenderConfig`, die Wand auf dem Umschlag — EIN Merge, kein Zwilling.
    function kerneVereinen(cfg) {
        const L = cfg && cfg.lod;
        const zk = L && L.zusatzKindStages;
        if (zk && typeof zk === "object") {
            const ks = L.kindStages && typeof L.kindStages === "object" ? L.kindStages : (L.kindStages = {});
            for (const core in zk) {
                const blk = zk[core];
                if (!blk || typeof blk !== "object") continue;
                for (const kind in blk) if (!(kind in ks) && Array.isArray(blk[kind])) ks[kind] = blk[kind];
            }
        }
        const zb = L && L.zusatzBudget;
        if (zb && typeof zb === "object") {
            const B = L.budget && typeof L.budget === "object" ? L.budget : (L.budget = {});
            for (const core in zb) {
                const blk = zb[core];
                if (!blk || typeof blk !== "object") continue;
                for (const kind in blk) {
                    const z = blk[kind];
                    if (!z || typeof z !== "object") continue;
                    if (kind === "gestalten") {
                        const G = B.gestalten && typeof B.gestalten === "object" ? B.gestalten : (B.gestalten = {});
                        for (const id in z)
                            if (id !== "*" && !(id in G) && Number.isInteger(z[id]) && z[id] >= 1) G[id] = z[id];
                    } else if (!(kind in B)) B[kind] = z;
                }
            }
        }
        return cfg;
    }
    function _budgetAbstand(S, T) {
        // Die Seh-Klasse ist die Grenze: verschiedene (oder fehlende) Funktion faltet nie; Licht faltet nie.
        if (!S.seh || S.seh !== T.seh || S.seh === "glut") return Infinity;
        // Ein sichtbar leuchtender Stoff faltet nie in einen, der nicht leuchtet; zwei Leucht-Linien derselben Seh-Klasse
        // (die Rahmen-Metalle eines Tors, pipeline.K3) falten über der Zeile als letzte — die kleinere trägt dann das
        // Glimmen der größeren, der Abstand ist die Glut-Farbe. Die Lichtquellen (Klasse glut) falten nie.
        const leuchtet = S.glut >= BUDGET_GESETZ.glut;
        if (leuchtet !== T.glut >= BUDGET_GESETZ.glut) return Infinity;
        // Emission ist eine Seh-Funktion: ein glimmender Stoff faltet nie in einen ohne Glimmen und umgekehrt (das
        // Augen-Glimmen des Wolfs verschwand sonst in der Hornhaut, Prüfer W8 (f)).
        if (S.glut > 0 !== T.glut > 0) return Infinity;
        const a = S.mat || {},
            b = T.mat || {};
        // der Zeitplan eines Leuchtquellen-Stoffs (K11, `mat.licht`) ist eine Seh-Funktion: das wache Fenster faltet nie ins
        // Schlaf-Glas
        if ((a.licht || "") !== (b.licht || "")) return Infinity;
        const n = (v, d) => (typeof v === "number" ? v : d);
        let d =
            Math.abs(n(a.roughness, 0.7) - n(b.roughness, 0.7)) + 2 * Math.abs(n(a.metalness, 0) - n(b.metalness, 0));
        if (S.kind !== T.kind) d += 0.6;
        if (!!a.flatShading !== !!b.flatShading) d += 0.3;
        d += Math.abs(n(a.envMapIntensity, 1) - n(b.envMapIntensity, 1));
        if ((a.webe || "") !== (b.webe || "")) d += 0.4;
        if (S.seite !== T.seite) d += 0.1;
        // W5: eine Lackschicht und die Durchsicht sind sichtbare Funktion (der gefaltete Stoff erbt sie)
        d += Math.abs(n(a.clearcoat, 0) - n(b.clearcoat, 0)) + 2 * Math.abs(n(a.opacity, 1) - n(b.opacity, 1));
        if (leuchtet) {
            const ea = Array.isArray(a.emissive) ? a.emissive : [0, 0, 0],
                eb = Array.isArray(b.emissive) ? b.emissive : [0, 0, 0];
            for (let c = 0; c < 3; c++)
                d += Math.abs(ea[c] * n(a.emissiveIntensity, 1) - eb[c] * n(b.emissiveIntensity, 1));
        }
        return d + 4 * (S.glut + T.glut); // ein Rest-Glimmen geht verloren (die Leucht-Linie faltet darum als letzte)
    }
    // Normalen eines Teils ohne Normalen (flächengewichtet, wie computeVertexNormals).
    function _budgetNormalen(P, I) {
        const N = new Float32Array(P.length);
        const nT = I ? I.length : P.length / 3;
        for (let t = 0; t < nT; t += 3) {
            const a = (I ? I[t] : t) * 3,
                b = (I ? I[t + 1] : t + 1) * 3,
                c = (I ? I[t + 2] : t + 2) * 3;
            const ux = P[b] - P[a],
                uy = P[b + 1] - P[a + 1],
                uz = P[b + 2] - P[a + 2];
            const vx = P[c] - P[a],
                vy = P[c + 1] - P[a + 1],
                vz = P[c + 2] - P[a + 2];
            const nx = uy * vz - uz * vy,
                ny = uz * vx - ux * vz,
                nz = ux * vy - uy * vx;
            for (const o of [a, b, c]) {
                N[o] += nx;
                N[o + 1] += ny;
                N[o + 2] += nz;
            }
        }
        for (let i = 0; i < N.length; i += 3) {
            const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1;
            N[i] /= l;
            N[i + 1] /= l;
            N[i + 2] /= l;
        }
        return N;
    }
    // Die sichtbare Fläche eines Teils (Summe der Dreiecks-Flächen im Gestalt-Raum) — das Gewicht der Faltung.
    function _budgetFlaeche(m) {
        const P = m.position.array,
            I = m.index || null;
        const nT = I ? I.length : P.length / 3;
        let A = 0;
        for (let t = 0; t + 2 < nT; t += 3) {
            const a = (I ? I[t] : t) * 3,
                b = (I ? I[t + 1] : t + 1) * 3,
                c = (I ? I[t + 2] : t + 2) * 3;
            const ux = P[b] - P[a],
                uy = P[b + 1] - P[a + 1],
                uz = P[b + 2] - P[a + 2];
            const vx = P[c] - P[a],
                vy = P[c + 1] - P[a + 1],
                vz = P[c + 2] - P[a + 2];
            A += 0.5 * Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx);
        }
        return A;
    }
    // Verbindet Teile EINES Ziel-Stoffs zu einem Teil: Attribute, die jedes Teil trägt, reisen; Normale und Farbe
    // trägt jedes Teil (fehlt sie: berechnet bzw. die Teil-Farbe `mat.color` als Vertex-Farbe — wie der Wirt sie
    // füllt); ein beidseitiges Teil in einem einseitigen Stoff bekommt seine Rückseite als gespiegelte Dreiecke.
    function _budgetVerbinden(teile, ziel, attrs) {
        let nV = 0,
            nI = 0;
        for (const p of teile) {
            const v = p.m.position.array.length / 3;
            const i = p.m.index ? p.m.index.length : v;
            const k = p.rueck ? 2 : 1;
            nV += v * k;
            nI += i * k;
        }
        const out = { kind: ziel.kind, mat: Object.assign({}, ziel.mat) };
        const A = {};
        // (der Verband je Ecke ist eine Nummer 0 … 255: ein Byte je Ecke, nie vier)
        for (const a of attrs) A[a.name] = a.name === "aVerband" ? new Uint8Array(nV) : new Float32Array(nV * a.size);
        const index = new Uint32Array(nI);
        let ov = 0,
            oi = 0;
        for (const p of teile) {
            const m = p.m;
            const P = m.position.array;
            const v = P.length / 3;
            const I = m.index || null;
            const nT = I ? I.length : v;
            for (let pass = 0; pass < (p.rueck ? 2 : 1); pass++) {
                const vz = pass ? -1 : 1;
                for (const a of attrs) {
                    const dst = A[a.name];
                    const s = a.size;
                    if (a.name === "normal" && !(m.normal && m.normal.array)) {
                        const N = _budgetNormalen(P, I);
                        for (let q = 0; q < v * 3; q++) dst[ov * 3 + q] = N[q] * vz;
                    } else if (a.name === "color" && !(m.color && m.color.array)) {
                        const c = budgetFuellFarbe(m.kind, m.mat);
                        for (let q = 0; q < v; q++) {
                            dst[(ov + q) * 3] = c[0];
                            dst[(ov + q) * 3 + 1] = c[1];
                            dst[(ov + q) * 3 + 2] = c[2];
                        }
                    } else if (a.name === "aVerband" && !(m.aVerband && m.aVerband.array)) {
                        // der Verband des Teils (w28-haus-stoff): die Nummer der Zeile seines Stoffs in jede seiner Ecken
                        dst.fill(budgetVerband(m.mat), ov, ov + v);
                    } else if (a.name === "aLage" && !(m.aLage && m.aLage.array)) {
                        // ein Teil ohne Lage im Gefüge trägt 0 (der Puffer ist frisch): seine Zeile liest die Lage der Welt
                    } else {
                        const src = m[a.name].array;
                        const si = m[a.name].itemSize || s;
                        const sg = a.name === "normal" ? vz : 1;
                        for (let q = 0; q < v; q++)
                            for (let c = 0; c < s; c++) dst[(ov + q) * s + c] = sg * src[q * si + c];
                    }
                }
                for (let t = 0; t < nT; t += 3) {
                    const i0 = (I ? I[t] : t) + ov,
                        i1 = (I ? I[t + 1] : t + 1) + ov,
                        i2 = (I ? I[t + 2] : t + 2) + ov;
                    index[oi++] = i0;
                    index[oi++] = pass ? i2 : i1;
                    index[oi++] = pass ? i1 : i2;
                }
                ov += v;
            }
        }
        for (const a of attrs) out[a.name] = { array: A[a.name], itemSize: a.size };
        out.index = index;
        return out;
    }
    // DIE STÜCKE EINES EIMERS — EINE Rechnung für den Plan (`zaehle`) und die Fügung: jedes Teil in das ERSTE Stück, das es noch
    // trägt (bis `teilVertsMax`; ein Teil, das seine Rückseite mitbringt, zählt doppelt). Bis w28-putz-wand zählte der Plan
    // ceil(Ecken / teilVertsMax), die Fügung aber schloss ein Stück, sobald das nächste Teil nicht mehr passte — ein späteres
    // kleines fand das frühere Stück nicht (Haus gotisch bend=1 L0: 353 856 Ecken, Plan 2, gefügt 122 016 · 173 844 · 57 996 = 3
    // Teile, draws 13 > 12). Wo die Reihe schon aufging, bleibt die Fügung byte-gleich.
    function _budgetStuecke(ps, rueck) {
        const st = [];
        for (const p of ps) {
            const pv = (p.m.position.array.length / 3) * (rueck(p) ? 2 : 1);
            let s = st.find((x) => x.v + pv <= BUDGET_GESETZ.teilVertsMax);
            if (!s) st.push((s = { v: 0, ps: [] }));
            s.ps.push(p);
            s.v += pv;
        }
        return st;
    }
    function _budgetFalten(meshes, ziel, bericht) {
        const teile = [],
            beipack = [];
        for (const m of meshes) (_budgetTeil(m) ? teile : beipack).push(m);
        const gruppen = [];
        const nachSchluessel = new Map();
        for (const m of teile) {
            const haut = !!(m.skinIndex && m.skinIndex.array);
            const klasse =
                (m.tuer
                    ? "T:" + JSON.stringify(m.tuer)
                    : m.rad
                      ? m.rad.dreht
                          ? "R:d"
                          : "R:s"
                      : m.welle
                        ? "W:" + m.welle.teil
                        : haut
                          ? "H"
                          : "S") + (m.aWurzel || m.aSchale ? "|schale" : "");
            const stoff = budgetStoff(m.kind, m.mat);
            const key = klasse + "#" + stoff;
            let g = nachSchluessel.get(key);
            if (!g) {
                g = {
                    nr: gruppen.length,
                    klasse,
                    stoff,
                    kind: m.kind,
                    mat: m.mat || {},
                    teile: [],
                    tris: 0,
                    flaeche: 0,
                    verts: 0,
                    gross: -1,
                };
                g.seite = budgetSeite(m.kind, m.mat);
                g.glut = budgetGlut(m.mat);
                g.seh = budgetSeh(m.mat); // Teil der Identität (budgetStoff): jede Gruppe trägt genau EINE
                nachSchluessel.set(key, g);
                gruppen.push(g);
            }
            const t = _budgetTris(m) * _budgetMal(m);
            const fl = _budgetFlaeche(m) * _budgetMal(m);
            g.teile.push({ m, seite: budgetSeite(m.kind, m.mat), quelle: g });
            g.tris += t;
            g.flaeche += fl;
            g.verts += m.position.array.length / 3;
            if (fl > g.gross) {
                g.gross = fl;
                g.mat = m.mat || {};
            }
        }
        const lebend = () => gruppen.filter((g) => !g.in);
        // Gezählt wird in der Einheit des Wirts (`budgetSippen`): ein Flügel, dessen Teile die eines früheren desselben
        // Stoffs der Reihe nach um EINEN Vektor verschoben wiederholen (DIE FLÜGEL-GESTALT, `budgetGestaltVersatz`), wird
        // seine Instanz — er zählt nicht.
        const zwillingMemo = new Map();
        const zwilling = (a, b) => {
            const key = a.nr + ":" + b.nr + ":" + a.teile.length + ":" + b.teile.length;
            if (zwillingMemo.has(key)) return zwillingMemo.get(key);
            let d0 = null,
                ja = a.stoff === b.stoff && a.teile.length === b.teile.length;
            for (let i = 0; ja && i < a.teile.length; i++) {
                const d = budgetGestaltVersatz(_budgetGestalt(a.teile[i].m), _budgetGestalt(b.teile[i].m));
                if (!d) ja = false;
                else if (!d0) d0 = d;
                else for (let c = 0; c < 3; c++) if (Math.abs(d[c] - d0[c]) > 1e-5) ja = false;
            }
            zwillingMemo.set(key, ja);
            return ja;
        };
        const zaehle = () => {
            const vorlagen = [];
            let n = 0;
            for (const g of lebend()) {
                if (g.klasse.indexOf("T:") === 0) {
                    if (vorlagen.some((v) => zwilling(v, g))) continue;
                    vorlagen.push(g);
                }
                // der Plan zählt die Stücke, die die Fügung unten baut (dieselbe Rechnung, ohne Gelenk: ein Stoff an Gelenken ist
                // EIN Befehl, der Ofen bindet seine Eimer starr) — nie weniger als das Maß der Ecken, das er bis hier allein las
                const ecken = Math.max(1, Math.ceil(g.verts / BUDGET_GESETZ.teilVertsMax));
                n += g.teile.some((p) => p.m.joint)
                    ? ecken
                    : Math.max(ecken, _budgetStuecke(g.teile, (p) => p.seite === 2 && g.seite !== 2).length);
            }
            return n;
        };
        // Je Schritt fällt das Paar mit dem kleinsten SEH-FEHLER = Fläche des faltenden Stoffs × Seh-Abstand: was das
        // Auge kaum sieht (kleine Fläche) oder kaum unterscheidet (kleiner Abstand), fällt zuerst; die kleinere Fläche
        // faltet in die größere. (Die Dreiecks-Zahl ist kein Seh-Maß: eine Glas-Fassade aus 12 Dreiecken deckt 850 m².)
        while (zaehle() > ziel) {
            let best = null;
            const L = lebend();
            for (const S of L)
                for (const T of L) {
                    if (S === T || S.klasse !== T.klasse) continue;
                    if (S.flaeche > T.flaeche || (S.flaeche === T.flaeche && S.nr < T.nr)) continue; // die kleinere faltet
                    const d = _budgetAbstand(S, T);
                    if (!isFinite(d)) continue;
                    const k = S.flaeche * d;
                    if (
                        !best ||
                        k < best.k - 1e-12 ||
                        (Math.abs(k - best.k) <= 1e-12 &&
                            (d < best.d - 1e-12 || (Math.abs(d - best.d) <= 1e-12 && S.nr < best.S.nr)))
                    )
                        best = { S, T, d, k };
                }
            if (!best) break;
            const { S, T } = best;
            for (const p of S.teile) T.teile.push(p);
            T.tris += S.tris;
            T.flaeche += S.flaeche;
            T.verts += S.verts;
            S.in = T;
            bericht.faltungen.push({
                von: S.stoff,
                nach: T.stoff,
                tris: S.tris,
                flaeche: +S.flaeche.toFixed(3),
                abstand: +best.d.toFixed(3),
            });
        }
        const out = [];
        for (const g of lebend()) {
            // Die Attribut-Form der Gruppe: was JEDES Teil trägt (Normale + Farbe immer — der Wirt füllt sie).
            const attrs = [
                { name: "position", size: 3 },
                { name: "normal", size: 3 },
                { name: "color", size: 3 },
            ];
            const p0 = g.teile[0].m;
            for (const a of Object.keys(p0)) {
                if (a === "position" || a === "normal" || a === "color") continue;
                const at = p0[a];
                if (!at || !at.array || !at.itemSize) continue;
                if (g.teile.every((p) => p.m[a] && p.m[a].array && p.m[a].itemSize === at.itemSize))
                    attrs.push({ name: a, size: at.itemSize });
            }
            // DER VERBAND JE ECKE (w28-haus-stoff, fachwerk VERBAND_GESETZ): faltet die Gruppe Stoffe verschiedener Verbände (das
            // Dach, den Sockel und das Holz in den Putz), trägt jede Ecke die Nummer der Zeile IHRES Stoffs (`aVerband`) — der Wirt
            // legt sie in ein freies Byte seines Satzes und webt den Verband je Fläche. Tragen alle Teile denselben (oder keinen),
            // reist kein Attribut: der Stoff der Gruppe nennt ihn (`mat.verband`) — byte-alt.
            // Ein Teil, das seine Zeile je Ecke schon trägt (die ferne Fachwerk-Wand, fachwerk `_wandLage`), zieht das Attribut mit;
            // seine Lage im Gefüge (`aLage`: Felder quer · Felder hoch) reist ebenso — die Teile ohne sie tragen 0.
            if (
                !attrs.some((x) => x.name === "aVerband") &&
                g.teile.some(
                    (p) => (p.m.aVerband && p.m.aVerband.array) || budgetVerband(p.m.mat) !== budgetVerband(g.mat)
                )
            )
                attrs.push({ name: "aVerband", size: 1 });
            if (!attrs.some((x) => x.name === "aLage") && g.teile.some((p) => p.m.aLage && p.m.aLage.array))
                attrs.push({ name: "aLage", size: 3 }); // u · v · der Schaden des Stands (B12, foundry-bruecke)
            for (const p of g.teile) p.rueck = p.seite === 2 && g.seite !== 2;
            // Je Gelenk ein Eimer (geometrisch faltet nur, was am selben Gelenk hängt; der Ofen bindet die Eimer
            // eines Stoffs starr zu EINEM Draw). Unverändert reist ein Teil, an dem nichts zu tun ist: allein im
            // Eimer, eigener Stoff, eigene Seite, kein Attribut, das die Gruppe nicht trägt.
            const eimer = new Map();
            for (const p of g.teile) {
                const j = p.m.joint || "";
                if (!eimer.has(j)) eimer.set(j, []);
                eimer.get(j).push(p);
            }
            for (const [j, ps] of eimer) {
                const roh =
                    ps.length === 1 &&
                    ps[0].quelle === g &&
                    !ps[0].rueck &&
                    Object.keys(ps[0].m).every(
                        (a) => !(ps[0].m[a] && ps[0].m[a].array) || attrs.some((x) => x.name === a)
                    );
                if (roh) {
                    out.push(ps[0].m);
                    continue;
                }
                for (const { ps: stueck } of _budgetStuecke(ps, (p) => p.rueck)) {
                    const e = _budgetVerbinden(stueck, g, attrs);
                    if (j) e.joint = j;
                    // die Lage eines Stoffs über der Haut (koerper `tuchDrapieren`, leib-ruhe 23): das Stück liegt in der Lage seines
                    // größten Teils, wie es seinen Stoff trägt (das Kleid mit der Unterhose darunter: 0,04)
                    const gross = stueck.reduce((a, p) =>
                        p.m.position.array.length > a.m.position.array.length ? p : a
                    );
                    if (gross.m.lage > 0) e.lage = gross.m.lage;
                    if (stueck[0].m.tuer) e.tuer = stueck[0].m.tuer;
                    if (stueck[0].m.rad) e.rad = stueck[0].m.rad;
                    if (stueck[0].m.welle) e.welle = stueck[0].m.welle;
                    out.push(e);
                }
            }
        }
        for (const b of beipack) out.push(b);
        return out;
    }
    // DER STEIN AUSSER DER ZEILE (Einheit E8.1, 19.11.): ein Teil, dessen Verband die Zeile nennt (`ohneVerband` — die Nummer, die
    // sein Stoff als `mat.verband` trägt, fachwerk `verbandReihe`), zählt nicht gegen ihre Dreiecke: sein Maß ist ein Gesetz
    // (fachwerk VERBAND_GESETZ.mauerwerk in jeder Zeile), nie ein Budget. Gezählt wird VOR der Faltung — ein gefaltetes Stück
    // trägt den Stoff seines größten Teils (alemannisch L0: der Backstein im Stück des Natursteins). Der Ausgang berichtet die
    // Zahl (`frei`), die Wände (gate:asset-contract, gate:regler-wirkt) lesen sie dort; der Bau des Gesetzbuchs (fachwerk
    // buildInstance) liest dasselbe Feld der Zeile. Eine Zeile ohne das Feld stellt nichts frei.
    function budgetFrei(meshes, zeile) {
        const vb = zeile && zeile.ohneVerband;
        let tris = 0;
        if (!(vb > 0)) return 0;
        for (const m of meshes || [])
            if (_budgetTeil(m) && m.teil !== "schatten" && m.mat && m.mat.verband === vb)
                tris += _budgetTris(m) * _budgetMal(m);
        return tris;
    }
    // DER AUSGANG: faltet eine gelieferte Stufe auf ihre Zeile und berichtet vorher/nachher + Bruch; die Dreiecke gegen die
    // Zeile sind die der Stufe ohne die freien (`frei`, budgetFrei).
    function budgetErzwingen(meshes, zeile) {
        const vor = budgetSippen(meshes);
        const frei = budgetFrei(meshes, zeile);
        const bericht = {
            vorher: { tris: vor.tris, draws: vor.draws },
            nachher: null,
            faltungen: [],
            bruch: [],
            frei: frei,
        };
        if (!zeile || !(zeile.draws >= 1) || !(zeile.tris > 0)) {
            bericht.nachher = bericht.vorher;
            bericht.bruch.push({ feld: "zeile" });
            return { meshes: meshes, bericht: bericht };
        }
        // Jeder Stoff trägt seine Seh-Klasse aus dem Gesetzbuch — ohne sie weiß die Faltung nicht, was dem Auge
        // eins ist (ein Bruch, auch wenn nichts zu falten ist).
        const ohne = new Set();
        for (const m of meshes || []) if (_budgetTeil(m) && !budgetSeh(m.mat)) ohne.add(budgetStoff(m.kind, m.mat));
        for (const st of ohne) bericht.bruch.push({ feld: "seh", stoff: st });
        // DIE TEILE EINER MASCHINE (brunnen-haspel) tragen je Teil einen Befehl außer den Draws des Aufbaus — so viele, wie die
        // Zeile ausdrücklich nennt (`bewegt`); ohne das Feld ist jedes bewegte Teil ein Bruch beim Namen. Ohne bewegte Teile
        // faltet der Ausgang wie bis hier (die Antworten byte-alt).
        const nb = _budgetBewegt(meshes),
            bz = zeile.bewegt | 0,
            ziel = zeile.draws + Math.min(nb, bz);
        const out = vor.draws > ziel ? _budgetFalten(meshes || [], ziel, bericht) : meshes;
        const nach = budgetSippen(out);
        bericht.nachher = { tris: nach.tris, draws: nach.draws };
        if (nb) bericht.nachher.bewegt = nach.bewegt;
        if (nach.draws - nach.bewegt > zeile.draws)
            bericht.bruch.push({ feld: "draws", ist: nach.draws - nach.bewegt, soll: zeile.draws });
        if (nach.bewegt > bz) bericht.bruch.push({ feld: "bewegt", ist: nach.bewegt, soll: bz });
        if (nach.tris - frei > zeile.tris)
            bericht.bruch.push({ feld: "tris", ist: nach.tris - frei, soll: zeile.tris });
        return { meshes: out, bericht: bericht };
    }

    Object.assign(N, {
        BUDGET_GESETZ,
        LOOK_KLASSEN,
        budgetLook,
        budgetRegler,
        budgetStoff,
        budgetSeh,
        budgetFuellFarbe,
        budgetSeite,
        budgetGlut,
        budgetSippe,
        budgetGestaltVersatz,
        budgetSippen,
        budgetWurf,
        budgetZeile,
        kerneVereinen,
        budgetFrei,
        budgetErzwingen,
    });
})(typeof self !== "undefined" ? self : typeof globalThis !== "undefined" ? globalThis : this);
