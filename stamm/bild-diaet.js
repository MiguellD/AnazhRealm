class AnazhRealm_bild_diaet {
    // ===== ATLAS · Bild/diaet — Die Diät · das Register der Regung (Melder · Stand · Tor) · Gang · Objekt-Gang · Stoff je Render-Objekt =====
    // DER MELDER DER VERSIONEN: jede Version läuft durch EINEN Setter in three.core (`set needsUpdate(t){!0===t&&this.version++}` an
    // BufferAttribute und InterleavedBuffer; Index und Instanz-Puffer sind BufferAttribute) — er meldet die Regung mit.
    // Ein Glied der Klasse (kein Außen-Satz): die Zone Bild/diaet lädt so vor dem Boot (`_bootAnazhRealm` am Ende der Ankunft).
    _regungMelder() {
        const T = THREE;
        const log = (t, l) => this.log(t, l);
        for (const [name, K] of [
            ["BufferAttribute", T.BufferAttribute],
            ["InterleavedBuffer", T.InterleavedBuffer],
        ]) {
            const p = K && K.prototype;
            const d = p && Object.getOwnPropertyDescriptor(p, "needsUpdate");
            if (!d || typeof d.set !== "function") {
                log(`REGISTER: r184-${name}.needsUpdate nicht gefunden (Vendor-Drift)`, "ERROR");
                continue;
            }
            if (d.set.__anazhRegung === true) continue;
            const roh = d.set;
            const set = function (v) {
                roh.call(this, v);
                if (v === true) AnazhRealm._regt(this);
            };
            set.__anazhRegung = true;
            Object.defineProperty(p, "needsUpdate", { configurable: true, enumerable: d.enumerable, get: d.get, set });
        }
        // DIE LAGE DES STATISCHEN: three rechnet die Matrix eines Objekts mit matrixAutoUpdate = false nur, wenn sein Schreiber
        // updateMatrix ruft — der EINE Ort, an dem ein Statisches rückt, meldet es
        const O = T.Object3D && T.Object3D.prototype;
        if (!O || typeof O.updateMatrix !== "function")
            log("REGISTER: r184-Object3D.updateMatrix nicht gefunden (Vendor-Drift)", "ERROR");
        else if (O.updateMatrix.__anazhRegung !== true) {
            const roh = O.updateMatrix;
            O.updateMatrix = function () {
                roh.call(this);
                if (this.matrixAutoUpdate === false) AnazhRealm._regt(this);
            };
            O.updateMatrix.__anazhRegung = true;
        }
    }
    // DER KNOTEN-BAU FÄLLT MIT SEINEM ERGEBNIS (Naht N3 des Gesetzes „der Speicher folgt dem Blick“; Preis des Orts, Schnitt 2):
    // r184 legt je Bau einen Bauer an (`_createNodeBuilder`); nach dem Stand (`_createNodeBuilderState`, der EINE Ausgang jedes
    // Baus — am Stück im Vendor wie in Raten, `_knotenRate`) liest ihn keiner mehr, doch die `update`-Closures der Update-Knoten
    // tragen ihn als Variable (4 867 Kontexte) samt Knoten-Cache, Fluss-Knoten und -Code: Befund Heap (Radeon 14.11.) 56 → 59
    // lebende Bauer, unter Licht-Wurf und Nässe 85,3 → 99,8 MB. Nach dem Stand fällt der Bau-Graph am Bauer (`BAU_GRAPH`);
    // Objekt, Stoff, Geometrie, Renderer, Kamera, Szene, Lichter und die Update-Listen (der Stand liest sie) bleiben. Jedes
    // entkernte Feld wirft beim Lesen und Schreiben laut „BAU ENTKERNT: <Feld>“ — kein stiller Rückfall. Der Rufer: der
    // Anschluss nach init() (`_gestaltSchluessel` daneben); gate:vendor-anker pinnt den Ausgang.
    _knotenBauEntkernen(renderer) {
        const N = renderer && renderer._nodes;
        if (!N || typeof N._createNodeBuilderState !== "function")
            return this.log(
                "BAU-ENTKERNUNG: r184-Nodes._createNodeBuilderState nicht gefunden (Vendor-Drift)",
                "ERROR"
            );
        // derselbe Anschluss nach init(), vor dem ersten Bau: DIE EINE ANSICHT (15)
        this._ansichtEinsetzen(renderer);
        if (N.__anazhEntkernt) return;
        N.__anazhEntkernt = true;
        const entkernt = {};
        for (const f of AnazhRealm.BAU_GRAPH) {
            const laut = () => {
                throw new Error("BAU ENTKERNT: " + f);
            };
            entkernt[f] = { configurable: true, get: laut, set: laut };
        }
        const zustand = N._createNodeBuilderState;
        N._createNodeBuilderState = function (b) {
            const s = zustand.call(this, b);
            Object.defineProperties(b, entkernt);
            return s;
        };
    }
    // (15) DIE EINE ANSICHT (takt 22, 7.12.): r184 legt die Kamera (Projektion, Sicht, Lage, Nah/Fern …) in die Render-Gruppe
    // JEDES Programms und teilt deren Bindegruppe nur bei GLEICHER Knoten-Folge (`_getBindGroup`, je Render-Kontext; die Reihe hält
    // `_configureRenderer`). Gemessen an der Meister-Welt (Markt Daetert, stehend, 7.12. 01:20): 183 Programme, 147 geteilte
    // Render-Gruppen über 507 Uniforms; in einer Sekunde wechselten Projektion und Sicht 87-mal (Hauptbild, Kaskaden, TRAA dreht
    // die Projektion je Bild) und wurden in jede ihrer 147 Gruppen geschrieben und hochgeladen — jede Gruppe lud in jedem Render-
    // Abschnitt. Die Profis legen die Ansicht EINMAL auf die Karte: Unreal den View Uniform Buffer, Unity den festen Engine-CBUFFER
    // (SRP Batcher, Unity 2019: die CPU-Zeichenschleife 1,2–4 × schneller, weil je Stoff nur Geändertes lädt). Jetzt liegt die
    // Kamera in EINER eigenen geteilten Gruppe `ansicht` mit fester Folge (`ANSICHT`, beim Namen des Vendors): jedes Programm,
    // das ein Glied liest, trägt alle — r184 teilt EINE Bindegruppe je Render-Kontext, sie lädt EINMAL je Render-Abschnitt; die
    // Render-Gruppe trägt nur noch, was der Stoff liest, und ruht zwischen den Abschnitten eines Bilds. Glieder, die ein Programm
    // nicht liest, stellt die Ansicht selbst (`_ansichtStellen`, EINMAL je Abschnitt am EINEN Ladetor `updateGroup`).
    _ansichtEinsetzen(renderer) {
        const be = renderer && renderer.backend;
        const N = renderer && renderer._nodes;
        const SG = THREE.TSL && THREE.TSL.sharedUniformGroup;
        if (!be || typeof be.createNodeBuilder !== "function" || !N || typeof N.updateGroup !== "function" || typeof SG !== "function")
            return this.log("DIE ANSICHT: r184-Backend.createNodeBuilder / Nodes.updateGroup / sharedUniformGroup nicht gefunden (Vendor-Drift)", "ERROR"); // prettier-ignore
        const A = AnazhRealm._ansicht;
        if (!A.gruppe) A.gruppe = SG("ansicht");
        let W = Object.getPrototypeOf(be.createNodeBuilder(null, renderer));
        while (W && !Object.prototype.hasOwnProperty.call(W, "getUniformFromNode")) W = Object.getPrototypeOf(W);
        if (!W) return this.log("DIE ANSICHT: r184-WGSLNodeBuilder.getUniformFromNode nicht gefunden (Vendor-Drift)", "ERROR"); // prettier-ignore
        if (!W.__anazhAnsicht) {
            const roh = W.getUniformFromNode;
            W.getUniformFromNode = function (node, typ, stufe, name = null) {
                return AnazhRealm._ansichtGlied(this, roh, node, typ, stufe, name);
            };
            W.__anazhAnsicht = true;
        }
        if (!N.__anazhAnsicht) {
            const roh = N.updateGroup;
            N.updateGroup = function (g) {
                if (g._anazhAnsicht === true) AnazhRealm._ansichtStellen(this);
                return roh.call(this, g);
            };
            N.__anazhAnsicht = true;
        }
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_bild_diaet]);

// ===== ATLAS · Bild/diaet — Außen-Konstanten =====
// DER BAU-GRAPH EINES KNOTEN-BAUERS (`_knotenBauEntkernen`): die Felder, die r184s NodeBuilder und WGSLNodeBuilder nur WÄHREND
// des Baus lesen (Vendor gelesen: der Konstruktor `this.cache=new AN`… und `class EC`) — nach dem Stand fallen sie.
AnazhRealm.BAU_GRAPH = Object.freeze(
    (
        "cache globalCache flowsData parser nodes sequentialNodes hashNodes flowNodes flowCode uniforms structs types bindings " +
        "bindingsIndexes attributes bufferAttributes varyings codes vars declarations flow chaining stack stacks context " +
        "subBuildLayers activeStacks currentFunctionNode uniformGroups uniformGroupsBindings builtins directives scopedArrays " +
        "vertexShader fragmentShader computeShader"
    ).split(" ")
);
// DIE EINE DIÄT-PRÜFUNG (needsRefresh) für jeden Beobachter eines Diät-Objekts — Hauptpass (der Material-
// Beobachter aus _materialObserverDiaet) UND Schattenpass (der Beobachter des r184-Schatten-Materials, s.
// _configureRenderer; dort zählt die Diät des ORIGINAL-Materials am Objekt). `obs` = der Beobachter, `altNR`
// seine Vendor-Bahn. Sie läuft im direkten Draw UND im Bundle-Replay (r184 ruft needsRefresh je verfolgtem Bürger).
//  (1) Instanz-Wächter: equals() walkt nur geometry.attributes — instanceMatrix/instanceColor leben am MESH →
//      Mutation → genau EIN Refresh.
//  (2) gefallen in (6): die Erklärung der Atlanten an die Diät (Integration V18.542) — wer eine Textur liest, muss sich
//      nicht mehr erklären, der Textur-Wächter sieht jede.
//  (3) DIE KAMERA-TREUE: Beobachter UND geteilte Bindegruppe (render · frame: cameraViewMatrix ·
//      cameraProjectionMatrix · uLodAuge) hängen in r184 am PROGRAMM (NodeBuilderState), und jedes Objekt mit eigener
//      Geometrie hat sein eigenes (gemessen 04.10. an der Mess-Wiese: 218 von 234 Programmen sind Diät-Programme).
//      Die renderId-Wand des Vendors refreshte darum JEDES Objekt in JEDEM Pass voll; die Bundle-Abkürzung (V18.518)
//      ließ je Render nur das Stempel-Objekt refreshen, 98 von 99 Programmen zeigten die Kamera ihrer letzten
//      Aufnahme. Die Diät schreibt je Programm und Render die geteilten Gruppen (_diaetGeteiltSchreiben: updateBefore,
//      die render-/frame-Knoten, der Upload genau dieser Gruppen) und fragt dann equals() (Welt-Matrix · Material ·
//      Geometrie · Lichter): voll nur, was sich änderte. Diät-Stoffe tragen nur geteilte renderGroup-Uniforms
//      (Pflicht-Paar _uniformHeimatTeilen), ihre Objekt-Gruppe ändert sich nur mit dem Objekt. Kopf wie der Vendor:
//      Erst-Init, Velocity und Programme mit updateAfter fahren die Vendor-Bahn (Knochen: der Objekt-Gang (11)). gate:vendor-anker pinnt
//      jede benutzte r184-Stelle und fährt die Treue am Schein-Programm, gate:kamera-treue am echten Bild.
//  (4) EIN GANG JE KNOTEN UND GRUPPE UND RENDER (Welle K, 07.10.): seit der EINE Knoten je Quelle die Render-Gruppen
//      über Programme teilt (_configureRenderer), tragen die Programme DIESELBEN Vorher-Knoten, render-/frame-Knoten und
//      geteilten Gruppen. Der Gang je Programm wiederholte sie: gemessen an der Mess-Wiese (echte GPU, Stand, ein Frame)
//      69–89 Gänge über 9–12 geteilte Gruppen, 930–1 150 Knoten-Besuche, 190–225 Vorher-Besuche — jeder Knoten im Schnitt
//      in 60 Programmen. Jetzt stellt die Diät jeden Knoten und lädt jede geteilte Gruppe EINMAL je RENDER-ABSCHNITT
//      (Stempel am Knoten und an der Gruppe; die Uniform-Knoten einer geteilten Gruppe sind Knoten jedes Programms, das sie
//      trägt — der erste Gang hat sie gestellt). Nur Knoten mit eigener Arbeit je Programm bleiben je Programm: die Instanz-
//      Knoten (je InstancedMesh, 61 von 101 Programmen) haben ohnehin ihren eigenen Stempel. Ein Knoten, der je Zeichen-
//      Objekt arbeitet (Takt object, oder ein Verweis ohne festes Objekt — er liest frame.object), geht je Programm wie bisher.
//  (5) DER RENDER-ABSCHNITT (Gegenprüfung K, 07.10.): der Stempel ist das Paar (Render-Id, `info.calls`) und wechselt beim
//      Betreten UND Verlassen jedes Renders. r184 stapelt die Render-Id (`_renderScene` setzt sie auf `info.calls` und gibt
//      dem äußeren Render danach seine zurück), `info.calls` zählt jeden betretenen Render und fällt nie (`info.reset` lässt
//      ihn stehen). Ein verschachtelter Render, der die geteilten Kamera-Knoten über die VENDOR-Bahn auf seine Kamera stellt
//      (ein Werfer ohne Diät, oder jeder Diät-Werfer der Kaskade an einem Wächter), lässt die Render-Id unverändert zurück:
//      ein Stempel nur aus ihr überlebte ihn, die nächste erstmals geladene Gruppe trug die Schatten-Kamera (gemessen am
//      echten Renderer: das Bild 0,11 gleich mit dem vollen Refresh statt 1,0 — gate:kamera-treue VERSCHACHTELT).
//  (6) DER VORHER-TEXTUR-WÄCHTER (0910-3 A1, Leben-Schau 2: 264× „Destroyed texture [Texture "szene:tiefenabbild"] used
//      in a submit" beim Fenster-Wechsel mit laufendem Loop): ein Vorher-Knoten, der eine Textur zieht (das Tiefen-Abbild,
//      `_tiefenAbbild`), legt sie bei jedem Größenwechsel der Szenen-Tiefe neu an — r184 zerstört dabei die alte GPU-Textur.
//      equals() sieht Textur-Knoten nie: jedes Render-Objekt des Stoffs (das Wasser) zeichnete weiter mit der Bindegruppe
//      der zerstörten Textur, bis sein Stoff neu gebaut wurde. Den Fenster-Wechsel deckte bis dahin ein Wasser-Neubau im
//      resize-Handler (ein Zwilling, gefallen), jeden anderen Wechsel nicht: `setPixelRatio` (die DPR-Kappe
//      `_applyRenderScale` nach einem DPR-Wechsel, Frames NACH dem resize-Ereignis) — nachgestellt am OMEN (GTX 1060,
//      Mess-Wiese, laufender Loop): vier Wechsel, 118 Fehler. Je Render-Objekt merkt die Diät Id und Version dieser
//      Texturen; nach dem Gang (der den Zug und damit den Neubau ausgelöst hat) zieht ein Wechsel den Objekt-Gang (11) nach sich,
//      die Bindung folgt der Textur — für JEDEN Größenwechsel, den des Fensters eingeschlossen.
//      JEDE TEXTUR DES PROGRAMMS (Integration V18.542, die weiße Masse): r184 lädt eine Textur nur im Binde-Gang eines
//      Render-Objekts hoch (`Bindings._update`: SampledTexture.update → updateTexture), und den fährt nur ein Refresh. Der
//      Wächter sah nur die Vorher-Knoten, die Atlanten erklärten sich selbst (der Atlas-Wächter (2)); die Daten-Bilder des
//      Boden-Stoffs erklärte niemand: in der stehenden Welt (Mess-Wiese, Software-Holz) hob ein Schreiber die Version der
//      Fern-Krone, der Wege-Karte (nah und fern) und der Kronen-Streu, und die GPU hielt 20 Takte lang die alte (die
//      Version der GPU 3 gegen 4, 20 gegen 21, 17 gegen 18) — hochgeladen nur, wenn zufällig ein Chunk den Satz änderte.
//      Jetzt merkt die Diät Id und Version JEDES Textur-Knotens der Bindegruppen (und der Vorher-Knoten) je Render-Objekt.
AnazhRealm._diaetGang = function (ro, nbs) {
    const jeZeichen = (n, typ) => typ === "object" || (typeof n.property === "string" && n.object === null);
    const vor = [],
        knoten = [],
        eigenVor = [],
        eigenKnoten = [];
    for (const n of nbs.updateBeforeNodes) (jeZeichen(n, n.getUpdateBeforeType()) ? eigenVor : vor).push(n);
    for (const n of nbs.updateNodes) {
        const typ = n.getUpdateType();
        if (typ !== "object") (jeZeichen(n, typ) ? eigenKnoten : knoten).push(n);
    }
    const gruppen = [];
    for (const g of ro.getBindings()) {
        const b0 = g.bindings && g.bindings[0];
        if (b0 && b0.groupNode && b0.groupNode.shared === true) gruppen.push(g);
    }
    // (6) JEDE Textur des Programms: die Vorher-Knoten, die eine Textur ziehen (ihr `value` kann neu angelegt werden), und
    // jeder Textur-Knoten seiner Bindegruppen (ein Daten-Bild oder Atlas, dessen Version ein Schreiber oder ein Wachsen hebt,
    // `_texturAbschied`) — die Knoten sind die des Programms, jedes seiner Render-Objekte bindet dieselben.
    const texturen = nbs.updateBeforeNodes.filter((n) => n.isTextureNode === true);
    for (const g of ro.getBindings())
        for (const b of g.bindings)
            if (b.isSampledTexture === true && b.textureNode && texturen.indexOf(b.textureNode) < 0)
                texturen.push(b.textureNode);
    // (9) die FREIEN Uniforms der eigenen Gruppen (nicht geteilt): kein Knoten des Programms stellt sie (die Bau-Uniforms
    // wie `modelWorldMatrix` hält ein Objekt-Knoten in `uniformNode`, die Material-Verweise in `node` — der Vendor stellt sie,
    // equals() prüft ihr Objekt) — ein Schreiber setzt `.value`
    // NUR DIE EIGENEN FELDER (B4): TSL hängt jede Ketten-Methode aufzählbar an den Prototyp des Knotens (`addMethodChaining`:
    // `Node.prototype[name]` und `[name + "Assign"]`) — ein `for … in` ging je Knoten ~2 350 geerbte Namen durch, keiner davon
    // eine Uniform (Radeon kalt am Kopf 130ba565: `_diaetGang` 585–708 ms Selbstzeit vor dem ersten Weltbild, 96 % in dieser Zeile).
    // GESPEIST IST, WAS EIN KNOTEN JE ZEICHEN-OBJEKT STELLT (w28-himmel-flaeche): nur ihn bedient der Objekt-Gang (11) samt dem
    // Hochladen der eigenen Gruppe. Ein Knoten im Takt des RENDERS hält seine Uniform ebenso als Feld, stellt aber nur ihren
    // WERT — r184 `ScreenNode` (EIN Knoten je Größe für alle Programme) merkt in `_output` die Uniform des ZULETZT gebauten
    // Programms. Bis hier galt jede gehaltene Uniform als gespeist: war ein Programm beim ersten Gang das zuletzt gebaute,
    // fiel seine Bildgröße (`screenSize` hinter `screenUV`) aus dem Wächter, und sein ruhendes Render-Objekt behielt die Größe
    // seines letzten Auffrischens. Das Panorama des Feld-Passes zieht NDC und Strahl aus ihr und liest keine größen-abhängige
    // Textur: an main cec92db1 standen in 8 von 20 frischen Starts 480×270 im Puffer gegen 1440×810 am Knoten — das ferne
    // Gelände auf ein Drittel verkleinert oben links im Himmel (die „graue Platte“), bis ein Re-Bake es auffrischte.
    const gespeist = new Set();
    const takte = [
        [nbs.updateNodes, "getUpdateType"],
        [nbs.updateBeforeNodes, "getUpdateBeforeType"],
        [nbs.updateAfterNodes, "getUpdateAfterType"],
    ];
    for (const [liste, takt] of takte)
        for (const n of liste || []) {
            if (!jeZeichen(n, typeof n[takt] === "function" ? n[takt]() : "none")) continue;
            for (const k of Object.keys(n)) {
                const v = n[k];
                if (v && v.isUniformNode === true) gespeist.add(v);
            }
        }
    const frei = [];
    for (const g of ro.getBindings()) {
        const b0 = g.bindings && g.bindings[0];
        if (b0 && b0.groupNode && b0.groupNode.shared === true) continue;
        for (const b of g.bindings) {
            if (b.isUniformBuffer !== true || !b.uniforms) continue;
            for (const u of b.uniforms) {
                const n = u.nodeUniform && u.nodeUniform.node;
                if (n && n.isUniformNode === true && n.getUpdateType() === "none" && !gespeist.has(n)) frei.push(u);
            }
        }
    }
    // (10) DIE OBJEKT-VERWEISE (E1): ein Verweis je Zeichen-Objekt (`reference`, Takt object — der Stoff-Wert `_stoffWert`,
    // `material.userData.…`) liest seinen Wert erst im Refresh; equals() sieht userData nie. Ein fester Stoff-Wert (die Art-
    // Größe des Winds) wechselt nie, ein atmender (die Membran des Tors: Zeit · Aktiv · Puls · Tiefe) je Bild.
    // Ein Verweis, der eine GETEILTE Uniform speist, trägt keinen Wert je Objekt (der Renderer: die Belichtung, (12)).
    const geteilt = (n) => !!(n.node && n.node.groupNode && n.node.groupNode.shared === true);
    const verweise = nbs.updateNodes.filter(
        (n) =>
            n.getUpdateType() === "object" &&
            typeof n.getValueFromReference === "function" &&
            n.isMaterialReferenceNode !== true &&
            n.object === null &&
            n.count === null &&
            !geteilt(n)
    );
    // (11) DER OBJEKT-GANG (E1): die Knoten im Takt object (Welt-Matrix, Knochen, Stoff-Verweise) und die Stellen der eigenen
    // Gruppen — Render-Objekte desselben Programms tragen ihre eigenen Gruppen an derselben Stelle (`createBindings`).
    // NACH EINGANG (E-Diät, 19.10.): ein FREMDER Verweis (geteilte Uniform — ein festes Objekt: Schatten-Bias · normalBias · Radius ·
    // mapSize · Kaskaden des Lichts; oder der Renderer, w28-pop-treue: r184 `RendererReferenceNode` `toneMappingExposure`, die
    // Vorbelichtung jedes Szenen-Programms, Objekt null, Quelle `updateReference` → der Renderer) trägt EINEN Wert je
    // Render-Abschnitt — der Gang stellt ihn (12), nie das Objekt. Bis w28-pop-treue fiel die Belichtung als „Objekt null“ in
    // die Regung (und in die Verweise je Objekt, die sie am Objekt nie fanden): ihre Gruppe lud im Bild nach jedem Wechsel den
    // Wert davor, solange kein Objekt sich regte — das Szenen-Ziel stand ×k_alt, sein Rückleser teilte durch k_neu (der Pop-Gang
    // brach an der Treue, gate:kamera-treue BELICHTUNG 0,52 gleich dem vollen Refresh); ein
    // STOFF-Verweis, dessen Eigenschaft equals() prüft (r184 `refreshUniforms`), ist gleich, solange der Stoff-Stand seines
    // Render-Objekts gleich ist (13 `_diaetStoffVerpasst` — equals() merkt je STOFF, nie je Render-Objekt). Die REGUNG ist der Rest (Lage, Knochen, Objekt-Verweise, jeder Knoten ohne Zuordnung). Gemessen am Kopf e93134f4 (Radeon,
    // Genesis Third, Stand): am Leib 28 Objekt-Knoten je Gang, 11 fremde und 5–9 Stoff-Verweise; 108 fremde Gänge je Frame für
    // ~12 Uniforms (Diät-Linse: Fremd 96 wiederholt).
    const objekt = nbs.updateNodes.filter((n) => n.getUpdateType() === "object");
    // Im Schatten-Pass prüft equals() den GETEILTEN Schatten-Stoff (je Objekt umgestellt, je Render EINMAL verglichen): dort
    // trägt der Stoff-Verweis den Wert seines Objekts nur aus dem Gang — er bleibt Regung.
    const ru = new Set(
        (ro.material && ro.material.isShadowPassMaterial !== true && nbs.observer && nbs.observer.refreshUniforms) || []
    );
    const fremd = [],
        regung = [],
        stoffUniform = new Set();
    let stoffLiest = false; // (13) das Programm liest eine Stoff-Eigenschaft, die equals() prüft (Wert oder Textur)
    for (const n of objekt) {
        const u = n.node && n.node.isUniformNode === true && n.node.isTextureNode !== true ? n.node : null;
        if (
            u &&
            n.isMaterialReferenceNode !== true &&
            typeof n.getValueFromReference === "function" &&
            n.count === null &&
            geteilt(n)
        )
            fremd.push(n);
        else if (u && n.isMaterialReferenceNode === true && ru.has(n.property)) stoffUniform.add(u);
        else regung.push(n);
        if (n.isMaterialReferenceNode === true && ru.has(n.property)) stoffLiest = true;
    }
    // VOLL lädt der Vendor eine eigene Gruppe, die mehr trägt als Uniform-Puffer, Texturen und Sampler (Speicher-Puffer)
    const eigen = [];
    let objektVoll = false;
    ro.getBindings().forEach((g, i) => {
        const b0 = g.bindings && g.bindings[0];
        if (b0 && b0.groupNode && b0.groupNode.shared === true) return;
        eigen.push(i);
        for (const b of g.bindings)
            if (b.isUniformBuffer !== true && b.isSampledTexture !== true && b.isSampler !== true) objektVoll = true;
    });
    return {
        vor,
        knoten,
        eigenVor,
        eigenKnoten,
        gruppen,
        texturen,
        frei,
        verweise,
        objekt,
        eigen,
        fremd,
        regung,
        stoffUniform,
        stoffLiest,
        objektVoll,
    };
};
// DAS REGISTER DER REGUNG (E-Bauart, 21.10.): die Diät HÖRT, statt jedes Render-Objekt in jedem Pass zu fragen. Bis hier ging jede
// Prüfung alles durch, was sich ändern KÖNNTE (Instanz · Geometrie · Texturen · freie Uniforms · Lage · Stoff; ~85 Prüfungen je
// Frame an Genesis Third, Radeon aa709f30 — die Prüfung kostete so viel wie ihr Ergebnis: Nachschläge, nicht Vergleiche). Jetzt
// meldet die QUELLE: EINE monotone Zahl (`_regungN`), jede Regung hebt sie und stempelt ihre Quelle (`_regt`):
//   · jede Version (Attribut · Index · Instanz-Puffer · verschachtelter Puffer) — der EINE needsUpdate-Setter (`_regungMelder`);
//   · die Texturen und freien Uniforms eines Programms — der Programm-Melder im Gang (`_diaetProgrammMelder`): three schreibt
//     `.value` ohne Signal, der Gang vergleicht EINMAL je Programm und Render, nie je Render-Objekt;
//   · jeder Stoff — der Stoff-Blick (`_diaetStoffBlick`, r184s Vergleich EINMAL je Stoff und Render) und sein Verbrauch (13).
// Jedes Render-Objekt trägt am EIGENEN Feld den Stand, den es zuletzt verbrauchte (`_anazhR`, `_diaetStand`; ein verdeckter Pass
// holt nach), das Tor (`_diaetRuhig`) liest nur die Stempel seiner Quellen. Ohne Melder bleibt, was three nicht meldet: die Lage
// (16 Zahlen, nur wer sich bewegen KANN), die Verweise je Objekt (10), die Knochen.
AnazhRealm._regungN = 0;
AnazhRealm._regt = function (q) {
    const n = ++AnazhRealm._regungN;
    q._anazhRegung = n;
    AnazhRealm._regtHalter(q, n);
    return n;
};
// DER HALTER hört die Regung seiner Quelle mit (`_anazhHaltR`) — die Werfer-Hülle eines Bündels die Puffer und die Sicht seiner
// Kinder (`_bundleWerferHuelle`, der Leser der Pass-Sicht). Die Sicht einer Senke (`_instanzZahl`) meldet nur den Haltern.
// Die Quelle hält ihre Halter SCHWACH: sie lebt oft länger als jeder Halter (der Lager-Puffer einer Arena über jede neue
// Fassade, `_geoNeu`; ein Kind über seine Bündel) — die starke Liste hielt jeden gefallenen Halter samt seinen Puffern
// (`werkbank puffer --gang` 22.10.: +178 MB in 2 min am Pfad `renderer.info.memoryMap[k]._anazhHalter[]`).
AnazhRealm._regtHalter = function (q, n) {
    const h = q._anazhHalter;
    if (h === undefined) return;
    const z = n === undefined ? ++AnazhRealm._regungN : n;
    for (let i = 0; i < h.length; i++) {
        const o = h[i].deref();
        if (o !== undefined) o._anazhHaltR = z;
    }
};
// Anmelden räumt die Gefallenen aus der Liste (sie wächst nur mit lebenden Haltern).
AnazhRealm._regungHalter = function (q, h) {
    const l = q._anazhHalter;
    if (l === undefined) return void (q._anazhHalter = [new WeakRef(h)]);
    let w = 0,
        da = false;
    for (let i = 0; i < l.length; i++) {
        const o = l[i].deref();
        if (o === undefined) continue;
        da = da || o === h;
        l[w++] = l[i];
    }
    l.length = w;
    if (!da) l.push(new WeakRef(h));
};
// DER STAND: jeder Ausgang der Diät verbraucht — das Render-Objekt merkt die Zahl des Registers und, was ihm das Tor liest:
// Beobachter · r184-Daten (je Objekt und Stoff fest) · Index · Instanz-Puffer · ob es sich bewegen KANN: BEWEGLICH ist eine Kette
// mit matrixAutoUpdate bis zur Szene (three rechnet ihre Welt-Matrix jeden Frame neu, ohne Signal — der Leib, die Tiere, das
// Fahrzeug, der Himmel am Auge), STATISCH eine Kette ohne (die Bündel der Welt, `_archRegionBundleFor`): sie fällt aus dem
// Lage-Vergleich, ihre Glieder melden über updateMatrix. STÄNDIG (kein Stand, jede Prüfung voll) bleibt, was nur equals() je
// Render-Objekt sieht: Morph-Gewichte, die Karten der Spot-Lichter, die Mitte eines Sprites.
AnazhRealm._diaetStand = function (obs, ro, od, md) {
    ro._anazhR = AnazhRealm._regungN;
    const obj = ro.object;
    const staendig = !!(od.morphTargetInfluences || (od.lights && od.lights.length > 0) || (obj && obj.center));
    ro._anazhObs = staendig ? null : obs;
    if (staendig) return;
    ro._anazhOd = od;
    ro._anazhMd = md;
    const senke = obj && obj.isInstanzZeichner === true ? obj.__instanzQuelle : obj;
    ro._anazhSenke = senke;
    const nbs = ro.getNodeBuilderState();
    ro._anazhNbs = nbs;
    const geo = ro.geometry;
    const at = ro.attributes;
    const ix = geo ? geo.index : undefined,
        im = senke ? senke.instanceMatrix : undefined,
        ic = senke ? senke.instanceColor : undefined;
    // DIE SAMMEL-STELLE (Spitze): die Puffer melden ihrem Halter — Attribute, die das Programm liest, und der Index ihrer
    // Geometrie, die Instanz-Puffer ihrer Senke (`_regtHalter`). Das Tor liest EINEN Stempel je Halter statt jedes Puffers: jeder
    // Puffer war ein Speicher-Zugriff im kalten Cache zwischen zwei Draws. Angemeldet wird, wenn ein Puffer neu am Render-Objekt hängt.
    const halte = AnazhRealm._regungHalter;
    if (geo && (ro._anazhAtt !== at || ro._anazhGeo !== geo || ro._anazhIx !== ix)) {
        if (at)
            for (let i = 0; i < at.length; i++)
                halte(at[i].isInterleavedBufferAttribute === true ? at[i].data : at[i], geo);
        if (ix) halte(ix, geo);
    }
    if (im && ro._anazhIM !== im) halte(im, senke);
    if (ic && ro._anazhIC !== ic) halte(ic, senke);
    ro._anazhIx = ix;
    ro._anazhIM = im;
    ro._anazhIC = ic;
    ro._anazhGeo = geo;
    ro._anazhAtt = at;
    const k = nbs._anazhGang;
    ro._anazhVw = !k || k.verweise.length > 0;
    const kette = ro._anazhKette || [];
    kette.length = 0;
    let kann = false;
    for (let o = obj; o && o.isScene !== true && !kann; o = o.parent) {
        kann = o.matrixAutoUpdate !== false;
        kette.push(o);
    }
    ro._anazhBeweglich = kann;
    ro._anazhKette = kette;
    // die Lage, gegen die das Tor vergleicht, liegt am Render-Objekt (nicht in den r184-Daten: zwei Zugriffe weniger je Tor)
    let L = ro._anazhLage;
    if (kann) {
        if (!L) L = new Float64Array(16);
        L.set(obj.matrixWorld.elements);
    }
    ro._anazhLage = L || null;
};
// DAS TOR: trägt das Render-Objekt einen Stand und meldete keine seiner Quellen seither eine Regung (Attribute, die sein Programm
// liest · Index · Instanz-Puffer · Programm · Stoff), ruht es — kein Nachschlag, kein equals(). Den Bau-Wechsel meldet r184 selbst
// (`setGeometry` leert `attributes`), Index und Instanz-Puffer ihre Identität. Was three nicht meldet, stellt das Tor hier: die
// Lage dessen, der sich bewegen kann, die Verweise je Objekt (10), die Knochen — der Objekt-Gang (11). true: es ruht (kein
// Refresh); sonst geht die volle Prüfung (der Körper von `_diaetRefresh`).
AnazhRealm._diaetRuhig = function (obs, ro, rend, rid) {
    const r = ro._anazhR;
    const at = ro.attributes;
    if (at === null || at !== ro._anazhAtt) return false;
    // die Velocity-MRT ist je Render EINE (r184 needsVelocity liest nur den Renderer)
    if (rend._anazhVelR !== rid) {
        rend._anazhVelR = rid;
        rend._anazhVel = obs.needsVelocity(rend);
    }
    if (rend._anazhVel === true) return false;
    // die Puffer über ihre Halter (die Sammel-Stelle, `_diaetStand`): Attribute + Index an der Geometrie, Instanz an der Senke
    const geo = ro.geometry,
        senke = ro._anazhSenke;
    if (geo !== ro._anazhGeo || (geo && (geo.index !== ro._anazhIx || geo._anazhHaltR > r))) return false;
    if (senke.instanceMatrix !== ro._anazhIM || senke.instanceColor !== ro._anazhIC || senke._anazhHaltR > r)
        return false;
    const nbs = ro._anazhNbs;
    const m = ro.material;
    if (nbs._anazhRegung > r) return false;
    if (m) {
        const md = ro._anazhMd;
        if (
            m._anazhRegung > r ||
            (md._renderId === rid ? md._equal === false : AnazhRealm._diaetStoffBlick(md, m, rid))
        )
            return false;
    }
    const obj = ro.object;
    let og = obs.hasAnimation === true;
    if (ro._anazhBeweglich !== true) {
        const kette = ro._anazhKette;
        for (let i = 0; i < kette.length; i++) if (kette[i]._anazhRegung > r) return false;
    } else {
        const L = ro._anazhLage,
            e = obj.matrixWorld.elements;
        let i = 0;
        while (i < 16 && L[i] === e[i]) i++;
        if (i < 16) {
            L.set(e);
            ro._anazhOd.worldMatrix.copy(obj.matrixWorld);
            og = true;
        }
    }
    if (ro._anazhVw === true) {
        const k = nbs._anazhGang;
        if (k.verweise.length > 0 && AnazhRealm._diaetVerweisAnders(obs, ro, k)) og = true;
    }
    // bewegte sich das Ding im Bild davor, sieht der Gang es auch jetzt (die Folge seiner Bewegung, `_bewegungHaelt`)
    if (!og && (obj.__bewegung !== undefined || senke.__bewegungI !== undefined))
        og = AnazhRealm._bewegungHaelt(obj, senke);
    if (og) AnazhRealm._diaetObjektGang(rend, ro, nbs._anazhGang, false);
    return true;
};
// DER STOFF-BLICK: r184 vergleicht die Stoff-Daten EINMAL je Stoff und Render (equals: `_renderId` · `_equal` · jeder Schlüssel
// gegen den Stoff; Farbe, Deckung … sind Klar-Felder ohne Melder). Zeichnet ein ruhendes Render-Objekt als erstes seines Stoffs
// im Render, vergleicht das Tor — derselbe Vergleich (vendor-anker pinnt ihn), equals() liest danach sein Urteil. Ein Wechsel ist
// die Regung des Stoffs (13: der Render seines Verbrauchs). Transmission (die Puffer-Größe je Render-Objekt) bleibt equals().
// true: der Stoff wechselte in diesem Render.
AnazhRealm._diaetStoffBlick = function (md, stoff, rid) {
    if (md._renderId === rid) return md._equal === false;
    if (stoff.transmission > 0) return true;
    md._renderId = rid;
    md._equal = true;
    for (const e in md) {
        if (e === "_renderId" || e === "_equal") continue;
        const t = md[e],
            s = stoff[e];
        if (t.equals !== undefined) {
            if (t.equals(s) !== false) continue;
            t.copy(s);
        } else if (s.isTexture === true) {
            if (t.id === s.id && t.version === s.version) continue;
            t.id = s.id;
            t.version = s.version;
        } else if (t === s) continue;
        else md[e] = s;
        md._equal = false;
        stoff._anazhStoffR = rid;
        AnazhRealm._regt(stoff);
        return true;
    }
    return false;
};
// DER WERT-STAND: die Zahlen eines Uniform-Werts in einen Stand `w` (`w.z` ab `w.i`, `w.anders` hebt jeder Wechsel) — die EINE
// Abflachung für den Programm-Melder und die Verweise (Zahl · Wahrheit · Textur Id+Version · Matrix · Farbe · Vektor, sonst
// die Identität).
AnazhRealm._diaetZahl = function (w, x) {
    if (w.z[w.i] !== x) {
        w.z[w.i] = x;
        w.anders = true;
    }
    w.i++;
};
AnazhRealm._diaetWert = function (w, v) {
    const z = AnazhRealm._diaetZahl;
    if (typeof v === "number" || typeof v === "boolean") z(w, +v);
    else if (v && v.isTexture === true) {
        z(w, v.id);
        z(w, v.version);
    } else if (v && (v.isMatrix4 === true || v.isMatrix3 === true)) for (const e of v.elements) z(w, e);
    else if (v && v.isColor === true) {
        z(w, v.r);
        z(w, v.g);
        z(w, v.b);
    } else if (v && typeof v.x === "number") {
        z(w, v.x);
        z(w, v.y);
        z(w, v.z === undefined ? 0 : v.z);
        z(w, v.w === undefined ? 0 : v.w);
    } else z(w, v);
};
// DER PROGRAMM-MELDER: die Texturen (6) und die freien Uniforms (9) eines Programms melden sich nicht — der Gang vergleicht sie
// EINMAL je Programm und Render (alle Render-Objekte des Programms binden dieselben Knoten) und meldet den Wechsel am Programm:
// `_anazhTexR` · `_anazhFreiR`, an denen jedes Render-Objekt seinen Verbrauch misst (`_diaetVorTextur`, `_diaetFreiAnders`).
AnazhRealm._diaetProgrammMelder = function (nbs, k) {
    if (k.texturen.length === 0 && k.frei.length === 0) return;
    const w = k.stand || (k.stand = { z: [], i: 0, anders: false });
    w.i = 0;
    w.anders = false;
    for (const n of k.texturen) {
        const t = n.value;
        AnazhRealm._diaetZahl(w, t ? t.id : -1);
        AnazhRealm._diaetZahl(w, t ? t.version : -1);
    }
    if (w.anders) nbs._anazhTexR = AnazhRealm._regt(nbs);
    w.anders = false;
    for (const u of k.frei) AnazhRealm._diaetWert(w, u.getValue());
    if (w.anders) nbs._anazhFreiR = AnazhRealm._regt(nbs);
};
// (11) DER OBJEKT-GANG (E1, Lehre 25): ein Objekt, das sich bewegt (Welt-Matrix), atmet (ein Objekt-Verweis) oder Knochen
// trägt, ändert nur seine EIGENEN Werte — die geteilten stellt der Gang je Render (`_diaetGeteiltSchreiben`). Bis E1 frischte
// es dafür voll auf (Vorher-Knoten, Geometrie, jeder Knoten, jede Gruppe): an Genesis Third je Bild acht Membranen, der Leib
// mit Knochen in Bild und Kaskade, Kopf, Plattform und Sonne. Jetzt stellt es seine Objekt-Knoten und lädt seine eigenen Gruppen.
// NACH EINGANG (E-Diät): es stellt nur die REGUNG und vergleicht je eigenem Uniform-Puffer nur ihre Uniforms — ein Stoff-
// Verweis behält, was sein Objekt zuletzt lud (sein Stoff-Stand (13) gleich), Texturen und Sampler folgen ihrem Wächter (6). VOLL (der
// Textur-Grund, eine Gruppe mit Puffer-Speicher) lädt der Vendor jede Bindung und vergleicht jede Uniform gegen den Wert ihres
// Knotens — darum stellt der volle Gang ALLE Objekt-Knoten (ein Stoff-Verweis trüge sonst den Wert des Render-Objekts, das ihn
// zuletzt stellte). Gemessen am Kopf e93134f4 (Radeon, Genesis Third, Stand, Profil 200 µs): 0,381 ms je Frame.
AnazhRealm._diaetObjektGang = function (rend, ro, k, voll) {
    const nf = rend._nodes.getNodeFrameForRender(ro);
    for (const n of k.eigenVor) nf.updateBeforeNode(n);
    const alle = ro.getBindings();
    if (voll === true || k.objektVoll === true) {
        for (const n of k.objekt) nf.updateNode(n);
        for (const n of k.eigenKnoten) nf.updateNode(n);
        for (const i of k.eigen) rend._bindings._update(alle[i], alle);
        return;
    }
    for (const n of k.regung) nf.updateNode(n);
    for (const n of k.eigenKnoten) nf.updateNode(n);
    for (const i of k.eigen)
        for (const b of alle[i].bindings) {
            if (b.isUniformBuffer !== true) continue;
            // ein Puffer ohne Uniform-Liste (die Knochen-Matrizen, r184 NodeUniformBuffer) lädt wie im Vendor bei jedem Gang
            let neu = !b.uniforms && b.update() === true;
            for (const u of b.uniforms || []) {
                const n = u.nodeUniform && u.nodeUniform.node;
                if (!(n && k.stoffUniform.has(n)) && b.updateByType(u) === true) neu = true;
            }
            if (neu) rend.backend.updateBinding(b);
            if (b.updateRanges.length > 0) b.clearUpdateRanges();
        }
};
// (10) Wechselte ein Objekt-Verweis des Programms seit dem letzten Blick dieses Render-Objekts? Ein Wechsel ist der Wert
// eines Stoffs, kein Bruch: EIN Refresh, kein Melder. Der erste Blick merkt (die Erst-Anlage lud eben hoch).
AnazhRealm._diaetVerweisAnders = function (obs, ro, k) {
    if (k.verweise.length === 0 || !ro.object) return false;
    const d = obs.getRenderObjectData(ro);
    const erst = !d._anazhVerweisW;
    const w = d._anazhVerweisW || (d._anazhVerweisW = { z: [], i: 0, anders: false });
    w.i = 0;
    w.anders = false;
    for (const n of k.verweise) AnazhRealm._diaetWert(w, n.getValueFromReference(ro.object));
    return w.anders && !erst;
};
// (9) DER UNIFORM-WÄCHTER (A1-n1): wechselte eine freie Uniform einer eigenen Gruppe, seit dieses Render-Objekt zuletzt
// verbrauchte? Die Diät lädt nur geteilte Gruppen hoch — eine Objekt-Uniform, die ein Schreiber stellt, fror unter ihr ein
// (D10-n1 die Ansicht des Spiegels, A1-n1 die Wolken-Uhr seines Himmels: Puffer 74,8 gegen Knoten 228,0). Jeder Wechsel lädt die
// eigene Gruppe im Objekt-Gang (11); `_uniformHeimatTeilen` lädt sie EINMAL je Render statt je Objekt. Den Wechsel meldet der
// Programm-Melder (EIN Vergleich je Programm und Render, bis E-Bauart je Render-Objekt und Pass).
AnazhRealm._diaetFreiAnders = function (ro, k) {
    return k.frei.length > 0 && ro.getNodeBuilderState()._anazhFreiR > (ro._anazhR === undefined ? -1 : ro._anazhR);
};
// (6) Wechselte eine Textur des Programms (Id oder Version), seit dieses Render-Objekt zuletzt verbrauchte? Der Programm-Melder
// meldet den Wechsel (bis E-Bauart verglich jedes Render-Objekt jede Textur in jedem Pass).
AnazhRealm._diaetVorTextur = function (ro) {
    return ro.getNodeBuilderState()._anazhTexR > (ro._anazhR === undefined ? -1 : ro._anazhR);
};
AnazhRealm._diaetGeteiltSchreiben = function (rend, ro, rid) {
    const nbs = ro.getNodeBuilderState();
    const k = nbs._anazhGang || (nbs._anazhGang = AnazhRealm._diaetGang(ro, nbs));
    // Die Reihenfolge des Vendors (updateBefore → updateForRender): erst alle Vorher-Knoten, dann die Knoten. Ein
    // Vorher-Knoten kann einen Render verschachteln (der Schatten am ersten Licht-Empfänger), und der stellt den EINEN
    // Node-Frame auf SEINE Kamera und SEIN Objekt — der Frame wird darum wie im Vendor je Vorher-Knoten und nach allen
    // Vorher-Knoten neu gestellt (ein vorher gemerkter Frame zeichnete das Hauptbild mit der Schatten-Kamera:
    // gate:kamera-treue ÄNDERUNG 0,10 statt 1). Der Stempel ist der RENDER-ABSCHNITT (rid, `rend.info.calls`, s. (5)):
    // ein Vorher-Knoten trägt den Abschnitt NACH seinem Ruf (der Render, den er verschachtelt, ist dann vorbei), Knoten
    // und Gruppen den Abschnitt nach allen Vorher-Knoten.
    let nf = null;
    for (const n of k.vor) {
        if (n._anazhVorRid === rid && n._anazhVorRuf === rend.info.calls) continue;
        rend._nodes.getNodeFrameForRender(ro).updateBeforeNode(n);
        n._anazhVorRid = rid;
        n._anazhVorRuf = rend.info.calls;
    }
    for (const n of k.eigenVor) rend._nodes.getNodeFrameForRender(ro).updateBeforeNode(n);
    const ruf = rend.info.calls;
    for (const n of k.knoten) {
        if (n._anazhRid === rid && n._anazhRuf === ruf) continue;
        n._anazhRid = rid;
        n._anazhRuf = ruf;
        (nf || (nf = rend._nodes.getNodeFrameForRender(ro))).updateNode(n);
    }
    if (k.eigenKnoten.length) {
        nf = nf || rend._nodes.getNodeFrameForRender(ro);
        for (const n of k.eigenKnoten) nf.updateNode(n);
    }
    // (12) DER FREMDE VERWEIS (E-Diät, s. (11)): EIN Wert je Render-Abschnitt, gestempelt an seiner geteilten Uniform (jedes
    // Programm trägt seinen eigenen Verweis-Knoten auf dieselbe Uniform) — vor den Gruppen, die sie laden. `_schattenBias` und
    // die Kaskaden-Karten setzen bias · normalBias · mapSize zur Laufzeit: der Wert folgt im nächsten Abschnitt; die Belichtung
    // (`_dayNightApplyBelichtung`, der EINE Schreiber) steht im Abschnitt nach ihrem Wechsel, das Szenen-Ziel trägt k = kBild.
    for (const n of k.fremd) {
        const u = n.node;
        if (u._anazhFremdRid === rid && u._anazhFremdRuf === ruf) continue;
        u._anazhFremdRid = rid;
        u._anazhFremdRuf = ruf;
        (nf || (nf = rend._nodes.getNodeFrameForRender(ro))).updateNode(n);
    }
    let alle = null;
    for (const g of k.gruppen) {
        if (g._anazhRid === rid && g._anazhRuf === ruf) continue;
        g._anazhRid = rid;
        g._anazhRuf = ruf;
        AnazhRealm._diaetGruppeLaden(rend, g, alle || (alle = ro.getBindings()), rid, ruf);
    }
    // DAS REGISTER: der Gang meldet, was sich am Programm ohne Melder änderte (Texturen nach den Vorher-Knoten, freie Uniforms)
    AnazhRealm._diaetProgrammMelder(nbs, k);
};
// (14) DIE GETEILTE GRUPPE LÄDT, WAS SICH ÄNDERTE (einheit 10, Markt Daetert 6.12.): r184 trägt die Welt-Uniforms (Kamera, Sonne,
// Himmel, Nebel, Zeit, Wind … — 115 Uniforms, 107 Knoten, 1 520 Byte) in der Render-Gruppe JEDES Programms, je Programm ein eigener
// Puffer; `Bindings._update` vergleicht beim ersten Zug eines Programms im Render-Abschnitt jede Uniform gegen ihren Puffer
// (`updateByType`). Gemessen an der Meister-Welt (Markt, Stand): 45 Gruppen je Bild, 3 872 Vergleiche, 537 Änderungen,
// 1,8 ms Haupt-Faden — die Kosten wuchsen mit der Zahl der STOFFE im Bild, nicht mit dem, was sich änderte. Jetzt prüft jeder
// Knoten seinen Wert EINMAL je Render-Abschnitt (`_diaetWertVersion`: eine Version, die jeder Wechsel hebt), und jede Gruppe
// vergleicht nur die Uniforms, deren Knoten seit ihrem letzten Laden eine neue Version trägt; geladen wird wie im Vendor
// (`updateByType` vergleicht und schreibt, `updateBinding` lädt die Bereiche). Die Profis: EIN Puffer der Ansicht je Bild
// (Unreal „View Uniform Buffer“, Unity SRP „UnityPerFrame/UnityPerCamera“) — die Welt-Konstanten kosten je Ansicht, nie je
// Stoff. Eine Gruppe mit Textur, Sampler oder Speicher-Puffer (oder ein Uniform ohne Knoten) lädt über den Vendor.
AnazhRealm._diaetGruppeLaden = function (rend, g, alle, rid, ruf) {
    const A0 = AnazhRealm._ansicht;
    A0.ladungen = (A0.ladungen | 0) + 1; // geladene geteilte Gruppen (15), lesbar je Bild
    (A0.geladen || (A0.geladen = new Set())).add(g); // welche: der Teiler (`_ladungenTeiler`) nennt, was sie trennt
    let L = g._anazhLaden;
    if (L === undefined) L = g._anazhLaden = AnazhRealm._diaetGruppeListe(g);
    if (L === null) return rend._bindings._update(g, alle);
    const N = rend._nodes;
    for (let j = 0; j < L.length; j++) {
        const e = L[j],
            b = e.b;
        if (N.updateGroup(b) === false) continue;
        if (e.u === null) {
            // ein Puffer-Knoten (r184 NodeUniformBuffer, `update` ist immer wahr): er lädt, wenn sein Inhalt seit dem letzten
            // Laden dieses Puffers eine neue Version trägt — ohne Knoten wie im Vendor bei jedem Laden
            const ver = e.n === null ? -2 : AnazhRealm._diaetPufferVersion(e.n, b.buffer, rid, ruf);
            if ((ver !== e.v || ver === -2) && b.update() === true) rend.backend.updateBinding(b);
            e.v = ver;
        } else {
            if (b.uniforms !== e.liste || b.uniforms.length !== e.u.length) AnazhRealm._diaetGruppeEintrag(e, b);
            let neu = false;
            const U = e.u,
                K = e.n,
                V = e.v;
            for (let i = 0; i < U.length; i++) {
                const n = K[i];
                const ver = n === null ? -2 : AnazhRealm._diaetWertVersion(n, U[i], rid, ruf);
                if (ver === V[i] && ver !== -2) continue;
                V[i] = ver;
                if (b.updateByType(U[i]) === true) neu = true;
            }
            if (neu) rend.backend.updateBinding(b);
        }
        if (b.updateRanges.length > 0) b.clearUpdateRanges();
    }
};
// die Liste einer geteilten Gruppe — null: sie trägt eine Bindung, die nur der Vendor lädt (Textur, Sampler, Speicher-Puffer)
AnazhRealm._diaetGruppeListe = function (g) {
    const L = [];
    for (const b of g.bindings) {
        if (b.isUniformBuffer !== true || !b.updateRanges) return null;
        const e = { b, liste: null, u: null, n: null, v: -1 };
        if (Array.isArray(b.uniforms) && typeof b.updateByType === "function") AnazhRealm._diaetGruppeEintrag(e, b);
        else if (b.isNodeUniformBuffer === true && typeof b.update === "function")
            e.n = (b.nodeUniform && b.nodeUniform.node) || null;
        else return null;
        L.push(e);
    }
    return L;
};
AnazhRealm._diaetGruppeEintrag = function (e, b) {
    e.liste = b.uniforms;
    e.u = b.uniforms.slice();
    e.n = e.u.map((u) => (u.nodeUniform && u.nodeUniform.node) || null);
    e.v = new Float64Array(e.u.length).fill(-1);
};
// Die Version des Werts eines Knotens im Render-Abschnitt (rid, ruf): beim ersten Blick des Abschnitts vergleicht er seinen Wert
// mit dem Stand des letzten Blicks (Zahl · Wahrheit · Matrix · Farbe · Vektor) und hebt bei einem Wechsel seine Version. Ein Wert
// anderer Art trägt je Blick eine neue Version (er lädt wie im Vendor).
AnazhRealm._diaetWertVersion = function (n, u, rid, ruf) {
    if (n._anazhWRid === rid && n._anazhWRuf === ruf) return n._anazhWV;
    n._anazhWRid = rid;
    n._anazhWRuf = ruf;
    const v = u.getValue();
    const s = n._anazhWS || (n._anazhWS = new Float64Array(17));
    let anders = n._anazhWV === undefined,
        i = 0;
    if (typeof v === "number" || typeof v === "boolean") {
        if (s[0] !== +v) [s[0], anders] = [+v, true];
        i = 1;
    } else if (v && (v.isMatrix4 === true || v.isMatrix3 === true)) {
        const E = v.elements;
        for (; i < E.length; i++) if (s[i] !== E[i]) [s[i], anders] = [E[i], true];
    } else if (v && (v.isColor === true || typeof v.x === "number")) {
        const c = v.isColor === true;
        const w = [
            c ? v.r : v.x,
            c ? v.g : v.y,
            c ? v.b : v.z === undefined ? 0 : v.z,
            c || v.w === undefined ? 0 : v.w,
        ];
        for (; i < 4; i++) if (s[i] !== w[i]) [s[i], anders] = [w[i], true];
    } else anders = true;
    if (s[16] !== i) [s[16], anders] = [i, true];
    if (anders) n._anazhWV = (n._anazhWV | 0) + 1;
    return n._anazhWV;
};
// die Version des Inhalts eines Puffer-Knotens im Render-Abschnitt — derselbe Vergleich über sein Feld (EINMAL je Abschnitt)
AnazhRealm._diaetPufferVersion = function (n, a, rid, ruf) {
    if (n._anazhWRid === rid && n._anazhWRuf === ruf) return n._anazhWV;
    n._anazhWRid = rid;
    n._anazhWRuf = ruf;
    let s = n._anazhWS,
        anders = n._anazhWV === undefined;
    if (!a || typeof a.length !== "number") anders = true;
    else {
        if (!s || s.length !== a.length) [s, anders] = [(n._anazhWS = new Float64Array(a.length)), true];
        for (let i = 0; i < a.length; i++) if (s[i] !== a[i]) [s[i], anders] = [a[i], true];
    }
    if (anders) n._anazhWV = (n._anazhWV | 0) + 1;
    return n._anazhWV;
};
// (15) DIE EINE ANSICHT — das Register und die Glieder (die Methode `_ansichtEinsetzen` oben). Das Register
// überlebt den Tausch: jedes gebaute Programm trägt die Glieder in DIESER Folge.
AnazhRealm._ansicht = AnazhRealm._ansicht || {
    gruppe: null,
    glieder: [],
    typ: new Map(),
    name: new Map(),
    steller: [],
    rid: -1,
    ruf: -1,
    abschnitte: 0,
    ladungen: 0,
};
// DIE GLIEDER DER ANSICHT beim Namen des Vendors (r184 `camera*`, je eine Uniform mit Render-Takt) — die feste Folge der Gruppe
AnazhRealm.ANSICHT = Object.freeze([
    "cameraProjectionMatrix",
    "cameraViewMatrix",
    "cameraPosition",
    "cameraNear",
    "cameraFar",
    "cameraProjectionMatrixInverse",
    "cameraWorldMatrix",
    "cameraNormalMatrix",
    "cameraViewport",
]);
// DAS GLIED: eine Kamera-Uniform der geteilten Render-Gruppe zieht beim ersten Blick in die Gruppe `ansicht` und tritt dem Register
// bei (in der Folge von `ANSICHT`); das erste Glied eines Bauers legt ALLE Glieder in seine Gruppe — jedes unter seinem Namen
AnazhRealm._ansichtGlied = function (b, roh, node, typ, stufe, name) {
    const A = AnazhRealm._ansicht;
    if (!node || !node.groupNode || !A.gruppe || stufe === "compute") return roh.call(b, node, typ, stufe, name);
    if (A.fassung !== AnazhRealm.ANSICHT_FASSUNG) AnazhRealm._ansichtFassung(false);
    // die Sätze der Welt beim ersten Bau eines Programms der Welt-Szene (vorher bauen nur Tafeln, Ladebild, Umgebung) — und bei
    // jedem weiteren, solange ein Satz neu entstand (`fassungen` zählt, wie oft die Folge wuchs)
    const wirt = AnazhRealm._ansichtWirt();
    const st = wirt && wirt.state;
    if (st && b.scene && b.scene === st.scene && b._anazhSatz !== true) {
        b._anazhSatz = true;
        AnazhRealm._ansichtFassung(true);
    }
    const g = node.groupNode; // nach der Fassung: ein Wert der Welt steht jetzt in der Ansicht
    if (g !== A.gruppe) {
        const k = node.isUniformNode === true && g.shared === true && g.name === "render" ? AnazhRealm.ANSICHT.indexOf(node.name) : -1; // prettier-ignore
        if (k < 0) return roh.call(b, node, typ, stufe, name);
        AnazhRealm._ansichtNeu(node, k, typ);
    }
    if (b._anazhAnsicht !== true) {
        b._anazhAnsicht = true;
        for (const x of A.glieder) {
            if (!A.typ.has(x)) A.typ.set(x, x.getNodeType(b)); // der Typ, den der Vendor dem Knoten gibt (einmal, am ersten Bau)
            roh.call(b, x, A.typ.get(x), stufe, A.name.get(x));
        }
        const gruppe = b.uniformGroups[A.gruppe.name];
        if (gruppe) gruppe._anazhAnsicht = true;
    }
    return roh.call(b, node, typ, stufe, A.name.get(node));
};
// (16) DIE WELT-WERTE IN DER ANSICHT (takt 33, 7.12.): neben der Kamera trug die Render-Gruppe JEDES Programms die Sätze der Welt —
// die Heimat (`_uniformHeimatTeilen`: Wind, Luft, Atmosphäre, Jahreszeit, Himmel, Wasser …), die Stufen des Blicks (`lodUniforms`),
// die Uhr der TSL (`time` · `deltaTime` · `frameId`) — und zwar NUR die, die sein Graph liest. Gemessen im Studio des Bilds (Renderer
// der Welt, Haus + zehn Leiber, Teiler `_ladungenTeiler`): 17 Folgen der Render-Gruppe mit 66–79 Gliedern, getrennt an
// `lodUniforms.*` und `atmoUniforms.*` (6 von 17) — ein Programm, das die Stufen liest, und eines, das sie nicht liest, teilen
// keine Bindegruppe; 18 Ladungen je Bild bei 3 Abschnitten. Am Markt Daetert 97 geteilte Ladungen je Bild, ruhend 4,76 ms.
// Die Profis legen jeden Welt-Wert in EINEN Puffer mit FESTER Folge, im Code erklärt (Unreal `FViewUniformShaderParameters`, wgpu
// Best Practices: Gruppen nach Takt — Bild 0 · Pass 1 · Stoff 2; Chrome for Developers 2025: die Kamera in Gruppe 0, EIN
// writeBuffer je Bild). DIE FASSUNG: beim ersten Bau (nach dem Laden oder dem Tausch dieser Datei) trägt sie VOR jedem Programm
// jeden Wert der Welt ein, den es dann gibt — die Kamera (`ANSICHT`), die Uhr der TSL, den Stempel der Bewegung und jedes Glied
// eines Satzes des Zustands (`state.<satz>.<glied>`, eine Ebene tiefer für Untersätze) in der Render-Gruppe, in der Folge ihrer
// NAMEN (nie der Geburt: der Text jedes Programms ist eine Funktion des Codes, der Pipeline-Cache des Browsers trifft am
// Zweit-Boot). Danach zieht kein Glied mehr zu: ein Satz, der erst später entsteht, bleibt in seiner Render-Gruppe (laut gezählt:
// der Teiler nennt ihn). Jedes Programm trägt so DIESELBE Folge der Ansicht und teilt die EINE Bindegruppe je Render-Kontext.
// Nur Werte, die in einen Puffer passen (Zahl, Vektor, Farbe, Matrix — nie Textur, Reihe, Wahrheit: r184 TextureNode ist auch
// ein UniformNode, er gehört nie in eine Struktur), nie ein Wert mit Takt je Zeichen-Objekt (`object` liest frame.object).
AnazhRealm.ANSICHT_FASSUNG = 2;
AnazhRealm.ANSICHT_MAX = 512;
AnazhRealm._ansichtFassung = function (mitSaetzen) {
    const A = AnazhRealm._ansicht;
    A.fassung = AnazhRealm.ANSICHT_FASSUNG;
    const vorN = A.glieder.length;
    const T = THREE.TSL;
    const rg = T.renderGroup;
    const vorab = [];
    // die Kamera in der Folge von `ANSICHT` (Rang 0–99) — auch die, die das erste Programm nicht liest
    AnazhRealm.ANSICHT.forEach((k, i) => vorab.push([T[k], i, k]));
    for (const k of ["time", "deltaTime", "frameId"]) vorab.push([T[k], 100, "a_" + k]);
    if (AnazhRealm.__bewegungU) vorab.push([AnazhRealm.__bewegungU.bild, 100, "a_bewegungBild"]);
    // DIE SÄTZE: am Zustand (`state.<satz>.<glied>`) und am Wirt selbst (`this._<satz>.<glied>` — Rückstrahl, Kontakt, Licht-Wurf,
    // Luft halten ihren Satz dort), je zwei Ebenen tief über schlichte Objekte und Reihen von Uniformen; in der Folge der Namen
    const sammle = (o, pfad, tiefe) => {
        if (!o || typeof o !== "object") return;
        if (o.isUniformNode === true) return void vorab.push([o, 100, "a" + pfad]);
        if (tiefe === 0) return;
        const reihe = Array.isArray(o);
        if (!reihe && Object.getPrototypeOf(o) !== Object.prototype) return;
        const K = reihe ? o.map((_, i) => i) : Object.keys(o).sort();
        if (K.length > 64) return; // ein Lager (Chunks, Rezepte, Caches), kein Satz
        for (const k of K) sammle(o[k], pfad + "_" + k, tiefe - 1);
    };
    const wirt = mitSaetzen ? AnazhRealm._ansichtWirt() : null;
    if (wirt) {
        const st = wirt.state || {};
        for (const s of Object.keys(st).sort()) sammle(st[s], "_" + s, 2);
        for (const s of Object.keys(wirt).sort()) if (s !== "state") sammle(wirt[s], "_" + s, 2);
    }
    for (const [u, k, n] of vorab) {
        if (A.name.has(u) || !AnazhRealm._ansichtFaehig(u, rg, k < 100)) continue;
        if (A.glieder.length >= AnazhRealm.ANSICHT_MAX) A.voll = (A.voll | 0) + 1;
        else AnazhRealm._ansichtNeu(u, k, null, n);
    }
    if (A.glieder.length > vorN) A.fassungen = (A.fassungen | 0) + 1;
};
// der Wirt, dessen Sätze die Fassung liest: die Welt (`window.anazhRealm`, dirigent-ankunft) oder die Bühne, die ihn nennt (worlds/bild)
AnazhRealm._ansichtWirt = function () {
    return AnazhRealm._ansicht.wirt || globalThis.anazhRealm || null;
};
// passt der Knoten in den Puffer der Ansicht? Die Kamera beim Namen (ihr Wert entsteht erst im Takt), sonst ein Zahl-Wert
AnazhRealm._ansichtFaehig = function (u, rg, kamera) {
    if (!u || u.isUniformNode !== true || u.isTextureNode === true || u.isUniformArrayNode === true) return false;
    if (u.groupNode !== rg || typeof u.getUpdateType !== "function" || u.getUpdateType() === "object") return false;
    if (kamera) return true;
    const v = u.value;
    if (typeof v === "number") return true;
    return !!v && (v.isMatrix4 === true || v.isMatrix3 === true || v.isColor === true || v.isVector2 === true || v.isVector3 === true || v.isVector4 === true); // prettier-ignore
};
// EIN NEUES GLIED: es zieht in die Gruppe `ansicht` unter einem freien Namen (ein Bezeichner des WGSL), in der Folge seines Rangs —
// die Kamera nach `ANSICHT` (0–99), jeder andere Wert nach der Folge seines Eintrags (ab 100: was später zuzieht, steht hinten)
AnazhRealm._ansichtNeu = function (node, k, typ, name) {
    const A = AnazhRealm._ansicht;
    node.groupNode = A.gruppe;
    const basis = String(name || node.name || "a_glied").replace(/[^A-Za-z0-9_]/g, "_");
    const belegt = new Set(A.name.values());
    let n = basis;
    for (let i = 1; belegt.has(n); i++) n = basis + i;
    A.name.set(node, n);
    if (typ) A.typ.set(node, typ);
    if (!A.rang) A.rang = new Map();
    A.rang.set(node, k < 100 ? k : 100 + A.rang.size);
    A.glieder.push(node);
    A.glieder.sort((x, y) => (A.rang.get(x) ?? AnazhRealm.ANSICHT.indexOf(x.name)) - (A.rang.get(y) ?? AnazhRealm.ANSICHT.indexOf(y.name))); // prettier-ignore
    if (node.getUpdateType() !== "none") A.steller.push(node);
};
// (17) DER UMBAU DER ALTEN FASSUNG (takt 33, 7.12.; Koordinator: „was sich nicht tauschen lässt, ist eine fehlende Fähigkeit“): ein
// Programm trägt die Folge der Ansicht, mit der es gebaut wurde — wächst die Fassung (16: ein Tausch dieses Buchs, ein später Satz),
// zeichnet jedes stehende Programm mit seiner alten Folge weiter, und jede alte Folge ist eine Ladung mehr je Abschnitt (Studio des
// Bilds: kalt 19 → 6 Ladungen je Bild, heiß getauscht 19 → 22). r184 baut ein Programm nur neu, wenn der Schlüssel seines
// Render-Objekts wechselt (`RenderObjects.get`: `initialCacheKey !== getCacheKey()` → `dispose`, der Knoten-Bau aus `nodeBuilderCache`
// unter demselben Schlüssel) — die Fassung steht in keinem Schlüssel. Hier baut jedes Render-Objekt mit alter Folge seinen Bau neu,
// IN RATEN an der EINEN Frist der Bau-Arbeit (`_knotenRate`, bild-kosten: Schritt für Schritt in seinem Pass, ein Bau je Schlüssel
// im Flug), und zeichnet bis dahin mit dem alten weiter (sein `_nodeBuilderState`, seine Bindegruppen, seine Pipeline) — kein Bild
// ohne ihn. Steht der neue Bau, tauscht es wie ein Render-Objekt, das r184 verwirft (`onDispose`: Pipeline, eigene Bindegruppen,
// Knoten), nur ohne neues Objekt: die geteilten Gruppen bleiben (andere Programme zeichnen mit ihnen), die Pipeline steht dann
// schon (18: im Voraus und asynchron angelegt, der Tausch findet sie im Cache). Ein Bündel zeichnet im Abspiel aus seiner
// Aufnahme: es nimmt neu auf, und der Tausch geht in der Aufnahme. Der Rufer: `_diaetRefresh` (jedes Render-Objekt der Diät, vor
// allem anderen); true = getauscht, der volle Gang folgt.
AnazhRealm._ansichtAlt = function (nbs) {
    const A = AnazhRealm._ansicht;
    for (const g of nbs.bindings || [])
        for (const b of g.bindings || []) {
            const U = b.uniforms;
            if (!U) continue;
            if (b.groupNode === A.gruppe) {
                if (U.length !== A.glieder.length) return true;
                continue;
            }
            for (const u of U) if (u.nodeUniform && u.nodeUniform.node && u.nodeUniform.node.groupNode === A.gruppe) return true; // prettier-ignore
        }
    return false;
};
AnazhRealm._ansichtUmbau = function (rend, ro) {
    const A = AnazhRealm._ansicht;
    const nbs = ro._nodeBuilderState;
    if (!A.gruppe || !nbs) return false;
    if (nbs._anazhFassung !== A.fassungen)
        [nbs._anazhFassung, nbs._anazhAlt] = [A.fassungen, AnazhRealm._ansichtAlt(nbs)];
    if (nbs._anazhAlt !== true) return false;
    const welt = AnazhRealm._ansichtWirt();
    if (!welt || typeof welt._knotenRate !== "function") return false;
    const jetzt = performance.now();
    const fid = rend._nodes.nodeFrame.frameId;
    let U = A.umbau;
    if (!U || U.welle !== A.fassungen) {
        // eine neue Welle: die Vorbauten der alten, die nie tauschten (ihr Objekt fiel, ihr Bau ist überholt), geben ihren Halt frei
        if (U) for (const V of U.offen) AnazhRealm._ansichtVorbauLos(V);
        U = A.umbau = { welle: A.fassungen, ab: jetzt, bis: 0, bildAb: fid, bildBis: 0, n: 0, alt: (U && U.alt) || new Map(), je: new WeakMap(), vor: new WeakMap(), offen: new Set(), vorbau: 0, angelegt: 0, synchron: 0, buendel: 0, abgesagt: 0, laengst: 0, bild: -1, wartendJetzt: 0, wartendLetzt: 0, rend }; // prettier-ignore
    }
    // wie viele alte Programme in diesem Bild noch umbauen (der Stand `_ansichtUmbauStand` nennt sie)
    if (U.bild !== fid) [U.bild, U.wartendLetzt, U.wartendJetzt] = [fid, U.wartendJetzt, 0];
    U.wartendJetzt++;
    // je altes Programm, woran es hängt (der Teiler nennt es beim Namen): sein Bau in Raten, die Aufnahme seines Bündels
    const wo = `${(ro.material && (ro.material.name || ro.material.type)) || "?"}@${(ro.object && (ro.object.name || ro.object.type)) || "?"}`; // prettier-ignore
    U.alt.set(nbs, "baut " + wo);
    const N = rend._nodes;
    const d = N.get(ro);
    if (U.je.get(ro) !== nbs) {
        // der Umbau beginnt: der alte Bau verlässt den Bau-Cache seines Schlüssels (ein Zwilling nimmt den neuen), das Render-Objekt
        // zeichnet mit ihm weiter — und der stehende Wurf baut seinen Knoten mit dem EINEN Filter, bevor ein Programm neu baut
        // (bild-schatten `_wurfEinKnoten`, sonst trüge jeder Neubau zwei eigene Uniformen des Vendor-Rumpfs; einmal je Wurf)
        if (typeof welt._wurfEinKnoten === "function") welt._wurfEinKnoten(welt._lichtWurfK);
        U.je.set(ro, nbs);
        const key = N.getForRenderCacheKey(ro);
        if (N.nodeBuilderCache.get(key) === nbs) N.nodeBuilderCache.delete(key);
        if (d.nodeBuilderState === nbs) d.nodeBuilderState = undefined;
    }
    if (d.nodeBuilderState === undefined && !welt._knotenRate(N, ro, welt._erstZeichnungStand())) return false;
    const neu = d.nodeBuilderState;
    if (!neu || neu === nbs) return false;
    // (18) DIE PIPELINE IM VORAUS: steht der neue Bau, legt der Vorbau seine Pipeline asynchron an (an der Frist der Bau-Arbeit) —
    // getauscht wird erst, wenn sie steht; bis dahin zeichnet die alte Fassung
    let V = U.vor.get(ro);
    if (V === undefined || V.neu !== neu) {
        if (V !== undefined) (AnazhRealm._ansichtVorbauLos(V), U.offen.delete(V));
        // neue Programme (Shader-Module: der GPU-Prozess prüft ihren Text, bevor er das nächste Bild nimmt) höchstens
        // `ANSICHT_VORBAU_PROGRAMME` je Bild — ein Zwilling, dessen Programme schon stehen, geht ohne Deckel
        const P = rend._pipelines;
        const progNeu = +!P.programs.vertex.has(neu.vertexShader) + +!P.programs.fragment.has(neu.fragmentShader);
        if (progNeu > 0) {
            if (U.progBild !== fid) [U.progBild, U.progN] = [fid, 0];
            if (U.progN >= AnazhRealm.ANSICHT_VORBAU_PROGRAMME) return (U.alt.set(nbs, "Programme " + wo), false);
        }
        if (!AnazhRealm._ansichtVorbauDarf(welt)) return (U.alt.set(nbs, "Frist " + wo), false);
        U.progN = (U.progBild === fid ? U.progN : 0) + progNeu;
        U.progBild = fid;
        V = AnazhRealm._ansichtVorbau(rend, ro, neu, welt);
        U.vor.set(ro, V);
        U.offen.add(V);
        U.vorbau++;
        if (V.angelegt) U.angelegt++;
    }
    const steht = AnazhRealm._ansichtVorbauSteht(rend, V);
    if (steht === "abgesagt") {
        if (V.gemeldet !== true) {
            V.gemeldet = true;
            U.abgesagt++;
            if (typeof welt._bruchMelden === "function")
                welt._bruchMelden(`ANSICHT-UMBAU: die Pipeline des neuen Baus von ${wo} wurde abgesagt — es zeichnet mit der alten Fassung weiter`); // prettier-ignore
        }
        return (U.alt.set(nbs, "abgesagt " + wo), false);
    }
    if (steht !== true) return (U.alt.set(nbs, "Pipeline " + wo), false);
    if (ro.bundle && rend._currentRenderBundle === null) {
        if (ro.bundle.needsUpdate !== true) U.buendel++;
        ro.bundle.needsUpdate = true;
        U.alt.set(nbs, "bündel " + wo);
        return false;
    }
    nbs.usedTimes--;
    for (const g of ro._bindings || []) {
        const b0 = g.bindings && g.bindings[0];
        if (b0 && b0.groupNode && b0.groupNode.shared === true) continue;
        rend.backend.deleteBindGroupData(g);
        rend._bindings.delete(g);
    }
    rend._pipelines.delete(ro);
    // die Bindegruppen des Vorbaus (angelegt an der Sicht des neuen Baus) tragen ab jetzt; der synchrone Gang (`zeichne` →
    // `P.updateForRender`) findet Programme und Pipeline in den Caches des Vendors und übersetzt nichts — dann fällt der Halt
    ro._nodeBuilderState = ro._monitor = null;
    ro._bindings = V.fehler ? null : V.bindings;
    ro.attributes = ro.attributesId = ro.vertexBuffers = null;
    ro._anazhObs = null;
    // fände der synchrone Gang die Pipeline nicht im Cache, entstünde sie im Bild — gezählt (das Soll ist 0)
    if (V.fehler || !V.pipe || rend._pipelines.caches.get(V.pipe.cacheKey) !== V.pipe) U.synchron++;
    AnazhRealm._ansichtVorbauLos(V);
    U.offen.delete(V);
    U.vor.delete(ro);
    U.je.delete(ro);
    U.n++;
    [U.bis, U.bildBis] = [jetzt, rend._nodes.nodeFrame.frameId];
    return true;
};
// (18) DIE PIPELINE IM VORAUS (takt 34, 7.12.; Koordinator: „der Umbau eines Programms hält die Welt nie an“): bis hier tauschte (17)
// am Render-Objekt, sobald der neue Knoten-Bau stand, und die Pipeline entstand danach SYNCHRON im Bild (`zeichne` →
// `P.updateForRender` → `device.createRenderPipeline`: der GPU-Prozess übersetzt, bevor er das nächste Bild zeigt) — für jedes
// Programm, dessen Bau in diesem Bild fertig wurde (Meister-Welt 7.12. 10:28, Markt Daetert: ein Bild 1 014 ms, 2 s später starb die
// Tür; Studio des Bilds mit dem Bündel des Markts: 6 synchrone Pipelines im Umbau). Die Profis legen die Pipeline an, BEVOR das Bild
// sie braucht, und zeichnen bis dahin das Alte (Epic, PSO Precaching 2024: asynchron beim Laden der Komponente, Hitch-Schwelle
// 20 ms, 117 ms „noticeable by the player“; WebGPU `createRenderPipelineAsync`). Der Weg des Vendors (r184 `Pipelines.getForRender(ro,
// versprechen)`, gelesen in vendor/three.webgpu.min.js): Programme je Shader-Text (`programs.vertex/fragment`), die Pipeline je
// Programm-ids und Zustand des Stoffs und Ziels (`_getRenderCacheKey`) in `caches`; mit Versprechen-Liste baut das Backend sie über
// `createRenderPipelineAsync`. DER VORBAU stellt das Render-Objekt für EINEN Zug auf den neuen Bau (Bau, Bindegruppen, Attribute — nie
// eine Sicht `Object.create(ro)`), legt die Bindegruppen des neuen Baus an (ihr Layout trägt die Pipeline) und die Pipeline mit
// Versprechen, und stellt es zurück: es zeichnet weiter mit seiner alten Pipeline. Der Halt (`usedTimes` an Pipeline und Programmen)
// hält sie im Cache, bis getauscht ist. Einen Vorbau beginnt nur, wer das Pflicht-Stück der Knoten-Arbeit trägt oder unter der
// EINEN Frist steht (`_bauStueck` · `_bauFrist`, wie `_knotenRate`). Die Frist misst nur den Haupt-Faden: das Shader-Modul eines neuen
// Programms prüft der GPU-Prozess in seiner EINEN Schlange vor dem nächsten Bild (nur die Übersetzung der Pipeline geht asynchron) —
// darum höchstens vier neue Programme je Bild (Schätzung, nicht gemessen: wenige ms je Modul, vier unter Epics 20 ms).
AnazhRealm.ANSICHT_VORBAU_PROGRAMME = 4;
AnazhRealm._ansichtVorbauDarf = function (welt) {
    if (typeof welt._bauStueck !== "function" || typeof welt._bauFrist !== "function") return true;
    return welt._bauStueck("knoten", performance.now() >= welt._bauFrist("knoten", true));
};
// → { neu, bindings, pipe, angelegt (eine neue Pipeline im Cache, sonst teilte sie ein Zwilling), fehler }
AnazhRealm._ansichtVorbau = function (rend, ro, neu, welt) {
    const P = rend._pipelines;
    const s = P.get(ro);
    const alt = [ro._nodeBuilderState, ro._bindings, ro._monitor, ro.attributes, ro.attributesId, ro.vertexBuffers, ro.pipeline, s.pipeline]; // prettier-ignore
    const V = { neu, bindings: null, pipe: null, angelegt: false, fehler: null, ab: performance.now() };
    const n0 = P.caches.size;
    try {
        ro._nodeBuilderState = neu;
        ro._bindings = ro._monitor = null;
        ro.attributes = ro.attributesId = ro.vertexBuffers = null;
        s.pipeline = undefined; // `_needsRenderUpdate`: ohne Pipeline geht der Vendor den ganzen Weg (Programme, Schlüssel, Cache)
        V.bindings = rend._bindings.getForRender(ro);
        V.pipe = P.getForRender(ro, []);
        V.angelegt = P.caches.size > n0;
    } catch (e) {
        // laut, nie still: der Tausch geht dann den Weg des Vendors im Bild (synchron), der Grund steht im Bruch-Buch
        V.fehler = String((e && e.message) || e);
        V.pipe = null;
        if (typeof welt._bruchMelden === "function") welt._bruchMelden(`ANSICHT-VORBAU: ${V.fehler}`, e);
    } finally {
        [ro._nodeBuilderState, ro._bindings, ro._monitor, ro.attributes, ro.attributesId, ro.vertexBuffers, ro.pipeline, s.pipeline] = alt; // prettier-ignore
    }
    return V;
};
// steht die Pipeline des Vorbaus? true · false (im Bau) · "abgesagt" (r184 markiert sie `error`: sie zeichnete nie)
AnazhRealm._ansichtVorbauSteht = function (rend, V) {
    if (V.fehler || !V.pipe) return true;
    const h = rend.backend.get(V.pipe);
    if (h.error === true) return "abgesagt";
    return h.pipeline !== undefined && h.pipeline !== null;
};
// der Halt fällt (einmal): Pipeline und Programme zählen nur noch ihre Zeichner
AnazhRealm._ansichtVorbauLos = function (V) {
    const p = V && V.pipe;
    if (!p || V.los === true) return;
    V.los = true;
    p.usedTimes--;
    if (p.vertexProgram) p.vertexProgram.usedTimes--;
    if (p.fragmentProgram) p.fragmentProgram.usedTimes--;
};
// DER STAND DES UMBAUS (`/akt` → `leistung.bild_kosten.umbau`, das Maß `bildgang` im Studio): die Welle, wie viele alte Programme im
// letzten Bild noch umbauten, Vorbauten (davon neu angelegte Pipelines), getauscht, Bündel, die neu aufnahmen, abgesagte Pipelines,
// das längste Bild der Welle (bis 30 Bilder nach dem letzten Tausch, `_ansichtStellen`) und ihre Bilder
AnazhRealm._ansichtUmbauStand = function () {
    const U = AnazhRealm._ansicht.umbau;
    if (!U) return null;
    const fid = U.rend && U.rend._nodes ? U.rend._nodes.nodeFrame.frameId : U.bild;
    return {
        welle: U.welle,
        wartend: fid - U.bild > 1 ? 0 : U.wartendLetzt,
        vorbau: U.vorbau | 0,
        angelegt: U.angelegt | 0,
        synchron: U.synchron | 0,
        getauscht: U.n,
        buendel: U.buendel | 0,
        abgesagt: U.abgesagt | 0,
        laengst_ms: +(U.laengst || 0).toFixed(1),
        bilder: (U.bildBis || U.bild) - U.bildAb,
    };
};
// DER TEILER DER LADUNGEN (takt 33, 7.12.): r184 teilt eine geteilte Bindegruppe nur bei GLEICHER Folge ihrer Knoten (`_getBindGroup`
// schlüsselt die Knoten-ids, je Render-Kontext) — jede eigene Folge ist eine eigene Ladung je Abschnitt. Der Teiler liest die
// Gruppen, die seit seinem letzten Ruf luden (`_diaetGruppeLaden`), fasst sie zu Folgen und nennt die Glieder, die Folgen
// trennen: ein Glied in c von n Folgen trennt c · (n − c) Paare, das größte zuerst. So sieht jeder Macher nach seinem Tausch,
// welcher Wert das Teilen bricht. → { gruppen, folgen, glieder (je Folge, absteigend), teiler: ["<Glied> c/n", …] }
AnazhRealm._ladungenTeiler = function (wirt = globalThis.anazhRealm, max = 10) {
    const A = AnazhRealm._ansicht;
    // die Namen der Sätze des Zustands (`state.<satz>.<glied>`, die Heimat `_uniformHeimatTeilen`) — nur zum Nennen, beim Ruf
    const satz = new Map();
    const st = (wirt && wirt.state) || {};
    for (const s of Object.keys(st)) {
        const o = st[s];
        if (!o || typeof o !== "object" || o.isObject3D || o.isUniformNode) continue;
        for (const k of Object.keys(o)) if (o[k] && o[k].isUniformNode === true) satz.set(o[k], s + "." + k);
    }
    A.satzName = satz;
    const G = [...(A.geladen || [])];
    A.geladen = new Set();
    const U = A.umbau;
    const altW = U ? [...U.alt.values()] : [];
    if (U) U.alt = new Map();
    const folgen = new Map();
    for (const g of G) {
        const knoten = [];
        for (const b of g.bindings || [])
            for (const u of b.uniforms || []) if (u.nodeUniform && u.nodeUniform.node) knoten.push(u.nodeUniform.node);
        const k = (g.name || "?") + ":" + knoten.map((n) => n.id).join(",");
        if (!folgen.has(k)) folgen.set(k, knoten);
    }
    const n0 = folgen.size;
    const zahl = new Map();
    for (const L of folgen.values()) for (const n of new Set(L)) zahl.set(n, (zahl.get(n) | 0) + 1);
    const teiler = [...zahl]
        .filter(([, c]) => c < n0)
        .map(([n, c]) => [n, c, c * (n0 - c)])
        .sort((a, b) => b[2] - a[2])
        .slice(0, max);
    return {
        gruppen: G.length,
        folgen: n0,
        fassungen: A.fassungen | 0, // wie oft die Folge der Ansicht wuchs (16): jedes Wachsen ist eine Folge mehr
        voll: A.voll | 0,
        // (17) die Programme, die seit dem letzten Ruf mit alter Folge zeichneten (0 ist das Soll), die getauschten der jüngsten
        // Fassung, die Sekunden und die Bilder von ihrem ersten Umbau bis zum letzten Tausch (ein Fenster ohne Bilder baut nicht:
        // die Bilder sind das Maß, die Sekunden die Wanduhr)
        alt: altW.length,
        alt_wo: altW.slice(0, max).join(" · "),
        umbau: U ? U.n : 0,
        umbau_s: U && U.bis ? +((U.bis - U.ab) / 1000).toFixed(2) : 0,
        umbau_bilder: U && U.bis ? U.bildBis - U.bildAb : 0,
        glieder: [...folgen.values()].map((L) => L.length).sort((a, b) => b - a),
        teiler: teiler.map(([n, c]) => `${AnazhRealm._gliedName(n)} ${c}/${n0}`),
        // die größte Folge beim Namen ihrer Glieder (Gruppe: Glieder) — was eine Render-Gruppe noch trägt
        groesste: (([k, L]) => (k ? k.split(":")[0] + ": " + L.map(AnazhRealm._gliedName).join(" ") : ""))(
            [...folgen].filter(([k]) => !k.startsWith(A.gruppe ? A.gruppe.name + ":" : "\0")).sort((x, y) => y[1].length - x[1].length)[0] || [] // prettier-ignore
        ),
    };
};
// der Name eines Glieds: sein Name, sein Satz der Welt (`satzName`) oder Nummer · Typ · Takt
AnazhRealm._gliedName = function (n) {
    const S = AnazhRealm._ansicht.satzName;
    const name = n.name || (S && S.get(n)) || "#" + n.id;
    const v = n.value;
    const typ =
        n.nodeType ||
        (typeof v === "number" ? "float" : v && v.isMatrix4 ? "mat4" : v && v.isColor ? "color" : v && v.isVector4 ? "vec4" : v && v.isVector3 ? "vec3" : v && v.isVector2 ? "vec2" : "?"); // prettier-ignore
    return `${name}:${typ}:${typeof n.getUpdateType === "function" ? n.getUpdateType() : "?"}`;
};
// DIE ANSICHT STELLEN: EINMAL je Render-Abschnitt (Render-Id, `info.calls` — (5)), vor dem ersten Laden ihrer Gruppe — die Steller
// auf dem Rahmen des Render-Objekts, das lädt (Kamera dieses Renders), und die Version der Gruppe: jede ihrer Bindegruppen lädt so
// genau einmal je Abschnitt (r184 `updateGroup` vergleicht die Version des Gruppen-Knotens)
AnazhRealm._ansichtStellen = function (N) {
    const A = AnazhRealm._ansicht;
    const nf = N.nodeFrame;
    const rid = nf.renderId,
        ruf = N.renderer.info.calls;
    if (A.rid === rid && A.ruf === ruf) return;
    A.rid = rid;
    A.ruf = ruf;
    A.abschnitte++;
    // DIE FASSUNG NACH DEM TAUSCH (16, 17): ein Tausch dieses Buchs fasst die Welt-Werte im nächsten Abschnitt, nie erst beim
    // nächsten Bau eines Programms (an der Meister-Welt 7.12. baute nach dem Tausch keins: die Ansicht blieb bei 7 Gliedern, der
    // Umbau begann nie); jedes Wachsen stellt die alten Programme in den Umbau
    if (A.gefasst !== AnazhRealm._ansichtFassung) {
        A.gefasst = AnazhRealm._ansichtFassung;
        const w = AnazhRealm._ansichtWirt();
        AnazhRealm._ansichtFassung(!!(w && w.state && w.state.scene));
    }
    // DAS LÄNGSTE BILD DES UMBAUS (18, `_ansichtUmbauStand`): je Bild einmal die Wanduhr, solange umgebaut wird und 30 Bilder danach
    // (das Bild NACH dem letzten Tausch trägt, was er im GPU-Prozess anstieß)
    const U = A.umbau;
    if (U && U.mess !== nf.frameId) {
        const t = performance.now();
        if (U.mess === nf.frameId - 1 && nf.frameId - U.bild <= 30) U.laengst = Math.max(U.laengst, t - U.messT);
        [U.mess, U.messT] = [nf.frameId, t];
    }
    A.gruppe.needsUpdate = true;
    const S = A.steller;
    for (let i = 0; i < S.length; i++) nf.updateNode(S[i]);
};
// (8) GETRAGEN (K71): trägt die GPU die Version dieses Attributs schon? r184 lädt ein Attribut EINMAL je Version für alle
// Render-Objekte (`Attributes.update`: Daten je Attribut-Objekt, `version` die hochgeladene) — hat ein anderer Pass es
// hochgeladen, bringt ein Refresh dieses Render-Objekts nichts Neues zur GPU.
AnazhRealm._diaetGetragen = function (A, a) {
    if (!A || !A.has(a)) return false;
    const v = A.get(a).version;
    return v !== undefined && v >= (a.isInterleavedBufferAttribute ? a.data.version : a.version);
};
// (13) DER STOFF JE RENDER-OBJEKT (E-Diät, Prüfer 19.10.): r184 merkt die Stoff-Daten in equals() je STOFF und Render-Id
// (`getMaterialData`: `_renderId`, `_equal`), nie je Render-Objekt — wer den Render verpasst, in dem ein anderes Render-Objekt
// die Änderung verbrauchte (verdeckt, außerhalb des Passes, eine zweite Sicht), hört danach „gleich“, und sein eigener Puffer
// trägt den alten Wert (am Kopf 783fcdc1: zwei Boxen EINES Stoffs, B verdeckt beim Farbwechsel; ein stehendes Objekt schon an
// e93134f4). Die Wahrheit sind Render-Ids: der Stoff merkt den Render seines letzten Verbrauchs (`_anazhStoffR` — `vorR`, die
// Render-Id seiner Daten vor dem Vendor, wechselte und `_equal` steht falsch), das Render-Objekt den Render JEDES Voll-Refreshs
// (`_anazhVollR`, jeder Ausgang der Diät). Verpasst ist nur, wer den Stoff LIEST (`stoffLiest`, der Schatten-Pass nie) und
// zuletzt vor dem Verbrauch voll frischte — ein Voll-Refresh im Render des Verbrauchs las den neuen Wert schon. Der Stempel
// steht am STOFF, nie in seinen Daten: equals() geht jeden Schlüssel der Daten durch und bricht an einem fremden (r184 liest
// `material[k].isTexture` — am Kopf c7225684 warf jeder Render eines Stoffs nach seinem ersten Wechsel, `_callDepth` wuchs).
AnazhRealm._diaetStoffVerpasst = function (od, stoff, md, vorR, rid, liest, v) {
    if (rid === undefined) return v;
    // der Verbrauch ist die Regung des Stoffs (das Register): jedes ruhende Render-Objekt des Stoffs prüft danach voll
    if (md && md._renderId !== vorR && md._equal === false) {
        stoff._anazhStoffR = rid;
        AnazhRealm._regt(stoff);
    }
    if (!v && liest && stoff && stoff._anazhStoffR > (od._anazhVollR === undefined ? -1 : od._anazhVollR)) v = true;
    if (v) od._anazhVollR = rid;
    return v;
};
AnazhRealm._diaetRefresh = function (obs, ro, frame, altNR) {
    const obj = ro && ro.object;
    const rend = frame && frame.renderer;
    // (17) ein Programm mit alter Folge der Ansicht baut in Raten neu und tauscht — dann geht der volle Gang mit dem neuen Bau
    if (rend && AnazhRealm._ansichtUmbau(rend, ro)) return true;
    // DAS TOR DES REGISTERS: ein Render-Objekt mit Stand geht zuerst den Gang seines Programms (die geteilten Gruppen des
    // Render-Abschnitts, der Programm-Melder) und ruht, wenn keine seiner Quellen sich meldete (`_diaetRuhig`); sonst die volle
    // Prüfung (unten, unverändert der EINE Pfad)
    if (rend && ro._anazhObs === obs) {
        const rid = frame.renderId;
        if (obs.renderId !== rid) {
            obs.renderId = rid;
            AnazhRealm._diaetGeteiltSchreiben(rend, ro, rid);
        }
        if (AnazhRealm._diaetRuhig(obs, ro, rend, rid)) return false;
    }
    // (8) eine neue VERSION desselben Attributs (Id gleich) ist ein Refresh-Grund nur, solange die GPU sie nicht trägt: der
    // erste Pass, der sie sieht, lädt sie hoch, jeder weitere frischte bis K71 voll auf und lud nichts (an Genesis Third in
    // Ruhe die Kaskaden-Zeichner der @wahl-Senken nach jedem Tausch ihres Hauptbilds, jeder Satz nach dem Index-Schreiben
    // eines anderen Passes). Eine neue Id (ein gewachsener Puffer) bleibt ein Grund für jedes Render-Objekt.
    const A = rend ? rend._attributes : null;
    // Die Wächter vergleichen Zahlen am EINEN Daten-Satz des Render-Objekts — eine Prüfung ohne Änderung legt nichts an
    // (vorher je Prüfung zwei Versions-Zeichenketten: Instanz und Atlas). Eine Senke zeichnet über ihren Zeichner (1410-1):
    // ihre Instanz-Puffer sind die der Senke.
    // Beide Wächter merken jeden Blick, bevor einer den Refresh meldet: ein Instanz-Grund, der vor dem Geometrie-Wächter
    // zurückkehrte, ließ dessen Stempel stehen — jedes neue Instanz-Objekt frischte im Render danach ein zweites Mal auf.
    const senke = obj && obj.isInstanzZeichner === true ? obj.__instanzQuelle : obj;
    let d = null,
        grund = false;
    if (senke && senke.isInstancedMesh === true) {
        const im = senke.instanceMatrix,
            ic = senke.instanceColor;
        const iId = im ? im.id : -1,
            iV = im ? im.version : -1,
            cId = ic ? ic.id : -1,
            cV = ic ? ic.version : -1;
        d = obs.getRenderObjectData(ro);
        if (d._anazhIId !== iId || d._anazhIV !== iV || d._anazhICId !== cId || d._anazhICV !== cV) {
            grund =
                d._anazhIId !== iId ||
                d._anazhICId !== cId ||
                (d._anazhIV !== iV && !AnazhRealm._diaetGetragen(A, im)) ||
                (d._anazhICV !== cV && !AnazhRealm._diaetGetragen(A, ic));
            d._anazhIId = iId;
            d._anazhIV = iV;
            d._anazhICId = cId;
            d._anazhICV = cV;
        }
    }
    // DER GEOMETRIE-WÄCHTER JE RENDER-OBJEKT (Welle 6): der Vendor merkt Attribut-Versionen je GEOMETRIE, nicht je
    // Render-Objekt — der erste Pass, der eine Änderung sieht (die Kaskade), verbraucht sie, und ein Pass, der ein Attribut
    // allein liest (die Normale im Hauptbild), lädt es nie hoch. Gemessen am werfenden Bau-Satz (echte GPU, Dorf der
    // Mess-Wiese): nach dem Wachsen trug die Normale keinen GPU-Puffer, das Hauptbild-Kommando-Paket war ungültig
    // („Vertex buffer slot 5 … was not set"). Geometrie-Id, Index und jedes Attribut (Id · Version) je Render-Objekt.
    const geo = ro && ro.geometry;
    if (geo && geo.attributes) {
        if (d === null) d = obs.getRenderObjectData(ro);
        const g = d._anazhGeoV || (d._anazhGeoV = []);
        const ix = geo.index;
        let anders =
            g[0] !== geo.id ||
            g[1] !== (ix ? ix.id : -1) ||
            (g[2] !== (ix ? ix.version : -1) && !(ix && AnazhRealm._diaetGetragen(A, ix)));
        g[0] = geo.id;
        g[1] = ix ? ix.id : -1;
        g[2] = ix ? ix.version : -1;
        let i = 3;
        for (const k in geo.attributes) {
            const a = geo.attributes[k];
            if (g[i] !== a.id || g[i + 1] !== a.version) {
                if (g[i] !== a.id || !AnazhRealm._diaetGetragen(A, a)) anders = true;
                g[i] = a.id;
                g[i + 1] = a.version;
            }
            i += 2;
        }
        if (g.length !== i) {
            g.length = i;
            anders = true;
        }
        if (anders || grund) {
            AnazhRealm._diaetStand(obs, ro, d, ro.material ? obs.getMaterialData(ro.material) : null);
            return AnazhRealm._diaetStoffVerpasst(d, null, null, null, frame && frame.renderId, false, true);
        }
        // (7) DER WÄCHTER IST DIE GEOMETRIE-PRÜFUNG (K71): der Vendor prüft sie in equals() ein zweites Mal, je Geometrie und
        // Render (Id je Objekt, Attribute, Index, drawRange) — die Diät stellt seine Daten als geprüft. Der Ausschnitt ist ein
        // Draw-Parameter (r184 liest `geometry.drawRange` bei jedem Draw), kein Grund für einen Refresh: jeder Satz zeichnet je
        // Pass seinen Abschnitt, und der Vendor-Vergleich frischte jeden Satz in jedem Render voll auf; eine Attribut-Änderung,
        // die der Wächter schon trug, frischte im nächsten Render ein zweites Mal auf.
        d.geometryId = geo.id;
        if (frame) {
            const gd = obs.getGeometryData(geo);
            gd._renderId = frame.renderId;
            gd._equal = true;
        }
    }
    const md = ro && ro.material ? obs.getMaterialData(ro.material) : null;
    if (grund) {
        AnazhRealm._diaetStand(obs, ro, d, md);
        return AnazhRealm._diaetStoffVerpasst(d, null, null, null, frame && frame.renderId, false, true);
    }
    if (
        !rend ||
        !obs.renderObjects.has(ro) ||
        obs.needsVelocity(rend) ||
        ro.getNodeBuilderState().updateAfterNodes.length > 0
    ) {
        const vorR = md && md._renderId;
        const alt = altNR.call(obs, ro, frame);
        const od = obs.getRenderObjectData(ro);
        const v = AnazhRealm._diaetStoffVerpasst(od, ro && ro.material, md, vorR, frame && frame.renderId, true, alt);
        // die Vendor-Bahn trägt keinen Stand; ihr voller Refresh verbraucht alles (die Felder in der Reihenfolge des Stands:
        // EINE Form je Render-Objekt für das Tor)
        ro._anazhR = v ? AnazhRealm._regungN : ro._anazhR === undefined ? -1 : ro._anazhR;
        ro._anazhObs = null;
        return v;
    }
    const rid = frame.renderId;
    if (obs.renderId !== rid) {
        obs.renderId = rid;
        AnazhRealm._diaetGeteiltSchreiben(rend, ro, rid);
    }
    // (6) NACH dem Gang: der Zug des ersten Render-Objekts kann die Textur eben neu angelegt haben — die Bindung folgt ihr im
    // Objekt-Gang (11, `Bindings._update`: Hochladen, neue Generation → neue Bindegruppe), geteilte Gruppen im Gang je Render
    const textur = AnazhRealm._diaetVorTextur(ro);
    const nbs = ro.getNodeBuilderState();
    const gang = nbs._anazhGang || (nbs._anazhGang = AnazhRealm._diaetGang(ro, nbs));
    // (10) ein Objekt-Verweis wechselte seinen Wert (der Stoff-Wert eines atmenden Stoffs): der Objekt-Gang (11) stellt ihn
    const verweis = AnazhRealm._diaetVerweisAnders(obs, ro, gang);
    // (9) eine freie Uniform der eigenen Gruppen wechselte (ein Schreiber setzte `.value`): ein Objekt-Wert wie die Lage —
    // der Objekt-Gang (11) lädt die eigene Gruppe, die ihn trägt (bis E1-n1 ein Voll-Refresh und ein Bruch je Wechsel)
    const frei = AnazhRealm._diaetFreiAnders(ro, gang);
    // (11) DIE LAGE vor equals(): eine neue Welt-Matrix ist ein Objekt-Wert (der Objekt-Gang), kein Grund für den vollen
    // Gang; jede andere Änderung (Stoff · Geometrie · Morph · Lichter), die equals() danach sieht, bleibt einer.
    const od = obs.getRenderObjectData(ro);
    let lage = false;
    if (obj && od.worldMatrix.equals(obj.matrixWorld) !== true) {
        od.worldMatrix.copy(obj.matrixWorld);
        lage = true;
    }
    const vorR = md && md._renderId;
    const anders = obs.equals(ro, obs.getLights(ro.lightsNode, rid), rid) !== true;
    const v = AnazhRealm._diaetStoffVerpasst(od, ro.material, md, vorR, rid, gang.stoffLiest, anders);
    AnazhRealm._diaetStand(obs, ro, od, md);
    if (v) return true;
    if (lage || verweis || textur || frei || obs.hasAnimation === true)
        AnazhRealm._diaetObjektGang(rend, ro, gang, textur);
    return false;
};
