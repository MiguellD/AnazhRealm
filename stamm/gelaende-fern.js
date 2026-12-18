class AnazhRealm_gelaende_fern {
    // ===== ATLAS · Gelaende/fern — Fern-Ring · Fern-Wasser · Ring-Pflege =====
    // DER GEHALTENE ORT (takt 14; Schöpfer 6.12.: „schnelles Reisen zwischen Orten, Zeiten, Welten“ · „… bei kontrolle teils mehrere
    // minuten stehen, das kann nicht sein“): EINE zweite Quelle des Stroms neben dem lebenden Auge. Wer fortblickt (die Schau, später
    // Karte, Fernrohr, Reise), hält den Ort, den er verlässt, für die Dauer seines Blicks — der Strom lädt am Auge, und JEDER Abschied
    // nach Abstand (Boden und seine Saat `_pruneDistantVoxelChunks`, die Gedächtnisse `_zellGedaechtnisGeht`, die Leute `_tickBewohner`,
    // der Schlaf der Kachel `_kachelSchlafTakt`, die Mesh-Zone der Bauten, der Horizont `_tickFernRing`) fragt `_stromGehalten`, bevor
    // er räumt: der gehaltene Ort ist GELADEN, nicht WACH (seine Leute rechnen nicht — kehrt das Auge zurück, holen sie ihren Tag nach
    // wie nach einem Sprung der Uhr, `_bewohnerTakt` `geruht`). Bis hier hing der Strom an EINEM Punkt: eine Schau Markt Daetert → Nami
    // → Markt räumte den Markt ganz und baute ihn neu (zurück 11,6 s + warten 17,9 s, Akt an 4496, 6.12. 20:41). Der Profi: Epic, UE5
    // World Partition (Doku 2025) — jede Streaming Source lädt die Zellen in ihrem Loading Range (Vorgabe 25 600 cm, Zellen 12 800 cm),
    // eine Zelle unter mehreren Quellen trägt den höchsten verlangten Stand. Der Deckel ist die Frist `s` in Sekunden der WELT-UHR
    // (`state.spielZeit`, w28-welt-uhr: die Welt entscheidet nach ihrer eigenen Uhr — was gehalten steht, IST die Welt): kein Halt
    // überlebt seinen Rufer. Hier, im Buch des Fern-Rings, tauscht der Halt heiß (takt 15; bis dahin stand er in der Naht
    // stamm/dirigent-kern.js, und sein erster Kopf lud die Meister-Welt für alle neu, 6.12. 20:54).
    // `art`: wer hält — „schau“ (die Tür, die fortblickt) oder „sprung“ (der Spieler selbst, `_stromSprung`)
    _stromHalten(x, z, s, art = "schau") {
        if (!Number.isFinite(x) || !Number.isFinite(z) || !(s > 0))
            throw new Error(`_stromHalten: ${x} ${z} für ${s} s ist kein Halt`);
        this._stromHaltStand = { x, z, bis: this.state.spielZeit + s, art, an: null, heim: this._stromHeimBild(x, z) };
    }
    // DAS HEIM AM HALT (ankunft7, das Werkzeug der Reise): beim Halten merkt der Halt, was um den verlassenen Ort steht — die Bauten
    // (jeder Eintrag als Objekt) und die Leiber der Leute binnen des Rings der Pflege ((R + 1) Chunks, wie `_pruneDistantVoxelChunks`).
    // `_stromHeim` vergleicht es mit dem Stand jetzt: gleiche Objekte sind gehalten, neue sind neu gebaut. Leser: `/akt.ankunft.gehalten`
    // und die Zeile der Schau (werkbank `schau`: „Heim gehalten n von n · neu gebaut 0“). Das Heim hält seine Objekte schwach
    // (`WeakSet`): ein Haus, das fällt, geht wie ohne Halt
    _stromHeimBild(x, z) {
        const heim = { r: 0, bauten: { je: new WeakSet(), n: 0 }, leiber: { je: new WeakSet(), n: 0 } };
        heim.r = this._stromHeimJe(x, z, (art, o) => (heim[art].je.add(o), heim[art].n++));
        return heim;
    }
    // je Bau und je Leib binnen des Rings der Pflege um x, z: f("bauten" | "leiber", Objekt) → der Radius in m
    _stromHeimJe(x, z, f) {
        const { span, ringRadius } = this._voxelChunkConfig();
        const r = (ringRadius + 1) * span;
        const nah = (p) => p && (p.x - x) ** 2 + (p.z - z) ** 2 <= r * r;
        for (const e of this.state.architectures || []) if (e && nah(e.position)) f("bauten", e);
        for (const S of this._bewohnerSiedlungen ? this._bewohnerSiedlungen.values() : [])
            for (const b of (S && S.liste) || [])
                if (b && b.leib && !b.drinnen && nah(b.leib.position)) f("leiber", b.leib);
        return Math.round(r);
    }
    // → { bauten: { vorher, gehalten, neu, jetzt }, leiber: { … } } am Heim des Halts `H` jetzt, null ohne Halt
    _stromHeim(H = this._stromHalt()) {
        if (!H || !H.heim) return null;
        const aus = { ort: [Math.round(H.x), Math.round(H.z)], r: H.heim.r };
        for (const art of ["bauten", "leiber"]) aus[art] = { vorher: H.heim[art].n, gehalten: 0, neu: 0, jetzt: 0 };
        this._stromHeimJe(H.x, H.z, (art, o) => {
            const a = aus[art];
            a.jetzt++;
            if (H.heim[art].je.has(o)) a.gehalten++;
            else a.neu++;
        });
        return aus;
    }
    // DER SPRUNG DES SPIELERS HÄLT DEN ORT, DEN ER VERLÄSST (ankunft2; Schöpfer 7.12. 04:26: „von ort zu ort springen können …,
    // das system nicht mehr überlastet oder überfüllt … flexibel und agil, statt schwer und träge“): der EINE Erkenner des Sprungs
    // (`_bedarfTakt`, je Bild VOR jeder Schlange — Umstellen, Tor, Reise, die Karte) reicht den verlassenen Ort hierher, und er
    // bleibt die Frist STROM_SPRUNG.fristS der Welt-Uhr gehalten wie der Ort einer Schau. Bis hier hielt nur die Schau der Tür
    // einen Ort: der Sprung des Meisters Markt → 3000 −2500 → Markt an der 4496 (7.12. 06:30) fand die Streu neu gebaut, steht
    // 20,2 s, wald 20,2 s. Das Budget ist die Reichweite: EIN Ort — der zuletzt verlassene, in demselben Ring wie das Auge —, nie
    // die Summe der besuchten (ein Sprung an einen dritten Ort gibt den vorigen Halt her); was er hält, nennt `_stromHaltBild`
    // in MB. Ein Halt am selben Ort (die Schau, die vor ihrem Sprung hielt) behält die längere Frist.
    // Band: Epic, UE5 World Partition (Doku) — jede Streaming Source lädt in DERSELBEN Loading Range (25 600 cm bei Zellen von
    // 12 800 cm); van Muijden (Guerrilla, GDC 2017) — Horizon Zero Dawn legt seine Streu im Lauf auf der GPU, ≈ 250 µs je Bild
    // für 100 000+ Dinge: die Ankunft am bekannten Ort kostet einen Bruchteil einer Sekunde, nie einen Neubau.
    // DER HALT GEHÖRT SEINEM HALTER (ankunft7): bis hier nahm JEDER Sprung über 64 m vom Halt ihn als „dritten Ort“ — auch der
    // Schritt des Auges AM ZIEL. Die Schau Markt Daetert → −6800 1500 → Markt an der 4496 (7.12. 07:45Z, Akt 1471) stellte für ihr
    // Bild die freie Kamera 100 m neben das Ziel (die Blick-Wahl): `_bedarfTakt` las den Sprung, der Halt ging vom Markt an den
    // Platz am Ziel, und der Markt fiel (`_ortGibtHer`, Leute, Boden) — zurück offen dorf 182 · haeuser 3, das Dorf baute 406 s neu.
    // Jetzt: der Halt der Schau gibt nur sein Rufer her (`_stromLassen` nach der Rückkehr) oder seine Frist; ein Sprung, dessen
    // Absprung im Ring um die Ankunft des haltenden Sprungs liegt (`an`, (R + 1) Chunks wie die Pflege), ist ein Schritt desselben
    // Besuchs — die Ankunft folgt dem Auge, der Halt bleibt. Erst ein Absprung jenseits davon (der Spieler ging fort und springt
    // von dort) ist ein dritter Ort; und kehrt das Auge in den Ring des Halts heim, braucht er keinen Halt mehr — der verlassene
    // Besuch wird gehalten wie bisher. Band: Mojang, Minecraft Java 1.14+ (Wiki „Chunk“, Tickets) — jedes Ticket gehört seinem
    // Halter mit eigener Frist (Portal 300 Ticks = 15 s, nach dem Teleport 5 Ticks, Stufe 32/33), ein Chunk bleibt, solange
    // irgendein Ticket ihn hält, und kein Ticket nimmt ein anderes.
    // Die Ankunft ist das lebende Auge jetzt (`_daseinAuge`: der Erkenner ruft vor seinem eigenen Schritt)
    _stromSprung(x, z) {
        const st = this.state;
        if (!st._weltbildDa || !Number.isFinite(x) || !Number.isFinite(z)) return; // das erste Stellen der Seite hält nichts
        const S = AnazhRealm.STROM_SPRUNG;
        const H = this._stromHalt();
        const e = this._daseinAuge();
        const [ax, az] = e ? [e.x, e.z] : [x, z];
        // DAS NETZ DES VERLASSENEN ORTS FÄLLT (B21, gelaende-core `netzLassen`): liegt die Ankunft jenseits des Rings um den
        // Absprung, fällt das Netz-Gedächtnis in der Seite jetzt und in jedem Faden an derselben Stelle seiner Reihe
        if (!this._stromImRing(x, z, ax, az)) {
            globalThis.__gelaendeCore.netzLassen();
            this._voxelZustandPost({ type: "netz-sprung" });
        }
        const besuch = H && H.an && this._stromImRing(x, z, H.an[0], H.an[1]) && !this._stromImRing(ax, az, H.x, H.z);
        if (H && Math.hypot(H.x - x, H.z - z) <= S.gleichM) {
            H.bis = Math.max(H.bis, st.spielZeit + S.fristS);
            H.an = [ax, az];
        } else if (H && (H.art === "schau" || besuch)) H.an = [ax, az];
        else (this._stromHalten(x, z, S.fristS, "sprung"), (this._stromHaltStand.an = [ax, az]));
    }
    // liegen (x, z) und (qx, qz) im selben Ring der Pflege ((R + 1) Chunks je Achse, wie `_pruneDistantVoxelChunks`)?
    _stromImRing(x, z, qx, qz) {
        const { span, ringRadius: R } = this._voxelChunkConfig();
        const c = (v) => Math.floor(v / span);
        return Math.abs(c(x) - c(qx)) <= R + 1 && Math.abs(c(z) - c(qz)) <= R + 1;
    }
    // WAS DER HALT HÄLT (ankunft2, das Werkzeug der Ankunft — `/akt.ankunft.gehalten`): je Buch, was NUR um den gehaltenen Ort
    // steht (außerhalb des Rings um das Auge, innerhalb desselben Rings um den Halt) — der Boden mit den Bytes seiner Netze, die
    // Streu mit ihren Plätzen (je Instanz die Matrix, 64 B), die Listen der Leute, die geladen ruhen; null ohne Halt
    _stromHaltBild() {
        const H = this._stromHalt();
        const st = this.state;
        const pm = st.playerMesh && st.playerMesh.position;
        if (!H || !pm) return null;
        const MB = 1048576;
        const mb = (b) => Math.round((b / MB) * 10) / 10;
        const netz = (g) => {
            let b = 0;
            if (!g) return 0;
            for (const a of Object.values(g.attributes || {})) b += ((a.array || (a.data && a.data.array) || {}).byteLength | 0); // prettier-ignore
            return b + ((g.index && g.index.array && g.index.array.byteLength) | 0);
        };
        // DER HALTER UND SEINE FRIST (ankunft7): wer hält, bis wann, was danach fällt, und das Heim gehalten ↔ neu (`_stromHeim`)
        const aus = { ort: [Math.round(H.x), Math.round(H.z)], art: H.art || "schau", restS: +Math.max(0, H.bis - st.spielZeit).toFixed(1) }; // prettier-ignore
        aus.halter = H.art === "schau" ? "die Schau — bis ihr Rufer heimkehrt (`_stromLassen`) oder die Frist um ist" : "der Sprung — bis die Frist um ist, ein dritter Ort ihn nimmt oder das Auge heimkehrt"; // prettier-ignore
        aus.danach = "fallen nach Abstand: Boden samt Saat, Streu, Horizont, die Leute, der Schlaf des Orts";
        if (H.an) aus.an = H.an.map(Math.round);
        aus.heim = this._stromHeim(H);
        const { span, ringRadius: R } = this._voxelChunkConfig();
        const [pcx, pcz, hcx, hcz] = [pm.x, pm.z, H.x, H.z].map((v) => Math.floor(v / span));
        let [nb, bb] = [0, 0];
        for (const [k, e] of st.voxelChunks || []) {
            const i = k.indexOf(",");
            const [cx, cz] = [Number(k.slice(0, i)), Number(k.slice(i + 1))];
            if (Math.abs(cx - pcx) <= R + 1 && Math.abs(cz - pcz) <= R + 1) continue;
            if (Math.abs(cx - hcx) > R + 1 || Math.abs(cz - hcz) > R + 1) continue;
            nb++;
            if (e && e.mesh) bb += netz(e.mesh.geometry);
        }
        const SC = AnazhRealm.SCATTER;
        const [prx, prz, hrx, hrz] = [pm.x, pm.z, H.x, H.z].map((v) => Math.floor(v / SC.regionM));
        const D = SC.ringRegions + 1;
        let [nr, np] = [0, 0];
        for (const r of st.scatterRegions ? st.scatterRegions.values() : []) {
            if (Math.abs(r.regX - prx) <= D && Math.abs(r.regZ - prz) <= D) continue;
            if (Math.abs(r.regX - hrx) > D || Math.abs(r.regZ - hrz) > D) continue;
            nr++;
            for (const c of r.cells || []) np += Array.isArray(c.slots) ? c.slots.length : 0;
        }
        let nl = 0;
        for (const S of this._bewohnerSiedlungen ? this._bewohnerSiedlungen.values() : [])
            if (S && S.geruht && S.liste) nl++;
        aus.je = {
            "gelaende-chunks": { chunks: nb, mb: mb(bb) },
            "vegetation-streu": { regionen: nr, plaetze: np, mb: mb(np * 64) },
            "siedlung-bewohner": { listen: nl },
        };
        aus.mb = mb(bb + np * 64);
        return aus;
    }
    // Der Halt geht: was er am Heim zuletzt hielt, bleibt als `_stromHeimLetzt` lesbar (der Halter, die Welt-Uhr, gehalten ↔ neu) —
    // die Schau liest es nach ihrer Rückkehr (werkbank `schau`, „Heim gehalten n von n“)
    _stromLassen() {
        const H = this._stromHaltStand;
        if (H)
            this._stromHeimLetzt = Object.assign(
                { art: H.art, um: +this.state.spielZeit.toFixed(1) },
                this._stromHeim(H)
            );
        this._stromHaltStand = null;
        this._fernRingGehaltenGeht(); // der gehaltene Horizont geht mit seinem Halt
    }
    // der Halt jetzt (null: keiner, oder seine Frist an der Welt-Uhr ist um)
    _stromHalt() {
        const H = this._stromHaltStand;
        if (H && this.state.spielZeit > H.bis) this._stromLassen();
        return this._stromHaltStand || null;
    }
    // steht (x, z) binnen `r` Metern (Kasten: `kasten` true, sonst Kreis) um den gehaltenen Ort?
    _stromGehalten(x, z, r, kasten = false) {
        const H = this._stromHalt();
        if (!H) return false;
        const [dx, dz] = [Math.abs(x - H.x), Math.abs(z - H.z)];
        return kasten ? dx <= r && dz <= r : dx * dx + dz * dz <= r * r;
    }
    // Entfernt Voxel-Chunks, die zu weit vom Spieler sind (Manhattan-
    // Distanz über dem Ring-Radius + 1 — eine Pufferzone gegen Flackern).
    _pruneDistantVoxelChunks(playerPos) {
        if (!playerPos || !this.state.voxelChunks) return;
        const { span, ringRadius } = this._voxelChunkConfig();
        const pcx = Math.floor(playerPos.x / span);
        const pcz = Math.floor(playerPos.z / span);
        // der Ring der Bahn (`_bedarfVoraus`, der EINE Rang) bleibt: was der Strom voraus baut, räumt die Pflege nie
        const v = this._bedarfVoraus(playerPos);
        const vcx = v ? Math.floor(v.x / span) : pcx;
        const vcz = v ? Math.floor(v.z / span) : pcz;
        // … und der Ring des gehaltenen Orts (`_stromHalt`, takt 14): wer fortblickt, findet seinen Boden samt Saat stehend
        const H = this._stromHalt();
        const [hcx, hcz] = H ? [Math.floor(H.x / span), Math.floor(H.z / span)] : [NaN, NaN];
        // DER HALT HÄLT NUR GÜLTIGES GEDÄCHTNIS (A157, Koordinator 16.12. 01:12, OMEN: das Auge am Vulkan 88624 96314, 54 offene Kacheln
        // am Nullpunkt 130 km fern, 0 Kacheln/s): ein gehaltener Chunk ist GELADEN, nicht WACH — veraltet sein Stand (ein Tausch des
        // Bodens markierte ihn neu, `dirtyVoxelChunks`), ist er ein Gedächtnis mit falschem Schlüssel und geht wie jeder ferne Chunk,
        // statt fern vom Auge offen zu stehen und die Plätze des Neubaus zu sperren. UE5 World Partition (Doku 2025): eine Zelle außerhalb
        // jedes Loading Range einer wachen Quelle wird entladen; der Halt trägt nur, was er unverändert zurückgibt.
        const D = this.state.dirtyVoxelChunks;
        const bleibt = (cx, cz) =>
            (Math.abs(cx - pcx) <= ringRadius + 1 && Math.abs(cz - pcz) <= ringRadius + 1) ||
            (Math.abs(cx - vcx) <= ringRadius && Math.abs(cz - vcz) <= ringRadius) ||
            (Math.abs(cx - hcx) <= ringRadius + 1 &&
                Math.abs(cz - hcz) <= ringRadius + 1 &&
                !(D && D.has(cx + "," + cz)));
        const drop = [];
        for (const key of this.state.voxelChunks.keys()) {
            const parts = key.split(",");
            if (!bleibt(Number(parts[0]), Number(parts[1]))) drop.push(key);
        }
        // IN RATEN unter der EINEN Frist der Bau-Arbeit (`_bauFrist`, w19-gang-hitch; der erste Abschied immer): wer bleibt, steht
        // im nächsten Takt wieder in `drop` — bis hier räumte ein Takt jeden fernen Chunk am Stück (headless GT-Fahrt Genesis:
        // `_pruneDistantVoxelChunks` 24,5 ms, ein Abschied samt Satz und Höhlen-Rand bis 24,1)
        const frist = this._bauFrist("abraeumen");
        let n = 0;
        while (n < drop.length && (n === 0 || performance.now() < frist)) this._disposeVoxelChunk(drop[n++]);
        const ende = n > 0 && n === drop.length; // die letzte Rate des Abschieds
        drop.length = n;
        // DIE GEDÄCHTNISSE GEHEN AM SELBEN ABSCHIED (w28-halter-register): die gelieferten Netze, der Basis-Density-Cache und die
        // Schichten des Wassers je Chunk räumte bis hier je eine eigene Schleife hier oben — sie stehen jetzt in der EINEN Tafel
        // (`ZELL_GEDAECHTNISSE`, Ring „boden“), die `_zellGedaechtnisGeht` nach der Saat in EINEM Gang räumt.
        const geht = new Set();
        this._saatGeht(pcx, pcz, ringRadius, bleibt, span, vcx, vcz, geht);
        this._zellGedaechtnisGeht({ pcx, pcz, vcx, vcz, R: ringRadius, span, bleibt, geht, ende, frist });
    }

    // DIE SAAT GEHT MIT IHREM CHUNK (Naht N2 des Gesetzes „der Speicher folgt dem Blick“; Preis des Orts, Schnitt 2): verlässt ein
    // gepflanzter Chunk den SAUM DER SAAT, fallen die Würfe des Felds in seinem Gebiet still (`_ausGesetz` UND `feldWurf`: Wald,
    // Unterholz, Totholz, Fels-Streu — nie ein Ort, nie die Promotion der Streu, nie ein Werk), seine wartenden Würfe verlassen
    // die Pflanz-Schlange, er verlässt die Saat (`_saatOffen`, `_waldPflanzWarten`) und seine Gedächtnisse gehen mit ihm
    // (`_zellGedaechtnisGeht`). Kehrt er wieder, sät er aus dem Samen neu (`_populateVoxelChunkVegetation`); die Taten trägt der
    // Stand (`_tatAm`), nie der Bestand. Ein Chunk eines alten Stands (`worldMeta.feldStand`: seine Würfe trug der Stand selbst)
    // bleibt gepflanzt. Bis Schnitt 2 räumte nichts nach Abstand: Befund Heap (Radeon 14.11., Wiese → West → Wiese) 2 620 → 7 568
    // Einträge, 12,1 → 36,8 MB.
    // DER SAUM (Gegner Speicher F6, 15.11.): die Saat bleibt, solange der Boden ihren Chunk hält (`bleibt`) ODER er binnen des
    // Rings + 2 um den Spieler liegt — einen Ring weiter als der Boden. Bis hier ging sie mit dem Boden, und der Ring der Bahn
    // kippt mit jeder Umkehr: Pendeln an der Chunk-Grenze (±8 m, 6 m/s, 52 s) riss 115 Chunks ab und säte 124 neu.
    // DER ABSCHIED IN RATEN (Gegner Speicher F4): die Würfe eines gehenden Chunks fallen unter der EINEN Frist des Abräumens
    // (`_bauFrist("abraeumen")`, je Takt mindestens `SAAT_GEHT_MIN`); er bleibt gepflanzt (`voxelPopulatedChunks`), bis sein letzter
    // Wurf fiel — sein Boden sät ihn nicht doppelt. Kehrt er vorher in den Saum, geht er zu Ende und sät neu. Bis hier fiel jeder
    // Wurf im Bild des Abräumens, nach der Frist (Teleport: 87 Abbauten 64,1 ms im Bild von 124,3 ms). → die Zahl der Abbauten.
    // `geht` (optional) nimmt die Chunks auf, die in diesem Ruf den Saum verließen — ihr Gebiet räumt die Tafel der Gedächtnisse.
    _saatGeht(pcx, pcz, R, bleibt, span, vcx = pcx, vcz = pcz, geht = new Set()) {
        const st = this.state;
        const P = st.voxelPopulatedChunks;
        const G = this._saatGehend || (this._saatGehend = new Map());
        if ((!P || !P.size) && !G.size) return 0;
        // der Saum der Saat um den gehaltenen Ort ist derselbe wie um das Auge (R + 2; ankunft2): bis hier hielt ihn `bleibt` nur
        // bis R + 1 — der Sprung Markt → 3000 −2500 → Markt an der 4496 (7.12. 06:33) fand den Boden gehalten und den Saum neu
        // gesät, die Stufe wald hielt „pflanzung“ (Saat der Chunks, `pendingFoliageChunks`, höchstens 38) bis 28,2 s
        const H = this._stromHalt();
        const [hcx, hcz] = H ? [Math.floor(H.x / span), Math.floor(H.z / span)] : [NaN, NaN];
        const saum = (k) => {
            const i = k.indexOf(",");
            const cx = +k.slice(0, i);
            const cz = +k.slice(i + 1);
            return (
                bleibt(cx, cz) ||
                (Math.abs(cx - pcx) <= R + 2 && Math.abs(cz - pcz) <= R + 2) ||
                (Math.abs(cx - hcx) <= R + 2 && Math.abs(cz - hcz) <= R + 2)
            );
        };
        let n = 0;
        // DER ABSCHIED KEHRT UM (A162, Koordinator 17.12.: „ein Wechsel der Stufe darf nie ein leeres Bild lassen: das Alte bleibt,
        // bis das Neue steht“): wer in den Saum zurückkehrt, bevor sein Abschied begann (kein Wurf fiel, seine Saat und seine Schlange
        // waren ganz), bleibt, wie er steht — der Abschied fällt, nichts sät neu. Nur der EINE begonnene (die Raten gehen Chunk um
        // Chunk, `_saatGehtZuEnde`) oder ein unvollständiger geht zu Ende und sät neu. Bis hier ging JEDER zurückkehrende zu Ende:
        // Heimat → Vulkan → Heimat (OMEN :4851) stand der Wald im ersten Bild und fiel 11 s danach ganz (Bäume 126 → 0, Bauten-nah
        // 295 → 59), dann wuchs er Wurf um Wurf neu. Untold Engine (Tile Streaming, Doku 2025): eine Kachel, deren Abbau ansteht und
        // die vor der Frist (3,0 s) in den Radius zurückkehrt, bleibt ohne Unterbrechung geladen.
        let begonnen = 0;
        for (const [k, g] of G)
            if (saum(k)) {
                if (!g.i && !g.offen) {
                    G.delete(k);
                    continue;
                }
                begonnen += g.i > 0 ? 1 : 0;
                n += this._saatGehtZuEnde(k, g, Infinity, 0);
                if (st.voxelChunks && st.voxelChunks.has(k)) {
                    const i = k.indexOf(",");
                    this._populateVoxelChunkVegetation(+k.slice(0, i), +k.slice(i + 1));
                }
            }
        if (!AnazhRealm.saatKehrtHaelt(begonnen) && !this._saatKehrtBruch) {
            this._saatKehrtBruch = true;
            this._bruchMelden(`SAAT KEHRT LEER: ${begonnen} begonnene Abschiede kehrten in einem Ruf in den Saum zurück und gingen zu Ende (Schwelle ≤ 1: die Raten gehen Chunk um Chunk) — der Wald der Rückkehr fällt, bevor er neu steht · Täter: stamm/gelaende-fern.js _saatGeht`); // prettier-ignore
        }
        const alt = st.worldMeta && Array.isArray(st.worldMeta.feldStand) && st.worldMeta.feldStand;
        const halt = alt && alt.length ? new Set(alt) : null;
        if (P) for (const k of P) if (!G.has(k) && !(halt && halt.has(k)) && !saum(k)) geht.add(k);
        if (geht.size) {
            const imGehen = (p) => (p ? Math.floor(p.x / span) + "," + Math.floor(p.z / span) : null);
            // `offen`: der Abschied schnitt Saat, Pflanzung oder Schlange des Chunks ab — er kehrt nur neu gesät zurück
            for (const k of geht) {
                const saat = !!(this._saatOffen && this._saatOffen.delete(k));
                const wald = !!(this._waldPflanzWarten && this._waldPflanzWarten.delete(k));
                G.set(k, { weg: [], i: 0, offen: saat || wald });
            }
            const Q = st.pendingVegSpawns;
            if (Q && Q.length) {
                let j = 0;
                for (const t of Q) {
                    const k = imGehen(t.position);
                    if (!geht.has(k)) Q[j++] = t;
                    else G.get(k).offen = true;
                }
                Q.length = j;
            }
            for (const e of st.architectures || []) {
                if (!e || !(e._ausGesetz === true && e.feldWurf === true)) continue;
                const k = imGehen(e.position);
                if (geht.has(k)) G.get(k).weg.push(e);
            }
        }
        if (!G.size) return n;
        const frist = this._bauFrist("abraeumen");
        let rest = AnazhRealm.SAAT_GEHT_MIN;
        for (const [k, g] of G) {
            const m = this._saatGehtZuEnde(k, g, frist, rest);
            n += m;
            rest = Math.max(0, rest - m);
            if (G.has(k)) break; // die Frist lief ab
        }
        return n;
    }

    // Die Würfe EINES gehenden Chunks fallen bis zur Frist (mindestens `min`); fiel der letzte, verlässt er die Pflanzung — erst dann
    // sät seine Wiederkehr neu. Ein Wurf des Walds gibt seine Zahl zurück (`scatterCounters.tree`, die Wand der Saat
    // `_scatterCounterAtCap`: sie zählte jede Pflanzung seit dem Boot, und die Saat jedes Wegs stand ihr näher). → die Abbauten.
    _saatGehtZuEnde(k, g, frist, min) {
        let n = 0;
        const Z = this.state.scatterCounters;
        while (g.i < g.weg.length && (n < min || performance.now() < frist)) {
            const e = g.weg[g.i++];
            if (!this.removeArchitecture(e, { still: true })) continue;
            n++;
            if (Z && e._waldDart === true && Z.tree > 0) Z.tree--;
        }
        if (g.i < g.weg.length) return n;
        this._saatGehend.delete(k);
        if (this.state.voxelPopulatedChunks) this.state.voxelPopulatedChunks.delete(k);
        return n;
    }

    // DAS REGISTER DER ZELL-GEDÄCHTNISSE RÄUMT AM EINEN ABSCHIED (w28-halter-register; Gegner Speicher F2 F3, Gegner Bild F1, Gebot 7
    // „die Welt ist eine FUNKTION, kein Sack“): jedes Gedächtnis, das mit der besuchten Fläche wächst, steht in der EINEN Tafel
    // (`ZELL_GEDAECHTNISSE`, je Eintrag Name, Leser, Zelle, Reichweite seiner Leser, Abschied) — hier, am Abschied des Bodens
    // (`_pruneDistantVoxelChunks`), fallen ihre Einträge in EINEM Gang: eine Zelle, von der kein Teil mehr im behaltenen Gebiet
    // liegt (der Saum der Saat: Ring + 2 um den Spieler, der Ring um den Vorlauf; dazu die Reichweite ihrer Leser um den Spieler),
    // eine kleinere als ein Chunk auch mit dem Chunk ihrer Mitte, wenn er eben den Saum verließ (`L.geht`); ein Gedächtnis des Rings
    // „boden“ geht mit seinem Chunk, sobald er weder im Ring steht noch gebaut ist. Was wiederkehrt, rechnet sein Leser aus dem
    // Gesetz neu. Nie fällt, was nicht neu wächst: die Zelle der Streu am Ort eines bleibenden gewachsenen Baus (eine Promotion,
    // eine Tat), ein Eintrag, den sein Gedächtnis als lebend nennt (`lebt`), ein Gedächtnis des Stands (`bestand`, mit Grund) und
    // eins mit eigener benannter Schranke (`schranke`).
    // GERÄUMT WIRD in Raten je Schlüssel (`ZELL_RAEUMEN.jeTakt` je Takt; Radeon 17.11.: der Gang am Stück kostete 3–12 ms, an
    // jeder Rate des Abschieds neu; Radeon 18.11., Fahrt 500 m bei 16 m/s, A B A B A B in einer Welt: die Raten je Gedächtnis
    // unter der Frist hoben `_pruneDistantVoxelChunks` p95 0,2–0,5 → 2,9–3,3 ms, der Gang allein p95 2,2–2,5 ms), wenn sich
    // etwas bewegt: die letzte Rate eines Abschieds fiel, ein Chunk
    // verließ den Saum, der Spieler (oder sein Vorlauf) wechselte den Chunk, die Tafel wuchs seit dem letzten Gang um mehr als
    // `ZELL_RAEUMEN.zuwachs` Einträge, oder sie änderte sich und der letzte Gang liegt `nachMs` zurück (ein ferner Schreiber — die
    // Tritte der Tiere eines verlassenen Orts). Bis hier räumte die Tafel nur, wenn die Saat einen Chunk abgab, und elf
    // Gedächtnisse standen in keiner Tafel (Radeon 17.11., Runde reise, Runde 1 → 2: Wald-Kästen 6 162 → 10 639, Ort-Same 119 → 146,
    // Bestands-Klassen 192 → 320, die Zell-Merker der Siedlung 2 267 → 2 662 · 180 → 313 · 180 → 313; die Tritte eines fernen
    // Orts blieben nach der Rückkehr: 909 bei x 2 900 m). → die Zahl der gefallenen Einträge.
    _zellGedaechtnisGeht(L) {
        const st = this.state;
        const T = AnazhRealm.ZELL_GEDAECHTNISSE;
        const M =
            this._zellRaeumen ||
            (this._zellRaeumen = {
                lage: null,
                summe: 0,
                t: -Infinity,
                gaenge: 0,
                fiel: 0,
                weiter: 0,
                nun: 0,
                bis: Infinity,
            });
        let summe = 0;
        for (const E of T) {
            const k = !E.bestand && !E.schranke && E.karte(this);
            if (k) summe += k.size;
        }
        const lage = L.pcx + "," + L.pcz + "," + L.vcx + "," + L.vcz;
        const ZR = AnazhRealm.ZELL_RAEUMEN;
        const jetzt = performance.now();
        const ruhig = summe === M.summe || jetzt - M.t < ZR.nachMs;
        // … oder das früheste Ende eines Halts, den der letzte Gang stehen ließ, ist erreicht (`lebt` als Zeit, `_hydroGehalten`):
        // sonst stand eine Kachel, die niemand mehr hält, bis zur nächsten Änderung
        const neu = L.geht.size || L.ende || lage !== M.lage || summe - M.summe > ZR.zuwachs || !ruhig || jetzt > M.bis;
        if (!M.weiter && !neu) return 0;
        // ein Gang in Raten je Schlüssel (höchstens `ZELL_RAEUMEN.jeTakt` je Takt, kein neues Gedächtnis nach der Frist des
        // Abräumens `L.frist`): sein Stand (`M.weiter`) trägt das Gedächtnis, seinen Leser der Schlüssel, die Gefallenen und die
        // Chunks, die den Saum verließen, bis zu seinem Ende
        if (!M.weiter) {
            M.lage = lage;
            M.nun = 0;
            M.weiter = { i: -1, it: null, geht: new Set(), halten: null, bis: Infinity };
        }
        const G = M.weiter;
        for (const k of L.geht) G.geht.add(k);
        const geht = G.geht;
        const { pcx, pcz, vcx, vcz, R, span } = L;
        const H = this._stromHalt();
        const [hcx, hcz] = H ? [Math.floor(H.x / span), Math.floor(H.z / span)] : [NaN, NaN];
        const p = this._daseinAuge(); // die Reichweite der Leser um das lebende Auge (der Leib unter einem Rig)
        const ueber = (a0, a1, b0, b1) => a0 <= b1 && b0 <= a1;
        const behalten = (x0, z0, x1, z1, rw) => {
            const c0 = Math.floor(x0 / span);
            const c1 = Math.ceil(x1 / span) - 1;
            const d0 = Math.floor(z0 / span);
            const d1 = Math.ceil(z1 / span) - 1;
            return (
                (ueber(c0, c1, pcx - R - 2, pcx + R + 2) && ueber(d0, d1, pcz - R - 2, pcz + R + 2)) ||
                (ueber(c0, c1, hcx - R - 2, hcx + R + 2) && ueber(d0, d1, hcz - R - 2, hcz + R + 2)) || // der gehaltene Ort (`_stromHalt`)
                (ueber(c0, c1, vcx - R, vcx + R) && ueber(d0, d1, vcz - R, vcz + R)) ||
                (rw > 0 && !!p && ueber(x0, x1, p.x - rw, p.x + rw) && ueber(z0, z1, p.z - rw, p.z + rw)) ||
                // die Reichweite der Leser auch um den gehaltenen Ort (ankunft1; UE5 World Partition: jede Quelle mit derselben
                // Loading Range) — sonst rechnete der Wald-Plan des Markts nach der Schau neu, was er vor ihr trug
                (rw > 0 && !!H && ueber(x0, x1, H.x - rw, H.x + rw) && ueber(z0, z1, H.z - rw, H.z + rw))
            );
        };
        // der Ort jedes bleibenden gewachsenen Baus hält seine Zelle der Streu (die Marke der Promotion wächst nicht neu) — erst
        // gezählt, wenn ein Schlüssel fallen soll, einmal je Gang
        const haelt = (k) => {
            if (!G.halten) {
                G.halten = new Set();
                for (const e of st.architectures || []) {
                    if (!e || !e.position || (e._ausGesetz === true && e.feldWurf === true)) continue;
                    const bp = st.blueprints && st.blueprints[e.type];
                    if (bp && bp._isGrown) G.halten.add(this._scatterCellKeyAt(e.position.x, e.position.z, "tree"));
                }
            }
            return G.halten.has(k);
        };
        let fiel = 0;
        let n = 0;
        while (n < ZR.jeTakt) {
            if (!G.it) {
                // das nächste Gedächtnis mit Einträgen; nach der Frist beginnt keins mehr
                if (n > 0 && L.frist !== undefined && performance.now() > L.frist) break;
                let E = null;
                let karte = null;
                while (++G.i < T.length) {
                    E = T[G.i];
                    karte = !E.bestand && !E.schranke && E.karte(this);
                    if (karte && karte.size) break;
                }
                if (G.i >= T.length) break;
                G.E = E;
                G.karte = karte;
                G.it = karte.keys();
                G.rw = E.reichweite ? E.reichweite(this) : 0;
                G.zjeS = typeof E.zelle === "function" ? new Map() : null; // die Zelle je Schicht, einmal je Gang
                G.weg = [];
            }
            const { E, karte, rw, zjeS, weg } = G;
            const istMap = karte instanceof Map;
            const zf = !!zjeS;
            let durch = false;
            while (n < ZR.jeTakt) {
                const x = G.it.next();
                if (x.done) {
                    durch = true;
                    break;
                }
                n++;
                const k = x.value;
                const ij = E.lage ? E.lage(k) : AnazhRealm._zellLage(k);
                if (!ij) continue; // kein Zell-Schlüssel (die Heimat „heim“, der Rang einer Stadt)
                let Z = E.zelle;
                if (zf) {
                    Z = zjeS.get(ij[2]);
                    if (Z === undefined) zjeS.set(ij[2], (Z = E.zelle(this, ij[2])));
                }
                const m = typeof Z === "number" ? Z : Z.m;
                const ab = typeof Z === "number" ? 0 : Z.ab;
                const x0 = ij[0] * m + ab;
                const z0 = ij[1] * m + ab;
                if (E.ring === "boden") {
                    const [mx, mz] = [Math.floor((x0 + m / 2) / span), Math.floor((z0 + m / 2) / span)];
                    if (L.bleibt(mx, mz) || (st.voxelChunks && st.voxelChunks.has(mx + "," + mz))) continue;
                } else if (
                    behalten(x0, z0, x0 + m, z0 + m, rw) &&
                    !(
                        geht.size &&
                        E.saum !== false &&
                        m <= span &&
                        geht.has(Math.floor((x0 + m / 2) / span) + "," + Math.floor((z0 + m / 2) / span))
                    )
                )
                    continue;
                // `lebt` → wahr (der Eintrag bleibt) oder das Ende seines Halts (ms, `performance.now`): das früheste trägt der Gang
                const lebt = E.lebt && E.lebt(this, istMap ? karte.get(k) : k, k);
                if (lebt) {
                    if (typeof lebt === "number" && lebt < G.bis) G.bis = lebt;
                    continue;
                }
                if (haelt(k)) continue;
                weg.push(k);
            }
            if (!durch) break;
            G.it = null;
            // das Gedächtnis ist durch: seine Gefallenen gehen (trägt die Welt inzwischen eine neue Karte, fällt nichts)
            if (!weg.length || E.karte(this) !== karte) continue;
            // die Runde läuft über Bilder: ein Eintrag, den inzwischen sein eigener Räumer nahm (`_ortSameFaellt`), geht nicht
            // zweimal — bis stern-bild reichte die Runde ihn als undefined an `geht` (Loop-Wurf „reading 'size'“, Tab-Tod)
            // AUCH EINE MENGE (register-gang-frisch): `waterCAActive` räumt der Takt des Wasser-Automaten für jeden Chunk, der
            // nicht mehr steht (`_tickWorldWaterCA`) — dieselben Schlüssel, die die Runde sammelt. Bis hier fragte der Abschied
            // nur die Map: `fiel` zählte die fremd Geräumten mit, der Stand der Tafel (`M.summe`) lag um sie unter der Tafel, und
            // nach `nachMs` begann ein Gang ohne jede Änderung. Die Linse: gate:takt T19 (Karte und Menge).
            const da = weg.filter((k) => karte.has(k));
            if (!da.length) continue;
            const werte = istMap ? da.map((k) => karte.get(k)) : da;
            for (const k of da) karte.delete(k);
            if (E.geht) E.geht(this, da, werte);
            fiel += da.length;
        }
        M.fiel += fiel;
        M.nun += fiel;
        if (G.i < T.length) return fiel;
        M.weiter = 0;
        M.bis = G.bis;
        M.gaenge++;
        M.summe = summe - fiel;
        M.t = jetzt;
        return fiel;
    }

    // ===== DAS FERN-WASSER (Wasser-LOD-Kaskade) =====
    // Jenseits des Chunk-Rings EIN welt-verankertes Sheet aus dem Hydro-Atlas (`_atlasWaterLevelAt`,
    // O(1)/Spalte, kein CA) mit dem EINEN Hydro-Material. Grid step = span/4 (Linien auf Chunk-Grenzen),
    // Quads nur wo nass UND Region gebaut; das Innen-LOCH folgt exakt dem Chunk-Ring (kein Doppel-
    // Alpha); trockene Anker tauchen `dip` unter den Spiegel. Render-only; Linse: `diag-far-water`.
    _ensureFarWaterSheet() {
        const s = this.state;
        if (!s.scene || typeof THREE === "undefined") return;
        // Fern-Wasser Default AN (trägt das Studio-Gesetz WASSER_GESETZ). AUS nur über
        // `atmosphere.farWater === false` oder die HOLZ-Profile nah/kienspan (Ferne-Deckel).
        const _farOff = s.atmosphere && s.atmosphere.farWater === false;
        if (_farOff) {
            if (s.farWater) this._disposeFarWaterSheet();
            return;
        }
        // DER ANKER IST DAS LEBENDE AUGE (erleben.bild.kamera S1, `_daseinAuge`: der EINE Anker, an dem der Ring des Bodens steht): das
        // Loch folgt dem Ring, wo er gebaut wird. Bis hier ankerte das Blatt am Leib — stand das freie Auge fern von ihm (Auge 700 150
        // 330, der Leib 464 m fern), lag das Loch um den Leib, wo kein Chunk mehr Wasser trug, und am Auge das Fern-Blatt über dem nahen.
        const pm = this._daseinAuge();
        if (!pm) return;
        const cfg0 = this._voxelChunkConfig(0);
        const span = cfg0.span;
        const ringR = this._voxelChunkConfig().ringRadius;
        const F = AnazhRealm.FAR_WATER;
        // Aussenradius: die Luft trägt Kilometer (V18.530) — das Sheet reicht bis `maxRadius`, nie enger als
        // 2 Chunks hinter der Ring-Kante; dahinter klemmt der Fern-Ring das Wasser auf den Spiegel.
        const outR = Math.max((ringR + 2.5) * span, F.maxRadius);
        const m = s.farWater;
        // DAS FERN-WASSER TRÄGT DEN PEGEL (wetter.K3): sein Spiegel ist der des Gesetzes samt der Tafel des Pegels (`_pegelGilt`) —
        // wechselt sie, baut es neu. Bis hier baute es nur am Anker: nach einem Regen stand es bis zum nächsten Sprung 0,2 m unter
        // dem Spiegel, den das nahe Wasser zeichnet (gate:fern-wasser „nasse Vertices bei Atlas-L−drop 0,0 %").
        // … und die Gezeit des Meers (planet.wasser.gezeiten, `_gezeitGilt`: der Träger wechselt mit der Stufe des Spiegels)
        // DAS LOCH STEHT UM DAS AUGE, DAS ZEICHNET (A226): ein Blatt, dessen Loch die Nachbarn des Chunks des Auges nicht mehr
        // umschließt, zeigt sich nicht, bis es am Auge neu steht — eine Funktion aus Auge und Anker, kein gehaltener Zustand. Bis
        // hier blieb nach einem Sprung (das Bild einer Pose, eine Reise) das alte Blatt sichtbar, solange die Kacheln am neuen Ort
        // bestellt waren oder der Frame drosselte: sein Loch lag am alten Anker, und vor dem Auge stand Fern-Wasser in 6,4 m.
        // Beim Gehen baut es neu, sobald das Auge den Chunk wechselt — der Abstand bleibt 1, das Blatt sichtbar.
        if (m && m.mesh) {
            const dA = Math.max(
                Math.abs(Math.floor(pm.x / span) - Math.floor(m.anchorX / span)),
                Math.abs(Math.floor(pm.z / span) - Math.floor(m.anchorZ / span))
            );
            const traegt = dA + 1 <= m.builtRing;
            if (m.mesh.visible !== traegt) m.mesh.visible = traegt;
        }
        const pegel = this._pegelGilt();
        const gezeit = this._gezeitGilt();
        if (
            m &&
            m.builtRing === ringR &&
            Math.abs(m.builtOutR - outR) < F.rebuildDelta &&
            m.pegel === pegel &&
            m.gezeit === gezeit
        ) {
            // DAS LOCH IST DER RING DES AUGES (erleben.bild.kamera S1): steady, solange das Auge im Chunk seines Ankers steht — das
            // Loch des Blatts (der Ring um den Anker-Chunk, unten) ist dann genau der Ring, den der Strom um das Auge baut. Bis hier
            // ankerte es erst nach 86,4 m (zwei Chunks): das Auge am Bach (580 48 620, Anker 560 700) sah drei Zellen des Bachs in
            // 254–275 m ohne Wasser — im Loch des alten Ankers, außerhalb des gebauten Rings (Lücke Wasser 6 %).
            if (
                Math.floor(pm.x / span) === Math.floor(m.anchorX / span) &&
                Math.floor(pm.z / span) === Math.floor(m.anchorZ / span)
            )
                return;
        }
        // EXISTENZ VOR FRAMERATE (Lehre 13): über dem Budget drosselt der Frame das TEMPO des Neubaus (einer je
        // WUCHS_DROSSEL_MS, wie der Wuchs), nie seine Existenz. Bis hier wartete er auf einen gesunden Frame: an der Meister-Welt
        // (Radeon, jeder Frame über dem Budget) blieb das Blatt nach einem Sprung des Auges am alten Anker — sein Loch lag dort,
        // am Auge fehlte das Wasser jenseits des Rings (Folge 4.12. „luecke wasser % 16,36“)
        const t0 = performance.now();
        if (s._frameOverBudget && m && t0 < (this._fernWasserNaechster || 0)) return;
        this._fernWasserNaechster = t0 + AnazhRealm.WUCHS_DROSSEL_MS;
        // Kachel-Atlanten fürs Sicht-Fenster (lazy, deterministisch, einmalig pro Kachel): fehlt eine, ist sie im Faden
        // bestellt und das Sheet wartet auf sie (Karte hydro-faden) — ein Bau ohne sie bliebe bis zum nächsten Anker stehen.
        if (this._ensureHydroTilesAround(pm.x, pm.z, outR)) return;
        const waterLevel = Number.isFinite(s.waterLevel) ? s.waterLevel : 0;
        const step = span / 4;
        const pcx = Math.floor(pm.x / span);
        const pcz = Math.floor(pm.z / span);
        const inRegion = (x, z) => {
            const rg = this._hydroFor(x, z);
            if (!rg || !rg.ready) return false;
            const sz = rg.dim * rg.cell;
            return x >= rg.originX && z >= rg.originZ && x < rg.originX + sz && z < rg.originZ + sz;
        };
        // Vertex-Grid, welt-snapped (Grid-Linien auf step-Vielfachen → Chunk-Grenzen exakt).
        const ox = Math.floor((pm.x - outR) / step) * step;
        const oz = Math.floor((pm.z - outR) / step) * step;
        const N = Math.ceil((outR * 2) / step) + 1; // Zellen pro Achse
        const NV = N + 1;
        const vmap = new Int32Array(NV * NV).fill(-1);
        const positions = [];
        const aWave = [];
        // die Streichlänge der Ferne wie das Nah-Sheet (`seegangStreich` des Kerns, planet.wasser.seegang): die ferne Bucht wogt
        // so kurz wie die nahe
        const aStreich = [];
        const aDepth = [];
        const indices = [];
        const ausK = {};
        let stehend = 0;
        let bodenTraegt = 0;
        const outR2 = outR * outR;
        // der Spiegel je Ecke (−Infinity = trocken), EINMAL je Ecke gefragt: die Frage nach dem Fall der Zelle und der Bau der Ecke
        // lesen denselben Wert
        const eckL = new Float64Array(NV * NV).fill(NaN);
        const eckSpiegel = (ix, iz) => {
            const vi = ix + iz * NV;
            if (eckL[vi] === eckL[vi]) return eckL[vi];
            const vx = ox + ix * step;
            const vz = oz + iz * step;
            const Lv = inRegion(vx, vz) ? this._atlasWaterLevelAt(vx, vz, -Infinity) : -Infinity;
            return (eckL[vi] = Number.isFinite(Lv) ? Lv : -Infinity);
        };
        const addVert = (ix, iz, cellL) => {
            const vi = ix + iz * NV;
            if (vmap[vi] >= 0) return vmap[vi];
            const vx = ox + ix * step;
            const vz = oz + iz * step;
            const Lv = eckSpiegel(ix, iz);
            const wet = Lv > -Infinity;
            const L = wet ? Lv : cellL;
            const id = positions.length / 3;
            // Nass: knapp unter den Spiegel (unter der Nah-Sheet-Kräusel-Zone, kein Z-Fight
            // mit der Mantel-Sea-Ebene [waterLevel−3]); trocken (Ufer-Anker): tief eintauchen
            // → das ansteigende Ufer-Terrain okkludiert die Kante per Pixel (edgeFade).
            positions.push(vx, wet ? L - F.drop : L - F.dip, vz);
            // aWave wie das Nah-Sheet (Höhen-Rampe zur Meereshöhe): ferner Ozean wogt, der
            // erhöhte See liegt still; aDepth konstant „tief" (die Tiefen-Farbe der Ferne —
            // der per-Pixel-Ufer-Fade trägt die Kante, kein Makro-Sample nötig = O(1)).
            const ramp = Math.max(0, Math.min(1, 1 - (Math.abs(L - waterLevel) - 0.8) / 2.0));
            aWave.push(wet ? ramp : 0);
            aStreich.push(wet && ramp > 0 ? globalThis.__gelaendeCore.seegangStreich(this._gelaende(), vx, vz) : 1);
            aDepth.push(wet ? F.depth : 0);
            vmap[vi] = id;
            return id;
        };
        for (let ck = 0; ck < N; ck++) {
            for (let ci = 0; ci < N; ci++) {
                const cx = ox + (ci + 0.5) * step;
                const cz = oz + (ck + 0.5) * step;
                const ddx = cx - pm.x,
                    ddz = cz - pm.z;
                if (ddx * ddx + ddz * ddz > outR2) continue; // Kreis-Aussengrenze
                // das LOCH: Zellen im Voxel-Chunk-Ring trägt das ECHTE Wasser (kein Überlapp).
                const ccx = Math.floor(cx / span);
                const ccz = Math.floor(cz / span);
                if (Math.max(Math.abs(ccx - pcx), Math.abs(ccz - pcz)) <= ringR) continue;
                if (!inRegion(cx, cz)) continue; // OOB → Mantel-Ozean-Kulisse deckt
                const L = this._atlasWaterLevelAt(cx, cz, -Infinity, ausK);
                if (!(L > -Infinity) || !Number.isFinite(L)) continue; // trocken
                // EIN VIERECK TRÄGT NUR, WAS BREITER IST ALS DIE ZELLE UND FLACH LIEGT (A226): der Körper (Meer, See) immer; ein Lauf
                // nur, wo er breiter ist als die Zelle und sein Spiegel über ihre Ecken höchstens so fällt wie ein Strom. Bis hier
                // legte jede nasse Mitte ein Viereck von `step`: ein 2 m breiter Bach am Hang wurde 11 m breit, seine nassen Ecken
                // lagen auf dem Spiegel des Laufs ober- und unterhalb — die Fläche stand als Wand vor dem Auge (reise 8 −148: Ecken
                // von 48 bis 158 m, der Boden um 60 m). Den schmalen, steilen Lauf trägt in der Ferne der Boden selbst (der Fern-Ring
                // senkt die Masche um den Anteil des Flusses auf seinen Spiegel, `flussC` · `flussSp` in `_fernRingY`).
                // Band: Rosgen 1994 (Catena 22:169–199, Tab. 2) — C-, E- und F-Läufe, die breiten Ströme der Ebene, fallen < 0,02;
                // A/B (0,02–0,10, Aa+ > 0,10) sind die schmalen, verschnittenen Bergläufe
                if (!(ausK.koerper === L)) {
                    const lauf = this._hydroRiverAt(cx, cz);
                    if (!lauf || !(lauf.breite >= step)) {
                        bodenTraegt++;
                        continue;
                    }
                    let lo = L,
                        hi = L;
                    for (let e = 0; e < 4; e++) {
                        const le = eckSpiegel(ci + (e & 1), ck + (e >> 1));
                        if (le > -Infinity) (le < lo && (lo = le), le > hi && (hi = le));
                    }
                    if (hi - lo > F.stromFall * step * Math.SQRT2) {
                        bodenTraegt++;
                        continue;
                    }
                } else stehend++;
                const v00 = addVert(ci, ck, L);
                const v10 = addVert(ci + 1, ck, L);
                const v01 = addVert(ci, ck + 1, L);
                const v11 = addVert(ci + 1, ck + 1, L);
                indices.push(v00, v10, v01, v11, v01, v10); // -Y-Wicklung (BackSide-Oberseite)
            }
        }
        const oldMesh = m && m.mesh ? m.mesh : null;
        let mesh = null;
        if (indices.length > 0) {
            const geom = new THREE.BufferGeometry();
            const vCount = positions.length / 3;
            geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
            // der VOLLE Material-Vertrag (WebGPU strikt — jedes gelesene Attribut MUSS da sein) aus der EINEN Liste der Wasser-Ecke
            // (gelaende-core `WASSER_ECKE`, A250): der Ring trägt Dünung, Streichlänge, Tiefe, jedes andere Merkmal steht auf seiner
            // Vorgabe — die Gezeit trägt der Ring selbst (`_fernRingWasserNeu` legt je Stufe seine Punkte), kein Vertex hebt sich am Hub
            globalThis.__gelaendeCore.wasserEckeLegen(geom, THREE.Float32BufferAttribute, vCount, { aWave, aStreich, aDepth }, false, "stamm/gelaende-fern.js"); // prettier-ignore
            geom.setIndex(indices);
            mesh = new THREE.Mesh(geom, this._ensureHydroSurfaceMaterial());
            mesh.renderOrder = 1;
            mesh.frustumCulled = false; // der Ring umgibt die Kamera (wie der Mantel)
            mesh.userData.hydroKind = "farWater";
            s.scene.add(mesh); // build-before-dispose: erst das Neue, dann das Alte weg
        }
        if (oldMesh) {
            s.scene.remove(oldMesh);
            this._queueGeometryDispose(oldMesh.geometry);
        }
        s.farWater = {
            mesh,
            anchorX: pm.x,
            anchorZ: pm.z,
            builtRing: ringR,
            builtOutR: outR,
            pegel,
            gezeit,
            quads: indices.length / 6,
            stehend, // die Vierecke der Körper (Meer, See)
            bodenTraegt, // die nassen Zellen, deren schmalen oder steilen Lauf der Boden trägt
            builtMs: +(performance.now() - t0).toFixed(1),
        };
    }

    // DECKT DAS FERN-BLATT DIE ZELLE (erleben.bild.kamera S1, der Leser `_standbildLuecke`)? Es steht im Bild, und die Zelle liegt
    // außerhalb seines Lochs (der Ring um seinen Anker) in seinem Kreis. Eine Frage, kein Bau.
    _fernWasserDeckt(x, z) {
        const m = this.state.farWater;
        if (!m || !m.mesh || !m.mesh.visible || !m.mesh.parent) return false;
        const span = this._voxelChunkConfig(0).span;
        const [dx, dz] = [
            Math.floor(x / span) - Math.floor(m.anchorX / span),
            Math.floor(z / span) - Math.floor(m.anchorZ / span),
        ];
        if (Math.max(Math.abs(dx), Math.abs(dz)) <= m.builtRing) return false;
        return (x - m.anchorX) ** 2 + (z - m.anchorZ) ** 2 <= m.builtOutR * m.builtOutR;
    }

    _disposeFarWaterSheet() {
        const m = this.state.farWater;
        if (!m) return;
        if (m.mesh) {
            if (this.state.scene) this.state.scene.remove(m.mesh);
            this._queueGeometryDispose(m.mesh.geometry);
            // das Material ist das GETEILTE Hydro-Material — NIE mit-disposen.
        }
        this.state.farWater = null;
    }

    // ===== DER FERN-RING (DIE FERNE IST FELD) =====
    // Jenseits des Streaming-Rings zeichnet das EINE Höhen-Gesetz (`_terrainMacroSurfaceY(x, z, false)`)
    // den Horizont als 3 Ring-Schalen: fixe Kosten (3 Draw-Calls, 9216 Vertices). Vertex-XZ auf ein
    // grobes WELT-Gitter gesnappt → beim Re-Zentrieren schwimmen die Höhen nie. Headless AUS; Hook
    // `window.__anazhFernRing` (true/false) für die Linse `diag-fern-ring`.

    // Baut EINMAL die 3 Schalen (192 Winkel × `_fernRingReihen` Reihen je Schale) + das EINE Material (vertexColors,
    // Nebel per Default). Die Höhen füllt `_fernRingRefresh` budgetiert über Frames — bis dahin
    // unsichtbar.
    _fernRingEnsure(playerPos) {
        const st = this.state;
        if (st.fernRing) return st.fernRing;
        if (!st.scene || typeof THREE === "undefined" || !playerPos) return null;
        const F = AnazhRealm.FERN_RING;
        const cfg = this._voxelChunkConfig();
        // Schale 1 beginnt AUSSERHALB des Ziel-Rings (nicht des Boot-Ramp-Ists — nie das nahe Terrain
        // durchschneiden): (target+0.5)·span + randPad. Das 24-m-Snap zieht Punkte ≤ ~17 m einwärts →
        // randPad 40.
        const targetRing = Math.max(1, Math.min(12, st.chunkRingRadius || 4));
        // LOCH-DECKEL: der Ring beginnt DIREKT am Spieler (0.5·span), nicht an der Ziel-Ring-Kante — er
        // deckt jedes ungebaute Chunk-Loch mit wahrem Terrain (sonst scheint die Welt-Wasser-Plane samt
        // Spekular durch); gebaute Chunks decken IHN per Depth. Kein Durchstich: in der Chunk-Ziel-Zone
        // trägt er das VOLLE Gesetz leicht gesenkt (s. _fernRingRefresh, deckZoneRad).
        const innerRand = cfg.span * 0.5;
        const W = F.winkel;
        let off = 0;
        // die Schalen bis zur Kimm (`fernKimmStufe`): braucht das Auge eine, baut der Ring sie alle bis zum Planeten (EIN Neubau
        // auf dem Weg hinauf statt einer je Stufe); sinkt es, bleiben sie — nur ein Neubau am Grund (Form, Sicht) legt sie ab
        const kimmStufe = AnazhRealm.fernKimmStufe(this._fernAugeY()) > 0 ? AnazhRealm.FERN_KIMM.maxStufe : 0;
        const festeSchalen = AnazhRealm.fernRingSchalenFuer(kimmStufe);
        const schalen = festeSchalen.map((s, i) => {
            const inner = i === 0 ? innerRand : festeSchalen[i - 1].aussen;
            const reihen = AnazhRealm._fernRingReihen(inner, s.aussen);
            const q = Math.pow(s.aussen / inner, 1 / (reihen - 1)); // der Reihen-Faktor: Reihe r liegt auf inner·q^r
            const sh = Object.freeze({
                inner,
                aussen: s.aussen,
                snap: s.snap,
                reihen,
                q,
                off,
                per: W * reihen,
                kimm: !!s.kimm,
            });
            off += W * reihen;
            return sh;
        });
        // DIE SCHALEN DER FORMEN (A154: die Gelände-Form wird um ihren Schlot gezeichnet, nicht um das Auge): jede Form des Grunds
        // (gelaende-core `formNormal`, gereicht vom Rufer `_gelaendeFormRufen`) bekommt EINE Schale mehr, deren Anker ihr Schlot ist —
        // dieselben Winkel, die Reihen von der Mitte bis rMax (`_fernRingOrt`), r0 und rMax aus ihrem Gedächtnis. Der Ring um das Auge
        // trug einen Kegel 2,4 km entfernt mit 79 m quer und 238 m längs: ein 130-m-Krater fiel zwischen zwei Ecken. Es zeichnet je Ort
        // die feinere Masche (die Stoffe unten); der Re-Anker rückt sie nie.
        const formen = this._fernRingFormen(playerPos);
        const ringOff = off;
        let budget = F.formReihen;
        for (const form of formen) {
            const r0 = form.gitter.r0, rMax = form.gitter.rMax; // prettier-ignore
            const q0 = 1 + (F.seite * 2 * Math.PI) / W;
            const reihen = Math.min(budget, Math.ceil(Math.log(rMax / r0 + 1) / Math.log(q0)) + 1);
            if (reihen < 8) break;
            budget -= reihen;
            const q = Math.pow(rMax / r0 + 1, 1 / (reihen - 1));
            schalen.push(Object.freeze({ form: true, ax: form.x, az: form.z, quelle: form.quelle, r0, inner: 0, aussen: rMax, snap: 0, reihen, q, off, per: W * reihen })); // prettier-ignore
            off += W * reihen;
        }
        const ringN = festeSchalen.length;
        // DER NERV DER FORM-SCHALE (A154): jede Form im Blick trägt eine Schale, die an ihrem Schlot feiner zeichnet als der Ring
        // dort — sonst fiele ihr Krater still zwischen zwei Ecken des Rings (Vulkan B: 130 m Krater, Ring 79 × 238 m)
        for (const form of formen) {
            const sh = schalen.find((s) => s.form && s.ax === form.x && s.az === form.z) || null;
            const grund = AnazhRealm._fernFormSchaleGrund(form, sh, Math.hypot(form.x - playerPos.x, form.z - playerPos.z), innerRand); // prettier-ignore
            if (grund) this._bruchMelden(`HORIZONT: die Gelände-Form bei ${form.x.toFixed(0)},${form.z.toFixed(0)} ${grund} · Täter: stamm/gelaende-fern.js (die Schalen der Formen)`, new Error("form-schale")); // prettier-ignore
        }
        // DER BODEN-STOFF DES CHUNKS (K16, die Naht) — dieselbe
        // Fabrik (`_buildToonNodeMaterial`) mit denselben Gesetzen: die Vertex-Farbe (`_bodenFarbeAt`) durch die Wege-Karte
        // (`_wegeBodenFarbe`) und die Geologie (`_terrainGeologyAlbedo`: Fels am Hang, der Wiesen-Grund, Moos), die geflattete
        // Licht-Normale und die Substanz-Antwort. Bis K16 trug der Ring einen eigenen Standard-Stoff aus der rohen Vertex-Farbe:
        // der gebaute Boden stand als Quadrat mit Farbsprung auf ihm (Wiesen-Grün im Chunk, Erde im Ring). Was der Ring nicht
        // hat, trägt er nicht: keine Himmels-Sicht (er liegt unter dem Himmel, aHimmel 1), kein Geomorph. Über dem Boden das
        // Kronendach aus der EINEN Mischung des Boden-Stoffs (`_fernKroneNahMisch`: wo kein echter Wald zeichnet, Laub-Radius
        // vom Spieler, Karten-Sicht vom Auge) — der Ring reicht seine Ecken-Krone (aKrone, dieselben Teile `_fernFarbeTeile`)
        // für den Ort jenseits der Karte über dem Chunk-Quadrat. Bis zur Integration 12.10. wog der Ring sein Dach selbst ab
        // dem Karten-Horizont (`SCATTER.outerM`) und der Chunk-Boden seins ab dem Laub-Radius: zwei Quellen für eine Grenze.
        // fog default AN, DoubleSide (die Kamera darf unter den Saum tauchen). Ohne TSL oder Saison-Uniform bricht er laut.
        const TSL = THREE.TSL;
        const su = this._ensureSeasonUniforms();
        if (!TSL || !su || typeof THREE.MeshStandardNodeMaterial !== "function")
            throw new Error("Fern-Ring: der Stoff braucht TSL und die Saison-Uniform (uSeasonMul)");
        // ZWEI STOFFE AUS DER EINEN FABRIK, DIE KOSTEN AN DER NAHT (K16, Prüfung Runde 3): der freie Stoff (ohne Maske und Weiche)
        // trägt die Schalen 1 und 2 und die freien Dreiecke der Schale 0; der Naht-Stoff (maskNode + die Weiche im depthNode) nur
        // die Dreiecke der Schale 0, die das Gebaute oder seine Bänder berühren (`_fernRingTeilung`). Eine Tiefe aus dem
        // Fragment kostet jedes Fragment, das sie schreibt, den frühen Tiefentest und die Tiefen-Kompression: auf dem EINEN Stoff
        // aller drei Schalen lag sie auf jedem Fragment des Rings (Radeon 890M gpu-bank ABAB +1,28 ms je Frame).
        // der Anker des Rings (die Weiche liest den Durchmesser der Masche an ihrem Radius); der Re-Anker (`_tickFernRing`) setzt ihn
        const uAnker = TSL.uniform(
            new THREE.Vector2(
                Math.round(playerPos.x / F.anchorQuant) * F.anchorQuant,
                Math.round(playerPos.z / F.anchorQuant) * F.anchorQuant
            )
        );
        // DIE MASCHE AM ORT (m): der Durchmesser einer Masche an ihrem Radius (`_fernRingMascheJeM` + Snap) — die Normale des
        // Gesetzes (`fernNeigung`), die Weiche und der Boden des Schattens lesen sie
        const masche = TSL.length(TSL.positionWorld.xz.sub(uAnker))
            .mul(AnazhRealm._fernRingMascheJeM())
            .add(schalen[0].snap * Math.SQRT2);
        // DER TREFFER DES BLICKS AUF DEM GESETZ (ferne.K4, w25-ferne-licht-4): der Schatten, der Grat-Himmel und die Normale des
        // Rings lesen den Punkt, an dem der Strahl des Auges das Gesetz trifft (`_horizontBoden`), nie die Sehne der Masche
        const treffer = this._horizontBoden(TSL.positionWorld, masche);
        const stoff = (m = masche, t = treffer) =>
            this._buildToonNodeMaterial({
                vertexColors: true,
                side: THREE.DoubleSide,
                wegeKarte: true,
                kroneVertex: TSL.attribute("aKrone", "vec4"),
                // das Jahr der Ecken-Krone (w21-laub-jahr-fern): ihr Laub werfender Anteil und ihre kahle Krone
                jahrVertex: {
                    laub: TSL.attribute("aLaub", "vec4"),
                    kahl: TSL.attribute("aKahl", "vec3"),
                    herbst: TSL.attribute("aHerbst", "vec3"), // das Laub im Herbst seiner Art (jahreslauf#2)
                },
                wasserVertex: TSL.attribute("aNass", "float"),
                dachVertex: TSL.attribute("aDach", "float"),
                // der Schnee des Punkts als Wert (schnee4): Zunge und freier Grund, das Band der Welt legt ihn darüber
                schneeVertex: TSL.attribute("aSchnee", "vec2"),
                // der Acker je Zelge (S10): der Tag der Welt über dem Jahresmittel, wie der nahe Acker (`_zelgenTakt`)
                zelgeVertex: TSL.attribute("aZelge", "vec3"),
                fernNeigung: m,
                fernOrt: t,
            });
        const material = stoff();
        const stoffNaht = stoff();
        material.name = "horizont";
        stoffNaht.name = "horizont-naht";
        if (!material || !material.colorNode || !stoffNaht || !stoffNaht.colorNode)
            throw new Error("Fern-Ring: der Boden-Stoff des Chunks entstand nicht");
        // Die Fabrik schluckt Fehler ihres Albedo-Zweigs still — der Ring prüft seinen Wasser-Anteil selbst (K16, laut).
        if (!material.emissiveNode || !stoffNaht.emissiveNode)
            throw new Error("Fern-Ring: der Blick des Wassers (aNass, `_fernWasserBlickNode`) fehlt im Ring-Stoff");
        // DIE BAU-ZONE (K16, die Naht): so weit vom Anker kann ein gebauter Chunk stehen — die Ziel-Zone ist ein Quadrat um den
        // SPIELER (die Ecke × √2), der Spieler wandert bis `reanchorDist` vom Anker, und die Naht draußen ist eine Reihe weiter
        // (Reihen-Faktor). Hier trägt jeder Punkt auch das volle Gesetz (`vollY`), die Deck-Wache geht sie ganz.
        const bauZoneRad = Math.min(
            schalen[0].aussen,
            ((targetRing + 0.5) * cfg.span * Math.SQRT2 + F.reanchorDist) * (1 + (F.seite * 2 * Math.PI) / W)
        );
        // DER RING WEICHT DEM GEBAUTEN (K16, die Naht): wo ein gezeichneter Chunk steht (`_chunkGezeichnet`), verwirft der Ring
        // sein Fragment (`maskNode`) — die Masken-Karte trägt je Chunk der Bau-Zone ein Texel um den Anker, `_fernRingMaske`
        // schreibt sie, sobald sich der gezeichnete Bestand ändert. Bis 12.10. tauchte der Ring dort 2 m (an der Naht 0,2 m)
        // unter das Gesetz, und das Gebaute deckte ihn per Tiefe: über jeder Höhlen-Mündung (der gebaute Boden 10–62 m unter dem
        // Gesetz) stand er als glatte Platte mit Sägezahn-Kante (Bild platte-ring-an/-aus, K16-nb3), und an der Naht stach
        // seine Sehne durch den Chunk (gate:fern-ring Band 9, voller 5 × 5-Satz 2,79 %).
        // DIE MASKE IST EINE SCHICHT DER FERN-KARTE (`_fernKroneNahEnsure`, Schicht 1 neben der Krone des nahen Bodens): EIN
        // Sampler für beide — als eigene Textur trug der Naht-Stoff mit dem Wurf des Feuers 17 Sampler-Einheiten > 16, und der
        // WebGL2-Rückfall linkte ihn nie (gate:webgl-probe W6). `maskeDaten` bleibt die CPU-Wahrheit (n × n, R = gebaut,
        // G = Kante × 10); die Schicht trägt sie im Raster der Karte, die Kante im Alpha (`_fernRingMaskeHoch`).
        const maskeN = 2 * Math.ceil(bauZoneRad / cfg.span) + 3;
        const fernKarte = this._fernKroneNahEnsure();
        if (maskeN > fernKarte.N)
            throw new Error(`Fern-Ring: die Maske (${maskeN}²) passt nicht in die Fern-Karte (${fernKarte.N}²)`);
        const maskeDaten = new Uint8Array(maskeN * maskeN * 4);
        const uMaskeZelle0 = TSL.uniform(new THREE.Vector2(0, 0)); // die Chunk-Zelle des Texels (0, 0)
        // DIE HEIMAT DER RING-WERTE (Pflicht-Paar der Diät, E1): Masken-Zelle und Anker gelten jeder Masche des Rings gleich und
        // wechseln mit Maske und Re-Anker — geteilt lädt sie EIN Render statt jeder Masche.
        this._uniformHeimatTeilen({ uMaskeZelle0, uAnker });
        // DER SCHATTEN LIEST DEN BODEN DES GESETZES (ferne.K4): der Ring IST das Gesetz, seine Masche nähert es nur — jenseits
        // der Gitter-Zelle der Horizont-Karte (`_horizontBoden`, die Masche aus dem Radius wie die Weiche unten) prüft er die
        // Schatten-Höhe am Boden des Gitters, aus dem die Karte sie rechnet, nie an seiner Sehne (bei 4–7 km ±50 m daneben).
        material.receivedShadowPositionNode = treffer;
        stoffNaht.receivedShadowPositionNode = treffer;
        // JE ORT DIE FEINERE MASCHE (A154): die Schale einer Form trägt am Radius r vom Schlot die Masche (r + r0)·je m, der Ring
        // |Ort − Anker|·je m + Snap. Die Form zeichnet, wo sie feiner ist als der Ring und jede andere Form, jenseits der Bau-Zone
        // (dort trägt das Gebaute); der Ring weicht ihr erst, wo sie um ein Sechstel feiner ist und eine Masche innerhalb ihres
        // Rands — das Band dazwischen zeichnen beide (kein Spalt), beide auf demselben Gesetz.
        const dAuge = TSL.length(TSL.positionWorld.xz.sub(uAnker));
        const formMasche = schalen
            .filter((sh) => sh.form)
            .map((sh) => {
                const d = TSL.length(TSL.positionWorld.xz.sub(TSL.vec2(sh.ax, sh.az)));
                return { sh, d, m: d.add(sh.r0).mul(AnazhRealm._fernFormJeM(sh)) };
            });
        let formWeicht = null;
        for (const f of formMasche) {
            const w = f.d
                .lessThan(f.sh.aussen * 0.98)
                .and(f.m.lessThan(masche.mul(0.85)))
                .and(dAuge.greaterThan(bauZoneRad));
            formWeicht = formWeicht ? formWeicht.or(w) : w;
        }
        if (formWeicht) material.maskNode = formWeicht.not();
        const formStoffe = formMasche.map((f, i) => {
            const t = this._horizontBoden(TSL.positionWorld, f.m);
            const s = stoff(f.m, t);
            if (!s || !s.colorNode || !s.emissiveNode)
                throw new Error("Fern-Ring: der Stoff der Form-Schale entstand nicht");
            s.name = "horizont-form";
            s.receivedShadowPositionNode = t;
            let traegt = f.d.lessThan(f.sh.aussen).and(f.m.lessThan(masche)).and(dAuge.greaterThan(bauZoneRad));
            formMasche.forEach((g, j) => {
                if (j !== i) traegt = traegt.and(g.d.lessThan(g.sh.aussen).and(g.m.lessThan(f.m)).not());
            });
            s.maskNode = traegt;
            return s;
        });
        // DIE REGEL (K16, die Naht; der CPU-Spiegel ist `_fernRingRegel`, die Linse misst nach ihm): das Deck eines Chunks
        // deckt nicht seine Zelle. Der Pad-Aufruf (`ox − step`, `dim + 3`, crop 1) behält die Zellen 1 … dim + 1: die erste
        // Vertex-Spalte steht in der ersten Voxel-Spalte der Zelle, die letzte in der des +Nachbarn, und die Glättung (eine
        // Laplace-Runde, λ 0,5) schiebt jeden Vertex um höchstens eine halbe Kante über seine Voxel-Spalte hinaus. Das Deck
        // beginnt also zwischen ox − ½ s und ox + 1½ s und endet zwischen ox + span − ½ s und ox + span + 1½ s. Sicher getragen
        // ist die Zelle ohne diese Bänder; ein Band nur, wenn der Nachbar dort gebaut ist und dieselbe Stufe trägt (dann
        // teilen beide die Vertex-Spalte; über die Stufen-Grenze trägt das Deck nicht sicher — Morph-Kappe, Höhlen-Zweige).
        // Dort verwirft der Ring (2). Im SAUM — den Bändern am Rand des Gebauten, innen wie außen — zeichnet er und WEICHT dem
        // Chunk in die Tiefe (`nahtWeiche`, senkrecht über die Ring-Normale auf den Strahl, gekappt `nahtWeicheMax`): wo das
        // Deck fehlt, trägt der Ring, wo es steht, gewinnt es (1). Die Kante s der Stufe trägt die Karte im Grün-Kanal (× 10).
        // Bis 12.10. verwarf die ganze Zelle: an der −X- und −Z-Kante des Gebauten zeichnete niemand (Prüfung: 47 von 52
        // Punkten 5 cm innen ohne Deck, im Bild eine blaue Linie über die Bau-Kante; die Glättung trug Reste bis 1,9 m innen).
        {
            const zelleF = TSL.floor(TSL.positionWorld.xz.div(cfg.span));
            const lokal = TSL.positionWorld.xz.sub(zelleF.mul(cfg.span));
            const zelle = zelleF.sub(uMaskeZelle0);
            const lies = (dx, dz) => {
                const z = zelle.add(TSL.vec2(dx, dz));
                const drin = z.x
                    .greaterThanEqual(0)
                    .and(z.y.greaterThanEqual(0))
                    .and(z.x.lessThan(maskeN))
                    .and(z.y.lessThan(maskeN));
                // die Mitte des Texels (das Gewicht der linearen Filterung liegt dort ganz auf ihm), Stufe 0
                const uv = TSL.clamp(z, TSL.vec2(0), TSL.vec2(maskeN - 1))
                    .add(0.5)
                    .div(fernKarte.N);
                const t = TSL.texture(fernKarte.tex, uv).depth(TSL.int(1)).level(TSL.float(0));
                const b = drin.and(t.x.greaterThan(0.5));
                return { b, s: TSL.select(b, t.w.mul(25.5), TSL.float(0)), t };
            };
            const T00 = lies(0, 0);
            // DIE GLEICHE NACHBARSCHAFT LIEST NUR SICH (Andersson 2007: ein Leser, dessen Ergebnis der Bildpunkt nicht ändert, wird
            // nicht gelesen): trägt der Texel im Grün `gleich` (seine 3 × 3 Zellen gleich gebaut, gleiche Kante — `_fernRingMaskeHoch`),
            // ist das Band ohne Wirkung — sicher = gebaut, kein Saum. Nur am Rand des Gebauten liest der Zweig die acht Nachbarn
            // (unbedingt 9 → 1 Abtastung im ganzen Ring). Vor dem Zweig stehen Zelle, Lage und die Mitte (die zweite Falle an `_zweigTSL`).
            const gleich = T00.t.y.greaterThan(0.5);
            const rand = AnazhRealm._zweig4TSL(TSL)(
                (() => {
                    const N = { "0,0": T00 };
                    let w = T00.s;
                    for (let dx = -1; dx <= 1; dx++)
                        for (let dz = -1; dz <= 1; dz++) {
                            if (dx === 0 && dz === 0) continue;
                            N[`${dx},${dz}`] = lies(dx, dz);
                            w = TSL.max(w, N[`${dx},${dz}`].s);
                        }
                    // je Achse das untere Band (bis 1½ s) und das obere (ab span − ½ s)
                    const untenX = lokal.x.lessThan(w.mul(1.5));
                    const untenZ = lokal.y.lessThan(w.mul(1.5));
                    const nahX = untenX.or(lokal.x.greaterThan(TSL.float(cfg.span).sub(w.mul(0.5))));
                    const nahZ = untenZ.or(lokal.y.greaterThan(TSL.float(cfg.span).sub(w.mul(0.5))));
                    const wahl = (a, b, c) => ({ b: TSL.select(a, b.b, c.b), s: TSL.select(a, b.s, c.s) });
                    const TX = wahl(untenX, N["-1,0"], N["1,0"]);
                    const TZ = wahl(untenZ, N["0,-1"], N["0,1"]);
                    const TXZ = wahl(untenX, wahl(untenZ, N["-1,-1"], N["-1,1"]), wahl(untenZ, N["1,-1"], N["1,1"]));
                    const traegt = (T) => T.b.and(T.s.equal(T00.s));
                    const sicherR = T00.b
                        .and(nahX.not().or(traegt(TX)))
                        .and(nahZ.not().or(traegt(TZ)))
                        .and(nahX.and(nahZ).not().or(traegt(TXZ)));
                    const saumR = sicherR
                        .not()
                        .and(T00.b.or(nahX.and(TX.b)).or(nahZ.and(TZ.b)).or(nahX.and(nahZ).and(TXZ.b)));
                    return TSL.vec4(TSL.select(sicherR, 1, 0), TSL.select(saumR, 1, 0), 0, 1);
                })(),
                TSL.select(gleich, 0, 1),
                TSL.vec4(zelle, lokal.x, T00.s)
            ).toVar("nahtRand"); // EIN Wert für Maske und Tiefe: ohne Variable baute jede den Zweig neu (+8 Abtastungen im Zweig)
            const sicher = TSL.select(gleich, T00.b, rand.x.greaterThan(0.5));
            const saum = gleich.not().and(rand.y.greaterThan(0.5));
            stoffNaht.maskNode = formWeicht ? sicher.not().and(formWeicht.not()) : sicher.not();
            // die Weiche: der Strahl bis zur um H gesenkten Ring-Fläche (Normale n, Strahl d: Δt = H·|n_y| / |n·d|). H trägt
            // den Fehler der MASCHE (`_fernRingWeiche`, der CPU-Spiegel): ihre Ecken liegen auf dem Feld, dazwischen
            // interpoliert sie linear — über einer Wand des Feldes (Sockel, Höhlen-Mündung, Kanal) steht sie bis zu ihrer Steigung
            // × ihrem Durchmesser über der Fläche (Band 9 13.10.: die Masche 516…528 m über einer 15-m-Wand stand 7,6 m über dem
            // Deck, die feste Weiche 6 m schnitt ein). H·|n_y| = max(nahtWeiche·|n_y|, |n_xz|·Durchmesser).
            const pv = TSL.positionView;
            const lang = pv.length();
            const nW = TSL.normalWorldGeometry;
            const dW = TSL.normalize(TSL.positionWorld.sub(TSL.cameraPosition));
            const hNy = TSL.max(TSL.float(F.nahtWeiche).mul(TSL.abs(nW.y)), TSL.length(nW.xz).mul(masche));
            const dt = TSL.min(hNy.div(TSL.max(TSL.abs(TSL.dot(nW, dW)), 1e-3)), TSL.float(F.nahtWeicheMax));
            const vz = TSL.select(saum, pv.z.mul(lang.add(dt).div(lang)), pv.z);
            stoffNaht.depthNode = TSL.viewZToPerspectiveDepth(vz, TSL.cameraNear, TSL.cameraFar);
        }
        const meshes = [];
        const geos = [];
        const zeichne = (geo, stoffZ) => {
            const mesh = new THREE.Mesh(geo, stoffZ);
            mesh.frustumCulled = false; // der Ring umgibt die Kamera ringsum
            mesh.userData.zeichenSchicht = "fern"; // hinter dem Boden, vor dem Himmel (die Zeichen-Reihe `_zeichenRang`, T3)
            mesh.castShadow = false;
            // er empfängt (D3): jenseits der Kaskaden trägt sein Boden-Stoff die Horizont-Karte (`_horizontSicht`)
            mesh.receiveShadow = true;
            // DER RING IST SEIN EIGENER GAST DES BILDS (w28-programm-vor-bild): bis sein erster Höhen-Refresh durch ist, nimmt er
            // keinen Raum (Maßstab 0, `_gastOhneRaum`) und trägt die Prägung — die Erst-Zeichnung baut Knoten und Pipelines seiner
            // zwei Stoffe unter dem Ladeschirm ohne Draw, während der Fern-Faden seine Höhen rechnet (`_fernRingRefresh` nimmt
            // sie ihm, sobald er steht). Bis hier hing er unsichtbar in der Szene, und sein Programm begann erst mit den Daten.
            mesh.__vorbauGast = "bild";
            mesh.matrix.makeScale(0, 0, 0);
            mesh.matrixWorldNeedsUpdate = true;
            mesh.matrixAutoUpdate = false; // Vertex-XZ sind absolute Welt-Koordinaten
            mesh.userData.inventar = "fern-ring"; // Identitäts-Stempel (H3-Familie)
            st.scene.add(mesh);
            // DER MASSSTAB 0 GILT SOFORT (wie `_vorbauGast`): ein neues Mesh trägt die Welt-Matrix 1, bis die Szene es zieht — ein
            // Pass davor sah den Gast mit Raum (Meister 4496 10.12. 00:44, GAST MIT RAUM am Horizont nach 61082fa7ca)
            mesh.updateMatrixWorld(true);
            meshes.push(mesh);
            return mesh;
        };
        for (let s = 0; s < schalen.length; s++) {
            const per = schalen[s].per;
            // Das Index-Muster der Schale (Wicklung: Normalen zeigen nach +Y).
            const indices = [];
            for (let r = 0; r < schalen[s].reihen - 1; r++) {
                for (let a = 0; a < W; a++) {
                    const a2 = (a + 1) % W;
                    const v00 = r * W + a;
                    const v01 = r * W + a2;
                    const v10 = (r + 1) * W + a;
                    const v11 = (r + 1) * W + a2;
                    indices.push(v00, v01, v10, v01, v11, v10);
                }
            }
            const geo = new THREE.BufferGeometry();
            geo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(per * 3), 3));
            geo.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(per * 3), 3));
            // DIE ZEILE DER ECKE IST EIN PUFFER (bewohner3, der Bild-Satz der Ferne): Krone, Jahr (Laub, kahle Krone, Herbst), Wasser
            // und Dach einer Ecke liegen verschränkt in EINEM Puffer (`FERN_RING_ZEILE`, 18 Floats) — WebGPU zieht je Pipeline höchstens
            // maxVertexBuffers = 8 Puffer (W3C WebGPU, GPUSupportedLimits, Default 8), und das Jahr der Ferne trug mit aHerbst
            // (43be0395) 9 eigene: die Pipeline des Rings wurde abgewiesen („Vertex buffer count (9) exceeds the maximum (8)“), der
            // Fern-Ring zeichnete an keinem Gerät (Meister-Welt 4496, 4 Render-Objekte, Stoff und Naht). Jetzt 4: Lage, Farbe,
            // Normale, Zeile.
            const Z = AnazhRealm.FERN_RING_ZEILE;
            const zeile = new THREE.InterleavedBuffer(new Float32Array(per * Z.stride), Z.stride);
            for (const [k, [n, ab]] of Object.entries(Z.felder))
                geo.setAttribute(k, new THREE.InterleavedBufferAttribute(zeile, n, ab));
            geo.setAttribute("normal", new THREE.Float32BufferAttribute(new Float32Array(per * 3), 3));
            geo.setIndex(indices);
            geos.push(geo);
            if (s > 0) zeichne(geo, schalen[s].form ? formStoffe[s - ringN] : material);
        }
        // DIE SCHALE 0 IN ZWEI TEILEN (`_fernRingTeilung`): ihr Träger (`geos[0]`, das volle Index-Muster — Normalen und Linsen
        // lesen ihn, gezeichnet wird er nie) und zwei Teil-Geometrien über DENSELBEN Attributen, je mit eigenem Index fester
        // Länge (ein Puffer je Teil für jeden Stand) und dem Zeichen-Bereich ihrer Dreiecke (die Rest-Plätze zeichnen nie). Bis
        // die Maske trägt, ist alles frei.
        const voll0 = geos[0].index.array;
        const teil = (index) => {
            const g = new THREE.BufferGeometry();
            for (const k of ["position", "color", "normal", ...Object.keys(AnazhRealm.FERN_RING_ZEILE.felder)])
                g.setAttribute(k, geos[0].attributes[k]);
            g.setIndex(new THREE.BufferAttribute(index, 1));
            return g;
        };
        const frei0 = zeichne(teil(voll0.slice()), material);
        const naht0 = zeichne(teil(new voll0.constructor(voll0.length)), stoffNaht);
        naht0.geometry.setDrawRange(0, 0);
        // DIE ZONE DER DECK-WACHE (`_fernRingDeckWache`): die inneren Reihen der Schale 0 bis zur Bau-Zone — der Ring kennt sie
        // mit seinen Schalen, die Wache liest sie (bis fall-waechter-zeit rechnete die Wache sie bei ihrem ersten Gang)
        let zoneReihen = 0;
        const sh0 = schalen[0];
        while (
            zoneReihen < sh0.reihen &&
            sh0.inner * Math.pow(sh0.aussen / sh0.inner, zoneReihen / (sh0.reihen - 1)) <= bauZoneRad
        )
            zoneReihen++;
        st.fernRing = {
            meshes, // die gezeichneten: Schale 1, Schale 2, Schale 0 frei, Schale 0 Naht
            geos, // je Schale die volle Geometrie (Schreiber, Normalen, Linsen)
            stoffe: { frei: material, naht: stoffNaht, formen: formStoffe },
            // die Formen, um die er gebaut ist (`_fernRingFormSchluessel`): wechselt der Grund eine, baut `_tickFernRing` neu;
            // die Ecken davor gehören dem Ring um das Auge (der Re-Anker bestellt nur sie neu)
            formSchluessel: AnazhRealm._fernRingFormSchluessel(formen),
            kimmStufe, // die Schalen bis zur Kimm (`fernKimmStufe`): steigt das Auge darüber, baut `_tickFernRing` neu
            ringVerts: ringOff,
            formSteht: false, // die Form-Schalen tragen ihr Gesetz (`_fernRingNeuBestellen`, `_fernFormErben`)
            // DIE TEILUNG DER SCHALE 0 (`_fernRingTeilung`): je Dreieck 0 frei · 1 Naht · 2 sicher getragen (kein Index)
            teilung: {
                frei: frei0.geometry,
                naht: naht0.geometry,
                klasse: new Uint8Array(voll0.length / 3),
                n: [voll0.length / 3, 0, 0],
                schluessel: "",
            },
            xzGen: 0, // wandert eine Ecke der Schale 0 (Anker), teilt sie neu
            schalen,
            // der Anker folgt dem Spieler QUANTISIERT (kein Höhen-Schwimmen):
            anchorX: Math.round(playerPos.x / F.anchorQuant) * F.anchorQuant,
            anchorZ: Math.round(playerPos.z / F.anchorQuant) * F.anchorQuant,
            builtRing: targetRing, // Sicht-Regler-Wechsel → Neubau (Deck-Zone folgt)
            // Bis zu diesem Radius (Chunk-Ziel-Zone + Blende) tragen die Schale-0-Reihen das VOLLE Gesetz
            // leicht gesenkt → wahres Terrain deckt jedes Chunk-Loch (s. _fernRingRefresh).
            deckZoneRad: (targetRing + 0.5) * cfg.span,
            bauZoneRad, // die Bau-Zone (oben)
            zoneVerts: zoneReihen * F.winkel, // die Ecken der Zone (Index-Folge, nah zuerst): 0 … zoneVerts − 1
            // die Masken-Karte des Gebauten (`maskNode`, `_fernRingMaske`): je Texel 255 = ein gezeichneter Chunk
            maske: { daten: maskeDaten, n: maskeN, uZelle0: uMaskeZelle0, schluessel: "" },
            uAnker, // der Anker im Stoff der Naht (die Weiche, `_fernRingWeiche`)
            vollY: new Float32Array(off).fill(NaN),
            // die Fläche des FELDES am Rand der Naht (`_fernRingFeldY`): NaN = noch nicht gemessen
            feldY: new Float32Array(off).fill(NaN),
            cursor: 0, // der budgetierte Höhen-Refresh beginnt am Vertex 0
            _bestelltT: performance.now(), // seit wann er wächst (der Halter des Horizonts, `_horizontHalter`)
            totalVerts: off,
            // DAS GESETZ JE PUNKT AUS DEM FERN-FADEN (B2, `_fernRingEinhaengen`): die Höhe (in der Bau-Zone deck-gemischt), der
            // Schutt, Fläche und Spiegel des Bodens, der Fluss der Masche (Anteil, Spiegel) und die acht Teile der Farbe
            law: new Float64Array(off),
            schutt: new Float32Array(off),
            nassY: new Float64Array(off),
            // DIE GEZEIT IM RING (planet.wasser.gezeiten): je Punkt die Teile seines Spiegels (gelaende-core `spiegelTeile`, der
            // Faden rechnet sie) und ob sie die Gezeit tragen (`spiegelMitGezeit`) — `_fernRingY` setzt sie zur Stufe zusammen,
            // `_fernRingWasserNeu` legt die Punkte der Gezeit bei jedem Wechsel der Stufe neu
            spiegelTeile: new Float64Array(off * globalThis.__gelaendeCore.SPIEGEL_TEILE),
            gezeitPunkt: new Uint8Array(off),
            wasserLauf: null, // der Lauf des Neulegens unter der Frist des Horizonts (`_fernRingWasserNeu`)
            flussC: new Float64Array(off),
            flussSp: new Float64Array(off),
            teile: new Float32Array(off * 8).fill(NaN),
            // die Teile des Jahrs je Punkt (w21-laub-jahr-fern, `_fernRingSchreibe`; phyto-core `kroneJahrTeile`)
            jahr: new Float32Array(off * globalThis.__phytoCore.KRONE_JAHR.teile),
            // der Schnee je Punkt als Wert (schnee4, der Fern-Faden `fernFarbeTeile` `schnee`): die Zunge der Grenze, der freie Grund
            schnee: new Float32Array(off * 2),
            // der Acker je Zelge als Wert (S10, `fernFarbeTeile` `zelge`): der Stoff legt den Tag der Welt darüber
            zelge: new Float32Array(off * 3),
            krone: new Float64Array(off).fill(-Infinity), // die Krone der Füll-Edits in der Masche (`fernKrone`, bauen.K4)
            dach: new Float64Array(off), // das Dach des Walds je Punkt (B6: die Höhe des Walds im Blick, der Fern-Faden)
            dachFenster: [-Infinity, Infinity], // das Fenster des Auges, in dem jedes Dach am Schirm ≤ 1 px wandert (`_fernDachAuge`)
            nass: new Uint8Array(off), // je Punkt: trägt der Boden dort Wasser
            // die Bestellung: der nächste Index (`auftrag`), die Scheiben im Flug, die Antworten vor dem Einhängen
            auftrag: 0,
            flug: 0,
            einhaengen: [],
            verloren: [], // Scheiben, deren Auftrag brach: der nächste Takt bestellt sie zuerst nach (`_fernRingRefresh`)
            // DER EDIT-STAND DES RINGS (bauen.K4): der Faden rechnet jede Bestellung mit den Edits, die vor ihr reisten — die
            // Edit-Wache bestellt nur die Ecken um die späteren nach (`_fernRingUmEdits`); ihre Antworten hängt `nachEdit` ein
            // (`_fernRingPunkteBestellen`). Die Schneegrenze bestellt nichts: sie ist ein Wert des Stoffs (`aSchnee`, schnee4)
            feldEdits: st.worldMeta && st.worldMeta.voxelEdits,
            feldEditsN: (st.worldMeta && st.worldMeta.voxelEdits && st.worldMeta.voxelEdits.length) | 0,
            feldEin:
                st.worldMeta && st.worldMeta.voxelEdits && st.worldMeta.voxelEdits.einLog
                    ? st.worldMeta.voxelEdits.einLog.length
                    : 0, // die Einreihungen, die der Ring kannte (mp-folge)
            nachEdit: [],
            editFlug: 0, // die Punkt-Bestellungen im Flug (`_fernRingPunkteBestellen`: Edits)
            refreshed: 0, // eingehängte Punkte (Linse)
            ready: false,
        };
        // die Schicht der Maske trägt ab jetzt diesen Ring (leer, bis `_fernRingMaske` das Gebaute schreibt)
        this._fernRingMaskeHoch(st.fernRing);
        return st.fernRing;
    }

    // DIE MASKE IN DIE FERN-KARTE (Schicht 1): die CPU-Wahrheit `maske.daten` (n × n) im Raster der Karte — R gebaut, die Kante
    // im Alpha (die Karte ist sRGB-kodiert, ihr Alpha linear; R trägt nur 0 und 255). EIN Upload der Schicht.
    _fernRingMaskeHoch(fr) {
        const M = fr.maske;
        const k = this._fernKroneNahEnsure();
        const S = k.maske;
        S.fill(0);
        // G = gleich: die 3 × 3 Zellen (jenseits der Maske ungebaut) sind gleich gebaut und tragen dieselbe Kante — dort liest der
        // Naht-Stoff keinen Nachbarn (`_fernRingStoffe`, der Zweig `rand`); 255 und 0 überstehen die sRGB-Kodierung genau
        const zelle = (a, b) => {
            if (a < 0 || b < 0 || a >= M.n || b >= M.n) return -1;
            const q = (b * M.n + a) * 4;
            return M.daten[q] > 127 ? M.daten[q + 1] : -1;
        };
        for (let b = 0; b < M.n; b++)
            for (let a = 0; a < M.n; a++) {
                const q = (b * M.n + a) * 4;
                const z = (b * k.N + a) * 4;
                S[z] = M.daten[q];
                S[z + 3] = M.daten[q + 1];
                const mitte = zelle(a, b);
                let gleich = true;
                for (let db = -1; db <= 1 && gleich; db++)
                    for (let da = -1; da <= 1 && gleich; da++) gleich = zelle(a + da, b + db) === mitte;
                S[z + 1] = gleich ? 255 : 0;
            }
        k.tex.addLayerUpdate(1);
        k.tex.needsUpdate = true;
    }

    // ===== DIE KAMM-KRONE (ferne.K3, w10-ferne) =====
    // Der Wald der Ferne trägt seinen Umriss: die Bäume DESSELBEN Bestands (phyto-core `forestKammKronen` über `planForestCell`
    // und `forestStehende`), deren Krone über den Kamm in den Himmel ragt, gerechnet im Feld-Faden (`kammKrone`, nach dem
    // ersten Weltbild, je Anker des Rings) und gezeichnet als EIN Netz (EIN Befehl): je Baum der Umriss seiner Krone — die
    // Laub-Krone eine Ellipse über [Ansatz, Wipfel] mit dem Radius T des Plans, die Nadel-Krone ein Kegel —, dem Anker
    // zugewandt, in der Studio-Laubfarbe seiner Art × der Selbstbeschattung der Krone × der Saison (dieselben Zahlen wie das
    // Kronendach des Rings, `_fernFarbeTeile`). Bis w10 stand der Wald jenseits der Karte (384 m) nur als Farbe auf dem Ring:
    // der Kamm war die glatte Linie des Gesetzes (Radeon 2674ff9a: Kohärenz 0,8669, Schwankung 1,51 m, Relief −2 m).
    // Kosten an Schirm + Änderung (Gebot 7): nur die Kronen, die den Umriss tragen, neu nur mit dem Anker; vor dem Bild nie.
    // Ring-Besitz: der Takt in `_tickFernRing`, der Abschied in `_fernRingDispose`.

    // Der Auftrag an den Faden (auch die Linse `diag-kamm-krone` rechnet mit ihm): der Anker, die Augen, das Band, der Same
    // und der Stand des Walds, die Auto-Arten des Buchs und die Krone jeder Art. `fenster` überschreibt (azVon/azBis).
    _kammKroneAuftrag(ax, az, augeY, fenster) {
        const K = AnazhRealm.KAMM_KRONE;
        return Object.assign(
            {
                ax,
                az,
                augeY,
                dVon: AnazhRealm.SCATTER.outerM,
                dBis: K.dBis,
                azN: K.azN,
                marsch: K.marsch,
                hMax: K.hMax,
                tiefeM: K.tiefeM,
                saumM: K.saumM,
                seedInt: this._forestSeedInt(),
                stand: this._waldStandSchluessel(),
                extras: this._forestExtraSpecies(),
                arten: this._kammKroneArten(),
            },
            fenster || null
        );
    }

    // DIE KRONE JEDER ART des Walds (Host-Namen der Kronen-Tafel `FOREST.crown`, dazu die Auto-Arten des Buchs): die
    // Wipfel-Höhe der Größe 1 (`hoeheM` des Phänotyps, das Welt-Maß K20), der Kronen-Ansatz als Anteil der Höhe — der
    // Laubbaum im Bestand trägt seine Krone über BESTAND.krone (der Hub des Schafts, T2), sonst `crownBase` des Phänotyps —
    // und ob sie eine Nadel-Krone ist. Eine Art ohne Welt-Maß trägt keine Kamm-Krone (sie fehlt der Tafel).
    _kammKroneArten() {
        const pc = globalThis.__phytoCore;
        const B = pc.BESTAND;
        const out = {};
        const arten = new Set(Object.keys(AnazhRealm.FOREST.crown));
        for (const x of this._forestExtraSpecies() || []) if (x && x.name) arten.add(x.name);
        for (const sp of arten) {
            const a = this._phytoArt(sp);
            const d = a && pc.artPhaenotyp(a.rec.s, a.rec);
            if (!d || !(d.hoeheM > 0) || d.kind !== "tree") continue;
            const bestand = pc.bestandArt(d);
            out[sp] = { h: d.hoeheM, ansatz: bestand ? 1 - B.krone : d.crownBase || 0, nadel: !!d.conifer };
        }
        return out;
    }

    // DER TAKT (Ring-Besitz): nach dem ersten Weltbild bestellt er die Kamm-Krone je Anker des Rings in `sektoren` Sektoren beim
    // Kamm-Faden (`_fernAuftrag("kamm")`, ein eigener Faden: nie hinter Ring, Feld und Horizont), EINEN zur Zeit, den des Blicks
    // zuerst, dann nach Winkel-Abstand; jede Antwort baut das EINE Netz aus allen Sektoren des Ankers neu (`_kammKroneBau`). Ein
    // neuer Anker verwirft den alten Stand (das Gedächtnis des Plans im Faden trägt die Zellen weiter). Die Saison färbt nach.
    _kammKroneTakt(fr) {
        const st = this.state;
        let kk = st.kammKrone;
        if (!kk)
            kk = st.kammKrone = {
                mesh: null,
                stoff: null,
                anker: null,
                sektoren: null,
                flug: false,
                gen: 0,
                saison: null,
                laub: null,
                gast: null, // der Gast der Ankunft (`_kammKroneVorbau`); false: er ging
            };
        this._kammKroneVorbau(kk);
        if (kk.mesh) this._kammKroneSaison(kk);
        if (kk.flug || !st._weltbildDa || !fr.ready) return;
        const K = AnazhRealm.KAMM_KRONE;
        // DER ANKER IST AUCH DIE HÖHE DES AUGES (B5): steigt oder sinkt die Kamera um ein Quantum des Ankers (`anchorQuant`, dasselbe
        // Maß, um das sie seitwärts den Ring neu legt), fragt der Umriss neu — er gilt dem Blick, der ihn sieht
        const augeY = this._fernAugeY();
        const q = AnazhRealm.FERN_RING.anchorQuant;
        if (
            !kk.anker ||
            kk.anker[0] !== fr.anchorX ||
            kk.anker[1] !== fr.anchorZ ||
            Math.abs(augeY - kk.anker[2]) > q
        ) {
            kk.anker = [fr.anchorX, fr.anchorZ, augeY];
            kk.sektoren = new Array(K.sektoren).fill(null);
        }
        // der nächste Sektor: der offene mit dem kleinsten Winkel zum Blick der Kamera
        const cam = st.camera;
        let blick = 0;
        if (cam) {
            const e = cam.matrixWorld.elements;
            blick = Math.atan2(-e[8], -e[10]);
        }
        const breite = (2 * Math.PI) / K.sektoren;
        let wahl = -1;
        let best = Infinity;
        for (let i = 0; i < K.sektoren; i++) {
            if (kk.sektoren[i]) continue;
            let d = (i + 0.5) * breite - blick;
            d = Math.abs(d - 2 * Math.PI * Math.round(d / (2 * Math.PI)));
            if (d < best) [best, wahl] = [d, i];
        }
        if (wahl < 0) return;
        const anker = kk.anker;
        const gen = kk.gen;
        const fenster = { azVon: wahl * breite, azBis: (wahl + 1) * breite, azN: Math.round(K.azN / K.sektoren) };
        kk.flug = true;
        this._fernAuftrag("kamm", this._kammKroneAuftrag(anker[0], anker[1], anker[2], fenster))
            .then((a) => {
                if (st.kammKrone !== kk || kk.gen !== gen) return;
                kk.flug = false;
                if (kk.anker !== anker) return; // ein neuer Anker kam, während der Sektor rechnete
                kk.sektoren[wahl] = a;
                this._kammKroneBau(kk, anker);
            })
            .catch((e) => {
                if (st.kammKrone === kk && kk.gen === gen) kk.flug = false;
                this._stoffBruch("die Kamm-Krone (der Umriss des Walds im Kamm-Faden)", e);
            });
    }

    // DAS NETZ DER KAMM-KRONE aus der Antwort des Fadens: je Baum der Umriss seiner Krone in der Ebene quer zum Anker (der
    // Fuß der Krone in ihrer Mitte, die Normale der Kronen-Kugel: nach außen in der Ebene und zum Anker), die Farbe der Art.
    _kammKroneBau(kk, anker) {
        const st = this.state;
        const F = globalThis.__phytoCore.KAMM_FELDER;
        const K = AnazhRealm.KAMM_KRONE;
        // die Sektoren des Ankers in EIN Feld, ihre Arten in EINE Liste
        const arten = [];
        const teile = [];
        let n = 0;
        let ms = 0;
        for (const a of kk.sektoren) {
            if (!a) continue;
            const map = a.arten.map((sp) => {
                let i = arten.indexOf(sp);
                if (i < 0) i = arten.push(sp) - 1;
                return i;
            });
            teile.push([a.baeume, map]);
            n += (a.baeume.length / F) | 0;
            ms += a.ms || 0;
        }
        const B = new Float64Array(n * F);
        let o0 = 0;
        for (const [b, map] of teile) {
            B.set(b, o0);
            for (let o = o0; o < o0 + b.length; o += F) B[o + 7] = map[B[o + 7]];
            o0 += b.length;
        }
        const laub = this._kammKroneLaub(arten);
        const nv = n * (K.ellipse + 1);
        const pos = new Float32Array(nv * 3);
        const nor = new Float32Array(nv * 3);
        const art = new Uint8Array(nv);
        const idx = [];
        let v = 0;
        for (let b = 0; b < n; b++) {
            const o = b * F;
            const [x, z, y, hoch, T, ansatz, nadel, ai] = [
                B[o],
                B[o + 1],
                B[o + 2],
                B[o + 3],
                B[o + 4],
                B[o + 5],
                B[o + 6],
                B[o + 7],
            ];
            const zx = anker[0] - x;
            const zz = anker[1] - z;
            const l = Math.hypot(zx, zz) || 1;
            const [ux, uz] = [zx / l, zz / l]; // zum Anker
            const [qx, qz] = [-uz, ux]; // quer
            const kh = hoch * (1 - ansatz);
            const ym = y + hoch * ansatz + kh / 2; // die Mitte der Krone
            const v0 = v;
            const setz = (lq, ly) => {
                const k = v * 3;
                pos[k] = x + qx * lq;
                pos[k + 1] = ym + ly;
                pos[k + 2] = z + qz * lq;
                const [ox, oy] = [lq / Math.max(T, 1e-3), ly / Math.max(kh / 2, 1e-3)];
                const nx = qx * ox * 0.8 + ux * 0.6;
                const ny = oy * 0.8 + 0.2;
                const nz = qz * ox * 0.8 + uz * 0.6;
                const s = 1 / (Math.hypot(nx, ny, nz) || 1);
                [nor[k], nor[k + 1], nor[k + 2]] = [nx * s, ny * s, nz * s];
                art[v] = ai;
                v++;
            };
            setz(0, 0);
            for (let i = 0; i < K.ellipse; i++) {
                const t = i / K.ellipse;
                if (nadel) {
                    // der Kegel: der Umfang des Dreiecks (Wipfel → Ansatz links → Ansatz rechts), gleich geteilt
                    const e = 3 * t;
                    const k = Math.floor(e);
                    const f = e - k;
                    const P = [
                        [0, kh / 2],
                        [-T, -kh / 2],
                        [T, -kh / 2],
                        [0, kh / 2],
                    ];
                    setz(P[k][0] + (P[k + 1][0] - P[k][0]) * f, P[k][1] + (P[k + 1][1] - P[k][1]) * f);
                } else setz(Math.cos(2 * Math.PI * t) * T, Math.sin(2 * Math.PI * t) * (kh / 2));
            }
            for (let i = 0; i < K.ellipse; i++) idx.push(v0, v0 + 1 + i, v0 + 1 + ((i + 1) % K.ellipse));
        }
        const geo = this._kammKroneNetz(pos, nor, nv, idx);
        geo.computeBoundingSphere();
        geo.userData.kammArt = art;
        if (kk.mesh) {
            if (st.scene) st.scene.remove(kk.mesh);
            this._queueGeometryDispose(kk.mesh.geometry);
        }
        const mesh = this._kammKroneMesh(geo, this._kammKroneStoff(kk));
        mesh.name = "kamm-krone";
        mesh.userData.inventar = "kamm-krone";
        kk.mesh = mesh;
        kk.laub = laub;
        kk.saison = null;
        kk.baeume = n;
        kk.ms = ms;
        this._kammKroneSaison(kk);
        if (st.scene) st.scene.add(mesh);
    }

    // Die Farbe je Art der Antwort: das gebackene Blatt der Art linear (`_fernLaubLinear` für die fünf Wald-Arten, sonst aus dem
    // Phänotyp der Art, phyto-core `laubGebacken`) × die Selbstbeschattung der Krone (`FERN_FARBE.kronenSchatten`, wie das Kronendach des Rings). Dazu das Jahr der
    // Art (w21-laub-jahr-fern): ob sie ihr Laub wirft und ihre Rinde (der Wipfel `barkB`, × dieselbe Selbstbeschattung).
    _kammKroneLaub(arten) {
        const fuenf = ["baum_kiefer", "baum_tanne", "baum_eiche", "baum_birke", "baum_erle"];
        const L = this._fernLaubLinear();
        const S = AnazhRealm.FERN_FARBE.kronenSchatten;
        const c = new THREE.Color();
        const laub = [];
        const wirft = [];
        const rinde = [];
        const herbst = []; // die Tönung des Herbsts der Art (phyto-core `herbstTon`, jahreslauf#2)
        const SG = AnazhRealm._saisonGesetz();
        for (const sp of arten) {
            const i = fuenf.indexOf(sp);
            const a = this._phytoArt(sp);
            const d = a && globalThis.__phytoCore.artPhaenotyp(a.rec.s, a.rec);
            if (!d || !Number.isFinite(d.leafCol) || !Number.isFinite(d.barkB))
                throw new Error("Kamm-Krone: Studio-Laubfarbe oder -Rinde fehlt für " + sp);
            const rgb = i >= 0 ? L[i] : globalThis.__phytoCore.laubGebacken(d, SG);
            laub.push([rgb[0] * S, rgb[1] * S, rgb[2] * S]);
            c.setHex(d.barkB);
            rinde.push([c.r * S, c.g * S, c.b * S]);
            wirft.push(d.conifer ? 0 : 1);
            herbst.push(globalThis.__phytoCore.herbstTon(sp, SG));
        }
        return { laub, wirft, rinde, herbst, stuetze: globalThis.__phytoCore.herbstStuetze(SG) };
    }

    // Die Saison der Krone (der CPU-Spiegel `_fernSaison` und `_fernPraesenz`, wie das Feld): neu gefärbt, wenn Tönung oder
    // Präsenz um `saisonSchritt` wandern — je Art die Krone im Jahr nach DEMSELBEN Gesetz wie Ring und Boden (phyto-core
    // `kroneImJahr`, Zahlen-Algebra): die Laub werfende Art deckt mit ihrer Präsenz und tönt, die kahle trägt ihr Holz, die
    // Nadel steht in ihrer Farbe. Farbe je Ecke, die Deckung in `aDeckt` (der Stoff deckt gegen das Rauschen der Blende).
    _kammKroneSaison(kk) {
        const s0 = this._fernSaison(this._kammSaisonV || (this._kammSaisonV = { r: 1, g: 1, b: 1 }));
        const alt = kk.saison;
        const K = AnazhRealm.KAMM_KRONE;
        // DIE STUFEN DER SAISON (w28-funktion-welt-2): Tönung und Präsenz auf `saisonSchritt` gerundet — die Farbe der Krone ist
        // eine Funktion der Uhr JETZT, sie färbt neu, wenn eine Stufe wechselt. Bis hier färbte sie, sobald die Saison um einen
        // Schritt vom LETZTEN Färben wanderte (ein Totband): welche Farbe stand, hing an der Uhr, zu der die Krone zuletzt färbte
        const q = (v) => Math.round(v / K.saisonSchritt) * K.saisonSchritt;
        const s = { r: q(s0.r), g: q(s0.g), b: q(s0.b) };
        const pr = q(this._fernPraesenz());
        const hw = q(this._fernHerbst());
        if (alt && alt.r === s.r && alt.g === s.g && alt.b === s.b && alt.p === pr && alt.w === hw) return;
        kk.saison = { r: s.r, g: s.g, b: s.b, p: pr, w: hw };
        const geo = kk.mesh.geometry;
        const art = geo.userData.kammArt;
        const col = geo.attributes.color;
        const deckt = geo.attributes.aDeckt;
        const je = this._kroneImJahrJe(kk.laub, kk.saison);
        for (let i = 0; i < art.length; i++) {
            const J = je[art[i]];
            col.setXYZ(i, J[0], J[1], J[2]);
            deckt.setX(i, J[3]);
        }
        col.needsUpdate = true;
        deckt.needsUpdate = true;
    }
    // DIE KRONE JE ART IM JAHR (die EINE Formel der Kamm-Krone und der Krone der Mitte): je Art [r, g, b, Deckung] nach phyto-core
    // `kroneImJahr` aus der Laubfarbe, der Rinde und dem Wurf der Art (`_kammKroneLaub`) unter der gestuften Saison `s` {r, g, b, p,
    // w} — die Laub werfende Art tönt im Herbst IHRER Art (`herbstTon`, das Gewicht der Stütze w, jahreslauf#2).
    _kroneImJahrJe(laub, s) {
        const pc = globalThis.__phytoCore;
        const Z = pc.WIND_ZAHLEN;
        const S = [s.r, s.g, s.b];
        const Sh = laub.stuetze;
        return laub.laub.map((L, a) => {
            const w = laub.wirft[a];
            const R = laub.rinde[a];
            const T = laub.herbst[a];
            const out = [0, 0, 0, 1];
            for (let c = 0; c < 3; c++) {
                const j = pc.kroneImJahr(
                    Z,
                    s.p,
                    S[c],
                    L[c],
                    w ? L[c] : 0,
                    w,
                    w ? R[c] : 0,
                    w ? L[c] * T[c] : 0,
                    s.w,
                    Sh[c]
                );
                out[c] = j.farbe / Math.max(j.deckung, 1e-4);
                out[3] = j.deckung;
            }
            return out;
        });
    }

    // DIE FORM DES NETZES (die EINE für das Netz und seinen Gast, `_kammKroneVorbau`): Lage, Normale, Farbe je Ecke und die Deckung
    // der Krone im Jahr (w21-laub-jahr-fern, `_kammKroneSaison`: die kahle Laub-Krone deckt ihr Holz), der Index nach der Ecken-Zahl.
    _kammKroneNetz(pos, nor, nv, idx) {
        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
        // Normale und Farbe im Eck-Format der Gestalt (`_eckForm`): snorm8 × 4 und half × 4, Float32 trägt nur die Lage
        geo.setAttribute("normal", AnazhRealm._eckForm("normal", nor, nv));
        geo.setAttribute("color", AnazhRealm._eckForm("color", new Float32Array(nv * 3), nv));
        geo.setAttribute("aDeckt", new THREE.Float32BufferAttribute(new Float32Array(nv).fill(1), 1));
        geo.setIndex(nv > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1));
        return geo;
    }
    // DER EINE STOFF der Kamm-Krone (je Ring einer, `kk.stoff`): die Farbe je Ecke, und die Krone deckt mit ihrer Deckung (`aDeckt`)
    // — je Pixel gegen das EINE Rauschen der Blende (`_ditherIGN`, rotiert mit uDitherT), in der Alpha der Farbe (Lehre 26); voll
    // deckt sie ganz (w21-laub-jahr-fern).
    _kammKroneStoff(kk) {
        if (kk.stoff) return kk.stoff;
        kk.stoff = this._buildToonNodeMaterial({ vertexColors: true, pflanzenStoff: true, side: THREE.DoubleSide });
        const T = THREE.TSL;
        const c = kk.stoff.colorNode;
        if (!c || c.rgb === undefined)
            throw new Error("Kamm-Krone: der Stoff trägt keine Farbe für die Deckung im Jahr");
        kk.stoff.colorNode = T.vec4(c.rgb, T.step(this._ditherIGN(T, 0), T.attribute("aDeckt", "float")));
        kk.stoff.alphaTest = 0.5;
        kk.stoff.name = "kamm-krone"; // der Stoff trägt den Namen seiner Art (A143b)
        return kk.stoff;
    }
    // DAS EINE MESH der Kamm-Krone (das Netz und sein Gast tragen dieselben Schalter: der Schlüssel des Programms liest sie)
    _kammKroneMesh(geo, stoff) {
        const mesh = new THREE.Mesh(geo, stoff);
        mesh.frustumCulled = false; // die Krone umgibt den Anker ringsum
        mesh.matrixAutoUpdate = false; // die Ecken sind Welt-Koordinaten
        mesh.castShadow = false; // jenseits der Kaskaden; die Sonnen-Sicht (Horizont-Karte) trägt ihren Schatten
        mesh.receiveShadow = true;
        mesh.userData.zeichenSchicht = "fern";
        return mesh;
    }
    // DAS PROGRAMM VOR DEN DATEN (w28-leben-vorbau): die RECHNUNG der Krone bleibt nach dem ersten Weltbild (der Kamm-Faden, „vor
    // dem Bild nie“) — ihr PROGRAMM aber ist bekannt, sobald der Ring steht: der Stoff ist EINER, die Form des Netzes fest. Bis
    // hier entstand es erst mit dem ersten Netz im Gang (GTX 1050, 16 von 16 Läufen: das Netz kam +4,2–5,7 s nach dem Bild, DANN
    // der Knoten-Bau in 7–21 Raten, 143–207 ms am Haupt-Faden, und die Pipeline 76,3 KB 1,2–1,5 s — die Krone wartete bis
    // +5,4–7,8 s). Jetzt trägt ein GAST DER ANKUNFT (`_vorbauGast`, ein leeres Dreieck in der Form des Netzes, ohne Raum) den Stoff
    // in die Welt-Szene: die Erst-Zeichnung baut Knoten und Pipeline ohne Draw GLEICH NACH DEM BILD (er wartet auf keine ruhende
    // Eingabe), lange bevor die Daten kommen — das erste Netz findet beides vor. Vor dem Bild baut er NICHT: dort kostete er die
    // Ankunft (gemessen, `_renderObjectDirect`). Er geht, sobald das Netz zeichnete (seine Pipeline hält bis dahin ihr Leser).
    // Kienspan baut nie vor.
    _kammKroneVorbau(kk) {
        const st = this.state;
        const R = st.renderer;
        const E = this._erstZeichnung;
        if (kk.gast) {
            if (!kk.mesh || !E || !E.gezeichnet.has(kk.mesh)) return;
            st.scene.remove(kk.gast);
            this._queueGeometryDispose(kk.gast.geometry);
            kk.gast = false; // er ging: das Netz hält sein Programm
            return;
        }
        if (kk.gast === false || kk.mesh || st._holzProfil === "kienspan" || !R || !R.__anazhErstZeichnung || !st.scene)
            return;
        const geo = this._kammKroneNetz(new Float32Array(9), new Float32Array(9), 3, [0, 1, 2]);
        const gast = this._kammKroneMesh(geo, this._kammKroneStoff(kk));
        gast.matrixAutoUpdate = true; // der Gast nimmt keinen Raum (Maßstab 0, `_vorbauGast`, `_gastOhneRaum`)
        kk.gast = this._vorbauGast(gast, "vorbau:kamm-krone", "ankunft");
    }

    // Der Abschied (Ring-Besitz, `_fernRingDispose`): Netz, Gast, Stoff, der Auftrag im Flug fällt (`gen`).
    _kammKroneDispose() {
        const kk = this.state.kammKrone;
        if (!kk) return;
        kk.gen++;
        if (kk.mesh) {
            if (this.state.scene) this.state.scene.remove(kk.mesh);
            this._queueGeometryDispose(kk.mesh.geometry);
        }
        if (kk.gast) {
            if (this.state.scene) this.state.scene.remove(kk.gast);
            this._queueGeometryDispose(kk.gast.geometry);
        }
        if (kk.stoff) kk.stoff.dispose();
        this.state.kammKrone = null;
    }

    // ===== DIE KRONE DER MITTE (B, erleben.bild.ferne: gestellt ÷ Gesetz-Wald = 1 bis zum Horizont) =====
    // EINE Ableitung der Ferne: jeder stehende Dart des Walds (`_forestCellDarts`, das Gedächtnis des Plans) wird im Bild getragen —
    // nah vom Körper (`_waldDartSetzen`, Stamm + Krone), wo kein Körper steht von der Krone der Mitte, jenseits vom Dach
    // (`_fernKroneOhneWaldAn`, dieselbe Rampe: ein Dart im Saum trägt die Krone mit der Gegen-Wahrscheinlichkeit des Dachs, sein
    // Same würfelt). DIE KRONE DER MITTE IST DIE FERN-STUFE DESSELBEN BAUMS: die Karte seines Körpers aus dem EINEN Karten-Atlas
    // (`_foundryBuildImpostorFlat` am Eintrag, den `_waldDartSetzen` setzt — Art, Gestalt des Orts, Skala, Drehung, Alter), als
    // Instanz derselben Senke wie jede Karte (Quad und Stoff des Atlas, `aKarte` je Instanz) — kein zweites Aussehen. Bis hier
    // stand sie als eigene Kugel, Kegel und Stamm in der Farbe der Kamm-Krone: im Bild hellgrüne Spielzeuge zwischen den dunklen
    // Körpern (Radeon, 692 Kronen, 21 928 Dreiecke). Bis wetter 5ad66fa7 trug niemand den Dart, dessen Körper noch in der Schlange
    // stand: nach einem Sprung an die Pose 400/190/20 standen im Blick 0 von 526 Bäumen in 150 m, 20 min später alle.
    // Kosten an Änderung: die Kandidaten rechnet der Takt neu, wenn das Auge `schrittM` wandert, Plan oder Laub-Rand wechseln oder
    // eine erwartete Karte kam (höchstens `hz` je s); ein neuer Körper (das Ende der Liste der Einträge, `spawnArchitecture` hängt
    // an) nimmt seine Krone, ohne dass ein Dart neu fragt.
    // Profi-Band: van Muijden (GDC 2017, Horizon Zero Dawn) stellt 100 000+ Dinge aus der Funktion bei ≈ 250 µs GPU je Bild —
    // die Ferne wird gestellt, nie einzeln gebaut; Epic Impostor Baker (Unreal-Doku, Fortnite-Fernlaub 12 × 12 = 144 Ansichten, je
    // Pixel die drei nächsten gemischt): die Fern-Stufe ist die gebackene Ansicht DESSELBEN Netzes, nie eine Ersatz-Gestalt.
    static get KRONE_DER_MITTE() {
        return this._einmal(
            "KRONE_DER_MITTE",
            Object.freeze({
                max: 8192,
                hz: 2,
                schrittM: 8,
                fristMs: 0.6,
                // im Zoom der Reise (`_reiseZoom`) trägt der Gang die zehnfache Frist: der Wald der Ankunft steht, bevor das Auge landet
                zoomMal: 10,
                stehenJe: 512, // Einträge je Bild, wenn die Liste der Körper nach einem Fällen neu gelesen wird
                je: 20, // je Kandidat: die Instanz-Matrix (16) und `aKarte` (Schicht, Halbbreite, Höhe, −Sichthöhe)
            })
        );
    }

    _kronenFeldTakt() {
        const st = this.state;
        const pm = this._daseinAuge();
        const memo = this._forestDartMemo;
        if (!st.scene || !st.camera || !pm || !memo) return;
        const K = AnazhRealm.KRONE_DER_MITTE;
        const kf = this._kronenFeldEnsure();
        const q = K.schrittM;
        // DAS AUGE DER LANDUNG (A162): solange der Zoom der Reise das Auge über dem Ort hält, urteilt das Dach der Karten-Sicht
        // vom Leib am Ziel, nicht von der Kamera in 2 km — bis hier trug dort das Dach jeden Dart (Abstand ≫ sichtM), der Gang
        // fragte keine Wand und keine Karte, und der Wald der Ankunft kam nach dem Zoom mit 0,6 ms je Bild (OMEN :4851 reise
        // heim: Bäume neu in 7 von 7 Bildern, 40 → 273). Nun gießt der Zoom die Krone; er hält an der Stufe wald der Ankunft der Reise
        // (dirigent-takt `_ankunftStufenTakt`: die Reise ist ein Sprung), kein eigenes Tor
        const kam = st._reiseZoom ? pm : st.camera.position;
        const ort = [
            Math.round(pm.x / q),
            Math.round(pm.z / q),
            Math.round(kam.y / q),
            memo.size,
            this._forestDartFall | 0,
            this._laubRand(),
        ].join();
        const jetzt = performance.now();
        // EIN GANG, EIN GUSS: der Gang der Kandidaten urteilt die Natur-Wand selbst (je Dart gemerkt, nur wo eine Krone stehen kann)
        // und tauscht sein Feld erst am Ende ein — ein laufender Gang wird fortgesetzt, nie neu begonnen; ein neuer beginnt, wenn der
        // Schlüssel `ort` (Auge, Plan, Fall, Laub-Rand) sich änderte UND jede Zelle in der Sicht der Krone im Gedächtnis steht
        // (`_kronenSichtSteht`): nach einem Sprung kommt der Wald der Sicht als ein Feld, nicht Lieferung um Lieferung. Bis hier lief
        // ein eigener Wand-Gang über den ganzen Laub-Rand und begann nach jeder Lieferung des Plans (`memo.size` im Schlüssel) von
        // vorn — der Gang der Kandidaten kam an der Ankunft nie dran (OMEN :4851, Heimat: Bäume neu in 11 von 13 Bildern). Mit nur
        // dem Warten auf die bestellten Zellen goss er weiter in Wellen (5 von 12): die Sicht der Krone bestellte niemand ganz, und
        // eine wartende Karte goss ihre Art nach — nun bestellt das Feld seine Sicht selbst (`_kronenSichtSteht`) und gießt erst,
        // wenn jede Karte des Gangs kam (höchstens bis zum Deckel des Vorhangs).
        const frist = jetzt + K.fristMs * (st._reiseZoom ? K.zoomMal : 1);
        let neu = false;
        const planSteht = this._kronenSichtSteht(pm);
        const deckel = kf.wartetSeit > 0 && jetzt - kf.wartetSeit >= AnazhRealm.ANKUNFT_VORHANG.deckelS * 1000;
        if (!kf.gang && planSteht && (ort !== kf.ort || kf.karteKam || deckel) && jetzt - kf.t >= 1000 / K.hz) {
            // eine wartende Karte fragt erst wieder, wenn eine Zusage kam oder der Plan wuchs (der Stand der Fragen)
            if (kf.karteKam || memo.size !== kf.memoN) [kf.stand, kf.memoN] = [kf.stand + 1, memo.size];
            kf.karteKam = false;
            kf.ort = ort;
            kf.t = jetzt;
            const q = (kf.q = { x: pm.x, z: pm.z, kam: { x: kam.x, y: kam.y, z: kam.z } });
            kf.gang = this._gang("kronenFeld", () => this._kronenFeldKandidaten(kf, q)); // der EINE Fahrer (dirigent-takt `_gang`)
        }
        while (kf.gang && performance.now() < frist)
            if (kf.gang.next().done) {
                kf.gang = null;
                neu = kf.goss;
                if (!neu) continue;
                // der Nerv des einen Gusses: stand das Auge und kam keine Lieferung, darf um die Mitte keine Zelle offen sein
                const sichtM = this._laubRand(); // die Scheibe des Gangs (`_kronenSichtSteht`)
                const offenM = ort === kf.ort ? this._fernPlanOffenMin(kf.q, sichtM) : Infinity;
                if (!AnazhRealm.kronenGussHaelt(offenM, sichtM) && !kf.gussBruch) {
                    kf.gussBruch = true;
                    this._bruchMelden(`KRONE GIESST VOR DEM PLAN: das Feld der Krone goss bei ${Math.round(kf.q.x)},${Math.round(kf.q.z)} mit einer offenen Zelle des Plans in ${Math.round(offenM)} m (Schwelle ≥ ${sichtM} m, die Sicht der Krone) — der Wald der Ankunft käme Lieferung um Lieferung · Täter: stamm/gelaende-fern.js _kronenFeldTakt`); // prettier-ignore
                }
            }
        if (this._kronenFeldStehen(kf) || neu) this._kronenFeldZeigen(kf);
    }

    // DAS FELD DER SZENE (der EINE Bauer seines Zustands): es gehört der Szene, die es trägt — wechselt die Welt (eine neue Szene),
    // fällt es und entsteht neu. `gang` der laufende Gang der Kandidaten, `neben` sein Puffer, `karten` die Karte je Dart.
    // Der Stand vor der Karte (`state.kronenFeld`, bis wetter 5ad66fa7: drei eigene Netze) fällt beim heißen Tausch.
    _kronenFeldEnsure() {
        const st = this.state;
        if (st.kronenFeld) this._kronenFeldDispose("kronenFeld");
        if (st.kronenKarte && st.kronenKarte.szene !== st.scene) this._kronenFeldDispose();
        return (
            st.kronenKarte ||
            (st.kronenKarte = {
                szene: st.scene,
                netz: null,
                ort: "",
                t: 0,
                n: 0,
                kand: null,
                neben: null,
                gang: null,
                karten: new WeakMap(),
                presets: new Map(),
                zusagen: new WeakSet(), // jede Zusage weckt das Feld EINMAL (eine schon gelöste, wie das Buch, nur einmal)
                karteKam: false,
                stand: 0,
                memoN: 0,
            })
        );
    }

    // Der Ort eines Darts als Zahl (10 cm): der Körper steht an seinem Dart (`_waldDartSetzen`), dieselbe Zahl findet ihn
    static _kronenFeldOrt(x, z) {
        return Math.round(x * 10) * 2097152 + Math.round(z * 10);
    }

    // DIE KARTE EINES DARTS: die Fern-Stufe seines Körpers — `_foundryBuildImpostorFlat` am Eintrag, den `_waldDartSetzen` setzt
    // (Art, Ort, Same, Skala, Drehung, Alter: dieselbe Gestalt des Orts, dieselbe Zelle des Atlas, derselbe Rahmen und dieselbe
    // Sichthöhe wie die Karte des Körpers). Gemerkt am Dart, solange seine Skala steht; wartet sie (Buch, Höhen-Stufe, Bake), hängt
    // sich das Feld an ihre Zusage und fragt erst am nächsten Stand wieder (`stand`: eine Zusage kam, der Plan wuchs).
    // `kf.gefragt`: ein Ruf ohne Merk lief.
    // → { zelle, rahmen, sicht, lokal, geom, mat } · null: sie wartet · false: die Art trägt keine Karte
    _kronenFeldKarte(kf, d, s, alter) {
        const m = kf.karten.get(d);
        // eine gemerkte Karte ohne das Feld `wurf` ist vom Stand vor dem Wurf (heißer Tausch): sie fragt neu
        if (m && m.s === s && (m.karte ? "wurf" in m.karte : m.stand === kf.stand)) return m.karte;
        let preset = kf.presets.get(d.sp);
        if (preset === undefined) {
            const p = this._foundryPresetFor(d.sp);
            preset = p && this._foundryPresetIsTree(p) ? p : null;
            if (p || this._foundry) kf.presets.set(d.sp, preset); // ohne Buch fragt die Art wieder
        }
        if (!preset) return false;
        kf.gefragt = true;
        const e =
            m && m.s === s
                ? m.eintrag
                : {
                      type: d.sp,
                      position: { x: d.x, y: d.surfaceY + 0.5, z: d.z },
                      seed: d.seed,
                      scale: s,
                      rotationY: Number.isFinite(d.rotY) ? d.rotY : 0,
                      _lodSpecies: d.sp,
                      _waldDart: true,
                      studioOv: this._waldPraegung(d, alter), // die Prägung des nahen Baums (Jungwuchs · Stufe des Alters)
                  };
        const wer = {
            wo: e.position,
            wecke: (z) => {
                if (!z || typeof z.then !== "function" || kf.zusagen.has(z)) return;
                kf.zusagen.add(z);
                z.then(() => (kf.karteKam = true));
            },
        };
        const flat = this._foundryBuildImpostorFlat(e, preset, wer);
        const lf = flat && flat.leaves ? flat.leaves.find((x) => !x.shadowTwin) : null;
        // DER WURF DER KARTE (`_impostorWurfLeaf`, w14-lod-sprung): der Körper trägt seine Karte mit ihrem Zwilling auf der
        // Wurf-Ebene — dieselben zwei Blätter desselben Flats trägt seine Krone der Mitte (null: die Art wirft ihre Karte nicht)
        const wf = lf ? flat.leaves.find((x) => x.shadowTwin) : null;
        const karte = lf
            ? {
                  zelle: lf.zelle,
                  rahmen: lf.rahmen,
                  sicht: lf.sicht,
                  lokal: lf.localMatrix,
                  geom: lf.geom,
                  mat: lf.mat,
                  wurf: wf ? { geom: wf.geom, mat: wf.mat } : null,
              }
            : null;
        kf.karten.set(d, { s, eintrag: e, karte, stand: kf.stand });
        return karte;
    }

    // DIE KANDIDATEN: je Dart im Laub-Rand des lebenden Auges, den das Dach nicht trägt (die Rampe des Saums, die Karten-Sicht vom
    // Auge), im Alter des Orts (`_baumAlter`, gekappt wie `_waldDartSetzen`), die Karte seines Körpers (`_kronenFeldKarte`) — je
    // Kandidat die Instanz-Matrix (die Lage des Körpers, `_archEntryWorldMatrix` × die Template→Welt-Matrix der Karte) und `aKarte`
    // (die Sichthöhe negativ: die Karte steht voll, ihr Körper fehlt — derselbe Halt wie die Brücke des kalten Baums, `_lodSlotVoll`).
    // EIN GANG IN RATEN (der Generator, wie die Wiese, form 652b86a7): je Reihe der Zellen und je neue Frage an die Karte ein Schritt
    // in den Neben-Puffer (die Frist hält der Takt), am Ende tauscht er ihn gegen den gezeigten.
    *_kronenFeldKandidaten(kf, pm) {
        const st = this.state;
        const K = AnazhRealm.KRONE_DER_MITTE;
        const C = AnazhRealm.FOREST.cell;
        const W = AnazhRealm.KARTEN_HORIZONT_SAUM_M;
        const KN = AnazhRealm.FERN_KRONE_NAH;
        const R = this._laubRand();
        const waldR = R - W;
        const memo = this._forestDartMemo;
        const kam = pm.kam || st.camera.position; // das Auge des Gangs (im Zoom der Leib am Ziel, `_kronenFeldTakt`)
        const zelle = this._brandZellen();
        const kappe = AnazhRealm.SUKZESSION.kappe;
        // ein Puffer ohne Wurf-Reihe (der Stand vor dem Tausch) fällt
        const k = (kf.neben && kf.neben.ton && kf.neben) || {
            n: 0,
            ort: new Float64Array(K.max),
            w: new Float32Array(K.max * K.je),
            wirft: new Uint8Array(K.max), // 1: die Karte wirft (ihr Flat trägt den Zwilling)
            ton: new Float32Array(K.max * 3), // der Ton je Krone (weiß; der Baum im Brand: `brandTon`)
        };
        k.wurf = null;
        const [a0, a1] = [KN.sichtM - KN.saumM, KN.sichtM];
        const wand = this._kronenFeldWandMerk || (this._kronenFeldWandMerk = new WeakMap());
        const M = kf.matrix || (kf.matrix = new THREE.Matrix4());
        let n = 0;
        let wartet = 0; // Kandidaten, deren Karte noch gebacken wird (`_kronenFeldKarte` → null)
        for (let cx = Math.floor((pm.x - R) / C); cx <= Math.floor((pm.x + R) / C); cx++) {
            for (let cz = Math.floor((pm.z - R) / C); cz <= Math.floor((pm.z + R) / C); cz++) {
                const darts = memo.get(cx + "," + cz);
                if (!darts) continue;
                for (const d of darts) {
                    if (n >= K.max) continue;
                    const [ex, ez] = [d.x - pm.x, d.z - pm.z];
                    if (ex * ex + ez * ez >= R * R) continue;
                    const dSp = Math.sqrt(ex * ex + ez * ez);
                    const t = Math.max(
                        0,
                        Math.min(1, (Math.hypot(d.x - kam.x, d.surfaceY - kam.y, d.z - kam.z) - a0) / (a1 - a0))
                    );
                    const dach = Math.max(Math.min(1, Math.max(0, (dSp - waldR) / W)), t * t * (3 - 2 * t));
                    if (dach > 0 && (Math.imul(d.seed >>> 0, 2654435761) >>> 0) / 4294967296 < dach) continue;
                    // DIE NATUR-WAND DES SETZENS (`_naturWand`, ≈ 70–135 µs je Frage: Grundriss, Weg und Acker, Wagen, Wasser),
                    // gemerkt am Dart und nur gefragt, wo das Dach die Krone nicht trägt — wo der Körper nie steht, steht auch seine
                    // Krone nie; nach jeder neuen Frage urteilt die Frist des Takts
                    let w = wand.get(d);
                    if (w === undefined) {
                        w = !!this._naturWand(d.sp, { x: d.x, y: d.surfaceY + 0.5, z: d.z }, { scale: d.s });
                        wand.set(d, w);
                        yield;
                    }
                    if (w !== false) continue;
                    // die Gestalt des Orts (`_baumGestalt`: der Snag und der Sämling im Brand) — dieselbe wie im Nahfeld
                    const g = this._baumGestalt(d, zelle);
                    const alter = g ? (g === d ? 1 : g.ortAlter) : 0;
                    if (!(alter > 0)) continue;
                    const s = alter < 1 ? Math.min(d.s, kappe) * alter : d.s;
                    kf.gefragt = false;
                    const karte = this._kronenFeldKarte(kf, g, s, alter);
                    if (karte === null) wartet++;
                    if (karte) {
                        // T × R_y × S wie `_archEntryWorldMatrix` (der Fuß 0,5 m unter der Lage des Eintrags), × die Karte
                        const ry = Number.isFinite(d.rotY) ? d.rotY : 0;
                        const [c, sn] = [Math.cos(ry), Math.sin(ry)];
                        M.set(c * s, 0, sn * s, d.x, 0, s, 0, d.surfaceY, -sn * s, 0, c * s, d.z, 0, 0, 0, 1);
                        M.multiply(karte.lokal);
                        const o = n * K.je;
                        k.w.set(M.elements, o);
                        [k.w[o + 16], k.w[o + 17], k.w[o + 18], k.w[o + 19]] = [
                            karte.zelle,
                            karte.rahmen[0],
                            karte.rahmen[1],
                            -karte.sicht * s,
                        ];
                        k.ort[n] = AnazhRealm._kronenFeldOrt(d.x, d.z);
                        k.wirft[n] = karte.wurf ? 1 : 0;
                        k.ton.set(g.brandTon || [1, 1, 1], n * 3);
                        k.karte = karte;
                        if (karte.wurf) k.wurf = karte.wurf;
                        n++;
                    }
                    if (kf.gefragt) yield; // nach jeder neuen Frage an die Karte urteilt die Frist des Takts
                }
            }
            yield; // eine Reihe je Schritt
        }
        k.n = n;
        // DER EINE GUSS: wartet noch eine Karte, bleibt das gezeigte Feld stehen und der Puffer der nächste Neben-Puffer — die
        // Zusage der Karte (`karteKam`) gießt die Sicht als Ganzes; erst der Deckel des Vorhangs gießt ohne sie
        const jetzt = performance.now();
        if (wartet && !(kf.wartetSeit > 0)) kf.wartetSeit = jetzt;
        kf.goss = !wartet || jetzt - kf.wartetSeit >= AnazhRealm.ANKUNFT_VORHANG.deckelS * 1000;
        if (!kf.goss) {
            kf.neben = k;
            return;
        }
        kf.wartetSeit = 0;
        kf.neben = kf.kand || null; // der gezeigte Puffer wird der nächste Neben-Puffer
        kf.kand = k;
    }

    // DIE KÖRPER, DIE STEHEN (die Orte der Wald-Einträge): die Liste der Einträge wächst am Ende (`spawnArchitecture`), ein Fällen
    // nimmt aus ihr (`removeArchitecture`, splice) — gewachsen liest der Takt nur ihr neues Ende; geschrumpft liest er einen Abzug
    // der Liste neu, je Bild `stehenJe` Einträge (bis 2.12. jedes Bild alle ≈ 15 000: 2,4–5,5 ms an der Radeon), und tauscht die
    // neue Menge ein, wenn er durch ist — bis dahin trägt die alte (ein gefällter Körper hinterlässt sein Loch so lange).
    // → ob sich die Menge änderte
    _kronenFeldStehen(kf) {
        const K = AnazhRealm.KRONE_DER_MITTE;
        const L = this.state.architectures || [];
        const ort = (e) => AnazhRealm._kronenFeldOrt(e.position.x, e.position.z);
        const wald = (e) => e && e._waldDart === true && e.position;
        const abzug = () => ({ abzug: L.slice(), i: 0, menge: new Set() });
        let neu = false;
        if (!kf.steht || kf.stehtListe !== L)
            [kf.steht, kf.stehtListe, kf.stehtN, kf.stehNeu] = [new Set(), L, L.length, abzug()];
        else if (L.length < kf.stehtN && kf.stehNeu)
            kf.stehNeu.wieder = true; // fiel einer während des Lesens: noch einmal
        else if (L.length < kf.stehtN) kf.stehNeu = abzug();
        const r = kf.stehNeu;
        if (r) {
            const bis = Math.min(r.abzug.length, r.i + K.stehenJe);
            for (; r.i < bis; r.i++) if (wald(r.abzug[r.i])) r.menge.add(ort(r.abzug[r.i]));
            if (r.i === r.abzug.length) [kf.steht, kf.stehNeu, neu] = [r.menge, r.wieder ? abzug() : null, true];
        }
        for (let i = Math.min(kf.stehtN, L.length); i < L.length; i++)
            if (wald(L[i])) {
                kf.steht.add(ort(L[i]));
                if (kf.stehNeu) kf.stehNeu.menge.add(ort(L[i]));
                neu = true;
            }
        kf.stehtN = L.length;
        return neu;
    }

    // DAS ZEIGEN: je Kandidat ohne Körper seine Karte in die Instanzen (Matrix und `aKarte` direkt in ihre Felder) — und, wo ihr
    // Flat den Zwilling trägt, dieselbe Instanz in die Senke des Wurfs (`kf.wurf`): die Krone der Mitte wirft wie die Karte ihres
    // Körpers. Bis hier warf sie nie: im Bild stand der Baum ohne Schatten auf dem Boden, sein Körper daneben mit.
    _kronenFeldZeigen(kf) {
        const k = kf.kand;
        if (!k || (!kf.netz && !k.n)) return;
        const K = AnazhRealm.KRONE_DER_MITTE;
        const m = kf.netz || (kf.netz = this._kronenFeldNetz(kf, k.karte));
        const w = kf.wurf || (k.wurf ? (kf.wurf = this._kronenFeldWurf(kf, k.wurf)) : null);
        const senken = w ? [m, w] : [m];
        const zahl = [0, 0];
        for (let i = 0; i < k.n; i++) {
            if (kf.steht && kf.steht.has(k.ort[i])) continue;
            const o = i * K.je;
            for (let s = 0; s < senken.length; s++) {
                if (s === 1 && !(k.wirft && k.wirft[i])) continue;
                senken[s].instanceMatrix.array.set(k.w.subarray(o, o + 16), zahl[s] * 16);
                senken[s].geometry.attributes.aKarte.array.set(k.w.subarray(o + 16, o + 20), zahl[s] * 4);
                if (s === 0) m.instanceColor.array.set(k.ton.subarray(i * 3, i * 3 + 3), zahl[0] * 3);
                zahl[s]++;
            }
        }
        m.instanceColor.needsUpdate = true;
        senken.forEach((x, s) => {
            x.count = zahl[s];
            x.instanceMatrix.needsUpdate = true;
            x.geometry.attributes.aKarte.needsUpdate = true;
            x.visible = zahl[s] > 0;
        });
        kf.n = zahl[0];
    }

    // DIE SENKE DER KARTEN (EIN Befehl für jede Krone der Mitte): das Quad und der Stoff des Atlas (die erste Karte reicht sie,
    // `_impostorLeaf`), die Instanz-Fassade jeder Karte (`_lodInstanceFacade`: `aKarte` je Instanz, `aEin` 0 — sie blendet nicht ein,
    // sie steht, wo der Körper fehlt), die Farbe weiß (die Karte trägt die Farbe ihrer Gestalt; der Baum im Brand seinen Ton).
    _kronenFeldNetz(kf, karte) {
        const K = AnazhRealm.KRONE_DER_MITTE;
        const m = AnazhRealm._instanzMesh(this._lodInstanceFacade(karte.geom, K.max), karte.mat, K.max);
        m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(K.max * 3).fill(1), 3);
        m.count = 0;
        m.visible = false;
        m.frustumCulled = false; // das Feld umgibt das Auge ringsum
        m.castShadow = false;
        m.receiveShadow = true;
        m.userData.sharedGeom = true; // Quad und Stoff gehören dem Atlas
        m.userData.sharedMat = true;
        m.name = "kronen-feld-karte";
        kf.szene.add(m);
        return m;
    }

    // DIE SENKE DES WURFS (`kf.wurf`): dieselbe Senke (`_kronenFeldNetz`) mit dem Zwilling der Karte (`_impostorWurfLeaf`) — sie
    // wirft auf der Wurf-Ebene und verlässt die Ebene 0 (das Auge sieht sie nie), wie jede Wurf-Gruppe eines Körpers
    // (`_archInstanceGroupFor`, K72 `_wurfEbene`).
    _kronenFeldWurf(kf, wurf) {
        const m = this._kronenFeldNetz(kf, wurf);
        m.castShadow = true;
        m.layers.disable(0);
        m.name = "kronen-feld-wurf";
        return m;
    }

    // Der Abschied des Felds: die Senken der Karten und ihres Wurfs geben ihre Instanz-Puffer frei (Quad und Stoff gehören dem
    // Atlas); der Stand vor der Karte (`feld` "kronenFeld": drei eigene Netze) verlässt die Szene mit seinen Instanz-Puffern und
    // seinem Stoff.
    _kronenFeldDispose(feld = "kronenKarte") {
        const kf = this.state[feld];
        if (!kf) return;
        for (const m of kf.netze || [kf.netz, kf.wurf].filter(Boolean)) {
            if (kf.szene) kf.szene.remove(m);
            if (m.__zeichner) {
                for (const a of ["aKarte", "aEin"]) this._gpuAbschied(m.geometry.attributes[a]);
                this._instanzAbschied(m);
            } else m.dispose(); // der Stand vor der Karte: seine Instanz-Puffer (Formen und Stoff gehen mit dem Neu-Laden)
        }
        if (kf.stoff) kf.stoff.dispose();
        this.state[feld] = null;
    }

    // Die Studio-Laubfarbe der fünf Wald-Arten (Kiefer · Tanne · Eiche · Birke · Erle, die Folge von `forestNische`),
    // linear nach dem FARB-GESETZ (das Paletten-Hex ist eine sRGB-Absicht; THREE.Color wandelt). Einmal je Sitzung —
    // ohne Studio-Laub bricht die Fern-Farbe laut.
    // Das Laub der Ferne ist das gebackene Blatt der Art (phyto-core `laubGebacken`, ferne#1): dieselbe Mischung wie der Bäcker der
    // Nähe — bis hier trug die Ferne `leafCol` roh, die Erle stand im Sommer fern ΔE*ab 9,9 neben ihrem Blatt nah.
    _fernLaubLinear() {
        if (this._fernLaubLin) return this._fernLaubLin;
        const SG = AnazhRealm._saisonGesetz();
        this._fernLaubLin = ["baum_kiefer", "baum_tanne", "baum_eiche", "baum_birke", "baum_erle"].map((art) => {
            const a = this._phytoArt(art);
            const d = a && globalThis.__phytoCore.artPhaenotyp(a.rec.s, a.rec);
            if (!d || !Number.isFinite(d.leafCol)) throw new Error("Fern-Farbe: Studio-Laubfarbe fehlt für " + art);
            return globalThis.__phytoCore.laubGebacken(d, SG);
        });
        return this._fernLaubLin;
    }

    // DAS JAHR DER FÜNF WALD-ARTEN (w21-laub-jahr-fern, die Folge von `_fernLaubLinear`): je Art ihre Rinde (der Wipfel `barkB`
    // ihres Phänotyps, linear nach dem FARB-GESETZ — die Äste, die die kahle Krone zeigt) und ob sie ihr Laub wirft (keine
    // Konifere: der Phänotyp, dieselbe Quelle wie die Nadel der Karte). Der Fern-Faden trägt daraus die Teile des Jahrs
    // (`fernFarbeTeile` `jahr`). Einmal je Sitzung — ohne Phänotyp bricht die Fern-Farbe laut. DER HERBST JE ART (jahreslauf#2):
    // je Art ihre Tönung an der Herbst-Stütze (phyto-core `herbstTon`, dieselbe Zeile wie nah `herbstVersatz`) und die Tönung der
    // Stütze `stuetze` (`herbstStuetze`) — das Dach tönt jede Art in IHREM Herbst (`kroneImJahr` H · w · Sh).
    _fernJahrArten() {
        if (this._fernJahrArt) return this._fernJahrArt;
        const c = new THREE.Color();
        const rinde = [];
        const wirft = [];
        const hoehe = [];
        const herbst = [];
        const P = globalThis.__phytoCore;
        const SG = AnazhRealm._saisonGesetz();
        for (const art of ["baum_kiefer", "baum_tanne", "baum_eiche", "baum_birke", "baum_erle"]) {
            const a = this._phytoArt(art);
            const d = a && globalThis.__phytoCore.artPhaenotyp(a.rec.s, a.rec);
            if (!d || !Number.isFinite(d.barkB)) throw new Error("Fern-Farbe: die Studio-Rinde fehlt für " + art);
            c.setHex(d.barkB);
            rinde.push([c.r, c.g, c.b]);
            wirft.push(d.conifer ? 0 : 1);
            if (!(d.hoeheM > 0)) throw new Error("Fern-Farbe: die Wipfel-Höhe fehlt für " + art);
            hoehe.push(d.hoeheM); // die Wipfel-Höhe des Dachs (B6, phyto-core `forestDachImBlick`): dieselbe Zahl wie die Kamm-Krone
            herbst.push(P.herbstTon(art, SG));
        }
        return (this._fernJahrArt = { rinde, wirft, hoehe, herbst, stuetze: P.herbstStuetze(SG) });
    }

    // Die Saison der laufenden Phase als {r, g, b} (der CPU-Spiegel von `uSeasonMul`, `_saisonMul` ist die EINE Formel).
    _fernSaison(out) {
        const ph = typeof this.state.seasonPhase === "number" ? this.state.seasonPhase : 0.375;
        return this._saisonMul(ph, out || { r: 1, g: 1, b: 1 });
    }
    // Die Präsenz des Laubs der laufenden Phase (der CPU-Spiegel von `uLaubPraesenz.x`, `_saisonPraesenz` ist die EINE Formel):
    // Feld und Kamm-Krone legen sie im Faden bzw. auf der CPU über ihr Dach (`kroneImJahr`).
    _fernPraesenz() {
        const ph = typeof this.state.seasonPhase === "number" ? this.state.seasonPhase : 0.375;
        return this._saisonPraesenz(ph, this._fernPraesenzV || (this._fernPraesenzV = { x: 1, y: 1, z: 1 })).x;
    }
    // Das Gewicht der Herbst-Stütze der laufenden Phase (der CPU-Spiegel von `uHerbst`, `_herbstGewicht`): Feld und Kamm-Krone tönen
    // damit jede Art in IHREM Herbst (`kroneImJahr`, jahreslauf#2).
    _fernHerbst() {
        return AnazhRealm._herbstGewicht(typeof this.state.seasonPhase === "number" ? this.state.seasonPhase : 0.375);
    }

    // DER EINE Punkt-Helfer (CPU-Schleife UND Feld-Zeichner): globaler Vertex-Index → Schale/Lokal-
    // Index/Reihe + aufs Schalen-Snap-Gitter gerundetes Welt-XZ (Höhen schwimmen beim Re-Zentrieren nie).
    _fernRingPunkt(fr, gIdx) {
        const W = AnazhRealm.FERN_RING.winkel;
        let s = 0;
        while (s < fr.schalen.length - 1 && gIdx >= fr.schalen[s + 1].off) s++;
        const sh = fr.schalen[s];
        const li = gIdx - sh.off;
        const row = (li / W) | 0;
        const ai = li - row * W;
        const ort = AnazhRealm._fernRingOrt(fr, sh, row, ai, {});
        const rad = ort.rad;
        // die Masche einer Form-Schale wächst mit r + r0 (ihre Reihen r0·(q^j − 1)), die des Rings mit r
        const rM = sh.form ? rad + sh.r0 : rad;
        return {
            s,
            g: gIdx,
            li,
            row,
            rad, // der LOCH-DECKEL liest den Reihen-Radius (Deck-Zonen-Urteil)
            ang: ort.ang, // der ungerundete Winkel um den Anker und der Reihen-Faktor der Schale (die Masche, `fernKrone`)
            q: sh.q,
            // der Abstand zum Auge in der Ebene (das Dach im Blick, `fernDachImBlick`): im Ring der Radius, in der Form gemessen
            weit: sh.form ? Math.hypot(ort.x - fr.anchorX, ort.z - fr.anchorZ) : rad,
            // die Masche des Punkts (`_fernFarbeMasche`): halbe Breite tangential, halbe Tiefe radial (Reihen-Faktor)
            fuss: {
                ax: AnazhRealm._fernRingAx(fr, sh),
                az: AnazhRealm._fernRingAz(fr, sh),
                ht: (Math.PI * rM) / W,
                hr: (AnazhRealm.FERN_RING.seite * Math.PI * rM) / W,
            },
            x: ort.x,
            z: ort.z,
        };
    }

    // DER ANKER EINER SCHALE (A154): der Ring liegt um das Auge (`anchorX/Z`, der Re-Anker rückt ihn), die Schale einer Form um
    // ihren Schlot (fest, solange die Form gilt)
    static _fernRingAx(fr, sh) {
        return sh.form ? sh.ax : fr.anchorX;
    }
    static _fernRingAz(fr, sh) {
        return sh.form ? sh.az : fr.anchorZ;
    }
    // der Radius der Reihe `row` und die (gebrochene) Reihe am Radius d: der Ring geometrisch inner·q^row, die Form r0·(q^row − 1)
    static _fernRingReiheRad(sh, row) {
        if (sh.form) return row >= sh.reihen - 1 ? sh.aussen : sh.r0 * (Math.pow(sh.q, row) - 1);
        return sh.inner * Math.pow(sh.aussen / sh.inner, row / (sh.reihen - 1));
    }
    static _fernRingRadReihe(sh, d) {
        if (sh.form) return Math.log(Math.max(d, 0) / sh.r0 + 1) / Math.log(sh.q);
        return Math.log(Math.max(d, sh.inner) / sh.inner) / Math.log(sh.q);
    }
    // die Formen des Grunds (gelaende-core `formNormal`, der Rufer `_gelaendeFormRufen`), die nächste zum Ort zuerst — heute
    // trägt der Grund-Term eine; jede weitere teilt sich das Budget der Reihen (`FERN_RING.formReihen`)
    _fernRingFormen(pos) {
        const g = this._gelaende && this._gelaende();
        const terme = g && g.erbgut && g.erbgut.terme;
        const aus = [];
        if (terme) for (const t of terme) if (t && t.form) aus.push(t.form);
        if (pos) aus.sort((a, b) => Math.hypot(a.x - pos.x, a.z - pos.z) - Math.hypot(b.x - pos.x, b.z - pos.z));
        return aus;
    }
    static _fernRingFormSchluessel(formen) {
        // nur die Lage der Schale (Schlot, innerste und äußerste Reihe): ein neuer Welt-Tag derselben Form baut kein Netz neu
        return formen
            .map((f) => `${Math.round(f.x)}:${Math.round(f.z)}:${f.gitter.r0}:${f.gitter.rMax}`)
            .sort()
            .join("|");
    }

    // DER ORT EINES SCHALEN-PUNKTS (Reihe, Winkel-Index): GEOMETRISCHE Reihen-Radien — Auflösung dort, wo das Auge ist (Reihe-0-
    // Tiefe ≈ inner·(q−1); lineare Reihen gäben Riesen-Quads an der Innenkante, deren Farb-Interpolation als Streifen liest) —,
    // das Welt-XZ aufs Schalen-Snap-Gitter gerundet. Der Punkt-Helfer und die Nachbar-Frage der Naht lesen ihn.
    static _fernRingOrt(fr, sh, row, ai, out) {
        const rad = AnazhRealm._fernRingReiheRad(sh, row);
        const ang = (ai / AnazhRealm.FERN_RING.winkel) * Math.PI * 2;
        out.rad = rad;
        out.ang = ang;
        if (sh.form) {
            // die Form-Schale steht fest um ihren Schlot: kein Snap-Gitter (es hielt den Ring beim Re-Anker still)
            out.x = sh.ax + Math.cos(ang) * rad;
            out.z = sh.az + Math.sin(ang) * rad;
            return out;
        }
        out.x = Math.round((fr.anchorX + Math.cos(ang) * rad) / sh.snap) * sh.snap;
        out.z = Math.round((fr.anchorZ + Math.sin(ang) * rad) / sh.snap) * sh.snap;
        return out;
    }

    // AN DER NAHT (K16): trägt ein gebauter Chunk den Ring-Punkt oder einen der acht Punkte der Schale um ihn, liegt der Punkt
    // auf dem vollen Gesetz (`_fernRingY`). Die Frage stellt nur die Bau-Zone (`bauZoneRad`: wo ein Chunk stehen kann).
    _fernRingNaht(fr, p) {
        if (p.s !== 0 || !(p.rad <= fr.bauZoneRad)) return false;
        if (this._chunkDecktRing(p.x, p.z)) return true;
        const W = AnazhRealm.FERN_RING.winkel;
        const sh = fr.schalen[0];
        const ai = p.li - p.row * W;
        const o = this._fernRingOrtTmp || (this._fernRingOrtTmp = {});
        for (let dr = -1; dr <= 1; dr++) {
            const row = p.row + dr;
            if (row < 0 || row >= sh.reihen) continue; // innen steht der Spieler: dort gibt es keinen Nachbarn
            for (let da = -1; da <= 1; da++) {
                if (!dr && !da) continue;
                AnazhRealm._fernRingOrt(fr, sh, row, (ai + da + W) % W, o);
                if (this._chunkDecktRing(o.x, o.z)) return true;
            }
        }
        return false;
    }

    // DIE FLÄCHE DES FELDES an der Naht (K16, der Einschnitt): der Chunk zeichnet das FELD (Gesetz + 3D-Rauheit + Höhlen-
    // Mündung + Edits), die 2D-Höhe kennt keinen Einschnitt. Jede Ecke eines Naht-Dreiecks (`teilung.randV`: dort zeichnet der
    // Ring über oder neben dem Gebauten) trägt darum die oberste Fläche des Feldes (`_voxelSurfaceY`, derselbe Leser wie Gras
    // und Stand), gemerkt je Anker und Edit-Stand; ohne Fläche das volle Gesetz. Gemessen wird sie nur in der Deck-Wache
    // (`_fernRingDeckWache`, gedeckelt je Takt), nie im Refresh-Strom.
    _fernRingFeldY(fr, p) {
        const voll = fr.vollY[p.g];
        if (!(voll === voll)) return NaN;
        const y = this._voxelSurfaceY(p.x, p.z);
        // OHNE FLÄCHE (die Spalte trägt keinen Boden bis zur Garantie-Tiefe) bleibt die Ecke auf dem Gesetz — gezählt
        // (`feldOhne`, gate:fern-ring Band 9 nennt es), nie still
        if (y === null || !(y === y)) {
            fr.feldOhne = (fr.feldOhne | 0) + 1;
            fr.feldY[p.g] = voll;
        } else fr.feldY[p.g] = y;
        return fr.feldY[p.g];
    }

    // DIE WEICHE DES SAUMS, ihr CPU-Spiegel (K16, der Einschnitt): wie tief (m, senkrecht) der Ring im Saum (`_fernRingRegel` 1)
    // dem Chunk weicht, an (x, z) mit der Normale n seiner Masche — die feste Weiche oder der Fehler der Masche (Steigung ×
    // Durchmesser), was größer ist; der Knoten rechnet dasselbe (`_fernRingEnsure`, depthNode). Leser: gate:fern-ring Band 9.
    _fernRingWeiche(fr, x, z, nx, ny, nz) {
        const F = AnazhRealm.FERN_RING;
        const masche =
            Math.hypot(x - fr.anchorX, z - fr.anchorZ) * AnazhRealm._fernRingMascheJeM() +
            fr.schalen[0].snap * Math.SQRT2;
        const nY = Math.abs(ny);
        return Math.max(F.nahtWeiche, (Math.hypot(nx, nz) * masche) / Math.max(nY, 1e-3));
    }

    // DER DURCHMESSER EINER MASCHE der Schale 0 je Meter Radius: radial die Reihen-Tiefe (q − 1, `_fernRingReihen`), quer der
    // Winkel-Schritt 2π/winkel; dazu trägt jede Ecke ihr Snap (die Weiche addiert snap·√2)
    static _fernRingMascheJeM() {
        const F = AnazhRealm.FERN_RING;
        return Math.hypot((F.seite * 2 * Math.PI) / F.winkel, (2 * Math.PI) / F.winkel);
    }
    // die Masche einer Form-Schale je Meter Abstand vom Schlot (+ r0): ihr wahrer Reihen-Schritt q−1 (das geteilte Budget kann
    // ihn über den des Rings heben) neben dem Winkel-Schritt
    static _fernFormJeM(sh) {
        return Math.hypot(sh.q - 1, (2 * Math.PI) / AnazhRealm.FERN_RING.winkel);
    }
    // DER NERV DER FORM-SCHALE als reine Frage: "" oder der Grund, warum die Form `form` (Schlot dAuge m vom Auge) im Bild gröber
    // stünde als ihr Gesetz — eine Form im Blick (dAuge − rMax unter der äußersten Ring-Kante) ohne Schale, oder eine Schale,
    // deren Masche am Schlot nicht unter 0,85 × der des Rings dort liegt (die Weiche der Stoffe). Am Auge (dAuge ≤ inner) zeichnen
    // die Chunks
    static _fernFormSchaleGrund(form, sh, dAuge, inner) {
        const F = AnazhRealm.FERN_RING;
        const rMax = form.gitter.rMax;
        if (!(dAuge > inner) || dAuge - rMax > F.schalen[F.schalen.length - 1].aussen) return "";
        if (!sh)
            return `steht im Blick (${dAuge.toFixed(0)} m) ohne Schale — das Budget formReihen ${F.formReihen} ist verteilt`;
        const [mForm, mRing] = [form.gitter.r0 * AnazhRealm._fernFormJeM(sh), dAuge * AnazhRealm._fernRingMascheJeM()];
        if (!(mForm < 0.85 * mRing))
            return `zeichnet am Schlot ${mForm.toFixed(1)} m, der Ring dort ${mRing.toFixed(1)} m (Soll < 0,85×)`;
        return "";
    }

    // ═══ DIE NEIGUNG DES GESETZES FÜR DEN RING (ferne.K4) ═══
    // Die Normalen-Karte unabhängig von der Masche (Geometry Clipmaps, Losasso & Hoppe 2004; jede Landschaft mit LOD-Ketten): jede
    // Stufe der Ferne schattiert mit der Normale des GESETZES an ihrem Ort, nie mit der ihrer Masche. Die Masche des Rings steht bei
    // 5 km 164 × 490 m weit (192 Winkel, Reihen-Faktor 1,098) — ihre Normale kannte die Hänge des Gesetzes nicht: über 400 Orte mit
    // N·L > 0,2 (Sonne 5°, Dorf, Median 0,283) trug sie N·L 0,13, Korrelation −0,046 (swiftshader, Holz voll); der Lichthang empfing
    // je N·L des Gesetzes kaum Sonne (+0,0018 Luma am Hang mit N·L 0,71), Schatten- gegen Lichthang 0,6708 (Radeon f773818c).
    // DIE KARTE: die Schicht der Kronen-Karte hinter ihren Stufen (`wegeKarte.neigung`, `N`² Texel à `texelM` um den Anker des
    // Rings, ±8 km), je Texel die Normale aus dem Gitter des Gesetzes (zentrale Differenz über 2 · `texelM`, die Höhe ohne Detail
    // wie das Gitter der Horizont-Karte — `gitter` im Feld-Faden, à `zeilenJeAuftrag` Zeilen), R/G = x/z · ½ + ½. Neu, wenn der
    // Anker `nachM` gewandert ist; die alte Karte trägt, bis die neue ganz steht. Erst nach dem ersten Weltbild (die Ankunft
    // trägt sie nie); ein Bruch des Fadens meldet sich EINMAL laut und hält die Karte an.
    _fernNeigungEnsure() {
        const st = this.state;
        if (st.fernNeigung) return st.fernNeigung;
        const karte = this._wegeKarteEnsure().neigung;
        const U = this._uniformHeimatTeilen({
            ursprung: THREE.TSL.uniform(new THREE.Vector2(0, 0)),
            bereit: THREE.TSL.uniform(0),
        });
        st.fernNeigung = { karte, U, mitte: null, flug: false, gen: 0, gebrochen: false, stand: 0 };
        return st.fernNeigung;
    }

    _fernNeigungTakt(fr) {
        const st = this.state;
        const K = this._fernNeigungEnsure();
        if (K.flug || K.gebrochen || !st._weltbildDa || !fr) return;
        const F = AnazhRealm.FERN_NEIGUNG;
        const [ax, az] = [fr.anchorX, fr.anchorZ];
        if (!Number.isFinite(ax) || !Number.isFinite(az)) return;
        if (K.mitte && Math.hypot(ax - K.mitte[0], az - K.mitte[1]) <= F.nachM) return;
        const [N, d] = [K.karte.N, F.texelM];
        const [cx, cz] = [Math.round(ax / d) * d, Math.round(az / d) * d];
        // die Ecke des Texels (0, 0); das Gitter der Höhen trägt die Mitten der Texel samt einem Rand-Ring (N + 2)²
        const [ux, uz] = [cx - (N / 2) * d, cz - (N / 2) * d];
        const M = N + 2;
        const [gx, gz] = [ux - d / 2, uz - d / 2];
        const h = new Float32Array(M * M);
        const gen = K.gen;
        K.flug = true;
        const zeilen = (j0) => {
            if (K.gen !== gen) return;
            if (j0 >= M) {
                const D = K.karte.daten;
                const zu8 = (v) => Math.max(0, Math.min(255, Math.round((v * 0.5 + 0.5) * 255)));
                for (let j = 0; j < N; j++)
                    for (let i = 0; i < N; i++) {
                        const k = (j + 1) * M + i + 1;
                        const [nx, ny, nz] = [h[k - 1] - h[k + 1], 2 * d, h[k - M] - h[k + M]];
                        const l = Math.hypot(nx, ny, nz);
                        D[(j * N + i) * 4] = zu8(nx / l); // vier Kanäle je Texel, R/G die Normale
                        D[(j * N + i) * 4 + 1] = zu8(nz / l);
                    }
                this._wegeSchichtHoch(K.karte.tex, K.karte.schicht);
                K.U.ursprung.value.set(ux, uz);
                K.U.bereit.value = 1;
                K.mitte = [cx, cz];
                K.stand++;
                K.flug = false;
                return;
            }
            const nz = Math.min(F.zeilenJeAuftrag, M - j0);
            this._fernAuftrag("gitter", { x0: gx, z0: gz + j0 * d, d, nx: M, nz })
                .then((a) => {
                    if (K.gen !== gen) return;
                    const z = a && a.hoehen;
                    if (!z || z.length !== M * nz)
                        throw new Error(`die Antwort trägt ${z ? z.length : 0} statt ${M * nz} Höhen`);
                    for (let k = 0; k < z.length; k++) {
                        if (!Number.isFinite(z[k])) throw new Error(`die Höhe ${z[k]} am Gitter-Punkt ${j0 * M + k}`);
                        h[j0 * M + k] = z[k];
                    }
                    zeilen(j0 + nz);
                })
                .catch((e) => {
                    if (K.gen === gen) [K.flug, K.gebrochen] = [false, true];
                    this._stoffBruch("die Neigung des Rings (das Gitter im Feld-Faden)", e);
                });
        };
        zeilen(0);
    }

    // Eine Welt geht (`_fernRingDispose`): ihre Neigung gilt nicht mehr, ein Auftrag im Flug fällt, der Ring liest seine Masche.
    _fernNeigungLeeren() {
        const K = this.state.fernNeigung;
        if (!K) return;
        K.gen++;
        K.flug = false;
        K.gebrochen = false;
        K.mitte = null;
        K.U.bereit.value = 0;
    }

    // DIE NORMALE DES RINGS (TSL, Leser `_buildToonNodeMaterial` mit `fernNeigung`): die Normale der Karte, wo die Masche des
    // Empfängers (`masche`, m) gröber steht als ein Texel — über ein Texel weich (`texelM` … 2 · `texelM`, am Ring ab ~0,5 km), in
    // der Karte und wenn sie steht; sonst die Normale der Masche (`nMasche`). Das Licht, die Zuwendung des Schattens und die
    // Bestrahlung des Himmels lesen sie (die wahre Normale des Stoffs) — am Ort `ort`, dem Treffer des Blicks auf dem Gesetz
    // (`_horizontBoden`), nie an der Sehne.
    _fernNeigungNormale(nMasche, masche, ort = THREE.TSL.positionWorld) {
        const T = THREE.TSL;
        const K = this._fernNeigungEnsure();
        const F = AnazhRealm.FERN_NEIGUNG;
        const q = ort.xz.sub(K.U.ursprung).div(K.karte.N * F.texelM);
        const t = T.texture(K.karte.tex, q).depth(T.int(K.karte.schicht)).level(T.float(0));
        const [x, z] = [t.r.mul(2).sub(1), t.g.mul(2).sub(1)];
        const n = T.vec3(x, T.sqrt(T.max(T.float(1).sub(x.mul(x)).sub(z.mul(z)), 0)), z);
        const w = T.smoothstep(F.texelM, 2 * F.texelM, masche)
            .mul(AnazhRealm._imEinheitsQuadrat(q))
            .mul(K.U.bereit);
        return T.normalize(T.mix(nMasche, n, w));
    }

    // DIE REGEL DES maskNode, ihr CPU-Spiegel (K16, die Naht; die Herleitung steht am Stoff in `_fernRingEnsure`): 2 = der Ring
    // verwirft (ein Deck trägt sicher), 1 = Saum (der Ring zeichnet und weicht dem Chunk um `nahtWeiche` in die Tiefe), 0 = frei.
    // Leser: gate:fern-ring Band 9 (das Loch, der Durchstich) — dieselbe Rechnung wie der Knoten, Texel für Texel.
    _fernRingRegel(fr, x, z) {
        const M = fr.maske;
        const span = this._voxelChunkConfig().span;
        const ci = Math.floor(x / span);
        const cj = Math.floor(z / span);
        const lx = x - ci * span;
        const lz = z - cj * span;
        const i = ci - M.uZelle0.value.x;
        const j = cj - M.uZelle0.value.y;
        const T = (a, b) => {
            const drin = a >= 0 && b >= 0 && a < M.n && b < M.n;
            const k = (b * M.n + a) * 4;
            const g = drin && M.daten[k] / 255 > 0.5;
            return { b: g, s: g ? (M.daten[k + 1] / 255) * 25.5 : 0 };
        };
        let w = 0;
        for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) w = Math.max(w, T(i + dx, j + dz).s);
        const T00 = T(i, j);
        const untenX = lx < w * 1.5;
        const untenZ = lz < w * 1.5;
        const nahX = untenX || lx > span - w * 0.5;
        const nahZ = untenZ || lz > span - w * 0.5;
        const ix = untenX ? -1 : 1;
        const jz = untenZ ? -1 : 1;
        const TX = T(i + ix, j);
        const TZ = T(i, j + jz);
        const TXZ = T(i + ix, j + jz);
        const traegt = (t) => t.b && t.s === T00.s;
        const sicher = T00.b && (!nahX || traegt(TX)) && (!nahZ || traegt(TZ)) && (!(nahX && nahZ) || traegt(TXZ));
        if (sicher) return 2;
        return T00.b || (nahX && TX.b) || (nahZ && TZ.b) || (nahX && nahZ && TXZ.b) ? 1 : 0;
    }

    // Der Ring weicht dem Gebauten: trägt ein GEBAUTER, sichtbarer Chunk die Säule, existiert der Ring
    // dort nicht (keine zweite Terrain-Wahrheit über/unter Edits) — die Masken-Karte des Rings (`_fernRingMaske`,
    // `maskNode`) verwirft dort sein Fragment.
    _chunkDecktRing(x, z) {
        const st = this.state;
        if (!st.voxelChunks || st.voxelChunks.size === 0) return false;
        const { span } = this._voxelChunkConfig();
        return this._chunkGezeichnet(st.voxelChunks.get(`${Math.floor(x / span)},${Math.floor(z / span)}`));
    }

    // Zeichnet dieser Chunk-Eintrag Boden? Gebaut, nicht leer, sichtbar = Mesh + jede Eltern-Stufe (Region-Bundles blenden
    // als Gruppe). Leser: `_chunkDecktRing` und die Masken-Karte des Rings.
    _chunkGezeichnet(e) {
        if (!e || e.empty || !e.mesh) return false;
        let o = e.mesh;
        while (o) {
            if (o.visible === false) return false;
            o = o.parent;
        }
        return true;
    }

    // DIE MASKE DES GEBAUTEN (K16, `maskNode` des Rings): je Chunk der Bau-Zone um den Anker ein Texel, 255 wo ein gezeichneter
    // Chunk steht (`_chunkGezeichnet`). Neu geschrieben nur, wenn sich die Chunk-Menge regt (`_weltRegt(true)`) oder der Anker
    // wandert; hochgeladen nur, wenn ein Texel sich ändert.
    _fernRingMaske(fr) {
        const M = fr.maske;
        const st = this.state;
        const chunks = st.voxelChunks;
        const schluessel = `${this._bodenRegung | 0}|${chunks ? chunks.size : 0}|${fr.anchorX}|${fr.anchorZ}`;
        if (M.schluessel === schluessel) return;
        M.schluessel = schluessel;
        const { span } = this._voxelChunkConfig();
        const h = (M.n - 1) / 2;
        const i0 = Math.floor(fr.anchorX / span) - h;
        const j0 = Math.floor(fr.anchorZ / span) - h;
        // je Texel: Rot 255 = gezeichnet, Grün = die Voxel-Kante seiner Stufe × 10 (die Breite des Saums, `_fernRingRegel`)
        const neu = M.neu || (M.neu = new Uint8Array(M.n * M.n * 2));
        neu.fill(0);
        if (chunks)
            for (const [key, e] of chunks) {
                if (!this._chunkGezeichnet(e)) continue;
                const k = key.indexOf(",");
                const i = Number(key.slice(0, k)) - i0;
                const j = Number(key.slice(k + 1)) - j0;
                if (i < 0 || j < 0 || i >= M.n || j >= M.n) continue;
                neu[(j * M.n + i) * 2] = 255;
                neu[(j * M.n + i) * 2 + 1] = Math.round(this._voxelChunkConfig(e.lod || 0).step * 10);
            }
        const voll = M.uZelle0.value.x !== i0 || M.uZelle0.value.y !== j0;
        let anders = voll;
        // DAS FENSTER DER REGUNG (K51-4): die Texel, die sich änderten (a0, b0, a1, b1) — die Teilung urteilt nur die Dreiecke
        // neu, deren Zellen darin liegen (voxel-worker `fernTeilungKlassen`); wandert der Ursprung, ist es die ganze Maske
        let fa0 = M.n,
            fb0 = M.n,
            fa1 = -1,
            fb1 = -1;
        for (let q = 0; q < M.n * M.n; q++)
            if (M.daten[q * 4] !== neu[q * 2] || M.daten[q * 4 + 1] !== neu[q * 2 + 1]) {
                M.daten[q * 4] = neu[q * 2];
                M.daten[q * 4 + 1] = neu[q * 2 + 1];
                anders = true;
                const a = q % M.n,
                    b = (q - a) / M.n;
                if (a < fa0) fa0 = a;
                if (a > fa1) fa1 = a;
                if (b < fb0) fb0 = b;
                if (b > fb1) fb1 = b;
            }
        if (!anders) return;
        const F = M.fenster;
        M.fenster =
            voll || F === "voll"
                ? "voll"
                : F
                  ? [Math.min(F[0], fa0), Math.min(F[1], fb0), Math.max(F[2], fa1), Math.max(F[3], fb1)]
                  : [fa0, fb0, fa1, fb1];
        M.uZelle0.value.set(i0, j0);
        this._fernRingMaskeHoch(fr);
        M.ver = (M.ver | 0) + 1; // die Teilung der Schale 0 folgt (`_fernRingTeilung`)
    }

    // DIE TEILUNG DER SCHALE 0 (K16, die Kosten an der Naht — Prüfung Runde 3): je Dreieck frei (0: der freie Stoff), an der
    // Naht (1: Maske und Weiche) oder sicher getragen (2: kein Index, es zeichnet niemand) — nach der Regel des maskNode
    // (voxel-worker `fernTeilungKlassen`). Neu geurteilt nur, wenn die Maske sich regt (`maske.ver`) oder eine Ecke der Schale
    // wandert (`xzGen`, der Anker); die Indizes reisen nur, wenn ein Dreieck die Klasse wechselt. Leser: der Zeichner,
    // gate:fern-ring Band 12 (die Weiche kostet nur an der Naht) und 13 (die Teilung ist treu).
    // DIE TEILUNG IM FADEN (w14-ankunft-weg, FUND 06.11. `gelaende-fern.js:1782`): das Urteil, die zwei Index-Listen und die
    // Ecken der Naht (`randV`) rechnet der Fern-Faden (`fernTeilung`); hier reisen nur Maske, Lage und Muster hinaus und die
    // Listen herein — höchstens EIN Auftrag im Flug, die Regung dahinter fragt mit seiner Antwort neu. Geteilt wird erst der
    // ganze Ring (`fr.ready`: davor zeichnet er nicht); bis seine Teilung steht, hält der Horizont das erste Bild
    // (`_weltbildLuecken`) und die Welt (`_weltOffen`). Bis hier urteilte der Haupt-Faden jede Regung der Maske unter dem
    // Ladeschirm selbst (swiftshader kalt bis zum ersten Bild 281–353 ms, das Urteil allein 186–268).
    _fernRingTeilung(fr) {
        const T = fr.teilung;
        const M = fr.maske;
        const schluessel = `${M.ver | 0}|${fr.xzGen | 0}`;
        // regte sich Maske oder Lage seit der letzten Teilung, zeichnet im selben Bild die ganze Schale die Naht
        if (T.geteilt && (T.geteilt[0] !== (M.ver | 0) || T.geteilt[1] !== (fr.xzGen | 0))) this._fernRingAlleNaht(fr);
        const frei = AnazhRealm._ringFreiUeberLage(T.geteilt, [M.ver | 0, fr.xzGen | 0], T.frei.drawRange.count);
        if (frei && !T.freiGemeldet) this._bruchMelden(frei);
        T.freiGemeldet = !!frei;
        // DIE TEILUNG IST EINE FUNKTION DES SCHLÜSSELS (A239, `teilungLage`): bestellt wird, solange die Teilung zum Schlüssel fehlt
        // und keine fliegt; ein Ring ohne Teilung bei leerem Flug über TEILUNG_FEHLT_TAKTE ist der Bruch (`teilungFehltNerv`)
        const lage = AnazhRealm.teilungLage(fr.ready, T.flug, T.schluessel, T.geteilt, schluessel);
        T.fehlt = lage === "fehlt" ? (T.fehlt | 0) + 1 : 0;
        const fehlt = AnazhRealm.teilungFehltNerv(T.fehlt, schluessel, T.geteilt);
        if (fehlt) this._bruchMelden(fehlt);
        if (lage !== "bestelle") return;
        T.schluessel = schluessel;
        const stand = [M.ver | 0, fr.xzGen | 0]; // der Stand, den diese Teilung urteilt (`T.geteilt`, die Ankunft `_horizontOffen`)
        // DER TAKT KOSTET, WAS IHN BETRIFFT (K51-4, Lehre 25): regte sich nur die Maske (die Lage der Schale steht), urteilt die
        // Teilung nur die Dreiecke am Fenster der Regung (`M.fenster`) neu — jeder Stufen-Wechsel eines Chunks urteilte vorher
        // alle Dreiecke der Schale 0 (OMEN 1410-boden gehend: das Urteil +0,11 ms je Frame, Radeon bis 13 ms je Lauf)
        const fenster = T.xzGen === (fr.xzGen | 0) && Array.isArray(M.fenster) ? M.fenster : null;
        M.fenster = null;
        T.xzGen = fr.xzGen | 0;
        const geo = fr.geos[0];
        const [daten, P, I] = [M.daten.slice(), geo.attributes.position.array.slice(), geo.index.array.slice()];
        const alt = fenster ? { fenster, klasse: T.klasse.slice(), sMax: T.sMax } : null;
        const auftrag = {
            type: "fern-teilung",
            daten,
            n: M.n,
            i0: M.uZelle0.value.x,
            j0: M.uZelle0.value.y,
            span: this._voxelChunkConfig().span,
            P,
            I,
            alt,
        };
        T.flug = true;
        // (die Teilung trägt alles, was sie urteilt, im Auftrag — sie geht an den Teilungs-Faden (`_teilungAuftrag`), in dem nichts
        // anderes wartet: auf der freiesten Ring-Bahn wartete sie hinter dem ungezählten Stand der Bahn, nach dem Sprung 600 −650 an
        // der OMEN bis der Boden des Bilds ganz war und dann im Flug, der Horizont hielt 5,5 s)
        const fb = this._teilungFadenStand;
        [T.flugT0, T.bahn, T.vorIhr, T.runden] = [
            performance.now(),
            "teilung",
            fb ? fb.pending.size : 0,
            (T.runden | 0) + 1,
        ];
        this._teilungAuftrag(auftrag, [daten.buffer, P.buffer, I.buffer].concat(alt ? [alt.klasse.buffer] : [])).then(
            (a) => {
                T.flug = false;
                // die Uhr der Teilung (der Halter): Warten vor dem Faden · Rechnen in ihm · der Weg zurück, je in ms
                const zu = performance.timeOrigin + performance.now();
                const ab = performance.timeOrigin + T.flugT0;
                T.uhr = a.uhr ? [a.uhr[0] - ab, a.uhr[1] - a.uhr[0], zu - a.uhr[1]] : null;
                if (AnazhRealm._teilungWartetZuLang(T.uhr, AnazhRealm.TEILUNG_WARTEN_MS))
                    this._bruchMelden(`TEILUNG WARTET: die Teilung der Schale 0 wartete ${Math.round(T.uhr[0])} ms vor ihrem Faden (Schwelle ${AnazhRealm.TEILUNG_WARTEN_MS} ms), rechnete ${Math.round(T.uhr[1])} ms — in den Teilungs-Faden kam ein anderer Auftrag (Täter: stamm/gelaende-chunks.js _teilungAuftrag)`); // prettier-ignore
                if (this.state.fernRing !== fr) return; // der Ring fiel (Neubau): seine Teilung mit ihm
                // EINE ALTE LAGE ZEICHNET NIE FREI: urteilte die Teilung eine Lage, die der Ring schon verließ (der Re-Anker legt
                // die Schale 0 in Scheiben neu), bleibt die ganze Schale im Stoff der Naht, bis die Teilung die Lage einholt
                if (stand[1] !== (fr.xzGen | 0)) return this._fernRingAlleNaht(fr);
                T.sMax = a.sMax;
                T.geteilt = stand; // die Schale 0 trägt eine Teilung zu Maske und Lage dieses Stands
                let anders = false;
                for (let t = 0; t < a.klasse.length && !anders; t++) anders = a.klasse[t] !== T.klasse[t];
                // regte sich die Maske, während die Teilung rechnete: ihre Klassen tragen die nächste Fenster-Teilung, gezeichnet
                // wird weiter die ganze Naht
                if (stand[0] !== (M.ver | 0)) {
                    T.klasse.set(a.klasse);
                    return this._fernRingAlleNaht(fr);
                }
                if (!anders && T.randV && !T.alleNaht) return;
                T.alleNaht = false;
                T.klasse.set(a.klasse);
                T.frei.index.array.set(a.frei);
                T.naht.index.array.set(a.naht);
                // DER ZEICHEN-BEREICH IST DIE ZAHL DER TEILE (ferne.K2#2): r184 liest `drawRange` bei jedem Draw — die Rest-Plätze
                // zeichnen nie. Bis hier zog jeder Teil die volle Länge der Schale 0: die Band-Linse buchte 2 × 14 976 Dreiecke
                // für 14 976, der Boden an Genesis 65 927 über seinem Haushalt 64 000.
                T.frei.setDrawRange(0, a.n[0] * 3);
                T.naht.setDrawRange(0, a.n[1] * 3);
                T.randV = a.randV; // die Ecken der Naht-Dreiecke tragen die Fläche des Feldes (`_fernRingFeldY`)
                T.gen = (T.gen | 0) + 1; // die Deck-Wache geht neu (`_fernRingDeckWache`)
                T.frei.index.needsUpdate = true;
                T.naht.index.needsUpdate = true;
                T.n = a.n;
            },
            (e) => {
                T.flug = false;
                // die verworfene Teilung bestellte nichts: der Schlüssel fällt, der nächste Takt bestellt sie zum Stand neu (vorher
                // stand er auf dem Stand, die Teilung kam bis zur nächsten Regung nie, und `_fernRingGeteilt` sagte ja)
                if (T.schluessel === `${stand[0]}|${stand[1]}`) T.schluessel = null;
                this._bruchMelden(
                    `HORIZONT: der Teilungs-Faden teilte die Schale 0 nicht — ${e && e.message ? e.message : e}`,
                    e
                );
            }
        );
    }
    // Steht die Teilung der Schale 0 zum Stand von Maske und Lage? (der Leser: das erste Bild und die Welt) — oder trägt die
    // ganze Schale den Stoff der Naht (`_fernRingAlleNaht`): dann hält die Maske je Pixel den Ring aus dem Gebauten, in jedem Bild
    _fernRingGeteilt(fr) {
        const T = fr.teilung;
        return !!T.alleNaht || (!T.flug && T.schluessel === `${fr.maske.ver | 0}|${fr.xzGen | 0}`);
    }

    // DER INNERE RAND IST BEKANNT, BEVOR DIE TEILUNG STEHT: Losasso & Hoppe 2004 (Geometry Clipmaps, n = 255) — der gröbere Ring
    // ist hohl, sein Inneres trägt die feinere Stufe; hier hält die Maske des Gebauten (`stoffNaht.maskNode`, je Pixel) den Ring
    // draußen. Verlässt die Schale 0 ihre geteilte Lage, legt dieser Schritt ALLE Dreiecke in die Naht (frei 0) — der Ring zeichnet
    // im selben Bild richtig, die feine Teilung (frei · Naht · getragen) wächst danach im Faden ein. Vorher zeichnete die alte
    // Teilung frei über das Gebaute, und das erste Bild wartete auf die Teilung, die dem Re-Anker nachlief (1640 −820: 5,4 s).
    _fernRingAlleNaht(fr) {
        const T = fr.teilung;
        if (!T || T.alleNaht) return;
        const voll = fr.geos[0].index.array;
        T.naht.index.array.set(voll);
        T.naht.setDrawRange(0, voll.length);
        T.frei.setDrawRange(0, 0);
        T.naht.index.needsUpdate = true;
        T.n = [0, voll.length / 3];
        T.alleNaht = true;
    }

    // DER EINE SETZ-HELFER (jeder Weg, der einen Ring-Punkt legt, schreibt durch DIESELBE Naht): die Höhe aus dem Gesetz des
    // Punkts (`_fernRingY`) und die Teile, die der Fern-Faden für ihn rechnete (`fr.teile`, B2) — nass trägt der Punkt das
    // Wasser (Deckung 0, Wasser-Anteil 1). Ein trockener Punkt ohne Teile ist ein Bruch des Fadens (laut).
    _fernRingSetzVertex(fr, p, wl) {
        const geo = fr.geos[p.s];
        const pos = geo.attributes.position;
        if (p.s === 0 && (pos.getX(p.li) !== p.x || pos.getZ(p.li) !== p.z)) {
            fr.xzGen++; // die Teilung folgt der Lage — bis sie sie einholt, trägt die ganze Schale die Naht
            if (fr.teilung && fr.teilung.geteilt) this._fernRingAlleNaht(fr);
        }
        const nass = this._fernRingNass || (this._fernRingNass = { y: 0, spiegel: 0 });
        pos.setXYZ(p.li, p.x, this._fernRingY(fr, p, wl, nass), p.z);
        const wet = nass.y < nass.spiegel;
        fr.nass[p.g] = wet ? 1 : 0;
        const o = p.g * 8;
        const JT = globalThis.__phytoCore.KRONE_JAHR.teile;
        // DER NERV trockener-Punkt-traegt-Teile: Faden und Feld teilen den Spiegel an EINER Grenze (`gezeitGrenzeK`); spart der
        // Faden einem Punkt die Teile, den das Feld trocken sieht, wirft das Bild (OMEN :4851 18.12.: 1802 Würfe vor dem Schnitt)
        if (!wet && !(fr.teile[o] === fr.teile[o]))
            throw new Error("Fern-Ring: der trockene Punkt " + p.g + " trägt keine Teile aus dem Fern-Faden");
        // DER NERV zelge-teilt-den-acker (S10): je Parzelle EINE Zelge — die Werte eines Punkts teilen den Acker seines Bodens
        // (jeder 0 … 1, die Summe ≤ 1); reißt es, malt der Stoff den Tag einer Zelge mehrfach über das Jahresmittel
        const ze = wet ? AnazhRealm.FERN_ZELGE_LEER : fr.zelge.subarray(p.g * 3, p.g * 3 + 3);
        const riss = AnazhRealm.fernZelgeHaelt(ze);
        if (riss && !fr.zelgeRiss) {
            fr.zelgeRiss = riss; // einmal je Ring — der Bruch ist eine Klasse des Fadens, nicht des Punkts
            this._bruchMelden(
                `FERNE: der Punkt ${p.g} bei ${p.x.toFixed(0)},${p.z.toFixed(0)} teilt den Acker nicht (${riss}; Soll je Zelge 0 … 1, Summe ≤ 1) · Täter: voxel-worker.js \`fernFarbeTeile\` zelge`,
                new Error("zelge")
            );
        }
        AnazhRealm._fernRingSchreibe(
            geo,
            p.li,
            wet ? this._fernRingWasserTeile() : fr.teile.subarray(o, o + 8),
            wet ? AnazhRealm.FERN_JAHR_LEER : fr.jahr.subarray(p.g * JT, p.g * JT + JT),
            wet ? 0 : fr.dach[p.g],
            wet ? AnazhRealm.FERN_SCHNEE_LEER : fr.schnee.subarray(p.g * 2, p.g * 2 + 2),
            ze
        );
    }

    // Die Teile des Wassers: der Wasser-Körper des Gesetzes, ohne Krone, Wasser-Anteil 1 (der Ring-Stoff zeichnet den Blick).
    _fernRingWasserTeile() {
        if (this._fernWasserTeile) return this._fernWasserTeile;
        const w = this._fernWasserKoerper();
        return (this._fernWasserTeile = new Float32Array([w[0], w[1], w[2], 0, 0, 0, 0, 1]));
    }

    // Die Höhe EINES Ring-Punkts aus seinem Gesetz: unter Wasser flach unter dem Spiegel (`_fernRingWasserTiefe`), die
    // innerste Reihe jeder Schale taucht −saumDrop (die Saum-Tauchkante). Gesetz, Fläche, Spiegel und Fluss der Masche rechnete
    // der Fern-Faden (`fr.nassY` · `fr.spiegelTeile` — der Spiegel zur Stufe der Gezeit — · `fr.flussC` · `fr.flussSp`, B2). DIE NAHT (K16, `_fernRingNaht`): wo ein
    // gebauter Chunk den Punkt oder einen Nachbarn trägt, liegt der Ring auf dem VOLLEN Gesetz (`vollY`, dieselbe Höhe wie der
    // Chunk, ohne die Loch-Senkung), die Ecke eines Naht-Dreiecks auf der Fläche des Feldes (`feldY`) — nur dort fragt der
    // Haupt-Faden das Wasser des Bodens selbst (`_fernNass`: Kanal, See, Meer), denn nur er kennt das Gebaute. Im Gebauten
    // zeichnet der Ring nicht (die Masken-Karte, `_fernRingMaske`). DIE HÖHE DES FLUSSES (K16): wo ein Fluss die Masche zum
    // Anteil c deckt, liegt der trockene Punkt auf Boden × (1 − c) + dem Spiegel des Flusses × c.
    _fernRingY(fr, p, wl, nass) {
        const F = AnazhRealm.FERN_RING;
        const g = p.g;
        const rand = fr.teilung.randV;
        let law = p.s === 0 && rand && rand[p.li] ? fr.feldY[g] : NaN; // die Ecke eines Naht-Dreiecks: das Feld
        if (!(law === law) && this._fernRingNaht(fr, p)) law = fr.vollY[g];
        // DIE KRONE DER MASCHE (bauen.K4): Feld und volles Gesetz messen die Ecke, ein Turm in ihrer Masche steht über beiden
        if (law === law) law = Math.max(law, fr.krone[g]);
        const aus = nass || this._fernRingNass || (this._fernRingNass = { y: 0, spiegel: 0 });
        let wet;
        if (law === law) wet = this._fernNass(p.x, p.z, law, wl, aus);
        else {
            // der Spiegel des Punkts aus seinen Teilen zur Stufe der Gezeit (`_gezeitGilt`) — die EINE Zusammensetzung des Gesetzes
            const G = globalThis.__gelaendeCore;
            aus.y = fr.nassY[g];
            aus.spiegel = G.spiegelZurStufe(fr.spiegelTeile, g * G.SPIEGEL_TEILE, this._gezeitGilt().k, aus.y, wl);
            wet = aus.y < aus.spiegel;
        }
        let y = wet ? aus.spiegel - this._fernRingWasserTiefe() : aus.y;
        if (!wet) {
            const c = fr.flussC[g];
            const sp = fr.flussSp[g];
            if (c > 0 && sp === sp) y += (sp - y) * c;
        }
        // die innerste Reihe des Rings taucht (die Saum-Tauchkante); die einer Form ist ihr Schlot und taucht nie
        if (p.row === 0 && !fr.schalen[p.s].form) y -= F.saumDrop;
        // DIE KUGEL (A162): der Grund fällt mit dem Abstand d vom Anker um d²/2R unter die Ebene (8 km: 5 m, 1 080 km: 92 km) — sonst
        // stünde die Ferne aus der Höhe als Tisch bis zur Kante statt bis zur Kimm (`FERN_KIMM`); am Chunk-Rand (≤ 0,4 km) < 2 cm
        const dx = p.x - fr.anchorX;
        const dz = p.z - fr.anchorZ;
        return y - (dx * dx + dz * dz) / (2 * AnazhRealm.FERN_KIMM.R);
    }
    // die Höhe des Auges (die Kamera der Welt): Ring, Feld und Kamm-Krone rechnen ihr Dach im Blick von ihr (B4/B5)
    _fernAugeY() {
        return this.state.camera.getWorldPosition(this._fernAuge || (this._fernAuge = new THREE.Vector3())).y;
    }
    // DER GEZEICHNETE GRUND (w28-orte-horizont): die Fläche, die das Bild an der Stelle x/z zeigt — trägt ein gezeichneter Chunk die
    // Säule (`_chunkDecktRing`), sein Boden; sonst das Dreieck des Rings über ihr, mit `mitDach` samt dem Hub des Dachs (`aDach`,
    // `_fernDachLift` jenseits der Karte des Walds: die Fläche, die das Auge sieht), ohne ihn der Boden des Rings (ein Haus steht
    // nie auf einer Krone); ohne stehenden Ring das Gesetz der Säule. `ecken` (Int32Array 3) nimmt die Ecken des Dreiecks
    // (globale Indizes, −1: keines) — ihr Leser hängt an ihnen (`_stadtMasseGrundFolgt`). Bis hier stand die Masse eines fernen
    // Hauses auf `getTerrainHeightAt` zur Zeit ihres Baus: über 1,6–2,5 km lagen 69 von 185 Häusern mehr als 0,5 m unter dem Ring.
    _fernFlaecheY(x, z, ecken = null, mitDach = false) {
        if (ecken) ecken[0] = -1;
        const fr = this.state.fernRing;
        const y = fr && fr.ready ? this._fernRingFlaeche(fr, x, z, ecken, mitDach) : NaN;
        return y === y && !this._chunkDecktRing(x, z) ? y : this.getTerrainHeightAt(x, z);
    }
    // das Dreieck der Schale, das x/z trägt (dasselbe Index-Muster je Schale: (v00, v01, v10), (v01, v11, v10)), baryzentrisch in xz
    _fernRingFlaeche(fr, x, z, ecken, mitDach) {
        const W = AnazhRealm.FERN_RING.winkel;
        const [q, O] = [this._fernFlaecheQ || (this._fernFlaecheQ = new Int32Array(4)), [0, -1, 1]]; // die Masche der Stelle zuerst, dann ihre Nachbarn (der Snap rückt die Ecken)
        // die Schale, die das Bild an der Stelle zeichnet, zuerst (der Stoff `_fernRingEnsure`: die Form, wo sie feiner ist)
        const dAuge = Math.hypot(x - fr.anchorX, z - fr.anchorZ);
        const folge = this._fernFlaecheFolge || (this._fernFlaecheFolge = []);
        folge.length = 0;
        // (der Spiegel der Weiche im Stoff: die Form, wo ihre Masche unter 0,85 × der des Rings liegt)
        const mRing = dAuge * AnazhRealm._fernRingMascheJeM() + AnazhRealm.FERN_RING.schalen[0].snap * Math.SQRT2;
        for (let s = 0; s < fr.schalen.length; s++) {
            const sh = fr.schalen[s];
            const dF = sh.form ? Math.hypot(x - sh.ax, z - sh.az) : 0;
            const weicht = sh.form && dAuge > fr.bauZoneRad && dF < sh.aussen * 0.98;
            if (weicht && (dF + sh.r0) * AnazhRealm._fernFormJeM(sh) < 0.85 * mRing) folge.unshift(s);
            else folge.push(s);
        }
        for (const s of folge) {
            const sh = fr.schalen[s];
            const [dx, dz] = [x - AnazhRealm._fernRingAx(fr, sh), z - AnazhRealm._fernRingAz(fr, sh)];
            const rad = Math.hypot(dx, dz);
            const a0 = Math.floor((((Math.atan2(dz, dx) / (2 * Math.PI)) * W) % W) + W) % W;
            if (!(rad >= sh.inner - sh.snap && rad <= sh.aussen + sh.snap)) continue;
            const P = fr.geos[s].attributes.position.array;
            const D = mitDach ? fr.geos[s].attributes.aDach : null; // (verschränkt in der Zeile der Ecke: `getX`)
            const r0 = Math.floor(AnazhRealm._fernRingRadReihe(sh, rad));
            for (let n = 0; n < 9; n++) {
                const r = r0 + O[n % 3];
                if (r < 0 || r > sh.reihen - 2) continue;
                const a = (a0 + O[(n / 3) | 0] + W) % W;
                [q[0], q[1], q[2], q[3]] = [
                    r * W + a,
                    r * W + ((a + 1) % W),
                    (r + 1) * W + a,
                    (r + 1) * W + ((a + 1) % W),
                ];
                for (let t = 0; t < 2; t++) {
                    const [i, j, k] = t ? [q[1], q[3], q[2]] : [q[0], q[1], q[2]];
                    const [x1, z1, x2, z2, x3, z3] = [
                        P[i * 3],
                        P[i * 3 + 2],
                        P[j * 3],
                        P[j * 3 + 2],
                        P[k * 3],
                        P[k * 3 + 2],
                    ];
                    const d = (z2 - z3) * (x1 - x3) + (x3 - x2) * (z1 - z3);
                    if (!d) continue;
                    const l1 = ((z2 - z3) * (x - x3) + (x3 - x2) * (z - z3)) / d;
                    const l2 = ((z3 - z1) * (x - x3) + (x1 - x3) * (z - z3)) / d;
                    if (l1 < -1e-6 || l2 < -1e-6 || 1 - l1 - l2 < -1e-6) continue;
                    if (ecken) [ecken[0], ecken[1], ecken[2]] = [sh.off + i, sh.off + j, sh.off + k];
                    const y = (g) => P[g * 3 + 1] + (D ? D.getX(g) : 0);
                    return l1 * y(i) + l2 * y(j) + (1 - l1 - l2) * y(k);
                }
            }
        }
        return NaN;
    }
    // DER RING UNTER EINEM KREIS (w28-orte-horizont, der Rand eines Orts `_ortRandWirkt`): die Ecken jeder Schale, deren Masche den
    // Kreis um x/z mit dem Radius r (samt Snap, je ±2 Reihen und Winkel, wie `_fernRingUmEdits`) schneidet, gehen neu zum Faden
    _fernRingUmKreis(fr, x, z, r, wer) {
        const W = AnazhRealm.FERN_RING.winkel;
        const gs = new Set();
        for (const sh of fr.schalen) {
            const [ax, az] = [AnazhRealm._fernRingAx(fr, sh), AnazhRealm._fernRingAz(fr, sh)];
            const rad = Math.hypot(x - ax, z - az);
            const ai = Math.round((Math.atan2(z - az, x - ax) / (2 * Math.PI)) * W);
            const R = r + sh.snap;
            const zeile = (d) => AnazhRealm._fernRingRadReihe(sh, d);
            const da = R >= rad ? W >> 1 : Math.ceil((Math.asin(R / rad) / (2 * Math.PI)) * W) + 2;
            const r1 = Math.min(sh.reihen - 1, Math.ceil(zeile(rad + R)) + 2);
            for (let row = Math.max(0, Math.floor(zeile(rad - R)) - 2); row <= r1; row++)
                for (let a = ai - da; a <= ai + da; a++) gs.add(sh.off + row * W + (((a % W) + W) % W));
        }
        if (gs.size) this._fernRingPunkteBestellen(fr, Int32Array.from(gs), wer);
    }

    // DIE NÄSSE DER FERNE (K16, die Naht: dieselbe Höhe UND dasselbe Wasser aus EINEM Gesetz): ein Punkt mit der Gesetzes-
    // Höhe `law` trägt die Form des Gewässers, die die Dichte des Chunks trägt (gelaende-core `gewaesserForm`: Kanal, Damm, See-Becken),
    // und sein Spiegel ist die EINE Wasser-Wahrheit (`_atlasWaterLevelAt`: Meer und See; jenseits der Kacheln der
    // Meeresspiegel; vor der Hydrosphäre der Meeresspiegel `wl` samt der Gezeit). Schreibt `aus.y` (die Fläche) und `aus.spiegel`
    // (−Infinity = trocken) und liefert, ob der Punkt nass ist. Der FLUSS taucht keinen Punkt: sein Kanal (4–17 m) ist
    // schmaler als die Masche der Ferne, sein Wasser trägt die Fern-Farbe als Anteil der Masche (`_fernFlussDeckung`) —
    // ein getauchter Punkt riss Gruben in den Ring (Werkbank 13.10.). Bis K16 nässte jeder Fern-Leser (Ring, Kronen-Karte,
    // Feld-Pass) nur unter dem Meeresspiegel (`law < wl`): Fluss und See endeten an der Bau-Kante.
    _fernNass(x, z, law, wl, aus) {
        const h = this.state.hydrosphere;
        const G = globalThis.__gelaendeCore;
        if (!h || !h.ready) {
            // vor der Hydrosphäre das Meer samt der Gezeit (die Teile des Fadens: `spiegelMeer`)
            aus.y = law;
            aus.spiegel = wl + G.gezeitHubStufe(this._gezeitGilt().k);
            return law < aus.spiegel;
        }
        const meta = this.state.worldMeta;
        const edits =
            meta && meta.voxelEdits && meta.voxelEdits.length ? G.editsAm(this._voxelEditKarte(), x, z) : null;
        // der EINE 2D-Boden des Kerns (relief3, `bodenY`: Gewässer nie auf einer Fläche des Erdbaus, dann die Edits)
        const y = G.bodenY(this._gelaende(), x, z, law, edits);
        aus.y = y;
        this._atlasWaterLevelAt(x, z, y, aus);
        aus.spiegel = aus.koerper;
        return y < aus.spiegel;
    }

    // Der Blick des Wassers für den Ring-Stoff: eine ruhige Fläche (Normale nach oben) über tiefem Wasser (T = 0), im Licht
    // der Welt (`_weltLicht`) und im Glanz des Wasser-Stoffs (`hydroSurfaceUniforms`), sein Eis an der Säule des
    // Fern-Wassers (`FAR_WATER.depth`, `_eisDeckung`). Ohne Wasser-Stoff bricht er laut. DAS MEER IST EINE FLÄCHE (A154): auch die
    // Ferne jenseits des Rings (der Feld-Pass, `_feldPassEnsure`) liest diesen Blick am Treffer des Strahls mit der Kugel des Meers
    // — `wo` gibt Ort, Höhe und Blick des Treffers; ohne `wo` der Punkt des Rings.
    _fernWasserBlickNode(_T, wo) {
        const U = this._hydroUniformen();
        if (!U || !U.sunCol || !U.sunDir || !U.light || !U.eisNull || !U.eisVoll || !U.eisSchnee)
            throw new Error("Fern-Ring: der Blick des Wassers braucht den Wasser-Stoff (hydroSurfaceUniforms)");
        const WG =
            AnazhRealm.Gesetz("terrain:WASSER_GESETZ", null) || AnazhRealm._kernPflichtBruch("terrain:WASSER_GESETZ");
        // die Sonnen-Sicht am Treffer des Rings (`shadowPositionWorld`, wie seine Kaskaden): das ferne Wasser unter der Wolke und
        // hinter dem Grat trägt weder direkte Sonne noch Glanz — derselbe Baustein wie der Wasser-Stoff (w28-wasser-sicht)
        const ort = wo ? wo.ort : _T.positionWorld;
        const sonne = this._sonnenSicht(wo ? ort : undefined);
        return this._wasserBlick(_T, WG, {
            n: _T.vec3(0.0, 1.0, 0.0),
            ort,
            viewDir: wo ? wo.viewDir : _T.normalize(_T.cameraPosition.sub(ort)),
            T: _T.float(0.0),
            koerper: _T.vec3(...this._fernWasserKoerper()),
            irr: this._weltLicht().at(_T.vec3(0.0, 1.0, 0.0), null, sonne),
            sonne,
            sunCol: U.sunCol,
            sunDir: U.sunDir,
            light: U.light,
            eis: this._eisDeckung(_T, U, ort.y, _T.float(AnazhRealm.FAR_WATER.depth)),
            eisSchnee: this._eisSchneeDeckung(_T, U, ort.y),
        }).eigen;
    }
    // Der Wasser-Körper R∞ des Gesetzes für die CPU-Leser der Ferne (`_wasserKoerper`, EINE Formel mit dem Wasser-Stoff): das
    // Medium des Meers (`_wasserKoerperArt`) — das Fern-Wasser ist der Ozean, jenseits des Rings kennt die Ferne kein Gewässer
    // je Punkt; bis unter-wasser die Look-Zahl `wK` für jedes Wasser.
    _fernWasserKoerper() {
        if (this._fernWasserR) return this._fernWasserR;
        return (this._fernWasserR = this._wasserKoerperArt("meer"));
    }

    // DAS EINE WASSER (1110-2, die Ufer-Klumpen): der Ring trägt das Wasser nur, wo kein Wasser-Stoff es trägt. Lebt das
    // Fern-Wasser (`_ensureFarWaterSheet`), liegt der Spiegel des Rings unter dessen tiefstem Tal — der Spiegel − `drop` −
    // der Hub (`_wasserHubM`) —, und jenseits davon ist er der Ozean; ohne Fern-Wasser (Holz nah, kienspan) ist er die
    // Fläche (− `wasserDrop`). Bis hier lag er immer 0,4 m unter dem Spiegel: das Fern-Wasser (− 0,35 m, Hub bis 4,42 m)
    // zeigte in jedem tiefen Tal die flache Ring-Fläche im dunklen Fern-Blau (die Meeres-Station: die dunklen Klumpen).
    _fernRingWasserTiefe() {
        const fw = this.state.farWater;
        if (!fw || !fw.mesh) return AnazhRealm.FERN_RING.wasserDrop;
        return AnazhRealm.FAR_WATER.drop + AnazhRealm._wasserHubM() + 0.1;
    }

    // Wechselt die Tiefe des Ring-Wassers (das Fern-Wasser kommt oder geht), setzt der Ring jeden nassen Punkt neu — durch
    // die EINE Setz-Naht, mit dem Gesetz, das der Fern-Faden dem Punkt gab (kein neues Gesetz). DIE GEZEIT (planet.wasser.gezeiten):
    // wechselt die Stufe des Meers (`_gezeitGilt`, der Träger wechselt nur mit ihr), setzt er jeden Punkt neu, dessen Spiegel sie
    // trägt (`fr.gezeitPunkt`: das Meer und sein Rand, das Watt) — er fällt trocken oder läuft voll, sein Wasser steigt und
    // sinkt mit dem nahen. Der Preis folgt dem Ring (seine Punkte am Meer), nie der Welt; bis hier stand die Ferne zur Stunde
    // ihres Baus (das Bild Flut am Watt: die Flut als Rechteck der gebauten Chunks). DER LAUF unter der EINEN Frist des Horizonts
    // (`_bauFrist("horizont")`, wie das Einhängen je 64 Punkte gefragt): eine Stufe legt am Watt 5–7 Tsd. Punkte neu (≈ 4 µs je
    // Punkt, 20–40 ms am Stück), sie kommt am Standard-Tag alle ~13 s — der Lauf (`fr.wasserLauf`) trägt seinen Zeiger über die
    // Takte; wechselt die Stufe im Lauf, beginnt er von vorn (gelegte Punkte legt er unter der neuen Stufe noch einmal).
    _fernRingWasserNeu(fr) {
        const tiefe = this._fernRingWasserTiefe();
        const gezeit = this._gezeitGilt();
        const tiefeNeu = fr.wasserTiefe !== tiefe;
        const gezeitNeu = fr.gezeit !== gezeit;
        // DIE GRENZE DES FADENS WÄCHST (A162 5, OMEN :4851 18.12.: „der trockene Punkt 12598 trägt keine Teile“ nach der Reise):
        // der Fern-Faden spart die Teile jedem Punkt, der bei der tiefsten Ebbe SEINES Trägers nass bleibt (voxel-worker
        // `spiegelNiedrigst` mit dem Faktor der Bucht, Garrett 1972: bis 16 m Hub). Hebt der neue Träger den Hub (die Antwort der
        // Bucht nach der Reise: A 1 → 1,33), legt seine Ebbe Punkte frei, die der Faden unter dem alten sparte — der Ring ist ein
        // Gedächtnis des Trägers und bestellt sich neu (die Antworten im Flug fallen mit der Generation), statt sie trocken ohne
        // Teile zu legen. Ein kleinerer Hub lässt das Gedächtnis gelten (jeder gesparte Punkt bleibt nass).
        if (gezeitNeu && AnazhRealm.fernRingHubWaechst(fr.gezeit, gezeit)) this._fernRingNeuBestellen(fr);
        if (tiefeNeu || gezeitNeu) {
            const L = fr.wasserLauf;
            fr.wasserLauf = { ab: 0, tiefe: tiefeNeu || !!(L && L.tiefe), gezeit: gezeitNeu || !!(L && L.gezeit) };
            fr.wasserTiefe = tiefe;
            fr.gezeit = gezeit;
        }
        const L = fr.wasserLauf;
        if (!L) return 0;
        const wl = Number.isFinite(this.state.waterLevel) ? this.state.waterLevel : 0;
        const bewegt = fr.schalen.map(() => []);
        const aus = this._fernRingWasserAus || (this._fernRingWasserAus = { y: 0, spiegel: 0 });
        const frist = this._bauFrist("horizont");
        let n = 0;
        const bis = Math.min(fr.totalVerts, fr.cursor);
        let g = L.ab;
        for (; g < bis; g++) {
            if (g > L.ab && (g & 63) === 0 && performance.now() >= frist) break;
            if (!(L.tiefe && fr.nass[g]) && !(L.gezeit && fr.gezeitPunkt[g])) continue;
            const p = this._fernRingPunkt(fr, g);
            // ein trockener Punkt, den die neue Stufe nicht erreicht, bleibt liegen: sein Boden steht (Höhe und Teile ohne Gezeit)
            if (!fr.nass[g] && (this._fernRingY(fr, p, wl, aus), !(aus.y < aus.spiegel))) continue;
            this._fernRingSetzVertex(fr, p, wl);
            bewegt[p.s].push(p.li);
            n++;
        }
        L.ab = g;
        if (g >= bis) fr.wasserLauf = null;
        this._fernRingHoch(fr, bewegt);
        return n;
    }

    // DER EINE HOCHLADE-HELFER der Schalen-Geometrie: je Schale die bewegten Punkte (`bewegt[s]`, lokale Indizes) — Lage, Farben
    // und die Normalen (das Licht braucht sie) NUR an den Ecken der Dreiecke um einen bewegten Punkt (`_fernRingNormalen`).
    _fernRingHoch(fr, bewegt) {
        for (let s = 0; s < fr.geos.length; s++) {
            if (!bewegt[s] || !bewegt[s].length) continue;
            const geo = fr.geos[s];
            geo.attributes.position.needsUpdate = true;
            AnazhRealm._fernRingAttributeHoch(geo);
            AnazhRealm._fernRingNormalen(geo, bewegt[s]);
        }
        // die Massen der Ferne stehen auf dem gezeichneten Grund: was ihre Ecken bewegte, stellt sie neu (`_fernFlaecheY`)
        if (this.state.stadtFerne) this._stadtMasseGrundFolgt(fr, bewegt);
    }

    // DIE NORMALEN DER BEWEGTEN PUNKTE (fahrt-takt, Lehre 25: der Takt kostet, was ihn betrifft): die Normale einer Ecke ist die
    // Summe der Flächen-Kreuze ihrer Dreiecke, normiert — dieselbe Rechnung wie three `computeVertexNormals` (je Dreieck in Index-
    // Folge (C − B) × (A − B), je Schritt in Float32 abgelegt, × 1/Länge): byte-gleich, aber nur für die Ecken, deren Dreiecke einen
    // bewegten Punkt tragen. Die Dreiecke je Ecke stehen mit dem Index-Muster der Schale fest (einmal je Index). Bis fahrt-takt
    // rechnete jedes Einhängen einer Scheibe (512 Punkte) und jede bewegte Saum-Ecke die GANZE Schale nach (GT-Fahrt 20 m/s an der
    // Radeon an der Mess-Wiese: computeVertexNormals 4,75 ms je Takt ab p95).
    static _fernRingNormalen(geo, bewegt) {
        const idx = geo.index.array,
            P = geo.attributes.position.array,
            nA = geo.attributes.normal;
        const nV = geo.attributes.position.count;
        let ad = geo.userData.fernEcken;
        if (!ad || ad.idx !== idx) {
            // je Ecke ihre Dreiecke (Index-Start), aufsteigend; eine Ecke, die ein Dreieck zweimal trägt, zählt es einmal (wie
            // three: die drei Ecken lesen vor dem Schreiben)
            const zahl = new Int32Array(nV + 1);
            const jede = (f) => {
                for (let t = 0; t < idx.length; t += 3) {
                    const a = idx[t],
                        b = idx[t + 1],
                        c = idx[t + 2];
                    f(a, t);
                    if (b !== a) f(b, t);
                    if (c !== a && c !== b) f(c, t);
                }
            };
            jede((v) => zahl[v + 1]++);
            for (let v = 0; v < nV; v++) zahl[v + 1] += zahl[v];
            const tri = new Int32Array(zahl[nV]),
                fuell = zahl.slice(0, nV);
            jede((v, t) => (tri[fuell[v]++] = t));
            ad = geo.userData.fernEcken = { idx, von: zahl, tri, mark: new Uint8Array(nV), liste: new Int32Array(nV) };
        }
        const { von, tri, mark, liste } = ad;
        let n = 0;
        for (const v of bewegt)
            for (let q = von[v]; q < von[v + 1]; q++)
                for (let k = 0; k < 3; k++) {
                    const u = idx[tri[q] + k];
                    if (!mark[u]) ((mark[u] = 1), (liste[n++] = u));
                }
        const N = nA.array,
            f = Math.fround;
        for (let m = 0; m < n; m++) {
            const u = liste[m];
            mark[u] = 0;
            let x = 0,
                y = 0,
                z = 0;
            for (let q = von[u]; q < von[u + 1]; q++) {
                const t = tri[q],
                    a = idx[t] * 3,
                    b = idx[t + 1] * 3,
                    c = idx[t + 2] * 3;
                const lx = P[c] - P[b],
                    ly = P[c + 1] - P[b + 1],
                    lz = P[c + 2] - P[b + 2];
                const mx = P[a] - P[b],
                    my = P[a + 1] - P[b + 1],
                    mz = P[a + 2] - P[b + 2];
                x = f(x + (ly * mz - lz * my));
                y = f(y + (lz * mx - lx * mz));
                z = f(z + (lx * my - ly * mx));
            }
            const s = 1 / (Math.sqrt(x * x + y * y + z * z) || 1);
            N[u * 3] = x * s;
            N[u * 3 + 1] = y * s;
            N[u * 3 + 2] = z * s;
        }
        nA.needsUpdate = true;
    }

    // Die Teile in die drei Farb-Attribute EINES Vertex: color = der Boden, aKrone = (Kronendach, Deckung), aNass = der Anteil
    // des Wassers (der Ring-Stoff zeichnet ihn mit dem Blick des Wassers, `_wasserBlick`).
    // Die Reihen einer Schale (inner → aussen, geometrisch): der Reihen-Faktor q ist 1 + `seite` × die Winkel-Breite 2π/W —
    // die Masche ist radial höchstens `seite`-mal so tief wie breit, an jedem Radius.
    static _fernRingReihen(inner, aussen) {
        const F = AnazhRealm.FERN_RING;
        const q = 1 + (F.seite * 2 * Math.PI) / F.winkel;
        return Math.ceil(Math.log(aussen / inner) / Math.log(q)) + 1;
    }

    // `j` die Teile des Jahrs (der Fern-Faden, `fernFarbeTeile` `jahr`): aLaub = (Laub der Laub werfenden Arten, ihr Anteil),
    // aKahl = ihre Rinde × Anteil, aHerbst = ihr Laub in der Tönung des Herbsts ihrer Art (jahreslauf#2) — der Ring-Stoff legt Präsenz und Tönung darüber (`_fernKroneNahMisch`, `kroneImJahr`).
    // `dach` das Dach im Blick des Punkts (B6, m; der Stoff hebt die Ecke um es, `_fernDachLift`). `sn` der Schnee des Punkts als
    // Wert (schnee4: Zunge, frei — der Stoff legt ihn mit dem Band der Welt über den Boden, `_schneeAufFarbe`).
    // `ze` der Acker des Punkts je Zelge (S10): der Stoff legt den Tag der Welt über das Jahresmittel (`_fernZelgenUniform`).
    static _fernRingSchreibe(geo, li, t, j, dach, sn, ze) {
        geo.attributes.aZelge.setXYZ(li, ze[0], ze[1], ze[2]);
        geo.attributes.color.setXYZ(li, t[0], t[1], t[2]);
        geo.attributes.aKrone.setXYZW(li, t[3], t[4], t[5], t[6]);
        geo.attributes.aNass.setX(li, t[7]);
        geo.attributes.aDach.setX(li, dach);
        geo.attributes.aLaub.setXYZW(li, j[0], j[1], j[2], j[3]);
        geo.attributes.aKahl.setXYZ(li, j[4], j[5], j[6]);
        geo.attributes.aHerbst.setXYZ(li, j[7], j[8], j[9]);
        geo.attributes.aSchnee.setXY(li, sn[0], sn[1]);
    }
    static _fernRingAttributeHoch(geo) {
        geo.attributes.color.needsUpdate = true;
        geo.attributes.aKrone.data.needsUpdate = true; // die Zeile der Ecke: Krone, Jahr, Wasser, Dach (`FERN_RING_ZEILE`)
    }

    // DIE FERN-KRONE DES NAHEN BODENS (0910-8, „die weiße Masse“): der Fern-Ring trägt den Wald als Kronendach × Deckung
    // (`_fernFarbeTeile`), aber unter dem Chunk-Quadrat deckt ihn der Boden-Satz. Der gezeichnete Wald endet am Laub-Radius
    // des Reglers (gemessen 11.10. an der Wiese: dichte Kronen bis 120 m bei Laub-Radius 115, bis 200 m bei 235) und ab 384 m
    // vom Auge (die Karte des Baums); dazwischen trug NIEMAND den Wald — der Boden-Satz zeigte nackten Boden, aus 420 m Höhe das
    // ganze Quadrat (das weiße Quadrat im Oliv des Panoramas). Jetzt liest der Boden-Satz dort, wo kein echter Wald zeichnet,
    // DIESELBEN Teile wie der Fern-Ring (`_fernFarbeTeile` an ganzzahligen Punkten; der Ring liest sie über sein Gedächtnis,
    // die Karte daneben — ihre Füllung je Chunk-Wechsel verdrängte sonst die Ring-Punkte) aus einer Karte über dem Quadrat
    // und mischt zum Kronendach × Saison nach der Deckung (`_fernKroneNahMisch`) — wie der Ring-Stoff, eine Formel.
    // Die Kronenfarbe reist sRGB-kodiert in 8 Bit (linear lägen 0,03–0,1 in 8–25 Stufen), die Deckung linear im Alpha.
    // Die Karte füllt sich im Fern-Farb-Budget und tauscht erst, wenn sie ganz steht (`bereit`); bis dahin mischt nichts.
    static get FERN_KRONE_NAH() {
        return this._einmal("FERN_KRONE_NAH", Object.freeze({ N: 64, rand: 3, saumM: 30, sichtM: 384 }));
    }
    _fernKroneNahEnsure() {
        const st = this.state;
        if (st.fernKroneNah) return st.fernKroneNah;
        const TSL = THREE.TSL;
        const K = AnazhRealm.FERN_KRONE_NAH;
        // DIE FERN-KARTE: EINE Array-Textur, Schicht 0 die Krone des nahen Bodens, Schicht 1 die Maske des Fern-Rings
        // (`_fernRingMaskeHoch`), Schicht 2 und 3 das Jahr der Krone (w21-laub-jahr-fern: der Laub werfende Anteil des Dachs, seine
        // kahle Krone — `fernFarbeTeile` `jahr`) — EIN Sampler für alle (gate:webgl-probe W6: ≤ 16 Einheiten je Stoff)
        // Schicht 4 das Dach im Blick (B6, Alpha linear in Stufen von `FERN_DACH_STUFE`; der Boden-Stoff hebt den Grund um es)
        // Schicht 5 das Laub der Laub werfenden Arten in der Tönung des Herbsts ihrer Art (jahreslauf#2, `kroneJahrTeile` H, sRGB)
        const L = K.N * K.N * 4;
        const lagen = new Uint8Array(L * 6);
        const daten = lagen.subarray(0, L);
        const tex = new THREE.DataArrayTexture(lagen, K.N, K.N, 6);
        tex.format = THREE.RGBAFormat;
        tex.type = THREE.UnsignedByteType;
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.generateMipmaps = false;
        tex.name = "fern-krone-nah";
        tex.needsUpdate = true;
        const U = this._uniformHeimatTeilen({
            mitte: TSL.uniform(new THREE.Vector2(0, 0)),
            groesse: TSL.uniform(1),
            bereit: TSL.uniform(0),
            waldR: TSL.uniform(0),
            spieler: TSL.uniform(new THREE.Vector2(0, 0)),
        });
        st.fernKroneNah = {
            N: K.N,
            tex,
            daten,
            maske: lagen.subarray(L, 2 * L),
            jahr: lagen.subarray(2 * L, 4 * L),
            dach: lagen.subarray(4 * L, 5 * L),
            herbst: lagen.subarray(5 * L, 6 * L),
            dachFenster: [-Infinity, Infinity], // das Fenster des Auges der Karte (wie der Ring, `_fernDachAuge`)
            puffer: new Uint8Array(K.N * K.N * 4),
            U,
            job: null,
            anker: null,
        };
        return st.fernKroneNah;
    }

    // DIE SICHT DER KRONE STEHT (A162): jede Zelle des Walds in der Sicht der Krone (`FERN_KRONE_NAH.sichtM` um das Auge, Reihe um
    // Reihe der Scheibe) steht im Gedächtnis des Stands — die fehlenden bestellt der Kasten des Plans (`_waldPlanKasten`), das
    // Feld der Krone ist ihr Leser wie Streu und Pflanzung. Ein Gedächtnis: sein Schlüssel trägt Gedächtnis, Größe, Fall und das
    // Auge auf 8 m — nur eine Lieferung oder ein Schritt fragt die Scheibe neu. DIE SCHEIBE IST DER LAUB-RAND (A162): der Gang der
    // Kandidaten liest keinen Dart jenseits `_laubRand()` (dort trägt das Kronendach des Bodens) — bis hier wartete das Feld auf
    // die Scheibe der Sicht (384 m, ≈ 3 200 Zellen statt ≈ 1 000) und goss am Ziel einer Reise erst nach 40–80 s (OMEN :4851,
    // reise 4.5 101.5: das Gedächtnis 192 Zellen nach 40 s, Bäume neu nach Ankunft 0 → 3, kein Guss im Zoom)
    _kronenSichtSteht(pm) {
        const memo = this._forestDartMemo;
        if (!memo) return false;
        const s = this._laubRand();
        const key = `${memo.size}|${this._forestDartFall | 0}|${Math.round(pm.x / 8)}|${Math.round(pm.z / 8)}|${s}`;
        const g = this._kronenSichtG;
        if (g && g.key === key && g.memo === memo) return g.steht;
        const C = AnazhRealm.FOREST.cell;
        let steht = true;
        for (let gz = Math.floor((pm.z - s) / C); gz <= Math.floor((pm.z + s) / C); gz++) {
            const dz = Math.max(0, Math.abs((gz + 0.5) * C - pm.z) - C / 2);
            const h = Math.sqrt(Math.max(0, s * s - dz * dz));
            if (!this._waldPlanKasten(Math.floor((pm.x - h) / C), gz, Math.floor((pm.x + h) / C), gz)) steht = false;
        }
        this._kronenSichtG = { key, memo, steht };
        return steht;
    }

    // DIE NÄCHSTE OFFENE ZELLE DES WALDS (A16b): der kleinste Abstand vom Auge zu einer bestellten Zelle der Schlange des Walds
    // (`_waldPlanSchlange`) ohne Darts im Gedächtnis des Stands (`_forestDartMemo`), innerhalb des Laub-Rands; Infinity, wenn
    // keine offen ist. Ein Gedächtnis: sein Schlüssel trägt Schlange, Gedächtnis, ihre Größen und das Auge auf 8 m
    _fernPlanOffenMin(pm, laubR) {
        const Q = this._waldPlanSchlange;
        const memo = this._forestDartMemo;
        if (!Q || !Q.size) return Infinity;
        const key = `${Q.size}|${memo ? memo.size : 0}|${Math.round(pm.x / 8)}|${Math.round(pm.z / 8)}|${Math.round(laubR)}`;
        const g = this._fernPlanOffenG;
        if (g && g.key === key && g.Q === Q && g.memo === memo) return g.d;
        const C = AnazhRealm.FOREST.cell;
        // der Abstand zum Rand der Zelle (dieselbe Geometrie wie `_kronenSichtSteht`): bis hier Mitte − halbe Diagonale, und eine
        // Zelle in 390 m (außerhalb der Sicht) hieß 382 m — der Nerv des Gusses feuerte an platz51s Fahrt bei 392 −237
        const lim = laubR * laubR;
        let d2 = Infinity;
        for (const [k, z] of Q) {
            if (memo && memo.has(k)) continue;
            const dx = Math.max(0, Math.abs((z[0] + 0.5) * C - pm.x) - C / 2);
            const dz = Math.max(0, Math.abs((z[1] + 0.5) * C - pm.z) - C / 2);
            const q = dx * dx + dz * dz;
            if (q <= lim && q < d2) d2 = q;
        }
        const d = d2 === Infinity ? Infinity : Math.sqrt(d2);
        this._fernPlanOffenG = { key, Q, memo, d };
        return d;
    }

    _fernKroneNahTakt() {
        const st = this.state;
        this._kronenFeldTakt(); // die Krone der Mitte: jeder Dart ohne Körper und ohne Dach
        const k = st.fernKroneNah || this._fernKroneNahEnsure();
        // (die Karte der nahen Krone ankert am lebenden Auge wie der Ring, den sie deckt — `_daseinAuge`, erleben.bild.kamera S1)
        const pm = this._daseinAuge();
        if (!k || !pm) return;
        const K = AnazhRealm.FERN_KRONE_NAH;
        // die innere Kante des Dachs: der Saum des Eintritts — und vor jeder fernen Zelle des Walds, deren Plan noch reist, das
        // Dach derselben Deckung (A16b, `fernDachInnen`): die ferne Zelle trägt sofort ihre Krone als Fläche, die Pflanzung folgt
        const laubR = this._laubRand();
        const saumM = AnazhRealm.KARTEN_HORIZONT_SAUM_M;
        const rNah = st.architectureCullingRadius || 150;
        const dMin = this._fernPlanOffenMin(pm, laubR);
        const waldR = AnazhRealm.fernDachInnen(laubR, saumM, rNah, dMin);
        if (!AnazhRealm.fernDachDecktOffen(waldR, saumM, rNah, dMin) && !this._fernDachBruch) {
            this._fernDachBruch = true;
            this._bruchMelden(`DACH DECKT DIE FERNE ZELLE NICHT: offene Zelle des Plans bei ${Math.round(dMin)} m, Dach ab ${Math.round(waldR + saumM)} m (Soll ≤ ${Math.round(dMin)} m jenseits ${rNah + saumM} m; Täter: stamm/gelaende-fern.js fernDachInnen)`); // prettier-ignore
        }
        k.U.waldR.value = waldR;
        k.U.spieler.value.set(pm.x, pm.z);
        const ring = Math.max(1, Math.min(12, st.chunkRingRadius || 4));
        const span = this._voxelChunkConfig().span;
        const groesse = span * (2 * ring + 1 + K.rand);
        const mx = (Math.floor(pm.x / span) + 0.5) * span;
        const mz = (Math.floor(pm.z / span) + 0.5) * span;
        const a = k.anker;
        // das Dach der Karte gilt dem Auge des Backens: verlässt es sein Fenster (B6), backt sie neu
        const augeY = this._fernAugeY();
        const imFenster = augeY >= k.dachFenster[0] && augeY <= k.dachFenster[1];
        if (k.job || (a && a.x === mx && a.z === mz && a.groesse === groesse && imFenster) || !this._nebenFaden("fern"))
            return;
        // DIE KARTE AUS DEM FADEN (B2): je Texel die Teile am ganzzahligen Punkt (Wasser ohne Krone) — der Fern-Faden packt sie
        // sRGB in 8 Bit, der Haupt-Faden tauscht die Karte erst, wenn sie ganz steht (`bereit`)
        const N = k.N;
        const punkte = new Float64Array(N * N * 2);
        for (let i = 0; i < N * N; i++) {
            const ix = i % N;
            const iz = (i / N) | 0;
            punkte[i * 2] = Math.round(mx - groesse / 2 + ((ix + 0.5) * groesse) / N);
            punkte[i * 2 + 1] = Math.round(mz - groesse / 2 + ((iz + 0.5) * groesse) / N);
        }
        const job = (k.job = { mx, mz, groesse });
        const auge = this.state.camera.getWorldPosition(new THREE.Vector3());
        this._fernAuftrag(
            "krone",
            {
                punkte,
                auge: { x: auge.x, y: auge.y, z: auge.z },
                brennweite: AnazhRealm._brennweite(this._schirm().hoehe),
                dachStufe: AnazhRealm.FERN_DACH_STUFE,
            },
            [punkte.buffer]
        )
            .then((antwort) => {
                if (k.job === job) k.job = null;
                if (st.fernKroneNah !== k) return;
                k.daten.set(antwort.rgba);
                k.jahr.set(antwort.jahr);
                k.herbst.set(antwort.herbst);
                k.tex.addLayerUpdate(5);
                k.dach.set(antwort.dach);
                k.tex.addLayerUpdate(4);
                k.dachFenster[0] = auge.y - antwort.dachTol[0];
                k.dachFenster[1] = auge.y + antwort.dachTol[0];
                k.tex.addLayerUpdate(0);
                k.tex.addLayerUpdate(2);
                k.tex.addLayerUpdate(3);
                k.tex.needsUpdate = true;
                k.U.mitte.value.set(mx, mz);
                k.U.groesse.value = groesse;
                k.U.bereit.value = 1;
                k.anker = { x: mx, z: mz, groesse };
            })
            .catch((e) => {
                if (k.job === job) k.job = null;
                this._stoffBruch("die Fern-Krone des nahen Bodens (der Fern-Faden)", e);
            });
    }

    // Die Mischung im Boden-Stoff (TSL): wo kein echter Wald zeichnet — jenseits des Laub-Radius vom Spieler (mit Saum)
    // oder jenseits der Karten-Sicht des Baums vom Auge —, trägt der Boden das Kronendach × Saison nach der Deckung, wie der
    // Fern-Ring. Der Ring reicht seine Ecken-Krone (`kroneVertex`, aKrone): über dem Chunk-Quadrat liest er die Karte wie der
    // Chunk daneben (dieselbe Farbe an der Naht), jenseits seine Ecken. Ohne Karte, Saison oder TSL bricht der Boden-Stoff laut.
    // DIE EINE GRENZE ZWISCHEN WALD UND DACH (K53): diesseits zeichnet der echte Wald (Laub-Radius vom Spieler, Karten-Sicht vom
    // Auge), jenseits trägt der Boden das Kronendach der Deckung (`_fernKroneNahMisch`). Die Laubstreu der echten Kronen
    // (`_wegeBodenFarbe`) liest dieselbe Grenze: unter dem Dach liegt sie im Mittel des Gesetzes, nie ein zweites Mal — bis K53
    // lag sie jenseits unter dem Dach UND im Boden (gate:nah-fern Luft aus: Y −2,5 %, Grün −0,02 gegen das Gesetz).
    // Die Grenze ist EIN Knoten (`k.ohneWald`): beide Leser im selben Programm lesen dieselbe Variable — bis w15-pfuetze baute
    // jeder Ruf sie neu, und das Boden-Programm schrieb sie zweimal aus (211 Zeichen WGSL).
    _fernKroneOhneWald(_T) {
        const k = this._fernKroneNahEnsure();
        if (!k || !_T.positionWorld || !_T.cameraPosition)
            throw new Error("Fern-Krone (nah): die Grenze des Walds braucht Karte und TSL");
        if (k.ohneWald) return k.ohneWald;
        return (k.ohneWald = this._fernKroneOhneWaldAn(_T, _T.positionWorld));
    }
    // die Grenze am Welt-Ort `lage` (der Hub des Dachs liest sie im Vertex an der Lage der Geometrie, `_fernDachLift`)
    _fernKroneOhneWaldAn(_T, lage) {
        const k = this._fernKroneNahEnsure();
        const K = AnazhRealm.FERN_KRONE_NAH;
        const dSp = lage.xz.sub(k.U.spieler).length();
        const dAuge = lage.sub(_T.cameraPosition).length();
        // DIE INNERE KANTE IST DER SAUM DES EINTRITTS (w28-nadel-bestand): ein Wurf des Felds tritt bei Laub-Rand − Saum · u ein
        // (`_archKartenHorizont`, u gleichverteilt aus seinem Samen) — der Anteil der Bäume ohne Karte steigt über den Saum linear
        // von 0 auf 1, und das Dach trägt genau ihn (`waldR` = Laub-Rand − `KARTEN_HORIZONT_SAUM_M`, die Rampe linear über
        // denselben Saum). Bis hier begann das Dach erst am Laub-Rand: im Saum davor stand ein Baum, der noch nicht eintrat, ohne
        // Karte und ohne Dach (GTX 1080, Tafel-Pose lod.K1#1: 25 Bäume im Blick bei 187–216 m, gate:laub-kante „Baum ohne Stufe“).
        return _T.max(
            _T.clamp(dSp.sub(k.U.waldR).div(AnazhRealm.KARTEN_HORIZONT_SAUM_M), 0.0, 1.0),
            _T.smoothstep(_T.float(K.sichtM - K.saumM), _T.float(K.sichtM), dAuge)
        );
    }

    // DER HUB DES DACHS (B6, erleben.bild.ferne): wo kein echter Wald zeichnet (DIESELBE Grenze wie das Kronendach der Farbe,
    // `_fernKroneOhneWaldAn` — der Laub-Rand vom Spieler, die Karten-Sicht vom Auge), steht der Boden um die Höhe des Walds im Blick
    // (phyto-core `forestDachImBlick`) über dem Grund: der Chunk-Boden liest sie aus Schicht 4 der nahen Karte, der Ring aus seiner
    // Ecke (`dachVertex`, über dem Quadrat der Karte gemischt wie die Farbe). Eine Höhe auf Ecken, die ohnehin zeichnen — kein
    // Aufruf, kein Dreieck. Bis B6 hob nur der Ring jenseits 384 m vom Anker (B5): zwischen dem Laub-Rand und 384 m (Bild
    // dorf-oben-1645, 150 m … 1 km) lag der Wald als Farbe flach auf dem Gras. Liefert den Hub (m) im Vertex.
    _fernDachLift(_T, dachVertex = null) {
        const k = this._fernKroneNahEnsure();
        if (!k || !_T.positionGeometry || !_T.modelWorldMatrix || !_T.texture)
            throw new Error("Fern-Dach: der Hub braucht Karte und TSL");
        const lage = _T.modelWorldMatrix.mul(_T.vec4(_T.positionGeometry, 1.0)).xyz;
        const uv = lage.xz.sub(k.U.mitte).div(k.U.groesse).add(0.5);
        const innen = _T.step(_T.max(uv.x.sub(0.5).abs(), uv.y.sub(0.5).abs()), _T.float(0.5));
        const karte = innen.mul(k.U.bereit);
        const nah = _T
            .texture(k.tex, uv)
            .depth(_T.int(4))
            .level(_T.float(0))
            .a.mul(255 * AnazhRealm.FERN_DACH_STUFE);
        const dach = dachVertex ? _T.mix(dachVertex, nah, karte) : nah.mul(karte);
        return dach.mul(this._fernKroneOhneWaldAn(_T, lage));
    }

    // DIE KRONE IM JAHR (w21-laub-jahr-fern): das Dach liest dieselbe Jahres-Größe wie die Gestalt und die Karte — die Präsenz
    // `uLaubPraesenz.x` und die Tönung `uSeasonMul` — nach DEMSELBEN Gesetz (phyto-core `kroneImJahr`, hier über der TSL-Algebra):
    // das Laub der Laub werfenden Arten deckt mit der Präsenz und tönt, die Nadel steht in ihrer Farbe, die kahle Krone trägt
    // ihre Rinde (`jahrVertex` bzw. die Schichten 2 und 3 der Fern-Karte). Bis w21 deckte das Dach im Winter, was es im Sommer
    // deckte, und tönte jede Art (die Nadel im Herbst orange).
    _fernKroneNahMisch(_T, alb, kroneVertex = null, jahrVertex = null) {
        const k = this._fernKroneNahEnsure();
        const su = this._ensureSeasonUniforms();
        if (!k || !su || !su.uSeasonMul || !su.uLaubPraesenz || !_T.texture || !_T.positionWorld || !_T.cameraPosition)
            throw new Error("Fern-Krone (nah): der Boden-Stoff braucht Karte, Saison-Uniformen und TSL");
        if (!kroneVertex !== !jahrVertex)
            throw new Error("Fern-Krone: die Ecken-Krone reist nur mit ihrem Jahr (aKrone · aLaub · aKahl · aHerbst)");
        const xz = _T.positionWorld.xz;
        const uv = xz.sub(k.U.mitte).div(k.U.groesse).add(0.5);
        const lies = (lage) => _T.texture(k.tex, uv).depth(_T.int(lage));
        const innen = _T.step(_T.max(uv.x.sub(0.5).abs(), uv.y.sub(0.5).abs()), _T.float(0.5));
        const ohneWald = this._fernKroneOhneWald(_T);
        const karte = innen.mul(k.U.bereit);
        if (!su.uHerbst) throw new Error("Fern-Krone (nah): der Herbst je Art braucht die Uniform uHerbst");
        // das Dach aus Krone, Laub, Kahl und Herbst einer Quelle (Karte ODER Ecke): vec4(Farbe, Deckung im Blick ohne die Grenze)
        const dach = (krone, laub, kahl, herbst) => {
            // DER HERBST JE ART (jahreslauf#2): das Laub in der Tönung des Herbsts seiner Art (Schicht 5 bzw. `aHerbst`), das Gewicht
            // der Stütze `uHerbst` und die Tönung der Stütze (phyto-core `herbstStuetze`) — jede Art tönt wie nah (`herbstImJahr`)
            const J = globalThis.__phytoCore.kroneImJahr(
                AnazhRealm._windTsl(_T),
                su.uLaubPraesenz.x,
                su.uSeasonMul,
                krone.rgb,
                laub.rgb,
                laub.a,
                kahl,
                herbst,
                su.uHerbst,
                _T.vec3(...globalThis.__phytoCore.herbstStuetze(AnazhRealm._saisonGesetz()))
            );
            // DIE KRONE IM BLICK (B4, phyto-core `kroneImBlick`): die Deckung von oben auf dem Weg des Blicks durch das Dach am Hang —
            // v·n zwischen Blick und Geometrie-Normale (Lehre 26), n_y die Neigung; bis hier malte die Ferne die Lücke von oben in
            // jeden Blick. Die Deckung im Jahr liegt nach dem Gesetz bei ≥ holz (die kahle Krone ganz Laub werfender Arten).
            const n = _T.normalize(_T.normalWorldGeometry);
            const v = _T.normalize(_T.cameraPosition.sub(_T.positionWorld));
            const d = globalThis.__phytoCore.kroneImBlick(
                AnazhRealm._windTsl(_T),
                krone.a.mul(J.deckung),
                _T.dot(v, n),
                n.y
            );
            return _T.vec4(J.farbe.div(J.deckung), d);
        };
        // DIE KARTE KOSTET NUR, WO SIE TRÄGT (A163; Andersson 2007, Frostbite: ein Leser mit Gewicht 0 wird nicht gelesen): vier
        // Schichten liest der Bildpunkt nur innerhalb der Karte und jenseits der Grenze des echten Walds (`ohneWald` > 0) — unter
        // dem echten Laub, wo der Boden des Spielers liegt, trägt das Dach 0. `karte` ist 0 oder 1 (Stufe × bereit): die Ecke
        // jenseits der Karte gemischt nach dem Gesetz ist dieselbe Zahl wie das Gesetz über den gemischten Ecken.
        const ausKarte = AnazhRealm._zweig4TSL(_T)(
            dach(lies(0), lies(2), lies(3).rgb, lies(5).rgb),
            karte.mul(ohneWald)
        );
        const d = kroneVertex
            ? _T.mix(dach(kroneVertex, jahrVertex.laub, jahrVertex.kahl, jahrVertex.herbst), ausKarte, karte)
            : ausKarte;
        return _T.mix(alb, d.rgb, kroneVertex ? d.a.mul(ohneWald) : d.a.mul(ohneWald).mul(karte));
    }

    // DER HORIZONT AUS DEM FADEN (B2): der Ring bestellt seine Punkte in Scheiben (`FERN_RING.scheibe`) beim Fern-Faden
    // (`_fernAuftrag` „ring“: Gesetzes-Höhe mit Deck-Mischung, Schutt, Fläche und Spiegel, Fluss der Masche, Teile) — höchstens
    // `scheibenImFlug` zugleich, in Index-Folge (nah zuerst) — und hängt die Antworten im Takt ein (`_fernRingEinhaengen`). Der
    // Haupt-Faden rechnet kein Gesetz der Ferne: bis B2 rechnete die Scheibe hier Höhe und Fern-Farbe (Radeon kalt bis zum
    // ersten Bild 3,89 s, Spike B1), und jeden Re-Anker malte der GPU-Maler ein zweites Mal. Liefert die eingehängten Punkte.
    _fernRingRefresh() {
        const fr = this.state.fernRing;
        if (!fr) return 0;
        // DER NERV DER KIMM (A162, `fernKimmRiss`): der stehende Ring trägt die Kimm des Auges — sonst endet die Welt als Scheibe
        const kimmRiss = fr.ready ? AnazhRealm.fernKimmRiss(fr.kimmStufe, this._fernAugeY()) : "";
        if (kimmRiss) this._bruchMelden(`RING KÜRZER ALS DIE KIMM (gelaende-fern fernKimmRiss, platz52): ${kimmRiss}`);
        if (!fr.ready) this._teilungFaden(); // der Teilungs-Faden wird geboren, während der Ring wächst (`_teilungAuftrag`)
        const done = this._fernRingEinhaengen(fr);
        if (fr.cursor >= fr.totalVerts) {
            fr.stehtGanz = true;
            fr.formSteht = true; // die Form trägt ab hier ihr Gesetz über jeden Re-Anker
            if (this.state.stadtFerne) this._stadtMasseGrundFolgt(fr, []); // der Ring steht ganz: jede Masse steht neu auf ihm (A228)
            const genVor = fr.gen | 0;
            this._fernRingUmEdits(fr); // vor der Deck-Wache: sie schreibt den Edit-Stand
            fr.pendel = AnazhRealm.ringPendel(fr.pendel | 0, (fr.gen | 0) !== genVor); // der Nerv des Pendels (A239)
            const pendelt = AnazhRealm.ringPendeltNerv(fr.pendel, fr.gen, fr.feldEditsN | 0);
            if (pendelt) this._bruchMelden(pendelt, new Error("ring-pendel"));
            this._fernRingDeckWache(fr);
            this._fernDachAuge(fr);
            return done;
        }
        // STAND DER RING SCHON GANZ (er rollt nach einem Re-Anker oder einer neuen Edit-Liste nicht von vorn: `stehtGanz` fällt
        // mit), wartet ein neuer Edit nicht auf die letzte Scheibe — seine Ecken fliegen sofort (`_fernRingUmEdits`)
        if (fr.stehtGanz) this._fernRingUmEdits(fr);
        // DIE ZONE HÄNGT VOR DEM REST (nah zuerst): ab ihrer letzten Scheibe geht ihre Wache schon — der Rest des Rings (Schale 0
        // draußen, 1, 2) berührt keinen ihrer Punkte; bis hier wartete sie auf die letzte Scheibe des ganzen Rings (nach jedem
        // Re-Anker 14 von 26 Scheiben). Ein bestellter Ring, dessen Zone noch nicht hängt, hat keine Wache.
        if (fr.cursor >= fr.zoneVerts) this._fernRingDeckWache(fr);
        const F = AnazhRealm.FERN_RING;
        if (!this._nebenFaden("fern")) return done; // der Fern-Faden steht noch nicht (der Voxel-Faden kommt) — der Ring wartet
        // DIE SCHEIBEN IM FLUG sind eine Drossel des Spiels (`scheibenImFlug` je Takt, die Tiefe der Faden-Schlange); im Lade-Takt
        // (K60) fliegt der ganze Ring — mit drei im Flug bestellte erst der nächste Lade-Frame nach (~0,6–1 s), und der Faden ruhte
        // dazwischen (Radeon kalt am Kopf 130ba565: der Horizont 11 % von 4,2 bis 7,4 s, ganz bei 10,1–10,3 s). An der Frist des
        // Lade-Frames hängt er nicht: der Horizont-Takt läuft nach dem Strom, der sie verbraucht. gate:takt T9.
        const imFlug = this._ladeTakt() ? Infinity : F.scheibenImFlug;
        const ende = fr.formSteht ? fr.ringVerts : fr.totalVerts; // die stehende Form bestellt keiner nach (`_fernRingNeuBestellen`)
        // EINE GEBROCHENE SCHEIBE KOMMT WIEDER: das Einhängen geht in Index-Folge, eine verlorene Scheibe hielt den Ring für immer
        // („wächst 97 %“, OMEN 17.12. 01:29: Scheibe 25088 fehlte, 25600 wartete, jede Tür blieb zu); der Bruch steht im Buch
        while (fr.flug < imFlug && (fr.verloren.length || fr.auftrag < ende)) {
            const wieder = fr.verloren.shift();
            const von = wieder ? wieder.von : fr.auftrag;
            const n = wieder ? wieder.n : Math.min(ende, von + F.scheibe) - von;
            if (!wieder) fr.auftrag = von + n >= ende ? fr.totalVerts : von + n;
            fr.flug++;
            const gen = fr.gen | 0;
            this._fernRingBestellen(
                fr,
                Int32Array.from({ length: n }, (_, k) => von + k)
            )
                .then((antwort) => {
                    if (this.state.fernRing !== fr || (fr.gen | 0) !== gen) return; // überholt (Re-Anker/Dispose)
                    fr.flug--;
                    fr.einhaengen.push({ von, antwort });
                    // die Uhr der Scheibe (voxel-worker `fernAuftrag`): ms je Glied des Punkts, je Ring summiert — der Halter des
                    // Horizonts nennt sie (`_horizontHalter`), der Nerv liest sie, wenn der Ring ganz steht
                    const U = fr._fadenMs || (fr._fadenMs = [0, 0, 0, 0, 0, 0, 0]);
                    for (let i = 0; i < 4; i++) U[i] += antwort.uhr[i];
                    U[4]++;
                    U[5] += antwort.uhr[4] || 0; // Knoten der Masche gerechnet (gelaende-core `fernMaschenGitter`)
                    U[6] += antwort.uhr[5] || 0; // Punkte des Rings gefärbt
                    if (!fr.flug && fr.auftrag >= fr.totalVerts) fr._alleDaT = performance.now(); // die letzte Antwort (der Halter)
                })
                .catch((e) => {
                    if (this.state.fernRing === fr && (fr.gen | 0) === gen) (fr.flug--, fr.verloren.push({ von, n }));
                    this._stoffBruch("der Fern-Ring (der Fern-Faden)", e);
                });
        }
        return done;
    }

    // DIE BESTELLUNG (B2): die Punkte `gs` (globale Indizes) mit Masche, Radius, Winkel, Reihen-Faktor und Zone beim Fern-Faden — die Scheiben
    // des Refresh in Index-Folge, die Ecken um einen Edit aus der Edit-Wache. Liefert das Versprechen der Antwort.
    _fernRingBestellen(fr, gs) {
        const n = gs.length;
        const punkte = new Float64Array(n * 2);
        const [ht, hr, rad, ang, q, fax, faz, weit, fussM] = [0, 0, 0, 0, 0, 0, 0, 0, 0].map(() => new Float64Array(n));
        const zone = new Uint8Array(n);
        for (let k = 0; k < n; k++) {
            const p = this._fernRingPunkt(fr, gs[k]);
            // DIE KIMM FRAGT DAS NETZ MIT IHRER MASCHE (gelaende-core `netzStufe`): ein Punkt jenseits der festen Schalen nennt
            // die Weite seiner Masche (die Wurzel ihrer Fläche, 2·√(ht·hr)) — ohne sie baute das Gesetz je Punkt die feinste
            // Ebene des Netzes (gemessen 43–50 ms je Punkt bei 60–300 km, mit ihr 0,02–0,06 ms; 11 000 Punkte bis 1 080 km
            // rissen den Speicher der Seite). Die festen Schalen fragen ohne (bit-gleich mit dem Chunk an der Naht)
            fussM[k] = fr.schalen[p.s].kimm ? 2 * Math.sqrt(p.fuss.ht * p.fuss.hr) : 0;
            punkte[k * 2] = p.x;
            punkte[k * 2 + 1] = p.z;
            ht[k] = p.fuss.ht;
            hr[k] = p.fuss.hr;
            // der Anker der Masche und der Abstand zum Auge je Punkt (A154: eine Scheibe trägt Ring und Form-Schale zugleich)
            fax[k] = p.fuss.ax;
            faz[k] = p.fuss.az;
            weit[k] = p.weit;
            rad[k] = p.rad;
            ang[k] = p.ang;
            q[k] = p.q;
            // die Bau-Zone: dort trägt der Punkt das volle Gesetz (Loch-Deckel und Naht) und immer seine Teile
            zone[k] = p.s === 0 && p.rad <= fr.bauZoneRad ? 1 : 0;
        }
        const augeY = this._fernAugeY();
        return this._fernAuftrag(
            "ring",
            {
                punkte,
                ht,
                hr,
                rad,
                ang,
                q,
                zone,
                fax,
                faz,
                weit,
                fussM, // die Masche der Kimm-Punkte (0: das ganze Netz)
                augeY, // das Dach im Blick (B6)
                brennweite: AnazhRealm._brennweite(this._schirm().hoehe),
                deckZoneRad: fr.deckZoneRad,
                memo: this._fernMemoGen | 0,
            },
            [punkte.buffer, ht.buffer, hr.buffer, rad.buffer, ang.buffer, q.buffer, zone.buffer, fax.buffer, faz.buffer, weit.buffer, fussM.buffer] // prettier-ignore
        ).then((a) => {
            // DAS FENSTER DES AUGES (B6): jede Antwort gilt, solange das Auge um weniger als ihre Toleranz steigt oder sinkt
            const f = fr.dachFenster;
            f[0] = Math.max(f[0], augeY - a.dachTol[0]);
            f[1] = Math.min(f[1], augeY + a.dachTol[0]);
            return a;
        });
    }

    // DAS AUGE VERLÄSST SEIN FENSTER (B6, erleben.bild.ferne): steigt oder sinkt die Kamera so weit, dass ein Dach des stehenden Rings
    // am Schirm um mehr als 1 px wandern würde (das Fenster der Antworten, `_fernRingBestellen`), bestellt der Ring alle Punkte neu —
    // in Scheiben über die Punkt-Bestellung (das Gedächtnis des Fadens trägt Farbe und Dichte, er rechnet nur das Dach). Eine Schwelle
    // aus dem Schirm, keine Meter: bis B5 galt das Dach dem Auge der Bestellung (Steigflug 6,7 → 190 m ohne neues Dach).
    _fernDachAuge(fr) {
        if (!fr.stehtGanz || fr.editFlug) return;
        const y = this._fernAugeY();
        const f = fr.dachFenster;
        if (y >= f[0] && y <= f[1]) return;
        f[0] = -Infinity;
        f[1] = Infinity;
        const S = AnazhRealm.FERN_RING.scheibe;
        for (let k = 0; k < fr.cursor; k += S)
            this._fernRingPunkteBestellen(
                fr,
                Int32Array.from({ length: Math.min(S, fr.cursor - k) }, (_, i) => k + i),
                "Auge"
            );
    }

    // DIE EDITS IM HORIZONT (bauen.K4: der Fern-Ring zeigt den Edit; gelaende.K2 (d): er trägt JEDEN Edit): seit dem Edit-Stand
    // des Rings (`feldEdits`, `feldEditsN`) neue Edits bestellen je Schale die Ecken über ihrem Fußabdruck neu — die Reihen und
    // Winkel, die die Säule samt Snap der Schale schneidet (r bis 12 m: an 150 m trug das feste ±2 nur ±9,8 m), je ±2 darüber
    // (die Ecke, deren Masche die Mitte trägt) —, beim Fern-Faden, dessen Gesetz die Krone der Füll-Edits in der Masche
    // (`fernKrone`) und die Fläche über der Säule (`fernNass`, gelaende-core `editHoehe`) trägt; die Antwort hängt
    // `_fernRingEinhaengen` ein, `editFlug` zählt die Bestellungen im Flug (die Laufzeit-Marke der Linsen). Eine neue Liste (die
    // erste ausgenommen) bestellt den ganzen Ring. Bis bk4-turm sah der Ring einen Edit nur an der Naht (`feldY`): der 70-m-Turm
    // stand 320 m vor dem Spieler nicht im Horizont (Ring 89–91 m unter der Krone 160 m). Der Haupt-Faden rechnet die Ferne
    // nicht: bis 27.10. setzte ein zweiter Weg im Takt des Edits die Nässe mit dem Gesetz von vorher (`_fernRingEdit`), und
    // der Faden hob 3 von 5 Punkten am Damm einen Takt später um 0,423 m.
    _fernRingUmEdits(fr) {
        const ed = this.state.worldMeta && this.state.worldMeta.voxelEdits;
        // ein Edit, der VOR spätere trat (mp-folge, `editEinreihen`), verschob sie: die Ecken ab seiner Stelle (gelaende-core
        // `editsNeuAb`) — er und die nach ihm, nie der ganze Ring
        const bis = Array.isArray(ed) ? ed.length : 0;
        const [von] = globalThis.__gelaendeCore.editsNeuAb(ed, fr.feldEditsN | 0, fr.feldEin);
        const lage = AnazhRealm.ringEditLage(fr.feldEdits, ed, von, bis);
        if (lage === "steht") return;
        if (lage === "gleich") return void Object.assign(fr, AnazhRealm.ringEditStand(ed)); // nur die Identität zieht nach
        if (lage === "ganz") return this._fernRingNeuBestellen(fr);
        const W = AnazhRealm.FERN_RING.winkel;
        const gs = new Set();
        for (let k = von; k < bis; k++) {
            const e = ed[k];
            if (!e) continue;
            for (const sh of fr.schalen) {
                // jede Schale um IHREN Anker (das Auge, oder der Schlot der Form)
                const [ax, az] = [AnazhRealm._fernRingAx(fr, sh), AnazhRealm._fernRingAz(fr, sh)];
                const rad = Math.hypot(e.x - ax, e.z - az);
                if (!(rad >= 0)) continue;
                const ai = Math.round((Math.atan2(e.z - az, e.x - ax) / (2 * Math.PI)) * W);
                const R = (e.r > 0 ? e.r : 0) + sh.snap;
                const zeile = (d) => AnazhRealm._fernRingRadReihe(sh, d);
                const da = rad <= R ? W / 2 : Math.ceil((Math.asin(Math.min(1, R / rad)) / (2 * Math.PI)) * W) + 2;
                const r1 = Math.min(sh.reihen - 1, Math.ceil(zeile(rad + R)) + 2);
                for (let r = Math.max(0, Math.floor(zeile(rad - R)) - 2); r <= r1; r++)
                    for (let a = ai - da; a <= ai + da; a++) gs.add(sh.off + r * W + (((a % W) + W) % W));
            }
        }
        if (gs.size) this._fernRingPunkteBestellen(fr, Int32Array.from(gs), "Edit");
    }

    // DIE PUNKT-BESTELLUNG (der EINE Weg der Edit-Wache): die Punkte `liste` beim Fern-Faden; die Antwort hängt
    // `_fernRingEinhaengen` ein (`nachEdit`), `editFlug` zählt sie im Flug (die Laufzeit-Marke der Linsen, `_weltOffen`).
    _fernRingPunkteBestellen(fr, liste, wer) {
        // `vor`: die Scheiben, die vor der Bestellung bestellt waren (ihre Antworten tragen den Stand ohne sie) — ihre Ecken setzt das
        // Einhängen erst, wenn die Scheibe hängt (`_fernRingEinhaengen`); gilt nur in derselben Bestellung (`gen`)
        const [gen, editGen, vor] = [fr.gen | 0, fr.editGen | 0, fr.auftrag];
        fr.editFlug++;
        this._fernRingBestellen(fr, liste)
            .then((antwort) => {
                if (this.state.fernRing !== fr || (fr.editGen | 0) !== editGen) return; // überholt (Re-Anker/neue Liste)
                fr.editFlug--;
                fr.nachEdit.push({ liste, antwort, gen, vor });
            })
            .catch((e) => {
                if (this.state.fernRing === fr && (fr.editGen | 0) === editGen) fr.editFlug--;
                this._stoffBruch(`der Fern-Ring (der Fern-Faden, ${wer})`, e);
            });
    }

    // DER NEUE RING: der Fern-Faden rechnet ihn ganz in Scheiben — laufende Bestellungen (Scheiben UND Punkt-Aufträge) sind
    // überholt. Der EINE Weg jedes Rufers: Re-Anker und neue Edit-Liste (das volle Gesetz der Bau-Zone und die Feld-Fläche der
    // Naht gehören zum Stand und fallen mit). Die Schneegrenze geht ihn nicht: sie ist ein Wert des Ring-Stoffs (`aSchnee` je
    // Punkt, das Band `eisSchnee` der Welt, schnee4) — bis heil-horizont setzte der Schnee-Takt die Bestellung zurück, bis
    // fall-waechter-zeit bestellte er hier den ganzen Ring neu, bis schnee4 die Punkte in ihrem Band (`_fernRingSchnee`).
    // DIE FORM-SCHALEN HÄNGEN NICHT AM AUGE (A154): ihre Ecken stehen fest um den Schlot (`_fernRingFormen`); der Re-Anker
    // (`nurRing`) bestellt nur die Ring-Schalen neu, die Form behält ihr Gesetz — bis hier füllte jeder Sprung der Kamera auch
    // die Form von vorn, und das Bild des Griffs fiel mitten ins Füllen (Meister-Welt 6f/6h/6i: Gipfel fehlt, Flanken als Vorhang).
    _fernRingNeuBestellen(fr, nurRing) {
        if (!nurRing) fr.formSteht = false;
        const ende = fr.formSteht ? fr.ringVerts : fr.totalVerts;
        [fr._bestelltT, fr._alleDaT, fr._fadenMs] = [performance.now(), null, null];
        fr.cursor = 0;
        fr.auftrag = 0;
        fr.flug = 0;
        fr.einhaengen.length = 0;
        fr.verloren.length = 0;
        fr.gen = (fr.gen || 0) + 1;
        fr.nachEdit.length = 0;
        fr.editFlug = 0;
        fr.editGen = (fr.editGen || 0) + 1;
        // die volle Bestellung rechnet mit der Liste, die jetzt gilt: sie trägt ihren Stand (`ringEditStand`, A239) — sonst
        // warf die Edit-Wache am nächsten Ganz-Stehen den Ring wieder weg (37 Generationen in 27 s)
        if (!nurRing)
            Object.assign(fr, AnazhRealm.ringEditStand(this.state.worldMeta && this.state.worldMeta.voxelEdits));
        fr.stehtGanz = false;
        fr.vollY.fill(NaN, 0, ende);
        fr.feldY.fill(NaN, 0, ende);
        fr.dachFenster = [-Infinity, Infinity]; // der neue Stand legt das Fenster des Auges neu (`_fernDachAuge`)
    }

    // DIE FORM ERBT (A154): entsteht am Sprung des Auges ein zweiter Ring neben dem gehaltenen (`_tickFernRing`), sind seine
    // Form-Schalen dieselben Ecken um denselben Schlot (gleicher `formSchluessel`, gleicher Ring) — er übernimmt ihr Gesetz und
    // ihre Geometrie aus dem gehaltenen, statt sie neu zu bestellen. Liefert, ob er erbte.
    _fernFormErben(fr, G) {
        if (!G || !G.formSteht || G.formSchluessel !== fr.formSchluessel || G.ringVerts !== fr.ringVerts) return false;
        if (G.totalVerts !== fr.totalVerts || G.schalen.length !== fr.schalen.length) return false;
        const [a, b] = [fr.ringVerts, fr.totalVerts];
        const Gc = globalThis.__gelaendeCore;
        const jeG = {
            spiegelTeile: Gc.SPIEGEL_TEILE,
            teile: 8,
            jahr: globalThis.__phytoCore.KRONE_JAHR.teile,
            schnee: 2,
        };
        for (const f of [
            "law",
            "schutt",
            "nassY",
            "flussC",
            "flussSp",
            "krone",
            "dach",
            "vollY",
            "feldY",
            "gezeitPunkt",
            "nass",
            "spiegelTeile",
            "teile",
            "jahr",
            "schnee",
        ]) {
            // prettier-ignore
            const n = jeG[f] || 1;
            fr[f].set(G[f].subarray(a * n, b * n), a * n);
        }
        for (let s = 0; s < fr.schalen.length; s++) {
            if (!fr.schalen[s].form) continue;
            const [ziel, quelle] = [fr.geos[s], G.geos[s]];
            for (const name of Object.keys(ziel.attributes)) {
                const z = ziel.attributes[name],
                    q = quelle.attributes[name];
                const [zb, qb] = [
                    z.isInterleavedBufferAttribute ? z.data : z,
                    q.isInterleavedBufferAttribute ? q.data : q,
                ];
                if (zb.array.length !== qb.array.length) return false;
                zb.array.set(qb.array);
                zb.needsUpdate = true;
            }
            if (quelle.boundingSphere) ziel.boundingSphere = quelle.boundingSphere.clone();
        }
        fr.formSteht = true;
        const grund = AnazhRealm.fernFormTraegtGrund(fr.law, a, b);
        if (grund) this._bruchMelden(`HORIZONT: die geerbte Form-Schale trägt keine Höhen — ${grund} · Täter: stamm/gelaende-fern.js (\`_fernFormErben\`)`, new Error("form-erbt")); // prettier-ignore
        return true;
    }

    // DAS EINHÄNGEN (B2): die Antworten des Fern-Fadens in Index-Folge — je Punkt das Gesetz in die Gedächtnisse des Rings
    // (Höhe, Schutt, voll, Fläche, Spiegel, Fluss, Teile), dann Lage und Farbe durch die EINE Setz-Naht; EIN Hochladen je Takt.
    // Erst der volle Ring wird sichtbar (kein Null-Blob). IN RATEN (w16-haenger, profiband.K4): je 64 Punkte fragt das Einhängen die
    // EINE Frist der Bau-Arbeit (`_bauFrist`, im Lade-Takt die des Lade-Frames); die Scheibe am Cursor merkt, wie weit sie hängt
    // (`k`), und wartet mit den übrigen Antworten auf den nächsten Takt — bis hier hing ein Takt jede angekommene Scheibe am Stück
    // ein (headless Erst-Boot, nach dem Umzug an den Genesis-Ring: 128 ms in EINEM Takt).
    _fernRingEinhaengen(fr) {
        if (!fr.einhaengen.length && !fr.nachEdit.length) return 0;
        const wl = Number.isFinite(this.state.waterLevel) ? this.state.waterLevel : 0;
        const bewegt = fr.schalen.map(() => []);
        const G = globalThis.__gelaendeCore;
        const TS = G.SPIEGEL_TEILE;
        const JT = globalThis.__phytoCore.KRONE_JAHR.teile;
        const gz = this._gezeitGilt();
        const faktor = gz ? gz.faktor : 1; // die Grenze der Gezeit ist die der Bucht (gelaende-core `gezeitGrenzeK`)
        const setze = (g, a, k) => {
            for (const f of ["law", "schutt", "nassY", "flussC", "flussSp", "krone", "dach"]) fr[f][g] = a[f][k];
            fr.spiegelTeile.set(a.spiegelTeile.subarray(k * TS, k * TS + TS), g * TS);
            fr.gezeitPunkt[g] = G.spiegelMitGezeit(a.spiegelTeile, k * TS, faktor) ? 1 : 0;
            fr.teile.set(a.teile.subarray(k * 8, k * 8 + 8), g * 8);
            fr.jahr.set(a.jahr.subarray(k * JT, k * JT + JT), g * JT);
            fr.schnee.set(a.schnee.subarray(k * 2, k * 2 + 2), g * 2);
            fr.zelge.set(a.zelge.subarray(k * 3, k * 3 + 3), g * 3);
            const v = a.voll[k];
            if (v === v) fr.vollY[g] = v;
            const p = this._fernRingPunkt(fr, g);
            this._fernRingSetzVertex(fr, p, wl);
            bewegt[p.s].push(p.li);
        };
        let done = 0;
        fr.einhaengen.sort((a, b) => a.von - b.von);
        const frist = this._bauFrist("horizont");
        while (
            fr.einhaengen.length &&
            fr.einhaengen[0].von + (fr.einhaengen[0].k | 0) === fr.cursor &&
            !(done && performance.now() >= frist)
        ) {
            const e = fr.einhaengen[0];
            const n = e.antwort.law.length;
            let k = e.k | 0;
            for (; k < n && !(k > (e.k | 0) && (k & 63) === 0 && performance.now() >= frist); k++)
                setze(e.von + k, e.antwort, k);
            done += k - (e.k | 0);
            fr.cursor = e.von + k;
            if (k < n) {
                e.k = k;
                break;
            }
            fr.einhaengen.shift();
        }
        // die stehende Form hängt schon: der Cursor springt über sie, sobald die Ring-Schalen hängen
        if (fr.formSteht && fr.cursor >= fr.ringVerts && fr.cursor < fr.totalVerts) {
            fr.cursor = fr.totalVerts;
            const grund = AnazhRealm.fernFormTraegtGrund(fr.law, fr.ringVerts, fr.totalVerts);
            if (grund) this._bruchMelden(`HORIZONT: die stehende Form-Schale zeigt sich ohne Höhen — ${grund} · Täter: stamm/gelaende-fern.js (\`formSteht\`, \`_fernRingNeuBestellen\`)`, new Error("form-steht")); // prettier-ignore
        }
        // die Ecken um einen Edit: wo der Ring schon hängt, und wo keine Scheibe von vor dem Edit mehr kommt (`vor`; nach einer
        // neuen Bestellung des Stands kommt keine); die Ecken einer Scheibe von vor dem Edit warten, bis sie hängt
        const offen = [];
        for (const e of fr.nachEdit.splice(0)) {
            const vor = e.gen === (fr.gen | 0) ? e.vor : 0;
            let rest = 0;
            for (let k = 0; k < e.liste.length; k++) {
                const g = e.liste[k];
                if (g < 0) continue;
                if (g < fr.cursor || g >= vor) (setze(g, e.antwort, k), (e.liste[k] = -1));
                else rest++;
            }
            if (rest) offen.push(e);
        }
        fr.nachEdit.push(...offen);
        this._fernRingHoch(fr, bewegt);
        fr.refreshed += done;
        if (!fr.ready && fr.cursor >= fr.totalVerts) {
            fr.ready = true;
            fr._bereitT = performance.now(); // seit wann er ganz steht (der Halter des Horizonts, `_horizontHalter`)
            if (AnazhRealm._horizontWaechstZuLang(fr._bestelltT, fr._bereitT, AnazhRealm.ANKUNFT_VORHANG.deckelS)) {
                const U = fr._fadenMs || [0, 0, 0, 0, 0, 0, 0];
                this._bruchMelden(`HORIZONT WÄCHST LÄNGER ALS DER VORHANG: ${((fr._bereitT - fr._bestelltT) / 1000).toFixed(1)} s über ${AnazhRealm.ANKUNFT_VORHANG.deckelS} s, Faden ms Boden ${Math.round(U[0])} · Krone ${Math.round(U[1])} · Nass+Fluss ${Math.round(U[2])} · Farbe+Dach ${Math.round(U[3])} in ${U[4]} Scheiben (Täter: voxel-worker.js fernAuftrag)`); // prettier-ignore
            }
            // nur Bahnen, die vor der Bestellung geboren waren (die erste nach dem Laden wärmt ihre Fäden, keiner ruht)
            const F = this._nebenFaeden;
            const warm = AnazhRealm.fernRingBahnen().every((n) => F && F.get(n) && F.get(n).geboren < fr._bestelltT);
            const ruht = AnazhRealm._ringBahnenRuhen(fr._bereitT - fr._bestelltT, fr._fadenMs, warm ? AnazhRealm.FERN_RING.bahnen : 0); // prettier-ignore
            if (ruht) this._bruchMelden(ruht);
            // die Masche des Rings (gelaende-core `fernMascheZuTeuer`): Proben je gefärbtem Punkt über dem Band der Teilung
            const UM = fr._fadenMs;
            const teuer = UM ? globalThis.__gelaendeCore.fernMascheZuTeuer(UM[5] || 0, UM[6] || 0) : null;
            if (teuer) this._bruchMelden(teuer);
            // der Ring steht: er nimmt seinen Raum (die Ecken sind Welt-Koordinaten) und zeichnet als Bürger
            for (const m of fr.meshes) {
                delete m.__vorbauGast;
                m.matrix.identity();
                m.matrixWorldNeedsUpdate = true;
            }
        }
        return done;
    }

    // Deck-Wache: Chunks bauen/fallen NACH dem Ring-Anstrich → die Deck-Zone folgt dem Chunk-Strom
    // rollierend (128 Vertices/Tick durch dieselbe Setz-Naht). Zählt nie als Refresh
    // (fr.refreshed/cursor unverändert — die Gate-Bänder lesen sie). Hoch lädt sie und die Normalen rechnet sie nur, wenn
    // ein Punkt seine Höhe ändert (Welle C, Lehre 25 — gemessen 06.10., echte GPU, Mess-Wiese in Ruhe: computeVertexNormals
    // über 3 072 Vertices und drei volle Attribut-Uploads JEDEN Frame, ohne dass ein Chunk kam oder ging).
    _fernRingDeckWache(fr) {
        const F = AnazhRealm.FERN_RING;
        // DIE EDIT-WACHE (K16, VOR der Stand-Wache): ein Edit schreibt das Feld um — die Feld-Fläche des Rands
        // (`_fernRingFeldY`) fällt nur an den Ecken in der Reichweite des neuen Edits (gelaende-core `editReich`, die seiner
        // Form; bis editform-kern Radius + 4 m), und die Edit-Generation weckt die Wache. Vorher stand die Prüfung hinter der
        // Stand-Wache: bei ruhendem Stand sah sie keinen Edit (27,4 s, Deck-Cursor +0), und weckte sie später ein Chunk-Wechsel,
        // löschte sie alle 1 081 Rand-Flächen.
        // Sie schreibt den Edit-Stand, den `_fernRingUmEdits` liest, und geht darum erst mit dem ganzen Ring (dann läuft die
        // Edit-Bestellung vor ihr, `_fernRingRefresh`) — rollt er nach einem Re-Anker, misst die Wache die Zone am Stand ihrer Scheiben.
        if (fr.stehtGanz) {
            const ed = this.state.worldMeta && this.state.worldMeta.voxelEdits;
            const edN = Array.isArray(ed) ? ed.length : 0;
            // ab der Stelle des frühesten eingereihten Edits (mp-folge, `editsNeuAb`), sonst ab dem Ende der vorigen Liste
            const [vorN] =
                fr.feldEdits === ed
                    ? globalThis.__gelaendeCore.editsNeuAb(ed, fr.feldEditsN | 0, fr.feldEin)
                    : [fr.feldEditsN];
            if (fr.feldEdits !== ed || vorN !== edN) {
                const rand = fr.teilung && fr.teilung.randV;
                // der Anschluss: die Liste wuchs (dieselbe, oder die erste nach einer leeren) — sonst rechnet der Faden den Ring neu
                const von = fr.feldEdits === ed ? vorN | 0 : vorN === 0 ? 0 : -1;
                const wuchs = von >= 0 && edN > von;
                if (wuchs) {
                    for (let k = von; k < edN; k++) {
                        const e = ed[k];
                        if (!e || !Number.isFinite(e.x) || !Number.isFinite(e.z)) continue;
                        const r2 = globalThis.__gelaendeCore.editReich(e) ** 2;
                        for (let i = 0; rand && i < fr.zoneVerts; i++) {
                            const p = this._fernRingPunkt(fr, i);
                            if (rand[p.li] && (p.x - e.x) ** 2 + (p.z - e.z) ** 2 < r2) fr.feldY[p.g] = NaN;
                        }
                    }
                } else fr.feldY.fill(NaN);
                fr.feldEdits = ed;
                fr.feldEditsN = edN;
                fr.feldEin = ed && ed.einLog ? ed.einLog.length : 0;
                fr.feldEditGen = (fr.feldEditGen | 0) + 1;
            }
        }
        const stand = ((fr.gen | 0) * 1048576 + (fr.feldEditGen | 0)) * 4096 + ((fr.teilung.gen | 0) % 4096);
        if (this._standRuht("deckWache", fr.zoneVerts, stand, "boden")) return;
        // DIE STAND-WACHE (Welle K): die Höhe eines Saum-Punkts hängt nur an der Chunk-Menge (`_chunkDecktRing`), dem
        // Wasserspiegel, dem Anker und der Edit-Generation — steht das alles, ging eine volle Runde ohne neuen Punkt,
        // schläft die Wache.
        // ohne Saum-Punkt ist die Runde 0 und gegangen (`_standRuht`) — auch der leere Saum geht durch die Wache
        // (die Teilung aus dem Fern-Faden kommt nach ihrer Regung: ihre Antwort weckt die Wache mit, `teilung.gen`)
        const wl = Number.isFinite(this.state.waterLevel) ? this.state.waterLevel : 0;
        fr.deckCursor = fr.deckCursor || 0;
        // DAS GESETZ DES SAUMS kommt aus dem Fern-Faden (B2, `fr.law` · `fr.vollY`, einmal je Anker): die Wache rechnet keine
        // Höhe, sie fragt nur, ob die Naht den Punkt jetzt anders legt.
        const pos = fr.geos[0].attributes.position;
        const bewegt = [];
        // DIE ECKE EINES NAHT-DREIECKS misst die Fläche des Feldes (gedeckelt je Takt, `feldJeTakt`: eine Spalten-Probe liest die
        // Dichte von der Garantie-Luft bis zum Boden) — ein EIGENER Zeiger (`feldCursor`) sucht die Ecken ohne Fläche in der Zone,
        // bis der Deckel voll ist, gleich wo der Roll-Zeiger steht; die gemessene Ecke legt er sofort. Bis hier maß nur die Ecke unter
        // dem Roll-Zeiger: eine Reihe Naht-Ecken (bis 128 in einem Gang) trug je Runde 12, und jeder Rest begann die Runde (46,5
        // Gänge bei 5 952 Punkten) neu — nach jedem Re-Anker 1 294 Ecken in ~8 Runden (gate:fall-waechter auf 2 Kernen ~370 Gänge
        // je Ort; 108 Gänge messen sie, eine Runde ohne Offenes genügt).
        const rand = fr.teilung.randV;
        const off0 = fr.schalen[0].off | 0;
        let feldMessungen = 0;
        if (rand) {
            fr.feldCursor = fr.feldCursor | 0;
            for (let n = 0; n < fr.zoneVerts && feldMessungen < F.feldJeTakt; n++) {
                const i = fr.feldCursor;
                fr.feldCursor = (i + 1) % fr.zoneVerts;
                if (!rand[i - off0] || fr.feldY[i] === fr.feldY[i]) continue;
                const p = this._fernRingPunkt(fr, i);
                this._fernRingFeldY(fr, p);
                feldMessungen++;
                if (Math.fround(this._fernRingY(fr, p, wl)) !== pos.getY(p.li)) {
                    this._fernRingSetzVertex(fr, p, wl);
                    bewegt.push(p.li);
                }
            }
        }
        // der Deckel ist voll: es kann noch eine Ecke ohne Fläche geben (der nächste Gang sucht weiter)
        const offen = feldMessungen >= F.feldJeTakt;
        for (let n = 0; n < 128; n++) {
            const i = fr.deckCursor % fr.zoneVerts;
            const p = this._fernRingPunkt(fr, i);
            if (Math.fround(this._fernRingY(fr, p, wl)) !== pos.getY(p.li)) {
                this._fernRingSetzVertex(fr, p, wl);
                bewegt.push(p.li);
            }
            fr.deckCursor++;
        }
        this._standMeldet("deckWache", 128, bewegt.length > 0, offen);
        this._fernRingHoch(fr, [bewegt]);
    }
}
_stammZonen(AnazhRealm, [AnazhRealm_gelaende_fern]);

// ===== ATLAS · Gelaende/fern — Außen-Konstanten =====
// STROM_SPRUNG (`_stromSprung`, ankunft2) — der Ort, den ein Sprung des Spielers verlässt, bleibt `fristS` Sekunden der Welt-Uhr
// gehalten (die Rückkehr binnen zweier Minuten findet ihn stehend; danach gibt er her, was nur er hielt); `gleichM`: ein Halt so
// nah am verlassenen Ort IST dieser Ort (er behält die längere Frist)
AnazhRealm.STROM_SPRUNG = Object.freeze({ fristS: 120, gleichM: 64 });
// DETAIL_CASCADE (unten) — die EINE frozen Distanz→Detail-Tabelle für `_detailBand(r)` (r =
// Chebyshev-Chunk-Distanz): `maxRing` = obere Ring-Grenze (× 43.2 m; die Band-0-Kante teilt die Schatten-Kaskaden),
// `aiDiv` = KI-Richtung nur jeden N-ten Frame (dazwischen glatt weiter). Ein Feld wächst erst mit seinem Leser (kein
// Passagier). Die Geometrie-Stufe des Bodens ist die Kette seines Netzes (`BODEN_STUFEN`, K51): sie lag hier als `lod`
// und koppelte das Netz an die Schatten-Kante — L0 bis Ring 2 hiess 25 volle Chunks, wo die Nah-Zone 9 braucht.
// FAR_WATER — grobes Atlas-Wasser-Sheet jenseits des Voxel-Rings bis `maxRadius` (dahinter trägt der
// Fern-Ring den Spiegel flach, die Luft dunstet beide): `step` = span/4 (Grid auf Chunk-Grenzen), `drop` = Spiegel knapp unter der
// Nah-Kräusel-Zone, `dip` taucht Ufer-Anker unters Terrain (edgeFade), `depth` = konstante
// Tiefen-Farbe (O(1)-Bau), `rebuildDelta` = Rebuild-Hysterese des Aussenradius; der Anker folgt dem Chunk des Auges.
AnazhRealm.FAR_WATER = Object.freeze({
    step: 10.8,
    maxRadius: 720,
    drop: 0.35,
    dip: 3.5,
    depth: 3.5,
    rebuildDelta: 80,
    // das Gefälle, bis zu dem ein Lauf breiter als die Zelle ein Viereck trägt (Rosgen 1994, Catena 22, Tab. 2: C/E/F < 0,02)
    stromFall: 0.02,
});
// DIE MASCHE DES FERN-RINGS (K16): je Schale so viele geometrische Reihen, dass eine Masche radial höchstens `seite`-mal so
// tief ist wie breit (`_fernRingReihen`) — 16 Reihen je Schale gaben Schale 0 Maschen 10 : 1 (Reihen-Faktor 1,32 gegen
// 2π/192): jeder Makro-Blick zeigte radiale Streifen um den Spieler. Der Snap bleibt unter der Maschen-Breite am
// sichtbaren Innenrand (Schale 0 ab der Chunk-Kante ~200 m), sonst fallen Punkte zusammen; Schale 0 trägt die
// Deck-Zone ganz (Ring 12: 729 m).
// DIE ZEILE DER ECKE (der Bild-Satz der Ferne, `_fernRingEnsure`): je Attribut [Breite, Versatz] in EINEM verschränkten Puffer
// von `stride` Floats — die Pipeline des Rings zieht 4 Puffer statt 9 (WebGPU maxVertexBuffers = 8)
AnazhRealm.FERN_RING_ZEILE = Object.freeze({
    stride: 21,
    felder: Object.freeze({
        aKrone: [4, 0],
        aLaub: [4, 4],
        aKahl: [3, 8],
        aHerbst: [3, 11],
        aNass: [1, 14],
        aDach: [1, 15],
        aSchnee: [2, 16], // der Schnee des Punkts als Wert (schnee4): die Zunge der Grenze, der freie Grund
        aZelge: [3, 18], // der Acker je Zelge als Wert (S10): der Stoff legt den Tag der Welt darüber
    }),
});
AnazhRealm.FERN_ZELGE_LEER = Object.freeze([0, 0, 0]);
// DER NERV zelge-teilt-den-acker (S10): null, wenn die drei Werte den Acker eines Punkts teilen (je endlich, 0 … 1, Summe ≤ 1 +
// 1e-4) — sonst der Grund. O(1) auf den Werten, die der Ring ohnehin schreibt; Selbsttest: [.8 .5 0] → Bruch, [.2 .3 .1] → still.
AnazhRealm.fernZelgeHaelt = (ze) => {
    let s = 0;
    for (let k = 0; k < 3; k++) {
        const v = ze[k];
        if (!(v >= -1e-6 && v <= 1 + 1e-6)) return `Zelge ${k} = ${v}`;
        s += v;
    }
    return s > 1 + 1e-4 ? `Summe ${s.toFixed(4)}` : null;
};
// DER SCHNEE EINES NASSEN PUNKTS (schnee4): das Wasser trägt den Schnee seines Eises im eigenen Stoff (`_eisSchneeDeckung`)
AnazhRealm.FERN_SCHNEE_LEER = Object.freeze([0, 0]);
// DIE BAHNEN DES RINGS AUS DEN KERNEN (ankunft2 10.12., B1b; Unity Manual 2025 Job System: Arbeiter = Kerne − 1, unter dem Ladeschirm
// integriert der Haupt-Faden bis 50 ms je Bild): die Hälfte der Arbeiter trägt den Horizont, die andere Boden, Wald, Streu, Ort, Feld,
// Kamm und Teilung — nie unter drei, nie über acht (26 Scheiben: ab acht Bahnen trägt die letzte Runde eine Scheibe). Bis hier
// rechnete jedes Gerät auf drei Bahnen: die OMEN (12 Kerne) ließ den Ring 4,8 s wachsen bei 10,6 s Faden-Zeit, der Horizont hielt
// das erste Bild 4,5–4,7 s; die Radeon (24 Kerne) ließ 20 ihrer Kerne liegen. Das Gesetz ist der Kern (gelaende-core
// `fernRingBahnenVon`), der Stamm fädelt es ein.
AnazhRealm.FERN_RING = Object.freeze({
    winkel: 192,
    seite: 3,
    schalen: Object.freeze([
        Object.freeze({ aussen: 800, snap: 6 }),
        Object.freeze({ aussen: 3000, snap: 24 }),
        Object.freeze({ aussen: 8000, snap: 64 }),
    ]),
    // DIE SCHALEN DER FORMEN (A154): jede Gelände-Form im Grund bekommt eine Schale um IHREN Schlot, Reihe j auf r0·(q^j − 1)
    // mit r0 und rMax ihres Gedächtnisses (gelaende-core `formPolarNormal`), q so nah am Ring-Faktor 1 + seite·2π/winkel, dass die
    // Masche quer = längs (Seitenverhältnis 1, wie die Reihen des Rings); eine Form von R trägt so ≈ 64 Reihen gleich welcher Größe,
    // alle Formen im Blick teilen sich `formReihen` — die nächste zuerst
    formReihen: 128,
    randPad: 40,
    saumDrop: 6,
    // DIE WEICHE IM SAUM DES GEBAUTEN (`_fernRingRegel` 1): so tief (m, senkrecht) weicht der Ring dem Chunk in der ersten
    // Voxel-Spalte am Rand des Gebauten — über der Sehne des Rings (Ring 3 mit Stufe 1 an der Bau-Kante: Naht p95 1,3 m, max 4,3 m) und der Abweichung des Chunks
    // (±0,4 m); längs des Strahls gekappt (`nahtWeicheMax`), damit der streifende Blick nicht ferne Hänge durch den Saum zieht.
    nahtWeiche: 6,
    nahtWeicheMax: 24,
    // die Feld-Flächen des Naht-Rands, die die Deck-Wache je Takt misst (`_fernRingFeldY`)
    feldJeTakt: 12,
    wasserDrop: 0.4,
    reanchorDist: 180,
    anchorQuant: 24,
    scheibe: 512,
    scheibenImFlug: 3,
    // die Fäden, auf denen die Scheiben zugleich rechnen (`_fernRingBahn`): der Fern-Faden und die Ring-Bahnen „fern-2“ … — so viele,
    // wie das Gerät neben Boden, Feld, Wald, Streu, Ort und Kamm frei trägt (gelaende-core `fernRingBahnenVon`: Radeon 24 Kerne → 8, OMEN 12 → 6, GTX-Klasse 8 → 4)
    bahnen: globalThis.__gelaendeCore.fernRingBahnenVon(
        globalThis.navigator ? globalThis.navigator.hardwareConcurrency : 0
    ),
});
// DIE SCHALEN BIS ZUR KIMM (A162, der Zoom: „in einem universum, nicht von ort zu ort eine welt wechseln“): das Auge sieht die Kugel bis
// zur Kimm d = √(h·(2R + h)) (Bowditch, American Practical Navigator 2019, Tab. 12: d ≈ 3,57 km·√h[m]; R 6 371 km) — aus 20 km Höhe
// 505 km, aus 3 170 m 201 km. Der Ring endete fest bei 8 km: aus der Höhe stand die Welt als Scheibe im Leeren. Jenseits der letzten
// festen Schale und des Panoramas (`FELD_PASS.rMaxM`, das nur den Himmel-Saum malt) wächst der Ring um Schalen gleicher Gestalt
// (aussen × `faktor`, die Masche je m der letzten festen Schale), bis die äußerste die Kimm des Auges trägt — nie mehr als `maxStufe`.
// Er wächst nur: die groben Stufen bis zum Planeten bleiben, wenn das Auge sinkt (die nächste Fahrt hinauf baut nichts neu).
AnazhRealm.FERN_KIMM = Object.freeze({ R: 6371000, faktor: 8 / 3, maxStufe: 5, panoramaM: 40000 });
AnazhRealm.fernKimm = (h) => {
    const y = Math.max(0, Number(h) || 0);
    return Math.sqrt(y * (2 * AnazhRealm.FERN_KIMM.R + y));
};
// die Zahl der Kimm-Schalen, die das Auge in Höhe h (m über dem Meer der Kugel) braucht: 0, solange Ring und Panorama die Kimm tragen
AnazhRealm.fernKimmStufe = (h) => {
    const K = AnazhRealm.FERN_KIMM;
    const d = AnazhRealm.fernKimm(h);
    if (!(d > K.panoramaM)) return 0;
    const fest = AnazhRealm.FERN_RING.schalen;
    const a0 = fest[fest.length - 1].aussen;
    return Math.min(K.maxStufe, Math.max(0, Math.ceil(Math.log(d / a0) / Math.log(K.faktor) - 1e-9)));
};
// die Schalen eines Rings der Kimm-Stufe k: die festen, dann k Schalen bis aussen_last · faktor^k (Snap im Verhältnis der letzten)
AnazhRealm.fernRingSchalenFuer = (k) => {
    const fest = AnazhRealm.FERN_RING.schalen;
    const letzte = fest[fest.length - 1];
    const aus = fest.slice();
    for (let i = 1; i <= k; i++) {
        const aussen = Math.round(letzte.aussen * Math.pow(AnazhRealm.FERN_KIMM.faktor, i));
        aus.push(Object.freeze({ aussen, snap: Math.round((letzte.snap * aussen) / letzte.aussen), kimm: true }));
    }
    return aus;
};
// DER NERV DER KIMM: "" oder der Grund, warum der stehende Ring die Kimm des Auges nicht trägt — das Auge stieg über seine Stufe,
// und kein Takt baute ihn höher (die Welt endet als Scheibe im Leeren). Schwelle: die Kimm nach Bowditch (oben).
AnazhRealm.fernKimmRiss = (gebaut, h) => {
    const soll = AnazhRealm.fernKimmStufe(h);
    if (!(soll > (gebaut | 0))) return "";
    // der Text trägt nur Stufen (der Schlüssel des Bruch-Buchs): ein steigendes Auge zählt EINEN Bruch weiter, kein Buch voll
    const bis = (k) => Math.round(AnazhRealm.fernRingSchalenFuer(k).at(-1).aussen / 1000);
    return `der Ring endet bei ${bis(gebaut | 0)} km (Kimm-Stufe ${gebaut | 0}), das Auge sieht die Kimm jenseits davon (Stufe ${soll}, bis ${bis(soll)} km; Bowditch d = √(h(2R+h)))`;
};
// der Selbsttest: 20 km Auge → 505 km Kimm, fünf Stufen (8 km · (8/3)^5 = 1 080 km); am Grund schweigt er, gereizt feuert er
{
    const k = AnazhRealm.fernKimm(20000);
    const s = AnazhRealm.fernRingSchalenFuer(AnazhRealm.fernKimmStufe(20000));
    if (
        Math.abs(k - 505.2e3) > 500 ||
        AnazhRealm.fernKimmStufe(61) !== 0 ||
        AnazhRealm.fernKimmStufe(20000) !== 5 ||
        s.length !== AnazhRealm.FERN_RING.schalen.length + 5 ||
        s.at(-1).aussen < k ||
        AnazhRealm.fernKimmRiss(5, 20000) ||
        AnazhRealm.fernKimmRiss(0, 61) ||
        !AnazhRealm.fernKimmRiss(0, 20000)
    )
        throw new Error("KIMM-NERV taub oder laut (gelaende-fern fernKimmRiss): der Selbsttest fiel");
}
// DIE TEILE DES JAHRS EINES NASSEN PUNKTS (w21-laub-jahr-fern, `_fernRingSchreibe`): Wasser trägt keine Krone — kein Laub, kein Holz,
// kein Herbst (die Länge phyto-core `KRONE_JAHR.teile`).
AnazhRealm.FERN_JAHR_LEER = Object.freeze([0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
// DER ABSCHIED DER SAAT IN RATEN (`_saatGeht`): so viele Würfe eines gehenden Chunks fallen je Takt auch nach der Frist des
// Abräumens (0,74 ms je Wurf, gegner-speicher 15.11.) — die Saat geht auch im vollen Takt, nie ungedeckelt.
AnazhRealm.SAAT_GEHT_MIN = 4;
// DIE TAFEL DER ZELL-GEDÄCHTNISSE (w28-halter-register, das EINE Register; Schnitt 2 „der Speicher folgt dem Blick“, Gegner Speicher
// F2 F3): jedes Gedächtnis, das mit der besuchten Fläche wächst, steht HIER beim Namen (`name`, die Linse nennt ihn) — sein Leser
// (`karte(r)`: die Karte, die die Welt gerade trägt, wer auch immer sie legte), seine Zelle (`zelle`: das Maß m; { m, ab } für ein
// Raster mit Ursprung; oder eine Funktion der Schicht vor „:“), die Lage seines Schlüssels (`lage(k)` → [i, j, schicht] oder null;
// ohne sie „[schicht:]i,j[,…]“, `_zellLage`), die Reichweite seiner Leser (`reichweite(r)`, m um den Spieler), sein Ring
// (`ring: "boden"`: er geht mit dem Chunk, sobald der weder im Ring steht noch gebaut ist) und sein Abschied (`geht(r, schluessel,
// werte)`, die Folgen); `saum: false` hält eine Zelle bis an die Reichweite, auch wenn der Chunk ihrer Mitte den Saum verlässt. Was nicht aus Same, Zelle und Gesetz neu wächst (Taten, ihr Zerfall), steht mit `bestand` (dem Grund), ein
// Gedächtnis mit eigener benannter Schranke mit `schranke`: `_zellGedaechtnisGeht` räumt beide nie, die Linse (`werkbank runde`,
// `__zellZensus`) zählt sie und nennt den Grund. Die Zelle (i, j) ist das Rechteck [i·m + ab, (i + 1)·m + ab). Ein Gedächtnis mit
// Zell-Schlüssel, das hier fehlt und wächst, nennt die Linse beim Namen (unangemeldet). Bis w28-halter-register standen acht
// Gedächtnisse in der Tafel und räumten nur, wenn die Saat einen Chunk abgab; der Boden räumte sieben weitere in eigener Schleife.
AnazhRealm.ZELL_GEDAECHTNISSE = Object.freeze([
    // die Marke der Streu und ihr Lookup (jede Schicht ihr Zellmaß), bis an den Horizont der Streu; die Zelle eines bleibenden
    // gewachsenen Baus hält (die Marke der Promotion wächst nicht neu)
    {
        name: "scatterPromoted",
        karte: (r) => r.state.scatterPromoted,
        zelle: (r, s) => r._streuZelleM(s),
        reichweite: (r) => r._streuReichweite(),
    },
    {
        name: "scatterLookup",
        karte: (r) => r.state.scatterLookup,
        zelle: (r, s) => r._streuZelleM(s),
        reichweite: (r) => r._streuReichweite(),
    },
    // die Antworten des Freistands (Schlüssel in Welt-Metern)
    { name: "_freistandMemo", karte: (r) => r._freistandMemo, zelle: 1, reichweite: (r) => r._streuReichweite() },
    // der Pegel und die Platten-Treffer je Chunk
    { name: "_pegelOrte", karte: (r) => r._pegelOrte, zelle: (r) => r._voxelChunkConfig(0).span },
    { name: "_gezeitOrte", karte: (r) => r._gezeitOrte, zelle: (r) => r._voxelChunkConfig(0).span },
    { name: "_chunkIdbHitByKey", karte: (r) => r.state._chunkIdbHitByKey, zelle: (r) => r._voxelChunkConfig(0).span },
    // das flüchtige Gedächtnis der Tritte (den Pfad trägt der Stand), behalten so weit, wie die Leute eines lebenden Orts treten
    // (`_trittReichweite`)
    {
        name: "_trittSchwach",
        karte: (r) => r._trittSchwach,
        zelle: () => AnazhRealm.TRITT.zelleM,
        reichweite: (r) => AnazhRealm._trittReichweite(r),
    },
    // die Hydro-Kacheln und ihre Bestellungen (das erfüllte Versprechen hielt die Kachel ein zweites Mal); um die Hälfte versetzt
    // wie `_ensureHydroTilesAround`, behalten bis an die Reichweite ihrer Leser oder solange ein Fragender sie hält
    // (`_hydroGehalten`, wasser-halter), ihr Abschied in jeden Faden
    {
        name: "_hydroBestellt",
        karte: (r) => r._hydroBestellt,
        zelle: () => AnazhRealm._hydroKachelZelle(),
        reichweite: (r) => r._hydroReichweite(),
        lebt: (r, _e, k) => r._hydroGehalten(k),
    },
    {
        name: "hydroTiles",
        karte: (r) => r.state.hydroTiles,
        zelle: () => AnazhRealm._hydroKachelZelle(),
        reichweite: (r) => r._hydroReichweite(),
        lebt: (r, _h, k) => r._hydroGehalten(k),
        geht: (r, schluessel) => r._hydroGeht(schluessel),
    },
    // DER RING DES BODENS (bis hier je eine Schleife in `_pruneDistantVoxelChunks`): die gelieferten Netze, die kein Einbau nahm
    // (der Faden gibt sie frei, `_bodenFrei`; w14-strom-tempo: im GT 281 Netze, keins im Ring), der Basis-Density-Cache (beide
    // Stufen; NICHT in `_disposeVoxelChunk` — das ruft der Edit-Rebuild vor dem Bau) und die Schichten des Wassers (das Level
    // ~534 KB je Chunk, aktiv, Quell-Spalten, y-Band, Deckel — sie überleben den Carve-Rebuild, der Chunk steht dabei im Ring)
    {
        name: "voxelMeshCache",
        karte: (r) => r.state.voxelMeshCache,
        zelle: (r) => r._voxelChunkConfig(0).span,
        ring: "boden",
        geht: (r, _k, netze) => netze.forEach((m) => r._bodenFrei(m)),
    },
    {
        name: "voxelBaseDensityCache",
        karte: (r) => r.state.voxelBaseDensityCache,
        zelle: (r) => r._voxelChunkConfig(0).span,
        ring: "boden",
    },
    ...["waterLevelCells", "waterCAActive", "waterSourceCols", "waterCABand", "waterCapJ"].map((n) => ({
        name: n,
        karte: (r) => r.state[n],
        zelle: (r) => r._voxelChunkConfig(0).span,
        ring: "boden",
    })),
    // die Form des Winds je 16-m-Zelle und Drehung (`_windForm`; der Schlüssel eine Zahl: (i·2^20 + j)·64 + Drehung)
    {
        name: "_windFormMerk",
        karte: (r) => r._windFormMerk && r._windFormMerk.karte,
        zelle: 16,
        lage: (k) => AnazhRealm._zellZahl(Math.floor(k / 64), 1048576),
        reichweite: (r) => AnazhRealm._windFormReichweite(r),
    },
    // die Felder des Wald-Kastens je Zelle des Walds (`_forestKastenLeser`, Schlüssel `_grundrissSchluessel`)
    {
        name: "_forestKasten",
        karte: (r) => r._forestKasten && r._forestKasten.felder,
        zelle: () => AnazhRealm.FOREST.cell,
        lage: (k) => [Math.floor(k / 0x10000) - 0x8000, (k % 0x10000) - 0x8000],
        reichweite: (r) => r._streuReichweite(),
    },
    // die Gestalt des Orts je Eimer (`_ortSameKarte`); ihr Zähler folgt dem Abschied
    {
        name: "_ortSame",
        karte: (r) => r._ortSame,
        zelle: () => AnazhRealm.ORT_SAME_EIMER,
        reichweite: (r) => r._streuReichweite(),
        geht: (r, _k, eimer) => (r._ortSameN = Math.max(0, (r._ortSameN | 0) - eimer.reduce((s, e) => s + e.size, 0))),
    },
    // die Boden-Klassen des Bestands je Region („ix,iz:i,j“, `_bestandFeld`) — gefragt binnen einer halben Seite um den Spieler
    {
        name: "_bestandKlassen",
        karte: (r) => r._bestandKlassen && r._bestandKlassen.map,
        zelle: (r) => r._bestandSeite(),
        lage: (k) => AnazhRealm._zellLage(k.slice(0, k.indexOf(":"))),
        reichweite: (r) => r._bestandSeite(),
    },
    // die Zell-Merker der Siedlung (fachwerk `siedlungsZelle`: „o|t|l<cx>,<cz>“; die Ränge „s<L>:…“ sind kein Zell-Schlüssel und
    // bleiben), der Ort einer Zelle (`_zellOrt`) und ihr Reich (`_imReichEinesOrts`, Schlüssel cx·2^20 + cz) — eine reine Funktion
    // der Welt-Saat. Die Merker der Ränge reichen um den Block der obersten Stufe weiter (der Sieger eines Blocks, Radeon 17.11.:
    // „t-14,-16“ 3,8 km fern, nachgerechnet nach jedem Gang)
    {
        name: "_siedlungZellMemo",
        karte: (r) => r._siedlungZellMemo && r._siedlungZellMemo.M,
        zelle: () => AnazhRealm._siedlungZelleM(),
        lage: (k) => (/^[otl]-?\d/.test(k) ? AnazhRealm._zellLage(k.slice(1)) : null),
        reichweite: (r) => AnazhRealm._siedlungReichweite(r) + AnazhRealm._siedlungRangM(),
    },
    {
        name: "_zellOrtMemo",
        karte: (r) => r._zellOrtMemo && r._zellOrtMemo.M,
        zelle: () => AnazhRealm._siedlungZelleM(),
        reichweite: (r) => AnazhRealm._siedlungReichweite(r),
    },
    {
        name: "_ortReichMemo",
        karte: (r) => r._ortReichMemo && r._ortReichMemo.M,
        zelle: () => AnazhRealm._siedlungZelleM(),
        lage: (k) => AnazhRealm._zellZahl(k, 1048576),
        reichweite: (r) => AnazhRealm._siedlungReichweite(r),
    },
    // die Darts der Wald-Zellen, behalten bis an die Reichweite ihrer Leser: die Gestalt jedes Baums der Streu und jedes Orts liest
    // den Bestand ±`WALD_PLAN.reich` um ihre Zelle samt dessen Urteils-Nachbarn (`_waldPlanSteht`, `_forestStehtFrei`,
    // `_foundryGestaltFor`); die Kamm-Krone plant im Feld-Faden an ihrem Stand, nie aus diesem Gedächtnis. Ihr Abschied nimmt die
    // stehenden Kästen (`_waldPlanVoll`), wie die Schranke `_forestDartRaum` (WALD_PLAN.zellen, die fernsten zuerst), die als Deckel
    // bleibt. Bis hier war die Schranke ihr einziger Räumer: unter 8 192 Zellen fiel nichts (Radeon 18.11., Runde reise 2 220 →
    // 6 618 → 7 133 — die Füllung bis an den Deckel, nicht der Blick).
    {
        name: "_forestDartMemo",
        karte: (r) => r._forestDartMemo,
        zelle: () => AnazhRealm.FOREST.cell,
        reichweite: (r) =>
            Math.max(r._streuReichweite(), AnazhRealm._siedlungReichweite(r)) +
            (AnazhRealm.WALD_PLAN.reich + AnazhRealm.WALD_PLAN.urteil + 1) * AnazhRealm.FOREST.cell,
        // nie mit dem Chunk ihrer Mitte (`saum: false`): die Streu liest den Plan jenseits des Saums (w28-preis-ort, gate:kreatur-takt
        // schwarm: ohne ihn wartete sie ohne Höhe, Scheitel 103,76 → 125,93 m)
        saum: false,
        geht: (r) => (r._waldPlanVoll = null),
    },
    // DIE HALTER DER ZEICHNUNG (w28-halter-register): ihre Einträge sind Körper, keine Merker — sie fallen an ihrer EINEN Stelle
    // (`schranke`), nie im Räumer, der einen Körper sonst ein zweites Mal nähme (der Chunk ohne sein Netz, der Leib ohne seine
    // Wesen-Liste). `zaehlen`: die Linse (`__zellZensus`) zählt sie an ihrer Lage gegen den Saum und die Reichweite ihrer Leser —
    // Soll 0 außerhalb des Blicks; ein Eintrag, der zeichnet (`lebt`), steht im Blick.
    {
        name: "voxelChunks",
        karte: (r) => r.state.voxelChunks,
        zelle: (r) => r._voxelChunkConfig(0).span,
        schranke:
            "der Abschied des Bodens (`_pruneDistantVoxelChunks`: Ring + 1 um den Spieler, der Ring um den Vorlauf)",
        zaehlen: true,
    },
    // die Leiber, deren Glieder Felder halten, und die geparkten (`_weltLeibTakt` folgt ihrem Körper: ein Leib ohne Eltern fällt)
    ...["leibHalter", "leibFern"].map((n) => ({
        name: n,
        karte: (r) => r.state.weltMarch && r.state.weltMarch[n],
        zelle: 1,
        lage: (cr) => (cr && cr.position ? [Math.floor(cr.position.x), Math.floor(cr.position.z)] : null),
        reichweite: (r) => AnazhRealm._leibReichweite(r),
        // es lebt, wer zeichnet — und der Leichnam bis zu seiner Frist (`_tickLeichname`: das Fleisch des Aases, eine Tat;
        // Radeon, Runde reise: einer 4,5 km fern, gefallen auf dem Weg)
        lebt: (r, cr) => (cr.visible !== false && cr.userData._kzFern !== -1) || (r.state.leichname || []).includes(cr),
        schranke:
            "sein Körper (`removeCreature`; die Zeichnung `_bestandVerkoerpern` nimmt ihn außer Blick, jenseits seines Pixel-Horizonts auch im Kegel)",
        zaehlen: true,
    })),
    // DIE GEDÄCHTNISSE DES STANDS: Taten und ihr Zerfall, nie aus der Saat neu
    {
        name: "lifeField",
        karte: (r) => r.state.lifeField,
        zelle: () => AnazhRealm.LIFE_FIELD.cell,
        bestand: "das Leben, das Geburt, Pflege und Fraß deponieren (Taten) — es zerfällt, `_feldTod` räumt das Tote",
    },
    {
        name: "emotionField",
        karte: (r) => r.state.emotionField,
        zelle: () => AnazhRealm.LIFE_FIELD.cell,
        bestand: "der Abdruck der Gefühle einer Tat — er zerfällt, `_feldTod` räumt das Tote",
    },
    {
        name: "_lebenStand",
        karte: (r) => r._lebenStand,
        zelle: () => AnazhRealm.LIFE_FIELD.cell,
        bestand: "die gemalte Stufe des Lebens je Zelle — sie folgt dem Zerfall des Lebens bis Stufe 0",
    },
]);
// die Reichweite der Form des Winds (`_windFormMerk`): der Horizont der Streu — ihr Schreiber (`_windForm`) merkt nur darin, ihr
// Räumer räumt bis dahin; ein Leser jenseits fragt dieselbe Funktion ohne Merker
AnazhRealm._windFormReichweite = (r) => r._streuReichweite();
AnazhRealm._hydroKachelZelle = () => ({
    m: AnazhRealm.HYDROSPHERE.regionSize,
    ab: -AnazhRealm.HYDROSPHERE.regionSize / 2,
});
// DIE REICHWEITE DER TRITTE (m um den Spieler, Kasten; Leser und Schreiber ist `_tritt`, der Schreiber hält sie auch:
// `_trittDerLeiber`): der Saum (Ring + 2 Chunks) und, solange ein Ort lebt, nearM × `BEWOHNER.fernFaktor` (so fern lebt er,
// `_tickBewohner` → `_bewohnerFort`) samt seinem Reich (fachwerk `siedlungsReich`: dort gehen seine Leute). Bis hier hielt das
// Gedächtnis nur den Saum, die Leute eines Orts jenseits traten weiter: Radeon 18.11., Runde b, 142 von 1 274 Einträgen 281–295 m
// fern, je Gang neu geschrieben.
AnazhRealm._trittReichweite = (r) => {
    const { span, ringRadius } = r._voxelChunkConfig();
    let w = (ringRadius + 2) * span;
    const SG = AnazhRealm._siedlungGesetz();
    const B = r._bewohnerSiedlungen;
    if (!SG || !B || !B.size) return w;
    const reich = AnazhRealm.Gesetz("stadt:siedlungsReich");
    const nah = AnazhRealm.AUTO_SETTLEMENT.nearM * AnazhRealm.BEWOHNER.fernFaktor;
    for (const S of B.values())
        if ((S.liste || S.listeWerk) && S.plan && S.plan.slots) w = Math.max(w, nah + reich(SG, S.plan.slots.length));
    return w;
};
// DIE REICHWEITE DER LEIBER (m um den Spieler, Kasten): die Leute eines lebenden Orts (`_trittReichweite`) und die Tiere der
// nahen Regionen (`_bestandNah`: jede Kachel, die der Kreis der halben Seite schneidet — ihr fernster Punkt liegt unter S/2 + S·√2,
// gerundet 2 S); ein Leib jenseits steht nur, solange er zeichnet
AnazhRealm._leibReichweite = (r) => Math.max(AnazhRealm._trittReichweite(r), 2 * r._bestandSeite());
// die Zelle der Siedlung und die Reichweite ihrer Leser: das Reich (ORT_REICH_ZELLEN) und die Probe-Ringe des Wirts, zwei Zellen
// Saum, nie unter dem Horizont der Streu (ohne Gesetz kein Dorf: 256 m, das Maß der Schublade)
AnazhRealm._siedlungZelleM = () => (AnazhRealm._siedlungGesetz() || { cellM: 256 }).cellM;
// die Kante des Blocks der obersten Rang-Stufe (m; fachwerk SIEDLUNG.rang: der Sieger je Block)
AnazhRealm._siedlungRangM = () => {
    const G = AnazhRealm._siedlungGesetz();
    const rang = (G && G.rang) || [];
    return rang.length ? rang[rang.length - 1].zellen * G.cellM : 0;
};
AnazhRealm._siedlungReichweite = (r) =>
    Math.max(
        r._streuReichweite(),
        (Math.max(AnazhRealm.ORT_REICH_ZELLEN, ...AnazhRealm.AUTO_SETTLEMENT.siteProbeR) + 2) *
            AnazhRealm._siedlungZelleM()
    );
// DIE LAGE EINES ZELL-SCHLÜSSELS „[schicht:]i,j[,…]“ → [i, j, schicht] oder null (kein Zell-Schlüssel, etwa „start“)
AnazhRealm._zellLage = (k) => {
    if (typeof k !== "string") return null;
    const a = k.indexOf(":") + 1;
    const b = k.indexOf(",", a);
    if (b < 0) return null;
    const c = k.indexOf(",", b + 1);
    const i = +k.slice(a, b);
    const j = +k.slice(b + 1, c < 0 ? k.length : c);
    return Number.isFinite(i) && Number.isFinite(j) && k.slice(a, b) !== ""
        ? [i, j, k.slice(0, Math.max(0, a - 1))]
        : null;
};
// DIE LAGE EINES ZAHL-SCHLÜSSELS i·B + j (|j| < B/2) → [i, j]
AnazhRealm._zellZahl = (n, B) => {
    if (typeof n !== "number" || !Number.isFinite(n)) return null;
    const i = Math.round(n / B);
    return [i, n - i * B];
};
// DER GANG DES REGISTERS (`_zellGedaechtnisGeht`): auch ohne Abschied und Chunk-Wechsel räumt es, sobald die Tafel um mehr als
// `zuwachs` Einträge wuchs, und `nachMs` nach dem letzten Gang, wenn sie sich seitdem überhaupt änderte (ein ferner Schreiber: die
// Tiere eines verlassenen Orts treten, bis sie gehen — Radeon 17.11.: 155 Tritte 1,7 km fern nach der Rückkehr, `creature` über
// `_tickTritt`).
// `jeTakt`: so viele Schlüssel liest ein Gang je Takt höchstens — die Kosten des Takts hängen an diesem Maß, nie an der Zahl der
// Gedächtnisse oder ihrer Einträge (ein Gang über ~15 000 Einträge geht in ~30 Takten).
AnazhRealm.ZELL_RAEUMEN = Object.freeze({ zuwachs: 256, nachMs: 2000, jeTakt: 512 });
// DIE NEIGUNG DES RINGS (`_fernNeigungTakt`): `texelM` die Kante eines Texels der Karte (die Schicht der Kronen-Karte, ihr Raster
// 512² → ±8 km, die Schale 2 ganz; die Station ferne.K4 misst die Neigung des Gesetzes über 50 m, die Karte über 62,5 m), neu nach
// `nachM` Wanderung des Ankers, das Gitter in Aufträgen à `zeilenJeAuftrag` Zeilen (514² Rufe des Gesetzes, 2,25 µs je Ruf:
// 0,6 s im Feld-Faden); 0,5 MB auf der GPU (rg8).
AnazhRealm.FERN_NEIGUNG = Object.freeze({ texelM: 31.25, nachM: 1000, zeilenJeAuftrag: 32 });
// DIE KAMM-KRONE (ferne.K3, `_kammKroneTakt`): der Umriss gilt dem Auge der Kamera (B5, `_fernAugeY`, neu gefragt, wenn es um
// ein Quantum des Ankers steigt oder sinkt — bis B5 vier feste Augen 2/25/60/120 m: ein Baum trug, wenn er einem von ihnen den Himmel nahm);
// das Band bis `dBis` m (ab dem Karten-Horizont `SCATTER.outerM`, davor zeichnet der Wald selbst); `azN` Azimute im Marsch des
// Kreises in `sektoren` Aufträgen (der Blick zuerst; Radeon-unabhängig gemessen am Gesetz: 76° ≈ 28 s im Faden, node);
// Gesetzes (Faktor `marsch` ab 40 m), die Zone des Kamms ± `tiefeM` längs des Strahls, darin `hMax` die höchste Krone, die den
// Kamm erreichen kann (das Band), `saumM` der Saum unter
// dem Kamm, in dem eine Krone noch zählt (sie schließt die Linie unter der Lücke); `ellipse` Ecken je Umriss; die Saison
// färbt in Stufen von `saisonSchritt` je Kanal (die Saison gerundet, `_kammKroneSaison`).
// DIE STUFE DES DACHS IN DER NAHEN KARTE (B6, m je Wert eines Bytes der Schicht 4: 0 … 63,75 m, die höchste Wipfel-Höhe der Tafel
// steht darunter) — der Fern-Faden schreibt, der Boden-Stoff liest sie (`_fernDachLift`).
AnazhRealm.FERN_DACH_STUFE = 0.25;
AnazhRealm.KAMM_KRONE = Object.freeze({
    dBis: 6000,
    azN: 1024,
    marsch: 1.05,
    hMax: 45,
    tiefeM: 48,
    saumM: 2,
    ellipse: 8,
    sektoren: 8,
    saisonSchritt: 0.01,
});
// DIE INNERE KANTE DES DACHS (A16b; rein): das Dach der Krone beginnt am Saum des Laub-Rands (laubR − saum) — liegt näher eine
// Zelle des Walds, deren Plan noch reist (dMin, ihr naher Rand), rückt die Kante bis vor sie (dMin − saum, voll gedeckt ab dMin),
// nie in den Nahring (rNah): die ferne Zelle trägt im ersten Bild ihre Krone als Fläche derselben Deckung, die volle Pflanzung
// hält nur der Nahring. Impostor-LOD der Kronen (Epic World Partition 2021: HLOD-Proxy, bis die Zelle streamt; Cerny 2019 15 s -> 0,8 s)
AnazhRealm.fernDachInnen = (laubR, saum, rNah, dMin) => Math.min(laubR - saum, Math.max(rNah, dMin - saum));
// DER NERV DES DACHS (rein, O(1)): jede offene Zelle jenseits von Nahring und Saum liegt im vollen Dach (waldR + saum ≤ dMin)
AnazhRealm.fernDachDecktOffen = (waldR, saum, rNah, dMin) => !(dMin >= rNah + saum && waldR + saum > dMin + 1e-6);
{
    const D = AnazhRealm.fernDachInnen;
    const N = AnazhRealm.fernDachDecktOffen;
    const fehl = [];
    if (D(256, 32, 150, Infinity) !== 224) fehl.push("ohne offene Zelle steht das Dach nicht am Saum des Laub-Rands");
    if (D(256, 32, 150, 200) !== 168 || !N(168, 32, 150, 200))
        fehl.push("die ferne offene Zelle liegt nicht im vollen Dach");
    if (D(256, 32, 150, 160) !== 150) fehl.push("das Dach rückt in den Nahring");
    if (N(224, 32, 150, 200)) fehl.push("der Nerv des Dachs schweigt, wenn die Kante die ferne Zelle übergeht");
    if (fehl.length) throw new Error(`fernDachInnen Selbsttest: ${fehl.join(" · ")}`);
}
// DER NERV DES EINEN GUSSES (A162; rein, O(1)): das Feld der Krone gießt nur, wenn um die Mitte seines Gangs in der Sicht der
// Krone (sichtM) keine bestellte Zelle des Plans mehr offen ist (offenM ≥ sichtM) — sonst kommt der Wald der Ankunft Lieferung um
// Lieferung. van Muijden 2017 (GDC, Horizon Zero Dawn): die Vegetation einer Kachel steht in EINEM Durchgang, ≈ 250 µs je Bild
AnazhRealm.kronenGussHaelt = (offenM, sichtM) => offenM >= sichtM;
{
    const H = AnazhRealm.kronenGussHaelt;
    const fehl = [];
    if (!H(Infinity, 384)) fehl.push("ohne offene Zelle feuert der Nerv des Gusses");
    if (H(200, 384)) fehl.push("der Nerv des Gusses schweigt bei der Mutante „offene Zelle in 200 m“");
    if (fehl.length) throw new Error(`kronenGussHaelt Selbsttest: ${fehl.join(" · ")}`);
}
// DER NERV DER UMKEHR (A162; rein, O(1)): kehren Chunks in einem Ruf in den Saum zurück, geht höchstens EINER zu Ende, dessen
// Abschied begann — die Raten fallen Chunk um Chunk, jeder unberührte bleibt stehen. Untold Engine (Tile Streaming, Doku 2025):
// eine Kachel mit anstehendem Abbau, die binnen 3,0 s in den Radius zurückkehrt, bleibt ohne Unterbrechung geladen
AnazhRealm.saatKehrtHaelt = (begonnen) => begonnen <= 1;
{
    const H = AnazhRealm.saatKehrtHaelt;
    const fehl = [];
    if (!H(0) || !H(1)) fehl.push("der Nerv der Umkehr feuert bei einem begonnenen Abschied");
    if (H(9)) fehl.push("der Nerv der Umkehr schweigt bei der Mutante „9 begonnene Abschiede“");
    if (fehl.length) throw new Error(`saatKehrtHaelt Selbsttest: ${fehl.join(" · ")}`);
}
// DER NERV DER STEHENDEN FORM (A154; rein, O(1)): eine Form-Schale, die über einen Re-Anker oder Sprung stehen bleibt
// (`formSteht`), zeigt sich nur mit ihren Höhen — erster, mittlerer und letzter Punkt tragen ein Gesetz (endlich, nicht der
// leere Wert 0 der frischen Gedächtnisse). "" oder der Grund. Losasso & Hoppe 2004: ein Level wird erst sichtbar, wenn es steht
AnazhRealm.fernFormTraegtGrund = (law, von, bis) => {
    if (!(bis > von)) return "";
    for (const g of [von, (von + bis) >> 1, bis - 1])
        if (!(Number.isFinite(law[g]) && law[g] !== 0))
            return `Punkt ${g - von} von ${bis - von} ohne Höhe (${law[g]})`;
    return "";
};
{
    const T = AnazhRealm.fernFormTraegtGrund;
    const voll = new Float64Array(10).fill(1941),
        leer = Float64Array.from(voll).fill(0, 6);
    const fehl = [];
    if (T(voll, 4, 10)) fehl.push("die gefüllte Form meldet einen Bruch");
    if (!T(leer, 4, 10)) fehl.push("der Nerv schweigt an einer Form, deren Punkte keine Höhe tragen");
    if (T(leer, 4, 4)) fehl.push("ein Ring ohne Form meldet einen Bruch");
    if (fehl.length) throw new Error(`fernFormTraegtGrund Selbsttest: ${fehl.join(" · ")}`);
}
// DIE GRENZE DES FADENS (rein, O(1)): hebt der neue Träger der Gezeit den höchsten Hub über den des alten (gelaende-core
// `gezeitHoch` des Faktors der Bucht; ohne Faktor das offene Meer, A = 1 — wie `gezeitGrenzeK`), legt seine Ebbe Punkte frei,
// die der Fern-Faden unter dem alten als immer nass ohne Teile ließ. Garrett 1972: die Bucht hebt den Hub bis auf 16 m
AnazhRealm.fernRingHubWaechst = (alt, neu, hoch = globalThis.__gelaendeCore.gezeitHoch) => {
    if (!alt || !neu || alt === neu) return false;
    const f = (g) => (g.faktor > 0 ? g.faktor : 1);
    return hoch(f(neu)) > hoch(f(alt));
};
{
    const T = AnazhRealm.fernRingHubWaechst;
    const hoch = (f) => 2.2 * f;
    const fehl = [];
    if (!T({ faktor: 1 }, { faktor: 1.33 }, hoch))
        fehl.push("die Bucht hebt den Hub, der Ring bestellt sich nicht neu");
    if (T({ faktor: 1.33 }, { faktor: 1 }, hoch)) fehl.push("ein kleinerer Hub wirft das gültige Gedächtnis weg");
    if (T(undefined, { faktor: 1.33 }, hoch)) fehl.push("der erste Träger bestellt den Ring neu");
    if (T({ faktor: 0 }, { faktor: 1 }, hoch)) fehl.push("ohne Faktor gilt nicht das offene Meer");
    if (fehl.length) throw new Error(`fernRingHubWaechst Selbsttest: ${fehl.join(" · ")}`);
}
AnazhRealm._wasserHubM = function () {
    const W = AnazhRealm.WASSER_WELLE;
    const duenung = 0.5 * (W.duenung[0] + W.duenung[1] + W.duenung[2]);
    const kraeusel = W.kraeusel * Math.max(1 + W.oktave - W.mitte, W.mitte) * W.kraeuselDecke;
    // der Wind des Gesetzes skaliert die Dünung (Amplitude × (w0 + w1 · Wind), Wind 0 ruhig … 1 Sturm), sein Treiber das
    // Kräuseln (t0 · Strömung + t1 · Wind, A12): die Decke ist der volle Strom im Sturm
    const WG =
        AnazhRealm.Gesetz("terrain:WASSER_GESETZ", null) || AnazhRealm._kernPflichtBruch("terrain:WASSER_GESETZ");
    return duenung * (WG.wind[0] + WG.wind[1]) + kraeusel * (W.treiber[0] + W.treiber[1]);
};
