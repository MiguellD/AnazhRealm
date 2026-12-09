"use strict";
// DIE HEISSEN WEGE DER TÜR (reise1 8.12.; Wort des Schöpfers: „teleportieren über raum und zeit, ferne objekte wie bäume, fahrzeuge
// und personen, und deren bewegungen (und fliessende übergänge beim bewegen, zoomen etc.)“). Die Tür (scripts/werkbank.cjs
// `tuerWegeLader`) lädt dieses Buch bei jedem Ruf eines seiner Wege neu, sobald es sich änderte — eine Landung hier braucht keine
// Übergabe der Tür, `tausch scripts/lib/tuer-wege.cjs --aus <baum>` trägt den Stand eines Machers hinein. Ein Weg ist EIN Akt: er
// bekommt den Kontext der Tür (`T`: page, akt, innen = der Ruf im Akt durch denselben Server, ablage, dingText, pngLesen, log,
// abgebrochen) und das Wort des Rufers (`b`), und hält selbst keinen Zustand (jeder Zustand lebt in der Tür oder in der Welt).
//   /reise — der Sprung durch Raum UND Zeit: Stunde und Jahreszeit stellt die Tür VOR dem Weg (`uhrHin`, die Bühne der Zeit ist eine
//            Eingabe des Akts, nie ein Nachzieher), dann EINE Schau an den Ort mit zwei Schirmen ohne HUD — das erste Bild gleich nach
//            der Ankunft (`erst`) und das gestandene nach dem Warten (`innen`) —, zurück; die Uhr kommt in der Antwort der Tür zurück.
//   /fahrt — die Serie über EINE Achse als EIN Akt: abstand (Kamera auf der Linie Ziel → Ort), uhr (dieselbe Pose zu n Stunden),
//            takt mit Ziel (die Welt läuft je Schritt ihre Spiel-Zeit, die Kamera steht am Ding: die Fahrt folgt seiner Bahn).
//            Ein Ort jenseits der geladenen Welt fährt als EINE Schau dorthin, die Fahrt läuft in ihr.
// Band: Muybridge 1878 (Smithsonian Magazine 2018: 12 Kameras im Abstand von 21 in = 0,53 m entlang der Bahn — die Kamera steht je
// Bild am Ort des Laufs, nie fest); Unreal Sequencer „Camera Cut“ (der Schnitt ist ein Ereignis im selben Bild für alle Systeme);
// Erlang/OTP Code Loading (der Ruf geht an die aktuelle Fassung des Moduls, der Zustand bleibt im Prozess). Die Fassung, die ein Ruf
// las, nennt jede Antwort (`tuerWege`: geladen n× seit, fremd von wem) — wer tauschte, sieht in derselben Antwort, ob sein Text lebt.
const F = require("./fahrt.cjs");
const LW = require("./lebewesen.cjs");
// DAS MASS AN DER TÜR (reise1 9.12., FUND f79a9167fc: `reise` an der OMEN rechnete ΔBild aus Bildern am Gerät des Rufers): die Bilder
// eines Wegs liegen an der Tür, an der er lief — HIER rechnet er sein Maß (fahrt.cjs, dieselbe reine Funktion wie im Studio) und legt
// EINEN Streifen ab, den die Antwort oben trägt (`datei`); über den Raum reisen die Zahl und dieser eine Streifen (wort.cjs `bildVon`
// lässt beim Rufer jeden anderen Pfad der Antwort fallen). Die Tür stempelt sich (`tuer`), der Rufer prüft den Stempel. Band: Dean &
// Ghemawat 2004 (OSDI, MapReduce §3.4): das Rechnen geht zu den Daten — Blöcke zu 64 MB in 3 Kopien, die Eingabe wird lokal gelesen
const tuerName = (T) => {
    const W = require("./wort.cjs");
    return `${W.GERAETE[W.geraetHier()] || W.geraetHier()} :${T.port}`;
};
const pngAn = (T, d) => {
    try {
        return d && T.pngLesen ? T.pngLesen(require("fs").readFileSync(d)) : null;
    } catch {
        return null;
    }
};
const streifenAb = (T, name, bilder, rot) => {
    if (!bilder.some(Boolean) || !T.ablage) return null;
    const d = T.ablage(name);
    require("fs").writeFileSync(d, F.streifen(bilder, rot));
    return d;
};

const WEGE_BAND = Object.freeze({
    warteS: 8, // das Warten der Schau auf Boden und Bauten (hin wie zurück): zwei Warten + Bilder bleiben unter dem Deckel eines Akts (30 s)
    warteMaxS: 20,
    dingHochM: -0.1, // (abstand mit Ziel) der Ursprung des Leibs steht 0,5 · Größe über der Sohle — das Auge zielt 0,4 m über sie: Fuß und Grund im Bild
    deckelS: 30, // der Deckel der Tür je Akt (der Koordinator 8.12.: „Akte ≤ 30 s“)
    bodenM: 1.2, // das Auge am Ding steht mindestens so hoch über dem Boden unter ihm (nah1 8.12.: das Auge einmal auf y = 64 unter dem Boden)
    taktBilder: 900, // die Bilder, die ein Schritt des Takts höchstens läuft (der EINE Deckel der Seite, `__deckel`)
    // das Warten des gestandenen Bilds, bis die Ankunft nichts mehr offen hat: hin 3,5 + erst 1,5 + Warten der Schau ≤ 8 + dies + Schirm 1,5 +
    // zurück 2 + Warten ≤ 8 bleibt unter dem Deckel (gemessen an 4496 8.12.: Glieder hin 3,5 · schirm 1,4 · zurück 2)
    stehtS: 5,
    stehtTaktMs: 250,
});

// DAS DING DER BAHN (läuft als Text in der Seite): `ziel` „tier <art>“ · „leib <name>“ (vorn optional „<Siedlung>:“), `id` die Kennung
// des Tiers aus dem ersten Schritt (dieselbe Identität über alle Wege der Welt, lebewesen.cjs), `nahe` [x, z] der Ort davor — → { id,
// name, weg, lage, gier, nah, pose } mit dem Auge über dem Boden, oder { fehler }
const BAHN_DING = function (LEBEWESEN, lebewesenPose, ziel, id, nahe, bodenM) {
    const m = /^\s*(?:([^:]+):)?\s*(tier|leib)\s+(.+?)\s*$/i.exec(String(ziel));
    if (!m) return { fehler: `die Bahn folgt „tier <art>“ oder „leib <name>“, nicht „${ziel}“` };
    const p = nahe ? { x: nahe[0], z: nahe[1] } : st.playerMesh.position; // eslint-disable-line no-undef
    const L = LEBEWESEN(r, { art: m[2].toLowerCase(), wer: m[3], sied: m[1] && m[1].trim() }, p); // eslint-disable-line no-undef
    const k = id ? L.find((q) => q.id === id) : L[0];
    if (!k) return { fehler: id ? `das Ziel ${id} steht nicht mehr in der Welt (${L.length} andere)` : `kein ${m[2]} „${m[3]}“ in der Welt` };
    const pose = lebewesenPose(k);
    const g = typeof r.getTerrainHeightAt === "function" ? r.getTerrainHeightAt(pose.px, pose.pz) : NaN; // eslint-disable-line no-undef
    if (Number.isFinite(g) && pose.py < g + bodenM) pose.py = +(g + bodenM).toFixed(2);
    // (platz8, B3d) der Fuß des Gehenden als Zeile zur Uhr dieses Bilds (stoff-gang `_gangSatzFussImGrund`, koerper `wegFussGrund`)
    const fuss = k.art === "leib" && typeof r._gangSatzFussImGrund === "function" ? r._gangSatzFussImGrund(k.ding) : null; // eslint-disable-line no-undef
    return { id: k.id || null, name: k.name, weg: k.weg, lage: [+k.x.toFixed(2), +k.z.toFixed(2)], y: Number.isFinite(k.y) ? +k.y.toFixed(2) : null, fuss, gier: Number.isFinite(k.gier) ? +k.gier.toFixed(3) : null, nah: !!k.nah, pose }; // prettier-ignore
};
const bahnText = (ziel, id, nahe) => `(${BAHN_DING})(${LW.LEBEWESEN}, ${LW.lebewesenPose}, ${JSON.stringify(ziel)}, ${JSON.stringify(id)}, ${JSON.stringify(nahe)}, ${WEGE_BAND.bodenM})`; // prettier-ignore

// DER TAKT DER WELT (in der Seite): der Loop läuft, bis die Spiel-Zeit dt Sekunden weiter steht (oder der Deckel der Bilder fällt),
// danach steht er, wie er stand → die gelaufene Spiel-Zeit
async function taktLaufen(dt, n) {
    const R = st.renderer; // eslint-disable-line no-undef
    const lief = typeof R.getAnimationLoop === "function" && !!R.getAnimationLoop();
    const z0 = st.spielZeit; // eslint-disable-line no-undef
    if (!lief) __loop(true); // eslint-disable-line no-undef
    try {
        for (const weiter = __deckel("die Fahrt läuft ihren Takt", n, false); st.spielZeit - z0 < dt && weiter(); ) await new Promise(requestAnimationFrame); // eslint-disable-line no-undef
    } finally {
        if (!lief) __loop(false); // eslint-disable-line no-undef
    }
    return +(st.spielZeit - z0).toFixed(3); // eslint-disable-line no-undef
}

const zahl3 = (v, k) => {
    const x = Array.isArray(v) ? v.map(Number) : String(v || "").split(",").map(Number);
    if (x.length !== 3 || !x.every(Number.isFinite)) throw new Error(`${k} erwartet x,y,z, nicht „${v}“`);
    return x;
};
// trägt die Welt am Ort einen Chunk? (in der Seite; wie die Pforte des Bilds in der Tür)
const geladenAm = (T, x, z) => T.page.evaluate((x, z) => !!st.voxelChunks && st.voxelChunks.has(`${Math.floor(x / r._voxelChunkConfig(0).span)},${Math.floor(z / r._voxelChunkConfig(0).span)}`), x, z); // eslint-disable-line no-undef

// ── /reise ── → { reise: { ort, erst: { datei, offen, s }, steht: { datei, offen, wartS }, halter, glieder, schauS, fehler } }
async function reise(T, b) {
    const [x, z] = [Number(b.x), Number(b.z)];
    if (!Number.isFinite(x) || !Number.isFinite(z)) return { fehler: "reise: der Ort fehlt oder ist keine Zahl (x, z) — die Welt bleibt unberührt" };
    const warteS = Math.min(WEGE_BAND.warteMaxS, Number(b.warteS) || WEGE_BAND.warteS);
    const datei = (wie) => T.ablage(`reise-${T.port}-${wie}.png`);
    const o = await T.innen("/schau", { x, z, warteS, was: "reise", erst: { weg: "/reise-erst", last: { datei: datei("erst") } }, innen: { weg: "/reise-steht", last: { datei: datei("steht"), warteS: WEGE_BAND.stehtS } } }); // prettier-ignore
    // eine Stufe trägt eine Zahl, einen Satz oder ein Feld (`terme`: je Term sein Rest) — das Feld reist als Satz seiner offenen Werte,
    // nie als „[object Object]“ beim Rufer (4496 8.12.)
    const satz = (v) => (v && typeof v === "object" ? Object.entries(v).filter((e) => e[1]).map(([k, w]) => `${k} ${w && typeof w === "object" ? Object.values(w).filter(Boolean).join(" · ") : w}`).join(", ") : v); // prettier-ignore
    const offen = (a) => (a && typeof a === "object" && !a.fehler ? Object.fromEntries(Object.entries(a).map(([k, v]) => [k, satz(v)])) : {});
    const E = o.erst || {};
    const S = o.innen || {};
    const halter = Object.entries((o.hin && o.hin.ankunft && o.hin.ankunft.halter) || {}).map(([k, h]) => `${k}: ${h.term} bis ${h.s} s (max ${h.max}) — ${h.halter}`); // prettier-ignore
    const [pE, pS] = [pngAn(T, E.datei), pngAn(T, S.datei)];
    const dBild = pE && pS ? F.bildDelta(F.daumen(pE.u8, pE.W, pE.H), F.daumen(pS.u8, pS.W, pS.H)) : null;
    const sprung = dBild != null && dBild >= F.FAHRT.bodenBild;
    const tuer = tuerName(T);
    T.log(`reise ${x} ${z}: erst ${E.datei ? "ja" : "—"} · gestanden ${S.datei ? "ja" : "—"} · ΔBild ${dBild ?? "—"} an ${tuer} · ${o.glieder || ""}`);
    return {
        datei: streifenAb(T, `reise-${T.port}-streifen.png`, [pE, pS], new Set(sprung ? [0] : [])),
        tuer,
        reise: {
            dBild,
            sprung,
            tuer,
            ort: [x, z],
            heim: o.heim || null,
            // das erste GEZEIGTE Bild (`/reise-erst`, ankunft2): `s` die Sekunde vom Sprung bis zu ihm aus der Uhr der Ankunft (`gezeigt`),
            // ohne Vorhang die Dauer des Schusses; `offen` das, was der Schirm in ihm offen trug — gelesen im Augenblick des Schusses
            erst: { datei: E.datei || null, offen: offen(E.offenGezeigt || E.offen), s: E.gezeigtS ?? E.erstS ?? null, vorhang: E.vorhang || null, fehler: E.fehler || null }, // prettier-ignore
            // das gestandene Bild mit DEMSELBEN Leser wie das erste (`_ankunftOffen`; 4496 8.12.: das erste nannte „wald 14, grund 14“, das
            // gestandene las das Warten der Schau — nur Boden und Bauten — und hieß „nichts offen“ nach 0 s); die Zeit ist beider Warten
            steht: { datei: S.datei || null, offen: offen(S.offen), wartS: +(((o.hin && o.hin.wartS) || 0) + (S.wartS || 0)).toFixed(1), deckel: !!S.deckel, fehler: S.fehler || null }, // prettier-ignore
            halter,
            glieder: o.glieder || null,
            schauS: o.schauS ?? null,
            fehler: o.fehler || null,
            zurueckRot: o.zurueckRot || null,
        },
    };
}

// ── /reise-steht ── (das Innen-Glied der Reise, im Akt der Schau): wartet, bis die Ankunft nichts mehr offen hat — derselbe Leser wie das
// erste Bild (`_ankunftOffen`), höchstens `warteS` —, und nimmt dann den Schirm ohne HUD → { datei, offen, wartS, deckel }. Ein Feld
// (`terme`: je Term sein Rest) ist offen, solange einer seiner Werte es ist (4496 8.12.: das leere Feld hielt das Bild bis an den Deckel)
const ANKUNFT_OFFEN = () => Object.fromEntries(Object.entries((typeof r._ankunftOffen === "function" && r._ankunftOffen()) || {}).filter((e) => e[1] && (typeof e[1] !== "object" || Object.values(e[1]).some((v) => v && (typeof v !== "object" || Object.values(v).some(Boolean)))))); // eslint-disable-line no-undef
async function reiseSteht(T, b) {
    const t0 = Date.now();
    const bisMs = 1000 * Math.min(WEGE_BAND.warteMaxS, Number(b.warteS) || WEGE_BAND.stehtS);
    let offen = {};
    for (;;) {
        offen = (await T.page.evaluate(ANKUNFT_OFFEN).catch((e) => ({ fehler: String(e.message).split("\n")[0] }))) || {};
        if (offen.fehler || !Object.keys(offen).length || Date.now() - t0 >= bisMs || T.abgebrochen()) break;
        await new Promise((ja) => require("timers").setTimeout(ja, WEGE_BAND.stehtTaktMs));
    }
    const wartS = +((Date.now() - t0) / 1000).toFixed(1);
    const s = await T.innen("/schirm", { datei: b.datei, ohneHud: true });
    return Object.assign({}, s, { offen, wartS, deckel: !offen.fehler && Object.keys(offen).length > 0 });
}

// ── /reise-erst ── (das erste Glied der Reise, im Akt der Schau gleich nach dem Sprung; ankunft2): das erste GEZEIGTE Bild — steht der
// Vorhang des Sprungs (`_sprungVorhang`, stamm/dirigent-ankunft.js), wartet es, bis er fällt (höchstens sein Deckel + 2 s), dann der
// Schirm ohne HUD; ohne Vorhang sofort. → { datei, gezeigtS (die Sekunde der Uhr der Ankunft, null ohne Vorhang), offenGezeigt (was
// der Schirm im Schuss offen trug, derselbe Leser wie das gestandene Bild), vorhang }. Bis hier schoss die Reise den Schirm gleich nach
// dem Umstellen — das Bild unter einem Vorhang hätte als „erstes Bild“ gegolten, das der Spieler nie sah
const VORHANG_STAND = () => {
    const L = r._ankuenfte || []; // eslint-disable-line no-undef
    const A = L[L.length - 1];
    return { steht: !!r._sprungVorhang, deckelS: AnazhRealm.ANKUNFT_VORHANG ? AnazhRealm.ANKUNFT_VORHANG.deckelS : 0, gezeigt: A && A.vorhang ? A.gezeigt : null, gezeigtOffen: A && A.vorhang ? A.gezeigtOffen : null, weitM: A && A.vorhang ? A.vorhang.weitM : null }; // eslint-disable-line no-undef
};
async function reiseErst(T, b) {
    const t0 = Date.now();
    let V = (await T.page.evaluate(VORHANG_STAND).catch((e) => ({ fehler: String(e.message).split("\n")[0] }))) || {};
    while (V.steht && Date.now() - t0 < 1000 * ((V.deckelS || 0) + 2) && !T.abgebrochen()) {
        await new Promise((ja) => require("timers").setTimeout(ja, WEGE_BAND.stehtTaktMs));
        V = (await T.page.evaluate(VORHANG_STAND).catch((e) => ({ fehler: String(e.message).split("\n")[0] }))) || {};
    }
    const offenGezeigt = (await T.page.evaluate(ANKUNFT_OFFEN).catch((e) => ({ fehler: String(e.message).split("\n")[0] }))) || {};
    const s = await T.innen("/schirm", { datei: b.datei, ohneHud: true });
    const vorhang = V.fehler ? `ROT ${V.fehler}` : V.steht ? `stand noch nach ${((Date.now() - t0) / 1000).toFixed(1)} s` : V.gezeigt != null ? `fiel nach ${V.gezeigt} s (Sprung ${V.weitM} m)${V.gezeigtOffen && V.gezeigtOffen.length ? `, offen ${V.gezeigtOffen.join(", ")}` : ""}` : "keiner (der Schirm stand am neuen Ort)"; // prettier-ignore
    return Object.assign({}, s, { gezeigtS: V.gezeigt ?? null, offenGezeigt, vorhang });
}

// ── /fahrt ── → { fahrt: { achse, werte, schritte: [{ x, datei, s, ort, ding?, rot? }], bahn?, s, deckelS, nichtGefahren } }
async function fahrt(T, b) {
    let a;
    try {
        a = F.achse(b.achse);
    } catch (e) {
        return { fehler: e.message };
    }
    if (!["abstand", "uhr", "takt"].includes(a.name)) return { fehler: `fahrt ${a.name}: die Welt fährt abstand (die Kamera auf das Ziel), uhr (die Stunde 0–24) und takt mit Ziel (die Bahn eines Dings); Regler und Alter fährt das Studio` }; // prettier-ignore
    if (a.name === "uhr" && !(Math.min(a.von, a.bis) >= 0 && Math.max(a.von, a.bis) <= 24)) return { fehler: "fahrt uhr: die Stunde gilt von 0 bis 24" };
    if (a.name === "takt" && !b.ziel) return { fehler: "fahrt takt: die Welt läuft ihren Takt nur mit einem Ziel, dem die Kamera folgt (--ziel \"tier hirsch\")" }; // prettier-ignore
    if (a.n > F.FAHRT.weltMax) return { fehler: `fahrt ${a.name}: ${a.n} Schritte in der geteilten Welt — höchstens ${F.FAHRT.weltMax}` };
    let auf, von;
    try {
        auf = zahl3(b.auf, "--auf");
        von = a.name === "takt" ? null : zahl3(b.von, "--von");
    } catch (e) {
        return { fehler: `fahrt: ${e.message} — die Welt bleibt unberührt` };
    }
    // DER FERNE ORT: EINE Schau dorthin, die Fahrt läuft in ihr (im Akt gerufen, `amOrt`) — nie eine Schau je Schritt
    if (!b.amOrt && !(await geladenAm(T, auf[0], auf[2]))) {
        const o = await T.innen("/schau", { x: auf[0], z: auf[2], warteS: Math.min(WEGE_BAND.warteMaxS, Number(b.warteS) || WEGE_BAND.warteS), was: "fahrt", innen: { weg: "/fahrt", last: { ...b, amOrt: true } } }); // prettier-ignore
        const innen = o.innen || {};
        return Object.assign({}, innen.fahrt ? innen : { fehler: innen.fehler || o.fehler || "die Schau gab keine Fahrt zurück" }, { schau: { heim: o.heim || null, glieder: o.glieder || null, schauS: o.schauS ?? null, fehler: o.fehler || null, zurueckRot: o.zurueckRot || null } }); // prettier-ignore
    }
    const deckelS = Number(b.deckelS) || WEGE_BAND.deckelS;
    const werte = F.schritte(a);
    const t0 = Date.now();
    const schritte = [];
    // (platz8, B3d) `abstand` mit Ziel: die Kamera steht je Schritt im Abstand vor dem Ding, wo es JETZT ist (der Gehende läuft davon)
    const bahn = a.name === "takt" || (a.name === "abstand" && b.ziel) ? { ziel: String(b.ziel), id: null, lage: [], takt: [] } : null; // prettier-ignore
    const uhrVor = a.name === "uhr" ? await T.page.evaluate(() => (typeof window.__uhrVor === "function" ? window.__uhrVor() : null)) : null; // eslint-disable-line no-undef
    let nichtGefahren = [];
    try {
        for (const [i, x] of werte.entries()) {
            const s = (Date.now() - t0) / 1000;
            if (i && s + s / i > deckelS) {
                nichtGefahren = werte.slice(i);
                break;
            }
            if (T.abgebrochen()) throw new Error("der Rufer ist fort");
            const ts = Date.now();
            let pose;
            const schritt = { x };
            if (bahn) {
                if (i && a.name === "takt") bahn.takt.push(await T.page.evaluate(taktLaufen, x - werte[i - 1], WEGE_BAND.taktBilder));
                const D = await T.page.evaluate(bahnText(bahn.ziel, bahn.id, bahn.lage.length ? bahn.lage[bahn.lage.length - 1] : null));
                if (D.fehler) throw new Error(`Schritt ${i + 1}: ${D.fehler}`);
                if (!bahn.id) Object.assign(bahn, { id: D.id, name: D.name, weg: D.weg });
                bahn.lage.push(D.lage);
                pose = D.pose;
                if (a.name === "abstand") {
                    const ding = [D.lage[0], (Number.isFinite(D.y) ? D.y : auf[1]) + WEGE_BAND.dingHochM, D.lage[1]];
                    const ort = F.ortImAbstand(von, ding, x);
                    // (das Auge steht über dem Boden, wie die Pose der Bahn: am Hang lag die Linie zum Ding unter dem Grund)
                    const gy = await T.page.evaluate((px, pz) => (typeof window.anazhRealm.getTerrainHeightAt === "function" ? window.anazhRealm.getTerrainHeightAt(px, pz) : NaN), ort[0], ort[2]); // prettier-ignore
                    if (Number.isFinite(gy) && ort[1] < gy + WEGE_BAND.bodenM) ort[1] = +(gy + WEGE_BAND.bodenM).toFixed(2);
                    pose = { px: ort[0], py: ort[1], pz: ort[2], lx: ding[0], ly: ding[1], lz: ding[2] };
                }
                schritt.ding = { lage: D.lage, gier: D.gier, nah: D.nah, weg: D.weg, fuss: D.fuss || null };
            } else {
                const ort = a.name === "abstand" ? F.ortImAbstand(von, auf, x) : von;
                pose = { px: ort[0], py: ort[1], pz: ort[2], lx: auf[0], ly: auf[1], lz: auf[2] };
                // die Stunde des Schritts trägt das Bild selbst (`uhr`, die Bühne stellt sie und gibt die Uhr zurück) — ein `setTimeOfDay` davor
                // wurde die Stunde, die die Bühne als „vor“ las: nach `fahrt uhr=10>16:3` stand die OMEN auf 10 h statt in ihrer Nacht (reise1 9.12.)
            }
            const datei = T.ablage(`fahrt-${T.port}-${a.name}-${i}.png`);
            const o = await T.innen("/bild", { ...pose, datei, w: Number(b.w) || 640, h: Number(b.h) || 360, wahl: 0, regler: "frei", ...(a.name === "uhr" ? { uhr: x / 24 } : {}) }); // prettier-ignore
            // ein Bild, das die Abnahme der Tür ROT urteilt, ist in der Fahrt ein Bild wie jedes — das Urteil steht beim Schritt
            const rotBild = o && o.fehler ? (/ROT-Bild (\S+\.png)/.exec(String(o.fehler)) || [])[1] || null : null;
            Object.assign(schritt, { datei: rotBild || (o && o.datei) || null, s: +((Date.now() - ts) / 1000).toFixed(1), kamera: [pose.px, pose.py, pose.pz] }); // prettier-ignore
            if (o && o.fehler) schritt.rot = (/ABNAHME ROT \[([^\]]+)\]/.exec(String(o.fehler)) || [])[1] || String(o.fehler).slice(0, 200);
            schritte.push(schritt);
        }
    } catch (e) {
        schritte.push({ fehler: String((e && e.message) || e) });
    } finally {
        if (uhrVor) await T.page.evaluate((v) => window.__uhrZurueck && window.__uhrZurueck(v), uhrVor).catch(() => {}); // eslint-disable-line no-undef
    }
    // die Bahn: der Weg des Dings je Schritt in Metern (die Bewegung, der die Kamera folgte)
    if (bahn) bahn.wegM = bahn.lage.slice(1).map((p, i) => +Math.hypot(p[0] - bahn.lage[i][0], p[1] - bahn.lage[i][1]).toFixed(2));
    const sGesamt = +((Date.now() - t0) / 1000).toFixed(1);
    T.log(`fahrt ${a.name} ${a.von} → ${a.bis}: ${schritte.filter((q) => q.datei).length} Bilder in ${sGesamt} s${bahn ? ` · Bahn ${bahn.name || bahn.ziel} ${bahn.wegM.join(" · ")} m` : ""}`); // prettier-ignore
    const gefahren = werte.slice(0, werte.length - nichtGefahren.length);
    const bilder = schritte.filter((q) => !q.fehler).map((q) => pngAn(T, q.datei));
    const m = F.fahrtMass(a, gefahren, bilder.map((p) => (p ? F.daumen(p.u8, p.W, p.H) : null)), []);
    const tuer = tuerName(T);
    const mass = { dBild: m.dBild, spruenge: m.spruenge, zeile: m.zeile, fehlen: bilder.filter((p) => !p).length, tuer };
    return { datei: streifenAb(T, `fahrt-${T.port}-${a.name}-streifen.png`, bilder, new Set(m.spruenge.map((q) => q.i + 1))), tuer, fahrt: { achse: a, werte: gefahren, auf, von, schritte, ...(bahn ? { bahn } : {}), s: sGesamt, deckelS, nichtGefahren, mass } }; // prettier-ignore
}

const WEGE = Object.freeze({ "/reise": reise, "/reise-erst": reiseErst, "/reise-steht": reiseSteht, "/fahrt": fahrt });

// DER SELBSTTEST (node, Millisekunden): die Wege gegen eine gestellte Tür — die Reise ist EINE Schau mit zwei Schirmen ohne HUD, die
// Fahrt am Ort je Schritt EIN Bild im Akt und keine Schau, am fernen Ort EINE Schau mit der Fahrt in ihr; das Ding der Bahn ist Text,
// der in der Seite eine Funktion wird, und es hebt das Auge über den Boden. Die Mutante (eine Schau je Schritt) fällt
async function wegeSelbsttest() {
    const f = [];
    const tuer = (geladen, ding) => {
        const rufe = [];
        const T = {
            port: 0,
            ablage: (n) => `/tmp/${n}`,
            log: () => {},
            abgebrochen: () => false,
            page: { evaluate: async (fn, ...a) => (typeof fn === "string" ? ding(rufe.length) : fn === taktLaufen ? a[0] : fn.toString().includes("voxelChunks") ? geladen : null) }, // prettier-ignore
            innen: async (weg, last) => {
                rufe.push([weg, last]);
                if (weg === "/schau") return { heim: "0 0", glieder: "hin 1 = 1 s", schauS: 1, hin: { wartS: 2, ankunft: { offen: {} } }, erst: { datei: last.erst && last.erst.last.datei, offen: { bauten: 3 }, erstS: 0.4 }, innen: last.innen.weg === "/fahrt" ? await fahrt(T, last.innen.last) : { datei: last.innen.last.datei } }; // prettier-ignore
                return { datei: last.datei };
            },
        };
        return { T, rufe };
    };
    const R = tuer(true);
    const ro = await reise(R.T, { x: -1410, z: -418, dateien: { erst: "C:/rufer/e.png", steht: "C:/rufer/s.png" } });
    if (R.rufe.length !== 1 || R.rufe[0][0] !== "/schau" || !R.rufe[0][1].erst || R.rufe[0][1].erst.weg !== "/reise-erst" || R.rufe[0][1].innen.weg !== "/reise-steht") f.push(`reise: ${JSON.stringify(R.rufe).slice(0, 200)}`); // prettier-ignore
    // das erste GEZEIGTE Bild (ankunft2): unter dem Vorhang wartet es, bis er fällt, und trägt die Sekunde der Uhr der Ankunft; die
    // Mutante — ein Schuss, solange der Vorhang steht — fällt an der Zahl der Fragen; ohne Vorhang schießt es sofort, ohne Sekunde
    {
        const V = [{ steht: true, deckelS: 10 }, { steht: true, deckelS: 10 }, { steht: false, deckelS: 10, gezeigt: 2.4, gezeigtOffen: [], weitM: 1768 }]; // prettier-ignore
        const rufe = [];
        const T = { abgebrochen: () => false, page: { evaluate: async (fn) => (fn === VORHANG_STAND ? V.shift() : fn === ANKUNFT_OFFEN ? {} : null) }, innen: async (w, l) => (rufe.push([w, l]), { datei: l.datei }) }; // prettier-ignore
        const e = await reiseErst(T, { datei: "e.png" });
        if (V.length || rufe.length !== 1 || rufe[0][0] !== "/schirm" || rufe[0][1].ohneHud !== true || e.gezeigtS !== 2.4 || !/fiel nach 2.4 s/.test(e.vorhang)) f.push(`reise-erst: ${JSON.stringify({ e, rufe, V })}`); // prettier-ignore
        const T0 = { ...T, page: { evaluate: async (fn) => (fn === VORHANG_STAND ? { steht: false, deckelS: 10, gezeigt: null } : {}) } };
        const e0 = await reiseErst(T0, { datei: "e0.png" });
        if (e0.gezeigtS !== null || !/keiner/.test(e0.vorhang)) f.push(`reise-erst ohne Vorhang: ${JSON.stringify(e0)}`);
    }
    // das gestandene Bild wartet mit dem Leser des ersten, bis nichts offen ist, und nimmt den Schirm ohne HUD
    {
        const L = [{ wald: 14 }, { wald: 3 }, {}];
        const rufe = [];
        const T = { abgebrochen: () => false, page: { evaluate: async (fn) => (fn === ANKUNFT_OFFEN ? L.shift() : null) }, innen: async (w, l) => (rufe.push([w, l]), { datei: l.datei }) }; // prettier-ignore
        const s = await reiseSteht(T, { datei: "s.png", warteS: 2 });
        if (L.length || rufe.length !== 1 || rufe[0][0] !== "/schirm" || rufe[0][1].ohneHud !== true || s.deckel || s.datei !== "s.png") f.push(`reise-steht: ${JSON.stringify({ s, rufe, L })}`); // prettier-ignore
        const T2 = { ...T, page: { evaluate: async () => ({ wald: 1 }) } };
        const s2 = await reiseSteht(T2, { datei: "d.png", warteS: 0.3 });
        if (!s2.deckel || s2.offen.wald !== 1) f.push(`reise-steht am Deckel: ${JSON.stringify(s2)}`);
        // der Leser in der Seite: ein leeres Feld ist nicht offen, ein Feld mit einem offenen Term ist es
        const lies = (o) => new Function("r", `return (${ANKUNFT_OFFEN.toString()})()`)({ _ankunftOffen: () => o });
        const a = lies({ wald: 0, grund: 2, terme: { karten: { n: 0, halter: "" } } });
        const b = lies({ terme: { karten: { n: 13, halter: "Karten 13" } } });
        if (JSON.stringify(a) !== '{"grund":2}' || !b.terme) f.push(`der Leser der Ankunft: ${JSON.stringify([a, b])}`);
    }
    // die Tür wählt ihre Pfade (die des Rufers gälten nur an seinem Gerät, FUND f79a9167fc), ohne Bilder kein Maß und kein Streifen
    if (ro.reise.erst.datei !== "/tmp/reise-0-erst.png" || ro.reise.steht.datei !== "/tmp/reise-0-steht.png" || ro.reise.erst.offen.bauten !== 3 || ro.reise.dBild !== null || ro.datei !== null || !/ :0$/.test(ro.tuer)) f.push(`reise Antwort: ${JSON.stringify(ro).slice(0, 200)}`); // prettier-ignore
    // DAS MASS AN DER TÜR: zwei Bilder an der Tür → ΔBild dort und EIN Streifen oben in der Antwort; die Mutante (ein anderes gestandenes
    // Bild) springt über den Boden
    {
        const fs = require("fs"), os = require("os"), path = require("path"); // prettier-ignore
        const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tuer-wege-"));
        const bildAus = (l) => JSON.stringify({ W: 8, H: 8, u8: Array.from({ length: 256 }, (_, i) => (i % 4 === 3 ? 255 : l)) });
        try {
            for (const [steht, soll] of [[40, false], [200, true]]) {
                const M = tuer(true);
                Object.assign(M.T, { ablage: (n) => path.join(dir, n), pngLesen: (b) => JSON.parse(String(b)) });
                fs.writeFileSync(path.join(dir, "reise-0-erst.png"), bildAus(40));
                fs.writeFileSync(path.join(dir, "reise-0-steht.png"), bildAus(steht));
                const rm = await reise(M.T, { x: 1, z: 2 });
                if (rm.reise.sprung !== soll || !(rm.reise.dBild >= 0) || !rm.datei || !fs.existsSync(rm.datei) || rm.reise.tuer !== rm.tuer) f.push(`das Maß an der Tür (gestanden Luma ${steht}): ${JSON.stringify({ datei: rm.datei, tuer: rm.tuer, dBild: rm.reise.dBild, sprung: rm.reise.sprung })}`); // prettier-ignore
            }
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    }
    if (!(await reise(R.T, { x: "a" })).fehler) f.push("reise ohne Ort lief");
    const N = tuer(true);
    const fo = await fahrt(N.T, { achse: "abstand=40>5:4", auf: [0, 90, 0], von: [0, 95, 40] });
    if (N.rufe.length !== 4 || N.rufe.some(([w]) => w !== "/bild") || fo.fahrt.schritte.length !== 4) f.push(`fahrt am Ort: ${N.rufe.map(([w]) => w).join(" ")}`);
    const Fe = tuer(false);
    const ff = await fahrt(Fe.T, { achse: "abstand=40>5:3", auf: [0, 90, 0], von: [0, 95, 40] });
    const wege = Fe.rufe.map(([w]) => w).join(" ");
    if (wege !== "/schau /bild /bild /bild" || !ff.fahrt || !ff.schau) f.push(`fahrt am fernen Ort: ${wege}`);
    // die Bahn: das Ding wandert, die Kamera geht mit ihm (je Schritt die Pose am Ding), die Identität des ersten Schritts gilt
    const B = tuer(true, (n) => ({ id: "c1", name: "Hirsch", weg: "leib", lage: [n, 0], gier: 0, nah: true, pose: { px: n + 4, py: 92, pz: 0, lx: n, ly: 91, lz: 0 } })); // prettier-ignore
    const fb = await fahrt(B.T, { achse: "takt=0>2:3", auf: [0, 90, 0], ziel: "tier hirsch" });
    const kam = B.rufe.map(([, l]) => l.px).join(",");
    if (kam !== "4,5,6" || fb.fahrt.bahn.id !== "c1" || fb.fahrt.bahn.wegM.join() !== "1,1") f.push(`die Bahn: Kamera ${kam}, ${JSON.stringify(fb.fahrt.bahn)}`);
    if (!(await fahrt(B.T, { achse: "takt=0>2:3", auf: [0, 90, 0] })).fehler) f.push("der Takt ohne Ziel lief");
    // die Mutante: eine Fahrt, die je Schritt eine Schau fährt (der Weg vor reise1), stünde hier mit 3 Schauen — der Fall zählt sie
    if (Fe.rufe.filter(([w]) => w === "/schau").length !== 1) f.push("die ferne Fahrt fuhr mehr als EINE Schau");
    // das Ding der Bahn in der Seite: der Text wird eine Funktion, und das Auge unter dem Boden steigt über ihn
    try {
        const fn = new Function("st", "r", `return ${bahnText("tier hirsch", null, null)}`);
        const welt = { getTerrainHeightAt: () => 100 };
        const L = () => [{ id: "c9", name: "H", weg: "leib", x: 1, y: 100, z: 2, gier: 0, gr: 1, hoch: 1, nah: true }];
        const D = new Function("st", "r", "LEBEWESEN", "lebewesenPose", `return (${BAHN_DING})(LEBEWESEN, lebewesenPose, "tier hirsch", null, null, ${WEGE_BAND.bodenM})`)({ playerMesh: { position: { x: 0, z: 0 } } }, welt, L, () => ({ px: 4, py: 99, pz: 2, lx: 1, ly: 101, lz: 2 })); // prettier-ignore
        if (typeof fn !== "function" || D.pose.py !== 101.2 || D.id !== "c9") f.push(`das Ding der Bahn: ${JSON.stringify(D)}`);
    } catch (e) {
        f.push(`das Ding der Bahn baut nicht: ${e.message}`);
    }
    return f;
}

module.exports = { WEGE, WEGE_BAND, BAHN_DING, wegeSelbsttest };
