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
    // DER LEICHNAM (A96; Fund 968869e2b9: an der OMEN lag ein Toter, kein Griff holte ihn vors Auge): `leichnam <art>` führt die Toten
    // der Welt (`st.leichname`, kreatur-leben `_kreaturFaellt`) im Weg der Leiber — Name mit Stunde und Gradtagen seines Zerfalls
    const tot = frage.art === "leichnam";
    if (frage.art === "tier" || tot) {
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
        // DIE EINE IDENTITÄT (werk 32): ein Tier ist seine Kennung, gleich in welchem Weg die Welt es führt — der Leib eines Tiers des
        // Bestands heißt `c` + (1e6 + samenHash(t.id) mod 9e8) (stamm/kreatur-leben.js `_bestandLeib`, w28-funktion-welt-2), dieselbe
        // Kennung trägt seine Sicht-Kopie beim Mitspieler und die Zahl, solange kein Leib sie zeichnet. Je Kennung führt der Finder
        // EINE Zeile: Leib vor Satz vor Feld vor Zahl. Bis hier galt das Objekt als Identität (ein Set der Datensätze, `t.leib.parent`)
        // — die Sicht-Kopie trug keinen Datensatz, das Tier stand als Kopie UND als Zahl; und der Name allein trennt nicht: am 8.12. trug
        // die Welt 4496 drei Rehe „Sai“ in drei Regionen (fell4: „dieselben Namen in zwei Wegen“).
        const hash = globalThis.__samenCore && globalThis.__samenCore.samenHash;
        const kennung = (id) => "c" + (1e6 + (hash(String(id)) % 9e8));
        const RANG = { leib: 0, leichnam: 0, satz: 1, feld: 2, gespann: 0, instanz: 0, bestand: 5, gau: 5 };
        const je = new Map();
        const leiber = new Set(); // jede Kennung, die ein Leib trägt (auch der, den die Frage nicht nennt)
        const tagH = (K.WELT_GESETZ_ERDE && K.WELT_GESETZ_ERDE.kalender && K.WELT_GESETZ_ERDE.kalender.tagStunden) || 24;
        const fuehre = (k, id) => {
            if (tot !== (k.weg === "leichnam")) return; // die Frage nach Toten führt nur Tote, die nach Tieren nur Lebende
            const alt = je.get(id);
            if (alt && RANG[alt.weg] <= RANG[k.weg]) return void (aus.doppelt = (aus.doppelt || []).concat(`${k.name} · ${k.weg} (geführt als ${alt.weg})`)); // prettier-ignore
            if (alt) {
                aus.splice(aus.indexOf(alt), 1);
                aus.doppelt = (aus.doppelt || []).concat(`${alt.name} · ${alt.weg} (geführt als ${k.weg})`);
            }
            je.set(id, Object.assign(k, { id }));
            aus.push(k);
        };
        // (1) die Leiber: eigene und die Sicht-Kopien der Mitspieler
        const kopien = st.p2p && st.p2p.remoteCreatures ? Array.from(st.p2p.remoteCreatures.values(), (rc) => (rc && !rc.tq ? rc.mesh : null)) : []; // prettier-ignore
        for (const c of tot ? st.leichname || [] : [...(st.creatures || []), ...kopien]) {
            const u = c && c.userData;
            if (!u || !c.position || (tot ? !u.dying : u.dying || u.hp <= 0)) continue;
            // die Kennung des Leibs IST die seines Tiers — weicht sie ab, bricht das Gesetz der Kennung (ROT beim Namen, nie still)
            if (u._bestand && u.netId !== kennung(u._bestand.id)) aus.kennungBruch = (aus.kennungBruch || []).concat(`${u.name || "?"}: netId ${u.netId}, Tier ${u._bestand.id} → ${kennung(u._bestand.id)}`); // prettier-ignore
            const id = u.netId || (u._bestand && kennung(u._bestand.id)) || "leib:" + (c.uuid || c.id);
            leiber.add(id);
            const N = namen(u.soul, u.gattung, u.name, id).concat(u._bestand ? klein(u._bestand.id) : []);
            if (!passt(N)) continue;
            const weg = tot ? "leichnam" : u._satz ? "satz" : u._kzNah === true || !u._kzGlieder ? "leib" : "feld";
            const steht = tot ? !!c.parent && c.visible !== false && (!u.kadaver || !!u.kadaver.leib) : typeof r._leibGezeichnet === "function" ? r._leibGezeichnet(c) : c.visible !== false; // prettier-ignore
            const gr = (Number.isFinite(u._koerperLaengeM) ? u._koerperLaengeM : 1.5) * (c.scale ? c.scale.x || 1 : 1);
            // die Stunde des Toten und seine Gradtage aus DEM Leser des Takts (`_kadaverGradTage`: Megyesi 2005, ADD = Σ Tagesmittel
            // über 0 °C, das Integral der Jahres-Welle des Orts über die Lage) — kein Zwilling, der die Wärme des Todestags hält
            const hT = tot && u.kadaver && typeof r._weltStunde === "function" ? r._weltStunde() - u.kadaver.h0 : NaN;
            const A = Number.isFinite(hT) ? { h: hT, add: r._kadaverGradTage(c) } : null;
            // nah des Toten fragt nie `_gelenk.istFern`: das Gelenk-Maß gilt dem lebenden Skelett, der Tote trägt den Leib aus ZERFALL
            // (C294, 13.12.: Pyx lag mit 8 346 Ecken sichtbar und hieß „ohne feine Stufe“, sein Flag stand aus der Bestandsferne)
            const alter = tot ? (A ? ` · ${A.h.toFixed(0)} h, ${A.add.toFixed(0)} ADD (Tod bei ${u.kadaver.T0.toFixed(1)} °C, Mittel ${(A.h > 0 ? (A.add * tagH) / A.h : u.kadaver.T0).toFixed(1)} °C)` : " · ohne Leib des Zerfalls (kein gezeichneter Baum beim Tod)") : ""; // prettier-ignore
            fuehre({ art: "tier", weg, ...(A && { kadaver: u.kadaver, alterH: A.h, add: A.add }), name: `${tot ? "leichnam" : "tier"} ${N[2] || N[0]} ${u.name || ""} [${id}]${alter}`.replace(/\s+/g, " "), namen: N, x: c.position.x, y: c.position.y, z: c.position.z, gier: (c.rotation && c.rotation.y) || 0, gr, hoch: 0.35 * gr, steht, nah: steht && (weg === "leib" || tot) && c.visible !== false && (tot || !u._gelenk || u._gelenk.istFern !== true), fell: fellVon(u), ding: c }, id); // prettier-ignore
        }
        // (2) die Gespanne: die Zugtiere am Wagen (Lage = die Welt-Matrix am Wagen)
        for (const S of siedlungen)
            for (const W of (S.verkehr && S.verkehr.wagen) || []) {
                const G = W && W.gespannBild;
                if (!G || !G.userData || G.userData.mensch || !G.children) continue;
                const art = G.userData.art;
                const steht = typeof r._archIsRendered === "function" && W.entry ? !!r._archIsRendered(W.entry) : G.visible !== false; // prettier-ignore
                // DIE LAGE DES ZUGTIERS IST EINE FUNKTION SEINES WAGENS (werk 32; siedlung-verkehr `_verkehrGespannStellen`): sein Platz
                // des Kerns durch die Matrix der Räder (`_archEntryWorldMatrix` ungefedert, jetzt gelesen), um die Mitte seines Rumpfs
                // zurück, auf dem Boden an seinem Ort. Bis hier las der Finder die Welt-Matrix des Leibs — die zieht nur der Leib nach
                // (`_leibMatrix`), im Satz steht sie, wo er zuletzt Leib war: am 8.12. nannte er das Pferd am Daetert wagen 1 bei -60 -179,
                // der Wagen stand bei 6 -30 (die Folge des Bilds schoss 160 m neben ihn)
                const M = G.userData.M && W.entry && typeof r._archEntryWorldMatrix === "function" ? G.userData.M.clone() : null;
                if (M) r._archEntryWorldMatrix(W.entry, M, true);
                G.children.forEach((a, i) => {
                    const u = a.userData || {};
                    const id = `${S.plan.name} wagen ${W.nr} tier ${i}`;
                    const N = namen(u.soul || art, u.gattung || art, null, id);
                    if (!passt(N)) return;
                    const P = u._gespannPlatz;
                    let [x, y, z] = [W.entry.position.x, W.entry.position.y, W.entry.position.z]; // ohne Platz: am Wagen
                    if (M && P) {
                        const m = M.elements;
                        const h = Math.hypot(m[0], m[2]) || 1;
                        const zurueck = u._gespannMitte || 0;
                        [x, y, z] = [m[0] * P.x + m[8] * P.z + m[12] - (m[0] / h) * zurueck, m[1] * P.x + m[9] * P.z + m[13], m[2] * P.x + m[10] * P.z + m[14] - (m[2] / h) * zurueck]; // prettier-ignore
                        const g = grund(x, z);
                        if (Number.isFinite(g)) y = g;
                    }
                    const gr = Number.isFinite(u._koerperLaengeM) ? u._koerperLaengeM : 2.2;
                    // nah heißt: die feine Stufe trägt — die Gruppe zeichnet (außerhalb der Blase steht das Tier im Satz, `_verkehrGespannSatz`)
                    fuehre({ art: "tier", weg: "gespann", name: `tier ${art} ${i + 1} am ${S.plan.name} wagen ${W.nr}`, namen: N, x, y, z, gier: (W.entry && W.entry.rotationY) || 0, gr, hoch: 0.4 * gr, steht, nah: steht && G.visible !== false && !u._satz && !(u._gelenk && u._gelenk.istFern), fell: fellVon(u), ding: a }, id); // prettier-ignore
                });
            }
        // (3) die Instanzen: je Pool der Welt seine Tiere (Vogel, Fisch, Hummel) — eine Zeile im Puffer, keine feinere Stufe
        for (const k of Object.keys(st)) {
            const P = /Pool$/.test(k) && st[k];
            if (!P || !P.art || !Array.isArray(P.tier)) continue;
            for (const t of P.tier) {
                if (!t || !Number.isFinite(t.x) || !Number.isFinite(t.z)) continue;
                const id = `${k}:${t._platz}`;
                const N = [klein(P.art), klein(k.replace(/Pool$/, "")), klein(P.art), "", klein(id)];
                if (!passt(N)) continue;
                const steht = !!(P.mesh && P.mesh.visible !== false && P.mesh.parent);
                fuehre({ art: "tier", weg: "instanz", name: `tier ${P.art} (${k} ${t._platz})`, namen: N, x: t.x, y: Number.isFinite(t.y) ? t.y : grund(t.x, t.z), z: t.z, gier: t.gier || 0, gr: 0.6, hoch: 0, steht, nah: steht, fell: null, ding: t }, id); // prettier-ignore
            }
        }
        // (4) der Bestand: wer gerade keinen Leib trägt, lebt als Zahl in seiner Region (und im Bild seines Gaus) — an seinem Ort im
        // Gesetz: dem Anker (das Verzeichnis `t.x`/`t.z`, der Gau den Anker seines Verbands zur letzten Antwort); trägt er einen Leib,
        // führt ihn die Zeile des Leibs (dieselbe Kennung)
        const F = st.faunaBestand;
        for (const key of Object.keys((F && F.regionen) || {})) {
            const gau = typeof r._gauRevier === "function" ? r._gauRevier(key) : null;
            for (const [weg, liste] of [["bestand", F.regionen[key].tiere || []], ["gau", (gau && gau.tiere) || []]])
                for (const t of liste) {
                    if (!t || !Number.isFinite(t.x)) continue;
                    const id = kennung(t.id);
                    if (leiber.has(id)) continue; // sein Leib führt ihn (kein Wort: das ist der Normalfall)
                    const N = namen(t.soul, null, t.name, id).concat(klein(t.id));
                    if (!passt(N)) continue;
                    fuehre({ art: "tier", weg, name: `tier ${N[2] || N[0]} ${t.name || ""} [${id}] (${weg} ${key})`.replace(/\s+/g, " "), namen: N, x: t.x, y: grund(t.x, t.z), z: t.z, gier: 0, gr: 1.5, hoch: 0.5, steht: false, nah: false, fell: null, ding: t }, id); // prettier-ignore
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
                // DER GEHENDE ALS ZEILE (platz8, B3d): wen der Satz als Zeile zeigt (`zugFp`), der steht, wo die Funktion seiner Uhr ihn
                // zeigt (`_bewohnerGezeigt`) — bis hier suchte das Auge ihn am Ort seiner Routine (`_bewohnerWo`), und die Fahrt am Hang
                // fand ihn im ersten Schritt neben dem Bild, im zweiten gar nicht („kein leib“)
                const zeile = !szene && b.zugFp && typeof r._bewohnerGezeigt === "function" ? r._bewohnerGezeigt(b) : null;
                if (zeile && Number.isFinite(zeile.x)) lage = { x: zeile.x, y: zeile.y, z: zeile.z };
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
                const steht = szene || imSatz || !!zeile;
                const gr = 1.75 * ((l && l.scale && l.scale.y) || 1);
                // DER TERM (platz2 A79b): dieselbe Funktion, die der Zähler der Gesehenen liest (`AnazhRealm.bewohnerTerm`)
                const T = r.constructor && r.constructor.bewohnerTerm;
                const term = T ? T(b) : "ohne Gesetz (bewohnerTerm fehlt der Klasse)";
                aus.push({ art: "leib", weg: szene ? "leib" : zeile ? "zeile" : imSatz ? "satz" : "funktion", name: `${S.plan.name} ${b.name || "leib " + b.nr} (${b.beruf || b.rolle || ""})`, namen: N, x: lage.x, y: lage.y, z: lage.z, gier: b.blick || (l && l.rotation && l.rotation.y) || 0, gr, hoch: 0.9 * gr, steht, nah: szene && !!b.nah && !!(l.userData && l.userData.rig), fell: null, drinnen, term, ding: b }); // prettier-ignore
            }
    }
    for (const k of aus) k.abstandM = Math.round(ab(k.x, k.z));
    // die nächste zuerst; drinnen zählt hinter jedem, der draußen steht (das Auge sieht ihn nicht), und was die Welt gerade nicht
    // zeichnet (die Zahl im Bestand, der Bewohner ohne Leib) hinter jedem Gezeichneten: die Schau geht zu dem, was im Bild steht —
    // am 8.12. ging `schau --ziel "tier reh"` zur Zahl 6 m neben dem Spieler, deren Anker im Blick lag (dort erscheint kein Leib,
    // `_bestandErscheint`), während drei Leiber derselben Herde 165 m fern standen
    // (ein Leib, den sein Abstand gerade parkt, steht vor der Zahl: er trägt die Gestalt, sobald das Auge bei ihm ist)
    const zahl = { bestand: 1, gau: 1, funktion: 1 };
    const rang = (k) => (k.drinnen ? 1e8 : 0) + (zahl[k.weg] ? 2e6 : k.steht ? 0 : 1e6) + k.abstandM;
    return aus.sort((a, b) => rang(a) - rang(b));
};

// DER TOD ALS EREIGNIS MIT ZEIT (A96, rein): der Tote liegt seit `vorH` Stunden — die Geschichte neu datiert (h0), die Spur des Zerfalls
// (`d`, das Fleisch) beginnt mit ihr neu, danach rechnet `_tickLeichname` die Funktion der Uhr. Megyesi 2005: ADD = h/24 · max(0, T),
// Payne 1965: frisch < 35 ADD, Blähung 35–110 ADD (bei 17 °C: 34 h = 24 ADD frisch, 130 h = 92 ADD gebläht)
const leichnamDatieren = (kad, jetztH, vorH) => Object.assign(kad, { h0: jetztH - vorH, vor: vorH, d: 0, fleisch: kad.fleisch0 }); // prettier-ignore
// DER NERV DER UHR DES TOTEN (O(1) auf den Werten, die der Griff ohnehin setzt): kein Tod in der Zukunft, kein Gradtag unter null
const leichnamUhrHaelt = (kad, jetztH) => {
    const h = jetztH - kad.h0;
    if (h >= -1e-6 && kad.T0 >= 0 && Number.isFinite(h)) return null;
    return { ort: "leichnamDatieren", vorher: "h ≥ 0 · T0 ≥ 0 °C", jetzt: `${Number(h).toFixed(2)} h · T0 ${kad.T0} °C`, schwelle: "Megyesi 2005: ADD = Σ Tage · max(0, T) ≥ 0", taeter: "scripts/lib/lebewesen.cjs leichnamDatieren" }; // prettier-ignore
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

// DIE POSE AM LEICHNAM (A114, rein): das Auge in der Richtung der Seite des Zerfalls (`sicht` des Bauers: ort − ziel im Raum des
// Werks, Kopf +x) — gedreht mit der Welt-Matrix des Halters `m` (Spalten-Matrix, 16 Zahlen), `a` Meter vor der Mitte `mitte` des
// Leibs, mit dem Blickfeld der Seite: Studio und Welt zeigen denselben Toten aus derselben Richtung (Sampson 2005: Mid-Range 3–6 m)
// (die Funktion reist als Text in die Seite: der Abstand steht in ihr)
const leichnamPose = (mitte, m, sicht, a = 3) => {
    const v = [0, 1, 2].map((i) => sicht.ort[i] - sicht.ziel[i]);
    const w = [0, 1, 2].map((i) => m[i] * v[0] + m[4 + i] * v[1] + m[8 + i] * v[2]);
    const n = Math.hypot(...w);
    if (!(n > 1e-9)) return null;
    const pose = { px: mitte[0] + (w[0] / n) * a, py: mitte[1] + (w[1] / n) * a, pz: mitte[2] + (w[2] / n) * a, lx: mitte[0], ly: mitte[1], lz: mitte[2] }; // prettier-ignore
    for (const q in pose) pose[q] = +pose[q].toFixed(2);
    return Object.assign(pose, { fov: sicht.fov });
};
// DER NERV DER POSE (O(1) auf der Pose, die der Griff ohnehin rechnet): die Höhe des Blicks über dem Toten ist die der Seite — weicht
// sie mehr als 1° ab, sieht die Welt einen anderen Leib als das Studio (die Matrix des Halters kippte, die Sicht kam verdreht)
const leichnamPoseHaelt = (pose, sicht) => {
    const hoch = (dx, dy, dz) => (Math.atan2(dy, Math.hypot(dx, dz)) * 180) / Math.PI;
    const soll = hoch(...[0, 1, 2].map((i) => sicht.ort[i] - sicht.ziel[i]));
    const ist = hoch(pose.px - pose.lx, pose.py - pose.ly, pose.pz - pose.lz);
    if (Math.abs(ist - soll) <= 1) return null;
    return { ort: "leichnamPose", vorher: `Blickhöhe ${soll.toFixed(1)}° (Seite)`, jetzt: `${ist.toFixed(1)}°`, schwelle: "|Δ| ≤ 1° — Studio und Welt aus derselben Richtung (Sampson 2005)", taeter: "scripts/lib/lebewesen.cjs leichnamPose" }; // prettier-ignore
};

// DIE SICHTUNG — DAS AUGE SIEHT, WAS ES NENNT (werk 33, 8.12.; Schöpfer: „spiele und SIEH selbst — Grep ersetzt nie das Auge“): ein
// Lebewesen ist im Bild, wenn es Pixel der Klassen-Maske deckt — nie, weil sein Punkt im Kegel liegt und die Tiefe dort stimmt. Am 8.12.
// 09:15 nannte die Abnahme „Ziel tier reh im Bild frei 9.98 m“ GRÜN über ein Bild von oben durch Birken ohne Reh: die Tiefe am Ziel-Pixel
// war die des Bodens, auf dem das Reh stand. Die Maske (dieselbe wie zerlege-linse „DIE SICHTUNG“, tiere.K5): drei Schüsse des
// Ausgabe-Pfads an derselben Pose — G und G2 mit, O ohne jeden Leib (Tiere, Sicht-Kopien, Gespanne, Bewohner); ein Pixel gehört den
// Leibern, wenn G UND G2 von O abweichen (`__wirkungTeilung`), und unter ihnen dem, dessen Körper-Kugel ihn deckt und dessen Mitte im
// Bild ihm relativ zum Radius am nächsten liegt (der Schatten am Boden fällt, `sichtungSchatten`). Das Maß: 200 px je 1280 × 720 (leben.tiere.arten#1),
// am Bild nach seiner Fläche. Band: Johnson 1958 — Erkennen der Art 4,0 ± 0,8 Linienpaare über die kleine Abmessung (8 px; 200 px ≈
// 14 × 14 px); Friedman & Jones 2015 (Cryptomatte, Sony Imageworks): die Maske je Objekt kommt aus dem Renderer, nie aus der Geometrie.
const SICHTUNG_PX = 200;
const sichtungSoll = (W, H) => Math.max(1, Math.round((SICHTUNG_PX * W * H) / 921600));
// DER BLOCK DES ERKENNENS (Johnson 1958: 4 Linienpaare = 8 px über die kleine Abmessung an 1280 × 720, am Bild nach seiner Seite): das
// Ziel ist erkannt, wenn seine Maske einen vollen Block dieser Seite trägt — 170 px Fell zwischen Halmen (8.12. 09:38, das Reh Lera
// im hohen Gras, kein Reh fürs Auge) sind gezählt, aber nicht erkannt
const sichtungBlock = (W, H) => Math.max(2, Math.round(8 * Math.sqrt((W * H) / 921600)));
// DER SCHATTEN IST NICHT DER LEIB (8.12. 09:49, Hirsch Thal: die Maske trug je Leib einen Streif Gras, über den sein Schatten fiel —
// ein Ziel hinter dem Stamm stünde GRÜN an seinem Schatten): ein Schatten nimmt dem Boden das Licht der Sonne und lässt ihm das des
// Himmels — jeder Kanal wird dunkler, Rot am meisten, Blau am wenigsten (Finlayson et al. 2006, „On the removal of shadows from
// images“, IEEE PAMI 28: der Schatten verschiebt die Farbe entlang des Planck-Zugs, Sonne ≈ 5 500 K → Himmel ≥ 10 000 K; Band: jedes
// Verhältnis G/O < 0,92 und R/R ≤ G/G ≤ B/B je + 0,1). Fell über Gras hebt Rot oder senkt Grün unter Rot und bleibt. (rein) `g`, `o`
// RGBA W·H; `teil`, `auch` → Pixel, die nur dunkler und blauer sind, fallen aus beiden; gibt ihre Zahl
function sichtungSchatten(g, o, teil, auch, W, H) {
    let n = 0;
    for (let p = 0; p < W * H; p++) {
        if (!teil[p] && !auch[p]) continue;
        const i = p * 4;
        const r0 = (g[i] + 8) / (o[i] + 8);
        const r1 = (g[i + 1] + 8) / (o[i + 1] + 8);
        const r2 = (g[i + 2] + 8) / (o[i + 2] + 8);
        if (!(Math.max(r0, r1, r2) < 0.92) || r0 > r1 + 0.1 || r1 > r2 + 0.1) continue;
        teil[p] = auch[p] = 0;
        n++;
    }
    return n;
}
// (rein) `teil`, `auch` je Pixel ≠ 0, wo G bzw. G2 von O abweicht; `kand` [{ x, y, rp }] die Leiber im Bild (Mitte und Radius in Pixeln)
// → jeder `kand` trägt `px`; `wem` (optional, W·H) trägt je Pixel den Index des Leibs + 1
function sichtungTeilen(teil, auch, W, H, kand, wem) {
    for (const k of kand) k.px = 0;
    if (!kand.length) return kand;
    for (let p = 0; p < W * H; p++) {
        if (!teil[p] || !auch[p]) continue;
        const x = p % W;
        const y = (p - x) / W;
        let q = -1;
        let e = 1;
        for (let i = 0; i < kand.length; i++) {
            const k = kand[i];
            const d = ((k.x - x) ** 2 + (k.y - y) ** 2) / (k.rp * k.rp);
            if (d < e) [e, q] = [d, i];
        }
        if (q < 0) continue;
        kand[q].px++;
        if (wem) wem[p] = q + 1;
    }
    return kand;
}
// (rein) wie viele volle Blöcke s × s trägt der Leib `i` in `wem` (die Tafel der Summen, ein Gang über das Bild)
function sichtungKern(wem, W, H, i, s) {
    const S = new Int32Array((W + 1) * (H + 1));
    for (let y = 0; y < H; y++)
        for (let x = 0, zeile = 0; x < W; x++) {
            zeile += wem[y * W + x] === i ? 1 : 0;
            S[(y + 1) * (W + 1) + x + 1] = S[y * (W + 1) + x + 1] + zeile;
        }
    let n = 0;
    for (let y = s; y <= H; y++) for (let x = s; x <= W; x++) if (S[y * (W + 1) + x] - S[(y - s) * (W + 1) + x] - S[y * (W + 1) + x - s] + S[(y - s) * (W + 1) + x - s] === s * s) n++; // prettier-ignore
    return n;
}
// (rein) das Urteil der Maske: je Leib seine Pixel, je Art die Summe, die Arten über dem Soll, das Ziel (`kand[i].ziel`) mit seinem ROT —
// zu wenig Pixel, oder (trägt der Leib `kern`, die Blöcke des Erkennens) kein voller Block
function sichtungUrteil(kand, W, H, zielName) {
    const soll = sichtungSoll(W, H);
    const block = sichtungBlock(W, H);
    const arten = {};
    for (const k of kand) if (k.px > 0) arten[k.art] = (arten[k.art] || 0) + k.px;
    const je = kand.filter((k) => k.px > 0 || k.ziel).sort((a, b) => b.px - a.px).map((k) => ({ name: k.name, art: k.art, id: k.id, px: k.px, abstandM: k.abstandM, ...(k.kern != null && { kern: k.kern }), ...(k.ziel && { ziel: true }) })); // prettier-ignore
    const z = kand.find((k) => k.ziel) || null;
    const rot = !zielName ? null : !z ? `Ziel ${zielName}: kein Leib im Blick des Bilds — die Maske kennt es nicht` : z.px < soll ? `Ziel ${zielName} deckt ${z.px} px der Maske, Soll ≥ ${soll} px — das Auge sieht es nicht` : z.kern === 0 ? `Ziel ${zielName} deckt ${z.px} px der Maske, doch keinen vollen Block ${block}×${block} px (Johnson: Erkennen 8 px quer an 1280×720) — zerstreut zwischen Verdeckern, das Auge erkennt es nicht` : null; // prettier-ignore
    return { soll, block, W, H, ziel: zielName ? { name: zielName, ...(z && { leib: z.name, id: z.id, px: z.px, ...(z.kern != null && { kern: z.kern }), abstandM: z.abstandM }) } : null, arten, artenImBild: Object.values(arten).filter((n) => n >= soll).length, je, rot }; // prettier-ignore
}
// (rein) die Abnahme des Bilds `m` ({ ok, rot, zeile, ziel }) trägt die Maske `S`: für ein Lebewesen fällt „im Bild … frei/VERDECKT“
// (Kegel und Tiefe) samt seinem ROT `ziel.imBild` · `ziel.frei` — es zählt das Pixel der Maske; dazu je Bild die Arten
function sichtungAbnahme(m, S) {
    const kopf = (u) => (u.ok ? "ABNAHME GRÜN" : `ABNAHME ROT [${u.rot.map((q) => q.grund).join(" · ")}]`);
    let rest = String(m.zeile || "");
    if (rest.startsWith(kopf(m))) rest = rest.slice(kopf(m).length);
    const rot = (m.rot || []).filter((q) => !(S.ziel && /^ziel\.(imBild|frei)$/.test(q.feld)));
    if (S.rot) rot.push({ feld: "ziel.maske", grund: S.rot });
    if (S.ziel && m.ziel) rest = rest.replace(`Ziel ${m.ziel.name} ${m.ziel.imBild ? "im Bild" : "NICHT im Bild"} ${m.ziel.frei ? "frei" : "VERDECKT"} ${m.ziel.abstand} m`, `Ziel ${m.ziel.name} ${S.ziel.px || 0} px der Maske (Soll ≥ ${S.soll}${S.ziel.kern != null ? `, Blöcke ${S.block}×${S.block}: ${S.ziel.kern}` : ""}) ${m.ziel.abstand} m`); // prettier-ignore
    const arten = Object.entries(S.arten).sort((a, b) => b[1] - a[1]).map(([a, n]) => `${a} ${n}`).join(" · ");
    rest += ` · Maske ${S.W}×${S.H}: ${arten || "kein Leib"} px (Arten ≥ ${S.soll} px: ${S.artenImBild})`;
    m.rot = rot;
    m.ok = !rot.length;
    m.zeile = kopf(m) + rest;
    m.maske = S;
    return m;
}
// (Seite) DIE SICHTUNG AM BILD: die Kamera steht, wo der Schuss stand; `ziel` der Name des Schusses (`tier reh`, `Daetert:leib 3`) oder
// null (`--arten`), `blick` [x, z] der Punkt, an dem der Finder das Ziel sucht → das Urteil (`sichtungUrteil`) samt `ms`. Die Leiber, die
// O verbirgt, stehen danach, wie sie standen (ihr `visible`, das Wort `creaturesHidden`)
async function sichtung(r, ziel, blick) {
    const t0 = performance.now();
    const st = r.state;
    const T = window.THREE;
    const cam = st.camera;
    const db = st.renderer.getDrawingBufferSize(new T.Vector2());
    const [W, H] = [Math.round(db.x), Math.round(db.y)];
    const m = ziel ? /^\s*(?:([^:]+):)?\s*(tier|leib)\s+(.+?)\s*$/i.exec(String(ziel)) : null;
    const frage = m ? { art: m[2].toLowerCase(), wer: m[3], sied: m[1] ? m[1].trim() : null } : null;
    const p = { x: blick[0], z: blick[1] };
    const zielK = frage ? window.__lebewesen(r, frage, p).find((k) => k.steht) || null : null;
    const alle = window.__lebewesen(r, { art: "tier", wer: "" }, p).filter((k) => k.steht && k.weg !== "instanz" && k.weg !== "bestand" && k.weg !== "gau"); // prettier-ignore
    if (frage && frage.art === "leib") alle.push(...window.__lebewesen(r, { art: "leib", wer: "" }, p).filter((k) => k.weg === "leib"));
    cam.updateMatrixWorld(true);
    const f = H / (2 * Math.tan((cam.fov * Math.PI) / 360));
    const v = new T.Vector3();
    const kand = [];
    for (const k of alle) {
        const u = (k.ding && k.ding.userData) || {};
        const leib = k.art === "leib";
        const hm = leib ? 0.5 * k.gr : Number.isFinite(u._ruheKugelH) ? u._ruheKugelH : k.hoch;
        const R = leib ? 0.6 * k.gr : Number.isFinite(u._ruheKugelR) ? u._ruheKugelR : 0.6 * k.gr;
        v.set(k.x, k.y + hm, k.z);
        const d = v.distanceTo(cam.position);
        v.project(cam);
        if (!(v.z < 1) || Math.abs(v.x) > 1.5 || Math.abs(v.y) > 1.5) continue;
        kand.push({ name: k.name, art: leib ? "bewohner" : k.namen[2] || k.namen[0], id: k.id || k.name, ding: k.ding, x: ((v.x + 1) * W) / 2, y: ((1 - v.y) * H) / 2, rp: (R * f) / d, abstandM: +d.toFixed(1), ziel: !!zielK && (k.id ? k.id === zielK.id : k.ding === zielK.ding) }); // prettier-ignore
    }
    // O: ohne jeden Leib — die Tiere über das Wort des Spiels (Leib, Feld und Satz), dazu jeder Leib im Blick, den es nicht kennt
    const vor = new Map();
    for (const c of [...(st.creatures || []), ...(st.leichname || [])]) vor.set(c, c.visible);
    const verborgen = !!st.creaturesHidden;
    const schuss = async (rueckstrahl) => (await window.__ausgabeAufnahme(W, H, 1, { satz: "messung", rueckstrahl })).u8;
    const G = [await schuss(), await schuss()];
    let O;
    try {
        r.toggleCreatures(false);
        // nur der Leib selbst (das Zugtier, nie sein Wagen; der Bewohner an `b.leib`) — was sonst fiele, zählte als Leib
        for (const k of kand) {
            const o = k.ding && (k.ding.isObject3D ? k.ding : k.ding.leib);
            if (o && o.isObject3D && !vor.has(o)) vor.set(o, o.visible), (o.visible = false);
        }
        if (window.__bundlesNeu) window.__bundlesNeu();
        O = await schuss("halten");
    } finally {
        r.toggleCreatures(!verborgen);
        for (const [o, an] of vor) o.visible = an;
        if (window.__bundlesNeu) window.__bundlesNeu();
    }
    const [teil, auch] = G.map((g) => window.__wirkungTeilung(g, [O], W, H, 18).teil);
    const schatten = window.__sichtungSchatten(G[0], O, teil, auch, W, H);
    const wem = new Uint8Array(W * H);
    window.__sichtungTeilen(teil, auch, W, H, kand.slice(0, 254), wem);
    const s = window.__sichtungBlock(W, H);
    kand.forEach((k, i) => k.px > 0 && (k.kern = window.__sichtungKern(wem, W, H, i + 1, s)));
    // DAS BILD DER MASKE (Cryptomatte): das Bild gedämpft, das Ziel rot, jeder andere Leib in der Farbe seiner Art — wer es ansieht,
    // sieht, was gezählt ist
    const farbe = (a) => [80 + ((a.charCodeAt(0) * 53) % 176), 80 + ((a.length * 97) % 176), 220];
    const bild = new Uint8Array(W * H * 4);
    for (let p = 0; p < W * H; p++) {
        const k = wem[p] ? kand[wem[p] - 1] : null;
        const c = k ? (k.ziel ? [255, 40, 40] : farbe(k.art)) : null;
        for (let j = 0; j < 3; j++) bild[p * 4 + j] = c ? c[j] : G[0][p * 4 + j] >> 2;
        bild[p * 4 + 3] = 255;
    }
    return Object.assign(window.__sichtungUrteil(kand, W, H, frage ? String(ziel) : null), { schatten, ms: Math.round(performance.now() - t0), bild: window.__png(bild, W, H) }); // prettier-ignore
}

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
    // das Pferd am Wagen: sein Platz 3 m vor und 0,6 m neben der Achse, die Mitte seines Rumpfs 0,5 m; seine Welt-Matrix steht, wo es
    // zuletzt Leib war (900 900 — im Satz zieht sie keiner nach), der Wagen bei 70 5
    const pferd = { matrixWorld: { elements: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 900, 1, 900, 1] }, userData: { _koerperLaengeM: 2.4, _gespannPlatz: { x: 3, z: 0.6 }, _gespannMitte: 0.5 } }; // prettier-ignore
    const matrix = () => ({ elements: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], clone: matrix });
    const wolfZahl = { id: 9, soul: "wolf", name: "Grauer", x: 300, z: 300 };
    // DIE IDENTITÄT (werk 32): Sai lebt als Zahl in 0,-1 und läuft beim Mitspieler als Leib (seine Sicht-Kopie trägt nur die
    // Kennung) — EINE Zeile; ein zweites Reh „Sai“ (eine andere Kennung) lebt als Zahl 2 m vor dem Spieler; Rae ist Leib ihrer Zahl;
    // der Bär trägt einen Datensatz, dessen Kennung nicht die seine ist (das Gesetz der Kennung bricht)
    require("../../samen-core.js");
    const kenn = (id) => "c" + (1e6 + (globalThis.__samenCore.samenHash(String(id)) % 9e8));
    const saiZahl = { id: "0,-1:5:0", soul: "reh", name: "Sai", x: 60, z: 0 };
    const saiKopie = leib("reh", "reh", "Sai", 62, 0, { netId: kenn(saiZahl.id) });
    const sai2 = { id: "1,1:7:0", soul: "reh", name: "Sai", x: 2, z: 0 };
    const raeZahl = { id: "0,-1:9:0", soul: "reh", name: "Rae", x: 140, z: 0 };
    const rae = leib("reh", "reh", "Rae", 30, 0, { netId: kenn(raeZahl.id), _bestand: raeZahl });
    raeZahl.leib = rae;
    const schmied = { nr: 3, name: "Gerwin Hamm", vorname: "Gerwin", beruf: "schmied", rolle: "werk", orte: {}, blick: 0 };
    Object.assign(w, {
        state: {
            playerMesh: { position: v(0, 0, 0) },
            timeOfDay: 0.5,
            creatures: [leib("wesen", "deer", "Kron", 10, 0), fuchsFeld, leib("reh", "reh", "Ricke", 20, 0, { _satz: {} }), leib("baer", "bear", "Brumm", 50, 0, { _bestand: { id: "b1" } }), rae], // prettier-ignore
            p2p: { remoteCreatures: new Map([["k", { mesh: saiKopie }]]) },
            vogelPool: { art: "vogel", mesh: { visible: true, parent: {} }, tier: [{ x: 5, y: 9, z: 5, _platz: 0 }] },
            faunaBestand: { regionen: { "1,1": { tiere: [wolfZahl, sai2] }, "0,-1": { tiere: [saiZahl, raeZahl] } } },
        },
        _t: (l) => schilder[l] || l,
        _leibGezeichnet: (c) => c.visible !== false || !!c.userData._satz || !!c.userData._kzGlieder,
        _archIsRendered: () => true,
        _archEntryWorldMatrix: (e, out) => (([out.elements[12], out.elements[13], out.elements[14]] = [e.position.x, e.position.y, e.position.z]), out), // prettier-ignore
        _koerperBodenUnter: () => 2,
        _bewohnerWo: (b, h) => (b === schmied && h === 12 ? { ort: { x: -30, z: 8 }, drinnen: false } : null),
        _bewohnerSiedlungen: new Map([["m", { plan: { name: "Markt" }, liste: [schmied], verkehr: { wagen: [{ nr: 2, entry: { position: v(70, 1, 5), rotationY: 0 }, gespannBild: { visible: true, userData: { art: "pferd", M: matrix() }, children: [pferd] } }] } }]]), // prettier-ignore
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
    const alle = LEBEWESEN(w, { art: "tier", wer: "" }, p);
    if (alle.length !== 10) f.push(`ohne Art stehen ${alle.length} Tiere, Soll 10 (5 Leiber, die Kopie Sai, Gespann, Vogel, Wolf und das zweite Sai als Zahl)`); // prettier-ignore
    // je Kennung EINE Zeile, je Zeile ein eigenes Schild; die Zahl einer Kennung, die ein Leib trägt, fällt still
    for (const [was, liste] of [["Kennung", alle.map((k) => k.id)], ["Schild", alle.map((k) => k.name)]]) {
        const zwei = liste.filter((x, i) => liste.indexOf(x) !== i);
        if (zwei.length) f.push(`${zwei.length} ${was} doppelt: ${zwei.join(", ")}`);
    }
    if (alle.doppelt) f.push(`der Finder nennt Doppelte, wo die Welt keine führt: ${alle.doppelt.join(" · ")}`);
    const sai = LEBEWESEN(w, { art: "tier", wer: "sai" }, p);
    if (sai.length !== 2 || sai[0].weg !== "leib" || sai[0].ding !== saiKopie) f.push(`„tier sai“: ${sai.map((k) => k.name + " " + k.weg).join(" · ")} — Soll 2 (die Kopie als Leib, das andere Sai als Zahl), die Kopie zuerst`); // prettier-ignore
    // das Zugtier steht an seinem Wagen (Platz durch die Matrix der Räder, Rumpf zurück, auf dem Boden) — nie an der stehenden Welt-Matrix
    const pf = eins("tier", "pferd");
    if (pf && (Math.abs(pf.x - 72.5) > 0.01 || Math.abs(pf.z - 5.6) > 0.01 || pf.y !== 2)) f.push(`das Pferd am Wagen steht bei ${pf.x} ${pf.y} ${pf.z}, Soll 72,5 2 5,6 (sein Platz am Wagen 70 5)${pf.x === 900 ? " — die Welt-Matrix seines letzten Leibs" : ""}`); // prettier-ignore
    const raeK = eins("tier", "0,-1:9:0");
    if (!raeK || raeK.ding !== rae) f.push(`„tier 0,-1:9:0“ (die Kennung im Bestand) findet ${raeK ? raeK.name + " " + raeK.weg : "nichts"}, Soll den Leib Rae`); // prettier-ignore
    // die Schau geht zum Gezeichneten: das Reh im Satz (20 m) vor der Zahl 2 m vor dem Spieler
    const rehK = eins("tier", "reh");
    if (rehK && rehK.weg === "bestand") f.push(`„tier reh“ nennt zuerst die Zahl ${rehK.name} ${rehK.abstandM} m — Soll das gezeichnete Reh`);
    if (!alle.kennungBruch || alle.kennungBruch.length !== 1) f.push(`der Bär mit fremdem Datensatz bricht das Gesetz der Kennung ${alle.kennungBruch ? alle.kennungBruch.length : 0}-mal, Soll 1`); // prettier-ignore
    // die Mutante der Identität: der Finder von vorher (das Objekt als Identität: ein Set der Datensätze, `t.leib.parent`) führte die
    // Zahl Sai neben ihrer Kopie — zwei Zeilen eines Tiers
    const altZeilen = [saiZahl].filter((t) => !(t.leib && t.leib.parent) && ![...w.state.creatures, saiKopie].some((c) => c.userData._bestand === t)).length + 1; // prettier-ignore
    if (altZeilen !== 2) f.push("die Mutante (das Objekt als Identität) führte Sai nicht doppelt — der Selbsttest unterscheidet nicht");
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
    // DIE SICHTUNG (werk 33): ein Bild 64 × 36 (das Soll nach der Fläche: 1 px), das Reh links (Mitte 12 18, Radius 6 px), der Fuchs rechts (50 18, Radius 4 px); die Leiber-Pixel: ein Block 8 × 8 um das Reh, 3 × 3 am
    // Fuchs, ein Stoß der Welt (Laub im Wind) bei 30 5, den nur G kennt. Die Pose von 09:15: das Ziel „tier reh“ liegt mitten im Kegel,
    // die Tiefe stimmt (der Boden unter ihm) — aber das Reh deckt kein Pixel der Maske: ROT; die Mutante (das Urteil aus Kegel und Tiefe)
    // nennt dieselbe Pose GRÜN
    {
        const [W, H] = [64, 36];
        const teil = new Uint8Array(W * H);
        const auch = new Uint8Array(W * H);
        const male = (x0, y0, n, a = true) => { for (let y = y0; y < y0 + n; y++) for (let x = x0; x < x0 + n; x++) (teil[y * W + x] = 1), a && (auch[y * W + x] = 1); }; // prettier-ignore
        male(8, 14, 8);
        male(49, 17, 3);
        male(30, 5, 2, false);
        const kand = () => [{ name: "tier reh Ricke", art: "reh", id: "c1", x: 12, y: 18, rp: 6, abstandM: 6, ziel: true }, { name: "tier fuchs Rotpelz", art: "fuchs", id: "c2", x: 50, y: 18, rp: 4, abstandM: 7 }]; // prettier-ignore
        const K = sichtungTeilen(teil, auch, W, H, kand());
        if (K[0].px !== 64 || K[1].px !== 9) f.push(`die Sichtung teilt Reh ${K[0].px} px und Fuchs ${K[1].px} px zu, Soll 64 und 9 (der Stoß, den nur G kennt, fällt)`);
        const S = sichtungUrteil(K, W, H, "tier reh");
        if (S.rot || S.ziel.px !== 64 || S.artenImBild !== 2) f.push(`die Maske mit Reh im Bild: ROT ${S.rot} · Ziel ${S.ziel.px} px · Arten ${S.artenImBild}, Soll GRÜN · 64 · 2`);
        // die Pose ohne Ziel im Bild (09:15): der Kegel nennt es, die Tiefe stimmt — die Maske hat es nicht
        const leer = sichtungTeilen(new Uint8Array(W * H), new Uint8Array(W * H), W, H, kand());
        const L = sichtungUrteil(leer, W, H, "tier reh");
        if (!L.rot || !/deckt 0 px/.test(L.rot)) f.push(`die Pose ohne Reh im Bild steht ${L.rot ? "ROT mit anderem Grund: " + L.rot : "GRÜN"} — Soll ROT „deckt 0 px“`);
        const m0 = () => ({ ok: true, rot: [], ziel: { name: "tier reh", imBild: true, frei: true, abstand: 9.98 }, zeile: "ABNAHME GRÜN · beweis · Sicht 0.0 % · Ziel tier reh im Bild frei 9.98 m · Luma 55.7" }); // prettier-ignore
        const A = sichtungAbnahme(m0(), L);
        if (A.ok || !A.zeile.startsWith("ABNAHME ROT [Ziel tier reh deckt 0 px der Maske") || /im Bild frei/.test(A.zeile)) f.push(`die Abnahme der Pose von 09:15 trägt die Maske nicht: ${A.zeile}`); // prettier-ignore
        const B = sichtungAbnahme(Object.assign(m0(), { ok: false, rot: [{ feld: "ziel.frei", grund: "Ziel tier reh verdeckt von Laub in 3 m" }], ziel: { name: "tier reh", imBild: true, frei: false, abstand: 6 }, zeile: "ABNAHME ROT [Ziel tier reh verdeckt von Laub in 3 m] · Ziel tier reh im Bild VERDECKT 6 m" }), S); // prettier-ignore
        if (!B.ok || !/Ziel tier reh 64 px der Maske/.test(B.zeile)) f.push(`das Reh, das die Tiefe verdeckt nennt und die Maske mit 64 px sieht, bleibt ${B.ok ? "" : "ROT"}: ${B.zeile}`); // prettier-ignore
        // die Mutante: das Urteil von vorher — im Kegel und frei in der Tiefe — nennt die leere Pose GRÜN
        if (!(m0().ziel.imBild && m0().ziel.frei)) f.push("die Mutante (Kegel und Tiefe) nennt die leere Pose nicht GRÜN — der Selbsttest unterscheidet nicht");
        // DER BLOCK DES ERKENNENS: das Reh als voller Block 8 × 8 trägt Blöcke 2 × 2; dasselbe Reh zerstreut zwischen Halmen (jedes zweite
        // Pixel, 32 px ≥ Soll) trägt keinen — ROT „keinen vollen Block“; `wem` nennt je Pixel den Leib
        const wem = new Uint8Array(W * H);
        const K2 = sichtungTeilen(teil, auch, W, H, kand(), wem);
        K2[0].kern = sichtungKern(wem, W, H, 1, sichtungBlock(W, H));
        if (!(K2[0].kern > 0) || sichtungUrteil(K2, W, H, "tier reh").rot) f.push(`das Reh als voller Block trägt ${K2[0].kern} Blöcke ${sichtungBlock(W, H)}×${sichtungBlock(W, H)} — Soll > 0 und GRÜN`); // prettier-ignore
        const gras = new Uint8Array(W * H);
        for (let y = 14; y < 22; y++) for (let x = 8; x < 16; x++) gras[y * W + x] = (x + y) % 2;
        const wg = new Uint8Array(W * H);
        const Kg = sichtungTeilen(gras, gras, W, H, kand(), wg);
        Kg[0].kern = sichtungKern(wg, W, H, 1, sichtungBlock(W, H));
        const G2 = sichtungUrteil(Kg, W, H, "tier reh");
        if (Kg[0].px !== 32 || Kg[0].kern !== 0 || !G2.rot || !/keinen vollen Block/.test(G2.rot)) f.push(`das Reh zerstreut zwischen Halmen: ${Kg[0].px} px, ${Kg[0].kern} Blöcke, ${G2.rot || "GRÜN"} — Soll 32 px, 0 Blöcke, ROT „keinen vollen Block“`); // prettier-ignore
        if (sichtungBlock(1280, 720) !== 8 || sichtungBlock(640, 360) !== 4) f.push(`der Block des Erkennens: ${sichtungBlock(1280, 720)} px an 1280×720, ${sichtungBlock(640, 360)} an 640×360 — Soll 8 und 4`); // prettier-ignore
        // DER SCHATTEN: Gras (90 140 40) auf halbes Licht und sonnig-gelbes Gras (150 170 60) im blauen Licht des Himmels (45 60 35)
        // fallen aus der Maske; Fell (120 80 50) und dunkles Fell (50 35 25) über demselben Gras bleiben; die Mutante (ein Faktor je
        // Kanal ±15 %) behielte den Himmels-Schatten als Leib
        {
            const o = new Uint8Array([90, 140, 40, 255, 150, 170, 60, 255, 90, 140, 40, 255, 150, 170, 60, 255]);
            const g = new Uint8Array([45, 70, 20, 255, 45, 60, 35, 255, 120, 80, 50, 255, 50, 35, 25, 255]);
            const [t, a] = [new Uint8Array(4).fill(1), new Uint8Array(4).fill(1)];
            const n = sichtungSchatten(g, o, t, a, 4, 1);
            if (n !== 2 || t[0] || t[1] || a[1] || !t[2] || !t[3] || !a[3]) f.push(`Schatten fallen ${2 - t[0] - t[1]} von 2, Fell bleibt ${t[2] + t[3]} von 2 (${n} gefallen) — Soll: 2 und 2`); // prettier-ignore
            const r = [(53 / 158) * 1, 68 / 178, 43 / 68];
            const m = (r[0] + r[1] + r[2]) / 3;
            if (Math.max(...r.map((x) => Math.abs(x - m))) <= 0.15 * m) f.push("die Mutante (ein Faktor je Kanal) ließe den Himmels-Schatten fallen — der Selbsttest unterscheidet nicht");
        }
        if (sichtungSoll(1280, 720) !== 200 || sichtungSoll(640, 360) !== 50) f.push(`das Maß der Maske: ${sichtungSoll(1280, 720)} px an 1280×720, ${sichtungSoll(640, 360)} an 640×360 — Soll 200 und 50`); // prettier-ignore
    }
    // DER LEICHNAM (A96): die Frage nach Toten führt nur `st.leichname` (mit Stunde und Gradtagen), die nach Tieren nur Lebende; der
    // datierte Tod liegt vorH Stunden zurück, die Spur beginnt neu; der Nerv schweigt am gesunden Toten und feuert am Tod in der Zukunft
    {
        const kad = { h0: 100, T0: 17, d: 0.4, fleisch: 1, fleisch0: 3 };
        const leib = (name, x, dying) => ({ userData: { soul: "wildschwein", name, netId: name, dying, kadaver: dying ? kad : undefined, _kzNah: true }, position: { x, y: 0, z: 0 }, rotation: { y: 0 }, parent: {}, visible: true }); // prettier-ignore
        const rW = { constructor: {}, state: { creatures: [leib("lebt", 3, false)], leichname: [leib("tot", 9, true)] }, _weltStunde: () => 130, _kadaverGradTage: (c) => ((130 - c.userData.kadaver.h0) / 24) * c.userData.kadaver.T0 }; // prettier-ignore — die gestellte Welt: Megyesi 2005 bei fester Wärme T0
        const T = LEBEWESEN(rW, { art: "leichnam", wer: "wildschwein" }, { x: 0, z: 0 });
        const Z = LEBEWESEN(rW, { art: "tier", wer: "wildschwein" }, { x: 0, z: 0 });
        if (T.length !== 1 || T[0].weg !== "leichnam" || Math.abs(T[0].alterH - 30) > 1e-9 || Math.abs(T[0].add - 21.25) > 1e-9) f.push(`der Leichnam: ${T.length} Tote, ${T[0] && T[0].weg}, ${T[0] && T[0].alterH} h, ${T[0] && T[0].add} ADD — Soll 1 im Weg leichnam, 30 h, 21,25 ADD`); // prettier-ignore
        if (Z.length !== 1 || Z[0].namen[3] !== "lebt") f.push(`die Frage nach Tieren führte ${Z.map((k) => k.namen[3]).join(", ")} — Soll nur das lebende`); // prettier-ignore
        leichnamDatieren(kad, 200, 130);
        if (kad.h0 !== 70 || kad.d !== 0 || kad.fleisch !== 3 || leichnamUhrHaelt(kad, 200)) f.push(`der datierte Tod: h0 ${kad.h0}, d ${kad.d}, Fleisch ${kad.fleisch} — Soll 70, 0, 3 und der Nerv still`); // prettier-ignore
        if (!leichnamUhrHaelt({ h0: 210, T0: 17 }, 200)) f.push("der Nerv der Uhr schwieg am Tod in der Zukunft");
        // DIE POSE AM LEICHNAM (A114): die Sicht der Seite (7,6° neben, 64,7° über dem Kopf +x) am Halter, der um 90° gedreht liegt,
        // steht 3 m vor der Mitte unter derselben Blickhöhe; der Nerv schweigt dort und feuert an der gekippten Pose
        const sicht = { ort: [0.05, 0.66, 0.31], ziel: [0.01, 0.02, 0.01], fov: 27 };
        const m90 = [0, 0, -1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 10, 2, 5, 1]; // Rotation um Y um +90°: x → −z, z → x
        const P = leichnamPose([10, 2, 5], m90, sicht);
        const d = Math.hypot(P.px - 10, P.py - 2, P.pz - 5);
        if (!P || Math.abs(d - 3) > 0.02 || P.fov !== 27 || !(P.px > 10) || leichnamPoseHaelt(P, sicht)) f.push(`die Pose am Leichnam: ${JSON.stringify(P)}, Abstand ${d.toFixed(2)} m — Soll 3 m, fov 27, das Auge auf +x (Seite +z gedreht) und der Nerv still`); // prettier-ignore
        if (!leichnamPoseHaelt({ ...P, py: 2.2 }, sicht)) f.push("der Nerv der Pose schwieg am flachen Blick");
    }
    if (Date.now() - t0 > 200) f.push(`der Selbsttest brauchte ${Date.now() - t0} ms (Deckel 200)`);
    return f;
}

module.exports = {
    LEBEWESEN,
    lebewesenPose,
    leichnamPose,
    leichnamPoseHaelt,
    leichnamDatieren,
    leichnamUhrHaelt,
    lebewesenSelbsttest,
    SICHTUNG_PX,
    sichtungSoll,
    sichtungSchatten,
    sichtungTeilen,
    sichtungKern,
    sichtungBlock,
    sichtungUrteil,
    sichtungAbnahme,
    // der Finder und die Sichtung in der Seite (die Tür richtet sie ein, auch in die stehende Seite einer Übergabe)
    LEBEWESEN_INSTALL:
        `window.__lebewesen = ${LEBEWESEN}; window.__lebewesenPose = ${lebewesenPose};` +
        `window.__sichtungSchatten = ${sichtungSchatten}; window.__sichtungTeilen = ${sichtungTeilen}; window.__sichtungKern = ${sichtungKern}; window.__sichtungBlock = ${sichtungBlock};` +
        `window.__sichtungUrteil = (function(){ const SICHTUNG_PX = ${SICHTUNG_PX}; const sichtungSoll = ${sichtungSoll}; const sichtungBlock = ${sichtungBlock}; return ${sichtungUrteil}; })();` +
        `window.__sichtungAbnahme = ${sichtungAbnahme}; window.__sichtung = ${sichtung};`,
};
