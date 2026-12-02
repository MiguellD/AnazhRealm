// kreatur-mensch.cjs — DIE PROBEN DES MENSCHEN der Kreatur-Proben (mensch.K1–K5: `bewohner`, `begegnung`): ihre Bühnen, ihr Urteil,
// ihre Täter. Geteilt nach Domäne (12.11., w28-stadt-grammatik: scripts/lib/kreatur-proben.cjs trug 4003 Zeilen, die Datei-Decke
// ist 4000) — wie die Lebens-Proben in scripts/diag-kreatur-leben.cjs. Die Bühnen stehen an der Marke MENSCH_BUEHNEN im Leib von
// `kreaturProben`: r, s, A, T, opts, taeter, ort, buehne, decke, startDorf, wer, angekommen, leute, uhrAuf, stehtUm und jeder Helfer
// der Proben sind dort im Gültigkeitsbereich — keine zweite Liste.
"use strict";
async function menschBuehnen() {
    // ── bewohner (mensch.K1–K3): das Start-Dorf wächst, bis jeder Bewohner seinen Leib trägt (je Haus `leuteVon`), am
    // Dorfplatz die Menschen im Blick; DER TAG mit der Uhr des Spiels: Soll-Orte, Schmiede, Sprung-Wand, Wege, Wiederkehr.
    await buehne("bewohner", async (restore) => {
        const W = window;
        // Täter (Selbsttest): alle in EINEM Lauf (`EIN_LAUF`), je einer an seinem Ort im Lauf — vor dem Tag gezählt und
        // zurück, im Tag an seiner Messung, nach ihm je ein Fenster mit eigenem Messer (`sicht`: das Urteil je Täter)
        const [hat, sicht] = [(t) => [].concat(taeter).includes(t), {}];
        const FC = globalThis.__fachwerkCore;
        const q3 = (v) => Math.round(v * 1000) / 1000;
        const [DT, tagS] = [0.1, s.dayLengthMinutes * 60];
        const takte = Math.round((0.1 / 24) * tagS * 10);
        const nahR = A.BEWOHNER.nahM + A.BEWOHNER.nahHystM;
        // ── DIE WEGE (mensch.K3): je Takt jeder draußen als Spieler-Kapsel gegen das Blocker-Netz (die Box nennt den Bau), ins
        // Haus nur durch die Tür, die Gangzeit auf Wegen (`_aufWeg`), die Wege je Tag und der Weg je Leib, der Sprung > 2 m im
        // Nahbereich (mensch.K2) — Staffel 2: der Steckenbleiber (ein Ziel, nicht dort — draußen 1,5 m, ins Haus erst drinnen,
        // drinnen wartet er an der Tür —, und weniger als 1 m in 5 Spielminuten) und die Berührung zweier Kapseln draußen (je
        // Paar, das sich berührte); EIN Messer je Siedlung (`wegeMesser`), dasselbe im Start-Dorf und in der Stadt
        const RW = A.PLAYER_WALL_RADIUS;
        const nameVon = (e) => `${e.type} #${e.seed >>> 0}`;
        const kernVon = (e) => (e?.tuer && e.tuer.W > 1.5 && e.tuer.D > 1.5 ? e.tuer : null);
        const hausLage = (e, x, z) => {
            const [c, sn, k] = [Math.cos(e.rotationY || 0), Math.sin(e.rotationY || 0), e.scale > 0 ? e.scale : 1];
            const [dx, dz] = [x - e.position.x, z - e.position.z];
            return { x: (dx * c - dz * sn) / k, z: (dx * sn + dz * c) / k };
        };
        const durchTuer = (e, ax, az, ex, ez) => {
            const [t, p, q] = [kernVon(e), hausLage(e, ax, az), hausLage(e, ex, ez)];
            return [[t.z, t.x, t.w], t.hinten ? [-t.z, t.hinten.x, t.hinten.w] : []].some(([zF, xT, wT]) => {
                const [u, v] = [p.z - zF, q.z - zF];
                if (!(wT > 0) || (u * v > 0 && Math.abs(u) > 1e-3 && Math.abs(v) > 1e-3)) return false;
                const k = Math.abs(u - v) > 1e-9 ? Math.max(0, Math.min(1, u / (u - v))) : 1;
                return Math.abs(p.x + (q.x - p.x) * k - xT) <= wT / 2 + 0.05;
            });
        };
        // DIE ZEILE OHNE WEG (krieg-lage, „die Frage meldet keinen Bruch“): wer weder einen Anschluss an das Netz noch einen Ausweg
        // hat, meldet EINE Bruch-Zeile je Bewohner und Ort (`_bewohnerStrecke`) — gezählt im Buch des EINEN Melders (`_bruchBuch`,
        // dienst `_bruchMelden`), nie aus der Konsole: was seit `buch0` neu kam oder wiederkehrte (der Stand des Buchs vor der
        // Gründung der Stadt, leer für das Start-Dorf — es wächst mit der Seite —, im Fenster eines Täters vor seinem Messer)
        const buchStand = () => new Map([...(r._bruchBuch || [])].map(([t, e]) => [t, e.n]));
        const wegeMesser = (liste, buch0 = buchStand()) => {
            const WG = { wand: new Map(), durch: 0, tuer: 0, falsch: [], geh: 0, aufWeg: 0, sprungN: 0, standN: 0, standUeber: 0, standMax: 0, standWer: "—" }; // prettier-ignore
            const [stecken, beruehr, kandW, wSpur, akten] = [[], [], [], new Map(), []];
            let minute = 0;
            const tage = new Set(); // die Tage der Prozesse, die der Messer sah (`_weltTag`, der Lebenslauf: wer an einem krank war)
            const wann = (b) => `${b.rolle} #${b.heim} um ${(s.timeOfDay * 24).toFixed(2)} Uhr`;
            // DER UMSTAND DES STECKENBLEIBERS (w28-stadt-grammatik): worauf er wartet — die Leiber um ihn (2 m), die Wahl seines
            // Ausweichens (`frist`: steht er, weil keine Richtung frei ist?), die Fahrbahn unter und vor ihm und der nächste Wagen
            // der Stadt (sein Zustand, sein Tempo, wie lange er vor Leibern steht) — nur lesen, nie fragen, was reserviert
            // die Siedlung dieser Leiber: die, deren Liste den ersten trägt (`liste` ist ein Auszug: die Leiber im Bild) — bis hier
            // suchte der Umstand die Liste selbst, fand keine und brach an der ersten Akte (TypeError statt Steckenbleiber)
            const siedlungDer = () => {
                const S = [...(r._bewohnerSiedlungen || new Map()).values()].find((q) => (q.liste || []).includes(liste[0]));
                if (!S) throw new Error("wegeMesser: die Leiber der Probe gehören keiner Siedlung der Welt");
                return S;
            };
            // DER PLAN UM DAS KNÄUEL (25 m um den ersten Steckenbleiber, plan-lokal am Ursprung ox/oz): Wege, Grundrisse, Laternen
            // und die Linien, die die Wagen fahren — das Maß der Enge steht im Plan
            const steckPlan = () => {
                const S = siedlungDer();
                const [mx, mz] = [akten[0].bei[0] - S.ox, akten[0].bei[1] - S.oz];
                const e2 = (v) => Math.round(v * 100) / 100;
                const nah = (q) => q && Math.hypot(q.x - mx, q.z - mz) < 25;
                const VK = S.verkehr;
                return {
                    ox: S.ox,
                    oz: S.oz,
                    roads: (S.plan.roads || []).map((rd, i) => ({ i, w: rd.w, gen: rd.gen, pts: rd.pts.filter(nah).map((q) => [e2(q.x), e2(q.z)]) })).filter((rd) => rd.pts.length), // prettier-ignore
                    slots: S.plan.slots.map((q, i) => ({ i, x: e2(q.x), z: e2(q.z), phi: e2(q.phi || 0), rolle: q.rolle, same: q.seed >>> 0, obb: q.obb && [q.obb.cx, q.obb.cz, q.obb.phi, q.obb.ex, q.obb.ez].map(e2), tuer: q.tuer && [q.tuer.x, q.tuer.z, q.tuer.W, q.tuer.D].map(e2) })).filter(nah), // prettier-ignore
                    laternen: (S.plan.laternen || []).filter(nah).map((q) => [e2(q.x), e2(q.z), q.wand ? 1 : 0]),
                    wagen: VK ? VK.wagen.length : null,
                    strecken: VK ? (VK.strecken || []).map((s2, i) => ({ i, fahrbar: s2.fahrbar, spur: (s2.spur || []).map((l) => (l || []).filter((q) => nah(q) || nah({ x: q.x - S.ox, z: q.z - S.oz })).map((q) => [e2(q.x), e2(q.z)])) })).filter((s2) => s2.spur.some((l) => l.length)) : null, // prettier-ignore
                    streckeForm: VK && VK.strecken[0] ? Object.keys(VK.strecken[0]) : null,
                    spur: [-4, -3.5, -3, -2.5, -2, 2, 2.5, 3, 3.5, 4].map((d) => [d, VK ? !!r._verkehrAufSpur(S, akten[0].bei[0], akten[0].bei[1] + d, 0) : null]),
                };
            };
            const umstand = (b, x, z) => {
                const S = siedlungDer();
                const nb = liste.filter((o) => o !== b && !o.drinnen && o.leib && ab(o.leib.position, { x, z }) < 2).length;
                const c = b.frist && b.frist.c;
                const W = ((S && S.verkehr && S.verkehr.wagen) || [])
                    .filter((w) => w.entry && w.entry.position)
                    .map((w) => [ab(w.entry.position, { x, z }), w])
                    .sort((u, v) => u[0] - v[0])[0];
                // DIE AKTE DES KNÄUELS (die ersten drei): sein Weg um den nächsten Punkt, die Leiber bis 3 m (Lage, Tempo, Ziel, Weg,
                // Wahl, ob einer ihm Platz macht) und die Bauten bis 3 m — wer steht vor wem?
                if (akten.length < 3) {
                    const e1 = (v) => Math.round(v * 10) / 10;
                    const kurz = (o) => ({
                        wer: `${o.rolle} #${o.heim}`,
                        bei: [e1(o.leib.position.x), e1(o.leib.position.z)],
                        v: [e1(o.vx || 0), e1(o.vz || 0)],
                        ziel: o.ziel ? [e1(o.ziel.x), e1(o.ziel.z)] : null,
                        weg: o.weg ? `${o.wi}/${o.weg.length}` : null,
                        vor: o.weg && o.weg[o.wi] ? [e1(o.weg[o.wi].x), e1(o.weg[o.wi].z), o.weg[o.wi]._um ? "um" : ""] : null,
                        da: !!o.da,
                        platz: !!o.platz,
                        wahl: o.frist && o.frist.c ? [e1(o.frist.c.vx), e1(o.frist.c.vz)] : null,
                        rueck: e1(o.rueck || 0),
                    });
                    const bau = [];
                    r._blockerNahe(x, z, 3, -Infinity, bau);
                    akten.push({
                        ...kurz(b),
                        wegUm: b.weg ? b.weg.slice(Math.max(0, b.wi - 2), b.wi + 3).map((q) => [e1(q.x), e1(q.z), q._um ? "um" : ""]) : null,
                        linie: b.linie ? [e1(b.linie.x), e1(b.linie.z)] : null,
                        um: liste.filter((o) => o !== b && !o.drinnen && o.leib && ab(o.leib.position, { x, z }) < 3).map(kurz),
                        bau: bau.map((e) => `${nameVon(e)} ${Math.sqrt(Math.min(...(e.blockerAABBs || []).map((q) => r._boxAbstand2(q, x, z)))).toFixed(1)} m`),
                        // DAS TASTEN (die Wand-Frage seines Ausweichens, `_bewohnerAusweichen`): das Bein von hier zum nächsten Punkt und
                        // zur Linie seines Tags, und je Schritt-Weite zwölf Richtungen ab der Richtung zum Punkt — „p" der Schritt
                        // schneidet eine Wand, „q" das Bein von dort zum Punkt, „." beide frei
                        tast: (() => {
                            const q = b.weg && b.weg[b.wi];
                            if (!q) return null;
                            const P = () => ({ x, z });
                            const e = r._bewohnerLinie(b, x, z);
                            const a0 = Math.atan2(q.z - z, q.x - x);
                            const je = (s) => Array.from({ length: 12 }, (_, i) => { const n = () => ({ x: x + Math.cos(a0 + (i * Math.PI) / 6) * s, z: z + Math.sin(a0 + (i * Math.PI) / 6) * s }); return r._bewohnerWand(P(), n()) ? "p" : r._bewohnerWand(n(), { x: q.x, z: q.z }) ? "q" : "."; }).join(""); // prettier-ignore
                            // wer auf dem Bein zum Punkt steht (vor ihm, näher als zwei Kapseln quer — `_bewohnerUm`), bis 8 m
                            const [hl, K2] = [Math.hypot(q.x - x, q.z - z), 2 * RW + 0.01];
                            const aufBein = liste.filter((o) => o !== b && !o.drinnen && o.leib && !o.weg).map((o) => { const [rx, rz] = [o.leib.position.x - x, o.leib.position.z - z]; return { wer: `${o.rolle} #${o.heim}`, vor: e1(((rx * (q.x - x) + rz * (q.z - z)) / hl)), quer: e1((rz * (q.x - x) - rx * (q.z - z)) / hl), platz: !!o.platz, amSteuer: !!o.amSteuer, wagen: o.wagen != null }; }).filter((c) => c.vor > 0 && c.vor < Math.min(hl, 8) && Math.abs(c.quer) < K2); // prettier-ignore
                            return { aufBein, frist: b.frist ? { weg: !!b.frist.weg, bis: e1(b.frist.bis - b.uhr) } : null, zumPunkt: !!r._bewohnerWand(P(), { x: q.x, z: q.z }), linie: [e1(e.x), e1(e.z)], zurLinie: !!r._bewohnerWand(P(), { x: e.x, z: e.z }), tempo: e1(b.tempo), je002: je(0.02), je013: je(0.13), je05: je(0.5), je1: je(1) }; // prettier-ignore
                        })(),
                    });
                }
                return (
                    ` · ${nb} Leiber um ihn` +
                    (c ? `, Wahl ${c.vx.toFixed(2)}/${c.vz.toFixed(2)}` : "") +
                    (b.weg ? `, Weg ${b.wi}/${b.weg.length}` : ", ohne Weg") +
                    (S && S.verkehr ? `, Fahrbahn ${!!r._verkehrAufSpur(S, x, z, 0)}` : ", kein Verkehr") +
                    (W ? `, Wagen ${W[1].typ} ${W[1].zustand} ${W[0].toFixed(1)} m v ${((W[1].entry._fahr || {}).vlong || 0).toFixed(1)} leibS ${(W[1].leibS || 0).toFixed(0)}` : "") // prettier-ignore
                );
            };
            const messen = (dt) => {
                minute += (dt / tagS) * 1440;
                tage.add(Math.floor(r._weltTag()));
                const draus = liste.filter((b) => !b.drinnen).map((b) => b.leib.position);
                for (const b of liste) {
                    const P = b.leib.position;
                    const { x, z } = P;
                    const innen0 = b.drinnen ? b.orte.tuer.haus : null;
                    const sp =
                        wSpur.get(b) ||
                        wSpur
                            .set(b, { x, z, innen: innen0, ziel: b.ziel, akt: b.akt, n: new Set(), gesamt: 0, ax: x, az: z })
                            .get(b);
                    const d = ab(P, sp);
                    sp.gesamt += d;
                    if (d > 2 && Math.min(ab(sp, pm), ab(P, pm)) < nahR) WG.sprungN++;
                    // die Bauten um den Leib (Tür und Wand) fragt nur, wer draußen ist (Lehre 25), und er fragt, was die Kapsel des
                    // Spielers fragt: die Nachbarschaft ihres Radius (`_blockerNahe`, die Hülle jedes Baus, wie `_stepCharacterStructures`)
                    // — bis w4-stationen-schnell-a jeden Platz 4 m um ihn (`_blockerUmPlatz`), am Start-Dorf 25,3 s Messer je Tag statt 5,5
                    kandW.length = 0;
                    if (!b.drinnen) r._blockerNahe(x, z, RW + 1e-6, -Infinity, kandW);
                    let innen = innen0;
                    for (const e of kandW) {
                        const [t, l] = [kernVon(e), hausLage(e, x, z)];
                        if (t && Math.abs(l.x) < t.W / 2 - 1e-3 && Math.abs(l.z) < t.D / 2 - 1e-3) innen = e;
                    }
                    for (const e of innen === sp.innen ? [] : [sp.innen, innen].filter(Boolean)) {
                        WG.durch++;
                        if (durchTuer(e, sp.x, sp.z, x, z)) WG.tuer++;
                        // der Gang durch die Wand beim Ort (tages-gesetz 2): Uhr, Richtung, von wo nach wo — in der Welt und im Haus
                        // (`hausLage`: x quer zur Front, z von der Mitte zur Front) —, ob er drinnen steht; bis hier nur Rolle und Haus
                        else {
                            const [f1, hl] = [(v) => v.toFixed(1), (px, pz) => { const l = hausLage(e, px, pz); return `${l.x.toFixed(1)}/${l.z.toFixed(1)}`; }]; // prettier-ignore
                            WG.falsch.push(`${wann(b)} an ${nameVon(e)} ${innen === e ? "hinein" : "hinaus"} von ${f1(sp.x)}/${f1(sp.z)} nach ${f1(x)}/${f1(z)} (im Haus ${hl(sp.x, sp.z)} → ${hl(x, z)}${b.drinnen ? ", drinnen" : ""}; Ziel ${b.ziel ? `${Object.keys(b.orte).find((k) => b.orte[k] === b.ziel) || "—"} ${f1(b.ziel.x)}/${f1(b.ziel.z)}, ${f1(ab(b.ziel, b.orte.tuer))} m von seiner Tür` : "keins"}, Akt ${b.akt}, drinnen soll ${!!b.drinnenSoll}, ${f1(ab(P, b.orte.tuer))} m von seiner Tür, steht an ${Object.entries(b.orte).filter(([, v]) => v && Number.isFinite(v.x) && ab(v, P) < 2).map(([k]) => k).join("+") || "keinem seiner Orte"})`); // prettier-ignore
                        }
                    }
                    // (die Höhe des Leibs ist die seines Genoms, 8 Kopf-Einheiten `kh` — die Höhe seiner Gestalt × `groesse`; bis
                    // generationen-band las die Linse 1,7 m × `groesse`, die Höhe eines Erwachsenen: das Kind, 1,22 × seine
                    // Gestalt von 8 J, stieß als 2,07 m großer Leib in jeder Tür an den Sturz 1,96 m über der Sohle)
                    const fuss = P.y - A.PLAYER_FOOT_OFFSET * (b.groesse || 1);
                    const imLeib = (box) =>
                        box.topY > fuss + A.PLAYER_STEP_UP && box.botY < fuss + 8 * b.genom.kh;
                    const wand = kandW.find((e) =>
                        (e.blockerAABBs || []).some((q) => imLeib(q) && r._boxAbstand2(q, x, z) < RW * RW)
                    );
                    if (wand) WG.wand.set(nameVon(wand), (WG.wand.get(nameVon(wand)) || 0) + 1);
                    // DER STAND NACH DEM GANG (w28-stand-hoehe): wer eben ging und jetzt steht, steht mit der Sohle auf dem Boden
                    // seines Punkts — das Gesetz der Geburt (`_bewohnerStellen`: an der Tür ihre Stufe über der Säule, sonst der
                    // gezeichnete Boden um sie), einmal je Halt gelesen. Bis dahin trug der Stehende den Grund des letzten halben Meters.
                    // Zwei Sohlen, ein Glied (bewohner-sohle): die des Gesetzes (`b.sohleG`, an ihr urteilen Wand, Stufe und Wiederkehr
                    // des nächsten Schritts; stellte ein anderer den Leib, gilt seine Lage wie im Schritt) auf der Stufe der Säule, und die
                    // gezeichnete auf dem Boden um sie (`_bewohnerGrund`) — der Stand-Leser der Sicht deckt den Grund des Rasters im Bild
                    // zu, das Gesetz trägt ihn weiter (Selbsttest bewohner-grund an Kopf 2: 0 mm, die Linse blind für ihre Klasse).
                    const geht = !!b.weg && !b.drinnen;
                    if (sp.ging && !geht && !b.drinnen && !b.amSteuer) {
                        const h0 = r._koerperBodenUnter(x, NaN, z);
                        const t0 = Number.isFinite(h0) ? r._bewohnerTritt(x, z, h0, h0) : NaN;
                        const sG = b.sohleY === P.y && Number.isFinite(b.sohleG) ? b.sohleG : fuss;
                        const [abG, abB] = Number.isFinite(h0) ? [Math.abs(sG - t0), Math.abs(fuss - r._bewohnerGrund(x, z, h0, t0))] : [0, 0]; // prettier-ignore
                        const ab0 = Math.max(abG, abB);
                        WG.standN++;
                        if (ab0 > 0.01) WG.standUeber++;
                        if (ab0 > WG.standMax) [WG.standMax, WG.standWer] = [ab0, `${wann(b)}, ${abG >= abB ? "Gesetz" : "Bild"}`];
                    }
                    sp.ging = geht;
                    if (b.weg && !b.drinnen && d > 0) {
                        WG.geh++;
                        if (r._aufWeg(x, z, 0)) WG.aufWeg++;
                    }
                    // DER WEG DES TAGS: jede Wende seines Plans zwischen zwei Orten ≥ `gangM` (der Gang der Tafel, mit dem
                    // der Wirt die Orte eines Menschen stellt), einmal je Stunde der Wende (`tagAb`, `_bewohnerZiel`, gleich ab
                    // wo gesucht) — der Tag misst ≥ 24 Spielstunden, die Wende an seinem Rand zählt einmal; Beiseitetreten
                    // (`_bewohnerPlatz`), der Weg zurück und der gerückte Stand wechseln kein Ziel
                    // (die Runde der Wache ist Weg IM Werk — koerper TAGES_GESETZ.zeitArt streife „arbeit“, HETUS 2008: „travel
                    // during main job“ —: der Schritt vom Posten in die Runde, von Punkt zu Punkt und zurück wechselt kein Ziel des
                    // Tags; der Gang von daheim zum ersten Punkt bleibt ein Weg, rollen-des-tages; ebenso der Gang über den Markt —
                    // die Runde des Einkaufs, koerper `tagesKette`: Einkauf auf Einkauf — ist EIN Weg: Weißwasser zählt Geschäfte JE Weg)
                    const runde = b.akt === "streife" ? sp.akt === "streife" || sp.akt === "arbeit" : (sp.akt === "streife" && b.akt === "arbeit") || (b.akt === "einkauf" && sp.akt === "einkauf"); // prettier-ignore
                    if (b.ziel !== sp.ziel && !runde && ab(sp.ziel, b.ziel) >= A.BEWOHNER.gangM) sp.n.add(((b.tagAb + 24) % 24).toFixed(4)); // prettier-ignore
                    [sp.ziel, sp.akt] = [b.ziel, b.akt];
                    // (am Steuer gehört der Leib dem Wagen: ob er steckt, urteilt der Verkehr — gate:fahr-leben VK `fest`)
                    const da =
                        b.amSteuer || (b.drinnen ? !b.hinaus : !b.ziel || (!b.drinnenSoll && ab(P, b.ziel) < 1.5));
                    if (da || Math.hypot(x - sp.ax, z - sp.az) >= 1) Object.assign(sp, { ax: x, az: z, seit: minute });
                    // der Steckenbleiber beim Ort (w28-stadt-grammatik): wo er steht, wohin er will und an welchem Bau — bis hier nannte
                    // die Zeile nur Rolle, Haus und Stunde, der Täter (eine Gasse ohne Anschluss, eine Tür an der Wand) blieb zu suchen
                    else if (minute - sp.seit >= 5 && !sp.steckt)
                        stecken.push(
                            `${wann(b)} bei ${x.toFixed(1)}/${z.toFixed(1)}${b.drinnen ? " drinnen" : ""}` +
                                (b.ziel ? ` → ${b.ziel.x.toFixed(1)}/${b.ziel.z.toFixed(1)} (${ab(P, b.ziel).toFixed(1)} m${b.drinnenSoll ? ", ins Haus" : ""})` : "") +
                                (wand ? ` an ${nameVon(wand)}` : "") +
                                umstand(b, x, z)
                        );
                    // die Berührung: ein anderer Leib draußen näher als zwei Kapseln
                    const nah =
                        !b.drinnen && draus.some((q) => q !== P && Math.abs(q.x - x) < 2 * RW && ab(q, P) < 2 * RW);
                    if (nah && !sp.nah) beruehr.push(wann(b));
                    Object.assign(sp, { x, z, innen, nah, steckt: !da && minute - sp.seit >= 5 });
                }
            };
            // die Zahl: die Wand je Bau, die Tür, die Wege und die Strecke je Leib, Steckenbleiber, Berührung (je die ersten vier)
            const zahl = () => {
                // DER KRANKE GEHT NICHT (mensch.menge.seuche#1, `_bewohnerSoll`): wer an einem Tag der Messung krank war, sitzt daheim —
                // seine Wege und seine Strecke misst das Soll seines Tags (Soll-Orte), nie das Band des Gesunden (4–10 Wege, ≥ 100 m)
                const krankAn = (b) => [...tage].some((t) => r._bewohnerLauf(null, b, "krank", t));
                const je = liste.map((b) => ({ wer: wer(b), krank: krankAn(b), ...wSpur.get(b) }));
                const gesund = je.filter((q) => !q.krank);
                const vier = (n, l) => ({ [n + "N"]: l.length, [n]: l.slice(0, 4) });
                const ohneWeg = [...(r._bruchBuch || [])].filter(([t, e]) => /erreicht keinen Weg frei/.test(t) && e.n > (buch0.get(t) || 0)); // prettier-ignore
                return {
                    ohneWeg: {
                        zeilen: ohneWeg.length,
                        n: ohneWeg.reduce((a, [t, e]) => a + e.n - (buch0.get(t) || 0), 0),
                        wer: ohneWeg.slice(0, 2).map(([t]) => t.replace(/^BEWOHNER: /, "")),
                    },
                    wandN: [...WG.wand.values()].reduce(addiere, 0),
                    wand: [...WG.wand]
                        .sort((a, b) => b[1] - a[1])
                        .slice(0, 4)
                        .map(([n, k]) => `${n}: ${k}`),
                    durch: WG.durch,
                    tuer: WG.tuer,
                    falsch: WG.falsch.slice(0, 4),
                    aufWeg: WG.geh ? q3(WG.aufWeg / WG.geh) : null,
                    sprungN: WG.sprungN,
                    stand: { n: WG.standN, ueber: WG.standUeber, mm: Math.round(WG.standMax * 1000), wer: WG.standWer },
                    wegeMin: Math.min(...gesund.map((q) => q.n.size)),
                    wegeMax: Math.max(...gesund.map((q) => q.n.size)),
                    streckeMin: Math.round(Math.min(...gesund.map((q) => q.gesamt))),
                    ...vier(
                        "ausser",
                        gesund.filter((q) => q.n.size < 4 || q.n.size > 10).map((q) => `${q.wer}: ${q.n.size}`)
                    ),
                    ...vier(
                        "kurz",
                        gesund.filter((q) => !(q.gesamt >= 100)).map((q) => `${q.wer}: ${Math.round(q.gesamt)} m`)
                    ),
                    ...vier("krank", je.filter((q) => q.krank).map((q) => `${q.wer}: ${Math.round(q.gesamt)} m`)),
                    ...vier("stecken", stecken),
                    ...(akten.length ? { steckAkte: akten, steckPlan: steckPlan() } : null),
                    ...vier("beruehr", beruehr),
                };
            };
            return { messen, zahl, wSpur };
        };
        // der Takt mit der Uhr des Spiels (`tickDayNight`) und die Wege seiner Siedlung (`wegeMesser`)
        const takt = (dt, M) => {
            r._uhrSetzen((s.timeOfDay + dt / tagS) % 1, "uhr");
            const t0 = performance.now();
            leute(dt);
            M.messen(dt, performance.now() - t0);
        };
        // DER NAH-RING (mensch.K1 Staffel 2), ein Messer wie `wegeMesser`: Bewohner gesamt, im Nah-Ring (draußen, näher
        // als die Feld-Grenze der Menge `_feldGrenzen(true).ein`: dort trägt ihn der Satz) und davon mit laufendem Gang (die Phase
        // lief in den letzten 10 Takten über 0,2 rad) — gezählt unter der Decke des Täters
        // DIE MENGE (mensch.K4 Staffel 2) im selben Messer, roh — das Urteil fällt in der Station: die 50 Nächsten draußen, je
        // Bewohner [Same, Typ, Höhe, Breite, Tiefe, nah, Farben] (die Matrix seines Satzes und seine eigenen Farben — Haut, Haar,
        // Tracht: die Palette, die Leib, Satz und Feld zeigen), je Typ seine Dials (die Form: Geschlecht, Bau, Schnitt, Alter), die
        // Maße seiner Vorlage in m (in der Ruhe × die Skala seines Rigs) und die Dreiecke seiner Senken (leib, wurf), der Schirm
        // (Bildpunkte je m am Rand der Nah-Wahl), der Takt `_tickBewohner` (Mittel, p95 in ms)
        const ringMesser = (liste, ph = new Map(), k = 0, ms = []) => ({
            messen: (dt, t) => (ms.push(t), ++k === 591 && liste.forEach((b) => ph.set(b, b.walkPhase))),
            zahl: (N = r._feldGrenzen(true).ein) => {
                const nah = liste.filter((b) => !b.drinnen && ab(b.leib.position, pm) < N);
                const gang = nah.filter((b) => Math.abs(wrap(b.walkPhase - ph.get(b))) > 0.2).length;
                return { gesamt: liste.filter((b) => b.leib).length, ring: q3(N), nah: nah.length, nahGang: gang };
            },
            menge: (S) => {
                const M = liste.filter((b) => b.leib && !b.drinnen).sort((a, b) => ab(a.leib.position, pm) - ab(b.leib.position, pm)).slice(0, 50); // prettier-ignore
                // (die Skala der Vorlage liest die Probe am nächsten LEIB-Träger — der Stand trägt keinen Baum, w28-leib-im-ring)
                const T0 = M.find((b) => b.leib.userData._tierBaum);
                if (!T0) throw new Error(`bewohner: die Menge trägt keinen Leib unter den ${M.length} Nächsten`);
                const f = T0.leib.userData._tierBaum.wrap.scale.x;
                ms.sort(aufsteigend);
                // die Dreiecke der Senken des EINEN Satzes der Siedlung (Leib, Wurf) — jeder Typ zeichnet in ihm
                const dreiecke = ["leib", "wurf"].map((k) => S.satz[k].geometry.index.count / 3);
                return {
                    je: M.map((b) => [b.seed, b.gestalt, b.groesse, b.breite, b.tiefe, !!b.nah, b.farben]),
                    // je Typ (die Gestalt der Nah-Wahl, Stufen 0 und 1) seine Dials und der Kasten seiner Grobstufe
                    typ: S.gestalten.map((G) => ({
                        dials: G.dK,
                        mass: new T.Box3().setFromObject(r._ofenMenschTemplate(G.dK, G.f.skin, G.f.hair, 1).root).getSize(new T.Vector3()).multiplyScalar(f).toArray(), // prettier-ignore
                        dreiecke,
                    })),
                    pxM: r._schirm().pxJeM / A.BEWOHNER.nahM,
                    kaskaden: A.SCHATTEN_KASKADE.texelM.length,
                    takt: [q3(ms.reduce(addiere, 0) / ms.length), q3(rang(ms, 0.95))],
                };
            },
        });
        // ── DIE STADT AM MESSORT `ort` des Profi-Bands (spec/profiband/haushalt.json): das Wort des Spielers
        // „dorf <Same> <nH>" an ihrem Anker (`spawnSettlement`), der Spieler am Rand ihres Platzes, bis jeder Bewohner
        // seinen Leib trägt; dann je Täter (Selbsttest) ein Fenster mit seiner Decke: die Uhr springt auf ihre Stunde (jeder
        // steht, wo ihn sein Tag sieht), ihre Takte mit der Uhr des Spiels und ihr Messer.
        // · stadt (mensch.K3 Staffel 2): „dorf <Same> 30" (nH ≥ 27 wie mensch.K1), 5 Uhr, 24 Spielstunden (der Täter: 3),
        //   das Wege-Messer. Täter: wer ausweicht, weicht nie · die EINE Frage an die Wand (`_bewohnerWand`: der Weg, die
        //   Wache, das Ausweichen, die Linie zurück auf das Bein) ist blind
        // · stadt-voll (mensch.K1 Staffel 2, `--ort stadt-voll`): „dorf 7 300" (die Metropole), der Spieler an ihrem
        //   Ursprung am Markt im Gedränge (am Rand des Platzes stehen 81 statt 136 im Nah-Ring), 7 Uhr (der Morgengang über
        //   den Platz), 600 Takte zu 1/60 s, der Nah-Ring. Täter: der Gang steht (`_gaitTick` ohne Tempo und Zeit) · der
        //   Nah-Ring ist leer (die Feld-Grenze 0)
        // DER RAUM DER STÄNDE (mensch.K3 Staffel 2, `_bewohnerStandPruefen`; Stand: wer einen Ursprung trägt): je zwei Stände der
        // Liste liegen ≥ `raumM` auseinander und jeder ≥ `raumM` vom Punkt vor jeder Tür (`orte.vor`: über ihn geht jeder hinein
        // und hinaus), auch die aus der Hülle oder der Spur gerückten — sonst findet, wer Platz machte, seinen Stand nie frei,
        // und wer heimkommt, steht vor dem Stehenden (w28-stadt-grammatik: 3 Steckenbleiber vor wohnhaus #91693)
        const standRaum = (liste) => {
            const staende = [...new Set(liste.flatMap((b) => Object.values(b.orte)))].filter((o) => o?.ur);
            const tueren = [...new Set(liste.map((b) => b.orte.vor))];
            const nah = (p, q) => (ab(p, q) < A.BEWOHNER.raumM - 1e-6 ? [`${q3(p.x)}/${q3(p.z)}${q.ur ? "" : " vor einer Tür"}`] : []); // prettier-ignore
            return staende.flatMap((p, i) => [...staende.slice(i + 1), ...tueren].flatMap((q) => nah(p, q)));
        };
        // KEIN STAND IN EINEM STÜCK DES PLATZES (w28-stadt-grammatik, fachwerk `imPlatzStueck`): kein Stand der Liste liegt im Tritt
        // eines Marktstands oder im Kreis eines Brunnens des Plans — bis hier kannte der Wurf des Wirts die Stücke nicht (sie
        // stehen erst mit dem Erlebnis des Dorfs): an stadt-voll lagen 30 Stände in einem, 3 Leiber standen um 12 Uhr darin
        const standImStueck = (liste, S) =>
            [...new Set(liste.flatMap((b) => Object.values(b.orte)))]
                .filter((o) => o?.ur)
                .flatMap((o) => {
                    const n = globalThis.__fachwerkCore.imPlatzStueck(S.plan, o.x - S.ox, o.z - S.oz, 0, false);
                    return n ? [`${q3(o.x)}/${q3(o.z)} im ${n}`] : [];
                });
        // JEDER STAND TRÄGT SEINEN HÄNDLER (w28-stadt-grammatik, `_bewohnerListe`; koerper TAGES_GESETZ.rollen.haendler): je Stand des
        // Plans (fachwerk `platzAnziehung` „haendler") trägt EIN Bewohner die Rolle, sein Werk ist der Punkt hinter der Theke, und
        // mittags steht er dort — `leibhaftig`: sein Leib binnen 1,5 m des Punkts (das Start-Dorf um 12:30, mitten im Mittag der
        // anderen), sonst das Soll der Stunde 12 (`_bewohnerSoll`: die Stadt, deren Tag die Probe nicht bis Mittag fährt)
        const ohneHaendler = (S, leibhaftig) =>
            globalThis.__fachwerkCore
                .platzAnziehung(S.plan)
                .punkte.filter((p) => p.art === "haendler")
                .filter((p) => {
                    const h = (S.liste || []).find((b) => b.rolle === "haendler" && b.orte.werk && b.orte.werk.stand === p.stand);
                    if (!h) return true;
                    if (!leibhaftig) return r._bewohnerSoll(h, 12).ziel !== h.orte.werk;
                    return !(h.leib && !h.drinnen && ab(h.leib.position, h.orte.werk) < 1.5);
                })
                .map((p) => `Stand ${p.stand}`);
        const stadtTag = async (ort = "stadt") => {
            const buchAb = buchStand();
            const G = await stadtAm(ort, "bewohner");
            if (G.fehler) return G;
            const { S, da, nH, voll } = G;
            const T = voll
                ? [
                      ["bewohner-voll-starr", "_gaitTick", (alt) => (g, h, v, d, q) => alt.call(r, g, h, 0, 0, q)],
                      ["bewohner-voll-leer", "_feldGrenzen", () => () => ({ erste: 3, grenzen: [] })],
                  ]
                : [
                      ["bewohner-stadt-rempeln", "_bewohnerAusweichen"],
                      ["bewohner-stadt-blind", "_bewohnerWand"],
                      // (der Händler geht mittags heim: das Soll der Stunde nennt seinen Stand vor der Tür)
                      ["bewohner-stand-leer", "_bewohnerSoll", (alt) => (b, h) => ((s) => (b.rolle === "haendler" ? { ...s, ziel: b.orte.heim } : s))(alt.call(r, b, h))], // prettier-ignore
                      // (der Stand vor tages-gesetz 2: jedes Ende eines Wegs trägt ins Haus, wer drinnen soll — auch der Schritt
                      // beiseite, `_bewohnerPlatz`; am Abend bittet die Probe jeden auf dem Heimweg einmal beiseite, wie der Wagen
                      // kind #946741 bat, 80,0 m vor seiner Tür)
                      ["bewohner-tuer", "_bewohnerSchritt", (alt) => {
                          const gebeten = new Set();
                          return function (b, dt, lenk) {
                              const g = b.leib;
                              if (b.drinnenSoll && !b.drinnen && b.weg && !b.platz && !gebeten.has(b) && b.wi < b.weg.length && ab(g.position, b.orte.tuer) > 5) { // prettier-ignore
                                  gebeten.add(b);
                                  const P = { x: g.position.x, z: g.position.z };
                                  if (r._bewohnerPlatz(b.sied, b, P, b.weg[b.wi], { leib: g, weg: null, drinnen: false, kF: 0 })) lenk = null; // prettier-ignore
                              }
                              const w = b.weg;
                              const v = alt.call(r, b, dt, lenk);
                              if (w && !b.weg && b.drinnenSoll && !b.drinnen) [b.drinnen, g.userData._drinnen] = [true, true];
                              return v;
                          };
                      }, 19.5],
                      // (die Frage findet nie einen Knoten frei: jeder Ort ohne Anschluss und ohne Ausweg, um 7 Uhr der Morgengang —
                      // die Strecke meldet ihn je Bewohner und Ort; zuletzt: das Netz merkt den leeren Ausweg). Der Bruch gilt ab der
                      // Geburt: die Pfade, die das gesunde Netz maß und jeder Mensch merkte (`_bewohnerPfadM`), maß es nie — bis hier
                      // ging jeder seinen gemerkten Pfad an der Strecke vorbei, der Täter blieb ohne Zeile (main e80f9c5d: 0 Zeilen)
                      ["bewohner-ohne-weg", "_bewohnerAnschluss", () => (S.liste.forEach((b) => (b.pfadM = null)), () => -1), 7], // prettier-ignore
                  ];
            for (const [t, ueber, mit = () => () => null, uhr = 5, stunden = 3] of taeter ? T : [[]]) {
                const [ab, M] = [[], voll ? ringMesser(S.liste) : wegeMesser(S.liste, taeter ? undefined : buchAb)];
                await uhrAuf(voll ? 7 : uhr, `bewohner: ${ort}`, da, 4 * nH);
                if (ueber) decke(ueber, mit, ab);
                for (let i = 0; i < (voll ? 600 : (taeter ? 10 * stunden : 240) * takte); i++) takt(voll ? 1 / 60 : DT, M);
                sicht[t] = {
                    stadt: {
                        haeuser: haeuserIn(S.plan.slots, S.ox, S.oz).length,
                        [voll ? "ring" : "wege"]: M.zahl(),
                        menge: voll ? M.menge(S) : undefined,
                        stapel: voll ? undefined : standRaum(S.liste),
                        imStueck: voll ? undefined : standImStueck(S.liste, S),
                        haendler: voll ? undefined : ohneHaendler(S, false),
                        staende: (S.plan.staende || []).length,
                    },
                };
                for (const f of ab) f();
            }
            // DIE RÜCKKEHR AN EINEN GEHALTENEN PUNKT (werk-am-ort 3, `_tickBewohner`): wer Platz machte, kehrt zurück, auch wenn
            // einer dort auf SEINEM Stand ruht — der Weg endet neben ihm (DAS BESETZTE ENDE). Nach dem Tag stellt die Probe je zwei
            // Ruhende draußen (bis 4 Paare): a ruht auf seinem Stand 0,22 m neben dem von b, b steht 2 m davor, beiseite getreten für
            // einen, der fort ist; nach 5 Spielminuten wartet keiner mehr beiseite. Bis Kopf 3 wartete er, bis der Punkt leer war
            // (Stadt, Bündel-Kopf 7 + werk-am-ort 2: wohnhaus #91693 um 7,68 Uhr 2,1 m vor seinem Punkt, wohnhaus #666903 ruhte
            // 0,22 m daneben). Täter (Selbsttest): `_bewohnerNaechster` ohne `ohne` — das alte Gesetz
            if (!voll) {
                const [ab2, K] = [[], 2 * A.PLAYER_WALL_RADIUS + 0.01];
                if (hat("bewohner-platz-wartet")) decke("_bewohnerNaechster", (alt) => (S2, b, x, z) => alt.call(r, S2, b, x, z), ab2); // prettier-ignore
                const ruh = S.liste.filter((b) => b.leib && !b.drinnen && b.da && !b.weg && b.ziel && !b.amSteuer && !b.platz && !b.kR && ab(b.leib.position, b.ziel) < 0.3); // prettier-ignore
                const paare = [];
                for (let i = 0; i + 1 < ruh.length && paare.length < 4; i += 2) {
                    const [a, b, Z] = [ruh[i], ruh[i + 1], ruh[i + 1].ziel];
                    const Pa = { x: Z.x + 0.22, z: Z.z };
                    let Pb = null;
                    for (let k = 0; k < 12 && !Pb; k++) {
                        const P = { x: Z.x + 2 * Math.cos((k * Math.PI) / 6), z: Z.z + 2 * Math.sin((k * Math.PI) / 6) };
                        if (!r._bewohnerWand(P, P, true) && !r._bewohnerWand(P, Z) && r._bewohnerNaechster(S, b, P.x, P.z) >= K) Pb = P; // prettier-ignore
                    }
                    if (!Pb || r._bewohnerWand(Pa, Pa, true)) continue;
                    const fort = { leib: { position: { x: 1e9, y: 0, z: 1e9 } }, weg: null, drinnen: false };
                    paare.push({ a, b, fort, alt: [a.ziel.x, a.ziel.z] });
                    [a.ziel.x, a.ziel.z, a.vx, a.vz] = [Pa.x, Pa.z, 0, 0];
                    a.leib.position.set(Pa.x, a.leib.position.y, Pa.z);
                    b.leib.position.set(Pb.x, b.leib.position.y, Pb.z);
                    Object.assign(b, { platz: fort, da: true, weg: null, vx: 0, vz: 0 });
                    r._bewohnerRasterLage(S, a);
                    r._bewohnerRasterLage(S, b);
                }
                for (let i = 0; i < Math.round((takte * 5) / 6); i++) takt(DT, { messen: () => {} });
                const rueckkehr = {
                    n: paare.length,
                    wartet: paare
                        .filter(({ b, fort }) => b.platz === fort && !b.weg)
                        .map(({ a, b }) => `${wer(b)} ${q3(ab(b.leib.position, b.ziel))} m vor seinem Stand, ${wer(a)} ruht ${q3(ab(a.leib.position, b.ziel))} m daneben`), // prettier-ignore
                };
                for (const { a, alt } of paare) [a.ziel.x, a.ziel.z] = alt;
                for (const f of ab2) f();
                if (!taeter) sicht[undefined].stadt.rueckkehr = rueckkehr;
                else if (hat("bewohner-platz-wartet")) sicht["bewohner-platz-wartet"] = { stadt: { haeuser: haeuserIn(S.plan.slots, S.ox, S.oz).length, rueckkehr } }; // prettier-ignore
                // DIE WAHL AN DER FASSADE (`_bewohnerWahl`: erst die Wand, dann die Besten): nach dem Tag, um 9 Uhr, baut die Probe die
                // Enge nach, in der das alte Gesetz stand (Stadt, main e80f9c5d: wohnhaus #431015 um 15,68 Uhr 0,3 m vor der Fassade von
                // haus_italienisch #91693, die sechs Besten in der Wand — 2 Steckenbleiber). Am Haus, das dem Auge am nächsten liegt,
                // eine gerade Fassade (je halben Meter dieselbe Wand binnen 0,12 m neben der Kapsel) mit 3 m freiem Raum davor: ein
                // Gehender steht 1 cm vor ihr, sein Bein führt 6 m längs ihr auf einen Umweg-Punkt (`_um`: um einen zweiten Stehenden
                // setzt er keinen, `_bewohnerUm`); 0,9 m vor ihm auf dem Bein wartet ein Gehender (Frist, Tempo 0/0), ein zweiter
                // 0,45 m hinter und 0,6 m neben ihm — jede Richtung zur Straße trägt binnen der Frist einen Leib, die sechs Besten
                // liegen an der Fassade (rechts geht vor), die freien dahinter. Das Auge steht 6 m vor ihr (der feinste Takt). Soll:
                // binnen 3 Spielminuten (7,5 s) ist er 1 m an dem Wartenden vorbei — sein Umweg misst ~2,5 m, frei gegangen bei
                // 0,97–1,65 m/s (Weidmann 1993) ~2 s. Wer die Szene trägt, hat bis 9,3 Uhr dasselbe Ziel und geht keine Runde
                // (`_bewohnerSoll`), sonst ginge er mitten in ihr fort. Gemessen am Schnitt rollen-menge-2 (Stadt, headless, fünf
                // Lagen der Leiber): mit dem Gesetz 0,84–1,28 Spielminuten, mit dem alten steht er (> 6). Bis hier lief der Täter in
                // einem Fenster ab 15,5 Uhr und baute auf eine zufällige Begegnung an einer Fassade: am Schnitt rollen-menge-2 (das
                // Tempo des Gangs folgt dem Akt) fand das Fenster keine — 0 Steckenbleiber, der Täter unsichtbar, nicht geheilt.
                // Täter (Selbsttest): `_bewohnerWahl` mit den `ausweichWahl` Besten, auch denen in der Wand — gedeckt, wenn die Szene steht
                const fassadeSzene = async () => {
                    const [ab4, pm0, vorM, wegM, raumM] = [[], pm.clone(), 0.9, 6, 3];
                    await uhrAuf(9, `bewohner: ${ort} die Fassade`, da, 4 * nH);
                    const plus = (P, u, k) => ({ x: P.x + u[0] * k, z: P.z + u[1] * k });
                    const wand = (P, E = P) => r._bewohnerWand(P, E);
                    const h0 = s.timeOfDay * 24;
                    const bleibt = (b) => b.akt !== "streife" && b.ziel && [0.15, 0.3].every((d) => ((q) => q && ab(q, b.ziel) < 0.01)(r._bewohnerSoll(b, (h0 + d) % 24).ziel)); // prettier-ignore
                    const geher = S.liste.filter((b) => b.leib && !b.drinnen && !b.drinnenSoll && b.weg && b.wi < b.weg.length && !b.amSteuer && !b.platz && !b.kR && b.wagen == null && bleibt(b)); // prettier-ignore
                    const haeuser = haeuserIn(S.plan.slots, S.ox, S.oz)
                        .map((sl) => s.architectures.find((e) => e && e.seed >>> 0 === sl.seed >>> 0 && ab(e.position, { x: S.ox + sl.x, z: S.oz + sl.z }) < 1)) // prettier-ignore
                        .filter((e) => e && e.blockerAABBs)
                        .sort((u, v) => ab(u.position, pm) - ab(v.position, pm));
                    let z = null;
                    for (const e of geher.length >= 3 ? haeuser : []) {
                        const [c, sn] = [Math.cos(e.rotationY || 0), Math.sin(e.rotationY || 0)];
                        // je Seite des Hauses (seine Achsen) und drei Lote: von 14 m vor ihr auf die Wand zu, bis die Kapsel sie berührt
                        for (const n of [[c, -sn], [-c, sn], [sn, c], [-sn, -c]])
                            for (const o of [-2, 0, 2]) {
                                const t = [n[1], -n[0]]; // die Fassade rechts des Beins
                                const M = plus(e.position, t, o);
                                let s0 = 14;
                                if (z || wand(plus(M, n, s0))) continue;
                                while (s0 > 0 && !wand(plus(M, n, s0 - 0.25))) s0 -= 0.25;
                                if (!(s0 > 0)) continue;
                                let [lo, hi] = [s0 - 0.25, s0];
                                while (hi - lo > 0.004) ((m) => (wand(plus(M, n, m)) ? (lo = m) : (hi = m)))((lo + hi) / 2);
                                const A0 = plus(M, n, hi + 0.01);
                                const L = (x, y) => ({ x: A0.x + t[0] * x + n[0] * y, z: A0.z + t[1] * x + n[1] * y });
                                const Q = L(wegM, 0);
                                let ok = !wand(A0, Q);
                                for (let k = -1; ok && k <= vorM + 1.5; k += 0.5)
                                    ok = !wand(L(k, 0)) && wand(L(k, 0), L(k, -0.12)) === e && !wand(L(k, 0), L(k, raumM));
                                for (let k = -1; ok && k <= wegM; k += 0.5)
                                    for (let y = 0.5; ok && y <= raumM; y += 0.5) ok = !wand(L(k, y));
                                const [W, R] = [L(vorM, 0), L(-0.45, 0.6)];
                                const E = [6, 8].map((k) => L(vorM, k)).find((P) => !wand(P) && !wand(W, P));
                                const C = L(wegM / 2, raumM / 2);
                                const leer = S.liste.every((x) => x.drinnen || !x.leib || ab(x.leib.position, C) > wegM / 2 + raumM + 1); // prettier-ignore
                                if (!ok || !E || !leer || wand(W) || wand(R)) continue;
                                const [a, w, r1] = geher;
                                const halt = ["weg", "wi", "linie", "wegRest", "wegRestAb", "zielUhr", "frist", "da", "gegangen", "tempoJetzt", "vx", "vz"]; // prettier-ignore
                                z = { a, w, A0, t, e, alt: [a, w, r1].map((x) => [x, Object.fromEntries(halt.map((k) => [k, x[k]]))]) }; // prettier-ignore
                                a.leib.position.set(A0.x, a.leib.position.y, A0.z);
                                Object.assign(a, { weg: [{ ...Q, _um: true }], wi: 0, linie: { x: A0.x, z: A0.z }, wegRestAb: new Float64Array(1), wegRest: wegM, zielUhr: NaN, gegangen: 0, frist: null, da: false, vx: 0, vz: 0, tempoJetzt: 0 }); // prettier-ignore
                                for (const [x, P] of [[w, W], [r1, R]]) {
                                    x.leib.position.set(P.x, x.leib.position.y, P.z);
                                    Object.assign(x, { vx: 0, vz: 0, zielUhr: NaN, frist: { q: x.weg[x.wi], bis: x.uhr + 600, c: { vx: 0, vz: 0 }, weg: false } }); // prettier-ignore
                                }
                                [a, w, r1].forEach((x) => r._bewohnerRasterLage(S, x));
                                pm.set(E.x, r._voxelSurfaceY(E.x, E.z) + 1.8, E.z);
                            }
                    }
                    if (z && hat("bewohner-stadt-wandwahl"))
                        decke("_bewohnerWahl", (alt) => function (b, p, q, wahl, dt, T) {
                            return alt.call(this, b, p, q, wahl.slice(0, A.BEWOHNER.ausweichWahl), dt, T);
                        }, ab4); // prettier-ignore
                    const vor = () => (z.a.leib.position.x - z.A0.x) * z.t[0] + (z.a.leib.position.z - z.A0.z) * z.t[1];
                    for (let i = 0; z && i < takte; i++) {
                        takt(DT, { messen: () => {} });
                        if (z.nach === undefined && vor() >= vorM + 1) z.nach = ((i + 1) * 6) / takte;
                    }
                    const stehen = z && !(z.nach <= 3) ? [`${wer(z.a)} an ${nameVon(z.e)} vor ${wer(z.w)}, der wartet: ${z.nach ? q3(z.nach) : "> 6"} Spielminuten bis vorbei`] : []; // prettier-ignore
                    if (z) for (const [x, alt] of z.alt) Object.assign(x, alt);
                    for (const f of ab4) f();
                    pm.copy(pm0);
                    return { n: z ? 1 : 0, stehen, nach: z && (z.nach ?? null) };
                };
                const fassade = await fassadeSzene();
                if (!taeter) sicht[undefined].stadt.fassade = fassade;
                else if (hat("bewohner-stadt-wandwahl")) sicht["bewohner-stadt-wandwahl"] = { stadt: { haeuser: haeuserIn(S.plan.slots, S.ox, S.oz).length, fassade } }; // prettier-ignore
                // DER WARTENDE IM WEG (`_bewohnerSteht`: wer wartet, steht): nach dem Tag, um 8,5 Uhr, baut die Probe die Enge nach,
                // in der das alte Gesetz stand (Stadt, main e80f9c5d: kind #304883 um 8,76 Uhr 0,8 m vor wohnhaus #651003, Weg 33/40,
                // Wahl 0/0; kind #619833 ruhte 1,2 m daneben — 2 Steckenbleiber). Die Szene trägt, wer bis 8,8 Uhr dasselbe Ziel hat
                // und keine Runde geht (`_bewohnerSoll`, wie an der Fassade), der dem Auge nächste zuerst: von seinem Stand führt sein
                // Bein 6 m in die erste der acht Richtungen (die seines Wegs zuerst), deren Gasse 2 m beiderseits frei von jeder Wand
                // ist und in der binnen 4 m kein anderer steht; er liegt 60 s hinter seinem Tag (sein Vorrang, gedeckelt vom Rest des
                // Beins). Knapp zwei Kapseln vor ihm auf dem Bein (`vorM`) wartet ein zweiter Gehender in seiner Frist (Weg, Tempo 0/0,
                // `halte`, ohne Rückstand), zwei weitere ruhen ohne Weg daneben — rechts 1,2 m, links 1,6 m quer (der Umweg links
                // trägt, `umRandM`); das Auge steht 6 m neben dem Bein (der feinste Takt, `_creatureAnimDiv`). Soll: binnen 1
                // Spielminute (2,5 s) ist er 1 m an ihm vorbei — der Umweg misst ~2,3 m, frei gegangen bei 0,97–1,65 m/s (Weidmann
                // 1993) 1,4–2,4 s. Bis hier stand die Szene vor dem Tag und baute auf zwei, die gerade ruhten, und einen Gehenden mit
                // freiem Bein: im Lauf der Täter (alle in EINEM Lauf, die Stadt ist eine andere) fand sie am Schnitt rollen-menge-2
                // keinen — 0 von 0, der Täter unsichtbar, nicht geheilt. Am Grund dort: mit dem Gesetz 0,44 Spielminuten, mit dem
                // alten 4,96. Täter (Selbsttest): `_bewohnerSteht` ohne den Wartenden — das alte Gesetz; gedeckt, wenn die Szene steht
                const wartetSzene = async () => {
                    const [ab3, pm0, wegM] = [[], pm.clone(), 6];
                    await uhrAuf(8.5, `bewohner: ${ort} der Wartende`, da, 4 * nH);
                    const [frei, vorM] = [(P) => !r._bewohnerWand(P, P, true), 2 * A.PLAYER_WALL_RADIUS + 0.02];
                    const h0 = s.timeOfDay * 24;
                    const bleibt = (b) => b.akt !== "streife" && b.ziel && [0.15, 0.3].every((d) => ((q) => q && ab(q, b.ziel) < 0.01)(r._bewohnerSoll(b, (h0 + d) % 24).ziel)); // prettier-ignore
                    const geher = S.liste.filter((b) => b.leib && !b.drinnen && !b.drinnenSoll && b.weg && b.wi < b.weg.length && !b.amSteuer && !b.platz && !b.kR && b.wagen == null && bleibt(b)); // prettier-ignore
                    geher.sort((u, v) => (u.dA2 ?? Infinity) - (v.dA2 ?? Infinity));
                    let z = null;
                    for (const a of geher.length >= 4 ? geher : []) {
                        const p = { x: a.leib.position.x, z: a.leib.position.z };
                        const w0 = ((q) => Math.atan2(q.z - p.z, q.x - p.x))(a.weg[a.wi]);
                        for (let k = 0; !z && k < 8; k++) {
                            const [dx, dz] = [Math.cos(w0 + (k * Math.PI) / 4), Math.sin(w0 + (k * Math.PI) / 4)];
                            const Q = { x: p.x + dx * wegM, z: p.z + dz * wegM };
                            const um = [0, 1, 2, 3, 4, 5, 6].flatMap((s) => [-2, -1, 1, 2].map((k) => ({ x: p.x + dx * s - dz * k, z: p.z + dz * s + dx * k }))); // prettier-ignore
                            if (!frei(Q) || r._bewohnerWand(p, Q) || !um.every(frei) || um.some((P) => r._bewohnerWand(p, P))) continue; // prettier-ignore
                            const W = { x: p.x + dx * vorM, z: p.z + dz * vorM };
                            const R = [1.2, -1.6].map((k) => ({ x: W.x + dz * k, z: W.z - dx * k }));
                            const E = [6, -6, 8, -8].map((k) => ({ x: W.x - dz * k, z: W.z + dx * k })).find((P) => frei(P) && !r._bewohnerWand(W, P)); // prettier-ignore
                            const [w, r1, r2] = geher.filter((o) => o !== a);
                            const leer = S.liste.every((x) => [a, w, r1, r2].includes(x) || x.drinnen || !x.leib || ab(x.leib.position, W) > 4); // prettier-ignore
                            if (!E || !leer) continue;
                            const halt = ["weg", "wi", "linie", "wegRest", "wegRestAb", "zielUhr", "frist", "da", "gegangen", "tempoJetzt", "vx", "vz"]; // prettier-ignore
                            z = { a, w, p, d: [dx, dz], alt: [a, w, r1, r2].map((x) => [x, Object.fromEntries(halt.map((k) => [k, x[k]]))]) }; // prettier-ignore
                            a.leib.position.set(p.x, a.leib.position.y, p.z);
                            Object.assign(a, { weg: [Q], wi: 0, linie: { ...p }, wegRestAb: new Float64Array(1), wegRest: wegM, zielUhr: a.uhr - 60, gegangen: 0, frist: null, da: false, vx: 0, vz: 0, tempoJetzt: 0 }); // prettier-ignore
                            w.leib.position.set(W.x, w.leib.position.y, W.z);
                            Object.assign(w, { vx: 0, vz: 0, zielUhr: NaN, frist: { q: w.weg[w.wi], bis: w.uhr + 600, c: { vx: 0, vz: 0 }, weg: false } }); // prettier-ignore
                            [r1, r2].forEach((o, i) => {
                                o.leib.position.set(R[i].x, o.leib.position.y, R[i].z);
                                Object.assign(o, { weg: null, wi: null, wegRestAb: null, wegRest: null, frist: null, da: true, vx: 0, vz: 0, tempoJetzt: 0 }); // prettier-ignore
                            });
                            [a, w, r1, r2].forEach((x) => r._bewohnerRasterLage(S, x));
                            pm.set(E.x, r._voxelSurfaceY(E.x, E.z) + 1.8, E.z);
                        }
                        if (z) break;
                    }
                    if (z && hat("bewohner-stadt-wartet")) decke("_bewohnerSteht", () => (o) => !o.weg, ab3);
                    const vor = () => (z.a.leib.position.x - z.p.x) * z.d[0] + (z.a.leib.position.z - z.p.z) * z.d[1];
                    for (let i = 0; z && i < takte; i++) {
                        takt(DT, { messen: () => {} });
                        if (z.nach === undefined && vor() >= vorM + 1) z.nach = ((i + 1) * 6) / takte;
                    }
                    const stehen = z && !(z.nach <= 1) ? [`${wer(z.a)} vor ${wer(z.w)}, der wartet: ${z.nach ? q3(z.nach) : "> 6"} Spielminuten bis vorbei`] : []; // prettier-ignore
                    if (z) for (const [x, alt] of z.alt) Object.assign(x, alt);
                    for (const f of ab3) f();
                    pm.copy(pm0);
                    return { n: z ? 1 : 0, stehen };
                };
                const wartende = await wartetSzene();
                if (!taeter) sicht[undefined].stadt.wartende = wartende;
                else if (hat("bewohner-stadt-wartet")) sicht["bewohner-stadt-wartet"] = { stadt: { haeuser: haeuserIn(S.plan.slots, S.ox, S.oz).length, wartende } }; // prettier-ignore
            }
            return taeter ? null : sicht[undefined].stadt;
        };
        const haeuserIn = (slots, ox, oz) =>
            slots.filter((sl) =>
                s.architectures.some(
                    (e) => e && e.seed >>> 0 === sl.seed >>> 0 && ab(e.position, { x: ox + sl.x, z: oz + sl.z }) < 1
                )
            );
        // DER ORT der Probe (`--ort`): ein Messort mit Gründung (stadt · stadt-voll) misst seine Stadt, der Genesis-Ort sein
        // Start-Dorf (das Dorf, das der Wirt dort baut); ohne Ort beide — das Start-Dorf, dann die Stadt am Messort stadt
        const ort = opts && opts.ort;
        if (ort && ort !== "genesis") return { stadt: await stadtTag(ort), sicht: taeter ? sicht : undefined };
        const S = await startDorf(restore);
        const plan = S.plan;
        const hausE = s.architectures.filter((e) => e?.tuer && plan.slots.some((sl) => e.seed >>> 0 === sl.seed >>> 0));
        const haeuser = haeuserIn(plan.slots, S.ox, S.oz).map((sl) => ({
            seed: sl.seed >>> 0,
            rolle: sl.rolle,
            kultur: sl.kultur,
            soll: FC.leuteVon(sl.ov),
        }));
        const pz = plan.platz;
        const rand = amPlatz(S.ox, S.oz, pz);
        if (!rand) return { fehler: "kein freier Stand am Rand des Dorfplatzes" };
        const { pc, ax, az } = rand;
        // DIE STÄNDE (w28-leib-im-ring): jeder Bewohner steht als Hülle in der Szene (`_bewohnerGeburt`: Lage, Heim, Feld und
        // Satz); seinen Leib trägt nur, wen das Gesetz ihn tragen heißt (Nah-Wahl, Erster je Gestalt, Fahrer im Bild). Was die
        // Probe zählt und wo sie steht, liest sie am Stand; ob jeder verlangte Leib steht, sagt die Welt (`_weltOffen().leute`).
        const leiber = () => s.scene.children.filter((o) => o?.userData?._feldLageVon && o.userData.heim != null);
        const sollSumme = haeuser.reduce((a, h) => a + (h.soll || 0), 0);
        // mit Bild trägt jeder Stand draußen sein Feld (`_weltOffen().leiber`), jedes Haus die Hülle seines Studios — bricht der
        // Deckel, bricht die Probe bei seinem Namen (nie misst die Quote ein halb geborenes Dorf)
        await bisDa(
            "bewohner: die Stände",
            () => leiber().length < sollSumme || r._weltOffen().leiber > 0 || hausE.some((e) => !e._hausHuelle)
        );
        await stehtUm("bewohner: das Start-Dorf");
        // Täter (Selbsttest), gezählt und zurück: die Leiber des ersten bewohnten Hauses fallen aus der Szene
        const h1 = haeuser.find((x) => x.soll > 0);
        const fort = leiber().filter((b) => hat("bewohner-haus") && h1 && b.userData.heim === h1.seed);
        for (const b of fort) s.scene.remove(b);
        const L = leiber();
        // Täter (Selbsttest), gezählt und zurück: jeder Bewohner zeichnet seinen eigenen Leib (Befehle je Kopf)
        const sah = L.map((b) => b.visible);
        if (hat("bewohner-menge")) for (const b of L) b.visible = true;
        const jeHaus = new Map();
        for (const b of L) jeHaus.set(b.userData.heim, (jeHaus.get(b.userData.heim) || 0) + 1);
        const leer = haeuser
            .filter((h) => h.soll > 0 && !jeHaus.get(h.seed))
            .map((h) => `${h.rolle} ${h.kultur} #${h.seed}: 0 von ${h.soll}`);
        const alsLeibStart = L.filter((b) => b.visible && !b.userData._drinnen).length;
        L.forEach((b, i) => (b.visible = sah[i]));
        for (const b of fort) s.scene.add(b);
        const cam = s.camera;
        const gezeichnet = (b) => r._leibGezeichnet(b);
        const blickZaehlen = (sicht, zaehlt) => {
            const auge = new T.Vector3(pm.x, pm.y + 0.9, pm.z);
            if (sicht !== "ego") auge.set(pm.x - ax * THIRD_M, pm.y + 2.6, pm.z - az * THIRD_M);
            cam.position.copy(auge);
            cam.lookAt(pc.x, pm.y + 0.6, pc.z);
            cam.updateMatrixWorld(true);
            r._lodAugeGesetzt(); // der Schuss setzt das Auge der Stufen wie die Kamera der Bühne (`kamera`)
            return zaehlt.filter((b) => {
                const [x, y, z] = [b.position.x, b.position.y + 0.4, b.position.z];
                const d = auge.distanceTo({ x, y, z });
                if (!gezeichnet(b) || !imBlick(x, y, z) || d > cam.far) return false;
                for (let t = 0.6; t < d - 0.6; t += 0.5)
                    if (r._imGrundriss(auge.x + ((x - auge.x) * t) / d, auge.z + ((z - auge.z) * t) / d, 0) === "haus")
                        return false;
                return true;
            });
        };
        // ── DER TAG (mensch.K2): je Ereignis (0,1 Spielstunden) die Soll-Orte (`tagesPlan`) jedes Leibs, je Takt Sprung und Weg
        const KC = window.__koerperCore;
        const planFn = KC && typeof KC.tagesPlan === "function" ? KC.tagesPlan : null;
        const liste = (S.liste || []).filter((b) => L.includes(b.leib));
        const tag0 = s.timeOfDay;
        restore.push(() => r._uhrSetzen(tag0, "regler"));
        // der Tag beginnt um 12,5 Uhr: die Wiederkehr prüft je 1,5 h (14 · 15,5 · 17 … 5 · 6,5 · 8 … 12,5) am Rand des
        // Feierabends, des Wachens und der Arbeit — dort, wo die Menge im Strom geht
        const alleDa = () => liste.every((b) => b.leib && !b.ankunft);
        await uhrAuf(12.5, "bewohner: der Tag", alleDa);
        // Täter (Selbsttest): der Tag beginnt mit Geschichte — die Bewohner gehen 12 s auf der Uhr von 12,5, ohne Sprung
        if (hat("bewohner-uhr")) for (let k = 0; k < 120; k++) leute(DT);
        // Täter (Selbsttest): der Schritt liest seinen Grund am Raster des halben Meters — der Stehende trägt den Boden daneben
        if (hat("bewohner-grund"))
            decke("_koerperBodenUnter", (alt) => (x, y, z) => (Number.isFinite(y) ? alt.call(r, Math.round(x * 2) / 2, y, Math.round(z * 2) / 2) : alt.call(r, x, y, z))); // prettier-ignore
        const SD = wegeMesser(liste, new Map());
        // DAS KÖNNEN IM GANG (mensch-zahlen, koerper `leibKoennen`): je Bewohner das Tempo seines Gangs gegen das Gesetz (tetrapoda
        // koerper `leibGehen` an seinem Bein × `lauf` seines Könnens aus den Dials seines Genoms und seinem Alter)
        // und im Gang-Fenster das Tempo, das er wirklich geht (Weg ÷ Geh-Zeit, ≥ 5 s am Stück des Fensters): wer mehr kann,
        // kommt weiter — die Rang-Korrelation Können ↔ gegangenes Tempo über die Geher. Das Gesetz trägt sein Satz (`leibSatzTempo`:
        // der Kranke), sein EINER Schreiber ist `_bewohnerGang` (Geburt und Kante des Satzes, leib-liest-satz-2)
        // Täter (Selbsttest): der Stand vor dem Gesetz — jeder geht das Tempo seines Beins (am EINEN Schreiber: die Geburt allein
        // zu decken, sah die Kante des Satzes nicht — sie schrieb das Gesetz zurück, der Täter blieb unsichtbar)
        if (hat("bewohner-koennen")) {
            decke("_bewohnerGang", (alt) => (b) => (alt.call(r, b), b.tempoBand > 0 && (b[b.gangTempo != null ? "gangTempo" : "tempo"] = b.tempoBand), undefined)); // prettier-ignore
            for (const b of liste) r._bewohnerGang(b);
        }
        // DAS TEMPO SEINES AKTS (rollen-menge-2 — VK-V „die Stunde ohne Vorgeschichte“, werkort): seit der Satz die Last trägt (der
        // Korb des Einkaufs, Siedlung/leib `LEIB_LAUF.last`), ist das Tempo eine Funktion von (Satz, Akt) — je Schritt des Tags zählt
        // die Linse, wer das Tempo eines ANDEREN Akts geht (mit Last ↔ ohne): das Gedächtnis eines Lesers, nie das Gesetz der Uhr.
        // Täter (Selbsttest): der Stand vor dem Schnitt — die Kante des Akts (`_bewohnerZiel`) schreibt kein Tempo, nur der
        // gezeichnete Leib (`_bewohnerGemuet`) tat es: wer ungesehen einkaufte, ging das Tempo ohne Korb
        if (hat("bewohner-akt-tempo"))
            decke("_bewohnerZiel", (alt) => function (b, ...a) {
                const g = r._bewohnerGang;
                r._bewohnerGang = () => undefined;
                try {
                    return alt.call(r, b, ...a);
                } finally {
                    r._bewohnerGang = g;
                }
            });
        // (gemessen an der KANTE des Akts, nie am Betrag: der Stand je Bewohner vom letzten Schritt — wechselt sein Akt, und das
        // Gesetz verlangt ein anderes Tempo, als es am alten Akt trug, so muss sein Tempo sich mit ihm ändern; wer das Tempo des
        // alten Akts weitergeht, zählt. Der Betrag trüge jede fremde Basis — der Täter `bewohner-koennen` im selben Lauf schreibt
        // das Tempo des Beins ohne Satz, und der Betrag hätte keinen der beiden Akte getroffen)
        const aktTempo = { n: 0, max: 0, kanten: 0, wer: [] };
        const aktVorher = new Map();
        const aktTempoMessen = () => {
            const gesetz = (b, d, akt) => {
                const satz = { krank: b.krank, last: A._leibLast(akt, b.beruf, b.same), wunde: b.wunde, ersatzglied: b.ersatzglied }; // prettier-ignore
                return KC.leibSatzTempo(KC.leibGehen(b.beinL) * KC.leibKoennen(d).lauf, satz);
            };
            let n = 0;
            for (const b of liste) {
                const v = b.gangTempo != null ? b.gangTempo : b.tempo;
                if (!b.koennen || !(v > 0) || !b.genom) continue;
                const alt = aktVorher.get(b);
                aktVorher.set(b, { akt: b.akt, v });
                if (!alt || alt.akt === b.akt) continue;
                const d = Object.assign({}, r._dialsAusGenom(b.genom), { age: b.genom.alter });
                if (Math.abs(gesetz(b, d, b.akt) - gesetz(b, d, alt.akt)) <= 1e-9) continue;
                aktTempo.kanten++;
                if (Math.abs(v - alt.v) > 1e-9) continue;
                n++;
                if (aktTempo.wer.length < 3) aktTempo.wer.push(`${wer(b)} ${alt.akt} → ${b.akt} ${q3(v)} m/s, Gesetz ${q3(gesetz(b, d, b.akt))}`);
            }
            aktTempo.n++;
            aktTempo.max = Math.max(aktTempo.max, n);
        };
        // DAHEIM AM WERK (mensch-zahlen, der Griff von `binden`): wessen Werk sein eigenes Haus ist (Beruf = Rolle, kein Posten),
        // der trägt den Stand seines Werks nie als Abend oder Tisch — der Abend daheim sitzt vor der Tür, der Tisch daheim ist
        // drinnen (koerper `tagesPlan` ohne Ort)
        // Täter (Selbsttest): der Stand vor dem Schnitt — der Griff reicht den Stand des Werks als Abend durch
        // (wer spielt, `rollen.kind.spiel`, hat kein Werk in seinem Haus: sein Werk ist der Ort seines Spiels, koerper `tagesBindung`)
        const amEigenenWerk = (b) => b.rolle !== "wohnhaus" && b.beruf === b.rolle && !(KC.TAGES_GESETZ.rollen[b.rolle] || {}).regenfest && !(KC.TAGES_GESETZ.rollen[b.rolle] || {}).spiel && !!b.orte.werk; // prettier-ignore
        if (hat("bewohner-abendstand")) for (const b of liste) if (amEigenenWerk(b)) b.orte.abend = b.orte.werk;
        const daheimWerk = () => {
            const eigen = liste.filter(amEigenenWerk);
            const falsch = eigen.filter((b) => b.orte.abend === b.orte.werk || b.orte.mahl === b.orte.werk);
            return { n: eigen.length, falsch: falsch.length, wer: falsch.slice(0, 3).map(wer) };
        };
        const koennen = (() => {
            let spur = new Map();
            const paare = [];
            const rang = (A) => {
                const R = new Array(A.length);
                A.map((x, i) => [x, i]).sort((a, c) => a[0] - c[0]).forEach((x, k) => (R[x[1]] = k)); // prettier-ignore
                return R;
            };
            return {
                fenster: () => (spur = new Map(liste.filter((b) => b.leib).map((b) => [b, { x: b.leib.position.x, z: b.leib.position.z, m: 0, s: 0 }]))),
                messen: (dt) => {
                    for (const [b, q] of spur) {
                        const p = b.leib && b.leib.position;
                        if (!p) continue;
                        const d = Math.hypot(p.x - q.x, p.z - q.z);
                        // (ein Sprung — die Ankunft, die Tür — ist kein Gang)
                        if (b.weg && !b.drinnen && d < 1) [q.m, q.s] = [q.m + d, q.s + dt];
                        [q.x, q.z] = [p.x, p.z];
                    }
                },
                ende: () => {
                    for (const [b, q] of spur) if (q.s >= 5 && b.koennen) paare.push([b.koennen.lauf, q.m / q.s]);
                },
                zahl: () => {
                    const ohne = liste.filter((b) => {
                        const v = b.gangTempo != null ? b.gangTempo : b.tempo; // (das Tempo seines Gangs, nicht das geliehene des Laufs)
                        if (!b.koennen || !(v > 0)) return true;
                        const d = Object.assign({}, r._dialsAusGenom(b.genom), { age: b.genom.alter });
                        return Math.abs(v - KC.leibSatzTempo(KC.leibGehen(b.beinL) * KC.leibKoennen(d).lauf, b)) > 1e-9;
                    });
                    const [ra, rb, m] = [rang(paare.map((q) => q[0])), rang(paare.map((q) => q[1])), (paare.length - 1) / 2];
                    let [sab, sa, sb] = [0, 0, 0];
                    for (let i = 0; i < paare.length; i++) [sab, sa, sb] = [sab + (ra[i] - m) * (rb[i] - m), sa + (ra[i] - m) ** 2, sb + (rb[i] - m) ** 2];
                    const nachLauf = paare.slice().sort((a, c) => a[0] - c[0]);
                    const mittel = (A) => A.reduce((a, q) => a + q[1], 0) / Math.max(1, A.length);
                    const h = Math.floor(nachLauf.length / 2);
                    const T = liste.map((b) => b.tempo).filter((v) => v > 0);
                    const tm = T.reduce(addiere, 0) / Math.max(1, T.length);
                    // DER BEZUGS-LEIB DES GANGS (eine-huelle, koerper KOENNEN_BEZUG): der Bezug ist der erwachsene Median der
                    // Bevölkerung mit 30 J — je erwachsenem Bewohner der Liste sein eigener Leib mit 30 J, der Median ihres `lauf`
                    // liegt bei 1 (Schranke: 3 Standardfehler des Medians dieser Liste, mindestens 0,015)
                    // Täter (Selbsttest): der Bezug vor dem Schnitt — START_PARAMS (ein Mann von 27 J, Gewicht 0,35) läuft 1
                    const BZ = KC.KOENNEN_BEZUG;
                    const lauf30 = hat("bewohner-bezug") ? (d) => KC.leibKoennen(d).lauf / KC.leibKoennen(KC.START_PARAMS).lauf : (d) => KC.leibKoennen(d).lauf;
                    const L30 = BZ ? liste.filter((b) => b.genom && b.genom.alter >= 0).map((b) => lauf30(Object.assign({}, r._dialsAusGenom(b.genom), { age: BZ.age }))).sort((a, c) => a - c) : []; // prettier-ignore
                    const m30 = L30.length ? L30[(L30.length - 1) >> 1] : 0;
                    const mw30 = L30.reduce(addiere, 0) / Math.max(1, L30.length);
                    const s30 = L30.length > 1 ? Math.sqrt(L30.reduce((a, v) => a + (v - mw30) ** 2, 0) / (L30.length - 1)) : 0;
                    return {
                        bezug: q3(m30),
                        bezugN: L30.length,
                        bezugTol: q3(Math.max(0.015, (3 * 1.2533 * s30) / Math.sqrt(Math.max(1, L30.length)))),
                        n: liste.length,
                        ohne: ohne.length,
                        wer: ohne.slice(0, 3).map(wer),
                        geher: paare.length,
                        rho: sa && sb ? q3(sab / Math.sqrt(sa * sb)) : 0,
                        haelften: h ? q3(mittel(nachLauf.slice(nachLauf.length - h)) / mittel(nachLauf.slice(0, h))) : 0,
                        cv: T.length > 1 ? q3(Math.sqrt(T.reduce((a, v) => a + (v - tm) ** 2, 0) / (T.length - 1)) / tm) : 0,
                    };
                },
            };
        })();
        const treffer = new Map();
        const vorher = new Map();
        // DER TAG BEGINNT MIT DEM SPRUNG (`uhrAuf`): der Takt der Bewohner lief seit ihm 0 s (`taktUhr`)
        const z = { alsLeib: alsLeibStart, schmiede10: null, schmiede2: null, tagTakt: q3(S.taktUhr) };
        let blick10 = [[], []];
        let planGleich = !!planFn;
        const stationen = liste.filter((b) => b.rolle === "schmiede" && b.orte.werk).map((b) => b.orte.werk);
        const anStation = () => L.filter((g) => gezeichnet(g) && stationen.some((o) => ab(g.position, o) < 1.5)).length;
        // DER GANG IM SATZ: der Fuß jedes gehenden Satz-Bewohners (`satzGang`), je Seite Ferse und Ballen der Sohle
        const saetze = () => s.scene.children.filter((o) => o && o.name === "bewohner-satz" && o.isInstancedMesh);
        const fussIx = (geo) => {
            const P = geo.attributes.position;
            const [fuss, Y] = [
                [
                    [-1, -1],
                    [-1, -1],
                ],
                [],
            ];
            for (let v = 0; v < P.count; v++) Y.push(P.getY(v));
            const ymin = Math.min(...Y);
            for (let v = 0; v < P.count; v++) {
                if (Y[v] > ymin + 0.03) continue;
                const f = fuss[P.getX(v) < 0 ? 0 : 1];
                if (f[0] < 0 || P.getZ(v) < P.getZ(f[0])) f[0] = v;
                if (f[1] < 0 || P.getZ(v) > P.getZ(f[1])) f[1] = v;
            }
            // die Sohle liegt PLAYER_FOOT_OFFSET unter dem Ursprung des Leibs — die Haut endet am Knöchel
            return ymin > -A.PLAYER_FOOT_OFFSET + 0.03 ? null : fuss;
        };
        let gehend = [];
        const gang = satzGang(fussIx, (x, z) => {
            const b = gehend.find((q) => ab({ x, z }, q.leib.position) <= 1e-3);
            const g = b && b.leib;
            return b
                ? {
                      key: b.same,
                      bein: (b.beinL || 0.9) / (b.groesse || 1),
                      x: g.position.x,
                      z: g.position.z,
                      ry: g.rotation.y,
                  }
                : null;
        });
        const gangMessen = (SZ) => {
            gehend = liste.filter((b) => b.weg && b.leib && b.leib.userData._satz === true);
            if (gehend.length) gang.messen(SZ);
        };
        // DER BLICK DER STEHENDEN (mensch.K2): am Platz zur Mitte, vor einer Tür vom Haus fort; die Streuung je Sektor von 30°
        const blicke = { n: 0, treffer: 0, sektor: new Array(12).fill(0) };
        // (der Stand im Ring vor einer Tür — der eigenen, der seines Werks, seines Tischs, seines Besuchs — trägt sie als `anker`
        // und sieht von ihr fort; jeder andere sieht auf seinen `anker`: der Stand auf dem Platz zur Mitte oder zum Gegenüber,
        // der am Markt zur Theke — `platzStand`, `marktStand`. Bis bewohner-satz las die Linse jeden Stand außer `orte.platz`
        // als einen vor der Tür: das Kind, dessen Spiel auf dem Platz einen eigenen Stand trägt, sah ihr „von der Mitte fort")
        const tuerAnker = new Set(liste.map((b) => `${b.orte.tuer.x},${b.orte.tuer.z}`));
        const blickMessen = () => {
            for (const b of liste) {
                const g = b.leib;
                if (!g || !b.da || b.drinnen || !gezeichnet(g) || !b.ziel) continue;
                if (hat("bewohner-nord")) g.rotation.y = 0;
                const o = b.orte;
                const th = g.rotation.y;
                blicke.sektor[((Math.round(th / (Math.PI / 6)) % 12) + 12) % 12]++;
                const A = b.ziel.anker;
                const [dx, dz] = A ? [A.x - g.position.x, A.z - g.position.z] : [0, 0];
                const soll =
                    b.ziel === o.platz
                        ? Math.atan2(pc.x - g.position.x, pc.z - g.position.z)
                        : !A
                          ? null
                          : tuerAnker.has(`${A.x},${A.z}`)
                            ? Math.atan2(-dx, -dz)
                            : Math.atan2(dx, dz);
                if (soll === null) continue;
                blicke.n++;
                const d = th - soll;
                if (Math.abs(wrap(d)) <= 1.3) blicke.treffer++;
            }
        };
        // DIE HALTUNG DES STANDS IM SATZ (w28-steh-haltung): wer im Satz steht, steht in der Haltung, in der sein naher Leib steht —
        // je stehendem Bewohner im Satz der Winkel zwischen der Stand-Zeile, die seine Instanz liest (`aGang.y`: 2 · Stand +
        // Gewicht, wie der Knoten `_gangSatzKnoten`), und der Pose des nahen Wegs (`_animateHuman` mit SEINEM Gemüt an einem Leib
        // mit Rig, auf die Vorlage gelegt wie das Backen, `_bewohnerRaumStellen`), an Schulter und Ellbogen beider Arme. Bis hier
        // buk der Satz EINEN Stand ohne Haltung: beim Akt besuch sprang die Schulter an der Nah-Grenze um 8,2°.
        const haltung = { n: 0, mit: 0, maxGrad: 0, wer: "", je: {}, ruheGrad: 0, zwischen: {}, zwischenGrad: 0, zwischenWer: "" };
        const haltungMessen = () => {
            const Z = S.satz;
            const modell = liste.find((b) => b.leib && b.leib.userData.rig && !b.amSteuer && !b.backt);
            if (!Z || !Z.fertig || !Z.leib || !modell) return;
            const g = modell.leib;
            const rig = g.userData.rig;
            const namen = [rig.armL.shoulder, rig.armL.elbow, rig.armR.shoulder, rig.armR.elbow].map((k) => k.name);
            const aG = Z.leib.geometry.attributes.aGang;
            const D = Z.tex.image.data;
            // Täter (Selbsttest): der Satz ohne Haltung — jede Instanz liest den neutralen Stand
            if (hat("bewohner-haltung")) for (let q = 0; q < aG.count; q++) aG.setY(q, aG.getY(q) % 2);
            const [mA, mB, inv] = [new T.Matrix4(), new T.Matrix4(), new T.Matrix4()];
            const [qA, qB, p3, s3] = [new T.Quaternion(), new T.Quaternion(), new T.Vector3(), new T.Vector3()];
            // der Winkel zweier Drehungen: an der normierten Differenz (2 · atan2(|v|, |w|)) — `angleTo` rauscht an den Drehungen
            // einer zerlegten Matrix nahe 0 um 0,3–1,1° (acos nahe 1, die Norm weicht um 1e-5)
            const winkel = (a, b) => {
                const d = a.clone().normalize().multiply(b.clone().normalize().invert());
                return (2 * Math.atan2(Math.hypot(d.x, d.y, d.z), Math.abs(d.w)) * 180) / Math.PI;
            };
            // der neutrale Stand: am Modell (der nahe Weg ohne Gemüt) und im Satz (die Zeile des Stands 0), je Knochen
            const [nahe0, satz0] = [new Map(), new Map()];
            const lies = (zeile, p, q) => {
                const o = A._gangOrt(Z, zeile, p);
                return mB.set(D[o], D[o + 1], D[o + 2], D[o + 3], D[o + 4], D[o + 5], D[o + 6], D[o + 7], D[o + 8], D[o + 9], D[o + 10], D[o + 11], 0, 0, 0, 1).decompose(p3, q, s3); // prettier-ignore
            };
            // DIE ZEILEN, DIE SEINE INSTANZ LIEST (stand-lebt, wie der Knoten `_gangSatzKnoten`): die Zeile `hs` und die nächste
            // ihres Zyklus (`STAND.zeilen` je Stand und tragendem Bein), gemischt im Anteil `an` (`aGang.w`)
            const KC = window.__koerperCore;
            const [NZ, ZY] = [KC.STAND.zeilen, KC.STAND.zyklus];
            const qC = new T.Quaternion();
            const liesStand = (hs, an, p, q) => {
                const k = hs % NZ;
                lies(Z.n * Z.baender + hs, p, q);
                if (!(an > 0)) return q;
                lies(Z.n * Z.baender + hs - k + ((k + 1) % NZ), p, qC);
                const v = q.dot(qC) < 0 ? -1 : 1;
                return q.set(q.x + (v * qC.x - q.x) * an, q.y + (v * qC.y - q.y) * an, q.z + (v * qC.z - q.z) * an, q.w + (v * qC.w - q.w) * an).normalize(); // prettier-ignore
            };
            // (die Pose des nahen Wegs zur Uhr t für die Person `person` — ihr Gewichtswechsel, `rig.standPerson` wie im Takt,
            // `_tickBewohner`; ohne Person nennt das Gemüt der Zeile ihr Bein, wie der Ofen backt —, eingeschwungen wie das Backen,
            // `leibRigEingeschwungen`)
            const pose = (gm, je, t = 0, person = undefined) => {
                rig.standPerson = person;
                window.__koerperCore.leibRigEingeschwungen(g.userData.rig);
                r._animateHuman(g, t, 0, false, false, gm);
                r._leibMatrix(g);
                const P = r._bewohnerRaumStellen(S, g);
                inv.copy(P.wurzel.matrixWorld).invert();
                Z.knochen.forEach(({ q, j, nm }, p) => {
                    if (!namen.includes(nm)) return;
                    mA.multiplyMatrices(inv, P.teile[nm].matrixWorld)
                        .multiply(q.m.skeleton.boneInverses[j])
                        .multiply(q.m.bindMatrix)
                        .decompose(p3, qA, s3);
                    je(p, qA);
                });
            };
            // (der neutrale Bezug zu den Bedingungen der Zeile 0, wie der Ofen sie backt, `_bewohnerGangPose`: ihr Gemüt nennt ihr
            // Bein, ihre Uhr die Mitte ihres Teils des Zyklus — bis mittag-heiler stand das Modell hier ohne Gemüt zur Uhr 0 auf dem
            // Bein SEINER Person, und die Körper-Ruhe trug das fremde Bein mit: 2,27°)
            pose(
                r._bewohnerStandGemuet(0),
                (p, q) => {
                    nahe0.set(p, q.clone());
                    lies(Z.n * Z.baender, p, qB);
                    satz0.set(p, qB.clone());
                    // DIE KÖRPER-RUHE (gemessen, nie geurteilt): der neutrale Stand des Modells gegen den des Satzes — die Arme hängen
                    // am Leib nach SEINEM Bau (koerper `leibBauArme`), im Satz nach dem der Vorlage
                    haltung.ruheGrad = Math.max(haltung.ruheGrad, q3(winkel(q, qB)));
                },
                r._bewohnerStandZeit(0)
            );
            const neutral = A.MOTION_PROFILE_MAP.koerper.idle;
            for (const b of liste) {
                if (!b.leib || b.leib.userData._satz !== true || b.weg || b._gaitW > 0 || b.drinnen) continue;
                if (!b.satzOrt || !(b.satzOrt[1] >= 0)) continue;
                const gm = r._bewohnerGemuet(b);
                const name = r._koerperMotionName(false, gm);
                // WAS ER JETZT LIEST, GEGEN DAS, WAS SEIN NAHER LEIB JETZT STELLT (mittag-heiler, stand-lebt 3): im Satz die Zeile
                // und der Anteil SEINER Instanz (der Täter bleibt wirksam), nah der EINE Weg des Spiels für IHN — sein Gemüt, seine
                // Person (`atem / 10`: ihr tragendes Bein, koerper `leibStandBein`) zur Uhr, die seine Instanz zeigt (die Uhr ihrer
                // Zeile samt Anteil, `leibStandZeile` — die letzte an seiner Uhr `uhr + atem`: der Satz rückt im Takt des Stands,
                // `_bewohnerStandTakt`). Bis hier stand das Modell zur Uhr der Zeile auf dem Bein seiner EIGENEN Person: jeder Stand
                // lag über 1° (idle 2,271° = die Körper-Ruhe), sobald die Zeilen ihr tragendes Bein nannten
                const hs = Math.floor(aG.getY(b.satzOrt[1]) / 2);
                const an = aG.getW(b.satzOrt[1]) - Math.floor(aG.getW(b.satzOrt[1]));
                const u = (b.uhr || 0) + (b.atem || 0);
                let dU = (((u - (ZY * ((hs % NZ) + 0.5 + an)) / NZ) % ZY) + ZY) % ZY;
                if (dU > ZY / 2) dU -= ZY;
                const person = (b.atem || 0) / 10;
                // (im Wechsel des Gewichts gleitet der nahe Leib eine `wechselDauerS` lang, der ferne wechselt im Schritt einer Zeile)
                const uZ = u - dU - (ZY * an) / NZ;
                const imWechsel = Math.abs(KC.leibStandBein(uZ, person)) < 1 || Math.abs(KC.leibStandBein(u - dU, person)) < 1;
                // die Haltung als Drehung GEGEN den neutralen Stand — am nahen Weg und im Satz dieselbe (die Körper-Ruhe fällt heraus)
                const gegen = (t, a) => {
                    let grad = 0;
                    pose(
                        gm,
                        (p, q) => {
                            liesStand(hs, a, p, qB);
                            const dN = q.clone().normalize().multiply(nahe0.get(p).clone().normalize().invert());
                            const dS = qB.clone().normalize().multiply(satz0.get(p).clone().normalize().invert());
                            grad = Math.max(grad, winkel(dN, dS));
                        },
                        t,
                        person
                    );
                    return grad;
                };
                // DAS URTEIL AN DER ZEILE (zur Uhr ihrer Mitte: was der Ofen buk, gegen den nahen Weg für IHN) — und GEMESSEN, was
                // zwischen zwei Zeilen steht (sein Anteil jetzt): der Satz mischt `STAND.zeilen` Zeilen je Zyklus gerade, der nahe
                // Leib fährt den Bogen seiner Geste (koerper `leibTunWert`, `leibGesteWert`)
                const [grad, zw] = [gegen(uZ, 0), an > 0 ? gegen(u - dU, an) : 0];
                haltung.n++;
                if (name !== neutral) haltung.mit++;
                if (imWechsel) {
                    haltung.wechsel = (haltung.wechsel || 0) + 1;
                    haltung.wechselGrad = Math.max(haltung.wechselGrad || 0, q3(Math.max(grad, zw)));
                    continue;
                }
                haltung.verzugS = Math.max(haltung.verzugS || 0, q3(Math.abs(dU)));
                haltung.je[name] = Math.max(haltung.je[name] || 0, q3(grad));
                haltung.zwischen[name] = Math.max(haltung.zwischen[name] || 0, q3(zw));
                if (zw > haltung.zwischenGrad) [haltung.zwischenGrad, haltung.zwischenWer] = [q3(zw), `${wer(b)} (${b.akt}: ${name})`];
                if (grad > haltung.maxGrad) [haltung.maxGrad, haltung.wer] = [q3(grad), `${wer(b)} (${b.akt}: ${name})`];
            }
            // das Modell steht wieder in seiner eigenen Pose
            rig.standPerson = modell.atem / 10;
            r._animateHuman(g, modell.uhr + modell.atem, modell.walkPhase || 0, !!modell.weg, false, r._bewohnerGemuet(modell), modell._gait); // prettier-ignore
            r._leibMatrix(g);
        };
        // DIE GESTALT DES STANDS IM SATZ (w28-gestalt, das zweite Urteil neben der Haltung): wer im Satz steht, steht in der Gestalt
        // seines nahen Leibs. Je Bewohner im Satz die bedeckte Breite (die Summe der x-Strecken der Scheibe, wie sie das Bild von vorn
        // füllt) an Schulter, Taille und Hüfte als Anteil der Körperhöhe — am Satz gelesen, wie ihn die Welt zeichnet: der Punkt aus
        // SEINER Zeile der Ton-Tafel (`aGang.z`), die Breite aus SEINER Instanz-Matrix, die Vorlage der Stufe an diesem Punkt
        // (`_leibRaumLeib`) — gegen den nahen Leib seiner Gestalt (die Hüllen ihrer Vorlage im Ofen, ihre Geometrie × seine Breite).
        // Die Achsen des Baus trägt nah der Knochen, fern der Punkt: sie stehen im Vergleich am Kanon (ihr Leser: gate:mensch-anatomie
        // `leser.menge`). Bis hier stand der Satz am Punkt des eigenen Genoms, schmal gegossen, und der Leib an der nächsten Gestalt:
        // Taille bis 39 %, Schulter bis 17,5 % neben dem Leib (40 Bewohner, Ofen).
        const gestalt = { n: 0, gestalten: 0, max: 0, wer: "", mass: "", je: [0, 0, 0] };
        const gestaltK = { n: 0, gestalten: 0, max: 0, wer: "", mass: "", je: [0, 0, 0] }; // (das Konto des Täters bewohner-kreuz)
        const gestaltMessen = () => {
            const Z = S.satz;
            const kc = window.__koerperCore;
            if (gestalt.n || !Z || !Z.fertig || !Z.leib || !S.raum) return;
            const q2 = Z.knochen.map((k) => k.q).find((q) => q.raum && q.m && q.m.geometry === Z.leib.geometry) || Z.knochen.map((k) => k.q).find((q) => q.raum);
            if (!q2) return;
            const [tafel, ix2] = [q2.raum, q2.m.geometry.index.array];
            // die Scheiben: Schulter die größte Breite y 4,4…4,9 E · Taille die kleinste 3,5…4,1 · Hüfte die größte 2,9…3,3 (am
            // Kanon des Skeletts: Hüfte 3,18 · Schulter 4,91 · Kopf-Gelenk 5,33 E, die Höhe des Maßes)
            const breite = (T3, y) => {
                const seg = [];
                for (const t of T3) {
                    let [a, b] = [Infinity, -Infinity];
                    for (let k = 0; k < 3; k++) {
                        const [p, q] = [t[k], t[(k + 1) % 3]];
                        if ((p[1] - y) * (q[1] - y) > 0 || p[1] === q[1]) continue;
                        const x = p[0] + ((y - p[1]) / (q[1] - p[1])) * (q[0] - p[0]);
                        [a, b] = [Math.min(a, x), Math.max(b, x)];
                    }
                    if (b >= a) seg.push([a, b]);
                }
                seg.sort((p, q) => p[0] - q[0]);
                let [sum, e] = [0, -Infinity];
                for (const [a, b] of seg) {
                    if (a > e) sum += b - a;
                    else if (b > e) sum += b - e;
                    e = Math.max(e, b);
                }
                return sum;
            };
            const band = (T3, a, b, min) => {
                let w = min ? Infinity : -Infinity;
                for (let y = a; y <= b + 1e-6; y += 0.05) w = min ? Math.min(w, breite(T3, y)) : Math.max(w, breite(T3, y));
                return w / 5.33;
            };
            const masse = (T3) => [band(T3, 4.4, 4.9, false), band(T3, 3.5, 4.1, true), band(T3, 2.9, 3.3, false)];
            const dreiecke = (P, I, aus = []) => {
                for (let t = 0; t < I.length; t += 3) aus.push([0, 1, 2].map((k) => [P[3 * I[t + k]], P[3 * I[t + k] + 1], P[3 * I[t + k] + 2]]));
                return aus;
            };
            // der nahe Leib je Gestalt: die Hüllen mit Skelett (ohne Haar und Auge), am Kanon ihrer Breite
            const [nah, nahAkte] = [new Map(), new Map()];
            // (die Vorlage des Ofens, aus der `_buildHumanGroup` jeden nahen Leib dieser Gestalt stellt — gelesen, nie gegossen)
            S.gestalten.forEach((G, gi) => {
                const da = A._tierOfenMemo && A._tierOfenMemo.get(G.keys[0]);
                if (!da || !da.root) return;
                const T3 = [];
                da.root.traverse((o) => {
                    const kl = String((o.userData && o.userData.__klasse) || (o.material && o.material.userData && o.material.userData.__klasse) || "");
                    if (!o.isSkinnedMesh || !o.geometry.index || /hair|haar|eye|iris|pupil|cornea|brow|braue|lash/i.test(kl)) return;
                    dreiecke(o.geometry.attributes.position.array, o.geometry.index.array, T3);
                });
                if (T3.length) nah.set(gi, masse(T3));
                // (für die Akte: die Dreiecke und die Gelenke des nahen Leibs in SEINEM Raum — die Bind-Lage jedes Knochens)
                const gel = new Map();
                da.root.traverse((o) => {
                    if (!o.isSkinnedMesh || !o.skeleton) return;
                    o.skeleton.bones.forEach((bn, i) => gel.has(bn.name) || gel.set(bn.name, new T.Matrix4().copy(o.skeleton.boneInverses[i]).invert().elements[13])); // prettier-ignore
                });
                if (T3.length) nahAkte.set(gi, { T3, gel });
            });
            gestalt.gestalten = gestaltK.gestalten = nah.size;
            // die Achsen des Baus am Kanon (der Punkt seiner Gestalt: sie gießt im Kanon des Skeletts), jede andere aus der Zeile des Bewohners
            const kanon = S.gestalten.map((G) => kc.leibRaumPunkt(G.dK));
            const bau = kc.LEIB_RAUM.achsen.map((a) => kc.BAU_GESETZ.achsen.some((q) => q.achse === a.achse));
            const mitte = kc.LEIB_RAUM.achsen.map((a) => (a.knoten.length - 1) / 2);
            const tex = r._tonTafel();
            const [D, breiteT, nT] = [tex.image.data, tex.image.width, kc.MENSCH_TON.length];
            const aG = Z.leib.geometry.attributes.aGang;
            const [m4, p3, q4, s3] = [new T.Matrix4(), new T.Vector3(), new T.Quaternion(), new T.Vector3()];
            const NAMEN = ["Schulter", "Taille", "Hüfte"];
            const lage = new Float32Array(tafel.n * 3);
            const ki = kc.LEIB_RAUM.achsen.findIndex((a) => a.kreuz);
            for (const b of liste) {
                if (!b.leib || b.leib.userData._satz !== true || !b.satzOrt || !(b.satzOrt[1] >= 0) || !nah.has(b.gestalt)) continue;
                const o = (Math.round(aG.getZ(b.satzOrt[1])) * breiteT + nT) * 4;
                // Täter (Selbsttest): der Satz ohne Gestalt — jede Instanz liest die Mitte des Leib-Raums (die Vorlage)
                const punkt = mitte.map((m, ai) => (bau[ai] ? kanon[b.gestalt][ai] : hat("bewohner-gestalt") ? m : D[o + ai]));
                Z.leib.getMatrixAt(b.satzOrt[1], m4);
                m4.decompose(p3, q4, s3);
                const n0 = nah.get(b.gestalt).map((x) => x * b.breite);
                // je Bewohner das Maß des Satzes gegen nah, ins Konto G; die Zelle des Leib-Raums am Schlimmsten: Ton, Masse und der
                // Wert der Ecke Ton × Masse (koerper LEIB_RAUM `kreuz`)
                const zaehle = (G, P) => {
                    const fern = masse(dreiecke(A._leibRaumLeib(tafel, P, lage), ix2)).map((x) => (x * s3.x) / s3.y);
                    G.n++;
                    fern.forEach((x, k) => {
                        const pct = Math.abs((x - n0[k]) / n0[k]) * 100;
                        G.je[k] = Math.max(G.je[k], q3(pct));
                        const d = b.genom ? r._dialsAusGenom(b.genom) : {};
                        const zelle = ki >= 0 ? `; Ton ${q3(d.tone)}, Masse ${q3(d.mass)}, Achse ${kc.LEIB_RAUM.achsen[ki].achse} ${q3(P[ki] * 2 - 1)}` : ""; // prettier-ignore
                        if (pct > G.max) [G.max, G.wer, G.mass] = [q3(pct), `${wer(b)} (Gestalt ${b.gestalt})`, NAMEN[k] + zelle];
                    });
                    return fern;
                };
                const fern = zaehle(gestalt, punkt);
                // Täter (Selbsttest): die Tafel ohne die Ecke Ton × Masse — ihre Achse liest die Mitte (0), im eigenen Konto
                if (hat("bewohner-kreuz")) zaehle(gestaltK, mitte.map((m, ai) => (ai === ki ? m : bau[ai] ? kanon[b.gestalt][ai] : D[o + ai])));
                // die Akte (nur gelesen, kein Urteil): je Gestalt das Höchste je Maß, das schlechteste Kind und der schlechteste Erwachsene
                const pcts = fern.map((x, k) => ((x - n0[k]) / n0[k]) * 100);
                const zl = akte.zeilen.get(b.gestalt) || [0, 0, 0];
                akte.zeilen.set(b.gestalt, zl.map((v, k) => (Math.abs(pcts[k]) > Math.abs(v) ? q3(pcts[k]) : v)));
                const schlimm = Math.max(...pcts.map(Math.abs));
                const art = b.rolle === "kind" ? "kind" : "gross";
                if (!akte[art] || schlimm > akte[art].schlimm) akte[art] = { b, schlimm, pcts, punkt: punkt.slice(), s3: s3.clone() };
            }
            // DIE SCHEIBE AM LEIB? je Maß die Höhe y, an der das Band seine Breite fand (von–bis des Bands, der Kanon `:710`), die Breite
            // nah und im Satz (E), die Körperhöhe des nahen Leibs (E, und in cm über die Höhen-Skala der Instanz) und die Gelenke des
            // nahen Leibs (Bind-Lage, E) — liegt die Scheibe am Kind an Hüfte und Schulter, oder an Hand und Oberschenkel?
            const bandY = (T3, a, e, min) => {
                let [w, y0] = [min ? Infinity : -Infinity, a];
                for (let y = a; y <= e + 1e-6; y += 0.05) {
                    const v = breite(T3, y);
                    if (min ? v < w : v > w) [w, y0] = [v, y];
                }
                return [w, y0];
            };
            const BAENDER = [[4.4, 4.9, false], [3.5, 4.1, true], [2.9, 3.3, false]]; // prettier-ignore
            // (die Akte urteilt nicht: bricht ihr Lesen, steht der Bruch in ihr, das Urteil der Gestalt bleibt)
            try {
                akteLesen(BAENDER, bandY, nahAkte, tafel, lage, ix2, dreiecke, NAMEN, breite);
            } catch (e) {
                akte.fehler = String((e && e.message) || e);
            }
            gestalt.akte = {
                zeilen: [...akte.zeilen].sort((p, q) => p[0] - q[0]).map(([gi, v]) => `G${gi} (${q3(S.gestalten[gi].J ?? NaN)} J): ${v.join(" · ")}`),
                kind: akte.kindZeile || null,
                gross: akte.grossZeile || null,
                kindProfil: akte.kindProfil || null,
                grossProfil: akte.grossProfil || null,
                kindBau: akte.kindBau || null,
                grossBau: akte.grossBau || null,
                fehler: akte.fehler || null,
            };
        };
        const akteLesen = (BAENDER, bandY, nahAkte, tafel, lage, ix2, dreiecke, NAMEN, breite) => {
            for (const art of ["kind", "gross"]) {
                const a = akte[art];
                if (!a) continue;
                const { b, s3: sk } = a;
                const N = nahAkte.get(b.gestalt);
                const TF = dreiecke(A._leibRaumLeib(tafel, a.punkt, lage), ix2);
                let [lo, hi] = [Infinity, -Infinity];
                for (const t of N.T3) for (const p of t) [lo, hi] = [Math.min(lo, p[1]), Math.max(hi, p[1])];
                const H = hi - lo;
                // (cm: E × das Maß des Leibs — der Wrap des Rigs trägt f = 8 · PLAYER_KH / 6 m je E (`_buildHumanoidRig`), seine
                // Größe zur Gestalt `groesse` (die Kopf-Höhe seines Genoms über der ihren, `_bewohnerGenome`))
                const mjE = ((8 * A.PLAYER_KH) / 6) * (b.groesse > 0 ? b.groesse : NaN);
                const cm = (e) => Math.round(e * mjE * 100);
                const mass = BAENDER.map(([u, o, min], k) => {
                    const [wN, yN] = bandY(N.T3, u, o, min);
                    const [wF, yF] = bandY(TF, u, o, min);
                    const [n1, f1] = [wN * b.breite, (wF * sk.x) / sk.y];
                    return `${NAMEN[k]} ${q3(a.pcts[k])} % y ${u}–${o} E (nah bei ${q3(yN)}, Satz bei ${q3(yF)}): nah ${q3(n1)} E = ${cm(n1)} cm, Satz ${q3(f1)} E = ${cm(f1)} cm, Δ ${cm(f1 - n1)} cm`; // prettier-ignore
                });
                const gel = [...N.gel].map(([nm, y]) => `${nm} ${q3(y)}`);
                // das Profil der bedeckten Breite (E, nah / Satz) von 2,5 bis 5,0 E je 0,1 — wo die Scheibe auf dem Leib liegt
                const prof = [];
                for (let y = 2.5; y <= 5.0 + 1e-6; y += 0.1) prof.push(`${q3(y)}:${q3(breite(N.T3, y) * b.breite)}/${q3((breite(TF, y) * sk.x) / sk.y)}`);
                akte[art + "Profil"] = prof.join(" ");
                // (für den Nachbau in Node: die Dials seiner Gestalt, sein Punkt im Leib-Raum, seine Breite und die der Vorlage der Siedlung)
                akte[art + "Bau"] = { dK: S.gestalten[b.gestalt].dK, f: S.gestalten[b.gestalt].f, punkt: Array.from(a.punkt), breite: b.breite, sx: sk.x, sy: sk.y, raum: S.raum && S.raum.dK, raumF: S.raum && S.raum.f }; // prettier-ignore
                akte[art + "Zeile"] = `${wer(b)} (Gestalt ${b.gestalt}, Alter ${q3(b.genom ? b.genom.alter : NaN)}, m je E ${q3(mjE)}, Satz-Skala ${q3(sk.y)}): Körperhöhe ${q3(H)} E = ${cm(H)} cm (Fuß ${q3(lo)}) · ${mass.join(" · ")} · Gelenke ${gel.slice(0, 40).join(", ")}`; // prettier-ignore
            }
        };
        const akte = { zeilen: new Map(), kind: null, gross: null };
        // DER PLATZ (mensch.K2): jeder hat einen Stand am Platz, seinem Rand oder seinen Gassen (bis 12 m über ihn hinaus) — auch
        // wo die Spur der Wagen ihn trifft: trägt der Platz neben ihr keinen Ort seines Gesetzes, fällt der Stand
        // (`_bewohnerOhneStand`), und die Linse nennt den Plan, der zu wenig Platz bietet, an seinen Leuten
        // Täter (Selbsttest), gezählt und zurück: sechs ohne Platz
        const platz6 = liste.slice(0, 6).map((b) => b.orte.platz);
        if (hat("bewohner-daheim")) for (const b of liste.slice(0, 6)) b.orte.platz = null;
        const platzR = Math.hypot(pz.ex, pz.ez) + 12;
        const ohnePlatz = liste.filter((b) => !(b.orte.platz && ab(b.orte.platz, pc) <= platzR));
        platz6.forEach((p, i) => (liste[i].orte.platz = p));
        // DIE WIEDERKEHR (mensch.K2 Staffel 2): wer blieb, sah jede Lage; wer nach 1 h Abwesenheit kommt, findet sie (≤ 2 m)
        const Sx = () => r._bewohnerSiedlungen.get(S.key).liste || [];
        const lagen = () => new Map(Sx().map((b) => [`${wer(b)}:${b.same}`, b.leib && b.leib.position.clone()]));
        const blieb = new Map();
        // (der Heimkehrer kommt am Tag der Prozesse, an dem der Bleibende sah: der Lebenslauf liest ihn, `_weltTag` — der Zug am
        // Regler der Uhr bewegt keine Krankheit; bis bewohner-satz las er den Tag der Sicht, und wer am Morgen krank daheim saß,
        // stand nach dem Zug über Mitternacht gesund 34 m fort an seinem Werk)
        const merke = () => blieb.set(s.timeOfDay * 24, lagen());
        // DIE ZERLEGUNG DER WIEDERKEHR (je Prüf-Stunde, nur gelesen): der Rückstand des Bleibenden hinter seinem Tag (`rueck`,
        // `_bewohnerGehen` — die Länge, um die ihn die Ankunft weiter längs seines Wegs stellt), sein gegangener Weg seit der Wende
        // und die Sekunden, die er mit Weg stand (Vorrang der Fahrbahn, Ausweichen) seit der letzten Prüf-Stunde
        const [zuege, warten] = [new Map(), new Map()];
        const zug = () => new Map(Sx().map((b) => [`${wer(b)}:${b.same}`, { rueck: b.rueck || 0, gegangen: b.gegangen || 0, warten: warten.get(b) || 0, tempo: b.tempo }])); // prettier-ignore
        let haendlerFehlt = [];
        // ENG GESCHNITTEN (`--art gestalt`: die Akte der Gestalt neben dem echt-Job, Deckel 180 s — Form und Lage, keine Zeit): kein
        // Tag, nur die Gestalt des Stands im Satz am Tag-Beginn (12,5 Uhr, wie die Messung des Tags um 12,5 Uhr), bis der Satz steht
        if (opts && opts.art === "gestalt") {
            for (let k = 0; k < 600 && !gestalt.n; k++) {
                takt(DT, SD);
                if (k % 10 === 9) gestaltMessen();
            }
            return { nur: "gestalt", gestalt };
        }
        // ENG GESCHNITTEN (`--art wiederkehr`: die Zerlegung der Wiederkehr neben dem echt-Job): derselbe Tag, ohne Gang-Fenster und
        // ohne die Messungen der Stunde — nur die Lagen der Prüf-Stunden und die Wiederkehr
        // (`--art wiederkehr:<id>`: dazu je Prüf-Stunde die Zeile jedes Leibs, dessen Name die id trägt)
        const eng = opts && /^wiederkehr(:|$)/.test(String(opts.art || ""));
        const engWer = eng ? String(opts.art).split(":")[1] || null : null;
        // (`--art wiederkehr:<id>:<messung>`: GENAU EINE Messung der Stunde zugeschaltet — haltung · blick · gestalt)
        const engMit = eng ? String(opts.art).split(":")[2] || null : null;
        // (… `:gang`: das Gang-Fenster mit seinen Messern — Können und Gang des Satzes)
        const engGang = engMit === "gang";
        const engMessung = { haltung: () => haltungMessen(), blick: () => blickMessen(), gestalt: () => gestaltMessen() }[engMit] || null; // prettier-ignore
        if (engMit && !engMessung && !engGang) throw new Error(`bewohner: --art wiederkehr:<id>:${engMit} — keine Messung dieses Namens`);
        for (let i = 1; i <= 240; i++) {
            const stunde = (s.timeOfDay * 24 + 0.1) % 24;
            const um = (h) => Math.abs(stunde - h) < 0.05;
            const SZ = saetze();
            for (let k = 0; k < takte; k++) {
                takt(DT, SD);
                for (const b of Sx()) if (b.weg && !b.drinnen && !(b.tempoJetzt > 0)) warten.set(b, (warten.get(b) || 0) + DT);
            }
            // DAS GANG-FENSTER: die Wege zum Werk, zum Platz, nach Hause, 10 s zu 1/60 s (eng: derselbe Gang, ohne seine Messer)
            if ([7.5, 12, 17.2].some(um) && eng && !engGang) for (let k = 0; k < 600; k++) takt(1 / 60, SD);
            if (eng && !engGang) {
                if (engMessung && [10, 12.5, 19].some(um)) engMessung();
                if (i % 15 === 0) [merke(), zuege.set(s.timeOfDay * 24, zug()), warten.clear()];
                continue;
            }
            if ([7.5, 12, 17.2].some(um)) {
                gang.luecke(); // das Fenster beginnt jede Spur neu
                koennen.fenster();
                for (let k = 0; k < 600; k++) {
                    takt(1 / 60, SD);
                    koennen.messen(1 / 60);
                    // Täter (Selbsttest): jede Instanz des Satzes steht in der Phase 0
                    if (hat("bewohner-gleiten"))
                        for (const m of SZ) {
                            const a = m.geometry.attributes.aGang;
                            if (a) for (let q = 0; q < a.count; q++) a.setX(q, 0);
                        }
                    gangMessen(SZ);
                }
                koennen.ende();
            }
            if (eng) {
                if (i % 15 === 0) [merke(), zuege.set(s.timeOfDay * 24, zug()), warten.clear()];
                continue;
            }
            z.alsLeib = Math.max(z.alsLeib, L.filter((g) => g.visible && !g.userData._drinnen).length);
            aktTempoMessen();
            // die Soll-Orte: am Ort (≤ 1,5 m, gezeichnet) · drinnen (an der Tür) · unterwegs (sein Weg zu DIESEM Soll begann
            // eben oder schrumpfte um die Hälfte dessen, was sein Tempo seit dem letzten Ereignis trägt)
            for (const b of planFn ? liste : []) {
                const o = b.orte;
                const sh = (stunde + (hat("bewohner-plan6") ? 6 : 0)) % 24;
                // der Plan des Kerns, bit-gleich je Same (der Regen der Welt, wie der Wirt ihn reicht)
                const planJetzt = () => planFn(b.same, b.rolle, sh, o, r._weatherFieldFor().rain);
                if (JSON.stringify(planJetzt()) !== JSON.stringify(planJetzt())) planGleich = false;
                // DAS SOLL IST DAS DES WIRTS (`_bewohnerSoll`: der Plan des Kerns samt dem Regen an der Tür und dem Kranken, der daheim
                // bleibt — der Lebenslauf). Bis bewohner-satz las die Linse den Plan des Kerns allein, einen Zwilling des Solls: der
                // Kranke saß daheim, wie sein Gesetz es will, und die Linse zählte ihn fehlend (Steintal wohnhaus/feld #431794: 57 %)
                const soll = r._bewohnerSoll(b, sh);
                const ziel = soll.ziel;
                const g = b.leib;
                const alt = vorher.get(b);
                const rest = b.ziel === ziel && Number.isFinite(b.wegRest) ? b.wegRest : null;
                const unterwegs =
                    rest !== null && (!alt || alt.ziel !== ziel || alt.rest - rest >= 0.5 * b.tempo * takte * DT);
                const da = ab(g.position, ziel) < 1.5 && gezeichnet(g) !== soll.drinnen;
                treffer.set(b, (treffer.get(b) || 0) + (da || unterwegs ? 1 / 240 : 0));
                vorher.set(b, { ziel: b.ziel, rest });
            }
            if (um(10)) {
                z.schmiede10 = anStation();
                blick10 = [blickZaehlen("ego", L), blickZaehlen("third", L)];
            }
            if ([10, 12.5, 19].some(um)) blickMessen();
            if ([10, 12.5, 19].some(um)) haltungMessen();
            if ([10, 12.5, 19].some(um)) gestaltMessen();
            if (um(12.5)) haendlerFehlt = ohneHaendler(S, true);
            if (um(2)) z.schmiede2 = anStation();
            if (i % 15 === 0) {
                merke(); // je 1,5 h
                zuege.set(s.timeOfDay * 24, zug());
                warten.clear();
            }
        }
        // gezählt: ein Leib mit Rig, der im Tag ging
        const gegangen = (g) => liste.some((b) => b.leib === g && SD.wSpur.get(b).gesamt > 0.5);
        // DIE STÄNDE (`standRaum`). Täter (Selbsttest), gezählt und zurück: der zweite Stand 0,3 m neben dem Punkt vor der ersten Tür
        const [s1, v0] = [liste.flatMap((b) => Object.values(b.orte)).filter((o) => o?.ur)[1], liste[0].orte.vor];
        const alt = [s1.x, s1.z];
        if (hat("bewohner-stapel")) [s1.x, s1.z] = [v0.x + 0.3, v0.z];
        const stapel = standRaum(liste);
        // Täter (Selbsttest), gezählt und zurück: derselbe Stand im Tritt des ersten Marktstands des Plans (ohne Stand: im ersten Brunnen)
        const stk = (S.plan.staende || [])[0] || (S.plan.brunnen || [])[0];
        if (hat("bewohner-im-stand") && stk) [s1.x, s1.z] = [S.ox + stk.x, S.oz + stk.z];
        const imStueck = standImStueck(liste, S);
        [s1.x, s1.z] = alt;
        const unter = liste.filter((b) => !(treffer.get(b) >= 0.9));
        // der Heimkehrer geht 1 h vor jeder Prüf-Stunde fort und findet die neu Geborenen (Takt 0). Täter: geboren am Ziel
        const wiederkehr = async () => {
            const ab0 = [];
            if (hat("bewohner-wiederkehr")) decke("_bewohnerAnkunft", () => () => {}, ab0);
            const [ueber, P, je] = [[], pm.clone(), new Map()];
            let [n, maxM, weit] = [0, 0, null];
            for (const [T, sah] of blieb) {
                pm.x = P.x + A.AUTO_SETTLEMENT.nearM * A.BEWOHNER.fernFaktor + 80;
                r._uhrSetzen(((T + 23) / 24) % 1, "regler");
                leute(0); // fern gehen die Leiber
                r._uhrSetzen(T / 24, "regler");
                pm.copy(P);
                // die Vorlagen der Gestalten kommen aus dem Faden zurück (die Fortgegangenen gaben sie frei): die Freigabe
                // der Foundry wie je Bild, die Uhr steht — das Werk der Leute ohne Zeit (`leuteTakt`), bis jeder zurück ist
                for (const weiter = W.__deckel("bewohner: die Wiederkehr", 60); weiter(); await sleep())
                    if (
                        (r._tickFoundryIngest(),
                        leuteTakt(),
                        Sx().length && Sx().every((b) => b.leib !== null && !b.ankunft))
                    )
                        break;
                const kam = lagen();
                for (const [id, v] of sah) {
                    const d = v && kam.get(id) ? kam.get(id).distanceTo(v) : NaN;
                    if (d > maxM) weit = id;
                    [n, maxM] = [n + 1, Math.max(maxM, d)];
                    const zg = (zuege.get(T) || new Map()).get(id);
                    const zl = zg ? ` (Rückstand ${q3(zg.rueck)} m, gegangen ${q3(zg.gegangen)} m, gewartet ${q3(zg.warten)} s, Tempo ${q3(zg.tempo)} m/s)` : ""; // prettier-ignore
                    (je.get(id) || je.set(id, []).get(id)).push(`${q3(T)} Uhr ${q3(d)} m${zl}`);
                    if (!(d <= 2)) ueber.push(`${id} um ${q3(T)} Uhr ${q3(d)} m${zl}`);
                }
            }
            for (const f of ab0) f();
            // der Weiteste je Prüf-Stunde: die Lage des Bleibenden gegen die der Ankunft (aus Plan und Uhr), zerlegt
            const ueberWer = [...new Set(ueber.map((u) => u.split(" um ")[0]))];
            return { n, maxM: q3(maxM), ueberN: ueber.length, ueber: ueber.slice(0, 5), weitester: weit ? `${weit}: ${je.get(weit).join(" · ")}` : null, ueberJe: ueberWer.map((id) => `${id}: ${je.get(id).join(" · ")}`), gesucht: engWer ? [...je].filter(([id]) => id.includes(engWer)).map(([id, z]) => `${id}: ${z.join(" · ")}`) : undefined }; // prettier-ignore
        };
        if (eng) return { nur: "wiederkehr", wiederkehr: await wiederkehr(), gestalt: engMit === "gestalt" ? gestalt : undefined, haltung: engMit === "haltung" ? haltung : undefined }; // prettier-ignore
        // Täter (Selbsttest) im eigenen Fenster nach dem Tag: der Teleport an den Soll-Ort, eine Spielstunde nach der Ankunft
        // um 7 Uhr, mit eigenem Messer
        if (hat("bewohner-sprung")) {
            await uhrAuf(7, "bewohner: der Morgen", alleDa);
            const SP = wegeMesser(liste);
            for (let k = 0; k < 10 * takte; k++) {
                takt(DT, SP);
                for (const b of liste) if (b.ziel) b.leib.position.set(b.ziel.x, b.leib.position.y, b.ziel.z);
            }
            sicht["bewohner-sprung"] = { wege: SP.zahl() };
        }
        if (hat("bewohner-kreuz")) sicht["bewohner-kreuz"] = { gestalt: gestaltK };
        return Object.assign(z, {
            haeuser: haeuser.length,
            sollSumme,
            leiber: L.length,
            quote: sollSumme > 0 ? q3(L.length / sollSumme) : null,
            leer: leer.slice(0, 6),
            leerN: leer.length,
            imBlick: {
                ego: blick10[0].filter(gegangen).length,
                third: blick10[1].filter(gegangen).length,
            },
            nahLeiber: A.BEWOHNER.nahLeiber,
            planGleich,
            trefferMin: liste.length ? q3(Math.min(...liste.map((b) => treffer.get(b) || 0))) : null,
            unter: unter.slice(0, 5).map((b) => `${wer(b)}: ${Math.round((treffer.get(b) || 0) * 100)} %`),
            unterN: unter.length,
            stationen: stationen.length,
            satzGang: gang.schlupf(),
            koennen: koennen.zahl(),
            aktTempo,
            daheimWerk: daheimWerk(),
            haltung,
            gestalt,
            blick: {
                n: blicke.n,
                quote: blicke.n ? q3(blicke.treffer / blicke.n) : null,
                sektorMax: q3(Math.max(...blicke.sektor) / Math.max(1, blicke.sektor.reduce(addiere, 0))),
            },
            ohnePlatz: ohnePlatz.length,
            ohnePlatzWer: ohnePlatz.slice(0, 4).map(wer),
            stapel,
            imStueck,
            haendlerFehlt,
            staende: (S.plan.staende || []).length,
            huellen: hausE.filter((e) => e._hausHuelle).length,
            wege: SD.zahl(),
            wiederkehr: await wiederkehr(),
            stadt: ort ? undefined : await stadtTag(),
            sicht: taeter ? sicht : undefined,
        });
    });

    // ── begegnung (mensch.K5 Staffel 1, ohne Modell): im Start-Dorf um 10 Uhr (Uhr und Wetter als Wort des Reglers) ein Bewohner,
    // der an seinem Ort steht; der Spieler geht in Ego mit 1,4 m/s aus 9 m schräg vor ihm (der Weg frei von Grundriss und
    // fremdem Stand) durch seinen Stand und 12 m weiter (der Vorbeigang 2 m daneben), dann steht er, bis der Bewohner wieder an
    // seinem Ort steht. Je Gang ab dem Ereignis (der Spieler auf `begegnungM`) die Zeit, bis der Kopf-Knoten (seine
    // Welt-Matrix, wie das Bild ihn zeichnet; im Fenster nach dem echten Frame `_loopRender`) auf 10° zum Spieler zeigt; der
    // kleinste Abstand des Spielers zu ihm und jede Berührung (näher als zwei Kapseln) mit jedem Bewohner draußen. Der
    // Vorbeigang und zwei Gänge ohne Erinnerung (der dritte die Gegenprobe), dann schlägt der Spieler ein Wesen 5 m neben ihm
    // (`damageCreature`, Quelle Spieler) — der Zeuge weicht (`_bewohnerWeichen`, kollektiv#1): sein Stand liegt im Kreis der Tat;
    // steht er wieder, steht er weiter von ihr als sein alter Stand (`fort`), und der vierte Gang geht durch den Stand, den er jetzt hat.
    // Täter (Selbsttest, EIN Lauf): der starre Kopf · kein Reiz (der Blick folgt dem Bewegten nicht) · wer steht, macht keinen Platz ·
    // der Zeuge vergisst · der Zeuge bleibt stehen.
    await buehne("begegnung", async (restore) => {
        const [dt, tag0] = [1 / 60, s.timeOfDay];
        const S = await startDorf(restore);
        const stell = (x, z) => pm.set(x, r.getTerrainHeightAt(x, z) + A.PLAYER_FOOT_OFFSET, z);
        stell(S.ox + S.plan.platz.cx, S.oz + S.plan.platz.cz);
        restore.push(() => r._uhrSetzen(tag0, "regler"));
        r._setWeather("sunny", "regler");
        const da = angekommen(S);
        await bisDa("begegnung: die Leiber", () => !da());
        await uhrAuf(10, "begegnung: 10 Uhr", da);
        await stehtUm("begegnung: das Start-Dorf");
        // DER VERKEHR GEHT MIT (Welle SAMEN), wie im Spiel (`_gameLoopTick`): der Schritt der Wagen vor den Leuten (`_verkehrSchritt`,
        // im Sim-Schritt), nach ihnen Einsteigen, Heimfahrt, Aussteigen (`_tickVerkehr`, im Takt des Bilds). Ohne ihn stand ein Wagen im
        // Zustand „fährt“ still und hielt seine Querung (`_verkehrVorrang`: die Bahn durch den Ort, den er hält) für immer — am
        // Samen-Wurf wartete der Zeuge wohnhaus/schmiede #724672 3 600 Takte am Rand der Fahrbahn vor einem Wagen 25,5 m fort
        // (vlong 1,915 m/s): er wich 0,712 m statt 22,2 m. Der Takt der übrigen Leute-Proben geht noch ohne ihn (offen, `leute`)
        const schritt = () => [takt(dt), r._verkehrSchritt(dt), leute(dt), r._tickVerkehr()];
        // DER WEG: aus 9 m schräg vor ihm (± 0,6 rad zu seinem Blick) durch seinen Stand und 12 m weiter, je halben Meter frei
        // von Grundriss — und derselbe 2 m daneben (der Vorbeigang); wer sonst dort steht, macht dem Spieler Platz
        const offen = (x, z) => r._landAt(x, z) && !["haus", "bau"].includes(r._imGrundriss(x, z, 0.5));
        const frei = (a, u) => [...Array(43).keys()].every((t) => offen(a.x + (u.x * t) / 2, a.z + (u.z * t) / 2));
        // der Vorbeigang 2 m daneben auf der Seite, die die Peilung auf 3 m weitet: ±0,6 rad + atan(2/√5) ≈ 76° neben seinem Blick
        // (der Kopf muss sich wenden, der Leib nicht)
        // EINER, DER ALLEIN GENUG STEHT (w28-stadt-grammatik): die Probe misst die Begegnung mit EINEM. Von den Bewohnern im
        // Nah-Kreis leben höchstens `nahLeiber` der Bedeutendsten (`_tickBewohner`); wer in einer Gruppe der Fünfte ist, steht im
        // Satz seiner Gestalt und wendet den Kopf nicht. Am Markt der Grammatik stehen um 10 Uhr vier Leute des Gasthauses
        // #419347 binnen 3,2 m — der erste Stehende der Liste war ihr Fünfter (Bedeutung 134 gegen 139–241: als Leib im Bild
        // true,false,false,true). Die Gruppe ist eine eigene Klasse, offen im Rumpf der Abgabe.
        const allein = (k) => S.liste.filter((o) => o !== k && o.leib && !o.drinnen && ab(o.leib.position, k.leib.position) < 2 * A.BEWOHNER.begegnungM).length < A.BEWOHNER.nahLeiber - 1; // prettier-ignore
        // DER WEG UM IHN: aus 9 m schräg vor seinem Gesicht (±0,6 rad) durch seinen Stand, der Vorbeigang 2 m daneben — der erste freie
        const wegAm = (p, blick, faecher) => {
            for (const dw of faecher) {
                const u = { x: -Math.sin(blick + dw), z: -Math.cos(blick + dw) };
                const [a, v] = [{ x: p.x - u.x * 9, z: p.z - u.z * 9 }, { x: -2 * Math.sign(dw) * u.z, z: 2 * Math.sign(dw) * u.x }]; // prettier-ignore
                if (frei(a, u) && frei({ x: a.x + v.x, z: a.z + v.z }, u)) return { a, u, v };
            }
            return null;
        };
        const wegUm = (k, faecher = [0.6, -0.6]) => wegAm(k.leib.position, k.leib.rotation.y, faecher);
        // DER FÄCHER DES VIERTEN GANGS (w28-bau-rezept-tuer): der Weich-Ort ist ein Stand des Gesetzes, oft vor Häusern — der
        // Gang sucht den ersten freien von acht Winkeln (0,3–1,2 rad neben seinem Blick: der Kopf wendet sich immer). Bis hier nur
        // ±0,6 rad: im Dorf des Bau-Rezepts stand #946581 4–5 m vor zwei Häusern, beide Wege zu (+0,6 nach 14 m, −0,6 im Haus)
        const FAECHER4 = [0.6, -0.6, 0.9, -0.9, 0.3, -0.3, 1.2, -1.2];
        // DER ORT DER TAT NACH DEM GESETZ (pendler-anschluss): wo der Spieler schlägt, wählt die Probe — wohin der Zeuge flieht, das
        // Gesetz (`_bewohnerWeichOrt`: derselbe Ort, den ihm `_bewohnerWeichen` im Schlag gibt, aus derselben Lage, Stunde und
        // Belegung). Die Tat liegt am ersten freien Punkt der Spirale 5 m neben seinem Stand, nach dem ihn das Gesetz an einen Ort
        // weichen lässt, durch den der vierte Gang geht — das Gesetz des Stands verspricht Raum für einen Gehenden neben ihm
        // (`standRandM`), nie 21 m gerade Bahn im Fächer seines Blicks. Bis hier schlug sie am ersten freien Punkt: seit dem Werk am
        // Weg (die Stände der Pendler an der Tür ihres Werks) floh #946581 an den Stand vor pfarrhaus #16036 (−39,2/−171,1), um ihn
        // trug nur −112° einen Gang (begegnung-starr und begegnung-steht rot aus fremdem Grund); eine Wahl des Zeugen vorab sagte
        // im ganzen Teil 3 den Ort falsch voraus (#809070 floh an −62,7/−147,9, ohne Gang rundum — Uhr und Belegung gehen weiter)
        const tatAm = (k, um = k.ziel) => {
            const stunde = (((s.timeOfDay % 1) + 1) % 1) * 24; // wie der Zeuge sie liest (`_bewohnerZeuge`)
            const belegt = new Set(S.liste.map((x) => x.ziel));
            return spirale(um.x + 5 - P0.x, um.z - P0.z, 4, 1.5, (x, z) => {
                if (!offen(x, z)) return null;
                const t = neben(x, z);
                // DIE ZEUGEN VOR IHM WEICHEN ZUERST und belegen ihren Ort — in der Reihe ihres Schrecks (kollektiv#2,
                // `_bewohnerSchreckTakt`): wer die Tat binnen der Gefahr-Distanz sieht (`_bewohnerSchreckSieht`), erschrickt nach seiner
                // Reaktionszeit (koerper `schreckZeit`) im ersten Takt, dessen Uhr sie erreicht, im selben Takt in der Reihe der Liste;
                // die Wache weicht nie (sie naht). Bis hier galt die Reihe der Liste über zeugeM (das Gesetz vor kollektiv#2: alle im Takt
                // der Tat) — im Start-Dorf des main e80f9c5d sagte sie für kind/kind #16036 −65,4/−188,7, das Gesetz gab −44,8/−192,1
                const B = new Set(belegt);
                const g2 = r._bewohnerSchreckSieht() ** 2;
                const tickVon = (o) => {
                    const tz = window.__koerperCore.schreckZeit(o.same);
                    let [n, u] = [1, dt];
                    while (u < tz) [n, u] = [n + 1, u + dt];
                    return n;
                };
                // (wie `_bewohnerWeichen`: sein altes Weichen fällt, bevor er sein Soll liest — die Frage stellt es danach zurück)
                const weichOrt = (o) => {
                    const alt = o.weichen;
                    o.weichen = null;
                    try {
                        return r._bewohnerWeichOrt(S, o, t, stunde, B);
                    } finally {
                        o.weichen = alt;
                    }
                };
                const nK = tickVon(k);
                const vor = S.liste
                    .map((o, i) => ({ o, i, n: tickVon(o) }))
                    .filter(({ o }) => o !== k && o.leib && !o.drinnen && !o.amSteuer && !o.ankunft && o.ziel && !o.waffe && ab(o.leib.position, t) ** 2 < g2) // prettier-ignore
                    .filter(({ i, n }) => n < nK || (n === nK && i < S.liste.indexOf(k)))
                    .sort((a, c) => a.n - c.n || a.i - c.i);
                for (const { o } of vor) {
                    const V = weichOrt(o);
                    if (V) B.add(V.ort);
                }
                const W = weichOrt(k);
                return W && wegAm(W.ort, Number.isFinite(W.ort.blick) ? W.ort.blick : k.leib.rotation.y, FAECHER4) ? Object.assign(t, { weich: W.ort }) : null; // prettier-ignore
            });
        };
        let [b, w] = [];
        for (const k of S.liste)
            if (!b && !k.drinnen && !k.weg && k.da && allein(k) && (w = wegUm(k)) && tatAm(k)) b = k;
        if (!b) return { fehler: "kein Stehender mit freiem Weg um 10 Uhr, an seinem Stand und am Ort, an den er vor einer Tat neben ihm wiche" }; // prettier-ignore
        const [g, stand] = [b.leib, b.ziel];
        // DER KOPF IM BILD: seine Welt-Matrix (die dritte Spalte: wohin das Gesicht zeigt) gegen den Spieler
        // (den Kopf trägt nur der Leib: in 3 m hat ihn die Nah-Wahl gegeben — fehlt er, bricht die Probe beim Namen)
        const kopf = () => {
            const R = g.userData.rig;
            const d = ab(pm, g.position).toFixed(2);
            if (!R) throw new Error(`begegnung: ${b.rolle} #${b.heim} trägt in ${d} m keinen Leib`);
            return R.head.matrixWorld.elements;
        };
        const gier = (e = kopf()) =>
            Math.abs(grad(wrap(Math.atan2(pm.x - e[12], pm.z - e[14]) - Math.atan2(e[8], e[10]))));
        // DER KOPF ENDET AM RING (w28-leib-im-ring): jenseits des Nah-Kreises gibt der Ring den Leib zurück (bei
        // nahM + nahHystM + ringHystM = 12 m) — dort gibt es keinen Kopf, der sich wenden könnte, die Frage endet. Im Nah-Kreis
        // selbst MUSS er ihn tragen: dort bricht `kopf()` weiter beim Namen
        const traegt = () => !!g.userData.rig || ab(pm, g.position) <= A.BEWOHNER.nahM;
        // EIN GANG (versatz quer zum Weg): je Takt der Kreatur-Takt und die Bewohner, im Fenster der echte Frame aus Ego
        const gang = (v, W = w) => {
            const a = { x: W.a.x + W.v.x * v, z: W.a.z + W.v.z * v };
            stell(a.x, a.z);
            r._spielerLageAlt = null;
            // DER BLICK GEHT MIT (w28-bau-rezept-tuer): der Spieler sieht in seine Richtung, auch ohne Fenster — die Nah-Wahl fragt
            // das Bild (`_bedeutung`), und ein Blick, den keiner setzt, ist der von gestern
            kamera(W.u.x, W.u.z);
            for (let i = 0; i < 60; i++) schritt();
            const z = { zuS: null, dMin: 99, beruehrt: 0, imBild: null };
            for (let l = 0, t = 0, e = null; l <= 21; l += 1.4 * dt, t += dt) {
                stell(a.x + W.u.x * l, a.z + W.u.z * l); // der Lauf: der Kreatur-Takt liest ihn aus der Lage
                schritt();
                kamera(W.u.x, W.u.z);
                if (echt) r._loopRender();
                const d = ab(pm, g.position);
                z.dMin = Math.min(z.dMin, Math.round(d * 1000) / 1000);
                z.beruehrt += S.liste.filter((o) => !o.drinnen && ab(pm, o.leib.position) < 2 * A.PLAYER_WALL_RADIUS).length; // prettier-ignore
                // am Ereignis: der Kopf neben dem Spieler (`amEreignis`) und der Spieler neben dem LEIB des Zeugen (`seitEreignis`:
                // der Vorbeigang kommt von der Seite — der Leib wendet sich dem Reiz nicht zu, `_bewohnerKopf`)
                if (e === null && d <= A.BEWOHNER.begegnungM)
                    [e, z.amEreignis, z.seitEreignis] = [t, Math.round(gier()), Math.round(Math.abs(grad(wrap(Math.atan2(pm.x - g.position.x, pm.z - g.position.z) - g.rotation.y))))]; // prettier-ignore
                if (e !== null && z.zuS === null && traegt() && gier() <= 10)
                    [z.zuS, z.imBild] = [Math.round((t - e) * 1000) / 1000, !!b.nah && (!echt || (g.visible && imBlick(kopf()[12], kopf()[13], kopf()[14])))]; // prettier-ignore
            }
            // der Spieler steht am Ende, bis der Bewohner wieder an seinem Ort steht (der vierte Gang ist der letzte: kein Warten)
            for (let i = 0; W === w && i < 1800 && !(b.da && !b.weg && !b.platz && ab(g.position, stand) < 0.5); i++) schritt(); // prettier-ignore
            return z;
        };
        // DER LAUF: der Vorbeigang, zwei Gänge ohne Erinnerung, der Schlag 5 m neben ihm, der vierte Gang
        let zugebaut = false; // (der Täter „zugebaut“: nach der Flucht ist jeder Punkt Grundriss)
        const lauf = () => {
            g.userData.memory = [];
            // wer im Lauf davor (ein Täter des Selbsttests) wich, kehrt erst an seinen Stand zurück (die Uhr der Probe steht: er
            // liest seinen Plan hier, `_bewohnerZiel`)
            if (b.weichen) [b.weichen, b.ziel] = [null, null];
            r._bewohnerZiel(b, (((s.timeOfDay % 1) + 1) % 1) * 24, true);
            for (let i = 0; i < 3600 && !(b.da && !b.weg && !b.platz && ab(g.position, stand) < 0.5); i++) schritt();
            const G = [gang(1), gang(0), gang(0)];
            const ort = tatAm(b, stand); // im Schlag selbst gefragt: dieselbe Lage, Stunde und Belegung wie das Weichen
            if (!ort) return { fehler: `kein Ort der Tat neben ${wer(b)}, nach dem ihn das Gesetz an einen Ort mit freiem Gang weichen ließe` }; // prettier-ignore
            const opfer = tier(ort, "wesen"); // ohne Ort wirft der Wurf beim Namen
            const tat = { x: opfer.position.x, z: opfer.position.z };
            r.damageCreature(opfer, 1e9, { source: "player" });
            // DER SCHRECK BRAUCHT SEINE REAKTION (kollektiv#2, koerper `schreckZeit`): der Zeuge in der Gefahr-Distanz der Tat
            // erschrickt nach seiner Reaktionszeit, nicht im Takt der Tat — die Probe geht den Takt, bis er erschrickt (höchstens 3 s)
            for (let i = 0; i < Math.ceil(3 / dt) && !(r._kreaturFurchtErinnert(g) > 0); i++) schritt();
            const furcht = r._kreaturFurchtErinnert(g);
            // DER VIERTE GANG GEHT DURCH DEN STAND, AN DEM DER ZEUGE JETZT STEHT (Welle SAMEN): er weicht (`_bewohnerWeichen`, sein
            // Weg beginnt im Schlag) — die Probe wartet, bis er wieder steht, misst dort, wie weit er von der Tat fortging (`fort`, gegen
            // seinen alten Stand), und geht dann aus 9 m schräg vor ihm durch diesen Stand: das Gesetz der Furcht (der Raum, den ein
            // Stehender dem Spieler lässt, `_bewohnerSpielerAbstand` bei Furcht 1: 1,84 m) an einem, der steht. Bis hier begann der
            // Gang am alten Stand im Schlag selbst und lief mit der Flucht um die Wette: am main ging feld #617311 aus dem Weg (d 8,534 m,
            // keine Begegnung — die Zeile bestand, ohne zu messen), am Samen-Wurf floh wohnhaus/schmiede #724672 in den Gang
            // (0,45 m, 31 Takte Berührung, b0b898696, Lauf 44710772496). Wer weicht, geht als Gehender (`_bewohnerAusweichen`) —
            // dass der Spieler ihn auf der Flucht überholen kann, ist ehrlich offen, nicht die Frage dieser Zeile
            // (das Warten gilt dem Ort, den das Gesetz ihm gab — `b.weichen.ort`; im Schlag selbst steht er noch: sein Weg beginnt erst
            // im nächsten Takt, ein Warten auf „steht“ endete dort sofort, fort 0,712 m. Ohne Weichen gibt es nichts zu warten)
            const W4 = b.weichen && b.weichen.ort;
            for (let i = 0; W4 && i < 3600 && !(b.da && !b.weg && !b.platz && ab(g.position, W4) < 0.5); i++) schritt();
            const fort = Math.round((ab(g.position, tat) - ab(stand, tat)) * 1000) / 1000;
            zugebaut = true;
            // (der Fächer um den Blick seines Weich-Orts — dasselbe Maß, nach dem die Tat gewählt ist; der Leib selbst dreht nicht
            // unter jedem Täter dorthin, `_bewohnerKopf`)
            const w4 = wegAm(g.position, W4 && Number.isFinite(W4.blick) ? W4.blick : g.rotation.y, FAECHER4);
            zugebaut = false;
            if (!w4) {
                // (wo er steht und wohin er sieht, und welche der 16 Richtungen um ihn einen Gang tragen — Grad zu seinem Blick)
                const rund = [...Array(16).keys()].map((j) => (j * Math.PI) / 8 - Math.PI).filter((dw) => wegUm(b, [dw]));
                const G4 = b.leib.position;
                const von = W4 && S.liste.find((k) => Object.values(k.orte).includes(W4));
                const wessen = von ? `${wer(von)} ${Object.keys(von.orte).find((n) => von.orte[n] === W4)}${W4.anker ? " an " + W4.anker.x.toFixed(1) + "/" + W4.anker.z.toFixed(1) : ""}${W4.ur ? " ur " + W4.ur.x.toFixed(1) + "/" + W4.ur.z.toFixed(1) : ""}` : "-"; // prettier-ignore
                return { fehler: `kein freier Weg um den Zeugen ${wer(b)} an seinem neuen Stand (${G4.x.toFixed(1)}/${G4.z.toFixed(1)}, Weich-Ort ${W4 ? W4.x.toFixed(1) + "/" + W4.z.toFixed(1) : "-"} der Stand von ${wessen}, das Gesetz sagte vor der Tat ${ort.weich ? ort.weich.x.toFixed(1) + "/" + ort.weich.z.toFixed(1) : "-"}, frei rundum: ${rund.map((dw) => Math.round(grad(dw)) + "°").join(" ") || "keine"})` }; // prettier-ignore
            }
            G.push(gang(0, w4));
            const je = (k) => G.map((x) => x[k]);
            return {
                ...{ wer: wer(b), furcht, zuS: je("zuS"), amEreignis: G[0].amEreignis, begegnungM: A.BEWOHNER.begegnungM },
                ...{ seitEreignis: G[0].seitEreignis, augeNurGrad: +grad(A.BEWOHNER.augeNurRad).toFixed(1), reizM: A.BEWOHNER.reizM },
                ...{ imBild: je("imBild"), dMin: je("dMin"), beruehrt: je("beruehrt"), fort },
                weichOrt: W4 ? [+W4.x.toFixed(1), +W4.z.toFixed(1)] : null,
            };
        };
        if (!taeter) return lauf();
        const sicht = {};
        for (const [t, name] of Object.entries({
            "begegnung-starr": "_bewohnerKopf",
            "begegnung-reizlos": "_bewohnerReiz",
            "begegnung-steht": "_bewohnerPlatz",
            "begegnung-vergessen": "_bewohnerZeuge",
            "begegnung-bleibt": "_bewohnerWeichen",
            "begegnung-zugebaut": "_imGrundriss",
        })) {
            const zurueck = [];
            const zu = (f) => function (...a) { return zugebaut ? "haus" : f.apply(this, a); }; // prettier-ignore
            decke(name, name === "_imGrundriss" ? zu : () => () => false, zurueck);
            if ([].concat(taeter).includes(t)) sicht[t] = lauf();
            for (const f of zurueck) f();
        }
        return { sicht };
    });

    // ── sohle (Lehre 22, leib.K2; Augen-Befund 29.11.: Bewohner bis zum Knie im Pflaster der Stadt): die Sohle jedes Bewohners
    // draußen über dem gezeichneten Boden — dem Boden, auf dem der Fuß des Spielers steht (`_fussBoden` um das Gesetz am Punkt;
    // die Stufe eines Baus, auf die den Menschen sein Tritt hebt, `_bewohnerTritt`, zählt mit) —, stehend und gehend, 10 Uhr im
    // Start-Dorf, jeder neu gestellt (`_bewohnerStellen`), dann 12 s im Takt der Leute, je Sekunde gelesen. Soll: p90 |Abstand|
    // ≤ 5 cm, der Schlechteste ≤ 10 cm (Winter 1992: die Zehe schwingt 1,29 cm über dem Boden, der Stand liegt auf ihm). Täter
    // `sohle-voxel`: der Bewohner liest den Voxel-Grund (`_bewohnerGrund` → die Sohle des Gesetzes, das Bild vor bewohner-sohle).
    await buehne("sohle", async (restore) => {
        const S = await startDorf(restore);
        pm.set(S.ox + S.plan.platz.cx, r.getTerrainHeightAt(S.ox + S.plan.platz.cx, S.oz + S.plan.platz.cz) + A.PLAYER_FOOT_OFFSET, S.oz + S.plan.platz.cz); // prettier-ignore
        const tag0 = s.timeOfDay;
        restore.push(() => r._uhrSetzen(tag0, "regler"));
        r._setWeather("sunny", "regler");
        if ([].concat(taeter).includes("sohle-voxel")) decke("_bewohnerGrund", () => (x, z, g, t = g) => Math.max(g, t));
        const da = angekommen(S);
        await bisDa("sohle: die Leiber", () => !da());
        await uhrAuf(10, "sohle: 10 Uhr", da);
        await stehtUm("sohle: das Start-Dorf");
        const draussen = () => S.liste.filter((b) => b.leib && !b.drinnen && !b.amSteuer);
        for (const b of draussen()) r._bewohnerStellen(b, b.leib, b.leib.position.x, b.leib.position.z);
        const F = A.PLAYER_FOOT_OFFSET;
        const L = [];
        for (let sek = 0; sek < 12; sek++) {
            for (let k = 0; k < 30; k++) leute(1 / 30);
            for (const b of draussen()) {
                const g = b.leib;
                const [x, z] = [g.position.x, g.position.z];
                const sohle = g.position.y - F * b.groesse;
                const gesetz = r._koerperBodenUnter(x, b.sohleG, z);
                const tritt = r._bewohnerTritt(x, z, gesetz, gesetz);
                const boden = tritt > gesetz ? tritt : r._bewohnerTritt(x, z, gesetz, r._fussBoden(x, z, gesetz, false));
                if (Number.isFinite(boden)) L.push({ cm: (sohle - boden) * 100, geht: !!(b.weg && !b.da), wer: `${b.rolle} #${b.heim}` });
            }
        }
        if (L.length < 40) return { fehler: `${L.length} Lesungen draußen (Soll ≥ 40)` };
        const v = L.map((l) => l.cm).sort((a, b) => a - b);
        const q = (w, p) => Math.round(w[Math.min(w.length - 1, Math.floor(p * (w.length - 1) + 0.5))] * 10) / 10;
        const schlimm = L.reduce((m, l) => (Math.abs(l.cm) > Math.abs(m.cm) ? l : m));
        // DIE STADT GEGEN DAS BILD (Augen-Befund Kopf 3, 29.11.: das Kind am Haus bis über die Knöchel im Pflaster, der Nachbar bis
        // zum Knie im Gras-Hang): der Richter ist der Strahl nach unten auf die gezeichnete Szene (die erste feste Fläche unter
        // der Sohle, kein Leib, keine Instanz — Halm, Baum, Satz der Menge), nie ein zweites Höhen-Modell. Wie im Spiel: der
        // Spieler kommt aus der Ferne (150 m), die Uhr springt dort (die Ankunft stellt jeden auf die Karte, die dann gilt), er
        // geht an den Rand des Platzes, die Welt steht — dann 12 s im Takt der Leute, je Sekunde jeder draußen im Umkreis 60 m.
        // Soll p90 |Abstand| ≤ 3 cm, der Schlechteste ≤ 10 cm (Winter 1992: 1,29 ± 0,4 cm Zehen-Spiel; der Geomorph im
        // Übergangs-Band zeichnet zwischen zwei Netzen). Täter `sohle-stand-alt`: der Stand folgt der Karte nicht
        // (`_bewohnerBildNeu`, das Verhalten von Kopf 3).
        if ([].concat(taeter).includes("sohle-stand-alt")) decke("_bewohnerBildNeu", () => () => false);
        const G = await stadtAm("stadt", "sohle");
        if (G.fehler) return { fehler: G.fehler };
        const [p0, SS] = [pm.clone(), G.S];
        pm.set(p0.x + 150, r.getTerrainHeightAt(p0.x + 150, p0.z) + F, p0.z);
        await stehtUm("sohle: das Auge fern der Stadt");
        await uhrAuf(14, "sohle: 14 Uhr fern", G.da, 4 * G.nH);
        pm.copy(p0);
        await stehtUm("sohle: das Auge am Platz");
        // der Strahl trifft das Netz jedes Chunks um den Punkt (`voxelChunks`: die Geometrie, die der Boden-Satz zeichnet — der Satz
        // selbst trägt je Pass nur die Zellen im Blick, ohne Bild keine); wer auf der Stufe eines Baus steht (`_bewohnerTritt`
        // über dem Grund), steht auf dem Bau, nicht auf dem Boden: er zählt als „auf Stufe“, sein Stand ist das Glied der Wand
        const [rc, unten, span] = [new T.Raycaster(), new T.Vector3(0, -1, 0), r._voxelChunkConfig(0).span];
        const netze = (x, z) => {
            const [cx, cz, m] = [Math.floor(x / span), Math.floor(z / span), []];
            for (let i = -1; i <= 1; i++)
                for (let j = -1; j <= 1; j++) {
                    const E = s.voxelChunks.get(`${cx + i},${cz + j}`);
                    if (E && !E.empty && E.mesh && E.mesh.geometry && E.mesh.geometry.index) m.push(E.mesh);
                }
            return m;
        };
        // der Strahl trifft die LAGE des Netzes; gezeichnet wird jeder Vertex auf dem Weg zu seinem Morph-Ziel (der Stoff:
        // Lage + (Ziel − Lage) · Faktor, stoff-material `positionNode`, CPU-Spiegel `_morphFaktor`) — die Höhe am Treffer ist
        // die baryzentrische Mischung der drei gezeichneten Ecken (im Übergangs-Band 30–60 m vom Auge bis 45 cm neben der Lage)
        const [ecke, ziel, bary] = [[0, 1, 2].map(() => new T.Vector3()), new T.Vector3(), new T.Vector3()];
        const gezeichnet = (h) => {
            const [A, M] = [h.object.geometry.attributes, h.object.matrixWorld];
            if (!h.face || !A.aMorphTarget || !A.aMorphWeight) return h.point.y;
            const I = [h.face.a, h.face.b, h.face.c];
            I.forEach((i, k) => ecke[k].fromBufferAttribute(A.position, i).applyMatrix4(M));
            T.Triangle.getBarycoord(h.point, ecke[0], ecke[1], ecke[2], bary);
            return I.reduce((y, i, k) => {
                const t = ziel.fromBufferAttribute(A.aMorphTarget, i).applyMatrix4(M).y;
                const f = r._morphFaktor(A.aMorphWeight.getX(i), ecke[k].x, ecke[k].z);
                return y + bary.getComponent(k) * (ecke[k].y + (t - ecke[k].y) * f);
            }, 0);
        };
        const LS = [];
        let [ohne, stufe, unterDecke, kante, kanteS] = [0, 0, 0, 0, null];
        const strahl = (x, z, oben) => (rc.set(new T.Vector3(x, oben + 0.5, z), unten), (rc.far = 4), rc.intersectObjects(netze(x, z), false)[0]); // prettier-ignore
        for (let sek = 0; sek < 12; sek++) {
            for (let k = 0; k < 30; k++) leute(1 / 30);
            for (const b of SS.liste) {
                const g = b.leib;
                if (!g || b.drinnen || b.amSteuer || Math.hypot(g.position.x - p0.x, g.position.z - p0.z) > 60) continue;
                const [x, z, sohle] = [g.position.x, g.position.z, g.position.y - F * b.groesse];
                const [wer, bei] = [`${b.rolle} #${b.heim}`, `${x.toFixed(1)}/${z.toFixed(1)}`];
                // liegt die Karte mehr als STAND_SICHT_BAND neben dem Gesetz, liest sie der Stand-Leser nicht (`_standSicht`):
                // darüber ist sie Decke (Höhle, die grobe Stufe über der Wand eines Planums) — „unter Decke“; darunter steht er an
                // der Kante, die das Netz rundet (die Lippe eines Planums) — „an der Kante“, mit seinem Abstand zum Strahl als
                // Zeuge; beide zusammen höchstens 2 % der Lesungen. Trägt ihn über der Karte die Oberkante einer Box
                // (`_bewohnerTritt` am gezeichneten Boden, wie `_bewohnerGrund`: Sockel, Schwelle, Podest), steht er auf dem Bau
                const karte = r._bodenSichtAt(x, z) ?? -Infinity;
                if (karte - b.sohleG > A.STAND_SICHT_BAND) {
                    unterDecke++;
                    continue;
                }
                if (b.sohleG - karte > A.STAND_SICHT_BAND) {
                    kante++;
                    const h = strahl(x, z, sohle);
                    const cm = h ? (sohle - gezeichnet(h)) * 100 : Infinity;
                    if (!kanteS || cm > kanteS.cm) kanteS = { cm, wer, bei };
                    continue;
                }
                const auf = Math.min(karte, b.sohleG);
                if (r._bewohnerTritt(x, z, b.sohleG, auf) > auf + 1e-3) {
                    stufe++;
                    continue;
                }
                const h = strahl(x, z, Math.max(sohle, b.sohleG, karte));
                if (!h) ohne++;
                else LS.push({ cm: (sohle - gezeichnet(h)) * 100, geht: !!(b.weg && !b.da), wer, bei }); // prettier-ignore
            }
        }
        const vS = LS.map((l) => Math.abs(l.cm)).sort((a, b) => a - b);
        const schlimmS = LS.length ? LS.reduce((m, l) => (Math.abs(l.cm) > Math.abs(m.cm) ? l : m)) : null;
        const stadt = {
            n: LS.length,
            ohne,
            stufe,
            unterDecke,
            kante,
            kanteWer: kanteS ? `${kanteS.wer} bei ${kanteS.bei} ${Math.round(kanteS.cm)} cm über dem Strahl` : "—",
            gehend: LS.filter((l) => l.geht).length,
            absP50: vS.length ? q(vS, 0.5) : null,
            absP90: vS.length ? q(vS, 0.9) : null,
            ueber3: LS.filter((l) => Math.abs(l.cm) > 3).length,
            schlechtester: schlimmS ? Math.round(schlimmS.cm * 10) / 10 : null,
            wer: schlimmS ? `${schlimmS.wer} bei ${schlimmS.bei} (${schlimmS.geht ? "gehend" : "stehend"})` : "—",
        };
        return {
            stadt,
            n: L.length,
            gehend: L.filter((l) => l.geht).length,
            median: q(v, 0.5),
            p10: q(v, 0.1),
            p90: q(v, 0.9),
            absP90: q(v.map(Math.abs).sort((a, b) => a - b), 0.9),
            ueber5: L.filter((l) => Math.abs(l.cm) > 5).length,
            schlechtester: Math.round(schlimm.cm * 10) / 10,
            wer: `${schlimm.wer} (${schlimm.geht ? "gehend" : "stehend"})`,
        };
    });

    // ── werkort (werk-am-ort, Meisterkarte 2 mensch.menge.bevoelkerung#2 „Stichproben-Personen ± 2 m angetroffen ≥ 20“): die
    // Stichprobe der Station an der vollen Stadt (`stadtAm`, dasselbe „dorf 7 300“ am Anker): 20 Personen über die Liste gestreut,
    // die Uhr springt auf 10 (über die Gegen-Stunde, wenn sie nah steht), jeder kommt an (das Werk der Leute ohne Zeit, bis die Zahl
    // der Offenen fünf Takte ruht), 2 Spiel-Sekunden im Takt des Spiels; je Person ihr Soll der Stunde (`_bewohnerSoll`): drinnen →
    // drinnen; am Steuer → der Leib ≤ 2 m am Wagen; wer laut der Kette seines Tags geht (koerper `tagesKette`: der Abschnitt der
    // Stunde, sein Aufbruch `auf` und seine Ankunft `an`), ≤ 2 m am Punkt der Kette — der Rest seines Wegs gegen den Rest, den sie
    // ihm lässt ((an − Stunde) × Tempo × Sekunden der Stunde); sonst der gezeichnete Leib ≤ 2 m am Ziel. DIE KLASSE: jeder
    // Gehende der Stadt zur selben Stunde an derselben Zahl. Täter `werk-netz` — der Stand vor werk-am-ort: die Kette misst den
    // Weg über das Netz des Plans (Stand zu Stand über die Knoten an ihrer Tür, `_bewohnerTuerAm` und tetrapoda `wegLaengen`),
    // der Leib geht seinen Pfad (`_bewohnerPfad`).
    await buehne("werkort", async () => {
        const G = await stadtAm("stadt-voll", "werkort");
        if (G.fehler) return G;
        const S = G.S;
        const L = S.liste;
        const tag0 = s.dayLengthMinutes;
        s.dayLengthMinutes = A.DAY_LENGTH_DEFAULT_MINUTES;
        try {
            const stunde = () => (((s.timeOfDay % 1) + 1) % 1) * 24;
            // das Warten der Station (`_weltOffen().leute`, mit Bild samt jedem Kopf, der noch `ankunft` trägt) — ohne Bild zählt
            // jenes Feld 0 (`stamm/dirigent-takt.js` `o.leute`), darum hier dieselbe Zahl aus der Liste: die Offenen der Ankunft
            const offen = () => L.reduce((n, b) => n + (b.leib == null || b.ankunft ? 1 : 0), 0);
            const ankunft = () => {
                let n = 0;
                for (let m = Infinity, still = 0, k; still < 5 && n < 3000 && (k = (leute(0), offen())); m = k) {
                    still = k < m ? 0 : still + 1;
                    n++;
                }
                return n;
            };
            const auf = (h) => {
                const d = Math.abs(stunde() - h);
                if (Math.min(d, 24 - d) < 0.3) (r.setTimeOfDay(((h + 12) % 24) / 24, "regler"), leute(0));
                r.setTimeOfDay((h % 24) / 24, "regler");
                return ankunft();
            };
            let uhr = performance.now();
            // (je Leib die Sekunden, die er mit Weg stand — Vorrang der Fahrbahn, Ausweichen, Hof —, beim Namen der Weitesten)
            const stand = new Map();
            const schritt = async (n) => {
                for (let k = 0; k < n; k++) {
                    uhr += A.TAKT_DECKEL_S * 1000;
                    r._gameLoopTick(uhr);
                    for (const b of L) if (b.weg && !b.drinnen && !(b.tempoJetzt > 0)) stand.set(b, (stand.get(b) || 0) + A.TAKT_DECKEL_S); // prettier-ignore
                    await sleep();
                }
            };
            const gez = (g) => !!g && !g.userData._drinnen && (g.visible || g.userData._satz === true || !!(r._kzBesitztFeld && r._kzBesitztFeld(g))); // prettier-ignore
            const q1 = (v) => +v.toFixed(1);
            // der Punkt der Kette eines Gehenden: der Abschnitt der Stunde, der Rest, den sie ihm lässt, und der Rest seines Wegs
            // (vom Leib zum nächsten Punkt, dann längs; wer beiseite tritt, `_bewohnerPlatz` — der Schritt ersetzt den Weg, nie das
            // Soll —, geht von dort seinen Pfad, `_bewohnerPfad`) — null, wer nicht geht
            const punkt = (b, h) => {
                const K = b.kette && b.kette.K;
                if (!K || !b.weg || b.da || b.drinnen || !b.leib) return null;
                // (der Weg zum Anker: der letzte Abschnitt geht zurück zum Schlaf — endet er nach dem Anker, eng, liegt die Stunde
                // nach dem Anker noch in der Kette, + 24; bis hier las die Linse dort den Anker ohne Weg: der Nachtwächter #468983
                // auf dem Heimweg 61 m „daneben“)
                const Z = K.kette[K.kette.length - 1];
                const hr0 = (((h - K.v - K.A) % 24) + 24) % 24;
                const hA = Z.an > 24 && hr0 + 24 < Z.an ? hr0 + 24 : hr0;
                let i = 0;
                for (let j = 1; j < K.kette.length && K.kette[j].auf <= hA; j++) i = j;
                const Ab = K.kette[i];
                // (ein Kern vor werk-am-ort trägt keine Ankunft: ROT beim Namen, nie ein stilles Verfehlt)
                if (!Number.isFinite(Ab.an)) throw new Error("die Kette des Tags trägt keine Ankunft (koerper tagesKette `an`)");
                const v = b.gangTempo ?? b.tempo;
                const sek = r._bewohnerStundeSek();
                const plan = Math.max(0, Ab.an - hA) * v * sek;
                // sein Weg ohne die Punkte um einen Stehenden (`_um`, `_bewohnerUm`: der Tag kennt keinen, der Umweg führt auf
                // ihn zurück), dahinter sein Pfad zum Ziel, wenn er beiseite trat
                const E = b.weg[b.weg.length - 1];
                const Q = b.platz ? r._bewohnerPfad(S, b, E, b.ziel) : null;
                const wi = Math.min(b.wi | 0, b.weg.length - 1);
                const W = [...b.weg.slice(wi), ...(Q || [])].filter((q) => !q._um);
                let ist = W.length ? ab(b.leib.position, W[0]) : 0;
                for (let k = 1; k < W.length; k++) ist += ab(W[k - 1], W[k]);
                // DER PUNKT DER KETTE: `plan` Meter vor dem Ende seines Wegs — über den Leib, dahinter die gegangenen Punkte
                // (reicht der Weg nicht, so weit davor) —; angetroffen heißt, der Leib steht im Raum ≤ 2 m an ihm, wie „am Ziel“;
                // das Vorzeichen trägt der Rest (hinter: +). Bis hier zählte der Rest − Rest der Kette: der Umweg um einen
                // Stehenden zählte als Rückstand (jaeger #114167, 10,01 Uhr: der Rest 2,9 m über der Kette, 1,8 m davon der Bogen
                // um die Patrizier an ihrem Werk)
                const V = [...b.weg.slice(0, wi).filter((q) => !q._um), b.leib.position, ...W];
                let [rest, P] = [plan, V[V.length - 1]];
                for (let k = V.length - 1; k > 0 && rest > 0; k--) {
                    const l = ab(V[k - 1], V[k]);
                    const f = Math.min(1, rest / (l || 1));
                    P = { x: V[k].x + (V[k - 1].x - V[k].x) * f, z: V[k].z + (V[k - 1].z - V[k].z) * f };
                    rest -= l;
                }
                const raum = ab(b.leib.position, P) + Math.max(0, rest);
                return { i, plan, ist, d: (ist < plan ? -1 : 1) * raum, dWeg: ist - plan, an: Ab.an, auf: Ab.auf, hr: hA, K, beiseite: !!b.platz }; // prettier-ignore
            };
            const lauf = async () => {
                for (const b of L) b.kette = null; // die Kette jedes Kopfs neu, wie das Gesetz sie jetzt rechnet
                stand.clear();
                const t0 = performance.now();
                const n0 = auf(10);
                const ankunftMs = Math.round(performance.now() - t0);
                await schritt(Math.round(2 / A.TAKT_DECKEL_S));
                const h = stunde();
                const wahl = Array.from({ length: 20 }, (_, i) => L[Math.floor(((i + 0.5) * L.length) / 20)]);
                const verfehlt = [];
                let an = 0;
                for (const b of wahl) {
                    const z = r._bewohnerSoll(b, h);
                    const g = b.leib;
                    const amWagen = !!(z.ziel && b.wagen && b.wagen.entry && z.ziel === b.wagen.entry.position);
                    const P = amWagen ? null : punkt(b, h);
                    let ok = false, d = null, wie = "ziel"; // prettier-ignore
                    // wer laut der Kette noch geht, steht am Punkt der Kette — auch auf dem Weg ins Haus
                    if (P && P.plan > 0) {
                        d = Math.abs(P.d);
                        [ok, wie] = [d <= 2 && gez(g), "kette"];
                    } else if (z.drinnen) [ok, wie] = [!!b.drinnen || !!(g && g.userData._drinnen), "drinnen"];
                    else if (amWagen) {
                        d = g ? ab(g.position, b.wagen.gleitJetzt || b.wagen.entry.position) : null;
                        [ok, wie] = [!!b.amSteuer && d != null && d <= 2, "wagen"];
                    } else {
                        d = g && z.ziel ? ab(g.position, z.ziel) : null;
                        ok = d != null && d <= 2 && gez(g);
                    }
                    if (ok) an++;
                    else {
                        const name = Object.entries(b.orte || {}).find(([, o]) => o === z.ziel);
                        verfehlt.push({
                            wer: `${b.rolle}/${b.beruf} #${b.heim}`,
                            akt: z.akt,
                            wie,
                            d: d == null ? null : q1(d),
                            ziel: name ? name[0] : z.ziel ? "fremd" : null,
                            gez: gez(g),
                            kette: P && { auf: +P.auf.toFixed(3), an: +P.an.toFixed(3), h: +P.hr.toFixed(3), restPlan: q1(P.plan), restIst: q1(P.ist), dWeg: q1(P.dWeg), stand: q1(stand.get(b) || 0) }, // prettier-ignore
                        });
                    }
                }
                // DIE KLASSE: jeder, der zur Stunde geht — der Rest seines Wegs gegen den Rest, den die Kette ihm lässt
                // (sein Bein: der Pfad, den die Kette zu seinem Ziel maß — Länge, Anfang — gegen den Weg seines Tags, den er geht)
                const bein = (b) => {
                    const w = ((b.kette && b.kette.pfade) || []).find((q) => q.e === b.ziel);
                    const T = b.tag && b.tag.pts;
                    let m = 0;
                    for (let k = 1; T && k < T.length; k++) m += ab(T[k - 1], T[k]);
                    return { kettenM: w ? q1(w.m) : null, wegM: T ? q1(m) : null, vonA: w && T ? q1(ab(T[0], w.a)) : null, gemerkt: !!(w && w.pts && b.weg && b.weg.length && w.pts[w.pts.length - 1] === b.weg[b.weg.length - 1]) }; // prettier-ignore
                };
                const [dd, weit] = [[], []];
                let [ohneKette, beiseite] = [0, 0];
                for (const b of L) {
                    if (!b.weg || b.da || b.drinnen || !b.leib) continue;
                    const P = punkt(b, h);
                    if (P) (dd.push(P.d), (beiseite += P.beiseite ? 1 : 0));
                    else ohneKette++;
                    // die Weitesten beim Namen (Abstand zum Punkt der Kette, Rest − Rest der Kette, Abschnitt, Rückstand hinter seinem Tag)
                    if (P && Math.abs(P.d) > 2) weit.push({ wer: `${b.rolle}/${b.beruf} #${b.heim}`, akt: b.akt, d: q1(P.d), dWeg: q1(P.dWeg), auf: +P.auf.toFixed(3), an: +P.an.toFixed(3), h: +P.hr.toFixed(3), beiseite: P.beiseite, rueck: q1(b.rueck || 0), stand: q1(stand.get(b) || 0), bein: bein(b) }); // prettier-ignore
                }
                weit.sort((p, q) => Math.abs(q.d) - Math.abs(p.d));
                const st = (a) => {
                    const x = a.slice().sort((p, q) => p - q);
                    const at = (f) => (x.length ? +x[Math.min(x.length - 1, Math.floor(f * (x.length - 1) + 0.5))].toFixed(2) : null);
                    return { n: x.length, min: at(0), p10: at(0.1), med: at(0.5), p90: at(0.9), max: at(1) };
                };
                const klasse = { gehende: dd.length, ohneKette, beiseite, amPunkt: dd.filter((d) => Math.abs(d) <= 2).length, hinter: dd.filter((d) => d > 2).length, vor: dd.filter((d) => d < -2).length, restM: st(dd), weit: weit.slice(0, 6) }; // prettier-ignore
                // DIE ROLLE AUF 30 M (geraet-satz, die Szene der Bahn rollen-menge-2: der Beruf am Gerät — Amman, Ständebuch 1568): der
                // Satz neu geschrieben (`_bewohnerSatzSchreiben`, der EINE Schreiber); je Bewohner im Satz (nicht nah), der laut seines
                // Akts ein Gerät hält (`werkzeug` · `waffe` · `geraet`, koerper `leibGeraet`), trägt ihn die Senke seiner Gattung an
                // seinem Platz; je Gattung liegt der Griff (die Ecke des Geräts, die dem Handgelenk am nächsten liegt) in der Stand-Zeile
                // ≤ 0,15 m am Knochen der Hand; seine Ecken in der Mengen-Stufe (≤ 300). Täter `rolle-ohne-geraet`: der Satz
                // zeichnet kein Gerät (der Stand vor geraet-satz)
                r._bewohnerSatzSchreiben(S);
                const Zs = S.satz;
                const rolle = { halter: 0, gezeichnet: 0, gattungen: {}, ohne: [] };
                for (const b of L) {
                    const art = b.werkzeug || b.waffe || b.geraet;
                    if (!Zs || !b.satzOrt || b.nah || !art) continue;
                    rolle.halter++;
                    const m = b.satzGeraet && Zs[b.satzGeraet];
                    const i = b.satzOrt[2];
                    if (m && i >= 0 && i < m.count) {
                        rolle.gezeichnet++;
                        rolle.gattungen[art] = rolle.gattungen[art] || { n: 0 };
                        rolle.gattungen[art].n++;
                    } else if (rolle.ohne.length < 3) rolle.ohne.push(`${b.rolle}/${b.beruf} #${b.heim} ${b.akt} ${art}`);
                }
                for (const [art, G] of Object.entries(rolle.gattungen)) {
                    const q = Zs.quellen.find((x) => x.geraet === art);
                    if (!q) continue;
                    const a = q.m.geometry.attributes;
                    const j = a.skinIndex.getX(0);
                    const Mi = q.m.skeleton.boneInverses[j].clone().multiply(q.m.bindMatrix).invert().elements;
                    const zeile = Zs.baender * Zs.n;
                    const D = Zs.tex.image.data;
                    const o = A._gangOrt(Zs, zeile, q.platz[j]);
                    const H = [0, 1, 2].map((k) => D[o + k * 4] * Mi[12] + D[o + k * 4 + 1] * Mi[13] + D[o + k * 4 + 2] * Mi[14] + D[o + k * 4 + 3]); // prettier-ignore
                    const e = new Float32Array(6);
                    let [griff, spanne] = [Infinity, 0];
                    for (let k = 0; k < a.position.count; k++) {
                        A._gangSatzEcke(Zs, zeile, q, k, e);
                        const d = Math.hypot(e[0] - H[0], e[1] - H[1], e[2] - H[2]);
                        [griff, spanne] = [Math.min(griff, d), Math.max(spanne, d)];
                    }
                    Object.assign(G, { griffM: +griff.toFixed(3), spanneM: +spanne.toFixed(2), ecken: a.position.count });
                }
                // DIE HANDLUNG AM WERK (der Leser der Station mensch.wirtschaft.beruf 2, gelesen am Gesetz statt am Gemüt des Blicks):
                // wer ≤ 1,5 m an seinem Werk steht, trägt die Haltung `tagesHaltung(akt, rolle, satz)` — gezählt die Namen (die Zahl der
                // Station, Stufe und Kranker eingeschlossen) und die Wörter der Handlung allein (koerper LEIB_SATZ.handlung)
                const KC = window.__koerperCore;
                const tun = new Set(Object.values(KC.LEIB_SATZ.handlung));
                const amWerk = L.filter((b) => b.orte && b.orte.werk && b.leib && !b.drinnen && Math.hypot(b.leib.position.x - b.orte.werk.x, b.leib.position.z - b.orte.werk.z) < 1.5); // prettier-ignore
                const namen = new Set(amWerk.map((b) => String(KC.tagesHaltung(b.akt, b.rolle, b) || "keine")));
                rolle.amWerk = amWerk.length;
                rolle.haltungen = namen.size;
                rolle.handlungen = [...new Set([...namen].flatMap((h) => h.split(KC.LEIB_SATZ.trenner).filter((w) => tun.has(w))))].sort(); // prettier-ignore
                // DER REGEN LÄSST NACH (bevoelkerung#2, `_bewohnerRegenBisWende`): die Uhr springt auf 15 Uhr im Regen 0,45 an jeder
                // Tür, jeder kommt an; dann sinkt er auf 0,05, 2 Spiel-s im Takt. Wen der Regen heim schickte, dessen Soll kehrt nicht
                // mitten im Abschnitt um — gezählt, wessen Soll drinnen war und jetzt draußen ist, ohne dass sein trockener Tag oder
                // der des Regens in den 2 s eine Wende hatte (am Gerät: der Pendler daheim, sein Soll das Werk 376,4 m fort)
                const R = { rain: 0.45 };
                const regenZurueck = [];
                decke("_wetterFeldAm", (f) => function () {
                    return Object.assign({}, f.apply(this, arguments), { rain: R.rain });
                }, regenZurueck); // prettier-ignore
                let umkehr = 0, heimImRegen = 0; // prettier-ignore
                const umWer = [];
                try {
                    for (const b of L) b.nass = null;
                    auf(15);
                    const h0 = stunde();
                    const vor = new Map(L.map((b) => [b, r._bewohnerSoll(b, h0)]));
                    R.rain = 0.05;
                    await schritt(Math.round(2 / A.TAKT_DECKEL_S));
                    const h1 = stunde();
                    const KC = window.__koerperCore;
                    for (const b of L) {
                        const z0 = vor.get(b);
                        // (eine Wende in den 2 s — der trockenen Kette oder der des Regens, in dem er heim ging — ist eine Grenze
                        // seines Plans, kein Umkehren mitten im Abschnitt)
                        const [K, Kn] = [r._bewohnerKette(b, 0), r._bewohnerKette(b, 0.45)];
                        const [t0, t1] = [KC.tagesZiel(K, h0), KC.tagesZiel(K, h1)];
                        if (!z0.drinnen || t0.drinnen || t0 !== t1 || KC.tagesZiel(Kn, h0) !== KC.tagesZiel(Kn, h1)) continue;
                        heimImRegen++;
                        if (!r._bewohnerSoll(b, h1).drinnen) (umkehr++, umWer.length < 3 && umWer.push(`${b.rolle}/${b.beruf} #${b.heim} ${t0.akt}`)); // prettier-ignore
                    }
                } finally {
                    for (const f of regenZurueck) f();
                    for (const b of L) b.nass = null;
                }
                const nachlass = { heimImRegen, umkehr, wer: umWer };
                return { bewohner: L.length, ankunftTakte: n0, ankunftMs, uhr: +h.toFixed(3), stichproben: wahl.length, angetroffen: an, verfehlt, klasse, nachlass, rolle }; // prettier-ignore
            };
            if (!taeter) return await lauf();
            const sicht = {};
            for (const [t, [name, fn]] of Object.entries({
                // die Kette misst über das Netz des Plans: Stand zu Stand über die Knoten an ihrer Tür (der Stand vor werk-am-ort)
                "werk-netz": ["_bewohnerPfadM", (f) => {
                    const lang = new Map();
                    return function (S2, b, a, e) {
                        const w = f.apply(this, arguments);
                        const NG = S2.netzGrund;
                        const [P, Q] = [this._bewohnerTuerAm(NG, a), this._bewohnerTuerAm(NG, e)];
                        const W = P && (lang.get(P.i) || lang.set(P.i, globalThis.__tetrapodaCore.wegLaengen(NG.knoten.length, NG.kanten, P.i)).get(P.i));
                        return { ...w, m: P && Q ? P.d + W[Q.i] + Q.d : Infinity };
                    };
                }], // prettier-ignore
                // der Regen lebt im Takt des Felds (das Soll vor werk-am-ort-2): sinkt er, kehrt der Heimgeschickte im Atemzug um
                "regen-sofort": ["_bewohnerRegenBisWende", () => (b, stunde, nass) => nass],
                // der Satz zeichnet kein Gerät (der Stand vor geraet-satz): jenseits des nahen Leibs hält keiner etwas
                "rolle-ohne-geraet": ["_bewohnerSatzGeraet", () => () => null],
            })) {
                const zurueck = [];
                decke(name, fn, zurueck);
                if ([].concat(taeter).includes(t)) sicht[t] = await lauf();
                for (const f of zurueck) f();
            }
            return { sicht };
        } finally {
            s.dayLengthMinutes = tag0;
        }
    });

    // ── mengebild (MESSUNG, Meisterkarte 2 mensch.menge.bild#2 „≥ 100 Menschen, ≥ 40 gehend; Zwillingssuche 0“): die Station
    // MENGE_BILD wörtlich an der vollen Stadt — die Pose des Messorts (`_ortPose` „platz“, wie Werkbank `umstellen`), Third, das
    // Fenster 16:9, die Uhr auf 8, jeder kommt an, 8 Spiel-Sekunden im Takt des Spiels; gezählt je Stand (Hülle mit
    // `_feldLageVon` und `heim`): gezeichnet, nicht drinnen, die Brust im Frustum, die Sichtlinie frei von Hausgrundrissen,
    // gehend ≥ 0,5 m; dazu die Täter-Zahl: wer um 8 Uhr wo ist und was er tut
    await buehne("mengebild", async () => {
        const G = await stadtAm("stadt-voll", "mengebild");
        if (G.fehler) return G;
        // DER NIESEL DES GERÄTS (bild#2): an der Radeon (cecf1d71, 8,05 Uhr) standen 533 drinnen — das Soll der Stunde bei Regen
        // 0,2 an der Tür (headless trocken 353, bei 0,2 517): die Probe misst die Stadt im Niesel, nie im Sonnenschein des Boots
        const nieselZurueck = [];
        decke("_wetterFeldAm", (f) => function () {
            const w = f.apply(this, arguments);
            return Object.assign({}, w, { rain: Math.max(w.rain, 0.2) });
        }, nieselZurueck); // prettier-ignore
        const S = G.S;
        const L = S.liste;
        const tag0 = s.dayLengthMinutes;
        s.dayLengthMinutes = A.DAY_LENGTH_DEFAULT_MINUTES;
        try {
            const stunde = () => (((s.timeOfDay % 1) + 1) % 1) * 24;
            const offen = () => L.reduce((n, b) => n + (b.leib == null || b.ankunft ? 1 : 0), 0);
            const ankunft = () => {
                let n = 0;
                for (let m = Infinity, still = 0, k; still < 5 && n < 3000 && (k = (leute(0), offen())); m = k) {
                    still = k < m ? 0 : still + 1;
                    n++;
                }
                return n;
            };
            const lauf = async () => {
                let uhr = performance.now();
                const schritt = async (n) => {
                    for (let k = 0; k < n; k++) {
                        uhr += A.TAKT_DECKEL_S * 1000;
                        r._gameLoopTick(uhr);
                        await sleep();
                    }
                };
                const P = r._ortPose([S.ox, S.oz], "platz");
                [s.yaw, s.pitch] = [P.gier, P.nick || 0];
                pm.set(P.x, r._voxelSurfaceY(P.x, P.z) + 1.8, P.z);
                if (s.cameraMode !== "third") r.setCameraMode("third");
                const cam = s.camera;
                const asp0 = cam.aspect;
                cam.aspect = 16 / 9;
                cam.updateProjectionMatrix();
                const h0 = stunde();
                if (Math.min(Math.abs(h0 - 8), 24 - Math.abs(h0 - 8)) < 0.3) (r.setTimeOfDay(20 / 24, "regler"), leute(0));
                r.setTimeOfDay(8 / 24, "regler");
                const nAnkunft = ankunft();
                const leiber = () => s.scene.children.filter((o) => o && o.userData && o.userData._feldLageVon && o.userData.heim != null);
                const gez = (g) => !g.userData._drinnen && (g.visible || g.userData._satz === true || !!(r._kzBesitztFeld && r._kzBesitztFeld(g))); // prettier-ignore
                const p0 = new Map(leiber().map((g) => [g, { x: g.position.x, z: g.position.z }]));
                await schritt(Math.round(8 / A.TAKT_DECKEL_S));
                cam.aspect = 16 / 9;
                cam.updateProjectionMatrix();
                cam.updateMatrixWorld(true);
                const fr = r._frustumVon(cam); // der EINE Bau des Sichtkegels (die Ein-Schreiber-Wand: kein eigenes Frustum)
                const auge = cam.getWorldPosition(new T.Vector3());
                const vor = cam.getWorldDirection(new T.Vector3());
                const augeImHaus = r._imGrundriss(auge.x, auge.z, 0) === "haus";
                // wer zu welchem Leib gehört (der Bewohner der Liste, sein Soll der Stunde)
                const wem = new Map();
                for (const b of L) if (b.leib) wem.set(b.leib, b);
                const h = stunde();
                let imBild = 0, gehend = 0, alle = 0; // prettier-ignore
                const aus = { drinnen: 0, ungezeichnet: 0, ausserBild: 0, verdeckt: 0 };
                const gesicht = new Map();
                const tafel = {}; // je Lage × Akt die Zahl
                const zaehl = (lage, g) => {
                    const b = wem.get(g);
                    const akt = b ? r._bewohnerSoll(b, h).akt + (b.weg && !b.da ? "·weg" : "") : g.userData.markt ? "markt" : "?";
                    const k = lage + " " + akt;
                    tafel[k] = (tafel[k] || 0) + 1;
                };
                // die außer Bild: binnen 40 m vor dem Auge (im Kegel ±60°) vs. dahinter vs. fern
                const fern = { kegel40: 0, kegel80: 0, hinter: 0, fern: 0 };
                for (const g of leiber()) {
                    alle++;
                    if (g.userData._drinnen) {
                        aus.drinnen++;
                        zaehl("drinnen", g);
                        continue;
                    }
                    if (!gez(g)) {
                        aus.ungezeichnet++;
                        continue;
                    }
                    const brust = new T.Vector3(g.position.x, g.position.y + 0.4, g.position.z);
                    if (!fr.containsPoint(brust)) {
                        aus.ausserBild++;
                        const dx = brust.x - auge.x, dz = brust.z - auge.z, d = Math.hypot(dx, dz); // prettier-ignore
                        const c = (dx * vor.x + dz * vor.z) / (d * Math.hypot(vor.x, vor.z) || 1);
                        if (c < 0) fern.hinter++;
                        else if (d > 80) fern.fern++;
                        else if (c > 0.5) fern[d < 40 ? "kegel40" : "kegel80"]++;
                        else fern.hinter++;
                        zaehl("ausser", g);
                        continue;
                    }
                    const d = auge.distanceTo(brust);
                    let frei = true, raus = !augeImHaus; // prettier-ignore
                    for (let t = 0.6; t < d - 0.6 && frei; t += 0.5) {
                        const k = t / d, hh = r._imGrundriss(auge.x + (brust.x - auge.x) * k, auge.z + (brust.z - auge.z) * k, 0) === "haus"; // prettier-ignore
                        if (!raus) raus = !hh;
                        else if (hh) frei = false;
                    }
                    if (!frei) {
                        aus.verdeckt++;
                        zaehl("verdeckt", g);
                        continue;
                    }
                    imBild++;
                    const a = p0.get(g);
                    const geht = !!a && Math.hypot(g.position.x - a.x, g.position.z - a.z) >= 0.5;
                    if (geht) gehend++;
                    zaehl(geht ? "bild-geht" : "bild-steht", g);
                    const fb = g.userData._feldLageVon.b;
                    if (fb) {
                        const k = fb.gestalt + "|" + JSON.stringify(fb.farben || null) + "|" + Number(fb.groesse || 0).toFixed(2);
                        gesicht.set(k, (gesicht.get(k) || 0) + 1);
                    }
                }
                const zwillinge = [...gesicht.values()].filter((n) => n > 1).reduce((x, n) => x + n, 0);
                // die Stadt um 8 Uhr: draußen, gehend (mit Weg, nicht da), am Markt
                const draussen = L.filter((b) => b.leib && !b.drinnen).length;
                const unterwegs = L.filter((b) => b.leib && !b.drinnen && b.weg && !b.da).length;
                // DER WEG ZUM MARKT IM REGEN (TAGES_GESETZ.regen.absage, Cools 2010): wer um diese Stunde trocken einkauft, und wie
                // viele von ihnen der Regen 0,6 (die Tafel des Worts „regen“) heim schickt — das Band der Profis sagt 16,2 % ab, nie jeden
                const KC = window.__koerperCore;
                const kauft = L.filter((b) => {
                    const z = KC.tagesZiel(r._bewohnerKette(b, 0), h);
                    return z.akt === "einkauf" && !z.drinnen;
                });
                const heimImRegen = kauft.filter((b) => KC.tagesZiel(r._bewohnerKette(b, 0.6), h).drinnen).length;
                const regen = { einkauf: kauft.length, heim: heimImRegen, anteil: kauft.length ? +(heimImRegen / kauft.length).toFixed(3) : null, niesel: 0.2 }; // prettier-ignore
                cam.aspect = asp0;
                cam.updateProjectionMatrix();
                const q1 = (v) => +v.toFixed(1);
                return { imBild, gehend, zwillinge, leiber: alle, aus, fern, auge: [q1(auge.x), q1(auge.y), q1(auge.z)], pose: [q1(P.x), q1(P.z), +P.gier.toFixed(3)], uhr: +h.toFixed(3), ankunft: nAnkunft, bewohner: L.length, draussen, unterwegs, tafel, einkaeufer: L.filter((b) => b.orte.einkauf).length, runde: L.filter((b) => b.orte.einkauf).reduce((n, b) => n + (b.orte.einkaufRunde || []).length, 0), rundeKurz: S.rundeKurz ?? null, regen }; // prettier-ignore
            };
            if (!taeter) return await lauf();
            const sicht = {};
            for (const [t, [name, fn]] of Object.entries({
                // der Einkäufer steht seine ganze Zeit am Markt an EINEM Stand (das Gesetz vor menge-gang: die Kette ohne die Runde)
                "einkauf-steht": ["_bewohnerKette", (f) => function (b) {
                    const R = b.orte.einkaufRunde;
                    b.orte.einkaufRunde = null;
                    try {
                        return f.apply(this, arguments);
                    } finally {
                        b.orte.einkaufRunde = R;
                    }
                }], // prettier-ignore
                // der Regen schickt JEDEN Einkäufer heim (das Gesetz vor werk-am-ort-2: TAGES_GESETZ.regen ohne `absage`)
                "regen-jeder": ["_bewohnerKette", (f) => function (b, nass) {
                    const K = f.apply(this, arguments);
                    if (!(nass > 0)) return K;
                    const heim = (p) => (p.akt === "einkauf" && !p.drinnen ? Object.assign({}, p, { ort: b.orte.heim, wo: "heim", drinnen: true }) : p); // prettier-ignore
                    return Object.assign({}, K, { kette: K.kette.map((e) => Object.assign({}, e, { p: heim(e.p) })) });
                }], // prettier-ignore
            })) {
                const zurueck = [];
                decke(name, fn, zurueck);
                if ([].concat(taeter).includes(t)) sicht[t] = await lauf();
                for (const f of zurueck) f();
            }
            return { sicht };
        } finally {
            s.dayLengthMinutes = tag0;
            for (const f of nieselZurueck) f();
        }
    });

    // ── stadtplatz (die Szene des Bild-Buchs „Stadtplatz“, koerper-kern-1 mit rollen-menge-2; Koordinator 1.12. 21:28): das Bild der
    // echten GPU (`bild:stadt-voll@0.5` — die Pose `_ortPose` „platz“, Third, 16:9, Mittag) in Zahlen: wer im Bild steht und wer geht
    // (≥ 0,5 m in 8 Spiel-Sekunden, wie mengebild), die Gruppen (Kendon 1990, die F-Formation: 2–4 Stehende, je zwei binnen
    // `STADTPLATZ.gruppeM`, jeder dem anderen zugewandt ± `blickGrad`), je Stand im Bild sein Händler HINTER dem Tisch (der Tisch
    // des Gesetzbuch-Stands reicht ± `tischM` um die Mitte, fachwerk `ausMarktstand` bz) und ein Kunde VOR ihm (in der Gast-Fläche
    // von `platzAnziehung`, dem Stand zugewandt), die Kisten jedes Stands frei von jedem Leib, die Laternen des Plans im Blick
    await buehne("stadtplatz", async () => {
        const G = await stadtAm("stadt-voll", "stadtplatz");
        if (G.fehler) return G;
        // die Maße der Szene: gruppeM der Abstand des Gesprächs (Hall 1966 „social distance, close phase“ bis 2,1 m — der Stand hält
        // `raumM` 1,5 m Raum zu jedem anderen), blickGrad der
        // Kegel der Zuwendung, tischM der halbe Tisch des Gesetzbuch-Stands (`ausMarktstand` bz 0,45), leibM der Leib (die Kapsel des
        // Spielers, PLAYER_WALL_RADIUS), kisteM die halbe Kiste (`BESTAND_BILD.kisteM` 0,62 ÷ 2)
        const SP = { gruppeM: 2.1, blickGrad: 60, tischM: 0.45, leibM: A.PLAYER_WALL_RADIUS, kisteM: A.BESTAND_BILD.kisteM / 2 };
        const [S, FC] = [G.S, window.__fachwerkCore];
        const L = S.liste;
        const tag0 = s.dayLengthMinutes;
        s.dayLengthMinutes = A.DAY_LENGTH_DEFAULT_MINUTES;
        try {
            const stunde = () => (((s.timeOfDay % 1) + 1) % 1) * 24;
            const offen = () => L.reduce((n, b) => n + (b.leib == null || b.ankunft ? 1 : 0), 0);
            const lauf = async () => {
                let uhr = performance.now();
                const P = r._ortPose([S.ox, S.oz], "platz");
                [s.yaw, s.pitch] = [P.gier, P.nick || 0];
                pm.set(P.x, r._voxelSurfaceY(P.x, P.z) + 1.8, P.z);
                if (s.cameraMode !== "third") r.setCameraMode("third");
                const cam = s.camera;
                const asp0 = cam.aspect;
                if (Math.abs(stunde() - 12) < 0.3) (r.setTimeOfDay(0, "regler"), leute(0));
                r.setTimeOfDay(12 / 24, "regler");
                for (let m = Infinity, still = 0, n = 0, k; still < 5 && n < 3000 && (k = (leute(0), offen())); m = k, n++) still = k < m ? 0 : still + 1; // prettier-ignore
                const leiber = () => s.scene.children.filter((o) => o && o.userData && o.userData._feldLageVon && o.userData.heim != null);
                const gez = (g) => !g.userData._drinnen && (g.visible || g.userData._satz === true || !!(r._kzBesitztFeld && r._kzBesitztFeld(g))); // prettier-ignore
                const p0 = new Map(leiber().map((g) => [g, { x: g.position.x, z: g.position.z }]));
                for (let k = 0; k < Math.round(8 / A.TAKT_DECKEL_S); k++) {
                    uhr += A.TAKT_DECKEL_S * 1000;
                    r._gameLoopTick(uhr);
                    await sleep();
                }
                cam.aspect = 16 / 9;
                cam.updateProjectionMatrix();
                cam.updateMatrixWorld(true);
                const fr = r._frustumVon(cam);
                const auge = cam.getWorldPosition(new T.Vector3());
                const augeImHaus = r._imGrundriss(auge.x, auge.z, 0) === "haus";
                // im Bild: im Kegel und die Sichtlinie frei von Hausgrundrissen (dieselbe Regel wie mengebild)
                const sicht = (x, y, z) => {
                    if (!fr.containsPoint(new T.Vector3(x, y, z))) return false;
                    const d = Math.hypot(x - auge.x, z - auge.z);
                    let raus = !augeImHaus;
                    for (let t = 0.6; t < d - 0.6; t += 0.5) {
                        const k = t / d, hh = r._imGrundriss(auge.x + (x - auge.x) * k, auge.z + (z - auge.z) * k, 0) === "haus"; // prettier-ignore
                        if (!raus) raus = !hh;
                        else if (hh) return false;
                    }
                    return true;
                };
                const wem = new Map();
                for (const b of L) if (b.leib) wem.set(b.leib, b);
                const h = stunde();
                const alle = leiber().filter((g) => !g.userData._drinnen && gez(g));
                const bild = [];
                for (const g of alle) {
                    if (!sicht(g.position.x, g.position.y + 0.4, g.position.z)) continue;
                    const a = p0.get(g);
                    const b = wem.get(g);
                    const akt = b ? r._bewohnerSoll(b, h).akt : g.userData.markt ? "markt" : "?";
                    bild.push({ g, b, akt, x: g.position.x, z: g.position.z, ry: g.rotation.y, geht: !!a && Math.hypot(g.position.x - a.x, g.position.z - a.z) >= 0.5 }); // prettier-ignore
                }
                // der Blick des Leibs (+z des Leibs ist vorn: `blick` = atan2(dx, dz) wie jeder Stand des Wirts) → ist p ihm zugewandt?
                const zu = (q, x, z) => {
                    const d = Math.hypot(x - q.x, z - q.z) || 1;
                    return (Math.sin(q.ry) * (x - q.x) + Math.cos(q.ry) * (z - q.z)) / d >= Math.cos((SP.blickGrad * Math.PI) / 180);
                };
                // DIE GRUPPEN: die Stehenden, je zwei binnen gruppeM und einander zugewandt, als Zusammenhang (Union-Find)
                const steh = bild.filter((q) => !q.geht);
                const wurzel = steh.map((_, i) => i);
                const w = (i) => (wurzel[i] === i ? i : (wurzel[i] = w(wurzel[i])));
                for (let i = 0; i < steh.length; i++)
                    for (let j = i + 1; j < steh.length; j++) {
                        const [A1, B1] = [steh[i], steh[j]];
                        if (Math.hypot(A1.x - B1.x, A1.z - B1.z) <= SP.gruppeM && zu(A1, B1.x, B1.z) && zu(B1, A1.x, A1.z)) wurzel[w(i)] = w(j);
                    }
                const comp = new Map();
                steh.forEach((_, i) => comp.set(w(i), (comp.get(w(i)) || 0) + 1));
                const groessen = [...comp.values()].filter((n) => n >= 2).sort((a, b) => b - a);
                // DIE STÄNDE IM BILD: je Stand des Plans (seine Mitte auf Tisch-Höhe im Blick) Händler, Kunde, Kisten
                const AZ = FC.platzAnziehung(S.plan);
                const T0 = FC.AUSSTATTUNG.marktstand.tritt;
                const M = FC.MARKT_GESETZ;
                const staende = [];
                for (const Pg of AZ.punkte.filter((p) => p.art === "gast")) {
                    const [cx, cz] = [S.ox + Pg.zu.x, S.oz + Pg.zu.z];
                    if (!sicht(cx, r.getTerrainHeightAt(cx, cz) + 0.9, cz)) continue;
                    const [fx, fz] = [Pg.fx, Pg.fz];
                    const lok = (x, z) => [(x - cx) * fx + (z - cz) * fz, (x - cx) * -fz + (z - cz) * fx]; // [vor, quer]
                    const hb = L.find((b) => b.rolle === "haendler" && b.orte.werk && b.orte.werk.stand === Pg.stand);
                    const hg = hb && hb.leib;
                    const hl = hg ? lok(hg.position.x, hg.position.z) : null;
                    const haendler = !hg ? "kein Leib" : hb.drinnen || hg.userData._drinnen ? "drinnen" : hl[0] <= -(SP.tischM + SP.leibM) && Math.abs(hl[1]) <= T0.ex ? "hinter" : "neben"; // prettier-ignore
                    const kunden = bild.filter((q) => {
                        const [v, qu] = lok(q.x, q.z);
                        return q.b !== hb && v >= SP.tischM + SP.leibM && v <= T0.ez + M.vorM + M.tiefM && Math.abs(qu) <= T0.ex + M.seitM && zu(q, cx, cz);
                    }).length;
                    // wessen Stand liegt in der Fläche der Gäste (jeder Stand des Tags, Schlüssel und Akt um 12 Uhr)
                    const gastFl = (o) => { const [v, qu] = lok(o.x, o.z); return v >= SP.tischM + SP.leibM && v <= T0.ez + M.vorM + M.tiefM && Math.abs(qu) <= T0.ex + M.seitM; }; // prettier-ignore
                    const gastStand = {};
                    const gastWer = [];
                    const grad = (a) => Math.round(((((a * 180) / Math.PI + 180) % 360) + 360) % 360 - 180);
                    for (const b of L)
                        for (const k of A.BEWOHNER.staende)
                            if (b.orte[k] && gastFl(b.orte[k]) && !A.BEWOHNER.staende.slice(0, A.BEWOHNER.staende.indexOf(k)).some((j) => b.orte[j] === b.orte[k])) {
                                gastStand[k] = (gastStand[k] || 0) + 1;
                                const sa = r._bewohnerSoll(b, h);
                                const o = b.orte[k], g = b.leib; // prettier-ignore
                                if (sa.ziel === o) gastWer.push(`${b.rolle}/${sa.akt}→${k} ${g ? (g.userData._drinnen ? "drinnen" : (Math.hypot(g.position.x - o.x, g.position.z - o.z).toFixed(1) + " m" + (bild.some((q) => q.g === g) ? (bild.find((q) => q.g === g) && zu(bild.find((q) => q.g === g), cx, cz) ? " zu" : " ab") + " blickStand " + grad(o.blick - Math.atan2(cx - o.x, cz - o.z)) + " leib " + grad(g.rotation.y - Math.atan2(cx - o.x, cz - o.z)) + (o.anker ? " anker " + Math.hypot(o.anker.x - cx, o.anker.z - cz).toFixed(1) : "") : " ausserBild"))) : "ohne Leib"}${b.drinnen ? " b.drinnen" : ""}`); // prettier-ignore
                            }
                    // die Kisten des Stands (`_bestandKisten` am Händler) gegen jeden Leib und den Tisch
                    let kisteImLeib = 0, kisteImStand = 0, kisteImWeg = 0; // prettier-ignore
                    const kisteWer = [];
                    const K = hb && hb.bestandBild;
                    for (const k of K && K.visible ? K.children.filter((c) => c.visible) : []) {
                        const [v, qu] = lok(k.position.x, k.position.z);
                        if (Math.abs(v) - SP.kisteM < T0.ez - 0.01 && Math.abs(qu) - SP.kisteM < T0.ex - 0.01) kisteImStand++; // (sie überlappt den Tritt der Bude; an ihm anliegen ist „am Stand“)
                        const im = alle.find((g) => Math.hypot(g.position.x - k.position.x, g.position.z - k.position.z) < SP.kisteM + SP.leibM);
                        if (im) {
                            const ib = wem.get(im);
                            if (ib && ib.weg && !ib.da) kisteImWeg++;
                            else kisteImLeib++;
                            const iw = ib && ib.orte.werk;
                            kisteWer.push(`${ib ? ib.rolle + "/" + r._bewohnerSoll(ib, h).akt : "?"} [${lok(im.position.x, im.position.z).map((v) => v.toFixed(2))}] kiste [${lok(k.position.x, k.position.z).map((v) => v.toFixed(2))}]${iw ? " werk " + Math.hypot(iw.x - im.position.x, iw.z - im.position.z).toFixed(2) + " m" : ""}${ib && ib.weg && !ib.da ? " weg" : ""}`); // prettier-ignore
                        }
                    }
                    const q1 = (v) => +v.toFixed(2);
                    const U = hb && hb.orte.werk.ur;
                    const urWarum = U && (U.x !== hb.orte.werk.x || U.z !== hb.orte.werk.z) ? { wand: !!r._bewohnerWand(U, U, true, A.BEWOHNER.standRandM), spur: !!(S.verkehr && r._verkehrAufSpur(S, U.x, U.z)), grund: r._imGrundriss(U.x, U.z, 0), ohneOrt: !!(S.standOhneOrt && S.standOhneOrt.has(hb.orte.werk)) } : null; // prettier-ignore
                    staende.push({ stand: Pg.stand, d: q1(Math.hypot(cx - auge.x, cz - auge.z)), haendler, hl: hl && hl.map(q1), akt: hb ? r._bewohnerSoll(hb, h).akt : null, kunden, gastStand, gastWer, kisten: K ? K.children.filter((c) => c.visible).length : 0, kisteImLeib, kisteImStand, kisteImWeg, kisteWer, hWeg: hb ? { weg: !!(hb.weg && !hb.da), werkM: hg ? +Math.hypot(hb.orte.werk.x - hg.position.x, hb.orte.werk.z - hg.position.z).toFixed(2) : null, satz: !!(hg && hg.userData._satz), ur: hb.orte.werk.ur ? +Math.hypot(hb.orte.werk.x - hb.orte.werk.ur.x, hb.orte.werk.z - hb.orte.werk.ur.z).toFixed(2) : 0, kisteWerkM: K ? +Math.max(0, ...K.children.map((c) => Math.hypot(c.position.x - hb.orte.werk.x, c.position.z - hb.orte.werk.z))).toFixed(2) : null, urWarum } : null }); // prettier-ignore
                }
                // JEDE GRUPPE KISTEN IM BILD (Koordinator 2.12.: „der Kisten-Würfel vorn wird ein Stapel am Stand, nicht mitten auf dem
                // Platz“): je Halter (`b.bestandBild`) seine sichtbaren Kisten im Bild, sein Bestand und der Abstand zur nächsten Bude
                const buden = AZ.punkte.filter((p) => p.art === "gast").map((p) => ({ stand: p.stand, x: S.ox + p.zu.x, z: S.oz + p.zu.z, fx: p.fx, fz: p.fz })); // prettier-ignore
                const kistenBild = [];
                for (const b of [...L, ...(S.scheunen || [])]) {
                    const K = b.bestandBild;
                    if (!K || !K.visible) continue;
                    const sv = K.children.filter((c) => c.visible && sicht(...c.getWorldPosition(new T.Vector3()).toArray()));
                    if (!sv.length) continue;
                    const m = sv[0].getWorldPosition(new T.Vector3());
                    const bu = buden.reduce((a, u) => (!a || Math.hypot(u.x - m.x, u.z - m.z) < Math.hypot(a.x - m.x, a.z - m.z) ? u : a), null); // prettier-ignore
                    const w = b.orte.werk;
                    // der Abstand jeder Kiste zum Tritt ihrer Bude (fachwerk AUSSTATTUNG.marktstand.tritt, im Rahmen ihres Blicks)
                    const MT = window.__fachwerkCore.AUSSTATTUNG.marktstand.tritt, kh = 0.31, [fx, fz] = [Math.sin((w.bude || w).blick), Math.cos((w.bude || w).blick)]; // prettier-ignore
                    const spalt = w && w.bude ? K.children.filter((c) => c.visible).map((c) => { const [dx, dz] = [c.position.x - w.bude.x, c.position.z - w.bude.z]; return Math.hypot(Math.max(0, Math.abs(dx * fz - dz * fx) - MT.ex - kh), Math.max(0, Math.abs(dx * fx + dz * fz) - MT.ez - kh)); }) : null; // prettier-ignore
                    kistenBild.push({ anBude: spalt ? { nah: +Math.min(...spalt).toFixed(2), weit: +Math.max(...spalt).toFixed(2) } : null, wer: `${b.rolle || "hof"}/${b.beruf || "-"}/${b.bestand && b.bestand.art}`, n: sv.length, d: +Math.hypot(m.x - auge.x, m.z - auge.z).toFixed(1), bude: bu ? { stand: bu.stand, d: +Math.hypot(bu.x - m.x, bu.z - m.z).toFixed(1), vor: +((m.x - bu.x) * bu.fx + (m.z - bu.z) * bu.fz).toFixed(2) } : null, werk: w ? { stand: w.stand != null ? w.stand : null, d: +Math.hypot(w.x - m.x, w.z - m.z).toFixed(1) } : null }); // prettier-ignore
                }
                // DIE LATERNEN IM BLICK (das Gesetz der Straße, fachwerk `laternen`: gezählt, nicht gerichtet — der Abstand gehört zeit-sprung-1)
                const lat = (S.plan.laternen || []).filter((l) => l && !l.wand && Number.isFinite(l.x));
                const latBild = lat.filter((l) => sicht(S.ox + l.x, r.getTerrainHeightAt(S.ox + l.x, S.oz + l.z) + 2.5, S.oz + l.z));
                cam.aspect = asp0;
                cam.updateProjectionMatrix();
                const tafel = {};
                for (const q of bild) tafel[q.akt + (q.geht ? "·geht" : "")] = (tafel[q.akt + (q.geht ? "·geht" : "")] || 0) + 1;
                // DIE FARBEN DES TUCHS IM BILD (das Merkmal „≥ 3 Kleider-Farben“): je Oberteil seine Farbe (`b.farben`, die Tracht des Stands)
                const tuch = {};
                for (const q of bild) if (q.b && q.b.farben) tuch[q.b.farben.topColor] = (tuch[q.b.farben.topColor] || 0) + 1;
                // DIE HAND IM SELBEN MOMENT (rollen-menge-2, Koordinator 2.12.: „höchstens zwei gleiche Gesten zugleich im Bild“): jeder
                // Stehende im Bild, gestellt wie Nah-Leib und Satz ihn stellen (`_animateHuman` mit seinem Gemüt zur Uhr seines Leibs
                // `uhr + atem`, `_bewohnerStandLage`) auf EINER Vorlage (ein gezeichneter Leib der Siedlung) — gehoben ist die Hand über
                // ihrer Schulter; je Name des Stands (die Geste) die Zahl der Gehobenen
                const vorlage = L.map((b) => b.leib).find((g) => g && g.userData && g.userData.rig && !g.userData._satz);
                let hand = null;
                const KS = window.__koerperCore.LEIB_SATZ, lastB = new Set(KS.baender.map((w, i) => (w && KS[w].feld === "last" ? i : -1)).filter((i) => i > 0)); // prettier-ignore
                if (vorlage) {
                    const R = vorlage.userData.rig, [wp, sp, vf] = [new T.Vector3(), new T.Vector3(), new T.Vector3()]; // prettier-ignore
                    hand = { stehend: 0, gehoben: 0, je: {}, tun: {}, vor: 0, vorLeer: 0, vorLeerWer: {} };
                    for (const q of bild) {
                        if (q.geht || !q.b) continue;
                        const gem = r._bewohnerGemuet(q.b);
                        [R._kpmulAcc, R._kpmulT] = [null, null];
                        r._animateHuman(vorlage, (q.b.uhr || 0) + (q.b.atem || 0), 0, false, false, gem);
                        vorlage.updateMatrixWorld(true);
                        hand.stehend++;
                        const tn = r._koerperMotionName(false, gem).split("/").slice(0, 2).join("/"); // (die Tätigkeit ohne die Stufe)
                        hand.tun[tn] = (hand.tun[tn] || 0) + 1;
                        const tw = `${tn} ${q.b.rolle}/${q.b.beruf}`; // (wer sie trägt: Rolle und Beruf)
                        hand.wer = hand.wer || {};
                        hand.wer[tw] = (hand.wer[tw] || 0) + 1;
                        // DIE UNTERARME VOR DEM LEIB (Koordinator 2.12. 03:13: „wer nichts tut, lässt die Arme hängen“): beide Handgelenke
                        // ≥ 0,15 m vor ihrer Schulter im Blick des Leibs; leer, wenn sein Name kein Tun trägt (LEIB_SATZ.werk), seine Hand
                        // kein Gerät und sein Gang keine Last
                        vorlage.getWorldDirection(vf);
                        const vorn = [R.armL, R.armR].every((a) => a && a.wrist && a.wrist.getWorldPosition(wp).sub(a.shoulder.getWorldPosition(sp)).dot(vf) >= 0.15); // prettier-ignore
                        if (vorn) {
                            hand.vor++;
                            const tut = r._koerperMotionName(false, gem).split("/").some((w) => !!KS.werk[w]);
                            // (das Spiel des Kinds trägt seine Haltung aus dem Gesetz des Tags — TAGES_GESETZ.haltung.spiel, koerper-kern-1:
                            // gezählt, nicht gerichtet)
                            if (r._bewohnerSoll(q.b, h).akt === "spiel") hand.vorSpiel = (hand.vorSpiel || 0) + 1;
                            else if (!tut && !(q.b.werkzeug || q.b.waffe || q.b.geraet) && !lastB.has(q.b.gangBand)) {
                                hand.vorLeer++;
                                hand.vorLeerWer[tw] = (hand.vorLeerWer[tw] || 0) + 1;
                            }
                        }
                        // DER NAME JE LEIB IM BILD (rollen-menge-2, Koordinator 2.12. 07:27 und 08:34: „der Mann bei x 810 spreizt beide
                        // Arme ohne Grund“): je Stehendem binnen 20 m sein Ort auf der Leinwand der Probe (1920 × 1080, die Kamera der
                        // Bühne), sein Name, Rolle/Beruf und je Arm der Winkel des Oberarms vom Lot — das Bild nennt den Leib beim Namen
                        const dA = Math.hypot(q.x - auge.x, q.z - auge.z);
                        if (dA < 20) {
                            const sc = new T.Vector3(q.x, q.g.position.y + 1, q.z).project(cam), ep = new T.Vector3(); // prettier-ignore
                            const lot = (a) => (a && a.elbow ? Math.round((Math.acos(Math.max(-1, Math.min(1, -a.elbow.getWorldPosition(ep).sub(a.shoulder.getWorldPosition(sp)).normalize().y))) * 180) / Math.PI) : null); // prettier-ignore
                            (hand.nah = hand.nah || []).push({ px: [Math.round(((sc.x + 1) / 2) * 1920), Math.round(((1 - sc.y) / 2) * 1080)], w: [+q.x.toFixed(2), +(q.g.position.y + 1).toFixed(2), +q.z.toFixed(2)], d: +dA.toFixed(1), nm: r._koerperMotionName(false, gem), wer: `${q.b.rolle}/${q.b.beruf}`, akt: r._bewohnerSoll(q.b, h).akt, lot: [lot(R.armL), lot(R.armR)] }); // prettier-ignore
                        }
                        if (![R.armL, R.armR].some((a) => a && a.wrist && a.wrist.getWorldPosition(wp).y > a.shoulder.getWorldPosition(sp).y)) continue; // prettier-ignore
                        const nm = tn; // (die Geste ohne die Stufe: Meister und Geselle heben dieselbe Hand)
                        hand.gehoben++;
                        hand.je[nm] = (hand.je[nm] || 0) + 1;
                    }
                    [R._kpmulAcc, R._kpmulT] = [null, null];
                    hand.auge = [auge.x, auge.y, auge.z].map((v) => +v.toFixed(2));
                    hand.kam = { q: cam.quaternion.toArray().map((v) => +v.toFixed(5)), fov: cam.fov };
                    if (hand.nah) hand.nah.sort((a, b) => a.px[0] - b.px[0]);
                }
                // DIE LAST AN IHREM GRIFF (Koordinator 2.12. 03:13: „ein Träger TRÄGT: Kiste in beiden Händen vor dem Bauch, während er
                // geht“; 05:06: „Last und Haltung verschieden (Sack auf der Schulter, Korb am Arm, Kiste vor dem Bauch)“): je Mensch im
                // Bild in einem Band der Last (`gangBand`, das Wort mit Feld `last`) die Gestalt ihrer Art — nah ein Kind seines Leibs
                // (`lastBild`, ihre Art `lastArt`) an ihrem Griff, gemessen am Rig, nie am Gesetz der Lage: die Kiste ≤ 0,12 m von der
                // Mitte der Handgelenke; der Henkel des Korbs ≤ 0,12 m vom rechten Unterarm (Ellbogen–Handgelenk), der Korb unter ihm;
                // der Sack über der rechten Schulter (≤ 0,25 m), die rechte Hand ≤ 0,08 m an ihm (seine Welt-Box) — im Satz die Senke seiner Art
                const last = { n: 0, kiste: 0, gehend: 0, stehend: 0, fern: [], ohne: [], art: {}, nArt: Object.keys(AnazhRealm.LEIB_LAUF.last.art).length }; // prettier-ignore
                const zuStrecke = (p, a, b) => { const ab = b.clone().sub(a), u = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / Math.max(1e-9, ab.lengthSq()))); return p.distanceTo(a.clone().addScaledVector(ab, u)); }; // prettier-ignore
                for (const q of bild) {
                    if (!q.b || !lastB.has(q.b.gangBand)) continue;
                    last.n++;
                    const art = KS[KS.baender[q.b.gangBand]].art;
                    const ja = last.art[art] || (last.art[art] = { n: 0, gehend: 0 });
                    ja.n++;
                    const g = q.b.leib, G = g && !g.userData._satz && g.userData.lastBild, rg = g && g.userData.rig; // prettier-ignore
                    let ok = !G && q.b.satzGeraet === "geraet:last-" + art;
                    if (G && rg) {
                        g.updateMatrixWorld(true);
                        const W = (o) => o.getWorldPosition(new T.Vector3());
                        const [wl, wr, er, sr, gp] = [W(rg.armL.wrist), W(rg.armR.wrist), W(rg.armR.elbow), W(rg.armR.shoulder), W(G)];
                        let d;
                        if (G.userData.lastArt !== art) d = Infinity;
                        else if (art === "kiste") {
                            d = gp.distanceTo(wl.clone().add(wr).multiplyScalar(0.5));
                            // der Griff: der Abstand der Handgelenke, je nahem Träger (die Kiste ist 0,40 m breit)
                            const wd = wl.distanceTo(wr);
                            // die Höhe: die Mitte der Kiste über dem Fuß im Maß des Kopfs (Gelenk `head` über dem Fuß) — vor dem Bauch heißt
                            // 0,58–0,78 (der Nabel ≈ 0,60 der Größe, das Kopf-Gelenk ≈ 0,87; an b26a143b/01cb1671 hing sie an der Hüfte, 0,50)
                            const fy = W(g).y, hb = +((gp.y - fy) / (W(rg.head).y - fy)).toFixed(2); // prettier-ignore
                            if (!(hb >= 0.58 && hb <= 0.78)) (last.tief = last.tief || []).push(hb);
                            (last.griff = last.griff || []).push(`${+wd.toFixed(2)} m · Höhe ${hb} ${q.b.rolle}/${q.b.beruf} ${r._koerperMotionName(q.geht, r._bewohnerGemuet(q.b))}`); // prettier-ignore
                        } else if (art === "korb") d = zuStrecke(gp, er, wr) + (gp.y < Math.min(er.y, wr.y) - 0.2 ? Infinity : 0);
                        else {
                            const hand = new T.Box3().setFromObject(G).distanceToPoint(wr);
                            d = gp.y > sr.y && gp.distanceTo(sr) <= 0.25 && hand <= 0.08 ? 0 : gp.distanceTo(sr);
                            (last.sack = last.sack || []).push(`Schulter ${gp.distanceTo(sr).toFixed(2)} · Hand ${hand.toFixed(2)} m, ${wr.y > sr.y ? "über" : "unter"} der Schulter`); // prettier-ignore
                        }
                        ok = d <= 0.12;
                        if (!ok) last.fern.push(`${art} ${Number.isFinite(d) ? d.toFixed(2) + " m" : "fremde Art " + G.userData.lastArt}`);
                    }
                    if (!ok) {
                        last.ohne.push(`${art} ${q.b.rolle}/${q.b.beruf}/${r._bewohnerSoll(q.b, h).akt}${q.geht ? "·geht" : ""}${G ? " nah" : " satz " + q.b.satzGeraet}`); // prettier-ignore
                        continue;
                    }
                    last.kiste++;
                    if (q.geht) (last.gehend++, ja.gehend++);
                    else last.stehend++;
                }
                // DIE HAND IN DER KISTE (Koordinator 2.12. 03:13: „der Mann vorn streckt beide Arme steif in die Kiste“): je naher Leib im
                // Bild (sein Rig, gestellt wie gezeichnet) jedes Handgelenk und jeder Ellbogen gegen jede sichtbare Kiste eines Vorrats
                // (ihre Welt-Box, 2 cm eingezogen) — wer mit Hand oder Arm in einer Kiste steckt, beim Namen und mit seinem Tun
                const kisten = [];
                for (const b of [...L, ...(S.scheunen || [])]) if (b.bestandBild && b.bestandBild.visible) for (const c of b.bestandBild.children) if (c.visible) kisten.push(new T.Box3().setFromObject(c).expandByScalar(-0.02)); // prettier-ignore
                // DER RAUM AM STAND (die Reichweite des Leibs, nicht nur sein Leib): jeder Ort, an dem ein Mensch stundenlang steht (jeder
                // Stand seines Tags samt Ursprung, der Punkt vor und in jeder Tür), gegen jede sichtbare Kiste eines Vorrats — ihr Abstand
                // zur Kante der Kiste; Soll ≥ die Hälfte des persönlichen Raums (`BEWOHNER.raumM`), denn Arme und Last reichen vor den Leib
                const raum = { soll: AnazhRealm.BEWOHNER.raumM / 2, min: null, eng: [] };
                for (const b of L) {
                    const o = b.orte || {};
                    const pkt = [...AnazhRealm.BEWOHNER.staende.flatMap((k) => (o[k] ? [o[k], o[k].ur] : [])), o.vor, o.ein].filter((p) => p && Number.isFinite(p.x)); // prettier-ignore
                    for (const p of pkt)
                        for (const k of kisten) {
                            const d = k.distanceToPoint(new T.Vector3(p.x, (k.min.y + k.max.y) / 2, p.z)) - 0.02;
                            if (raum.min == null || d < raum.min) raum.min = +d.toFixed(2);
                            if (d < raum.soll) raum.eng.push(`${b.rolle}/${b.beruf} ${d.toFixed(2)} m`);
                        }
                }
                raum.eng = [...new Set(raum.eng)];
                // DER LEIB IM STAPEL (Koordinator 2.12. 05:06 „der Mann vorn links steht IN dem Kistenstapel“): jeder Punkt eines Bewohners
                // in seinen Orten (jeder Wert von `orte`, auch die Punkte einer Runde und ihr Ursprung) und jeder Leib im Augenblick
                // gegen jede sichtbare Kiste — innerhalb der Kapsel des Leibs (`LEIB.kapsel.radiusM`) heißt „im Stapel“
                const kap = window.__koerperCore.LEIB.kapsel.radiusM;
                const imStapel = { ort: [], leib: [] };
                const punkte = (v, k, aus) => {
                    if (!v || typeof v !== "object") return;
                    if (Array.isArray(v)) return v.forEach((w, i) => punkte(w, k + "[" + i + "]", aus));
                    if (Number.isFinite(v.x) && Number.isFinite(v.z)) aus.push([k, v]);
                    if (v.ur && v.ur !== v) punkte(v.ur, k + ".ur", aus);
                };
                const inKiste = (x, z) => kisten.find((k) => k.distanceToPoint(new T.Vector3(x, (k.min.y + k.max.y) / 2, z)) < kap);
                for (const b of L) {
                    const aus = [];
                    for (const [k, v] of Object.entries(b.orte || {})) punkte(v, k, aus);
                    for (const [k, v] of aus) if (inKiste(v.x, v.z)) imStapel.ort.push(`${b.rolle}/${b.beruf} ${k}`);
                    const g = b.leib;
                    if (g && g.visible !== false && !g.userData._drinnen && inKiste(g.position.x, g.position.z)) imStapel.leib.push(`${b.rolle}/${b.beruf}/${r._bewohnerSoll(b, h).akt}${b.weg ? "·geht" : ""}`); // prettier-ignore
                }
                imStapel.ort = [...new Set(imStapel.ort)];
                const handKiste = [];
                for (const q of bild) {
                    const g = q.b && q.b.leib, rg = g && !g.userData._satz && g.userData.rig; // prettier-ignore
                    if (!rg) continue;
                    g.updateMatrixWorld(true);
                    const glied = [rg.armL.wrist, rg.armR.wrist, rg.armL.elbow, rg.armR.elbow].filter(Boolean).map((o) => o.getWorldPosition(new T.Vector3())); // prettier-ignore
                    if (glied.some((p) => kisten.some((k) => k.containsPoint(p)))) handKiste.push(`${q.b.rolle}/${q.b.beruf}/${r._bewohnerSoll(q.b, h).akt} ${r._koerperMotionName(q.geht, r._bewohnerGemuet(q.b))}`); // prettier-ignore
                }
                return { uhr: +h.toFixed(2), imBild: bild.length, gehend: bild.filter((q) => q.geht).length, gruppen: groessen, staende, laternen: { bild: latBild.length, plan: lat.length }, tafel, tuch, hand, kistenBild, last, handKiste, raum, imStapel }; // prettier-ignore
            };
            if (!taeter) return await lauf();
            const sicht = {};
            for (const [t, [name, fn]] of Object.entries({
                // die Kiste fragt nur die Häuser (der Stand vor stadtplatz-kiste): ihr Fuß kennt keinen Stand der Siedlung
                // der Vorrat wächst vom Händler aus, nicht an seiner Bude (der Würfel auf dem Platz an 6dcc241c)
                "kiste-vom-haendler": ["_bestandKisten", (f) => function (b, ...x) { const w = b.orte && b.orte.werk, bu = w && w.bude; if (bu) delete w.bude; try { return f.call(this, b, ...x); } finally { if (bu) w.bude = bu; } }], // prettier-ignore
                // die Kiste fragt keinen Stand eines Menschen (und wächst vom Händler aus — an der Bude reicht sie an diesem Platz an keinen)
                "kiste-ohne-stand": ["_bestandKisten", (f) => function (b, m) { const w = b.orte && b.orte.werk, bu = w && w.bude; if (bu) delete w.bude; try { return f.call(this, b, m, { liste: [] }); } finally { if (bu) w.bude = bu; } }], // prettier-ignore
                // die Geste ohne eigene Phase (die Parade): jeder Leib steht zur selben Uhr — der Spitze der Geste der rechten Hand
                // die Kiste der Last bleibt am Ursprung des Leibs (die Lage folgt nicht den Händen): sie steht ihm zu Füßen
                "kiste-am-fuss": ["_leibLastLage", () => function (g, rg, G = g.userData.lastBild) { if (G) G.position.set(0, 0, 0); }], // prettier-ignore
                // jeder Träger trägt dieselbe Last (die Kiste vor dem Bauch an 4a589fa0): die Art fällt aus dem Lebenslauf
                "last-eine-art": ["_bewohnerLeibLauf", (f) => function (S, b, feld) { const v = f.call(this, S, b, feld); return feld === "last" && v ? { kg: v.kg, art: "kiste" } : v; }], // prettier-ignore
                "geste-gleichtakt": ["_animateHumanoidRig", (f) => { const KC = window.__koerperCore, t0 = [...Array(72)].map((_, i) => i / 10).reduce((a, t) => (KC.leibGesteWert(t, 1) > KC.leibGesteWert(a, 1) ? t : a), 0); return function (rig, t, ...x) { return f.call(this, rig, t0, ...x); }; }], // prettier-ignore
            })) {
                const zurueck = [];
                decke(name, fn, zurueck);
                // (die Kisten stehen einmal gebaut: der Täter baut sie an seinem Gesetz neu, `_bestandFort`)
                if ([].concat(taeter).includes(t)) (r._bestandFort(S), (sicht[t] = await lauf()));
                for (const f of zurueck) f();
                r._bestandFort(S);
            }
            return { sicht };
        } finally {
            s.dayLengthMinutes = tag0;
        }
    });

    // ── schreck (mensch.menge.kollektiv#2): DIE SCHRECK-FRONT am Markt der vollen Stadt — der Rumpf der Station (punkte-maschine
    // meisterkarte-quelle/punkte/stationen/k2-mensch-menge.js `SCHRECK`, ihre Uhr `STADT` aus k2-mensch-geist.js) wörtlich: um 10 Uhr,
    // der Gegenlauf 2 Spiel-s ohne Tat, dann die Tat 2 m neben dem Spieler am Platz (`damageCreature` vom Spieler), 6 Spiel-s im Takt
    // des Spiels; die Front v = Var(d) ÷ Cov(d, t) über den ersten Takt, in dem einer binnen 60 m ≥ 0,5 m weiter vom Opfer steht,
    // die Flucht = Anteil der Zeugen (≤ zeugeM) nach 6 s ≥ 0,5 m weiter weg. Bis hier erschrak jeder Zeuge im Takt der Tat (Front 51,72).
    await buehne("schreck", async () => {
        const G = await stadtAm("stadt-voll", "schreck");
        if (G.fehler) return G;
        const S = G.S;
        const L = S.liste;
        const tag0 = s.dayLengthMinutes;
        s.dayLengthMinutes = A.DAY_LENGTH_DEFAULT_MINUTES;
        const stunde = () => (((s.timeOfDay % 1) + 1) % 1) * 24;
        const ankunft = () => {
            let n = 0;
            for (let m = Infinity, still = 0, k; still < 5 && n < 3000 && (k = (leute(0), L.reduce((x, b) => x + (b.leib == null || b.ankunft ? 1 : 0), 0))); m = k) {
                still = k < m ? 0 : still + 1;
                n++;
            }
            return n;
        }; // prettier-ignore
        const uhrAuf = (h) => {
            const d = Math.abs(stunde() - h);
            if (Math.min(d, 24 - d) < 0.3) (r.setTimeOfDay(((h + 12) % 24) / 24, "regler"), leute(0));
            r.setTimeOfDay((h % 24) / 24, "regler");
            return ankunft();
        };
        let uhr = performance.now();
        const takt = async (n) => {
            for (let k = 0; k < n; k++) {
                uhr += A.TAKT_DECKEL_S * 1000;
                r._gameLoopTick(uhr);
                await sleep();
            }
        };
        const lauf = async () => {
            const P = r._ortPose([S.ox, S.oz], "platz");
            pm.set(P.x, r._voxelSurfaceY(P.x, P.z) + 1.8, P.z);
            s.renderer.setAnimationLoop(null);
            uhrAuf(10);
            await takt(10);
            // DER ANSCHLUSS AUS DEM RASTER (flucht-anschluss, kollektiv#2 Preis): (a) die Frage (`_bewohnerAnschluss`) gibt an je
            // 1 200 Punkten der Saaten mit Netz (die Stadt und die nächste, so die Bühne eine trägt; im Rahmen ihrer Knoten ± 30 m) denselben Knoten wie die
            // Reihe über alle — und dieselben `anschlussN` in derselben Ordnung (das Raster des Grunds); der alte Rumpf (map + sort
            // über alle Knoten) lebt NUR hier als Maß. (b) in den Takten der Flucht geht keine Frage über alle Knoten (gezählt am
            // Netz: die Lesungen seiner Knoten-Reihe je Frage). Täter (Selbsttest): „sort-ueber-alle“ — der alte Rumpf
            const reihe = (N, p) => N.knoten.map((q, i) => ({ i, d: (q.x - p.x) ** 2 + (q.z - p.z) ** 2 })).sort((a, b) => a.d - b.d).slice(0, A.BEWOHNER.anschlussN); // prettier-ignore
            const anschluss = { N: A.BEWOHNER.anschlussN, n: 0, gleich: 0, reiheGleich: 0, saaten: [], abweichend: [], rufe: 0, voll: 0, takte: 0 }; // prettier-ignore
            {
                const andere = [...(r._bewohnerSiedlungen || new Map()).values()]
                    .filter((q) => q !== S && q.wache && q.plan && (q.plan.roads || []).length && q.liste && q.liste.length)
                    .sort((a, b) => Math.hypot(a.ox - S.ox, a.oz - S.oz) - Math.hypot(b.ox - S.ox, b.oz - S.oz));
                let zz = 0x9e3779b9;
                const zufall = () => ((zz = (Math.imul(zz, 1664525) + 1013904223) >>> 0) / 4294967296);
                const saaten = [S, andere[0]].filter(Boolean), je = Math.ceil(1200 / saaten.length);
                for (const Q of saaten) {
                    const N = r._bewohnerNetz(Q);
                    const K = N.knoten;
                    const [x0, x1, z0, z1] = [Math.min(...K.map((q) => q.x)) - 30, Math.max(...K.map((q) => q.x)) + 30, Math.min(...K.map((q) => q.z)) - 30, Math.max(...K.map((q) => q.z)) + 30]; // prettier-ignore
                    const R = N.grund.raster || (N.grund.raster = AnazhRealm._knotenRaster(N.grund.knoten));
                    anschluss.saaten.push(`„${Q.plan.name || Q.plan.seed}“ ${K.length} Knoten`);
                    for (let k = 0; k < je; k++) {
                        const p = { x: x0 + zufall() * (x1 - x0), z: z0 + zufall() * (z1 - z0) };
                        const alt = reihe(N, p);
                        const frei = alt.find((c) => !r._bewohnerWand(p, K[c.i]));
                        const [soll, ist] = [frei ? frei.i : -1, r._bewohnerAnschluss(N, p)];
                        anschluss.n++;
                        if (ist === soll) anschluss.gleich++;
                        else if (anschluss.abweichend.length < 3) anschluss.abweichend.push(`${p.x.toFixed(1)}/${p.z.toFixed(1)}: ${ist} statt ${soll}`);
                        if (R(p.x, p.z, A.BEWOHNER.anschlussN).map((c) => c.i).join() === alt.map((c) => c.i).join()) anschluss.reiheGleich++;
                    }
                }
            }
            // DER AUSWEG IN RATEN (kollektiv-preis-1, der Preis der Station): die Wache prüft nach der Tat die Stände
            // (`_bewohnerStandPruefen`) unter der EINEN Frist — ihr Schritt ist EIN Punkt des Auswegs (`_bewohnerAuswegGang`). Gemessen
            // an den Ständen, deren Gesetz den Boden geht (der Posten, `gilt`: je 0,5 m `_koerperBodenUnter`), je zwei: der Gang vom
            // Ursprung bis `spurAuswegM`, kein Punkt frei (die längste Suche) — die Proben des Gesetzes je Schritt (`next`). Täter
            // (Selbsttest): „ausweg-512“ — der alte Gang, ein Schritt je 512 Punkten (an stadt-voll 90–234 ms in einem Takt)
            const ausweg = { staende: 0, schritte: 0, proben: 0, max: 0, boden: 0, bodenMax: 0, msMax: 0, wer: [] };
            {
                const N = r._bewohnerNetz(S);
                const [unter, eigenU] = [r._koerperBodenUnter, Object.prototype.hasOwnProperty.call(r, "_koerperBodenUnter")];
                let gelesen = 0;
                r._koerperBodenUnter = function (...a) {
                    gelesen++;
                    return unter.apply(this, a);
                };
                try {
                    const gesehen = new Set();
                    for (const b of L)
                        for (const k of A.BEWOHNER.staende) {
                            const st = b.orte[k], u = st && (st.ur || st);
                            if (!st || gesehen.has(st) || typeof st.gilt !== "function" || ausweg.staende >= 2) continue;
                            gesehen.add(st);
                            const g0 = gelesen;
                            st.gilt(u.x + 3, u.z);
                            if (gelesen - g0 < 2) continue; // das Gesetz geht den Boden nicht
                            ausweg.staende++;
                            ausweg.wer.push(`${b.rolle}/${k} ${u.x.toFixed(1)}/${u.z.toFixed(1)}`);
                            const gesetz = (x, z) => (ausweg.proben++, st.gilt(x, z));
                            const gang = r._bewohnerAuswegGang(N, { x: u.x, z: u.z }, true, null, 0, () => false, A.BEWOHNER.spurAuswegM, gesetz, null); // prettier-ignore
                            for (let w = { done: false }; !w.done; ) {
                                const [p0, b0, t0] = [ausweg.proben, gelesen, performance.now()];
                                w = gang.next();
                                ausweg.schritte++;
                                ausweg.msMax = Math.max(ausweg.msMax, +(performance.now() - t0).toFixed(2));
                                ausweg.max = Math.max(ausweg.max, ausweg.proben - p0);
                                ausweg.bodenMax = Math.max(ausweg.bodenMax, gelesen - b0);
                            }
                        }
                } finally {
                    ausweg.boden = gelesen;
                    if (eigenU) r._koerperBodenUnter = unter;
                    else delete r._koerperBodenUnter;
                }
            }
            const fx = pm.x + 2, fz = pm.z, o = { x: fx, z: fz };
            const lage = () => new Map(L.filter((b) => b.leib && !b.drinnen).map((b) => [b, { x: b.leib.position.x, z: b.leib.position.z }]));
            const abO = (p) => Math.hypot(p.x - o.x, p.z - o.z);
            const ZM = A.BEWOHNER.zeugeM;
            const g0 = lage();
            await takt(20);
            const g1 = lage();
            let gegenN = 0, gegenWeg = 0;
            const vorher = new Set();
            for (const [b, p] of g0) {
                const q = g1.get(b);
                if (q && abO(q) - abO(p) > 0.5) vorher.add(b);
                if (abO(p) >= ZM || !q) continue;
                gegenN++;
                if (abO(q) - abO(p) > 0.5) gegenWeg++;
            }
            const opfer = r.spawnCreatureAt(fx, r._voxelSurfaceY(fx, fz), fz, "happy", "wesen", { precise: true, bodySize: 0.6 });
            if (!opfer) return { fehler: "Spawn des Opfers" };
            const vor = lage();
            const zeugen = [...vor].filter(([, p]) => abO(p) < ZM).map(([b]) => b);
            const tat = r.damageCreature(opfer, 9999, { source: "player", fromPos: { x: pm.x, y: pm.y, z: pm.z } });
            const KS = S.schreck;
            const reakt = new Map();
            const [frage, eigen] = [r._bewohnerAnschluss, Object.prototype.hasOwnProperty.call(r, "_bewohnerAnschluss")];
            r._bewohnerAnschluss = function (N, p) {
                const K = N.knoten;
                let gelesen = 0;
                N.knoten = new Proxy(K, { get: (t, k, w) => (typeof k === "string" && /^\d+$/.test(k) && gelesen++, Reflect.get(t, k, w)) }); // prettier-ignore
                try {
                    return frage.call(this, N, p);
                } finally {
                    N.knoten = K;
                    anschluss.rufe++;
                    if (K.length && gelesen >= K.length) anschluss.voll++;
                }
            };
            for (let k = 1; k <= 60; k++) {
                try {
                    await takt(1);
                } finally {
                    anschluss.takte++;
                }
                for (const [b, p] of vor) {
                    if (reakt.has(b) || !b.leib) continue;
                    const d0 = abO(p);
                    if (d0 > 60) continue;
                    if (abO(b.leib.position) - d0 >= 0.5) reakt.set(b, { d: d0, t: k * A.TAKT_DECKEL_S });
                }
            }
            if (eigen) r._bewohnerAnschluss = frage;
            else delete r._bewohnerAnschluss;
            const nach = lage();
            let fl = 0, fn = 0;
            // wer von den Zeugen nicht floh (nur Befund): nie erschrocken · spät (ab > 5 s) · erschrocken und nicht weg · drinnen
            const still = { nie: 0, spaet: 0, steht: 0, drinnen: 0 };
            for (const b of zeugen) {
                const p = vor.get(b), q = nach.get(b);
                if (!p || !q) {
                    if (p) still.drinnen++;
                    continue;
                }
                fn++;
                if (abO(q) - abO(p) > 0.5) fl++;
                else {
                    const e = KS && KS.erschrak.get(b);
                    const art = !e ? "nie" : e.ab > 5 ? "spaet" : "steht";
                    still[art]++;
                    const zl = b.ziel ? +Math.hypot(b.ziel.x - o.x, b.ziel.z - o.z).toFixed(1) : null;
                    (still.wer || (still.wer = [])).push(`${art} ${b.rolle}/${b.akt} d0 ${abO(p).toFixed(1)} weg ${(abO(q) - abO(p)).toFixed(1)}${e ? " ab " + e.ab.toFixed(1) : ""} ziel@${zl} weichen ${!!b.weichen} schaut ${!!(KS && KS.schaut.has(b))}`); // prettier-ignore
                }
            }
            for (const c of [...(s.creatures || []), ...(s.leichname || [])]) if (c === opfer) r.removeCreature(c);
            const pts = [...reakt.values()];
            let front = 0;
            if (pts.length >= 3) {
                const md = pts.reduce((x, p) => x + p.d, 0) / pts.length, mt = pts.reduce((x, p) => x + p.t, 0) / pts.length;
                let cov = 0, vd = 0;
                for (const p of pts) (cov += (p.d - md) * (p.t - mt)), (vd += (p.d - md) ** 2);
                front = cov > 1e-9 ? +(vd / cov).toFixed(2) : 999;
            }
            // die Zerlegung (nur Befund): je Ring von 5 m die Reagierten, ihre mittlere Zeit, und wer schon ohne Tat wegging
            const ringe = {};
            for (const [b, p] of reakt) {
                const k = Math.min(55, Math.floor(p.d / 5) * 5);
                const R = ringe[k] || (ringe[k] = { n: 0, t: 0, vorher: 0, ab: 0, abN: 0 });
                R.n++;
                R.t += p.t;
                const e0 = KS && KS.erschrak.get(b);
                if (e0) (R.ab += e0.ab), R.abN++;
                if (vorher.has(b)) R.vorher++;
            }
            for (const R of Object.values(ringe)) (R.t = +(R.t / R.n).toFixed(2)), (R.ab = R.abN ? +(R.ab / R.abN).toFixed(2) : null);
            const imKreis = [...vor.values()].filter((p) => abO(p) <= 60).length;
            return { ausweg, anschluss, zeugen: zeugen.length, gezaehlt: fn, flucht: fn ? +(fl / fn).toFixed(3) : null, front, reagiert: pts.length, imKreis, jenseits: pts.filter((p) => p.d > ZM).length, gegenlauf: gegenN ? +(gegenWeg / gegenN).toFixed(3) : null, tat: !!(tat && tat.ok), zeugeM: ZM, uhr: +stunde().toFixed(3), ringe, still }; // prettier-ignore
        };
        try {
            if (!taeter) return await lauf();
            const sicht = {};
            for (const [t, [name, fn]] of Object.entries({
                // die Kunde im selben Takt (das Gesetz vor werk-am-ort-2): jeder draußen binnen zeugeM erschrickt im Takt der Tat
                "kunde-takt": ["_bewohnerSchreckSieht", () => function () {
                    return AnazhRealm.BEWOHNER.zeugeM;
                }], // prettier-ignore
                // der alte Rumpf der Frage (bis flucht-anschluss): jede Frage ordnet jeden Knoten des Netzes
                "sort-ueber-alle": ["_bewohnerAnschluss", () => function (N, p) {
                    const nah = N.knoten.map((q, i) => ({ i, d: (q.x - p.x) ** 2 + (q.z - p.z) ** 2 })).sort((a, b) => a.d - b.d).slice(0, AnazhRealm.BEWOHNER.anschlussN); // prettier-ignore
                    const frei = nah.find((c) => !this._bewohnerWand(p, N.knoten[c.i]));
                    return frei ? frei.i : -1;
                }], // prettier-ignore
                // der alte Gang des Auswegs (bis kollektiv-preis-1): ein Schritt je 512 Punkten und je Punkt, der am Anschluss scheitert
                "ausweg-512": ["_bewohnerAuswegGang", () => function* (N, o, ausDerWand = false, raum = null, rand = 0, frei = null, weit = AnazhRealm.BEWOHNER.auswegM, gesetz = null, amTuer = null) {
                    const M = N.ausweg || (N.ausweg = new WeakMap());
                    const m = M.get(o);
                    if (m && m.stand === N.stand && m.x === o.x && m.z === o.z) return m.p;
                    const BW = AnazhRealm.BEWOHNER;
                    let [gefunden, punkte] = [null, 0];
                    for (let r = 0.6, drin = 1; r <= weit + 1e-6 && !gefunden && drin; r += 0.6) {
                        drin = gesetz ? 0 : 1;
                        for (let i = 0, n = Math.max(12, Math.ceil((2 * Math.PI * r) / 0.6)); i < n && !gefunden; i++) {
                            if (++punkte % 512 === 0) yield;
                            const q = { x: o.x + Math.cos((i * 2 * Math.PI) / n) * r, z: o.z + Math.sin((i * 2 * Math.PI) / n) * r };
                            if (gesetz) {
                                if (!gesetz(q.x, q.z)) continue;
                                drin++;
                            }
                            if (raum && raum(q)) continue;
                            const g = this._imGrundriss(q.x, q.z, BW.saumM);
                            if (g === "haus" || g === "bau") continue;
                            if (frei && !frei(q)) continue;
                            if (this._bewohnerWand(q, q, true, rand) || (!ausDerWand && this._bewohnerWand(o, q))) continue;
                            if (!this._landAt(q.x, q.z, 0.2)) continue;
                            const k = this._bewohnerAnschluss(N, q);
                            if (k >= 0 && (!amTuer || amTuer(q, k))) gefunden = q;
                            else yield;
                        }
                    }
                    M.set(o, { p: gefunden, stand: N.stand, x: o.x, z: o.z });
                    return gefunden;
                }], // prettier-ignore
            })) {
                const zurueck = [];
                decke(name, fn, zurueck);
                if ([].concat(taeter).includes(t)) sicht[t] = await lauf();
                for (const f of zurueck) f();
            }
            return { sicht };
        } finally {
            s.dayLengthMinutes = tag0;
        }
    });

    // ── seuche (mensch.menge.seuche#2): DER AUSBRUCH DER VOLLEN STADT — der Leser des Kandidaten der Station (cloud-post/
    // werk-am-ort-2-station): der Ausbruch 0 der Stadt (`_bewohnerSeuche`: die Kontakte aus der Kette jedes Bewohners, gezeichnet
    // oder nicht, koerper `seucheAusbruch`) — wie viele er trifft, ob die Kurve S-I-R ist, R0 der frühen Fälle im Band des Erregers;
    // und der Konsum: am Tag seiner Spitze ist jeder, den er mit Symptomen ansteckend hält, im Satz krank (`b.krank` des Tags) und
    // sein Tag (`tagesKette` krank) hält ihn um 10, 12 und 15 Uhr daheim (oder am Posten, den er wie im Regen hält)
    await buehne("seuche", async () => {
        const G = await stadtAm("stadt-voll", "seuche");
        if (G.fehler) return G;
        const S = G.S;
        const KC = window.__koerperCore;
        const SG = KC.SEUCHE_GESETZ;
        const lauf = () => {
            const t0 = performance.now();
            const A = r._bewohnerSeuche(S, 0);
            const ms = Math.round(performance.now() - t0);
            if (!A) return { fehler: "kein Ausbruch: keiner der Stadt hat einen Kontakt" };
            const beginn = KC.seucheBeginn(S.plan.seed >>> 0, 0);
            const d = beginn + A.spitze;
            const L = S.liste;
            const krankHeute = [];
            L.forEach((b, i) => {
                const a = A.tag[i];
                if (A.symptom[i] && a >= 0 && A.spitze >= a + SG.latentT && A.spitze < a + SG.latentT + SG.ansteckT) krankHeute.push(b);
            });
            const imSatz = krankHeute.filter((b) => r._bewohnerLauf(S, b, "krank", d)).length;
            // daheim — oder am Posten, den der Kranke hält wie im Regen (der Händler, der Fahrer, die Wache: Akt arbeit/streife)
            const amPosten = (z) => z.akt === "arbeit" || z.akt === "streife";
            const daheim = krankHeute.filter((b) => {
                const K = KC.tagesKette(b.same, b.rolle, b.orte, 0, true, () => 0);
                return [10, 12, 15].every((h) => KC.tagesZiel(K, h).wo === "heim" || amPosten(KC.tagesZiel(K, h)));
            }).length;
            const q = A.kurve.filter((x, t) => t % 5 === 0).map((x) => x[2]);
            // der Grad des Netzes (nur Befund): Kontakte je Bewohner unterwegs und am Krankenbett, ihre Stunden
            const KK = S.seuche.K;
            const mw = (f) => +(KK.reduce((x, k) => x + f(k), 0) / KK.length).toFixed(2);
            const grad = { geht: mw((k) => k.geht.length), gehtH: mw((k) => k.geht.reduce((x, c) => x + c[1], 0)), liegt: mw((k) => k.liegt.length), ohne: KK.filter((k) => !k.geht.length).length }; // prettier-ignore
            const nichtDaheim = krankHeute.filter((b) => {
                const K = KC.tagesKette(b.same, b.rolle, b.orte, 0, true, () => 0);
                return ![10, 12, 15].every((h) => KC.tagesZiel(K, h).wo === "heim" || amPosten(KC.tagesZiel(K, h)));
            }).slice(0, 4).map((b) => b.rolle + " " + [10, 12, 15].map((h) => KC.tagesZiel(KC.tagesKette(b.same, b.rolle, b.orte, 0, true, () => 0), h).wo).join("/")); // prettier-ignore
            const r0 = A.r0 == null ? null : +A.r0.toFixed(2);
            return { bewohner: L.length, faelle: A.faelle, ungezeichnet: L.filter((b, i) => A.tag[i] >= 0 && !b.leib).length, sir: A.sir, r0, band: SG.r0, imBand: r0 != null && r0 >= SG.r0[0] && r0 <= SG.r0[1], wachstum: A.wachstum == null ? null : +A.wachstum.toFixed(3), spitze: A.spitze, tage: A.kurve.length, beginn, krankHeute: krankHeute.length, imSatz, daheim, kurveI5: q, beta: +A.beta.toFixed(5), ms, grad, nichtDaheim }; // prettier-ignore
        };
        if (!taeter) return lauf();
        const sicht = {};
        for (const [t, [name, fn]] of Object.entries({
            // die Kette trägt keinen Kontakt außer Haus (der Tag ohne Ort): der Ausbruch bleibt in den Häusern seiner Einschleppungen —
            // am Krankenbett nur, wer im selben Haus wohnt (`heim`). Bis hier blieb `liegt` ganz: der Kranke hält seinen Tag draußen
            // vor dem eigenen Haus (koerper `tagesPlan` krank: heim, drinnen false), und wer dort vorbeiging, blieb sein Kontakt —
            // in der Stadt des main e80f9c5d trug das 238 von 1 357 (R0 1,56), der Täter fiel am R0 statt am Ausbruch
            "kontakt-leer": ["_bewohnerSeucheKontakte", (f) => function (S) {
                const L = (S && S.liste) || [];
                return f.apply(this, arguments).map((k, i) => ({ geht: [], liegt: k.liegt.filter(([j]) => L[j] && L[i] && L[j].heim === L[i].heim) })); // prettier-ignore
            }], // prettier-ignore
            // der Satz liest die Seuche nicht (das Gesetz vor werk-am-ort-2: krank nur der Wurf der Woche)
            "seuche-ungelesen": ["_bewohnerSeucheKrank", () => () => false],
        })) {
            const zurueck = [];
            S.seuche = null;
            decke(name, fn, zurueck);
            if ([].concat(taeter).includes(t)) sicht[t] = lauf();
            for (const f of zurueck) f();
            S.seuche = null;
        }
        return { sicht };
    });
}

// das Band der Absage des Einkaufs im Regen (Cools, Moons, Creemers & Wets 2010, Tab. 3: 16,2 %), um die Streuung der Stichprobe
const MENGEBILD_ABSAGE = [0.05, 0.35];
// der Anteil der Gehenden, der ± 2 m am Punkt seiner Kette steht (werk-am-ort)
const WERKORT_AM_PUNKT = 0.9;

// DAS URTEIL (Node) der Proben des Menschen: `soll(bedingung, text)` sammelt im Urteil von kreatur-proben.cjs
function menschUrteil(name, z, soll) {
    // DIE MENGE IM BILD (bild#2): ≥ 100 im Bild, ≥ 40 gehend, keine Zwillinge
    if (name === "mengebild") {
        if (z.fehler) return soll(false, `mengebild: ${z.fehler}`);
        soll(z.imBild >= 100, `Menschen im Bild ${z.imBild} (Soll ≥ 100) um ${z.uhr} Uhr`);
        soll(z.gehend >= 40, `Gehende im Bild ${z.gehend} (Soll ≥ 40)`);
        soll(z.zwillinge <= 0, `Zwillinge im Bild ${z.zwillinge} (Soll ≤ 0)`);
        const g = z.regen || { anteil: "ungemessen", einkauf: 0, heim: 0 };
        soll(g.einkauf >= 20 && g.anteil >= MENGEBILD_ABSAGE[0] && g.anteil <= MENGEBILD_ABSAGE[1], `Einkäufer, die der Regen 0,6 heim schickt: ${g.heim} von ${g.einkauf} (Anteil ${g.anteil}, Soll ${MENGEBILD_ABSAGE.join("–")}: Cools 2010 sagt 16,2 % ab), im Niesel ${g.niesel}`); // prettier-ignore
    }
    // DER STADTPLATZ (die Szene des Bild-Buchs, Koordinator 21:28): GERICHTET wird, was das Gesetz dieser Bahn trägt — keine Kiste
    // eines Stands im Leib eines Menschen oder im Tisch (`_bestandKisten`, Täter `kiste-ohne-stand`). GEZÄHLT (nicht gerichtet, offen
    // mit ihrem Soll und ihrem Halter) die übrigen Merkmale der Szene: Gehende ≥ 8 von 35 und Gruppen zu 2–4 (der Tag,
    // koerper-kern-1 `tagesPlan` · die Menge, leser-mensch-1), je Stand sein Händler hinter dem Tisch und ein Kunde davor (der
    // Punkt des Plans, fachwerk `platzAnziehung` · zeit-sprung-1), die Laternen (das Gesetz der Straße, fachwerk `laternen`)
    if (name === "stadtplatz") {
        if (z.fehler) return soll(false, `stadtplatz: ${z.fehler}`);
        const st = z.staende || [];
        soll(st.length >= 1 && st.every((q) => q.kisteImLeib === 0 && q.kisteImStand === 0), `Kisten im Leib eines Stehenden ${st.reduce((n, q) => n + q.kisteImLeib, 0)}, im Stand ${st.reduce((n, q) => n + q.kisteImStand, 0)} (Soll 0; Stände im Bild ${st.length}, Kisten ${st.map((q) => q.kisten).join(",")})${st.some((q) => q.kisteWer.length) ? " — " + st.flatMap((q) => q.kisteWer.map((w) => "#" + q.stand + " " + w)).join(" · ") : ""}`); // prettier-ignore
        // (rollen-menge-2) der Stapel steht an seiner Bude: die nächste Kiste berührt ihren Tritt (≤ 0,1 m), die weiteste steht
        // höchstens zwei Kisten (1,24 m) von ihm — Koordinator 2.12. „ein Stapel am Stand, nicht mitten auf dem Platz“
        const kb = (z.kistenBild || []).filter((k) => k.anBude);
        soll(kb.length >= 1 && kb.every((k) => k.anBude.nah <= 0.1 && k.anBude.weit <= 1.24), `Kisten an der Bude: ${kb.filter((k) => !(k.anBude.nah <= 0.1 && k.anBude.weit <= 1.24)).length} Stapel abseits von ${kb.length} (Soll 0; Spalt zum Tritt nah ≤ 0,1 · weit ≤ 1,24 m — ${kb.map((k) => k.wer.split("/")[0] + " " + k.anBude.nah + "/" + k.anBude.weit).join(" · ")})`); // prettier-ignore
        if (z.kistenBild) soll(true, `gezählt: Kisten im Bild ${z.kistenBild.map((k) => `${k.wer} ${k.n} in ${k.d} m${k.bude ? ", Bude #" + k.bude.stand + " " + k.bude.d + " m (vor " + k.bude.vor + ")" : ""}${k.werk ? ", Werk " + (k.werk.stand != null ? "#" + k.werk.stand + " " : "") + k.werk.d + " m" : ""}`).join(" · ") || "keine"}`); // prettier-ignore
        // (rollen-menge-2) höchstens zwei gleiche Gesten im selben Moment (Koordinator 2.12., die Parade an 6dcc241c)
        const H = z.hand, gest = H ? Object.entries(H.je).sort((a, b) => b[1] - a[1]) : []; // prettier-ignore
        soll(!!H && H.stehend >= 1 && (!gest.length || gest[0][1] <= 2), `Hand gehoben im selben Moment: ${gest.length ? gest[0][0] + " " + gest[0][1] : "0"} (Soll ≤ 2 je Geste; gehoben ${H ? H.gehoben : "?"} von ${H ? H.stehend : "?"} Stehenden im Bild${gest.length > 1 ? " — " + gest.slice(1).map(([k, n]) => k + " " + n).join(" · ") : ""})`); // prettier-ignore
        const LA = z.last;
        soll(!!LA && LA.kiste === LA.n, `Last nicht an ihrem Griff im Bild: ${LA ? LA.n - LA.kiste : "?"} von ${LA ? LA.n : "?"} (Soll 0; nah die Kiste ≤ 0,12 m von der Mitte der Handgelenke, der Henkel des Korbs am rechten Unterarm, der Sack über der rechten Schulter an der Hand ≤ 0,08 m${LA && LA.fern.length ? " — fern " + LA.fern.slice(0, 6).join(" · ") : ""}${LA && LA.ohne.length ? " — " + LA.ohne.slice(0, 6).join(" · ") : ""})`); // prettier-ignore
        soll(!!LA && LA.gehend >= 1, `Last getragen im Gang im Bild: ${LA ? LA.gehend : "?"} (Soll ≥ 1; getragen ${LA ? LA.kiste : "?"}, davon stehend ${LA ? LA.stehend : "?"})`); // prettier-ignore
        // (rollen-menge-2, Koordinator 2.12. 05:06) Last und Haltung verschieden: die Arten der Last im Bild (je Art ein Band, eine
        // Pose, eine Gestalt) — Soll alle drei Arten des Gesetzes (stamm LEIB_LAUF.last.art), keine trägt mehr als die Hälfte der Träger
        const arten = LA ? Object.entries(LA.art).sort((a, b) => b[1].n - a[1].n) : [];
        const nArt = LA ? LA.nArt : 3;
        soll(arten.length >= nArt && arten[0][1].n * 2 <= LA.n, `Arten der Last im Bild: ${arten.length} von ${nArt} (Soll alle; die häufigste ≤ die Hälfte der ${LA ? LA.n : "?"} Träger — ${arten.map(([k, v]) => k + " " + v.n + (v.gehend ? " (" + v.gehend + " gehend)" : "")).join(" · ") || "keine"})`); // prettier-ignore
        soll(!!LA && LA.kiste >= 1 && !(LA.tief || []).length, `Kiste vor dem Bauch je nahem Träger: ${LA ? (LA.griff || []).length - (LA.tief || []).length : "?"} von ${LA ? (LA.griff || []).length : "?"} (Soll alle; ihre Mitte 0,58–0,78 der Höhe des Kopf-Gelenks${LA && LA.tief ? " — außerhalb " + LA.tief.join(", ") : ""})`); // prettier-ignore
        const RM = z.raum;
        // (gezählt, nicht gerichtet — offen: der Stapel hält nur den Leib frei, nicht seine Reichweite; ihn weiter zu rücken setzt
        // ihn heute auf den gerückten Stand eines Händlers, der Stand rückt erst nach dem Stapel)
        if (RM) soll(true, `gezählt: Raum am Stand vor einer Kiste des Vorrats: ${RM.eng.length} näher als ${RM.soll} m (die Hälfte von BEWOHNER.raumM) bis zur Kante der nächsten Kiste — nächster ${RM.min} m${RM.eng.length ? ": " + RM.eng.slice(0, 4).join(" · ") : ""}`); // prettier-ignore
        const IS = z.imStapel;
        soll(!!IS && !IS.ort.length && !IS.leib.length, `Leib im Kistenstapel: Orte ${IS ? IS.ort.length : "?"} · Leiber ${IS ? IS.leib.length : "?"} (Soll 0; kein Punkt eines Bewohners und kein Leib binnen der Kapsel des Leibs an einer Kiste des Vorrats${IS && (IS.ort.length || IS.leib.length) ? " — " + [...IS.ort, ...IS.leib].slice(0, 6).join(" · ") : ""})`); // prettier-ignore
        // gezählt, nicht gerichtet: der Griff je nahem Träger (Abstand der Handgelenke, die Kiste 0,40 m breit) und wer mit Hand
        // oder Ellbogen in einer Kiste des Vorrats steckt (Koordinator 2.12. 03:13 „streckt beide Arme steif in die Kiste“)
        if (LA) soll(true, `gezählt: Griff der nahen Träger ${(LA.griff || []).join(" · ") || "keiner"} · Sack ${(LA.sack || []).join(" · ") || "keiner"} · Hand in einer Kiste des Vorrats ${(z.handKiste || []).length}${(z.handKiste || []).length ? " (" + z.handKiste.join(" · ") + ")" : ""}`); // prettier-ignore
        soll(!!H && H.vorLeer === 0, `Unterarme vor dem Leib ohne Tun, Gerät oder Last: ${H ? H.vorLeer : "?"} von ${H ? H.stehend : "?"} Stehenden (Soll 0 — wer nichts tut, lässt die Arme hängen; vor dem Leib ${H ? H.vor : "?"}, davon im Spiel ${H ? H.vorSpiel || 0 : "?"} — die Haltung des Akts spiel, TAGES_GESETZ.haltung, gezählt${H && H.vorLeer ? " — " + Object.entries(H.vorLeerWer).sort((a, b) => b[1] - a[1]).map(([k, n]) => k + " " + n).join(" · ") : ""})`); // prettier-ignore
        if (H && H.tun) soll(true, `gezählt: Tätigkeiten der Stehenden im Bild ${Object.keys(H.tun).length} — ${Object.entries(H.tun).sort((a, b) => b[1] - a[1]).map(([k, n]) => k + " " + n).join(" · ")}`); // prettier-ignore
        const tafel = Object.entries(z.tafel || {}).map(([k, n]) => `${k} ${n}`).join(" · "); // prettier-ignore
        const gr = (z.gruppen || []).filter((n) => n <= 4);
        const nenne = (f) => st.filter(f).map((q) => `#${q.stand} ${q.d} m ${q.haendler}${q.hl ? " [" + q.hl.join(",") + "]" : ""}${q.hWeg && q.hWeg.urWarum ? " gerückt " + q.hWeg.ur + " m (" + Object.entries(q.hWeg.urWarum).filter(([, v]) => v).map(([k, v]) => (v === true ? k : k + " " + v)).join(", ") + ")" : ""}`).join(" · "); // prettier-ignore
        soll(true, `gezählt, offen: Gehende im Bild ${z.gehend} von ${z.imBild} um ${z.uhr} Uhr (Soll ≥ 8 von 35) — ${tafel} · Gruppen zu 2–4 ${gr.length} (Soll ≥ 3) · Händler hinter dem Tisch ${st.filter((q) => q.haendler === "hinter").length} von ${st.length}${st.some((q) => q.haendler !== "hinter") ? " (" + nenne((q) => q.haendler !== "hinter") + ")" : ""} · Stände mit Kunde davor ${st.filter((q) => q.kunden >= 1).length} von ${st.length} · Kisten im Weg eines Gehenden ${st.reduce((n, q) => n + (q.kisteImWeg || 0), 0)} (die Kiste ist keine Hülle des Gangs) · Laternen im Blick ${z.laternen.bild} von ${z.laternen.plan} (Soll ≥ 12) · Tuch im Bild ${Object.entries(z.tuch || {}).sort((a, b) => b[1] - a[1]).map(([k, n]) => k + " " + n).join(" · ")}`); // prettier-ignore
        return;
    }
    // DIE SEUCHE (seuche#2): ≥ 100 im Ausbruch, die Kurve S-I-R, R0 im Band des Erregers, und jeder Kranke des Tags krank im Satz
    // und daheim
    if (name === "seuche") {
        if (z.fehler) return soll(false, `seuche: ${z.fehler}`);
        soll(z.faelle >= 100, `Bewohner im Ausbruch ${z.faelle} von ${z.bewohner} (Soll ≥ 100), Spitze am Tag ${z.spitze} von ${z.tage}, I je 5 Tage ${z.kurveI5.join(" ")}`); // prettier-ignore
        soll(z.sir, `Kurve in der Form S-I-R: ${z.sir} (Spitze am Tag ${z.spitze} von ${z.tage})`);
        soll(z.imBand, `R0 der frühen Fälle aus dem Baum der Ansteckung ${z.r0} (Soll ${z.band.join("–")}, Mills 2004), Wachstum r ${z.wachstum} je Tag, β ${z.beta}`);
        soll(z.krankHeute >= 1 && z.imSatz === z.krankHeute && z.daheim === z.krankHeute, `Kranke am Tag der Spitze ${z.krankHeute}: krank im Satz ${z.imSatz}, daheim (oder am Posten) um 10/12/15 Uhr ${z.daheim}${(z.nichtDaheim || []).length ? " — fort: " + z.nichtDaheim.join(" · ") : ""}; Netz je Bewohner ${JSON.stringify(z.grad)}`); // prettier-ignore
        return;
    }
    // DIE SCHRECK-FRONT (kollektiv#2): die Station am Markt — ≥ 100 Zeugen, Front 3–8 m/s, ≥ 90 % der Zeugen auf der Flucht weg
    if (name === "schreck") {
        if (z.fehler) return soll(false, `schreck: ${z.fehler}`);
        const ringe = Object.entries(z.ringe || {}).map(([k, R]) => `${k} m ${R.n} (${R.t} s, erschrocken ${R.ab} s, ohne Tat weg ${R.vorher})`).join(" · "); // prettier-ignore
        soll(z.tat && z.zeugen >= 100, `Zeugen der Tat ${z.zeugen} (Soll ≥ 100) um ${z.uhr} Uhr, Tat ${z.tat}`);
        // DER AUSWEG IN RATEN (kollektiv-preis-1): je Schritt des Gangs höchstens EINE Probe des Gesetzes — die EINE Frist schneidet nach ihr
        const aw = z.ausweg || { staende: 0, wer: [] };
        soll(aw.staende >= 1 && aw.proben >= 512 && aw.max <= 1, `Proben des Gesetzes je Schritt des Auswegs max ${aw.max} (Soll 1) — ${aw.proben} Proben in ${aw.schritte} Schritten an ${aw.staende} Ständen, deren Gesetz den Boden geht (${aw.wer.join(" · ") || "keiner"}; Soll ≥ 1 Stand, ≥ 512 Proben), Boden-Lesungen je Schritt max ${aw.bodenMax}, der längste Schritt ${aw.msMax} ms (_bewohnerAuswegGang)`); // prettier-ignore
        // DER ANSCHLUSS AUS DEM RASTER (flucht-anschluss): gleich der Reihe über alle, und keine Frage der Flucht über alle Knoten
        const an = z.anschluss || { n: 0, saaten: [], abweichend: [] };
        soll(an.saaten.length >= 1 && an.n >= 1000 && an.gleich === an.n && an.reiheGleich === an.n, `der Anschluss aus dem Raster gleich der Reihe über alle Knoten: ${an.gleich} von ${an.n} Punkten, die ${an.N} nächsten in derselben Ordnung ${an.reiheGleich} (${an.saaten.join(" · ") || "keine Saat"}; Soll ≥ 1 000 Punkte, alle gleich)${an.abweichend.length ? " — " + an.abweichend.join(" · ") : ""}`); // prettier-ignore
        soll(an.rufe >= 1 && an.voll === 0, `Fragen des Anschlusses über alle Knoten je Flucht-Takt ${an.takte ? +(an.voll / an.takte).toFixed(2) : "—"} (Soll 0) — ${an.voll} von ${an.rufe} Fragen in ${an.takte} Takten (_bewohnerAnschluss)`); // prettier-ignore
        soll(z.front >= 3 && z.front <= 8, `Schreck-Front ${z.front} m/s (Soll 3–8) — reagiert ${z.reagiert} von ${z.imKreis} binnen 60 m (jenseits ${z.zeugeM} m: ${z.jenseits}), Gegenlauf ohne Tat ${z.gegenlauf}; je Ring: ${ringe}`); // prettier-ignore
        const w = z.still || {};
        soll(z.flucht >= 0.9, `Zeugen auf der Flucht weg ${z.flucht} (Soll ≥ 0,9) — ${z.gezaehlt} gezählt; nicht weg: nie erschrocken ${w.nie}, spät ${w.spaet}, erschrocken und stehend ${w.steht}, drinnen ${w.drinnen}${w.wer ? " — " + w.wer.join(" · ") : ""}`); // prettier-ignore
        return;
    }
    // DER MENSCH AN SEINEM ORT (werk-am-ort): die Stichprobe der Station (≥ 20 von 20, wer geht, am Punkt seiner Kette) und die
    // Klasse — jeder Gehende der Stadt ± 2 m am Punkt der Kette, keiner ohne Kette
    if (name === "werkort") {
        if (z.fehler) return soll(false, `werkort: ${z.fehler}`);
        const was = z.verfehlt.map((v) => `${v.wer} ${v.akt} (${v.wie}) ${v.d == null ? "ohne Abstand" : v.d + " m"}`).join(", ");
        soll(z.angetroffen >= 20, `Stichproben-Personen ± 2 m angetroffen ${z.angetroffen} von ${z.stichproben} um ${z.uhr} Uhr — nicht angetroffen: ${was}`);
        const k = z.klasse;
        soll(k.ohneKette === 0, `Gehende ohne Kette ihres Tags: ${k.ohneKette}`);
        const N = z.nachlass || { heimImRegen: 0, umkehr: "ungemessen", wer: [] };
        soll(N.heimImRegen >= 20 && N.umkehr === 0, `der Regen lässt nach (0,45 → 0,05 in 2 s, 15 Uhr): ${N.umkehr} von ${N.heimImRegen} Heimgeschickten kehren mitten im Abschnitt um (${N.wer.join(" · ") || "—"})`); // prettier-ignore
        // DIE ROLLE AUF 30 M (geraet-satz): jeder Halter im Satz trägt sein Gerät, ≥ 3 Gattungen, je Gattung der Griff ≤ 0,15 m an
        // der Hand und höchstens GERAET_ECKEN Ecken (die Mengen-Stufe: der Mensch im Satz trägt 946; die Studio-Gestalt trug bis 10 011)
        const GERAET_ECKEN = 300;
        const R = z.rolle || { halter: 0, gezeichnet: 0, gattungen: {}, ohne: ["ungemessen"] };
        const G = Object.entries(R.gattungen);
        const schief = G.filter(([, g]) => !(g.griffM <= 0.15 && g.ecken <= GERAET_ECKEN));
        soll(R.halter >= 20 && R.gezeichnet === R.halter && G.length >= 3 && !schief.length, `die Rolle auf 30 m: ${R.gezeichnet} von ${R.halter} Haltern im Satz tragen ihr Gerät, ${G.length} Gattungen (Soll ≥ 3) — ${G.map(([a, g]) => `${a} ${g.n}× Griff ${g.griffM} m Spanne ${g.spanneM} m Ecken ${g.ecken}`).join(" · ") || "—"}; ohne: ${R.ohne.join(" · ") || "—"}; am Werk ${R.amWerk} in ${R.haltungen} Haltungen, Handlungen ${(R.handlungen || []).length} (${(R.handlungen || []).join("/")})`); // prettier-ignore
        soll(k.gehende >= 20 && k.amPunkt >= WERKORT_AM_PUNKT * k.gehende, `der Gehende steht nicht am Punkt seiner Kette: ${k.amPunkt} von ${k.gehende} ± 2 m (Soll ≥ ${100 * WERKORT_AM_PUNKT} %), ${k.hinter} dahinter, ${k.vor} voraus — Abstand zum Punkt der Kette (dahinter +) p10 ${k.restM.p10} · Median ${k.restM.med} · p90 ${k.restM.p90} m (${k.restM.min} … ${k.restM.max})`); // prettier-ignore
        return;
    }
    // DIE SOHLE AUF DEM GEZEICHNETEN BODEN (Lehre 22, leib.K2): p90 |Abstand| ≤ 5 cm, der Schlechteste ≤ 10 cm (Winter 1992)
    if (name === "sohle") {
        if (z.fehler) return soll(false, `sohle: ${z.fehler}`);
        soll(z.gehend >= 10 && z.absP90 <= 5 && Math.abs(z.schlechtester) <= 10, `die Sohle des Bewohners über dem gezeichneten Boden: p90 |Abstand| ${z.absP90} cm, der Schlechteste ${z.schlechtester} cm an ${z.wer} (Soll ≤ 5 / ≤ 10; ${z.n} Lesungen, ${z.gehend} gehend, Median ${z.median} · p10 ${z.p10} · p90 ${z.p90} cm, ${z.ueber5} über 5 cm)`); // prettier-ignore
        soll(z.stadt.n >= 40 && z.stadt.absP90 <= 3 && Math.abs(z.stadt.schlechtester) <= 10 && z.stadt.unterDecke + z.stadt.kante <= 0.02 * (z.stadt.n + z.stadt.unterDecke + z.stadt.kante), `Stadt: die Sohle des Bewohners auf dem Boden des Bilds (Strahl nach unten): p90 |Abstand| ${z.stadt.absP90} cm, der Schlechteste ${z.stadt.schlechtester} cm an ${z.stadt.wer} (Soll ≤ 3 / ≤ 10, neben dem Band ≤ 2 %; ${z.stadt.n} Lesungen im Umkreis 60 m, ${z.stadt.ohne} ohne Strahl, ${z.stadt.stufe} auf Stufe, ${z.stadt.unterDecke} unter Decke, ${z.stadt.kante} an der Kante (${z.stadt.kanteWer}), ${z.stadt.gehend} gehend, p50 ${z.stadt.absP50} cm, ${z.stadt.ueber3} über 3 cm)`); // prettier-ignore
        return;
    }
    // DIE WEGE (mensch.K3) je Siedlung — das Start-Dorf und die Stadt (Staffel 2: nH ≥ 27): keine Kapsel in einer Wand, jeder
    // Durchgang durch die Tür, 4–10 Wege, 24 Spielstunden ohne Steckenbleiber, auf Wegen ≥ 0,85, ≥ 100 m je Bewohner und
    // Tag, keine Berührung
    const st = name === "bewohner" ? z.stadt : null;
    if (st) soll(!st.fehler && st.haeuser >= 27, `Stadt: ${st.fehler || st.haeuser + " Häuser (Soll nH ≥ 27)"}`);
    if (st && st.stapel) soll(!st.stapel.length, `Stadt: Stände gestapelt: ${st.stapel.length} näher als raumM (${st.stapel.slice(0, 4)})`); // prettier-ignore
    if (st && st.imStueck) soll(!st.imStueck.length, `Stadt: Stände in einem Stück des Platzes: ${st.imStueck.length} (${st.imStueck.slice(0, 4)})`); // prettier-ignore
    if (st && st.rueckkehr) soll(st.rueckkehr.n >= 1 && !st.rueckkehr.wartet.length, `Stadt: die Rückkehr an einen gehaltenen Punkt: ${st.rueckkehr.wartet.length} von ${st.rueckkehr.n} warten beiseite (${st.rueckkehr.wartet.slice(0, 2)})`); // prettier-ignore
    if (st && st.wartende) soll(st.wartende.n >= 1 && !st.wartende.stehen.length, `Stadt: der Wartende im Weg: ${st.wartende.stehen.length} von ${st.wartende.n} mit Vorrang stehen vor ihm (${st.wartende.stehen[0] || "—"}; Soll: binnen 1 Spielminute vorbei)`); // prettier-ignore
    if (st && st.fassade) soll(st.fassade.n >= 1 && !st.fassade.stehen.length, `Stadt: die Wahl an der Fassade: ${st.fassade.stehen.length} von ${st.fassade.n} stehen an der Wand (${st.fassade.stehen[0] || "—"}; Soll: binnen 3 Spielminuten vorbei)`); // prettier-ignore
    if (st && st.haendler) soll(!st.haendler.length, `Stadt: Stände ohne Händler: ${st.haendler.length} von ${st.staende} (${st.haendler.slice(0, 4)})`); // prettier-ignore
    // DIE VOLLE STADT (mensch.K1 Staffel 2, ihr Nah-Ring): ≥ 200 Bewohner, ≥ 40 im Nah-Ring mit laufendem Gang
    const ri = st && st.ring;
    if (ri)
        soll(
            ri.gesamt >= 200 && ri.nahGang >= 40,
            `Stadt: ${ri.gesamt} Bewohner, im Nah-Ring ${ri.nah} draußen, ${ri.nahGang} mit laufendem Gang (Soll ≥ 200, ≥ 40)`
        );
    for (const [v, wo] of [
        [name === "bewohner" && z.wege, ""],
        [st && st.wege, "Stadt: "],
    ]) {
        if (!v) continue;
        soll(v.wandN === 0, `${wo}Durchdringung: ${v.wandN} Takte in einer Wand (${v.wand})`);
        const ow = v.ohneWeg || { zeilen: "ungemessen", n: "ungemessen", wer: [] };
        soll(
            ow.zeilen === 0,
            `${wo}ohne Weg: ${ow.zeilen} Bruch-Zeilen „erreicht keinen Weg frei“ im Buch des Melders (${ow.n}×; ${ow.wer.join(" · ") || "—"})`
        );
        soll(
            v.durch > 0 && v.tuer === v.durch,
            `${wo}nicht über die Tür: ${v.durch - v.tuer} von ${v.durch} (${v.falsch})`
        );
        soll(
            !v.ausserN && !v.steckenN && v.aufWeg >= 0.85 && !v.kurzN && !v.beruehrN,
            `${wo}Wege ${v.wegeMin}–${v.wegeMax} (${v.ausser}), ${v.steckenN} Steckenbleiber (${v.stecken}), auf Wegen ${v.aufWeg} (Soll ≥ 0,85), Strecke min ${v.streckeMin} m (Soll ≥ 100 je Tag: ${v.kurz}; krank ${v.krankN}: ${v.krank}), Berührung: ${v.beruehrN} (${v.beruehr})`
        );
        soll(
            v.stand.n >= 10 && v.stand.mm <= 10,
            `${wo}der Stand nach dem Gang: die Sohle höchstens ${v.stand.mm} mm vom Boden ihres Punkts (Soll ≤ 10; ${v.stand.ueber} von ${v.stand.n} Halten darüber; ${v.stand.wer})`
        );
    }
    // das Start-Dorf (ohne `--ort` und am Genesis-Ort: seine Wege)
    if (name === "bewohner" && z.wege) {
        const [sg, b, wk] = [z.satzGang || {}, z.blick, z.wiederkehr || { ueberN: "ungemessen" }];
        soll(
            z.leiber > 0 && Math.abs(z.quote - 1) <= 0.05,
            `Bewohner-Quote ${z.quote} (${z.leiber} Leiber, Σ leute ${z.sollSumme})`
        );
        soll(!z.leerN, `${z.leerN} Haus ohne Bewohner: ${z.leer.join(" · ")}`);
        soll(
            z.imBlick.ego >= 10 && z.imBlick.third >= 10,
            `Dorfplatz 10 Uhr im Blick: ${z.imBlick.ego} Ego / ${z.imBlick.third} Third`
        );
        soll(z.alsLeib <= z.nahLeiber, `${z.alsLeib} Leiber als Leib gezeichnet (Soll ≤ ${z.nahLeiber})`);
        // DER TAG (mensch.K2): das Gesetz der Uhr, bit-gleich je Same, jeder trifft seine Soll-Orte, springt nie nah, und wer
        // nach 1 h Abwesenheit zurückkommt, findet jeden auf ±2 m dort, wo ihn sah, wer blieb
        soll(z.planGleich, "kein Tagesplan, bit-gleich je Same");
        soll(z.tagTakt === 0, `der Tag beginnt mit Geschichte: ${z.tagTakt} s Takt der Bewohner vor ihm`);
        soll(
            z.trefferMin >= 0.9,
            `Soll-Orte über 24 Spielstunden: min ${z.trefferMin} (Soll ≥ 0,9; ${z.unterN} darunter: ${z.unter.join(" · ")})`
        );
        soll(
            z.stationen > 0 && z.schmiede10 > 0 && z.schmiede2 === 0,
            `Schmiede um 10/2 Uhr: ${z.schmiede10}/${z.schmiede2} am Werk`
        );
        soll(z.wege.sprungN === 0, `Sprung im Nahbereich: ${z.wege.sprungN} Takte > 2 m`);
        soll(
            wk.n > 0 && wk.ueberN === 0,
            `Wiederkehr nach 1 h Abwesenheit: ${wk.ueberN} von ${wk.n} über ±2 m (max ${wk.maxM} m: ${wk.ueber}; der Weiteste je Prüf-Stunde ${wk.weitester})`
        );
        soll(sg.schlupf <= 0.05 && sg.wegLeib >= 10, `der Satz gleitet: Schlupf ${sg.schlupf} über ${sg.wegLeib} m`);
        const kn = z.koennen || { n: 0, ohne: "ungemessen", wer: [], geher: 0, rho: "ungemessen", haelften: "ungemessen" };
        soll(
            kn.n > 0 && kn.ohne === 0 && kn.geher >= 10 && kn.rho >= 0.5,
            `das Können trägt den Gang nicht: ${kn.ohne} von ${kn.n} Bewohnern gehen nicht Einheit × gang × lauf (${kn.wer}), Rang-Korrelation Können ↔ gegangenes Tempo ${kn.rho} über ${kn.geher} Geher (Soll ≥ 0,5; die Hälfte mit mehr Können geht × ${kn.haelften}, Streuung des Tempos ${kn.cv})`
        );
        soll(
            kn.bezugN >= 10 && Math.abs(kn.bezug - 1) <= kn.bezugTol,
            `der Bezugs-Leib des Gangs ist nicht der erwachsene Median: ${kn.bezugN} Erwachsene der Liste laufen mit 30 J im Median ${kn.bezug} des Bezugs (Soll 1 ± ${kn.bezugTol}; koerper KOENNEN_BEZUG)`
        );
        // (die Kanten, an denen das Gesetz ein anderes Tempo verlangt, sind der Konsum der Linse: ohne sie misst sie nichts)
        const at = z.aktTempo || { n: 0, max: "ungemessen", kanten: 0, wer: [] };
        soll(
            at.n >= 100 && at.kanten >= 5 && at.max === 0,
            `das Tempo folgt nicht dem Akt: bis ${at.max} Bewohner je Schritt gehen das Tempo ihres vorigen Akts über ${at.n} Schritte des Tags, ${at.kanten} Kanten mit anderem Gesetz (Soll ≥ 5; ${at.wer.join(" · ")}) — die Kante des Akts schreibt es, nicht der Blick`
        );
        const dw = z.daheimWerk || { n: 0, falsch: "ungemessen", wer: [] };
        soll(
            dw.n > 0 && dw.falsch === 0,
            `daheim am Werk: ${dw.falsch} von ${dw.n} Bewohnern, deren Werk ihr Haus ist, tragen den Stand ihres Werks als Abend oder Tisch (${dw.wer}) — der Abend daheim sitzt vor der Tür, der Tisch daheim ist drinnen`
        );
        const ht = z.haltung || { n: 0, mit: 0, maxGrad: "ungemessen", wer: "", je: {} };
        soll(
            ht.n >= 10 && ht.mit >= 3 && ht.maxGrad <= 1,
            `die Haltung des Stands im Satz: ${ht.maxGrad}° zum nahen Leib an ${ht.wer || "—"} (Soll ≤ 1°; ${ht.n} Stehende, ${ht.mit} mit Haltung, die Körper-Ruhe des Mess-Leibs ${ht.ruheGrad}°; je Stand an der Zeile ${Object.entries(ht.je).map(([k, v]) => `${k} ${v}°`).join(" · ")}; gemessen zwischen zwei Zeilen ${ht.zwischenGrad}° an ${ht.zwischenWer || "—"} — ${Object.entries(ht.zwischen || {}).map(([k, v]) => `${k} ${v}°`).join(" · ")}; im Wechsel des Gewichts ${ht.wechsel || 0} Stehende, ${ht.wechselGrad || 0}°; der Satz hinter der Uhr ≤ ${ht.verzugS || 0} s)`
        );
        const gs = z.gestalt || { n: 0, gestalten: 0, max: "ungemessen", wer: "", mass: "", je: [] };
        // das Soll: 5 % je Maß — die Welt der Linse (Pullover) hält es (9a1552f3: Schulter 2,4 · Taille 2,0 · Hüfte 3,8 %, 73 im
        // Satz). Offen am Dorf unter dem Poncho (Werkbank, GTX 1050: Schulter ≤ 4,8 · Taille ≤ 12,7 · Hüfte ≤ 7,4 %): dem Netz der
        // Menge (Kante 0,21 E) fehlt die Ecke unter dem Arm, die Anlage (koerper armAnlage) drückt die Ecken vorn und hinten nicht
        // ein — eine Runde Entspannung tauscht Taille gegen Hüfte (Ofen, 40 Bewohner: Taille Median 7,4 → 5,5 %, Hüfte 2,8 → 8,5 %)
        const GESTALT_SOLL = [5, 5, 5];
        soll(
            gs.n >= 10 && gs.gestalten >= 2 && gs.je.length === 3 && gs.je.every((x, k) => x <= GESTALT_SOLL[k]),
            `die Gestalt des Stands im Satz: ${gs.max} % zum nahen Leib an ${gs.wer || "—"} (${gs.mass || "—"}; bedeckte Breite je Körperhöhe; ${gs.n} im Satz, ${gs.gestalten} Gestalten mit nahem Leib; Schulter · Taille · Hüfte höchstens ${gs.je.join(" · ")} %, Soll ≤ ${GESTALT_SOLL.join(" · ")} %, Ziel 5 % je Maß)`
        );
        soll(
            b.n >= 10 && b.quote >= 0.9 && b.sektorMax <= 0.5,
            `der Blick der Stehenden: ${b.quote} von ${b.n} auf ihr Ziel, ${b.sektorMax} in einer Richtung`
        );
        soll(!z.ohnePlatz, `ohne Platz: ${z.ohnePlatz} (${z.ohnePlatzWer.join(" · ")})`);
        soll(!z.stapel.length, `Stände gestapelt: ${z.stapel.length} näher als raumM (${z.stapel.slice(0, 4)})`);
        soll(!z.imStueck.length, `Stände in einem Stück des Platzes: ${z.imStueck.length} (${z.imStueck.slice(0, 4)})`);
        soll(!z.haendlerFehlt.length, `Stände ohne Händler um 12:30: ${z.haendlerFehlt.length} von ${z.staende} (${z.haendlerFehlt.slice(0, 4)})`);
        // jedes Haus trägt die Hülle seines Studios (die Wand der Wege)
        soll(z.huellen === z.haeuser, `${z.haeuser - z.huellen} Häuser ohne Hülle`);
    }
    // DIE BEGEGNUNG (mensch.K5 Staffel 1): je Gang (der Vorbeigang 2 m daneben, drei durch seinen Stand) der Kopf auf 10° zum
    // Spieler ≤ 0,5 s ab 3 m (als Leib, im Fenster im Bild), der Blick folgt dem Reiz, kein Bewohner näher als zwei Kapseln; die Gewalt neben ihm weitet
    // den Abstand des vierten Gangs um ≥ 0,3 m, die Gegenprobe ohne Erinnerung bleibt auf 0,15 m beim zweiten; nach der Gewalt WEICHT
    // der Zeuge (`_bewohnerWeichen`): steht er wieder, steht er ≥ begegnungM weiter von der Tat als sein alter Stand; kam der
    // Spieler ihm im vierten Gang (durch seinen neuen Stand) nicht auf begegnungM nahe, gab es keinen Kopf zu wenden
    if (name === "begegnung") {
        const [zu, d] = [z.zuS, z.dMin];
        const begegnet = (i) => i < 3 || d[3] <= z.begegnungM;
        soll(
            zu.every((t, i) => !begegnet(i) || (t !== null && t <= 0.5)) && z.imBild.every((x, i) => !begegnet(i) || x),
            `Kopf-Zuwendung ab 3 m: ${zu.join(" / ")} s (Soll ≤ 0,5; als Leib im Bild ${z.imBild})`
        );
        // DER BLICK FOLGT DEM REIZ (stand-lebt 2, `_bewohnerReiz`): wer steht, schaut dem nächsten Bewegten schon ab `reizM` nach —
        // am Ereignis (3 m) kommt der Vorbeigang von der Seite seines Leibs (≥ 30°), und sein Kopf steht bis auf die Spanne der
        // Augen (`augeNurRad`) auf dem Spieler. Bis stand-lebt 2 wandte sich der Kopf erst ab 3 m (das Maß hieß „der Vorbeigang ab
        // ≥ 30°“ am Kopf selbst); der Täter „reizlos“ (kein Reiz) steht am Ereignis wie damals neben dem Spieler.
        soll(
            z.seitEreignis >= 30 && z.amEreignis <= Math.round(z.augeNurGrad),
            `der Blick folgt dem Reiz nicht: am Ereignis steht der Kopf ${z.amEreignis}° neben dem Spieler (Soll ≤ ${Math.round(z.augeNurGrad)}°, die Spanne der Augen — ab ${z.reizM} m schaut, wer steht, dem Bewegten nach), der Vorbeigang kommt ${z.seitEreignis}° neben seinem Leib (Soll ≥ 30)`
        );
        soll(
            Math.max(...z.beruehrt) === 0 && Math.min(...d) > 0.7,
            `Berührung: ${z.beruehrt}, Abstand min ${d.join(" / ")} m`
        );
        soll(
            z.furcht > 0 && d[3] - d[1] >= 0.3 && Math.abs(d[2] - d[1]) <= 0.15,
            `die Erinnerung lenkt den Abstand nicht: ohne ${d[1]} · Gegenprobe ${d[2]} · nach der Gewalt ${d[3]} m (Furcht ${z.furcht})`
        );
        soll(z.fort >= z.begegnungM, `der Zeuge weicht nicht: ${z.fort} m weiter von der Tat als sein Stand (Soll ≥ begegnungM ${z.begegnungM} m)`);
    }
}

module.exports = {
    BUEHNEN: `await (${menschBuehnen.toString()})();`,
    // DIE DORF-PROBEN (`startDorf`): ihr Start-Dorf bleibt in der Welt der Seite — sie laufen nach allen anderen, auch nach den
    // Lebens-Proben und den Proben der Städte (die Reihe des Laufs ist die Reihe von PROBEN, je Teil gefiltert)
    PROBEN: ["werkort", "mengebild", "stadtplatz", "schreck", "seuche", "zielplan", "bewohner", "begegnung", "sohle"],
    // DIE STADT DES MESSORTS (`stadtAm`) bleibt in der Welt der Seite wie das Start-Dorf: stadt und stadt-voll tragen denselben
    // Samen 7, 174 m auseinander — die kleine stünde im Grundriss der vollen (ihr Wege-Netz zerfiel in 30 Teile, die Seite hing
    // 900 s nativ). Wechselt der Messort von einem Lauf zum nächsten, fährt der Lauf in einer frischen Welt; `--ort` setzt den
    // Messort der Proben mit „stadt"
    STADT_ORT: {
        werkort: "stadt-voll",
        mengebild: "stadt-voll",
        stadtplatz: "stadt-voll",
        schreck: "stadt-voll",
        seuche: "stadt-voll",
        zielplan: "stadt",
        bewohner: "stadt",
        sohle: "stadt",
    },
    // die Probe mit EINEM Lauf im Selbsttest: alle ihre Täter in ihm, das Urteil je Täter an seiner Sicht (`sicht`)
    EIN_LAUF: ["bewohner", "begegnung"],
    TAETER: {
        bewohner: [
            ["bewohner-haus", /Haus ohne Bewohner/],
            ["bewohner-menge", /Leiber als Leib gezeichnet/],
            ["bewohner-plan6", /Soll-Orte über 24 Spielstunden/],
            ["bewohner-sprung", /Sprung im Nahbereich/],
            ["bewohner-uhr", /der Tag beginnt mit Geschichte/],
            ["bewohner-gleiten", /der Satz gleitet/],
            ["bewohner-koennen", /das Können trägt den Gang nicht/],
            ["bewohner-bezug", /der Bezugs-Leib des Gangs ist nicht der erwachsene Median/],
            ["bewohner-akt-tempo", /das Tempo folgt nicht dem Akt: bis [1-9]\d* Bewohner/],
            ["bewohner-abendstand", /daheim am Werk/],
            ["bewohner-haltung", /die Haltung des Stands im Satz/],
            ["bewohner-gestalt", /die Gestalt des Stands im Satz/],
            ["bewohner-kreuz", /die Gestalt des Stands im Satz: [\d.]+ % zum nahen Leib an kind\/kind #\d+ \(Gestalt \d+\) \(Hüfte; Ton [\d.]+, Masse [\d.]+, Achse __tonMasse/], // prettier-ignore
            ["bewohner-grund", /der Stand nach dem Gang/],
            ["bewohner-nord", /der Blick der Stehenden/],
            ["bewohner-daheim", /ohne Platz/],
            ["bewohner-stapel", /Stände gestapelt: [1-9]/],
            ["bewohner-platz-wartet", /Stadt: die Rückkehr an einen gehaltenen Punkt: [1-9]\d* von \d+ warten beiseite \(\S+ #\d+ [\d.]+ m vor seinem Stand/],
            ["bewohner-im-stand", /Stände in einem Stück des Platzes: [1-9]/],
            ["bewohner-stand-leer", /Stadt: Stände ohne Händler: [1-9]/],
            ["bewohner-wiederkehr", /Wiederkehr nach 1 h Abwesenheit: [1-9]/],
            ["bewohner-stadt-blind", /Stadt: Durchdringung: [1-9]/],
            ["bewohner-stadt-rempeln", /Berührung: [1-9]/],
            ["bewohner-stadt-wartet", /Stadt: der Wartende im Weg: 1 von 1 mit Vorrang stehen vor ihm \(\S+ #\d+ vor \S+ #\d+, der wartet: (?:> )?[\d.]+ Spielminuten bis vorbei/], // prettier-ignore
            ["bewohner-stadt-wandwahl", /Stadt: die Wahl an der Fassade: 1 von 1 stehen an der Wand \(\S+ #\d+ an \S+ #\d+ vor \S+ #\d+, der wartet: (?:> )?[\d.]+ Spielminuten bis vorbei/], // prettier-ignore
            ["bewohner-tuer", /Stadt: nicht über die Tür: [1-9]\d* von \d+ \([^·]*drinnen soll true, [\d.]+ m von seiner Tür/],
            ["bewohner-ohne-weg", /Stadt: ohne Weg: [1-9]\d* Bruch-Zeilen „erreicht keinen Weg frei“ im Buch des Melders \(\d+×; [^#]+ #\d+ — der Ort/], // prettier-ignore
        ],
        // die volle Stadt (`--ort stadt-voll`)
        "bewohner@stadt-voll": [
            ["bewohner-voll-starr", /[1-9]\d* draußen, 0 mit laufendem Gang/],
            ["bewohner-voll-leer", /im Nah-Ring 0 draußen/],
        ],
        begegnung: [
            ["begegnung-starr", /Kopf-Zuwendung/],
            ["begegnung-reizlos", /der Blick folgt dem Reiz nicht/],
            ["begegnung-steht", /Berührung/],
            ["begegnung-vergessen", /die Erinnerung lenkt den Abstand nicht/],
            ["begegnung-bleibt", /der Zeuge weicht nicht/],
            ["begegnung-zugebaut", /kein freier Weg um den Zeugen/],
        ],
        sohle: [
            ["sohle-voxel", /die Sohle des Bewohners über dem gezeichneten Boden: p90 \|Abstand\| [\d.]+ cm, der Schlechteste -?[\d.]+ cm an \S+ #\d+ \((gehend|stehend)\)/], // prettier-ignore
            ["sohle-stand-alt", /Stadt: die Sohle des Bewohners auf dem Boden des Bilds \(Strahl nach unten\): p90 \|Abstand\| [\d.]+ cm/], // prettier-ignore
        ],
        werkort: [
            ["werk-netz", /der Gehende steht nicht am Punkt seiner Kette: \d+ von \d+/],
            ["regen-sofort", /der Regen lässt nach \(0,45 → 0,05 in 2 s, 15 Uhr\): [1-9]\d* von \d+ Heimgeschickten kehren/],
            ["rolle-ohne-geraet", /die Rolle auf 30 m: 0 von [1-9]\d* Haltern im Satz tragen ihr Gerät/],
        ],
        seuche: [
            ["kontakt-leer", /Bewohner im Ausbruch \d{1,2} von \d+ \(Soll ≥ 100\)/],
            // im Satz bleibt nur, wer seinen gewöhnlichen kranken Tag hat (`LEBENSLAUF.krank.anteil`): weniger als die Kranken
            ["seuche-ungelesen", /Kranke am Tag der Spitze ([1-9]\d*): krank im Satz (?!\1,)\d+,/],
        ],
        schreck: [
            ["kunde-takt", /Schreck-Front (999|\d{2,}(\.\d+)?) m\/s \(Soll 3–8\)/],
            ["sort-ueber-alle", /Fragen des Anschlusses über alle Knoten je Flucht-Takt [\d.]+ \(Soll 0\) — [1-9]\d* von \d+ Fragen/],
            ["ausweg-512", /Proben des Gesetzes je Schritt des Auswegs max ([2-9]|\d{2,}) \(Soll 1\)/],
        ],
        stadtplatz: [["kiste-vom-haendler", /Kisten an der Bude: [1-9]\d* Stapel abseits/], ["kiste-ohne-stand", /Leib im Kistenstapel: Orte [1-9]/], ["geste-gleichtakt", /Hand gehoben im selben Moment: \S+ ([3-9]|\d{2,}) \(Soll ≤ 2/], ["kiste-am-fuss", /Last nicht an ihrem Griff im Bild: [1-9]/], ["last-eine-art", /Arten der Last im Bild: [0-2] von 3/]],
        mengebild: [
            ["einkauf-steht", /Gehende im Bild \d+ \(Soll ≥ 40\)/],
            ["regen-jeder", /Einkäufer, die der Regen 0,6 heim schickt: (\d+) von \1 \(Anteil 1,/],
        ],
    },
    urteil: menschUrteil,
};
