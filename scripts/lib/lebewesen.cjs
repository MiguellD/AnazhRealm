// lebewesen.cjs — DER EINE FINDER DER LEBEWESEN (werk 31, 8.12.; Schöpfer: „Reisen durch Raum und Zeit, Erkennen von Saat und
// Änderung … sind Fähigkeiten des Spiels“): jedes Tier und jeder Bewohner, den die Welt führt, beim Namen gefunden — gleich, in welchem
// Weg sie ihn zeichnet. Bis hier suchte die Schau (`SCHAU_DING`, werkbank.cjs) Tiere über `t.mesh` (0 von 4 Leibern tragen eins: der
// Leib IST die Gruppe) und Bewohner über `b.x`/`b.z` (ungesetzt: der Mensch ist eine Funktion der Uhr, `_bewohnerWo`), und das
// Porträt führte einen zweiten Finder nur über `state.creatures` — am 8.12. 04:00 fand `schau --ziel "tier fuchs"` keinen Fuchs,
// während einer im Feld lief, und am Markt stand kein Bewohner im Bild.
//
// DIE WEGE DER TIERE (jeder mit seiner Stufe `weg`):
//   leib · satz · feld — `state.creatures` und die Sicht-Kopien der Mitspieler (stamm/kreatur-sicht.js `_kzLeib`, kreatur-leben.js
//     `_tickTierSatz`): die Gruppe trägt Seele, Gattung (Kern), Name; nah ist der Leib mit Fell (`_tierBaum._fellAn`)
//   gespann — die Zugtiere am Wagen (siedlung-verkehr.js `_verkehrGespannTakt`, `W.gespannBild`), Lage = Funktion des Wagens
//   instanz — die Pools der Welt (`state.<x>Pool`: Vogel, Fisch, Hummel; je Tier eine Zeile im Instanz-Puffer)
//   bestand · gau — das Verzeichnis der Regionen (kreatur-leben.js `_bestandRegion`, kreatur-erbe.js `_gauRevier`): ein Tier, das
//     gerade kein Leib zeichnet, lebt dort als Zahl; die Schau geht hin, und die Zeichnung (`_bestandVerkoerpern`, am Auge) gibt ihm
//     seinen Leib — „dort, wo es lebt“
// DER BEWOHNER: sein Leib, wenn er einen trägt, sonst sein Ort zur Stunde (`_bewohnerWo`: Abschnitt seines Tags, drinnen die Tür).
//
// DIE NAMEN: die Seele (`fuchs`), der Kern (`fox`, `TETRAPODA_SOUL_MAP`), das Schild in der Sprache des Spiels (`_t(label)`: „Hirsch“
// für `wesen`, derselbe Leser wie `_pickCreatureSoulName`), der Name des Einzelnen und seine Kennung; der Bewohner mit Vor- und
// Nachname, Nummer, Beruf, Rolle. Umlaute gelten wie ihre Umschrift (bär = baer).
//
// Band: Epic, Unreal Engine 5 (Skeletal Mesh LODs): die Stufe eines Leibs wählt der rendernde Blick — „screen size“ ist der
// projizierte Durchmesser seiner Kugel, 0,5 = der halbe Schirm —, nie der Ort des Spielers; Unreal Actor Picker / Unity Scene View
// „Frame Selected“ (F): jedes Objekt der Szene beim Namen ins Bild. Der Finder läuft als Text in der Seite (wie SCHAU_DING) und in
// Node gegen eine gestellte Welt (`lebewesenSelbsttest`, Millisekunden).

// (läuft in der Seite) `r` die Welt, `frage` { art: "tier" | "leib", wer, sied }, `p` { x, z } der Bezugspunkt → die Kandidaten,
// nächste zuerst: { art, weg, name, namen, x, y, z, gier, gr, hoch, steht (gezeichnet), nah (die feine Stufe trägt: Leib mit Fell,
// Bewohner mit Rig), fell, drinnen, abstandM, ding }
const LEBEWESEN = function (r, frage, p) {
    const st = r.state;
    const K = r.constructor || {};
    const klein = (w) => String(w == null ? "" : w).toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").trim(); // prettier-ignore
    const wer = klein(frage.wer);
    const sied = frage.sied ? klein(frage.sied) : null;
    const aus = [];
    const ab = (x, z) => Math.hypot(x - p.x, z - p.z);
    const grund = (x, z) => (typeof r._koerperBodenUnter === "function" ? r._koerperBodenUnter(x, NaN, z) : NaN);
    const siedlungen = [...(r._bewohnerSiedlungen ? r._bewohnerSiedlungen.values() : [])].filter((s) => s && s.plan && (!sied || klein(s.plan.name) === sied)); // prettier-ignore
    if (frage.art === "tier") {
        const SM = K.TETRAPODA_SOUL_MAP || {};
        const SO = K.CREATURE_SOULS || {};
        const schild = (soul) => {
            const l = SO[soul] && SO[soul].label;
            return l ? klein(typeof r._t === "function" ? r._t(l) : l) : null;
        };
        // die Namen an festen Plätzen: [Seele, Kern, deutsch, Name, Kennung] — deutsch fällt ohne Schild auf die Seele (das Pferd am Wagen)
        const namen = (soul, gattung, name, id) => [soul, gattung || SM[soul], schild(soul) || soul, name, id].map(klein);
        const passt = (N) => !wer || N.includes(wer);
        const fellVon = (u) => (u && u._tierBaum ? (u._tierBaum.straehnen && u._tierBaum.straehnen.length ? u._tierBaum._fellAn === true : null) : null); // prettier-ignore
        const gezeigt = new Set();
        // (1) die Leiber: eigene und die Sicht-Kopien der Mitspieler
        const kopien = st.p2p && st.p2p.remoteCreatures ? Array.from(st.p2p.remoteCreatures.values(), (rc) => (rc && !rc.tq ? rc.mesh : null)) : []; // prettier-ignore
        for (const c of [...(st.creatures || []), ...kopien]) {
            const u = c && c.userData;
            if (!u || !c.position || u.dying || u.hp <= 0) continue;
            if (u._bestand) gezeigt.add(u._bestand);
            const N = namen(u.soul, u.gattung, u.name, u.netId);
            if (!passt(N)) continue;
            const weg = u._satz ? "satz" : u._kzNah === true || !u._kzGlieder ? "leib" : "feld";
            const steht = typeof r._leibGezeichnet === "function" ? r._leibGezeichnet(c) : c.visible !== false;
            const gr = (Number.isFinite(u._koerperLaengeM) ? u._koerperLaengeM : 1.5) * (c.scale ? c.scale.x || 1 : 1);
            aus.push({ art: "tier", weg, name: `tier ${N[2] || N[0]} ${u.name || u.netId || ""}`.trim(), namen: N, x: c.position.x, y: c.position.y, z: c.position.z, gier: (c.rotation && c.rotation.y) || 0, gr, hoch: 0.35 * gr, steht, nah: steht && weg === "leib" && c.visible !== false && (!u._gelenk || u._gelenk.istFern !== true), fell: fellVon(u), ding: c }); // prettier-ignore
        }
        // (2) die Gespanne: die Zugtiere am Wagen (Lage = die Welt-Matrix am Wagen)
        for (const S of siedlungen)
            for (const W of (S.verkehr && S.verkehr.wagen) || []) {
                const G = W && W.gespannBild;
                if (!G || !G.userData || G.userData.mensch || !G.children) continue;
                const art = G.userData.art;
                const steht = typeof r._archIsRendered === "function" && W.entry ? !!r._archIsRendered(W.entry) : G.visible !== false; // prettier-ignore
                G.children.forEach((a, i) => {
                    const u = a.userData || {};
                    const N = namen(u.soul || art, u.gattung || art, null, `${S.plan.name} wagen ${W.nr} tier ${i}`);
                    if (!passt(N)) return;
                    const e = a.matrixWorld && a.matrixWorld.elements;
                    const [x, y, z] = e && (e[12] || e[14]) ? [e[12], e[13], e[14]] : [W.entry.position.x, W.entry.position.y, W.entry.position.z]; // prettier-ignore
                    const gr = Number.isFinite(u._koerperLaengeM) ? u._koerperLaengeM : 2.2;
                    aus.push({ art: "tier", weg: "gespann", name: `tier ${art} am ${S.plan.name} wagen ${W.nr}`, namen: N, x, y, z, gier: (W.entry && W.entry.rotationY) || 0, gr, hoch: 0.4 * gr, steht, nah: steht && G.visible !== false && !(u._gelenk && u._gelenk.istFern), fell: fellVon(u), ding: a }); // prettier-ignore
                });
            }
        // (3) die Instanzen: je Pool der Welt seine Tiere (Vogel, Fisch, Hummel) — eine Zeile im Puffer, keine feinere Stufe
        for (const k of Object.keys(st)) {
            const P = /Pool$/.test(k) && st[k];
            if (!P || !P.art || !Array.isArray(P.tier)) continue;
            for (const t of P.tier) {
                if (!t || !Number.isFinite(t.x) || !Number.isFinite(t.z)) continue;
                const N = [klein(P.art), klein(k.replace(/Pool$/, "")), klein(P.art), "", klein(`${k}:${t._platz}`)];
                if (!passt(N)) continue;
                const steht = !!(P.mesh && P.mesh.visible !== false && P.mesh.parent);
                aus.push({ art: "tier", weg: "instanz", name: `tier ${P.art} (${k} ${t._platz})`, namen: N, x: t.x, y: Number.isFinite(t.y) ? t.y : grund(t.x, t.z), z: t.z, gier: t.gier || 0, gr: 0.6, hoch: 0, steht, nah: steht, fell: null, ding: t }); // prettier-ignore
            }
        }
        // (4) der Bestand: wer gerade keinen Leib trägt, lebt als Zahl in seiner Region (und im Bild seines Gaus)
        const F = st.faunaBestand;
        for (const key of Object.keys((F && F.regionen) || {})) {
            const gau = typeof r._gauRevier === "function" ? r._gauRevier(key) : null;
            for (const [weg, liste] of [["bestand", F.regionen[key].tiere || []], ["gau", (gau && gau.tiere) || []]])
                for (const t of liste) {
                    if (!t || gezeigt.has(t) || (t.leib && t.leib.parent) || !Number.isFinite(t.x)) continue;
                    const N = namen(t.soul, null, t.name, t.id);
                    if (!passt(N)) continue;
                    aus.push({ art: "tier", weg, name: `tier ${N[2] || N[0]} ${t.name || t.id} (${weg} ${key})`, namen: N, x: t.x, y: grund(t.x, t.z), z: t.z, gier: 0, gr: 1.5, hoch: 0.5, steht: false, nah: false, fell: null, ding: t }); // prettier-ignore
                }
        }
    } else if (frage.art === "leib") {
        const stunde = ((((Number.isFinite(st.timeOfDay) ? st.timeOfDay : 0.5) % 1) + 1) % 1) * 24;
        for (const S of siedlungen)
            for (const b of S.liste || []) {
                if (!b) continue;
                const vor = b.vorname || String(b.name || "").split(" ")[0];
                const N = [String(b.nr), b.name, vor, b.beruf, b.rolle].map(klein).filter(Boolean);
                if (wer && !(N[0] === wer || N.slice(1).some((n) => n === wer || (n.length > 2 && n.includes(wer))))) continue;
                // die Wege des Bewohners: der Leib in der Szene (`leib`), die Zeile im Satz der Menge (`satz`, siedlung-menge.js
                // `b.satzOrt` — der Leib steht dort ohne Eltern, seine Lage schreibt der Satz), sonst die Funktion seines Tags
                const l = b.leib;
                const imSatz = !!(b.satzOrt && b.satzOrt.some((i) => i >= 0));
                const szene = !!(l && l.parent && l.visible !== false);
                let lage = l && l.position && Number.isFinite(l.position.x) && (l.parent || imSatz || b.kreis) ? { x: l.position.x, y: l.position.y, z: l.position.z } : null; // prettier-ignore
                let drinnen = !!b.drinnen;
                if (!lage && typeof r._bewohnerWo === "function" && b.orte) {
                    const w = r._bewohnerWo(b, stunde);
                    if (w && w.ort && Number.isFinite(w.ort.x)) [lage, drinnen] = [{ x: w.ort.x, y: grund(w.ort.x, w.ort.z), z: w.ort.z }, !!w.drinnen]; // prettier-ignore
                }
                // ohne Ort in diesem Takt: die Frist der Ketten (`BEWOHNER.woMs` je Takt) war aus — der nächste Takt rechnet ihn
                if (!lage) {
                    aus.ohneOrt = (aus.ohneOrt || 0) + 1;
                    continue;
                }
                const steht = szene || imSatz;
                const gr = 1.75 * ((l && l.scale && l.scale.y) || 1);
                aus.push({ art: "leib", weg: szene ? "leib" : imSatz ? "satz" : "funktion", name: `${S.plan.name} ${b.name || "leib " + b.nr} (${b.beruf || b.rolle || ""})`, namen: N, x: lage.x, y: lage.y, z: lage.z, gier: b.blick || (l && l.rotation && l.rotation.y) || 0, gr, hoch: 0.9 * gr, steht, nah: szene && !!b.nah && !!(l.userData && l.userData.rig), fell: null, drinnen, ding: b }); // prettier-ignore
            }
    }
    for (const k of aus) k.abstandM = Math.round(ab(k.x, k.z));
    // die nächste zuerst; drinnen zählt hinter jedem, der draußen steht (das Auge sieht ihn nicht)
    return aus.sort((a, b) => (a.drinnen ? 1e6 : 0) + a.abstandM - ((b.drinnen ? 1e6 : 0) + b.abstandM));
};

// DIE POSE AM LEBEWESEN (rein): das Auge schräg vor ihm in ≈ 2,2 Körperlängen, mindestens 3,5 m — Fuchs 3,5 m, Hirsch 4,4 m, ein
// Bewohner 3,9 m (Band: Porträt eines ganzen Tiers füllt ≈ 1/3 des Bilds bei 50° Blickfeld: 2·tan(25°)·4 m = 3,7 m Bildbreite)
const lebewesenPose = (k) => {
    const a = Math.max(3.5, 2.2 * k.gr);
    const w = k.gier + 0.6;
    const pose = { px: k.x + Math.sin(w) * a, py: k.y + k.hoch + 0.3 * a, pz: k.z + Math.cos(w) * a, lx: k.x, ly: k.y + k.hoch, lz: k.z };
    for (const q in pose) pose[q] = +pose[q].toFixed(2);
    return pose;
};

// DER SELBSTTEST (Node, gestellte Welt): jede gezeichnete Art in jedem Weg ist beim deutschen, beim Kern- und beim Seelen-Namen
// findbar; ein Bewohner ohne Leib steht an seinem Ort zur Stunde; die Mutante — der Finder von vorher (`t.mesh`, `b.x`) — findet
// in derselben Welt nichts
function lebewesenSelbsttest() {
    const f = [];
    const v = (x, y, z) => ({ x, y, z });
    const leib = (soul, gattung, name, x, z, extra = {}) => ({ position: v(x, 0, z), rotation: { y: 0 }, scale: { x: 1 }, visible: true, parent: {}, userData: { soul, gattung, name, netId: "c" + name, _koerperLaengeM: 1, _kzNah: true, ...extra } }); // prettier-ignore
    class Welt {}
    Welt.TETRAPODA_SOUL_MAP = { wesen: "deer", wolf: "wolf", fuchs: "fox", baer: "bear", reh: "reh" };
    Welt.CREATURE_SOULS = { wesen: { label: "wesen.hirsch" }, wolf: { label: "w.wolf" }, fuchs: { label: "w.fuchs" }, baer: { label: "w.baer" }, reh: { label: "w.reh" } }; // prettier-ignore
    const w = new Welt();
    const schilder = { "wesen.hirsch": "Hirsch", "w.wolf": "Wolf", "w.fuchs": "Fuchs", "w.baer": "Bär", "w.reh": "Reh" };
    const fuchsFeld = leib("fuchs", "fox", "Rotpelz", 40, 0, { _kzNah: false, _kzGlieder: [1] });
    fuchsFeld.visible = false;
    const pferd = { matrixWorld: { elements: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 70, 1, 5, 1] }, userData: { _koerperLaengeM: 2.4 } };
    const wolfZahl = { id: 9, soul: "wolf", name: "Grauer", x: 300, z: 300 };
    const schmied = { nr: 3, name: "Gerwin Hamm", vorname: "Gerwin", beruf: "schmied", rolle: "werk", orte: {}, blick: 0 };
    Object.assign(w, {
        state: {
            playerMesh: { position: v(0, 0, 0) },
            timeOfDay: 0.5,
            creatures: [leib("wesen", "deer", "Kron", 10, 0), fuchsFeld, leib("reh", "reh", "Ricke", 20, 0, { _satz: {} }), leib("baer", "bear", "Brumm", 50, 0)], // prettier-ignore
            vogelPool: { art: "vogel", mesh: { visible: true, parent: {} }, tier: [{ x: 5, y: 9, z: 5, _platz: 0 }] },
            faunaBestand: { regionen: { "1,1": { tiere: [wolfZahl] } } },
        },
        _t: (l) => schilder[l] || l,
        _leibGezeichnet: (c) => c.visible !== false || !!c.userData._satz || !!c.userData._kzGlieder,
        _archIsRendered: () => true,
        _koerperBodenUnter: () => 2,
        _bewohnerWo: (b, h) => (b === schmied && h === 12 ? { ort: { x: -30, z: 8 }, drinnen: false } : null),
        _bewohnerSiedlungen: new Map([["m", { plan: { name: "Markt" }, liste: [schmied], verkehr: { wagen: [{ nr: 2, entry: { position: v(70, 1, 5), rotationY: 0 }, gespannBild: { visible: true, userData: { art: "pferd" }, children: [pferd] } }] } }]]), // prettier-ignore
    });
    const t0 = Date.now();
    const p = { x: 0, z: 0 };
    const eins = (art, wer) => LEBEWESEN(w, { art, wer }, p)[0];
    for (const [wer, weg] of [["hirsch", "leib"], ["deer", "leib"], ["wesen", "leib"], ["fuchs", "feld"], ["fox", "feld"], ["reh", "satz"], ["bär", "leib"], ["baer", "leib"], ["bear", "leib"], ["pferd", "gespann"], ["vogel", "instanz"], ["wolf", "bestand"], ["rotpelz", "feld"]]) { // prettier-ignore
        const k = eins("tier", wer);
        if (!k) f.push(`„tier ${wer}“ findet nichts`);
        else if (k.weg !== weg) f.push(`„tier ${wer}“ findet im Weg ${k.weg}, Soll ${weg}`);
    }
    const fu = eins("tier", "fuchs");
    if (fu && (fu.nah || !fu.steht)) f.push(`der Fuchs im Feld heißt ${fu.steht ? "" : "un"}gezeichnet und ${fu.nah ? "nah" : "fern"} — Soll gezeichnet und fern`);
    const hi = eins("tier", "hirsch");
    if (hi && !hi.nah) f.push("der Hirsch als Leib am Auge heißt nicht nah");
    if (LEBEWESEN(w, { art: "tier", wer: "einhorn" }, p).length) f.push("ein Einhorn, das die Welt nicht führt, wird gefunden");
    if (LEBEWESEN(w, { art: "tier", wer: "" }, p).length !== 7) f.push(`ohne Art stehen ${LEBEWESEN(w, { art: "tier", wer: "" }, p).length} Tiere, Soll 7 (4 Leiber, Gespann, Vogel, Bestand)`); // prettier-ignore
    for (const wer of ["gerwin", "schmied", "3", "hamm"]) {
        const b = eins("leib", wer);
        if (!b) f.push(`„leib ${wer}“ findet den Schmied ohne Leib nicht (sein Ort zur Stunde ist -30 8)`);
        else if (b.weg !== "funktion" || b.x !== -30 || b.z !== 8 || b.y !== 2) f.push(`„leib ${wer}“: ${b.weg} an ${b.x} ${b.y} ${b.z}, Soll funktion an -30 2 8`);
    }
    if (LEBEWESEN(w, { art: "leib", wer: "gerwin", sied: "Daetert" }, p).length) f.push("der Schmied vom Markt steht in Daetert");
    // die Pose: ≈ 2,2 Körperlängen, nie unter 3,5 m
    const po = lebewesenPose({ x: 0, y: 0, z: 0, gier: -0.6, gr: 1, hoch: 0.35 });
    if (Math.abs(Math.hypot(po.px, po.pz) - 3.5) > 0.01) f.push(`die Pose am Fuchs steht ${Math.hypot(po.px, po.pz).toFixed(2)} m fern, Soll 3,5 m`);
    // die Mutante: der Finder von vorher (Tier mit `t.mesh` und `species`, Bewohner an `b.x`) findet in derselben Welt keinen
    const alt = w.state.creatures.filter((t) => t && t.mesh && String(t.species || t.art || "").toLowerCase() === "fuchs").length + (Number.isFinite(schmied.x) ? 1 : 0); // prettier-ignore
    if (alt !== 0) f.push("die Mutante (der Finder über t.mesh/b.x) fände etwas — der Selbsttest unterscheidet nicht");
    if (Date.now() - t0 > 200) f.push(`der Selbsttest brauchte ${Date.now() - t0} ms (Deckel 200)`);
    return f;
}

module.exports = { LEBEWESEN, lebewesenPose, lebewesenSelbsttest };
