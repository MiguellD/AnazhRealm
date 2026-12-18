class AnazhRealm_gelaende_kollision {
    // ===== ATLAS · Gelaende/kollision — Blocker-Netz · Bau-Hüllen · Teil-AABB =====
    // Solid-Klassifikation der Architektur-Parts, UNIVERSELL: jede solide Substanz blockiert Wasser
    // (der `damm` ist eine Anwendung). Pro Part — Holz-Stamm blockiert, Laub-Krone nicht. dichte ≥ 0.3
    // schließt Laub/Federn (0.1), Glut (0.25) aus; Holz (0.4), Stein, Metall, Kristall, Erde bleiben.
    // Der Cell-Stempel (`_stampArchitectureSolidCellsInto`) iteriert `state.architectures` direkt.
    static get BLOCKER_DENSITY_MIN() {
        return 0.3;
    }

    // Ist die Part-Substanz fest genug, um Wasser zu blockieren? Ohne Material-Eintrag NICHT solide
    // (lieber nichts blockieren als versehentlich alles).
    _isPartSolid(part) {
        if (!part || typeof part.material !== "string") return false;
        const mat = this.state.materials && this.state.materials[part.material];
        if (!mat || !mat.tags) return false;
        const dichte = mat.tags.dichte;
        return Number.isFinite(dichte) && dichte >= AnazhRealm.BLOCKER_DENSITY_MIN;
    }

    // Welt-AABB eines Parts als EXAKTE Ecken-Hülle: die 8 Ecken der orientierten Box (part.rotation als
    // Euler XYZ wie `sub.rotation.set(x,y,z)` PLUS entry.rotationY) transformieren, achsen-parallel
    // umhüllen. Nie max(sx,sz)-Quadrat: dünne Wände würden Quadrate (Tür-Lücken zu), rotierte Parts
    // ragten hinaus. Der EINE Chokepoint für Spieler-Kapsel · Raycast · Wasser-Stempel.
    _blockerComputePartAABB(entry, part, mul = 1) {
        if (!part || !part.size || !part.position) return null;
        // V13.13.1 — `entry.scale` exakt wie `_rebuildArchitectureMesh` anwenden
        // (groupOrigin + part.position·scale, Größe part.size·scale — der
        // „Wasser-Schatten zur Struktur"-Befund, diag-scale-stamp). `mul`: die Welt-Skala des Studio-Werks
        // (`_studioWeltSkala`), mit der es gezeichnet wird.
        const scale = (Number.isFinite(entry.scale) && entry.scale > 0 ? entry.scale : 1) * (mul > 0 ? mul : 1);
        const hx = ((part.size.x || 1) / 2) * scale;
        const hy = ((part.size.y || 1) / 2) * scale;
        const hz = ((part.size.z || 1) / 2) * scale;
        const px = (part.position.x || 0) * scale;
        const py = (part.position.y || 0) * scale;
        const pz = (part.position.z || 0) * scale;
        // Part-Euler (XYZ, Spiegel von THREE.Euler 'XYZ' — die Mesh-Wahrheit).
        const pr = part.rotation || null;
        const ax = pr ? pr.x || 0 : 0;
        const ay = pr ? pr.y || 0 : 0;
        const az = pr ? pr.z || 0 : 0;
        const a = Math.cos(ax),
            b = Math.sin(ax),
            c = Math.cos(ay),
            d = Math.sin(ay),
            e = Math.cos(az),
            f = Math.sin(az);
        const ae = a * e,
            af = a * f,
            be = b * e,
            bf = b * f;
        const m11 = c * e,
            m12 = -c * f,
            m13 = d,
            m21 = af + be * d,
            m22 = ae - bf * d,
            m23 = -b * c,
            m31 = bf - ae * d,
            m32 = be + af * d,
            m33 = a * c;
        // Entry-Gier (W-H V18.179): x' = x·cos + z·sin, z' = −x·sin + z·cos.
        const ry = Number.isFinite(entry.rotationY) ? entry.rotationY : 0;
        const rc = Math.cos(ry),
            rs = Math.sin(ry);
        const ox = entry.position.x,
            oy = entry.position.y - 0.5,
            oz = entry.position.z;
        let minX = Infinity,
            maxX = -Infinity,
            minZ = Infinity,
            maxZ = -Infinity,
            topY = -Infinity,
            botY = Infinity;
        for (let k = 0; k < 8; k++) {
            const lx = k & 1 ? hx : -hx;
            const ly = k & 2 ? hy : -hy;
            const lz = k & 4 ? hz : -hz;
            // Part-Rotation → Part-Offset → Entry-Gier → Entry-Ursprung.
            const qx = m11 * lx + m12 * ly + m13 * lz + px;
            const qy = m21 * lx + m22 * ly + m23 * lz + py;
            const qz = m31 * lx + m32 * ly + m33 * lz + pz;
            const wx = ox + qx * rc + qz * rs;
            const wz = oz - qx * rs + qz * rc;
            const wy = oy + qy;
            if (wx < minX) minX = wx;
            if (wx > maxX) maxX = wx;
            if (wz < minZ) minZ = wz;
            if (wz > maxZ) maxZ = wz;
            if (wy > topY) topY = wy;
            if (wy < botY) botY = wy;
        }
        // DIE GEDREHTE BOX (D5, Welle L — dieselbe Form wie die Haus-Hülle `HausBox`): ein Teil, das nur um die Hoch-Achse
        // dreht, ist in der Ebene ein Rechteck mit der Gier Eintrag + Teil; quer zu den Welt-Achsen trägt es seine `obb`, und
        // Kapsel, Tier-Leib, Wagen-Hülle, Strahl und Zellen-Stempel lösen in ihrem Rahmen (die Welt-AABB bleibt Vorfilter).
        // Vorher stand jedes gedrehte Teil als seine Welt-AABB (eine 34° gedrehte Mauer aus einem Teil 12 × 0,8 m: die Hülle
        // eines Wagens hielt 2,36 m vor ihr; der geparkte Wagen, der gedrehte Fels, das Tor ebenso). Achsparallele Teile
        // bleiben byte-alt.
        // DAS GEKIPPTE TEIL DREHT MIT SEINEM WERK (haus-gang): ein Teil, das um eine waagrechte Achse kippt und dabei eine
        // seiner Achsen längs x oder z seines Werks behält (das Kreuz und die Welle der Mühle, der Sterz, der liegende Stamm),
        // ist in der Ebene ein Rechteck im Rahmen des Werks — es trägt dieses Rechteck mit der Gier des Eintrags. Bis hier
        // fiel jedes gekippte Teil auf die Welt-AABB seiner Ecken: das Kreuz der Bockwindmühle (19 × 0,35 m, fachwerk
        // `muehleForm`) stand bei Gier 207° als Kasten 8,9 × 17,1 × 19 m, seine Ecke 7,5 m vor dem Fuß der Mühle in der
        // Stube des Nachbarhauses (gate:haus-welt W10, haus_renaissance@125°: der Gang hielt 1,27 m vor dem Ziel).
        // Band (Valve, Source SDK „Dimensions“, 2004): Rumpf 32, Tür 48, Gang 64 Einheiten — der Gang trägt den Leib, wo er
        // 1,5 Rumpf-Breiten frei zeichnet; die Engen der Welt sind die gezeichneten, nie die Hülle eines fernen Teils.
        const kipp = ax !== 0 || az !== 0;
        const laengs = (u, w) => 1 - Math.abs(u) < 1e-9 || 1 - Math.abs(w) < 1e-9;
        if (!kipp || laengs(m11, m31) || laengs(m12, m32) || laengs(m13, m33)) {
            const gier = kipp ? ry : ry + ay;
            if (Math.abs(Math.sin(2 * gier)) > 1e-9) {
                return {
                    minX,
                    maxX,
                    minZ,
                    maxZ,
                    topY,
                    botY,
                    stoff: part.material,
                    obb: {
                        cx: ox + px * rc + pz * rs,
                        cz: oz - px * rs + pz * rc,
                        c: Math.cos(gier),
                        s: Math.sin(gier),
                        hx: kipp ? Math.abs(m11) * hx + Math.abs(m12) * hy + Math.abs(m13) * hz : hx,
                        hz: kipp ? Math.abs(m31) * hx + Math.abs(m32) * hy + Math.abs(m33) * hz : hz,
                    },
                };
            }
        }
        return { minX, maxX, minZ, maxZ, topY, botY, stoff: part.material };
    }

    // Die Welt-Skala eines Studio-Werks: dieselbe, mit der es gezeichnet wird (`_foundryWorldScaleMatrix` seines Presets) —
    // JEDES Werk, das das Studio zeichnet (Leben-Schau 2, 09.10.: bis dahin nur die Bäume; Fels 0,34–0,42, Kristall 0,15 und
    // Blume 0,27 kollidierten in Vorlagen-Größe), 1 für alles, was das Studio nicht zeichnet.
    _studioWeltSkala(entry) {
        if (!entry || !this._foundryEnabled()) return 1;
        const pr = this._foundryPresetForEntry(entry);
        if (!pr) return 1;
        const k = this._foundryWorldScaleMatrix(pr).elements[0];
        return Number.isFinite(k) && k > 0 ? k : 1;
    }

    // Schreibt `entry.blockerAABBs` (nur solide Parts, `_isPartSolid`) — Spawn, Restore und Dismount-
    // Refresh laufen hier durch. Leser: Cell-Stempel (`_stampArchitectureSolidCellsInto`), Kapsel,
    // Raycast (über die Nachbarschaft `_blockerNetz`, gestempelt in `_blockerStampReach`).
    // DAS GEFÄHRT STEHT IM WASSER (Karte K02): was man reitet (`affordances.moveable`) bewegt sich — seine Hülle (der Fahrzeug-
    // und der Teile-Zweig) stempelt wie die Pflanze keine Wasser-Zelle (`stempelfrei`, `_stempelSpanne`), das Wasser fließt um
    // es, wie der Körper es liest. Bis hierhin wurde der geparkte GT in der Furt (0,74 m Wasser), sobald sein Chunk neu entstand,
    // ein Damm: sein Stempel verdrängte Wasser, der Automat wachte (15 Chunks) und rechnete das Wasser am Wagen in 4 s auf 0,14 m.
    _populateBlockerAABBs(entry) {
        const gefaehrt = !!(entry.affordances && entry.affordances.moveable);
        // Tor-Gestalt (studioGestalt-Zeile ODER Katalog-Typ tor_*): die Kollision deckt die SICHTBARE
        // Studio-Form (Pfosten + Bogen aus deriveGate/deriveFrame, Öffnung FREI), nicht die Substanz-Parts.
        // Die Gestalt-ZEILE entscheidet (deterministisch am Spawn, Lockstep), nie der Buch-Lade-Stand.
        const torBoxes = this._torBlockerAABBs(entry);
        if (torBoxes && torBoxes.length) {
            entry.blockerAABBs = torBoxes;
            this._blockerStampReach(entry);
            return;
        }
        // HAUS (Welle L, Kollision == Optik): die Solids des Gesetzbuchs, die JEDE Studio-Stufe trägt (`_hausHuelleSetzen`),
        // gedreht wie das Haus (OBB). Vorher vier EG-Riegel als achsparallele Welt-AABB: gedrehte Häuser 18–35 % begehbar,
        // Kletterwand statt Treppe, der Fuß 0,50 m unter der Diele (Leben-Prüfung N-D2 bis N-D4), das Solo-Haus stieß an
        // `haus_basis` (3,09 m in der Wand).
        // EINE HÜLLE JE HAUS (eine-huelle): das Haus des Studios steht ohne Blocker, bis seine erste Lieferung die Hülle bringt
        // (jede Stufe trägt sie, auch der Fernkörper; wer sie vorher braucht, holt sie: `_hausHuelleHolen`). Bis hier stand es
        // so lange in vier Wänden aus seiner Tür-Zeile (die Kern-Hülle, eine zweite Wahrheit desselben Hauses): an jedem Haus
        // des Dorfs lagen 7–10 Solids am Boden bis 0,73 m daneben, am Hof-Haus 60 bis 9,07 m, und kam die Hülle, rückten die
        // Stände der Bewohner um 0,3–2,9 m (28 während einer Zählung am Start-Dorf, GTX 1050).
        const hausBoxes = this._hausBlockerBoxen(entry);
        if (hausBoxes) {
            if (hausBoxes.length) {
                entry.blockerAABBs = hausBoxes;
                this._blockerStampReach(entry);
                return;
            }
        } else if (this._hausHuelleKommt(entry)) return;
        // Fahrzeug-Gestalt: die Kollision deckt die SICHTBARE Studio-Form (exportDrive.huelle: Unterkörper
        // + Greenhouse + Räder). Fail-closed: kein Kern/keine Gestalt → generischer Parts-Pfad.
        const fzgParts = this._fahrzeugBlockerParts(entry);
        if (fzgParts) {
            const fzgBoxes = [];
            for (const part of fzgParts) {
                const aabb = this._blockerComputePartAABB(entry, part);
                if (!aabb) continue;
                if (gefaehrt) aabb.stempelfrei = true;
                fzgBoxes.push(aabb);
            }
            if (fzgBoxes.length) {
                entry.blockerAABBs = fzgBoxes;
                this._blockerStampReach(entry);
                return;
            }
        }
        // FELS-/KRISTALL-HÜLLE (18.07.) — vierter Gesetz-Zweig (die Tor-Klasse): JEDES Werk, das das Studio als Fels
        // zeichnet, deckt die GEMESSENE Studio-Hülle in seiner Welt-Skala statt der Substanz-Parts (Leben-Schau 2: der
        // Felsturm stieß als 4,4 × 16,8-m-Eisenmast, gezeichnet stand ein 1,4 × 0,8-m-Zacken). Fail-closed: das Studio
        // zeichnet ihn nicht → Parts-Pfad (die Parts SIND dann das Bild).
        const felsParts = this._felsBlockerParts(entry);
        if (felsParts) {
            const felsBoxes = [];
            const kFels = this._studioWeltSkala(entry);
            for (const part of felsParts) {
                const aabb = this._blockerComputePartAABB(entry, part, kFels);
                if (!aabb) continue;
                // DER FELS IST NATUR (PHYTO_PRESETS, `_istNatur`; Integration V18.540, K02a × K02b): seine Hülle in der
                // Welt-Skala stempelt wie die Pflanze keine Wasser-Zelle — der Körper stößt an sie, das Wasser fließt um sie.
                // Am vereinigten Baum stempelte die eine Hüllen-Box zweier Felsbögen an der Furt Wasser-Zellen (der Bogen samt
                // Öffnung als Säule): ein Damm, den es nicht gibt, 2 Weckrufe des Automaten, 15 Chunks wach.
                aabb.stempelfrei = true;
                felsBoxes.push(aabb);
            }
            if (felsBoxes.length) {
                entry.blockerAABBs = felsBoxes;
                this._blockerStampReach(entry);
                return;
            }
        }
        const bp = this.state.blueprints && this.state.blueprints[entry.type];
        // DER GEFÜHLTE BAUM IST DER GEZEICHNETE (K20): zeichnet das Studio einen Baum oder Strauch, trägt das Skelett seiner
        // Gestalt die Kollision (`_baumGestaltTeile`), nie der Bauplan der Art (ein zweites Individuum: 40 Nadelbäume
        // ragten 0,55–2,14 m über ihr Bild, der Solitär trug keinen FREISTAND, sein Stamm stand 2,2× dünner als gezeichnet).
        const baumTeile = this._baumGestaltTeile(entry);
        if (baumTeile === null) return; // die Gestalt wartet — die Hülle folgt ihr (`_foundryGestaltFor`)
        const teile = baumTeile || (bp && bp.parts);
        if (!Array.isArray(teile) || teile.length === 0) return;
        const solidAABBs = [];
        // DIE STAMM-HÜLLE IM WELTMASS (Leben-Schau 07.10., L-Kamera / V-D1): der Studio-Baum steht in der Welt × seiner
        // Welt-Skala (`_foundryWorldScaleMatrix`, 3,4–4,0), sein Stamm-Blocker stand im Vorlagen-Maß — 0,19 m halbe Breite
        // und 0,6 m hoch an einer Kiefer, deren Stamm 13 m hoch steht: der Spieler lief durch den Stamm, die 3rd-Kamera
        // stand in ihm (0,53 m von der Achse). Kollision == Optik: die Teile tragen dieselbe Skala wie die Gestalt — jedes
        // Studio-Werk, nicht nur der Baum (Leben-Schau 2: die Blume 0,27 stand 2,1 m über ihrem Bild).
        const kWelt = this._studioWeltSkala(entry);
        const scD = (Number.isFinite(entry.scale) ? entry.scale : 1) * kWelt;
        // Die Hülle einer PFLANZE (Natur, die nicht Fels ist — der Fels hat seinen Zweig oben): der Körper stößt an sie, der
        // Strahl der 3rd-Kamera geht durch sie (`_fieldRaycast` `durchPflanzen`), die Pflanze wird durchsichtig.
        const pflanze = this._istNatur(entry);
        // DIE BRÜCKE (fahrzeug.K2): ein Werk mit `durchlass` (die Wirts-Zeile des Gesetzbuchs: das Jochfeld) staut kein Wasser — unter
        // ihm fließt es, seine Pfähle stehen im Bach —, und ein Teil mit `tritt` ist Trittfläche: Rad und Fuß stehen auf seiner
        // Oberkante (`_werkBoden`, `_bewohnerTritt`), kein Gehender stößt an sie (`_bewohnerWand`)
        const durchlass = !!(bp && bp.durchlass);
        for (const part of teile) {
            if (!this._isPartSolid(part)) continue;
            // DAS KREUZ DER WINDMÜHLE (`segel`, fachwerk-muehle) trägt keinen Kasten (Koordinator 6.12., Nami): es kreist über dem Grund
            // (die Rute streicht bis 1 m über ihn), und die Achsen-Hülle seiner gedrehten Scheibe lag als Wand 15 × 12 m um die Mühle —
            // ein Bewohner unter ihr stand in ihr. Das Kreuz dreht; was am Grund steht (Bock, Sterz, Treppe), trägt die Hülle.
            if (part.segel === true) continue;
            const aabb = this._blockerComputePartAABB(entry, part, kWelt);
            if (!aabb) continue;
            if (pflanze) aabb.pflanze = true;
            if (part.tritt === true) aabb.tritt = this._trittDa = true;
            if (part.sitz === true) aabb.sitz = true; // (ein Sitz trägt den Sitzenden, nie den Gehenden — `_bewohnerTritt`)
            if (pflanze || gefaehrt || durchlass) aabb.stempelfrei = true; // keine Wasser-Zelle (`_stempelSpanne`)
            // Welle L (Q5): ein STAMM (Zylinder-Teil) trägt seine Dicke — was dünner ist als die Stufe eines Rades (der
            // Hasel-Trieb, der Ast), überrollt die Hülle des Wagens (`_fahrHuelleKontakt`); die Kapsel liest das Feld nie.
            if (part.shape === "cylinder" && part.size)
                aabb.dick = Math.min(Math.abs(part.size.x) || 0, Math.abs(part.size.z) || 0) * scD;
            solidAABBs.push(aabb);
        }
        if (solidAABBs.length === 0) return;
        entry.blockerAABBs = solidAABBs;
        this._blockerStampReach(entry);
    }

    // Die Hülle am Eintrag (Beipack `__huelle` des fachwerk-Asset in der EINEN Hüllen-Form N5, haus-lokal, je Solid-Box ein Teil
    // mit rolle "fest" — S3 haus: der Parser ist `_huelleVon`, derselbe wie der Fernform): JEDE Stufe trägt die
    // Solids des Gesetzbuchs (die der Stufe 0) — die Welt kollidiert in jeder Ferne, wie das Haus nah gezeichnet ist. Vorher
    // trug die Fernstufe ihre Bounding-Box: beim Hof-Haus 8,2 m vor den Solids, die Tür von vorn unerreichbar (die Stufe 0
    // kommt erst unter 8,6 m Mittelabstand). Ein Stufen-Wechsel mit derselben Zeile schreibt die Blocker nicht neu.
    // GRUND VOR HÜLLE (S4, der Riegel): legt das Haus seinen Grund (`_grundOffen`, `_hausGrundSetzen` im Ort-Faden), wartet
    // seine Hülle, bis er liegt — der Grund gibt sie frei (`_grundLos`). Bis hier liefen Slot-Plan (Foundry → Ort-Faden) und
    // Hülle (Foundry build-asset → `_archInstanceAdd`) ohne Ordnung gegeneinander: kam die Hülle zuerst, stand das Haus
    // kollidierend auf dem ungeschnittenen Feld, sein Keller Erde (gate:haus-welt W9 Plan „0 Gründe bei der Ankunft der Hülle“).
    _hausHuelleSetzen(entry, huelle) {
        if (!entry || !huelle) return;
        if (this._grundOffen && this._grundOffen.has(entry)) {
            entry._huelleWartet = huelle;
            return;
        }
        // DER KAMIN DES GEBAUTEN HAUSES (B3c): kennt der Eintrag seine Spitze noch nicht (das Solo-Haus: Vorschau, KI, Werkstatt —
        // der Slot des Dorfs bringt sie aus dem Export), liest er sie aus der Hülle (`kamin` [x, y, z] haus-lokal, null = kein
        // Kamin) und tritt mit „rauch" ins Verzeichnis; das Nein reist wie jede Spitze durch den Save (`chimney: null`).
        if (entry.chimney === undefined && huelle.kamin !== undefined) {
            const k = huelle.kamin;
            if (Array.isArray(k) && Number.isFinite(k[0]) && Number.isFinite(k[1]) && Number.isFinite(k[2])) {
                entry.chimney = { x: k[0], y: k[1], z: k[2] };
                entry.userData = entry.userData || {};
                entry.userData.rauchQuelle = entry.chimney;
            } else entry.chimney = null;
            this._blockerNetzSetzen(entry);
        }
        // DIE TÜR DES GEBAUTEN HAUSES (bauen.K5): ebenso die Tür-Zeile (`tuer`, haus-lokal, null = keine Haustür) — mit ihr
        // öffnet der Tür-Takt (`_tickHausTueren`) die Tür des Solo-Hauses dem Spieler wie die des Dorfs; sie reist durch den Save.
        if (entry.tuer === undefined && huelle.tuer !== undefined) entry.tuer = huelle.tuer;
        const alt = entry._hausHuelle;
        if (alt === huelle) return;
        // die Hülle tritt gepackt ein (`_huellePacken` an der Gruppe der Lieferung): der Eintrag hält DENSELBEN Speicher wie der
        // Cache, nie eine eigene Objekt-Liste
        if (!AnazhRealm._huelleLauf(huelle, "fest", "fachwerk:__huelle")) return;
        entry._hausHuelle = huelle;
        this._dachWahl = null; // die Hülle trägt die Decken des Hauses: der Dach-Pool wählt neu (w28-innenlicht — bis hier erst nach `dachSchrittM` Weg)
        // DAS WACHE GLAS (nacht-fenster-glas): mit der Hülle kennt das Haus seine wachen Fenster (`fenster`, `_fensterVon`) — trägt
        // es eins, ist es eine Leuchtquelle und steht im Verzeichnis „licht“ (`_lichtDatum`; Leser: der Licht-Takt `_leuchtQuellen`)
        this._blockerNameSetzen(entry, "licht", !!this._lichtDatum(entry));
        if (alt && AnazhRealm._huelleGleich(alt, huelle)) return;
        const pr = this._foundryPresetForEntry(entry);
        const ws = pr ? this._foundryWorldScaleMatrix(pr) : null;
        entry._hausHuelleSkala = ws && ws.elements ? ws.elements[0] || 1 : 1;
        this._populateBlockerAABBs(entry);
        // mit der Hülle kennt das Haus seinen Grundriss (`_grundrissVon`): was dort wuchs, weicht (`_grundrissRaeumen`)
        if (entry.position && this.state.architectures && this.state.architectures.includes(entry))
            this._grundrissRaeumen(entry);
    }

    // DAS GESETZTE HAUS IST EIN SLOT SEINES PLANS (S4 · bauen.K2): ein Haus ohne Ort (gesetzt vom Spieler, der KI, der Vorschau
    // am Tor, einer Probe) fragt beim Setzen (`spawnArchitecture`) sein Gesetzbuch nach seinem Slot (Kanal "slot-plan", fachwerk
    // `slotPlan`: Mass-Bau, Tür, Grundfläche und Grund-Datum mit der Gestalt und dem Stempel, aus denen der Worker es baut —
    // dieselbe Slot-Zeile wie der Export des Dorfs) und legt als Ein-Slot-Ort den Erdbau seines Plans v2 (fachwerk `ortPlan` im
    // Ort-Faden, `_ortWahlImFaden` an genau seinem Ort): die Platte der Grundfläche, den Grund samt Keller und den Vorplatz vor
    // der Tür — byte-derselbe Erdbau wie der Dorf-Slot derselben Gestalt, auf dem Boden seines Fußes (Position − 0,5, `sl.y`;
    // die Gasse eines Dorfs fehlt ihm). Ein Haus auf dem Erdbau eines Orts trägt ihn schon. Bis bauen.K2 legte er nur den Grund
    // (`grundPlan`): der Vorplatz entstand nur im Dorf, am Hang endete die Türtreppe im Gefälle. Der Slot rechnet im Faden als
    // Kopf (die Bahn ohne Arbeit), nie im Haupt-Faden: dort malte sein erster Ruf die Karten des Studios (1,18 s). Bis S4-N2
    // las er die Hülle des GEBAUTEN Hauses: das Vorschau-Haus am Tor (gesetzt bei 2,1 s, Radeon kalt) legte ihn bei 8,2 s und
    // warf 6 schon gebaute Chunks am Spawn neu. Ein Haus, das vor dem Buch gesetzt wurde (der Reload mit kaltem Buch), fragt,
    // sobald das Buch steht (`_foundryIngestBook`); ein gelegter Erdbau reist im Save. Ein Haus in Welt-Skala ≠ 1 fällt laut:
    // der Plan rechnet in den Metern des Gesetzbuchs.
    // EIN GRUND-DATUM (bauen.K2 Staffel 2): nur ein Haus, dessen Grund sein Ort schon trägt (der Slot eines Dorfs, ein Grund mit
    // der Mitte auf dem Haus), legt keinen — jedes andere legt seinen, auch auf der Gasse, dem Platz oder dem Vorplatz eines
    // Orts. Bis hier legte ein Haus auf irgendeinem Erdbau keinen (`_ortFrei`): auf der Gasse blieb sein Keller Erde, der Gang
    // die Treppe hinab endete auf der Diele (gate:haus-welt W11, Fuß −0,01 m statt −2,28 m im Keller).
    _hausGrundSetzen(entry) {
        const pos = entry && entry.position;
        const art = pos ? this._grundrissGesetz(entry.type) : null;
        const offen = this._grundOffen || (this._grundOffen = new Set());
        if (!art || art.rec.kind !== "haus" || offen.has(entry)) return false;
        const E = this._erdbauLage();
        const Z = globalThis.__gelaendeCore.ERDBAU.zelleM;
        const da = E && E.grundZellen.get((Math.floor(pos.x / Z) + 32768) * 65536 + (Math.floor(pos.z / Z) + 32768));
        if (da && da.some((i) => Math.abs(E.gruende[i].cx - pos.x) < 0.05 && Math.abs(E.gruende[i].cz - pos.z) < 0.05))
            return false;
        const key = `haus:${Math.round(pos.x * 100)},${Math.round(pos.z * 100)}`;
        const wm = this.state.worldMeta;
        const gestalt = this._foundryGestaltFor(entry, art.preset);
        const f = this._foundry;
        if ((wm && wm.erdbau && wm.erdbau[key]) || gestalt == null || !f || !f.ready || !f.worker) return false;
        if (this._foundryWorldScaleMatrix(art.preset).elements[0] !== 1) {
            this.log(
                `HAUS: „${entry.type}" steht in Welt-Skala ≠ 1 — sein Slot rechnet in Gesetzbuch-Metern (fail-closed)`,
                "ERROR"
            );
            return false;
        }
        const phi = Number.isFinite(entry.rotationY) ? entry.rotationY : 0;
        const msg = { type: "slot-plan", presetId: art.preset, seed: gestalt, phi };
        const ov = this._artifactStudioOv(entry);
        if (ov) msg.ov = ov;
        offen.add(entry);
        const wort = "FOUNDRY TIMEOUT: slot-plan(" + art.preset + ") nach 45 s Arbeit ohne Reply → null";
        const steht = () => this.state.architectures.includes(entry);
        return this._foundryAuftrag(f, "grd-", msg, this._foundryRang(0, true), 45000, wort)
            .then((sl) => {
                if (!sl || !steht()) return null;
                const plan = { seed: gestalt, name: entry.type, slots: [Object.assign(sl, { y: pos.y - 0.5 })] };
                return this._ortWahlImFaden(plan, { x: pos.x, z: pos.z }, null, true);
            })
            .then((v2) => {
                if (!v2 || !steht()) return false;
                if (v2.wasserSlots)
                    this.log(
                        `HAUS: das Wasser nimmt den Slot von „${entry.type}" — sein Plan legt keinen Grund`,
                        "WARN"
                    );
                return this._erdbauSetzen(key, AnazhRealm._hausGrundOhneFlur(v2.erdbau));
            })
            .catch((e) => {
                this.log(`HAUS: der Plan von „${entry.type}" fiel im Ort-Faden — ${e && e.message}`, "ERROR");
                return false;
            })
            .finally(() => this._grundLos(entry));
    }
    // DER GRUND STEHT (oder fiel beim Namen): der Riegel öffnet — die Hülle, die auf ihn wartete, kommt an (`_hausHuelleSetzen`),
    // NACH dem Erdbau; ein Haus, das inzwischen fiel, nimmt keine.
    _grundLos(entry) {
        if (this._grundOffen) this._grundOffen.delete(entry);
        const h = entry._huelleWartet;
        if (!h) return;
        entry._huelleWartet = null;
        if (this.state.architectures && this.state.architectures.includes(entry)) this._hausHuelleSetzen(entry, h);
    }

    // DIE FREMD-SLOTS UM DEN ORT o (bauen.K2 Staffel 2): je gesetztem Haus, dessen Platte bis R an o reicht, die Platte seines
    // Grundrisses samt Saum aus seinem EIGENEN Erdbau (`haus:`, `_hausGrundSetzen` — EIN Grund-Datum, es reist im Save und
    // zum Gast), in der Reihe des Erdbaus. Leser: die Ort-Wahl (`_ortWahlImFaden` → fachwerk `ortPlan` ctx.fest).
    _ortFest(o, R) {
        const E = (this.state.worldMeta && this.state.worldMeta.erdbau) || {};
        const out = [];
        for (const k of this._erdbauReihe(E)) {
            const p =
                k.startsWith("haus:") &&
                Array.isArray(E[k]) &&
                E[k].find((q) => q.art === "platte" && q.vorplatz == null);
            if (p && Math.hypot(p.cx - o.x, p.cz - o.z) <= R + p.ex + p.ez)
                out.push({ cx: p.cx, cz: p.cz, phi: p.phi, ex: p.ex, ez: p.ez });
        }
        return out;
    }
    // DAS RUND DER TORE ALS FESTER SLOT (A16b): der Genesis-Ort (`_genesisPlan`, eine Funktion der Welt-Saat wie der Plan jedes
    // Orts) steht ohne die Pläne der Dörfer — ihre Gassen und Feldwege weichen seinem Rund (fachwerk `GENESIS_ORT.ring.r1`: der
    // Ring-Weg, auf dem die Tore stehen) wie einem gesetzten Haus (`ortPlan` ctx.fest). Kein Akt: die Wahl bleibt unberührt
    // (`_ortWahlUnberuehrt`). Bis hier lief eine Gasse des Start-Dorfs (Daetwert, nH 282) durch Tor 10: die Hülle des Tors nahm die
    // einzige Kante zwischen dem Netz und 149 Knoten nördlich des Rings, zwei Häuser dort fanden keinen Weg (Bruch-Banner der 4851).
    _genesisFest(o, R) {
        const P = this._genesisPlan;
        if (!P || !P.ort) return [];
        const r1 = globalThis.__fachwerkCore.GENESIS_ORT.ring.r1;
        if (Math.hypot(P.ort.x - o.x, P.ort.z - o.z) > R + 2 * r1) return [];
        return [{ cx: P.ort.x, cz: P.ort.z, phi: 0, ex: r1, ez: r1 }];
    }
    // DIE STEHENDEN BAUTEN UM DEN ORT o (siedlung.K5): je Eintrag des Bestands, dessen Platz das Quadrat o ± R berührt und der dem
    // Bau nicht weicht (`_weichtDemBau`), seine Quader (`quader`) — dieselben Boxen, an denen die Bau-Wand urteilt (`_bauFrei`: die Hülle mit ihrer
    // Oberkante, ohne Hülle der Grundriss, das Werk sein Fuß; ohne Hülle sperrt er in jeder Höhe, Oberkante ∞) —, je Box neun
    // Zahlen: Mitte cx, cz, Drehung phi, halbe Maße, Oberkante, der Ort des Eintrags px, pz und seine Reichweite. `stufe`: die
    // Stufe des Leibs, um die eine Box den Boden des Hauses überragen darf. Leser: die Ort-Wahl (`_ortWahlImFaden` → fachwerk
    // `ortImBau`, der Vor-Filter des Fadens; das Urteil am Sieger bleibt `_ortTraegtWirt`). `eigen`: die Bauten des Orts selbst
    // (`_ortEigen`), sie belegen ihn nicht.
    _ortBauten(o, R, eigen) {
        const quader = [];
        for (const e of this._blockerUmPlatz(o.x, o.z, R, [])) {
            if (!e || !e.position || this._weichtDemBau(e) || (eigen && eigen.has(e))) continue;
            const ende = [e.position.x, e.position.z, e._blockerReach || 0];
            if (e.blockerAABBs && e.blockerAABBs.length) {
                for (const b of e.blockerAABBs) {
                    const ob = b.obb;
                    if (ob) quader.push(ob.cx, ob.cz, Math.atan2(ob.s, ob.c), ob.hx, ob.hz, b.topY, ...ende);
                    else quader.push((b.minX + b.maxX) / 2, (b.minZ + b.maxZ) / 2, 0, (b.maxX - b.minX) / 2, (b.maxZ - b.minZ) / 2, b.topY, ...ende); // prettier-ignore
                }
                continue;
            }
            const g = this._grundrissVon(e) || (e.werk === true ? { ex: 0.8, ez: 0.8, ox: 0, oz: 0 } : null);
            if (!g) continue;
            const ry = Number.isFinite(e.rotationY) ? e.rotationY : 0;
            const [c, s] = [Math.cos(ry), Math.sin(ry)];
            quader.push(
                e.position.x + g.ox * c + g.oz * s,
                e.position.z - g.ox * s + g.oz * c,
                ry,
                g.ex,
                g.ez,
                Infinity,
                ...ende
            );
        }
        return { quader: Float64Array.from(quader), stufe: AnazhRealm.PLAYER_STEP_UP };
    }
    // DER FREMD-SLOT WIRKT (bauen.K2 Staffel 2): legt oder nimmt die Welt den Erdbau eines gesetzten Hauses (`haus:`), plant jeder
    // Ort neu, der Welt ist und dessen Weg seine Platte betritt (fachwerk `festWeg`) oder um sie lief (`fest` seines Plans) — nie
    // jeder Ort, in dessen Radius es steht (Gebot 7: die Kosten an der Änderung). Legt sie einen Ort, plant er neu, wenn ein Weg
    // seines Plans ein Haus seines Ortsradius betritt (seine Wahl rechnete vor ihm: der Vorrat) oder der gelegte Erdbau nicht
    // der seines Plans ist (die Wiederkehr nach dem Reload). Ortsradius: die Slots + 16 m wie die Ort-Wahl. Leser:
    // `_erdbauSetzen`, `_erdbauGrundFaellt`, `_ortWahl`.
    _ortFremdPruefen(key, splats) {
        const [P, E, FC] = [
            this._ortPlaene,
            this.state.worldMeta && this.state.worldMeta.erdbau,
            globalThis.__fachwerkCore,
        ];
        const reich = (v) => Math.max(0, ...v.slots.map((s) => Math.hypot(s.x || 0, s.z || 0) + 16));
        const p = key.startsWith("haus:") && splats && splats.find((q) => q.art === "platte" && q.vorplatz == null);
        if (p && E && E[key]) this._ortKernAkt(p, reich); // das gesetzte Haus wird Kern eines Rings (siedlung.K4 Staffel 2)
        for (const [k, v] of P && E ? P : [])
            if (E[k] && (p ? k : key) === k) {
                const um = (f) => FC.festWeg(v, f) || (v.fest || []).some((g) => g.cx === f.cx && g.cz === f.cz);
                const alt = v.fest && E[k] !== v.erdbau && JSON.stringify(E[k]) !== JSON.stringify(v.erdbau);
                if (p ? um(p) : alt || this._ortFest(v.ort, reich(v)).some((f) => FC.festWeg(v, f)))
                    this._ortNeuPlanen(k);
            }
    }
    // DIE GASSE WEICHT DEM GESETZTEN HAUS (bauen.K2 Staffel 2): der Ort `key`, der Welt ist (sein Erdbau liegt), rechnet seinen
    // Plan v2 neu — derselbe Plan (seine Slots tragen ihren Boden `y`, seine Wege den Lauf des Exports `lauf`), dieselbe Wahl
    // im Ort-Faden an genau seinem Ort mit den Fremd-Slots seines Umkreises, die Höhe ohne seinen eigenen Erdbau (`ohne`: wie
    // bei seiner Wahl, bevor er lag). Weicht ein Weg, wird der neue Plan an derselben Stelle Welt: sein Erdbau an seinem Platz
    // in der Reihe (es wirken die Splats, die gingen und kamen, `_erdbauWirkt`), das Objekt des Plans selbst (Erlebnis, Zug,
    // Vorrat und Bewohner halten es), die Formen der Wege-Karte (`_stlWegeBuild` an der Stelle der alten) und das Netz der
    // Bewohner. Je Ort ein Lauf zur Zeit (`_ortNeuOffen`, die Linse wartet auf ihn), ein weiterer Wunsch rechnet danach.
    // DER ORT WÄCHST (siedlung.K4 Staffel 2) auf demselben Weg: `neu` ist der Export seines neuen Jahrs (statt seines eigenen
    // Plans), `vorTausch(alt, v2)` nimmt vor dem Tausch, was der neue Plan nicht trägt (`_ortWaechst`); true = der Plan ist Welt.
    // DIE WACHE SEKUNDE (B26): die Frist zählt die Schritte der Welt-Uhr, je Blick höchstens 2 s — ein Rücksprung der Uhr
    // (die Geburt einer Welt setzt `spielZeit` neu, `_weltUhrNeu`) oder ein Sprung (`reise --uhr`) hält sie nie an. Bis hier
    // zählte sie `spielZeit − t0`: nach einem Rücksprung blieb der Abstand negativ, die Frist fiel nie, und Pelfmuon (Gegenwart
    // 2041) hing an der OMEN über 240 s in `_ortNeuOffen`, jeder neue Wunsch kettete sich ohne Frist hinter den hängenden Lauf.
    _ortFrist(F, kam, warum) {
        let [t, wach] = [this.state.spielZeit, 0];
        return new Promise((_, nein) => {
            const sieh = () => {
                if (kam()) return;
                const d = this.state.spielZeit - t;
                [t, wach] = [this.state.spielZeit, wach + (d > 0 ? Math.min(d, 2) : 0)];
                if (wach >= F) return nein(new Error(warum()));
                setTimeout(sieh, 1000);
            };
            sieh();
        });
    }
    _ortNeuPlanen(key, neu, vorTausch) {
        const q = this._ortNeuOffen || (this._ortNeuOffen = new Map());
        const [davor, F] = [q.get(key), AnazhRealm.ORT_NEU_FRIST_S];
        let fort = false;
        // auch das Warten auf den Lauf davor steht unter der Frist: hängt er, rechnet der neue Wunsch nach F wachen Sekunden laut
        const warten = !davor
            ? Promise.resolve()
            : Promise.race([
                  davor,
                  this._ortFrist(
                      F,
                      () => fort,
                      () => `der Lauf davor kam binnen ${F} s nicht zurück`
                  ),
              ])
                  .catch((e) => this._bruchMelden(`ORT: ${key} — ${e && e.message}, der neue Wunsch rechnet`, e))
                  .finally(() => (fort = true));
        const lauf = warten
            .then(() => this._ortNeuRechnen(key, neu, vorTausch))
            .catch((e) => this._bruchMelden(`ORT: ${key} rechnet nicht neu — ${e && e.message}`, e));
        lauf.wach = { t: this.state.spielZeit, s: 0 }; // der Zeuge des Nervs `ortNeuHaengtHaelt` (`_dorfOffen`)
        q.set(key, lauf);
        lauf.then(() => q.get(key) === lauf && q.delete(key));
        return lauf;
    }
    async _ortNeuRechnen(key, wuchs, vorTausch) {
        const [alt, wm] = [this._ortPlaene.get(key), this.state.worldMeta];
        const liegt = alt && wm.erdbau[key];
        if (!liegt) return false;
        // der Plan ohne seine Ausgabe: ohne Erdbau und Fremd-Slots, die Wege ohne Profil (die Wahl rechnet sie neu)
        const ohne = (o, weg) => (weg.forEach((k) => delete o[k]), o);
        const plan = wuchs || ohne(Object.assign({}, alt), ["version", "erdbau", "fest", "wasserSlots"]);
        if (!wuchs) plan.roads = alt.roads.map((rd) => ohne(Object.assign({}, rd), ["ys", "bruecken"]));
        let ab = 0; // die Stelle seines Erdbaus in der Reihe (`_erdbauRoh`)
        for (const k of this._erdbauReihe(wm.erdbau)) {
            if (k === key) break;
            ab += wm.erdbau[k].length;
        }
        // DIE FRIST AN DER WELT-UHR (Erlang/OTP gen_server:call, Timeout 5 000 ms als Vorgabe: wer fragt, wartet nie unbegrenzt —
        // die Antwort kommt, oder der Rufer erfährt, dass sie nicht kam): kehrt die Wahl im Ort-Faden binnen `ORT_NEU_FRIST_S`
        // Sekunden der Welt-Uhr nicht zurück, fällt dieser Lauf laut mit dem, woran er hängt (Wasser bestellt, Scheiben und
        // Kandidaten der Wahl) — der alte Plan bleibt Welt, die Reihe des Orts (`_ortNeuOffen`) wird frei. Bis hier hing Daetert
        // 6.12. 20:45–21:00 an der Meister-Welt in `_ortNeuOffen`, die Welt zählte ihn offen, am Markt standen 0 Tafeln mit Sitz
        const F = AnazhRealm.ORT_NEU_FRIST_S;
        let kam = false;
        const frist = this._ortFrist(
            F,
            () => kam,
            () => {
                const M = this._ortWahlMass || {};
                const H = this._hydroBestellt ? this._hydroBestellt.size : 0;
                return `die Wahl im Ort-Faden kam binnen ${F} s der Welt-Uhr nicht zurück (Wasser bestellt ${H}, Scheiben ${M.scheiben | 0}, Kandidaten ${M.kandidaten | 0}) — der alte Plan bleibt Welt`; // prettier-ignore
            }
        );
        const wahl = this._ortWahlImFaden(plan, { x: alt.ort.x, z: alt.ort.z }, null, true, [ab, ab + liegt.length]);
        // (fällt die Wahl erst nach der Frist, spricht auch sie: laut, nie still)
        wahl.catch(
            (e) => kam && this._bruchMelden(`ORT: ${key} — die Wahl fiel nach ihrer Frist: ${e && e.message}`, e)
        );
        const neu = await Promise.race([wahl, frist]).finally(() => (kam = true));
        if (!neu || this._ortPlaene.get(key) !== alt || wm.erdbau[key] !== liegt) return false;
        if (vorTausch) vorTausch(alt, neu);
        const sig = (l) => new Set(l.map((p) => JSON.stringify(p)));
        const [a, b] = [sig(liegt), sig(neu.erdbau)];
        const wirkt = liegt
            .filter((p) => !b.has(JSON.stringify(p)))
            .concat(neu.erdbau.filter((p) => !a.has(JSON.stringify(p))));
        const gleich = !wirkt.length && JSON.stringify(neu) === JSON.stringify(alt); // derselbe Plan: nichts leitet sich neu ab
        for (const k of Object.keys(alt)) if (!(k in neu)) delete alt[k];
        Object.assign(alt, neu);
        wm.erdbau[key] = neu.erdbau; // an seinem Platz in der Reihe der Orte
        // der neue Grund erbt die Herkunft des alten (aus dem Gesetz, er reist nie im Teil) und bei gleichem Plan sein Wasser-Urteil
        // (dieselben Splats): bis hier verlor ihn jeder Tausch eines Buchs, er reiste nicht mit dem Dorf (`ortDorfNehmen`), sein
        // Erwachen legte ihn 23 s nach der Ankunft neu und fiel den gepflanzten Wald darunter (:4851 8 631 Kästen, Gedächtnis 3 346 → 0)
        if (this._erdbauAusGesetz && this._erdbauAusGesetz.has(liegt)) this._erdbauAusGesetz.add(neu.erdbau);
        if (!wirkt.length && this._erdbauNass && this._erdbauNass.has(liegt)) this._erdbauNass.set(neu.erdbau, this._erdbauNass.get(liegt)); // prettier-ignore
        // DIE BEWOHNER STELLEN SICH NEU (w28-trasse-boden): ihre Liste ist eine Funktion des Plans (Tür, Werk, Platz je Kopf,
        // `_bewohnerListe`) — die des neuen entsteht, sobald seine Häuser stehen, für jeden Grund des Tauschs gleich: die Trasse, die
        // liegt, die geht, die beim Laden liegt, das Wachstum — am Tausch des Plans, auch wenn sein Erdbau bleibt (bis
        // w28-leute-funktion erst nach dem Erdbau: ein Wachstum ohne neuen Grund ließ die Liste beim alten Plan). Lebt die alte,
        // zieht die Siedlung um, wenn die neue steht (`_bewohnerUmzug`: die Leute bleiben, bis hier gingen sie mit jedem Tausch).
        // Bis w28-trasse-boden fiel nur ihr Netz, die Stellen blieben aus dem alten Plan („BEWOHNER: kein Weg im Dorf-Plan“
        // Ebestert, Pelhenert).
        // DERSELBE PLAN ZIEHT NICHT UM (Meister-Welt 5.12.: nach jedem Tausch rechnete jeder Ort seinen Plan neu, fand ihn gleich —
        // und jede lebende Siedlung begann trotzdem ihre Folge-Liste von vorn: Nami 6 144 Schritte in 33 s, die vier anderen 0, und
        // zwei Siedlungen im Nah-Ring blieben ungeboren; `leute` stand bei 1–2, `blick` verweigerte über 30 min). Die Liste ist eine
        // Funktion des Plans: ist er gleich, ist sie es auch.
        if (gleich) return !!wuchs;
        for (const S of (this._bewohnerSiedlungen || new Map()).values()) if (S.plan === alt) this._bewohnerUmzug(S);
        this._ortAbleiten(key, alt, wirkt);
        return true;
    }
    // DIE ABLEITUNG DES STEHENDEN ORTS — DER HAKEN (flur20; Wort des Schöpfers 5.12.: „erkennen der seeds und änderungen zu schärfen,
    // das wir sowieso für das system benötigen“): der Plan eines stehenden Orts entstand am Ort neu (`_ortNeuRechnen`: der Tausch eines
    // Buchs, das ihn plant — `GEMERKTE_PLAENE` → `_ortePlaeneNeu` —, ein Fremd-Slot, sein Wachstum), und was die Welt aus dem Plan baut,
    // leitet sich hier neu ab: je Zeile der Tafel `ORT_ABLEITUNG` in ihrer Reihe `this[leser](key, plan, wirkt)` — `plan` das Objekt
    // des Plans (es trägt schon den neuen), `wirkt` die Splats des Erdbaus, die gingen und kamen. GEBRAUCH: ein Buch, das etwas aus dem
    // Plan baut (die Mauer, die ferne Hülle, der Torplatz), hängt seinen Leser als Zeile an die Tafel — nie ein zweiter Weg, nie ein
    // Neu-Laden. Bis flur20 baute die Fläche nur neu, wenn der Erdbau sich änderte: der Tausch von flur-core mit gedrehten Zelgen
    // plante Daetert neu (298 Äcker) und die Wege-Karte malte 285 von 285 in der alten Zelge — sichtbar erst nach dem Neu-Laden (≈ 180 s).
    // Band: webpack HMR `module.hot.accept` — die Grenze, die das Update annimmt, leitet ihr Erzeugnis neu ab, sonst lädt die Seite neu
    _ortAbleiten(key, plan, wirkt) {
        for (const z of AnazhRealm.ORT_ABLEITUNG) this[z.leser](key, plan, wirkt);
    }
    // der Erdbau des Orts: nur die Splats, die gingen und kamen, wirken (`_erdbauWirkt`); blieb ihre Menge gleich und nur die Liste
    // eine andere (Zahl oder Folge), reist sie dennoch an jeden Faden (`_zustandNachreisen`, relief10: bis hier reiste dann nichts,
    // und jeder Faden trug eine Liste, deren Teile der Wirt anders zählte — „die Teile zählen 10706 Splats, die Liste 10704“)
    _ortErdbauAbleiten(key, plan, wirkt) {
        if (wirkt.length) this._erdbauWirkt(wirkt, this._erdbauAmWasser(globalThis.__gelaendeCore.erdbauNormal(wirkt)));
        else this._zustandNachreisen();
    }
    // die Fläche des Orts in der Wege-Karte (Wege, Plätze, Äcker mit ihrer Zelge, Weide): die alte fällt aus der Natur-Wand, die neue
    // malt der EINE Neu-Maler (`_wegeStufeMalen`), die Wiese wächst in der alten Fläche neu
    _ortFlaecheAbleiten(key, plan) {
        const wk = this.state.wegeKarte;
        const statt = wk ? wk.siedlungen.findIndex((x) => x.plan === plan) : -1;
        if (statt < 0) return;
        const [b0] = wk.siedlungen.splice(statt, 1);
        this._grundrissFaellt(b0.x0, b0.z0, b0.x1, b0.z1);
        this._stlWegeBuild(plan, plan.ort, null, true);
        for (const st of wk.stufen) if (st.zentriert) this._wegeStufeMalen(st);
        this._nahWieseNeuIn(b0.x0, b0.z0, b0.x1, b0.z1);
    }

    // Die Blocker-Boxen eines Hauses: je Hüllen-Box eine GEDREHTE Box (obb: Mitte, Gier, Halb-Maße — das Labor-overlap-
    // Gesetz) mit ihrer Welt-AABB als Vorfilter. null: keine Hülle (kein Haus, oder sie kommt noch — `_hausHuelleKommt`).
    // DIE BOXEN SIND EINE SICHT IN DEN SPEICHER (heap-huelle-gepackt): je Kasten der Rolle "fest" eine `HausBox` über EINEM
    // Zahlen-Block des Hauses (`S.W`: je Box Mitte, Halb-Maße, Rahmen, Ober- und Unterkante in double — Lehre 22, der Anker fern vom
    // Ursprung) — keine Box trägt eigene Zahlen oder ein obb-Objekt. Bis hier hielt jedes Haus je Kasten zwei Objekte (43 815 Boxen,
    // 10,3 MB an stadt-voll, Radeon j1).
    _hausBlockerBoxen(entry) {
        const hu = entry && entry._hausHuelle;
        if (!hu || !AnazhRealm._huelleLauf(hu, "fest", "fachwerk:__huelle")) return null;
        const R = (entry._hausLage = this._hausLage(entry));
        const out = AnazhRealm._hausBoxenDer(R, hu.f, (fn) => AnazhRealm._huelleLauf(hu, "fest", "", fn), true);
        // DER LEIB DES STRAHLS (leib.K4 Staffel 2): die Teile der Rolle "strahl" (das Geländer der Treppe: Wange, Handlauf, Stab,
        // Pfosten) leben nur, solange ein Strahl sie fragt (`_strahlBoxenVon`) — die neue Lage nimmt die alten
        this._gelaenderFrei(entry);
        return out.length ? out : null;
    }
    // DIE LAGE EINES HAUSES: T(x, y−0,5, z) · R_y(rotationY) · S(scale·k) — dieselbe Matrix wie die Instanz (`_archEntryWorldMatrix`),
    // als [x, y−0,5, z, cos, sin, Skala, |cos|, |sin|] in double.
    _hausLage(entry) {
        const k = Number.isFinite(entry._hausHuelleSkala) ? entry._hausHuelleSkala : 1;
        const sc = (Number.isFinite(entry.scale) && entry.scale > 0 ? entry.scale : 1) * (k || 1);
        const ry = Number.isFinite(entry.rotationY) ? entry.rotationY : 0;
        const c = Math.cos(ry);
        const s = Math.sin(ry);
        const p = entry.position;
        return Float64Array.of(p.x, p.y - 0.5, p.z, c, s, sc, Math.abs(c), Math.abs(s));
    }
    // DAS GELÄNDER LEBT AN DER FRAGE (heap-huelle-gepackt): die Strahl-Boxen eines Hauses entstehen beim ersten Strahl, der es fragt,
    // und stehen in der Leihe (`_gelaenderLeihe`, höchstens GELAENDER_LEIHE Häuser) — das Haus, das am längsten kein Strahl fragte,
    // gibt sie zurück. Bis hier hielt jedes Haus sein Geländer (90 030 Boxen, 19,3 MB an stadt-voll, Radeon j1); der Strahl fragt
    // nur im Nah-Cull (80 m + Reichweite um seinen Start), die Säule der Kamera um das Auge.
    _gelaenderVon(e) {
        let gel = e._strahlGelaender;
        if (gel === undefined) {
            const R = e._hausLage;
            const hu = e._hausHuelle;
            gel =
                R && hu ? AnazhRealm._hausBoxenDer(R, hu.f, (fn) => AnazhRealm._huelleLauf(hu, "strahl", "", fn)) : [];
            if (!gel.length) gel = AnazhRealm.KEIN_FLUEGEL;
            e._strahlGelaender = gel;
            if (gel.length) {
                const leihe = this._gelaenderLeihe || (this._gelaenderLeihe = new Set());
                leihe.add(e);
                if (leihe.size > AnazhRealm.GELAENDER_LEIHE) {
                    let alt = null;
                    for (const x of leihe) if (x !== e && (!alt || x._gelaenderUhr < alt._gelaenderUhr)) alt = x;
                    this._gelaenderFrei(alt);
                }
            }
        }
        if (gel.length) e._gelaenderUhr = this._gelaenderUhrStand = (this._gelaenderUhrStand | 0) + 1;
        return gel;
    }
    _gelaenderFrei(e) {
        if (!e) return;
        e._strahlGelaender = undefined;
        e._strahlZusammen = undefined;
        if (this._gelaenderLeihe) this._gelaenderLeihe.delete(e);
    }

    // DIE HÜLLE KOMMT (eine-huelle): ein Haus des Studios (das Gesetzbuch der Architektur führt seine Art, das Buch ist warm)
    // trägt noch keine Hülle — seine erste Lieferung bringt sie. Bei kaltem Buch und für jede andere Art falsch: dort ist der
    // Bauplan das Bild und trägt die Kollision.
    _hausHuelleKommt(entry) {
        if (!entry || entry._hausHuelle || typeof entry.type !== "string" || !this._foundryEnabled()) return false;
        const g = this._grundrissGesetz(entry.type);
        return !!(g && g.rec.kind === "haus");
    }

    // DIE HÜLLE HOLEN (eine-huelle): wer die Hülle eines Hauses braucht, bevor eine gezeigte Stufe sie bringt — die Liste der
    // Bewohner (`_bewohnerHuellenDa`: ihre Stände fragen die Wände), der Fernkörper im Welt-March (`_archFoundryZiegel`) —,
    // nimmt sie aus der Lieferung des Fernkörpers (die NUR-WURF-Stufe trägt die Solids des Gesetzbuchs wie jede Stufe) und
    // bestellt diese, wo sie fehlt (`_foundryFlattenFor`). true: die Hülle steht am Eintrag.
    _hausHuelleHolen(entry) {
        if (!entry) return false;
        if (entry._hausHuelle) return true;
        const preset = this._foundryPresetForEntry(entry);
        if (!preset || this._foundryFernForm(preset) !== "huelle") return false;
        // DIE GEZEIGTE STUFE BRINGT SIE (stadt-core-1 K2): ein Haus in der Mesh-Zone bestellt der Schirm ohnehin in seiner Stufe
        // (`_foundryLodForEntry`, derselbe Schlüssel) — ihre Lieferung trägt die Hülle; bis hier bestellte die Liste daneben die
        // Stufe 3 (stadt-gross: ~95 Häuser im Radius, jedes zweimal gebaut). Jenseits bleibt es beim Fernkörper.
        // DIE MESH-ZONE STEHT AM LEBENDEN AUGE (erleben.bild.kamera S1, `_daseinAuge`) — wie der Cull, der die Stufe bestellt, und die
        // Liste der Bewohner, die hier fragt (`_bewohnerHuellenDa`); bis hier fragte sie am Leib: in der freien Sicht 86–150 m vom
        // Spieler bestellte das Haus vor der Kamera seine Fernstufe neben der Stufe, die der Schirm ohnehin bestellt. Der Profi (Epic,
        // UE5 World Partition, Doku 2025): `ForceUsingCameraAsStreamingSource 1` — die Kamera ist die Quelle, Lade-Reichweite 256 m.
        const p = this._daseinAuge();
        const R = this.state.architectureCullingRadius;
        // (ein Haus jenseits des Kegels des Schirms, `_stadtAusserKegel`, bestellt keine gezeigte Stufe: es nimmt den Fernkörper)
        const nah =
            p &&
            R > 0 &&
            entry.position &&
            (entry.position.x - p.x) ** 2 + (entry.position.z - p.z) ** 2 <= R * R &&
            !this._stadtAusserKegel(entry);
        const bf = this._foundryFlattenFor(
            entry,
            preset,
            nah ? this._foundryLodForEntry(entry) : this._foundryFernStufe(preset)
        );
        if (bf && bf.huelle) this._hausHuelleSetzen(entry, bf.huelle);
        return !!entry._hausHuelle;
    }

    // Horizontale REICHWEITE der Blocker-Hülle (max. Abstand einer AABB-Kante vom Entry-Ursprung). Die
    // Nah-Culls der Leser (Kapsel 60 m · Raycast 80 m) addieren sie — sonst verliert ein großes Bauwerk
    // die Kollision seiner Randparts.
    _blockerStampReach(entry) {
        if (!entry || !entry.blockerAABBs) return;
        this._blockerFugen(entry.blockerAABBs);
        let r = 0;
        for (const b of entry.blockerAABBs) {
            r = Math.max(
                r,
                Math.abs(b.minX - entry.position.x),
                Math.abs(b.maxX - entry.position.x),
                Math.abs(b.minZ - entry.position.z),
                Math.abs(b.maxZ - entry.position.z)
            );
        }
        entry._blockerReach = r;
        this._blockerNetzSetzen(entry);
        // eine Box, die stauen kann (`AnazhRealm._stauBox`: geschlossen und dicht), lässt die Werke des Staus
        // (`_stauWorkClusters`) die Hülle neu lesen — nach dem Reload bekommt der Damm sie erst nach seinem Eintrag (die Liste
        // steht da schon) —, ebenso die Hülle eines Baus, der bis hierhin staute (seine Werke im Gedächtnis des Staus,
        // `_stauBauWerke`); der fahrende Wagen und die Pflanze stauen nie, ihr neuer Stempel wirft nichts (w4-b-pflanzen: bis
        // dahin warf jeder neue Eintrag die Werke über die Länge der Liste)
        const zelle = this._voxelChunkConfig(0).step;
        const war = this._stauBauWerke && this._stauBauWerke.get(entry);
        if ((war && war.werke.length) || entry.blockerAABBs.some((b) => AnazhRealm._stauBox(b, zelle)))
            this._stauClusterCache = null;
    }

    // DIE FUGE (K24-N1): die Oberkante einer Box, auf der eine Box DESSELBEN Werks sitzt — sie beginnt höchstens
    // PLAYER_GROUND_SNAP über ihr, steigt über sie, deckt ihre Mitte, und der Rand daneben ist schmaler als der Wand-Radius
    // der Kapsel —, ist keine Fläche: die Fuge zweier Stamm-Abschnitte, zweier Fels-Lagen, der Pfosten unter dem Bogen. Sie
    // trägt keinen Leib (`gedeckt`; die Auflage der Kapsel `_resolveCapsuleVsAABB` und die des Tiers `_kreaturAuflage`
    // übergehen sie). Eine Treppe bleibt Treppe: die nächste Stufe deckt nie die Mitte der vorigen. Gedrehte Boxen messen im
    // Rahmen der deckenden (`obb`). Vorher stand jeder Leib, der einen Baum berührte, auf der ersten Stamm-Fuge in der Box
    // darüber (gate:koerper-stand K4: das Tier stieg an einer Tanne 0,6 m je Takt, jede der 2803 Fugen trug).
    // DER STAB (siedlung.K1): eine Box, deren Grundfläche schmaler ist als ein Fuß (`PLAYER_STAB`), trägt ebenso keinen
    // Leib — Brüstung, Geländer, Türblatt bleiben Wand. Vorher stieg die Kapsel auf jeder Treppe neben der Schacht-Brüstung
    // auf deren Holm (Hub 0,56–0,59 m in einem Schritt, gate:haus-welt W10). Eine TRITTFLÄCHE des Gesetzbuchs (`tritt`) ist nie
    // Stab: der Schwebebalken (fachwerk `schwebebalken`, 0,10 m) trägt den Fuß, den sein Verb führt (koerper `balancieren`) —
    // bis nerv-bewegung ging der Spieler durch ihn hindurch (die Sohle 0,38 m unter seiner Oberkante, das Verb 0 von 1).
    _blockerFugen(boxes) {
        const R = AnazhRealm.PLAYER_WALL_RADIUS;
        const SNAP = AnazhRealm.PLAYER_GROUND_SNAP;
        // die Ecken als Puffer DIESES Rufs (einmal je Eintrag, 80 Byte): bis w28-funktion-welt-2 lag er am Reich (`_fugenEcken`)
        // und trug die Ecken der zuletzt geprüften Box — ein Rest der Folge der Einträge, den zwei Läufe verschieden hielten
        const E = new Float64Array(10);
        // die vier Ecken und die Mitte der Grundfläche (gedreht: aus der obb)
        const ecken = (a) => {
            const ob = a.obb;
            if (ob) {
                for (let i = 0; i < 4; i++) {
                    const lx = i & 1 ? ob.hx : -ob.hx;
                    const lz = i & 2 ? ob.hz : -ob.hz;
                    E[2 * i] = ob.cx + lx * ob.c + lz * ob.s;
                    E[2 * i + 1] = ob.cz - lx * ob.s + lz * ob.c;
                }
                E[8] = ob.cx;
                E[9] = ob.cz;
                return;
            }
            E[0] = E[4] = a.minX;
            E[2] = E[6] = a.maxX;
            E[1] = E[3] = a.minZ;
            E[5] = E[7] = a.maxZ;
            E[8] = (a.minX + a.maxX) / 2;
            E[9] = (a.minZ + a.maxZ) / 2;
        };
        // liegt (x, z) in der Grundfläche von b, um `rand` erweitert?
        const innen = (b, x, z, rand) => {
            const ob = b.obb;
            if (!ob) return x >= b.minX - rand && x <= b.maxX + rand && z >= b.minZ - rand && z <= b.maxZ + rand;
            const dx = x - ob.cx;
            const dz = z - ob.cz;
            return Math.abs(dx * ob.c - dz * ob.s) <= ob.hx + rand && Math.abs(dx * ob.s + dz * ob.c) <= ob.hz + rand;
        };
        for (const a of boxes) {
            const ob = a.obb;
            let gedeckt =
                a.tritt !== true &&
                (ob ? 2 * Math.min(ob.hx, ob.hz) : Math.min(a.maxX - a.minX, a.maxZ - a.minZ)) < AnazhRealm.PLAYER_STAB;
            let eckenDa = false;
            for (const b of gedeckt ? [] : boxes) {
                if (b === a || !(b.botY <= a.topY + SNAP) || !(b.topY > a.topY)) continue;
                if (!eckenDa) {
                    ecken(a);
                    eckenDa = true;
                }
                if (!innen(b, E[8], E[9], 0)) continue;
                if (
                    innen(b, E[0], E[1], R) &&
                    innen(b, E[2], E[3], R) &&
                    innen(b, E[4], E[5], R) &&
                    innen(b, E[6], E[7], R)
                ) {
                    gedeckt = true;
                    break;
                }
            }
            a.gedeckt = gedeckt;
        }
    }

    // DIE NACHBARSCHAFT DER BLOCKER (0710-7): ein Gitter aus Zellen (AnazhRealm.BLOCKER_ZELLE m) über die Hülle jedes Eintrags
    // im Bestand (`state.architectures`) — je Zelle die Einträge, deren Blocker-Boxen sie überdecken; wer mehr als
    // BLOCKER_ZELLEN_MAX Zellen überdeckte oder keine endliche Hülle trägt, steht in der Riesen-Zelle (jede Frage liest sie).
    // Gestempelt, wo sich der Bestand ändert: beim Eintritt (`spawnArchitecture` → `_blockerEintritt`), bei jedem Schreiben
    // der Boxen (`_blockerStampReach`), beim Austritt (`removeArchitecture`, `_evictArchitecture` → `_blockerAustritt`); ein
    // neues Array (eine neue Welt, der geleerte Bestand) baut das Netz in seiner Ordnung neu — nie je Leser. `_blockerSeq`
    // ist die Ordnung des Bestands (Eintritt aufsteigend = die Ordnung des Arrays): ein Leser entscheidet Gleichstände wie die
    // Schleife über das Array. Leser: der Struktur-Strahl (`_fieldRaycast`) und der Struktur-Löser von Kapsel und Wagen-Hülle
    // (`_stepCharacterStructures` über `_blockerNahe`). DER ZWEITE SCHLÜSSEL, der PLATZ: jeder Eintrag des Bestands (auch
    // ohne Boxen) steht in den Zellen von Position ± Reichweite (`plaetze`); wandert seine Position nach dem Eintritt (das
    // gerittene Werk, `_blockerBewegt`), fragt man ihn direkt (`beweger`). Leser: der Tier-Leib (`_kreaturHuellenKontakt`
    // über `_blockerUmPlatz`), ebenso der Brennglas-Takt, die Resonanz der Boosts und das Lofi-Pad. DAS VERZEICHNIS
    // (0710-10): je Name die Einträge, die ihn tragen — jeder Schlüssel ihrer Affordanzen (`entry.affordances`, beim Spawn
    // eingefroren, nachgezogen von `setBlueprintAsPortal`) und „rauch" (ein Kamin: `userData.rauchQuelle` oder `chimney`),
    // gestempelt mit den Zellen; `_blockerMit(name)` gibt sie in der Ordnung des Bestands. Leser: die Affordanz-Takte und der
    // Dorf-Rauch. Die WARMEN Einträge (`warm`, Hitze > 0) führt der Brennglas-Takt — erwärmt wird nur dort; jeder Stempel
    // trägt einen warmen Eintrag ein (ein Wiedereintritt). Das alte Bucket-Grid (`state.blockerIndex`, V9.65) trug die
    // Hydrosphäre und fiel mit ihr.
    _blockerNetz() {
        const liste = this.state.architectures;
        const alt = this._blockerNetzStand;
        if (alt && alt.liste === liste) return alt;
        const N = (this._blockerNetzStand = {
            liste,
            zellen: new Map(),
            plaetze: new Map(),
            beweger: new Set(),
            verzeichnis: new Map(),
            verzeichnisListe: new Map(),
            warm: alt ? alt.warm : new Set(),
            seq: alt ? alt.seq : 0,
            gen: alt ? alt.gen + 1 : 1,
            // der Zähler der Fragen läuft über jeden Neubau weiter (wie die Ordnung): die Einträge tragen die Marken der alten
            // Fragen (`_blockerFrage`) — ein Zähler ab 0 träfe eine alte Marke, die Frage überginge den Eintrag
            frage: alt ? alt.frage : 0,
        });
        if (Array.isArray(liste))
            for (const e of liste) {
                if (!e) continue;
                e._blockerGen = N.gen;
                e._blockerSeq = ++N.seq;
                this._blockerNetzSetzen(e);
            }
        return N;
    }

    // Eintritt in den Bestand (nach dem push): die Ordnung und die Zellen.
    _blockerEintritt(entry) {
        const N = this._blockerNetz();
        entry._blockerGen = N.gen;
        entry._blockerSeq = ++N.seq;
        this._blockerNetzSetzen(entry);
    }

    // Austritt aus dem Bestand (nach dem splice): die Zellen geben ihn frei.
    _blockerAustritt(entry) {
        this._grundrissLoesen(entry); // sein Grundriss verlässt die Natur-Wand mit ihm (`_grundrissAmOrt`)
        const gang = AnazhRealm._blockerImGang(entry);
        this._blockerWacheWechsel(entry, this._wacheGehoert(entry), entry._wacheGang ?? gang, null, gang);
        this._blockerNetzLoesen(entry);
        if (this._blockerNetzStand) this._blockerNetzStand.beweger.delete(entry);
        entry._blockerGen = 0;
    }

    // Ein Eintrag, dessen Position nach dem Eintritt wandert (das gerittene Werk folgt seinem Reiter in x/z, `_rittSchritt`):
    // sein Platz steht nicht mehr, wo er gestempelt wurde — die Frage nach Plätzen prüft ihn direkt, bis er den Bestand verlässt.
    // Wer seinen Platz SELBST nachzieht (`drift` m: so weit wandert er höchstens bis zu seinem nächsten Stempel — der Wagen
    // ohne Reiter, `_wagenSchritt`), steht in den Platz-Zellen samt diesem Rand (`_blockerNetzSetzen`) und ist kein Beweger.
    // Bis hier blieb jeder Wagen des Verkehrs, der einmal fuhr, Beweger bis zu seinem Abschied: jede Frage nach Plätzen bekam
    // jeden Wagen der Stadt dazu, die Decken-Probe des Spielers marschierte je Bild das Feld (Messort stadt, Null-Renderer,
    // `_ceilingHeadroom` im Stand 0,42 ms je Takt, vor dem Verkehr 0,001), und der Cull schlief keinen von ihnen.
    _blockerBewegt(entry, drift) {
        const N = this._blockerNetz();
        if (Number.isFinite(drift)) {
            entry._blockerDrift = drift;
            N.beweger.delete(entry);
        } else if (entry._blockerGen === N.gen) N.beweger.add(entry);
        this._cullWecken(entry); // der Cull fragt ihn je Gang (`tickArchitectureCulling`)
        this._archBewegt(entry); // Stufe und Fernform urteilen im nächsten Takt der Stufen-Wahl (`_archBewegteUrteilen`)
    }

    // Die Zellen eines Eintrags aus der Hülle seiner Boxen (die alten vorher gelöst; außerhalb des Bestands keine).
    _blockerNetzSetzen(entry) {
        const N = this._blockerNetz();
        // der fahrende Wagen des Verkehrs ist ein Leib im Gedränge, nie eine Wand der Wege (`_verkehrImRaster`): seine Hülle
        // wandert je Schritt, die Wache der Wege sähe in jedem einen Wechsel — er meldet sich nur der Wache, die ihn hört (`verkehr`)
        const verkehr = AnazhRealm._blockerImGang(entry);
        // (die Wache hört die Hülle, die sie zuletzt hörte, gegen die neue — nur wenn sie wechselt, `_blockerWacheWechsel`)
        const [alt, altGang] = [this._wacheGehoert(entry), entry._wacheGang ?? verkehr];
        this._blockerNetzLoesen(entry);
        if (entry._blockerGen !== N.gen) return void this._blockerWacheWechsel(entry, alt, altGang, null, verkehr);
        entry._blockerZellenGen = N.gen;
        if (entry.heatBuildup > 0) N.warm.add(entry); // ein warmer Eintrag tritt (wieder) ein: der Brennglas-Takt kühlt ihn
        const pos = entry.position;
        if (pos) {
            // der Platz samt dem Weg, den der Eintrag bis zu seinem nächsten Stempel höchstens wandert (`_blockerBewegt`)
            const rr = (entry._blockerReach || 0) + (entry._blockerDrift || 0);
            entry._blockerPlatz = this._blockerZellenEin(
                N.plaetze,
                entry,
                pos.x - rr,
                pos.x + rr,
                pos.z - rr,
                pos.z + rr
            );
        }
        const namen = this._blockerNamen(entry);
        if (namen.length) {
            for (const n of namen) {
                let menge = N.verzeichnis.get(n);
                if (!menge) N.verzeichnis.set(n, (menge = new Set()));
                menge.add(entry);
                N.verzeichnisListe.delete(n);
            }
            entry._blockerNamenListe = namen;
        }
        const boxes = entry.blockerAABBs;
        if (!boxes || !boxes.length) return void this._blockerWacheWechsel(entry, alt, altGang, null, verkehr);
        let x0 = Infinity,
            x1 = -Infinity,
            z0 = Infinity,
            z1 = -Infinity;
        for (let i = 0; i < boxes.length; i++) {
            const b = boxes[i];
            if (b.minX < x0) x0 = b.minX;
            if (b.maxX > x1) x1 = b.maxX;
            if (b.minZ < z0) z0 = b.minZ;
            if (b.maxZ > z1) z1 = b.maxZ;
        }
        // die überstrichene Hülle: der Kreis, den die Flügel beim Schwenk überstreichen (`_fluegelLeib`), das Feld, in dem ein freier
        // Körper bis zu seinem nächsten Stempel wandert (`_freiZeigen`)
        const fh = entry._streichHuelle;
        if (fh) [x0, x1, z0, z1] = [Math.min(x0, fh[0]), Math.max(x1, fh[1]), Math.min(z0, fh[2]), Math.max(z1, fh[3])];
        entry._blockerHuelle =
            Number.isFinite(x0) && Number.isFinite(x1) && Number.isFinite(z0) && Number.isFinite(z1)
                ? [x0, x1, z0, z1]
                : null;
        entry._blockerZellen = this._blockerZellenEin(N.zellen, entry, x0, x1, z0, z1);
        this._blockerWacheWechsel(entry, alt, altGang, entry._blockerHuelle, verkehr);
    }

    // DER LEIB DES FLÜGELS (leib.K4): ein Tür- oder Tor-Flügel zeichnet als eigene Instanz (das Blatt mit Scharnier `tuer`, auch
    // als Instanz eines anderen, `_foundryFluegelInstanz`), die sich ums Scharnier dreht (`_tickTorFluegel`), und trug keine
    // Blocker-Box — die Kamera-Kugel ging durch das offene Blatt (gate:kamera-leib K4 am haus_alemannisch: Bau-Pixel im
    // Nahbereich in 5 Proben). Seine Kollision ist dieselbe Gestalt, die gezeichnet wird: die Hülle seiner Geometrie im Rahmen
    // des geschlossenen Blatts (um die gebackene Offen-Pose `tuer.offen` ums Scharnier zurück, dort liegt es achsparallel),
    // gesetzt mit der GEZEICHNETEN Instanz-Matrix als gedrehte Box (`obb`, die Form der Haus-Hülle). Gerufen, wo die Slots
    // entstehen (`entry.instSlots`, dort sammelt er die Flügel, `entry._fluegel`, die Hülle je Blatt und den Kreis, den es beim
    // Schwenk überstreicht — liegt der außerhalb der gestempelten Hülle, stempelt das Netz den Eintrag neu), und `gedreht` nach
    // jedem Schwenk (`_tickTorFluegel`).
    _fluegelLeib(entry, gedreht) {
        const T = THREE;
        const slots = entry.instSlots;
        const neu = !gedreht || entry._fluegelSlots !== slots;
        if (neu) {
            const groups = this.state.archInstanceGroups;
            const fl = [];
            for (const s of slots || []) {
                const g = groups && groups.get(s.key);
                const t = s.tuer || (g && g.tuer);
                if (g && t) fl.push({ g, ref: s, tuer: t });
            }
            entry._fluegelSlots = slots;
            entry._fluegel = fl.length ? fl : AnazhRealm.KEIN_FLUEGEL;
        }
        entry._fluegelBoxen = AnazhRealm.KEIN_FLUEGEL;
        if (!entry._fluegel.length) return;
        const m = this._fluegelM || (this._fluegelM = new T.Matrix4());
        const out = [];
        let fh = [Infinity, -Infinity, Infinity, -Infinity];
        for (const f of entry._fluegel) {
            const t = f.tuer;
            if (f.g.shadowTwin || !(f.ref.slot >= 0)) continue;
            if (!f.kasten) {
                const zu = new T.Matrix4()
                    .makeRotationY(-(Number.isFinite(t.offen) ? t.offen : 0))
                    .setPosition(t.hx || 0, 0, t.zf || 0)
                    .multiply(new T.Matrix4().makeTranslation(-(t.hx || 0), 0, -(t.zf || 0)));
                if (t.basis) zu.multiply(t.basis);
                const pos = f.g.mesh.geometry.attributes.position;
                const v = new T.Vector3();
                f.kasten = new T.Box3();
                for (let i = 0; i < pos.count; i++)
                    f.kasten.expandByPoint(v.fromBufferAttribute(pos, i).applyMatrix4(zu));
                f.zurueck = zu.invert();
            }
            f.g.mesh.getMatrixAt(f.ref.slot, m).multiply(f.zurueck);
            const e = m.elements;
            const k = f.kasten;
            const sx = Math.hypot(e[0], e[1], e[2]);
            const sz = Math.hypot(e[8], e[9], e[10]);
            const c = e[0] / sx;
            const s = -e[2] / sx;
            const hx = ((k.max.x - k.min.x) / 2) * sx;
            const hz = ((k.max.z - k.min.z) / 2) * sz;
            const hy = ((k.max.y - k.min.y) / 2) * Math.hypot(e[4], e[5], e[6]);
            const mx = (k.min.x + k.max.x) / 2;
            const my = (k.min.y + k.max.y) / 2;
            const mz = (k.min.z + k.max.z) / 2;
            const cx = e[0] * mx + e[4] * my + e[8] * mz + e[12];
            const cy = e[1] * mx + e[5] * my + e[9] * mz + e[13];
            const cz = e[2] * mx + e[6] * my + e[10] * mz + e[14];
            if (!(hx > 1e-4 && hz > 1e-4 && hy > 1e-4 && Number.isFinite(cx + cy + cz))) continue;
            const ex = hx * Math.abs(c) + hz * Math.abs(s);
            const ez = hx * Math.abs(s) + hz * Math.abs(c);
            out.push({
                minX: cx - ex,
                maxX: cx + ex,
                minZ: cz - ez,
                maxZ: cz + ez,
                topY: cy + hy,
                botY: cy - hy,
                obb: { cx, cz, c, s, hx, hz },
            });
            if (!neu) continue;
            // das Scharnier in der Welt und der Radius des Blatts um es (die Ecken des geschlossenen Rahmens)
            const ax = e[0] * (t.hx || 0) + e[8] * (t.zf || 0) + e[12];
            const az = e[2] * (t.hx || 0) + e[10] * (t.zf || 0) + e[14];
            const rho =
                sx *
                Math.max(
                    ...[k.min.x, k.max.x].flatMap((x) =>
                        [k.min.z, k.max.z].map((z) => Math.hypot(x - (t.hx || 0), z - (t.zf || 0)))
                    )
                );
            fh = [
                Math.min(fh[0], ax - rho),
                Math.max(fh[1], ax + rho),
                Math.min(fh[2], az - rho),
                Math.max(fh[3], az + rho),
            ];
        }
        if (out.length) entry._fluegelBoxen = out;
        if (!neu || !out.length) return;
        const h = entry._blockerHuelle;
        entry._streichHuelle = fh;
        if (!(h && fh[0] >= h[0] && fh[1] <= h[1] && fh[2] >= h[2] && fh[3] <= h[3])) this._blockerNetzSetzen(entry);
    }

    // DIE BOXEN, DIE NUR DER STRAHL KENNT (`_fieldRaycast` nach den Boxen des Gangs): der Leib des Strahls aus der Hülle (das
    // Geländer, `_strahlGelaender`) und die Flügel-Boxen, solange die Slots stehen, die sie zeichneten (ein Stufen-Wechsel oder Cull
    // nimmt sie) — die Liste hält, bis einer der beiden wechselt (der Schwenk schreibt die Flügel je Bild neu)
    _strahlBoxenVon(e) {
        const fl = (e._fluegelSlots === e.instSlots && e._fluegelBoxen) || AnazhRealm.KEIN_FLUEGEL;
        const gel = e._hausLage ? this._gelaenderVon(e) : AnazhRealm.KEIN_FLUEGEL;
        if (!gel.length) return fl;
        if (!fl.length) return gel;
        const z = e._strahlZusammen;
        if (z && z.fl === fl && z.gel === gel) return z.alle;
        e._strahlZusammen = { fl, gel, alle: gel.concat(fl) };
        return e._strahlZusammen.alle;
    }

    // DIE WACHE DES NETZES (mensch.K3): wer sich merkt, was er im Netz las (die Wege der Bewohner einer Siedlung), stellt
    // eine Wache über sein Rechteck { x0, x1, z0, z1, stand } in `_blockerWachen`; jede Hülle, die dort ein- oder austritt
    // oder neu gestempelt wird (die Hülle des Studios an ihrem Haus, das Haus des Spielers, der gefällte Baum), zählt ihren
    // Stand hoch — vor dem Stempel die alte Hülle, danach die neue. Der Leser vergleicht den Stand, nie den Bestand; DAS BUCH
    // der Wache (`wechsel`, die letzten 256) trägt je Stand die Hülle, die ihn zählte — ein Leser urteilt nur neu, was sie
    // berührt (`_bewohnerWechsel`, Lehre 25). Der fahrende Wagen des Verkehrs (`verkehr`) meldet sich nur einer Wache, die ihn hört
    // (`w.verkehr`: die Bauten des Klang-Schwenks, `_klangBauten` — ein Wagen ist dort eine Wand des Raums). Eine Wache, die ihre
    // Einträge kennt (`w.kennt`, sie liest deren Hülle lebend), zählt daneben nur die Fremden (`fremd`, `wer` der Meldende).
    // DER LEIB IM GANG IST KEINE WAND DER WEGE (bewohner3, die EINE Frage beider Melder, `_blockerNetzSetzen` und `_blockerAustritt`):
    // der fahrende Wagen (`_verkehrFaehrt`) und der freie Körper, solange er wandert (koerper-frei: seine überstrichene Hülle
    // `_streichHuelle` steht vom Wecken bis zum Einschlafen, auch getragen, `_freiZeigen`) — erst der ruhende meldet sich der Wache
    // der Wege, wie die Profis das Hindernis erst in das Netz schneiden, wenn es steht (Unity NavMeshObstacle: „Carve Only
    // Stationary“ ist der Default, die Bewegung allein umgeht die Ausweichung). Bis hier meldete der Gleiter von Daetert, den sein
    // Flieger je Bild zum Startplatz trägt, jeden Stempel: 1 062 Wechsel in 8,9 s, das Werk der Wache der 695 Leute begann alle
    // ≈ 30 s von vorn (Meister-Welt, Markt Daetert, 6.12.).
    // (der Wagen, der fern seiner Linie als Funktion folgt, `_verkehrFern` — siedlung-verkehr `_verkehrFernStellen` —, ist im Gang wie
    // der am Steuer: bewohner24, am Markt Daetert ließ sein Stempel je `boxFernM` das Werk der Wache 11-mal je Minute neu rechnen)
    static _blockerImGang(entry) {
        return !!entry._verkehrFaehrt || !!entry._verkehrFern || !!(entry._frei && entry._streichHuelle);
    }
    // DER ANSTOSS (bewohner24, das Werkzeug jedes Machers): der ERSTE Wechsel nach der letzten Lesung einer Wache (`w.gelesen`, der
    // Stand, den ihr Leser zuletzt nahm — `_bewohnerWacheTakt`) merkt, wer meldete und aus welcher Methode welches Buchs (`anstoss`:
    // EIN Stack je Lesung, nie je Meldung); daneben trägt das Buch der Wache je Wechsel den Meldenden (`wer`, die letzten 256). Leser:
    // die Wache der Leute (`S.anstoss`) → `/akt` leistung.leute.anstoss und die Antwort jedes Tauschs.
    _blockerWacheMelden(h, verkehr, wer) {
        const W = this._blockerWachen;
        if (!W || !W.size || !h) return;
        for (const w of W)
            if ((!verkehr || w.verkehr) && h[1] >= w.x0 && h[0] <= w.x1 && h[3] >= w.z0 && h[2] <= w.z1) {
                if (w.anstossVon !== (w.gelesen | 0))
                    [w.anstossVon, w.anstoss] = [w.gelesen | 0, this._wacheAnstoss(wer)];
                w.stand++;
                if (w.kennt && !w.kennt.has(wer)) w.fremd++;
                const L = w.wechsel || (w.wechsel = []);
                if (L.push(h) > 256) L.shift();
                const Q = w.wer || (w.wer = []);
                if (Q.push(wer || null) > 256) Q.shift();
            }
    }
    // wer meldete (Werk und Nummer) und die Methoden über dem Netz, die ihn stempeln ließen, mit ihrem Buch (`_buchVon`)
    _wacheAnstoss(wer) {
        const stelle = [];
        for (const z of String(new Error().stack || "").split("\n")) {
            const m = /^\s*at (?:[\w$.]+\.)?([\w$]+) \(/.exec(z);
            if (!m || /^(_blocker|_wacheAnstoss|_populateBlockerAABBs|_hausHuelleSetzen)/.test(m[1])) continue;
            stelle.push(m[1]);
            if (stelle.length >= 3) break;
        }
        const buch = stelle.length && typeof this._buchVon === "function" ? this._buchVon(stelle[0]) : "?";
        return { wer: AnazhRealm._wacheWer(wer), buch, stelle: stelle.join(" ← ") };
    }
    static _wacheWer(e) {
        return e
            ? `${e.type || "?"}#${e.id ?? e._blockerSeq ?? "?"}${e._frei ? " frei" : ""}${e._verkehrFaehrt ? " fährt" : ""}${e._verkehrFern ? " fern" : ""}`
            : "?";
    }

    // DIE WACHE HÖRT NUR DEN WECHSEL (bewohner24, Gebot 7: die Kosten an der Änderung, nie am Stempel): jeder Stempel des Netzes
    // (`_blockerNetzSetzen`, `_blockerAustritt`) vergleicht die Hülle, die die Wachen von diesem Eintrag zuletzt hörten (`_wacheHuelle`,
    // samt ihrem Gang `_wacheGang`), mit der neuen — sie melden nur, wenn eine Kante um mehr als WACHE_RUHIG_M wandert, der Gang wechselt
    // oder der Eintrag kommt oder geht: dann die alte UND die neue Hülle, wie bisher. Bis hier meldete jeder Stempel zweimal, auch mit
    // derselben Hülle (der schlafende Körper, der Neubau des Netzes, die gleiche Stufe des Hauses): an der stehenden Welt (Markt Daetert,
    // Meister-Welt 7.12.) begann das Werk der Wache der 695 Leute neu, ohne dass sich eine Wand rührte — der Job „bewohner“ 2,0–2,6 ms
    // je Bild. Band: Unity NavMeshObstacle (Scripting API `carvingMoveThreshold`: „moved a distance shorter than the threshold since
    // last carving then the navmesh will not be updated“) — das Netz schneidet erst neu, wenn das Hindernis über die Schwelle wanderte.
    // (vor dem Tausch dieses Buchs trug kein Eintrag `_wacheHuelle`: gehört hat die Wache dann die Hülle, mit der er im Netz steht)
    _wacheGehoert(e) {
        return e._wacheHuelle !== undefined ? e._wacheHuelle : e._blockerZellen ? e._blockerHuelle || null : null;
    }
    _blockerWacheWechsel(wer, alt, altGang, neu, gang) {
        const t = AnazhRealm.WACHE_RUHIG_M;
        if (
            alt &&
            neu &&
            altGang === gang &&
            Math.abs(alt[0] - neu[0]) <= t &&
            Math.abs(alt[1] - neu[1]) <= t &&
            Math.abs(alt[2] - neu[2]) <= t &&
            Math.abs(alt[3] - neu[3]) <= t
        )
            return void ([wer._wacheHuelle, wer._wacheGang] = [alt, altGang]); // (die gehörte bleibt: ein Kriechen summiert sich)
        if (alt) this._blockerWacheMelden(alt, altGang, wer);
        if (neu) this._blockerWacheMelden(neu, gang, wer);
        [wer._wacheHuelle, wer._wacheGang] = [neu || null, gang];
    }

    // Trägt einen Eintrag in die Zellen von `karte` über das Rechteck x0..x1 · z0..z1 ein — zu groß (mehr als
    // BLOCKER_ZELLEN_MAX Zellen) oder nicht endlich: die Riesen-Zelle — und gibt die Schlüssel.
    _blockerZellenEin(karte, entry, x0, x1, z0, z1) {
        const Z = AnazhRealm.BLOCKER_ZELLE;
        const keys = [];
        if (Number.isFinite(x0) && Number.isFinite(x1) && Number.isFinite(z0) && Number.isFinite(z1)) {
            const ix0 = Math.floor(x0 / Z),
                ix1 = Math.floor(x1 / Z),
                iz0 = Math.floor(z0 / Z),
                iz1 = Math.floor(z1 / Z);
            if ((ix1 - ix0 + 1) * (iz1 - iz0 + 1) <= AnazhRealm.BLOCKER_ZELLEN_MAX)
                for (let ix = ix0; ix <= ix1; ix++) for (let iz = iz0; iz <= iz1; iz++) keys.push(ix * 2097152 + iz);
        }
        if (!keys.length) keys.push(AnazhRealm.BLOCKER_RIESE);
        for (let i = 0; i < keys.length; i++) {
            let zelle = karte.get(keys[i]);
            if (!zelle) karte.set(keys[i], (zelle = []));
            zelle.push(entry);
        }
        return keys;
    }

    _blockerZellenAus(karte, entry, keys) {
        for (let i = 0; i < keys.length; i++) {
            const zelle = karte.get(keys[i]);
            if (!zelle) continue;
            const j = zelle.indexOf(entry);
            if (j < 0) continue;
            zelle[j] = zelle[zelle.length - 1];
            zelle.pop();
            if (!zelle.length) karte.delete(keys[i]);
        }
    }

    // DIE FRAGE NACH PLÄTZEN (Leser: der Tier-Leib): die Einträge des Bestands, deren Platz (Position ± Reichweite) das Quadrat
    // x/z ± `weite` berührt — aus den Platz-Zellen und der Riesen-Zelle —, dazu jeder Beweger, in der Ordnung des Bestands nach
    // `out`. Ein Obermenge: die Probe je Eintrag stellt der Leser. Eine nicht endliche Frage erreicht jeden Eintrag. Mit `name`
    // (K54) nur die Einträge, die ihn im VERZEICHNIS tragen — die Frage der Affordanz-Takte um den Spieler: der Takt kostet die
    // Nähe, nie den Bestand der Welt.
    _blockerUmPlatz(x, z, weite, out, name) {
        const N = this._blockerNetz();
        const menge = name ? N.verzeichnis.get(name) : null;
        if (name && !(menge && menge.size)) return out;
        const frage = ++N.frage;
        const n0 = out.length;
        if (!(Number.isFinite(weite) && Number.isFinite(x) && Number.isFinite(z))) {
            for (const e of N.liste) if (e && (!menge || menge.has(e))) out.push(e);
            return out;
        }
        const Z = AnazhRealm.BLOCKER_ZELLE;
        const ix0 = Math.floor((x - weite) / Z),
            iz0 = Math.floor((z - weite) / Z);
        const nx = Math.floor((x + weite) / Z) - ix0 + 1;
        const nZellen = nx * (Math.floor((z + weite) / Z) - iz0 + 1);
        for (let c = -1; c < nZellen; c++) {
            const zelle = N.plaetze.get(
                c < 0 ? AnazhRealm.BLOCKER_RIESE : (ix0 + (c % nx)) * 2097152 + iz0 + Math.floor(c / nx)
            );
            if (!zelle) continue;
            for (let i = 0; i < zelle.length; i++) {
                const e = zelle[i];
                if (e._blockerFrage === frage || (menge && !menge.has(e))) continue;
                e._blockerFrage = frage;
                out.push(e);
            }
        }
        for (const e of N.beweger)
            if (e._blockerFrage !== frage && (!menge || menge.has(e))) {
                e._blockerFrage = frage;
                out.push(e);
            }
        if (out.length - n0 > 1) out.sort(AnazhRealm._nachBestand);
        return out;
    }

    // DIE FRAGE DER NÄHE (Leser: der Struktur-Löser `_stepCharacterStructures`): die Einträge des Bestands hinter `nachSeq`,
    // deren Hülle (`_blockerHuelle`) den Punkt x/z auf `reich` erreicht — aus den Zellen um ihn und der Riesen-Zelle, in der
    // Ordnung des Bestands nach `out`. Eine nicht endliche Frage (Reichweite oder Punkt) erreicht jeden Eintrag.
    _blockerNahe(x, z, reich, nachSeq, out) {
        const N = this._blockerNetz();
        const frage = ++N.frage;
        if (!(Number.isFinite(reich) && Number.isFinite(x) && Number.isFinite(z))) {
            for (const e of N.liste) if (e && e._blockerSeq > nachSeq) out.push(e);
            return out;
        }
        const Z = AnazhRealm.BLOCKER_ZELLE;
        const ix0 = Math.floor((x - reich) / Z),
            iz0 = Math.floor((z - reich) / Z);
        const nx = Math.floor((x + reich) / Z) - ix0 + 1;
        const nZellen = nx * (Math.floor((z + reich) / Z) - iz0 + 1);
        const n0 = out.length;
        for (let c = -1; c < nZellen; c++) {
            const zelle = N.zellen.get(
                c < 0 ? AnazhRealm.BLOCKER_RIESE : (ix0 + (c % nx)) * 2097152 + iz0 + Math.floor(c / nx)
            );
            if (!zelle) continue;
            for (let i = 0; i < zelle.length; i++) {
                const e = zelle[i];
                if (e._blockerFrage === frage) continue;
                e._blockerFrage = frage;
                if (!(e._blockerSeq > nachSeq)) continue;
                const h = e._blockerHuelle;
                if (h && (x < h[0] - reich || x > h[1] + reich || z < h[2] - reich || z > h[3] + reich)) continue;
                out.push(e);
            }
        }
        if (out.length - n0 > 1) out.sort(AnazhRealm._nachBestand);
        return out;
    }

    // DIE FRAGE LÄNGS EINER STRECKE (Leser: die Wand an der Strecke, `_bewohnerWand`): die Einträge hinter `nachSeq`, deren Hülle
    // die Kapsel um a → e (Radius R) erreichen kann — aus den Zellen, die das Band der Kapsel überdeckt (je Spalte der Zellen die
    // Zeilen, die die Strecke samt R in ihr berührt), und der Riesen-Zelle, in der Ordnung des Bestands. Dieselbe Menge, die jede
    // Box innerhalb R der Strecke trägt, wie der Kreis um die Mitte (`_blockerNahe` mit L/2 + R) — nur ohne die Zellen abseits:
    // bis hier fragte die Liste der Bewohner eine Strecke von 300 m über den Kreis, 38 × 38 Zellen voller Bäume, und sortierte sie
    // (Radeon, Meister-Welt 4.12., Miwert: 27 610 Wände 14,5 s von 15,6 s der Liste, 0,52 ms je Wand; die Liste stand 4 min).
    // Das Band (Amanatides & Woo 1987, „A Fast Voxel Traversal Algorithm“: die Zellen, die eine Strecke trifft, wachsen mit L/Z,
    // nicht mit (L/Z)²) — hier je Spalte, um die Kapsel geweitet.
    _blockerLaengs(a, e, R, nachSeq, out) {
        const N = this._blockerNetz();
        const frage = ++N.frage;
        const Z = AnazhRealm.BLOCKER_ZELLE;
        const [dx, dz] = [e.x - a.x, e.z - a.z];
        const [bx0, bx1] = a.x < e.x ? [a.x - R, e.x + R] : [e.x - R, a.x + R];
        const [bz0, bz1] = a.z < e.z ? [a.z - R, e.z + R] : [e.z - R, a.z + R];
        const n0 = out.length;
        const nimm = (zelle) => {
            if (!zelle) return;
            for (let i = 0; i < zelle.length; i++) {
                const ent = zelle[i];
                if (ent._blockerFrage === frage) continue;
                ent._blockerFrage = frage;
                if (!(ent._blockerSeq > nachSeq)) continue;
                const h = ent._blockerHuelle;
                if (h && (h[1] < bx0 || h[0] > bx1 || h[3] < bz0 || h[2] > bz1)) continue;
                out.push(ent);
            }
        };
        nimm(N.zellen.get(AnazhRealm.BLOCKER_RIESE));
        for (let ix = Math.floor(bx0 / Z), ixE = Math.floor(bx1 / Z); ix <= ixE; ix++) {
            // die Strecke im Streifen der Spalte samt R: ihre z-Spanne, um R geweitet
            let [t0, t1] = [0, 1];
            if (Math.abs(dx) > 1e-9) {
                const [u, v] = [(ix * Z - R - a.x) / dx, ((ix + 1) * Z + R - a.x) / dx];
                [t0, t1] = [Math.max(0, Math.min(u, v)), Math.min(1, Math.max(u, v))];
                if (t0 > t1) continue;
            }
            const [za, zb] = [a.z + dz * t0, a.z + dz * t1];
            const izE = Math.floor((Math.max(za, zb) + R) / Z);
            for (let iz = Math.floor((Math.min(za, zb) - R) / Z); iz <= izE; iz++)
                nimm(N.zellen.get(ix * 2097152 + iz));
        }
        if (out.length - n0 > 1) out.sort(AnazhRealm._nachBestand);
        return out;
    }

    // DIE AUFLAGE AM PUNKT: die Oberkante eines Baus, die einen Fuß bei (x, z) in der Höhe y trägt — dieselbe Regel wie Kapsel
    // und Tier: eine ungedeckte Oberkante im Band [y − unten, y + PLAYER_STEP_UP] über dem Punkt, die höchste trägt (−Infinity
    // ohne sie); `aus.stoff` nennt ihren Stoff. Leser: der Stoff unter dem Körper (`_kontaktStoffAt`) und der Fuß auf dem Bau
    // (`_standSicht`: jeder Fuß auf SEINER Stufe). `ohne` (optional, ein Fahr-Zustand): der Wagen steht nie auf sich selbst — die
    // Boxen des Werks, dessen Fahr-Zustand er ist (`_fahr`), tragen nicht (fahrzeug-medium: das Rad fragt den Grund unter ihm).
    _auflageAt(x, z, y, aus, unten = AnazhRealm.PLAYER_GROUND_SNAP, ohne = null) {
        const nah = this._blockerNahe(x, z, 0, -Infinity, []);
        let top = -Infinity;
        for (const e of nah)
            for (const b of (ohne && e._fahr === ohne ? null : e.blockerAABBs) || [])
                if (
                    b.gedeckt !== true &&
                    b.topY >= y - unten &&
                    b.topY <= y + AnazhRealm.PLAYER_STEP_UP &&
                    b.topY > top &&
                    !(this._boxAbstand2(b, x, z) > 0)
                ) {
                    top = b.topY;
                    if (aus) aus.stoff = b.stoff || this._werkStoff(e);
                }
        return top;
    }

    // DER STOFF UNTER DEM KÖRPER (stoffe.K1): die Zeile der Stoff-Tafel, die einen Fuß, eine Pfote oder einen gleitenden Leib bei
    // (x, z) in der Höhe y trägt. Die Auflage eines Baus (`_auflageAt`) trägt den Stoff ihres Teils (`stoff`, aus
    // `_blockerComputePartAABB`; eine Box ohne Teil, die Hülle des Hauses und des Tors, den Stoff ihres Werks, `_werkStoff`);
    // sonst das Eis des gefrorenen Spiegels (`_eisAt`), das Pflaster eines Plans (der Belag der Wege-Karte `_wegeBelagAt` ≥ ½:
    // Stein), das Laub des Waldbodens unter dem Kronendach (die EINE Wald-Lese-Stelle
    // `_kronenStreuAt` ≥ ½), die Wiese, wo das Gesetz Gras trägt (das Grün unter dem Kontakt `_bodenGruenUnter` ≥ ½, nie die Karte;
    // `hang` optional, tan: die Ebene, die der Rufer schon kennt), darunter der Stoff des Felds (`_terrainMaterialAt`). Leser: der
    // Schritt-Klang (`_schrittMaterialAt`), die Reibung des gestoßenen Leibs (`_kreaturStossSchritt`) und des freien Körpers, das Bett
    // des Brands, das Rad des Wagens (`_fahrGrund`, `ohne`: sein eigener Fahr-Zustand, `_auflageAt`).
    // DER PFAD IST ERDE (fahrzeug-medium): wo das EINE Pfad-Feld (`_pfadFeldAt`: der Ufer-Pfad, die getretene Erde der Wege-Karte)
    // ≥ ½ liegt, steht kein Halm — der Leib steht auf Erde, im Wald wie auf der Wiese. Bis hier sah der Leser den Weg nicht: auf dem
    // Feldweg klang der Schritt nach Gras, und der Wagen las den Weg in einem eigenen Gemisch neben ihm (`_fahrHaft` bis fahrzeug-medium).
    _kontaktStoffAt(x, z, y, hang, ohne = null) {
        const aus = this._kontaktAus || (this._kontaktAus = { stoff: null });
        if (this._auflageAt(x, z, y, aus, undefined, ohne) > -Infinity) return aus.stoff;
        if (this._eisAt(x, z, y + 0.02, 0.05) !== null) return "eis";
        const lava = this._lavaAt(x, z); // die Decke der Lava (stoffe.K3-2): glühend Glut, erstarrt Stein
        if (lava) return lava.erstarrt ? "stein" : "glut";
        const belag = this._kontaktBelag || (this._kontaktBelag = {});
        this._wegeBelagAt(x, z, belag);
        if (belag.pflaster >= 0.5) return "stein";
        // in der offenen Grube trägt der Boden des Profils den Fuß (relief5): Erde im Solum, Fels ab `BODEN_PROFIL.cvM`
        if (belag.decke < 0.5) return this._terrainMaterialAt(x, z, y);
        if (this._pfadFeldAt(x, z, y) >= 0.5) return "erde";
        if (this._kronenStreuAt(x, z) >= 0.5) return "laub";
        if (this._bodenGruenUnter(x, z, y, hang) >= 0.5) return "gras";
        return this._terrainMaterialAt(x, z, y);
    }

    // Der Stoff eines Werks: der Stoff seines größten festen Teils (Volumen der Gestalt, `_teilVolumen`; ohne festes Teil sein
    // größtes), gemerkt am Eintrag. Leser: die Auflage ohne Teil (`_kontaktStoffAt`) und der kühlende Brennfleck (`_brennWaerme`).
    _werkStoff(e) {
        if (e._werkStoff !== undefined) return e._werkStoff;
        const bp = this.state.blueprints && this.state.blueprints[e.type];
        const je = {};
        const teile = ((bp && bp.parts) || []).filter((p) => typeof p.material === "string");
        const fest = teile.filter((p) => this._isPartSolid(p));
        for (const p of fest.length ? fest : teile) je[p.material] = (je[p.material] || 0) + this._teilVolumen(p);
        const best = Object.keys(je).sort((a, b) => je[b] - je[a])[0];
        if (!best) this._bruchMelden("STOFF-ZEILE fehlt: das Werk „" + e.type + "“ trägt keinen Stoff");
        return (e._werkStoff = best || null);
    }

    _blockerNetzLoesen(entry) {
        const N = this._blockerNetzStand;
        const gilt = !!N && entry._blockerZellenGen === N.gen;
        if (entry._blockerZellen) {
            if (gilt) this._blockerZellenAus(N.zellen, entry, entry._blockerZellen);
            entry._blockerZellen = null;
        }
        if (entry._blockerPlatz) {
            if (gilt) this._blockerZellenAus(N.plaetze, entry, entry._blockerPlatz);
            entry._blockerPlatz = null;
        }
        if (entry._blockerNamenListe) {
            if (gilt)
                for (const n of entry._blockerNamenListe) {
                    const menge = N.verzeichnis.get(n);
                    if (menge && menge.delete(entry)) N.verzeichnisListe.delete(n);
                }
            entry._blockerNamenListe = null;
        }
    }

    // Die Namen eines Eintrags im Verzeichnis: jeder wahre Schlüssel seiner Affordanzen, „rauch", wenn er einen Kamin trägt,
    // „glut", wenn er eine Brenn-Fläche trägt (`_glutFlaeche`; Leser: der Klang), „ladung", wenn ein Teil aus einem Stoff mit
    // der Spalte q ist (`_ladungTeile`; Leser: die Druckwelle), „licht", wenn er eine Leuchtquelle ist
    // (`_lichtDatum`; Leser: der Licht-Takt `_leuchtTakt`), und „geraet", wenn er ein Gerät des Fachwerks ist (fachwerk
    // `GERAETE`, Art_Rezept; Leser: die Angebote des Leibs `_leibAngebote`).
    _blockerNamen(entry) {
        const out = [];
        const a = entry.affordances;
        if (a && typeof a === "object") for (const k in a) if (a[k]) out.push(k);
        if ((entry.userData && entry.userData.rauchQuelle) || entry.chimney) out.push("rauch");
        if (this._glutFlaeche(entry) > 0) out.push("glut");
        if (this._ladungTeile(entry).length) out.push("ladung"); // ein Teil aus einem Stoff mit q (Leser: der Auslöser `_ladungZuenden`)
        if (this._lichtDatum(entry)) out.push("licht");
        const typ = entry.type;
        const k = typeof typ === "string" ? typ.indexOf("_") : -1;
        const G = k >= 0 && globalThis.__fachwerkCore ? globalThis.__fachwerkCore.GERAETE : null;
        const g = G ? G[typ.slice(k + 1)] : null;
        if (g && g.kind === typ.slice(0, k)) out.push("geraet");
        return out;
    }

    // EIN NAME DES VERZEICHNISSES ohne neuen Stempel (nacht-fenster-glas: die Hülle des Hauses bringt seine wachen Fenster, „licht“):
    // der Eintrag im Bestand tritt unter `name` ein (`an`) oder aus — seine Zellen, seine Hülle und die Wachen des Netzes bleiben
    // (ein voller Stempel, `_blockerNetzSetzen`, meldete jeder Wache eine Hülle, die sich nicht regte). Außerhalb des Bestands fragt
    // der Eintritt die Namen selbst (`_blockerNamen`).
    _blockerNameSetzen(entry, name, an) {
        const N = this._blockerNetzStand;
        if (!N || entry._blockerGen !== N.gen || entry._blockerZellenGen !== N.gen) return;
        const namen = entry._blockerNamenListe || [];
        if (namen.includes(name) === an) return;
        let menge = N.verzeichnis.get(name);
        if (an) {
            if (!menge) N.verzeichnis.set(name, (menge = new Set()));
            menge.add(entry);
            entry._blockerNamenListe = namen.concat(name);
        } else {
            if (menge) menge.delete(entry);
            const rest = namen.filter((n) => n !== name);
            entry._blockerNamenListe = rest.length ? rest : null;
        }
        N.verzeichnisListe.delete(name);
    }

    // Die Einträge des Bestands, die `name` tragen, in seiner Ordnung — dieselbe Liste wie
    // `state.architectures.filter((e) => e.affordances && e.affordances[name])` (für „rauch": jeder Kamin). Die Liste lebt, bis
    // sich der Name regt; der Leser ändert sie nie.
    _blockerMit(name) {
        const N = this._blockerNetz();
        let liste = N.verzeichnisListe.get(name);
        if (!liste) {
            const menge = N.verzeichnis.get(name);
            liste = menge ? Array.from(menge) : [];
            if (liste.length > 1) liste.sort(AnazhRealm._nachBestand);
            N.verzeichnisListe.set(name, liste);
        }
        return liste;
    }

    // Das Tor-Gesetz eines Eintrags: reine porta-Zahlen (Dial-Satz p · membranUniforms mu ·
    // MEMBRAN_GESETZ), wenn der Bauplan eine gate-Gestalt trägt — via studioGestalt-Zeile (welt_portal →
    // geisttor) oder KIND_POLICY.gate.prefix (tor_drachentor → drachentor). EINE Quelle: porta-core
    // (main-seitig geladen, index.html); memoisiert je Gestalt und Stempel. null ohne Tor/Kern (headless → Alt-Pfad).
    // DAS GESETZ LIEST DEN STEMPEL (KI K2): der Dial-Satz ist `gateParams(Rezept, Stempel)` wie im Bau des Kerns — die Membran
    // (energy, swirl, fractal …) und die Kollision des geprägten Tors folgen seinem Stempel; vorher las sie das Rezept allein,
    // acht Membran-Regler wirkten in keiner Welt und ein geprägtes Tor stieß mit der Hülle des ungeprägten.
    _torGesetzFor(entry) {
        if (!entry || typeof entry.type !== "string") return null;
        const core = typeof globalThis !== "undefined" ? globalThis.__portaCore : null;
        if (!core || !core.PRESETS || typeof core.membranUniforms !== "function") return null;
        let gestalt = null;
        const bp = this.state.blueprints && this.state.blueprints[entry.type];
        // Domänen-Wand: die studioGestalt-Zeile zählt nur für PORTAL-Blueprints — ein gleichnamiges Preset
        // einer anderen Domäne darf keinem Haus still eine Tor-Hülle geben. tor_* läuft über den Präfix.
        if (bp && typeof bp.studioGestalt === "string" && bp.role === "portal") gestalt = bp.studioGestalt;
        if (!gestalt) {
            const pol = AnazhRealm.KIND_POLICY.gate;
            if (pol && pol.prefix && entry.type.indexOf(pol.prefix) === 0) {
                gestalt = entry.type.slice(pol.prefix.length);
            }
        }
        const pre = gestalt ? core.PRESETS[gestalt] : null;
        if (!pre || pre.kind !== "gate") return null;
        if (!this._torGesetzMemo) this._torGesetzMemo = new Map();
        const ov = this._artifactStudioOv(entry);
        const key = ov ? gestalt + "|ov:" + this._studioOvHash(ov) : gestalt;
        let g = this._torGesetzMemo.get(key);
        if (!g) {
            const p = core.gateParams(pre, ov);
            g = { gestalt, key, p, mu: core.membranUniforms(p), gesetz: core.MEMBRAN_GESETZ };
            // V18.491.87 — porta messen Host-Leser: Stich/Schub/Dicke/Streckung am Rezept (fail-soft).
            if (typeof core.messen === "function") {
                try {
                    g.messen = core.messen(p);
                } catch (_) {}
            }
            this._torGesetzMemo.set(key, g);
        }
        return g;
    }

    // Das Fahrzeug-Gesetz eines Eintrags (Muster `_torGesetzFor`): reine vehicle-Zahlen (exportDrive:
    // sitz + huelle + Fahrwerte) aus dem SYNCHRON geladenen Kern (Lockstep-fest, nie der async Buch-
    // Stand), via studioGestalt-Zeile oder KIND_POLICY.vehicle.prefix. Domänen-Wand: pre.kind ===
    // "vehicle". Memoisiert je Gestalt und Stempel; null ohne Fahrzeug/Kern (fail-closed → Donor-Pfad). Der Stempel tritt
    // hinter s+fx wie im Bau des Kerns (KI K2): Griff, Feder und Hülle des geprägten Wagens fahren, wie er gebaut ist.
    _fahrzeugGesetzFor(entry) {
        if (!entry || typeof entry.type !== "string") return null;
        const core = typeof globalThis !== "undefined" ? globalThis.__vehicleCore : null;
        if (!core || !core.PRESETS || typeof core.exportDrive !== "function") return null;
        let gestalt = null;
        const bp = this.state.blueprints && this.state.blueprints[entry.type];
        if (bp && typeof bp.studioGestalt === "string") gestalt = bp.studioGestalt;
        if (!gestalt) {
            const pol = AnazhRealm.KIND_POLICY.vehicle;
            if (pol && pol.prefix && entry.type.indexOf(pol.prefix) === 0) {
                gestalt = entry.type.slice(pol.prefix.length);
            }
        }
        const pre = gestalt ? core.PRESETS[gestalt] : null;
        if (!pre || pre.kind !== "vehicle") return null;
        if (!this._fahrzeugGesetzMemo) this._fahrzeugGesetzMemo = new Map();
        const ov = this._artifactStudioOv(entry);
        const key = ov ? gestalt + "|ov:" + this._studioOvHash(ov) : gestalt;
        let g = this._fahrzeugGesetzMemo.get(key);
        if (!g) {
            // s+fx+Stempel ist exakt der Merge des Baus (vehicle-core buildInstance) —
            // der Kern mergt DEFAULT_P+BASE_P intern davor: EINE Merge-Ordnung.
            // Der Motor ist ein Teil des Rezepts (vehicle-core carPhys): der Kern liest die Gattung, der Stempel baut nur die Form.
            const P = Object.assign({}, pre.s, pre.fx, ov);
            g = { gestalt, drive: core.exportDrive(P, gestalt) };
            // V18.491.88 — vehicle LEHREN/messen Host-Leser (fail-soft; exportDrive unverändert).
            if (typeof core.evalLehren === "function") {
                try {
                    g.lehren = core.evalLehren(P);
                } catch (_) {}
            }
            if (typeof core.messen === "function") {
                try {
                    g.messen = core.messen(P);
                } catch (_) {}
            }
            this._fahrzeugGesetzMemo.set(key, g);
        }
        return g;
    }

    // Fahrzeug-Kollisions-Hülle aus exportDrive.huelle: Unterkörper (nose..tail × ±bw × yFloor..yBelt)
    // + Greenhouse (cowl..back × ±cw × yBelt..yRoof) + 4 Rad-Boxen an fAx/rAx — als PSEUDO-Parts durch
    // `_blockerComputePartAABB` (Skala + Gier gratis, kein zweiter Mathe-Pfad). null → Donor-Parts. Der Unterkörper und das
    // Dach messen die gezeichnete Gestalt, sobald sie steht (`_gestaltMass`: Bug · Heck · halbe Breite · Dach — wie der Ritt).
    _fahrzeugBlockerParts(entry) {
        const fzg = this._fahrzeugGesetzFor(entry);
        const h = fzg && fzg.drive ? fzg.drive.huelle : null;
        if (!h || !Number.isFinite(h.noseX) || !Number.isFinite(h.tailX)) return null;
        const M = entry._gestaltMass;
        const [bug, heck, hw, dach] = M ? [M.bug, M.heck, M.hw, M.dach] : [h.noseX, h.tailX, h.bw, h.yRoof];
        const teile = [
            {
                position: { x: (bug + heck) / 2, y: (h.yFloor + h.yBelt) / 2, z: 0 },
                size: { x: bug - heck, y: h.yBelt - h.yFloor, z: hw * 2 },
            },
            {
                position: { x: (h.cowlX + h.backX) / 2, y: (h.yBelt + dach) / 2, z: 0 },
                size: { x: Math.max(0.4, h.cowlX - h.backX), y: dach - h.yBelt, z: h.cw * 2 },
            },
        ];
        for (const ax of [h.fAx, h.rAx]) {
            for (const sz of [-1, 1]) {
                teile.push({
                    position: { x: ax, y: h.radR, z: (sz * h.spur) / 2 },
                    size: { x: h.radR * 2, y: h.radR * 2, z: 0.26 },
                });
            }
        }
        return teile;
    }

    // DAS MASS DER GEZEICHNETEN GESTALT am Wagen (physik.K2 Staffel 2, Kollision = Bild; Beipack `__mass` des Kerns, vehicle-core
    // `gestaltMass`: die Stütz-Punkte `umriss` [x, y, z, …] im Vorlagen-Raum und das `dach`): der Flat der Stufe, die der Wagen
    // zeichnet, gibt es dem Eintrag (`_archInstanceAdd`, wie die Hülle des Hauses) — sein Umriss (`_fahrUmriss`), die Hülle des
    // Ritts (frisch) und seine Boxen lesen es. Ein Studio-Wagen, dessen Bau kein Maß trägt, ist ein KERN-PFLICHT-Bruch (ein
    // alter Kern auf der Platte), nie still die Stationen.
    // DIE BREITE BLEIBT DIE DES GESETZES (±bw, exportDrive.huelle), ehrlich halb: die Hüfte über den Achsen (`haunch` der Rezepte
    // und die Brauen der Radhäuser) zeichnet 6–12 cm je Flanke breiter, und die Fahrbahn der Städte plant mit der Breite des
    // Gesetzes (fachwerk VERKEHR_GESETZ, begegnungM 0,1): mit der gezeichneten stießen die Wagen im Gegenverkehr aneinander
    // (gate:fahr-leben VK 10 Uhr: 2–27 Stöße), mit ihr im Plan stand die Stadt (17 von 20 ohne Ziel). Bug, Heck und Ecken sind
    // die gezeichneten.
    _wagenMassSetzen(entry, mass) {
        // EINMAL je Eintrag (der erste Flat gewinnt — L0 und L1 messen auf 0,5 mm gleich): ein Wechsel der Stufe stellt weder
        // Hülle noch Boxen neu (jeder Neubau der Boxen weckte die Natur-Wand um den Wagen, gate:stand-takt RUHE nahStreu)
        const fzg = this._fahrzeugGesetzFor(entry);
        if (!fzg || entry._gestaltMass) return;
        const U = mass && mass.umriss;
        if (!Array.isArray(U) || U.length < 9 || U.length % 3 || !U.every(Number.isFinite) || !(mass.dach > 0))
            return AnazhRealm._kernPflichtBruch("vehicle:__mass (" + entry.type + ")");
        const bw = fzg.drive.huelle.bw;
        const M = {
            von: mass,
            ecken: U.map((v, i) => (i % 3 === 2 ? Math.max(-bw, Math.min(bw, v)) : v)),
            dach: mass.dach,
            bug: -Infinity,
            heck: Infinity,
            hw: 0,
            skala: this._studioWeltSkala(entry),
        };
        for (let i = 0; i < U.length; i += 3) {
            M.bug = Math.max(M.bug, U[i]);
            M.heck = Math.min(M.heck, U[i]);
            M.hw = Math.max(M.hw, Math.abs(M.ecken[i + 2]));
        }
        entry._gestaltMass = M;
        entry._fahrHuelleKette = null;
        if (entry.blockerAABBs) this._populateBlockerAABBs(entry);
    }

    // Fels-/Kristall-Hülle: JEDES Werk, das das Studio als Fels zeichnet (sein Preset ist ein Fels-Rezept mit gemessener
    // Hülle: die Streu-Formationen fels_var*/kristall_var*, Felsturm, Felsbogen, Steinblock, Kiesel, Felsbrocken, Geode …),
    // kollidiert mit der gemessenen Studio-Hülle (fx.huelle der Tafel, synchron via __terrainCore.PHYTO_PRESETS) statt mit
    // Substanz-Parts. Bis zur Leben-Schau 2 nur die *_var-Klasse: Felsbogen und Felsturm behielten ihre Spender-Parts (ein
    // Stein-Bogen 8,4 × 8 m, ein Eisen-Mast 4,4 × 16,8 m) — gezeichnet wird aber der Zacken des Studios, ohne Bogen.
    // Nur, wo das Studio zeichnet (ohne Foundry sind die Parts das Bild).
    _felsBlockerParts(entry) {
        if (!entry || typeof entry.type !== "string" || !this._foundryEnabled()) return null;
        const tc = typeof globalThis !== "undefined" ? globalThis.__terrainCore : null;
        const tab = tc && tc.PHYTO_PRESETS;
        if (!tab) return null;
        const preset = this._foundryPresetForEntry(entry);
        const rec = preset ? tab[preset] : null;
        if (!rec || rec.kind !== "rock") return null;
        // DIE HÜLLE SEINER GESTALT (Leben-Schau 2): das Studio zeichnet je Samen EINE von V Gestalten (`_foundryVariantFor`),
        // die Tafel trägt je Gestalt ihre gemessene Hülle [x0, x1, y1, z0, z1] im Vorlagen-Raum. V liest der Blocker aus dem
        // Kern (synchron am Spawn, Lockstep) — für die Fels-Arten dieselbe Zahl, die das Buch dem Bild gibt. Eine Fels-Art ohne
        // Zeile für ihre Gestalt ist ein Vertragsbruch (laut), nie ein stiller Rückfall auf die Spender-Parts.
        const H = rec.fx && rec.fx.huellen;
        const g = this._foundryVariantFor(entry.seed, preset, AnazhRealm._studioGestaltenKern(preset));
        const h = Array.isArray(H) && Number.isInteger(g) ? H[g - 1] : null;
        if (!Array.isArray(h) || h.length !== 5 || !h.every(Number.isFinite))
            return AnazhRealm._kernPflichtBruch("terrain:PHYTO_PRESETS." + preset + ".fx.huellen[" + g + "]");
        const [x0, x1, y1, z0, z1] = h;
        return [
            {
                position: { x: (x0 + x1) / 2, y: y1 / 2, z: (z0 + z1) / 2 },
                size: { x: x1 - x0, y: y1, z: z1 - z0 },
            },
        ];
    }

    // Tor-Kollisions-Hülle aus dem Gesetz: Pfosten (beidseitig, jambW·Ordnungen) + Bogen-Schultern
    // (über der Kämpferlinie, mittig frei) + Krone — als PSEUDO-Parts durch `_blockerComputePartAABB`.
    // Die Öffnung (Spannweite 2·M bis zur Bogenkurve) bleibt FREI: man geht hindurch.
    _torBlockerAABBs(entry) {
        const tor = this._torGesetzFor(entry);
        if (!tor) return null;
        const mu = tor.mu;
        if (!mu || !Number.isFinite(mu.apexY)) return null;
        // DIE MASSE AUS DEM BILD (Leben-Schau 2, gate:kollision-bild): Pfosten-Außenkante, Tiefe und Krone der gezeichneten
        // Gestalt trägt das Gesetzbuch als gemintete Daten (`__portaCore.TOR_HUELLE`, je Seite [pfostenX, pfostenZ, obenX,
        // obenZ] + Oberkante, gemessen an buildInstance LOD 0 — gate:porta-contract hält die Mint-Treue) — die Öffnung (±rimAx
        // bis zur Bogenkurve) und die Schultern bleiben das Gesetz. Bis dahin schätzte der Wirt sie aus dem Gesetz (der
        // Drachentor-Pfosten stand 0,57 m neben seinem Bild, die Ruine 0,99 m innerhalb), danach baute er die Gestalt beim
        // ersten Spawn jeder Gestalt synchron auf dem Haupt-Thread nach (Gegenprüfung 10.10.: 15–50 ms je Gestalt, 231–244 ms
        // für die sieben, am Genesis-Ring, an jedem Restore mit Toren, am ersten Setzen in der Werkstatt). Jetzt eine Lesung.
        const hm = AnazhRealm.Gesetz("porta:TOR_HUELLE." + tor.gestalt, null);
        const zeileOk = (z) => Array.isArray(z) && z.length === 4 && z.every(Number.isFinite);
        if (!hm || !Array.isArray(hm.seiten) || !hm.seiten.every(zeileOk) || !Number.isFinite(hm.oberkante))
            return AnazhRealm._kernPflichtBruch("porta:TOR_HUELLE." + tor.gestalt);
        const rise = Math.max(0.05, mu.apexY - mu.springY);
        const schulterB = mu.rimAx * 0.45;
        const schulterY0 = mu.springY + rise * 0.3;
        const box = (x0, x1, y0, y1, hz) =>
            x1 - x0 > 0.02 && y1 - y0 > 0.02 && hz > 0.01
                ? {
                      position: { x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: 0 },
                      size: { x: x1 - x0, y: y1 - y0, z: 2 * hz },
                  }
                : null;
        const pseudo = [];
        [-1, 1].forEach((sx, k) => {
            const [pfostenX, pfostenZ, obenX, obenZ] = hm.seiten[k];
            const spiegel = (b) =>
                b ? Object.assign(b, { position: Object.assign(b.position, { x: sx * b.position.x }) }) : null;
            // Pfosten — von der Öffnungskante (rimAx) bis zur gezeichneten Außenkante, bis zur Kämpferlinie
            pseudo.push(spiegel(box(mu.rimAx, pfostenX, 0, mu.springY, pfostenZ)));
            // über der Kämpferlinie bis zum Scheitel: der Rahmen bis zur Außenkante oben, die Schulter über der Öffnung
            pseudo.push(spiegel(box(mu.rimAx, obenX, mu.springY, mu.apexY, obenZ)));
            pseudo.push(spiegel(box(mu.rimAx - schulterB, mu.rimAx, schulterY0, mu.apexY, obenZ)));
            // die Krone über dem Scheitel bis zur gezeichneten Oberkante, die Hälfte dieser Seite
            pseudo.push(spiegel(box(0, obenX, mu.apexY, hm.oberkante, obenZ)));
        });
        const boxes = [];
        for (const part of pseudo) {
            const aabb = this._blockerComputePartAABB(entry, part);
            if (aabb) boxes.push(aabb);
        }
        return boxes;
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_gelaende_kollision]);

// ===== ATLAS · Gelaende/kollision — Außen-Konstanten =====
// DIE NACHBARSCHAFT DER BLOCKER (`_blockerNetz`): die Kante einer Zelle (Meter, eine Zweier-Potenz — die Zelle eines Punkts ist
// exakt `Math.floor(x / 8)`), die Zahl der Zellen, über der ein Eintrag in der Riesen-Zelle steht, und deren Schlüssel (keine
// ganze Zahl, nie der Schlüssel einer Zelle).
AnazhRealm.BLOCKER_ZELLE = 8;
AnazhRealm.BLOCKER_ZELLEN_MAX = 1024;
AnazhRealm.BLOCKER_RIESE = -0.5;
// DIE WACHE HÖRT NUR DEN WECHSEL (`_blockerWacheWechsel`): so weit darf eine Kante der Hülle wandern, ohne dass die Wache der Wege
// sie hört (Meter; über der Rechen-Unschärfe eines Stempels, weit unter jedem Maß eines Gehenden — Kapsel und Spur ≥ 0,3 m)
AnazhRealm.WACHE_RUHIG_M = 0.001;
// Die Strahl-Boxen eines Eintrags ohne Flügel und Geländer (`_strahlBoxenVon`): eine Liste, die nie wächst.
AnazhRealm.KEIN_FLUEGEL = Object.freeze([]);
// Die Leihe des Geländers (`_gelaenderVon`): so viele Häuser halten ihre Strahl-Boxen zugleich (je Haus der Metropole im Mittel
// 292 Boxen zu 28 Byte); ein Strahl fragt nur die Häuser seines Nah-Culls (80 m + Reichweite um seinen Start).
AnazhRealm.GELAENDER_LEIHE = 64;
// DIE FRIST DES NEU RECHNENDEN ORTS (`_ortNeuRechnen`): so viele Sekunden der Welt-Uhr wartet er auf die Wahl im Ort-Faden, dann fällt
// der Lauf laut mit dem, woran er hängt (die Wahl eines Orts im Faden dauert an der Meister-Welt Sekunden, der Hänger 6.12. 15 min).
AnazhRealm.ORT_NEU_FRIST_S = 60;
// DIE ABLEITUNG DES STEHENDEN ORTS (`_ortAbleiten`, der Haken): je Zeile, was die Welt aus dem Plan eines Orts baut, und ihr Leser
// `(key, plan, wirkt)` — in dieser Reihe (der Erdbau vor der Fläche: der Neu-Maler liest den Boden von jetzt). Ein Buch, das mehr aus
// dem Plan baut (Mauer, ferne Hülle, Torplatz), hängt hier seine Zeile an.
AnazhRealm.ORT_ABLEITUNG = Object.freeze([
    Object.freeze({ was: "der Erdbau, der ging und kam", leser: "_ortErdbauAbleiten" }),
    Object.freeze({ was: "die Fläche: Wege, Plätze, Äcker mit ihrer Zelge, Weide", leser: "_ortFlaecheAbleiten" }),
]);
// DIE ZAHLEN EINER HAUS-BOX: der Kasten (c bei o, h bei o+3, asset-lokal in F) in der Lage R (`_hausLage`) → W ab i: Mitte cx, cz,
// Halb-Maße hx, hz, die halben Kanten des Welt-Rahmens ex, ez, Ober- und Unterkante — lokal = (Δx·c − Δz·s, Δx·s + Δz·c). Die EINE
// Formel jeder Blocker- und Strahl-Box eines Hauses (bis heap-huelle-gepackt `_hausObb`).
AnazhRealm._hausBoxZahlen = (R, F, o, W, i) => {
    const sc = R[5];
    const hx = F[o + 3] * sc;
    const hz = F[o + 5] * sc;
    W[i] = R[0] + F[o] * sc * R[3] + F[o + 2] * sc * R[4];
    W[i + 1] = R[2] - F[o] * sc * R[4] + F[o + 2] * sc * R[3];
    W[i + 2] = hx;
    W[i + 3] = hz;
    W[i + 4] = hx * R[6] + hz * R[7];
    W[i + 5] = hx * R[7] + hz * R[6];
    W[i + 6] = R[1] + (F[o + 1] + F[o + 4]) * sc;
    W[i + 7] = R[1] + (F[o + 1] - F[o + 4]) * sc;
};
// Die Kästen, die `lauf(fn)` nennt (je Teil `fn(art, o)`), als Haus-Boxen über EINEM Zahlen-Block; entartete (Breite ≤ 0,1 mm,
// Höhe ≤ 0) fallen. `fuge`: die Boxen tragen ihre Fugen-Marke (`gedeckt`, `_blockerFugen` — die Boxen des Gangs).
AnazhRealm._hausBoxenDer = (R, F, lauf, fuge) => {
    const o = [];
    lauf((art, x) => {
        if (art === 0 && F[x + 3] * R[5] > 1e-4 && F[x + 5] * R[5] > 1e-4 && F[x + 4] > 0) o.push(x);
    });
    const S = { R, W: new Float64Array(o.length * 8), g: fuge ? new Uint8Array(o.length) : null };
    const out = new Array(o.length);
    for (let j = 0; j < o.length; j++) {
        AnazhRealm._hausBoxZahlen(R, F, o[j], S.W, j * 8);
        out[j] = new AnazhRealm.HausBox(S, j);
    }
    return out;
};
// DIE HAUS-BOX (heap-huelle-gepackt): die Sicht auf EINE Box im Zahlen-Block ihres Hauses (`S.W`, je Box acht Zahlen) — die Felder
// jeder Blocker-Box (die Welt-AABB minX…botY, der Vorfilter jedes Lesers, und `obb` { cx, cz, c, s, hx, hz }); `obb` ist die Box
// selbst, c und s die Drehung der Lage `S.R`. `gedeckt` (die Fuge, `_blockerFugen`) liegt in `S.g`; das Geländer trägt keine.
AnazhRealm.HausBox = class HausBox {
    constructor(S, j) {
        this.S = S;
        this.i = j * 8;
    }
    get obb() {
        return this;
    }
    get c() {
        return this.S.R[3];
    }
    get s() {
        return this.S.R[4];
    }
    get cx() {
        return this.S.W[this.i];
    }
    get cz() {
        return this.S.W[this.i + 1];
    }
    get hx() {
        return this.S.W[this.i + 2];
    }
    get hz() {
        return this.S.W[this.i + 3];
    }
    get minX() {
        return this.S.W[this.i] - this.S.W[this.i + 4];
    }
    get maxX() {
        return this.S.W[this.i] + this.S.W[this.i + 4];
    }
    get minZ() {
        return this.S.W[this.i + 1] - this.S.W[this.i + 5];
    }
    get maxZ() {
        return this.S.W[this.i + 1] + this.S.W[this.i + 5];
    }
    get topY() {
        return this.S.W[this.i + 6];
    }
    get botY() {
        return this.S.W[this.i + 7];
    }
    get gedeckt() {
        return this.S.g ? this.S.g[this.i >> 3] === 1 : undefined;
    }
    set gedeckt(v) {
        if (this.S.g) this.S.g[this.i >> 3] = v ? 1 : 0;
    }
};
AnazhRealm._nachBestand = (a, b) => a._blockerSeq - b._blockerSeq;
// DER GRUND EINES GESETZTEN HAUSES TRÄGT KEINE FLUR (mensch.nahrung.erdbau S3, `haus:`: Platte, Grund, Vorplatz — bauen.K2): sein
// Plan ist EIN Slot, und der Ort-Faden legt um jeden Plan mit einem Hof die Flur (fachwerk `flurPlan`, Schritt 5 von `ortPlan`) —
// die Bänke dieser Flur lagen als `haus:` (Rang 2) ÜBER den Bänken des Dorfs (`ort:`, Rang 1) und rissen sie: am Messort dorf
// trugen drei gesetzte Häuser 3 351 Bänke, 406 von 600 Bänken des Dorfs standen nicht auf ihrer Höhe (ihr Quergefälle ≤ 5 %
// an 50 % der Bänke). Der Grund des Hauses legt, was keine Bank ist; ein Stand, der die Bänke schon trug, legt sie beim Laden ab
// (`_weltMetaWechsel`). Leser: `_hausGrundSetzen`, `_weltMetaWechsel`.
AnazhRealm._hausGrundOhneFlur = (splats) => (Array.isArray(splats) ? splats.filter((p) => !(p && p.acker)) : splats);
