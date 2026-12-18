"use strict";
// werkbank-schau-selbsttest.cjs — ein Teil der Werkbank (scripts/werkbank.cjs lädt die Teile der Reihe nach, jeder legt seine Namen in
// werkbank-namen.cjs und bindet die der anderen, bevor ein Griff läuft): schauSelbsttest · fahrtBefehl · reiseBefehl · zugOrdnung · speicherReise · speicherHalter
const WERKBANK_NAMEN = require("./werkbank-namen.cjs");
let { AA, AU, Absage, FAHRT_LIB, SCHAU_DING_TEXT, SCHAU_RUHT, ankunftGedaechtnis, argv, autorName, fehlerText, fs, jsonAb, jsonLesen, kaltVorab, lebewesenSelbsttest, opt, path, root, rufe, schauGlieder, schauHalter, schauHeim, schauOrt, schauVerlauf, tuerOrt, umzugReihe, zugReiheLesen } = WERKBANK_NAMEN; // prettier-ignore

// ── DIE FAHRT UND DIE REISE IN DER WELT (fahrt1 8.12., scripts/lib/fahrt.cjs; reise1 8.12.: je EIN Akt, ihre Wege lädt die Tür heiß,
// scripts/lib/tuer-wege.cjs) ── der Rufer stellt nur das Wort und legt die Ablage: `fahrt abstand=300>2:5 --auf x,y,z --von x,y,z`
// (die Kamera auf der Linie Ziel → Ort), `fahrt uhr=6>20:5 --auf … --von …` (dieselbe Pose zu n Stunden, die Uhr kommt zurück),
// `fahrt takt=0>4:6 --auf x,y,z --ziel "tier hirsch"` (die Welt läuft je Schritt ihre Spiel-Zeit, die Kamera steht am Ding: die Fahrt
// folgt seiner Bahn, Muybridge). Ein ferner Ort fährt als EINE Schau. Das Maß (ΔBild, Sprung) rechnet der Rufer mit derselben reinen
// Funktion wie das Studio; der Streifen (`<macher>-fahrt-welt-<achse>.png` + `.json`) liegt im Blatt-Ort, die Mappe zeigt ihn
async function fahrtBefehl(a) {
    const F = FAHRT_LIB();
    let ax;
    try {
        ax = F.achse(a[0]);
    } catch (e) {
        throw new Absage(e.message);
    }
    const ordner = require("./mappe.cjs").mappeOrdner(root);
    fs.mkdirSync(ordner, { recursive: true });
    const stamm = path.join(ordner, `${autorName() || "fahrt"}-fahrt-welt-${ax.name}`);
    const t0 = Date.now();
    const o = await rufe("/fahrt", { achse: a[0], auf: opt("--auf"), von: opt("--von"), ziel: opt("--ziel") || undefined, w: Number(opt("--w", 640)), h: Number(opt("--h", 360)), ...(opt("--deckel") != null ? { deckelS: Number(opt("--deckel")) } : {}), ...(opt("--warte") != null ? { warteS: Number(opt("--warte")) } : {}), ...(stundeWort() != null ? { stunde: stundeWort() } : {}), ...(saisonWort() ? { saison: saisonWort() } : {}), ...sprungWort() }); // prettier-ignore
    const aktS = +((Date.now() - t0) / 1000).toFixed(1);
    if (!o.fahrt) {
        console.log(`FAHRT DER WELT ${tuerOrt("/fahrt")} ROT: ${o.fehler || JSON.stringify(o).slice(0, 400)}${o.schau ? ` · Schau ${o.schau.glieder || ""}${o.schau.fehler ? ` ROT ${o.schau.fehler}` : ""}` : ""}`); // prettier-ignore
        return void (process.exitCode = 1);
    }
    const W = o.fahrt;
    // DAS MASS RECHNETE DIE TÜR, an der die Bilder liegen (FUND f79a9167fc, wort.cjs `bildVon`): der Streifen kam als EINE Datei mit
    const m = W.mass || { dBild: [], spruenge: [], zeile: "ROT: die Tür gab kein Maß", fehlen: W.schritte.length };
    const zeilen = W.schritte.map((s, i) => (s.fehler ? `  ROT ${s.fehler}` : `  Schritt ${i + 1} ${ax.name} ${s.x}${ax.name === "abstand" || ax.name === "hoehe" ? " m" : ax.name === "zeit" ? ` ${ax.einheit}` : ax.name === "uhr" || ax.name === "gezeit" ? " h" : " s"}: Kamera ${s.kamera.join(" ")}${s.meer ? ` · Meer k ${s.meer.k} (η ${s.meer.eta} m, Welt-Uhr ${s.meer.z} s, Träger in ${s.meer.ms} ms)` : ""}${s.ding ? ` · Ding ${s.ding.lage.join(" ")} (${s.ding.weg}${s.ding.nah ? ", nah" : ""})${s.ding.fuss ? ` · Fuß im Grund ${s.ding.fuss.d.join(" / ")} cm (Gefälle ${s.ding.fuss.g})` : ""}` : ""} · ${s.s} s · ${s.datei || s.dort ? `${s.datei || s.dort} an ${s.tuer}` : "kein Bild"}${s.rot ? ` · die Abnahme der Tür: ${s.rot}` : ""}${s.warten && s.s >= 5 ? `\n    WARTEN ${s.warten.zeile}` : ""}`)); // prettier-ignore
    const tuerZeile = `TÜR EIN Akt ${aktS} s (die Fahrt ${W.s} s, Deckel ${W.deckelS} s)${W.nichtGefahren.length ? ` · ROT nicht gefahren ${W.nichtGefahren.join(" · ")}${W.deckelGrund ? ` — Täter ${W.deckelGrund}; die Welt bleibt` : ""}` : ""}${o.wirkung ? ` · ${o.wirkung}` : ""}${o.schau ? ` · eine Schau: ${o.schau.glieder || "—"}` : ""}`; // prettier-ignore
    const bahn = W.bahn ? `  BAHN ${W.bahn.name || W.bahn.ziel} (${W.bahn.id}): ${W.bahn.lage.map((p) => p.join(" ")).join(" → ")} · Weg je Schritt ${W.bahn.wegM.join(" · ")} m · Spiel-Zeit je Schritt ${W.bahn.takt.join(" · ")} s` : null; // prettier-ignore
    // (platz8, B3d) DER FUSS IM BILD: die vier Stellen des Doppelschritts je Bild, in dem das Ding als Zeile geht → p95 über alle (cm)
    const fussD = W.schritte.flatMap((s) => (s.ding && s.ding.fuss ? s.ding.fuss.d.map(Math.abs) : [])).sort((x, y) => x - y);
    if (bahn && fussD.length) console.log(`  FUSS IM BILD ${W.schritte.filter((s) => s.ding && s.ding.fuss).length} von ${W.schritte.length} Bildern als Zeile · |Sohle − Grund| p95 ${fussD[Math.min(fussD.length - 1, Math.ceil(0.95 * fussD.length) - 1)]} cm · max ${fussD[fussD.length - 1]} cm (Soll ≤ 3 cm, Prášák 2011: 21 mm sichtbar)`); // prettier-ignore
    if (o.datei) fs.copyFileSync(o.datei, stamm + ".png");
    jsonAb(stamm + ".json", { wo: `welt ${tuerOrt("/fahrt")}`, tuer: o.tuer || null, wann: new Date().toISOString(), auf: W.auf, von: W.von, achse: ax, werte: W.werte, dBild: m.dBild, spruenge: m.spruenge, zeile: m.zeile, tuer: { s: aktS, akte: 1, deckelS: W.deckelS, nichtGefahren: W.nichtGefahren }, ...(W.bahn ? { bahn: W.bahn } : {}), ...(o.stunde ? { stunde: o.stunde.zeile } : {}) }); // prettier-ignore
    console.log([`FAHRT DER WELT an ${o.tuer || tuerOrt("/fahrt")} · ${ax.name} ${ax.von} → ${ax.bis} · Ziel ${(W.auf || []).join(" ")}${W.von ? ` · Kamera von ${W.von.join(" ")}` : ""}`, ...zeilen, ...(bahn ? [bahn] : []), "  " + m.zeile, "  " + tuerZeile, ...(o.stunde ? ["  " + o.stunde.zeile] : []), o.datei ? `  STREIFEN ${stamm}.png (Sprung rot umrandet, von ${o.tuer}) · ${stamm}.json` : `  STREIFEN ROT: ${o.dateiFehlt || "die Tür legte keinen"} · ${stamm}.json`, `  WEGE DER TÜR ${o.tuerWege ? `${o.tuerWege.wege.join(" ")} · geladen ${o.tuerWege.ladungen}× seit ${o.tuerWege.geladenUm}${o.tuerWege.fremd.length ? ` · fremd ${o.tuerWege.fremd.map((x) => `${x.datei} von ${x.autor}`).join(", ")}` : ""}` : "—"}`].join("\n")); // prettier-ignore
    if (!o.datei || m.fehlen) process.exitCode = 1;
}
// DIE REISE (Satz 8 der Denkweise als Fähigkeit: „nach einem SPRUNG der Uhr, des Orts … steht die Welt im ersten Bild so, wie sie dort
// kalt geladen stünde“): `reise <x> <z> [--uhr h] [--saison <wort>] [--tage n] [--jahre n] [--warte s]` — EIN Akt: die Tür stellt Stunde und Jahreszeit
// (`uhrHin`), springt an den Ort (EINE Schau), nimmt das erste Bild gleich nach der Ankunft und das gestandene nach dem Warten (beide
// ohne HUD) und stellt Ort und Zeit zurück. Das gestandene Bild vertritt das kalt geladene; ΔBild ist die Zahl des Sprungs, was im
// ersten Bild offen war, steht beim Namen seiner Stufe, der Halter der Ankunft beim Namen seines Buchs
// DER INNERE AKT DER WELT (platz8 10.12., Schlange C8; der Weg `/dsl` in scripts/lib/tuer-wege.cjs): `dsl lava -40 0 8 [lava -24 0 8 …]`
// oder `dsl '[…]'` — EIN Akt, die Tür gibt das Programm als Daten dem Leser des Spiels (`dslRun`), nur benannte Ops, nie Code
async function dslBefehl(a) {
    const worte = [];
    for (let k = 0; k < a.length; k++) {
        if (String(a[k]).startsWith("--")) k++;
        else worte.push(String(a[k]));
    }
    if (!worte.length) throw new Absage("dsl <op> <zahl…> [<op> <zahl…>] | dsl '[\"lava\",-40,0,8]' — nur benannte Ops des Spiels (dslEffects), nie Code; die Welt bleibt unberührt"); // prettier-ignore
    const t0 = Date.now();
    const o = await rufe("/dsl", { worte });
    const D = o.dsl || {};
    const ev = (D.log || []).map((e) => Object.entries(e).map(([k, v]) => `${k} ${typeof v === "number" ? +v.toFixed(2) : JSON.stringify(v)}`).join(" ")); // prettier-ignore
    console.log([`DSL an ${o.tuer || tuerOrt("/dsl")} · ${JSON.stringify(D.program || worte).slice(0, 300)} · EIN Akt ${((Date.now() - t0) / 1000).toFixed(1)} s${D.ms != null ? `, im Spiel ${D.ms} ms` : ""}${D.programId ? ` · ${D.programId}` : ""}${D.feldWand ? " · die Wand des Felds hielt es" : ""}`, ...ev.map((z) => `  ${z}`), ...(o.fehler ? [`  ROT ${o.fehler}`] : []), ...(o.wirkung ? [`  ${o.wirkung}`] : [])].join("\n")); // prettier-ignore
    if (o.fehler || !D.ok) process.exitCode = 1;
}
// DER SATZ ALS GRIFF (platz6 11.12., Schlange A40; der Weg `/satz` in scripts/lib/tuer-wege.cjs): `satz krater` — EIN Satz des Spiels
// durch das EINE Tor des Chats an der Tür; er läuft nur, wenn sein Muster `reise: true` trägt (der Satz sagt es, hier steht keine Liste)
async function satzBefehl(a) {
    if (process.argv.includes("--selbsttest")) {
        const { satzSelbsttest } = require("./tuer-wege.cjs");
        const K = require("./stamm.cjs").ladeKlasse(root);
        const { f, faelle, system, ohneTor } = await satzSelbsttest(Object.create(K.AnazhRealm.prototype));
        console.log(`SATZ SELBSTTEST ${faelle} Fälle · System-Akte verweigert ${system}${ohneTor.length ? ` (davon ohne Muster ${ohneTor.join(", ")})` : ""} ·${f.length ? `ROT ${f.length} — ${f.join(" · ")}` : "grün, die Mutante „jeder Satz reist“ feuert"}`); // prettier-ignore
        process.exitCode = f.length ? 1 : 0;
        return;
    }
    const worte = a.filter((x, k) => !String(x).startsWith("--") && !String(a[k - 1] || "").startsWith("--"));
    if (!worte.length) throw new Absage("satz <ein Satz des Spiels> — nur Sätze, deren Muster `reise: true` tragen (krater · reise <B> <L>); System-Akte verweigert das Tor · satz --selbsttest"); // prettier-ignore
    const o = await rufe("/satz", { satz: worte.join(" "), datei: opt("--datei") || undefined });
    const S = o.satz || {};
    const z = (S.zeilen || []).map((q) => `  ${q.t}`);
    console.log([`SATZ an ${o.tuer || tuerOrt("/satz")} · „${worte.join(" ")}“ → ${S.satz || "-"}${S.vorher ? ` · Ort ${S.vorher.join(", ")} → ${S.nachher.join(", ")}` : ""}${S.stehtS != null ? ` · steht nach ${S.stehtS} s` : ""}${S.bild ? ` · Bild ${S.bild}` : ""}`, ...z, ...(o.fehler ? [`  ROT ${o.fehler}`] : []), ...(o.wirkung ? [`  ${o.wirkung}`] : [])].join("\n")); // prettier-ignore
    if (o.fehler) process.exitCode = 1;
}
async function reiseBefehl(a) {
    const [x, z] = [Number(a[0]), Number(a[1])];
    if (!Number.isFinite(x) || !Number.isFinite(z)) throw new Absage("reise <x> <z> [--uhr h] [--saison <wort>] [--tage n] [--jahre n] [--warte s] — der Ort fehlt oder ist keine Zahl; die Welt bleibt unberührt"); // prettier-ignore
    const F = FAHRT_LIB(), st = stundeWort(), sa = saisonWort(); // prettier-ignore
    const ordner = require("./mappe.cjs").mappeOrdner(root);
    fs.mkdirSync(ordner, { recursive: true });
    const stamm = path.join(ordner, `${autorName() || "reise"}-reise-${Math.round(x)}-${Math.round(z)}${st != null ? `-${st}h` : ""}${sa ? `-${sa}` : ""}`); // prettier-ignore
    const t0 = Date.now();
    const o = await rufe("/reise", { x, z, ...(opt("--blick") != null ? { blick: String(opt("--blick")) } : {}), ...(opt("--warte") != null ? { warteS: Number(opt("--warte")) } : {}), ...(st != null ? { stunde: st } : {}), ...(sa ? { saison: sa } : {}), ...sprungWort() }); // prettier-ignore
    const aktS = +((Date.now() - t0) / 1000).toFixed(1);
    const R = o.reise;
    if (!R) {
        console.log(`REISE ROT: ${o.fehler || JSON.stringify(o).slice(0, 400)}`);
        return void (process.exitCode = 1);
    }
    // DAS BILD VON DER TÜR DER REISE (FUND f79a9167fc, wort.cjs `bildVon`): ΔBild rechnete die Tür aus IHREN Bildern, der Streifen (erst ·
    // gestanden) kam als EINE Datei mit — kein Bild dieses Geräts geht in die Zahl; was nicht mitkam, steht mit der Tür, an der es blieb
    const dB = R.dBild ?? null;
    const offen = (q) => Object.entries(q || {}).map(([k, n]) => `${k} ${n}`).join(", ") || "nichts";
    const sprung = !!R.sprung;
    const zeit = [st != null ? `zur Stunde ${st}` : "", sa ? `im ${sa}` : ""].filter(Boolean).join(" ");
    const zeile = `REISE an ${o.tuer || tuerOrt("/reise")} · ${R.heim || "?"} → ${x} ${z}${zeit ? ` ${zeit}` : ""} in EINEM Akt (${aktS} s) · erstes Bild nach ${R.erst.s ?? "?"} s (offen: ${offen(R.erst.offen)}) ↔ gestanden nach ${R.steht.wartS ?? "?"} s${R.steht.deckel ? " (am Deckel)" : ""} (offen: ${offen(R.steht.offen)}) · ΔBild ${dB ?? "—"} (Boden ${F.FAHRT.bodenBild}) — ${dB == null ? `ROT: ein Bild fehlt an der Tür ${o.tuer || "?"}` : sprung ? "die Welt steht im ersten Bild NICHT, wie sie dort steht: was nachzieht, ist die fehlende Funktion des Orts" : "das erste Bild steht wie das gestandene (Satz 8)"}`; // prettier-ignore
    if (o.datei) fs.copyFileSync(o.datei, stamm + ".png");
    jsonAb(stamm + ".json", { wo: `welt ${tuerOrt("/reise")}`, tuer: o.tuer || null, wann: new Date().toISOString(), ort: [x, z], stunde: st, saison: sa, akte: 1, aktS, vergleich: "gestanden (die Schau wartete, bis Boden und Bauten tragen) vertritt das kalt geladene Bild", dBild: dB, erst: R.erst, steht: R.steht, halter: R.halter, glieder: R.glieder, uhr: o.stunde ? o.stunde.zeile : null, fehler: R.fehler, zurueckRot: R.zurueckRot, zeile }); // prettier-ignore
    console.log([zeile, ...R.halter.map((h) => `  hielt ${h}`), `  Glieder: ${R.glieder || "—"}`, ...(o.stunde ? [`  ${o.stunde.zeile}`] : []), ...(R.fehler ? [`  ROT ${R.fehler}`] : []), ...(R.zurueckRot ? [`  ROT ${R.zurueckRot}`] : []), `  erst: ${R.erst.datei || R.erst.dort ? `${R.erst.datei || R.erst.dort} an ${R.erst.tuer}` : `ROT ${R.erst.fehler || "kein Bild"}`}`, `  gestanden: ${R.steht.datei || R.steht.dort ? `${R.steht.datei || R.steht.dort} an ${R.steht.tuer}` : `ROT ${R.steht.fehler || "kein Bild"}`}`, o.datei ? `  STREIFEN ${stamm}.png (erst · gestanden, von ${o.tuer}) · ${stamm}.json` : `  STREIFEN ROT: ${o.dateiFehlt || "die Tür legte keinen"} · ${stamm}.json`, ...(o.wirkung ? [`  ${o.wirkung}`] : [])].join("\n")); // prettier-ignore
    if (dB == null || !o.datei || R.fehler || R.zurueckRot) process.exitCode = 1;
}
function schauSelbsttest() {
    // der EINE Finder der Lebewesen (jede Art in jedem Weg, der Bewohner zur Stunde), und das Ding der Schau trägt ihn als Text in die Seite
    const f = [...lebewesenSelbsttest().map((x) => "Finder: " + x), ...AA.wahlReiheSelbsttest().map((x) => "Blick-Wahl: " + x)];
    if (typeof (0, eval)("(" + SCHAU_DING_TEXT + ")") !== "function") f.push("das Ding der Schau wird als Text in der Seite keine Funktion");
    // der Sprung im Bild-Griff (A139): bild und probe tragen ihn zur Tür, schau -- bild trägt ihn nur auf der Schau (nie zweimal)
    if (bildSprung("bild", { jahre: 10 }).jahre !== 10 || bildSprung("probe", { tage: 3 }).tage !== 3) f.push("bild/probe -- bild verschluckt --jahre/--tage auf dem Weg zur Tür"); // prettier-ignore
    if (stundeWort("0.5") !== 12 || stundeWort("18") !== 18 || stundeWort(undefined) !== null) f.push("--stunde 0.5 landet nicht auf 12 Uhr (der Bruch des Tags)");
    if (bildSprung("schau", { jahre: 10 }).jahre != null) f.push("schau -- bild trüge den Sprung zweimal (Schau und inneres Bild: +20 statt +10)");
    f.push(...require("./welt-boot.cjs").abbildSelbsttest());
    // die Pose des Entwurfs am Werk (A76a GANZ UND FREI): die Bühne des Motorrads, um 90° gedreht an (100, 5, -40) — das Auge zielt auf
    // die Mitte der Kiste, der senkrechte Bildwinkel bleibt 36° an 16:9 (contain), jede der 8 Ecken steht im Rahmen; die alte Pose
    // (Ursprung + Bühnen-Ziel, 29,1°) schnitt die Kiste; eine Bau-Kiste in der Sicht dreht das Auge, bis die Strecke frei ist; der Nerv
    // schweigt an der Pose und feuert, wenn das Auge 5 % weiter steht oder eine Ecke den Rahmen verlässt
    {
        const { werkBuehnePose: WP, werkBuehneHaelt: WH, werkImRahmen: IR } = WERKBANK_NAMEN;
        const B = { fov: 36, aspect: 1.4222, groesse: [2.13, 1.54, 0.57], kamera: { ort: [2.25, 2.12, 3.22], ziel: [-0.03, 0.73, 0.03] } };
        const E = { x: 100, y: 5, z: -40, gier: Math.PI / 2 };
        const P = WP(E, B, 16 / 9);
        const R = IR(P, 16 / 9);
        if (Math.abs(P.fov - 36) > 0.1) f.push(`der Bildwinkel der Pose enthält die Bühne nicht (${P.fov}° statt 36°)`);
        if (R.drin !== 8) f.push(`die Pose trägt ${R.drin} von 8 Ecken des Werks im Rahmen (|ndc| ${R.max})`);
        const alt = { px: 100 + 3.22, py: 5 + 2.12, pz: -40 - 2.25, lx: 100 + 0.03, ly: 5.73, lz: -40 + 0.03, fov: 29.1, punkte: P.punkte };
        const RA = IR(alt, 16 / 9);
        if (RA.drin === 8) f.push("die alte Pose (Ursprung + Bühnen-Ziel, 29,1°) trüge das Werk ganz — der Vorversuch misst nichts");
        if (WH(P, B)) f.push("der Nerv der Pose feuert an der Pose");
        const W = { ...P, px: P.lx + 1.05 * (P.px - P.lx), py: P.ly + 1.05 * (P.py - P.ly), pz: P.lz + 1.05 * (P.pz - P.lz) };
        if (!WH(W, B)) f.push("der Nerv der Pose schweigt bei 5 % Abstand");
        if (!WH({ ...P, fov: 20 }, B)) f.push("der Nerv der Pose schweigt, wenn eine Ecke den Rahmen verlässt");
        // eine Hauswand 2 × 2 m in der Sicht, 65 % des Wegs vom Werk zum Auge
        const mx = P.lx + 0.65 * (P.px - P.lx), mz = P.lz + 0.65 * (P.pz - P.lz); // prettier-ignore
        const Q = WP(E, B, 16 / 9, { bauten: [{ cx: mx, cz: mz, phi: 0.4, ex: 1, ez: 1 }] });
        if (!Q.frei || Q.dreh === 0) f.push(`ein Haus in der Sicht dreht das Auge nicht (Drehung ${Q.dreh}°, frei ${Q.frei})`);
        if (IR(Q, 16 / 9).drin !== 8) f.push("die gedrehte Pose trägt das Werk nicht ganz");
        if (WP(E, B, 16 / 9, { bauten: [{ cx: P.lx, cz: P.lz, phi: 0, ex: 5, ez: 5 }] }).dreh !== 0) f.push("die Kiste um das Werk selbst dreht das Auge");
        // A81 DER BODEN IN DER SICHT: ein Hang, der zum Auge hin steigt (0,6 m je m, wie 14 −2), hebt oder dreht das Auge über die
        // Böschung; der ebene Boden auf Höhe des Werks lässt die Pose, wie sie ist
        const { werkSpielerStand: SS, werkSpielerHaelt: SH, poseGenommen: PG, WERK_SPIELER: WS } = WERKBANK_NAMEN;
        const [hx, hz] = [P.px - P.lx, P.pz - P.lz].map((v) => v / Math.hypot(P.px - P.lx, P.pz - P.lz));
        const hang = (x, z) => 5 + Math.max(0, 0.6 * ((x - E.x) * hx + (z - E.z) * hz));
        const PH = WP(E, B, 16 / 9, { boden: hang });
        if (!PH.frei || (PH.heb === 0 && PH.dreh === 0)) f.push(`der Hang in der Sicht hebt und dreht das Auge nicht (Hebung ${PH.heb}°, Drehung ${PH.dreh}°, frei ${PH.frei})`); // prettier-ignore
        const PE = WP(E, B, 16 / 9, { boden: () => 5 });
        if (PE.heb !== 0 || PE.dreh !== 0 || Math.abs(PE.px - P.px) > 1e-9) f.push(`der ebene Boden rückt das Auge (Hebung ${PE.heb}°, Drehung ${PE.dreh}°)`); // prettier-ignore
        if (WH(PH, B)) f.push("der Nerv der Pose feuert an der gehobenen Pose");
        // A81 DER SPIELER HINTER DEM AUGE: sein Stand liegt 2,7 m hinter dem Auge, der Nerv schweigt dort und feuert am alten Stand
        // (der Fuß auf der Lage des Auges — 84,7 % Leib im Bild)
        const S = SS(P);
        if (Math.abs(Math.hypot(S.x - P.px, S.z - P.pz) - WS.hinterM) > 0.02) f.push(`der Stand liegt nicht ${WS.hinterM} m hinter dem Auge`);
        if (SH(P, [S.x, 5, S.z])) f.push("der Nerv des Stands feuert am Stand hinter dem Auge");
        if (!SH(P, [P.px, 5, P.pz])) f.push("der Nerv des Stands schweigt, wenn der Spieler unter dem Auge steht");
        if (!SH(P, [P.lx + 0.5 * (P.px - P.lx), 5, P.lz + 0.5 * (P.pz - P.lz)])) f.push("der Nerv des Stands schweigt, wenn der Spieler zwischen Auge und Werk steht"); // prettier-ignore
        const SB = SS(P, [{ cx: S.x, cz: S.z, phi: 0, ex: 1, ez: 1 }]);
        if (SB.seitGrad === 0) f.push("ein Haus am Stand rückt den Spieler nicht zur Seite");
        // A81 DIE FESTE POSE: verlangt 17,6 87,7 −2,2, genommen 12,69 97,41 −0,67 (der Fall vom 12.12.) ist ROT, dieselbe Pose still
        if (!PG([17.6, 87.7, -2.2], [12.69, 97.41, -0.67])) f.push("die umgesetzte feste Pose steht nicht ROT");
        if (PG([17.6, 87.7, -2.2], [17.6, 87.7, -2.2])) f.push("die genommene feste Pose steht ROT");
        // A77 DIE MITTE DER GEZEICHNETEN KISTE: das Netz des Motorrads (Rumpf 2,13 × 1,54 × 0,57 m) mit einem verborgenen Passagier bis
        // 2,6 m, einem Glanz-Sprite und zwei Instanz-Rädern — die Kiste nimmt nur, was gezeichnet wird; die Mitte steht bei 50 ± 8 % der
        // Höhe, die Mutante „Ziel am Fußpunkt“ (das Auge bleibt, es blickt auf e.y) trägt das Werk in die obere Hälfte, der Nerv feuert
        const { werkKiste: WK, WERK_RAHMEN: WR } = WERKBANK_NAMEN;
        const T = (x, y, z) => ({ elements: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1] });
        const kk = (a, b) => ({ boundingBox: { min: { x: a[0], y: a[1], z: a[2] }, max: { x: b[0], y: b[1], z: b[2] } } });
        const rad = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0.7, 0.33, 0, 1, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -0.7, 0.33, 0, 1];
        const netz = { visible: true, parent: { visible: true }, children: [
            { isMesh: true, visible: true, geometry: kk([-1.065, 0, -0.285], [1.065, 1.54, 0.285]), matrixWorld: T(100, 5, -40), children: [] },
            { isMesh: true, visible: false, geometry: kk([-0.3, 0.6, -0.3], [0.3, 2.6, 0.3]), matrixWorld: T(100, 5, -40), children: [] },
            { isSprite: true, visible: true, geometry: kk([-3, -3, 0], [3, 3, 0]), matrixWorld: T(101, 5.9, -40), children: [] },
            { isMesh: true, isInstancedMesh: true, visible: true, count: 2, instanceMatrix: { array: rad }, geometry: kk([-0.33, -0.33, -0.06], [0.33, 0.33, 0.06]), matrixWorld: T(100, 5, -40), children: [] },
        ] }; // prettier-ignore
        const ek = WK(netz);
        const hoch = ek ? Math.max(...ek.map((p) => p[1])) - Math.min(...ek.map((p) => p[1])) : null;
        if (!ek || Math.abs(hoch - 1.54) > 1e-6) f.push(`die Kiste des Netzes nimmt Verborgenes oder Glanz mit (Höhe ${hoch} m statt 1,54)`);
        if (WK({ ...netz, parent: { visible: false } }) !== null) f.push("die Kiste eines verborgenen Netzes ist nicht leer");
        const PK = WP(E, B, 16 / 9, { ecken: ek });
        const [RK, RM] = [IR(PK, 16 / 9), IR(WP(E, { ...B, mitte: [0.044, 0.673, 0.002] }, 16 / 9), 16 / 9)];
        const fuss = { ...PK, ly: E.y };
        const RF = IR(fuss, 16 / 9);
        if (!(Math.abs(RK.mitte - WR.mitte) <= WR.mitteBand) || RK.drin !== 8) f.push(`die Pose am Netz trägt die Mitte der Kiste bei ${RK.mitte} % (Soll ${WR.mitte} ± ${WR.mitteBand}), ${RK.drin} von 8 Ecken`); // prettier-ignore
        if (!(Math.abs(RM.mitte - WR.mitte) <= WR.mitteBand) || RM.drin !== 8) f.push(`die Pose um buehne.mitte trägt die Mitte bei ${RM.mitte} %, ${RM.drin} von 8 Ecken`);
        if (Math.abs(RF.mitte - WR.mitte) <= WR.mitteBand) f.push(`die Mutante „Ziel am Fußpunkt“ trägt die Mitte bei ${RF.mitte} % — der Vorversuch misst nichts`);
        if (WH(PK, B)) f.push(`der Nerv der Pose feuert an der Pose am Netz (${JSON.stringify(WH(PK, B))})`);
        if (!WH(fuss, B)) f.push("der Nerv der Pose schweigt an der Mutante „Ziel am Fußpunkt“");
        console.log(`SCHAU POSE AM WERK (A77): Mitte der Kiste ${RK.mitte} % der Höhe am Netz · ${RM.mitte} % um buehne.mitte · Mutante Ziel am Fußpunkt ${RF.mitte} % · Ecken ${RK.drin} von 8 · Netz-Höhe ${hoch && hoch.toFixed(2)} m (verborgen bis 2,6 m)`); // prettier-ignore
        // A77 DIE GESTALT STATT DER KISTE: ein Motorrad aus Ecken (zwei Räder Ø 0,66 m, Rahmen, Tank, Sattel, Lenker 1,1 m breit 0,7 m,
        // dazu eine Scheibe mit unsichtbarem Stoff bis 1,54 m) — die Stützen tragen keine Ecke der Kiste und nichts Unsichtbares, die Pose an
        // ihnen trägt die Gestalt bei 50 ± 8 %; die Mutante „Pose an der Kiste“ (die acht Ecken um dieselben Ecken) trägt sie tiefer, und
        // der Nerv am genommenen Bild (`werkBildMitteHaelt`) feuert dort und schweigt an der Pose der Gestalt
        const { werkBildMitteHaelt: BM } = WERKBANK_NAMEN;
        const ecke = [];
        for (const cx of [-0.7, 0.7]) for (let k = 0; k < 24; k++) for (const z of [-0.06, 0.06]) ecke.push(cx + 0.33 * Math.cos((k * Math.PI) / 12), 0.33 + 0.33 * Math.sin((k * Math.PI) / 12), z); // prettier-ignore
        for (const p of [[-0.5, 0.5, 0.1], [0.5, 0.45, 0.1], [0.1, 0.8, 0.15], [-0.25, 0.85, 0.13], [-0.75, 0.8, 0.1], [0.45, 1.1, 0.35], [0.55, 0.95, 0.06], [-1.065, 0.55, 0.08], [1.03, 0.6, 0.05]]) ecke.push(p[0], p[1], p[2], p[0], p[1], -p[2]); // prettier-ignore
        const pos = (a) => ({ attributes: { position: { count: a.length / 3, itemSize: 3, array: Float32Array.from(a) } } });
        const rad2 = { isMesh: true, visible: true, material: { visible: true }, geometry: pos(ecke), matrixWorld: T(100, 5, -40), children: [] };
        const scheibe = { isMesh: true, visible: true, material: { transparent: true, opacity: 0 }, geometry: pos([0.5, 1.54, 0.2, 0.5, 1.54, -0.2, 0.6, 1.0, 0]), matrixWorld: T(100, 5, -40), children: [] }; // prettier-ignore
        const gs = WK({ visible: true, parent: { visible: true }, children: [rad2, scheibe] });
        const gy = gs ? Math.max(...gs.map((p) => p[1])) - 5 : null;
        const kisteDrin = gs && gs.some((p) => Math.abs(p[0] - 98.935) < 1e-3 && Math.abs(p[1] - 6.1) < 1e-3 && Math.abs(Math.abs(p[2] + 40) - 0.35) < 1e-3);
        if (!gs || Math.abs(gy - 1.1) > 1e-3 || kisteDrin) f.push(`die Gestalt nimmt den unsichtbaren Stoff oder eine Ecke der Kiste (Höhe ${gy} m statt 1,1, Kistenecke ${kisteDrin})`); // prettier-ignore
        const [glo, ghi] = [Math.min, Math.max].map((mm) => [0, 1, 2].map((i) => mm(...(gs || [[0, 0, 0]]).map((p) => p[i]))));
        const kiste8 = [];
        for (const x of [glo[0], ghi[0]]) for (const y of [glo[1], 5 + 1.54]) for (const z of [glo[2], ghi[2]]) kiste8.push([x, y, z]); // die Kiste bis hier: sie zählte den unsichtbaren Stoff mit
        const [PG2, PB] = [WP(E, B, 16 / 9, { ecken: gs }), WP(E, B, 16 / 9, { ecken: kiste8 })];
        const bild = (p) => { const d = Math.hypot(p.lx - p.px, p.ly - p.py, p.lz - p.pz); return BM([p.px, p.py, p.pz], [(p.lx - p.px) / d, (p.ly - p.py) / d, (p.lz - p.pz) / d], p.fov, 16 / 9, gs || []); }; // prettier-ignore — das Bild zeigt immer die Gestalt
        const [bG, bB, bF] = [bild(PG2), bild(PB), bild({ ...PG2, ly: E.y })];
        if (!bG || bG.riss) f.push(`der Nerv am Bild feuert an der Pose der Gestalt (Mitte ${bG && bG.rahmen.mitte} %)`);
        if (!bB || !(bB.rahmen.mitte - bG.rahmen.mitte >= 4)) f.push(`die Pose der Kiste trägt die Gestalt nicht tiefer als die der Gestalt (${bB && bB.rahmen.mitte} ↔ ${bG && bG.rahmen.mitte} %)`); // prettier-ignore
        if (!bF || !bF.riss) f.push(`der Nerv am Bild schweigt an der Mutante „Ziel am Fußpunkt“ (Mitte der Gestalt ${bF && bF.rahmen.mitte} %)`);
        console.log(`SCHAU GESTALT AM WERK (A77): ${gs ? gs.length : 0} Stützen, Höhe ${gy && gy.toFixed(2)} m (Scheibe unsichtbar bis 1,54 m) · Mitte der Gestalt an der Pose der Gestalt ${bG && bG.rahmen.mitte} % · an der Pose der Kiste ${bB && bB.rahmen.mitte} % (Soll ${WR.mitte} ± ${WR.mitteBand})`); // prettier-ignore
    }
    // die Sichtung reist als Text in die Seite: jede ihrer Bindungen wird dort eine Funktion (werk 33)
    {
        const w = {};
        new Function("window", require("./lebewesen.cjs").LEBEWESEN_INSTALL)(w);
        const fehlt = ["__lebewesen", "__lebewesenPose", "__sichtungSchatten", "__sichtungTeilen", "__sichtungKern", "__sichtungBlock", "__sichtungUrteil", "__sichtungAbnahme", "__sichtung"].filter((n) => typeof w[n] !== "function"); // prettier-ignore
        if (fehlt.length) f.push(`die Sichtung trägt in der Seite keine Funktion ${fehlt.join(", ")}`);
        else if (w.__sichtungUrteil([], 1280, 720, "tier reh").soll !== 200 || w.__sichtungUrteil([], 1280, 720, null).block !== 8) f.push("das Urteil der Sichtung in der Seite kennt sein Maß nicht");
    }
    // das Plateau: leer trägt sofort, ein fallendes Offenes wartet, ein stehendes trägt nach ruheMs, ein neues Minimum stellt die Uhr neu
    const m = {};
    if (SCHAU_RUHT(m, { boden: 0, bauten: 5 }, 0, 8000).join() !== "bauten") f.push("leere Stufe wartet oder volle trägt sofort");
    if (SCHAU_RUHT(m, { boden: 0, bauten: 3 }, 5000, 8000).join() !== "bauten") f.push("fallendes Offenes trägt zu früh");
    if (SCHAU_RUHT(m, { boden: 0, bauten: 4 }, 12000, 8000).join() !== "bauten") f.push("ohne neues Minimum vor ruheMs getragen");
    if (SCHAU_RUHT(m, { boden: 0, bauten: 3 }, 13001, 8000).length) f.push("Plateau 8 s ohne neues Minimum wartet weiter");
    if (SCHAU_RUHT(m, { boden: 2, bauten: 3 }, 13002, 8000).join() !== "boden") f.push("eine wieder geöffnete Stufe (boden 0 → 2) trägt ohne neue Ruhe"); // prettier-ignore
    // ein steigendes Offenes (der Ring nach dem Sprung) ist keine Ruhe: 5 → 30 → 60 in 9 s trägt nicht nach 9,5 s (Akt 580 an Nami)
    const s = {};
    for (const [t, n] of [[0, 5], [4000, 30], [9000, 60]]) SCHAU_RUHT(s, { boden: n }, t, 8000);
    if (SCHAU_RUHT(s, { boden: 60 }, 9500, 8000).join() !== "boden") f.push("ein steigendes Offenes trägt nach 9,5 s wie ein Plateau");
    // (platz3 A162) die Ruhe liegt unter dem Deckel: an der Reise (Deckel `WEGE_BAND.warteS`) trägt ein stehender Rest vor dem Deckel,
    // die Schau mit 90 s behält 8 s — die MUTANTE Ruhe = Deckel ließe das Plateau tot und jede Reise den ganzen Deckel warten
    const reiseMs = 1000 * require("./tuer-wege.cjs").WEGE_BAND.warteS, ruhe = WERKBANK_NAMEN.schauRuheMs(reiseMs); // prettier-ignore
    const p = {};
    SCHAU_RUHT(p, { bauten: 73 }, 0, ruhe);
    if (!(ruhe < reiseMs) || SCHAU_RUHT(p, { bauten: 73 }, ruhe + 1, ruhe).length) f.push(`die Ruhe ${ruhe} ms trägt an der Reise (Deckel ${reiseMs} ms) nicht vor dem Deckel — das Plateau ist tot`); // prettier-ignore
    if (WERKBANK_NAMEN.schauRuheMs(90000) !== 8000) f.push("die Schau mit Deckel 90 s ruht nicht mehr 8 s");
    // der Ort: die beiden Bilder vom 6.12. 18:06/18:13 (Auge −20,6 −3,0, Blick nach −z, der Wagen 6 m hinter ihm) fallen; am Ding mit Blick nicht
    const w = schauOrt({ auge: [-20.6, 91.2, -3], vorn: [0, 0, -1], ziel: [-20.6, 90, 3], grenzeM: 30 });
    if (!w.wurf || !(w.blickGrad > 150)) f.push(`der Wagen hinter dem Auge ist kein Wurf: ${JSON.stringify(w)}`);
    const g = schauOrt({ auge: [-20.6, 91.2, -3], vorn: [0, -0.19, 0.98], ziel: [-20.6, 90, 3], grenzeM: 30 });
    if (g.wurf) f.push(`der Blick auf den Wagen fällt: ${g.wurf}`);
    if (!schauOrt({ auge: [-20.6, 91, -3], vorn: null, ziel: [-54, 0, -181], grenzeM: 30 }).wurf) f.push("das Auge 181 m neben dem Ort ist kein Wurf");
    if (schauOrt({ auge: [-54, 91, -181], vorn: null, ziel: [-54, 0, -181], grenzeM: 30 }).wurf) f.push("das Auge am Ort fällt");
    const z = schauGlieder({ hin: { umstellenS: 3, wartS: 12.1 }, innenWeg: "bild", innenS: 6.2, zurueck: { umstellenS: 2.3, wartS: 8.4 }, schauS: 32 });
    if (z !== "hin 3 · warten 12.1 · bild 6.2 · zurück 2.3 · warten 8.4 = 32 s") f.push(`die Glieder lesen sich nicht: ${z}`);
    // der Halter je Stufe (ankunft1): die Stufe wald nennt ihren Term mit Sekunde und Halter; ohne `halter` keine Zeile (die Mutante:
    // eine Antwort ohne Halter darf keine erfundene Zeile tragen)
    const h = schauHalter({ ankunft: { halter: { wald: { term: "pflanzung", s: 20.2, max: 73, halter: "Plan 41 Zellen im Blick" } } } });
    if (h.join() !== "hielt wald: pflanzung bis 20.2 s (max 73) — Plan 41 Zellen im Blick") f.push(`der Halter liest sich nicht: ${h.join()}`);
    if (schauHalter({ ankunft: { stufen: { wald: 3 } } }).length || schauHalter(null).length) f.push("ohne Halter steht eine Halter-Zeile");
    // das Gedächtnis der Ankünfte (ankunft2): der Halt nennt Ort, Art, Frist und je Buch seine Zahlen samt MB; eine abgelöste Ankunft
    // heißt abgelöst, nie „steht“ (die Mutante: eine Uhr, die ein Tausch ablöste, darf nicht als stehend gelesen werden)
    const ge = ankunftGedaechtnis({ gehalten: { ort: [-54, -181], art: "sprung", restS: 97.5, je: { "gelaende-chunks": { chunks: 24, mb: 31.2 }, "vegetation-streu": { regionen: 6, plaetze: 900, mb: 0.1 } }, mb: 31.3 }, letzte: [{ art: "tausch", was: "stamm/x.js", um: "2026-12-07T06:59:00.000Z", ort: [-54, -181], steht: null, abgeloest: 3.2, hielt: { wald: "streu 3.1 s" } }] }); // prettier-ignore
    if (ge[0] !== "hält -54 -181 (sprung, noch 97.5 s): gelaende-chunks 24 chunks 31.2 MB · vegetation-streu 6 regionen 900 plaetze 0.1 MB = 31.3 MB") f.push(`der Halt liest sich nicht: ${ge[0]}`); // prettier-ignore
    if (ge[1] !== "davor tausch stamm/x.js 06:59:00 an -54 -181: abgelöst nach 3.2 s · hielt wald streu 3.1 s") f.push(`die abgelöste Ankunft liest sich nicht: ${ge[1]}`); // prettier-ignore
    if (ankunftGedaechtnis({ stufen: {} }).length || ankunftGedaechtnis(null).length) f.push("ohne Halt und Gedächtnis steht eine Zeile");
    // der Verlauf der Glieder (ankunft3): ein Glied liest sich mit seinen Proben, die letzte bleibt; ein Term ohne Glied (die Mutante:
    // `pflanzung` selbst) trägt keine Zeile, 30 Proben werden höchstens 10
    const v = schauVerlauf({ ankunft: { verlauf: { pflanzung: [[0, 5]], "pflanzung.gesetzt": [[4, 940], [10, 600], [22, 0]] } } });
    if (v.join("|") !== "pflanzung.gesetzt 940 @4 · 600 @10 · 0 @22") f.push(`der Verlauf liest sich nicht: ${v.join("|")}`);
    const v30 = schauVerlauf({ ankunft: { verlauf: { "pflanzung.plan": Array.from({ length: 30 }, (_, i) => [i, 30 - i]) } } });
    if (!v30[0] || v30[0].split(" · ").length !== 10 || !v30[0].endsWith("1 @29")) f.push(`30 Proben lesen sich nicht als 10 mit der letzten: ${v30[0]}`); // prettier-ignore
    // das Heim nach der Reise (ankunft7): gehalten ↔ neu gebaut und die höchste Lesung des Speichers mit ihrem Glied; die Mutante —
    // ein Halt ohne Heim-Bild — darf nie „gehalten“ lesen
    const hz = schauHeim({ heimHalt: { r: 216, bauten: { vorher: 40, gehalten: 38, neu: 2 }, leiber: { vorher: 25, jetzt: 24, gehalten: 22 } }, hin: { speicher: { vorMb: 1500, nachMb: 2100 } }, zurueck: { speicher: { vorMb: 2100, nachMb: 1700 } } }); // prettier-ignore
    if (hz !== "Heim gehalten 38 von 40 Bauten · neu gebaut 2 · Leiber 25 → 24 (gehalten 22) im Ring 216 m · Speicher höchstens 2100 MB (hin)") f.push(`das Heim liest sich nicht: ${hz}`); // prettier-ignore
    if (/gehalten \d/.test(schauHeim({ heimHalt: { fehlt: "ohne Bild" } })) || /gehalten \d/.test(schauHeim({}))) f.push("ein Halt ohne Heim-Bild liest sich als gehalten");
    return f;
}
// DAS BILD VOR DEM TAUSCH (`--vorher <bild.png>`, abnahme-urteil `himmelUrteil`): sein oberes Drittel, gegen das der Schuss urteilt —
// gelesen hier, wo die Datei liegt; eine fehlende Datei bricht laut, bevor die Tür etwas tut
const vorherHimmel = (f) => {
    if (!f) return null;
    const datei = path.resolve(String(f).replace(/\.abnahme\.json$/i, ".png"));
    if (!fs.existsSync(datei)) throw new Absage(`--vorher ${f}: kein Bild an ${datei} — die Welt bleibt unberührt`);
    const px = AU.pngLesen(fs.readFileSync(datei));
    return { datei, oben: AU.drittelLuma(px.u8, px.W, px.H)[0] };
};
// DIE STUNDE DES BLICKS (werk21): `--uhr <h>` ist die Stunde 0–24 (`--uhr 12`, `--uhr 22,5`); ein Wert ≤ 1 bleibt der Bruch des Tags, wie
// `bild --uhr 0,755` ihn seit w4-himmel-uhr schreibt (die Bühne) — die Tür stellt die Welt-Uhr im Akt auf sie und danach zurück (`UHR_WEG`)
// DIE JAHRESZEIT DES BLICKS (reise1): `--saison <wort>` — ein Wort der Welt (frühling · frühsommer · sommer · herbst · winter), dieselbe
// Eingabe des Akts wie die Stunde an jedem lesenden Weg (`UHR_WEG`), zurück mit ihr
const saisonWort = (v = opt("--saison")) => (v == null || v === true || v === "" ? null : String(v));
// `--stunde <h>` ist dasselbe Wort (Koordinator 15.12., A139: „der Sprung der Uhr LANDET auf dieser Stunde“ — `bild … --jahre 10 --stunde 0.5`)
const stundeWort = (v = opt("--uhr") ?? opt("--stunde")) => {
    if (v == null || v === true || v === "") return null;
    const x = Number(String(v).replace(",", "."));
    if (!Number.isFinite(x) || x < 0 || x > 24) throw new Absage(`--uhr/--stunde ${v}: die Stunde gilt von 0 bis 24`);
    return x <= 1 ? +(x * 24).toFixed(4) : x;
};
// DER SPRUNG DER WELT-UHR (A134, Koordinator 14.12.: „die Welt-Uhr springt nicht um TAGE und JAHRE“): `--tage n` · `--jahre n` rückt
// die EINE Welt-Uhr (`_weltUhrNimm`, stamm/dirigent-takt.js) im Akt um n Tage oder Spieljahre vor — die Stunde bleibt, das erste Bild
// ist die Welt dort als Funktion von t; nach dem Akt steht die Uhr, wo sie ohne ihn stünde (`UHR_WEG`, strom-wache `uhrZurueck`) → {} | { tage, jahre }
const sprungWort = () => {
    const o = {};
    for (const k of ["tage", "jahre"]) {
        const v = opt(`--${k}`);
        if (v == null || v === true || v === "") continue;
        const x = Number(String(v).replace(",", "."));
        if (!Number.isFinite(x) || x <= 0 || x > 1000) throw new Absage(`--${k} ${v}: der Sprung gilt vorwärts, über 0 bis 1000`);
        o[k] = x;
    }
    return o;
};
const stundeZeile = (o) => o && o.stunde && o.stunde.zeile && console.log(o.stunde.zeile);
// DER SPRUNG IM BILD-GRIFF (platz7 A139, Koordinator 15.12.: „Griffe für ein Bild nach Zeitsprung 3 → 1“): die Tür springt die Uhr an /bild
// schon (`UHR_WEG`, werkbank-starte `uhrHin`), der Griff verschluckte `--tage`/`--jahre` — `bild|probe -- bild … --jahre 10` reist jetzt bis
// zur Tür; nur in `schau -- bild` trägt die Schau den Sprung auf ihrem Akt, das innere Bild (`imAktRuf`) spränge ein zweites Mal (+20)
const bildSprung = (befehl, sprung) => (befehl === "schau" ? {} : sprung);
const bildLast = (a) => ({
        ...bildSprung(argv[0], sprungWort()),
        vorher: vorherHimmel(opt("--vorher")),
        px: a[0],
        // (platz6 A134) das Höhen-Wort der Tür auf JEDEM Weg zum Bild: `boden+5` → `+5` (blick-befehl hoeheWort)
        py: WERKBANK_NAMEN.hoeheWort(a[1]),
        pz: a[2],
        lx: a[3],
        ly: WERKBANK_NAMEN.hoeheWort(a[4]),
        lz: a[5],
        datei: opt("--datei"),
        uhr: stundeWort() == null ? null : stundeWort() / 24,
        stunde: stundeWort(),
        // (A139) `--entwurf <g>`: die Stunde aus der Sonne seiner Bühne — die Tür rechnet sie (`integriereStunde`), die Stunde des Rufs geht vor
        stundeEntwurf: opt("--entwurf") == null || opt("--entwurf") === true ? undefined : String(opt("--entwurf")),
        saison: saisonWort(),
        wetter: opt("--wetter"),
        w: Number(opt("--w", 640)),
        h: Number(opt("--h", 360)),
        ziel: opt("--ziel"),
        wahl: opt("--wahl"),
        klasse: opt("--klasse"),
        arten: argv.includes("--arten") || undefined,
        ort: opt("--ort"),
        spieler: argv.includes("--spieler"),
        abstand: argv.includes("--abstand"),
        kanten: opt("--kanten") ? opt("--kanten").split(",").map(Number) : null,
        gesicht: opt("--gesicht"),
        arm: opt("--arm"),
        ist: opt("--ist"),
        fov: opt("--fov"),
        fuss: opt("--fuss"),
        zeit: opt("--zeit") && Number(opt("--zeit")),
        bewegung: opt("--bewegung"),
        regler: opt("--regler"),
        // die Folge (`--folge "<Rumpf wie lies>" [--seitlich m] [--hoehe m]`): die Pose aus dem Ziel im Akt des Bilds
        folge: opt("--folge"),
        seitlich: opt("--seitlich"),
        hoehe: opt("--hoehe"),
    });
// DER LOOP GEHT MIT DEM HALTER (rein, fluss 30, Leser `tuerAus`): verlässt der HALTER die Welt — gleich wie: Ende, Frist, verwaist —,
// läuft der Loop der lebenden Welt wieder; ein zweiter Ruf für denselben Akt (er hält nicht mehr) gibt nichts, er träfe den Nächsten
const loopGabe = (lebt, akt, halter) => !!lebt && !!akt && halter === akt;
// DER SPEICHER MIT NAMEN (rein, fluss 30; Koordinator 6.12.: „Speicher 3 100 MB in 9 Isolaten“ nannte keinen Faden — wer wuchs, blieb
// ungesagt): je Isolat sein Name — die Seite, jeder Faden nach seiner Datei (ohne ?v=), ein Faden aus einem Blob nach `self.name`,
// gleiche Namen gezählt (`gelaende-worker.js #2`). Band: Chrome DevTools Memory → „JavaScript VM instance“ nennt je Isolat Ziel und Heap
const fadenNamen = (urls, selbst = []) => {
    const schon = new Map();
    return urls.map((u, i) => {
        const roh = /^blob:/.test(String(u || "")) ? selbst[i] || "blob" : String(u || "").split(/[?#]/)[0].split("/").pop() || selbst[i] || "faden"; // prettier-ignore
        const k = (schon.get(roh) || 0) + 1;
        schon.set(roh, k);
        return k > 1 ? `${roh} #${k}` : roh;
    });
};
// die Bücher eines Zuwachses (rein, takt 11; Leser die Zeile des Akts und `/akt` speicher.je): Map Buch → Zahl (geteilt durch `teiler`
// in MB) → „gelaende-core +8 · bild-hoehle -3“, die drei größten ab 1 MB
const buchZeile = (m, teiler = 1) =>
    [...m]
        .map(([b, x]) => [b, x / teiler])
        .filter(([, x]) => Math.abs(x) >= 1)
        .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
        .slice(0, 3)
        .map(([b, x]) => `${b} ${x >= 0 ? "+" : ""}${Math.round(x)}`)
        .join(" · ");
// die Karte Name → Buch für die Rahmen eines heiß getauschten Buchs (ein Blob trägt keine Datei; takt 11, Leser `heapBuecher`): die
// Glieder des Stamms aus seiner Modul-Karte (`_buchKarteLaden`, dieselbe Quelle wie die Uhr der Bücher), die Funktionen jedes Kerns
// aus seinen Dateien (cores.manifest.json) — einmal je Prozess gelesen; ein Name zweier Bücher bleibt beim ersten
WERKBANK_NAMEN.BUCH_NAMEN = null;
const buchNamen = () => {
    if (WERKBANK_NAMEN.BUCH_NAMEN) return WERKBANK_NAMEN.BUCH_NAMEN;
    const K = new Map();
    try {
        for (const [modul, namen] of Object.entries(jsonLesen(path.join(root, "spec", "stamm", "modul-karte.json")).module))
            for (const n of namen) if (!n.startsWith("AnazhRealm.") && !K.has(n)) K.set(n, modul.toLowerCase().replace("/", "-"));
        for (const z of jsonLesen(path.join(root, "cores.manifest.json")))
            for (const d of z.scripts || [])
                for (const m of fs.readFileSync(path.join(root, d), "utf8").matchAll(/\bfunction\s+([A-Za-z_$][\w$]*)\s*\(/g))
                    if (!K.has(m[1])) K.set(m[1], path.basename(d, ".js"));
    } catch (e) {
        console.log(`[tür] die Karte der Bücher für die Stichprobe fehlt zum Teil (${fehlerText(e).split("\n")[0]}) — ein Blob ohne Namen heißt „blob“`); // prettier-ignore
    }
    return (WERKBANK_NAMEN.BUCH_NAMEN = K);
};
// die Falte eines Tauschs (rein): die Lesungen von vor dem ersten Griff bis nach dem ersten Takt → { vorMb, spitzeMb, nachMb, lesungen,
// isolate (die letzte Lesung, je Name, die größten zuerst) } — der Zuwachs eines Tauschs steht in SEINER Antwort, nicht im nächsten Akt
// DIE ZEILE JEDES TAUSCHS (takt 12, `zeile`; Leser: die Antwort des Machers und die Zeile der Folge an jedem Gerät): was die Naht vorher
// hergab (`abschied` { vorMb, nachMb, ms }, `tauschAbschied`), der Stand danach, die Spitze und die Isolate, die sie trugen (`hub`: je
// Isolat sein höchster Stand über seiner ersten Lesung, ab SPEICHER_HUB_MB, die größten zuerst), der Stand nach dem ersten Takt
const SPEICHER_HUB_MB = 20;
// HEAP JE TAUSCH (A63, platz3; Koordinator 14.12.: OMEN 1 028 → 2 477 MB, FPS 35 → 13 in 13 min — die stehende Welt gab nicht frei,
// was ein Tausch ersetzte): gemessen 14.12. an :4851, gelaende-core hin und zurück — vor dem Griff gesammelt 965, Spitze 1 815 MB
// (seite +98, voxel +91, fern-3 +81), vor dem nächsten Griff gesammelt 794 MB: kein Halter hält das alte Buch, der Hub ist Müll, der
// bis zum NÄCHSTEN Tausch stand. Chromium 2015 (blog „smarter garbage collection“): V8 gibt im Leerlauf erst nach Minuten her (Gmail
// 2,5 min → bis −45 %), ein Faden, der nach `kern-neu` ruht, nie. Die Naht, an der das Alte geht, ist das Ende DESSELBEN Tauschs: dort
// sammelt die Tür (`gesammelt`), und was bleibt, ist der Heap je Tausch — robust gegen die Welt, die daneben lebt: der Median der
// Fäden (jeder lud dasselbe Buch) × ihre Zahl; ein Buch, dessen alte Fassung ein Gedächtnis hält, hebt JEDEN Faden. Soll ≤ 5 MB.
const SPEICHER_JE_TAUSCH_MB = 5;
const heapJeTausch = (vor, nach) => {
    const v = new Map(((vor && vor.isolate) || []).filter((x) => Number.isFinite(x.mb)).map((x) => [x.name, x.mb]));
    const d = ((nach && nach.isolate) || []).filter((x) => x.name !== "seite" && Number.isFinite(x.mb) && v.has(x.name)).map((x) => x.mb - v.get(x.name)); // prettier-ignore
    if (!d.length) return null;
    d.sort((a, b) => a - b);
    const m = d.length % 2 ? d[(d.length - 1) / 2] : (d[d.length / 2 - 1] + d[d.length / 2]) / 2;
    return Math.round(m * d.length * 10) / 10;
};
// DER NERV DES TAUSCHS, DER NICHT HERGIBT (rein): still, solange der Heap je Tausch im Soll steht; reißt er, nennt er Wert, Schwelle,
// Quelle und den Akt als Täter → Text | null
const heapJeTauschNerv = (F, wer) =>
    F && Number.isFinite(F.jeTauschMb) && F.jeTauschMb > SPEICHER_JE_TAUSCH_MB
        ? `NERV HEAP JE TAUSCH: ${wer} ließ nach dem Collector ${F.jeTauschMb} MB stehen (Median der Fäden × ${F.faeden}; gesammelt ${F.vorMb} → ${F.gesammeltMb} MB) — Schwelle ${SPEICHER_JE_TAUSCH_MB} MB (A63; Chromium 2015: ein ruhender Faden gibt nie her) — ein Gedächtnis hält die alte Fassung` // prettier-ignore
        : null;
// DIE SEITE JE TAUSCH (A148, platz5): `heapJeTausch` liest nur die Fäden, die Seite trug den Hub vor dem Collector gegen die Lesung
// danach (Müll, kein Halter). Was ein Tausch der Seite liegen lässt, ist die Seite nach dem Collector gegen die Seite nach dem Collector
// des VORIGEN Tauschs, in den Einheiten der Grenze: belegt = V8-Heap, gehalten = + Puffer außerhalb. Gemessen 15.12. OMEN :4851, je
// Tausch nach dem Collector −35 … +13 MB (studio-bruecke ×2, bild-schatten, bild-tiefe-Paar) — das Rauschen der lebenden Welt; Chromium
// memory_info.cc (2024): usedJSHeapSize = used_heap_size + external_memory, die Grenze heap_size_limit zählt nur den Heap
const SEITE_JE_TAUSCH_MB = 50;
const seiteJeTausch = (G) => {
    const [n, v] = [G && G.seite, G && G.seiteVorher];
    if (!n || !v || !Number.isFinite(n.gehaltenMb) || !Number.isFinite(v.gehaltenMb)) return null;
    return { belegtMb: Math.round(n.belegtMb - v.belegtMb), gehaltenMb: Math.round(n.gehaltenMb - v.gehaltenMb) };
};
// DER NERV DER SEITE (rein): still im Rauschen, reißt er, nennt er die Seite vorher → jetzt, die Schwelle und den Akt als Täter
const seiteJeTauschNerv = (F, wer) =>
    F && F.seiteJe && F.seiteJe.gehaltenMb > SEITE_JE_TAUSCH_MB
        ? `NERV SEITE JE TAUSCH: ${wer} ließ der Seite nach dem Collector +${F.seiteJe.gehaltenMb} MB (belegt +${F.seiteJe.belegtMb}; gehalten ${F.seiteGehaltenMb - F.seiteJe.gehaltenMb} → ${F.seiteGehaltenMb} MB) — Schwelle ${SEITE_JE_TAUSCH_MB} MB über dem Rauschen (A148; Chromium memory_info.cc) — ein Gedächtnis hält die alte Fassung` // prettier-ignore
        : null;
const speicherFalte = (L, abschied = null, gesammelt = null) => {
    const l = (L || []).filter((x) => x && Number.isFinite(x.mb));
    if (!l.length) return null;
    const r = (x) => Math.round(x);
    const erst = new Map((l[0].isolate || []).map((x) => [x.name, x.mb || 0]));
    const hoch = new Map();
    for (const x of l) for (const i of x.isolate || []) if (Number.isFinite(i.mb)) hoch.set(i.name, Math.max(hoch.get(i.name) ?? -Infinity, i.mb)); // prettier-ignore
    const hub = [...hoch].map(([name, m]) => ({ name, mb: r(m - (erst.get(name) || 0)) })).filter((x) => x.mb >= SPEICHER_HUB_MB).sort((a, b) => b.mb - a.mb).slice(0, 4); // prettier-ignore
    const F = { vorMb: r(l[0].mb), spitzeMb: r(Math.max(...l.map((x) => x.mb))), nachMb: r(l[l.length - 1].mb), lesungen: l.length, isolate: (l[l.length - 1].isolate || []).map((x) => ({ name: x.name, mb: x.mb == null ? null : r(x.mb) })).sort((a, b) => (b.mb ?? -1) - (a.mb ?? -1)), hub }; // prettier-ignore
    if (abschied) F.abschied = abschied;
    const G = gesammelt && Number.isFinite(gesammelt.mb) ? gesammelt : null;
    if (G) {
        F.gesammeltMb = r(G.mb);
        F.sammelMs = G.ms;
        F.jeTauschMb = heapJeTausch(l[0], G);
        F.faeden = (G.isolate || []).filter((x) => x.name !== "seite").length;
        if (G.seite && Number.isFinite(G.seite.gehaltenMb)) [F.seiteBelegtMb, F.seiteGehaltenMb, F.seiteJe] = [r(G.seite.belegtMb), r(G.seite.gehaltenMb), seiteJeTausch(G)]; // prettier-ignore
    }
    const vz = (x) => (x > 0 ? "+" : "") + x;
    const seite = F.seiteGehaltenMb == null ? "" : ` · Seite nach dem Collector belegt ${F.seiteBelegtMb} · gehalten ${F.seiteGehaltenMb} MB${F.seiteJe ? ` (${vz(F.seiteJe.gehaltenMb)} seit dem vorigen Tausch, Soll ≤ ${SEITE_JE_TAUSCH_MB})` : ""}`; // prettier-ignore
    F.zeile = `Speicher ${abschied ? `${abschied.vorMb} → hergegeben ${abschied.vorMb - abschied.nachMb} in ${abschied.ms} ms → ` : ""}${F.vorMb} → Spitze ${F.spitzeMb}${hub.length ? ` (${hub.map((x) => `${x.name} +${x.mb}`).join(", ")})` : ""} → ${F.nachMb} MB${G ? ` → gesammelt in ${G.ms} ms → ${F.gesammeltMb} MB · Heap je Tausch ${F.jeTauschMb == null ? "ungemessen" : (F.jeTauschMb > 0 ? "+" : "") + F.jeTauschMb + " MB"} (Soll ≤ ${SPEICHER_JE_TAUSCH_MB})${seite}` : ""}`; // prettier-ignore
    return F;
};
// DIE REISE DES SPEICHERS (rein, takt 7, Leser `/umstellen` und `/akt` speicher.orte): `vor` und `nach` die gehaltenen Lesungen
// ({ mb, isolate }) am verlassenen und am neuen Ort, `orte` die Ankünfte davor (die jüngste zuletzt) → { von, ort, vorMb, nachMb,
// entfaltetMb (was die Isolate zulegten), zurueckMb (was sie fallen ließen), faeden (die größten Änderungen je Isolat), rueckkehr
// (war der Ort schon da: seine erste Ankunft ↔ jetzt, `restMb` was die Reise dazwischen liegen ließ) }. Band: eine Streaming-Welt
// hält, was der Schirm braucht — zurück am selben Ort trägt sie denselben Speicher (der Rest ist 0 ± dem Rauschen des Collectors)
// DER ORT IST SEINE LAGE (takt 8; Meister 6.12. 14:01: die Rückkehr zum Markt nannte `rueckkehr: null`): eine freie Stelle heißt nach
// ihren gerundeten Metern („-54 -181“), der Abschied nach dem Ort des Spielers — dieselbe Stelle, um einen Schritt gewandert, ist
// derselbe Ort, solange sie binnen ORT_GLEICH_M liegt (ein Chunk); ein Ort der Spec heißt nach seiner id
const ORT_GLEICH_M = 32;
const ortGleich = (a, b) => {
    if (a === b) return true;
    const xz = (s) => (/^(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)$/.exec(String(s || "")) || []).slice(1).map(Number);
    const [p, q] = [xz(a), xz(b)];
    return p.length === 2 && q.length === 2 && Math.hypot(p[0] - q[0], p[1] - q[1]) <= ORT_GLEICH_M;
};
// die Lesung der Seite für den Halter (`speicherGehalten`, im Browser): die Herkunft der Seite (`performance.timeOrigin` — jede Ladung
// eine neue) und die GPU je Art in Bytes aus r184 `renderer.info.memory` (die Ziele zählt r184 unter den Texturen)
const SPEICHER_SEITE = () => {
    const R = window.anazhRealm && window.anazhRealm.state && window.anazhRealm.state.renderer;
    const M = R && R.info && R.info.memory;
    const gpu = M && Number.isFinite(M.total) ? { texturen: M.texturesSize || 0, puffer: (M.attributesSize || 0) + (M.indexAttributesSize || 0), speicher: (M.storageAttributesSize || 0) + (M.indirectStorageAttributesSize || 0) + (M.readbackBuffersSize || 0), programme: M.programsSize || 0 } : null; // prettier-ignore
    return { herkunft: Math.round(performance.timeOrigin), gpu };
};
// der Stand eines Orts (rein): je Isolat, je Buch (Map Buch → Bytes) und je GPU-Art in MB auf ein Zehntel, dazu die Herkunft der Seite
const speicherStand = (L) => {
    if (!L || !Number.isFinite(L.mb)) return null;
    const z = (x) => Math.round(x * 10) / 10;
    const isolate = Object.fromEntries((L.isolate || []).filter((x) => Number.isFinite(x.mb)).map((x) => [x.name, z(x.mb)]));
    const buecher = L.buecher ? Object.fromEntries([...L.buecher].map(([b, x]) => [b, z(x / 1048576)]).filter(([, x]) => Math.abs(x) >= 0.1)) : null; // prettier-ignore
    const gpu = L.gpu ? Object.fromEntries(Object.entries(L.gpu).map(([k, x]) => [k, z(x / 1048576)])) : null;
    // die Stellen ab 1 MB, höchstens SPEICHER_STELLEN (die Stichprobe zählt in Schritten von 4 MiB — eine kleinere Stelle ist Rauschen)
    const stellen = L.stellen ? Object.fromEntries([...L.stellen].map(([k, x]) => [k, z(x / 1048576)]).filter(([, x]) => x >= 1).sort((a, b) => b[1] - a[1]).slice(0, SPEICHER_STELLEN)) : null; // prettier-ignore
    return { herkunft: L.herkunft ?? null, stich: L.stich ?? null, isolate, buecher, gpu, stellen };
};
const SPEICHER_STELLEN = 80;
// WER DEN REST HÄLT (rein, fluss 52): der Stand beim ersten Mal ↔ jetzt → je Isolat (der Haufen), je Buch und je GPU-Art die Änderung
// in MB (die größten Halter zuerst, ab 1 MB), die Summen und die Zeile „Haufen +536 (feld +300 · seite +200) · Bücher gelaende-chunks
// +250 · … · GPU +120 (texturen +100)“ — ein Buch, das beim Abschied nicht losließ, steht dort beim Namen
const SPEICHER_HALTER_MB = 1;
const speicherHalter = (a, b) => {
    if (!a || !b) return null;
    const diff = (x, y) =>
        [...new Set([...Object.keys(x), ...Object.keys(y)])]
            .map((k) => ({ name: k, mb: Math.round((y[k] || 0) - (x[k] || 0)) }))
            .filter((v) => Math.abs(v.mb) >= SPEICHER_HALTER_MB)
            .sort((p, q) => q.mb - p.mb || p.name.localeCompare(q.name));
    const summe = (l) => l.reduce((s, v) => s + v.mb, 0);
    const haufen = diff(a.isolate || {}, b.isolate || {});
    // Bücher und Stellen nur aus DERSELBEN Stichprobe (`stich`, der Prozess der Tür — jede Tür beginnt sie neu)
    const gleich = (a.stich ?? null) === (b.stich ?? null);
    const buecher = gleich && a.buecher && b.buecher ? diff(a.buecher, b.buecher) : null;
    const stellen = gleich && a.stellen && b.stellen ? diff(a.stellen, b.stellen) : null;
    const gpu = a.gpu && b.gpu ? diff(a.gpu, b.gpu) : null;
    const gpuMb = a.gpu && b.gpu ? Math.round(Object.values(b.gpu).reduce((s, x) => s + x, 0) - Object.values(a.gpu).reduce((s, x) => s + x, 0)) : null; // prettier-ignore
    const vz = (x) => `${x >= 0 ? "+" : ""}${x}`;
    const drei = (l) => l.filter((v) => v.mb > 0).slice(0, 3).map((v) => `${v.name} ${vz(v.mb)}`).join(" · ");
    const zeile = [
        `Haufen ${vz(summe(haufen))}${drei(haufen) ? ` (${drei(haufen)})` : ""}`,
        buecher ? (drei(buecher) ? `Bücher ${drei(buecher)}` : "kein Buch hält") : gleich ? "Bücher ungelesen" : "Bücher aus einer früheren Tür (die nächste Rückkehr nennt sie)", // prettier-ignore
        ...(stellen && drei(stellen) ? [`Stellen ${drei(stellen)}`] : []),
        gpuMb == null ? "GPU ungelesen" : `GPU ${vz(gpuMb)}${drei(gpu) ? ` (${drei(gpu)})` : ""}`,
    ].join(" · ");
    return { haufen: haufen.slice(0, 6), buecher: buecher && buecher.slice(0, 6), stellen: stellen && stellen.slice(0, 6), gpuMb, gpu, zeile }; // prettier-ignore
};
const speicherReise = (vor, nach, von, ort, orte = []) => {
    if (!vor || !nach || !Number.isFinite(vor.mb) || !Number.isFinite(nach.mb)) return null;
    const r = (x) => Math.round(x);
    const je = new Map();
    for (const x of vor.isolate || []) je.set(x.name, { name: x.name, vor: x.mb || 0, nach: 0 });
    for (const x of nach.isolate || []) (je.get(x.name) || je.set(x.name, { name: x.name, vor: 0, nach: 0 }).get(x.name)).nach = x.mb || 0; // prettier-ignore
    const d = [...je.values()].map((x) => ({ name: x.name, vorMb: r(x.vor), nachMb: r(x.nach), d: x.nach - x.vor }));
    const stand = speicherStand(nach);
    // der Stand des Orts beim ersten Mal: seine Ankunft, sonst sein Abschied (der Ort, an dem die Reihe begann, kam nie an) — nur in
    // DERSELBEN Seite: nach einer Ladung ist jede frühere Ankunft eine andere Welt (`speicherSeite`)
    const erste = speicherSeite(orte, nach.herkunft).find((o) => ortGleich(o.ort, ort) && Number.isFinite(o.ankunftMb ?? o.abschiedMb));
    const halter = erste ? speicherHalter(erste.stand, stand) : null;
    const gpuMb = (s) => (s && s.gpu ? r(Object.values(s.gpu).reduce((a, x) => a + x, 0)) : null);
    return {
        von,
        ort,
        herkunft: nach.herkunft ?? null,
        vorMb: r(vor.mb),
        nachMb: r(nach.mb),
        gpuVorMb: gpuMb(speicherStand(vor)),
        gpuNachMb: gpuMb(stand),
        entfaltetMb: r(d.reduce((s, x) => s + Math.max(0, x.d), 0)),
        zurueckMb: r(d.reduce((s, x) => s + Math.max(0, -x.d), 0)),
        faeden: d.filter((x) => Math.abs(x.d) >= 1).sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, 6).map((x) => ({ name: x.name, vorMb: x.vorMb, nachMb: x.nachMb })), // prettier-ignore
        // die Knoten des Netzes je Isolat nach der Ankunft (`heapLesen` gehalten), die größten zuerst
        knoten: (nach.isolate || []).filter((x) => x.netz).map((x) => ({ name: x.name, knoten: x.netz.knoten, summe: x.netz.knoten.reduce((a, q) => a + q, 0), erneuert: x.netz.erneuert })).sort((p, q) => q.summe - p.summe).slice(0, 6), // prettier-ignore
        rueckkehr: erste ? { ersteMb: erste.ankunftMb ?? erste.abschiedMb, jetztMb: r(nach.mb), restMb: r(nach.mb - (erste.ankunftMb ?? erste.abschiedMb)), restGpuMb: halter ? halter.gpuMb : null, halter } : null, // prettier-ignore
        stand,
        standVon: speicherStand(vor),
    };
};
// die Orte DERSELBEN Seite (rein): ein Eintrag aus einer anderen Ladung (oder ohne Herkunft, gelesen vor fluss 52) fällt — so verglich
// die Rückkehr am 7.12. den Speicher einer Seite mit dem einer neu geladenen. Ohne Herkunft der Lesung bleibt das Buch, wie es ist
const speicherSeite = (orte, herkunft) => (herkunft == null ? orte : orte.filter((o) => o.stand && o.stand.herkunft === herkunft));
// das Buch der Orte (rein, Leser `/akt` speicher.orte): die Reise trägt den Abschied des verlassenen und die Ankunft des neuen Orts
// ein, je Ort EIN Eintrag (sein erster Stand bleibt — an ihm misst die Rückkehr, `stand` trägt ihn je Isolat, Buch und GPU-Art),
// höchstens `max` Orte, die ältesten fallen; die Orte einer anderen Seite fallen zuerst
const speicherOrte = (orte, R, max = 12) => {
    if (!R) return orte;
    const o = speicherSeite(orte, R.herkunft).map((x) => ({ ...x }));
    const von = o.find((x) => ortGleich(x.ort, R.von)) || (o.push({ ort: R.von, ankunftMb: null, abschiedMb: null }), o[o.length - 1]);
    if (von.abschiedMb == null) von.abschiedMb = R.vorMb;
    if (!von.stand && R.standVon) von.stand = R.standVon;
    // eine neue Tür (eine neue Stichprobe): die Bücher des Orts beginnen bei seiner ersten Lesung durch sie — der Haufen bleibt beim
    // ersten Stand, die Bücher messen ab hier
    const neuStich = (x, s) => x.stand && s && s.stich != null && x.stand.stich !== s.stich && (x.stand = { ...x.stand, buecher: s.buecher, stellen: s.stellen, stich: s.stich }); // prettier-ignore
    neuStich(von, R.standVon);
    const an = o.find((x) => ortGleich(x.ort, R.ort)) || (o.push({ ort: R.ort, ankunftMb: null, abschiedMb: null }), o[o.length - 1]);
    if (an.ankunftMb == null && an.abschiedMb == null) [an.ankunftMb, an.stand] = [R.nachMb, R.stand];
    else neuStich(an, R.stand);
    an.zuletztMb = R.nachMb;
    if (R.knoten && R.knoten.length) an.knoten = R.knoten; // die Netz-Knoten je Isolat der letzten Ankunft (fluss 54)
    if (R.rueckkehr) Object.assign(an, { restMb: R.rueckkehr.restMb, restGpuMb: R.rueckkehr.restGpuMb, halter: R.rueckkehr.halter ? R.rueckkehr.halter.zeile : null }); // prettier-ignore
    return o.slice(-max);
};
// die Reise und das Buch der Orte für den Leser (`/umstellen`, `/akt`): ohne die Stände je Buch (sie trägt nur die Rechnung)
const ohneStand = (x) => {
    if (!x || typeof x !== "object") return x;
    const { stand, standVon, ...rest } = x;
    return rest;
};
// DER LESER WARTET NIE OHNE ANTWORT (rein, fluss 30; Koordinator 6.12.: Lese-Rufe hingen hinter einem Tausch, bis sein Umzug endete —
// ohne ein Wort): hält ein Umzug die Tür (`weg` nach UMZUG_WEG), liest ein freier Leser (`/lesen`) neben ihm, solange die Seite binnen
// LESE_NEBEN_MS antwortet, sonst hört er sofort „Tausch läuft seit n s (Akt x)“; ein Leser, der sich als Akt einreiht (`/schirm`, ein
// eval mit `art: "liest"`), hört es, statt hinter dem Umzug zu warten. Ein ändernder Akt reiht sich weiter ein
const LESE_NEBEN_MS = 1500;
const leserHoertUmzug = (halter, weg, art, umzugWeg) => !!(halter && umzugWeg.test(halter.weg || "") && (weg === "/lesen" || weg === "/schirm" || art === "liest")); // prettier-ignore
const umzugLaeuftZeile = (h, jetzt = Date.now()) => `Tausch läuft seit ${Math.round((jetzt - (h.seit || h.ankunft || jetzt)) / 1000)} s (Akt ${h.nr} · ${h.autor} · ${h.was}) — der Leser wartet nicht stumm dahinter; frag nach dem Umzug neu`; // prettier-ignore
// DIE HEILUNG FRAGT DEN LOOP ZUERST (rein, fluss 30; GTX 4490 6.12.: 93 min Ladeschirm bei `getAnimationLoop()` null, die Heilung lud
// zweimal neu und kreiste — der Griff „der Loop läuft wieder“ galt nur beim Urteil „kein neues Bild“): steht der Loop einer lebenden
// Welt aus und hält kein Akt sie, ist das KEIN Urteil über die Welt — er läuft wieder, das nächste Schlagen urteilt. `s` die Lesung der Seite
const loopVorUrteil = (s, lebt, ruht) => !!(s && s.loop === false && lebt && !ruht);
// DIE REIHE DER TÜR (rein): ein Akt der Folge tritt vor jeden wartenden Akt, der nicht selbst die Folge ist; jeder andere hinten an
const tuerEinreihen = (reihe, akt) => {
    // die Übergabe der Tür tritt vor alle (fluss 23): hinter ihr wartet jeder Akt nur die Lücke von 1–4 ms, vor ihr stirbt sie
    if (akt.autor === "uebergabe") return reihe.unshift(akt), reihe;
    const vorne = akt.autor === "folge" ? reihe.findIndex((x) => x.autor !== "folge") : -1;
    if (vorne < 0) reihe.push(akt);
    else reihe.splice(vorne, 0, akt);
    return reihe;
};
// WER ALS NÄCHSTER DIE WELT HÄLT (rein, fluss 24; Meister 5.12.: einheit4 wartete 18–28 s auf Lese-Akte von 0,3 s, während die Folge
// zweimal vor ihm eintrat): kein Autor zweimal nacheinander, solange ein anderer wartet — die Reihe sonst wie `tuerEinreihen` sie legt
// (Übergabe und Heilung vorn, die Folge vor den Machern). Band: Deficit Round Robin (Shreedhar & Varghese, SIGCOMM 1995) mit dem
// Quantum EIN Akt je Runde — die Wartezeit eines Autors ist höchstens ein Akt je anderem wartenden Autor. → der Index in `reihe`
const TUER_IMMER_VORN = new Set(["uebergabe", "werkbank", "folge"]); // (A134) die Folge fährt vor jedem Griff, auch zweimal nacheinander
const tuerWahl = (reihe, letzter) => {
    if (!reihe.length) return -1;
    if (TUER_IMMER_VORN.has(reihe[0].autor) || !letzter) return 0;
    const i = reihe.findIndex((a) => a.autor !== letzter);
    return i < 0 ? 0 : i;
};
// WER DEN UMZUG HÄLT (OMEN D 4.12.: `umstellen --ort hochhaus-dach` hielt die Welt 442 s, und nur das Ende sagte „Welt steht nicht
// nach 8400 Takten“): der Umzug läuft zu Ende (ein halber zerbricht die Welt), doch je TUER_HALT_MS nennt die Welt beim Namen, worauf
// er wartet — die Schleife (`__wartet` des EINEN Deckels, welt-boot `deckel`) und das Offene der Welt (`_weltOffen`: chunks = der
// Strom, foundry/dorf = die Bauten, huellen = die Hülle …), dazu was die Ruhe zuletzt brach (`_weltStand`). Rein: die Seite reicht
// ihre drei Lesungen, die Zeile entsteht hier
const umzugHalter = (offen, wartet, stand, wechsel) =>
    `${wechsel && wechsel.was ? `der Welt-Wechsel wartet seit ${wechsel.s} s: ${wechsel.was} · ` : ""}${wartet ? `${wartet.name} seit Takt ${wartet.n}` : "keine wartende Schleife"} · offen: ${Object.entries(offen || {}).filter(([, v]) => v).map(([k, v]) => (v === true ? k : `${k} ${v}`)).join(" · ") || "nichts"}${stand && stand.grund ? ` · die Ruhe brach zuletzt: ${stand.grund}` : ""}`; // prettier-ignore
// EIN BUCH DES STAMMS (heiss-tausch-2): es tauscht heiß (`stammTausch`), nie lädt seine Landung die Seite neu
const STAMM_BUCH = /^stamm\/[\w-]+\.js$/;
// DIE NAHT DES TAUSCHS (`stammTausch`, `kernTausch`): trägt ein Kopf sie mit anderen Büchern, tauscht SIE zuerst — jeder weitere Griff
// läuft im neuen Text (fluss 2, 4.12.: der Schub dc267ebb tauschte dienst.js vor studio-bruecke.js, und die alte Naht urteilte ROT an
// dem, was die neue heilte). Eine Regel für Schub, Probe, Folge und Tür: `zugReihe`
const TAUSCH_NAHT = "stamm/studio-bruecke.js";
const HUELLE_GESETZ = "worlds/huelle/huelle.js"; // das Gesetz der Naht (Umzug, Bindung der Seite) — es reist vor ihr (`zugOrdnung`)
const KERN_BUCH = "stamm/dirigent-kern.js"; // die Klasse selbst (stamm/studio-bruecke.js `AnazhRealm.KERN_BUCH`, `_kernZone`)
// DIE REIHE EINES ZUGS (rein; fluss 26 — Meister 6.12. 01:0x: der heiße Tausch nach sechs nachgeholten Köpfen lud fachwerk VOR samen,
// „fachwerk-core.js:3878 samenKern(...).samenOrt.knuth is not a function — das alte Buch bleibt“, am OMEN 4851 hing die Welt dafür an
// d4276af2; die Folge reihte die Kerne nach dem Diff, also nach dem Alphabet): die Naht zuerst, dann die Kerne in der Folge ihres
// Lesens — jeder nach den Kernen, die er beim Namen liest (cores.manifest.json `liest`, transitiv), und nach der ersten Zeile des
// Manifests (der Samen-Baum: jeder Kern zieht aus ihm, welt-boot `studioKern`/`fadenQuellen`), bei Gleichstand die Zeile des Manifests;
// dann jedes andere Buch, wie gegeben. Ein Glied der Reihe ist ein Pfad oder { kern } / { datei }. Band: Kahn, CACM 1962 (topologische
// Ordnung eines DAG in O(V+E)); webpack HMR wendet ein Update von den Blättern des Abhängigkeitsgraphen zu ihren Lesern an
function kernRang(manifest) {
    const M = Array.isArray(manifest) ? manifest : [];
    const je = new Map(M.map((c) => [c.id, c]));
    const rang = new Map();
    const kreis = new Set();
    const im = new Set();
    const besuche = (id) => {
        if (rang.has(id) || !je.has(id)) return;
        if (im.has(id)) return void kreis.add(id);
        im.add(id);
        for (const d of new Set([...(M[0] && id !== M[0].id ? [M[0].id] : []), ...(je.get(id).liest || [])])) besuche(d);
        im.delete(id);
        rang.set(id, rang.size);
    };
    for (const c of M) besuche(c.id);
    return { rang, kreis: [...kreis] };
}
function zugReihe(liste, manifest, datei = (x) => (typeof x === "string" ? x : x && x.datei), kern = (x) => x && x.kern, stand = null) {
    return zugOrdnung(liste, manifest, { datei, kern, stand }).reihe;
}
// DIE ORDNUNG EINES ZUGS AUS KERN UND BUCH (rein; zug1 9.12., Wort des Koordinators: „diese Klasse hat heute Nacht dreimal die
// Meister-Welt getötet“ — ankunft1 02:24 stadt-core + Buch, 37 min stumm; tiere1 04:00 tetrapoda-core.js + stamm/kreatur-leben.js als zwei
// Akte, dazwischen nahm SCHWARZ HEILT den Kern zurück und das Buch warf TypeError TC.gangFussfall, schwarz; veg1 phyto): ein Zug ist EINE
// Reihe — die Naht und die Klasse vorn, dann die Kerne in der Folge ihres Lesens, dann die PFLICHT (das Glied, an dem die Tür prüft, dass
// jeder Kern des Zugs steht und kein Halter des Wirts das alte Buch trägt), dann die Bücher, die ihn lesen (unter ihnen gibt der Geber vor
// dem Nehmer, `umzugReihe`). Kein Buch läuft je vor dem Kern, den es liest; fällt ein Glied, fällt der ganze Zug (die Tür). Band: webpack
// HMR API 2024 („abort: the system is still in its previous state“ — 0 von N Modulen), Kubernetes Deployment maxUnavailable 0.
// → { reihe, pflicht (Index des ersten Buchs nach den Kernen), kerne, buecher, kalt (Kerne des Zugs, die nur kalt reisen: `kaltVorab`) }.
// Mutante „buch vor kern“: die Bücher stehen vor den Kernen (der Fall der Nacht) — der Selbsttest wird rot
// (ankunft2, A23) `zurueck` — DER RÜCKWEG IST DIE REIHE RÜCKWÄRTS (platz5 9.12.: `tausch vehicle-core.js stamm/siedlung-verkehr.js
// --zurueck` warf, der Kern ging zuerst zurück und nahm `leibAusscheren`, das das neue Buch noch las; heil nur „erst stamm --zurueck,
// dann vehicle-core“ von Hand): erst die Bücher (sie hören auf, den neuen Namen zu lesen; unter ihnen gibt der Geber vor dem Nehmer,
// `umzugReihe` am Stand des Rückwegs), dann die Kerne gegen die Folge ihres Lesens, zuletzt die Naht und die Hülle — keine Pflicht
// dazwischen. Band: Erlang/OTP appup (2024) — DepMods laden vor Mod beim Upgrade, „and conversely when downgrading“. Mutante
// „zurück wie hin“: die Reihe bis A23
function zugOrdnung(liste, manifest, { datei = (x) => (typeof x === "string" ? x : x && x.datei), kern = (x) => x && x.kern, stand = null, texte = null, zurueck = false, mutante = null } = {}) {
    const M = Array.isArray(manifest) ? manifest : [];
    const r = zugReiheLesen(liste || [], M, datei, kern);
    const id = (x) => kern(x) || (M.find((c) => (c.scripts || []).includes(datei(x))) || {}).id || null;
    // DIE HÜLLE VOR DER NAHT (giesserei1 9.12., Akt 3596: „phyto: der heiße Weg warf — H.seiteLexikalisch is not a function — 0 von 3
    // zurück“): die Naht liest ihr Gesetz aus der Hülle (stamm/studio-bruecke.js `_huelleGesetz`, fail-closed) — trägt ein Zug beide, tauscht
    // die Hülle zuerst, sonst ruft die neue Naht ein Gesetz, das die alte Hülle nicht trägt
    const vorn = [...r.filter((x) => !id(x) && datei(x) === HUELLE_GESETZ), ...r.filter((x) => !id(x) && (datei(x) === TAUSCH_NAHT || datei(x) === KERN_BUCH))]; // prettier-ignore
    const kerne = r.filter((x) => id(x));
    const rest = r.filter((x) => !id(x) && !vorn.includes(x));
    const buecher = stand ? umzugReihe(rest, stand, datei, mutante === "leser vor träger" ? mutante : null) : rest;
    const kalt = texte ? [...new Set(kerne.map(id))].filter((k) => kaltVorab(Object.fromEntries(Object.entries(texte).filter(([d]) => ((M.find((c) => c.id === k) || {}).scripts || []).includes(d))), M)) : []; // prettier-ignore
    if (zurueck && mutante !== "zurück wie hin") {
        const reiheZ = [...buecher, ...kerne.slice().reverse(), ...vorn.slice().reverse()];
        return { reihe: reiheZ, pflicht: reiheZ.length, kerne, buecher, kalt, zurueck: true };
    }
    const reihe = mutante === "buch vor kern" ? [...vorn, ...buecher, ...kerne] : [...vorn, ...kerne, ...buecher];
    return { reihe, pflicht: mutante === "buch vor kern" ? vorn.length + buecher.length + kerne.length : vorn.length + kerne.length, kerne, buecher, kalt };
}

Object.assign(WERKBANK_NAMEN, { fahrtBefehl, reiseBefehl, dslBefehl, satzBefehl,schauSelbsttest, vorherHimmel, saisonWort, sprungWort, stundeWort, stundeZeile, bildLast, loopGabe, fadenNamen, buchZeile, buchNamen, SPEICHER_HUB_MB, speicherFalte, SPEICHER_JE_TAUSCH_MB, heapJeTausch, heapJeTauschNerv, SEITE_JE_TAUSCH_MB, seiteJeTausch, seiteJeTauschNerv, ORT_GLEICH_M, ortGleich, SPEICHER_SEITE, speicherStand, SPEICHER_STELLEN, SPEICHER_HALTER_MB, speicherHalter, speicherReise, speicherSeite, speicherOrte, ohneStand, LESE_NEBEN_MS, leserHoertUmzug, umzugLaeuftZeile, loopVorUrteil, tuerEinreihen, TUER_IMMER_VORN, tuerWahl, umzugHalter, STAMM_BUCH, TAUSCH_NAHT, HUELLE_GESETZ, KERN_BUCH, kernRang, zugReihe, zugOrdnung }); // prettier-ignore
module.exports = { binden: () => { ({ AA, AU, Absage, FAHRT_LIB, SCHAU_DING_TEXT, SCHAU_RUHT, ankunftGedaechtnis, argv, autorName, fehlerText, fs, jsonAb, jsonLesen, kaltVorab, lebewesenSelbsttest, opt, path, root, rufe, schauGlieder, schauHalter, schauHeim, schauOrt, schauVerlauf, tuerOrt, umzugReihe, zugReiheLesen } = WERKBANK_NAMEN); } }; // prettier-ignore
